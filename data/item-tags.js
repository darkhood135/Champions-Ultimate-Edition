/* =====================================================================
   ITEM TAGS — the mechanic tags only an item can carry
   Edited by hand. An item's `tags` (data/items/<slug>.js) come from
   data/tags.js, the Champions' list, wherever the tag exists there, by the
   Champions' placement rules (a status is tagged by what it does: "Poison"
   and "Burn" are Damage Over Time, "Disorient" is ACC Down). A tag no
   Champion can carry lives here, with a category from the same six and a
   one-line definition, so the Champions page's filter never shows it.
   The same name must not be in both files: when a Champion first does what
   one of these says, the tag moves to data/tags.js.
   Not tags: dealing damage, a drawback on the item's own holder, and the
   item's type, source and universe (those are fields).
   2026-12-24: the re-tag Tyler approved (Project doc
   claude/item-tags-draft.md). "Infliction" and "Direct Damage" went.
   ===================================================================== */
window.ITEM_TAGS = {
  'Sight Block': { category: 'Mitigation', def: 'Blocks line of sight: ranged abilities cannot pass through it.' },
  'Hazard Protection': { category: 'Mitigation', def: 'Protects its holder from a battlefield hazard.' },
  'Terrain Creation': { category: 'Utility', def: 'Turns panels into a kind of terrain.' },
  'Ability Fuel': { category: 'Utility', def: 'Does nothing alone: certain Champions consume it to use an ability.' }
};
