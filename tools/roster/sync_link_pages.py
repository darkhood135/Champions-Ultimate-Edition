#!/usr/bin/env python3
"""
sync_link_pages.py - writes the link pages (links/*.html) from the data (2026-12-21)
Plan: Project doc claude/link-pages-overhaul-plan.md (Direction B).

  python3 tools/roster/sync_link_pages.py                    report only; writes nothing
  python3 tools/roster/sync_link_pages.py --apply            write the changes
  python3 tools/roster/sync_link_pages.py --only Villain,Hero   just these links (reports the others as skipped)
  --root SITE                                                work on another copy of the site

The whole page is written here; nothing on a link page is written by hand. To change one, change the data:
  title, category, description       data/links.js (*italics* in a description become <em>)
  members, their order              `links` in data/champions/*.js, the order of data/roster.js
  honorary members, effect rows     the effect lines in the data files and the summon sheets, word for word
  "Often carried with", previous / next, counts, backdrop universe   worked out from the above
link_model.py decides what goes where; this file only draws it. The site bar comes from data/site-nav.js
through tools/site/sync_site_bar.py; the styles are css/site.css and css/link-page.css.
A link in data/links.js without a page gets one.

If link_model.py has a line it can't place, a page has no link, two links share a page, or a file on disk
is cut short, it lists the problems and writes nothing at all.
Exit code: 0 in step (or written), 1 changes waiting (report only), 2 problems.
Needs Node, to read the data files.
"""
import html, re, sys
from pathlib import Path
from urllib.parse import quote

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE), str(HERE.parent / "site")]
import link_model, sync_site_bar

CATEGORY = {"morality": "Morality", "team": "Team", "universe": "Universe", "species": "Species",
            "physiology": "Physiology", "mindset": "Mindset", "powertier": "Power Tier", "force": "Force"}
FONTS = "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600;1,700&amp;display=swap"

def esc(s): return html.escape(s, quote=True).replace("&#x27;", "'")
def count(n, one, many=None): return "%d %s" % (n, one if n == 1 else many or one + "s")
def emphasis(t):
    """**bold** and *italics*, in text that is already escaped."""
    return re.sub(r"\*(.+?)\*", r"<em>\1</em>", re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t))

class Writer:
    def __init__(self, model, nav):
        self.pages, self.roster, self.nav = model["pages"], model["roster"], nav

    # ---------- small pieces ----------
    def line(self, text):
        """An effect line as the data has it, with link names in their category's colour."""
        def name(m):
            p = self.pages.get(html.unescape(m.group(1)))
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

    # ---------- the page ----------
    def page(self, p):
        return "\n".join(['<!DOCTYPE html>', '<html lang="en">', '<!-- Written by tools/roster/sync_link_pages.py from the data files. Edit the data and run it again; changes made here are lost. -->',
            '<head>', '<meta charset="UTF-8">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">', '<title>%s — Champions Ultimate Edition</title>' % esc(p["name"]),
            '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', '<link href="%s" rel="stylesheet">' % FONTS,
            '<link rel="stylesheet" href="../css/site.css">', '<link rel="stylesheet" href="../css/link-page.css">', '</head>',
            '<body data-page="link" data-cat="%s" data-universe="%s">' % (p["category"], p["universe"]), '',
            sync_site_bar.bar(self.nav, "links", p["href"]), '', '<main id="main" tabindex="-1" class="link-page">'] + self.rail(p) +
            ['  <div class="link-main">'] + self.lineup(p) + self.effects(p) + ['  </div>'] + self.more(p, "narrow") + ['</main>', '',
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
    w = Writer(model, sync_site_bar.read_nav(root))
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
    print("sync_link_pages · %s\n%d link pages · %d Member cards from the data\n" % (root, len(pages), sum(len(p["members"]) for p in pages.values())))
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
