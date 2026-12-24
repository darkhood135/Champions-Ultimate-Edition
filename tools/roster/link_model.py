#!/usr/bin/env python3
"""
link_model.py - works out what belongs on every link page, from the data (2026-12-21)
Plan: Project doc claude/link-pages-overhaul-plan.md, "How the pages are produced".

  python3 tools/roster/link_model.py                 totals, and anything that needs a decision
  python3 tools/roster/link_model.py --link Villain  one page in full (also: --link all)
  python3 tools/roster/link_model.py --json FILE     the whole model
  --root SITE                                        read another copy of the site

It never writes to the site. sync_link_pages.py draws the pages from build().

Where things come from
  Members, honorary members, effect rows   data/champions/*.js, in the order of data/roster.js
  Effects of summons                       data/summons/<slug>.js (since 2026-12-23; before, the sheets' markup). A summon
                                           belongs to the Champion whose `summons` lists it
  Category, description, universe          data/links.js
  Lines the rules can't decide             tools/roster/link_effects_exceptions.json, each with a reason

Rules (Tyler, 2026-10-21 and 2026-12-21), for a line that names link "X" in quotes
  self access    '..., can receive buffs granted to "X" allies (including Leader Abilities)'   -> Honorary Members of X
  group access   '"Y" allies can receive buffs granted to "X" allies (including Leader Abilities)'
                                                 -> one group line in X's Honorary block, and a Supporting row on Y
                 (may end "..., persists even when defeated)": the access outlasts the Champion who opens it)
  "X" allies     in a Leader Ability -> Leaders; anywhere else -> Supporting (self buffs set off by X allies included)
  "X" enemies    -> Opposing ('"X" Champions' after "against" counts, and so does "enemies or allies")
  penalties      a minus against X enemies, a minus to an X ally, "Cannot ..." and "Does not ..." are never listed by
                 rule: they need an exception that says skip (or says where they go)
  anything else  is a problem until the exceptions file answers it
Exit code: 0 all decided, 2 something needs a decision (listed under PROBLEMS).
Needs Node, to read the data files.
"""
import json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
EXCEPTIONS = "tools/roster/link_effects_exceptions.json"

READ_DATA = r"""
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = process.argv[process.argv.length - 1];
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
['data/roster.js', 'data/links.js', 'lore/data/ambience.js'].forEach(load);
const each = (dir) => (fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)) : [])
  .filter((f) => f.endsWith('.js') && !f.startsWith('_')).forEach((f) => load(dir + '/' + f));
each('data/champions'); each('data/summons');
process.stdout.write(JSON.stringify({ roster: ctx.ROSTER, champions: ctx.CHAMPIONS, summons: ctx.SUMMON_DATA || {},
  links: Object.keys(ctx.LINKS).map((n) => Object.assign({ name: n }, ctx.LINKS[n])),
  universes: (ctx.ARCHIVE_AMBIENCE || {}).universes || [] }));
"""

def read_data(root):
    run = subprocess.run(["node", "-", str(root)], input=READ_DATA.encode("utf-8"), capture_output=True)
    if run.returncode:
        sys.exit("Could not read the data files:\n" + run.stderr.decode("utf-8", "replace"))
    return json.loads(run.stdout.decode("utf-8"))

# ---------- every effect line, with where it sits ----------
def form_label(name):
    """'Goku (Kaioken)' -> 'Kaioken form'; 'Super Sonic' stays."""
    m = re.search(r"\(([^()]+)\)\s*$", name)
    return m.group(1) + " form" if m else name

def slot(kind, i, on):
    """on: the positions that start active, in order (the first 4 / 2 / 1, or the form's loadout), as on the sheet."""
    if i not in on: return "Reserve " + kind
    return kind if kind == "ULTIMATUM" else "%s %d" % (kind, on.index(i) + 1)

