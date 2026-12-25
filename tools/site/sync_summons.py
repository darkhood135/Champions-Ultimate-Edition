#!/usr/bin/env python3
"""
sync_summons.py - writes summons.html, the summon sheets and data/summons.js from the data (2026-12-23)
Plan: Project doc claude/summons-pages-plan.md.

  python3 tools/site/sync_summons.py                 report only; writes nothing
  python3 tools/site/sync_summons.py --apply         write
  python3 tools/site/sync_summons.py --only nagini   just these sheets (or several: nagini,hover-pod); never data/summons.js
  --root SITE                                        work on another copy of the site

Everything is written whole, in LF; nothing on summons.html or a summon sheet is written by hand. To change one, change the data:
  name, subtitle, role, duration, mount, art, summary, description, quote,
  stats, tags, kit, changelog                    data/summons/<slug>.js (new ones start from data/summons/_template.js)
  the summoner, and the order of the sheets      the `summons` list in data/champions/<slug>.js, in the order of data/roster.js
  the summoner's name, role, portrait, universe  data/roster.js
  accent, ability colours, the release badge     the summoner's `colors` and `release` (a summon's own `colors` / `release` win)
  "In <summoner>'s kit"                          the summoner's Leader Ability and kit: every ability with a line that names the summon
  the universe link and the music                the summoner's universe (data/links.js, lore/data/ambience.js)
  the backdrop                                   the summoner's own (lore/data/ambience.js `champions`), else their universe's
  tag categories and definitions                 data/tags.js, and data/summon-tags.js for tags only a summon carries
  the index's filter pills                       the roles, universes, durations and tags the summons have: a pill that
                                                 would match nothing is not written, and every count is worked out here
  the art credit                                 data/image-credits.js (an image with none shows "Artist uncredited")
It writes, in this order:
  data/summons.js          name, img, href, source and desc ("Role · SIZE · summary") for every summon, as Champion sheets,
                           the home page's count and the checks read it
  summons/<slug>.html      css/site-bar.css + css/champion-sheet.css + css/entity-sheet.css + css/summon-sheet.css; the site bar
                           as sync_site_bar.py stamps it; then data/statuses.js and js/term-tips.js (the box a status
                           name opens), js/site-page.js and the Archive's shell last. No script of its own.
  summons.html             css/site-bar.css + css/champions-roster.css (the Champions page's frame: toolbar, filter rail,
                           cards, spotlight) + css/entity-index.css + css/summons-index.css; one card per summon in roster
                           order, and one spotlight panel per summon, each after an empty element with the summon's slug as
                           its id: CSS shows the panel whose element is the page's :target (summons.html#nagini).
                           js/entity-index.js adds search, the filters, pressing a card, Esc, focus, the filter drawer and
                           the phone's bottom sheet; it reads its filter groups, its nouns and what the search looks in from
                           the page (data-entity, data-noun, data-search, data-match). Without JavaScript every card is a
                           link to its sheet.
The entity-* files are shared with the item pages (tools/site/sync_items.py): css/entity-sheet.css, css/entity-index.css and
js/entity-index.js hold what the two kinds of page have in common; css/summon-sheet.css and css/summons-index.css what is a summon's.

Effect lines are the data's, word for word: **bold** and *italic* as on Champion sheets, and a link's name in "quotes" is a link
to its page. A status's name in "quotes" (a name in data/statuses.js) is the term a Champion sheet draws: coloured by its tier
(TIER_COLORS), and js/term-tips.js opens its box from data/statuses.js. Only the name and the tier's colour are in the page, so
run this again when a status is added, renamed or changes tier. Other quoted names stay plain words.
A sheet's summary and the paragraphs of its description are written the same way for statuses (prose(); since 2026-12-25): a
quoted status there is a term too, and a link's name stays plain words. The quote and the changelog have no terms, and neither
has summons.html. The term's markup is written in one place, status_term(), which sync_items.py and
tools/roster/sync_link_pages.py use as well.
If a summon has no summoner (or two), a file it needs is missing or cut short, a tag, role or stat is unknown, or no ability of
the summoner names it, the problems are listed and nothing is written. --only writes sheets alone.
Exit code: 0 in step (or written), 1 changes waiting (report only), 2 problems.
Needs Node, to read the data files.
"""
import html, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE)]
import sync_site_bar

INDEX = "data/summons.js"
PAGE = "summons.html"
FONTS = "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,600&amp;display=swap"
STYLES = ["css/site-bar.css", "css/champion-sheet.css", "css/entity-sheet.css", "css/summon-sheet.css"]      # entity-*: shared with the item pages
SCRIPTS = ["data/statuses.js", "js/term-tips.js", "js/site-page.js", "lore/archive-shell.js"]       # the first two: the box a status name opens
PAGE_STYLES = ["css/site-bar.css", "css/champions-roster.css", "css/entity-index.css", "css/summons-index.css"]
PAGE_SCRIPTS = ["js/entity-index.js", "js/site-page.js", "lore/archive-shell.js"]
# the filter's role pills: the Champions page's order and colours (js/champions-roster.js); Adaptive is the summons' own
ROLE_PILLS = [("Striker", "#ff8585"), ("Blaster", "#f0894a"), ("Defender", "#6bb4ff"), ("Healer", "#5fd189"), ("Booster", "#c084fc"), ("Breaker", "#ffd680"),
              ("Summoner", "#5fe0c8"), ("Berserker", "#ff5757"), ("Plunderer", "#ff7eb3"), ("Adaptive", "#cbd5e1")]
SECTION = "#5fd189"                                                              # the Summons section's colour (css/home.css)
RESERVED = {"main", "toolbar", "search", "filter-toggle", "filter-count", "count", "total", "roster-layout", "filter-panel", "filters-title", "clear-filters",
            "filter-close", "filter-find", "filter-find-none", "active-chips", "flat-grid", "no-results", "clear-everything", "spotlight", "scrim", "summons-status"}
