/* =====================================================================
   LOKI CLONE — summon data
   tools/site/sync_summons.py writes summons/loki-clone.html and this summon's line in
   data/summons.js from this file. Its summoner, place in the order, colours and release
   come from the Champion who lists it in `summons`. Fields: data/summons/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.SUMMON_DATA = window.SUMMON_DATA || {};
window.SUMMON_DATA['loki-clone'] = {
  slug: 'loki-clone',
  name: 'Loki Clone',
  subtitle: 'Trickery of Loki Laufeyson',
  role: 'Blaster',
  duration: 'Persistent',
  art: 'images/summon-images/loki-clones.jpg',

  summary: 'Disguised as Loki; explodes when defeated',
  description: [
    'At a whispered word and a flick of green light, a second Loki steps out of the empty air — the same sly smile, the same cutting voice, the same easy contempt, wearing the God of Mischief\'s face down to the last detail. It is a lie given just enough substance to matter: a conjured double that moves and strikes and taunts exactly as its maker would, sowing the one weapon Loki prizes above all others — doubt. Which of the two is the true god and which the phantom? By the time an enemy commits to an answer, the trap has usually already sprung, for the clone\'s purpose was never simply to fight but to make every choice on the battlefield a guess. And when at last it is struck down or its work is done, the duplicate does not fall so much as unravel, dissolving into a ribbon of smoke and the faint, fading sound of laughter — leaving its foes to wonder, uneasily, whether they ever managed to lay a hand on the real Loki at all.'
  ],
  quote: 'I am everywhere!',

  stats: { maxHp: 5000, atk: 190, mag: 380, heal: 0, def: 60, res: 120, acc: 97, crit: 150, critRate: 25, spd: 116, eva: 0, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 6, regen: 3 },

  tags: ['Mobile', 'RES Down', 'Affliction Boost', 'Area of Effect', 'Death Explosion', 'Decoy', 'Resource Refill'],

  kit: {
    basic: { name: 'Staff Swing', type: 'Melee', target: 'One Enemy', energy: 'None', cooldown: 'None', range: '1',
      effects: [
        'Deals 120% ATK damage to the target.',
        '30% chance to inflict "Sting" on the target for 4 turns.',
        'Loki allies (clones included) restore 10 EN.'
      ] },
    specials: [
      { name: 'Mystical Missile', type: 'Ranged', target: 'One Enemy + AoE (1 Panel)', energy: '30', cooldown: '1 turn', range: '8',
        effects: [
          'Deals 320% MAG damage to all enemies within 1 panel of the target (target included).',
          '30% chance to inflict "Sting" on all enemies within 1 panel of the target (target included) for 4 turns.'
        ] }
    ],
    passives: [
      { name: 'Cruel Trick',
        effects: [
          'Deals an additional 50% MAG damage when using Mystical Missile if Loki attacked that target within the past 2 turns.',
          'Explodes (dealing 250% MAG damage to all enemies within 2 panels) when defeated (includes being destroyed by Loki).',
          'Infliction chances are increased by 20%.',
          'Upon swapping positions with Loki, completely hides current HP for Loki (clones included) allies for 1 turn.'
        ] },
      { name: 'Fading Mirage',
        effects: [
          'Cannot receive healing from any source, including its own abilities.',
          'Cannot receive buffs from allies.',
          'Defeated instantly if Loki is defeated (does not trigger explosion).',
          'Persists until defeated (no duration limit).',
          'Disguised as Loki: enemies see Loki\'s stats, vitals and MAX HP instead of its own, and its current HP is shown scaled to Loki\'s MAX HP.'
        ] }
    ]
  },

  changelog: []
};
