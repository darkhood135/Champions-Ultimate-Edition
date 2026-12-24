/* =====================================================================
   summons-index.js — summons.html: search, filters, pressing a card (2026-12-23)
   Plan: Project doc claude/summons-pages-plan.md.

   The page is written whole by tools/site/sync_summons.py: every card, pill, count and
   spotlight panel is in the HTML, and this script reads them from there (it loads no data).
   Without it every card is a link to its sheet.

   Filters    roles, universes and durations match any of the pressed ones; tags match all.
              Each pill shows how many summons it would leave, given the others.
              Address: ?q= &role= &uni= &dur= &tag= (repeated for several), kept with replaceState.
   Spotlight  one panel per summon, each after an empty element whose id is the summon's slug;
              css/summons-index.css shows the panel whose element is the page's :target.
              Pressing a card makes it the target (summons.html#nagini). That element is hidden,
              so the browser has nothing to scroll to and the page stays where it is.
              Esc, × or a second press clears it. Ctrl-click or middle-click opens the sheet.
              Under 1000px the spotlight is a modal bottom sheet.
   Backdrop   the selected summon's summoner's own (as their sheet shows), else Multiversal.
              The music is Multiversal's throughout: summons have no themes.
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var docEl = document.documentElement, layout = $('roster-layout'), toolbar = $('toolbar'), rail = $('filter-panel'), spot = $('spotlight');
  var grid = $('flat-grid'), scrim = $('scrim'), search = $('search'), find = $('filter-find'), findNone = $('filter-find-none');
  var toggle = $('filter-toggle'), toggleN = $('filter-count'), closeBtn = $('filter-close'), chips = $('active-chips');
  var countEl = $('count'), noResults = $('no-results'), statusEl = $('summons-status'), main = $('main');
  if (!layout || !grid || !spot || !rail) return;

  var MQ_RAIL = window.matchMedia('(min-width: 1500px)'), MQ_WIDE = window.matchMedia('(min-width: 1000px)');
  var KEYS = ['role', 'uni', 'dur', 'tag'];
  var panels = [].slice.call(spot.querySelectorAll('.sp-panel'));
  var none = document.createElement('p'); none.className = 'sp-none'; none.textContent = 'No summon matches.'; none.hidden = true; spot.appendChild(none);

  // ---------- the summons, read from their cards ----------
  var list = [].slice.call(grid.querySelectorAll('.card-cell')).map(function (cell, i) {
    var d = cell.dataset, a = cell.querySelector('a.champion-card');
    a.setAttribute('role', 'button'); a.setAttribute('aria-pressed', 'false'); a.draggable = false;    // a plain press selects; the link is for new tabs
    return { id: d.id, cell: cell, a: a, panel: panels[i], role: d.role, uni: d.uni, dur: d.dur, tag: d.tags ? d.tags.split('|') : [],
             champion: d.champion || null, accent: cell.style.getPropertyValue('--accent'), text: (d.name + '\n' + d.by).toLowerCase(), shown: true };
  });
  var byId = {}; list.forEach(function (s) { byId[s.id] = s; });

  // ---------- state, and the address ----------
  var state = { q: '', role: new Set(), uni: new Set(), dur: new Set(), tag: new Set() }, sel = null;
  var pillOf = {}; KEYS.forEach(function (k) { pillOf[k] = {}; });
  [].forEach.call(rail.querySelectorAll('.filter-pill'), function (b) { pillOf[b.dataset.k][b.dataset.v] = b; });
  (function fromAddress() {
    var p = new URLSearchParams(location.search);
    state.q = p.get('q') || '';
    KEYS.forEach(function (k) { p.getAll(k).forEach(function (v) { if (pillOf[k][v]) state[k].add(v); }); });
  })();
  function toAddress() {
    var p = new URLSearchParams();
    if (state.q.trim()) p.set('q', state.q.trim());
    KEYS.forEach(function (k) { state[k].forEach(function (v) { p.append(k, v); }); });
    var s = p.toString();
    try { history.replaceState(history.state, '', location.pathname + (s ? '?' + s : '') + location.hash); } catch (e) { /* file:// in some browsers */ }
  }

  // ---------- filtering ----------
  function any(k, s) { return !state[k].size || state[k].has(s[k]); }
  function base(s) {                                    // search and tags: what every pill's count starts from
    var q = state.q.toLowerCase().trim(), ok = !q || s.text.indexOf(q) >= 0;
    state.tag.forEach(function (t) { if (s.tag.indexOf(t) < 0) ok = false; });
    return ok;
  }
  function matches(s) { return base(s) && any('role', s) && any('uni', s) && any('dur', s); }
  function words(n) { return n + (n === 1 ? ' summon' : ' summons'); }
  function label(b) { return b.querySelector('.pill-label').textContent; }

  function apply(quiet) {
    var shown = 0;
    list.forEach(function (s) { var m = matches(s); if (m !== s.shown) { s.cell.hidden = !m; s.shown = m; } if (m) shown++; });
    countEl.textContent = String(shown);
    noResults.hidden = shown > 0;
    var n = 0; KEYS.forEach(function (k) { n += state[k].size; });
    toggleN.hidden = !n; toggleN.textContent = String(n);
    toggle.setAttribute('aria-label', n ? 'Filters, ' + n + ' active' : 'Filters');

    // how many summons each pill would leave, given the others (any-of groups leave their own group out)
    var count = { role: {}, uni: {}, dur: {}, tag: {} };
    list.forEach(function (s) {
      if (!base(s)) return;
      var r = any('role', s), u = any('uni', s), d = any('dur', s);
      if (u && d) count.role[s.role] = (count.role[s.role] || 0) + 1;
      if (r && d) count.uni[s.uni] = (count.uni[s.uni] || 0) + 1;
      if (r && u) count.dur[s.dur] = (count.dur[s.dur] || 0) + 1;
      if (r && u && d) s.tag.forEach(function (t) { count.tag[t] = (count.tag[t] || 0) + 1; });
    });
    KEYS.forEach(function (k) {
      Object.keys(pillOf[k]).forEach(function (v) {
        var b = pillOf[k][v], on = state[k].has(v), c = count[k][v] || 0;
        b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.querySelector('.pill-n').textContent = on ? '' : String(c);
        b.classList.toggle('is-zero', !on && c === 0);
        b.setAttribute('aria-label', on ? label(b) : label(b) + ', ' + words(c));
      });
    });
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

    if (sel && !sel.shown) select(null, { noFocus: true });   // the filters took the selected summon away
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
  var folded = null;                                   // which folds were shut before the find box opened them all
  find.addEventListener('input', function () {
    var q = find.value.toLowerCase().trim(), hit = false, heads = [].slice.call(rail.querySelectorAll('.fold-head'));
    if (q && !folded) { folded = heads.filter(function (h) { return h.getAttribute('aria-expanded') !== 'true'; }); heads.forEach(function (h) { fold(h, true); }); }
    if (!q && folded) { folded.forEach(function (h) { fold(h, false); }); folded = null; }
    [].forEach.call(rail.querySelectorAll('.filter-pill'), function (b) { var m = !q || label(b).toLowerCase().indexOf(q) >= 0; b.hidden = !m; if (m) hit = true; });
    [].forEach.call(rail.querySelectorAll('.filter-cat, .filter-sec'), function (g) { g.hidden = !!q && !g.querySelector('.filter-pill:not([hidden])'); });
    findNone.hidden = hit;
  });
  function clearFilters() { KEYS.forEach(function (k) { state[k].clear(); }); }
  $('clear-filters').addEventListener('click', function () { clearFilters(); changed(); });
  $('clear-everything').addEventListener('click', function () { clearFilters(); state.q = ''; search.value = ''; changed(); search.focus({ preventScroll: true }); });
  search.value = state.q;
  search.addEventListener('input', function () { state.q = search.value; changed(); });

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
    if (now && !now.shown) { clearTarget(); now = null; }     // a summon the filters hide can't be the selected one
    sel = now;
    list.forEach(function (s) { s.cell.classList.toggle('is-pin', s === sel); s.a.setAttribute('aria-pressed', s === sel ? 'true' : 'false'); });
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
    spot.setAttribute('aria-label', sel ? 'Summon spotlight: ' + sel.cell.dataset.name : 'Summon spotlight');
    if (sel && sel !== was && !MQ_WIDE.matches && !o.noFocus) sel.panel.querySelector('.sp-name').focus({ preventScroll: true });
    if (sel !== was) ambience();
  }
  // with nothing selected, wide screens show the first summon the filters leave (CSS: .sp-panel.is-first)
  function showDefault() {
    var first = sel ? null : list.filter(function (s) { return s.shown; })[0] || null, on = sel || first;
    list.forEach(function (s) { s.panel.classList.toggle('is-first', s === first); s.cell.classList.toggle('is-spot', s === first && MQ_WIDE.matches); });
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
  function unselect() {                                  // Esc, ×, the scrim: focus goes back to the summon's card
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

  // ---------- backdrop: the selected summon's summoner's own; the music stays Multiversal's ----------
  window.ARCHIVE_PAGE_ENTRY = function (rel) {
    if (rel !== 'summons.html') return null;
    return { type: 'summons', id: 'summons', title: 'Summons', universe: 'multiversal', champion: sel ? sel.champion : null };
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