ROLES = ["Summoner", "Striker", "Breaker", "Defender", "Blaster", "Booster", "Berserker", "Plunderer", "Healer", "Adaptive"]   # Adaptive: summons only
DURATIONS = ["Persistent", "Temporary"]
STATS = [("maxHp", "MAX HP"), ("atk", "ATK"), ("mag", "MAG"), ("heal", "HEAL"), ("def", "DEF"), ("res", "RES"), ("acc", "ACC"), ("crit", "CRIT"),
         ("critRate", "CRIT RATE"), ("spd", "SPD"), ("eva", "EVA"), ("size", "SIZE")]
VITALS = [("maxEn", "MAX EN"), ("maxSta", "MAX STA"), ("regen", "REGEN")]
PERCENT = {"acc", "crit", "critRate", "eva", "regen"}
META = [("type", "Type"), ("target", "Target"), ("energy", "Energy"), ("cooldown", "Cooldown"), ("range", "Range"), ("cost", "Cost")]
TAG_CATS = [("Movement", "#2dd4bf"), ("Mitigation", "#60a5fa"), ("Affliction", "#f87171"), ("Empowerment", "#fbbf24"), ("Offense", "#fb923c"), ("Utility", "#a78bfa")]
LINK_COLORS = {"morality": "#e0524f", "team": "#4a9cf0", "universe": "#a66ef7", "species": "#47bf77", "physiology": "#e2608c", "mindset": "#efb73f",
               "powertier": "#22b4cf", "force": "#7477f3"}                       # as js/champion-sheet.js
TIER_COLORS = {"common": "#b8bdc8", "uncommon": "#5fd189", "rare": "#5fb0ff", "epic": "#b378f0", "legendary": "#ffb070", "mythic": "#ffd680"}   # as js/term-tips.js
MONTHS = "January February March April May June July August September October November December".split()

# ---- the fixed words ----
KIT_NOTE = "Fixed kit \u2014 summons don\u2019t swap abilities"
GROUPS = {"basic": "Basic Ability (Unique)", "specials": "Special Abilities", "passives": "Passive Abilities"}
MOUNT = "Mount \u00b7 how riding works"
MOUNT_HREF = "catechism.html#mounting"
COPIED = "Every other stat and vital is the copied Champion\u2019s."
SUBTITLE = "Allied entities called into battle by Champion abilities."
NOJS = "Search, the filters and the spotlight need JavaScript. Every card opens its summon\u2019s sheet."
HINT = "Click a summon to see it here."

READ = r"""
const fs = require('fs'), path = require('path'), vm = require('vm'), root = process.argv[1];
const ctx = { console }; ctx.window = ctx;
ctx.document = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
vm.createContext(ctx);
const load = (rel) => vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel });
const has = (rel) => fs.existsSync(path.join(root, rel));
['data/roster.js', 'data/links.js', 'data/tags.js', 'data/statuses.js', 'lore/data/ambience.js', 'lore/data/archive-index.js', 'data/image-credits.js'].forEach(load);
if (has('data/summon-tags.js')) load('data/summon-tags.js');
if (has('data/summons.js')) load('data/summons.js');
const each = (dir) => (has(dir) ? fs.readdirSync(path.join(root, dir)) : []).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort();
const files = each('data/summons'); files.forEach((f) => load('data/summons/' + f));
each('data/champions').forEach((f) => load('data/champions/' + f));
const C = ctx.CHAMPIONS || {}, champions = {};
Object.keys(C).forEach((s) => {
  const c = C[s];
  if (!(c.summons || []).length) return;
  champions[s] = { summons: c.summons, universe: c.universe, release: c.release || null, colors: c.colors || {}, leader: c.leader || null,
    forms: (c.forms || []).map((f) => ({ name: f.name, kind: f.kind, colors: f.colors || {}, loadout: f.loadout || null, kit: f.kit || {} })) };
});
const amb = ctx.ARCHIVE_AMBIENCE || {}, idx = ctx.ARCHIVE_INDEX || {}, credits = {};
const tiers = (S) => { const o = {}; Object.keys(S || {}).forEach((n) => { o[n] = S[n].tier; }); return o; };      // a status's name > its tier
Object.values(ctx.SUMMON_DATA || {}).forEach((s) => { if (s && typeof s.art === 'string') credits[s.art] = { html: ctx.IMAGE_CREDIT.html(s.art, { none: 'cs-uncredited' }), known: !!ctx.IMAGE_CREDIT.get(s.art) }; });
process.stdout.write(JSON.stringify({
  roster: (ctx.ROSTER || []).map((r) => ({ slug: r.slug, name: r.name, realName: r.realName, role: r.role, universe: r.universe, portrait: r.portrait, finished: !!r.finished })),
  champions, summons: ctx.SUMMON_DATA || {}, files, index: ctx.SUMMONS || null,
  links: Object.keys(ctx.LINKS || {}).map((n) => ({ name: n, category: ctx.LINKS[n].category, href: ctx.LINKS[n].href, universe: ctx.LINKS[n].universe || null })),
  tags: ctx.TAGS || {}, summonTags: ctx.SUMMON_TAGS || {}, current: idx.current || null, statuses: tiers(ctx.STATUSES),
  universes: (idx.universes || []).concat(amb.universes || []).map((u) => ({ id: u.id, title: u.title || null, color: u.color || null, emblem: u.emblem || null })),
  backdrops: Object.keys(amb.champions || {}).filter((s) => amb.champions[s] && amb.champions[s].backdrop), credits }));
"""

E = lambda s: html.escape(str(s), quote=False)
A = lambda s: html.escape(str(s), quote=True)


def read(root):
    run = subprocess.run(["node", "-e", READ, str(root)], capture_output=True)
    if run.returncode: sys.exit("Could not read the data files:\n" + run.stderr.decode("utf-8", "replace"))
    return json.loads(run.stdout.decode("utf-8"))

def plain(t):
    """An effect line without its ** and * marks."""
    return re.sub(r"(?<!\*)\*(?!\*)|\*\*", "", t).strip()

def md(s):
    """**bold** and *italic*, as js/champion-sheet.js reads them."""
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", E(s))
    return re.sub(r"(^|[^*])\*([^*\s][^*]*?)\*(?!\*)", r"\1<em>\2</em>", s)

def fmt_stat(key, v):
    if isinstance(v, str): return E(v.replace("x", "\u00d7"))
    return "{:,}".format(v) + ("%" if key in PERCENT else "")

