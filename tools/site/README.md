# Site tools (the shared look, 2026-12-21)

For the pages that use `css/site.css`, the site bar and the Archive's shell. The link pages (`links/*.html`) are the first;
other page types join in their own reworks. Plan: Project doc `claude/link-pages-overhaul-plan.md`.

## sync_site_bar.py (Python 3, Node)

    python3 tools/site/sync_site_bar.py            # report only
    python3 tools/site/sync_site_bar.py --apply    # write

Stamps the site bar into every page in its `PAGES` list, between two comment markers. The sections are `data/site-nav.js`:
change that, run this. Exit code: 0 in step or written, 1 changes waiting, 2 problems (nothing written).
`tools/roster/check_roster.js` fails when a link page's bar differs from the list.

## test_link_pages.py (Python 3 + Playwright)

    python test_link_pages.py [--root SITE] [--old DIR] [--fonts DIR] [--only layout,music]

All 95 link pages in a browser: the same content as before Phase 1 (`--old _backups/link-pages-overhaul-20261221/phase0/links`),
the same words without JavaScript, layout at 2000 / 1100 / 390 / 320px, missing files and page errors, backdrops, contrast on
the real backdrop layer, keyboard, the phone menu, 40px targets, and the music from page to page. Setup as in
`tools/roster/README.md`; the browser can't be installed on Tyler's machine's shell, so it runs on a copy in Claude's workspace.

## What a page needs to join

- `css/site.css`, then its own stylesheet
- `<body data-page="…" data-universe="…">` (and `data-cat` for a link category's colours)
- the two site bar markers, an entry in `PAGES`, and `<main id="main" tabindex="-1">` for the skip link
- `js/site-page.js`, then `lore/archive-shell.js`, as the last things in the body
- text on solid surfaces, and no `body > .container` (the Archive's stylesheet paints it)
