/* =====================================================================
   HAZMAT SUIT — item data
   tools/site/sync_items.py writes items/hazmat-suit.html and this item's line in
   data/items.js from this file. Who creates it is read from the Champions' kits
   and `items` lists; its release follows theirs. Fields: data/items/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.ITEM_DATA = window.ITEM_DATA || {};
window.ITEM_DATA['hazmat-suit'] = {
  slug: 'hazmat-suit',
  name: 'Hazmat Suit',
  type: 'Trinket',
  universe: 'dc',
  art: 'images/item-images/hazmat-suit.png',

  summary: 'Protects the holder from "Acid Spill" for 4 hits; -1 MAX STA',
  description: 'A sealed, pressurized protective suit from the decontamination lockers at ACE Chemicals. It’s heavy, hot and miserable to move in, but it’s the only thing in the plant that lets you stand in the acid and walk back out.',

  effect: { name: 'Sealed Suit',
    lines: [
      'Works passively *while held*; it is never used with the "Item" basic ability.',
      'Negates all damage and inflictions from "Acid Spill" tiles, including flooded sectors. Each negated instance spends 1 Integrity.',
      '*If the holder is Submerged*, the suit halves the damage and blocks "Vulnerable" and "Poison", then is destroyed.',
      'Integrity: 4. The suit is destroyed at 0 Integrity.',
      '**−1 MAX STA** *while held*.',
      'A Champion can only hold one Hazmat Suit at a time. Found only in Hazmat Lockers, never on item spawn tiles.'
    ] },

  tags: ['Hazard Protection'],
  foundOn: [{ battlefield: 'ace-chemicals', spawn: 'Hazmat Lockers: 4 suits' }],

  changelog: []
};
