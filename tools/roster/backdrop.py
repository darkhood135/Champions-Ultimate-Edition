"""Phase 3: the backdrop (Project doc, "Backdrop" and the Phase 3 tests).

- Page backdrop: Multiversal, or the one universe every visible Champion shares; it follows what is
  visible straight away, search included.
- A pin shows that Champion's own backdrop, form-aware; an unpin goes back to the page's. Form
  backdrops for Goku, Goku (Super Saiyan), Sonic, Shadow, Frieza and Femme Soule, picked by the
  spotlight's form tabs and by ?form=. Each backdrop's dim value applies.
- Crossfade normally; a straight swap with reduced motion.
- The credit follows the backdrop, stays bottom left, and its button doesn't cover the rail
  (1500-1880px, page top and scrolled to the bottom).
- Text that sits on the backdrop (shelf counts, chips, the empty message) is readable on the real
  layer: a11y.py's pixel method, over every universe backdrop the roster uses and every pinned
  Champion's (and form's) backdrop.
- Shelf bars load the small strips (images/backdrops/strips/), not the full backdrops.
- A sheet whose Champion and universe have no backdrop stays plain, without errors, and keeps the player.

    python backdrop.py [--root SITE]
"""
import os
from playwright.sync_api import sync_playwright
import phase1_common as C
import phase3_common as P
from a11y import contrast_pass

BD_NONE = "() => !document.querySelector('.axa-bd-layer.on')"
FORMS = [('goku', 'kaioken'), ('goku(super-saiyan)', 'rage'), ('sonic', 'super'), ('shadow', 'super'),
         ('frieza', 'full-power'), ('femme-soule', 'drunk')]
CREDIT = """() => { const c = document.querySelector('.axa-credit'); if (!c || c.hidden) return null;
  return c.querySelector('.axa-credit-text').textContent.replace(/\\s+/g, ' ').trim(); }"""
WANT_CREDIT = """src => { const d = document.createElement('div'); d.innerHTML = '<span>Backdrop</span>' + IMAGE_CREDIT.html(src);
  return d.textContent.replace(/\\s+/g, ' ').trim(); }"""


