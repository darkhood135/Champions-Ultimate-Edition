"""
test_links_index.py - links.html, the index of every link, in a real browser (2026-12-22)
Plan: Project doc claude/links-index-plan.md.

  python test_links_index.py [--root SITE] [--fonts DIR] [--only layout,search]

Setup and options as test_link_pages.py (beside this file), whose helpers it borrows.
Whether the page says what the data says is tools/roster/check_roster.js's job; this is what only a browser can tell.

links     every link on the page leads to a file; the eight category ids the link pages' breadcrumbs point to are there
nojs      with JavaScript off: all the tiles and the same words, no search box, the bar's menu opens, no backdrop or player
layout    at eleven widths from 2000 to 320px (each side of every breakpoint): nothing wider than the window, nothing cut off, the right number of tiles
          in a row, every strip full and its "+N" right for the portraits that show, the end clear of the pill and the credit
rail      stays put while the tiles scroll; its end can be reached on a short window; the categories jump to their panels
files     no request to the site fails, no page error; the Multiversal backdrop, credited
contrast  text against the real pixels behind it: the top, a panel further down, search results, the phone's top block
keys      skip link, one h1 and a heading per category, visible focus, what a tile's link is called, 40px targets on phones
search    link names, Champions' names and real names, honorary members; every Champion finds exactly their links; the
          counts; Esc and clearing put every tile back as it was; ?q= on load and after Back; nothing found; the categories
          during a search
music     off: nothing plays, typing and clicks included. On: the roster's track carries on here and on to a link page
"""
import re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE), str(HERE.parent / 'roster')]
import phase1_common as C, a11y as A, link_model
from test_link_pages import fonts, ready, AUTOPLAY, PREF, STATE

WIDTHS = [(2000, 1100), (1800, 1000), (1500, 900), (1280, 900), (1100, 900), (1000, 900), (821, 900), (600, 900), (390, 844), (360, 740), (320, 568)]
from playwright.sync_api import sync_playwright

PAGE = 'links.html'
CATS = ['morality', 'team', 'universe', 'species', 'physiology', 'mindset', 'powertier', 'force']
COLS = {2000: 6, 1800: 6, 1500: 5, 1280: 4, 1100: 3, 1000: 3, 821: 2, 600: 3, 390: 2, 360: 2, 320: 2}
WORDS = "() => { const c = document.querySelector('main').cloneNode(true); c.querySelectorAll('.search, #index-status').forEach(e => e.remove()); return c.textContent.replace(/\\s+/g, ' ').trim(); }"
# what the results panel shows: [href, the names in purple, the slugs ringed, the first portrait]
FOUND = """() => [...document.querySelectorAll('#results .tiles > li')].map(li => [li.querySelector('a').getAttribute('href'), li.querySelector('.why').textContent,
  [...li.querySelectorAll('.sl.hit img')].map(i => i.getAttribute('src')), (li.querySelector('.sl img') || { getAttribute() { return ''; } }).getAttribute('src')])"""
# everything a search touches, as HTML (the line breaks between tiles aside: a tile that went and came back sits after them)
SNAP = "() => (document.querySelector('.index-main').innerHTML + document.querySelector('.index-nav').innerHTML + document.querySelector('.index-count').innerHTML).replace(/>\\s+</g, '><')"


