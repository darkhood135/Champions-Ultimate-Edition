"""
sheet_tips.py - the `tips` group of test_items.py and test_summons.py (2026-12-24, sheet tooltips)
Plan: Project doc claude/sheet-tooltips-plan.md.

Not run by itself:  python test_items.py --only tips     python test_summons.py --only tips

A status named in quotes on an item or summon sheet is a term (tools/site/sync_summons.py, effect()); js/term-tips.js
opens its box from data/statuses.js. On every sheet, for every status term:

  the terms   every quoted name on an effect line that is a status is a term, and nothing else is; one box per page,
              closed when the page opens; a sheet with no status has no box
  hover       2000px: the mouse over it opens the box with the status's name, tier, kind, stacking and effect as
              data/statuses.js has them, in the tier's colour, inside the window and clear of the term; moving away closes it
  keyboard    1100px: Tab reaches every term and opens the same box; Esc closes it and focus stays; Tab on moves the box
  tap         390 and 320px (touch): a tap pins the box open, inside the window and in front of everything (a box with no
              room over or under its term is shorter, and its words scroll); a second tap closes it; a tap elsewhere closes it; each term's press area is 40px or more and is hit at its own middle
  contrast    with each box open (by the mouse at 2000px, pinned by a tap at 390px), every piece of text in the window
              against the real pixels (roster a11y.py's method): the term on its highlight, the box's own words (lines the
              box lies partly across are left out: they are covered)
  nojs        the same words, the name marked in its tier's colour, no box, and a press does nothing
  files       data/statuses.js and js/term-tips.js load on every sheet; no failed request, no page error
"""
import json, re, subprocess
from pathlib import Path
import a11y as A
import test_link_pages as L

