/* =====================================================================
   EXPLOSIVE GEL — item data
   tools/site/sync_items.py writes items/explosive-gel.html and this item's line in
   data/items.js from this file. Who creates it is read from the Champions' kits
   and `items` lists; its release follows theirs. Fields: data/items/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   2026-12-24, Tyler's rulings on a Deployable (catechism.html#deployable): its last lines.
   ===================================================================== */
window.ITEM_DATA = window.ITEM_DATA || {};
window.ITEM_DATA['explosive-gel'] = {
  slug: 'explosive-gel',
  name: 'Explosive Gel',
  type: 'Deployable',
  universe: 'dc',
  art: 'images/item-images/explosive-gel.png',

  summary: 'Place it, then detonate: 500 damage within 3 panels (+800 to obstacles)',
  description: 'The Explosive Gel is a gadget and occasional weapon. The user can spray the gel on weak structures and detonate it at will. When triggered, any enemy in the blast radius is knocked to the ground.',

  effect: { name: 'Detonate', target: 'One Panel + AoE (3 panels)', range: '2',
    lines: [
      '*When used for the first time*, places explosive gel on the targeted panel.',
      '*When used again*, detonates the explosive gel and damages any obstacle, ally or enemy within a 3-panel radius around the targeted panel for **500 damage**.',
      'Deals an additional **800 damage** to obstacles.',
      'Any allies or enemies damaged by the explosive gel lose **50 EN** and **4 STA**.',
      'Only the Champion who placed the gel can detonate it, from any distance and without line of sight.',
      '*If that Champion is defeated first*, the gel is removed without detonating.',
      'Consumed on the second use (*when the gel is detonated*).'
    ] },

  tags: ['EN Drain', 'STA Drain', 'Area of Effect'],
  foundOn: [{ battlefield: 'ace-chemicals', spawn: '2 tiles' }],

  changelog: []
};
