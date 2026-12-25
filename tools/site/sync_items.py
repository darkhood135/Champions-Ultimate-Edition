#!/usr/bin/env python3
"""
sync_items.py - writes items.html, the item sheets and data/items.js from the data (2026-12-23)
Plan: Project doc claude/items-pages-plan.md.

  python3 tools/site/sync_items.py                 report only; writes nothing
  python3 tools/site/sync_items.py --apply         write
  python3 tools/site/sync_items.py --only medkit   just these sheets (or several: medkit,lantern); never data/items.js
  --root SITE                                      work on another copy of the site

Everything is written whole, in LF; nothing on items.html or an item sheet is written by hand. To change one, change the data:
  name, type, universe, art, summary, description,
  the effect, tags, foundOn, changelog           data/items/<slug>.js (new ones start from data/items/_template.js)
  the order of the sheets                        A to Z by name, a leading "The" ignored
  who creates it, and "In <Champion>'s kit"      the Champions' data files: every ability of a Leader Ability or a kit, in
                                                 every form, with a line that names the item ("Medkit" in quotes, or
                                                 Medkit item). A Champion whose line Gains or Grants it is a creator, and
                                                 the creators must be exactly the Champions whose `items` list the slug.
  a creator's name, role, portrait               data/roster.js
  the release badge                              the item's own `release`; else the earliest among the Champions who create
                                                 it; else the launch
  a type's colour, how it is used, its address   TYPES below
  the backdrop, the music, the universe link     the item's `universe`, else Multiversal (lore/data/ambience.js, data/links.js)
  the index's filter pills                       the types, sources, universes and tags the items have: a pill that would
                                                 match nothing is not written, and every count is worked out here
  a battlefield's name and picture               the battlefield page's title and images/battlefields/<slug>.jpg
  tag categories and definitions                 data/tags.js, and data/item-tags.js for tags only an item carries
  the art credit                                 data/image-credits.js. A picture with no entry there is NOT shown: the sheet
                                                 draws a lettered tile in the type's colour instead.
It writes, in this order:
  data/items.js            name, img, href, type and desc ("Type · summary") for every item, A to Z, as Champion sheets,
                           the home page's count and the checks read it
  items/<slug>.html        css/site-bar.css + css/champion-sheet.css + css/entity-sheet.css (shared with the summon sheets)
                           + css/item-sheet.css; the site bar as sync_site_bar.py stamps it; then data/statuses.js and
                           js/term-tips.js (the box a status name opens), js/site-page.js and the Archive's shell last.
                           The page has no script of its own.
  items.html               css/site-bar.css + css/champions-roster.css (the Champions page's frame: toolbar, filter rail,
                           cards, spotlight) + css/entity-index.css (shared with summons.html) + css/items-index.css; one card
                           per item A to Z, and one spotlight panel per item, each after an empty element with the item's
                           slug as its id: CSS shows the panel whose element is the page's :target (items.html#medkit).
                           js/entity-index.js (shared with summons.html) adds search, the filters, pressing a card, Esc,
                           focus, the filter drawer and the phone's bottom sheet; it reads its four filter groups (type,
                           src, uni: any of the pressed pills; tag: all of them), its nouns and what the search looks in
                           (name, creators, battlefields) from the page. A card with a home universe carries
                           data-backdrop: selected, the page shows that universe's backdrop; the music stays Multiversal's.
                           Without JavaScript every card is a link to its sheet.

Effect lines are the data's, word for word: **bold** and *italic* as on Champion sheets, and a link's name in "quotes" is a
link to its page. A status's name in "quotes" (a name in data/statuses.js) is the term a Champion sheet draws, coloured by
its tier; js/term-tips.js opens its box from data/statuses.js (sync_summons.py, effect()). Run this again when a status is
added, renamed or changes tier. Other quoted names (the item's own, "Acid Spill", "Item") stay plain words.
A sheet's one-line rule (its summary) and its description are written the same way for statuses (sync_summons.py, prose();
since 2026-12-25): a quoted status there is a term too. The description is in the page twice and one copy shows at any
width, so a term in it is there twice as well. The changelog has no terms, and neither has items.html.
If a file an item needs is missing or cut short, a type, universe, tag or battlefield is unknown, or the creators and the
`items` lists disagree, the problems are listed and nothing is written. A line outside a Leader Ability or a kit (a synergy,
a costume) that names an item is reported, never used. --only writes sheets alone (never data/items.js or items.html).
Exit code: 0 in step (or written), 1 changes waiting (report only), 2 problems.
Needs Node, to read the data files.
"""
import html, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE)]
import sync_site_bar
import sync_summons as SS        # the helpers that are not about summons: md, effect, summoner_slots, fmt_date, js_str

E, A, md, plain, fmt_date, js_str = SS.E, SS.A, SS.md, SS.plain, SS.fmt_date, SS.js_str
INDEX = "data/items.js"
PAGE = "items.html"
STYLES = ["css/site-bar.css", "css/champion-sheet.css", "css/entity-sheet.css", "css/item-sheet.css"]
SCRIPTS = ["data/statuses.js", "js/term-tips.js", "js/site-page.js", "lore/archive-shell.js"]       # as the summon sheets
PAGE_STYLES = ["css/site-bar.css", "css/champions-roster.css", "css/entity-index.css", "css/items-index.css"]     # entity-index: shared with summons.html
PAGE_SCRIPTS = ["js/entity-index.js", "js/site-page.js", "lore/archive-shell.js"]
SECTION = "#f3a75c"                                                              # the Items section's colour (css/home.css)
# The types: colour (the item's accent on its card, its spotlight and its sheet), whether it is held and not used, the note
# beside the sheet's "Effect" title, and the id of its definition in The Catechism. Until catechism.html has that id the
# badge leads to the Catechism's Items heading (CATECHISM_ITEMS).
USED, HELD = "Used with the Item action", "Works while held \u2014 never used with the Item action"
TYPES = [("Consumable", "#6ad896", False, USED, "consumable"), ("Throwable", "#ff8a5d", False, USED, "throwable"),
         ("Deployable", "#6bb4ff", False, USED, "deployable"), ("Trinket", "#ffd680", True, HELD, "trinket")]
CATECHISM, CATECHISM_ITEMS = "catechism.html", "items"
LAUNCH = "v1.0.0"
RESERVED = {"main", "toolbar", "search", "filter-toggle", "filter-count", "count", "total", "roster-layout", "filter-panel", "filters-title", "clear-filters",
            "filter-close", "filter-find", "filter-find-none", "active-chips", "flat-grid", "no-results", "clear-everything", "spotlight", "scrim", "items-status"}   # ids items.html uses itself
