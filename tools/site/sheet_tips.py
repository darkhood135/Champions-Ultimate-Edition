"""
sheet_tips.py - the `tips` group of test_items.py, test_summons.py, test_enemies.py, test_link_pages.py and test_battlefields.py
(2026-12-24 sheet tooltips; 2026-12-25 summaries and link pages; 2026-12-29 battlefield sheets)
Plan: Project doc claude/sheet-tooltips-plan.md.

Not run by itself:  python test_items.py --only tips     python test_summons.py --only tips     python test_link_pages.py --only tips

A status named in quotes is a term (tools/site/sync_summons.py, status_term()): on an item or summon sheet in an effect line,
the summary and the description; on a link page in an effect row. js/term-tips.js opens its box from data/statuses.js. On every
page, for every status term:

  the terms   every quoted name in those lines that is a status is a term, and nothing else is; one box per page, closed when
              the page opens; a page with no status has no box
  reach       a term the reader cannot reach is not tested as if they could, and is not let off either:
                inside a closed <details> ("Read full description")   while it is closed Tab never stops on it and a press
                    where it would be lands on something else; the group then opens the <details> the way a reader does
                    (a press on its <summary>), and from there the term is tested like every other
                in a copy that is hidden at that width (an item's description is in the page twice, one copy shows)
                    it must have a twin the reader does see at that width: the same status in the same sentence. The twin
                    is tested; the hidden copy is only counted
              so at every width each term is tested itself or through its twin, and a term nobody can reach at some width fails
  hover       2000px: the mouse over it opens the box with the status's name, tier, kind, stacking and effect as
              data/statuses.js has them, in the tier's colour, inside the window and clear of the term; moving away closes it
  keyboard    1100px: Tab reaches every term the reader can reach, in order, and opens the same box; Esc closes it and focus
              stays; Tab on moves the box
  tap         390 and 320px (touch): a tap pins the box open, inside the window and in front of everything (a box with no
              room over or under its term is shorter, and its words scroll); a second tap closes it; a tap elsewhere closes
              it; each term's press area is 40px or more and is hit at its own middle
  the row     link pages only: an effect row is covered by its Champion's link (css/link-page.css, .who::after). The term
              lies in front of it: a mouse press on the term keeps the page, and a press beside it still opens the Champion
  contrast    with each box open (by the mouse at 2000px, pinned by a tap at 390px), every piece of text in the window
              against the real pixels (roster a11y.py's method): the term on its highlight, the box's own words (lines the
              box lies partly across are left out: they are covered)
  nojs        the same words, the name marked in its tier's colour, no box, and a press does nothing
  files       data/statuses.js and js/term-tips.js load on every page; no failed request, no page error
"""
import json, re, subprocess
from pathlib import Path
import a11y as A
import test_link_pages as L

HIDE_PLAYER = '.axm-pill, .axa-credit { visibility: hidden }'
TERM = '.cs-term--status'
LIST = "() => [...document.querySelectorAll('%s')].map(e => e.getAttribute('data-name'))" % TERM
# what differs between the kinds of page. lines: where a quoted status is a term; root: the page's words (compared without
# JavaScript); away: something to tap that is no term and no link; row: the element a Champion's link covers (link pages)
KINDS = {
    # the last three selectors are an enemy sheet's (2026-12-25): a Behaviour line, a battlefield's rule line and a reward are lines too
    'sheet': dict(lines='.cs-ab-effects li, .cs-tagline, .ss-more p, .it-desc, .en-beh .en-line, .en-rule li, .en-rew li span', root='.cs-root', away='.cs-ab-name', row=None, pages='%s sheets',
                  where='on an effect line, in the summary or in the description'),
    'link': dict(lines='.fx', root='#main', away='.panel-head h2', row='.row', pages='%s pages', where='on an effect row'),
    # a battlefield sheet (2026-12-29): an obstacle's lines (folded on a phone: the group opens the card as a reader does), a Stage Rule's lines, the description
    'battlefield': dict(lines='.bf-ob .cs-ab-effects li, .bf-rule .bf-rl, .bf-desc > p:not(.bf-credit)', root='main', away='.bf-ob .cs-ab-name', row=None, pages='%s sheets',
                        where='in an obstacle\u2019s lines, a Stage Rule or the description'),
}
# every line that can hold a term: the quoted names in its words, and the terms it holds
LINES = """sel => [...document.querySelectorAll(sel)].map(li => ({ text: li.textContent,
  terms: [...li.querySelectorAll('[data-term]')].map(e => [e.getAttribute('data-term'), e.getAttribute('data-name'), e.textContent, e.tagName, e.getAttribute('tabindex'),
    ((e.previousSibling && e.previousSibling.nodeType === 3) ? e.previousSibling.data.slice(-1) : '') + ((e.nextSibling && e.nextSibling.nodeType === 3) ? e.nextSibling.data.charAt(0) : '')]) }))"""
