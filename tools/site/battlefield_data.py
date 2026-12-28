#!/usr/bin/env python3
"""
battlefield_data.py - the battlefield data, read in one place for every script that needs it.

    python3 tools/site/battlefield_data.py [--root DIR]          what each battlefield holds, and anything wrong with the data

It writes nothing. sync_items.py and sync_enemies.py import it (and, from the next parts of the battlefields rework,
sync_battlefields.py and sync_home.py), so none of them imports another and none reads a battlefield page.

Where each thing comes from:
  which battlefields exist; name, universe, release   data/battlefield-roster.js (edited by hand, like data/roster.js)
  place, tagline, picture, description, quote, modes,
  floors (the map), obstacles, items, enemies, rules,
  areas, pairs, changelog                              data/battlefields/<slug>.js (new ones start from data/battlefields/_template.js)
  the kinds, their order and draft colours            KINDS below, copied in tools/roster/check_roster.js (the check compares)
  the fixed tiles, the features and their rules,
  the modes                                           FIXED, FEATURES and MODES below
  every number, each obstacle's count, an item's
  spawn text, the floor labels, the features,
  the grid order                                      worked out here, never typed

What it answers (the model build() returns):
  model["fields"]            every battlefield of the roster in grid order: release, then A to Z, a leading "The" ignored,
                             one with no release last. A finished one also has its floors, obstacles (each with its count),
                             items and enemies (each with its spawn text), numbers and features
  where_item(model, slug)    the battlefields that spawn an item, each with the item's spawn text
  where_enemy(model, slug)   the battlefields that hold an enemy, each with its spawn line and rule lines
  item_release, enemy_release   the earliest release among those battlefields (None when no dated battlefield holds it)

Who owns what: which items and enemies a battlefield holds, their spawn text and an enemy's rule lines are written once, in
the battlefield's file. An item's file has no `foundOn` and an enemy's file no `appearsOn` any more.
  an item's spawn text   counted from its panels ("2 tiles"), or its `count` on a map with random item panels, or the
                         `spawn` written for an item an obstacle gives
  an enemy's rule lines  of every Stage Rule marked `enemy: '<slug>'` the first line, then every obstacle line that names
                         the enemy, then those rules' other lines
  the order of several   an item or enemy on several battlefields lists them by release, then in the order of the
                         roster's lines
"""
import json, re, subprocess, sys
from pathlib import Path

ROSTER = "data/battlefield-roster.js"
DIR = "data/battlefields"
LAUNCH = "v1.0.0"
# The Content Types a battlefield or an enemy can be fought in: name, colour, the id of the mode in The Catechism. A chip leads there.
MODES = [("Main Story", "#6bb4ff", "main-story"), ("Event Story", "#c084fc", "event-story"), ("Arena", "#fca5a5", "arena"), ("Clash", "#fdba74", "clash-mode"),
         ("The Dark Dimension", "#a78bfa", "dark-dimension"), ("Crisis on Infinite Earths", "#fde047", "crisis-on-infinite-earths"), ("Flashpoint", "#f5b921", "flashpoint"),
         ("Danger Room", "#67e8f9", "danger-room")]
# The eight obstacle kinds, in the order their cards and legend rows are grouped (what a player meets first): name, its id in
# The Catechism (not written there yet), its colour on every map. The colours were settled in part 2 of the rework (2026-12-27; the plan's
# "Part 2 results" has the numbers): each kind 3:1 or better on the floor, a mark 4.5:1 or better on its tile, and every pair of kinds and
# fixed tiles at least 11.8 apart (CIEDE2000) as seen normally and with protanopia, deuteranopia and tritanopia. Change one and measure again.
KINDS = [("Hazard", "kind-hazard", "#f17306"), ("Special Tile", "kind-special-tile", "#a4e590"), ("Interactive", "kind-interactive", "#c098fb"),
         ("Access Point", "kind-access-point", "#2dedf9"), ("Cover", "kind-cover", "#b3816a"), ("Half Obstacle", "kind-half-obstacle", "#e3dcca"),
         ("Low Obstacle", "kind-low-obstacle", "#98af9b"), ("Wall", "kind-wall", "#878a90")]
# To place an obstacle, take the first kind that fits, in this order.
PLACE_ORDER = ["Access Point", "Special Tile", "Interactive", "Hazard", "Half Obstacle", "Low Obstacle", "Cover", "Wall"]
# A second and a third of a kind on one map: the kind's colour a step lighter or darker (mixed with this colour, by this many hundredths).
# The darker step stops where the tile would drop under 3:1 on the floor (colour_of below).
TONE_STEPS = [("light", "#ffffff", "38"), ("dark", "#000000", "34")]
TONES = tuple(t[0] for t in TONE_STEPS)
# A mark's ink on its tile: near-black or white, whichever reads better (the higher contrast).
INKS = ["#0b0d10", "#ffffff"]
# The fixed tiles: the character(s) in `rows`, an id, the name, the colour (the mockup's hues, measured with the kinds in part 2).
FIXED = [(".", "floor", "Floor", "#2a3340"), ("_", "void", "Void", None), ("A", "spawn-a", "Spawn point \u00b7 Team A", "#3e76fd"), ("B", "spawn-b", "Spawn point \u00b7 Team B", "#e3002f"),
         ("123456789", "item", "Item spawn", "#f2c300"), ("?", "item-random", "Item spawn (random)", "#f2c300"), ("!", "enemy", "Enemy spawn", "#ef8fc0")]
