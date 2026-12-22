"""Phase 4 renders: Claude outputs/champions-page-rework/phase4-renders/. 2000 / 1500 / 1100 / 390px, mid-preview (the pill,
the bars, the Theme box), plus nothing selected and the phone with its sheet closed.

    python renders4.py [--root SITE] [--renders DIR]
"""
import os
from playwright.sync_api import sync_playwright
import phase1_common as C
import phase3_common as P


def main():
    a = C.args(lambda ap: ap.add_argument('--renders'))
    out = a.renders or os.path.join(a.root, 'Claude outputs', 'champions-page-rework', 'phase4-renders')
    os.makedirs(out, exist_ok=True); R = C.Report('renders4')
    shots = [(2000, 1100, 'goku', None, ''), (1500, 900, 'sonic', 1, ''), (1500, 900, 'thor', None, '?view=roster'), (1100, 900, 'femme-soule', 1, ''), (390, 844, 'frieza', 1, '')]
    with C.Server(a) as S, sync_playwright() as p:
        b = p.chromium.launch(args=P.AUTOPLAY)
        for w, h, slug, form, q in shots:
            ctx, pg = P.open_page(b, S, w, h, q); name = '%d%s' % (w, '-roster-order' if q else '')
            pg.screenshot(path=os.path.join(out, name + '-nothing-selected.png'))
            P.scroll_to(pg, slug); pg.click(P.cell(pg, slug) + ' .champion-card'); pg.wait_for_timeout(300)
            if form: pg.click('#spotlight .sp-form[data-form="%d"]' % form)
            pg.click('#spotlight [data-act="preview"]'); pg.wait_for_function('() => (ArchiveMusic.state().preview || {}).time > 9', timeout=20000)
            pg.evaluate("() => { const s = document.getElementById('spotlight'), t = s.querySelector('.sp-theme'); s.scrollTop = Math.max(0, t.offsetTop + t.offsetHeight + 90 - s.clientHeight); }")
            pg.mouse.move(w / 2, 5); pg.wait_for_timeout(500); pg.screenshot(path=os.path.join(out, name + '-preview.png'))
            if w == 390: pg.keyboard.press('Escape'); pg.wait_for_timeout(500); pg.screenshot(path=os.path.join(out, name + '-preview-sheet-closed.png'))
            R.check(not pg.errors and pg.evaluate('document.documentElement.scrollWidth <= innerWidth && !!ArchiveMusic.state().preview'), name + ': rendered mid-preview, no overflow, no page errors', pg.errors)
            ctx.close()
        b.close()
    raise SystemExit(R.save(a.out))


if __name__ == '__main__':
    main()
