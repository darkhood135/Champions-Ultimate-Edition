"""Phase 4: theme previews (Project doc, "Preview: state table"), one block per row, in the table's order.

Read through ArchiveMusic.state() and the Audio elements themselves: `main` is the player's two elements, `pv` the
preview's. Chromium with autoplay allowed; the blocked-autoplay row runs with it blocked. The iPhone row makes
audio.volume read-only (always 1), as iOS does: it checks the logic, not a real phone.
Then: previewAt, the bars on the card, what a preview leaves alone, the universe theme buttons in the rail (the shelves' before 2026-12-23), a press before the player has loaded.

    python preview.py [--root SITE]
"""
import json
from playwright.sync_api import sync_playwright
import phase1_common as C
import phase3_common as P

HOOK = """(() => { const A = window.Audio; window.__AU = [];
  window.Audio = function (...x) { const a = new A(...x); window.__AU.push(a); const p = a.play.bind(a);
    a.__plays = 0; a.play = () => { a.__plays++; if (a.__refuse) return Promise.reject(new DOMException('no', 'NotAllowedError')); return p(); }; return a; };
  window.Audio.prototype = A.prototype;
  window.__log = []; setInterval(() => window.__log.push(window.__AU.map(a => a.paused ? 0 : +a.volume.toFixed(3))), 25); })();"""
IOS = "Object.defineProperty(HTMLMediaElement.prototype, 'volume', { get() { return 1; }, set() {}, configurable: true });"
ST = '() => ArchiveMusic.state()'
# what is sounding: main's elements (the first two) and the preview's (the last one)
SND = """() => { const n = a => decodeURIComponent(a.src.split('/').pop()), f = l => l.filter(a => !a.paused && a.volume > 0.001).map(n);
  return { main: f(window.__AU.slice(0, 2)), pv: f(window.__AU.slice(2)) }; }"""
PILL = "() => ({ t: document.querySelector('.axm-pill .axm-open').innerText, b: document.querySelector('.axm-pp').getAttribute('aria-label') })"
VOL = 0.4


def on(**k):
    s = dict(on=True, vol=VOL, follow=False, loop='one'); s.update(k)
    return "if (!sessionStorage.getItem('__set')) { sessionStorage.setItem('__set', '1'); localStorage.setItem('ax-music', '%s'); sessionStorage.setItem('ax-music-pos', '{\"id\":\"champion-thor\",\"t\":40}'); }" % json.dumps(s)


