/* =====================================================================
   HOME — what the home page features (2026-12-22)
   Edited by hand. tools/site/sync_home.py writes index.html from it and
   from the other data files; nothing on that page is written by hand, and
   nothing rotates: the page changes when this file does. After a change:
       python3 tools/site/sync_home.py --apply
       node tools/roster/check_roster.js --strict
   Plan: Project doc claude/home-page-plan.md.

     champion  the featured Champion: a slug from data/roster.js. They must
               be finished and have a backdrop of their own in
               lore/data/ambience.js (champions).
     form      null for the base form, or the id of one of their
               transformations in data/champions/<slug>.js: its name,
               portrait, colour, tagline and backdrop are shown instead.
     archive   up to five Archive pages, in the order shown: ids from
               lore/data/archive-index.js. Each must be built.
   Optional, for a backdrop whose subject sits where the card goes:
     focus     a CSS background-position for the stage ('62% 20%'), in
               place of the one in lore/data/ambience.js
     side      'right' puts the card at the bottom right, not the left
   ===================================================================== */
window.HOME = {
  champion: 'spider-man',
  form: null,
  archive: ['dc-the-man-of-steel', 'the-philosophers-stone', 'the-ancient-legacy', 'the-final-delivery', 'abandon-all-despair']
};
