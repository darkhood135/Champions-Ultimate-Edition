/* =====================================================================
   site-page.js — joins a page to the Archive's shell (2026-12-21)
   Plan: Project doc claude/link-pages-overhaul-plan.md, "Reuse across the site".

     <body data-page="link" data-universe="marvel">
     …
     <script src="../js/site-page.js"></script>
     <script src="../lore/archive-shell.js"></script>      (last)

   The shell brings the backdrop layer and the music player. They ask
   ARCHIVE_PAGE_ENTRY which universe the page belongs to; no `track`, so the
   page's music is that universe's main theme. Nothing plays by itself: the
   player only carries on when it was already on.
   data-champion="<sheet slug>" (a summon sheet names its summoner) shows that
   Champion's own backdrop in place of the universe's; the music is unchanged.
   data-track="<track id>" (a battlefield sheet, 2026-12-27) is the page's own
   track in place of the universe's main theme: what the player plays here
   when it follows the page. data-backdrop="<picture>" is a picture of the
   page's own in place of the universe's backdrop (a battlefield that has
   one); its credit is the picture's entry in data/image-credits.js.
   Links from here into the Archive carry data-no-swap in the HTML, because
   the shell can only swap Archive pages into Archive pages.
   Without JavaScript the page is complete, with no backdrop or player.
   ===================================================================== */
(function () {
  'use strict';
  var body = document.body, page = body.getAttribute('data-page'), universe = body.getAttribute('data-universe'), champion = body.getAttribute('data-champion'),
      track = body.getAttribute('data-track'), backdrop = body.getAttribute('data-backdrop');
  if (page && universe) {
    window.ARCHIVE_PAGE_ENTRY = function () {
      var e = { type: page, universe: universe };
      if (champion) e.champion = champion;        // lore/archive-ambience.js: that Champion's own backdrop, when they have one
      if (track) e.track = track;                 // lore/archive-music.js: the page's own track
      if (backdrop) e.backdrop = backdrop;        // lore/archive-ambience.js: a path is a picture of the page's own
      return e;
    };
  }

  /* a rail taller than the window (css/link-page.css) can be stuck with its first links above the screen: when the
     keyboard goes back to one of them, go to the top of the page, where they are. Only for the keyboard: a press on a
     count focuses it too, and then the page is on its way to that section */
  var rail = document.querySelector('.rail');
  if (rail) rail.addEventListener('focusin', function (ev) {
    var el = ev.target;
    if (getComputedStyle(rail.parentNode).position !== 'sticky' || !el.matches(':focus-visible')) return;
    requestAnimationFrame(function () {
      if (document.activeElement !== el || el.getBoundingClientRect().top >= 0) return;
      window.scrollTo(0, 0);
      el.scrollIntoView({ block: 'nearest' });
    });
  });

  /* the site bar's phone menu opens and closes on its own (<details>); this adds Esc and a press outside */
  var menu = document.querySelector('.site-menu');
  if (!menu) return;
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
  document.addEventListener('click', function (ev) { if (menu.open && !menu.contains(ev.target)) menu.open = false; });
})();
