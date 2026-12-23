/* =====================================================================
   champions.html renderer (Champions page rework)
   Plan: Project doc claude/champions-page-rework.md ("How the renderer draws",
   "Design (target)"). Phase 1: generator at parity. Phase 2: layout. Phase 3: spotlight.

   Reads:  window.ROSTER (data/roster.js)  — order, name, role, portrait, universe, finished
           window.LINKS  (data/links.js)   — link categories
           window.TAGS   (data/tags.js)    — tag categories and order
           window.ARCHIVE_INDEX.universes  (lore/data/archive-index.js) — shelf title, colour
           window.ARCHIVE_AMBIENCE.universes (lore/data/ambience.js)   — emblem, backdrop
           window.CHAMPIONS[slug]          — data/champions/<slug>.js, one script
                                             tag per finished Champion (no fetch,
                                             so the page also works opened as a file)
   Rules:
   - First paint from roster.js alone. Accent colours, form chips, links and tags
     fill in as each data file arrives; the link and tag pills wait until every
     file is in.
   - One node per card, built once. Filtering sets `hidden`; switching views moves
     the nodes between the shelf grids and the flat grid. Nothing is rebuilt on a
     click or keystroke. Placeholder nodes are built the first time Finished only
     is turned off.
   - A data file that fails, or hasn't arrived after 8 seconds, is an error:
     the card stays (marked), a notice names the Champion, console.error logs it.
   - State in the URL (replaceState): ?q= role= link= tag= (repeated) view=roster fin=0.
     localStorage 'cue-roster' keeps { fin, view, folded, rail }; the URL wins when
     it says something. Scroll is saved on pagehide and restored after the cards are
     drawn on Back, Forward or reload.
   - Shelves (Universes view): one per universe in order of first appearance in
     roster.js, "Not placed in a universe yet" last. Every shelf is a full row with a
     full-width header (small shelves don't share rows).
   - The filter rail is a column at 1500px and wider, a drawer from the left below
     that, and a bottom sheet under 1000px. Drawer and sheet are modal dialogs.
   - A click (tap, Enter, Space) on a card selects that Champion: it shows in the spotlight, a
     column at 1000px and wider, a modal bottom sheet on phones. "Open sheet" there goes to the
     sheet. The card is still a link underneath, so Ctrl/middle-click opens the sheet in a new tab.
   - Theme previews and the shelf theme buttons use the Archive's player (lore/archive-music.js).
   - The Archive's shell gives the page the Archive's shell (lore/archive-shell.js:
     its backdrop layer and the music player). ARCHIVE_PAGE_ENTRY tells the shell what the
     page shows; ArchiveAmbience.refresh() redraws it. See "SPOTLIGHT" below. State in the URL
     also has pin=<slug> (the selected Champion) and form=<form id>.
   ===================================================================== */
