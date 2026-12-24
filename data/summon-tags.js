/* =====================================================================
   SUMMON TAGS — the mechanic tags only a summon can carry
   Edited by hand. A summon's `tags` (data/summons/<slug>.js) come from
   data/tags.js, the Champions' list, wherever the tag exists there. A tag
   no Champion can carry lives here, with a category from the same six
   and a one-line definition, so the Champions page's filter never shows it.
   The same name must not be in both files.
   2026-12-23: the re-tag (Project doc claude/summon-tags-draft.md), approved
   by Tyler. Five tags and their definitions; Physical and Magical went,
   because the Champions' list has no damage-type tags.
   Mount is also a field (`mount: true` draws the badge): the two go together.
   ===================================================================== */
window.SUMMON_TAGS = {
  'Stationary': { category: 'Movement', def: 'Stays on the panels it was summoned onto.' },
  'Mobile': { category: 'Movement', def: 'Moves around the battlefield, by itself or carrying its rider.' },
  'Mount': { category: 'Movement', def: 'Can be ridden by its summoner. See Mounting in The Catechism.' },
  'Death Explosion': { category: 'Offense', def: 'Damages or afflicts the units around it when it is defeated, destroyed or runs out of time.' },
  'Decoy': { category: 'Utility', def: 'Passes for its summoner, or draws enemies away from them.' }
};