HIDE_PLAYER = '.axm-pill, .axa-credit { visibility: hidden }'
TERM = '.cs-term--status'
LIST = "() => [...document.querySelectorAll('%s')].map(e => e.getAttribute('data-name'))" % TERM
# every effect line: the quoted names in its words, and the terms it holds
LINES = """() => [...document.querySelectorAll('.cs-ab-effects li')].map(li => ({ text: li.textContent,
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
CENTRE = """i => { const el = document.querySelectorAll('%s')[i]; el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
  const r = el.getClientRects()[0]; return [r.left + r.width / 2, r.top + r.height / 2]; }""" % TERM
PRESS = """() => [...document.querySelectorAll('%s')].map(e => { e.scrollIntoView({ block: 'center', behavior: 'instant' });
  const r = e.getClientRects()[0], af = getComputedStyle(e, '::after'), n = v => parseFloat(v) || 0, on = af.content !== 'none' && af.position === 'absolute';
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { name: e.getAttribute('data-name'), w: on ? r.width - n(af.left) - n(af.right) : r.width, h: on ? r.height - n(af.top) - n(af.bottom) : r.height, hit: hit === e }; })""" % TERM


# a11y.py's list of the text in the window, without the lines an open box lies partly across: they are covered, as under
# any tooltip, and the box's bright top edge would be taken for their background. The box's own words stay in the list
# A closed <details> ("Read full description") is left out too: its words are not shown, but they still have a place on
# the page, and a11y.py measures them there when that place is inside one of their own ancestors.
UNCOVERED = """() => { const shut = [...document.querySelectorAll('details:not([open]) > :not(summary)')].filter(e => !e.hidden); shut.forEach(e => { e.hidden = true; });
  const all = (%s)(), t = document.getElementById('cs-term-tip'); shut.forEach(e => { e.hidden = false; });
  if (!t || t.hidden) return all; const r = t.getBoundingClientRect();
  return all.filter(x => x.where === 'cs-term-tip' || x.x + x.w <= r.left || x.x >= r.right || x.y + x.h <= r.top || x.y >= r.bottom); }"""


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


def run(R, S, root, context, pages, noun):
    """pages: [(name, href)] in the order of the sheets. noun: 'item' or 'summon'."""
    ST, TIERS = read(root); N = len(pages)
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

    # ---- the terms themselves, and one closed box ----
    c = context(1100, 900); pg = c.new_page(); watch(pg); terms, odd, boxes, total = {}, [], [], 0
    for name, f in pages:
        pg.goto(S.base + f); L.ready(pg)
        for li in pg.evaluate(LINES):
            want = [q for q in re.findall(r'"([^"]+)"', li['text']) if q in ST]
            have = [t for t in li['terms'] if t[0] == 'status']
            if [t[1] for t in have] != want or any(t[1] != t[2] or t[3] != 'SPAN' or t[4] != '0' or t[5] != '""' for t in have) or any(t[0] != 'status' for t in li['terms']):
                odd.append((f, li['text'][:60], li['terms']))
        terms[f] = pg.evaluate(LIST); total += len(terms[f])
        box = pg.evaluate("() => { const t = document.querySelectorAll('#cs-term-tip, .cs-term-tip'); return [t.length, t.length ? t[0].hidden : null, t.length ? t[0].parentNode === document.body : null]; }")
        if box != ([1, True, True] if terms[f] else [0, None, None]): boxes.append((f, box))
    R.check(not odd and total > 0, 'Terms: on %d %s sheets every quoted status on an effect line is a term inside its quote marks (%d terms of %d statuses), and nothing else is' % (N, noun, total, len({n for v in terms.values() for n in v})), odd[:4])
    R.check(not boxes, 'Terms: one box per sheet, closed when the page opens; a sheet with no status has none (%d have terms)' % sum(1 for v in terms.values() if v), boxes[:4])
    c.close()
    having = [(name, f) for name, f in pages if terms[f]]

    # ---- hover, 2000px ----
    c = context(2000, 1100); pg = c.new_page(); watch(pg); bad, stay, n = [], [], 0
    for name, f in having:
        pg.goto(S.base + f); L.ready(pg)
        for i, st in enumerate(terms[f]):
            x, y = pg.evaluate(CENTRE, i); pg.mouse.move(x, y); pg.wait_for_timeout(30); n += 1
            w = wrong(pg.evaluate(SNAP, i), st, False)
            if w: bad.append((f, st, w))
            pg.mouse.move(3, 300); pg.wait_for_timeout(30)
            if pg.evaluate(SNAP, i)['open']: stay.append((f, st))
    R.check(not bad, '2000px, mouse: all %d terms open their box on hover: the name, tier, kind, stacking and effect of data/statuses.js, in the tier\u2019s colour, inside the window, clear of the term' % n, bad[:4])
    R.check(not stay, '2000px, mouse: moving away closes it', stay[:4])
    c.close()

    # ---- keyboard, 1100px ----
    c = context(1100, 900); pg = c.new_page(); watch(pg); bad, miss, esc, moved, n = [], [], [], [], 0
    for name, f in having:
        pg.goto(S.base + f); L.ready(pg); got = []
        for _ in range(400):
            if len(got) == len(terms[f]): break
            pg.keyboard.press('Tab')
            i = pg.evaluate("() => [...document.querySelectorAll('%s')].indexOf(document.activeElement)" % TERM)
            if i < 0: continue
            got.append(i); n += 1
            w = wrong(pg.evaluate(SNAP, i), terms[f][i], False)
            if w: bad.append((f, terms[f][i], w))
            vis = pg.evaluate("() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1; }")
            pg.keyboard.press('Escape'); s = pg.evaluate(SNAP, i)
            if s['open'] or not s['focus'] or not vis: esc.append((f, terms[f][i], s['open'], s['focus'], vis))
        if got != list(range(len(terms[f]))): miss.append((f, got)); continue
        # the last term again, its box open, then Tab on
        last = len(terms[f]) - 1
        pg.evaluate("i => { const e = document.querySelectorAll('%s')[i]; e.blur(); e.focus(); }" % TERM, last); was = pg.evaluate(SNAP, last)['open']
        pg.keyboard.press('Tab')
        if not was or pg.evaluate(SNAP, last)['open']: moved.append((f, was))
    R.check(not miss and not bad, '1100px, keyboard: Tab reaches all %d terms in order, each with a visible focus, and each opens the same box, inside the window' % n, (miss + bad)[:4])
    R.check(not esc, '1100px, keyboard: Esc closes the box and focus stays on the term', esc[:4])
    R.check(not moved, '1100px, keyboard: focus opens the box again, and Tab on from the last term closes it', moved[:4])
    c.close()

    # ---- tap, 390 and 320px ----
    for w, h in ((390, 844), (320, 568)):
        c = context(w, h, has_touch=True); pg = c.new_page(); watch(pg); bad, second, else_, back, small, n = [], [], [], [], [], 0
        for name, f in having:
            pg.goto(S.base + f); L.ready(pg)
            for p in pg.evaluate(PRESS):
                if min(p['w'], p['h']) < 39.5 or not p['hit']: small.append((f, p['name'], round(p['w']), round(p['h']), p['hit']))
            for i, st in enumerate(terms[f]):
                x, y = pg.evaluate(CENTRE, i); pg.touchscreen.tap(x, y); pg.wait_for_timeout(40); n += 1
                s = pg.evaluate(SNAP, i); wr = wrong(s, st, True)
                if not wr and not s['front']: wr = ['something is in front of the box']
                if wr: bad.append((f, st, wr))
                if pg.url != S.base + f: back.append((f, st, pg.url))
                x, y = pg.evaluate(CENTRE, i); pg.touchscreen.tap(x, y); pg.wait_for_timeout(40)
                if pg.evaluate(SNAP, i)['open']: second.append((f, st))
            # a tap on the page's title closes a pinned box
            x, y = pg.evaluate(CENTRE, 0); pg.touchscreen.tap(x, y); pg.wait_for_timeout(40); was = pg.evaluate(SNAP, 0)['open']
            hx, hy = pg.evaluate("() => { const e = document.querySelector('.cs-ab-name'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return [r.left + 20, r.top + r.height / 2]; }")
            pg.touchscreen.tap(hx, hy); pg.wait_for_timeout(40)
            if not was or pg.evaluate(SNAP, 0)['open']: else_.append(f)
        R.check(not bad and not back, '%dpx, touch: a tap on each of %d terms pins its box open: the right words, inside the window, in front of everything, and the page stays' % (w, n), (bad + back)[:4])
        R.check(not second, '%dpx, touch: a second tap closes it' % w, second[:4])
        R.check(not else_, '%dpx, touch: a tap elsewhere closes it' % w, else_[:4])
        R.check(not small, '%dpx, touch: every term\u2019s press area is 40px or more, and a press on its middle lands on it' % w, small[:6])
        c.close()

    # ---- contrast with a box open: by the mouse at 2000px, pinned by a tap at 390px ----
    for w, h in ((2000, 1100), (390, 844)):
        c = context(w, h, has_touch=w < 600); pg = c.new_page(); watch(pg)
        for name, f in having:
            pg.goto(S.base + f); L.ready(pg); pg.wait_for_timeout(900)
            pg.add_style_tag(content=HIDE_PLAYER + ' .cs-term-tip { pointer-events: auto !important }')     # so the measuring can tell the box covers what is under it
            for i, st in enumerate(terms[f]):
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
        get = "() => document.querySelector('.cs-root').textContent.replace(/\\s+/g, ' ').trim()"
        if x.evaluate(get) != y.evaluate(get) or y.evaluate(LIST) != terms[f]: words.append(f)
        cols = y.evaluate("() => [...document.querySelectorAll('%s')].map(e => { const s = getComputedStyle(e); return [e.getAttribute('data-name'), s.textDecorationColor, s.textDecorationLine, s.textDecorationStyle]; })" % TERM)
        marks += [(f, c0) for c0 in cols if c0[1] != rgb(TIERS[ST[c0[0]]['tier']]) or c0[2] != 'underline' or c0[3] != 'dotted']
        if y.query_selector('#cs-term-tip, .cs-term-tip'): box.append(f)
        y.evaluate(CENTRE, 0); y.locator(TERM).first.click(); y.locator(TERM).first.focus()
        if y.url != S.base + f or y.query_selector('#cs-term-tip') or y.evaluate(get) != x.evaluate(get): press.append(f)
    R.check(not words, 'No JavaScript: the same words and the same terms on %d sheets' % len(having), words)
    R.check(not marks, 'No JavaScript: every status name carries its tier\u2019s colour (the dotted underline)', marks[:4])
    R.check(not box and not press, 'No JavaScript: there is no box, and a press or focus on a term changes nothing', (box + press)[:4])
    on.close(); off.close()

    # ---- files ----
    lack = [f for name, f in pages if seen.get(f.split('/')[-1], set()) != {'statuses.js', 'term-tips.js'}]
    R.check(not lack, 'Files: data/statuses.js and js/term-tips.js load on all %d sheets' % N, lack[:6])
    R.check(not failed and not errors, 'Files: no failed request and no page error on any sheet in this group', (failed + errors)[:6])