GRANTS = r"\b(?:[Gg]ains?|[Gg]rants?)\b"

# ---- the fixed words ----
NO_CREATOR, NO_FIELD = "No Champion creates it", "No battlefield spawns it"
NO_PICTURE = "No picture yet"
SUBTITLE = "Things a Champion can pick up, be handed, throw or hold in battle."
NOJS = "Search, the filters and the spotlight need JavaScript. Every card opens its item\u2019s sheet."
HINT = "Click an item to see it here."
SOURCES = [("champion", "Created by a Champion"), ("battlefield", "Found on a battlefield")]        # the filter's Source group: an item can be both
HELD_FACT = "Held, not used"
PIN = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 14.5s4.5-4.2 4.5-8A4.5 4.5 0 0 0 3.5 6.5c0 3.8 4.5 8 4.5 8z"/><circle cx="8" cy="6.5" r="1.6"/></svg>'

READ = r"""
const fs = require('fs'), path = require('path'), vm = require('vm'), root = process.argv[1];
const ctx = { console }; ctx.window = ctx;
ctx.document = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
vm.createContext(ctx);
const load = (rel) => vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel });
const has = (rel) => fs.existsSync(path.join(root, rel));
['data/roster.js', 'data/links.js', 'data/tags.js', 'data/statuses.js', 'lore/data/ambience.js', 'lore/data/archive-index.js', 'data/image-credits.js'].forEach(load);
if (has('data/item-tags.js')) load('data/item-tags.js');
if (has('data/items.js')) load('data/items.js');
const each = (dir) => (has(dir) ? fs.readdirSync(path.join(root, dir)) : []).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort();
const files = each('data/items'); files.forEach((f) => load('data/items/' + f));
each('data/champions').forEach((f) => load('data/champions/' + f));
const C = ctx.CHAMPIONS || {}, champions = {};
// every string of a Champion file that is not an effect line of the Leader Ability or of a kit: [where, text]
const elsewhere = (c) => {
  const out = [], walk = (o, at) => {
    if (typeof o === 'string') { out.push([at, o]); return; }
    if (Array.isArray(o)) { o.forEach((x, i) => walk(x, at + '[' + i + ']')); return; }
    if (o && typeof o === 'object') Object.keys(o).forEach((k) => walk(o[k], at ? at + '.' + k : k));
  };
  Object.keys(c).forEach((k) => {
    if (k === 'leader') { const l = Object.assign({}, c.leader); delete l.effects; walk(l, 'leader'); }
    else if (k === 'forms') (c.forms || []).forEach((f, i) => { const g = Object.assign({}, f); delete g.kit; walk(g, 'forms[' + i + ']');
      const strip = (a, at) => { if (!a) return; const b = Object.assign({}, a); delete b.effects; walk(b, at); };
      const kit = f.kit || {}; strip(kit.basic, 'forms[' + i + '].kit.basic'); strip(kit.corePassive, 'forms[' + i + '].kit.corePassive');
      ['specials', 'passives', 'ultimatums'].forEach((g2) => (kit[g2] || []).forEach((a, j) => strip(a, 'forms[' + i + '].kit.' + g2 + '[' + j + ']'))); });
    else walk(c[k], k);
  });
  return out;
};
Object.keys(C).forEach((s) => {
  const c = C[s];
  champions[s] = { items: c.items || [], release: c.release || null, colors: c.colors || {}, leader: c.leader || null,
    forms: (c.forms || []).map((f) => ({ name: f.name, kind: f.kind, colors: f.colors || {}, loadout: f.loadout || null, kit: f.kit || {} })), elsewhere: elsewhere(c) };
});
const amb = ctx.ARCHIVE_AMBIENCE || {}, idx = ctx.ARCHIVE_INDEX || {}, credits = {};
Object.values(ctx.ITEM_DATA || {}).forEach((s) => { if (s && typeof s.art === 'string') credits[s.art] = { html: ctx.IMAGE_CREDIT.html(s.art, { none: 'cs-uncredited' }), known: !!ctx.IMAGE_CREDIT.get(s.art) }; });
process.stdout.write(JSON.stringify({
  roster: (ctx.ROSTER || []).map((r) => ({ slug: r.slug, name: r.name, role: r.role, universe: r.universe, portrait: r.portrait, finished: !!r.finished })),
  champions, items: ctx.ITEM_DATA || {}, files, index: ctx.ITEMS || null,
  links: Object.keys(ctx.LINKS || {}).map((n) => ({ name: n, category: ctx.LINKS[n].category, href: ctx.LINKS[n].href, universe: ctx.LINKS[n].universe || null })),
  tags: ctx.TAGS || {}, itemTags: ctx.ITEM_TAGS || {}, current: idx.current || null,
  statuses: Object.fromEntries(Object.keys(ctx.STATUSES || {}).map((n) => [n, ctx.STATUSES[n].tier])),      // a status's name > its tier
  universes: (idx.universes || []).concat(amb.universes || []).map((u) => ({ id: u.id, title: u.title || null, color: u.color || null, emblem: u.emblem || null, backdrop: !!u.backdrop })), credits }));
"""


def read(root):
    run = subprocess.run(["node", "-e", READ, str(root)], capture_output=True)
    if run.returncode: sys.exit("Could not read the data files:\n" + run.stderr.decode("utf-8", "replace"))
    return json.loads(run.stdout.decode("utf-8"))

def names(line, name):
    """Does this line name the item? "Medkit" in quotes, or Medkit item / Medkit items without them."""
    t, n = plain(line), re.escape(name)
    return bool(re.search(r'"%s"' % n, t) or re.search(r'(?<![\w"])%s(?=\s+items?\b)' % n, t))

def az(name): return re.sub(r"(?i)^the\s+", "", name).lower()
def letters(name): return "".join(w[0] for w in re.sub(r"(?i)^the\s+", "", name).split()[:2]).upper()
def text(s): return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s))).strip()

