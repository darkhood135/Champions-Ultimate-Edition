/* =====================================================================
   SENZU BEAN — item data
   tools/site/sync_items.py writes items/senzu-bean.html and this item's line in
   data/items.js from this file. Who creates it is read from the Champions' kits
   and `items` lists; its release follows theirs. Fields: data/items/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.ITEM_DATA = window.ITEM_DATA || {};
window.ITEM_DATA['senzu-bean'] = {
  slug: 'senzu-bean',
  name: 'Senzu Bean',
  type: 'Consumable',
  universe: 'dragon-ball',
  art: 'images/item-images/senzu-bean.png',

  summary: 'Restores all HP (up to 8,000 after the first), EN and STA',
  description: 'Mystical beans with immense rejuvenation properties.',

  effect: { name: 'Senzu Consumption', target: 'User',
    lines: [
      'Restores all of the user\'s HP *the first time they consume a Senzu Bean in a battle*.',
      '*From the user\'s second Senzu Bean onward*, restores up to **8,000 HP** instead.',
      'Restores all EN and STA.'
    ] },

  tags: ['Healing', 'Resource Refill'],
  foundOn: [],

  changelog: []
};
