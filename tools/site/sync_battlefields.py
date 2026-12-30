#!/usr/bin/env python3
"""
sync_battlefields.py - writes the battlefield sheets and battlefields.html from the data (2026-12-27; the index 2026-12-29)
Plan: Project doc claude/battlefields-pages-plan.md (the sheets: part 2; battlefields.html: part 4).

  python3 tools/site/sync_battlefields.py                        report only; writes nothing
  python3 tools/site/sync_battlefields.py --apply                write
  python3 tools/site/sync_battlefields.py --only the-backrooms   just these sheets (or several: a,b); battlefields.html is left alone
  --root SITE                                                    work on another copy of the site

Every sheet and the index are written whole, in LF; nothing on them is written by hand. To change one, change the data:
  which battlefields exist; name, universe, release   its line in data/battlefield-roster.js
  place, tagline, picture, backdrop, description,
  quote, modes, the map (floors, rows, height),
  obstacles, items, enemies, Stage Rules, areas,
  pairs, changelog                                    data/battlefields/<slug>.js (new ones start from data/battlefields/_template.js)
  every number, each obstacle's count, an item's
  spawn text, the floor labels, the features, the
  order (previous / next), the kinds and colours      worked out by tools/site/battlefield_data.py, which this script reads everything through
  an item's name, picture and sheet; an enemy's       data/items/<slug>.js; data/enemy-roster.js and data/enemies/<slug>.js
  a mode's colour and where its chip leads            MODES in tools/site/battlefield_data.py
  the universe's title, colour, mark, backdrop        lore/data/archive-index.js + lore/data/ambience.js
  the theme: title, original, credit                  the track `battlefield-<slug>` in lore/data/ambience.js (none: no Theme box)
  the art credit                                      data/image-credits.js (a picture with no entry is not shown)
It writes battlefields/<slug>.html: css/site-bar.css + css/champion-sheet.css (the ability card, and through it css/term-tips.css)
+ css/entity-sheet.css + css/enemy-sheet.css (the pieces it borrows from the other sheets: badges, mode chips, previous / next, the
entity row) + css/battlefield-sheet.css; the site bar as sync_site_bar.py stamps it; then data/statuses.js and js/term-tips.js (the
box a status name opens), js/battlefield-sheet.js (cards fold on a phone), js/theme-box.js, js/site-page.js and the Archive's shell
last. No script or style of its own.

A sheet, top to bottom ("Map first"): the header (breadcrumb, previous / next among finished battlefields, the picture, the name
in the universe's colour, "place - tagline", the universe and release badges, Fought in, Theme); the stage (the map beside
"On this map" and "Found here"); Stage Rules; Obstacles & Terrain (a card an obstacle, grouped by kind); About this place
(description, quote, credit, Layout, Features); the changelog when the file holds an entry. Only what a battlefield has is written.

The map: one <svg> a floor, one <path> a kind of tile, every path with a <title> (its hover name). A panel is 12 units; a tile is
drawn 10 wide ("M<12x> <12y>h9v9h-9z" in a group moved by 1.5, with a stroke of 1). Height: every panel at a height other than 0
is drawn as ground of that height (a lighter or darker tile), and whatever stands on it is drawn smaller on top of it
("...h6v6h-6z" in a group moved by 3), so that ground shows around it. Then a thin border round a sealed floor, the areas a Stage
Rule names (outlines, shown from their chips), and the marks: a letter once a run of joined panels, an item's number (a diamond
on a random item panel), A and B, ! on an enemy spawn, + and - on raised and sunken floor, a pair's number beside the letter of
two Access Points that lead to each other. Marks are drawn only when a letter would be 10px or more (css/battlefield-sheet.css); wherever they are not, at any width, the
Zoom button is there (part 4), and Zoom draws the map at 23px a panel inside a sideways scroll.
Floors are tabs (radio buttons), Zoom is a checkbox and the highlight is :has(): none needs a script. The stylesheet holds the
highlight's rules for a fixed number of things (SLOTS below); a map with more is refused.

A status's name in quotes (a name in data/statuses.js) is the term a Champion sheet draws, in an obstacle's lines, a Stage Rule
and the description: sync_summons.py's prose(), which writes it through status_term(). Run this again when a status is added,
renamed or changes tier. The lines are the data's, verbatim.
battlefields.html (the index, written after the sheets): the Champions page's frame as summons.html, items.html and enemies.html
have it: css/site-bar.css + css/champions-roster.css + css/entity-index.css + css/battlefields-index.css; js/entity-index.js,
js/theme-box.js, js/site-page.js and the shell. One card a line of the roster, by release then A to Z (a leading "The" ignored;
"With its mode" last): a finished battlefield's card (its picture, its universe's mark, its name, "36 x 20 . 1 floor"; a link to its
sheet, and a press shows its spotlight panel) or a planned one's placeholder (dashed and grey: not a link, not a Tab stop, no panel;
shown while "Finished only" is off). A spotlight panel a finished battlefield: picture and credit, place, universe and release,
Open sheet, the tagline, Map (each floor small, no letters: the sheet's own tiles), Fought in, Found here, Layout, Features, Theme.
The filter: Universes (any), Fought in (any), Features (all); a pill only planned battlefields match is written hidden (the script
shows it while the switch is off) and one nothing matches is not written. The search looks in a card's name and in what is found
there (data-name, data-found). A card's data-backdrop is the battlefield's own backdrop, else its universe's id: pressing the card
shows it, and the music stays Multiversal's unless the Theme box is pressed.
If the data has a problem (battlefield_data.py lists it), nothing is written.
Exit code: 0 in step (or written), 1 changes waiting (report only), 2 problems.
Needs Node, to read the data files.
"""
import html, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import sync_site_bar
import battlefield_data as BD     # the roster and the files, worked out: the one reader of the battlefield data
import sync_summons as SS        # the helpers that are not about summons: md, prose (and through it status_term), fmt_date, letter
from sync_summons import E, A, md, fmt_date

ROSTER = BD.ROSTER
INDEX = "battlefields.html"
INDEX_STYLES = ["css/site-bar.css", "css/champions-roster.css", "css/entity-index.css", "css/battlefields-index.css"]      # entity-index: shared with summons.html, items.html and enemies.html
INDEX_SCRIPTS = ["js/entity-index.js", "js/theme-box.js", "js/site-page.js", "lore/archive-shell.js"]
SECTION = "#6bb4ff"              # the Battlefields section's colour (css/home.css)
SUBTITLE = "The stages Champions fight on, each with its own ground, obstacles and rules."
NOJS = "Search, the filters, the Finished only switch and the spotlight need JavaScript. Every finished battlefield\u2019s card opens its sheet."
HINT = "Click a battlefield to see it here."
SWITCH_TITLE = "Show only battlefields whose sheets are finished"
PLANNED = ", sheet not built yet"   # what a placeholder card says after its name, to a screen reader (the Champions and Enemies pages' words)
NO_DATE = "With its mode"        # a roster line with no release: its placeholder says so under the name, and it is sorted last
NO_PICTURE = "No picture yet"
PH_ACCENT = "#b4b8c0"            # a placeholder card's grey (css/champions-roster.css)
# ids battlefields.html uses itself: a battlefield's slug is its spotlight's id, so it may not be one of them
INDEX_RESERVED = {"main", "toolbar", "search", "filter-toggle", "filter-count", "finished-toggle", "count", "total", "roster-layout", "filter-panel", "filters-title", "clear-filters", "filter-close",
                  "filter-find", "filter-find-none", "active-chips", "flat-grid", "no-results", "clear-everything", "spotlight", "scrim", "battlefields-status"}
STYLES = ["css/site-bar.css", "css/champion-sheet.css", "css/entity-sheet.css", "css/enemy-sheet.css", "css/battlefield-sheet.css"]
SCRIPTS = ["data/statuses.js", "js/term-tips.js", "js/battlefield-sheet.js", "js/theme-box.js", "js/site-page.js", "lore/archive-shell.js"]
CATECHISM = "catechism.html"
LAUNCH = BD.LAUNCH
PANEL = "#14161a"                # the panels' surface: the name is written on it in the universe's colour
U = 12                           # units a panel in a floor's <svg>
# what css/battlefield-sheet.css holds highlight rules for: a map with more of one is refused
SLOTS = dict(obstacles=24, enemies=4, areas=8, floors=6, up=3, down=2)
# ids the sheet uses itself: an obstacle's id (its name as a slug) may not be one of them
RESERVED = {"main", "map", "rules", "obstacles", "about", "changelog"} | {"bf-f%d" % n for n in range(1, SLOTS["floors"] + 1)}
SUP = "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079"          # a pair's number beside a letter: D¹
MODE_LABEL = "%s: what this mode is, in The Catechism"
FOUGHT = "Fought in"
ZOOM = "Zoom"
MORE = "About this place"
WHAT = "What it does"            # the row that folds a card's lines on a phone
NOTE_HEIGHT = "What stands on raised or sunken ground is drawn smaller, with that ground around it."
NOTE_PAIRS = "A small number beside a letter pairs the Access Points that lead to each other."
THEME_HINT = "Play theme: %s"

