/* =====================================================================
   CHAMPION SHEET RENDERER — draws champions/<slug>.html from
   data/champions/<slug>.js. The sheet file is a stub: <body
   data-champion="<slug>"> plus the script tags below, in this order:

     ../data/image-credits.js      art credits (window.IMAGE_CREDITS)
     ../lore/data/ambience.js      backdrops + theme tracks (ARCHIVE_AMBIENCE)
     ../lore/data/archive-index.js Archive pages, for the story button (ARCHIVE_INDEX)
     ../data/roster.js             every Champion, roster order (ROSTER)
     ../data/links.js  ../data/tags.js  ../data/statuses.js  ../data/domains.js
     ../data/terms.js              Catechism rule terms (RULE_TERMS)
     ../data/summons.js  ../data/items.js
     ../data/meta.js               tier, Best Partners, Best Teams per version (META)
     ../data/champions/<slug>.js   this Champion (CHAMPIONS[slug])
     ../js/champion-sheet.js       this file
     ../lore/archive-shell.js      the Archive's shell: loads its music player (the Theme box plays there)
     ../js/synergies.js (defer)    the Synergies menu

   Text fields accept **bold** and *italic*; everything else is escaped.
   Ability text (kit, Leader, synergy abilities, costume effects): a quoted
   name that matches data/statuses.js gets a tier-coloured dotted underline
   and a tooltip; one that matches data/links.js links to that link page.
   Quoted item, summon and domain names link to their page (domains to the
   Catechism) and quoted form names switch the form. Champion names, quoted or
   not, link to their sheet (kit, Leader and costumes only; synergies already
   link the partner). Every one of these has a tooltip.
   Tooltips (statuses, links, tags) open on hover, keyboard focus and tap.
   Catechism rule terms (data/terms.js, e.g. Off-Field) link to their section, quoted or not.
   Deep links: #form-<id> opens that form; #wardrobe opens the Wardrobe.
   Theme: the box hands off to the Archive's music player, so a theme keeps
   playing between the sheet and the Archive. A form's `theme` is a track id in
   lore/data/ambience.js; until that track exists the box shows "Not added yet"
   and the base theme keeps playing.
   Top bar: breadcrumb, and previous / next Champion (built sheets, roster order).
   ===================================================================== */
