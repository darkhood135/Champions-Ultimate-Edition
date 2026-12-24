"""
test_items.py - the item sheets in a real browser (2026-12-23, items pages rework, part 1)

  python test_items.py [--root SITE] [--fonts DIR] [--only layout,music] [--pages sheets]

Needs Playwright (see tools/roster/README.md). Serves the site with tools/p4/range_server.py. It borrows
test_link_pages.py's helpers and sync_items.py's model. Whether the pages say what the data says is
tools/roster/check_roster.js's job; this is what only a browser can tell. This is the sheets' half; items.html
gets its half with its rework (part 2), and --pages will then take index too.

links     every link on every sheet leads to a file, and to an id that exists when it has a #
nojs      with JavaScript off every sheet has the same words and the bar's menu opens, and there is no backdrop or player
layout    all the sheets at 2000, 1500, 1100, 1000, 999, 640, 390 and 320px: nothing wider than the window, nothing cut
          off, the bar on one row; from 1000px the 340px side column beside the identity panel and the effect, the picture
          square and the description inside the identity panel; under it one column (picture 4:3, identity, the effect
          and the kit cards, About, then Created by, Found on, links, tags) with the description in About; the
          description shows once at every width; the end clear of the music pill and the credit button
files     no request to the site fails, no page error; every picture shown loads, and a picture with no credit is never
          asked for (the lettered tile); each sheet shows its universe's backdrop, credited
contrast  text against the real pixels behind it: every sheet, top to bottom, at 2000 and 390px over its own universe's
          backdrop, then one sheet of each type (the four accents) over each universe backdrop there is (roster a11y.py's
          method); nothing under 10px
keys      headings, names of links, skip link, visible focus on every tab stop, the type badge and the creators are
          tab stops, the phone menu, 40px targets on phones
music     off: nothing plays. On: a Champion's sheet > the item they create > the next item > its creator keeps the music
          going: the item's universe's theme, Multiversal's for an item with no home (needs the audio files; without
          them it says so and is skipped)
"""
import re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE.parent / 'roster'), str(HERE)]
import phase1_common as C, a11y as A, sync_items
import test_link_pages as L
from playwright.sync_api import sync_playwright

WIDTHS = [(2000, 1100), (1500, 900), (1100, 900), (1000, 900), (999, 900), (640, 900), (390, 844), (320, 568)]
WORDS = "() => document.querySelector('.cs-root').textContent.replace(/\\s+/g, ' ').trim()"
HIDE_PLAYER = '.axm-pill, .axa-credit { visibility: hidden }'
EAGER = "async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); await Promise.all([...document.images].map(i => i.decode().catch(() => 0))); }"