READ = r"""
const fs = require('fs'), path = require('path'), vm = require('vm'), root = process.argv[1];
const ctx = { console }; ctx.window = ctx;
ctx.document = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
vm.createContext(ctx);
const load = (rel) => vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel });
const has = (rel) => fs.existsSync(path.join(root, rel));
['data/statuses.js', 'lore/data/ambience.js', 'lore/data/archive-index.js', 'data/image-credits.js'].forEach(load);
['data/battlefield-roster.js', 'data/enemy-roster.js'].forEach((f) => { if (has(f)) load(f); });
const each = (dir) => (has(dir) ? fs.readdirSync(path.join(root, dir)) : []).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort();
['data/battlefields', 'data/items', 'data/enemies'].forEach((d) => each(d).forEach((f) => load(d + '/' + f)));
const amb = ctx.ARCHIVE_AMBIENCE || {}, idx = ctx.ARCHIVE_INDEX || {}, CR = ctx.IMAGE_CREDIT;
const cred = (p) => ({ html: CR.html(p, { none: 'cs-uncredited' }), known: !!CR.get(p), there: typeof p === 'string' && has(p) });
const credits = {}, items = {}, enemies = {}, tracks = {};
Object.values(ctx.BATTLEFIELD_DATA || {}).forEach((s) => ['art', 'backdrop'].forEach((k) => { if (s && typeof s[k] === 'string') credits[s[k]] = cred(s[k]); }));
Object.keys(ctx.ITEM_DATA || {}).forEach((id) => { const s = ctx.ITEM_DATA[id] || {}; items[id] = { name: s.name || id, art: s.art || '', shown: !!(s.art && cred(s.art).known && cred(s.art).there) }; });
(Array.isArray(ctx.ENEMY_ROSTER) ? ctx.ENEMY_ROSTER : []).forEach((r) => { const s = (ctx.ENEMY_DATA || {})[r.slug] || {};
  enemies[r.slug] = { name: r.name, finished: r.finished === true, art: s.art || '', shown: !!(s.art && cred(s.art).known && cred(s.art).there) }; });
(amb.tracks || []).forEach((t) => { tracks[t.id] = { title: t.title || '', original: t.original || '', by: t.by || '', work: t.work || '', year: t.year || '' }; });
process.stdout.write(JSON.stringify({ credits, items, enemies, tracks, current: idx.current || null,
  statuses: Object.fromEntries(Object.keys(ctx.STATUSES || {}).map((n) => [n, ctx.STATUSES[n].tier])),      // a status's name > its tier
  universes: (idx.universes || []).concat(amb.universes || []).map((u) => ({ id: u.id, title: u.title || null, color: u.color || null, emblem: u.emblem || null, backdrop: !!u.backdrop })) }));
"""


def read(root):
    run = subprocess.run(["node", "-e", READ, str(root)], capture_output=True)
    if run.returncode: sys.exit("Could not read the data files:\n" + run.stderr.decode("utf-8", "replace"))
    return json.loads(run.stdout.decode("utf-8"))

def letters(name): return "".join(w[0] for w in re.sub(r"(?i)^the\s+", "", name).split()[:2] if w[:1].isalnum()).upper()
def vkey(v): return [int(x) for x in re.findall(r"\d+", v or "")]
def readable(colour, on=PANEL):
    """A colour as text on a panel: itself when it reads at 4.5:1, otherwise mixed with white, a hundredth at a time, until it does (as the home page does)."""
    for t in range(101):
        c = BD.mix(colour, "#ffffff", t / 100)
        if BD.contrast(c, on) >= 4.5: return c
    return "#ffffff"
def level_name(lv): return "%s ground (%s%d)" % ("Raised" if lv > 0 else "Sunken", "+" if lv > 0 else "\u2212", abs(lv))
def level_colour(lv):
    """The floor at a height: the table's colour for +1 and -1; a higher or lower level is a step lighter or darker again."""
    base = BD.HEIGHT["+" if lv > 0 else "-"][1]
    return BD.mix(base, "#ffffff" if lv > 0 else "#000000", min(.66, .22 * (abs(lv) - 1)))
def level_slot(lv): return "l%s%d" % ("p" if lv > 0 else "m", abs(lv))
def level_mark(lv): return ("+" if lv > 0 else "\u2212") + (str(abs(lv)) if abs(lv) > 1 else "")
def footprint(o):
    fp, note = o["footprint"], o.get("note")
    if fp == "varies": return "%s (%s)" % (o["count_text"], note) if note else "Varies"
    size = "1 panel" if fp == [1, 1] else "%d \u00d7 %d panels" % tuple(fp)
    return "%s (%s)" % (size, note) if note else size
def fields(o):
    """An obstacle's fields, as its card shows them: Footprint, HP or Integrity, Blocks, then the file's own."""
    out = [("Footprint", footprint(o))]
    if "hp" in o: out.append(("HP", "Indestructible" if o["hp"] is None else "{:,}".format(o["hp"])))
    if "integrity" in o: out.append(("Integrity", str(o["integrity"])))
    if "blocks" in o: out.append(("Blocks", ", ".join(o["blocks"]) or "Nothing"))
    return out + [(k, v) for k, v in o.get("fields") or []]
def runs(rows, ch):
    """The joined groups of one character's panels (side by side or one above the other), each with the panel nearest its middle."""
    R, C, seen, out = len(rows), len(rows[0]), set(), []
    for y in range(R):
        for x in range(C):
            if rows[y][x] != ch or (y, x) in seen: continue
            todo, grp = [(y, x)], []; seen.add((y, x))
            while todo:
                p = todo.pop(); grp.append(p)
                for q in ((p[0] + 1, p[1]), (p[0] - 1, p[1]), (p[0], p[1] + 1), (p[0], p[1] - 1)):
                    if 0 <= q[0] < R and 0 <= q[1] < C and rows[q[0]][q[1]] == ch and q not in seen: seen.add(q); todo.append(q)
            cy, cx = sum(p[0] for p in grp) / len(grp), sum(p[1] for p in grp) / len(grp)
            out.append((sorted(grp), min(sorted(grp), key=lambda p: (p[0] - cy) ** 2 + (p[1] - cx) ** 2)))
    return out


