"""
test_enemies.py - enemies.html and the enemy sheets in a real browser (2026-12-25, enemies pages rework, parts 1 and 2)

  python test_enemies.py [--root SITE] [--fonts DIR] [--only layout,music] [--pages index|sheets]

Needs Playwright (see tools/roster/README.md). Serves the site with tools/p4/range_server.py. It borrows
test_link_pages.py's helpers and sync_enemies.py's model. Whether the sheets say what the data says is
tools/roster/check_roster.js's job; this is what only a browser can tell. The groups below are the sheets' half; the
index half (index_tests) is listed after them.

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

enemies.html (--pages index). A made-up index is also drawn, by sync_enemies.page() from a changed copy of the model, and
served in place of the real page (nothing is written): two more finished enemies (one with a lettered tile, no battlefield
and no rank; one a Boss on two battlefields), so the filters have something to tell apart while Finished only is on.
links     every link leads somewhere; one card per roster line in release order then A to Z, the finished ones links
nojs      every card shown (the placeholders too), finished cards are links and planned ones are not, the count is the
          finished of all, one line says so, no search, Filters, switch, rail or spotlight; and with JavaScript, before
          the script has run, no placeholder is drawn
layout    15 widths from 2000 to 320px, with Finished only on and off (and the made-up index at four): nothing wider
          than the window, every card whole and as tall as the next, the toolbar one row from 1000px and the Champions
          page's two rows under it, the spotlight's width, the rail or the drawer, the end clear of the music pill;
          card_marks.py for all nine roles with the placeholders shown; 40px targets on phones
files     no failed request or error; the backdrop is Multiversal's, the selected enemy's universe's while it is
          selected; a picture with no credit is never asked for (the made-up index)
contrast  text against the real pixels at 2000, 1100 and 390px: nothing selected, the placeholders, each enemy selected
          (the spotlight top and end), the filters open, pills pressed, no results, the made-up index, no JavaScript;
          then an enemy selected over each of the ten universe backdrops
keys      headings, names, states; the placeholders hold nothing that can be pressed or focused; Tab order with the
          switch on and off; the switch, a card, the drawer and the phone's sheet by keyboard
filters   the page as it opens; with the switch on and off: every pill's count, every pill alone and every pair (the
          cards left, and every other pill's count), on the real page and the made-up one; a pill only planned enemies
          have; the switch's state in the address and in localStorage; search by name, battlefield and mode; chips,
          Clear all, the find box; the address
select    pressing a card never scrolls the page, fires a scroll event or adds a history entry; a placeholder does
          nothing; Ctrl-click and Open sheet
music     off: nothing plays. On: the sheet > enemies.html (Multiversal's theme) > selecting changes the backdrop and
          never the track > Open sheet (the universe's theme)
"""
import copy, json, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parent / 'roster'))
sys.dont_write_bytecode = True
import phase1_common as C, a11y as A, sync_enemies, sync_site_bar
import test_link_pages as L, sheet_tips, card_marks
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
    links: [...document.querySelectorAll('.cs-panel-title')].some(e => e.textContent.trim() === 'Links'), badgeLinks: document.querySelectorAll('a.cs-badge:not(.en-disp)').length };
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


# ---------- enemies.html: the index half (part 2) ----------
TWO_UNDER = 347          # enemies.html shows two cards a row in a window narrower than this (css/entity-index.css; the badge is a role)
IWIDTHS = [(2000, 1100), (1722, 1000), (1560, 900), (1500, 900), (1499, 900), (1280, 900), (1279, 900), (1100, 900), (1000, 900), (999, 900), (640, 900), (390, 844), (347, 700), (346, 700), (320, 568)]
SHOWN = "() => [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => !c.hidden).map(c => c.dataset.id)"
CARD = '.card-cell[data-id="%s"] a'
PANEL = "id => { const p = document.querySelector('.sp-panel[data-id=\"' + id + '\"]'); return !!p && getComputedStyle(p).display !== 'none' && getComputedStyle(document.getElementById('spotlight')).visibility !== 'hidden'; }"
CTX = "() => { const c = ArchiveAmbience.context(location.href); return [c.universe, c.backdrop && c.backdrop.src, !!(c.backdrop && c.backdrop.credit)]; }"
IGROUPS = [('role', False), ('uni', False), ('disp', False), ('mode', False), ('tag', True)]          # (group, a card needs all of the pressed pills)
# every pill as the page has it now, and what is shown
SNAP = """() => ({ shown: [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => !c.hidden).map(c => c.dataset.id),
  drawn: [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => c.getClientRects().length).map(c => c.dataset.id), count: document.getElementById('count').textContent, total: document.getElementById('total').textContent,
  pills: [...document.querySelectorAll('.filter-pill')].map(b => [b.dataset.k, b.dataset.v, b.hidden, b.querySelector('.pill-n').textContent, b.getAttribute('aria-pressed') === 'true']),
  none: !document.getElementById('no-results').hidden, fin: document.getElementById('finished-toggle').getAttribute('aria-pressed') === 'true', all: document.getElementById('roster-layout').hasAttribute('data-all'), search: location.search })"""
CLICKS = "ps => ps.forEach(([k, v]) => [...document.querySelectorAll('.filter-pill')].find(b => b.dataset.k === k && b.dataset.v === v).click())"


def made_index(M, root):
    """A page no roster needs yet, from a changed copy of the model: two more finished enemies beside the real ones, so that the
    filters have something to tell apart with Finished only on. Served, never written. Returns the changed model."""
    first = copy.deepcopy(M['enemies'][0]); line = next(r for r in M['roster'] if r['id'] == first['id'])
    other = next((u for u in ('ace-chemicals', 'brooklyn-rooftops') if (root / 'battlefields' / (u + '.html')).is_file()), None)
    uni = lambda u: next((dict(universe=r['universe'], universe_title=r['universe_title'], universe_color=r['universe_color'], emblem=r['emblem']) for r in M['roster'] if r['universe'] == u), {})
    launch = next((r for r in M['roster'] if r['version'] == 'v1.0.0'), line)
    # no credited picture, no battlefield, no rank, a role and a universe that planned enemies have too; two modes; fewer tags
    a = dict(copy.deepcopy(first), id='test-enemy', name='Test Enemy', href='enemies/test-enemy.html', role='Blaster', rank='', disposition='Hostile', art='images/enemy-images/test-enemy.jpg', shown=False, letters='TE',
             found=[], accent='#7dd3fc', subtitle='A made-up enemy', version=launch['version'], release=launch['release'], **uni('multiversal'))
    a['modes'] = [dict(name=x[0], color=x[1], href='%s#%s' % (sync_enemies.CATECHISM, x[2])) for x in sync_enemies.MODES if x[0] in ('Main Story', 'Arena')]
    a['tags'] = [(c, col, ts[:1]) for c, col, ts in first['tags'] if c not in ('Rank',)][:3]; a['tag_names'] = [t for _, _, ts in a['tags'] for t, _ in ts]
    # a Boss on two battlefields, in another universe
    b = dict(copy.deepcopy(first), id='other-enemy', name='The Other Enemy (Made Up)', href='enemies/other-enemy.html', role='Striker', rank='Boss', disposition='Hostile', subtitle='Another made-up enemy', **uni('marvel'))
    if other: b['found'] = first['found'] + [dict(slug=other, name=other.replace('-', ' ').title(), href='battlefields/%s.html' % other, img='images/battlefields/%s.jpg' % other, spawn='2 tiles', rule=[])]
    b['tags'] = [(c, col, ([('Boss', 'A made-up definition.')] if c == 'Rank' else ts[-1:])) for c, col, ts in first['tags']]; b['tag_names'] = [t for _, _, ts in b['tags'] for t, _ in ts]
    b['modes'] = [x for x in first['modes'] if x['name'] == 'Event Story'] or first['modes'][:1]
    key = lambda x: (sync_enemies.vkey(x['version']), sync_enemies.az(x['name']), x['id'])
    fin = sorted(M['enemies'] + [a, b], key=key)
    keys = ('id', 'name', 'role', 'universe', 'universe_title', 'universe_color', 'emblem', 'rank', 'champion', 'finished', 'version', 'release')
    V = dict(M, enemies=fin, roster=sorted(M['roster'] + [{k: m.get(k, '') for k in keys} for m in (a, b)], key=key))
    V['tag_order'] = M['tag_order']; V['filter'] = sync_enemies.filter_model(V)
    return V