def main():
    a = C.args(lambda ap: (ap.add_argument('--fonts'), ap.add_argument('--only', default=''), ap.add_argument('--pages', default='sheets')))
    want = set(a.only.split(',')) if a.only else set('links nojs layout files contrast keys music'.split())
    R, root = C.Report('items'), Path(a.root)
    M, problems = sync_items.build(root)
    R.check(not problems, 'The data builds: %d items' % len(M['items']), problems[:5])
    I = M['items']; pages = {m['id']: m['href'] for m in I}; N = len(pages)
    by_type = {}
    for m in I: by_type.setdefault(m['type'], m)                       # one sheet of each type: the four accents
    with_makers = next(m for m in I if m['creators'] and m['found'])   # a sheet with every panel

    if 'links' in want:
        ids, bad, n = {}, [], 0
        def has(path, frag):
            if path not in ids: ids[path] = set(re.findall(r'\bid="([^"]+)"', path.read_text(encoding='utf-8'))) if path.is_file() else None
            return ids[path] is not None and (not frag or frag in ids[path])
        for f in pages.values():
            for h in re.findall(r'<a [^>]*?href="([^"]+)"', (root / f).read_text(encoding='utf-8')):
                if re.match(r'https?:', h): continue                      # an artist's or a source's own site, in a credit
                n += 1; u, _, frag = h.partition('#'); u = u.split('?')[0]
                if not has((root / 'items' / u).resolve() if u else (root / f).resolve(), frag): bad.append((f, h))
        R.check(not bad, 'Links: all %d links on %d sheets lead somewhere (a type badge to an id in The Catechism)' % (n, N), bad[:6])

    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=L.AUTOPLAY)
        def context(w, h, **k):
            init = k.pop('init', None); c = b.new_context(viewport={'width': w, 'height': h}, **k); L.fonts(c, a.fonts)
            if init: c.add_init_script(init)
            return c

        if 'nojs' in want:
            on, off = context(1100, 900), context(1100, 900, java_script_enabled=False); x, y = on.new_page(), off.new_page(); bad = []
            for f in pages.values():
                x.goto(S.base + f); y.goto(S.base + f)
                if x.evaluate(WORDS) != y.evaluate(WORDS): bad.append(f)
            R.check(not bad, 'No JavaScript: the same words on all %d sheets' % N, bad)
            y.set_viewport_size({'width': 390, 'height': 844}); y.goto(S.base + with_makers['href'])
            y.click('.site-menu summary'); R.check(y.is_visible('.site-menu nav a:last-child'), 'No JavaScript: the phone menu opens')
            R.check(not y.query_selector('.axa-bd') and not y.query_selector('.axm-pill'), 'No JavaScript: no backdrop, no player')
            R.check(y.is_visible('.it-about .it-desc') and not y.is_visible('.cs-identity .it-desc'), 'No JavaScript: on a phone the description is in About, after the effect')
            on.close(); off.close()

        if 'layout' in want:
            for w, h in WIDTHS:
                c = context(w, h, has_touch=w < 700); pg = c.new_page(); wide, bar, under, clip, cols, pic, desc, parts = [], [], [], [], [], [], [], []
                for m in I:
                    f = m['href']; pg.goto(S.base + f); L.ready(pg)
                    g = pg.evaluate("""() => {
                      const W = document.documentElement.clientWidth, vis = e => e.getClientRects().length > 0, top = e => Math.round(e.getBoundingClientRect().top + scrollY);
                      const all = [...document.querySelectorAll('.cs-root *, .site-bar *')].filter(vis);
                      const over = all.filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 0.5 || r.left < -0.5; }).map(e => e.className || e.tagName);
                      const cut = [...document.querySelectorAll('h1, h2, h3, h4, .cs-ab-slot, .cs-badge, .cs-pn-name, .cs-ent-name, .cs-ent-desc, .cs-pill, .cs-crumbs li, .it-tile span')].filter(e => vis(e) && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim().slice(0, 40));
                      const bar = document.querySelector('.site-bar').getBoundingClientRect().height;
                      const nav = [...document.querySelectorAll('.site-nav a')].filter(vis).map(e => Math.round(e.getBoundingClientRect().top));
                      const q = s => document.querySelector(s), box = s => q(s).getBoundingClientRect();
                      const panels = [...document.querySelectorAll('.cs-left > .cs-panel')];
                      const order = [top(q('.cs-portrait-wrap')), top(q('.cs-identity')), top(q('.cs-kit')), ...(vis(q('.it-about')) ? [top(q('.it-about'))] : []), ...panels.map(top)];
                      const side = { art: Math.round(box('.cs-portrait-wrap').width), left: Math.round(box('.cs-portrait-wrap').left), idLeft: Math.round(box('.cs-identity').left), kitLeft: Math.round(box('.cs-kit').left), kitTop: top(q('.cs-kit')), idTop: top(q('.cs-identity')), artTop: top(q('.cs-portrait-wrap')),
                                     kitW: Math.round(box('.cs-kit').width), idW: Math.round(box('.cs-identity').width) };
                      const p = box('.cs-portrait'), ratio = p.width / p.height;
                      const shown = [...document.querySelectorAll('.it-desc')].filter(vis).map(e => e.closest('.it-about') ? 'about' : 'identity');
                      const have = { by: !!q('.it-by'), found: !!q('.it-found'), none: !!q('.it-none'), cards: document.querySelectorAll('.cs-ab').length, effect: document.querySelectorAll('.it-effect').length, tile: !!q('.it-tile'), img: !!q('.cs-portrait img') };
                      window.scrollTo(0, 1e6);
                      const last = Math.max(...[...document.querySelectorAll('.cs-panel, .cs-ab')].filter(vis).map(e => e.getBoundingClientRect().bottom));
                      const pill = q('.axm-pill').getBoundingClientRect(), cr = q('.axa-credit').getBoundingClientRect();
                      return { sw: document.documentElement.scrollWidth - W, over, cut, bar, rows: new Set(nav).size, n: nav.length, order, side, ratio, shown, have, room: Math.min(pill.top, cr.top) - last };
                    }""")
                    if g['sw'] > 0 or g['over']: wide.append((f, g['sw'], g['over'][:3]))
                    if g['cut']: clip.append((f, g['cut'][:3]))
                    if g['bar'] > 60 or g['rows'] > 1 or g['n'] != (9 if w >= 1040 else 0): bar.append((f, g['bar'], g['rows'], g['n']))
                    if g['room'] < 4: under.append((f, round(g['room'])))
                    s = g['side']
                    if w >= 1000: good = s['art'] == 340 and s['kitLeft'] >= s['left'] + 340 + 20 and s['idTop'] == s['artTop'] and s['kitTop'] > s['idTop']
                    else: good = g['order'] == sorted(g['order']) and len(set(g['order'])) == len(g['order']) and s['kitLeft'] == s['idLeft'] and s['kitW'] == s['idW']
                    if not good: cols.append((f, s, g['order']))
                    if abs(g['ratio'] - (1 if w >= 1000 else 4 / 3)) > 0.02: pic.append((f, round(g['ratio'], 3)))
                    if g['shown'] != (['identity'] if w >= 1000 else ['about']): desc.append((f, g['shown']))
                    hv = g['have']
                    if hv['by'] != bool(m['creators']) or hv['found'] != bool(m['found']) or hv['none'] != (not m['creators'] or not m['found']) or hv['effect'] != 1 \
                       or hv['cards'] != 1 + sum(len(k['cards']) for k in m['kits']) or hv['tile'] == m['shown'] or hv['img'] != m['shown']: parts.append((f, hv))
                R.check(not wide, '%dpx: nothing wider than the window on %d sheets' % (w, N), wide[:6])
                R.check(not clip, '%dpx: no name, title, badge or label cut off' % w, clip[:8])
                R.check(not bar, '%dpx: the site bar is one row, %s' % (w, 'nine links' if w >= 1040 else 'behind Menu'), bar[:4])
                R.check(not cols, '%dpx: %s' % (w, 'the 340px side column beside the identity panel and the effect' if w >= 1000 else 'one column, each part as wide as the next: picture, identity, the effect and the kit cards, About, then the side panels'), cols[:3])
                R.check(not pic, '%dpx: the picture is %s' % (w, 'square' if w >= 1000 else '4:3'), pic[:4])
                R.check(not desc, '%dpx: the description shows once, %s' % (w, 'inside the identity panel' if w >= 1000 else 'in About, after the effect'), desc[:4])
                R.check(not parts, '%dpx: only what each item has (Created by, Found on, the quiet line, one effect card, its kit cards, a picture or a tile)' % w, parts[:4])
                R.check(not under, '%dpx: the last panel clears the music pill and the credit button' % w, under[:6])
                c.close()

        if 'files' in want:
            c = context(1100, 900); pg = c.new_page(); fails, errs, wrong, art, asked = [], [], [], [], []
            hidden = [m['art'] for m in I if not m['shown']]
            pg.on('request', lambda r: any(r.url.endswith('/' + x) for x in hidden) and asked.append(r.url))
            pg.on('response', lambda r: r.status >= 400 and r.url.startswith(S.base) and fails.append((r.status, r.url)))
            pg.on('requestfailed', lambda r: r.url.startswith(S.base) and 'ERR_ABORTED' not in str(r.failure) and fails.append((r.failure, r.url)))
            pg.on('pageerror', lambda e: errs.append((pg.url, str(e))))
            for m in I:
                pg.goto(S.base + m['href'], wait_until='load'); L.ready(pg)
                got = pg.evaluate("() => { const c = ArchiveAmbience.context(location.href); return [c.universe, c.backdrop && c.backdrop.src, !!(c.backdrop && c.backdrop.credit)]; }")
                if got[0] != m['universe'] or got[1] != 'images/backdrops/%s.webp' % m['universe'] or not got[2]: wrong.append((m['href'], got, m['universe']))
                pg.evaluate(EAGER); pg.wait_for_timeout(150)
                art += [(m['href'], x) for x in pg.evaluate("() => [...document.querySelectorAll('.cs-root img')].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src'))")]
            R.check(not fails, 'Files: no request to the site fails on %d sheets' % N, fails[:6])
            R.check(not errs, 'Files: no page errors', errs[:4])
            R.check(not art, 'Files: every picture on every sheet loads', art[:4])
            R.check(not asked, 'Files: a picture with no credit is never asked for (%d today: %s)' % (len(hidden), ', '.join(x.split('/')[-1] for x in hidden) or 'none'), asked[:4])
            R.check(not wrong, 'Backdrop: every sheet shows its own universe\u2019s, with a credit (Multiversal for an item with no home)', wrong[:5]); c.close()

        if 'contrast' in want:
            for w, h in ((2000, 1100), (390, 844)):
                c = context(w, h); pg = c.new_page()
                for m in I:
                    pg.goto(S.base + m['href']); L.ready(pg); pg.wait_for_timeout(900)
                    pg.add_style_tag(content=HIDE_PLAYER)          # the player's own controls float over the page; the roster tests measure them
                    A.contrast_pass(pg, R, '%s, %dpx, top (%s)' % (m['name'], w, m['universe']))
                    stops = pg.evaluate("h => { const max = document.documentElement.scrollHeight - h, out = []; for (let y = h - 80; y < max; y += h - 80) out.push(y); if (max > 0) out.push(max); return out; }", h)
                    for y in stops:
                        pg.evaluate("y => window.scrollTo(0, y)", y); pg.wait_for_timeout(250); A.contrast_pass(pg, R, '%s, %dpx, at %dpx down' % (m['name'], w, y))
                c.close()
            # one sheet of each type over each universe backdrop: an item can have any universe as its home
            c = context(800, 600); pg = c.new_page(); pg.goto(S.base + with_makers['href']); L.ready(pg)
            unis = pg.evaluate("() => ARCHIVE_AMBIENCE.universes.filter(u => u.backdrop).map(u => u.id)"); c.close()
            R.check(len(unis) >= 10, 'Ten universes have a backdrop', unis)
            for w, h in ((2000, 1100), (390, 844)):
                for t, m in by_type.items():
                    for u in unis:
                        c = context(w, h); pg = c.new_page(); f = m['href']
                        pg.route('**/' + f, (lambda u, f: lambda r: r.fulfill(content_type='text/html; charset=utf-8', body=re.sub(r'data-universe="[^"]*"', 'data-universe="%s"' % u, (root / f).read_text(encoding='utf-8'))))(u, f))
                        pg.goto(S.base + f); L.ready(pg); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE_PLAYER)
                        got = pg.evaluate("() => ArchiveAmbience.context(location.href).universe")
                        A.contrast_pass(pg, R, '%s (%s) over the %s backdrop, %dpx, top' % (m['name'], t, got, w))
                        pg.evaluate("() => { const e = document.querySelector('.cs-kit'); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 20); }"); pg.wait_for_timeout(300)
                        A.contrast_pass(pg, R, '%s (%s) over the %s backdrop, %dpx, the effect' % (m['name'], t, got, w)); c.close()
            c = context(390, 844); pg = c.new_page(); pg.goto(S.base + with_makers['href']); L.ready(pg); pg.add_style_tag(content=HIDE_PLAYER)
            pg.click('.site-menu summary'); pg.wait_for_timeout(100); A.contrast_pass(pg, R, 'The phone menu, open'); c.close()

        if 'keys' in want:
            c = context(1100, 900); pg = c.new_page(); odd, unnamed = [], []
            for m in I:
                pg.goto(S.base + m['href'])
                hs = pg.evaluate("() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => h.tagName + ' ' + h.textContent.trim())")
                main = pg.evaluate("() => [...document.querySelectorAll('main h1, main h2, main h3, main h4')].map(h => +h.tagName[1])")
                steps = all(y - x <= 1 for x, y in zip(main, main[1:]))
                cards = sum(len(k['cards']) for k in m['kits'])
                if [x[1] for x in hs].count('1') != 1 or main[0] != 1 or not steps or not any(x.startswith('H2 Effect') for x in hs) or 'H3 ' + m['effect']['name'] not in hs or 'H2 About' not in hs \
                   or ('H2 Created by' in hs) != bool(m['creators']) or ('H2 Found on' in hs) != bool(m['found']) or sum(x.startswith('H3 In ') for x in hs) != len(m['kits']) or sum(x.startswith('H4 ') for x in hs) != cards: odd.append((m['href'], hs[:8]))
                unnamed += [(m['href'], x) for x in pg.evaluate("() => [...document.querySelectorAll('.cs-root a')].filter(e => { const n = (e.getAttribute('aria-label') || e.textContent).trim(); return !n || n.length > 70; }).map(e => e.outerHTML.slice(0, 90))")]
            R.check(not odd, 'Headings: one h1; panels and Effect are h2, the effect and each "In \u2026\u2019s kit" h3, kit abilities h4, no level skipped in the main column', odd[:3])
            R.check(not unnamed, 'Names: every link on the sheets has a short name of its own', unnamed[:4])
            pg.goto(S.base + with_makers['href']); L.ready(pg); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.className") == 'skip-link' and pg.evaluate("() => document.activeElement.getBoundingClientRect().top") >= 0, 'Keyboard: the first Tab shows the skip link')
            pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
            R.check(pg.evaluate("() => document.activeElement.id") == 'main', 'Keyboard: it jumps to the main column, at the item\u2019s name')
            none, n, seen = [], 0, []
            for m in by_type.values():
                pg.goto(S.base + m['href']); L.ready(pg)
                for _ in range(60):
                    pg.keyboard.press('Tab')
                    r = pg.evaluate("() => { const e = document.activeElement, s = getComputedStyle(e); return e === document.body ? null : [(e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 24), s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1 || s.boxShadow !== 'none', !!e.closest('.axm-pill, .axa-credit, [class^=axm], [class^=axa]')]; }")
                    if not r: break
                    n += 1; seen.append(r[0])
                    if not r[1] and not r[2]: none.append(r[0])
            R.check(not none and n > 60, 'Keyboard: %d tab stops on four sheets (one of each type), every one with a visible focus' % n, none[:6])
            R.check(any('it-type' in x for x in seen) and any('is-round' in x for x in seen) and any('it-field' in x for x in seen), 'Keyboard: the type badge, a creator and a battlefield are tab stops')
            c.close()
            c = context(390, 844, has_touch=True); pg = c.new_page(); pg.goto(S.base + with_makers['href']); L.ready(pg)
            pg.focus('.site-menu summary'); pg.keyboard.press('Enter'); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.textContent") == 'Champions', 'Menu: opens with Enter, Tab reaches the first link')
            pg.keyboard.press('Escape'); R.check(not pg.is_visible('.site-menu nav') and pg.evaluate("() => document.activeElement.tagName") == 'SUMMARY', 'Menu: Esc closes it and focus goes back to the button')
            for w in (390, 320):
                pg.set_viewport_size({'width': w, 'height': 844 if w == 390 else 568}); bad = {}; n = 0
                for f in pages.values():
                    pg.goto(S.base + f); L.ready(pg); t = pg.evaluate(A.TARGETS, True); n += t['n']
                    if t['bad']: bad[f] = t['bad'][:4]
                R.check(not bad, '%dpx phone: all %d targets on %d sheets are 40px or more' % (w, n, N), list(bad.items())[:5])
            c.close()

        if 'music' in want:
            c = context(1100, 900, init=L.PREF % 'false'); pg = c.new_page()
            pg.add_init_script("window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.apply(this, arguments); };")
            loud = []
            for m in by_type.values():
                pg.goto(S.base + m['href']); L.ready(pg); pg.mouse.click(5, 500); pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.wait_for_timeout(1200)
                if pg.evaluate('window.__plays') or pg.evaluate(L.STATE)['playing']: loud.append(m['href'])
            R.check(not loud, 'Music off: nothing plays on an item sheet, clicks and keys included', loud); c.close()
            amb = (root / 'lore/data/ambience.js').read_text(encoding='utf-8')
            need = [x for x in re.findall(r"file: '([^']+)'", amb) if '/dragon-ball' in x or '/multiversal.' in x or 'champion-themes/krillin.' in x or 'champion-themes/batman.' in x]
            if len(need) < 4 or not all((root / x).is_file() for x in need):
                R.note('Music on: not run, the audio files are not in this copy (%s)' % ', '.join(need or ['none found']))
            else:
                c = context(1100, 900, init=L.PREF % 'true'); pg = c.new_page()
                play = lambda t: pg.wait_for_function("t => window.ArchiveMusic && ArchiveMusic.state().playing && ArchiveMusic.state().track === t && ArchiveMusic.state().time > 0.3", arg=t, timeout=20000)
                def step(sel, track, what, carries):
                    before = pg.evaluate(L.STATE)
                    with pg.expect_navigation(): pg.click(sel)
                    try: play(track); now = pg.evaluate(L.STATE); good = (now['time'] > before['time'] - 1.5) if carries else True
                    except Exception: now = pg.evaluate("() => window.ArchiveMusic && ArchiveMusic.state()"); good = False
                    R.check(good and now and now['track'] == track, what, [before, now])
                pg.goto(S.base + 'champions/krillin.html'); play('champion-krillin'); pg.wait_for_timeout(2500)
                step('.cs-ent[href$="senzu-bean.html"]', 'dragon-ball', 'Music on: Krillin\u2019s sheet > Senzu Bean: the music stays on, with Dragon Ball\u2019s theme (an item has none of its own)', False)
                pg.wait_for_timeout(2500)
                step('.cs-pn-btn.is-next', 'multiversal', 'Senzu Bean > Smoke Grenade (an item with no home universe): Multiversal\u2019s theme', False)
                pg.wait_for_timeout(2500)
                step('.cs-pn-btn.is-prev', 'dragon-ball', 'Smoke Grenade > Senzu Bean again: Dragon Ball\u2019s theme again', False)
                pg.go_back(); play('multiversal'); pg.wait_for_timeout(1500)
                step('.it-by .cs-ent', 'champion-batman', 'Smoke Grenade > Batman\u2019s sheet, by "Created by": his theme, as on any visit', False)
                c.close()
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    sys.exit(main())
