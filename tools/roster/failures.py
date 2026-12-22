"""Phase 1: a data file that fails is a visible error, not a silent placeholder.

Three cases, each in its own page:
  blocked  — the request for data/champions/batman.js is aborted (404-like)
  empty    — goku.js loads but defines no data
  timeout  — thor.js never answers: after 8 seconds the card is marked; when the file
             finally arrives, the card is restored and the notice clears
Each checks: the notice names the Champion and offers Reload; the card stays and is marked;
the other 39 cards and the filters still work; console.error names the file; no page errors.

    python failures.py [--root SITE]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C, time

CASES = [('blocked', 'batman', 'Batman'), ('empty', 'goku', 'Goku'), ('timeout', 'thor', 'Thor')]


def main():
    a = C.args()
    R = C.Report('failures')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        for kind, slug, name in CASES:
            ctx = b.new_context(viewport={'width': 1400, 'height': 900})
            pg = ctx.new_page()
            errors, console_errors = [], []
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.on('console', lambda m: m.type == 'error' and console_errors.append(m.text))
            held = []
            pat = '**/data/champions/%s.js' % slug
            if kind == 'blocked':
                pg.route(pat, lambda route: route.abort())
            elif kind == 'empty':
                pg.route(pat, lambda route: route.fulfill(status=200, content_type='text/javascript', body='/* no data */'))
            else:
                pg.route(pat, lambda route: held.append(route))      # never answered until we say so
            t = time.time()
            pg.goto(S.base + 'champions.html', wait_until='domcontentloaded')   # a held script delays the load event
            R.check(pg.text_content('#count') == '40', '%s: first paint still shows all 40 cards' % kind, pg.text_content('#count'))
            pg.wait_for_selector('#load-notice:not([hidden])', timeout=12000)
            waited = time.time() - t
            if kind == 'timeout':
                R.check(7.5 <= waited <= 10, 'timeout: the notice comes after about 8 seconds', '%.1fs' % waited)
            C.settled(pg)
            text = pg.text_content('#load-notice')
            R.check(name in text and pg.locator('#load-notice button', has_text='Reload').count() == 1,
                    '%s: the notice names %s and offers Reload' % (kind, name), text.strip())
            card = pg.locator('.champion-card[data-slug="%s"]' % slug)
            R.check(card.count() == 1 and 'is-error' in card.get_attribute('class') and not card.is_hidden(),
                    '%s: the card stays, marked' % kind, card.get_attribute('class'))
            R.check(card.evaluate('c => c.tagName') == 'A', '%s: the card is still a link to its sheet' % kind)
            R.check(any(slug + '.js' in m for m in console_errors), '%s: console.error names the file' % kind, console_errors[:2])
            R.check(pg.evaluate('__ROSTER_PAGE__.failures()') == [slug], '%s: only this Champion failed' % kind)
            npills = pg.locator('.filter-pill').count()
            R.check(npills > 150, '%s: the filter pills were built from the other 39 files' % kind, npills)
            # Filters still work: Hero pill
            C.pill(pg, 'link', 'Hero')
            hero = int(pg.text_content('#count'))
            R.check(0 < hero < 40 and card.is_hidden(), '%s: a link filter still works and leaves the failed card out' % kind, hero)
            C.pill(pg, 'link', 'Hero')
            C.close_filters(pg)
            pg.fill('#search', name.lower())
            R.check(not card.is_hidden(), '%s: search still finds the failed card' % kind)
            pg.fill('#search', '')
            if kind == 'timeout':
                # Let the file through now: the card should be restored and the notice cleared.
                for r in held: r.continue_()
                pg.wait_for_selector('#load-notice', state='hidden', timeout=5000)
                R.check('is-error' not in card.get_attribute('class'), 'timeout: a late file restores the card and clears the notice')
                C.pill(pg, 'link', 'Hero')
                R.check(not card.is_hidden(), 'timeout: the late Champion now counts in link filters (Thor is a Hero)', pg.text_content('#count'))
            R.check(not errors, '%s: no page errors' % kind, errors[:3])
            ctx.close()
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
