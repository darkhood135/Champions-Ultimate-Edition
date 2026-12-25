"""
cardmarks.py - champions.html: the universe mark and the role badge on phone cards (2026-12-25)
Record: Project doc claude/phone-cards-plan.md. The measuring is tools/site/card_marks.py, which the Summons and Items
pages' tests use too; this runs it on the Champions page, for every role, with Finished only on and off.

  python cardmarks.py [--root SITE] [--out DIR]

- at every width from 320 to 430px and every 10px up to 999px, on every card, the mark and the badge are 4px or more apart
  and inside the card, for the role the card has and for every role it could have
- three cards a row from 347px up to 999px, two under it (js/champions-roster.js counts the columns: MQ_NARROW)
- the page's own count of columns agrees with what is on screen
"""
import sys
from pathlib import Path
sys.path[:0] = [str(Path(__file__).resolve().parent), str(Path(__file__).resolve().parents[1] / 'site')]
import phase1_common as C, card_marks
from playwright.sync_api import sync_playwright

ROLES = ['Striker', 'Blaster', 'Defender', 'Healer', 'Booster', 'Breaker', 'Summoner', 'Berserker', 'Plunderer']
TWO_UNDER = 347


def main():
    a = C.args(); R = C.Report('cardmarks')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        for q, what in (('', 'Finished only'), ('?fin=0', 'every Champion')):
            c = b.new_context(viewport={'width': 999, 'height': 800}, has_touch=True); pg = c.new_page()
            got = card_marks.run(R, pg, S.base, 'champions.html' + q, ROLES, 'role', TWO_UNDER)
            says = {}
            for w in (320, 346, 347, 390, 999):
                pg.set_viewport_size({'width': w, 'height': 800}); pg.wait_for_timeout(120); says[w] = pg.evaluate('__ROSTER_PAGE__.layout()')['cols']
            R.check(says == {320: 2, 346: 2, 347: 3, 390: 3, 999: 3}, 'champions.html%s (%s): the page counts two columns under %dpx and three from it' % (q, what, TWO_UNDER), says)
            c.close()
        b.close()
    raise SystemExit(R.save(a.out))


if __name__ == '__main__':
    main()
