/* =====================================================================
   CHAOS EMERALD — item data
   tools/site/sync_items.py writes items/chaos-emerald.html and this item's line in
   data/items.js from this file. Who creates it is read from the Champions' kits
   and `items` lists; its release follows theirs. Fields: data/items/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.ITEM_DATA = window.ITEM_DATA || {};
window.ITEM_DATA['chaos-emerald'] = {
  slug: 'chaos-emerald',
  name: 'Chaos Emerald',
  type: 'Trinket',
  universe: 'sonic-the-hedgehog',
  art: 'images/item-images/chaos-emerald.jpg',

  summary: 'Does nothing alone, but certain Champions consume them; up to 7 per team',
  description: 'One of seven ancient gems said to hold limitless power, a Chaos Emerald answers to the heart of whoever holds it. Alone, it does little more than glow warm in the hand; unified with the rest, it can turn hope into a miracle for the hero who knows how to call on it.',

  effect: { name: 'Power When Unified',
    lines: [
      'Works passively *while held*; it is never used with the "Item" basic ability.',
      'Can stack up to 7 in a single inventory (instead of the default 3).',
      'A team cannot hold more than 7 of this item at a time (the item will simply not spawn in *if the team has 7*).',
      'Cannot be stolen *if the stealer\'s team has 7 of this item*.',
      '*If stolen*, returns to the original owner *if the owner damages the one who stole it* (only applies to the first owner).',
      'Does nothing by itself, but can be consumed by certain Champions to unleash new abilities.'
    ] },

  tags: ['Ability Fuel'],
  foundOn: [],

  changelog: []
};
