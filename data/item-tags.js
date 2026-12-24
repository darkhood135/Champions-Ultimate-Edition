/* =====================================================================
   ITEM TAGS — the mechanic tags only an item can carry
   Edited by hand. An item's `tags` (data/items/<slug>.js) come from
   data/tags.js, the Champions' list, wherever the tag exists there. A tag
   no Champion can carry lives here, with a category from the same six
   and a one-line definition, so the Champions page's filter never shows it.
   The same name must not be in both files.
   2026-12-23: these are the six tags today's item sheets carry that are
   not in data/tags.js, under today's grouping, each with a DRAFT
   definition. They are here so the sheets' Tags panels have their groups.
   The re-tag (Project doc claude/items-pages-plan.md, "The filter, the
   types and the tags") replaces this list when Tyler has approved it:
   Infliction and Direct Damage are expected to go.
   ===================================================================== */
window.ITEM_TAGS = {
  'Sight Block': { category: 'Mitigation', def: 'Blocks line of sight: ranged abilities cannot pass through it.' },
  'Hazard Protection': { category: 'Mitigation', def: 'Protects its holder from a battlefield hazard.' },
  'Infliction': { category: 'Affliction', def: 'Inflicts a status effect.' },
  'Direct Damage': { category: 'Offense', def: 'Deals damage when it is used.' },
  'Terrain Creation': { category: 'Utility', def: 'Turns panels into a kind of terrain.' },
  'Ability Fuel': { category: 'Utility', def: 'Does nothing alone: certain Champions consume it to use an ability.' }
};
