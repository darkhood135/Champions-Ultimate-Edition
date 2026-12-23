# Site tools (the shared look, 2026-12-21)

For the pages that use `css/site.css`, the site bar and the Archive's shell: the link pages (`links/*.html`) and their index
(`links.html`, 2026-12-22). `champions.html` has the bar and the shell with a stylesheet of its own (2026-12-22). Other page types
join in their own reworks. Plans: Project docs `claude/link-pages-overhaul-plan.md`, `claude/links-index-plan.md` and
`claude/champions-page-rework.md` ("Site bar").

## sync_site_bar.py (Python 3, Node)

    python3 tools/site/sync_site_bar.py            # report only
    python3 tools/site/sync_site_bar.py --apply    # write

Stamps the site bar into every page in its `PAGES` list, between two comment markers. The sections are `data/site-nav.js`:
change that, run this. Its styles are `css/site-bar.css`. Exit code: 0 in step or written, 1 changes waiting, 2 problems (nothing written).
`tools/roster/check_roster.js` fails when a link page's bar, `links.html`'s or `champions.html`'s differs from the list.

## test_link_pages.py (Python 3 + Playwright)

    python test_link_pages.py [--root SITE] [--fonts DIR] [--only layout,music]

All the link pages in a browser: every link leads somewhere, the same words without JavaScript, layout from 2000 to 320px, the
rail on short windows, missing files and page errors, backdrops, contrast on the real backdrop layer, keyboard, the phone menu,
40px targets, and the music from page to page. Whether the pages say what the data says is `tools/roster/check_roster.js`'s
job. Setup as in `tools/roster/README.md`; the browser can't be installed on Tyler's machine's shell, so it runs on a copy in
Claude's workspace.

## test_links_index.py (Python 3 + Playwright)

    python test_links_index.py [--root SITE] [--fonts DIR] [--only layout,search]

`links.html` in a browser: every link leads somewhere and the eight category ids are there, the same words without JavaScript
(and no search box), layout at eleven widths from 2000 to 320px (tiles in a row, every strip full, the right "+N", no word of
a name split), the rail, missing files and page errors, the backdrop, contrast, keyboard and 40px targets, the search (every
Champion by name finds exactly their links; real names; honorary members; Esc and clearing put every tile back; `?q=` and
Back), and the music from the roster to here to a link page. It borrows `test_link_pages.py`'s helpers.

## What a page needs to join

- `css/site.css`, then its own stylesheet (`css/site.css` imports the bar's, `css/site-bar.css`)
- `<body data-page="…" data-universe="…">` (and `data-cat` for a link category's colours)
- the two site bar markers, an entry in `PAGES`, and `<main id="main" tabindex="-1">` for the skip link
- one of the two page patterns in `css/site.css`: **rail + content** (`<main class="railed …">`: a `.rail-col` holding the
  `.rail`, then a column of `.panel` boxes; `--rail-w` sets the rail's width) for a page about one thing, or the **index**
  (`<main class="railed index-page">`: the rail holds the title, `.search`, `.index-count` and the categories in
  `.index-nav`; the content is one `.panel.index-sec` per category with an `.index-head` and a `.tiles` grid) for a list
  page. An index page sets `--cat` and `--cat-deep` on its `<main>` for its own colour, and brings its own tile
  (`css/links-index.css` has the link tile) and its own search script (`js/links-index.js`)
- `js/site-page.js`, then `lore/archive-shell.js`, as the last things in the body
- text on solid surfaces, and no `body > .container` (the Archive's stylesheet paints it)

### Only the bar, on a page that keeps its own look

`champions.html` is the example:

- `css/site-bar.css`, then the page's own stylesheet. It styles nothing outside `.skip-link` and `.site-bar` and brings its own
  colours, so neither side can change the other
- the two site bar markers as the first thing in the body, an entry in `PAGES`, and `<main id="main" tabindex="-1">`. The bar
  brings the skip link: take the page's own out
- `js/site-page.js` for the phone menu (Esc, a press outside), after the page's own scripts. A page that defines
  `ARCHIVE_PAGE_ENTRY` itself has no `data-page` on `<body>`
- anything sticky at the top needs a `z-index` under 30, or it covers the open menu
- a page with dialogs makes `.site-bar` inert with the rest, and an Esc of its own waits while `.site-menu` is open
