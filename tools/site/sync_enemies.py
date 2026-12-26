#!/usr/bin/env python3
"""
sync_enemies.py - writes enemies.html and the enemy sheets from the data (2026-12-25)
Plan: Project doc claude/enemies-pages-plan.md (the sheets: part 1; enemies.html: part 2).

  python3 tools/site/sync_enemies.py                     report only; writes nothing
  python3 tools/site/sync_enemies.py --apply             write
  python3 tools/site/sync_enemies.py --only the-pirate   just these sheets (or several: a,b); enemies.html is left alone
  --root SITE                                            work on another copy of the site

Every page is written whole, in LF; nothing on one is written by hand. To change a page, change the data:
  which enemies exist, finished or planned; name, role,
  universe, release, rank (Boss / Mini-Boss)       its line in data/enemy-roster.js (edited by hand, like data/roster.js)
  subtitle, disposition, picture, colours, summary,
  description, quote, stats, tags, modes, appearsOn,
  behaviour, rewards, kit, changelog               data/enemies/<slug>.js (new ones start from data/enemies/_template.js)
  the order (previous / next, "2 / 5")             worked out: release, then A to Z, a leading "The" ignored
  a battlefield's name and picture                 battlefields/<slug>.html (its title) and images/battlefields/<slug>.jpg
  a mode's colour and where its chip leads         MODES below: the mode's id in catechism.html
  the universe's title, colour, mark, backdrop
  and music                                        lore/data/archive-index.js + lore/data/ambience.js
  tag categories and definitions                   data/tags.js, and data/enemy-tags.js for tags only an enemy carries
  the art credit                                   data/image-credits.js (a picture with no entry is not shown: a lettered tile)
It writes:
  enemies/<slug>.html      css/site-bar.css + css/champion-sheet.css + css/entity-sheet.css + css/enemy-sheet.css; the site
                           bar as sync_site_bar.py stamps it; then data/statuses.js and js/term-tips.js (the box a status
                           name opens), js/site-page.js and the Archive's shell last. No script or style of its own.
  enemies.html             css/site-bar.css + css/champions-roster.css + css/entity-index.css (shared with summons.html and
                           items.html) + css/enemies-index.css; js/entity-index.js, js/site-page.js and the shell.
The index: one card per line of the roster, in release order then A to Z. A finished enemy's card is a link to its sheet
(the sheet's picture, the universe mark, the role, the name with a form on its own line, "Boss" or "Mini-Boss", a pin with its battlefield) and has a
spotlight panel after <i class="sp-at" id="<slug>" hidden>, shown by :target. A planned enemy's card is a placeholder: a
lettered tile, not a link, not a Tab stop, no panel; it carries a role and a universe and nothing else, and
js/entity-index.js shows it only while the page's "Finished only" switch is off. The filter rail holds Roles, Universes,
Disposition, Fought in (the modes) and the tags; a role or universe that only planned enemies have is written [hidden]
and the script shows it with the switch off. A card's data-backdrop is the enemy's universe: selecting it shows that
universe's backdrop, and the music stays Multiversal's.
A sheet: the picture, Stats (every stat with a value, a 0 too; a stat the file leaves out is named in one quiet line) and
Tags beside the identity panel; then the briefing, a row of up to three panels (Behaviour: lines of its own kit, each word
for word a line of the ability it names; Appears on: each battlefield with its spawn line and rule, then the modes; Rewards:
only when the file has `rewards`); then the kit. Under 1000px only Appears on comes before the kit (css/enemy-sheet.css).
An enemy carries no links: its universe and its disposition are badges, there is no Links panel, and a link's name in quotes
on a line stays plain words. A status's name in quotes (a name in data/statuses.js) is the term a Champion sheet draws, on
an effect line, a Behaviour line, a rule line, the summary and the description: sync_summons.py's prose(), which writes it
through status_term(). Run this again when a status is added, renamed or changes tier.
If a roster line or a file is missing, cut short or holds something unknown (a role, universe, stat, tag, mode, battlefield),
a finished line has no file or a file no finished line, a `behaviour` line is not a line of the ability it names, or the
`rank` and the Rank tag disagree, the problems are listed and nothing is written.
Exit code: 0 in step (or written), 1 changes waiting (report only), 2 problems.
Needs Node, to read the data files.
"""
import html, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import sync_site_bar
import sync_summons as SS        # the helpers that are not about summons: md, prose, status_term (through prose), fmt_stat, fmt_date, divider, letter
from sync_summons import E, A, md, fmt_date

ROSTER = "data/enemy-roster.js"
PAGE = "enemies.html"                                                             # the index
STYLES = ["css/site-bar.css", "css/champion-sheet.css", "css/entity-sheet.css", "css/enemy-sheet.css"]
SCRIPTS = SS.SCRIPTS                                                              # as the summon and item sheets
PAGE_STYLES = ["css/site-bar.css", "css/champions-roster.css", "css/entity-index.css", "css/enemies-index.css"]     # entity-index: shared with summons.html and items.html
PAGE_SCRIPTS = ["js/entity-index.js", "js/site-page.js", "lore/archive-shell.js"]
SECTION = "#ff8fb8"                                                               # the Enemies section's colour (css/home.css)
ROLES = ["Summoner", "Striker", "Breaker", "Defender", "Blaster", "Booster", "Berserker", "Plunderer", "Healer"]      # the nine: an enemy has no role of its own
DISPOSITIONS = ["Hostile", "Neutral Hostile"]                                     # to your team | to both teams
DISP_IDS = {"Hostile": "hostile", "Neutral Hostile": "neutral-hostile"}           # each one's definition in The Catechism (Enemies > Disposition): where the badge leads
DISP_LABEL = "%s: what this disposition means, in The Catechism"
RANKS = ["Boss", "Mini-Boss"]                                                     # the roster's `rank` and the enemy-only tag of the same name
RANK_CAT = ("Rank", "#e9c46a")                                                    # the seventh tag category: only the Enemies pages show it, first
TAG_CATS = [RANK_CAT] + SS.TAG_CATS
# The modes an enemy can be fought in: name, colour, the id of the mode in The Catechism (Content Types). A chip leads there.
CATECHISM = "catechism.html"
MODES = [("Main Story", "#6bb4ff", "main-story"), ("Event Story", "#c084fc", "event-story"), ("Arena", "#fca5a5", "arena"), ("Clash", "#fdba74", "clash-mode"),
         ("The Dark Dimension", "#a78bfa", "dark-dimension"), ("Crisis on Infinite Earths", "#fde047", "crisis-on-infinite-earths"), ("Flashpoint", "#f5b921", "flashpoint"),
         ("Danger Room", "#67e8f9", "danger-room")]
LAUNCH = "v1.0.0"
# ids enemies.html uses itself: no enemy's slug may be one of them, since each spotlight panel's anchor is the slug
RESERVED = {"main", "toolbar", "search", "filter-toggle", "filter-count", "count", "total", "roster-layout", "filter-panel", "filters-title", "clear-filters",
            "filter-close", "filter-find", "filter-find-none", "active-chips", "flat-grid", "no-results", "clear-everything", "spotlight", "scrim", "enemies-status", "finished-toggle"}
