/* =====================================================================
   term-tips.js — the box a term opens (2026-12-24)
   Plan: Project doc claude/sheet-tooltips-plan.md. It came out of
   js/champion-sheet.js so that item and summon sheets can use it. One thing
   was added on the way: a box that fits neither under nor over its term.

   A term is any element with data-term="<kind>" and data-name="<name>".
   Hovering it (mouse), reaching it with the keyboard or tapping it opens one
   floating box, #cs-term-tip (styles: css/champion-sheet.css, .cs-term-tip
   and .cs-tt-*). On touch the first tap pins the box open; a second tap on
   a link follows it, on anything else closes the box. Esc closes it. The box
   sits under its term, or over it when there is no room under; with room on
   neither side it is made shorter and its words scroll.

   This file knows nothing about a page. What a box says comes from a builder
   per kind. It ships one:

     status   tier, positive or negative, whether it stacks, and the effect,
              from data/statuses.js (window.STATUSES), which the page loads
              before this file

   A page's own script adds the others (js/champion-sheet.js: link, item,
   summon, domain, rule, form, champion, tag):

     TermTips.add(kind, function (name, el, box) { … return html; })
       box.pinned      true when the box was opened by a tap (it can then
                       hold a link or a button)
       box.color(c)    the colour of the box's top edge
       returning ''    opens nothing
     TermTips.onGo(function (value) { … })
       what pressing a term that carries data-form-go="<value>" does, or a
       button with it inside the box (a Champion sheet shows that form).
       With data-no-switch on the term, pressing it only opens the box.
     TermTips.tiers    the six tier colours (the Catechism's tier labels):
                       the colour of a status term and of its box

   A page that has no #cs-term-tip gets one at the end of <body>. Item and
   summon sheets (tools/site/sync_summons.py, sync_items.py) write their
   status terms into the HTML and load data/statuses.js and this file, so
   without JavaScript the name is coloured by its tier and nothing opens.
   The tier colours are also in tools/site/sync_summons.py (TIER_COLORS);
   tools/roster/check_roster.js compares the two.
   ===================================================================== */
