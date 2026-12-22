#!/usr/bin/env python3
"""
sync_link_pages.py - keeps the link pages (links/*.html) in step with the data (2026-12-21)
Plan: Project doc claude/link-pages-plan.md. Replaces analysis/sync_link_order.py.

  python3 tools/roster/sync_link_pages.py            report only; writes nothing
  python3 tools/roster/sync_link_pages.py --apply    write the changes
  --root SITE                                        work on another copy of the site

What it writes on each page
  - the Champion cards in the Members grid: who carries the link comes from `links` in
    data/champions/*.js; the order, name, role and portrait come from data/roster.js
  - the dashed "empty" box in place of the grid when nobody carries the link, and back
  - the "See them on the roster" link in the Members heading, with its two CSS lines
    (only on pages with members; its colour is the page title's)
  - the order of the effect cards in Leaders / Supporting / Opposing (roster order)
Everything else is hand-written and never touched: descriptions, the text of the effect
cards, notes under the grid, Best Teams.

If anything looks wrong on any page (something other than plain cards in a Members grid,
a link with no page, a page with no link, a file that seems cut short), it lists the
problems and writes nothing at all.
Exit code: 0 in step (or written), 1 changes waiting (report only), 2 problems.
Needs Node, to read the data files.
"""
import html, json, re, subprocess, sys
from pathlib import Path
from urllib.parse import quote

args = sys.argv[1:]
APPLY = "--apply" in args
ROOT = Path(args[args.index("--root") + 1]) if "--root" in args else Path(__file__).resolve().parents[2]
ROOT = ROOT.resolve()
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")   # Windows consoles default to cp1252

# ---------- the data ----------
READ_DATA = r"""
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = process.argv[process.argv.length - 1];
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
load('data/roster.js'); load('data/links.js');
fs.readdirSync(path.join(root, 'data/champions')).filter((f) => f.endsWith('.js') && !f.startsWith('_'))
  .forEach((f) => load('data/champions/' + f));
const carried = {};
Object.keys(ctx.CHAMPIONS || {}).forEach((s) => { carried[s] = ctx.CHAMPIONS[s].links || []; });
const links = Object.keys(ctx.LINKS).map((n) => ({ name: n, href: ctx.LINKS[n].href }));
process.stdout.write(JSON.stringify({ roster: ctx.ROSTER, links, carried }));
"""
run = subprocess.run(["node", "-", str(ROOT)], input=READ_DATA.encode("utf-8"), capture_output=True)
if run.returncode:
    sys.exit("Could not read the data files:\n" + run.stderr.decode("utf-8", "replace"))
DATA = json.loads(run.stdout.decode("utf-8"))
ROSTER, LINKS, CARRIED = DATA["roster"], DATA["links"], DATA["carried"]
INDEX = {r["slug"]: i for i, r in enumerate(ROSTER)}
BY_NAME = {r["name"]: r["slug"] for r in ROSTER}

# ---------- the pieces it writes ----------
def esc(s):
    return html.escape(s, quote=False).replace('"', "&quot;")

def initials(name):
    return "".join(w[0] for w in re.findall(r"\w+", name))[:2].upper()

def card(r):
    pic = ('\n          <img src="../%s" alt="%s">\n        ' % (r["portrait"], esc(r["name"]))
           if r.get("portrait") else esc(initials(r["name"])))
    return (
        '      <a href="../champions/%s.html" class="champion-card">\n'
        '        <div class="champion-image">%s</div>\n'
        '        <div class="champion-overlay"></div>\n'
        '        <div class="role-badge" data-role="%s">%s</div>\n'
        '        <div class="champion-name">%s</div>\n'
        '      </a>' % (r["slug"], pic, r["role"], r["role"], esc(r["name"])))

def grid(members):
    return '    <div class="member-grid">\n\n%s\n\n    </div>\n' % "\n\n".join(card(r) for r in members)

def empty(link):
    return ('    <div class="empty">\n      No Champions currently carry the &quot;%s&quot; link.\n    </div>\n' % esc(link))

def roster_link(link):
    return '    <a href="../champions.html?link=%s" class="roster-link">See them on the roster &rarr;</a>\n' % quote(link, safe="")

