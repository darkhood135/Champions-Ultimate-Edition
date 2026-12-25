"""
test_items.py - items.html and the item sheets in a real browser (2026-12-23, items pages rework)

  python test_items.py [--root SITE] [--fonts DIR] [--only layout,music] [--pages index|sheets]

Needs Playwright (see tools/roster/README.md). Serves the site with tools/p4/range_server.py. It borrows
test_link_pages.py's helpers and sync_items.py's model. Whether the pages say what the data says is
tools/roster/check_roster.js's job; this is what only a browser can tell. The first list is the sheets (part 1),
the second items.html (part 2); --only takes names from both.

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
tips      a status named in quotes is a term and js/term-tips.js opens its box (sheet_tips.py): every term on every sheet
          by hover (2000px), by keyboard (1100px) and by tap (390 and 320px) shows the status's name, tier and effect as
          data/statuses.js has them, inside the window; a second tap and Esc close it; contrast with each box open;
          40px press areas; without JavaScript the same words, the tier's colour and no box; both files load

items.html:
links     every link leads to a file; every card's link is its sheet, A to Z
nojs      with JavaScript off: the cards are links to their sheets, the page says so in one line, the count reads
          9 / 9, and the search box, the filters and the spotlight are not shown
layout    thirteen widths from 2000 to 320px: nothing wider than the window, no name or battlefield cut off or over a
          badge, cards never under 148px wide and never more than six a row (three a row on phones, two under 381px; the
          universe mark and the type badge 4px or more apart at every width, for every type: card_marks.py),
          A to Z; on a phone a battlefield is a pin and a number when a creator's face shares the line; the rail from
          1500px, behind Filters under it; the spotlight 380, 350 or 300px wide and inside the window; one screen at
          2000 x 1100; the end clear of the pill
files     no failed request, no page error, every picture loads and a picture with no credit is never asked for;
          nothing selected shows the Multiversal backdrop, a selected item its home universe's (Multiversal's when it
          has none), and the page's universe (its music) stays Multiversal
contrast  text on the real pixels at 2000, 1100 and 390px: nothing selected, each item selected (the backdrop changes;
          on phones the bottom sheet is open), the filter drawer open, filters pressed, no results; then an item
          selected over each universe backdrop there is, since any universe can be an item's home
keys      headings, names, every toggle's state, tab order and visible focus; a card answers to Enter and Space;
          Esc clears and focus returns to the card; the drawer and the phone's sheet keep Tab inside, close with Esc and
          hand focus back; 40px targets at 390 and 320px
filters   every pill pressed alone leaves the cards its count says, and they are the right ones; with any pill pressed,
          every other pill's number is what pressing it leaves (all pairs; beside a pressed pill of its own any-of
          group, what it leaves by itself); Source is a set (an item both created and found answers to both); search
          by every item's name, every creator's name and every battlefield's name; chips, Clear all, no results, the
          find box; filters live in the address and come back
select    a press shows that item's panel and makes it the page's :target, with no scroll and no new history entry;
          a second press, Esc and the close button clear it; Ctrl-click is left to the link; items.html#<slug> opens
          selected; filtering the selected item away clears it; Open sheet, Created by and Found on lead where they say
music     off: nothing plays. On: a Champion's sheet > the sheet of an item they create > items.html keeps the music
          going, into Multiversal's theme, and selecting an item there changes the backdrop but never the track
"""
import re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE.parent / 'roster'), str(HERE)]
import phase1_common as C, a11y as A, sync_items
import test_link_pages as L, sheet_tips, card_marks
from playwright.sync_api import sync_playwright

WIDTHS = [(2000, 1100), (1500, 900), (1100, 900), (1000, 900), (999, 900), (640, 900), (390, 844), (320, 568)]
WORDS = "() => document.querySelector('.cs-root').textContent.replace(/\\s+/g, ' ').trim()"
HIDE_PLAYER = '.axm-pill, .axa-credit { visibility: hidden }'
EAGER = "async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); await Promise.all([...document.images].map(i => i.decode().catch(() => 0))); }"


# ---------------------------------------------------------------- items.html (part 2)
TWO_UNDER = 381          # items.html shows two cards a row in a window narrower than this (css/items-index.css; the badge is an item's type)
IWIDTHS = [(2000, 1100), (1722, 1000), (1560, 900), (1500, 900), (1499, 900), (1280, 900), (1279, 900), (1100, 900), (1000, 900), (999, 900), (640, 900), (390, 844), (320, 568)]
SHOWN = "() => [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => !c.hidden).map(c => c.dataset.id)"
CARD = '.card-cell[data-id="%s"] a'
PANEL = "id => { const p = document.querySelector('.sp-panel[data-id=\"' + id + '\"]'); return !!p && getComputedStyle(p).display !== 'none' && getComputedStyle(document.getElementById('spotlight')).visibility !== 'hidden'; }"
CTX = "() => { const c = ArchiveAmbience.context(location.href); return [c.universe, c.backdrop && c.backdrop.src, !!(c.backdrop && c.backdrop.credit)]; }"