def main():
    a = C.args(lambda ap: (ap.add_argument('--fonts'), ap.add_argument('--only', default='')))
    want = set(a.only.split(',')) if a.only else set('links nojs layout rail files contrast keys search music'.split())
    R, root = C.Report('links-index'), Path(a.root)
    M = link_model.build(root); PG, RO = M['pages'], M['roster']
    html = (root / PAGE).read_text(encoding='utf-8')
    order = list(RO)
    def honorary(p):
        own = {h['slug'] for h in p['honorary']} | {s for g in p['groups'] for s in PG[g['link']]['members']}
        return [s for s in order if s in own and s not in p['members']]

    if 'links' in want:
        hrefs = re.findall(r'<a [^>]*?href="([^"]+)"', html); bad = []
        for h in hrefs:
            u, _, frag = h.partition('#'); u = u.split('?')[0]
            if u and not (root / u).is_file(): bad.append(h)
            if not u and frag and ' id="%s"' % frag not in html: bad.append(h)
        R.check(not bad, 'Links: all %d links on the page lead somewhere' % len(hrefs), bad[:6])
        tiles = re.findall(r'<a href="([^"]+)" class="link-tile', html)
        R.check(tiles == [p['href'] for c in CATS for p in PG.values() if p['category'] == c], 'Links: one tile per link (%d), in the order of data/links.js inside each category' % len(tiles))
        crumbs = set()
        for p in PG.values(): crumbs |= set(re.findall(r'href="\.\./links\.html#([^"]+)"', (root / p['href']).read_text(encoding='utf-8')))
        R.check(crumbs == set(CATS) and all(' id="%s"' % c in html for c in CATS), 'Links: the eight ids the link pages\u2019 breadcrumbs point to are on the page', sorted(crumbs))

    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=AUTOPLAY)
        def context(w, h, **k):
            init = k.pop('init', None); c = b.new_context(viewport={'width': w, 'height': h}, **k); fonts(c, a.fonts)
            if init: c.add_init_script(init)
            return c
        def opened(c, url=PAGE):
            pg = c.new_page(); pg.goto(S.base + url); ready(pg); return pg
        def search(pg, text):
            pg.fill('#index-search', text); pg.wait_for_timeout(120)

        if 'nojs' in want:
            c = context(1100, 900); pg = opened(c); words = pg.evaluate(WORDS); c.close()
            c = context(1100, 900, java_script_enabled=False); pg = c.new_page(); pg.goto(S.base + PAGE)
            R.check(pg.locator('.link-tile').count() == len(PG) and pg.evaluate(WORDS) == words, 'No JavaScript: all %d tiles and the same words' % len(PG))
            R.check(not pg.is_visible('.search') and not pg.is_visible('#results'), 'No JavaScript: no search box and no empty results panel')
            R.check(pg.locator('.axa-bd, .axm-pill').count() == 0, 'No JavaScript: no backdrop and no player')
            pg.set_viewport_size({'width': 390, 'height': 844}); pg.click('.site-menu summary')
            R.check(pg.is_visible('.site-menu nav a[aria-current]'), 'No JavaScript: the phone menu opens'); c.close()

        if 'layout' in want:
            for w, h in WIDTHS:
                c = context(w, h, has_touch=w < 600); pg = opened(c)
                g = pg.evaluate("""() => {
                  const W = document.documentElement.clientWidth, vis = e => e.getClientRects().length > 0;
                  const els = [...document.querySelectorAll('main *, .site-bar *')].filter(vis).filter(e => !e.closest('.index-nav') || matchMedia('(min-width: 821px)').matches);
                  const over = els.filter(e => !e.closest('.sr-only, .fill') && !e.classList.contains('fill')).filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 0.5 || r.left < -0.5; }).map(e => e.className || e.tagName);
                  const cut = [...document.querySelectorAll('h1, h2, .nm, .n, .hon-n, .lead-n, .index-nav a, .index-count, .index-key, .lead, .crumbs li')].filter(e => vis(e) && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim());
                  const tiles = [...document.querySelectorAll('.index-sec .tiles')].map(u => { const tops = [...u.children].map(li => Math.round(li.getBoundingClientRect().top)); return tops.filter(t => t === tops[0]).length; });
                  const inside = [...document.querySelectorAll('.link-tile')].filter(t => { const r = t.getBoundingClientRect(); return [...t.querySelectorAll('.nm, .sub > *, .lead-n')].some(e => vis(e) && (e.getBoundingClientRect().right > r.right + 0.5 || e.getBoundingClientRect().bottom > r.bottom + 0.5)); }).map(t => t.textContent.trim());
                  // every strip: the portraits that show, and the "+N" that shows, against the number of carriers
                  const strips = [...document.querySelectorAll('.index-sec .tiles > li')].map(li => { const n = (li.dataset.m || '').split(' ').filter(Boolean).length;
                    const faces = [...li.querySelectorAll('.sl')].filter(vis), more = [...li.querySelectorAll('.more')].filter(vis).map(e => e.textContent);
                    const slots = getComputedStyle(li.querySelector('.strip')).gridTemplateColumns.split(' ').length;
                    const ok = faces.length === Math.min(n, slots) && (n > slots ? more.length === 1 && more[0] === '+' + (n - slots + 1) : more.length === 0) && (n >= slots || !n || vis(li.querySelector('.fill')));
                    return ok ? null : li.querySelector('.nm').textContent + ': ' + n + ' carriers, ' + faces.length + ' faces, ' + more.join('/'); }).filter(Boolean);
                  const heights = [...document.querySelectorAll('.index-sec .tiles')].flatMap(u => { const rows = {}; [...u.children].forEach(li => { const r = li.getBoundingClientRect(); (rows[Math.round(r.top)] = rows[Math.round(r.top)] || []).push(Math.round(li.firstElementChild.getBoundingClientRect().height)); }); return Object.values(rows).filter(v => new Set(v).size > 1); });
                  const bar = document.querySelector('.site-bar').getBoundingClientRect().height, nav = [...document.querySelectorAll('.site-nav a')].filter(vis).map(e => Math.round(e.getBoundingClientRect().top));
                  window.scrollTo(0, 1e6);
                  const last = Math.max(...[...document.querySelectorAll('.panel, .rail')].filter(vis).map(e => e.getBoundingClientRect().bottom));
                  const pill = document.querySelector('.axm-pill').getBoundingClientRect().top, cr = document.querySelector('.axa-credit').getBoundingClientRect().top;
                  return { sw: document.documentElement.scrollWidth - W, over, cut, tiles, inside, strips, heights, bar, rows: new Set(nav).size, n: nav.length, room: Math.min(pill, cr) - last };
                }""")
                R.check(g['sw'] <= 0 and not g['over'], '%dpx: nothing wider than the window' % w, [g['sw'], g['over'][:4]])
                R.check(not g['cut'] and not g['inside'], '%dpx: no name, count or title cut off, nothing outside its tile' % w, (g['cut'] + g['inside'])[:6])
                full = [n for n, cat in zip(g['tiles'], CATS) if n != min(COLS[w], sum(1 for x in PG.values() if x['category'] == cat))]
                R.check(not full, '%dpx: %d tiles in a row' % (w, COLS[w]), g['tiles'])
                R.check(not g['strips'], '%dpx: every strip is full, and its "+N" counts the carriers not shown (%s portraits)' % (w, 4 if w < 600 else 5), g['strips'][:5])
                R.check(not g['heights'], '%dpx: the tiles in a row are the same height' % w, g['heights'][:3])
                R.check(g['bar'] <= 60 and g['rows'] <= 1 and g['n'] == (9 if w >= 1040 else 0), '%dpx: the site bar is one row, %s' % (w, 'nine links' if w >= 1040 else 'behind Menu'), [g['bar'], g['rows'], g['n']])
                R.check(g['room'] >= 4, '%dpx: the last panel clears the music pill and the credit button' % w, round(g['room']))
                # no word of a name is broken in two, here or in search results (where a tile also carries its category's letter)
                broken = "() => [...document.querySelectorAll('.nm > span')].filter(e => e.getClientRects().length).filter(e => { e.style.overflowWrap = 'normal'; const b = e.scrollWidth > e.clientWidth + 1; e.style.overflowWrap = ''; return b; }).map(e => e.textContent)"
                pg.evaluate('window.scrollTo(0, 0)'); plain = pg.evaluate(broken); search(pg, 'e'); found = pg.locator('#results .tiles > li').count(); res = pg.evaluate(broken)
                R.check(not plain and not res and found > 80, '%dpx: no word of a link\u2019s name is split, on the page or in results (%d tiles)' % (w, found), (plain + res)[:6])
                ins = pg.evaluate("() => [...document.querySelectorAll('#results .link-tile')].filter(t => { const r = t.getBoundingClientRect(); return [...t.querySelectorAll('.nm, .sub > *, .lead-n')].some(e => e.getClientRects().length && e.getBoundingClientRect().right > r.right + 0.5); }).length + (document.documentElement.scrollWidth > document.documentElement.clientWidth ? 1 : 0)")
                R.check(not ins, '%dpx: in results nothing leaves its tile or the window' % w, ins); search(pg, '')
                if w <= 820:
                    nav = pg.evaluate("() => { scrollTo(0, 0); const u = document.querySelector('.index-nav'), r = u.getBoundingClientRect(); return [u.scrollWidth > u.clientWidth, Math.round(r.height), document.documentElement.scrollWidth <= document.documentElement.clientWidth]; }")
                    R.check(nav[0] and nav[1] <= 48 and nav[2], '%dpx: the categories are one row that scrolls sideways, inside the window' % w, nav)
                c.close()

        if 'rail' in want:
            c = context(2000, 1100); pg = opened(c)
            top = lambda: pg.evaluate("() => Math.round(document.querySelector('.rail').getBoundingClientRect().top)")
            first = top(); pg.evaluate('window.scrollTo(0, 1500)'); pg.wait_for_timeout(150); stuck = top()
            R.check(first > 60 and 0 <= stuck <= 30, 'Rail: stays put while the tiles scroll (2000 x 1100)', [first, stuck])
            pg.evaluate('window.scrollTo(0, 0)')
            jumps = []
            for cat in CATS:
                pg.click('.index-nav a[href="#%s"]' % cat); pg.wait_for_timeout(120)
                t = pg.evaluate("c => Math.round(document.getElementById(c).getBoundingClientRect().top)", cat)
                end = pg.evaluate("() => Math.abs(scrollY + innerHeight - document.documentElement.scrollHeight) < 2")
                if not (0 <= t <= 40 or (end and t > 0)): jumps.append((cat, t))
            R.check(not jumps, 'Rail: each category goes to its panel', jumps); c.close()
            c = context(1600, 560); pg = opened(c)
            pg.evaluate('window.scrollTo(0, 1e6)'); pg.wait_for_timeout(150)
            r = pg.evaluate("() => { const k = document.querySelector('.index-key').getBoundingClientRect(), cr = document.querySelector('.axa-credit').getBoundingClientRect(); return [Math.round(k.bottom), innerHeight, Math.round(cr.top)]; }")
            R.check(r[0] <= r[1] and r[0] <= r[2] + 2, 'Rail: on a short window (560px) its end can be reached, above the credit button', r); c.close()

        if 'files' in want:
            c = context(1100, 900); pg = c.new_page(); fails, errs = [], []
            pg.on('response', lambda r: r.status >= 400 and r.url.startswith(S.base) and fails.append((r.status, r.url)))
            pg.on('requestfailed', lambda r: r.url.startswith(S.base) and 'ERR_ABORTED' not in str(r.failure) and fails.append((r.failure, r.url)))
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(S.base + PAGE, wait_until='load'); ready(pg)
            pg.evaluate('window.scrollTo(0, 1e6)'); pg.wait_for_timeout(800); search(pg, 'thor'); search(pg, ''); pg.wait_for_timeout(300)
            got = pg.evaluate("() => { const c = ArchiveAmbience.context(location.href); return [c.universe, c.backdrop && c.backdrop.src, !!(c.backdrop && c.backdrop.credit)]; }")
            R.check(not fails, 'Files: no request to the site fails, scrolled to the end and after a search', fails[:6])
            R.check(not errs, 'Files: no page errors', errs[:4])
            R.check(got[0] == 'multiversal' and got[1] and got[2], 'Backdrop: Multiversal, with a credit', got)
            imgs = pg.evaluate("() => [...document.querySelectorAll('.strip img')].filter(i => !i.complete || !i.naturalWidth).map(i => i.getAttribute('src'))")
            R.check(not imgs, 'Files: every portrait loaded', imgs[:5]); c.close()

        if 'contrast' in want:
            for w, h in ((2000, 1100), (390, 844)):
                c = context(w, h); pg = opened(c); pg.wait_for_timeout(900)
                pg.add_style_tag(content='.axm-pill, .axa-credit { visibility: hidden }')
                A.contrast_pass(pg, R, 'links.html, %dpx, top' % w)
                pg.locator('#mindset').scroll_into_view_if_needed(); pg.wait_for_timeout(300); A.contrast_pass(pg, R, 'links.html, %dpx, Mindset' % w)
                pg.evaluate('window.scrollTo(0, 0)'); search(pg, 'thor'); pg.wait_for_timeout(300); A.contrast_pass(pg, R, 'links.html, %dpx, results for "thor" (two categories dimmed)' % w)
                search(pg, 'zzz'); pg.wait_for_timeout(200); A.contrast_pass(pg, R, 'links.html, %dpx, nothing found' % w)
                c.close()

        if 'keys' in want:
            c = context(1100, 900); pg = opened(c)
            pg.keyboard.press('Tab'); R.check(pg.evaluate("() => document.activeElement.className") == 'skip-link', 'Keyboard: the skip link is the first stop')
            pg.keyboard.press('Enter'); pg.keyboard.press('Tab')
            R.check(pg.evaluate("() => document.activeElement.closest('.crumbs') !== null"), 'Keyboard: after the skip link, the page\u2019s own first link')
            heads = pg.evaluate("() => [document.querySelectorAll('h1').length, [...document.querySelectorAll('.index-sec h2')].map(h => h.textContent), [...document.querySelectorAll('.index-sec')].every(s => document.getElementById(s.getAttribute('aria-labelledby')))]")
            R.check(heads[0] == 1 and len(heads[1]) == 8 and heads[2], 'Headings: one h1, an h2 for each of the eight categories, each panel named by its heading', heads[1])
            dull = []
            for sel in ('#index-search', '.index-nav a', '.index-sec .link-tile', '.link-tile.is-res', '.crumbs a'):
                pg.focus(sel); pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Tab')
                f = pg.evaluate(A.FOCUS_VISIBLE)
                if not f['ok']: dull.append((sel, f))
            R.check(not dull, 'Keyboard: focus shows on the search box, a category, a tile, a reserved tile and the breadcrumb', dull)
            names = pg.evaluate("() => [...document.querySelectorAll('.link-tile')].map(a => { const c = a.cloneNode(true); c.querySelectorAll('[aria-hidden]').forEach(e => e.remove()); return c.textContent.replace(/\\s+/g, ' ').trim(); })")
            wantn = []
            for cat in CATS:
                for x in (v for v in PG.values() if v['category'] == cat):
                    n, hn, gn, ln = len(x['members']), len(x['honorary']), len(x['groups']), len(x['leaders'])
                    wantn.append(' '.join(filter(None, [x['name'], ('%d Leader%s' % (ln, '' if ln == 1 else 's')) if ln else '', ('%d member%s' % (n, '' if n == 1 else 's')) if n else 'Reserved',
                                 '+%d honorary' % hn if hn else '', '+%d honorary link%s' % (gn, '' if gn == 1 else 's') if gn else ''])))
            got = names
            R.check(pg.get_by_role('link', name='Avengers 2 Leaders 6 members', exact=True).count() == 1, 'Names: the browser\u2019s own name for a tile: "Avengers 2 Leaders 6 members"')
            R.check(got == wantn, 'Names: a tile\u2019s link reads as the link, its Leaders, its members and its honorary members', [x for x in zip(got, wantn) if x[0] != x[1]][:3])
            c.close()
            c = context(390, 844, has_touch=True, is_mobile=False); pg = opened(c)
            t = pg.evaluate(A.TARGETS, True); R.check(not t['bad'], 'Phone: every target is 40px or more (%d)' % t['n'], t['bad'][:6])
            pg.focus('.site-menu summary'); pg.keyboard.press('Enter'); ok = pg.is_visible('.site-menu nav'); pg.keyboard.press('Escape')
            R.check(ok and not pg.is_visible('.site-menu nav'), 'Phone: the menu opens with Enter and closes with Esc'); c.close()

        if 'search' in want:
            c = context(2000, 1100); pg = opened(c)
            before = pg.evaluate(SNAP); count = lambda: pg.locator('main .tiles > li').count()
            R.check(pg.is_visible('#index-search') and not pg.is_visible('#results'), 'Search: the box shows once the script runs; no results panel yet')
            # every Champion, by full name: exactly the links they carry, then the ones they are honorary in
            wrong, ring = [], []
            for s in order:
                name = RO[s]['name']; search(pg, name)
                got = pg.evaluate(FOUND); hrefs = [g[0] for g in got]
                others = [o for o in order if o != s and name.lower() in (RO[o]['name'] + '\n' + (RO[o].get('realName') or '')).lower()]
                carried = [x for x in PG.values() if s in x['members'] or any(o in x['members'] for o in others)]
                hon = [x for x in PG.values() if x not in carried and (s in honorary(x) or any(o in honorary(x) for o in others))]
                named = [x for x in PG.values() if name.lower() in x['name'].lower()]
                exp = {x['href'] for x in carried + hon + named}
                if set(hrefs) != exp or len(hrefs) != len(exp): wrong.append((name, len(hrefs), len(exp)))
                for g in got:
                    x = next(v for v in PG.values() if v['href'] == g[0])
                    if s in x['members'] and not others and (g[3] != RO[s]['portrait'] or RO[s]['portrait'] not in g[2] or name not in g[1]): ring.append((name, x['name'], g[1:]))
                    if s in honorary(x) and not others and (name + ', honorary') not in g[1]: ring.append((name, x['name'], 'honorary not said', g[1]))
            R.check(not wrong, 'Search: each of the %d Champions, by name, finds exactly the links they carry or are honorary in' % len(order), wrong[:5])
            R.check(not ring, 'Search: the matched carrier comes first in the strip with a ring and is named; an honorary match says so', ring[:4])
            R.check(count() == len(PG), 'Search: after %d searches there are still %d tiles (moved, never rebuilt)' % (len(order), len(PG)), count())

            search(pg, 'Thor'); got = pg.evaluate(FOUND); thor = [x for x in PG.values() if 'thor' in x['members']]
            st = pg.evaluate("() => [document.querySelector('#results h2').textContent, document.querySelector('#results .index-head p').textContent, document.querySelector('.index-count').textContent, document.getElementById('index-status').textContent, [...document.querySelectorAll('.index-sec')].every(s => s.hidden), [...document.querySelectorAll('.index-nav a')].map(a => [a.querySelector('b').textContent, a.classList.contains('zero'), a.getAttribute('aria-disabled')])]")
            R.check(st[0] == '%d links' % len(got) and st[1] == '%d carried by Thor \u00b7 1 as an honorary member' % len(thor) and st[2] == '%d of %d links' % (len(got), len(PG)) and st[4],
                    '"Thor": the heading, who carries them, "N of 95 links", and the category panels are hidden', st[:5])
            per = [sum(1 for g in got if next(v for v in PG.values() if v['href'] == g[0])['category'] == cat) for cat in CATS]
            R.check([int(x[0]) for x in st[5]] == per and all((x[1], x[2]) == ((True, 'true') if not n else (False, None)) for x, n in zip(st[5], per)), '"Thor": the categories show their share; the empty ones are dimmed', [st[5], per])
            R.check('links for' in st[3], '"Thor": a screen reader is told how many were found', st[3])
            hg = next(g for g in got if g[0] == 'links/heralds-of-galactus.html')
            R.check(hg[1] == 'Thor, honorary' and not hg[2], '"Thor": Heralds of Galactus (reserved) is found through its honorary member', hg)
            pg.click('.index-nav a[data-cat="mindset"]'); f = pg.evaluate("() => [document.activeElement.closest('li') && document.activeElement.closest('li').dataset.cat, document.activeElement.closest('#results') !== null]")
            R.check(f == ['mindset', True], '"Thor": a category goes to its first result', f)
            pg.focus('#index-search'); pg.keyboard.press('Escape'); pg.wait_for_timeout(350)
            R.check(pg.evaluate(SNAP) == before and pg.input_value('#index-search') == '' and '?' not in pg.url, 'Esc: every tile, strip and count is back exactly as it was; the address is clean')

            search(pg, 'aven'); got = [g[0] for g in pg.evaluate(FOUND)]
            R.check(got == ['links/avengers.html', 'links/new-avengers.html'], 'A link\u2019s name: "aven" finds Avengers and New Avengers', got)
            search(pg, 'clark'); got = pg.evaluate(FOUND); sm = [x['href'] for x in PG.values() if 'superman' in x['members']]
            R.check(sorted(g[0] for g in got) == sorted(sm) and all(g[1] == 'Superman' for g in got), 'A real name: "clark" finds Superman\u2019s %d links and names him' % len(sm), len(got))
            search(pg, 'super'); got = pg.evaluate(FOUND); head = pg.evaluate("() => document.querySelector('#results .index-head p').textContent")
            R.check(got[0][0] == 'links/super-soldier.html' and 'by name' in head and 'through a Champion' in head, '"super": the link by name comes first, then the links through Champions', [got[0], head])
            search(pg, '  THOR  '); R.check(len(pg.evaluate(FOUND)) == len(thor) + 1, 'Capitals and spaces around the word don\u2019t matter')
            search(pg, 'zzz'); z = pg.evaluate("() => [document.querySelector('#results h2').textContent, document.querySelector('#results .quiet').hidden, document.querySelector('#results .tiles').hidden, document.querySelector('.index-count').textContent]")
            R.check(z == ['No links', False, True, '0 of %d links' % len(PG)], 'Nothing found: says so, with a button', z)
            pg.click('#results .quiet button'); pg.wait_for_timeout(350)
            R.check(pg.evaluate(SNAP) == before and pg.evaluate("() => document.activeElement.id") == 'index-search', '"Clear the search" puts everything back and returns to the box')
            search(pg, 'thor'); pg.fill('#index-search', ''); pg.wait_for_timeout(350)
            R.check(pg.evaluate(SNAP) == before, 'Emptying the box by hand puts everything back')

            # the address
            search(pg, 'Frieza'); pg.wait_for_timeout(400); n = len(pg.evaluate(FOUND))
            R.check(pg.url.endswith('links.html?q=Frieza'), 'The address keeps the search (?q=)', pg.url)
            with pg.expect_navigation(): pg.click('#results .link-tile >> nth=0')
            pg.go_back(); pg.wait_for_function("() => document.querySelector('#index-search') && !document.querySelector('.search').hidden")
            R.check(pg.input_value('#index-search') == 'Frieza' and len(pg.evaluate(FOUND)) == n, 'Back from a link page: the same search and results', [pg.input_value('#index-search'), n])
            pg.goto(S.base + PAGE + '?q=wolverine'); ready(pg)
            R.check(pg.input_value('#index-search') == 'wolverine' and len(pg.evaluate(FOUND)) == sum(1 for x in PG.values() if 'wolverine' in x['members'] or 'wolverine' in honorary(x)), 'A shared address with ?q= opens on its results')
            pg.goto(S.base + PAGE + '#mindset'); ready(pg); pg.wait_for_timeout(200)
            R.check(0 <= pg.evaluate("() => Math.round(document.getElementById('mindset').getBoundingClientRect().top)") <= 40, 'A breadcrumb\u2019s address (links.html#mindset) lands on the panel')
            c.close()
            # phones: four portraits; the "+N" after a search counts for four
            c = context(390, 844, has_touch=True); pg = opened(c); search(pg, 'Thor')
            ph = pg.evaluate("() => [...document.querySelectorAll('#results .tiles > li')].map(li => { const n = li.dataset.m.split(' ').filter(Boolean).length, f = [...li.querySelectorAll('.sl')].filter(e => e.getClientRects().length), m = [...li.querySelectorAll('.more')].filter(e => e.getClientRects().length).map(e => e.textContent); return f.length === Math.min(n, 4) && (n > 4 ? m[0] === '+' + (n - 3) && m.length === 1 : !m.length); })")
            R.check(all(ph) and len(ph) == len(thor) + 1, 'Phone: results show four portraits, and "+N" counts the rest', ph)
            R.check(pg.evaluate("() => document.documentElement.scrollWidth <= document.documentElement.clientWidth"), 'Phone: results stay inside the window'); c.close()

        if 'music' in want:
            c = context(1100, 900, init=PREF % 'false'); pg = c.new_page()
            pg.add_init_script("window.__plays = 0; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays++; return o.apply(this, arguments); };")
            pg.goto(S.base + PAGE); ready(pg); pg.mouse.click(5, 500); pg.keyboard.press('Tab'); search(pg, 'thor'); pg.click('.index-nav a >> nth=0'); pg.keyboard.press('Escape'); pg.wait_for_timeout(1200)
            R.check(not pg.evaluate('window.__plays') and not pg.evaluate(STATE)['playing'], 'Music off: nothing plays, clicks, keys and a search included'); c.close()
            c = context(1100, 900, init=PREF % 'true'); pg = c.new_page()
            play = lambda t: pg.wait_for_function("t => window.ArchiveMusic && ArchiveMusic.state().playing && ArchiveMusic.state().track === t && ArchiveMusic.state().time > 0.3", arg=t, timeout=20000)
            def step(sel, track, what):
                before = pg.evaluate(STATE)
                with pg.expect_navigation(): pg.click(sel)
                try: play(track); now = pg.evaluate(STATE); good = now['time'] > before['time'] - 1.5
                except Exception: now = pg.evaluate("() => window.ArchiveMusic && ArchiveMusic.state()"); good = False
                R.check(good and now['track'] == track, what, [before, now])
            pg.goto(S.base + 'champions.html'); play('multiversal'); pg.wait_for_timeout(3000)
            pg.evaluate("() => { const x = document.createElement('a'); x.id = 'go'; x.textContent = 'go'; x.href = 'links.html'; x.style.cssText = 'position:fixed;top:0;left:0;z-index:999'; document.body.append(x); }")
            step('#go', 'multiversal', 'Music on: roster > links.html carries on with Multiversal')
            pg.wait_for_timeout(2500)
            step('.link-tile[href="links/villain.html"]', 'multiversal', 'links.html > Villain (mixed) carries on with Multiversal')
            pg.wait_for_timeout(2500)
            step('.crumbs a[href="../links.html#morality"]', 'multiversal', 'Villain > its breadcrumb back to links.html#morality carries on')
            c.close()
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    sys.exit(main())
