"""Phase 3: the spotlight fits (Project doc, "Spotlight" contents and the Phase 3 tests).

At 900px tall, at every spotlight width (300 / 350 / 380px: 1000, 1100, 1279, 1280, 1499, 1500, 1880,
2000px wide), with the page at the top (the site bar and the header still on screen), scrolled
mid-page and at the end of the page (2026-12-23: the shorter page put the old 1,400px scroll at its end):
- the spotlight is never under the music pill (its bottom clears the pill's top), and never under the
  sticky toolbar;
- the first five items (portrait with credit, form tabs, name / real name / badges, Open sheet +
  Archive, the tagline) are visible without scrolling the panel.
Champions: the first visible one (The Summoner, with the hint), the longest name (Miles Morales), the
longest real name (The Winter Soldier), the longest taglines (Harry Potter, Shadow), Goku (Super Saiyan)
pinned in his Enraged form (form tabs + two-line name), and a pinned placeholder (Hawkeye, Finished
only off). Also with the music playing (the pill gets taller with a track title).

    python panelfit.py [--root SITE]
"""
from playwright.sync_api import sync_playwright
import phase1_common as C
import phase3_common as P

MEASURE = """() => {
  const s = document.getElementById('spotlight'), sr = s.getBoundingClientRect();
  const st = getComputedStyle(s), bottom = sr.bottom - parseFloat(st.borderBottomWidth);
  const pill = document.querySelector('.axm-pill').getBoundingClientRect();
  const tb = document.getElementById('toolbar').getBoundingClientRect().bottom;
  const q = sel => { const n = s.querySelector(sel); return n ? n.getBoundingClientRect().bottom : null; };
  const items = { portrait: q('.sp-art'), forms: q('.sp-forms'), badges: q('.sp-badges'), actions: q('.sp-actions, .sp-ph'), tagline: q('.sp-tagline') };
  const over = Object.keys(items).filter(k => items[k] !== null && items[k] > bottom + 0.5);
  return { top: sr.top, bottom: sr.bottom, pillTop: pill.top, pillLeft: pill.left, right: sr.right, tb, scrollTop: s.scrollTop,
           over, items, overlapX: pill.left < sr.right };
}"""


def main():
    a = C.args()
    R = C.Report('panelfit')
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=P.AUTOPLAY)
        cases = [('the-summoner', '', None), ('miles-morales', '', None), ('the-winter-soldier', '', None),
                 ('harry-potter', '', None), ('shadow', '', None), ('goku(super-saiyan)', '', 'rage'), ('hawkeye', '?fin=0', None)]
        for w in (1000, 1100, 1279, 1280, 1499, 1500, 1880, 2000):
            for slug, q, form in cases:
                pin = slug != 'the-summoner'
                qs = q + ('&' if q else '?') + 'pin=' + slug + ('&form=' + form if form else '') if pin else q
                ctx, pg = P.open_page(b, S, w, 900, qs)
                pg.wait_for_function("() => getComputedStyle(document.querySelector('.axm-pill')).position === 'fixed'")
                pg.wait_for_timeout(250)
                fails = []
                for y in (0, 600, 99999):       # page top, mid-page, the end of the page
                    pg.evaluate('window.scrollTo(0, %d)' % y); pg.wait_for_timeout(200)
                    m = pg.evaluate(MEASURE)
                    if m['overlapX'] and m['bottom'] > m['pillTop'] - 4: fails.append('scrolled %d: bottom %d under the pill (top %d)' % (y, m['bottom'], m['pillTop']))
                    if m['top'] < m['tb'] - 1: fails.append('scrolled %d: top %d under the toolbar (%d)' % (y, m['top'], m['tb']))
                    if m['over']: fails.append('scrolled %d: %s below the fold (panel ends %d; %s)' % (y, ', '.join(m['over']), m['bottom'],
                                               {k: round(v) for k, v in m['items'].items() if v}))
                sp = pg.evaluate(P.SPOT)
                ok_spot = (sp['slug'] == slug) and (not pin or sp['pinned'] == slug) and (not form or sp['form'] == form)
                R.check(ok_spot and not fails, '%dpx x 900, %s%s%s: clear of the pill and the toolbar; the first five items fit, page top and scrolled'
                        % (w, slug, ' (' + form + ')' if form else '', ' pinned' if pin else ' (first visible)'), fails or sp)
                ctx.close()

        # the music playing: the pill shows a track title and gets taller
        for w in (1000, 1100, 1280, 1500, 2000):
            for slug, pv in (('goku(super-saiyan)&form=rage', 0), ('shadow', 0), ('miles-morales', 0), ('goku(super-saiyan)&form=rage', 1), ('curly', 1)):
                ctx, pg = P.open_page(b, S, w, 900, '?pin=' + slug,
                                      init="localStorage.setItem('ax-music', JSON.stringify({ on: true, vol: 0.05, follow: true, loop: 'one' }))")
                pg.wait_for_function("() => window.ArchiveMusic && ArchiveMusic.state().playing", timeout=15000)
                pg.wait_for_timeout(500)
                fails = []
                if pv:                       # Phase 4: mid-preview, the Theme box and the pill at their fullest
                    h0 = pg.evaluate("() => document.querySelector('.sp-theme').offsetHeight")
                    pg.click('#spotlight [data-act="preview"]'); pg.wait_for_timeout(700)
                    box = pg.evaluate("""() => { const b = document.querySelector('.sp-theme'), r = b.getBoundingClientRect();
                      return { h: b.offsetHeight, wide: [...b.querySelectorAll('*')].some(n => n.getClientRects().length && n.getBoundingClientRect().right > r.right + 0.5),
                               wrap: [...b.querySelectorAll('button')].some(n => n.offsetHeight > 44), on: !!ArchiveMusic.state().preview }; }""")
                    if not box['on'] or box['wide'] or box['wrap'] or box['h'] != h0: fails.append(['theme box', h0, box])
                for y in (0, 600, 99999):       # page top, mid-page, the end of the page
                    pg.evaluate('window.scrollTo(0, %d)' % y); pg.wait_for_timeout(250)
                    m = pg.evaluate(MEASURE)
                    if m['overlapX'] and m['bottom'] > m['pillTop'] - 4: fails.append('scrolled %d: bottom %d, pill top %d' % (y, m['bottom'], m['pillTop']))
                    if m['over']: fails.append('scrolled %d: %s below the fold (panel ends %d; %s)' % (y, m['over'], m['bottom'], {k: round(v) for k, v in m['items'].items() if v}))
                R.check(not fails, '%dpx x 900, %s, %s: the spotlight clears the pill; the first five fit' % (w, slug.replace('&form=', ' '), 'mid-preview (Theme box same height, nothing cut off)' if pv else 'music playing (taller pill)'), fails)
                ctx.close()
        b.close()
    raise SystemExit(R.save(a.out))


if __name__ == '__main__':
    main()