def fmt_date(iso):
    m = re.fullmatch(r"(\d{4})-(\d{2})-(\d{2})", iso or "")
    return "%s %d, %s" % (MONTHS[int(m.group(2)) - 1], int(m.group(3)), m.group(1)) if m else (iso or "")

def js_str(s):
    return "'" + str(s).replace("\\", "\\\\").replace("'", "\\'") + "'"

def kit_slots(kit):
    """A summon's abilities in the order of its sheet: (group, slot, colour key, ability)."""
    out = []
    if kit.get("basic"): out.append(("basic", "Basic", "basic", kit["basic"]))
    for i, a in enumerate(kit.get("specials") or []): out.append(("specials", "Special %d" % (i + 1), "special%d" % (i + 1), a))
    for i, a in enumerate(kit.get("passives") or []): out.append(("passives", "Passive %d" % (i + 1), "passive" if i else "corePassive", a))
    return out

def form_label(name):
    m = re.search(r"\(([^()]+)\)\s*$", name)
    return m.group(1) + " form" if m else name

def summoner_slots(c):
    """Every ability of a Champion's Leader Ability and kit, as their sheet labels and colours it: (slot, colour, ability)."""
    colors = c.get("colors") or {}
    col = lambda f, k: (f.get("colors") or {}).get(k) or colors.get(k) or colors.get("accent") or "#9aa0ab"
    forms = c.get("forms") or []
    if c.get("leader"): yield "Leader", colors.get("leader") or colors.get("accent") or "#9aa0ab", c["leader"]
    for n, f in enumerate(forms):
        k, lo, tail = f.get("kit") or {}, f.get("loadout") or (forms[0].get("loadout") if forms else None) or {}, (" \u00b7 " + form_label(f["name"]) if n else "")
        sp, pa, ul = k.get("specials") or [], k.get("passives") or [], k.get("ultimatums") or []
        sp_on = lo.get("specials") or list(range(min(4, len(sp))))
        pa_on = lo.get("passives") or list(range(min(2, len(pa))))
        ul_on = [lo["ultimatum"]] if lo.get("ultimatum") is not None else ([0] if ul else [])
        if k.get("basic"): yield "Basic" + tail, col(f, "basic"), k["basic"]
        def group(items, on, label, active, reserve, numbered=True):
            for n_, i in enumerate(on): yield label + (" %d" % (n_ + 1) if numbered else "") + tail, col(f, active(n_ + 1)), items[i]
            for i, a in enumerate(items):
                if i not in on: yield label + " \u2014 Reserve" + tail, col(f, reserve), a
        yield from group(sp, sp_on, "Special", lambda n_: "special%d" % n_, "reserveSpecial")
        if k.get("corePassive"): yield "Core Passive" + tail, col(f, "corePassive"), k["corePassive"]
        yield from group(pa, pa_on, "Passive", lambda n_: "passive", "reservePassive")
        yield from group(ul, ul_on, "ULTIMATUM", lambda n_: "ultimatum", "reserveUltimatum", numbered=len(ul) > 1)