def roster_css(colour):
    # floats up beside "Members"; the padding makes a 40px target without moving anything
    return ('  .roster-link { float: right; margin: -33px 0 -20px; padding: 12px 0 12px 16px; font-size: 13px; line-height: 16px; '
            'font-weight: 600; color: %s; text-decoration: none; }\n'
            '  .roster-link:hover { text-decoration: underline; }\n' % colour)

# ---------- finding them on a page ----------
MEMBERS_HEAD = '    <div class="section-title">Members</div>\n'
LINK_LINE = re.compile(r'    <a href="[^"\n]*" class="roster-link">[^\n]*</a>\n')
CSS_LINES = re.compile(r'\n(?:  \.roster-link[^\n]*\}\n)+')
GRID = re.compile(r'    <div class="member-grid">\n(.*?)\n    </div>\n', re.S)
EMPTY = re.compile(r'    <div class="empty">\n.*?\n    </div>\n', re.S)
MEMBER_CARD = re.compile(
    r'<a href="\.\./champions/([^"]+)\.html" class="champion-card">\s*'
    r'<div class="champion-image">\s*(?:<img src="[^"]*" alt="[^"]*">|[^<]*)\s*</div>\s*'
    r'<div class="champion-overlay"></div>\s*'
    r'<div class="role-badge" data-role="[^"]*">[^<]*</div>\s*'
    r'<div class="champion-name">[^<]*</div>\s*</a>')
EFFECT_GRID = re.compile(r'(    <div class="effect-grid">\n)(.*?)(\n    </div>\n)', re.S)
EFFECT_CARD = re.compile(r'<a href="\.\./(champions|summons)/([^"]+)\.html" class="effect-card[^"]*">.*?</a>', re.S)

class Problem(Exception):
    pass

def sync(text, link, notes):
    """The page as the data says it should be."""
    if text.count("</html>") != 1 or not text.rstrip().endswith("</html>"):
        raise Problem("doesn't end with one </html>: cut short, or badly merged")
    if "\r" in text:
        raise Problem("has Windows line endings; the link pages are LF")
    if text.count(MEMBERS_HEAD) != 1:
        raise Problem("no Members heading in the usual form")
    members = [r for r in ROSTER if link in CARRIED.get(r["slug"], ())]

    # The Members section
    start = text.index(MEMBERS_HEAD)
    end = text.index("  </section>\n", start)
    sec = LINK_LINE.sub("", text[start:end])
    if "roster-link" in sec:
        raise Problem("the roster link isn't in its usual form")
    grids, empties = list(GRID.finditer(sec)), list(EMPTY.finditer(sec))
    if len(grids) + len(empties) != 1:
        raise Problem("Members should hold one grid or one empty box; found %d and %d" % (len(grids), len(empties)))
    if grids:
        g = grids[0]
        left = MEMBER_CARD.sub("", g.group(1)).strip()
        if left:
            raise Problem("something other than plain cards in the Members grid: " + repr(left[:90]))
        had = MEMBER_CARD.findall(g.group(1))
        cards_now = [m.group(0) for m in MEMBER_CARD.finditer(g.group(1))]
    else:
        g, had, cards_now = empties[0], [], []
    want = [r["slug"] for r in members]
    if members:
        # Only when a card is wrong: uneven blank lines between right cards aren't worth a diff
        if cards_now != [card(r).strip() for r in members]:
            if had == want: notes.append("card details updated (name, role or portrait)")
            sec = sec[:g.start()] + grid(members) + sec[g.end():]
        sec = sec.replace(MEMBERS_HEAD, MEMBERS_HEAD + roster_link(link), 1)
    elif grids:
        sec = sec[:g.start()] + empty(link) + sec[g.end():]
    added, gone = [s for s in want if s not in had], [s for s in had if s not in want]
    if added: notes.append("added " + ", ".join(added))
    if gone: notes.append("removed " + ", ".join(gone))
    if not added and not gone and had != want: notes.append("Members put in roster order")
    out = text[:start] + sec + text[end:]

    # The roster link's CSS, after the section headings' own
    title = re.search(r"\n  \.page-title \{[^}]*?\bcolor: (#[0-9a-fA-F]{3,8});", out)
    anchor = re.search(r"\n  \.section-subtitle \{[^}]*\}\n", out)
    if not title or not anchor:
        raise Problem("no .page-title colour or .section-subtitle rule in the page's CSS")
    out = CSS_LINES.sub("", out)
    if members:
        at = re.search(r"\n  \.section-subtitle \{[^}]*\}\n", out).end()
        out = out[:at] + "\n" + roster_css(title.group(1)) + out[at:]
    if LINK_LINE.findall(text) != LINK_LINE.findall(out) or CSS_LINES.findall(text) != CSS_LINES.findall(out):
        notes.append("roster link " + ("written" if members else "removed"))

    # Effect cards: order only
    def reorder(m):
        cards = list(EFFECT_CARD.finditer(m.group(2)))
        seps, at = [], 0
        for c in cards:
            seps.append(m.group(2)[at:c.start()]); at = c.end()
        seps.append(m.group(2)[at:])
        if any(s.strip() for s in seps):
            raise Problem("something other than cards in an effect grid: " + repr("".join(seps).strip()[:90]))
        unknown = [c.group(2) for c in cards if c.group(1) == "champions" and c.group(2) not in INDEX]
        if unknown:
            raise Problem("effect cards for Champions not in data/roster.js: " + ", ".join(unknown))
        # A card that opens a summon's page (Bar Counter on Youth) sorts by the Champion it names.
        keys = []
        for c in cards:
            who = c.group(2)
            if c.group(1) == "summons":
                named = re.search(r'class="effect-name">([^<]*)<', c.group(0))
                who = BY_NAME.get(html.unescape(named.group(1)) if named else "")
                if who is None: raise Problem("the effect card for summons/%s names no Champion in data/roster.js" % c.group(2))
            keys.append(INDEX[who])
        order = sorted(range(len(cards)), key=lambda i: keys[i])      # stable: one Champion's cards keep their order
        if order == list(range(len(cards))): return m.group(0)
        sec_name = re.findall(r'class="section-title">([^<]*)', m.string[:m.start()])[-1]
        notes.append(sec_name + " put in roster order")
        return m.group(1) + "".join(s + cards[i].group(0) for s, i in zip(seps, order)) + seps[-1] + m.group(3)
    out = EFFECT_GRID.sub(reorder, out)
    return out

