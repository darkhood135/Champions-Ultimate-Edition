"""Phase 3: music (Project doc, "Music" and the Phase 3 tests). Chromium with autoplay allowed;
the player is read through ArchiveMusic.state(). Served by range_server.py (HTTP Range).

Follow page (music on, Follow page on):
- the page's track is Multiversal by default; the universe theme when the filter pills leave finished
  Champions of one universe; Multiversal again when they don't;
- a change waits 1.5 s after the last filter click (a second click restarts the wait);
- a universe pill is a filter pill: pressed alone it brings that universe's theme after the same 1.5 s,
  two universes bring Multiversal back;
- search never changes the music, and neither does pinning or hovering;
- nothing plays when the player is off.
The spotlight's "Play Champion theme": plays that theme in the player (music on, Follow page off);
after that, filters don't change the music; pressing it again pauses.
Carry: the music keeps playing roster -> sheet -> Archive -> roster, the same track going on from
where it was (sessionStorage resume) when Follow page is off.

    python follow.py [--root SITE]
"""
import json
from playwright.sync_api import sync_playwright
import phase1_common as C
import phase3_common as P

ON = "localStorage.setItem('ax-music', JSON.stringify({ on: true, vol: 0.02, follow: true, loop: 'one' }))"
OFF = "localStorage.setItem('ax-music', JSON.stringify({ on: false, vol: 0.02, follow: true, loop: 'one' }))"
ST = '() => ArchiveMusic.state()'


def track(pg):
    return pg.evaluate(ST)['track']


