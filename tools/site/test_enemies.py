"""
test_enemies.py - the enemy sheets in a real browser (2026-12-25, enemies pages rework, part 1)

  python test_enemies.py [--root SITE] [--fonts DIR] [--only layout,music]

Needs Playwright (see tools/roster/README.md). Serves the site with tools/p4/range_server.py. It borrows
test_link_pages.py's helpers and sync_enemies.py's model. Whether the sheets say what the data says is
tools/roster/check_roster.js's job; this is what only a browser can tell. This is the sheets' half; enemies.html
(part 2 of the rework) gets the index half.

Two made-up sheets are also drawn, by sync_enemies.sheet() from a changed copy of the model, and served to the browser
in place of the real pages (nothing is written): the first finished enemy with Rewards (three panels in the briefing)
and a neighbour; and that neighbour, "Test Enemy", with no credited picture (a lettered tile), no battlefield
("Fought in" alone), no Behaviour and two stats left out. They show the parts no enemy has yet.

links     every link on every sheet leads to a file, and to an id that exists when it has a # (a mode chip: the mode's id
          in The Catechism)
nojs      with JavaScript off every sheet has the same words, "Read full description" opens, the bar's menu opens, there
          is no backdrop or player, and on a phone Appears on still comes before the kit
layout    all the sheets (and the two made-up ones) at 2000, 1500, 1100, 1000, 999, 640, 390 and 320px: nothing wider
          than the window, nothing cut off, the bar on one row; from 1000px the 340px side column (picture, Stats, Tags)
          beside the identity panel, then the briefing in one row of equal height (three panels: two and Rewards under
          them below 1280px), then the kit; under 1000px one column: picture, identity, Appears on, the kit, Behaviour,
          Rewards, Stats, Tags, each as wide as the next; the picture square; only what the enemy has (a stat row per
          stat, no Links panel, arrows only with a neighbour); the end clear of the music pill and the credit button
files     no request to the site fails, no page error; every picture shown loads, and a picture with no credit is never
          asked for; each sheet shows its universe's backdrop, credited
contrast  text against the real pixels behind it (roster a11y.py's method): every sheet top to bottom at 2000 and
          390px over its own universe's backdrop, with the description open too; the first sheet over each universe
          backdrop there is; the made-up sheets; the phone menu; nothing under 10px
keys      headings, names of links, skip link, visible focus on every tab stop; the battlefield, the mode chips and
          "Read full description" are tab stops, and no badge is; the phone menu; 40px targets on phones
music     off: nothing plays. On: the sheet plays its universe's theme (an enemy has none of its own), the site bar's
          Summons keeps the music going with Multiversal's, and Back returns to the universe's (needs the audio files;
          without them it says so and is skipped)
tips      a status named in quotes is a term and js/term-tips.js opens its box (sheet_tips.py), on kit lines,
          Behaviour lines and in the description
"""
import copy, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parent / 'roster'))
sys.dont_write_bytecode = True
import phase1_common as C, a11y as A, sync_enemies, sync_site_bar
import test_link_pages as L, sheet_tips
from playwright.sync_api import sync_playwright

