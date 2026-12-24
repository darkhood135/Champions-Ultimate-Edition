/* =====================================================================
   SMOKE GRENADE — item data
   tools/site/sync_items.py writes items/smoke-grenade.html and this item's line in
   data/items.js from this file. Who creates it is read from the Champions' kits
   and `items` lists; its release follows theirs. Fields: data/items/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.ITEM_DATA = window.ITEM_DATA || {};
window.ITEM_DATA['smoke-grenade'] = {
  slug: 'smoke-grenade',
  name: 'Smoke Grenade',
  type: 'Throwable',
  art: 'images/item-images/smoke-grenade.png',

  summary: 'Smoke cloud that inflicts "Disorient" and blocks line of sight for 2 turns',
  description: 'A compressed canister of dense particulate haze. When thrown, it bursts into a thick cloud that obscures sight lines and disrupts enemy aim — cheap, reliable, and the favorite tool of anyone who needs to disappear in a hurry. Especially common in stealth-leaning Champions\' kits and on urban battlefields where cover is already at a premium.',

  effect: { name: 'Deploy Smoke', target: 'One Panel + AoE (3 panels)', range: '6',
    lines: [
      'Generates a smoke cloud in a 3-panel radius around the targeted panel.',
      'All Champions inside the cloud (allies and enemies) are inflicted with "Disorient" for **2 turns**.',
      'The cloud blocks line of sight, preventing ranged abilities from passing through it for **2 turns**.',
      'Consumed on use.'
    ] },

  tags: ['Sight Block', 'ACC Down', 'Area of Effect'],
  foundOn: [{ battlefield: 'ace-chemicals', spawn: '2 tiles' }],

  changelog: []
};