def main():
    a = C.args()
    R = C.Report('backdrop')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch()

        # ---------------- page backdrop rules ----------------
        ctx, pg = P.open_page(b, S, 2000, 1100)
        multi = P.universe_backdrop(pg, 'multiversal')[0]
        R.check(P.wait_backdrop(pg, multi), 'Default: the Multiversal backdrop', pg.evaluate(P.BD))
        R.check(pg.evaluate(CREDIT) == pg.evaluate(WANT_CREDIT, multi), 'The credit is the Multiversal backdrop\u2019s', pg.evaluate(CREDIT))
        for q, uni in (('goku', 'dragon-ball'), ('spider', 'marvel'), ('an', 'multiversal'), ('harry', 'wizarding-world'), ('zzzz', 'multiversal'), ('', 'multiversal')):
            pg.fill('#search', q)
            ent = pg.evaluate(P.ENTRY)['universe']
            src = P.universe_backdrop(pg, uni)[0]
            R.check(ent == uni and P.wait_backdrop(pg, src, 2000),
                    'Search "%s": the backdrop is %s at once (no wait)' % (q, uni), [ent, pg.evaluate(P.BD)])
        # pin and unpin
        for slug in ('iron-man', 'the-summoner', 'curly'):
            P.scroll_to(pg, slug)
            pg.click(P.cell(pg, slug) + ' .champion-card')
            src, dim = P.expected_backdrop(pg, slug)
            ok = P.wait_backdrop(pg, src)
            pg.wait_for_timeout(800)
            R.check(ok and abs(pg.evaluate(P.DIM) - dim) < 0.001 and pg.evaluate(CREDIT) == pg.evaluate(WANT_CREDIT, src),
                    'Pin %s: their own backdrop, its dim (%s) and its credit' % (slug, dim), [pg.evaluate(P.BD), pg.evaluate(P.DIM)])
            pg.keyboard.press('Escape')
            R.check(P.wait_backdrop(pg, multi), 'Unpin %s: back to the page backdrop' % slug, pg.evaluate(P.BD))
        # an uncached backdrop crossfades (a cached one swaps at once, as on the sheets)
        P.scroll_to(pg, 'wolverine'); pg.click(P.cell(pg, 'wolverine') + ' .champion-card')
        P.wait_backdrop(pg, P.expected_backdrop(pg, 'wolverine')[0])
        lay = pg.evaluate("() => [document.querySelector('.axa-bd').classList.contains('instant'), getComputedStyle(document.querySelector('.axa-bd-layer.on')).transitionDuration]")
        R.check(lay == [False, '0.7s'], 'Backdrops crossfade (0.7 s) normally', lay)
        pg.keyboard.press('Escape')
        ctx.close()

        # reduced motion: straight swaps
        ctx, pg = P.open_page(b, S, 2000, 1100, reduced=True)
        P.scroll_to(pg, 'thor'); pg.click(P.cell(pg, 'thor') + ' .champion-card')
        src = P.expected_backdrop(pg, 'thor')[0]
        P.wait_backdrop(pg, src)
        st = pg.evaluate("() => [document.querySelector('.axa-bd').classList.contains('instant'), getComputedStyle(document.querySelector('.axa-bd-layer')).transitionDuration]")
        R.check(st[0] and st[1] in ('0s', '0.7s') and pg.evaluate("() => matchMedia('(prefers-reduced-motion: reduce)').matches"),
                'Reduced motion: the backdrop swaps without a crossfade', st)
        ctx.close()

        # ---------------- form backdrops ----------------
        for slug, form in FORMS:
            ctx, pg = P.open_page(b, S, 1500, 900, '?pin=%s&form=%s' % (slug, form))
            fsrc, fdim = P.expected_backdrop(pg, slug, form)
            bsrc, bdim = P.expected_backdrop(pg, slug)
            ok1 = P.wait_backdrop(pg, fsrc); pg.wait_for_timeout(800)
            d1 = pg.evaluate(P.DIM)
            pg.click('#spotlight .sp-form[data-form="0"]')
            ok2 = P.wait_backdrop(pg, bsrc); pg.wait_for_timeout(800)
            d2 = pg.evaluate(P.DIM)
            pg.click('#spotlight .sp-form[data-form="1"]')
            ok3 = P.wait_backdrop(pg, fsrc)
            cred = pg.evaluate(CREDIT) == pg.evaluate(WANT_CREDIT, fsrc)
            R.check(ok1 and ok2 and ok3 and fsrc != bsrc and abs(d1 - fdim) < 0.001 and abs(d2 - bdim) < 0.001 and cred,
                    '%s: ?form=%s shows the form\u2019s backdrop; the tabs switch base / form; dim and credit follow' % (slug, form),
                    [fsrc, bsrc, ok1, ok2, ok3, d1, d2, cred])
            ctx.close()

        # ---------------- the credit button and the rail ----------------
        bad = []
        for w in list(range(1500, 1881, 20)) + [1900, 1920]:
            ctx, pg = P.open_page(b, S, w, 900)
            pg.wait_for_function("() => { const c = document.querySelector('.axa-credit'); return c && !c.hidden && getComputedStyle(c).position === 'fixed'; }")
            for y in (0, 'bottom'):
                pg.evaluate('window.scrollTo(0, %s)' % ('document.documentElement.scrollHeight' if y == 'bottom' else y)); pg.wait_for_timeout(200)
                r = pg.evaluate("""() => { const c = document.querySelector('.axa-credit-btn').getBoundingClientRect(), f = document.getElementById('filter-panel').getBoundingClientRect();
                  const hit = !(c.right <= f.left || c.left >= f.right || c.bottom <= f.top || c.top >= f.bottom);
                  return { hit, gap: Math.round(c.top - f.bottom), compact: document.querySelector('.axa-credit').classList.contains('compact'), btn: [Math.round(c.left), Math.round(c.top)] }; }""")
                if r['hit'] or not r['compact']: bad.append((w, y, r))
            ctx.close()
        R.check(not bad, 'The backdrop-credit button (bottom left) never covers the rail, 1500-1920px, page top and bottom', bad[:4])

        # ---------------- text on the real backdrop layer ----------------
        ctx, pg = P.open_page(b, S, 2000, 1100)
        per_uni = pg.evaluate("""() => { const out = {}; window.__ROSTER_PAGE__.entries().forEach(e => {
            if (e.finished && !out[e.universe]) out[e.universe] = Object.assign(e, { name: window.ROSTER.find(r => r.slug === e.slug).name }); }); return out; }""")
        ctx.close()
        for uni, e in per_uni.items():
            src = None
            from urllib.parse import quote
            ctx, pg = P.open_page(b, S, 2000, 1100, '?q=%s&role=%s' % (quote(e['name']), e['role']))
            src = P.universe_backdrop(pg, pg.evaluate(P.ENTRY)['universe'])[0]
            P.wait_backdrop(pg, src); pg.wait_for_timeout(900)
            contrast_pass(pg, R, 'Backdrop %s (shelf count, chip)' % (pg.evaluate(P.ENTRY)['universe']))
            ctx.close()
        ctx, pg = P.open_page(b, S, 2000, 1100, '?q=zzzz')
        pg.wait_for_timeout(900)
        contrast_pass(pg, R, 'Backdrop Multiversal, no results (the empty message)')
        ctx.close()
        ctx, pg = P.open_page(b, S, 390, 844, '?q=zzzz')
        pg.wait_for_timeout(900)
        contrast_pass(pg, R, '390px, no results (the empty message)')
        ctx.close()
        # every Champion's own backdrop (and each form's), pinned, with a chip showing
        ctx, pg = P.open_page(b, S, 2000, 1100)
        champs = pg.evaluate("""() => window.__ROSTER_PAGE__.entries().filter(e => e.finished).map(e => {
            const c = (window.ARCHIVE_AMBIENCE.champions || {})[e.slug] || {};
            return [e.slug, e.role, Object.keys(c.forms || {})]; })""")
        ctx.close()
        low = []
        for slug, role, forms in champs:
            for form in [None] + forms:
                ctx, pg = P.open_page(b, S, 2000, 1100, '?pin=%s&role=%s%s' % (slug, role, '&form=' + form if form else ''))
                src = P.expected_backdrop(pg, slug, form)
                if src: P.wait_backdrop(pg, src[0])
                pg.wait_for_timeout(900)
                sub = C.Report('sub')
                import io, contextlib
                with contextlib.redirect_stdout(io.StringIO()):
                    contrast_pass(pg, sub, slug)
                if sub.failed: low.append('%s%s: %s' % (slug, ' (' + form + ')' if form else '', [r['detail'] for r in sub.rows if not r['ok']][0][:2]))
                ctx.close()
        R.check(not low, 'Every pinned Champion\u2019s backdrop (%d, forms included): the chips, counts and every other piece of text read at 4.5:1'
                % sum(1 + len(f) for _, _, f in champs), low[:6])

        # ---------------- shelf strips ----------------
        ctx = b.new_context(viewport={'width': 2000, 'height': 1100})
        pg = ctx.new_page()
        got = []
        pg.on('response', lambda r: got.append((r.url, r.status, int(r.headers.get('content-length') or 0))) if '/images/backdrops/' in r.url else None)
        pg.goto(S.base + 'champions.html?fin=0'); C.settled(pg); pg.wait_for_timeout(500)
        h = pg.evaluate('document.documentElement.scrollHeight')
        for y in range(0, h, 700):
            pg.evaluate('window.scrollTo(0, %d)' % y); pg.wait_for_timeout(120)
        pg.wait_for_timeout(800)
        strips = [u for u, s, n in got if '/strips/' in u]
        full = [u.split('/images/backdrops/')[1] for u, s, n in got if '/strips/' not in u and '/champions/' not in u]
        sbytes = sum(n for u, s, n in got if '/strips/' in u)
        R.check(len(strips) >= 9 and all(s == 200 for u, s, n in got if '/strips/' in u),
                'Shelf bars load their strips (%d strips, %d KB in all)' % (len(strips), round(sbytes / 1024)), len(strips))
        R.check(full == ['multiversal.webp'], 'The only full universe backdrop loaded is the page\u2019s own (Multiversal)', full)
        heads = pg.evaluate("() => Array.from(document.querySelectorAll('.shelf-head.has-strip')).map(h => getComputedStyle(h).getPropertyValue('--ubd')).filter(v => v.indexOf('/strips/') < 0)")
        R.check(not heads, 'Every shelf with a backdrop shows its strip', heads[:3])
        ctx.close()
        # fallback: a missing strip falls back to the full backdrop
        ctx = b.new_context(viewport={'width': 2000, 'height': 1100})
        ctx.route('**/images/backdrops/strips/marvel.webp', lambda r: r.fulfill(status=404, body='missing'))
        pg = ctx.new_page(); pg.goto(S.base + 'champions.html'); C.settled(pg); pg.wait_for_timeout(1200)
        v = pg.evaluate("() => getComputedStyle(document.querySelector('.shelf[data-universe=\"marvel\"] .shelf-head')).getPropertyValue('--ubd')")
        R.check('backdrops/marvel.webp' in v, 'A missing strip falls back to the full backdrop', v[-60:])
        ctx.close()
        # a sheet with no backdrop at all (none of its own, none on its universe): plain, no error, player still loads
        ctx = b.new_context(viewport={'width': 1500, 'height': 900})
        ctx.add_init_script("""let v; Object.defineProperty(window, 'ARCHIVE_AMBIENCE', { get: () => v, set: x => { v = x;
          delete x.champions.batman; x.universes.forEach(u => { if (u.id === 'dc') delete u.backdrop; }); } });""")
        pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(S.base + 'champions/batman.html'); pg.wait_for_timeout(1800)
        R.check(not errs, 'A sheet with no backdrop anywhere has no page errors', errs[:2])
        R.check(pg.evaluate(BD_NONE) and pg.query_selector('.axm-pill') is not None, 'It stays plain and the music player loads')
        ctx.close()
        b.close()
    raise SystemExit(R.save(a.out))


if __name__ == '__main__':
    main()
