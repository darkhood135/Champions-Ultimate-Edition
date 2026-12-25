"""
test_link_pages.py - every link page in a real browser (2026-12-21, link pages overhaul Phase 2)

  python test_link_pages.py [--root SITE] [--fonts DIR] [--only layout,music]

Needs Playwright (see tools/roster/README.md). Serves the site with tools/p4/range_server.py.
--fonts DIR  @fontsource/inter/files, where Google Fonts can't be reached, so widths are measured in the real font
Whether the pages say what the data says is tools/roster/check_roster.js's job; this is what only a browser can tell.

links     every link on every page leads to a file, and to an id that exists when it has a #
nojs      with JavaScript off every page has the same words, the bar's menu opens, and there is no backdrop or player
layout    all pages at 2000, 1500, 1100, 821, 390 and 320px: nothing wider than the window, nothing cut off, the bar on one
          row, nothing under the music pill or the credit button at the end of the page
rail      stays put, clear of the credit button; on short windows its end can be reached; keyboard focus in it is on screen;
          the counts jump to their sections
files     no request to the site fails, no page error; each page shows the backdrop its data-universe says
contrast  text against the real pixels behind it, on one page for each of the ten backdrops (roster a11y.py's method)
keys      skip link, headings, visible focus, names of links, the phone menu by keyboard, 40px targets on every page
music     off: nothing plays. On: the same track carries on roster > link > sheet > link; the universe's theme follows
tips      a status named in quotes on an effect row is a term and js/term-tips.js opens its box (sheet_tips.py, shared with
          the item and summon sheets): by mouse, keyboard and touch; the term lies in front of the link that covers its row
"""
import re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE.parent / 'roster')]
import phase1_common as C, a11y as A, link_model
from playwright.sync_api import sync_playwright

WIDTHS = [(2000, 1100), (1500, 900), (1100, 900), (821, 900), (390, 844), (320, 568)]
AUTOPLAY = ['--autoplay-policy=no-user-gesture-required']
PREF = "localStorage.setItem('ax-music', JSON.stringify({ on: %s, vol: 0.02, follow: true, loop: 'one' }))"
STATE = "() => { const s = ArchiveMusic.state(); return { track: s.track, playing: s.playing, time: s.time }; }"
WORDS = "() => { const c = document.querySelector('main').cloneNode(true); return c.textContent.replace(/\\s+/g, ' ').trim(); }"


def fonts(ctx, folder):
    if not folder: return
    faces = [(w, 'normal') for w in (400, 500, 600, 700, 800)] + [(w, 'italic') for w in (400, 600, 700)]
    css = ''.join("@font-face{font-family:Inter;font-weight:%d;font-style:%s;src:url(https://fonts.gstatic.com/i%d-%s.woff2) format('woff2')}" % (w, st, w, st) for w, st in faces)
    ctx.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(content_type='text/css', headers={'access-control-allow-origin': '*'}, body=css))
    ctx.route('https://fonts.gstatic.com/**', lambda r: r.fulfill(content_type='font/woff2', headers={'access-control-allow-origin': '*'},
              path=str(Path(folder) / ('inter-latin-' + r.request.url.split('/i')[-1]))))


def small(pg):
    """a11y.py's target check. A .who link covers its whole card or row, so that is what is measured for it."""
    t = pg.evaluate(A.TARGETS, True)
    t['bad'] = [x for x in t['bad'] if not x.startswith('who ')] + pg.evaluate("() => [...document.querySelectorAll('.who')].map(e => [e.closest('.hon, .row').getBoundingClientRect(), e]).filter(([r, e]) => Math.min(r.width, r.height) < 40).map(([r, e]) => 'who ' + e.textContent)")
    return t


def ready(pg):
    pg.wait_for_function("() => window.ArchiveMusic && document.documentElement.classList.contains('ax-bd') && document.querySelector('.axm-pill')", timeout=20000)


