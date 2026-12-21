/* =====================================================================
   champions.html renderer (Champions page rework)
   Plan: Project doc claude/champions-page-rework.md ("How the renderer draws",
   "Design (target)"). Phase 1: generator at parity. Phase 2: layout.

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
     roster.js, "Not placed in a universe yet" last. At 1000px and wider a shelf with
     fewer cards than a row spans only its own cards (two columns at least) and the
     next small shelf sits beside it; order never changes.
   - The filter rail is a column at 1500px and wider, a drawer from the left below
     that, and a bottom sheet under 1000px. Drawer and sheet are modal dialogs.
   - The spotlight column (Phase 3) is behind one switch, SPOTLIGHT_COLUMN, off here.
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
  var SPOTLIGHT_COLUMN = false;                 // Phase 3 turns this on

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
  var state = { q: '', role: new Set(), link: new Set(), tag: new Set(), fin: true, view: DEFAULT_VIEW };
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

  var STATE_KEYS = ['q', 'role', 'link', 'tag', 'fin', 'view'];
  function applyParams(params) {
    if (params.has('q')) state.q = params.get('q');
    ['role', 'link', 'tag'].forEach(function (k) {
      params.getAll(k).forEach(function (v) { if (v) state[k].add(v); });
    });
    if (params.has('fin')) state.fin = params.get('fin') !== '0';
    if (params.has('view') && VIEWS.indexOf(params.get('view')) >= 0) state.view = params.get('view');
  }
  function stateToQuery() {
    var p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    ['role', 'link', 'tag'].forEach(function (k) { state[k].forEach(function (v) { p.append(k, v); }); });
    if (state.view !== DEFAULT_VIEW) p.set('view', state.view);
    if (!state.fin) p.set('fin', '0');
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
  var stripObserver = ('IntersectionObserver' in window) ? new IntersectionObserver(function (list) {
    list.forEach(function (it) {
      if (!it.isIntersecting) return;
      var head = it.target;
      if (head.dataset.backdrop) head.style.setProperty('--ubd', cssURL(head.dataset.backdrop));
      stripObserver.unobserve(head);
    });
  }, { rootMargin: '300px 0px' }) : null;

  function buildShelf(id) {
    var u = uni(id);
    var key = id.replace(/[^a-z0-9_-]/gi, '-');
    var sec = el('section', 'shelf');
    sec.dataset.universe = id;
    sec.setAttribute('aria-labelledby', 'shelf-t-' + key);
    sec.hidden = true;

    var head = el('div', 'shelf-head');
    head.style.setProperty('--uc', u.color);
    if (u.backdrop) {
      head.dataset.backdrop = u.backdrop;
      head.style.setProperty('--ufocus', u.focus);
      head.classList.add('has-strip');
      if (stripObserver) stripObserver.observe(head);
      else head.style.setProperty('--ubd', cssURL(u.backdrop));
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
    shelves[id] = { id: id, u: u, section: sec, head: head, title: title, count: count, fold: fold, grid: grid, visible: 0 };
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
      card.setAttribute('href', 'champions/' + r.slug + '.html');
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
    card.hidden = true;           // applyFilters decides
    e.shown = false;
    e.node = card;
    if (e.status === 'ok') decorate(e);
    if (e.status === 'error') markError(e);
    return card;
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
      if (e.node) { nextIn.set(c, e.node); continue; }
      c.insertBefore(buildCard(e), nextIn.get(c) || null);
      nextIn.set(c, e.node);
    }
  }

  // Moves (never rebuilds) every built card into the container for the current view.
  function placeCards() {
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!e.node) continue;
      var c = containerFor(e);
      c.appendChild(e.node);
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
      if (m !== e.shown) { e.node.hidden = !m; e.shown = m; }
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
  }

  function updateShelves() {
    shelfOrder.forEach(function (id) {
      var s = shelves[id];
      s.visible = s.fin + s.ph;
      s.section.hidden = s.visible === 0;
      var txt = plural(s.fin, 'Champion') + (s.ph ? ' \u00b7 ' + s.ph + ' coming' : '');
      if (s.fin === 0 && s.ph) txt = s.ph + ' coming';
      if (s.count.textContent !== txt) s.count.textContent = txt;
      s.title.title = s.u.title + ': ' + txt;
    });
  }

  // Small shelves share a row: on the card grid's own columns, a shelf with fewer cards
  // than a row spans only its own cards (two columns at least, so its header fits).
  var lastCols = 0;
  function layoutShelves() {
    var w = body.clientWidth;
    if (!w) return;
    var wide = MQ_WIDE.matches;
    var cols = wide ? Math.max(1, Math.floor((w + GAP_WIDE) / (CARD_MIN + GAP_WIDE))) : PHONE_COLS;
    if (cols !== lastCols) {
      body.style.setProperty('--cols', String(cols));
      lastCols = cols;
    }
    shelfOrder.forEach(function (id) {
      var s = shelves[id];
      var span = Math.max(s.visible, 2);
      var packed = wide && cols >= 4 && span < cols && s.visible > 0;
      if (s.section.classList.contains('is-packed') !== packed) s.section.classList.toggle('is-packed', packed);
      var want = packed ? String(span) : '';
      if (s.section.style.getPropertyValue('--span') !== want) {
        if (packed) s.section.style.setProperty('--span', want); else s.section.style.removeProperty('--span');
      }
    });
  }

  // ---------- data files ----------
  var pending = 0;
  var failures = [];

  function decorate(e) {
    if (!e.node || !e.finished) return;
    var d = window.CHAMPIONS[e.slug] || {};
    if (d.colors && d.colors.accent) e.node.style.setProperty('--accent', d.colors.accent);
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
  var INERT_WHEN_OPEN = [document.querySelector('.skip-link'), document.querySelector('.page-header'), toolbar, $('roster'), spotlightEl];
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
  // How much of the page header is still on screen above the stuck toolbar (the side panels shrink by it).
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
    var show = !!on;
    layoutEl.classList.toggle('has-spotlight', show);
    spotlightEl.hidden = !show;
    layoutShelves();
  }

  function onResize() { setRailMode(); measureToolbar(); layoutShelves(); }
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
  scrim.addEventListener('click', function () { closeFilters(); });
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
  writeURL(true);
  if (restoring) restoreScroll();
  if (pending === 0) { buildDataPills(); applyFilters(); onSettled(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureToolbar);

  // Test hook. Read-only apart from setSpotlightColumn, which the Phase 2 renders use to
  // check the reserved spotlight column before Phase 3 turns it on.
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
        return { id: id, title: s.u.title, visible: s.visible, fin: s.fin, ph: s.ph, hidden: s.section.hidden, packed: s.section.classList.contains('is-packed'), folded: !!prefs.folded[id] };
      });
    },
    layout: function () { return { cols: lastCols, rail: railMode, spotlight: layoutEl.classList.contains('has-spotlight') }; },
    setSpotlightColumn: setSpotlightColumn
  };
})();