# ---------- the model ----------
def build(root):
    """Everything the sheets and data/items.js say, worked out from the data. Returns (model, problems)."""
    root = Path(root).resolve()
    D, problems = read(root), []
    title, ucolor, emblem = {}, {}, {}
    for u in D["universes"]:
        for k, into in (("title", title), ("color", ucolor), ("emblem", emblem)):
            if u.get(k) and u["id"] not in into: into[u["id"]] = u[k]
    backdrops = {u["id"] for u in D["universes"] if u.get("backdrop")}
    uni_link = {l["universe"]: l for l in D["links"] if l["category"] == "universe" and l["universe"]}
    links = {l["name"]: l for l in D["links"]}
    tag_cat = {n: t.get("category") for n, t in D["tags"].items()}
    cats = dict(SS.TAG_CATS)
    for n, t in D["itemTags"].items():
        if n in tag_cat: problems.append('data/item-tags.js: "%s" is in data/tags.js too; a tag lives in one file' % n)
        if t.get("category") not in cats: problems.append('data/item-tags.js: "%s" has no category from the six' % n)
        if not t.get("def"): problems.append('data/item-tags.js: "%s" has no definition' % n)
        tag_cat[n] = t.get("category")
    tag_def = {n: t.get("def", "") for n, t in list(D["tags"].items()) + list(D["itemTags"].items())}
    key = lambda v: [int(x) for x in re.findall(r"\d+", v)]
    types = {t[0]: t for t in TYPES}
    cat_file = root / CATECHISM
    cat_ids = set(re.findall(r'\bid="([^"]+)"', cat_file.read_text(encoding="utf-8"))) if cat_file.is_file() else set()
    if CATECHISM_ITEMS not in cat_ids: problems.append('%s has no id="%s" (where a type badge leads until its own definition is written)' % (CATECHISM, CATECHISM_ITEMS))
    launch_date = min((c["release"]["date"] for c in D["champions"].values() if (c.get("release") or {}).get("version") == LAUNCH and c["release"].get("date")), default=None)   # the launch: the earliest v1.0.0 date a Champion carries
    by_slug = {r["slug"]: r for r in D["roster"]}

    for f in D["files"]:
        if f[:-3] not in D["items"]: problems.append("data/items/%s defines no ITEM_DATA['%s'] (the key is the file's name)" % (f, f[:-3]))
    for slug, c in D["champions"].items():
        for i in c["items"]:
            if i not in D["items"]: problems.append("data/champions/%s.js lists the item %s, which has no data/items/%s.js" % (slug, i, i))

    fields, out, elsewhere = {}, [], []
    def field(slug):
        if slug not in fields:
            p = root / "battlefields" / (slug + ".html"); t = p.read_text(encoding="utf-8") if p.is_file() else ""
            m = re.search(r'<h1 class="name">(.*?)</h1>', t, re.S)
            fields[slug] = dict(slug=slug, name=text(m.group(1)), href="battlefields/%s.html" % slug, img="images/battlefields/%s.jpg" % slug) if m and t.count("</html>") == 1 else None
        return fields[slug]

    for sid in sorted(D["items"], key=lambda s: (az(str(D["items"][s].get("name") or s)), s)):
        s = D["items"][sid]
        at = "data/items/%s.js: " % sid
        bad = lambda msg: problems.append(at + msg)
        if s.get("slug") != sid: bad("slug should be '%s'" % sid)
        if sid in RESERVED: bad("the slug is an id items.html uses itself; pick another")
        for k in ("name", "type", "art", "summary", "description"):
            if not isinstance(s.get(k), str) or not s[k].strip(): bad("no %s" % k)
        name = str(s.get("name") or sid)
        T = types.get(s.get("type"))
        if not T: bad('unknown type "%s" (Consumable, Throwable, Deployable or Trinket)' % s.get("type")); T = TYPES[0]
        tname, tcolor, held, note, anchor = T
        if str(s.get("summary", "")).rstrip().endswith("."): bad("summary ends with a full stop (the sheet adds it)")
        if str(s.get("summary", "")).startswith(tname + " \u00b7"): bad("summary starts with the type (data/items.js adds it)")
        u = s.get("universe") or "multiversal"
        if "universe" in s and s["universe"] == "multiversal": bad("leave `universe` out for Multiversal")
        if u not in title or u not in ucolor: bad('unknown universe "%s"' % u)
        ul = uni_link.get(u)
        if not ul: bad("no Universe link in data/links.js for the universe %s" % u)
        # the picture: shown only with a credit
        art = str(s.get("art") or ""); there = bool(art) and (root / art).is_file()
        cred = D["credits"].get(art) or dict(html="", known=False)
        if cred["known"] and not there: bad("%s has a credit in data/image-credits.js but the file does not exist" % art)
        if "focus" in s and not re.fullmatch(r"\d{1,3}% \d{1,3}%", str(s["focus"])): bad("focus should read like '50% 40%'")
        # the effect
        e = s.get("effect") or {}
        if not isinstance(e.get("name"), str) or not e["name"].strip(): bad("the effect has no name")
        lines = e.get("lines")
        if not (isinstance(lines, list) and lines and all(isinstance(l, str) and l.strip() for l in lines)): bad("effect.lines is a list of lines"); lines = []
        if held and ("target" in e or "range" in e): bad("a %s is held, never used: leave out effect.target and effect.range" % tname)
        if not held and not (isinstance(e.get("target"), str) and e["target"].strip()): bad("the effect has no target")
        if "range" in e and not (isinstance(e["range"], str) and e["range"].strip() and e["range"] != "N/A"): bad("effect.range is left out when the item has none")
        for k in e:
            if k not in ("name", "target", "range", "lines"): bad('unknown effect field "%s"' % k)
        tags = s.get("tags") or []
        for t in tags:
            if t not in tag_cat: bad('the tag "%s" is in neither data/tags.js nor data/item-tags.js' % t)
        if len(set(tags)) != len(tags): bad("a tag is listed twice")
        # found on
        found = []
        if not isinstance(s.get("foundOn"), list): bad("foundOn is a list ([] when no battlefield spawns it)")
        for x in s.get("foundOn") or []:
            b = field(str(x.get("battlefield")))
            if not b: bad("foundOn: battlefields/%s.html does not exist, is cut short or has no title" % x.get("battlefield")); continue
            if not isinstance(x.get("spawn"), str) or not x["spawn"].strip() or x["spawn"].startswith("Spawns:"): bad('foundOn: %s needs `spawn`, the words after "Spawns: "' % b["slug"])
            if not (root / b["img"]).is_file(): bad("foundOn: %s does not exist" % b["img"])
            if b["slug"] in [f["slug"] for f in found]: bad("foundOn lists %s twice" % b["slug"])
            found.append(dict(b, spawn=str(x.get("spawn") or "")))
        # in Champions' kits, in roster order: every ability with a line that names the item
        kits = []
        for r in D["roster"]:
            c = D["champions"].get(r["slug"])
            if not c: continue
            cards = []
            for slot, colour, a in SS.summoner_slots(c):
                hits = [l for l in a.get("effects") or [] if isinstance(l, str) and names(l, name)]
                if hits: cards.append(dict(slot=slot, color=colour, name=a["name"], lines=hits, grants=any(re.search(GRANTS, plain(l)) for l in hits)))
            for where, t in c["elsewhere"]:
                if names(t, name): elsewhere.append("data/champions/%s.js, %s names the item %s outside a kit: %s" % (r["slug"], where, name, plain(t)[:90]))
            creator = any(k["grants"] for k in cards)
            if creator != (sid in c["items"]):
                problems.append("%s: %s %s" % (sid, r["name"], "has a line that grants it but does not list it in `items` (data/champions/%s.js)" % r["slug"] if creator
                                                else "lists it in `items` but no line of their Leader Ability or kit Gains or Grants it"))
            if cards:
                if not r["finished"]: problems.append("data/roster.js: %s names the item %s in a kit but is not finished" % (r["slug"], sid))
                kits.append(dict(slug=r["slug"], name=r["name"], role=r["role"], portrait=r.get("portrait") or "", accent=(c["colors"] or {}).get("accent") or "#9aa0ab",
                                 release=c.get("release"), creator=creator, cards=cards, grants=["%s \u00b7 %s" % (k["slot"], k["name"]) for k in cards if k["grants"]]))
        creators = [k for k in kits if k["creator"]]
        # release: its own, else the earliest among the Champions who create it, else the launch
        own = s.get("release")
        if own is not None and not (isinstance(own, dict) and re.fullmatch(r"v\d+\.\d+\.\d+", own.get("version") or "") and re.fullmatch(r"\d{4}-\d{2}-\d{2}", own.get("date") or "")):
            bad("release reads { version: 'v1.12.0', date: '2028-04-28' }"); own = None
        rels = [k["release"] for k in creators if (k["release"] or {}).get("version")]
        rel = own or (min(rels, key=lambda x: key(x["version"])) if rels else dict(version=LAUNCH, date=launch_date))
        v = rel["version"]
        came = bool(D["current"]) and key(v) <= key(D["current"])
        release = dict(text="Launch \u00b7 %s" % LAUNCH if v == LAUNCH else ("Added in " if came else "Coming in ") + v, upcoming=v != LAUNCH and not came, date=fmt_date(rel.get("date")), own=bool(own), version=v)
        for x in s.get("changelog") or []:
            if not x.get("version") or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", x.get("date") or ""): bad("a changelog entry needs a version and a date like 2027-04-28")
            if any(c.get("type") == "release" for c in x.get("changes") or []): bad("the release is not a changelog entry: it is the badge")
        if not isinstance(s.get("changelog"), list): bad("changelog is a list ([] when there is nothing besides the release)")
        out.append(dict(
            id=sid, href="items/%s.html" % sid, name=name, type=tname, color=tcolor, held=held, note=note, type_href="%s#%s" % (CATECHISM, anchor if anchor in cat_ids else CATECHISM_ITEMS),
            type_defined=anchor in cat_ids, universe=u, backdrop=u if u != "multiversal" and u in backdrops else "", universe_title=title.get(u) or u, universe_color=ucolor.get(u) or "#8b919c", emblem=emblem.get(u) or "",
            link=dict(name=ul["name"], href=ul["href"]) if ul else None, art=art, shown=bool(cred["known"] and there), credit=cred["html"], credited=cred["known"], letters=letters(name),
            focus=s.get("focus") or "", summary=s.get("summary", ""), description=s.get("description", ""),
            effect=dict(name=e.get("name", ""), target=e.get("target") or "", range=e.get("range") or "", lines=lines),
            tags=[(cat, col, [(t, tag_def.get(t, "")) for t in tags if tag_cat.get(t) == cat]) for cat, col in SS.TAG_CATS if any(tag_cat.get(t) == cat for t in tags)], tag_names=tags,
            found=found, kits=kits, creators=creators, release=release, changelog=s.get("changelog") or []))
    for i, m in enumerate(out):
        m["pos"], m["of"], m["prev"], m["next"] = i + 1, len(out), out[i - 1]["id"], out[(i + 1) % len(out)]["id"]
    if not D["statuses"]: problems.append("data/statuses.js defines no statuses")
    M = dict(items=out, links=links, statuses=D["statuses"], old_index=D["index"], tag_order=list(D["itemTags"]) + list(D["tags"]), tag_cat=tag_cat, elsewhere=elsewhere)
    M["filter"] = filter_model(M)
    return M, problems

