/* =====================================================================
   CHAMPION DATA TEMPLATE — copy to data/champions/<slug>.js
   ---------------------------------------------------------------------
   One file per Champion. js/champion-sheet.js draws it into
   champions/<slug>.html (a stub: same head and script tags as every other
   sheet, <body data-champion="<slug>">). The authoring format that maps
   onto this file line for line is the Kit Spec (Claude project doc
   claude/champion-kit-spec.md). This file replaces the retired
   character-sheet-template.html.

   After copying: rename 'new-champion' below to the slug, fill every
   field, delete what doesn't apply (a second form, summons, items, …)
   and delete these instructions.

   Text: any string accepts **bold** and *italic* (ability text follows
   the emphasis rules in the Kit Spec). Put statuses, links, items,
   summons, domains and form names in "double quotes"; they become
   tooltips and links on the sheet. Escape a ' inside '…' as \' (or use
   "…" for that string).
   Files starting with _ are not loaded by any sheet and are skipped by
   the build tools.
   ===================================================================== */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['new-champion'] = {
  slug: 'new-champion',                       // = the file names: data/champions/<slug>.js, champions/<slug>.html
  name: 'New Champion',                       // also the base form's name
  realName: 'Real Name',
  role: 'Striker',                            // Striker | Breaker | Berserker | Blaster | Defender | Healer | Booster | Plunderer | Summoner
  universe: 'marvel',                         // a universe id in lore/data/ambience.js (backdrop + theme library row)
  pronoun: 'their',                           // his | her | their ("Read their story in The Archive")
  release: { version: 'v1.0.0', date: '2027-04-28' },   // from the release roadmap; v1.0.0 shows "Launch · v1.0.0"
  portrait: 'images/champion-images/new-champion.jpg',   // credit: data/image-credits.js, keyed by this path
  theme: 'champion-new-champion',             // track id in lore/data/ambience.js (no track yet → no theme box)

  bio: {
    tagline: 'One sentence shown on the identity card.',
    paragraphs: [
      'First paragraph, shown by "Read full biography".',
      'Second paragraph.'
    ],
    quote: 'A line in their voice, without quote marks.'
  },

  // plain numbers: the sheet adds % (acc, crit, critRate, eva, regen), thousands commas and ×
  stats: { maxHp: 10000, atk: 300, mag: 0, heal: 0, def: 100, res: 100, acc: 97, crit: 150, critRate: 20, spd: 110, eva: 5, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 3 },

  links: ['Marvel', 'Hero'],                  // names exactly as in data/links.js, in display order
  tags: ['ATK Up', 'Healing'],                // names exactly as in data/tags.js (grouped by category on the sheet)

  leader: {
    name: 'Leader Ability Name',
    effects: [
      '"Hero" allies gain **+10% ATK** in battle.'
    ]
  },

  // one hex per card slot; a transformation's colors override only the slots that change
  colors: {
    accent: '#f97316', leader: '#7c2d12', basic: '#fb923c',
    special1: '#ea580c', special2: '#1d4ed8', special3: '#334155', special4: '#9a3412',
    reserveSpecial: '#f97316', corePassive: '#fed7aa', passive: '#ffedd5', reservePassive: '#fdba74',
    ultimatum: '#c2410c', reserveUltimatum: '#9a3412'
    // synergy: '#…'  (optional: the Synergies menu's colour; default is the accent)
  },

  // forms[0] is the base form. Add a second entry only for a Champion with a Transformation.
  // In each list the first 4 specials, 2 passives and 1 ULTIMATUM are the active defaults; the rest are reserve.
  // Ability fields: name, type, target, energy, cooldown, range, cost (ULTIMATUM), effects[], plus
  //   transforms: '<base ability name>' on every ability of a transformation ("Transforms **X**" on the sheet).
  forms: [
    {
      id: 'base',
      name: 'New Champion',
      kind: 'base',
      tagline: 'Only shown when the Champion has a transformation: one italic line under the form bar.',
      kit: {
        basic: {
          name: 'Basic Ability Name', type: 'Melee', target: 'One Enemy', energy: 'None', cooldown: 'None', range: '1',
          effects: ['Deals **150% ATK** damage to the target.']
        },
        specials: [
          { name: 'Special 1', type: 'Ranged', target: 'One Enemy', energy: '40', cooldown: '3 turns', range: '8',
            effects: ['Deals **250% MAG** damage to the target.', '**70%** chance to inflict "Burn" on the target for **2 turns**.'] },
          { name: 'Special 2', type: 'Support', target: 'Self', energy: '30', cooldown: '4 turns', range: 'N/A', effects: ['…'] },
          { name: 'Special 3', type: 'Melee', target: 'One Enemy', energy: '30', cooldown: '2 turns', range: '1', effects: ['…'] },
          { name: 'Special 4', type: 'Support', target: 'One Ally', energy: '20', cooldown: '3 turns', range: '5', effects: ['…'] },
          { name: 'Special 5 (reserve)', type: 'Melee', target: 'One Enemy', energy: '30', cooldown: '3 turns', range: '1', effects: ['…'] },
          { name: 'Special 6 (reserve)', type: 'Ranged', target: 'One Enemy', energy: '30', cooldown: '3 turns', range: '6', effects: ['…'] }
        ],
        corePassive: { name: 'Core Passive Name', effects: ['…'] },
        passives: [
          { name: 'Passive 1', effects: ['**+10% ATK** *while above 50% HP*.'] },
          { name: 'Passive 2', effects: ['…'] },
          { name: 'Passive 3 (reserve)', effects: ['…'] },
          { name: 'Passive 4 (reserve)', effects: ['…'] }
        ],
        ultimatums: [
          { name: 'ULTIMATUM 1', type: 'Melee', target: 'One Enemy', range: '1', cost: '100% ULT', effects: ['Deals **800% ATK** damage to the target.'] },
          { name: 'ULTIMATUM 2 (reserve)', type: 'Support', target: 'Self', cost: '100% ULT', effects: ['…'] }
        ]
      }
    }
    /* , {
      id: 'form-id',                                   // deep link: champions/<slug>.html#form-form-id
      name: 'New Champion (Form)',                     // "Name (Form)"
      kind: 'transformation',
      tagline: 'One italic line under the form bar.',
      portrait: 'images/champion-images/transformations/new-champion(form-id).jpg',
      theme: 'champion-new-champion-form-id',          // until this track exists: "Not added yet", base theme keeps playing
      colors: { accent: '#ef4444', special1: '#b91c1c' },
      statChanges: { atk: 100, def: -40, maxEn: 30 },  // added to the base values (negatives allowed)
      kit: { basic: { name: '…', transforms: 'Basic Ability Name', type: 'Melee', target: 'One Enemy', energy: 'None', cooldown: 'None', range: '1', effects: ['…'] },
             specials: [ … each with transforms: '<base special>' … ], corePassive: { … }, passives: [ … ], ultimatums: [ … ] }
    } */
  ],

  summons: [],                                // slugs from data/summons.js, e.g. ['bar-counter']
  items: [],                                  // slugs from data/items.js, e.g. ['smoke-grenade']

  synergies: [
    {
      name: 'Synergy Name',
      partner: 'spider-man',                  // data/roster.js slug (a partner without a sheet works too)
      // partnerReal: '…',                    // only when the partner's real name should differ from the roster's
      // bondRank: 2,                         // locks the whole synergy until that Bond Rank
      // dynamicStory: 'lore/…', bondStories: 'lore/…',
      desc: 'Why these two work together.',
      abilities: [
        { name: 'Upgraded Ability', grant: 'Upgraded Special', note: 'Overrides **Special 1**',
          type: 'Ranged', target: 'One Enemy', energy: '40', cooldown: '3 turns', range: '8', effects: ['…'] },
        { name: 'Combo Ability', grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'New Champion', cost: '50 EN' }, { who: 'Spider-Man', cost: '50 EN' }],
          type: 'Ranged', target: 'All Enemies in 3-Wide Line', cooldown: '6 turns', range: '10', effects: ['…'] },
        { name: 'Shared Passive', grant: 'New Passive', effects: ['…'] }
        // grant: New Passive | New Special | Upgraded Special | Upgraded ULTIMATUM | Dynamic Special | Unassigned
      ]
    }
  ],
  plannedSynergies: [
    // { partner: 'batman', name: 'Planned Synergy Name' }
  ],

  costumes: [
    { name: 'Classic', img: 'images/champion-images/new-champion.jpg', rarity: 'common', default: true },
    { name: 'Costume Name', img: 'images/champion-images/costumes/new-champion(costume).jpg', rarity: 'rare',
      effectName: 'Effect Name', effect: '**+5% ATK and MAG**.' }
    // rarity: common | uncommon | rare | epic | legendary | mythic
  ],
  // costumesNote: 'Shown instead of (or above) the costume row, e.g. The Summoner.',

  changelog: [
    { version: 'v1.0.0', date: '2027-04-28', changes: [{ type: 'release', text: 'New Champion enters the roster.' }] }
    // later: { version, date, changes: [{ type: 'buff' | 'nerf' | 'rework', text }], rationale: '…' }
  ]
};