def main():
    a = C.args()
    R = C.Report('preview')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=P.AUTOPLAY)
        errors = []

        def tab(w=2000, h=1100, q='?pin=goku', browser=b, extra='', reduced=False, ready=True, **k):
            ctx, pg = P.open_page(browser, S, w, h, q, init=HOOK + extra + on(**k), reduced=reduced)
            if ready and k.get('on', True): pg.wait_for_function('() => ArchiveMusic.state().playing', timeout=15000); pg.wait_for_timeout(1100)
            else: pg.wait_for_function('() => window.ArchiveMusic')
            return ctx, pg

        def done(ctx, pg): errors.extend(pg.errors); ctx.close()
        def st(pg): return pg.evaluate(ST)
        def snd(pg): return pg.evaluate(SND)
        def press(pg, wait=600): pg.click('#spotlight [data-act="preview"]'); pg.wait_for_timeout(wait)
        def skip(pg, left):            # jump the preview to `left` seconds before its end
            pg.evaluate("l => { const s = ArchiveMusic.state().preview, x = window.__AU[window.__AU.length - 1]; x.currentTime = s.at - s.time + s.seconds - l; }", left)
        def ended(pg): pg.wait_for_function('() => !ArchiveMusic.state().preview', timeout=8000)
        def only_pv(s, f='goku.mp3'): return s['main'] == [] and s['pv'] == [f]
        THOR = ['thor.mp3']

        # 1. main playing
        ctx, pg = tab()
        t0 = st(pg)['time']; bd = pg.evaluate(P.BD); url = pg.url
        press(pg)
        s, n = st(pg), snd(pg)
        R.check(only_pv(n) and s['track'] == 'champion-thor' and not s['playing'] and s['on'] and not s['follow'] and s['preview']['track'] == 'champion-goku',
                'Row 1, main playing: main fades out and pauses, the preview plays; on/off and Follow page unchanged', [s, n])
        held = s['time']; pg.wait_for_timeout(700)
        R.check(st(pg)['time'] == held and t0 <= held <= t0 + 1, 'Row 1: main is held at its position', [t0, held])
        pl = pg.evaluate(PILL)
        R.check('Previewing: Arrival of Salvation' in pl['t'] and 'INT LR Goku' in pl['t'] and 'Dokkan' in pl['t'] and pl['b'] == 'Stop preview', 'The pill: Previewing, the title, the original, the source; Stop preview', pl)
        box = pg.evaluate("() => [document.querySelector('.sp-pv-act').textContent, document.querySelector('.sp-theme-act').textContent, document.querySelector('.sp-time').textContent, document.querySelector('.sp-bar i').getBoundingClientRect().width > 0]")
        R.check(box[0] == 'Stop preview' and box[1] == 'Keep playing in the player' and box[2] == '0:01' and box[3], 'The Theme box: Stop preview, the bar and clock, Keep playing in the player', box)
        # 7. pressed again
        press(pg, 1200); s = st(pg)
        R.check(snd(pg) == {'main': THOR, 'pv': []} and s['playing'] and held <= s['time'] <= held + 2.5 and abs(s['volume'] - VOL) < .01, 'Row 7, pressed again: the preview ends, main resumes from where it was held', [held, s])
        done(ctx, pg)

        # 2. player off; paused
        for how in ('off', 'paused'):
            ctx, pg = tab(on=how != 'off')
            if how == 'paused': pg.click('.axm-pp'); pg.wait_for_timeout(600)
            press(pg); mid, n = st(pg), snd(pg)
            skip(pg, 0.6); ended(pg); pg.wait_for_timeout(900); s = st(pg)
            R.check(only_pv(n) and not mid['on'] and not s['on'] and not s['playing'] and snd(pg) == {'main': [], 'pv': []}, 'Row 2, player %s: the preview plays, nothing resumes, the player stays off' % how, [mid, s])
            done(ctx, pg)

        # 3. main waiting on a first click (autoplay blocked)
        bb = p.chromium.launch(args=['--autoplay-policy=document-user-activation-required'])
        ctx, pg = tab(browser=bb, ready=False); pg.wait_for_function('() => ArchiveMusic.state().pending', timeout=15000)
        pg.evaluate('() => { window.__log.length = 0; }')
        press(pg, 900); s, n = st(pg), snd(pg)
        late = pg.evaluate('() => window.__log.slice(-12).every(v => v[0] === 0 && v[1] === 0)')
        R.check(only_pv(n) and late and s['preview'] and not s['pending'], 'Row 3, autoplay blocked: the press starts the preview only; main never sounds under it', [s, n])
        pg.click('#spotlight [data-act="preview"]'); pg.wait_for_timeout(1300)
        R.check(st(pg)['playing'] and snd(pg)['main'] == THOR, 'Row 3: main starts when the preview ends', st(pg))
        done(ctx, pg); bb.close()

        # 4. during a crossfade between two main tracks
        ctx, pg = tab()
        pg.evaluate("() => ArchiveMusic.pick('champion-loki')"); pg.wait_for_timeout(300)
        both = len(snd(pg)['main']); press(pg); n = snd(pg)
        press(pg, 1300); s = st(pg)
        R.check(both == 2 and only_pv(n) and s['track'] == 'champion-loki' and s['playing'] and snd(pg)['main'] == ['loki.mp3'], 'Row 4, mid-crossfade: both main tracks go silent; the newer one resumes', [both, n, s])
        done(ctx, pg)

        # 5. runs its length (in real time), and a file that ends first
        ctx, pg = tab()
        press(pg, 0); pg.wait_for_function('() => ArchiveMusic.state().preview.time > 0.1'); held = st(pg)['time']
        pg.wait_for_timeout(26500); early = st(pg)
        pg.evaluate("() => { window.__v = []; const x = window.__AU[window.__AU.length - 1]; window.__vi = setInterval(() => { const p = ArchiveMusic.state().preview; if (p) window.__v.push([+p.time.toFixed(2), +x.volume.toFixed(2)]); }, 100); }")
        ended(pg); pg.wait_for_timeout(1100)
        v = pg.evaluate('() => window.__v'); s = st(pg)
        full = [y for x, y in v if x < 28.2]; tail = [y for x, y in v if x > 29.2]
        R.check(early['preview'] and full and min(full) >= VOL - .01 and tail and max(tail) < VOL * .7 and 29.4 <= v[-1][0] <= 30, 'Row 5, its length: about 30 seconds, fading over the last 1.5', v[-18:])
        R.check(s['playing'] and s['track'] == 'champion-thor' and held - .1 <= s['time'] <= held + 2.5, 'Row 5: main resumes from its held position', [held, s])
        pg.evaluate("() => ArchiveMusic.preview('champion-goku', { seconds: 9999 })"); pg.wait_for_timeout(700)
        sec = st(pg)['preview']['seconds']; skip(pg, 0.8); ended(pg); pg.wait_for_timeout(1100)
        R.check(280 < sec < 295 and st(pg)['playing'], 'Row 5, the file ends first: the preview is the file\u2019s length, and main resumes', sec)
        # 6. the resume is refused
        press(pg); pg.evaluate("() => window.__AU.slice(0, 2).forEach(x => x.__refuse = true)")
        skip(pg, 0.5); ended(pg); pg.wait_for_timeout(500); s = st(pg); pl = pg.evaluate(PILL)
        R.check(s['pending'] and not s['playing'] and 'Click anywhere to resume' in pl['t'], 'Row 6, the resume is refused: "Click anywhere to resume"', [s, pl])
        pg.evaluate("() => window.__AU.slice(0, 2).forEach(x => x.__refuse = false)"); pg.click('.page-title') if pg.is_visible('.page-title') else pg.mouse.click(5, 300)
        pg.wait_for_timeout(900); R.check(st(pg)['playing'], 'Row 6: the next click resumes it')
        done(ctx, pg)

        # 8. another Champion's preview (and quick switching)
        ctx, pg = tab()
        press(pg); held = st(pg)['time']; plays = pg.evaluate('() => window.__AU.slice(0, 2).map(x => x.__plays)')
        pg.click(P.cell(pg, 'vegeta') + ' .champion-card'); pg.wait_for_timeout(300)
        R.check(st(pg)['preview']['track'] == 'champion-goku' and pg.inner_text('.sp-pv-act') == 'Preview', 'Selecting another Champion: the preview goes on; their Theme box offers their own')
        bars = "() => [...document.querySelectorAll('.card-bars')].map(x => x.closest('.card-cell').dataset.slug)"
        R.check(pg.evaluate(bars) == ['goku'], 'The bars stay on the card whose theme is previewing', pg.evaluate(bars))
        press(pg); s = st(pg)
        R.check(only_pv(snd(pg), 'vegeta.mp3') and s['preview']['track'] == 'champion-vegeta' and s['time'] == held and pg.evaluate('() => window.__AU.slice(0, 2).map(x => x.__plays)') == plays and pg.evaluate(bars) == ['vegeta'],
                'Row 8, another Champion\u2019s preview: it switches, main stays held throughout, the bars move', s)
        for k in ('champion-goku', 'champion-frieza', 'champion-krillin'): pg.evaluate('k => ArchiveMusic.preview(k)', k)
        pg.wait_for_timeout(900)
        R.check(only_pv(snd(pg), 'krillin.mp3') and not st(pg)['previewMissing'], 'Three previews at once: only the last one plays', snd(pg))
        pg.click('.axm-pp'); pg.wait_for_timeout(1200); s = st(pg)
        # 10. the pill's button
        R.check(s['on'] and s['playing'] and s['track'] == 'champion-thor' and snd(pg)['pv'] == [] and pg.evaluate(bars) == [], 'Row 10, the pill\u2019s button: stops the preview only, main resumes, the bars go', s)
        pg.click('.axm-pp'); pg.wait_for_timeout(700); R.check(not st(pg)['on'] and not st(pg)['playing'], 'Row 10: a second press pauses as usual')
        done(ctx, pg)

        # 9. Keep playing
        ctx, pg = tab(q='?pin=sonic&form=super', follow=True)
        press(pg, 2500); at = st(pg)['preview']['at']
        R.check(18.4 < at - st(pg)['preview']['time'] < 18.6, 'previewAt: Super Sonic starts at 18.5 s', st(pg)['preview'])
        pg.click('#spotlight [data-act="theme"]'); pg.wait_for_timeout(1300); s = st(pg)
        R.check(s['track'] == 'champion-sonic-super' and s['on'] and s['playing'] and not s['follow'] and not s['preview'] and at <= s['time'] <= at + 2.5 and snd(pg) == {'main': ['sonic(super).mp3'], 'pv': []} and pg.inner_text('.sp-theme-act') == 'Pause',
                'Row 9, Keep playing: main is this theme from the preview\u2019s position, music on, Follow page off', [at, s])
        done(ctx, pg)
        ctx, pg = tab(q='?pin=thor', on=False); press(pg, 1500)
        pg.click('#spotlight [data-act="theme"]'); pg.wait_for_timeout(1200); s = st(pg)
        R.check(s['on'] and s['playing'] and 1 < s['time'] < 5, 'Row 9, the same track already paused elsewhere in the player: it goes on from the preview\u2019s position', s)
        done(ctx, pg)

        # 11. picking something else during a preview
        for what in ('library', 'shelf', 'theme', 'champ'):
            ctx, pg = tab(); press(pg)
            if what == 'library': pg.click('.axm-open'); pg.wait_for_timeout(200); k = pg.inner_text('.axm-now-text .k'); pg.click('.axm-tile[data-track="champion-loki"]'); want = 'champion-loki'
            elif what == 'shelf': pg.click('.uni-pair[data-universe="marvel"] .uni-play'); want = 'marvel'
            elif what == 'theme': pg.click(P.cell(pg, 'vegeta') + ' .champion-card'); pg.click('#spotlight [data-act="theme"]'); want = 'champion-vegeta'
            else: pg.evaluate('() => ArchiveMusic.pause()'); want = 'champion-thor'
            pg.wait_for_timeout(1300); s = st(pg)
            if what == 'champ': R.check(not s['on'] and not s['preview'] and snd(pg) == {'main': [], 'pv': []}, 'Turning the music off during a preview: silence, nothing resumes', s)
            else: R.check(s['track'] == want and s['playing'] and not s['preview'] and len(snd(pg)['main']) == 1 and snd(pg)['pv'] == [], 'Row 11, %s: the preview ends without a resume, then %s plays' % ({'library': 'a library pick', 'shelf': 'a universe\u2019s theme button', 'theme': 'another Champion\u2019s Play Champion theme'}[what], want), s)
            if what == 'library': R.check(k.lower() == 'previewing', 'The library says Previewing', k)
            done(ctx, pg)

        # 12. Follow page wants a new track
        ctx, pg = tab(q='', follow=True); R.check(st(pg)['track'] == 'multiversal', '(Follow page on: Multiversal)')
        press(pg); C.pill(pg, 'link', 'Saiyan'); C.close_filters(pg); pg.wait_for_timeout(2100); mid, n = st(pg), snd(pg)
        pg.click('.axm-pp'); pg.wait_for_timeout(1300); s = st(pg)
        R.check(mid['track'] == 'multiversal' and mid['preview'] and n['main'] == [] and s['track'] == 'dragon-ball' and s['playing'] and s['time'] < 3 and s['follow'],
                'Row 12, Follow page wants another track: it waits, then plays from 0:00 when the preview ends', [mid, s])
        pg.evaluate("() => ArchiveMusic.preview('champion-goku')"); pg.wait_for_timeout(500); held = st(pg)['time']
        pg.click('#clear-filters'); pg.wait_for_timeout(1800); C.pill(pg, 'link', 'Saiyan'); C.close_filters(pg); pg.wait_for_timeout(1800)
        pg.click('.axm-pp'); pg.wait_for_timeout(900); s = st(pg)
        R.check(s['track'] == 'dragon-ball' and s['time'] >= held, 'Row 12: filters changed and changed back: main just resumes', [held, s])
        done(ctx, pg)

        # 13, 14. volume and loop mode
        ctx, pg = tab(); press(pg); pg.click('.axm-open'); pg.wait_for_timeout(150)
        pg.evaluate("() => { const i = document.querySelector('.axm-vol input'); i.value = 0.15; i.dispatchEvent(new Event('input', { bubbles: true })); }")
        x = pg.evaluate('() => window.__AU[window.__AU.length - 1].volume'); pg.click('.axm-panel [data-act="loop"]'); pg.wait_for_timeout(400)
        sv = pg.evaluate("() => JSON.parse(localStorage.getItem('ax-music'))"); mid = st(pg)
        pg.click('.axm-pp'); pg.wait_for_timeout(1200); s = st(pg)
        R.check(abs(x - .15) < .001 and sv['vol'] == .15 and abs(s['volume'] - .15) < .001, 'Row 13, volume: changes the preview at once, saved, and main comes back at it', [x, sv, s])
        R.check(mid['preview'] and sv['loop'] == 'all' and s['loop'] == 'all' and s['track'] == 'champion-thor' and not pg.evaluate('() => window.__AU.slice(0, 2).find(x => !x.paused).loop'), 'Row 14, loop mode: saved; applies when main resumes; the preview goes on', s)
        done(ctx, pg)
        # main runs out while it fades for the preview (Play universe)
        ctx, pg = tab(loop='all')
        pg.evaluate("() => { const x = window.__AU.slice(0, 2).find(x => !x.paused); x.currentTime = x.duration - 0.12; }"); press(pg, 900); mid, n = st(pg), snd(pg)
        pg.click('.axm-pp'); pg.wait_for_timeout(1300); s = st(pg)
        R.check(only_pv(n) and s['playing'], 'Row 14: main reaching its end just as a preview starts: nothing sounds under the preview, the music carries on after', [mid['track'], s['track'], n])
        done(ctx, pg)

        # 15. missing file
        ctx, pg = tab(); pg.route('**/champion-themes/goku.mp3', lambda x: x.fulfill(status=404, body='')); press(pg, 1300); s = st(pg)
        note = pg.inner_text('.sp-theme-note')
        R.check(not s['preview'] and s['previewMissing'] == 'champion-goku' and not s['missing'] and s['playing'] and s['track'] == 'champion-thor' and note == 'Audio file not found',
                'Row 15, missing file: "Audio file not found", main resumes, main\u2019s own flag untouched', [s, note])
        pg.unroute('**/champion-themes/goku.mp3'); press(pg); R.check(st(pg)['preview'] is not None and pg.inner_text('.sp-theme-note') == '', 'Row 15: Preview can be tried again')
        done(ctx, pg)

        # 16. leaving mid-preview
        ctx, pg = tab(); press(pg, 1500); held = st(pg)['time']
        pg.click('#spotlight .sp-open'); pg.wait_for_url('**/champions/goku.html')
        pos = pg.evaluate("() => JSON.parse(sessionStorage.getItem('ax-music-pos'))")
        pg.wait_for_function('() => window.ArchiveMusic && ArchiveMusic.state().playing', timeout=15000); pg.wait_for_timeout(600); s = st(pg)
        R.check(pos['id'] == 'champion-thor' and s['track'] == 'champion-thor' and held - .1 <= s['time'] <= held + 4 and not s['preview'], 'Row 16, leaving mid-preview: only main is saved; the sheet carries on with it', [held, pos, s])
        # 17. an Archive swap mid-preview
        pg.goto(S.base + 'lore/wiki/goku.html'); pg.wait_for_function('() => window.ArchiveMusic && ArchiveMusic.state().playing', timeout=15000)
        pg.evaluate("() => { window.__same = 1; ArchiveMusic.preview('champion-loki'); }"); pg.wait_for_timeout(600); n = snd(pg)
        pg.evaluate("() => ArchiveShell.go(new URL('lore/wiki/superman.html', ArchiveShell.root).href)"); pg.wait_for_function('() => /superman/.test(location.pathname)'); pg.wait_for_timeout(1300); s = st(pg)
        R.check(only_pv(n, 'loki.mp3') and pg.evaluate('() => window.__same') == 1 and not s['preview'] and s['playing'] and s['track'] == 'champion-thor', 'Row 17, an Archive page swap: the preview ends, main resumes', [n, s])
        done(ctx, pg)

        # 18. reduced motion, 19. iPhone
        for name, kw in (('Row 18, reduced motion', {'reduced': True}), ('Row 19, volume can\u2019t be set (as on an iPhone)', {'extra': IOS})):
            ctx, pg = tab(**kw); pg.evaluate('() => { window.__log.length = 0; }')
            press(pg, 700); n = snd(pg); skip(pg, 0.9); ended(pg); pg.wait_for_timeout(700)
            log = pg.evaluate('() => window.__log'); full = 1 if 'extra' in kw else VOL
            part = [v for v in log if any(0.001 < x < full - .001 for x in v[2:])] if 'reduced' in kw else []
            over = [v for v in log if (v[0] or v[1]) and any(x > .001 for x in v[2:])]
            R.check(only_pv(n) and st(pg)['playing'] and not part and len(over) <= 1, name + ': hard cuts, never two tracks at once', {'partial': part[:3], 'overlap': over[:3], 'end': st(pg)['track']})
            if 'reduced' in kw: 
                pg.evaluate("() => ArchiveMusic.preview('champion-goku')"); pg.wait_for_timeout(300)
                R.check(pg.evaluate("() => getComputedStyle(document.querySelector('.card-bars i')).animationName") == 'none', 'Reduced motion: the bars stand still')
            done(ctx, pg)

        # what a preview leaves alone
        ctx, pg = tab(q='', on=False); bd = pg.evaluate(P.BD); u = pg.url; ent = pg.evaluate(P.ENTRY); saved = pg.evaluate("() => [localStorage.getItem('ax-music'), JSON.parse(sessionStorage.getItem('ax-music-pos')).id]")
        press(pg, 1200)
        R.check(pg.evaluate(P.BD) == bd and pg.url == u and pg.evaluate(P.ENTRY) == ent and not pg.evaluate(P.SPOT)['pinned'] and pg.evaluate("() => [localStorage.getItem('ax-music'), JSON.parse(sessionStorage.getItem('ax-music-pos')).id]") == saved,
                'A preview changes neither the backdrop, the selection, the URL nor anything saved', [bd, saved])
        R.check(pg.evaluate("() => getComputedStyle(document.querySelector('.card-bars i')).animationName") == 'card-bars', 'The bars move while it plays')
        skip(pg, .5); ended(pg); pg.wait_for_timeout(200); R.check(pg.locator('.card-bars').count() == 0 and pg.inner_text('.sp-time') == '30 seconds', 'They stop with it')
        done(ctx, pg)

        # the phone sheet
        ctx, pg = tab(390, 844, q='', on=False); P.scroll_to(pg, 'goku'); pg.tap(P.cell(pg, 'goku') + ' .champion-card'); pg.wait_for_timeout(300); press(pg)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        R.check(st(pg)['preview'] is not None and pg.is_visible(P.cell(pg, 'goku') + ' .card-bars') and pg.evaluate(PILL)['b'] == 'Stop preview', 'Phone: closing the sheet leaves the preview going, with the bars and the pill\u2019s Stop')
        pg.tap('.axm-pp'); pg.wait_for_timeout(500); R.check(snd(pg) == {'main': [], 'pv': []} and not st(pg)['on'], 'Phone: the pill stops it')
        done(ctx, pg)

        # the universe theme buttons, beside the pills of the rail's Universes group
        ctx, pg = tab(q='?fin=0', on=False, follow=True)
        r = pg.evaluate("""() => [...document.querySelectorAll('.uni-pair')].filter(s => !s.hidden).map(s => [s.dataset.universe, !!s.querySelector('.uni-play'), !!(ARCHIVE_AMBIENCE.universes.find(u => u.id === s.dataset.universe) || {}).track])""")
        R.check(len(r) == 22 and all(x == y for _, x, y in r) and sum(x for _, x, y in r) == 9, 'A theme button on the 9 universes with a theme, none on the other 13', [x[0] for x in r if not x[1]])
        B = '.uni-pair[data-universe="dc"] .uni-play'; pg.click(B); pg.wait_for_timeout(1200); s = st(pg)
        R.check(s['track'] == 'dc' and s['on'] and s['playing'] and not s['follow'] and pg.get_attribute(B, 'aria-label') == 'Pause DC theme', 'A universe\u2019s theme button: its theme in the player, music on, Follow page off; the button reads Pause', s)
        pg.click(B); pg.wait_for_timeout(600); R.check(not st(pg)['playing'] and pg.get_attribute(B, 'aria-label') == 'Play DC theme', 'The button again pauses')
        u0 = pg.evaluate('__ROSTER_PAGE__.state()'); pg.click(B); pg.wait_for_timeout(500)
        R.check(pg.evaluate('__ROSTER_PAGE__.state()') == u0 and pg.get_attribute('.uni-pair[data-universe="dc"] .filter-pill', 'aria-pressed') == 'false' and 'is-playing' in pg.get_attribute(B, 'class'),
                'The theme button plays without pressing its pill: no filter changes, and it shows as playing', u0)
        pg.route('**/universe-themes/**', lambda x: x.fulfill(status=404, body='')); M = '.uni-pair[data-universe="marvel"] .uni-play'; pg.click(M); pg.wait_for_timeout(1500)
        R.check(pg.is_disabled(M) and pg.get_attribute(M, 'aria-label') == 'Marvel theme: audio file not found', 'A universe theme whose file is missing: the button says so and is disabled', pg.get_attribute(M, 'aria-label'))
        done(ctx, pg)

        # pressed before the player has loaded
        ctx = b.new_context(viewport={'width': 1500, 'height': 900}); ctx.add_init_script(HOOK); pg = ctx.new_page(); pg.errors = []; held_r = []
        pg.route('**/lore/archive-music.js', lambda x: held_r.append(x)); pg.goto(S.base + 'champions.html?pin=goku', wait_until='commit'); pg.wait_for_function('() => window.__ROSTER_PAGE__'); C.settled(pg); pg.click('#spotlight [data-act="preview"]')
        pg.wait_for_timeout(1500); [x.continue_() for x in held_r]; pg.wait_for_function('() => window.ArchiveMusic && ArchiveMusic.state().preview', timeout=8000); pg.wait_for_timeout(500)
        R.check(only_pv(snd(pg)), 'Preview pressed before the player has loaded: it plays once it has', snd(pg)); done(ctx, pg)
        R.check(not errors, 'No page errors', errors[:4])
        b.close()
    raise SystemExit(R.save(a.out))


if __name__ == '__main__':
    main()
