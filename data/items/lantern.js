/* =====================================================================
   LANTERN — item data
   tools/site/sync_items.py writes items/lantern.html and this item's line in
   data/items.js from this file. Who creates it is read from the Champions' kits
   and `items` lists; its release follows theirs. Fields: data/items/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   2026-12-24, Tyler's ruling: the flames stay for 2 battle turns. Not Terrain Creation (that tag is
   only for terrain with rules of its own on a battlefield page).
   ===================================================================== */
window.ITEM_DATA = window.ITEM_DATA || {};
window.ITEM_DATA['lantern'] = {
  slug: 'lantern',
  name: 'Lantern',
  type: 'Throwable',
  art: 'images/item-images/lantern.png',

  summary: 'Sets panels alight, inflicting "Burn" for 2 turns',
  description: 'A light source which serves as an easy fire-starter in a tough situation.',

  effect: { name: 'Break into Flames', target: 'One Panel + AoE (1 panel)', range: '6',
    lines: [
      'Sets flames in a 1-panel radius around the targeted panel for **2 battle turns**.',
      'All Champions in the flames are inflicted with "Burn" for **2 turns**, using a fixed **MAG of 200** in place of the inflictor\'s stat (*up to once per panel per turn*).',
      'Consumed on use.'
    ] },

  tags: ['Damage Over Time', 'Area of Effect'],
  foundOn: [{ battlefield: 'brooklyn-rooftops', spawn: '1 tile' }],

  changelog: []
};