def build(root):
    """Everything the sheets say, worked out from the data. Returns (model, problems)."""
    root = Path(root).resolve()
    BF, problems = BD.build(root)
    D = read(root)
    title, ucolor, emblem = {}, {}, {}
    for u in D["universes"]:
        for k, into in (("title", title), ("color", ucolor), ("emblem", emblem)):
            if u.get(k) and u["id"] not in into: into[u["id"]] = u[k]
    kind_order = [k[0] for k in BD.KINDS]; kind_colour = {k[0]: k[2] for k in BD.KINDS}; kind_id = {k[0]: k[1] for k in BD.KINDS}
    fixed = {f[1]: f for f in BD.FIXED}; modes = {m[0]: m for m in BD.MODES}; hover = dict(BD.FEATURES)
    cat = (root / CATECHISM).read_text(encoding="utf-8") if (root / CATECHISM).is_file() else ""
    backdrops = {u["id"] for u in D["universes"] if u.get("backdrop")}
    done = [b for b in BF["fields"] if b["finished"] and b.get("floors")]
    sheets = []
    for pos, b in enumerate(done):
        sid, at = b["slug"], "%s/%s.js: " % (BD.DIR, b["slug"])
        bad = lambda msg, at=at: problems.append(at + msg)
        u = b["universe"]; rel = b["release"]; v = rel["version"] if rel else ""
        came = bool(D["current"]) and bool(v) and vkey(v) <= vkey(D["current"])
        release = dict(text="With its mode", upcoming=True, date="") if not rel else dict(
            text="Launch \u00b7 %s" % LAUNCH if v == LAUNCH else ("Added in " if came else "Coming in ") + v, upcoming=v != LAUNCH and not came, date=fmt_date(rel.get("date")))
        cred = D["credits"].get(b["art"]) or dict(html="", known=False, there=False)
        if cred["known"] and not cred["there"]: bad("%s has a credit in data/image-credits.js but the file does not exist" % b["art"])
        for m in b["modes"]:
            if not re.search(r'\bid="%s"' % re.escape(modes[m][2]), cat): bad('%s has no id="%s" (where the %s chip leads)' % (CATECHISM, modes[m][2], m))
        # the obstacles, in the order of their cards: by kind, then as the file has them
        obst = sorted(b["obstacles"], key=lambda o: kind_order.index(o["kind"]) if o.get("kind") in kind_order else 99)
        if len(obst) > SLOTS["obstacles"]: bad("%d obstacles: css/battlefield-sheet.css holds highlight rules for %d a map (add rules there and raise SLOTS)" % (len(obst), SLOTS["obstacles"]))
        for n, o in enumerate(obst):
            o["slot"] = "o%d" % (n + 1); o["colour"] = BD.colour_of(kind_colour.get(o.get("kind"), "#8b93a1"), o.get("tone")); o["ink"] = BD.ink(o["colour"])
            o["kind_href"] = "%s#%s" % (CATECHISM, kind_id[o["kind"]]) if o.get("kind") in kind_id and re.search(r'\bid="%s"' % kind_id[o["kind"]], cat) else ""
            if o.get("id") in RESERVED: bad("obstacle %s: its id, %s, is one the sheet uses itself (give the obstacle another name)" % (o["name"], o["id"]))
        by_key = {o["key"]: o for o in obst if o["key"]}; by_id = {o["id"]: o for o in obst}
        # what is found here: items, then enemies; each with the tiles a row points at
        found = []
        for i in b["items"]:
            it = D["items"].get(i["item"]) or dict(name=i["item"], art="", shown=False)
            giver = by_id.get(i["giver"]) if i["how"] == "from" else None
            tile = (dict(slot=giver["slot"], colour=giver["colour"], ink=giver["ink"], text=giver.get("letter") or "") if giver else
                    dict(slot="i%d" % i["number"] if i["how"] == "panels" else "ir", colour=fixed["item"][3], ink=BD.ink(fixed["item"][3]), text=str(i["number"]) if i["how"] == "panels" else "\u25c6"))
            found.append(dict(what="Item", id=i["item"], name=it["name"], href="items/%s.html" % i["item"], art=it["art"], shown=it["shown"], letters=letters(it["name"]), spawn=i["spawn"], tile=tile,
                              number=i.get("number")))
        keyed = [e for e in b["enemies"]]
        if len(keyed) > SLOTS["enemies"]: bad("%d enemies: css/battlefield-sheet.css holds highlight rules for %d a map" % (len(keyed), SLOTS["enemies"]))
        for n, e in enumerate(keyed):
            en = D["enemies"].get(e["enemy"]) or dict(name=e["enemy"], art="", shown=False, finished=False)
            e["slot"] = "e%d" % (n + 1)
            found.append(dict(what="Enemy", id=e["enemy"], name=en["name"], href="enemies/%s.html" % e["enemy"] if en.get("finished") else "", art=en["art"], shown=en["shown"], letters=letters(en["name"]), spawn=e["spawn"],
                              tile=dict(slot=e["slot"], colour=fixed["enemy"][3], ink=BD.ink(fixed["enemy"][3]), text="!")))
        enemy_of = {(e["key"] or "!"): e for e in keyed}
        item_of = {str(i["number"]): i for i in b["items"] if i["how"] == "panels"}
        areas = (b["areas"] or {}).get("list", [])
        if len(areas) > SLOTS["areas"]: bad("%d areas: css/battlefield-sheet.css holds outline rules for %d a map" % (len(areas), SLOTS["areas"]))
        for n, a in enumerate(areas): a["slot"] = "a%d" % (n + 1)
        if len(b["floors"]) > SLOTS["floors"]: bad("%d floors: css/battlefield-sheet.css holds tab rules for %d" % (len(b["floors"]), SLOTS["floors"]))
        for lv in b["levels"]:
            if lv > SLOTS["up"] or lv < -SLOTS["down"]: bad("a panel at height %+d: css/battlefield-sheet.css holds rules for +%d to -%d" % (lv, SLOTS["up"], SLOTS["down"]))
        pair_at = {}
        for p in b["pairs"]:
            for e in (p["a"], p["b"]): pair_at[(e[0], e[2], e[1])] = p["number"]
        if len(b["pairs"]) > 9: bad("more than nine pairs")
        # the fixed tiles this map uses, for the key under it
        text = "".join(r for f in b["floors"] for r in f["rows"])
        key = []
        def key_tile(fid, slot, mark):
            c = fixed[fid][3]; key.append(dict(slot=slot, colour=c, ink=BD.ink(c), text=mark, name=fixed[fid][2]))
        if "A" in text: key_tile("spawn-a", "sa", "A")
        if "B" in text: key_tile("spawn-b", "sb", "B")
        if any(c in text for c in "123456789"): key_tile("item", "it", "#")
        if "?" in text: key_tile("item-random", "it", "\u25c6")
        if any(k in text for k in enemy_of): key_tile("enemy", "en", "!")
        for lv in sorted([l for l in b["levels"] if l > 0]) + sorted([l for l in b["levels"] if l < 0], reverse=True):
            c = level_colour(lv); key.append(dict(slot=level_slot(lv), colour=c, ink=BD.ink(c), text=level_mark(lv), name=level_name(lv)))
        stands_high = any(f["height"][y][x] != "." and f["rows"][y][x] not in "._" for f in b["floors"] for y in range(f["h"]) for x in range(f["w"]))
        notes = ([NOTE_HEIGHT] if stands_high else []) + ([NOTE_PAIRS] if b["pairs"] else [])
        track = D["tracks"].get(b["track"]) if b["track"] else None
        m = dict(b, id=sid, pos=pos + 1, of=len(done), prev=done[(pos - 1) % len(done)]["slug"], next=done[(pos + 1) % len(done)]["slug"],
                 universe_title=title.get(u) or str(u), universe_color=ucolor.get(u) or "#8b919c", emblem=emblem.get(u) or "", accent=readable(ucolor.get(u) or "#8b919c"),
                 release=release, credit=cred["html"], shown=bool(b["shown"]), letters=letters(b["name"]),
                 modes=[dict(name=x, color=modes[x][1], href="%s#%s" % (CATECHISM, modes[x][2])) for x in b["modes"]],
                 theme=dict(id=b["track"], title=track["title"], original=track["original"], by=" \u00b7 ".join(x for x in (track["by"], track["work"]) if x) + (" (%s)" % track["year"] if track["year"] else "")) if track else None,
                 obstacles=obst, by_key=by_key, found=found, enemy_of=enemy_of, item_of=item_of, area_list=areas, area_noun=(b["areas"] or {}).get("noun", ""), pair_at=pair_at, key=key, notes=notes,
                 features=[(n, hover[n]) for n in b["features"]], fixed=fixed)
        # the index: pressing its card shows the battlefield's own backdrop, else its universe's (Multiversal is the page's own)
        m["index_backdrop"] = b["backdrop"] or (u if u != "multiversal" and u in backdrops else "")
        sheets.append(m)
    # ---- battlefields.html: a card a roster line, in the roster's order (release, then A to Z); the filter holds only what a battlefield has
    fin = {m["id"]: m for m in sheets}
    cards = [fin.get(b["slug"]) or dict(id=b["slug"], name=b["name"], universe=b["universe"], universe_title=title.get(b["universe"]) or str(b["universe"]), universe_color=ucolor.get(b["universe"]) or "#8b919c",
                                         emblem=emblem.get(b["universe"]) or "", letters=letters(b["name"]), dated=bool(b["release"]), planned=True) for b in BF["fields"]]
    for c in cards:
        if c["id"] in INDEX_RESERVED: problems.append("%s: the slug %s is an id %s uses itself" % (ROSTER, c["id"], INDEX))
    n = lambda f: sum(1 for m in sheets if f(m))
    unis = {}
    for c in cards: unis.setdefault(c["universe"], (c["universe"], c["universe_title"], c["universe_color"]))
    filt = dict(
        # Multiversal first (the page's own universe), then A to Z by title, a leading "The" ignored; one only planned battlefields have is written hidden
        universes=[(uid, t, col, n(lambda m: m["universe"] == uid)) for uid, t, col in sorted(unis.values(), key=lambda x: (x[0] != "multiversal", BD.az(x[1])))],
        modes=[(x[0], x[1], n(lambda m: x[0] in [y["name"] for y in m["modes"]])) for x in BD.MODES if n(lambda m: x[0] in [y["name"] for y in m["modes"]])],
        features=[(f, d, n(lambda m: f in [y[0] for y in m["features"]])) for f, d in BD.FEATURES if n(lambda m: f in [y[0] for y in m["features"]])])
    return dict(sheets=sheets, statuses=D["statuses"], links={}, roster=BF["fields"], model=BF, cards=cards, filter=filt), problems