(function () {
  'use strict';

  var ROSTER = window.ROSTER || [];
  var LINKS = window.LINKS || {};
  var TAGS = window.TAGS || {};
  window.CHAMPIONS = window.CHAMPIONS || {};

  var LOAD_TIMEOUT_MS = 8000;
  var PREFS_KEY = 'cue-roster';                 // localStorage: { fin, view, folded, rail }
  var SNAP_KEY = 'cue-roster-snapshot';         // sessionStorage: scroll + state for Back
  var VIEWS = ['universes', 'roster'];
  var DEFAULT_VIEW = 'universes';
  var UNPLACED = '_unplaced';
  var SPOTLIGHT_COLUMN = true;                  // the spotlight column (on since Phase 3; tests can switch it)

  var CARD_MIN = 148, GAP_WIDE = 14, PHONE_COLS = 3;
  var MQ_RAIL = window.matchMedia('(min-width: 1500px)');
  var MQ_WIDE = window.matchMedia('(min-width: 1000px)');

  // Colours copied from the pre-rework champions.html filter panel.
  var ROLES = [
    ['Striker', '#ff8585'], ['Blaster', '#f0894a'], ['Defender', '#6bb4ff'],
    ['Healer', '#5fd189'], ['Booster', '#c084fc'], ['Breaker', '#ffd680'],
    ['Summoner', '#5fe0c8'], ['Berserker', '#ff5757'], ['Plunderer', '#ff7eb3']
  ];
  var LINK_CATS = [
    ['morality', 'Morality', '#e0524f'], ['team', 'Team', '#4a9cf0'],
    ['universe', 'Universe', '#a66ef7'], ['species', 'Species', '#47bf77'],
    ['physiology', 'Physiology', '#e2608c'], ['mindset', 'Mindset', '#efb73f'],
    ['powertier', 'Power Tier', '#22b4cf'], ['force', 'Force', '#7477f3']
  ];
  var TAG_CAT_COLORS = {
    Movement: '#2dd4bf', Mitigation: '#60a5fa', Affliction: '#f87171',
    Empowerment: '#fbbf24', Offense: '#fb923c', Utility: '#a78bfa'
  };
  var FALLBACK_COLOR = '#8b919c';

  // ---------- DOM ----------
  var $ = function (id) { return document.getElementById(id); };
  var body = $('champion-grid');
  var shelvesEl = $('shelves');
  var flatGrid = $('flat-grid');
  var layoutEl = $('roster-layout');
  var toolbar = $('toolbar');
  var searchInput = $('search');
  var filterToggle = $('filter-toggle');
  var filterPanel = $('filter-panel');
  var filterGroups = $('filter-groups');
  var filterClose = $('filter-close');
  var findInput = $('filter-find');
  var findNone = $('filter-find-none');
  var clearBtn = $('clear-filters');
  var clearAllBtn = $('clear-everything');
  var filterCount = $('filter-count');
  var chipsEl = $('active-chips');
  var countEl = $('count');
  var totalEl = $('total');
  var noResults = $('no-results');
  var finishedBtn = $('finished-toggle');
  var viewBtns = { universes: $('view-universes'), roster: $('view-roster') };
  var notice = $('load-notice');
  var scrim = $('scrim');
  var statusEl = $('roster-status');
  var spotlightEl = $('spotlight');
  if (!body) return;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }

  // ---------- universes ----------
  var UNI = {};
  ((window.ARCHIVE_INDEX && window.ARCHIVE_INDEX.universes) || []).forEach(function (u) { UNI[u.id] = Object.assign({}, u); });
  ((window.ARCHIVE_AMBIENCE && window.ARCHIVE_AMBIENCE.universes) || []).forEach(function (u) {
    var base = UNI[u.id] || {};
    Object.keys(u).forEach(function (k) { if (u[k] != null && u[k] !== '') base[k] = u[k]; });
    UNI[u.id] = base;
  });
  function uni(id) {
    if (id === UNPLACED) return { id: UNPLACED, title: 'Not placed in a universe yet', color: FALLBACK_COLOR, letter: '?' };
    var u = UNI[id] || { id: id };
    return {
      id: id,
      title: u.title || id,
      color: u.color || FALLBACK_COLOR,
      emblem: u.emblem || '',
      backdrop: u.backdrop || '',
      focus: u.focus || 'center',
      letter: (u.title || id || '?').replace(/^the\s+/i, '').charAt(0).toUpperCase()
    };
  }

  // ---------- state ----------
  var state = { q: '', role: new Set(), link: new Set(), tag: new Set(), fin: true, view: DEFAULT_VIEW, pin: null, form: null };
  // Remembered settings change only when their own control is pressed, so opening a shared
  // link (?view=roster, ?fin=0) doesn't overwrite what this browser remembers.
  var prefs = { fin: true, view: DEFAULT_VIEW, folded: {}, rail: {} };   // folded: shelf id -> true; rail: fold key -> open
  var navType = (function () {
    try { var e = performance.getEntriesByType('navigation')[0]; return e ? e.type : 'navigate'; }
    catch (err) { return 'navigate'; }
  })();
  var restoring = navType === 'back_forward' || navType === 'reload';
  var snapshot = null;
  if (restoring) {
    try { snapshot = JSON.parse(sessionStorage.getItem(SNAP_KEY) || 'null'); } catch (err) { snapshot = null; }
  }

  function readPrefs() {
    try {
      var p = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {};
      if (typeof p.fin === 'boolean') state.fin = prefs.fin = p.fin;
      if (VIEWS.indexOf(p.view) >= 0) state.view = prefs.view = p.view;
      if (p.folded && typeof p.folded === 'object') prefs.folded = p.folded;
      if (p.rail && typeof p.rail === 'object') prefs.rail = p.rail;
    } catch (err) { /* storage blocked: defaults */ }
  }
  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ fin: prefs.fin, view: prefs.view, folded: prefs.folded, rail: prefs.rail }));
    } catch (err) {}
  }

  var STATE_KEYS = ['q', 'role', 'link', 'tag', 'fin', 'view', 'pin'];
  function applyParams(params) {
    if (params.has('q')) state.q = params.get('q');
    ['role', 'link', 'tag'].forEach(function (k) {
      params.getAll(k).forEach(function (v) { if (v) state[k].add(v); });
    });
    if (params.has('fin')) state.fin = params.get('fin') !== '0';
    if (params.has('view') && VIEWS.indexOf(params.get('view')) >= 0) state.view = params.get('view');
    if (params.get('pin')) { state.pin = params.get('pin'); state.form = params.get('form') || null; }
  }
  function stateToQuery() {
    var p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    ['role', 'link', 'tag'].forEach(function (k) { state[k].forEach(function (v) { p.append(k, v); }); });
    if (state.view !== DEFAULT_VIEW) p.set('view', state.view);
    if (!state.fin) p.set('fin', '0');
    if (state.pin) { p.set('pin', state.pin); if (state.form) p.set('form', state.form); }
    var s = p.toString();
    return s ? '?' + s : '';
  }

  readPrefs();
  (function () {
    var params = new URLSearchParams(location.search);
    var urlSays = STATE_KEYS.some(function (k) { return params.has(k); });
    // A Back to a URL with no state (replaceState refused, e.g. some file:// setups)
    // falls back to the state saved when the page was left.
    if (!urlSays && snapshot && snapshot.query) params = new URLSearchParams(snapshot.query);
    applyParams(params);
  })();

  var urlTimer = 0;
  function writeURL(now) {
    clearTimeout(urlTimer);
    var go = function () {
      var url = location.pathname + stateToQuery() + location.hash;
      try { history.replaceState(history.state, '', url); } catch (err) { /* file:// may refuse; snapshot covers Back */ }
    };
    if (now) go(); else urlTimer = setTimeout(go, 250);   // Safari caps replaceState calls; debounce typing
  }

  // ---------- entries ----------
  var entries = ROSTER.map(function (r, i) {
    return {
      r: r, index: i, slug: r.slug,
      finished: !!r.finished,
      uni: r.universe || UNPLACED,
      nameLC: String(r.name || '').toLowerCase(),
      realLC: String(r.realName || '').toLowerCase(),
      links: [], tags: [], forms: 0,
      status: r.finished ? 'loading' : 'placeholder',   // loading | ok | error | placeholder
      node: null, flag: null, formChip: null, shown: null
    };
  });

  // ---------- shelves ----------
  var shelfOrder = [];
  var shelves = {};
  entries.forEach(function (e) { if (e.uni !== UNPLACED && shelfOrder.indexOf(e.uni) < 0) shelfOrder.push(e.uni); });
  if (entries.some(function (e) { return e.uni === UNPLACED; })) shelfOrder.push(UNPLACED);

  // A url() inside a custom property resolves against the stylesheet that uses it
  // (css/), so the strip gets an absolute URL.
  function cssURL(path) {
    var abs;
    try { abs = new URL(path, document.baseURI).href; } catch (err) { abs = path; }
    return 'url("' + abs.replace(/["\\]/g, '\\$&') + '")';
  }
  // The strip is a small cut of the universe backdrop (images/backdrops/strips/<id>.webp, made by
  // tools/roster/make_strips.py around the backdrop's focus); without one, the full backdrop.
  function loadStrip(head) {
    var full = head.dataset.backdrop;
    if (!full) return;
    var strip = 'images/backdrops/strips/' + head.dataset.universe + '.webp';
    var img = new Image();
    img.onload = function () { head.style.setProperty('--ufocus', '50% 50%'); head.style.setProperty('--ubd', cssURL(strip)); };
    img.onerror = function () { head.style.setProperty('--ubd', cssURL(full)); };
    img.src = strip;
  }
  var stripObserver = ('IntersectionObserver' in window) ? new IntersectionObserver(function (list) {
    list.forEach(function (it) {
      if (!it.isIntersecting) return;
      loadStrip(it.target);
      stripObserver.unobserve(it.target);
    });
  }, { rootMargin: '300px 0px' }) : null;

  var PLAY_ICONS = '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
    '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
  function buildShelf(id) {
    var u = uni(id);
    var key = id.replace(/[^a-z0-9_-]/gi, '-');
    var sec = el('section', 'shelf');
    sec.dataset.universe = id;
    sec.setAttribute('aria-labelledby', 'shelf-t-' + key);
    sec.hidden = true;

    var head = el('div', 'shelf-head');
    head.style.setProperty('--uc', u.color);
    head.dataset.universe = id;
    if (u.backdrop) {
      head.dataset.backdrop = u.backdrop;
      head.style.setProperty('--ufocus', u.focus);
      head.classList.add('has-strip');
      if (stripObserver) stripObserver.observe(head);
      else loadStrip(head);
    }
    if (u.emblem) {
      var img = document.createElement('img');
      img.className = 'shelf-emblem';
      img.alt = '';
      img.decoding = 'async';
      img.src = u.emblem;
      head.appendChild(img);
    } else {
      var letter = el('span', 'shelf-letter', u.letter);
      letter.setAttribute('aria-hidden', 'true');
      head.appendChild(letter);
    }
    var title = el('h2', 'shelf-title', u.title);
    title.id = 'shelf-t-' + key;
    head.appendChild(title);
    var count = el('span', 'shelf-count');
    head.appendChild(count);
    // Plays the universe's main theme in the player; shelves whose universe has no track have no button.
    var ut = universeTrack(id), play = null;
    if (ut) {
      play = el('button', 'shelf-play');
      play.type = 'button';
      play.innerHTML = PLAY_ICONS;
      play.appendChild(el('span', 'shelf-play-t', u.title + ' theme'));
      play.addEventListener('click', function () { playTheme(ut); });
      head.appendChild(play);
    }
    var fold = el('button', 'shelf-fold');
    fold.type = 'button';
    fold.setAttribute('aria-label', u.title + ' shelf');
    fold.setAttribute('aria-controls', 'shelf-g-' + key);
    fold.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 6l4 4 4-4"/></svg>';
    fold.addEventListener('click', function () { setFolded(id, !prefs.folded[id]); savePrefs(); });
    head.appendChild(fold);
    sec.appendChild(head);

    var grid = el('div', 'shelf-grid card-grid');
    grid.id = 'shelf-g-' + key;
    sec.appendChild(grid);
    shelvesEl.appendChild(sec);
    shelves[id] = { id: id, u: u, section: sec, head: head, title: title, count: count, fold: fold, grid: grid, visible: 0, play: play, track: ut };
    applyFolded(shelves[id]);
  }
  function applyFolded(s) {
    var folded = !!prefs.folded[s.id];
    s.section.classList.toggle('is-folded', folded);
    s.grid.hidden = folded;
    s.fold.setAttribute('aria-expanded', folded ? 'false' : 'true');
  }
  function setFolded(id, folded) {
    if (folded) prefs.folded[id] = true; else delete prefs.folded[id];
    if (shelves[id]) applyFolded(shelves[id]);
  }
  shelfOrder.forEach(buildShelf);

  // ---------- cards ----------
  function initials(name) {
    var base = String(name || '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
    var words = base.split(/[\s\-.]+/).filter(function (w) { return w && !/^the$/i.test(w); });
    if (!words.length) words = base.split(/\s+/);
    return words.slice(0, 2).map(function (w) { return w.charAt(0); }).join('').toUpperCase();
  }

  function showInitials(imgBox, name) {
    imgBox.textContent = '';
    imgBox.appendChild(el('span', 'initials', initials(name)));
  }

  function cardLabel(e) {
    var u = uni(e.uni);
    var parts = [e.r.name, e.r.role];
    if (e.uni !== UNPLACED) parts.push(u.title);
    if (e.forms > 0) parts.push(plural(e.forms, 'more form', 'more forms'));
    return parts.join(', ');
  }

  function buildCard(e) {
    var r = e.r;
    var card;
    if (e.finished) {
      card = el('a', 'champion-card');
      card.setAttribute('href', 'champions/' + r.slug + '.html');   // new tab / copy link; a plain click selects
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', 'false');
      card.draggable = false;
    } else {
      card = el('div', 'champion-card is-placeholder');
    }
    card.dataset.slug = r.slug;
    card.dataset.role = r.role || '';
    card.dataset.name = r.name || '';
    card.dataset.universe = e.uni;

    var imgBox = el('div', 'champion-image');
    if (r.portrait) {
      var img = document.createElement('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = '';
      img.addEventListener('error', function () { showInitials(imgBox, r.name); }, { once: true });
      img.src = r.portrait;
      imgBox.appendChild(img);
    } else {
      showInitials(imgBox, r.name);
    }
    card.appendChild(imgBox);
    card.appendChild(el('div', 'champion-overlay'));

    // Small universe emblem, shown in Roster order view only (lazy, so it loads only when shown).
    var u = uni(e.uni);
    var mark = el('span', 'card-uni');
    mark.setAttribute('aria-hidden', 'true');
    mark.style.setProperty('--uc', u.color);
    if (u.emblem) {
      var em = document.createElement('img');
      em.loading = 'lazy';
      em.decoding = 'async';
      em.alt = '';
      em.src = u.emblem;
      mark.appendChild(em);
    } else {
      mark.classList.add('is-letter');
      mark.textContent = u.letter;
    }
    mark.title = u.title;
    card.appendChild(mark);

    var badge = el('div', 'role-badge', r.role || '');
    badge.dataset.role = r.role || '';
    card.appendChild(badge);

    var nm = el('div', 'champion-name');
    var m = /^(.*?)\s*\((.+)\)\s*$/.exec(r.name || '');
    if (m) {
      nm.appendChild(el('span', 'nm-main', m[1]));
      nm.appendChild(el('span', 'nm-sub', m[2]));
    } else {
      nm.appendChild(el('span', 'nm-main', r.name));
    }
    if (!e.finished) nm.appendChild(el('span', 'sr-only', ', sheet not built yet'));
    card.appendChild(nm);

    if (e.finished) {
      card.appendChild(el('div', 'accent-bar'));
      card.setAttribute('aria-label', cardLabel(e));
    } else {
      var stamp = el('span', 'coming-stamp', 'Coming later');
      stamp.setAttribute('aria-hidden', 'true');
      card.appendChild(stamp);
    }
    // The grid item is a cell holding the card.
    var cell = el('div', 'card-cell');
    cell.dataset.slug = r.slug;
    cell.appendChild(card);
    card.hidden = true;           // applyFilters decides (the card and its cell)
    cell.hidden = true;
    e.shown = false;
    e.node = card;
    e.cell = cell;
    if (e.status === 'ok') decorate(e);
    if (e.status === 'error') markError(e);
    return cell;
  }

  function containerFor(e) {
    return state.view === 'roster' ? flatGrid : shelves[e.uni].grid;
  }

  // Finished cards first (first paint); placeholders only when Finished only is off.
  (function () {
    entries.forEach(function (e) { if (e.finished) containerFor(e).appendChild(buildCard(e)); });
  })();

  var placeholdersBuilt = false;
  function ensurePlaceholders() {
    if (placeholdersBuilt) return;
    placeholdersBuilt = true;
    // Insert each placeholder before the next card already in its container, so the
    // finished nodes are never moved (focus and decoded images stay put).
    var nextIn = new Map();
    for (var i = entries.length - 1; i >= 0; i--) {
      var e = entries[i];
      var c = containerFor(e);
      if (e.cell) { nextIn.set(c, e.cell); continue; }
      c.insertBefore(buildCard(e), nextIn.get(c) || null);
      nextIn.set(c, e.cell);
    }
  }

  // Moves (never rebuilds) every built card into the container for the current view.
  function placeCards() {
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!e.cell) continue;
      var c = containerFor(e);
      c.appendChild(e.cell);
    }
  }

  totalEl.textContent = String(entries.length);

  // ---------- filtering ----------
  function passesBase(e) {        // Finished only and search
    if (state.fin && !e.finished) return false;
    var q = state.q.toLowerCase().trim();
    if (q && e.nameLC.indexOf(q) < 0 && e.realLC.indexOf(q) < 0) return false;
    return true;
  }
  function passesLinksTags(e) {
    var ok = true;
    state.link.forEach(function (v) { if (ok && e.links.indexOf(v) < 0) ok = false; });
    if (!ok) return false;
    state.tag.forEach(function (v) { if (ok && e.tags.indexOf(v) < 0) ok = false; });
    return ok;
  }
  function matches(e) {
    if (!passesBase(e)) return false;
    if (state.role.size && !state.role.has(e.r.role)) return false;
    return passesLinksTags(e);
  }

  function applyFilters() {
    if (!state.fin) ensurePlaceholders();
    var visible = 0;
    Object.keys(shelves).forEach(function (id) { shelves[id].fin = 0; shelves[id].ph = 0; });
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!e.node) continue;
      var m = matches(e);
      if (m !== e.shown) { e.node.hidden = !m; e.cell.hidden = !m; e.shown = m; }
      if (m) {
        visible++;
        if (e.finished) shelves[e.uni].fin++; else shelves[e.uni].ph++;
      }
    }
    countEl.textContent = String(visible);
    updateShelves();

    // While data files are still arriving, a link/tag filter can't be judged yet.
    var waiting = pending > 0 && (state.link.size || state.tag.size);
    noResults.hidden = !(visible === 0 && !waiting);

    var n = state.role.size + state.link.size + state.tag.size;
    filterCount.hidden = !n;
    filterCount.textContent = String(n);
    filterToggle.setAttribute('aria-label', n ? 'Filters, ' + n + ' active' : 'Filters');

    syncPills();
    updatePillCounts();
    renderChips();
    layoutShelves();
    afterFilter(waiting);
  }

  function updateShelves() {
    shelfOrder.forEach(function (id) {
      var s = shelves[id];
      s.visible = s.fin + s.ph;
      s.section.hidden = s.visible === 0;
      var txt = plural(s.fin, 'Champion') + (s.ph ? ' \u00b7 ' + s.ph + ' coming' : '');
      if (s.fin === 0 && s.ph) txt = s.ph + ' coming';
      if (s.count.textContent === txt) return;
      s.count.textContent = '';
      txt.split(/( Champions?)/).forEach(function (part) {          // phones hide the word, not the number
        if (part) s.count.appendChild(/^ Champion/.test(part) ? el('span', 'cw', part) : document.createTextNode(part));
      });
    });
  }

  // Every shelf is a full row with a full-width header, however few cards it has (Tyler,
  // 2026-12-20: shelf bars all the same size; small shelves no longer share a row).
  // The renderer only sets the column count, so the shelf grids and the flat grid line up.
  var lastCols = 0;
  function layoutShelves() {
    var w = body.clientWidth;
    if (!w) return;
    var cols = MQ_WIDE.matches ? Math.max(1, Math.floor((w + GAP_WIDE) / (CARD_MIN + GAP_WIDE))) : PHONE_COLS;
    if (cols !== lastCols) {
      body.style.setProperty('--cols', String(cols));
      lastCols = cols;
    }
  }

  // ---------- data files ----------
  var pending = 0;
  var failures = [];

  function decorate(e) {
    if (!e.node || !e.finished) return;
    var d = window.CHAMPIONS[e.slug] || {};
    if (d.colors && d.colors.accent) { e.node.style.setProperty('--accent', d.colors.accent); e.cell.style.setProperty('--accent', d.colors.accent); }
    if (e.forms > 0 && !e.formChip) {
      e.formChip = el('span', 'form-chip', '+' + plural(e.forms, 'form'));
      e.formChip.setAttribute('aria-hidden', 'true');
      e.node.appendChild(e.formChip);
    }
    e.node.setAttribute('aria-label', cardLabel(e));
  }

  function applyData(e, d) {
    e.links = Array.isArray(d.links) ? d.links.slice() : [];
    e.tags = Array.isArray(d.tags) ? d.tags.slice() : [];
    e.forms = Array.isArray(d.forms) && d.forms.length > 1 ? d.forms.length - 1 : 0;
    decorate(e);
  }

  function markError(e) {
    if (!e.node) return;
    e.node.classList.add('is-error');
    if (!e.flag) {
      e.flag = el('div', 'data-flag', 'Data missing');
      e.node.appendChild(e.flag);
    }
    e.node.title = 'This Champion\u2019s data file did not load';
    if (e.finished) e.node.setAttribute('aria-label', cardLabel(e) + ', data missing');
  }
  function clearError(e) {
    if (!e.node) return;
    e.node.classList.remove('is-error');
    if (e.flag) { e.flag.remove(); e.flag = null; }
    e.node.removeAttribute('title');
    if (e.finished) e.node.setAttribute('aria-label', cardLabel(e));
  }

  function renderNotice() {
    if (!failures.length) { notice.hidden = true; notice.textContent = ''; return; }
    notice.textContent = '';
    var names = failures.map(function (e) { return e.r.name; });
    var msg = el('span');
    msg.appendChild(document.createTextNode('Couldn\u2019t load the data for '));
    msg.appendChild(el('strong', null, names.join(', ')));
    msg.appendChild(document.createTextNode(
      '. ' + (names.length > 1 ? 'Their cards are' : 'The card is') +
      ' marked and left out of the link and tag filters.'));
    notice.appendChild(msg);
    var btn = el('button', null, 'Reload');
    btn.type = 'button';
    btn.addEventListener('click', function () { location.reload(); });
    notice.appendChild(btn);
    notice.hidden = false;
  }

  function settle(e, status, why) {
    var was = e.status;
    if (was !== 'loading' && !(was === 'error' && status === 'ok')) return;
    clearTimeout(e.timer);
    e.status = status;
    if (was === 'loading') pending--;
    if (status === 'ok') {
      applyData(e, window.CHAMPIONS[e.slug]);
      if (was === 'error') {                 // arrived after the timeout
        failures = failures.filter(function (f) { return f !== e; });
        clearError(e);
        renderNotice();
        console.info('[champions] ' + e.slug + ': data arrived late; card restored.');
      }
    } else {
      failures.push(e);
      markError(e);
      renderNotice();
      console.error('[champions] ' + e.r.name + ' (data/champions/' + e.slug + '.js): ' + why);
    }
    spotDataChanged(e);
    if (pending === 0 || was === 'error') {
      buildDataPills();
      applyFilters();
      onSettled();
    }
  }

  function loadData() {
    entries.forEach(function (e) {
      if (!e.finished) return;
      if (window.CHAMPIONS[e.slug]) { e.status = 'ok'; applyData(e, window.CHAMPIONS[e.slug]); return; }
      pending++;
      var s = document.createElement('script');
      s.src = 'data/champions/' + e.slug + '.js';
      s.async = true;
      s.addEventListener('load', function () {
        if (window.CHAMPIONS[e.slug]) settle(e, 'ok');
        else settle(e, 'error', 'the file loaded but did not define CHAMPIONS[\'' + e.slug + '\']');
      });
      s.addEventListener('error', function () { settle(e, 'error', 'the file could not be loaded'); });
      e.timer = setTimeout(function () { settle(e, 'error', 'no data after ' + (LOAD_TIMEOUT_MS / 1000) + ' seconds'); }, LOAD_TIMEOUT_MS);
      document.body.appendChild(s);
    });
  }

  // ---------- filter rail ----------
  // Groups: Roles, then Mechanic tags (6 categories), then Links (8 categories).
  // Every group and category folds (a button with aria-expanded); sections start open,
  // categories folded; the choice is remembered in prefs.rail.
  var pillIndex = { role: {}, link: {}, tag: {} };   // value -> button
  var pillColor = { role: {}, link: {}, tag: {} };   // value -> colour (chips copy it)
  var folds = [];                                    // { key, btn, body, wrap, defOpen, activeEl, cat, values }

  function makePill(cat, value, color) {
    var b = el('button', 'filter-pill');
    b.type = 'button';
    b.dataset.value = value;
    b.dataset.category = cat;
    b.style.setProperty('--tc', color);
    b.appendChild(el('span', 'pill-label', value));
    var n = el('span', 'pill-n');
    n.setAttribute('aria-hidden', 'true');
    b.appendChild(n);
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      if (state[cat].has(value)) state[cat].delete(value); else state[cat].add(value);
      changed();
    });
    pillIndex[cat][value] = b;
    pillColor[cat][value] = color;
    return b;
  }

  function isOpen(f) {
    if (findText) return true;
    return Object.prototype.hasOwnProperty.call(prefs.rail, f.key) ? !!prefs.rail[f.key] : f.defOpen;
  }
  function applyFold(f) {
    var open = isOpen(f);
    f.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    f.body.hidden = !open;
    f.wrap.classList.toggle('is-open', open);
  }

  // A foldable block: section (level 'sec') or category (level 'cat').
  function makeFold(level, key, label, color, defOpen, extra) {
    var wrap = el('div', level === 'sec' ? 'filter-sec' : 'filter-cat');
    if (color) wrap.style.setProperty('--tc', color);
    var btn = el('button', 'fold-head');
    btn.type = 'button';
    var id = 'fold-' + key.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    btn.setAttribute('aria-controls', id);
    var chev = el('span', 'fold-chev');
    chev.setAttribute('aria-hidden', 'true');
    chev.innerHTML = '<svg viewBox="0 0 16 16" focusable="false"><path d="M4 6l4 4 4-4"/></svg>';
    btn.appendChild(chev);
    btn.appendChild(el('span', 'fold-label', label));
    if (extra) btn.appendChild(extra);
    var active = el('span', 'fold-active');
    btn.appendChild(active);
    wrap.appendChild(btn);
    var bodyEl = el('div', level === 'sec' ? 'filter-sec-body' : 'filter-pills');
    bodyEl.id = id;
    wrap.appendChild(bodyEl);
    var f = { key: key, btn: btn, body: bodyEl, wrap: wrap, defOpen: defOpen, activeEl: active, level: level, label: label };
    btn.addEventListener('click', function () {
      if (findText) return;                    // everything stays open while the find box has text
      prefs.rail[key] = !isOpen(f);
      applyFold(f);
      savePrefs();
    });
    folds.push(f);
    applyFold(f);
    return f;
  }

  var secs = {};
  var dataLoadingEl = null;
  function buildPanel() {
    filterGroups.textContent = '';
    folds = [];
    var roles = makeFold('sec', 'sec:role', 'Roles', null, true);
    roles.cat = 'role';
    var pills = el('div', 'filter-pills');
    pills.dataset.category = 'role';
    ROLES.forEach(function (r) { pills.appendChild(makePill('role', r[0], r[1])); });
    roles.body.appendChild(pills);
    filterGroups.appendChild(roles.wrap);
    secs.role = roles;

    secs.tag = makeFold('sec', 'sec:tag', 'Mechanic tags', '#fbbf24', true);
    secs.tag.cat = 'tag';
    filterGroups.appendChild(secs.tag.wrap);
    secs.link = makeFold('sec', 'sec:link', 'Links', '#c4b5fd', true);
    secs.link.cat = 'link';
    filterGroups.appendChild(secs.link.wrap);
    dataLoadingEl = el('p', 'filter-loading', 'Loading links and tags\u2026');
    secs.tag.body.appendChild(dataLoadingEl);
  }

  function categoryFold(cat, key, label, color, values) {
    var cnt = el('span', 'fold-count', String(values.length));
    cnt.setAttribute('aria-hidden', 'true');
    var f = makeFold('cat', key, label, color, false, cnt);
    f.cat = cat;
    f.body.dataset.category = cat;
    f.btn.setAttribute('aria-label', label + ', ' + plural(values.length, cat === 'tag' ? 'tag' : 'link'));
    values.forEach(function (v) { f.body.appendChild(makePill(cat, v, color)); });
    return f;
  }

  function buildDataPills() {
    // Drop the old category folds (a late file can add links), keep the section folds.
    folds = folds.filter(function (f) { return f.level === 'sec'; });
    pillIndex.link = {}; pillIndex.tag = {};
    secs.tag.body.textContent = '';
    secs.link.body.textContent = '';

    // Tags: every tag in data/tags.js, in its order, grouped by category.
    var tagCats = [];
    var tagsByCat = {};
    Object.keys(TAGS).forEach(function (t) {
      var c = TAGS[t].category || 'Other';
      if (!tagsByCat[c]) { tagsByCat[c] = []; tagCats.push(c); }
      tagsByCat[c].push(t);
    });
    tagCats.forEach(function (c) {
      var f = categoryFold('tag', 'tag:' + c, c, TAG_CAT_COLORS[c] || FALLBACK_COLOR, tagsByCat[c]);
      secs.tag.body.appendChild(f.wrap);
    });

    // Links: only those some finished Champion carries, by category, in data/links.js order.
    var carried = new Set();
    entries.forEach(function (e) { if (e.status === 'ok') e.links.forEach(function (l) { carried.add(l); }); });
    var linkKeys = Object.keys(LINKS);
    LINK_CATS.forEach(function (c) {
      var vals = linkKeys.filter(function (k) { return LINKS[k].category === c[0] && carried.has(k); });
      if (!vals.length) return;
      var f = categoryFold('link', 'link:' + c[0], c[1], c[2], vals);
      f.wrap.dataset.linkCat = c[0];
      secs.link.body.appendChild(f.wrap);
    });
    var unknown = Array.from(carried).filter(function (k) { return !LINKS[k] || !LINK_CATS.some(function (c) { return c[0] === LINKS[k].category; }); });
    if (unknown.length) {
      var fu = categoryFold('link', 'link:other', 'Other', FALLBACK_COLOR, unknown);
      secs.link.body.appendChild(fu.wrap);
    }
    if (findText) applyFind();
  }

  function syncPills() {
    ['role', 'link', 'tag'].forEach(function (cat) {
      Object.keys(pillIndex[cat]).forEach(function (v) {
        var b = pillIndex[cat][v];
        var on = state[cat].has(v);
        if (b.classList.contains('active') !== on) {
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
      });
    });
    folds.forEach(function (f) {
      var n = 0;
      if (f.level === 'sec') n = state[f.cat] ? state[f.cat].size : 0;
      else f.body.querySelectorAll('.filter-pill.active').forEach(function () { n++; });
      var txt = n ? String(n) : '';
      if (f.activeEl.textContent !== txt) f.activeEl.textContent = txt;
      var label = (f.level === 'cat' ? f.btn.getAttribute('aria-label') || f.label : f.label).replace(/, \d+ active$/, '');
      if (f.level === 'sec') f.btn.setAttribute('aria-label', label + (n ? ', ' + n + ' active' : ''));
      else f.btn.setAttribute('aria-label', label + (n ? ', ' + n + ' active' : ''));
    });
  }

  // How many Champions each pill would leave, given the other filters.
  // Roles match any: a role pill counts that role among Champions passing everything but roles.
  // Links and tags match all: a pill counts Champions passing everything that also carry it.
  function updatePillCounts() {
    var roleN = {}, linkN = {}, tagN = {};
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!passesBase(e) || !passesLinksTags(e)) continue;
      roleN[e.r.role] = (roleN[e.r.role] || 0) + 1;
      if (state.role.size && !state.role.has(e.r.role)) continue;
      for (var j = 0; j < e.links.length; j++) linkN[e.links[j]] = (linkN[e.links[j]] || 0) + 1;
      for (var k = 0; k < e.tags.length; k++) tagN[e.tags[k]] = (tagN[e.tags[k]] || 0) + 1;
    }
    var maps = { role: roleN, link: linkN, tag: tagN };
    ['role', 'link', 'tag'].forEach(function (cat) {
      Object.keys(pillIndex[cat]).forEach(function (v) {
        var b = pillIndex[cat][v];
        var on = state[cat].has(v);
        var n = maps[cat][v] || 0;
        var nEl = b.lastChild;
        var txt = on ? '' : String(n);
        if (nEl.textContent !== txt) nEl.textContent = txt;
        var zero = !on && n === 0;
        if (b.classList.contains('is-zero') !== zero) b.classList.toggle('is-zero', zero);
        var label = on ? v : v + ', ' + plural(n, 'Champion');
        if (b.getAttribute('aria-label') !== label) b.setAttribute('aria-label', label);
      });
    });
  }

  // "Find a role, link or tag…": narrows the pills and opens every group while it has text.
  var findText = '';
  function applyFind() {
    var q = findText.toLowerCase();
    var any = false;
    folds.forEach(function (f) { applyFold(f); });
    ['role', 'link', 'tag'].forEach(function (cat) {
      Object.keys(pillIndex[cat]).forEach(function (v) {
        var hit = !q || v.toLowerCase().indexOf(q) >= 0;
        pillIndex[cat][v].hidden = !hit;
        if (hit) any = true;
      });
    });
    folds.forEach(function (f) {
      var hidden = false;
      if (q) hidden = !f.body.querySelector('.filter-pill:not([hidden])');
      f.wrap.hidden = hidden;
    });
    findNone.hidden = !q || any;
  }

  function renderChips() {
    chipsEl.textContent = '';
    ['role', 'link', 'tag'].forEach(function (cat) {
      state[cat].forEach(function (value) {
        var chip = el('button', 'chip');
        chip.type = 'button';
        chip.dataset.category = cat;
        chip.dataset.value = value;
        chip.setAttribute('aria-label', 'Remove filter: ' + value);
        var tc = pillColor[cat][value];
        if (!tc && cat === 'link' && LINKS[value]) {
          var lc = LINK_CATS.filter(function (c) { return c[0] === LINKS[value].category; })[0];
          if (lc) tc = lc[2];
        }
        if (!tc && cat === 'tag' && TAGS[value]) tc = TAG_CAT_COLORS[TAGS[value].category];
        chip.style.setProperty('--tc', tc || FALLBACK_COLOR);
        chip.appendChild(document.createTextNode(value + ' '));
        var x = el('span', 'x', '\u00d7');
        x.setAttribute('aria-hidden', 'true');
        chip.appendChild(x);
        chip.addEventListener('click', function () { state[cat].delete(value); changed(); });
        chipsEl.appendChild(chip);
      });
    });
  }

  // Screen-reader count: announced a moment after the last change, never on first paint.
  var statusTimer = 0;
  function announce() {
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () {
      statusEl.textContent = plural(+countEl.textContent, 'Champion') + ' shown';
    }, 700);
  }

  function changed(typing) {
    applyFilters();
    writeURL(!typing);
    announce();
  }

  function setFinished(on) {
    state.fin = on;
    finishedBtn.classList.toggle('on', on);
    finishedBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function setView(v, quiet) {
    if (VIEWS.indexOf(v) < 0) v = DEFAULT_VIEW;
    var moved = state.view !== v;
    state.view = v;
    VIEWS.forEach(function (k) { viewBtns[k].setAttribute('aria-pressed', k === v ? 'true' : 'false'); });
    document.documentElement.classList.toggle('view-roster', v === 'roster');
    shelvesEl.hidden = v === 'roster';
    flatGrid.hidden = v !== 'roster';
    if (moved) placeCards();
    if (!quiet) { prefs.view = v; savePrefs(); writeURL(true); layoutShelves(); }
  }

  // ---------- drawer and bottom sheet (modal dialogs) ----------
  var railMode = '';
  var openerEl = null;
  var INERT_WHEN_OPEN = [document.querySelector('.skip-link'), document.querySelector('.site-bar'), document.querySelector('.page-header'), toolbar, $('main'), spotlightEl];
  function currentMode() { return MQ_RAIL.matches ? 'rail' : (MQ_WIDE.matches ? 'drawer' : 'sheet'); }
  function isDialogOpen() { return filterPanel.classList.contains('open'); }

  function setRailMode() {
    var m = currentMode();
    if (m === railMode) return;
    if (isDialogOpen()) closeFilters(m !== 'rail');
    railMode = m;
    layoutEl.dataset.rail = m;
    filterPanel.dataset.mode = m;
    if (m === 'rail') {
      filterPanel.removeAttribute('role');
      filterPanel.removeAttribute('aria-modal');
      filterPanel.hidden = false;
    } else {
      filterPanel.hidden = true;           // closed drawer / sheet: out of the tab order
    }
  }

  function openFilters() {
    if (railMode === 'rail' || isDialogOpen()) return;
    openerEl = document.activeElement && document.activeElement !== document.body ? document.activeElement : filterToggle;
    filterPanel.hidden = false;
    filterPanel.setAttribute('role', 'dialog');
    filterPanel.setAttribute('aria-modal', 'true');
    void filterPanel.offsetWidth;          // so the slide-in transition runs
    filterPanel.classList.add('open');
    scrim.hidden = false;
    document.documentElement.classList.add('dialog-open');
    INERT_WHEN_OPEN.forEach(function (n) { if (n) n.inert = true; });
    filterToggle.setAttribute('aria-expanded', 'true');
    filterClose.focus({ preventScroll: true });
  }

  function closeFilters(noFocus) {
    if (!isDialogOpen()) return;
    filterPanel.classList.remove('open');
    filterPanel.removeAttribute('role');
    filterPanel.removeAttribute('aria-modal');
    if (railMode !== 'rail') filterPanel.hidden = true;
    scrim.hidden = true;
    document.documentElement.classList.remove('dialog-open');
    INERT_WHEN_OPEN.forEach(function (n) { if (n) n.inert = false; });
    filterToggle.setAttribute('aria-expanded', 'false');
    var back = openerEl && document.contains(openerEl) && !openerEl.closest('[hidden]') ? openerEl : filterToggle;
    openerEl = null;
    if (!noFocus) back.focus({ preventScroll: true });
  }

  function focusables(root) {
    return Array.prototype.filter.call(
      root.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      function (n) { return !n.disabled && !n.closest('[hidden]') && n.offsetParent !== null; });
  }

  document.addEventListener('keydown', function (ev) {
    if (!isDialogOpen()) return;
    if (ev.key === 'Escape') { ev.preventDefault(); closeFilters(); return; }
    if (ev.key === 'Tab') {                 // keep focus inside the open drawer / sheet
      var list = focusables(filterPanel);
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (ev.shiftKey && (document.activeElement === first || !filterPanel.contains(document.activeElement))) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && (document.activeElement === last || !filterPanel.contains(document.activeElement))) { ev.preventDefault(); first.focus(); }
    }
  });

  // ---------- sticky toolbar and side panels ----------
  // On phones the toolbar wraps to two rows and only the second (search + Filters) sticks:
  // the bar's sticky top is pulled up by the height of the first row.
  var rootStyle = document.documentElement.style;
  function measureToolbar() {
    var inner = toolbar.firstElementChild;
    var search = toolbar.querySelector('.search-wrap');
    var hide = 0;
    if (!MQ_WIDE.matches) {
      var padTop = parseFloat(getComputedStyle(inner).paddingTop) || 0;
      hide = Math.max(0, Math.round(search.offsetTop - padTop));
    }
    rootStyle.setProperty('--tb-hide', hide + 'px');
    rootStyle.setProperty('--tb-h', (toolbar.offsetHeight - hide) + 'px');
    measureHeader();
  }
  // How much of the site bar and the page header is still on screen above the stuck toolbar (the side panels shrink by it).
  var hdrTick = false;
  function measureHeader() {
    var hide = parseFloat(rootStyle.getPropertyValue('--tb-hide')) || 0;
    var top = toolbar.getBoundingClientRect().top + hide;
    rootStyle.setProperty('--hdr-rest', Math.max(0, Math.round(top)) + 'px');
  }
  window.addEventListener('scroll', function () {
    if (hdrTick) return;
    hdrTick = true;
    requestAnimationFrame(function () { hdrTick = false; measureHeader(); });
  }, { passive: true });

  function setSpotlightColumn(on) {
    SPOTLIGHT_COLUMN = !!on;
    layoutEl.classList.toggle('has-spotlight', SPOTLIGHT_COLUMN);
    syncSpotVisible();
    layoutShelves();
  }

  function onResize() { setRailMode(); spotModeChanged(); measureToolbar(); layoutShelves(); measurePill(); }
  window.addEventListener('resize', onResize);
  if ('ResizeObserver' in window) new ResizeObserver(function () { layoutShelves(); }).observe(body);

  // ---------- events ----------
  searchInput.value = state.q;
  searchInput.addEventListener('input', function () { state.q = searchInput.value; changed(true); });
  finishedBtn.addEventListener('click', function () { setFinished(!state.fin); prefs.fin = state.fin; savePrefs(); changed(); });
  viewBtns.universes.addEventListener('click', function () { setView('universes'); });
  viewBtns.roster.addEventListener('click', function () { setView('roster'); });
  filterToggle.addEventListener('click', function () { if (isDialogOpen()) closeFilters(); else openFilters(); });
  filterClose.addEventListener('click', function () { closeFilters(); });
  scrim.addEventListener('click', function () { if (sheetOpen) unpin(); else closeFilters(); });
  clearBtn.addEventListener('click', function () {
    state.role.clear(); state.link.clear(); state.tag.clear();
    changed();
  });
  clearAllBtn.addEventListener('click', function () {
    state.q = ''; searchInput.value = '';
    state.role.clear(); state.link.clear(); state.tag.clear();
    changed();
    searchInput.focus();
  });
  findInput.addEventListener('input', function () { findText = findInput.value.trim(); applyFind(); });

  // ---------- scroll on Back / Forward / reload ----------
  var userScrolled = false;
  ['wheel', 'touchmove', 'keydown', 'mousedown'].forEach(function (t) {
    window.addEventListener(t, function () { userScrolled = true; }, { passive: true, once: true });
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // While restoring, scroll anchoring is off: the link and tag pills and the accent/forms arrive
  // after the first restore, and Chrome would otherwise move the page to follow the cards.
  if (restoring && snapshot) rootStyle.overflowAnchor = 'none';
  function restoreScroll() {
    if (snapshot && typeof snapshot.y === 'number' && !userScrolled) window.scrollTo(0, snapshot.y);
  }
  function onSettled() {
    if (restoring) restoreScroll();
    if (restoring) requestAnimationFrame(function () { rootStyle.overflowAnchor = ''; });
    restoring = false;
  }
  window.addEventListener('pagehide', function () {
    try {
      sessionStorage.setItem(SNAP_KEY, JSON.stringify({ y: window.scrollY, query: stateToQuery() }));
    } catch (err) {}
  });

  // ====================== SPOTLIGHT (Phase 3) ======================
  // What it shows: the selected Champion, else the first visible one ('auto'). A click, tap, Enter or
  // Space on a card selects it (so does a form tab): the backdrop becomes that Champion's and focus
  // moves into the panel, so the next Tab is Open sheet. Hover and focus change nothing. Selecting
  // another card moves the selection; Esc, the × or the filters hiding it clear it. On phones the
  // panel is a modal bottom sheet. The panel is not a live region. In the code the selected
  // Champion is `pinned` (its name in the URL, ?pin=).
  var FOLLOW_MS = 1500;
  var AMB = window.ARCHIVE_AMBIENCE || {};
  var AIX = window.ARCHIVE_INDEX || {};
  var MQ_TOUCH = window.matchMedia('(hover: none)');
  var bySlug = {};
  entries.forEach(function (e) { bySlug[e.slug] = e; });
  var spot = { e: null, source: 'auto' };   // what the panel shows; source: auto | pin
  var pinned = null;                         // the selected entry
  var formIx = 0;                            // the form shown (index into the data file's forms)
  var mechOpen = null;                       // the Mechanics category listed under its button
  var sheetOpen = false, sheetOpener = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dataOf(e) { return (e && e.status === 'ok' && window.CHAMPIONS[e.slug]) || null; }
  function formsOf(e) { var d = dataOf(e); return d && Array.isArray(d.forms) && d.forms.length > 1 ? d.forms : null; }
  function formId(e, i) { var fs = formsOf(e); return fs && i > 0 && fs[i] ? fs[i].id : null; }
  function trackById(id) { return id ? ((AMB.tracks || []).filter(function (t) { return t.id === id; })[0] || null) : null; }
  // the theme for a form: its own when it has one, else the Champion's (as on the sheet); null = not added yet
  function themeOf(e, i) {
    var d = dataOf(e); if (!d) return null;
    var f = formsOf(e) && formsOf(e)[i];
    return (i > 0 && f && f.theme) ? trackById(f.theme) : trackById(d.theme);
  }
  function archivePageOf(e) {
    return (AIX.pages || []).filter(function (p) {
      return p.type === 'character' && p.champion === 'champions/' + e.slug + '.html' && p.status === 'built';
    })[0] || null;
  }
  function releaseBadge(d) {
    var r = (d && d.release) || {};
    if (!r.version) return '';
    var today = new Date().toISOString().slice(0, 10), txt, cls = 'sp-badge sp-release';
    if (r.version === 'v1.0.0') txt = 'Launch \u00b7 v1.0.0';
    else if (!r.date || r.date > today) { txt = 'Coming in ' + r.version; cls += ' is-upcoming'; }
    else txt = 'Added in ' + r.version;
    return '<span class="' + cls + '">' + esc(txt) + '</span>';
  }
  function nameHTML(name) {
    var m = /^(.*?)\s*\((.+)\)\s*$/.exec(name || '');
    return m ? '<span class="nm-main">' + esc(m[1]) + '</span> <span class="nm-sub">' + esc(m[2]) + '</span>'
             : '<span class="nm-main">' + esc(name) + '</span>';
  }
  function creditHTML(path) {
    if (!path) return '';
    return window.IMAGE_CREDIT ? window.IMAGE_CREDIT.html(path, { none: 'sp-uncredited' })
                               : '<span class="cr-none sp-uncredited">Artist uncredited</span>';
  }
  function tagCategories() {
    var cats = [];
    Object.keys(TAGS).forEach(function (t) { var c = TAGS[t].category || 'Other'; if (cats.indexOf(c) < 0) cats.push(c); });
    return cats;
  }
  function linkColor(l) {
    var lc = LINKS[l] && LINK_CATS.filter(function (c) { return c[0] === LINKS[l].category; })[0];
    return lc ? lc[2] : FALLBACK_COLOR;
  }

  // ---------- the panel ----------
  function renderSpot(keepFocus) {
    var key = null;
    if (keepFocus && spotlightEl.contains(document.activeElement)) key = document.activeElement.getAttribute('data-k');
    var e = spot.e;
    spotlightEl.classList.toggle('is-pinned', !!pinned);
    if (!e) {
      spotlightEl.innerHTML = '<div class="sp-empty"><p class="sp-empty-t">No Champion to show</p>' +
        '<p>Nothing matches the search and filters.</p></div>';
      return;
    }
    var r = e.r, d = dataOf(e), u = uni(e.uni), fs = formsOf(e);
    if (!fs || formIx >= fs.length) formIx = 0;
    var f = fs ? fs[formIx] : null;
    var name = (f && formIx > 0 && f.name) || r.name;
    var portrait = (f && formIx > 0 && f.portrait) || r.portrait || (d && d.portrait) || '';
    var loading = e.finished && e.status === 'loading';
    var h = [];

    // 1. portrait, credit and ×
    h.push('<div class="sp-art">');
    if (portrait) h.push('<img src="' + esc(portrait) + '" alt="' + esc(name) + '" decoding="async">');
    else h.push('<span class="sp-initials" aria-hidden="true">' + esc(initials(r.name)) + '</span>');
    h.push('<button type="button" class="sp-close" data-act="unpin" data-k="close" aria-label="Close ' + esc(r.name) + '" title="Close (Esc)">\u00d7</button>');
    if (portrait) h.push('<p class="sp-credit">' + creditHTML(portrait) + '</p>');
    h.push('</div>');
    if (spot.source === 'auto' && !pinned) {
      h.push('<p class="sp-hint">' + (MQ_TOUCH.matches ? 'Tap' : 'Click') + ' a Champion to see them here.' + '</p>');
    }
    h.push('<div class="sp-body">');

    // 2. form tabs (they select)
    if (fs) {
      h.push('<div class="sp-forms" role="group" aria-label="Forms">');
      fs.forEach(function (x, i) {
        var label = i === 0 ? 'Base form' : (x.short || x.name);
        var acc = (x.colors && x.colors.accent) || (d.colors && d.colors.accent) || '#ff5b5b';
        h.push('<button type="button" class="sp-form" data-act="form" data-form="' + i + '" data-k="form-' + i + '" aria-pressed="' + (i === formIx) + '" style="--fa:' + esc(acc) + '">' + esc(label) + '</button>');
      });
      h.push('</div>');
    }

    // 3. name, real name, badges
    h.push('<h2 class="sp-name" tabindex="-1" data-k="name">' + nameHTML(name) + '</h2>');
    var real = (d && d.realName) || r.realName;
    if (real) h.push('<p class="sp-real">' + esc(real) + '</p>');
    h.push('<div class="sp-badges"><span class="sp-badge sp-role" data-role="' + esc(r.role || '') + '">' + esc(r.role || '') + '</span>');
    if (e.uni !== UNPLACED) {
      h.push('<span class="sp-badge sp-uni" style="--uc:' + esc(u.color) + '">' +
        (u.emblem ? '<img src="' + esc(u.emblem) + '" alt="" decoding="async">' : '<span class="sp-uni-l" aria-hidden="true">' + esc(u.letter) + '</span>') +
        esc(u.title) + '</span>');
    }
    if (d) h.push(releaseBadge(d));
    if (!e.finished) h.push('<span class="sp-badge sp-coming">Coming later</span>');
    h.push('</div>');

    // 4. Open sheet / Archive (stuck to the bottom of the phone sheet)
    if (e.finished) {
      var ap = archivePageOf(e);
      var fid = formId(e, formIx);
      h.push('<div class="sp-actions">' +
        '<a class="sp-open" data-k="open" href="champions/' + esc(e.slug) + '.html' + (fid ? '#form-' + esc(fid) : '') + '">Open sheet <span aria-hidden="true">\u2192</span></a>' +
        (ap ? '<a class="sp-archive" data-k="archive" href="' + esc(ap.path) + '">Read in The Archive <span aria-hidden="true">\u2192</span></a>'
            : '<span class="sp-noarchive">Archive page not written yet</span>') + '</div>');
    } else {
      h.push('<p class="sp-ph">This Champion\u2019s sheet hasn\u2019t been built yet.</p>');
    }
    if (e.status === 'error') h.push('<p class="sp-error">This Champion\u2019s data file didn\u2019t load.</p>');

    // 5. tagline
    if (d && d.bio && d.bio.tagline) h.push('<p class="sp-tagline">' + esc(d.bio.tagline) + '</p>');
    else if (loading) h.push('<div class="sp-skel" aria-hidden="true"><i></i><i></i><i></i></div>');

    if (d) {
      // 6. Theme box: Preview with its bar, then Play Champion theme (Keep playing during a preview)
      var t = themeOf(e, formIx);
      h.push('<section class="sp-theme' + (t ? '' : ' is-empty') + '" aria-label="Theme">' +
        '<div class="sp-eyebrow">Theme</div>' +
        '<div class="sp-theme-title">' + esc(t ? t.title : name + ' theme') + '</div>' +
        (t && t.original ? '<div class="sp-theme-og">Original: \u201c' + esc(t.original) + '\u201d</div>' : '') +
        (t ? '<div class="sp-theme-by">' + esc([t.by, t.work].filter(Boolean).join(' \u00b7 ') + (t.year ? ' (' + t.year + ')' : '')) + '</div>'
           : '<div class="sp-theme-by">Not added yet</div>') +
        (t ? '<div class="sp-pv"><button type="button" class="sp-pv-btn" data-act="preview" data-k="preview">' +
               '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
               '<svg class="i-stop" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>' +
               '<span class="sp-pv-act">Preview</span></button>' +
               '<span class="sp-bar" aria-hidden="true"><i></i></span><span class="sp-time" aria-hidden="true"></span></div>' +
             '<button type="button" class="sp-theme-btn" data-act="theme" data-k="theme">' + PLAY_ICONS +
               '<span class="sp-theme-act">Play Champion theme</span></button>' +
             '<div class="sp-theme-note"></div>' : '') +
        '</section>');

      // 7. link pills
      if (d.links && d.links.length) {
        h.push('<div class="sp-sec"><h3 class="sp-h">Links</h3><div class="sp-links">');
        d.links.forEach(function (l) {
          var href = LINKS[l] && LINKS[l].href;
          h.push(href ? '<a class="sp-link" href="' + esc(href) + '" style="--tc:' + esc(linkColor(l)) + '">' + esc(l) + '</a>'
                      : '<span class="sp-link" style="--tc:' + FALLBACK_COLOR + '">' + esc(l) + '</span>');
        });
        h.push('</div></div>');
      }

      // 8. Mechanics: one button per tag category (with its count); pressing lists its tags
      var tags = d.tags || [];
      h.push('<div class="sp-sec"><h3 class="sp-h">Mechanics</h3><div class="sp-mech">');
      tagCategories().forEach(function (c) {
        var n = tags.filter(function (t) { return (TAGS[t] && TAGS[t].category) === c; }).length;
        h.push('<button type="button" class="sp-mcat" data-act="mech" data-cat="' + esc(c) + '" data-k="mech-' + esc(c) + '"' +
          ' aria-expanded="' + (mechOpen === c) + '" aria-controls="sp-mlist"' + (n ? '' : ' disabled') +
          ' style="--tc:' + esc(TAG_CAT_COLORS[c] || FALLBACK_COLOR) + '"><span>' + esc(c) + '</span><b>' + n + '</b></button>');
      });
      h.push('</div><ul class="sp-mlist" id="sp-mlist"' + (mechOpen ? '' : ' hidden') + '>');
      if (mechOpen) tags.filter(function (t) { return (TAGS[t] && TAGS[t].category) === mechOpen; })
        .forEach(function (t) { h.push('<li style="--tc:' + esc(TAG_CAT_COLORS[mechOpen] || FALLBACK_COLOR) + '">' + esc(t) + '</li>'); });
      h.push('</ul></div>');
    } else if (loading) {
      h.push('<div class="sp-skel sp-skel--box" aria-hidden="true"><i></i><i></i></div>');
    }
    h.push('</div>');

    var acc0 = (f && formIx > 0 && f.colors && f.colors.accent) || (d && d.colors && d.colors.accent) || '#ff5b5b';
    spotlightEl.style.setProperty('--ac', acc0);
    spotlightEl.innerHTML = h.join('');
    spotlightEl.scrollTop = 0;
    renderTheme();
    if (key) { var back = spotlightEl.querySelector('[data-k="' + key + '"]'); if (back) back.focus({ preventScroll: true }); }
  }

  // The Theme box is a remote for the Archive's music player, like the sheet's: the theme plays there.
  // Preview is a ~30 s taste in the player's third channel; it goes on when another Champion is
  // selected or the phone sheet closes (the card's bars and the player's pill show it).
  var PREVIEW_S = 30, queued = null, pvTimer = 0;
  function player(fn) { if (window.ArchiveMusic) fn(window.ArchiveMusic); else queued = fn; }   // pressed before it loaded
  function playTheme(id) {                   // on the sheet too: press again to pause
    player(function (M) {
      var st = M.state();
      if (st.playing && st.track === id) M.pause(); else M.pick(id);
    });
  }
  function previewing() { var M = window.ArchiveMusic; return (M && M.state().preview) || null; }
  function tickPreview() {
    var pv = previewing(), t = themeOf(spot.e, formIx), mine = !!(pv && t && pv.track === t.id);
    var bar = spotlightEl.querySelector('.sp-bar i'), time = spotlightEl.querySelector('.sp-time');
    if (bar) bar.style.transform = 'scaleX(' + (mine ? Math.min(1, pv.time / pv.seconds) : 0).toFixed(4) + ')';
    var s = mine ? Math.floor(pv.time) : 0;
    var txt = mine ? '0:' + (s < 10 ? '0' : '') + s : PREVIEW_S + ' seconds';
    if (time && time.textContent !== txt) time.textContent = txt;
    if (!pv) { clearInterval(pvTimer); pvTimer = 0; }
    else if (!pvTimer) pvTimer = setInterval(tickPreview, 100);
  }
  // The equaliser bars on the card whose theme (any form's) is previewing.
  var pvSlug = null, barsOn = null;
  function markPreview() {
    var pv = previewing(), hit = null;
    if (pv) {
      var plays = function (e) {
        var n = (formsOf(e) || [1]).length;
        for (var i = 0; i < n; i++) { var t = themeOf(e, i); if (t && t.id === pv.track) return true; }
        return false;
      };
      hit = pvSlug && plays(bySlug[pvSlug]) ? bySlug[pvSlug] : entries.filter(plays)[0] || null;
    }
    if (hit === barsOn) return;
    if (barsOn && barsOn.bars) { barsOn.bars.remove(); barsOn.bars = null; }
    barsOn = hit;
    if (hit) {
      hit.bars = el('span', 'card-bars');
      hit.bars.setAttribute('aria-hidden', 'true');
      for (var k = 0; k < 4; k++) hit.bars.appendChild(el('i'));
      hit.node.appendChild(hit.bars);
    }
  }
  function markShelves(st) {
    shelfOrder.forEach(function (id) {
      var s = shelves[id];
      if (!s.play) return;
      var isCur = st && st.track === s.track, on = !!(isCur && st.playing), missing = !!(isCur && st.missing);
      s.play.classList.toggle('is-playing', on);
      s.play.disabled = missing;
      s.play.setAttribute('aria-label', missing ? s.u.title + ' theme: audio file not found' : (on ? 'Pause ' : 'Play ') + s.u.title + ' theme');
      s.play.title = missing ? 'Audio file not found' : (on ? 'Pause' : 'Plays in the music player (bottom right)');
    });
  }
  function renderTheme() {
    var btn = spotlightEl.querySelector('.sp-theme-btn');
    if (!btn) return;
    var t = themeOf(spot.e, formIx), M = window.ArchiveMusic, st = M && M.state ? M.state() : null;
    var isCur = !!(t && st && st.track === t.id), on = isCur && st.playing, missing = isCur && st.missing;
    var box = btn.closest('.sp-theme');
    var pv = !!(t && st && st.preview && st.preview.track === t.id);
    var lost = missing || !!(t && st && st.previewMissing === t.id);      // the player's copy, or the preview's
    var act = pv ? 'Keep playing in the player' : on ? 'Pause' : 'Play Champion theme';
    box.classList.toggle('is-playing', !!on);
    box.classList.toggle('is-previewing', pv);
    box.classList.toggle('is-missing', lost);
    btn.disabled = !!missing;
    btn.querySelector('.sp-theme-act').textContent = act;
    btn.setAttribute('aria-label', on ? 'Pause ' + t.title : act + ': ' + t.title);
    var pb = box.querySelector('.sp-pv-btn');
    pb.disabled = !!missing;                 // a preview that failed can be tried again
    pb.querySelector('.sp-pv-act').textContent = pv ? 'Stop preview' : 'Preview';
    pb.setAttribute('aria-label', (pv ? 'Stop preview: ' : 'Preview, ' + PREVIEW_S + ' seconds: ') + t.title);
    tickPreview();
    btn.title = on ? '' : 'Plays in the music player (bottom right), and keeps playing on the sheet and in The Archive';
    var note = box.querySelector('.sp-theme-note');
    if (note) note.textContent = lost ? 'Audio file not found' : (on ? 'Playing in the music player' : '');
  }
  function themeClick() {
    var t = themeOf(spot.e, formIx), pv = previewing();
    if (!t) return;
    if (pv && pv.track === t.id) { window.ArchiveMusic.pick(t.id, pv.at); return; }     // keep playing from here
    playTheme(t.id);                         // plays this theme (Follow page off), as on the sheet
  }
  function previewClick() {
    var t = themeOf(spot.e, formIx);
    if (!t) return;
    pvSlug = spot.e.slug;
    player(function (M) { M.preview(t.id, { seconds: PREVIEW_S }); });
  }
  document.addEventListener('archive:music', function () {
    if (queued && window.ArchiveMusic) { var fn = queued; queued = null; fn(window.ArchiveMusic); }
    renderTheme();
    markPreview();
    markShelves(window.ArchiveMusic ? window.ArchiveMusic.state() : null);
    if (previewing()) tickPreview();
    measurePill();
  });

  function markCards() {
    entries.forEach(function (e) {
      if (!e.cell) return;
      var isSpot = spot.e === e, isPin = pinned === e;
      if (e.cell.classList.contains('is-spot') !== isSpot) e.cell.classList.toggle('is-spot', isSpot);
      if (e.cell.classList.contains('is-pin') !== isPin) e.cell.classList.toggle('is-pin', isPin);
      if (e.finished && e.node.getAttribute('aria-pressed') !== String(isPin)) e.node.setAttribute('aria-pressed', String(isPin));
    });
  }

  function setSpot(e, source) {
    if (pinned) return;
    if (spot.e === e && spot.source === source) return;
    var same = spot.e === e;
    spot = { e: e, source: source };
    if (!same) { formIx = 0; mechOpen = null; }
    renderSpot(same);
    markCards();
  }

  // ---------- select / clear ----------
  function pin(e, opts) {
    opts = opts || {};
    var same = spot.e === e;
    pinned = e;
    spot = { e: e, source: 'pin' };
    if (opts.form != null) formIx = opts.form; else if (!same) formIx = 0;
    if (!same) mechOpen = null;
    state.pin = e.slug;
    state.form = formId(e, formIx);
    renderSpot();
    markCards();
    if (!opts.quiet) writeURL(true);
    refreshAmbience();
    if (!MQ_WIDE.matches) openSheet(opts.opener, opts.restore);
    else if (!opts.restore) {
      var target = (opts.focusKey && spotlightEl.querySelector('[data-k="' + opts.focusKey + '"]')) || spotlightEl.querySelector('.sp-name');
      if (target) target.focus({ preventScroll: true });
    }
  }
  function unpin(opts) {
    opts = opts || {};
    if (!pinned) return;
    var e = pinned;
    var focusWasIn = spotlightEl.contains(document.activeElement);
    pinned = null;
    state.pin = null; state.form = null;
    if (sheetOpen) closeSheet();
    spot = { e: null, source: 'auto' };
    autoSpot();                              // back to the first visible Champion
    markCards();
    writeURL(true);
    refreshAmbience();
    if (opts.noFocus && !focusWasIn) return;
    var there = e.finished && e.shown && !e.cell.closest('[hidden]');
    (there ? e.node : $('main')).focus({ preventScroll: !there });
  }

  // ---------- the phone's bottom sheet (a modal dialog, like the filter sheet) ----------
  var INERT_FOR_SHEET = [document.querySelector('.skip-link'), document.querySelector('.site-bar'), document.querySelector('.page-header'), toolbar, $('main'), filterPanel];
  function syncSpotVisible() { spotlightEl.hidden = MQ_WIDE.matches ? !SPOTLIGHT_COLUMN : !sheetOpen; }
  function openSheet(opener, restore) {
    sheetOpener = opener || null;
    if (!sheetOpen) {
      sheetOpen = true;
      syncSpotVisible();
      spotlightEl.setAttribute('role', 'dialog');
      spotlightEl.setAttribute('aria-modal', 'true');
      void spotlightEl.offsetWidth;          // so the slide-up transition runs
      spotlightEl.classList.add('is-sheet', 'open');
      scrim.hidden = false;
      document.documentElement.classList.add('dialog-open');
      INERT_FOR_SHEET.forEach(function (n) { if (n) n.inert = true; });
    }
    spotlightEl.setAttribute('aria-label', 'Champion spotlight: ' + (pinned ? pinned.r.name : ''));
    var nm = spotlightEl.querySelector('.sp-name');
    if (nm) nm.focus({ preventScroll: true });
  }
  function closeSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;
    spotlightEl.classList.remove('is-sheet', 'open');
    spotlightEl.removeAttribute('role');
    spotlightEl.removeAttribute('aria-modal');
    spotlightEl.setAttribute('aria-label', 'Champion spotlight');
    scrim.hidden = true;
    document.documentElement.classList.remove('dialog-open');
    INERT_FOR_SHEET.forEach(function (n) { if (n) n.inert = false; });
    syncSpotVisible();
  }
  // Crossing into phone widths while pinned: unpin quietly. Out of them with the sheet open: the
  // panel goes back to its column, still pinned.
  var lastWide = MQ_WIDE.matches;
  function spotModeChanged() {
    var wide = MQ_WIDE.matches;
    if (wide === lastWide) return;
    lastWide = wide;
    if (wide && sheetOpen) closeSheet();
    else if (!wide && pinned) unpin({ noFocus: true });
    syncSpotVisible();
  }

  // ---------- what the panel shows when nothing is pinned ----------
  // The first visible Champion in view order (shelves in order, then roster order), finished first.
  function firstVisible() {
    var list = [];
    if (state.view === 'roster') list = entries;
    else shelfOrder.forEach(function (id) {
      if (prefs.folded[id]) return;
      entries.forEach(function (e) { if (e.uni === id) list.push(e); });
    });
    var ph = null;
    for (var i = 0; i < list.length; i++) {
      if (!list[i].shown) continue;
      if (list[i].finished) return list[i];
      if (!ph) ph = list[i];
    }
    return ph;
  }
  function autoSpot() {
    if (pinned) return;
    if (spot.e && spot.e.shown) return;
    var f = firstVisible();
    spot = { e: null, source: 'auto' };
    setSpot(f, 'auto');
    if (!f) renderSpot();
  }
  function afterFilter(waiting) {
    if (!spotReady) return;
    // While data files are still arriving, a link/tag filter can't be judged yet.
    restorePin(waiting);
    if (!waiting) {
      if (pinned && !pinned.shown) unpin({ noFocus: true });
      autoSpot();
    }
    curPageUni = pageUniverse();
    scheduleFollow();
    refreshAmbience();
  }
  // A data file arrived (or failed): redraw the panel if it shows that Champion; a form asked
  // for in the URL (?pin=&form=) is picked once its data file is in.
  var pendingForm = null;
  function spotDataChanged(e) {
    if (pendingForm && pinned === e && e.status === 'ok') {
      var want = pendingForm;
      pendingForm = null;
      formIx = formIndex(e, want);
      state.form = formId(e, formIx);
      refreshAmbience();
    }
    if (spot.e === e) renderSpot(true);
  }
  function formIndex(e, id) {
    var fs = formsOf(e), ix = 0;
    if (fs && id) fs.forEach(function (x, i) { if (x.id === id) ix = i; });
    return ix;
  }
  // ?pin=<slug>&form=<id> (Back from a sheet, a shared link): pinned without moving focus. While the
  // link/tag filters wait on data files, it waits too, rather than being dropped as hidden.
  var toRestore = state.pin ? { slug: state.pin, form: state.form } : null;
  function restorePin(waiting) {
    if (!toRestore) return;
    var p = bySlug[toRestore.slug];
    if (p && !p.shown && waiting) return;
    var want = toRestore.form;
    toRestore = null;
    if (!p || !p.shown) { state.pin = null; state.form = null; writeURL(true); return; }
    var fi = formIndex(p, want);
    if (want && !fi && p.status === 'loading') pendingForm = want;
    pin(p, { form: fi, restore: true, quiet: true });
    if (pendingForm) state.form = want;     // keep it in the URL until the data file picks it
  }

  // ---------- events ----------
  // A plain click (or Enter, or Space) on a card selects it. Ctrl, Shift, Cmd or middle-click is left to
  // the browser: the card is a link, so the sheet opens in a new tab or window.
  function pick(card) {
    var e = bySlug[card.dataset.slug];
    if (!e) return;
    if (pinned === e && MQ_WIDE.matches) { var nm = spotlightEl.querySelector('.sp-name'); if (nm) nm.focus({ preventScroll: true }); return; }
    pin(e);
  }
  body.addEventListener('click', function (ev) {
    var card = ev.target.closest ? ev.target.closest('.champion-card') : null;
    if (!card || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    pick(card);
  });
  body.addEventListener('keydown', function (ev) {
    if (ev.key !== ' ' || !ev.target.matches || !ev.target.matches('a.champion-card')) return;
    ev.preventDefault();                     // Space would scroll the page
    if (!ev.repeat) pick(ev.target);
  });
  spotlightEl.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'unpin') { unpin(); return; }
    if (act === 'theme') { themeClick(); return; }
    if (act === 'preview') { previewClick(); return; }
    if (act === 'mech') {
      var c = b.getAttribute('data-cat');
      mechOpen = mechOpen === c ? null : c;
      renderSpot(true);
      return;
    }
    if (act === 'form') {
      var i = +b.getAttribute('data-form');
      var e = spot.e;
      if (!e) return;
      if (pinned !== e) { pin(e, { form: i, focusKey: 'form-' + i }); return; }
      formIx = i;
      state.form = formId(e, i);
      renderSpot(true);
      writeURL(true);
      refreshAmbience();
    }
  });
  var siteMenu = document.querySelector('.site-menu');
  document.addEventListener('keydown', function (ev) {
    if (!pinned || isDialogOpen()) return;
    if (ev.key === 'Escape') {
      if (siteMenu && siteMenu.open) return;                    // Esc closes the site bar's menu first (js/site-page.js)
      var a = document.activeElement;
      if (a && a.tagName === 'INPUT' && a.value) return;        // Esc clears the search box first
      ev.preventDefault(); unpin(); return;
    }
    if (ev.key === 'Tab' && sheetOpen) {                         // keep focus inside the open sheet
      var list = focusables(spotlightEl);
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (ev.shiftKey && (document.activeElement === first || !spotlightEl.contains(document.activeElement))) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && (document.activeElement === last || !spotlightEl.contains(document.activeElement))) { ev.preventDefault(); first.focus(); }
    }
  });

  // ---------- backdrop and music (lore/archive-shell.js: lore/archive-ambience.js + archive-music.js) ----------
  // ARCHIVE_PAGE_ENTRY tells the Archive's layer what this page is. universe draws the backdrop:
  // the pinned Champion's (their own backdrop wins, form-aware), else the one universe every visible
  // Champion shares, else Multiversal; it follows search at once. track is what Follow page plays:
  // the universe theme when the filter pills leave finished Champions of one universe, else
  // Multiversal; search never changes it, and a change waits FOLLOW_MS after the last filter click.
  // champion is the selected slug only, never the first visible one the panel shows by default.
  var curPageUni = 'multiversal';
  function hasBackdrop(id) { return !!(UNI[id] && UNI[id].backdrop); }
  function pageUniverse() {
    var one = null;
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!e.shown) continue;
      if (e.uni === UNPLACED) return 'multiversal';
      if (one === null) one = e.uni; else if (one !== e.uni) return 'multiversal';
    }
    return one || 'multiversal';
  }
  function backdropUniverse() {
    if (pinned && pinned.uni !== UNPLACED && hasBackdrop(pinned.uni)) return pinned.uni;
    return curPageUni;
  }
  function musicUniverse() {
    var one = null;
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!e.finished) continue;
      if (state.role.size && !state.role.has(e.r.role)) continue;
      if (!passesLinksTags(e)) continue;
      if (e.uni === UNPLACED) return 'multiversal';
      if (one === null) one = e.uni; else if (one !== e.uni) return 'multiversal';
    }
    return one || 'multiversal';
  }
  function universeTrack(id) { return (UNI[id] && UNI[id].track) || null; }
  function wantedTrack() { return universeTrack(musicUniverse()) || universeTrack('multiversal'); }
  var trackNow = null, followTimer = 0, filtersTouched = false, lastPillSig = null;
  function pillSig() { return ['role', 'link', 'tag'].map(function (k) { return Array.from(state[k]).sort().join('\u0001'); }).join('\u0002'); }
  function scheduleFollow() {
    var sig = pillSig();
    var clicked = lastPillSig !== null && sig !== lastPillSig;
    lastPillSig = sig;
    if (clicked) filtersTouched = true;
    var t = wantedTrack();
    if (t === trackNow) { clearTimeout(followTimer); followTimer = 0; return; }
    if (!filtersTouched) { trackNow = t; return; }        // the page's own state (URL, data arriving): no wait
    if (clicked || !followTimer) {
      clearTimeout(followTimer);
      followTimer = setTimeout(function () {
        followTimer = 0;
        var w = wantedTrack();
        if (w !== trackNow) { trackNow = w; refreshAmbience(); }
      }, FOLLOW_MS);
    }
  }
  var lastAmbKey = null;
  function formDetail() {
    return pinned && pinned.finished ? { champion: pinned.slug, form: formId(pinned, formIx), url: location.href } : null;
  }
  function refreshAmbience() {
    var key = [backdropUniverse(), pinned ? pinned.slug : '', pinned ? formId(pinned, formIx) || '' : '', trackNow].join('|');
    if (key === lastAmbKey) return;
    lastAmbKey = key;
    window.ARCHIVE_FORM = formDetail();                  // read by lore/archive-ambience.js when it loads
    var A = window.ArchiveAmbience;
    if (A && A.refresh) A.refresh(window.ARCHIVE_FORM);
  }
  window.ARCHIVE_PAGE_ENTRY = function (rel) {
    if (rel !== 'champions.html') return null;
    return { type: 'roster', id: 'champions', title: 'Champions', universe: backdropUniverse(), track: trackNow,
             champion: pinned && pinned.finished ? pinned.slug : null };
  };
  // The roster isn't part of the Archive's seamless page swapping (its own listeners would keep
  // running on the Archive page, and Back would lose the roster's scroll): Archive links load normally.
  window.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a[href]') : null;
    var S = window.ArchiveShell;
    if (a && S && S.inScope && S.inScope(a.href)) a.setAttribute('data-no-swap', '');
  }, true);

  // The spotlight stops above the music pill (bottom right), however tall the pill is.
  var pillRetry = 0;
  function measurePill() {
    var p = document.querySelector('.axm-pill');
    if (!p || !p.getClientRects().length) return;
    // Until lore/archive-ambience.css has loaded the pill isn't fixed yet (it sits at the end of the
    // page): keep the CSS default and look again shortly.
    if (getComputedStyle(p).position !== 'fixed') {
      clearTimeout(pillRetry);
      pillRetry = setTimeout(measurePill, 150);
      return;
    }
    var top = p.getBoundingClientRect().top;
    var room = Math.max(0, Math.round(window.innerHeight - top + 8 - 14));   // 8px clear of it
    rootStyle.setProperty('--pill-room', room + 'px');
  }

  var spotReady = false;
  function startSpotlight() {
    spotReady = true;
    markShelves(null);
    renderSpot();
    applyFilters();               // runs afterFilter: restores ?pin=, picks the first visible, glue
  }

  // ---------- go ----------
  setRailMode();
  if (MQ_RAIL.addEventListener) {
    MQ_RAIL.addEventListener('change', onResize);
    MQ_WIDE.addEventListener('change', onResize);
  }
  buildPanel();
  setFinished(state.fin);
  setView(state.view, true);
  setSpotlightColumn(SPOTLIGHT_COLUMN);
  measureToolbar();
  loadData();
  applyFilters();
  startSpotlight();
  writeURL(true);
  if (restoring) restoreScroll();
  if (pending === 0) { buildDataPills(); applyFilters(); onSettled(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureToolbar);

  // Test hook. Read-only apart from setSpotlightColumn (the Phase 2 layout tests switch the
  // spotlight column off and on).
  window.__ROSTER_PAGE__ = {
    state: function () {
      return { q: state.q, role: Array.from(state.role), link: Array.from(state.link), tag: Array.from(state.tag), fin: state.fin, view: state.view };
    },
    pending: function () { return pending; },
    entries: function () {
      return entries.map(function (e) {
        return { slug: e.slug, finished: e.finished, role: e.r.role, universe: e.uni, links: e.links.slice(), tags: e.tags.slice(), forms: e.forms, status: e.status, built: !!e.node };
      });
    },
    failures: function () { return failures.map(function (e) { return e.slug; }); },
    shelves: function () {
      return shelfOrder.map(function (id) {
        var s = shelves[id];
        return { id: id, title: s.u.title, visible: s.visible, fin: s.fin, ph: s.ph, hidden: s.section.hidden, folded: !!prefs.folded[id] };
      });
    },
    layout: function () { return { cols: lastCols, rail: railMode, spotlight: layoutEl.classList.contains('has-spotlight') }; },
    setSpotlightColumn: setSpotlightColumn,
    spot: function () {
      return { slug: spot.e ? spot.e.slug : null, source: spot.source, pinned: pinned ? pinned.slug : null,
               form: spot.e ? formId(spot.e, formIx) : null, sheet: sheetOpen };
    },
    ambience: function () { return { entry: window.ARCHIVE_PAGE_ENTRY('champions.html'), followWaiting: !!followTimer, pageUniverse: curPageUni }; }
  };
})();