SNAP = """i => { const el = document.querySelectorAll('%s')[i], t = document.getElementById('cs-term-tip');
  if (!t) return { open: false, none: true };
  const r = t.getBoundingClientRect(), e = el.getBoundingClientRect(), q = s => (t.querySelector(s) || {}).textContent || '', cs = getComputedStyle(t);
  const mid = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { open: !t.hidden, pinned: t.classList.contains('is-pinned'), name: q('.cs-tt-head b'), tier: q('.cs-tt-head span'), sub: q('.cs-tt-sub'), body: q('.cs-tt-body'),
           parts: t.children.length, box: [r.left, r.top, r.right, r.bottom], term: [e.left, e.top, e.right, e.bottom], W: document.documentElement.clientWidth, H: innerHeight,
           by: el.getAttribute('aria-describedby'), edge: cs.borderTopColor, label: getComputedStyle(t.querySelector('.cs-tt-head span') || t).color,
           front: !!mid && t.contains(mid), focus: document.activeElement === el, role: t.getAttribute('role'),
           cut: t.scrollHeight > t.clientHeight + 1, scrolls: cs.overflowY === 'auto' || cs.overflowY === 'scroll' }; }""" % TERM
# Which terms the reader can reach right now, by index. A term in a closed <details> or in a hidden copy has no place to hover,
# tap or tab to. `shut`: inside a closed <details>. `twin`: for one that is hidden, the index of a reachable term with the same
# name in the same sentence (-1: none).
REACH = """() => { const all = [...document.querySelectorAll('%s')];
  const shut = e => { for (let d = e.closest('details:not([open])'); d; d = d.parentElement.closest('details:not([open])')) if (![...d.children].some(c => c.tagName === 'SUMMARY' && c.contains(e))) return true; return false; };
  const seen = e => !shut(e) && e.getClientRects().length > 0 && (!e.checkVisibility || e.checkVisibility({ visibilityProperty: true }));
  const words = e => e.parentElement.textContent.replace(/\\s+/g, ' ').trim();
  return all.map((e, i) => ({ i, name: e.getAttribute('data-name'), seen: seen(e), shut: shut(e),
    twin: seen(e) ? i : all.findIndex(o => o !== e && seen(o) && o.getAttribute('data-name') === e.getAttribute('data-name') && words(o) === words(e)) })); }""" % TERM
# press the <summary> of every closed <details> that holds a term, as a reader would; returns how many were opened
OPEN = """() => { let n = 0; document.querySelectorAll('details:not([open])').forEach(d => { if (!d.querySelector('%s')) return;
  const s = [...d.children].find(c => c.tagName === 'SUMMARY'); if (s) { s.click(); n += d.open ? 1 : 0; } }); return n; }""" % TERM
CENTRE = """i => { const el = document.querySelectorAll('%s')[i]; el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
  const r = el.getClientRects()[0]; return [r.left + r.width / 2, r.top + r.height / 2]; }""" % TERM