# ---------- the map ----------
def tiles(cells, size): return "".join("M%d %dh%dv%dh-%dz" % (x * U, y * U, size, size, size) for y, x in cells)
def floor_parts(m, fi, f):
    """One floor, read once: what is drawn where. Returns (full, inset, order, marks, border), each tile slot with its cells in reading order."""
    rows, hs, W, H = f["rows"], f["height"], f["w"], f["h"]; fixed = m["fixed"]
    slots, full, inset, marks = {}, {}, {}, {}
    def slot(sid, colour, name, extra=""):
        if sid not in slots: slots[sid] = dict(id=sid, colour=colour, ink=BD.ink(colour), name=name, cls="k-" + sid + extra)
        return sid
    def mark(sid, y, x, t): marks.setdefault(sid, []).append((y, x, t))
    slot("fl", fixed["floor"][3], fixed["floor"][2])
    for y in range(H):
        for x in range(W):
            ch, lv = rows[y][x], BD.level(hs[y][x])
            if ch == "_": continue
            if lv:
                sid = slot(level_slot(lv), level_colour(lv), level_name(lv)); full.setdefault(sid, []).append((y, x))
                if ch == ".": mark(sid, y, x, level_mark(lv)); continue
            elif ch == ".": full.setdefault("fl", []).append((y, x)); continue
            if ch == "A": sid = slot("sa", fixed["spawn-a"][3], fixed["spawn-a"][2]); mark(sid, y, x, "A")
            elif ch == "B": sid = slot("sb", fixed["spawn-b"][3], fixed["spawn-b"][2]); mark(sid, y, x, "B")
            elif ch == "?": sid = slot("ir", fixed["item-random"][3], fixed["item-random"][2], " k-it"); mark(sid, y, x, "\u25c6")
            elif ch in m["item_of"]:
                i = m["item_of"][ch]; it = next(r for r in m["found"] if r["what"] == "Item" and r["id"] == i["item"])
                sid = slot("i" + ch, fixed["item"][3], "%s %s \u00b7 %s" % (fixed["item"][2], ch, it["name"]), " k-it"); mark(sid, y, x, ch)
            elif ch in m["enemy_of"]:
                e = m["enemy_of"][ch]; en = next(r for r in m["found"] if r["what"] == "Enemy" and r["id"] == e["enemy"])
                sid = slot(e["slot"], fixed["enemy"][3], "%s \u00b7 %s" % (fixed["enemy"][2], en["name"]), " k-en"); mark(sid, y, x, "!")
            else:
                o = m["by_key"][ch]; sid = slot(o["slot"], o["colour"], o["name"])
            (inset if lv else full).setdefault(sid, []).append((y, x))
            if lv: slots[sid].setdefault("on", {}).setdefault(lv, []).append((y, x))
    for k, o in m["by_key"].items():
        if not o.get("letter") or o["slot"] not in slots: continue
        for grp, mid in runs(rows, k):
            n = next((m["pair_at"][(fi + 1, p[0], p[1])] for p in grp if (fi + 1, p[0], p[1]) in m["pair_at"]), None)
            mark(o["slot"], mid[0], mid[1], o["letter"] + (SUP[n] if n else ""))
    # the order they are drawn in: the floor, the ground at a height, the fixed tiles, the obstacles in the order of their cards
    order = ["fl"] + [level_slot(l) for l in sorted(m["levels"]) if l] + ["sa", "sb"] + ["i%d" % n for n in range(1, 10)] + ["ir"] + ["e%d" % n for n in range(1, SLOTS["enemies"] + 1)] + [o["slot"] for o in m["obstacles"]]
    order = [s for s in order if s in slots]
    # a thin border where a sealed floor ends: every side of a panel in play that faces void or the grid's edge, joined into runs
    hor, ver = {}, {}
    if f["edge"] == "sealed":
        play = lambda y, x: 0 <= y < H and 0 <= x < W and rows[y][x] != "_"
        for y in range(H):
            for x in range(W):
                if not play(y, x): continue
                if not play(y - 1, x): hor.setdefault(y, []).append(x)
                if not play(y + 1, x): hor.setdefault(y + 1, []).append(x)
                if not play(y, x - 1): ver.setdefault(x, []).append(y)
                if not play(y, x + 1): ver.setdefault(x + 1, []).append(y)
    def joined(at, d):
        out = []
        for line in sorted(at):
            v = sorted(set(at[line])); a = p = v[0]
            for q in v[1:] + [None]:
                if q != p + 1:
                    out.append("M%d %dH%d" % (a * U, line * U, (p + 1) * U) if d == "h" else "M%d %dV%d" % (line * U, a * U, (p + 1) * U)); a = q
                p = q
        return "".join(out)
    return slots, full, inset, order, marks, joined(hor, "h") + joined(ver, "v")

def floor_svg(m, fi, f):
    slots, full, inset, order, marks, border = floor_parts(m, fi, f)
    W, H = f["w"], f["h"]
    box = "-1 -1 %d %d" % (W * U + 2, H * U + 2)
    path = lambda s, cells, size, name: '<path class="t %s" fill="%s" stroke="%s" d="%s"><title>%s</title></path>' % (slots[s]["cls"], slots[s]["colour"], slots[s]["colour"], tiles(cells, size), E(name))
    L = ['<svg class="bf-svg" viewBox="%s" role="img" aria-label="%s, %d by %d panels" preserveAspectRatio="xMidYMid meet">' % (box, A(f["label"]), W, H),
         '<g id="bf-f%d">' % (fi + 1), '<g transform="translate(1.5 1.5)">', *[path(s, full[s], 9, slots[s]["name"]) for s in order if s in full], '</g>']
    small = []
    for s in order:
        for lv, cells in sorted(slots[s].get("on", {}).items()): small.append(path(s, cells, 6, "%s, on %s" % (slots[s]["name"], level_name(lv)[0].lower() + level_name(lv)[1:])))
    if small: L += ['<g transform="translate(3 3)">', *small, '</g>']
    L.append('</g>')
    if border: L.append('<path class="bf-edge" d="%s"><title>Sealed: the map ends here</title></path>' % border)
    mine = [a for a in m["area_list"] if a["floor"] == fi + 1]
    if mine:
        L.append('<g class="bf-areas">')
        for a in mine:
            d = "".join("M%d %dh%dv%dh-%dz" % (q[0] * U + 1, q[1] * U + 1, (q[2] - q[0] + 1) * U - 2, (q[3] - q[1] + 1) * U - 2, (q[2] - q[0] + 1) * U - 2) for q in a["rects"])
            L.append('<path class="bf-area %s" d="%s"><title>%s</title></path>' % (a["slot"], d, E(a["name"])))
        L.append('</g>')
    if marks:
        L.append('<g class="bf-marks" aria-hidden="true" transform="translate(6 8)">')
        for s in order:
            if s not in marks: continue
            texts, by_row = [], {}
            for y, x, t in sorted(marks[s]):
                if len(t) == 1: by_row.setdefault(y, []).append((x, t))
                else: texts.append('<text class="two" x="%d" y="%d">%s</text>' % (x * U, y * U, E(t)))
            # one <text> a row: each letter at its own x
            ones = ['<text x="%s" y="%d">%s</text>' % (" ".join(str(x * U) for x, _ in row), y * U, E("".join(t for _, t in row))) for y, row in sorted(by_row.items())]
            L.append('<g class="%s" fill="%s">%s</g>' % (slots[s]["cls"], slots[s]["ink"], "".join(ones + texts)))
        L.append('</g>')
    L.append('</svg>')
    return "\n".join(L), box