def effects_of(slug, c, by_slug):
    """(where, ability, lines): where = { kind, slot, via, form, img? (costumes), playable? (synergies: False while the partner has no sheet) }"""
    def w(kind, slot_, via=None, form=None): return dict(kind=kind, slot=slot_, via=via, form=form)
    if c.get("leader"):
        yield w("leader", "Leader"), c["leader"]["name"], c["leader"].get("effects") or []
    forms = c.get("forms") or []
    for n, f in enumerate(forms):
        k, form = f.get("kit") or {}, (form_label(f["name"]) if n else None)
        lo = f.get("loadout") or forms[0].get("loadout") or {}
        sp_on, pa_on = lo.get("specials", [0, 1, 2, 3]), lo.get("passives", [0, 1])
        ul_on = [lo["ultimatum"]] if lo.get("ultimatum") is not None else [0]
        if k.get("basic"): yield w("kit", "Basic", form=form), k["basic"]["name"], k["basic"].get("effects") or []
        for i, a in enumerate(k.get("specials") or []): yield w("kit", slot("Special", i, sp_on), form=form), a["name"], a.get("effects") or []
        if k.get("corePassive"): yield w("kit", "Core Passive", form=form), k["corePassive"]["name"], k["corePassive"].get("effects") or []
        for i, a in enumerate(k.get("passives") or []): yield w("kit", slot("Passive", i, pa_on), form=form), a["name"], a.get("effects") or []
        for i, a in enumerate(k.get("ultimatums") or []): yield w("kit", slot("ULTIMATUM", i, ul_on), form=form), a["name"], a.get("effects") or []
    for s in c.get("synergies") or []:
        who = by_slug.get(s["partner"]) or {}
        for a in s.get("abilities") or []:
            d = w("synergy", a.get("grant") or "Synergy", via=who.get("name", s["partner"])); d["playable"] = bool(who.get("finished"))
            yield d, a["name"], a.get("effects") or []
    for k in c.get("costumes") or []:
        if k.get("effect"):
            d = w("costume", "Costume", via=k["name"]); d["img"] = k.get("img")
            yield d, k.get("effectName") or k["name"], [k["effect"]]

def summon_effects(order, champions, summons, problems):
    """The same for summons, from data/summons/<slug>.js; the slug is the summoning Champion's: the one whose `summons` lists it.
    Slots are named as on the summon's sheet: Basic, Special 1…, Passive 1… (a summon's kit is fixed, so nothing is in reserve)."""
    owner = {}
    for slug in order:
        for sid in champions[slug].get("summons") or []:
            if sid in owner: problems.append("data/summons/%s.js: listed in `summons` by both %s and %s" % (sid, owner[sid], slug)); continue
            owner[sid] = slug
            s = summons.get(sid)
            if not s: problems.append("data/champions/%s.js lists the summon %s, which has no data/summons/%s.js" % (slug, sid, sid)); continue
            k = s.get("kit") or {}
            kit = ([("Basic", k["basic"])] if k.get("basic") else []) + [("Special %d" % (i + 1), a) for i, a in enumerate(k.get("specials") or [])] \
                + [("Passive %d" % (i + 1), a) for i, a in enumerate(k.get("passives") or [])]
            for slot_, a in kit:
                yield slug, dict(kind="summon", slot=slot_, via=s["name"], form=None, href="summons/%s.html" % sid), a["name"], a.get("effects") or []
    for sid in summons:
        if sid not in owner: problems.append("data/summons/%s.js: no Champion lists this summon in `summons`" % sid)

# ---------- the rules ----------
ACCESS_TAIL = r'can receive buffs granted to "([^"]+)" allies \(including Leader Abilities\)\.?$'
SELF_ACCESS = re.compile(r"^(?:(?P<also>[^\"]+), )?(?i:c)" + ACCESS_TAIL[1:])
GROUP_ACCESS = re.compile(r'^"([^"]+)" allies ' + ACCESS_TAIL.replace("Abilities", "Abilities(, persists even when defeated)?"))
QUOTED = re.compile(r'"([^"]+)"')
# '"A", "B" or "C" allies': the noun a run of names ends on
RUN = r'(?:,? ?(?:or |and )?"[^"]+")*'
NOUN = re.compile(RUN + r"\s+(allies|ally|enemies|enemy|Champions)\b")
ALSO_MEMBER = re.compile(r'"[^"]+" (allies|enemies)(?:, that|,? that| who) are also members of (?:either )?$')

def plain(t):
    return re.sub(r"(?<!\*)\*(?!\*)|\*\*", "", t).strip()