PRESS = """() => [...document.querySelectorAll('%s')].map(e => { if (!e.getClientRects().length || e.closest('details:not([open])')) return null; e.scrollIntoView({ block: 'center', behavior: 'instant' });
  const r = e.getClientRects()[0], af = getComputedStyle(e, '::after'), n = v => parseFloat(v) || 0, on = af.content !== 'none' && af.position === 'absolute';
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { name: e.getAttribute('data-name'), w: on ? r.width - n(af.left) - n(af.right) : r.width, h: on ? r.height - n(af.top) - n(af.bottom) : r.height, hit: hit === e }; })""" % TERM


# a11y.py's list of the text in the window, without the lines an open box lies partly across: they are covered, as under
# any tooltip, and the box's bright top edge would be taken for their background. The box's own words stay in the list
# Since 2026-12-25 the lines under the box's shadow are left out too: on The Pirate's sheet the name of the card under a
# box ("Bite", on a deep violet card) read 4.17:1 in the shadow and 7:1 without it.
# (Text inside a closed <details> is left out by a11y.py itself since 2026-12-25.)
UNCOVERED = """() => { const all = (%s)(), t = document.getElementById('cs-term-tip');
  if (!t || t.hidden) return all; const r = t.getBoundingClientRect();
  // the box's shadow darkens the words just outside it too (0 12px 30px: 42px under the box): they are under it as well
  const m = /(-?[\\d.]+)px (-?[\\d.]+)px ([\\d.]+)px (-?[\\d.]+)px/.exec(getComputedStyle(t).boxShadow) || [0, 0, 0, 0, 0], dx = +m[1], dy = +m[2], reach = +m[3] + +m[4];
  const L = r.left - Math.max(0, reach - dx), Rt = r.right + Math.max(0, reach + dx), T = r.top - Math.max(0, reach - dy), B = r.bottom + Math.max(0, reach + dy);
  return all.filter(x => x.where === 'cs-term-tip' || x.x + x.w <= L || x.x >= Rt || x.y + x.h <= T || x.y >= B); }"""


def contrast_open(pg, R, label):
    """roster a11y.py's contrast pass, with a box open."""
    whole = A.TEXTS
    try: A.TEXTS = UNCOVERED % whole; A.contrast_pass(pg, R, label)
    finally: A.TEXTS = whole


def rgb(h):
    return 'rgb(%d, %d, %d)' % tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def read(root):
    """data/statuses.js as it is, and the six tier colours of js/term-tips.js."""
    js = "const vm=require('vm'),fs=require('fs'),c={};c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);process.stdout.write(JSON.stringify(c.STATUSES))"
    S = json.loads(subprocess.run(['node', '-e', js, str(Path(root) / 'data/statuses.js')], capture_output=True, check=True).stdout.decode('utf-8'))
    m = re.search(r"\bvar TIERS = \{([^}]*)\};", (Path(root) / 'js/term-tips.js').read_text(encoding='utf-8'))
    return S, dict(re.findall(r"(\w+): '(#[0-9a-fA-F]{6})'", m.group(1)))