# ---------- a sheet ----------
def lt(tile, cls="bf-lt"):
    """The lettered tile: the same mark on the map, in the legend and on a card."""
    return '<span class="%s" style="--c:%s;--i:%s" aria-hidden="true">%s</span>' % (cls, tile["colour"], tile["ink"], E(tile["text"]))
def face(x, up):
    if x["shown"]: return '<img class="cs-pn-face" src="%s%s" alt="" loading="lazy">' % (up, A(x["art"]))
    return '<span class="cs-pn-face en-pn-letter" aria-hidden="true" style="--acc:%s">%s</span>' % (x["accent"], E(x["letters"][:1]))
def uni_badge(m, up):
    mark = '<img alt="" src="%s%s">' % (up, A(m["emblem"])) if m["emblem"] else '<span class="en-uni-l" aria-hidden="true">%s</span>' % E(SS.letter(m["universe_title"]))
    return '<span class="cs-badge en-uni" style="--uc:%s">%s%s</span>' % (m["universe_color"], mark, E(m["universe_title"]))
def side(m, up, where):
    """Fought in and the Theme box: beside the name on a wide screen, in About this place on a phone (css/battlefield-sheet.css shows one of the two)."""
    L = ['<div class="bf-side is-%s">' % where,
         '<div class="bf-fought"><span class="bf-k">%s</span><div class="en-modes">%s</div></div>' % (FOUGHT, "".join(
             '<a class="en-mode" style="--mc:%s" href="%s%s" aria-label="%s">%s</a>' % (x["color"], up, A(x["href"]), A(MODE_LABEL % x["name"]), E(x["name"])) for x in m["modes"]))]
    t = m["theme"]
    if t:   # without JavaScript: the title and the credit, no button (js/theme-box.js shows it)
        L.append('<div class="cs-theme bf-theme" data-track="%s"><button class="cs-theme-btn" type="button" aria-label="%s" hidden>'
                 '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button>'
                 '<div class="cs-theme-meta"><div class="cs-eyebrow">Theme</div><div class="cs-theme-title">%s</div>%s%s<div class="cs-theme-note"></div></div></div>'
                 % (A(t["id"]), A(THEME_HINT % t["title"]), E(t["title"]), '<div class="cs-theme-og">Original: \u201c%s\u201d</div>' % E(t["original"]) if t["original"] else "",
                    '<div class="cs-theme-by">%s</div>' % E(t["by"]) if t["by"] else ""))
    L.append('</div>')
    return "".join(L)

