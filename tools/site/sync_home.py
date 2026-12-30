#!/usr/bin/env python3
"""
sync_home.py - writes the home page (index.html) from the data (2026-12-22)
Plan: Project doc claude/home-page-plan.md.

  python3 tools/site/sync_home.py            report only; writes nothing
  python3 tools/site/sync_home.py --apply    write index.html
  --root SITE                                work on another copy of the site

The page is written whole here, in LF; nothing on it is written by hand. To change it, change the data:
  the featured Champion, the Archive pages     data/home.js (the picks are Tyler's; nothing rotates)
  the menu: sections, their order and group    data/site-nav.js
  name, real name, role, universe, portrait    data/roster.js
  accent, tagline, release, a transformation   data/champions/<slug>.js
  the stage's backdrop and where it is held    lore/data/ambience.js (champions)
  universe titles, colours and emblems         lore/data/archive-index.js, lore/data/ambience.js
  Archive tiles; stories and Memories counted  lore/data/archive-index.js
  counts                                       data/roster.js, enemy-roster.js, battlefield-roster.js, links.js, items.js,
                                               summons.js, statuses.js; artifacts are counted from their page until they have data files
  every credit                                 data/image-credits.js (an image with none shows "Artist uncredited")
The pitch, the tagline and "Still to come" are the fixed words below. The site bar comes from data/site-nav.js through
sync_site_bar.py; the styles are css/site.css with css/home.css.

If a pick is not finished, not built or has no backdrop, a file it needs is missing or cut short, or a section has no
group, it lists the problems and writes nothing.
Exit code: 0 in step (or written), 1 changes waiting (report only), 2 problems.
Needs Node, to read the data files.
"""
import html, json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE)]
import sync_site_bar

PAGE = "index.html"
FONTS = "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600;1,700&amp;display=swap"
CARD = "#0d0e11"                 # the stage card's surface (--bg): what the Champion's colour is read against
MAX_ARCHIVE = 5
GROUPS = [("game", "The Game"), ("story", "The Story")]

# ---- the fixed words ----
TITLE = "Champions Ultimate Edition"
CHIP, NOTE = "Pre-release", "A fan-made design project"
TAGLINE = "A crossover RPG that doesn\u2019t exist, documented as if it had launched."
NAMED = [("marvel", "Marvel"), ("dc", "DC"), ("dragon-ball", "Dragon Ball")]          # the universes the pitch names; the rest are counted
LEAD = ("Champions from %s and %d more universes share one battle system. "
        "This site is its design document: every kit, rule and story, written out in full. There is no game to download.")
SOON = "Still to come: Missions, Tier Lists, Game Modes and an Updates page."
FOOT = ("<b>Champions Ultimate Edition</b> is a fan-made design project. Every character belongs to its owner; "
        "every piece of art is credited to its artist or source.")