FIXED_CHARS = "".join(f[0] for f in FIXED)
# The floor at a height other than 0: its character in `height`, its colour. A digit in `height` is that level (2 and up), should a map ever have one
LEVELS = [("+", "#55657c"), ("-", "#171d26")]
HEIGHT = {".": (0, None), "+": (1, LEVELS[0][1]), "-": (-1, LEVELS[1][1])}
EDGES = ("sealed", "void")
BLOCKS = ["Movement", "Normal Movement", "Line of Sight", "Line of Sight (Partial)", "Projectiles"]      # "(Partial)" is today's cards' word: the wording pass settles it
# The ten features: name, hover text. None is written in a file: features() works each out.
FEATURES = [("Elevation", "Has raised or sunken ground: height decides who can reach and target whom."),
            ("Multi-Floor", "Has more than one floor. Units on different floors cannot interact."),
            ("Void Gaps", "Has void to jump across or be pushed into."),
            ("Destructible Obstacles", "Has obstacles that can be destroyed."),
            ("Hazards", "Has obstacles that deal damage or inflict statuses themselves."),
            ("Special Tiles", "Has panels with rules of their own."),
            ("Item Spawns", "Items can be picked up here."),
            ("Enemy Spawns", "An enemy can appear here, hostile to both teams."),
            ("Stage Events", "The map itself changes on a schedule."),
            ("Airborne Disabled", "Airborne movement is disabled on at least one floor.")]
FILE_KEYS = ("slug", "place", "tagline", "art", "focus", "backdrop", "description", "quote", "modes", "floors", "obstacles", "items", "enemies", "rules", "areas", "pairs", "changelog")
ROSTER_ONLY = ("name", "universe", "release")
OBSTACLE_KEYS = ("id", "name", "kind", "letter", "key", "tone", "footprint", "note", "hp", "integrity", "blocks", "fields", "lines")

READ = r"""
const fs = require('fs'), path = require('path'), vm = require('vm'), root = process.argv[1];
const ctx = { console }; ctx.window = ctx;
ctx.document = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
vm.createContext(ctx);
const load = (rel) => vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel });
const has = (rel) => fs.existsSync(path.join(root, rel));
['lore/data/ambience.js', 'lore/data/archive-index.js', 'data/image-credits.js'].forEach(load);
['data/battlefield-roster.js', 'data/enemy-roster.js'].forEach((f) => { if (has(f)) load(f); });
const each = (dir) => (has(dir) ? fs.readdirSync(path.join(root, dir)) : []).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort();
const files = each('data/battlefields'); files.forEach((f) => load('data/battlefields/' + f));
const amb = ctx.ARCHIVE_AMBIENCE || {}, idx = ctx.ARCHIVE_INDEX || {}, credits = {};
Object.values(ctx.BATTLEFIELD_DATA || {}).forEach((s) => ['art', 'backdrop'].forEach((k) => { if (s && typeof s[k] === 'string') credits[s[k]] = !!ctx.IMAGE_CREDIT.get(s[k]); }));
process.stdout.write(JSON.stringify({
  roster: Array.isArray(ctx.BATTLEFIELD_ROSTER) ? ctx.BATTLEFIELD_ROSTER : null, fields: ctx.BATTLEFIELD_DATA || {}, files, items: each('data/items').map((f) => f.slice(0, -3)),
  enemies: Array.isArray(ctx.ENEMY_ROSTER) ? ctx.ENEMY_ROSTER.map((r) => ({ slug: r.slug, name: r.name })) : [],
  universes: (idx.universes || []).concat(amb.universes || []).map((u) => u.id), tracks: (amb.tracks || []).map((t) => t.id), credits }));
"""


def read(root):
    run = subprocess.run(["node", "-e", READ, str(root)], capture_output=True)
    if run.returncode: sys.exit("Could not read the battlefield data:\n" + run.stderr.decode("utf-8", "replace"))
    return json.loads(run.stdout.decode("utf-8"))

def az(name): return re.sub(r"(?i)^the\s+", "", name).lower()
def vkey(v): return [int(x) for x in re.findall(r"\d+", v or "")]
def tiles(n): return "%d tile%s" % (n, "" if n == 1 else "s")
def names(line, name):
    """Does this line name the enemy? Its name as whole words ("The Pirate's spawn chance" names The Pirate)."""
    return bool(re.search(r"(?<![\w-])%s(?![\w-])" % re.escape(name), line))
def key_of(o): return o.get("key") or o.get("letter") or ""
def is_release(r): return isinstance(r, dict) and bool(re.fullmatch(r"v\d+\.\d+\.\d+", r.get("version") or "")) and bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}", r.get("date") or ""))

def level(ch): return HEIGHT[ch][0] if ch in HEIGHT else int(ch)
def _rgb(c): return [int(c[i:i + 2], 16) for i in (1, 3, 5)]
def mix(c, other, t):
    """c with `other` mixed in, t from 0 to 1."""
    return "#%02x%02x%02x" % tuple(int(x + (y - x) * t + .5) for x, y in zip(_rgb(c), _rgb(other)))