def sources(m): return [k for k, have in (("champion", m["creators"]), ("battlefield", m["found"])) if have]

def filter_model(M):
    """The index's filter: only what an item has, each with the number of items it leaves when pressed alone."""
    I = M["items"]
    n = lambda f: sum(1 for m in I if f(m))
    unis = {}
    for m in I: unis.setdefault(m["universe"], (m["universe"], m["universe_title"], m["universe_color"]))
    return dict(
        types=[(t[0], t[1], n(lambda m: m["type"] == t[0])) for t in TYPES if n(lambda m: m["type"] == t[0])],
        sources=[(k, label, n(lambda m: k in sources(m))) for k, label in SOURCES if n(lambda m: k in sources(m))],
        # Multiversal first (the page's own universe), then A to Z by title, a leading "The" ignored
        universes=[(u, t, c, n(lambda m: m["universe"] == u)) for u, t, c in sorted(unis.values(), key=lambda x: (x[0] != "multiversal", az(x[1])))],
        # inside a category: the tags only an item carries first (data/item-tags.js), then the Champions' in the order of data/tags.js
        cats=[(cat, col, [(t, n(lambda m: t in m["tag_names"])) for t in M["tag_order"] if M["tag_cat"].get(t) == cat and n(lambda m: t in m["tag_names"])]) for cat, col in SS.TAG_CATS])

# ---------- data/items.js ----------
def index_js(M):
    head = """/* =====================================================================
   ITEMS \u2014 icon, page and one-line description for every item
   Written by tools/site/sync_items.py from data/items/<slug>.js, A to Z.
   Never edited by hand: change the item's data file and run the script.
   'desc' is type \u00b7 the file's summary. A Champion's items[] lists the
   items it creates (the script checks that list against the kits).
   Read by js/champion-sheet.js (the Items panel, links and tooltips from
   quoted names), tools/site/sync_home.py (the count) and check_roster.js.
   ===================================================================== */
window.ITEMS = {
"""
    rows = ["  %s: { name: %s, img: %s, href: %s, type: %s, desc: %s }" % (js_str(m["id"]), js_str(m["name"]), js_str(m["art"]), js_str(m["href"]), js_str(m["type"]),
            js_str("%s \u00b7 %s" % (m["type"], m["summary"]))) for m in M["items"]]
    return head + ",\n".join(rows) + "\n};\n"

