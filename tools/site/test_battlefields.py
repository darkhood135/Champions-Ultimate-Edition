"""
test_battlefields.py - the battlefield sheets in a real browser (2026-12-29, battlefields pages rework, part 3)
Plan: Project doc claude/battlefields-pages-plan.md ("Tests", "Browser"). battlefields.html gets its half in part 4 (--pages).

  python test_battlefields.py [--root SITE] [--fonts DIR] [--only layout,music] [--pages sheets]

Needs Playwright (see tools/roster/README.md). Serves the site with tools/p4/range_server.py. It borrows
test_link_pages.py's helpers, roster a11y.py's contrast pass and sync_battlefields.py's model. Whether a sheet says what
the data says, word for word and tile for tile, is tools/roster/check_roster.js's job (section 7i); this is what only a
browser can tell.

Made-up sheets are also drawn, by sync_battlefields.sheet() from a changed copy of the data, and served to the browser
in place of the real pages (nothing is written to the site): what no battlefield has yet. Two sets, each the finished
battlefields with two of them changed:
  A  the first one-floor battlefield with three floors (tabs where it has none), a panel at +2, a backdrop of its own,
     and a made-up Stage Rule whose two areas are on floors 2 and 3 (one of them two rects); the first battlefield
     with areas, with its first area cut into two rects and an enemy that has spawn panels of its own and no sheet yet
     (a row that is not a link)
  B  the first one-floor battlefield bare: no obstacles, nothing found, no credited picture (so no legend, no
     "Found here", no cards, no picture, and a letter for it in its neighbours' previous / next); the first battlefield
     with areas with no Stage Rules, no areas, no items and no track (no Theme box)

links      every link on every sheet leads to a file, and to an id that exists when it has a # (a legend row: its
           card; a sector's chip: the map; a mode chip: the mode's id in The Catechism)
nojs       with JavaScript off every sheet has the same words, every card is open on every screen, the floor tabs,
           Zoom and the highlight still work (they are CSS), the Theme box shows its title with no button, the bar's
           menu opens, and there is no backdrop or player
layout     all the sheets (and the made-up ones) at twelve widths from 2000 to 320px: nothing wider than the window,
           nothing cut off, the bar on one row; the map inside its column, never scrolling sideways, a panel 38px at
           most; from 1200px the 400px column ("On this map", "Found here") beside the map, under it below that (side
           by side from 900px); the header's picture, Fought in and Theme; Stage Rules in two columns from 1200px; the
           cards in columns of 400px (four at most, one on a phone), none split; About this place; only what the
           battlefield has; the end clear of the music pill and the credit button
map        every floor of every sheet at ten widths: the marks (letters, numbers, A, B, !, + and -) are drawn only
           when a letter is 10px or more, which is a panel of 23px; each mark's middle is on a tile of its own kind;
           on a phone Zoom draws the map at 23px a panel inside a sideways scroll and the page still does not scroll
files      no request to the site fails, no page error; every picture shown loads, and a picture with no credit is
           never asked for; each sheet shows its own backdrop when it has one, else its universe's, credited
contrast   text against the real pixels behind it (roster a11y.py's method): every sheet top to bottom at 2000, 1100
           and 390px over its real backdrop, with a card open and with Zoom on a phone; nothing under 10px. And every
           mark on the map against the pixels under its own ink (the map is shot with and without its marks): at
           2000 and 1100px, and with Zoom at 390px, every floor
keys       headings, names of links, skip link, visible focus on every tab stop; what is a tab stop and what is not
           (a key entry and a badge are not); the floor tabs by arrow keys, Zoom by Space; the phone menu; 40px
           targets and text sizes on phones
cards      the cards fold only on a phone: open on every wider screen, folded under 900px with the name, kind and
           fields in view; the "What it does" row opens and closes one; a legend row opens a folded card and moves
           to it (by tap and by Enter; again when the address already names it); an address with an id opens that
           card; a window made wider opens them all
highlight  pointing at or focusing a legend row, a "Found here" row or a key entry dims every tile and mark that is
           not its own; a sector's chip shows that sector's outline (while pointed at, and while it has focus after
           a press, which moves to the map), and with tabs shows its floor
music      off: nothing plays, clicks and keys included. The Theme box: one is shown (beside the name; in About this
           place on a phone); a press plays the battlefield's own track and a second press pauses it. Music on: the
           sheet follows its own track, the site bar's Summons carries on with Multiversal's, and Back returns to the
           battlefield's; a sheet with no track follows its universe's (needs the audio files; without them it says
           so and is skipped)
tips       a status named in quotes is a term and js/term-tips.js opens its box (sheet_tips.py): in an obstacle's
           lines, a Stage Rule and the description
"""
import copy, io, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parent / 'roster'))
sys.dont_write_bytecode = True
import phase1_common as C, a11y as A, sync_battlefields as SB, sync_site_bar
import test_link_pages as L, sheet_tips
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

WIDTHS = [(2000, 1100), (1500, 900), (1280, 900), (1200, 900), (1199, 900), (1100, 900), (1000, 900), (900, 900), (899, 900), (640, 900), (390, 844), (320, 568)]
MAP_WIDTHS = [(2000, 1100), (1500, 900), (1200, 900), (1199, 900), (1100, 900), (900, 900), (899, 900), (640, 900), (390, 844), (320, 568)]
PHONE = 900                      # under this: Zoom, folded cards, Fought in and Theme in About this place (css/battlefield-sheet.css)
BESIDE = 1200                    # from this: the 400px column beside the map, Stage Rules and About this place in two columns
LETTER, PANEL, MAX_PANEL = 10, 23, 38
WORDS = "() => document.querySelector('main').textContent.replace(/\\s+/g, ' ').trim()"
HIDE_PLAYER = '.axm-pill, .axa-credit { visibility: hidden }'
# the marks are SVG text: a11y.py reads `color`, and they are drawn with `fill`. They have a pass of their own (marks_contrast), so
# the page's pass leaves them out: not drawn, and marked [hidden], which a11y.py's list skips (a Range still finds SVG text that is not drawn)
NO_MARKS = "() => { const s = document.createElement('style'); s.textContent = '.bf-marks { display: none !important }'; document.head.appendChild(s); document.querySelectorAll('.bf-marks').forEach(g => g.setAttribute('hidden', '')); }"
EAGER = "async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); await Promise.all([...document.images].map(i => i.decode().catch(() => 0))); }"
CUT = 'h1, h2, h3, h4, .cs-ab-slot, .cs-badge, .cs-pn-name, .cs-ent-name, .cs-ent-desc, .cs-pill, .cs-crumbs li, .en-mode, .bf-row .n, .bf-row .k, .bf-row .c, .bf-chip, .bf-tab b, .bf-one b, .bf-key, .bf-fields dd, .bf-nums dd, .bf-zoom'
MEASURE = """zoomed => {
  const W = document.documentElement.clientWidth, vis = e => !!e && e.getClientRects().length > 0, q = s => document.querySelector(s), qa = s => [...document.querySelectorAll(s)];
  const b = s => { const e = typeof s === 'string' ? qa(s).find(vis) : s; if (!vis(e)) return null; const r = e.getBoundingClientRect();
    return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top + scrollY), b: Math.round(r.bottom + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; };
  const name = e => (e.className && e.className.baseVal === undefined ? e.className : '') || e.tagName;
  // the floor tabs' and Zoom's own inputs are not drawn (their labels are); with Zoom the map is wider than its box, by design
  const all = qa('main *, .site-bar *').filter(e => !e.ownerSVGElement && vis(e) && !e.matches('.bf-r, .bf-z') && !(zoomed && e.closest('.bf-scroll') && !e.matches('.bf-scroll')));
  const over = all.filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 0.5 || r.left < -0.5; }).map(name);
  const cut = qa('%s').filter(e => vis(e) && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim().slice(0, 40));
  const nav = qa('.site-nav a').filter(vis).map(e => Math.round(e.getBoundingClientRect().top));
  const fl = qa('.bf-floor').find(vis), sc = fl.querySelector('.bf-scroll'), svg = fl.querySelector('.bf-svg'), sr = svg.getBoundingClientRect(), cr = sc.getBoundingClientRect(), cs = getComputedStyle(sc);
  const cards = qa('.bf-ob'), rules = qa('.bf-rule'), flow = q('.bf-flow');
  const out = { sw: document.documentElement.scrollWidth - W, over, cut, bar: q('.site-bar').getBoundingClientRect().height, rows: new Set(nav).size, n: nav.length,
    floors: qa('.bf-floor').filter(vis).length, panel: sr.width / svg.viewBox.baseVal.width * %d, cols: +getComputedStyle(fl).getPropertyValue('--cols'),
    map: { l: sr.left, r: sr.right, il: cr.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft), ir: cr.right - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight), sw: sc.scrollWidth, cw: sc.clientWidth },
    head: b('.bf-head'), pic: b('.bf-pic'), t: b('.bf-t'), sideHead: b('.bf-side.is-head'), sideAbout: b('.bf-side.is-about'), mapcol: b('.bf-mapcol'), scroll: b(sc), insp: b('.bf-insp'), on: b('.bf-on'), here: b('.bf-here'),
    rules: b('.bf-rulesec'), obs: b('.bf-obs'), desc: b('.bf-desc'), layout: b('.bf-layout'),
    ruleCols: new Set(rules.map(e => Math.round(e.getBoundingClientRect().left))).size, cardCols: new Set(cards.map(e => Math.round(e.getBoundingClientRect().left))).size,
    split: cards.filter(e => e.getClientRects().length > 1).length, cardW: cards.length ? Math.min(...cards.map(e => e.getBoundingClientRect().width)) : 0, flowW: flow ? flow.getBoundingClientRect().width : 0,
    have: { tabs: qa('.bf-tab').length, one: !!q('.bf-one'), thumbs: qa('.bf-thumb').filter(vis).length, zoom: vis(q('.bf-zoom')), keys: qa('.bf-key').length, rowsOn: qa('.bf-row').length, found: qa('.bf-found').length,
      foundLinks: qa('a.bf-found').length, rules: rules.length, chips: qa('.bf-chip').length, areas: qa('.bf-area').length, cards: cards.length, kinds: qa('.bf-gh').length, pic: !!q('.bf-pic img'), credit: !!q('.bf-credit'),
      themes: qa('.bf-theme').length, theme: qa('.bf-theme').filter(vis).length, modes: qa('.en-mode').filter(vis).length, arrows: qa('.cs-pn-btn').length, log: !!q('.cs-changelog'), summary: qa('.bf-ob summary').filter(vis).length,
      notes: qa('.bf-keynote').length, nums: qa('.bf-nums > div').length, pills: qa('.bf-layout .cs-pill').length } };
  window.scrollTo(0, 1e6);
  const last = Math.max(...qa('.bf-head, .bf-panel, .bf-mapcol, .bf-obs').filter(vis).map(e => e.getBoundingClientRect().bottom));
  out.room = Math.min(q('.axm-pill').getBoundingClientRect().top, q('.axa-credit').getBoundingClientRect().top) - last;
  window.scrollTo(0, 0);
  return out; }""" % (CUT, SB.U)
