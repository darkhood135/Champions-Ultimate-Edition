# Site tools (the shared look, 2026-12-21)

For the pages that use `css/site.css`, the site bar and the Archive's shell: the link pages (`links/*.html`) and their index
(`links.html`, 2026-12-22), and the home page (`index.html`, 2026-12-22). `champions.html` has the bar and the shell with a
stylesheet of its own (2026-12-22). `summons.html`, `items.html` (2026-12-23), `enemies.html` (2026-12-25) and their sheets have the bar and the shell on
the Champions page's frame and the Champion sheet's layout: "An index of sheets" and "A sheet of one entry" below. Other page
types join in their own reworks. Plans: Project docs `claude/link-pages-overhaul-plan.md`, `claude/links-index-plan.md`,
`claude/home-page-plan.md`, `claude/champions-page-rework.md` ("Site bar"), `claude/summons-pages-plan.md`,
`claude/items-pages-plan.md` and `claude/enemies-pages-plan.md`.

## sync_site_bar.py (Python 3, Node)

    python3 tools/site/sync_site_bar.py            # report only
    python3 tools/site/sync_site_bar.py --apply    # write

Stamps the site bar into every page in its `PAGES` list, between two comment markers. The sections are `data/site-nav.js`:
change that, run this. Its styles are `css/site-bar.css`. Exit code: 0 in step or written, 1 changes waiting, 2 problems (nothing written).
`tools/roster/check_roster.js` fails when a link page's bar, `links.html`'s, `champions.html`'s or `index.html`'s differs from the list,
and the same for `summons.html`, `items.html` and their sheets (part of each page's frame check), and for the Champion sheets
and the battlefield pages (their own check, since 2026-12-25).
The bar is written with the page's own line endings (15 Champion stubs have Windows ones), so a page's line endings never
change; a page with mixed line endings stops the run. `AS` in the script names a page that is stamped as if it were somewhere
else (none today: `battlefield-template.html`, the last one, was deleted 2026-12-27, when the battlefield sheets became generated).
A page whose section is `None` in `PAGES` belongs to no section: nothing is marked as current (the home page, where the brand
itself is the current page).

**The brand is the wordmark** (2026-12-22): CHAMPIONS over ULTIMATE EDITION, with the O drawn as two rings, a white one in front
of a blue one. It is type and shapes in `css/site-bar.css` (`.wm`, `.wm-o`), not a picture, and the same rules draw the home
page's large title. The markup is `<b>CHAMPI<i class="wm-o"></i>NS</b><span>ULTIMATE EDITION</span>` inside something with the
class `wm` that carries the words itself (the brand's `aria-label`; the title's hidden text). The Archive's own header does not
have it yet.

## sync_home.py (Python 3, Node)

    python3 tools/site/sync_home.py            # report only
    python3 tools/site/sync_home.py --apply    # write index.html

Writes the home page whole, in LF, from `data/home.js` (the featured Champion, an optional transformation, up to five Archive
pages: Tyler's picks, nothing rotates) and the data files: the menu from `data/site-nav.js` (its `group` field: game or
story) with a count on every row, the Champion from `data/roster.js`, their data file and `lore/data/ambience.js`, the tiles
from `lore/data/archive-index.js`, every credit from `data/image-credits.js`. Enemies are counted from the lines of
`data/enemy-roster.js` ("1 of 16 finished"; the page never reads `enemies.html`); battlefields and artifacts are counted
from their pages until they have data files. The pitch and "Still to come" are fixed words at the top of the script. The
Champion's colour is lightened for the name and the button when it would read under 4.5:1 on the card.
Run it after changing `data/home.js`, and after anything that changes a count (a new Champion, link, item, summon, status, story
or Memory): `check_roster.js --strict` fails when the page is out of step. A pick that is not finished, not built or has no
backdrop, or a counted page cut short, stops it with nothing written. Styles: `css/site.css` + `css/home.css` (the nine section
colours live in `css/home.css` until the index pages are reworked). The page has no script of its own.
`data/home.js` also takes `focus` and `side: 'right'`, for a backdrop whose subject sits where the card goes.

## sync_summons.py (Python 3, Node)

    python3 tools/site/sync_summons.py                 # report only
    python3 tools/site/sync_summons.py --apply         # write
    python3 tools/site/sync_summons.py --only nagini   # just these sheets (or nagini,hover-pod); never data/summons.js or summons.html

Writes `data/summons.js`, the summon sheets (`summons/<slug>.html`) and then `summons.html`, whole, in LF, from one file per
summon (`data/summons/<slug>.js`; a new one starts from `data/summons/_template.js`). **Nothing on those pages is written by
hand:** edit the data and run this. Plan and results: Project doc `claude/summons-pages-plan.md`; what to hand over for a new
summon: "What a summon needs" in `claude/champion-kit-spec.md`. The script's own header lists where every part of a page
comes from.

- **The summoner is not in the summon's file.** It is the one Champion whose `summons` list holds the slug. From that
  Champion come the summon's place in the order (roster order of the summoners, then the order of the `summons` list), the
  accent and the ability colours by slot, the release badge, the universe link, the music, and the backdrop: the summoner's
  own Champion backdrop, else their universe's. A summon's own `colors` or `release` win when its file sets them.
- **"In <summoner>'s kit"** on a sheet: every ability of the summoner's Leader Ability and kit, in every form, with a line
  that names the summon; only the summoner's kit is read. At least one must, or the script stops.
- **Stats:** only the rows the file has are shown, and the rest are named in one line. `size` is always there.
- **Roles and durations:** a Champion role or Adaptive; Persistent or Temporary; `mount: true` adds the Mount badge, which
  leads to Mounting in The Catechism.
- **Tags** come from `data/tags.js`; a tag only a summon can carry is in `data/summon-tags.js` with a category and a
  definition (five today: Stationary, Mobile, Mount, Death Explosion, Decoy; a name may not be in both files). A filter pill
  that would match nothing is not written.
- **Pictures:** a picture with no entry in `data/image-credits.js` is shown, and the sheet says "Artist uncredited" (an item
  picture without one is not shown at all; `check_roster.js` warns about both).
- **Effect lines** are the data's, word for word, with `**bold**` and `*italic*` as on Champion sheets. A link's name in
  "quotes" is a link to its page; a status's name is the term `js/term-tips.js` opens a box for, in effect lines, the
  summary and the description (see `sync_items.py` below and "A sheet of one entry"). `status_term()` here is the one place
  that term's markup is written, for the item sheets and the link pages too.
- **`summons.html`** is always Multiversal; a selected card shows its summoner's backdrop and the music stays where it was.

It stops with nothing written when a summon has no summoner or two, a file is missing or cut short, a role, stat or tag is
unknown, or no ability of the summoner names the summon. Exit code: 0 in step or written, 1 changes waiting, 2 problems. Run
it after changing a summon's file, a summoner's `summons`, `colors`, `release` or a kit line that names a summon,
`data/summon-tags.js`, or a summon picture's credit; then `tools/roster/sync_link_pages.py --apply` when a line that names a
link changed (a summon's lines are on its summoner's row), and `sync_home.py` when the number of summons changed. Its
`build(root)` is what `test_summons.py` imports, and `sync_items.py` borrows its helpers.

## sync_items.py (Python 3, Node)

    python3 tools/site/sync_items.py                 # report only
    python3 tools/site/sync_items.py --apply         # write
    python3 tools/site/sync_items.py --only medkit   # just these sheets (or medkit,lantern); never data/items.js or items.html

Writes `data/items.js`, the item sheets (`items/<slug>.html`) and then `items.html`, whole, in LF, from one file per item
(`data/items/<slug>.js`; a new one starts from `data/items/_template.js`). **Nothing on those pages is written by hand:** edit
the data and run this. Plan and results: Project doc `claude/items-pages-plan.md`.

- **Order:** A to Z by name, a leading "The" ignored: the cards, previous / next on the sheets, and `data/items.js`.
- **Who creates an item** is not in its file. It is read from the Champions' data files: every ability of a Leader Ability or
  a kit, in every form, with a line that names the item (the name in "quotes", or the name followed by "item" or "items").
  A Champion whose line Gains or Grants it is a creator, and the creators must be exactly the Champions whose `items` list
  holds the slug. Those abilities are the "In <Champion>'s kit" cards on the sheet, with only the lines that name the item.
- **Release:** the item's own `release` if set, else the earliest among the Champions who create it, else the launch.
- **Types** are the `TYPES` table at the top of the script: colour (the item's accent on its card, its spotlight and its sheet),
  held or used, the note beside "Effect", and the id of the type's definition in `catechism.html`. A sheet's type badge leads to
  that id once the Catechism has it, and to `#items` until then; `check_roster.js` holds the same table and asks for a sync
  when the id appears.
- **Universe:** the item's `universe` gives its sheet's backdrop, music and universe link; without one the sheet is
  Multiversal. `items.html` is always Multiversal, and a card with a home universe carries `data-backdrop="<universe id>"`:
  while that card is selected the page shows the universe's backdrop, and the music stays where it was.
- **Tags** come from `data/tags.js`; a tag only an item can carry is in `data/item-tags.js` with a category and a definition
  (a name may not be in both files). A filter pill that would match nothing is not written.
- **Pictures:** a picture with no entry in `data/image-credits.js` is not shown and never requested: the card, the spotlight
  and the sheet draw a lettered tile in the type's colour. The build does not depend on any picture file.
- **Found on** (since 2026-12-27, part 1 of the battlefields rework): written once, in the battlefield's file
  (`data/battlefields/<slug>.js`, `items`), and read through `tools/site/battlefield_data.py`. An item's file has no `foundOn`
  (one that has is refused). Since part 2 (2026-12-27) the battlefield sheets are written from the same files by
  `tools/site/sync_battlefields.py` ("Found here" on a sheet), so nothing is typed twice; `battlefields.html` is still the old page.
- **Statuses** (2026-12-24): a status's name in "quotes" on an effect line or a kit card is written as the term a Champion
  sheet draws (`effect()` in `sync_summons.py`, which the summon sheets use too), and `js/term-tips.js` opens its box. See
  "A sheet of one entry" below. Other quoted names (the item's own, "Acid Spill", "Item") stay plain words.
  Since 2026-12-25 the same holds for the one-line rule (`summary`) and the `description` on a sheet (`prose()` in
  `sync_summons.py`). The description is in the page twice (one copy shows at any width), so a term in it is there twice.
  `items.html` and `data/items.js` have no terms: a status name there is plain words.

It stops with nothing written when a file is missing or cut short, a type, universe, tag or battlefield is unknown, or the
creators and the `items` lists disagree. Exit code: 0 in step or written, 1 changes waiting, 2 problems. Run it after changing
an item's file, a kit line that names an item, a Champion's `items`, `data/item-tags.js`, the credit of an item picture or the
Catechism's type ids; then `sync_home.py` when the number of items changed. Run it and `sync_summons.py` after `data/statuses.js`
is regenerated with a status added, renamed or moved to another tier. Its `build(root)` is what `test_items.py` imports.
It borrows `md`, `effect`, `summoner_slots`, `fmt_date` and the tag and link colours from `sync_summons.py`, which writes
`data/summons.js`, the summon sheets and `summons.html` the same way from `data/summons/<slug>.js`.

## sync_enemies.py (Python 3, Node)

    python3 tools/site/sync_enemies.py                    # report only
    python3 tools/site/sync_enemies.py --apply            # write
    python3 tools/site/sync_enemies.py --only the-pirate  # just these sheets; never enemies.html

Writes the enemy sheets (`enemies/<slug>.html`) and then `enemies.html`, whole, in LF (2026-12-25; plan and results: Project
doc `claude/enemies-pages-plan.md`). **Nothing on those pages is written by hand:** edit the data and run it. How to hand an
enemy over: "What an enemy needs" in the Project doc `claude/champion-kit-spec.md`.
- **`data/enemy-roster.js`** (`window.ENEMY_ROSTER`, by hand, like `data/roster.js`): one line per enemy, finished or planned:
  `slug`, `name`, `role`, `universe`, `release`, optional `rank` (`'Boss'` or `'Mini-Boss'`) and `champion`, `finished`. The
  order of the lines does not matter: the pages sort by release, then A to Z (a leading "The" ignored).
- **`data/enemies/<slug>.js`** (`window.ENEMY_DATA`), one per finished enemy, from `data/enemies/_template.js`: `subtitle`,
  `disposition`, `art`, `focus`, `colors`, `summary`, `description`, `quote`, `stats`, `vitals`, `tags`, `modes`,
  `behaviour`, `rewards`, `kit`, `changelog`. Name, role, universe, release and rank are only in the roster line; a file that
  repeats one is refused. No `data/enemies.js` is written: nothing reads one.
- **`data/enemy-tags.js`**: the tags only an enemy can carry (Boss and Mini-Boss, in the Rank category, which only the
  Enemies pages show). Every other tag is from `data/tags.js`.
- **A sheet:** picture and credit, Stats (every stat with a value, zeros included; a stat left out of the file is named in
  one quiet line), Tags; the identity panel (role, universe, disposition and release as badges); the briefing (Behaviour,
  Appears on with the modes, Rewards: a panel with nothing to show is not written); the fixed kit. No Links panel. The
  disposition badge, on the sheet and in the spotlight, leads to its definition in The Catechism (`DISP_IDS`:
  `catechism.html#hostile`, `#neutral-hostile`), and each mode chip to its mode (`MODES`).
- **`enemies.html`:** one card per roster line. A finished enemy's card is a link with a spotlight panel; a planned enemy's
  is a placeholder (see "An index of sheets" below). The count is the finished of all.
- Where an enemy appears, its spawn line, its rule lines and (for an enemy a battlefield holds) its release come from the
  battlefield data since 2026-12-27 (`data/battlefield-roster.js`, `data/battlefields/<slug>.js`, read through
  `tools/site/battlefield_data.py`); an enemy's file has no `appearsOn` and such an enemy's roster line no `release` (either is
  refused). Record: Project doc `claude/battlefields-pages-plan.md`, "Part 1 results".

It stops with nothing written when a file is missing or cut short, a role, universe, tag, mode, battlefield or disposition is
unknown, a `behaviour` line is not a line of the kit, the Rank tag and the roster's `rank` disagree, or The Catechism lacks an
id a chip or badge leads to. Exit code: 0 in step or written, 1 changes waiting, 2 problems. Run it after changing an enemy's
file, a line of `data/enemy-roster.js`, `data/enemy-tags.js`, a tag's definition in `data/tags.js`, the credit of an enemy
picture, a battlefield page's title, or after `data/statuses.js` is regenerated; then `sync_home.py` when a roster line was
added, removed or finished. Its `build(root)` is what `test_enemies.py` imports. It borrows `md`, `prose` (and through it
`status_term`), `fmt_stat`, `fmt_date`, `divider` and the six tag categories from `sync_summons.py`.

## test_link_pages.py (Python 3 + Playwright)

    python test_link_pages.py [--root SITE] [--fonts DIR] [--only layout,music]

All the link pages in a browser (203 checks on 2026-12-25): every link leads somewhere, the same words without JavaScript,
layout from 2000 to 320px, the rail on short windows, missing files and page errors, backdrops, contrast on the real backdrop
layer, keyboard, the phone menu, 40px targets, the music from page to page, and `tips` (2026-12-25): the box a status name
opens on an effect row, through `sheet_tips.py` as on the item and summon sheets, plus what only a link page has: the term
lies in front of the Champion's link that covers its row, so a press on the term keeps the page and a press beside it
still opens the Champion. Whether the pages say what the data says is `tools/roster/check_roster.js`'s
job. Setup as in `tools/roster/README.md`; the browser can't be installed on Tyler's machine's shell, so it runs on a copy in
Claude's workspace.

## test_links_index.py (Python 3 + Playwright)

    python test_links_index.py [--root SITE] [--fonts DIR] [--only layout,search]

`links.html` in a browser: every link leads somewhere and the eight category ids are there, the same words without JavaScript
(and no search box), layout at eleven widths from 2000 to 320px (tiles in a row, every strip full, the right "+N", no word of
a name split), the rail, missing files and page errors, the backdrop, contrast, keyboard and 40px targets, the search (every
Champion by name finds exactly their links; real names; honorary members; Esc and clearing put every tile back; `?q=` and
Back), and the music from the roster to here to a link page. It borrows `test_link_pages.py`'s helpers.

## test_home.py (Python 3 + Playwright)

    python test_home.py [--root SITE] [--fonts DIR] [--only layout,stages]

`index.html` in a browser: every link leads somewhere, the same words without JavaScript, layout at fifteen widths from 2000
to 320px (nothing wider than the window or cut off, the wordmark's two lines the same width, five, three or two tiles in a row
or one row that scrolls, the rail and the stage ending together and fitting a 2000 x 1100 screen, the end clear of the pill and
the credit button), missing files and page errors, contrast on the real pixels, the stage with every Champion backdrop there
is in that Champion's colour (`stages`), keyboard order, headings, names, 40px targets, and the music from the roster to here
to the featured sheet. It borrows `test_link_pages.py`'s helpers and `sync_home.py`'s model.

## test_items.py (Python 3 + Playwright)

    python test_items.py [--root SITE] [--fonts DIR] [--only layout,music] [--pages index|sheets]

The item pages in a browser, in two halves (888 checks on 2026-12-25: 563 on the nine sheets, 325 on `items.html`).
`--pages` runs one half; `--only` takes names from both.

- **The sheets:** `links`, `nojs`, `layout` (eight widths from 2000 to 320px: the 340px side column from 1000px, one column
  under it with the description in "About"), `files` (a picture with no credit is never requested; each sheet shows its own
  universe's backdrop), `contrast` (every sheet top to bottom at 2000 and 390px, then one sheet of each type over each
  universe backdrop), `keys` (headings, names, focus, the phone menu, 40px targets), `music` (off plays nothing; on, a
  Champion's sheet > the item they create > the next item > its creator) and `tips` (the box a status name opens:
  `sheet_tips.py`, which `test_summons.py` and `test_link_pages.py` run too. Every term on every sheet (effect lines, the
  summary, the description) by the mouse at 2000px, by Tab at 1100px
  and by a tap at 390 and 320px shows the status's name, tier, kind, stacking and effect as `data/statuses.js` has them,
  inside the window and clear of its term; Esc and a second tap close it; contrast with each box open; 40px press areas;
  without JavaScript the same words, the tier's colour and no box; both files load. **A term the reader cannot reach**
  is neither tested as if they could nor let off: one inside a closed `<details>` ("Read full description") must not
  take Tab or a press while it is closed, then the group opens it by its `<summary>` and tests it like the rest; one in a
  copy hidden at that width (the description's second copy) must have a twin that shows, the same status in the same
  sentence, and the twin is tested. A term nothing can reach at some width fails).
- **`items.html`:** `links`, `nojs` (nine links, the count 9 / 9, no search, filters or spotlight), `layout` (thirteen widths:
  cards never under 148px or more than six a row, three a row down to 381px and two under it, the type badge never nearer
  than 4px to the universe mark at any width from 320 to 999px (`card_marks.py`), one screen at 2000 x 1100), `files` (the backdrop
  with nothing selected and with an item selected), `contrast`, `keys` (the drawer and the phone's bottom sheet keep Tab
  inside), `filters` (every pill alone and all pairs; Source is a set; search by item, creator and battlefield; the
  address), `select` (a press never scrolls the page and adds no history entry) and `music`.

It borrows `test_link_pages.py`'s helpers and `sync_items.py`'s model. Whether the pages say what the data says is
`check_roster.js`'s job.

## test_summons.py (Python 3 + Playwright)

    python test_summons.py [--root SITE] [--fonts DIR] [--only layout,music] [--pages index|sheets]

The same test for `summons.html` and the summon sheets (731 checks on 2026-12-25: 455 on the eleven sheets, 276 on
`summons.html`), with the same group names as `test_items.py` and `sync_summons.py`'s model. What differs:

- **The sheets:** `layout` also checks that only the stats the summon has are shown; `files` that each sheet shows its
  summoner's own backdrop (the one their Champion sheet shows), credited; `contrast` opens "Read full description" first,
  measures every sheet over its summoner's backdrop, then one sheet over each of the ten universe backdrops, which a summoner
  without a backdrop of their own would get; `music` goes a Champion's sheet > their summon > the next summon and back.
- **`summons.html`:** `nojs` (eleven links, the count 11 / 11); `layout` (cards in roster order, three a row on phones down
  to 347px and two under it, the role badge never nearer than 4px to the universe mark, tried with all nine roles
  (`card_marks.py`)); `files` (nothing selected shows the Multiversal backdrop, a selected summon its summoner's);
  `filters` (search by every summon's name and every summoner's name).

**A test copy needs all of `audio/champion-themes/`,** not only the tracks of the pages under test: `test_home.py` plays
Spider-Man's theme, the roster's scripts Thor's, Goku's, Loki's and Vegeta's, and the music halves here a creator's.
Without the files a music test says so and is skipped.

## test_enemies.py (Python 3 + Playwright)

    python test_enemies.py [--root SITE] [--fonts DIR] [--only layout,music] [--pages index|sheets]

The enemy pages in a browser, in two halves (879 checks on 2026-12-25: 379 on the sheets, 500 on `enemies.html`).
`--pages` runs one half; `--only` takes names from both.
- **The sheets:** links; the same words without JavaScript; layout at ten widths from 2000 to 320px (the briefing's row, the
  phone's order); contrast on the real pixels, with the description open and over each universe backdrop; keyboard, headings
  and 40px targets; the music; the `tips` group (`sheet_tips.py`).
- **`enemies.html`:** links; no JavaScript (and no planned card drawn before the script runs); layout at 15 widths with the
  switch on and off, with `card_marks.py` for all nine roles; contrast; keyboard (no placeholder is ever a Tab stop);
  `filters` (every pill alone and every pair, with the switch on and off; the switch in the address and in localStorage;
  search by name, battlefield and mode); `select` (pressing a card never scrolls; a placeholder does nothing); the music.
- **Made-up pages.** One finished enemy cannot show a Rewards panel, previous / next, a lettered tile, an enemy with no
  battlefield, or the filters telling enemies apart. So the test draws two made-up sheets and a made-up index (two more
  finished enemies) with `sync_enemies.py` from a changed copy of the model, and serves them only to the browser. Nothing is
  written to the site.

Whether the pages say what the data says is `check_roster.js`'s job. Its damaged copies are in
`Claude outputs/enemies-pages/build/part3/`: `damage_test1.py` (the roster, the data file, the tag file, the sheet, the
battlefield page) and `damage_test2.py` (`enemies.html`, the shared script and stylesheets, the home page's count).

## test_bar_pages.py (Python 3 + Playwright)

    python tools/site/test_bar_pages.py [--only bar,menu,keys,nojs] [--pages champions/goku.html,battlefields.html]

The site bar on the pages that have no test of their own (2026-12-25; record: Project doc `claude/site-bar-sheets-plan.md`):
the 40 Champion sheets and the 4 battlefield pages (`battlefields.html`, hand-written until its rework, and `battlefields/*.html`,
written by `sync_battlefields.py` since 2026-12-27; `battlefield-template.html` was deleted that day). Setup as `test_link_pages.py`.
9 checks, 8 of them over all 44 pages:

- `bar` at 2000, 1040, 1039 and 390px: nothing fails to load, the bar is first and as wide as the window, the page starts under
  it, its section is marked, the links are on one row down to 1040px and behind the Menu button under that
- `menu` at 390px: every link in the open menu can be pressed (a Champion sheet's sticky form bar stays under it), Esc and a
  press outside close it
- `keys` at 2000 and 390px: the first Tab shows the skip link, and it leads past the bar into the content
- `nojs`: the bar is there and its menu opens; a Champion stub says where its content lives

`KNOWN_WIDE` in the script lists a page that was wider than a phone's window before it had the bar (`the-backrooms.html`:
one obstacle tag does not wrap). It is printed as a note, not failed; the bar itself must still fit. When the page is fixed the
test asks for the entry to be taken out.

## card_marks.py (Python 3 + Playwright)

Not run by itself: `test_items.py`, `test_summons.py` and `tools/roster/cardmarks.py` call it (2026-12-25; record: Project doc
`claude/phone-cards-plan.md`). One rule for the three pages with cards: on a phone the universe mark (top left) and the badge
(top right) are never nearer than 4px (`MIN_ROOM`), whatever the badge says.

- It writes every label the page can show (the nine roles, the five item types) into every card's badge in turn, at every
  width from 320 to 430px and every 10px from there to 999px, and measures the space between mark and badge. So a label no
  card carries today is tested too.
- It also checks the number of cards a row either side of the width where the page goes to two a row (`two_under`: 347px on
  the role pages, 381px on `items.html`, whose "CONSUMABLE" is the longest badge).
- The three steps are in the stylesheets: `css/champions-roster.css` (the tight step for the role badges),
  `css/entity-index.css` (two a row on `summons.html`), `css/items-index.css` (both steps for the type badges) and
  `js/champions-roster.js` (`MQ_NARROW`: the Champions page counts its columns in script).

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

### An index of sheets, on the Champions page's frame

`summons.html`, `items.html` and `enemies.html`. Each is written whole by its own script:

- `css/site-bar.css`, `css/champions-roster.css` (the frame: header, toolbar, filter rail, card, spotlight),
  `css/entity-index.css` (what the two pages share: the layout by width, one spotlight panel per entry shown by `:target`, the
  phone's bottom sheet, the rules for no JavaScript), then the page's own (`css/summons-index.css`, `css/items-index.css`,
  `css/enemies-index.css`: the section's colour and what only its cards have). Never `css/site.css`. Since 2026-12-25
  `css/entity-index.css` also holds what `items.html` and `enemies.html` both draw: the lettered tile for an entry with no
  credited picture (`.it-tile`), the "where" line under a card's name with its pin (`.it-src`, `.it-map`) and the spotlight's
  battlefield rows (`.it-rows`). The classes keep their `it-` names
- `<body class="entity-index <page>-index">` with no `data-page`: `js/entity-index.js` defines `ARCHIVE_PAGE_ENTRY` itself
- the two site bar markers, an entry in `PAGES`, and `<main id="main" tabindex="-1">`
- `js/entity-index.js`, then `js/site-page.js` and `lore/archive-shell.js` last. The script holds nothing about a page; the
  page declares it (the script's header has the full list):
  - `#roster-layout`: `data-entity` (the page is `<entity>.html`), `data-noun` and `data-nouns` (the count, "No item matches.")
  - `#flat-grid`: `data-search`, the cards' `data-` attributes the search box looks in (`name by on` on `items.html`)
  - each `.filter-sec`: `data-sec` (its pills carry `data-k`; the address is `?<sec>=`), `data-match` (`any` or `all` of the
    pressed pills) and, when the card's attribute has another name, `data-attr`. A card can hold several values for a
    group, with "|" between them
  - each `.card-cell`: `data-id`, `data-name`, an attribute per group, and for the backdrop while it is selected either
    `data-champion` (that Champion's own backdrop: a summon's summoner) or `data-backdrop` (a universe id: an item's home
    universe; empty for none). The page's universe stays Multiversal, so a press never changes the music
  - one spotlight panel per entry, each after `<i class="sp-at" id="<slug>" hidden>`: the address is `items.html#medkit`,
    and because that element is hidden a press never scrolls the page
  - the ids the script reads (`RESERVED` at the top of `sync_items.py` lists them); no entry's slug may be one of them
- every card, pill, count and panel is in the HTML: the script loads no data, and without it every card is a link to its sheet
- **planned entries and the Finished only switch** (`enemies.html`, 2026-12-25; a page without planned entries leaves all of
  this out and behaves as before):
  - a planned entry's card is `<div class="card-cell is-ph">` holding a `.champion-card.is-placeholder` with no link, no
    button and no Tab stop. A card with no link in it is never selected and has no spotlight panel; it carries only
    `data-name` and the attributes of the groups it counts for (role and universe)
  - the switch is `#finished-toggle`, the Champions page's own button and words, on as written. On: planned cards are
    hidden and every pill counts finished entries. Off: they are shown and counted
  - a pill that only planned entries match is written `[hidden]` with a count of 0; the script shows it while the switch is
    off. A pill that nothing matches is not written
  - `css/entity-index.css` draws planned cards only while `#roster-layout` carries `data-all`, which the script sets with
    the switch off, so nothing flashes while the page loads. Without JavaScript every card is shown
  - the switch's state is `?fin=0` in the address while it is off, and the last choice in localStorage under
    `cue-<entity>` (`cue-enemies`); the address wins. The Champions page keeps its own under `cue-roster`

### A sheet of one entry, on the Champion sheet's layout

A summon sheet or an item sheet: `css/site-bar.css`, `css/champion-sheet.css` (the layout and the ability card; it imports
`css/term-tips.css`, the term and the box it opens, so no sheet has a line for that file),
`css/entity-sheet.css` (shared: solid chips over the backdrop, the wide identity panel, the phone's order, 40px targets), then
`css/summon-sheet.css` or `css/item-sheet.css`; `<body class="entity-sheet <kind>-sheet" data-page data-universe style="--accent">`
(a summon sheet also carries `data-champion`, for its summoner's own backdrop); the site bar; then four scripts, in this
order: `data/statuses.js`, `js/term-tips.js`, `js/site-page.js` and the shell last. No script or style of its own.

**An enemy sheet** (2026-12-25) is the same, with `css/enemy-sheet.css` and
`<body class="entity-sheet enemy-sheet" data-page="enemy" data-universe data-enemy style="--accent">`. What it has of its own:
the briefing, `<div class="en-brief has-2">` (or `has-3` with Rewards), a row of panels across the main column before the
kit; under 1000px `display: contents` and `order` put only Appears on before the kit, with Behaviour and Rewards after it.
It has no Links panel, and of its badges only the disposition is a link. A quoted status is a term in kit lines, Behaviour
lines, rule lines, a reward, the summary and the description. "Read full description" (`.ss-more`) is in
`css/entity-sheet.css`, shared with the summon sheets.

**Status names open a box** (2026-12-24; plan and results: Project doc `claude/sheet-tooltips-plan.md`). A quoted name that
is in `data/statuses.js` is written into the page as the element a Champion sheet draws, inside its quote marks:
`"<span class="cs-term cs-term--status" tabindex="0" data-term="status" data-name="Burn" style="--tc:#5fd189">Burn</span>"`.
`js/term-tips.js` is the box itself, taken out of `js/champion-sheet.js`: hover, keyboard focus, tap to pin, a second tap or
Esc to close, where it sits. It reads the tier, the stacking and the effect from `data/statuses.js`, so a status's wording is
right the moment that file is regenerated; only the name and the tier's colour are in the page, and `check_roster.js` asks
for a sync when either changes. The six tier colours are `TIERS` in `js/term-tips.js`, with a copy in `sync_summons.py`
(`TIER_COLORS`) that the check compares. Without JavaScript the name keeps its tier-coloured dotted underline and nothing
opens. On phones a term has the 40px press area a link's name has (`css/entity-sheet.css`). Champion sheets load the same
file on the line before `js/champion-sheet.js`, which hands it what its other kinds of term say (`TermTips.add`) and what
pressing a form's name does (`TermTips.onGo`). A link's name on a summon sheet is still a link with no box.

**Since 2026-12-25** (the same plan doc, "Results, what was left"):
- **Where a status is a term:** on a sheet, in an effect line, a kit card, the summary and the description. Not in a summon's
  quote, not in a changelog, and never on `items.html` or `summons.html`. `check_roster.js` fails a term anywhere else.
- **One writer:** `status_term(name, shown, tier)` in `sync_summons.py` is the only place the term's markup is written.
  `effect()` (an effect line: statuses, and links on a summon sheet) and `prose()` (a summary or a description: statuses
  only) call it, `sync_items.py` goes through them, and `tools/roster/sync_link_pages.py` imports it for the link pages'
  effect rows.
- **The styles are `css/term-tips.css`,** taken out of `css/champion-sheet.css`, which imports it on its first line (an
  `@import` after a rule is ignored, and `check_roster.js` checks the place). Champion, item and summon sheets get it that
  way; a link page loads it with a `<link>` of its own. The file reads no token of the page it is on, so the box is the same everywhere:
  its small grey text is `#8b919c` (5.2:1), where a Champion sheet's `--dim` gave 4.48:1.
- **A link page** (`links/*.html`) loads `css/site.css`, `css/term-tips.css`, `css/link-page.css`, and the same four scripts
  as a sheet. An effect row is covered by its Champion's link, so `css/link-page.css` puts the term in front of it
  (`.fx .cs-term`), with the 40px press area at 820px and under. `links.html` has no effect rows and loads none of this.

### Only the bar, on a page that keeps its own look

`champions.html` is the example. The Champion sheets and the battlefield pages took it the same way on 2026-12-25:

- a Champion stub (`champions/<slug>.html`) loads `css/site-bar.css` before `css/synergies.css` and `css/champion-sheet.css`,
  holds the bar as the first thing in the body, and loads `js/site-page.js` between `js/champion-sheet.js` and
  `lore/archive-shell.js`. `js/champion-sheet.js` puts the sheet after the bar and writes `<main class="cs-right" id="main"
  tabindex="-1">`. The sheet's two dialogs (Synergies, the Wardrobe) cover the bar and keep Tab inside themselves; like the
  rest of the sheet behind them, the bar is not made inert
- a battlefield page is hand-written with its own `<style>`: `css/site-bar.css` on the line before it, no padding on `body`
  (the sheet's wrapper has it, so the bar runs the full width), `id="main" tabindex="-1"` on the wrapper (`.sheet`: the name
  and description sit above `<main>`; `.container` on `battlefields.html`), `js/site-page.js` as the last script. That is
  `battlefields.html` alone since 2026-12-27: a battlefield sheet is written whole by `sync_battlefields.py` from a line of
  `data/battlefield-roster.js` and a file from `data/battlefields/_template.js`, never from a copied page

What any such page needs:

- `css/site-bar.css`, then the page's own stylesheet. It styles nothing outside `.skip-link` and `.site-bar` and brings its own
  colours, so neither side can change the other
- the two site bar markers as the first thing in the body, an entry in `PAGES`, and `<main id="main" tabindex="-1">`. The bar
  brings the skip link: take the page's own out
- `js/site-page.js` for the phone menu (Esc, a press outside), after the page's own scripts. A page that defines
  `ARCHIVE_PAGE_ENTRY` itself has no `data-page` on `<body>`
- anything sticky at the top needs a `z-index` under 30, or it covers the open menu
- a page with dialogs makes `.site-bar` inert with the rest, and an Esc of its own waits while `.site-menu` is open
