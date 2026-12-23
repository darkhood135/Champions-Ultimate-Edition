"""Phase 1: with all 414 shown, typing in search creates and destroys no card node,
and focus stays in the search box. Also: pill clicks and the Finished toggle don't
rebuild cards, and cards keep their identity across all of it. Since 2026-12-23 there is
one grid in roster order: no filter (universe pills included) moves a card node at all.

    python churn.py [--root SITE]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C

WATCH = """() => {
  window.__mut = { added: 0, removed: 0 };
  const isCard = n => n.nodeType === 1 && (n.classList.contains('champion-card') || n.querySelector && n.querySelector('.champion-card'));
  new MutationObserver(list => list.forEach(m => {
    m.addedNodes.forEach(n => { if (isCard(n)) __mut.added++; });
    m.removedNodes.forEach(n => { if (isCard(n)) __mut.removed++; });
  })).observe(document.getElementById('champion-grid'), { childList: true, subtree: true });
  window.__ids = new WeakMap(); let i = 0;
  document.querySelectorAll('.champion-card').forEach(c => __ids.set(c, ++i));
  return i;
}"""
SAME = """() => { const cs = document.querySelectorAll('.champion-card');
  return { n: cs.length, same: Array.from(cs).every((c, i) => __ids.get(c) === i + 1), mut: __mut,
           focus: document.activeElement && document.activeElement.id }; }"""


def main():
    a = C.args()
    R = C.Report('churn')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1400, 'height': 900})
        pg.goto(S.base + 'champions.html?fin=0'); C.settled(pg)
        R.check(pg.text_content('#count') == '414', 'all 414 shown', pg.text_content('#count'))
        n = pg.evaluate(WATCH)
        pg.click('#search')
        counts = []
        for word in ('spider-man', 'goku', 'the'):
            for ch in word:
                pg.keyboard.type(ch); counts.append(pg.text_content('#count'))
            for _ in word:
                pg.keyboard.press('Backspace'); counts.append(pg.text_content('#count'))
        r = pg.evaluate(SAME)
        R.check(r['mut'] == {'added': 0, 'removed': 0}, 'typing: no card node created or destroyed (%d keystrokes)' % len(counts), r['mut'])
        R.check(r['n'] == n == 414 and r['same'], 'typing: the same 414 nodes, same order', r['n'])
        R.check(r['focus'] == 'search', 'typing: focus stays in the search box', r['focus'])
        R.check(counts[-1] == '414' and min(int(c) for c in counts) < 414, 'typing: the count follows the search', '%s … %s' % (counts[:5], counts[-1]))
        for v in ('Striker', 'Healer', 'Striker', 'Healer'):
            C.pill(pg, 'role', v)
        C.pill(pg, 'tag', 'Healing')
        for v in ('marvel', 'dc', 'halo', 'marvel'):
            C.pill(pg, 'uni', v)
        pg.click('#clear-filters')
        C.close_filters(pg)
        pg.click('#finished-toggle'); pg.click('#finished-toggle')
        r = pg.evaluate(SAME)
        R.check(r['same'], 'pills (universes included), Clear and Finished only: the same 414 nodes, none rebuilt', r['n'])
        R.check(r['mut'] == {'added': 0, 'removed': 0}, 'and none moved: nothing was added to or removed from the grid', r['mut'])
        # Placeholders are built once, the first time Finished only is turned off.
        pg2 = b.new_page()
        pg2.goto(S.base + 'champions.html'); C.settled(pg2)
        R.check(pg2.locator('.champion-card').count() == 40, 'Finished only on: only the 40 finished nodes exist')
        pg2.click('#finished-toggle')
        R.check(pg2.locator('.champion-card').count() == 414, 'Finished only off: the 374 placeholders are added once')
        pg2.evaluate(WATCH)
        for _ in range(3): pg2.click('#finished-toggle')
        r = pg2.evaluate(SAME)
        R.check(r['mut'] == {'added': 0, 'removed': 0}, 'toggling again builds nothing more', r['mut'])
        order = pg2.evaluate("Array.from(document.querySelectorAll('#flat-grid .champion-card')).map(c => c.dataset.slug).join()")
        R.check(order == pg2.evaluate("ROSTER.map(r => r.slug).join()"), 'placeholders slot in at their roster positions: all 414 in roster order')
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