# ---------- the model ----------
def build(root):
    """Everything the sheets, data/summons.js and (part 2) summons.html say, worked out from the data. Returns (model, problems)."""
    root = Path(root).resolve()
    D, problems = read(root), []
    by_slug = {r["slug"]: r for r in D["roster"]}
    title, ucolor, emblem = {}, {}, {}
    for u in D["universes"]:
        for k, into in (("title", title), ("color", ucolor), ("emblem", emblem)):
            if u.get(k) and u["id"] not in into: into[u["id"]] = u[k]
    uni_link = {l["universe"]: l for l in D["links"] if l["category"] == "universe" and l["universe"]}
    links = {l["name"]: l for l in D["links"]}
    tag_cat = {}
    for n, t in D["tags"].items(): tag_cat[n] = t.get("category")
    for n, t in D["summonTags"].items():
        if n in tag_cat: problems.append('data/summon-tags.js: "%s" is in data/tags.js too; a tag lives in one file' % n)
        if t.get("category") not in dict(TAG_CATS): problems.append('data/summon-tags.js: "%s" has no category from the six' % n)
        if not t.get("def"): problems.append('data/summon-tags.js: "%s" has no definition' % n)
        tag_cat[n] = t.get("category")
    tag_def = {n: t.get("def", "") for n, t in list(D["tags"].items()) + list(D["summonTags"].items())}
    key = lambda v: [int(x) for x in re.findall(r"\d+", v)]

    # who summons what, in roster order
    owner, order = {}, []
    for r in D["roster"]:
        c = D["champions"].get(r["slug"])
        if not c: continue
        if not r["finished"]: problems.append("data/roster.js: %s lists summons but is not finished" % r["slug"])
        for sid in c["summons"]:
            if sid in owner: problems.append("%s is listed in `summons` by both %s and %s" % (sid, owner[sid], r["slug"])); continue
            owner[sid] = r["slug"]; order.append(sid)
            if sid not in D["summons"]: problems.append("data/champions/%s.js lists the summon %s, which has no data/summons/%s.js" % (r["slug"], sid, sid))
    for f in D["files"]:
        if f[:-3] not in D["summons"]: problems.append("data/summons/%s defines no SUMMON_DATA['%s'] (the key is the file's name)" % (f, f[:-3]))
    for sid in D["summons"]:
        if sid not in owner: problems.append("data/summons/%s.js: no Champion lists this summon in `summons`" % sid)
    order = [s for s in order if s in D["summons"]]

    out = []
    for sid in order:
        s, slug = D["summons"][sid], owner[sid]; r, c = by_slug[slug], D["champions"][slug]
        at = "data/summons/%s.js: " % sid
        bad = lambda msg: problems.append(at + msg)
        if s.get("slug") != sid: bad("slug should be '%s'" % sid)
        if sid in RESERVED: bad("the slug is an id summons.html uses itself; pick another")
        for k in ("name", "subtitle", "role", "duration", "art", "summary", "quote"):
            if not isinstance(s.get(k), str) or not s[k].strip(): bad("no %s" % k)
        if s.get("role") not in ROLES: bad('unknown role "%s"' % s.get("role"))
        if s.get("duration") not in DURATIONS: bad("duration is Persistent or Temporary")
        if str(s.get("summary", "")).rstrip().endswith("."): bad("summary ends with a full stop (the sheet adds it)")
        if not (isinstance(s.get("description"), list) and s["description"] and all(isinstance(p, str) and p.strip() for p in s["description"])): bad("description is a list of paragraphs")
        art = str(s.get("art") or "")
        if art and not (root / art).is_file(): bad("%s does not exist" % art)
        stats, vitals = s.get("stats") or {}, s.get("vitals") or {}
        for k in stats:
            if k not in dict(STATS): bad('unknown stat "%s"' % k)
        for k in vitals:
            if k not in dict(VITALS): bad('unknown vital "%s"' % k)
        for k, v in list(stats.items()) + list(vitals.items()):
            if k != "size" and (isinstance(v, bool) or not isinstance(v, (int, float))): bad("%s should be a plain number" % k)
        if not re.fullmatch(r"\d+x\d+", str(stats.get("size", ""))): bad("stats.size should read like '1x1'")
        have = [(k, lab, stats[k]) for k, lab in STATS if k in stats] + [(k, lab, vitals[k]) for k, lab in VITALS if k in vitals]
        lacks = [lab for k, lab in STATS if k not in stats] + [lab for k, lab in VITALS if k not in vitals]
        tags = s.get("tags") or []
        for t in tags:
            if t not in tag_cat: bad('the tag "%s" is in neither data/tags.js nor data/summon-tags.js' % t)
        if len(set(tags)) != len(tags): bad("a tag is listed twice")
        if bool(s.get("mount")) != ("Mount" in tags) and "Mount" in tag_cat: bad("`mount: true` and the Mount tag go together")
        kit = kit_slots(s.get("kit") or {})
        if not kit: bad("the kit has no abilities")
        for _, slot, _, a in kit:
            if not a.get("name") or not a.get("effects"): bad("%s needs a name and effects" % slot)
        # colours and release: the summoner's, unless this file sets its own
        colors = dict(c["colors"], **(s.get("colors") or {}))
        if not re.fullmatch(r"#[0-9a-fA-F]{6}", colors.get("accent") or ""): bad("no accent colour (the summoner's colors.accent)"); colors["accent"] = "#9aa0ab"
        rel = s.get("release") or c.get("release") or {}
        v = rel.get("version") or ""
        if not v: bad("no release (the summoner's `release`)")
        release = dict(text="Launch \u00b7 v1.0.0" if v == "v1.0.0" else ("Added in " if D["current"] and key(v) <= key(D["current"]) else "Coming in ") + v,
                       upcoming=v != "v1.0.0" and not (D["current"] and key(v) <= key(D["current"])), date=fmt_date(rel.get("date")), own=bool(s.get("release")))
        u = r.get("universe") or c.get("universe")
        ul = uni_link.get(u)
        if not ul: bad("no Universe link in data/links.js for the summoner's universe (%s)" % u)
        # in the summoner's kit: every ability with a line that names the summon
        name = str(s.get("name") or sid)
        from_kit = []
        for slot, colour, a in summoner_slots(c):
            hits = [e for e in a.get("effects") or [] if name in plain(e)]
            if hits: from_kit.append(dict(slot=slot, color=colour, name=a["name"], meta=[(lab, a[k]) for k, lab in META if a.get(k) not in (None, "")], lines=hits,
                                          summons=any(re.search(r"\bSummons\b", plain(e)) for e in hits)))
        if not any(a["summons"] for a in from_kit): bad('no ability of %s has a line that says it Summons "%s"' % (r["name"], name))
        for e in s.get("changelog") or []:
            if not e.get("version") or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", e.get("date") or ""): bad("a changelog entry needs a version and a date like 2027-04-28")
            if any(x.get("type") == "release" for x in e.get("changes") or []): bad("the release is not a changelog entry: it is the badge")
        cred = D["credits"].get(art) or dict(html='<span class="cr-none cs-uncredited">Artist uncredited</span>', known=False)
        out.append(dict(
            id=sid, href="summons/%s.html" % sid, name=name, subtitle=s.get("subtitle", ""), role=s.get("role", ""), duration=s.get("duration", ""), mount=bool(s.get("mount")),
            art=art, credit=cred["html"], credited=cred["known"], summary=s.get("summary", ""), description=s.get("description") or [], quote=s.get("quote", ""),
            size=str(stats.get("size", "")), stats=[(lab, fmt_stat(k, v)) for k, lab, v in have], lacks=lacks, copies=bool(s.get("copiesStats")),
            tags=[(cat, col, [(t, tag_def.get(t, "")) for t in tags if tag_cat.get(t) == cat]) for cat, col in TAG_CATS if any(tag_cat.get(t) == cat for t in tags)], tag_names=tags,
            kit=[dict(group=g, slot=slot, color=colors.get(ck) or colors["accent"], name=a.get("name", ""), meta=[(lab, a[k]) for k, lab in META if a.get(k) not in (None, "")], lines=a.get("effects") or [])
                 for g, slot, ck, a in kit],
            accent=colors["accent"], release=release, changelog=s.get("changelog") or [],
            by=dict(slug=slug, name=r["name"], real=r.get("realName") or "", role=r["role"], portrait=r.get("portrait") or "", universe=u, universe_title=title.get(u) or u,
                    universe_color=ucolor.get(u) or "#8b919c", emblem=emblem.get(u) or "", own_backdrop=slug in D["backdrops"],
                    # the ability that calls it: the first on the summoner's sheet with a line that says it Summons this
                    ability=next(("%s \u00b7 %s" % (a["slot"], a["name"]) for a in from_kit if a["summons"]), "")),
            link=dict(name=ul["name"], href=ul["href"]) if ul else None, from_kit=from_kit))
    for i, m in enumerate(out):
        m["pos"], m["of"], m["prev"], m["next"] = i + 1, len(out), out[i - 1]["id"], out[(i + 1) % len(out)]["id"]
    if not D["statuses"]: problems.append("data/statuses.js defines no statuses")
    M = dict(summons=out, links=links, statuses=D["statuses"], old_index=D["index"], tag_order=list(D["summonTags"]) + list(D["tags"]), tag_cat=tag_cat)
    M["filter"] = filter_model(M)
    return M, problems