READ = r"""
const fs = require('fs'), path = require('path'), vm = require('vm'), root = process.argv[1];
const ctx = { console }; ctx.window = ctx;
ctx.document = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
vm.createContext(ctx);
const load = (rel) => vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel });
['data/site-nav.js', 'data/home.js', 'data/roster.js', 'data/links.js', 'data/items.js', 'data/summons.js', 'data/statuses.js',
 'lore/data/ambience.js', 'lore/data/archive-index.js', 'data/image-credits.js'].forEach(load);
if (fs.existsSync(path.join(root, 'data/enemy-roster.js'))) load('data/enemy-roster.js');
if (fs.existsSync(path.join(root, 'data/battlefield-roster.js'))) load('data/battlefield-roster.js');
const home = ctx.HOME || {}, slug = String(home.champion || ''), file = 'data/champions/' + slug + '.js';
let champ = null;
if (/^[a-z0-9()\-,]+$/.test(slug) && fs.existsSync(path.join(root, file))) {
  load(file); const c = (ctx.CHAMPIONS || {})[slug];
  if (c) champ = { release: c.release || null, tagline: (c.bio || {}).tagline || '', accent: (c.colors || {}).accent || '', portrait: c.portrait || '',
    forms: (c.forms || []).map((f) => ({ id: f.id, name: f.name, kind: f.kind, tagline: f.tagline || '', portrait: f.portrait || '', accent: (f.colors || {}).accent || '' })) };
}
const amb = ctx.ARCHIVE_AMBIENCE || {}, idx = ctx.ARCHIVE_INDEX || {};
const out = {
  nav: ctx.SITE_NAV || [], home, champ,
  roster: (ctx.ROSTER || []).map((r) => ({ slug: r.slug, name: r.name, realName: r.realName, role: r.role, universe: r.universe, portrait: r.portrait, finished: !!r.finished })),
  enemies: Array.isArray(ctx.ENEMY_ROSTER) ? ctx.ENEMY_ROSTER.map((r) => !!(r && r.finished === true)) : null,      // one entry per line: finished or planned
  battlefields: Array.isArray(ctx.BATTLEFIELD_ROSTER) ? ctx.BATTLEFIELD_ROSTER.map((r) => !!(r && r.finished === true)) : null,      // the same, for data/battlefield-roster.js
  counts: { links: Object.keys(ctx.LINKS || {}).length, items: Object.keys(ctx.ITEMS || {}).length, summons: Object.keys(ctx.SUMMONS || {}).length, statuses: Object.keys(ctx.STATUSES || {}).length },
  universes: (amb.universes || []).map((u) => ({ id: u.id, title: u.title, color: u.color, emblem: u.emblem, backdrop: u.backdrop })),
  stage: (amb.champions || {})[slug] || null,
  current: idx.current || null,
  worlds: (idx.universes || []).map((u) => ({ id: u.id, title: u.title, color: u.color })),
  pages: (idx.pages || []).map((p) => ({ id: p.id, title: p.title, type: p.type, status: p.status, path: p.path, universe: p.universe, half: p.half, icon: p.icon, color: p.color })),
  credits: {}
};
const seen = (s) => { if (typeof s === 'string' && /^images\/.+\.(webp|jpe?g|png|gif)$/i.test(s)) out.credits[s] = ctx.IMAGE_CREDIT.get(s) ? ctx.IMAGE_CREDIT.html(s) : ''; };
const walk = (x) => { if (x && typeof x === 'object') Object.values(x).forEach(walk); else seen(x); };
walk([out.champ, out.roster.filter((r) => r.slug === slug), out.universes, out.stage, out.pages]);
process.stdout.write(JSON.stringify(out));
"""

E = lambda s: html.escape(str(s), quote=False)
A = lambda s: html.escape(str(s), quote=True)


def read(root):
    run = subprocess.run(["node", "-e", READ, str(root)], capture_output=True)
    if run.returncode: sys.exit("Could not read the data files:\n" + run.stderr.decode("utf-8", "replace"))
    return json.loads(run.stdout.decode("utf-8"))

def plural(n, one, many): return "<b>%d</b> %s" % (n, one if n == 1 else many)