def main():
    a = C.args()
    R = C.Report('follow')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=P.AUTOPLAY)

        ctx, pg = P.open_page(b, S, 2000, 1100, init=ON)
        pg.wait_for_function("() => window.ArchiveMusic && ArchiveMusic.state().playing", timeout=15000)
        R.check(track(pg) == 'multiversal', 'Music on, Follow page on: the roster plays Multiversal', pg.evaluate(ST))
        # search never changes the music
        pg.fill('#search', 'goku'); pg.wait_for_timeout(2300)
        R.check(track(pg) == 'multiversal' and pg.evaluate(P.ENTRY)['universe'] == 'dragon-ball',
                'Search leaves only Dragon Ball: the backdrop follows, the music doesn\u2019t (2.3 s later)', [track(pg), pg.evaluate(P.ENTRY)])
        pg.fill('#search', ''); pg.wait_for_timeout(300)
        # a pill that leaves one universe: 1.5 s, then the universe theme
        C.pill(pg, 'link', 'Saiyan'); C.close_filters(pg)
        pg.wait_for_timeout(1100)
        early = track(pg); waiting = pg.evaluate('__ROSTER_PAGE__.ambience().followWaiting')
        pg.wait_for_timeout(900)
        R.check(early == 'multiversal' and waiting and track(pg) == 'dragon-ball',
                'Link pill Saiyan (Dragon Ball only): unchanged at 1.1 s, the Dragon Ball theme by 2.0 s', [early, waiting, track(pg)])
        # a second click restarts the wait
        pg.click('#clear-filters') if pg.is_visible('#clear-filters') else None
        C.pill(pg, 'role', 'Defender'); C.close_filters(pg)       # Defenders: several universes -> Multiversal
        pg.wait_for_timeout(1000)
        C.pill(pg, 'role', 'Healer'); C.close_filters(pg)
        pg.wait_for_timeout(1000)
        mid = track(pg)
        pg.wait_for_timeout(900)
        R.check(mid == 'dragon-ball' and track(pg) == 'multiversal',
                'Two filter clicks 1 s apart: the switch waits 1.5 s after the last one', [mid, track(pg)])
        # pins and hovers don't change the music
        P.scroll_to(pg, 'thor'); pg.click(P.cell(pg, 'thor') + ' .champion-card'); pg.wait_for_timeout(300)
        pg.keyboard.press('Escape')
        pg.wait_for_timeout(1900)
        R.check(track(pg) == 'multiversal' and pg.evaluate(ST)['playing'], 'Pinning and unpinning leave the music alone', track(pg))
        # a universe pill is a filter pill: 1.5 s, then that universe's theme; a second universe, Multiversal again
        if pg.is_visible('#clear-filters'): pg.click('#clear-filters')
        pg.wait_for_timeout(1900)
        C.pill(pg, 'uni', 'sonic-the-hedgehog'); C.close_filters(pg)
        pg.wait_for_timeout(1100)
        early = track(pg)
        pg.wait_for_timeout(900)
        R.check(early == 'multiversal' and track(pg) == 'sonic-the-hedgehog' and pg.evaluate(P.ENTRY)['universe'] == 'sonic-the-hedgehog',
                'Universe pill Sonic the Hedgehog: unchanged at 1.1 s, its theme by 2.0 s, and its backdrop', [early, track(pg)])
        C.pill(pg, 'uni', 'dc'); C.close_filters(pg); pg.wait_for_timeout(2000)
        R.check(track(pg) == 'multiversal' and pg.evaluate(P.ENTRY)['universe'] == 'multiversal',
                'A second universe pressed: Multiversal again, music and backdrop', [track(pg), pg.evaluate(P.ENTRY)['universe']])
        # the spotlight's Theme button
        if pg.is_visible('#clear-filters'): pg.click('#clear-filters')
        P.scroll_to(pg, 'goku'); pg.click(P.cell(pg, 'goku') + ' .champion-card')
        pg.click('#spotlight .sp-theme-btn'); pg.wait_for_timeout(800)
        st = pg.evaluate(ST)
        R.check(st['track'] == 'champion-goku' and st['playing'] and not st['follow'] and st['on'],
                'Play Champion theme: Goku\u2019s theme plays in the player; Follow page turns off', st)
        R.check('is-playing' in pg.get_attribute('#spotlight .sp-theme', 'class') and pg.inner_text('#spotlight .sp-theme-act') == 'Pause',
                'The Theme box shows it playing (Pause)')
        C.pill(pg, 'link', 'Saiyan'); C.close_filters(pg); pg.wait_for_timeout(2000)
        R.check(track(pg) == 'champion-goku', 'Follow page off: filters don\u2019t change the music', track(pg))
        pg.click('#spotlight .sp-theme-btn'); pg.wait_for_timeout(600)
        R.check(not pg.evaluate(ST)['playing'], 'The Theme button again pauses it')
        ctx.close()

        # player off: nothing plays
        ctx, pg = P.open_page(b, S, 2000, 1100, init=OFF)
        C.pill(pg, 'link', 'Saiyan'); C.close_filters(pg); pg.wait_for_timeout(2000)
        R.check(not pg.evaluate(ST)['playing'], 'Player off: filter changes never start the music')
        ctx.close()

        # carry: roster -> sheet -> Archive -> roster, Follow page off (the picked theme goes on)
        ctx = b.new_context(viewport={'width': 1500, 'height': 900})
        ctx.add_init_script("if (!sessionStorage.getItem('__set')) { sessionStorage.setItem('__set', 1); " + ON + "; }")
        pg = ctx.new_page(); pg.goto(S.base + 'champions.html'); C.settled(pg)
        pg.wait_for_function("() => window.ArchiveMusic && ArchiveMusic.state().playing", timeout=15000)
        P.scroll_to(pg, 'goku'); pg.click(P.cell(pg, 'goku') + ' .champion-card')
        pg.click('#spotlight .sp-theme-btn'); pg.wait_for_timeout(2500)
        steps = [('roster', pg.evaluate(ST))]
        pg.click('#spotlight .sp-open'); pg.wait_for_load_state('load')
        pg.wait_for_function("() => window.ArchiveMusic && ArchiveMusic.state().playing", timeout=15000); pg.wait_for_timeout(1500)
        steps.append(('sheet', pg.evaluate(ST)))
        arch = pg.evaluate("() => { const a = Array.from(document.querySelectorAll('a[href]')).find(x => /lore\\/wiki\\/goku\\.html/.test(x.getAttribute('href'))); return a ? a.href : null; }")
        pg.goto(arch or (S.base + 'lore/wiki/goku.html')); pg.wait_for_load_state('load')
        pg.wait_for_function("() => window.ArchiveMusic && ArchiveMusic.state().playing", timeout=15000); pg.wait_for_timeout(1500)
        steps.append(('archive', pg.evaluate(ST)))
        pg.goto(S.base + 'champions.html'); C.settled(pg)
        pg.wait_for_function("() => window.ArchiveMusic && ArchiveMusic.state().playing", timeout=15000); pg.wait_for_timeout(1500)
        steps.append(('roster again', pg.evaluate(ST)))
        same = all(s['track'] == 'champion-goku' and s['playing'] and s['on'] for _, s in steps)
        times = [round(s['time'], 1) for _, s in steps]
        R.check(same and all(times[i + 1] > times[i] for i in range(len(times) - 1)),
                'Music carries roster -> sheet -> Archive -> roster: the same theme keeps going from where it was', list(zip([n for n, _ in steps], times)))
        ctx.close()
        b.close()
    raise SystemExit(R.save(a.out))


if __name__ == '__main__':
    main()
