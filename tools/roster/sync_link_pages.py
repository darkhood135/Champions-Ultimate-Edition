#!/usr/bin/env python3
"""
sync_link_pages.py - writes the link pages (links/*.html) and their index (links.html) from the data
Plans: Project docs claude/link-pages-overhaul-plan.md (the pages, 2026-12-21) and claude/links-index-plan.md (the index, 2026-12-22).

  python3 tools/roster/sync_link_pages.py                    report only; writes nothing
  python3 tools/roster/sync_link_pages.py --apply            write the changes
  python3 tools/roster/sync_link_pages.py --only Villain,Hero   just these links (reports the others as skipped)
  --root SITE                                                work on another copy of the site

Every page is written whole here; nothing on a link page or on links.html is written by hand. To change one, change the data:
  title, category, description       data/links.js (*italics* in a description become <em>)
  members, their order              `links` in data/champions/*.js, the order of data/roster.js
  honorary members, effect rows     the effect lines in the data files and the summon sheets, word for word
  "Often carried with", previous / next, counts, backdrop universe   worked out from the above
  links.html                        one tile per link, in the order of data/links.js: the first carriers' portraits
                                    (roster order), the counts, the number of Leaders
link_model.py decides what goes where; this file only draws it. The site bar comes from data/site-nav.js
through tools/site/sync_site_bar.py; the styles are css/site.css with css/link-page.css or css/links-index.css.
A status's name in "quotes" on an effect row (a name in data/statuses.js) is the term the sheets draw, written by
status_term() of tools/site/sync_summons.py: only its name and its tier's colour are in the page, and js/term-tips.js
opens its box from data/statuses.js. So a link page also loads css/term-tips.css, data/statuses.js and js/term-tips.js
(links.html does not: it has no effect rows), and this script is run again when a status is added, renamed or moved
to another tier.
A link in data/links.js without a page gets one. --only never writes links.html.

If link_model.py has a line it can't place, a page has no link, two links share a page, or a file on disk
is cut short, it lists the problems and writes nothing at all.
Exit code: 0 in step (or written), 1 changes waiting (report only), 2 problems.
Needs Node, to read the data files.
"""
import html, json, re, subprocess, sys
from pathlib import Path
from urllib.parse import quote

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE), str(HERE.parent / "site")]
import link_model, sync_site_bar
from sync_summons import status_term          # the one place a status term's markup is written (tools/site/sync_summons.py)

CATEGORY = {"morality": "Morality", "team": "Team", "universe": "Universe", "species": "Species",
            "physiology": "Physiology", "mindset": "Mindset", "powertier": "Power Tier", "force": "Force"}
INDEX = "links.html"
FONTS = "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600;1,700&amp;display=swap"

STATUSES = "data/statuses.js"
READ_STATUSES = r"""
const fs = require('fs'), vm = require('vm'), ctx = {}; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[1], 'utf8'), ctx);
const S = ctx.STATUSES || {}, out = {}; Object.keys(S).forEach((n) => { out[n] = S[n].tier; });
process.stdout.write(JSON.stringify(out));
"""
def read_statuses(root, problems):
    """A status's name > its tier, from data/statuses.js: what makes a quoted name on an effect row a term, and its colour."""
    run = subprocess.run(["node", "-e", READ_STATUSES, str(root / STATUSES)], capture_output=True)
    if run.returncode: problems.append(STATUSES + ": could not be read (" + (run.stderr.decode("utf-8", "replace").strip().splitlines() or ["?"])[-1] + ")"); return {}
    out = json.loads(run.stdout.decode("utf-8"))
    if not out: problems.append(STATUSES + " defines no statuses")
    return out

def esc(s): return html.escape(s, quote=True).replace("&#x27;", "'")
def count(n, one, many=None): return "%d %s" % (n, one if n == 1 else many or one + "s")
def emphasis(t):
    """**bold** and *italics*, in text that is already escaped."""
    return re.sub(r"\*(.+?)\*", r"<em>\1</em>", re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t))

