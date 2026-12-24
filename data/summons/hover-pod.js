/* =====================================================================
   HOVER POD — summon data
   tools/site/sync_summons.py writes summons/hover-pod.html and this summon's line in
   data/summons.js from this file. Its summoner, place in the order, colours and release
   come from the Champion who lists it in `summons`. Fields: data/summons/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.SUMMON_DATA = window.SUMMON_DATA || {};
window.SUMMON_DATA['hover-pod'] = {
  slug: 'hover-pod',
  name: 'Hover Pod',
  subtitle: 'Frieza\'s Hover Pod',
  role: 'Booster',
  duration: 'Temporary',
  mount: true,
  art: 'images/summon-images/hover-pod.jpg',

  summary: 'Airborne mount that takes 70% of the damage aimed at Frieza; lasts 3 turns',
  description: [
    'With a low hum of alien machinery, Frieza\'s personal hover pod glides onto the field — the floating throne from which an emperor surveys the ruin of worlds without ever deigning to stand. More command station than vehicle, its armored shell bristles with sensors that read a battlefield at a glance and systems that answer to its occupant\'s slightest whim, bearing them above the carnage with unbothered, gliding ease. It is a statement as much as a machine: that the one who rides it need not run, need not strain, need not so much as rise from their seat to reign over all beneath them. To sit in that pod is to regard a battle as a thing already won — and to remind every soul below exactly how far above them the master of the Frieza Force holds himself to be.'
  ],
  quote: 'Hello, monkeys!',

  stats: { maxHp: 5000, def: 100, res: 100, size: '1x1' },
  vitals: { maxSta: 5 },

  tags: ['Mobile', 'Mount', 'Airborne', 'Cover'],

  kit: {
    passives: [
      { name: 'Mobile Throne',
        effects: [
          'The summoner can ride and dismount from this summon at will.',
          'The rider cannot perform melee attacks while riding.',
          'The rider of this summon, when moving, will consume the summon\'s STA first (until depleted).',
          'The rider of this summon is considered airborne but cannot be grounded.'
        ] },
      { name: 'Protective Shell',
        effects: [
          '70% of the damage directed at the rider will instead be directed at this summon.',
          'This summon restores 5 STA per turn.',
          'Cannot receive healing or buffs from any source.',
          'Expires after 3 turns.'
        ] }
    ]
  },

  changelog: []
};
