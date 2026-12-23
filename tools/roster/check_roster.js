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

// The nine roles (champions.html role filter). Update here if a role is added.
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
  check('ERROR', 'Universes with no title or colour in either list (a shelf header needs both)', noLook);
  const used = new Set([...Object.values(CH).map((c) => c.universe), ...ROSTER.map((r) => r.universe)].filter(Boolean));
  const ambIds = new Set((AMB.universes || []).map((u) => u.id));
  const noAmb = [...used].filter((u) => !ambIds.has(u));
  check('WARN', 'Universes in use with no ARCHIVE_AMBIENCE entry (no emblem, backdrop or track; add a library-only entry)', noAmb);

  /* shelf-bar strips (Phase 3): images/backdrops/strips/<id>.webp, cut by tools/roster/make_strips.py.
     champions.html falls back to the full backdrop without one, so this only warns. */
  const stripDir = path.join(ROOT, 'images', 'backdrops', 'strips');
  let man = {};
  try { man = JSON.parse(fs.readFileSync(path.join(stripDir, 'strips.json'), 'utf8')) || {}; } catch (e) { man = {}; }
  const md5 = (p) => require('crypto').createHash('md5').update(fs.readFileSync(p)).digest('hex');
  const stripIssues = [];
  (AMB.universes || []).filter((u) => u.backdrop && used.has(u.id)).forEach((u) => {
    const src = path.join(ROOT, u.backdrop);
    if (!fs.existsSync(path.join(stripDir, u.id + '.webp'))) { stripIssues.push(u.id + ': no strip'); return; }
    const m = man[u.id];
    if (!m || m.src !== u.backdrop || m.focus !== (u.focus || '50% 50%') || !fs.existsSync(src) || m.md5 !== md5(src)) {
      stripIssues.push(u.id + ': strip is older than its backdrop or focus');
    }
  });
  check('WARN', 'Shelf strips missing or stale (rerun tools/roster/make_strips.py; the page falls back to the full backdrop)', stripIssues);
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
    for (const id of Object.keys(ctx.SUMMONS || {})) {
      const s = ctx.SUMMONS[id]; if (lookup(s.href) !== 'ok') { stale.push('data/summons.js: ' + s.href + ' does not exist'); continue; }
      const t = fs.readFileSync(path.join(ROOT, s.href), 'utf8');
      if (one(/champions\/([^"]+)\.html" class="summoner-card"/, t) !== slug) continue;
      t.split('class="ability-name">').slice(1).forEach((x) => push({ name: unesc(x.split('<')[0]), effects: all(/<li>([\s\S]*?)<\/li>/g, x.split('</ul>')[0]).map((m) => unesc(m[1].replace(/<\/?(?:b|strong)>/g, '**').replace(/<[^>]*>/g, '')).trim()) }, 'Summon · ' + s.name));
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
    ['css/site.css', 'css/link-page.css'].filter((f) => !html.includes('<link rel="stylesheet" href="../' + f + '">')).forEach((f) => frame.push(href + ': ' + f + ' is not loaded'));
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
      first(href + ' ' + sec, have, M[sec].flatMap((r) => [who(r.slug) + ' | ' + pic(r.slug), ...r.fx.flatMap((f) => [f.a.chip + ' / ' + f.a.name, ...[...f.at].sort((x, y) => x - y).map((i) => f.a.lines[i])])]), effects);
    }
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
      const barWant = (ctx.SITE_NAV || []).map((n) => n.href + '|' + n.label + '|' + (n.id === 'champions' ? 'current' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
      const navs = all(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g, html).map((m) => all(/<a ([^>]*)>([^<]*)<\/a>/g, m[1])
        .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + (/aria-current=/.test(a[1]) ? 'current' : '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
      if (navs.length !== 2 || navs.some((n) => n !== barWant)) rosterFrame.push(PAGE + ': its site bar differs from data/site-nav.js (run tools/site/sync_site_bar.py --apply)');
    }
    if (lookup('css/site-bar.css') !== 'ok') rosterFrame.push('css/site-bar.css does not exist');
    if (!/^@import url\("site-bar\.css"\);/m.test(fs.readFileSync(path.join(ROOT, 'css/site.css'), 'utf8'))) rosterFrame.push('css/site.css does not import site-bar.css: the link pages and links.html would lose the bar\'s styles');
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
      const fields = all(/<a\s+href="([^"]+)"\s+class="battlefield-card"/g, page('battlefields.html')).map((m) => m[1]);
      const COUNT = {
        champions: finished.length + ' of ' + ROSTER.length + ' finished', links: n(names.length, 'link', 'links'),
        items: n(Object.keys(ctx.ITEMS || {}).length, 'item', 'items'), summons: n(Object.keys(ctx.SUMMONS || {}).length, 'summon', 'summons'),
        enemies: n(all(/<a\s[^>]*class="enemy-card"/g, page('enemies.html')).length, 'enemy', 'enemies'),
        battlefields: fields.filter(file).length + ' of ' + fields.length + ' with pages',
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
  check('ERROR', 'champions.html with the wrong frame: stylesheets, scripts, skip link or site bar', rosterFrame);
  check('ERROR', 'links.html differs from the data: categories, order, counts, portraits or Leaders' + FIX, index);
  check('ERROR', 'index.html (the home page) with the wrong frame: body tag, stylesheets, scripts or site bar (run tools/site/sync_home.py --apply)', homeFrame);
  check('ERROR', 'index.html (the home page) differs from the data: menu, counts, featured Champion, Archive pages or credits (run tools/site/sync_home.py --apply)', home);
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