def luminance(c):
    lin = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    r, g, b = [lin(v / 255) for v in _rgb(c)]
    return .2126 * r + .7152 * g + .0722 * b
def contrast(a, b):
    x, y = sorted((luminance(a), luminance(b)), reverse=True)
    return (x + .05) / (y + .05)
def colour_of(colour, tone=None):
    """A kind's colour as an obstacle of that tone shows it."""
    for name, other, hundredths in TONE_STEPS:
        if tone != name: continue
        for h in range(int(hundredths), -1, -1):        # as far as the step goes while the tile still reads at 3:1 on the floor
            c = mix(colour, other, h / 100)
            if contrast(c, FIXED[0][3]) >= 3: return c
    return colour
def ink(colour):
    """The ink of a mark on a tile of this colour."""
    return max(INKS, key=lambda i: contrast(colour, i))
def outside(rows):
    """The void panels the grid's edge reaches: void past the walls of a sealed floor, not a gap in it."""
    R, C = len(rows), len(rows[0]); seen, todo = set(), [(y, x) for y in range(R) for x in range(C) if (y in (0, R - 1) or x in (0, C - 1)) and rows[y][x] == "_"]
    while todo:
        p = todo.pop()
        if p in seen: continue
        seen.add(p); y, x = p
        todo += [(yy, xx) for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)) if 0 <= yy < R and 0 <= xx < C and rows[yy][xx] == "_" and (yy, xx) not in seen]
    return seen

def features(d, floors):
    """The names of the features a battlefield has, each by its rule."""
    kinds = {o.get("kind") for o in d["obstacles"]}
    has = {
        "Elevation": any(ch != "." for f in floors for r in f["height"] for ch in r),
        "Multi-Floor": len(floors) > 1,
        # void to jump or be pushed into: the edge itself, or void inside the map. Void the edge of a sealed floor reaches is past its walls
        "Void Gaps": any(f["edge"] == "void" or sum(r.count("_") for r in f["rows"]) > len(outside(f["rows"])) for f in floors),
        "Destructible Obstacles": any(isinstance(o.get("hp"), int) for o in d["obstacles"]),
        "Hazards": "Hazard" in kinds,
        "Special Tiles": "Special Tile" in kinds,
        "Item Spawns": bool(d["items"]),
        "Enemy Spawns": bool(d["enemies"]),
        "Stage Events": any(r.get("event") is True for r in d["rules"]),
        "Airborne Disabled": any(f["airborne"] is False for f in floors),
    }
    return [n for n, _ in FEATURES if has[n]]