def filter_model(M):
    """The index's filter: only what a summon has, each with the number of summons it leaves when pressed alone."""
    S = M["summons"]
    n = lambda f: sum(1 for m in S if f(m))
    unis = []
    for m in S:
        if m["by"]["universe"] not in [u[0] for u in unis]: unis.append((m["by"]["universe"], m["by"]["universe_title"], m["by"]["universe_color"]))
    return dict(
        roles=[(r, c, n(lambda m: m["role"] == r)) for r, c in ROLE_PILLS if n(lambda m: m["role"] == r)],
        universes=[(u, t, c, n(lambda m: m["by"]["universe"] == u)) for u, t, c in unis],       # in order of first appearance
        durations=[(d, n(lambda m: m["duration"] == d)) for d in DURATIONS if n(lambda m: m["duration"] == d)],
        # inside a category: the tags only a summon carries first (data/summon-tags.js), then the Champions' in the order of data/tags.js
        cats=[(cat, col, [(t, n(lambda m: t in m["tag_names"])) for t in M["tag_order"] if M["tag_cat"].get(t) == cat and n(lambda m: t in m["tag_names"])]) for cat, col in TAG_CATS])

# ---------- data/summons.js ----------
def index_js(M):
    head = """/* =====================================================================
   SUMMONS — icon, page and one-line description for every summon
   Written by tools/site/sync_summons.py from data/summons/<slug>.js and the
   Champions' `summons` lists, in roster order. Never edited by hand:
   change the summon's data file and run the script.
   'source' is the summoner; 'desc' is role · SIZE · the file's summary.
   Read by js/champion-sheet.js (the Summons panel, links and tooltips from
   quoted names), tools/site/sync_home.py (the count) and check_roster.js.
   ===================================================================== */
window.SUMMONS = {
"""
    rows = ["  %s: { name: %s, img: %s, href: %s, source: %s, desc: %s }" % (js_str(m["id"]), js_str(m["name"]), js_str(m["art"]), js_str(m["href"]), js_str(m["by"]["name"]),
            js_str("%s \u00b7 %s \u00b7 %s" % (m["role"], m["size"], m["summary"]))) for m in M["summons"]]
    return head + ",\n".join(rows) + "\n};\n"

# ---------- a sheet ----------
QUOTED = r'"((?:(?!")[^<>]){1,80}?)"'          # a name in quotes, in a line that is already escaped

def status_term(name, shown, tier):
    """A status's name as the term a Champion sheet draws (js/champion-sheet.js, quoted(): the same element, so js/term-tips.js
    opens its box). THE ONE PLACE the term is written: effect() and prose() here, tools/site/sync_items.py through them, and
    tools/roster/sync_link_pages.py all call this. name: the status as data/statuses.js has it; shown: the same, escaped as
    the line is; tier: its tier there. Only the name and the tier's colour go into the page."""
    return '<span class="cs-term cs-term--status" tabindex="0" data-term="status" data-name="%s" style="--tc:%s">%s</span>' % (
        A(name).replace("&#x27;", "&#39;"), TIER_COLORS.get(tier, "#9aa0ab"), shown)

def effect(text, M):
    """One effect line: the data's words, bold and italic; a status's name in quotes as a term (status_term), and a link's name
    as a link to its page. A name that is both is a status, as on a Champion sheet."""
    def quoted(m):
        n = html.unescape(m.group(1))
        if n in M["statuses"]: return '"%s"' % status_term(n, m.group(1), M["statuses"][n])
        l = M["links"].get(n)
        if not l: return m.group(0)
        return '"<a class="cs-term cs-term--link" href="../%s" style="--c:%s">%s</a>"' % (A(l["href"]), LINK_COLORS.get(l["category"], "#9aa0ab"), m.group(1))
    return re.sub(QUOTED, quoted, md(text))

def prose(text, M):
    """A sheet's summary (an item's one-line rule) or a paragraph of its description: the data's words, bold and italic, and a
    status's name in quotes as a term, as on an effect line (2026-12-25). Nothing else in quotes changes: a link's name stays
    plain words here. Not used on summons.html or items.html, whose cards and spotlights have no terms."""
    def quoted(m):
        n = html.unescape(m.group(1))
        return '"%s"' % status_term(n, m.group(1), M["statuses"][n]) if n in M["statuses"] else m.group(0)
    return re.sub(QUOTED, quoted, md(text))

def card(a, M, full):
    meta = '<div class="cs-ab-meta">%s</div>' % " \u00b7 ".join("%s: %s" % (lab, E(v)) for lab, v in a["meta"]) if a["meta"] else ""
    return ('<article class="cs-ab%s" style="--acc:%s"><header class="cs-ab-head"><h4 class="cs-ab-name">%s</h4><span class="cs-ab-slot">%s</span></header>%s'
            '<ul class="cs-ab-effects">\n%s\n</ul></article>') % (" is-full" if full else "", a["color"], E(a["name"]), E(a["slot"]), meta, "\n".join("<li>%s</li>" % effect(l, M) for l in a["lines"]))

def divider(t): return '<h3 class="cs-divider"><span>%s</span></h3>' % E(t)

