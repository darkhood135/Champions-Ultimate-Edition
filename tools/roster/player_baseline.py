"""Phase 4: what the music player does, recorded BEFORE lore/archive-music.js is touched, so the preview
API can be shown to change none of it (Project doc, "Phase 4: previews").

Every step reads ArchiveMusic.state() and what the page shows. Exact times vary between runs, so they are
recorded as facts ("time went on", "resumed within 6 s") rather than numbers. Everything else is compared
exactly.

    python player_baseline.py --record     # write player-baseline.json (run once, on the untouched player)
    python player_baseline.py              # run again and compare with player-baseline.json

Covers: on/off (sheet Theme box, pill, roster), Follow page (sheet to sheet, the Archive, turning it on),
pick (by id, by file, the same track again, from the library, "Play Champion theme" in the library), the three
loop modes (including what plays when a track ends), a crossfade, the volume slider, form switches, a missing
file, resume across a page load (on and off), an Archive page swap, blocked autoplay, the archive:music event,
and what is saved. The first two Audio elements are the player's; any later one is ignored here.
"""
import json, os
from playwright.sync_api import sync_playwright
import phase1_common as C
import phase3_common as P

HOOK = """(() => { const A = window.Audio; window.__AU = []; window.__EV = [];
  window.Audio = function (...x) { const a = new A(...x); window.__AU.push(a); return a; }; window.Audio.prototype = A.prototype;
  document.addEventListener('archive:music', e => { const { preview, previewMissing, ...d } = e.detail; window.__EV.push(d); }); })();"""


def prefs(**k):
    s = dict(on=False, vol=0.2, follow=True, loop='one'); s.update(k)
    # only on the first page of the tab, so later pages see what the player saved
    return "if (!sessionStorage.getItem('__set')) { sessionStorage.setItem('__set', '1'); localStorage.setItem('ax-music', '%s'); }" % json.dumps(s)


SNAP = """() => { const s = ArchiveMusic.state(), q = x => { const e = document.querySelector(x); return e ? e.textContent.trim() : null; };
  const box = document.querySelector('.cs-theme, .ax-theme, .sp-theme');
  const au = window.__AU.slice(0, 2);
  return { state: { on: s.on, playing: s.playing, pending: s.pending, missing: s.missing, follow: s.follow, loop: s.loop,
      vol: +s.vol.toFixed(2), track: s.track, volume: +s.volume.toFixed(2) },
    audible: au.filter(a => !a.paused).map(a => decodeURIComponent(a.src.split('/').pop()) + ' @' + a.volume.toFixed(2) + (a.loop ? ' loop' : '')),
    pill: { title: q('.axm-pill .t'), state: q('.axm-pill .axm-state'), button: document.querySelector('.axm-pp').getAttribute('aria-label') },
    box: box ? { cls: ['is-playing', 'is-missing', 'is-empty'].filter(c => box.classList.contains(c)),
      note: q('.cs-theme-note, .sp-theme-note'), title: q('.cs-theme-title, .sp-theme-title'),
      button: (box.querySelector('.sp-theme-btn') || box.querySelector('button[aria-label]') || { getAttribute() { return null; } }).getAttribute('aria-label') } : null,
    saved: JSON.parse(localStorage.getItem('ax-music') || 'null') }; }"""
TIME = '() => ArchiveMusic.state().time'


class Rec:
    def __init__(self): self.steps = {}; self.errors = []

    def snap(self, pg, name, wait=1300, **facts):
        pg.wait_for_timeout(wait)               # past the longest fade (900 ms)
        d = pg.evaluate(SNAP)
        d.update({k: f() if callable(f) else f for k, f in facts.items()})   # facts are read after the wait
        assert name not in self.steps, name
        self.steps[name] = d
        return d

    def fact(self, name, value): self.steps[name] = value


