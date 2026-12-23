"""Phase 1: Back from a sheet restores scroll, search, filters, view and the filter panel.
Phase 2: the filter panel is a rail at 1500px+ and a modal drawer/sheet below that; a modal
can't be open when a card is clicked, so "the panel stays open" no longer applies. Fold state
is checked in folds.py. Since 2026-12-23 there is one view; two universe pills are pressed
instead, so the Universes group's state must survive Back, a reload and a shared link too.

Runs over http (tools/p4/range_server.py) and as file://, each with the browser's
back-forward cache on and off (off is the path that matters: the page is rebuilt and
must restore itself). Also checks a reload and a shared link (state from the URL alone).

    python backnav.py [--root SITE]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C

INIT = "addEventListener('pageshow', e => { window.__bfcache = e.persisted; });"

SETUP_Q = 'a'
SETUP = {'role': ['Striker', 'Berserker'], 'uni': ['marvel', 'dc'], 'link': [], 'tag': []}


def snapshot(pg):
    return pg.evaluate("""() => ({
      y: Math.round(scrollY), q: document.getElementById('search').value,
      active: Array.from(document.querySelectorAll('.filter-pill.active')).map(p => p.dataset.value).sort(),
      fin: document.getElementById('finished-toggle').getAttribute('aria-pressed'),
      count: document.getElementById('count').textContent,
      state: __ROSTER_PAGE__.state(), search: location.search, bf: window.__bfcache === true })""")


def run(R, b_args, url, label):
    with sync_playwright() as p:
        b = p.chromium.launch(args=b_args)
        ctx = b.new_context(viewport={'width': 1100, 'height': 800})
        ctx.add_init_script(INIT)
        pg = ctx.new_page()
        pg.goto(url); C.settled(pg)
        for cat in ('role', 'uni'):
            for r in SETUP[cat]:
                C.pill(pg, cat, r)
        C.close_filters(pg)
        pg.click('#finished-toggle')                  # Finished only off
        pg.fill('#search', SETUP_Q)
        pg.wait_for_timeout(400)                       # URL write is debounced 250ms while typing
        # Scroll so the last visible finished card sits mid-screen (a real, non-zero position).
        pg.evaluate("""() => { const cs = Array.from(document.querySelectorAll('a.champion-card:not([hidden])'));
            const c = cs[cs.length - 1]; window.scrollTo(0, Math.max(0, c.getBoundingClientRect().top + scrollY - innerHeight / 2)); }""")
        pg.wait_for_timeout(150)
        before = snapshot(pg)
        # A finished card that is already on screen, so the click doesn't scroll.
        href = pg.evaluate("""() => { const c = Array.from(document.querySelectorAll('a.champion-card:not([hidden])')).find(c => {
            const r = c.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; });
            if (!c) return null; c.setAttribute('data-test-target', '1'); return c.getAttribute('href'); }""")
        if not R.check(href, label + ': a finished card is on screen to click'):
            b.close(); return
        pg.click('[data-test-target]')                 # Phase 4: a click selects; Open sheet goes to the sheet
        pg.click('#spotlight .sp-open')
        pg.wait_for_url('**/champions/**'); pg.wait_for_load_state('load')
        pg.go_back(); pg.wait_for_load_state('load'); C.settled(pg); pg.wait_for_timeout(300)
        after = snapshot(pg)
        R.note('%s: back-forward cache used: %s; URL kept the state: %s' % (label, after['bf'], bool(after['search'])))
        for k in ('q', 'active', 'fin', 'count', 'state'):
            R.check(after[k] == before[k], '%s: Back keeps %s' % (label, k), '' if after[k] == before[k] else (before[k], after[k]))
        R.check(abs(after['y'] - before['y']) <= 2, '%s: Back restores scroll (%d)' % (label, before['y']), after['y'])

        # Reload: state from the URL, scroll from the snapshot.
        pg.evaluate('window.scrollTo(0, 500)'); pg.wait_for_timeout(100)
        y = pg.evaluate('Math.round(scrollY)')
        pg.reload(); pg.wait_for_load_state('load'); C.settled(pg); pg.wait_for_timeout(300)
        rl = snapshot(pg)
        R.check(rl['state'] == before['state'] and rl['count'] == before['count'], label + ': reload keeps the state', rl['state'])
        R.check(abs(rl['y'] - y) <= 2, label + ': reload restores scroll (%d)' % y, rl['y'])

        # A link someone shares: a fresh tab, no session snapshot.
        pg2 = b.new_context().new_page()
        pg2.goto(pg.url); C.settled(pg2)
        sh = snapshot(pg2)
        R.check(sh['state'] == before['state'] and sh['count'] == before['count'],
                label + ': the URL alone restores search, filters and Finished only', (pg.url.split('?')[-1], sh['state']))
        b.close()


def main():
    a = C.args()
    R = C.Report('backnav')
    with C.Server(a) as S:
        for bf in (True, False):
            args = [] if bf else ['--disable-features=BackForwardCache', '--disable-back-forward-cache']
            tag = 'bfcache ' + ('on' if bf else 'off')
            run(R, args, S.base + 'champions.html', 'http, ' + tag)
            run(R, args, C.file_url(a.root, 'champions.html'), 'file://, ' + tag)
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
