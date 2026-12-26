/* =====================================================================
   THE PIRATE — enemy data
   tools/site/sync_enemies.py writes enemies/the-pirate.html from this file.
   His name, role, universe, release and rank are his line in data/enemy-roster.js.
   Fields: data/enemies/_template.js.
   Filled 2026-12-25 from the hand-written sheet (plan: Project doc claude/enemies-pages-plan.md);
   re-tagged and reworded the same day (claude/enemy-tags-draft.md, claude/enemy-wording-draft.md). `appearsOn` is battlefields/the-backrooms.html's own
   words, and each `behaviour` line is a line of his kit.
   ===================================================================== */
window.ENEMY_DATA = window.ENEMY_DATA || {};
window.ENEMY_DATA['the-pirate'] = {
  slug: 'the-pirate',
  subtitle: 'Still Life Entity',
  disposition: 'Neutral Hostile',
  art: 'images/enemy-images/the-pirate.jpg',
  colors: { accent: '#facc15', basic: '#facc15', special1: '#4c1d95', special2: '#b45309', passive1: '#ca8a04', passive2: '#fef9c3', ultimatum: '#7c2d12' },

  summary: 'Hunts the nearest Champion, bleeds and drags them, and heals on every bite',
  description: [
    'The Pirate is a Still Life — a flawed dimensional copy of Clark, a furniture store owner whose mascot costume the Backrooms decided to replicate in eight feet of distorted, barely-proportioned flesh. Peg leg made of chair wood. Arms that don’t fit the body. Face permanently set to a frown. He bleeds when hurt, which shouldn’t be possible for something like him — it hasn’t stopped him. He hunts by proximity, moving toward the nearest warm body with the unhurried certainty of something that doesn’t need to hurry, and he is considerably stronger than he has any right to be.'
  ],
  quote: 'She says we don’t have to change!',

  stats: { maxHp: 50000, atk: 800, mag: 0, heal: 0, def: 100, res: 100, acc: 77, crit: 200, critRate: 100, spd: 95, eva: 0, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 4, regen: 0 },

  tags: ['Mini-Boss', 'Self-Reposition', 'Enemy Reposition', 'Infliction Resist', 'DEF Down', 'RES Down', 'EVA Down', 'Stun', 'Damage Over Time', 'Healing', 'ULT Generation', 'Improved EN Gain', 'Improved STA Gain', 'Cooldown Reduction'],
  modes: ['Event Story', 'Arena'],

  appearsOn: [
    { battlefield: 'the-backrooms', spawn: '1 of 3 tiles · Hostile to All',
      rule: [
        'A neutral hostile enemy may spawn at one of the three pink tiles once a Champion has reached Floor 1 and at least 3 turns have passed.',
        'Each Champion standing on a False Exterior tile increases The Pirate\'s spawn chance by +3% that turn — up to +15% (raising the base 5% chance to a maximum of 20% per turn).',
        'Hostile to both teams. Spawns once only. A team can win regardless of his presence on the field.'
      ] }
  ],
  behaviour: [
    { from: 'Still Life', line: 'Always targets the nearest Champion in line of sight (with the exception of Champions with "Stealth" or "Invisible"). *If two are equally near*, one is chosen at random.' },
    { from: 'Relentless Pursuit', line: '**+1 MAX STA** for every turn The Pirate is present on the battlefield (up to a **MAX STA of 20**).' },
    { from: 'Drag', line: 'Can only be used *on a Champion with "Bleed"*.' }
  ],

  kit: {
    basic: { name: 'Inhuman Groans', type: 'Support', target: 'Self', energy: 'None', cooldown: 'None', range: 'N/A',
      effects: [
        'Reduces cooldowns of Bite and Drag by **1 turn**.',
        'Inflicts "Terrify" for **2 turns** to all Champions within 10 panels of The Pirate.'
      ] },
    specials: [
      { name: 'Bite', type: 'Melee', target: 'One Champion', energy: '80', cooldown: '1 turn', range: '1',
        effects: [
          'Deals **700% ATK** damage to the target.',
          'Inflicts 4 stacks of "Bleed" for **3 turns** to the target.',
          'Inflicts "Stun" for **1 turn** to the target.'
        ] },
      { name: 'Drag', type: 'Melee', target: 'One Champion', energy: '40', cooldown: '2 turns', range: '1',
        effects: [
          'Can only be used *on a Champion with "Bleed"*.',
          'Deals **300% ATK** damage to the target.',
          'Drags the target in the direction of the nearest other Champion in line of sight (pathfinding) by 1-4 panels (chosen randomly, with a **50%** chance for each added panel).',
          'Repositions The Pirate to one panel ahead of where he dragged the target, at no STA cost.'
        ] }
    ],
    passives: [
      { name: 'Relentless Pursuit',
        effects: [
          'Immune to all stunning inflictions ("Stun", "Frozen" and the like).',
          'STA regen increased to **100% of MAX STA** per turn.',
          'EN regen increased to **100% of MAX EN** per turn.',
          '**+1 MAX STA** for every turn The Pirate is present on the battlefield (up to a **MAX STA of 20**).',
          'Passive ULT gain is reduced to none.'
        ] },
      { name: 'Still Life',
        effects: [
          'Always targets the nearest Champion in line of sight (with the exception of Champions with "Stealth" or "Invisible"). *If two are equally near*, one is chosen at random.',
          'Restores **30% HP** *when Bite lands on its target*.',
          'Gains **50% ULT** each time an attack lands.'
        ] }
    ],
    ultimatum: { name: 'Toss', type: 'Melee', target: 'One Champion', range: '1', cost: '100% ULT',
      effects: [
        'Deals **500% ATK** damage to the target.',
        'Tosses the target 5 panels in a random cardinal direction (equal chances).',
        'Deals an additional **500% ATK** damage to the target *if they’re tossed into a wall*.'
      ] }
  },

  changelog: []
};
