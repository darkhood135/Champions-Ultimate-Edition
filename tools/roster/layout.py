"""Phase 2 (layout): geometry of champions.html.

- Widths: rail at 1500+, drawer at 1000-1499, sheet under 1000; card columns; no horizontal
  overflow at 360 / 390 / 999 / 1000 / 1279 / 1280 / 1499 / 1500 / 1880 / 2000 / 2560.
- Shelves: order on screen = order of first appearance; every shelf is a full row and every
  shelf bar the same width, however few cards it has (Tyler, 2026-12-20: no packing), with the
  spotlight column off and on, Finished only on and off, at 2000 / 1500 / 1100 / 390px.
- Sticky: the toolbar sticks to the top; on phones only its second row (search + Filters)
  sticks and the sticky chrome is no taller than 60px; shelf headers stick under the toolbar
  at 1000px+ and not on phones.
- The rail fits in the window (header on screen or scrolled away).
- The spotlight column (on since Phase 3; the switch is tested too): 380 / 350 / 300px wide, sticky,
  never under the music pill (64px kept free at the bottom) at 900px tall, page top or scrolled;
  hidden on phones.

    python layout.py [--root SITE]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C

ROWS = """() => Array.from(document.querySelectorAll('#shelves .shelf')).filter(s => !s.hidden).map(s => {
  const r = s.getBoundingClientRect(); return { id: s.dataset.universe, top: Math.round(r.top + scrollY), left: Math.round(r.left),
    w: Math.round(r.width) }; })"""


def rows_of(shelves):
    rows = []
    for s in shelves:
        if rows and abs(rows[-1][0]['top'] - s['top']) <= 1: rows[-1].append(s)
        else: rows.append([s])
    return [[s['id'] for s in r] for r in rows]


def main():
    a = C.args()
    R = C.Report('layout')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()

        def page(w, h=900, q=''):
            phone = w < 1000
            ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=phone, has_touch=phone)
            pg = ctx.new_page(); pg.goto(S.base + 'champions.html' + q); C.settled(pg); pg.wait_for_timeout(300)
            return ctx, pg

        # ---- widths and overflow
        for w in (360, 390, 999, 1000, 1279, 1280, 1499, 1500, 1880, 2000, 2560):
            for q in ('', '?fin=0'):
                ctx, pg = page(w, 900, q)
                lay = pg.evaluate('__ROSTER_PAGE__.layout()')
                ov = pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                want = 'rail' if w >= 1500 else 'drawer' if w >= 1000 else 'sheet'
                if q == '':
                    # Phase 3: the spotlight column is on, so the shelves are narrower (3 columns at 1000px)
                    body_w = pg.evaluate("document.getElementById('champion-grid').clientWidth")
                    fit = max(1, (body_w + 14) // (148 + 14)) if w >= 1000 else 3
                    R.check(lay['rail'] == want and lay['cols'] == fit and (w < 1000 or lay['spotlight']),
                            '%dpx: filters as %s, %d card columns (spotlight column %s)' % (w, want, lay['cols'], 'on' if lay['spotlight'] else 'off'), lay)
                R.check(ov <= 0, '%dpx%s: no horizontal overflow' % (w, ' (Finished only off)' if q else ''), ov)
                ctx.close()

        # ---- shelves: order, one shelf per row, every bar the same width
        for w in (2000, 1500, 1100, 390):
            for q in ('', '?fin=0'):
                for spot in ((False, True) if w >= 1000 else (False,)):
                    ctx, pg = page(w, 900, q)
                    if spot: pg.evaluate('__ROSTER_PAGE__.setSpotlightColumn(true)'); pg.wait_for_timeout(200)
                    sh = pg.evaluate(ROWS)
                    widths = pg.evaluate("""() => Array.from(document.querySelectorAll('#shelves .shelf:not([hidden]) .shelf-head'))
                        .map(h => Math.round(h.getBoundingClientRect().width))""")
                    main_w = pg.evaluate("Math.round(document.getElementById('shelves').getBoundingClientRect().width)")
                    label = '%dpx%s%s' % (w, ' Finished only off' if q else '', ' + spotlight' if spot else '')
                    order = [s['id'] for s in sorted(sh, key=lambda s: (s['top'], s['left']))]
                    R.check(order == [s['id'] for s in sh], '%s: shelves on screen in order of first appearance (%d)' % (label, len(sh)), order[:5])
                    R.check(all(len(r) == 1 for r in rows_of(sh)), '%s: every shelf on its own row' % label, [r for r in rows_of(sh) if len(r) > 1])
                    R.check(widths and max(widths) - min(widths) <= 1 and abs(widths[0] - main_w) <= 1,
                            '%s: every shelf bar the same width (%dpx, the full row)' % (label, main_w), sorted(set(widths)))
                    if w == 2000 and not q:
                        R.note('%s: page height %dpx' % (label, pg.evaluate('document.documentElement.scrollHeight')))
                    ctx.close()

        # ---- sticky toolbar and shelf headers
        for w in (2000, 1100):
            ctx, pg = page(w)
            pg.evaluate("""() => { const s = document.querySelector('.shelf[data-universe="marvel"]');
                window.scrollTo(0, s.getBoundingClientRect().top + scrollY + 260); }"""); pg.wait_for_timeout(250)
            g = pg.evaluate("""() => ({ tb: document.getElementById('toolbar').getBoundingClientRect().top,
                tbh: document.getElementById('toolbar').offsetHeight,
                head: document.querySelector('.shelf[data-universe="marvel"] .shelf-head').getBoundingClientRect().top })""")
            R.check(abs(g['tb']) <= 1, '%dpx: the toolbar sticks to the top' % w, g)
            R.check(abs(g['head'] - g['tbh']) <= 2, '%dpx: the shelf header sticks under the toolbar' % w, g)
            ctx.close()
        # ---- the site bar: the same as on links.html, and it scrolls away
        BAR = """() => { const r = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(x => Math.round(x)); };
            const st = e => { const c = getComputedStyle(e); return [c.color, c.backgroundColor, c.font, c.letterSpacing, c.padding, c.borderBottom, c.display]; };
            return [...document.querySelectorAll('.site-bar, .site-bar *')].map(e => [e.tagName, e.matches('[aria-current]') || e.closest('.site-nav, .site-menu nav') ? '' : e.textContent.trim().slice(0, 20), e.matches('a[aria-current]') ? 'current' : r(e).concat(st(e))]); }"""
        for w in (2000, 1500, 1100, 1040, 1039, 390, 320):
            ctx, pg = page(w, 900 if w >= 1000 else 844)
            mine = pg.evaluate(BAR); cur = pg.eval_on_selector_all('.site-bar a[aria-current]', 'n => n.map(a => a.textContent + " " + a.getAttribute("aria-current"))')
            pg.evaluate('window.scrollTo(0, 700)'); pg.wait_for_timeout(200)
            gone = pg.evaluate("document.querySelector('.site-bar').getBoundingClientRect().bottom <= 0 && getComputedStyle(document.querySelector('.site-bar')).position === 'relative'")
            pg.goto(S.base + 'links.html'); pg.wait_for_timeout(500)
            # the scrollbar's room is kept on the roster, so centred parts can sit a few px apart: compare without the left edge
            other = pg.evaluate(BAR); strip = lambda x: [[t, n, v if v == 'current' else v[1:]] for t, n, v in x]
            pairs = [(x, y) for x, y in zip(strip(mine), strip(other)) if 'current' not in (x[2], y[2])]
            skip = ('HEADER', 'DIV', 'NAV')      # as wide as the window, scrollbar's room apart
            diff = [(x, y) for x, y in pairs if x != y and not (x[0] in skip and x[2][0::1][2:] == y[2][0::1][2:])]
            R.check(len(mine) == len(other) and not diff, '%dpx: the site bar is the one on links.html (%d parts)' % (w, len(mine)), diff[:2])
            R.check(cur == ['Champions page'] * 2, '%dpx: Champions is the current section' % w, cur)
            R.check(gone, '%dpx: the site bar scrolls away' % w)
            ctx.close()

        # ---- every phone and small tablet width: two toolbar rows, only the second sticks
        ctx, pg = page(999, 800); bad = []
        for w in list(range(320, 1000, 6)) + [999]:
            pg.set_viewport_size({'width': w, 'height': 800}); pg.evaluate('window.scrollTo(0, 900)'); pg.wait_for_timeout(60)
            g = pg.evaluate("""() => { const b = s => document.querySelector(s).getBoundingClientRect(); return { stuck: Math.round(b('#toolbar').bottom), bar: Math.round(b('#toolbar').height),
                gap: Math.round(b('.search-wrap').top - b('.view-switch').bottom), over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; }""")
            if g['stuck'] > 60 or g['bar'] > 120 or g['gap'] != 8 or g['over'] > 0: bad.append([w, g])
        R.check(not bad, '320 to 999px: the toolbar is two rows, 8px apart, and no more than 60px of it sticks', bad[:4])
        ctx.close()

        ctx, pg = page(390, 844)
        pg.evaluate('window.scrollTo(0, 1600)'); pg.wait_for_timeout(250)
        g = pg.evaluate("""() => { const r = s => document.querySelector(s).getBoundingClientRect();
            const tb = r('#toolbar');
            return { tbBottom: Math.round(tb.bottom), search: Math.round(r('.search-wrap').top), filters: Math.round(r('#filter-toggle').top),
                     view: Math.round(r('.view-switch').bottom), heads: Array.from(document.querySelectorAll('.shelf:not([hidden]) .shelf-head'))
                       .map(h => getComputedStyle(h).position) }; }""")
        R.check(g['view'] <= 0, '390px: the first toolbar row (view, Finished, count) scrolls away', g)
        R.check(0 <= g['search'] <= 12 and 0 <= g['filters'] <= 12, '390px: search and Filters stay at the top', g)
        R.check(g['tbBottom'] <= 60, '390px: sticky chrome is %dpx (no more than 60)' % g['tbBottom'], g['tbBottom'])
        R.check(all(x != 'sticky' for x in g['heads']), '390px: shelf headers do not stick', sorted(set(g['heads'])))
        ctx.close()

        # ---- rail fits the window
        for w in (2000, 1500):
            ctx, pg = page(w, 900)
            for y in (0, 140, 1200):
                pg.evaluate('window.scrollTo(0, %d)' % y); pg.wait_for_timeout(200)
                r = pg.evaluate("() => { const r = document.getElementById('filter-panel').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, ih: innerHeight }; }")
                R.check(r['bottom'] <= r['ih'] + 1, '%dpx scrolled %d: the rail ends inside the window (%d of %d)' % (w, y, r['bottom'], r['ih']), r)
            ctx.close()

        # ---- the spotlight column (on since Phase 3; switched off and on again here, as the switch still exists)
        for w, width in ((2000, 380), (1500, 380), (1499, 350), (1280, 350), (1279, 300), (1000, 300)):
            ctx, pg = page(w, 900)
            pg.wait_for_function("() => { const p = document.querySelector('.axm-pill'); return p && getComputedStyle(p).position === 'fixed'; }", timeout=15000)
            pg.evaluate('__ROSTER_PAGE__.setSpotlightColumn(false)'); pg.wait_for_timeout(100)
            off = pg.evaluate("() => document.getElementById('spotlight').hidden && !document.getElementById('roster-layout').classList.contains('has-spotlight')")
            pg.evaluate('__ROSTER_PAGE__.setSpotlightColumn(true)'); pg.wait_for_timeout(400)
            R.check(off, '%dpx: the spotlight column switch still turns it off' % w)
            for y in (0, 1500):
                pg.evaluate('window.scrollTo(0, %d)' % y); pg.wait_for_timeout(200)
                r = pg.evaluate("""() => { const r = document.getElementById('spotlight').getBoundingClientRect();
                    const p = document.querySelector('.axm-pill').getBoundingClientRect();
                    return { w: Math.round(r.width), top: Math.round(r.top), bottom: Math.round(r.bottom), ih: innerHeight,
                             tb: document.getElementById('toolbar').getBoundingClientRect().bottom, pill: Math.round(p.top) }; }""")
                R.check(abs(r['w'] - width) <= 1, '%dpx: spotlight column %dpx wide' % (w, width), r['w']) if y == 0 else None
                R.check(r['bottom'] <= r['pill'] - 4 and r['top'] >= r['tb'] - 1,
                        '%dpx scrolled %d: spotlight column below the toolbar and clear of the music pill (bottom %d, pill top %d)'
                        % (w, y, r['bottom'], r['pill']), r)
            ctx.close()
        ctx, pg = page(390, 844)
        pg.evaluate('__ROSTER_PAGE__.setSpotlightColumn(true)'); pg.wait_for_timeout(200)
        R.check(not pg.is_visible('#spotlight'), '390px: no spotlight column on phones (a bottom sheet opens on a pin)')
        ctx.close()
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