def build(root):
    """Everything the battlefield data says, worked out. Returns (model, problems)."""
    root = Path(root).resolve()
    D, problems = read(root), []
    universes, kinds, modes = set(D["universes"]), {k[0] for k in KINDS}, {m[0] for m in MODES}
    enemy_name = {e["slug"]: e["name"] for e in D["enemies"]}
    if D["roster"] is None: problems.append("%s defines no BATTLEFIELD_ROSTER" % ROSTER); D["roster"] = []
    lines, seen = [], set()
    for i, r in enumerate(D["roster"]):
        at = "%s, %s: " % (ROSTER, (r.get("slug") if isinstance(r, dict) else None) or "line %d" % (i + 1))
        bad = lambda msg: problems.append(at + msg)
        if not isinstance(r, dict): bad("is not a line { slug, name, universe, release }"); continue
        slug = r.get("slug")
        if not isinstance(slug, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug): bad("the slug is lower case, with - for spaces"); continue
        if slug in seen: bad("the slug is in the roster twice"); continue
        seen.add(slug)
        if not isinstance(r.get("name"), str) or not r["name"].strip(): bad("no name")
        if r.get("universe") not in universes: bad('unknown universe "%s"' % r.get("universe"))
        if "release" not in r: bad("no release ({ version: 'v1.29.0', date: '2029-09-28' }, or null for one that comes with its mode)")
        elif r["release"] is not None and not is_release(r["release"]): bad("release reads { version: 'v1.29.0', date: '2029-09-28' }, or null")
        for k in r:
            if k not in ("slug", "name", "universe", "release", "finished"): bad('unknown field "%s"' % k)
        finished = r.get("finished") is True
        if "finished" in r and not finished: bad("finished is true, or left out")
        if finished and slug not in D["fields"]: bad("is finished but has no %s/%s.js" % (DIR, slug))
        rel = r.get("release") if is_release(r.get("release")) else None
        lines.append(dict(slug=slug, name=str(r.get("name") or slug), universe=r.get("universe") or "multiversal", release=rel, version=rel["version"] if rel else "", finished=finished,
                          line=i, href="battlefields/%s.html" % slug))
    lines.sort(key=lambda x: (0 if x["release"] else 1, vkey(x["version"]), az(x["name"]), x["slug"]))          # the grid: release, then A to Z; no release last
    by_slug = {x["slug"]: x for x in lines}
    for f in D["files"]:
        if f[:-3] not in D["fields"]: problems.append("%s/%s defines no BATTLEFIELD_DATA['%s'] (the key is the file's name)" % (DIR, f, f[:-3]))
    for sid in D["fields"]:
        if sid not in by_slug or not by_slug[sid]["finished"]: problems.append("%s/%s.js: no finished line for it in %s" % (DIR, sid, ROSTER))

    for x in lines:
        sid = x["slug"]
        if not x["finished"] or sid not in D["fields"]: continue
        d = D["fields"][sid]; at = "%s/%s.js: " % (DIR, sid)
        bad = lambda msg: problems.append(at + msg)
        if not isinstance(d, dict): bad("is not an object"); x["finished"] = False; continue
        if d.get("slug") != sid: bad("slug should be '%s'" % sid)
        for k in d:
            if k in ROSTER_ONLY: bad("`%s` is only in %s: take it out of this file" % (k, ROSTER))
            elif k not in FILE_KEYS: bad('unknown field "%s"' % k)
        for k in ("place", "tagline", "art", "quote"):
            if not isinstance(d.get(k), str) or not d[k].strip(): bad("no %s" % k)
        if str(d.get("tagline", "")).rstrip().endswith("."): bad("tagline ends with a full stop")
        if not (isinstance(d.get("description"), list) and d["description"] and all(isinstance(p, str) and p.strip() for p in d["description"])): bad("description is a list of paragraphs")
        art = str(d.get("art") or "")
        if art and not (root / art).is_file(): bad("%s does not exist" % art)
        if "focus" in d and not re.fullmatch(r"\d{1,3}% \d{1,3}%", str(d["focus"])): bad("focus should read like '50% 40%'")
        if "backdrop" in d:
            if not isinstance(d["backdrop"], str) or not (root / d["backdrop"]).is_file(): bad("backdrop: %s does not exist" % d["backdrop"])
            elif not D["credits"].get(d["backdrop"]): bad("backdrop: %s has no entry in data/image-credits.js" % d["backdrop"])
        ms = d.get("modes")
        if not (isinstance(ms, list) and ms): bad("modes is a list of at least one mode"); ms = []
        for m in ms:
            if m not in modes: bad('unknown mode "%s" (%s)' % (m, ", ".join(k[0] for k in MODES)))
        if len(set(ms)) != len(ms): bad("a mode is listed twice")

        # the obstacles
        obst, by_key, by_id = [], {}, {}
        if not isinstance(d.get("obstacles"), list): bad("obstacles is a list ([] when it has none)")
        for i, o in enumerate(d.get("obstacles") if isinstance(d.get("obstacles"), list) else []):
            who = "obstacle %s: " % ((o.get("name") if isinstance(o, dict) else None) or i + 1); ob = lambda msg, who=who: bad(who + msg)
            if not isinstance(o, dict): ob("is not an object"); continue
            for k in o:
                if k not in OBSTACLE_KEYS: ob('unknown field "%s"' % k)
            if not isinstance(o.get("name"), str) or not o["name"].strip(): ob("no name"); continue
            want_id = re.sub(r"[^a-z0-9]+", "-", o["name"].lower()).strip("-")
            if o.get("id") != want_id: ob("id should be '%s' (the name as a slug)" % want_id)
            if o.get("id") in by_id: ob("its id is on this map twice")
            if o.get("kind") not in kinds: ob('unknown kind "%s" (%s)' % (o.get("kind"), ", ".join(PLACE_ORDER)))
            letter, key = o.get("letter"), o.get("key")
            if letter is not None and not (isinstance(letter, str) and re.fullmatch(r"[A-Za-z0-9]{1,2}", letter)): ob("letter is one or two characters"); letter = None
            if letter in ("A", "B"): ob("the letter %s is a team's spawn point" % letter)
            if letter and letter in [p.get("letter") for p in obst]: ob("the letter %s is taken on this map" % letter)
            if key is not None and not (isinstance(key, str) and len(key) == 1): ob("key is one character"); key = None
            if key is not None and key == letter: ob("leave `key` out when it is the letter")
            k = key or letter
            if not k: ob("has no letter and no key: nothing says where it is on the map")
            elif len(k) != 1: ob("a letter of two characters needs a `key`, its one character in `rows`")
            elif k in FIXED_CHARS: ob("its character in `rows`, %s, is a fixed one" % k)
            elif k in by_key: ob("its character in `rows`, %s, is %s's too" % (k, by_key[k]["name"]))
            if "tone" in o and o["tone"] not in TONES: ob("tone is 'light' or 'dark' (or left out)")
            fp = o.get("footprint")
            if not (fp == "varies" or (isinstance(fp, list) and len(fp) == 2 and all(isinstance(n, int) and n > 0 for n in fp))): ob("footprint is [w, h] or 'varies'"); fp = "varies"
            if "note" in o and not (isinstance(o["note"], str) and o["note"].strip()): ob("note is a few words (or left out)")
            if "hp" in o and not (o["hp"] is None or (isinstance(o["hp"], int) and o["hp"] > 0)): ob("hp is a number, or null for Indestructible")
            if "integrity" in o and not (isinstance(o["integrity"], int) and o["integrity"] > 0): ob("integrity is a number")
            if "hp" in o and "integrity" in o: ob("has both hp and integrity")
            if "blocks" in o:
                if not isinstance(o["blocks"], list) or any(b not in BLOCKS for b in o["blocks"]): ob("blocks is a list of: %s ([] is Nothing)" % ", ".join(BLOCKS))
                elif len(set(o["blocks"])) != len(o["blocks"]): ob("blocks lists one twice")
            if "fields" in o and not (isinstance(o["fields"], list) and o["fields"] and all(isinstance(f, list) and len(f) == 2 and all(isinstance(t, str) and t.strip() for t in f) for f in o["fields"])):
                ob("fields is a list of [name, value]")
            if not (isinstance(o.get("lines"), list) and o["lines"] and all(isinstance(l, str) and l.strip() for l in o["lines"])): ob("lines is a list of at least one line")
            e = dict(o, key=k if k and len(k) == 1 else "", footprint=fp, lines=[l for l in o.get("lines") or [] if isinstance(l, str)]); obst.append(e)
            if e["key"] and e["key"] not in by_key and e["key"] not in FIXED_CHARS: by_key[e["key"]] = e
            by_id.setdefault(o.get("id"), e)

        # the enemies and the items
        enemies, ekeys = [], {}
        if not isinstance(d.get("enemies"), list): bad("enemies is a list ([] when it holds none)")
        for e in d.get("enemies") if isinstance(d.get("enemies"), list) else []:
            eid = e.get("enemy") if isinstance(e, dict) else None
            if not isinstance(eid, str): bad("enemies: an entry reads { enemy: 'the-pirate', spawn: '…' }"); continue
            if eid not in enemy_name: bad("enemies: %s is not in data/enemy-roster.js" % eid)
            if eid in [y["enemy"] for y in enemies]: bad("enemies lists %s twice" % eid); continue
            if not isinstance(e.get("spawn"), str) or not e["spawn"].strip(): bad("enemies: %s needs `spawn`, the line its sheet shows" % eid)
            for k in e:
                if k not in ("enemy", "spawn", "key"): bad('enemies: %s: unknown field "%s"' % (eid, k))
            if "key" in e:
                if not (isinstance(e["key"], str) and len(e["key"]) == 1) or e["key"] in FIXED_CHARS or e["key"] in by_key or e["key"] in ekeys: bad("enemies: %s: key is one character of `rows` that nothing else uses" % eid)
                else: ekeys[e["key"]] = eid
            enemies.append(dict(enemy=eid, spawn=str(e.get("spawn") or ""), key=e.get("key") if e.get("key") in ekeys else ""))
        items = []
        if not isinstance(d.get("items"), list): bad("items is a list ([] when it spawns none)")
        for e in d.get("items") if isinstance(d.get("items"), list) else []:
            iid = e.get("item") if isinstance(e, dict) else None
            if not isinstance(iid, str): bad("items: an entry reads { item: 'medkit' }"); continue
            if iid not in D["items"]: bad("items: %s has no data/items/%s.js" % (iid, iid))
            if iid in [y["item"] for y in items]: bad("items lists %s twice" % iid); continue
            for k in e:
                if k not in ("item", "count", "from", "spawn"): bad('items: %s: unknown field "%s"' % (iid, k))
            how = "from" if "from" in e else "count" if "count" in e else "panels"
            if how == "from":
                if e["from"] not in by_id: bad("items: %s: from names %s, which is not an obstacle of this battlefield" % (iid, e["from"]))
                if not isinstance(e.get("spawn"), str) or not e["spawn"].strip() or e["spawn"].startswith("Spawns:"): bad("items: %s: an item an obstacle gives needs `spawn`, its words" % iid)
                if "count" in e: bad("items: %s has both from and count" % iid)
            else:
                if "spawn" in e: bad("items: %s: `spawn` is written only for an item an obstacle gives; the rest is counted" % iid)
                if how == "count" and not (isinstance(e["count"], int) and e["count"] > 0): bad("items: %s: count is a number" % iid); e = dict(e, count=0)
            items.append(dict(item=iid, how=how, count=e.get("count") if how == "count" else None, giver=e.get("from") if how == "from" else None, spawn=str(e.get("spawn") or "") if how == "from" else ""))
        numbered = [i for i in items if i["how"] == "panels"]
        for n, i in enumerate(numbered): i["number"] = n + 1
        if numbered and any(i["how"] == "count" for i in items): bad("items: a map has numbered item panels or random ones with counts, not both")
        if len(numbered) > 9: bad("items: more than nine items with panels of their own")

        # the floors
        floors, used = [], set()
        if not (isinstance(d.get("floors"), list) and d["floors"]): bad("floors is a list of at least one floor")
        for fi, f in enumerate(d.get("floors") if isinstance(d.get("floors"), list) else []):
            who = "floor %d: " % (fi + 1); fb = lambda msg, who=who: bad(who + msg)
            if not isinstance(f, dict): fb("is not an object"); continue
            for k in f:
                if k not in ("name", "edge", "airborne", "rows", "height"): fb('unknown field "%s"' % k)
            if not isinstance(f.get("name"), str) or not f["name"].strip(): fb("no name")
            if f.get("edge") not in EDGES: fb("edge is 'sealed' or 'void'")
            if "airborne" in f and f["airborne"] is not False: fb("airborne is false, or left out")
            rows = f.get("rows")
            if not (isinstance(rows, list) and rows and all(isinstance(r, str) and r for r in rows)): fb("rows is a list of strings, one a row"); continue
            if len({len(r) for r in rows}) != 1: fb("its rows are not all the same length (%s)" % ", ".join(str(len(r)) for r in rows)); continue
            W, Hn = len(rows[0]), len(rows)
            for y, r in enumerate(rows):
                for xx, ch in enumerate(r):
                    if ch in by_key or ch in ekeys: used.add(ch)
                    elif ch not in FIXED_CHARS: fb("column %d row %d: the character %s is neither a fixed one nor an obstacle's" % (xx, y, ch))
                    elif ch.isdigit() and int(ch) > len(numbered): fb("column %d row %d: item spawn %s, but `items` has %d item%s with panels of their own" % (xx, y, ch, len(numbered), "" if len(numbered) == 1 else "s"))
            height = f.get("height")
            if height is None: height = ["." * W] * Hn
            elif not (isinstance(height, list) and len(height) == Hn and all(isinstance(r, str) and len(r) == W for r in height)): fb("height is rows the same size as `rows` (or left out when the floor is flat)"); height = ["." * W] * Hn
            elif any(ch not in "+-.23456789" for r in height for ch in r): fb("height holds . for 0, + for +1, - for -1 (a digit for a higher level)"); height = ["." * W] * Hn
            elif all(set(r) == {"."} for r in height): fb("leave `height` out when the floor is flat")
            if any(height[y][xx] != "." for y in range(Hn) for xx in range(W) if rows[y][xx] == "_"): fb("a void panel has a height")
            floors.append(dict(name=str(f.get("name") or ""), edge=f.get("edge") if f.get("edge") in EDGES else "sealed", airborne=False if f.get("airborne") is False else True, rows=rows, height=height, w=W, h=Hn))
        text = "".join(r for f in floors for r in f["rows"])
        for k, o in by_key.items():
            if floors and k not in used: bad("obstacle %s is not on the map (no %s in `rows`)" % (o["name"], k))
        for o in obst:
            o["panels"] = text.count(o["key"]) if o["key"] and by_key.get(o["key"]) is o else 0
            fp = o["footprint"]
            if fp != "varies" and o["panels"] % (fp[0] * fp[1]): bad("obstacle %s: its footprint, %d x %d, does not divide its %d panels" % (o["name"], fp[0], fp[1], o["panels"]))
            o["count"] = o["panels"] // (fp[0] * fp[1]) if fp != "varies" else None
            o["count_text"] = "%d panel%s" % (o["panels"], "" if o["panels"] == 1 else "s") if fp == "varies" else "\u00d7 %d" % o["count"]
        randoms = text.count("?")
        for i in items:
            if i["how"] == "panels":
                i["panels"] = text.count(str(i["number"]))
                if floors and not i["panels"]: bad("items: %s has no panel (no %d in `rows`), no count and no from" % (i["item"], i["number"]))
                i["spawn"] = tiles(i["panels"])
            elif i["how"] == "count": i["spawn"] = tiles(i["count"] or 0)
        counts = sum(i["count"] or 0 for i in items if i["how"] == "count")
        if floors and counts != randoms: bad("items: the counts add up to %d, the map has %d random item panel%s (?)" % (counts, randoms, "" if randoms == 1 else "s"))
        if floors and text.count("!") and not [e for e in enemies if not e["key"]]: bad("the map has an enemy spawn (!) and `enemies` names no enemy for it")
        if floors and len([e for e in enemies if not e["key"]]) > 1: bad("enemies: two enemies share the ! panels: give all but one a `key`")
        for e in enemies:
            if floors and e["key"] and e["key"] not in used: bad("enemies: %s: no %s in `rows`" % (e["enemy"], e["key"]))
        if floors and text.count("A") != text.count("B"): bad("the teams' spawn points differ: %d A, %d B" % (text.count("A"), text.count("B")))

        # the Stage Rules, the areas and the pairs
        rules = []
        if not isinstance(d.get("rules"), list): bad("rules is a list ([] when it has none)")
        for i, r in enumerate(d.get("rules") if isinstance(d.get("rules"), list) else []):
            who = "rule %s: " % ((r.get("title") if isinstance(r, dict) else None) or i + 1)
            if not isinstance(r, dict) or not isinstance(r.get("title"), str) or not r["title"].strip(): bad(who + "a rule reads { title, lines: [] }"); continue
            if not (isinstance(r.get("lines"), list) and r["lines"] and all(isinstance(l, str) and l.strip() for l in r["lines"])): bad(who + "lines is a list of at least one line"); continue
            for k in r:
                if k not in ("title", "lines", "event", "areas", "enemy"): bad(who + 'unknown field "%s"' % k)
            for k in ("event", "areas"):
                if k in r and r[k] is not True: bad(who + "%s is true, or left out" % k)
            if "enemy" in r and r["enemy"] not in [e["enemy"] for e in enemies]: bad(who + "enemy names %s, which `enemies` does not hold" % r["enemy"])
            if r.get("areas") is True and not (isinstance(d.get("areas"), dict) and d["areas"].get("list")): bad(who + "lists the areas, and the file has none")
            rules.append(r)
        inside = lambda fl, xx, y: isinstance(fl, int) and 1 <= fl <= len(floors) and isinstance(xx, int) and isinstance(y, int) and 0 <= xx < floors[fl - 1]["w"] and 0 <= y < floors[fl - 1]["h"]
        areas = None
        if "areas" in d:
            a = d["areas"]
            if not (isinstance(a, dict) and isinstance(a.get("noun"), str) and a["noun"].strip() and isinstance(a.get("list"), list) and a["list"]): bad("areas reads { noun: 'sector', list: [{ id, name, floor, rect }] }")
            else:
                out = []
                for e in a["list"]:
                    who = "area %s: " % ((e.get("name") if isinstance(e, dict) else None) or "?")
                    if not isinstance(e, dict) or not isinstance(e.get("name"), str): bad(who + "an area reads { id, name, floor, rect: [x0, y0, x1, y1] }"); continue
                    if e.get("id") != re.sub(r"[^a-z0-9]+", "-", e["name"].lower()).strip("-"): bad(who + "id is the name as a slug")
                    if e.get("id") in [o["id"] for o in out]: bad(who + "its id is listed twice")
                    rects = [e["rect"]] if "rect" in e else e.get("rects")
                    if ("rect" in e) == ("rects" in e) or not (isinstance(rects, list) and rects and all(isinstance(q, list) and len(q) == 4 for q in rects)): bad(who + "has one `rect`, [x0, y0, x1, y1], or `rects`, a list of them"); continue
                    if floors and any(not (inside(e.get("floor"), q[0], q[1]) and inside(e.get("floor"), q[2], q[3]) and q[0] <= q[2] and q[1] <= q[3]) for q in rects): bad(who + "a rect is not inside its floor's grid, corner to corner"); continue
                    for k in e:
                        if k not in ("id", "name", "floor", "rect", "rects"): bad(who + 'unknown field "%s"' % k)
                    cells = {(xx, y) for q in rects for xx in range(q[0], q[2] + 1) for y in range(q[1], q[3] + 1)}
                    fl = floors[e["floor"] - 1] if floors else None
                    # the ground of an area: its panels at height 0 that hold nothing in the way (floor, a spawn, a Special Tile)
                    ground = sum(1 for xx, y in cells if fl and fl["height"][y][xx] == "." and (fl["rows"][y][xx] in FIXED_CHARS.replace("_", "") or (by_key.get(fl["rows"][y][xx]) or {}).get("kind") == "Special Tile"))
                    out.append(dict(id=e.get("id"), name=e["name"], floor=e.get("floor"), rects=rects, panels=len(cells), ground=ground))
                areas = dict(noun=a["noun"], list=out)
        pairs = []
        if "pairs" in d:
            if not (isinstance(d["pairs"], list) and d["pairs"]): bad("pairs is a list of { a: [floor, x, y], b: [floor, x, y] } (or left out)")
            for i, p in enumerate(d["pairs"] if isinstance(d["pairs"], list) else []):
                ends = [p.get("a"), p.get("b")] if isinstance(p, dict) else []
                if len(ends) != 2 or any(not (isinstance(e, list) and len(e) == 3) for e in ends): bad("pair %d reads { a: [floor, x, y], b: [floor, x, y] }" % (i + 1)); continue
                if not floors: continue
                if any(not inside(*e) for e in ends): bad("pair %d: an end is not inside its floor's grid" % (i + 1)); continue
                what = [by_key.get(floors[e[0] - 1]["rows"][e[2]][e[1]]) for e in ends]
                if any(not o or o.get("kind") != "Access Point" for o in what): bad("pair %d does not join two Access Points" % (i + 1)); continue
                pairs.append(dict(a=ends[0], b=ends[1], number=len(pairs) + 1))
        if not isinstance(d.get("changelog"), list): bad("changelog is a list ([] when there is nothing besides the release)")
        for e in d.get("changelog") if isinstance(d.get("changelog"), list) else []:
            if not isinstance(e, dict) or not e.get("version") or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", e.get("date") or ""): bad("a changelog entry needs a version and a date like 2027-04-28")
            elif any(c.get("type") == "release" for c in e.get("changes") or []): bad("the release is not a changelog entry: it is the badge")

        # an enemy's rule lines: of every rule marked with it the first line, then every obstacle line that names it, then those rules' other lines
        for e in enemies:
            mine = [r for r in rules if r.get("enemy") == e["enemy"]]; nm = enemy_name.get(e["enemy"])
            e["rule"] = [r["lines"][0] for r in mine] + [l for o in obst for l in o["lines"] if nm and names(l, nm)] + [l for r in mine for l in r["lines"][1:]]
        # the floors' labels and notes, the numbers
        for fi, f in enumerate(floors):
            f["label"] = "Floor %d \u00b7 %s" % (fi + 1, f["name"])
            f["notes"] = (["Above Floor %d" % fi] if fi else []) + (["Airborne disabled"] if f["airborne"] is False else []) + (["Sealed"] if f["edge"] == "sealed" else []) \
                + (["Spawn point"] if len(floors) > 1 and "A" in "".join(f["rows"]) else [])
        levels = sorted({level(f["height"][y][xx]) for f in floors for y in range(f["h"]) for xx in range(f["w"]) if f["rows"][y][xx] != "_"})
        W, Hn = max([f["w"] for f in floors] or [0]), max([f["h"] for f in floors] or [0])
        spawns = text.count("A")
        x.update(place=d.get("place") or "", tagline=d.get("tagline") or "", art=art, img=art, shown=bool(art and (root / art).is_file() and D["credits"].get(art)), credited=bool(D["credits"].get(art)), focus=d.get("focus") or "",
                 backdrop=d.get("backdrop") or "", description=d.get("description") or [], quote=d.get("quote") or "", modes=[m for m in ms if m in modes], track="battlefield-" + sid if "battlefield-" + sid in D["tracks"] else "",
                 floors=floors, obstacles=obst, items=items, enemies=enemies, rules=rules, areas=areas, pairs=pairs, changelog=d.get("changelog") if isinstance(d.get("changelog"), list) else [],
                 size=(W, Hn), size_text="%d \u00d7 %d" % (W, Hn), features=features(dict(obstacles=obst, items=items, enemies=enemies, rules=rules), floors) if floors else [],
                 numbers=[("Size", "%d \u00d7 %d" % (W, Hn)), ("Floors", str(len(floors))), ("Panels in play", "{:,}".format(len(text) - text.count("_"))), ("Spawn points", "%d a team" % spawns),
                          ("Item spawns", str(sum(text.count(c) for c in "123456789?"))), ("Enemy spawns", str(text.count("!") + sum(text.count(k) for k in ekeys))),
                          ("Height levels", str(len(levels))), ("Obstacles", str(len(obst)))], levels=levels)
    model = dict(fields=lines, by_slug=by_slug, enemy_names=enemy_name)
    return model, problems

