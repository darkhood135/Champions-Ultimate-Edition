/* =====================================================================
   MEDKIT — item data
   tools/site/sync_items.py writes items/medkit.html and this item's line in
   data/items.js from this file. Who creates it is read from the Champions' kits
   and `items` lists; its release follows theirs. Fields: data/items/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.ITEM_DATA = window.ITEM_DATA || {};
window.ITEM_DATA['medkit'] = {
  slug: 'medkit',
  name: 'Medkit',
  type: 'Consumable',
  art: 'images/item-images/medkit.png',

  summary: 'Restores 1,500 HP',
  description: 'Emergency supplies to restore health and patch wounds.',

  effect: { name: 'Patch Up', target: 'User',
    lines: [
      'Restores **1,500 HP** to the user.',
      'Consumed on use.'
    ] },

  tags: ['Healing'],
  foundOn: [{ battlefield: 'brooklyn-rooftops', spawn: '2 tiles' }, { battlefield: 'ace-chemicals', spawn: '2 tiles' }],

  changelog: []
};