(function () {
  'use strict';

  var slug = document.body.getAttribute('data-champion');
  var C = (window.CHAMPIONS || {})[slug];
  var UP = '../';                                   // sheets live one folder down
  if (!C) {
    document.body.insertAdjacentHTML('afterbegin', '<p class="cs-missing">No data for “' + slug + '”. Check that data/champions/' + slug + '.js is linked.</p>');
    return;
  }

  /* ---------- lookups ---------- */
  var ROSTER = window.ROSTER || [];
  var LINKS = window.LINKS || {}, TAGS = window.TAGS || {}, STATUSES = window.STATUSES || {}, DOMAINS = window.DOMAINS || {};
  var RULES = window.RULE_TERMS || {};
  var SUMMONS = window.SUMMONS || {}, ITEMS = window.ITEMS || {};
  var CREDITS = window.IMAGE_CREDITS || {};
  var AMB = window.ARCHIVE_AMBIENCE || { tracks: [], universes: [] };
  var AIX = window.ARCHIVE_INDEX || { pages: [] };
  var META = window.META || null;
  var bySlug = {};
  ROSTER.forEach(function (r) { bySlug[r.slug] = r; });

  var LINK_COLORS = { morality: '#e0524f', team: '#4a9cf0', universe: '#a66ef7', species: '#47bf77',
                      physiology: '#e2608c', mindset: '#efb73f', powertier: '#22b4cf', force: '#7477f3' };
  var LINK_CAT_NAMES = { powertier: 'Power Tier' };
  var TAG_COLORS = { Movement: '#2dd4bf', Mitigation: '#60a5fa', Affliction: '#f87171',
                     Empowerment: '#fbbf24', Offense: '#fb923c', Utility: '#a78bfa' };
  var TIER_COLORS = { common: '#b8bdc8', uncommon: '#5fd189', rare: '#5fb0ff', epic: '#b378f0',   // the Catechism's tier labels
                      legendary: '#ffb070', mythic: '#ffd680' };
  var TERM_COLORS = { item: '#f5c46b', summon: '#7dd3c0', domain: '#c4b5fd', champion: '#e5e7eb', rule: '#cbd5e1' };
  // roster names that kits only use inside ability and item names (Chaos Emerald, Hidden Blade)
  var CHAMP_STOP = { 'Chaos': 1, 'Blade': 1 };
  var RARITY_COLORS = { common: '#9ca3af', uncommon: '#4ade80', rare: '#60a5fa', epic: '#c084fc',
                        legendary: '#fbbf24', mythic: '#f43f5e' };
  var TIERS = [['Z', 'Dominant', '#f43f5e'], ['S', 'Very Strong', '#fb923c'], ['A', 'Strong', '#fbbf24'],
               ['B', 'Solid', '#4ade80'], ['C', 'Niche', '#60a5fa'], ['D', 'Underwhelming', '#a78bfa'], ['F', 'Bad', '#6b7280']];
  var STAT_ROWS = [['maxHp', 'MAX HP'], ['atk', 'ATK'], ['mag', 'MAG'], ['heal', 'HEAL'], ['def', 'DEF'], ['res', 'RES'],
                   ['acc', 'ACC'], ['crit', 'CRIT'], ['critRate', 'CRIT RATE'], ['spd', 'SPD'], ['eva', 'EVA'], ['size', 'SIZE']];
  var VITAL_ROWS = [['maxEn', 'MAX EN'], ['maxSta', 'MAX STA'], ['regen', 'REGEN']];
  var PERCENT = { acc: 1, crit: 1, critRate: 1, eva: 1, regen: 1 };
  var META_FIELDS = [['type', 'Type'], ['target', 'Target'], ['energy', 'Energy'], ['cooldown', 'Cooldown'], ['range', 'Range'], ['cost', 'Cost']];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function md(s) {                                  // **bold**, *italic*
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>');
  }
  function unesc(s) { return String(s).replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); }
  function linkCat(L) { return LINK_CAT_NAMES[L.category] || (L.category ? L.category.charAt(0).toUpperCase() + L.category.slice(1) : ''); }
  // ability text: md() plus in-text statuses and links. The quote marks stay, so the text itself is unchanged.
  // ability text: md() plus in-text terms. The quote marks stay, so the text itself is unchanged.
  // ctx: 'kit' (kit, Leader, costumes) | 'synergy' (no Champion links, forms are tooltip-only)
  //      | 'entity' (inside a summon/item row, which is already a link: statuses only)
  var ITEM_BY_NAME = {}, SUMMON_BY_NAME = {}, ROSTER_BY_NAME = {}, champRe = null;
  function buildLookups() {
    Object.keys(ITEMS).forEach(function (k) { ITEM_BY_NAME[ITEMS[k].name] = k; });
    Object.keys(SUMMONS).forEach(function (k) { SUMMON_BY_NAME[SUMMONS[k].name] = k; });
    ROSTER.forEach(function (r) { if (!ROSTER_BY_NAME[r.name]) ROSTER_BY_NAME[r.name] = r; });
    var names = Object.keys(ROSTER_BY_NAME).filter(function (n) { return !CHAMP_STOP[n] && ROSTER_BY_NAME[n].slug !== slug; })
      .sort(function (a, b) { return b.length - a.length; })
      .map(function (n) { return esc(n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    champRe = names.length ? new RegExp('(^|[^A-Za-z0-9\'&;-])(' + names.join('|') + ')(?![A-Za-z0-9-])', 'g') : null;
  }
  function formIndex(n) { for (var i = 1; i < forms.length; i++) if (forms[i].name === n) return i; return -1; }
  function champTerm(r, inner) {
    var at = ' data-term="champion" data-name="' + esc(r.name) + '"';
    return r.finished ? '<a class="cs-term cs-term--champ" href="' + src('champions/' + r.slug + '.html') + '"' + at + '>' + inner + '</a>'
                      : '<span class="cs-term cs-term--champ is-unbuilt" tabindex="0"' + at + '>' + inner + '</span>';
  }
  function quoted(q, ctx) {
    var n = unesc(q), k;
    if (STATUSES[n]) return '<span class="cs-term cs-term--status" tabindex="0" data-term="status" data-name="' + esc(n) + '" style="--tc:' + (TIER_COLORS[STATUSES[n].tier] || '#9aa0ab') + '">' + q + '</span>';
    if (ctx === 'entity') return null;
    if (LINKS[n]) { var L = LINKS[n];
      return '<a class="cs-term cs-term--link" href="' + src(L.href || ('links/' + slugify(n) + '.html')) + '" data-term="link" data-name="' + esc(n) + '" style="--c:' + (LINK_COLORS[L.category] || '#9aa0ab') + '">' + q + '</a>'; }
    if ((k = ITEM_BY_NAME[n])) return '<a class="cs-term cs-term--ent" href="' + src(ITEMS[k].href || ('items/' + k + '.html')) + '" data-term="item" data-name="' + esc(k) + '" style="--c:' + TERM_COLORS.item + '">' + q + '</a>';
    if ((k = SUMMON_BY_NAME[n])) return '<a class="cs-term cs-term--ent" href="' + src(SUMMONS[k].href || ('summons/' + k + '.html')) + '" data-term="summon" data-name="' + esc(k) + '" style="--c:' + TERM_COLORS.summon + '">' + q + '</a>';
    if (DOMAINS[n]) return '<a class="cs-term cs-term--ent" href="' + src('catechism.html#domain') + '" data-term="domain" data-name="' + esc(n) + '" style="--c:' + TERM_COLORS.domain + '">' + q + '</a>';
    if ((k = formIndex(n)) > 0) return '<span class="cs-term cs-term--form" tabindex="0" role="button" data-term="form" data-name="' + esc(n) + '" data-form-go="' + k + '"' +
      (ctx === 'synergy' ? ' data-no-switch' : '') + ' style="--c:' + formAccent(forms[k]) + '">' + q + '</span>';
    if (ctx === 'kit' && ROSTER_BY_NAME[n] && ROSTER_BY_NAME[n].slug !== slug) return champTerm(ROSTER_BY_NAME[n], q);
    return null;
  }
  // Catechism rule terms (data/terms.js): every mention, quoted or not, links to its Catechism section
  var ruleRe = null, RULE_BY_PHRASE = {};
  (function () {
    var ph = [];
    Object.keys(RULES).forEach(function (n) {
      (RULES[n].match || [n]).forEach(function (p) { RULE_BY_PHRASE[p.toLowerCase()] = n; ph.push(esc(p).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); });
    });
    ph.sort(function (a, b) { return b.length - a.length; });
    if (ph.length) ruleRe = new RegExp('(^|[^A-Za-z0-9-])(' + ph.join('|') + ')(?![A-Za-z0-9-])', 'gi');
  })();
  function ruleTerms(html) {
    if (!ruleRe) return html;
    var depth = 0;
    return html.split(/(<[^>]+>)/).map(function (part) {
      if (part.charAt(0) === '<') {
        if (/^<(a|span)\b[^>]*cs-term/.test(part)) depth++;
        else if (depth && /^<\/(a|span)>/.test(part)) depth--;
        return part;
      }
      if (depth) return part;
      return part.replace(ruleRe, function (all, pre, phrase) {
        var n = RULE_BY_PHRASE[unesc(phrase).toLowerCase()], R = RULES[n];
        return pre + '<a class="cs-term cs-term--ent cs-term--rule" href="' + src('catechism.html#' + R.id) + '" data-term="rule" data-name="' + esc(n) + '" style="--c:' + TERM_COLORS.rule + '">' + phrase + '</a>';
      });
    }).join('');
  }
  function abText(s, ctx) {
    ctx = ctx || 'kit';
    if (!champRe && ctx === 'kit') buildLookups();
    if (!Object.keys(ITEM_BY_NAME).length) buildLookups();
    var html = md(s).replace(/&quot;((?:(?!&quot;)[^<>]){1,80}?)&quot;/g, function (all, q) {
      var t = quoted(q, ctx); return t ? '&quot;' + t + '&quot;' : all;
    });
    if (ctx !== 'entity') html = ruleTerms(html);
    if (ctx !== 'kit' || !champRe) return html;
    // unquoted Champion names: only in text outside tags, terms and quotes
    var depth = 0, inQ = false;
    return html.split(/(<[^>]+>)/).map(function (part) {
      if (part.charAt(0) === '<') {
        if (/^<(a|span)\b[^>]*cs-term/.test(part)) depth++;
        else if (depth && /^<\/(a|span)>/.test(part)) depth--;
        return part;
      }
      return part.split('&quot;').map(function (seg, i) {
        if (i) inQ = !inQ;
        if (inQ || depth) return seg;
        return seg.replace(champRe, function (all, pre, name, off, str) {
          if (/^ [A-Z][a-z]/.test(str.slice(off + all.length))) return all;   // start of a longer name ("Chaos Emerald")
          return pre + champTerm(ROSTER_BY_NAME[unesc(name)], name);
        });
      }).join('&quot;');
    }).join('');
  }
  function src(p) { return p ? (/^(https?:)?\/\//.test(p) ? p : UP + p) : ''; }
  function slugify(s) { return String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function initials(n) { return String(n).replace(/\(.*?\)/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? MONTHS[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : (iso || '');
  }
  function fmtStat(k, v) {
    if (v == null || v === '') return '—';
    if (typeof v !== 'number') return esc(String(v).replace(/x/g, '×'));
    return v.toLocaleString('en-US') + (PERCENT[k] ? '%' : '');
  }
  function h(tag, cls, html) { return '<' + tag + (cls ? ' class="' + cls + '"' : '') + '>' + (html || '') + '</' + tag + '>'; }

  /* art credit: the shared formatter in data/image-credits.js, so it reads as in the Archive */
  function creditHTML(path) {
    if (window.IMAGE_CREDIT) return window.IMAGE_CREDIT.html(path, { none: 'cs-uncredited' });
    var c = CREDITS[path];
    if (!c) return '<span class="cs-uncredited">Artist uncredited</span>';
    if (c.artist) return 'Art by ' + (c.url ? '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.artist) + '</a>' : esc(c.artist));
    var s = c.url ? '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.source) + '</a>' : esc(c.source);
    return '<span' + (c.owner ? ' title="' + esc(c.owner) + '"' : '') + '>Official art: ' + s + '</span>';
  }

  /* ---------- derived data ---------- */
  var forms = C.forms && C.forms.length ? C.forms : [{ id: 'base', name: C.name, kind: 'base', kit: C.kit }];
  var base = forms[0];
  var colors = C.colors || {};
  function formColor(f, key) { return (f.colors && f.colors[key]) || colors[key] || colors.accent || '#9aa0ab'; }
  function formAccent(f) { return (f.colors && f.colors.accent) || colors.accent || '#9aa0ab'; }
  function formStat(f, k) {
    var all = Object.assign({}, C.stats, C.vitals), b = all[k];
    if (!f.statChanges || f.statChanges[k] == null || typeof b !== 'number') return b;
    return Math.round((b + f.statChanges[k]) * 100) / 100;
  }
  var track = (AMB.tracks || []).filter(function (t) { return t.id === C.theme; })[0] || null;
  var universe = (AMB.universes || []).filter(function (u) { return u.id === C.universe; })[0] || null;
  // the Champion's own backdrop (ARCHIVE_AMBIENCE.champions) replaces the universe's
  var ownBd = (AMB.champions || {})[slug] || null;
  var backdrop = ownBd && ownBd.backdrop ? { backdrop: ownBd.backdrop, focus: ownBd.focus } : universe;
  var archivePage = (AIX.pages || []).filter(function (p) { return p.type === 'character' && p.path === 'lore/wiki/' + slug + '.html'; })[0] || null;
  var archiveBuilt = archivePage && archivePage.status === 'built';
  var metaNow = META && META.current && META.versions && META.versions[META.current] || null;

  /* ---------- ability cards ---------- */
  // Which base abilities must be equipped is a Catechism rule, so the note names the base ability only.
  function defaultTransformNote(fam, reserve, name) { return 'Transforms **' + name + '**'; }
  function metaLine(ab) {
    var parts = META_FIELDS.filter(function (m) { return ab[m[0]] != null && ab[m[0]] !== ''; })
      .map(function (m) { return m[1] + ': ' + esc(ab[m[0]]); });
    return parts.length ? h('div', 'cs-ab-meta', parts.join(' · ')) : '';
  }
  function abilityCard(ab, o) {
    // o: { slot, color, reserve, full, fam, form }
    var note = '';
    if (ab.transforms || ab.note) note = ab.note || defaultTransformNote(o.fam, o.reserve, ab.transforms, o.form);
    return '<article class="cs-ab' + (o.reserve ? ' is-reserve' : '') + (o.full ? ' is-full' : '') + '" style="--acc:' + o.color + '"' +
      (ab.transforms ? ' data-transforms="' + esc(ab.transforms) + '"' : '') + '>' +
      '<header class="cs-ab-head"><h4 class="cs-ab-name">' + esc(ab.name) + '</h4><span class="cs-ab-slot">' + esc(o.slot) + '</span></header>' +
      (note ? h('div', 'cs-ab-note', abText(note)) : '') +
      metaLine(ab) +
      '<ul class="cs-ab-effects">' + (ab.effects || []).map(function (e) { return '<li>' + abText(e) + '</li>'; }).join('') + '</ul>' +
      '</article>';
  }
  function divider(t) { return '<div class="cs-divider"><span>' + esc(t) + '</span></div>'; }

  function kitHTML(f) {
    var k = f.kit, lo = f.loadout || base.loadout || {}, out = '';
    var sp = k.specials || [], pa = k.passives || [], ul = k.ultimatums || [];
    var spOn = lo.specials || sp.slice(0, 4).map(function (_, i) { return i; });
    var paOn = lo.passives || pa.slice(0, 2).map(function (_, i) { return i; });
    var ulOn = lo.ultimatum != null ? [lo.ultimatum] : (ul.length ? [0] : []);
    function group(list, on, fam, label, colorKeys) {
      var html = '', n = 0;
      on.forEach(function (i) {
        n++;
        html += abilityCard(list[i], { slot: label + (list.length > 1 || fam !== 'ultimatums' ? ' ' + n : ''), fam: fam, form: f,
          color: formColor(f, colorKeys.active(n)) });
      });
      list.forEach(function (ab, i) {
        if (on.indexOf(i) >= 0) return;
        html += abilityCard(ab, { slot: label + ' — Reserve', fam: fam, form: f, reserve: true, color: formColor(f, colorKeys.reserve) });
      });
      return html;
    }
    if (k.basic) {
      out += divider('Basic Ability') + '<div class="cs-cards">' +
        abilityCard(k.basic, { slot: 'Basic', fam: 'basic', form: f, full: true, color: formColor(f, 'basic') }) + '</div>';
    }
    if (sp.length) {
      out += divider('Special Abilities (' + spOn.length + ' of ' + sp.length + ' active)') + '<div class="cs-cards">' +
        group(sp, spOn, 'specials', 'Special', { active: function (n) { return 'special' + n; }, reserve: 'reserveSpecial' }) + '</div>';
    }
    if (k.corePassive || pa.length) {
      out += divider('Passive Abilities (' + (k.corePassive ? 'Core + ' : '') + paOn.length + ' of ' + pa.length + ' active)') + '<div class="cs-cards">' +
        (k.corePassive ? abilityCard(k.corePassive, { slot: 'Core Passive', fam: 'corePassive', form: f, full: true, color: formColor(f, 'corePassive') }) : '') +
        group(pa, paOn, 'passives', 'Passive', { active: function () { return 'passive'; }, reserve: 'reservePassive' }) + '</div>';
    }
    if (ul.length) {
      out += divider(ul.length > 1 ? 'ULTIMATUM (' + ulOn.length + ' of ' + ul.length + ' active)' : 'ULTIMATUM') + '<div class="cs-cards">' +
        group(ul, ulOn, 'ultimatums', 'ULTIMATUM', { active: function () { return 'ultimatum'; }, reserve: 'reserveUltimatum' }) + '</div>';
    }
    return out;
  }

  /* ---------- left column pieces ---------- */
  function statsPanel(title, rows, f) {
    return '<section class="cs-panel cs-stats" data-stats="' + title + '">' + h('h3', 'cs-panel-title', title) +
      '<dl class="cs-stat-grid">' + rows.map(function (r) {
        return '<div class="cs-stat"><dt>' + r[1] + '</dt><dd data-stat="' + r[0] + '"></dd></div>';
      }).join('') + '</dl></section>';
  }
  function fillStats(f) {
    var all = Object.assign({}, C.stats, C.vitals);
    Array.prototype.forEach.call(document.querySelectorAll('.cs-stat dd[data-stat]'), function (dd) {
      var k = dd.getAttribute('data-stat'), b = all[k], v = formStat(f, k);
      var changed = f !== base && f.statChanges && f.statChanges[k] != null;
      dd.className = changed ? (v > b ? 'is-up' : v < b ? 'is-down' : '') : '';
      dd.innerHTML = changed ? '<s class="cs-was">' + fmtStat(k, b) + '</s>' + fmtStat(k, v) : fmtStat(k, b);
      dd.title = changed ? (f.short || f.name) + ': ' + (f.statChanges[k] > 0 ? '+' : '') + fmtStat(k, f.statChanges[k]) : '';
    });
  }
  function linksPanel() {
    if (!C.links || !C.links.length) return '';
    return '<section class="cs-panel">' + h('h3', 'cs-panel-title', 'Links') + '<div class="cs-pills">' +
      C.links.map(function (n) {
        var L = LINKS[n] || {}, c = LINK_COLORS[L.category] || '#9aa0ab';
        var href = L.href || ('links/' + slugify(n) + '.html');
        return '<a class="cs-pill" style="--c:' + c + '" href="' + src(href) + '" data-term="link" data-name="' + esc(n) + '">' + esc(n) + '</a>';
      }).join('') + '</div></section>';
  }
  function tagsPanel() {
    if (!C.tags || !C.tags.length) return '';
    var groups = {};
    C.tags.forEach(function (t) { var c = (TAGS[t] || {}).category || 'Other'; (groups[c] = groups[c] || []).push(t); });
    var order = Object.keys(TAG_COLORS).concat(['Other']);
    return '<section class="cs-panel">' + h('h3', 'cs-panel-title', 'Tags') + order.filter(function (c) { return groups[c]; }).map(function (c) {
      var col = TAG_COLORS[c] || '#9aa0ab';
      return '<div class="cs-tag-group" style="--c:' + col + '">' + h('div', 'cs-tag-cat', c) + '<div class="cs-pills">' +
        groups[c].map(function (t) {
          return '<span class="cs-pill" tabindex="0" data-term="tag" data-name="' + esc(t) + '">' + esc(t) + '</span>';
        }).join('') + '</div></div>';
    }).join('') + '</section>';
  }
  function entityPanel(title, ids, table, folder, round) {
    if (!ids || !ids.length) return '';
    return '<section class="cs-panel">' + h('h3', 'cs-panel-title', title) + ids.map(function (id) {
      var e = table[id] || { name: id };
      var href = e.href || (folder + '/' + id + '.html');
      var icon = e.img ? '<img src="' + src(e.img) + '" alt="" loading="lazy">' : esc(initials(e.name));
      return '<a class="cs-ent' + (round ? ' is-round' : '') + '" href="' + src(href) + '">' +
        '<span class="cs-ent-icon">' + icon + '</span>' +
        '<span class="cs-ent-text"><span class="cs-ent-name">' + esc(e.name) + '</span>' +
        (e.desc ? '<span class="cs-ent-desc">' + abText(e.desc, 'entity') + '</span>' : '') + '</span>' +
        '<span class="cs-ent-go" aria-hidden="true">→</span></a>';
    }).join('') + '</section>';
  }
  // Best Partners / Best Teams from data/meta.js (current version). Empty → the one-line placeholder.
  function champFace(id) {
    var r = bySlug[id] || { name: id }, img = r.portrait ? '<img src="' + esc(src(r.portrait)) + '" alt="" loading="lazy">' : '<span>' + esc(initials(r.name)) + '</span>';
    return r.finished ? '<a class="cs-mface" href="' + esc(src('champions/' + r.slug + '.html')) + '" data-term="champion" data-name="' + esc(r.name) + '">' + img + '</a>'
                      : '<span class="cs-mface is-unbuilt" tabindex="0" data-term="champion" data-name="' + esc(r.name) + '">' + img + '</span>';
  }
  function metaPanel(title, kind) {
    var list = metaNow && metaNow[kind] && metaNow[kind][slug];
    var body;
    if (!list || !list.length) body = '<p class="cs-meta-empty"><span class="cs-meta-q" aria-hidden="true">?</span>Picked once the meta settles.</p>';
    else if (kind === 'partners') body = '<ul class="cs-meta-list">' + list.map(function (p) {
      var r = bySlug[p.partner] || { name: p.partner };
      return '<li class="cs-meta-partner">' + champFace(p.partner) + '<span class="cs-meta-text"><b>' + esc(r.name) + '</b>' +
        (p.note ? '<span>' + md(p.note) + '</span>' : '') + '</span></li>';
    }).join('') + '</ul>';
    else body = '<ul class="cs-meta-list">' + list.map(function (t) {
      return '<li class="cs-meta-team">' + ((t.name || t.mode) ? '<div class="cs-meta-team-head"><b>' + esc(t.name || '') + '</b>' + (t.mode ? '<span>' + esc(t.mode) + '</span>' : '') + '</div>' : '') +
        '<div class="cs-meta-faces">' + (t.members || []).map(champFace).join('') + '</div>' + (t.note ? '<p>' + md(t.note) + '</p>' : '') + '</li>';
    }).join('') + '</ul>';
    return '<section class="cs-panel cs-panel--compact cs-meta" data-meta="' + kind + '">' + h('h3', 'cs-panel-title', title +
      (list && list.length && META.current ? ' <span class="cs-meta-ver">' + esc(META.current) + '</span>' : '')) + body + '</section>';
  }
  // The theme box is a remote for the Archive's music player (lore/archive-music.js, loaded by
  // lore/archive-shell.js): the track plays there, so it keeps playing into the Archive and back.
  // Filled in by renderTheme() once a form is picked.
  function themeBox() {
    if (!track) return '';
    return '<section class="cs-panel cs-theme" id="cs-theme">' +
      '<button class="cs-theme-btn" type="button" aria-label="Play theme">' +
        '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
        '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button>' +
      '<div class="cs-theme-meta"><div class="cs-eyebrow">Theme</div>' +
        '<div class="cs-theme-title"></div><div class="cs-theme-og"></div><div class="cs-theme-by"></div><div class="cs-theme-note"></div></div></section>';
  }

  /* ---------- identity card ---------- */
  function releaseBadge() {
    var r = C.release || {};
    if (!r.version) return '';
    var today = new Date().toISOString().slice(0, 10);
    var cls = 'cs-badge cs-release', txt;
    if (r.version === 'v1.0.0') txt = 'Launch · v1.0.0';
    else if (!r.date || r.date > today) { txt = 'Coming in ' + r.version; cls += ' is-upcoming'; }
    else txt = 'Added in ' + r.version;
    return '<span class="' + cls + '" title="' + esc(fmtDate(r.date)) + '">' + esc(txt) + '</span>';
  }
  function tierBox() {
    var t = metaNow && metaNow.tiers && metaNow.tiers[slug];
    var row = t && TIERS.filter(function (x) { return x[0] === t; })[0];
    var scale = TIERS.map(function (x) { return '<div><b style="color:' + x[2] + '">' + x[0] + '</b> ' + x[1] + '</div>'; }).join('');
    return '<div class="cs-tier' + (row ? ' is-filled' : '') + '"' + (row ? ' style="--tc:' + row[2] + '"' : '') + '>' +
      '<button type="button" class="cs-tier-box" data-tip aria-describedby="cs-tier-tip">' + (row ? row[0] : '?') + '</button>' +
      '<div class="cs-tier-label">Meta tier</div>' +
      '<div class="cs-tier-sub">' + (row ? esc(row[1] + ' ' + C.role) + (META.current ? '<br>' + esc(META.current) : '') : 'Once the meta settles') + '</div>' +
      '<div class="cs-tip" id="cs-tier-tip" role="tooltip"><div class="cs-tip-head"><b>Meta tier</b><span>vs. other ' + esc(C.role) + 's</span></div>' +
        scale + '<div class="cs-tip-foot">Ranked against the role, per current version</div></div>' +
      '</div>';
  }
  function identityCard() {
    var bio = C.bio || {};
    var pron = { his: 'his', her: 'her', their: 'their' }[C.pronoun] || 'their';
    var arch = archiveBuilt
      ? '<a class="cs-btn" href="' + src(archivePage.path) + '">Read ' + pron + ' story in The Archive <span aria-hidden="true">→</span></a>'
      : '<span class="cs-btn is-missing" title="This Archive page hasn’t been written yet">Read ' + pron + ' story in The Archive <span class="cs-soon">Not written yet</span></span>';
    return '<section class="cs-panel cs-identity">' + tierBox() +
      '<h1 class="name cs-name">' + esc(C.name) + '</h1>' +   // the base form shows the Champion's own name (Frieza, not "Final Form")
      (C.realName ? h('p', 'cs-real', esc(C.realName)) : '') +
      '<div class="cs-badges"><span class="cs-badge cs-role">' + esc(C.role) + '</span>' + releaseBadge() + '</div>' +
      (bio.tagline ? h('p', 'cs-tagline', md(bio.tagline)) : '') +
      (bio.paragraphs && bio.paragraphs.length ? '<div class="cs-bio-more" id="cs-bio-more" hidden>' + bio.paragraphs.map(function (p) { return h('p', '', md(p)); }).join('') + '</div>' : '') +
      (bio.quote ? h('blockquote', 'cs-quote', '“' + md(bio.quote) + '”') : '') +
      '<div class="cs-btn-row">' +
        (bio.paragraphs && bio.paragraphs.length ? '<button type="button" class="cs-btn" aria-expanded="false" aria-controls="cs-bio-more" data-bio-toggle>Read full biography ▾</button>' : '') +
        arch + '</div></section>';
  }

  /* ---------- synergies: cards in the old markup, read by js/synergies.js ---------- */
  function synergyBlocks() {
    var out = '';
    (C.synergies || []).forEach(function (s) {
      var r = typeof s.partner === 'string' ? bySlug[s.partner] : null;
      var p = r || (typeof s.partner === 'object' ? s.partner : { name: String(s.partner) });
      var name = p.name, img = s.partnerImg || p.img || p.portrait || '';
      var real = s.partnerReal || p.realName || '';
      var href = s.partnerHref !== undefined ? s.partnerHref : (r && r.finished ? r.slug + '.html' : null);
      var attrs = (href ? ' data-partner-href="' + esc(href) + '"' : '') + (real ? ' data-partner-real="' + esc(real) + '"' : '') +
        (s.dynamicStory ? ' data-dynamic-story="' + esc(s.dynamicStory) + '"' : '') + (s.bondStories ? ' data-bond-stories="' + esc(s.bondStories) + '"' : '');
      out += '<details class="synergy-block"' + attrs + '><summary class="synergy-summary">' +
        '<div class="synergy-icon">' + (img ? '<img src="' + src(img) + '" alt="' + esc(name) + '">' : '') + '</div>' +
        '<div class="synergy-summary-text"><div class="synergy-title-row"><span class="synergy-bond-name">' + esc(s.name) + '</span>' +
          (s.bondRank != null ? '<span class="bond-rank-badge">Bond Rank ' + s.bondRank + '</span>' : '') +
          '<span class="synergy-partner-tag">w/ ' + esc(name) + '</span></div>' +
          '<p class="synergy-desc">' + md(s.desc || '') + '</p></div></summary><div class="synergy-body">' +
        (s.abilities || []).map(function (a) {
          var type = a.grant === 'Unassigned' ? 'unassigned' : slugify(a.grant);
          return '<div class="syn-ability syn-ability--' + type + '"><div class="syn-ability-header">' +
            '<span class="syn-ability-name">' + esc(a.name) + '</span>' +
            (a.bondRank != null ? '<span class="bond-rank-badge">Bond Rank ' + a.bondRank + '</span>' : '') +
            '<span class="syn-type-badge">' + esc(a.grant === 'Unassigned' ? 'Type TBD' : a.grant) + '</span></div>' +
            (a.note ? '<div class="syn-override">' + abText(a.note, 'synergy') + '</div>' : '') +
            (a.costs && a.costs.length ? '<div class="syn-dual-cost">' + a.costs.map(function (c) {
              return '<span class="syn-cost-chip"><span class="who">' + esc(c.who) + '</span> · ' + esc(c.cost) + '</span>';
            }).join('') + '</div>' : '') +
            metaLine(a).replace('cs-ab-meta', 'syn-ability-meta') +
            '<ul>' + (a.effects || []).map(function (e) { return '<li>' + abText(e, 'synergy') + '</li>'; }).join('') + '</ul></div>';
        }).join('') + '</div></details>';
    });
    (C.plannedSynergies || []).forEach(function (s) {   // same partner rules as written synergies
      var r = typeof s.partner === 'string' ? bySlug[s.partner] : null;
      var p = r || (typeof s.partner === 'object' ? s.partner : { name: String(s.partner) });
      var img = s.partnerImg || p.img || p.portrait || '';
      var real = s.partnerReal !== undefined ? s.partnerReal : (p.realName || '');
      var href = s.partnerHref !== undefined ? s.partnerHref : (r && r.finished ? r.slug + '.html' : null);
      out += '<div class="synergy-planned" hidden data-partner="' + esc(p.name) + '" data-bond="' + esc(s.name) + '"' +
        ' data-img="' + esc(src(img)) + '"' + (href ? ' data-partner-href="' + esc(href) + '"' : '') +
        ' data-partner-real="' + esc(real) + '"></div>';
    });
    return out;
  }

  /* ---------- costumes + changelog ---------- */
  // Costumes: a slim row of thumbnails; each opens the Wardrobe menu (same shell as the Synergies menu)
  // on that costume. The Wardrobe previews it on its own portrait, with the form-swap crossfade.
  var COSTUMES = C.costumes || [];
  function costumeEffect(c) { return c.default ? 'Default — No costume effect' : '<b>' + esc(c.effectName) + '</b> — ' + abText(c.effect); }
  function costumesSection() {
    if (!COSTUMES.length && !C.costumesNote) return '';
    return '<section class="cs-panel cs-costumes">' +
      '<div class="cs-costumes-head"><h3 class="cs-panel-title">Costumes' + (COSTUMES.length ? ' <span class="cs-count">' + COSTUMES.length + '</span>' : '') + '</h3>' +
        (COSTUMES.length ? '<button type="button" class="cs-wd-open" data-wd-open="0">Open Wardrobe <span aria-hidden="true">→</span></button>' : '') + '</div>' +
      (C.costumesNote ? h('p', 'cs-costume-note', md(C.costumesNote)) : '') +
      (COSTUMES.length ? '<div class="cs-thumbs">' + COSTUMES.map(function (c, i) {
        var rc = RARITY_COLORS[c.rarity] || '#9ca3af';
        return '<button type="button" class="cs-thumb" data-wd-open="' + i + '" style="--rc:' + rc + '" aria-label="' + esc(c.name) + ', ' + esc(c.rarity) + ' costume: open in the Wardrobe">' +
          '<span class="cs-thumb-img"><img src="' + src(c.img) + '" alt="" loading="lazy"></span>' +
          '<span class="cs-thumb-name">' + esc(c.name) + '</span></button>';
      }).join('') + '</div>' : '') + '</section>';
  }
  function wardrobeMenu() {
    if (!COSTUMES.length) return '';
    return '<div class="syn-modal cs-wd" hidden>' +
      '<div class="syn-backdrop" data-wd-close></div>' +
      '<div class="syn-window" role="dialog" aria-modal="true" aria-label="Wardrobe of ' + esc(C.name) + '">' +
        '<div class="syn-topbar"><div class="syn-topbar-title">Wardrobe · <b>' + esc(C.name) + '</b></div>' +
          '<button type="button" class="syn-close" aria-label="Close" data-wd-close>×</button></div>' +
        '<div class="syn-scroll"><div class="cs-wd-body">' +
          '<div class="cs-wd-stage">' +
            '<div class="cs-portrait cs-wd-portrait no-anim">' + COSTUMES.map(function (c, i) {
              return '<img src="' + src(c.img) + '" alt="' + esc(c.name) + '" data-wd-img="' + i + '" loading="lazy"' + (i ? ' aria-hidden="true"' : '') + '>';
            }).join('') + '</div>' +
            '<div class="cs-wd-details" aria-live="polite">' + COSTUMES.map(function (c, i) {
              var rc = RARITY_COLORS[c.rarity] || '#9ca3af';
              return '<div class="cs-costume cs-wd-detail" data-wd-detail="' + i + '" style="--rc:' + rc + '"' + (i ? ' hidden' : '') + '>' +
                '<div class="cs-wd-title"><h3 class="cs-costume-name">' + esc(c.name) + '</h3><span class="cs-rarity">' + esc(c.rarity) + '</span></div>' +
                '<div class="cs-costume-effect">' + costumeEffect(c) + '</div>' +
                '<div class="cs-credit">' + creditHTML(c.img) + '</div></div>';
            }).join('') + '</div>' +
          '</div>' +
          '<div class="cs-wd-pick"><div class="cs-wd-k">' + COSTUMES.length + ' costume' + (COSTUMES.length > 1 ? 's' : '') + '</div>' +
            '<div class="cs-wd-grid" role="listbox" aria-label="Costumes">' + COSTUMES.map(function (c, i) {
              var rc = RARITY_COLORS[c.rarity] || '#9ca3af';
              return '<button type="button" role="option" class="cs-wd-tile" data-wd-pick="' + i + '" style="--rc:' + rc + '" aria-selected="' + (i ? 'false' : 'true') + '">' +
                '<span class="cs-wd-tile-img"><img src="' + src(c.img) + '" alt="" loading="lazy"></span>' +
                '<span class="cs-wd-tile-name">' + esc(c.name) + '</span><span class="cs-wd-tile-rarity">' + esc(c.rarity) + '</span></button>';
            }).join('') + '</div></div>' +
        '</div></div>' +
      '</div></div>';
  }
  function changelogSection() {
    var log = C.changelog || [];
    if (!log.length) return '';
    var TAGN = { buff: 'Buff', nerf: 'Nerf', rework: 'Rework', release: 'Release' };
    function entry(e, i) {
      return '<div class="cs-log-entry"' + (i ? ' hidden' : '') + '><div class="cs-log-meta"><span class="cs-log-ver">' + esc(e.version) + '</span>' +
        '<span class="cs-log-date">' + esc(fmtDate(e.date)) + '</span></div><ul class="cs-log-changes">' +
        (e.changes || []).map(function (c) {
          return '<li class="is-' + esc(c.type) + '"><span class="cs-log-tag">' + esc(TAGN[c.type] || c.type) + '</span><span>' + md(c.text) + '</span></li>';
        }).join('') + '</ul>' + (e.rationale ? h('p', 'cs-log-why', md(e.rationale)) : '') + '</div>';
    }
    return '<section class="cs-panel cs-changelog">' + h('h3', 'cs-panel-title', 'Changelog') + log.map(entry).join('') +
      (log.length > 1 ? '<button type="button" class="cs-log-more" data-log-more>Show ' + (log.length - 1) + ' earlier version' + (log.length > 2 ? 's' : '') + ' ▾</button>' : '') +
      '</section>';
  }

  /* ---------- breadcrumb + previous / next Champion (roster order, built sheets only) ---------- */
  function topNav() {
    var built = ROSTER.filter(function (r) { return r.finished; });
    var i = -1;
    built.forEach(function (r, k) { if (r.slug === slug) i = k; });
    function pn(r, dir) {
      var lbl = dir === 'prev' ? 'Previous' : 'Next';
      if (!r) return '<span class="cs-pn-btn is-' + dir + ' is-end" aria-hidden="true"></span>';
      return '<a class="cs-pn-btn is-' + dir + '" rel="' + dir + '" href="' + esc(src('champions/' + r.slug + '.html')) + '" aria-label="' + lbl + ' Champion: ' + esc(r.name) + '">' +
        '<span class="cs-pn-arrow" aria-hidden="true">' + (dir === 'prev' ? '←' : '→') + '</span>' +
        (r.portrait ? '<img class="cs-pn-face" src="' + esc(src(r.portrait)) + '" alt="" loading="lazy">' : '') +
        '<span class="cs-pn-text"><span class="cs-pn-k">' + lbl + '</span><span class="cs-pn-name">' + esc(r.name) + '</span></span></a>';
    }
    return '<nav class="cs-top" aria-label="Champion navigation">' +
      '<ol class="cs-crumbs"><li><a href="' + UP + 'index.html">Home</a></li><li><a href="' + UP + 'champions.html">Champions</a></li>' +
        '<li><span aria-current="page">' + esc(C.name) + '</span></li></ol>' +
      (i >= 0 ? '<div class="cs-pn">' + pn(built[i - 1], 'prev') + '<span class="cs-pn-count">' + (i + 1) + ' / ' + built.length + '</span>' + pn(built[i + 1], 'next') + '</div>' : '') +
      '</nav>';
  }

  /* ---------- page ---------- */
  var multi = forms.length > 1;
  var formBar = !multi ? '' : '<div class="cs-formbar" role="tablist" aria-label="Forms">' + forms.map(function (f, i) {
    return '<button type="button" role="tab" class="cs-form-tab" data-form="' + i + '" style="--fa:' + formAccent(f) + '">' +
      '<span class="cs-form-name">' + esc(f.name) + '</span><span class="cs-form-kind">(' + (f.kind === 'base' ? 'Base Form' : 'Transformation') + ')</span></button>';
  }).join('') + '</div><p class="cs-form-tagline" aria-live="polite"></p>';

  var leader = C.leader ? divider('Leader Ability') + '<div class="cs-cards">' +
    abilityCard(C.leader, { slot: 'Leader', fam: 'leader', form: base, full: true, color: colors.leader || colors.accent }) + '</div>' : '';

  var page =
    // fallback only: once the Archive's ambience layer shows the backdrop (with its credit, bottom left) this is hidden
    (backdrop && backdrop.backdrop ? '<div class="cs-backdrop" style="background-image:url(\'' + src(backdrop.backdrop) + '\');background-position:' + esc(backdrop.focus || 'center') + '"></div>' : '') +
    '<div class="cs-page">' +
      topNav() +
      '<div class="cs-grid">' +
        '<aside class="cs-left">' +
          '<div class="cs-portrait-wrap"><div class="cs-portrait character-image">' + forms.map(function (f, i) {
            return '<img src="' + src(f.portrait || C.portrait) + '" alt="' + esc(f.name || C.name) + '" data-form-img="' + i + '"' + (i ? ' aria-hidden="true"' : ' class="is-on"') + '>';
          }).join('') + COSTUMES.map(function (c, i) {        // a costume picked in the Wardrobe is worn here (base form)
            return c.default ? '' : '<img src="' + src(c.img) + '" alt="' + esc(C.name + ' — ' + c.name) + '" data-costume-img="' + i + '" loading="lazy" aria-hidden="true">';
          }).join('') + '</div>' +
            '<div class="cs-wearing" hidden><span>Costume: <b></b></span><button type="button" class="cs-wearing-reset" aria-label="Take off costume">Reset</button></div>' +
            '<div class="cs-credit cs-portrait-credit">' + creditHTML(C.portrait) + '</div></div>' +
          themeBox() +
          statsPanel('Stats', STAT_ROWS) + statsPanel('Vitals', VITAL_ROWS) +
          linksPanel() + tagsPanel() +
          entityPanel('Summons', C.summons, SUMMONS, 'summons', false) +
          entityPanel('Items', C.items, ITEMS, 'items', false) +
          '<button type="button" class="syn-open-btn cs-syn-btn" data-syn-open><span class="syn-open-label">Synergies</span>' +
            '<span class="syn-open-count" data-syn-count></span><span class="syn-open-faces" data-syn-faces></span>' +
            '<span class="syn-open-arrow">→</span></button>' +
          metaPanel('Best Partners', 'partners') + metaPanel('Best Teams', 'teams') +
        '</aside>' +
        '<main class="cs-right">' + identityCard() +
          '<div class="cs-kit"><h2 class="cs-kit-title">Combat Kit</h2>' + leader + formBar +
            forms.map(function (f, i) { return '<div class="cs-form" data-form-body="' + i + '" id="form-' + esc(f.id) + '"' + (i ? ' hidden' : '') + '>' + kitHTML(f) + '</div>'; }).join('') +
          '</div>' +
          '<div class="cs-synergy-source" hidden>' + synergyBlocks() + '</div>' +
        '</main>' +
      '</div>' +
      '<div class="cs-bottom">' + costumesSection() + changelogSection() + '</div>' +
    '</div>' + wardrobeMenu() +
    '<div class="cs-term-tip" id="cs-term-tip" role="tooltip" hidden></div>';

  var mount = document.createElement('div');
  mount.className = 'cs-root';
  mount.innerHTML = page;
  document.body.insertBefore(mount, document.body.firstChild);
  document.body.setAttribute('data-champion-name', C.name);
  document.body.setAttribute('data-champion-portrait', src(C.portrait));
  if (multi) document.body.setAttribute('data-syn-note', 'Synergies are shared across all forms. Passive abilities granted by synergies persist between transformations.');
  document.documentElement.style.setProperty('--accent', colors.accent || '#9aa0ab');
  if (colors.synergy) document.documentElement.style.setProperty('--syn', colors.synergy);

  /* ---------- behaviour ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  // biography
  $$('[data-bio-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = $('#cs-bio-more'), open = m.hidden;
      m.hidden = !open; b.setAttribute('aria-expanded', open);
      b.textContent = open ? 'Hide biography ▴' : 'Read full biography ▾';
    });
  });
  // changelog
  $$('[data-log-more]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rest = $$('.cs-log-entry').slice(1), open = rest[0] && rest[0].hidden;
      rest.forEach(function (e) { e.hidden = !open; });
      b.textContent = open ? 'Hide earlier versions ▴' : 'Show ' + rest.length + ' earlier version' + (rest.length > 1 ? 's' : '') + ' ▾';
    });
  });
  // tooltips that also work on focus and tap
  $$('[data-tip]').forEach(function (t) {
    var box = t.parentNode;
    t.addEventListener('click', function (e) { e.stopPropagation(); box.classList.toggle('tip-open'); });
  });
  document.addEventListener('click', function () { $$('.tip-open').forEach(function (n) { n.classList.remove('tip-open'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $$('.tip-open').forEach(function (n) { n.classList.remove('tip-open'); }); });

  // term tooltips: statuses, links and tags (pills and ability text).
  // Hover (mouse), keyboard focus and tap all open the same floating box. On touch, the
  // first tap on a link opens its tooltip (with an "Open" link); a second tap follows it.
  (function () {
    var tip = $('#cs-term-tip'); if (!tip) return;
    var cur = null, pinned = false, lastPointer = 'mouse';
    function content(el) {
      var kind = el.getAttribute('data-term'), n = el.getAttribute('data-name');
      if (kind === 'status') {
        var S = STATUSES[n]; if (!S) return '';
        var tc = TIER_COLORS[S.tier] || '#9aa0ab';
        tip.style.setProperty('--tt', tc);
        return '<div class="cs-tt-head"><b>' + esc(n) + '</b><span style="color:' + tc + '">' + esc(S.tier) + '</span></div>' +
          '<div class="cs-tt-sub">' + (S.kind === 'positive' ? 'Positive' : 'Negative') + ' effect · ' + (S.stacks ? 'Stacks' : 'Doesn’t stack') + '</div>' +
          '<div class="cs-tt-body">' + md(S.effect) + '</div>';
      }
      if (kind === 'link') {
        var L = LINKS[n] || {};
        tip.style.setProperty('--tt', LINK_COLORS[L.category] || '#9aa0ab');
        return '<div class="cs-tt-head"><b>' + esc(n) + '</b><span style="color:' + (LINK_COLORS[L.category] || '#9aa0ab') + '">' + esc(linkCat(L)) + ' link</span></div>' +
          (L.desc ? '<div class="cs-tt-body">' + md(L.desc) + '</div>' : '') +
          (pinned ? '<a class="cs-tt-go" href="' + esc(el.getAttribute('href')) + '">Open link page →</a>' : '');
      }
      if (kind === 'item' || kind === 'summon') {
        var E = (kind === 'item' ? ITEMS : SUMMONS)[n] || {}, col = TERM_COLORS[kind];
        tip.style.setProperty('--tt', col);
        var sub = kind === 'item' ? (E.type ? E.type + ' item' : 'Item') : 'Summon' + (E.source ? ' · ' + E.source : '');
        return '<div class="cs-tt-row">' + (E.img ? '<img class="cs-tt-img" src="' + esc(src(E.img)) + '" alt="">' : '') +
          '<div><div class="cs-tt-head"><b>' + esc(E.name || n) + '</b><span style="color:' + col + '">' + esc(kind) + '</span></div>' +
          '<div class="cs-tt-sub">' + esc(sub) + '</div></div></div>' +
          (E.desc ? '<div class="cs-tt-body">' + md(kind === 'item' && E.type ? E.desc.replace(E.type + ' · ', '') : E.desc) + '</div>' : '') +
          (pinned ? '<a class="cs-tt-go" href="' + esc(el.getAttribute('href')) + '">Open ' + kind + ' page →</a>' : '');
      }
      if (kind === 'domain') {
        var D = DOMAINS[n] || {}, owner = ROSTER.filter(function (r) { return r.slug === D.source; })[0];
        tip.style.setProperty('--tt', TERM_COLORS.domain);
        return '<div class="cs-tt-head"><b>' + esc(n) + '</b><span style="color:' + TERM_COLORS.domain + '">' + esc(D.size ? D.size + ' domain' : 'Domain') + '</span></div>' +
          '<div class="cs-tt-sub">' + esc([owner ? owner.name : '', (D.abilities || []).join(', ')].filter(Boolean).join(' · ')) + '</div>' +
          (D.desc ? '<div class="cs-tt-body">' + md(D.desc) + '</div>' : '') +
          '<div class="cs-tt-foot">A lasting area effect. ' + (pinned ? '<a class="cs-tt-go" href="' + esc(el.getAttribute('href')) + '">How domains work →</a>' : 'Click for how domains work.') + '</div>';
      }
      if (kind === 'rule') {
        var RT = RULES[n] || {};
        tip.style.setProperty('--tt', TERM_COLORS.rule);
        return '<div class="cs-tt-head"><b>' + esc(n) + '</b><span style="color:' + TERM_COLORS.rule + '">Catechism rule</span></div>' +
          (RT.summary ? '<div class="cs-tt-body">' + md(RT.summary) + '</div>' : '') +
          '<div class="cs-tt-foot">' + (pinned ? '<a class="cs-tt-go" href="' + esc(el.getAttribute('href')) + '">Read the full rule →</a>' : 'Click for the full rule in the Catechism.') + '</div>';
      }
      if (kind === 'form') {
        var fi = +el.getAttribute('data-form-go'), F = forms[fi] || {};
        tip.style.setProperty('--tt', formAccent(F));
        var canGo = !el.hasAttribute('data-no-switch');
        return '<div class="cs-tt-head"><b>' + esc(n) + '</b><span style="color:' + formAccent(F) + '">' + (F.kind === 'base' ? 'Base form' : 'Transformation') + '</span></div>' +
          (F.tagline ? '<div class="cs-tt-body"><i>' + md(F.tagline) + '</i></div>' : '') +
          (canGo ? (pinned ? '<button type="button" class="cs-tt-go" data-form-go="' + fi + '">Show this form →</button>'
                           : '<div class="cs-tt-foot">Click to show this form.</div>') : '');
      }
      if (kind === 'champion') {
        var R = ROSTER_BY_NAME[n] || { name: n };
        tip.style.setProperty('--tt', TERM_COLORS.champion);
        return '<div class="cs-tt-row">' + (R.portrait ? '<img class="cs-tt-img is-round" src="' + esc(src(R.portrait)) + '" alt="">' : '') +
          '<div><div class="cs-tt-head"><b>' + esc(R.name) + '</b><span style="color:#cbd0d8">' + esc(R.role || 'Champion') + '</span></div>' +
          (R.realName ? '<div class="cs-tt-sub">' + esc(R.realName) + '</div>' : '') + '</div></div>' +
          (R.finished ? (pinned ? '<a class="cs-tt-go" href="' + esc(el.getAttribute('href')) + '">Open ' + esc(R.name) + '’s sheet →</a>' : '')
                      : '<div class="cs-tt-foot">Sheet not built yet.</div>');
      }
      if (kind === 'tag') {
        var T = TAGS[n] || {};
        tip.style.setProperty('--tt', TAG_COLORS[T.category] || '#9aa0ab');
        return '<div class="cs-tt-head"><b>' + esc(n) + '</b><span style="color:' + (TAG_COLORS[T.category] || '#9aa0ab') + '">' + esc(T.category || '') + ' tag</span></div>' +
          '<div class="cs-tt-body">' + (T.def ? md(T.def) : '<span class="cs-tt-none">Definition coming soon.</span>') + '</div>';
      }
      return '';
    }
    function place() {
      if (!cur) return;
      var r = cur.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) { hide(); return; }
      var w = tip.offsetWidth, hgt = tip.offsetHeight, gap = 8;
      var left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, vw - w - 8));
      var below = r.bottom + gap + hgt <= vh - 8 || r.top - gap - hgt < 8;
      tip.style.left = left + 'px';
      tip.style.top = (below ? r.bottom + gap : r.top - gap - hgt) + 'px';
      tip.classList.toggle('is-above', !below);
    }
    function show(el, pin) {
      var html = (pinned = !!pin, content(el));
      if (!html) return hide();
      if (cur && cur !== el) cur.removeAttribute('aria-describedby');
      cur = el; tip.innerHTML = html; tip.hidden = false;
      tip.classList.toggle('is-pinned', pinned);
      el.setAttribute('aria-describedby', 'cs-term-tip');
      place();
    }
    function hide() {
      if (cur) cur.removeAttribute('aria-describedby');
      cur = null; pinned = false; tip.hidden = true;
    }
    function termOf(t) { return t && t.closest ? t.closest('[data-term]') : null; }
    document.addEventListener('pointerdown', function (e) { lastPointer = e.pointerType || 'mouse'; }, true);
    document.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse' || pinned) return;
      var t = termOf(e.target); if (t && t !== cur) show(t, false);
    });
    document.addEventListener('pointerout', function (e) {
      if (e.pointerType !== 'mouse' || pinned) return;
      var t = termOf(e.target);
      if (t && t === cur && !t.contains(e.relatedTarget) && document.activeElement !== t) hide();
    });
    document.addEventListener('focusin', function (e) {
      var t = termOf(e.target);
      if (t && lastPointer !== 'touch') show(t, false);
      else if (!tip.contains(e.target) && !pinned) hide();
    });
    document.addEventListener('focusout', function (e) {
      if (!pinned && termOf(e.target) === cur && !(e.relatedTarget && tip.contains(e.relatedTarget))) hide();
    });
    document.addEventListener('click', function (e) {
      var go = e.target.closest && e.target.closest('#cs-term-tip [data-form-go]');
      if (go) { goForm(+go.getAttribute('data-form-go')); return; }
      if (tip.contains(e.target)) return;                    // the "Open link page" link
      var t = termOf(e.target);
      if (t && lastPointer !== 'mouse') {
        if (t.tagName === 'A' && cur === t && pinned) return; // second tap on a link: follow it
        if (t.hasAttribute('data-form-go') && !t.hasAttribute('data-no-switch') && cur === t && pinned) { e.preventDefault(); goForm(+t.getAttribute('data-form-go')); return; }
        e.preventDefault(); e.stopPropagation();
        if (cur === t && pinned) hide(); else show(t, true);
        return;
      }
      if (t && t.hasAttribute('data-form-go') && !t.hasAttribute('data-no-switch')) { goForm(+t.getAttribute('data-form-go')); return; }
      if (pinned) hide();
    }, true);
    document.addEventListener('keydown', function (e) {
      var t = termOf(e.target);
      if (t && (e.key === 'Enter' || e.key === ' ') && t.hasAttribute('data-form-go') && !t.hasAttribute('data-no-switch')) { e.preventDefault(); goForm(+t.getAttribute('data-form-go')); }
    });
    function goForm(i) {
      hide();
      var tab = $('.cs-form-tab[data-form="' + i + '"]'); if (tab) tab.click();
      var bar = $('.cs-formbar'); if (bar) bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) hide(); });
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
  })();

  // ---------- theme box <-> the Archive's music player ----------
  // A form's own theme is its `theme` track; a form without one (or whose track isn't in
  // lore/data/ambience.js yet) shows "Not added yet" and the base theme keeps playing, as on the
  // Archive's own character pages. Music on/off is the player's own setting (remembered across
  // pages and form switches): switching form never turns it on or off.
  function trackById(id) { return (AMB.tracks || []).filter(function (x) { return x.id === id; })[0] || null; }
  function ownTrack(f) { return f === base || !f.theme ? track : trackById(f.theme); }   // null = not added yet
  function effTrack(f) { return ownTrack(f) || track || { id: null }; }                                 // what this page plays
  var current = 0;
  // the page's Archive context (read by lore/archive-ambience.js): the sheet's universe and track; the
  // Archive's layer draws the backdrop (the Champion's own, else the universe's) and its credit, bottom left
  window.ARCHIVE_PAGE_ENTRY = function (rel) {
    if (rel !== 'champions/' + slug + '.html') return null;
    return { type: 'sheet', id: archivePage ? archivePage.id : 'sheet:' + slug, title: C.name, universe: C.universe,
             champion: slug, track: track ? effTrack(forms[current]).id : null };
  };
  var queued = false;                                   // a click before the player has loaded
  function renderTheme() {
    var box = $('#cs-theme'); if (!box) return;
    var f = forms[current], t = ownTrack(f), M = window.ArchiveMusic, st = M && M.state ? M.state() : null;
    var isCur = !!(t && st && st.track === t.id), on = isCur && st.playing, missing = isCur && st.missing;
    var btn = $('.cs-theme-btn', box);
    $('.cs-theme-title', box).textContent = t ? t.title : (f.name || C.name) + ' theme';
    $('.cs-theme-og', box).textContent = t ? (t.original ? 'Original: “' + t.original + '”' : '') : 'Not added yet';
    $('.cs-theme-by', box).textContent = t ? [t.by, t.work].filter(Boolean).join(' · ') + (t.year ? ' (' + t.year + ')' : '') : '';
    var note = '';
    if (missing) note = 'Audio file not found';
    else if (!t && track && st && st.playing && st.track === track.id) note = track.title + ' plays meanwhile';
    $('.cs-theme-note', box).textContent = note;
    box.classList.toggle('is-empty', !t);
    box.classList.toggle('is-playing', !!on);
    box.classList.toggle('is-missing', !!missing);
    btn.disabled = !t || !!missing;
    btn.setAttribute('aria-label', !t ? 'No theme for this form yet' : on ? 'Pause music' : 'Play theme: ' + t.title);
    btn.title = !t ? '' : on ? 'Pause music' : 'Plays in the music player (bottom right), and keeps playing in The Archive';
  }
  function themeClick() {
    var t = ownTrack(forms[current]), M = window.ArchiveMusic;
    if (!t) return;
    if (!M) { queued = true; return; }
    var st = M.state();
    if (st.playing && st.track === t.id) M.pause();
    else if (st.follow && effTrack(forms[current]) === t) M.play();   // Follow page on: music on, still following
    else M.pick(t.id);                                                // plays this theme (Follow page off), as in the Archive
  }
  (function () {
    var box = $('#cs-theme'); if (!box) return;
    $('.cs-theme-btn', box).addEventListener('click', themeClick);
    document.addEventListener('archive:music', function () {
      if (queued && window.ArchiveMusic) { queued = false; themeClick(); }
      renderTheme();
    });
  })();
  // form switch: if the previous form's theme was playing and the new form has a different one, switch to it
  function themeFollowsForm(prev, next) {
    renderTheme();
    var a = effTrack(prev), b = effTrack(next), M = window.ArchiveMusic;
    if (!M || a === b) return;
    var st = M.state();
    if (!st.on || st.track !== a.id) return;
    if (st.follow) {
      var ev;
      try { ev = new CustomEvent('archive:ambience', { detail: { url: location.href } }); }
      catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('archive:ambience', false, false, { url: location.href }); }
      document.dispatchEvent(ev);                                     // the player re-reads ARCHIVE_PAGE_ENTRY and follows
    } else M.pick(b.id);
  }

  // a form's own backdrop (lore/data/ambience.js champions[slug].forms[id]): lore/archive-ambience.js crossfades to it
  function formBackdrop(f, i) {
    var ev, d = window.ARCHIVE_FORM = { champion: slug, form: i ? f.id : null, url: location.href };
    try { ev = new CustomEvent('archive:form', { detail: d }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('archive:form', false, false, d); }
    document.dispatchEvent(ev);
  }

  // forms
  var nameEl = $('.cs-name'), portrait = $('.cs-portrait'), pCredit = $('.cs-portrait-credit');
  function pick(i, animate) {
    var f = forms[i]; if (!f) return;
    var prev = forms[current];
    current = i;
    $$('[data-form-body]').forEach(function (b) { b.hidden = +b.getAttribute('data-form-body') !== i; });
    $$('.cs-form-tab').forEach(function (b) {
      var on = +b.getAttribute('data-form') === i;
      b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on);
    });
    var tl = $('.cs-form-tagline'); if (tl) { tl.textContent = f.tagline || ''; tl.style.setProperty('--fa', formAccent(f)); }
    document.documentElement.style.setProperty('--accent', formAccent(f));
    nameEl.textContent = (f.kind === 'base' ? C.name : f.name) || C.name;
    fillStats(f);
    themeFollowsForm(prev, f);
    formBackdrop(f, i);
    var p = f.portrait || C.portrait;
    portrait.classList.toggle('no-anim', !animate);
    $$('img[data-form-img]', portrait).forEach(function (im) {
      var on = +im.getAttribute('data-form-img') === i;
      im.classList.toggle('is-on', on);
      if (on) im.removeAttribute('aria-hidden'); else im.setAttribute('aria-hidden', 'true');
    });
    if (animate) {                                   // brief flash in the form's colour
      portrait.style.setProperty('--flash', formAccent(f));
      portrait.classList.remove('is-flash'); void portrait.offsetWidth; portrait.classList.add('is-flash');
    }
    pCredit.innerHTML = creditHTML(p);
    showWorn(false);
  }
  // Wardrobe → portrait: the costume chosen when the Wardrobe closes stays on the base form's
  // portrait for this visit (not saved, not carried to The Archive). Other forms show their own art.
  var worn = -1;
  function showWorn(animate) {
    var c = COSTUMES[worn], on = !!c && current === 0, wearing = $('.cs-wearing');
    $$('img[data-costume-img]', portrait).forEach(function (im) {
      var me = on && +im.getAttribute('data-costume-img') === worn;
      if (me) { im.loading = 'eager'; im.removeAttribute('aria-hidden'); } else im.setAttribute('aria-hidden', 'true');
      im.classList.toggle('is-on', me);
    });
    if (current === 0) {
      var base0 = $('img[data-form-img="0"]', portrait);
      if (base0) { base0.classList.toggle('is-on', !on); if (on) base0.setAttribute('aria-hidden', 'true'); else base0.removeAttribute('aria-hidden'); }
      pCredit.innerHTML = creditHTML(on ? c.img : (base.portrait || C.portrait));
    }
    if (wearing) { wearing.hidden = !on; if (on) $('b', wearing).textContent = c.name; }
    if (animate) {
      portrait.classList.remove('no-anim');
      portrait.style.setProperty('--flash', on ? (RARITY_COLORS[c.rarity] || '#9ca3af') : formAccent(forms[current]));
      portrait.classList.remove('is-flash'); void portrait.offsetWidth; portrait.classList.add('is-flash');
    }
  }
  function wear(i) {
    var c = COSTUMES[i];
    var next = c && !c.default ? i : -1;
    if (next === worn) return;
    worn = next;
    if (worn >= 0 && current !== 0) pick(0, true);    // a costume is the base form's look
    showWorn(true);
  }
  (function () { var r = $('.cs-wearing-reset'); if (r) r.addEventListener('click', function () { wear(-1); }); })();
  $$('.cs-form-tab').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = +b.getAttribute('data-form');
      pick(i, true);
      try { history.replaceState(null, '', i ? '#form-' + forms[i].id : location.pathname + location.search); } catch (e) {}
    });
  });
  function fromHash() {
    var m = /^#form-(.+)$/.exec(location.hash);
    if (!m) return false;
    for (var i = 0; i < forms.length; i++) if (forms[i].id === m[1]) { pick(i, false); return true; }
    return false;
  }
  window.addEventListener('hashchange', function () { if (fromHash()) { var k = $('.cs-kit'); if (k) k.scrollIntoView(); } });
  if (!fromHash()) pick(0, false);
  else setTimeout(function () { var k = $('.cs-formbar'); if (k) k.scrollIntoView(); }, 0);

  // ---------- Wardrobe menu ----------
  var wardrobe = (function () {
    var wd = $('.cs-wd'); if (!wd) return null;
    var stage = $('.cs-wd-portrait', wd), scroller = $('.syn-scroll', wd), sel = -1, lastFocus = null;
    function select(i, animate) {
      var c = COSTUMES[i]; if (!c) return;
      sel = i;
      stage.classList.toggle('no-anim', !animate);
      $$('img[data-wd-img]', stage).forEach(function (im) {
        var on = +im.getAttribute('data-wd-img') === i;
        if (on) { im.loading = 'eager'; im.removeAttribute('aria-hidden'); } else im.setAttribute('aria-hidden', 'true');
        im.classList.toggle('is-on', on);
      });
      if (animate) {                                   // the form-swap flash, in the costume's rarity colour
        stage.style.setProperty('--flash', RARITY_COLORS[c.rarity] || '#9ca3af');
        stage.classList.remove('is-flash'); void stage.offsetWidth; stage.classList.add('is-flash');
      }
      $$('[data-wd-detail]', wd).forEach(function (d) { d.hidden = +d.getAttribute('data-wd-detail') !== i; });
      $$('[data-wd-pick]', wd).forEach(function (b) {
        var on = +b.getAttribute('data-wd-pick') === i;
        b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
      });
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') {                           // keep focus inside the menu
        var f = $$('button, a[href], [tabindex="0"]', $('.syn-window', wd)).filter(function (n) { return n.offsetParent !== null; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        return;
      }
      var t = e.target.closest && e.target.closest('[data-wd-pick]');
      if (t && /^Arrow(Left|Right|Up|Down)$/.test(e.key)) {
        e.preventDefault();
        var n = (sel + (/Left|Up/.test(e.key) ? -1 : 1) + COSTUMES.length) % COSTUMES.length;
        select(n, true); $('[data-wd-pick="' + n + '"]', wd).focus();
      }
    }
    function open(i) {
      lastFocus = document.activeElement;
      wd.hidden = false; document.documentElement.classList.add('cs-wd-locked');
      scroller.scrollTop = 0;
      select(i || 0, sel >= 0 && sel !== (i || 0));
      document.addEventListener('keydown', onKey);
      setTimeout(function () { var b = $('[data-wd-pick="' + sel + '"]', wd); if (b) b.focus({ preventScroll: true }); }, 0);
      if (location.hash !== '#wardrobe') try { history.replaceState(null, '', '#wardrobe'); } catch (e) {}
    }
    function close() {
      wd.hidden = true; document.documentElement.classList.remove('cs-wd-locked');
      wear(sel);
      document.removeEventListener('keydown', onKey);
      if (location.hash === '#wardrobe') try { history.replaceState(null, '', location.pathname + location.search + (current ? '#form-' + forms[current].id : '')); } catch (e) {}
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    wd.addEventListener('click', function (e) {
      if (e.target.closest('[data-wd-close]')) { close(); return; }
      var b = e.target.closest('[data-wd-pick]');
      if (b) select(+b.getAttribute('data-wd-pick'), true);
    });
    $$('[data-wd-open]').forEach(function (b) {
      b.addEventListener('click', function () {        // "Open Wardrobe" starts on the costume being worn
        open(b.classList.contains('cs-wd-open') && worn >= 0 ? worn : +b.getAttribute('data-wd-open'));
      });
    });
    function fromHash() { if (location.hash === '#wardrobe' && wd.hidden) open(worn >= 0 ? worn : 0); }
    window.addEventListener('hashchange', fromHash);
    fromHash();
    return { open: open, close: close, select: function (i) { select(i, true); } };
  })();

  window.ChampionSheet = { data: C, pick: pick, wardrobe: wardrobe, renderTheme: renderTheme };
  renderTheme();
})();
