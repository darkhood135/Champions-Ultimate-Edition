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
   Links from here into the Archive carry data-no-swap in the HTML, because
   the shell can only swap Archive pages into Archive pages.
   Without JavaScript the page is complete, with no backdrop or player.
   ===================================================================== */
(function () {
  'use strict';
  var body = document.body, page = body.getAttribute('data-page'), universe = body.getAttribute('data-universe');
  if (page && universe) {
    window.ARCHIVE_PAGE_ENTRY = function () { return { type: page, universe: universe }; };
  }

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
