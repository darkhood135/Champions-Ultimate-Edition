"""The spotlight and selecting a Champion (Project doc, "Spotlight"; the click-to-select change, 2026-12-21).

- Nothing selected: the first visible Champion with the hint; "No Champion to show" when nothing matches.
- A click, tap, Enter or Space on a card selects it (the page stays put): focus moves into the panel, the
  backdrop becomes theirs, ?pin= in the URL. Hover and focus change nothing. Another card moves the
  selection; the same card again keeps it. Ctrl-click and middle-click open the sheet in a new tab.
- Clearing: Esc, the x, the filters hiding it; focus returns to the card. A placeholder click and a form tab select.
- ?pin= / &form= restore without moving focus; Back from a sheet keeps the selection and the scroll.
- Touch at iPad sizes. Phones: the panel is a modal bottom sheet (focus in, trapped, Esc / scrim / x close),
  with Open sheet and the Archive link stuck to its bottom.
- The panel is not a live region; no page errors.

    python spotlight.py [--root SITE]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C
import phase3_common as P


def main():
    a = C.args()
    R = C.Report('spotlight')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        errors = []

        # ---------------- desktop, mouse ----------------
        ctx, pg = P.open_page(b, S, 2000, 1100)
        CARD = ' .champion-card'
        sp = pg.evaluate(P.SPOT)
        R.check(sp['slug'] == 'the-summoner' and sp['source'] == 'auto' and not sp['pinned'],
                'Nothing selected: the first visible Champion (The Summoner)', sp)
        R.check(pg.inner_text('#spotlight .sp-hint') == 'Click a Champion to see them here.', 'Nothing selected: the hint line shows', pg.inner_text('#spotlight .sp-hint'))
        R.check(pg.evaluate("() => !document.querySelector('#spotlight [aria-live], #spotlight [role=status], #spotlight[aria-live]')"),
                'The panel is not a live region')
        R.check(pg.locator('.pin-btn').count() == 0, 'No pin buttons on the cards')
        R.check(pg.evaluate(P.ENTRY)['champion'] is None and not pg.is_visible('#spotlight .sp-close'), 'Nothing selected: no champion in ARCHIVE_PAGE_ENTRY, no x')

        P.scroll_to(pg, 'iron-man')
        bd0 = pg.evaluate(P.BD)
        x, y = P.center(pg, P.cell(pg, 'iron-man'))
        pg.mouse.move(x, y + 40); pg.wait_for_timeout(600)
        R.check(pg.evaluate(P.SPOT)['slug'] == 'the-summoner' and pg.evaluate(P.BD) == bd0, 'Hover changes nothing')
        url0 = pg.url
        pg.click(P.cell(pg, 'iron-man') + CARD)
        sp = pg.evaluate(P.SPOT)
        R.check(sp['pinned'] == 'iron-man' and pg.url.split('?')[0] == url0.split('?')[0], 'A click selects, and stays on the page', [sp, pg.url])
        R.check(pg.evaluate(P.ACTIVE) == 'sp:name', 'Focus moves into the panel (its name)', pg.evaluate(P.ACTIVE))
        R.check(pg.get_attribute(P.cell(pg, 'iron-man') + CARD, 'aria-pressed') == 'true'
                and 'is-pin' in pg.get_attribute(P.cell(pg, 'iron-man'), 'class'), 'The card says it is pressed and has the selected ring')
        R.check('pin=iron-man' in pg.url, 'The selection is in the URL', pg.url)
        R.check(pg.is_visible('#spotlight .sp-close') and not pg.is_visible('#spotlight .sp-hint'), 'The x shows; the hint goes')
        R.check(pg.evaluate(P.ENTRY)['champion'] == 'iron-man' and P.wait_backdrop(pg, P.expected_backdrop(pg, 'iron-man')[0]), 'The backdrop becomes theirs')
        pg.click(P.cell(pg, 'iron-man') + CARD)
        R.check(pg.evaluate(P.SPOT)['pinned'] == 'iron-man', 'Clicking the selected card again (or a double-click) keeps it')
        # another card moves the selection
        pg.click(P.cell(pg, 'thor') + CARD)
        n = pg.evaluate("() => document.querySelectorAll('.champion-card[aria-pressed=true], .card-cell.is-pin').length")
        R.check(pg.evaluate(P.SPOT)['pinned'] == 'thor' and n == 2, 'Clicking another card moves the selection (one pressed card, one ring)', n)
        hx, hy = P.center(pg, P.cell(pg, 'the-hulk'))
        pg.mouse.move(hx, hy); pg.focus(P.cell(pg, 'the-hulk') + CARD); pg.wait_for_timeout(400)
        R.check(pg.evaluate(P.SPOT)['slug'] == 'thor', 'Hover and focus on another card change nothing')
        # Esc, the x
        pg.keyboard.press('Escape')
        sp = pg.evaluate(P.SPOT)
        R.check(not sp['pinned'] and sp['slug'] == 'the-summoner' and pg.evaluate(P.ACTIVE) == 'thor:card' and 'pin=' not in pg.url,
                'Esc clears the selection: the first visible Champion again, focus on the card, out of the URL', [sp, pg.evaluate(P.ACTIVE)])
        pg.click(P.cell(pg, 'thor') + CARD); pg.click('#spotlight .sp-close')
        R.check(not pg.evaluate(P.SPOT)['pinned'] and pg.evaluate(P.ACTIVE) == 'thor:card', 'The x clears it; focus returns to the card')
        # Ctrl-click and middle-click: the sheet in a new tab, no selection
        for how, kw in (('Ctrl-click', {'modifiers': ['Control']}), ('Middle-click', {'button': 'middle'})):
            with ctx.expect_page() as np: pg.click(P.cell(pg, 'thor') + CARD, **kw)
            np.value.wait_for_load_state('commit'); u = np.value.url; np.value.close()
            R.check(u.endswith('champions/thor.html') and not pg.evaluate(P.SPOT)['pinned'], how + ' opens the sheet in a new tab and selects nothing', u)

        # filters hiding the selected Champion clear it
        pg.click(P.cell(pg, 'iron-man') + CARD)
        pg.fill('#search', 'thor'); pg.wait_for_timeout(300)
        sp = pg.evaluate(P.SPOT)
        R.check(not sp['pinned'] and sp['slug'] == 'thor', 'A search that hides the selected Champion clears it; the first visible one shows', sp)
        R.check(pg.evaluate(P.ACTIVE) == 'search', 'Focus stays in search then', pg.evaluate(P.ACTIVE))
        pg.fill('#search', 'zzzz'); pg.wait_for_timeout(300)
        R.check(pg.evaluate(P.SPOT)['slug'] is None and 'No Champion to show' in pg.inner_text('#spotlight'), 'Nothing matches: "No Champion to show"')
        pg.fill('#search', ''); pg.wait_for_timeout(300)
        R.check(pg.evaluate(P.SPOT)['slug'] == 'the-summoner', 'Cleared: the first visible Champion again', pg.evaluate(P.SPOT))
        # Open sheet goes to the sheet
        pg.click(P.cell(pg, 'iron-man') + CARD); pg.click('#spotlight .sp-open'); pg.wait_for_url('**/champions/iron-man.html')
        R.check(True, 'Open sheet goes to the sheet', pg.url)
        errors += pg.errors
        ctx.close()

        # ---------------- keyboard ----------------
        ctx, pg = P.open_page(b, S, 2000, 1100)
        pg.focus(P.cell(pg, 'iron-man') + CARD)
        R.check(pg.evaluate(P.SPOT)['slug'] == 'the-summoner', 'Keyboard focus alone changes nothing')
        pg.keyboard.press('Tab')
        R.check(pg.evaluate(P.ACTIVE) == 'captain-america:card', 'Tab goes from card to card (one stop each)', pg.evaluate(P.ACTIVE))
        pg.keyboard.press('Shift+Tab'); pg.keyboard.press('Enter')
        R.check(pg.evaluate(P.SPOT)['pinned'] == 'iron-man' and pg.evaluate(P.ACTIVE) == 'sp:name', 'Enter selects; focus in the panel (its name)')
        pg.keyboard.press('Tab')
        R.check(pg.evaluate(P.ACTIVE) == 'sp:open', 'The next Tab is "Open sheet"', pg.evaluate(P.ACTIVE))
        stops = []
        for _ in range(8):
            pg.keyboard.press('Tab'); stops.append(pg.evaluate(P.ACTIVE))
            if stops[-1] == 'sp:theme': break
        R.check('sp:preview' in stops and 'sp:theme' in stops, 'Tab reaches Preview, then Play Champion theme', stops)
        pg.keyboard.press('Escape')
        R.check(pg.evaluate(P.ACTIVE) == 'iron-man:card' and not pg.evaluate(P.SPOT)['pinned'], 'Esc returns focus to the card')
        y0 = pg.evaluate('scrollY'); pg.keyboard.press('Space')
        R.check(pg.evaluate(P.SPOT)['pinned'] == 'iron-man' and pg.evaluate('scrollY') == y0, 'Space selects too, without scrolling the page')
        pg.fill('#search', 'iron'); pg.focus('#search'); pg.keyboard.press('Escape')
        R.check(pg.evaluate(P.SPOT)['pinned'] == 'iron-man', 'Esc in the search box (with text) leaves the selection alone')
        pg.fill('#search', ''); pg.keyboard.press('Escape')
        # a form tab keeps the form in Open sheet and the URL; on the default Champion it selects
        P.scroll_to(pg, 'goku'); pg.click(P.cell(pg, 'goku') + CARD)
        pg.click('#spotlight .sp-form[data-form="1"]')
        sp = pg.evaluate(P.SPOT)
        R.check(sp['pinned'] == 'goku' and sp['form'] == 'kaioken' and pg.evaluate(P.ACTIVE) == 'sp:form-1', 'A form tab switches the form; focus stays on the tab', [sp, pg.evaluate(P.ACTIVE)])
        R.check(pg.get_attribute('#spotlight .sp-open', 'href').endswith('goku.html#form-kaioken') and 'form=kaioken' in pg.url,
                'Open sheet keeps the form (#form-kaioken), and the form is in the URL', pg.get_attribute('#spotlight .sp-open', 'href'))
        y0 = pg.evaluate('scrollY')
        pg.click('#spotlight .sp-open'); pg.wait_for_load_state('load'); pg.wait_for_timeout(500)
        pg.go_back(); C.settled(pg); pg.wait_for_timeout(1200)
        sp = pg.evaluate(P.SPOT)
        R.check(sp['pinned'] == 'goku' and sp['form'] == 'kaioken', 'Back from the sheet: still selected, same form', sp)
        R.check(abs(pg.evaluate('scrollY') - y0) <= 2, 'Back from the sheet: the scroll is restored (shell loaded)', [y0, pg.evaluate('scrollY')])
        R.check(pg.evaluate(P.ACTIVE) == 'body', 'A restored selection doesn\u2019t move focus')
        ctx.close()
        ctx, pg = P.open_page(b, S, 2000, 1100, '?q=sonic')
        pg.click('#spotlight .sp-form[data-form="1"]')
        R.check(pg.evaluate(P.SPOT)['pinned'] == 'sonic', 'A form tab on the Champion shown by default selects them', pg.evaluate(P.SPOT))
        ctx.close()

        # ?pin= restore rules
        ctx, pg = P.open_page(b, S, 1500, 900, '?pin=nobody')
        R.check(not pg.evaluate(P.SPOT)['pinned'] and 'pin=' not in pg.url, '?pin=<unknown> is dropped from the URL')
        ctx.close()
        ctx, pg = P.open_page(b, S, 1500, 900, '?pin=goku&q=thor')
        R.check(not pg.evaluate(P.SPOT)['pinned'], '?pin= of a Champion the filters hide is dropped')
        ctx.close()
        ctx, pg = P.open_page(b, S, 1500, 900, '?pin=goku&link=Saiyan')
        R.check(pg.evaluate(P.SPOT)['pinned'] == 'goku', '?pin= waits for the link filter\u2019s data files rather than being dropped')
        ctx.close()

        # placeholder click pins (Finished only off)
        ctx, pg = P.open_page(b, S, 2000, 1100, '?fin=0')
        P.scroll_to(pg, 'hawkeye')
        pg.click(P.cell(pg, 'hawkeye') + ' .champion-card')
        sp = pg.evaluate(P.SPOT); ent = pg.evaluate(P.ENTRY)
        R.check(sp['pinned'] == 'hawkeye' and 'coming later' in pg.inner_text('#spotlight').lower() and not pg.is_visible('#spotlight .sp-open'),
                'A placeholder click pins it ("Coming later", no Open sheet)', sp)
        R.check(ent['champion'] is None and ent['universe'] == 'marvel', 'A pinned placeholder: no champion backdrop, its universe\u2019s', ent)
        R.check(pg.locator('div.champion-card[data-slug="hawkeye"]').get_attribute('role') is None, 'Placeholders aren\u2019t buttons or tab stops')
        errors += pg.errors
        ctx.close()

        # ---------------- touch at 1000px and wider (iPad sizes) ----------------
        for w, h in [(1024, 1366), (1366, 1024)]:
            ctx, pg = P.open_page(b, S, w, h, touch=True)
            R.check(pg.inner_text('#spotlight .sp-hint') == 'Tap a Champion to see them here.', 'Touch %dx%d: the hint says Tap' % (w, h))
            P.scroll_to(pg, 'spider-man')
            pg.tap(P.cell(pg, 'spider-man') + ' .champion-card')
            sp = pg.evaluate(P.SPOT)
            R.check(sp['pinned'] == 'spider-man' and not sp['sheet'] and pg.is_visible('#spotlight'), 'Touch %dx%d: one tap selects, in the column' % (w, h), sp)
            errors += pg.errors
            ctx.close()

        # ---------------- phone: the bottom sheet ----------------
        ctx, pg = P.open_page(b, S, 390, 844)
        R.check(not pg.is_visible('#spotlight'), 'Phone: no spotlight until something is selected')
        P.scroll_to(pg, 'iron-man')
        pg.tap(P.cell(pg, 'iron-man') + ' .champion-card'); pg.wait_for_timeout(350)
        st = pg.evaluate("""() => { const s = document.getElementById('spotlight'); return { role: s.getAttribute('role'), modal: s.getAttribute('aria-modal'),
          open: s.classList.contains('open'), inert: document.getElementById('main').inert && document.querySelector('.site-bar').inert && document.getElementById('toolbar').inert }; }""")
        R.check(st['role'] == 'dialog' and st['modal'] == 'true' and st['open'] and st['inert'], 'Phone: a tap opens a modal bottom sheet (the page behind is inert)', st)
        R.check(pg.evaluate(P.ACTIVE) == 'sp:name', 'Phone: focus moves into the sheet')
        inside = True
        for _ in range(40):
            pg.keyboard.press('Tab')
            if not pg.evaluate("() => document.getElementById('spotlight').contains(document.activeElement)"): inside = False; break
        for _ in range(20):
            pg.keyboard.press('Shift+Tab')
            if not pg.evaluate("() => document.getElementById('spotlight').contains(document.activeElement)"): inside = False; break
        R.check(inside, 'Phone: focus stays inside the sheet (40 Tabs, 20 Shift+Tabs)')
        def actions_visible():
            return pg.evaluate("""() => { const s = document.getElementById('spotlight').getBoundingClientRect();
              return ['.sp-open', '.sp-archive, .sp-noarchive'].every(q => { const r = document.querySelector('#spotlight ' + q).getBoundingClientRect();
                return r.top >= s.top && r.bottom <= Math.min(s.bottom, innerHeight) + 0.5 && r.height >= 44; }); }""")
        top_ok = actions_visible()
        pg.evaluate("() => { const s = document.getElementById('spotlight'); s.scrollTop = s.scrollHeight; }"); pg.wait_for_timeout(150)
        bot_ok = actions_visible()
        pg.evaluate("() => { document.getElementById('spotlight').scrollTop = 200; }"); pg.wait_for_timeout(150)
        R.check(top_ok and bot_ok and actions_visible(), 'Phone: Open sheet and the Archive link stay stuck to the sheet\u2019s bottom (44px), scrolled or not')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        R.check(not pg.evaluate(P.SPOT)['pinned'] and not pg.is_visible('#spotlight') and pg.evaluate(P.ACTIVE) == 'iron-man:card'
                and not pg.evaluate("document.getElementById('main').inert"), 'Phone: Esc closes the sheet, unpins, and focus returns to the card')
        pg.tap(P.cell(pg, 'iron-man') + ' .champion-card'); pg.wait_for_timeout(300)
        pg.mouse.click(195, 40); pg.wait_for_timeout(300)
        R.check(not pg.evaluate(P.SPOT)['pinned'] and not pg.is_visible('#spotlight'), 'Phone: the scrim closes the sheet')
        pg.tap(P.cell(pg, 'iron-man') + ' .champion-card'); pg.wait_for_timeout(300)
        pg.tap('#spotlight .sp-close'); pg.wait_for_timeout(300)
        R.check(not pg.evaluate(P.SPOT)['pinned'] and pg.evaluate(P.ACTIVE) == 'iron-man:card', 'Phone: the x closes the sheet; focus returns to the card')
        # resizing while pinned
        pg.tap(P.cell(pg, 'iron-man') + ' .champion-card'); pg.wait_for_timeout(300)
        pg.set_viewport_size({'width': 1100, 'height': 900}); pg.wait_for_timeout(400)
        sp = pg.evaluate(P.SPOT)
        R.check(sp['pinned'] == 'iron-man' and not sp['sheet'] and pg.is_visible('#spotlight') and not pg.evaluate("document.getElementById('main').inert"),
                'Phone -> 1100px with the sheet open: still pinned, in the column, nothing inert', sp)
        pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(400)
        R.check(not pg.evaluate(P.SPOT)['pinned'] and not pg.is_visible('#spotlight'), '1100px -> phone while pinned: unpinned quietly, no sheet')
        errors += pg.errors
        ctx.close()
        ctx, pg = P.open_page(b, S, 390, 844, '?fin=0')
        P.scroll_to(pg, 'hawkeye')
        pg.tap(P.cell(pg, 'hawkeye') + ' .champion-card'); pg.wait_for_timeout(300)
        R.check(pg.evaluate(P.SPOT)['pinned'] == 'hawkeye' and pg.evaluate(P.SPOT)['sheet'], 'Phone: tapping a placeholder opens it in the sheet')
        errors += pg.errors
        ctx.close()

        R.check(not errors, 'No page errors', errors[:5])
        b.close()
    raise SystemExit(R.save(a.out))


if __name__ == '__main__':
    main()
