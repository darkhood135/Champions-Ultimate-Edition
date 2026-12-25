/* =====================================================================
   ENEMY TAGS — the mechanic tags only an enemy can carry
   Edited by hand. An enemy's `tags` (data/enemies/<slug>.js) come from
   data/tags.js, the Champions' list, wherever the tag exists there, by the
   Champions' placement rules, and describe its own kit from its own side
   ("Enemy Reposition" on The Pirate means he moves Champions). A tag no
   Champion can carry lives here, with a category and a one-line definition,
   so the Champions page's filter never shows it. The same name must not be
   in two tag files.
   Rank is a seventh category that only the Enemies pages show, first in the
   Tags panel: neither tag fits one of the six, which all name what a kit does.
   A finished enemy's Rank tag and the `rank` of its line in
   data/enemy-roster.js must agree.
   Not tags: role, universe, disposition and the modes an enemy is fought in
   (those are fields).

   2026-12-25, enemies pages rework, part 1: BOTH DEFINITIONS ARE DRAFTS
   (`draft: true`), written so the Tags panel has something to say. They are
   settled in the re-tag pass (Project doc claude/enemy-tags-draft.md); until
   then tools/roster/check_roster.js lists them as a warning.
   ===================================================================== */
window.ENEMY_TAGS = {
  'Boss': { category: 'Rank', def: 'The enemy a battle is built around: the battle is won when it is defeated.', draft: true },
  'Mini-Boss': { category: 'Rank', def: 'Far stronger than an ordinary enemy, but not what the battle is about: a team can win while it is still on the field.', draft: true }
};
