"""Phase 2 (layout): keyboard.

- The skip link (the site bar's; the only one) is the first tab stop, shows when focused, and moves focus to the roster;
  the next Tab reaches the first card.
- Tab order at 2000 / 1100 / 390px (recorded in the results) follows the screen: site bar,
  header, toolbar, then the rail (1500+), then the cards; nothing hidden takes focus.
- Drawer (1100) and bottom sheet (390): Filters opens it with Enter, focus moves in, Tab and
  Shift+Tab stay inside (60 presses each way), Esc closes it and focus returns to Filters; the
  scrim and the close button close it too.
- The Universes group works from the keyboard (2026-12-23, where the shelf fold and the view switch were):
  its fold, a universe pill (Enter and Space) and, as the next tab stop, that universe's theme button.
- The site bar's menu (under 1040px): opens from the keyboard, nothing on the page covers it, Esc closes it and gives focus back
  without clearing the selected Champion (the next Esc does that), and a press outside closes it.
- A focused card is never hidden under the sticky toolbar.

    python keyboard.py [--root SITE]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C

DESCRIBE = """() => { const a = document.activeElement; if (!a || a === document.body) return 'body';
  const name = (a.getAttribute('aria-label') || a.textContent || a.placeholder || '').trim().replace(/\\s+/g, ' ').slice(0, 40);
  return a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (name ? ' "' + name + '"' : ''); }"""
VISIBLE = """() => { const a = document.activeElement; const r = a.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && !a.closest('[hidden]') && getComputedStyle(a).visibility !== 'hidden'; }"""
IN_PANEL = "() => document.getElementById('filter-panel').contains(document.activeElement)"


def main():
    a = C.args()
    R = C.Report('keyboard')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()

        def page(w, h=900, q=''):
            phone = w < 1000
            ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=phone, has_touch=phone)
            pg = ctx.new_page(); pg.goto(S.base + 'champions.html' + q); C.settled(pg); pg.wait_for_timeout(300)
            return ctx, pg

        for w in (2000, 1100, 390):
            ctx, pg = page(w)
            pg.keyboard.press('Tab')
            first = pg.evaluate(DESCRIBE)
            skip = pg.evaluate("() => { const r = document.activeElement.getBoundingClientRect(); return { cls: document.activeElement.className, top: r.top, h: r.height }; }")
            R.check(skip['cls'] == 'skip-link' and skip['top'] >= 0 and skip['h'] > 20 and pg.locator('.skip-link').count() == 1,
                    '%dpx: the first tab stop is the one skip link, visible when focused' % w, first)
            pg.keyboard.press('Enter'); pg.wait_for_timeout(150)
            R.check(pg.evaluate('document.activeElement.id') == 'main', '%dpx: the skip link moves focus to the roster' % w,
                    pg.evaluate(DESCRIBE))
            pg.keyboard.press('Tab')
            nxt = pg.evaluate("() => document.activeElement.classList.contains('champion-card') && document.activeElement.dataset.slug")
            R.check(nxt == 'the-summoner', '%dpx: the next Tab after the skip link is the first card (The Summoner)' % w, pg.evaluate(DESCRIBE))

            # Tab order from the top of the page
            pg.goto(S.base + 'champions.html'); C.settled(pg); pg.wait_for_timeout(200)
            stops, hidden = [], []
            for i in range(70):
                pg.keyboard.press('Tab')
                d = pg.evaluate(DESCRIBE)
                stops.append(d)
                if not pg.evaluate(VISIBLE): hidden.append(d)
                if 'champion-card' in (pg.evaluate('document.activeElement.className') or '') and len(stops) > 5: break
            R.note('%dpx tab order: %s' % (w, ' → '.join(stops)))
            R.check(not hidden, '%dpx: nothing hidden takes focus' % w, hidden)
            before_card = len(stops) - 1
            R.note('%dpx: %d tab stops before the first card (the skip link jumps them)' % (w, before_card))
            want_rail = w >= 1500
            rail_seen = any('Clear all' in s for s in stops)
            R.check(rail_seen == want_rail, '%dpx: the rail is %s the tab order before the cards' % (w, 'in' if want_rail else 'not in'), rail_seen)
            ctx.close()

        # ---- drawer and sheet
        for w, kind in ((1100, 'drawer'), (390, 'sheet')):
            ctx, pg = page(w, 844 if w < 1000 else 900)
            pg.focus('#filter-toggle'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
            R.check(pg.get_attribute('#filter-panel', 'role') == 'dialog' and pg.get_attribute('#filter-panel', 'aria-modal') == 'true',
                    '%s: a modal dialog (role=dialog, aria-modal)' % kind)
            R.check(pg.evaluate(IN_PANEL), '%s: focus moves in' % kind, pg.evaluate(DESCRIBE))
            R.check(pg.get_attribute('#filter-toggle', 'aria-expanded') == 'true', '%s: Filters says expanded' % kind)
            inert = pg.evaluate("() => ['.skip-link', '.site-bar', '.page-header', '#toolbar', '#main'].every(s => document.querySelector(s).inert)")
            R.check(inert, '%s: the page behind is inert' % kind)
            out = []
            for i in range(60):
                pg.keyboard.press('Tab')
                if not pg.evaluate(IN_PANEL): out.append(pg.evaluate(DESCRIBE))
            for i in range(60):
                pg.keyboard.press('Shift+Tab')
                if not pg.evaluate(IN_PANEL): out.append(pg.evaluate(DESCRIBE))
            R.check(not out, '%s: Tab and Shift+Tab stay inside (60 each way)' % kind, out[:4])
            # A pill works from the keyboard inside it
            pg.focus('.filter-pills[data-category="role"] .filter-pill[data-value="Healer"]'); pg.keyboard.press('Space')
            R.check(pg.get_attribute('.filter-pill[data-value="Healer"]', 'aria-pressed') == 'true' and pg.text_content('#count') == '3',
                    '%s: Space presses a pill (Healer → 3)' % kind, pg.text_content('#count'))
            pg.keyboard.press('Escape'); pg.wait_for_timeout(250)
            R.check(not pg.evaluate("document.getElementById('filter-panel').classList.contains('open')") and
                    pg.evaluate('document.activeElement.id') == 'filter-toggle',
                    '%s: Esc closes it and focus returns to Filters' % kind, pg.evaluate(DESCRIBE))
            R.check(pg.get_attribute('#filter-toggle', 'aria-expanded') == 'false' and
                    not pg.evaluate("() => ['.skip-link', '.site-bar', '#main'].some(s => document.querySelector(s).inert)"), '%s: page usable again' % kind)
            pg.click('#filter-toggle'); pg.wait_for_timeout(250)
            box = pg.evaluate("() => { const r = document.getElementById('filter-panel').getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; }")
            # click the scrim outside the panel
            x, y = (min(int(box[1]) + 20, w - 5), 300) if kind == 'drawer' else (w // 2, max(5, int(box[2]) - 20))
            pg.mouse.click(x, y); pg.wait_for_timeout(250)
            R.check(not pg.is_visible('#filter-panel') and pg.evaluate('document.activeElement.id') == 'filter-toggle',
                    '%s: the scrim closes it, focus back on Filters' % kind)
            pg.click('#filter-toggle'); pg.wait_for_timeout(250); pg.click('#filter-close'); pg.wait_for_timeout(250)
            R.check(not pg.is_visible('#filter-panel') and pg.evaluate('document.activeElement.id') == 'filter-toggle',
                    '%s: the close button closes it, focus back on Filters' % kind)
            ctx.close()

        # ---- the site bar's menu
        for w, h in ((390, 844), (320, 568), (1039, 900)):
            ctx, pg = page(w, h, '' if w < 1000 else '?pin=thor')
            opened = "document.querySelector('.site-menu').open"
            pg.focus('.site-menu summary'); pg.keyboard.press('Enter'); pg.wait_for_timeout(150)
            m = pg.evaluate("""() => { const nav = document.querySelector('.site-menu nav'), n = nav.getBoundingClientRect(), covered = [], links = nav.querySelectorAll('a');
              for (const a of links) { a.scrollIntoView({ block: 'nearest' }); const r = a.getBoundingClientRect();
                for (const x of [r.left + 20, r.left + r.width / 2, r.right - 20]) if (!a.contains(document.elementFromPoint(x, r.top + r.height / 2))) covered.push(a.textContent); }
              return { n: links.length, covered, left: n.left, right: n.right, vw: document.body.getBoundingClientRect().width }; }""")
            R.check(pg.evaluate(opened) and m['n'] > 5 and not m['covered'] and m['left'] == 0 and m['right'] == m['vw'], '%dpx: Enter opens the menu, and nothing on the page covers its %d links' % (w, m['n']), m)
            pg.keyboard.press('Tab'); first = pg.evaluate(DESCRIBE)
            pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
            pinned = pg.evaluate("__ROSTER_PAGE__.spot().pinned")
            R.check('Champions' in first and not pg.evaluate(opened) and pg.evaluate('document.activeElement.tagName') == 'SUMMARY' and (w < 1000 or pinned == 'thor'),
                    '%dpx: Esc closes it, focus goes back to Menu%s' % (w, '' if w < 1000 else ', and the selected Champion stays'), [first, pinned])
            if w >= 1000:
                pg.keyboard.press('Escape')
                R.check(pg.evaluate("__ROSTER_PAGE__.spot().pinned") is None, '%dpx: the next Esc clears the selected Champion' % w)
            pg.click('.site-menu summary'); pg.mouse.click(4, h - 20); pg.wait_for_timeout(100)
            R.check(not pg.evaluate(opened), '%dpx: a press outside closes it' % w)
            ctx.close()

        # ---- the Universes group by keyboard (the rail is on the page at 1500px and wider)
        ctx, pg = page(2000)
        fold = '.fold-head[aria-controls="fold-sec-uni"]'
        pg.focus(fold); pg.keyboard.press('Enter')
        R.check(pg.get_attribute(fold, 'aria-expanded') == 'false' and not pg.is_visible('.uni-pills'),
                'Enter folds the Universes group (aria-expanded=false, pills hidden)')
        pg.keyboard.press('Space')
        R.check(pg.get_attribute(fold, 'aria-expanded') == 'true' and pg.is_visible('.uni-pills'), 'Space unfolds it')
        dc = '.uni-pills .filter-pill[data-value="dc"]'
        pg.focus(dc); pg.keyboard.press('Enter')
        R.check(pg.get_attribute(dc, 'aria-pressed') == 'true' and pg.text_content('#count') == '8' and pg.evaluate("document.activeElement.dataset.value") == 'dc',
                'Enter on the DC pill presses it (8 Champions) and focus stays on it', pg.text_content('#count'))
        pg.keyboard.press('Tab')
        nxt = pg.evaluate("() => ({ cls: document.activeElement.className, uni: document.activeElement.parentElement.dataset.universe, label: document.activeElement.getAttribute('aria-label') })")
        R.check('uni-play' in nxt['cls'] and nxt['uni'] == 'dc' and nxt['label'] == 'Play DC theme', 'the next Tab is DC\'s theme button, named "Play DC theme"', nxt)
        pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Space')
        R.check(pg.get_attribute(dc, 'aria-pressed') == 'false' and pg.text_content('#count') == '40', 'Space on the pill releases it (40 again)', pg.text_content('#count'))
        ctx.close()
        ctx, pg = page(1100)
        pg.focus('#finished-toggle'); pg.keyboard.press('Enter')
        R.check(pg.get_attribute('#finished-toggle', 'aria-pressed') == 'false' and pg.text_content('#count') == '414',
                'Enter on Finished only shows all 414 and says so')
        ctx.close()

        # ---- focused cards are never hidden under sticky chrome
        for w in (2000, 1100, 390):
            ctx, pg = page(w, 800)
            pg.focus('#main')
            bad = []; seen = 0
            for i in range(45):
                pg.keyboard.press('Tab')
                r = pg.evaluate("""() => { const a = document.activeElement; const r = a.getBoundingClientRect();
                    const tb = document.getElementById('toolbar').getBoundingClientRect().bottom;
                    const cover = tb;
                    return { card: a.classList.contains('champion-card'), top: r.top, bottom: r.bottom, cover: cover, ih: innerHeight,
                             name: a.dataset.slug || a.className }; }""")
                seen += 1 if r['card'] else 0
                if r['card'] and (r['top'] < r['cover'] - 1 or r['bottom'] > r['ih'] + 4): bad.append((r['name'], round(r['top']), round(r['bottom']), round(r['cover'])))
            R.check(not bad and seen == 40, '%dpx: every focused card is clear of the sticky toolbar and inside the window (45 Tabs, all 40 cards; 4px allowed at the bottom for rounding and the 3px focus lift)' % w, bad[:5])
            ctx.close()
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
