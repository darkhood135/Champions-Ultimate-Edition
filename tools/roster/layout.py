"""Phase 2 (layout): geometry of champions.html.

- Widths: rail at 1500+, drawer at 1000-1499, sheet under 1000; card columns; no horizontal
  overflow at 360 / 390 / 999 / 1000 / 1279 / 1280 / 1499 / 1500 / 1880 / 2000 / 2560.
- The grid (one, in roster order, since 2026-12-23): cards on screen in roster order, every row
  full but the last, every card the same width, the grid as wide as its column, with the
  spotlight column off and on, Finished only on and off, at 2000 / 1500 / 1100 / 390px.
- The Universes group: every universe's pill and its theme button sit joined on one line and
  inside the rail, drawer or sheet, with 9 universes (Finished only on) and all 22 (off).
- Sticky: the toolbar sticks to the top; on phones only its second row (search + Filters)
  sticks and the sticky chrome is no taller than 60px.
- The rail fits in the window (header on screen, scrolled, or at the end of the page).
- The spotlight column (on since Phase 3; the switch is tested too): 380 / 350 / 300px wide, sticky,
  never under the music pill (64px kept free at the bottom) or the toolbar at 900px tall: page
  top, mid-page and the end of the page; hidden on phones.

    python layout.py [--root SITE]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C

CARDS = """() => { const g = document.getElementById('flat-grid').getBoundingClientRect();
  const col = document.getElementById('champion-grid').getBoundingClientRect();
  return { grid: [Math.round(g.left), Math.round(g.width)], col: [Math.round(col.left), Math.round(col.width)],
    grids: document.querySelectorAll('#champion-grid .card-grid').length,
    order: __ROSTER_PAGE__.entries().map(e => e.slug),
    cards: Array.from(document.querySelectorAll('#flat-grid .card-cell')).filter(c => !c.hidden).map(c => { const r = c.getBoundingClientRect();
      return { slug: c.querySelector('.champion-card').dataset.slug, top: Math.round(r.top + scrollY), left: Math.round(r.left), w: Math.round(r.width * 10) / 10 }; }) }; }"""

# Every listed universe: its pill and (where it has a theme) the button, against the panel they sit in.
PAIRS = """() => { const panel = document.getElementById('filter-groups').getBoundingClientRect();
  return Array.from(document.querySelectorAll('.uni-pair')).filter(p => !p.hidden).map(p => {
    const a = p.querySelector('.filter-pill').getBoundingClientRect(), pl = p.querySelector('.uni-play'), b = pl && pl.getBoundingClientRect();
    return { id: p.dataset.universe, play: !!pl, joined: !pl || (Math.abs(b.left - a.right) <= 1.5 && Math.abs(b.top - a.top) <= 0.5 && Math.abs(b.height - a.height) <= 0.5),
      inside: a.left >= panel.left - 0.5 && (b || a).right <= panel.right + 0.5, lines: Math.round(a.height), w: b ? Math.round(b.width) : 0 }; }); }"""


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
                    # Phase 3: the spotlight column is on, so the grid is narrower (3 columns at 1000px)
                    body_w = pg.evaluate("document.getElementById('champion-grid').clientWidth")
                    fit = max(1, (body_w + 14) // (148 + 14)) if w >= 1000 else 3
                    R.check(lay['rail'] == want and lay['cols'] == fit and (w < 1000 or lay['spotlight']),
                            '%dpx: filters as %s, %d card columns (spotlight column %s)' % (w, want, lay['cols'], 'on' if lay['spotlight'] else 'off'), lay)
                R.check(ov <= 0, '%dpx%s: no horizontal overflow' % (w, ' (Finished only off)' if q else ''), ov)
                ctx.close()

        # ---- the grid: roster order, full rows, equal cards
        for w in (2000, 1500, 1100, 390):
            for q in ('', '?fin=0'):
                for spot in ((False, True) if w >= 1000 else (False,)):
                    ctx, pg = page(w, 900, q)
                    pg.evaluate('__ROSTER_PAGE__.setSpotlightColumn(%s)' % ('true' if spot else 'false')); pg.wait_for_timeout(200)
                    g = pg.evaluate(CARDS); cols = pg.evaluate('__ROSTER_PAGE__.layout()')['cols']
                    label = '%dpx%s%s' % (w, ' Finished only off' if q else '', ' + spotlight' if spot else '')
                    cards = g['cards']
                    onscreen = [c['slug'] for c in sorted(cards, key=lambda c: (c['top'], c['left']))]
                    want = [s for s in g['order'] if s in set(onscreen)]
                    R.check(g['grids'] == 1 and onscreen == want and len(cards) == (414 if q else 40),
                            '%s: one grid, its %d cards on screen in roster order' % (label, len(cards)), onscreen[:4])
                    rows = {}
                    for c in cards: rows.setdefault(c['top'], []).append(c)
                    sizes = [len(rows[t]) for t in sorted(rows)]
                    R.check(all(n == cols for n in sizes[:-1]) and 0 < sizes[-1] <= cols,
                            '%s: rows of %d cards, only the last one short (%d rows)' % (label, cols, len(sizes)), sizes[-3:])
                    ws = [c['w'] for c in cards]
                    R.check(max(ws) - min(ws) <= 0.2 and g['grid'] == g['col'],
                            '%s: every card the same width (%.1fpx) and the grid as wide as its column (%dpx)' % (label, ws[0], g['col'][1]), (min(ws), max(ws), g['grid'], g['col']))
                    if w == 2000 and not q:
                        R.note('%s: page height %dpx' % (label, pg.evaluate('document.documentElement.scrollHeight')))
                    ctx.close()

        # ---- the Universes group: pill and theme button joined, on one line, inside the panel
        for w in (2000, 1500, 1100, 390, 320):
            for q, n in (('', 9), ('?fin=0', 22)):
                ctx, pg = page(w, 900 if w >= 1000 else 844, q)
                C.open_filters(pg); pg.wait_for_timeout(350)
                pr = pg.evaluate(PAIRS)
                one = min(x['lines'] for x in pr)
                bad = [x for x in pr if not x['joined'] or not x['inside'] or x['lines'] != one]
                R.check(len(pr) == n and sum(1 for x in pr if x['play']) == 9 and not bad,
                        '%dpx%s: %d universes listed, 9 with a theme button; each button joined to its pill, one line, inside the %s'
                        % (w, ' Finished only off' if q else '', len(pr), 'rail' if w >= 1500 else 'drawer' if w >= 1000 else 'sheet'), bad[:3])
                ctx.close()

        # ---- sticky toolbar and shelf headers
        # ---- sticky toolbar
        for w in (2000, 1100):
            ctx, pg = page(w)
            pg.evaluate("window.scrollTo(0, 620)"); pg.wait_for_timeout(250)
            g = pg.evaluate("""() => ({ tb: document.getElementById('toolbar').getBoundingClientRect().top, y: scrollY,
                tbh: document.getElementById('toolbar').offsetHeight })""")
            R.check(abs(g['tb']) <= 1 and g['y'] == 620, '%dpx: the toolbar sticks to the top' % w, g)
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
                gap: Math.round(b('.search-wrap').top - b('#finished-toggle').bottom), over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; }""")
            if g['stuck'] > 60 or g['bar'] > 120 or g['gap'] != 8 or g['over'] > 0: bad.append([w, g])
        R.check(not bad, '320 to 999px: the toolbar is two rows, 8px apart, and no more than 60px of it sticks', bad[:4])
        ctx.close()

        ctx, pg = page(390, 844)
        pg.evaluate('window.scrollTo(0, 1600)'); pg.wait_for_timeout(250)
        g = pg.evaluate("""() => { const r = s => document.querySelector(s).getBoundingClientRect();
            const tb = r('#toolbar');
            return { tbBottom: Math.round(tb.bottom), search: Math.round(r('.search-wrap').top), filters: Math.round(r('#filter-toggle').top),
                     view: Math.round(Math.max(r('#finished-toggle').bottom, r('.count-display, #count').bottom)), y: scrollY }; }""")
        R.check(g['view'] <= 0 and g['y'] == 1600, '390px: the first toolbar row (Finished, count) scrolls away', g)
        R.check(0 <= g['search'] <= 12 and 0 <= g['filters'] <= 12, '390px: search and Filters stay at the top', g)
        R.check(g['tbBottom'] <= 60, '390px: sticky chrome is %dpx (no more than 60)' % g['tbBottom'], g['tbBottom'])
        ctx.close()

        # ---- rail fits the window
        for w in (2000, 1500):
            ctx, pg = page(w, 900)
            for y in (0, 140, 600, 99999):
                pg.evaluate('window.scrollTo(0, %d)' % y); pg.wait_for_timeout(200)
                r = pg.evaluate("() => { const r = document.getElementById('filter-panel').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, ih: innerHeight, tb: document.getElementById('toolbar').getBoundingClientRect().bottom }; }")
                at = 'at the end of the page' if y > 9000 else 'scrolled %d' % y
                R.check(r['bottom'] <= r['ih'] + 1 and r['top'] >= r['tb'] - 1, '%dpx %s: the rail is below the toolbar and ends inside the window (%d of %d)' % (w, at, r['bottom'], r['ih']), r)
            ctx.close()

        # ---- the spotlight column (on since Phase 3; switched off and on again here, as the switch still exists)
        for w, width in ((2000, 380), (1500, 380), (1499, 350), (1280, 350), (1279, 300), (1000, 300)):
            ctx, pg = page(w, 900)
            pg.wait_for_function("() => { const p = document.querySelector('.axm-pill'); return p && getComputedStyle(p).position === 'fixed'; }", timeout=15000)
            pg.evaluate('__ROSTER_PAGE__.setSpotlightColumn(false)'); pg.wait_for_timeout(100)
            off = pg.evaluate("() => document.getElementById('spotlight').hidden && !document.getElementById('roster-layout').classList.contains('has-spotlight')")
            pg.evaluate('__ROSTER_PAGE__.setSpotlightColumn(true)'); pg.wait_for_timeout(400)
            R.check(off, '%dpx: the spotlight column switch still turns it off' % w)
            for y in (0, 600, 99999):
                pg.evaluate('window.scrollTo(0, %d)' % y); pg.wait_for_timeout(200)
                r = pg.evaluate("""() => { const r = document.getElementById('spotlight').getBoundingClientRect();
                    const p = document.querySelector('.axm-pill').getBoundingClientRect();
                    return { w: Math.round(r.width), top: Math.round(r.top), bottom: Math.round(r.bottom), ih: innerHeight,
                             tb: document.getElementById('toolbar').getBoundingClientRect().bottom, pill: Math.round(p.top) }; }""")
                R.check(abs(r['w'] - width) <= 1, '%dpx: spotlight column %dpx wide' % (w, width), r['w']) if y == 0 else None
                R.check(r['bottom'] <= r['pill'] - 4 and r['top'] >= r['tb'] - 1,
                        '%dpx %s: spotlight column below the toolbar and clear of the music pill (bottom %d, pill top %d)'
                        % (w, 'at the end of the page' if y > 9000 else 'scrolled %d' % y, r['bottom'], r['pill']), r)
            ctx.close()
        ctx, pg = page(390, 844)
        pg.evaluate('__ROSTER_PAGE__.setSpotlightColumn(true)'); pg.wait_for_timeout(200)
        R.check(not pg.is_visible('#spotlight'), '390px: no spotlight column on phones (a bottom sheet opens on a pin)')
        ctx.close()
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
