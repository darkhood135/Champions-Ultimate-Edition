/* =====================================================================
   BOOM TUBE — summon data
   tools/site/sync_summons.py writes summons/boom-tube.html and this summon's line in
   data/summons.js from this file. Its summoner, place in the order, colours and release
   come from the Champion who lists it in `summons`. Fields: data/summons/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.SUMMON_DATA = window.SUMMON_DATA || {};
window.SUMMON_DATA['boom-tube'] = {
  slug: 'boom-tube',
  name: 'Boom Tube',
  subtitle: 'Wormhole',
  role: 'Booster',
  duration: 'Temporary',
  art: 'images/summon-images/boom-tube.jpg',

  summary: 'Paired wormhole that teleports units to the other Tube; lasts 2 turns',
  description: [
    'With a thunderclap that gives the technology its name, Cyborg reaches into the alien machinery grafted deep within him and tears a searing tunnel through the fabric of space itself. A Boom Tube is no ordinary portal but a gift of otherworldly science — a wormhole that folds the distance between two points to nothing, so that a mile or a world away becomes a single stride. Through its crackling mouth comes aid the enemy never saw approaching: an ally ripped across the battlefield in the space of a heartbeat, arriving exactly where the fight needs them most, before the echo of the boom has even faded. For all the raw force it takes to bend space this way, the Tube is at heart a promise Victor makes to the people who count on him — that no distance is ever too great, and that help is always closer than it looks. Then the portal collapses in on itself with a second roll of thunder, leaving only the smell of burnt air and an enemy suddenly, gravely outnumbered.'
  ],
  quote: 'Look! It\'s some kind of tube... appearing out of thin air!',

  stats: { maxHp: 20000, size: '2x2' },
  vitals: {},

  tags: ['Stationary', 'Ally Reposition', 'Enemy Reposition', 'Damage Reduction'],

  kit: {
    passives: [
      { name: 'Wormhole Between Galaxies',
        effects: [
          'Pairs with the other Boom Tube spawned by Cyborg.',
          'Remains on the battlefield for 2 turns before disappearing.',
          'Any Champion who enters the 2x2 area this resides in will immediately be teleported adjacent to the other Boom Tube.',
          'Enemies of Cyborg cannot (willingly) use the wormhole.',
          'Cannot take ATK damage.'
        ] },
      { name: 'Sudden Banishment',
        effects: [
          'If spawned onto an enemy, the enemy is forcefully teleported adjacent to the other Boom Tube.',
          'If this wormhole is destroyed, the paired wormhole is also destroyed.'
        ] }
    ]
  },

  changelog: []
};
