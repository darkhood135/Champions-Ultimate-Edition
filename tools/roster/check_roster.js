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

/* 7. link pages (links/*.html): Members, their order and card details against the data; the roster link;
      category, universe, stylesheets and scripts; the site bar;
      effect cards in roster order; no page without a link or link without a page. sync_link_pages.py fixes
      everything here but the last two. */
{
  const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&rsquo;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const noPage = [], noLink = [], broken = [], members = [], details = [], rosterLink = [], effects = [], frame = [], bars = [];
  // the site bar's sections, in order, as links from links/*.html
  load('data/site-nav.js', true);
  const navWant = (ctx.SITE_NAV || []).map((n) => '../' + n.href + '|' + n.label + '|' + (n.id === 'links' ? 'current' : '') + '|' + (/^lore/.test(n.href) ? 'no-swap' : '')).join('\n');
  const hasBackdrop = new Set((AMB.universes || []).filter((u) => u.backdrop).map((u) => u.id));
  const pageOf = new Map();
  for (const name of Object.keys(LINKS)) {
    const href = LINKS[name].href, lk = lookup(href);
    if (pageOf.has(href)) noPage.push(name + ': shares ' + href + ' with ' + pageOf.get(href));
    pageOf.set(href, name);
    if (lk !== 'ok') noPage.push(name + ': ' + href + (lk === 'case' ? ' → on disk: ' + actualCase(href) : ''));
  }
  (entries(path.join(ROOT, 'links')) || []).filter((f) => f.endsWith('.html') && !pageOf.has('links/' + f)).forEach((f) => noLink.push('links/' + f));
  const pos = new Map(ROSTER.map((r, i) => [r.slug, i]));
  for (const [href, name] of pageOf) {
    if (lookup(href) === 'missing') continue;
    const html = fs.readFileSync(path.join(ROOT, actualCase(href)), 'utf8');
    if ((html.match(/<\/html>/g) || []).length !== 1 || !/<\/html>\s*$/.test(html)) { broken.push(href + ': does not end with one </html>'); continue; }
    const sections = html.split('<section>').slice(1).map((x) => x.split('</section>')[0]);
    const mem = sections.find((x) => /class="section-title">Members</.test(x));
    if (!mem) { broken.push(href + ': no Members section'); continue; }
    const cards = mem.split('class="champion-card"').slice(1).map((x, i) => {
      const before = mem.split('class="champion-card"')[i], get = (re, s) => { const m = re.exec(s); return m ? unesc(m[1]) : ''; };
      return { slug: get(/champions\/([^"\/]+)\.html"\s*$/, before), img: get(/<img src="\.\.\/([^"]*)"/, x), alt: get(/ alt="([^"]*)"/, x),
        role: get(/data-role="([^"]*)"/, x), roleText: get(/data-role="[^"]*">([^<]*)</, x), name: get(/class="champion-name">([^<]*)</, x) };
    });
    const want = ROSTER.filter((r) => CH[r.slug] && (CH[r.slug].links || []).includes(name)).map((r) => r.slug);
    const have = cards.map((c) => c.slug);
    if (have.join() !== want.join()) {
      const missing = want.filter((s) => !have.includes(s)), extra = have.filter((s) => !want.includes(s));
      members.push(href + ': ' + ([missing.length ? 'missing ' + missing.join(', ') : '', extra.length ? 'should not be there: ' + extra.join(', ') : ''].filter(Boolean).join('; ') || 'not in roster order'));
    }
    if (!want.length !== /class="empty"/.test(mem)) members.push(href + (want.length ? ': has members and an empty box' : ': no members, but no empty box'));
    for (const c of cards) {
      const r = bySlug[c.slug]; if (!r) continue;
      const off = [c.name !== r.name && 'name', (c.role !== r.role || c.roleText !== r.role) && 'role', c.img !== (r.portrait || '') && 'portrait', c.img && c.alt !== r.name && 'alt text'].filter(Boolean);
      if (off.length) details.push(href + ': ' + c.slug + ' (' + off.join(', ') + ')');
    }
    // the page's frame: category, universe (backdrop and music), stylesheets, the shell last, the site bar twice (wide, phone)
    const homes = [...new Set(want.map((s) => CH[s].universe))];
    const uni = LINKS[name].universe || (homes.length === 1 && hasBackdrop.has(homes[0]) ? homes[0] : 'multiversal');
    const body = (/<body[^>]*>/.exec(html) || [''])[0], bodyWant = '<body data-page="link" data-cat="' + LINKS[name].category + '" data-universe="' + uni + '">';
    if (body !== bodyWant) frame.push(href + ': ' + (body || 'no body tag') + ' · should be ' + bodyWant);
    if (LINKS[name].universe && !hasBackdrop.has(LINKS[name].universe)) frame.push('data/links.js: ' + name + ' has universe "' + LINKS[name].universe + '", which has no backdrop in ambience.js');
    ['css/site.css', 'css/link-page.css'].filter((f) => !html.includes('<link rel="stylesheet" href="../' + f + '">')).forEach((f) => frame.push(href + ': ' + f + ' is not loaded'));
    if (!/<script src="\.\.\/js\/site-page\.js"><\/script>\s*<script src="\.\.\/lore\/archive-shell\.js"><\/script>\s*<\/body>/.test(html)) frame.push(href + ': js/site-page.js and then lore/archive-shell.js should be the last things in the body');
    const navs = [...html.matchAll(/<nav[^>]*aria-label="Site">([\s\S]*?)<\/nav>/g)].map((m) => [...m[1].matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)]
      .map((a) => (/href="([^"]*)"/.exec(a[1]) || [])[1] + '|' + unesc(a[2]) + '|' + (/aria-current=/.test(a[1]) ? 'current' : '') + '|' + (/data-no-swap/.test(a[1]) ? 'no-swap' : '')).join('\n'));
    if (navs.length !== 2 || navs.some((n) => n !== navWant)) bars.push(href);
    const rl = [...html.matchAll(/<a href="([^"]*)" class="roster-link">/g)].map((m) => m[1]);
    const goal = want.length ? '../champions.html?link=' + encodeURIComponent(name) : '';
    if (rl.join() !== goal) rosterLink.push(href + ': ' + (rl.length ? rl.join(', ') : 'no link') + (goal ? ' · should be ' + goal : ' · should have none'));
    for (const x of sections) {
      const eff = [...x.matchAll(/<a href="\.\.\/champions\/([^"]+)\.html" class="effect-card/g)].map((m) => m[1]);
      const title = (/class="section-title">([^<]*)/.exec(x) || [])[1];
      const strange = eff.filter((s) => !pos.has(s));
      if (strange.length) effects.push(href + ' ' + title + ': not in roster.js: ' + strange.join(', '));
      else if (eff.some((s, i) => i && pos.get(eff[i - 1]) > pos.get(s))) effects.push(href + ' ' + title + ': ' + eff.join(', '));
    }
  }
  check('ERROR', 'Links in data/links.js with no page of their own', noPage);
  check('ERROR', 'Link pages with no link in data/links.js', noLink);
  check('ERROR', 'Link pages cut short or without a Members section', broken);
  check('ERROR', 'Link pages whose Members differ from the data (run tools/roster/sync_link_pages.py --apply)', members);
  check('ERROR', 'Member cards on link pages whose name, role or portrait is out of date (run sync_link_pages.py --apply)', details);
  check('ERROR', 'Link pages whose roster link is missing or wrong (run sync_link_pages.py --apply)', rosterLink);
  check('ERROR', 'Link pages with the wrong category, universe, stylesheets or scripts (run sync_link_pages.py --apply)', frame);
  check('ERROR', 'Link pages whose site bar differs from data/site-nav.js (run tools/site/sync_site_bar.py --apply)', bars);
  check('ERROR', 'Effect cards on link pages out of roster order (run sync_link_pages.py --apply)', effects);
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
