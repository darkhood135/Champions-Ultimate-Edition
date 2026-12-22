"""Phase 4: the shared player's touch targets (lore/archive-ambience.css): 40px or more for the backdrop-credit
button, the pill and the library's buttons on a sheet, an Archive page and the roster, on a phone and an iPad;
a desktop with a mouse keeps its sizes. The library panel stays inside the window.

    python targets.py [--root SITE]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C

M = """() => { const o = {}; ['.axa-credit-btn', '.axm-pp', '.axm-open', '.axm-x', '.axm-tabs button', '.axm-big', '.axm-chip', '.axm-back', '.axm-vol input', '.axm-tile', '.axm-peek-play'].forEach(s =>
  document.querySelectorAll(s).forEach(e => { const r = e.getBoundingClientRect(); if (r.width) { const v = [Math.round(r.width), Math.round(r.height)]; if (!o[s] || v[1] < o[s][1]) o[s] = v; } })); 
  const p = document.querySelector('.axm-panel').getBoundingClientRect(); return { o, fits: p.top >= 0 && p.left >= 0 && p.right <= innerWidth + .5, over: document.documentElement.scrollWidth > innerWidth }; }"""


def main():
    a = C.args(); R = C.Report('targets')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        for path in ('champions/goku.html', 'lore/wiki/goku.html', 'champions.html'):
            for w, h, touch in ((390, 844, True), (1024, 1366, True), (1600, 1000, False)):
                ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=touch, has_touch=touch); pg = ctx.new_page()
                pg.goto(S.base + path); pg.wait_for_function("() => { const e = document.querySelector('.axm-pill'); return e && getComputedStyle(e).position === 'fixed'; }", timeout=15000)
                pg.wait_for_timeout(800); (pg.tap if touch else pg.click)('.axm-open'); pg.wait_for_timeout(300)
                if pg.locator('.axm-uni').count(): pg.locator('.axm-uni').first.click(); pg.wait_for_timeout(200)
                m = pg.evaluate(M); small = {k: v for k, v in m['o'].items() if v[1] < 40 or (v[0] < 40)}
                if touch: R.check(not small and m['fits'] and not m['over'], '%s at %d (touch): every target 40px or more; the library fits' % (path, w), small or m['o'])
                else: R.check(m['o']['.axm-pp'] == [36, 36] and m['o'].get('.axa-credit-btn', [30, 30]) == [30, 30] and m['o']['.axm-back'] == [28, 28], '%s at %d (mouse): sizes unchanged' % (path, w), m['o'])
                ctx.close()
        b.close()
    raise SystemExit(R.save(a.out))


if __name__ == '__main__':
    main()