def run(R, S, root, context, pages, noun, kind='sheet'):
    """pages: [(name, href)] in the order of the pages. noun: 'item', 'summon', 'enemy', 'link' or 'battlefield'. kind: a key of KINDS."""
    ST, TIERS = read(root); N = len(pages); K = KINDS[kind]; PAGES = K['pages'] % noun
    def arrive(pg, f, wait=0):
        """Open the page and every closed <details> that holds a term; the terms the reader can then reach, by index."""
        pg.goto(S.base + f); L.ready(pg)
        if wait: pg.wait_for_timeout(wait)
        pg.evaluate(OPEN)
        return [r['i'] for r in pg.evaluate(REACH) if r['seen']]
    plain = lambda t: re.sub(r'(?<!\*)\*(?!\*)|\*\*', '', t)
    def wrong(s, name, pinned):
        """What is off about an open box, if anything."""
        d, out = ST[name], []
        if s.get('none') or not s['open']: return ['no box']
        col = rgb(TIERS[d['tier']])
        if s['name'] != name or s['tier'] != d['tier'] or s['sub'] != '%s effect \u00b7 %s' % ('Positive' if d['kind'] == 'positive' else 'Negative', 'Stacks' if d['stacks'] else 'Doesn\u2019t stack') \
           or s['body'] != plain(d['effect']) or s['parts'] != 3: out.append('says %r / %r / %r / %r' % (s['name'], s['tier'], s['sub'], s['body'][:40]))
        if s['edge'] != col or s['label'] != col: out.append('colour %s, tier %s' % (s['edge'], col))
        b, t = s['box'], s['term']
        if b[0] < 7.5 or b[2] > s['W'] - 7.5 or b[1] < 0 or b[3] > s['H']: out.append('outside the window %s in %dx%d' % ([round(x) for x in b], s['W'], s['H']))
        if not (b[1] >= t[3] or b[3] <= t[1]): out.append('over its own term')
        if s['cut'] and not (pinned and s['scrolls']): out.append('its words are cut off and cannot be scrolled')
        if s['by'] != 'cs-term-tip' or s['role'] != 'tooltip': out.append('not tied to its term')
        if s['pinned'] != pinned: out.append('pinned' if s['pinned'] else 'not pinned')
        return out

    seen, failed, errors = {}, [], []
    def watch(pg):
        pg.on('requestfailed', lambda r: failed.append(r.url))
        pg.on('response', lambda r: (seen.setdefault(r.frame.url.split('/')[-1], set()).add(r.url.split('/')[-1]) if r.url.endswith(('data/statuses.js', 'js/term-tips.js')) and r.status == 200 else None,
                                     failed.append('%d %s' % (r.status, r.url)) if r.status >= 400 else None))
        pg.on('pageerror', lambda e: errors.append(str(e)))

    # ---- the terms themselves, one closed box, and the terms the reader cannot reach ----
    c = context(1100, 900); pg = c.new_page(); watch(pg); terms, odd, boxes, total, inlines = {}, [], [], 0, 0
    closed, lost, counts = [], [], dict(shut=0, twin=0)
    for name, f in pages:
        pg.goto(S.base + f); L.ready(pg)
        for li in pg.evaluate(LINES, K['lines']):
            want = [q for q in re.findall(r'"([^"]+)"', li['text']) if q in ST]
            have = [t for t in li['terms'] if t[0] == 'status']
            if [t[1] for t in have] != want or any(t[1] != t[2] or t[3] != 'SPAN' or t[4] != '0' or t[5] != '""' for t in have) or any(t[0] != 'status' for t in li['terms']):
                odd.append((f, li['text'][:60], li['terms']))
            inlines += len(have)
        terms[f] = pg.evaluate(LIST); total += len(terms[f])
        box = pg.evaluate("() => { const t = document.querySelectorAll('#cs-term-tip, .cs-term-tip'); return [t.length, t.length ? t[0].hidden : null, t.length ? t[0].parentNode === document.body : null]; }")
        if box != ([1, True, True] if terms[f] else [0, None, None]): boxes.append((f, box))
        # a term inside a closed <details>: Tab never stops on it and nothing can be pressed where it is, until the <details> is opened
        shut = [r['i'] for r in pg.evaluate(REACH) if r['shut']]
        if shut:
            counts['shut'] += len(shut); stops = set()
            for _ in range(400):
                pg.keyboard.press('Tab')
                i = pg.evaluate("() => [...document.querySelectorAll('%s')].indexOf(document.activeElement)" % TERM)
                if i >= 0: stops.add(i)
                if pg.evaluate("() => document.activeElement === document.body"): break
            hit = pg.evaluate("is => is.filter(i => { const e = document.querySelectorAll('%s')[i], r = e.getClientRects()[0]; if (!r) return false; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)); })" % TERM, shut)
            was = pg.evaluate("() => { const t = document.getElementById('cs-term-tip'); return !!t && !t.hidden; }")
            pg.evaluate("() => { document.activeElement.blur(); window.scrollTo(0, 0); }")
            opened = pg.evaluate(OPEN); still = [r['i'] for r in pg.evaluate(REACH) if r['shut']]
            if stops & set(shut) or hit or was or not opened or still: closed.append((f, 'Tab stopped on %s' % sorted(stops & set(shut)), 'pressable %s' % hit, 'a box open' if was else '', 'opened %d' % opened, 'still shut %s' % still))
    R.check(not odd and total > 0 and inlines == total, 'Terms: on %d %s every quoted status %s is a term inside its quote marks (%d terms of %d statuses), and nothing else is' % (N, PAGES, K['where'], total, len({n for v in terms.values() for n in v})), odd[:4] or [inlines, total])
    R.check(not boxes, 'Terms: one box per page, closed when the page opens; a page with no status has none (%d have terms)' % sum(1 for v in terms.values() if v), boxes[:4])
    R.check(not closed, 'Reach: a term inside a closed <details> cannot be tabbed to or pressed, and opens no box, until a press on its <summary> opens it (%d such terms)' % counts['shut'], closed[:4])
    c.close()
    having = [(name, f) for name, f in pages if terms[f]]
    # at every width: each term is reachable, or hidden with a twin that is (the same status in the same sentence)
    for w, h in ((2000, 1100), (1100, 900), (390, 844), (320, 568)):
        c = context(w, h, has_touch=w < 600); pg = c.new_page(); twins = 0
        for name, f in having:
            arrive(pg, f)
            for r in pg.evaluate(REACH):
                if r['seen']: continue
                if r['twin'] < 0: lost.append((w, f, r['name'], r['i']))
                else: twins += 1
        counts['twin'] = max(counts['twin'], twins); c.close()
    R.check(not lost, 'Reach: at 2000, 1100, 390 and 320px every term can be reached once its <details> is open, or is a hidden copy whose twin (the same status in the same sentence) can (%d hidden copies at most)' % counts['twin'], lost[:6])

    # ---- hover, 2000px ----
    c = context(2000, 1100); pg = c.new_page(); watch(pg); bad, stay, n = [], [], 0
    for name, f in having:
        for i in arrive(pg, f):
            st = terms[f][i]
            x, y = pg.evaluate(CENTRE, i); pg.mouse.move(x, y); pg.wait_for_timeout(30); n += 1
            w = wrong(pg.evaluate(SNAP, i), st, False)
            if w: bad.append((f, st, w))
            pg.mouse.move(3, 300); pg.wait_for_timeout(30)
            if pg.evaluate(SNAP, i)['open']: stay.append((f, st))
    R.check(not bad and n > 0, '2000px, mouse: all %d terms the reader can reach open their box on hover: the name, tier, kind, stacking and effect of data/statuses.js, in the tier\u2019s colour, inside the window, clear of the term' % n, bad[:4])
    R.check(not stay, '2000px, mouse: moving away closes it', stay[:4])
    c.close()

    # ---- keyboard, 1100px ----
    c = context(1100, 900); pg = c.new_page(); watch(pg); bad, miss, esc, moved, n = [], [], [], [], 0
    for name, f in having:
        reach = arrive(pg, f); got = []
        if not reach: continue
        for _ in range(400):
            if len(got) == len(reach): break
            pg.keyboard.press('Tab')
            i = pg.evaluate("() => [...document.querySelectorAll('%s')].indexOf(document.activeElement)" % TERM)
            if i < 0: continue
            got.append(i); n += 1
            w = wrong(pg.evaluate(SNAP, i), terms[f][i], False)
            if w: bad.append((f, terms[f][i], w))
            vis = pg.evaluate("() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1; }")
            pg.keyboard.press('Escape'); s = pg.evaluate(SNAP, i)
            if s['open'] or not s['focus'] or not vis: esc.append((f, terms[f][i], s['open'], s['focus'], vis))
        if got != reach: miss.append((f, got, reach)); continue
        # the last term again, its box open, then Tab on
        last = reach[-1]
        pg.evaluate("i => { const e = document.querySelectorAll('%s')[i]; e.blur(); e.focus(); }" % TERM, last); was = pg.evaluate(SNAP, last)['open']
        pg.keyboard.press('Tab')
        if not was or pg.evaluate(SNAP, last)['open']: moved.append((f, was))
    R.check(not miss and not bad and n > 0, '1100px, keyboard: Tab reaches all %d terms the reader can reach, in order, each with a visible focus, and each opens the same box, inside the window' % n, (miss + bad)[:4])
    R.check(not esc, '1100px, keyboard: Esc closes the box and focus stays on the term', esc[:4])
    R.check(not moved, '1100px, keyboard: focus opens the box again, and Tab on from the last term closes it', moved[:4])
    c.close()

    # ---- tap, 390 and 320px ----
    for w, h in ((390, 844), (320, 568)):
        c = context(w, h, has_touch=True); pg = c.new_page(); watch(pg); bad, second, else_, back, small, n = [], [], [], [], [], 0
        for name, f in having:
            reach = arrive(pg, f)
            if not reach: continue
            for p in pg.evaluate(PRESS):
                if p and (min(p['w'], p['h']) < 39.5 or not p['hit']): small.append((f, p['name'], round(p['w']), round(p['h']), p['hit']))
            for i in reach:
                st = terms[f][i]
                x, y = pg.evaluate(CENTRE, i); pg.touchscreen.tap(x, y); pg.wait_for_timeout(40); n += 1
                s = pg.evaluate(SNAP, i); wr = wrong(s, st, True)
                if not wr and not s['front']: wr = ['something is in front of the box']
                if wr: bad.append((f, st, wr))
                if pg.url != S.base + f: back.append((f, st, pg.url))
                x, y = pg.evaluate(CENTRE, i); pg.touchscreen.tap(x, y); pg.wait_for_timeout(40)
                if pg.evaluate(SNAP, i)['open']: second.append((f, st))
            # a tap on a heading (no term, no link) closes a pinned box
            x, y = pg.evaluate(CENTRE, reach[0]); pg.touchscreen.tap(x, y); pg.wait_for_timeout(40); was = pg.evaluate(SNAP, reach[0])['open']
            hx, hy = pg.evaluate("s => { const e = document.querySelector(s); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return [r.left + 20, r.top + r.height / 2]; }", K['away'])
            pg.touchscreen.tap(hx, hy); pg.wait_for_timeout(40)
            if not was or pg.evaluate(SNAP, reach[0])['open'] or pg.url != S.base + f: else_.append(f)
        R.check(not bad and not back and n > 0, '%dpx, touch: a tap on each of %d terms the reader can reach pins its box open: the right words, inside the window, in front of everything, and the page stays' % (w, n), (bad + back)[:4])
        R.check(not second, '%dpx, touch: a second tap closes it' % w, second[:4])
        R.check(not else_, '%dpx, touch: a tap elsewhere closes it' % w, else_[:4])
        R.check(not small, '%dpx, touch: every term\u2019s press area is 40px or more, and a press on its middle lands on it' % w, small[:6])
        c.close()

    # ---- link pages: the term lies in front of the Champion's link that covers its row ----
    if K['row']:
        c = context(2000, 1100); pg = c.new_page(); watch(pg); stuck, gone, n = [], [], 0
        for name, f in having:
            for i in arrive(pg, f):
                x, y = pg.evaluate(CENTRE, i); n += 1
                top = pg.evaluate("([x, y, i]) => document.elementFromPoint(x, y) === document.querySelectorAll('%s')[i]" % TERM, [x, y, i])
                pg.mouse.click(x, y); pg.wait_for_timeout(120)
                if not top or pg.url != S.base + f: stuck.append((f, terms[f][i], top, pg.url)); pg.goto(S.base + f); L.ready(pg); continue
                # the same row, clear of the term and of its line: the Champion's face
                to = pg.evaluate("([s, i]) => { const row = document.querySelectorAll('%s')[i].closest(s), a = row.querySelector('a.who'), r = row.querySelector('.face').getBoundingClientRect(); return [a.href, r.left + r.width / 2, r.top + r.height / 2]; }" % TERM, [K['row'], i])
                pg.mouse.move(3, 300); pg.mouse.click(to[1], to[2]); pg.wait_for_url(to[0], timeout=8000)
                if pg.url != to[0]: gone.append((f, terms[f][i], pg.url))
                pg.goto(S.base + f); L.ready(pg); pg.evaluate(OPEN)
        R.check(not stuck and n > 0, '2000px, mouse: each of %d terms lies in front of the link that covers its row, and a press on it keeps the page' % n, stuck[:4])
        R.check(not gone, '2000px, mouse: a press on the same row beside the term still opens the Champion', gone[:4])
        c.close()

    # ---- contrast with a box open: by the mouse at 2000px, pinned by a tap at 390px ----
    for w, h in ((2000, 1100), (390, 844)):
        c = context(w, h, has_touch=w < 600); pg = c.new_page(); watch(pg)
        for name, f in having:
            reach = arrive(pg, f, 900)
            pg.add_style_tag(content=HIDE_PLAYER + ' .cs-term-tip { pointer-events: auto !important }')     # so the measuring can tell the box covers what is under it
            for i in reach:
                st = terms[f][i]
                x, y = pg.evaluate(CENTRE, i)
                if w < 600: pg.touchscreen.tap(x, y)
                else: pg.mouse.move(x, y)
                pg.wait_for_timeout(80)
                if not pg.evaluate(SNAP, i)['open']: R.check(False, '%s, %dpx: the box of "%s" did not open for the contrast pass' % (name, w, st)); continue
                inbox = pg.evaluate("() => (%s)().filter(x => x.where === 'cs-term-tip').length" % A.TEXTS)
                if inbox < 4: R.check(False, '%s, %dpx, "%s": the box’s own words were not measured' % (name, w, st), inbox); continue
                contrast_open(pg, R, '%s, %dpx, "%s" (term %d) with its box open' % (name, w, st, i + 1))
                if w < 600: pg.touchscreen.tap(x, y)                                                     # the second tap closes it
                else: pg.mouse.move(3, 300)
        c.close()

    # ---- without JavaScript ----
    on, off = context(1100, 900), context(1100, 900, java_script_enabled=False); x, y = on.new_page(), off.new_page(); watch(x); words, marks, press, box = [], [], [], []
    for name, f in having:
        x.goto(S.base + f); y.goto(S.base + f)
        y.evaluate("() => document.querySelectorAll('details').forEach(d => { d.open = true; })")      # without JavaScript the reader opens it too
        first = next(r['i'] for r in y.evaluate(REACH) if r['seen'])
        get = "() => document.querySelector('%s').textContent.replace(/\\s+/g, ' ').trim()" % K['root']
        if x.evaluate(get) != y.evaluate(get) or y.evaluate(LIST) != terms[f]: words.append(f)
        cols = y.evaluate("() => [...document.querySelectorAll('%s')].map(e => { const s = getComputedStyle(e); return [e.getAttribute('data-name'), s.textDecorationColor, s.textDecorationLine, s.textDecorationStyle]; })" % TERM)
        marks += [(f, c0) for c0 in cols if c0[1] != rgb(TIERS[ST[c0[0]]['tier']]) or c0[2] != 'underline' or c0[3] != 'dotted']
        if y.query_selector('#cs-term-tip, .cs-term-tip'): box.append(f)
        y.evaluate(CENTRE, first); y.locator(TERM).nth(first).click(); y.locator(TERM).nth(first).focus()
        if y.url != S.base + f or y.query_selector('#cs-term-tip') or y.evaluate(get) != x.evaluate(get): press.append(f)
    R.check(not words, 'No JavaScript: the same words and the same terms on %d %s' % (len(having), PAGES), words)
    R.check(not marks, 'No JavaScript: every status name carries its tier\u2019s colour (the dotted underline)', marks[:4])
    R.check(not box and not press, 'No JavaScript: there is no box, and a press or focus on a term changes nothing', (box + press)[:4])
    on.close(); off.close()

    # ---- files ----
    lack = [f for name, f in pages if seen.get(f.split('/')[-1], set()) != {'statuses.js', 'term-tips.js'}]
    R.check(not lack, 'Files: data/statuses.js and js/term-tips.js load on all %d %s' % (N, PAGES), lack[:6])
    R.check(not failed and not errors, 'Files: no failed request and no page error on any page in this group', (failed + errors)[:6])