# ---------- a sheet ----------
def card(a, M, tag, slot, meta="", cls=""):
    return ('<article class="cs-ab is-full%s" style="--acc:%s"><header class="cs-ab-head"><%s class="cs-ab-name">%s</%s><span class="cs-ab-slot">%s</span></header>%s'
            '<ul class="cs-ab-effects">\n%s\n</ul></article>') % (cls, a["color"], tag, E(a["name"]), tag, E(slot), '<div class="cs-ab-meta">%s</div>' % E(meta) if meta else "",
                                                                    "\n".join("<li>%s</li>" % SS.effect(l, M) for l in a["lines"]))

def effect_meta(m):
    e = m["effect"]
    if m["held"]: return "Held"
    return " \u00b7 ".join(["Target: " + e["target"]] + (["Range: " + e["range"]] if e["range"] else []))

def picture(m, up):
    """The item's picture with its credit, or a lettered tile in the type's colour when the picture has no credit."""
    if m["shown"]:
        return ('<div class="cs-portrait-wrap"><div class="cs-portrait character-image no-anim"><img src="%s%s" alt="%s" class="is-on"%s></div>\n<div class="cs-credit cs-portrait-credit">%s</div></div>'
                % (up, A(m["art"]), A(m["name"]), ' style="object-position:%s"' % A(m["focus"]) if m["focus"] else "", m["credit"]))
    return ('<div class="cs-portrait-wrap"><div class="cs-portrait character-image no-anim it-tile" role="img" aria-label="%s"><span aria-hidden="true">%s</span></div>\n'
            '<div class="cs-credit cs-portrait-credit"><span class="cr-none it-nopic">%s</span></div></div>' % (A(m["name"]), E(m["letters"]), NO_PICTURE))

def face(x, up):
    if x["shown"]: return '<img class="cs-pn-face" src="%s%s" alt="" loading="lazy">' % (up, A(x["art"]))
    return '<span class="cs-pn-face it-pn-letter" aria-hidden="true" style="--acc:%s">%s</span>' % (x["color"], E(x["letters"][:1]))

def ent(href, img, name, desc, cls, label=""):
    return ('<a class="cs-ent %s" href="%s"%s><span class="cs-ent-icon"><img src="%s" alt=""></span><span class="cs-ent-text"><span class="cs-ent-name">%s</span>'
            '<span class="cs-ent-desc">%s</span></span><span class="cs-ent-go" aria-hidden="true">\u2192</span></a>') % (cls, A(href), ' aria-label="%s"' % A(label) if label else "", A(img), E(name), E(desc))

def by_label(k):
    """A creator with several granting abilities: the link's spoken name stays short (the row shows them all)."""
    n = len(k["grants"]) - 1
    return "%s: %s and %d more %s" % (k["name"], k["grants"][0], n, "ability" if n == 1 else "abilities") if n else ""

def uni_badge(m, up):
    mark = '<img alt="" src="%s%s">' % (up, A(m["emblem"])) if m["emblem"] else '<span class="it-uni-l" aria-hidden="true">%s</span>' % E(SS.letter(m["universe_title"]))
    return '<span class="cs-badge it-uni" style="--uc:%s">%s%s</span>' % (m["universe_color"], mark, E(m["universe_title"]))

