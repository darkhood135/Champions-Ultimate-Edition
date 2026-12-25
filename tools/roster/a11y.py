"""Phase 2 (layout): the accessibility checklist (Project doc, "Accessibility checklist").

- Contrast 4.5:1 or better (3:1 for large text), measured against what is really behind the text:
  the page is screenshotted with all text made transparent, and each piece of text is compared
  with the worst pixel under it (the lightest for light text). Text shadows are ignored, so this
  is stricter than what a reader sees. Run on: 2000px top and scrolled, filters in use (a universe
  among them), Finished only off, the 1100px page and drawer and the 390px sheet and page.
- No text under 10px (screen-reader-only text excepted).
- Targets: 28px or more on desktop; on phones 40px or more (pills 36px, as the doc sets),
  counting a ::after hit area where there is one.
- States announced: every toggle has aria-pressed or aria-expanded; every control has a name.
- Visible focus: every tab stop on the way through the page shows an outline (or ring).

    python a11y.py [--root SITE]
"""
import io
from PIL import Image
from playwright.sync_api import sync_playwright
import phase1_common as C

TEXTS = """() => {
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!t.textContent.trim()) continue;
    const e = t.parentElement;
    if (!e || e.closest('.sr-only, script, style, noscript, [hidden], [aria-hidden="true"] svg')) continue;
    // text inside a closed <details> is not shown, but Chrome still gives it a place on the page: only the <summary> counts
    if ((function shut(d) { return !!d && (!Array.from(d.children).some(c => c.tagName === 'SUMMARY' && c.contains(e)) || shut(d.parentElement.closest('details:not([open])'))); })(e.closest('details:not([open])'))) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const range = document.createRange(); range.selectNodeContents(t);
    const rects = Array.from(range.getClientRects()).filter(r => r.width > 1 && r.height > 1);
    if (!rects.length) continue;
    let op = 1; for (let n = e; n; n = n.parentElement) op *= parseFloat(getComputedStyle(n).opacity);
    if (op === 0) continue;
    // the element is clipped by an overflow:hidden ancestor (screen-reader-only text)?
    const clipped = cs.clip && cs.clip !== 'auto' && cs.clip !== 'rect(auto, auto, auto, auto)';
    if (clipped) continue;
    // Clip to the nearest scrolling box (the rail), inside its border: text half scrolled out of
    // the rail is cut off there, and the rail's own border is not what's behind it.
    let clip = null;
    for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) {
      const o = getComputedStyle(n).overflowY;
      if (o === 'auto' || o === 'scroll' || o === 'hidden') {
        const b = n.getBoundingClientRect(), st = getComputedStyle(n);
        clip = { top: b.top + parseFloat(st.borderTopWidth) + 1, bottom: b.bottom - parseFloat(st.borderBottomWidth) - 1,
                 left: b.left + parseFloat(st.borderLeftWidth) + 1, right: b.right - parseFloat(st.borderRightWidth) - 1 };
        if (n.classList.contains('filter-rail')) break;
        if (n.classList.contains('champion-card')) { clip = null; break; }
      }
    }
    // lines cut off by the element's own overflow (a line clamp, Phase 3's spotlight tagline) can't be read
    const own = (cs.overflowY === 'hidden') ? e.getBoundingClientRect() : null;
    rects.forEach(r0 => {
      if (own && (r0.top >= own.bottom - 1 || r0.bottom <= own.top + 1)) return;
      let r = { left: r0.left, top: r0.top, right: r0.right, bottom: r0.bottom };
      if (clip) r = { left: Math.max(r.left, clip.left), top: Math.max(r.top, clip.top), right: Math.min(r.right, clip.right), bottom: Math.min(r.bottom, clip.bottom) };
      r.width = r.right - r.left; r.height = r.bottom - r.top;
      if (r.width < 3 || r.height < r0.height * 0.6) return;            // mostly cut off
      if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return;
      // Skip text that something else covers (a card scrolled under the sticky toolbar):
      // it isn't readable there, and the cover is measured on its own.
      const hit = document.elementFromPoint(Math.min(innerWidth - 1, r.left + r.width / 2), Math.min(innerHeight - 1, r.top + r.height / 2));
      if (!hit || !(hit === e || e.contains(hit) || hit.contains(e))) return;
      const key = Math.round(r.left) + ',' + Math.round(r.top);
      if (seen.has(key)) return; seen.add(key);
      out.push({ text: t.textContent.trim().slice(0, 30), color: cs.color, op: op, size: parseFloat(cs.fontSize),
        weight: parseInt(cs.fontWeight, 10), x: Math.max(0, r.left), y: Math.max(0, r.top),
        w: Math.min(r.right, innerWidth) - Math.max(0, r.left), h: Math.min(r.bottom, innerHeight) - Math.max(0, r.top),
        where: (e.closest('[id]') || {}).id || '', cls: e.className && e.className.baseVal === undefined ? e.className : '' });
    });
  }
  return out;
}"""
HIDE = """() => { const s = document.createElement('style'); s.id = '__hide';
  // text-decoration-color: an underline in a colour of its own (a status term's dotted one) is part of the text, not what is behind it
  s.textContent = '*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; caret-color: transparent !important; text-decoration-color: transparent !important; } ::placeholder { color: transparent !important; }';
  document.head.appendChild(s); }"""
