"""Phase 3 renders (shell, spotlight, pin, backdrop): Claude outputs/champions-page-rework/phase3-renders/.

At 2000 / 1500 / 1100 / 390px: the page at the top with nothing pinned (the first visible Champion
and the hint), and a pinned Champion in a form with its own backdrop (Goku Kaioken, Super Sonic,
Femme Soule Drunk, Frieza Full Power on the phone's bottom sheet). Also: Roster order view (the
emblem under the pin), a pinned placeholder, scrolled with a stuck shelf header, the rail beside the
backdrop credit, and Mechanics opened. Checks: no horizontal overflow, no page errors.

    python renders3.py [--root SITE]
"""
import os
from playwright.sync_api import sync_playwright
import phase1_common as C
import phase3_common as P


def main():
    a = C.args()
    out = os.path.join(a.root, 'Claude outputs', 'champions-page-rework', 'phase3-renders')
    os.makedirs(out, exist_ok=True)
    R = C.Report('renders3')
    shots = [
        (2000, 1100, '', 'desktop-2000', None),
        (2000, 1100, '?pin=goku&form=kaioken', 'desktop-2000-pinned-goku-kaioken', 'goku'),
        (2000, 1100, '?view=roster&pin=thor', 'desktop-2000-roster-order', 'thor'),
        (1500, 900, '', 'desktop-1500', None),
        (1500, 900, '?pin=sonic&form=super', 'desktop-1500-pinned-super-sonic', 'sonic'),
        (1500, 900, '?fin=0&pin=hawkeye', 'desktop-1500-pinned-placeholder', 'hawkeye'),
        (1100, 900, '', 'desktop-1100', None),
        (1100, 900, '?pin=femme-soule&form=drunk', 'desktop-1100-pinned-femme-drunk', 'femme-soule'),
        (390, 844, '', 'phone', None),
        (390, 844, '?pin=frieza&form=full-power', 'phone-pinned-frieza-full-power', 'frieza'),
    ]
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        for w, h, q, name, slug in shots:
            ctx, pg = P.open_page(b, S, w, h, q)
            if slug and w >= 1000: P.scroll_to(pg, slug)
            if slug:
                src = P.expected_backdrop(pg, slug, pg.evaluate(P.SPOT)['form'])
                if src: P.wait_backdrop(pg, src[0])
            pg.mouse.move(w / 2, 20)
            pg.wait_for_timeout(1200)
            pg.screenshot(path=os.path.join(out, name + '.png'))
            ov = pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
            R.check(ov <= 0 and not pg.errors, '%s: rendered, no overflow, no page errors' % name, [ov, pg.errors[:2]])
            ctx.close()
        # scrolled, with Mechanics open on the pinned Champion
        ctx, pg = P.open_page(b, S, 2000, 1100, '?pin=shadow&form=super')
        pg.evaluate('window.scrollTo(0, 1500)'); pg.wait_for_timeout(300)
        pg.click('#spotlight .sp-mcat:not([disabled])')
        pg.evaluate("() => { const s = document.getElementById('spotlight'); s.scrollTop = s.scrollHeight; }")
        P.wait_backdrop(pg, P.expected_backdrop(pg, 'shadow', 'super')[0]); pg.wait_for_timeout(1200)
        pg.screenshot(path=os.path.join(out, 'desktop-2000-scrolled-mechanics.png'))
        R.check(not pg.errors, 'desktop-2000-scrolled-mechanics: no page errors', pg.errors[:2])
        ctx.close()
        b.close()
    print('Renders in ' + out)
    raise SystemExit(R.save(a.out))


if __name__ == '__main__':
    main()
