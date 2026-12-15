/* =====================================================================
   SYNERGIES MENU — shared by every Champion sheet (champions/*.html)
   ---------------------------------------------------------------------
   Reads the synergy cards already written on the sheet and rebuilds them
   as a menu: a searchable, filterable portrait grid, and a detail view
   for each pair. Nothing about a synergy is written here; edit the
   <details class="synergy-block"> on the sheet as before.

   Optional attributes on a <details class="synergy-block">:
     data-partner-href   partner's sheet (only set when the sheet exists)
     data-partner-real   partner's real name, for tooltips
     data-dynamic-story  link to the pair's Dynamic Story
     data-bond-stories   link to The Summoner's Bond page for this Champion
   Planned (unwritten) synergies:
     <div class="synergy-planned" hidden data-partner="" data-bond=""
          data-img="" data-partner-href="" data-partner-real=""></div>
   Bond Rank: a .bond-rank-badge in .synergy-title-row locks the whole
   synergy; one in a .syn-ability-header locks that ability only.

   Deep links: #synergies opens the grid; #synergy-<partner-slug> opens a
   pair (e.g. spider-man.html#synergy-batman).

   Data-driven sheets (js/champion-sheet.js) write the same cards from the
   Champion's data file, and set on <body>: data-champion-name and
   data-champion-portrait (so a form switch can't change them) and, for
   Champions with forms, data-syn-note (shown at the top of the menu).
   ===================================================================== */