# every mark of the floor that is shown: its slot (the first class of its group), its ink, its size on the screen and its box there.
# A two-letter mark (St, D and its pair's number) is one mark; a row of one-letter marks is one <text>, a letter a mark
MARKS = """() => { const fl = [...document.querySelectorAll('.bf-floor')].find(f => f.getClientRects().length > 0), svg = fl.querySelector('.bf-svg'), sc = fl.querySelector('.bf-scroll').getBoundingClientRect(), pt = svg.createSVGPoint(), out = [];
  svg.querySelectorAll('.bf-marks > g').forEach(g => { const slot = g.classList[0], fill = getComputedStyle(g).fill;
    g.querySelectorAll('text').forEach(t => { const m = t.getScreenCTM(), size = parseFloat(getComputedStyle(t).fontSize) * m.a, n = t.getNumberOfChars(), two = t.classList.contains('two');
      const at = (x, y) => { pt.x = x; pt.y = y; const s = pt.matrixTransform(m); return [s.x, s.y]; };
      const box = i => { const e = t.getExtentOfChar(i), a = at(e.x, e.y), z = at(e.x + e.width, e.y + e.height); return [a[0], a[1], z[0], z[1]]; };
      const push = (text, bs) => { const x0 = Math.min(...bs.map(v => v[0])), y0 = Math.min(...bs.map(v => v[1])), x1 = Math.max(...bs.map(v => v[2])), y1 = Math.max(...bs.map(v => v[3]));
        out.push({ slot, text, fill, size, two, x: x0, y: y0, w: x1 - x0, h: y1 - y0 }); };
      const all = [...Array(n).keys()].map(box);
      if (two) push(t.textContent, all); else all.forEach((v, i) => push(t.textContent[i], [v]));
    }); });
  const hit = k => { const e = document.elementFromPoint(k.x + k.w / 2, k.y + k.h / 2); return !!e && e.classList.contains('t') && e.classList.contains(k.slot); };
  const clip = [Math.max(0, sc.left), Math.max(0, sc.top), Math.min(innerWidth, sc.right), Math.min(innerHeight, sc.bottom)];
  out.forEach(k => { k.inside = k.w > 0 && k.x >= clip[0] && k.y >= clip[1] && k.x + k.w <= clip[2] && k.y + k.h <= clip[3]; k.hit = k.inside ? hit(k) : null; });
  return { marks: out, panel: svg.getBoundingClientRect().width / svg.viewBox.baseVal.width * %d, label: svg.getAttribute('aria-label') }; }""" % SB.U
SHOW_FLOOR = "() => { const fl = [...document.querySelectorAll('.bf-floor')].find(f => f.getClientRects().length > 0); fl.scrollIntoView({ block: 'center', behavior: 'instant' }); const s = fl.querySelector('.bf-scroll'); return [s.scrollWidth, s.clientWidth]; }"
SCROLL_MAP = "x => { [...document.querySelectorAll('.bf-floor')].find(f => f.getClientRects().length > 0).querySelector('.bf-scroll').scrollLeft = x; }"
# what dims: every tile and every group of marks, with whether it is one of the slot's own
DIM = """k => { const st = document.querySelector('.bf-stage'); return [...st.querySelectorAll('.bf-floor .bf-svg .t, .bf-floor .bf-marks g')].map(e => [e.classList.contains('k-' + k), +getComputedStyle(e).opacity]); }"""
AREAS = "() => [...document.querySelectorAll('.bf-area')].map(e => [e.classList[1], +getComputedStyle(e).opacity, e.closest('.bf-floor').getClientRects().length > 0])"
CARDS = """() => [...document.querySelectorAll('.bf-ob')].map(c => { const d = c.querySelector('details'), s = d.querySelector('summary'), vis = e => !!e && e.getClientRects().length > 0, r = c.getBoundingClientRect();
  const li = d.querySelector('li');      // Chrome gives the lines of a closed <details> a place on the page: checkVisibility() knows they are not shown
  return { id: c.id, open: d.open, lines: vis(li) && (!li.checkVisibility || li.checkVisibility()), row: vis(s), head: vis(c.querySelector('.cs-ab-name')) && vis(c.querySelector('.cs-ab-slot')) && vis(c.querySelector('.bf-fields dd')), top: r.top, bottom: r.bottom }; })"""
STOP = """() => { const e = document.activeElement; if (!e || e === document.body) return null;
  const lab = e.matches('.bf-r, .bf-z') ? e.closest('label') : null, s = getComputedStyle(lab || e), cls = (e.className && e.className.baseVal === undefined ? e.className : '') || e.tagName;
  const is = { row: 'a.bf-row', found: 'a.bf-found', chip: '.bf-chip', mode: '.en-mode', more: '.bf-more', theme: '.cs-theme-btn', tab: '.bf-r', zoom: '.bf-z', term: '.cs-term', fold: '.bf-ob summary', pn: '.cs-pn-btn', key: '.bf-key, .bf-key *', badge: '.cs-badge', kind: '.cs-ab-slot', div: 'div.bf-found' };
  return { what: cls + ' ' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 28), ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1 || s.boxShadow !== 'none',
    player: !!e.closest('.axm-pill, .axa-credit, [class^=axm], [class^=axa]'), shown: (lab || e).getClientRects().length > 0, is: Object.keys(is).filter(k => e.matches(is[k])) }; }"""
READ_RAW = r"""
const fs = require('fs'), path = require('path'), vm = require('vm'), root = process.argv[1];
const ctx = { console }; ctx.window = ctx; ctx.document = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } }; vm.createContext(ctx);
const load = (rel) => vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel });
['lore/data/ambience.js', 'data/image-credits.js', 'data/battlefield-roster.js', 'data/enemy-roster.js'].forEach(load);
fs.readdirSync(path.join(root, 'data/battlefields')).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort().forEach((f) => load('data/battlefields/' + f));
const A = ctx.ARCHIVE_AMBIENCE || {};
process.stdout.write(JSON.stringify({ data: ctx.BATTLEFIELD_DATA, enemies: ctx.ENEMY_ROSTER, tracks: (A.tracks || []).map((t) => [t.id, t.file]),
  backdrops: (A.universes || []).filter((u) => u.backdrop && ctx.IMAGE_CREDIT.get(u.backdrop) && fs.existsSync(path.join(root, u.backdrop))).map((u) => [u.id, u.backdrop]) }));
"""


def read_raw(root):
    run = subprocess.run(['node', '-e', READ_RAW, str(root)], capture_output=True)
    if run.returncode: sys.exit('Could not read the data files:\n' + run.stderr.decode('utf-8', 'replace'))
    return json.loads(run.stdout.decode('utf-8'))


def stage(root):
    """A folder sync_battlefields.build() can read in place of the site: the data, copied, and an empty stand-in for every picture
    (the script only asks whether a picture is there). The browser never sees it: a made-up sheet is served by itself, and
    everything it loads comes from the real site."""
    tmp = Path(tempfile.mkdtemp(prefix='test-battlefields-'))
    shutil.copytree(root / 'data', tmp / 'data'); (tmp / 'lore').mkdir(); shutil.copytree(root / 'lore/data', tmp / 'lore/data'); shutil.copy(root / SB.CATECHISM, tmp / SB.CATECHISM)
    for p in (root / 'images').rglob('*'):
        if p.is_file(): q = tmp / p.relative_to(root); q.parent.mkdir(parents=True, exist_ok=True); q.touch()
    return tmp