def sheet(m, M, nav):
    by_id = {x["id"]: x for x in M["summons"]}
    up, by = "../", m["by"]
    def pn(x, d):
        lbl = "Previous" if d == "prev" else "Next"
        return ('<a class="cs-pn-btn is-%s" rel="%s" href="%s" aria-label="%s summon: %s"><span class="cs-pn-arrow" aria-hidden="true">%s</span><img class="cs-pn-face" src="%s%s" alt="" loading="lazy">'
                '<span class="cs-pn-text"><span class="cs-pn-k">%s</span><span class="cs-pn-name">%s</span></span></a>') % (d, d, A(up + x["href"]), lbl, A(x["name"]), "\u2190" if d == "prev" else "\u2192", up, A(x["art"]), lbl, E(x["name"]))
    L = ['<!DOCTYPE html>', '<html lang="en">', '<head>', '<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
         '<title>%s \u2014 Champions Ultimate Edition</title>' % E(m["name"]),
         '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', '<link href="%s" rel="stylesheet">' % FONTS]
    L += ['<link rel="stylesheet" href="%s%s">' % (up, c) for c in STYLES]
    L += ['</head>', '<body class="entity-sheet summon-sheet" data-page="summon" data-universe="%s" data-champion="%s" data-summon="%s" style="--accent:%s">' % (A(by["universe"]), A(by["slug"]), A(m["id"]), m["accent"]),
          '<!-- Written by tools/site/sync_summons.py from data/summons/%s.js. Edit the data file, not this page. -->' % m["id"],
          sync_site_bar.bar(nav, "summons", m["href"]),
          '<div class="cs-root"><div class="cs-page">',
          '<nav class="cs-top" aria-label="Summon navigation">',
          '<ol class="cs-crumbs"><li><a href="%sindex.html">Home</a></li><li><a href="%ssummons.html">Summons</a></li><li><span aria-current="page">%s</span></li></ol>' % (up, up, E(m["name"])),
          '<div class="cs-pn">%s<span class="cs-pn-count">%d / %d</span>%s</div>' % (pn(by_id[m["prev"]], "prev"), m["pos"], m["of"], pn(by_id[m["next"]], "next")),
          '</nav>', '<div class="cs-grid">', '<aside class="cs-left">',
          '<div class="cs-portrait-wrap"><div class="cs-portrait character-image no-anim"><img src="%s%s" alt="%s" class="is-on"></div>' % (up, A(m["art"]), A(m["name"])),
          '<div class="cs-credit cs-portrait-credit">%s</div></div>' % m["credit"],
          '<section class="cs-panel ss-by"><h2 class="cs-panel-title">Summoned by</h2>',
          '<a class="cs-ent" href="%schampions/%s.html"><span class="cs-ent-icon"><img src="%s%s" alt=""></span><span class="cs-ent-text"><span class="cs-ent-name">%s</span>'
          '<span class="cs-ent-desc">%s \u00b7 %s</span></span><span class="cs-ent-go" aria-hidden="true">\u2192</span></a></section>' % (up, A(by["slug"]), up, A(by["portrait"]), E(by["name"]), E(by["role"]), E(by["universe_title"])),
          '<section class="cs-panel cs-stats"><h2 class="cs-panel-title">Stats</h2>',
          '<dl class="cs-stat-grid">%s</dl>' % "".join('<div class="cs-stat"><dt>%s</dt><dd>%s</dd></div>' % (lab, v) for lab, v in m["stats"])]
    if m["copies"]: L.append('<p class="ss-quiet">%s</p>' % COPIED)
    elif m["lacks"]: L.append('<p class="ss-quiet">Has no %s.</p>' % (", ".join(m["lacks"][:-1]) + " or " + m["lacks"][-1] if len(m["lacks"]) > 1 else m["lacks"][0]))
    L.append('</section>')
    if m["link"]:
        L.append('<section class="cs-panel"><h2 class="cs-panel-title">Links</h2><div class="cs-pills"><a class="cs-pill" style="--c:%s" href="%s%s">%s</a></div></section>'
                 % (LINK_COLORS["universe"], up, A(m["link"]["href"]), E(m["link"]["name"])))
    if m["tags"]:
        L.append('<section class="cs-panel"><h2 class="cs-panel-title">Tags</h2>')
        for cat, col, tags in m["tags"]:
            L.append('<div class="cs-tag-group" style="--c:%s"><div class="cs-tag-cat">%s</div><div class="cs-pills">%s</div></div>'
                     % (col, cat, "".join('<span class="cs-pill"%s>%s</span>' % (' title="%s"' % A(d) if d else "", E(t)) for t, d in tags)))
        L.append('</section>')
    L += ['</aside>', '<main class="cs-right" id="main" tabindex="-1">', '<section class="cs-panel cs-identity">',
          '<h1 class="name cs-name">%s</h1>' % E(m["name"]), '<p class="cs-real">%s</p>' % E(m["subtitle"])]
    badges = '<span class="cs-badge cs-role">%s</span><span class="cs-badge ss-duration">%s</span>' % (E(m["role"]), E(m["duration"]))
    if m["mount"]: badges += '<a class="cs-badge ss-mount" href="%s%s">%s <span aria-hidden="true">\u2192</span></a>' % (up, MOUNT_HREF, MOUNT)
    badges += '<span class="cs-badge cs-release%s"%s>%s</span>' % (" is-upcoming" if m["release"]["upcoming"] else "", ' title="%s"' % A(m["release"]["date"]) if m["release"]["date"] else "", E(m["release"]["text"]))
    L += ['<div class="cs-badges">%s</div>' % badges, '<p class="cs-tagline">%s.</p>' % prose(m["summary"], M), '<blockquote class="cs-quote">\u201c%s\u201d</blockquote>' % md(m["quote"]),
          '<details class="ss-more"><summary class="cs-btn">Read full description</summary>', *['<p>%s</p>' % prose(p, M) for p in m["description"]], '</details>', '</section>',
          '<div class="cs-kit"><h2 class="cs-kit-title">Combat Kit <span class="ss-kitnote">%s</span></h2>' % E(KIT_NOTE)]
    for g in ("basic", "specials", "passives"):
        cards = [a for a in m["kit"] if a["group"] == g]
        if cards: L += [divider(GROUPS[g]), '<div class="cs-cards">', *[card(a, M, len(cards) == 1) for a in cards], '</div>']
    if m["from_kit"]:
        L += [divider("In %s\u2019s kit" % by["name"]), '<div class="cs-cards">', *[card(a, M, len(m["from_kit"]) == 1) for a in m["from_kit"]], '</div>']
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

# ---------- summons.html ----------
CHEV = '<span class="fold-chev" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><path d="M4 6l4 4 4-4"/></svg></span>'
count_words = lambda n: "%d summon%s" % (n, "" if n == 1 else "s")
letter = lambda title: re.sub(r"(?i)^the\s+", "", title)[:1].upper()