def sheet(m, M, nav):
    by_id = {x["id"]: x for x in M["sheets"]}
    up = "../"
    def pn(x, d):
        lbl = "Previous" if d == "prev" else "Next"
        return ('<a class="cs-pn-btn is-%s" rel="%s" href="%s" aria-label="%s battlefield: %s"><span class="cs-pn-arrow" aria-hidden="true">%s</span>%s'
                '<span class="cs-pn-text"><span class="cs-pn-k">%s</span><span class="cs-pn-name">%s</span></span></a>') % (d, d, A(up + x["href"]), lbl, A(x["name"]), "\u2190" if d == "prev" else "\u2192", face(x, up), lbl, E(x["name"]))
    count = '<span class="cs-pn-count">%d / %d</span>' % (m["pos"], m["of"])
    body = ['class="battlefield-sheet"', 'data-page="battlefield"', 'data-universe="%s"' % A(m["universe"]), 'data-battlefield="%s"' % A(m["id"])]
    if m["theme"]: body.append('data-track="%s"' % A(m["theme"]["id"]))
    if m["backdrop"]: body.append('data-backdrop="%s"' % A(m["backdrop"]))
    body.append('style="--accent:%s"' % m["accent"])
    L = ['<!DOCTYPE html>', '<html lang="en">', '<head>', '<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
         '<title>%s \u2014 Champions Ultimate Edition</title>' % E(m["name"]),
         '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', '<link href="%s" rel="stylesheet">' % SS.FONTS]
    L += ['<link rel="stylesheet" href="%s%s">' % (up, c) for c in STYLES]
    L += ['</head>', '<body %s>' % " ".join(body),
          '<!-- Written by tools/site/sync_battlefields.py from data/battlefields/%s.js and its line in %s. Edit the data, not this page. -->' % (m["id"], ROSTER),
          sync_site_bar.bar(nav, "battlefields", m["href"]),
          '<main class="bf" id="main" tabindex="-1">',
          # ---- the header
          '<header class="bf-head">', '<nav class="cs-top" aria-label="Battlefield navigation">',
          '<ol class="cs-crumbs"><li><a href="%sindex.html">Home</a></li><li><a href="%s%s">Battlefields</a></li><li><span aria-current="page">%s</span></li></ol>' % (up, up, INDEX, E(m["name"])),
          # with one finished battlefield there is nowhere to go: the count alone, no arrows
          '<div class="cs-pn">%s</div>' % (pn(by_id[m["prev"]], "prev") + count + pn(by_id[m["next"]], "next") if m["of"] > 1 else count),
          '</nav>', '<div class="bf-id%s">' % ("" if m["shown"] else " no-pic")]
    if m["shown"]: L.append('<div class="bf-pic"><img src="%s%s" alt=""%s></div>' % (up, A(m["art"]), ' style="object-position:%s"' % A(m["focus"]) if m["focus"] else ""))
    badges = uni_badge(m, up) + '<span class="cs-badge cs-release%s"%s>%s</span>' % (" is-upcoming" if m["release"]["upcoming"] else "", ' title="%s"' % A(m["release"]["date"]) if m["release"]["date"] else "", E(m["release"]["text"]))
    L += ['<div class="bf-t"><h1 class="bf-name">%s</h1><p class="bf-place">%s \u00b7 %s</p>' % (E(m["name"]), E(m["place"]), E(m["tagline"])),
          '<div class="cs-badges">%s<a class="bf-more" href="#about">%s <span aria-hidden="true">\u2193</span></a></div></div>' % (badges, MORE),
          side(m, up, "head"), '</div>', '</header>']
    # ---- the stage: the map beside "On this map" and "Found here"
    floors = m["floors"]; drawn = [floor_svg(m, fi, f) for fi, f in enumerate(floors)]
    L.append('<section class="bf-stage" id="map" aria-label="The map">')
    # the map column knows each floor's columns (--c1, --c2 ...): css/battlefield-sheet.css shows Zoom wherever the shown floor's letters are not drawn
    L.append('<div class="bf-mapcol" style="%s">' % ";".join("--c%d:%d" % (fi + 1, f["w"]) for fi, f in enumerate(floors)))
    zoom = '<span class="bf-zoomer"><label class="bf-zoom"><input class="bf-z" type="checkbox">%s</label></span>' % ZOOM
    note = lambda f: '<i>%s</i>' % E(" \u00b7 ".join(f["notes"])) if f["notes"] else ""
    if len(floors) > 1:
        L.append('<div class="bf-tabs"><div class="bf-tabset" role="radiogroup" aria-label="Floor">')
        for fi, f in enumerate(floors):
            L.append('<label class="bf-tab"><input class="bf-r r%d" type="radio" name="floor"%s><b>%s</b>%s<span class="bf-thumb" aria-hidden="true"><svg class="bf-svg is-mini" viewBox="%s" focusable="false"><use href="#bf-f%d"/></svg></span></label>'
                     % (fi + 1, " checked" if fi == 0 else "", E(f["label"]), note(f), drawn[fi][1], fi + 1))
        L.append('</div>%s</div>' % zoom)
    else:
        L.append('<div class="bf-tabs"><p class="bf-one"><b>%s</b>%s</p>%s</div>' % (E(floors[0]["label"]), note(floors[0]), zoom))
    L.append('<div class="bf-floors">')
    for fi, f in enumerate(floors):
        L += ['<div class="bf-floor f%d" style="--cols:%d"><div class="bf-scroll">' % (fi + 1, f["w"]), drawn[fi][0], '</div></div>']
    L.append('</div>')
    if m["key"]: L.append('<div class="bf-keys">%s</div>' % "".join('<span class="bf-key" data-k="%s">%s%s</span>' % (k["slot"], lt(k), E(k["name"])) for k in m["key"]))
    L += ['<p class="bf-keynote">%s</p>' % E(n) for n in m["notes"]]
    L.append('</div>')
    insp = []
    if m["obstacles"]:
        insp += ['<section class="bf-panel bf-on"><h2>On this map <span>%d</span></h2>' % len(m["obstacles"]), '<ul class="bf-list">']
        for o in m["obstacles"]:
            insp.append('<li><a class="bf-row" href="#%s" data-k="%s">%s<span class="n">%s</span><span class="k">%s</span><span class="c">%s</span></a></li>'
                        % (A(o["id"]), o["slot"], lt(dict(colour=o["colour"], ink=o["ink"], text=o.get("letter") or "")), E(o["name"]), E(o["kind"]), E(o["count_text"])))
        insp += ['</ul>', '</section>']
    if m["found"]:
        insp.append('<section class="bf-panel bf-here"><h2>Found here</h2>')
        for r in m["found"]:
            icon = '<img src="%s%s" alt="" loading="lazy">' % (up, A(r["art"])) if r["shown"] else '<span class="bf-noimg" aria-hidden="true">%s</span>' % E(r["letters"])
            inner = ('%s<span class="cs-ent-icon">%s</span><span class="cs-ent-text"><span class="cs-ent-name">%s</span><span class="cs-ent-desc">%s \u00b7 %s</span></span>'
                     % (lt(r["tile"]), icon, E(r["name"]), r["what"], E(r["spawn"])))
            if r["href"]: insp.append('<a class="cs-ent bf-found" href="%s%s" data-k="%s">%s<span class="cs-ent-go" aria-hidden="true">\u2192</span></a>' % (up, A(r["href"]), r["tile"]["slot"], inner))
            else: insp.append('<div class="cs-ent bf-found" data-k="%s">%s</div>' % (r["tile"]["slot"], inner))
        insp.append('</section>')
    if insp: L += ['<aside class="bf-insp%s">' % (" has-2" if m["obstacles"] and m["found"] else ""), *insp, '</aside>']
    L.append('</section>')
    # ---- Stage Rules
    if m["rules"]:
        L += ['<section class="bf-panel bf-rulesec" id="rules"><h2>Stage Rules</h2>', '<ul class="bf-rules">']
        for r in m["rules"]:
            chips = ""
            if r.get("areas") is True:
                chips = ' <span class="bf-chips">%s</span>' % "".join('<a class="bf-chip" href="#map" data-a="%s" data-floor="%d">%s</a>' % (a["slot"], a["floor"], E(a["name"])) for a in m["area_list"])
            L.append('<li class="bf-rule"><strong>%s:</strong> %s%s</li>' % (E(r["title"]), " ".join('<span class="bf-rl">%s</span>' % SS.prose(l, M) for l in r["lines"]), chips))
        L += ['</ul>', '</section>']
    # ---- Obstacles & Terrain: a card an obstacle, under a heading a kind
    if m["obstacles"]:
        L += ['<section class="bf-obs" id="obstacles"><h2>Obstacles &amp; Terrain</h2>', '<div class="bf-flow">']
        for kind, _, _ in BD.KINDS:
            mine = [o for o in m["obstacles"] if o["kind"] == kind]
            if not mine: continue
            L.append('<h3 class="bf-gh">%s <span>%d</span></h3>' % (E(kind), len(mine)))
            for o in mine:
                chip = '<a class="cs-ab-slot" href="%s%s">%s</a>' % (up, A(o["kind_href"]), E(kind)) if o["kind_href"] else '<span class="cs-ab-slot">%s</span>' % E(kind)
                L += ['<article class="cs-ab bf-ob" id="%s" style="--acc:%s"><header class="cs-ab-head">%s<h4 class="cs-ab-name">%s</h4>%s</header>'
                      % (A(o["id"]), o["colour"], lt(dict(colour=o["colour"], ink=o["ink"], text=o.get("letter") or "")), E(o["name"]), chip),
                      '<dl class="bf-fields">%s</dl>' % "".join('<div><dt>%s</dt><dd>%s</dd></div>' % (E(k), E(v)) for k, v in fields(o)),
                      '<details open><summary>%s</summary><ul class="cs-ab-effects">' % WHAT, *['<li>%s</li>' % SS.prose(l, M) for l in o["lines"]], '</ul></details></article>']
        L += ['</div>', '</section>']
    # ---- About this place
    L += ['<section class="bf-about" id="about">', '<div class="bf-panel bf-desc"><h2>%s</h2>' % MORE, *['<p>%s</p>' % SS.prose(p, M) for p in m["description"]],
          '<blockquote class="cs-quote">\u201c%s\u201d</blockquote>' % md(m["quote"])]
    if m["shown"]: L.append('<p class="cs-credit bf-credit">%s</p>' % m["credit"])
    L += [side(m, up, "about"), '</div>',
          '<div class="bf-panel bf-layout"><h2>Layout</h2>', '<dl class="bf-nums">%s</dl>' % "".join('<div><dt>%s</dt><dd>%s</dd></div>' % (E(k), E(v)) for k, v in m["numbers"])]
    if m["features"]: L += ['<h2 class="h-2">Features</h2>', '<div class="cs-pills">%s</div>' % "".join('<span class="cs-pill" title="%s">%s</span>' % (A(d), E(n)) for n, d in m["features"])]
    L += ['</div>', '</section>']
    if m["changelog"]:
        TAGN = dict(buff="Buff", nerf="Nerf", rework="Rework")
        L.append('<section class="bf-panel cs-changelog" id="changelog"><h2>Changelog</h2>')
        for e in m["changelog"]:
            L += ['<div class="cs-log-entry"><div class="cs-log-meta"><span class="cs-log-ver">%s</span><span class="cs-log-date">%s</span></div>' % (E(e["version"]), E(fmt_date(e["date"]))),
                  '<ul class="cs-log-changes">', *['<li class="is-%s"><span class="cs-log-tag">%s</span><span>%s</span></li>' % (A(x["type"]), E(TAGN.get(x["type"], x["type"])), md(x["text"])) for x in e.get("changes") or []], '</ul>']
            if e.get("rationale"): L.append('<p class="cs-log-why">%s</p>' % md(e["rationale"]))
            L.append('</div>')
        L.append('</section>')
    L += ['</main>', *['<script src="%s%s"></script>' % (up, s) for s in SCRIPTS], '</body>', '</html>']
    return "\n".join(L) + "\n"


# ---------- battlefields.html ----------
def mini_svg(m, fi, f):
    """One floor, small, for the index's spotlight: the sheet's own tiles (every panel, the ground at a height, the sealed border), with no marks, no areas and no id."""
    slots, full, inset, order, marks, border = floor_parts(m, fi, f)
    path = lambda s, cells, size, name: '<path class="t %s" fill="%s" stroke="%s" d="%s"><title>%s</title></path>' % (slots[s]["cls"], slots[s]["colour"], slots[s]["colour"], tiles(cells, size), E(name))
    L = ['<svg class="bfi-svg" viewBox="-1 -1 %d %d" role="img" aria-label="%s, %d by %d panels" preserveAspectRatio="xMidYMid meet">' % (f["w"] * U + 2, f["h"] * U + 2, A(f["label"]), f["w"], f["h"]),
         '<g transform="translate(1.5 1.5)">', *[path(s, full[s], 9, slots[s]["name"]) for s in order if s in full], '</g>']
    small = []
    for s in order:
        for lv, cells in sorted(slots[s].get("on", {}).items()): small.append(path(s, cells, 6, "%s, on %s" % (slots[s]["name"], level_name(lv)[0].lower() + level_name(lv)[1:])))
    if small: L += ['<g transform="translate(3 3)">', *small, '</g>']
    if border: L.append('<path class="bfi-edge" d="%s"><title>Sealed: the map ends here</title></path>' % border)
    L.append('</svg>')
    return "".join(L)

count_words = lambda n: "%d battlefield%s" % (n, "" if n == 1 else "s")
def floors_text(n): return "%d floor%s" % (n, "" if n == 1 else "s")