COLOR_KEY = r"accent|basic|ultimatum|special[1-9]|passive[1-9]"
KIT_KEYS = ("basic", "specials", "passives", "ultimatum")

# ---- the fixed words ----
KIT_NOTE = "Fixed kit \u2014 enemies don\u2019t swap abilities"
GROUPS = {"basic": "Basic Ability (Unique)", "specials": "Special Abilities", "passives": "Passive Abilities", "ultimatum": "ULTIMATUM"}
NO_PICTURE = "No picture yet"
FOUGHT = "Fought in"
MODE_LABEL = "%s: what this mode is, in The Catechism"
# enemies.html
SUBTITLE = "Hostile units met in the story, in events and on the battlefields themselves."
NOJS = "Search, the filters, the Finished only switch and the spotlight need JavaScript. Every finished enemy\u2019s card opens its sheet."
HINT = "Click an enemy to see it here."
SWITCH_TITLE = "Show only enemies whose sheets are finished"
PLANNED = ", sheet not built yet"                                                 # what a placeholder card says after its name, to a screen reader (the Champions page's words)
PH_ACCENT = "#b4b8c0"                                                             # a placeholder card's grey (css/champions-roster.css)
PIN = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 14.5s4.5-4.2 4.5-8A4.5 4.5 0 0 0 3.5 6.5c0 3.8 4.5 8 4.5 8z"/><circle cx="8" cy="6.5" r="1.6"/></svg>'      # sync_items.py's pin

READ = r"""
const fs = require('fs'), path = require('path'), vm = require('vm'), root = process.argv[1];
const ctx = { console }; ctx.window = ctx;
ctx.document = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
vm.createContext(ctx);
const load = (rel) => vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel });
const has = (rel) => fs.existsSync(path.join(root, rel));
['data/tags.js', 'data/statuses.js', 'lore/data/ambience.js', 'lore/data/archive-index.js', 'data/image-credits.js'].forEach(load);
['data/enemy-roster.js', 'data/enemy-tags.js', 'data/summon-tags.js', 'data/item-tags.js'].forEach((f) => { if (has(f)) load(f); });
const each = (dir) => (has(dir) ? fs.readdirSync(path.join(root, dir)) : []).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort();
const files = each('data/enemies'); files.forEach((f) => load('data/enemies/' + f));
const amb = ctx.ARCHIVE_AMBIENCE || {}, idx = ctx.ARCHIVE_INDEX || {}, credits = {};
Object.values(ctx.ENEMY_DATA || {}).forEach((s) => { if (s && typeof s.art === 'string') credits[s.art] = { html: ctx.IMAGE_CREDIT.html(s.art, { none: 'cs-uncredited' }), known: !!ctx.IMAGE_CREDIT.get(s.art) }; });
process.stdout.write(JSON.stringify({
  roster: Array.isArray(ctx.ENEMY_ROSTER) ? ctx.ENEMY_ROSTER : null, enemies: ctx.ENEMY_DATA || {}, files,
  tags: ctx.TAGS || {}, enemyTags: ctx.ENEMY_TAGS || {}, otherTags: Object.keys(ctx.SUMMON_TAGS || {}).map((n) => [n, 'data/summon-tags.js']).concat(Object.keys(ctx.ITEM_TAGS || {}).map((n) => [n, 'data/item-tags.js'])),
  current: idx.current || null, statuses: Object.fromEntries(Object.keys(ctx.STATUSES || {}).map((n) => [n, ctx.STATUSES[n].tier])),      // a status's name > its tier
  universes: (idx.universes || []).concat(amb.universes || []).map((u) => ({ id: u.id, title: u.title || null, color: u.color || null, emblem: u.emblem || null, backdrop: !!u.backdrop })), credits }));
"""


def read(root):
    run = subprocess.run(["node", "-e", READ, str(root)], capture_output=True)
    if run.returncode: sys.exit("Could not read the data files:\n" + run.stderr.decode("utf-8", "replace"))
    return json.loads(run.stdout.decode("utf-8"))

def az(name): return re.sub(r"(?i)^the\s+", "", name).lower()
def letters(name): return "".join(w[0] for w in re.sub(r"(?i)^the\s+", "", name).split()[:2] if w[:1].isalnum()).upper()
def text(s): return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s))).strip()
def vkey(v): return [int(x) for x in re.findall(r"\d+", v or "")]

def kit_slots(kit):
    """An enemy's abilities in the order of its sheet: (group, slot, colour key, ability)."""
    out = []
    if kit.get("basic"): out.append(("basic", "Basic", "basic", kit["basic"]))
    for i, a in enumerate(kit.get("specials") or []): out.append(("specials", "Special %d" % (i + 1), "special%d" % (i + 1), a))
    for i, a in enumerate(kit.get("passives") or []): out.append(("passives", "Passive %d" % (i + 1), "passive%d" % (i + 1), a))
    if kit.get("ultimatum"): out.append(("ultimatum", "ULTIMATUM", "ultimatum", kit["ultimatum"]))
    return out

