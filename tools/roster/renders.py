"""Renders of champions.html (Phase 2: layout; since 2026-12-23 one grid in roster order).

Phase 1 rendered the old page beside the new one; Phase 2 changes the layout on purpose, so this
now renders the layout set at 2000 / 1500 / 1100 / 390px into
"Claude outputs/champions-page-rework/phase2-renders/":

  <w>.png             top of the page, Finished only on
  <w>-spot.png        the same with the reserved spotlight column switched on (1000px and wider)
  <w>-full.png        the whole page (2000 and 390 only)
  <w>-filters.png     filters in use: rail (1500+), drawer (1100) or bottom sheet (390), with a role
                      and a tag on, so the pill counts, dimmed pills and chips show
  <w>-universe.png    two universes pressed (DC and Dragon Ball): their pills, chips and the backdrop
  <w>-all.png         Finished only off, scrolled to the first placeholders (all 22 universes in the rail)
  <w>-scrolled.png    scrolled down: sticky toolbar (phone: only the search row)

Checks: no horizontal overflow and no page errors in any of them.

    python renders.py [--root SITE] [--out DIR]
"""
import os
from playwright.sync_api import sync_playwright
import phase1_common as C

SIZES = [(2000, 1100), (1500, 950), (1100, 900), (390, 844)]


def open_page(b, S, w, h, q=''):
    phone = w < 1000
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if phone else 1,
                        is_mobile=phone, has_touch=phone)
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(S.base + 'champions.html' + q); C.settled(pg)
    pg.wait_for_timeout(500)
    return ctx, pg, errs


def main():
    a = C.args()
    out_dir = os.path.join(a.root, 'Claude outputs', 'champions-page-rework', 'phase2-renders')
    if a.out != C.OUT: out_dir = a.out
    os.makedirs(out_dir, exist_ok=True)
    R = C.Report('renders')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in SIZES:
            shots = []

            def shot(pg, name, full=False):
                path = os.path.join(out_dir, '%d%s.png' % (w, name))
                pg.screenshot(path=path, full_page=full)
                ov = pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                shots.append((name or 'top', ov))

            ctx, pg, errs = open_page(b, S, w, h)
            shot(pg, '')
            R.note('%dpx: page height %dpx (Finished only on)' % (w, pg.evaluate('document.documentElement.scrollHeight')))
            if w in (2000, 390): shot(pg, '-full', True)
            if w >= 1000:
                pg.evaluate('__ROSTER_PAGE__.setSpotlightColumn(true)'); pg.wait_for_timeout(250)
                shot(pg, '-spot')
                R.note('%dpx with the spotlight column: page height %dpx' % (w, pg.evaluate('document.documentElement.scrollHeight')))
                pg.evaluate('__ROSTER_PAGE__.setSpotlightColumn(false)'); pg.wait_for_timeout(150)
            C.pill(pg, 'role', 'Defender'); C.pill(pg, 'tag', 'Counter')
            pg.wait_for_timeout(300)
            shot(pg, '-filters')
            C.close_filters(pg)
            pg.click('#clear-filters') if not C.filters_modal(pg) else (C.open_filters(pg), pg.click('#clear-filters'), C.close_filters(pg))
            pg.evaluate("window.scrollTo(0, Math.round(document.documentElement.scrollHeight * 0.3))"); pg.wait_for_timeout(400)
            shot(pg, '-scrolled')
            ctx.close()

            ctx, pg, e2 = open_page(b, S, w, h, '?uni=dc&uni=dragon-ball')
            errs += e2
            C.open_filters(pg); pg.wait_for_timeout(400)
            shot(pg, '-universe')
            ctx.close()

            ctx, pg, e3 = open_page(b, S, w, h, '?fin=0')
            errs += e3
            pg.evaluate("""() => { const s = document.querySelector('.champion-card.placeholder, .champion-card.is-placeholder, div.champion-card');
                window.scrollTo(0, s.getBoundingClientRect().top + scrollY - 240); }""")
            pg.wait_for_timeout(600)
            shot(pg, '-all')
            ctx.close()

            bad = [n for n, ov in shots if ov > 0]
            R.check(not bad, '%dpx: no horizontal overflow (%d renders)' % (w, len(shots)), bad)
            R.check(not errs, '%dpx: no page errors' % w, errs[:3])
        b.close()
    R.note('renders in ' + out_dir)
    return R.save(a.out if a.out != out_dir else C.OUT)


if __name__ == '__main__':
    raise SystemExit(main())