def index_tests(R, S, a, root, M, context, want):
    I, ROS, F, P = M['enemies'], M['roster'], M['filter'], 'enemies.html'
    ids = [m['id'] for m in I]; N, T = len(I), len(ROS); by_id = {m['id']: m for m in I}; first = I[0]
    order = [r['id'] for r in ROS]; planned = [r for r in ROS if r['id'] not in by_id]
    html = (root / P).read_text(encoding='utf-8'); nav = sync_site_bar.read_nav(root)
    V = made_index(M, root); vhtml = sync_enemies.page(V, nav)
    BD = {}

    def cards_of(Mx):
        fin = {m['id']: m for m in Mx['enemies']}; out = []
        for r in Mx['roster']:
            m = fin.get(r['id'])
            v = dict(role=[r['role']], uni=[r['universe']], disp=[m['disposition']] if m else [], mode=[x['name'] for x in m['modes']] if m else [], tag=list(m['tag_names']) if m else [])
            out.append(dict(id=r['id'], ph=m is None, v=v, text=(r['name'] + '\n' + ('|'.join(x['name'] for x in m['found']) if m else '') + '\n' + '|'.join(v['mode'])).lower()))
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
        return [('role', r) for r, _, _, _ in Fx['roles']] + [('uni', u) for u, _, _, _, _ in Fx['universes']] + [('disp', d) for d, _ in Fx['dispositions']] + [('mode', x) for x, _, _ in Fx['modes']] + [('tag', t) for _, _, ts in Fx['cats'] for t, _ in ts]

    def serve(pg, body):
        def answer(r): r.fulfill(content_type='text/html; charset=utf-8', body=body)
        pg.route(re.compile(r'.*/enemies\.html(\?.*)?$'), answer)
    def page(w, h, url=P, body=None, **k):
        c = context(w, h, has_touch=w < 700, **k); pg = c.new_page()
        if body: serve(pg, body)
        pg.goto(S.base + url); L.ready(pg); return c, pg
    press = lambda pg, sid: (pg.click(CARD % sid), pg.wait_for_timeout(120))
    switch = lambda pg: (pg.click('#finished-toggle'), pg.wait_for_timeout(120))
    def open_rail(pg):
        if pg.evaluate("() => !matchMedia('(min-width: 1500px)').matches && !document.getElementById('filter-panel').classList.contains('open')"): pg.click('#filter-toggle'); pg.wait_for_timeout(260)
    unfold = "() => document.querySelectorAll('.fold-head[aria-expanded=\"false\"]').forEach(h => h.click())"
    c, pg = page(800, 600); BD.update(dict(pg.evaluate("() => ARCHIVE_AMBIENCE.universes.filter(u => u.backdrop).map(u => [u.id, u.backdrop])"))); c.close()

    if 'links' in want:
        bad = []; hrefs = re.findall(r'<a [^>]*?href="([^"]+)"', html)
        for h in hrefs:
            if re.match(r'https?:', h): continue
            u, _, frag = h.partition('#')
            if u and not (root / u).is_file(): bad.append(h)
            if frag and (' id="%s"' % frag) not in ((root / u).read_text(encoding='utf-8') if u else html): bad.append(h)
        cards = re.findall(r'<a class="champion-card" href="([^"]+)"', html)
        R.check(not bad and len(hrefs) > 20, 'Index links: all %d links on enemies.html lead somewhere (a mode chip to its mode in The Catechism)' % len(hrefs), bad[:6])
        cells = re.findall(r'<div class="card-cell[^"]*" style="[^"]*" data-id="([^"]*)"', html)
        R.check(cards == [m['href'] for m in I] and cells == order and order == [r['id'] for r in sorted(ROS, key=lambda x: (sync_enemies.vkey(x['version']), sync_enemies.az(x['name']), x['id']))],
                'Index links: %d cards, one per roster line, in release order then A to Z; the %d finished ones link to their sheets' % (T, N), cells[:4])

    if 'nojs' in want:
        on, off = context(1100, 900), context(1100, 900, java_script_enabled=False); x, y = on.new_page(), off.new_page(); x.goto(S.base + P + '?fin=0'); y.goto(S.base + P)
        names = "() => [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => c.getClientRects().length).map(c => c.querySelector('.champion-name').textContent.replace(/\\s+/g, ' ').trim() + ' > ' + (c.querySelector('a') ? c.querySelector('a').getAttribute('href') : 'no link'))"
        yn = y.evaluate(names)
        R.check(x.evaluate(names) == yn and len(yn) == T and sum(1 for n_ in yn if not n_.endswith('no link')) == N,
                'No JavaScript: all %d cards are shown, as with Finished only off; the %d finished ones are links to their sheets and the %d planned ones are not links' % (T, N, T - N), yn[:3])
        R.check(y.is_visible('.noscript-note') and 'JavaScript' in y.inner_text('.noscript-note') and y.inner_text('.count-badge').replace('\u00a0', ' ').strip().startswith('%d / %d' % (N, T)),
                'No JavaScript: the page says so in one line, and the count reads %d / %d (the finished of all)' % (N, T), y.inner_text('.count-badge'))
        R.check(not any(y.is_visible(s) for s in ('#search', '#filter-toggle', '#finished-toggle', '#filter-panel', '#spotlight')), 'No JavaScript: no search box, Filters button, Finished only switch, rail or spotlight is shown')
        with y.expect_navigation(): y.click(CARD % ids[-1])
        R.check(y.url.endswith(by_id[ids[-1]]['href']), 'No JavaScript: a finished card opens its sheet', y.url)
        y.goto(S.base + P + '#' + ids[0]); R.check(not y.is_visible('#spotlight') and y.evaluate('scrollY') == 0, 'No JavaScript: enemies.html#%s shows the page as it is, at the top' % ids[0])
        for w, h, want_cols in ((390, 844, 3), (320, 568, 2)):
            y.set_viewport_size({'width': w, 'height': h}); y.goto(S.base + P)
            g = y.evaluate("() => ({ sw: document.documentElement.scrollWidth - innerWidth, cols: new Set([...document.querySelectorAll('.card-cell')].map(c => Math.round(c.getBoundingClientRect().left))).size })")
            R.check(g['sw'] <= 0 and g['cols'] == want_cols, 'No JavaScript, %dpx: %d cards a row, nothing wider than the window' % (w, want_cols), g)
        y.click('.site-menu summary'); R.check(y.is_visible('.site-menu nav a:last-child') and not y.query_selector('.axa-bd'), 'No JavaScript: the phone menu opens; no backdrop or player')
        on.close(); off.close()
        # with JavaScript, nothing planned is drawn before the script has run: the first paint has only the finished cards
        c = context(1100, 900); pg = c.new_page(); pg.route('**/js/entity-index.js', lambda r: r.abort()); pg.goto(S.base + P)
        g = pg.evaluate("() => [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => c.getClientRects().length).map(c => c.dataset.id)")
        R.check(g == ids, 'While the page loads (its script not yet run): only the finished cards are drawn, so nothing flashes', g[:4]); c.close()

    if 'layout' in want:
        for label, body, Mx in (('', None, M), ('made-up ', vhtml, V)):
            fin_ids = [m['id'] for m in Mx['enemies']]; all_ids = [r['id'] for r in Mx['roster']]
            for w, h in (IWIDTHS if not body else [(2000, 1100), (1100, 900), (390, 844), (320, 568)]):
                for state, url in (('Finished only on', P), ('Finished only off', P + '?fin=0')):
                    c, pg = page(w, h, url, body)
                    g = pg.evaluate("""() => {
                      const W = document.documentElement.clientWidth, vis = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', q = s => document.querySelector(s), box = e => e.getBoundingClientRect();
                      const over = [...document.querySelectorAll('.page-header *, .toolbar *, .roster-main *, .site-bar *, #spotlight *')].filter(vis).filter(e => { const r = box(e); return r.right > W + 0.5 || r.left < -0.5; }).map(e => e.className || e.tagName);
                      const cells = [...document.querySelectorAll('#flat-grid .card-cell')].filter(vis), lefts = [...new Set(cells.map(c => Math.round(box(c).left)))], tops = cells.map(c => Math.round(box(c).top));
                      const clash = cells.filter(c => { const n = box(c.querySelector('.champion-name')), b = box(c.querySelector('.role-badge')), u = box(c.querySelector('.card-uni')), k = box(c), m = c.querySelector('.nm-main');
                        return n.top < b.bottom + 2 || u.right > b.left - 1 || n.left < k.left - 0.5 || n.right > k.right + 0.5 || m.scrollWidth > m.clientWidth + 1 || [...c.querySelectorAll('.nm-main, .nm-sub, .it-src > *')].some(s => vis(s) && (box(s).bottom > k.bottom || box(s).left < k.left || box(s).right > k.right))
                          || [...c.querySelectorAll('.it-map-l, .role-badge, .en-boss')].some(s => vis(s) && s.scrollWidth > s.clientWidth + 1); }).map(c => c.dataset.id);
                      const tall = new Set(cells.map(c => Math.round(box(c).height))).size, tile = cells.filter(c => c.querySelector('.it-tile')).every(c => { const s = box(c.querySelector('.it-tile span')), n = box(c.querySelector('.champion-name')); return s.bottom <= n.top + 1; });
                      const rail = q('#filter-panel'), sp = q('#spotlight'), tb = box(q('#toolbar')), nav = [...document.querySelectorAll('.site-nav a')].filter(vis).map(e => Math.round(box(e).top));
                      const rows = {}; [...q('.toolbar-inner').children].filter(vis).forEach(e => { const y = Math.round((box(e).top + box(e).height / 2) / 4); (rows[y] = rows[y] || []).push(e.id || e.className.split(' ')[0]); });
                      const first = { railTop: Math.round(box(rail).top), spTop: Math.round(box(sp).top), spBottom: Math.round(box(sp).bottom), spW: Math.round(box(sp).width), spVis: vis(sp), railVis: vis(rail) && box(rail).left >= 0, railW: Math.round(box(rail).width),
                                      filtersBtn: vis(q('#filter-toggle')), search: Math.round(box(q('#search')).width), tb: Object.keys(rows).sort((a, b) => a - b).map(k => rows[k].join(' ')), pageH: document.documentElement.scrollHeight,
                                      sw: [Math.round(box(q('#finished-toggle')).height), q('#finished-toggle').textContent.trim(), vis(q('#finished-toggle .lg'))] };
                      window.scrollTo(0, 1e6);
                      const last = Math.max(...cells.map(c => box(c).bottom)), pill = box(q('.axm-pill')), cr = box(q('.axa-credit'));
                      return { sw: document.documentElement.scrollWidth - W, over, ids: cells.map(c => c.dataset.id), cols: lefts.length, minW: Math.min(...cells.map(c => box(c).width)), inOrder: tops.every((t, i) => !i || t >= tops[i - 1]), clash, tall, tile, first, bar: box(q('.site-bar')).height, navRows: new Set(nav).size,
                               room: Math.min(pill.top, cr.top) - last, H: innerHeight, pillTop: Math.round(pill.top), spBottomEnd: Math.round(box(sp).bottom), spTopEnd: Math.round(box(sp).top), tbBottomEnd: Math.round(box(q('#toolbar')).bottom) };
                    }""")
                    f = g['first']; at = '%dpx %sindex, %s' % (w, label, state); shown_ids = fin_ids if state.endswith('on') else all_ids; n = len(shown_ids)
                    R.check(g['sw'] <= 0 and not g['over'], '%s: nothing wider than the window' % at, [g['sw'], g['over'][:4]])
                    R.check(not g['clash'] and g['tile'] and g['tall'] == 1, '%s: on every card the name, "Boss" and the battlefield are whole, inside the card and clear of the role badge; the universe mark is clear of the badge; a tile\u2019s letters are clear of the name; every card is as tall as the next' % at, [g['clash'], g['tile'], g['tall']])
                    R.check(g['ids'] == shown_ids and g['inOrder'], '%s: %d card%s, in release order then A to Z' % (at, n, '' if n == 1 else 's'), g['ids'][:4])
                    if w >= 1000:
                        R.check(g['bar'] <= 60 and g['navRows'] <= 1 and len(f['tb']) == 1 and f['sw'][1] == 'Finished only' and f['sw'][2], '%s: the site bar and the toolbar are one row each; the switch reads "Finished only"' % at, [g['bar'], g['navRows'], f['tb'], f['sw']])
                        R.check(g['minW'] >= 148 and g['cols'] <= 6, '%s: %d card%s a row, %dpx wide (never under 148px, never more than six a row)' % (at, g['cols'], '' if g['cols'] == 1 else 's', g['minW']), g['cols'])
                        R.check(f['spVis'] and f['spW'] == (380 if w >= 1500 else 350 if w >= 1280 else 300) and f['spBottom'] <= g['H'] and g['spBottomEnd'] <= g['pillTop'] and g['spTopEnd'] >= g['tbBottomEnd'],
                                '%s: the spotlight is %dpx wide, inside the window at the top of the page, and under the toolbar and above the music pill at its end' % (at, f['spW']), [f, g['spBottomEnd'], g['pillTop'], g['spTopEnd'], g['tbBottomEnd']])
                    else:
                        cols = min(n, 3 if w >= TWO_UNDER else 2)
                        R.check(g['bar'] <= 60 and f['tb'] == ['finished-toggle count-badge', 'search-wrap filter-toggle'] and f['sw'][0] >= 40 and f['sw'][1] == 'Finished only' and not f['sw'][2],
                                '%s: the toolbar is the Champions page\u2019s two rows (the switch, reading "Finished", and the count; then search and Filters); the switch is 40px tall' % at, [g['bar'], f['tb'], f['sw']])
                        R.check(g['cols'] == cols and not f['spVis'], '%s: %s a row, and no spotlight until a card is pressed' % (at, 'three cards' if cols == 3 else 'two cards' if cols == 2 else 'one card'), g['cols'])
                    R.check((f['railVis'] and not f['filtersBtn'] and f['railW'] == 268) if w >= 1500 else (not f['railVis'] and f['filtersBtn']), '%s: %s' % (at, 'the filter rail, 268px, beside the cards' if w >= 1500 else 'the filters are behind the Filters button'), f)
                    R.check(g['room'] >= 4 and f['search'] >= 110, '%s: the last row clears the music pill and the credit button; the search box is %dpx' % (at, f['search']), [g['room'], f['search']])
                    if (w, h) == (2000, 1100) and not body: R.check(f['pageH'] <= h, '2000 x 1100, %s: the whole page is one screen (%dpx tall)' % (state, f['pageH']), f['pageH'])
                    c.close()
        # the universe mark and the role badge on phone cards, at every width and for every role, with the planned cards shown too
        c, pg = page(999, 800); card_marks.run(R, pg, S.base, P + '?fin=0', sync_enemies.ROLES, 'role', TWO_UNDER); c.close()
        c, pg = page(2000, 700); press(pg, first['id'])
        g = pg.evaluate("() => { const s = document.getElementById('spotlight'); return [s.scrollHeight > s.clientHeight, Math.round(s.getBoundingClientRect().bottom), innerHeight]; }")
        R.check(g[0] and g[1] <= g[2], 'A short window (2000 x 700): a tall spotlight scrolls inside itself and stays in the window', g); c.close()
        for w, h in ((390, 844), (320, 568)):
            c, pg = page(w, h, P + '?fin=0'); t = L.small(pg); press(pg, first['id']); pg.wait_for_timeout(300); t2 = L.small(pg)
            R.check(not t['bad'] and not t2['bad'], '%dpx index: every target is 40px or more, on the page and in the bottom sheet (the switch, Filters, the mode chips, Open sheet)' % w, (t['bad'] + t2['bad'])[:6]); c.close()

    if 'files' in want:
        c = context(1500, 900); pg = c.new_page(); fails, errs, wrong, art, asked = [], [], [], [], []
        hidden = [m['art'] for m in V['enemies'] if not m['shown']]
        pg.on('request', lambda r: any(r.url.endswith('/' + x) for x in hidden) and asked.append(r.url))
        pg.on('response', lambda r: r.status >= 400 and r.url.startswith(S.base) and fails.append((r.status, r.url)))
        pg.on('requestfailed', lambda r: r.url.startswith(S.base) and 'ERR_ABORTED' not in str(r.failure) and fails.append((r.failure, r.url)))
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto(S.base + P, wait_until='load'); L.ready(pg)
        got = pg.evaluate(CTX); R.check(got == ['multiversal', 'images/backdrops/multiversal.webp', True], 'Index backdrop: Multiversal\u2019s, credited, with nothing selected', got)
        switch(pg); pg.wait_for_timeout(200)
        for m in I:
            press(pg, m['id']); got = pg.evaluate(CTX)
            if got != ['multiversal', BD[m['universe']], True]: wrong.append((m['id'], got))
            pg.wait_for_timeout(250)
            art += [(m['id'], x) for x in pg.evaluate("() => [...document.querySelectorAll('.sp-panel img, #flat-grid img')].filter(i => i.getClientRects().length && (!i.complete || !i.naturalWidth)).map(i => i.getAttribute('src'))")]
        press(pg, first['id']) if pg.get_attribute(CARD % first['id'], 'aria-pressed') != 'true' else None; pg.wait_for_timeout(900)
        shown = pg.evaluate("u => getComputedStyle(document.querySelector('.axa-bd')).display !== 'none' && [...document.querySelectorAll('.axa-bd *')].some(e => (e.src || getComputedStyle(e).backgroundImage).indexOf(u) >= 0)", BD[first['universe']])
        R.check(not wrong and shown, 'Index backdrop: a selected enemy shows its universe\u2019s, credited (%s: %s), and the page\u2019s universe stays Multiversal' % (first['name'], first['universe_title']), wrong[:4] or shown)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(150); R.check(pg.evaluate(CTX)[1] == 'images/backdrops/multiversal.webp', 'Index backdrop: back to Multiversal\u2019s when the selection is cleared')
        R.check(not fails, 'Index files: no request to the site fails, with every card shown and every finished enemy selected', fails[:6]); R.check(not errs, 'Index files: no page or console errors', errs[:4]); R.check(not art, 'Index files: every picture loads', art[:4]); c.close()
        c, pg = page(1500, 900, P + '?fin=0', vhtml); asked2 = []
        pg.on('request', lambda r: any(r.url.endswith('/' + x) for x in hidden) and asked2.append(r.url)); press(pg, 'test-enemy'); pg.wait_for_timeout(400)
        tile = pg.evaluate("() => [!!document.querySelector('.card-cell[data-id=\"test-enemy\"] .it-tile'), !!document.querySelector('.sp-panel[data-id=\"test-enemy\"] .sp-art.it-tile'), document.querySelector('.sp-panel[data-id=\"test-enemy\"] .sp-credit').textContent.trim()]")
        R.check(not asked and not asked2 and tile == [True, True, 'No picture yet'], 'Made-up index: a picture with no credit is never asked for; the card and the spotlight draw a lettered tile, and the credit reads "No picture yet"', [asked, asked2, tile]); c.close()

    if 'contrast' in want:
        for w, h in ((2000, 1100), (1100, 900), (390, 844)):
            c, pg = page(w, h); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE_PLAYER); A.contrast_pass(pg, R, 'Index, %dpx, nothing selected, Finished only on' % w)
            switch(pg); pg.wait_for_timeout(300); A.contrast_pass(pg, R, 'Index, %dpx, Finished only off: the placeholder cards' % w)
            pg.evaluate("() => window.scrollTo(0, 1e6)"); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, Finished only off: the end of the page' % w); pg.evaluate("() => window.scrollTo(0, 0)")
            for m in I:
                press(pg, m['id']); pg.wait_for_timeout(700 if w >= 1000 else 420); A.contrast_pass(pg, R, 'Index, %dpx, %s selected (the %s backdrop)' % (w, m['name'], m['universe']))
                if w < 1000:
                    pg.evaluate("() => { const s = document.getElementById('spotlight'); s.scrollTop = s.scrollHeight; }"); pg.wait_for_timeout(80); A.contrast_pass(pg, R, 'Index, %dpx, %s: the end of the bottom sheet' % (w, m['name']))
                else:
                    pg.evaluate("() => { const s = document.getElementById('spotlight'); s.scrollTop = s.scrollHeight; }"); pg.wait_for_timeout(80); A.contrast_pass(pg, R, 'Index, %dpx, %s: the end of the spotlight' % (w, m['name']))
                pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            open_rail(pg); pg.evaluate(unfold); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, the filters%s, every group open' % (w, '' if w >= 1500 else ' drawer'))
            pg.click('.filter-pill[data-k="role"][data-v="%s"]' % planned[0]['role']); pg.click('.filter-pill[data-k="uni"][data-v="%s"]' % first['universe']); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, two pills pressed (dimmed pills included)' % w)
            if w < 1500: pg.keyboard.press('Escape')
            pg.wait_for_timeout(300)                                               # at every width: the pass before this one has only just put the page's colours back
            A.contrast_pass(pg, R, 'Index, %dpx, filtered: the chips and the cards left' % w)
            pg.fill('#search', 'zzzz'); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, no results' % w); c.close()
            c, pg = page(w, h, P + '?fin=0', vhtml); pg.wait_for_timeout(700); pg.add_style_tag(content=HIDE_PLAYER); A.contrast_pass(pg, R, 'Made-up index, %dpx: a lettered tile, a Boss, two battlefields' % w)
            press(pg, 'test-enemy'); pg.wait_for_timeout(600); A.contrast_pass(pg, R, 'Made-up index, %dpx: an enemy with a lettered tile selected' % w); c.close()
        c = context(1100, 900, java_script_enabled=False); pg = c.new_page(); pg.goto(S.base + P); A.contrast_pass(pg, R, 'Index without JavaScript, 1100px (every card, the placeholders too)'); c.close()
        # any universe can be an enemy's: the first finished enemy selected over each universe backdrop there is
        unis = list(BD); R.check(len(unis) >= 10, 'Index: ten universes have a backdrop an enemy could take', unis)
        was = 'data-id="%s" data-name="%s" data-on="%s" data-backdrop="%s"' % (first['id'], first['name'], '|'.join(x['name'] for x in first['found']), first['universe'])
        R.check(html.count(was) == 1, 'Index: the first finished card carries its universe as data-backdrop', was)
        for w, h in ((2000, 1100), (390, 844)):
            for u in unis:
                c, pg = page(w, h, P, html.replace(was, was.replace('data-backdrop="%s"' % first['universe'], 'data-backdrop="%s"' % u)))
                pg.add_style_tag(content=HIDE_PLAYER); press(pg, first['id']); pg.wait_for_timeout(900)
                got = pg.evaluate(CTX)
                if got[:2] != ['multiversal', BD[u]]: R.check(False, 'Index, %dpx: %s selected should show the %s backdrop' % (w, first['name'], u), got)
                A.contrast_pass(pg, R, 'Index, %dpx, %s selected over the %s backdrop' % (w, first['name'], u)); c.close()

    if 'keys' in want:
        c, pg = page(2000, 1100)
        hs = pg.evaluate("() => [...document.querySelectorAll('h1,h2,h3,h4')].filter(h => h.getClientRects().length).map(h => h.tagName + ' ' + h.textContent.trim())")
        R.check([x for x in hs if x.startswith('H1')] == ['H1 Enemies'] and 'H2 Filters' in hs and 'H2 All enemies, in release order' in hs and 'H2 ' + first['name'] in hs and ('H3 Appears on' in hs) == bool(first['found']) and 'H3 Fought in' in hs and 'H3 Stats' in hs and ('H3 Tags' in hs) == bool(first['tag_names']),
                'Index headings: one h1; Filters, the grid and the enemy in the spotlight are h2, its sections h3', hs)
        switch(pg)
        st = pg.evaluate("""() => { const bad = [], un = [];
          document.querySelectorAll('.filter-pill, a.champion-card, #finished-toggle').forEach(e => { if (!e.hasAttribute('aria-pressed')) bad.push(e.className); });
          document.querySelectorAll('.fold-head, #filter-toggle').forEach(e => { if (!e.hasAttribute('aria-expanded')) bad.push(e.className); });
          document.querySelectorAll('a[href], button, input').forEach(e => { const n = (e.getAttribute('aria-label') || e.textContent || '').trim(); if (!n || n.length > 100) un.push(e.id || e.className); });
          const ph = [...document.querySelectorAll('.card-cell.is-ph')];
          return { bad, un, n: document.querySelectorAll('.filter-pill, a.champion-card, .fold-head').length, roles: [...document.querySelectorAll('a.champion-card')].every(a => a.getAttribute('role') === 'button'),
            ph: ph.length, phBad: ph.filter(c => c.querySelector('a, button, input, [tabindex], [role], [href], [aria-pressed]') || getComputedStyle(c.querySelector('.champion-card')).cursor !== 'default').map(c => c.dataset.id),
            phSays: ph.every(c => /, sheet not built yet$/.test(c.querySelector('.champion-name').textContent)) }; }""")
        R.check(not st['bad'] and st['roles'] and st['n'] > 25, 'Index: every pill, fold, finished card and the switch says its state (%d of them); a finished card is a button' % st['n'], st['bad'][:5]); R.check(not st['un'], 'Index: every link, button and input has a name, none over 100 characters', st['un'][:5])
        R.check(st['ph'] == T - N and not st['phBad'] and st['phSays'], 'Placeholders: the %d planned cards hold no link, button, role or Tab stop, show the ordinary pointer, and say "sheet not built yet" to a screen reader' % st['ph'], st['phBad'][:5])
        pg.goto(S.base + P); L.ready(pg)
        pg.keyboard.press('Tab'); R.check(pg.evaluate("() => document.activeElement.className") == 'skip-link', 'Index keyboard: the first Tab shows the skip link')
        pg.keyboard.press('Enter'); pg.wait_for_timeout(80); R.check(pg.evaluate("() => document.activeElement.id") == 'main', 'Index keyboard: it jumps to the cards')
        for state, url, cards_n in (('on', P, N), ('off', P + '?fin=0', N)):
            pg.goto(S.base + url); L.ready(pg); order_, none, inph = [], [], []
            for _ in range(140):
                pg.keyboard.press('Tab')
                r = pg.evaluate("() => { const e = document.activeElement, s = getComputedStyle(e); if (e === document.body) return null; const zone = e.closest('.site-bar') ? 'bar' : e.closest('.page-header') ? 'header' : e.closest('.toolbar') ? 'toolbar' : e.closest('#filter-panel') ? 'rail' : e.closest('#flat-grid') ? 'cards' : e.closest('#spotlight') ? 'spotlight' : e.closest('[class^=axm], [class^=axa]') ? 'shell' : 'other'; return [zone, (e.id || e.className) + ' ' + e.textContent.trim().slice(0, 20), s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 || s.boxShadow !== 'none', !!e.closest('.is-ph')]; }")
                if not r: break
                order_.append(r[0])
                if not r[2] and r[0] != 'shell': none.append(r[1])
                if r[3]: inph.append(r[1])
            zones = [z for i, z in enumerate(order_) if (not i or order_[i - 1] != z) and z not in ('shell', 'other')]
            R.check(zones[:6] == ['bar', 'header', 'toolbar', 'rail', 'cards', 'spotlight'] and order_.count('cards') == cards_n and order_.count('toolbar') == 2 and not inph,
                    'Index keyboard, Finished only %s: Tab goes bar, breadcrumb, search and the switch, filters, the %d finished card%s, then the spotlight; no placeholder is ever a stop' % (state, cards_n, '' if cards_n == 1 else 's'), [zones, order_.count('cards'), order_.count('toolbar'), inph[:3]])
            R.check(not none and len(order_) > 25, 'Index keyboard, Finished only %s: %d tab stops, every one with a visible focus' % (state, len(order_)), none[:6])
        pg.goto(S.base + P); L.ready(pg)
        for key in ('Enter', 'Space'):
            pg.focus('#finished-toggle'); was_ = pg.evaluate(SNAP); pg.keyboard.press(key); pg.wait_for_timeout(120); now = pg.evaluate(SNAP)
            R.check(now['fin'] != was_['fin'] and pg.evaluate("() => document.activeElement.id") == 'finished-toggle' and len(now['shown']) == (N if now['fin'] else T), 'Index keyboard: %s on the switch turns it %s, and focus stays on it' % (key, 'on' if now['fin'] else 'off'), now['shown'][:3])
        k = ids[len(ids) // 2]
        for key in ('Enter', 'Space'):
            pg.focus(CARD % k); pg.keyboard.press(key); pg.wait_for_timeout(120)
            ok = pg.evaluate(PANEL, k) and pg.get_attribute(CARD % k, 'aria-pressed') == 'true' and pg.evaluate("() => document.activeElement.closest('.card-cell').dataset.id") == k
            pg.keyboard.press('Escape'); pg.wait_for_timeout(120)
            R.check(ok and pg.get_attribute(CARD % k, 'aria-pressed') == 'false' and pg.evaluate("() => document.activeElement.closest('.card-cell').dataset.id") == k and not pg.evaluate("() => !!document.querySelector(':target')"),
                    'Index keyboard: %s on a card selects it and focus stays on the card; Esc clears it, focus still on the card' % key)
        c.close()
        # the drawer (1100px) and the phone's sheet (390px): modal, Tab stays inside, Esc closes, focus goes back
        c, pg = page(1100, 900, P + '?fin=0'); pg.focus('#filter-toggle'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
        g = pg.evaluate("() => { const r = document.getElementById('filter-panel'); return [r.getAttribute('role'), r.getAttribute('aria-modal'), r.contains(document.activeElement), document.getElementById('main').inert, document.querySelector('.toolbar').inert, !document.getElementById('scrim').hidden]; }")
        R.check(g == ['dialog', 'true', True, True, True, True], '1100px: Filters opens the rail as a modal drawer; focus moves into it and the page behind is inert', g)
        inside = True
        for _ in range(45):
            pg.keyboard.press('Tab'); inside = inside and pg.evaluate("() => document.getElementById('filter-panel').contains(document.activeElement)")
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        R.check(inside and pg.evaluate("() => document.activeElement.id === 'filter-toggle' && document.getElementById('filter-panel').hidden && !document.getElementById('main').inert"), '1100px: Tab stays in the drawer; Esc closes it and focus goes back to Filters')
        c.close()
        c, pg = page(390, 844, P + '?fin=0'); pg.focus(CARD % first['id']); pg.keyboard.press('Enter'); pg.wait_for_timeout(350)
        g = pg.evaluate("() => { const s = document.getElementById('spotlight'); return [s.getAttribute('role'), s.getAttribute('aria-modal'), s.contains(document.activeElement), document.getElementById('main').inert, s.getAttribute('aria-label'), Math.round(s.getBoundingClientRect().bottom) <= innerHeight, s.getBoundingClientRect().height <= innerHeight * 0.89]; }")
        R.check(g == ['dialog', 'true', True, True, 'Enemy spotlight: ' + first['name'], True, True], '390px: a card opens the spotlight as a modal sheet from the bottom, named for the enemy, no taller than 88% of the screen; focus moves into it', g)
        inside = True
        for _ in range(14):
            pg.keyboard.press('Tab'); inside = inside and pg.evaluate("() => document.getElementById('spotlight').contains(document.activeElement)")
        pg.keyboard.press('Escape'); pg.wait_for_timeout(350)
        R.check(inside and pg.evaluate("id => document.activeElement.closest('.card-cell') && document.activeElement.closest('.card-cell').dataset.id === id && !document.getElementById('main').inert && getComputedStyle(document.getElementById('spotlight')).visibility === 'hidden'", first['id']),
                '390px: Tab stays in the sheet; Esc closes it and focus goes back to the card')
        pg.tap('.card-cell.is-ph .champion-card'); pg.wait_for_timeout(250)
        R.check(pg.evaluate("() => !location.hash && getComputedStyle(document.getElementById('spotlight')).visibility === 'hidden' && !document.querySelector('.is-pin')"), '390px: a tap on a placeholder card opens nothing')
        c.close()

    if 'filters' in want:
        for label, body, Mx in (('', None, M), ('Made-up index: ', vhtml, V)):
            cards = cards_of(Mx); P_ = pills_of(Mx); fin_n = len(Mx['enemies']); all_ids = [c_['id'] for c_ in cards]; fin_ids = [c_['id'] for c_ in cards if not c_['ph']]
            c, pg = page(2000, 1100, P, body); pg.evaluate(unfold)
            g = pg.evaluate(SNAP)
            want_p = [[k, v, not there(cards, True, k, v), str(leaves(cards, {}, True, k, v)), False] for k, v in P_]
            R.check(g['pills'] == want_p and g['fin'] and not g['all'] and g['shown'] == fin_ids == g['drawn'] and g['count'] == str(fin_n) and g['total'] == str(len(cards)),
                    '%sas it opens: Finished only is on, the %d finished card%s shown, the count %d / %d; %d pills in the model\u2019s order, each with the finished enemies it leaves, and the %d that only planned enemies have are not shown'
                    % (label, fin_n, '' if fin_n == 1 else 's', fin_n, len(cards), len(P_), sum(1 for x in want_p if x[2])), [x for x, y in zip(g['pills'], want_p) if x != y][:3] or g)
            if not body:
                groups = pg.evaluate("() => [...document.querySelectorAll('.filter-sec')].map(s => [s.dataset.sec, s.dataset.match, s.querySelector('.fold-label').textContent])")
                R.check(groups == [['role', 'any', 'Roles'], ['uni', 'any', 'Universes'], ['disp', 'any', 'Disposition'], ['mode', 'any', 'Fought in'], ['tag', 'all', 'Mechanic tags']], 'Filters: the five groups, in order: Roles, Universes, Disposition, Fought in (any of the pressed), Mechanic tags (all of them)', groups)
            for fin in (True, False):
                if not fin: pg.click('#finished-toggle'); pg.wait_for_timeout(100)
                word = 'on' if fin else 'off'; g = pg.evaluate(SNAP)
                seen = [(k, v) for k, v in P_ if there(cards, fin, k, v)]
                want_p = [[k, v, (k, v) not in seen, str(leaves(cards, {}, fin, k, v)), False] for k, v in P_]
                R.check(g['pills'] == want_p and g['shown'] == left(cards, {}, fin) == g['drawn'] and g['fin'] == fin and g['all'] == (not fin) and g['count'] == str(len(g['shown'])),
                        '%sFinished only %s: %d cards, %d pills shown, each with the cards it would leave (a planned enemy counts for its role and its universe, and for nothing else)' % (label, word, len(g['shown']), len(seen)), [x for x, y in zip(g['pills'], want_p) if x != y][:3] or g['shown'][:4])
                bad = []
                for k, v in seen:                           # every pill alone
                    pg.evaluate(CLICKS, [[k, v]]); g = pg.evaluate(SNAP); st = {k: {v}}
                    wl = left(cards, st, fin); wp = [[k2, v2, (k2, v2) not in seen, '' if (k2, v2) == (k, v) else str(leaves(cards, st, fin, k2, v2)), (k2, v2) == (k, v)] for k2, v2 in P_]
                    if g['shown'] != wl or g['drawn'] != wl or g['count'] != str(len(wl)) or g['pills'] != wp or g['none'] != (not wl): bad.append((k, v, g['shown'][:4], wl[:4]))
                    pg.evaluate(CLICKS, [[k, v]])
                R.check(not bad and pg.evaluate(SNAP)['shown'] == left(cards, {}, fin), '%sFinished only %s: every pill pressed alone leaves exactly the cards its count said (%d pills), in order, and every other pill then says what it would leave; pressed again, all are back' % (label, word, len(seen)), bad[:3])
                bad, n = [], 0
                for i, (k, v) in enumerate(seen):           # every pair
                    for k2, v2 in seen[i + 1:]:
                        n += 1; pg.evaluate(CLICKS, [[k, v], [k2, v2]]); g = pg.evaluate(SNAP); st = {}; st.setdefault(k, set()).add(v); st.setdefault(k2, set()).add(v2)
                        wl = left(cards, st, fin); on_ = {(k, v), (k2, v2)}
                        wp = [[a_, b_, (a_, b_) not in seen, '' if (a_, b_) in on_ else str(leaves(cards, st, fin, a_, b_)), (a_, b_) in on_] for a_, b_ in P_]
                        if g['shown'] != wl or g['drawn'] != wl or g['count'] != str(len(wl)) or g['pills'] != wp: bad.append((k, v, k2, v2, g['shown'][:4], wl[:4]))
                        pg.evaluate(CLICKS, [[k2, v2], [k, v]])
                R.check(not bad, '%sFinished only %s: all %d pairs of pills leave the cards the model says (any of a group\u2019s pressed pills, all of the pressed tags), and every pill\u2019s count is right with both pressed' % (label, word, n), bad[:3])
            # a pill only planned enemies have, pressed, then the switch on: it stays, pressed, and nothing matches
            only_ph = next(((k, v) for k, v in P_ if not there(cards, True, k, v)), None)
            if only_ph:
                pg.evaluate(CLICKS, [list(only_ph)]); pg.click('#finished-toggle'); pg.wait_for_timeout(100); g = pg.evaluate(SNAP)
                mine = next(x for x in g['pills'] if (x[0], x[1]) == only_ph)
                R.check(g['fin'] and not g['shown'] and g['none'] and mine[2] is False and mine[4] and pg.is_visible('#no-results') and 'fin=' not in g['search'] and (only_ph[0] + '=') in g['search'],
                        '%sa pill only planned enemies have (%s), pressed, then Finished only on: the pill stays, pressed; no card matches and the page says so' % (label, only_ph[1]), g)
                pg.click('#clear-everything'); g = pg.evaluate(SNAP); R.check(g['shown'] == left(cards, {}, True) and next(x for x in g['pills'] if (x[0], x[1]) == only_ph)[2], '%s"Clear search and filters" brings the finished cards back, the switch still on, and that pill is gone again' % label, g['shown'][:3])
            c.close()
        cards = cards_of(M); P_ = pills_of(M)
        # the switch: on at first, kept in the address and in localStorage, as the Champions page keeps its own
        c, pg = page(2000, 1100); ls = "() => localStorage.getItem('cue-enemies')"
        g0 = pg.evaluate(SNAP); h0 = pg.evaluate('history.length'); btn = "() => { const b = document.getElementById('finished-toggle'); return [b.getAttribute('aria-pressed'), b.classList.contains('on'), b.title, b.textContent.trim()]; }"
        R.check(g0['fin'] and pg.evaluate(btn) == ['true', True, 'Show only enemies whose sheets are finished', 'Finished only'] and pg.evaluate(ls) is None and not g0['search'], 'The switch: "Finished only", on as the page opens, with nothing in the address and nothing stored', pg.evaluate(btn))
        switch(pg); g = pg.evaluate(SNAP)
        R.check(not g['fin'] and pg.evaluate(btn)[:2] == ['false', False] and g['search'] == '?fin=0' and json.loads(pg.evaluate(ls)) == {'fin': False} and g['shown'] == order and g['count'] == str(T) and pg.evaluate('history.length') == h0,
                'The switch, off: all %d cards, the count %d / %d, ?fin=0 in the address (no new history entry) and the choice stored' % (T, T, T), [g['search'], pg.evaluate(ls)])
        pg.goto(S.base + P); L.ready(pg); g = pg.evaluate(SNAP); R.check(not g['fin'] and g['shown'] == order and g['search'] == '', 'The switch: the page opened again with no address remembers it was off', g['shown'][:3])
        pg.goto(S.base + P + '?fin=1'); L.ready(pg); g = pg.evaluate(SNAP); R.check(g['fin'] and g['shown'] == ids, 'The switch: the address wins over what was stored (?fin=1 opens with it on)', g['shown'][:3])
        switch(pg); switch(pg); g = pg.evaluate(SNAP); R.check(g['fin'] and g['search'] == '' and json.loads(pg.evaluate(ls)) == {'fin': True} and g['shown'] == ids, 'The switch, on again: the address loses fin, the choice is stored, the finished cards are left')
        pg.goto(S.base + P + '?fin=0'); L.ready(pg); g = pg.evaluate(SNAP); R.check(not g['fin'] and g['shown'] == order, 'The switch: ?fin=0 opens with it off though "on" was stored', g['shown'][:3])
        # a selected enemy stays selected when the switch moves, and the first finished enemy is the one in the spotlight with nothing pressed
        g = pg.evaluate("() => [...document.querySelectorAll('.sp-panel')].filter(p => getComputedStyle(p).display !== 'none').map(p => p.dataset.id)")
        R.check(g == [ids[0]] and pg.evaluate("() => document.querySelector('.is-spot') && document.querySelector('.is-spot').dataset.id") == ids[0], 'Finished only off, nothing pressed: the spotlight shows the first finished enemy, not a planned one', g)
        press(pg, ids[0]); switch(pg); R.check(pg.evaluate(PANEL, ids[0]) and pg.get_attribute(CARD % ids[0], 'aria-pressed') == 'true', 'A selected enemy stays selected when the switch is turned'); pg.keyboard.press('Escape')
        # only planned cards left: the spotlight says so
        ph_role = next(r['role'] for r in planned if not any(m['role'] == r['role'] for m in I))
        pg.goto(S.base + P + '?fin=0&role=' + ph_role); L.ready(pg); g = pg.evaluate(SNAP)
        R.check(g['shown'] == left(cards, {'role': {ph_role}}, False) and g['shown'] and pg.inner_text('#spotlight .sp-none') == 'No finished enemy matches.' and pg.is_visible('#spotlight .sp-none') and not g['none'],
                'Only planned enemies left (%s): their cards are shown and the spotlight says "No finished enemy matches."' % ph_role, g['shown'][:3])
        # search: by name, battlefield and mode
        pg.goto(S.base + P); L.ready(pg); bad = []
        qs = [(first['name'][:5], 'name'), (first['name'].upper(), 'name'), (planned[0]['name'], 'name'), (planned[0]['name'][:3].lower(), 'name')] + ([(first['found'][0]['name'], 'battlefield'), (first['found'][0]['name'][-5:].upper(), 'battlefield')] if first['found'] else []) \
           + [(x['name'], 'mode') for x in first['modes']] + [(first['modes'][0]['name'][:4].lower(), 'mode'), ('zzzz', 'nothing'), ('  ' + first['name'] + ' ', 'name')]
        for fin in (True, False):
            if not fin: switch(pg)
            for q, by in qs:
                pg.fill('#search', q); pg.wait_for_timeout(40); g = pg.evaluate(SNAP); wl = left(cards, {}, fin, q.lower().strip())
                wp = [str(leaves(cards, {}, fin, k, v, q.lower().strip())) for k, v in P_]
                if g['shown'] != wl or [x[3] for x in g['pills']] != wp or g['none'] != (not wl) or ('q=' in g['search']) != bool(q.strip()): bad.append((fin, q, g['shown'][:3], wl[:3]))
            pg.fill('#search', '')
        R.check(not bad and left(cards, {}, True, first['name'].lower()) == [first['id']] and left(cards, {}, False, planned[0]['name'].lower())[:1] == [planned[0]['id']],
                'Search: %d searches by name, battlefield and mode, with the switch on and off, each leave the cards the model says, in any case, and the pills count what is left; a planned enemy is found by its name only with the switch off' % (2 * len(qs)), bad[:3])
        pg.fill('#search', 'zzzz'); pg.wait_for_timeout(60); R.check(pg.is_visible('#no-results') and pg.inner_text('#no-results strong') == 'No enemies match', 'Search: nothing found says "No enemies match", with a button that clears')
        pg.click('#clear-everything'); R.check(pg.evaluate(SNAP)['shown'] == order and pg.input_value('#search') == '', 'Search: "Clear search and filters" brings every card back')
        # chips, Clear all, the find box
        pg.evaluate(unfold); pg.evaluate(CLICKS, [['role', first['role']], ['uni', first['universe']]])
        chips = pg.evaluate("() => [...document.querySelectorAll('#active-chips .chip')].map(c => c.textContent.replace('\\u00d7', '').trim())")
        R.check(chips == [first['role'], first['universe_title']] and pg.inner_text('#filter-count') == '2', 'Filters: each pressed pill is a chip over the cards, and Filters counts them', chips)
        pg.click('#active-chips .chip'); R.check(len(pg.evaluate("() => [...document.querySelectorAll('#active-chips .chip')]")) == 1, 'Filters: a chip removes its filter'); pg.click('#clear-filters'); R.check(pg.evaluate(SNAP)['shown'] == order, 'Filters: Clear all clears them')
        tag = first['tag_names'][-1]; pg.fill('#filter-find', tag[:5]); pg.wait_for_timeout(60)
        vis = pg.evaluate("() => [...document.querySelectorAll('.filter-pill')].filter(b => b.getClientRects().length).map(b => b.querySelector('.pill-label').textContent)")
        R.check(vis and all(tag[:5].lower() in x.lower() for x in vis), 'Filters: the find box narrows the pills (and opens the folded categories)', vis)
        pg.fill('#filter-find', 'zzzz'); R.check(pg.is_visible('#filter-find-none'), 'Filters: the find box says when nothing matches'); pg.fill('#filter-find', '')
        switch(pg); pg.fill('#filter-find', ph_role[:4]); pg.wait_for_timeout(60)
        R.check(pg.is_visible('#filter-find-none') and not pg.evaluate("() => [...document.querySelectorAll('.filter-pill')].some(b => b.getClientRects().length)"), 'Filters: with Finished only on, the find box does not bring back a pill only planned enemies have (%s)' % ph_role); pg.fill('#filter-find', '')
        c.close()
        # the address: opened with filters, a search and a selection
        tag2 = first['tag_names'][0]; mode = first['modes'][0]['name']
        url = P + '?q=' + first['name'][:3] + '&role=' + first['role'] + '&uni=' + first['universe'] + '&disp=' + first['disposition'].replace(' ', '+') + '&mode=' + mode.replace(' ', '+') + '&tag=' + tag2.replace(' ', '+') + '&role=Nonsense&fin=0#' + first['id']
        c, pg = page(2000, 1100, url); g = pg.evaluate(SNAP)
        on_ = sorted((x[0], x[1]) for x in g['pills'] if x[4])
        R.check(g['shown'] == [first['id']] and on_ == sorted([('role', first['role']), ('uni', first['universe']), ('disp', first['disposition']), ('mode', mode), ('tag', tag2)]) and not g['fin'] and pg.evaluate(PANEL, first['id']) and pg.input_value('#search') == first['name'][:3] and pg.evaluate('scrollY') == 0,
                'The address: ?q, role, uni, disp, mode, tag, fin=0 and #%s open the page filtered, searched, with the switch off and the enemy selected; a value no pill has is passed over' % first['id'], [g['shown'], on_])
        pg.evaluate(CLICKS, [['tag', tag2]]); s1 = pg.evaluate('location.search + location.hash')
        R.check('tag=' not in s1 and 'role=' + first['role'] in s1 and s1.endswith('#' + first['id']) and 'Nonsense' not in s1, 'The address follows the filters (replaceState) and keeps the selection', s1)
        pg.goto(S.base + P + '?fin=0#' + planned[0]['id']); L.ready(pg)
        R.check(pg.evaluate("() => !document.querySelector('.is-pin') && [...document.querySelectorAll('.sp-panel')].filter(p => getComputedStyle(p).display !== 'none').length === 1") and pg.evaluate('scrollY') == 0, 'The address: #<a planned enemy> selects nothing (it has no spotlight), and the page stays at the top')
        c.close()

    if 'select' in want:
        for w, h in ((2000, 500), (1500, 500), (1100, 500), (390, 500)):
            c, pg = page(w, h, P + '?fin=0'); k = ids[-1]
            pg.evaluate("id => document.querySelector('.card-cell[data-id=\"' + id + '\"]').scrollIntoView({ block: 'center' })", k); pg.wait_for_timeout(250)
            pg.mouse.move(1, 1); pg.evaluate("() => { window.__sc = 0; addEventListener('scroll', () => window.__sc++, true); }")
            y0 = pg.evaluate('scrollY'); h0 = pg.evaluate('history.length')
            pg.evaluate("id => document.querySelector('.card-cell[data-id=\"' + id + '\"] a').click()", k); pg.wait_for_timeout(350); mid = pg.evaluate("() => [scrollY, location.hash, window.__sc]")
            ok = pg.evaluate(PANEL, k)
            if w < 1000: pg.keyboard.press('Escape')
            else: pg.evaluate("id => document.querySelector('.card-cell[data-id=\"' + id + '\"] a').click()", k)
            pg.wait_for_timeout(350); end = pg.evaluate("() => [scrollY, location.hash, window.__sc]")
            R.check(y0 > 0 and ok and mid[0] == y0 and mid[1] == '#' + k and end[0] == y0 and end[1] == '' and end[2] == 0 and pg.evaluate('history.length') == h0,
                    '%dpx: pressing a card (the page scrolled %dpx down) shows its spotlight without moving the page, firing a scroll event or adding a history entry; clearing it does not either' % (w, y0), [y0, mid, end])
            # a placeholder: a press does nothing at all
            ph = planned[0]['id']; pg.evaluate("id => document.querySelector('.card-cell[data-id=\"' + id + '\"] .champion-card').click()", ph); pg.wait_for_timeout(150)
            R.check(pg.evaluate("() => [scrollY, location.hash, !!document.querySelector('.is-pin'), window.__sc]") == [y0, '', False, 0], '%dpx: pressing a placeholder card selects nothing and moves nothing' % w); c.close()
        c, pg = page(2000, 1100); press(pg, ids[0]); press(pg, ids[0])
        R.check(not pg.evaluate("() => !!document.querySelector(':target')") and pg.get_attribute(CARD % ids[0], 'aria-pressed') == 'false', 'A second press on the selected card clears it')
        with c.expect_page() as np: pg.click(CARD % ids[0], modifiers=['Control'])
        R.check(np.value.url.endswith(by_id[ids[0]]['href']), 'Ctrl-click on a card opens its sheet in a new tab', np.value.url)
        press(pg, ids[0])
        with pg.expect_navigation(): pg.click('.sp-panel[data-id="%s"] .sp-open' % ids[0])
        R.check(pg.url.endswith(by_id[ids[0]]['href']), '"Open sheet" in the spotlight opens the sheet', pg.url); c.close()

    if 'music' in want:
        c = context(1500, 900, init=L.PREF % 'false'); pg = c.new_page()
        pg.add_init_script("window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.apply(this, arguments); };")
        pg.goto(S.base + P); L.ready(pg); press(pg, first['id']); pg.click('#finished-toggle'); pg.click('.filter-pill[data-k="role"][data-v="%s"]' % first['role']); pg.fill('#search', first['name'][:3]); pg.keyboard.press('Escape'); pg.wait_for_timeout(1200)
        R.check(not pg.evaluate('window.__plays') and not pg.evaluate(L.STATE)['playing'], 'Index, music off: nothing plays, with presses, the switch, filters and keys'); c.close()
        amb = (root / 'lore/data/ambience.js').read_text(encoding='utf-8'); u = first['universe']
        track = pg_track = re.search(r"id: '%s',[^}]*?track: '([^']+)'" % re.escape(u), amb, re.S)
        need = [x for x in re.findall(r"file: '([^']+)'", amb) if x.endswith('/multiversal.mp3') or (track and x.endswith('/%s.mp3' % track.group(1)))]
        if not track or len(need) < 2 or not all((root / x).is_file() for x in need):
            R.note('Index, music on: not run, the audio files are not in this copy (%s)' % ', '.join(need or ['none found']))
        else:
            t_ = track.group(1); c = context(1500, 900, init=L.PREF % 'true'); pg = c.new_page()
            play = lambda t2: pg.wait_for_function("t => window.ArchiveMusic && ArchiveMusic.state().playing && ArchiveMusic.state().track === t && ArchiveMusic.state().time > 0.3", arg=t2, timeout=20000)
            def step(sel, tr, what):
                with pg.expect_navigation(): pg.click(sel)
                try: play(tr); now = pg.evaluate(L.STATE)
                except Exception: now = pg.evaluate("() => window.ArchiveMusic && ArchiveMusic.state()")
                R.check(bool(now) and now['track'] == tr and now['playing'], what, now)
            pg.goto(S.base + first['href']); play(t_); pg.wait_for_timeout(1500)
            step('.cs-crumbs a[href$="enemies.html"]', 'multiversal', 'Music on: %s\u2019s sheet (%s\u2019s theme) > enemies.html, by the breadcrumb: the music carries on, with Multiversal\u2019s theme' % (first['name'], first['universe_title']))
            pg.wait_for_timeout(1500); before = pg.evaluate(L.STATE)
            press(pg, first['id']); pg.wait_for_timeout(1500); b1 = pg.evaluate(CTX)[1]; switch(pg); pg.wait_for_timeout(800); now = pg.evaluate(L.STATE)
            R.check(now['track'] == 'multiversal' and now['playing'] and now['time'] > before['time'] + 1.5 and b1 == BD[u], 'On enemies.html: selecting %s changes the backdrop (%s\u2019s) and never the track, which plays on; so does the switch' % (first['name'], first['universe_title']), [before, now, b1])
            step('.sp-panel[data-id="%s"] .sp-open' % first['id'], t_, 'enemies.html > %s\u2019s sheet, by Open sheet: %s\u2019s theme' % (first['name'], first['universe_title']))
            c.close()


def main():
    a = C.args(lambda ap: (ap.add_argument('--fonts'), ap.add_argument('--only', default=''), ap.add_argument('--pages', default='sheets,index')))
    want = set(a.only.split(',')) if a.only else set('links nojs layout files contrast keys music tips filters select'.split())
    index_want = want
    if 'sheets' not in a.pages: want = set()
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
                R.check(not parts, '%dpx: only what each enemy has (a row per stat, the quiet line, the briefing\u2019s panels, its cards, a picture or a tile, arrows only with a neighbour; no Links panel, no badge a link but the disposition)' % w, parts[:4])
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
            R.check(any('en-disp' in x for x in seen) and not any('cs-badge' in x and 'en-disp' not in x for x in seen), 'Keyboard: the disposition badge is a tab stop and no other badge is (the universe is not a link)')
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
        if 'index' in a.pages: index_tests(R, S, a, root, M, context, index_want)
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    sys.exit(main())
