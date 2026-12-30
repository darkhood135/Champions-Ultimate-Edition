"""
test_battlefields.py - the battlefield sheets and battlefields.html in a real browser (2026-12-29, battlefields pages rework, parts 3 and 4)
Plan: Project doc claude/battlefields-pages-plan.md ("Tests", "Browser"). The sheets' groups are listed here; the index's (--pages index)
are listed above index_tests(), further down.

  python test_battlefields.py [--root SITE] [--fonts DIR] [--only layout,music] [--pages sheets|index] (both when left out)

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
map        every floor of every sheet at twelve widths: the marks (letters, numbers, A, B, !, + and -) are drawn only
           when a letter is 10px or more, which is a panel of 23px; each mark's middle is on a tile of its own kind;
           the Zoom button is there on exactly the floors whose letters are not drawn, at any width (a phone, and a
           mid-width window such as The Backrooms at 1366px); it draws the map at 23px a panel inside a sideways
           scroll and the page still does not scroll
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
import test_link_pages as L, sheet_tips, card_marks
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

WIDTHS = [(2000, 1100), (1500, 900), (1280, 900), (1200, 900), (1199, 900), (1100, 900), (1000, 900), (900, 900), (899, 900), (640, 900), (390, 844), (320, 568)]
MAP_WIDTHS = [(2000, 1100), (1500, 900), (1366, 768), (1280, 900), (1200, 900), (1199, 900), (1100, 900), (900, 900), (899, 900), (640, 900), (390, 844), (320, 568)]
PHONE = 900                      # under this: folded cards, Fought in and Theme in About this place (css/battlefield-sheet.css). Zoom is by the map, not by the window:
                                 # the button is there wherever the shown floor's letters are not drawn (its box is narrower than 23px a column), at any width (part 4)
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

# ====================================================================================================================
# battlefields.html, the index (part 4, 2026-12-29): --pages index. What only a browser can tell; whether the page says what the
# data says, card for card and tile for tile, is tools/roster/check_roster.js's job (section 7j).
#
# links     every link on the page leads somewhere; one card a roster line, in release order then A to Z; the finished
#           ones link to their sheets
# nojs      every card is shown, the finished ones are links and the planned ones are not; one line says so; the count
#           is right; no search, filters, switch or spotlight; nothing planned is drawn before the script has run
# layout    twelve widths from 2000 to 320px, with Finished only on and off (and the made-up index at four): nothing
#           wider than the window, every card whole and as tall as the next, the rail or the drawer, the spotlight's
#           width, the toolbar, the end clear of the music pill; card_marks.py at every width from 320 to 999px; 40px
#           targets on phones; a spotlight's small maps inside it
# files     no failed request or error; the backdrop is Multiversal's, and a selected battlefield's own or its
#           universe's while it is selected; a picture with no credit is never asked for (the made-up index)
# contrast  text against the real pixels at 2000, 1100 and 390px: nothing selected, the placeholders, each battlefield
#           selected (the spotlight top and end), the filters open, a pill pressed, no results, the made-up index, no JavaScript
# keys      headings, names; a placeholder holds nothing that can be pressed or focused, with the switch on and off;
#           the switch, a card, the drawer and the phone's sheet by keyboard
# filters   the page as it opens; with the switch on and off: every pill's count, every pill alone and every pair (the
#           cards left, and every other pill's count), on the real page and the made-up one; a pill only planned
#           battlefields have; the switch in the address and in localStorage; search by name, item and enemy; Clear all
# select    pressing a card shows its panel and never scrolls the page; a second press, x and Esc clear it; a
#           placeholder cannot be pressed; the address with a battlefield's id; the bottom sheet under 1000px
# music     off: nothing plays, with presses, the switch, filters and keys. The Theme box in the spotlight: a press
#           plays the battlefield's own track, a second press pauses it, and selecting another battlefield changes the
#           backdrop and never the track
IP = 'battlefields.html'
IWIDTHS = [(2000, 1100), (1500, 900), (1499, 900), (1280, 900), (1279, 900), (1100, 900), (1000, 900), (999, 900), (640, 900), (390, 844), (346, 700), (320, 568)]
TWO_UNDER = 347                  # css/entity-index.css: two cards a row at 346px and under
IGROUPS = [('uni', False), ('mode', False), ('feat', True)]          # (group, a card needs all of the pressed pills)
ICARD = '.card-cell[data-id="%s"] a'
IPANEL = "id => { const p = document.querySelector('.sp-panel[data-id=\"' + id + '\"]'); return !!p && getComputedStyle(p).display !== 'none' && getComputedStyle(document.getElementById('spotlight')).visibility !== 'hidden' && p.getClientRects().length > 0; }"
ICTX = "() => { const c = ArchiveAmbience.context(location.href); return [c.universe, c.backdrop && c.backdrop.src, !!(c.backdrop && c.backdrop.credit)]; }"
ISNAP = """() => ({ shown: [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => !c.hidden).map(c => c.dataset.id),
  drawn: [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => c.getClientRects().length).map(c => c.dataset.id), count: document.getElementById('count').textContent, total: document.getElementById('total').textContent,
  pills: [...document.querySelectorAll('.filter-pill')].map(b => [b.dataset.k, b.dataset.v, b.hidden, b.querySelector('.pill-n').textContent, b.getAttribute('aria-pressed') === 'true']),
  none: !document.getElementById('no-results').hidden, fin: document.getElementById('finished-toggle').getAttribute('aria-pressed') === 'true', all: document.getElementById('roster-layout').hasAttribute('data-all'), search: location.search,
  sel: [...document.querySelectorAll('#flat-grid a[aria-pressed="true"]')].map(a => a.closest('.card-cell').dataset.id), hash: location.hash, y: Math.round(scrollY) })"""
ICLICKS = "ps => ps.forEach(([k, v]) => [...document.querySelectorAll('.filter-pill')].find(b => b.dataset.k === k && b.dataset.v === v).click())"
ILAY = """() => {
  const W = document.documentElement.clientWidth, vis = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', q = s => document.querySelector(s), box = e => e.getBoundingClientRect();
  const over = [...document.querySelectorAll('.page-header *, .toolbar *, .roster-main *, .site-bar *, #spotlight *')].filter(e => !e.ownerSVGElement && vis(e)).filter(e => { const r = box(e); return r.right > W + 0.5 || r.left < -0.5; }).map(e => e.className || e.tagName);
  const cells = [...document.querySelectorAll('#flat-grid .card-cell')].filter(vis), lefts = [...new Set(cells.map(c => Math.round(box(c).left)))], tops = cells.map(c => Math.round(box(c).top));
  const clash = cells.filter(c => { const n = box(c.querySelector('.champion-name')), u = box(c.querySelector('.card-uni')), k = box(c), m = c.querySelector('.nm-main');
    return u.bottom > n.top + 0.5 || u.left < k.left - 0.5 || n.left < k.left - 0.5 || n.right > k.right + 0.5 || m.scrollWidth > m.clientWidth + 1 || c.querySelector('.role-badge')
      || [...c.querySelectorAll('.nm-main, .nm-sub')].some(s => vis(s) && (box(s).bottom > k.bottom + 0.5 || box(s).left < k.left - 0.5 || box(s).right > k.right + 0.5 || s.scrollWidth > s.clientWidth + 1)); }).map(c => c.dataset.id);
  const tall = new Set(cells.map(c => Math.round(box(c).height))).size, tile = cells.filter(c => c.querySelector('.it-tile')).every(c => box(c.querySelector('.it-tile span')).bottom <= box(c.querySelector('.champion-name')).top + 1);
  const rail = q('#filter-panel'), sp = q('#spotlight'), nav = [...document.querySelectorAll('.site-nav a')].filter(vis).map(e => Math.round(box(e).top));
  const rows = {}; [...q('.toolbar-inner').children].filter(vis).forEach(e => { const y = Math.round((box(e).top + box(e).height / 2) / 4); (rows[y] = rows[y] || []).push(e.id || e.className.split(' ')[0]); });
  const first = { spW: Math.round(box(sp).width), spVis: vis(sp) && box(sp).top < innerHeight, railVis: vis(rail) && box(rail).left >= 0 && box(rail).right <= W, railW: Math.round(box(rail).width), filtersBtn: vis(q('#filter-toggle')),
    tb: Object.keys(rows).length, pageH: document.documentElement.scrollHeight, lg: vis(q('#finished-toggle .lg')), count: q('.count-badge').textContent.replace(/\\s+/g, ' ').trim() };
  window.scrollTo(0, 1e6);
  const last = Math.max(...cells.map(c => box(c).bottom)), pill = box(q('.axm-pill')), cr = box(q('.axa-credit'));
  const out = { sw: document.documentElement.scrollWidth - W, over, ids: cells.map(c => c.dataset.id), cols: lefts.length, inOrder: tops.every((t, i) => !i || t >= tops[i - 1]), clash, tall, tile, first, navRows: new Set(nav).size,
    room: Math.min(pill.top, cr.top) - last, H: innerHeight };
  window.scrollTo(0, 0); return out; }"""
# the spotlight panel that is shown: its small maps inside it, its Theme box, and anything in it wider than it
ISPOT = """() => { const p = [...document.querySelectorAll('.sp-panel')].find(e => getComputedStyle(e).display !== 'none'); if (!p) return null; const b = e => e.getBoundingClientRect(), r = b(p), vis = e => e.getClientRects().length > 0;
  const maps = [...p.querySelectorAll('.bfi-svg')].map(s => { const x = b(s); return { w: Math.round(x.width), h: Math.round(x.height), inside: x.left >= r.left - 0.5 && x.right <= r.right + 0.5, paths: s.querySelectorAll('path.t').length, texts: s.querySelectorAll('text').length, name: s.getAttribute('aria-label'), cap: s.parentElement.querySelector('figcaption').textContent }; });
  const out = [...p.querySelectorAll('.sp-body *')].filter(e => !e.ownerSVGElement && vis(e)).filter(e => b(e).right > r.right + 0.5 || b(e).left < r.left - 0.5 || (e.children.length === 0 && e.scrollWidth > e.clientWidth + 1)).map(e => e.className || e.tagName);
  const t = p.querySelector('.cs-theme'), btn = t && t.querySelector('.cs-theme-btn');
  return { id: p.dataset.id, maps, out, heads: [...p.querySelectorAll('.sp-h')].map(h => h.textContent), theme: t ? { track: t.dataset.track, btn: !!btn && vis(btn), name: btn && btn.getAttribute('aria-label'), playing: t.classList.contains('is-playing'), title: t.querySelector('.cs-theme-title').textContent, size: btn ? Math.round(Math.min(b(btn).width, b(btn).height)) : 0 } : null,
    found: [...p.querySelectorAll('.bfi-found')].map(e => [e.tagName, e.getAttribute('href') || '', e.querySelector('b').textContent]), modes: p.querySelectorAll('.en-mode').length, nums: p.querySelectorAll('.si-stats > div').length }; }"""


def made_index(root, nav):
    """An index no roster needs yet, from a changed copy of the data: three of the planned battlefields finished, each a copy of a real
    one's file under its own slug, so that the filters have more to tell apart and a universe only planned battlefields had gets its pill.
    One has no credited picture and a tagline that ends with its own mark; one keeps a backdrop of its own. Served, never written.
    Returns (model, html, problems)."""
    raw = read_raw(root); data = raw['data']; tmp = stage(root)
    try:
        M0, bad = SB.build(tmp)
        if bad: return None, '', bad
        done = [m['id'] for m in M0['sheets']]; planned = [c for c in M0['cards'] if c.get('planned') and c.get('dated')][:3]
        if len(planned) < 3 or not done: return None, '', ['the made-up index needs three planned battlefields with a release and a finished one']
        ro = tmp / SB.ROSTER; text = ro.read_text(encoding='utf-8')
        for i, c in enumerate(planned):
            d = copy.deepcopy(data[done[i % len(done)]]); d['slug'] = c['id']
            if i == 0: d['art'] = 'images/battlefields/%s.jpg' % c['id']; (tmp / d['art']).touch(); d.pop('backdrop', None); d['tagline'] = 'A made-up place!'; d['modes'] = d['modes'][:1]      # no credit: a lettered tile, "No picture yet"
            if i == 1: d['modes'] = [m[0] for m in SB.BD.MODES if m[0] not in d['modes']][:2] or d['modes']
            (tmp / 'data/battlefields' / (c['id'] + '.js')).write_text("window.BATTLEFIELD_DATA = window.BATTLEFIELD_DATA || {};\nwindow.BATTLEFIELD_DATA['%s'] = %s;\n" % (c['id'], json.dumps(d, ensure_ascii=False, indent=1)), encoding='utf-8')
            text, n = re.subn(r"(\{ slug: '%s',[^\n]*) \}(,?)\n" % re.escape(c['id']), lambda m: m.group(1) + ', finished: true }' + m.group(2) + '\n', text, count=1)
            if not n: return None, '', ['the made-up index could not mark %s finished in the roster' % c['id']]
        ro.write_text(text, encoding='utf-8')
        V, bad = SB.build(tmp)
        return (V, SB.page(V, nav), bad) if not bad else (None, '', bad)
    finally: shutil.rmtree(tmp, ignore_errors=True)


def index_tests(R, S, a, root, M, nav, context, want):
    I, ROS, F = M['sheets'], M['cards'], M['filter']
    ids = [m['id'] for m in I]; N, T = len(I), len(ROS); by_id = {m['id']: m for m in I}; first = I[0]
    order = [c['id'] for c in ROS]; planned = [c for c in ROS if c.get('planned')]
    html = (root / IP).read_text(encoding='utf-8')
    V, vhtml, bad = made_index(root, nav)
    R.check(V is not None and not bad and len(V['sheets']) == N + 3, 'The made-up index builds from a changed copy of the data: %d finished battlefields of %d (%s)' % (len(V['sheets']) if V else 0, T, ', '.join(m['name'] for m in (V['sheets'] if V else []) if m['id'] not in by_id)), bad[:4])
    if V is None: return
    plural = lambda n, w='battlefield': '%d %s%s' % (n, w, '' if n == 1 else 's')
    BDROP = {}

    def cards_of(Mx):
        out = []
        for c in Mx['cards']:
            ph = bool(c.get('planned'))
            v = dict(uni=[c['universe']], mode=[] if ph else [x['name'] for x in c['modes']], feat=[] if ph else [f for f, _ in c['features']])
            out.append(dict(id=c['id'], ph=ph, v=v, text=(c['name'] + '\n' + ('' if ph else '|'.join(r['name'] for r in c['found']))).lower()))
        return out
    def passes(c, g, allof, st):
        s = st.get(g) or set()
        return True if not s else (s <= set(c['v'][g]) if allof else bool(s & set(c['v'][g])))
    def left(cards, st, fin, q=''):                      # the cards a state leaves, in the page's order
        return [c['id'] for c in cards if not (c['ph'] and fin) and q in c['text'] and all(passes(c, g, al, st) for g, al in IGROUPS)]
    def leaves(cards, st, fin, k, v, q=''):              # what a pill says: the cards it would leave, given the others (an any-of group leaves its own pressed pills out)
        n = 0
        for c in cards:
            if (c['ph'] and fin) or q not in c['text']: continue
            if any(not passes(c, g, al, st) and (g != k or al) for g, al in IGROUPS): continue
            n += v in c['v'][k]
        return n
    def there(cards, fin, k, v): return any(v in c['v'][k] for c in cards if not (c['ph'] and fin))
    def pills_of(Mx):
        Fx = Mx['filter']
        return [('uni', u) for u, _, _, _ in Fx['universes']] + [('mode', x) for x, _, _ in Fx['modes']] + [('feat', f) for f, _, _ in Fx['features']]
    def serve(pg, body):
        def answer(r): r.fulfill(content_type='text/html; charset=utf-8', body=body)
        pg.route(re.compile(r'.*/battlefields\.html(\?.*)?$'), answer)
    def page(w, h, url=IP, body=None, **k):
        c = context(w, h, has_touch=w < 700, **k); pg = c.new_page()
        if body: serve(pg, body)
        pg.goto(S.base + url); L.ready(pg); return c, pg
    press = lambda pg, sid: (pg.click(ICARD % sid), pg.wait_for_timeout(150))
    def open_rail(pg):
        if pg.evaluate("() => !matchMedia('(min-width: 1500px)').matches && !document.getElementById('filter-panel').classList.contains('open')"): pg.click('#filter-toggle'); pg.wait_for_timeout(280)
    c, pg = page(800, 600); BDROP.update(dict(pg.evaluate("() => ARCHIVE_AMBIENCE.universes.filter(u => u.backdrop).map(u => [u.id, u.backdrop])"))); c.close()
    def backdrop_of(m): return m['index_backdrop'] if '/' in m['index_backdrop'] else BDROP.get(m['index_backdrop'] or 'multiversal')

    if 'links' in want:
        bad = []; hrefs = re.findall(r'<a [^>]*?href="([^"]+)"', html)
        for h in hrefs:
            if re.match(r'https?:', h): continue
            u, _, frag = h.partition('#')
            if u and not (root / u).is_file(): bad.append(h)
            if frag and (' id="%s"' % frag) not in ((root / u).read_text(encoding='utf-8') if u else html): bad.append(h)
        R.check(not bad and len(hrefs) > 20, 'Index links: all %d links on battlefields.html lead somewhere (a card and Open sheet to the sheet, a mode chip to its mode in The Catechism, a Found here row to the item\u2019s or the enemy\u2019s sheet)' % len(hrefs), bad[:6])
        cards = re.findall(r'<a class="champion-card" href="([^"]+)"', html)
        cells = re.findall(r'<div class="card-cell[^"]*" style="[^"]*" data-id="([^"]*)"', html)
        by_release = [b['slug'] for b in sorted(M['roster'], key=lambda b: (0 if b['release'] else 1, SB.vkey(b['version']), SB.BD.az(b['name']), b['slug']))]
        R.check(cards == [m['href'] for m in I] and cells == order == by_release,
                'Index links: %d cards, one a roster line, by release then A to Z (a leading "The" ignored; one with no release last); the %d finished ones link to their sheets' % (T, N), cells[:4])

    if 'nojs' in want:
        on, off = context(1100, 900), context(1100, 900, java_script_enabled=False); x, y = on.new_page(), off.new_page(); x.goto(S.base + IP + '?fin=0'); y.goto(S.base + IP)
        names = "() => [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => c.getClientRects().length).map(c => c.querySelector('.champion-name').textContent.replace(/\\s+/g, ' ').trim() + ' > ' + (c.querySelector('a') ? c.querySelector('a').getAttribute('href') : 'no link'))"
        yn = y.evaluate(names)
        R.check(x.evaluate(names) == yn and len(yn) == T and sum(1 for n_ in yn if not n_.endswith('no link')) == N,
                'Index, no JavaScript: all %d cards are shown, as with Finished only off; the %d finished ones are links to their sheets and the %d planned ones are not links' % (T, N, T - N), yn[:3])
        R.check(y.is_visible('.noscript-note') and 'JavaScript' in y.inner_text('.noscript-note') and y.inner_text('.count-badge').replace('\u00a0', ' ').strip().startswith('%d / %d' % (N, T)),
                'Index, no JavaScript: the page says so in one line, and the count reads %d / %d (the finished of all)' % (N, T), y.inner_text('.count-badge'))
        R.check(not any(y.is_visible(s) for s in ('#search', '#filter-toggle', '#finished-toggle', '#filter-panel', '#spotlight', '.cs-theme-btn')), 'Index, no JavaScript: no search box, Filters button, Finished only switch, rail, spotlight or Theme button is shown')
        with y.expect_navigation(): y.click(ICARD % ids[-1])
        R.check(y.url.endswith(by_id[ids[-1]]['href']), 'Index, no JavaScript: a finished card opens its sheet', y.url)
        y.goto(S.base + IP + '#' + ids[0]); R.check(not y.is_visible('#spotlight') and y.evaluate('scrollY') == 0, 'Index, no JavaScript: battlefields.html#%s shows the page as it is, at the top' % ids[0])
        for w, h, want_cols in ((390, 844, 3), (320, 568, 2)):
            y.set_viewport_size({'width': w, 'height': h}); y.goto(S.base + IP)
            g = y.evaluate("() => ({ sw: document.documentElement.scrollWidth - innerWidth, cols: new Set([...document.querySelectorAll('.card-cell')].map(c => Math.round(c.getBoundingClientRect().left))).size })")
            R.check(g['sw'] <= 0 and g['cols'] == want_cols, 'Index, no JavaScript, %dpx: %d cards a row, nothing wider than the window' % (w, want_cols), g)
        y.click('.site-menu summary'); R.check(y.is_visible('.site-menu nav a:last-child') and not y.query_selector('.axa-bd'), 'Index, no JavaScript: the phone menu opens; no backdrop or player')
        on.close(); off.close()
        # with JavaScript, nothing planned is drawn before the script has run: the first paint has only the finished cards
        c = context(1100, 900); pg = c.new_page(); pg.route('**/js/entity-index.js', lambda r: r.abort()); pg.goto(S.base + IP)
        g = pg.evaluate("() => [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => c.getClientRects().length).map(c => c.dataset.id)")
        R.check(g == ids, 'Index, while the page loads (its script not yet run): only the finished cards are drawn, so nothing flashes', g[:4]); c.close()

    if 'layout' in want:
        for label, body, Mx in (('', None, M), ('made-up ', vhtml, V)):
            fin_ids = [m['id'] for m in Mx['sheets']]; all_ids = [c['id'] for c in Mx['cards']]
            for w, h in (IWIDTHS if not body else [(2000, 1100), (1100, 900), (390, 844), (320, 568)]):
                for state, url in (('Finished only on', IP), ('Finished only off', IP + '?fin=0')):
                    c, pg = page(w, h, url, body); g = pg.evaluate(ILAY); f = g['first']; at = '%dpx %sindex, %s' % (w, label, state); shown_ids = fin_ids if state.endswith('on') else all_ids; n = len(shown_ids)
                    R.check(g['sw'] <= 0 and not g['over'], '%s: nothing wider than the window' % at, [g['sw'], g['over'][:4]])
                    R.check(not g['clash'] and g['tile'] and g['tall'] == 1 and g['ids'] == shown_ids and g['inOrder'],
                            '%s: %s shown, in order; on every card the name and the line under it are whole and inside the card, the universe mark is above the name, there is no badge, a tile\u2019s letters are clear of the name, and every card is as tall as the next' % (at, plural(n, 'card')), [g['clash'], g['tile'], g['tall'], g['ids'][:3]])
                    cols = min(n, 6) if w >= 1000 else (2 if w < TWO_UNDER else 3)
                    spw = 380 if w >= 1500 else 350 if w >= 1280 else 300
                    ok = (g['cols'] <= 6 and g['cols'] >= min(n, 3)) if w >= 1000 else g['cols'] == min(n, cols)
                    R.check(ok and f['railVis'] == (w >= 1500) and f['filtersBtn'] == (w < 1500) and (f['spVis'] and f['spW'] == spw if w >= 1000 else not f['spVis']) and (f['tb'] == 1 if w >= 1000 else f['tb'] <= 2) and g['navRows'] == (1 if w >= 1040 else 0),
                            '%s: %s; %s; %s; the toolbar %s; the site bar one row' % (at, 'the filter rail beside the cards' if w >= 1500 else 'the filters behind the Filters button', 'the spotlight %dpx beside them' % spw if w >= 1000 else 'the spotlight a bottom sheet, shut',
                                                                                    'up to six cards a row (%d)' % g['cols'] if w >= 1000 else '%d cards a row' % g['cols'], 'one row' if w >= 1000 else 'the Champions page\u2019s rows') + (', nine links' if w >= 1040 else ', behind Menu'),
                            [g['cols'], f])
                    R.check(g['room'] >= 0 or g['room'] < -g['H'], '%s: the last card ends clear of the music pill and the credit button' % at, g['room'])
                    if w == 2000 and not body: R.check(f['pageH'] <= h, '%s: the page is one screen (%dpx)' % (at, f['pageH']), f['pageH'])
                    c.close()
        # the spotlight of each battlefield: its small maps inside it, nothing wider than it, at four widths
        for w, h in ((2000, 1100), (1280, 900), (1000, 900), (390, 844), (320, 568)):
            for label, body, Mx in (('', None, M), ('made-up ', vhtml, V)):
                if body and w not in (2000, 390): continue
                c, pg = page(w, h, IP, body); bad, n = [], 0
                for m in Mx['sheets']:
                    press(pg, m['id']); pg.wait_for_timeout(250); s = pg.evaluate(ISPOT); n += len(s['maps']) if s else 0
                    want_heads = ['Map'] + (['Fought in'] if m['modes'] else []) + (['Found here'] if m['found'] else []) + ['Layout'] + (['Features'] if m['features'] else []) + (['Theme'] if m['theme'] else [])
                    if not s or s['id'] != m['id'] or s['out'] or s['heads'] != want_heads or len(s['maps']) != len(m['floors']) or any(not x['inside'] or x['w'] < 150 or x['texts'] or not x['paths'] for x in s['maps']) \
                       or [x['cap'] for x in s['maps']] != [f['label'] for f in m['floors']] or [x['name'] for x in s['maps']] != ['%s, %d by %d panels' % (f['label'], f['w'], f['h']) for f in m['floors']] \
                       or s['modes'] != len(m['modes']) or s['nums'] != len(m['numbers']) or s['found'] != [['A' if r['href'] else 'DIV', r['href'], r['name']] for r in m['found']] \
                       or bool(s['theme']) != bool(m['theme']) or (s['theme'] and (not s['theme']['btn'] or s['theme']['name'] != 'Play theme: ' + m['theme']['title'] or (w < 1000 and s['theme']['size'] < 40))): bad.append((m['id'], s and (s['out'][:3], s['heads'], s['maps'][:1], s['theme'])))
                    if w < 1000: pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
                R.check(not bad and n > 0, '%dpx %sindex: each battlefield\u2019s spotlight holds what it has, in order (Map, Fought in, Found here, Layout, Features, Theme); every floor is a small map inside the panel with its label and its spoken name and no letters (%d maps); a Found here row is a link when the thing has a sheet; the Theme button is shown and named; nothing is wider than the panel' % (w, label, n), bad[:3])
                c.close()
        c, pg = page(999, 800); card_marks.run(R, pg, S.base, IP + '?fin=0', [], 'mark', TWO_UNDER); c.close()
        for w, h in ((390, 844), (320, 568)):
            c, pg = page(w, h, IP + '?fin=0'); t = L.small(pg)
            press(pg, ids[0]); pg.wait_for_timeout(350); t2 = L.small(pg); pg.keyboard.press('Escape'); pg.wait_for_timeout(250); pg.click('#filter-toggle'); pg.wait_for_timeout(350); t3 = L.small(pg)
            R.check(not t['bad'] and not t2['bad'] and not t3['bad'], '%dpx index: every target is 40px or more: the page, a spotlight open (its mode chips, rows, Open sheet, the Theme button) and the filters open' % w, (t['bad'][:4], t2['bad'][:4], t3['bad'][:4]))
            c.close()

    if 'files' in want:
        c = context(1500, 900); pg = c.new_page(); fails, errs = [], []
        pg.on('requestfailed', lambda r: fails.append(r.url)); pg.on('response', lambda r: fails.append('%d %s' % (r.status, r.url)) if r.status >= 400 else None); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(S.base + IP); L.ready(pg); pg.evaluate(EAGER); pg.wait_for_timeout(600); b0 = pg.evaluate(ICTX); seen = []
        for m in I:
            press(pg, m['id']); pg.wait_for_timeout(900); seen.append((m['id'], pg.evaluate(ICTX), backdrop_of(m)))
        press(pg, ids[-1]); pg.wait_for_timeout(700); b1 = pg.evaluate(ICTX)
        pg.click('#finished-toggle'); pg.wait_for_timeout(500); pg.evaluate(EAGER); pg.wait_for_timeout(500)
        R.check(not fails and not errs, 'Index files: no request fails and no page error, with every battlefield pressed and the placeholders shown', (fails[:4], errs[:2]))
        R.check(b0[0] == 'multiversal' and b0[1] == BDROP.get('multiversal') and b1[1] == BDROP.get('multiversal') and all(got[0] == 'multiversal' and got[1] == wantb and got[2] for _, got, wantb in seen) and len({wantb for _, _, wantb in seen}) > 1,
                'Index files: the backdrop is Multiversal\u2019s; a selected battlefield shows its own backdrop when it has one (%s), else its universe\u2019s, credited; cleared, Multiversal\u2019s again. The universe stays Multiversal (so does the music)'
                % ', '.join(m['name'] for m in I if '/' in m['index_backdrop']), [b0, b1, seen])
        c.close()
        c = context(1500, 900); pg = c.new_page(); asked = []; pg.on('request', lambda r: asked.append(r.url)); serve(pg, vhtml); pg.goto(S.base + IP + '?fin=0'); L.ready(pg); pg.evaluate(EAGER)
        bare = [m for m in V['sheets'] if not m['shown']]
        for m in bare: press(pg, m['id']); pg.wait_for_timeout(400)
        tile = pg.evaluate("ids => ids.map(id => [!!document.querySelector('.card-cell[data-id=\"' + id + '\"] .champion-image.it-tile'), !!document.querySelector('.sp-panel[data-id=\"' + id + '\"] .sp-art.it-tile'), document.querySelector('.sp-panel[data-id=\"' + id + '\"] .sp-credit').textContent])", [m['id'] for m in bare])
        R.check(bare and not any(m['art'] in u for m in bare for u in asked) and all(t == [True, True, 'No picture yet'] for t in tile), 'Made-up index: a picture with no credit is never asked for (%s): a lettered tile on the card and in the spotlight, "No picture yet"' % ', '.join(m['name'] for m in bare), tile)
        c.close()

    if 'contrast' in want:
        for w, h in ((2000, 1100), (1100, 900), (390, 844)):
            c, pg = page(w, h); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE_PLAYER)
            A.contrast_pass(pg, R, 'Index, %dpx, nothing selected' % w)
            for m in I:
                press(pg, m['id']); pg.wait_for_timeout(1100); A.contrast_pass(pg, R, 'Index, %dpx, %s selected (over its backdrop)' % (w, m['name']))
                pg.evaluate("() => { const s = document.getElementById('spotlight'), p = [...document.querySelectorAll('.sp-panel')].find(e => getComputedStyle(e).display !== 'none'); (getComputedStyle(s).overflowY !== 'visible' && s.scrollHeight > s.clientHeight ? s : p).scrollTop = 1e6; window.scrollTo(0, w = 0); }")
                pg.evaluate("() => { const p = [...document.querySelectorAll('.sp-panel')].find(e => getComputedStyle(e).display !== 'none'), l = p.querySelector('.sp-sec:last-child'); l && l.scrollIntoView({ block: 'end' }); }"); pg.wait_for_timeout(300)
                A.contrast_pass(pg, R, 'Index, %dpx, %s selected, the spotlight\u2019s end' % (w, m['name']))
                pg.keyboard.press('Escape'); pg.wait_for_timeout(300); pg.evaluate('() => window.scrollTo(0, 0)')
            c.close()
            c, pg = page(w, h, IP + '?fin=0'); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE_PLAYER)
            A.contrast_pass(pg, R, 'Index, %dpx, Finished only off (the placeholders)' % w)
            if w < 1000: pg.evaluate('() => window.scrollTo(0, 1e6)'); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, Finished only off, the end of the grid' % w); pg.evaluate('() => window.scrollTo(0, 0)')
            open_rail(pg); A.contrast_pass(pg, R, 'Index, %dpx, the filters open' % w)
            k, v = pills_of(M)[-1]; pg.evaluate(ICLICKS, [[k, v]]); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, a pill pressed (%s)' % (w, v))
            if w < 1500: pg.keyboard.press('Escape'); pg.wait_for_timeout(280)
            pg.fill('#search', 'zzzz'); pg.wait_for_timeout(250); A.contrast_pass(pg, R, 'Index, %dpx, no results' % w); c.close()
            c, pg = page(w, h, IP + '?fin=0', vhtml); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE_PLAYER)
            A.contrast_pass(pg, R, 'Made-up index, %dpx, Finished only off' % w)
            bare = next((m for m in V['sheets'] if not m['shown']), V['sheets'][0]); press(pg, bare['id']); pg.wait_for_timeout(900); A.contrast_pass(pg, R, 'Made-up index, %dpx, %s selected (no picture)' % (w, bare['name'])); c.close()
            c = context(w, h, java_script_enabled=False); pg = c.new_page(); pg.goto(S.base + IP); pg.wait_for_timeout(500); A.contrast_pass(pg, R, 'Index, %dpx, no JavaScript' % w); c.close()

    if 'keys' in want:
        c, pg = page(1500, 900, IP + '?fin=0')
        hs = pg.evaluate("() => [...document.querySelectorAll('h1, h2, h3')].map(h => [h.tagName, h.textContent.replace(/\\s+/g, ' ').trim()])")
        R.check(sum(1 for t, _ in hs if t == 'H1') == 1 and hs[0] == ['H1', 'Battlefields'] and ['H2', 'Filters'] in hs and all(['H2', m['name']] in hs for m in I) and sum(1 for t, x in hs if t == 'H3' and x == 'Map') == N,
                'Index headings: one h1; Filters, the list of cards and each battlefield\u2019s spotlight are h2; a spotlight\u2019s parts are h3', hs[:6])
        unnamed = pg.evaluate("() => [...document.querySelectorAll('a, button')].filter(e => e.getClientRects().length && !(e.getAttribute('aria-label') || e.textContent.trim() || e.title)).map(e => e.outerHTML.slice(0, 80))")
        R.check(not unnamed, 'Index names: every link and button that is shown has a name', unnamed[:4])
        ph = "() => [...document.querySelectorAll('.card-cell.is-ph')].map(c => [c.querySelectorAll('a, button, [tabindex], [role=button], [href]').length, c.getClientRects().length > 0])"
        g = pg.evaluate(ph)
        R.check(len(g) == len(planned) and all(n == 0 and shown for n, shown in g), 'Index, Finished only off: the %d placeholders are shown and hold nothing that can be pressed or focused (no link, no button, no Tab stop)' % len(planned), g[:4])
        # Tab from the search box through the cards: every stop is a finished card, never a placeholder
        pg.focus('#search'); stops = []
        for _ in range(60):
            pg.keyboard.press('Tab'); s = pg.evaluate("() => { const e = document.activeElement, c = e.closest('.card-cell'); return [e.id || e.className, c ? c.dataset.id : '', !!e.closest('.is-ph'), !!e.closest('#spotlight')]; }")
            stops.append(s)
            if s[3]: break
        got = [s[1] for s in stops if s[1]]
        R.check(got == ids and not any(s[2] for s in stops), 'Index keyboard, Finished only off: Tab goes through the %d finished cards in order and stops on no placeholder' % N, stops[:8])
        # the switch by keyboard
        pg.focus('#finished-toggle'); pg.keyboard.press('Space'); pg.wait_for_timeout(150); s1 = pg.evaluate(ISNAP); pg.keyboard.press('Enter'); pg.wait_for_timeout(150); s2 = pg.evaluate(ISNAP)
        R.check(s1['fin'] and s1['shown'] == ids and s1['drawn'] == ids and not s2['fin'] and s2['drawn'] == order, 'Index keyboard: Space and Enter on Finished only turn it on (the %d finished cards) and off (all %d)' % (N, T), (s1['shown'][:3], s2['fin']))
        # a card by Enter: its panel, focus on its name; Esc clears and gives the card its focus back
        pg.focus(ICARD % ids[1 % N]); pg.keyboard.press('Enter'); pg.wait_for_timeout(250)
        foc = pg.evaluate("() => [document.activeElement.className, document.activeElement.textContent.trim()]"); shown = pg.evaluate(IPANEL, ids[1 % N]); pressed = pg.evaluate(ISNAP)['sel']
        pg.keyboard.press('Escape'); pg.wait_for_timeout(250); after = pg.evaluate(ISNAP)
        R.check(shown and pressed == [ids[1 % N]] and not after['sel'] and after['hash'] in ('', '#'), 'Index keyboard: Enter on a card shows its panel and marks the card pressed; Esc clears it', (foc, shown, pressed, after['sel'], after['hash']))
        c.close()
        # the drawer (1280px) and the phone's sheet (390px) by keyboard
        c, pg = page(1280, 900); pg.focus('#filter-toggle'); pg.keyboard.press('Enter'); pg.wait_for_timeout(350)
        op = pg.evaluate("() => [document.getElementById('filter-panel').classList.contains('open'), document.getElementById('filter-toggle').getAttribute('aria-expanded'), !document.getElementById('scrim').hidden, !!document.activeElement.closest('#filter-panel')]")
        pg.keyboard.press('Escape'); pg.wait_for_timeout(350)
        cl = pg.evaluate("() => [document.getElementById('filter-panel').classList.contains('open'), document.getElementById('filter-toggle').getAttribute('aria-expanded'), document.activeElement.id]")
        R.check(op == [True, 'true', True, True] and cl == [False, 'false', 'filter-toggle'], 'Index keyboard, 1280px: Enter on Filters opens the drawer over a scrim and moves into it; Esc closes it and returns to the button', (op, cl)); c.close()
        c, pg = page(390, 844); pg.focus(ICARD % ids[0]); pg.keyboard.press('Enter'); pg.wait_for_timeout(450)
        op = pg.evaluate("() => { const s = document.getElementById('spotlight'), r = s.getBoundingClientRect(); return [getComputedStyle(s).visibility !== 'hidden' && r.top < innerHeight && r.height > 200, !!document.activeElement.closest('#spotlight'), s.getAttribute('aria-modal') || s.getAttribute('role') || '']; }")
        pg.keyboard.press('Escape'); pg.wait_for_timeout(450)
        cl = pg.evaluate("() => { const s = document.getElementById('spotlight'), r = s.getBoundingClientRect(); return [getComputedStyle(s).visibility === 'hidden' || r.top >= innerHeight - 1, !!document.activeElement.closest('.card-cell')]; }")
        R.check(op[0] and op[1] and cl == [True, True], 'Index keyboard, 390px: Enter on a card opens the bottom sheet and moves into it; Esc closes it and returns to the card', (op, cl)); c.close()

    if 'filters' in want:
        for label, body, Mx in (('Index filters: ', None, M), ('Made-up index: ', vhtml, V)):
            cards = cards_of(Mx); P_ = pills_of(Mx); fin_n = len(Mx['sheets']); all_ids = [c_['id'] for c_ in cards]; fin_ids = [c_['id'] for c_ in cards if not c_['ph']]
            c, pg = page(2000, 1100, IP, body); g = pg.evaluate(ISNAP)
            want_p = [[k, v, not there(cards, True, k, v), str(leaves(cards, {}, True, k, v)), False] for k, v in P_]
            R.check(g['pills'] == want_p and g['fin'] and not g['all'] and g['shown'] == fin_ids == g['drawn'] and g['count'] == str(fin_n) and g['total'] == str(len(cards)),
                    '%sas it opens: Finished only is on, the %s shown, the count %d / %d; %d pills in the model\u2019s order, each with the finished battlefields it leaves, and the %d that only planned battlefields match are not shown'
                    % (label, plural(fin_n, 'finished card'), fin_n, len(cards), len(P_), sum(1 for x in want_p if x[2])), [x for x, y in zip(g['pills'], want_p) if x != y][:3] or g)
            if not body:
                groups = pg.evaluate("() => [...document.querySelectorAll('.filter-sec')].map(s => [s.dataset.sec, s.dataset.match, s.querySelector('.fold-label').textContent])")
                R.check(groups == [['uni', 'any', 'Universes'], ['mode', 'any', 'Fought in'], ['feat', 'all', 'Features']], 'Index filters: the three groups, in order: Universes, Fought in (any of the pressed), Features (all of them)', groups)
                tips = pg.evaluate("() => [...document.querySelectorAll('.filter-pill[data-k=feat]')].map(b => [b.dataset.v, b.title])")
                R.check(tips == [[f, d] for f, d, _ in F['features']], 'Index filters: a feature\u2019s pill carries its rule as hover text', tips[:2])
            for fin in (True, False):
                if not fin: pg.click('#finished-toggle'); pg.wait_for_timeout(100)
                word = 'on' if fin else 'off'; g = pg.evaluate(ISNAP)
                seen = [(k, v) for k, v in P_ if there(cards, fin, k, v)]
                want_p = [[k, v, (k, v) not in seen, str(leaves(cards, {}, fin, k, v)), False] for k, v in P_]
                R.check(g['pills'] == want_p and g['shown'] == left(cards, {}, fin) == g['drawn'] and g['fin'] == fin and g['all'] == (not fin) and g['count'] == str(len(g['shown'])),
                        '%sFinished only %s: %d cards, %d pills shown, each with the cards it would leave (a planned battlefield counts for its universe, and for nothing else)' % (label, word, len(g['shown']), len(seen)), [x for x, y in zip(g['pills'], want_p) if x != y][:3] or g['shown'][:4])
                bad = []
                for k, v in seen:                           # every pill alone
                    pg.evaluate(ICLICKS, [[k, v]]); g = pg.evaluate(ISNAP); st = {k: {v}}
                    wl = left(cards, st, fin); wp = [[k2, v2, (k2, v2) not in seen, '' if (k2, v2) == (k, v) else str(leaves(cards, st, fin, k2, v2)), (k2, v2) == (k, v)] for k2, v2 in P_]
                    if g['shown'] != wl or g['drawn'] != wl or g['count'] != str(len(wl)) or g['pills'] != wp or g['none'] != (not wl): bad.append((k, v, g['shown'][:4], wl[:4]))
                    pg.evaluate(ICLICKS, [[k, v]])
                R.check(not bad and pg.evaluate(ISNAP)['shown'] == left(cards, {}, fin), '%sFinished only %s: every pill pressed alone leaves exactly the cards its count said (%d pills), in order, and every other pill then says what it would leave; pressed again, all are back' % (label, word, len(seen)), bad[:3])
                bad, n = [], 0
                for i, (k, v) in enumerate(seen):           # every pair
                    for k2, v2 in seen[i + 1:]:
                        n += 1; pg.evaluate(ICLICKS, [[k, v], [k2, v2]]); g = pg.evaluate(ISNAP); st = {}; st.setdefault(k, set()).add(v); st.setdefault(k2, set()).add(v2)
                        wl = left(cards, st, fin); wp = [[a_, b_, (a_, b_) not in seen, '' if (a_, b_) in ((k, v), (k2, v2)) else str(leaves(cards, st, fin, a_, b_)), (a_, b_) in ((k, v), (k2, v2))] for a_, b_ in P_]
                        if g['shown'] != wl or g['drawn'] != wl or g['count'] != str(len(wl)) or g['pills'] != wp or g['none'] != (not wl): bad.append((k, v, k2, v2, g['shown'][:4], wl[:4]))
                        pg.evaluate(ICLICKS, [[k, v], [k2, v2]])
                R.check(not bad and n > 0, '%sFinished only %s: every pair of pills (%d pairs): the cards left are the ones the model leaves, the count says so, and every other pill says what it would then leave' % (label, word, n), bad[:3])
            c.close()
        cards = cards_of(M)
        # a pill only planned battlefields match: hidden with the switch on, shown with it off, and it leaves only placeholders
        gone = [(k, v) for k, v in pills_of(M) if not there(cards, True, k, v)]
        c, pg = page(2000, 1100)
        vis = "ps => ps.map(([k, v]) => { const b = [...document.querySelectorAll('.filter-pill')].find(x => x.dataset.k === k && x.dataset.v === v); return b.getClientRects().length > 0; })"
        v0 = pg.evaluate(vis, gone); pg.click('#finished-toggle'); pg.wait_for_timeout(120); v1 = pg.evaluate(vis, gone)
        k, v = gone[0] if gone else (None, None)
        if gone:
            pg.evaluate(ICLICKS, [[k, v]]); g = pg.evaluate(ISNAP); wl = left(cards, {k: {v}}, False)
            R.check(not any(v0) and all(v1) and g['shown'] == wl and all(i_ not in by_id for i_ in wl) and wl, 'Index filters: the %d pills only planned battlefields match are not shown with Finished only on and are shown with it off; pressed, one leaves only placeholders (%s)' % (len(gone), ', '.join(wl)), (v0, v1, g['shown']))
            pg.click('#finished-toggle'); pg.wait_for_timeout(150); g = pg.evaluate(ISNAP)
            R.check(g['fin'] and g['shown'] == [] and g['none'], 'Index filters: with that pill pressed, Finished only on leaves nothing, and the page says "No battlefields match"', g['shown'])
        c.close()
        # the switch: in the address while it is off, and remembered
        c, pg = page(1500, 900); s0 = pg.evaluate(ISNAP); pg.click('#finished-toggle'); pg.wait_for_timeout(120); s1 = pg.evaluate(ISNAP); st = pg.evaluate("() => localStorage.getItem('cue-battlefields')")
        pg.goto(S.base + IP); L.ready(pg); s2 = pg.evaluate(ISNAP); pg.goto(S.base + IP + '?fin=1'); L.ready(pg); s3 = pg.evaluate(ISNAP)
        R.check(s0['fin'] and 'fin' not in s0['search'] and not s1['fin'] and 'fin=0' in s1['search'] and st and json.loads(st).get('fin') is False and not s2['fin'] and s3['fin'],
                'Index: the Finished only switch is on at first; off, the address says ?fin=0 and the choice is remembered for the next visit (localStorage "cue-battlefields"); the address wins when it says', (s0['search'], s1['search'], st, s2['fin'], s3['fin'])); c.close()
        # search: by name, by an item, by an enemy; planned battlefields by name with the switch off
        c, pg = page(1500, 900); bad = []
        def find(q_, fin=True):
            pg.fill('#search', q_); pg.wait_for_timeout(120); g = pg.evaluate(ISNAP); wl = left(cards, {}, fin, q_.lower())
            if g['shown'] != wl or g['count'] != str(len(wl)) or ('q=' not in g['search']) != (not q_): bad.append((q_, g['shown'], wl, g['search']))
            return wl
        item = next((r['name'] for m in I for r in m['found'] if r['what'] == 'Item'), ''); enemy = next((r['name'] for m in I for r in m['found'] if r['what'] == 'Enemy'), '')
        n1 = find(first['name'][:5]); n2 = find(item) if item else []; n3 = find(enemy) if enemy else []; n4 = find(item.upper()[:4]) if item else []; find('zzzz'); nn = pg.evaluate(ISNAP)['none']; find('')
        pg.click('#finished-toggle'); pg.wait_for_timeout(120); n5 = find(planned[0]['name'][:6], False) if planned else []
        R.check(not bad and first['id'] in n1 and (not item or n2) and (not enemy or n3) and nn and (not planned or planned[0]['id'] in n5),
                'Index search: by name (%s), by an item found there ("%s": %s), by an enemy ("%s": %s), whatever the case; nothing found says so; with Finished only off a planned battlefield is found by its name; the address carries ?q=' % (
                    first['name'][:5], item, plural(len(n2)), enemy, plural(len(n3))), bad[:3])
        # chips and Clear all; the find box; the address with filters
        find(''); k1, v1 = pills_of(M)[0] if there(cards, False, *pills_of(M)[0]) else next(p for p in pills_of(M) if there(cards, False, *p)); k2, v2 = [p for p in pills_of(M) if p[0] == 'feat'][0]
        pg.evaluate(ICLICKS, [[k1, v1], [k2, v2]]); pg.wait_for_timeout(120); chips = pg.evaluate("() => [...document.querySelectorAll('#active-chips .chip')].map(c => c.textContent.replace('\u00d7', '').trim())"); addr = pg.evaluate('location.search')
        pg.click('#clear-filters'); pg.wait_for_timeout(120); g = pg.evaluate(ISNAP)
        R.check(len(chips) == 2 and ('%s=' % k1) in addr and 'feat=' in addr and not any(p[4] for p in g['pills']) and g['shown'] == left(cards, {}, False), 'Index filters: a pressed pill is a chip above the cards and a parameter in the address (?%s= and ?feat=); Clear all takes them away' % k1, (chips, addr))
        pg.fill('#filter-find', v2[:4]); pg.wait_for_timeout(150); seen_p = pg.evaluate("() => [...document.querySelectorAll('.filter-pill')].filter(b => b.getClientRects().length).map(b => b.dataset.v)"); pg.fill('#filter-find', 'zzzz'); pg.wait_for_timeout(150); none = pg.is_visible('#filter-find-none')
        R.check(v2 in seen_p and all(v2[:4].lower() in x.lower() for x in seen_p) and none, 'Index filters: the find box leaves the pills that match ("%s": %s) and says so when none does' % (v2[:4], ', '.join(seen_p)), seen_p); c.close()
        c, pg = page(1500, 900, IP + '?feat=%s&fin=0' % v2.replace(' ', '+')); g = pg.evaluate(ISNAP)
        R.check(g['shown'] == left(cards, {'feat': {v2}}, False) and not g['fin'] and [p for p in g['pills'] if p[4]] and [p[1] for p in g['pills'] if p[4]] == [v2], 'Index: an address with a filter opens with it pressed (battlefields.html?feat=%s&fin=0)' % v2.replace(' ', '+'), g['shown']); c.close()

    if 'select' in want:
        for w, h in ((2000, 1100), (1100, 900), (390, 844)):
            c, pg = page(w, h, IP + '?fin=0'); tall = pg.evaluate("() => document.documentElement.scrollHeight - innerHeight"); bad = []
            if tall > 60: pg.evaluate("() => window.scrollTo(0, 60)"); pg.wait_for_timeout(100)
            y0 = pg.evaluate('Math.round(scrollY)')
            for m in I:
                if not pg.evaluate("id => { const r = document.querySelector('.card-cell[data-id=\"' + id + '\"]').getBoundingClientRect(), tb = document.getElementById('toolbar').getBoundingClientRect(); return r.top > tb.bottom + 4 && r.top + 40 < innerHeight; }", m['id']): continue
                pg.click(ICARD % m['id'], position={'x': 30, 'y': 30}); pg.wait_for_timeout(350); g = pg.evaluate(ISNAP)
                if g['sel'] != [m['id']] or g['hash'] != '#' + m['id'] or not pg.evaluate(IPANEL, m['id']) or g['y'] != y0: bad.append((m['id'], g['sel'], g['hash'], g['y'], y0))
                if w < 1000: pg.click('.sp-panel[data-id="%s"] .sp-close' % m['id']); pg.wait_for_timeout(350)
                else: pg.click(ICARD % m['id'], position={'x': 30, 'y': 30}); pg.wait_for_timeout(250)      # a second press clears it
                g = pg.evaluate(ISNAP)
                if g['sel'] or g['hash'] not in ('', '#') or g['y'] != y0: bad.append((m['id'], 'not cleared', g['sel'], g['hash'], g['y']))
            R.check(not bad, 'Index, %dpx%s: pressing a card shows its panel, marks the card and puts its id in the address, and the page never scrolls; %s clears it, and the page still has not moved'
                    % (w, ', scrolled %dpx down' % y0 if y0 else '', 'the sheet\u2019s \u00d7' if w < 1000 else 'a second press'), bad[:3])
            # a placeholder cannot be pressed
            if planned:
                pid = planned[0]['id']; pg.evaluate("id => document.querySelector('.card-cell[data-id=\"' + id + '\"]').scrollIntoView({ block: 'center' })", pid); y1 = pg.evaluate('Math.round(scrollY)')
                pg.click('.card-cell[data-id="%s"]' % pid, position={'x': 20, 'y': 20}); pg.wait_for_timeout(250); g = pg.evaluate(ISNAP)
                R.check(not g['sel'] and g['hash'] in ('', '#') and g['y'] == y1 and (w >= 1000 or not pg.evaluate("() => { const s = document.getElementById('spotlight'); return getComputedStyle(s).visibility !== 'hidden' && s.getBoundingClientRect().top < innerHeight; }")),
                        'Index, %dpx: pressing a placeholder does nothing (nothing selected, no address, no panel, no scroll)' % w, (g['sel'], g['hash'], g['y'], y1))
            c.close()
        c, pg = page(1500, 900); press(pg, ids[0]); pg.click('.sp-panel[data-id="%s"] .sp-close' % ids[0]) if pg.is_visible('.sp-panel[data-id="%s"] .sp-close' % ids[0]) else pg.keyboard.press('Escape'); pg.wait_for_timeout(200); a1 = pg.evaluate(ISNAP)['sel']
        press(pg, ids[0]); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); a2 = pg.evaluate(ISNAP)['sel']; press(pg, ids[0]); press(pg, ids[-1]); a3 = pg.evaluate(ISNAP)
        R.check(not a1 and not a2 and a3['sel'] == [ids[-1]] and a3['hash'] == '#' + ids[-1] and pg.evaluate(IPANEL, ids[-1]) and not pg.evaluate(IPANEL, ids[0]), 'Index: \u00d7 and Esc clear the selection; pressing another card moves it there (one panel at a time)', (a1, a2, a3['sel']))
        with pg.expect_navigation(): pg.click('.sp-panel[data-id="%s"] .sp-open' % ids[-1])
        R.check(pg.url.endswith(by_id[ids[-1]]['href']), 'Index: Open sheet leads to the battlefield\u2019s sheet', pg.url); c.close()
        c, pg = page(1500, 900, IP + '#' + ids[-1]); g = pg.evaluate(ISNAP)
        R.check(g['sel'] == [ids[-1]] and pg.evaluate(IPANEL, ids[-1]) and g['y'] == 0, 'Index: battlefields.html#%s opens with that battlefield selected, at the top of the page' % ids[-1], g['sel'])
        if planned:
            pg.goto(S.base + IP + '#' + planned[0]['id']); L.ready(pg); g = pg.evaluate(ISNAP)
            R.check(not g['sel'] and g['y'] == 0, 'Index: battlefields.html#%s (a planned battlefield) selects nothing' % planned[0]['id'], g['sel'])
        c.close()
        # the bottom sheet under 1000px: over a scrim, the page behind it does not move; the scrim closes it
        c, pg = page(390, 844, IP + '?fin=0'); press(pg, ids[0]); pg.wait_for_timeout(400)
        op = pg.evaluate("() => { const s = document.getElementById('spotlight'), r = s.getBoundingClientRect(); return [getComputedStyle(s).visibility !== 'hidden', Math.round(r.bottom) >= innerHeight - 1, r.top > 0, !document.getElementById('scrim').hidden, Math.round(scrollY), Math.round(r.width) === innerWidth || r.width <= innerWidth]; }")
        pg.mouse.click(195, 20); pg.wait_for_timeout(450); g = pg.evaluate(ISNAP)
        R.check(op[0] and op[1] and op[2] and op[3] and op[4] == 0 and op[5] and not g['sel'], 'Index, 390px: the spotlight is a bottom sheet over a scrim, the page behind it has not moved, and a press on the scrim closes it', (op, g['sel'])); c.close()

    if 'music' in want:
        c = context(1500, 900, init=L.PREF % 'false'); pg = c.new_page()
        pg.add_init_script("window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.apply(this, arguments); };")
        pg.goto(S.base + IP); L.ready(pg); press(pg, first['id']); pg.click('#finished-toggle'); pg.evaluate(ICLICKS, [list(pills_of(M)[-1])]); pg.fill('#search', first['name'][:3]); pg.keyboard.press('Escape'); pg.hover('.sp-panel[data-id="%s"] .cs-theme' % first['id']) if first['theme'] and pg.is_visible('.sp-panel[data-id="%s"] .cs-theme' % first['id']) else None; pg.wait_for_timeout(1200)
        R.check(not pg.evaluate('window.__plays') and not pg.evaluate(L.STATE)['playing'], 'Index, music off: nothing plays, with presses, the switch, filters, the search, keys and pointing at a Theme box'); c.close()
        themed = [m for m in I if m['theme']]; raw = read_raw(root); files = dict(raw['tracks'])
        need = sorted({files.get(m['theme']['id']) for m in themed} | {files.get('multiversal')})
        if not themed or not all(x and (root / x).is_file() for x in need):
            R.note('Index, the Theme box: not run, the audio files are not in this copy (%s)' % ', '.join(str(x) for x in need))
        else:
            def at(pg, track, what, playing=True):
                try: pg.wait_for_function("([t, p]) => window.ArchiveMusic && ArchiveMusic.state().track === t && ArchiveMusic.state().playing === p && (!p || ArchiveMusic.state().time > 0.3)", arg=[track, playing], timeout=20000)
                except Exception: pass
                now = pg.evaluate("() => window.ArchiveMusic && ArchiveMusic.state()"); now = now and dict(track=now['track'], playing=now['playing'], time=now['time'])
                R.check(bool(now) and now['track'] == track and now['playing'] == playing, what, now)
            box = "id => { const e = document.querySelector('.sp-panel[data-id=\"' + id + '\"] .cs-theme'), b = e.querySelector('.cs-theme-btn'); return [e.classList.contains('is-playing'), b.getAttribute('aria-label'), b.disabled, b.getClientRects().length > 0]; }"
            for w, h in ((1500, 900), (390, 844)):
                for m in (themed if w == 1500 else themed[:1]):
                    c = context(w, h, init=L.PREF % 'false', has_touch=w < 700); pg = c.new_page(); t = m['theme']
                    pg.add_init_script("window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.apply(this, arguments); };")
                    pg.goto(S.base + IP); L.ready(pg); press(pg, m['id']); pg.wait_for_timeout(500); quiet = not pg.evaluate('window.__plays'); b0 = pg.evaluate(box, m['id'])
                    btn = pg.locator('.sp-panel[data-id="%s"] .cs-theme-btn' % m['id']); btn.scroll_into_view_if_needed(); btn.click()
                    at(pg, t['id'], 'Index Theme, %dpx, music off: a press on %s\u2019s Theme box in its spotlight plays its own track, "%s" (%s)' % (w, m['name'], t['title'], t['id']))
                    b1 = pg.evaluate(box, m['id']); ctx1 = pg.evaluate(ICTX)
                    R.check(quiet and b0 == [False, 'Play theme: ' + t['title'], False, True] and b1[:3] == [True, 'Pause music', False] and ctx1[0] == 'multiversal', 'Index Theme, %dpx: nothing played before the press and the button was shown and named for the track; while it plays the box says so and its button pauses; the page is still Multiversal\u2019s' % w, (quiet, b0, b1, ctx1))
                    if w == 1500 and len(themed) > 1:
                        other = next(x for x in themed if x is not m); press(pg, other['id']); pg.wait_for_timeout(1500); now = pg.evaluate(L.STATE); b2 = pg.evaluate(box, other['id']); ctx2 = pg.evaluate(ICTX)
                        R.check(now['track'] == t['id'] and now['playing'] and b2[0] is False and b2[1] == 'Play theme: ' + other['theme']['title'] and ctx2[1] == backdrop_of(other),
                                'Index Theme: selecting %s while %s\u2019s track plays changes the backdrop and never the track; %s\u2019s own box offers its track' % (other['name'], m['name'], other['name']), (now, b2, ctx2))
                        press(pg, m['id']); pg.wait_for_timeout(300)
                    btn.scroll_into_view_if_needed(); btn.click(); at(pg, t['id'], 'Index Theme, %dpx: a second press pauses it' % w, playing=False)
                    c.close()
            # music on: the index plays Multiversal's theme; a press on a Theme box moves to that track
            m = themed[0]; c = context(1500, 900, init=L.PREF % 'true'); pg = c.new_page(); pg.goto(S.base + IP)
            at(pg, 'multiversal', 'Index, music on: battlefields.html plays Multiversal\u2019s theme'); pg.wait_for_timeout(1200)
            press(pg, m['id']); pg.wait_for_timeout(1200); now = pg.evaluate(L.STATE)
            R.check(now['track'] == 'multiversal' and now['playing'], 'Index, music on: selecting %s changes the backdrop and never the track' % m['name'], now)
            pg.locator('.sp-panel[data-id="%s"] .cs-theme-btn' % m['id']).click(); at(pg, m['theme']['id'], 'Index, music on: a press on its Theme box plays the battlefield\u2019s own track (%s)' % m['theme']['id'])
            c.close()


def main():
    a = C.args(lambda ap: (ap.add_argument('--fonts'), ap.add_argument('--only', default=''), ap.add_argument('--pages', default='sheets,index')))
    want = set(a.only.split(',')) if a.only else set('links nojs layout map files contrast keys cards highlight music tips filters select'.split())
    index_want = want if 'index' in a.pages else set()      # battlefields.html: links nojs layout files contrast keys filters select music
    if 'sheets' not in a.pages: want = set()
    R, root = C.Report('battlefields'), Path(a.root)
    M, problems = SB.build(root)
    R.check(not problems, 'The data builds: %d battlefields in the roster, %d finished' % (len(M['roster']), len(M['sheets'])), problems[:5])
    I = M['sheets']; pages = {m['id']: m['href'] for m in I}; N = len(pages)
    nav = sync_site_bar.read_nav(root)
    made, bad = made_up(root, nav, I) if 'sheets' in a.pages else ([], [])
    if 'sheets' in a.pages: R.check(not bad and len(made) == 4, 'The made-up sheets build from a changed copy of the data (%d sheets: %s)' % (len(made), '; '.join('%s: %s' % (m['name'], what) for what, m, _, _ in made)), bad[:5])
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
                    exp = dict(tabs=nf if nf > 1 else 0, one=nf == 1, thumbs=nf if nf > 1 and w >= PHONE else 0, zoom=mp['ir'] - mp['il'] <= g['cols'] * PANEL + 0.0005, keys=len(m['key']), rowsOn=len(m['obstacles']), found=len(m['found']), foundLinks=sum(1 for r in m['found'] if r['href']),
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
                R.check(not parts, '%dpx: only what each battlefield has (tabs with two floors or more, thumbnails by width, Zoom wherever the map\u2019s box is too narrow for its letters, a key entry a fixed tile, a row and a card an obstacle, "Found here", Stage Rules and chips, the picture and its credit, one Theme box shown, the "What it does" row on a phone)' % w, parts[:4])
                R.check(not under, '%dpx: the last panel clears the music pill and the credit button' % w, under[:6])
                c.close()

        if 'map' in want:
            for w, h in MAP_WIDTHS:
                c = context(w, h, has_touch=w < 700); pg = c.new_page(); small, when, off, zoomed, said, there, n, nm, nd, nh, nz = [], [], [], [], [], [], 0, 0, 0, 0, 0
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
                        # Zoom: there exactly where this floor's letters are not drawn (its box holds less than 23px a column), whatever the window's width
                        has_zoom = pg.is_visible('.bf-zoom'); box = pg.evaluate(MEASURE, False)['map']; narrow = box['ir'] - box['il'] <= f['w'] * PANEL + 0.0005
                        if has_zoom != narrow or (ms and has_zoom == bool(drawn)): there.append((label, fi + 1, 'Zoom shown' if has_zoom else 'no Zoom', round(g['panel'], 2), len(drawn), len(ms)))
                        if has_zoom:
                            nz += 1
                            pg.click('.bf-zoom'); pg.wait_for_timeout(80); z = pg.evaluate(MARKS); lay = pg.evaluate(MEASURE, True); mp = lay['map']
                            sizes = [k['size'] for k in z['marks']]
                            if abs(z['panel'] - PANEL) > 0.5 or (sizes and min(sizes) < LETTER - 0.005) or lay['sw'] > 0 or lay['over'] or lay['scroll']['l'] < lay['mapcol']['l'] or lay['scroll']['r'] > lay['mapcol']['r'] \
                               or (mp['sw'] > mp['cw']) != (f['w'] * PANEL > mp['ir'] - mp['il'] + 0.5) or not pg.is_visible('.bf-zoom'): zoomed.append((label, fi + 1, round(z['panel'], 2), round(min(sizes or [0]), 2), lay['sw'], lay['over'][:2], mp['sw'], mp['cw']))
                            pg.click('.bf-zoom'); pg.wait_for_timeout(60)
                            if abs(pg.evaluate(MARKS)['panel'] - g['panel']) > 0.01: zoomed.append((label, fi + 1, 'a second press does not undo it'))
                R.check(not small and not when and n > 0, '%dpx: on %s the marks are drawn only when a letter is %dpx or more, a panel of %dpx (%d of %d marks drawn)' % (w, plural(n, 'floor'), LETTER, PANEL, nd, nm), (small + when)[:6])
                R.check(not off and (nh > 0 or not nd), '%dpx: every mark that is drawn has its middle on a tile of its own kind (%d in view)' % (w, nh), off[:6])
                if w == MAP_WIDTHS[0][0]: R.check(not said, 'Every floor\u2019s map has a spoken name: its label and its size in panels', said[:4])
                R.check(not there and not zoomed, '%dpx: the Zoom button is there on exactly the floors whose letters are not drawn (%d of %d); it draws each at %dpx a panel with its marks, scrolling sideways inside its box where it is wider; the page does not; a second press undoes it'
                        % (w, nz, n, PANEL), (there + zoomed)[:4])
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
            if tabbed:      # a mid-width window where the letters are not drawn: the Zoom button, and the map with Zoom on
                c = context(1366, 768); pg = c.new_page(); pg.goto(S.base + tabbed['href']); L.ready(pg); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE_PLAYER); pg.evaluate(NO_MARKS)
                if pg.is_visible('.bf-zoom'):
                    pg.evaluate(SHOW_FLOOR); pg.wait_for_timeout(200); A.contrast_pass(pg, R, '%s, 1366px, the Zoom button' % tabbed['name'])
                    pg.click('.bf-zoom'); pg.wait_for_timeout(250); A.contrast_pass(pg, R, '%s, 1366px, Zoom on' % tabbed['name'])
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
                           theme=1 if m['theme'] else 0, more=1, mode=len(m['modes']), pn=2 if m['of'] > 1 else 0, term=pg.evaluate("() => document.querySelectorAll('main .cs-term').length"), fold=0, zoom=1 if pg.is_visible('.bf-zoom') else 0, key=0, badge=0, kind=0, div=0)
                if got != exp: odd.append((label, {k: (got[k], exp[k]) for k in exp if got[k] != exp[k]}))
            R.check(not none and n > 100, 'Keyboard: %d tab stops on %d sheets, every one shown and with a visible focus (a floor tab\u2019s and Zoom\u2019s ring is on its label)' % (n, E), none[:6])
            R.check(not odd, 'Keyboard, 1100px: the stops are previous / next, "About this place", the mode chips, the Theme button, the floor tabs (one stop), every legend row, every "Found here" row that leads somewhere, every chip and every status term (and Zoom where it is shown); a key entry, a badge, a kind and a row with no sheet are not', odd[:4])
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
        if index_want: index_tests(R, S, a, root, M, nav, context, index_want)
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    sys.exit(main())