(function () {
  'use strict';
  if (window.TermTips) return;

  var TIERS = { common: '#b8bdc8', uncommon: '#5fd189', rare: '#5fb0ff', epic: '#b378f0', legendary: '#ffb070', mythic: '#ffd680' };
  var ID = 'cs-term-tip';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function md(s) {                                  // **bold**, *italic*
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>');
  }

  var builders = {}, goFn = null;
  var tip = null, cur = null, pinned = false, lastPointer = 'mouse';
  // the box's element: the page's own, or one made here the first time it is needed
  function found() { return tip || (tip = document.getElementById(ID)); }
  function theTip() {
    if (found()) return tip;
    tip = document.createElement('div');
    tip.className = 'cs-term-tip'; tip.id = ID; tip.setAttribute('role', 'tooltip'); tip.hidden = true;
    document.body.appendChild(tip);
    return tip;
  }
  var box = { pinned: false, color: function (c) { theTip().style.setProperty('--tt', c); } };

  builders.status = function (n) {
    var S = (window.STATUSES || {})[n]; if (!S) return '';
    var tc = TIERS[S.tier] || '#9aa0ab';
    box.color(tc);
    return '<div class="cs-tt-head"><b>' + esc(n) + '</b><span style="color:' + tc + '">' + esc(S.tier) + '</span></div>' +
      '<div class="cs-tt-sub">' + (S.kind === 'positive' ? 'Positive' : 'Negative') + ' effect · ' + (S.stacks ? 'Stacks' : 'Doesn’t stack') + '</div>' +
      '<div class="cs-tt-body">' + md(S.effect) + '</div>';
  };

  function content(el) {
    var b = builders[el.getAttribute('data-term')];
    box.pinned = pinned;
    return b ? b(el.getAttribute('data-name'), el, box) || '' : '';
  }
  function place() {
    if (!cur) return;
    var r = cur.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
    if (r.bottom < 0 || r.top > vh) { hide(); return; }
    var at = tip.scrollTop;
    tip.style.maxHeight = ''; tip.style.overflowY = '';
    var w = tip.offsetWidth, hgt = tip.offsetHeight, gap = 8;
    var left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, vw - w - 8));
    // under the term when it fits there, else over it. When it fits neither way (a long effect on a short phone) it goes
    // to the side with more room and is made no taller than that room: the rest scrolls, so the box is never cut off by
    // the window and never lies across its own term
    var under = vh - 8 - (r.bottom + gap), over = r.top - gap - 8;
    var below = hgt <= under || (hgt > over && under >= over);
    if (hgt > under && hgt > over) {
      var cs = getComputedStyle(tip), frame = cs.boxSizing === 'border-box' ? 0 :
        parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      tip.style.maxHeight = Math.max(40, (below ? under : over) - frame) + 'px'; tip.style.overflowY = 'auto';
      hgt = tip.offsetHeight; tip.scrollTop = at;
    }
    tip.style.left = left + 'px';
    tip.style.top = (below ? r.bottom + gap : r.top - gap - hgt) + 'px';
    tip.classList.toggle('is-above', !below);
  }
  function show(el, pin) {
    var html = (pinned = !!pin, content(el));
    if (!html) return hide();
    theTip();
    if (cur && cur !== el) cur.removeAttribute('aria-describedby');
    cur = el; tip.innerHTML = html; tip.hidden = false;
    tip.classList.toggle('is-pinned', pinned);
    el.setAttribute('aria-describedby', ID);
    place();
  }
  function hide() {
    if (cur) cur.removeAttribute('aria-describedby');
    cur = null; pinned = false; if (found()) tip.hidden = true;
  }
  function inTip(n) { return !!(found() && n && tip.contains(n)); }
  function termOf(t) { return t && t.closest ? t.closest('[data-term]') : null; }
  function go(v) { hide(); if (goFn) goFn(v); }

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
    else if (!inTip(e.target) && !pinned) hide();
  });
  document.addEventListener('focusout', function (e) {
    if (!pinned && termOf(e.target) === cur && !(e.relatedTarget && inTip(e.relatedTarget))) hide();
  });
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('#' + ID + ' [data-form-go]');
    if (g) { go(+g.getAttribute('data-form-go')); return; }
    if (inTip(e.target)) return;                             // the "Open link page" link
    var t = termOf(e.target);
    if (t && lastPointer !== 'mouse') {
      if (t.tagName === 'A' && cur === t && pinned) return;   // second tap on a link: follow it
      if (t.hasAttribute('data-form-go') && !t.hasAttribute('data-no-switch') && cur === t && pinned) { e.preventDefault(); go(+t.getAttribute('data-form-go')); return; }
      e.preventDefault(); e.stopPropagation();
      if (cur === t && pinned) hide(); else show(t, true);
      return;
    }
    if (t && t.hasAttribute('data-form-go') && !t.hasAttribute('data-no-switch')) { go(+t.getAttribute('data-form-go')); return; }
    if (pinned) hide();
  }, true);
  document.addEventListener('keydown', function (e) {
    var t = termOf(e.target);
    if (t && (e.key === 'Enter' || e.key === ' ') && t.hasAttribute('data-form-go') && !t.hasAttribute('data-no-switch')) { e.preventDefault(); go(+t.getAttribute('data-form-go')); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) hide(); });
  window.addEventListener('scroll', function (e) { if (!inTip(e.target)) place(); }, true);      // not the box's own scrolling
  window.addEventListener('resize', place);

  // a page with terms and no box of its own (an item or summon sheet) gets its box once the page is read
  function start() { if (document.querySelector('[data-term]')) theTip(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.TermTips = {
    tiers: TIERS,
    add: function (kind, fn) { builders[kind] = fn; },
    onGo: function (fn) { goFn = fn; },
    hide: hide
  };
})();
