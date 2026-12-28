# Roster tools (champions.html)

How the page works: Project doc `claude/champions-page-rework.md`, top section. Moved here from `Claude outputs/` on
2026-12-21 so they are versioned. Everything reads the site from two folders up (`tools/roster/` → site root), or from
`--root <site>`. `check_roster.js` and the tests never write to the site; `sync_link_pages.py --apply` writes `links/*.html` and `links.html`.
Test results and renders go to `Claude outputs/` (git-ignored).

**After adding or changing a Champion, or moving one in `data/roster.js`:** `python3 tools/roster/sync_link_pages.py --apply`,
then `node tools/roster/check_roster.js --strict`. When a kit line names an item, or a Champion's `items` or `summons` changed,
also `python3 tools/site/sync_items.py --apply` or `sync_summons.py --apply` (`tools/site/README.md`). Run both, and
`sync_link_pages.py --apply`, after `data/statuses.js` is regenerated with a status added, renamed or moved to another tier:
the item and summon sheets and (since 2026-12-25) the link pages' effect rows hold each status's name and its tier's colour.
**Since 2026-12-23 the page has one view, roster order.** The shelves, the view switch and the backdrop strips are gone
(`make_strips.py` with them); universes are a filter group in the rail, with each universe's theme button beside its pill.
What each script lost and gained: "Roster order only (2026-12-23)" at the end of this file.

## check_roster.js (Node)

    node tools/roster/check_roster.js [--list] [--strict] [--json out.json]

Checks `data/roster.js` against the 40 data files, the sheets, the images, `LINKS` / `TAGS` and the universe lists
(`ARCHIVE_INDEX.universes` + `ARCHIVE_AMBIENCE.universes`):

- every `finished` entry has `data/champions/<slug>.js` and `champions/<slug>.html`, and no data file or sheet is left over
- role, name, realName, universe and portrait agree between `roster.js` and the data files
- every link and tag is in `data/links.js` / `data/tags.js`
- every universe id is known, and every universe has a title and colour somewhere (a universe pill needs both)
- every file name matches its reference in exact case (portraits, form and costume images, data files, sheets, and the
  script/CSS/image references inside each sheet). Compared against directory listings, so it works on Windows too.
- every Champion stub loads `js/term-tips.js` (the box a term opens, shared with the item and summon sheets since 2026-12-24)
  once, after `data/statuses.js` and before `js/champion-sheet.js`, and ends with one `</html>`. A new stub copied from a
  current sheet has the line
- an entry has a `portrait` only if the image exists
- every effect line that names a link is placed by the rules or answered in `link_effects_exceptions.json`, and every access
  line ("can receive buffs granted to …") is in the usual words
- every link has its page and every page its link, and each page says what the data says: title, description, counts, related
  links, previous / next, Members, Honorary Members, and every effect row word for word, in roster order
  (`sync_link_pages.py` below fixes these); the site bar matches `data/site-nav.js` (`tools/site/sync_site_bar.py`).
  It works the lists out on its own and must never share code with `link_model.py`, or a mistake there would go unseen.
  Since 2026-12-25 a page's frame is three stylesheets (`css/site.css`, `css/term-tips.css`, `css/link-page.css`) and four
  scripts (`data/statuses.js`, `js/term-tips.js`, `js/site-page.js`, the shell), in that order; and on every effect line a
  quoted status must be the term as the script writes it, for a known status, in its tier's colour, with no other term on
  the line and none anywhere else on the page
- `links.html` says what the data says: the eight categories, one tile per link in the order of `data/links.js`, each tile's
  counts (members, honorary, honorary links, Leaders), its portraits and "+N", the Champions its search can find it by, and
  its frame (stylesheets, scripts, site bar). It has no effect rows: a term on it, or `css/term-tips.css`, `js/term-tips.js`
  or `data/statuses.js` loaded by it, fails
- `champions.html` has the right frame: `css/site-bar.css` and its own stylesheet (never `css/site.css`, which would change the
  cards), its last three scripts in order, one skip link, and the site bar as in `data/site-nav.js`
