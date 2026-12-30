"""
card_marks.py - the universe mark and the badge on phone cards (2026-12-25)
Used by test_summons.py and test_items.py (their index `layout` group) and by tools/roster/cardmarks.py for champions.html.
Record: Project doc claude/phone-cards-plan.md.

The rule (css/champions-roster.css, "Phone cards: the universe mark and the badge"): on a card the mark (top left) and the
badge (top right) are never closer than 4px, whatever the badge says. A page gets there in three steps as the window narrows:
the roomy phone card, a tight one, then two cards a row. Where the steps fall is a width written in the CSS, worked out for
the page's longest label, so this measures it instead of trusting it:

  at every width from 320 to 430px, then every 10px up to 999px, on the page in a phone-sized window
    every card as it is      the room between its mark and its badge is 4px or more, and both are inside the card
    every label it could be  each card's badge is given each label the page can show (every role, or every item type),
                             so a label no card has today is measured too, and a new, longer one fails here first
    the badge's type         10px or more
    cards a row              three, or two; and where the page goes from three to two, which the caller checks

run(R, pg, base, page, labels, noun, two_under) adds the checks to R. `two_under`: the page shows two cards a row in a window
narrower than this, three from it up to 999px.

A page whose cards have no badge (battlefields.html, 2026-12-29) passes no labels: the rule holds by itself there, so what is
asked is that no card has a badge, that every mark is inside its card and above the name, and the cards a row.
"""
MIN_ROOM = 4
WIDTHS = list(range(320, 431)) + list(range(440, 1000, 10)) + [999]
MEASURE = """labels => { const cells = [...document.querySelectorAll('.card-grid .champion-card')].filter(c => c.getClientRects().length);
  const cols = new Set(cells.map(c => Math.round(c.getBoundingClientRect().left))).size;
  const room = () => { let min = 1e9, who = ''; for (const c of cells) { const b = c.querySelector('.role-badge'), u = c.querySelector('.card-uni'); if (!b || !u) continue;
      const br = b.getBoundingClientRect(), ur = u.getBoundingClientRect(), k = c.getBoundingClientRect();
      let g = br.left - ur.right; if (br.right > k.right + 0.5 || ur.left < k.left - 0.5 || br.left < k.left) g = -999;
      if (g < min) { min = g; who = b.textContent.trim(); } } return [Math.round(min * 10) / 10, who]; };
  const out = { cols, n: cells.length, marks: cells.filter(c => c.querySelector('.card-uni') && c.querySelector('.role-badge')).length, shown: room(), worst: [1e9, ''] };
  out.unis = cells.filter(c => c.querySelector('.card-uni')).length; out.badges = cells.filter(c => c.querySelector('.role-badge')).length;
  out.loose = cells.filter(c => { const u = c.querySelector('.card-uni'), n = c.querySelector('.champion-name'); if (!u) return true; const ur = u.getBoundingClientRect(), k = c.getBoundingClientRect(), nr = n.getBoundingClientRect();
    return ur.left < k.left - 0.5 || ur.right > k.right + 0.5 || ur.top < k.top - 0.5 || ur.bottom > nr.top + 0.5 || ur.width < 12; }).map(c => c.textContent.trim().slice(0, 24));
  const bs = cells.map(c => c.querySelector('.role-badge')).filter(Boolean), keep = bs.map(b => b.textContent);
  for (const l of labels) { bs.forEach(b => { b.textContent = l; }); const r = room(); if (r[0] < out.worst[0]) out.worst = [r[0], l]; }
  bs.forEach((b, i) => { b.textContent = keep[i]; });
  out.fs = bs.length ? Math.min(...bs.map(b => parseFloat(getComputedStyle(b).fontSize))) : 0; out.over = document.documentElement.scrollWidth - innerWidth; return out; }"""


def run(R, pg, base, page, labels, noun, two_under):
    """pg: a page of a touch context. labels: every text the page's badge can show. noun: 'role' or 'type'."""
    pg.set_viewport_size({'width': 999, 'height': 800}); pg.goto(base + page)
    pg.wait_for_function("() => document.querySelectorAll('.card-grid .champion-card').length > 0 && document.fonts.status === 'loaded'", timeout=20000); pg.wait_for_timeout(300)
    close, could, small, cols, wide, got = [], [], [], [], [], {}
    if not labels:      # a page with no badge on its cards
        loose = []
        for w in WIDTHS:
            pg.set_viewport_size({'width': w, 'height': 800}); pg.wait_for_timeout(50)
            m = pg.evaluate(MEASURE, []); got[w] = m
            if m['loose'] or m['badges'] or m['unis'] != m['n'] or not m['n']: loose.append((w, m['loose'][:3], m['badges'], m['unis'], m['n']))
            if m['cols'] != (2 if w < two_under else 3): cols.append((w, m['cols']))
            if m['over'] > 0: wide.append((w, m['over']))
        R.check(not loose, '%s, %d widths from 320 to 999px: no card has a badge, so the phone card rule holds by itself; on every card the universe mark is inside the card and above the name (%d cards)' % (page, len(WIDTHS), got[999]['n']), loose[:6])
        R.check(not cols and not wide, '%s: three cards a row from %dpx up to 999px, two under it, and nothing wider than the window' % (page, two_under), (cols[:6], wide[:6]))
        return got
    for w in WIDTHS:
        pg.set_viewport_size({'width': w, 'height': 800}); pg.wait_for_timeout(50)
        m = pg.evaluate(MEASURE, labels); got[w] = m
        if not m['marks']: close.append((w, 'no card with a mark and a badge'))
        elif m['shown'][0] < MIN_ROOM - 0.05: close.append((w, m['shown']))
        if m['worst'][0] < MIN_ROOM - 0.05: could.append((w, m['worst']))
        if m['fs'] < 10: small.append((w, m['fs']))
        if m['cols'] != (2 if w < two_under else 3): cols.append((w, m['cols']))
        if m['over'] > 0: wide.append((w, m['over']))
    tight = min((m['worst'][0], w, m['worst'][1]) for w, m in got.items())
    R.check(not close, '%s, %d widths from 320 to 999px: on every card the universe mark and the badge are %dpx or more apart, and inside the card (%d cards have both)' % (page, len(WIDTHS), MIN_ROOM, got[999]['marks']), close[:6])
    R.check(not could, '%s: the same for every %s the badge can show, %d of them, on every card (least room %.1fpx, "%s" at %dpx)' % (page, noun, len(labels), tight[0], tight[2], tight[1]), could[:6])
    R.check(not small, '%s: the badge\u2019s type is 10px or more at every width' % page, small[:6])
    R.check(not cols and not wide, '%s: three cards a row from %dpx up to 999px, two under it, and nothing wider than the window' % (page, two_under), (cols[:6], wide[:6]))
    return got