def side_of(line, link):
    """'ally' | 'enemy' | None (the rules can't say) for one link in one line."""
    t, sides = plain(line), set()
    for m in re.finditer(re.escape('"' + link + '"'), t):
        before, noun = t[:m.start()], NOUN.match(t, m.end())
        if noun:
            n = noun.group(1)
            if n == "Champions": sides.add("enemy" if re.search(r'\bagainst (?:"[^"]+"(?:,| or| and)* ?)*$', before) else None)
            else: sides.add("ally" if n.startswith("all") else "enemy")
        else:
            # '"Villain" allies, that are also members of either "A" or "B"': A and B take the side of Villain
            lead = ALSO_MEMBER.search(re.sub(r'(?:"[^"]+"(?:,| or| and)+ ?)+$', "", before))
            sides.add({"allies": "ally", "enemies": "enemy"}[lead.group(1)] if lead else None)
    if len(sides) != 1: return None
    side = sides.pop()
    # a penalty or protection that favours the link is never listed by rule
    if re.match(r"(?:Cannot|Does not|Doesn't)\b", t): return None
    if side == "enemy" and re.search(r"-\d[\d,]*%[^.]*\bagainst\b", t): return None
    if side == "ally" and re.search(r"-\d[\d,]*%", t): return None
    return side

