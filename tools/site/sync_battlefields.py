#!/usr/bin/env python3
"""
sync_battlefields.py - writes the battlefield sheets from the data (2026-12-27)
Plan: Project doc claude/battlefields-pages-plan.md (the sheets: part 2; battlefields.html: part 4, still the old page).

  python3 tools/site/sync_battlefields.py                        report only; writes nothing
  python3 tools/site/sync_battlefields.py --apply                write
  python3 tools/site/sync_battlefields.py --only the-backrooms   just these sheets (or several: a,b)
  --root SITE                                                    work on another copy of the site

Every sheet is written whole, in LF; nothing on one is written by hand. To change a sheet, change the data:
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
two Access Points that lead to each other. Marks are drawn only when a letter would be 10px or more (css/battlefield-sheet.css).
Floors are tabs (radio buttons), Zoom is a checkbox and the highlight is :has(): none needs a script. The stylesheet holds the
highlight's rules for a fixed number of things (SLOTS below); a map with more is refused.

A status's name in quotes (a name in data/statuses.js) is the term a Champion sheet draws, in an obstacle's lines, a Stage Rule
and the description: sync_summons.py's prose(), which writes it through status_term(). Run this again when a status is added,
renamed or changes tier. The lines are the data's, verbatim.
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
  universes: (idx.universes || []).concat(amb.universes || []).map((u) => ({ id: u.id, title: u.title || null, color: u.color || null, emblem: u.emblem || null })) }));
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
        sheets.append(m)
    return dict(sheets=sheets, statuses=D["statuses"], links={}, roster=BF["fields"], model=BF), problems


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
    L.append('<div class="bf-mapcol">')
    zoom = '<label class="bf-zoom"><input class="bf-z" type="checkbox">%s</label>' % ZOOM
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
    for rel in sorted(set(STYLES + SCRIPTS)):
        if not (root / rel).is_file(): problems.append(rel + " doesn't exist")
    print("sync_battlefields \u00b7 %s\n%d battlefields in the roster, %d finished \u00b7 %d floors, %d obstacles, %d lines" % (root, len(M["roster"]), len(M["sheets"]),
          sum(len(m["floors"]) for m in M["sheets"]), sum(len(m["obstacles"]) for m in M["sheets"]), sum(len(o["lines"]) for m in M["sheets"] for o in m["obstacles"]) + sum(len(r["lines"]) for m in M["sheets"] for r in m["rules"])))
    targets = [(m["href"], sheet(m, M, nav)) for m in M["sheets"] if not only or m["id"] in only] if not problems else []
    changes = []
    for rel, text_ in targets:
        if "\r" in text_ or text_.count("</html>") != 1 or not text_.rstrip().endswith("</html>"): problems.append(rel + ": would not be written whole")
        raw, new = SS.whole(root, rel, problems), text_.encode("utf-8")
        if raw != new: changes.append((rel, raw, new))
    hidden = [m["art"] for m in M["sheets"] if not m["shown"]]
    if hidden: print("Pictures with no entry in data/image-credits.js (not shown): " + ", ".join(hidden))
    if problems:
        print("PROBLEMS (nothing written):"); [print("  \u00b7 " + p) for p in problems]; sys.exit(2)
    if not changes: print("%s in step with the data: 0 files changed." % ("Every sheet asked for is" if only else "Every battlefield sheet is")); return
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