def record(a):
    r = Rec()
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=P.AUTOPLAY)

        def tab(path, w=1600, h=1000, browser=b, **pr):
            ctx = browser.new_context(viewport={'width': w, 'height': h})
            ctx.add_init_script(HOOK + prefs(**pr))
            pg = ctx.new_page(); pg.on('pageerror', lambda e: r.errors.append(str(e)))
            go(pg, path); return ctx, pg

        def go(pg, path):
            pg.goto(S.base + path)
            pg.wait_for_function("() => window.ArchiveMusic && document.querySelector('.axm-pill')", timeout=15000)

        def near(pg, t0, slack=6): return t0 - 0.5 <= pg.evaluate(TIME) <= t0 + slack

        # ---- the sheet's Theme box, on and off, form switches ----
        ctx, pg = tab('champions/goku.html')
        r.snap(pg, 'sheet: new visitor, player off')
        pg.click('.cs-theme-btn'); r.snap(pg, 'sheet: Theme box play')
        pg.click('.cs-form-tab[data-form="1"]'); r.snap(pg, 'sheet: switch to Kaioken while playing')
        pg.click('.cs-form-tab[data-form="0"]'); r.snap(pg, 'sheet: back to base form')
        t = pg.evaluate(TIME)
        pg.click('.cs-theme-btn'); r.snap(pg, 'sheet: Theme box pause', held=lambda: near(pg, t, 2))
        t = pg.evaluate(TIME)
        pg.click('.axm-pp'); r.snap(pg, 'sheet: pill play again', resumed=lambda: near(pg, t, 3))
        pg.click('.axm-pp'); r.snap(pg, 'sheet: pill pause')
        t = pg.evaluate(TIME)
        go(pg, 'champions/goku.html'); r.snap(pg, 'sheet: reload while off (nothing plays)', kept=lambda: near(pg, t, 1))
        r.fact('events: Theme box session after reload', pg.evaluate('() => window.__EV'))
        ctx.close()

        # ---- Follow page: sheet to sheet, the Archive ----
        ctx, pg = tab('champions/goku.html', on=True)
        r.snap(pg, 'follow on: Goku sheet')
        r.fact('events: Follow page start', pg.evaluate('() => window.__EV'))
        go(pg, 'champions/carnage.html'); r.snap(pg, 'follow on: Carnage sheet')
        go(pg, 'lore/wiki/goku.html'); r.snap(pg, 'follow on: Goku Archive page')
        go(pg, 'champions.html'); C.settled(pg); r.snap(pg, 'follow on: roster')
        ctx.close()

        # ---- resume across page loads and an Archive swap, Follow page off ----
        ctx, pg = tab('champions/goku.html', on=True, follow=False)
        pg.evaluate("() => ArchiveMusic.pick('champion-goku')"); r.snap(pg, 'follow off: picked', 2500)
        t = pg.evaluate(TIME)
        go(pg, 'champions/carnage.html'); r.snap(pg, 'follow off: another sheet carries on', resumed=lambda: near(pg, t))
        t = pg.evaluate(TIME)
        go(pg, 'lore/wiki/goku.html'); r.snap(pg, 'follow off: Archive page load carries on', resumed=lambda: near(pg, t))
        t = pg.evaluate(TIME)
        href = pg.evaluate("""() => { const a = [...document.querySelectorAll('main a[href]')].find(x => /lore\\/wiki\\/(?!goku\\.html)[^#]+\\.html$/.test(x.href)); a.setAttribute('data-bl', ''); window.__same = 1; return a.getAttribute('href'); }""")
        pg.evaluate("() => document.querySelector('[data-bl]').click()")
        pg.wait_for_function("() => !document.querySelector('[data-bl]')", timeout=8000)
        r.snap(pg, 'follow off: Archive swap', href=href, same_document=lambda: pg.evaluate('() => window.__same === 1'), went_on=lambda: near(pg, t, 8))
        # turning Follow page on moves to this page's track
        pg.click('.axm-open'); pg.click('.axm-panel [data-act="follow"]'); r.snap(pg, 'Follow page turned on in the library')
        ctx.close()

        # ---- an Archive swap with Follow page on ----
        ctx, pg = tab('lore/wiki/goku.html', on=True)
        r.snap(pg, 'follow on: Archive page')
        pg.evaluate("() => { window.__same = 1; ArchiveShell.go(new URL('lore/wiki/harry-potter.html', ArchiveShell.root).href); }")
        pg.wait_for_function("() => /harry-potter/.test(location.pathname)", timeout=8000)
        r.snap(pg, 'follow on: swap to the Harry Potter page', 2000, same_document=lambda: pg.evaluate('() => window.__same === 1'))
        ctx.close()

        # ---- pick, the library, a crossfade ----
        ctx, pg = tab('lore/wiki/goku.html')      # the library's "Play Champion theme" is on Archive character pages
        pg.evaluate("() => ArchiveMusic.pick('champion-thor')"); r.snap(pg, 'pick by id')
        t = pg.evaluate(TIME)
        pg.evaluate("() => ArchiveMusic.pick('champion-thor')"); r.snap(pg, 'pick the same track again', carried_on=lambda: near(pg, t, 3))
        pg.evaluate("() => ArchiveMusic.pick('audio/champion-themes/loki.mp3')")
        pg.wait_for_timeout(350)
        r.fact('crossfade: both sounding part way', pg.evaluate('() => window.__AU.slice(0, 2).filter(a => !a.paused).length'))
        r.snap(pg, 'pick by file (after the crossfade)')
        pg.evaluate("() => ArchiveMusic.pick('no-such-track')"); r.snap(pg, 'pick an unknown track', 300)
        pg.click('.axm-open'); pg.wait_for_timeout(200)
        pg.click('.axm-panel .axm-tile[data-track="champion-iron-man"]'); r.snap(pg, 'library: tile plays')
        pg.click('.axm-panel [data-act="champ"]'); r.snap(pg, 'library: Play Champion theme')
        r.fact('library: now playing text', pg.inner_text('.axm-now-text'))
        pg.evaluate("() => { const i = document.querySelector('.axm-vol input'); i.value = 0.35; i.dispatchEvent(new Event('input', { bubbles: true })); }")
        r.snap(pg, 'volume slider', 600)
        pg.click('.axm-panel [data-act="pp"]'); r.snap(pg, 'library: pause')
        pg.click('.axm-panel [data-act="pp"]'); r.snap(pg, 'library: play')
        ctx.close()

        # ---- loop modes, and what plays when a track ends ----
        end = "() => { const a = window.__AU.slice(0, 2).find(x => !x.paused); a.currentTime = a.duration - 0.4; }"
        ctx, pg = tab('champions/goku.html', on=True, follow=False)
        pg.evaluate("() => ArchiveMusic.pick('champion-the-summoner')"); r.snap(pg, 'loop: Repeat track')
        pg.evaluate(end); r.snap(pg, 'loop: Repeat track, the end reached', 2200, restarted=lambda: pg.evaluate(TIME) < 4)
        pg.click('.axm-open'); pg.click('.axm-panel [data-act="loop"]')
        pg.evaluate("() => ArchiveMusic.pick('champion-krillin')")
        r.snap(pg, 'loop: Play universe')
        pg.evaluate(end); r.snap(pg, 'loop: Play universe, the end reached', 2200)
        pg.click('.axm-panel [data-act="loop"]'); r.snap(pg, 'loop: Shuffle all', 400)
        was = pg.evaluate("() => ArchiveMusic.state().track")
        pg.evaluate("() => sessionStorage.setItem('ax-music-bag', sessionStorage.getItem('ax-music-bag') || '[]')")
        pg.evaluate(end); pg.wait_for_timeout(2200)
        s = pg.evaluate('() => ArchiveMusic.state()')
        r.fact('loop: Shuffle all, the end reached', {'another track': s['track'] != was, 'playing': s['playing'], 'loop': s['loop'],
               'left the bag': pg.evaluate("t => !JSON.parse(sessionStorage.getItem('ax-music-bag')).includes(t)", s['track'])})
        pg.click('.axm-panel [data-act="loop"]'); r.fact('loop: cycles back to', pg.evaluate('() => ArchiveMusic.state().loop'))
        ctx.close()

        # ---- a missing file ----
        ctx, pg = tab('champions/thor.html')
        pg.route('**/champion-themes/thor.mp3', lambda x: x.fulfill(status=404, body=''))
        pg.click('.cs-theme-btn'); r.snap(pg, 'missing file: sheet')
        pg.evaluate("() => ArchiveMusic.pick('champion-loki')"); r.snap(pg, 'missing file: another track still plays')
        ctx.close()

        # ---- the roster ----
        ctx, pg = tab('champions.html', 2000, 1100)
        C.settled(pg); P.scroll_to(pg, 'goku'); pg.click(P.cell(pg, 'goku') + ' .champion-card')
        r.snap(pg, 'roster: Goku pinned, player off')
        pg.click('#spotlight .sp-theme-btn'); r.snap(pg, 'roster: Play Champion theme')
        pg.click('#spotlight .sp-form[data-form="1"]'); r.snap(pg, 'roster: Kaioken tab while Goku plays')
        pg.click('#spotlight .sp-theme-btn'); r.snap(pg, 'roster: Play Champion theme (Kaioken)')
        pg.click('#spotlight .sp-theme-btn'); r.snap(pg, 'roster: pause')
        ctx.close()
        b.close()

        # ---- autoplay blocked ----
        b2 = p.chromium.launch(args=['--autoplay-policy=document-user-activation-required'])
        ctx, pg = tab('champions/goku.html', browser=b2, on=True)
        r.snap(pg, 'autoplay blocked: waiting for a click')
        pg.mouse.click(5, 500); r.snap(pg, 'autoplay blocked: the first click starts it')
        r.fact('events: autoplay blocked', pg.evaluate('() => window.__EV'))
        ctx.close(); b2.close()
    return r


def main():
    a = C.args(lambda ap: ap.add_argument('--record', action='store_true', help='write player-baseline.json'))
    f = os.path.join(C.HERE, 'player-baseline.json')
    r = record(a)
    if a.record:
        json.dump(r.steps, open(f, 'w', encoding='utf-8', newline='\n'), indent=1, ensure_ascii=False)
        print('%d steps recorded in %s; page errors: %s' % (len(r.steps), f, r.errors)); return
    old = json.load(open(f, encoding='utf-8'))
    R = C.Report('player_baseline')
    for k in old:
        n = r.steps.get(k)
        diff = '' if n == old[k] else {'was': old[k], 'now': n}
        if diff and isinstance(n, dict) and isinstance(old[k], dict):
            diff = {x: {'was': old[k].get(x), 'now': n.get(x)} for x in set(old[k]) | set(n) if old[k].get(x) != n.get(x)}
        R.check(n == old[k], k, diff)
    R.check(set(old) == set(r.steps), 'the same steps ran')
    R.check(not r.errors, 'no page errors', r.errors)
    raise SystemExit(R.save(a.out))


if __name__ == '__main__':
    main()
