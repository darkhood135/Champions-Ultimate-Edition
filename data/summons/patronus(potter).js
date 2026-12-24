/* =====================================================================
   PATRONUS (POTTER) — summon data
   tools/site/sync_summons.py writes summons/patronus(potter).html and this summon's line in
   data/summons.js from this file. Its summoner, place in the order, colours and release
   come from the Champion who lists it in `summons`. Fields: data/summons/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.SUMMON_DATA = window.SUMMON_DATA || {};
window.SUMMON_DATA['patronus(potter)'] = {
  slug: 'patronus(potter)',
  name: 'Patronus (Potter)',
  subtitle: 'Stag Patronus',
  role: 'Booster',
  duration: 'Temporary',
  art: 'images/summon-images/potter-patronus.jpg',

  summary: 'Can\'t be damaged; -30% ATK and MAG to enemies within 5 panels',
  description: [
    'Harry learned the charm at thirteen, with the dementors pressing closer every time he faltered — creatures that dragged up the final screams of a mother he could not remember, and forced a boy with precious little to call happy to reach for the brightest thing he had. What he found was never one perfect memory so much as a stubborn certainty: that he had been loved, wholly and on purpose, by people who gave everything so that he could live. At his word, a stag of brilliant silver bursts from his wand and lowers its antlers to the dark — the very shape his father once wore as Prongs, running beside his friends beneath the full moon long before Harry was born. It crosses the battlefield in great untouchable bounds, its bellow stinging the enemy and its light carrying Harry’s voice and resolve to any ally who needs them, and wherever it runs, the cold gives way. Once, across a black lake, Harry watched that stag drive back a hundred dementors and believed for a single heartbeat that his father had come to save him — until he understood it had been himself all along. For Harry, casting it is less a spell than a homecoming — proof, written in light, that the people he lost never truly left him, and that their love still runs on ahead of him, clearing the way.'
  ],
  quote: 'Expecto Patronum!',

  stats: { acc: 100, spd: 130, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 3, regen: 0 },

  tags: ['Mobile', 'Damage Reduction', 'ATK Down', 'MAG Down', 'RES Down', 'ATK Up', 'MAG Up', 'STA Support'],

  kit: {
    basic: { name: 'Mystical Roar', type: 'Support', target: 'All Enemies in Range', energy: 'None', cooldown: 'None', range: '5',
      effects: [
        'Inflicts "Sting" for 3 turns to all enemies in range.',
        'Harry Potter restores 20 EN and 3 STA.'
      ] },
    specials: [
      { name: 'Distant Communication', type: 'Support', target: 'One Ally', energy: '10', cooldown: '1 turn', range: '30',
        effects: [
          'The targeted ally gains "Might" and "Technique" for 3 turns.'
        ] }
    ],
    passives: [
      { name: 'Leaps and Bounds',
        effects: [
          'Cannot receive any damage from any source whatsoever.',
          '-30% ATK and MAG to all enemies within 5 panels.',
          '"Vast Darkness" enemies or allies within 3 panels cannot deal damage.',
          'Harry is immune to damage from "Vast Darkness" enemies while self is present on the battlefield.'
        ] },
      { name: 'Happy Days',
        effects: [
          'Cannot receive healing from any source, including its own abilities.',
          'Cannot receive buffs from allies (self excluded).',
          'Persists until Harry is defeated or after the duration expires.'
        ] }
    ]
  },

  changelog: []
};
