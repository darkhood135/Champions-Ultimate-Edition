"""Phase 2 (layout): what is remembered; the URL wins; filter counts.
Rewritten 2026-12-23 for the page without the Universes view (no shelves to fold, no view switch).

- Turning Finished only off and folding or opening a rail group are remembered in localStorage
  'cue-roster' ({ fin, rail }) and come back on a plain visit. What an older page stored there
  (view, folded) does no harm and is dropped at the next save.
- Finished only is in the URL (?fin=0) and wins over what's remembered; opening a shared link
  doesn't overwrite what this browser remembers (only pressing the control does).
- Universes are in the URL as ?uni=<id>. ?link=<a Universe link> is read as that universe, an
  unknown universe and an old ?view= are ignored.
- The find box opens every group while it has text, narrows the pills (universes included),
  says when nothing matches, and gives back the remembered folds when cleared.
- Every pill's number is what pressing it gives (tags and links: what is left; roles and
  universes: what pressing adds once one is on), and pills that would leave none are dimmed.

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
        pg.click('.fold-head[aria-controls="fold-tag-movement"]')
        pg.click('.fold-head[aria-controls="fold-sec-uni"]')            # the Universes group starts open
        pg.click('#finished-toggle')
        pr = pg.evaluate(PREFS)
        R.check(pr == {'fin': False, 'rail': {'tag:Movement': True, 'sec:uni': False}},
                'cue-roster holds Finished only and the rail folds, nothing else', pr)
        R.check('fin=0' in pg.url and 'view' not in pg.url, 'the URL carries fin=0', pg.url.split('?')[-1])

        p2 = ctx.new_page(); p2.goto(S.base + 'champions.html'); C.settled(p2)      # plain visit, same browser
        st = p2.evaluate('__ROSTER_PAGE__.state()')
        R.check(st['fin'] is False and 'view' not in st, 'a plain visit comes back with Finished only off', st)
        R.check(p2.get_attribute('.fold-head[aria-controls="fold-tag-movement"]', 'aria-expanded') == 'true',
                'the opened rail category comes back open')
        R.check(p2.get_attribute('.fold-head[aria-controls="fold-sec-uni"]', 'aria-expanded') == 'false'
                and not p2.is_visible('.uni-pills'), 'the folded Universes group comes back folded')
        p2.click('.fold-head[aria-controls="fold-sec-uni"]')
        p2.close()

        # URL wins; shared links don't overwrite what's remembered.
        # Remembered now: Finished only off. The shared link says the opposite.
        p3 = ctx.new_page(); p3.goto(S.base + 'champions.html?fin=1'); C.settled(p3)
        st = p3.evaluate('__ROSTER_PAGE__.state()')
        R.check(st['fin'] is True, 'the URL wins over what is remembered', st)
        p3.click('.fold-head[aria-controls="fold-tag-mitigation"]')       # any save
        pr = p3.evaluate(PREFS)
        R.check(pr['fin'] is False and pr['rail'].get('tag:Mitigation') is True,
                'opening a shared link does not overwrite the remembered Finished only (a rail fold still saves)', pr)
        p3.click('.fold-head[aria-controls="fold-tag-mitigation"]')
        p3.click('#finished-toggle'); p3.click('#finished-toggle')
        R.check(p3.evaluate(PREFS)['fin'] is True, 'pressing Finished only does save it')
        p3.close()

        # What the page with shelves stored: harmless, and gone at the next save.
        p5 = ctx.new_page(); p5.goto(S.base + 'champions.html'); C.settled(p5)
        errs = []; p5.on('pageerror', lambda e: errs.append(str(e)))
        p5.evaluate("localStorage.setItem('cue-roster', JSON.stringify({ fin: false, view: 'universes', folded: { marvel: true }, rail: { 'tag:Movement': true } }))")
        p5.goto(S.base + 'champions.html'); C.settled(p5)
        R.check(not errs and p5.evaluate('__ROSTER_PAGE__.state()')['fin'] is False and p5.text_content('#count') == '414',
                'old remembered settings (view, folded shelves) load without an error; Finished only is still read', errs)
        p5.click('.fold-head[aria-controls="fold-tag-offense"]')
        pr = p5.evaluate(PREFS)
        R.check(sorted(pr) == ['fin', 'rail'], 'and the next save drops view and folded', sorted(pr))
        p5.click('.fold-head[aria-controls="fold-tag-offense"]'); p5.click('#finished-toggle')
        # Universes in the address
        def state_of(q):
            p5.goto(S.base + 'champions.html' + q); C.settled(p5)
            return p5.evaluate('__ROSTER_PAGE__.state()'), p5.text_content('#count'), p5.url.split('champions.html')[-1]
        st, n, url = state_of('?uni=dc&uni=marvel')
        R.check(sorted(st['uni']) == ['dc', 'marvel'] and n == '25', '?uni=dc&uni=marvel: either universe matches (25 Champions)', (st['uni'], n))
        act = p5.evaluate("() => Array.from(document.querySelectorAll('.filter-pill.active')).map(p => p.dataset.value).sort()")
        chips = p5.evaluate("() => Array.from(document.querySelectorAll('#active-chips .chip')).map(c => c.textContent.replace(/\\s*×\\s*$/, '').trim()).sort()")
        R.check(act == ['dc', 'marvel'] and chips == ['DC', 'Marvel'], 'their pills are pressed and their chips carry the titles', (act, chips))
        st, n, url = state_of('?link=DC')
        R.check(st['uni'] == ['dc'] and st['link'] == [] and n == '8' and 'uni=dc' in url and 'link=' not in url,
                '?link=DC (a link page\'s "See them on the roster") is read as the DC universe', (st['uni'], st['link'], n, url))
        st, n, url = state_of('?link=The%20Wizarding%20World&link=Hero')
        R.check(st['uni'] == ['wizarding-world'] and st['link'] == ['Hero'], 'a Universe link beside another link: one becomes the universe, the other stays a link', (st['uni'], st['link'], n))
        st, n, url = state_of('?uni=nowhere&view=universes')
        R.check(st['uni'] == [] and n == '40' and 'view' not in url and 'uni' not in url, 'an unknown universe and an old view= are ignored and leave the address', (st['uni'], n, url))
        p5.close()

        # Find box
        p4 = ctx.new_page(); p4.goto(S.base + 'champions.html?fin=1'); C.settled(p4)
        p4.fill('#filter-find', 'heal')
        vis = p4.evaluate("() => Array.from(document.querySelectorAll('.filter-pill')).filter(p => p.offsetParent).map(p => p.dataset.value)")
        closed = p4.evaluate("() => Array.from(document.querySelectorAll('.fold-head')).filter(h => h.offsetParent && h.getAttribute('aria-expanded') === 'false').length")
        R.check(sorted(vis) == sorted(['Healer', 'Healing', 'Healing Mitigation']) or (all('heal' in v.lower() for v in vis) and 'Healer' in vis),
                'find "heal": only matching pills show', vis)
        R.check(closed == 0, 'find: every group open while it has text')
        p4.fill('#filter-find', 'dragon')
        vis = p4.evaluate("() => Array.from(document.querySelectorAll('.filter-pill')).filter(p => p.offsetParent).map(p => p.dataset.value)")
        plays = p4.evaluate("() => Array.from(document.querySelectorAll('.uni-play')).filter(p => p.offsetParent).map(p => p.parentElement.dataset.universe)")
        R.check(vis == ['dragon-ball'] and plays == ['dragon-ball'], 'find "dragon": the Dragon Ball pill and its theme button, nothing else', (vis, plays))
        p4.fill('#filter-find', 'zzz')
        R.check(p4.is_visible('#filter-find-none'), 'find: says when nothing matches')
        p4.fill('#filter-find', '')
        R.check(p4.get_attribute('.fold-head[aria-controls="fold-tag-movement"]', 'aria-expanded') == 'true' and
                p4.get_attribute('.fold-head[aria-controls="fold-tag-mitigation"]', 'aria-expanded') == 'false' and
                not p4.is_visible('#filter-find-none'), 'find cleared: the remembered folds come back')

        # Pill counts = what pressing gives
        C.pill(p4, 'role', 'Healer')
        COUNTS = """() => { const out = [];
          const pills = Array.from(document.querySelectorAll('.filter-pill')).filter(p => !p.hidden && p.getAttribute('aria-pressed') === 'false');
          const base = +document.getElementById('count').textContent;
          const uniOn = !!document.querySelector('.uni-pills .filter-pill.active');
          pills.forEach(p => { const shown = +p.querySelector('.pill-n').textContent; const zero = p.classList.contains('is-zero');
            p.click(); const n = +document.getElementById('count').textContent; p.click();
            const adds = p.dataset.category === 'role' || (p.dataset.category === 'uni' && uniOn);
            out.push([p.dataset.category, p.dataset.value, shown, adds ? n - base : n, zero]); });
          return out; }"""
        res = p4.evaluate(COUNTS)
        bad = [r for r in res if r[2] != r[3]]
        R.check(not bad, 'with Healer on, all %d other pills show what pressing them gives' % len(res), bad[:5])
        bad = [r for r in res if r[4] != (r[2] == 0)]
        R.check(not bad, 'pills that would leave none are dimmed, and only those (%d dimmed)' % sum(1 for r in res if r[4]), bad[:5])
        C.pill(p4, 'role', 'Healer'); C.pill(p4, 'uni', 'marvel'); C.pill(p4, 'role', 'Defender')
        res = p4.evaluate(COUNTS)
        bad = [r for r in res if r[2] != r[3]]
        R.check(not bad and sum(1 for r in res if r[0] == 'uni') == 8,
                'with Marvel and Defender on, all %d other pills show what pressing them gives (a universe or a role: what it adds)' % len(res), bad[:5])
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
