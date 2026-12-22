"""Phase 2 (layout): fold state and view remembered; the URL wins; filter counts.

- Folding a shelf, switching to Roster order, turning Finished only off and opening a rail
  category are remembered in localStorage 'cue-roster' and come back on a plain visit.
- The view is in the URL (?view=roster) and wins over what's remembered; opening a shared link
  doesn't overwrite what this browser remembers (only pressing the control does).
- A folded shelf stays folded through filtering and view switches.
- The find box opens every group while it has text, narrows the pills, says when nothing
  matches, and gives back the remembered folds when cleared.
- Every pill's number is what pressing it gives (tags and links: with Healer on; roles: what
  that role adds), and pills that would leave none are dimmed.

    python memory.py [--root SITE]
"""
import json
from playwright.sync_api import sync_playwright
import phase1_common as C

PREFS = "() => JSON.parse(localStorage.getItem('cue-roster') || 'null')"


def main():
    a = C.args()
    R = C.Report('memory')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 2000, 'height': 1000})
        pg = ctx.new_page(); pg.goto(S.base + 'champions.html'); C.settled(pg)
        pg.click('.shelf[data-universe="marvel"] .shelf-fold')
        pg.click('.fold-head[aria-controls="fold-tag-movement"]')
        pg.click('#finished-toggle')
        pg.click('#view-roster')
        pr = pg.evaluate(PREFS)
        R.check(pr == {'fin': False, 'view': 'roster', 'folded': {'marvel': True}, 'rail': {'tag:Movement': True}},
                'cue-roster holds Finished only, view, folded shelves and rail folds', pr)
        R.check('view=roster' in pg.url and 'fin=0' in pg.url, 'the URL carries view=roster and fin=0', pg.url.split('?')[-1])

        p2 = ctx.new_page(); p2.goto(S.base + 'champions.html'); C.settled(p2)      # plain visit, same browser
        st = p2.evaluate('__ROSTER_PAGE__.state()')
        R.check(st['view'] == 'roster' and st['fin'] is False, 'a plain visit comes back in Roster order with Finished only off', st)
        R.check(p2.get_attribute('.fold-head[aria-controls="fold-tag-movement"]', 'aria-expanded') == 'true',
                'the opened rail category comes back open')
        p2.click('#view-universes')
        R.check(p2.get_attribute('.shelf[data-universe="marvel"] .shelf-fold', 'aria-expanded') == 'false'
                and not p2.is_visible('#shelf-g-marvel'), 'the Marvel shelf comes back folded')
        C.pill(p2, 'role', 'Striker')
        R.check(p2.get_attribute('.shelf[data-universe="marvel"] .shelf-fold', 'aria-expanded') == 'false',
                'a folded shelf stays folded through filtering')
        C.pill(p2, 'role', 'Striker')
        p2.close()

        # URL wins; shared links don't overwrite what's remembered.
        # Remembered now: Universes (pressed above), Finished only off. The shared link says the opposite.
        p3 = ctx.new_page(); p3.goto(S.base + 'champions.html?view=roster&fin=1'); C.settled(p3)
        st = p3.evaluate('__ROSTER_PAGE__.state()')
        R.check(st['view'] == 'roster' and st['fin'] is True, 'the URL wins over what is remembered', st)
        p3.click('.fold-head[aria-controls="fold-tag-mitigation"]')       # any save
        pr = p3.evaluate(PREFS)
        R.check(pr['view'] == 'universes' and pr['fin'] is False and pr['rail'].get('tag:Mitigation') is True,
                'opening a shared link does not overwrite the remembered view or Finished only (a rail fold still saves)', pr)
        p3.click('.fold-head[aria-controls="fold-tag-mitigation"]')
        p3.click('#view-roster')
        R.check(p3.evaluate(PREFS)['view'] == 'roster', 'pressing the view switch does save the view')
        p3.click('#view-universes')
        p3.close()

        # Find box
        p4 = ctx.new_page(); p4.goto(S.base + 'champions.html?view=universes&fin=1'); C.settled(p4)
        p4.fill('#filter-find', 'heal')
        vis = p4.evaluate("() => Array.from(document.querySelectorAll('.filter-pill')).filter(p => p.offsetParent).map(p => p.dataset.value)")
        closed = p4.evaluate("() => Array.from(document.querySelectorAll('.fold-head')).filter(h => h.offsetParent && h.getAttribute('aria-expanded') === 'false').length")
        R.check(sorted(vis) == sorted(['Healer', 'Healing', 'Healing Mitigation']) or (all('heal' in v.lower() for v in vis) and 'Healer' in vis),
                'find "heal": only matching pills show', vis)
        R.check(closed == 0, 'find: every group open while it has text')
        p4.fill('#filter-find', 'zzz')
        R.check(p4.is_visible('#filter-find-none'), 'find: says when nothing matches')
        p4.fill('#filter-find', '')
        R.check(p4.get_attribute('.fold-head[aria-controls="fold-tag-movement"]', 'aria-expanded') == 'true' and
                p4.get_attribute('.fold-head[aria-controls="fold-tag-mitigation"]', 'aria-expanded') == 'false' and
                not p4.is_visible('#filter-find-none'), 'find cleared: the remembered folds come back')

        # Pill counts = what pressing gives
        C.pill(p4, 'role', 'Healer')
        res = p4.evaluate("""() => { const out = [];
          const pills = Array.from(document.querySelectorAll('.filter-pill')).filter(p => p.getAttribute('aria-pressed') === 'false');
          const base = +document.getElementById('count').textContent;
          pills.forEach(p => { const shown = +p.querySelector('.pill-n').textContent; const zero = p.classList.contains('is-zero');
            p.click(); const n = +document.getElementById('count').textContent; p.click();
            const want = p.dataset.category === 'role' ? n - base : n;
            out.push([p.dataset.category, p.dataset.value, shown, want, zero]); });
          return out; }""")
        bad = [r for r in res if r[2] != r[3]]
        R.check(not bad, 'with Healer on, all %d other pills show what pressing them gives' % len(res), bad[:5])
        bad = [r for r in res if r[4] != (r[2] == 0)]
        R.check(not bad, 'pills that would leave none are dimmed, and only those (%d dimmed)' % sum(1 for r in res if r[4]), bad[:5])
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
