"""Phase 1: no failed requests on load with Finished only on, and none for portraits with it off.
Scrolls the whole page so every lazy image gets its chance to load. Also reports how many
portraits are requested (lazy loading: the old page asked for all 414 at once).

    python no404.py [--root SITE]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C


def scroll_all(pg):
    h = pg.evaluate('document.documentElement.scrollHeight')
    y = 0
    while y < h:
        pg.evaluate('y => window.scrollTo(0, y)', y); pg.wait_for_timeout(120)
        y += 600; h = pg.evaluate('document.documentElement.scrollHeight')
    pg.wait_for_load_state('networkidle')


def main():
    a = C.args()
    R = C.Report('no404')
    old = C.old_html(a)
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        for fin in (True, False):
            for label, url in (('new', 'champions.html'), ('old', 'champions-old.html')):
                ctx = b.new_context(viewport={'width': 1400, 'height': 900})
                C.serve_old(ctx, old)
                pg = ctx.new_page()
                bad, imgs, errs = [], [], []
                pg.on('response', lambda r: (bad.append((r.status, r.url)) if r.status >= 400 else None,
                                             imgs.append(r.url) if '/champion-images/' in r.url else None))
                pg.on('requestfailed', lambda r: bad.append(('failed', r.url)))
                pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.goto(S.base + url); pg.wait_for_load_state('networkidle')
                first = len(imgs)
                if not fin:
                    pg.click('#finished-toggle'); pg.wait_for_load_state('networkidle')
                scroll_all(pg)
                st = 'Finished only ' + ('on' if fin else 'off')
                bad = [x for x in bad if 'fonts.g' not in x[1]]
                if label == 'new':
                    if fin:
                        R.check(not bad, '%s: no failed requests' % st, bad[:6])
                    else:
                        R.check(not [x for x in bad if '/champion-images/' in x[1]], '%s: no failed portrait requests' % st, bad[:6])
                        R.check(not bad, '%s: no failed requests at all' % st, bad[:6])
                    R.check(not errs, '%s: no page errors' % st, errs[:3])
                    R.note('%s, new page: %d portraits requested before scrolling, %d after scrolling the whole page' % (st, first, len(imgs)))
                else:
                    R.note('%s, old page: %d portraits requested, %d failed requests' % (st, len(imgs), len(bad)))
                ctx.close()
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