- `index.html` (the home page) says what the data says: the menu is `data/site-nav.js` in order, in its two groups, with every
  count (enemies from the lines of `data/enemy-roster.js`, battlefields and artifacts from their pages); the featured Champion of `data/home.js` is finished
  and has a backdrop of their own, and the page shows their name, role, universe, release, tagline, both pictures and both
  credits (or "Artist uncredited"); every Archive pick is a built page, in order; "Art on this page" has a credit for every
  picture the page shows; the name's colour reads at 4.5:1; and its frame (stylesheets, its two scripts and no other, a site
  bar with no current section). `tools/site/sync_home.py` fixes these. Worked out here without that script
- the summons (2026-12-23), worked out here without `tools/site/sync_summons.py`, which fixes most of them:
  - every summon belongs to exactly one Champion (the one whose `summons` lists it) and has a data file, and no file is left
    without a summoner
  - every summon file has its fields, a known role, duration and stats, and tags that are in `data/tags.js` or
    `data/summon-tags.js` (never both; a summon-only tag needs one of the six categories and a definition); and at least one
    ability of its summoner names it
  - `data/summons.js` is in step with the summon files, in roster order of the summoners
  - each sheet's frame (body tag, stylesheets, its four scripts in order, site bar), and each sheet word for word: names,
    numbers, lines, tags, colours, the credit, the summoner's abilities, links, statuses and bold, with no words left over.
    Statuses are held to what the item sheets are (below)
  - `summons.html`'s frame (what it tells `js/entity-index.js`, the ids it needs) and the page against the data: every card
    and its order, every filter pill and its count, every spotlight panel
  - a summon picture with no entry in `data/image-credits.js` is a warning (the sheet says "Artist uncredited"); it becomes
    an error once every summon has one
  - `summons/template.html`, the old hand-written starting point, was deleted on 2026-12-26; a file of that name is still
    passed over here and by `sync_site_bar.py` (`SKIP`)
- the items (2026-12-23), worked out here without `tools/site/sync_items.py`, which fixes most of them:
  - every item file has its fields, a known type and universe, and tags that are in `data/tags.js` or `data/item-tags.js`
    (never both; an item-only tag needs one of the six categories and a definition); a Trinket has no target or range
  - an item's creators (the Champions with a kit line that Gains or Grants it) are exactly the Champions whose `items` list it
  - where it is found comes from the battlefields' files (since 2026-12-27); a file that still has `foundOn` is refused
  - `data/items.js` is in step with the item files, A to Z
  - each sheet's frame (body tag, stylesheets, its four scripts in order, site bar), and each sheet word for word: names,
    lines, tags, colours, credits, creators, battlefields, links, statuses and bold, with no words left over.
    A quoted status must be the term `js/term-tips.js` opens a box for, written exactly as the script writes it, with its
    tier's colour (the summon sheets are held to the same); a status that is renamed or changes tier asks for a sync.
    `js/term-tips.js` itself must be whole, and its tier colours the ones in `tools/site/sync_summons.py`.
    Since 2026-12-25 the summary and the description are held to the same (their statuses are terms, a link's name there
    is not), a term anywhere else on a sheet fails, and so does one on `items.html` or `summons.html`. `css/term-tips.css`
    (the term's and the box's styles) must be there and whole, read no token of the page it is on, and be imported by `css/champion-sheet.css` before its first rule, which must hold no term or box
    rule of its own. A type badge must lead to its type's own id
    in `catechism.html` once that id exists, so adding the id asks for a sync
  - `items.html`'s frame (what it tells `js/entity-index.js`, the ids it needs, no id twice) and the page against the data:
    every card and its order, every pill with its count, every spotlight
  - every link to an item page, anywhere on the site, has the file's exact case
  - WARN: a line outside a Leader Ability or a kit (a synergy, a costume, a description) that names an item; an item
    picture with no entry in `data/image-credits.js` (it is not shown). The second becomes an ERROR once all nine have one