SHOW = "() => document.getElementById('__hide').remove()"


def parse(c):
    """rgb(a) or color(srgb r g b / a) (what color-mix() computes to) -> 0-255 channels + alpha."""
    inner = c[c.index('(') + 1:-1].strip()
    if c.startswith('color('):
        parts = inner.replace('/', ' / ').split()
        assert parts[0] == 'srgb', c
        r, g, b_ = [float(x) * 255 for x in parts[1:4]]
        a = float(parts[5]) if len(parts) > 5 else 1.0
        return r, g, b_, a
    v = inner.replace('/', ',').replace(' ', ',').split(',')
    v = [x for x in v if x]
    r, g, b_ = [float(x) for x in v[:3]]
    a = float(v[3]) if len(v) > 3 else 1.0
    return r, g, b_, a


def lum(r, g, b):
    def ch(x):
        x /= 255.0
        return x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def ratio(l1, l2):
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def contrast_pass(pg, R, label, dpr=1):
    texts = pg.evaluate(TEXTS)
    pg.evaluate(HIDE); pg.wait_for_timeout(60)
    img = Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
    pg.evaluate(SHOW)
    fails, worst = [], (99, None)
    for t in texts:
        box = (int(t['x'] * dpr), int(t['y'] * dpr), int((t['x'] + t['w']) * dpr), int((t['y'] + t['h']) * dpr))
        if box[2] - box[0] < 2 or box[3] - box[1] < 2: continue
        px = [tuple(q) for q in __import__('numpy').asarray(img.crop(box)).reshape(-1, 3).tolist()]
        ls = sorted(lum(*p) for p in px)
        lo, hi = ls[0], ls[-1]
        r, g, b, a = parse(t['color']); a *= t['op']
        mid = ls[len(ls) // 2]
        light_text = lum(r, g, b) > mid
        bg = hi if light_text else lo
        # alpha: blend the text colour over the worst background pixel
        bp = max(px, key=lambda p: lum(*p)) if light_text else min(px, key=lambda p: lum(*p))
        eff = [a * c + (1 - a) * d for c, d in zip((r, g, b), bp)]
        cr = ratio(lum(*eff), bg)
        large = t['size'] >= 24 or (t['size'] >= 18.66 and t['weight'] >= 700)
        need = 3.0 if large else 4.5
        if cr < worst[0]: worst = (cr, t['text'])
        if cr < need: fails.append('%r %.2f:1 (needs %.1f) in #%s' % (t['text'], cr, need, t['where']))
    R.check(not fails, '%s: contrast on every piece of text (%d measured; lowest %.2f:1, %r)' % (label, len(texts), worst[0], worst[1]), fails[:8])
    small = sorted({(t['text'], t['size']) for t in texts if t['size'] < 10})
    R.check(not small, '%s: no text under 10px' % label, small[:8])


TARGETS = """phone => {
  const els = Array.from(document.querySelectorAll('a[href], button, input, [tabindex]:not([tabindex="-1"])'))
    .filter(e => !e.closest('[hidden]') && !e.inert && !e.closest('[inert]') && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  const out = [];
  els.forEach(e => {
    const r = e.getBoundingClientRect(); let w = r.width, h = r.height;
    const af = getComputedStyle(e, '::after');
    if (af.content !== 'none' && af.position === 'absolute') {
      const n = v => parseFloat(v) || 0;
      w = Math.max(w, r.width - n(af.left) - n(af.right)); h = Math.max(h, r.height - n(af.top) - n(af.bottom));
    }
    const pillish = e.classList.contains('filter-pill');
    const need = phone ? (pillish ? 36 : 40) : 28;
    if (e.classList.contains('skip-link')) return;            // off-screen until focused
    if (Math.min(w, h) < need - 0.5) out.push((e.id ? '#' + e.id : e.className || e.tagName) + ' ' + Math.round(w) + 'x' + Math.round(h) + ' (needs ' + need + ')');
  });
  return { n: els.length, bad: out };
}"""

STATES = """() => {
  const bad = [];
  const need = (sel, attr) => document.querySelectorAll(sel).forEach(e => { if (!e.hasAttribute(attr)) bad.push(sel + ' without ' + attr); });
  need('#finished-toggle, .filter-pill', 'aria-pressed');
  need('#filter-toggle, .fold-head', 'aria-expanded');
  const unnamed = [];
  document.querySelectorAll('a[href], button, input').forEach(e => {
    const n = (e.getAttribute('aria-label') || e.textContent || '').trim() || (e.labels && e.labels.length && e.labels[0].textContent.trim());
    if (!n) unnamed.push(e.id || e.className);
  });
  const plays = Array.from(document.querySelectorAll('.uni-play')).map(b => [b.parentElement.querySelector('.pill-label').textContent, b.getAttribute('aria-label')]);
  return { bad, unnamed, plays: plays.filter(p => p[1] !== 'Play ' + p[0] + ' theme'), n: plays.length,
           toggles: document.querySelectorAll('#finished-toggle, .filter-pill, #filter-toggle, .fold-head').length };
}"""

FOCUS_VISIBLE = """() => { const a = document.activeElement; const cs = getComputedStyle(a);
  const outline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2;
  const ring = cs.boxShadow && cs.boxShadow !== 'none';
  return { ok: outline || ring, what: (a.id || a.className || a.tagName) + '' }; }"""


def main():
    a = C.args()
    R = C.Report('a11y')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()

        def page(w, h=900, q='', dpr=1):
            phone = w < 1000
            ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=phone, has_touch=phone, device_scale_factor=dpr)
            pg = ctx.new_page(); pg.goto(S.base + 'champions.html' + q); C.settled(pg); pg.wait_for_timeout(700)
            return ctx, pg

        # ---- contrast and text size
        ctx, pg = page(2000, 1100)
        contrast_pass(pg, R, '2000px top')
        pg.evaluate('window.scrollTo(0, 1250)'); pg.wait_for_timeout(500)
        contrast_pass(pg, R, '2000px scrolled to the end of the page')
        C.pill(pg, 'role', 'Defender'); C.pill(pg, 'tag', 'Counter'); C.pill(pg, 'uni', 'dc'); C.pill(pg, 'uni', 'marvel'); pg.wait_for_timeout(300)
        pg.evaluate('window.scrollTo(0, 0)'); pg.wait_for_timeout(300)
        contrast_pass(pg, R, '2000px filters in use (dimmed pills, pressed universes, chips, counts)')
        ctx.close()
        ctx, pg = page(2000, 1100, '?fin=0')
        pg.evaluate("""() => { const s = document.querySelector('div.champion-card'); window.scrollTo(0, s.getBoundingClientRect().top + scrollY - 240); }""")
        pg.wait_for_timeout(600)
        contrast_pass(pg, R, '2000px Finished only off (placeholders, all 22 universes in the rail)')
        ctx.close()
        ctx, pg = page(1100, 900)
        pg.evaluate('window.scrollTo(0, 600)'); pg.wait_for_timeout(500)
        contrast_pass(pg, R, '1100px scrolled (universe marks on the cards)')
        pg.evaluate('window.scrollTo(0, 0)'); pg.wait_for_timeout(200)
        C.open_filters(pg); pg.click('.fold-head[aria-controls="fold-tag-mitigation"]'); pg.wait_for_timeout(300)
        contrast_pass(pg, R, '1100px drawer')
        pg.evaluate("() => { const s = document.getElementById('search'); }")
        C.close_filters(pg)
        pg.fill('#search', 'xyzzy'); pg.wait_for_timeout(300)
        contrast_pass(pg, R, '1100px no results')
        ctx.close()
        ctx, pg = page(390, 844, '', 2)
        contrast_pass(pg, R, '390px top', 2)
        pg.evaluate('window.scrollTo(0, 1400)'); pg.wait_for_timeout(400)
        contrast_pass(pg, R, '390px scrolled', 2)
        pg.evaluate('window.scrollTo(0, 0)')
        C.open_filters(pg); pg.wait_for_timeout(300)
        contrast_pass(pg, R, '390px filter sheet', 2)
        ctx.close()

        # ---- targets
        for w, q, label in ((2000, '', '2000px'), (2000, '?fin=0', '2000px Finished only off'), (1100, '', '1100px'), (390, '', '390px'), (390, '?fin=0', '390px Finished only off')):
            ctx, pg = page(w, 900, q)
            t = pg.evaluate(TARGETS, w < 1000)
            R.check(not t['bad'], '%s: every target big enough (%d checked; %s)' % (label, t['n'], 'phones 40px, pills 36px' if w < 1000 else '28px'), t['bad'][:8])
            if w < 1500:
                C.open_filters(pg); pg.evaluate("() => document.querySelectorAll('.fold-head[aria-expanded=\"false\"]').forEach(h => h.click())"); pg.wait_for_timeout(300)
                t = pg.evaluate(TARGETS, w < 1000)
                R.check(not t['bad'], '%s: every target in the open %s big enough (%d checked, all categories open)' % (label, 'sheet' if w < 1000 else 'drawer', t['n']), t['bad'][:8])
            ctx.close()

        # ---- states and names
        ctx, pg = page(1100, 900, '?fin=0')
        s = pg.evaluate(STATES)
        R.check(not s['bad'] and s['toggles'] > 150, 'every toggle says its state (aria-pressed / aria-expanded; %d of them)' % s['toggles'], s['bad'][:6])
        R.check(not s['unnamed'], 'every link, button and input has a name', s['unnamed'][:6])
        R.check(s['n'] == 9 and not s['plays'], 'every universe theme button is named for its universe: "Play DC theme" (%d)' % s['n'], s['plays'][:4])
        ctx.close()

        # ---- visible focus on every tab stop (through the rail at 2000, the toolbar and the first cards)
        for w in (2000, 1100, 390):
            ctx, pg = page(w, 900)
            bad = []
            for i in range(60):
                pg.keyboard.press('Tab')
                f = pg.evaluate(FOCUS_VISIBLE)
                if f['what'] == 'BODY' and i > 5: break          # past the last control: Tab goes to the browser
                if not f['ok']: bad.append(f['what'])
            R.check(not bad, '%dpx: every tab stop shows focus (60 Tabs)' % w, sorted(set(bad))[:6])
            ctx.close()
        R.note('Hover-only content: none in Phase 2.')
        b.close()
    return R.save(a.out)


if __name__ == '__main__':
    raise SystemExit(main())
