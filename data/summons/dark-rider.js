/* =====================================================================
   DARK RIDER — summon data
   tools/site/sync_summons.py writes summons/dark-rider.html and this summon's line in
   data/summons.js from this file. Its summoner, place in the order, colours and release
   come from the Champion who lists it in `summons`. Fields: data/summons/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.SUMMON_DATA = window.SUMMON_DATA || {};
window.SUMMON_DATA['dark-rider'] = {
  slug: 'dark-rider',
  name: 'Dark Rider',
  subtitle: 'Shadow\'s Motorcycle',
  role: 'Booster',
  duration: 'Temporary',
  mount: true,
  art: 'images/summon-images/dark-rider.jpg',

  summary: 'Mount that soaks damage aimed at Shadow; explodes if destroyed; lasts 2 turns',
  description: [
    'With a snarl of its engine, the Dark Rider tears onto the battlefield, black and crimson as its master: a heavy, low-slung motorcycle that Shadow has never once needed and rides anyway. The Ultimate Life Form could leave it in the dust on his own two feet, but speed was never the point. The machine lets him fight on the move, hands free for a Chaos Spear or a weapon, its armored frame taking the punishment that would otherwise land on him while he carves through the enemy line at full throttle. There is a cold, deliberate style to it, too: the roar that announces him long before he arrives, the skid that stops him exactly where he means to be, the unhurried way he swings down from the seat once the fight is done. Shadow would deny it has anything to do with image. Everyone else knows better.'
  ],
  quote: 'Where\'s that damn fourth Chaos Emerald?',

  stats: { maxHp: 3200, atk: 300, def: 180, res: 20, size: '1x1' },
  vitals: { maxSta: 10 },

  tags: ['Mobile', 'Mount', 'Cover', 'Death Explosion'],

  kit: {
    passives: [
      { name: 'Riding in Style',
        effects: [
          'The summoner can ride and dismount from this summon at will.',
          'The rider cannot perform attacks while riding (excluding Pistol Fire).',
          'The rider of this summon, when moving, will consume the summon\'s STA first (until depleted).',
          'The rider dismounts automatically upon transforming.'
        ] },
      { name: 'Metal Exterior',
        effects: [
          '60% of ATK damage directed at the rider will instead be directed at this summon.',
          '30% of MAG damage directed at the rider will instead be directed at this summon.',
          'This summon restores 5 STA per turn.',
          'Cannot receive healing or buffs from any source.',
          'Expires after 2 turns.',
          'Deals 200% ATK damage to any ally or enemy within 1 panel of this mount if it is destroyed prior to expiration.',
          'The damage upon destruction does not affect Shadow.'
        ] }
    ]
  },

  changelog: []
};