def page(M, nav):
    """summons.html, whole: the Champions page's frame, one card and one spotlight panel per summon."""
    S, F = M["summons"], M["filter"]
    def pill(k, v, label, n, color):
        return ('<button class="filter-pill" type="button" data-k="%s" data-v="%s" aria-pressed="false" aria-label="%s, %s" style="--tc:%s"><span class="pill-label">%s</span>'
                '<span class="pill-n" aria-hidden="true">%d</span></button>') % (k, A(v), A(label), count_words(n), color, E(label), n)
    def sec(key, label, body, color="", match="any", attr=""):
        # data-match and data-attr tell js/entity-index.js how the group filters and which card attribute holds its values
        return ('<div class="filter-sec is-open" data-sec="%s" data-match="%s"%s%s><button class="fold-head" type="button" aria-expanded="true">%s<span class="fold-label">%s</span><span class="fold-active"></span></button>\n'
                '<div class="filter-sec-body">%s</div></div>') % (key, match, ' data-attr="%s"' % attr if attr else "", ' style="--tc:%s"' % color if color else "", CHEV, label, body)
    pills = lambda items, shut=False: '<div class="filter-pills"%s>%s</div>' % (" hidden" if shut else "", "".join(items))
    have = [c for c in F["cats"] if c[2]]
    # the first category is open and the rest are folded, so the rail fits a laptop's screen; the find box opens them all
    cats = "\n".join('<div class="filter-cat" data-cat="%s" style="--tc:%s"><button class="fold-head" type="button" aria-expanded="%s" aria-label="%s, %d tag%s">%s<span class="fold-label">%s</span>'
                     '<span class="fold-count" aria-hidden="true">%d</span><span class="fold-active"></span></button>%s</div>'
                     % (cat, col, "false" if i else "true", cat, len(tags), "" if len(tags) == 1 else "s", CHEV, cat, len(tags), pills((pill("tag", t, t, n, col) for t, n in tags), bool(i)))
                     for i, (cat, col, tags) in enumerate(have))
    rail = [sec("role", "Roles", pills(pill("role", r, r, n, c) for r, c, n in F["roles"])),
            sec("uni", "Universes", pills(pill("uni", u, t, n, c) for u, t, c, n in F["universes"])),
            sec("dur", "Duration", pills(pill("dur", d, d, n, SECTION) for d, n in F["durations"])),
            sec("tag", "Mechanic tags", cats, "#fbbf24", match="all", attr="tags")]

    def mark(by, cls, tag="span"):
        if by["emblem"]: return '<img loading="lazy" decoding="async" alt="" src="%s">' % A(by["emblem"])
        return '<%s class="%s" aria-hidden="true">%s</%s>' % (tag, cls, E(letter(by["universe_title"])), tag) if cls else E(letter(by["universe_title"]))
    def card(m):
        by = m["by"]
        uni = ('<span class="card-uni" aria-hidden="true" title="%s" style="--uc:%s">%s</span>' % (A(by["universe_title"]), by["universe_color"], mark(by, "")) if by["emblem"]
               else '<span class="card-uni is-letter" aria-hidden="true" title="%s" style="--uc:%s">%s</span>' % (A(by["universe_title"]), by["universe_color"], E(letter(by["universe_title"]))))
        return ('<div class="card-cell" style="--accent:%s" data-id="%s" data-name="%s" data-by="%s" data-champion="%s" data-role="%s" data-dur="%s" data-uni="%s" data-tags="%s">'
                '<a class="champion-card" href="%s" data-role="%s" aria-label="%s, %s, summoned by %s" style="--accent:%s"><div class="champion-image"><img alt="" src="%s"></div>'
                '<div class="champion-overlay"></div>%s<div class="role-badge" data-role="%s">%s</div>'
                '<div class="champion-name"><span class="nm-main">%s</span><span class="nm-sub">%s</span></div><div class="accent-bar"></div></a></div>'
                ) % (m["accent"], A(m["id"]), A(m["name"]), A(by["name"]), A(by["slug"]) if by["own_backdrop"] else "", A(m["role"]), A(m["duration"]), A(by["universe"]), A("|".join(m["tag_names"])),
                     A(m["href"]), A(m["role"]), A(m["name"]), A(m["role"]), A(by["name"]), m["accent"], A(m["art"]), uni, A(m["role"]), E(m["role"]), E(m["name"]), E(by["name"]))
    def panel(m, first):
        by = m["by"]
        uni = '<span class="sp-badge sp-uni" style="--uc:%s">%s%s</span>' % (by["universe_color"], mark(by, "sp-uni-l").replace(' loading="lazy"', ""), E(by["universe_title"]))
        badges = '<span class="sp-badge sp-role" data-role="%s">%s</span>%s<span class="sp-badge si-dur">%s</span>' % (A(m["role"]), E(m["role"]), uni, E(m["duration"]))
        if m["mount"]: badges += '<span class="sp-badge si-mount">Mount</span>'
        tags = "".join('<span class="sp-link" style="--tc:%s" title="%s">%s</span>' % (col, A(d), E(t)) for _, col, ts in m["tags"] for t, d in ts)
        L = ['<i class="sp-at" id="%s" hidden></i>' % A(m["id"]),
             '<article class="sp-panel%s" data-id="%s" style="--ac:%s">' % (" is-first" if first else "", A(m["id"]), m["accent"]),
             '<div class="sp-art"><img src="%s" alt="%s"%s><p class="sp-credit">%s</p></div>' % (A(m["art"]), A(m["name"]), "" if first else ' loading="lazy"', m["credit"].replace("cs-uncredited", "sp-uncredited")),
             '<button type="button" class="sp-close" aria-label="Close the spotlight">\u00d7</button>', '<p class="sp-hint">%s</p>' % HINT, '<div class="sp-body">',
             '<h2 class="sp-name" tabindex="-1"><span class="nm-main">%s</span></h2>' % E(m["name"]), '<p class="sp-real">%s</p>' % E(m["subtitle"]), '<div class="sp-badges">%s</div>' % badges,
             '<div class="sp-actions"><a class="sp-open" href="%s">Open sheet <span aria-hidden="true">\u2192</span></a></div>' % A(m["href"]),
             '<p class="sp-tagline">%s.</p>' % md(m["summary"]),
             '<div class="sp-sec"><h3 class="sp-h">Summoned by</h3><a class="si-by" href="champions/%s.html"><img src="%s" alt="" loading="lazy"><span class="si-by-t"><b>%s</b><i>%s</i></span>'
             '<span class="si-by-go" aria-hidden="true">\u2192</span></a></div>' % (A(by["slug"]), A(by["portrait"]), E(by["name"]), E(by["ability"])),
             '<div class="sp-sec"><h3 class="sp-h">Stats</h3><dl class="si-stats">%s</dl></div>' % "".join('<div><dt>%s</dt><dd>%s</dd></div>' % (lab, v) for lab, v in m["stats"])]
        if tags: L.append('<div class="sp-sec"><h3 class="sp-h">Tags</h3><div class="sp-links">%s</div></div>' % tags)
        return "\n".join(L + ['</div>', '</article>'])

    L = ['<!DOCTYPE html>', '<html lang="en">', '<head>', '<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
         '<title>Summons \u2014 Champions Ultimate Edition</title>',
         '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', '<link href="%s" rel="stylesheet">' % FONTS]
    L += ['<link rel="stylesheet" href="%s">' % c for c in PAGE_STYLES]
    L += ['</head>', '<body class="entity-index summons-index">',
          '<!-- Written by tools/site/sync_summons.py from data/summons/*.js and the Champions\u2019 `summons` lists, in roster order. Edit the data, not this page. -->',
          sync_site_bar.bar(nav, "summons", PAGE),
          '<header class="page-header"><div class="header-inner">',
          '<nav class="crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span class="crumb-sep" aria-hidden="true">/</span><span aria-current="page">Summons</span></nav>',
          '<div class="title-row"><h1 class="page-title">Summons</h1><p class="page-subtitle">%s</p></div>' % E(SUBTITLE), '</div></header>',
          '<div class="toolbar" id="toolbar"><div class="toolbar-inner">',
          '<div class="search-wrap"><svg class="search-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5"/></svg>'
          '<input type="search" id="search" class="search-input" placeholder="Search by name or summoner\u2026" autocomplete="off" aria-label="Search summons by name or summoner"></div>',
          '<button type="button" class="toolbar-btn filters-btn" id="filter-toggle" aria-expanded="false" aria-controls="filter-panel">Filters<span class="count-pill" id="filter-count" hidden></span></button>',
          '<span class="toolbar-spacer"></span>',
          '<div class="count-badge"><span class="num" id="count">%d</span> / <span id="total">%d</span><span class="lg"> summons</span></div>' % (len(S), len(S)),
          '</div></div>',
          '<div class="roster-layout" id="roster-layout" data-entity="summons" data-noun="summon" data-nouns="summons">',
          '<aside class="filter-rail" id="filter-panel" aria-labelledby="filters-title">',
          '<div class="rail-head"><h2 class="rail-title" id="filters-title">Filters</h2><button type="button" class="rail-clear" id="clear-filters">Clear all</button>'
          '<button type="button" class="sheet-close" id="filter-close" aria-label="Close filters">\u00d7</button></div>',
          '<input type="search" class="filter-find" id="filter-find" placeholder="Find a filter\u2026" autocomplete="off" aria-label="Find a role, universe, duration or tag">',
          '<p class="filter-find-none" id="filter-find-none" hidden>No roles, universes, durations or tags match.</p>',
          '<div class="filter-groups">', *rail, '</div>', '</aside>',
          '<main class="roster-main" id="main" tabindex="-1">', '<h2 class="sr-only">All summons, in roster order</h2>',
          '<noscript><p class="noscript-note">%s</p></noscript>' % E(NOJS),
          '<div class="active-chips" id="active-chips"></div>',
          '<div class="roster-body"><div class="flat-grid card-grid" id="flat-grid" data-search="name by">', *[card(m) for m in S], '</div></div>',
          '<div class="no-results" id="no-results" hidden><strong>No summons match</strong>Try removing a filter or clearing the search.'
          '<button type="button" class="no-results-clear" id="clear-everything">Clear search and filters</button></div>',
          '</main>',
          '<aside class="spotlight-col is-sheet" id="spotlight" aria-label="Summon spotlight" style="--ac:%s">' % (S[0]["accent"] if S else SECTION),
          *[panel(m, i == 0) for i, m in enumerate(S)], '</aside>', '</div>',
          '<div class="scrim" id="scrim" hidden></div>', '<div class="sr-only" id="summons-status" role="status"></div>',
          *['<script src="%s"></script>' % s for s in PAGE_SCRIPTS], '</body>', '</html>']
    return "\n".join(L) + "\n"

