"""
test_summons.py - summons.html and the summon sheets in a real browser (2026-12-23, summons pages rework)

  python test_summons.py [--root SITE] [--fonts DIR] [--only layout,music] [--pages index|sheets]

Needs Playwright (see tools/roster/README.md). Serves the site with tools/p4/range_server.py. It borrows
test_link_pages.py's helpers and sync_summons.py's model. Whether the pages say what the data says is
tools/roster/check_roster.js's job; this is what only a browser can tell. The first list is the sheets (part 1),
the second summons.html (part 2); --only takes names from both.

links     every link on every sheet leads to a file, and to an id that exists when it has a #
nojs      with JavaScript off every sheet has the same words, the full description and the bar's menu open, and there
          is no backdrop or player
layout    all 11 sheets at 2000, 1500, 1100, 1000, 999, 640, 390 and 320px: nothing wider than the window, nothing cut
          off, the bar on one row; the side column beside the kit from 1000px, one column under it with the kit before
          the stats; only the stats the summon has; the end clear of the music pill and the credit button
files     no request to the site fails, no page error; the art is there; each sheet shows its summoner's own backdrop
          (the one their Champion sheet shows), credited
contrast  text against the real pixels behind it: every sheet, top and end, at 2000 and 390px, over its summoner's
          backdrop, then one sheet over each of the ten universe backdrops, which a summoner without a backdrop of their
          own would get (roster a11y.py's method); nothing under 10px
keys      headings, names of links, skip link, visible focus on every tab stop, the phone menu, 40px targets on phones
music     off: nothing plays. On: a Champion's sheet > their summon's sheet > the next summon keeps the music going
          and back to the Champion (needs the audio files; without them it says so and is skipped)
tips      a status named in quotes is a term and js/term-tips.js opens its box (sheet_tips.py): every term on every sheet
          by hover (2000px), by keyboard (1100px) and by tap (390 and 320px) shows the status's name, tier and effect as
          data/statuses.js has them, inside the window; a second tap and Esc close it; contrast with each box open;
          40px press areas; without JavaScript the same words, the tier's colour and no box; both files load

summons.html:
links     every link leads to a file; every card's link is its sheet
nojs      with JavaScript off: the 11 cards are links to their sheets, the page says so in one line, the count reads
          11 / 11, and the search box, the filters and the spotlight are not shown
layout    thirteen widths from 2000 to 320px: nothing wider than the window, no name cut off or over a badge, cards never
          under 148px wide and never more than six a row (three a row on phones, two under 347px), in roster order; on
          phones the universe mark and the role badge 4px or more apart at every width, for every role (card_marks.py);
          the rail from 1500px,
          behind Filters under it; the spotlight 380, 350 or 300px wide and inside the window; the end clear of the pill
files     no failed request, no page error, every picture loads; nothing selected shows the Multiversal backdrop, a
          selected summon its summoner's own, and the page's universe (its music) stays Multiversal
contrast  text on the real pixels at 2000, 1100 and 390px: nothing selected, each of the 11 summons selected (the
          backdrop changes; on phones the bottom sheet is open), the filter drawer open, filters pressed, no results
keys      headings, names, every toggle's state, tab order and visible focus; a card answers to Enter and Space;
          Esc clears and focus returns to the card; the drawer and the phone's sheet keep Tab inside, close with Esc and
          hand focus back; 40px targets at 390 and 320px
filters   every pill pressed alone leaves the cards its count says, and they are the right ones; with any pill pressed,
          every other pill's number is what pressing it too would leave (all pairs); search by every summon's name and
          every summoner's name; chips, Clear all, no results, the find box; filters live in the address and come back
select    a press shows that summon's panel and makes it the page's :target, with no scroll and no new history entry;
          a second press, Esc and the close button clear it; Ctrl-click is left to the link; summons.html#<slug> opens
          selected; filtering the selected summon away clears it; Open sheet and Summoned by lead where they say
music     off: nothing plays. On: a Champion's sheet > their summon's sheet > summons.html keeps the music going, into
          Multiversal's theme, and selecting a summon there changes the backdrop but never the track
"""
import re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE.parent / 'roster'), str(HERE)]
import phase1_common as C, a11y as A, sync_summons
import test_link_pages as L, sheet_tips, card_marks
from playwright.sync_api import sync_playwright

WIDTHS = [(2000, 1100), (1500, 900), (1100, 900), (1000, 900), (999, 900), (640, 900), (390, 844), (320, 568)]
WORDS = "() => document.querySelector('.cs-root').textContent.replace(/\\s+/g, ' ').trim()"
HIDE_PLAYER = '.axm-pill, .axa-credit { visibility: hidden }'


# ---------------------------------------------------------------- summons.html (part 2)
TWO_UNDER = 347          # summons.html shows two cards a row in a window narrower than this (css/entity-index.css; the badge is a role)
IWIDTHS = [(2000, 1100), (1722, 1000), (1560, 900), (1500, 900), (1499, 900), (1280, 900), (1279, 900), (1100, 900), (1000, 900), (999, 900), (640, 900), (390, 844), (320, 568)]
SHOWN = "() => [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => !c.hidden).map(c => c.dataset.id)"
CARD = '.card-cell[data-id="%s"] a'
PANEL = "id => { const p = document.querySelector('.sp-panel[data-id=\"' + id + '\"]'); return !!p && getComputedStyle(p).display !== 'none' && getComputedStyle(document.getElementById('spotlight')).visibility !== 'hidden'; }"

