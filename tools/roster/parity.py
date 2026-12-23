"""Parity: the generated champions.html against the old hand-written one (git HEAD, or --old).
Phase 1; updated for Phase 2 (layout): names from data-name (the card splits "Spider-Man (Miles
Morales)" over two lines), pill groups from the rail's fold headers.
Updated 2026-12-23 (roster order only): the old page still says "Marvel Universe", so its nine
Universe link names are mapped to today's. The new page has no Universe link pills: a universe is
a pill in the rail's Universes group, compared here with the old page's Universe link pill
(Finished only on) and with data/roster.js (off). The Universes view is gone: an old ?view= opens
the one grid.

Checks: the same 414 slugs in the same order; the same name, role, links and tags per card
(links/tags as sets; the order may differ where the old card was hand-ordered); the same
portrait; the same pills; and every pill, alone, gives the same count on both pages, with
Finished only on and off. A few searches are compared too.

    python parity.py [--root SITE] [--old OLD.html]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C

# The old page's Universe link names -> today's name and the universe it stands for.
UNI_LINKS = {'Backrooms Universe': ('The Backrooms', 'backrooms'), 'DC Universe': ('DC', 'dc'),
             'Dragon Ball Universe': ('Dragon Ball', 'dragon-ball'),
             'Drunken Goddess Reflux Universe': ('Drunken Goddess Reflux', 'drunken-goddess-reflux'),
             'Halloween Universe': ('Halloween', 'halloween'), 'Marvel Universe': ('Marvel', 'marvel'),
             'Mouthwashing Universe': ('Mouthwashing', 'mouthwashing'), 'Multiversal': ('Multiversal', 'multiversal'),
             'Sonic Universe': ('Sonic the Hedgehog', 'sonic-the-hedgehog'),
             'Wizarding World Universe': ('The Wizarding World', 'wizarding-world')}

OLD_CARDS = """() => Array.from(document.querySelectorAll('.champion-card')).map(c => {
  const sp = s => s.split(',').map(x => x.trim()).filter(Boolean);
  const img = c.querySelector('img');
  return { slug: decodeURIComponent(c.getAttribute('href').replace(/^champions\\//, '').replace(/\\.html$/, '')),
           name: c.dataset.name, role: c.dataset.role, links: sp(c.dataset.links), tags: sp(c.dataset.tags),
           finished: c.dataset.links.trim() !== '', img: img ? img.getAttribute('src') : null };
})"""

NEW_CARDS = """() => {
  const meta = {}; __ROSTER_PAGE__.entries().forEach(e => meta[e.slug] = e);
  return Array.from(document.querySelectorAll('#champion-grid .champion-card')).map(c => {
    const e = meta[c.dataset.slug]; const img = c.querySelector('.champion-image img');
    const nm = c.dataset.name;
    return { slug: c.dataset.slug, name: nm, role: e.role, links: e.links, tags: e.tags, finished: e.finished,
             isLink: c.tagName === 'A', href: c.getAttribute('href'), tabbable: c.tabIndex >= 0 && c.tagName === 'A',
             img: img ? img.getAttribute('src') : null, initials: !!c.querySelector('.initials') };
  });
}"""

# Click each pill alone and read the count. Both pages filter synchronously on click.
PILL_COUNTS = """() => {
  const out = [];
  document.querySelectorAll('.filter-pills').forEach(g => {
    g.querySelectorAll('.filter-pill').forEach(p => {
      if (p.hidden) return;                 // a universe with no Champion to show is not listed
      p.click(); const n = +document.getElementById('count').textContent; p.click();
      const old = g.parentElement.querySelector('.filter-label');
      const label = old ? old.textContent.trim()
        : g.dataset.category === 'role' ? 'Roles'
        : g.dataset.category === 'uni' ? 'Universes'
        : g.closest('.filter-cat').querySelector('.fold-label').textContent.trim() + (g.dataset.category === 'link' ? ' Links' : ' Tags');
      out.push([g.dataset.category, p.dataset.value, n, label]);
    });
  });
  return out;
}"""

SEARCH = """q => { const s = document.getElementById('search'); s.value = q; s.dispatchEvent(new Event('input'));
  const n = +document.getElementById('count').textContent; s.value = ''; s.dispatchEvent(new Event('input')); return n; }"""

# Several pills at once (roles OR, links/tags AND), chosen by a fixed seed so both pages get the same ones.
COMBO = """sel => { const pick = sel.map(([c, v]) => Array.from(document.querySelectorAll('.filter-pills[data-category="' + c + '"] .filter-pill')).find(p => p.dataset.value === v));
  pick.forEach(p => p.click()); const n = +document.getElementById('count').textContent; pick.forEach(p => p.click()); return n; }"""

QUERIES = ['spider', 'goku', 'man', 'son', 'e', 'the', 'super saiyan', 'wayne', 'xyzzy', 'GOKU', '  batman  ']


def main():
    a = C.args()
    R = C.Report('parity')
    old = C.old_html(a)
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 1400, 'height': 900})
        C.serve_old(ctx, old)
        po = ctx.new_page(); po.goto(S.base + 'champions-old.html')
        po.click('#finished-toggle')            # the old page opens with Finished only on; start both with it off
        pn = ctx.new_page(); pn.goto(S.base + 'champions.html?fin=0'); C.settled(pn)

        oc = po.evaluate(OLD_CARDS); nc = pn.evaluate(NEW_CARDS)
        for c in oc: c['links'] = [UNI_LINKS.get(l, (l,))[0] for l in c['links']]
        meta = pn.evaluate("() => __ROSTER_PAGE__.entries().map(e => [e.slug, e.universe, e.finished])")
        first = []
        for _, u, _ in meta:
            if u not in first and u != '_unplaced': first.append(u)
        if any(u == '_unplaced' for _, u, _ in meta): first.append('_unplaced')
        R.check(len(oc) == 414, 'old page has 414 cards', len(oc))
        R.check(len(nc) == len(oc), 'new page has the same number of cards (Finished only off)', len(nc))
        R.check([c['slug'] for c in nc] == [c['slug'] for c in oc], 'same slugs in the same order')
        om = {c['slug']: c for c in oc}
        diffs = {'name': [], 'role': [], 'links': [], 'tags': [], 'finished': [], 'img': []}
        reordered = []
        for c in nc:
            o = om.get(c['slug'])
            if not o: continue
            for k in ('name', 'role', 'finished'):
                if c[k] != o[k]: diffs[k].append(c['slug'])
            for k in ('links', 'tags'):
                if set(c[k]) != set(o[k]) or len(c[k]) != len(o[k]): diffs[k].append(c['slug'])
                elif c[k] != o[k]: reordered.append('%s (%s)' % (c['slug'], k))
            # Old page asked for every portrait; the new one only for images that exist (roster.js keeps those).
            if c['img'] is not None and c['img'] != o['img']: diffs['img'].append(c['slug'])
        for k, v in diffs.items():
            R.check(not v, 'every card has the same ' + k, v[:8])
        R.note('same links/tags in another order (data-file order, as planned): ' + (', '.join(reordered) or 'none'))
        fin = [c for c in nc if c['finished']]; ph = [c for c in nc if not c['finished']]
        R.check(len(fin) == 40 and all(c['isLink'] and c['href'] == 'champions/%s.html' % c['slug'] for c in fin),
                '40 finished cards, each a link to champions/<slug>.html', len(fin))
        R.check(all(not c['isLink'] and not c['tabbable'] for c in ph), 'placeholders are not links or tab stops', len(ph))
        R.check(all(c['initials'] for c in ph if c['img'] is None), 'placeholders without a portrait show initials',
                sum(1 for c in ph if c['img'] is None))
        R.check(all(c['img'] is not None for c in fin), 'every finished card has its portrait')

        for state in ('off', 'on'):
            if state == 'on':
                po.click('#finished-toggle'); pn.click('#finished-toggle')
            po_all = po.evaluate(PILL_COUNTS); pn_all = pn.evaluate(PILL_COUNTS)
            # Universes: the old page's Universe link pills against the new Universes group.
            o_uni = {UNI_LINKS[v][1]: n for c, v, n, _ in po_all if c == 'link' and v in UNI_LINKS}
            n_uni = [(v, n) for c, v, n, _ in pn_all if c == 'uni']
            po_c = [x for x in po_all if not (x[0] == 'link' and x[1] in UNI_LINKS)]
            pn_c = [x for x in pn_all if x[0] != 'uni']
            want = [u for u in first if state == 'off' or any(f for _, uu, f in meta if uu == u)]
            R.check([v for v, _ in n_uni] == want, 'Finished %s: the Universes group lists %d universes, in order of first appearance'
                    % (state, len(want)), [v for v, _ in n_uni][:6])
            have = {u: sum(1 for _, uu, f in meta if uu == u and (f or state == 'off')) for u in first}
            bad = [(v, n, have[v]) for v, n in n_uni if n != have.get(v)]
            R.check(not bad, 'Finished %s: every universe pill, alone, leaves that universe\'s Champions (data/roster.js)' % state, bad[:6])
            if state == 'on':
                bad = [(u, n, dict(n_uni).get(u)) for u, n in o_uni.items() if n and dict(n_uni).get(u) != n]
                R.check(not bad and len([u for u, n in o_uni.items() if n]) == len(n_uni),
                        'Finished on: each universe pill gives the old page\'s Universe link count (%d universes)' % len(n_uni), bad[:6])
            ok_map = {(c, v): n for c, v, n, _ in po_c}; nw_map = {(c, v): n for c, v, n, _ in pn_c}
            R.check(set(ok_map) == set(nw_map), 'Finished %s: the same pills (%d old, %d new)' % (state, len(ok_map), len(nw_map)),
                    sorted(set(ok_map) ^ set(nw_map))[:8])
            bad = [(k, ok_map[k], nw_map[k]) for k in ok_map if k in nw_map and ok_map[k] != nw_map[k]]
            R.check(not bad, 'Finished %s: every pill gives the same count (%d pills)' % (state, len(ok_map)), bad[:8])
            by = {}
            for c, v, n, _ in po_c: by.setdefault(c, 0); by[c] += 1
            if state == 'off':
                R.note('pills per category: %s' % by)
                # Group labels and order
                og = []; [og.append(l) for _, _, _, l in po_c if l not in og]
                ng = []; [ng.append(l) for _, _, _, l in pn_c if l not in ng]
                na = []; [na.append(l) for _, _, _, l in pn_all if l not in na]
                R.check(na[:2] == ['Roles', 'Universes'] and 'Universe Links' not in na,
                        'the rail opens with Roles, then Universes; no Universe category under Links', na[:3])
                # Phase 2 moved the tag groups above the link groups (Roles, Mechanic tags, Links); the
                # groups themselves, and the order within roles, tags and links, are unchanged.
                R.check(sorted(og) == sorted(ng), 'same filter groups', sorted(set(og) ^ set(ng)))
                key = lambda l: (0 if l == 'Roles' else 1 if l.endswith(' Tags') else 2)
                R.check(sorted(og, key=key) == ng, 'groups in the Phase 2 order: Roles, Mechanic tags, Links (each in its old order)', ng)
                ol = [v for c, v, _, _ in po_c if c == 'link']; nl = [v for c, v, _, _ in pn_c if c == 'link']
                ot = [v for c, v, _, _ in po_c if c == 'tag']; nt = [v for c, v, _, _ in pn_c if c == 'tag']
                R.check(ot == nt, 'tag pills in the same order (data/tags.js order)')
                R.note('link pills in the same order as before: %s (the new page sorts each link category in data/links.js order)'
                       % ('yes' if ol == nl else 'no'))
            import random
            rnd = random.Random(20261220)
            keys = [(c, v) for c, v, _, _ in po_c]
            roles = [k for k in keys if k[0] == 'role']; rest = [k for k in keys if k[0] != 'role']
            bad = []
            ukeys = [('link', v) for c, v, n, _ in po_all if c == 'link' and v in UNI_LINKS and (n or state == 'off')]
            for i in range(60):
                sel = rnd.sample(roles, rnd.randint(0, 2)) + rnd.sample(rest, rnd.randint(1, 2))
                if state == 'on' and i % 3 == 0: sel.append(rnd.choice(ukeys))   # with one universe (a Universe link on the old page)
                no = po.evaluate(COMBO, sel)
                nn = pn.evaluate(COMBO, [['uni', UNI_LINKS[v][1]] if v in UNI_LINKS and c == 'link' else [c, v] for c, v in sel])
                if no != nn: bad.append((sel, no, nn))
            R.check(not bad, 'Finished %s: 60 pill combinations give the same count' % state, bad[:4])
            for q in QUERIES:
                no = po.evaluate(SEARCH, q); nn = pn.evaluate(SEARCH, q)
                R.check(no == nn, 'Finished %s: search %r gives %d on both' % (state, q, no) if no == nn
                        else 'Finished %s: search %r' % (state, q), '' if no == nn else 'old %d, new %d' % (no, nn))

        # Roster order is the only view (2026-12-23): an old ?view= address opens the same grid.
        pu = ctx.new_page(); pu.goto(S.base + 'champions.html?fin=0&view=universes'); C.settled(pu)
        g = pu.evaluate("""() => ({ grids: document.querySelectorAll('#champion-grid .card-grid').length, shelves: document.querySelectorAll('.shelf, #shelves, .view-switch').length,
          slugs: Array.from(document.querySelectorAll('#flat-grid .champion-card')).map(c => c.dataset.slug), url: location.search,
          marks: Array.from(document.querySelectorAll('#flat-grid .card-cell')).filter(c => c.querySelectorAll('.card-uni').length === 1).length })""")
        R.check(g['grids'] == 1 and g['shelves'] == 0, 'one grid, no shelves and no view switch', g['grids'])
        R.check(g['slugs'] == [slug for slug, _, _ in meta], 'an old ?view=universes address: all 414 cards in roster order', len(g['slugs']))
        R.check('view' not in g['url'], 'the old view= is dropped from the address', g['url'])
        R.check(g['marks'] == 414, 'every card carries one universe mark', g['marks'])
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