WIDTHS = [(2000, 1100), (1500, 900), (1280, 900), (1279, 900), (1100, 900), (1000, 900), (999, 900), (640, 900), (390, 844), (320, 568)]
WORDS = "() => document.querySelector('.cs-root').textContent.replace(/\\s+/g, ' ').trim()"
HIDE_PLAYER = '.axm-pill, .axa-credit { visibility: hidden }'
EAGER = "async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); await Promise.all([...document.images].map(i => i.decode().catch(() => 0))); }"
MEASURE = """() => {
  const W = document.documentElement.clientWidth, vis = e => !!e && e.getClientRects().length > 0, q = s => document.querySelector(s);
  const all = [...document.querySelectorAll('.cs-root *, .site-bar *')].filter(vis);
  const over = all.filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 0.5 || r.left < -0.5; }).map(e => e.className || e.tagName);
  const cut = [...document.querySelectorAll('h1, h2, h3, h4, .cs-ab-slot, .cs-badge, .cs-pn-name, .cs-ent-name, .cs-ent-desc, .cs-pill, .cs-crumbs li, .en-mode, .en-src, .en-tile span, .cs-stat dd')].filter(e => vis(e) && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim().slice(0, 40));
  const nav = [...document.querySelectorAll('.site-nav a')].filter(vis).map(e => Math.round(e.getBoundingClientRect().top));
  const b = s => { const e = typeof s === 'string' ? q(s) : s; if (!vis(e)) return null; const r = e.getBoundingClientRect();
    return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top + scrollY), b: Math.round(r.bottom + scrollY), w: Math.round(r.width) }; };
  const side = [...document.querySelectorAll('.cs-left > .cs-panel')], p = q('.cs-portrait').getBoundingClientRect();
  const have = { stats: document.querySelectorAll('.cs-stat').length, quiet: !!q('.ss-quiet'), beh: !!q('.en-behaviour'), app: !!q('.en-appears'), rew: !!q('.en-rewards'), fields: document.querySelectorAll('.en-field').length,
    modes: document.querySelectorAll('.en-mode').length, cards: document.querySelectorAll('.cs-ab').length, tile: !!q('.en-tile'), img: !!q('.cs-portrait img'), arrows: document.querySelectorAll('.cs-pn-btn').length,
    links: [...document.querySelectorAll('.cs-panel-title')].some(e => e.textContent.trim() === 'Links'), badgeLinks: document.querySelectorAll('a.cs-badge').length };
  const out = { sw: document.documentElement.scrollWidth - W, over, cut, bar: q('.site-bar').getBoundingClientRect().height, rows: new Set(nav).size, n: nav.length, ratio: p.width / p.height, have,
    art: b('.cs-portrait-wrap'), id: b('.cs-identity'), beh: b('.en-behaviour'), app: b('.en-appears'), rew: b('.en-rewards'), kit: b('.cs-kit'), stats: b('.cs-stats'), sidePanels: side.map(b) };
  window.scrollTo(0, 1e6);
  const last = Math.max(...[...document.querySelectorAll('.cs-panel, .cs-ab')].filter(vis).map(e => e.getBoundingClientRect().bottom));
  out.room = Math.min(q('.axm-pill').getBoundingClientRect().top, q('.axa-credit').getBoundingClientRect().top) - last;
  return out; }"""


def made_up(M):
    """Two sheets no enemy needs yet, from a changed copy of the model: [(what, href, html)]. Served, never written."""
    nav = None
    first = copy.deepcopy(M['enemies'][0]); other = copy.deepcopy(first)
    first['rewards'] = [dict(when='On defeat', what='A made-up reward, once per battle, for each Champion without "Bleed".'), dict(when='First defeat', what='A made-up title.')]
    other.update(id='test-enemy', name='Test Enemy', href='enemies/test-enemy.html', art='images/enemy-images/test-enemy.jpg', shown=False, letters='TE', found=[], behaviour=[], rank='', accent='#7dd3fc',
                 stats=[x for x in other['stats'] if x[0] not in ('MAG', 'HEAL')], lacks=['MAG', 'HEAL'], tags=[t for t in other['tags'] if t[0] != 'Rank'])
    pair = [first, other]
    for i, m in enumerate(pair): m['pos'], m['of'], m['prev'], m['next'] = i + 1, 2, pair[i - 1]['id'], pair[(i + 1) % 2]['id']
    V = dict(M, enemies=pair)
    return V, [('with Rewards and a neighbour', first, 'first'), ('a lettered tile, no battlefield, no Behaviour, two stats left out', other, 'other')]