def index_tests(R, S, a, root, M, context, want):
    I, F, P = M['items'], M['filter'], 'items.html'
    ids = [m['id'] for m in I]; N = len(I); by_id = {m['id']: m for m in I}
    html = (root / P).read_text(encoding='utf-8')
    src = sync_items.sources
    # what each pill should leave, worked out here from the model
    pills = [('type', t_, lambda m, t_=t_: m['type'] == t_, n) for t_, _, n in F['types']] + [('src', k, lambda m, k=k: k in src(m), n) for k, _, n in F['sources']] \
          + [('uni', u, lambda m, u=u: m['universe'] == u, n) for u, _, _, n in F['universes']] + [('tag', t_, lambda m, t_=t_: t_ in m['tag_names'], n) for _, _, ts in F['cats'] for t_, n in ts]
    words = lambda m: (m['name'] + '\n' + '|'.join(k['name'] for k in m['creators']) + '\n' + '|'.join(b['name'] for b in m['found'])).lower()     # what the search looks in
    BD = {}                                                             # each universe's backdrop, as the page's own data has it (read once, below)
    bd = lambda m: BD[m['backdrop'] or 'multiversal']
    both = next(m for m in I if m['creators'] and m['found'])           # created and found: every part of a card and a spotlight
    tile = next((m for m in I if not m['shown']), None)                 # no credited picture: a lettered tile
    homed = next(m for m in I if m['backdrop'])                         # an item with a home universe
    def page(w, h, url=P, **k):
        c = context(w, h, has_touch=w < 700, **k); pg = c.new_page(); pg.goto(S.base + url); L.ready(pg); return c, pg
    press = lambda pg, sid: (pg.click(CARD % sid), pg.wait_for_timeout(120))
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
        R.check(not bad and len(hrefs) > 30, 'Index links: all %d links on items.html lead somewhere' % len(hrefs), bad[:6])
        R.check(cards == [m['href'] for m in I] and [m['name'] for m in I] == sorted((m['name'] for m in I), key=sync_items.az), 'Index links: the %d cards link to the sheets, A to Z' % N, cards[:3])

    if 'nojs' in want:
        on, off = context(1100, 900), context(1100, 900, java_script_enabled=False); x, y = on.new_page(), off.new_page(); x.goto(S.base + P); y.goto(S.base + P)
        names = "() => [...document.querySelectorAll('.champion-card')].map(a => a.querySelector('.nm-main').textContent + ' / ' + a.querySelector('.nm-sub').textContent.trim() + ' > ' + a.getAttribute('href'))"
        R.check(x.evaluate(names) == y.evaluate(names) and len(y.evaluate(names)) == N, 'No JavaScript: the same %d cards, each a link to its sheet' % N)
        R.check(y.is_visible('.noscript-note') and 'JavaScript' in y.inner_text('.noscript-note') and y.inner_text('.count-badge').replace('\u00a0', ' ').strip().startswith('%d / %d' % (N, N)), 'No JavaScript: the page says so in one line, and the count reads %d / %d' % (N, N), y.inner_text('.count-badge'))
        R.check(not y.is_visible('#search') and not y.is_visible('#filter-toggle') and not y.is_visible('#filter-panel') and not y.is_visible('#spotlight'), 'No JavaScript: no search box, Filters button, rail or spotlight is shown')
        with y.expect_navigation(): y.click(CARD % ids[-1])
        R.check(y.url.endswith(by_id[ids[-1]]['href']), 'No JavaScript: a card opens its sheet', y.url)
        y.goto(S.base + P + '#' + ids[1]); R.check(not y.is_visible('#spotlight') and y.evaluate('scrollY') == 0, 'No JavaScript: items.html#%s shows the page as it is, at the top' % ids[1])
        for w, h, want_cols in ((390, 844, 3), (320, 568, 2)):
            y.set_viewport_size({'width': w, 'height': h}); y.goto(S.base + P)
            g = y.evaluate("() => ({ sw: document.documentElement.scrollWidth - innerWidth, cols: new Set([...document.querySelectorAll('.card-cell')].map(c => Math.round(c.getBoundingClientRect().left))).size })")
            R.check(g['sw'] <= 0 and g['cols'] == want_cols, 'No JavaScript, %dpx: %d cards a row, nothing wider than the window' % (w, want_cols), g)
        y.click('.site-menu summary'); R.check(y.is_visible('.site-menu nav a:last-child') and not y.query_selector('.axa-bd'), 'No JavaScript: the phone menu opens; no backdrop or player')
        on.close(); off.close()

    if 'layout' in want:
        for w, h in IWIDTHS:
            c, pg = page(w, h)
            g = pg.evaluate("""() => {
              const W = document.documentElement.clientWidth, vis = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', q = s => document.querySelector(s), box = e => e.getBoundingClientRect();
              const over = [...document.querySelectorAll('.page-header *, .toolbar *, .roster-main *, .site-bar *, #spotlight *')].filter(vis).filter(e => { const r = box(e); return r.right > W + 0.5 || r.left < -0.5; }).map(e => e.className || e.tagName);
              const cells = [...document.querySelectorAll('#flat-grid .card-cell')], lefts = [...new Set(cells.map(c => Math.round(box(c).left)))], tops = cells.map(c => Math.round(box(c).top));
              const clash = cells.filter(c => { const n = box(c.querySelector('.champion-name')), b = box(c.querySelector('.role-badge')), u = box(c.querySelector('.card-uni')), k = box(c), m = c.querySelector('.nm-main');
                return n.top < b.bottom + 2 || u.right > b.left - 1 || n.left < k.left - 0.5 || n.right > k.right + 0.5 || m.scrollWidth > m.clientWidth + 1 || [...c.querySelectorAll('.nm-main, .nm-sub, .it-src > *')].some(s => vis(s) && (box(s).bottom > k.bottom || box(s).left < k.left || box(s).right > k.right))
                  || [...c.querySelectorAll('.it-map-l, .it-map-n, .role-badge')].some(s => vis(s) && s.scrollWidth > s.clientWidth + 1); }).map(c => c.dataset.id);
              // where it comes from: which of the battlefield's two forms shows (its name, or a number), and the faces
              const from = cells.map(c => { const l = c.querySelector('.it-map-l'), n = c.querySelector('.it-map-n'); return [c.dataset.id, c.querySelectorAll('.it-face').length, l ? (vis(l) ? 'name' : vis(n) ? 'number' : 'none') : '']; });
              const rail = q('#filter-panel'), sp = q('#spotlight'), tb = box(q('#toolbar')), nav = [...document.querySelectorAll('.site-nav a')].filter(vis).map(e => Math.round(box(e).top));
              const first = { railTop: Math.round(box(rail).top), spTop: Math.round(box(sp).top), spBottom: Math.round(box(sp).bottom), spW: Math.round(box(sp).width), spVis: vis(sp), railVis: vis(rail) && box(rail).left >= 0, railW: Math.round(box(rail).width),
                              filtersBtn: vis(q('#filter-toggle')), search: Math.round(box(q('#search')).width), tbRows: new Set([...q('.toolbar-inner').children].filter(vis).map(e => Math.round(box(e).top + box(e).height / 2))).size, pageH: document.documentElement.scrollHeight };
              window.scrollTo(0, 1e6);
              const last = Math.max(...cells.map(c => box(c).bottom)), pill = box(q('.axm-pill')), cr = box(q('.axa-credit'));
              return { sw: document.documentElement.scrollWidth - W, over, n: cells.length, cols: lefts.length, minW: Math.min(...cells.map(c => box(c).width)), inOrder: tops.every((t, i) => !i || t >= tops[i - 1]), clash, from, first, bar: box(q('.site-bar')).height, navRows: new Set(nav).size,
                       room: Math.min(pill.top, cr.top) - last, tb: Math.round(tb.height), H: innerHeight, pillTop: Math.round(pill.top), spBottomEnd: Math.round(box(sp).bottom), spTopEnd: Math.round(box(sp).top), tbBottomEnd: Math.round(box(q('#toolbar')).bottom) };
            }""")
            f = g['first']
            R.check(g['sw'] <= 0 and not g['over'], '%dpx index: nothing wider than the window' % w, [g['sw'], g['over'][:4]])
            R.check(not g['clash'], '%dpx index: on every card the name and where it comes from are whole, inside the card and clear of the type badge; the universe mark is clear of the badge' % w, g['clash'])
            R.check(g['bar'] <= 60 and g['navRows'] <= 1 and f['tbRows'] == 1, '%dpx index: the site bar and the toolbar are one row each' % w, [g['bar'], g['navRows'], f['tbRows']])
            want_from = [[m['id'], min(3, len(m['creators'])), '' if not m['found'] else 'number' if w < 1000 and m['creators'] else 'name'] for m in I]
            R.check(g['from'] == want_from, '%dpx index: each card shows its creators\u2019 faces and its battlefield%s' % (w, ' (a pin and a number when a face shares the line)' if w < 1000 else '\u2019s name'), [x for x, y in zip(g['from'], want_from) if x != y][:3])
            if w >= 1000:
                R.check(g['n'] == N and g['minW'] >= 148 and g['cols'] <= 6 and g['inOrder'], '%dpx index: %d cards a row, %dpx wide (never under 148px, never more than six), A to Z' % (w, g['cols'], g['minW']), g)
                R.check(f['spVis'] and f['spW'] == (380 if w >= 1500 else 350 if w >= 1280 else 300) and f['spBottom'] <= g['H'] and g['spBottomEnd'] <= g['pillTop'] and g['spTopEnd'] >= g['tbBottomEnd'],
                        '%dpx index: the spotlight is %dpx wide, inside the window at the top of the page, and under the toolbar and above the music pill at its end' % (w, f['spW']), [f, g['spBottomEnd'], g['pillTop'], g['spTopEnd'], g['tbBottomEnd']])
            else:
                cols = 3 if w >= TWO_UNDER else 2
                R.check(g['n'] == N and g['cols'] == cols and g['inOrder'] and not f['spVis'], '%dpx index: %s cards a row, A to Z, and no spotlight until a card is pressed' % (w, 'three' if cols == 3 else 'two'), g)
            R.check((f['railVis'] and not f['filtersBtn'] and f['railW'] == 268) if w >= 1500 else (not f['railVis'] and f['filtersBtn']), '%dpx index: %s' % (w, 'the filter rail, 268px, beside the cards' if w >= 1500 else 'the filters are behind the Filters button'), f)
            R.check(g['room'] >= 4 and f['search'] >= 110, '%dpx index: the last row clears the music pill and the credit button; the search box is %dpx' % (w, f['search']), [g['room'], f['search']])
            if (w, h) == (2000, 1100): R.check(f['pageH'] <= h, '2000 x 1100: the whole page is one screen (%dpx tall)' % f['pageH'], f['pageH'])
            c.close()
        # the universe mark and the type badge on phone cards, at every width and for every type an item can have
        c, pg = page(999, 800); card_marks.run(R, pg, S.base, P, [t[0] for t in sync_items.TYPES], 'type', TWO_UNDER); c.close()
        c, pg = page(2000, 700); press(pg, both['id'])
        g = pg.evaluate("() => { const s = document.getElementById('spotlight'); return [s.scrollHeight > s.clientHeight, Math.round(s.getBoundingClientRect().bottom), innerHeight]; }")
        R.check(g[0] and g[1] <= g[2], 'A short window (2000 x 700): a tall spotlight scrolls inside itself and stays in the window', g); c.close()

    if 'files' in want:
        c = context(1500, 900); pg = c.new_page(); fails, errs, wrong, art, asked = [], [], [], [], []
        hidden = [m['art'] for m in I if not m['shown']]
        pg.on('request', lambda r: any(r.url.endswith('/' + x) for x in hidden) and asked.append(r.url))
        pg.on('response', lambda r: r.status >= 400 and r.url.startswith(S.base) and fails.append((r.status, r.url)))
        pg.on('requestfailed', lambda r: r.url.startswith(S.base) and 'ERR_ABORTED' not in str(r.failure) and fails.append((r.failure, r.url)))
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto(S.base + P, wait_until='load'); L.ready(pg)
        got = pg.evaluate(CTX); R.check(got == ['multiversal', 'images/backdrops/multiversal.webp', True], 'Index backdrop: Multiversal\u2019s, credited, with nothing selected', got)
        for m in I:
            press(pg, m['id']); got = pg.evaluate(CTX)
            if got != ['multiversal', bd(m), True]: wrong.append((m['id'], got))
            pg.wait_for_timeout(250)
            art += [(m['id'], x) for x in pg.evaluate("() => [...document.querySelectorAll('.sp-panel img, #flat-grid img')].filter(i => i.getClientRects().length && (!i.complete || !i.naturalWidth)).map(i => i.getAttribute('src'))")]
        press(pg, homed['id']); pg.wait_for_timeout(900)
        shown = pg.evaluate("u => getComputedStyle(document.querySelector('.axa-bd')).display !== 'none' && [...document.querySelectorAll('.axa-bd *')].some(e => (e.src || getComputedStyle(e).backgroundImage).indexOf(u) >= 0)", bd(homed))
        n_home = sum(1 for m in I if m['backdrop'])
        R.check(not wrong and shown, 'Index backdrop: a selected item shows its home universe\u2019s, credited (%d items), or Multiversal\u2019s when it has none (%d), and the page\u2019s universe stays Multiversal' % (n_home, N - n_home), wrong[:4] or shown)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(150); R.check(pg.evaluate(CTX)[1] == 'images/backdrops/multiversal.webp', 'Index backdrop: back to Multiversal\u2019s when the selection is cleared')
        R.check(not fails, 'Index files: no request to the site fails, selecting every item', fails[:6]); R.check(not errs, 'Index files: no page or console errors', errs[:4]); R.check(not art, 'Index files: every picture loads', art[:4])
        R.check(not asked, 'Index files: a picture with no credit is never asked for, on a card or in the spotlight (%d today: %s)' % (len(hidden), ', '.join(x.split('/')[-1] for x in hidden) or 'none'), asked[:4]); c.close()

    if 'contrast' in want:
        for w, h in ((2000, 1100), (1100, 900), (390, 844)):
            c, pg = page(w, h); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE_PLAYER); A.contrast_pass(pg, R, 'Index, %dpx, nothing selected' % w)
            for m in I:
                press(pg, m['id']); pg.wait_for_timeout(700 if w >= 1000 else 420); A.contrast_pass(pg, R, 'Index, %dpx, %s selected (the %s backdrop)' % (w, m['name'], m['backdrop'] or 'multiversal'))
                if w < 1000:
                    pg.evaluate("() => { const s = document.getElementById('spotlight'); s.scrollTop = s.scrollHeight; }"); pg.wait_for_timeout(80); A.contrast_pass(pg, R, 'Index, %dpx, %s: the end of the bottom sheet' % (w, m['name']))
                    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            open_rail(pg); pg.evaluate(unfold); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, the filters%s, every group open' % (w, '' if w >= 1500 else ' drawer'))
            pg.click('.filter-pill[data-k="type"][data-v="%s"]' % F['types'][0][0]); pg.click('.filter-pill[data-k="src"][data-v="%s"]' % F['sources'][0][0]); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, two pills pressed (dimmed pills included)' % w)
            if w < 1500: pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            A.contrast_pass(pg, R, 'Index, %dpx, filtered: the chips and the cards left' % w)
            pg.fill('#search', 'zzzz'); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, no results' % w); c.close()
        c = context(1100, 900, java_script_enabled=False); pg = c.new_page(); pg.goto(S.base + P); A.contrast_pass(pg, R, 'Index without JavaScript, 1100px'); c.close()
        # any universe can be an item's home: one item selected over each universe backdrop there is
        unis = list(BD); R.check(len(unis) >= 10, 'Index: ten universes have a backdrop an item could take', unis)
        for w, h in ((2000, 1100), (390, 844)):
            for u in unis:
                c = context(w, h, has_touch=w < 700); pg = c.new_page()
                pg.route('**/' + P, (lambda u: lambda r: r.fulfill(content_type='text/html; charset=utf-8', body=html.replace('data-id="%s" data-name="%s" data-by="%s" data-on="%s" data-backdrop="%s"' % (both['id'], both['name'], '|'.join(k['name'] for k in both['creators']), '|'.join(x['name'] for x in both['found']), both['backdrop']),
                                                                                                                           'data-id="%s" data-name="%s" data-by="%s" data-on="%s" data-backdrop="%s"' % (both['id'], both['name'], '|'.join(k['name'] for k in both['creators']), '|'.join(x['name'] for x in both['found']), u))))(u))
                pg.goto(S.base + P); L.ready(pg); pg.add_style_tag(content=HIDE_PLAYER); press(pg, both['id']); pg.wait_for_timeout(900)
                got = pg.evaluate(CTX)
                if got[:2] != ['multiversal', BD[u]]: R.check(False, 'Index, %dpx: %s selected should show the %s backdrop' % (w, both['name'], u), got)
                A.contrast_pass(pg, R, 'Index, %dpx, %s selected over the %s backdrop' % (w, both['name'], u)); c.close()

    if 'keys' in want:
        c, pg = page(2000, 1100)
        hs = pg.evaluate("() => [...document.querySelectorAll('h1,h2,h3,h4')].filter(h => h.getClientRects().length).map(h => h.tagName + ' ' + h.textContent.trim())")
        first = I[0]
        R.check([x for x in hs if x.startswith('H1')] == ['H1 Items'] and 'H2 Filters' in hs and 'H2 All items, A to Z' in hs and 'H2 ' + first['name'] in hs and 'H3 Effect \u00b7 ' + first['effect']['name'] in hs and ('H3 Tags' in hs) == bool(first['tag_names']),
                'Index headings: one h1; Filters, the grid and the item in the spotlight are h2, its sections h3', hs)
        st = pg.evaluate("""() => { const bad = [], un = [];
          document.querySelectorAll('.filter-pill, .champion-card').forEach(e => { if (!e.hasAttribute('aria-pressed')) bad.push(e.className); });
          document.querySelectorAll('.fold-head, #filter-toggle').forEach(e => { if (!e.hasAttribute('aria-expanded')) bad.push(e.className); });
          document.querySelectorAll('a[href], button, input').forEach(e => { const n = (e.getAttribute('aria-label') || e.textContent || '').trim(); if (!n || n.length > 100) un.push(e.id || e.className); });
          return { bad, un, n: document.querySelectorAll('.filter-pill, .champion-card, .fold-head').length, roles: [...document.querySelectorAll('.champion-card')].every(a => a.getAttribute('role') === 'button') }; }""")
        R.check(not st['bad'] and st['roles'] and st['n'] > 30, 'Index: every pill, fold and card says its state (%d of them); a card is a button' % st['n'], st['bad'][:5]); R.check(not st['un'], 'Index: every link, button and input has a name, none over 100 characters', st['un'][:5])
        pg.keyboard.press('Tab'); R.check(pg.evaluate("() => document.activeElement.className") == 'skip-link', 'Index keyboard: the first Tab shows the skip link')
        pg.keyboard.press('Enter'); pg.wait_for_timeout(80); R.check(pg.evaluate("() => document.activeElement.id") == 'main', 'Index keyboard: it jumps to the cards')
        pg.goto(S.base + P); L.ready(pg); order, none = [], []
        for _ in range(110):
            pg.keyboard.press('Tab')
            r = pg.evaluate("() => { const e = document.activeElement, s = getComputedStyle(e); if (e === document.body) return null; const zone = e.closest('.site-bar') ? 'bar' : e.closest('.page-header') ? 'header' : e.closest('.toolbar') ? 'toolbar' : e.closest('#filter-panel') ? 'rail' : e.closest('#flat-grid') ? 'cards' : e.closest('#spotlight') ? 'spotlight' : e.closest('[class^=axm], [class^=axa]') ? 'shell' : 'other'; return [zone, (e.id || e.className) + ' ' + e.textContent.trim().slice(0, 20), s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 || s.boxShadow !== 'none']; }")
            if not r: break
            order.append(r[0])
            if not r[2] and r[0] != 'shell': none.append(r[1])
        zones = [z for i, z in enumerate(order) if (not i or order[i - 1] != z) and z not in ('shell', 'other')]
        R.check(zones[:6] == ['bar', 'header', 'toolbar', 'rail', 'cards', 'spotlight'] and order.count('cards') == N, 'Index keyboard: Tab goes bar, breadcrumb, search, filters, the %d cards, then the spotlight' % N, zones)
        R.check(not none and len(order) > 40, 'Index keyboard: %d tab stops, every one with a visible focus' % len(order), none[:6])
        k = ids[len(ids) // 2]
        for key in ('Enter', 'Space'):
            pg.focus(CARD % k); pg.keyboard.press(key); pg.wait_for_timeout(120)
            ok = pg.evaluate(PANEL, k) and pg.get_attribute(CARD % k, 'aria-pressed') == 'true' and pg.evaluate("() => document.activeElement.closest('.card-cell').dataset.id") == k
            pg.keyboard.press('Escape'); pg.wait_for_timeout(120)
            R.check(ok and pg.get_attribute(CARD % k, 'aria-pressed') == 'false' and pg.evaluate("() => document.activeElement.closest('.card-cell').dataset.id") == k and not pg.evaluate("() => !!document.querySelector(':target')"),
                    'Index keyboard: %s on a card selects it and focus stays on the card; Esc clears it, focus still on the card' % key)
        c.close()
        # the drawer (1100px) and the phone's sheet (390px): modal, Tab stays inside, Esc closes, focus goes back
        c, pg = page(1100, 900); pg.focus('#filter-toggle'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
        d = pg.evaluate("() => { const r = document.getElementById('filter-panel'); return [r.getAttribute('role'), r.getAttribute('aria-modal'), document.activeElement.id, document.getElementById('main').inert, document.querySelector('.site-bar').inert, document.getElementById('spotlight').inert, document.getElementById('filter-toggle').getAttribute('aria-expanded'), !document.getElementById('scrim').hidden]; }")
        R.check(d == ['dialog', 'true', 'filter-close', True, True, True, 'true', True], 'Drawer: Filters opens a modal dialog, focus on its close button, the page behind inert', d)
        inside = True
        for _ in range(50):
            pg.keyboard.press('Tab'); inside = inside and pg.evaluate("() => !!document.activeElement.closest('#filter-panel')")
        pg.keyboard.press('Shift+Tab'); inside = inside and pg.evaluate("() => !!document.activeElement.closest('#filter-panel')")
        R.check(inside, 'Drawer: Tab and Shift+Tab stay inside it')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        d = pg.evaluate("() => [document.activeElement.id, document.getElementById('filter-panel').hidden, document.getElementById('main').inert, document.getElementById('scrim').hidden, document.getElementById('filter-toggle').getAttribute('aria-expanded')]")
        R.check(d == ['filter-toggle', True, False, True, 'false'], 'Drawer: Esc closes it, focus back on Filters, the page usable again', d)
        pg.click('#filter-toggle'); pg.wait_for_timeout(300); pg.mouse.click(900, 500); pg.wait_for_timeout(300); R.check(pg.evaluate("() => document.getElementById('filter-panel').hidden"), 'Drawer: a press outside closes it')
        pg.click('#filter-toggle'); pg.wait_for_timeout(300); pg.set_viewport_size({'width': 1600, 'height': 900}); pg.wait_for_timeout(200)
        d = pg.evaluate("() => [document.getElementById('filter-panel').hidden, document.getElementById('main').inert, document.getElementById('scrim').hidden, getComputedStyle(document.getElementById('filter-panel')).position]")
        R.check(d == [False, False, True, 'sticky'], 'Drawer: widening the window past 1500px turns the open drawer back into the rail', d); c.close()
        c, pg = page(390, 844); pg.tap(CARD % both['id']); pg.wait_for_timeout(350)
        d = pg.evaluate("() => { const s = document.getElementById('spotlight'), r = s.getBoundingClientRect(); return [s.getAttribute('role'), s.getAttribute('aria-modal'), document.activeElement.className, document.getElementById('main').inert, !document.getElementById('scrim').hidden, Math.round(r.bottom) === innerHeight, r.top >= 0, s.getAttribute('aria-label')]; }")
        R.check(d == ['dialog', 'true', 'sp-name', True, True, True, True, 'Item spotlight: ' + both['name']], 'Phone: a tap on a card raises the spotlight as a modal bottom sheet, focus on the item\u2019s name', d)
        inside = True
        for _ in range(12):
            pg.keyboard.press('Tab'); inside = inside and pg.evaluate("() => !!document.activeElement.closest('#spotlight')")
        R.check(inside, 'Phone sheet: Tab stays inside it')
        open_btn = pg.evaluate("id => { const s = document.getElementById('spotlight').getBoundingClientRect(), b = document.querySelector('.sp-panel[data-id=\"' + id + '\"] .sp-open').getBoundingClientRect(); return b.bottom <= innerHeight && b.top >= s.top && b.height >= 44; }", both['id'])
        R.check(open_btn, 'Phone sheet: Open sheet stays at the bottom of the sheet, 44px tall')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(350)
        d = pg.evaluate("() => [document.activeElement.closest('.card-cell') && document.activeElement.closest('.card-cell').dataset.id, document.getElementById('main').inert, document.getElementById('scrim').hidden, getComputedStyle(document.getElementById('spotlight')).visibility, !!document.querySelector(':target')]")
        R.check(d == [both['id'], False, True, 'hidden', False], 'Phone sheet: Esc lowers it and focus goes back to the card', d)
        k2 = ids[0]
        pg.tap(CARD % k2); pg.wait_for_timeout(350); pg.tap('.sp-panel[data-id="%s"] .sp-close' % k2); pg.wait_for_timeout(350); a1 = pg.evaluate("() => !document.querySelector(':target')")
        pg.tap(CARD % k2); pg.wait_for_timeout(350); pg.touchscreen.tap(195, 30); pg.wait_for_timeout(350)
        R.check(a1 and pg.evaluate("() => !document.querySelector(':target') && document.getElementById('scrim').hidden"), 'Phone sheet: the close button and a tap outside lower it too')
        for w, h in ((390, 844), (320, 568)):
            pg.set_viewport_size({'width': w, 'height': h}); pg.goto(S.base + P); L.ready(pg); t1 = pg.evaluate(A.TARGETS, True)
            pg.click('#filter-toggle'); pg.wait_for_timeout(300); pg.evaluate(unfold); t2 = pg.evaluate(A.TARGETS, True); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            pg.tap(CARD % both['id']); pg.wait_for_timeout(350); t3 = pg.evaluate(A.TARGETS, True)
            R.check(not t1['bad'] and not t2['bad'] and not t3['bad'], '%dpx phone index: every target is 40px or more: the page (%d), the open drawer (%d), the open sheet (%d)' % (w, t1['n'], t2['n'], t3['n']), (t1['bad'] + t2['bad'] + t3['bad'])[:6])
        c.close()

    if 'filters' in want:
        c, pg = page(2000, 1100); pg.evaluate(unfold)
        sel = lambda k, v: '.filter-pill[data-k="%s"][data-v="%s"]' % (k, v)
        got = pg.evaluate("() => [...document.querySelectorAll('.filter-pill')].map(b => [b.dataset.k, b.dataset.v, +b.querySelector('.pill-n').textContent])")
        R.check(got == [[k, v, n] for k, v, _, n in pills] and all(n > 0 for _, _, _, n in pills), 'Filters: %d pills, each for something an item has, in the model\u2019s order with its count' % len(pills), got[:4])
        groups = pg.evaluate("() => [...document.querySelectorAll('.filter-sec')].map(s => [s.dataset.sec, s.dataset.match, s.querySelector('.fold-label').textContent])")
        R.check(groups == [['type', 'any', 'Types'], ['src', 'any', 'Source'], ['uni', 'any', 'Universes'], ['tag', 'all', 'Mechanic tags']], 'Filters: the four groups, in order: Types, Source, Universes (any of the pressed), Mechanic tags (all of them)', groups)
        bad = []
        for k, v, f, n in pills:
            pg.click(sel(k, v)); shown = pg.evaluate(SHOWN); want_ids = [m['id'] for m in I if f(m)]
            st = pg.evaluate("s => { const b = document.querySelector(s); return [b.getAttribute('aria-pressed'), b.classList.contains('active'), document.getElementById('count').textContent, document.querySelectorAll('#active-chips .chip').length]; }", sel(k, v))
            if shown != want_ids or len(shown) != n or st != ['true', True, str(n), 1]: bad.append((k, v, n, shown, st))
            pg.click(sel(k, v))
        R.check(not bad and pg.evaluate(SHOWN) == ids, 'Filters: every pill pressed alone leaves exactly the cards its count says (%d pills), A to Z; pressed again, all %d are back' % (len(pills), N), bad[:3])
        pairs = pg.evaluate("""() => { const P = [...document.querySelectorAll('.filter-pill')], left = () => [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => !c.hidden).length, bad = []; let n = 0;
          P.forEach(a => { a.click(); P.forEach(b => { if (a === b) return; const says = +b.querySelector('.pill-n').textContent, zero = b.classList.contains('is-zero'), lab = b.getAttribute('aria-label'); let is; n++;
            if (a.dataset.k === b.dataset.k && a.dataset.k !== 'tag') { a.click(); b.click(); is = left(); b.click(); a.click(); }      // beside a pressed pill of its own any-of group, a pill says what it leaves by itself
            else { b.click(); is = left(); b.click(); }
            if (says !== is || zero !== (is === 0) || !lab.endsWith(', ' + is + (is === 1 ? ' item' : ' items'))) bad.push([a.dataset.v, b.dataset.v, says, is, lab]); }); a.click(); });
          return { n, bad: bad.slice(0, 5) }; }""")
        R.check(not pairs['bad'] and pairs['n'] == len(pills) * (len(pills) - 1), 'Filters: with any pill pressed, every other pill\u2019s number (and its spoken name) is what pressing it leaves (beside a pressed type, source or universe: what it leaves by itself), dimmed at 0: all %d pairs' % pairs['n'], pairs['bad'])
        # any-of inside types, sources and universes (a source is a set); all-of for tags
        union = lambda fs: [m['id'] for m in I if any(f(m) for f in fs)]
        by_key = lambda key: [(v, f) for k, v, f, _ in pills if k == key]
        oks = []
        for key in ('type', 'src', 'uni'):
            two = by_key(key)[:2]
            if len(two) < 2: continue
            for v, _ in two: pg.click(sel(key, v))
            oks.append((key, pg.evaluate(SHOWN) == union([f for _, f in two]))); pg.click('#clear-filters')
        srcs = by_key('src'); n_both = sum(1 for m in I if len(src(m)) == 2)
        R.check(all(ok for _, ok in oks) and len(oks) == 3, 'Filters: two types, two sources or two universes match either (%s)' % ', '.join(k for k, _ in oks), oks)
        R.check(n_both >= 1 and sum(n for *_, n in pills if _[0] == 'src') == len([m for m in I if src(m)]) + n_both, 'Filters: Source is a set: the %d items both created and found answer to both pills' % n_both)
        tags = [(v, f) for k, v, f, n in pills if k == 'tag']; pair = next(((x, y) for x in tags for y in tags if x[0] < y[0] and 0 < sum(1 for m in I if x[1](m) and y[1](m)) < min(sum(1 for m in I if x[1](m)), sum(1 for m in I if y[1](m)))), None) \
               or next((x, y) for x in tags for y in tags if x[0] < y[0] and any(x[1](m) and y[1](m) for m in I))
        pg.click(sel('tag', pair[0][0])); pg.click(sel('tag', pair[1][0])); a2 = pg.evaluate(SHOWN) == [m['id'] for m in I if pair[0][1](m) and pair[1][1](m)]
        act = pg.evaluate("() => [document.querySelector('.filter-sec[data-sec=tag] > .fold-head .fold-active').textContent, document.querySelectorAll('#active-chips .chip').length]")
        pg.click('#active-chips .chip'); a3 = pg.evaluate("() => document.querySelectorAll('#active-chips .chip').length") == 1; pg.click('#clear-filters')
        R.check(a2 and act == ['2', 2] and a3 and pg.evaluate(SHOWN) == ids, 'Filters: two tags match both (%s + %s); the group counts its pressed pills; a chip removes its filter; Clear all puts every card back' % (pair[0][0], pair[1][0]), [a2, act, a3])
        # search: the name, the creators, the battlefields
        bad, n = [], 0
        qs = [m['name'] for m in I] + sorted({k['name'].upper() for m in I for k in m['creators']}) + sorted({b['name'] for m in I for b in m['found']})
        for q in qs:
            pg.fill('#search', q); got = pg.evaluate(SHOWN); exp = [m['id'] for m in I if q.lower() in words(m)]; n += 1
            if got != exp or not exp: bad.append((q, got, exp))
        makers = {k['name'] for m in I for k in m['creators']}; fields = {b['name'] for m in I for b in m['found']}
        R.check(not bad, 'Search: every item by its name, by each of its creators\u2019 names (in any case) and by each of its battlefields\u2019 names (%d searches: %d items, %d Champions, %d battlefields)' % (n, N, len(makers), len(fields)), bad[:3])
        part = both['name'][1:5].lower()
        pg.fill('#search', part); a1 = pg.evaluate(SHOWN) == [m['id'] for m in I if part in words(m)]; pg.fill('#search', 'zzzz'); pg.wait_for_timeout(50)
        nr = pg.evaluate("() => [document.getElementById('no-results').hidden, document.getElementById('count').textContent]"); pg.click('#clear-everything')
        R.check(a1 and nr == [False, '0'] and pg.evaluate(SHOWN) == ids and pg.evaluate("() => document.getElementById('search').value === '' && document.activeElement.id === 'search'"), 'Search: part of a name works; nothing found says so, and its button clears the search and puts every card back', [a1, nr])
        pg.wait_for_timeout(700); R.check(pg.inner_text('#items-status') == '%d items shown' % N, 'Filters: the new count is announced to screen readers', pg.inner_text('#items-status'))
        # the find box
        pg.goto(S.base + P); L.ready(pg)
        have = [c_ for c_ in F['cats'] if c_[2]]; cat = have[1] if len(have) > 1 else have[0]; word = cat[2][0][0].split()[-1].lower()      # a tag of a folded category
        label = {('src', k): lab for k, lab, _ in F['sources']}; label.update({('uni', u): t_ for u, t_, _, _ in F['universes']})
        pg.fill('#filter-find', word)
        fd = pg.evaluate("() => [[...document.querySelectorAll('.filter-pill')].filter(b => b.getClientRects().length).map(b => b.dataset.k === 'tag' ? b.dataset.v : b.querySelector('.pill-label').textContent), [...document.querySelectorAll('.filter-sec, .filter-cat')].filter(g => g.getClientRects().length).map(g => g.dataset.sec || g.dataset.cat)]")
        exp = [x for x in (label.get((k, v), v) for k, v, _, _ in pills) if word in x.lower()]
        pg.fill('#filter-find', 'qqq'); none = pg.is_visible('#filter-find-none'); pg.fill('#filter-find', '')
        back = pg.evaluate("() => [...document.querySelectorAll('.filter-cat > .fold-head')].map(h => h.getAttribute('aria-expanded'))")
        R.check(fd[0] == exp and exp and 'tag' in fd[1] and cat[0] in fd[1] and none and back == ['true'] + ['false'] * (len(back) - 1), 'Find a filter ("%s"): narrows the pills, opens their group, hides empty groups, says when nothing matches, and puts the folds back' % word, [fd, exp, none, back])
        # the address
        m0 = both; t0 = m0['type']; u0 = m0['universe']; g0 = m0['tag_names'][-1]; q0 = m0['name'][:3].lower()
        h0 = pg.evaluate('history.length'); pg.fill('#search', q0); pg.click(sel('type', t0)); pg.click(sel('src', 'battlefield')); pg.click(sel('uni', u0)); pg.evaluate(unfold); pg.click(sel('tag', g0)); press(pg, m0['id'])
        url = pg.url; shown = pg.evaluate(SHOWN)
        exp = [m['id'] for m in I if q0 in words(m) and m['type'] == t0 and 'battlefield' in src(m) and m['universe'] == u0 and g0 in m['tag_names']]
        R.check(('q=' + q0) in url and ('type=' + t0) in url and 'src=battlefield' in url and ('uni=' + u0) in url and ('tag=' + g0.replace(' ', '+')) in url and url.endswith('#' + m0['id']) and pg.evaluate('history.length') == h0 and shown == exp,
                'Address: search, the four kinds of filter and the selected item are in it, with no new history entry', url)
        pg.goto('about:blank'); pg.goto(url); L.ready(pg)
        st = pg.evaluate("() => [document.getElementById('search').value, [...document.querySelectorAll('.filter-pill.active')].map(b => b.dataset.v), document.querySelector('.filter-pill.active[data-k=tag]').getClientRects().length > 0, document.querySelector('.card-cell.is-pin').dataset.id]")
        R.check(st == [q0, [t0, 'battlefield', u0, g0], True, m0['id']] and pg.evaluate(SHOWN) == shown, 'Address: opening it again gives the same search, filters, cards and selection', [st, shown])
        folded = F['cats'][-1] if len([c_ for c_ in F['cats'] if c_[2]]) > 1 else None
        if folded:
            ft = folded[2][0][0]
            pg.goto(S.base + P + '?tag=' + ft.replace(' ', '+') + '&type=Nonsense'); L.ready(pg)
            R.check(pg.evaluate(SHOWN) == [m['id'] for m in I if ft in m['tag_names']] and pg.evaluate("v => document.querySelector('.filter-pill[data-v=\"' + v + '\"]').getClientRects().length > 0", ft) and 'Nonsense' not in pg.evaluate("() => [...document.querySelectorAll('.chip')].map(c => c.textContent).join()"),
                    'Address: a tag in a folded group (%s) opens its group; a value that is not a pill is ignored' % ft)
        c.close()

    if 'select' in want:
        trio = [ids[0], ids[len(ids) // 2], ids[-1]]
        for w, h in ((2000, 800), (1100, 700), (390, 700), (320, 568)):
            c, pg = page(w, h); moved, bad, n = [], [], 0
            pg.evaluate("() => { window.__scrolls = 0; addEventListener('scroll', () => window.__scrolls++, { passive: true }); }"); h0 = pg.evaluate('history.length')
            for y in (0, 70, 9999):
                # the pointer is parked first: a card that slides under it lifts for a moment, and Playwright scrolls by itself while it waits for a moving target
                pg.mouse.move(2, 2); pg.evaluate('y => scrollTo(0, y)', y); pg.wait_for_timeout(350)
                for sid in trio:
                    if not pg.evaluate("s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top > 130 && r.bottom < innerHeight - 70; }", CARD % sid): continue      # only cards on screen: a click scrolls to the others itself
                    pg.evaluate('() => { window.__scrolls = 0; }'); y0 = pg.evaluate('scrollY'); n += 1
                    pg.click(CARD % sid, no_wait_after=True); pg.wait_for_timeout(300)
                    ok = pg.evaluate(PANEL, sid) and pg.evaluate("() => document.querySelector(':target') && document.querySelector(':target').id") == sid and pg.evaluate("() => [...document.querySelectorAll('.sp-panel')].filter(p => getComputedStyle(p).display !== 'none').length") == 1 \
                         and pg.get_attribute(CARD % sid, 'aria-pressed') == 'true' and pg.evaluate("() => document.querySelectorAll('.card-cell.is-pin').length") == 1 and pg.url.endswith('#' + sid)
                    if not ok: bad.append((y, sid, pg.url))
                    if pg.evaluate('scrollY') != y0 or pg.evaluate('window.__scrolls'): moved.append((y, sid, y0, pg.evaluate('scrollY'), pg.evaluate('window.__scrolls')))
                    pg.evaluate('() => { window.__scrolls = 0; }'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
                    if pg.evaluate('scrollY') != y0 or pg.evaluate('window.__scrolls') or pg.evaluate("() => !!document.querySelector(':target')") or '#' in pg.url: moved.append(('clearing', y, sid, pg.url))
            R.check(not bad and n >= 1, '%dpx select: a press shows that item\u2019s panel alone, makes it the page\u2019s :target (items.html#slug) and marks the card pressed (%d presses)' % (w, n), bad[:3])
            R.check(not moved and pg.evaluate('history.length') == h0, '%dpx select: pressing a card and clearing it never scroll the page (not one scroll event) and add no history entry' % w, moved[:3]); c.close()
        c, pg = page(2000, 1100)
        d0 = pg.evaluate("() => [[...document.querySelectorAll('.sp-panel')].filter(p => getComputedStyle(p).display !== 'none').map(p => p.dataset.id), document.querySelector('.card-cell.is-spot').dataset.id, getComputedStyle(document.querySelector('.sp-panel.is-first .sp-hint')).display, getComputedStyle(document.querySelector('.sp-panel.is-first .sp-close')).display]")
        R.check(d0 == [[ids[0]], ids[0], 'block', 'none'], 'Select: with nothing pressed the spotlight shows the first item, with the hint and no close button', d0)
        k = both['id']
        press(pg, k); d1 = pg.evaluate("id => { const p = document.querySelector('.sp-panel[data-id=\"' + id + '\"]'); return [getComputedStyle(p.querySelector('.sp-hint')).display, getComputedStyle(p.querySelector('.sp-close')).display, document.getElementById('spotlight').style.getPropertyValue('--ac')]; }", k)
        press(pg, k); a1 = pg.evaluate("() => !document.querySelector(':target')") and pg.get_attribute(CARD % k, 'aria-pressed') == 'false'
        press(pg, k); pg.click('.sp-panel[data-id="%s"] .sp-close' % k); pg.wait_for_timeout(120); a2 = pg.evaluate("id => !document.querySelector(':target') && document.activeElement.closest('.card-cell').dataset.id === id", k)
        R.check(d1 == ['none', 'grid', both['color']] and a1 and a2, 'Select: a pressed item\u2019s panel has the close button, no hint and the spotlight its type\u2019s colour; a second press and the close button clear it', [d1, a1, a2])
        prevented = pg.evaluate("s => { const a = document.querySelector(s), e = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }); a.addEventListener('click', x => x.preventDefault(), { once: true }); a.dispatchEvent(e); return !!document.querySelector(':target'); }", CARD % k)
        R.check(not prevented, 'Select: Ctrl-click is left to the link (a new tab with the sheet), and selects nothing')
        other = next(t_ for t_, _, _ in F['types'] if t_ != both['type']); left = [m['id'] for m in I if m['type'] == other]
        press(pg, k); pg.click('.filter-pill[data-k="type"][data-v="%s"]' % other); pg.wait_for_timeout(120)
        d = pg.evaluate("() => [!!document.querySelector(':target'), location.hash, [...document.querySelectorAll('.sp-panel')].filter(p => getComputedStyle(p).display !== 'none').map(p => p.dataset.id), document.querySelectorAll('.card-cell.is-pin').length]")
        R.check(d == [False, '', [left[0]], 0] and pg.evaluate(CTX)[1] == BD['multiversal'], 'Select: a filter that hides the selected item clears the selection and its backdrop; the spotlight shows the first item left', d)
        pg.fill('#search', 'zzzz'); pg.wait_for_timeout(80); R.check(pg.is_visible('.sp-none') and pg.inner_text('.sp-none') == 'No item matches.' and pg.evaluate("() => [...document.querySelectorAll('.sp-panel')].every(p => getComputedStyle(p).display === 'none')"), 'Select: when no item is left the spotlight says so')
        h_ = next(m for m in I if m['backdrop'] and m['creators'])
        pg.goto(S.base + P + '#' + h_['id']); L.ready(pg)
        R.check(pg.evaluate(PANEL, h_['id']) and pg.get_attribute(CARD % h_['id'], 'aria-pressed') == 'true' and pg.evaluate('scrollY') == 0 and pg.evaluate(CTX)[:2] == ['multiversal', bd(h_)], 'Select: items.html#%s opens with that item selected, at the top of the page, over its home universe\u2019s backdrop' % h_['id'])
        hrefs = pg.evaluate("id => { const p = document.querySelector('.sp-panel[data-id=\"' + id + '\"]'); return [p.querySelector('.sp-open').getAttribute('href'), p.querySelector('.si-by:not(.it-bf)').getAttribute('href')]; }", h_['id'])
        found_href = pg.evaluate("id => document.querySelector('.sp-panel[data-id=\"' + id + '\"] .si-by.it-bf').getAttribute('href')", both['id'])
        with pg.expect_navigation(): pg.click('.sp-panel[data-id="%s"] .sp-open' % h_['id'])
        R.check(hrefs == [h_['href'], 'champions/%s.html' % h_['creators'][0]['slug']] and found_href == both['found'][0]['href'] and (root / found_href).is_file() and pg.url.endswith(h_['href']), 'Select: Open sheet leads to the sheet, Created by to the Champion, Found on to the battlefield', [hrefs, found_href])
        pg.go_back(); L.ready(pg); R.check(pg.evaluate(PANEL, h_['id']) and pg.url.endswith('#' + h_['id']), 'Select: Back from the sheet returns with the same item selected'); c.close()
        c, pg = page(390, 844, P + '#' + ids[-1]); pg.wait_for_timeout(300)
        R.check(pg.evaluate(PANEL, ids[-1]) and pg.get_attribute('#spotlight', 'aria-modal') == 'true', 'Select, phone: items.html#%s opens with the bottom sheet up' % ids[-1])
        pg.set_viewport_size({'width': 1200, 'height': 844}); pg.wait_for_timeout(250)
        d = pg.evaluate("() => [document.getElementById('spotlight').getAttribute('aria-modal'), document.getElementById('main').inert, document.getElementById('scrim').hidden, getComputedStyle(document.getElementById('spotlight')).position]")
        R.check(d == [None, False, True, 'sticky'] and pg.evaluate(PANEL, ids[-1]), 'Select: turning the phone sideways past 1000px puts the sheet back in its column, still selected', d); c.close()
        if tile:
            c, pg = page(2000, 1100); press(pg, tile['id'])
            d = pg.evaluate("id => { const p = document.querySelector('.sp-panel[data-id=\"' + id + '\"]'), c = document.querySelector('.card-cell[data-id=\"' + id + '\"]'); return [p.querySelectorAll('.sp-art img').length, p.querySelector('.it-tile-l').textContent, p.querySelector('.sp-credit').textContent.trim(), c.querySelectorAll('.champion-image img').length, c.querySelector('.it-tile span').textContent]; }", tile['id'])
            R.check(d == [0, tile['letters'], 'No picture yet', 0, tile['letters']], 'Select: an item whose picture has no credit shows a lettered tile on its card and in the spotlight, with "No picture yet" (%s)' % tile['name'], d); c.close()

    if 'music' in want:
        c = context(1500, 900, init=L.PREF % 'false'); pg = c.new_page()
        pg.add_init_script("window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.apply(this, arguments); };")
        pg.goto(S.base + P); L.ready(pg); press(pg, homed['id']); pg.click('.filter-pill[data-k="type"][data-v="%s"]' % homed['type']); pg.fill('#search', homed['name'][:3]); pg.keyboard.press('Escape'); pg.wait_for_timeout(1200)
        R.check(not pg.evaluate('window.__plays') and not pg.evaluate(L.STATE)['playing'], 'Index, music off: nothing plays, with presses, filters and keys'); c.close()
        amb = (root / 'lore/data/ambience.js').read_text(encoding='utf-8')
        need = [x for x in re.findall(r"file: '([^']+)'", amb) if '/dragon-ball' in x or 'champion-themes/krillin.' in x or '/multiversal.' in x or '/sonic-the-hedgehog.' in x]
        if len(need) < 4 or not all((root / x).is_file() for x in need) or 'senzu-bean' not in by_id or 'chaos-emerald' not in by_id:
            R.note('Index, music on: not run, the audio files are not in this copy (%s)' % ', '.join(need or ['none found']))
        else:
            c = context(1500, 900, init=L.PREF % 'true'); pg = c.new_page()
            play = lambda t_: pg.wait_for_function("t => window.ArchiveMusic && ArchiveMusic.state().playing && ArchiveMusic.state().track === t && ArchiveMusic.state().time > 0.3", arg=t_, timeout=20000)
            def step(sel, track, what):
                with pg.expect_navigation(): pg.click(sel)
                try: play(track); now = pg.evaluate(L.STATE)
                except Exception: now = pg.evaluate("() => window.ArchiveMusic && ArchiveMusic.state()")
                R.check(bool(now) and now['track'] == track and now['playing'], what, now)
            pg.goto(S.base + 'champions/krillin.html'); play('champion-krillin'); pg.wait_for_timeout(1500)
            step('.cs-ent[href$="senzu-bean.html"]', 'dragon-ball', 'Music on: Krillin\u2019s sheet > Senzu Bean\u2019s sheet: the music carries on, with Dragon Ball\u2019s theme')
            pg.wait_for_timeout(1500)
            step('.cs-crumbs a[href$="items.html"]', 'multiversal', 'Senzu Bean\u2019s sheet > items.html, by the breadcrumb: the music carries on, with Multiversal\u2019s theme')
            pg.wait_for_timeout(1500); before = pg.evaluate(L.STATE)
            press(pg, 'senzu-bean'); pg.wait_for_timeout(1500); b1 = pg.evaluate(CTX)[1]; press(pg, 'chaos-emerald'); pg.wait_for_timeout(1500); now = pg.evaluate(L.STATE)
            R.check(now['track'] == 'multiversal' and now['playing'] and now['time'] > before['time'] + 2 and 'dragon-ball' in b1 and 'sonic-the-hedgehog' in pg.evaluate(CTX)[1], 'On items.html: selecting items changes the backdrop (Dragon Ball\u2019s, then Sonic the Hedgehog\u2019s) and never the track, which plays on', [before, now, b1])
            step('.sp-panel[data-id="chaos-emerald"] .sp-open', 'sonic-the-hedgehog', 'items.html > Chaos Emerald\u2019s sheet, by Open sheet: Sonic the Hedgehog\u2019s theme')
            c.close()


def main():
    a = C.args(lambda ap: (ap.add_argument('--fonts'), ap.add_argument('--only', default=''), ap.add_argument('--pages', default='sheets,index')))
    want = set(a.only.split(',')) if a.only else set('links nojs layout files contrast keys music tips filters select'.split())
    index_want = want
    if 'sheets' not in a.pages: want = set()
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
        if 'tips' in want: sheet_tips.run(R, S, root, context, [(m['name'], m['href']) for m in I], 'item')
        if 'index' in a.pages: index_tests(R, S, a, root, M, context, index_want)
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    sys.exit(main())
