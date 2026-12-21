/* =====================================================================
   champions.html renderer (Champions page rework, Phase 1: generator at parity)
   Plan: Project doc claude/champions-page-rework.md ("How the renderer draws").

   Reads:  window.ROSTER (data/roster.js)  — order, name, role, portrait, finished
           window.LINKS  (data/links.js)   — link categories
           window.TAGS   (data/tags.js)    — tag categories and order
           window.CHAMPIONS[slug]          — data/champions/<slug>.js, one script
                                             tag per finished Champion (no fetch,
                                             so the page also works opened as a file)
   Rules:
   - First paint from roster.js alone. Links and tags fill in as each data file
     arrives; the link and tag pills wait until every file is in.
   - One node per card, built once. Filtering sets `hidden`; nothing is rebuilt
     on a click or keystroke. Placeholder nodes are built the first time
     Finished only is turned off.
   - A data file that fails, or hasn't arrived after 8 seconds, is an error:
     the card stays (marked), a notice names the Champion, console.error logs it.
   - State in the URL (replaceState): ?q= role= link= tag= (repeated) view= fin=0.
     Finished only and view are also remembered (localStorage 'cue-roster');
     the URL wins when it says something. Scroll is saved on pagehide and
     restored after the cards are drawn on Back, Forward or reload.
   Phase 1 has no view switch yet (flat grid in roster order); `view` is kept
   in the state so links and Back keep it for Phase 2.
   ===================================================================== */