# ---------- the model ----------
def build(root):
    root = Path(root).resolve()
    data, problems = read_data(root), []
    roster, champions, links = data["roster"], data["champions"], data["links"]
    by_slug = {r["slug"]: r for r in roster}
    known = {l["name"] for l in links}
    order = [r["slug"] for r in roster if r["slug"] in champions]
    raw = json.loads((root / EXCEPTIONS).read_text(encoding="utf-8")) if (root / EXCEPTIONS).is_file() else {"lines": [], "context": []}
    exceptions, used, used_ctx = raw["lines"], set(), set()

    pages = {}
    for l in links:
        pages[l["name"]] = dict(name=l["name"], href=l["href"], category=l["category"], desc=l.get("desc", ""),
            members=[s for s in order if l["name"] in (champions[s].get("links") or [])],
            honorary=[], groups=[], leaders=[], supporting=[], opposing=[], skipped=[])

    # every line that names a link, in roster order; a summon's lines follow its summoner's own
    summoned = {}
    for slug, where, ability, lines in summon_effects(order, champions, data["summons"], problems):
        summoned.setdefault(slug, []).append((where, ability, lines))
    stats = dict(lines=0, pairs=0, excepted=0)

    def exception(slug, ability, text, link, where):
        for i, e in enumerate(exceptions):
            if e["champion"] == slug and e["ability"] == ability and e["line"] == text and link in e["links"] and e.get("form") == where["form"]:
                used.add((i, link)); return e
    def add(section, slug, where, ability, lines, at):
        rows = section if section and section[-1]["slug"] == slug else section.append(dict(slug=slug, effects=[])) or section
        effects = rows[-1]["effects"]
        if effects and effects[-1]["ability"] == ability and effects[-1]["where"] == where: effects[-1]["at"].append(at)
        else: effects.append(dict(where=where, ability=ability, at=[at], all=lines))

    for slug in order:
        for where, ability, lines in list(effects_of(slug, champions[slug], by_slug)) + summoned.get(slug, []):
            place = "%s, %s (%s)" % (by_slug[slug]["name"], ability, where["via"] or where["slot"])
            for at, text in enumerate(lines):
                t = plain(text)
                named = [n for n in dict.fromkeys(QUOTED.findall(t)) if n in known]
                own, group = SELF_ACCESS.match(t), GROUP_ACCESS.match(t)
                if re.search(r"\breceiv\w*[^.]*\bbuffs\b", t, re.I) and named and not (own or group):
                    problems.append('%s: talks about receiving buffs, but not in the usual words: %s' % (place, t)); continue
                if (own or group) and (own or group).group(2) not in known:
                    problems.append('%s: opens "%s", which isn\'t a link: %s' % (place, (own or group).group(2), t)); continue
                for q in re.findall(r'"([^"]+)" (?:allies|ally|enemies|enemy)\b', t):
                    if q not in known: problems.append('NOTE %s: names "%s", which isn\'t a link: %s' % (place, q, t))
                if not named: continue
                stats["lines"] += 1; stats["pairs"] += len(named)
                for link in named:
                    page, e = pages[link], exception(slug, ability, text, link, where)
                    if e:
                        stats["excepted"] += 1
                        if e["as"] == "skip": page["skipped"].append(dict(slug=slug, ability=ability, where=where, line=text, reason=e["reason"]))
                        else: add(page[e["as"]], slug, where, ability, lines, at)
                    elif own and own.group(2) == link:
                        source = dict(where=where, ability=ability, line=text, also=(own.group("also") or None))
                        if slug in page["members"]: problems.append("%s: already carries %s, so the access does nothing" % (place, link))
                        if page["honorary"] and page["honorary"][-1]["slug"] == slug: page["honorary"][-1]["sources"].append(source)
                        else: page["honorary"].append(dict(slug=slug, sources=[source]))
                    elif group and group.group(2) == link:
                        page["groups"].append(dict(slug=slug, link=group.group(1), where=where, ability=ability, line=text, persists=bool(group.group(3))))
                    else:
                        side = side_of(text, link)
                        if side is None: problems.append('%s: the rules can\'t place "%s" in: %s' % (place, link, text)); continue
                        add(page["opposing" if side == "enemy" else "leaders" if where["kind"] == "leader" else "supporting"], slug, where, ability, lines, at)

    # rows: the lines themselves, plus any line the exceptions file says they can't be read without
    for page in pages.values():
        for sec in ("leaders", "supporting", "opposing"):
            for row in page[sec]:
                for ef in row["effects"]:
                    show = set(ef["at"])
                    for i, x in enumerate(raw["context"]):
                        if (x["champion"], x["ability"]) == (row["slug"], ef["ability"]) and x["line"] in [ef["all"][a] for a in ef["at"]] and page["name"] in x["links"]:
                            used_ctx.add(i)
                            for extra in x["with"]:
                                if extra in ef["all"]: show.add(ef["all"].index(extra))
                                else: problems.append("%s context: not a line of %s %s: %s" % (EXCEPTIONS, row["slug"], ef["ability"], extra))
                    ef["lines"] = [ef["all"][a] for a in sorted(show)]
                    ef["context"] = [ef["all"][a] for a in sorted(show - set(ef["at"]))]
                    del ef["all"], ef["at"]

    for i, e in enumerate(exceptions):
        for link in e["links"]:
            if (i, link) not in used: problems.append('%s: this entry matches nothing any more ("%s" · %s · %s): %s' % (EXCEPTIONS, link, e["champion"], e["ability"], e["line"]))
        if not e.get("reason"): problems.append("%s: no reason given for %s · %s" % (EXCEPTIONS, e["champion"], e["ability"]))
        if e["as"] not in ("skip", "leaders", "supporting", "opposing"): problems.append("%s: unknown 'as': %s" % (EXCEPTIONS, e["as"]))
    for i, x in enumerate(raw["context"]):
        if i not in used_ctx: problems.append("%s: this context entry matches nothing any more: %s · %s" % (EXCEPTIONS, x["champion"], x["ability"]))

    # universe for the backdrop and the music
    has_backdrop = {u["id"] for u in data["universes"] if u.get("backdrop")}
    for l in links:
        page = pages[l["name"]]
        homes = {champions[s].get("universe") for s in page["members"]}
        if l.get("universe"): page["universe"], page["universe_from"] = l["universe"], "set in data/links.js"
        elif len(homes) == 1: page["universe"], page["universe_from"] = homes.copy().pop(), "every carrier's universe"
        else: page["universe"], page["universe_from"] = "multiversal", "mixed" if homes else "no members"
        if page["universe"] not in has_backdrop:
            if l.get("universe"): problems.append('data/links.js: "%s" has universe "%s", which has no backdrop in lore/data/ambience.js' % (l["name"], l["universe"]))
            page["universe"], page["universe_from"] = "multiversal", page["universe"] + " has no backdrop yet"

    # often carried with: the six links with the biggest overlap (of the Champions who carry either link, the share who
    # carry both), so a link that nearly everyone has doesn't fill every page; then previous / next in the category
    place = {l["name"]: i for i, l in enumerate(links)}
    for name, page in pages.items():
        mine = set(page["members"])
        both = lambda o: len(mine & set(o["members"]))
        near = sorted((-both(o) / len(mine | set(o["members"])), -both(o), place[n], n) for n, o in pages.items() if n != name and both(o))
        page["related"] = [x[3] for x in near[:6]]
        cat = [l["name"] for l in links if l["category"] == page["category"]]
        i = cat.index(name)
        page["prev"], page["next"] = cat[i - 1], cat[(i + 1) % len(cat)]
    return dict(pages=pages, problems=[p for p in problems if not p.startswith("NOTE ")],
                notes=[p[5:] for p in problems if p.startswith("NOTE ")], stats=stats,
                roster={s: dict(by_slug[s], accent=(champions[s].get("colors") or {}).get("accent")) for s in order})

