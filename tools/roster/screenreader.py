"""Phase 2 (layout): a screen-reader pass over the toolbar, the grid and the filter sheet.
(2026-12-23: the grid and the rail's Universes group, where it read a shelf before.)

Records what the browser's accessibility tree exposes (Playwright aria snapshots: role, name,
state), writes it to screenreader-<part>.txt beside this file for reading, and checks the
parts a screen-reader user depends on: names, pressed/expanded states, the shelf heading and
its section, card labels ("Goku, Berserker, Dragon Ball, 1 more form"), placeholders read as
"sheet not built yet", the sheet as a modal dialog, pill counts read out, and the count
announced politely (once, after typing stops).

    python screenreader.py [--root SITE]
"""
import os
from playwright.sync_api import sync_playwright
import phase1_common as C


def main():
    a = C.args()
    R = C.Report('screenreader')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 1100, 'height': 900})
        pg = ctx.new_page(); pg.goto(S.base + 'champions.html'); C.settled(pg); pg.wait_for_timeout(300)

        def save(part, text):
            open(os.path.join(a.out, 'screenreader-%s.txt' % part), 'w', newline='\n').write(text + '\n')

        top = pg.locator('.site-bar').aria_snapshot()
        save('site-bar', top)
        for want, what in (('link "Champions Ultimate Edition, home"', 'the brand is a named link home'),
                           ('navigation "Site"', 'the sections are a named navigation'),
                           ('link "The Archive"', 'its links are named')):
            R.check(want in top, 'site bar: ' + what, want)
        R.check(top.count('navigation "Site"') == 1, 'site bar: read once (the other copy, for phones, is hidden)', top.count('navigation "Site"'))
        R.check(pg.locator('main').count() == 1 and pg.locator('h1').count() == 1 and pg.locator('nav[aria-label="Breadcrumb"] [aria-current="page"]').inner_text() == 'Champions',
                'page: one main, one h1, and a breadcrumb ending in this page')

        tb = pg.locator('#toolbar').aria_snapshot()
        save('toolbar', tb)
        for want, what in (('searchbox "Search Champions by name or real name"', 'search box named'),
                           ('button "Filters"', 'Filters named (collapsed: aria-expanded=false, checked below)'),
                           ('button "Finished only" [pressed]', 'Finished only says pressed')):
            R.check(want in tb, 'toolbar: ' + what, want)
        R.check('40 / 414 champions' in tb, 'toolbar: the count is readable')
        R.check('group "View"' not in tb and 'Roster order' not in tb and tb.count('- button') == 2, 'toolbar: no view switch; its buttons are Filters and Finished only', tb.count('- button'))
        R.check(pg.get_attribute('#filter-toggle', 'aria-expanded') == 'false', 'toolbar: Filters exposes collapsed (aria-expanded=false)')

        sh = pg.locator('#main').aria_snapshot()
        save('grid', sh)
        R.check(sh.startswith('- main') and 'heading "Roster" [level=2]' in sh and sh.count('- heading') == 1, 'grid: main opens with one level-2 heading, "Roster"', sh[:80])
        R.check('button "Goku, Berserker, Dragon Ball, 1 more form"' in sh, 'grid: card label as designed (Goku)', sh[:300])
        R.check('button "Goku (Super Saiyan), Defender, Dragon Ball, 1 more form"' in sh, 'grid: bracket names read in full')
        cards = [l for l in sh.split('\n') if l.strip().startswith('- button "')]
        R.check(len(cards) == 40 and cards[0].strip().startswith('- button "The Summoner, Summoner, Multiversal"')
                and all(l.count(', ') >= 2 for l in cards), 'grid: 40 cards in roster order, each read as name, role, universe', cards[:1])
        R.check('img' not in sh.replace('img "', ''), 'grid: the universe marks on the cards are not read (the label names the universe)')

        pg.click('#finished-toggle'); pg.wait_for_timeout(200)
        sh3 = pg.locator('#main').aria_snapshot()
        save('grid-all', sh3)
        R.check('sheet not built yet' in sh3 and 'Coming later' not in sh3,
                'placeholders read "…, sheet not built yet" (the stamp is hidden from screen readers)')
        pg.click('#finished-toggle'); pg.wait_for_timeout(200)

        # The live count: polite, once, after typing stops.
        pg.fill('#search', ''); pg.type('#search', 'man', delay=60); pg.wait_for_timeout(1200)
        st = pg.text_content('#roster-status')
        R.check(pg.get_attribute('#roster-status', 'role') == 'status' and st.endswith('shown'),
                'the count is announced politely after typing (role=status)', st)
        pg.fill('#search', '')
        ctx.close()

        ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = ctx.new_page(); pg.goto(S.base + 'champions.html'); C.settled(pg); pg.wait_for_timeout(300)
        pg.click('#filter-toggle'); pg.wait_for_timeout(300)
        pg.click('.fold-head[aria-controls="fold-tag-mitigation"]')
        pg.click('.filter-pill[data-value="Healer"]')
        pg.click('.filter-pill[data-value="mouthwashing"]')
        fs = pg.locator('#filter-panel').aria_snapshot()
        save('filter-sheet', fs)
        R.check(fs.startswith('- dialog "Filters"'), 'sheet: a dialog named "Filters"', fs[:40])
        R.check(pg.get_attribute('#filter-panel', 'aria-modal') == 'true', 'sheet: aria-modal')
        for want, what in (('button "Close filters"', 'close button named'),
                           ('button "Clear all"', 'Clear all named'),
                           ('searchbox "Find a role, universe, link or tag"', 'find box named'),
                           ('button "Universes, 1 active" [expanded]', 'Universes header says expanded and how many are on'),
                           ('button "Mouthwashing" [pressed]', 'an active universe pill says pressed, by its title'),
                           ('button "Marvel, 2 Champions"', 'a universe pill reads how many Champions pressing it adds (Healer and Mouthwashing on: Marvel\'s 2 Healers)'),
                           ('button "Play Marvel theme"', 'a universe theme button is named for what it plays'),
                           ('button "Roles, 1 active" [expanded]', 'Roles header says expanded and how many are on'),
                           ('button "Healer" [pressed]', 'an active pill says pressed'),
                           ('button "Striker, 0 Champions"', 'a role pill reads how many of that role match the other filters (Mouthwashing: no Striker)'),
                           ('button "Counter, 0 Champions"', 'a tag pill reads how many Champions it would leave (Healer on: 0)'),
                           ('button "Mitigation, 14 tags" [expanded]', 'an opened tag category: name, size, expanded'),
                           ('button "Movement, 8 tags"', 'a tag category says how many tags it holds'),
                           ('button "Team, 23 links"', 'a link category says how many links it holds')):
            R.check(want in fs, 'sheet: ' + what, want)
        R.check(pg.get_attribute('.fold-head[aria-controls="fold-tag-movement"]', 'aria-expanded') == 'false' and
                'button "Movement, 8 tags" [expanded]' not in fs, 'sheet: a folded category exposes collapsed (aria-expanded=false)')
        order = [l.strip() for l in fs.split('\n') if l.startswith('- button') or l.startswith('  - button')]
        heads = [h for h in ('Roles', 'Universes', 'Mechanic tags', 'Links') if any(('button "%s' % h) in l for l in fs.split('\n'))]
        pos = [fs.index('button "%s' % h) for h in heads]
        R.check(heads == ['Roles', 'Universes', 'Mechanic tags', 'Links'] and pos == sorted(pos), 'sheet: the groups are read in order: Roles, Universes, Mechanic tags, Links', heads)
        R.check('Universe, ' not in fs, 'sheet: no Universe category under Links')
        R.note('Full snapshots: screenreader-toolbar.txt, screenreader-grid.txt, screenreader-grid-all.txt, screenreader-filter-sheet.txt')
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
