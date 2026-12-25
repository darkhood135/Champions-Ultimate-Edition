"""
test_bar_pages.py - the site bar on the pages that have no test of their own (2026-12-25)
Record: Project doc claude/site-bar-sheets-plan.md.

  python test_bar_pages.py [--root SITE] [--fonts DIR] [--only bar,keys] [--pages champions/goku.html,battlefields.html]

Setup and options as test_link_pages.py (beside this file), whose helpers it borrows.
The pages: the Champion sheets (champions/*.html; js/champion-sheet.js draws the sheet under the bar) and the hand-written
battlefield pages (battlefields.html, battlefields/*.html, battlefield-template.html). Whether each page's bar says what
data/site-nav.js says is tools/roster/check_roster.js's job; this is what only a browser can tell.

bar    at 2000, 1040, 1039 and 390px: no request to the site fails and no page error; the bar is the first thing on the
       page and as wide as the window; the page starts under it; one section is marked as the current one; nothing is
       wider than the window (KNOWN_WIDE lists a page that already was, and says so in the results); the links on one row
       down to 1040px, the Menu button under that
menu   at 390px: the Menu button opens the list, every link in it can be pressed (nothing of the page lies over it, a
       Champion sheet's sticky form bar included), Esc closes it and gives the button the focus back, a press outside closes it
keys   the first Tab shows the skip link; Enter on it and the next Tab is inside the page's content, past the bar
nojs   with JavaScript off: the bar is there and its menu opens; a Champion stub says where its content lives
"""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE), str(HERE.parent / 'roster')]
import phase1_common as C
from test_link_pages import fonts
from playwright.sync_api import sync_playwright

SIZES = [(2000, 1100), (1040, 900), (1039, 900), (390, 844)]
SECTION = {'champions': 'Champions', 'battlefields': 'Battlefields'}
# pages that were wider than a phone's window before they had the bar, and why: listed in the results, not failed. The bar itself must still fit.
KNOWN_WIDE = {'battlefields/the-backrooms.html': 'one obstacle tag ("Special Tile \u00b7 Resource Restore") does not wrap, so the page is 36px wider than a 390px window'}

LOOK = """() => {
  const W = document.documentElement.clientWidth, vis = e => e.getClientRects().length > 0, bar = document.querySelector('body > .site-bar'), b = bar.getBoundingClientRect();
  const first = [...document.body.children].filter(e => vis(e) && !e.matches('.skip-link, .site-bar, script, .cs-backdrop') && !['fixed', 'absolute'].includes(getComputedStyle(e).position))[0];
  const nav = [...document.querySelectorAll('.site-nav a')].filter(vis), tops = new Set(nav.map(e => Math.round(e.getBoundingClientRect().top)));
  const over = [...document.querySelectorAll('.site-bar *')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return r.right > W + 0.5 || r.left < -0.5; }).map(e => e.className || e.tagName);
  return { top: b.top + scrollY, left: b.left, width: b.width, W, height: b.height, under: first ? first.getBoundingClientRect().top + scrollY - b.bottom - scrollY : null, firstIs: first ? (first.className || first.tagName) : null,
    sw: document.documentElement.scrollWidth - W, over, navShown: nav.length, rows: tops.size, menuShown: vis(document.querySelector('.site-menu summary')),
    current: [...document.querySelectorAll('.site-nav a[aria-current]')].map(e => e.textContent + '=' + e.getAttribute('aria-current')),
    main: !!document.getElementById('main'), mains: document.querySelectorAll('[id="main"]').length, skip: document.querySelector('.skip-link').getAttribute('href') }; }"""
# every link in the open menu: is it the thing under its own middle?
MENU = """() => [...document.querySelectorAll('.site-menu nav a')].map(a => { const r = a.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { name: a.textContent, shown: r.height > 0, on: e === a || a.contains(e), h: Math.round(r.height), top: (e && (e.className || e.tagName)) + '' }; })"""