def sheet(m, M, nav):
    by_id = {x["id"]: x for x in M["items"]}
    up = "../"
    def pn(x, d):
        lbl = "Previous" if d == "prev" else "Next"
        return ('<a class="cs-pn-btn is-%s" rel="%s" href="%s" aria-label="%s item: %s"><span class="cs-pn-arrow" aria-hidden="true">%s</span>%s'
                '<span class="cs-pn-text"><span class="cs-pn-k">%s</span><span class="cs-pn-name">%s</span></span></a>') % (d, d, A(up + x["href"]), lbl, A(x["name"]), "\u2190" if d == "prev" else "\u2192", face(x, up), lbl, E(x["name"]))
    L = ['<!DOCTYPE html>', '<html lang="en">', '<head>', '<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
         '<title>%s \u2014 Champions Ultimate Edition</title>' % E(m["name"]),
         '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', '<link href="%s" rel="stylesheet">' % SS.FONTS]
    L += ['<link rel="stylesheet" href="%s%s">' % (up, c) for c in STYLES]
    L += ['</head>', '<body class="entity-sheet item-sheet" data-page="item" data-universe="%s" data-item="%s" style="--accent:%s">' % (A(m["universe"]), A(m["id"]), m["color"]),
          '<!-- Written by tools/site/sync_items.py from data/items/%s.js. Edit the data file, not this page. -->' % m["id"],
          sync_site_bar.bar(nav, "items", m["href"]),
          '<div class="cs-root"><div class="cs-page">',
          '<nav class="cs-top" aria-label="Item navigation">',
          '<ol class="cs-crumbs"><li><a href="%sindex.html">Home</a></li><li><a href="%sitems.html">Items</a></li><li><span aria-current="page">%s</span></li></ol>' % (up, up, E(m["name"])),
          '<div class="cs-pn">%s<span class="cs-pn-count">%d / %d</span>%s</div>' % (pn(by_id[m["prev"]], "prev"), m["pos"], m["of"], pn(by_id[m["next"]], "next")),
          '</nav>', '<div class="cs-grid">', '<aside class="cs-left">', picture(m, up)]
    if m["creators"]:
        L += ['<section class="cs-panel it-by"><h2 class="cs-panel-title">Created by</h2>',
              *[ent("%schampions/%s.html" % (up, k["slug"]), up + k["portrait"], k["name"], "; ".join(k["grants"]), "is-round", by_label(k)) for k in m["creators"]], '</section>']
    if m["found"]:
        L += ['<section class="cs-panel it-found"><h2 class="cs-panel-title">Found on</h2>',
              *[ent(up + b["href"], up + b["img"], b["name"], b["spawn"], "it-field") for b in m["found"]], '</section>']
    none = [w for w, have in ((NO_CREATOR, m["creators"]), (NO_FIELD, m["found"])) if not have]
    if none: L.append('<section class="cs-panel it-none"><p class="it-quiet">%s.</p></section>' % ". ".join(none))
    if m["link"]:
        L.append('<section class="cs-panel"><h2 class="cs-panel-title">Links</h2><div class="cs-pills"><a class="cs-pill" style="--c:%s" href="%s%s">%s</a></div></section>'
                 % (SS.LINK_COLORS["universe"], up, A(m["link"]["href"]), E(m["link"]["name"])))
    if m["tags"]:
        L.append('<section class="cs-panel"><h2 class="cs-panel-title">Tags</h2>')
        for cat, col, tags in m["tags"]:
            L.append('<div class="cs-tag-group" style="--c:%s"><div class="cs-tag-cat">%s</div><div class="cs-pills">%s</div></div>'
                     % (col, cat, "".join('<span class="cs-pill"%s>%s</span>' % (' title="%s"' % A(d) if d else "", E(t)) for t, d in tags)))
        L.append('</section>')
    badges = ('<a class="cs-badge cs-role it-type" href="%s%s" aria-label="%s: how this type of item works, in The Catechism">%s <span aria-hidden="true">\u2192</span></a>' % (up, A(m["type_href"]), A(m["type"]), E(m["type"]))
              + uni_badge(m, up)
              + '<span class="cs-badge cs-release%s"%s>%s</span>' % (" is-upcoming" if m["release"]["upcoming"] else "", ' title="%s"' % A(m["release"]["date"]) if m["release"]["date"] else "", E(m["release"]["text"])))
    desc = '<p class="it-desc">%s</p>' % SS.prose(m["description"], M)        # a quoted status is a term here and in the summary, as on an effect line
    L += ['</aside>', '<main class="cs-right" id="main" tabindex="-1">', '<section class="cs-panel cs-identity">',
          '<h1 class="name cs-name">%s</h1>' % E(m["name"]), '<div class="cs-badges">%s</div>' % badges, '<p class="cs-tagline">%s.</p>' % SS.prose(m["summary"], M), desc, '</section>',
          '<div class="cs-kit"><h2 class="cs-kit-title">Effect <span class="ss-kitnote">%s</span></h2>' % E(m["note"]),
          '<div class="cs-cards">', card(dict(color=m["color"], name=m["effect"]["name"], lines=m["effect"]["lines"]), M, "h3", m["type"], effect_meta(m), " it-effect"), '</div>']
    for k in m["kits"]:
        L += [SS.divider("In %s\u2019s kit" % k["name"]), '<div class="cs-cards">', *[card(c, M, "h4", c["slot"]) for c in k["cards"]], '</div>']
    # the description is in the HTML twice and one copy shows: in the identity panel on wide screens, in this panel after the effect on a phone
    L += ['</div>', '<section class="cs-panel it-about"><h2 class="cs-panel-title">About</h2>%s</section>' % desc, '</main>', '</div>']
    if m["changelog"]:
        TAGN = dict(buff="Buff", nerf="Nerf", rework="Rework")
        L += ['<div class="cs-bottom"><section class="cs-panel cs-changelog"><h2 class="cs-panel-title">Changelog</h2>']
        for e in m["changelog"]:
            L += ['<div class="cs-log-entry"><div class="cs-log-meta"><span class="cs-log-ver">%s</span><span class="cs-log-date">%s</span></div>' % (E(e["version"]), E(fmt_date(e["date"]))),
                  '<ul class="cs-log-changes">', *['<li class="is-%s"><span class="cs-log-tag">%s</span><span>%s</span></li>' % (A(x["type"]), E(TAGN.get(x["type"], x["type"])), md(x["text"])) for x in e["changes"]], '</ul>']
            if e.get("rationale"): L.append('<p class="cs-log-why">%s</p>' % md(e["rationale"]))
            L.append('</div>')
        L.append('</section></div>')
    L += ['</div></div>', *['<script src="%s%s"></script>' % (up, s) for s in SCRIPTS], '</body>', '</html>']
    return "\n".join(L) + "\n"

# ---------- items.html ----------
count_words = lambda n: "%d item%s" % (n, "" if n == 1 else "s")
def listed(names):
    """Sonic / Sonic and Shadow / Batman, Batgirl and Robin"""
    return names[0] if len(names) == 1 else ", ".join(names[:-1]) + " and " + names[-1]