def luminance(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def contrast(a, b):
    x, y = luminance(a), luminance(b)
    return (max(x, y) + 0.05) / (min(x, y) + 0.05)

def ink(accent):
    """The Champion's colour as text on the card: itself when it reads at 4.5:1, otherwise mixed with white, a hundredth at a time, until it does."""
    t = 0
    while True:
        c = "#" + "".join("%02x" % round(int(accent[i:i + 2], 16) + (255 - int(accent[i:i + 2], 16)) * t / 100) for i in (1, 3, 5))
        if contrast(c, CARD) >= 4.5 or t >= 100: return c
        t += 1

def credit_text(markup):
    """data/image-credits.js writes a credit as HTML; here it is shown as words."""
    return html.unescape(re.sub(r"<[^>]*>", "", markup)).strip() if markup else "Artist uncredited"

def whole(root, rel, problems):
    p = root / rel
    if not p.is_file(): problems.append(rel + " doesn't exist"); return ""
    t = p.read_text(encoding="utf-8")
    if t.count("</html>") != 1 or not t.rstrip().endswith("</html>"): problems.append(rel + ": doesn't end with one </html> (cut short?)"); return ""
    return t


def model(root):
    """Everything the page shows, worked out from the data: (model, problems, notes)."""
    D, problems, notes = read(root), [], []
    H, nav, roster = D["home"], D["nav"], D["roster"]
    exists = lambda rel: bool(rel) and (root / rel).is_file()
    credit = lambda rel: credit_text(D["credits"].get(rel, ""))
    def shown(rel, what):                          # an image the page shows: it must exist; without a credit it says so
        if not exists(rel): problems.append("%s: %s doesn't exist" % (what, rel or "no image"))
        elif not D["credits"].get(rel): notes.append("%s has no credit in data/image-credits.js: the page says \"Artist uncredited\" (%s)" % (what, rel))
        return rel

    # ---- the menu ----
    known = [g for g, _ in GROUPS]
    for n in nav:
        if n.get("group") not in known: problems.append("data/site-nav.js: %s has no group (%s)" % (n["id"], " or ".join(known)))
        if not exists(n["href"]): problems.append("data/site-nav.js: %s doesn't exist" % n["href"])
    finished = [r for r in roster if r["finished"]]
    universes = list(dict.fromkeys(r["universe"] for r in finished))
    for uid, name in NAMED:
        if uid not in universes: problems.append("The pitch names %s, but no finished Champion is from there" % name)
    stories = [p for p in D["pages"] if p["type"] == "story" and p["status"] == "built"]
    memories = [p for p in D["pages"] if p["type"] == "memory" and p["status"] in ("built", "legacy")]
    enemies = D["enemies"]                       # the lines of data/enemy-roster.js, as the Champions are the lines of data/roster.js; enemies.html is not read
    if enemies is None: problems.append("data/enemy-roster.js is missing or defines no ENEMY_ROSTER"); enemies = []
    fields = D["battlefields"]                   # the lines of data/battlefield-roster.js (since part 4 of the battlefields rework); battlefields.html is not read
    if fields is None: problems.append("data/battlefield-roster.js is missing or defines no BATTLEFIELD_ROSTER"); fields = []
    artifacts = len(re.findall(r'class="artifact artifact--', whole(root, "artifacts.html", problems)))
    c = D["counts"]
    count = {
        "champions": "<b>%d</b> of %d finished" % (len(finished), len(roster)),
        "links": plural(c["links"], "link", "links"),
        "items": plural(c["items"], "item", "items"),
        "summons": plural(c["summons"], "summon", "summons"),
        "enemies": "<b>%d</b> of %d finished" % (sum(enemies), len(enemies)),
        "battlefields": "<b>%d</b> of %d finished" % (sum(fields), len(fields)),
        "artifacts": plural(artifacts, "artifact", "artifacts"),
        "catechism": plural(c["statuses"], "status effect", "status effects"),
        # the Memories are left out between 821 and 1500px, where the rail is narrower
        "archive": plural(len(stories), "story", "stories") + '<span class="x"> \u00b7 ' + plural(len(memories), "Memory", "Memories") + "</span>",
    }
    for n in nav:
        if n["id"] not in count: notes.append("data/site-nav.js: %s has no count here (COUNT in sync_home.py) or colour (css/home.css) yet" % n["id"])
    menu = [(title, [dict(n, count=count.get(n["id"], ""), letter=re.sub(r"^The ", "", n["label"])[:1].upper()) for n in nav if n.get("group") == g]) for g, title in GROUPS]

    # ---- the featured Champion ----
    slug, form_id, F = H.get("champion"), H.get("form"), None
    r = next((x for x in roster if x["slug"] == slug), None)
    amb, world = {u["id"]: u for u in D["universes"]}, {u["id"]: u for u in D["worlds"]}
    if not r: problems.append("data/home.js: champion '%s' is not in data/roster.js" % slug)
    elif not r["finished"] or not D["champ"]: problems.append("data/home.js: %s is not finished (no data file, or not marked finished in data/roster.js)" % r["name"])
    elif not D["stage"] or not D["stage"].get("backdrop"): problems.append("data/home.js: %s has no backdrop of their own in lore/data/ambience.js (champions)" % r["name"])
    else:
        ch, st = D["champ"], D["stage"]
        F = dict(slug=slug, name=r["name"], real=r["realName"], role=r["role"], href="champions/%s.html" % slug, portrait=r["portrait"],
                 accent=ch["accent"], tagline=ch["tagline"], backdrop=st["backdrop"], focus=st.get("focus") or "50% 30%")
        if form_id:
            form = next((f for f in ch["forms"] if f["id"] == form_id and f["kind"] == "transformation"), None)
            if not form: problems.append("data/home.js: %s has no transformation with the id '%s'" % (r["name"], form_id))
            else:
                own = (st.get("forms") or {}).get(form_id) or {}
                if not own.get("backdrop"): notes.append("%s has no backdrop of its own: the stage shows %s's" % (form["name"], r["name"]))
                F.update(name=form["name"], href=F["href"] + "#form-" + form_id, portrait=form["portrait"] or F["portrait"], accent=form["accent"] or F["accent"],
                         tagline=form["tagline"] or F["tagline"], backdrop=own.get("backdrop") or F["backdrop"], focus=own.get("focus") or F["focus"] if own.get("backdrop") else F["focus"])
        if not re.fullmatch(r"#[0-9a-fA-F]{6}", F["accent"] or ""): problems.append("data/champions/%s.js: no accent colour (colors.accent, as #rrggbb)" % slug); F["accent"] = "#c5c8d0"
        if not F["tagline"]: problems.append("data/champions/%s.js: no tagline (bio.tagline)" % slug)
        if H.get("focus") is not None:
            if not re.fullmatch(r"\d{1,3}% \d{1,3}%", str(H["focus"])): problems.append("data/home.js: focus should read like '62% 20%'")
            else: F["focus"] = H["focus"]
        if H.get("side") not in (None, "left", "right"): problems.append("data/home.js: side is 'left' or 'right'")
        F["side"] = "right" if H.get("side") == "right" else "left"
        v = (ch["release"] or {}).get("version") or ""
        key = lambda s: [int(x) for x in re.findall(r"\d+", s)]
        F["release"] = "" if not v else "Launch \u00b7 v1.0.0" if v == "v1.0.0" else ("Added in " if D["current"] and key(v) <= key(D["current"]) else "Coming in ") + v
        if not v: problems.append("data/champions/%s.js: no release version" % slug)
        u = r["universe"]
        F["universe"] = (world.get(u) or amb.get(u) or {}).get("title") or (amb.get(u) or {}).get("title") or u
        F["emblem"] = (amb.get(u) or {}).get("emblem") or ""
        F["ink"] = ink(F["accent"])
        shown(F["portrait"], F["name"] + "'s portrait"); shown(F["backdrop"], F["name"] + "'s backdrop")
        if F["emblem"]: shown(F["emblem"], F["universe"] + "'s emblem")

    # ---- the Archive pages ----
    picks, ids = [], H.get("archive")
    if not isinstance(ids, list) or not ids: problems.append("data/home.js: archive should list one to %d Archive pages" % MAX_ARCHIVE); ids = []
    if len(ids) > MAX_ARCHIVE: problems.append("data/home.js: archive lists %d pages; the row holds %d" % (len(ids), MAX_ARCHIVE))
    if len(set(ids)) != len(ids): problems.append("data/home.js: archive lists a page twice")
    by = {p["id"]: p for p in D["pages"]}
    for i in ids:
        p = by.get(i)
        if not p: problems.append("data/home.js: '%s' is not a page in lore/data/archive-index.js" % i); continue
        if p["status"] != "built" or not exists(p.get("path")): problems.append("data/home.js: %s is not a built Archive page" % p["title"]); continue
        u = p.get("universe")
        picks.append(dict(title=p["title"], href=p["path"], icon=p.get("icon") or "",
                          universe=(world.get(u) or amb.get(u) or {}).get("title") or ("Worlds Entwined" if p.get("half") == "entwined" else "The Archive"),
                          color=p.get("color") or (world.get(u) or amb.get(u) or {}).get("color") or "#f2c35a"))
        if picks[-1]["icon"]: shown(picks[-1]["icon"], p["title"] + "'s icon")
        else: notes.append("%s has no icon: its tile shows a lettered circle" % p["title"])

    # ---- every image on the page, with its credit ----
    art, back = [], (amb.get("multiversal") or {}).get("backdrop") or ""
    if back: art.append(("Page backdrop", credit(shown(back, "The page backdrop"))))
    if F:
        art += [(F["name"] + " (portrait)", credit(F["portrait"])), (F["name"] + " (backdrop)", credit(F["backdrop"]))]
        if F["emblem"]: art.append((F["universe"] + " (emblem)", credit(F["emblem"])))
        F["portrait_credit"], F["backdrop_credit"] = credit(F["portrait"]), credit(F["backdrop"])
    art += [(p["title"] + " (icon)", credit(p["icon"])) for p in picks if p["icon"]]
    named = ", ".join(n for _, n in NAMED)
    M = dict(nav=nav, menu=menu, featured=F, picks=picks, art=art, finished=len(finished), stories=len(stories), memories=len(memories),
             lead=LEAD % (named, len(universes) - len(NAMED)), universes=len(universes))
    return M, problems, notes


def wordmark():
    """The page's title as the wordmark (css/site-bar.css, css/home.css): the words for a screen reader, the drawing for the eye."""
    letters = "".join('<i class="sp"></i>' if ch == " " else "<i>%s</i>" % ch for ch in "ULTIMATE EDITION")
    return ('<h1 class="wm"><span class="sr-only">%s</span><b aria-hidden="true">CHAMPI<i class="wm-o"></i>NS</b>'
            '<span class="wm-sub" aria-hidden="true">%s</span></h1>' % (TITLE, letters))

def swap(href): return " data-no-swap" if href.startswith("lore") else ""          # the Archive's shell must not swap an Archive page into this one

def draw(M):
    F, L = M["featured"], []
    add = L.append
    add("<!DOCTYPE html>")
    add('<html lang="en">')
    add("<!-- Written by tools/site/sync_home.py from the data files. Edit data/home.js (or the data) and run it again; changes made here are lost. -->")
    add("<head>")
    add('<meta charset="UTF-8">')
    add('<meta name="viewport" content="width=device-width, initial-scale=1.0">')
    add("<title>%s</title>" % TITLE)
    add('<meta name="description" content="%s %s. There is no game to download.">' % (A(TAGLINE), A(NOTE)))
    add('<link rel="preconnect" href="https://fonts.googleapis.com">')
    add('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>')
    add('<link href="%s" rel="stylesheet">' % FONTS)
    add('<link rel="stylesheet" href="css/site.css">')
    add('<link rel="stylesheet" href="css/home.css">')
    add("</head>")
    add('<body data-page="home" data-universe="multiversal">')
    add(sync_site_bar.bar(M["nav"], None, PAGE))
    add('<main id="main" tabindex="-1" class="railed home">')

    # ---- the rail: wordmark, pitch, menu ----
    add('<div class="rail-col"><div class="rail">')
    add("  " + wordmark())
    add('  <div class="pitch">')
    add('    <p class="chip-row"><span class="status-chip">%s</span><span class="status-note">%s</span></p>' % (CHIP, NOTE))
    add('    <p class="tagline">%s</p>' % E(TAGLINE))
    add('    <p class="lead">%s</p>' % E(M["lead"]))
    add("  </div>")
    add('  <nav aria-label="Sections">')
    for title, rows in M["menu"]:
        add('    <h2 class="menu-h">%s</h2>' % title)
        add('    <ul class="menu">')
        for n in rows:
            add('      <li><a class="sec-row" href="%s" data-sec="%s"%s><i class="ltr" aria-hidden="true">%s</i><span class="sec-name">%s</span>%s</a></li>'
                % (A(n["href"]), n["id"], swap(n["href"]), n["letter"], E(n["label"]), '<span class="sec-count">%s</span>' % n["count"] if n["count"] else ""))
        add("    </ul>")
    add("  </nav>")
    add('  <p class="soon-line">%s</p>' % SOON)
    add("</div></div>")

    # ---- the stage: the featured Champion on their own backdrop ----
    add('<div class="stage-col">')
    add('<section class="stage"%s style="--accent:%s;--ink:%s" aria-label="Featured Champion">' % (' data-side="right"' if F["side"] == "right" else "", F["accent"], F["ink"]))
    # the picture is set here, not through a variable: a url() in a variable is looked up from the stylesheet's folder
    add('  <div class="stage-art" style="background-image:url(\'%s\');background-position:%s"></div>' % (A(F["backdrop"]), F["focus"]))
    add('  <p class="stage-credit">%s</p>' % E(F["backdrop_credit"]))
    add('  <div class="stage-card">')
    add('    <div class="stage-portrait"><img src="%s" alt="" width="150" height="188"><span class="pc">%s</span></div>' % (A(F["portrait"]), E(F["portrait_credit"])))
    add('    <div class="stage-info">')
    add('      <p class="kicker">Featured Champion</p>')
    add("      <h2>%s</h2>" % E(F["name"]))
    add('      <p class="real">%s</p>' % E(F["real"]))
    emblem = '<img src="%s" alt="">' % A(F["emblem"]) if F["emblem"] else ""
    add('      <p class="badges"><span class="role-badge" data-role="%s">%s</span><span class="uni-badge">%s%s</span><span class="rel-badge">%s</span></p>'
        % (A(F["role"]), E(F["role"]), emblem, E(F["universe"]), E(F["release"])))
    add('      <p class="stage-tag">%s</p>' % E(F["tagline"]))
    add('      <p class="cta"><a class="btn btn--accent" href="%s">Open sheet&nbsp;<span aria-hidden="true">\u2192</span></a><a class="btn" href="champions.html">All %d Champions</a></p>'
        % (A(F["href"]), M["finished"]))
    add("    </div>")
    add("  </div>")
    add("</section>")

    # ---- from the Archive ----
    add('<section class="panel from-archive" data-sec="archive" aria-labelledby="h-archive">')
    add('  <div class="index-head"><h2 id="h-archive">From The Archive</h2><p>%d %s written \u00b7 %d %s</p>'
        '<a class="more" href="lore.html" data-no-swap>Open The Archive&nbsp;<span aria-hidden="true">\u2192</span></a></div>'
        % (M["stories"], "story" if M["stories"] == 1 else "stories", M["memories"], "Memory" if M["memories"] == 1 else "Memories"))
    add('  <ul class="story-tiles">')
    for p in M["picks"]:
        pic = ('<img src="%s" alt="" width="52" height="52" loading="lazy">' % A(p["icon"])) if p["icon"] else '<i class="ltr" aria-hidden="true">%s</i>' % E(re.sub(r"^The ", "", p["title"])[:1].upper())
        add('    <li><a class="story-tile" href="%s" data-no-swap style="--cat:%s">%s<span><small>%s</small><strong>%s</strong></span></a></li>'
            % (A(p["href"]), p["color"], pic, E(p["universe"]), E(p["title"])))
    add("  </ul>")
    add("</section>")
    add("</div>")
    add("</main>")

    # ---- the footer: what this is, and a credit for every image on the page ----
    add('<footer class="home-foot">')
    add("  <p>%s</p>" % FOOT)
    add('  <details class="art-credits"><summary>Art on this page <span>%d credits</span></summary>' % len(M["art"]))
    add("    <ul>")
    for label, cr in M["art"]:
        add('      <li><b>%s</b> <span%s>%s</span></li>' % (E(label), ' class="uncredited"' if cr == "Artist uncredited" else "", E(cr)))
    add("    </ul>")
    add("  </details>")
    add("</footer>")
    add('<script src="js/site-page.js"></script>')
    add('<script src="lore/archive-shell.js"></script>')
    add("</body>")
    add("</html>")
    return "\n".join(L) + "\n"


def main():
    args = sys.argv[1:]
    if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
    root = Path(args[args.index("--root") + 1] if "--root" in args else HERE.parents[1]).resolve()
    M, problems, notes = model(root)
    p = root / PAGE
    raw = p.read_bytes() if p.is_file() else None
    if raw is not None and raw.decode("utf-8", "replace").count("</html>") != 1: problems.append(PAGE + ": doesn't have one </html> (cut short?). Restore it from git first")
    print("sync_home \u00b7 %s" % root)
    if problems:
        print("PROBLEMS (nothing written):"); [print("  \u00b7 " + x) for x in problems]; sys.exit(2)
    F = M["featured"]
    print("Featured: %s (%s, %s) on %s" % (F["name"], F["role"], F["release"], F["backdrop"]))
    print("Archive:  " + ", ".join(x["title"] for x in M["picks"]))
    print("Menu:     " + " \u00b7 ".join("%s %s" % (n["label"], re.sub(r"<[^>]*>", "", n["count"])) for _, rows in M["menu"] for n in rows))
    print("Pitch:    %d universes \u00b7 %d images credited" % (M["universes"], len(M["art"])))
    [print("  note: " + n) for n in notes]
    new = draw(M).encode("utf-8")
    if raw == new: print("%s is in step: 0 files changed." % PAGE); return
    if "--apply" not in args:
        print("%s would change (%s). Run again with --apply to write it." % (PAGE, "new file" if raw is None else "%d > %d bytes" % (len(raw), len(new)))); sys.exit(1)
    if (p.read_bytes() if p.is_file() else None) != raw: sys.exit(PAGE + " changed while this was running. Stopped; run it again.")
    p.write_bytes(new)
    if p.read_bytes() != new: sys.exit(PAGE + " did not write correctly. Restore it from git and run again.")
    print("%s written (%d bytes, LF)." % (PAGE, len(new)))

if __name__ == "__main__":
    main()