# ---------- what the other scripts ask ----------
def _held(model, group, key, slug):
    """Every finished battlefield whose `items` or `enemies` holds the slug, by release, then in the order of the roster's lines."""
    out = []
    for b in sorted(model["fields"], key=lambda x: (0 if x["release"] else 1, vkey(x["version"]), x["line"])):
        for e in b.get(group) or []:
            if b["finished"] and e[key] == slug: out.append((b, e))
    return out
def where_item(model, slug):
    """The battlefields that spawn an item: slug, name, href, img (the battlefield's picture) and the item's spawn text."""
    return [dict(slug=b["slug"], name=b["name"], href=b["href"], img=b["img"], spawn=e["spawn"]) for b, e in _held(model, "items", "item", slug)]
def where_enemy(model, slug):
    """The battlefields that hold an enemy: as where_item, with its spawn line and its rule lines."""
    return [dict(slug=b["slug"], name=b["name"], href=b["href"], img=b["img"], spawn=e["spawn"], rule=list(e["rule"])) for b, e in _held(model, "enemies", "enemy", slug)]
def _release(model, group, key, slug):
    rels = [b["release"] for b, _ in _held(model, group, key, slug) if b["release"]]
    return min(rels, key=lambda r: vkey(r["version"])) if rels else None
def item_release(model, slug): return _release(model, "items", "item", slug)
def enemy_release(model, slug): return _release(model, "enemies", "enemy", slug)
def holds_enemy(model, slug):
    """Does any battlefield's file hold this enemy? (its release is then the battlefield's, and its roster line carries none)"""
    return bool(_held(model, "enemies", "enemy", slug))