def page(M, nav):
    """battlefields.html, whole: the Champions page's frame as the other indexes have it. One card a roster line, in release order then
    A to Z; a finished battlefield also has a spotlight panel, a planned one is a placeholder card."""
    I, R, F, CHEV = M["sheets"], M["cards"], M["filter"], SS.CHEV
    def pill(k, v, label, n, color, gone=False, tip=""):
        # gone: only planned battlefields have it. Written [hidden]; js/entity-index.js shows it while Finished only is off
        return ('<button class="filter-pill" type="button" data-k="%s" data-v="%s" aria-pressed="false" aria-label="%s, %s"%s style="--tc:%s"%s><span class="pill-label">%s</span>'
                '<span class="pill-n" aria-hidden="true">%d</span></button>') % (k, A(v), A(label), count_words(n), ' title="%s"' % A(tip) if tip else "", color, " hidden" if gone else "", E(label), n)
    def sec(key, label, body, match="any"):
        # data-match tells js/entity-index.js how the group filters; the card attribute that holds its values is the group's own name (data-uni, data-mode, data-feat)
        return ('<div class="filter-sec is-open" data-sec="%s" data-match="%s"><button class="fold-head" type="button" aria-expanded="true">%s<span class="fold-label">%s</span><span class="fold-active"></span></button>\n'
                '<div class="filter-sec-body">%s</div></div>') % (key, match, CHEV, label, body)
    pills = lambda items: '<div class="filter-pills">%s</div>' % "".join(items)
    rail = [sec("uni", "Universes", pills(pill("uni", u, t, n, c, not n) for u, t, c, n in F["universes"]))]
    if F["modes"]: rail.append(sec("mode", FOUGHT, pills(pill("mode", x, x, n, c) for x, c, n in F["modes"])))
    if F["features"]: rail.append(sec("feat", "Features", pills(pill("feat", f, f, n, SECTION, tip=d) for f, d, n in F["features"]), match="all"))

    def uni_mark(m):
        if m["emblem"]: return '<span class="card-uni" aria-hidden="true" title="%s" style="--uc:%s"><img loading="lazy" decoding="async" alt="" src="%s"></span>' % (A(m["universe_title"]), m["universe_color"], A(m["emblem"]))
        return '<span class="card-uni is-letter" aria-hidden="true" title="%s" style="--uc:%s">%s</span>' % (A(m["universe_title"]), m["universe_color"], E(SS.letter(m["universe_title"])))
    def size(m): return "%s \u00b7 %s" % (m["size_text"], floors_text(len(m["floors"])))
    def spoken(m): return "%s, %s universe, %d by %d, %s" % (m["name"], m["universe_title"], m["size"][0], m["size"][1], floors_text(len(m["floors"])))
    def card(m):
        # a picture with no credit is not shown (and never asked for): a lettered tile in the universe's colour
        pic = ('<div class="champion-image"><img alt="" src="%s"%s></div>' % (A(m["art"]), ' style="object-position:%s"' % A(m["focus"]) if m["focus"] else "") if m["shown"]
               else '<div class="champion-image it-tile"><span aria-hidden="true">%s</span></div>' % E(m["letters"]))
        return ('<div class="card-cell" style="--accent:%s" data-id="%s" data-name="%s" data-found="%s" data-backdrop="%s" data-uni="%s" data-mode="%s" data-feat="%s">'
                '<a class="champion-card" href="%s" aria-label="%s" style="--accent:%s">%s<div class="champion-overlay"></div>%s'
                '<div class="champion-name"><span class="nm-main">%s</span><span class="nm-sub bfi-size">%s</span></div><div class="accent-bar"></div></a></div>'
                ) % (m["universe_color"], A(m["id"]), A(m["name"]), A("|".join(r["name"] for r in m["found"])), A(m["index_backdrop"]), A(m["universe"]), A("|".join(x["name"] for x in m["modes"])),
                     A("|".join(f for f, _ in m["features"])), A(m["href"]), A(spoken(m)), m["universe_color"], pic, uni_mark(m), E(m["name"]), E(size(m)))
    def placeholder(r):
        # a planned battlefield: not a link, not a Tab stop, no spotlight panel. It has a universe, so that group can find it
        return ('<div class="card-cell is-ph" style="--accent:%s" data-id="%s" data-name="%s" data-uni="%s"><div class="champion-card is-placeholder" style="--accent:%s">'
                '<div class="champion-image it-tile"><span aria-hidden="true">%s</span></div><div class="champion-overlay"></div>%s'
                '<div class="champion-name"><span class="nm-main">%s</span>%s<span class="sr-only">%s</span></div></div></div>'
                ) % (PH_ACCENT, A(r["id"]), A(r["name"]), A(r["universe"]), PH_ACCENT, E(r["letters"]), uni_mark(r), E(r["name"]), "" if r["dated"] else '<span class="nm-sub bfi-size">%s</span>' % NO_DATE, PLANNED)
    def panel(m, first):
        mark = '<img alt="" src="%s">' % A(m["emblem"]) if m["emblem"] else '<span class="sp-uni-l" aria-hidden="true">%s</span>' % E(SS.letter(m["universe_title"]))
        rel = m["release"]
        badges = '<span class="sp-badge sp-uni" style="--uc:%s">%s%s</span><span class="sp-badge sp-release%s"%s>%s</span>' % (
            m["universe_color"], mark, E(m["universe_title"]), " is-upcoming" if rel["upcoming"] else "", ' title="%s"' % A(rel["date"]) if rel["date"] else "", E(rel["text"]))
        art = ('<div class="sp-art"><img src="%s" alt="%s"%s%s><p class="sp-credit">%s</p></div>' % (A(m["art"]), A(m["name"]), ' style="object-position:%s"' % A(m["focus"]) if m["focus"] else "",
               "" if first else ' loading="lazy"', m["credit"].replace("cs-uncredited", "sp-uncredited")) if m["shown"]
               else '<div class="sp-art it-tile"><span class="it-tile-l" aria-hidden="true">%s</span><p class="sp-credit"><span class="cr-none it-nopic">%s</span></p></div>' % (E(m["letters"]), NO_PICTURE))
        L = ['<i class="sp-at" id="%s" hidden></i>' % A(m["id"]),
             '<article class="sp-panel%s" data-id="%s" style="--ac:%s">' % (" is-first" if first else "", A(m["id"]), m["accent"]), art,
             '<button type="button" class="sp-close" aria-label="Close the spotlight">\u00d7</button>', '<p class="sp-hint">%s</p>' % HINT, '<div class="sp-body">',
             '<h2 class="sp-name" tabindex="-1"><span class="nm-main">%s</span></h2>' % E(m["name"]), '<p class="sp-real">%s</p>' % E(m["place"]), '<div class="sp-badges">%s</div>' % badges,
             '<div class="sp-actions"><a class="sp-open" href="%s">Open sheet <span aria-hidden="true">\u2192</span></a></div>' % A(m["href"]),
             '<p class="sp-tagline">%s%s</p>' % (E(m["tagline"]), "" if m["tagline"][-1:] in ".!?\u2026" else ".")]
        # the map: each floor small, with no letters (the sheet has them); its label under it
        L.append('<div class="sp-sec"><h3 class="sp-h">Map</h3><div class="bfi-maps">%s</div></div>' % "".join(
            '<figure class="bfi-map">%s<figcaption>%s</figcaption></figure>' % (mini_svg(m, fi, f), E(f["label"])) for fi, f in enumerate(m["floors"])))
        if m["modes"]:
            L.append('<div class="sp-sec"><h3 class="sp-h">%s</h3><div class="en-modes">%s</div></div>' % (FOUGHT, "".join(
                '<a class="en-mode" style="--mc:%s" href="%s" aria-label="%s">%s</a>' % (x["color"], A(x["href"]), A(MODE_LABEL % x["name"]), E(x["name"])) for x in m["modes"])))
        if m["found"]:      # items, then enemies, each with its spawn text; a row is a link when the thing has a sheet
            rows = []
            for r in m["found"]:
                icon = '<img src="%s" alt="" loading="lazy">' % A(r["art"]) if r["shown"] else '<span class="bfi-noimg" aria-hidden="true">%s</span>' % E(r["letters"])
                inner = '%s<span class="si-by-t"><b>%s</b><i>%s \u00b7 %s</i></span>' % (icon, E(r["name"]), r["what"], E(r["spawn"]))
                cls = "si-by bfi-found is-%s" % r["what"].lower()
                rows.append('<a class="%s" href="%s">%s<span class="si-by-go" aria-hidden="true">\u2192</span></a>' % (cls, A(r["href"]), inner) if r["href"] else '<div class="%s">%s</div>' % (cls, inner))
            L.append('<div class="sp-sec"><h3 class="sp-h">Found here</h3><div class="it-rows">%s</div></div>' % "".join(rows))
        L.append('<div class="sp-sec"><h3 class="sp-h">Layout</h3><dl class="si-stats">%s</dl></div>' % "".join('<div><dt>%s</dt><dd>%s</dd></div>' % (E(k), E(v)) for k, v in m["numbers"]))
        if m["features"]:
            L.append('<div class="sp-sec"><h3 class="sp-h">Features</h3><div class="sp-links">%s</div></div>' % "".join('<span class="sp-link" style="--tc:%s" title="%s">%s</span>' % (SECTION, A(d), E(f)) for f, d in m["features"]))
        t = m["theme"]
        if t:   # the sheet's Theme box, as a remote for the Archive's player (js/theme-box.js). Without JavaScript: the title and the credit, no button
            L.append('<div class="sp-sec"><h3 class="sp-h">Theme</h3><div class="cs-theme bfi-theme" data-track="%s"><button class="cs-theme-btn" type="button" aria-label="%s" hidden>'
                     '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button>'
                     '<div class="cs-theme-meta"><div class="cs-theme-title">%s</div>%s%s<div class="cs-theme-note"></div></div></div></div>'
                     % (A(t["id"]), A(THEME_HINT % t["title"]), E(t["title"]), '<div class="cs-theme-og">Original: \u201c%s\u201d</div>' % E(t["original"]) if t["original"] else "",
                        '<div class="cs-theme-by">%s</div>' % E(t["by"]) if t["by"] else ""))
        return "\n".join(L + ['</div>', '</article>'])

    L = ['<!DOCTYPE html>', '<html lang="en">', '<head>', '<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
         '<title>Battlefields \u2014 Champions Ultimate Edition</title>',
         '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', '<link href="%s" rel="stylesheet">' % SS.FONTS]
    L += ['<link rel="stylesheet" href="%s">' % c for c in INDEX_STYLES]
    L += ['</head>', '<body class="entity-index battlefields-index">',
          '<!-- Written by tools/site/sync_battlefields.py from %s and %s/*.js, in release order then A to Z. Edit the data, not this page. -->' % (ROSTER, BD.DIR),
          sync_site_bar.bar(nav, "battlefields", INDEX),
          '<header class="page-header"><div class="header-inner">',
          '<nav class="crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span class="crumb-sep" aria-hidden="true">/</span><span aria-current="page">Battlefields</span></nav>',
          '<div class="title-row"><h1 class="page-title">Battlefields</h1><p class="page-subtitle">%s</p></div>' % E(SUBTITLE), '</div></header>',
          '<div class="toolbar" id="toolbar"><div class="toolbar-inner">',
          '<div class="search-wrap"><svg class="search-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5"/></svg>'
          '<input type="search" id="search" class="search-input" placeholder="Search by name, item or enemy\u2026" autocomplete="off" aria-label="Search battlefields by name, item or enemy"></div>',
          '<button type="button" class="toolbar-btn filters-btn" id="filter-toggle" aria-expanded="false" aria-controls="filter-panel">Filters<span class="count-pill" id="filter-count" hidden></span></button>',
          # the Champions page's switch, in its words; on at first. js/entity-index.js keeps its state (the address, then what the reader last chose)
          '<button type="button" class="toolbar-btn finished-toggle on" id="finished-toggle" aria-pressed="true" title="%s"><span class="dot" aria-hidden="true"></span>Finished<span class="lg"> only</span></button>' % A(SWITCH_TITLE),
          '<span class="toolbar-spacer"></span>',
          # the finished battlefields of all there are: what the page shows as it loads, and without JavaScript
          '<div class="count-badge"><span class="num" id="count">%d</span> / <span id="total">%d</span><span class="lg"> battlefields</span></div>' % (len(I), len(R)),
          '</div></div>',
          '<div class="roster-layout" id="roster-layout" data-entity="battlefields" data-noun="battlefield" data-nouns="battlefields">',
          '<aside class="filter-rail" id="filter-panel" aria-labelledby="filters-title">',
          '<div class="rail-head"><h2 class="rail-title" id="filters-title">Filters</h2><button type="button" class="rail-clear" id="clear-filters">Clear all</button>'
          '<button type="button" class="sheet-close" id="filter-close" aria-label="Close filters">\u00d7</button></div>',
          '<input type="search" class="filter-find" id="filter-find" placeholder="Find a filter\u2026" autocomplete="off" aria-label="Find a universe, mode or feature">',
          '<p class="filter-find-none" id="filter-find-none" hidden>No universes, modes or features match.</p>',
          '<div class="filter-groups">', *rail, '</div>', '</aside>',
          '<main class="roster-main" id="main" tabindex="-1">', '<h2 class="sr-only">All battlefields, in release order</h2>',
          '<noscript><p class="noscript-note">%s</p></noscript>' % E(NOJS),
          '<div class="active-chips" id="active-chips"></div>',
          # the search looks in the cards' data-name and data-found (the items and enemies found there)
          '<div class="roster-body"><div class="flat-grid card-grid" id="flat-grid" data-search="name found">', *[placeholder(r) if r.get("planned") else card(r) for r in R], '</div></div>',
          '<div class="no-results" id="no-results" hidden><strong>No battlefields match</strong>Try removing a filter or clearing the search.'
          '<button type="button" class="no-results-clear" id="clear-everything">Clear search and filters</button></div>',
          '</main>',
          '<aside class="spotlight-col is-sheet" id="spotlight" aria-label="Battlefield spotlight" style="--ac:%s">' % (I[0]["accent"] if I else SECTION),
          *[panel(m, i == 0) for i, m in enumerate(I)], '</aside>', '</div>',
          '<div class="scrim" id="scrim" hidden></div>', '<div class="sr-only" id="battlefields-status" role="status"></div>',
          *['<script src="%s"></script>' % x for x in INDEX_SCRIPTS], '</body>', '</html>']
    return "\n".join(L) + "\n"


