"""
test_home.py - the home page (index.html) in a real browser (2026-12-22)
Plan: Project doc claude/home-page-plan.md.

  python test_home.py [--root SITE] [--fonts DIR] [--only layout,music]

Setup and options as test_link_pages.py (beside this file), whose helpers it borrows.
Whether the page says what the data says is tools/roster/check_roster.js's job; this is what only a browser can tell.

links     every link on the page leads to a file; links into the Archive are marked for a normal page load
nojs      with JavaScript off: the same words, the credits list opens, the bar's menu opens, no backdrop or player
layout    at fifteen widths from 2000 to 320px (each side of every breakpoint): nothing wider than the window, nothing cut
          off, the bar on one row, the wordmark's two lines the same width, the Archive tiles five, three or two in a row or one row
          that scrolls sideways, the rail and the stage ending together, both on a 2000 x 1100 screen, the card clear of
          the credit band, nothing under the music pill or the credit button at the end, the credits list open or closed
files     no request to the site fails, no page error; the Multiversal backdrop, credited; every picture loaded
contrast  text against the real pixels behind it at 2000, 1100 and 390px, the credits list open
stages    the stage with every Champion backdrop there is (transformations too), in that Champion's colour: contrast on
          every piece of text, the name and the button at 4.5:1 on the card
keys      skip link, one h1 and four h2s, the order of the stops, visible focus, what the links are called, the phone menu,
          40px targets on phones
music     off: nothing plays, clicks included. On: the roster's track carries on here; the sheet then plays its own theme
"""
import json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE), str(HERE.parent / 'roster')]
import phase1_common as C, a11y as A, sync_home
from test_link_pages import fonts, ready, AUTOPLAY, PREF, STATE
from playwright.sync_api import sync_playwright

PAGE = 'index.html'
WIDTHS = [(2000, 1100), (1800, 1000), (1501, 900), (1500, 900), (1280, 900), (1100, 900), (1040, 900), (1039, 900), (1000, 900), (821, 900), (820, 900), (600, 900), (390, 844), (360, 740), (320, 568)]
# a closed credits list is not on the screen, though its words still have boxes
CLOSED = '.axm-pill, .axa-credit { visibility: hidden } details:not([open]) > :not(summary) { display: none }'
WORDS = "() => [document.querySelector('main'), document.querySelector('footer')].map(e => e.textContent.replace(/\\s+/g, ' ').trim()).join(' | ')"
GEOM = """() => {
  const W = document.documentElement.clientWidth, vis = e => e.getClientRects().length > 0, box = s => document.querySelector(s).getBoundingClientRect();
  const els = [...document.querySelectorAll('main *, footer *, .site-bar *')].filter(vis);
  const over = els.filter(e => !e.closest('.sr-only, .story-tiles')).filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 0.5 || r.left < -0.5; }).map(e => e.className || e.tagName);
  const cut = [...document.querySelectorAll('.menu-h, .index-head h2, .sec-name, .sec-count, .tagline, .lead, .real, .stage-tag, .story-tile strong, .story-tile small, .btn, .more, .status-chip, .rel-badge, .uni-badge, .pc, .stage-credit')]
    .concat([...document.querySelectorAll('.stage-info h2, .story-tile span')]).filter(e => vis(e) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map(e => e.textContent.trim().slice(0, 30));
  const inside = [...document.querySelectorAll('.sec-row, .story-tile, .stage-card, .rail')].filter(vis).filter(p => { const r = p.getBoundingClientRect(); return [...p.querySelectorAll('*')].some(e => vis(e) && !e.closest('.sr-only') && (e.getBoundingClientRect().right > r.right + 0.5 || e.getBoundingClientRect().bottom > r.bottom + 0.5)); }).map(e => e.className);
  const small = [...new Set(els.filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && !e.closest('.sr-only')).filter(e => parseFloat(getComputedStyle(e).fontSize) < 10).map(e => e.className + ' ' + getComputedStyle(e).fontSize))];
  const tiles = [...document.querySelectorAll('.story-tiles > li')], tops = tiles.map(li => Math.round(li.getBoundingClientRect().top)), list = document.querySelector('.story-tiles');
  const rail = box('.rail'), stage = box('.stage'), panel = box('.from-archive'), card = box('.stage-card'), credit = box('.stage-credit'), top = box('h1 b'), sub = box('.wm-sub');
  const nav = [...document.querySelectorAll('.site-nav a')].filter(vis).map(e => Math.round(e.getBoundingClientRect().top));
  const y = scrollY;
  return { sw: document.documentElement.scrollWidth - W, over, cut, inside, small, firstRow: tops.filter(t => t === tops[0]).length, n: tiles.length, scrolls: list.scrollWidth > list.clientWidth + 1,
    memories: vis(document.querySelector('.sec-count .x')), railEnd: Math.round(rail.bottom + y), colEnd: Math.round(panel.bottom + y), stageEnd: Math.round(stage.bottom + y), stageH: Math.round(stage.height),
    cardIn: card.left >= stage.left - 0.5 && card.right <= stage.right + 0.5 && card.bottom <= stage.bottom + 0.5 && card.top >= stage.top - 0.5,
    cardHitsCredit: !(card.top >= credit.bottom || card.right <= credit.left || card.left >= credit.right || card.bottom <= credit.top),
    wm: [top.width - parseFloat(getComputedStyle(document.querySelector('h1 b')).letterSpacing), sub.width, top.right - rail.right],        // the first line, less the space after its last letter
 bar: box('.site-bar').height, rows: new Set(nav).size, links: nav.length }; }"""