- the enemies (2026-12-25), seven checks worked out here without `tools/site/sync_enemies.py`, which fixes most of them:
  - `data/enemy-roster.js`: every line has a slug (a form in brackets; never an id `enemies.html` uses itself), a known role
    and universe, a release with a version and a date, and a `rank` that is `'Boss'` or `'Mini-Boss'` when it has one
    (`boss:` is refused); a `champion` is a slug of `data/roster.js`; a finished line has a data file and a sheet, and a data
    file or a sheet has a finished line
  - every enemy file has its fields and no others (it may not repeat what the roster line holds), a known disposition whose
    definition's id is in `catechism.html`, stats that are numbers, known modes whose ids are in `catechism.html`, tags that
    are in `data/tags.js` or `data/enemy-tags.js` (never two tag files; an enemy-only tag needs a category and a
    definition); each `behaviour` line equals a line of the ability it names, word for word; a finished enemy's Rank tag
    equals the `rank` of its roster line
  - where it appears, its spawn line and its rule lines come from the battlefields' files (since 2026-12-27); a file that
    still has `appearsOn`, or a battlefield's enemy with a `release` on its roster line, is refused. **The battlefield checks**
    (`data/battlefield-roster.js`, `data/battlefields/<slug>.js`, the tables of `tools/site/battlefield_data.py`) are described
    in the Project doc `claude/battlefields-pages-plan.md`, "Part 1 results"; the battlefield sheets' checks (their frame;
    every word, tile, mark, count and number against the data; no words left over) in its "Part 2 results"
  - each sheet's frame (body tag, the four stylesheets, the four scripts in order, site bar; `css/enemy-sheet.css` and
    `css/entity-sheet.css` whole)
  - each sheet word for word: names, numbers, lines, tags and their definitions, colours, the credit, battlefields, modes,
    statuses, the briefing's place and panels, previous / next, with no words left over; no Links panel, and no badge a link
    but the disposition, which must lead to its own definition
  - `enemies.html`'s frame: body tag, stylesheets, scripts, site bar, what it tells `js/entity-index.js`, the Finished only
    switch as written, every id the script needs and none twice; `css/enemies-index.css` whole, and the shared stylesheet
    and script holding what a page with planned cards needs
  - `enemies.html` against the data: every card and placeholder in release order then A to Z, with every attribute, the form
    line, the rank and the pin; every pill with its count, colour, spoken name and whether it is written hidden; every
    spotlight word for word; a placeholder that holds a link, a button or a Tab stop fails
  - WARN: an enemy picture with no entry in `data/image-credits.js` (a lettered tile stands in); an enemy-only tag still
    marked `draft: true`
  - run `python3 tools/site/sync_enemies.py --apply` after changing an enemy's file, a line of `data/enemy-roster.js`,
    `data/enemy-tags.js`, a definition in `data/tags.js` that an enemy carries, an enemy picture's credit, or the ids under
    Enemies or Content Types in `catechism.html`; then `python3 tools/site/sync_home.py --apply` when a roster line was
    added, removed or finished (the home page counts the lines of `data/enemy-roster.js`, never `enemies.html`)
- the data files' count and size, with a warning past 150 files or 3 MB (Decision 4: time for the slim index)
- while champions.html is still hand-written: card order, name, realName, role, links and tags against roster.js and the data files

Levels: **ERROR** fails the run (exit 1). **PENDING** is an approved data change not applied yet (universes, portraits);
it fails only with `--strict`. **WARN** never fails. Once the Phase 0 data is written, run with `--strict`.


## sync_link_pages.py (Python 3, Node)

    python3 tools/roster/sync_link_pages.py                  # report only
    python3 tools/roster/sync_link_pages.py --apply          # write
    python3 tools/roster/sync_link_pages.py --only Villain   # just this link (or several: Villain,Hero)

Writes the link pages (`links/*.html`) and their index (`links.html`) whole. **Nothing on them is written by hand:** edit the
data and run this. What goes where is `link_model.py`'s job; this draws it. A link in `data/links.js` without a page gets one,
and its tile on `links.html`. The order of `data/links.js` (A to Z inside each category, a leading "The" ignored: The
Backrooms under B) is the order of the tiles and of
previous / next. `--only` never writes `links.html`. If a line can't be placed, a
page has no link or a file is cut short, it lists the problems and writes nothing.
Exit code: 0 in step or written, 1 changes waiting, 2 problems.