# ---------- the model ----------
def build(root):
    """Everything the sheets and enemies.html say, worked out from the data. Returns (model, problems)."""
    root = Path(root).resolve()
    D, problems = read(root), []
    title, ucolor, emblem = {}, {}, {}
    for u in D["universes"]:
        for k, into in (("title", title), ("color", ucolor), ("emblem", emblem)):
            if u.get(k) and u["id"] not in into: into[u["id"]] = u[k]
    tag_cat = {n: t.get("category") for n, t in D["tags"].items()}
    cats = dict(SS.TAG_CATS)
    elsewhere = dict(D["otherTags"])
    for n, t in D["enemyTags"].items():
        if n in tag_cat: problems.append('data/enemy-tags.js: "%s" is in data/tags.js too; a tag lives in one file' % n)
        if n in elsewhere: problems.append('data/enemy-tags.js: "%s" is in %s too; a tag lives in one file' % (n, elsewhere[n]))
        if t.get("category") != RANK_CAT[0] and t.get("category") not in cats: problems.append('data/enemy-tags.js: "%s" has no category (Rank, or one of the six)' % n)
        if not t.get("def"): problems.append('data/enemy-tags.js: "%s" has no definition' % n)
        tag_cat[n] = t.get("category")
    for rk in RANKS:
        if (D["enemyTags"].get(rk) or {}).get("category") != RANK_CAT[0]: problems.append('data/enemy-tags.js: no "%s" tag in the Rank category (the roster\'s `rank` needs it)' % rk)
    tag_def = {n: t.get("def", "") for n, t in list(D["tags"].items()) + list(D["enemyTags"].items())}
    modes = {m[0]: m for m in MODES}
    cat_file = root / CATECHISM
    cat_ids = set(re.findall(r'\bid="([^"]+)"', cat_file.read_text(encoding="utf-8"))) if cat_file.is_file() else set()

    # the roster: every line, finished or planned
    if D["roster"] is None: problems.append("%s defines no ENEMY_ROSTER" % ROSTER); D["roster"] = []
    lines, seen = [], set()
    for i, r in enumerate(D["roster"]):
        at = "%s, %s: " % (ROSTER, r.get("slug") or "line %d" % (i + 1))
        bad = lambda msg: problems.append(at + msg)
        slug = r.get("slug")
        if not isinstance(slug, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*(?:\([a-z0-9]+(?:-[a-z0-9]+)*\))?", slug): bad("the slug is lower case, with - for spaces and a form in brackets"); continue
        if slug in seen: bad("the slug is in the roster twice"); continue
        seen.add(slug)
        if slug in RESERVED: bad("the slug is an id enemies.html uses itself; pick another")
        if not isinstance(r.get("name"), str) or not r["name"].strip(): bad("no name")
        if r.get("role") not in ROLES: bad('unknown role "%s"' % r.get("role"))
        u = r.get("universe")
        if u not in title or u not in ucolor: bad('unknown universe "%s"' % u)
        rel = r.get("release")
        if not (isinstance(rel, dict) and re.fullmatch(r"v\d+\.\d+\.\d+", rel.get("version") or "") and re.fullmatch(r"\d{4}-\d{2}-\d{2}", rel.get("date") or "")):
            bad("release reads { version: 'v1.29.0', date: '2029-09-28' }"); rel = dict(version=LAUNCH, date="")
        if r.get("rank") is not None and r["rank"] not in RANKS: bad("rank is 'Boss' or 'Mini-Boss' (or left out)")
        for k in r:
            if k not in ("slug", "name", "role", "universe", "release", "rank", "champion", "finished"): bad('unknown field "%s"' % k)
        finished = r.get("finished") is True
        if "finished" in r and not finished: bad("finished is true, or left out")
        if finished and slug not in D["enemies"]: bad("is finished but has no data/enemies/%s.js" % slug)
        v = rel["version"]
        came = bool(D["current"]) and vkey(v) <= vkey(D["current"])
        lines.append(dict(id=slug, name=str(r.get("name") or slug), role=r.get("role") or "", universe=u or "multiversal", universe_title=title.get(u) or str(u), universe_color=ucolor.get(u) or "#8b919c",
                          emblem=emblem.get(u) or "", rank=r.get("rank") or "", champion=r.get("champion") or "", finished=finished, version=v,
                          release=dict(text="Launch \u00b7 %s" % LAUNCH if v == LAUNCH else ("Added in " if came else "Coming in ") + v, upcoming=v != LAUNCH and not came, date=fmt_date(rel.get("date")), version=v)))
    lines.sort(key=lambda x: (vkey(x["version"]), az(x["name"]), x["id"]))        # release order, then A to Z
    by_slug = {x["id"]: x for x in lines}
    for f in D["files"]:
        if f[:-3] not in D["enemies"]: problems.append("data/enemies/%s defines no ENEMY_DATA['%s'] (the key is the file's name)" % (f, f[:-3]))
    for sid in D["enemies"]:
        if sid not in by_slug or not by_slug[sid]["finished"]: problems.append("data/enemies/%s.js: no finished line for it in %s" % (sid, ROSTER))

    fields = {}
    def field(slug):
        if slug not in fields:
            p = root / "battlefields" / (slug + ".html"); t = p.read_text(encoding="utf-8") if p.is_file() else ""
            m = re.search(r'<h1 class="name">(.*?)</h1>', t, re.S)
            fields[slug] = dict(slug=slug, name=text(m.group(1)), href="battlefields/%s.html" % slug, img="images/battlefields/%s.jpg" % slug) if m and t.count("</html>") == 1 else None
        return fields[slug]

    out = []
    for r in lines:
        sid = r["id"]
        if not r["finished"] or sid not in D["enemies"]: continue
        s = D["enemies"][sid]
        at = "data/enemies/%s.js: " % sid
        bad = lambda msg: problems.append(at + msg)
        if s.get("slug") != sid: bad("slug should be '%s'" % sid)
        for k in ("name", "role", "universe", "release", "rank", "boss", "champion"):
            if k in s: bad("`%s` belongs to the enemy's line in %s, not to this file" % (k, ROSTER))
        for k in ("subtitle", "disposition", "art", "summary", "quote"):
            if not isinstance(s.get(k), str) or not s[k].strip(): bad("no %s" % k)
        if s.get("disposition") not in DISPOSITIONS: bad("disposition is Hostile or Neutral Hostile")
        elif DISP_IDS[s["disposition"]] not in cat_ids: bad('%s has no id="%s" (where the disposition badge leads)' % (CATECHISM, DISP_IDS[s["disposition"]]))
        if str(s.get("summary", "")).rstrip().endswith("."): bad("summary ends with a full stop (the sheet adds it)")
        if not (isinstance(s.get("description"), list) and s["description"] and all(isinstance(p, str) and p.strip() for p in s["description"])): bad("description is a list of paragraphs")
        if "phases" in s: bad("phases are not built yet (they come with the first enemy that has one): leave the field out")
        # the picture: shown only with a credit
        art = str(s.get("art") or ""); there = bool(art) and (root / art).is_file()
        cred = D["credits"].get(art) or dict(html="", known=False)
        if cred["known"] and not there: bad("%s has a credit in data/image-credits.js but the file does not exist" % art)
        if "focus" in s and not re.fullmatch(r"\d{1,3}% \d{1,3}%", str(s["focus"])): bad("focus should read like '50% 22%'")
        colors = s.get("colors") if isinstance(s.get("colors"), dict) else {}
        if not re.fullmatch(r"#[0-9a-fA-F]{6}", str(colors.get("accent") or "")): bad("colors.accent is a colour like '#facc15'"); colors = dict(colors, accent="#9aa0ab")
        for k, v in colors.items():
            if not re.fullmatch(COLOR_KEY, k): bad('colors: unknown key "%s" (accent, basic, special1…, passive1…, ultimatum)' % k)
            elif not re.fullmatch(r"#[0-9a-fA-F]{6}", str(v)): bad("colors.%s is a colour like '#facc15'" % k)
        stats, vitals = s.get("stats") or {}, s.get("vitals") or {}
        for k in stats:
            if k not in dict(SS.STATS): bad('unknown stat "%s"' % k)
        for k in vitals:
            if k not in dict(SS.VITALS): bad('unknown vital "%s"' % k)
        for k, v in list(stats.items()) + list(vitals.items()):
            if k != "size" and (isinstance(v, bool) or not isinstance(v, (int, float))): bad("%s should be a plain number (leave the stat out when the enemy has none)" % k)
        if not re.fullmatch(r"\d+x\d+", str(stats.get("size", ""))): bad("stats.size should read like '1x1'")
        have = [(k, lab, stats[k]) for k, lab in SS.STATS if k in stats] + [(k, lab, vitals[k]) for k, lab in SS.VITALS if k in vitals]
        lacks = [lab for k, lab in SS.STATS if k not in stats] + [lab for k, lab in SS.VITALS if k not in vitals]
        tags = s.get("tags") if isinstance(s.get("tags"), list) else []
        if not isinstance(s.get("tags"), list): bad("tags is a list")
        for t in tags:
            if t not in tag_cat: bad('the tag "%s" is in neither data/tags.js nor data/enemy-tags.js' % t)
        if len(set(tags)) != len(tags): bad("a tag is listed twice")
        ranked = [t for t in tags if t in RANKS]
        if ranked != ([r["rank"]] if r["rank"] else []):
            bad("its Rank tag (%s) and the `rank` of its line in %s (%s) disagree" % (", ".join(ranked) or "none", ROSTER, r["rank"] or "none"))
        # the modes it is fought in
        ms = s.get("modes")
        if not (isinstance(ms, list) and ms): bad("modes is a list of at least one mode"); ms = []
        for x in ms:
            if x not in modes: bad('unknown mode "%s" (%s)' % (x, ", ".join(m[0] for m in MODES)))
            elif modes[x][2] not in cat_ids: bad('%s has no id="%s" (where the %s chip leads)' % (CATECHISM, modes[x][2], x))
        if len(set(ms)) != len(ms): bad("a mode is listed twice")
        ms = [x for x in ms if x in modes]
        # the kit
        k_ = s.get("kit") if isinstance(s.get("kit"), dict) else {}
        for k in k_:
            if k not in KIT_KEYS: bad('kit: unknown group "%s" (basic, specials, passives, ultimatum)' % k)
        kit = kit_slots(k_)
        if not kit: bad("the kit has no abilities")
        for _, slot, _, a in kit:
            if not isinstance(a, dict) or not a.get("name") or not (isinstance(a.get("effects"), list) and a["effects"] and all(isinstance(l, str) and l.strip() for l in a["effects"])):
                bad("%s needs a name and effects" % slot)
        kit = [x for x in kit if isinstance(x[3], dict) and x[3].get("name") and isinstance(x[3].get("effects"), list)]
        if len({a["name"] for _, _, _, a in kit}) != len(kit): bad("two abilities have the same name")
        # behaviour: each line is, word for word, a line of the ability it names
        beh = []
        if not isinstance(s.get("behaviour"), list): bad("behaviour is a list ([] for none)")
        for b in s.get("behaviour") or []:
            hit = next((x for x in kit if x[3]["name"] == b.get("from")), None) if isinstance(b, dict) else None
            if not hit: bad('behaviour: no ability is named "%s"' % (b.get("from") if isinstance(b, dict) else b)); continue
            if b.get("line") not in hit[3]["effects"]: bad('behaviour: "%s" is not, word for word, a line of %s' % (str(b.get("line"))[:70], b["from"])); continue
            if (b["from"], b["line"]) in [(x["from"], x["line"]) for x in beh]: bad("behaviour lists a line twice")
            beh.append(dict(src="%s \u00b7 %s" % (b["from"], hit[1]), line=b["line"], **{"from": b["from"]}))
        # appears on
        found = []
        if not isinstance(s.get("appearsOn"), list): bad("appearsOn is a list ([] when no battlefield holds it)")
        for x in s.get("appearsOn") or []:
            b = field(str(x.get("battlefield"))) if isinstance(x, dict) else None
            if not b: bad("appearsOn: battlefields/%s.html does not exist, is cut short or has no title" % (x.get("battlefield") if isinstance(x, dict) else x)); continue
            if not isinstance(x.get("spawn"), str) or not x["spawn"].strip(): bad('appearsOn: %s needs `spawn`, the line under the enemy\'s name in that page\'s "Enemies on Map"' % b["slug"])
            rule = x.get("rule", [])
            if not (isinstance(rule, list) and all(isinstance(l, str) and l.strip() for l in rule)): bad("appearsOn: %s: rule is a list of lines" % b["slug"]); rule = []
            if not (root / b["img"]).is_file(): bad("appearsOn: %s does not exist" % b["img"])
            if b["slug"] in [f["slug"] for f in found]: bad("appearsOn lists %s twice" % b["slug"])
            found.append(dict(b, spawn=str(x.get("spawn") or ""), rule=rule))
        # rewards: only when the file has them
        rewards = []
        if "rewards" in s:
            if not (isinstance(s["rewards"], list) and s["rewards"] and all(isinstance(x, dict) and all(isinstance(x.get(k), str) and x[k].strip() for k in ("when", "what")) for x in s["rewards"])):
                bad("rewards is a list of { when: 'On defeat', what: '…' } (leave the field out until it is decided)")
            else: rewards = [dict(when=x["when"], what=x["what"]) for x in s["rewards"]]
        if not isinstance(s.get("changelog"), list): bad("changelog is a list ([] when there is nothing besides the release)")
        for e in s.get("changelog") or []:
            if not e.get("version") or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", e.get("date") or ""): bad("a changelog entry needs a version and a date like 2029-10-12")
            if any(x.get("type") == "release" for x in e.get("changes") or []): bad("the release is not a changelog entry: it is the badge")
        known = {"slug", "subtitle", "disposition", "art", "focus", "colors", "summary", "description", "quote", "stats", "vitals", "tags", "modes", "appearsOn", "behaviour", "rewards", "kit", "changelog"}
        for k in s:
            if k not in known and k not in ("name", "role", "universe", "release", "rank", "boss", "champion", "phases"): bad('unknown field "%s"' % k)
        out.append(dict(r,
            href="enemies/%s.html" % sid, subtitle=s.get("subtitle", ""), disposition=s.get("disposition", ""), art=art, shown=bool(cred["known"] and there), credit=cred["html"], credited=cred["known"],
            letters=letters(r["name"]), focus=s.get("focus") or "", accent=colors["accent"], summary=s.get("summary", ""), description=s.get("description") or [], quote=s.get("quote", ""),
            size=str(stats.get("size", "")), stats=[(lab, SS.fmt_stat(k, v)) for k, lab, v in have], lacks=lacks,
            tags=[(cat, col, [(t, tag_def.get(t, "")) for t in tags if tag_cat.get(t) == cat]) for cat, col in TAG_CATS if any(tag_cat.get(t) == cat for t in tags)], tag_names=tags,
            modes=[dict(name=x, color=modes[x][1], href="%s#%s" % (CATECHISM, modes[x][2])) for x in ms], found=found, behaviour=beh, rewards=rewards,
            kit=[dict(group=g, slot=slot, color=colors.get(ck) or colors["accent"], name=a.get("name", ""), meta=[(lab, a[k]) for k, lab in SS.META if a.get(k) not in (None, "")], lines=a.get("effects") or [])
                 for g, slot, ck, a in kit],
            changelog=s.get("changelog") or []))
    for i, m in enumerate(out):                                                # previous / next among the finished enemies
        m["pos"], m["of"], m["prev"], m["next"] = i + 1, len(out), out[i - 1]["id"], out[(i + 1) % len(out)]["id"]
    if not D["statuses"]: problems.append("data/statuses.js defines no statuses")
    M = dict(enemies=out, roster=lines, statuses=D["statuses"], links={}, tag_order=list(D["enemyTags"]) + list(D["tags"]), tag_cat=tag_cat)
    M["filter"] = filter_model(M)
    return M, problems

def filter_model(M):
    """The index's filter: only what an enemy has. A role or universe counts the finished enemies and all of them (a planned
    enemy has a role and a universe and nothing else); the other groups have only what a finished enemy has."""
    I, R = M["enemies"], M["roster"]
    n = lambda f: sum(1 for m in I if f(m))
    allof = lambda f: sum(1 for m in R if f(m))
    unis = {}
    for m in R: unis.setdefault(m["universe"], (m["universe"], m["universe_title"], m["universe_color"]))
    return dict(
        roles=[(r, c, n(lambda m: m["role"] == r), allof(lambda m: m["role"] == r)) for r, c in SS.ROLE_PILLS if allof(lambda m: m["role"] == r)],
        # Multiversal first (the page's own universe), then A to Z by title, a leading "The" ignored
        universes=[(u, t, c, n(lambda m: m["universe"] == u), allof(lambda m: m["universe"] == u)) for u, t, c in sorted(unis.values(), key=lambda x: (x[0] != "multiversal", az(x[1])))],
        dispositions=[(d, n(lambda m: m["disposition"] == d)) for d in DISPOSITIONS if n(lambda m: m["disposition"] == d)],
        modes=[(x[0], x[1], n(lambda m: x[0] in [y["name"] for y in m["modes"]])) for x in MODES if n(lambda m: x[0] in [y["name"] for y in m["modes"]])],
        # inside a category: the tags only an enemy carries first (data/enemy-tags.js), then the Champions' in the order of data/tags.js
        cats=[(cat, col, [(t, n(lambda m: t in m["tag_names"])) for t in M["tag_order"] if M["tag_cat"].get(t) == cat and n(lambda m: t in m["tag_names"])]) for cat, col in TAG_CATS])


# ---------- a sheet ----------
def card(a, M, full):
    meta = '<div class="cs-ab-meta">%s</div>' % " \u00b7 ".join("%s: %s" % (lab, E(v)) for lab, v in a["meta"]) if a["meta"] else ""
    return ('<article class="cs-ab%s" style="--acc:%s"><header class="cs-ab-head"><h4 class="cs-ab-name">%s</h4><span class="cs-ab-slot">%s</span></header>%s'
            '<ul class="cs-ab-effects">\n%s\n</ul></article>') % (" is-full" if full else "", a["color"], E(a["name"]), E(a["slot"]), meta, "\n".join("<li>%s</li>" % SS.prose(l, M) for l in a["lines"]))

def picture(m, up):
    """The enemy's picture with its credit, or a lettered tile in its accent when the picture has no credit."""
    if m["shown"]:
        return ('<div class="cs-portrait-wrap"><div class="cs-portrait character-image no-anim"><img src="%s%s" alt="%s" class="is-on"%s></div>\n<div class="cs-credit cs-portrait-credit">%s</div></div>'
                % (up, A(m["art"]), A(m["name"]), ' style="object-position:%s"' % A(m["focus"]) if m["focus"] else "", m["credit"]))
    return ('<div class="cs-portrait-wrap"><div class="cs-portrait character-image no-anim en-tile" role="img" aria-label="%s"><span aria-hidden="true">%s</span></div>\n'
            '<div class="cs-credit cs-portrait-credit"><span class="cr-none en-nopic">%s</span></div></div>' % (A(m["name"]), E(m["letters"]), NO_PICTURE))

def face(x, up):
    if x["shown"]: return '<img class="cs-pn-face" src="%s%s" alt="" loading="lazy">' % (up, A(x["art"]))
    return '<span class="cs-pn-face en-pn-letter" aria-hidden="true" style="--acc:%s">%s</span>' % (x["accent"], E(x["letters"][:1]))

def uni_badge(m, up):
    mark = '<img alt="" src="%s%s">' % (up, A(m["emblem"])) if m["emblem"] else '<span class="en-uni-l" aria-hidden="true">%s</span>' % E(SS.letter(m["universe_title"]))
    return '<span class="cs-badge en-uni" style="--uc:%s">%s%s</span>' % (m["universe_color"], mark, E(m["universe_title"]))

def sheet(m, M, nav):
    by_id = {x["id"]: x for x in M["enemies"]}
    up = "../"
    def pn(x, d):
        lbl = "Previous" if d == "prev" else "Next"
        return ('<a class="cs-pn-btn is-%s" rel="%s" href="%s" aria-label="%s enemy: %s"><span class="cs-pn-arrow" aria-hidden="true">%s</span>%s'
                '<span class="cs-pn-text"><span class="cs-pn-k">%s</span><span class="cs-pn-name">%s</span></span></a>') % (d, d, A(up + x["href"]), lbl, A(x["name"]), "\u2190" if d == "prev" else "\u2192", face(x, up), lbl, E(x["name"]))
    count = '<span class="cs-pn-count">%d / %d</span>' % (m["pos"], m["of"])
    L = ['<!DOCTYPE html>', '<html lang="en">', '<head>', '<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
         '<title>%s \u2014 Champions Ultimate Edition</title>' % E(m["name"]),
         '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', '<link href="%s" rel="stylesheet">' % SS.FONTS]
    L += ['<link rel="stylesheet" href="%s%s">' % (up, c) for c in STYLES]
    L += ['</head>', '<body class="entity-sheet enemy-sheet" data-page="enemy" data-universe="%s" data-enemy="%s" style="--accent:%s">' % (A(m["universe"]), A(m["id"]), m["accent"]),
          '<!-- Written by tools/site/sync_enemies.py from data/enemies/%s.js and its line in %s. Edit the data, not this page. -->' % (m["id"], ROSTER),
          sync_site_bar.bar(nav, "enemies", m["href"]),
          '<div class="cs-root"><div class="cs-page">',
          '<nav class="cs-top" aria-label="Enemy navigation">',
          '<ol class="cs-crumbs"><li><a href="%sindex.html">Home</a></li><li><a href="%s%s">Enemies</a></li><li><span aria-current="page">%s</span></li></ol>' % (up, up, PAGE, E(m["name"])),
          # with one finished enemy there is nowhere to go: the count alone, no arrows
          '<div class="cs-pn">%s</div>' % (pn(by_id[m["prev"]], "prev") + count + pn(by_id[m["next"]], "next") if m["of"] > 1 else count),
          '</nav>', '<div class="cs-grid">', '<aside class="cs-left">', picture(m, up),
          '<section class="cs-panel cs-stats"><h2 class="cs-panel-title">Stats</h2>',
          '<dl class="cs-stat-grid">%s</dl>' % "".join('<div class="cs-stat"><dt>%s</dt><dd>%s</dd></div>' % (lab, v) for lab, v in m["stats"])]
    if m["lacks"]: L.append('<p class="ss-quiet">Has no %s.</p>' % (", ".join(m["lacks"][:-1]) + " or " + m["lacks"][-1] if len(m["lacks"]) > 1 else m["lacks"][0]))
    L.append('</section>')
    if m["tags"]:
        L.append('<section class="cs-panel"><h2 class="cs-panel-title">Tags</h2>')
        for cat, col, tags in m["tags"]:
            L.append('<div class="cs-tag-group" style="--c:%s"><div class="cs-tag-cat">%s</div><div class="cs-pills">%s</div></div>'
                     % (col, cat, "".join('<span class="cs-pill"%s>%s</span>' % (' title="%s"' % A(d) if d else "", E(t)) for t, d in tags)))
        L.append('</section>')
    badges = ('<span class="cs-badge cs-role">%s</span>' % E(m["role"]) + uni_badge(m, up) + '<a class="cs-badge en-disp" href="%s%s#%s" aria-label="%s">%s <span aria-hidden="true">\u2192</span></a>' % (up, CATECHISM, DISP_IDS[m["disposition"]], A(DISP_LABEL % m["disposition"]), E(m["disposition"]))
              + '<span class="cs-badge cs-release%s"%s>%s</span>' % (" is-upcoming" if m["release"]["upcoming"] else "", ' title="%s"' % A(m["release"]["date"]) if m["release"]["date"] else "", E(m["release"]["text"])))
    L += ['</aside>', '<main class="cs-right" id="main" tabindex="-1">', '<section class="cs-panel cs-identity">',
          '<h1 class="name cs-name">%s</h1>' % E(m["name"]), '<p class="cs-real">%s</p>' % E(m["subtitle"]),
          '<div class="cs-badges">%s</div>' % badges, '<p class="cs-tagline">%s.</p>' % SS.prose(m["summary"], M), '<blockquote class="cs-quote">\u201c%s\u201d</blockquote>' % md(m["quote"]),
          '<details class="ss-more"><summary class="cs-btn">Read full description</summary>', *['<p>%s</p>' % SS.prose(p, M) for p in m["description"]], '</details>', '</section>']
    # the briefing: a panel with nothing to show is not written
    brief = []
    if m["behaviour"]:
        brief += ['<section class="cs-panel en-behaviour"><h2 class="cs-panel-title">Behaviour</h2>', '<ul class="en-beh">',
                  *['<li><span class="en-src">%s</span><span class="en-line">%s</span></li>' % (E(b["src"]), SS.prose(b["line"], M)) for b in m["behaviour"]], '</ul></section>']
    chips = '<div class="en-modes">%s</div>' % "".join('<a class="en-mode" style="--mc:%s" href="%s%s" aria-label="%s">%s</a>' % (x["color"], up, A(x["href"]), A(MODE_LABEL % x["name"]), E(x["name"])) for x in m["modes"])
    if m["found"]:
        brief.append('<section class="cs-panel en-appears"><h2 class="cs-panel-title">Appears on</h2>')
        for b in m["found"]:
            brief.append('<a class="cs-ent en-field" href="%s%s"><span class="cs-ent-icon"><img src="%s%s" alt=""></span><span class="cs-ent-text"><span class="cs-ent-name">%s</span>'
                         '<span class="cs-ent-desc">%s</span></span><span class="cs-ent-go" aria-hidden="true">\u2192</span></a>' % (up, A(b["href"]), up, A(b["img"]), E(b["name"]), E(b["spawn"])))
            if b["rule"]: brief += ['<ul class="en-rule">', *['<li>%s</li>' % SS.prose(l, M) for l in b["rule"]], '</ul>']
        if m["modes"]: brief += ['<h3 class="en-sub">%s</h3>' % FOUGHT, chips]
        brief.append('</section>')
    elif m["modes"]:
        brief += ['<section class="cs-panel en-appears"><h2 class="cs-panel-title">%s</h2>' % FOUGHT, chips, '</section>']
    if m["rewards"]:
        brief += ['<section class="cs-panel en-rewards"><h2 class="cs-panel-title">Rewards</h2>', '<ul class="en-rew">',
                  *['<li><b>%s</b><span>%s</span></li>' % (E(x["when"]), SS.prose(x["what"], M)) for x in m["rewards"]], '</ul></section>']
    n = sum(1 for x in brief if x.startswith('<section class="cs-panel en-'))
    if n: L += ['<div class="en-brief has-%d">' % n, *brief, '</div>']
    L.append('<div class="cs-kit"><h2 class="cs-kit-title">Combat Kit <span class="ss-kitnote">%s</span></h2>' % E(KIT_NOTE))
    for g in KIT_KEYS:
        cards = [a for a in m["kit"] if a["group"] == g]
        if cards: L += [SS.divider(GROUPS[g]), '<div class="cs-cards">', *[card(a, M, len(cards) == 1) for a in cards], '</div>']
    L += ['</div>', '</main>', '</div>']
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


# ---------- enemies.html ----------
count_words = lambda n: "%d %s" % (n, "enemy" if n == 1 else "enemies")
def listed(names):
    """The Backrooms / A and B / A, B and C"""
    return names[0] if len(names) == 1 else ", ".join(names[:-1]) + " and " + names[-1]

def page(M, nav):
    """enemies.html, whole: the Champions page's frame as summons.html and items.html have it. One card per roster line in
    release order then A to Z; a finished enemy also has a spotlight panel, a planned one is a placeholder card."""
    I, R, F, CHEV = M["enemies"], M["roster"], M["filter"], SS.CHEV
    fin = {m["id"]: m for m in I}
    def pill(k, v, label, n, color, gone=False):
        # gone: only planned enemies have it. Written [hidden]; js/entity-index.js shows it while Finished only is off
        return ('<button class="filter-pill" type="button" data-k="%s" data-v="%s" aria-pressed="false" aria-label="%s, %s" style="--tc:%s"%s><span class="pill-label">%s</span>'
                '<span class="pill-n" aria-hidden="true">%d</span></button>') % (k, A(v), A(label), count_words(n), color, " hidden" if gone else "", E(label), n)
    def sec(key, label, body, color="", match="any", attr=""):
        # data-match and data-attr tell js/entity-index.js how the group filters and which card attribute holds its values
        return ('<div class="filter-sec is-open" data-sec="%s" data-match="%s"%s%s><button class="fold-head" type="button" aria-expanded="true">%s<span class="fold-label">%s</span><span class="fold-active"></span></button>\n'
                '<div class="filter-sec-body">%s</div></div>') % (key, match, ' data-attr="%s"' % attr if attr else "", ' style="--tc:%s"' % color if color else "", CHEV, label, body)
    pills = lambda items, shut=False: '<div class="filter-pills"%s>%s</div>' % (" hidden" if shut else "", "".join(items))
    have = [c for c in F["cats"] if c[2]]
    # the first category is open and the rest are folded, as on summons.html and items.html; the find box opens them all
    cats = "\n".join('<div class="filter-cat" data-cat="%s" style="--tc:%s"><button class="fold-head" type="button" aria-expanded="%s" aria-label="%s, %d tag%s">%s<span class="fold-label">%s</span>'
                     '<span class="fold-count" aria-hidden="true">%d</span><span class="fold-active"></span></button>%s</div>'
                     % (cat, col, "false" if i else "true", cat, len(tags), "" if len(tags) == 1 else "s", CHEV, cat, len(tags), pills((pill("tag", t, t, n, col) for t, n in tags), bool(i)))
                     for i, (cat, col, tags) in enumerate(have))
    rail = [sec("role", "Roles", pills(pill("role", r, r, n, c, not n) for r, c, n, _ in F["roles"])),
            sec("uni", "Universes", pills(pill("uni", u, t, n, c, not n) for u, t, c, n, _ in F["universes"]))]
    if F["dispositions"]: rail.append(sec("disp", "Disposition", pills(pill("disp", d, d, n, SECTION) for d, n in F["dispositions"])))
    if F["modes"]: rail.append(sec("mode", "Fought in", pills(pill("mode", x, x, n, c) for x, c, n in F["modes"])))
    if have: rail.append(sec("tag", "Mechanic tags", cats, "#fbbf24", match="all", attr="tags"))

    def uni_mark(m):
        if m["emblem"]: return '<span class="card-uni" aria-hidden="true" title="%s" style="--uc:%s"><img loading="lazy" decoding="async" alt="" src="%s"></span>' % (A(m["universe_title"]), m["universe_color"], A(m["emblem"]))
        return '<span class="card-uni is-letter" aria-hidden="true" title="%s" style="--uc:%s">%s</span>' % (A(m["universe_title"]), m["universe_color"], E(SS.letter(m["universe_title"])))
    rank = lambda m: '<span class="nm-sub en-boss">%s</span>' % E(m["rank"]) if m["rank"] else ""
    def named(m):
        """The name on a card. A form in brackets goes on its own smaller line, as on the Champions page: The Hulk / Rewritten."""
        f = re.fullmatch(r"(.*?)\s*\((.+)\)\s*", m["name"])
        return '<span class="nm-main">%s</span>%s' % (E(f.group(1) if f else m["name"]), '<span class="nm-sub">%s</span>' % E(f.group(2)) if f else "")
    def where(m):
        """Where it is met, in one line under the name: a pin and the battlefield's name, or "2 battlefields"."""
        n = len(m["found"])
        if not n: return ""
        return '<span class="nm-sub it-src"><span class="it-map">%s<span class="it-map-l">%s</span><span class="it-map-n">%d</span></span></span>' % (PIN, E(m["found"][0]["name"] if n == 1 else "%d battlefields" % n), n)
    def spoken(m):
        return ", ".join([m["name"], m["role"]] + ([m["rank"]] if m["rank"] else []) + [m["disposition"]] + (["found on " + listed([b["name"] for b in m["found"]])] if m["found"] else []))
    def card(m):
        # a picture with no credit is not shown (and never asked for): a lettered tile in the enemy's accent
        pic = ('<div class="champion-image"><img alt="" src="%s"%s></div>' % (A(m["art"]), ' style="object-position:%s"' % A(m["focus"]) if m["focus"] else "") if m["shown"]
               else '<div class="champion-image it-tile"><span aria-hidden="true">%s</span></div>' % E(m["letters"]))
        return ('<div class="card-cell" style="--accent:%s" data-id="%s" data-name="%s" data-on="%s" data-backdrop="%s" data-role="%s" data-uni="%s" data-disp="%s" data-mode="%s" data-tags="%s">'
                '<a class="champion-card" href="%s" data-role="%s" aria-label="%s" style="--accent:%s">%s'
                '<div class="champion-overlay"></div>%s<div class="role-badge" data-role="%s">%s</div>'
                '<div class="champion-name">%s%s%s</div><div class="accent-bar"></div></a></div>'
                ) % (m["accent"], A(m["id"]), A(m["name"]), A("|".join(b["name"] for b in m["found"])), A(m["universe"]), A(m["role"]), A(m["universe"]), A(m["disposition"]),
                     A("|".join(x["name"] for x in m["modes"])), A("|".join(m["tag_names"])), A(m["href"]), A(m["role"]), A(spoken(m)), m["accent"], pic, uni_mark(m), A(m["role"]), E(m["role"]),
                     named(m), rank(m), where(m))
    def placeholder(r):
        # a planned enemy: not a link, not a Tab stop, no spotlight panel. It has a role and a universe, so those two groups can find it
        return ('<div class="card-cell is-ph" style="--accent:%s" data-id="%s" data-name="%s" data-role="%s" data-uni="%s">'
                '<div class="champion-card is-placeholder" data-role="%s" style="--accent:%s"><div class="champion-image it-tile"><span aria-hidden="true">%s</span></div>'
                '<div class="champion-overlay"></div>%s<div class="role-badge" data-role="%s">%s</div>'
                '<div class="champion-name">%s%s<span class="sr-only">%s</span></div></div></div>'
                ) % (PH_ACCENT, A(r["id"]), A(r["name"]), A(r["role"]), A(r["universe"]), A(r["role"]), PH_ACCENT, E(letters(r["name"])), uni_mark(r), A(r["role"]), E(r["role"]), named(r), rank(r), PLANNED)
    def panel(m, first):
        mark = '<img alt="" src="%s">' % A(m["emblem"]) if m["emblem"] else '<span class="sp-uni-l" aria-hidden="true">%s</span>' % E(SS.letter(m["universe_title"]))
        rel = m["release"]
        badges = ('<span class="sp-badge sp-role" data-role="%s">%s</span><span class="sp-badge sp-uni" style="--uc:%s">%s%s</span><a class="sp-badge en-disp" href="%s#%s" aria-label="%s">%s <span aria-hidden="true">\u2192</span></a>'
                  '<span class="sp-badge sp-release%s"%s>%s</span>') % (A(m["role"]), E(m["role"]), m["universe_color"], mark, E(m["universe_title"]), CATECHISM, DISP_IDS[m["disposition"]], A(DISP_LABEL % m["disposition"]), E(m["disposition"]),
                  " is-upcoming" if rel["upcoming"] else "", ' title="%s"' % A(rel["date"]) if rel["date"] else "", E(rel["text"]))
        tags = "".join('<span class="sp-link" style="--tc:%s" title="%s">%s</span>' % (col, A(d), E(t)) for _, col, ts in m["tags"] for t, d in ts)
        art = ('<div class="sp-art"><img src="%s" alt="%s"%s%s><p class="sp-credit">%s</p></div>' % (A(m["art"]), A(m["name"]), ' style="object-position:%s"' % A(m["focus"]) if m["focus"] else "",
               "" if first else ' loading="lazy"', m["credit"].replace("cs-uncredited", "sp-uncredited")) if m["shown"]
               else '<div class="sp-art it-tile"><span class="it-tile-l" aria-hidden="true">%s</span><p class="sp-credit"><span class="cr-none it-nopic">%s</span></p></div>' % (E(m["letters"]), NO_PICTURE))
        L = ['<i class="sp-at" id="%s" hidden></i>' % A(m["id"]),
             '<article class="sp-panel%s" data-id="%s" style="--ac:%s">' % (" is-first" if first else "", A(m["id"]), m["accent"]), art,
             '<button type="button" class="sp-close" aria-label="Close the spotlight">\u00d7</button>', '<p class="sp-hint">%s</p>' % HINT, '<div class="sp-body">',
             '<h2 class="sp-name" tabindex="-1"><span class="nm-main">%s</span></h2>' % E(m["name"]), '<p class="sp-real">%s</p>' % E(m["subtitle"]), '<div class="sp-badges">%s</div>' % badges,
             '<div class="sp-actions"><a class="sp-open" href="%s">Open sheet <span aria-hidden="true">\u2192</span></a></div>' % A(m["href"]),
             '<p class="sp-tagline">%s.</p>' % md(m["summary"])]
        if m["found"]:      # each battlefield with the spawn line of its "Enemies on Map"; the rule is on the sheet
            L.append('<div class="sp-sec"><h3 class="sp-h">Appears on</h3><div class="it-rows">%s</div></div>' % "".join(
                '<a class="si-by it-bf" href="%s"><img src="%s" alt="" loading="lazy"><span class="si-by-t"><b>%s</b><i>%s</i></span><span class="si-by-go" aria-hidden="true">\u2192</span></a>'
                % (A(b["href"]), A(b["img"]), E(b["name"]), E(b["spawn"])) for b in m["found"]))
        if m["modes"]:
            L.append('<div class="sp-sec"><h3 class="sp-h">%s</h3><div class="en-modes">%s</div></div>' % (FOUGHT, "".join(
                '<a class="en-mode" style="--mc:%s" href="%s" aria-label="%s">%s</a>' % (x["color"], A(x["href"]), A(MODE_LABEL % x["name"]), E(x["name"])) for x in m["modes"])))
        L.append('<div class="sp-sec"><h3 class="sp-h">Stats</h3><dl class="si-stats">%s</dl></div>' % "".join('<div><dt>%s</dt><dd>%s</dd></div>' % (lab, v) for lab, v in m["stats"]))
        if tags: L.append('<div class="sp-sec"><h3 class="sp-h">Tags</h3><div class="sp-links">%s</div></div>' % tags)
        return "\n".join(L + ['</div>', '</article>'])

    L = ['<!DOCTYPE html>', '<html lang="en">', '<head>', '<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
         '<title>Enemies \u2014 Champions Ultimate Edition</title>',
         '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', '<link href="%s" rel="stylesheet">' % SS.FONTS]
    L += ['<link rel="stylesheet" href="%s">' % c for c in PAGE_STYLES]
    L += ['</head>', '<body class="entity-index enemies-index">',
          '<!-- Written by tools/site/sync_enemies.py from %s and data/enemies/*.js, in release order then A to Z. Edit the data, not this page. -->' % ROSTER,
          sync_site_bar.bar(nav, "enemies", PAGE),
          '<header class="page-header"><div class="header-inner">',
          '<nav class="crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span class="crumb-sep" aria-hidden="true">/</span><span aria-current="page">Enemies</span></nav>',
          '<div class="title-row"><h1 class="page-title">Enemies</h1><p class="page-subtitle">%s</p></div>' % E(SUBTITLE), '</div></header>',
          '<div class="toolbar" id="toolbar"><div class="toolbar-inner">',
          '<div class="search-wrap"><svg class="search-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5"/></svg>'
          '<input type="search" id="search" class="search-input" placeholder="Search by name, battlefield or mode\u2026" autocomplete="off" aria-label="Search enemies by name, battlefield or mode"></div>',
          '<button type="button" class="toolbar-btn filters-btn" id="filter-toggle" aria-expanded="false" aria-controls="filter-panel">Filters<span class="count-pill" id="filter-count" hidden></span></button>',
          # the Champions page's switch, in its words; on at first. js/entity-index.js keeps its state (the address, then what the reader last chose)
          '<button type="button" class="toolbar-btn finished-toggle on" id="finished-toggle" aria-pressed="true" title="%s"><span class="dot" aria-hidden="true"></span>Finished<span class="lg"> only</span></button>' % A(SWITCH_TITLE),
          '<span class="toolbar-spacer"></span>',
          # the finished enemies of all there are: what the page shows as it loads, and without JavaScript
          '<div class="count-badge"><span class="num" id="count">%d</span> / <span id="total">%d</span><span class="lg"> enemies</span></div>' % (len(I), len(R)),
          '</div></div>',
          '<div class="roster-layout" id="roster-layout" data-entity="enemies" data-noun="enemy" data-nouns="enemies">',
          '<aside class="filter-rail" id="filter-panel" aria-labelledby="filters-title">',
          '<div class="rail-head"><h2 class="rail-title" id="filters-title">Filters</h2><button type="button" class="rail-clear" id="clear-filters">Clear all</button>'
          '<button type="button" class="sheet-close" id="filter-close" aria-label="Close filters">\u00d7</button></div>',
          '<input type="search" class="filter-find" id="filter-find" placeholder="Find a filter\u2026" autocomplete="off" aria-label="Find a role, universe, disposition, mode or tag">',
          '<p class="filter-find-none" id="filter-find-none" hidden>No roles, universes, dispositions, modes or tags match.</p>',
          '<div class="filter-groups">', *rail, '</div>', '</aside>',
          '<main class="roster-main" id="main" tabindex="-1">', '<h2 class="sr-only">All enemies, in release order</h2>',
          '<noscript><p class="noscript-note">%s</p></noscript>' % E(NOJS),
          '<div class="active-chips" id="active-chips"></div>',
          # the search looks in the cards' data-name, data-on (the battlefields) and data-mode (the modes, which is the Fought in group's attribute too)
          '<div class="roster-body"><div class="flat-grid card-grid" id="flat-grid" data-search="name on mode">', *[card(fin[r["id"]]) if r["id"] in fin else placeholder(r) for r in R], '</div></div>',
          '<div class="no-results" id="no-results" hidden><strong>No enemies match</strong>Try removing a filter or clearing the search.'
          '<button type="button" class="no-results-clear" id="clear-everything">Clear search and filters</button></div>',
          '</main>',
          '<aside class="spotlight-col is-sheet" id="spotlight" aria-label="Enemy spotlight" style="--ac:%s">' % (I[0]["accent"] if I else SECTION),
          *[panel(m, i == 0) for i, m in enumerate(I)], '</aside>', '</div>',
          '<div class="scrim" id="scrim" hidden></div>', '<div class="sr-only" id="enemies-status" role="status"></div>',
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
            if x not in [m["id"] for m in M["enemies"]]: problems.append("--only: no finished enemy '%s'" % x)
    for rel in sorted(set(STYLES + SCRIPTS + PAGE_STYLES + PAGE_SCRIPTS)):
        if not (root / rel).is_file(): problems.append(rel + " doesn't exist")
    print("sync_enemies \u00b7 %s\n%d enemies in the roster, %d finished \u00b7 %d abilities, %d effect lines" % (root, len(M["roster"]), len(M["enemies"]),
          sum(len(m["kit"]) for m in M["enemies"]), sum(len(a["lines"]) for m in M["enemies"] for a in m["kit"])))
    targets = []
    if not problems:
        targets = [(m["href"], sheet(m, M, nav)) for m in M["enemies"] if not only or m["id"] in only]
        if not only: targets.append((PAGE, page(M, nav)))
    changes = []
    for rel, text_ in targets:
        if "\r" in text_ or text_.count("</html>") != 1 or not text_.rstrip().endswith("</html>"): problems.append(rel + ": would not be written whole")
        raw, new = SS.whole(root, rel, problems), text_.encode("utf-8")
        if raw != new: changes.append((rel, raw, new))
    hidden = [m["art"] for m in M["enemies"] if not m["shown"]]
    if hidden: print("Pictures with no entry in data/image-credits.js (not shown: a lettered tile): " + ", ".join(hidden))
    if problems:
        print("PROBLEMS (nothing written):"); [print("  \u00b7 " + p) for p in problems]; sys.exit(2)
    if not changes: print("%s is in step with the data: 0 files changed." % ("Every sheet asked for" if only else PAGE + " and every enemy sheet")); return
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
