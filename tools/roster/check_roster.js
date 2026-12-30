#!/usr/bin/env node
/* =====================================================================
   check_roster.js — Champions page rework, Phase 0 (2026-12-20)
   Checks data/roster.js against the Champion data files, the sheets, the
   images on disk, LINKS / TAGS and the universe lists. Plan: Project doc
   claude/champions-page-rework.md ("Tools").

   Run from anywhere:
     node tools/roster/check_roster.js
     node check_roster.js --root "S:/Champions Ultimate Edition" [--json out.json] [--strict] [--list]

   Result levels
     ERROR    something is wrong now (exit code 1)
     PENDING  a Phase 0 data change that hasn't been applied yet (universe on
              every entry, portrait dropped where the image doesn't exist).
              Exit code 1 only with --strict.
     WARN     worth knowing (size budget, stray files). Never fails the run.
   --list prints every item instead of the first 12 per check.
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? (args[i + 1] || '') : null; };
const ROOT = path.resolve(opt('--root') || path.join(__dirname, '..', '..'));
const STRICT = args.includes('--strict');
const LIST_ALL = args.includes('--list');
const JSON_OUT = opt('--json');

// The nine roles (champions.html role filter). Update here if a role is added. A summon may also be Adaptive (section 7f).
const ROLES = ['Summoner', 'Striker', 'Breaker', 'Defender', 'Blaster', 'Booster', 'Berserker', 'Plunderer', 'Healer'];
const BUDGET = { files: 150, bytes: 3 * 1024 * 1024 };

/* ---------- loading ---------- */
const ctx = { console };
ctx.window = ctx;
ctx.document = { addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
vm.createContext(ctx);
function load(rel, required) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) { if (required) throw new Error('Missing ' + rel + ' (is --root right? ' + ROOT + ')'); return false; }
  vm.runInContext(fs.readFileSync(abs, 'utf8'), ctx, { filename: rel });
  return true;
}
load('data/roster.js', true);
load('data/links.js', true);
load('data/tags.js', true);
load('lore/data/ambience.js', true);
load('lore/data/archive-index.js', true);

const ROSTER = ctx.ROSTER || [];
const LINKS = ctx.LINKS || {};
const TAGS = ctx.TAGS || {};
const AMB = ctx.ARCHIVE_AMBIENCE || {};
const IDX = ctx.ARCHIVE_INDEX || {};

const DATA_DIR = 'data/champions';
const dataFiles = fs.readdirSync(path.join(ROOT, DATA_DIR)).filter((f) => f.endsWith('.js') && !f.startsWith('_'));
const loadErrors = [];
for (const f of dataFiles) {
  try { load(DATA_DIR + '/' + f, true); } catch (e) { loadErrors.push(f + ': ' + e.message); }
}
const CH = ctx.CHAMPIONS || {};

// the summons' data files (data/summons/<slug>.js): kit, stats, tags. Their sheets and data/summons.js are written from them
const SUMMON_DIR = 'data/summons';
const summonFiles = fs.existsSync(path.join(ROOT, SUMMON_DIR)) ? fs.readdirSync(path.join(ROOT, SUMMON_DIR)).filter((f) => f.endsWith('.js') && !f.startsWith('_')) : [];
for (const f of summonFiles) {
  try { load(SUMMON_DIR + '/' + f, true); } catch (e) { loadErrors.push('summons/' + f + ': ' + e.message); }
}
const SUMMON = ctx.SUMMON_DATA || {};

// the items' data files (data/items/<slug>.js): type, universe, effect, tags, found on. Their sheets and data/items.js are written from them
const ITEM_DIR = 'data/items';
const itemFiles = fs.existsSync(path.join(ROOT, ITEM_DIR)) ? fs.readdirSync(path.join(ROOT, ITEM_DIR)).filter((f) => f.endsWith('.js') && !f.startsWith('_')) : [];
for (const f of itemFiles) {
  try { load(ITEM_DIR + '/' + f, true); } catch (e) { loadErrors.push('items/' + f + ': ' + e.message); }
}
if (fs.existsSync(path.join(ROOT, 'data/item-tags.js'))) { try { load('data/item-tags.js', true); } catch (e) { loadErrors.push('item-tags.js: ' + e.message); } }
const ITEM = ctx.ITEM_DATA || {};

/* ---------- exact-case file lookup (Windows forgives case, GitHub Pages doesn't) ---------- */
const dirCache = new Map();
function entries(absDir) {
  if (!dirCache.has(absDir)) { try { dirCache.set(absDir, fs.readdirSync(absDir)); } catch (e) { dirCache.set(absDir, null); } }
  return dirCache.get(absDir);
}
// → 'ok' | 'case' (exists, but a segment differs in case) | 'missing'
function lookup(rel) {
  const parts = rel.replace(/\\/g, '/').split('/').filter(Boolean);
  let dir = ROOT, caseOff = false;
  for (const p of parts) {
    const list = entries(dir);
    if (!list) return 'missing';
    if (list.includes(p)) { dir = path.join(dir, p); continue; }
    const alt = list.find((n) => n.toLowerCase() === p.toLowerCase());
    if (!alt) return 'missing';
    caseOff = true; dir = path.join(dir, alt);
  }
  return caseOff ? 'case' : 'ok';
}
function actualCase(rel) {
  const parts = rel.split('/').filter(Boolean); let dir = ROOT; const out = [];
  for (const p of parts) { const list = entries(dir) || []; const a = list.find((n) => n.toLowerCase() === p.toLowerCase()) || p; out.push(a); dir = path.join(dir, a); }
  return out.join('/');
}

/* ---------- results ---------- */
const checks = [];
function check(level, title, items, note) { checks.push({ level, title, count: items.length, items, note: note || '' }); }

/* 0. roster.js itself */
{
  const dup = [], bad = [], seen = new Set();
  ROSTER.forEach((r, i) => {
    const at = '#' + (i + 1) + ' ' + (r.slug || '?');
    if (seen.has(r.slug)) dup.push(at); seen.add(r.slug);
    ['slug', 'name', 'role'].forEach((k) => { if (!r[k]) bad.push(at + ': no ' + k); });
    if (r.role && !ROLES.includes(r.role)) bad.push(at + ': unknown role "' + r.role + '"');
  });
  check('ERROR', 'roster.js: duplicate slugs', dup);
  check('ERROR', 'roster.js: missing fields or unknown roles', bad);
  check('ERROR', 'Data files that failed to load', loadErrors);
}

const finished = ROSTER.filter((r) => r.finished);
const bySlug = Object.fromEntries(ROSTER.map((r) => [r.slug, r]));

/* 1. every finished entry has a data file and a sheet (exact case), and the reverse */
{
  const noData = [], noSheet = [], caseRefs = [];
  for (const r of finished) {
    const d = DATA_DIR + '/' + r.slug + '.js', s = 'champions/' + r.slug + '.html';
    const ld = lookup(d), ls = lookup(s);
    if (ld === 'missing') noData.push(r.slug); else if (ld === 'case') caseRefs.push(d + ' → on disk: ' + actualCase(d));
    if (ls === 'missing') noSheet.push(r.slug); else if (ls === 'case') caseRefs.push(s + ' → on disk: ' + actualCase(s));
    if (!CH[r.slug] && ld !== 'missing') noData.push(r.slug + ' (file exists but defines no CHAMPIONS["' + r.slug + '"])');
  }
  check('ERROR', 'Finished entries with no data file', noData);
  check('ERROR', 'Finished entries with no sheet (champions/<slug>.html)', noSheet);

  const strayData = Object.keys(CH).filter((s) => !bySlug[s] || !bySlug[s].finished)
    .map((s) => s + (bySlug[s] ? ' (in roster.js but not finished: true)' : ' (not in roster.js)'));
  check('ERROR', 'Data files whose Champion is not a finished roster entry', strayData);

  const sheets = (entries(path.join(ROOT, 'champions')) || []).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
  const straySheets = sheets.filter((s) => !(bySlug[s] && bySlug[s].finished));
  check('WARN', 'Sheets in champions/ with no finished roster entry', straySheets);

  // Script and image references inside each finished sheet stub, in exact case.
  for (const r of finished) {
    const s = 'champions/' + r.slug + '.html';
    if (lookup(s) === 'missing') continue;
    const html = fs.readFileSync(path.join(ROOT, actualCase(s)), 'utf8');
    const re = /\b(?:src|href)="([^"#?:]+)"/g; let m;
    while ((m = re.exec(html))) {
      const ref = m[1]; if (/^(?:https?|mailto|data)/.test(ref) || ref.startsWith('//')) continue;
      const rel = path.posix.normalize(path.posix.join('champions', ref));
      if (rel.startsWith('..')) continue;
      const lk = lookup(rel);
      if (lk === 'case') caseRefs.push(s + ': ' + ref + ' → on disk: ' + actualCase(rel));
      else if (lk === 'missing' && /\.(js|css)$/.test(rel)) caseRefs.push(s + ': ' + ref + ' (missing)');
    }
  }
  check('ERROR', 'References whose file name differs in case from the file on disk (or a missing script/CSS)', caseRefs);

  // Every stub loads js/term-tips.js (the box a term opens, shared with the item and summon sheets since 2026-12-24) once,
  // after data/statuses.js, which it reads, and before js/champion-sheet.js, which hands it what the other terms say.
  const noTips = [];
  for (const r of finished) {
    const s = 'champions/' + r.slug + '.html';
    if (lookup(s) === 'missing') continue;
    const html = fs.readFileSync(path.join(ROOT, actualCase(s)), 'utf8');
    const srcs = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]*)"/g)].map((m) => m[1]);
    const tips = srcs.indexOf('../js/term-tips.js'), sheet = srcs.indexOf('../js/champion-sheet.js'), data = srcs.indexOf('../data/statuses.js');
    if (tips < 0) noTips.push(s + ': no <script src="../js/term-tips.js"></script> (its terms open no box)');
    else if (srcs.lastIndexOf('../js/term-tips.js') !== tips) noTips.push(s + ': loads js/term-tips.js twice');
    else if (sheet >= 0 && tips > sheet) noTips.push(s + ': loads js/term-tips.js after js/champion-sheet.js (it goes on the line before)');
    else if (data < 0 || data > tips) noTips.push(s + ': loads js/term-tips.js before data/statuses.js');
    if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html)) noTips.push(s + ': does not end with one </html> (cut short, or badly merged)');
  }
  check('ERROR', 'Champion stubs that do not load js/term-tips.js on the line before js/champion-sheet.js, or are cut short', noTips);
}

/* 2. role, name, realName, universe, portrait agree between roster.js and the data files */
{
  const diffs = [], pendingUni = [];
  for (const r of finished) {
    const c = CH[r.slug]; if (!c) continue;
    for (const k of ['role', 'name', 'realName', 'portrait']) {
      const a = r[k] === undefined ? '' : r[k], b = c[k] === undefined ? '' : c[k];
      if (a !== b) diffs.push(r.slug + '.' + k + ': roster "' + a + '" · data "' + b + '"');
    }
    if (r.universe === undefined) pendingUni.push(r.slug + ' → ' + (c.universe || '(none in data file either)'));
    else if (r.universe !== c.universe) diffs.push(r.slug + '.universe: roster "' + r.universe + '" · data "' + c.universe + '"');
    if (!c.universe) diffs.push(r.slug + ': data file has no universe');
  }
  check('ERROR', 'roster.js and data files disagree', diffs);
  check('PENDING', 'Finished entries with no universe in roster.js yet (copy from the data file)', pendingUni);
  const unplaced = ROSTER.filter((r) => !r.finished && !r.universe).map((r) => r.slug);
  check('PENDING', 'Placeholders with no universe yet (they go in the "Not placed in a universe yet" shelf)', unplaced);
}

/* 3. every link and tag on a data file is in LINKS / TAGS */
{
  const badLinks = [], badTags = [], dupes = [];
  for (const s of Object.keys(CH)) {
    const c = CH[s];
    (c.links || []).forEach((l) => { if (!LINKS[l]) badLinks.push(s + ': "' + l + '"'); });
    (c.tags || []).forEach((t) => { if (!TAGS[t]) badTags.push(s + ': "' + t + '"'); });
    const d1 = (c.links || []).filter((x, i, a) => a.indexOf(x) !== i), d2 = (c.tags || []).filter((x, i, a) => a.indexOf(x) !== i);
    if (d1.length) dupes.push(s + ' links: ' + d1.join(', '));
    if (d2.length) dupes.push(s + ' tags: ' + d2.join(', '));
  }
  check('ERROR', 'Links not in data/links.js', badLinks);
  check('ERROR', 'Tags not in data/tags.js', badTags);
  check('WARN', 'Links or tags listed twice on one Champion', dupes);
}

/* 4. every universe id is known */
const KNOWN = new Map();
(IDX.universes || []).forEach((u) => KNOWN.set(u.id, { title: u.title, color: u.color, src: 'archive-index' }));
(AMB.universes || []).forEach((u) => { const k = KNOWN.get(u.id) || {}; KNOWN.set(u.id, { title: k.title || u.title, color: k.color || u.color, src: k.src ? k.src + '+ambience' : 'ambience' }); });
{
  const unknown = [];
  for (const s of Object.keys(CH)) if (CH[s].universe && !KNOWN.has(CH[s].universe)) unknown.push(s + ' (data file): ' + CH[s].universe);
  ROSTER.forEach((r) => { if (r.universe && !KNOWN.has(r.universe)) unknown.push(r.slug + ' (roster.js): ' + r.universe); });
  check('ERROR', 'Unknown universe ids', unknown);
  const noLook = [...KNOWN].filter(([, v]) => !v.title || !v.color).map(([id, v]) => id + ' (title ' + (v.title ? 'ok' : 'missing') + ', colour ' + (v.color ? 'ok' : 'missing') + ')');
  check('ERROR', 'Universes with no title or colour in either list (a universe pill needs both)', noLook);
  const used = new Set([...Object.values(CH).map((c) => c.universe), ...ROSTER.map((r) => r.universe)].filter(Boolean));
  const ambIds = new Set((AMB.universes || []).map((u) => u.id));
  const noAmb = [...used].filter((u) => !ambIds.has(u));
  check('WARN', 'Universes in use with no ARCHIVE_AMBIENCE entry (no emblem, backdrop or track; add a library-only entry)', noAmb);
}

/* 5. portraits: exact case, and only where the image exists */
{
  const caseP = [], missingFinished = [], missingPlaceholder = [];
  const imgRefs = [];
  ROSTER.forEach((r) => { if (r.portrait) imgRefs.push([r.slug, 'roster.js', r.portrait, r.finished]); });
  for (const s of Object.keys(CH)) {
    const c = CH[s];
    if (c.portrait) imgRefs.push([s, 'data file', c.portrait, true]);
    (c.forms || []).forEach((f) => { if (f.portrait) imgRefs.push([s, 'form ' + f.id, f.portrait, true]); });
    (c.costumes || []).forEach((k) => { if (k.img) imgRefs.push([s, 'costume ' + k.name, k.img, true]); });
  }
  for (const [slug, where, ref, fin] of imgRefs) {
    const lk = lookup(ref);
    if (lk === 'case') caseP.push(slug + ' (' + where + '): ' + ref + ' → on disk: ' + actualCase(ref));
    else if (lk === 'missing') {
      if (where === 'roster.js' && !fin) missingPlaceholder.push(slug + ': ' + ref);
      else missingFinished.push(slug + ' (' + where + '): ' + ref);
    }
  }
  check('ERROR', 'Image references that differ in case from the file on disk', caseP);
  check('ERROR', 'Finished Champions whose image is missing', missingFinished);
  check('PENDING', 'Placeholders with a portrait that does not exist (drop the field, or add art: false)', missingPlaceholder);
  const withArt = ROSTER.filter((r) => !r.finished && r.portrait && lookup(r.portrait) !== 'missing').map((r) => r.slug);
  check('WARN', 'Placeholders that do have a portrait image (info: these will show art when Finished only is off)', withArt);
}

/* 6. champions.html (the hand-written page) — order and card data, until Phase 1 replaces it */
{
  const p = path.join(ROOT, 'champions.html');
  if (fs.existsSync(p)) {
    const html = fs.readFileSync(p, 'utf8');
    if (/class="champion-card"/.test(html)) {
      const cards = []; const re = /<a href="champions\/([^"]+)\.html" class="champion-card"([\s\S]*?)>/g; let m;
      const attr = (s, n) => { const x = new RegExp('data-' + n + '="([^"]*)"').exec(s); return x ? x[1].replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d))
        .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') : ''; };
      const diffList = (card, data) => { const a = card ? card.split(',') : [], b = data || [];
        const only1 = a.filter((x) => !b.includes(x)), only2 = b.filter((x) => !a.includes(x));
        return only1.length || only2.length ? (only1.length ? 'card only: ' + only1.join(', ') : '') + (only1.length && only2.length ? '; ' : '') + (only2.length ? 'data only: ' + only2.join(', ') : '') : 'same set, different order'; };
      while ((m = re.exec(html))) cards.push({ slug: m[1], name: attr(m[2], 'name'), realName: attr(m[2], 'realname'), role: attr(m[2], 'role'), links: attr(m[2], 'links'), tags: attr(m[2], 'tags') });
      const order = [], data = [], reordered = [];
      if (cards.length !== ROSTER.length) order.push('champions.html has ' + cards.length + ' cards, roster.js has ' + ROSTER.length);
      const n = Math.max(cards.length, ROSTER.length);
      for (let i = 0; i < n; i++) {
        const c = cards[i], r = ROSTER[i];
        if (!c || !r || c.slug !== r.slug) { order.push('#' + (i + 1) + ': card ' + (c ? c.slug : '—') + ' · roster ' + (r ? r.slug : '—')); continue; }
        for (const k of ['name', 'realName', 'role']) if ((c[k] || '') !== (r[k] || '')) data.push(r.slug + '.' + k + ': card "' + c[k] + '" · roster "' + (r[k] || '') + '"');
        const d = CH[r.slug];
        if (d) {
          for (const k of ['links', 'tags']) {
            if (c[k] === (d[k] || []).join(',')) continue;
            const why = diffList(c[k], d[k]);
            (why === 'same set, different order' ? reordered : data).push(r.slug + ': card ' + k + ' differ from the data file (' + why + ')');
          }
        } else if (c.links || c.tags) data.push(r.slug + ': placeholder card carries links/tags');
      }
      check('ERROR', 'champions.html card order vs roster.js', order.slice(0, 50));
      check('ERROR', 'champions.html cards vs roster.js / data files (name, realName, role, links, tags)', data);
      check('WARN', 'champions.html cards list the same links/tags as the data file in another order (filters unaffected; the new page uses the data-file order)', reordered);
    }
  }
}

/* 7. link pages (links/*.html), written whole by sync_link_pages.py. The lists are worked out here again from the data
      files, on purpose without link_model.py, so that a mistake there shows up as a difference. The one thing the two
      share is link_effects_exceptions.json: the answers for lines no rule can place.
      a. every effect line that names a link is placed by the rules or by an exception; access lines are in the usual words
      b. every page: frame, rail, members, honorary members, effect rows, word for word and in roster order */
{
  const EXC = 'tools/roster/link_effects_exceptions.json';
  const FIX = ' (run tools/roster/sync_link_pages.py --apply)';
  const unesc = (s) => s.replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&larr;/g, '←').replace(/&rarr;/g, '→').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const words = (h) => unesc(h.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
  const all = (re, s) => [...s.matchAll(re)], one = (re, s) => { const m = re.exec(s); return m ? unesc(m[1]) : ''; };
  const noPage = [], noLink = [], broken = [], members = [], rail = [], honor = [], effects = [], frame = [], bars = [], place = [], access = [], stale = [];
  const names = Object.keys(LINKS), order = ROSTER.filter((r) => CH[r.slug]).map((r) => r.slug);

  /* ---- a. the effect lines ---- */
  load('data/summons.js', true); load('data/image-credits.js', true);
  const exc = JSON.parse(fs.readFileSync(path.join(ROOT, EXC), 'utf8')), usedLine = new Set(), usedContext = new Set();
  const formName = (n) => { const m = /\(([^()]+)\)$/.exec(n); return m ? m[1] + ' form' : n; };
  // every ability of a Champion, in the order of their sheet: { chip, needs, form, leader, img, name, lines }
  const abilitiesOf = (slug) => {
    const c = CH[slug], out = [], push = (a, chip, more) => { if (a) out.push(Object.assign({ chip, name: a.name, lines: a.effects || [], form: null }, more)); };
    push(c.leader, 'Leader', { leader: true });
    (c.forms || []).forEach((f, n) => {
      const form = n ? formName(f.name) : null, k = f.kit || {}, lo = f.loadout || c.forms[0].loadout || {};
      const add = (a, chip) => push(a, chip + (form ? ' · ' + form : ''), { form, kit: true });
      const list = (arr, kind, on) => (arr || []).forEach((a, i) => { const at = on.indexOf(i); add(a, at < 0 ? 'Reserve ' + kind : kind === 'ULTIMATUM' ? kind : kind + ' ' + (at + 1)); });
      add(k.basic, 'Basic'); list(k.specials, 'Special', lo.specials || [0, 1, 2, 3]); add(k.corePassive, 'Core Passive');
      list(k.passives, 'Passive', lo.passives || [0, 1]); list(k.ultimatums, 'ULTIMATUM', [lo.ultimatum === undefined ? 0 : lo.ultimatum]);
    });
    (c.synergies || []).forEach((s) => (s.abilities || []).forEach((a) => {
      const w = bySlug[s.partner] || { name: s.partner };
      push(a, 'Synergy · w/ ' + w.name, { needs: 'With ' + w.name + ' on the team' + (w.finished ? '' : ' (not playable yet)') });
    }));
    (c.costumes || []).filter((k) => k.effect).forEach((k) => push({ name: k.effectName || k.name, effects: [k.effect] }, 'Costume · ' + k.name, { needs: 'With ' + (/^The /.test(k.name) ? '' : 'the ') + k.name + ' costume effect', img: k.img }));
    // a summon's lines count as its summoner's: the Champion whose `summons` lists it (data/summons/<slug>.js, since 2026-12-23)
    for (const id of c.summons || []) {
      const s = SUMMON[id]; if (!s) { stale.push('data/champions/' + slug + '.js lists the summon ' + id + ', which has no data/summons/' + id + '.js'); continue; }
      const k = s.kit || {};
      [k.basic].concat(k.specials || [], k.passives || []).forEach((a) => push(a, 'Summon · ' + s.name));
    }
    return out;
  };
  // which side of a line a link is on: 'ally', 'enemy' or null (the rules can't say)
  const sideOf = (t, link) => {
    if (/^(Cannot|Does not|Doesn't)\b/.test(t)) return null;
    const run = /"[^"]+"(?:(?:, | or | and |, or |, and )"[^"]+")*/g, sides = new Set(); let last = null;
    for (const m of t.matchAll(run)) {
      const noun = (/^\s+(allies|ally|enemies|enemy|Champions)\b/.exec(t.slice(m.index + m[0].length)) || [])[1];
      let side = noun ? (/^all/.test(noun) ? 'ally' : /^enem/.test(noun) ? 'enemy' : /\bagainst $/.test(t.slice(0, m.index)) ? 'enemy' : null)
        : /(?:are )also members of (?:either )?$/.test(t.slice(0, m.index)) ? last : null;
      if (noun) last = side;
      if (m[0].includes('"' + link + '"')) sides.add(side);
    }
    if (sides.size !== 1) return null;
    const side = [...sides][0], minus = /-\d[\d,]*%/.test(t);
    return (side === 'ally' && minus) || (side === 'enemy' && /-\d[\d,]*%[^.]*\bagainst\b/.test(t)) ? null : side;
  };
  const model = {}; names.forEach((n) => { model[n] = { leaders: [], supporting: [], opposing: [], honorary: [], groups: [] }; });
  const usual = 'can receive buffs granted to "X" allies (including Leader Abilities)';
  for (const slug of order) for (const a of abilitiesOf(slug)) a.lines.forEach((line, i) => {
    const t = line.replace(/\*/g, ''), at = bySlug[slug].name + ' · ' + a.name + ' (' + a.chip + '): ' + t;
    const named = [...new Set(all(/"([^"]+)"/g, t).map((m) => m[1]))].filter((n) => LINKS[n]);
    const own = /^(?:[^"]+, c|C)an receive buffs granted to "([^"]+)" allies \(including Leader Abilities\)\.$/.exec(t);
    const group = /^"([^"]+)" allies can receive buffs granted to "([^"]+)" allies \(including Leader Abilities(, persists even when defeated)?\)\.$/.exec(t);
    const target = own ? own[1] : group ? group[2] : null;
    if (/receiv\w*\b[^.]*\bbuffs\b/i.test(t) && /"/.test(t) && !target) { access.push(at); return; }
    if (target && !LINKS[target]) { access.push(at + ' · "' + target + '" is not a link'); return; }
    for (const link of named) {
      const e = exc.lines.findIndex((x) => x.champion === slug && x.ability === a.name && x.line === line && x.links.includes(link) && (x.form || null) === a.form);
      if (e >= 0) usedLine.add(e + '|' + link);
      if (!(e >= 0) && link === target) {
        if (own) { if ((CH[slug].links || []).includes(link)) access.push(at + ' · they already carry it'); model[link].honorary.push({ slug, a }); }
        else model[link].groups.push({ slug, a, link: group[1], stays: !!group[3] });
        continue;
      }
      const side = e >= 0 ? exc.lines[e].as : { ally: a.leader ? 'leaders' : 'supporting', enemy: 'opposing' }[sideOf(t, link)];
      if (!side) { place.push(at + ' · "' + link + '"'); continue; }
      if (side === 'skip') continue;
      const list = model[link][side]; let row = list.find((x) => x.slug === slug); if (!row) list.push(row = { slug, fx: [] });
      let fx = row.fx.find((x) => x.a === a); if (!fx) row.fx.push(fx = { a, at: new Set() });
      fx.at.add(i);
      exc.context.forEach((x, n) => { if (x.champion === slug && x.ability === a.name && x.line === line && x.links.includes(link)) { usedContext.add(n); x.with.forEach((w) => fx.at.add(a.lines.indexOf(w))); } });
    }
  });
  exc.lines.forEach((x, i) => x.links.forEach((l) => { if (!usedLine.has(i + '|' + l)) stale.push(EXC + ': ' + x.champion + ' · ' + x.ability + ' · "' + l + '": ' + x.line); }));
  exc.context.forEach((x, i) => { if (!usedContext.has(i)) stale.push(EXC + ' (context): ' + x.champion + ' · ' + x.ability); });

  /* ---- b. the pages ---- */
  load('data/site-nav.js', true);
  const navWant = (ctx.SITE_NAV || []).map((n) => '../' + n.href + '|' + n.label + '|' + (n.id === 'links' ? 'current' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
  const hasBackdrop = new Set((AMB.universes || []).filter((u) => u.backdrop).map((u) => u.id));
  const TITLE = { morality: 'Morality', team: 'Team', universe: 'Universe', species: 'Species', physiology: 'Physiology', mindset: 'Mindset', powertier: 'Power Tier', force: 'Force' };
  const carriers = {}; names.forEach((n) => { carriers[n] = order.filter((s) => (CH[s].links || []).includes(n)); });
  const pageOf = new Map();
  for (const name of names) {
    const href = LINKS[name].href, lk = lookup(href);
    if (pageOf.has(href)) noPage.push(name + ': shares ' + href + ' with ' + pageOf.get(href));
    pageOf.set(href, name);
    if (lk !== 'ok') noPage.push(name + ': ' + href + (lk === 'case' ? ' → on disk: ' + actualCase(href) : ''));
  }
  (entries(path.join(ROOT, 'links')) || []).filter((f) => f.endsWith('.html') && !pageOf.has('links/' + f)).forEach((f) => noLink.push('links/' + f));
  // an effect line on a page, back in the data's own markup
  const back = (h) => unesc(h.replace(/<\/?b>/g, '**').replace(/<\/?em>/g, '*').replace(/<[^>]*>/g, ''));
  const first = (page, have, want, list) => { if (have.join('\n') === want.join('\n')) return; let i = 0; while (have[i] === want[i]) i++; list.push(page + ': has "' + (have[i] || 'nothing') + '", should be "' + (want[i] || 'nothing') + '"'); };
  /* A status named in quotes on an effect row is the term the sheets draw (2026-12-25; tools/site/sync_summons.py, status_term()):
     its name and its tier's colour are in the page, and js/term-tips.js opens its box from data/statuses.js. A file that cannot
     be read here is reported by the check of the box itself, further down. */
  let ST7 = {}, TC7 = {};
  try { load('data/statuses.js', true); ST7 = ctx.STATUSES || {}; } catch (e) { /* reported below */ }
  try { TC7 = vm.runInNewContext('(' + /\bvar TIERS = (\{[^}]*\});/.exec(fs.readFileSync(path.join(ROOT, 'js/term-tips.js'), 'utf8'))[1] + ')'); } catch (e) { /* reported below */ }
  const termsWant = (l) => [...String(l).matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((n) => ST7[n]).map((n) => n + ' | ' + n + ' | ' + (TC7[ST7[n].tier] || '#9aa0ab'));
  const termsHave = (h) => { const st = all(/&quot;<span class="cs-term cs-term--status" tabindex="0" data-term="status" data-name="([^"]*)" style="--tc:([^"]*)">([^<]*)<\/span>&quot;/g, h);
    return st.map((a) => unesc(a[1]) + ' | ' + unesc(a[3]) + ' | ' + a[2]).concat((h.match(/\bcs-term\b(?!-)/g) || []).length !== st.length ? ['a term that is not written as the script writes it'] : []); };
  const PAGE_STYLES = ['../css/site.css', '../css/term-tips.css', '../css/link-page.css'], PAGE_SCRIPTS = ['../data/statuses.js', '../js/term-tips.js', '../js/site-page.js', '../lore/archive-shell.js'];
  for (const [href, name] of pageOf) {
    if (lookup(href) === 'missing') continue;
    const html = fs.readFileSync(path.join(ROOT, actualCase(href)), 'utf8'), L = LINKS[name], M = model[name], want = carriers[name];
    if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html) || !/<main id="main" tabindex="-1"[^>]*>[\s\S]*<\/main>/.test(html)) { broken.push(href + ': does not end with one </html>, or has no <main>'); continue; }
    const body = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    if (/class="(effect-card|section-title|empty)|Best Teams/.test(body)) broken.push(href + ': still has parts of the old layout');

    // the frame: category, universe (backdrop and music), stylesheets, the shell last, the site bar twice (wide, phone)
    const homes = [...new Set(want.map((s) => CH[s].universe))], uni = L.universe || (homes.length === 1 && hasBackdrop.has(homes[0]) ? homes[0] : 'multiversal');
    const tag = (/<body[^>]*>/.exec(html) || [''])[0], tagWant = '<body data-page="link" data-cat="' + L.category + '" data-universe="' + uni + '">';
    if (tag !== tagWant) frame.push(href + ': ' + (tag || 'no body tag') + ' · should be ' + tagWant);
    if (L.universe && !hasBackdrop.has(L.universe)) frame.push('data/links.js: ' + name + ' has universe "' + L.universe + '", which has no backdrop in ambience.js');
    // css/term-tips.css (a term and its box) between the site's styles and the page's own, which puts the term in front of its row's link;
    // data/statuses.js and js/term-tips.js (the box a status name opens) before js/site-page.js; the shell last
    first(href + ' stylesheets', all(/<link rel="stylesheet" href="([^"]*)">/g, html).map((m) => m[1]), PAGE_STYLES, frame);
    first(href + ' scripts', all(/<script src="([^"]*)"><\/script>/g, html).map((m) => m[1]), PAGE_SCRIPTS, frame);
    if (!/<script src="\.\.\/js\/site-page\.js"><\/script>\s*<script src="\.\.\/lore\/archive-shell\.js"><\/script>\s*<\/body>/.test(html)) frame.push(href + ': js/site-page.js and then lore/archive-shell.js should be the last things in the body');
    const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
      .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + (/aria-current=/.test(a[1]) ? 'current' : '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
    if (navs.length !== 2 || navs.some((n) => n !== navWant)) bars.push(href);

    // the rail: title, category, description, counts, roster link, related links, previous and next
    const peers = names.filter((n) => LINKS[n].category === L.category), at = peers.indexOf(name), near = {};
    names.forEach((n) => { const both = carriers[n].filter((s) => want.includes(s)).length; if (n !== name && both) near[n] = [both / (want.length + carriers[n].length - both), both]; });
    const related = Object.keys(near).sort((x, y) => near[y][0] - near[x][0] || near[y][1] - near[x][1] || names.indexOf(x) - names.indexOf(y)).slice(0, 6);
    const hon = [...new Set(M.honorary.map((h) => h.slug))], grp = M.groups.length ? M.groups.length + (M.groups.length === 1 ? ' link' : ' links') : '';
    const n = [want.length, [hon.length || !grp ? hon.length : '', grp].filter((x) => x !== '').join(' + '), M.leaders.length, M.supporting.length, M.opposing.length].map(String);
    const jump = ['members', 'honorary', 'leaders', 'supporting', 'opposing'];
    const goto = (x) => '../' + LINKS[x].href;
    const more = [...related.map((x) => goto(x) + ' ' + LINKS[x].category + ' ' + x), goto(peers[(at + peers.length - 1) % peers.length]) + ' ← ' + peers[(at + peers.length - 1) % peers.length], goto(peers[(at + 1) % peers.length]) + ' ' + peers[(at + 1) % peers.length] + ' →'];
    const counts = all(/<li>(<a href="#(\w+)">|<span class="zero">)[\s\S]*?<b>([^<]*)<\/b>/g, (/<ul class="counts">([\s\S]*?)<\/ul>/.exec(body) || ['', ''])[1]);
    first(href, [one(/<h1>([^<]*)<\/h1>/, body), words((/class="cat-chip"><i[^>]*>[^<]*<\/i>([^<]*)/.exec(body) || ['', ''])[1]), back((/<p class="link-desc">([\s\S]*?)<\/p>/.exec(body) || ['', ''])[1]),
      ...counts.map((m) => (m[2] || '') + ' ' + m[3]), ...all(/<a href="([^"]*)" class="roster-link/g, body).map((m) => m[1]),
      ...all(/<div class="more more--\w+">([\s\S]*?)<\/nav>/g, body).flatMap((m) => all(/<a href="([^"]*)"(?: class="link-pill" data-cat="(\w+)")?[^>]*>([\s\S]*?)<\/a>/g, m[1]).map((x) => x[1] + ' ' + (x[2] ? x[2] + ' ' : '') + words(x[3])))],
    [name, TITLE[L.category], L.desc, ...jump.map((j, i) => (n[i] === '0' ? '' : j) + ' ' + n[i]), ...(want.length ? ['../champions.html?link=' + encodeURIComponent(name)] : []), ...more, ...more], rail);
    jump.forEach((j, i) => { if (n[i] !== '0' && !body.includes(' id="' + j + '"')) rail.push(href + ': the count for ' + j + ' goes nowhere'); });

    // members
    const pic = (s) => '../' + (bySlug[s].portrait || ''), who = (s) => s + ' | ' + bySlug[s].name + ' | ' + bySlug[s].role + ' ' + bySlug[s].role;
    const block = (/<ul class="members">([\s\S]*?)<\/ul>/.exec(body) || ['', ''])[1];
    first(href, block.split('<li>').slice(1).map((x) => one(/champions\/([^"]+)\.html" class="champion-card"/, x) + ' | ' + one(/class="champion-name">([^<]*)/, x) + ' | ' + one(/data-role="([^"]*)"/, x) + ' ' + one(/data-role="[^"]*">([^<]*)/, x) + ' | ' + one(/<img src="([^"]*)"/, x) + ' | ' + one(/--accent:([^"]*)"/, x)),
      want.map((s) => who(s) + ' | ' + pic(s) + ' | ' + CH[s].colors.accent), members);
    if (/No Champion carries this link yet/.test(body) !== !want.length) members.push(href + ': the "No Champion carries this link yet" line is ' + (want.length ? 'there, but it has members' : 'missing'));

    // honorary members: one card per Champion with every source, then one per link that is let in
    const kit = (a) => (a.kit ? 'Kit · ' : '') + a.chip, needs = (a) => a.needs || (a.chip === 'Core Passive' ? 'Always active' : 'With ' + a.name + ' slotted');
    const honWant = hon.map((s) => { const src = M.honorary.filter((h) => h.slug === s); return ['../champions/' + s + '.html', bySlug[s].name, src.length === 1 && src[0].a.img ? '../' + src[0].a.img : pic(s), ...src.map((h) => kit(h.a) + ' / ' + h.a.name + ' / ' + needs(h.a))].join(' | '); })
      .concat(M.groups.map((g) => [goto(g.link), '“' + g.link + '” allies', pic(g.slug), kit(g.a) + ' / ' + g.a.name + ' / With ' + bySlug[g.slug].name + ' on the team and ' + g.a.name + ' slotted' + (g.stays ? ', even when defeated' : '') + '. Carriers of the link only.'].join(' | ')));
    const hb = (/id="honorary">([\s\S]*?)<\/section>/.exec(body) || ['', ''])[1];
    first(href, hb.split(/<li class="hon[^"]*">/).slice(1).map((x) => [one(/<a href="([^"]*)"/, x), one(/class="who"[^>]*>([^<]*)/, x), one(/<img src="([^"]*)"/, x),
      ...x.split('<p class="from">').slice(1).map((y) => one(/class="src[^"]*">([^<]*)/, y) + ' / ' + one(/class="ability">([^<]*)/, y) + ' / ' + one(/class="needs">([^<]*)/, y))].join(' | ')), honWant, honor);
    if (!!hb !== !!honWant.length) honor.push(href + ': the Honorary block is ' + (hb ? 'there with nothing in it' : 'missing'));
    M.honorary.forEach((h) => { if (h.a.img && !(ctx.IMAGE_CREDITS || {})[h.a.img]) honor.push(href + ': ' + h.a.img + ' has no credit in data/image-credits.js'); });

    // effect rows: every Champion, source, ability and line
    for (const sec of ['leaders', 'supporting', 'opposing']) {
      const b = (new RegExp('id="' + sec + '">[\\s\\S]*?<ul class="rows">([\\s\\S]*?)</ul>').exec(body) || ['', ''])[1];
      const have = b.split('<li class="row">').slice(1).flatMap((x) => [one(/champions\/([^"]+)\.html" class="who"/, x) + ' | ' + one(/class="who">([^<]*)/, x) + ' | ' + one(/data-role="([^"]*)"/, x) + ' ' + one(/data-role="[^"]*">([^<]*)/, x) + ' | ' + one(/<img src="([^"]*)"/, x),
        ...x.split('<div class="effect">').slice(1).flatMap((y) => [one(/class="src[^"]*">([^<]*)/, y) + ' / ' + one(/class="ability">([^<]*)/, y), ...all(/<p class="fx">([\s\S]*?)<\/p>/g, y).map((m) => back(m[1]))])]);
      const lines = M[sec].flatMap((r) => r.fx.flatMap((f) => [...f.at].sort((x, y) => x - y).map((i) => f.a.lines[i])));
      first(href + ' ' + sec, have, M[sec].flatMap((r) => [who(r.slug) + ' | ' + pic(r.slug), ...r.fx.flatMap((f) => [f.a.chip + ' / ' + f.a.name, ...[...f.at].sort((x, y) => x - y).map((i) => f.a.lines[i])])]), effects);
      // and each line's statuses: the term as the script writes it, a known status, its tier's colour; nothing else is a term
      first(href + ' ' + sec + ', the status terms', all(/<p class="fx">([\s\S]*?)<\/p>/g, b).flatMap((m) => termsHave(m[1]).map((t) => back(m[1]) + ' > ' + t)), lines.flatMap((l) => termsWant(l).map((t) => l + ' > ' + t)), effects);
    }
    if ((body.replace(/<p class="fx">[\s\S]*?<\/p>/g, '').match(/\bcs-term\b/g) || []).length) effects.push(href + ': has a term outside an effect line');
    all(/<span class="ln" data-cat="(\w+)">([^<]*)<\/span>/g, body).forEach((m) => { if (!LINKS[unesc(m[2])] || LINKS[unesc(m[2])].category !== m[1]) effects.push(href + ': "' + m[2] + '" has the wrong colour'); });
    if (/No Leader Ability, supporting effect or opposing effect/.test(body) !== !(M.leaders.length + M.supporting.length + M.opposing.length)) effects.push(href + ': the "no effect names this link" line is wrong');
  }
  /* ---- c. links.html, the index: written by the same script. One tile per link in the order of data/links.js, inside its
          category: the first carriers' portraits in roster order, the counts, the number of Leaders ---- */
  const index = [], indexFrame = [];
  {
    const INDEX = 'links.html', lk = lookup(INDEX), html = lk === 'ok' ? fs.readFileSync(path.join(ROOT, INDEX), 'utf8') : '';
    if (!html || (html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html) || !/<main id="main" tabindex="-1" class="railed index-page">[\s\S]*<\/main>/.test(html)) {
      index.push(INDEX + (html ? ': does not end with one </html>, or is not the page the script writes' : ': missing'));
    } else {
      const body = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
      const tag = (/<body[^>]*>/.exec(html) || [''])[0], tagWant = '<body data-page="links" data-universe="multiversal">';
      if (tag !== tagWant) indexFrame.push(INDEX + ': ' + (tag || 'no body tag') + ' · should be ' + tagWant);
      ['css/site.css', 'css/links-index.css'].filter((f) => !html.includes('<link rel="stylesheet" href="' + f + '">')).forEach((f) => indexFrame.push(INDEX + ': ' + f + ' is not loaded'));
      ['css/links-index.css', 'js/links-index.js', 'data/roster.js'].filter((f) => lookup(f) !== 'ok').forEach((f) => indexFrame.push(INDEX + ': ' + f + ' does not exist'));
      if (!/<script src="data\/roster\.js"><\/script>\s*<script src="js\/links-index\.js"><\/script>/.test(html)) indexFrame.push(INDEX + ': data/roster.js and then js/links-index.js (the search) should be loaded');
      if (/\bcs-term\b|term-tips\.|data\/statuses\.js/.test(html)) indexFrame.push(INDEX + ': has a term, or loads css/term-tips.css, js/term-tips.js or data/statuses.js (the index has no effect rows)');
      if (!/<script src="js\/site-page\.js"><\/script>\s*<script src="lore\/archive-shell\.js"><\/script>\s*<\/body>/.test(html)) indexFrame.push(INDEX + ': js/site-page.js and then lore/archive-shell.js should be the last things in the body');
      const barWant = (ctx.SITE_NAV || []).map((n) => n.href + '|' + n.label + '|' + (n.id === 'links' ? 'current' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
      const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
        .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + (/aria-current=/.test(a[1]) ? 'current' : '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
      if (navs.length !== 2 || navs.some((n) => n !== barWant)) indexFrame.push(INDEX + ': its site bar differs from data/site-nav.js');

      // the rail and the eight panels
      const cats = Object.keys(TITLE), inCat = (c) => names.filter((n) => LINKS[n].category === c);
      names.filter((n) => !TITLE[LINKS[n].category]).forEach((n) => index.push('data/links.js: ' + n + ' has category "' + LINKS[n].category + '", which has no panel'));
      first(INDEX + ' rail', [one(/<h1>([^<]*)<\/h1>/, body), words((/<p class="index-count">([\s\S]*?)<\/p>/.exec(body) || ['', ''])[1]),
        ...all(/<li><a href="#(\w+)" data-cat="(\w+)"><i[^>]*>(\w)<\/i><span>([^<]*)<\/span><b>(\d+)<\/b><\/a><\/li>/g, body).map((m) => m.slice(1).map(unesc).join(' '))],
        ['Links', names.length + ' links', ...cats.map((c) => [c, c, TITLE[c][0], TITLE[c], inCat(c).length].join(' '))], index);
      const secs = all(/<section class="panel index-sec" id="(\w+)" data-cat="(\w+)" aria-labelledby="h-(\w+)">\s*<div class="index-head"><i[^>]*>(\w)<\/i><h2 id="h-(\w+)">([^<]*)<\/h2><p>([^<]*)<\/p><\/div>\s*<ul class="tiles">([\s\S]*?)<\/ul>/g, body);
      first(INDEX + ' panels', secs.map((m) => m.slice(1, 8).map(unesc).join(' ')), cats.map((c) => [c, c, c, TITLE[c][0], c, TITLE[c], inCat(c).length + (inCat(c).length === 1 ? ' link' : ' links')].join(' ')), index);

      // the tiles
      const pic = (s) => bySlug[s].portrait || '';
      const tileWant = (name) => {
        const L = LINKS[name], M = model[name], want = carriers[name], n = want.length;
        const hon = [...new Set(M.honorary.map((h) => h.slug))], let_in = new Set([...hon, ...M.groups.flatMap((g) => carriers[g.link])]);
        return [L.href, name, L.category, TITLE[L.category][0], n ? n + (n === 1 ? ' member' : ' members') : 'Reserved', n ? '' : 'is-res',
          [hon.length ? '+' + hon.length + ' honorary' : '', M.groups.length ? '+' + M.groups.length + ' honorary link' + (M.groups.length === 1 ? '' : 's') : ''].filter(Boolean).join(', '),
          M.leaders.length ? M.leaders.length + (M.leaders.length === 1 ? ' Leader' : ' Leaders') : '',
          'carriers: ' + want.join(' '), 'honorary: ' + order.filter((s) => let_in.has(s) && !want.includes(s)).join(' '),
          'faces: ' + want.slice(0, 5).map(pic).join(' '), 'fill: ' + (n && n < 5 ? pic(want[n - 1]) : ''), n > 4 ? '+' + (n - 3) : '', n > 5 ? '+' + (n - 4) : ''].join(' | ');
      };
      const tileHave = (x) => {
        const strip = (/<span class="strip" aria-hidden="true">(.*)<\/span>\s*\n/.exec(x) || ['', ''])[1], imgs = all(/<img (class="fill" )?src="([^"]*)"/g, strip);
        return [one(/<a href="([^"]*)" class="link-tile/, x), one(/class="nm"><i[^>]*>[^<]*<\/i><span>([^<]*)<\/span>/, x), one(/^data-cat="(\w+)"/, x), one(/class="nm"><i[^>]*>([^<]*)<\/i>/, x),
          words((/<span class="n(?: res)?">([\s\S]*?)<\/span>/.exec(x) || ['', ''])[1]), one(/class="link-tile (is-res)"/, x), all(/class="hon-n">([^<]*)/g, x).map((m) => unesc(m[1])).join(', '),
          words((/<span class="lead-n">([\s\S]*?<\/span>)<\/span>/.exec(x) || ['', ''])[1]),
          'carriers: ' + one(/data-m="([^"]*)"/, x), 'honorary: ' + one(/data-h="([^"]*)"/, x),
          'faces: ' + imgs.filter((m) => !m[1]).map((m) => unesc(m[2])).join(' '), 'fill: ' + imgs.filter((m) => m[1]).map((m) => unesc(m[2])).join(' '),
          one(/class="more more--4">([^<]*)/, strip), one(/class="more more--5">([^<]*)/, strip)].join(' | ');
      };
      secs.forEach((m) => first(INDEX + ' ' + (TITLE[m[1]] || m[1]), m[8].split('<li ').slice(1).map(tileHave), inCat(m[1]).map(tileWant), index));
      const tiles = all(/class="link-tile/g, body).length;
      if (tiles !== names.length) index.push(INDEX + ': ' + tiles + ' tiles for ' + names.length + ' links');
    }
  }
  /* ---- d. champions.html: its frame and its site bar. The bar's styles are loaded on their own there (css/site-bar.css):
          css/site.css would change its cards ---- */
  const rosterFrame = [];
  {
    const PAGE = 'champions.html', html = lookup(PAGE) === 'ok' ? fs.readFileSync(path.join(ROOT, PAGE), 'utf8') : '';
    if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html)) rosterFrame.push(PAGE + (html ? ': does not end with one </html>' : ': missing'));
    else {
      const sheets = all(/<link rel="stylesheet" href="(css\/[^"]*)">/g, html).map((m) => m[1]).join(', ');
      if (sheets !== 'css/site-bar.css, css/champions-roster.css') rosterFrame.push(PAGE + ': loads ' + (sheets || 'no stylesheet of ours') + ' · should be css/site-bar.css, css/champions-roster.css');
      if (!/<script src="js\/champions-roster\.js"><\/script>\s*(?:<!--[\s\S]*?-->\s*)?<script src="js\/site-page\.js"><\/script>\s*(?:<!--[\s\S]*?-->\s*)?<script src="lore\/archive-shell\.js"><\/script>\s*<\/body>/.test(html)) rosterFrame.push(PAGE + ': js/champions-roster.js, js/site-page.js and lore/archive-shell.js should be the last things in the body, in that order');
      if (all(/<a class="skip-link" href="#main">/g, html).length !== 1 || all(/class="skip-link"/g, html).length !== 1 || all(/<main [^>]*id="main" tabindex="-1"/g, html).length !== 1) rosterFrame.push(PAGE + ': should have one skip link, to <main id="main" tabindex="-1">');
      if (/<body[^>]*data-page/.test(html)) rosterFrame.push(PAGE + ': data-page on <body> would make js/site-page.js replace the roster\'s ARCHIVE_PAGE_ENTRY');
      // Roster order is the only view (2026-12-23): one grid for the renderer to fill, no view switch, no shelves.
      if (all(/<div class="flat-grid card-grid" id="flat-grid"><\/div>/g, html).length !== 1 || /id="(shelves|view-universes|view-roster)"|class="view-switch"/.test(html)) rosterFrame.push(PAGE + ': should hold one empty grid (<div class="flat-grid card-grid" id="flat-grid">) and no view switch or shelves');
      const barWant = (ctx.SITE_NAV || []).map((n) => n.href + '|' + n.label + '|' + (n.id === 'champions' ? 'current' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
      const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
        .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + (/aria-current=/.test(a[1]) ? 'current' : '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
      if (navs.length !== 2 || navs.some((n) => n !== barWant)) rosterFrame.push(PAGE + ': its site bar differs from data/site-nav.js (run tools/site/sync_site_bar.py --apply)');
    }
    if (lookup('css/site-bar.css') !== 'ok') rosterFrame.push('css/site-bar.css does not exist');
    if (!/^@import url\("site-bar\.css"\);/m.test(fs.readFileSync(path.join(ROOT, 'css/site.css'), 'utf8'))) rosterFrame.push('css/site.css does not import site-bar.css: the link pages and links.html would lose the bar\'s styles');
  }
  /* ---- d2. The Champion sheets and the battlefield pages took the site bar on 2026-12-25 (tools/site/sync_site_bar.py stamps it;
          record: Project doc claude/site-bar-sheets-plan.md). A stub's bar is in the page; js/champion-sheet.js draws the sheet
          under it. The battlefield sheets are generated since 2026-12-27 (their frame: section 7i), battlefields.html since
          2026-12-29 (its frame: section 7j), and battlefield-template.html is gone. ---- */
  const barPages = [];
  {
    const navOf = (html) => all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
      .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + ((/aria-current="([^"]*)"/.exec(a[1]) || [])[1] || '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
    const barOf = (up, section, page) => (ctx.SITE_NAV || []).map((n) => up + n.href + '|' + n.label + '|' + (n.id === section ? (n.href === page ? 'page' : 'true') : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
    const whole = (html) => (html.match(/<\/html>/g) || []).length === 1 && /<\/html>\s*$/.test(html);
    const common = (page, html, up, section) => {
      const navs = navOf(html);
      if (navs.length !== 2 || navs.some((n) => n !== barOf(up, section, page))) barPages.push(page + ': its site bar differs from data/site-nav.js (run tools/site/sync_site_bar.py --apply)');
      if (all(/<a class="skip-link" href="#main">/g, html).length !== 1 || all(/class="skip-link"/g, html).length !== 1) barPages.push(page + ': should have one skip link, to #main');
      if (!new RegExp('<body[^>]*>\\r?\\n<!-- SITE BAR: ').test(html)) barPages.push(page + ': the site bar should be the first thing in <body>');
      if (/<body[^>]*data-page/.test(html)) barPages.push(page + ': data-page on <body> would make js/site-page.js take over ARCHIVE_PAGE_ENTRY');
    };
    const stubs = fs.existsSync(path.join(ROOT, 'champions')) ? fs.readdirSync(path.join(ROOT, 'champions')).filter((f) => /\.html$/.test(f)).sort() : [];
    for (const f of stubs) {
      const page = 'champions/' + f, html = fs.readFileSync(path.join(ROOT, page), 'utf8');
      if (!whole(html)) { barPages.push(page + ': does not end with one </html>'); continue; }
      first(page + ' stylesheets', all(/<link rel="stylesheet" href="([^"]*)">/g, html).map((m) => m[1]), ['../css/site-bar.css', '../css/synergies.css', '../css/champion-sheet.css'], barPages);
      common(page, html, '../', 'champions');
      if (!/<script src="\.\.\/js\/champion-sheet\.js"><\/script>\r?\n<script src="\.\.\/js\/site-page\.js"><\/script>\r?\n<script src="\.\.\/lore\/archive-shell\.js"><\/script>/.test(html)) barPages.push(page + ': js/champion-sheet.js, js/site-page.js and lore/archive-shell.js should follow each other, in that order');
      if (/id="main"/.test(html)) barPages.push(page + ': has an id="main" of its own (js/champion-sheet.js writes the sheet\'s <main id="main">)');
    }
    if (stubs.length) {
      const js = fs.readFileSync(path.join(ROOT, 'js/champion-sheet.js'), 'utf8'), css = fs.readFileSync(path.join(ROOT, 'css/champion-sheet.css'), 'utf8');
      if (all(/<main class="cs-right" id="main" tabindex="-1">/g, js).length !== 1) barPages.push('js/champion-sheet.js: should write one <main class="cs-right" id="main" tabindex="-1"> (the skip link\'s target)');
      if (!/siteBar \? siteBar\.nextSibling : document\.body\.firstChild/.test(js)) barPages.push('js/champion-sheet.js: should put the sheet after the site bar, not before it');
      for (const m of all(/\{([^{}]*position:\s*sticky[^{}]*)\}/g, css)) { const z = /z-index:\s*(-?\d+)/.exec(m[1]); if (z && +z[1] >= 30) barPages.push('css/champion-sheet.css: something sticky has z-index ' + z[1] + ' (30 or more lies over the site bar\'s open menu)'); }
    }
  }
  /* ---- e. index.html, the home page: written whole by tools/site/sync_home.py from data/home.js and the data files. What it
          should say is worked out here again, without that script: the menu (data/site-nav.js, in order, in its two groups) with
          every count, the featured Champion (finished, with a backdrop of their own, both images credited or said to be
          uncredited), the Archive pages (each built), and a credit for every image the page shows ---- */
  const home = [], homeFrame = [];
  {
    const PAGE = 'index.html', HFIX = ' (run tools/site/sync_home.py --apply)', html = lookup(PAGE) === 'ok' ? fs.readFileSync(path.join(ROOT, PAGE), 'utf8') : '';
    ['data/home.js', 'data/items.js', 'data/statuses.js'].forEach((f) => { try { load(f, true); } catch (e) { home.push(f + ': ' + e.message); } });
    const H = ctx.HOME || {}, NAV = ctx.SITE_NAV || [], CR = ctx.IMAGE_CREDIT;
    if (!html || (html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html) || /\r/.test(html) || !/<main id="main" tabindex="-1" class="railed home">[\s\S]*<\/main>\s*<footer class="home-foot">[\s\S]*<\/footer>/.test(html)) {
      home.push(PAGE + (html ? ': does not end with one </html>, has Windows line endings, or is not the page the script writes' + HFIX : ': missing'));
    } else {
      // the frame
      const tag = (/<body[^>]*>/.exec(html) || [''])[0], tagWant = '<body data-page="home" data-universe="multiversal">';
      if (tag !== tagWant) homeFrame.push(PAGE + ': ' + (tag || 'no body tag') + ' · should be ' + tagWant);
      const sheets = all(/<link rel="stylesheet" href="(css\/[^"]*)">/g, html).map((m) => m[1]).join(', ');
      if (sheets !== 'css/site.css, css/home.css') homeFrame.push(PAGE + ': loads ' + (sheets || 'no stylesheet of ours') + ' · should be css/site.css, css/home.css');
      ['css/home.css', 'js/site-page.js', 'lore/archive-shell.js'].filter((f) => lookup(f) !== 'ok').forEach((f) => homeFrame.push(PAGE + ': ' + f + ' does not exist'));
      if (!/<script src="js\/site-page\.js"><\/script>\s*<script src="lore\/archive-shell\.js"><\/script>\s*<\/body>/.test(html) || all(/<script/g, html).length !== 2) homeFrame.push(PAGE + ': js/site-page.js and then lore/archive-shell.js should be its only scripts, the last things in the body (the page needs no script of its own)');
      if (all(/<h1[ >]/g, html).length !== 1 || all(/<a class="skip-link" href="#main">/g, html).length !== 1) homeFrame.push(PAGE + ': should have one h1 and one skip link');
      const barWant = NAV.map((n) => n.href + '|' + n.label + '||' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');       // no section is the current one here
      const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
        .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + (/aria-current=/.test(a[1]) ? 'current' : '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
      if (navs.length !== 2 || navs.some((n) => n !== barWant) || !/<a class="site-brand wm" href="index\.html"[^>]* aria-current="page">/.test(html)) homeFrame.push(PAGE + ': its site bar differs from data/site-nav.js, or marks a section as current (run tools/site/sync_site_bar.py --apply)');

      const body = html.slice(html.indexOf('<main'), html.indexOf('</footer>'));
      const file = (rel) => !!rel && lookup(rel) === 'ok';
      const credit = (rel) => (CR && CR.get(rel) ? words(CR.html(rel).replace(/&middot;/g, '·')) : 'Artist uncredited');
      const page = (rel) => { if (!file(rel)) return ''; const t = fs.readFileSync(path.join(ROOT, rel), 'utf8'); if ((t.match(/<\/html>/g) || []).length !== 1) { home.push(rel + ': does not end with one </html>, so it can\'t be counted'); return ''; } return t; };
      const n = (k, one, many) => k + ' ' + (k === 1 ? one : many);

      // 1. the menu: data/site-nav.js in order, in its two groups, each row with its count
      const stories = (IDX.pages || []).filter((p) => p.type === 'story' && p.status === 'built').length;
      const memories = (IDX.pages || []).filter((p) => p.type === 'memory' && (p.status === 'built' || p.status === 'legacy')).length;
      try { if (!Array.isArray(ctx.BATTLEFIELD_ROSTER)) load('data/battlefield-roster.js', false); } catch (e) { /* the battlefield checks (7f2) say what is wrong with it */ }
      const fieldLines = Array.isArray(ctx.BATTLEFIELD_ROSTER) ? ctx.BATTLEFIELD_ROSTER : [];
      try { if (!Array.isArray(ctx.ENEMY_ROSTER)) load('data/enemy-roster.js', false); } catch (e) { /* the enemy checks (7h) say what is wrong with it */ }
      const enemyLines = Array.isArray(ctx.ENEMY_ROSTER) ? ctx.ENEMY_ROSTER : [];
      const COUNT = {
        champions: finished.length + ' of ' + ROSTER.length + ' finished', links: n(names.length, 'link', 'links'),
        items: n(Object.keys(ctx.ITEMS || {}).length, 'item', 'items'), summons: n(Object.keys(ctx.SUMMONS || {}).length, 'summon', 'summons'),
        enemies: enemyLines.filter((r) => r && r.finished === true).length + ' of ' + enemyLines.length + ' finished',      // data/enemy-roster.js, never enemies.html
        battlefields: fieldLines.filter((r) => r && r.finished === true).length + ' of ' + fieldLines.length + ' finished',      // data/battlefield-roster.js, never battlefields.html (part 4)
        artifacts: n(all(/class="artifact artifact--/g, page('artifacts.html')).length, 'artifact', 'artifacts'),
        catechism: n(Object.keys(ctx.STATUSES || {}).length, 'status effect', 'status effects'),
        archive: n(stories, 'story', 'stories') + ' · ' + n(memories, 'Memory', 'Memories'),
      };
      const GROUP = [['game', 'The Game'], ['story', 'The Story']];
      NAV.filter((x) => !GROUP.some((g) => g[0] === x.group)).forEach((x) => home.push('data/site-nav.js: ' + x.id + ' has no group (game or story), so the home page\'s menu leaves it out'));
      const menuWant = GROUP.flatMap(([g, title]) => ['## ' + title, ...NAV.filter((x) => x.group === g).map((x) => [x.href, x.id, x.label, COUNT[x.id] || '', /^lore/.test(x.href) ? 'no-swap' : ''].join(' | '))]);
      const menuHave = all(/<h2 class="menu-h">([^<]*)<\/h2>\s*<ul class="menu">([\s\S]*?)<\/ul>/g, body).flatMap((m) => ['## ' + unesc(m[1]), ...all(/<a class="sec-row" href="([^"]*)" data-sec="([^"]*)"( data-no-swap)?>[\s\S]*?<span class="sec-name">([^<]*)<\/span>(?:<span class="sec-count">([\s\S]*?)<\/span>)?<\/a><\/li>/g, m[2])
        .map((a) => [a[1], a[2], unesc(a[4]), words(a[5] || ''), a[3] ? 'no-swap' : ''].join(' | '))]);
      first(PAGE + ' menu', menuHave, menuWant, home);

      // 2. the pitch: the universes are counted (three are named)
      const worlds = new Set(finished.map((r) => r.universe)).size, lead = words((/<p class="lead">([\s\S]*?)<\/p>/.exec(body) || ['', ''])[1]);
      if (!lead.includes(' and ' + (worlds - 3) + ' more universes ')) home.push(PAGE + ': the pitch should count ' + (worlds - 3) + ' more universes (' + worlds + ' have a finished Champion) · it says "' + lead.slice(0, 70) + '…"');
      if (!/There is no game to download\./.test(lead) || !/<span class="status-chip">Pre-release<\/span>/.test(body)) home.push(PAGE + ': the pitch should say plainly that there is no game, with the Pre-release chip');

      // 3. the featured Champion
      const r = bySlug[H.champion], c = CH[H.champion], st = (AMB.champions || {})[H.champion];
      if (!r || !r.finished || !c) home.push('data/home.js: champion "' + H.champion + '" is not a finished Champion');
      else if (!st || !st.backdrop) home.push('data/home.js: ' + r.name + ' has no backdrop of their own in lore/data/ambience.js (champions)');
      else {
        const form = H.form ? (c.forms || []).find((f) => f.id === H.form && f.kind === 'transformation') : null, own = (form && (st.forms || {})[H.form]) || {};
        if (H.form && !form) home.push('data/home.js: ' + r.name + ' has no transformation with the id "' + H.form + '"');
        const F = {
          name: form ? form.name : r.name, href: 'champions/' + r.slug + '.html' + (form ? '#form-' + form.id : ''), portrait: (form && form.portrait) || r.portrait,
          accent: (form && form.colors && form.colors.accent) || (c.colors || {}).accent || '', tagline: (form && form.tagline) || (c.bio || {}).tagline || '',
          backdrop: own.backdrop || st.backdrop, focus: H.focus || (own.backdrop ? own.focus : st.focus) || '50% 30%',
        };
        const v = (c.release || {}).version || '', key = (s) => (s.match(/\d+/g) || []).map(Number), later = (a, b) => { for (let i = 0; i < 3; i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0); return false; };
        const release = v === 'v1.0.0' ? 'Launch · v1.0.0' : (IDX.current && !later(key(v), key(IDX.current)) ? 'Added in ' : 'Coming in ') + v;
        const uni = (IDX.universes || []).concat(AMB.universes || []).find((u) => u.id === r.universe) || {}, emblem = ((AMB.universes || []).find((u) => u.id === r.universe) || {}).emblem || '';
        [[F.portrait, 'portrait'], [F.backdrop, 'backdrop']].forEach(([rel, what]) => { if (!file(rel)) home.push('data/home.js: ' + F.name + '\'s ' + what + ' (' + rel + ') does not exist'); });
        const stage = (/<section class="stage"[\s\S]*?<\/section>/.exec(body) || [''])[0], g = (re) => { const m = re.exec(stage); return m ? unesc(m[1]) : ''; };
        const ink = g(/--ink:(#[0-9a-f]{6})/), lum = (h) => { const k = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4))); return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2]; };
        first(PAGE + ' featured Champion',
          [g(/<h2>([^<]*)<\/h2>/), g(/<p class="real">([^<]*)<\/p>/), g(/data-role="([^"]*)"/), words((/<span class="uni-badge">([\s\S]*?)<\/span>/.exec(stage) || ['', ''])[1]), g(/<span class="uni-badge"><img src="([^"]*)"/), g(/<span class="rel-badge">([^<]*)<\/span>/),
            g(/<p class="stage-tag">([^<]*)<\/p>/), g(/<a class="btn btn--accent" href="([^"]*)"/), g(/<div class="stage-portrait"><img src="([^"]*)"/), g(/background-image:url\('([^']*)'\)/), g(/background-position:([^"]*)"/), g(/--accent:(#[0-9a-fA-F]{6})/),
            g(/<p class="stage-credit">([^<]*)<\/p>/), g(/<span class="pc">([^<]*)<\/span>/), g(/<a class="btn" href="champions\.html">([^<]*)<\/a>/)],
          [F.name, r.realName, r.role, uni.title || r.universe, emblem, release, F.tagline, F.href, F.portrait, F.backdrop, F.focus, F.accent, credit(F.backdrop), credit(F.portrait), 'All ' + finished.length + ' Champions'], home);
        if (!ink || (Math.max(lum(ink), lum('#0d0e11')) + 0.05) / (Math.min(lum(ink), lum('#0d0e11')) + 0.05) < 4.5) home.push(PAGE + ': the Champion\'s name colour (' + (ink || 'none') + ') is under 4.5:1 on the card');
        if (H.side !== undefined && H.side !== 'left' && H.side !== 'right') home.push('data/home.js: side is "left" or "right"');
        if (/data-side="right"/.test(stage) !== (H.side === 'right')) home.push(PAGE + ': the card is on the wrong side for data/home.js');

        // 4. the Archive pages: each built, in the order of data/home.js
        const picks = Array.isArray(H.archive) ? H.archive : [], byId = Object.fromEntries((IDX.pages || []).map((p) => [p.id, p]));
        if (!picks.length || picks.length > 5 || new Set(picks).size !== picks.length) home.push('data/home.js: archive should list one to five different Archive pages');
        picks.forEach((id) => { const p = byId[id]; if (!p || p.status !== 'built' || !file(p.path)) home.push('data/home.js: "' + id + '" is not a built Archive page'); });
        const built = picks.map((id) => byId[id]).filter((p) => p && p.status === 'built');
        const title = (p) => { const u = (IDX.universes || []).concat(AMB.universes || []).find((x) => x.id === p.universe); return u ? u.title : p.half === 'entwined' ? 'Worlds Entwined' : 'The Archive'; };
        first(PAGE + ' Archive tiles', all(/<li><a class="story-tile" href="([^"]*)" data-no-swap[^>]*>(?:<img src="([^"]*)"[^>]*>|<i class="ltr"[^>]*>[^<]*<\/i>)<span><small>([^<]*)<\/small><strong>([^<]*)<\/strong>/g, body).map((m) => [m[1], m[2] || 'no icon', unesc(m[3]), unesc(m[4])].join(' | ')),
          built.map((p) => [p.path, p.icon || 'no icon', title(p), p.title].join(' | ')), home);
        built.filter((p) => p.icon && !file(p.icon)).forEach((p) => home.push('data/home.js: ' + p.title + '\'s icon (' + p.icon + ') does not exist'));
        if (words((/<div class="index-head">[\s\S]*?<p>([\s\S]*?)<\/p>/.exec(body) || ['', ''])[1]) !== n(stories, 'story', 'stories') + ' written · ' + n(memories, 'Memory', 'Memories')) home.push(PAGE + ': "From The Archive" should say ' + stories + ' stories written · ' + memories + ' Memories');

        // 5. every image the page shows is in "Art on this page", with the words data/image-credits.js gives it
        const back = ((AMB.universes || []).find((u) => u.id === 'multiversal') || {}).backdrop || '';
        const art = [['Page backdrop', back], [F.name + ' (portrait)', F.portrait], [F.name + ' (backdrop)', F.backdrop]].concat(emblem ? [[(uni.title || r.universe) + ' (emblem)', emblem]] : [], built.filter((p) => p.icon).map((p) => [p.title + ' (icon)', p.icon]));
        const list = (/<details class="art-credits">([\s\S]*?)<\/details>/.exec(body) || ['', ''])[1];
        first(PAGE + ' art credits', all(/<li><b>([^<]*)<\/b> <span[^>]*>([^<]*)<\/span><\/li>/g, list).map((m) => unesc(m[1]) + ': ' + unesc(m[2])), art.map(([label, rel]) => label + ': ' + credit(rel)), home);
        if (!list.includes('<span>' + art.length + ' credits</span>')) home.push(PAGE + ': "Art on this page" should count ' + art.length + ' credits');
        const shown = new Set(all(/<img src="([^"]*)"/g, body).map((m) => m[1]).concat(all(/url\('([^']*)'\)/g, body).map((m) => m[1])));
        [...shown].filter((s) => !art.some((a) => a[1] === s)).forEach((s) => home.push(PAGE + ': shows ' + s + ' without a credit in "Art on this page"'));
      }
    }
  }
  /* ---- 7f. the summons (summons pages rework, 2026-12-23): the data files, data/summons.js, every sheet and summons.html.
          Worked out here on its own: it must never share code with tools/site/sync_summons.py ---- */
  const sumOwner = [], sumData = [], sumIndex = [], sumFrame = [], sumSheet = [], sumArt = [], sumPageFrame = [], sumPage = [], tipsFrame = [];
  const itemData = [], itemMakers = [], itemElsewhere = [], itemIndex = [], itemFrame = [], itemSheet = [], itemArt = [], itemCase = [], itemPageFrame = [], itemPage = [];
  const bfRoster = [], bfFiles = [], bfTables = [], bfOwn = [], bfPages = [], bfArt = [], bfKinds = [], bfFrame = [], bfSheet = [], bfIndexFrame = [], bfIndex = [];
  const enemyRoster = [], enemyData = [], enemyFrame = [], enemySheet = [], enemyArt = [], enemyDraft = [], enemyPageFrame = [], enemyPage = [];
  {
    const FIXS = ' (run tools/site/sync_summons.py --apply)';
    if (fs.existsSync(path.join(ROOT, 'data/summon-tags.js'))) load('data/summon-tags.js', true);
    const STAGS = ctx.SUMMON_TAGS || {}, CRD = ctx.IMAGE_CREDIT;
    const SROLES = ROLES.concat(['Adaptive']);                                   // Adaptive: a role only a summon has
    const STAT = [['maxHp', 'MAX HP'], ['atk', 'ATK'], ['mag', 'MAG'], ['heal', 'HEAL'], ['def', 'DEF'], ['res', 'RES'], ['acc', 'ACC'], ['crit', 'CRIT'], ['critRate', 'CRIT RATE'], ['spd', 'SPD'], ['eva', 'EVA'], ['size', 'SIZE']];
    const VITAL = [['maxEn', 'MAX EN'], ['maxSta', 'MAX STA'], ['regen', 'REGEN']], PCT = { acc: 1, crit: 1, critRate: 1, eva: 1, regen: 1 };
    const CATS = [['Movement', '#2dd4bf'], ['Mitigation', '#60a5fa'], ['Affliction', '#f87171'], ['Empowerment', '#fbbf24'], ['Offense', '#fb923c'], ['Utility', '#a78bfa']];
    const LCOL = { morality: '#e0524f', team: '#4a9cf0', universe: '#a66ef7', species: '#47bf77', physiology: '#e2608c', mindset: '#efb73f', powertier: '#22b4cf', force: '#7477f3' };
    const METAF = [['type', 'Type'], ['target', 'Target'], ['energy', 'Energy'], ['cooldown', 'Cooldown'], ['range', 'Range'], ['cost', 'Cost']];
    const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const day = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? MON[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : (iso || ''); };
    const un = (s) => unesc(s.replace(/&#x27;/g, "'").replace(/&middot;/g, '·'));
    const txt = (h) => un(h.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
    const marks = (h) => un(h.replace(/<\/?strong>/g, '**').replace(/<\/?em>/g, '*').replace(/<[^>]*>/g, ''));   // a line on a sheet, back in the data's own markup
    const bare = (t) => String(t).replace(/\*/g, '');
    /* A status named in quotes on a summon or item sheet is the term a Champion sheet draws (sheet tooltips, 2026-12-24):
       js/term-tips.js opens its box from data/statuses.js. The page holds only the name and its tier's colour, so a status
       that is added, renamed or changes tier asks for a sync. The tier colours are js/term-tips.js's. */
    try { load('data/statuses.js', true); } catch (e) { tipsFrame.push('data/statuses.js: ' + e.message); }
    const STATUS = ctx.STATUSES || {};
    const TIERS = (() => {
      const read = (rel, re, parse) => { if (lookup(rel) !== 'ok') { tipsFrame.push(rel + ' does not exist'); return null; }
        const m = re.exec(fs.readFileSync(path.join(ROOT, rel), 'utf8')); if (!m) { tipsFrame.push(rel + ': its table of tier colours was not found'); return null; }
        try { return parse(m[1]); } catch (e) { tipsFrame.push(rel + ': its table of tier colours could not be read'); return null; } };
      const js = read('js/term-tips.js', /\bvar TIERS = (\{[^}]*\});/, (t) => vm.runInNewContext('(' + t + ')')), py = read('tools/site/sync_summons.py', /^TIER_COLORS = (\{[^}]*\})/m, JSON.parse);
      const flat = (o) => Object.keys(o).sort().map((k) => k + ' ' + o[k]).join(', ');
      if (js && py && flat(js) !== flat(py)) tipsFrame.push('tools/site/sync_summons.py: TIER_COLORS (' + flat(py) + ') differs from js/term-tips.js (' + flat(js) + ')');
      if (js) [...new Set(Object.keys(STATUS).map((n) => STATUS[n].tier))].filter((t) => !/^#[0-9a-f]{6}$/i.test(js[t] || '')).forEach((t) => tipsFrame.push('js/term-tips.js: no colour for the tier "' + t + '"'));
      if (js) { const t = fs.readFileSync(path.join(ROOT, 'js/term-tips.js'), 'utf8');
        if (!/window\.TermTips = \{/.test(t) || !/builders\.status = function/.test(t) || !/\}\)\(\);\s*$/.test(t)) tipsFrame.push('js/term-tips.js: cut short, or without TermTips or its status box'); }
      if (!Object.keys(STATUS).length) tipsFrame.push('data/statuses.js defines no statuses');
      // the styles (2026-12-25): css/term-tips.css holds the term and the box; css/champion-sheet.css imports it before any rule
      // (an @import after a rule is ignored), which is how Champion, item and summon sheets get it; link pages load it themselves
      if (lookup('css/term-tips.css') !== 'ok') tipsFrame.push('css/term-tips.css does not exist: no term is marked and the box has no style');
      else { const c = fs.readFileSync(path.join(ROOT, 'css/term-tips.css'), 'utf8'), strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '');
        ['.cs-term--status {', '.cs-term:focus-visible {', '.cs-term-tip {', '.cs-term-tip[hidden] {', '.cs-term-tip.is-pinned {', '.cs-tt-head {', '.cs-tt-sub {', '.cs-tt-body {', '.cs-tt-go {'].filter((r) => !c.includes(r)).forEach((r) => tipsFrame.push('css/term-tips.css: no rule ' + r.slice(0, -2)));
        if ((strip(c).match(/\{/g) || []).length !== (strip(c).match(/\}/g) || []).length || !/\}\s*$/.test(c)) tipsFrame.push('css/term-tips.css: cut short');
        if (/var\(--(?!tc\b|c\b|tt\b)/.test(strip(c))) tipsFrame.push('css/term-tips.css: reads a variable of the page it is on (only --tc, --c and --tt are its own): a link page does not have the sheets\u2019 tokens, and the box\u2019s grey text would be under 4.5:1 with a Champion sheet\u2019s --dim');
        const sheetCss = lookup('css/champion-sheet.css') === 'ok' ? strip(fs.readFileSync(path.join(ROOT, 'css/champion-sheet.css'), 'utf8')) : '';
        if (!/^\s*@import url\("term-tips\.css"\);/.test(sheetCss)) tipsFrame.push('css/champion-sheet.css does not import term-tips.css before its first rule: Champion, item and summon sheets lose the term\u2019s and the box\u2019s styles');
        if (/\.cs-term(?:-tip|--status)?\s*[{,:[]|\.cs-tt-/.test(sheetCss)) tipsFrame.push('css/champion-sheet.css has a rule for a term or the box again: those live in css/term-tips.css'); }
      return js || {};
    })();
    // what an effect line's quoted names should be on the page, and what the page has: each status (name, the words shown,
    // its tier's colour), then each link. A name that is both is a status, as on a Champion sheet
    const quotedWant = (l) => { const q = [...l.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      return q.filter((n) => STATUS[n]).map((n) => '  status: ' + n + ' | ' + n + ' | ' + (TIERS[STATUS[n].tier] || '#9aa0ab'))
        .concat(q.filter((n) => LINKS[n] && !STATUS[n]).map((n) => '  link: ../' + LINKS[n].href + ' | ' + n + ' | ' + LCOL[LINKS[n].category])); };
    // a summary or a paragraph of a description (2026-12-25): its statuses are terms as on an effect line, and nothing else is
    // (a link's name stays plain words there), so a link written into one is a difference
    const proseWant = (l) => [...String(l).matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((n) => STATUS[n]).map((n) => '  status: ' + n + ' | ' + n + ' | ' + (TIERS[STATUS[n].tier] || '#9aa0ab'));
    const quotedHave = (li) => { const st = all(/<span class="cs-term cs-term--status" tabindex="0" data-term="status" data-name="([^"]*)" style="--tc:([^"]*)">([^<]*)<\/span>/g, li),
      ln = all(/<a class="cs-term cs-term--link" href="([^"]*)" style="--c:([^"]*)">([^<]*)<\/a>/g, li), n = (li.match(/\bcs-term\b(?!-)/g) || []).length;
      return st.map((a) => '  status: ' + un(a[1]) + ' | ' + un(a[3]) + ' | ' + a[2]).concat(ln.map((a) => '  link: ' + a[1] + ' | ' + un(a[3]) + ' | ' + a[2]),
        n !== st.length + ln.length ? ['  a term that is not written as the script writes it'] : []); };
    // a term anywhere else on a sheet (the quote, the changelog, a panel): only effect lines, the summary and the description have them
    const strayTerm = (html) => /\bcs-term\b(?!-)/.test(html.replace(/<ul class="cs-ab-effects">[\s\S]*?<\/ul>/g, '').replace(/<p class="(?:cs-tagline|it-desc)">[\s\S]*?<\/p>/g, '').replace(/<details class="ss-more">[\s\S]*?<\/details>/g, ''));
    const SHEET_SCRIPTS = ['../data/statuses.js', '../js/term-tips.js', '../js/site-page.js', '../lore/archive-shell.js'];   // a summon or item sheet's, in this order
    const num = (k, v) => (typeof v === 'string' ? v.replace(/x/g, '×') : Number(v).toLocaleString('en-US') + (PCT[k] ? '%' : ''));
    const metaOf = (a) => METAF.filter((m) => a[m[0]] != null && a[m[0]] !== '').map((m) => m[1] + ': ' + a[m[0]]).join(' · ');
    const ver = (v) => (String(v).match(/\d+/g) || []).map(Number);
    const out = (v) => { if (!IDX.current) return true; const a = ver(v), b = ver(IDX.current); for (let i = 0; i < Math.max(a.length, b.length); i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0); } return false; };
    const catOf = (t) => (TAGS[t] || STAGS[t] || {}).category;
    Object.keys(STAGS).forEach((t) => {
      if (TAGS[t]) sumData.push('data/summon-tags.js: "' + t + '" is in data/tags.js too');
      if (!CATS.some((c) => c[0] === STAGS[t].category) || !STAGS[t].def) sumData.push('data/summon-tags.js: "' + t + '" needs one of the six categories and a definition');
    });
    const uniLink = {}; names.forEach((n) => { if (LINKS[n].category === 'universe' && LINKS[n].universe) uniLink[LINKS[n].universe] = n; });
    const uniTitle = (u) => ((IDX.universes || []).concat(AMB.universes || []).find((x) => x.id === u && x.title) || {}).title || u;

    // who summons what, in roster order
    const owner = {}, sOrder = [];
    for (const slug of order) for (const id of CH[slug].summons || []) {
      if (owner[id]) { sumOwner.push(id + ': listed in `summons` by both ' + owner[id] + ' and ' + slug); continue; }
      owner[id] = slug;
      if (SUMMON[id]) sOrder.push(id);     // one without a data file is reported with the effect lines, above
    }
    Object.keys(SUMMON).filter((id) => !owner[id]).forEach((id) => sumOwner.push('data/summons/' + id + '.js: no finished Champion lists this summon in `summons`'));
    summonFiles.filter((f) => !SUMMON[f.slice(0, -3)]).forEach((f) => sumOwner.push('data/summons/' + f + ': defines no SUMMON_DATA["' + f.slice(0, -3) + '"] (the key is the file\'s name)'));

    // a summon's own abilities, and its summoner's Leader Ability and kit as their sheet labels and colours them
    const ownKit = (s) => { const k = s.kit || {}, o = []; if (k.basic) o.push(['basic', 'Basic', 'basic', k.basic]);
      (k.specials || []).forEach((a, i) => o.push(['specials', 'Special ' + (i + 1), 'special' + (i + 1), a])); (k.passives || []).forEach((a, i) => o.push(['passives', 'Passive ' + (i + 1), i ? 'passive' : 'corePassive', a])); return o; };
    const theirKit = (c) => {
      const o = [], col = c.colors || {}, pick = (f, k) => (f.colors && f.colors[k]) || col[k] || col.accent || '#9aa0ab';
      if (c.leader) o.push(['Leader', col.leader || col.accent || '#9aa0ab', c.leader]);
      (c.forms || []).forEach((f, n) => {
        const k = f.kit || {}, lo = f.loadout || c.forms[0].loadout || {}, tail = n ? ' · ' + formName(f.name) : '';
        const list = (arr, on, label, key, res, numbered) => { arr = arr || []; on.forEach((i, x) => o.push([label + (numbered ? ' ' + (x + 1) : '') + tail, pick(f, key(x + 1)), arr[i]]));
          arr.forEach((a, i) => { if (!on.includes(i)) o.push([label + ' — Reserve' + tail, pick(f, res), a]); }); };
        const sp = k.specials || [], pa = k.passives || [], ul = k.ultimatums || [];
        if (k.basic) o.push(['Basic' + tail, pick(f, 'basic'), k.basic]);
        list(sp, lo.specials || sp.slice(0, 4).map((_, i) => i), 'Special', (x) => 'special' + x, 'reserveSpecial', true);
        if (k.corePassive) o.push(['Core Passive' + tail, pick(f, 'corePassive'), k.corePassive]);
        list(pa, lo.passives || pa.slice(0, 2).map((_, i) => i), 'Passive', () => 'passive', 'reservePassive', true);
        list(ul, lo.ultimatum != null ? [lo.ultimatum] : (ul.length ? [0] : []), 'ULTIMATUM', () => 'ultimatum', 'reserveUltimatum', ul.length > 1);
      });
      return o;
    };
    // what a card says: its line, then each effect line, then each link a line names
    const cardWant = (full, color, name, slot, a, lines) => ['ability: ' + [full ? 'full' : 'half', color, name, slot, metaOf(a)].join(' | ')].concat(...lines.map((l) => ['  line: ' + l]
      .concat(quotedWant(l))));

    const wantIndex = {}, onPage = [];
    sOrder.forEach((id, pos) => {
      const s = SUMMON[id], slug = owner[id], r = bySlug[slug], c = CH[slug], at = 'data/summons/' + id + '.js: ', bad = (m) => sumData.push(at + m);
      /* 1. the data file */
      if (s.slug !== id) bad('slug should be \'' + id + '\'');
      ['name', 'subtitle', 'role', 'duration', 'art', 'summary', 'quote'].forEach((k) => { if (typeof s[k] !== 'string' || !s[k].trim()) bad('no ' + k); });
      if (!SROLES.includes(s.role)) bad('unknown role "' + s.role + '"');
      if (!['Persistent', 'Temporary'].includes(s.duration)) bad('duration is Persistent or Temporary');
      if (/\.\s*$/.test(s.summary || '')) bad('summary ends with a full stop (the sheet adds it)');
      if (!Array.isArray(s.description) || !s.description.length) bad('description is a list of paragraphs');
      const st = s.stats || {}, vi = s.vitals || {};
      Object.keys(st).filter((k) => !STAT.some((x) => x[0] === k)).forEach((k) => bad('unknown stat "' + k + '"'));
      Object.keys(vi).filter((k) => !VITAL.some((x) => x[0] === k)).forEach((k) => bad('unknown vital "' + k + '"'));
      Object.entries(Object.assign({}, st, vi)).forEach(([k, v]) => { if (k !== 'size' && typeof v !== 'number') bad(k + ' should be a plain number'); });
      if (!/^\d+x\d+$/.test(st.size || '')) bad('stats.size should read like \'1x1\'');
      const tags = s.tags || [];
      tags.filter((t) => !catOf(t)).forEach((t) => bad('the tag "' + t + '" is in neither data/tags.js nor data/summon-tags.js'));
      if (new Set(tags).size !== tags.length) bad('a tag is listed twice');
      if (STAGS.Mount && !!s.mount !== tags.includes('Mount')) bad('`mount: true` and the Mount tag go together');
      const kit = ownKit(s);
      if (!kit.length || kit.some((x) => !x[3].name || !(x[3].effects || []).length)) bad('every ability needs a name and effects, and the kit at least one ability');
      (s.changelog || []).forEach((e) => { if (!e.version || !/^\d{4}-\d{2}-\d{2}$/.test(e.date || '')) bad('a changelog entry needs a version and a date like 2027-04-28');
        if ((e.changes || []).some((x) => x.type === 'release')) bad('the release is not a changelog entry: it is the badge'); });
      if (s.art && lookup(s.art) !== 'ok') bad(s.art + (lookup(s.art) === 'case' ? ' → on disk: ' + actualCase(s.art) : ' does not exist'));
      else if (s.art && !(CRD && CRD.get(s.art))) sumArt.push(s.name + ': ' + s.art);
      const colors = Object.assign({}, c.colors, s.colors), rel = s.release || c.release || {};
      if (!/^#[0-9a-fA-F]{6}$/.test(colors.accent || '')) bad('no accent colour (the summoner\'s colors.accent)');
      if (!rel.version) bad('no release (the summoner\'s `release`)');
      const uni = r.universe || c.universe, link = uniLink[uni];
      if (!link) bad('no Universe link in data/links.js for the summoner\'s universe (' + uni + ')');
      const named = theirKit(c).map(([slot, color, a]) => ({ slot, color, a, lines: (a.effects || []).filter((e) => bare(e).includes(s.name)) })).filter((x) => x.lines.length);
      if (!named.some((x) => x.lines.some((e) => /\bSummons\b/.test(bare(e))))) bad('no ability of ' + r.name + ' has a line that says it Summons "' + s.name + '"');

      /* 2. its line in data/summons.js */
      const href = 'summons/' + id + '.html';
      wantIndex[id] = { name: s.name, img: s.art, href, source: r.name, desc: s.role + ' · ' + st.size + ' · ' + s.summary };
      // what summons.html says of it (read further down)
      const caller = named.find((x) => x.lines.some((e) => /\bSummons\b/.test(bare(e))));
      onPage.push({ id, s, slug, r, uni, tags, accent: colors.accent, href, own: !!((AMB.champions || {})[slug] || {}).backdrop, ability: caller ? caller.slot + ' · ' + caller.a.name : '',
        stats: [...STAT, ...VITAL].filter(([k]) => (k in st) || (k in vi)).map(([k, lab]) => lab + ' | ' + num(k, k in st ? st[k] : vi[k])),
        credit: CRD && CRD.get(s.art) ? txt(CRD.html(s.art)) : 'Artist uncredited' });

      /* 3. its sheet */
      if (lookup(href) !== 'ok') { sumSheet.push(href + ' does not exist' + FIXS); return; }
      const html = fs.readFileSync(path.join(ROOT, href), 'utf8');
      if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html) || html.includes('\r')) { sumSheet.push(href + ': does not end with one </html>, or has Windows line endings'); return; }
      const tag = (/<body[^>]*>/.exec(html) || [''])[0], tagWant = '<body class="entity-sheet summon-sheet" data-page="summon" data-universe="' + uni + '" data-champion="' + slug + '" data-summon="' + id + '" style="--accent:' + colors.accent + '">';
      if (tag !== tagWant) sumFrame.push(href + ': ' + (tag || 'no body tag') + ' · should be ' + tagWant);
      first(href + ' stylesheets', all(/<link rel="stylesheet" href="([^"]*)">/g, html).map((m) => m[1]), ['../css/site-bar.css', '../css/champion-sheet.css', '../css/entity-sheet.css', '../css/summon-sheet.css'], sumFrame);
      first(href + ' scripts', all(/<script\b([^>]*)>/g, html).map((m) => (/src="([^"]*)"/.exec(m[1]) || ['', 'a script written in the page'])[1]), SHEET_SCRIPTS, sumFrame);
      if (/<style\b/.test(html)) sumFrame.push(href + ': has a <style> of its own');
      if (!/<\/script>\s*<\/body>\s*<\/html>\s*$/.test(html)) sumFrame.push(href + ': the shell should be the last thing in the body');
      const barWant = (ctx.SITE_NAV || []).map((n) => '../' + n.href + '|' + n.label + '|' + (n.id === 'summons' ? 'current' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
      const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
        .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + (/aria-current=/.test(a[1]) ? 'current' : '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
      if (navs.length !== 2 || navs.some((n) => n !== barWant)) sumFrame.push(href + ': its site bar differs from data/site-nav.js');
      if (!/<main class="cs-right" id="main" tabindex="-1">/.test(html) || (html.match(/<h1\b/g) || []).length !== 1) sumFrame.push(href + ': needs <main class="cs-right" id="main" tabindex="-1"> and one h1');

      // what the data says the page says, top to bottom
      const prev = SUMMON[sOrder[(pos + sOrder.length - 1) % sOrder.length]], next = SUMMON[sOrder[(pos + 1) % sOrder.length]];
      const have1 = [...STAT, ...VITAL].filter(([k]) => (k in st) || (k in vi)), lacks = [...STAT, ...VITAL].filter(([k]) => !(k in st) && !(k in vi)).map((x) => x[1]);
      const want = ['title: ' + s.name + ' — Champions Ultimate Edition', 'crumb: ../index.html | Home', 'crumb: ../summons.html | Summons', 'crumb: here | ' + s.name,
        'prev: ../summons/' + prev.slug + '.html | Previous summon: ' + prev.name + ' | ../' + prev.art + ' | ' + prev.name, 'count: ' + (pos + 1) + ' / ' + sOrder.length,
        'next: ../summons/' + next.slug + '.html | Next summon: ' + next.name + ' | ../' + next.art + ' | ' + next.name,
        'art: ../' + s.art + ' | ' + s.name, 'credit: ' + (CRD && CRD.get(s.art) ? txt(CRD.html(s.art)) : 'Artist uncredited'),
        'panel: Summoned by', 'by: ../champions/' + slug + '.html | ../' + r.portrait + ' | ' + r.name + ' | ' + r.role + ' · ' + uniTitle(uni), 'panel: Stats']
        .concat(have1.map(([k, lab]) => 'stat: ' + lab + ' | ' + num(k, k in st ? st[k] : vi[k])))
        .concat(s.copiesStats ? ['note: Every other stat and vital is the copied Champion’s.'] : lacks.length ? ['note: Has no ' + (lacks.length > 1 ? lacks.slice(0, -1).join(', ') + ' or ' + lacks[lacks.length - 1] : lacks[0]) + '.'] : [])
        .concat(link ? ['panel: Links', 'pill: ../' + LINKS[link].href + ' | ' + link + ' | ' + LCOL.universe] : [])
        .concat(tags.length ? ['panel: Tags'] : [], ...CATS.filter(([cat]) => tags.some((t) => catOf(t) === cat)).map(([cat, col]) => ['tags: ' + cat + ' | ' + col].concat(tags.filter((t) => catOf(t) === cat).map((t) => 'tag: ' + t + ' | ' + ((TAGS[t] || STAGS[t]).def || '')))))
        .concat(['name: ' + s.name, 'subtitle: ' + s.subtitle, 'badge: cs-role | ' + s.role, 'badge: ss-duration | ' + s.duration], s.mount ? ['badge: ss-mount | Mount · how riding works → | ../catechism.html#mounting'] : [],
          ['badge: cs-release' + (rel.version !== 'v1.0.0' && out(rel.version) ? ' is-upcoming' : '') + ' | ' + (rel.version === 'v1.0.0' ? 'Launch · v1.0.0' : (out(rel.version) ? 'Coming in ' : 'Added in ') + rel.version) + ' | ' + day(rel.date),
            'summary: ' + s.summary + '.'], proseWant(s.summary), ['quote: “' + s.quote + '”'], ...(s.description || []).map((p) => ['description: ' + p].concat(proseWant(p))), ['kit: Combat Kit Fixed kit — summons don’t swap abilities'])
        .concat(...[['basic', 'Basic Ability (Unique)'], ['specials', 'Special Abilities'], ['passives', 'Passive Abilities']].map(([g, label]) => { const mine = kit.filter((x) => x[0] === g);
          return mine.length ? ['group: ' + label].concat(...mine.map(([, slot, ck, a]) => cardWant(mine.length === 1, colors[ck] || colors.accent, a.name, slot, a, a.effects || []))) : []; }))
        .concat(named.length ? ['group: In ' + r.name + '’s kit'].concat(...named.map((x) => cardWant(named.length === 1, x.color, x.a.name, x.slot, x.a, x.lines))) : [])
        .concat((s.changelog || []).length ? ['panel: Changelog'] : [], ...(s.changelog || []).map((e) => ['log: ' + e.version + ' | ' + day(e.date)]
          .concat((e.changes || []).map((x) => 'change: ' + x.type + ' | ' + ({ buff: 'Buff', nerf: 'Nerf', rework: 'Rework' }[x.type] || x.type) + ' | ' + x.text), e.rationale ? ['why: ' + e.rationale] : [])));

      // what the page says, read in the order it is written
      const at2 = (re, s2) => (re.exec(s2) || [])[1] || '';
      const READ = [
        [/<title>([\s\S]*?)<\/title>/g, (m) => ['title: ' + txt(m[1])]],
        [/<ol class="cs-crumbs">([\s\S]*?)<\/ol>/g, (m) => all(/<li>([\s\S]*?)<\/li>/g, m[1]).map((x) => 'crumb: ' + (at2(/href="([^"]*)"/, x[1]) || 'here') + ' | ' + txt(x[1]))],
        [/<a class="cs-pn-btn is-(prev|next)" rel="(prev|next)" href="([^"]*)" aria-label="([^"]*)">[\s\S]*?<img class="cs-pn-face" src="([^"]*)"[^>]*>[\s\S]*?<span class="cs-pn-name">([^<]*)<\/span><\/span><\/a>/g,
          (m) => [(m[1] === m[2] ? m[1] : 'prev/next mixed') + ': ' + m[3] + ' | ' + un(m[4]) + ' | ' + m[5] + ' | ' + un(m[6])]],
        [/<span class="cs-pn-count">([^<]*)<\/span>/g, (m) => ['count: ' + m[1]]],
        [/<div class="cs-portrait character-image no-anim"><img src="([^"]*)" alt="([^"]*)" class="is-on"><\/div>/g, (m) => ['art: ' + m[1] + ' | ' + un(m[2])]],
        [/<div class="cs-credit cs-portrait-credit">([\s\S]*?)<\/div><\/div>/g, (m) => ['credit: ' + txt(m[1])]],
        [/<h2 class="cs-panel-title">([^<]*)<\/h2>/g, (m) => ['panel: ' + un(m[1])]],
        [/<a class="cs-ent" href="([^"]*)"><span class="cs-ent-icon"><img src="([^"]*)" alt=""><\/span><span class="cs-ent-text"><span class="cs-ent-name">([^<]*)<\/span>\s*<span class="cs-ent-desc">([^<]*)<\/span>/g, (m) => ['by: ' + m[1] + ' | ' + m[2] + ' | ' + un(m[3]) + ' | ' + un(m[4])]],
        [/<div class="cs-stat"><dt>([^<]*)<\/dt><dd>([^<]*)<\/dd><\/div>/g, (m) => ['stat: ' + m[1] + ' | ' + m[2]]],
        [/<p class="ss-quiet">([\s\S]*?)<\/p>/g, (m) => ['note: ' + txt(m[1])]],
        [/<a class="cs-pill" style="--c:([^"]*)" href="([^"]*)">([^<]*)<\/a>/g, (m) => ['pill: ' + m[2] + ' | ' + un(m[3]) + ' | ' + m[1]]],
        [/<div class="cs-tag-group" style="--c:([^"]*)"><div class="cs-tag-cat">([^<]*)<\/div>/g, (m) => ['tags: ' + m[2] + ' | ' + m[1]]],
        [/<span class="cs-pill"(?: title="([^"]*)")?>([^<]*)<\/span>/g, (m) => ['tag: ' + un(m[2]) + ' | ' + un(m[1] || '')]],
        [/<h1 class="name cs-name">([\s\S]*?)<\/h1>/g, (m) => ['name: ' + txt(m[1])]],
        [/<p class="cs-real">([\s\S]*?)<\/p>/g, (m) => ['subtitle: ' + txt(m[1])]],
        [/<(span|a) class="cs-badge ([^"]*)"((?: [a-z]+="[^"]*")*)>([\s\S]*?)<\/\1>/g, (m) => ['badge: ' + m[2] + ' | ' + txt(m[4]) + (/ (?:title|href)="/.test(m[3]) ? ' | ' + un(at2(/(?:title|href)="([^"]*)"/, m[3])) : m[2].startsWith('cs-release') ? ' | ' : '')]],
        [/<p class="cs-tagline">([\s\S]*?)<\/p>/g, (m) => ['summary: ' + marks(m[1])].concat(quotedHave(m[1]))],
        [/<blockquote class="cs-quote">([\s\S]*?)<\/blockquote>/g, (m) => ['quote: ' + marks(m[1])]],
        [/<details class="ss-more"><summary class="cs-btn">Read full description<\/summary>([\s\S]*?)<\/details>/g, (m) => [].concat(...all(/<p>([\s\S]*?)<\/p>/g, m[1]).map((x) => ['description: ' + marks(x[1])].concat(quotedHave(x[1]))))],
        [/<h2 class="cs-kit-title">([\s\S]*?)<\/h2>/g, (m) => ['kit: ' + txt(m[1])]],
        [/<h3 class="cs-divider"><span>([^<]*)<\/span><\/h3>/g, (m) => ['group: ' + un(m[1])]],
        [/<article class="cs-ab( is-full)?" style="--acc:([^"]*)"><header class="cs-ab-head"><h4 class="cs-ab-name">([^<]*)<\/h4><span class="cs-ab-slot">([^<]*)<\/span><\/header>(?:<div class="cs-ab-meta">([^<]*)<\/div>)?\s*<ul class="cs-ab-effects">([\s\S]*?)<\/ul><\/article>/g,
          (m) => ['ability: ' + [m[1] ? 'full' : 'half', m[2], un(m[3]), un(m[4]), un(m[5] || '')].join(' | ')].concat(...all(/<li>([\s\S]*?)<\/li>/g, m[6]).map((x) => ['  line: ' + marks(x[1])]
            .concat(quotedHave(x[1]))))],
        [/<span class="cs-log-ver">([^<]*)<\/span><span class="cs-log-date">([^<]*)<\/span>/g, (m) => ['log: ' + un(m[1]) + ' | ' + un(m[2])]],
        [/<li class="is-([a-z]+)"><span class="cs-log-tag">([^<]*)<\/span><span>([\s\S]*?)<\/span><\/li>/g, (m) => ['change: ' + m[1] + ' | ' + m[2] + ' | ' + marks(m[3])]],
        [/<p class="cs-log-why">([\s\S]*?)<\/p>/g, (m) => ['why: ' + marks(m[1])]]
      ];
      const found = [];
      READ.forEach(([re, say]) => all(re, html).forEach((m) => found.push([m.index, say(m), m[0].length])));
      const have = [].concat(...found.sort((a, b) => a[0] - b[0]).map((x) => x[1]));
      first(href, have, want, sumSheet);
      // and nothing else: with every part above taken out, no words are left in the page's body
      let rest = html; found.forEach(([i, , n]) => { rest = rest.slice(0, i) + ' '.repeat(n) + rest.slice(i + n); });
      const left = txt(rest.slice(rest.indexOf('<div class="cs-root">'), rest.lastIndexOf('<script'))).replace(/[←→]/g, '').trim();
      if (left) sumSheet.push(href + ': has words the data does not give: "' + left.slice(0, 80) + '"' + FIXS);
      if (strayTerm(html)) sumSheet.push(href + ': has a term outside an effect line, the summary and the description' + FIXS);
    });

    /* ---- summons.html: the index (part 2, 2026-12-23). One card and one spotlight panel per summon in roster order, and a
            filter that holds only what a summon has, each pill with the number of summons it leaves when pressed alone ---- */
    {
      const PAGE = 'summons.html', html = lookup(PAGE) === 'ok' ? fs.readFileSync(path.join(ROOT, PAGE), 'utf8') : '';
      if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html) || html.includes('\r')) sumPageFrame.push(PAGE + (html ? ': does not end with one </html>, or has Windows line endings' : ': missing') + FIXS);
      else {
        // the frame
        const tag = (/<body[^>]*>/.exec(html) || [''])[0];
        if (tag !== '<body class="entity-index summons-index">') sumPageFrame.push(PAGE + ': ' + (tag || 'no body tag') + ' · should be <body class="entity-index summons-index"> (no data-page: js/entity-index.js says what the page is)');
        first(PAGE + ' stylesheets', all(/<link rel="stylesheet" href="([^"]*)">/g, html).map((m) => m[1]), ['css/site-bar.css', 'css/champions-roster.css', 'css/entity-index.css', 'css/summons-index.css'], sumPageFrame);
        first(PAGE + ' scripts', all(/<script\b([^>]*)>/g, html).map((m) => (/src="([^"]*)"/.exec(m[1]) || ['', 'a script written in the page'])[1]), ['js/entity-index.js', 'js/site-page.js', 'lore/archive-shell.js'], sumPageFrame);
        ['css/entity-index.css', 'css/summons-index.css', 'js/entity-index.js'].forEach((f) => { if (lookup(f) !== 'ok') sumPageFrame.push(f + ' does not exist'); });
        // what js/entity-index.js reads from the page: what it is, its nouns, what the search looks in, and how each filter group matches
        if (!/<div class="roster-layout" id="roster-layout" data-entity="summons" data-noun="summon" data-nouns="summons">/.test(html)) sumPageFrame.push(PAGE + ': #roster-layout should carry data-entity="summons" data-noun="summon" data-nouns="summons" (js/entity-index.js reads them)');
        if (!/<div class="flat-grid card-grid" id="flat-grid" data-search="name by">/.test(html)) sumPageFrame.push(PAGE + ': #flat-grid should carry data-search="name by" (the search looks in the cards\' data-name and data-by)');
        first(PAGE + ' filter groups', all(/<div class="filter-sec is-open" data-sec="([a-z]+)" data-match="([a-z]*)"( data-attr="[a-z]*")?/g, html).map((m) => m[1] + ' ' + m[2] + (m[3] || '')),
          ['role any', 'uni any', 'dur any', 'tag all data-attr="tags"'], sumPageFrame);
        if (/<style\b/.test(html)) sumPageFrame.push(PAGE + ': has a <style> of its own');
        if (!/<\/script>\s*<\/body>\s*<\/html>\s*$/.test(html)) sumPageFrame.push(PAGE + ': the shell should be the last thing in the body');
        const barWant = (ctx.SITE_NAV || []).map((n) => n.href + '|' + n.label + '|' + (n.id === 'summons' ? 'page' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
        const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
          .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + ((/aria-current="([^"]*)"/.exec(a[1]) || [])[1] || '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
        if (navs.length !== 2 || navs.some((n) => n !== barWant)) sumPageFrame.push(PAGE + ': its site bar differs from data/site-nav.js');
        if (all(/<a class="skip-link" href="#main">/g, html).length !== 1 || !/<main class="roster-main" id="main" tabindex="-1">/.test(html) || (html.match(/<h1\b/g) || []).length !== 1) sumPageFrame.push(PAGE + ': needs one skip link, <main class="roster-main" id="main" tabindex="-1"> and one h1');
        ['toolbar', 'search', 'filter-toggle', 'filter-count', 'count', 'total', 'roster-layout', 'filter-panel', 'clear-filters', 'filter-close', 'filter-find', 'filter-find-none', 'active-chips', 'flat-grid', 'no-results', 'clear-everything', 'spotlight', 'scrim', 'summons-status']
          .forEach((x) => { if (all(new RegExp(' id="' + x + '"', 'g'), html).length !== 1) sumPageFrame.push(PAGE + ': needs one id="' + x + '" (js/entity-index.js looks for it)'); });
        const ids = all(/ id="([^"]*)"/g, html).map((m) => m[1]), twice = ids.filter((x, i) => ids.indexOf(x) !== i);
        if (twice.length) sumPageFrame.push(PAGE + ': the id "' + twice[0] + '" is there twice (a summon\'s slug is its spotlight\'s id)');

        // what the data says the page says, top to bottom
        const RCOL = [['Striker', '#ff8585'], ['Blaster', '#f0894a'], ['Defender', '#6bb4ff'], ['Healer', '#5fd189'], ['Booster', '#c084fc'], ['Breaker', '#ffd680'], ['Summoner', '#5fe0c8'], ['Berserker', '#ff5757'], ['Plunderer', '#ff7eb3'], ['Adaptive', '#cbd5e1']];
        const uniOf = (u) => { const a = (AMB.universes || []).find((x) => x.id === u) || {}, x = (IDX.universes || []).find((y) => y.id === u) || {}; const title = x.title || a.title || u;
          return { title, color: x.color || a.color || '#8b919c', mark: a.emblem || x.emblem || title.replace(/^the\s+/i, '').charAt(0).toUpperCase() }; };
        const left = (f) => onPage.filter(f).length, say = (n) => n + (n === 1 ? ' summon' : ' summons');
        const pillWant = (k, v, label, n, col) => 'pill: ' + [k, v, label, n, col, label + ', ' + say(n)].join(' | ');
        const unis = []; onPage.forEach((o) => { if (!unis.includes(o.uni)) unis.push(o.uni); });
        const tagOrder = Object.keys(STAGS).concat(Object.keys(TAGS));
        const want = ['title: Summons — Champions Ultimate Edition', 'crumb: index.html | Home', 'crumb: here | Summons', 'h1: Summons', 'count: ' + onPage.length + ' / ' + onPage.length, 'sec: role | Roles']
          .concat(RCOL.filter(([x]) => left((o) => o.s.role === x)).map(([x, col]) => pillWant('role', x, x, left((o) => o.s.role === x), col)), ['sec: uni | Universes'],
            unis.map((u) => pillWant('uni', u, uniOf(u).title, left((o) => o.uni === u), uniOf(u).color)), ['sec: dur | Duration'],
            ['Persistent', 'Temporary'].filter((d) => left((o) => o.s.duration === d)).map((d) => pillWant('dur', d, d, left((o) => o.s.duration === d), '#5fd189')), ['sec: tag | Mechanic tags'],
            ...CATS.map(([cat, col]) => { const mine = tagOrder.filter((t) => catOf(t) === cat && left((o) => o.tags.includes(t)));
              return mine.length ? ['cat: ' + cat + ' | ' + col + ' | ' + mine.length].concat(mine.map((t) => pillWant('tag', t, t, left((o) => o.tags.includes(t)), col))) : []; }),
            onPage.map((o) => { const u = uniOf(o.uni); return 'card: ' + [o.id, o.s.name, o.r.name, o.own ? o.slug : '', o.s.role, o.s.duration, o.uni, o.tags.join('|'), o.href, o.s.art, o.accent, u.title, u.color, u.mark,
              o.s.name + ', ' + o.s.role + ', summoned by ' + o.r.name].join(' | '); }),
            ...onPage.map((o, i) => { const u = uniOf(o.uni); return ['spot: ' + o.id + ' | ' + (i ? 'panel' : 'first') + ' | ' + o.accent, 'art: ' + o.s.art + ' | ' + o.s.name, 'credit: ' + o.credit, 'name: ' + o.s.name, 'subtitle: ' + o.s.subtitle,
              'badges: ' + [o.s.role, u.title + ' ' + u.color + ' ' + u.mark, o.s.duration].concat(o.s.mount ? ['Mount'] : []).join(' | '), 'open: ' + o.href, 'summary: ' + o.s.summary + '.',
              'by: champions/' + o.slug + '.html | ' + o.r.portrait + ' | ' + o.r.name + ' | ' + o.ability].concat(o.stats.map((x) => 'stat: ' + x),
              ...CATS.map(([cat, col]) => o.tags.filter((t) => catOf(t) === cat).map((t) => 'tag: ' + t + ' | ' + col + ' | ' + ((TAGS[t] || STAGS[t]).def || '')))); }));

        // what the page says, read in the order it is written
        const at2 = (re, s2) => (re.exec(s2) || [])[1] || '';
        const markOf = (h) => at2(/<img [^>]*src="([^"]*)"/, h) || txt(h);
        const READ = [
          [/<title>([\s\S]*?)<\/title>/g, (m) => ['title: ' + txt(m[1])]],
          [/<nav class="crumb" aria-label="Breadcrumb">([\s\S]*?)<\/nav>/g, (m) => all(/<(a|span)( href="[^"]*"| aria-current="page")>([^<]*)<\/\1>/g, m[1]).map((x) => 'crumb: ' + (at2(/href="([^"]*)"/, x[2]) || 'here') + ' | ' + un(x[3]))],
          [/<h1 class="page-title">([^<]*)<\/h1><p class="page-subtitle">[^<]*<\/p>/g, (m) => ['h1: ' + un(m[1])]],
          [/<div class="count-badge"><span class="num" id="count">(\d+)<\/span> \/ <span id="total">(\d+)<\/span><span class="lg"> summons<\/span><\/div>/g, (m) => ['count: ' + m[1] + ' / ' + m[2]]],
          [/<div class="filter-sec is-open" data-sec="([a-z]+)"[^>]*><button class="fold-head" type="button" aria-expanded="true"><span class="fold-chev"[\s\S]*?<\/span><span class="fold-label">([^<]*)<\/span><span class="fold-active"><\/span><\/button>/g, (m) => ['sec: ' + m[1] + ' | ' + un(m[2])]],
          [/<div class="filter-cat" data-cat="([^"]*)" style="--tc:([^"]*)"><button class="fold-head" type="button" aria-expanded="(?:true|false)" aria-label="([^"]*)"><span class="fold-chev"[\s\S]*?<\/span><span class="fold-label">([^<]*)<\/span><span class="fold-count" aria-hidden="true">(\d+)<\/span><span class="fold-active"><\/span><\/button>/g,
            (m) => ['cat: ' + (m[1] === m[4] && un(m[3]) === m[1] + ', ' + m[5] + (m[5] === '1' ? ' tag' : ' tags') ? m[1] : 'names differ') + ' | ' + m[2] + ' | ' + m[5]]],
          [/<button class="filter-pill" type="button" data-k="([a-z]+)" data-v="([^"]*)" aria-pressed="false" aria-label="([^"]*)" style="--tc:([^"]*)"><span class="pill-label">([^<]*)<\/span><span class="pill-n" aria-hidden="true">(\d+)<\/span><\/button>/g,
            (m) => ['pill: ' + [m[1], un(m[2]), un(m[5]), m[6], m[4], un(m[3])].join(' | ')]],
          [/<div class="card-cell" style="--accent:([^"]*)" data-id="([^"]*)" data-name="([^"]*)" data-by="([^"]*)" data-champion="([^"]*)" data-role="([^"]*)" data-dur="([^"]*)" data-uni="([^"]*)" data-tags="([^"]*)"><a class="champion-card" href="([^"]*)" data-role="([^"]*)" aria-label="([^"]*)" style="--accent:([^"]*)"><div class="champion-image"><img alt="" src="([^"]*)"><\/div><div class="champion-overlay"><\/div><span class="card-uni( is-letter)?" aria-hidden="true" title="([^"]*)" style="--uc:([^"]*)">([\s\S]*?)<\/span><div class="role-badge" data-role="([^"]*)">([^<]*)<\/div><div class="champion-name"><span class="nm-main">([^<]*)<\/span><span class="nm-sub">([^<]*)<\/span><\/div><div class="accent-bar"><\/div><\/a><\/div>/g,
            (m) => ['card: ' + [m[2], m[3] === m[21] ? un(m[3]) : 'two names', m[4] === m[22] ? un(m[4]) : 'two summoners', m[5], m[6] === m[11] && m[6] === m[19] && m[6] === m[20] ? m[6] : 'roles differ', m[7], m[8], un(m[9]), m[10], m[14],
              m[1] === m[13] ? m[1] : 'accents differ', un(m[16]), m[17], markOf(m[18]), un(m[12])].join(' | ')]],
          [/<i class="sp-at" id="([^"]*)" hidden><\/i>\s*<article class="sp-panel( is-first)?" data-id="([^"]*)" style="--ac:([^"]*)">/g, (m) => ['spot: ' + (m[1] === m[3] ? m[1] : 'ids differ') + ' | ' + (m[2] ? 'first' : 'panel') + ' | ' + m[4]]],
          [/<div class="sp-art"><img src="([^"]*)" alt="([^"]*)"(?: loading="lazy")?><p class="sp-credit">([\s\S]*?)<\/p><\/div>/g, (m) => ['art: ' + m[1] + ' | ' + un(m[2]), 'credit: ' + txt(m[3])]],
          [/<h2 class="sp-name" tabindex="-1"><span class="nm-main">([^<]*)<\/span><\/h2>/g, (m) => ['name: ' + un(m[1])]],
          [/<p class="sp-real">([^<]*)<\/p>/g, (m) => ['subtitle: ' + un(m[1])]],
          [/<div class="sp-badges"><span class="sp-badge sp-role" data-role="([^"]*)">([^<]*)<\/span><span class="sp-badge sp-uni" style="--uc:([^"]*)">([\s\S]*?)<\/span><span class="sp-badge si-dur">([^<]*)<\/span>(<span class="sp-badge si-mount">Mount<\/span>)?<\/div>/g,
            (m) => ['badges: ' + [m[1] === m[2] ? m[1] : 'roles differ', txt(m[4].replace(/<span class="sp-uni-l"[^>]*>[^<]*<\/span>/, '')) + ' ' + m[3] + ' ' + markOf(m[4].replace(/^(<span class="sp-uni-l"[^>]*>[^<]*<\/span>)[\s\S]*$/, '$1'))
              , m[5]].concat(m[6] ? ['Mount'] : []).join(' | ')]],
          [/<div class="sp-actions"><a class="sp-open" href="([^"]*)">Open sheet <span aria-hidden="true">→<\/span><\/a><\/div>/g, (m) => ['open: ' + m[1]]],
          [/<p class="sp-tagline">([\s\S]*?)<\/p>/g, (m) => ['summary: ' + marks(m[1])]],
          [/<a class="si-by" href="([^"]*)"><img src="([^"]*)" alt="" loading="lazy"><span class="si-by-t"><b>([^<]*)<\/b><i>([^<]*)<\/i><\/span><span class="si-by-go" aria-hidden="true">→<\/span><\/a>/g, (m) => ['by: ' + m[1] + ' | ' + m[2] + ' | ' + un(m[3]) + ' | ' + un(m[4])]],
          [/<dl class="si-stats">([\s\S]*?)<\/dl>/g, (m) => all(/<div><dt>([^<]*)<\/dt><dd>([^<]*)<\/dd><\/div>/g, m[1]).map((x) => 'stat: ' + x[1] + ' | ' + x[2])],
          [/<span class="sp-link" style="--tc:([^"]*)" title="([^"]*)">([^<]*)<\/span>/g, (m) => ['tag: ' + un(m[3]) + ' | ' + m[1] + ' | ' + un(m[2])]]
        ];
        const found = [];
        READ.forEach(([re, sayIt]) => all(re, html).forEach((m) => found.push([m.index, sayIt(m), m[0].length])));
        first(PAGE, [].concat(...found.sort((a, b) => a[0] - b[0]).map((x) => x[1])), want, sumPage);
        // every spotlight is closed where it should be, and nothing else in the page has words the data does not give
        if (all(/<article class="sp-panel/g, html).length !== onPage.length || all(/<\/article>/g, html).length !== onPage.length) sumPage.push(PAGE + ': should hold ' + onPage.length + ' spotlight panels, one per summon' + FIXS);
        let rest = html; found.forEach(([i, , n]) => { rest = rest.slice(0, i) + ' '.repeat(n) + rest.slice(i + n); });
        const FIXED = ['Skip to the content', 'Allied entities called into battle by Champion abilities.', 'Filters', 'Clear all', '×', 'No roles, universes, durations or tags match.', 'All summons, in roster order',
          'Search, the filters and the spotlight need JavaScript. Every card opens its summon’s sheet.', 'No summons match', 'Try removing a filter or clearing the search.', 'Clear search and filters', 'Click a summon to see it here.', 'Summoned by', 'Stats', 'Tags'];
        let over = txt(rest.slice(rest.indexOf('<header class="page-header">'), rest.lastIndexOf('<div class="scrim"')).replace(/<(nav|h1)\b[\s\S]*?<\/\1>/g, ' '));
        FIXED.forEach((w) => { over = over.split(w).join(' '); });
        if (over.replace(/\s+/g, '')) sumPage.push(PAGE + ': has words the data does not give: "' + over.replace(/\s+/g, ' ').trim().slice(0, 80) + '"' + FIXS);
        if (/\bcs-term\b/.test(html)) sumPage.push(PAGE + ': has a term (a status name there is plain words: only the sheets have terms)' + FIXS);
      }
    }
    (entries(path.join(ROOT, 'summons')) || []).filter((f) => f.endsWith('.html') && f !== 'template.html' && !sOrder.includes(f.slice(0, -5))).forEach((f) => sumSheet.push('summons/' + f + ': no data file and no summoner (a sheet is written from data/summons/<slug>.js)'));
    const haveIndex = ctx.SUMMONS || {};
    if (JSON.stringify(haveIndex) !== JSON.stringify(wantIndex)) {
      const ids = [...new Set(Object.keys(wantIndex).concat(Object.keys(haveIndex)))], off = ids.filter((id) => JSON.stringify(haveIndex[id]) !== JSON.stringify(wantIndex[id]));
      (off.length ? off : ['the order']).forEach((id) => sumIndex.push('data/summons.js: ' + id + ' differs from the data files and the summons lists' + FIXS));
    }

    /* ---- 7f2. the battlefields (battlefields pages rework, part 1, 2026-12-27): data/battlefield-roster.js and data/battlefields/<slug>.js.
            Where an item is found, where an enemy appears, their spawn text, an enemy's rule lines and its release are written
            there once; the item and enemy checks below read them from BFD. Worked out here on its own: it must never share code
            with tools/site/battlefield_data.py (only its tables are held against this copy of them).
            The sheets written from these files are checked in section 7i (part 2), after the enemies. ---- */
    const BFD = (() => {
      const BDIR = 'data/battlefields', BRFILE = 'data/battlefield-roster.js', BPY = 'tools/site/battlefield_data.py';
      const catHtmlB = lookup('catechism.html') === 'ok' ? fs.readFileSync(path.join(ROOT, 'catechism.html'), 'utf8') : '';
      try { if (!load(BRFILE, false)) bfRoster.push(BRFILE + ' does not exist'); } catch (e) { bfRoster.push(BRFILE + ': ' + e.message); }
      const bFiles = (entries(path.join(ROOT, BDIR)) || []).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort();
      bFiles.forEach((f) => { try { load(BDIR + '/' + f, true); } catch (e) { bfFiles.push(BDIR + '/' + f + ': ' + e.message); } });
      if (!Array.isArray(ctx.ENEMY_ROSTER)) { try { load('data/enemy-roster.js', false); } catch (e) { /* the enemies' own check says so */ } }
      const BR = Array.isArray(ctx.BATTLEFIELD_ROSTER) ? ctx.BATTLEFIELD_ROSTER : [], BF = ctx.BATTLEFIELD_DATA || {};
      if (fs.existsSync(path.join(ROOT, BRFILE)) && !Array.isArray(ctx.BATTLEFIELD_ROSTER)) bfRoster.push(BRFILE + ' defines no BATTLEFIELD_ROSTER');
      const enemyName = {}; (Array.isArray(ctx.ENEMY_ROSTER) ? ctx.ENEMY_ROSTER : []).forEach((r) => { if (r && r.slug) enemyName[r.slug] = r.name; });

      /* the tables: a copy of tools/site/battlefield_data.py's, compared with it below */
      const BKINDS = [['Hazard', 'kind-hazard', '#f17306'], ['Special Tile', 'kind-special-tile', '#a4e590'], ['Interactive', 'kind-interactive', '#c098fb'], ['Access Point', 'kind-access-point', '#2dedf9'],
        ['Cover', 'kind-cover', '#b3816a'], ['Half Obstacle', 'kind-half-obstacle', '#e3dcca'], ['Low Obstacle', 'kind-low-obstacle', '#98af9b'], ['Wall', 'kind-wall', '#878a90']];
      const BTONES = [['light', '#ffffff', '38'], ['dark', '#000000', '34']], BINKS = ['#0b0d10', '#ffffff'], BLEVELS = [['+', '#55657c'], ['-', '#171d26']];
      const BPLACE = ['Access Point', 'Special Tile', 'Interactive', 'Hazard', 'Half Obstacle', 'Low Obstacle', 'Cover', 'Wall'];
      const BFIXED = [['.', 'floor', 'Floor', '#2a3340'], ['_', 'void', 'Void'], ['A', 'spawn-a', 'Spawn point · Team A', '#3e76fd'], ['B', 'spawn-b', 'Spawn point · Team B', '#e3002f'],
        ['123456789', 'item', 'Item spawn', '#f2c300'], ['?', 'item-random', 'Item spawn (random)', '#f2c300'], ['!', 'enemy', 'Enemy spawn', '#ef8fc0']];
      const BBLOCKS = ['Movement', 'Normal Movement', 'Line of Sight', 'Line of Sight (Partial)', 'Projectiles'];
      const BMODES = [['Main Story', '#6bb4ff', 'main-story'], ['Event Story', '#c084fc', 'event-story'], ['Arena', '#fca5a5', 'arena'], ['Clash', '#fdba74', 'clash-mode'], ['The Dark Dimension', '#a78bfa', 'dark-dimension'],
        ['Crisis on Infinite Earths', '#fde047', 'crisis-on-infinite-earths'], ['Flashpoint', '#f5b921', 'flashpoint'], ['Danger Room', '#67e8f9', 'danger-room']];
      const BFEATURES = [['Elevation', 'Has raised or sunken ground: height decides who can reach and target whom.'], ['Multi-Floor', 'Has more than one floor. Units on different floors cannot interact.'],
        ['Void Gaps', 'Has void to jump across or be pushed into.'], ['Destructible Obstacles', 'Has obstacles that can be destroyed.'], ['Hazards', 'Has obstacles that deal damage or inflict statuses themselves.'],
        ['Special Tiles', 'Has panels with rules of their own.'], ['Item Spawns', 'Items can be picked up here.'], ['Enemy Spawns', 'An enemy can appear here, hostile to both teams.'],
        ['Stage Events', 'The map itself changes on a schedule.'], ['Airborne Disabled', 'Airborne movement is disabled on at least one floor.']];
      const FIXEDCH = BFIXED.map((f) => f[0]).join('');
      if (lookup(BPY) !== 'ok') bfTables.push(BPY + ' is ' + lookup(BPY));
      else {
        const py = fs.readFileSync(path.join(ROOT, BPY), 'utf8');
        // every quoted string of a table, in order (a \uXXXX escape read as its character)
        const table = (name) => { const m = new RegExp('^' + name + ' = \\[([\\s\\S]*?)\\]\\s*(?:#[^\\n]*)?\\n(?=\\S)', 'm').exec(py); if (!m) return null;
          return [...m[1].replace(/#(?![0-9a-fA-F]{6}")[^\n]*/g, '').matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((q) => q[1].replace(/\\u([0-9a-fA-F]{4})/g, (x, h) => String.fromCharCode(parseInt(h, 16)))); };
        const flat = (a) => [].concat(...a.map((x) => (Array.isArray(x) ? x : [x])));
        [['KINDS', BKINDS, 'the kinds, their Catechism ids and colours'], ['TONE_STEPS', BTONES, 'the lighter and darker step of a kind'], ['INKS', BINKS, 'the two inks of a mark'], ['LEVELS', BLEVELS, 'the floor raised and sunken'],
          ['PLACE_ORDER', BPLACE, 'the order to place a kind in'], ['FIXED', BFIXED, 'the fixed tiles'], ['BLOCKS', BBLOCKS, 'what an obstacle can block'],
          ['MODES', BMODES, 'the modes'], ['FEATURES', BFEATURES, 'the features and their hover text']].forEach(([name, mine, what]) => {
          const theirs = table(name);
          if (!theirs) bfTables.push(BPY + ': no ' + name + ' table was found');
          else if (theirs.join(' | ') !== flat(mine).join(' | ')) bfTables.push(name + ' (' + what + '): ' + BPY + ' and tools/roster/check_roster.js differ; change both');
        });
      }

      const verB = (v) => (String(v || '').match(/\d+/g) || []).map(Number), cmpB = (a, b) => { const x = verB(a), y = verB(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
      const isRel = (x) => !!x && typeof x === 'object' && /^v\d+\.\d+\.\d+$/.test(x.version || '') && /^\d{4}-\d{2}-\d{2}$/.test(x.date || '');
      const slugOf = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      const escB = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const namesEnemy = (line, name) => new RegExp('(?<![\\w-])' + escB(name) + '(?![\\w-])').test(String(line));
      const tilesB = (n) => n + (n === 1 ? ' tile' : ' tiles');
      const str = (v) => typeof v === 'string' && !!v.trim();
      const uniIds = (IDX.universes || []).concat(AMB.universes || []).map((u) => u.id);

      /* 1. the roster */
      const seenB = new Set(), linesB = [];
      BR.forEach((r, i) => {
        const at = BRFILE + ', ' + ((r && r.slug) || 'line ' + (i + 1)) + ': ', bad = (m) => bfRoster.push(at + m);
        if (!r || typeof r.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.slug)) { bad('the slug is lower case, with - for spaces'); return; }
        if (seenB.has(r.slug)) { bad('the slug is in the roster twice'); return; }
        seenB.add(r.slug);
        if (!str(r.name)) bad('no name');
        if (!uniIds.includes(r.universe)) bad('unknown universe "' + r.universe + '"');
        if (!('release' in r)) bad('no release ({ version: \'v1.29.0\', date: \'2029-09-28\' }, or null for one that comes with its mode)');
        else if (r.release !== null && !isRel(r.release)) bad('release reads { version: \'v1.29.0\', date: \'2029-09-28\' }, or null');
        Object.keys(r).filter((k) => !['slug', 'name', 'universe', 'release', 'finished'].includes(k)).forEach((k) => bad('unknown field "' + k + '"'));
        if ('finished' in r && r.finished !== true) bad('finished is true, or left out');
        if (r.finished === true && !BF[r.slug]) bad('is finished but has no ' + BDIR + '/' + r.slug + '.js');
        if (r.finished === true && lookup('battlefields/' + r.slug + '.html') !== 'ok') bad('is finished but battlefields/' + r.slug + '.html is ' + lookup('battlefields/' + r.slug + '.html'));
        linesB.push({ r, line: i, rel: isRel(r.release) ? r.release : null });
      });
      bFiles.filter((f) => !BF[f.slice(0, -3)]).forEach((f) => bfRoster.push(BDIR + '/' + f + ': defines no BATTLEFIELD_DATA["' + f.slice(0, -3) + '"] (the key is the file\'s name)'));
      Object.keys(BF).filter((id) => !linesB.some((x) => x.r.slug === id && x.r.finished === true)).forEach((id) => bfRoster.push(BDIR + '/' + id + '.js: no finished line for it in ' + BRFILE));

      /* 2. the files */
      const FKEYS = ['slug', 'place', 'tagline', 'art', 'focus', 'backdrop', 'description', 'quote', 'modes', 'floors', 'obstacles', 'items', 'enemies', 'rules', 'areas', 'pairs', 'changelog'];
      const OKEYS = ['id', 'name', 'kind', 'letter', 'key', 'tone', 'footprint', 'note', 'hp', 'integrity', 'blocks', 'fields', 'lines'];
      const doneB = linesB.filter((x) => x.r.finished === true && BF[x.r.slug] && typeof BF[x.r.slug] === 'object');
      doneB.forEach((x) => {
        const id = x.r.slug, d = BF[id], at = BDIR + '/' + id + '.js: ', bad = (m) => bfFiles.push(at + m);
        if (d.slug !== id) bad('slug should be \'' + id + '\'');
        Object.keys(d).forEach((k) => { if (['name', 'universe', 'release'].includes(k)) bad('`' + k + '` is only in ' + BRFILE + ': take it out of this file'); else if (!FKEYS.includes(k)) bad('unknown field "' + k + '"'); });
        ['place', 'tagline', 'art', 'quote'].forEach((k) => { if (!str(d[k])) bad('no ' + k); });
        if (str(d.tagline) && /\.\s*$/.test(d.tagline)) bad('tagline ends with a full stop');
        if (!Array.isArray(d.description) || !d.description.length || d.description.some((p) => !str(p))) bad('description is a list of paragraphs');
        if (str(d.art) && lookup(d.art) !== 'ok') bad(d.art + ' is ' + lookup(d.art));
        if (str(d.art) && !(CRD && CRD.get(d.art))) bfArt.push(x.r.name + ': ' + d.art);
        if ('focus' in d && !/^\d{1,3}% \d{1,3}%$/.test(String(d.focus))) bad('focus should read like \'50% 40%\'');
        if ('backdrop' in d) { if (!str(d.backdrop) || lookup(d.backdrop) !== 'ok') bad('backdrop: ' + d.backdrop + ' is ' + lookup(String(d.backdrop))); else if (!(CRD && CRD.get(d.backdrop))) bad('backdrop: ' + d.backdrop + ' has no entry in data/image-credits.js'); }
        const ms = Array.isArray(d.modes) ? d.modes : [];
        if (!ms.length) bad('modes is a list of at least one mode');
        ms.forEach((m) => { if (!BMODES.some((k) => k[0] === m)) bad('unknown mode "' + m + '"'); });
        if (new Set(ms).size !== ms.length) bad('a mode is listed twice');

        // the obstacles
        const obst = [], byKey = {}, byId = {};
        if (!Array.isArray(d.obstacles)) bad('obstacles is a list');
        (Array.isArray(d.obstacles) ? d.obstacles : []).forEach((o, i) => {
          const ob = (m) => bad('obstacle ' + ((o && o.name) || i + 1) + ': ' + m);
          if (!o || typeof o !== 'object') { ob('is not an object'); return; }
          Object.keys(o).filter((k) => !OKEYS.includes(k)).forEach((k) => ob('unknown field "' + k + '"'));
          if (!str(o.name)) { ob('no name'); return; }
          if (o.id !== slugOf(o.name)) ob('id should be \'' + slugOf(o.name) + '\' (the name as a slug)');
          if (o.id in byId) ob('its id is on this map twice');
          if (!BKINDS.some((k) => k[0] === o.kind)) ob('unknown kind "' + o.kind + '" (' + BPLACE.join(', ') + ')');
          let letter = o.letter, key = o.key;
          if (letter != null && !(typeof letter === 'string' && /^[A-Za-z0-9]{1,2}$/.test(letter))) { ob('letter is one or two characters'); letter = null; }
          if (letter === 'A' || letter === 'B') ob('the letter ' + letter + ' is a team\'s spawn point');
          if (letter && obst.some((p) => p.letter === letter)) ob('the letter ' + letter + ' is taken on this map');
          if (key != null && !(typeof key === 'string' && key.length === 1)) { ob('key is one character'); key = null; }
          if (key != null && key === letter) ob('leave `key` out when it is the letter');
          const k = key || letter || '';
          if (!k) ob('has no letter and no key: nothing says where it is on the map');
          else if (k.length !== 1) ob('a letter of two characters needs a `key`, its one character in `rows`');
          else if (FIXEDCH.includes(k)) ob('its character in `rows`, ' + k + ', is a fixed one');
          else if (byKey[k]) ob('its character in `rows`, ' + k + ', is ' + byKey[k].name + '\'s too');
          if ('tone' in o && !['light', 'dark'].includes(o.tone)) ob('tone is \'light\' or \'dark\' (or left out)');
          let fp = o.footprint;
          if (!(fp === 'varies' || (Array.isArray(fp) && fp.length === 2 && fp.every((n) => Number.isInteger(n) && n > 0)))) { ob('footprint is [w, h] or \'varies\''); fp = 'varies'; }
          if ('note' in o && !str(o.note)) ob('note is a few words (or left out)');
          if ('hp' in o && !(o.hp === null || (Number.isInteger(o.hp) && o.hp > 0))) ob('hp is a number, or null for Indestructible');
          if ('integrity' in o && !(Number.isInteger(o.integrity) && o.integrity > 0)) ob('integrity is a number');
          if ('hp' in o && 'integrity' in o) ob('has both hp and integrity');
          if ('blocks' in o) { if (!Array.isArray(o.blocks) || o.blocks.some((b) => !BBLOCKS.includes(b))) ob('blocks is a list of: ' + BBLOCKS.join(', ') + ' ([] is Nothing)'); else if (new Set(o.blocks).size !== o.blocks.length) ob('blocks lists one twice'); }
          if ('fields' in o && !(Array.isArray(o.fields) && o.fields.length && o.fields.every((f) => Array.isArray(f) && f.length === 2 && f.every(str)))) ob('fields is a list of [name, value]');
          if (!Array.isArray(o.lines) || !o.lines.length || o.lines.some((l) => !str(l))) ob('lines is a list of at least one line');
          const e = { o, name: o.name, id: o.id, kind: o.kind, letter, key: k.length === 1 ? k : '', fp, lines: (Array.isArray(o.lines) ? o.lines : []).filter((l) => typeof l === 'string') };
          obst.push(e);
          if (e.key && !byKey[e.key] && !FIXEDCH.includes(e.key)) byKey[e.key] = e;
          if (!(o.id in byId)) byId[o.id] = e;
        });
        obst.forEach((e) => { const K = BKINDS.find((k) => k[0] === e.kind); if (K && !catHtmlB.includes('id="' + K[1] + '"') && !bfKinds.includes(K[0] + ': catechism.html has no id="' + K[1] + '"')) bfKinds.push(K[0] + ': catechism.html has no id="' + K[1] + '"'); });

        // the enemies and the items
        const enemies = [], ekeys = {};
        if (!Array.isArray(d.enemies)) bad('enemies is a list');
        (Array.isArray(d.enemies) ? d.enemies : []).forEach((e) => {
          const eid = e && e.enemy;
          if (typeof eid !== 'string') { bad('enemies: an entry reads { enemy: \'the-pirate\', spawn: \'…\' }'); return; }
          if (!(eid in enemyName)) bad('enemies: ' + eid + ' is not in data/enemy-roster.js');
          if (enemies.some((y) => y.enemy === eid)) { bad('enemies lists ' + eid + ' twice'); return; }
          if (!str(e.spawn)) bad('enemies: ' + eid + ' needs `spawn`, the line its sheet shows');
          Object.keys(e).filter((k) => !['enemy', 'spawn', 'key'].includes(k)).forEach((k) => bad('enemies: ' + eid + ': unknown field "' + k + '"'));
          let key = '';
          if ('key' in e) { if (!(typeof e.key === 'string' && e.key.length === 1) || FIXEDCH.includes(e.key) || byKey[e.key] || ekeys[e.key]) bad('enemies: ' + eid + ': key is one character of `rows` that nothing else uses'); else { ekeys[e.key] = eid; key = e.key; } }
          enemies.push({ enemy: eid, spawn: String(e.spawn || ''), key });
        });
        const items = [];
        if (!Array.isArray(d.items)) bad('items is a list');
        (Array.isArray(d.items) ? d.items : []).forEach((e) => {
          const iid = e && e.item;
          if (typeof iid !== 'string') { bad('items: an entry reads { item: \'medkit\' }'); return; }
          if (!ITEM[iid]) bad('items: ' + iid + ' has no data/items/' + iid + '.js');
          if (items.some((y) => y.item === iid)) { bad('items lists ' + iid + ' twice'); return; }
          Object.keys(e).filter((k) => !['item', 'count', 'from', 'spawn'].includes(k)).forEach((k) => bad('items: ' + iid + ': unknown field "' + k + '"'));
          const how = 'from' in e ? 'from' : 'count' in e ? 'count' : 'panels';
          let count = 0;
          if (how === 'from') {
            if (!(e.from in byId)) bad('items: ' + iid + ': from names ' + e.from + ', which is not an obstacle of this battlefield');
            if (!str(e.spawn) || /^Spawns:/.test(e.spawn)) bad('items: ' + iid + ': an item an obstacle gives needs `spawn`, its words');
            if ('count' in e) bad('items: ' + iid + ' has both from and count');
          } else {
            if ('spawn' in e) bad('items: ' + iid + ': `spawn` is written only for an item an obstacle gives; the rest is counted');
            if (how === 'count') { if (!(Number.isInteger(e.count) && e.count > 0)) bad('items: ' + iid + ': count is a number'); else count = e.count; }
          }
          items.push({ item: iid, how, count, from: how === 'from' ? e.from : null, spawn: how === 'from' ? String(e.spawn || '') : '' });
        });
        const numbered = items.filter((i) => i.how === 'panels');
        numbered.forEach((i, n) => { i.number = n + 1; });
        if (numbered.length && items.some((i) => i.how === 'count')) bad('items: a map has numbered item panels or random ones with counts, not both');
        if (numbered.length > 9) bad('items: more than nine items with panels of their own');

        // the floors
        const floors = [], used = new Set();
        if (!Array.isArray(d.floors) || !d.floors.length) bad('floors is a list of at least one floor');
        (Array.isArray(d.floors) ? d.floors : []).forEach((f, fi) => {
          const fb = (m) => bad('floor ' + (fi + 1) + ': ' + m);
          if (!f || typeof f !== 'object') { fb('is not an object'); return; }
          Object.keys(f).filter((k) => !['name', 'edge', 'airborne', 'rows', 'height'].includes(k)).forEach((k) => fb('unknown field "' + k + '"'));
          if (!str(f.name)) fb('no name');
          if (!['sealed', 'void'].includes(f.edge)) fb('edge is \'sealed\' or \'void\'');
          if ('airborne' in f && f.airborne !== false) fb('airborne is false, or left out');
          const rows = f.rows;
          if (!Array.isArray(rows) || !rows.length || rows.some((r) => typeof r !== 'string' || !r)) { fb('rows is a list of strings, one a row'); return; }
          if (new Set(rows.map((r) => r.length)).size !== 1) { fb('its rows are not all the same length (' + rows.map((r) => r.length).join(', ') + ')'); return; }
          const W = rows[0].length, H = rows.length;
          rows.forEach((r, y) => [...r].forEach((ch, xx) => {
            if (byKey[ch] || ekeys[ch]) used.add(ch);
            else if (!FIXEDCH.includes(ch)) fb('column ' + xx + ' row ' + y + ': the character ' + ch + ' is neither a fixed one nor an obstacle\'s');
            else if (/[1-9]/.test(ch) && +ch > numbered.length) fb('column ' + xx + ' row ' + y + ': item spawn ' + ch + ', but `items` has ' + numbered.length + ' item' + (numbered.length === 1 ? '' : 's') + ' with panels of their own');
          }));
          let height = f.height;
          const flat = Array.from({ length: H }, () => '.'.repeat(W));
          if (height == null) height = flat;
          else if (!(Array.isArray(height) && height.length === H && height.every((r) => typeof r === 'string' && r.length === W))) { fb('height is rows the same size as `rows` (or left out when the floor is flat)'); height = flat; }
          else if (height.some((r) => /[^+\-.2-9]/.test(r))) { fb('height holds . for 0, + for +1, - for -1 (a digit for a higher level)'); height = flat; }
          else if (height.every((r) => /^\.+$/.test(r))) fb('leave `height` out when the floor is flat');
          if (rows.some((r, y) => [...r].some((ch, xx) => ch === '_' && height[y][xx] !== '.'))) fb('a void panel has a height');
          floors.push({ name: String(f.name || ''), rows, height, W, H, edge: f.edge, airborne: f.airborne === false ? false : true });
        });
        const text = floors.map((f) => f.rows.join('')).join(''), count = (ch) => text.split(ch).length - 1;
        Object.keys(byKey).forEach((k) => { if (floors.length && !used.has(k)) bad('obstacle ' + byKey[k].name + ' is not on the map (no ' + k + ' in `rows`)'); });
        obst.forEach((e) => { e.panels = e.key && byKey[e.key] === e ? count(e.key) : 0;
          if (e.fp !== 'varies' && e.panels % (e.fp[0] * e.fp[1])) bad('obstacle ' + e.name + ': its footprint, ' + e.fp[0] + ' x ' + e.fp[1] + ', does not divide its ' + e.panels + ' panels'); });
        const randoms = count('?');
        items.forEach((i) => {
          if (i.how === 'panels') { const n = count(String(i.number)); if (floors.length && !n) bad('items: ' + i.item + ' has no panel (no ' + i.number + ' in `rows`), no count and no from'); i.spawn = tilesB(n); }
          else if (i.how === 'count') i.spawn = tilesB(i.count);
        });
        const counts = items.filter((i) => i.how === 'count').reduce((a, i) => a + i.count, 0);
        if (floors.length && counts !== randoms) bad('items: the counts add up to ' + counts + ', the map has ' + randoms + ' random item panel' + (randoms === 1 ? '' : 's') + ' (?)');
        if (floors.length && count('!') && !enemies.some((e) => !e.key)) bad('the map has an enemy spawn (!) and `enemies` names no enemy for it');
        if (floors.length && enemies.filter((e) => !e.key).length > 1) bad('enemies: two enemies share the ! panels: give all but one a `key`');
        enemies.forEach((e) => { if (floors.length && e.key && !used.has(e.key)) bad('enemies: ' + e.enemy + ': no ' + e.key + ' in `rows`'); });
        if (floors.length && count('A') !== count('B')) bad('the teams\' spawn points differ: ' + count('A') + ' A, ' + count('B') + ' B');

        // the Stage Rules, the areas, the pairs, the changelog
        const rules = [];
        if (!Array.isArray(d.rules)) bad('rules is a list');
        (Array.isArray(d.rules) ? d.rules : []).forEach((r, i) => {
          const who = 'rule ' + ((r && r.title) || i + 1) + ': ';
          if (!r || !str(r.title)) { bad(who + 'a rule reads { title, lines: [] }'); return; }
          if (!Array.isArray(r.lines) || !r.lines.length || r.lines.some((l) => !str(l))) { bad(who + 'lines is a list of at least one line'); return; }
          Object.keys(r).filter((k) => !['title', 'lines', 'event', 'areas', 'enemy'].includes(k)).forEach((k) => bad(who + 'unknown field "' + k + '"'));
          ['event', 'areas'].forEach((k) => { if (k in r && r[k] !== true) bad(who + k + ' is true, or left out'); });
          if ('enemy' in r && !enemies.some((e) => e.enemy === r.enemy)) bad(who + 'enemy names ' + r.enemy + ', which `enemies` does not hold');
          if (r.areas === true && !(d.areas && Array.isArray(d.areas.list) && d.areas.list.length)) bad(who + 'lists the areas, and the file has none');
          rules.push(r);
        });
        const inside = (fl, xx, y) => Number.isInteger(fl) && fl >= 1 && fl <= floors.length && Number.isInteger(xx) && Number.isInteger(y) && xx >= 0 && y >= 0 && xx < floors[fl - 1].W && y < floors[fl - 1].H;
        if ('areas' in d) {
          const a = d.areas;
          if (!(a && str(a.noun) && Array.isArray(a.list) && a.list.length)) bad('areas reads { noun: \'sector\', list: [{ id, name, floor, rect }] }');
          else { const ids = [];
            a.list.forEach((e) => {
              const who = 'area ' + ((e && e.name) || '?') + ': ';
              if (!e || !str(e.name)) { bad(who + 'an area reads { id, name, floor, rect: [x0, y0, x1, y1] }'); return; }
              if (e.id !== slugOf(e.name)) bad(who + 'id is the name as a slug');
              if (ids.includes(e.id)) bad(who + 'its id is listed twice');
              ids.push(e.id);
              const rects = 'rect' in e ? [e.rect] : e.rects;
              if (('rect' in e) === ('rects' in e) || !(Array.isArray(rects) && rects.length && rects.every((q) => Array.isArray(q) && q.length === 4))) { bad(who + 'has one `rect`, [x0, y0, x1, y1], or `rects`, a list of them'); return; }
              if (floors.length && rects.some((q) => !(inside(e.floor, q[0], q[1]) && inside(e.floor, q[2], q[3]) && q[0] <= q[2] && q[1] <= q[3]))) bad(who + 'a rect is not inside its floor\'s grid, corner to corner');
              Object.keys(e).filter((k) => !['id', 'name', 'floor', 'rect', 'rects'].includes(k)).forEach((k) => bad(who + 'unknown field "' + k + '"'));
            }); }
        }
        if ('pairs' in d) {
          if (!Array.isArray(d.pairs) || !d.pairs.length) bad('pairs is a list of { a: [floor, x, y], b: [floor, x, y] } (or left out)');
          (Array.isArray(d.pairs) ? d.pairs : []).forEach((p, i) => {
            const ends = p && typeof p === 'object' ? [p.a, p.b] : [];
            if (ends.length !== 2 || ends.some((e) => !(Array.isArray(e) && e.length === 3))) { bad('pair ' + (i + 1) + ' reads { a: [floor, x, y], b: [floor, x, y] }'); return; }
            if (!floors.length) return;
            if (ends.some((e) => !inside(e[0], e[1], e[2]))) { bad('pair ' + (i + 1) + ': an end is not inside its floor\'s grid'); return; }
            if (ends.some((e) => { const o = byKey[floors[e[0] - 1].rows[e[2]][e[1]]]; return !o || o.kind !== 'Access Point'; })) bad('pair ' + (i + 1) + ' does not join two Access Points');
          });
        }
        if (!Array.isArray(d.changelog)) bad('changelog is a list');
        (Array.isArray(d.changelog) ? d.changelog : []).forEach((e) => { if (!e || !e.version || !/^\d{4}-\d{2}-\d{2}$/.test(e.date || '')) bad('a changelog entry needs a version and a date like 2027-04-28');
          else if ((e.changes || []).some((c) => c.type === 'release')) bad('the release is not a changelog entry: it is the badge'); });

        // an enemy's rule lines: of every rule marked with it the first line, then every obstacle line that names it, then those rules' other lines
        enemies.forEach((e) => { const mine = rules.filter((r) => r.enemy === e.enemy), nm = enemyName[e.enemy];
          e.rule = mine.map((r) => r.lines[0]).concat(...obst.map((o) => o.lines.filter((l) => nm && namesEnemy(l, nm))), ...mine.map((r) => r.lines.slice(1))); });
        x.items = items; x.enemies = enemies; x.art = str(d.art) ? d.art : '';
        x.d = d; x.obst = obst; x.byKey = byKey; x.floors = floors; x.rules = rules; x.ekeys = ekeys;      // for the sheets (section 7i)
      });

      /* 3. a sheet with no finished line and data file (the sheets themselves: section 7i, after the enemies) */
      (entries(path.join(ROOT, 'battlefields')) || []).filter((f) => f.endsWith('.html')).sort().forEach((f) => {
        if (!doneB.some((y) => y.r.slug === f.slice(0, -5))) bfPages.push('battlefields/' + f + ': no finished line and data file for it (' + BRFILE + ', ' + BDIR + '/' + f.slice(0, -5) + '.js); a sheet is written from them by tools/site/sync_battlefields.py'); });

      /* what the item and enemy checks ask: by release, then in the order of the roster's lines */
      const held = (group, key, id) => doneB.filter((x) => x[group]).slice().sort((a, b) => (a.rel ? 0 : 1) - (b.rel ? 0 : 1) || cmpB((a.rel || {}).version, (b.rel || {}).version) || a.line - b.line)
        .map((x) => [x, x[group].find((e) => e[key] === id)]).filter((p) => p[1]);
      const fields = {}; linesB.forEach((x) => { fields[x.r.slug] = { name: x.r.name, art: x.art || '', whole: true }; });
      const release = (pairs) => pairs.map((p) => p[0].rel).filter(Boolean).sort((a, b) => cmpB(a.version, b.version))[0] || null;
      return { fields, lines: linesB, done: doneB, cmp: cmpB, tables: { KINDS: BKINDS, TONES: BTONES, INKS: BINKS, LEVELS: BLEVELS, FIXED: BFIXED, MODES: BMODES, FEATURES: BFEATURES },
        whereItem: (id) => held('items', 'item', id).map(([x, e]) => ({ battlefield: x.r.slug, spawn: e.spawn })),
        whereEnemy: (id) => held('enemies', 'enemy', id).map(([x, e]) => ({ battlefield: x.r.slug, spawn: e.spawn, rule: e.rule })),
        itemRelease: (id) => release(held('items', 'item', id)), enemyRelease: (id) => release(held('enemies', 'enemy', id)) };
    })();

    /* ---- 7g. the items (items pages rework, 2026-12-23): the data files, data/items.js, every sheet and items.html.
            Worked out here on its own: it must never share code with tools/site/sync_items.py ---- */
    {
      const FIXI = ' (run tools/site/sync_items.py --apply)';
      const ITAGS = ctx.ITEM_TAGS || {};
      // type: colour, held (works while held, never used), the note beside "Effect", the id of its definition in The Catechism
      const ITYPES = { Consumable: ['#6ad896', false, 'Used with the Item action', 'consumable'], Throwable: ['#ff8a5d', false, 'Used with the Item action', 'throwable'],
        Deployable: ['#6bb4ff', false, 'Used with the Item action', 'deployable'], Trinket: ['#ffd680', true, 'Works while held — never used with the Item action', 'trinket'] };
      const catHtml = lookup('catechism.html') === 'ok' ? fs.readFileSync(path.join(ROOT, 'catechism.html'), 'utf8') : '';
      const catId = (id) => new RegExp('\\bid="' + id + '"').test(catHtml);
      const icat = (t) => (TAGS[t] || ITAGS[t] || {}).category;
      const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const namesItem = (line, name) => { const t = bare(line); return new RegExp('"' + esc(name) + '"').test(t) || new RegExp('(?<![\\w"])' + esc(name) + '(?=\\s+items?\\b)').test(t); };
      const grantsIt = (line) => /\b(?:[Gg]ains?|[Gg]rants?)\b/.test(bare(line));
      const az = (n) => String(n).replace(/^the\s+/i, '').toLowerCase();
      const initials = (n) => String(n).replace(/^the\s+/i, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
      const uniOf = (u) => { const o = {}; (IDX.universes || []).concat(AMB.universes || []).filter((x) => x.id === u).forEach((x) => ['title', 'color', 'emblem'].forEach((k) => { if (x[k] && !o[k]) o[k] = x[k]; })); return o; };
      const launch = Object.keys(CH).map((s) => CH[s].release).filter((r) => r && r.version === 'v1.0.0' && r.date).map((r) => r.date).sort()[0] || '';

      Object.keys(ITAGS).forEach((t) => {
        if (TAGS[t]) itemData.push('data/item-tags.js: "' + t + '" is in data/tags.js too');
        if (!CATS.some((c) => c[0] === ITAGS[t].category) || !ITAGS[t].def) itemData.push('data/item-tags.js: "' + t + '" needs one of the six categories and a definition');
      });
      itemFiles.filter((f) => !ITEM[f.slice(0, -3)]).forEach((f) => itemData.push('data/items/' + f + ': defines no ITEM_DATA["' + f.slice(0, -3) + '"] (the key is the file\'s name)'));
      if (!catId('items')) itemData.push('catechism.html has no id="items" (where a type badge leads until its own definition is written)');

      // the battlefields: each one's name and picture, from the roster and its file (BFD, above); no battlefield page is read
      const fields = BFD.fields;

      // every string of a Champion file that is not an effect line of the Leader Ability or of a kit
      const outside = (c) => { const o = [], walk = (v, at) => { if (typeof v === 'string') o.push([at, v]); else if (Array.isArray(v)) v.forEach((x, i) => walk(x, at + '[' + i + ']')); else if (v && typeof v === 'object') Object.keys(v).forEach((k) => walk(v[k], at ? at + '.' + k : k)); };
        const sans = (a, at) => { if (!a) return; const b = Object.assign({}, a); delete b.effects; walk(b, at); };
        Object.keys(c).forEach((k) => { if (k === 'leader') sans(c.leader, 'leader'); else if (k === 'forms') (c.forms || []).forEach((f, i) => { const g = Object.assign({}, f), kit = f.kit || {}, at = 'forms[' + i + ']'; delete g.kit; walk(g, at);
          sans(kit.basic, at + '.kit.basic'); sans(kit.corePassive, at + '.kit.corePassive'); ['specials', 'passives', 'ultimatums'].forEach((g2) => (kit[g2] || []).forEach((a, j) => sans(a, at + '.kit.' + g2 + '[' + j + ']'))); }); else walk(c[k], k); });
        return o; };

      const iOrder = Object.keys(ITEM).sort((a, b) => { const x = [az(ITEM[a].name || a), a], y = [az(ITEM[b].name || b), b]; return x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] < y[1] ? -1 : 1; });
      const shown = (s) => !!(s.art && CRD && CRD.get(s.art) && lookup(s.art) === 'ok');
      const faceOf = (s) => (shown(s) ? '../' + s.art : 'letter ' + initials(s.name)[0] + ' ' + (ITYPES[s.type] || ['#6ad896'])[0]);
      for (const slug of order) (CH[slug].items || []).forEach((id) => { if (!ITEM[id]) itemMakers.push('data/champions/' + slug + '.js lists the item ' + id + ', which has no data/items/' + id + '.js'); });
      const wantItems = {}, onItemPage = [];
      iOrder.forEach((id, pos) => {
        const s = ITEM[id], at = 'data/items/' + id + '.js: ', bad = (m) => itemData.push(at + m), href = 'items/' + id + '.html';
        /* 1. the data file */
        if (s.slug !== id) bad('slug should be \'' + id + '\'');
        ['name', 'type', 'art', 'summary', 'description'].forEach((k) => { if (typeof s[k] !== 'string' || !s[k].trim()) bad('no ' + k); });
        const T = ITYPES[s.type];
        if (!T) { bad('unknown type "' + s.type + '" (Consumable, Throwable, Deployable or Trinket)'); return; }
        const [tcol, held, note, anchor] = T;
        if (/\.\s*$/.test(s.summary || '')) bad('summary ends with a full stop (the sheet adds it)');
        const uni = s.universe || 'multiversal', U = uniOf(uni), link = uniLink[uni];
        if (s.universe === 'multiversal') bad('leave `universe` out for Multiversal');
        if (!U.title || !U.color) bad('unknown universe "' + uni + '"');
        if (!link) bad('no Universe link in data/links.js for the universe ' + uni);
        if (s.art && CRD && CRD.get(s.art) && lookup(s.art) !== 'ok') bad(s.art + ' has a credit in data/image-credits.js but the file is ' + lookup(s.art));
        if (s.art && !(CRD && CRD.get(s.art))) itemArt.push(s.name + ': ' + s.art);
        const e = s.effect || {}, lines = Array.isArray(e.lines) ? e.lines : [];
        if (typeof e.name !== 'string' || !e.name.trim()) bad('the effect has no name');
        if (!lines.length || lines.some((l) => typeof l !== 'string' || !l.trim())) bad('effect.lines is a list of lines');
        if (held && ('target' in e || 'range' in e)) bad('a ' + s.type + ' is held, never used: leave out effect.target and effect.range');
        if (!held && (typeof e.target !== 'string' || !e.target.trim())) bad('the effect has no target');
        if ('range' in e && (typeof e.range !== 'string' || !e.range.trim() || e.range === 'N/A')) bad('effect.range is left out when the item has none');
        Object.keys(e).forEach((k) => { if (!['name', 'target', 'range', 'lines'].includes(k)) bad('unknown effect field "' + k + '"'); });
        const tags = s.tags || [];
        tags.forEach((t) => { if (!icat(t)) bad('the tag "' + t + '" is in neither data/tags.js nor data/item-tags.js'); });
        if (new Set(tags).size !== tags.length) bad('a tag is listed twice');
        if (!Array.isArray(s.changelog)) bad('changelog is a list');
        (s.changelog || []).forEach((x) => { if (!x.version || !/^\d{4}-\d{2}-\d{2}$/.test(x.date || '')) bad('a changelog entry needs a version and a date like 2027-04-28');
          if ((x.changes || []).some((c) => c.type === 'release')) bad('the release is not a changelog entry: it is the badge'); });
        if (s.release != null && !(/^v\d+\.\d+\.\d+$/.test(s.release.version || '') && /^\d{4}-\d{2}-\d{2}$/.test(s.release.date || ''))) bad('release reads { version: \'v1.12.0\', date: \'2028-04-28\' }');

        /* 2. found on: every battlefield whose file holds it, with the spawn text that file gives it (BFD). Its own file says nothing of it */
        if ('foundOn' in s) bfOwn.push(at + '`foundOn` is not written in an item\'s file any more: an item is found where a battlefield\'s file lists it (data/battlefields/<slug>.js, `items`)');
        const found = BFD.whereItem(id);

        /* 3. who creates it: the kits and the `items` lists agree, both ways */
        const kits = [];
        for (const slug of order) {
          const c = CH[slug], cards = theirKit(c).map(([slot, color, a]) => ({ slot, color, a, lines: (a.effects || []).filter((l) => typeof l === 'string' && namesItem(l, s.name)) })).filter((x) => x.lines.length);
          cards.forEach((x) => { x.grants = x.lines.some(grantsIt); });
          const creator = cards.some((x) => x.grants), listed = (c.items || []).includes(id);
          if (creator && !listed) itemMakers.push(id + ': ' + bySlug[slug].name + ' has a line that grants it but does not list it in `items` (data/champions/' + slug + '.js)');
          if (!creator && listed) itemMakers.push(id + ': ' + bySlug[slug].name + ' lists it in `items`, but no line of their Leader Ability or kit Gains or Grants it');
          outside(c).forEach(([where, t]) => { if (namesItem(t, s.name)) itemElsewhere.push('data/champions/' + slug + '.js, ' + where + ': ' + bare(t).slice(0, 90)); });
          if (cards.length) kits.push({ slug, r: bySlug[slug], c, cards, creator });
        }
        const makers = kits.filter((k) => k.creator);
        const rels = makers.map((k) => k.c.release).filter((r) => r && r.version).sort((a, b) => { const x = ver(a.version), y = ver(b.version); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; });
        const rel = s.release || rels[0] || BFD.itemRelease(id) || { version: 'v1.0.0', date: launch };      // its own, its creators', its battlefields', the launch
        wantItems[id] = { name: s.name, img: s.art, href, type: s.type, desc: s.type + ' · ' + s.summary };
        // what items.html says of it (read further down)
        onItemPage.push({ id, s, tcol, held, uni, U, tags, href, e, pic: shown(s), credit: shown(s) ? txt(CRD.html(s.art)) : 'No picture yet',
          backdrop: uni !== 'multiversal' && (IDX.universes || []).concat(AMB.universes || []).some((x) => x.id === uni && x.backdrop) ? uni : '',
          makers: makers.map((k) => ({ slug: k.slug, name: k.r.name, portrait: k.r.portrait || '', accent: ((k.c.colors || {}).accent) || '#9aa0ab', grants: k.cards.filter((x) => x.grants).map((x) => x.slot + ' · ' + x.a.name) })),
          found: found.map((x) => ({ slug: x.battlefield, name: fields[x.battlefield].name, spawn: x.spawn })),
          rel: { cls: 'sp-release' + (rel.version !== 'v1.0.0' && out(rel.version) ? ' is-upcoming' : ''), text: rel.version === 'v1.0.0' ? 'Launch · v1.0.0' : (out(rel.version) ? 'Coming in ' : 'Added in ') + rel.version, date: day(rel.date) } });

        /* 4. its sheet */
        if (lookup(href) !== 'ok') { itemSheet.push(href + ' does not exist' + FIXI); return; }
        const html = fs.readFileSync(path.join(ROOT, href), 'utf8');
        if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html) || html.includes('\r')) { itemSheet.push(href + ': does not end with one </html>, or has Windows line endings'); return; }
        const tag = (/<body[^>]*>/.exec(html) || [''])[0], tagWant = '<body class="entity-sheet item-sheet" data-page="item" data-universe="' + uni + '" data-item="' + id + '" style="--accent:' + tcol + '">';
        if (tag !== tagWant) itemFrame.push(href + ': ' + (tag || 'no body tag') + ' · should be ' + tagWant);
        first(href + ' stylesheets', all(/<link rel="stylesheet" href="([^"]*)">/g, html).map((m) => m[1]), ['../css/site-bar.css', '../css/champion-sheet.css', '../css/entity-sheet.css', '../css/item-sheet.css'], itemFrame);
        first(href + ' scripts', all(/<script\b([^>]*)>/g, html).map((m) => (/src="([^"]*)"/.exec(m[1]) || ['', 'a script written in the page'])[1]), SHEET_SCRIPTS, itemFrame);
        if (/<style\b/.test(html)) itemFrame.push(href + ': has a <style> of its own');
        if (!/<\/script>\s*<\/body>\s*<\/html>\s*$/.test(html)) itemFrame.push(href + ': the shell should be the last thing in the body');
        const barWant = (ctx.SITE_NAV || []).map((n) => '../' + n.href + '|' + n.label + '|' + (n.id === 'items' ? 'true' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
        const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
          .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + ((/aria-current="([^"]*)"/.exec(a[1]) || [])[1] || '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
        if (navs.length !== 2 || navs.some((n) => n !== barWant)) itemFrame.push(href + ': its site bar differs from data/site-nav.js');
        if (all(/<a class="skip-link" href="#main">/g, html).length !== 1 || !/<main class="cs-right" id="main" tabindex="-1">/.test(html) || (html.match(/<h1\b/g) || []).length !== 1) itemFrame.push(href + ': needs one skip link, <main class="cs-right" id="main" tabindex="-1"> and one h1');

        // what the data says the page says, top to bottom
        const prev = ITEM[iOrder[(pos + iOrder.length - 1) % iOrder.length]], next = ITEM[iOrder[(pos + 1) % iOrder.length]];
        const typeHref = '../catechism.html#' + (catId(anchor) ? anchor : 'items'), upcoming = rel.version !== 'v1.0.0' && out(rel.version);
        const cardOf = (level, color, name, slot, meta, ls) => ['ability: ' + [level, color, name, slot, meta].join(' | ')].concat(...ls.map((l) => ['  line: ' + l]
          .concat(quotedWant(l))));
        const none = [makers.length ? '' : 'No Champion creates it', found.length ? '' : 'No battlefield spawns it'].filter(Boolean);
        const want = ['title: ' + s.name + ' — Champions Ultimate Edition', 'crumb: ../index.html | Home', 'crumb: ../items.html | Items', 'crumb: here | ' + s.name,
          'prev: ../items/' + prev.slug + '.html | Previous item: ' + prev.name + ' | ' + faceOf(prev) + ' | ' + prev.name, 'count: ' + (pos + 1) + ' / ' + iOrder.length,
          'next: ../items/' + next.slug + '.html | Next item: ' + next.name + ' | ' + faceOf(next) + ' | ' + next.name]
          .concat(shown(s) ? ['art: ../' + s.art + ' | ' + s.name + ' | ' + (s.focus || ''), 'credit: ' + txt(CRD.html(s.art))] : ['tile: ' + initials(s.name) + ' | ' + s.name, 'credit: No picture yet'])
          .concat(makers.length ? ['panel: Created by'].concat(makers.map((k) => { const g = k.cards.filter((x) => x.grants).map((x) => x.slot + ' · ' + x.a.name), n = g.length - 1;
            return 'by: ../champions/' + k.slug + '.html | ../' + k.r.portrait + ' | ' + k.r.name + ' | ' + g.join('; ') + ' | ' + (n ? k.r.name + ': ' + g[0] + ' and ' + n + ' more ' + (n === 1 ? 'ability' : 'abilities') : ''); })) : [])
          .concat(found.length ? ['panel: Found on'].concat(found.map((x) => 'on: ../battlefields/' + x.battlefield + '.html | ../' + fields[x.battlefield].art + ' | ' + fields[x.battlefield].name + ' | ' + x.spawn + ' | ')) : [])
          .concat(none.length ? ['note: ' + none.join('. ') + '.'] : [])
          .concat(link ? ['panel: Links', 'pill: ../' + LINKS[link].href + ' | ' + link + ' | ' + LCOL.universe] : [])
          .concat(tags.length ? ['panel: Tags'] : [], ...CATS.filter(([cat]) => tags.some((t) => icat(t) === cat)).map(([cat, col]) => ['tags: ' + cat + ' | ' + col].concat(tags.filter((t) => icat(t) === cat).map((t) => 'tag: ' + t + ' | ' + ((TAGS[t] || ITAGS[t]).def || '')))))
          .concat(['name: ' + s.name, 'type: ' + s.type + ' → | ' + typeHref + ' | ' + s.type + ': how this type of item works, in The Catechism',
            'universe: ' + U.title + ' | ' + U.color + ' | ' + (U.emblem ? '../' + U.emblem : 'letter ' + String(U.title).replace(/^the\s+/i, '')[0].toUpperCase()),
            'release: cs-release' + (upcoming ? ' is-upcoming' : '') + ' | ' + (rel.version === 'v1.0.0' ? 'Launch · v1.0.0' : (out(rel.version) ? 'Coming in ' : 'Added in ') + rel.version) + ' | ' + day(rel.date),
            'summary: ' + s.summary + '.'], proseWant(s.summary), ['description: ' + s.description], proseWant(s.description), ['kit: Effect ' + note])
          .concat(cardOf('h3', tcol, e.name, s.type, held ? 'Held' : ['Target: ' + e.target].concat(e.range ? ['Range: ' + e.range] : []).join(' · '), lines))
          .concat(...kits.map((k) => ['group: In ' + k.r.name + '’s kit'].concat(...k.cards.map((x) => cardOf('h4', x.color, x.a.name, x.slot, '', x.lines)))))
          .concat(['panel: About', 'description: ' + s.description], proseWant(s.description))
          .concat((s.changelog || []).length ? ['panel: Changelog'] : [], ...(s.changelog || []).map((x) => ['log: ' + x.version + ' | ' + day(x.date)]
            .concat((x.changes || []).map((c) => 'change: ' + c.type + ' | ' + ({ buff: 'Buff', nerf: 'Nerf', rework: 'Rework' }[c.type] || c.type) + ' | ' + c.text), x.rationale ? ['why: ' + x.rationale] : [])));

        // what the page says, read in the order it is written
        const at2 = (re, s2) => (re.exec(s2) || [])[1] || '';
        const READ = [
          [/<title>([\s\S]*?)<\/title>/g, (m) => ['title: ' + txt(m[1])]],
          [/<ol class="cs-crumbs">([\s\S]*?)<\/ol>/g, (m) => all(/<li>([\s\S]*?)<\/li>/g, m[1]).map((x) => 'crumb: ' + (at2(/href="([^"]*)"/, x[1]) || 'here') + ' | ' + txt(x[1]))],
          [/<a class="cs-pn-btn is-(prev|next)" rel="(prev|next)" href="([^"]*)" aria-label="([^"]*)"><span class="cs-pn-arrow" aria-hidden="true">[←→]<\/span>(?:<img class="cs-pn-face" src="([^"]*)" alt="" loading="lazy">|<span class="cs-pn-face it-pn-letter" aria-hidden="true" style="--acc:([^"]*)">([^<]*)<\/span>)<span class="cs-pn-text"><span class="cs-pn-k">(?:Previous|Next)<\/span><span class="cs-pn-name">([^<]*)<\/span><\/span><\/a>/g,
            (m) => [(m[1] === m[2] ? m[1] : 'prev/next mixed') + ': ' + m[3] + ' | ' + un(m[4]) + ' | ' + (m[5] != null ? m[5] : 'letter ' + m[7] + ' ' + m[6]) + ' | ' + un(m[8])]],
          [/<span class="cs-pn-count">([^<]*)<\/span>/g, (m) => ['count: ' + m[1]]],
          [/<div class="cs-portrait character-image no-anim"><img src="([^"]*)" alt="([^"]*)" class="is-on"(?: style="object-position:([^"]*)")?><\/div>/g, (m) => ['art: ' + m[1] + ' | ' + un(m[2]) + ' | ' + (m[3] || '')]],
          [/<div class="cs-portrait character-image no-anim it-tile" role="img" aria-label="([^"]*)"><span aria-hidden="true">([^<]*)<\/span><\/div>/g, (m) => ['tile: ' + m[2] + ' | ' + un(m[1])]],
          [/<div class="cs-credit cs-portrait-credit">([\s\S]*?)<\/div><\/div>/g, (m) => ['credit: ' + txt(m[1])]],
          [/<h2 class="cs-panel-title">([^<]*)<\/h2>/g, (m) => ['panel: ' + un(m[1])]],
          [/<a class="cs-ent (is-round|it-field)" href="([^"]*)"(?: aria-label="([^"]*)")?><span class="cs-ent-icon"><img src="([^"]*)" alt=""><\/span><span class="cs-ent-text"><span class="cs-ent-name">([^<]*)<\/span><span class="cs-ent-desc">([^<]*)<\/span><\/span><span class="cs-ent-go" aria-hidden="true">→<\/span><\/a>/g,
            (m) => [(m[1] === 'is-round' ? 'by: ' : 'on: ') + m[2] + ' | ' + m[4] + ' | ' + un(m[5]) + ' | ' + un(m[6]) + ' | ' + un(m[3] || '')]],
          [/<p class="it-quiet">([\s\S]*?)<\/p>/g, (m) => ['note: ' + txt(m[1])]],
          [/<a class="cs-pill" style="--c:([^"]*)" href="([^"]*)">([^<]*)<\/a>/g, (m) => ['pill: ' + m[2] + ' | ' + un(m[3]) + ' | ' + m[1]]],
          [/<div class="cs-tag-group" style="--c:([^"]*)"><div class="cs-tag-cat">([^<]*)<\/div>/g, (m) => ['tags: ' + m[2] + ' | ' + m[1]]],
          [/<span class="cs-pill"(?: title="([^"]*)")?>([^<]*)<\/span>/g, (m) => ['tag: ' + un(m[2]) + ' | ' + un(m[1] || '')]],
          [/<h1 class="name cs-name">([\s\S]*?)<\/h1>/g, (m) => ['name: ' + txt(m[1])]],
          [/<a class="cs-badge cs-role it-type" href="([^"]*)" aria-label="([^"]*)">([\s\S]*?)<\/a>/g, (m) => ['type: ' + txt(m[3]) + ' | ' + m[1] + ' | ' + un(m[2])]],
          [/<span class="cs-badge it-uni" style="--uc:([^"]*)">(?:<img alt="" src="([^"]*)">|<span class="it-uni-l" aria-hidden="true">([^<]*)<\/span>)([^<]*)<\/span>/g, (m) => ['universe: ' + un(m[4]) + ' | ' + m[1] + ' | ' + (m[2] != null ? m[2] : 'letter ' + m[3])]],
          [/<span class="cs-badge (cs-release(?: is-upcoming)?)"(?: title="([^"]*)")?>([^<]*)<\/span>/g, (m) => ['release: ' + m[1] + ' | ' + un(m[3]) + ' | ' + un(m[2] || '')]],
          [/<p class="cs-tagline">([\s\S]*?)<\/p>/g, (m) => ['summary: ' + marks(m[1])].concat(quotedHave(m[1]))],
          [/<p class="it-desc">([\s\S]*?)<\/p>/g, (m) => ['description: ' + marks(m[1])].concat(quotedHave(m[1]))],
          [/<h2 class="cs-kit-title">([\s\S]*?)<\/h2>/g, (m) => ['kit: ' + txt(m[1])]],
          [/<h3 class="cs-divider"><span>([^<]*)<\/span><\/h3>/g, (m) => ['group: ' + un(m[1])]],
          [/<article class="cs-ab is-full(?: it-effect)?" style="--acc:([^"]*)"><header class="cs-ab-head"><(h3|h4) class="cs-ab-name">([^<]*)<\/\2><span class="cs-ab-slot">([^<]*)<\/span><\/header>(?:<div class="cs-ab-meta">([^<]*)<\/div>)?<ul class="cs-ab-effects">([\s\S]*?)<\/ul><\/article>/g,
            (m) => ['ability: ' + [m[2], m[1], un(m[3]), un(m[4]), un(m[5] || '')].join(' | ')].concat(...all(/<li>([\s\S]*?)<\/li>/g, m[6]).map((x) => ['  line: ' + marks(x[1])]
              .concat(quotedHave(x[1]))))],
          [/<span class="cs-log-ver">([^<]*)<\/span><span class="cs-log-date">([^<]*)<\/span>/g, (m) => ['log: ' + un(m[1]) + ' | ' + un(m[2])]],
          [/<li class="is-([a-z]+)"><span class="cs-log-tag">([^<]*)<\/span><span>([\s\S]*?)<\/span><\/li>/g, (m) => ['change: ' + m[1] + ' | ' + m[2] + ' | ' + marks(m[3])]],
          [/<p class="cs-log-why">([\s\S]*?)<\/p>/g, (m) => ['why: ' + marks(m[1])]]
        ];
        const got = [];
        READ.forEach(([re, say]) => all(re, html).forEach((m) => got.push([m.index, say(m), m[0].length])));
        const have = [].concat(...got.sort((a, b) => a[0] - b[0]).map((x) => x[1]));
        first(href, have, want, itemSheet);
        // the effect card is the one marked it-effect, and it is the first card
        if (all(/<article class="cs-ab is-full it-effect"/g, html).length !== 1 || html.indexOf('<article class="cs-ab is-full it-effect"') !== html.indexOf('<article class="cs-ab')) itemSheet.push(href + ': the effect card should be the first card, marked it-effect' + FIXI);
        // and nothing else: with every part above taken out, no words are left in the page's body
        let rest = html; got.forEach(([i, , n]) => { rest = rest.slice(0, i) + ' '.repeat(n) + rest.slice(i + n); });
        const left = txt(rest.slice(rest.indexOf('<div class="cs-root">'), rest.lastIndexOf('<script'))).replace(/[←→]/g, '').trim();
        if (left) itemSheet.push(href + ': has words the data does not give: "' + left.slice(0, 80) + '"' + FIXI);
        if (strayTerm(html)) itemSheet.push(href + ': has a term outside an effect line, the summary and the description' + FIXI);
      });
      (entries(path.join(ROOT, 'items')) || []).filter((f) => f.endsWith('.html') && !iOrder.includes(f.slice(0, -5))).forEach((f) => itemSheet.push('items/' + f + ': no data file (a sheet is written from data/items/<slug>.js)'));

      /* ---- items.html: the index (part 2, 2026-12-23). One card and one spotlight panel per item, A to Z, and a filter that
              holds only what an item has, each pill with the number of items it leaves when pressed alone ---- */
      {
        const PAGE = 'items.html', html = lookup(PAGE) === 'ok' ? fs.readFileSync(path.join(ROOT, PAGE), 'utf8') : '';
        if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html) || html.includes('\r')) itemPageFrame.push(PAGE + (html ? ': does not end with one </html>, or has Windows line endings' : ': missing') + FIXI);
        else {
          // the frame
          const tag = (/<body[^>]*>/.exec(html) || [''])[0];
          if (tag !== '<body class="entity-index items-index">') itemPageFrame.push(PAGE + ': ' + (tag || 'no body tag') + ' · should be <body class="entity-index items-index"> (no data-page: js/entity-index.js says what the page is)');
          first(PAGE + ' stylesheets', all(/<link rel="stylesheet" href="([^"]*)">/g, html).map((m) => m[1]), ['css/site-bar.css', 'css/champions-roster.css', 'css/entity-index.css', 'css/items-index.css'], itemPageFrame);
          first(PAGE + ' scripts', all(/<script\b([^>]*)>/g, html).map((m) => (/src="([^"]*)"/.exec(m[1]) || ['', 'a script written in the page'])[1]), ['js/entity-index.js', 'js/site-page.js', 'lore/archive-shell.js'], itemPageFrame);
          ['css/entity-index.css', 'css/items-index.css', 'js/entity-index.js'].forEach((f) => { if (lookup(f) !== 'ok') itemPageFrame.push(f + ' does not exist'); });
          // what js/entity-index.js reads from the page: what it is, its nouns, what the search looks in, and how each filter group matches
          if (!/<div class="roster-layout" id="roster-layout" data-entity="items" data-noun="item" data-nouns="items">/.test(html)) itemPageFrame.push(PAGE + ': #roster-layout should carry data-entity="items" data-noun="item" data-nouns="items" (js/entity-index.js reads them)');
          if (!/<div class="flat-grid card-grid" id="flat-grid" data-search="name by on">/.test(html)) itemPageFrame.push(PAGE + ': #flat-grid should carry data-search="name by on" (the search looks in the cards\' data-name, data-by and data-on)');
          first(PAGE + ' filter groups', all(/<div class="filter-sec is-open" data-sec="([a-z]+)" data-match="([a-z]*)"( data-attr="[a-z]*")?/g, html).map((m) => m[1] + ' ' + m[2] + (m[3] || '')),
            ['type any', 'src any', 'uni any', 'tag all data-attr="tags"'], itemPageFrame);
          if (/<style\b/.test(html)) itemPageFrame.push(PAGE + ': has a <style> of its own');
          if (!/<\/script>\s*<\/body>\s*<\/html>\s*$/.test(html)) itemPageFrame.push(PAGE + ': the shell should be the last thing in the body');
          const barWant = (ctx.SITE_NAV || []).map((n) => n.href + '|' + n.label + '|' + (n.id === 'items' ? 'page' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
          const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
            .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + ((/aria-current="([^"]*)"/.exec(a[1]) || [])[1] || '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
          if (navs.length !== 2 || navs.some((n) => n !== barWant)) itemPageFrame.push(PAGE + ': its site bar differs from data/site-nav.js');
          if (all(/<a class="skip-link" href="#main">/g, html).length !== 1 || !/<main class="roster-main" id="main" tabindex="-1">/.test(html) || (html.match(/<h1\b/g) || []).length !== 1) itemPageFrame.push(PAGE + ': needs one skip link, <main class="roster-main" id="main" tabindex="-1"> and one h1');
          ['toolbar', 'search', 'filter-toggle', 'filter-count', 'count', 'total', 'roster-layout', 'filter-panel', 'clear-filters', 'filter-close', 'filter-find', 'filter-find-none', 'active-chips', 'flat-grid', 'no-results', 'clear-everything', 'spotlight', 'scrim', 'items-status']
            .forEach((x) => { if (all(new RegExp(' id="' + x + '"', 'g'), html).length !== 1) itemPageFrame.push(PAGE + ': needs one id="' + x + '" (js/entity-index.js looks for it)'); });
          const ids = all(/ id="([^"]*)"/g, html).map((m) => m[1]), twice = ids.filter((x, i) => ids.indexOf(x) !== i);
          if (twice.length) itemPageFrame.push(PAGE + ': the id "' + twice[0] + '" is there twice (an item\'s slug is its spotlight\'s id)');

          // what the data says the page says, top to bottom
          const P = onItemPage, left = (f) => P.filter(f).length, say = (n) => n + (n === 1 ? ' item' : ' items');
          const pillWant = (k, v, label, n, col) => 'pill: ' + [k, v, label, n, col, label + ', ' + say(n)].join(' | ');
          const srcOf = (o) => [o.makers.length ? 'champion' : '', o.found.length ? 'battlefield' : ''].filter(Boolean);
          const list = (a) => (a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
          const markU = (U2) => U2.emblem || 'letter ' + String(U2.title).replace(/^the\s+/i, '')[0].toUpperCase();
          // Multiversal first (the page's own universe), then A to Z by title, a leading "The" ignored
          const unis = [...new Set(P.map((o) => o.uni))].sort((a, b) => { const x = [a !== 'multiversal', az(uniOf(a).title)], y = [b !== 'multiversal', az(uniOf(b).title)]; return x[0] !== y[0] ? (x[0] ? 1 : -1) : x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0; });
          const tagOrder = Object.keys(ITAGS).concat(Object.keys(TAGS));
          const byLine = (k) => 'by: champions/' + k.slug + '.html | ' + k.portrait + ' | ' + k.name + ' | ' + k.grants[0] + (k.grants.length > 1 ? ' +' + (k.grants.length - 1) : '') + ' | '
            + (k.grants.length > 1 ? k.name + ': ' + k.grants[0] + ' and ' + (k.grants.length - 1) + ' more ' + (k.grants.length === 2 ? 'ability' : 'abilities') : '');
          const want = ['title: Items — Champions Ultimate Edition', 'crumb: index.html | Home', 'crumb: here | Items', 'h1: Items', 'count: ' + P.length + ' / ' + P.length, 'sec: type | Types']
            .concat(Object.keys(ITYPES).filter((x) => left((o) => o.s.type === x)).map((x) => pillWant('type', x, x, left((o) => o.s.type === x), ITYPES[x][0])), ['sec: src | Source'],
              [['champion', 'Created by a Champion'], ['battlefield', 'Found on a battlefield']].filter(([k]) => left((o) => srcOf(o).includes(k))).map(([k, lab]) => pillWant('src', k, lab, left((o) => srcOf(o).includes(k)), '#f3a75c')), ['sec: uni | Universes'],
              unis.map((u) => pillWant('uni', u, uniOf(u).title, left((o) => o.uni === u), uniOf(u).color)), ['sec: tag | Mechanic tags'],
              ...CATS.map(([cat, col]) => { const mine = tagOrder.filter((x) => icat(x) === cat && left((o) => o.tags.includes(x)));
                return mine.length ? ['cat: ' + cat + ' | ' + col + ' | ' + mine.length].concat(mine.map((x) => pillWant('tag', x, x, left((o) => o.tags.includes(x)), col))) : []; }),
              ...P.map((o) => ['card: ' + [o.id, o.s.name, o.makers.map((k) => k.name).join('|'), o.found.map((b) => b.name).join('|'), o.backdrop, o.s.type, srcOf(o).join('|'), o.uni, o.tags.join('|'), o.href,
                o.pic ? o.s.art : 'letters ' + initials(o.s.name), o.tcol, o.U.title, o.U.color, markU(o.U),
                [o.s.name, o.s.type].concat(o.makers.length ? ['created by ' + list(o.makers.map((k) => k.name))] : [], o.found.length ? ['found on ' + list(o.found.map((b) => b.name))] : []).join(', ')].join(' | '),
                'from: ' + o.makers.slice(0, 3).map((k) => k.portrait + ' ' + k.accent).join('; ') + ' | ' + (o.makers.length > 3 ? '+' + (o.makers.length - 3) : '') + ' | '
                  + (o.found.length ? (o.found.length === 1 ? o.found[0].name : o.found.length + ' battlefields') + ' | ' + o.found.length : ' | ')]),
              ...P.map((o, i) => ['spot: ' + o.id + ' | ' + (i ? 'panel' : 'first') + ' | ' + o.tcol].concat(o.pic ? ['art: ' + o.s.art + ' | ' + o.s.name] : ['tile: ' + initials(o.s.name)], ['credit: ' + o.credit, 'name: ' + o.s.name,
                'badges: ' + [o.s.type, o.U.title + ' ' + o.U.color + ' ' + markU(o.U), o.rel.cls, o.rel.text, o.rel.date].join(' | '), 'open: ' + o.href, 'summary: ' + o.s.summary + '.', 'h: Effect · ' + o.e.name],
                o.held ? ['fact: USE | Held, not used'] : ['fact: TARGET | ' + o.e.target].concat(o.e.range ? ['fact: RANGE | ' + o.e.range] : []),
                o.makers.length ? ['h: Created by'].concat(o.makers.map(byLine)) : [],
                o.found.length ? ['h: Found on'].concat(o.found.map((b) => 'on: battlefields/' + b.slug + '.html | ' + fields[b.slug].art + ' | ' + b.name + ' | ' + b.spawn + ' | ')) : [],
                o.tags.length ? ['h: Tags'] : [], ...CATS.map(([cat, col]) => o.tags.filter((x) => icat(x) === cat).map((x) => 'tag: ' + x + ' | ' + col + ' | ' + ((TAGS[x] || ITAGS[x]).def || ''))))));

          // what the page says, read in the order it is written
          const at2 = (re, s2) => (re.exec(s2) || [])[1] || '';
          const markOf = (h) => at2(/<img [^>]*src="([^"]*)"/, h) || 'letter ' + txt(h);
          const fromOf = (h) => {      // the line under a card's name: faces, "+N", then the pin and the battlefield; anything else is said
            let rest = h; const faces = all(/<img class="it-face" src="([^"]*)" alt="" style="--fc:([^"]*)">/g, h).map((m) => m[1] + ' ' + m[2]), more = at2(/<span class="it-more">([^<]*)<\/span>/, h);
            const map = /<span class="it-map"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="[^"]*"\/><circle [^>]*\/><\/svg><span class="it-map-l">([^<]*)<\/span><span class="it-map-n">(\d+)<\/span><\/span>/.exec(h);
            rest = rest.replace(/<span class="it-faces">(?:<img class="it-face" src="[^"]*" alt="" style="--fc:[^"]*">)+(?:<span class="it-more">[^<]*<\/span>)?<\/span>/, '').replace(map ? map[0] : '\u0000', '');
            return 'from: ' + faces.join('; ') + ' | ' + more + ' | ' + (map ? un(map[1]) + ' | ' + map[2] : ' | ') + (rest ? ' | and more markup: ' + rest.slice(0, 40) : '');
          };
          const READ = [
            [/<title>([\s\S]*?)<\/title>/g, (m) => ['title: ' + txt(m[1])]],
            [/<nav class="crumb" aria-label="Breadcrumb">([\s\S]*?)<\/nav>/g, (m) => all(/<(a|span)( href="[^"]*"| aria-current="page")>([^<]*)<\/\1>/g, m[1]).map((x) => 'crumb: ' + (at2(/href="([^"]*)"/, x[2]) || 'here') + ' | ' + un(x[3]))],
            [/<h1 class="page-title">([^<]*)<\/h1><p class="page-subtitle">[^<]*<\/p>/g, (m) => ['h1: ' + un(m[1])]],
            [/<div class="count-badge"><span class="num" id="count">(\d+)<\/span> \/ <span id="total">(\d+)<\/span><span class="lg"> items<\/span><\/div>/g, (m) => ['count: ' + m[1] + ' / ' + m[2]]],
            [/<div class="filter-sec is-open" data-sec="([a-z]+)"[^>]*><button class="fold-head" type="button" aria-expanded="true"><span class="fold-chev"[\s\S]*?<\/span><span class="fold-label">([^<]*)<\/span><span class="fold-active"><\/span><\/button>/g, (m) => ['sec: ' + m[1] + ' | ' + un(m[2])]],
            [/<div class="filter-cat" data-cat="([^"]*)" style="--tc:([^"]*)"><button class="fold-head" type="button" aria-expanded="(?:true|false)" aria-label="([^"]*)"><span class="fold-chev"[\s\S]*?<\/span><span class="fold-label">([^<]*)<\/span><span class="fold-count" aria-hidden="true">(\d+)<\/span><span class="fold-active"><\/span><\/button>/g,
              (m) => ['cat: ' + (m[1] === m[4] && un(m[3]) === m[1] + ', ' + m[5] + (m[5] === '1' ? ' tag' : ' tags') ? m[1] : 'names differ') + ' | ' + m[2] + ' | ' + m[5]]],
            [/<button class="filter-pill" type="button" data-k="([a-z]+)" data-v="([^"]*)" aria-pressed="false" aria-label="([^"]*)" style="--tc:([^"]*)"><span class="pill-label">([^<]*)<\/span><span class="pill-n" aria-hidden="true">(\d+)<\/span><\/button>/g,
              (m) => ['pill: ' + [m[1], un(m[2]), un(m[5]), m[6], m[4], un(m[3])].join(' | ')]],
            [/<div class="card-cell" style="--accent:([^"]*)" data-id="([^"]*)" data-name="([^"]*)" data-by="([^"]*)" data-on="([^"]*)" data-backdrop="([^"]*)" data-type="([^"]*)" data-src="([^"]*)" data-uni="([^"]*)" data-tags="([^"]*)"><a class="champion-card" href="([^"]*)" data-type="([^"]*)" aria-label="([^"]*)" style="--accent:([^"]*)">(?:<div class="champion-image"><img alt="" src="([^"]*)"><\/div>|<div class="champion-image it-tile"><span aria-hidden="true">([^<]*)<\/span><\/div>)<div class="champion-overlay"><\/div><span class="card-uni( is-letter)?" aria-hidden="true" title="([^"]*)" style="--uc:([^"]*)">([\s\S]*?)<\/span><div class="role-badge" data-type="([^"]*)">([^<]*)<\/div><div class="champion-name"><span class="nm-main">([^<]*)<\/span><span class="nm-sub it-src">([\s\S]*?)<\/span><\/div><div class="accent-bar"><\/div><\/a><\/div>/g,
              (m) => ['card: ' + [m[2], m[3] === m[23] ? un(m[3]) : 'two names', un(m[4]), un(m[5]), m[6], m[7] === m[12] && m[7] === m[21] && m[7] === m[22] ? m[7] : 'types differ', m[8], m[9], un(m[10]), m[11],
                m[15] != null ? m[15] : 'letters ' + m[16], m[1] === m[14] ? m[1] : 'accents differ', un(m[18]), m[19], m[17] ? 'letter ' + txt(m[20]) : markOf(m[20]), un(m[13])].join(' | '), fromOf(m[24])]],
            [/<i class="sp-at" id="([^"]*)" hidden><\/i>\s*<article class="sp-panel( is-first)?" data-id="([^"]*)" style="--ac:([^"]*)">/g, (m) => ['spot: ' + (m[1] === m[3] ? m[1] : 'ids differ') + ' | ' + (m[2] ? 'first' : 'panel') + ' | ' + m[4]]],
            [/<div class="sp-art"><img src="([^"]*)" alt="([^"]*)"(?: loading="lazy")?><p class="sp-credit">([\s\S]*?)<\/p><\/div>/g, (m) => ['art: ' + m[1] + ' | ' + un(m[2]), 'credit: ' + txt(m[3])]],
            [/<div class="sp-art it-tile"><span class="it-tile-l" aria-hidden="true">([^<]*)<\/span><p class="sp-credit"><span class="cr-none it-nopic">([^<]*)<\/span><\/p><\/div>/g, (m) => ['tile: ' + m[1], 'credit: ' + un(m[2])]],
            [/<h2 class="sp-name" tabindex="-1"><span class="nm-main">([^<]*)<\/span><\/h2>/g, (m) => ['name: ' + un(m[1])]],
            [/<div class="sp-badges"><span class="sp-badge sp-role" data-type="([^"]*)">([^<]*)<\/span><span class="sp-badge sp-uni" style="--uc:([^"]*)">(<img alt="" src="[^"]*">|<span class="sp-uni-l" aria-hidden="true">[^<]*<\/span>)([^<]*)<\/span><span class="sp-badge (sp-release(?: is-upcoming)?)"(?: title="([^"]*)")?>([^<]*)<\/span><\/div>/g,
              (m) => ['badges: ' + [m[1] === m[2] ? m[1] : 'types differ', un(m[5]) + ' ' + m[3] + ' ' + markOf(m[4]), m[6], un(m[8]), un(m[7] || '')].join(' | ')]],
            [/<div class="sp-actions"><a class="sp-open" href="([^"]*)">Open sheet <span aria-hidden="true">→<\/span><\/a><\/div>/g, (m) => ['open: ' + m[1]]],
            [/<p class="sp-tagline">([\s\S]*?)<\/p>/g, (m) => ['summary: ' + marks(m[1])]],
            [/<h3 class="sp-h">([^<]*)<\/h3>/g, (m) => ['h: ' + un(m[1])]],
            [/<dl class="si-stats it-facts">([\s\S]*?)<\/dl>/g, (m) => all(/<div><dt>([^<]*)<\/dt><dd>([^<]*)<\/dd><\/div>/g, m[1]).map((x) => 'fact: ' + x[1] + ' | ' + un(x[2]))],
            [/<a class="si-by( it-bf)?" href="([^"]*)"(?: aria-label="([^"]*)")?><img src="([^"]*)" alt="" loading="lazy"><span class="si-by-t"><b>([^<]*)<\/b><i>([^<]*)<\/i><\/span><span class="si-by-go" aria-hidden="true">→<\/span><\/a>/g,
              (m) => [(m[1] ? 'on: ' : 'by: ') + m[2] + ' | ' + m[4] + ' | ' + un(m[5]) + ' | ' + un(m[6]) + ' | ' + un(m[3] || '')]],
            [/<span class="sp-link" style="--tc:([^"]*)" title="([^"]*)">([^<]*)<\/span>/g, (m) => ['tag: ' + un(m[3]) + ' | ' + m[1] + ' | ' + un(m[2])]]
          ];
          const got = [];
          READ.forEach(([re, sayIt]) => all(re, html).forEach((m) => got.push([m.index, sayIt(m), m[0].length])));
          first(PAGE, [].concat(...got.sort((a, b) => a[0] - b[0]).map((x) => x[1])), want, itemPage);
          // every spotlight is closed where it should be, and nothing else in the page has words the data does not give
          if (all(/<article class="sp-panel/g, html).length !== P.length || all(/<\/article>/g, html).length !== P.length) itemPage.push(PAGE + ': should hold ' + P.length + ' spotlight panels, one per item' + FIXI);
          let rest = html; got.forEach(([i, , n]) => { rest = rest.slice(0, i) + ' '.repeat(n) + rest.slice(i + n); });
          const FIXED = ['Skip to the content', 'Things a Champion can pick up, be handed, throw or hold in battle.', 'Filters', 'Clear all', '×', 'No types, sources, universes or tags match.', 'All items, A to Z',
            'Search, the filters and the spotlight need JavaScript. Every card opens its item’s sheet.', 'No items match', 'Try removing a filter or clearing the search.', 'Clear search and filters', 'Click an item to see it here.'];
          let over = txt(rest.slice(rest.indexOf('<header class="page-header">'), rest.lastIndexOf('<div class="scrim"')).replace(/<(nav|h1)\b[\s\S]*?<\/\1>/g, ' '));
          FIXED.forEach((w) => { over = over.split(w).join(' '); });
          if (over.replace(/\s+/g, '')) itemPage.push(PAGE + ': has words the data does not give: "' + over.replace(/\s+/g, ' ').trim().slice(0, 80) + '"' + FIXI);
          if (/\bcs-term\b/.test(html)) itemPage.push(PAGE + ': has a term (a status name there is plain words: only the sheets have terms)' + FIXI);
        }
      }

      // data/items.js: the same five fields, A to Z
      const haveItems = ctx.ITEMS || {};
      if (JSON.stringify(haveItems) !== JSON.stringify(wantItems)) {
        const ids = [...new Set(Object.keys(wantItems).concat(Object.keys(haveItems)))], off = ids.filter((id) => JSON.stringify(haveItems[id]) !== JSON.stringify(wantItems[id]));
        (off.length ? off : ['the order (A to Z by name)']).forEach((id) => itemIndex.push('data/items.js: ' + id + ' differs from the data files' + FIXI));
      }

      // every link to an item page, anywhere on the site, has the file's exact case (Windows forgives case, GitHub Pages doesn't)
      const SKIPDIR = new Set(['.git', '_backups', 'Claude outputs', 'images', 'audio', 'tools', 'analysis', 'node_modules']);
      const scan = (dir, rel) => (entries(dir) || []).forEach((f) => {
        const abs = path.join(dir, f), r = rel ? rel + '/' + f : f; let st; try { st = fs.statSync(abs); } catch (err) { return; }
        if (st.isDirectory()) { if (!SKIPDIR.has(f)) scan(abs, r); return; }
        if (!/\.(html|js)$/.test(f)) return;
        all(/(?:^|["'(\/\s=])items\/([A-Za-z0-9()._-]+\.html)/g, fs.readFileSync(abs, 'utf8')).forEach((m) => { const k = lookup('items/' + m[1]);
          if (k !== 'ok') itemCase.push(r + ' links to items/' + m[1] + (k === 'case' ? ', but the file is items/' + actualCase('items/' + m[1]).split('/')[1] : ', which does not exist')); });
      });
      scan(ROOT, '');
    }
    /* ---- 7h. the enemies (enemies pages rework, part 1, 2026-12-25): data/enemy-roster.js, the data files and every sheet.
            Worked out here on its own: it must never share code with tools/site/sync_enemies.py. enemies.html: the block after the sheets (part 2).
            The home page counts the roster's lines (section 7e) ---- */
    {
      const FIXE = ' (run tools/site/sync_enemies.py --apply)';
      const RFILE = 'data/enemy-roster.js', EDIR = 'data/enemies';
      ['data/enemy-roster.js', 'data/enemy-tags.js'].forEach((f) => { try { if (!load(f, false)) enemyRoster.push(f + ' does not exist'); } catch (e) { enemyRoster.push(f + ': ' + e.message); } });
      const enemyFiles = (entries(path.join(ROOT, EDIR)) || []).filter((f) => f.endsWith('.js') && !f.startsWith('_')).sort();
      enemyFiles.forEach((f) => { try { load(EDIR + '/' + f, true); } catch (e) { enemyData.push(EDIR + '/' + f + ': ' + e.message); } });
      const ER = Array.isArray(ctx.ENEMY_ROSTER) ? ctx.ENEMY_ROSTER : [], EN = ctx.ENEMY_DATA || {}, ETAGS = ctx.ENEMY_TAGS || {}, OTHER = { 'data/tags.js': TAGS, 'data/summon-tags.js': STAGS, 'data/item-tags.js': ctx.ITEM_TAGS || {} };
      if (!Array.isArray(ctx.ENEMY_ROSTER)) enemyRoster.push(RFILE + ' defines no ENEMY_ROSTER');
      const DISP = ['Hostile', 'Neutral Hostile'], DISPID = { 'Hostile': 'hostile', 'Neutral Hostile': 'neutral-hostile' }, dispLabel = (d) => d + ': what this disposition means, in The Catechism', RANKS = ['Boss', 'Mini-Boss'], RANK = ['Rank', '#e9c46a'], ECATS = [RANK].concat(CATS);
      // a mode: its colour, and the id of the mode in The Catechism, where its chip leads
      const EMODES = { 'Main Story': ['#6bb4ff', 'main-story'], 'Event Story': ['#c084fc', 'event-story'], Arena: ['#fca5a5', 'arena'], Clash: ['#fdba74', 'clash-mode'], 'The Dark Dimension': ['#a78bfa', 'dark-dimension'],
        'Crisis on Infinite Earths': ['#fde047', 'crisis-on-infinite-earths'], Flashpoint: ['#f5b921', 'flashpoint'], 'Danger Room': ['#67e8f9', 'danger-room'] };
      const ERESERVED = ['main', 'toolbar', 'search', 'filter-toggle', 'filter-count', 'count', 'total', 'roster-layout', 'filter-panel', 'filters-title', 'clear-filters', 'filter-close', 'filter-find', 'filter-find-none',
        'active-chips', 'flat-grid', 'no-results', 'clear-everything', 'spotlight', 'scrim', 'enemies-status', 'finished-toggle'];
      const catHtmlE = lookup('catechism.html') === 'ok' ? fs.readFileSync(path.join(ROOT, 'catechism.html'), 'utf8') : '';
      const ecat = (t) => (TAGS[t] || ETAGS[t] || {}).category;
      const azE = (n) => String(n).replace(/^the\s+/i, '').toLowerCase();
      const initialsE = (n) => String(n).replace(/^the\s+/i, '').split(/\s+/).slice(0, 2).filter((w) => /^[a-z0-9]/i.test(w)).map((w) => w[0]).join('').toUpperCase();
      const eUni = (u) => { const o = {}; (IDX.universes || []).concat(AMB.universes || []).filter((x) => x.id === u).forEach((x) => ['title', 'color', 'emblem'].forEach((k) => { if (x[k] && !o[k]) o[k] = x[k]; })); return o; };
      const cmpVer = (a, b) => { const x = ver(a), y = ver(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
      const hex = (v) => /^#[0-9a-fA-F]{6}$/.test(String(v || ''));
      const squash = (s) => String(s).replace(/\s+/g, ' ').trim();
      // a battlefield page is hand-written and uses entities txt() does not know (&mdash; in The Backrooms' False Exterior line)
      const plainE = (h) => txt(h).replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&hellip;/g, '…').replace(/&times;/g, '×').replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (m, d) => String.fromCodePoint(parseInt(d, 16)));

      /* 1. the tag file: Boss and Mini-Boss in the Rank category; a name lives in one tag file */
      Object.keys(ETAGS).forEach((t) => {
        Object.keys(OTHER).forEach((f) => { if (OTHER[f][t]) enemyData.push('data/enemy-tags.js: "' + t + '" is in ' + f + ' too (a tag lives in one file)'); });
        if (ETAGS[t].category !== RANK[0] && !CATS.some((c) => c[0] === ETAGS[t].category)) enemyData.push('data/enemy-tags.js: "' + t + '" needs a category (Rank, or one of the six)');
        if (!ETAGS[t].def) enemyData.push('data/enemy-tags.js: "' + t + '" needs a definition');
        if (ETAGS[t].draft) enemyDraft.push(t + ': ' + ETAGS[t].def);
      });
      RANKS.forEach((r) => { if (!ETAGS[r] || ETAGS[r].category !== RANK[0]) enemyData.push('data/enemy-tags.js: no "' + r + '" tag in the Rank category (the roster\'s `rank` needs it)'); });

      /* 2. the roster: every line, finished or planned */
      const seenE = new Set(), linesE = [];
      ER.forEach((r, i) => {
        const at = RFILE + ', ' + ((r && r.slug) || 'line ' + (i + 1)) + ': ', bad = (m) => enemyRoster.push(at + m);
        if (!r || typeof r.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\([a-z0-9]+(?:-[a-z0-9]+)*\))?$/.test(r.slug)) { bad('the slug is lower case, with - for spaces and a form in brackets'); return; }
        if (seenE.has(r.slug)) { bad('the slug is in the roster twice'); return; }
        seenE.add(r.slug);
        if (ERESERVED.includes(r.slug)) bad('the slug is an id enemies.html uses itself');
        if (typeof r.name !== 'string' || !r.name.trim()) bad('no name');
        if (!ROLES.includes(r.role)) bad('unknown role "' + r.role + '"');
        const U = eUni(r.universe);
        if (!U.title || !U.color) bad('unknown universe "' + r.universe + '"');
        const heldRel = BFD.enemyRelease(r.slug);       // an enemy a battlefield holds releases with it: its line carries no release
        if (heldRel && 'release' in r) bfOwn.push(at + 'a battlefield holds it, so its release is that battlefield\'s (data/battlefield-roster.js): take `release` off this line');
        const okRel = !!heldRel || (r.release && /^v\d+\.\d+\.\d+$/.test(r.release.version || '') && /^\d{4}-\d{2}-\d{2}$/.test(r.release.date || ''));
        if (!okRel) bad('release reads { version: \'v1.29.0\', date: \'2029-09-28\' }');
        if (r.rank != null && !RANKS.includes(r.rank)) bad('rank is \'Boss\' or \'Mini-Boss\' (or left out)');
        if (r.champion != null && !bySlug[r.champion]) bad('champion "' + r.champion + '" is not a slug of data/roster.js');
        Object.keys(r).filter((k) => !['slug', 'name', 'role', 'universe', 'release', 'rank', 'champion', 'finished'].includes(k)).forEach((k) => bad('unknown field "' + k + '"'));
        if ('finished' in r && r.finished !== true) bad('finished is true, or left out');
        if (r.finished === true && !EN[r.slug]) bad('is finished but has no ' + EDIR + '/' + r.slug + '.js');
        if (r.finished === true && lookup('enemies/' + r.slug + '.html') !== 'ok') bad('is finished but enemies/' + r.slug + '.html is ' + lookup('enemies/' + r.slug + '.html') + FIXE);
        linesE.push({ r, U, rel: heldRel || (okRel ? r.release : { version: 'v1.0.0', date: '' }) });
      });
      enemyFiles.filter((f) => !EN[f.slice(0, -3)]).forEach((f) => enemyRoster.push(EDIR + '/' + f + ': defines no ENEMY_DATA["' + f.slice(0, -3) + '"] (the key is the file\'s name)'));
      Object.keys(EN).filter((id) => !linesE.some((x) => x.r.slug === id && x.r.finished === true)).forEach((id) => enemyRoster.push(EDIR + '/' + id + '.js: no finished line for it in ' + RFILE));
      // release order, then A to Z (a leading "The" ignored); previous / next run through the finished ones
      linesE.sort((a, b) => cmpVer(a.rel.version, b.rel.version) || (azE(a.r.name) < azE(b.r.name) ? -1 : azE(a.r.name) > azE(b.r.name) ? 1 : a.r.slug < b.r.slug ? -1 : 1));
      const doneE = linesE.filter((x) => x.r.finished === true && EN[x.r.slug]);

      /* the battlefields: each one's name and picture, from the roster and its file (BFD, above); no battlefield page is read */
      const efields = BFD.fields;

      const shownE = (s) => !!(s.art && CRD && CRD.get(s.art) && lookup(s.art) === 'ok');
      const faceE = (x) => (shownE(EN[x.r.slug]) ? '../' + EN[x.r.slug].art : 'letter ' + initialsE(x.r.name)[0] + ' ' + (((EN[x.r.slug].colors || {}).accent) || '#9aa0ab'));
      doneE.forEach((x, pos) => {
        const r = x.r, id = r.slug, s = EN[id], U = x.U, rel = x.rel, at = EDIR + '/' + id + '.js: ', bad = (m) => enemyData.push(at + m), href = 'enemies/' + id + '.html';
        /* 3. the data file */
        if (s.slug !== id) bad('slug should be \'' + id + '\'');
        ['name', 'role', 'universe', 'release', 'rank', 'boss', 'champion'].forEach((k) => { if (k in s) bad('`' + k + '` belongs to the enemy\'s line in ' + RFILE + ', not to this file'); });
        ['subtitle', 'disposition', 'art', 'summary', 'quote'].forEach((k) => { if (typeof s[k] !== 'string' || !s[k].trim()) bad('no ' + k); });
        if (!DISP.includes(s.disposition)) bad('disposition is Hostile or Neutral Hostile');
        else if (!new RegExp('\\bid="' + DISPID[s.disposition] + '"').test(catHtmlE)) bad('catechism.html has no id="' + DISPID[s.disposition] + '" (where the disposition badge leads)');
        if (/\.\s*$/.test(s.summary || '')) bad('summary ends with a full stop (the sheet adds it)');
        if (!Array.isArray(s.description) || !s.description.length || s.description.some((p) => typeof p !== 'string' || !p.trim())) bad('description is a list of paragraphs');
        if ('phases' in s) bad('phases are not built yet: leave the field out');
        const KNOWN = ['slug', 'subtitle', 'disposition', 'art', 'focus', 'colors', 'summary', 'description', 'quote', 'stats', 'vitals', 'tags', 'modes', 'behaviour', 'rewards', 'kit', 'changelog'];
        Object.keys(s).filter((k) => !KNOWN.includes(k) && !['name', 'role', 'universe', 'release', 'rank', 'boss', 'champion', 'phases', 'appearsOn'].includes(k)).forEach((k) => bad('unknown field "' + k + '"'));
        if ('focus' in s && !/^\d{1,3}% \d{1,3}%$/.test(String(s.focus))) bad('focus should read like \'50% 22%\'');
        const colors = (s.colors && typeof s.colors === 'object') ? s.colors : {};
        if (!hex(colors.accent)) bad('colors.accent is a colour like \'#facc15\'');
        Object.keys(colors).forEach((k) => { if (!/^(?:accent|basic|ultimatum|special[1-9]|passive[1-9])$/.test(k)) bad('colors: unknown key "' + k + '"'); else if (!hex(colors[k])) bad('colors.' + k + ' is a colour like \'#facc15\''); });
        const accent = hex(colors.accent) ? colors.accent : '#9aa0ab';
        if (s.art && CRD && CRD.get(s.art) && lookup(s.art) !== 'ok') bad(s.art + ' has a credit in data/image-credits.js but the file is ' + lookup(s.art));
        if (s.art && !(CRD && CRD.get(s.art))) enemyArt.push(r.name + ': ' + s.art);
        const st = s.stats || {}, vi = s.vitals || {};
        Object.keys(st).filter((k) => !STAT.some((y) => y[0] === k)).forEach((k) => bad('unknown stat "' + k + '"'));
        Object.keys(vi).filter((k) => !VITAL.some((y) => y[0] === k)).forEach((k) => bad('unknown vital "' + k + '"'));
        Object.entries(Object.assign({}, st, vi)).forEach(([k, v]) => { if (k !== 'size' && typeof v !== 'number') bad(k + ' should be a plain number (leave the stat out when the enemy has none)'); });
        if (!/^\d+x\d+$/.test(st.size || '')) bad('stats.size should read like \'1x1\'');
        const tags = Array.isArray(s.tags) ? s.tags : [];
        if (!Array.isArray(s.tags)) bad('tags is a list');
        tags.filter((t) => !ecat(t)).forEach((t) => bad('the tag "' + t + '" is in neither data/tags.js nor data/enemy-tags.js'));
        if (new Set(tags).size !== tags.length) bad('a tag is listed twice');
        const ranked = tags.filter((t) => RANKS.includes(t));
        if (ranked.join() !== (r.rank ? [r.rank] : []).join()) bad('its Rank tag (' + (ranked.join(', ') || 'none') + ') and the `rank` of its line in ' + RFILE + ' (' + (r.rank || 'none') + ') disagree');
        const modes = Array.isArray(s.modes) ? s.modes : [];
        if (!modes.length) bad('modes is a list of at least one mode');
        modes.forEach((m) => { if (!EMODES[m]) bad('unknown mode "' + m + '"'); else if (!new RegExp('\\bid="' + EMODES[m][1] + '"').test(catHtmlE)) bad('catechism.html has no id="' + EMODES[m][1] + '" (where the ' + m + ' chip leads)'); });
        if (new Set(modes).size !== modes.length) bad('a mode is listed twice');
        const k0 = (s.kit && typeof s.kit === 'object') ? s.kit : {};
        Object.keys(k0).filter((k) => !['basic', 'specials', 'passives', 'ultimatum'].includes(k)).forEach((k) => bad('kit: unknown group "' + k + '"'));
        const kit = [];
        if (k0.basic) kit.push(['basic', 'Basic', 'basic', k0.basic]);
        (k0.specials || []).forEach((a, i) => kit.push(['specials', 'Special ' + (i + 1), 'special' + (i + 1), a]));
        (k0.passives || []).forEach((a, i) => kit.push(['passives', 'Passive ' + (i + 1), 'passive' + (i + 1), a]));
        if (k0.ultimatum) kit.push(['ultimatum', 'ULTIMATUM', 'ultimatum', k0.ultimatum]);
        if (!kit.length || kit.some((y) => !y[3] || !y[3].name || !Array.isArray(y[3].effects) || !y[3].effects.length || y[3].effects.some((l) => typeof l !== 'string' || !l.trim()))) { bad('every ability needs a name and effects, and the kit at least one ability'); return; }
        if (new Set(kit.map((y) => y[3].name)).size !== kit.length) bad('two abilities have the same name');
        // behaviour: each line is, word for word, a line of the ability it names
        if (!Array.isArray(s.behaviour)) bad('behaviour is a list');
        const beh = (Array.isArray(s.behaviour) ? s.behaviour : []).filter((b) => { const a = kit.find((y) => b && y[3].name === b.from);
          if (!a) { bad('behaviour: no ability is named "' + (b && b.from) + '"'); return false; }
          if (!a[3].effects.includes(b.line)) { bad('behaviour: "' + String(b.line).slice(0, 70) + '" is not, word for word, a line of ' + b.from); return false; }
          return true; }).map((b) => ({ src: b.from + ' · ' + kit.find((y) => y[3].name === b.from)[1], line: b.line }));
        if (new Set(beh.map((b) => b.src + '|' + b.line)).size !== beh.length) bad('behaviour lists a line twice');
        if ('rewards' in s && !(Array.isArray(s.rewards) && s.rewards.length && s.rewards.every((y) => y && ['when', 'what'].every((k) => typeof y[k] === 'string' && y[k].trim())))) bad('rewards is a list of { when, what } (leave the field out until it is decided)');
        const rewards = Array.isArray(s.rewards) ? s.rewards.filter((y) => y && typeof y.when === 'string' && typeof y.what === 'string') : [];
        if (!Array.isArray(s.changelog)) bad('changelog is a list');
        (s.changelog || []).forEach((e) => { if (!e.version || !/^\d{4}-\d{2}-\d{2}$/.test(e.date || '')) bad('a changelog entry needs a version and a date like 2029-10-12');
          if ((e.changes || []).some((c) => c.type === 'release')) bad('the release is not a changelog entry: it is the badge'); });

        /* 4. appears on: every battlefield whose file holds it, with the spawn line and the rule lines that file gives it (BFD).
              Its own file says nothing of it */
        if ('appearsOn' in s) bfOwn.push(at + '`appearsOn` is not written in an enemy\'s file any more: an enemy appears where a battlefield\'s file lists it (data/battlefields/<slug>.js, `enemies`)');
        const found = BFD.whereEnemy(id);

        /* 5. its sheet: the frame */
        if (lookup(href) !== 'ok') { enemySheet.push(href + ' does not exist' + FIXE); return; }
        const html = fs.readFileSync(path.join(ROOT, href), 'utf8');
        if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html) || html.includes('\r')) { enemySheet.push(href + ': does not end with one </html>, or has Windows line endings'); return; }
        const tag = (/<body[^>]*>/.exec(html) || [''])[0], tagWant = '<body class="entity-sheet enemy-sheet" data-page="enemy" data-universe="' + r.universe + '" data-enemy="' + id + '" style="--accent:' + accent + '">';
        if (tag !== tagWant) enemyFrame.push(href + ': ' + (tag || 'no body tag') + ' · should be ' + tagWant);
        first(href + ' stylesheets', all(/<link rel="stylesheet" href="([^"]*)">/g, html).map((m) => m[1]), ['../css/site-bar.css', '../css/champion-sheet.css', '../css/entity-sheet.css', '../css/enemy-sheet.css'], enemyFrame);
        first(href + ' scripts', all(/<script\b([^>]*)>/g, html).map((m) => (/src="([^"]*)"/.exec(m[1]) || ['', 'a script written in the page'])[1]), SHEET_SCRIPTS, enemyFrame);
        if (/<style\b/.test(html)) enemyFrame.push(href + ': has a <style> of its own');
        if (!/<\/script>\s*<\/body>\s*<\/html>\s*$/.test(html)) enemyFrame.push(href + ': the shell should be the last thing in the body');
        if (!new RegExp('<body[^>]*>\\n<!--[^\\n]*-->\\n<!-- SITE BAR: ').test(html)) enemyFrame.push(href + ': the site bar should be the first thing in <body>, after the "Written by" comment');
        const barWant = (ctx.SITE_NAV || []).map((n) => '../' + n.href + '|' + n.label + '|' + (n.id === 'enemies' ? 'true' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
        const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
          .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + ((/aria-current="([^"]*)"/.exec(a[1]) || [])[1] || '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
        if (navs.length !== 2 || navs.some((n) => n !== barWant)) enemyFrame.push(href + ': its site bar differs from data/site-nav.js');
        if (all(/<a class="skip-link" href="#main">/g, html).length !== 1 || !/<main class="cs-right" id="main" tabindex="-1">/.test(html) || (html.match(/<h1\b/g) || []).length !== 1) enemyFrame.push(href + ': needs one skip link, <main class="cs-right" id="main" tabindex="-1"> and one h1');

        /* 6. its sheet, word for word. What the data says the page says, top to bottom */
        const n = doneE.length, prev = doneE[(pos + n - 1) % n], next = doneE[(pos + 1) % n];
        const upcoming = rel.version !== 'v1.0.0' && out(rel.version);
        const have1 = [...STAT, ...VITAL].filter(([k]) => (k in st) || (k in vi)), lacks = [...STAT, ...VITAL].filter(([k]) => !(k in st) && !(k in vi)).map((y) => y[1]);
        const cardE = (full, color, name, slot, a) => ['ability: ' + [full ? 'full' : 'half', color, name, slot, metaOf(a)].join(' | ')].concat(...a.effects.map((l) => ['  line: ' + l].concat(proseWant(l))));
        const panels = (beh.length ? 1 : 0) + (found.length || modes.length ? 1 : 0) + (rewards.length ? 1 : 0);
        const modeWant = modes.filter((m) => EMODES[m]).map((m) => 'mode: ' + m + ' | ' + EMODES[m][0] + ' | ../catechism.html#' + EMODES[m][1] + ' | ' + m + ': what this mode is, in The Catechism');
        const want = ['title: ' + r.name + ' — Champions Ultimate Edition', 'crumb: ../index.html | Home', 'crumb: ../enemies.html | Enemies', 'crumb: here | ' + r.name]
          .concat(n > 1 ? ['prev: ../enemies/' + prev.r.slug + '.html | Previous enemy: ' + prev.r.name + ' | ' + faceE(prev) + ' | ' + prev.r.name] : [], ['count: ' + (pos + 1) + ' / ' + n],
            n > 1 ? ['next: ../enemies/' + next.r.slug + '.html | Next enemy: ' + next.r.name + ' | ' + faceE(next) + ' | ' + next.r.name] : [])
          .concat(shownE(s) ? ['art: ../' + s.art + ' | ' + r.name + ' | ' + (s.focus || ''), 'credit: ' + txt(CRD.html(s.art))] : ['tile: ' + initialsE(r.name) + ' | ' + r.name, 'credit: No picture yet'])
          .concat(['panel: Stats'], have1.map(([k, lab]) => 'stat: ' + lab + ' | ' + num(k, k in st ? st[k] : vi[k])))
          .concat(lacks.length ? ['note: Has no ' + (lacks.length > 1 ? lacks.slice(0, -1).join(', ') + ' or ' + lacks[lacks.length - 1] : lacks[0]) + '.'] : [])
          .concat(tags.length ? ['panel: Tags'] : [], ...ECATS.filter(([cat]) => tags.some((t) => ecat(t) === cat)).map(([cat, col]) => ['tags: ' + cat + ' | ' + col].concat(tags.filter((t) => ecat(t) === cat).map((t) => 'tag: ' + t + ' | ' + ((TAGS[t] || ETAGS[t]).def || '')))))
          .concat(['name: ' + r.name, 'subtitle: ' + s.subtitle, 'role: ' + r.role,
            'universe: ' + U.title + ' | ' + U.color + ' | ' + (U.emblem ? '../' + U.emblem : 'letter ' + String(U.title).replace(/^the\s+/i, '')[0].toUpperCase()), 'disposition: ' + s.disposition + ' | ../catechism.html#' + DISPID[s.disposition] + ' | ' + dispLabel(s.disposition),
            'release: cs-release' + (upcoming ? ' is-upcoming' : '') + ' | ' + (rel.version === 'v1.0.0' ? 'Launch · v1.0.0' : (out(rel.version) ? 'Coming in ' : 'Added in ') + rel.version) + ' | ' + day(rel.date),
            'summary: ' + s.summary + '.'], proseWant(s.summary), ['quote: “' + s.quote + '”'], ...(s.description || []).map((p) => ['description: ' + p].concat(proseWant(p))))
          .concat(panels ? ['briefing: ' + panels + ' panels'] : [])
          .concat(beh.length ? ['panel: Behaviour'].concat(...beh.map((b) => ['behaviour: ' + b.src, '  line: ' + b.line].concat(proseWant(b.line)))) : [])
          .concat(found.length ? ['panel: Appears on'].concat(...found.map((y) => ['on: ../battlefields/' + y.battlefield + '.html | ../' + efields[y.battlefield].art + ' | ' + efields[y.battlefield].name + ' | ' + y.spawn]
            .concat(...(Array.isArray(y.rule) ? y.rule : []).map((l) => ['rule: ' + l].concat(proseWant(l))))), modes.length ? ['sub: Fought in'] : [], modeWant) : modes.length ? ['panel: Fought in'].concat(modeWant) : [])
          .concat(rewards.length ? ['panel: Rewards'].concat(...rewards.map((y) => ['reward: ' + y.when + ' | ' + y.what].concat(proseWant(y.what)))) : [])
          .concat(['kit: Combat Kit Fixed kit — enemies don’t swap abilities'])
          .concat(...[['basic', 'Basic Ability (Unique)'], ['specials', 'Special Abilities'], ['passives', 'Passive Abilities'], ['ultimatum', 'ULTIMATUM']].map(([g, label]) => { const mine = kit.filter((y) => y[0] === g);
            return mine.length ? ['group: ' + label].concat(...mine.map(([, slot, ck, a]) => cardE(mine.length === 1, hex(colors[ck]) ? colors[ck] : accent, a.name, slot, a))) : []; }))
          .concat((s.changelog || []).length ? ['panel: Changelog'] : [], ...(s.changelog || []).map((e) => ['log: ' + e.version + ' | ' + day(e.date)]
            .concat((e.changes || []).map((c) => 'change: ' + c.type + ' | ' + ({ buff: 'Buff', nerf: 'Nerf', rework: 'Rework' }[c.type] || c.type) + ' | ' + c.text), e.rationale ? ['why: ' + e.rationale] : [])));

        // what the page says, read in the order it is written
        const at2 = (re, s2) => (re.exec(s2) || [])[1] || '';
        const READ = [
          [/<title>([\s\S]*?)<\/title>/g, (m) => ['title: ' + txt(m[1])]],
          [/<ol class="cs-crumbs">([\s\S]*?)<\/ol>/g, (m) => all(/<li>([\s\S]*?)<\/li>/g, m[1]).map((y) => 'crumb: ' + (at2(/href="([^"]*)"/, y[1]) || 'here') + ' | ' + txt(y[1]))],
          [/<a class="cs-pn-btn is-(prev|next)" rel="(prev|next)" href="([^"]*)" aria-label="([^"]*)"><span class="cs-pn-arrow" aria-hidden="true">[←→]<\/span>(?:<img class="cs-pn-face" src="([^"]*)" alt="" loading="lazy">|<span class="cs-pn-face en-pn-letter" aria-hidden="true" style="--acc:([^"]*)">([^<]*)<\/span>)<span class="cs-pn-text"><span class="cs-pn-k">(?:Previous|Next)<\/span><span class="cs-pn-name">([^<]*)<\/span><\/span><\/a>/g,
            (m) => [(m[1] === m[2] ? m[1] : 'prev/next mixed') + ': ' + m[3] + ' | ' + un(m[4]) + ' | ' + (m[5] != null ? m[5] : 'letter ' + m[7] + ' ' + m[6]) + ' | ' + un(m[8])]],
          [/<span class="cs-pn-count">([^<]*)<\/span>/g, (m) => ['count: ' + m[1]]],
          [/<div class="cs-portrait character-image no-anim"><img src="([^"]*)" alt="([^"]*)" class="is-on"(?: style="object-position:([^"]*)")?><\/div>/g, (m) => ['art: ' + m[1] + ' | ' + un(m[2]) + ' | ' + (m[3] || '')]],
          [/<div class="cs-portrait character-image no-anim en-tile" role="img" aria-label="([^"]*)"><span aria-hidden="true">([^<]*)<\/span><\/div>/g, (m) => ['tile: ' + m[2] + ' | ' + un(m[1])]],
          [/<div class="cs-credit cs-portrait-credit">([\s\S]*?)<\/div><\/div>/g, (m) => ['credit: ' + txt(m[1])]],
          [/<h2 class="cs-panel-title">([^<]*)<\/h2>/g, (m) => ['panel: ' + un(m[1])]],
          [/<div class="cs-stat"><dt>([^<]*)<\/dt><dd>([^<]*)<\/dd><\/div>/g, (m) => ['stat: ' + m[1] + ' | ' + m[2]]],
          [/<p class="ss-quiet">([\s\S]*?)<\/p>/g, (m) => ['note: ' + txt(m[1])]],
          [/<div class="cs-tag-group" style="--c:([^"]*)"><div class="cs-tag-cat">([^<]*)<\/div>/g, (m) => ['tags: ' + m[2] + ' | ' + m[1]]],
          [/<span class="cs-pill"(?: title="([^"]*)")?>([^<]*)<\/span>/g, (m) => ['tag: ' + un(m[2]) + ' | ' + un(m[1] || '')]],
          [/<h1 class="name cs-name">([\s\S]*?)<\/h1>/g, (m) => ['name: ' + txt(m[1])]],
          [/<p class="cs-real">([\s\S]*?)<\/p>/g, (m) => ['subtitle: ' + txt(m[1])]],
          [/<span class="cs-badge cs-role">([^<]*)<\/span>/g, (m) => ['role: ' + un(m[1])]],
          [/<span class="cs-badge en-uni" style="--uc:([^"]*)">(?:<img alt="" src="([^"]*)">|<span class="en-uni-l" aria-hidden="true">([^<]*)<\/span>)([^<]*)<\/span>/g, (m) => ['universe: ' + un(m[4]) + ' | ' + m[1] + ' | ' + (m[2] != null ? m[2] : 'letter ' + m[3])]],
          [/<a class="cs-badge en-disp" href="([^"]*)" aria-label="([^"]*)">([^<]*) <span aria-hidden="true">→<\/span><\/a>/g, (m) => ['disposition: ' + un(m[3]) + ' | ' + m[1] + ' | ' + un(m[2])]],
          [/<span class="cs-badge (cs-release(?: is-upcoming)?)"(?: title="([^"]*)")?>([^<]*)<\/span>/g, (m) => ['release: ' + m[1] + ' | ' + un(m[3]) + ' | ' + un(m[2] || '')]],
          [/<p class="cs-tagline">([\s\S]*?)<\/p>/g, (m) => ['summary: ' + marks(m[1])].concat(quotedHave(m[1]))],
          [/<blockquote class="cs-quote">([\s\S]*?)<\/blockquote>/g, (m) => ['quote: ' + marks(m[1])]],
          [/<details class="ss-more"><summary class="cs-btn">Read full description<\/summary>([\s\S]*?)<\/details>/g, (m) => [].concat(...all(/<p>([\s\S]*?)<\/p>/g, m[1]).map((y) => ['description: ' + marks(y[1])].concat(quotedHave(y[1]))))],
          [/<div class="en-brief has-(\d)">/g, (m) => ['briefing: ' + m[1] + ' panels']],
          [/<li><span class="en-src">([^<]*)<\/span><span class="en-line">([\s\S]*?)<\/span><\/li>/g, (m) => ['behaviour: ' + un(m[1]), '  line: ' + marks(m[2])].concat(quotedHave(m[2]))],
          [/<a class="cs-ent en-field" href="([^"]*)"><span class="cs-ent-icon"><img src="([^"]*)" alt=""><\/span><span class="cs-ent-text"><span class="cs-ent-name">([^<]*)<\/span><span class="cs-ent-desc">([^<]*)<\/span><\/span><span class="cs-ent-go" aria-hidden="true">→<\/span><\/a>/g,
            (m) => ['on: ' + m[1] + ' | ' + m[2] + ' | ' + un(m[3]) + ' | ' + un(m[4])]],
          [/<ul class="en-rule">([\s\S]*?)<\/ul>/g, (m) => [].concat(...all(/<li>([\s\S]*?)<\/li>/g, m[1]).map((y) => ['rule: ' + marks(y[1])].concat(quotedHave(y[1]))))],
          [/<h3 class="en-sub">([^<]*)<\/h3>/g, (m) => ['sub: ' + un(m[1])]],
          [/<a class="en-mode" style="--mc:([^"]*)" href="([^"]*)" aria-label="([^"]*)">([^<]*)<\/a>/g, (m) => ['mode: ' + un(m[4]) + ' | ' + m[1] + ' | ' + m[2] + ' | ' + un(m[3])]],
          [/<li><b>([^<]*)<\/b><span>([\s\S]*?)<\/span><\/li>/g, (m) => ['reward: ' + un(m[1]) + ' | ' + marks(m[2])].concat(quotedHave(m[2]))],
          [/<h2 class="cs-kit-title">([\s\S]*?)<\/h2>/g, (m) => ['kit: ' + txt(m[1])]],
          [/<h3 class="cs-divider"><span>([^<]*)<\/span><\/h3>/g, (m) => ['group: ' + un(m[1])]],
          [/<article class="cs-ab( is-full)?" style="--acc:([^"]*)"><header class="cs-ab-head"><h4 class="cs-ab-name">([^<]*)<\/h4><span class="cs-ab-slot">([^<]*)<\/span><\/header>(?:<div class="cs-ab-meta">([^<]*)<\/div>)?<ul class="cs-ab-effects">([\s\S]*?)<\/ul><\/article>/g,
            (m) => ['ability: ' + [m[1] ? 'full' : 'half', m[2], un(m[3]), un(m[4]), un(m[5] || '')].join(' | ')].concat(...all(/<li>([\s\S]*?)<\/li>/g, m[6]).map((y) => ['  line: ' + marks(y[1])].concat(quotedHave(y[1]))))],
          [/<span class="cs-log-ver">([^<]*)<\/span><span class="cs-log-date">([^<]*)<\/span>/g, (m) => ['log: ' + un(m[1]) + ' | ' + un(m[2])]],
          [/<li class="is-([a-z]+)"><span class="cs-log-tag">([^<]*)<\/span><span>([\s\S]*?)<\/span><\/li>/g, (m) => ['change: ' + m[1] + ' | ' + m[2] + ' | ' + marks(m[3])]],
          [/<p class="cs-log-why">([\s\S]*?)<\/p>/g, (m) => ['why: ' + marks(m[1])]]
        ];
        const got = [];
        READ.forEach(([re, say]) => all(re, html).forEach((m) => got.push([m.index, say(m), m[0].length])));
        const have = [].concat(...got.sort((a, b) => a[0] - b[0]).map((y) => y[1]));
        first(href, have, want, enemySheet);
        // the briefing comes before the kit, and holds the panels it says it holds, in this order
        const bi = html.indexOf('<div class="en-brief'), ki = html.indexOf('<div class="cs-kit">'), secs = all(/<section class="cs-panel (en-behaviour|en-appears|en-rewards)">/g, html);
        if (panels && !(bi > html.indexOf('</section>', html.indexOf('cs-identity')) && bi < ki && secs.every((m) => m.index > bi && m.index < ki))) enemySheet.push(href + ': the briefing should sit between the identity panel and the kit' + FIXE);
        if (secs.map((m) => m[1]).join() !== [beh.length ? 'en-behaviour' : '', found.length || modes.length ? 'en-appears' : '', rewards.length ? 'en-rewards' : ''].filter(Boolean).join()) enemySheet.push(href + ': the briefing\'s panels should be Behaviour, Appears on, Rewards, each only when it has something to show' + FIXE);
        if (/<h2 class="cs-panel-title">Links<\/h2>|class="cs-pill"[^>]*href|<a class="cs-badge(?! en-disp")/.test(html)) enemySheet.push(href + ': an enemy sheet has no Links panel, and of its badges only the disposition is a link' + FIXE);
        // and nothing else: with every part above taken out, no words are left in the page's body
        let rest = html; got.forEach(([i, , len]) => { rest = rest.slice(0, i) + ' '.repeat(len) + rest.slice(i + len); });
        const left = txt(rest.slice(rest.indexOf('<div class="cs-root">'), rest.lastIndexOf('<script'))).replace(/[←→]/g, '').trim();
        if (left) enemySheet.push(href + ': has words the data does not give: "' + left.slice(0, 80) + '"' + FIXE);
        // a term only where a line is: an effect line, a Behaviour, rule or reward line, the summary and the description
        if (/\bcs-term\b(?!-)/.test(html.replace(/<ul class="(?:cs-ab-effects|en-beh|en-rule|en-rew)">[\s\S]*?<\/ul>/g, '').replace(/<p class="cs-tagline">[\s\S]*?<\/p>/g, '').replace(/<details class="ss-more">[\s\S]*?<\/details>/g, '')))
          enemySheet.push(href + ': has a term outside a line, the summary and the description' + FIXE);
      });
      (entries(path.join(ROOT, 'enemies')) || []).filter((f) => f.endsWith('.html') && !doneE.some((x) => x.r.slug === f.slice(0, -5))).forEach((f) => enemySheet.push('enemies/' + f + ': no finished line in ' + RFILE + ' with a data file (a sheet is written from ' + EDIR + '/<slug>.js)'));
      /* ---- enemies.html: the index (part 2, 2026-12-25). One card per roster line in release order then A to Z: a finished
              enemy's card (a link, with a spotlight panel) or a planned enemy's placeholder (no link, no Tab stop, no panel).
              A filter that holds only what an enemy has; a role or universe that only planned enemies have is written [hidden] ---- */
      {
        const PAGE = 'enemies.html', html = lookup(PAGE) === 'ok' ? fs.readFileSync(path.join(ROOT, PAGE), 'utf8') : '';
        if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html) || html.includes('\r')) enemyPageFrame.push(PAGE + (html ? ': does not end with one </html>, or has Windows line endings' : ': missing') + FIXE);
        else {
          // the frame
          const tag = (/<body[^>]*>/.exec(html) || [''])[0];
          if (tag !== '<body class="entity-index enemies-index">') enemyPageFrame.push(PAGE + ': ' + (tag || 'no body tag') + ' · should be <body class="entity-index enemies-index"> (no data-page: js/entity-index.js says what the page is)');
          first(PAGE + ' stylesheets', all(/<link rel="stylesheet" href="([^"]*)">/g, html).map((m) => m[1]), ['css/site-bar.css', 'css/champions-roster.css', 'css/entity-index.css', 'css/enemies-index.css'], enemyPageFrame);
          first(PAGE + ' scripts', all(/<script\b([^>]*)>/g, html).map((m) => (/src="([^"]*)"/.exec(m[1]) || ['', 'a script written in the page'])[1]), ['js/entity-index.js', 'js/site-page.js', 'lore/archive-shell.js'], enemyPageFrame);
          // what js/entity-index.js reads from the page: what it is, its nouns, what the search looks in, how each filter group matches, and the switch
          if (!/<div class="roster-layout" id="roster-layout" data-entity="enemies" data-noun="enemy" data-nouns="enemies">/.test(html)) enemyPageFrame.push(PAGE + ': #roster-layout should carry data-entity="enemies" data-noun="enemy" data-nouns="enemies" (js/entity-index.js reads them)');
          if (!/<div class="flat-grid card-grid" id="flat-grid" data-search="name on mode">/.test(html)) enemyPageFrame.push(PAGE + ': #flat-grid should carry data-search="name on mode" (the search looks in the cards\' data-name, data-on and data-mode)');
          const anyDone = (f) => doneE.some(f);
          first(PAGE + ' filter groups', all(/<div class="filter-sec is-open" data-sec="([a-z]+)" data-match="([a-z]*)"( data-attr="[a-z]*")?/g, html).map((m) => m[1] + ' ' + m[2] + (m[3] || '')),
            ['role any', 'uni any'].concat(doneE.length ? ['disp any'] : [], anyDone((x) => (EN[x.r.slug].modes || []).some((m) => EMODES[m])) ? ['mode any'] : [], anyDone((x) => (EN[x.r.slug].tags || []).some((t) => ecat(t))) ? ['tag all data-attr="tags"'] : []), enemyPageFrame);
          if (!/<button type="button" class="toolbar-btn finished-toggle on" id="finished-toggle" aria-pressed="true" title="Show only enemies whose sheets are finished"><span class="dot" aria-hidden="true"><\/span>Finished<span class="lg"> only<\/span><\/button>/.test(html))
            enemyPageFrame.push(PAGE + ': needs the Finished only switch, on (button#finished-toggle.finished-toggle.on, aria-pressed="true", the Champions page\'s words)');
          if (/<style\b/.test(html)) enemyPageFrame.push(PAGE + ': has a <style> of its own');
          if (!/<\/script>\s*<\/body>\s*<\/html>\s*$/.test(html)) enemyPageFrame.push(PAGE + ': the shell should be the last thing in the body');
          const barWant = (ctx.SITE_NAV || []).map((n) => n.href + '|' + n.label + '|' + (n.id === 'enemies' ? 'page' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
          const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
            .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + ((/aria-current="([^"]*)"/.exec(a[1]) || [])[1] || '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
          if (navs.length !== 2 || navs.some((n) => n !== barWant)) enemyPageFrame.push(PAGE + ': its site bar differs from data/site-nav.js');
          if (all(/<a class="skip-link" href="#main">/g, html).length !== 1 || !/<main class="roster-main" id="main" tabindex="-1">/.test(html) || (html.match(/<h1\b/g) || []).length !== 1) enemyPageFrame.push(PAGE + ': needs one skip link, <main class="roster-main" id="main" tabindex="-1"> and one h1');
          ERESERVED.filter((x) => !['main', 'filters-title'].includes(x))
            .forEach((x) => { if (all(new RegExp(' id="' + x + '"', 'g'), html).length !== 1) enemyPageFrame.push(PAGE + ': needs one id="' + x + '" (js/entity-index.js looks for it)'); });
          const ids = all(/ id="([^"]*)"/g, html).map((m) => m[1]), twice = ids.filter((x, i) => ids.indexOf(x) !== i);
          if (twice.length) enemyPageFrame.push(PAGE + ': the id "' + twice[0] + '" is there twice (an enemy\'s slug is its spotlight\'s id)');
          // a planned enemy's card is never a link or a Tab stop, and has no spotlight
          all(/<div class="card-cell is-ph"[^>]*>([\s\S]*?)(?=<div class="card-cell|<\/div><\/div>\s*<div class="no-results")/g, html).forEach((m) => { if (/<a\b|<button\b|tabindex|href=|role="button"/.test(m[0])) enemyPage.push(PAGE + ': a placeholder card holds a link, a button or a Tab stop' + FIXE); });

          // what the data says the page says, top to bottom
          const say = (n) => n + (n === 1 ? ' enemy' : ' enemies'), list = (a) => (a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
          const parts = (n) => { const f = /^(.*?)\s*\((.+)\)\s*$/.exec(String(n)); return f ? f[1] + ' / ' + f[2] : n + ' / '; };      // a form in brackets has its own line on a card
          const markU = (U2) => U2.emblem || 'letter ' + String(U2.title).replace(/^the\s+/i, '')[0].toUpperCase();
          const P = doneE.map((x) => { const s = EN[x.r.slug], st = s.stats || {}, vi = s.vitals || {};
            return { x, r: x.r, s, id: x.r.slug, U: x.U, accent: hex((s.colors || {}).accent) ? s.colors.accent : '#9aa0ab', pic: shownE(s),
              found: BFD.whereEnemy(x.r.slug),
              modes: (Array.isArray(s.modes) ? s.modes : []).filter((m) => EMODES[m]), tags: (Array.isArray(s.tags) ? s.tags : []).filter((t) => ecat(t)),
              stats: [...STAT, ...VITAL].filter(([k]) => (k in st) || (k in vi)).map(([k, lab]) => 'stat: ' + lab + ' | ' + num(k, k in st ? st[k] : vi[k])) }; });
          const byId = {}; P.forEach((o) => { byId[o.id] = o; });
          const left = (f) => P.filter(f).length;
          // a pill: group | value | label | finished enemies it leaves | colour | spoken name | written [hidden] when only planned enemies have it
          const pillWant = (k, v, label, n, col) => 'pill: ' + [k, v, label, n, col, label + ', ' + say(n), n ? '' : 'hidden'].join(' | ');
          const RCOLE = [['Striker', '#ff8585'], ['Blaster', '#f0894a'], ['Defender', '#6bb4ff'], ['Healer', '#5fd189'], ['Booster', '#c084fc'], ['Breaker', '#ffd680'], ['Summoner', '#5fe0c8'], ['Berserker', '#ff5757'], ['Plunderer', '#ff7eb3']];
          // Multiversal first (the page's own universe), then A to Z by title, a leading "The" ignored: every universe a roster line has
          const unis = [...new Set(linesE.map((x) => x.r.universe))].sort((a, b) => { const p = [a !== 'multiversal', azE(eUni(a).title)], q = [b !== 'multiversal', azE(eUni(b).title)]; return p[0] !== q[0] ? (p[0] ? 1 : -1) : p[1] < q[1] ? -1 : p[1] > q[1] ? 1 : 0; });
          const tagOrder = Object.keys(ETAGS).concat(Object.keys(TAGS));
          const want = ['title: Enemies — Champions Ultimate Edition', 'crumb: index.html | Home', 'crumb: here | Enemies', 'h1: Enemies | Hostile units met in the story, in events and on the battlefields themselves.', 'count: ' + P.length + ' / ' + linesE.length, 'sec: role | Roles']
            .concat(RCOLE.filter(([x]) => linesE.some((y) => y.r.role === x)).map(([x, col]) => pillWant('role', x, x, left((o) => o.r.role === x), col)), ['sec: uni | Universes'],
              unis.map((u) => pillWant('uni', u, eUni(u).title, left((o) => o.r.universe === u), eUni(u).color)),
              P.length ? ['sec: disp | Disposition'].concat(DISP.filter((d) => left((o) => o.s.disposition === d)).map((d) => pillWant('disp', d, d, left((o) => o.s.disposition === d), '#ff8fb8'))) : [],
              P.some((o) => o.modes.length) ? ['sec: mode | Fought in'].concat(Object.keys(EMODES).filter((m) => left((o) => o.modes.includes(m))).map((m) => pillWant('mode', m, m, left((o) => o.modes.includes(m)), EMODES[m][0]))) : [],
              P.some((o) => o.tags.length) ? ['sec: tag | Mechanic tags'] : [],
              ...ECATS.map(([cat, col]) => { const mine = tagOrder.filter((t) => ecat(t) === cat && left((o) => o.tags.includes(t)));
                return mine.length ? ['cat: ' + cat + ' | ' + col + ' | ' + mine.length].concat(mine.map((t) => pillWant('tag', t, t, left((o) => o.tags.includes(t)), col))) : []; }),
              // the cards, in release order then A to Z: a finished enemy's, or a planned enemy's placeholder
              ...linesE.map((x) => { const o = byId[x.r.slug], r = x.r;
                if (!o) return ['placeholder: ' + [r.slug, r.name, parts(r.name), r.role, r.universe, 'letters ' + initialsE(r.name), x.U.title, x.U.color, markU(x.U), r.rank || '', ', sheet not built yet'].join(' | ')];
                return ['card: ' + [o.id, r.name, parts(r.name), o.found.map((y) => efields[y.battlefield].name).join('|'), r.universe, r.role, r.universe, o.s.disposition, o.modes.join('|'), o.tags.join('|'), 'enemies/' + o.id + '.html',
                  o.pic ? o.s.art + (o.s.focus ? ' at ' + o.s.focus : '') : 'letters ' + initialsE(r.name), o.accent, x.U.title, x.U.color, markU(x.U), r.rank || '',
                  o.found.length ? (o.found.length === 1 ? efields[o.found[0].battlefield].name : o.found.length + ' battlefields') + ' ' + o.found.length : '',
                  [r.name, r.role].concat(r.rank ? [r.rank] : [], [o.s.disposition], o.found.length ? ['found on ' + list(o.found.map((y) => efields[y.battlefield].name))] : []).join(', ')].join(' | ')]; }),
              ...P.map((o, i) => { const rel = o.x.rel, up = rel.version !== 'v1.0.0' && out(rel.version);
                return ['spot: ' + o.id + ' | ' + (i ? 'panel' : 'first') + ' | ' + o.accent].concat(o.pic ? ['art: ' + o.s.art + ' | ' + o.r.name + ' | ' + (o.s.focus || ''), 'credit: ' + txt(CRD.html(o.s.art))] : ['tile: ' + initialsE(o.r.name), 'credit: No picture yet'],
                  ['name: ' + o.r.name, 'subtitle: ' + o.s.subtitle,
                   'badges: ' + [o.r.role, o.U.title + ' ' + o.U.color + ' ' + markU(o.U), o.s.disposition + ' > catechism.html#' + DISPID[o.s.disposition] + ' > ' + dispLabel(o.s.disposition), 'sp-release' + (up ? ' is-upcoming' : ''), rel.version === 'v1.0.0' ? 'Launch · v1.0.0' : (out(rel.version) ? 'Coming in ' : 'Added in ') + rel.version, day(rel.date)].join(' | '),
                   'open: enemies/' + o.id + '.html', 'summary: ' + o.s.summary + '.'],
                  o.found.length ? ['h: Appears on'].concat(o.found.map((y) => 'on: battlefields/' + y.battlefield + '.html | ' + efields[y.battlefield].art + ' | ' + efields[y.battlefield].name + ' | ' + y.spawn)) : [],
                  o.modes.length ? ['h: Fought in'].concat(o.modes.map((m) => 'mode: ' + m + ' | ' + EMODES[m][0] + ' | catechism.html#' + EMODES[m][1] + ' | ' + m + ': what this mode is, in The Catechism')) : [],
                  ['h: Stats'], o.stats, o.tags.length ? ['h: Tags'] : [], ...ECATS.map(([cat, col]) => o.tags.filter((t) => ecat(t) === cat).map((t) => 'tag: ' + t + ' | ' + col + ' | ' + ((TAGS[t] || ETAGS[t]).def || '')))); }));

          // what the page says, read in the order it is written
          const at2 = (re, s2) => (re.exec(s2) || [])[1] || '';
          const markOf = (h) => at2(/<img [^>]*src="([^"]*)"/, h) || 'letter ' + txt(h);
          const UNI = '<span class="card-uni( is-letter)?" aria-hidden="true" title="([^"]*)" style="--uc:([^"]*)">([\\s\\S]*?)<\\/span>', RANKED = '(?:<span class="nm-sub en-boss">([^<]*)<\\/span>)?', FORM = '(?:<span class="nm-sub">([^<]*)<\\/span>)?';      // a form in brackets has its own line on a card: "The Hulk" / "Rewritten"
          const WHERE = '(?:<span class="nm-sub it-src"><span class="it-map"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="[^"]*"\\/><circle [^>]*\\/><\\/svg><span class="it-map-l">([^<]*)<\\/span><span class="it-map-n">(\\d+)<\\/span><\\/span><\\/span>)?';
          const READ = [
            [/<title>([\s\S]*?)<\/title>/g, (m) => ['title: ' + txt(m[1])]],
            [/<nav class="crumb" aria-label="Breadcrumb">([\s\S]*?)<\/nav>/g, (m) => all(/<(a|span)( href="[^"]*"| aria-current="page")>([^<]*)<\/\1>/g, m[1]).map((y) => 'crumb: ' + (at2(/href="([^"]*)"/, y[2]) || 'here') + ' | ' + un(y[3]))],
            [/<h1 class="page-title">([^<]*)<\/h1><p class="page-subtitle">([^<]*)<\/p>/g, (m) => ['h1: ' + un(m[1]) + ' | ' + un(m[2])]],
            [/<div class="count-badge"><span class="num" id="count">(\d+)<\/span> \/ <span id="total">(\d+)<\/span><span class="lg"> enemies<\/span><\/div>/g, (m) => ['count: ' + m[1] + ' / ' + m[2]]],
            [/<div class="filter-sec is-open" data-sec="([a-z]+)"[^>]*><button class="fold-head" type="button" aria-expanded="true"><span class="fold-chev"[\s\S]*?<\/span><span class="fold-label">([^<]*)<\/span><span class="fold-active"><\/span><\/button>/g, (m) => ['sec: ' + m[1] + ' | ' + un(m[2])]],
            [/<div class="filter-cat" data-cat="([^"]*)" style="--tc:([^"]*)"><button class="fold-head" type="button" aria-expanded="(?:true|false)" aria-label="([^"]*)"><span class="fold-chev"[\s\S]*?<\/span><span class="fold-label">([^<]*)<\/span><span class="fold-count" aria-hidden="true">(\d+)<\/span><span class="fold-active"><\/span><\/button>/g,
              (m) => ['cat: ' + (m[1] === m[4] && un(m[3]) === m[1] + ', ' + m[5] + (m[5] === '1' ? ' tag' : ' tags') ? m[1] : 'names differ') + ' | ' + m[2] + ' | ' + m[5]]],
            [/<button class="filter-pill" type="button" data-k="([a-z]+)" data-v="([^"]*)" aria-pressed="false" aria-label="([^"]*)" style="--tc:([^"]*)"( hidden)?><span class="pill-label">([^<]*)<\/span><span class="pill-n" aria-hidden="true">(\d+)<\/span><\/button>/g,
              (m) => ['pill: ' + [m[1], un(m[2]), un(m[6]), m[7], m[4], un(m[3]), m[5] ? 'hidden' : ''].join(' | ')]],
            [new RegExp('<div class="card-cell" style="--accent:([^"]*)" data-id="([^"]*)" data-name="([^"]*)" data-on="([^"]*)" data-backdrop="([^"]*)" data-role="([^"]*)" data-uni="([^"]*)" data-disp="([^"]*)" data-mode="([^"]*)" data-tags="([^"]*)">'
              + '<a class="champion-card" href="([^"]*)" data-role="([^"]*)" aria-label="([^"]*)" style="--accent:([^"]*)">(?:<div class="champion-image"><img alt="" src="([^"]*)"(?: style="object-position:([^"]*)")?><\\/div>|<div class="champion-image it-tile"><span aria-hidden="true">([^<]*)<\\/span><\\/div>)'
              + '<div class="champion-overlay"><\\/div>' + UNI + '<div class="role-badge" data-role="([^"]*)">([^<]*)<\\/div><div class="champion-name"><span class="nm-main">([^<]*)<\\/span>' + FORM + RANKED + WHERE + '<\\/div><div class="accent-bar"><\\/div><\\/a><\\/div>', 'g'),
              (m) => ['card: ' + [m[2], m[3] === m[24] + (m[25] != null ? ' (' + m[25] + ')' : '') ? un(m[3]) : 'two names', un(m[24]) + ' / ' + un(m[25] || ''), un(m[4]), m[5], m[6] === m[12] && m[6] === m[22] && m[6] === m[23] ? m[6] : 'roles differ', m[7], un(m[8]), un(m[9]), un(m[10]), m[11],
                m[15] != null ? m[15] + (m[16] ? ' at ' + m[16] : '') : 'letters ' + m[17], m[1] === m[14] ? m[1] : 'accents differ', un(m[19]), m[20], m[18] ? 'letter ' + txt(m[21]) : markOf(m[21]), un(m[26] || ''),
                m[27] != null ? un(m[27]) + ' ' + m[28] : '', un(m[13])].join(' | ')]],
            [new RegExp('<div class="card-cell is-ph" style="--accent:#b4b8c0" data-id="([^"]*)" data-name="([^"]*)" data-role="([^"]*)" data-uni="([^"]*)"><div class="champion-card is-placeholder" data-role="([^"]*)" style="--accent:#b4b8c0">'
              + '<div class="champion-image it-tile"><span aria-hidden="true">([^<]*)<\\/span><\\/div><div class="champion-overlay"><\\/div>' + UNI + '<div class="role-badge" data-role="([^"]*)">([^<]*)<\\/div>'
              + '<div class="champion-name"><span class="nm-main">([^<]*)<\\/span>' + FORM + RANKED + '<span class="sr-only">([^<]*)<\\/span><\\/div><\\/div><\\/div>', 'g'),
              (m) => ['placeholder: ' + [m[1], m[2] === m[13] + (m[14] != null ? ' (' + m[14] + ')' : '') ? un(m[2]) : 'two names', un(m[13]) + ' / ' + un(m[14] || ''), m[3] === m[5] && m[3] === m[11] && m[3] === m[12] ? m[3] : 'roles differ', m[4], 'letters ' + m[6], un(m[8]), m[9], m[7] ? 'letter ' + txt(m[10]) : markOf(m[10]), un(m[15] || ''), un(m[16])].join(' | ')]],
            [/<i class="sp-at" id="([^"]*)" hidden><\/i>\s*<article class="sp-panel( is-first)?" data-id="([^"]*)" style="--ac:([^"]*)">/g, (m) => ['spot: ' + (m[1] === m[3] ? m[1] : 'ids differ') + ' | ' + (m[2] ? 'first' : 'panel') + ' | ' + m[4]]],
            [/<div class="sp-art"><img src="([^"]*)" alt="([^"]*)"(?: style="object-position:([^"]*)")?(?: loading="lazy")?><p class="sp-credit">([\s\S]*?)<\/p><\/div>/g, (m) => ['art: ' + m[1] + ' | ' + un(m[2]) + ' | ' + (m[3] || ''), 'credit: ' + txt(m[4])]],
            [/<div class="sp-art it-tile"><span class="it-tile-l" aria-hidden="true">([^<]*)<\/span><p class="sp-credit"><span class="cr-none it-nopic">([^<]*)<\/span><\/p><\/div>/g, (m) => ['tile: ' + m[1], 'credit: ' + un(m[2])]],
            [/<h2 class="sp-name" tabindex="-1"><span class="nm-main">([^<]*)<\/span><\/h2>/g, (m) => ['name: ' + un(m[1])]],
            [/<p class="sp-real">([^<]*)<\/p>/g, (m) => ['subtitle: ' + un(m[1])]],
            [/<div class="sp-badges"><span class="sp-badge sp-role" data-role="([^"]*)">([^<]*)<\/span><span class="sp-badge sp-uni" style="--uc:([^"]*)">(<img alt="" src="[^"]*">|<span class="sp-uni-l" aria-hidden="true">[^<]*<\/span>)([^<]*)<\/span><a class="sp-badge en-disp" href="([^"]*)" aria-label="([^"]*)">([^<]*) <span aria-hidden="true">→<\/span><\/a><span class="sp-badge (sp-release(?: is-upcoming)?)"(?: title="([^"]*)")?>([^<]*)<\/span><\/div>/g,
              (m) => ['badges: ' + [m[1] === m[2] ? m[1] : 'roles differ', un(m[5]) + ' ' + m[3] + ' ' + markOf(m[4]), un(m[8]) + ' > ' + m[6] + ' > ' + un(m[7]), m[9], un(m[11]), un(m[10] || '')].join(' | ')]],
            [/<div class="sp-actions"><a class="sp-open" href="([^"]*)">Open sheet <span aria-hidden="true">→<\/span><\/a><\/div>/g, (m) => ['open: ' + m[1]]],
            [/<p class="sp-tagline">([\s\S]*?)<\/p>/g, (m) => ['summary: ' + marks(m[1])]],
            [/<h3 class="sp-h">([^<]*)<\/h3>/g, (m) => ['h: ' + un(m[1])]],
            [/<a class="si-by it-bf" href="([^"]*)"><img src="([^"]*)" alt="" loading="lazy"><span class="si-by-t"><b>([^<]*)<\/b><i>([^<]*)<\/i><\/span><span class="si-by-go" aria-hidden="true">→<\/span><\/a>/g, (m) => ['on: ' + m[1] + ' | ' + m[2] + ' | ' + un(m[3]) + ' | ' + un(m[4])]],
            [/<a class="en-mode" style="--mc:([^"]*)" href="([^"]*)" aria-label="([^"]*)">([^<]*)<\/a>/g, (m) => ['mode: ' + un(m[4]) + ' | ' + m[1] + ' | ' + m[2] + ' | ' + un(m[3])]],
            [/<dl class="si-stats">([\s\S]*?)<\/dl>/g, (m) => all(/<div><dt>([^<]*)<\/dt><dd>([^<]*)<\/dd><\/div>/g, m[1]).map((y) => 'stat: ' + y[1] + ' | ' + un(y[2]))],
            [/<span class="sp-link" style="--tc:([^"]*)" title="([^"]*)">([^<]*)<\/span>/g, (m) => ['tag: ' + un(m[3]) + ' | ' + m[1] + ' | ' + un(m[2])]]
          ];
          const got = [];
          READ.forEach(([re, sayIt]) => all(re, html).forEach((m) => got.push([m.index, sayIt(m), m[0].length])));
          first(PAGE, [].concat(...got.sort((a, b) => a[0] - b[0]).map((y) => y[1])), want, enemyPage);
          // one cell per roster line and one spotlight per finished enemy, each closed where it should be; nothing else in the page has words the data does not give
          if (all(/<div class="card-cell[ "]/g, html).length !== linesE.length) enemyPage.push(PAGE + ': should hold ' + linesE.length + ' cards, one per line of ' + RFILE + FIXE);
          if (all(/<article class="sp-panel/g, html).length !== P.length || all(/<\/article>/g, html).length !== P.length) enemyPage.push(PAGE + ': should hold ' + P.length + ' spotlight panels, one per finished enemy' + FIXE);
          let rest = html; got.forEach(([i, , n]) => { rest = rest.slice(0, i) + ' '.repeat(n) + rest.slice(i + n); });
          const FIXED = ['Skip to the content', 'Filters', 'Clear all', '×', 'No roles, universes, dispositions, modes or tags match.', 'All enemies, in release order',
            'Search, the filters, the Finished only switch and the spotlight need JavaScript. Every finished enemy’s card opens its sheet.', 'No enemies match', 'Try removing a filter or clearing the search.', 'Clear search and filters', 'Click an enemy to see it here.', 'Finished only'];
          let over = txt(rest.slice(rest.indexOf('<header class="page-header">'), rest.lastIndexOf('<div class="scrim"')).replace(/<(nav|h1)\b[\s\S]*?<\/\1>/g, ' '));
          FIXED.forEach((w) => { over = over.split(w).join(' '); });
          if (over.replace(/\s+/g, '')) enemyPage.push(PAGE + ': has words the data does not give: "' + over.replace(/\s+/g, ' ').trim().slice(0, 80) + '"' + FIXE);
          if (/\bcs-term\b/.test(html)) enemyPage.push(PAGE + ': has a term (a status name there is plain words: only the sheets have terms)' + FIXE);
        }
        // the stylesheets and the script: the page's own is there and whole; the shared ones hold what a page with planned entries needs
        [['css/enemies-index.css', ['.enemies-index {', '.enemies-index .champion-name .nm-sub.en-boss {', '.enemies-index .finished-toggle.on {', '.enemies-index .sp-badge.en-disp {', '.enemies-index a.sp-badge.en-disp:focus-visible {', '.enemies-index a.sp-badge.en-disp { min-height: 40px;', '.enemies-index .en-mode {', '.enemies-index .en-mode { min-height: 40px;']],
         ['css/entity-index.css', ['.entity-index .it-tile {', '.entity-index .champion-name .nm-sub.it-src {', '.it-map {', '.it-rows {', '.entity-index .roster-layout:not([data-all]) .card-cell.is-ph {', '.entity-index .toolbar-inner:has(.finished-toggle) {']],
         ['js/entity-index.js', ["$('finished-toggle')", "'data-all'", "'fin'"]]].forEach(([f, needs]) => {
          if (lookup(f) !== 'ok') { enemyPageFrame.push(f + ' does not exist'); return; }
          const c = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
          if ((c.match(/\{/g) || []).length !== (c.match(/\}/g) || []).length || !/[};)]\s*$/.test(c)) enemyPageFrame.push(f + ': cut short');
          needs.filter((rule) => !c.includes(rule)).forEach((rule) => enemyPageFrame.push(f + ': ' + (f.endsWith('.js') ? 'does not know the Finished only switch (no ' + rule + ')' : 'no rule ' + rule.replace(/ \{.*$/, ''))));
        });
      }

      // the stylesheets: the sheet's own is there and whole, and "Read full description" is in the shared one (the summon sheets use it too)
      ['css/enemy-sheet.css', 'css/entity-sheet.css'].forEach((f) => { if (lookup(f) !== 'ok') { enemyFrame.push(f + ' does not exist'); return; }
        const c = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
        if ((c.match(/\{/g) || []).length !== (c.match(/\}/g) || []).length || !/\}\s*$/.test(c)) enemyFrame.push(f + ': cut short');
        (f === 'css/enemy-sheet.css' ? ['.enemy-sheet .en-brief {', '.enemy-sheet .en-brief { display: contents; }', '.enemy-sheet .en-appears { order: 3; }', '.enemy-sheet a.en-disp:focus-visible {', '.enemy-sheet a.en-disp { min-height: 40px;'] : ['.entity-sheet .ss-more {', '.entity-sheet .ss-more summary::after {', '.entity-sheet .ss-more[open] summary::after {'])
          .filter((rule) => !c.includes(rule)).forEach((rule) => enemyFrame.push(f + ': no rule ' + rule.replace(/ \{.*$/, ''))); });
    }

    /* ---- 7i. the battlefield sheets (battlefields pages rework, part 2, 2026-12-27): battlefields/<slug>.html, written whole by
            tools/site/sync_battlefields.py. The frame; then the sheet word for word and tile for tile: every word, every tile of every
            <path> against the rows and the height, every mark, every count and number, and no words left over.
            Worked out here on its own, from what section 7f2 read: it must never share code with tools/site/sync_battlefields.py
            or tools/site/battlefield_data.py. battlefields.html: section 7j, after the sheets (part 4). ---- */
    {
      const FIXB = ' (run tools/site/sync_battlefields.py --apply)', T = BFD.tables;
      const B_STYLES = ['../css/site-bar.css', '../css/champion-sheet.css', '../css/entity-sheet.css', '../css/enemy-sheet.css', '../css/battlefield-sheet.css'];
      const B_SCRIPTS = ['../data/statuses.js', '../js/term-tips.js', '../js/battlefield-sheet.js', '../js/theme-box.js', '../js/site-page.js', '../lore/archive-shell.js'];
      const B_RESERVED = ['main', 'map', 'rules', 'obstacles', 'about', 'changelog', 'bf-f1', 'bf-f2', 'bf-f3', 'bf-f4', 'bf-f5', 'bf-f6'];
      const B_SLOTS = { obstacles: 24, enemies: 4, areas: 8, floors: 6, up: 3, down: 2 };      // what css/battlefield-sheet.css holds rules for
      const NOTE_H = 'What stands on raised or sunken ground is drawn smaller, with that ground around it.', NOTE_P = 'A small number beside a letter pairs the Access Points that lead to each other.';
      const SUPB = '⁰¹²³⁴⁵⁶⁷⁸⁹', UB = 12;
      const rgbB = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
      const mixB = (c, o, t) => { const a = rgbB(c), b = rgbB(o); return '#' + a.map((v, i) => Math.floor(v + (b[i] - v) * t + 0.5).toString(16).padStart(2, '0')).join(''); };
      const lumB = (c) => { const [r, g, b] = rgbB(c).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const conB = (a, b) => { const x = lumB(a), y = lumB(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const inkB = (c) => (conB(c, T.INKS[0]) >= conB(c, T.INKS[1]) ? T.INKS[0] : T.INKS[1]);
      const toneB = (c, tone) => { const s = T.TONES.find((x) => x[0] === tone); if (!s) return c;      // the step stops where the tile would drop under 3:1 on the floor
        for (let h = +s[2]; h >= 0; h--) { const m = mixB(c, s[1], h / 100); if (conB(m, fixedB('floor')[3]) >= 3) return m; } return c; };
      const readB = (c) => { for (let t = 0; t <= 100; t++) { const m = mixB(c, '#ffffff', t / 100); if (conB(m, '#14161a') >= 4.5) return m; } return '#ffffff'; };
      const lvOf = (ch) => (ch === '.' ? 0 : ch === '+' ? 1 : ch === '-' ? -1 : +ch);
      const lvName = (lv) => (lv > 0 ? 'Raised' : 'Sunken') + ' ground (' + (lv > 0 ? '+' : '−') + Math.abs(lv) + ')';
      const lvColour = (lv) => mixB(T.LEVELS[lv > 0 ? 0 : 1][1], lv > 0 ? '#ffffff' : '#000000', Math.min(0.66, 0.22 * (Math.abs(lv) - 1)));
      const lvSlot = (lv) => 'l' + (lv > 0 ? 'p' : 'm') + Math.abs(lv), lvMark = (lv) => (lv > 0 ? '+' : '−') + (Math.abs(lv) > 1 ? Math.abs(lv) : '');
      const fixedB = (id) => T.FIXED.find((f) => f[1] === id);
      const initB = (n) => String(n).replace(/^the\s+/i, '').split(/\s+/).slice(0, 2).filter((w) => /^[a-z0-9]/i.test(w)).map((w) => w[0]).join('').toUpperCase();
      const uniB = (u) => { const o = {}; (IDX.universes || []).concat(AMB.universes || []).filter((x) => x.id === u).forEach((x) => ['title', 'color', 'emblem'].forEach((k) => { if (x[k] && !o[k]) o[k] = x[k]; })); return o; };
      const azB = (n) => String(n).replace(/^the\s+/i, '').toLowerCase();
      const catHtmlS = lookup('catechism.html') === 'ok' ? fs.readFileSync(path.join(ROOT, 'catechism.html'), 'utf8') : '';
      const cssB = lookup('css/battlefield-sheet.css') === 'ok' ? fs.readFileSync(path.join(ROOT, 'css/battlefield-sheet.css'), 'utf8') : '';
      if (!cssB) bfFrame.push('css/battlefield-sheet.css does not exist');
      else { const c = cssB.replace(/\/\*[\s\S]*?\*\//g, ''); if ((c.match(/\{/g) || []).length !== (c.match(/\}/g) || []).length || !/\}\s*$/.test(c)) bfFrame.push('css/battlefield-sheet.css: cut short'); }
      ['js/battlefield-sheet.js', 'js/theme-box.js'].forEach((f) => { if (lookup(f) !== 'ok') { bfFrame.push(f + ' does not exist'); return; } if (!/\}\)\(\);\s*$/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))) bfFrame.push(f + ': cut short'); });
      if (lookup('js/site-page.js') === 'ok') { const sp = fs.readFileSync(path.join(ROOT, 'js/site-page.js'), 'utf8');
        ['data-track', 'data-backdrop', 'e.track = track', 'e.backdrop = backdrop'].forEach((k) => { if (!sp.includes(k)) bfFrame.push('js/site-page.js: does not read ' + k.replace(/^e\.(\w+).*/, 'data-$1') + ' (a battlefield sheet\'s own track and backdrop)'); }); }
      // a comparison that names the one tile or mark that differs, where a line holds hundreds
      const firstB = (page, have, want, list) => { if (have.join('\n') === want.join('\n')) return; let i = 0; while (have[i] === want[i]) i++;
        const h = have[i] || 'nothing', w = want[i] || 'nothing', cut = (s) => (s.length > 170 ? s.slice(0, 167) + '…' : s), hp = h.split(' | '), wp = w.split(' | ');
        if (/^ {2}(?:tile|mark): /.test(h) && hp.slice(0, -1).join(' | ') === wp.slice(0, -1).join(' | ')) { const hs = hp[hp.length - 1].split(' '), ws = wp[wp.length - 1].split(' '), extra = hs.find((c) => !ws.includes(c)), gone = ws.find((c) => !hs.includes(c));
          list.push(page + ': ' + hp.slice(0, -1).join(' | ').trim() + ': ' + (extra ? 'has ' + extra + ' (column,row), which the data does not give it' : gone ? 'lacks ' + gone + ' (column,row)' : 'is not in reading order') + FIXB); return; }
        list.push(page + ': has "' + cut(h) + '", should be "' + cut(w) + '"' + FIXB); };

      const sheetsB = BFD.done.slice().sort((a, b) => (a.rel ? 0 : 1) - (b.rel ? 0 : 1) || BFD.cmp((a.rel || {}).version, (b.rel || {}).version) || (azB(a.r.name) < azB(b.r.name) ? -1 : azB(a.r.name) > azB(b.r.name) ? 1 : a.r.slug < b.r.slug ? -1 : 1)).filter((x) => x.floors && x.floors.length);
      const shownB = (x) => !!(x.art && CRD && CRD.get(x.art) && lookup(x.art) === 'ok');
      const faceB = (x) => (shownB(x) ? '../' + x.art : 'letter ' + initB(x.r.name)[0] + ' ' + readB(uniB(x.r.universe).color || '#8b919c'));
      const usedSlots = new Set(), usedAreas = new Set(); let maxFloors = 0;
      sheetsB.forEach((x, pos) => {
        const r = x.r, id = r.slug, d = x.d, href = 'battlefields/' + id + '.html', U = uniB(r.universe), accent = readB(U.color || '#8b919c'), floors = x.floors, n = sheetsB.length;
        if (lookup(href) !== 'ok') { bfSheet.push(href + ' does not exist' + FIXB); return; }
        const html = fs.readFileSync(path.join(ROOT, href), 'utf8');
        if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html) || html.includes('\r')) { bfSheet.push(href + ': does not end with one </html>, or has Windows line endings' + FIXB); return; }
        const track = (AMB.tracks || []).find((t) => t.id === 'battlefield-' + id) || null, backdrop = typeof d.backdrop === 'string' ? d.backdrop : '';

        /* 1. the frame */
        const tag = (/<body[^>]*>/.exec(html) || [''])[0], tagWant = '<body class="battlefield-sheet" data-page="battlefield" data-universe="' + r.universe + '" data-battlefield="' + id + '"' + (track ? ' data-track="' + track.id + '"' : '') + (backdrop ? ' data-backdrop="' + backdrop + '"' : '') + ' style="--accent:' + accent + '">';
        if (tag !== tagWant) bfFrame.push(href + ': ' + (tag || 'no body tag') + ' · should be ' + tagWant);
        first(href + ' stylesheets', all(/<link rel="stylesheet" href="([^"]*)">/g, html).map((m) => m[1]), B_STYLES, bfFrame);
        first(href + ' scripts', all(/<script\b([^>]*)>/g, html).map((m) => (/src="([^"]*)"/.exec(m[1]) || ['', 'a script written in the page'])[1]), B_SCRIPTS, bfFrame);
        if (/<style\b/.test(html)) bfFrame.push(href + ': has a <style> of its own');
        if (!/<\/script>\s*<\/body>\s*<\/html>\s*$/.test(html)) bfFrame.push(href + ': the shell should be the last thing in the body');
        if (!new RegExp('<body[^>]*>\\n<!--[^\\n]*-->\\n<!-- SITE BAR: ').test(html)) bfFrame.push(href + ': the site bar should be the first thing in <body>, after the "Written by" comment');
        const barWant = (ctx.SITE_NAV || []).map((v) => '../' + v.href + '|' + v.label + '|' + (v.id === 'battlefields' ? 'true' : '') + '|' + (/^lore/.test(v.href) ? 'no-swap' : '')).join('\n');
        const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
          .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + ((/aria-current="([^"]*)"/.exec(a[1]) || [])[1] || '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
        if (navs.length !== 2 || navs.some((v) => v !== barWant)) bfFrame.push(href + ': its site bar differs from data/site-nav.js');
        if (all(/<a class="skip-link" href="#main">/g, html).length !== 1 || !/<main class="bf" id="main" tabindex="-1">/.test(html) || (html.match(/<h1\b/g) || []).length !== 1) bfFrame.push(href + ': needs one skip link, <main class="bf" id="main" tabindex="-1"> and one h1');
        const idsB = all(/ id="([^"]*)"/g, html).map((m) => m[1]), twiceB = idsB.filter((v, i) => idsB.indexOf(v) !== i);
        if (twiceB.length) bfFrame.push(href + ': the id "' + twiceB[0] + '" is there twice (an obstacle\'s id is its card\'s)');

        /* 2. what the data says the sheet says */
        const kindAt = (k) => T.KINDS.findIndex((y) => y[0] === k), obs = x.obst.slice().sort((a, b) => (kindAt(a.kind) < 0 ? 99 : kindAt(a.kind)) - (kindAt(b.kind) < 0 ? 99 : kindAt(b.kind)));
        obs.forEach((o, i) => { o.slot = 'o' + (i + 1); o.colour = toneB((T.KINDS[kindAt(o.kind)] || [0, 0, '#8b93a1'])[2], o.o.tone); o.ink = inkB(o.colour);
          if (B_RESERVED.includes(o.id)) bfSheet.push(href + ': the obstacle ' + o.name + ' has the id ' + o.id + ', which the sheet uses itself (give the obstacle another name)');
          const fp = o.fp, per = fp === 'varies' ? 0 : fp[0] * fp[1];
          o.countText = fp === 'varies' ? o.panels + (o.panels === 1 ? ' panel' : ' panels') : '× ' + o.panels / per;
          const size = fp === 'varies' ? '' : fp[0] === 1 && fp[1] === 1 ? '1 panel' : fp[0] + ' × ' + fp[1] + ' panels';
          o.fields = [['Footprint', fp === 'varies' ? (o.o.note ? o.countText + ' (' + o.o.note + ')' : 'Varies') : size + (o.o.note ? ' (' + o.o.note + ')' : '')]]
            .concat('hp' in o.o ? [['HP', o.o.hp === null ? 'Indestructible' : Number(o.o.hp).toLocaleString('en-US')]] : [], 'integrity' in o.o ? [['Integrity', String(o.o.integrity)]] : [],
              'blocks' in o.o ? [['Blocks', (o.o.blocks || []).join(', ') || 'Nothing']] : [], Array.isArray(o.o.fields) ? o.o.fields : []);
          const K = T.KINDS[kindAt(o.kind)]; o.kindHref = K && new RegExp('\\bid="' + K[1] + '"').test(catHtmlS) ? '../catechism.html#' + K[1] : ''; });
        if (obs.length > B_SLOTS.obstacles) bfSheet.push(href + ': ' + obs.length + ' obstacles, and css/battlefield-sheet.css holds highlight rules for ' + B_SLOTS.obstacles);
        const itemC = fixedB('item')[3], enemyC = fixedB('enemy')[3];
        const found = x.items.map((i) => { const s = ITEM[i.item] || {}, nm = s.name || i.item, giver = i.how === 'from' ? obs.find((o) => o.id === i.from) : null;
          const tile = giver ? [giver.slot, giver.colour, giver.ink, giver.letter || ''] : [i.how === 'panels' ? 'i' + i.number : 'ir', itemC, inkB(itemC), i.how === 'panels' ? String(i.number) : '◆'];
          return 'found: ../items/' + i.item + '.html | ' + tile.join(' | ') + ' | ' + (s.art && CRD && CRD.get(s.art) && lookup(s.art) === 'ok' ? '../' + s.art : 'letters ' + initB(nm)) + ' | ' + nm + ' | Item · ' + i.spawn; })
          .concat(x.enemies.map((e, i) => { const s = (ctx.ENEMY_DATA || {})[e.enemy] || {}, line = (ctx.ENEMY_ROSTER || []).find((y) => y.slug === e.enemy) || {}, nm = line.name || e.enemy; e.slot = 'e' + (i + 1);
            return 'found: ' + (line.finished === true ? '../enemies/' + e.enemy + '.html' : 'no sheet') + ' | ' + [e.slot, enemyC, inkB(enemyC), '!'].join(' | ') + ' | ' + (s.art && CRD && CRD.get(s.art) && lookup(s.art) === 'ok' ? '../' + s.art : 'letters ' + initB(nm)) + ' | ' + nm + ' | Enemy · ' + e.spawn; }));
        if (x.enemies.length > B_SLOTS.enemies) bfSheet.push(href + ': ' + x.enemies.length + ' enemies, and css/battlefield-sheet.css holds highlight rules for ' + B_SLOTS.enemies);
        const byKeyS = {}; obs.forEach((o) => { if (o.key && x.byKey[o.key] === o) byKeyS[o.key] = o; });
        const enemyAt = {}; x.enemies.forEach((e) => { enemyAt[e.key || '!'] = e; });
        const itemAt = {}; x.items.filter((i) => i.how === 'panels').forEach((i) => { itemAt[String(i.number)] = i; });
        const areasB = (d.areas && Array.isArray(d.areas.list) ? d.areas.list : []).filter((a) => a && typeof a.name === 'string' && ('rect' in a) !== ('rects' in a)).map((a, i) => ({ slot: 'a' + (i + 1), name: a.name, floor: a.floor, rects: 'rect' in a ? [a.rect] : a.rects }));
        if (areasB.length > B_SLOTS.areas) bfSheet.push(href + ': ' + areasB.length + ' areas, and css/battlefield-sheet.css holds outline rules for ' + B_SLOTS.areas);
        const inB = (e) => Array.isArray(e) && e.length === 3 && Number.isInteger(e[0]) && e[0] >= 1 && e[0] <= floors.length && Number.isInteger(e[1]) && Number.isInteger(e[2]) && e[1] >= 0 && e[2] >= 0 && e[1] < floors[e[0] - 1].W && e[2] < floors[e[0] - 1].H;
        const pairsB = (Array.isArray(d.pairs) ? d.pairs : []).filter((p) => p && inB(p.a) && inB(p.b) && [p.a, p.b].every((e) => { const o = x.byKey[floors[e[0] - 1].rows[e[2]][e[1]]]; return o && o.kind === 'Access Point'; }));
        const pairAt = {}; pairsB.forEach((p, i) => [p.a, p.b].forEach((e) => { pairAt[e[0] + ':' + e[1] + ',' + e[2]] = i + 1; }));
        const textB = floors.map((f) => f.rows.join('')).join(''), cnt = (ch) => textB.split(ch).length - 1;
        const levels = [...new Set([].concat(...floors.map((f) => [].concat(...f.rows.map((row, y) => [...row].map((ch, xx) => (ch === '_' ? null : lvOf(f.height[y][xx]))))))).filter((v) => v !== null))].sort((a, b) => a - b);
        levels.forEach((lv) => { if (lv > B_SLOTS.up || lv < -B_SLOTS.down) bfSheet.push(href + ': a panel at height ' + lv + ', and css/battlefield-sheet.css holds rules for +' + B_SLOTS.up + ' to -' + B_SLOTS.down); });
        if (floors.length > B_SLOTS.floors) bfSheet.push(href + ': ' + floors.length + ' floors, and css/battlefield-sheet.css holds tab rules for ' + B_SLOTS.floors);
        maxFloors = Math.max(maxFloors, floors.length);
        const keyB = [].concat(cnt('A') ? [['sa', fixedB('spawn-a'), 'A']] : [], cnt('B') ? [['sb', fixedB('spawn-b'), 'B']] : [], /[1-9]/.test(textB) ? [['it', fixedB('item'), '#']] : [], cnt('?') ? [['it', fixedB('item-random'), '◆']] : [],
          Object.keys(enemyAt).some((k) => cnt(k)) ? [['en', fixedB('enemy'), '!']] : []).map(([slot, f, mark]) => 'key: ' + [slot, f[3], inkB(f[3]), mark, f[2]].join(' | '))
          .concat(levels.filter((l) => l > 0).concat(levels.filter((l) => l < 0).reverse()).map((lv) => 'key: ' + [lvSlot(lv), lvColour(lv), inkB(lvColour(lv)), lvMark(lv), lvName(lv)].join(' | ')));
        const standsHigh = floors.some((f) => f.rows.some((row, y) => [...row].some((ch, xx) => f.height[y][xx] !== '.' && ch !== '.' && ch !== '_')));
        const notesB = (standsHigh ? [NOTE_H] : []).concat(pairsB.length ? [NOTE_P] : []);
        const labelB = (f, fi) => 'Floor ' + (fi + 1) + ' · ' + f.name;
        const fnotes = (f, fi) => [].concat(fi ? ['Above Floor ' + fi] : [], f.airborne === false ? ['Airborne disabled'] : [], f.edge === 'sealed' ? ['Sealed'] : [], floors.length > 1 && f.rows.join('').includes('A') ? ['Spawn point'] : []).join(' · ');
        const boxB = (f) => '-1 -1 ' + (f.W * UB + 2) + ' ' + (f.H * UB + 2);
        // one floor as it is drawn: every panel is in one path of whole tiles (and its ground's, when it stands on raised or sunken ground)
        const floorWant = (f, fi) => {
          const slots = {}, order = [], full = {}, small = {}, marksW = {};
          const slot = (sid, cls, colour, name) => { if (!slots[sid]) slots[sid] = { cls, colour, name }; return sid; };
          const put = (into, sid, c) => { (into[sid] = into[sid] || []).push(c); };
          const mark = (sid, xx, y, t) => { (marksW[sid] = marksW[sid] || []).push([y, xx, t]); };
          slot('fl', 'k-fl', fixedB('floor')[3], fixedB('floor')[2]);
          f.rows.forEach((row, y) => [...row].forEach((ch, xx) => {
            if (ch === '_') return;
            const lv = lvOf(f.height[y][xx]); let sid;
            if (lv) { sid = slot(lvSlot(lv), 'k-' + lvSlot(lv), lvColour(lv), lvName(lv)); put(full, sid, xx + ',' + y); if (ch === '.') { mark(sid, xx, y, lvMark(lv)); return; } }
            else if (ch === '.') { put(full, 'fl', xx + ',' + y); return; }
            if (ch === 'A' || ch === 'B') { const fx = fixedB(ch === 'A' ? 'spawn-a' : 'spawn-b'); sid = slot(ch === 'A' ? 'sa' : 'sb', ch === 'A' ? 'k-sa' : 'k-sb', fx[3], fx[2]); mark(sid, xx, y, ch); }
            else if (ch === '?') { const fx = fixedB('item-random'); sid = slot('ir', 'k-ir k-it', fx[3], fx[2]); mark(sid, xx, y, '◆'); }
            else if (itemAt[ch]) { const fx = fixedB('item'); sid = slot('i' + ch, 'k-i' + ch + ' k-it', fx[3], fx[2] + ' ' + ch + ' · ' + ((ITEM[itemAt[ch].item] || {}).name || itemAt[ch].item)); mark(sid, xx, y, ch); }
            else if (enemyAt[ch]) { const fx = fixedB('enemy'), e = enemyAt[ch]; sid = slot(e.slot, 'k-' + e.slot + ' k-en', fx[3], fx[2] + ' · ' + (((ctx.ENEMY_ROSTER || []).find((v) => v.slug === e.enemy) || {}).name || e.enemy)); mark(sid, xx, y, '!'); }
            else { const o = byKeyS[ch]; if (!o) return; sid = slot(o.slot, 'k-' + o.slot, o.colour, o.name); }
            if (lv) put(small, sid + '@' + lv, xx + ',' + y); else put(full, sid, xx + ',' + y);
          }));
          // a letter once a run of joined panels, on the panel nearest the run's middle; a pair's number beside it
          Object.keys(byKeyS).forEach((k) => { const o = byKeyS[k]; if (!o.letter || !slots[o.slot]) return; const seen = new Set();
            f.rows.forEach((row, y) => [...row].forEach((ch, xx) => { if (ch !== k || seen.has(y + ',' + xx)) return;
              const grp = [], todo = [[y, xx]]; seen.add(y + ',' + xx);
              while (todo.length) { const p = todo.pop(); grp.push(p); [[p[0] + 1, p[1]], [p[0] - 1, p[1]], [p[0], p[1] + 1], [p[0], p[1] - 1]].forEach((q) => { if (q[0] >= 0 && q[1] >= 0 && q[0] < f.H && q[1] < f.W && f.rows[q[0]][q[1]] === k && !seen.has(q[0] + ',' + q[1])) { seen.add(q[0] + ',' + q[1]); todo.push(q); } }); }
              grp.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
              const cy = grp.reduce((s, p) => s + p[0], 0) / grp.length, cx = grp.reduce((s, p) => s + p[1], 0) / grp.length; let mid = grp[0], best = Infinity;
              grp.forEach((p) => { const dd = (p[0] - cy) * (p[0] - cy) + (p[1] - cx) * (p[1] - cx); if (dd < best) { best = dd; mid = p; } });
              const pn = (grp.map((p) => pairAt[(fi + 1) + ':' + p[1] + ',' + p[0]]).filter(Boolean))[0];
              mark(o.slot, mid[1], mid[0], o.letter + (pn ? SUPB[pn] : '')); })); });
          ['fl'].concat(levels.filter((l) => l).map(lvSlot), ['sa', 'sb'], [1, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => 'i' + v), ['ir'], [1, 2, 3, 4].map((v) => 'e' + v), obs.map((o) => o.slot)).forEach((s) => { if (slots[s]) order.push(s); });
          const out = ['map: ' + (fi + 1) + ' | ' + boxB(f) + ' | ' + labelB(f, fi) + ', ' + f.W + ' by ' + f.H + ' panels'];
          order.forEach((s) => { if (full[s]) out.push('  tile: whole | ' + slots[s].cls + ' | ' + slots[s].colour + ' | ' + slots[s].name + ' | ' + full[s].join(' ')); });
          order.forEach((s) => levels.forEach((lv) => { const c = small[s + '@' + lv]; if (c) out.push('  tile: small | ' + slots[s].cls + ' | ' + slots[s].colour + ' | ' + slots[s].name + ', on ' + lvName(lv)[0].toLowerCase() + lvName(lv).slice(1) + ' | ' + c.join(' ')); }));
          // the border of a sealed floor: every side of a panel in play that faces void or the grid's edge, joined into runs
          if (f.edge === 'sealed') { const play = (y, xx) => y >= 0 && xx >= 0 && y < f.H && xx < f.W && f.rows[y][xx] !== '_', hor = {}, ver = {};
            for (let y = 0; y < f.H; y++) for (let xx = 0; xx < f.W; xx++) { if (!play(y, xx)) continue;
              if (!play(y - 1, xx)) (hor[y] = hor[y] || []).push(xx); if (!play(y + 1, xx)) (hor[y + 1] = hor[y + 1] || []).push(xx);
              if (!play(y, xx - 1)) (ver[xx] = ver[xx] || []).push(y); if (!play(y, xx + 1)) (ver[xx + 1] = ver[xx + 1] || []).push(y); }
            const join = (at, dir) => Object.keys(at).map(Number).sort((a, b) => a - b).map((line) => { const v = [...new Set(at[line])].sort((a, b) => a - b), segs = []; let a = v[0], p = v[0];
              v.slice(1).concat([null]).forEach((q) => { if (q !== p + 1) { segs.push(dir === 'h' ? 'M' + a * UB + ' ' + line * UB + 'H' + (p + 1) * UB : 'M' + line * UB + ' ' + a * UB + 'V' + (p + 1) * UB); a = q; } p = q; });
              return segs.join(''); }).join('');
            const dEdge = join(hor, 'h') + join(ver, 'v'); if (dEdge) out.push('  edge: ' + dEdge); }
          areasB.filter((a) => a.floor === fi + 1).forEach((a) => { usedAreas.add(a.slot); out.push('  area: ' + a.slot + ' | ' + a.name + ' | ' + a.rects.map((q) => 'M' + (q[0] * UB + 1) + ' ' + (q[1] * UB + 1) + 'h' + ((q[2] - q[0] + 1) * UB - 2) + 'v' + ((q[3] - q[1] + 1) * UB - 2) + 'h-' + ((q[2] - q[0] + 1) * UB - 2) + 'z').join('')); });
          order.forEach((s) => { if (s !== 'fl') usedSlots.add(s); if (marksW[s]) out.push('  mark: ' + slots[s].cls + ' | ' + inkB(slots[s].colour) + ' | ' + marksW[s].sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((v) => v[1] + ',' + v[0] + ':' + v[2] + ([...v[2]].length > 1 ? '*' : '')).join(' ')); });
          return out;
        };
        obs.forEach((o) => usedSlots.add(o.slot)); x.enemies.forEach((e) => usedSlots.add(e.slot));
        const prev = sheetsB[(pos + n - 1) % n], next = sheetsB[(pos + 1) % n], rel = x.rel;
        const relText = !rel ? 'With its mode' : rel.version === 'v1.0.0' ? 'Launch · v1.0.0' : (out(rel.version) ? 'Coming in ' : 'Added in ') + rel.version, upcoming = !rel || (rel.version !== 'v1.0.0' && out(rel.version));
        const modesB = (Array.isArray(d.modes) ? d.modes : []).filter((m) => T.MODES.some((k) => k[0] === m));
        modesB.forEach((m) => { const k = T.MODES.find((y) => y[0] === m); if (!new RegExp('\\bid="' + k[2] + '"').test(catHtmlS)) bfSheet.push(href + ': catechism.html has no id="' + k[2] + '" (where the ' + m + ' chip leads)'); });
        const sideWant = (where) => ['side: ' + where, 'sub: Fought in'].concat(modesB.map((m) => { const k = T.MODES.find((y) => y[0] === m); return 'mode: ' + m + ' | ' + k[1] + ' | ../catechism.html#' + k[2] + ' | ' + m + ': what this mode is, in The Catechism'; }),
          track ? ['theme: ' + [track.id, 'Play theme: ' + track.title, 'Theme', track.title, track.original ? 'Original: “' + track.original + '”' : '', [track.by, track.work].filter(Boolean).join(' · ') + (track.year ? ' (' + track.year + ')' : '')].join(' | ')] : []);
        // the numbers, counted; the features, each by its rule
        const W = Math.max(...floors.map((f) => f.W)), H = Math.max(...floors.map((f) => f.H));
        const numbers = [['Size', W + ' × ' + H], ['Floors', String(floors.length)], ['Panels in play', (textB.length - cnt('_')).toLocaleString('en-US')], ['Spawn points', cnt('A') + ' a team'],
          ['Item spawns', String('123456789?'.split('').reduce((s, c) => s + cnt(c), 0))], ['Enemy spawns', String(cnt('!') + Object.keys(x.ekeys).reduce((s, k) => s + cnt(k), 0))], ['Height levels', String(levels.length)], ['Obstacles', String(obs.length)]];
        const outside = (rows) => { const R = rows.length, C = rows[0].length, seen = new Set(), todo = [];
          for (let y = 0; y < R; y++) for (let xx = 0; xx < C; xx++) if ((y === 0 || y === R - 1 || xx === 0 || xx === C - 1) && rows[y][xx] === '_') todo.push([y, xx]);
          while (todo.length) { const p = todo.pop(), k = p[0] + ',' + p[1]; if (seen.has(k)) continue; seen.add(k);
            [[p[0] + 1, p[1]], [p[0] - 1, p[1]], [p[0], p[1] + 1], [p[0], p[1] - 1]].forEach((q) => { if (q[0] >= 0 && q[1] >= 0 && q[0] < R && q[1] < C && rows[q[0]][q[1]] === '_' && !seen.has(q[0] + ',' + q[1])) todo.push(q); }); }
          return seen.size; };
        const has = { Elevation: levels.some((l) => l !== 0), 'Multi-Floor': floors.length > 1, 'Void Gaps': floors.some((f) => f.edge === 'void' || f.rows.join('').split('_').length - 1 > outside(f.rows)),
          'Destructible Obstacles': obs.some((o) => Number.isInteger(o.o.hp)), Hazards: obs.some((o) => o.kind === 'Hazard'), 'Special Tiles': obs.some((o) => o.kind === 'Special Tile'), 'Item Spawns': x.items.length > 0,
          'Enemy Spawns': x.enemies.length > 0, 'Stage Events': x.rules.some((v) => v.event === true), 'Airborne Disabled': floors.some((f) => f.airborne === false) };
        const featB = T.FEATURES.filter((f) => has[f[0]]);
        const log = Array.isArray(d.changelog) ? d.changelog.filter((e) => e && e.version) : [];
        const want = ['title: ' + r.name + ' — Champions Ultimate Edition', 'crumb: ../index.html | Home', 'crumb: ../battlefields.html | Battlefields', 'crumb: here | ' + r.name]
          .concat(n > 1 ? ['prev: ../battlefields/' + prev.r.slug + '.html | Previous battlefield: ' + prev.r.name + ' | ' + faceB(prev) + ' | ' + prev.r.name] : [], ['count: ' + (pos + 1) + ' / ' + n],
            n > 1 ? ['next: ../battlefields/' + next.r.slug + '.html | Next battlefield: ' + next.r.name + ' | ' + faceB(next) + ' | ' + next.r.name] : [])
          .concat(shownB(x) ? ['pic: ../' + x.art + ' | ' + (d.focus || '')] : [], ['name: ' + r.name, 'place: ' + d.place + ' · ' + d.tagline,
            'universe: ' + U.title + ' | ' + U.color + ' | ' + (U.emblem ? '../' + U.emblem : 'letter ' + String(U.title).replace(/^the\s+/i, '')[0].toUpperCase()),
            'release: cs-release' + (upcoming ? ' is-upcoming' : '') + ' | ' + relText + ' | ' + (rel ? day(rel.date) : ''), 'more: #about | About this place ↓'], sideWant('head'), ['stage: The map', 'mapcol: ' + floors.map((f, fi) => '--c' + (fi + 1) + ':' + f.W).join(';')])
          .concat(floors.length > 1 ? ['tabs: Floor'].concat(floors.map((f, fi) => 'tab: ' + [fi + 1, fi ? '' : 'checked', labelB(f, fi), fnotes(f, fi), boxB(f), fi + 1].join(' | '))) : ['one: ' + labelB(floors[0], 0) + ' | ' + fnotes(floors[0], 0)], ['zoom: Zoom'])
          .concat(...floors.map((f, fi) => ['floor: ' + (fi + 1) + ' | ' + f.W].concat(floorWant(f, fi))), keyB, notesB.map((v) => 'keynote: ' + v))
          .concat(obs.length ? ['panel: On this map ' + obs.length].concat(obs.map((o) => 'row: ' + [o.id, o.slot, o.colour, o.ink, o.letter || '', o.name, o.kind, o.countText].join(' | '))) : [], found.length ? ['panel: Found here'].concat(found) : [])
          .concat(x.rules.length ? ['panel: Stage Rules'].concat(...x.rules.map((v) => ['rule: ' + v.title].concat(...v.lines.map((l) => ['  line: ' + l].concat(proseWant(l))), v.areas === true ? areasB.map((a) => '  chip: ' + a.slot + ' | ' + a.floor + ' | ' + a.name) : []))) : [])
          .concat(obs.length ? ['panel: Obstacles & Terrain'].concat(...T.KINDS.map((K) => { const mine = obs.filter((o) => o.kind === K[0]);
            return mine.length ? ['group: ' + K[0] + ' | ' + mine.length].concat(...mine.map((o) => ['card: ' + [o.id, o.colour, o.colour, o.ink, o.letter || '', o.name, o.kind, o.kindHref].join(' | ')].concat(o.fields.map((v) => 'field: ' + v[0] + ' | ' + v[1]), ['fold: What it does'], ...o.lines.map((l) => ['  line: ' + l].concat(proseWant(l)))))) : []; })) : [])
          .concat(['panel: About this place'], ...(Array.isArray(d.description) ? d.description : []).map((p) => ['description: ' + p].concat(proseWant(p))), ['quote: “' + d.quote + '”'], shownB(x) ? ['credit: ' + txt(CRD.html(x.art))] : [], sideWant('about'))
          .concat(['panel: Layout'], numbers.map((v) => 'num: ' + v[0] + ' | ' + v[1]), featB.length ? ['panel: Features'].concat(featB.map((v) => 'feature: ' + v[0] + ' | ' + v[1])) : [])
          .concat(log.length ? ['panel: Changelog'] : [], ...log.map((e) => ['log: ' + e.version + ' | ' + day(e.date)].concat((e.changes || []).map((c) => 'change: ' + c.type + ' | ' + ({ buff: 'Buff', nerf: 'Nerf', rework: 'Rework' }[c.type] || c.type) + ' | ' + c.text), e.rationale ? ['why: ' + e.rationale] : [])));

        // for battlefields.html (section 7j): what its card and its spotlight panel say of this battlefield, the small maps tile for tile
        x.ix = { U, accent, W, H, relText, upcoming, rel, modesB, numbers, featB, track,
          maps: floors.map((f, fi) => ({ box: boxB(f), label: labelB(f, fi) + ', ' + f.W + ' by ' + f.H + ' panels', cap: labelB(f, fi), lines: floorWant(f, fi).filter((l) => /^ {2}(?:tile|edge): /.test(l)) })),
          found: x.items.map((i) => { const s = ITEM[i.item] || {}, nm = s.name || i.item; return { what: 'Item', href: 'items/' + i.item + '.html', pic: s.art && CRD && CRD.get(s.art) && lookup(s.art) === 'ok' ? s.art : '', letters: initB(nm), name: nm, spawn: i.spawn }; })
            .concat(x.enemies.map((e) => { const s = (ctx.ENEMY_DATA || {})[e.enemy] || {}, line = (ctx.ENEMY_ROSTER || []).find((y) => y.slug === e.enemy) || {}, nm = line.name || e.enemy;
              return { what: 'Enemy', href: line.finished === true ? 'enemies/' + e.enemy + '.html' : '', pic: s.art && CRD && CRD.get(s.art) && lookup(s.art) === 'ok' ? s.art : '', letters: initB(nm), name: nm, spawn: e.spawn }; })) };

        /* 3. what the sheet says, read in the order it is written */
        const at2 = (re, s2) => (re.exec(s2) || [])[1] || '', LT = '<span class="bf-lt" style="--c:([^;"]*);--i:([^"]*)" aria-hidden="true">([^<]*)<\\/span>';
        const tilesOf = (s, size, kind) => all(/<path class="t ([^"]*)" fill="([^"]*)" stroke="([^"]*)" d="([^"]*)"><title>([^<]*)<\/title><\/path>/g, s).map((p) => { const cells = []; let whole = true;
          const rest = p[4].replace(new RegExp('M(\\d+) (\\d+)h' + size + 'v' + size + 'h-' + size + 'z', 'g'), (z, a, b) => { if (a % UB || b % UB) whole = false; cells.push(a / UB + ',' + b / UB); return ''; });
          return '  tile: ' + kind + ' | ' + p[1] + ' | ' + p[2] + (p[3] !== p[2] ? ' (its stroke is ' + p[3] + ')' : '') + ' | ' + un(p[5]) + (whole && !rest ? '' : ' (not whole tiles: ' + rest.slice(0, 30) + ')') + ' | ' + cells.join(' '); });
        const svgHave = (m) => { const inner = m[3], lines = ['map: ' + at2(/^\s*<g id="bf-f(\d+)">/, inner) + ' | ' + m[1] + ' | ' + un(m[2])];
          const g1 = /<g transform="translate\(1\.5 1\.5\)">([\s\S]*?)<\/g>/.exec(inner), g2 = /<g transform="translate\(3 3\)">([\s\S]*?)<\/g>/.exec(inner);
          const t1 = g1 ? tilesOf(g1[1], 9, 'whole') : [], t2 = g2 ? tilesOf(g2[1], 6, 'small') : [];
          const edge = /<path class="bf-edge" d="([^"]*)"><title>Sealed: the map ends here<\/title><\/path>/.exec(inner);
          const ar = all(/<path class="bf-area (a\d+)" d="([^"]*)"><title>([^<]*)<\/title><\/path>/g, inner).map((a) => '  area: ' + a[1] + ' | ' + un(a[3]) + ' | ' + a[2]);
          let texts = 0;
          const mk = all(/<g class="(k-[^"]*)" fill="([^"]*)">((?:<text[^>]*>[^<]*<\/text>)*)<\/g>/g, (/<g class="bf-marks" aria-hidden="true" transform="translate\(6 8\)">([\s\S]*)$/.exec(inner) || ['', ''])[1]).map((g) => { const got = [];
            all(/<text( class="two")? x="([^"]*)" y="(\d+)">([^<]*)<\/text>/g, g[3]).forEach((t) => { texts++; const xs = t[2].split(' '), chars = t[1] ? [un(t[4])] : [...un(t[4])], y = +t[3];
              if (xs.length !== chars.length || xs.some((v) => v % UB) || y % UB) got.push([y / UB, -1, 'a mark that is not on a panel']);
              else xs.forEach((v, i) => got.push([y / UB, v / UB, chars[i] + ([...chars[i]].length > 1 ? '*' : (t[1] ? ' (written as two)' : ''))])); });
            return '  mark: ' + g[1] + ' | ' + g[2] + ' | ' + got.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((v) => v[1] + ',' + v[0] + ':' + v[2]).join(' '); });
          const read = t1.length + t2.length + (edge ? 1 : 0) + ar.length, paths = (inner.match(/<path\b/g) || []).length, tt = (inner.match(/<text\b/g) || []).length;
          return lines.concat(t1, t2, edge ? ['  edge: ' + edge[1]] : [], ar, mk, paths !== read || tt !== texts ? ['  ' + (paths - read) + ' paths and ' + (tt - texts) + ' marks that are not written as the script writes them'] : []); };
        const READ = [
          [/<title>([\s\S]*?)<\/title>(?=\s*<link)/g, (m) => ['title: ' + txt(m[1])]],
          [/<ol class="cs-crumbs">([\s\S]*?)<\/ol>/g, (m) => all(/<li>([\s\S]*?)<\/li>/g, m[1]).map((y) => 'crumb: ' + (at2(/href="([^"]*)"/, y[1]) || 'here') + ' | ' + txt(y[1]))],
          [/<a class="cs-pn-btn is-(prev|next)" rel="(prev|next)" href="([^"]*)" aria-label="([^"]*)"><span class="cs-pn-arrow" aria-hidden="true">[←→]<\/span>(?:<img class="cs-pn-face" src="([^"]*)" alt="" loading="lazy">|<span class="cs-pn-face en-pn-letter" aria-hidden="true" style="--acc:([^"]*)">([^<]*)<\/span>)<span class="cs-pn-text"><span class="cs-pn-k">(?:Previous|Next)<\/span><span class="cs-pn-name">([^<]*)<\/span><\/span><\/a>/g,
            (m) => [(m[1] === m[2] ? m[1] : 'prev/next mixed') + ': ' + m[3] + ' | ' + un(m[4]) + ' | ' + (m[5] != null ? m[5] : 'letter ' + m[7] + ' ' + m[6]) + ' | ' + un(m[8])]],
          [/<span class="cs-pn-count">([^<]*)<\/span>/g, (m) => ['count: ' + m[1]]],
          [/<div class="bf-pic"><img src="([^"]*)" alt=""(?: style="object-position:([^"]*)")?><\/div>/g, (m) => ['pic: ' + m[1] + ' | ' + (m[2] || '')]],
          [/<div class="bf-t"><h1 class="bf-name">([^<]*)<\/h1><p class="bf-place">([^<]*)<\/p>/g, (m) => ['name: ' + un(m[1]), 'place: ' + un(m[2])]],
          [/<span class="cs-badge en-uni" style="--uc:([^"]*)">(?:<img alt="" src="([^"]*)">|<span class="en-uni-l" aria-hidden="true">([^<]*)<\/span>)([^<]*)<\/span>/g, (m) => ['universe: ' + un(m[4]) + ' | ' + m[1] + ' | ' + (m[2] != null ? m[2] : 'letter ' + m[3])]],
          [/<span class="cs-badge (cs-release(?: is-upcoming)?)"(?: title="([^"]*)")?>([^<]*)<\/span>/g, (m) => ['release: ' + m[1] + ' | ' + un(m[3]) + ' | ' + un(m[2] || '')]],
          [/<a class="bf-more" href="([^"]*)">([^<]*)<span aria-hidden="true">↓<\/span><\/a>/g, (m) => ['more: ' + m[1] + ' | ' + un(m[2]) + '↓']],
          [/<div class="bf-side is-(head|about)"><div class="bf-fought"><span class="bf-k">([^<]*)<\/span><div class="en-modes">/g, (m) => ['side: ' + m[1], 'sub: ' + un(m[2])]],
          [/<a class="en-mode" style="--mc:([^"]*)" href="([^"]*)" aria-label="([^"]*)">([^<]*)<\/a>/g, (m) => ['mode: ' + un(m[4]) + ' | ' + m[1] + ' | ' + m[2] + ' | ' + un(m[3])]],
          [/<div class="cs-theme bf-theme" data-track="([^"]*)"><button class="cs-theme-btn" type="button" aria-label="([^"]*)" hidden>(?:<svg class="i-(?:play|pause)" viewBox="0 0 24 24" aria-hidden="true"><path d="[^"]*"\/><\/svg>){2}<\/button><div class="cs-theme-meta"><div class="cs-eyebrow">([^<]*)<\/div><div class="cs-theme-title">([^<]*)<\/div>(?:<div class="cs-theme-og">([^<]*)<\/div>)?(?:<div class="cs-theme-by">([^<]*)<\/div>)?<div class="cs-theme-note"><\/div><\/div><\/div>/g,
            (m) => ['theme: ' + [m[1], un(m[2]), un(m[3]), un(m[4]), un(m[5] || ''), un(m[6] || '')].join(' | ')]],
          [/<section class="bf-stage" id="map" aria-label="([^"]*)">/g, (m) => ['stage: ' + un(m[1])]],
          [/<div class="bf-tabset" role="radiogroup" aria-label="([^"]*)">/g, (m) => ['tabs: ' + un(m[1])]],
          [/<label class="bf-tab"><input class="bf-r r(\d+)" type="radio" name="floor"( checked)?><b>([^<]*)<\/b>(?:<i>([^<]*)<\/i>)?<span class="bf-thumb" aria-hidden="true"><svg class="bf-svg is-mini" viewBox="([^"]*)" focusable="false"><use href="#bf-f(\d+)"\/><\/svg><\/span><\/label>/g,
            (m) => ['tab: ' + [m[1], m[2] ? 'checked' : '', un(m[3]), un(m[4] || ''), m[5], m[6]].join(' | ')]],
          [/<p class="bf-one"><b>([^<]*)<\/b>(?:<i>([^<]*)<\/i>)?<\/p>/g, (m) => ['one: ' + un(m[1]) + ' | ' + un(m[2] || '')]],
          [/<div class="bf-mapcol" style="([^"]*)">/g, (m) => ['mapcol: ' + m[1]]],      // each floor's columns: the stylesheet shows Zoom wherever the shown floor's letters are not drawn
          [/<span class="bf-zoomer"><label class="bf-zoom"><input class="bf-z" type="checkbox">([^<]*)<\/label><\/span>/g, (m) => ['zoom: ' + un(m[1])]],
          [/<div class="bf-floor f(\d+)" style="--cols:(\d+)"><div class="bf-scroll">/g, (m) => ['floor: ' + m[1] + ' | ' + m[2]]],
          [/<svg class="bf-svg" viewBox="([^"]*)" role="img" aria-label="([^"]*)" preserveAspectRatio="xMidYMid meet">([\s\S]*?)<\/svg>/g, svgHave],
          [new RegExp('<span class="bf-key" data-k="([^"]*)">' + LT + '([^<]*)<\\/span>', 'g'), (m) => ['key: ' + [m[1], m[2], m[3], un(m[4]), un(m[5])].join(' | ')]],
          [/<p class="bf-keynote">([^<]*)<\/p>/g, (m) => ['keynote: ' + un(m[1])]],
          [/<h2(?: class="h-2")?>([\s\S]*?)<\/h2>/g, (m) => ['panel: ' + txt(m[1])]],
          [new RegExp('<li><a class="bf-row" href="#([^"]*)" data-k="([^"]*)">' + LT + '<span class="n">([^<]*)<\\/span><span class="k">([^<]*)<\\/span><span class="c">([^<]*)<\\/span><\\/a><\\/li>', 'g'), (m) => ['row: ' + [m[1], m[2], m[3], m[4], un(m[5]), un(m[6]), un(m[7]), un(m[8])].join(' | ')]],
          [new RegExp('<(a|div) class="cs-ent bf-found"(?: href="([^"]*)")? data-k="([^"]*)">' + LT + '<span class="cs-ent-icon">(?:<img src="([^"]*)" alt="" loading="lazy">|<span class="bf-noimg" aria-hidden="true">([^<]*)<\\/span>)<\\/span><span class="cs-ent-text"><span class="cs-ent-name">([^<]*)<\\/span><span class="cs-ent-desc">([^<]*)<\\/span><\\/span>(?:<span class="cs-ent-go" aria-hidden="true">→<\\/span>)?<\\/\\1>', 'g'),
            (m) => ['found: ' + [m[1] === 'a' && m[2] ? m[2] : 'no sheet', m[3], m[4], m[5], un(m[6]), m[7] != null ? m[7] : 'letters ' + m[8], un(m[9]), un(m[10])].join(' | ')]],
          [/<li class="bf-rule"><strong>([^<]*):<\/strong> ([\s\S]*?)<\/li>/g, (m) => { const ci = m[2].indexOf(' <span class="bf-chips">'), body = ci < 0 ? m[2] : m[2].slice(0, ci), chips = ci < 0 ? '' : m[2].slice(ci);
            const ls = /^<span class="bf-rl">[\s\S]*<\/span>$/.test(body) ? body.slice(20, -7).split('</span> <span class="bf-rl">') : ['(not written as lines) ' + body];
            return ['rule: ' + un(m[1])].concat(...ls.map((l) => ['  line: ' + marks(l)].concat(quotedHave(l))), all(/<a class="bf-chip" href="#map" data-a="([^"]*)" data-floor="(\d+)">([^<]*)<\/a>/g, chips).map((c) => '  chip: ' + c[1] + ' | ' + c[2] + ' | ' + un(c[3]))); }],
          [/<h3 class="bf-gh">([^<]*) <span>(\d+)<\/span><\/h3>/g, (m) => ['group: ' + un(m[1]) + ' | ' + m[2]]],
          [new RegExp('<article class="cs-ab bf-ob" id="([^"]*)" style="--acc:([^"]*)"><header class="cs-ab-head">' + LT + '<h4 class="cs-ab-name">([^<]*)<\\/h4>(?:<a class="cs-ab-slot" href="([^"]*)">([^<]*)<\\/a>|<span class="cs-ab-slot">([^<]*)<\\/span>)<\\/header>\\n<dl class="bf-fields">([\\s\\S]*?)<\\/dl>\\n<details open><summary>([^<]*)<\\/summary><ul class="cs-ab-effects">([\\s\\S]*?)<\\/ul><\\/details><\\/article>', 'g'),
            (m) => ['card: ' + [m[1], m[2], m[3], m[4], un(m[5]), un(m[6]), un(m[8] != null ? m[8] : m[9]), m[7] || ''].join(' | ')].concat(all(/<div><dt>([^<]*)<\/dt><dd>([^<]*)<\/dd><\/div>/g, m[10]).map((y) => 'field: ' + un(y[1]) + ' | ' + un(y[2])), ['fold: ' + un(m[11])],
              ...all(/<li>([\s\S]*?)<\/li>/g, m[12]).map((y) => ['  line: ' + marks(y[1])].concat(quotedHave(y[1]))))],
          [/<p>([\s\S]*?)<\/p>/g, (m) => ['description: ' + marks(m[1])].concat(quotedHave(m[1]))],
          [/<blockquote class="cs-quote">([\s\S]*?)<\/blockquote>/g, (m) => ['quote: ' + marks(m[1])]],
          [/<p class="cs-credit bf-credit">([\s\S]*?)<\/p>/g, (m) => ['credit: ' + txt(m[1])]],
          [/<dl class="bf-nums">([\s\S]*?)<\/dl>/g, (m) => all(/<div><dt>([^<]*)<\/dt><dd>([^<]*)<\/dd><\/div>/g, m[1]).map((y) => 'num: ' + un(y[1]) + ' | ' + un(y[2]))],
          [/<span class="cs-pill" title="([^"]*)">([^<]*)<\/span>/g, (m) => ['feature: ' + un(m[2]) + ' | ' + un(m[1])]],
          [/<span class="cs-log-ver">([^<]*)<\/span><span class="cs-log-date">([^<]*)<\/span>/g, (m) => ['log: ' + un(m[1]) + ' | ' + un(m[2])]],
          [/<li class="is-([a-z]+)"><span class="cs-log-tag">([^<]*)<\/span><span>([\s\S]*?)<\/span><\/li>/g, (m) => ['change: ' + m[1] + ' | ' + m[2] + ' | ' + marks(m[3])]],
          [/<p class="cs-log-why">([\s\S]*?)<\/p>/g, (m) => ['why: ' + marks(m[1])]]
        ];
        const got = [];
        READ.forEach(([re, say]) => all(re, html).forEach((m) => got.push([m.index, say(m), m[0].length])));
        const have = [].concat(...got.sort((a, b) => a[0] - b[0]).map((y) => y[1]));
        firstB(href, have, want, bfSheet);
        // the order of the parts, and only what the battlefield has
        const partsHave = all(/<(?:header|section|aside)\b[^>]*class="(bf-head|bf-stage|bf-insp[^"]*|bf-panel bf-on|bf-panel bf-here|bf-panel bf-rulesec|bf-obs|bf-about|bf-panel cs-changelog)"/g, html).map((m) => m[1]);
        const partsWant = ['bf-head', 'bf-stage'].concat(obs.length || found.length ? ['bf-insp' + (obs.length && found.length ? ' has-2' : '')] : [], obs.length ? ['bf-panel bf-on'] : [], found.length ? ['bf-panel bf-here'] : [], x.rules.length ? ['bf-panel bf-rulesec'] : [], obs.length ? ['bf-obs'] : [], ['bf-about'], log.length ? ['bf-panel cs-changelog'] : []);
        first(href + ' parts', partsHave, partsWant, bfSheet);
        // and nothing else: with every part above taken out, no words are left in the page's body
        let rest = html; got.forEach(([i, , len]) => { rest = rest.slice(0, i) + ' '.repeat(len) + rest.slice(i + len); });
        const left = txt(rest.slice(rest.indexOf('<main class="bf"'), rest.lastIndexOf('<script'))).replace(/[←→]/g, '').trim();
        if (left) bfSheet.push(href + ': has words the data does not give: "' + left.slice(0, 80) + '"' + FIXB);
        // a term only where a line is: an obstacle's line, a Stage Rule and the description
        if (/\bcs-term\b(?!-)/.test(html.replace(/<ul class="(?:cs-ab-effects|bf-rules)">[\s\S]*?<\/ul>/g, '').replace(/<div class="bf-panel bf-desc">[\s\S]*?<blockquote/g, '')))
          bfSheet.push(href + ': has a term outside an obstacle\'s line, a Stage Rule and the description' + FIXB);
        // a planned battlefield, an item or an enemy without a sheet is never linked
        all(/href="\.\.\/(battlefields|items|enemies)\/([^"#]+)\.html"/g, html).forEach((m) => { if (lookup(m[1] + '/' + m[2] + '.html') !== 'ok') bfSheet.push(href + ': links to ' + m[1] + '/' + m[2] + '.html, which is ' + lookup(m[1] + '/' + m[2] + '.html')); });
      });

      /* ---- 7j. battlefields.html: the index (battlefields pages rework, part 4, 2026-12-29), written whole by tools/site/sync_battlefields.py
              after the sheets. One card a roster line, by release then A to Z ("With its mode" last): a finished battlefield's card
              (a link, with a spotlight panel) or a planned one's placeholder (no link, no Tab stop, no panel). A filter that holds only
              what a battlefield has; a universe only planned battlefields have is written [hidden]. The frame; then the page against
              the data, in the order it is written: every card and placeholder, every pill and its count, the spotlights word for
              word, the small maps tile for tile (what 7i worked out for the sheet's own map), and no words left over. ---- */
      {
        const PAGE = 'battlefields.html', html = lookup(PAGE) === 'ok' ? fs.readFileSync(path.join(ROOT, PAGE), 'utf8') : '';
        const SUBT = 'The stages Champions fight on, each with its own ground, obstacles and rules.', SECB = '#6bb4ff';
        const I_STYLES = ['css/site-bar.css', 'css/champions-roster.css', 'css/entity-index.css', 'css/battlefields-index.css'], I_SCRIPTS = ['js/entity-index.js', 'js/theme-box.js', 'js/site-page.js', 'lore/archive-shell.js'];
        const I_RESERVED = ['main', 'toolbar', 'search', 'filter-toggle', 'filter-count', 'finished-toggle', 'count', 'total', 'roster-layout', 'filter-panel', 'filters-title', 'clear-filters', 'filter-close', 'filter-find', 'filter-find-none',
          'active-chips', 'flat-grid', 'no-results', 'clear-everything', 'spotlight', 'scrim', 'battlefields-status'];
        const linesI = BFD.lines.slice().sort((a, b) => (a.rel ? 0 : 1) - (b.rel ? 0 : 1) || BFD.cmp((a.rel || {}).version, (b.rel || {}).version) || (azB(a.r.name) < azB(b.r.name) ? -1 : azB(a.r.name) > azB(b.r.name) ? 1 : a.r.slug < b.r.slug ? -1 : 1));
        const P = sheetsB.filter((x) => x.ix), byI = {}; P.forEach((x) => { byI[x.r.slug] = x; });
        linesI.forEach((x) => { if (I_RESERVED.includes(x.r.slug)) bfIndexFrame.push('data/battlefield-roster.js, ' + x.r.slug + ': the slug is an id ' + PAGE + ' uses itself'); });
        if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html) || html.includes('\r')) bfIndexFrame.push(PAGE + (html ? ': does not end with one </html>, or has Windows line endings' : ': missing') + FIXB);
        else {
          // the frame
          const tag = (/<body[^>]*>/.exec(html) || [''])[0];
          if (tag !== '<body class="entity-index battlefields-index">') bfIndexFrame.push(PAGE + ': ' + (tag || 'no body tag') + ' · should be <body class="entity-index battlefields-index"> (no data-page: js/entity-index.js says what the page is)');
          first(PAGE + ' stylesheets', all(/<link rel="stylesheet" href="([^"]*)">/g, html).map((m) => m[1]), I_STYLES, bfIndexFrame);
          first(PAGE + ' scripts', all(/<script\b([^>]*)>/g, html).map((m) => (/src="([^"]*)"/.exec(m[1]) || ['', 'a script written in the page'])[1]), I_SCRIPTS, bfIndexFrame);
          // what js/entity-index.js reads from the page: what it is, its nouns, what the search looks in, how each filter group matches, and the switch
          if (!/<div class="roster-layout" id="roster-layout" data-entity="battlefields" data-noun="battlefield" data-nouns="battlefields">/.test(html)) bfIndexFrame.push(PAGE + ': #roster-layout should carry data-entity="battlefields" data-noun="battlefield" data-nouns="battlefields" (js/entity-index.js reads them)');
          if (!/<div class="flat-grid card-grid" id="flat-grid" data-search="name found">/.test(html)) bfIndexFrame.push(PAGE + ': #flat-grid should carry data-search="name found" (the search looks in the cards\' data-name and data-found)');
          first(PAGE + ' filter groups', all(/<div class="filter-sec is-open" data-sec="([a-z]+)" data-match="([a-z]*)"( data-attr="[a-z]*")?/g, html).map((m) => m[1] + ' ' + m[2] + (m[3] || '')),
            ['uni any'].concat(P.some((x) => x.ix.modesB.length) ? ['mode any'] : [], P.some((x) => x.ix.featB.length) ? ['feat all'] : []), bfIndexFrame);
          if (!/<button type="button" class="toolbar-btn finished-toggle on" id="finished-toggle" aria-pressed="true" title="Show only battlefields whose sheets are finished"><span class="dot" aria-hidden="true"><\/span>Finished<span class="lg"> only<\/span><\/button>/.test(html))
            bfIndexFrame.push(PAGE + ': needs the Finished only switch, on (button#finished-toggle.finished-toggle.on, aria-pressed="true", the Champions page\'s words)');
          if (/<style\b/.test(html)) bfIndexFrame.push(PAGE + ': has a <style> of its own');
          if (!/<\/script>\s*<\/body>\s*<\/html>\s*$/.test(html)) bfIndexFrame.push(PAGE + ': the shell should be the last thing in the body');
          if (!new RegExp('<body[^>]*>\\n<!--[^\\n]*-->\\n<!-- SITE BAR: ').test(html)) bfIndexFrame.push(PAGE + ': the site bar should be the first thing in <body>, after the "Written by" comment');
          const barWant = (ctx.SITE_NAV || []).map((n) => n.href + '|' + n.label + '|' + (n.id === 'battlefields' ? 'page' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
          const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
            .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + ((/aria-current="([^"]*)"/.exec(a[1]) || [])[1] || '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
          if (navs.length !== 2 || navs.some((n) => n !== barWant)) bfIndexFrame.push(PAGE + ': its site bar differs from data/site-nav.js');
          if (all(/<a class="skip-link" href="#main">/g, html).length !== 1 || !/<main class="roster-main" id="main" tabindex="-1">/.test(html) || (html.match(/<h1\b/g) || []).length !== 1) bfIndexFrame.push(PAGE + ': needs one skip link, <main class="roster-main" id="main" tabindex="-1"> and one h1');
          I_RESERVED.filter((v) => !['main', 'filters-title'].includes(v)).forEach((v) => { if (all(new RegExp(' id="' + v + '"', 'g'), html).length !== 1) bfIndexFrame.push(PAGE + ': needs one id="' + v + '" (js/entity-index.js looks for it)'); });
          const idsI = all(/ id="([^"]*)"/g, html).map((m) => m[1]), twiceI = idsI.filter((v, i) => idsI.indexOf(v) !== i);
          if (twiceI.length) bfIndexFrame.push(PAGE + ': the id "' + twiceI[0] + '" is there twice (a battlefield\'s slug is its spotlight\'s id)');
          // a planned battlefield's card is never a link or a Tab stop, and has no spotlight
          all(/<div class="card-cell is-ph"[^>]*>([\s\S]*?)(?=<div class="card-cell|<\/div><\/div>\s*<div class="no-results")/g, html).forEach((m) => { if (/<a\b|<button\b|tabindex|href=|role="button"/.test(m[0])) bfIndex.push(PAGE + ': a placeholder card holds a link, a button or a Tab stop' + FIXB); });

          if (P.length === sheetsB.length) {      // a finished battlefield whose sheet is missing or cut short has said so above; the index cannot be read against it
          // what the data says the page says, top to bottom
          const say = (n) => n + (n === 1 ? ' battlefield' : ' battlefields'), fl = (n) => n + (n === 1 ? ' floor' : ' floors');
          const markU = (U2) => U2.emblem || 'letter ' + String(U2.title).replace(/^the\s+/i, '')[0].toUpperCase(), colU = (U2) => U2.color || '#8b919c';
          const hasBack = (u) => (IDX.universes || []).concat(AMB.universes || []).some((y) => y.id === u && y.backdrop);
          const left = (f) => P.filter(f).length;
          // a pill: group | value | label | finished battlefields it leaves | colour | spoken name | written [hidden] when only planned battlefields have it | its hover text
          const pillWant = (k, v, label, n, col, tip) => 'pill: ' + [k, v, label, n, col, label + ', ' + say(n), n ? '' : 'hidden', tip || ''].join(' | ');
          // Multiversal first (the page's own universe), then A to Z by title, a leading "The" ignored: every universe a roster line has
          const unis = [...new Set(linesI.map((x) => x.r.universe))].sort((a, b) => { const p = [a !== 'multiversal', azB(uniB(a).title)], q = [b !== 'multiversal', azB(uniB(b).title)]; return p[0] !== q[0] ? (p[0] ? 1 : -1) : p[1] < q[1] ? -1 : p[1] > q[1] ? 1 : 0; });
          const modesI = T.MODES.filter((k) => left((x) => x.ix.modesB.includes(k[0]))), featsI = T.FEATURES.filter((k) => left((x) => x.ix.featB.some((v) => v[0] === k[0])));
          const want = ['title: Battlefields — Champions Ultimate Edition', 'crumb: index.html | Home', 'crumb: here | Battlefields', 'h1: Battlefields | ' + SUBT, 'count: ' + P.length + ' / ' + linesI.length, 'sec: uni | Universes']
            .concat(unis.map((u) => pillWant('uni', u, uniB(u).title, left((x) => x.r.universe === u), colU(uniB(u)))),
              modesI.length ? ['sec: mode | Fought in'].concat(modesI.map((k) => pillWant('mode', k[0], k[0], left((x) => x.ix.modesB.includes(k[0])), k[1]))) : [],
              featsI.length ? ['sec: feat | Features'].concat(featsI.map((k) => pillWant('feat', k[0], k[0], left((x) => x.ix.featB.some((v) => v[0] === k[0])), SECB, k[1]))) : [],
              // the cards, by release then A to Z: a finished battlefield's, or a planned one's placeholder
              ...linesI.map((y) => { const x = byI[y.r.slug], r = y.r, U = uniB(r.universe);
                if (!x) return ['placeholder: ' + [r.slug, r.name, r.universe, 'letters ' + initB(r.name), U.title, colU(U), markU(U), y.rel ? '' : 'With its mode', ', sheet not built yet'].join(' | ')];
                const o = x.ix, d = x.d, size = o.W + ' × ' + o.H + ' · ' + fl(x.floors.length);
                return ['card: ' + [r.slug, r.name, o.found.map((f) => f.name).join('|'), typeof d.backdrop === 'string' && d.backdrop ? d.backdrop : (r.universe !== 'multiversal' && hasBack(r.universe) ? r.universe : ''), r.universe, o.modesB.join('|'), o.featB.map((v) => v[0]).join('|'),
                  'battlefields/' + r.slug + '.html', shownB(x) ? x.art + (d.focus ? ' at ' + d.focus : '') : 'letters ' + initB(r.name), colU(U), U.title, colU(U), markU(U), size,
                  r.name + ', ' + U.title + ' universe, ' + o.W + ' by ' + o.H + ', ' + fl(x.floors.length)].join(' | ')]; }),
              ...P.map((x, i) => { const o = x.ix, d = x.d, r = x.r, U = o.U, t = o.track;
                return ['spot: ' + r.slug + ' | ' + (i ? 'panel' : 'first') + ' | ' + o.accent].concat(shownB(x) ? ['art: ' + x.art + ' | ' + r.name + ' | ' + (d.focus || '') + ' | ' + (i ? 'lazy' : ''), 'credit: ' + txt(CRD.html(x.art))] : ['tile: ' + initB(r.name), 'credit: No picture yet'],
                  ['name: ' + r.name, 'place: ' + d.place, 'badges: ' + [U.title + ' ' + colU(U) + ' ' + markU(U), 'sp-release' + (o.upcoming ? ' is-upcoming' : ''), o.relText, o.rel ? day(o.rel.date) : ''].join(' | '),
                   'open: battlefields/' + r.slug + '.html', 'tagline: ' + d.tagline + (/[.!?…]$/.test(d.tagline) ? '' : '.'), 'h: Map'],
                  ...o.maps.map((mp) => ['map: ' + mp.box + ' | ' + mp.label].concat(mp.lines, ['cap: ' + mp.cap])),
                  o.modesB.length ? ['h: Fought in'].concat(o.modesB.map((m) => { const k = T.MODES.find((v) => v[0] === m); return 'mode: ' + m + ' | ' + k[1] + ' | catechism.html#' + k[2] + ' | ' + m + ': what this mode is, in The Catechism'; })) : [],
                  o.found.length ? ['h: Found here'].concat(o.found.map((f) => 'found: ' + [f.href || 'no sheet', f.what.toLowerCase(), f.pic || 'letters ' + f.letters, f.name, f.what + ' · ' + f.spawn].join(' | '))) : [],
                  ['h: Layout'], o.numbers.map((v) => 'stat: ' + v[0] + ' | ' + v[1]),
                  o.featB.length ? ['h: Features'].concat(o.featB.map((v) => 'feature: ' + v[0] + ' | ' + SECB + ' | ' + v[1])) : [],
                  t ? ['h: Theme', 'theme: ' + [t.id, 'Play theme: ' + t.title, t.title, t.original ? 'Original: “' + t.original + '”' : '', [t.by, t.work].filter(Boolean).join(' · ') + (t.year ? ' (' + t.year + ')' : '')].join(' | ')] : []); }));

          // what the page says, read in the order it is written
          const at3 = (re, s2) => (re.exec(s2) || [])[1] || '';
          const markOf = (h) => at3(/<img [^>]*src="([^"]*)"/, h) || 'letter ' + txt(h);
          const UNI = '<span class="card-uni( is-letter)?" aria-hidden="true" title="([^"]*)" style="--uc:([^"]*)">([\\s\\S]*?)<\\/span>';
          const tilesIx = (s, size, kind) => all(/<path class="t ([^"]*)" fill="([^"]*)" stroke="([^"]*)" d="([^"]*)"><title>([^<]*)<\/title><\/path>/g, s).map((p) => { const cells = []; let whole = true;
            const rest = p[4].replace(new RegExp('M(\\d+) (\\d+)h' + size + 'v' + size + 'h-' + size + 'z', 'g'), (z, a, b) => { if (a % UB || b % UB) whole = false; cells.push(a / UB + ',' + b / UB); return ''; });
            return '  tile: ' + kind + ' | ' + p[1] + ' | ' + p[2] + (p[3] !== p[2] ? ' (its stroke is ' + p[3] + ')' : '') + ' | ' + un(p[5]) + (whole && !rest ? '' : ' (not whole tiles: ' + rest.slice(0, 30) + ')') + ' | ' + cells.join(' '); });
          const svgIx = (m) => { const inner = m[3], g1 = /<g transform="translate\(1\.5 1\.5\)">([\s\S]*?)<\/g>/.exec(inner), g2 = /<g transform="translate\(3 3\)">([\s\S]*?)<\/g>/.exec(inner);
            const t1 = g1 ? tilesIx(g1[1], 9, 'whole') : [], t2 = g2 ? tilesIx(g2[1], 6, 'small') : [], edge = /<path class="bfi-edge" d="([^"]*)"><title>Sealed: the map ends here<\/title><\/path>/.exec(inner);
            const odd = (inner.match(/<path\b/g) || []).length !== t1.length + t2.length + (edge ? 1 : 0) || /<text\b|<use\b| id="/.test(inner);
            return ['map: ' + m[1] + ' | ' + un(m[2])].concat(t1, t2, edge ? ['  edge: ' + edge[1]] : [], odd ? ['  paths, marks or ids that are not written as the script writes them'] : []); };
          const READ = [
            [/<title>([\s\S]*?)<\/title>(?=\s*<link)/g, (m) => ['title: ' + txt(m[1])]],
            [/<nav class="crumb" aria-label="Breadcrumb">([\s\S]*?)<\/nav>/g, (m) => all(/<(a|span)( href="[^"]*"| aria-current="page")>([^<]*)<\/\1>/g, m[1]).map((y) => 'crumb: ' + (at3(/href="([^"]*)"/, y[2]) || 'here') + ' | ' + un(y[3]))],
            [/<h1 class="page-title">([^<]*)<\/h1><p class="page-subtitle">([^<]*)<\/p>/g, (m) => ['h1: ' + un(m[1]) + ' | ' + un(m[2])]],
            [/<div class="count-badge"><span class="num" id="count">(\d+)<\/span> \/ <span id="total">(\d+)<\/span><span class="lg"> battlefields<\/span><\/div>/g, (m) => ['count: ' + m[1] + ' / ' + m[2]]],
            [/<div class="filter-sec is-open" data-sec="([a-z]+)"[^>]*><button class="fold-head" type="button" aria-expanded="true"><span class="fold-chev"[\s\S]*?<\/span><span class="fold-label">([^<]*)<\/span><span class="fold-active"><\/span><\/button>/g, (m) => ['sec: ' + m[1] + ' | ' + un(m[2])]],
            [/<button class="filter-pill" type="button" data-k="([a-z]+)" data-v="([^"]*)" aria-pressed="false" aria-label="([^"]*)"(?: title="([^"]*)")? style="--tc:([^"]*)"( hidden)?><span class="pill-label">([^<]*)<\/span><span class="pill-n" aria-hidden="true">(\d+)<\/span><\/button>/g,
              (m) => ['pill: ' + [m[1], un(m[2]), un(m[7]), m[8], m[5], un(m[3]), m[6] ? 'hidden' : '', un(m[4] || '')].join(' | ')]],
            [new RegExp('<div class="card-cell" style="--accent:([^"]*)" data-id="([^"]*)" data-name="([^"]*)" data-found="([^"]*)" data-backdrop="([^"]*)" data-uni="([^"]*)" data-mode="([^"]*)" data-feat="([^"]*)">'
              + '<a class="champion-card" href="([^"]*)" aria-label="([^"]*)" style="--accent:([^"]*)">(?:<div class="champion-image"><img alt="" src="([^"]*)"(?: style="object-position:([^"]*)")?><\\/div>|<div class="champion-image it-tile"><span aria-hidden="true">([^<]*)<\\/span><\\/div>)'
              + '<div class="champion-overlay"><\\/div>' + UNI + '<div class="champion-name"><span class="nm-main">([^<]*)<\\/span><span class="nm-sub bfi-size">([^<]*)<\\/span><\\/div><div class="accent-bar"><\\/div><\\/a><\\/div>', 'g'),
              (m) => ['card: ' + [m[2], un(m[3]) === un(m[19]) ? un(m[3]) : 'two names', un(m[4]), m[5], m[6], un(m[7]), un(m[8]), m[9], m[12] != null ? m[12] + (m[13] ? ' at ' + m[13] : '') : 'letters ' + m[14], m[1] === m[11] ? m[1] : 'accents differ',
                un(m[16]), m[17], m[15] ? 'letter ' + txt(m[18]) : markOf(m[18]), un(m[20]), un(m[10])].join(' | ')]],
            [new RegExp('<div class="card-cell is-ph" style="--accent:#b4b8c0" data-id="([^"]*)" data-name="([^"]*)" data-uni="([^"]*)"><div class="champion-card is-placeholder" style="--accent:#b4b8c0">'
              + '<div class="champion-image it-tile"><span aria-hidden="true">([^<]*)<\\/span><\\/div><div class="champion-overlay"><\\/div>' + UNI
              + '<div class="champion-name"><span class="nm-main">([^<]*)<\\/span>(?:<span class="nm-sub bfi-size">([^<]*)<\\/span>)?<span class="sr-only">([^<]*)<\\/span><\\/div><\\/div><\\/div>', 'g'),
              (m) => ['placeholder: ' + [m[1], un(m[2]) === un(m[9]) ? un(m[2]) : 'two names', m[3], 'letters ' + m[4], un(m[6]), m[7], m[5] ? 'letter ' + txt(m[8]) : markOf(m[8]), un(m[10] || ''), un(m[11])].join(' | ')]],
            [/<i class="sp-at" id="([^"]*)" hidden><\/i>\s*<article class="sp-panel( is-first)?" data-id="([^"]*)" style="--ac:([^"]*)">/g, (m) => ['spot: ' + (m[1] === m[3] ? m[1] : 'ids differ') + ' | ' + (m[2] ? 'first' : 'panel') + ' | ' + m[4]]],
            [/<div class="sp-art"><img src="([^"]*)" alt="([^"]*)"(?: style="object-position:([^"]*)")?( loading="lazy")?><p class="sp-credit">([\s\S]*?)<\/p><\/div>/g, (m) => ['art: ' + m[1] + ' | ' + un(m[2]) + ' | ' + (m[3] || '') + ' | ' + (m[4] ? 'lazy' : ''), 'credit: ' + txt(m[5])]],
            [/<div class="sp-art it-tile"><span class="it-tile-l" aria-hidden="true">([^<]*)<\/span><p class="sp-credit"><span class="cr-none it-nopic">([^<]*)<\/span><\/p><\/div>/g, (m) => ['tile: ' + m[1], 'credit: ' + un(m[2])]],
            [/<h2 class="sp-name" tabindex="-1"><span class="nm-main">([^<]*)<\/span><\/h2>/g, (m) => ['name: ' + un(m[1])]],
            [/<p class="sp-real">([^<]*)<\/p>/g, (m) => ['place: ' + un(m[1])]],
            [/<div class="sp-badges"><span class="sp-badge sp-uni" style="--uc:([^"]*)">(<img alt="" src="[^"]*">|<span class="sp-uni-l" aria-hidden="true">[^<]*<\/span>)([^<]*)<\/span><span class="sp-badge (sp-release(?: is-upcoming)?)"(?: title="([^"]*)")?>([^<]*)<\/span><\/div>/g,
              (m) => ['badges: ' + [un(m[3]) + ' ' + m[1] + ' ' + markOf(m[2]), m[4], un(m[6]), un(m[5] || '')].join(' | ')]],
            [/<div class="sp-actions"><a class="sp-open" href="([^"]*)">Open sheet <span aria-hidden="true">→<\/span><\/a><\/div>/g, (m) => ['open: ' + m[1]]],
            [/<p class="sp-tagline">([^<]*)<\/p>/g, (m) => ['tagline: ' + un(m[1])]],
            [/<h3 class="sp-h">([^<]*)<\/h3>/g, (m) => ['h: ' + un(m[1])]],
            [/<svg class="bfi-svg" viewBox="([^"]*)" role="img" aria-label="([^"]*)" preserveAspectRatio="xMidYMid meet">([\s\S]*?)<\/svg>/g, svgIx],
            [/<figcaption>([^<]*)<\/figcaption>/g, (m) => ['cap: ' + un(m[1])]],
            [/<a class="en-mode" style="--mc:([^"]*)" href="([^"]*)" aria-label="([^"]*)">([^<]*)<\/a>/g, (m) => ['mode: ' + un(m[4]) + ' | ' + m[1] + ' | ' + m[2] + ' | ' + un(m[3])]],
            [/<(a|div) class="si-by bfi-found is-(item|enemy)"(?: href="([^"]*)")?>(?:<img src="([^"]*)" alt="" loading="lazy">|<span class="bfi-noimg" aria-hidden="true">([^<]*)<\/span>)<span class="si-by-t"><b>([^<]*)<\/b><i>([^<]*)<\/i><\/span>(<span class="si-by-go" aria-hidden="true">→<\/span>)?<\/\1>/g,
              (m) => ['found: ' + [m[1] === 'a' && m[3] && m[8] ? m[3] : m[1] === 'div' && !m[3] && !m[8] ? 'no sheet' : 'a row that is half a link', m[2], m[4] != null ? m[4] : 'letters ' + m[5], un(m[6]), un(m[7])].join(' | ')]],
            [/<dl class="si-stats">([\s\S]*?)<\/dl>/g, (m) => all(/<div><dt>([^<]*)<\/dt><dd>([^<]*)<\/dd><\/div>/g, m[1]).map((y) => 'stat: ' + un(y[1]) + ' | ' + un(y[2]))],
            [/<span class="sp-link" style="--tc:([^"]*)" title="([^"]*)">([^<]*)<\/span>/g, (m) => ['feature: ' + un(m[3]) + ' | ' + m[1] + ' | ' + un(m[2])]],
            [/<div class="cs-theme bfi-theme" data-track="([^"]*)"><button class="cs-theme-btn" type="button" aria-label="([^"]*)" hidden>(?:<svg class="i-(?:play|pause)" viewBox="0 0 24 24" aria-hidden="true"><path d="[^"]*"\/><\/svg>){2}<\/button><div class="cs-theme-meta"><div class="cs-theme-title">([^<]*)<\/div>(?:<div class="cs-theme-og">([^<]*)<\/div>)?(?:<div class="cs-theme-by">([^<]*)<\/div>)?<div class="cs-theme-note"><\/div><\/div><\/div>/g,
              (m) => ['theme: ' + [m[1], un(m[2]), un(m[3]), un(m[4] || ''), un(m[5] || '')].join(' | ')]]
          ];
          const got = [];
          READ.forEach(([re, sayIt]) => all(re, html).forEach((m) => got.push([m.index, sayIt(m), m[0].length])));
          firstB(PAGE, [].concat(...got.sort((a, b) => a[0] - b[0]).map((y) => y[1])), want, bfIndex);
          // one cell a roster line and one spotlight a finished battlefield, each closed where it should be; nothing else in the page has words the data does not give
          if (all(/<div class="card-cell[ "]/g, html).length !== linesI.length) bfIndex.push(PAGE + ': should hold ' + linesI.length + ' cards, one per line of data/battlefield-roster.js' + FIXB);
          if (all(/<article class="sp-panel/g, html).length !== P.length || all(/<\/article>/g, html).length !== P.length) bfIndex.push(PAGE + ': should hold ' + P.length + ' spotlight panels, one per finished battlefield' + FIXB);
          let rest = html; got.forEach(([i, , n]) => { rest = rest.slice(0, i) + ' '.repeat(n) + rest.slice(i + n); });
          const FIXEDI = ['Filters', 'Clear all', '×', 'No universes, modes or features match.', 'All battlefields, in release order',
            'Search, the filters, the Finished only switch and the spotlight need JavaScript. Every finished battlefield’s card opens its sheet.', 'No battlefields match', 'Try removing a filter or clearing the search.', 'Clear search and filters', 'Click a battlefield to see it here.', 'Finished only'];
          let over = txt(rest.slice(rest.indexOf('<header class="page-header">'), rest.lastIndexOf('<div class="scrim"')).replace(/<(nav|h1)\b[\s\S]*?<\/\1>/g, ' '));
          FIXEDI.forEach((w) => { over = over.split(w).join(' '); });
          if (over.replace(/\s+/g, '')) bfIndex.push(PAGE + ': has words the data does not give: "' + over.replace(/\s+/g, ' ').trim().slice(0, 80) + '"' + FIXB);
          if (/\bcs-term\b/.test(html)) bfIndex.push(PAGE + ': has a term (a status name there is plain words: only the sheets have terms)' + FIXB);
          // a planned battlefield, an item or an enemy without a sheet is never linked
          all(/href="(battlefields|items|enemies)\/([^"#]+)\.html"/g, html).forEach((m) => { if (lookup(m[1] + '/' + m[2] + '.html') !== 'ok') bfIndex.push(PAGE + ': links to ' + m[1] + '/' + m[2] + '.html, which is ' + lookup(m[1] + '/' + m[2] + '.html')); });
          }
        }
        // the stylesheets and the scripts: the page's own is there and whole; the shared ones hold what a page with planned entries and a Theme box needs
        [['css/battlefields-index.css', ['.battlefields-index {', '.battlefields-index .finished-toggle.on {', '.bfi-svg {', '.bfi-svg .t {', '.bfi-noimg {', '.bfi-theme .cs-theme-btn {', '.bfi-theme .cs-theme-btn[hidden] { display: none; }', '.battlefields-index .en-mode {', '.battlefields-index .en-mode { min-height: 40px;']],
         ['css/entity-index.css', ['.entity-index .it-tile {', '.it-rows {', '.si-by {', '.si-stats {', '.entity-index .roster-layout:not([data-all]) .card-cell.is-ph {', '.entity-index .toolbar-inner:has(.finished-toggle) {']],
         ['js/entity-index.js', ["$('finished-toggle')", "'data-all'", "'fin'", 'd.backdrop']],
         ['js/theme-box.js', [".cs-theme[data-track]", ".cs-theme-btn", 'btn.hidden = false']]].forEach(([f, needs]) => {
          if (lookup(f) !== 'ok') { bfIndexFrame.push(f + ' does not exist'); return; }
          const c = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
          if ((c.match(/\{/g) || []).length !== (c.match(/\}/g) || []).length || !/[};)]\s*$/.test(c)) bfIndexFrame.push(f + ': cut short');
          needs.filter((rule) => !c.includes(rule)).forEach((rule) => bfIndexFrame.push(f + ': ' + (f.endsWith('.js') ? 'no ' + rule + ' (what ' + PAGE + ' needs of it)' : 'no rule ' + rule.replace(/ \{.*$/, ''))));
        });
      }
      // the stylesheet holds a rule for everything a sheet can point at
      if (cssB) { [...usedSlots].filter((s) => !cssB.includes('[data-k="' + s + '"]') || !cssB.includes(':not(.k-' + s + ')')).forEach((s) => bfFrame.push('css/battlefield-sheet.css: no highlight rule for ' + s + ' ([data-k="' + s + '"] … :not(.k-' + s + '))'));
        ['it', 'en'].filter((s) => !cssB.includes('[data-k="' + s + '"]')).forEach((s) => bfFrame.push('css/battlefield-sheet.css: no highlight rule for ' + s));
        [...usedAreas].filter((s) => !cssB.includes('[data-a="' + s + '"]') || !cssB.includes('.bf-area.' + s)).forEach((s) => bfFrame.push('css/battlefield-sheet.css: no outline rule for the area ' + s));
        for (let i = 1; i <= maxFloors; i++) if (!cssB.includes('.r' + i + ':checked) .f' + i)) bfFrame.push('css/battlefield-sheet.css: no tab rule for floor ' + i);
        for (let i = 2; i <= maxFloors; i++) if (!cssB.includes('.bf-mapcol:has(.r' + i + ':checked) { --cols: var(--c' + i + '); }')) bfFrame.push('css/battlefield-sheet.css: no rule that gives Zoom floor ' + i + '\'s columns (.bf-mapcol:has(.r' + i + ':checked))');
        ['.bf-stage {', '.bf-floor { display: none;', '.bf-marks {', '.bf-ob summary { display: none; }', '.bf-side.is-about { display: grid; }', '.bf-stage:has(.bf-z:checked) .bf-floor .bf-svg {', '.bf-mapcol { padding: 12px 14px 14px; min-width: 0; container: bfmap / inline-size;', '.bf-zoomer {', '@container bfzoom (min-width: 1px) { .bf-zoom { display: flex; } }'].filter((rule) => !cssB.includes(rule)).forEach((rule) => bfFrame.push('css/battlefield-sheet.css: no rule ' + rule.replace(/ \{.*$/, ''))); }
      ['css/entity-sheet.css', 'css/enemy-sheet.css'].forEach((f) => { if (lookup(f) !== 'ok') return; const c = fs.readFileSync(path.join(ROOT, f), 'utf8');
        (f === 'css/entity-sheet.css' ? [':is(.entity-sheet, .battlefield-sheet) .cs-pn-btn {', ':is(.entity-sheet, .battlefield-sheet) .cs-release {', ':is(.entity-sheet, .battlefield-sheet) .cs-ent-desc {']
          : [':is(.enemy-sheet, .battlefield-sheet) .cs-badge.en-uni {', ':is(.enemy-sheet, .battlefield-sheet) .en-mode {', ':is(.enemy-sheet, .battlefield-sheet) .en-pn-letter {'])
          .filter((rule) => !c.includes('\n' + rule)).forEach((rule) => bfFrame.push(f + ': no rule ' + rule.replace(/ \{.*$/, '') + ' (a piece the battlefield sheet borrows)')); });
    }
  }
  check('ERROR', 'Effect lines that name a link and no rule can place (answer them in ' + EXC + ', with a reason)', place);
  check('ERROR', 'Access lines not in the usual words: ' + usual, access);
  check('ERROR', 'Exceptions and summons that match nothing any more', stale);
  check('ERROR', 'Links in data/links.js with no page of their own' + FIX, noPage);
  check('ERROR', 'Link pages with no link in data/links.js', noLink);
  check('ERROR', 'Link pages cut short or in the old layout', broken);
  check('ERROR', 'Link pages with the wrong category, universe, stylesheets or scripts' + FIX, frame);
  check('ERROR', 'Link pages whose site bar differs from data/site-nav.js (run tools/site/sync_site_bar.py --apply)', bars);
  check('ERROR', 'Link pages whose rail differs from the data: title, description, counts, related links, previous / next' + FIX, rail);
  check('ERROR', 'Link pages whose Members differ from the data' + FIX, members);
  check('ERROR', 'Link pages whose Honorary Members differ from the data' + FIX, honor);
  check('ERROR', 'Link pages whose effect rows differ from the data' + FIX, effects);
  check('ERROR', 'links.html with the wrong frame: body tag, stylesheets, scripts or site bar' + FIX, indexFrame);
  check('ERROR', 'champions.html with the wrong frame: stylesheets, scripts, skip link, site bar or grid', rosterFrame);
  check('ERROR', 'Champion sheets without what the site bar needs (stylesheet, bar, skip link and its target, scripts)', barPages);
  check('ERROR', 'links.html differs from the data: categories, order, counts, portraits or Leaders' + FIX, index);
  check('ERROR', 'index.html (the home page) with the wrong frame: body tag, stylesheets, scripts or site bar (run tools/site/sync_home.py --apply)', homeFrame);
  check('ERROR', 'index.html (the home page) differs from the data: menu, counts, featured Champion, Archive pages or credits (run tools/site/sync_home.py --apply)', home);
  check('ERROR', 'Summons with no summoner, two summoners or no data file (a summon belongs to the Champion whose `summons` lists it)', sumOwner);
  check('ERROR', 'Summon data files with a missing or unknown field, role, stat or tag, or that no ability of their summoner summons', sumData);
  check('ERROR', 'data/summons.js out of step with the summon data files', sumIndex);
  check('ERROR', 'The box a status name opens on item and summon sheets and on link pages: js/term-tips.js, its tier colours, css/term-tips.css or data/statuses.js', tipsFrame);
  check('ERROR', 'Summon sheets with the wrong frame: body tag, stylesheets, scripts or site bar (run tools/site/sync_summons.py --apply)', sumFrame);
  check('ERROR', 'Summon sheets that differ from the data: any name, number, line, tag, colour, credit, status or link', sumSheet);
  check('ERROR', 'summons.html with the wrong frame: body tag, stylesheets, scripts, site bar or an id its script needs (run tools/site/sync_summons.py --apply)', sumPageFrame);
  check('ERROR', 'summons.html differs from the data: a card, its order, a filter pill or its count, or a spotlight (run tools/site/sync_summons.py --apply)', sumPage);
  check('WARN', 'Summon art with no entry in data/image-credits.js (the sheet says "Artist uncredited")', sumArt);
  check('ERROR', 'Item data files with a missing or unknown field, type, universe or tag', itemData);
  check('ERROR', 'Items whose creators and the Champions\' `items` lists disagree (a creator has a kit line that Gains or Grants the item)', itemMakers);
  check('ERROR', 'data/items.js out of step with the item data files, or not A to Z (run tools/site/sync_items.py --apply)', itemIndex);
  check('ERROR', 'Item sheets with the wrong frame: body tag, stylesheets, scripts or site bar (run tools/site/sync_items.py --apply)', itemFrame);
  check('ERROR', 'Item sheets that differ from the data: any name, line, tag, colour, credit, creator, battlefield, status or link', itemSheet);
  check('ERROR', 'items.html with the wrong frame: body tag, stylesheets, scripts, site bar or an id its script needs (run tools/site/sync_items.py --apply)', itemPageFrame);
  check('ERROR', 'items.html differs from the data: a card, its order, a filter pill or its count, or a spotlight (run tools/site/sync_items.py --apply)', itemPage);
  check('ERROR', 'Links to an item page whose file name differs in case, or that does not exist', itemCase);
  check('WARN', 'Lines outside a Leader Ability or a kit (a synergy, a costume, a description) that name an item: no sheet shows them', itemElsewhere);
  check('WARN', 'Item pictures with no entry in data/image-credits.js (not shown: the sheet draws a lettered tile)', itemArt);
  check('ERROR', 'data/enemy-roster.js: a line with a missing or unknown slug, role, universe, release or rank; a finished line with no data file or sheet, or a data file with no finished line', enemyRoster);
  check('ERROR', 'Enemy data files with a missing or unknown field, stat, tag or mode, a `behaviour` line that is not a line of the kit, or a Rank tag that differs from the roster\'s `rank`', enemyData);
  check('ERROR', 'Enemy sheets with the wrong frame: body tag, stylesheets, scripts or site bar (run tools/site/sync_enemies.py --apply)', enemyFrame);
  check('ERROR', 'Enemy sheets that differ from the data: any name, number, line, tag, colour, credit, battlefield, mode, status or the order', enemySheet);
  check('ERROR', 'enemies.html with the wrong frame: body tag, stylesheets, scripts, site bar, the Finished only switch or an id its script needs (run tools/site/sync_enemies.py --apply)', enemyPageFrame);
  check('ERROR', 'enemies.html differs from the data: a card or a placeholder, the order, a filter pill or its count, or a spotlight (run tools/site/sync_enemies.py --apply)', enemyPage);
  check('WARN', 'Enemy pictures with no entry in data/image-credits.js (not shown: the sheet draws a lettered tile)', enemyArt);
  check('WARN', 'Enemy-only tags whose definition is still a draft (data/enemy-tags.js; settled in the re-tag pass)', enemyDraft);
  check('ERROR', 'data/battlefield-roster.js: a line with a missing or unknown slug, universe or release; a finished line with no data file or sheet, or a data file with no finished line', bfRoster);
  check('ERROR', 'Battlefield data files with a missing or unknown field, kind, letter or mode; a map whose rows, characters, obstacles, items, enemies, areas or pairs do not add up; an item or enemy that does not exist', bfFiles);
  check('ERROR', 'The battlefield tables (kinds and their colours, fixed tiles, blocks, modes, features): tools/site/battlefield_data.py and this check\'s copy differ', bfTables);
  check('ERROR', 'Item or enemy files that still say where they are found (`foundOn`, `appearsOn`), or an enemy a battlefield holds with a `release` on its roster line: the battlefield\'s file owns these', bfOwn);
  check('ERROR', 'Battlefield sheets with no finished line in data/battlefield-roster.js and no data file', bfPages);
  check('ERROR', 'Battlefield sheets with the wrong frame: body tag, stylesheets, scripts or site bar, or a stylesheet or script of theirs that is missing a rule (run tools/site/sync_battlefields.py --apply)', bfFrame);
  check('ERROR', 'Battlefield sheets that differ from the data: any word, tile, mark, colour, count, number, credit, item, enemy, mode, status or the order', bfSheet);
  check('ERROR', 'battlefields.html with the wrong frame: body tag, stylesheets, scripts, site bar, the Finished only switch or an id its script needs (run tools/site/sync_battlefields.py --apply)', bfIndexFrame);
  check('ERROR', 'battlefields.html differs from the data: a card or a placeholder, the order, a filter pill or its count, a spotlight or a tile of its small maps (run tools/site/sync_battlefields.py --apply)', bfIndex);
  check('WARN', 'Battlefield pictures with no entry in data/image-credits.js (not shown)', bfArt);
  check('WARN', 'Obstacle kinds with no definition in The Catechism yet (the kind on a card is not a link until then)', bfKinds);
}

/* 8. size budget for the data files (Decision 4) */
let totalBytes = 0;
for (const f of dataFiles) totalBytes += fs.statSync(path.join(ROOT, DATA_DIR, f)).size;
const over = [];
if (dataFiles.length > BUDGET.files) over.push(dataFiles.length + ' files (budget ' + BUDGET.files + ')');
if (totalBytes > BUDGET.bytes) over.push((totalBytes / 1048576).toFixed(2) + ' MB (budget 3 MB)');
check('WARN', 'Data-file size budget passed: time to build the slim index (Decision 4)', over);

/* ---------- report ---------- */
const sum = { ERROR: 0, PENDING: 0, WARN: 0 };
const universesInUse = {};
ROSTER.forEach((r) => { const u = r.universe || (r.finished && CH[r.slug] && CH[r.slug].universe) || '(not placed)'; universesInUse[u] = (universesInUse[u] || 0) + 1; });
console.log('check_roster · ' + ROOT);
console.log('roster.js: ' + ROSTER.length + ' entries (' + finished.length + ' finished, ' + (ROSTER.length - finished.length) + ' placeholders)');
console.log('data/champions: ' + dataFiles.length + ' files, ' + (totalBytes / 1024).toFixed(0) + ' KB (avg ' + (totalBytes / 1024 / Math.max(1, dataFiles.length)).toFixed(1) + ' KB; budget ' + BUDGET.files + ' files / 3 MB)');
console.log('Universes known: ' + KNOWN.size + ' · LINKS: ' + Object.keys(LINKS).length + ' · TAGS: ' + Object.keys(TAGS).length);
console.log('');
for (const c of checks) {
  const mark = c.count === 0 ? 'ok     ' : (c.level === 'ERROR' ? 'ERROR  ' : c.level === 'PENDING' ? 'PENDING' : 'WARN   ');
  console.log(mark + ' ' + c.title + (c.count ? ' — ' + c.count : ''));
  if (c.count) {
    sum[c.level]++;
    const show = LIST_ALL ? c.items : c.items.slice(0, 12);
    show.forEach((x) => console.log('          · ' + x));
    if (show.length < c.items.length) console.log('          … ' + (c.items.length - show.length) + ' more (--list shows all)');
  }
}
console.log('');
console.log('Summary: ' + sum.ERROR + ' error checks, ' + sum.PENDING + ' pending, ' + sum.WARN + ' warnings');
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ root: ROOT, roster: ROSTER.length, finished: finished.length, dataFiles: dataFiles.length, dataBytes: totalBytes, universesInUse, checks }, null, 2));
process.exitCode = sum.ERROR || (STRICT && sum.PENDING) ? 1 : 0;