def made_up(root, nav, I):
    """The made-up sheets (the docstring's two sets), from a changed copy of the data: [(what, model, html, [(href, html) of its set])], problems."""
    raw = read_raw(root); data = raw['data']; uni = {m['id']: m['universe'] for m in I}; order = [m['id'] for m in I]
    ruled = next((s for s in order if (data[s].get('areas') or {}).get('list')), None)
    one = next((s for s in order if len(data[s]['floors']) == 1 and s != ruled), None)
    if not one or not ruled: return [], ['made-up sheets need a one-floor battlefield and another with areas']
    out, problems = [], []
    def put(tmp, d):
        for s in d: (tmp / 'data/battlefields' / (s + '.js')).write_text("window.BATTLEFIELD_DATA = window.BATTLEFIELD_DATA || {};\nwindow.BATTLEFIELD_DATA['%s'] = %s;\n" % (s, json.dumps(d[s], ensure_ascii=False, indent=1)), encoding='utf-8')
    def draw(tmp, changed):
        V, bad = SB.build(tmp); problems.extend(bad)
        if bad: return
        pages = [(m['href'], SB.sheet(m, V, nav)) for m in V['sheets']]
        for m in V['sheets']:
            if m['id'] in changed: out.append((changed[m['id']], m, dict(pages)[m['href']], pages))
    spare = lambda d: next(c for c in 'xyzqjk' if all(c not in r for f in d['floors'] for r in f['rows']) and all(SB.BD.key_of(o) != c for o in d['obstacles']))

    # ---- set A
    d = copy.deepcopy(data); s = d[one]; f = s['floors'][0]; w, h = len(f['rows'][0]), len(f['rows'])
    hs = [list(r) for r in (f.get('height') or ['.' * w] * h)]
    y, x = next(((y, x) for y in range(h) for x in range(w) if hs[y][x] == '+' and f['rows'][y][x] == '.'), None) or next((y, x) for y in range(h) for x in range(w) if f['rows'][y][x] == '.')
    hs[y][x] = '2'; f['height'] = [''.join(r) for r in hs]
    s['floors'] += [dict(name='Fire Escapes', edge='void', rows=['.' * w] * h), dict(name='Water Tanks', edge='sealed', airborne=False, rows=['.' * w] * h)]
    s['rules'] = [dict(title='Made-up areas', lines=['The upper floors are split into two areas, for the test:'], areas=True)]
    s['areas'] = dict(noun='area', list=[dict(id='west-landing', name='West Landing', floor=2, rect=[0, 0, w // 2 - 1, h - 1]),
                                         dict(id='east-tanks', name='East Tanks', floor=3, rects=[[w // 2, 0, w - 1, h // 2 - 1], [w // 2 + 2, h // 2, w - 1, h - 1]])])
    own = next((p for u, p in raw['backdrops'] if u != uni[one]), None)
    if own: s['backdrop'] = own
    a = d[ruled]; ar = next(x for x in a['areas']['list'] if x.get('rect')); x0, y0, x1, y1 = ar.pop('rect'); ym = (y0 + y1) // 2; ar['rects'] = [[x0, y0, x1, ym], [x0, ym + 1, x1, y1]]
    fa = a['floors'][0]; ha = fa.get('height') or ['.' * len(r) for r in fa['rows']]; free = [(y, x) for y, r in enumerate(fa['rows']) for x, ch in enumerate(r) if ch == '.' and ha[y][x] == '.']
    en = next((e for e in raw['enemies'] if not e.get('finished')), None); k = spare(a)
    tmp = stage(root)
    if en and len(free) > 1:
        rows = [list(r) for r in fa['rows']]
        for y, x in (free[0], free[-1]): rows[y][x] = k
        fa['rows'] = [''.join(r) for r in rows]; a['enemies'] = (a.get('enemies') or []) + [dict(enemy=en['slug'], spawn='1 of 2 tiles', key=k)]
        roster = copy.deepcopy(raw['enemies']); next(e for e in roster if e['slug'] == en['slug']).pop('release', None)        # a battlefield's enemy takes the battlefield's release
        (tmp / 'data/enemy-roster.js').write_text('window.ENEMY_ROSTER = %s;\n' % json.dumps(roster, ensure_ascii=False, indent=1), encoding='utf-8')
    put(tmp, d)
    draw(tmp, {one: 'three floors, a panel at +2, a backdrop of its own, areas on floors 2 and 3', ruled: 'an area of two rects, an enemy with spawn panels of its own and no sheet'})
    shutil.rmtree(tmp, ignore_errors=True)

    # ---- set B
    d = copy.deepcopy(data); s = d[one]
    for f in s['floors']: f['rows'] = [re.sub(r'[^._AB]', '.', r) for r in f['rows']]
    s.update(obstacles=[], items=[], enemies=[], rules=[], art='images/battlefields/made-up-no-credit.jpg'); s.pop('pairs', None); s.pop('areas', None); s.pop('backdrop', None)
    a = d[ruled]; a.update(rules=[], items=[]); a.pop('areas', None)
    for f in a['floors']: f['rows'] = [re.sub(r'[1-9?]', '.', r) for r in f['rows']]
    tmp = stage(root); put(tmp, d); (tmp / s['art']).touch()
    amb = tmp / 'lore/data/ambience.js'; t, n = re.subn(r"id: 'battlefield-%s'" % re.escape(ruled), "id: 'battlefield-%s-x'" % ruled, amb.read_text(encoding='utf-8'))
    if n: amb.write_text(t, encoding='utf-8')
    draw(tmp, {one: 'no obstacles, nothing found, no credited picture', ruled: 'no Stage Rules, no areas, no items, no track'})
    shutil.rmtree(tmp, ignore_errors=True)
    return out, problems


def marks_contrast(pg, dpr=1):
    """Every mark of the floor that is shown, against the real pixels under its own ink: the window is shot with the marks and
    without them. A mark's ink is where the first shot is the ink's colour (three quarters of the way from what is behind it, or
    more) and the second is not; what is behind it is the second shot there, and the worst of those pixels is what counts. (Only
    "the two shots differ" is not enough: a tile's edge can move by a pixel between two shots of a map that has just scrolled.)
    Scrolls the map sideways inside its box (Zoom) until every mark has been in view. Returns (marks, [(ratio, text, slot, ink pixels)])."""
    sw, cw = pg.evaluate(SHOW_FLOOR); xs = [0]
    while xs[-1] < sw - cw: xs.append(min(sw - cw, xs[-1] + int(cw * 0.7)))
    done, total = {}, 0
    for x in xs:
        pg.evaluate(SCROLL_MAP, x); pg.wait_for_timeout(250)
        marks = pg.evaluate(MARKS)['marks']; total = len(marks)
        with_ = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert('RGB')).astype(int)
        tag = pg.add_style_tag(content='.bf-marks { visibility: hidden !important }'); pg.wait_for_timeout(60)
        without = np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert('RGB')).astype(int)
        tag.evaluate('e => e.remove()')
        for i, k in enumerate(marks):
            if i in done or not k['inside']: continue
            b = [max(0, int(k['x'] * dpr)), max(0, int(k['y'] * dpr)), int((k['x'] + k['w']) * dpr) + 1, int((k['y'] + k['h']) * dpr) + 1]
            a1, a0 = with_[b[1]:b[3], b[0]:b[2]], without[b[1]:b[3], b[0]:b[2]]
            ink = np.array(A.parse(k['fill'])[:3]); far = np.abs(ink - a0).sum(axis=2); mask = (np.abs(ink - a1).sum(axis=2) <= 0.25 * far) & (far > 24)
            if mask.sum() < 4: done[i] = (0.0, k['text'], k['slot'], 'no ink found'); continue
            lums = sorted(A.lum(*p) for p in a0[mask].tolist()); li = A.lum(*ink.tolist())
            done[i] = (A.ratio(li, lums[-1] if li > lums[len(lums) // 2] else lums[0]), k['text'], k['slot'], int(mask.sum()))
    pg.evaluate(SCROLL_MAP, 0)
    return total, [done.get(i, (0.0, '?', '?', 'never in view')) for i in range(total)]


def main():
    a = C.args(lambda ap: (ap.add_argument('--fonts'), ap.add_argument('--only', default=''), ap.add_argument('--pages', default='sheets')))
    want = set(a.only.split(',')) if a.only else set('links nojs layout map files contrast keys cards highlight music tips'.split())
    if 'sheets' not in a.pages: want = set()
    R, root = C.Report('battlefields'), Path(a.root)
    M, problems = SB.build(root)
    R.check(not problems, 'The data builds: %d battlefields in the roster, %d finished' % (len(M['roster']), len(M['sheets'])), problems[:5])
    I = M['sheets']; pages = {m['id']: m['href'] for m in I}; N = len(pages)
    nav = sync_site_bar.read_nav(root)
    made, bad = made_up(root, nav, I)
    R.check(not bad and len(made) == 4, 'The made-up sheets build from a changed copy of the data (%d sheets: %s)' % (len(made), '; '.join('%s: %s' % (m['name'], what) for what, m, _, _ in made)), bad[:5])
    tabbed = next((m for m in I if len(m['floors']) > 1), None)                    # a real sheet with floor tabs
    ruled = next((m for m in I if m['area_list']), I[0])                           # a real sheet with Stage Rules and areas
    plural = lambda n, w: '%d %s%s' % (n, w, '' if n == 1 else 's')

    if 'links' in want:
        ids, bad, n = {}, [], 0
        def has(path, frag, own=None):
            if own is not None: return not frag or frag in own
            if path not in ids: ids[path] = set(re.findall(r'\bid="([^"]+)"', path.read_text(encoding='utf-8'))) if path.is_file() else None
            return ids[path] is not None and (not frag or frag in ids[path])
        for f, text in [(f, (root / f).read_text(encoding='utf-8')) for f in pages.values()] + [('made-up ' + m['href'], html) for _, m, html, _ in made]:
            own = set(re.findall(r'\bid="([^"]+)"', text))
            for h in re.findall(r'<a [^>]*?href="([^"]+)"', text):
                if re.match(r'https?:', h): continue                      # an artist's or a source's own site, in a credit
                n += 1; u, _, frag = h.partition('#'); u = u.split('?')[0]
                if not (has(None, frag, own) if not u else has((root / 'battlefields' / u).resolve(), frag)): bad.append((f, h))
        R.check(not bad, 'Links: all %d links on %s (and %d made-up ones) lead somewhere: a legend row to its card, a chip to the map, a mode to The Catechism' % (n, plural(N, 'sheet'), len(made)), bad[:6])

    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=L.AUTOPLAY)
        def context(w, h, **k):
            init = k.pop('init', None); c = b.new_context(viewport={'width': w, 'height': h}, **k); L.fonts(c, a.fonts)
            if init: c.add_init_script(init)
            return c
        def answer(html): return lambda r: r.fulfill(content_type='text/html; charset=utf-8', body=html)      # one argument: Playwright hands a second one the request
        def every(pg, real=True, fake=True):
            """(label, model, open it): the real sheets, then the made-up ones (each served with the other sheets of its set, so previous / next agree)."""
            def plain(m): pg.unroute_all(); pg.goto(S.base + m['href'])
            def served(m, mates):
                pg.unroute_all()
                for href, html in mates: pg.route('**/' + href, answer(html))
                pg.goto(S.base + m['href'])
            out = [(m['name'], m, (lambda m=m: plain(m))) for m in I] if real else []
            if fake: out += [('made-up: %s (%s)' % (m['name'], what), m, (lambda m=m, mates=mates: served(m, mates))) for what, m, _, mates in made]
            return out
        def floor(pg, n): pg.click('.bf-tab:has(.r%d)' % n); pg.wait_for_timeout(60)
        shown = "() => [...document.querySelectorAll('.bf-floor')].map(f => f.getClientRects().length > 0)"
        E = len(every(None))

        if 'nojs' in want:
            on, off = context(1100, 900), context(1100, 900, java_script_enabled=False); x, y = on.new_page(), off.new_page(); bad, shut = [], []
            for (label, m, go), (_, _, go2) in zip(every(x), every(y)):
                go(); go2()
                if x.evaluate(WORDS) != y.evaluate(WORDS): bad.append(label)
                shut += [(label, c['id']) for c in y.evaluate(CARDS) if not (c['open'] and c['lines'])]
            R.check(not bad, 'No JavaScript: the same words on all %d sheets (%d of them made up)' % (E, len(made)), bad)
            R.check(not shut, 'No JavaScript: every card is open on a wide screen', shut[:6])
            y.unroute_all(); y.goto(S.base + ruled['href'])
            R.check(y.is_visible('.bf-side.is-head .cs-theme-title') and not y.is_visible('.cs-theme-btn'), 'No JavaScript: the Theme box shows its title and credit, with no button')
            R.check(not y.query_selector('.axa-bd') and not y.query_selector('.axm-pill'), 'No JavaScript: no backdrop, no player')
            row = y.locator('a.bf-row').first; k = row.get_attribute('data-k'); row.hover(); y.wait_for_timeout(250); dim = y.evaluate(DIM, k)
            R.check(all(o == (1 if mine else .16) for mine, o in dim) and any(mine for mine, _ in dim), 'No JavaScript: pointing at a legend row still dims every other tile (the highlight is CSS)', [d for d in dim if d[1] != (1 if d[0] else .16)][:4])
            y.mouse.move(3, 300)
            if tabbed:
                y.goto(S.base + tabbed['href']); first = y.evaluate(shown); y.click('.bf-tab:has(.r2)'); y.wait_for_timeout(60); second = y.evaluate(shown)
                R.check(first[:2] == [True, False] and sum(first) == 1 and second[:2] == [False, True] and sum(second) == 1, 'No JavaScript: the floor tabs still work (%s: Floor 1, then Floor 2 alone)' % tabbed['name'], (first, second))
            y.set_viewport_size({'width': 390, 'height': 844}); y.goto(S.base + ruled['href'])
            shut = [c['id'] for c in y.evaluate(CARDS) if not (c['open'] and c['lines'])]
            R.check(not shut, 'No JavaScript: every card is open on a phone too', shut[:6])
            before = y.evaluate(MARKS)['panel']; y.click('.bf-zoom'); y.wait_for_timeout(60); after = y.evaluate(MARKS)['panel']
            R.check(before < PANEL - 1 and abs(after - PANEL) < 0.5, 'No JavaScript: Zoom still works on a phone (a panel %.1fpx, then %.1fpx)' % (before, after))
            y.click('.site-menu summary'); R.check(y.is_visible('.site-menu nav a:last-child'), 'No JavaScript: the phone menu opens')
            on.close(); off.close()

        if 'layout' in want:
            for w, h in WIDTHS:
                c = context(w, h, has_touch=w < 700); pg = c.new_page(); wide, bar, under, clip, maps, stage_, heads, rules, cards, about, parts, flow = [], [], [], [], [], [], [], [], [], [], [], []
                for label, m, go in every(pg):
                    go(); L.ready(pg)
                    g = pg.evaluate(MEASURE, False); hv = g['have']; mp = g['map']
                    if g['sw'] > 0 or g['over']: wide.append((label, g['sw'], g['over'][:3]))
                    if g['cut']: clip.append((label, g['cut'][:3]))
                    if g['bar'] > 60 or g['rows'] > 1 or g['n'] != (9 if w >= 1040 else 0): bar.append((label, g['bar'], g['rows'], g['n']))
                    if g['room'] < 4: under.append((label, round(g['room'])))
                    mc, ins, hd = g['mapcol'], g['insp'], g['head']
                    if mp['l'] < mp['il'] - 0.5 or mp['r'] > mp['ir'] + 0.5 or mp['sw'] > mp['cw'] or g['panel'] > MAX_PANEL + 0.05 or g['scroll']['l'] < mc['l'] or g['scroll']['r'] > mc['r'] or g['floors'] != 1: maps.append((label, mp, round(g['panel'], 1), g['floors']))
                    # the stage: the 400px column beside the map, or under it; with nothing to list, the map has the whole width
                    if not ins: ok = mc['l'] == hd['l'] and mc['r'] == hd['r']
                    elif w >= BESIDE: ok = ins['w'] == 400 and ins['r'] == hd['r'] and mc['l'] == hd['l'] and ins['l'] >= mc['r'] + 10 and ins['t'] == mc['t']
                    else:
                        ok = ins['t'] >= mc['b'] and ins['l'] == mc['l'] == hd['l'] and ins['r'] == mc['r'] == hd['r']
                        if g['on'] and g['here']: ok = ok and ((g['on']['t'] == g['here']['t'] and g['on']['r'] < g['here']['l']) if w >= PHONE else g['here']['t'] >= g['on']['b'])
                    if not ok: stage_.append((label, mc, ins, g['on'], g['here']))
                    # the header: the picture, then Fought in and Theme beside the name, under it, or (a phone) in About this place
                    sh, sa, t, pic = g['sideHead'], g['sideAbout'], g['t'], g['pic']
                    ok = (pic is not None) == m['shown'] and (not pic or pic['w'] == pic['h'] == (104 if w >= BESIDE else 72)) and hd['w'] <= 1840
                    if w >= PHONE: ok = ok and sh and not sa and ((sh['l'] >= t['r'] and sh['t'] < t['b']) if w >= BESIDE else sh['t'] >= t['b'])
                    else: ok = ok and sa and not sh and sa['t'] > g['desc']['t'] and sa['b'] <= g['desc']['b']
                    if not ok: heads.append((label, pic, t, sh, sa))
                    if g['rules'] and g['ruleCols'] != (2 if w >= BESIDE and hv['rules'] > 1 else 1): rules.append((label, g['ruleCols']))
                    if hv['cards']:
                        most = 1 if w < PHONE else max(1, min(4, int((g['flowW'] + 12) // 412)))
                        if not 1 <= g['cardCols'] <= most or g['split'] or (w >= PHONE and g['flowW'] >= 400 and g['cardW'] < 399.5): cards.append((label, g['cardCols'], most, g['split'], round(g['cardW'])))
                        flow.append(g['cardCols'])
                    d, lay = g['desc'], g['layout']
                    if not ((lay['l'] >= d['r'] + 10 and lay['t'] == d['t'] and lay['r'] == hd['r']) if w >= BESIDE else (lay['t'] >= d['b'] and lay['l'] == d['l'] and lay['r'] == d['r'])): about.append((label, d, lay))
                    order = [x for x in (hd, mc, None if w >= BESIDE else ins, g['rules'], g['obs'], d) if x]
                    whole = [x for x in order if not (w >= BESIDE and (x is d or (x is mc and ins)))]          # beside something from 1200px: the map (with its lists) and the description (with Layout)
                    if [x['t'] for x in order] != sorted(x['t'] for x in order) or any(y['t'] < x['b'] for x, y in zip(order, order[1:])) or len({(x['l'], x['r']) for x in whole}) != 1: about.append((label, 'order', [(x['t'], x['l'], x['r']) for x in order]))
                    nf, th = len(m['floors']), 2 if m['theme'] else 0
                    exp = dict(tabs=nf if nf > 1 else 0, one=nf == 1, thumbs=nf if nf > 1 and w >= PHONE else 0, zoom=w < PHONE, keys=len(m['key']), rowsOn=len(m['obstacles']), found=len(m['found']), foundLinks=sum(1 for r in m['found'] if r['href']),
                               rules=len(m['rules']), chips=len(m['area_list']) if any(r.get('areas') is True for r in m['rules']) else 0, areas=len(m['area_list']), cards=len(m['obstacles']), kinds=len({o['kind'] for o in m['obstacles']}),
                               pic=m['shown'], credit=m['shown'], themes=th, theme=th // 2, modes=len(m['modes']), arrows=2 if m['of'] > 1 else 0, log=bool(m['changelog']), summary=len(m['obstacles']) if w < PHONE else 0,
                               notes=len(m['notes']), nums=len(m['numbers']), pills=len(m['features']))
                    if hv != exp: parts.append((label, {k: (hv[k], exp[k]) for k in exp if hv[k] != exp[k]}))
                R.check(not wide, '%dpx: nothing wider than the window on %d sheets (%d of them made up)' % (w, E, len(made)), wide[:6])
                R.check(not clip, '%dpx: no name, title, badge, chip, field or label cut off' % w, clip[:8])
                R.check(not bar, '%dpx: the site bar is one row, %s' % (w, 'nine links' if w >= 1040 else 'behind Menu'), bar[:4])
                R.check(not maps, '%dpx: the map is inside its column and does not scroll sideways; a panel is %dpx at most; one floor is shown' % (w, MAX_PANEL), maps[:4])
                R.check(not stage_, '%dpx: %s' % (w, '"On this map" and "Found here" are a 400px column beside the map' if w >= BESIDE else 'the map has the whole width; "On this map" and "Found here" are under it, ' + ('side by side' if w >= PHONE else 'one under the other')), stage_[:3])
                R.check(not heads, '%dpx: the header: the picture %dpx square (none without a credit); Fought in and Theme %s' % (w, 104 if w >= BESIDE else 72, 'beside the name' if w >= BESIDE else 'under the name' if w >= PHONE else 'in About this place'), heads[:3])
                R.check(not rules, '%dpx: Stage Rules in %s' % (w, 'two columns' if w >= BESIDE else 'one column'), rules[:3])
                R.check(not cards, '%dpx: the cards %s, none split between two (columns used: %s)' % (w, 'in one column' if w < PHONE else 'in columns of 400px or more, four at most', ', '.join(map(str, flow))), cards[:4])
                R.check(not about, '%dpx: the parts in order, edge to edge (header, map, %sStage Rules, cards, About this place), and Layout %s the description' % (w, '' if w >= BESIDE else 'the two lists, ', 'beside' if w >= BESIDE else 'under'), about[:3])
                R.check(not parts, '%dpx: only what each battlefield has (tabs with two floors or more, thumbnails and Zoom by width, a key entry a fixed tile, a row and a card an obstacle, "Found here", Stage Rules and chips, the picture and its credit, one Theme box shown, the "What it does" row on a phone)' % w, parts[:4])
                R.check(not under, '%dpx: the last panel clears the music pill and the credit button' % w, under[:6])
                c.close()

        if 'map' in want:
            for w, h in MAP_WIDTHS:
                c = context(w, h, has_touch=w < 700); pg = c.new_page(); small, when, off, zoomed, said, n, nm, nd, nh = [], [], [], [], [], 0, 0, 0, 0
                for label, m, go in every(pg):
                    go(); L.ready(pg); nf = len(m['floors'])
                    for fi in range(nf):
                        if nf > 1: floor(pg, fi + 1)
                        pg.evaluate(SHOW_FLOOR); g = pg.evaluate(MARKS); ms = g['marks']; n += 1; nm += len(ms); f = m['floors'][fi]
                        if g['label'] != '%s, %d by %d panels' % (f['label'], f['w'], f['h']): said.append((label, g['label']))
                        drawn = [k for k in ms if k['size'] > 0]; nd += len(drawn); nh += sum(1 for k in drawn if k['inside'])
                        small += [(label, fi + 1, k['text'], round(k['size'], 2)) for k in drawn if k['size'] < LETTER - 0.005]
                        if (g['panel'] >= PANEL + 0.5 and len(drawn) != len(ms)) or (g['panel'] < PANEL - 0.5 and drawn) or (drawn and len(drawn) != len(ms)): when.append((label, fi + 1, round(g['panel'], 2), len(drawn), len(ms)))
                        off += [(label, fi + 1, k['text'], k['slot']) for k in drawn if k['inside'] and not k['hit']]
                        if w < PHONE:
                            pg.click('.bf-zoom'); pg.wait_for_timeout(80); z = pg.evaluate(MARKS); lay = pg.evaluate(MEASURE, True); mp = lay['map']
                            sizes = [k['size'] for k in z['marks']]
                            if abs(z['panel'] - PANEL) > 0.5 or (sizes and min(sizes) < LETTER - 0.005) or lay['sw'] > 0 or lay['over'] or lay['scroll']['l'] < lay['mapcol']['l'] or lay['scroll']['r'] > lay['mapcol']['r'] \
                               or (mp['sw'] > mp['cw']) != (f['w'] * PANEL > mp['cw']): zoomed.append((label, fi + 1, round(z['panel'], 2), round(min(sizes or [0]), 2), lay['sw'], lay['over'][:2], mp['sw'], mp['cw']))
                            pg.click('.bf-zoom'); pg.wait_for_timeout(60)
                            if abs(pg.evaluate(MARKS)['panel'] - g['panel']) > 0.01: zoomed.append((label, fi + 1, 'a second press does not undo it'))
                R.check(not small and not when and n > 0, '%dpx: on %s the marks are drawn only when a letter is %dpx or more, a panel of %dpx (%d of %d marks drawn)' % (w, plural(n, 'floor'), LETTER, PANEL, nd, nm), (small + when)[:6])
                R.check(not off and (nh > 0 or not nd), '%dpx: every mark that is drawn has its middle on a tile of its own kind (%d in view)' % (w, nh), off[:6])
                if w == MAP_WIDTHS[0][0]: R.check(not said, 'Every floor\u2019s map has a spoken name: its label and its size in panels', said[:4])
                if w < PHONE: R.check(not zoomed, '%dpx: Zoom draws every floor at %dpx a panel with its marks, scrolling sideways inside its box where it is wider; the page does not; a second press undoes it' % (w, PANEL), zoomed[:4])
                else: R.check(not pg.is_visible('.bf-zoom'), '%dpx: no Zoom button (the map is drawn as large as its column allows)' % w)
                c.close()

        if 'files' in want:
            c = context(1100, 900); pg = c.new_page(); fails, errs, wrong, art, asked = [], [], [], [], []
            hidden = [m['art'] for _, m, _ in every(None) if not m['shown']]
            pg.on('request', lambda r: any(r.url.endswith('/' + x) for x in hidden) and asked.append(r.url))
            pg.on('response', lambda r: r.status >= 400 and r.url.startswith(S.base) and fails.append((r.status, r.url)))
            pg.on('requestfailed', lambda r: r.url.startswith(S.base) and 'ERR_ABORTED' not in str(r.failure) and fails.append((r.failure, r.url)))
            pg.on('pageerror', lambda e: errs.append((pg.url, str(e))))
            own = 0
            for label, m, go in every(pg):
                go(); pg.wait_for_load_state('load'); L.ready(pg)
                got = pg.evaluate("() => { const c = ArchiveAmbience.context(location.href), u = ARCHIVE_AMBIENCE.universes.find(x => x.id === document.body.dataset.universe); return [c.universe, c.backdrop && c.backdrop.src, !!(c.backdrop && c.backdrop.credit), u && u.backdrop]; }")
                own += bool(m['backdrop'])
                if got[0] != m['universe'] or not got[1] or got[1] != (m['backdrop'] or got[3]) or not got[2]: wrong.append((label, got, m['universe'], m['backdrop']))
                pg.evaluate(EAGER); pg.wait_for_timeout(150)
                art += [(label, x) for x in pg.evaluate("() => [...document.querySelectorAll('main img')].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src'))")]
            R.check(not fails, 'Files: no request to the site fails on %d sheets (%d made up)' % (E, len(made)), fails[:6])
            R.check(not errs, 'Files: no page errors', errs[:4])
            R.check(not art, 'Files: every picture on every sheet loads', art[:4])
            R.check(not asked and hidden, 'Files: a picture with no credit is never asked for (the made-up sheet with no picture, and its face in previous / next)', asked[:4])
            R.check(not wrong and own >= 2, 'Backdrop: every sheet shows its own backdrop when it has one (%d do, one of them made up), else its universe\u2019s, with a credit' % own, wrong[:5]); c.close()

        if 'contrast' in want:
            def down(pg, label, w, h):
                A.contrast_pass(pg, R, '%s, %dpx, top' % (label, w))
                stops = pg.evaluate("h => { const max = document.documentElement.scrollHeight - h, out = []; for (let y = h - 80; y < max; y += h - 80) out.push(y); if (max > 0) out.push(max); return out; }", h)
                for y in stops:
                    pg.evaluate("y => window.scrollTo(0, y)", y); pg.wait_for_timeout(250); A.contrast_pass(pg, R, '%s, %dpx, at %dpx down' % (label, w, y))
            for w, h in ((2000, 1100), (1100, 900), (390, 844)):
                c = context(w, h, has_touch=w < 700); pg = c.new_page()
                for label, m, go in every(pg):
                    go(); L.ready(pg); pg.wait_for_timeout(900)
                    pg.add_style_tag(content=HIDE_PLAYER); pg.evaluate(NO_MARKS)      # the player's own controls float over the page; the roster tests measure them
                    down(pg, '%s (%s)' % (label, m['universe']), w, h)
                    if w < PHONE:
                        if m['obstacles']:
                            pg.evaluate("() => { document.querySelectorAll('.bf-ob details').forEach(d => { d.open = true; }); document.getElementById('obstacles').scrollIntoView(); }"); pg.wait_for_timeout(250)
                            A.contrast_pass(pg, R, '%s, %dpx, the cards open' % (label, w))
                        pg.evaluate("() => window.scrollTo(0, 0)"); pg.click('.bf-zoom'); pg.evaluate(SHOW_FLOOR); pg.wait_for_timeout(250)
                        A.contrast_pass(pg, R, '%s, %dpx, Zoom on' % (label, w))
                    if len(m['floors']) > 1:
                        pg.evaluate("() => window.scrollTo(0, 0)"); floor(pg, 2); pg.wait_for_timeout(200); A.contrast_pass(pg, R, '%s, %dpx, Floor 2 pressed' % (label, w))
                c.close()
            c = context(390, 844); pg = c.new_page(); pg.goto(S.base + ruled['href']); L.ready(pg); pg.add_style_tag(content=HIDE_PLAYER); pg.evaluate(NO_MARKS)
            pg.click('.site-menu summary'); pg.wait_for_timeout(100); A.contrast_pass(pg, R, 'The phone menu, open'); c.close()
            # the marks on the map: each against the pixels under its own ink
            for w, h, zoom, dpr in ((2000, 1100, False, 1), (1100, 900, False, 1), (390, 844, True, 2)):
                c = context(w, h, has_touch=zoom, device_scale_factor=dpr); pg = c.new_page(); low, n, worst = [], 0, (99, '', '')
                for label, m, go in every(pg):
                    go(); L.ready(pg); pg.wait_for_timeout(600); pg.add_style_tag(content=HIDE_PLAYER); pg.mouse.move(3, 3)
                    if zoom: pg.click('.bf-zoom')
                    for fi in range(len(m['floors'])):
                        if len(m['floors']) > 1: floor(pg, fi + 1)
                        pg.wait_for_timeout(200)
                        total, got = marks_contrast(pg, dpr); n += total
                        for cr, text, slot, why in got:
                            if cr < worst[0]: worst = (cr, text, label)
                            if cr < 4.5: low.append((label, fi + 1, text, slot, round(cr, 2), why))
                R.check(not low and n > 0, 'Marks, %dpx%s: all %d marks on every floor of %d sheets read at 4.5:1 or better against the real pixels under their own ink (lowest %.2f:1, %r on %s)' % (w, ', Zoom on' if zoom else '', n, E, worst[0], worst[1], worst[2]), low[:8])
                c.close()

        if 'keys' in want:
            c = context(1100, 900); pg = c.new_page(); odd, unnamed = [], []
            for label, m, go in every(pg):
                go()
                hs = pg.evaluate("() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => h.tagName + ' ' + [...h.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim())")
                lv = pg.evaluate("() => [...document.querySelectorAll('main h1, main h2, main h3, main h4')].map(h => +h.tagName[1])")
                kinds = [k for k, _, _ in SB.BD.KINDS if any(o['kind'] == k for o in m['obstacles'])]
                exp = ['H1 ' + m['name']] + (['H2 On this map'] if m['obstacles'] else []) + (['H2 Found here'] if m['found'] else []) + (['H2 Stage Rules'] if m['rules'] else [])
                if m['obstacles']:
                    exp.append('H2 Obstacles & Terrain')
                    for k in kinds: exp += ['H3 ' + k] + ['H4 ' + o['name'] for o in m['obstacles'] if o['kind'] == k]
                exp += ['H2 About this place', 'H2 Layout'] + (['H2 Features'] if m['features'] else []) + (['H2 Changelog'] if m['changelog'] else [])
                if hs != exp or any(y - x > 1 for x, y in zip(lv, lv[1:])) or not pg.evaluate("() => document.querySelectorAll('main').length === 1 && !!document.querySelector('main#main h1')"): odd.append((label, [x for x in hs if x not in exp][:4], [x for x in exp if x not in hs][:4]))
                unnamed += [(label, x) for x in pg.evaluate("() => [...document.querySelectorAll('main a, main button')].filter(e => { const n = (e.getAttribute('aria-label') || e.textContent).trim(); return !n || n.length > 70; }).map(e => e.outerHTML.slice(0, 90))")]
            R.check(not odd, 'Headings: one h1, the name, inside the one <main>; every panel an h2, every kind an h3, every obstacle an h4, in the order of the page; no level skipped', odd[:3])
            R.check(not unnamed, 'Names: every link and button on the sheets has a short name of its own', unnamed[:4])
            pg.unroute_all(); pg.goto(S.base + ruled['href']); L.ready(pg); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.className") == 'skip-link' and pg.evaluate("() => document.activeElement.getBoundingClientRect().top") >= 0, 'Keyboard: the first Tab shows the skip link')
            pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
            R.check(pg.evaluate("() => document.activeElement.id") == 'main', 'Keyboard: it jumps to the sheet, past the bar')
            def walk(pg, limit=260):
                out = []
                for _ in range(limit):
                    pg.keyboard.press('Tab'); r = pg.evaluate(STOP)
                    if not r: break
                    out.append(r)
                return out
            none, n, seen = [], 0, []
            for label, m, go in every(pg):
                go(); L.ready(pg); stops = walk(pg); n += len(stops); seen += stops
                none += [(label, r['what']) for r in stops if not r['player'] and (not r['ring'] or not r['shown'])]
                got = {k: sum(1 for r in stops if k in r['is']) for k in ('row', 'found', 'chip', 'tab', 'theme', 'more', 'mode', 'pn', 'term', 'fold', 'zoom', 'key', 'badge', 'kind', 'div')}
                exp = dict(row=len(m['obstacles']), found=sum(1 for r in m['found'] if r['href']), chip=len(m['area_list']) if any(r.get('areas') is True for r in m['rules']) else 0, tab=1 if len(m['floors']) > 1 else 0,
                           theme=1 if m['theme'] else 0, more=1, mode=len(m['modes']), pn=2 if m['of'] > 1 else 0, term=pg.evaluate("() => document.querySelectorAll('main .cs-term').length"), fold=0, zoom=0, key=0, badge=0, kind=0, div=0)
                if got != exp: odd.append((label, {k: (got[k], exp[k]) for k in exp if got[k] != exp[k]}))
            R.check(not none and n > 100, 'Keyboard: %d tab stops on %d sheets, every one shown and with a visible focus (a floor tab\u2019s and Zoom\u2019s ring is on its label)' % (n, E), none[:6])
            R.check(not odd, 'Keyboard, 1100px: the stops are previous / next, "About this place", the mode chips, the Theme button, the floor tabs (one stop), every legend row, every "Found here" row that leads somewhere, every chip and every status term; a key entry, a badge, a kind and a row with no sheet are not', odd[:4])
            # the floor tabs: arrow keys, as radio buttons
            for m_, label in [(tabbed, tabbed and tabbed['name'])] + [(m, lab) for lab, m, _ in every(pg, real=False) if len(m['floors']) > 2][:1]:
                if not m_: continue
                next(go for lab, m, go in every(pg) if m is m_)(); L.ready(pg); nf = len(m_['floors']); steps = []
                for _ in range(80):
                    pg.keyboard.press('Tab')
                    if pg.evaluate("() => document.activeElement.matches('.bf-r')"): break
                first = pg.evaluate("() => [document.activeElement.matches('.bf-r.r1'), document.activeElement.checked]")
                for k in range(1, nf + 1):
                    pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(80)
                    steps.append(pg.evaluate("() => { const e = document.activeElement, s = getComputedStyle(e.closest('label')); return [e.className, e.checked, [...document.querySelectorAll('.bf-floor')].map(f => f.getClientRects().length > 0).indexOf(true) + 1, [...document.querySelectorAll('.bf-floor')].filter(f => f.getClientRects().length > 0).length, s.outlineStyle !== 'none']; }"))
                pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(80); back = pg.evaluate("() => [...document.querySelectorAll('.bf-floor')].map(f => f.getClientRects().length > 0).indexOf(true) + 1")
                want_ = [['bf-r r%d' % (k % nf + 1), True, k % nf + 1, 1, True] for k in range(1, nf + 1)]
                R.check(first == [True, True] and steps == want_ and back == nf, 'Keyboard: Tab reaches the floor tabs at the one that is pressed; the arrow keys press the next (%s: %s, round to Floor 1, and back), each showing its floor alone, with a ring on its tab' % (label, ', '.join('Floor %d' % s[2] for s in steps[:-1])), (first, steps, back))
            c.close()
            # a phone: Zoom by Space, the "What it does" rows are stops, Fought in and Theme are stops once (in About this place)
            c = context(390, 844, has_touch=True); pg = c.new_page(); pg.goto(S.base + ruled['href']); L.ready(pg); stops = walk(pg); m = ruled
            got = {k: sum(1 for r in stops if k in r['is']) for k in ('fold', 'zoom', 'theme', 'mode', 'row', 'term', 'key')}
            inside = pg.evaluate("() => [document.querySelectorAll('.bf-ob details:not([open]) .cs-term').length, document.querySelectorAll('main .cs-term').length]")
            exp = dict(fold=len(m['obstacles']), zoom=1, theme=1 if m['theme'] else 0, mode=len(m['modes']), row=len(m['obstacles']), term=inside[1] - inside[0], key=0)
            bad = [(r['what']) for r in stops if not r['player'] and (not r['ring'] or not r['shown'])]
            R.check(got == exp and not bad, 'Keyboard, 390px (%s): Zoom and every card\u2019s "What it does" row are stops; Fought in and the Theme button are stops once; a status term inside a folded card is not a stop (%d of %d terms are in one); every stop is shown, with a visible focus' % (m['name'], inside[0], inside[1]), (got, exp, bad[:4]))
            pg.goto(S.base + m['href']); L.ready(pg)
            for _ in range(80):
                pg.keyboard.press('Tab')
                if pg.evaluate("() => document.activeElement.matches('.bf-z')"): break
            was = pg.evaluate(MARKS)['panel']; pg.keyboard.press('Space'); pg.wait_for_timeout(80); z = pg.evaluate("() => [document.activeElement.checked, getComputedStyle(document.activeElement.closest('label')).outlineStyle !== 'none']"); now = pg.evaluate(MARKS)['panel']
            pg.keyboard.press('Space'); pg.wait_for_timeout(80); again = pg.evaluate(MARKS)['panel']
            R.check(z == [True, True] and abs(now - PANEL) < 0.5 and abs(again - was) < 0.01, 'Keyboard, 390px: Space on Zoom draws the map at %dpx a panel (%.1fpx before), with a ring on the button; Space again undoes it' % (PANEL, was), (z, now, again))
            pg.focus('.site-menu summary'); pg.keyboard.press('Enter'); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.textContent") == 'Champions', 'Menu: opens with Enter, Tab reaches the first link')
            pg.keyboard.press('Escape'); R.check(not pg.is_visible('.site-menu nav') and pg.evaluate("() => document.activeElement.tagName") == 'SUMMARY', 'Menu: Esc closes it and focus goes back to the button')
            for w in (390, 320):
                pg.set_viewport_size({'width': w, 'height': 844 if w == 390 else 568}); bad, tiny = {}, {}; n = 0
                for label, m, go in every(pg):
                    go(); L.ready(pg); t = pg.evaluate(A.TARGETS, True); n += t['n']
                    # a floor tab's and Zoom's own input is not drawn: its label is what is pressed. A <summary> is not in a11y.py's list
                    t['bad'] = [x for x in t['bad'] if not re.match(r'bf-[rz]\b', x)] + pg.evaluate("() => [...document.querySelectorAll('.bf-tab, .bf-zoom, .bf-ob summary')].filter(e => e.getClientRects().length).map(e => [e, e.getBoundingClientRect()]).filter(([e, r]) => Math.min(r.width, r.height) < 39.5).map(([e, r]) => e.className + ' ' + e.textContent.trim().slice(0, 20) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height))")
                    if t['bad']: bad[label] = t['bad'][:4]
                    pg.evaluate("() => document.querySelectorAll('.bf-ob details').forEach(d => { d.open = true; })")
                    small = pg.evaluate("() => { const out = new Set(), w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); for (let t = w.nextNode(); t; t = w.nextNode()) { const e = t.parentElement; if (!t.data.trim() || e.ownerSVGElement || !e.getClientRects().length) continue; const s = parseFloat(getComputedStyle(e).fontSize); if (s < 10) out.add(t.data.trim().slice(0, 24) + ' ' + s); } return [...out]; }")
                    if small: tiny[label] = small[:4]
                R.check(not bad, '%dpx phone: all %d targets on %d sheets are 40px or more (a floor tab, Zoom and a "What it does" row included)' % (w, n, E), list(bad.items())[:5])
                R.check(not tiny, '%dpx phone: no text on a sheet is under 10px, with every card open' % w, list(tiny.items())[:5])
            c.close()

        if 'cards' in want:
            for w, h in ((2000, 1100), (1100, 900), (900, 900)):
                c = context(w, h); pg = c.new_page(); bad = []; n = 0
                for label, m, go in every(pg):
                    go(); L.ready(pg); cs_ = pg.evaluate(CARDS); n += len(cs_)
                    bad += [(label, x['id']) for x in cs_ if not (x['open'] and x['lines'] and x['head']) or x['row']]
                R.check(not bad and n > 0, '%dpx: all %d cards are open, with no row to fold them' % (w, n), bad[:6]); c.close()
            c = context(390, 844, has_touch=True); pg = c.new_page(); bad = []; n = 0
            for label, m, go in every(pg):
                go(); L.ready(pg); cs_ = pg.evaluate(CARDS); n += len(cs_)
                bad += [(label, x['id']) for x in cs_ if x['open'] or x['lines'] or not x['head'] or not x['row']]
            R.check(not bad and n > 0, '390px: all %d cards start folded: the name, the kind and the fields in view, the lines behind "What it does"' % n, bad[:6])
            m = ruled; ids = [o['id'] for o in m['obstacles']]; one, two, last = ids[0], ids[1], ids[-1]
            state = lambda: {x['id']: x for x in pg.evaluate(CARDS)}
            opened = lambda: sorted(k for k, x in state().items() if x['open'])
            pg.unroute_all(); pg.goto(S.base + m['href']); L.ready(pg)
            pg.locator('#%s summary' % two).tap(); pg.wait_for_timeout(120); a1 = opened(); li = state()[two]['lines']
            pg.locator('#%s summary' % two).tap(); pg.wait_for_timeout(120); a2 = opened()
            R.check(a1 == [two] and li and a2 == [], '390px: a tap on a card\u2019s "What it does" row opens that card alone, and a second tap folds it', (a1, li, a2))
            # a legend row: opens its card and moves to it
            row = pg.locator('a.bf-row[href="#%s"]' % last); row.scroll_into_view_if_needed(); row.tap(); pg.wait_for_timeout(400); st = state()
            R.check(opened() == [last] and st[last]['lines'] and -1 <= st[last]['top'] < 844 * 0.5 and pg.evaluate('location.hash') == '#' + last, '390px: a tap on a legend row opens its folded card and moves to it (the card\u2019s top is %dpx down the screen; the address names it)' % st[last]['top'], (opened(), st[last]['top'], pg.evaluate('location.hash')))
            pg.locator('#%s summary' % last).tap(); pg.wait_for_timeout(120); shut = opened()
            row.scroll_into_view_if_needed(); row.tap(); pg.wait_for_timeout(400); st = state()
            R.check(shut == [] and opened() == [last] and -1 <= st[last]['top'] < 844 * 0.5, '390px: folded again and its row pressed again, while the address already names it: it opens and is moved to again', (shut, opened(), st[last]['top']))
            pg.evaluate("() => window.scrollTo(0, 0)"); pg.focus('a.bf-row[href="#%s"]' % one); pg.keyboard.press('Enter'); pg.wait_for_timeout(400); st = state()
            R.check(sorted(opened()) == sorted([one, last]) and -1 <= st[one]['top'] < 844 * 0.5, '390px: Enter on a legend row does the same; a card opened before stays open', (opened(), st[one]['top']))
            pg.evaluate("id => { location.hash = id; }", two); pg.wait_for_timeout(400)
            R.check(two in opened(), '390px: the address changed to another card\u2019s id opens that card', opened())
            # an address with an id
            for w, h, touch in ((390, 844, True), (320, 568, True), (1100, 900, False)):
                c2 = context(w, h, has_touch=touch); p2 = c2.new_page(); p2.goto(S.base + m['href'] + '#' + last); L.ready(p2); p2.wait_for_timeout(500)
                st = {x['id']: x for x in p2.evaluate(CARDS)}; op = sorted(k for k, x in st.items() if x['open'])
                ok = (op == [last] if w < PHONE else len(op) == len(ids)) and st[last]['lines'] and -1 <= st[last]['top'] < h * 0.5
                R.check(ok, '%dpx: an address with a card\u2019s id (#%s) opens that card%s and the page is at it (%dpx down the screen)' % (w, last, ' alone' if w < PHONE else '', st[last]['top']), (op, st[last]['top'])); c2.close()
            c2 = context(390, 844, has_touch=True); p2 = c2.new_page(); none = []
            for frag in ('about', 'map', 'rules', 'no-such-card'):
                p2.goto(S.base + m['href'] + '#' + frag); L.ready(p2); p2.wait_for_timeout(200)
                if any(x['open'] for x in p2.evaluate(CARDS)): none.append(frag)
            R.check(not none, '390px: an address with an id that is no card (#about, #map, #rules, one that does not exist) opens none', none); c2.close()
            # a window made wider opens every card; made narrow again they fold
            pg.goto(S.base + m['href']); L.ready(pg); a0 = opened(); pg.set_viewport_size({'width': 1100, 'height': 900}); pg.wait_for_timeout(200); a1 = opened(); rows = [x['id'] for x in pg.evaluate(CARDS) if x['row']]
            pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(200); a2 = opened()
            R.check(a0 == [] and a1 == sorted(ids) and not rows and a2 == [], 'A phone turned to a window 1100px wide: every card opens (there is no row to press there); narrow again: they fold', (a0, len(a1), rows, a2))
            c.close()

        if 'highlight' in want:
            c = context(2000, 1100); pg = c.new_page(); bad, stay, n, kinds_ = [], [], 0, set()
            off_ = lambda: (pg.mouse.move(3, 3), pg.wait_for_timeout(220))
            for label, m, go in every(pg):
                go(); L.ready(pg); pg.add_style_tag(content=HIDE_PLAYER)
                for sel, what in (('a.bf-row', 'legend'), ('.bf-found', 'found'), ('.bf-key', 'key')):
                    for i in range(pg.locator(sel).count()):
                        el = pg.locator(sel).nth(i); k = el.get_attribute('data-k'); el.scroll_into_view_if_needed(); el.hover(); pg.wait_for_timeout(220); n += 1; kinds_.add(what)
                        dim = pg.evaluate(DIM, k)
                        if not any(mine for mine, _ in dim) or any(o != (1 if mine else .16) for mine, o in dim): bad.append((label, what, k, sum(1 for mine, _ in dim if mine), [d for d in dim if d[1] != (1 if d[0] else .16)][:2]))
                        off_()
                        if any(o != 1 for _, o in pg.evaluate(DIM, k)): stay.append((label, what, k))
            R.check(not bad and n > 20 and kinds_ == {'legend', 'found', 'key'}, 'Highlight, mouse: pointing at each of %d legend rows, "Found here" rows and key entries on %d sheets leaves its own tiles and marks as they are and dims every other (every floor)' % (n, E), bad[:5])
            R.check(not stay, 'Highlight, mouse: moving away brings every tile back', stay[:5])
            # by keyboard: a legend row and a "Found here" row that has focus
            bad, n = [], 0
            for label, m, go in every(pg):
                go(); L.ready(pg)
                for _ in range(260):
                    pg.keyboard.press('Tab'); k = pg.evaluate("() => { const e = document.activeElement; return e === document.body ? null : e.matches('a.bf-row, a.bf-found') ? e.getAttribute('data-k') : ''; }")
                    if k is None: break
                    if not k: continue
                    pg.wait_for_timeout(350); n += 1; dim = pg.evaluate(DIM, k)
                    if not any(mine for mine, _ in dim) or any(o != (1 if mine else .16) for mine, o in dim): bad.append((label, k))
            R.check(not bad and n > 10, 'Highlight, keyboard: a row that has focus dims the others the same way (%d rows)' % n, bad[:5])
            # a sector's chip
            bad, n, moved, floors_ = [], 0, [], []
            for label, m, go in every(pg):
                if not any(r.get('areas') is True for r in m['rules']): continue
                go(); L.ready(pg); pg.add_style_tag(content=HIDE_PLAYER); off_()
                if any(o != 0 for _, o, _ in pg.evaluate(AREAS)): bad.append((label, 'an outline shows with nothing pointed at'))
                geo = pg.evaluate("() => [...document.querySelectorAll('.bf-area')].map(e => [e.classList[1], e.getAttribute('d'), e.querySelector('title').textContent, +e.closest('.bf-floor').className.match(/f(\\d+)/)[1]])")
                for ar, g in zip(m['area_list'], geo):
                    # a closed shape a rect, a unit inside its panels: M x y h w v h h -w z
                    shapes = [[int(v) for v in s] for s in re.findall(r'M(\d+) (\d+)h(\d+)v(\d+)h-(\d+)z', g[1])]
                    exp = [[q[0] * SB.U + 1, q[1] * SB.U + 1, (q[2] - q[0] + 1) * SB.U - 2, (q[3] - q[1] + 1) * SB.U - 2, (q[2] - q[0] + 1) * SB.U - 2] for q in ar['rects']]
                    if [g[0], g[2], g[3]] != [ar['slot'], ar['name'], ar['floor']] or shapes != exp or len(''.join('M%d %dh%dv%dh-%dz' % tuple(s) for s in shapes)) != len(g[1]): bad.append((label, ar['name'], g))
                for ar in m['area_list']:
                    chip = pg.locator('.bf-chip[data-a="%s"]' % ar['slot']); chip.scroll_into_view_if_needed(); chip.hover(); pg.wait_for_timeout(220); n += 1
                    if [(s, o) for s, o, _ in pg.evaluate(AREAS) if o != (1 if s == ar['slot'] else 0)]: bad.append((label, ar['name'], 'pointed at'))
                    off_(); chip.click(); pg.wait_for_timeout(350)
                    got = pg.evaluate("() => [location.hash, document.getElementById('map').getBoundingClientRect().top, document.activeElement.getAttribute('data-a')]"); ars = pg.evaluate(AREAS)
                    if got[0] != '#map' or not -1 <= got[1] < 300 or got[2] != ar['slot'] or [(s, o) for s, o, _ in ars if o != (1 if s == ar['slot'] else 0)] or not next(v for s, _, v in ars if s == ar['slot']): moved.append((label, ar['name'], got, ars))
                    if len(m['floors']) > 1: floors_.append((label, ar['name'], ar['floor'], pg.evaluate(shown).index(True) + 1))
                    pg.evaluate("() => { document.activeElement.blur(); window.scrollTo(0, 0); }"); off_()
                    if any(o != 0 for _, o, _ in pg.evaluate(AREAS)): bad.append((label, ar['name'], 'still shown without focus'))
            R.check(not bad and n > 5, 'Sectors: each of %d outlines is its area on its floor (a closed shape a rect, in one path), hidden until its chip is pointed at, then the only one shown' % n, bad[:5])
            R.check(not moved, 'Sectors: a press on a chip moves to the map and its outline stays while the chip has focus', moved[:3])
            R.check(floors_ and all(f[2] == f[3] for f in floors_), 'Sectors: with floor tabs, a press on a chip shows its area\u2019s floor (%s)' % ', '.join('%s: Floor %d' % (f[1], f[3]) for f in floors_), floors_)
            c.close()
            c = context(390, 844, has_touch=True); pg = c.new_page(); pg.goto(S.base + ruled['href']); L.ready(pg); ar = ruled['area_list'][0]
            chip = pg.locator('.bf-chip[data-a="%s"]' % ar['slot']); chip.scroll_into_view_if_needed(); chip.tap(); pg.wait_for_timeout(400)
            got = pg.evaluate("() => document.getElementById('map').getBoundingClientRect().top"); ars = pg.evaluate(AREAS)
            R.check(-1 <= got < 300 and not [(s, o) for s, o, _ in ars if o != (1 if s == ar['slot'] else 0)], '390px: a tap on a chip moves to the map with its sector outlined (%s)' % ar['name'], (got, ars)); c.close()

        if 'music' in want:
            c = context(1100, 900, init=L.PREF % 'false'); pg = c.new_page()
            pg.add_init_script("window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.apply(this, arguments); };")
            loud, boxes = [], []
            for m in I:
                pg.goto(S.base + m['href']); L.ready(pg); pg.mouse.click(5, 500); pg.keyboard.press('Tab'); pg.keyboard.press('Tab'); pg.locator('a.bf-row').first.hover(); pg.wait_for_timeout(1200)
                if pg.evaluate('window.__plays') or pg.evaluate(L.STATE)['playing']: loud.append(m['href'])
                box = pg.evaluate("() => [...document.querySelectorAll('.bf-theme')].filter(e => e.getClientRects().length).map(e => [e.closest('.bf-side').className, e.dataset.track, e.querySelector('.cs-theme-title').textContent, !e.querySelector('.cs-theme-btn').hidden, e.querySelector('.cs-theme-btn').getAttribute('aria-label'), document.body.dataset.track])")
                t = m['theme']
                if box != ([['bf-side is-head', t['id'], t['title'], True, 'Play theme: ' + t['title'], t['id']]] if t else []): boxes.append((m['name'], box))
            R.check(not loud, 'Music off: nothing plays on a battlefield sheet, clicks, keys and pointing included', loud)
            R.check(not boxes, 'Theme: every sheet with a track shows one Theme box beside the name, with the track\u2019s title and a button named for it; the page\u2019s own track is that track', boxes[:3]); c.close()
            raw = read_raw(root); files = dict(raw['tracks'])
            need = sorted({files.get(m['theme']['id']) for m in I if m['theme']} | {files.get('multiversal')} | {files.get(m['universe']) for m in I})
            staged = [m for m in I if m['theme']]
            R.check(all(x and x.startswith('audio/') for x in need) and len(staged) > 0, 'Theme: every battlefield\u2019s track is in lore/data/ambience.js with a file under audio/ (%d tracks)' % len(staged), need)
            if not all(x and (root / x).is_file() for x in need):
                R.note('Music on: not run, the audio files are not in this copy (%s)' % ', '.join(x for x in need if not x or not (root / x).is_file()))
            else:
                R.check(True, 'The audio files are in this copy: %d files (each battlefield\u2019s track, its universe\u2019s theme, Multiversal\u2019s)' % len(need))
                state = lambda pg: pg.evaluate("() => { const s = ArchiveMusic.state(); return { track: s.track, playing: s.playing, time: s.time, on: s.on, missing: s.missing }; }")
                def at(pg, track, what, playing=True):
                    try: pg.wait_for_function("([t, p]) => window.ArchiveMusic && ArchiveMusic.state().track === t && ArchiveMusic.state().playing === p && (!p || ArchiveMusic.state().time > 0.3)", arg=[track, playing], timeout=20000)
                    except Exception: pass
                    now = pg.evaluate("() => window.ArchiveMusic && ArchiveMusic.state()"); now = now and dict(track=now['track'], playing=now['playing'], time=now['time'])
                    R.check(bool(now) and now['track'] == track and now['playing'] == playing, what, now)
                box = "() => { const e = [...document.querySelectorAll('.bf-theme')].find(x => x.getClientRects().length), b = e.querySelector('.cs-theme-btn'); return [e.classList.contains('is-playing'), b.getAttribute('aria-label'), b.disabled]; }"
                press = lambda pg: pg.locator('.bf-theme:visible .cs-theme-btn').click()
                # music off, then a press on the Theme box
                for w, h in ((1100, 900), (390, 844)):
                    for m in (staged if w == 1100 else staged[:1]):
                        c = context(w, h, init=L.PREF % 'false', has_touch=w < 700); pg = c.new_page(); t = m['theme']
                        pg.goto(S.base + m['href']); L.ready(pg); pg.wait_for_timeout(600); quiet = not state(pg)['playing']
                        where = pg.evaluate("() => [...document.querySelectorAll('.bf-theme')].filter(e => e.getClientRects().length).map(e => e.closest('.bf-side').className)")
                        press(pg); at(pg, t['id'], 'Theme, %dpx, music off: a press on %s\u2019s Theme box%s plays its own track, "%s" (%s)' % (w, m['name'], ' (in About this place)' if w < PHONE else '', t['title'], t['id']))
                        bx = pg.evaluate(box); R.check(quiet and bx == [True, 'Pause music', False] and where == ['bf-side is-about' if w < PHONE else 'bf-side is-head'], 'Theme, %dpx: nothing played before the press; while it plays the box says so and its button reads "Pause music"' % w, (quiet, bx, where))
                        press(pg); at(pg, t['id'], 'Theme, %dpx: a second press pauses it' % w, playing=False)
                        bx = pg.evaluate(box); R.check(bx == [False, 'Play theme: ' + t['title'], False], 'Theme, %dpx: paused, the button is named for the track again' % w, bx)
                        c.close()
                # music on: the sheet follows its own track
                c = context(1100, 900, init=L.PREF % 'true'); pg = c.new_page(); m = staged[0]; t = m['theme']
                pg.goto(S.base + m['href']); at(pg, t['id'], 'Music on: %s\u2019s sheet plays its own track (%s), not its universe\u2019s theme (%s)' % (m['name'], t['id'], m['universe']))
                R.check(pg.evaluate(box)[:2] == [True, 'Pause music'], 'Music on: the Theme box shows that its track is playing')
                pg.wait_for_timeout(1500)
                with pg.expect_navigation(): pg.click('.site-nav a[href$="summons.html"]')
                at(pg, 'multiversal', 'The sheet > Summons, by the site bar: the music stays on, with Multiversal\u2019s theme'); pg.wait_for_timeout(1200)
                pg.go_back(); at(pg, t['id'], 'Back to the sheet: the battlefield\u2019s track again')
                other = next((x for x in staged if x is not m), None)
                if other and m['of'] > 1:
                    pg.wait_for_timeout(800)
                    with pg.expect_navigation(): pg.click('.cs-pn-btn[href$="%s"]' % other['href'].split('/')[-1])
                    at(pg, other['theme']['id'], 'On to %s by previous / next: its own track (%s)' % (other['name'], other['theme']['id']))
                # a sheet with no track follows its universe's theme (the made-up one)
                bare = next(((label, mm, go) for label, mm, go in every(pg, real=False) if not mm['theme']), None)
                if bare and (root / (files.get(bare[1]['universe']) or 'x')).is_file():
                    bare[2](); at(pg, bare[1]['universe'], 'Music on, a sheet with no track (made up): it has no Theme box and follows its universe\u2019s theme (%s)' % bare[1]['universe'])
                    R.check(not pg.query_selector('.bf-theme') and not pg.evaluate('document.body.dataset.track'), 'A sheet with no track has no Theme box and names no track of its own')
                c.close()
        if 'tips' in want: sheet_tips.run(R, S, root, context, [(m['name'], m['href']) for m in I], 'battlefield', kind='battlefield')
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    sys.exit(main())