def main():
    a = C.args(lambda ap: (ap.add_argument('--fonts'), ap.add_argument('--only', default='')))
    want = set(a.only.split(',')) if a.only else set('links nojs layout rail files contrast keys music tips'.split())
    R, root = C.Report('link-pages'), Path(a.root)
    M = link_model.build(root); PG = M['pages']; pages = {n: p['href'] for n, p in PG.items()}

    if 'links' in want:
        ids, bad, n = {}, [], 0
        def has(path, frag):
            if path not in ids: ids[path] = set(re.findall(r'\bid="([^"]+)"', path.read_text(encoding='utf-8'))) if path.is_file() else None
            return ids[path] is not None and (not frag or frag in ids[path])
        for f in pages.values():
            for h in re.findall(r'<a [^>]*?href="([^"]+)"', (root / f).read_text(encoding='utf-8')):
                n += 1; u, _, frag = h.partition('#'); u = u.split('?')[0]
                if not has((root / 'links' / u).resolve() if u else (root / f).resolve(), frag): bad.append((f, h))
        R.check(not bad, 'Links: all %d links on %d pages lead somewhere' % (n, len(pages)), bad[:6])

    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=AUTOPLAY)
        def context(w, h, **k):
            init = k.pop('init', None); c = b.new_context(viewport={'width': w, 'height': h}, **k); fonts(c, a.fonts)
            if init: c.add_init_script(init)
            return c

        if 'nojs' in want:
            on, off = context(1100, 900), context(1100, 900, java_script_enabled=False); x, y = on.new_page(), off.new_page(); bad = []
            for f in pages.values():
                x.goto(S.base + f); y.goto(S.base + f)
                # evaluate still works with scripts off; it is the page's own code that doesn't run
                if x.evaluate(WORDS) != y.evaluate(WORDS): bad.append(f)
            R.check(not bad, 'No JavaScript: the same words on all %d pages' % len(pages), bad)
            y.set_viewport_size({'width': 390, 'height': 844}); y.goto(S.base + 'links/villain.html')
            y.click('.site-menu summary'); R.check(y.is_visible('.site-menu nav a:last-child'), 'No JavaScript: the phone menu opens')
            R.check(not y.query_selector('.axa-bd') and not y.query_selector('.axm-pill'), 'No JavaScript: no backdrop, no player')
            on.close(); off.close()

        if 'layout' in want:
            for w, h in WIDTHS:
                c = context(w, h, has_touch=w < 600, is_mobile=False); pg = c.new_page(); wide, bar, under, clip = [], [], [], []
                for n, f in pages.items():
                    pg.goto(S.base + f); ready(pg)
                    g = pg.evaluate("""() => {
                      const W = document.documentElement.clientWidth, vis = e => e.getClientRects().length > 0;
                      const main = [...document.querySelectorAll('main *, .site-bar *')].filter(vis);
                      const over = main.filter(e => !e.closest('.wide')).filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 0.5 || r.left < -0.5; }).map(e => e.className || e.tagName);
                      const cut = [...document.querySelectorAll('h1, h2, h3, .champion-name, .role-badge, .fx, .from, .src, .needs, .cat-chip, .link-pill, .prev-next a, .counts li, .counts li > *, .btn')].filter(e => vis(e) && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim());
                      const strip = document.querySelector('.counts').getBoundingClientRect().right;
                      document.querySelectorAll('.counts li').forEach(e => { if (e.getBoundingClientRect().right > strip + 0.5) cut.push('counts: ' + e.textContent.trim()); });
                      const bar = document.querySelector('.site-bar').getBoundingClientRect().height;
                      const nav = [...document.querySelectorAll('.site-nav a')].filter(vis).map(e => Math.round(e.getBoundingClientRect().top));
                      window.scrollTo(0, 1e6);
                      const last = Math.max(...[...document.querySelectorAll('.panel, .quiet, .rail, .more--narrow')].filter(vis).map(e => e.getBoundingClientRect().bottom));
                      const pill = document.querySelector('.axm-pill').getBoundingClientRect().top, cr = document.querySelector('.axa-credit').getBoundingClientRect().top;
                      return { sw: document.documentElement.scrollWidth - W, over, cut, bar, rows: new Set(nav).size, n: nav.length, room: Math.min(pill, cr) - last };
                    }""")
                    if g['sw'] > 0 or g['over']: wide.append((f, g['sw'], g['over'][:3]))
                    if g['cut']: clip.append((f, g['cut'][:3]))
                    if g['bar'] > 60 or g['rows'] > 1 or g['n'] != (9 if w >= 1040 else 0): bar.append((f, g['bar'], g['rows'], g['n']))
                    if g['room'] < 4: under.append((f, round(g['room'])))
                R.check(not wide, '%dpx: nothing wider than the window on %d pages' % (w, len(pages)), wide[:6])
                R.check(not clip, '%dpx: no name, title or badge cut off' % w, clip[:8])
                R.check(not bar, '%dpx: the site bar is one row, %s' % (w, 'nine links' if w >= 1040 else 'behind Menu'), bar[:4])
                R.check(not under, '%dpx: the last section clears the music pill and the credit button' % w, under[:6])
                c.close()
            # either side of the menu's breakpoint
            c = context(1040, 800); pg = c.new_page(); pg.goto(S.base + 'links/villain.html')
            fit = "() => { const r = document.querySelector('.site-nav').getBoundingClientRect(); return [Math.round(r.right), document.documentElement.clientWidth - 32, getComputedStyle(document.querySelector('.site-menu')).display]; }"
            r = pg.evaluate(fit); R.check(r[0] <= r[1] and r[2] == 'none', '1040px: all nine links fit in the bar', r)
            pg.set_viewport_size({'width': 1039, 'height': 800}); R.check(pg.is_visible('.site-menu summary') and not pg.is_visible('.site-nav'), '1039px: the Menu button takes over')
            c.close()

        if 'rail' in want:
            at = "() => { const r = document.querySelector('.rail').getBoundingClientRect(), k = document.querySelector('.axa-credit-btn').getBoundingClientRect(); return { y: scrollY, top: r.top, bottom: r.bottom, h: innerHeight, credit: k.top, under: r.left < k.right }; }"
            seen = "() => { const e = document.activeElement, r = e.getBoundingClientRect(); return [r.top >= -1 && r.bottom <= innerHeight + 1, e.textContent.trim().slice(0, 24), Math.round(r.top)]; }"
            for w, h, f in ((2000, 1100, 'villain'), (1500, 900, 'hero'), (1366, 650, 'road-to-redemption'), (1100, 600, 'hero'), (1100, 480, 'villain')):
                c = context(w, h); pg = c.new_page(); pg.goto(S.base + 'links/%s.html' % f); ready(pg); tall = pg.evaluate("document.querySelector('.rail').offsetHeight")
                pg.evaluate("scrollTo(0, 1100)"); pg.wait_for_timeout(80); a1 = pg.evaluate(at); pg.evaluate("scrollBy(0, 150)"); pg.wait_for_timeout(80); a2 = pg.evaluate(at)
                end = pg.evaluate("document.documentElement.scrollHeight - innerHeight"); still = abs(a1['top'] - a2['top']) < 1 or a2['y'] >= end - 100
                fits = tall + 80 <= h
                R.check(still and a1['bottom'] <= a1['h'] and (not a1['under'] or a1['bottom'] <= a1['credit']) and (not fits or f != 'hero' or abs(a1['top'] - 18) < 1),
                        '%dx%d, %s: the rail (%dpx) stays put with its end on screen, clear of the credit button' % (w, h, f, tall), [a1, a2])
                off, n = [], pg.evaluate("document.querySelectorAll('.rail a').length")
                pg.evaluate('scrollTo(0, 0)'); pg.focus('.skip-link'); pg.keyboard.press('Enter')
                for _ in range(n): pg.keyboard.press('Tab'); v = pg.evaluate(seen); v[0] or off.append(v)
                pg.locator('.link-main a').first.focus(); pg.evaluate('scrollTo(0, 700)')
                for _ in range(n): pg.keyboard.press('Shift+Tab'); pg.wait_for_timeout(60); v = pg.evaluate(seen); v[0] or off.append(v)
                R.check(not off, '%dx%d, %s: keyboard focus in the rail is on screen, both ways' % (w, h, f), off[:4]); c.close()
            for w in (2000, 390):
                c = context(w, 844); pg = c.new_page(); bad = []
                for sec in ('members', 'honorary', 'leaders', 'supporting', 'opposing'):
                    pg.goto(S.base + 'links/villain.html'); ready(pg); pg.click('.counts a[href="#%s"]' % sec); pg.wait_for_timeout(80)
                    y = pg.evaluate("id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.top, scrollY + innerHeight >= document.documentElement.scrollHeight - 1]; }", sec)
                    if not (-1 <= y[0] <= 30 or (y[1] and 0 <= y[0] < 844) or (sec == 'members' and 0 <= y[0] < 844)): bad.append((sec, y))
                R.check(not bad, '%dpx: the five counts on Villain jump to their sections' % w, bad); c.close()

        if 'files' in want:
            c = context(1100, 900); pg = c.new_page(); fails, errs, wrong = [], [], []
            pg.on('response', lambda r: r.status >= 400 and r.url.startswith(S.base) and fails.append((r.status, r.url)))
            pg.on('requestfailed', lambda r: r.url.startswith(S.base) and 'ERR_ABORTED' not in str(r.failure) and fails.append((r.failure, r.url)))
            pg.on('pageerror', lambda e: errs.append((pg.url, str(e))))
            for n, f in pages.items():
                pg.goto(S.base + f, wait_until='load'); ready(pg)
                got = pg.evaluate("() => { const c = ArchiveAmbience.context(location.href); return [c.universe, c.backdrop && c.backdrop.src, !!(c.backdrop && c.backdrop.credit)]; }")
                if got[0] != PG[n]['universe'] or not got[1] or not got[2]: wrong.append((f, got, PG[n]['universe']))
            R.check(not fails, 'Files: no request to the site fails on %d pages' % len(pages), fails[:6])
            R.check(not errs, 'Files: no page errors', errs[:4])
            R.check(not wrong, 'Backdrop: every page has its universe\u2019s, with a credit', wrong[:5]); c.close()

        if 'contrast' in want:
            one = {}
            for n, x in PG.items():
                k = x['universe']; size = sum(len(x[s]) for s in ('leaders', 'supporting', 'opposing')) + len(x['members'])
                if k not in one or size > one[k][0]: one[k] = (size, x['href'], n)
            for w, h in ((2000, 1100), (390, 844)):
                c = context(w, h); pg = c.new_page()
                for u, (_, f, n) in sorted(one.items()):
                    pg.goto(S.base + f); ready(pg); pg.wait_for_timeout(900)
                    # the player's own controls float over the page while it scrolls; the roster tests measure them
                    pg.add_style_tag(content='.axm-pill, .axa-credit { visibility: hidden }')
                    A.contrast_pass(pg, R, '%s, %dpx, top (%s)' % (n, w, u))
                    pg.evaluate("() => { const e = document.querySelector('[aria-labelledby=h-allies], [aria-labelledby=h-enemies], .quiet'); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 40); }"); pg.wait_for_timeout(400)
                    A.contrast_pass(pg, R, '%s, %dpx, effects (%s)' % (n, w, u))
                for f, sel in (('villain', '#honorary'), ('gryffindor', '#honorary'), ('villain', '#opposing'), ('mouthwashing', '.more--narrow' if w == 390 else '.more--wide')):
                    pg.goto(S.base + 'links/%s.html' % f); ready(pg); pg.wait_for_timeout(700); pg.add_style_tag(content='.axm-pill, .axa-credit { visibility: hidden }')
                    pg.locator(sel).scroll_into_view_if_needed(); pg.wait_for_timeout(300); A.contrast_pass(pg, R, '%s, %dpx, %s' % (f, w, sel))
                if w == 390:
                    pg.evaluate('window.scrollTo(0, 0)'); pg.click('.site-menu summary'); pg.wait_for_timeout(100); A.contrast_pass(pg, R, 'The phone menu, open')
                c.close()

        if 'keys' in want:
            c = context(1100, 900); pg = c.new_page(); odd = []
            for f in pages.values():
                pg.goto(S.base + f)
                hs = pg.evaluate("() => [...document.querySelectorAll('h1,h2,h3')].map(h => h.tagName + ' ' + h.textContent.trim())")
                lv = [int(x[1]) for x in hs]
                if lv.count(1) != 1 or lv[0] != 1 or 'H2 Lineup' not in hs: odd.append((f, hs))
            R.check(not odd, 'Headings: one h1 first, then Lineup and the effect panels, on every page', odd[:3])
            unnamed = []
            for f in pages.values():
                pg.goto(S.base + f); unnamed += [(f, x) for x in pg.evaluate("() => [...document.querySelectorAll('main a')].filter(e => !e.textContent.trim() || e.textContent.trim().length > 60).map(e => e.outerHTML.slice(0, 90))")]
            R.check(not unnamed, 'Names: every link in the pages has a short name of its own (none reads out a whole card)', unnamed[:4])
            pg.goto(S.base + 'links/hero.html'); ready(pg); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.className") == 'skip-link' and pg.evaluate("() => document.activeElement.getBoundingClientRect().top") >= 0, 'Keyboard: the first Tab shows the skip link')
            pg.keyboard.press('Enter'); pg.wait_for_timeout(100); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.className") == '' and pg.evaluate("() => !!document.activeElement.closest('.crumbs')"), 'Keyboard: it jumps past the site bar, to the breadcrumb', pg.evaluate("() => document.activeElement.outerHTML.slice(0, 80)"))
            pg.goto(S.base + 'links/hero.html'); ready(pg); none, n = [], 0
            for _ in range(75):
                pg.keyboard.press('Tab')
                r = pg.evaluate("() => { const e = document.activeElement, s = getComputedStyle(e); return e === document.body ? null : [e.className || e.textContent.trim().slice(0, 30), s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1 || s.boxShadow !== 'none' || (e.classList.contains('who') && getComputedStyle(e, '::after').outlineStyle !== 'none'), !!e.closest('#ax-shell-keep')]; }")
                if not r: break
                n += 1
                if not r[1] and not r[2]: none.append(r[0])
            R.check(not none and n > 40, 'Keyboard: %d tab stops on Hero, every one with a visible focus' % n, none[:6]); c.close()
            c = context(390, 844, has_touch=True); pg = c.new_page(); pg.goto(S.base + 'links/villain.html'); ready(pg)
            pg.focus('.site-menu summary'); pg.keyboard.press('Enter'); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.textContent") == 'Champions', 'Menu: opens with Enter, Tab reaches the first link')
            t = small(pg); R.check(not t['bad'], 'Phone, menu open: all %d targets are 40px or more' % t['n'], t['bad'][:8])
            pg.keyboard.press('Escape'); R.check(not pg.is_visible('.site-menu nav') and pg.evaluate("() => document.activeElement.tagName") == 'SUMMARY', 'Menu: Esc closes it and focus goes back to the button')
            pg.click('.site-menu summary'); pg.mouse.click(4, 780); R.check(not pg.is_visible('.site-menu nav'), 'Menu: a press outside closes it')
            bad = {}
            for f in pages.values():
                pg.goto(S.base + f); ready(pg); x = small(pg)['bad']
                if x: bad[f] = x[:4]
            R.check(not bad, 'Phone: every target on all %d pages is 40px or more' % len(pages), list(bad.items())[:5])
            pg.set_viewport_size({'width': 320, 'height': 420}); pg.goto(S.base + 'links/villain.html'); pg.click('.site-menu summary'); pg.locator('.site-menu nav a').last.scroll_into_view_if_needed()
            r = pg.evaluate("() => document.querySelector('.site-menu nav a:last-child').getBoundingClientRect().bottom"); R.check(r <= 420, 'Menu: every link can be reached on a very short screen', r); c.close()

        if 'music' in want:
            c = context(1100, 900, init=PREF % 'false'); pg = c.new_page()
            pg.add_init_script("window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.apply(this, arguments); };")
            loud = []
            for f in ('links/villain.html', 'links/saiyan.html', 'links/backrooms.html', 'links/heralds-of-galactus.html'):
                pg.goto(S.base + f); ready(pg); pg.mouse.click(5, 500); pg.keyboard.press('Tab'); pg.wait_for_timeout(1200)
                if pg.evaluate('window.__plays') or pg.evaluate(STATE)['playing']: loud.append(f)
            R.check(not loud, 'Music off: nothing plays on a link page, clicks and keys included', loud); c.close()
            c = context(1100, 900, init=PREF % 'true'); pg = c.new_page()
            play = lambda t: pg.wait_for_function("t => window.ArchiveMusic && ArchiveMusic.state().playing && ArchiveMusic.state().track === t && ArchiveMusic.state().time > 0.3", arg=t, timeout=20000)
            def step(sel, track, what, carries):
                before = pg.evaluate(STATE)
                with pg.expect_navigation(): pg.click(sel)
                try: play(track); now = pg.evaluate(STATE); good = (now['time'] > before['time'] - 1.5) if carries else True
                except Exception: now = pg.evaluate("() => window.ArchiveMusic && ArchiveMusic.state()"); good = False
                R.check(good and now['track'] == track, what, [before, now])
            pg.goto(S.base + 'champions.html'); play('multiversal'); pg.wait_for_timeout(3000)
            pg.evaluate("() => { const x = document.createElement('a'); x.id = 'go'; x.textContent = 'go'; x.href = 'links/villain.html'; x.style.cssText = 'position:fixed;top:0;left:0;z-index:999'; document.body.append(x); }")
            step('#go', 'multiversal', 'Music on: roster > Villain (mixed) carries on with Multiversal', True)
            pg.wait_for_timeout(2500)
            sheet = 'champion-frieza' if 'champion-frieza' in (root / 'lore/data/ambience.js').read_text(encoding='utf-8') else None
            step('.members a[href*="frieza"]', sheet, 'Villain > Frieza\u2019s sheet: his theme, as on any visit', False)
            pg.goto(S.base + 'links/saiyan.html'); play('dragon-ball'); R.check(True, 'A link of one universe plays that universe\u2019s theme (Saiyan: Dragon Ball)'); pg.wait_for_timeout(3000)
            pg.evaluate("() => { document.querySelector('.site-brand').id = 'go'; document.querySelector('#go').href = 'z-fighters.html'; }")
            step('#go', 'dragon-ball', 'Saiyan > Z Fighters: the same theme keeps going', True)
            pg.evaluate("() => { document.querySelector('.site-brand').id = 'go'; document.querySelector('#go').href = 'heralds-of-galactus.html'; }")
            step('#go', 'marvel', 'Z Fighters > Heralds of Galactus: Marvel\u2019s theme (its override)', False)
            step('.site-nav a:last-child', 'multiversal', 'The Archive from the site bar: a normal load, music still on', False)
            R.check(pg.evaluate("() => !document.querySelector('.site-bar') && !!document.querySelector('.ax-header')"), 'The Archive has its own header, not a swapped-in page')
            pg.go_back(); pg.wait_for_load_state(); R.check(pg.evaluate("() => !!document.querySelector('.site-bar') && document.title.startsWith('Heralds')"), 'Back from the Archive: the link page again'); c.close()
        if 'tips' in want:
            import sheet_tips                    # here, not at the top: it imports this file for ready()
            sheet_tips.run(R, S, root, context, list(pages.items()), 'link', 'link')
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    sys.exit(main())