def pages(root):
    out = [('champions/' + p.name, 'champions') for p in sorted((root / 'champions').glob('*.html'))]
    out += [('battlefields.html', 'battlefields')] + [('battlefields/' + p.name, 'battlefields') for p in sorted((root / 'battlefields').glob('*.html'))]
    # the template is written to be copied into battlefields/: its paths only work from there, so it is tested from a copy served there
    return out + [('battlefield-template.html', 'battlefields')]


def main():
    a = C.args(lambda ap: (ap.add_argument('--fonts'), ap.add_argument('--only', default=''), ap.add_argument('--pages', default='')))
    want = set(a.only.split(',')) if a.only else set('bar menu keys nojs'.split())
    R, root = C.Report('bar_pages'), Path(a.root)
    todo = [p for p in pages(root) if not a.pages or p[0] in a.pages.split(',')]
    R.check(len(todo) >= 1 and (a.pages or len(todo) >= 45), '%d pages to test (the Champion sheets and the battlefield pages)' % len(todo))
    template = (root / 'battlefield-template.html').read_bytes()

    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()

        def context(w, h, js=True):
            c = b.new_context(viewport={'width': w, 'height': h}, java_script_enabled=js); fonts(c, a.fonts)
            # the template, served where a copy of it would live
            c.route('**/battlefields/template-as-copied.html', lambda r: r.fulfill(content_type='text/html; charset=utf-8', body=template))
            return c

        def url(page): return S.base + ('battlefields/template-as-copied.html' if page == 'battlefield-template.html' else page)

        def arrive(pg, page):
            pg.goto(url(page))
            if page.startswith('champions/'): pg.wait_for_function("() => document.querySelector('.cs-root #main')", timeout=20000)
            pg.wait_for_function("() => document.fonts.status === 'loaded'", timeout=20000); pg.wait_for_timeout(150)

        if 'bar' in want:
            for w, h in SIZES:
                c = context(w, h); pg = c.new_page(); bad, errs, wrong = [], [], []
                pg.on('response', lambda r: bad.append('%d %s' % (r.status, r.url[len(S.base):])) if r.url.startswith(S.base) and r.status >= 400 else None)
                pg.on('requestfailed', lambda r: bad.append('failed ' + r.url[len(S.base):]) if r.url.startswith(S.base) and not r.url.endswith(('.mp3', '.ogg', '.m4a')) else None)
                pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
                for page, section in todo:
                    n = len(bad) + len(errs); arrive(pg, page); d = pg.evaluate(LOOK); why = []
                    if len(bad) + len(errs) > n: why.append('a request failed or the page threw')
                    if abs(d['top']) > 0.5 or abs(d['left']) > 0.5 or abs(d['width'] - d['W']) > 0.5: why.append('the bar is not across the top: %s' % [d['top'], d['left'], d['width'], d['W']])
                    if d['under'] is None or d['under'] < -0.5: why.append('the page does not start under the bar (%s, %s)' % (d['firstIs'], d['under']))
                    if d['current'] != [SECTION[section] + '=' + ('page' if page == section + '.html' else 'true')]: why.append('current section: %s' % d['current'])
                    if d['over'] or (d['sw'] > 0 and not (page in KNOWN_WIDE and w < 600)): why.append('wider than the window: %s %s' % (d['sw'], d['over'][:3]))
                    if d['sw'] > 0 and page in KNOWN_WIDE and w < 600: R.note('Known, not the bar: %s at %dpx: %s' % (page, w, KNOWN_WIDE[page]))
                    if d['sw'] <= 0 and page in KNOWN_WIDE and w < 600: why.append('no longer wider than the window: take it out of KNOWN_WIDE')
                    if w >= 1040 and (d['navShown'] != 9 or d['rows'] != 1 or d['menuShown']): why.append('the links should be on one row: %s shown, %s rows' % (d['navShown'], d['rows']))
                    if w < 1040 and (d['navShown'] or not d['menuShown']): why.append('the Menu button should stand in for the links')
                    if not d['main'] or d['mains'] != 1 or d['skip'] != '#main': why.append('the skip link has nowhere to go')
                    if why: wrong.append(page + ': ' + '; '.join(why))
                R.check(not wrong and not bad and not errs, 'Bar at %dpx: on all %d pages it is first, as wide as the window, with the page under it and its section marked; nothing fails to load' % (w, len(todo)), (wrong + bad + errs)[:6])
                c.close()

        if 'menu' in want:
            c = context(390, 844); pg = c.new_page(); wrong = []
            for page, section in todo:
                arrive(pg, page); why = []
                pg.click('.site-menu summary'); pg.wait_for_timeout(60); links = pg.evaluate(MENU)
                if len(links) != 9 or not all(l['shown'] and l['on'] and l['h'] >= 40 for l in links): why.append('a link in the open menu is hidden, covered or under 40px: %s' % [l for l in links if not (l['shown'] and l['on'] and l['h'] >= 40)][:2])
                pg.focus('.site-menu nav a'); pg.keyboard.press('Escape')
                if pg.is_visible('.site-menu nav') or pg.evaluate("() => document.activeElement.tagName") != 'SUMMARY': why.append('Esc did not close the menu and give the button the focus')
                pg.click('.site-menu summary'); pg.wait_for_timeout(60); pg.mouse.click(8, 800); pg.wait_for_timeout(60)
                if pg.is_visible('.site-menu nav'): why.append('a press outside did not close the menu')
                if page.startswith('champions/'):
                    z = pg.evaluate("() => [...document.querySelectorAll('.cs-root *')].filter(e => getComputedStyle(e).position === 'sticky' && !(parseInt(getComputedStyle(e).zIndex) < 30)).map(e => e.className)")
                    if z: why.append('sticky with a z-index of 30 or more (it would lie over the open menu): %s' % z[:2])
                if why: wrong.append(page + ': ' + '; '.join(why))
            R.check(not wrong, 'Menu at 390px: on all %d pages it opens, every link can be pressed, Esc and a press outside close it' % len(todo), wrong[:6])
            c.close()

        if 'keys' in want:
            for w, h in [(2000, 1100), (390, 844)]:
                c = context(w, h); pg = c.new_page(); wrong = []
                for page, section in todo:
                    arrive(pg, page); why = []
                    pg.keyboard.press('Tab'); s = pg.evaluate("() => [document.activeElement.className, document.activeElement.getBoundingClientRect().top]")
                    if s[0] != 'skip-link' or s[1] < 0: why.append('the first Tab did not show the skip link: %s' % s)
                    pg.keyboard.press('Enter'); pg.wait_for_timeout(60); pg.keyboard.press('Tab')
                    t = pg.evaluate("() => { const e = document.activeElement, m = document.getElementById('main'); return [m.contains(e) && e !== m, !!e.closest('.site-bar'), e.className || e.tagName]; }")
                    if not t[0] or t[1]: why.append('after the skip link the next Tab is not in the content: %s' % t[2])
                    if why: wrong.append(page + ': ' + '; '.join(why))
                R.check(not wrong, 'Keyboard at %dpx: on all %d pages the first Tab shows the skip link, and it leads past the bar into the content' % (w, len(todo)), wrong[:6])
                c.close()

        if 'nojs' in want:
            c = context(390, 844, js=False); pg = c.new_page(); wrong = []
            for page, section in todo:
                pg.goto(url(page)); why = []
                if not pg.is_visible('.site-bar .site-brand'): why.append('no bar')
                pg.click('.site-menu summary')
                if not pg.is_visible('.site-menu nav a:last-child'): why.append('the menu does not open')
                if page.startswith('champions/'):
                    y = pg.evaluate("() => { const n = document.querySelector('noscript'), b = document.querySelector('.site-bar').getBoundingClientRect(); return [n.textContent.includes('needs JavaScript'), n.getBoundingClientRect().top >= b.bottom - 0.5]; }")
                    if y != [True, True]: why.append('the note about JavaScript is not under the bar')
                if why: wrong.append(page + ': ' + '; '.join(why))
            R.check(not wrong, 'No JavaScript: on all %d pages the bar is there and its menu opens; a Champion stub says where its content lives' % len(todo), wrong[:6])
            c.close()
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    sys.exit(main())
