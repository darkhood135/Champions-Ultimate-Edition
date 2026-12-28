/* =====================================================================
   ITEM DATA TEMPLATE — copy to data/items/<slug>.js
   ---------------------------------------------------------------------
   One file per item. tools/site/sync_items.py writes the item's sheet
   (items/<slug>.html) and its line in data/items.js from it; nothing on
   those is written by hand.

   What is NOT in this file, because it has one source somewhere else:
     who creates the item, and the "In <Champion>'s kit" cards
         the Champions' data files: every ability of a Leader Ability or
         kit with a line that names the item ("New Item" in quotes, or
         New Item item). A Champion whose line Gains or Grants it is a
         creator, and must list this slug in `items` (and the reverse).
     the item's place in the order
         A to Z by name, a leading "The" ignored
     the release badge
         the earliest release among the Champions who create it; else the
         earliest among the battlefields that spawn it; else the launch (set
         `release` below only when the item must differ)
     the type's colour, how the type is used, its Catechism address
         the TYPES table at the top of tools/site/sync_items.py
     the backdrop, the music and the universe link
         the item's `universe` (lore/data/ambience.js, data/links.js)
     the art credit
         data/image-credits.js, keyed by the `art` path. A picture with no
         entry there is not shown: the sheet draws a lettered tile.
     where it is found
         the battlefields' files: an item is found on every battlefield whose
         `items` lists this slug (data/battlefields/<slug>.js), with the spawn
         text that file gives it; the battlefield's name is its line in
         data/battlefield-roster.js and its picture its file's `art`. This
         file has no `foundOn`: one that has is refused.

   After copying: rename 'new-item' below to the slug, fill every field,
   delete what doesn't apply and delete these instructions. Then
     python3 tools/site/sync_items.py --apply
     python3 tools/site/sync_home.py --apply      (the count of items)
     node tools/roster/check_roster.js --strict
   An item a battlefield spawns is added to that battlefield's `items`
   (data/battlefields/<slug>.js), not here.

   Text: effect lines follow the Kit Spec (claude/champion-kit-spec.md,
   "Wording"): **bold** amounts, *italic* conditions, and statuses and
   links in "double quotes". Escape a ' inside '…' as \'.
   Files starting with _ are skipped by every tool.
   ===================================================================== */
window.ITEM_DATA = window.ITEM_DATA || {};
window.ITEM_DATA['new-item'] = {
  slug: 'new-item',                           // = the file names: data/items/<slug>.js, items/<slug>.html
  name: 'New Item',
  type: 'Throwable',                          // Consumable | Throwable | Deployable | Trinket
  // universe: 'dc',                          // the item's home universe (a universe id): its sheet's backdrop and music. Leave out for Multiversal
  art: 'images/item-images/new-item.jpg',     // square, 800px or more; credit: data/image-credits.js, keyed by this path
  // focus: '50% 40%',                        // only for a picture whose subject is off-centre (crops are centred)

  // one line, no type and no full stop: the sheet adds it, and data/items.js gets "Type · <summary>" (tooltips on Champion sheets)
  summary: 'What it does, in one line',
  description: 'What the item is, in a sentence or a short paragraph. No rules here: they are the effect\'s lines.',

  // The one effect. `target` and `range` as an ability's meta line has them; leave `range` out when it has none
  // (an item used on its holder). A Trinket is held, never used: leave out `target` and `range` too.
  effect: { name: 'Effect Name', target: 'One Panel + AoE (1 panel)', range: '6',
    lines: [
      'What happens, one string per line.',
      'Consumed on use.'
    ] },

  tags: ['Area of Effect'],                   // names from data/tags.js, or data/item-tags.js for tags only an item carries

  // Optional, only when the item must differ from the Champions who create it and the battlefields that spawn it:
  // release: { version: 'v1.12.0', date: '2028-04-28' },

  // Balance changes after release, newest first (types: buff, nerf, rework). The release itself is not an
  // entry: it is the badge. Dates are ISO, as in a Champion file.
  changelog: [
    // { version: 'v1.0.1', date: '2027-05-12', changes: [{ type: 'rework', text: 'What changed.' }], rationale: 'Why (optional).' }
  ]
};