# ---------- run ----------
problems, changes = [], []
known = {l["name"] for l in LINKS}
for slug, links in CARRIED.items():
    if slug not in INDEX: problems.append("data/champions/%s.js: not in data/roster.js" % slug)
    problems += ['data/champions/%s.js: "%s" is not in data/links.js' % (slug, l) for l in links if l not in known]
hrefs = {}
for l in LINKS:
    if l["href"] in hrefs: problems.append('data/links.js: "%s" and "%s" share %s' % (hrefs[l["href"]], l["name"], l["href"]))
    hrefs[l["href"]] = l["name"]
for p in sorted((ROOT / "links").glob("*.html")):
    if "links/" + p.name not in hrefs: problems.append("links/%s: no link in data/links.js points here" % p.name)
for href, name in hrefs.items():
    path = ROOT / href
    if not path.is_file():
        problems.append('%s: the page for "%s" doesn\'t exist; make it first (copy a page of the same category)' % (href, name)); continue
    raw = path.read_bytes()
    notes = []
    try:
        new = sync(raw.decode("utf-8"), name, notes).encode("utf-8")
    except Problem as e:
        problems.append("%s: %s" % (href, e)); continue
    if new != raw: changes.append((href, path, raw, new, notes))

print("sync_link_pages · %s\n%d link pages · %d Member cards from the data\n" % (ROOT, len(hrefs), sum(len(set(v)) for v in CARRIED.values())))
if problems:
    print("PROBLEMS (nothing written):")
    for p in problems: print("  · " + p)
    sys.exit(2)
for href, _, _, _, notes in changes: print("  %s: %s" % (href, "; ".join(notes)))
if not changes:
    print("Every page is in step with the data: 0 files changed."); sys.exit(0)
if not APPLY:
    print("\n%d files would change. Run again with --apply to write them." % len(changes)); sys.exit(1)
for href, path, raw, new, _ in changes:
    if path.read_bytes() != raw: sys.exit(href + " changed while this was running. Stopped; run it again.")
    path.write_bytes(new)
    if path.read_bytes() != new: sys.exit(href + " did not write correctly. Restore it from git and run again.")
print("\n%d files written." % len(changes))