def main():
    args = sys.argv[1:]
    if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
    opt = lambda n: args[args.index(n) + 1] if n in args else None
    root = Path(opt("--root") or HERE.parents[1]).resolve()
    only = [x.strip() for x in opt("--only").split(",")] if opt("--only") else None
    M, problems = build(root)
    nav = sync_site_bar.read_nav(root)
    if only:
        for x in only:
            if x not in [m["id"] for m in M["sheets"]]: problems.append("--only: no finished battlefield '%s'" % x)
    for rel in sorted(set(STYLES + SCRIPTS + INDEX_STYLES + INDEX_SCRIPTS)):
        if not (root / rel).is_file(): problems.append(rel + " doesn't exist")
    print("sync_battlefields \u00b7 %s\n%d battlefields in the roster, %d finished \u00b7 %d floors, %d obstacles, %d lines" % (root, len(M["roster"]), len(M["sheets"]),
          sum(len(m["floors"]) for m in M["sheets"]), sum(len(m["obstacles"]) for m in M["sheets"]), sum(len(o["lines"]) for m in M["sheets"] for o in m["obstacles"]) + sum(len(r["lines"]) for m in M["sheets"] for r in m["rules"])))
    targets = [(m["href"], sheet(m, M, nav)) for m in M["sheets"] if not only or m["id"] in only] if not problems else []
    if not problems and not only: targets.append((INDEX, page(M, nav)))      # the index, after the sheets; --only leaves it alone
    changes = []
    for rel, text_ in targets:
        if "\r" in text_ or text_.count("</html>") != 1 or not text_.rstrip().endswith("</html>"): problems.append(rel + ": would not be written whole")
        raw, new = SS.whole(root, rel, problems), text_.encode("utf-8")
        if raw != new: changes.append((rel, raw, new))
    hidden = [m["art"] for m in M["sheets"] if not m["shown"]]
    if hidden: print("Pictures with no entry in data/image-credits.js (not shown): " + ", ".join(hidden))
    if problems:
        print("PROBLEMS (nothing written):"); [print("  \u00b7 " + p) for p in problems]; sys.exit(2)
    if not changes: print("%s in step with the data: 0 files changed." % ("Every sheet asked for is" if only else "Every battlefield sheet and %s are" % INDEX)); return
    if "--apply" not in args:
        [print("  %s%s" % (c[0], " (new)" if c[1] is None else "")) for c in changes]
        print("%d files would change. Run again with --apply to write them." % len(changes)); sys.exit(1)
    for rel, raw, new in changes:
        p = root / rel
        if (p.read_bytes() if p.is_file() else None) != raw: sys.exit(rel + " changed while this was running. Stopped; run it again.")
        p.write_bytes(new)
        if p.read_bytes() != new: sys.exit(rel + " did not write correctly. Restore it from git and run again.")
    print("%d files written." % len(changes))

if __name__ == "__main__":
    main()