def main():
    root = Path(sys.argv[sys.argv.index("--root") + 1]) if "--root" in sys.argv else Path(__file__).resolve().parents[2]
    model, problems = build(root)
    done = [b for b in model["fields"] if b["finished"] and "floors" in b]
    print("battlefield_data \u00b7 %s\n%d battlefields \u00b7 %d finished" % (root, len(model["fields"]), len(done)))
    for b in model["fields"]:
        rel = b["release"]["version"] if b["release"] else "with its mode"
        if b not in done: print("\n%s (%s, %s) \u00b7 planned" % (b["name"], b["universe"], rel)); continue
        print("\n%s (%s, %s) \u00b7 %s \u00b7 %s" % (b["name"], b["universe"], rel, b["place"], b["tagline"]))
        print("  " + " \u00b7 ".join("%s %s" % kv for kv in b["numbers"]))
        for f in b["floors"]: print("  %s (%d \u00d7 %d)%s" % (f["label"], f["w"], f["h"], ": " + ", ".join(f["notes"]) if f["notes"] else ""))
        print("  Features: " + ", ".join(b["features"]))
        print("  Fought in: " + ", ".join(b["modes"]))
        for kind, _, colour in KINDS:
            for o in b["obstacles"]:
                if o.get("kind") == kind: print("  %-13s %-2s %-22s %s%s" % (kind, o.get("letter") or "", o["name"], o["count_text"], " (%s)" % o["tone"] if o.get("tone") else ""))
        for i in b["items"]: print("  item  %s %s: %s" % (i.get("number") or ("?" if i["how"] == "count" else "-"), i["item"], i["spawn"]))
        for e in b["enemies"]: print("  enemy %s: %s (%d rule lines)" % (e["enemy"], e["spawn"], len(e["rule"])))
        for a in (b["areas"] or {}).get("list", []): print("  %s %s: %d panels, %d of them ground" % (b["areas"]["noun"], a["name"], a["panels"], a["ground"]))
        for p in b["pairs"]: print("  pair %d: floor %d (%d, %d) and floor %d (%d, %d)" % ((p["number"],) + tuple(p["a"]) + tuple(p["b"])))
    if problems:
        print("\nNOT RIGHT:"); [print("  - " + p) for p in problems]; sys.exit(2)
    print("\nNothing wrong with the data.")

if __name__ == "__main__":
    main()