def page(M, nav):
    """items.html, whole: the Champions page's frame as summons.html has it, one card and one spotlight panel per item, A to Z."""
    I, F, CHEV = M["items"], M["filter"], SS.CHEV
    def pill(k, v, label, n, color):
        return ('<button class="filter-pill" type="button" data-k="%s" data-v="%s" aria-pressed="false" aria-label="%s, %s" style="--tc:%s"><span class="pill-label">%s</span>'
                '<span class="pill-n" aria-hidden="true">%d</span></button>') % (k, A(v), A(label), count_words(n), color, E(label), n)
    def sec(key, label, body, color="", match="any", attr=""):
        # data-match and data-attr tell js/entity-index.js how the group filters and which card attribute holds its values
        return ('<div class="filter-sec is-open" data-sec="%s" data-match="%s"%s%s><button class="fold-head" type="button" aria-expanded="true">%s<span class="fold-label">%s</span><span class="fold-active"></span></button>\n'
                '<div class="filter-sec-body">%s</div></div>') % (key, match, ' data-attr="%s"' % attr if attr else "", ' style="--tc:%s"' % color if color else "", CHEV, label, body)
    pills = lambda items, shut=False: '<div class="filter-pills"%s>%s</div>' % (" hidden" if shut else "", "".join(items))
    have = [c for c in F["cats"] if c[2]]
    # the first category is open and the rest are folded, as on summons.html; the find box opens them all
    cats = "\n".join('<div class="filter-cat" data-cat="%s" style="--tc:%s"><button class="fold-head" type="button" aria-expanded="%s" aria-label="%s, %d tag%s">%s<span class="fold-label">%s</span>'
                     '<span class="fold-count" aria-hidden="true">%d</span><span class="fold-active"></span></button>%s</div>'
                     % (cat, col, "false" if i else "true", cat, len(tags), "" if len(tags) == 1 else "s", CHEV, cat, len(tags), pills((pill("tag", t, t, n, col) for t, n in tags), bool(i)))
                     for i, (cat, col, tags) in enumerate(have))
    rail = [sec("type", "Types", pills(pill("type", t, t, n, c) for t, c, n in F["types"])),
            sec("src", "Source", pills(pill("src", k, label, n, SECTION) for k, label, n in F["sources"])),
            sec("uni", "Universes", pills(pill("uni", u, t, n, c) for u, t, c, n in F["universes"])),
            sec("tag", "Mechanic tags", cats, "#fbbf24", match="all", attr="tags")]

    def mark(m, cls):
        if m["emblem"]: return '<img loading="lazy" decoding="async" alt="" src="%s">' % A(m["emblem"])
        return '<span class="%s" aria-hidden="true">%s</span>' % (cls, E(SS.letter(m["universe_title"])))
    def comes_from(m):
        """Where it comes from, in one line under the name: the creators' faces (up to three), then a pin and the battlefield."""
        out = ""
        if m["creators"]:
            more = len(m["creators"]) - 3
            out += '<span class="it-faces">%s%s</span>' % ("".join('<img class="it-face" src="%s" alt="" style="--fc:%s">' % (A(k["portrait"]), k["accent"]) for k in m["creators"][:3]),
                                                           '<span class="it-more">+%d</span>' % more if more > 0 else "")
        if m["found"]:
            n = len(m["found"])
            out += '<span class="it-map">%s<span class="it-map-l">%s</span><span class="it-map-n">%d</span></span>' % (PIN, E(m["found"][0]["name"] if n == 1 else "%d battlefields" % n), n)
        return out
    def spoken(m):
        return ", ".join([m["name"], m["type"]] + (["created by " + listed([k["name"] for k in m["creators"]])] if m["creators"] else [])
                         + (["found on " + listed([b["name"] for b in m["found"]])] if m["found"] else []))
    def card(m):
        uni = ('<span class="card-uni" aria-hidden="true" title="%s" style="--uc:%s"><img loading="lazy" decoding="async" alt="" src="%s"></span>' % (A(m["universe_title"]), m["universe_color"], A(m["emblem"])) if m["emblem"]
               else '<span class="card-uni is-letter" aria-hidden="true" title="%s" style="--uc:%s">%s</span>' % (A(m["universe_title"]), m["universe_color"], E(SS.letter(m["universe_title"]))))
        # a picture with no credit is not shown (and never asked for): a lettered tile in the type's colour
        pic = '<div class="champion-image"><img alt="" src="%s"></div>' % A(m["art"]) if m["shown"] else '<div class="champion-image it-tile"><span aria-hidden="true">%s</span></div>' % E(m["letters"])
        return ('<div class="card-cell" style="--accent:%s" data-id="%s" data-name="%s" data-by="%s" data-on="%s" data-backdrop="%s" data-type="%s" data-src="%s" data-uni="%s" data-tags="%s">'
                '<a class="champion-card" href="%s" data-type="%s" aria-label="%s" style="--accent:%s">%s'
                '<div class="champion-overlay"></div>%s<div class="role-badge" data-type="%s">%s</div>'
                '<div class="champion-name"><span class="nm-main">%s</span><span class="nm-sub it-src">%s</span></div><div class="accent-bar"></div></a></div>'
                ) % (m["color"], A(m["id"]), A(m["name"]), A("|".join(k["name"] for k in m["creators"])), A("|".join(b["name"] for b in m["found"])), A(m["backdrop"]), A(m["type"]), "|".join(sources(m)),
                     A(m["universe"]), A("|".join(m["tag_names"])), A(m["href"]), A(m["type"]), A(spoken(m)), m["color"], pic, uni, A(m["type"]), E(m["type"]), E(m["name"]), comes_from(m))
    def row(href, img, name, line, cls="", label=""):
        return ('<a class="si-by%s" href="%s"%s><img src="%s" alt="" loading="lazy"><span class="si-by-t"><b>%s</b><i>%s</i></span><span class="si-by-go" aria-hidden="true">\u2192</span></a>'
                % (cls, A(href), ' aria-label="%s"' % A(label) if label else "", A(img), E(name), E(line)))
    def panel(m, first):
        uni = '<span class="sp-badge sp-uni" style="--uc:%s">%s%s</span>' % (m["universe_color"], mark(m, "sp-uni-l").replace(' loading="lazy" decoding="async"', ""), E(m["universe_title"]))
        rel = m["release"]
        badges = '<span class="sp-badge sp-role" data-type="%s">%s</span>%s<span class="sp-badge sp-release%s"%s>%s</span>' % (
            A(m["type"]), E(m["type"]), uni, " is-upcoming" if rel["upcoming"] else "", ' title="%s"' % A(rel["date"]) if rel["date"] else "", E(rel["text"]))
        e = m["effect"]
        facts = [("USE", HELD_FACT)] if m["held"] else [("TARGET", e["target"])] + ([("RANGE", e["range"])] if e["range"] else [])
        tags = "".join('<span class="sp-link" style="--tc:%s" title="%s">%s</span>' % (col, A(d), E(t)) for _, col, ts in m["tags"] for t, d in ts)
        art = ('<div class="sp-art"><img src="%s" alt="%s"%s><p class="sp-credit">%s</p></div>' % (A(m["art"]), A(m["name"]), "" if first else ' loading="lazy"', m["credit"].replace("cs-uncredited", "sp-uncredited")) if m["shown"]
               else '<div class="sp-art it-tile"><span class="it-tile-l" aria-hidden="true">%s</span><p class="sp-credit"><span class="cr-none it-nopic">%s</span></p></div>' % (E(m["letters"]), NO_PICTURE))
        L = ['<i class="sp-at" id="%s" hidden></i>' % A(m["id"]),
             '<article class="sp-panel%s" data-id="%s" style="--ac:%s">' % (" is-first" if first else "", A(m["id"]), m["color"]), art,
             '<button type="button" class="sp-close" aria-label="Close the spotlight">\u00d7</button>', '<p class="sp-hint">%s</p>' % HINT, '<div class="sp-body">',
             '<h2 class="sp-name" tabindex="-1"><span class="nm-main">%s</span></h2>' % E(m["name"]), '<div class="sp-badges">%s</div>' % badges,
             '<div class="sp-actions"><a class="sp-open" href="%s">Open sheet <span aria-hidden="true">\u2192</span></a></div>' % A(m["href"]),
             '<p class="sp-tagline">%s.</p>' % md(m["summary"]),
             '<div class="sp-sec"><h3 class="sp-h">Effect \u00b7 %s</h3><dl class="si-stats it-facts">%s</dl></div>' % (E(e["name"]), "".join('<div><dt>%s</dt><dd>%s</dd></div>' % (k, E(v)) for k, v in facts))]
        if m["creators"]:      # the first granting ability, and how many more: the sheet lists them all
            L.append('<div class="sp-sec"><h3 class="sp-h">Created by</h3><div class="it-rows">%s</div></div>' % "".join(
                row("champions/%s.html" % k["slug"], k["portrait"], k["name"], k["grants"][0] + (" +%d" % (len(k["grants"]) - 1) if len(k["grants"]) > 1 else ""), "", by_label(k)) for k in m["creators"]))
        if m["found"]:
            L.append('<div class="sp-sec"><h3 class="sp-h">Found on</h3><div class="it-rows">%s</div></div>' % "".join(row(b["href"], b["img"], b["name"], b["spawn"], " it-bf") for b in m["found"]))
        if tags: L.append('<div class="sp-sec"><h3 class="sp-h">Tags</h3><div class="sp-links">%s</div></div>' % tags)
        return "\n".join(L + ['</div>', '</article>'])

    L = ['<!DOCTYPE html>', '<html lang="en">', '<head>', '<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
         '<title>Items \u2014 Champions Ultimate Edition</title>',
         '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', '<link href="%s" rel="stylesheet">' % SS.FONTS]
    L += ['<link rel="stylesheet" href="%s">' % c for c in PAGE_STYLES]
    L += ['</head>', '<body class="entity-index items-index">',
          '<!-- Written by tools/site/sync_items.py from data/items/*.js and the Champions\u2019 kits, A to Z. Edit the data, not this page. -->',
          sync_site_bar.bar(nav, "items", PAGE),
          '<header class="page-header"><div class="header-inner">',
          '<nav class="crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span class="crumb-sep" aria-hidden="true">/</span><span aria-current="page">Items</span></nav>',
          '<div class="title-row"><h1 class="page-title">Items</h1><p class="page-subtitle">%s</p></div>' % E(SUBTITLE), '</div></header>',
          '<div class="toolbar" id="toolbar"><div class="toolbar-inner">',
          '<div class="search-wrap"><svg class="search-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5"/></svg>'
          '<input type="search" id="search" class="search-input" placeholder="Search by name, Champion or battlefield\u2026" autocomplete="off" aria-label="Search items by name, Champion or battlefield"></div>',
          '<button type="button" class="toolbar-btn filters-btn" id="filter-toggle" aria-expanded="false" aria-controls="filter-panel">Filters<span class="count-pill" id="filter-count" hidden></span></button>',
          '<span class="toolbar-spacer"></span>',
          '<div class="count-badge"><span class="num" id="count">%d</span> / <span id="total">%d</span><span class="lg"> items</span></div>' % (len(I), len(I)),
          '</div></div>',
          '<div class="roster-layout" id="roster-layout" data-entity="items" data-noun="item" data-nouns="items">',
          '<aside class="filter-rail" id="filter-panel" aria-labelledby="filters-title">',
          '<div class="rail-head"><h2 class="rail-title" id="filters-title">Filters</h2><button type="button" class="rail-clear" id="clear-filters">Clear all</button>'
          '<button type="button" class="sheet-close" id="filter-close" aria-label="Close filters">\u00d7</button></div>',
          '<input type="search" class="filter-find" id="filter-find" placeholder="Find a filter\u2026" autocomplete="off" aria-label="Find a type, source, universe or tag">',
          '<p class="filter-find-none" id="filter-find-none" hidden>No types, sources, universes or tags match.</p>',
          '<div class="filter-groups">', *rail, '</div>', '</aside>',
          '<main class="roster-main" id="main" tabindex="-1">', '<h2 class="sr-only">All items, A to Z</h2>',
          '<noscript><p class="noscript-note">%s</p></noscript>' % E(NOJS),
          '<div class="active-chips" id="active-chips"></div>',
          # the search looks in the cards' data-name, data-by (the creators) and data-on (the battlefields)
          '<div class="roster-body"><div class="flat-grid card-grid" id="flat-grid" data-search="name by on">', *[card(m) for m in I], '</div></div>',
          '<div class="no-results" id="no-results" hidden><strong>No items match</strong>Try removing a filter or clearing the search.'
          '<button type="button" class="no-results-clear" id="clear-everything">Clear search and filters</button></div>',
          '</main>',
          '<aside class="spotlight-col is-sheet" id="spotlight" aria-label="Item spotlight" style="--ac:%s">' % (I[0]["color"] if I else SECTION),
          *[panel(m, i == 0) for i, m in enumerate(I)], '</aside>', '</div>',
          '<div class="scrim" id="scrim" hidden></div>', '<div class="sr-only" id="items-status" role="status"></div>',
          *['<script src="%s"></script>' % s for s in PAGE_SCRIPTS], '</body>', '</html>']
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
            if x not in [m["id"] for m in M["items"]]: problems.append("--only: no item '%s'" % x)
    for rel in sorted(set(STYLES + SCRIPTS + PAGE_STYLES + PAGE_SCRIPTS)):
        if not (root / rel).is_file(): problems.append(rel + " doesn't exist")
    I = M["items"]
    print("sync_items \u00b7 %s\n%d items \u00b7 %d effect lines \u00b7 %d created by a Champion, %d found on a battlefield \u00b7 %d kit cards of %d Champions" % (
          root, len(I), sum(len(m["effect"]["lines"]) for m in I), sum(1 for m in I if m["creators"]), sum(1 for m in I if m["found"]),
          sum(len(k["cards"]) for m in I for k in m["kits"]), len({k["slug"] for m in I for k in m["kits"]})))
    targets = []
    if not problems:
        if not only: targets.append((INDEX, index_js(M)))
        targets += [(m["href"], sheet(m, M, nav)) for m in I if not only or m["id"] in only]
        if not only: targets.append((PAGE, page(M, nav)))
    changes = []
    for rel, t in targets:
        if "\r" in t or (rel.endswith(".html") and t.count("</html>") != 1): problems.append(rel + ": would not be written whole")
        raw, new = SS.whole(root, rel, problems), t.encode("utf-8")
        if raw != new: changes.append((rel, raw, new))
    tiles = [m["art"] for m in I if not m["shown"]]
    if tiles: print("Pictures with no entry in data/image-credits.js (not shown: a lettered tile stands in for them): " + ", ".join(tiles))
    waiting = sorted({m["type"] for m in I if not m["type_defined"]})
    if waiting: print("Types with no definition in The Catechism yet (the badge leads to its Items heading): " + ", ".join(waiting))
    for x in M["elsewhere"]: print("Outside a kit: " + x)
    if problems:
        print("PROBLEMS (nothing written):"); [print("  \u00b7 " + p) for p in problems]; sys.exit(2)
    if not changes: print("%s, every sheet and %s are in step with the data: 0 files changed." % (PAGE, INDEX)); return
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
