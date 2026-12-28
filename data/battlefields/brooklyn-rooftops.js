/* =====================================================================
   BROOKLYN ROOFTOPS — battlefield data
   Its name, universe and release are its line in data/battlefield-roster.js.
   Fields: data/battlefields/_template.js.
   Filled 2026-12-27 from the hand-written page (plan: Project doc claude/battlefields-pages-plan.md):
   every line is that page's own words, the map is its map, the height layer is a draft.
   ===================================================================== */
window.BATTLEFIELD_DATA = window.BATTLEFIELD_DATA || {};
window.BATTLEFIELD_DATA['brooklyn-rooftops'] = {
  slug: 'brooklyn-rooftops',
  place: 'Brooklyn, New York',
  tagline: 'Street-level Sprawl',
  art: 'images/battlefields/brooklyn-rooftops.jpg',

  description: [
    'A stretch of pre-war tenement rooftops over the Brooklyn waterfront. Water towers and walls break up sightlines; the gaps between buildings demand traversal abilities or careful timing. The fight is fast and close enough to the street that civilians become a real consideration — but the rooftops themselves are abandoned, claimed only by pigeons and whoever was already running across them when the fight started.'
  ],
  quote: 'Eight million stories on these rooftops. Tonight, ours.',

  modes: ['Main Story', 'Arena', 'Clash', 'Flashpoint'],

  floors: [
    { name: 'Rooftops', edge: 'void',
      rows: [
        '......P_.CC.......?....._P......',
        '.A.A..P_....L........WW._P..B.B.',
        '......P_.............WW._P......',
        '.A.A..P_......CC..L...?._P..B.B.',
        '......P_..L............._P......',
        '.A.A..P_................_P..B.B.',
        '......P_...?.......CC?.._P......'
      ],
      height: [
        '............--------............',
        '............--------............',
        '............--------............',
        '............--------............',
        '................................',
        '........+++.....................',
        '........+++.....................'
      ]
    }
  ],

  obstacles: [
    { id: 'brick-parapet', name: 'Brick Parapet', kind: 'Half Obstacle', letter: 'P',
      footprint: [1, 1], hp: 300, blocks: ['Line of Sight (Partial)'],
      lines: [
        'Cuts the accuracy of any ranged ability shot over it in half. If the attack misses the target, it\'ll hit the obstacle.',
        'Champions may stand on top of this obstacle (but the effects of the obstacle won\'t trigger).'
      ]
    },
    { id: 'water-tower', name: 'Water Tower', kind: 'Cover', letter: 'W',
      footprint: [2, 2], hp: 1500, blocks: ['Movement', 'Line of Sight', 'Projectiles'],
      lines: [
        'Cannot be moved through or attacked through by any means.',
        'Champions with Elevation Bypass may path over this obstacle.',
        'Can only be damaged by attacks that deal 800 or more damage.',
        'When destroyed, removes any burning inflictions on adjacent Champions.',
        'If any adjacent Champion in a standby when this obstacle is destroyed, their standby is cancelled.'
      ]
    },
    { id: 'ladder', name: 'Ladder', kind: 'Access Point', letter: 'L',
      footprint: [1, 1], hp: null, fields: [['Connects', 'Two adjacent elevation levels']],
      lines: [
        'Each Ladder connects two specific elevation levels (shown by the panels surrounding it on the map). A Champion on a panel adjacent to a Ladder may spend 1 STA to move between those two elevation levels.',
        'Champions with Elevation Bypass ignore the STA cost.'
      ]
    },
    { id: 'pigeon-coop', name: 'Pigeon Coop', kind: 'Interactive', letter: 'C',
      footprint: [2, 1], hp: 200, blocks: ['Movement', 'Line of Sight'],
      lines: [
        'A Champion adjacent to this obstacle may spend 1 STA to open the coop, releasing a flock that grants "Stealth" for 1 turn to all allies within 3 panels.',
        'One-time use per battle; the coop becomes a full obstacle after being triggered.',
        'Destroying the coop without opening it loses the Stealth effect.'
      ]
    }
  ],

  items: [
    { item: 'medkit', count: 2 },
    { item: 'lantern', count: 1 },
    { item: 'firework', count: 1 }
  ],
  enemies: [],

  rules: [],

  changelog: []
};
