/* =====================================================================
   links-index.js — the search on links.html (2026-12-22)
   Plan: Project doc claude/links-index-plan.md.

   The page is written whole by tools/roster/sync_link_pages.py and is
   complete without this file; this only adds the search. It matches a
   link's name, and the name or real name of a Champion who carries the
   link or is an honorary member of it (data-m and data-h on each tile:
   slugs; names and portraits from data/roster.js).

   While there is text in the box the matching tiles move into one panel
   (#results), name matches first, and the category panels are hidden. A
   matched carrier comes to the front of the tile's portraits, with a ring.
   Nothing is rebuilt but those strips; clearing the box puts every tile
   back where it was. ?q= keeps the search in the address, so Back from a
   link page returns to the same results.
   ===================================================================== */
(function () {
  'use strict';
  var main = document.querySelector('.index-page'), results = document.getElementById('results');
  var box = main && main.querySelector('.search'), input = box && box.querySelector('input');
  if (!input || !results) return;

  var list = results.querySelector('.tiles'), head = results.querySelector('h2'), sub = results.querySelector('.index-head p');
  var none = results.querySelector('.quiet'), countEl = main.querySelector('.index-count'), statusEl = document.getElementById('index-status');
  var secs = [].slice.call(main.querySelectorAll('.index-sec'));
  var chips = [].slice.call(main.querySelectorAll('.index-nav a')).map(function (a) {
    return { a: a, cat: a.getAttribute('data-cat'), b: a.querySelector('b'), all: a.querySelector('b').textContent };
  });
  var who = {};
  (window.ROSTER || []).forEach(function (r) { who[r.slug] = { name: r.name || '', find: ((r.name || '') + '\n' + (r.realName || '')).toLowerCase(), portrait: r.portrait || '' }; });
  var slugs = function (li, attr) { return (li.getAttribute(attr) || '').split(' ').filter(Boolean); };
  var tiles = [].slice.call(main.querySelectorAll('.index-sec .tiles > li')).map(function (li) {
    var strip = li.querySelector('.strip');
    return { li: li, home: li.parentNode, cat: li.getAttribute('data-cat'), name: li.querySelector('.nm span').textContent.toLowerCase(),
      m: slugs(li, 'data-m'), h: slugs(li, 'data-h'), strip: strip, was: strip.innerHTML, why: li.querySelector('.why'), drawn: false };
  });
  var total = tiles.length, countWas = countEl.innerHTML;
  var plural = function (n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); };

  /* the strip again, with the matched carriers first: the same markup as the script's, built node by node */
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function initials(name) { return (name.match(/[A-Za-z0-9]+/g) || []).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase(); }
  function face(slug) {
    var w = who[slug] || { name: slug, portrait: '' }, s = el('span', 'sl');
    if (w.portrait) { var img = el('img'); img.alt = ''; img.src = w.portrait; s.appendChild(img); } else s.textContent = initials(w.name);
    return s;
  }
  function draw(t, hits) {
    var order = hits.concat(t.m.filter(function (s) { return hits.indexOf(s) < 0; })), n = order.length;
    t.strip.textContent = '';
    if (n < 5 && who[order[n - 1]] && who[order[n - 1]].portrait) { var f = el('img', 'fill'); f.alt = ''; f.src = who[order[n - 1]].portrait; t.strip.appendChild(f); }
    order.slice(0, 5).forEach(function (slug, i) {
      var s = face(slug);
      if (hits.indexOf(slug) >= 0) s.className += ' hit';
      if (i === 4) s.className += ' sl--5';
      if (i === 3 && n > 4) s.appendChild(el('i', 'more more--4', '+' + (n - 3)));
      if (i === 4 && n > 5) s.appendChild(el('i', 'more more--5', '+' + (n - 4)));
      t.strip.appendChild(s);
    });
    t.drawn = true;
  }
  function undraw(t) { if (t.drawn) { t.strip.innerHTML = t.was; t.drawn = false; } t.why.textContent = ''; }

  function names(list, tail) {
    var out = list.slice(0, 2).map(function (s) { return (who[s] || { name: s }).name + (tail || ''); });
    if (list.length > 2) out.push('+' + (list.length - 2) + ' more');
    return out;
  }

  var shown = '';
  function apply(text) {
    var q = text.trim().toLowerCase();
    if (q === shown) return;
    shown = q;
    // every tile home again, in the page's order; then the matches move out
    tiles.forEach(function (t) { undraw(t); t.home.appendChild(t.li); });
    if (!q) {
      results.hidden = true;
      secs.forEach(function (s) { s.hidden = false; });
      chips.forEach(function (c) { c.b.textContent = c.all; c.a.removeAttribute('class'); c.a.removeAttribute('aria-disabled'); });
      head.textContent = ''; sub.textContent = ''; list.hidden = false; none.hidden = true;
      countEl.innerHTML = countWas;
      statusEl.textContent = 'All ' + total + ' links.';
      return;
    }
    var is = function (s) { return who[s] && who[s].find.indexOf(q) >= 0; };
    var byName = [], byChampion = [], perCat = {}, champions = {}, carried = 0, honorary = 0;
    tiles.forEach(function (t) {
      var mh = t.m.filter(is), hh = t.h.filter(is), named = t.name.indexOf(q) >= 0;
      if (!named && !mh.length && !hh.length) return;
      (named ? byName : byChampion).push(t);
      perCat[t.cat] = (perCat[t.cat] || 0) + 1;
      mh.concat(hh).forEach(function (s) { champions[s] = 1; });
      if (!named) { if (mh.length) carried++; else honorary++; }
      if (mh.length) draw(t, mh);
      t.why.textContent = names(mh).concat(names(hh, ', honorary')).join(' · ');
    });
    var found = byName.concat(byChampion), n = found.length, one = Object.keys(champions);
    found.forEach(function (t) { list.appendChild(t.li); });
    secs.forEach(function (s) { s.hidden = true; });
    results.hidden = false;
    list.hidden = !n; none.hidden = !!n;
    head.textContent = n ? plural(n, 'link') : 'No links';
    var parts = [];
    if (byName.length) parts.push(byName.length + ' by name');
    if (byChampion.length && one.length === 1) {
      if (carried) parts.push(carried + ' carried by ' + who[one[0]].name);
      if (honorary) parts.push(honorary + ' as an honorary member');
    } else if (byChampion.length) parts.push(byChampion.length + ' through a Champion');
    sub.textContent = n ? parts.join(' · ') : 'for “' + text.trim() + '”';
    chips.forEach(function (c) {
      var k = perCat[c.cat] || 0;
      c.b.textContent = String(k);
      if (k) { c.a.removeAttribute('class'); c.a.removeAttribute('aria-disabled'); } else { c.a.className = 'zero'; c.a.setAttribute('aria-disabled', 'true'); }
    });
    countEl.innerHTML = '<b>' + n + '</b> of ' + total + ' links';
    statusEl.textContent = n ? plural(n, 'link') + ' for “' + text.trim() + '”.' : 'No link or Champion matches “' + text.trim() + '”.';
  }

  /* the address: ?q=, written a moment after the last key (Safari limits how often) */
  var timer = 0;
  function address() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var q = input.value.trim(), url = location.pathname + (q ? '?q=' + encodeURIComponent(q) : '') + (q ? '' : location.hash);
      try { history.replaceState(history.state, '', url); } catch (err) { /* a page opened as a file may refuse */ }
    }, 250);
  }
  function clear() { input.value = ''; apply(''); address(); input.focus(); }

  input.addEventListener('input', function () { apply(input.value); address(); });
  input.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && input.value) { ev.preventDefault(); clear(); } });
  none.querySelector('button').addEventListener('click', clear);
  // during a search the categories are folded into one panel: a category goes to its first result
  chips.forEach(function (c) {
    c.a.addEventListener('click', function (ev) {
      if (!shown) return;
      ev.preventDefault();
      var li = list.querySelector('li[data-cat="' + c.cat + '"]'), a = li && li.querySelector('a');
      if (a) { a.focus(); a.scrollIntoView({ block: 'center' }); }
    });
  });

  box.hidden = false;
  var start = '';
  try { start = new URLSearchParams(location.search).get('q') || ''; } catch (err) {}
  if (start) { input.value = start; apply(start); }
})();
