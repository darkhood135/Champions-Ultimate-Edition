/* =====================================================================
   ENEMY DATA TEMPLATE — copy to data/enemies/<slug>.js
   ---------------------------------------------------------------------
   One file per finished enemy. tools/site/sync_enemies.py writes the
   enemy's sheet (enemies/<slug>.html) from it; nothing on the sheet is
   written by hand. Plan: Project doc claude/enemies-pages-plan.md.

   What is NOT in this file, because it has one source somewhere else:
     name, role, universe, release, rank
         the enemy's line in data/enemy-roster.js (add `finished: true` there)
     its place in the order
         worked out: release, then A to Z (a leading "The" ignored)
     the backdrop and the music
         its universe's (Multiversal's for 'multiversal')
     a battlefield's name and picture
         the battlefield's page (battlefields/<slug>.html) and images/battlefields/<slug>.jpg
     the art credit
         data/image-credits.js, keyed by the `art` path. A picture with no
         entry there is not shown: the sheet draws a lettered tile

   After copying: rename 'new-enemy' below to the slug, fill every field,
   delete what doesn't apply and delete these instructions. Then
     python3 tools/site/sync_enemies.py --apply
     node tools/roster/check_roster.js --strict

   Text: ability lines follow the Kit Spec (claude/champion-kit-spec.md,
   "Wording"): **bold** amounts, *italic* conditions, and statuses in
   "double quotes" (a status becomes a term that opens its box). An enemy
   carries no links, so a link's name in quotes stays plain words.
   Escape a ' inside '…' as \'. Files starting with _ are skipped by every tool.
   ===================================================================== */
window.ENEMY_DATA = window.ENEMY_DATA || {};
window.ENEMY_DATA['new-enemy'] = {
  slug: 'new-enemy',                          // = the file names: data/enemies/<slug>.js, enemies/<slug>.html
  subtitle: 'Shown under the name',
  disposition: 'Hostile',                     // Hostile (to your team) | Neutral Hostile (to both teams); the badge leads to its definition in The Catechism (Enemies)
  art: 'images/enemy-images/new-enemy.jpg',   // one picture per enemy. Credit: data/image-credits.js, keyed by this path
  // focus: '50% 22%',                        // only for a picture whose subject is not where a face usually is
  // its own colours, as a Champion has. accent: the name and the page. Each ability takes its slot's colour, else the accent:
  // basic, special1, special2 …, passive1, passive2 …, ultimatum
  colors: { accent: '#f87171', basic: '#f87171', special1: '#b91c1c', passive1: '#fca5a5' },

  summary: 'One line, no full stop: whom it goes for, what it does to them',
  description: [
    'The full description, behind "Read full description". One string per paragraph. What it is; no rules.'
  ],
  quote: 'A line in its voice, without quote marks.',

  // Plain numbers at the level Champion sheets use. Every stat with a value is shown, a 0 too.
  // Leave OUT a stat the enemy does not have at all (N/A): the sheet then names it in one quiet line. `size` is always here.
  stats: { maxHp: 12000, atk: 300, mag: 0, heal: 0, def: 80, res: 80, acc: 90, crit: 150, critRate: 10, spd: 100, eva: 0, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 6, regen: 3 },                   // maxEn maxSta regen ({} when it has none)

  // names from data/tags.js, or data/enemy-tags.js for tags only an enemy carries (Boss, Mini-Boss: the same as `rank` in its roster line)
  tags: ['Damage Over Time'],
  // where it is fought: Main Story, Event Story, Arena, Clash, The Dark Dimension, Crisis on Infinite Earths, Flashpoint, Danger Room
  // (MODES in tools/site/sync_enemies.py; each chip leads to that mode in The Catechism). Missions by name are not shown.
  modes: ['Main Story'],

  // The battlefields it appears on ([] when it only comes with missions or waves). `spawn` is, word for word, the line
  // under its name in that battlefield page's "Enemies on Map"; each `rule` line is one or more whole sentences that page
  // writes about it in a list entry. The battlefield pages are still hand-written: check_roster.js compares the two, both ways.
  appearsOn: [
    // { battlefield: 'the-backrooms', spawn: '1 of 3 tiles · Hostile to All', rule: ['May spawn at …'] }
  ],
  // Lines of its own kit that say whom it targets and how it moves: `from` is the ability's name, `line` one of its
  // effect lines, word for word (the line stays in the kit too). [] for none: the sheet then has no Behaviour panel.
  behaviour: [
    // { from: 'Passive 1 Name', line: 'Always targets the nearest Champion.' }
  ],
  // What it gives. Leave the field out until it is decided: the sheet then has no Rewards panel.
  // rewards: [{ when: 'On defeat', what: 'What the team gets.' }],

  // An enemy's kit is fixed: every ability here is always active. Leave out what it does not have.
  // Ability fields: name, type, target, energy, cooldown, range (not on passives), cost (an ULTIMATUM), effects[].
  // Effect lines follow the Kit Spec's forms (**bold** amounts and durations, *italic* conditions, "quoted" statuses), and on an
  // enemy's sheet "enemy" never means a Champion: write "the target", "its target" or "a Champion", and name the enemy itself.
  // On the sheet: Basic, Special 1…, Passive 1…, ULTIMATUM, in this order.
  kit: {
    basic: { name: 'Basic Ability Name', type: 'Melee', target: 'One Champion', energy: 'None', cooldown: 'None', range: '1',
      effects: [
        'Deals **120% ATK** damage to the target.'
      ] },
    specials: [
      { name: 'Special Name', type: 'Melee', target: 'One Champion', energy: '40', cooldown: '2 turns', range: '1',
        effects: [
          'Inflicts "Bleed" for **2 turns** to the target.'
        ] }
    ],
    passives: [
      { name: 'Passive 1 Name',
        effects: [
          'Always targets the nearest Champion.'
        ] }
    ]
    // , ultimatum: { name: 'ULTIMATUM Name', type: 'Melee', target: 'One Champion', range: '1', cost: '100% ULT', effects: ['…'] }
  },

  // Phases (a second kit, drawn as a Champion's forms are) are built with the first enemy that has one: no field yet.

  // Balance changes after release, newest first (types: buff, nerf, rework). The release itself is not an
  // entry: it is the badge, from the roster line. Dates are ISO, as in a Champion file.
  changelog: [
    // { version: 'v1.29.1', date: '2029-10-12', changes: [{ type: 'nerf', text: 'What changed.' }], rationale: 'Why (optional).' }
  ]
};