class Writer:
    def __init__(self, model, nav, statuses=None):
        self.pages, self.roster, self.nav = model["pages"], model["roster"], nav
        self.statuses = statuses or {}          # a status's name > its tier (data/statuses.js)

    # ---------- small pieces ----------
    def line(self, text):
        """An effect line as the data has it: a status's name in quotes as the term the sheets draw (a name that is both a
        status and a link is a status, as there), and link names in their category's colour."""
        def name(m):
            n = html.unescape(m.group(1))
            if n in self.statuses: return '&quot;%s&quot;' % status_term(n, m.group(1), self.statuses[n])
            p = self.pages.get(n)
            return '&quot;<span class="ln" data-cat="%s">%s</span>&quot;' % (p["category"], m.group(1)) if p else m.group(0)
        return re.sub(r"&quot;(.+?)&quot;", name, emphasis(esc(text)))
    def link(self, name): return "../" + self.pages[name]["href"]
    def source(self, where, ability, kit=""):
        kind = {"leader": " src--leader", "synergy": " src--synergy", "costume": " src--costume"}.get(where["kind"], "")
        label = (kit if where["kind"] == "kit" else "") + link_model.chip(where)
        return '<span class="src%s">%s</span> <span class="ability">%s</span>' % (kind, esc(label), esc(ability))
    def pic(self, src, lazy=True):
        return '<img src="../%s" alt=""%s>' % (esc(src), ' loading="lazy"' if lazy else "")
    def role(self, slug, cls):
        r = self.roster[slug]["role"]; return '<span class="%s" data-role="%s">%s</span>' % (cls, r, r)

    # ---------- the rail ----------
    def honorary_count(self, p):
        """'2', '1 link' (a whole link's carriers, through one Champion), or both."""
        n, g = len(p["honorary"]), len(p["groups"])
        return " + ".join([str(n)] * bool(n or not g) + [count(g, "link")] * bool(g))
    def rail(self, p):
        cat = CATEGORY[p["category"]]
        rows = [("members", "Members", "Members", str(len(p["members"]))), ("honorary", "Honorary members", "Honorary", self.honorary_count(p)),
                ("leaders", "Leaders", "Leaders", str(len(p["leaders"]))), ("supporting", "Supporting Champions", "Supporting", str(len(p["supporting"]))),
                ("opposing", "Opposing Champions", "Opposing", str(len(p["opposing"])))]
        out = ['  <div class="rail-col"><div class="rail">',
               '    <nav class="crumbs" aria-label="Breadcrumb"><ol>',
               '      <li><a href="../index.html">Home</a></li>', '      <li><a href="../links.html">Links</a></li>',
               '      <li><a href="../links.html#%s">%s</a></li>' % (p["category"], cat), '      <li aria-current="page">%s</li>' % esc(p["name"]), '    </ol></nav>',
               '    <div class="rail-id">', '      <span class="cat-chip"><i aria-hidden="true">%s</i>%s</span>' % (cat[0], cat),
               '      <h1>%s</h1>' % esc(p["name"]), '      <p class="link-desc">%s</p>' % emphasis(esc(p["desc"])), '    </div>',
               '    <ul class="counts">']
        for sec, wide, narrow, n in rows:
            inner = '<span class="wide">%s</span><span class="narrow" aria-hidden="true">%s</span><b>%s</b>' % (wide, narrow, n)
            if wide == narrow: inner = '<span>%s</span><b>%s</b>' % (wide, n)
            out.append('      <li>%s</li>' % ('<span class="zero">%s</span>' % inner if n == "0" else '<a href="#%s">%s</a>' % (sec, inner)))
        out.append('    </ul>')
        if p["members"]:
            out.append('    <p><a href="../champions.html?link=%s" class="roster-link btn">See them on the roster &rarr;</a></p>' % quote(p["name"], safe=""))
        return out + self.more(p, "wide") + ['  </div></div>']
    def more(self, p, where):
        """Related links and previous / next: in the rail on wide screens, after the effects on phones."""
        out = ['    <div class="more more--%s">' % where]
        if p["related"]:
            out += ['      <h3 class="kicker">Often carried with</h3>', '      <ul class="link-pills">'] + [
                    '        <li><a href="%s" class="link-pill" data-cat="%s">%s</a></li>' % (self.link(n), self.pages[n]["category"], esc(n)) for n in p["related"]] + ['      </ul>']
        return out + ['      <nav class="prev-next" aria-label="%s links">' % CATEGORY[p["category"]],
            '        <a href="%s" rel="prev"><span aria-hidden="true">&larr;</span>&nbsp;%s</a>' % (self.link(p["prev"]), esc(p["prev"])),
            '        <a href="%s" rel="next">%s&nbsp;<span aria-hidden="true">&rarr;</span></a>' % (self.link(p["next"]), esc(p["next"])), '      </nav>', '    </div>']

    # ---------- the lineup ----------
    def member(self, slug):
        r = self.roster[slug]
        pic = self.pic(r["portrait"], False) if r.get("portrait") else esc("".join(w[0] for w in re.findall(r"\w+", r["name"]))[:2].upper())
        return '        <li><a href="../champions/%s.html" class="champion-card" style="--accent:%s"><span class="champion-image">%s</span><span class="champion-overlay"></span>%s<span class="champion-name">%s</span></a></li>' % (
            slug, r["accent"], pic, self.role(slug, "role-badge"), esc(r["name"]))
    def needs(self, s):
        """What it takes to be an honorary member through this source."""
        w = s["where"]
        if w["kind"] == "costume": return "With %s costume effect" % (w["via"] if w["via"].startswith("The ") else "the " + w["via"])
        if w["kind"] == "synergy": return "With %s on the team%s" % (w["via"], "" if w.get("playable", True) else " (not playable yet)")
        if w["slot"] == "Core Passive": return "Always active"
        return "With %s slotted" % s["ability"]
    def honorary(self, h):
        r = self.roster[h["slug"]]
        art = next((s["where"]["img"] for s in h["sources"] if s["where"].get("img")), None) if len(h["sources"]) == 1 else None
        out = ['        <li class="hon">', '          <span class="hon-face">%s</span>' % self.pic(art or r["portrait"], False),
               '          <div class="hon-body">', '            <a href="../champions/%s.html" class="who">%s</a>' % (h["slug"], esc(r["name"]))]
        for s in h["sources"]:
            out += ['            <p class="from">%s</p>' % self.source(s["where"], s["ability"], "Kit · "), '            <p class="needs">%s</p>' % esc(self.needs(s))]
        return out + ['          </div>', '        </li>']
    def group(self, g):
        """'"Y" allies can receive buffs granted to "X" allies': one entry for link Y, not one per carrier."""
        r = self.roster[g["slug"]]
        return ['        <li class="hon hon--link">', '          <span class="hon-face">%s</span>' % self.pic(r["portrait"], False), '          <div class="hon-body">',
                '            <a href="%s" class="who" data-cat="%s">“%s” allies</a>' % (self.link(g["link"]), self.pages[g["link"]]["category"], esc(g["link"])),
                '            <p class="from">%s</p>' % self.source(g["where"], g["ability"], "Kit · "),
                '            <p class="needs">With %s on the team and %s slotted%s. Carriers of the link only.</p>' % (esc(r["name"]), esc(g["ability"]), ", even when defeated" if g["persists"] else ""), '          </div>', '        </li>']
    def lineup(self, p):
        name, sub = esc(p["name"]), [count(len(p["members"]), "member")]
        if p["honorary"]: sub.append("%d honorary" % len(p["honorary"]))
        if p["groups"]: sub.append(count(len(p["groups"]), "honorary link"))
        if len(p["members"]) > 1 or len(p["honorary"]) > 1: sub.append("roster order")
        out = ['    <section class="panel" id="members" aria-labelledby="h-lineup">', '      <div class="panel-head"><h2 id="h-lineup">Lineup</h2><p>%s</p></div>' % " · ".join(sub)]
        if p["members"]: out += ['      <ul class="members">'] + [self.member(s) for s in p["members"]] + ['      </ul>']
        else: out.append('      <p class="none">No Champion carries this link yet.</p>')
        if p["honorary"] or p["groups"]:
            out += ['      <div class="honorary" id="honorary">', '        <div class="honorary-head"><h3 class="hon-tag">Honorary</h3><p>Not carriers. They can receive buffs granted to “%s” allies, Leader Abilities included.</p></div>' % name,
                    '        <ul class="hons">'] + [x for h in p["honorary"] for x in self.honorary(h)] + [x for g in p["groups"] for x in self.group(g)] + ['        </ul>', '      </div>']
        return out + ['    </section>']

    # ---------- the effect rows ----------
    def rows(self, sec, title, rows):
        out = ['      <h3 class="group group--%s" id="%s">%s <span>%d</span></h3>' % (sec, sec, title, len(rows)), '      <ul class="rows">']
        for r in rows:
            c = self.roster[r["slug"]]
            out += ['        <li class="row">', '          <div class="row-who"><span class="face">%s</span><div><a href="../champions/%s.html" class="who">%s</a>%s</div></div>' % (
                        self.pic(c["portrait"]), r["slug"], esc(c["name"]), self.role(r["slug"], "role")), '          <div class="row-effects">']
            for e in r["effects"]:
                out += ['            <div class="effect"><p class="from">%s</p>' % self.source(e["where"], e["ability"])] + ['              <p class="fx">%s</p>' % self.line(l) for l in e["lines"]] + ['            </div>']
            out += ['          </div>', '        </li>']
        return out + ['      </ul>']
    def effects(self, p):
        name, out = esc(p["name"]), []
        if p["leaders"] or p["supporting"]:
            out += ['    <section class="panel" aria-labelledby="h-allies">', '      <div class="panel-head"><h2 id="h-allies">For “%s” allies</h2><p>Buffs they receive, or that their presence sets off</p></div>' % name]
            if p["leaders"]: out += self.rows("leaders", "Leaders", p["leaders"])
            if p["supporting"]: out += self.rows("supporting", "Supporting Champions", p["supporting"])
            out.append('    </section>')
        if p["opposing"]:
            n = sum(len(r["effects"]) for r in p["opposing"])
            out += ['    <section class="panel" aria-labelledby="h-enemies">', '      <div class="panel-head"><h2 id="h-enemies">Against “%s” enemies</h2><p>%s from %s</p></div>' % (name, count(n, "effect"), count(len(p["opposing"]), "Champion"))]
            out += self.rows("opposing", "Opposing Champions", p["opposing"]) + ['    </section>']
        return out or ['    <p class="quiet">No Leader Ability, supporting effect or opposing effect names this link yet.</p>']

    # ---------- links.html: the index ----------
    def faces(self, p):
        """The Champions a tile shows, in order. Today: the carriers in roster order. (An optional `faces` list in
        data/links.js would go here: Project doc claude/links-index-plan.md, decision 7.)"""
        return p["members"]
    def also(self, p):
        """Everyone who is an honorary member: by their own effect, or as a carrier of a link that is let in."""
        own = {h["slug"] for h in p["honorary"]} | {s for g in p["groups"] for s in self.pages[g["link"]]["members"]}
        return [s for s in self.roster if s in own and s not in p["members"]]
    def strip(self, p, lazy):
        """Up to five portraits. With more carriers the last carries "+N": five show on wide screens, four on phones,
        so both numbers are written and css/links-index.css picks one. A blurred copy of the last fills a short strip."""
        who, n, out = self.faces(p), len(p["members"]), []
        load = ' loading="lazy"' if lazy else ""
        pic = lambda s: '<img src="%s" alt=""%s>' % (esc(self.roster[s]["portrait"]), load) if self.roster[s].get("portrait") else esc("".join(w[0] for w in re.findall(r"\w+", self.roster[s]["name"]))[:2].upper())
        if 0 < len(who) < 5 and self.roster[who[-1]].get("portrait"): out.append('<img class="fill" src="%s" alt=""%s>' % (esc(self.roster[who[-1]]["portrait"]), load))
        for i, s in enumerate(who[:5]):
            more = '<i class="more more--4">+%d</i>' % (n - 3) if i == 3 and n > 4 else '<i class="more more--5">+%d</i>' % (n - 4) if i == 4 and n > 5 else ""
            out.append('<span class="sl%s">%s%s</span>' % (" sl--5" if i == 4 else "", pic(s), more))
        return "".join(out)
    def tile(self, p, lazy):
        n, h, g, lead = len(p["members"]), len(p["honorary"]), len(p["groups"]), len(p["leaders"])
        sub = ['<span class="n"><b>%d</b> %s</span>' % (n, "member" if n == 1 else "members") if n else '<span class="n res">Reserved</span>']
        if h: sub.append('<span class="hon-n">+%d honorary</span>' % h)
        if g: sub.append('<span class="hon-n">+%s</span>' % count(g, "honorary link"))
        sub.append('<span class="why"></span>')
        mark = '<span class="lead-n">%d<span class="sr-only"> %s</span></span>' % (lead, "Leader" if lead == 1 else "Leaders") if lead else ""
        return ['        <li data-cat="%s" data-m="%s" data-h="%s"><a href="%s" class="link-tile%s">' % (p["category"], esc(" ".join(p["members"])), esc(" ".join(self.also(p))), esc(p["href"]), "" if n else " is-res"),
                '          <span class="strip" aria-hidden="true">%s</span>' % self.strip(p, lazy),
                '          <span class="cap"><span class="cap-top"><span class="nm"><i class="ltr" aria-hidden="true">%s</i><span>%s</span></span> %s</span> <span class="sub">%s</span></span>' % (CATEGORY[p["category"]][0], esc(p["name"]), mark, " ".join(sub)),
                '        </a></li>']
    def index(self):
        cats = [(c, [p for p in self.pages.values() if p["category"] == c]) for c in CATEGORY]
        total = len(self.pages)
        rail = ['  <div class="rail-col"><div class="rail">',
                '    <nav class="crumbs" aria-label="Breadcrumb"><ol>', '      <li><a href="index.html">Home</a></li>', '      <li aria-current="page">Links</li>', '    </ol></nav>',
                '    <div>', '      <h1>Links</h1>', '      <p class="lead">Personality, relationships and motivations that bind Champions into teams.</p>', '    </div>',
                '    <!-- the search needs js/links-index.js, which shows it -->',
                '    <div class="search" hidden><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><circle cx="7" cy="7" r="5"/><path d="M11 11l3.5 3.5"/></svg><input type="search" id="index-search" placeholder="Search links or Champions…" aria-label="Search links or Champions" autocomplete="off" spellcheck="false"></div>',
                '    <p class="index-count"><b>%d</b> links</p>' % total, '    <p class="sr-only" id="index-status" role="status"></p>',
                '    <nav aria-label="Link categories"><ul class="index-nav">']
        rail += ['      <li><a href="#%s" data-cat="%s"><i class="ltr" aria-hidden="true">%s</i><span>%s</span><b>%d</b></a></li>' % (c, c, CATEGORY[c][0], CATEGORY[c], len(ps)) for c, ps in cats]
        rail += ['    </ul></nav>', '    <p class="index-key"><span class="lead-n" aria-hidden="true">2</span>Number of Leaders</p>', '  </div></div>']
        main = ['  <div class="index-main">',
                '    <section class="panel" id="results" aria-labelledby="h-results" hidden>', '      <div class="index-head"><h2 id="h-results"></h2><p></p></div>', '      <ul class="tiles"></ul>',
                '      <p class="quiet" hidden>No link or Champion matches that. <button type="button" class="btn">Clear the search</button></p>', '    </section>']
        for c, ps in cats:
            main += ['    <section class="panel index-sec" id="%s" data-cat="%s" aria-labelledby="h-%s">' % (c, c, c),
                     '      <div class="index-head"><i class="ltr" aria-hidden="true">%s</i><h2 id="h-%s">%s</h2><p>%s</p></div>' % (CATEGORY[c][0], c, CATEGORY[c], count(len(ps), "link")), '      <ul class="tiles">']
            for p in ps: main += self.tile(p, lazy=c != next(iter(CATEGORY)))
            main += ['      </ul>', '    </section>']
        main.append('  </div>')
        return "\n".join(['<!DOCTYPE html>', '<html lang="en">', '<!-- Written by tools/roster/sync_link_pages.py from the data files. Edit the data and run it again; changes made here are lost. -->',
            '<head>', '<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">', '<title>Links — Champions Ultimate Edition</title>',
            '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', '<link href="%s" rel="stylesheet">' % FONTS,
            '<link rel="stylesheet" href="css/site.css">', '<link rel="stylesheet" href="css/links-index.css">', '</head>',
            '<body data-page="links" data-universe="multiversal">', '',
            sync_site_bar.bar(self.nav, "links", INDEX), '', '<main id="main" tabindex="-1" class="railed index-page">'] + rail + main + ['</main>', '',
            '<!-- The search: Champions\' names from data/roster.js. Without JavaScript the page is complete and has no search box. -->',
            '<script src="data/roster.js"></script>', '<script src="js/links-index.js"></script>',
            '<!-- The backdrop and the music player: js/site-page.js says which universe, the Archive\'s shell (last) does the rest. -->',
            '<script src="js/site-page.js"></script>', '<script src="lore/archive-shell.js"></script>', '', '</body>', '</html>', ''])

    # ---------- the page ----------
    def page(self, p):
        return "\n".join(['<!DOCTYPE html>', '<html lang="en">', '<!-- Written by tools/roster/sync_link_pages.py from the data files. Edit the data and run it again; changes made here are lost. -->',
            '<head>', '<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">', '<title>%s — Champions Ultimate Edition</title>' % esc(p["name"]),
            '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', '<link href="%s" rel="stylesheet">' % FONTS,
            '<link rel="stylesheet" href="../css/site.css">', '<link rel="stylesheet" href="../css/term-tips.css">', '<link rel="stylesheet" href="../css/link-page.css">', '</head>',
            '<body data-page="link" data-cat="%s" data-universe="%s">' % (p["category"], p["universe"]), '',
            sync_site_bar.bar(self.nav, "links", p["href"]), '', '<main id="main" tabindex="-1" class="railed link-page">'] + self.rail(p) +
            ['  <div class="link-main">'] + self.lineup(p) + self.effects(p) + ['  </div>'] + self.more(p, "narrow") + ['</main>', '',
            '<!-- The box a status name opens on an effect row: js/term-tips.js reads data/statuses.js. Without JavaScript the name keeps its mark and nothing opens. -->',
            '<script src="../data/statuses.js"></script>', '<script src="../js/term-tips.js"></script>',
            '<!-- The backdrop and the music player: js/site-page.js says which universe, the Archive\'s shell (last) does the rest. -->',
            '<script src="../js/site-page.js"></script>', '<script src="../lore/archive-shell.js"></script>', '', '</body>', '</html>', ''])

