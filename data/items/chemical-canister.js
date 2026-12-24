/* =====================================================================
   CHEMICAL CANISTER — item data
   tools/site/sync_items.py writes items/chemical-canister.html and this item's line in
   data/items.js from this file. Who creates it is read from the Champions' kits
   and `items` lists; its release follows theirs. Fields: data/items/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.ITEM_DATA = window.ITEM_DATA || {};
window.ITEM_DATA['chemical-canister'] = {
  slug: 'chemical-canister',
  name: 'Chemical Canister',
  type: 'Throwable',
  universe: 'dc',
  art: 'images/item-images/chemical-canister.png',

  summary: 'Turns panels into "Acid Spill" for 2 turns: 400 damage and "Poison"',
  description: 'A sealed sample canister of ACE Chemicals’ industrial runoff. It shatters on impact and leaves a pool of acid that eats through boots, armor and anyone careless enough to stand in it.',

  effect: { name: 'Corrosive Splash', target: 'One Panel + AoE (1 panel)', range: '6',
    lines: [
      'Shatters on the targeted panel, turning it and every panel within a 1-panel radius into "Acid Spill" for **2 battle turns**.',
      'Champions in the area (allies and enemies) immediately take **400 damage** and are inflicted with "Poison" for **2 turns** (using a fixed **ATK and MAG of 200** in place of the inflictor’s stats). This counts as their "Acid Spill" entry for the turn.',
      '"Acid Spill" tiles follow the rules on the ACE Chemicals battlefield page, on any battlefield. Great Vat panels are unaffected; a Corroded Catwalk panel in the area loses 1 Integrity.',
      'Consumed on use.'
    ] },

  tags: ['Terrain Creation', 'Damage Over Time', 'Area of Effect'],
  foundOn: [{ battlefield: 'ace-chemicals', spawn: '2 tiles' }],

  changelog: []
};