def chip(where):
    """The source chip on an effect row."""
    k = where["kind"]
    if k == "leader": out = "Leader"
    elif k == "synergy": out = "Synergy · w/ " + where["via"]
    elif k == "costume": out = "Costume · " + where["via"]
    elif k == "summon": out = "Summon · " + where["via"]
    else: out = where["slot"]
    if where["form"]: out += " · " + where["form"]
    return out

def main():
    args = sys.argv[1:]
    if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
    opt = lambda n: args[args.index(n) + 1] if n in args else None
    root = Path(opt("--root") or HERE.parents[1]).resolve()
    m = build(root); pages = m["pages"]
    name = lambda s: m["roster"][s]["name"]
    if opt("--json"): Path(opt("--json")).write_bytes(json.dumps(m, ensure_ascii=False, indent=1).encode("utf-8"))
    count = lambda sec: sum(len(r["effects"]) for p in pages.values() for r in p[sec])
    rows = lambda sec: sum(len(p[sec]) for p in pages.values())
    print("link_model · %s\n%d link pages · %d member places · %d effect lines name a link (%d line-and-link pairs)" % (root, len(pages), sum(len(p["members"]) for p in pages.values()), m["stats"]["lines"], m["stats"]["pairs"]))
    print("Honorary: %d Champions' places on %d pages, plus %d group lines" % (rows("honorary"), sum(1 for p in pages.values() if p["honorary"]), rows("groups")))
    for s in ("leaders", "supporting", "opposing"): print("%-11s %3d Champion rows, %3d effects" % (s.capitalize() + ":", rows(s), count(s)))
    print("Skipped by an exception: %d" % rows("skipped"))
    uni = {}
    for p in pages.values(): uni.setdefault(p["universe"], []).append(p["name"])
    print("Backdrops: " + ", ".join("%s %d" % (u, len(v)) for u, v in sorted(uni.items(), key=lambda x: -len(x[1]))))
    want = opt("--link")
    for p in pages.values():
        if want not in ("all", p["name"]): continue
        print("\n=== %s · %s · %s (%s)" % (p["name"], p["category"], p["universe"], p["universe_from"]))
        print("  Members: " + (", ".join(map(name, p["members"])) or "none"))
        for h in p["honorary"]:
            for s in h["sources"]: print("  Honorary: %s [%s] %s%s" % (name(h["slug"]), chip(s["where"]), s["ability"], (" (also: %s)" % s["also"]) if s["also"] else ""))
        for g in p["groups"]: print('  Honorary group: "%s" allies, opened by %s [%s] %s' % (g["link"], name(g["slug"]), chip(g["where"]), g["ability"]))
        for sec in ("leaders", "supporting", "opposing"):
            for r in p[sec]:
                for e in r["effects"]:
                    print("  %s: %s [%s] %s" % (sec.capitalize(), name(r["slug"]), chip(e["where"]), e["ability"]))
                    for l in e["lines"]: print("      %s%s" % ("(context) " if l in e["context"] else "", l))
        for s in p["skipped"]: print("  Skipped: %s, %s: %s\n      %s" % (name(s["slug"]), s["ability"], s["line"], s["reason"]))
        print("  Often carried with: %s\n  Previous: %s · Next: %s" % (", ".join(p["related"]) or "none", p["prev"], p["next"]))
    for n in m["notes"]: print("\nNote: " + n)
    if m["problems"]:
        print("\nPROBLEMS (%d):" % len(m["problems"]))
        for p in m["problems"]: print("  · " + p)
        sys.exit(2)
    print("\nEvery line that names a link is placed or excepted.")

if __name__ == "__main__":
    main()