def main():
    args = sys.argv[1:]
    if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")   # Windows consoles default to cp1252
    opt = lambda n: args[args.index(n) + 1] if n in args else None
    root = Path(opt("--root") or HERE.parents[1]).resolve()
    model = link_model.build(root); pages, problems, changes, seen = model["pages"], list(model["problems"]), [], {}
    only = [x.strip() for x in opt("--only").split(",")] if opt("--only") else None
    if only: problems += ["--only: no link called " + n for n in only if n not in pages]
    w = Writer(model, sync_site_bar.read_nav(root), read_statuses(root, problems))
    for p in pages.values():
        if p["href"] in seen: problems.append('data/links.js: "%s" and "%s" share %s' % (seen[p["href"]], p["name"], p["href"]))
        seen[p["href"]] = p["name"]
        if p["category"] not in CATEGORY: problems.append('data/links.js: "%s" has category "%s", which this script has no title for' % (p["name"], p["category"])); continue
        path = root / p["href"]; raw = path.read_bytes() if path.is_file() else None
        if raw is not None and (raw.count(b"</html>") != 1 or not raw.rstrip().endswith(b"</html>")):
            problems.append(p["href"] + ": doesn't end with one </html>: cut short, or badly merged. Restore it from git first."); continue
        new = w.page(p).encode("utf-8")
        if raw == new or (only and p["name"] not in only): continue
        old = set(raw.decode("utf-8").split("\n")) if raw else set(); now = set(new.decode("utf-8").split("\n"))
        changes.append((p["href"], path, raw, new, "new page" if raw is None else "%d lines in, %d out" % (len(now - old), len(old - now))))
    problems += ["links/%s: no link in data/links.js points here" % f.name for f in sorted((root / "links").glob("*.html")) if "links/" + f.name not in seen]
    # the index: one file, written whenever every link is in play
    ipath = root / INDEX; iraw = ipath.read_bytes() if ipath.is_file() else None
    if iraw is not None and (iraw.count(b"</html>") != 1 or not iraw.rstrip().endswith(b"</html>")):
        problems.append(INDEX + ": doesn't end with one </html>: cut short, or badly merged. Restore it from git first.")
    elif not only and not problems:
        inew = w.index().encode("utf-8")
        if iraw != inew:
            old = set(iraw.decode("utf-8").split("\n")) if iraw else set(); now = set(inew.decode("utf-8").split("\n"))
            changes.append((INDEX, ipath, iraw, inew, "new page" if iraw is None else "%d lines in, %d out" % (len(now - old), len(old - now))))
    print("sync_link_pages · %s\n%d link pages and links.html · %d Member cards from the data\n" % (root, len(pages), sum(len(p["members"]) for p in pages.values())))
    if problems:
        print("PROBLEMS (nothing written):"); [print("  · " + x) for x in problems]; sys.exit(2)
    for c in changes: print("  %s: %s" % (c[0], c[4]))
    if not changes: print("Every page is in step with the data: 0 files changed."); sys.exit(0)
    if "--apply" not in args: print("\n%d files would change. Run again with --apply to write them." % len(changes)); sys.exit(1)
    for href, path, raw, new, _ in changes:
        if (path.read_bytes() if path.is_file() else None) != raw: sys.exit(href + " changed while this was running. Stopped; run it again.")
        path.write_bytes(new)
        if path.read_bytes() != new: sys.exit(href + " did not write correctly. Restore it from git and run again.")
    print("\n%d files written." % len(changes))

if __name__ == "__main__":
    main()
