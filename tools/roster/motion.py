"""Phase 2 (layout): reduced motion.

With prefers-reduced-motion: reduce, the drawer and sheet open without sliding (in place on
the next frame), cards don't lift or zoom on hover or focus, chevrons don't animate. Without
it (control), the drawer slides and cards lift, so the test is measuring something real.

    python motion.py [--root SITE]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C

TRANSITIONS = """() => Object.fromEntries(['.filter-rail', '.champion-card', '.champion-image', '.fold-chev svg', '.filter-pill', '.uni-play']
  .map(s => [s, getComputedStyle(document.querySelector(s)).transitionDuration]))"""
RAIL_X = "() => new DOMMatrix(getComputedStyle(document.getElementById('filter-panel')).transform).m41 + new DOMMatrix(getComputedStyle(document.getElementById('filter-panel')).transform).m42"


def main():
    a = C.args()
    R = C.Report('motion')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        for motion in ('reduce', 'no-preference'):
            for w in (1100, 390):
                phone = w < 1000
                ctx = b.new_context(viewport={'width': w, 'height': 844}, reduced_motion=motion, is_mobile=phone, has_touch=phone)
                pg = ctx.new_page(); pg.goto(S.base + 'champions.html'); C.settled(pg); pg.wait_for_timeout(300)
                label = '%s, %dpx' % (motion, w)
                t = pg.evaluate(TRANSITIONS)
                moving = {k: v for k, v in t.items() if v.split(',')[0].strip() not in ('0s',)}
                pg.click('#filter-toggle')
                pg.wait_for_timeout(40)                       # two or three frames
                x = pg.evaluate(RAIL_X)
                pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
                if not phone:
                    card = pg.locator('a.champion-card').nth(3)
                    card.hover(); pg.wait_for_timeout(300)
                    tr = card.evaluate("c => getComputedStyle(c).transform")
                    img_tr = card.locator('.champion-image').evaluate("c => getComputedStyle(c).transform")
                if motion == 'reduce':
                    R.check(not moving, '%s: no transitions on the drawer/sheet, cards, chevrons, pills or the universe theme buttons' % label, moving)
                    R.check(abs(x) < 1, '%s: the %s is in place at once' % (label, 'sheet' if phone else 'drawer'), x)
                    if not phone:
                        R.check(tr in ('none', 'matrix(1, 0, 0, 1, 0, 0)') and img_tr in ('none', 'matrix(1, 0, 0, 1, 0, 0)'),
                                '%s: cards neither lift nor zoom on hover' % label, (tr, img_tr))
                else:
                    R.check(bool(moving), '%s (control): transitions are there without the setting' % label, t)
                    R.check(abs(x) > 5, '%s (control): the %s is still sliding 40ms after the press' % (label, 'sheet' if phone else 'drawer'), x)
                    if not phone:
                        R.check(tr not in ('none', 'matrix(1, 0, 0, 1, 0, 0)'), '%s (control): cards lift on hover' % label, tr)
                ctx.close()
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