def whole(root, rel, problems):
    """A page that is there must be complete before it is replaced."""
    p = root / rel
    if not p.is_file(): return None
    raw = p.read_bytes(); t = raw.decode("utf-8", "replace")
    if rel.endswith(".html") and (t.count("</html>") != 1 or not t.rstrip().endswith("</html>")):
        problems.append(rel + ": doesn't end with one </html>: cut short, or badly merged. Restore it from git first.")
    return raw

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
            if x not in [m["id"] for m in M["summons"]]: problems.append("--only: no summon '%s'" % x)
    for rel in sorted(set(STYLES + SCRIPTS + PAGE_STYLES + PAGE_SCRIPTS)):
        if not (root / rel).is_file(): problems.append(rel + " doesn't exist")
    print("sync_summons \u00b7 %s\n%d summons of %d Champions \u00b7 %d abilities, %d effect lines" % (root, len(M["summons"]), len({m["by"]["slug"] for m in M["summons"]}),
          sum(len(m["kit"]) for m in M["summons"]), sum(len(a["lines"]) for m in M["summons"] for a in m["kit"])))
    targets = []
    if not problems:
        if not only: targets.append((INDEX, index_js(M)))
        targets += [(m["href"], sheet(m, M, nav)) for m in M["summons"] if not only or m["id"] in only]
        if not only: targets.append((PAGE, page(M, nav)))
    changes = []
    for rel, text in targets:
        if "\r" in text or (rel.endswith(".html") and text.count("</html>") != 1): problems.append(rel + ": would not be written whole")
        raw, new = whole(root, rel, problems), text.encode("utf-8")
        if raw != new: changes.append((rel, raw, new))
    uncredited = [m["art"] for m in M["summons"] if not m["credited"]]
    if uncredited: print("Art with no entry in data/image-credits.js (shown as \"Artist uncredited\"): " + ", ".join(uncredited))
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