**Status names on effect rows** (2026-12-25; Project doc `claude/sheet-tooltips-plan.md`). A quoted name on an effect line
that is in `data/statuses.js` is written as the term the sheets draw, by `status_term()` of `tools/site/sync_summons.py`
(the one place its markup is written; this script imports it). Only the name and the tier's colour are in the page;
`js/term-tips.js` opens the box from `data/statuses.js`, so every link page loads `css/term-tips.css`, `data/statuses.js`
and `js/term-tips.js`. A name that is both a status and a link is a status. An effect row is covered by its Champion's
link (`.who::after` in `css/link-page.css`); the term lies in front of it (`.fx .cs-term`), so over the term the mouse
opens the box and a press stays on the page. `links.html` is untouched by any of this. The script stops with nothing
written when `data/statuses.js` cannot be read or defines no statuses.

## link_model.py (Python 3, Node)

    python3 tools/roster/link_model.py                   # totals, and anything that needs a decision
    python3 tools/roster/link_model.py --link Villain    # one page in full (or: --link all)
    python3 tools/roster/link_model.py --json out.json   # everything

Works out what belongs on every link page (members, honorary members, effect rows, backdrop universe, related links) from
the data files and the summon sheets, for `sync_link_pages.py` to draw. It never writes. Lines the rules can't decide are
answered in `link_effects_exceptions.json`, each with a reason; an entry whose line has changed is reported. "Often carried
with" is the six links with the biggest overlap: of the Champions who carry either link, the share who carry both.
Exit code: 0 all decided, 2 something needs a decision.

(`apply_phase0.py` and `draft_universes.py`, the one-time Phase 0 scripts, stayed in
`Claude outputs/champion-page-build/tools/roster/` as a record, with the old test results.)

# Phase 1 tests (generator at parity, 2026-12-20)

Python 3 + Playwright (`pip install playwright` then `python -m playwright install chromium`). Each script serves the
site with `../p4/range_server.py`, compares against `git show HEAD:champions.html` where it needs the old page (served
in memory at `/champions-old.html`; nothing is written to the site), and writes `<name>-results.json` to
`Claude outputs/champion-page-build/tools/roster/`.
Options: `--root SITE`, `--old FILE` (instead of git), `--out DIR`, `--server range_server.py`. Exit 1 on any FAIL.

    python parity.py     # 414 slugs and order; name/role/links/tags/portrait per card; every pill's count and
                         # 60 pill combinations with Finished only on and off; searches; placeholders not links
    python backnav.py    # Back from a sheet and reload keep search, filters, Finished only, panel and scroll;
                         # http and file://, back-forward cache on and off; a shared URL alone restores the state
    python failures.py   # batman.js blocked, goku.js empty, thor.js held past 8 s (then let through): notice, marked card
    python churn.py      # all 414 shown, typing/pills/Finished create or destroy no card node; focus stays in search
    python no404.py      # no failed requests (Finished only on), no portrait 404s (off); portrait request counts
    python renders.py    # renders/ at 2000, 1100, 390px, old beside new, plus a pixel compare of the two

HEAD is the generated page since `e2a8f05`, so parity.py and no404.py need `--old` pointing at the hand-written page:
`--old _backups/champions-page-rework-20261220/phase1/champions.html`.

Updated in Phase 2 (the layout changed on purpose; parity of counts and order still holds):
parity.py reads cards in Roster order view and adds the shelf checks (shelves in order of first appearance, each in
roster order); backnav.py also keeps the view, and drops "the panel stays open" (a modal drawer can't be open when a
card is clicked); churn.py adds view switches (nodes move, never rebuilt) and checks placeholder order per shelf;
failures.py, backnav.py and churn.py use the `pill()` / `close_filters()` helpers in phase1_common.py (open the drawer,
unfold the category, click, close); renders.py now makes the Phase 2 render set.

