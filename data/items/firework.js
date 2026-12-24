/* =====================================================================
   FIREWORK — item data
   tools/site/sync_items.py writes items/firework.html and this item's line in
   data/items.js from this file. Who creates it is read from the Champions' kits
   and `items` lists; its release follows theirs. Fields: data/items/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   2026-12-24, Tyler's ruling: its MAG damage is lowered by RES, as a MAG ability's is.
   ===================================================================== */
window.ITEM_DATA = window.ITEM_DATA || {};
window.ITEM_DATA['firework'] = {
  slug: 'firework',
  name: 'Firework',
  type: 'Throwable',
  art: 'images/item-images/firework.png',

  summary: '1,000 MAG damage to everyone within 1 panel',
  description: 'An exciting explosive that\'s sure to create quite the bang.',

  effect: { name: 'Thundering Boom', target: 'One Panel + AoE (1 panel)', range: '8',
    lines: [
      'Explodes in a 1-panel radius around the targeted panel.',
      'All Champions in the explosion take **1,000 MAG damage** (lowered by RES).',
      'Consumed on use.'
    ] },

  tags: ['Area of Effect'],
  foundOn: [{ battlefield: 'brooklyn-rooftops', spawn: '1 tile' }],

  changelog: []
};
