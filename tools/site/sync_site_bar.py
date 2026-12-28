#!/usr/bin/env python3
"""
sync_site_bar.py - stamps the site bar into the pages (2026-12-21)
Plan: Project doc claude/link-pages-overhaul-plan.md.

  python3 tools/site/sync_site_bar.py            report only; writes nothing
  python3 tools/site/sync_site_bar.py --apply    write the changes
  --root SITE                                    work on another copy of the site

The list of sections is data/site-nav.js. Run this after changing it. Each page keeps the bar between
two comment markers; everything outside them is left alone. PAGES below says which pages have it and
which section each belongs to. The styles are in css/site-bar.css, the brand's wordmark included.
A page listed here without the markers, cut short or with mixed line endings stops the whole run. The bar is
written with the page's own line endings (15 of the Champion stubs have Windows ones), so a page's line endings never change.
Exit code: 0 in step (or written), 1 changes waiting (report only), 2 problems.
Needs Node, to read data/site-nav.js.
"""
import html, json, re, subprocess, sys
from pathlib import Path

# (pages, section id); later page types join here. None: a page that belongs to no section, so the bar marks nothing as current (the home page)
PAGES = [("links/*.html", "links"), ("links.html", "links"), ("champions.html", "champions"), ("index.html", None), ("summons.html", "summons"), ("summons/*.html", "summons"),
         ("items.html", "items"), ("items/*.html", "items"),
         # 2026-12-25: the Champion sheets (stubs; js/champion-sheet.js draws the sheet under the bar) and the battlefield pages. Since 2026-12-27
         # the battlefield sheets are written whole, bar included, by tools/site/sync_battlefields.py; battlefields.html is hand-written until its rework
         ("champions/*.html", "champions"), ("battlefields.html", "battlefields"), ("battlefields/*.html", "battlefields"),
         # 2026-12-25: the enemy sheets and enemies.html (tools/site/sync_enemies.py writes them whole, bar included)
         ("enemies/*.html", "enemies"), ("enemies.html", "enemies")]
SKIP = {"summons/template.html"}    # the old hand-written starting point, deleted 2026-12-26: a copy put back would get no bar
# a page stamped as if it were somewhere else (none today: battlefield-template.html, the last one, was deleted 2026-12-27)
AS = {}
HOME = "index.html"

OPEN = "<!-- SITE BAR: written by tools/site/sync_site_bar.py from data/site-nav.js -->"
CLOSE = "<!-- /SITE BAR -->"

def read_nav(root):
    js = "global.window={};require(require('path').resolve(process.argv[1],'data/site-nav.js'));process.stdout.write(JSON.stringify(window.SITE_NAV))"
    run = subprocess.run(["node", "-e", js, str(root)], capture_output=True)
    if run.returncode: sys.exit("Could not read data/site-nav.js:\n" + run.stderr.decode("utf-8", "replace"))
    return json.loads(run.stdout.decode("utf-8"))

def bar(nav, section, page):
    """The bar for one page; page is its path from the site root."""
    up = "../" * page.count("/")
    def item(n):
        current = ' aria-current="%s"' % ("page" if n["href"] == page else "true") if n["id"] == section else ""
        # the Archive's shell must not swap an Archive page into this one
        return '<a href="%s%s"%s%s>%s</a>' % (up, n["href"], current, " data-no-swap" if n["href"].startswith("lore") else "", html.escape(n["label"]))
    items = [item(n) for n in nav]
    return "\n".join([OPEN,
        '<a class="skip-link" href="#main">Skip to the content</a>',
        '<header class="site-bar"><div class="site-bar-in">',
        # the wordmark (css/site-bar.css): the O is two rings, drawn by .wm-o. The link's words are its label
        '  <a class="site-brand wm" href="%s%s" aria-label="Champions Ultimate Edition, home"%s><b>CHAMPI<i class="wm-o"></i>NS</b><span>ULTIMATE EDITION</span></a>'
        % (up, HOME, ' aria-current="page"' if page == HOME else ""),
        '  <nav class="site-nav" aria-label="Site">', *["    " + i for i in items], "  </nav>",
        '  <details class="site-menu"><summary>Menu</summary>', '    <nav aria-label="Site">', *["      " + i for i in items], "    </nav></details>",
        "</div></header>", CLOSE])

def main():
    args = sys.argv[1:]
    if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
    root = Path(args[args.index("--root") + 1] if "--root" in args else Path(__file__).resolve().parents[2]).resolve()
    nav, problems, changes, count = read_nav(root), [], [], 0
    ids = {n["id"] for n in nav}
    for n in nav:
        if not (root / n["href"]).is_file(): problems.append("data/site-nav.js: %s doesn't exist" % n["href"])
    for pattern, section in PAGES:
        if section is not None and section not in ids: problems.append('PAGES: no section "%s" in data/site-nav.js' % section)
        for p in sorted(root.glob(pattern)):
            page = p.relative_to(root).as_posix()
            if page in SKIP: continue
            raw = p.read_bytes(); text = raw.decode("utf-8"); count += 1
            if text.count("</html>") != 1 or not text.rstrip().endswith("</html>"): problems.append(page + ": doesn't end with one </html>"); continue
            nl = "\r\n" if "\r\n" in text else "\n"
            if "\r" in text.replace("\r\n", "") or (nl == "\r\n" and text.count("\n") != text.count("\r\n")): problems.append(page + ": has mixed line endings"); continue
            if text.count(OPEN) != 1 or text.count(CLOSE) != 1: problems.append(page + ": no site bar markers"); continue
            a, b = text.index(OPEN), text.index(CLOSE) + len(CLOSE)
            new = (text[:a] + bar(nav, section, AS.get(page, page)).replace("\n", nl) + text[b:]).encode("utf-8")
            if new != raw: changes.append((page, p, raw, new))
    print("sync_site_bar · %s\n%d pages · %d sections" % (root, count, len(nav)))
    if problems:
        print("PROBLEMS (nothing written):"); [print("  · " + p) for p in problems]; sys.exit(2)
    if not changes: print("Every page has the current bar: 0 files changed."); return
    if "--apply" not in args:
        [print("  " + c[0]) for c in changes]; print("%d files would change. Run again with --apply to write them." % len(changes)); sys.exit(1)
    for page, p, raw, new in changes:
        if p.read_bytes() != raw: sys.exit(page + " changed while this was running. Stopped; run it again.")
        p.write_bytes(new)
        if p.read_bytes() != new: sys.exit(page + " did not write correctly. Restore it from git and run again.")
    print("%d files written." % len(changes))

if __name__ == "__main__":
    main()
