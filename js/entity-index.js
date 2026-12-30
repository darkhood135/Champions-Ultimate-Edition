/* =====================================================================
   entity-index.js — an index of sheets: search, filters, pressing a card (2026-12-23)
   Shared by summons.html, items.html, enemies.html and battlefields.html.
   Plans: Project docs claude/summons-pages-plan.md, claude/items-pages-plan.md, claude/enemies-pages-plan.md and
   claude/battlefields-pages-plan.md.

   The page is written whole by its script (tools/site/sync_summons.py, sync_items.py, sync_enemies.py, sync_battlefields.py): every card,
   pill, count and spotlight panel is in the HTML, and this script reads them from there (it loads
   no data). Without it every card is a link to its sheet.

   What the page says about itself (nothing about a page is written in this file):
     #roster-layout   data-entity="summons"   the page is <entity>.html; also its type and id for the Archive's layers
                      data-noun="summon" data-nouns="summons"   for the count, the status line and "No summon matches."
     #flat-grid       data-search="name by"   the cards' data- attributes the search box looks in
     .filter-sec      data-sec="role"         one filter group: its pills carry data-k="role", the address is ?role=
                      data-match="any"|"all"  a card stays when it has any of the pressed pills, or all of them
                      data-attr="tags"        the card attribute that holds its values, "|" between several
                                              (when left out: the group's own name, data-role)
     .card-cell       data-id, data-name, the attributes above, and data-champion or data-backdrop for a backdrop (below)
     #spotlight       aria-label              its name; the selected entry's name is added to it
   and, only on a page that lists planned entries beside the finished ones (enemies.html, battlefields.html):
     .card-cell.is-ph                         a planned entry's card: no link in it and no spotlight panel. It is never
                                              selected, and carries only the attributes it has (a name, a universe; an enemy's role)
     #finished-toggle                         the "Finished only" switch (a button, aria-pressed, class "on")
     .filter-pill[hidden]                     a pill only planned entries have: shown while the switch is off

   Filters    Each pill shows how many entries it would leave, given the others.
              Address: ?q= and one parameter per group (repeated for several), kept with replaceState.
   Spotlight  one panel per entry, each after an empty element whose id is the entry's slug;
              css/entity-index.css shows the panel whose element is the page's :target.
              Pressing a card makes it the target (summons.html#nagini). That element is hidden,
              so the browser has nothing to scroll to and the page stays where it is.
              Esc, × or a second press clears it. Ctrl-click or middle-click opens the sheet.
              Under 1000px the spotlight is a modal bottom sheet.
   Finished   On at first: planned entries are hidden, and every count is of finished entries. Off: they are shown where
   only       the search and the pressed pills leave them (so only a role or a universe can leave one: it has nothing
              else), the counts include them, and the layout carries data-all (css/entity-index.css draws them only then).
              Kept as the Champions page keeps its own: ?fin=0 in the address while it is off, and the last choice in
              localStorage ('cue-<entity>'); the address wins when it says.
   Backdrop   the selected card's data-champion: that Champion's own backdrop (as their sheet shows);
              or its data-backdrop: that universe's backdrop (an item's home universe), or, when it is a path, a
              picture of the entry's own (a battlefield that has one); else Multiversal.
              Both are things lore/archive-ambience.js already reads from a page's entry (`champion`, and
              `backdrop`, the per-page override of lore/data/ambience.js). The page's universe is never
              changed, so the music is Multiversal's throughout: these pages have no themes (a battlefield's Theme
              box in its spotlight is js/theme-box.js's: a press plays that track, and nothing here knows of it).
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var docEl = document.documentElement, layout = $('roster-layout'), toolbar = $('toolbar'), rail = $('filter-panel'), spot = $('spotlight');
  var grid = $('flat-grid'), scrim = $('scrim'), search = $('search'), find = $('filter-find'), findNone = $('filter-find-none');
  var toggle = $('filter-toggle'), toggleN = $('filter-count'), closeBtn = $('filter-close'), chips = $('active-chips');
  var countEl = $('count'), noResults = $('no-results'), statusEl = document.querySelector('.sr-only[role="status"]'), main = $('main');
  var finBtn = $('finished-toggle');                    // only a page with planned entries has the switch
  if (!layout || !grid || !spot || !rail) return;
  var ENTITY = layout.dataset.entity, NOUN = layout.dataset.noun, NOUNS = layout.dataset.nouns, PAGE = ENTITY + '.html';
  var TITLE = (document.querySelector('.page-title') || {}).textContent || '', SPOT_NAME = spot.getAttribute('aria-label') || '';
  var SEARCH = (grid.dataset.search || 'name').split(' ');

  var MQ_RAIL = window.matchMedia('(min-width: 1500px)'), MQ_WIDE = window.matchMedia('(min-width: 1000px)');
  // the filter groups, read from the rail in its order
  var GROUPS = [].map.call(rail.querySelectorAll('.filter-sec[data-sec]'), function (sec) { return { key: sec.dataset.sec, all: sec.dataset.match === 'all', attr: sec.dataset.attr || sec.dataset.sec }; });
  var KEYS = GROUPS.map(function (g) { return g.key; });
  var panels = [].slice.call(spot.querySelectorAll('.sp-panel'));
  var none = document.createElement('p'); none.className = 'sp-none'; none.textContent = 'No ' + NOUN + ' matches.'; none.hidden = true; spot.appendChild(none);

  // ---------- the entries, read from their cards ----------
  var nth = 0;
  var list = [].slice.call(grid.querySelectorAll('.card-cell')).map(function (cell) {
    var d = cell.dataset, a = cell.querySelector('a.champion-card'), i = nth;
    if (!a) {                                            // a planned entry: a card with no link and no panel
      var pv = {}; GROUPS.forEach(function (g) { pv[g.key] = d[g.attr] ? d[g.attr].split('|') : []; });
      return { id: d.id, cell: cell, ph: true, v: pv, text: SEARCH.map(function (k) { return d[k] || ''; }).join('\n').toLowerCase(), shown: true };
    }
    nth++;
    a.setAttribute('role', 'button'); a.setAttribute('aria-pressed', 'false'); a.draggable = false;    // a plain press selects; the link is for new tabs
    var v = {}; GROUPS.forEach(function (g) { v[g.key] = d[g.attr] ? d[g.attr].split('|') : []; });
    return { id: d.id, cell: cell, a: a, panel: panels[i], v: v, champion: d.champion || null, backdrop: d.backdrop || null, accent: cell.style.getPropertyValue('--accent'),
             text: SEARCH.map(function (k) { return d[k] || ''; }).join('\n').toLowerCase(), shown: true };
  });
  var entries = list.filter(function (s) { return !s.ph; }), HAS_PH = entries.length < list.length;      // without planned entries, `entries` is `list`
  var byId = {}; entries.forEach(function (s) { byId[s.id] = s; });

  // ---------- state, and the address ----------
  var state = { q: '' }, sel = null; KEYS.forEach(function (k) { state[k] = new Set(); });
  var pillOf = {}; KEYS.forEach(function (k) { pillOf[k] = {}; });
  [].forEach.call(rail.querySelectorAll('.filter-pill'), function (b) { pillOf[b.dataset.k][b.dataset.v] = b; });
  var PREFS_KEY = 'cue-' + ENTITY;                      // localStorage: { fin }, as the Champions page's 'cue-roster'
  state.fin = !!finBtn;                                 // Finished only: on at first; a page without the switch shows every card it has
  (function fromAddress() {
    var p = new URLSearchParams(location.search);
    state.q = p.get('q') || '';
    if (finBtn) {
      try { var saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; if (typeof saved.fin === 'boolean') state.fin = saved.fin; } catch (e) { /* private mode, or not JSON */ }
      if (p.has('fin')) state.fin = p.get('fin') !== '0';      // the address wins when it says
    }
    KEYS.forEach(function (k) { p.getAll(k).forEach(function (v) { if (pillOf[k][v]) state[k].add(v); }); });
  })();
  function toAddress() {
    var p = new URLSearchParams();
    if (state.q.trim()) p.set('q', state.q.trim());
    KEYS.forEach(function (k) { state[k].forEach(function (v) { p.append(k, v); }); });
    if (finBtn && !state.fin) p.set('fin', '0');
    var s = p.toString();
    try { history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) { /* file:// in some browsers */ }
  }

  // ---------- filtering ----------
  function pass(g, s) {                                 // does the entry get past this group's pressed pills?
    var st = state[g.key], v = s.v[g.key], ok;
    if (!st.size) return true;
    if (!g.all) return v.some(function (x) { return st.has(x); });
    ok = true; st.forEach(function (x) { if (v.indexOf(x) < 0) ok = false; });
    return ok;
  }
  function found(s) { var q = state.q.toLowerCase().trim(); return !q || s.text.indexOf(q) >= 0; }
  function out(s) { return !!s.ph && state.fin; }      // a planned entry while Finished only is on
  function matches(s) { return !out(s) && found(s) && GROUPS.every(function (g) { return pass(g, s); }); }
  function words(n) { return n + ' ' + (n === 1 ? NOUN : NOUNS); }
  function label(b) { return b.querySelector('.pill-label').textContent; }

  function apply(quiet) {
    var shown = 0;
    list.forEach(function (s) { var m = matches(s); if (m !== s.shown) { s.cell.hidden = !m; s.shown = m; } if (m) shown++; });
    countEl.textContent = String(shown);
    noResults.hidden = shown > 0;
    var n = 0; KEYS.forEach(function (k) { n += state[k].size; });
    toggleN.hidden = !n; toggleN.textContent = String(n);
    toggle.setAttribute('aria-label', n ? 'Filters, ' + n + ' active' : 'Filters');

    // how many entries each pill would leave, given the others (an any-of group leaves its own pressed pills out)
    var count = {}; KEYS.forEach(function (k) { count[k] = {}; });
    var there = {}; KEYS.forEach(function (k) { there[k] = {}; });      // what the cards the switch allows have at all
    list.forEach(function (s) {
      if (out(s)) return;
      GROUPS.forEach(function (g) { s.v[g.key].forEach(function (x) { there[g.key][x] = true; }); });
      if (!found(s)) return;
      var ok = GROUPS.map(function (g) { return pass(g, s); });
      GROUPS.forEach(function (g, i) {
        if (ok.some(function (o, j) { return !o && (j !== i || g.all); })) return;
        s.v[g.key].forEach(function (x) { count[g.key][x] = (count[g.key][x] || 0) + 1; });
      });
    });
    KEYS.forEach(function (k) {
      Object.keys(pillOf[k]).forEach(function (v) {
        var b = pillOf[k][v], on = state[k].has(v), c = count[k][v] || 0;
        b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.querySelector('.pill-n').textContent = on ? '' : String(c);
        b.classList.toggle('is-zero', !on && c === 0);
        b.setAttribute('aria-label', on ? label(b) : label(b) + ', ' + words(c));
        if (HAS_PH) { b._gone = !on && !there[k][v]; showPill(b); }      // a pill only planned entries have: there while the switch is off
      });
    });
    if (HAS_PH) tidy();
    if (finBtn) {
      finBtn.classList.toggle('on', state.fin); finBtn.setAttribute('aria-pressed', state.fin ? 'true' : 'false');
      layout.toggleAttribute('data-all', !state.fin);
    }
    [].forEach.call(rail.querySelectorAll('.filter-sec, .filter-cat'), function (g) {
      var on = g.querySelectorAll('.filter-pill.active').length, act = g.querySelector('.fold-head .fold-active');
      act.textContent = on ? String(on) : '';
    });

    chips.textContent = '';
    KEYS.forEach(function (k) {
      state[k].forEach(function (v) {
        var b = pillOf[k][v], c = document.createElement('button');
        c.type = 'button'; c.className = 'chip'; c.style.setProperty('--tc', b.style.getPropertyValue('--tc'));
        c.setAttribute('aria-label', 'Remove filter: ' + label(b));
        c.appendChild(document.createTextNode(label(b) + ' '));
        var x = document.createElement('span'); x.className = 'x'; x.setAttribute('aria-hidden', 'true'); x.textContent = '\u00d7'; c.appendChild(x);
        c.addEventListener('click', function () { state[k].delete(v); changed(); (chips.querySelector('.chip') || main).focus({ preventScroll: true }); });
        chips.appendChild(c);
      });
    });

    if (sel && !sel.shown) select(null, { noFocus: true });   // the filters took the selected entry away
    else showDefault();
    if (!quiet) { clearTimeout(apply.t); apply.t = setTimeout(function () { statusEl.textContent = words(shown) + ' shown'; }, 600); }
  }
  function changed() { toAddress(); apply(); }

  // ---------- the rail: pills, folds, find ----------
  rail.addEventListener('click', function (ev) {
    var b = ev.target.closest('.filter-pill'), h = ev.target.closest('.fold-head');
    if (b) { var k = b.dataset.k, v = b.dataset.v; if (state[k].has(v)) state[k].delete(v); else state[k].add(v); changed(); }
    else if (h) fold(h, h.getAttribute('aria-expanded') !== 'true');
  });
  function fold(head, open) {
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    head.nextElementSibling.hidden = !open;
    if (head.parentNode.classList.contains('filter-sec')) head.parentNode.classList.toggle('is-open', open);
  }
  function showPill(b) { b.hidden = !!b._gone || !!b._nofind; }      // _gone: nothing the switch allows has it; _nofind: the find box left it out
  function tidy() {                                    // a group with no pill to show is not shown (while the find box narrows them, or planned entries come and go)
    var q = find.value.toLowerCase().trim();
    [].forEach.call(rail.querySelectorAll('.filter-cat, .filter-sec'), function (g) { g.hidden = (!!q || HAS_PH) && !g.querySelector('.filter-pill:not([hidden])'); });
  }
  var folded = null;                                   // which folds were shut before the find box opened them all
  find.addEventListener('input', function () {
    var q = find.value.toLowerCase().trim(), hit = false, heads = [].slice.call(rail.querySelectorAll('.fold-head'));
    if (q && !folded) { folded = heads.filter(function (h) { return h.getAttribute('aria-expanded') !== 'true'; }); heads.forEach(function (h) { fold(h, true); }); }
    if (!q && folded) { folded.forEach(function (h) { fold(h, false); }); folded = null; }
    [].forEach.call(rail.querySelectorAll('.filter-pill'), function (b) { var m = !q || label(b).toLowerCase().indexOf(q) >= 0; b._nofind = !m; showPill(b); if (!b.hidden) hit = true; });
    tidy();
    findNone.hidden = hit;
  });
  function clearFilters() { KEYS.forEach(function (k) { state[k].clear(); }); }
  $('clear-filters').addEventListener('click', function () { clearFilters(); changed(); });
  $('clear-everything').addEventListener('click', function () { clearFilters(); state.q = ''; search.value = ''; changed(); search.focus({ preventScroll: true }); });
  search.value = state.q;
  search.addEventListener('input', function () { state.q = search.value; changed(); });
  if (finBtn) finBtn.addEventListener('click', function () {      // the Finished only switch
    state.fin = !state.fin;
    try { localStorage.setItem(PREFS_KEY, JSON.stringify({ fin: state.fin })); } catch (e) { /* private mode: the address still keeps it */ }
    changed();
  });

  // ---------- the filter drawer (under 1500px): a modal dialog ----------
  var opener = null;
  var OUTSIDE_RAIL = [document.querySelector('.skip-link'), document.querySelector('.site-bar'), document.querySelector('.page-header'), toolbar, main, spot];
  var OUTSIDE_SHEET = OUTSIDE_RAIL.slice(0, 5).concat([rail]);
  function railOpen() { return rail.classList.contains('open'); }
  function modal(on, outside) {
    scrim.hidden = !on; docEl.classList.toggle('dialog-open', on);
    outside.forEach(function (n) { if (n) n.inert = on; });
  }
  function openRail() {
    if (MQ_RAIL.matches || railOpen()) return;
    opener = document.activeElement && document.activeElement !== document.body ? document.activeElement : toggle;
    rail.hidden = false; rail.setAttribute('role', 'dialog'); rail.setAttribute('aria-modal', 'true');
    void rail.offsetWidth; rail.classList.add('open');                 // so it slides in
    modal(true, OUTSIDE_RAIL); toggle.setAttribute('aria-expanded', 'true');
    closeBtn.focus({ preventScroll: true });
  }
  function closeRail(noFocus) {
    if (!railOpen()) return;
    rail.classList.remove('open'); rail.removeAttribute('role'); rail.removeAttribute('aria-modal');
    if (!MQ_RAIL.matches) rail.hidden = true;
    modal(false, OUTSIDE_RAIL); toggle.setAttribute('aria-expanded', 'false');
    var back = opener && document.contains(opener) && !opener.closest('[hidden]') ? opener : toggle; opener = null;
    if (!noFocus) back.focus({ preventScroll: true });
  }
  function railMode() { if (MQ_RAIL.matches) { closeRail(true); rail.hidden = false; } else if (!railOpen()) rail.hidden = true; }
  toggle.addEventListener('click', function () { if (railOpen()) closeRail(); else openRail(); });
  closeBtn.addEventListener('click', function () { closeRail(); });

  // ---------- selecting: the page's :target ----------
  function target() { var id = location.hash.slice(1); try { id = decodeURIComponent(id); } catch (e) { /* as written */ } return byId[id] || null; }
  function goTo(hash) {
    var x = window.scrollX, y = window.scrollY, had = document.activeElement;
    location.replace(hash);                              // a fragment change: no new history entry, and :target follows
    if (window.scrollX !== x || window.scrollY !== y) window.scrollTo(x, y);   // nothing to scroll to, but never trust it
    // a fragment change takes the focus off whatever had it: give it back (sync() then moves it where it belongs)
    if (had && had !== document.body && document.activeElement !== had && document.contains(had)) had.focus({ preventScroll: true });
  }
  function select(s, o) {
    o = o || {};
    if (s) goTo('#' + encodeURIComponent(s.id).replace(/%28/g, '(').replace(/%29/g, ')'));
    else clearTarget();
    sync(o);
  }
  function clearTarget() {
    if (!location.hash) return;
    goTo('#-');                                         // an id nothing has: :target lets go, with no jump to the top
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { /* keeps #- */ }
  }
  var sheetOpener = null;
  function sheetOpen() { return spot.getAttribute('aria-modal') === 'true'; }
  function sync(o) {
    o = o || {};
    var now = target(), was = sel;
    if (now && !now.shown) { clearTarget(); now = null; }     // an entry the filters hide can't be the selected one
    sel = now;
    entries.forEach(function (s) { s.cell.classList.toggle('is-pin', s === sel); s.a.setAttribute('aria-pressed', s === sel ? 'true' : 'false'); });
    spot.classList.toggle('is-pinned', !!sel);
    if (sel !== was) spot.scrollTop = 0;
    showDefault();
    if (!MQ_WIDE.matches && sel && !sheetOpen()) {       // the phone's bottom sheet goes up
      sheetOpener = o.opener || sel.a;
      spot.setAttribute('role', 'dialog'); spot.setAttribute('aria-modal', 'true'); spot.classList.add('open');
      modal(true, OUTSIDE_SHEET);
    } else if (sheetOpen() && (!sel || MQ_WIDE.matches)) {
      spot.removeAttribute('role'); spot.removeAttribute('aria-modal'); spot.classList.remove('open');
      modal(false, OUTSIDE_SHEET);
      if (!o.noFocus && sheetOpener && document.contains(sheetOpener) && !sheetOpener.closest('[hidden]')) sheetOpener.focus({ preventScroll: true });
      sheetOpener = null;
    }
    spot.setAttribute('aria-label', sel ? SPOT_NAME + ': ' + sel.cell.dataset.name : SPOT_NAME);
    if (sel && sel !== was && !MQ_WIDE.matches && !o.noFocus) sel.panel.querySelector('.sp-name').focus({ preventScroll: true });
    if (sel !== was) ambience();
  }
  // with nothing selected, wide screens show the first entry the filters leave (CSS: .sp-panel.is-first)
  function showDefault() {
    var first = sel ? null : entries.filter(function (s) { return s.shown; })[0] || null, on = sel || first;
    entries.forEach(function (s) { s.panel.classList.toggle('is-first', s === first); s.cell.classList.toggle('is-spot', s === first && MQ_WIDE.matches); });
    // only planned entries are left: there are cards on the page, but none has a spotlight
    if (HAS_PH) none.textContent = list.some(function (s) { return s.ph && s.shown; }) ? 'No finished ' + NOUN + ' matches.' : 'No ' + NOUN + ' matches.';
    none.hidden = !!on;
    if (on) spot.style.setProperty('--ac', on.accent);
  }

  grid.addEventListener('click', function (ev) {
    var a = ev.target.closest('a.champion-card'); if (!a) return;
    if (ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;      // a new tab or window: the link to the sheet
    ev.preventDefault();
    var s = byId[a.parentNode.dataset.id];
    select(s === sel ? null : s, { opener: a, noFocus: s === sel });
  });
  grid.addEventListener('keydown', function (ev) {      // a button answers to Space too
    var a = ev.target.closest && ev.target.closest('a.champion-card');
    if (a && (ev.key === ' ' || ev.key === 'Spacebar')) { ev.preventDefault(); a.click(); }
  });
  spot.addEventListener('click', function (ev) { if (ev.target.closest('.sp-close')) unselect(); });
  scrim.addEventListener('click', function () { if (sheetOpen()) unselect(); else closeRail(); });
  function unselect() {                                  // Esc, ×, the scrim: focus goes back to the entry's card
    var back = sel && sel.a, wide = MQ_WIDE.matches;
    select(null, { noFocus: wide });                     // the phone's sheet hands focus back itself, to what opened it
    if (wide && back && !back.closest('[hidden]')) back.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', function () { sync(); });

  // ---------- keys: Esc, and Tab kept inside an open dialog ----------
  function focusables(root) {
    return [].filter.call(root.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])'), function (n) { return !n.disabled && !n.closest('[hidden]') && n.getClientRects().length; });
  }
  document.addEventListener('keydown', function (ev) {
    var menu = document.querySelector('.site-menu');
    if (ev.key === 'Escape') {
      if (menu && menu.open) return;                    // the site bar's menu closes first (js/site-page.js)
      if (railOpen()) { ev.preventDefault(); closeRail(); }
      else if (sel) { ev.preventDefault(); unselect(); }
      return;
    }
    var box = railOpen() ? rail : sheetOpen() ? spot : null;
    if (ev.key !== 'Tab' || !box) return;
    var f = focusables(box); if (!f.length) return;
    var first = f[0], last = f[f.length - 1], at = document.activeElement;
    if (ev.shiftKey && (at === first || !box.contains(at))) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && (at === last || !box.contains(at))) { ev.preventDefault(); first.focus(); }
  });

  // ---------- backdrop: the selected card's Champion's own, or its universe's; the music stays Multiversal's ----------
  window.ARCHIVE_PAGE_ENTRY = function (rel) {
    if (rel !== PAGE) return null;
    var e = { type: ENTITY, id: ENTITY, title: TITLE, universe: 'multiversal', champion: sel ? sel.champion : null };
    if (sel && sel.backdrop) e.backdrop = sel.backdrop;      // a universe id: that universe's backdrop, and nothing else of it
    return e;
  };
  function ambience() { var A = window.ArchiveAmbience; if (A && A.refresh) A.refresh(null); }

  // ---------- the stuck toolbar and what stays under it ----------
  function measure() {
    docEl.style.setProperty('--tb-h', toolbar.offsetHeight + 'px');
    docEl.style.setProperty('--hdr-rest', Math.max(0, Math.round(toolbar.getBoundingClientRect().top)) + 'px');
  }
  var tick = false;
  window.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; measure(); }); }, { passive: true });
  window.addEventListener('resize', function () { railMode(); measure(); sync({ noFocus: true }); });

  KEYS.forEach(function (k) { state[k].forEach(function (v) { var h = pillOf[k][v].closest('.filter-cat'); if (h) fold(h.querySelector('.fold-head'), true); }); });   // a filter from the address is never folded away
  railMode(); measure(); apply(true); sync({ noFocus: true });
})();