END = """() => { window.scrollTo(0, 1e6); const vis = e => e.getClientRects().length > 0;
  const last = Math.max(...[...document.querySelectorAll('.panel, .rail, .stage, .home-foot > *')].filter(vis).map(e => e.getBoundingClientRect().bottom));
  return Math.min(document.querySelector('.axm-pill').getBoundingClientRect().top, document.querySelector('.axa-credit').getBoundingClientRect().top) - last; }"""


def main():
    a = C.args(lambda ap: (ap.add_argument('--fonts'), ap.add_argument('--only', default='')))
    want = set(a.only.split(',')) if a.only else set('links nojs layout files contrast stages keys music'.split())
    R, root = C.Report('home'), Path(a.root)
    html = (root / PAGE).read_text(encoding='utf-8')
    M, problems, _ = sync_home.model(root)
    R.check(not problems, 'The data behind the page has no problems', problems[:4])

    if 'links' in want:
        hrefs = re.findall(r'<a [^>]*?href="([^"]+)"', html); bad = []
        for h in hrefs:
            u, _, frag = h.partition('#')
            if u and not (root / u).is_file(): bad.append(h)
            if frag and (not u or u == PAGE) and ' id="%s"' % frag not in html: bad.append(h)
        R.check(not bad and len(hrefs) > 30, 'Links: all %d links on the page lead somewhere' % len(hrefs), bad[:6])
        lore = re.findall(r'<a ([^>]*?href="lore[^"]*"[^>]*)>', html)
        R.check(lore and all('data-no-swap' in x for x in lore), 'Links: all %d links into the Archive ask for a normal page load' % len(lore))

    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=AUTOPLAY)
        def context(w, h, **k):
            init = k.pop('init', None); c = b.new_context(viewport={'width': w, 'height': h}, **k); fonts(c, a.fonts)
            if init: c.add_init_script(init)
            return c
        def opened(c, url=PAGE):
            pg = c.new_page(); pg.goto(S.base + url); ready(pg); pg.evaluate('document.fonts.ready'); return pg

        if 'nojs' in want:
            c = context(1100, 900); pg = opened(c); words = pg.evaluate(WORDS); c.close()
            c = context(1100, 900, java_script_enabled=False); pg = c.new_page(); pg.goto(S.base + PAGE)
            R.check(pg.evaluate(WORDS) == words and len(words) > 1500, 'No JavaScript: the same words (%d characters)' % len(words))
            R.check(pg.locator('.axa-bd, .axm-pill').count() == 0, 'No JavaScript: no backdrop and no player')
            pg.click('.art-credits summary'); R.check(pg.is_visible('.art-credits li >> nth=0'), 'No JavaScript: the credits list opens')
            pg.set_viewport_size({'width': 390, 'height': 844}); pg.click('.site-menu summary')
            R.check(pg.is_visible('.site-menu nav a >> nth=0'), 'No JavaScript: the phone menu opens'); c.close()

        if 'layout' in want:
            for w, h in WIDTHS:
                c = context(w, h, has_touch=w < 600); pg = opened(c); pg.wait_for_timeout(300); g = pg.evaluate(GEOM); bad = []
                per = 5 if w >= 1501 else 3 if w >= 1040 else 2 if w >= 821 else 1
                if g['sw'] > 0 or g['over']: bad.append(('wider than the window', g['sw'], g['over'][:4]))
                if g['cut'] or g['inside']: bad.append(('cut off', g['cut'][:4], g['inside'][:4]))
                if g['small']: bad.append(('under 10px', g['small'][:4]))
                if g['bar'] > 60 or g['rows'] > 1 or g['links'] != (9 if w >= 1040 else 0): bad.append(('the bar', g['bar'], g['rows'], g['links']))
                if abs(g['wm'][0] - g['wm'][1]) > 1 or g['wm'][2] > 0: bad.append(('the wordmark', g['wm']))
                if w >= 821 and (g['firstRow'] != min(per, g['n']) or g['scrolls']): bad.append(('tiles in a row', g['firstRow'], per))
                if w < 821 and (g['firstRow'] != g['n'] or not g['scrolls']): bad.append(('the tiles should be one row that scrolls', g['firstRow'], g['scrolls']))
                if g['memories'] != (w >= 1501 or 360 <= w <= 820): bad.append(('the Memories count shows' if g['memories'] else 'the Memories count is hidden',))
                if w >= 821 and (abs(g['railEnd'] - g['colEnd']) > 1 or g['stageH'] < 420): bad.append(('the rail and the stage column should end together', g['railEnd'], g['colEnd'], g['stageH']))
                if w >= 821 and (not g['cardIn'] or g['cardHitsCredit']): bad.append(('the card on the stage', g['cardIn'], g['cardHitsCredit']))
                if (w, h) == (2000, 1100) and max(g['railEnd'], g['colEnd']) > 1100: bad.append(('does not fit a 2000 x 1100 screen', g['railEnd'], g['colEnd']))
                room = pg.evaluate(END); pg.click('.art-credits summary'); pg.wait_for_timeout(150); room2 = pg.evaluate(END)
                g2 = pg.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
                if room < 0 or room2 < 0 or g2 > 0: bad.append(('under the pill or the credit button at the end', round(room), round(room2), g2))
                R.check(not bad, '%dpx: nothing wider than the window or cut off, %s, the end clear of the pill and the credit button' % (w, '%d tiles in a row' % per if per > 1 else 'the tiles in one row that scrolls'), bad)
                c.close()

        if 'files' in want:
            c = context(1100, 900); pg = c.new_page(); fails, errs = [], []
            pg.on('response', lambda r: r.status >= 400 and r.url.startswith(S.base) and fails.append((r.status, r.url)))
            pg.on('requestfailed', lambda r: r.url.startswith(S.base) and 'ERR_ABORTED' not in str(r.failure) and fails.append((r.failure, r.url)))
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(S.base + PAGE, wait_until='load'); ready(pg)
            pg.evaluate('window.scrollTo(0, 1e6)'); pg.click('.art-credits summary'); pg.wait_for_timeout(900)
            got = pg.evaluate("() => { const c = ArchiveAmbience.context(location.href); return [c.universe, c.backdrop && c.backdrop.src, !!(c.backdrop && c.backdrop.credit)]; }")
            R.check(not fails, 'Files: no request to the site fails, scrolled to the end', fails[:6])
            R.check(not errs, 'Files: no page errors', errs[:4])
            R.check(got[0] == 'multiversal' and got[1] and got[2], 'Backdrop: Multiversal, with a credit', got)
            imgs = pg.evaluate("""async () => { const bad = [...document.querySelectorAll('main img')].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src'));
              const u = /url\\("?([^")]*)"?\\)/.exec(getComputedStyle(document.querySelector('.stage-art')).backgroundImage); const im = new Image(); im.src = u ? u[1] : 'none';
              await im.decode().catch(() => bad.push('stage: ' + im.src)); return bad; }""")
            R.check(not imgs, 'Files: the portrait, the emblem, the icons and the stage\u2019s backdrop loaded', imgs[:5]); c.close()

        if 'contrast' in want:
            for w, h in ((2000, 1100), (1100, 1200), (390, 844)):
                c = context(w, h); pg = opened(c); pg.wait_for_timeout(900)
                pg.add_style_tag(content=CLOSED)
                A.contrast_pass(pg, R, 'Home, %dpx, top' % w)
                pg.click('.art-credits summary'); pg.evaluate('window.scrollTo(0, 1e6)'); pg.wait_for_timeout(300); A.contrast_pass(pg, R, 'Home, %dpx, the end with the credits open' % w)
                if w == 390:
                    pg.locator('.stage').scroll_into_view_if_needed(); pg.wait_for_timeout(300); A.contrast_pass(pg, R, 'Home, 390px, the stage')
                c.close()

        if 'stages' in want:
            c = context(2000, 1100); pg = opened(c); pg.add_style_tag(content=CLOSED)
            for f in ['lore/data/ambience.js', 'data/roster.js'] + ['data/champions/' + x.name for x in sorted((root / 'data/champions').glob('*.js')) if not x.name.startswith('_')]: pg.add_script_tag(url=S.base + f)
            stages = pg.evaluate("""() => { const out = []; for (const r of ROSTER.filter(r => r.finished)) { const st = ARCHIVE_AMBIENCE.champions[r.slug], c = CHAMPIONS[r.slug]; if (!st || !c) { out.push({ name: r.name, missing: true }); continue; }
              out.push({ name: r.name, accent: c.colors.accent, backdrop: st.backdrop, focus: st.focus });
              (c.forms || []).forEach(f => { const o = (st.forms || {})[f.id]; if (f.kind === 'transformation' && o) out.push({ name: f.name, accent: (f.colors || {}).accent || c.colors.accent, backdrop: o.backdrop, focus: o.focus }); }); } return out; }""")
            none = [s['name'] for s in stages if s.get('missing')]; stages = [s for s in stages if not s.get('missing')]
            if none: R.note('No backdrop of their own (they can\u2019t be featured yet): ' + ', '.join(none))
            low, fails, texts, lifted = [], [], 0, []
            for s in stages:
                ink = sync_home.ink(s['accent'])
                if ink != s['accent'].lower(): lifted.append('%s %s > %s' % (s['name'], s['accent'], ink))
                ok = pg.evaluate("""async s => { const st = document.querySelector('.stage'), art = document.querySelector('.stage-art'); st.style.setProperty('--accent', s.accent); st.style.setProperty('--ink', s.ink);
                  document.querySelector('.stage-info h2').textContent = s.name; const im = new Image(); im.src = s.backdrop; try { await im.decode(); } catch (e) { return false; }
                  art.style.backgroundImage = "url('" + s.backdrop + "')"; art.style.backgroundPosition = s.focus; return true; }""", dict(s, ink=ink))
                if not ok: fails.append(s['name'] + ': the backdrop did not load'); continue
                pg.wait_for_timeout(80)
                if sync_home.contrast(ink, sync_home.CARD) < 4.5: low.append((s['name'], ink))
                sub = C.Report('x'); import io, contextlib
                with contextlib.redirect_stdout(io.StringIO()): A.contrast_pass(pg, sub, s['name'])
                texts += 1; fails += ['%s: %s' % (s['name'], r['detail']) for r in sub.rows if r['ok'] is False]
            R.check(not fails and texts == len(stages) and texts >= 40, 'Stages: contrast on every piece of text over each of the %d Champion backdrops (%d Champions and their transformations)' % (texts, len(stages) - sum('(' in s['name'] or s['name'].startswith('Super ') for s in stages)), fails[:6])
            R.check(not low, 'Stages: every Champion\u2019s name and button colour is 4.5:1 or better on the card (%d of %d lightened to get there)' % (len(lifted), len(stages)), low[:6])
            if lifted: R.note('Lightened: ' + '; '.join(lifted))
            c.close()

        if 'keys' in want:
            c = context(1100, 900); pg = opened(c)
            pg.keyboard.press('Tab'); R.check(pg.evaluate("() => document.activeElement.className") == 'skip-link', 'Keyboard: the skip link is the first stop')
            pg.keyboard.press('Enter'); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.matches('.menu .sec-row[href=\"champions.html\"]')"), 'Keyboard: after the skip link, the first row of the menu')
            heads = pg.evaluate("() => [...document.querySelectorAll('h1, h2, h3, h4')].map(h => h.tagName + ' ' + (h.querySelector('.sr-only') || h).textContent)")
            R.check(heads == ['H1 Champions Ultimate Edition', 'H2 The Game', 'H2 The Story', 'H2 ' + M['featured']['name'], 'H2 From The Archive'], 'Headings: one h1 (the wordmark, read as its words), then The Game, The Story, the Champion and From The Archive', heads)
            order = pg.evaluate("""() => { const f = [...document.querySelectorAll('main a, footer summary')]; return f.map(e => e.className.split(' ')[0] || e.tagName).join(' ').replace(/(sec-row ?)+/, 'menu ').replace(/(story-tile ?)+/, 'tiles '); }""")
            stops = []
            for _ in range(len(M['nav']) + len(M['picks']) + 4):
                stops.append(pg.evaluate("() => { const e = document.activeElement; return e.matches('summary') ? 'summary' : e.getAttribute('href'); }")); pg.keyboard.press('Tab')
            wanted = [n['href'] for n in M['nav']] + [M['featured']['href'], 'champions.html', 'lore.html'] + [x['href'] for x in M['picks']] + ['summary']
            R.check(stops == wanted, 'Keyboard: the stops run menu, Open sheet, All Champions, Open The Archive, the tiles, the credits (%d)' % len(stops), [x for x in zip(stops, wanted) if x[0] != x[1]][:3])
            dull = []
            for sel in ('.site-brand', '.sec-row', '.btn--accent', '.cta .btn:not(.btn--accent)', '.more', '.story-tile', '.art-credits summary'):
                pg.focus(sel); pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Tab')
                f = pg.evaluate(A.FOCUS_VISIBLE)
                if not f['ok']: dull.append((sel, f))
            R.check(not dull, 'Keyboard: focus shows on the brand, a menu row, both buttons, Open The Archive, a tile and the credits', dull)
            first = M['menu'][0][1][0]; name = first['label'] + ' ' + re.sub(r'<[^>]*>', '', first['count'])
            R.check(pg.get_by_role('link', name=name, exact=True).count() == 1, 'Names: a menu row reads as its section and its count: "%s"' % name)
            R.check(pg.get_by_role('link', name='Champions Ultimate Edition, home', exact=True).count() == 1 and pg.get_by_role('heading', name='Champions Ultimate Edition', exact=True).count() == 1, 'Names: the brand and the title read as words, not as rings')
            R.check(pg.get_by_role('link', name='Open sheet', exact=True).count() == 1 and pg.get_by_role('region', name='Featured Champion').count() == 1, 'Names: "Open sheet" without its arrow; the stage is the "Featured Champion" region')
            c.close()
            for w, h in ((390, 844), (320, 568), (1039, 800)):
                c = context(w, h, has_touch=True); pg = opened(c); pg.click('.art-credits summary')
                t = pg.evaluate(A.TARGETS, True); s = pg.evaluate("() => [...document.querySelectorAll('summary')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect().height).filter(x => x < 39.5)")
                R.check(not t['bad'] and not s, '%dpx, touch: every target is 40px or more (%d)' % (w, t['n']), (t['bad'] + s)[:6])
                if w == 390:
                    pg.focus('.site-menu summary'); pg.keyboard.press('Enter'); ok = pg.is_visible('.site-menu nav'); cur = pg.locator('.site-menu nav a[aria-current]').count(); pg.keyboard.press('Escape')
                    R.check(ok and not cur and not pg.is_visible('.site-menu nav'), 'Phone: the menu opens with Enter, marks no section as current, and closes with Esc')
                    pg.focus('.story-tiles li:last-child a'); pg.wait_for_timeout(400)
                    r = pg.evaluate("() => { const r = document.activeElement.getBoundingClientRect(); return [r.left, r.right, innerWidth]; }")
                    R.check(r[0] >= 0 and r[1] <= r[2] + 1, 'Phone: the keyboard brings the last Archive tile into view', r)
                c.close()

        if 'music' in want:
            c = context(1100, 900, init=PREF % 'false'); pg = c.new_page()
            pg.add_init_script("window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.apply(this, arguments); };")
            pg.goto(S.base + PAGE); ready(pg); pg.mouse.click(5, 500); pg.keyboard.press('Tab'); pg.click('.art-credits summary'); pg.click('.stage-card', position={'x': 300, 'y': 8}); pg.keyboard.press('Escape'); pg.wait_for_timeout(1200)
            R.check(not pg.evaluate('window.__plays') and not pg.evaluate(STATE)['playing'], 'Music off: nothing plays, clicks and keys included'); c.close()
            c = context(1100, 900, init=PREF % 'true'); pg = c.new_page()
            play = lambda t: pg.wait_for_function("t => window.ArchiveMusic && ArchiveMusic.state().playing && ArchiveMusic.state().track === t && ArchiveMusic.state().time > 0.3", arg=t, timeout=20000)
            pg.goto(S.base + 'champions.html'); play('multiversal'); pg.wait_for_timeout(3000); before = pg.evaluate(STATE)
            with pg.expect_navigation(): pg.click('.site-brand')
            try: play('multiversal'); now = pg.evaluate(STATE); good = now['time'] > before['time'] - 1.5
            except Exception: now = pg.evaluate("() => window.ArchiveMusic && ArchiveMusic.state()"); good = False
            R.check(good, 'Music on: roster > home (by the bar\u2019s brand) carries on with Multiversal', [before, now])
            pg.wait_for_timeout(1500); theme = pg.evaluate("s => { const t = (window.ARCHIVE_AMBIENCE || {}).tracks || []; const x = t.find(x => x.id === 'champion-' + s); return x ? x.id : null; }", M['featured']['slug'])
            with pg.expect_navigation(): pg.click('.btn--accent')
            try:
                pg.wait_for_function("() => window.ArchiveMusic && ArchiveMusic.state().playing && ArchiveMusic.state().time > 0.3", timeout=20000); now = pg.evaluate(STATE); good = theme is None or now['track'] == theme
            except Exception: now = pg.evaluate("() => window.ArchiveMusic && ArchiveMusic.state()"); good = False
            R.check(good, 'Music on: home > Open sheet keeps playing, with the sheet\u2019s own theme (%s)' % (theme or 'none in the library'), now)
            c.close()
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    sys.exit(main())