# Phase 2 tests (layout, 2026-12-20)

Same setup and options as Phase 1. Renders go to `Claude outputs/champions-page-rework/phase2-renders/`.

    python renders.py       # 2000 / 1500 / 1100 / 390px: top, spotlight column on, filters in use, Roster order,
                            # Finished only off, scrolled; no overflow, no page errors
    python layout.py        # widths and overflow at 11 widths; shelf order, one shelf per row, every bar the same width;
                            # sticky toolbar / phone's one sticky row (<= 60px) / shelf headers; rail fits the window;
                            # the reserved spotlight column: 380/350/300px, clear of the music pill, none on phones
    python keyboard.py      # skip link; tab order (recorded); drawer and sheet: focus in, trapped 60 Tabs each way,
                            # Esc / scrim / close return focus to Filters; fold and view switch by keyboard;
                            # focused cards never under the sticky toolbar or a stuck shelf header
    python a11y.py          # contrast against the real pixels behind the text (text hidden, screenshot, worst pixel);
                            # no text under 10px; targets (28px desktop, 40px phones, pills 36px); states and names;
                            # visible focus on every tab stop
    python screenreader.py  # aria snapshots of the toolbar, a shelf and the filter sheet (screenreader-*.txt) + checks
    python motion.py        # reduced motion: drawer/sheet in place at once, no card lift or zoom (with a control run)
    python memory.py        # folds, view, Finished only and rail folds remembered; URL wins; shared links don't
                            # overwrite; find box; every pill's number is what pressing it gives; zero pills dimmed

The spotlight column was off on the live page in Phase 2 (tests switched it on with
`__ROSTER_PAGE__.setSpotlightColumn(true)`); Phase 3 turns it on.

# Phase 3 tests (shell, spotlight, pin, backdrop, 2026-12-20)

Same setup and options. The Archive's shell is on the page now, so the backdrop layer and the music player are real.
Shared helpers in `phase3_common.py`. `follow.py` and `panelfit.py` launch Chromium with autoplay allowed.

    python spotlight.py   # empty state; hover after 180 ms (leaving cancels); focus at once; pin by mouse, keyboard
                          # (card -> Tab -> pin -> Enter -> panel; Tab to Open sheet and the Theme button; Esc back) and
                          # touch (iPad 1024x1366 / 1366x1024, pin at full strength); pin within 180 ms of a hover; hover
                          # and focus while pinned; unpin by Esc / x / pin again / filters; placeholder click and form
                          # tab pin; hover then a filter never shows the hovered backdrop; ?pin=&form= restore; Back from
                          # a sheet keeps pin and scroll; phone bottom sheet (modal, trapped, Esc / scrim / x, Open sheet
                          # stuck to its bottom); resizing while pinned; not a live region
    python panelfit.py    # at 900px tall, 1000-2000px, page top and scrolled: never under the music pill or the toolbar;
                          # the first five panel items fit without scrolling (7 Champions incl. longest names and taglines,
                          # a form, a placeholder), and again with the music playing (taller pill)
    python backdrop.py    # page backdrop follows what's visible at once (search too); pin / unpin; form backdrops for the
                          # six transforming Champions (tabs and ?form=), dim and credit follow; crossfade, and none with
                          # reduced motion; the credit button never covers the rail (1500-1920px); text on the real layer
                          # (a11y.py's pixel method) over every universe backdrop, the empty message and all 46 pinned
                          # backdrops; shelf strips loaded instead of full backdrops, with the fallback
    python follow.py      # Follow page: Multiversal, the universe theme when pills leave one universe, 1.5 s after the
                          # last filter click; search, pin and view never change it; player off plays nothing; Play
                          # Champion theme (Follow off, then pause); music carries roster -> sheet -> Archive -> roster
    python renders3.py    # Phase 3 renders (Claude outputs/champions-page-rework/phase3-renders/)