(function () {
  'use strict';

  var TYPE_LABELS = {
    'new-passive': 'New Passive',
    'new-special': 'New Special',
    'upgraded-special': 'Upgraded Special',
    'upgraded-ultimatum': 'Upgraded ULTIMATUM',
    'dynamic-special': 'Dynamic Special',
    'unassigned': 'Type TBD'
  };
  var TYPE_ORDER = ['new-passive', 'new-special', 'upgraded-special', 'upgraded-ultimatum', 'dynamic-special'];
  var UPGRADE_TYPES = { 'upgraded-special': true, 'upgraded-ultimatum': true };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function text(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function slug(s) {
    return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
      .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function rankOf(badge) {
    var m = badge && text(badge).match(/(\d+)/);
    return m ? parseInt(m[1], 10) : null;
  }

  /* ---------- read the sheet ---------- */
  var selfName = document.body.getAttribute('data-champion-name') || text($('h1.name')) || document.title;
  var selfImgEl = $('.character-image img');
  var selfImg = document.body.getAttribute('data-champion-portrait') || (selfImgEl ? selfImgEl.getAttribute('src') : '');
  var menuNote = document.body.getAttribute('data-syn-note') || '';
  var isSummonerSheet = selfName === 'The Summoner';

  var entries = [];
  var usedIds = {};

  function uniqueId(base) {
    var id = base, n = 2;
    while (usedIds[id]) { id = base + '-' + n++; }
    usedIds[id] = true;
    return id;
  }

  $all('details.synergy-block').forEach(function (block) {
    var partner = text($('.synergy-partner-tag', block)).replace(/^w\/\s*/i, '');
    var bond = text($('.synergy-bond-name', block));
    var img = $('.synergy-icon img', block);
    var abilities = $all('.synergy-body > .syn-ability', block);
    var types = [], upgrades = [];
    abilities.forEach(function (ab) {
      var m = ab.className.match(/syn-ability--([a-z-]+)/);
      var type = m ? m[1] : 'unassigned';
      if (types.indexOf(type) < 0) types.push(type);
      var ov = $('.syn-override', ab);
      if (ov && /^\s*Overrides\b/.test(ov.textContent)) {
        var base = text($('strong', ov));
        if (base) upgrades.push({ type: type, base: base });
      }
    });
    entries.push({
      id: uniqueId('synergy-' + slug(partner || bond)),
      planned: false,
      partner: partner,
      bond: bond,
      img: img ? img.getAttribute('src') : '',
      real: block.getAttribute('data-partner-real') || '',
      href: block.getAttribute('data-partner-href') || '',
      desc: ($('.synergy-desc', block) || {}).innerHTML || '',
      rank: rankOf($('.synergy-title-row .bond-rank-badge', block)),
      abilities: abilities,
      types: types,
      upgrades: upgrades,
      dynamicStory: block.getAttribute('data-dynamic-story') || '',
      bondStories: block.getAttribute('data-bond-stories') || '',
      isBond: isSummonerSheet || partner === 'The Summoner'
    });
  });

  $all('.synergy-planned').forEach(function (p) {
    var partner = p.getAttribute('data-partner') || '';
    entries.push({
      id: uniqueId('synergy-' + slug(partner)),
      planned: true,
      partner: partner,
      bond: p.getAttribute('data-bond') || '',
      img: p.getAttribute('data-img') || '',
      real: p.getAttribute('data-partner-real') || '',
      href: p.getAttribute('data-partner-href') || '',
      desc: '', rank: null, abilities: [], types: [], upgrades: [],
      dynamicStory: '', bondStories: '',
      isBond: isSummonerSheet || partner === 'The Summoner'
    });
  });

  var written = entries.filter(function (e) { return !e.planned; });

  /* ---------- palette: take the sheet's own synergy colour ---------- */
  (function setAccent() {
    var host = $('.right-col') || document.body;
    var probe = el('details', 'synergy-block');
    probe.open = true;
    probe.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden';
    probe.innerHTML = '<summary class="synergy-summary"><span class="synergy-bond-name">x</span></summary>';
    host.appendChild(probe);
    var c = getComputedStyle($('.synergy-bond-name', probe)).color;
    probe.remove();
    if (c && c !== 'rgba(0, 0, 0, 0)') document.documentElement.style.setProperty('--syn-accent', c);
  })();

  document.documentElement.classList.add('syn-ready');

  /* ---------- tooltip markup ---------- */
  // compact: grid tiles already show the name and synergy under the portrait
  function tipHTML(e, compact) {
    var h = compact ? '' : '<strong>' + esc(e.partner) + '</strong>';
    if (e.real && e.real !== e.partner) h += '<span class="t-real">' + esc(e.real) + '</span>';
    if (!compact) h += '<span class="t-bond">' + esc(e.bond) + '</span>';
    if (e.planned) h += '<span class="t-types">Planned, not written yet</span>';
    else if (e.types.length) h += '<span class="t-types">' + e.types.map(function (t) { return esc(TYPE_LABELS[t] || t); }).join(' · ') + '</span>';
    if (e.rank != null) h += '<span class="t-rank">Unlocks at Bond Rank ' + e.rank + '</span>';
    return '<span class="syn-tip" role="tooltip">' + h + '</span>';
  }
  function initials(name) {
    return name.replace(/\(.*?\)/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
  }
  function faceImg(e) {
    return e.img
      ? '<img src="' + esc(e.img) + '" alt="' + esc(e.partner) + '" loading="lazy" data-initials="' + esc(initials(e.partner)) + '">'
      : '<span class="syn-initials">' + esc(initials(e.partner)) + '</span>';
  }
  // A missing portrait shows the partner's initials instead of a broken image.
  document.addEventListener('error', function (ev) {
    var img = ev.target;
    if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-initials')) return;
    var s = document.createElement('span');
    s.className = 'syn-initials';
    s.textContent = img.getAttribute('data-initials');
    img.replaceWith(s);
  }, true);

  /* ---------- left column button ---------- */
  $all('[data-syn-open]').forEach(function (btn) {
    var count = $('[data-syn-count]', btn);
    if (count) count.textContent = written.length ? '(' + written.length + ')' : '';
    var faces = $('[data-syn-faces]', btn);
    if (faces) faces.innerHTML = entries.slice(0, 4).map(faceImg).join('');
    btn.addEventListener('click', function () { openGrid(btn); });
  });

  /* ---------- right column strip ---------- */
  var divider = $all('.right-col .section-divider').filter(function (d) { return /^Synergies\b/i.test(text(d)); })[0];
  if (divider) {
    var anchor = divider;
    while (anchor.nextElementSibling && anchor.nextElementSibling.classList.contains('synergy-note')) anchor = anchor.nextElementSibling;
    var strip = el('div', 'syn-strip');
    if (!entries.length) {
      strip.appendChild(el('span', 'syn-strip-empty', 'No synergies yet.'));
    } else {
      entries.forEach(function (e) {
        var b = el('button', 'syn-strip-face' + (e.planned ? ' is-planned' : ''), faceImg(e) + tipHTML(e));
        b.type = 'button';
        b.setAttribute('aria-label', e.partner + ': ' + e.bond + (e.planned ? ' (planned)' : ''));
        b.addEventListener('click', function () { openDetail(e, b); });
        strip.appendChild(b);
      });
      var all = el('button', 'syn-strip-all', 'View all synergies →');
      all.type = 'button';
      all.addEventListener('click', function () { openGrid(all); });
      strip.appendChild(all);
    }
    anchor.parentNode.insertBefore(strip, anchor.nextSibling);
    divider.setAttribute('data-syn-count', written.length);
    if (written.length) divider.firstChild && (divider.firstChild.nodeValue = 'Synergies (' + written.length + ')');
  }

  /* ---------- the menu ---------- */
  var modal = el('div', 'syn-modal');
  modal.hidden = true;
  modal.innerHTML =
    '<div class="syn-backdrop" data-syn-close></div>' +
    '<div class="syn-window" role="dialog" aria-modal="true" aria-label="Synergies of ' + esc(selfName) + '">' +
      '<div class="syn-topbar">' +
        '<button type="button" class="syn-back">← Back to Synergies</button>' +
        '<div class="syn-topbar-title">Synergies · <b>' + esc(selfName) + '</b></div>' +
        '<button type="button" class="syn-close" aria-label="Close" data-syn-close>×</button>' +
      '</div>' +
      '<div class="syn-scroll">' +
        '<div class="syn-view-grid">' +
          '<div class="syn-tools">' +
            '<input type="search" class="syn-search" placeholder="Search by Champion or synergy name" aria-label="Search synergies">' +
            '<div class="syn-filter-row" data-row="type"><span class="syn-filter-label">Type</span></div>' +
            '<div class="syn-filter-row" data-row="upgrade" hidden><span class="syn-filter-label">Upgrades</span></div>' +
            (menuNote ? '<p class="syn-menu-note">' + esc(menuNote) + '</p>' : '') +
          '</div>' +
          '<div class="syn-grid"></div>' +
          '<p class="syn-empty" hidden>No synergies match.</p>' +
        '</div>' +
        '<div class="syn-view-detail" hidden></div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(modal);

  var gridView = $('.syn-view-grid', modal);
  var detailView = $('.syn-view-detail', modal);
  var grid = $('.syn-grid', modal);
  var search = $('.syn-search', modal);
  var typeRow = $('[data-row="type"]', modal);
  var upRow = $('[data-row="upgrade"]', modal);
  var emptyMsg = $('.syn-empty', modal);
  var scroller = $('.syn-scroll', modal);
  var state = { type: 'all', upgrade: 'any', q: '' };
  var lastFocus = null;

  // tiles
  entries.forEach(function (e) {
    var t = el('button', 'syn-tile' + (e.planned ? ' is-planned' : ''),
      '<span class="syn-tile-face">' + faceImg(e) +
        (e.rank != null ? '<span class="syn-rank-dot" title="Unlocks at Bond Rank ' + e.rank + '">' + e.rank + '</span>' : '') +
        (e.planned ? '<span class="syn-planned-tag">Planned</span>' : '') +
      '</span>' +
      '<span class="syn-tile-name">' + esc(e.partner) + '</span>' +
      '<span class="syn-tile-bond">' + esc(e.bond) + '</span>' +
      tipHTML(e, true));
    t.type = 'button';
    t.addEventListener('click', function () { openDetail(e, t); });
    e.tile = t;
    grid.appendChild(t);
  });

  // type chips: only the types this sheet actually uses
  function chip(row, label, value, key) {
    var c = el('button', 'syn-chip', esc(label));
    c.type = 'button';
    c.setAttribute('data-value', value);
    c.addEventListener('click', function () {
      state[key] = value;
      if (key === 'type') state.upgrade = 'any';
      syncChips(); buildUpgradeRow(); applyFilter();
    });
    row.appendChild(c);
  }
  chip(typeRow, 'All', 'all', 'type');
  TYPE_ORDER.forEach(function (t) {
    if (written.some(function (e) { return e.types.indexOf(t) >= 0; })) chip(typeRow, TYPE_LABELS[t], t, 'type');
  });

  function buildUpgradeRow() {
    $all('.syn-chip', upRow).forEach(function (c) { c.remove(); });
    if (!UPGRADE_TYPES[state.type]) { upRow.hidden = true; return; }
    var bases = [];
    written.forEach(function (e) {
      e.upgrades.forEach(function (u) { if (u.type === state.type && bases.indexOf(u.base) < 0) bases.push(u.base); });
    });
    if (!bases.length) { upRow.hidden = true; return; }
    chip(upRow, 'Any', 'any', 'upgrade');
    bases.forEach(function (b) { chip(upRow, b, b, 'upgrade'); });
    upRow.hidden = false;
    syncChips();
  }
  function syncChips() {
    $all('.syn-chip', typeRow).forEach(function (c) { c.classList.toggle('is-on', c.getAttribute('data-value') === state.type); });
    $all('.syn-chip', upRow).forEach(function (c) { c.classList.toggle('is-on', c.getAttribute('data-value') === state.upgrade); });
  }
  function applyFilter() {
    var q = state.q.toLowerCase(), shown = 0;
    entries.forEach(function (e) {
      var ok = true;
      if (state.type !== 'all') ok = !e.planned && e.types.indexOf(state.type) >= 0;
      if (ok && state.upgrade !== 'any') ok = e.upgrades.some(function (u) { return u.type === state.type && u.base === state.upgrade; });
      if (ok && q) ok = (e.partner + ' ' + e.real + ' ' + e.bond).toLowerCase().indexOf(q) >= 0;
      e.tile.hidden = !ok;
      if (ok) shown++;
    });
    emptyMsg.hidden = shown > 0;
    if (!entries.length) { emptyMsg.hidden = false; emptyMsg.textContent = 'No synergies yet.'; }
  }
  search.addEventListener('input', function () { state.q = search.value.trim(); applyFilter(); });
  syncChips(); applyFilter();

  /* ---------- detail view ---------- */
  function renderDetail(e) {
    detailView.innerHTML = '';
    var wrap = el('div', 'syn-detail');

    var left = el('div', 'syn-detail-left');
    left.appendChild(el('div', 'syn-pair',
      '<div class="syn-pair-face is-self">' + (selfImg ? '<img src="' + esc(selfImg) + '" alt="' + esc(selfName) + '">' : '') + '</div>' +
      '<div class="syn-pair-face is-partner' + (e.planned ? ' is-planned' : '') + '">' + faceImg(e) + '</div>'));
    left.appendChild(el('div', 'syn-pair-names', '<b>' + esc(selfName) + '</b> &amp; <b>' + esc(e.partner) + '</b>'));
    var actions = el('div', 'syn-actions');
    if (e.isBond && e.bondStories) actions.appendChild(el('a', 'syn-action is-bond', '<span>Read Bond Stories</span><span>→</span>')).href = e.bondStories;
    if (!e.isBond && e.dynamicStory) actions.appendChild(el('a', 'syn-action is-story', '<span>Read Dynamic Story</span><span>→</span>')).href = e.dynamicStory;
    if (e.href) actions.appendChild(el('a', 'syn-action is-quiet', '<span>Open ' + esc(e.partner) + '’s sheet</span><span>→</span>')).href = e.href;
    if (actions.children.length) left.appendChild(actions);

    var right = el('div', 'syn-detail-right');
    right.appendChild(el('h2', 'syn-detail-title', esc(e.bond)));
    right.appendChild(el('p', 'syn-detail-sub', 'Synergy w/ ' + esc(e.partner)));
    if (e.rank != null) {
      right.appendChild(el('div', 'syn-detail-unlock', '<span class="bond-rank-badge">Unlocks at Bond Rank ' + e.rank + '</span>'));
    }
    if (e.planned) {
      right.appendChild(el('div', 'syn-detail-planned', 'Planned synergy: named, not written yet.'));
    } else {
      if (e.desc) right.appendChild(el('p', 'syn-detail-desc', e.desc));
      var abil = el('div', 'syn-detail-abilities');
      e.abilities.forEach(function (a) { abil.appendChild(a.cloneNode(true)); });
      right.appendChild(abil);
    }
    wrap.appendChild(left);
    wrap.appendChild(right);
    detailView.appendChild(wrap);
  }

  /* ---------- open / close / navigation ---------- */
  function setHash(h) {
    try { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); } catch (err) {}
  }
  function show() {
    if (modal.hidden) {
      modal.hidden = false;
      document.body.classList.add('syn-lock');
      document.addEventListener('keydown', onKey);
    }
  }
  function openGrid(from) {
    if (from) lastFocus = from;
    show();
    modal.classList.remove('is-detail');
    detailView.hidden = true;
    gridView.hidden = false;
    scroller.scrollTop = 0;
    setHash('synergies');
    setTimeout(function () { search.focus({ preventScroll: true }); }, 0);
  }
  function openDetail(e, from) {
    if (from && modal.hidden) lastFocus = from;
    show();
    renderDetail(e);
    modal.classList.add('is-detail');
    gridView.hidden = true;
    detailView.hidden = false;
    scroller.scrollTop = 0;
    setHash(e.id);
    setTimeout(function () { $('.syn-back', modal).focus({ preventScroll: true }); }, 0);
  }
  function close() {
    modal.hidden = true;
    document.body.classList.remove('syn-lock');
    document.removeEventListener('keydown', onKey);
    setHash('');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function onKey(ev) {
    if (ev.key === 'Escape') { ev.preventDefault(); close(); }
    else if (ev.key === 'Tab') {
      var f = $all('button, a[href], input', modal).filter(function (n) { return n.offsetParent !== null && !n.closest('[hidden]'); });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
  }
  $all('[data-syn-close]', modal).forEach(function (n) { n.addEventListener('click', close); });
  $('.syn-back', modal).addEventListener('click', function () { openGrid(); });

  function fromHash() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (h === 'synergies') return openGrid();
    for (var i = 0; i < entries.length; i++) if (entries[i].id === h) return openDetail(entries[i]);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
