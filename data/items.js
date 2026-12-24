/* =====================================================================
   ITEMS — icon, page and one-line description for every item
   Written by tools/site/sync_items.py from data/items/<slug>.js, A to Z.
   Never edited by hand: change the item's data file and run the script.
   'desc' is type · the file's summary. A Champion's items[] lists the
   items it creates (the script checks that list against the kits).
   Read by js/champion-sheet.js (the Items panel, links and tooltips from
   quoted names), tools/site/sync_home.py (the count) and check_roster.js.
   ===================================================================== */
window.ITEMS = {
  'chaos-emerald': { name: 'Chaos Emerald', img: 'images/item-images/chaos-emerald.jpg', href: 'items/chaos-emerald.html', type: 'Trinket', desc: 'Trinket · Does nothing alone, but certain Champions consume them; up to 7 per team' },
  'chemical-canister': { name: 'Chemical Canister', img: 'images/item-images/chemical-canister.png', href: 'items/chemical-canister.html', type: 'Throwable', desc: 'Throwable · Turns panels into "Acid Spill" for 2 turns: 400 damage and "Poison"' },
  'explosive-gel': { name: 'Explosive Gel', img: 'images/item-images/explosive-gel.png', href: 'items/explosive-gel.html', type: 'Deployable', desc: 'Deployable · Place it, then detonate: 500 damage within 3 panels (+800 to obstacles)' },
  'firework': { name: 'Firework', img: 'images/item-images/firework.png', href: 'items/firework.html', type: 'Throwable', desc: 'Throwable · 1,000 MAG damage to everyone within 1 panel' },
  'hazmat-suit': { name: 'Hazmat Suit', img: 'images/item-images/hazmat-suit.png', href: 'items/hazmat-suit.html', type: 'Trinket', desc: 'Trinket · Protects the holder from "Acid Spill" for 4 hits; -1 MAX STA' },
  'lantern': { name: 'Lantern', img: 'images/item-images/lantern.png', href: 'items/lantern.html', type: 'Throwable', desc: 'Throwable · Sets panels alight, inflicting "Burn" for 2 turns' },
  'medkit': { name: 'Medkit', img: 'images/item-images/medkit.png', href: 'items/medkit.html', type: 'Consumable', desc: 'Consumable · Restores 1,500 HP' },
  'senzu-bean': { name: 'Senzu Bean', img: 'images/item-images/senzu-bean.png', href: 'items/senzu-bean.html', type: 'Consumable', desc: 'Consumable · Restores all HP (up to 8,000 after the first), EN and STA' },
  'smoke-grenade': { name: 'Smoke Grenade', img: 'images/item-images/smoke-grenade.png', href: 'items/smoke-grenade.html', type: 'Throwable', desc: 'Throwable · Smoke cloud that inflicts "Disorient" and blocks line of sight for 2 turns' }
};
