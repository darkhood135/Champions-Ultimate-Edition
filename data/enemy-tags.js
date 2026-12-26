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

   2026-12-25, enemies pages rework, part 3: both definitions were approved in
   the re-tag pass (Project doc claude/enemy-tags-draft.md) and say what The
   Catechism says under Enemies > Rank (catechism.html#boss, #mini-boss); change
   them together. A new tag written with `draft: true` is listed by
   tools/roster/check_roster.js as a warning until it is settled.
   ===================================================================== */
window.ENEMY_TAGS = {
  'Boss': { category: 'Rank', def: 'Its battle\'s objective: the battle is won when every Boss in it is defeated, whatever else is still on the field. Cannot be instantly defeated, mind controlled or copied.' },
  'Mini-Boss': { category: 'Rank', def: 'A single enemy built to take on a whole team, but not its battle\'s objective: defeating it never wins the battle by itself. Cannot be instantly defeated, mind controlled or copied.' }
};