def index_tests(R, S, a, root, M, context, want):
    S_, F, P = M['summons'], M['filter'], 'summons.html'
    ids = [m['id'] for m in S_]; N = len(S_); by_id = {m['id']: m for m in S_}
    html = (root / P).read_text(encoding='utf-8')
    # what each pill should leave, worked out here from the model
    pills = [('role', r, lambda m, r=r: m['role'] == r, n) for r, _, n in F['roles']] + [('uni', u, lambda m, u=u: m['by']['universe'] == u, n) for u, _, _, n in F['universes']] \
          + [('dur', d, lambda m, d=d: m['duration'] == d, n) for d, n in F['durations']] + [('tag', t_, lambda m, t_=t_: t_ in m['tag_names'], n) for _, _, ts in F['cats'] for t_, n in ts]
    def page(w, h, url=P, **k):
        c = context(w, h, has_touch=w < 700, **k); pg = c.new_page(); pg.goto(S.base + url); L.ready(pg); return c, pg
    press = lambda pg, sid: (pg.click(CARD % sid), pg.wait_for_timeout(120))
    def open_rail(pg):
        if pg.evaluate("() => !matchMedia('(min-width: 1500px)').matches && !document.getElementById('filter-panel').classList.contains('open')"): pg.click('#filter-toggle'); pg.wait_for_timeout(260)
    unfold = "() => document.querySelectorAll('.fold-head[aria-expanded=\"false\"]').forEach(h => h.click())"

    if 'links' in want:
        bad = []; hrefs = re.findall(r'<a [^>]*?href="([^"]+)"', html)
        for h in hrefs:
            if re.match(r'https?:', h): continue
            u, _, frag = h.partition('#')
            if u and not (root / u).is_file(): bad.append(h)
            if frag and (' id="%s"' % frag) not in ((root / u).read_text(encoding='utf-8') if u else html): bad.append(h)
        cards = re.findall(r'<a class="champion-card" href="([^"]+)"', html)
        R.check(not bad and len(hrefs) > 40, 'Index links: all %d links on summons.html lead somewhere' % len(hrefs), bad[:6])
        R.check(cards == [m['href'] for m in S_], 'Index links: the %d cards link to the sheets, in roster order' % N, cards[:3])

    if 'nojs' in want:
        on, off = context(1100, 900), context(1100, 900, java_script_enabled=False); x, y = on.new_page(), off.new_page(); x.goto(S.base + P); y.goto(S.base + P)
        names = "() => [...document.querySelectorAll('.champion-card')].map(a => a.querySelector('.nm-main').textContent + ' / ' + a.querySelector('.nm-sub').textContent + ' > ' + a.getAttribute('href'))"
        R.check(x.evaluate(names) == y.evaluate(names) and len(y.evaluate(names)) == N, 'No JavaScript: the same %d cards, each a link to its sheet' % N)
        R.check(y.is_visible('.noscript-note') and 'JavaScript' in y.inner_text('.noscript-note') and y.inner_text('.count-badge').replace('\u00a0', ' ').strip().startswith('%d / %d' % (N, N)), 'No JavaScript: the page says so in one line, and the count reads %d / %d' % (N, N), y.inner_text('.count-badge'))
        R.check(not y.is_visible('#search') and not y.is_visible('#filter-toggle') and not y.is_visible('#filter-panel') and not y.is_visible('#spotlight'), 'No JavaScript: no search box, Filters button, rail or spotlight is shown')
        with y.expect_navigation(): y.click(CARD % 'nagini')
        R.check(y.url.endswith('summons/nagini.html'), 'No JavaScript: a card opens its sheet', y.url)
        y.goto(S.base + P + '#hover-pod'); R.check(not y.is_visible('#spotlight') and y.evaluate('scrollY') == 0, 'No JavaScript: summons.html#hover-pod shows the page as it is, at the top')
        y.set_viewport_size({'width': 390, 'height': 844}); y.goto(S.base + P)
        g = y.evaluate("() => ({ sw: document.documentElement.scrollWidth - innerWidth, cols: new Set([...document.querySelectorAll('.card-cell')].map(c => Math.round(c.getBoundingClientRect().left))).size })")
        R.check(g['sw'] <= 0 and g['cols'] == 3, 'No JavaScript, 390px: three cards a row, nothing wider than the window', g)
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
                return n.top < b.bottom + 2 || u.right > b.left - 1 || n.left < k.left - 0.5 || n.right > k.right + 0.5 || m.scrollWidth > m.clientWidth + 1 || [...c.querySelectorAll('.nm-main, .nm-sub')].some(s => box(s).bottom > k.bottom); }).map(c => c.dataset.id);
              const rail = q('#filter-panel'), sp = q('#spotlight'), tb = box(q('#toolbar')), nav = [...document.querySelectorAll('.site-nav a')].filter(vis).map(e => Math.round(box(e).top));
              const first = { railTop: Math.round(box(rail).top), spTop: Math.round(box(sp).top), spBottom: Math.round(box(sp).bottom), spW: Math.round(box(sp).width), spVis: vis(sp), railVis: vis(rail) && box(rail).left >= 0, railW: Math.round(box(rail).width),
                              filtersBtn: vis(q('#filter-toggle')), search: Math.round(box(q('#search')).width), tbRows: new Set([...q('.toolbar-inner').children].filter(vis).map(e => Math.round(box(e).top + box(e).height / 2))).size };
              window.scrollTo(0, 1e6);
              const last = Math.max(...cells.map(c => box(c).bottom)), pill = box(q('.axm-pill')), cr = box(q('.axa-credit'));
              return { sw: document.documentElement.scrollWidth - W, over, n: cells.length, cols: lefts.length, minW: Math.min(...cells.map(c => box(c).width)), inOrder: tops.every((t, i) => !i || t >= tops[i - 1]), clash, first, bar: box(q('.site-bar')).height, navRows: new Set(nav).size,
                       room: Math.min(pill.top, cr.top) - last, tb: Math.round(tb.height), H: innerHeight, pillTop: Math.round(pill.top), spBottomEnd: Math.round(box(sp).bottom), spTopEnd: Math.round(box(sp).top), tbBottomEnd: Math.round(box(q('#toolbar')).bottom) };
            }""")
            f = g['first']
            R.check(g['sw'] <= 0 and not g['over'], '%dpx index: nothing wider than the window' % w, [g['sw'], g['over'][:4]])
            R.check(not g['clash'], '%dpx index: on every card the name is whole, inside the card and clear of the role badge; the universe mark is clear of the badge' % w, g['clash'])
            R.check(g['bar'] <= 60 and g['navRows'] <= 1 and f['tbRows'] == 1, '%dpx index: the site bar and the toolbar are one row each' % w, [g['bar'], g['navRows'], f['tbRows']])
            if w >= 1000:
                R.check(g['n'] == N and g['minW'] >= 148 and g['cols'] <= 6 and g['inOrder'], '%dpx index: %d cards a row, %dpx wide (never under 148px, never more than six), in roster order' % (w, g['cols'], g['minW']), g)
                R.check(f['spVis'] and f['spW'] == (380 if w >= 1500 else 350 if w >= 1280 else 300) and f['spBottom'] <= g['H'] and g['spBottomEnd'] <= g['pillTop'] and g['spTopEnd'] >= g['tbBottomEnd'],
                        '%dpx index: the spotlight is %dpx wide, inside the window at the top of the page, and under the toolbar and above the music pill at its end' % (w, f['spW']), [f, g['spBottomEnd'], g['pillTop'], g['spTopEnd'], g['tbBottomEnd']])
            else:
                cols = 3 if w >= TWO_UNDER else 2
                R.check(g['n'] == N and g['cols'] == cols and g['inOrder'] and not f['spVis'], '%dpx index: %s cards a row in roster order, and no spotlight until a card is pressed' % (w, 'three' if cols == 3 else 'two'), g)
            R.check((f['railVis'] and not f['filtersBtn'] and f['railW'] == 268) if w >= 1500 else (not f['railVis'] and f['filtersBtn']), '%dpx index: %s' % (w, 'the filter rail, 268px, beside the cards' if w >= 1500 else 'the filters are behind the Filters button'), f)
            R.check(g['room'] >= 4 and f['search'] >= 110, '%dpx index: the last row clears the music pill and the credit button; the search box is %dpx' % (w, f['search']), [g['room'], f['search']])
            c.close()
        # the universe mark and the role badge on phone cards, at every width and for every role a summon could have
        c, pg = page(999, 800); card_marks.run(R, pg, S.base, P, sync_summons.ROLES, 'role', TWO_UNDER); c.close()
        c, pg = page(2000, 700); press(pg, 'bar-counter')
        g = pg.evaluate("() => { const s = document.getElementById('spotlight'); return [s.scrollHeight > s.clientHeight, Math.round(s.getBoundingClientRect().bottom), innerHeight]; }")
        R.check(g[0] and g[1] <= g[2], 'A short window (2000 x 700): a tall spotlight scrolls inside itself and stays in the window', g); c.close()

    if 'files' in want:
        c = context(1500, 900); pg = c.new_page(); fails, errs, wrong, art = [], [], [], []
        pg.on('response', lambda r: r.status >= 400 and r.url.startswith(S.base) and fails.append((r.status, r.url)))
        pg.on('requestfailed', lambda r: r.url.startswith(S.base) and 'ERR_ABORTED' not in str(r.failure) and fails.append((r.failure, r.url)))
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto(S.base + P, wait_until='load'); L.ready(pg)
        ctx = "() => { const c = ArchiveAmbience.context(location.href); return [c.universe, c.backdrop && c.backdrop.src, !!(c.backdrop && c.backdrop.credit)]; }"
        got = pg.evaluate(ctx); R.check(got == ['multiversal', 'images/backdrops/multiversal.webp', True], 'Index backdrop: Multiversal\u2019s, credited, with nothing selected', got)
        for m in S_:
            press(pg, m['id']); got = pg.evaluate(ctx)
            if got != ['multiversal', 'images/backdrops/champions/%s.webp' % m['by']['slug'], True]: wrong.append((m['id'], got))
            pg.wait_for_timeout(250)
            art += [(m['id'], x) for x in pg.evaluate("() => [...document.querySelectorAll('.sp-panel img, #flat-grid img')].filter(i => i.getClientRects().length && (!i.complete || !i.naturalWidth)).map(i => i.getAttribute('src'))")]
        shown = pg.evaluate("() => getComputedStyle(document.querySelector('.axa-bd')).display !== 'none' && [...document.querySelectorAll('.axa-bd *')].some(e => /champions\\/femme-soule\\.webp/.test(e.src || getComputedStyle(e).backgroundImage))")
        R.check(not wrong and shown, 'Index backdrop: a selected summon shows its summoner\u2019s own, credited (all %d), and the page\u2019s universe stays Multiversal' % N, wrong[:4] or shown)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(150); R.check(pg.evaluate(ctx)[1] == 'images/backdrops/multiversal.webp', 'Index backdrop: back to Multiversal\u2019s when the selection is cleared')
        R.check(not fails, 'Index files: no request to the site fails, selecting every summon', fails[:6]); R.check(not errs, 'Index files: no page or console errors', errs[:4]); R.check(not art, 'Index files: every picture loads', art[:4]); c.close()

    if 'contrast' in want:
        for w, h in ((2000, 1100), (1100, 900), (390, 844)):
            c, pg = page(w, h); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE_PLAYER); A.contrast_pass(pg, R, 'Index, %dpx, nothing selected' % w)
            for m in S_:
                press(pg, m['id']); pg.wait_for_timeout(700 if w >= 1000 else 420); A.contrast_pass(pg, R, 'Index, %dpx, %s selected (%s\u2019s backdrop)' % (w, m['name'], m['by']['name']))
                if w < 1000:
                    pg.evaluate("() => { const s = document.getElementById('spotlight'); s.scrollTop = s.scrollHeight; }"); pg.wait_for_timeout(80); A.contrast_pass(pg, R, 'Index, %dpx, %s: the end of the bottom sheet' % (w, m['name']))
                    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            open_rail(pg); pg.evaluate(unfold); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, the filters%s, every group open' % (w, '' if w >= 1500 else ' drawer'))
            pg.click('.filter-pill[data-k="role"][data-v="Booster"]'); pg.click('.filter-pill[data-k="tag"][data-v="Mobile"]'); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, two pills pressed (dimmed pills included)' % w)
            if w < 1500: pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            A.contrast_pass(pg, R, 'Index, %dpx, filtered: the chips and the cards left' % w)
            pg.fill('#search', 'zzzz'); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'Index, %dpx, no results' % w); c.close()
        c = context(1100, 900, java_script_enabled=False); pg = c.new_page(); pg.goto(S.base + P); A.contrast_pass(pg, R, 'Index without JavaScript, 1100px'); c.close()

    if 'keys' in want:
        c, pg = page(2000, 1100)
        hs = pg.evaluate("() => [...document.querySelectorAll('h1,h2,h3,h4')].filter(h => h.getClientRects().length).map(h => h.tagName + ' ' + h.textContent.trim())")
        R.check([x for x in hs if x.startswith('H1')] == ['H1 Summons'] and 'H2 Filters' in hs and 'H2 All summons, in roster order' in hs and 'H2 ' + S_[0]['name'] in hs and 'H3 Summoned by' in hs and 'H3 Stats' in hs, 'Index headings: one h1; Filters, the grid and the summon in the spotlight are h2, its sections h3', hs)
        st = pg.evaluate("""() => { const bad = [], un = [];
          document.querySelectorAll('.filter-pill, .champion-card').forEach(e => { if (!e.hasAttribute('aria-pressed')) bad.push(e.className); });
          document.querySelectorAll('.fold-head, #filter-toggle').forEach(e => { if (!e.hasAttribute('aria-expanded')) bad.push(e.className); });
          document.querySelectorAll('a[href], button, input').forEach(e => { if (!(e.getAttribute('aria-label') || e.textContent || '').trim()) un.push(e.id || e.className); });
          return { bad, un, n: document.querySelectorAll('.filter-pill, .champion-card, .fold-head').length, roles: [...document.querySelectorAll('.champion-card')].every(a => a.getAttribute('role') === 'button') }; }""")
        R.check(not st['bad'] and st['roles'] and st['n'] > 50, 'Index: every pill, fold and card says its state (%d of them); a card is a button' % st['n'], st['bad'][:5]); R.check(not st['un'], 'Index: every link, button and input has a name', st['un'][:5])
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
        R.check(not none and len(order) > 60, 'Index keyboard: %d tab stops, every one with a visible focus' % len(order), none[:6])
        for key in ('Enter', 'Space'):
            pg.focus(CARD % 'dark-rider'); pg.keyboard.press(key); pg.wait_for_timeout(120)
            ok = pg.evaluate(PANEL, 'dark-rider') and pg.get_attribute(CARD % 'dark-rider', 'aria-pressed') == 'true' and pg.evaluate("() => document.activeElement.closest('.card-cell').dataset.id") == 'dark-rider'
            pg.keyboard.press('Escape'); pg.wait_for_timeout(120)
            R.check(ok and pg.get_attribute(CARD % 'dark-rider', 'aria-pressed') == 'false' and pg.evaluate("() => document.activeElement.closest('.card-cell').dataset.id") == 'dark-rider' and not pg.evaluate("() => !!document.querySelector(':target')"),
                    'Index keyboard: %s on a card selects it and focus stays on the card; Esc clears it, focus still on the card' % key)
        c.close()
        # the drawer (1100px) and the phone's sheet (390px): modal, Tab stays inside, Esc closes, focus goes back
        c, pg = page(1100, 900); pg.focus('#filter-toggle'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
        d = pg.evaluate("() => { const r = document.getElementById('filter-panel'); return [r.getAttribute('role'), r.getAttribute('aria-modal'), document.activeElement.id, document.getElementById('main').inert, document.querySelector('.site-bar').inert, document.getElementById('spotlight').inert, document.getElementById('filter-toggle').getAttribute('aria-expanded'), !document.getElementById('scrim').hidden]; }")
        R.check(d == ['dialog', 'true', 'filter-close', True, True, True, 'true', True], 'Drawer: Filters opens a modal dialog, focus on its close button, the page behind inert', d)
        inside = True
        for _ in range(70):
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
        c, pg = page(390, 844); pg.tap(CARD % 'nagini'); pg.wait_for_timeout(350)
        d = pg.evaluate("() => { const s = document.getElementById('spotlight'), r = s.getBoundingClientRect(); return [s.getAttribute('role'), s.getAttribute('aria-modal'), document.activeElement.className, document.getElementById('main').inert, !document.getElementById('scrim').hidden, Math.round(r.bottom) === innerHeight, r.top >= 0, s.getAttribute('aria-label')]; }")
        R.check(d == ['dialog', 'true', 'sp-name', True, True, True, True, 'Summon spotlight: Nagini'], 'Phone: a tap on a card raises the spotlight as a modal bottom sheet, focus on the summon\u2019s name', d)
        inside = True
        for _ in range(12):
            pg.keyboard.press('Tab'); inside = inside and pg.evaluate("() => !!document.activeElement.closest('#spotlight')")
        R.check(inside, 'Phone sheet: Tab stays inside it')
        open_btn = pg.evaluate("() => { const s = document.getElementById('spotlight').getBoundingClientRect(), b = document.querySelector('.sp-panel[data-id=\"nagini\"] .sp-open').getBoundingClientRect(); return b.bottom <= innerHeight && b.top >= s.top && b.height >= 44; }")
        R.check(open_btn, 'Phone sheet: Open sheet stays at the bottom of the sheet, 44px tall')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(350)
        d = pg.evaluate("() => [document.activeElement.closest('.card-cell') && document.activeElement.closest('.card-cell').dataset.id, document.getElementById('main').inert, document.getElementById('scrim').hidden, getComputedStyle(document.getElementById('spotlight')).visibility, !!document.querySelector(':target')]")
        R.check(d == ['nagini', False, True, 'hidden', False], 'Phone sheet: Esc lowers it and focus goes back to the card', d)
        pg.tap(CARD % 'hover-pod'); pg.wait_for_timeout(350); pg.tap('.sp-panel[data-id="hover-pod"] .sp-close'); pg.wait_for_timeout(350); a1 = pg.evaluate("() => !document.querySelector(':target')")
        pg.tap(CARD % 'hover-pod'); pg.wait_for_timeout(350); pg.touchscreen.tap(195, 30); pg.wait_for_timeout(350)
        R.check(a1 and pg.evaluate("() => !document.querySelector(':target') && document.getElementById('scrim').hidden"), 'Phone sheet: the close button and a tap outside lower it too')
        for w, h in ((390, 844), (320, 568)):
            pg.set_viewport_size({'width': w, 'height': h}); pg.goto(S.base + P); L.ready(pg); t1 = pg.evaluate(A.TARGETS, True)
            pg.click('#filter-toggle'); pg.wait_for_timeout(300); pg.evaluate(unfold); t2 = pg.evaluate(A.TARGETS, True); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            pg.tap(CARD % 'bar-counter'); pg.wait_for_timeout(350); t3 = pg.evaluate(A.TARGETS, True)
            R.check(not t1['bad'] and not t2['bad'] and not t3['bad'], '%dpx phone index: every target is 40px or more: the page (%d), the open drawer (%d), the open sheet (%d)' % (w, t1['n'], t2['n'], t3['n']), (t1['bad'] + t2['bad'] + t3['bad'])[:6])
        c.close()

    if 'filters' in want:
        c, pg = page(2000, 1100); pg.evaluate(unfold)
        sel = lambda k, v: '.filter-pill[data-k="%s"][data-v="%s"]' % (k, v)
        got = pg.evaluate("() => [...document.querySelectorAll('.filter-pill')].map(b => [b.dataset.k, b.dataset.v, +b.querySelector('.pill-n').textContent])")
        R.check(got == [[k, v, n] for k, v, _, n in pills] and all(n > 0 for _, _, _, n in pills), 'Filters: %d pills, each for something a summon has, in the model\u2019s order with its count' % len(pills), got[:4])
        bad = []
        for k, v, f, n in pills:
            pg.click(sel(k, v)); shown = pg.evaluate(SHOWN); want_ids = [m['id'] for m in S_ if f(m)]
            st = pg.evaluate("s => { const b = document.querySelector(s); return [b.getAttribute('aria-pressed'), b.classList.contains('active'), document.getElementById('count').textContent, document.querySelectorAll('#active-chips .chip').length]; }", sel(k, v))
            if shown != want_ids or len(shown) != n or st != ['true', True, str(n), 1]: bad.append((k, v, n, shown, st))
            pg.click(sel(k, v))
        R.check(not bad and pg.evaluate(SHOWN) == ids, 'Filters: every pill pressed alone leaves exactly the cards its count says (%d pills), in roster order; pressed again, all %d are back' % (len(pills), N), bad[:3])
        pairs = pg.evaluate("""() => { const P = [...document.querySelectorAll('.filter-pill')], left = () => [...document.querySelectorAll('#flat-grid .card-cell')].filter(c => !c.hidden).length, bad = []; let n = 0;
          P.forEach(a => { a.click(); const before = left(); P.forEach(b => { if (a === b) return; const says = +b.querySelector('.pill-n').textContent, zero = b.classList.contains('is-zero'), lab = b.getAttribute('aria-label'); b.click(); const after = left(); b.click(); n++;
            const is = a.dataset.k === b.dataset.k && a.dataset.k !== 'tag' ? after - before : after;      // beside a pressed pill of its own any-of group, a pill says what it adds
            if (says !== is || zero !== (is === 0) || !lab.endsWith(', ' + is + (is === 1 ? ' summon' : ' summons'))) bad.push([a.dataset.v, b.dataset.v, says, is, lab]); }); a.click(); });
          return { n, bad: bad.slice(0, 5) }; }""")
        R.check(not pairs['bad'] and pairs['n'] == len(pills) * (len(pills) - 1), 'Filters: with any pill pressed, every other pill\u2019s number (and its spoken name) is what pressing it too leaves (beside a pressed role, universe or duration: what it adds), dimmed at 0: all %d pairs' % pairs['n'], pairs['bad'])
        # any-of inside roles, universes and durations; all-of for tags
        pg.click(sel('role', 'Striker')); pg.click(sel('role', 'Blaster')); a1 = pg.evaluate(SHOWN) == [m['id'] for m in S_ if m['role'] in ('Striker', 'Blaster')]
        pg.click('#clear-filters'); pg.click(sel('tag', 'Mobile')); pg.click(sel('tag', 'Mount')); a2 = pg.evaluate(SHOWN) == [m['id'] for m in S_ if 'Mobile' in m['tag_names'] and 'Mount' in m['tag_names']]
        act = pg.evaluate("() => [document.querySelector('.filter-sec[data-sec=tag] > .fold-head .fold-active').textContent, document.querySelector('.filter-cat[data-cat=Movement] .fold-active').textContent, document.querySelectorAll('#active-chips .chip').length]")
        pg.click('#active-chips .chip'); a3 = pg.evaluate("() => document.querySelectorAll('#active-chips .chip').length") == 1; pg.click('#clear-filters')
        R.check(a1 and a2 and act == ['2', '2', 2] and a3 and pg.evaluate(SHOWN) == ids, 'Filters: two roles match either, two tags match both; each group counts its pressed pills; a chip removes its filter; Clear all puts every card back', [a1, a2, act, a3])
        # search
        bad = []
        for m in S_:
            for q, exp in ((m['name'], [x['id'] for x in S_ if m['name'].lower() in (x['name'] + '\n' + x['by']['name']).lower()]), (m['by']['name'].upper(), [x['id'] for x in S_ if m['by']['name'].lower() in (x['name'] + '\n' + x['by']['name']).lower()])):
                pg.fill('#search', q); got = pg.evaluate(SHOWN)
                if got != exp or m['id'] not in got: bad.append((q, got, exp))
        R.check(not bad, 'Search: every summon by its name and by its summoner\u2019s name, in any case (%d searches)' % (2 * N), bad[:3])
        pg.fill('#search', 'patron'); a1 = pg.evaluate(SHOWN) == [i for i in ids if i.startswith('patronus')]; pg.fill('#search', 'zzzz'); pg.wait_for_timeout(50)
        nr = pg.evaluate("() => [document.getElementById('no-results').hidden, document.getElementById('count').textContent]"); pg.click('#clear-everything')
        R.check(a1 and nr == [False, '0'] and pg.evaluate(SHOWN) == ids and pg.evaluate("() => document.getElementById('search').value === '' && document.activeElement.id === 'search'"), 'Search: part of a name works; nothing found says so, and its button clears the search and puts every card back', [a1, nr])
        pg.wait_for_timeout(700); R.check(pg.inner_text('#summons-status') == '%d summons shown' % N, 'Filters: the new count is announced to screen readers', pg.inner_text('#summons-status'))
        # the find box
        pg.goto(S.base + P); L.ready(pg); pg.fill('#filter-find', 'reposition')
        fd = pg.evaluate("() => [[...document.querySelectorAll('.filter-pill')].filter(b => b.getClientRects().length).map(b => b.dataset.v), [...document.querySelectorAll('.filter-sec, .filter-cat')].filter(g => g.getClientRects().length).map(g => g.dataset.sec || g.dataset.cat)]")
        pg.fill('#filter-find', 'qqq'); none = pg.is_visible('#filter-find-none'); pg.fill('#filter-find', '')
        back = pg.evaluate("() => [...document.querySelectorAll('.filter-cat > .fold-head')].map(h => h.getAttribute('aria-expanded'))")
        R.check(fd[0] == ['Ally Reposition', 'Enemy Reposition'] and fd[1] == ['tag', 'Movement'] and none and back == ['true'] + ['false'] * (len(back) - 1), 'Find a filter: narrows the pills, opens their group, hides empty groups, says when nothing matches, and puts the folds back', [fd, none, back])
        # the address
        h0 = pg.evaluate('history.length'); pg.fill('#search', 'a'); pg.click(sel('role', 'Booster')); pg.click(sel('uni', 'dragon-ball')); pg.click(sel('tag', 'Mount')); press(pg, 'hover-pod')
        url = pg.url; shown = pg.evaluate(SHOWN)
        R.check('q=a' in url and 'role=Booster' in url and 'uni=dragon-ball' in url and 'tag=Mount' in url and url.endswith('#hover-pod') and pg.evaluate('history.length') == h0, 'Address: search, filters and the selected summon are in it, with no new history entry', url)
        pg.goto('about:blank'); pg.goto(url); L.ready(pg)
        st = pg.evaluate("() => [document.getElementById('search').value, [...document.querySelectorAll('.filter-pill.active')].map(b => b.dataset.v), document.querySelector('.filter-cat[data-cat=Movement] .fold-head').getAttribute('aria-expanded'), document.querySelector('.card-cell.is-pin').dataset.id]")
        R.check(st == ['a', ['Booster', 'dragon-ball', 'Mount'], 'true', 'hover-pod'] and pg.evaluate(SHOWN) == shown == ['hover-pod'], 'Address: opening it again gives the same search, filters, cards and selection', [st, shown])
        pg.goto(S.base + P + '?tag=Cooldown+Reduction&role=Nonsense'); L.ready(pg)
        R.check(pg.evaluate(SHOWN) == [m['id'] for m in S_ if 'Cooldown Reduction' in m['tag_names']] and pg.evaluate("() => document.querySelector('.filter-pill[data-v=\"Cooldown Reduction\"]').getClientRects().length > 0") and 'Nonsense' not in pg.evaluate("() => [...document.querySelectorAll('.chip')].map(c => c.textContent).join()"),
                'Address: a tag in a folded group opens its group; a value that is not a pill is ignored')
        c.close()

    if 'select' in want:
        for w, h in ((2000, 800), (1100, 700), (390, 700)):
            c, pg = page(w, h); moved, bad = [], []
            pg.evaluate("() => { window.__scrolls = 0; addEventListener('scroll', () => window.__scrolls++, { passive: true }); }"); h0 = pg.evaluate('history.length')
            for y in (0, 70, 9999):
                pg.evaluate('y => scrollTo(0, y)', y); pg.wait_for_timeout(120)
                for sid in ('patronus(potter)', 'champion-mimic', 'bar-counter'):
                    if not pg.evaluate("s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top > 130 && r.bottom < innerHeight - 70; }", CARD % sid): continue      # only cards on screen: a click scrolls to the others itself
                    pg.evaluate('() => { window.__scrolls = 0; }'); y0 = pg.evaluate('scrollY')
                    pg.click(CARD % sid, no_wait_after=True); pg.wait_for_timeout(300)
                    ok = pg.evaluate(PANEL, sid) and pg.evaluate("() => document.querySelector(':target') && document.querySelector(':target').id") == sid and pg.evaluate("() => [...document.querySelectorAll('.sp-panel')].filter(p => getComputedStyle(p).display !== 'none').length") == 1 \
                         and pg.get_attribute(CARD % sid, 'aria-pressed') == 'true' and pg.evaluate("() => document.querySelectorAll('.card-cell.is-pin').length") == 1 and pg.url.endswith('#' + sid)
                    if not ok: bad.append((y, sid, pg.url))
                    if pg.evaluate('scrollY') != y0 or pg.evaluate('window.__scrolls'): moved.append((y, sid, y0, pg.evaluate('scrollY'), pg.evaluate('window.__scrolls')))
                    pg.evaluate('() => { window.__scrolls = 0; }'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
                    if pg.evaluate('scrollY') != y0 or pg.evaluate('window.__scrolls') or pg.evaluate("() => !!document.querySelector(':target')") or '#' in pg.url: moved.append(('clearing', y, sid, pg.url))
            R.check(not bad, '%dpx select: a press shows that summon\u2019s panel alone, makes it the page\u2019s :target (summons.html#slug) and marks the card pressed' % w, bad[:3])
            R.check(not moved and pg.evaluate('history.length') == h0, '%dpx select: pressing a card and clearing it never scroll the page (not one scroll event) and add no history entry' % w, moved[:3]); c.close()
        c, pg = page(2000, 1100)
        d0 = pg.evaluate("() => [[...document.querySelectorAll('.sp-panel')].filter(p => getComputedStyle(p).display !== 'none').map(p => p.dataset.id), document.querySelector('.card-cell.is-spot').dataset.id, getComputedStyle(document.querySelector('.sp-panel.is-first .sp-hint')).display, getComputedStyle(document.querySelector('.sp-panel.is-first .sp-close')).display]")
        R.check(d0 == [[ids[0]], ids[0], 'block', 'none'], 'Select: with nothing pressed the spotlight shows the first summon, with the hint and no close button', d0)
        press(pg, 'nagini'); d1 = pg.evaluate("() => { const p = document.querySelector('.sp-panel[data-id=nagini]'); return [getComputedStyle(p.querySelector('.sp-hint')).display, getComputedStyle(p.querySelector('.sp-close')).display, document.getElementById('spotlight').style.getPropertyValue('--ac')]; }")
        press(pg, 'nagini'); a1 = pg.evaluate("() => !document.querySelector(':target')") and pg.get_attribute(CARD % 'nagini', 'aria-pressed') == 'false'
        press(pg, 'nagini'); pg.click('.sp-panel[data-id="nagini"] .sp-close'); pg.wait_for_timeout(120); a2 = pg.evaluate("() => !document.querySelector(':target') && document.activeElement.closest('.card-cell').dataset.id === 'nagini'")
        R.check(d1 == ['none', 'grid', by_id['nagini']['accent']] and a1 and a2, 'Select: a pressed summon\u2019s panel has the close button, no hint and the spotlight its accent; a second press and the close button clear it', [d1, a1, a2])
        prevented = pg.evaluate("s => { const a = document.querySelector(s), e = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }); a.addEventListener('click', x => x.preventDefault(), { once: true }); a.dispatchEvent(e); return !!document.querySelector(':target'); }", CARD % 'nagini')
        R.check(not prevented, 'Select: Ctrl-click is left to the link (a new tab with the sheet), and selects nothing')
        press(pg, 'hover-pod'); pg.click('.filter-pill[data-k="role"][data-v="Striker"]'); pg.wait_for_timeout(120)
        d = pg.evaluate("() => [!!document.querySelector(':target'), location.hash, [...document.querySelectorAll('.sp-panel')].filter(p => getComputedStyle(p).display !== 'none').map(p => p.dataset.id), document.querySelectorAll('.card-cell.is-pin').length]")
        R.check(d == [False, '', ['nagini'], 0], 'Select: a filter that hides the selected summon clears the selection; the spotlight shows the first summon left', d)
        pg.fill('#search', 'zzzz'); pg.wait_for_timeout(80); R.check(pg.is_visible('.sp-none') and pg.evaluate("() => [...document.querySelectorAll('.sp-panel')].every(p => getComputedStyle(p).display === 'none')"), 'Select: when no summon is left the spotlight says so')
        pg.goto(S.base + P + '#patronus(malfoy)'); L.ready(pg)
        R.check(pg.evaluate(PANEL, 'patronus(malfoy)') and pg.get_attribute(CARD % 'patronus(malfoy)', 'aria-pressed') == 'true' and pg.evaluate('scrollY') == 0 and 'dracaena-malfoy' in pg.evaluate("() => ArchiveAmbience.context(location.href).backdrop.src"), 'Select: summons.html#patronus(malfoy) opens with that summon selected, at the top of the page, over its summoner\u2019s backdrop')
        hrefs = pg.evaluate("() => { const p = document.querySelector('.sp-panel[data-id=\"patronus(malfoy)\"]'); return [p.querySelector('.sp-open').getAttribute('href'), p.querySelector('.si-by').getAttribute('href')]; }")
        with pg.expect_navigation(): pg.click('.sp-panel[data-id="patronus(malfoy)"] .sp-open')
        R.check(hrefs == ['summons/patronus(malfoy).html', 'champions/dracaena-malfoy.html'] and pg.url.endswith('summons/patronus(malfoy).html'), 'Select: Open sheet leads to the sheet, Summoned by to the Champion', hrefs)
        pg.go_back(); L.ready(pg); R.check(pg.evaluate(PANEL, 'patronus(malfoy)') and pg.url.endswith('#patronus(malfoy)'), 'Select: Back from the sheet returns with the same summon selected'); c.close()
        c, pg = page(390, 844, P + '#dark-rider'); pg.wait_for_timeout(300)
        R.check(pg.evaluate(PANEL, 'dark-rider') and pg.get_attribute('#spotlight', 'aria-modal') == 'true', 'Select, phone: summons.html#dark-rider opens with the bottom sheet up')
        pg.set_viewport_size({'width': 1200, 'height': 844}); pg.wait_for_timeout(250)
        d = pg.evaluate("() => [document.getElementById('spotlight').getAttribute('aria-modal'), document.getElementById('main').inert, document.getElementById('scrim').hidden, getComputedStyle(document.getElementById('spotlight')).position]")
        R.check(d == [None, False, True, 'sticky'] and pg.evaluate(PANEL, 'dark-rider'), 'Select: turning the phone sideways past 1000px puts the sheet back in its column, still selected', d); c.close()

    if 'music' in want:
        c = context(1500, 900, init=L.PREF % 'false'); pg = c.new_page()
        pg.add_init_script("window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.apply(this, arguments); };")
        pg.goto(S.base + P); L.ready(pg); press(pg, 'hover-pod'); pg.click('.filter-pill[data-k="role"][data-v="Booster"]'); pg.fill('#search', 'pod'); pg.keyboard.press('Escape'); pg.wait_for_timeout(1200)
        R.check(not pg.evaluate('window.__plays') and not pg.evaluate(L.STATE)['playing'], 'Index, music off: nothing plays, with presses, filters and keys'); c.close()
        amb = (root / 'lore/data/ambience.js').read_text(encoding='utf-8')
        need = [x for x in re.findall(r"file: '([^']+)'", amb) if '/dragon-ball' in x or 'champion-themes/frieza.' in x or '/multiversal.' in x]
        if len(need) < 3 or not all((root / x).is_file() for x in need):
            R.note('Index, music on: not run, the audio files are not in this copy (%s)' % ', '.join(need or ['none found']))
        else:
            c = context(1500, 900, init=L.PREF % 'true'); pg = c.new_page()
            play = lambda t_: pg.wait_for_function("t => window.ArchiveMusic && ArchiveMusic.state().playing && ArchiveMusic.state().track === t && ArchiveMusic.state().time > 0.3", arg=t_, timeout=20000)
            def step(sel, track, what):
                with pg.expect_navigation(): pg.click(sel)
                try: play(track); now = pg.evaluate(L.STATE)
                except Exception: now = pg.evaluate("() => window.ArchiveMusic && ArchiveMusic.state()")
                R.check(bool(now) and now['track'] == track and now['playing'], what, now)
            pg.goto(S.base + 'champions/frieza.html'); play('champion-frieza'); pg.wait_for_timeout(1500)
            step('.cs-ent[href$="hover-pod.html"]', 'dragon-ball', 'Music on: Frieza\u2019s sheet > Hover Pod\u2019s sheet: the music carries on, with Dragon Ball\u2019s theme')
            pg.wait_for_timeout(1500)
            step('.cs-crumbs a[href$="summons.html"]', 'multiversal', 'Hover Pod\u2019s sheet > summons.html, by the breadcrumb: the music carries on, with Multiversal\u2019s theme')
            pg.wait_for_timeout(1500); before = pg.evaluate(L.STATE)
            press(pg, 'hover-pod'); pg.wait_for_timeout(1500); press(pg, 'nagini'); pg.wait_for_timeout(1500); now = pg.evaluate(L.STATE)
            R.check(now['track'] == 'multiversal' and now['playing'] and now['time'] > before['time'] + 2 and 'lord-voldemort' in pg.evaluate("() => ArchiveAmbience.context(location.href).backdrop.src"), 'On summons.html: selecting summons changes the backdrop and never the track, which plays on', [before, now])
            step('.sp-panel[data-id="nagini"] .sp-open', 'the-wizarding-world', 'summons.html > Nagini\u2019s sheet, by Open sheet: The Wizarding World\u2019s theme')
            c.close()


def main():
    a = C.args(lambda ap: (ap.add_argument('--fonts'), ap.add_argument('--only', default=''), ap.add_argument('--pages', default='sheets,index')))
    want = set(a.only.split(',')) if a.only else set('links nojs layout files contrast keys music tips filters select'.split())
    sheets_too = 'sheets' in a.pages
    if not sheets_too: sheet_want, want = want, set()
    else: sheet_want = want
    R, root = C.Report('summons'), Path(a.root)
    M, problems = sync_summons.build(root)
    R.check(not problems, 'The data builds: %d summons' % len(M['summons']), problems[:5])
    S_ = M['summons']; pages = {m['id']: m['href'] for m in S_}; N = len(pages)

    if 'links' in want:
        ids, bad, n = {}, [], 0
        def has(path, frag):
            if path not in ids: ids[path] = set(re.findall(r'\bid="([^"]+)"', path.read_text(encoding='utf-8'))) if path.is_file() else None
            return ids[path] is not None and (not frag or frag in ids[path])
        for f in pages.values():
            for h in re.findall(r'<a [^>]*?href="([^"]+)"', (root / f).read_text(encoding='utf-8')):
                if re.match(r'https?:', h): continue                      # an artist's or a source's own site, in a credit
                n += 1; u, _, frag = h.partition('#'); u = u.split('?')[0]
                if not has((root / 'summons' / u).resolve() if u else (root / f).resolve(), frag): bad.append((f, h))
        R.check(not bad, 'Links: all %d links on %d sheets lead somewhere' % (n, N), bad[:6])

    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=L.AUTOPLAY)
        def context(w, h, **k):
            init = k.pop('init', None); c = b.new_context(viewport={'width': w, 'height': h}, **k); L.fonts(c, a.fonts)
            if init: c.add_init_script(init)
            return c

        if 'nojs' in want:
            on, off = context(1100, 900), context(1100, 900, java_script_enabled=False); x, y = on.new_page(), off.new_page(); bad, shut = [], []
            for f in pages.values():
                x.goto(S.base + f); y.goto(S.base + f)
                if x.evaluate(WORDS) != y.evaluate(WORDS): bad.append(f)
                y.click('.ss-more summary')
                if not y.is_visible('.ss-more p'): shut.append(f)
            R.check(not bad, 'No JavaScript: the same words on all %d sheets' % N, bad)
            R.check(not shut, 'No JavaScript: "Read full description" opens on all %d sheets' % N, shut)
            y.set_viewport_size({'width': 390, 'height': 844}); y.goto(S.base + pages['hover-pod'])
            y.click('.site-menu summary'); R.check(y.is_visible('.site-menu nav a:last-child'), 'No JavaScript: the phone menu opens')
            R.check(not y.query_selector('.axa-bd') and not y.query_selector('.axm-pill'), 'No JavaScript: no backdrop, no player')
            on.close(); off.close()

        if 'layout' in want:
            for w, h in WIDTHS:
                c = context(w, h, has_touch=w < 700); pg = c.new_page(); wide, bar, under, clip, cols, rows = [], [], [], [], [], []
                for m in S_:
                    f = m['href']; pg.goto(S.base + f); L.ready(pg)
                    g = pg.evaluate("""() => {
                      const W = document.documentElement.clientWidth, vis = e => e.getClientRects().length > 0, top = e => Math.round(e.getBoundingClientRect().top + scrollY);
                      const all = [...document.querySelectorAll('.cs-root *, .site-bar *')].filter(vis);
                      const over = all.filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 0.5 || r.left < -0.5; }).map(e => e.className || e.tagName);
                      const cut = [...document.querySelectorAll('h1, h2, h3, h4, .cs-ab-slot, .cs-badge, .cs-pn-name, .cs-ent-name, .cs-ent-desc, .cs-pill, .cs-stat dd, .cs-crumbs li')].filter(e => vis(e) && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim().slice(0, 40));
                      const bar = document.querySelector('.site-bar').getBoundingClientRect().height;
                      const nav = [...document.querySelectorAll('.site-nav a')].filter(vis).map(e => Math.round(e.getBoundingClientRect().top));
                      const q = s => document.querySelector(s), box = s => q(s).getBoundingClientRect();
                      const panels = [...document.querySelectorAll('.cs-left > .cs-panel:not(.ss-by)')];
                      const order = [top(q('.cs-portrait-wrap')), top(q('.cs-identity')), top(q('.ss-by')), top(q('.cs-kit')), ...panels.map(top)];
                      const side = { art: Math.round(box('.cs-portrait-wrap').width), left: Math.round(box('.cs-portrait-wrap').left), idLeft: Math.round(box('.cs-identity').left), kitLeft: Math.round(box('.cs-kit').left), kitTop: top(q('.cs-kit')), idTop: top(q('.cs-identity')), artTop: top(q('.cs-portrait-wrap')) };
                      const stats = document.querySelectorAll('.cs-stat').length;
                      window.scrollTo(0, 1e6);
                      const last = Math.max(...[...document.querySelectorAll('.cs-panel, .cs-ab')].filter(vis).map(e => e.getBoundingClientRect().bottom));
                      const pill = q('.axm-pill').getBoundingClientRect(), cr = q('.axa-credit').getBoundingClientRect();
                      return { sw: document.documentElement.scrollWidth - W, over, cut, bar, rows: new Set(nav).size, n: nav.length, order, side, stats, room: Math.min(pill.top, cr.top) - last, h: document.documentElement.scrollHeight };
                    }""")
                    if g['sw'] > 0 or g['over']: wide.append((f, g['sw'], g['over'][:3]))
                    if g['cut']: clip.append((f, g['cut'][:3]))
                    if g['bar'] > 60 or g['rows'] > 1 or g['n'] != (9 if w >= 1040 else 0): bar.append((f, g['bar'], g['rows'], g['n']))
                    if g['room'] < 4: under.append((f, round(g['room'])))
                    s = g['side']
                    if w >= 1000: good = s['art'] == 340 and s['kitLeft'] >= s['left'] + 340 + 20 and s['idTop'] == s['artTop'] and s['kitTop'] > s['idTop']
                    else: good = g['order'] == sorted(g['order']) and len(set(g['order'])) == len(g['order']) and s['kitLeft'] == s['idLeft']
                    if not good: cols.append((f, s, g['order']))
                    if g['stats'] != len(m['stats']): rows.append((f, g['stats'], len(m['stats'])))
                R.check(not wide, '%dpx: nothing wider than the window on %d sheets' % (w, N), wide[:6])
                R.check(not clip, '%dpx: no name, title, badge or number cut off' % w, clip[:8])
                R.check(not bar, '%dpx: the site bar is one row, %s' % (w, 'nine links' if w >= 1040 else 'behind Menu'), bar[:4])
                R.check(not cols, '%dpx: %s' % (w, 'the 340px side column beside the identity panel and the kit' if w >= 1000 else 'one column: art, identity, Summoned by, the kit, then stats, links and tags'), cols[:3])
                R.check(not rows, '%dpx: only the stats each summon has' % w, rows[:4])
                R.check(not under, '%dpx: the last panel clears the music pill and the credit button' % w, under[:6])
                c.close()

        if 'files' in want:
            c = context(1100, 900); pg = c.new_page(); fails, errs, wrong, art = [], [], [], []
            pg.on('response', lambda r: r.status >= 400 and r.url.startswith(S.base) and fails.append((r.status, r.url)))
            pg.on('requestfailed', lambda r: r.url.startswith(S.base) and 'ERR_ABORTED' not in str(r.failure) and fails.append((r.failure, r.url)))
            pg.on('pageerror', lambda e: errs.append((pg.url, str(e))))
            for m in S_:
                pg.goto(S.base + m['href'], wait_until='load'); L.ready(pg)
                got = pg.evaluate("() => { const c = ArchiveAmbience.context(location.href); return [c.universe, c.backdrop && c.backdrop.src, !!(c.backdrop && c.backdrop.credit)]; }")
                own = 'images/backdrops/champions/%s.webp' % m['by']['slug'] if m['by']['own_backdrop'] else None
                if got[0] != m['by']['universe'] or not got[1] or not got[2] or (own and got[1] != own): wrong.append((m['href'], got, m['by']['universe'], own))
                pg.evaluate("() => document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager')"); pg.wait_for_timeout(150)
                art += [(m['href'], x) for x in pg.evaluate("() => [...document.querySelectorAll('.cs-root img')].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src'))")]
            R.check(not fails, 'Files: no request to the site fails on %d sheets' % N, fails[:6])
            R.check(not errs, 'Files: no page errors', errs[:4])
            R.check(not art, 'Files: every picture on every sheet loads', art[:4])
            R.check(not wrong and all(m['by']['own_backdrop'] for m in S_), 'Backdrop: every sheet shows its summoner\u2019s own (as their Champion sheet does), with a credit, and keeps the universe for the music', wrong[:5]); c.close()

        if 'contrast' in want:
            for w, h in ((2000, 1100), (390, 844)):
                c = context(w, h); pg = c.new_page()
                for m in S_:
                    pg.goto(S.base + m['href']); L.ready(pg); pg.wait_for_timeout(900)
                    pg.add_style_tag(content=HIDE_PLAYER)          # the player's own controls float over the page; the roster tests measure them
                    pg.evaluate("() => document.querySelector('.ss-more').open = true"); A.contrast_pass(pg, R, '%s, %dpx, top (%s)' % (m['name'], w, m['by']['universe']))
                    stops = pg.evaluate("h => { const max = document.documentElement.scrollHeight - h, out = []; for (let y = h - 80; y < max; y += h - 80) out.push(y); out.push(max); return out; }", h)
                    for y in stops:
                        pg.evaluate("y => window.scrollTo(0, y)", y); pg.wait_for_timeout(250); A.contrast_pass(pg, R, '%s, %dpx, at %dpx down' % (m['name'], w, y))
                c.close()
            # one sheet over each of the ten universe backdrops: what a summoner with no backdrop of their own would give it
            c = context(800, 600); pg = c.new_page(); pg.goto(S.base + pages['loki-clone']); L.ready(pg)
            unis = pg.evaluate("() => ARCHIVE_AMBIENCE.universes.filter(u => u.backdrop).map(u => u.id)"); c.close()
            R.check(len(unis) >= 10, 'Ten universes have a backdrop', unis)
            for w, h in ((2000, 1100), (390, 844)):
                for u in unis:
                    c = context(w, h); pg = c.new_page(); f = pages['loki-clone']
                    # (a handler with a second parameter is handed the request in it, so the universe comes in by closure)
                    pg.route('**/' + f.replace('(', '%28').replace(')', '%29'), (lambda u: lambda r: r.fulfill(content_type='text/html; charset=utf-8',
                             body=re.sub(r'data-universe="[^"]*" data-champion="[^"]*"', 'data-universe="%s"' % u, (root / f).read_text(encoding='utf-8'))))(u))
                    pg.goto(S.base + f); L.ready(pg); pg.wait_for_timeout(900); pg.add_style_tag(content=HIDE_PLAYER)
                    pg.evaluate("() => document.querySelector('.ss-more').open = true")      # as above: a closed <details> still has boxes in today's Chrome, and would be measured where it isn't shown
                    got = pg.evaluate("() => { const c = ArchiveAmbience.context(location.href); return c.backdrop.src.indexOf('/champions/') < 0 ? c.universe : 'a Champion (wrong)'; }")
                    A.contrast_pass(pg, R, 'Loki Clone over the %s backdrop, %dpx, top' % (got, w))
                    pg.evaluate("() => { const e = document.querySelector('.cs-kit'); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 20); }"); pg.wait_for_timeout(300)
                    A.contrast_pass(pg, R, 'Loki Clone over the %s backdrop, %dpx, the kit' % (got, w)); c.close()
            c = context(390, 844); pg = c.new_page(); pg.goto(S.base + pages['hover-pod']); L.ready(pg); pg.add_style_tag(content=HIDE_PLAYER)
            pg.click('.site-menu summary'); pg.wait_for_timeout(100); A.contrast_pass(pg, R, 'The phone menu, open'); c.close()

        if 'keys' in want:
            c = context(1100, 900); pg = c.new_page(); odd, unnamed = [], []
            for m in S_:
                pg.goto(S.base + m['href'])
                hs = pg.evaluate("() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h => h.tagName + ' ' + h.textContent.trim())")
                main = pg.evaluate("() => [...document.querySelectorAll('main h1, main h2, main h3, main h4')].map(h => +h.tagName[1])")
                steps = all(y - x <= 1 for x, y in zip(main, main[1:]))
                if [x[1] for x in hs].count('1') != 1 or main[0] != 1 or not steps or 'H2 Summoned by' not in hs or 'H2 Stats' not in hs or not any(x.startswith('H2 Combat Kit') for x in hs) \
                   or 'H3 Passive Abilities' not in hs or sum(x.startswith('H4 ') for x in hs) != len(m['kit']) + len(m['from_kit']): odd.append((m['href'], hs[:8]))
                unnamed += [(m['href'], x) for x in pg.evaluate("() => [...document.querySelectorAll('.cs-root a')].filter(e => { const n = (e.getAttribute('aria-label') || e.textContent).trim(); return !n || n.length > 60; }).map(e => e.outerHTML.slice(0, 90))")]
            R.check(not odd, 'Headings: one h1; panels are h2, kit groups h3, abilities h4, no level skipped in the main column', odd[:3])
            R.check(not unnamed, 'Names: every link on the sheets has a short name of its own', unnamed[:4])
            pg.goto(S.base + pages['loki-clone']); L.ready(pg); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.className") == 'skip-link' and pg.evaluate("() => document.activeElement.getBoundingClientRect().top") >= 0, 'Keyboard: the first Tab shows the skip link')
            pg.keyboard.press('Enter'); pg.wait_for_timeout(100)
            R.check(pg.evaluate("() => document.activeElement.id") == 'main', 'Keyboard: it jumps to the main column, at the summon\u2019s name')
            none, n, seen = [], 0, []
            for f in (pages['loki-clone'], pages['hover-pod'], pages['frieza-force-soldier']):
                pg.goto(S.base + f); L.ready(pg)
                for _ in range(60):
                    pg.keyboard.press('Tab')
                    r = pg.evaluate("() => { const e = document.activeElement, s = getComputedStyle(e); return e === document.body ? null : [(e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 24), s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1 || s.boxShadow !== 'none', !!e.closest('.axm-pill, .axa-credit, [class^=axm], [class^=axa]')]; }")
                    if not r: break
                    n += 1; seen.append(r[0])
                    if not r[1] and not r[2]: none.append(r[0])
            R.check(not none and n > 60, 'Keyboard: %d tab stops on three sheets, every one with a visible focus' % n, none[:6])
            R.check(any('ss-mount' in x for x in seen) and any('cs-term--link' in x for x in seen) and any('cs-btn' in x for x in seen), 'Keyboard: the Mount badge, a link named in an effect line and the full description are tab stops')
            c.close()
            c = context(390, 844, has_touch=True); pg = c.new_page(); pg.goto(S.base + pages['hover-pod']); L.ready(pg)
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
            for f in (pages['hover-pod'], pages['champion-mimic'], pages['nagini']):
                pg.goto(S.base + f); L.ready(pg); pg.mouse.click(5, 500); pg.keyboard.press('Tab'); pg.click('.ss-more summary'); pg.wait_for_timeout(1200)
                if pg.evaluate('window.__plays') or pg.evaluate(L.STATE)['playing']: loud.append(f)
            R.check(not loud, 'Music off: nothing plays on a summon sheet, clicks and keys included', loud); c.close()
            amb = (root / 'lore/data/ambience.js').read_text(encoding='utf-8')
            need = [x for x in re.findall(r"file: '([^']+)'", amb) if '/dragon-ball' in x or 'champion-themes/frieza.' in x]
            if not need or not all((root / x).is_file() for x in need):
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
                pg.goto(S.base + 'champions/frieza.html'); play('champion-frieza'); pg.wait_for_timeout(2500)
                step('.cs-ent[href$="hover-pod.html"]', 'dragon-ball', 'Music on: Frieza\u2019s sheet > Hover Pod: the music stays on, with Dragon Ball\u2019s theme (a summon has none of its own)', False)
                pg.wait_for_timeout(3000)
                step('.cs-pn-btn.is-next', 'dragon-ball', 'Hover Pod > Frieza Force Soldier (same universe): the same theme keeps going', True)
                pg.wait_for_timeout(1500)
                step('.ss-by .cs-ent', 'champion-frieza', 'Frieza Force Soldier > Frieza\u2019s sheet, by "Summoned by": his theme, as on any visit', False)
                c.close()
        if 'tips' in want: sheet_tips.run(R, S, root, context, [(m['name'], m['href']) for m in S_], 'summon')
        want = sheet_want
        if 'index' in a.pages: index_tests(R, S, a, root, M, context, want)
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    sys.exit(main())