Updated for Phase 3 (the page changed on purpose): `layout.py` expects the spotlight column on (column counts from the
shelves' real width; the switch still tested) and measures the clearance against the music pill itself, not a fixed
64px; `a11y.py` skips lines hidden by their own element's overflow (the spotlight tagline's 4-line clamp).

Two more things `a11y.py`'s contrast pass leaves out, since 2026-12-25 (every test that uses the pass gets them; the numbers
before and after are in the Project doc `claude/sheet-tooltips-plan.md`): **text inside a closed `<details>`** (its
`<summary>` is still measured), which Chrome gives a place on the page though it is not shown; and **an underline in a
colour of its own** (a status term's dotted one), which is hidden with the text for the screenshot, because it is part of
the text and not what is behind it.

# Phase 4 tests (previews, and click-to-select, 2026-12-21)

Same setup and options. `player-baseline.json` was recorded on the player as it was before the preview API.

    python player_baseline.py   # 49 steps of the player (sheet Theme box, pill, Follow page, pick, library, loop modes,
                                # resume, Archive swap, missing file, blocked autoplay, the roster) against
                                # player-baseline.json; --record rewrites it (only after a wanted change to the player)
    python preview.py           # every row of the doc's preview state table; previewAt; the card bars; what a preview leaves
                                # alone; the phone sheet; shelf buttons; a press before the player has loaded
    python targets.py           # 40px targets for the credit button, the pill and the library on a phone and an iPad
                                # (sheet, Archive, roster); mouse sizes unchanged
    python renders4.py          # Phase 4 renders, mid-preview (Claude outputs/champions-page-rework/phase4-renders/)

Updated for Phase 4 (the page changed on purpose): a click on a card selects the Champion instead of opening the sheet, and
the pin button, hover and focus are gone. `spotlight.py` was rewritten for that; `backnav.py` goes to the sheet with Open
sheet; `backdrop.py` and `follow.py` click the card; `screenreader.py` expects cards to read as buttons; `panelfit.py`
also measures mid-preview (the Theme box keeps its height, nothing cut off).

# Updated for the site bar (2026-12-22)

The page got the site bar, and its header follows `links.html`. `<main id="roster">` is `<main id="main">` now. 761 checks in the
21 scripts.

- `keyboard.py`: one skip link, to `#main`; the bar is inert behind the drawer and the sheet; the bar's menu at 390, 320 and
  1039px (nothing covers it; Esc closes it before it clears the selected Champion; a press outside closes it)
- `layout.py`: the bar is the one on `links.html`, part by part, at seven widths, and scrolls away; from 320 to 999px the toolbar
  is two rows and no more than 60px of it sticks (it was about 110px at 320-360 and 570-645px)
- `screenreader.py`: the bar's names, read once; one main, one h1, the breadcrumb
- `spotlight.py`: the new id, and the bar is inert behind the phone sheet
- `panelfit.py` is unchanged and is the tight one: at 900px tall the bar, header and toolbar may take about 195px together before
  the tagline drops below the fold

# Roster order only (2026-12-23)

The Universes view is gone, so 14 of the 21 scripts changed; the other 7 run as they were (`renders3.py` and
`renders4.py` only lost `?view=roster` from two addresses). Where the sections above mention shelves, the view switch,
Roster order view or strips, this section replaces them. Same setup and options.

    python parity.py        # the old page's nine "… Universe" link names are mapped to today's; no Universe link pills:
                            # the Universes group is compared with the old Universe link pills (Finished only on) and with
                            # data/roster.js (off); the rail opens with Roles, then Universes; an old ?view= opens the one
                            # grid, in roster order, every card with its universe mark
    python backnav.py       # two universe pills pressed where the view was switched: Back, reload and a shared link keep them
    python churn.py         # universe pills too; nothing is added to or removed from the grid by any filter
    python memory.py        # cue-roster is { fin, rail }; what an older page stored loads and is dropped; ?uni=, ?link=<a
                            # Universe link> read as the universe, an unknown universe and ?view= ignored; the find box
                            # finds a universe and its theme button; pill numbers with a universe on
    python layout.py        # the grid: roster order on screen, full rows, equal cards, as wide as its column; the
                            # Universes group: pill and theme button joined, one line, inside the rail / drawer / sheet,
                            # with 9 and with 22 universes; rail and spotlight also measured at the end of the page
    python keyboard.py      # the first Tab after the skip link is the first card; the Universes group by keyboard (fold,
                            # pill, then its theme button); focus never under the toolbar, all 40 cards
    python a11y.py          # contrast with universes pressed and with all 22 listed; every theme button named for its
                            # universe; the theme button is a 40px target on phones (a hit area on a 36px pill)
    python screenreader.py  # the grid (one heading, 40 cards read as name, role, universe) and the Universes group
                            # in the filter sheet (screenreader-grid.txt, -grid-all.txt, -filter-sheet.txt)
    python motion.py        # the theme buttons are among the things that must not animate
    python panelfit.py      # page top, mid-page and the end of the page (the old fixed 1,400px is now the end)
    python backdrop.py      # no strip is requested; with all 22 universes listed the only universe backdrop loaded
                            # is the page's own
    python follow.py        # a universe pill brings its theme and backdrop after 1.5 s; a second one, Multiversal
    python preview.py       # the universe theme buttons where the shelf buttons were: 9 of 22, play / pause, playing
                            # without pressing the pill, a missing file
    python renders.py       # -universe (two universes pressed) replaces -roster; -all scrolls to the first placeholders

The test hook has `state().uni` and `universes()`; `shelves()` and `state().view` are gone.
`check_roster.js`: the strips warning is gone, and the champions.html frame check also wants one empty grid and no view
switch or shelves. `preview.py`'s "Row 4, mid-crossfade" depends on a track starting within 300 ms and can fail on a
busy machine; run it again by itself before reading anything into it.

# Phone cards (2026-12-25)

One rule for the three pages with cards (record: Project doc `claude/phone-cards-plan.md`): the universe mark and the badge
are never nearer than 4px on a phone. On this page the role badge ran into the mark at 374px and under ("SUMMONER" by 18px at
320px). Now the phone card takes three steps as the window narrows: roomy from 386px, tight (16px mark, the badge without its
letter-spacing) from 347 to 385px, two cards a row at 346px and under, where the card is roomy again.

    python cardmarks.py     # the 22nd script. All nine roles written into every card at every width from 320 to 999px,
                            # with Finished only on and off (414 cards): never under 4px between mark and badge; two
                            # cards a row at 346px, three at 347px

It calls `tools/site/card_marks.py`, which `test_items.py` and `test_summons.py` use for their pages. The other 21 scripts run
as they were. `css/champions-roster.css` has the tight step; `js/champions-roster.js` (`MQ_NARROW`, `NARROW_COLS`) the two
cards a row, because this page counts its columns in script.

# The site bar on the Champion sheets and the battlefield pages (2026-12-25)

`check_roster.js` has one more check, "Champion sheets or battlefield pages without what the site bar needs" (record: Project
doc `claude/site-bar-sheets-plan.md`):

- every `champions/*.html`: the three stylesheets in order (`css/site-bar.css` first), the bar as the first thing in the body
  and the same as `data/site-nav.js` with Champions marked, one skip link, `js/champion-sheet.js` then `js/site-page.js` then
  `lore/archive-shell.js`, no `data-page` and no `id="main"` of its own
- `js/champion-sheet.js` writes `<main class="cs-right" id="main" tabindex="-1">` and puts the sheet after the bar;
  nothing sticky in `css/champion-sheet.css` has a `z-index` of 30 or more (the form bar's is 29)
- `battlefields.html` (the battlefield sheets are generated since 2026-12-27 and have their own frame check): `css/site-bar.css` on the line before the page's
  `<style>`, the bar first in the body with Battlefields marked, one skip link and one `id="main" tabindex="-1"`,
  `js/site-page.js` as the last script, no padding or margin on `body`

In a browser: `tools/site/test_bar_pages.py`. The stub check that was already here (`js/term-tips.js` before
`js/champion-sheet.js`) is unchanged.