def main():
    a = C.args(lambda ap: (ap.add_argument('--fonts'), ap.add_argument('--only', default='')))
    want = set(a.only.split(',')) if a.only else set('links nojs layout files contrast keys music tips'.split())
    R, root = C.Report('enemies'), Path(a.root)
    M, problems = sync_enemies.build(root)
    R.check(not problems, 'The data builds: %d enemies in the roster, %d finished' % (len(M['roster']), len(M['enemies'])), problems[:5])
    I = M['enemies']; pages = {m['id']: m['href'] for m in I}; N = len(pages)
    nav = sync_site_bar.read_nav(root)
    V, made = made_up(M)
    made = [(what, m, sync_enemies.sheet(m, V, nav)) for what, m, _ in made]
    whole = next((m for m in I if m['found'] and m['behaviour']), I[0])     # a sheet with a full briefing

    if 'links' in want:
        ids, bad, n = {}, [], 0
        def has(path, frag):
            if path not in ids: ids[path] = set(re.findall(r'\bid="([^"]+)"', path.read_text(encoding='utf-8'))) if path.is_file() else None
            return ids[path] is not None and (not frag or frag in ids[path])
        for f in pages.values():
            for h in re.findall(r'<a [^>]*?href="([^"]+)"', (root / f).read_text(encoding='utf-8')):
                if re.match(r'https?:', h): continue                      # an artist's or a source's own site, in a credit
                n += 1; u, _, frag = h.partition('#'); u = u.split('?')[0]
                if not has((root / 'enemies' / u).resolve() if u else (root / f).resolve(), frag): bad.append((f, h))
        R.check(not bad, 'Links: all %d links on %d sheet%s lead somewhere (a mode chip to its mode in The Catechism)' % (n, N, '' if N == 1 else 's'), bad[:6])

    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=L.AUTOPLAY)
        def context(w, h, **k):
            init = k.pop('init', None); c = b.new_context(viewport={'width': w, 'height': h}, **k); L.fonts(c, a.fonts)
            if init: c.add_init_script(init)
            return c
        def serve(pg, m, html):
            """Answer the sheet's address with a made-up sheet (its neighbour's address too, so previous / next lead somewhere)."""
            def answer(r): r.fulfill(content_type='text/html; charset=utf-8', body=html)      # a handler with one argument: Playwright hands a second one the request
            pg.route('**/' + m['href'], answer)
        def every(pg):
            """(label, model, open it): the real sheets, then the made-up ones."""
            out = [(m['name'], m, (lambda m=m: pg.goto(S.base + m['href']))) for m in I]
            for what, m, html in made:
                def go(m=m, html=html):
                    pg.unroute('**/' + m['href']); serve(pg, m, html); pg.goto(S.base + m['href'])
                out.append(('made-up: %s (%s)' % (m['name'], what), m, go))
            return out

        if 'nojs' in want:
            on, off = context(1100, 900), context(1100, 900, java_script_enabled=False); x, y = on.new_page(), off.new_page(); bad = []
            for f in pages.values():
                x.goto(S.base + f); y.goto(S.base + f)
                if x.evaluate(WORDS) != y.evaluate(WORDS): bad.append(f)
            R.check(not bad, 'No JavaScript: the same words on all %d sheets' % N, bad)
            y.goto(S.base + whole['href']); shut = y.is_visible('.ss-more p'); y.click('.ss-more summary')
            R.check(not shut and y.is_visible('.ss-more p'), 'No JavaScript: "Read full description" opens')
            y.set_viewport_size({'width': 390, 'height': 844}); y.goto(S.base + whole['href'])
            y.click('.site-menu summary'); R.check(y.is_visible('.site-menu nav a:last-child'), 'No JavaScript: the phone menu opens')
            R.check(not y.query_selector('.axa-bd') and not y.query_selector('.axm-pill'), 'No JavaScript: no backdrop, no player')
            tops = y.evaluate("() => ['.en-appears', '.cs-kit', '.en-behaviour'].map(s => document.querySelector(s).getBoundingClientRect().top)")
            R.check(tops[0] < tops[1] < tops[2], 'No JavaScript: on a phone Appears on comes before the kit, and Behaviour after it', tops)
            on.close(); off.close()

        if 'layout' in want:
            for w, h in WIDTHS:
                c = context(w, h, has_touch=w < 700); pg = c.new_page(); wide, bar, under, clip, cols, brief, pic, parts = [], [], [], [], [], [], [], []
                n = 0
                for label, m, go in every(pg):
                    go(); L.ready(pg); n += 1
                    g = pg.evaluate(MEASURE)
                    if g['sw'] > 0 or g['over']: wide.append((label, g['sw'], g['over'][:3]))
                    if g['cut']: clip.append((label, g['cut'][:3]))
                    if g['bar'] > 60 or g['rows'] > 1 or g['n'] != (9 if w >= 1040 else 0): bar.append((label, g['bar'], g['rows'], g['n']))
                    if g['room'] < 4: under.append((label, round(g['room'])))
                    art, idp, kit, row = g['art'], g['id'], g['kit'], [x for x in (g['beh'], g['app'], g['rew']) if x]
                    if w >= 1000:
                        good = art['w'] == 340 and idp['l'] >= art['l'] + 340 + 20 and idp['t'] == art['t'] and kit['l'] == idp['l'] and kit['r'] == idp['r'] and g['stats']['l'] == art['l'] and g['stats']['t'] > art['b']
                        if not good: cols.append((label, art, idp, kit))
                        # the briefing: between the identity panel and the kit, as wide as both; one row of equal height, or two panels and Rewards under them
                        two_rows = len(row) == 3 and w < 1280
                        top_row = row[:2] if two_rows else row
                        ok = all(x['t'] >= idp['b'] and x['b'] <= kit['t'] for x in row) and len({x['t'] for x in top_row}) == 1 and len({x['b'] for x in top_row}) == 1 \
                             and top_row[0]['l'] == idp['l'] and top_row[-1]['r'] == idp['r'] and all(x['r'] < y['l'] for x, y in zip(top_row, top_row[1:]))
                        if two_rows: ok = ok and row[2]['t'] > row[0]['b'] and row[2]['l'] == idp['l'] and row[2]['r'] == idp['r']
                        if not ok: brief.append((label, row))
                    else:
                        order = [art, idp] + ([g['app']] if g['app'] else []) + [kit] + [x for x in (g['beh'], g['rew']) if x] + g['sidePanels']
                        tops = [x['t'] for x in order]
                        good = tops == sorted(tops) and len(set(tops)) == len(tops) and len({(x['l'], x['w']) for x in order[1:]}) == 1 and all(y['t'] >= x['b'] for x, y in zip(order, order[1:]))
                        if not good: cols.append((label, [(x['t'], x['l'], x['w']) for x in order]))
                    if abs(g['ratio'] - 1) > 0.02: pic.append((label, round(g['ratio'], 3)))
                    hv = g['have']
                    if hv['stats'] != len(m['stats']) or hv['quiet'] != bool(m['lacks']) or hv['beh'] != bool(m['behaviour']) or hv['app'] != bool(m['found'] or m['modes']) or hv['rew'] != bool(m['rewards']) \
                       or hv['fields'] != len(m['found']) or hv['modes'] != len(m['modes']) or hv['cards'] != len(m['kit']) or hv['tile'] == m['shown'] or hv['img'] != m['shown'] \
                       or hv['arrows'] != (2 if m['of'] > 1 else 0) or hv['links'] or hv['badgeLinks']: parts.append((label, hv))
                R.check(not wide, '%dpx: nothing wider than the window on %d sheets (%d of them made up)' % (w, n, len(made)), wide[:6])
                R.check(not clip, '%dpx: no name, title, badge, chip or label cut off' % w, clip[:8])
                R.check(not bar, '%dpx: the site bar is one row, %s' % (w, 'nine links' if w >= 1040 else 'behind Menu'), bar[:4])
                R.check(not cols, '%dpx: %s' % (w, 'the 340px side column (picture, Stats, Tags) beside the identity panel and the kit' if w >= 1000 else 'one column, each part under the last and as wide: picture, identity, Appears on, the kit, Behaviour, Rewards, Stats, Tags'), cols[:3])
                if w >= 1000: R.check(not brief, '%dpx: the briefing is between the identity panel and the kit, edge to edge, in one row of equal height%s' % (w, ' (three panels: two, and Rewards under them)' if w < 1280 else ''), brief[:3])
                R.check(not pic, '%dpx: the picture is square' % w, pic[:4])
                R.check(not parts, '%dpx: only what each enemy has (a row per stat, the quiet line, the briefing\u2019s panels, its cards, a picture or a tile, arrows only with a neighbour; no Links panel, no badge a link)' % w, parts[:4])
                R.check(not under, '%dpx: the last panel clears the music pill and the credit button' % w, under[:6])
                c.close()

        if 'files' in want:
            c = context(1100, 900); pg = c.new_page(); fails, errs, wrong, art, asked = [], [], [], [], []
            hidden = [m['art'] for m in I if not m['shown']] + [m['art'] for _, m, _ in made if not m['shown']]
            pg.on('request', lambda r: any(r.url.endswith('/' + x) for x in hidden) and asked.append(r.url))
            pg.on('response', lambda r: r.status >= 400 and r.url.startswith(S.base) and fails.append((r.status, r.url)))
            pg.on('requestfailed', lambda r: r.url.startswith(S.base) and 'ERR_ABORTED' not in str(r.failure) and fails.append((r.failure, r.url)))
            pg.on('pageerror', lambda e: errs.append((pg.url, str(e))))
            for label, m, go in every(pg):
                go(); pg.wait_for_load_state('load'); L.ready(pg)
                got = pg.evaluate("() => { const c = ArchiveAmbience.context(location.href), u = ARCHIVE_AMBIENCE.universes.find(x => x.id === document.body.dataset.universe); return [c.universe, c.backdrop && c.backdrop.src, !!(c.backdrop && c.backdrop.credit), u && u.backdrop]; }")
                if got[0] != m['universe'] or not got[1] or got[1] != got[3] or not got[2]: wrong.append((label, got, m['universe']))
                pg.evaluate(EAGER); pg.wait_for_timeout(150)
                art += [(label, x) for x in pg.evaluate("() => [...document.querySelectorAll('.cs-root img')].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src'))")]
            R.check(not fails, 'Files: no request to the site fails on %d sheets (%d made up)' % (N + len(made), len(made)), fails[:6])
            R.check(not errs, 'Files: no page errors', errs[:4])
            R.check(not art, 'Files: every picture on every sheet loads', art[:4])
            R.check(not asked, 'Files: a picture with no credit is never asked for (the made-up sheet\u2019s lettered tile, and its face in previous / next)', asked[:4])
            R.check(not wrong, 'Backdrop: every sheet shows its own universe\u2019s, with a credit', wrong[:5]); c.close()

        if 'contrast' in want:
            def down(pg, label, w, h):
                A.contrast_pass(pg, R, '%s, %dpx, top' % (label, w))
                stops = pg.evaluate("h => { const max = document.documentElement.scrollHeight - h, out = []; for (let y = h - 80; y < max; y += h - 80) out.push(y); if (max > 0) out.push(max); return out; }", h)
                for y in stops:
                    pg.evaluate("y => window.scrollTo(0, y)", y); pg.wait_for_timeout(250); A.contrast_pass(pg, R, '%s, %dpx, at %dpx down' % (label, w, y))
            for w, h in ((2000, 1100), (1100, 900), (390, 844)):
                c = context(w, h); pg = c.new_page()
                for label, m, go in every(pg):
                    go(); L.ready(pg); pg.wait_for_timeout(900)
                    pg.add_style_tag(content=HIDE_PLAYER)          # the player's own controls float over the page; the roster tests measure them
                    down(pg, '%s (%s)' % (label, m['universe']), w, h)
                    pg.evaluate("() => window.scrollTo(0, 0)"); pg.click('.ss-more summary'); pg.wait_for_timeout(250)
                    A.contrast_pass(pg, R, '%s, %dpx, the description open' % (label, w))
                c.close()
            # the first sheet over each universe backdrop: an enemy can belong to any universe
            c = context(800, 600); pg = c.new_page(); pg.goto(S.base + whole['href']); L.ready(pg)
            unis = pg.evaluate("() => ARCHIVE_AMBIENCE.universes.filter(u => u.backdrop).map(u => u.id)"); c.close()
            R.check(len(unis) >= 10, 'Ten universes have a backdrop', unis)
            f = whole['href']
            for w, h in ((2000, 1100), (390, 844)):
                for u in unis:
                    c = context(w, h); pg = c.new_page()
                    pg.route('**/' + f, (lambda u: lambda r: r.fulfill(content_type='text/html; charset=utf-8', body=re.sub(r'data-universe="[^"]*"', 'data-universe="%s"' % u, (root / f).read_text(encoding='utf-8'))))(u))
                    pg.goto(S.base + f); L.ready(pg); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE_PLAYER)
                    got = pg.evaluate("() => ArchiveAmbience.context(location.href).universe")
                    A.contrast_pass(pg, R, '%s over the %s backdrop, %dpx, top' % (whole['name'], got, w))
                    for sel, what in (('.en-appears', 'Appears on'), ('.cs-kit', 'the kit')):
                        pg.evaluate("s => { const e = document.querySelector(s); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 20); }", sel); pg.wait_for_timeout(300)
                        A.contrast_pass(pg, R, '%s over the %s backdrop, %dpx, %s' % (whole['name'], got, w, what))
                    c.close()
            c = context(390, 844); pg = c.new_page(); pg.goto(S.base + whole['href']); L.ready(pg); pg.add_style_tag(content=HIDE_PLAYER)
            pg.click('.site-menu summary'); pg.wait_for_timeout(100); A.contrast_pass(pg, R, 'The phone menu, open'); c.close()

        if 'keys' in want:
            c = context(1100, 900); pg = c.new_page(); odd, unnamed = [], []
            GROUP = sync_enemies.GROUPS
            for label, m, go in every(pg):
                go()
                hs = pg.evaluate("() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => h.tagName + ' ' + h.textContent.trim())")
                main = pg.evaluate("() => [...document.querySelectorAll('main h1, main h2, main h3, main h4')].map(h => +h.tagName[1])")
                steps = all(y - x <= 1 for x, y in zip(main, main[1:]))
                groups = {GROUP[k['group']] for k in m['kit']}
                panel = 'Appears on' if m['found'] else 'Fought in'
                if [x[1] for x in hs].count('1') != 1 or main[0] != 1 or not steps or 'H1 ' + m['name'] not in hs or 'H2 Stats' not in hs or ('H2 Tags' in hs) != bool(m['tags']) or not any(x.startswith('H2 Combat Kit') for x in hs) \
                   or ('H2 Behaviour' in hs) != bool(m['behaviour']) or 'H2 ' + panel not in hs or ('H3 Fought in' in hs) != bool(m['found']) or ('H2 Rewards' in hs) != bool(m['rewards']) \
                   or {x[3:] for x in hs if x.startswith('H3 ')} - {'Fought in'} != groups or [x[3:] for x in hs if x.startswith('H4 ')] != [k['name'] for k in m['kit']]: odd.append((label, hs[:10]))
                unnamed += [(label, x) for x in pg.evaluate("() => [...document.querySelectorAll('.cs-root a')].filter(e => { const n = (e.getAttribute('aria-label') || e.textContent).trim(); return !n || n.length > 70; }).map(e => e.outerHTML.slice(0, 90))")]
            R.check(not odd, 'Headings: one h1, the name; panels and Combat Kit are h2, "Fought in" and the kit groups h3, abilities h4; no level skipped in the main column', odd[:3])
            R.check(not unnamed, 'Names: every link on the sheets has a short name of its own', unnamed[:4])
            pg.unroute_all(); pg.goto(S.base + whole['href']); L.ready(pg); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.className") == 'skip-link' and pg.evaluate("() => document.activeElement.getBoundingClientRect().top") >= 0, 'Keyboard: the first Tab shows the skip link')
            pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
            R.check(pg.evaluate("() => document.activeElement.id") == 'main', 'Keyboard: it jumps to the main column, at the enemy\u2019s name')
            none, n, seen = [], 0, []
            for label, m, go in every(pg):
                go(); L.ready(pg)
                for _ in range(80):
                    pg.keyboard.press('Tab')
                    r = pg.evaluate("() => { const e = document.activeElement, s = getComputedStyle(e); return e === document.body ? null : [(e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 24), s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1 || s.boxShadow !== 'none', !!e.closest('.axm-pill, .axa-credit, [class^=axm], [class^=axa]')]; }")
                    if not r: break
                    n += 1; seen.append(r[0])
                    if not r[1] and not r[2]: none.append(r[0])
            R.check(not none and n > 40, 'Keyboard: %d tab stops on %d sheets, every one with a visible focus' % (n, N + len(made)), none[:6])
            R.check(any('en-field' in x for x in seen) and any(x.startswith('en-mode') for x in seen) and any('Read full description' in x for x in seen) and any('cs-pn-btn' in x for x in seen) and any('cs-term' in x for x in seen),
                    'Keyboard: a battlefield, the mode chips, "Read full description", previous / next and the status terms are tab stops')
            R.check(not any('cs-badge' in x for x in seen), 'Keyboard: no badge is a tab stop (the universe and the disposition are not links)')
            c.close()
            c = context(390, 844, has_touch=True); pg = c.new_page(); pg.goto(S.base + whole['href']); L.ready(pg)
            pg.focus('.site-menu summary'); pg.keyboard.press('Enter'); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.textContent") == 'Champions', 'Menu: opens with Enter, Tab reaches the first link')
            pg.keyboard.press('Escape'); R.check(not pg.is_visible('.site-menu nav') and pg.evaluate("() => document.activeElement.tagName") == 'SUMMARY', 'Menu: Esc closes it and focus goes back to the button')
            for w in (390, 320):
                pg.set_viewport_size({'width': w, 'height': 844 if w == 390 else 568}); bad = {}; n = 0
                for label, m, go in every(pg):
                    go(); L.ready(pg); t = pg.evaluate(A.TARGETS, True); n += t['n']
                    if t['bad']: bad[label] = t['bad'][:4]
                R.check(not bad, '%dpx phone: all %d targets on %d sheets are 40px or more' % (w, n, N + len(made)), list(bad.items())[:5])
            c.close()

        if 'music' in want:
            c = context(1100, 900, init=L.PREF % 'false'); pg = c.new_page()
            pg.add_init_script("window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.apply(this, arguments); };")
            loud = []
            for m in I:
                pg.goto(S.base + m['href']); L.ready(pg); pg.mouse.click(5, 500); pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.wait_for_timeout(1200)
                if pg.evaluate('window.__plays') or pg.evaluate(L.STATE)['playing']: loud.append(m['href'])
            R.check(not loud, 'Music off: nothing plays on an enemy sheet, clicks and keys included', loud); c.close()
            amb = (root / 'lore/data/ambience.js').read_text(encoding='utf-8'); m = whole; u = m['universe']
            need = [x for x in re.findall(r"file: '([^']+)'", amb) if x.endswith('/%s.mp3' % u) or '/multiversal.' in x]
            if u == 'multiversal' or len(need) < 2 or not all((root / x).is_file() for x in need):
                R.note('Music on: not run, the audio files are not in this copy (%s)' % ', '.join(need or ['none found']))
            else:
                c = context(1100, 900, init=L.PREF % 'true'); pg = c.new_page()
                play = lambda t: pg.wait_for_function("t => window.ArchiveMusic && ArchiveMusic.state().playing && ArchiveMusic.state().track === t && ArchiveMusic.state().time > 0.3", arg=t, timeout=20000)
                def at(track, what):
                    try: play(track); now = pg.evaluate(L.STATE)
                    except Exception: now = pg.evaluate("() => window.ArchiveMusic && ArchiveMusic.state()")
                    R.check(bool(now) and now['track'] == track and now['playing'], what, now)
                pg.goto(S.base + m['href']); at(u, 'Music on: %s\u2019s sheet plays its universe\u2019s theme (%s): an enemy has none of its own, and it is not the battlefield\u2019s' % (m['name'], u))
                pg.wait_for_timeout(2000)
                with pg.expect_navigation(): pg.click('.site-nav a[href$="summons.html"]')
                at('multiversal', 'The sheet > Summons, by the site bar: the music stays on, with Multiversal\u2019s theme'); pg.wait_for_timeout(1500)
                pg.go_back(); at(u, 'Back to the sheet: its universe\u2019s theme again')
                c.close()
        if 'tips' in want: sheet_tips.run(R, S, root, context, [(m['name'], m['href']) for m in I], 'enemy')
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    sys.exit(main())
