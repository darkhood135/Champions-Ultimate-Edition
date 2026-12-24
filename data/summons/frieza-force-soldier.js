/* =====================================================================
   FRIEZA FORCE SOLDIER — summon data
   tools/site/sync_summons.py writes summons/frieza-force-soldier.html and this summon's line in
   data/summons.js from this file. Its summoner, place in the order, colours and release
   come from the Champion who lists it in `summons`. Fields: data/summons/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.SUMMON_DATA = window.SUMMON_DATA || {};
window.SUMMON_DATA['frieza-force-soldier'] = {
  slug: 'frieza-force-soldier',
  name: 'Frieza Force Soldier',
  subtitle: 'Loyal Follower of Frieza',
  role: 'Blaster',
  duration: 'Persistent',
  art: 'images/summon-images/frieza-force-soldier.jpg',

  summary: 'Gains "Taunt" when summoned; Frieza gains "Focus" when it dies',
  description: [
    'At a summons, one of the countless soldiers of the Frieza Force drops onto the battlefield — armored, scouter gleaming, and utterly expendable. Drawn from a hundred conquered worlds and welded into a single vast machine of empire, these troopers fight not out of loyalty but out of terror, for the only thing more dangerous than the enemy in front of them is the master who sent them. Individually they pose little threat to a true warrior; their blasts and blades were forged for purging the defenseless, not dueling the mighty. But they never arrive alone, and they never stop coming — because in Frieza\'s empire a soldier is not a person but a resource, endlessly replaceable, spent as freely as ammunition by a ruler who reckons their lives as worth precisely nothing.'
  ],
  quote: 'Lord Frieza!',

  stats: { maxHp: 1800, atk: 50, mag: 120, heal: 0, def: 10, res: 20, acc: 85, crit: 110, critRate: 5, spd: 119, eva: 0, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 12, regen: 0 },

  tags: ['Mobile', 'Taunt', 'RES Down', 'ATK Up', 'MAG Up', 'ACC Up'],

  kit: {
    basic: { name: 'Clumsy Swings', type: 'Melee', target: 'One Enemy', energy: 'None', cooldown: 'None', range: '1',
      effects: [
        'Deals 70% ATK damage to the target.',
        'Frieza restores 10 EN.'
      ] },
    specials: [
      { name: 'Energy Blast', type: 'Ranged', target: 'One Enemy', energy: '100', cooldown: '1 turn', range: '6',
        effects: [
          'Deals 120% MAG damage to the target.',
          'Inflicts 2 stacks of "Sting" for 4 turns to the target.'
        ] }
    ],
    passives: [
      { name: 'Blind Loyalty',
        effects: [
          'Gains "Taunt" for 1 turn upon being summoned.',
          'Extends any buffs on self by 1 turn upon surviving a received attack.',
          '+5% ATK and MAG to "Frieza Force" allies while alive.'
        ] },
      { name: 'Crushing Reality',
        effects: [
          'Upon death, Frieza gains "Focus" for 2 turns.',
          'Cannot receive healing from any source, including its own abilities.',
          'Cannot receive buffs from allies (self excluded).',
          'Persists until defeated (no duration limit).'
        ] }
    ]
  },

  changelog: []
};
