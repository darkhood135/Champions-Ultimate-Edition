/* =====================================================================
   SUMMON DATA TEMPLATE — copy to data/summons/<slug>.js
   ---------------------------------------------------------------------
   One file per summon. tools/site/sync_summons.py writes the summon's
   sheet (summons/<slug>.html) and its line in data/summons.js from it;
   nothing on those is written by hand. This file replaces
   summons/template.html.

   What is NOT in this file, because it has one source somewhere else:
     the summoner, and the summon's place in the order
         the `summons` list in the summoner's data/champions/<slug>.js
         (add this slug there) and that Champion's line in data/roster.js
     the accent and the ability colours, the release badge
         the summoner's `colors` and `release` (set `colors` or `release`
         below only when this summon must differ)
     the universe link, the backdrop and the music
         the summoner's universe
     the art credit
         data/image-credits.js, keyed by the `art` path

   After copying: rename 'new-summon' below to the slug, fill every field,
   delete what doesn't apply and delete these instructions. Then
     python3 tools/site/sync_summons.py --apply
     python3 tools/roster/sync_link_pages.py --apply   (a line that names a link)
     node tools/roster/check_roster.js --strict

   Text: ability lines follow the Kit Spec (claude/champion-kit-spec.md,
   "Wording"): **bold** amounts, *italic* conditions, and statuses and
   links in "double quotes". Escape a ' inside '…' as \'.
   Files starting with _ are skipped by every tool.
   ===================================================================== */
window.SUMMON_DATA = window.SUMMON_DATA || {};
window.SUMMON_DATA['new-summon'] = {
  slug: 'new-summon',                         // = the file names: data/summons/<slug>.js, summons/<slug>.html
  name: 'New Summon',
  subtitle: 'Shown under the name',
  role: 'Booster',                            // a Champion role, or Adaptive (summons only: no fixed role)
  duration: 'Temporary',                      // Persistent (stays until defeated) | Temporary (leaves after its turns)
  // mount: true,                             // a rideable summon: adds the Mount badge, which leads to the Catechism's Mounting section
  art: 'images/summon-images/new-summon.jpg', // credit: data/image-credits.js, keyed by this path

  // one line, no full stop: the sheet adds it, and data/summons.js gets "Role · SIZE · <summary>" (tooltips on Champion sheets)
  summary: 'What it is and its key rule; how long it lasts',
  description: [
    'The full description, behind "Read full description". One string per paragraph.'
  ],
  quote: 'A line in its voice, or its summoner\'s, without quote marks.',

  // plain numbers, as in a Champion file. Leave OUT every stat the summon doesn't have: the sheet shows only
  // the rows that are here and names the rest in one line. `size` is always here.
  stats: { maxHp: 5000, def: 100, res: 100, size: '1x1' },      // maxHp atk mag heal def res acc crit critRate spd eva size
  vitals: { maxSta: 5 },                                         // maxEn maxSta regen ({} when it has none)
  // copiesStats: true,                       // only for a summon that takes another unit's stats (Champion Mimic): changes that one line

  tags: ['Mobile', 'Cover'],                  // names from data/tags.js, or data/summon-tags.js for tags only a summon carries

  // A summon's kit is fixed: every ability here is always active. Leave out `basic` and `specials` for a
  // summon with passives only. Ability fields: name, type, target, energy, cooldown, range (not on passives), effects[].
  // On the sheet: Basic, Special 1…, Passive 1… in this order.
  kit: {
    basic: { name: 'Basic Ability Name', type: 'Melee', target: 'One Enemy', energy: 'None', cooldown: 'None', range: '1',
      effects: [
        'Deals **120% ATK** damage to the target.'
      ] },
    specials: [
      { name: 'Special Name', type: 'Ranged', target: 'One Enemy', energy: '30', cooldown: '1 turn', range: '8',
        effects: [
          'Deals **300% MAG** damage to the target.'
        ] }
    ],
    passives: [
      { name: 'Passive 1 Name',
        effects: [
          '**+5% ATK** to "Link Name" allies *while alive*.'
        ] },
      { name: 'Passive 2 Name',
        effects: [
          'Expires after **2 turns**.'
        ] }
    ]
  },

  // Optional, only when this summon must differ from its summoner:
  // colors: { accent: '#22c55e', basic: '#4ade80', special1: '#16a34a', corePassive: '#bbf7d0', passive: '#efe4bf' },
  //          (Basic takes basic, Special n takes special<n>, Passive 1 takes corePassive, later passives take passive)
  // release: { version: 'v1.12.0', date: '2028-04-28' },

  // Balance changes after release, newest first (types: buff, nerf, rework). The release itself is not an
  // entry: it is the badge, taken from the summoner. Dates are ISO, as in a Champion file.
  changelog: [
    // { version: 'v1.0.1', date: '2027-05-12', changes: [{ type: 'rework', text: 'What changed.' }], rationale: 'Why (optional).' }
  ]
};
