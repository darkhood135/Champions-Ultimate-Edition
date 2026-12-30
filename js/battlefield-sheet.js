/* =====================================================================
   battlefield-sheet.js — the obstacle cards on a battlefield sheet (2026-12-27)
   Plan: Project doc claude/battlefields-pages-plan.md (decision 3).

   battlefields/<slug>.html, written by tools/site/sync_battlefields.py. A card
   is <article class="bf-ob" id="<the obstacle's name as a slug>"> with its
   lines in a <details open>.
   - On a phone (under 900px) the cards start folded: the name, the kind and
     the fields stay in view, and the "What it does" row opens the lines.
   - A legend row ("On this map") or an address that names a card
     (#chemical-drum) opens that card.
   - A sector's chip in the Stage Rules shows its floor, when the map has tabs,
     and keeps focus after its press has moved to the map, so its outline
     stays there (2026-12-29: a browser drops focus when it moves to #map).
   Without this script every card is open on every screen, and nothing else
   changes: the floor tabs, Zoom and the highlight are CSS
   (css/battlefield-sheet.css).
   ===================================================================== */
(function () {
  'use strict';
  var cards = [].slice.call(document.querySelectorAll('.bf-ob')), phone = window.matchMedia('(max-width: 899px)');
  function lines(card) { return card.querySelector('details'); }
  // on a wider screen there is no row to press (the stylesheet hides it), so every card must be open there
  function fold() { cards.forEach(function (c) { var d = lines(c); if (d) d.open = !phone.matches; }); }
  function open(id, move) {
    var c = id && document.getElementById(id), d = c && cards.indexOf(c) >= 0 && lines(c);
    if (!d) return;
    d.open = true;
    if (move) c.scrollIntoView();
  }
  function named() { var id = location.hash.slice(1); try { id = decodeURIComponent(id); } catch (e) {} open(id, true); }
  fold();
  if (phone.addEventListener) phone.addEventListener('change', fold); else if (phone.addListener) phone.addListener(fold);
  window.addEventListener('hashchange', named);
  named();        // after the fold: the cards above it are shorter now
  document.addEventListener('click', function (ev) {
    var t = ev.target, row = t.closest && t.closest('a.bf-row'), chip = t.closest && t.closest('.bf-chip[data-floor]'), tab;
    if (row) open(row.getAttribute('href').slice(1), false);      // pressed again while the address already names it: no hashchange
    if (chip) {
      tab = document.querySelector('.bf-r.r' + chip.getAttribute('data-floor')); if (tab) tab.checked = true;
      // the press moves to the map, and a browser takes focus off the chip on the way there: give it back (without
      // scrolling back to it), so the sector's outline stays on the map while the chip has focus
      setTimeout(function () { try { chip.focus({ preventScroll: true }); } catch (e) { chip.focus(); } }, 0);
    }
  });
})();