(function () {
  'use strict';

  var ROSTER = window.ROSTER || [];
  var LINKS = window.LINKS || {};
  var TAGS = window.TAGS || {};
  window.CHAMPIONS = window.CHAMPIONS || {};

  var LOAD_TIMEOUT_MS = 8000;
  var PREFS_KEY = 'cue-roster';                 // localStorage: { fin, view }
  var SNAP_KEY = 'cue-roster-snapshot';         // sessionStorage: scroll + state for Back
  var VIEWS = ['universes', 'roster'];
  var DEFAULT_VIEW = 'universes';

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
  var grid = $('champion-grid');
  var searchInput = $('search');
  var filterToggle = $('filter-toggle');
  var filterPanel = $('filter-panel');
  var clearBtn = $('clear-filters');
  var filterCount = $('filter-count');
  var chipsEl = $('active-chips');
  var countEl = $('count');
  var totalEl = $('total');
  var noResults = $('no-results');
  var finishedBtn = $('finished-toggle');
  var notice = $('load-notice');
  if (!grid) return;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // ---------- state ----------
  var state = { q: '', role: new Set(), link: new Set(), tag: new Set(), fin: true, view: DEFAULT_VIEW };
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
      if (typeof p.fin === 'boolean') state.fin = p.fin;
      if (VIEWS.indexOf(p.view) >= 0) state.view = p.view;
    } catch (err) { /* storage blocked: defaults */ }
  }
  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify({ fin: state.fin, view: state.view })); } catch (err) {}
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

  // ---------- entries and cards ----------
  var entries = ROSTER.map(function (r, i) {
    return {
      r: r, index: i, slug: r.slug,
      finished: !!r.finished,
      nameLC: String(r.name || '').toLowerCase(),
      realLC: String(r.realName || '').toLowerCase(),
      links: [], tags: [],
      status: r.finished ? 'loading' : 'placeholder',   // loading | ok | error | placeholder
      node: null, flag: null, shown: null
    };
  });
  var bySlug = {};
  entries.forEach(function (e) { bySlug[e.slug] = e; });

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
    var badge = el('div', 'role-badge', r.role || '');
    badge.dataset.role = r.role || '';
    card.appendChild(badge);
    var nm = el('div', 'champion-name', r.name);
    if (!e.finished) nm.appendChild(el('span', 'sr-only', ', sheet not built yet'));
    card.appendChild(nm);
    card.hidden = true;           // applyFilters decides
    e.shown = false;
    e.node = card;
    if (e.status === 'error') markError(e);
    return card;
  }

  // Finished cards first (first paint); placeholders only when Finished only is off.
  var frag = document.createDocumentFragment();
  entries.forEach(function (e) { if (e.finished) frag.appendChild(buildCard(e)); });
  grid.appendChild(frag);

  var placeholdersBuilt = false;
  function ensurePlaceholders() {
    if (placeholdersBuilt) return;
    placeholdersBuilt = true;
    // Insert each placeholder before the next card already in the grid, so the
    // finished nodes are never moved (focus and decoded images stay put).
    var nextNode = null;
    for (var i = entries.length - 1; i >= 0; i--) {
      var e = entries[i];
      if (e.node) { nextNode = e.node; continue; }
      grid.insertBefore(buildCard(e), nextNode);
      nextNode = e.node;
    }
  }

  totalEl.textContent = String(entries.length);

  // ---------- filtering ----------
  function matches(e) {
    if (state.fin && !e.finished) return false;
    var q = state.q.toLowerCase().trim();
    if (q && e.nameLC.indexOf(q) < 0 && e.realLC.indexOf(q) < 0) return false;
    if (state.role.size && !state.role.has(e.r.role)) return false;
    var ok = true;
    state.link.forEach(function (v) { if (ok && e.links.indexOf(v) < 0) ok = false; });
    if (!ok) return false;
    state.tag.forEach(function (v) { if (ok && e.tags.indexOf(v) < 0) ok = false; });
    return ok;
  }

  function applyFilters() {
    if (!state.fin) ensurePlaceholders();
    var visible = 0;
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!e.node) continue;
      var m = matches(e);
      if (m !== e.shown) { e.node.hidden = !m; e.shown = m; }
      if (m) visible++;
    }
    countEl.textContent = String(visible);
    // While data files are still arriving, a link/tag filter can't be judged yet.
    var waiting = pending > 0 && (state.link.size || state.tag.size);
    noResults.style.display = visible === 0 && !waiting ? 'block' : 'none';

    var n = state.role.size + state.link.size + state.tag.size;
    filterCount.style.display = n ? 'inline-block' : 'none';
    filterCount.textContent = String(n);

    syncPills();
    renderChips();
  }

  // ---------- data files ----------
  var pending = 0;
  var failures = [];

  function applyData(e, d) {
    e.links = Array.isArray(d.links) ? d.links.slice() : [];
    e.tags = Array.isArray(d.tags) ? d.tags.slice() : [];
    if (d.colors && d.colors.accent && e.node) e.node.style.setProperty('--accent', d.colors.accent);
  }

  function markError(e) {
    if (!e.node) return;
    e.node.classList.add('is-error');
    if (!e.flag) {
      e.flag = el('div', 'data-flag', 'Data missing');
      e.node.appendChild(e.flag);
    }
    e.node.title = 'This Champion\u2019s data file did not load';
  }
  function clearError(e) {
    if (!e.node) return;
    e.node.classList.remove('is-error');
    if (e.flag) { e.flag.remove(); e.flag = null; }
    e.node.removeAttribute('title');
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

  // ---------- filter panel ----------
  var pillIndex = { role: {}, link: {}, tag: {} };   // value -> button
  var pillColor = { role: {}, link: {}, tag: {} };   // value -> colour (chips copy it)

  function makePill(cat, value, color, colouredPill) {
    var b = el('button', 'filter-pill' + (colouredPill ? ' fc' : ''), value);
    b.type = 'button';
    b.dataset.value = value;
    if (colouredPill) b.style.setProperty('--tc', color);
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      if (state[cat].has(value)) state[cat].delete(value); else state[cat].add(value);
      changed();
    });
    pillIndex[cat][value] = b;
    pillColor[cat][value] = color;
    return b;
  }

  function makeGroup(label, cat, color, attrs) {
    var g = el('div', 'filter-group' + (color ? ' fc' : ''));
    if (color) g.style.setProperty('--tc', color);
    if (attrs) Object.keys(attrs).forEach(function (k) { g.setAttribute(k, attrs[k]); });
    g.appendChild(el('div', 'filter-label', label));
    var pills = el('div', 'filter-pills');
    pills.dataset.category = cat;
    g.appendChild(pills);
    return { group: g, pills: pills };
  }

  var dataGroupsEl = null;
  function buildPanel() {
    filterPanel.textContent = '';
    var roles = makeGroup('Roles', 'role', null);
    ROLES.forEach(function (r) { roles.pills.appendChild(makePill('role', r[0], r[1], true)); });
    filterPanel.appendChild(roles.group);
    dataGroupsEl = el('div', 'filter-data-groups');
    dataGroupsEl.appendChild(el('div', 'filter-loading', 'Loading links and tags\u2026'));
    filterPanel.appendChild(dataGroupsEl);
  }

  function buildDataPills() {
    pillIndex.link = {}; pillIndex.tag = {};
    var frag = document.createDocumentFragment();

    // Links: only those some finished Champion carries, by category, in data/links.js order.
    var carried = new Set();
    entries.forEach(function (e) { if (e.status === 'ok') e.links.forEach(function (l) { carried.add(l); }); });
    var linkKeys = Object.keys(LINKS);
    LINK_CATS.forEach(function (c) {
      var vals = linkKeys.filter(function (k) { return LINKS[k].category === c[0] && carried.has(k); });
      if (!vals.length) return;
      var g = makeGroup(c[1] + ' Links', 'link', c[2], { 'data-link-cat': c[0] });
      vals.forEach(function (v) { g.pills.appendChild(makePill('link', v, c[2], false)); });
      frag.appendChild(g.group);
    });
    var unknown = Array.from(carried).filter(function (k) { return !LINKS[k] || !LINK_CATS.some(function (c) { return c[0] === LINKS[k].category; }); });
    if (unknown.length) {
      var gu = makeGroup('Other Links', 'link', FALLBACK_COLOR, { 'data-link-cat': 'other' });
      unknown.forEach(function (v) { gu.pills.appendChild(makePill('link', v, FALLBACK_COLOR, false)); });
      frag.appendChild(gu.group);
    }

    // Tags: every tag in data/tags.js, in its order, grouped by category.
    var tagCats = [];
    var tagsByCat = {};
    Object.keys(TAGS).forEach(function (t) {
      var c = TAGS[t].category || 'Other';
      if (!tagsByCat[c]) { tagsByCat[c] = []; tagCats.push(c); }
      tagsByCat[c].push(t);
    });
    tagCats.forEach(function (c) {
      var color = TAG_CAT_COLORS[c] || FALLBACK_COLOR;
      var g = makeGroup(c + ' Tags', 'tag', color, { 'data-tag-cat': c });
      tagsByCat[c].forEach(function (v) { g.pills.appendChild(makePill('tag', v, color, false)); });
      frag.appendChild(g.group);
    });

    dataGroupsEl.textContent = '';
    dataGroupsEl.appendChild(frag);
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
        if (tc) { chip.classList.add('fc'); chip.style.setProperty('--tc', tc); }
        chip.appendChild(document.createTextNode(value + ' '));
        var x = el('span', 'x', '\u00d7');
        x.setAttribute('aria-hidden', 'true');
        chip.appendChild(x);
        chip.addEventListener('click', function () { state[cat].delete(value); changed(); });
        chipsEl.appendChild(chip);
      });
    });
  }

  function changed(typing) {
    applyFilters();
    writeURL(!typing);
  }

  function setPanelOpen(open) {
    filterPanel.classList.toggle('open', open);
    filterToggle.classList.toggle('active', open);
    filterToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function setFinished(on) {
    state.fin = on;
    finishedBtn.classList.toggle('on', on);
    finishedBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  // ---------- events ----------
  searchInput.value = state.q;
  searchInput.addEventListener('input', function () { state.q = searchInput.value; changed(true); });
  finishedBtn.addEventListener('click', function () { setFinished(!state.fin); savePrefs(); changed(); });
  filterToggle.setAttribute('aria-controls', 'filter-panel');
  filterToggle.addEventListener('click', function () { setPanelOpen(!filterPanel.classList.contains('open')); });
  clearBtn.addEventListener('click', function () {
    state.q = ''; searchInput.value = '';
    state.role.clear(); state.link.clear(); state.tag.clear();
    changed();
  });

  // ---------- scroll on Back / Forward / reload ----------
  var userScrolled = false;
  ['wheel', 'touchmove', 'keydown', 'mousedown'].forEach(function (t) {
    window.addEventListener(t, function () { userScrolled = true; }, { passive: true, once: true });
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // While restoring, scroll anchoring is off: the link and tag pills arrive above the cards
  // after the first restore, and Chrome would otherwise move the page down to follow the cards.
  var rootStyle = document.documentElement.style;
  if (restoring && snapshot) rootStyle.overflowAnchor = 'none';
  function restoreScroll() {
    if (snapshot && typeof snapshot.y === 'number' && !userScrolled) window.scrollTo(0, snapshot.y);
  }
  function onSettled() {
    // Filter pills (and link/tag filtering) only exist once the data is in, which can move
    // the page; restore again unless the visitor has already started scrolling.
    if (restoring) restoreScroll();
    if (restoring) requestAnimationFrame(function () { rootStyle.overflowAnchor = ''; });
    restoring = false;
  }
  window.addEventListener('pagehide', function () {
    try {
      sessionStorage.setItem(SNAP_KEY, JSON.stringify({
        y: window.scrollY, panel: filterPanel.classList.contains('open'), query: stateToQuery()
      }));
    } catch (err) {}
  });

  // ---------- go ----------
  buildPanel();
  setFinished(state.fin);
  if (snapshot && restoring && snapshot.panel) {
    // Open at once: the panel's 0.2s opening animation would move the page after the scroll is restored.
    filterPanel.style.transition = 'none';
    setPanelOpen(true);
    void filterPanel.offsetHeight;
    requestAnimationFrame(function () { requestAnimationFrame(function () { filterPanel.style.transition = ''; }); });
  }
  loadData();
  applyFilters();
  writeURL(true);
  if (restoring) restoreScroll();
  if (pending === 0) { buildDataPills(); applyFilters(); onSettled(); }

  // Test hook (read-only): lets the Phase 1 test scripts inspect state without scraping.
  window.__ROSTER_PAGE__ = {
    state: function () {
      return { q: state.q, role: Array.from(state.role), link: Array.from(state.link), tag: Array.from(state.tag), fin: state.fin, view: state.view };
    },
    pending: function () { return pending; },
    entries: function () {
      return entries.map(function (e) {
        return { slug: e.slug, finished: e.finished, role: e.r.role, links: e.links.slice(), tags: e.tags.slice(), status: e.status, built: !!e.node };
      });
    },
    failures: function () { return failures.map(function (e) { return e.slug; }); }
  };
})();
