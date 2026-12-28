/* =====================================================================
   ACE CHEMICALS — battlefield data
   Its name, universe and release are its line in data/battlefield-roster.js.
   Fields: data/battlefields/_template.js.
   Filled 2026-12-27 from the hand-written page (plan: Project doc claude/battlefields-pages-plan.md):
   every line is that page's own words, the map is its map, the height layer is a draft.
   ===================================================================== */
window.BATTLEFIELD_DATA = window.BATTLEFIELD_DATA || {};
window.BATTLEFIELD_DATA['ace-chemicals'] = {
  slug: 'ace-chemicals',
  place: 'Gotham City, New Jersey',
  tagline: 'Acid vats and flooding wings',
  art: 'images/battlefields/ace-chemicals.jpg',
  backdrop: 'images/battlefields/ace-chemicals.jpg',

  description: [
    'The ACE Chemicals processing plant on Gotham’s industrial waterfront, closed for years and still leaking. Pipes hiss overhead, alarms nobody maintains still go off, and the Great Vat at the heart of the plant never quite drains. Raised catwalks and a rotating gantry are the only dry routes to the center, and every few turns the broken pumps flood another wing of the plant with acid. Hold the high ground and you decide who has to wade; lose it, and you’d better have found a hazmat suit first.'
  ],
  quote: 'I know where we are immediately. The chemical smell gives it away... Ace. Where he was born.',

  modes: ['Main Story', 'Event Story', 'Arena', 'Danger Room'],

  floors: [
    { name: 'The Plant', edge: 'sealed',
      rows: [
        '...........v.....HH.....v...........',
        '.SS.......1..PP......PP..1.......SS.',
        '.SS.............a..a.............SS.',
        '......D.##..############..##.D......',
        '........#D...aa..ss..aa...D#........',
        '...PP...#....VVVVCCVVVV....#...PP...',
        '........#2.s.VVVVCCVVVV.s.2#........',
        '.A..........GVVD....DVVG..........B.',
        '...A.........VV..FF..VV.........B...',
        '.A.....s.....RR..MM..RR.....s.....B.',
        '...A...s.....RR..MM..RR.....s...B...',
        '.A...........VV......VV...........B.',
        '...A....D....VV......VV....D....B...',
        '.....4..#..s.VVVVCCVVVV.s..#..4.....',
        '...PP...#....VVVVCCVVVV....#...PP...',
        '........#D...aa..ss..aa...D#........',
        '......D.##..############..##.D......',
        '.SS.............a..a.............SS.',
        '.SS.......3..PP......PP..3.......SS.',
        '...........v.....HH.....v...........'
      ],
      height: [
        '....................................',
        '....................................',
        '....................................',
        '....................................',
        '....................................',
        '.................++.................',
        '.................++.................',
        '........+++++..++++++..+++++........',
        '........+++++..++++++..+++++........',
        '........++++++++++++++++++++........',
        '........++++++++++++++++++++........',
        '........+++++..++++++..+++++........',
        '........+++++..++++++..+++++........',
        '.................++.................',
        '.................++.................',
        '....................................',
        '....................................',
        '....................................',
        '....................................',
        '....................................'
      ]
    }
  ],

  obstacles: [
    { id: 'plant-wall', name: 'Plant Wall', kind: 'Wall', key: '#',
      footprint: 'varies', hp: null, blocks: ['Movement', 'Line of Sight', 'Projectiles'],
      lines: [
        'Cannot be moved through, attacked through, flown over or destroyed by any means.'
      ]
    },
    { id: 'storage-silo', name: 'Storage Silo', kind: 'Wall', letter: 'S', tone: 'light',
      footprint: [2, 2], hp: null, blocks: ['Movement', 'Line of Sight', 'Projectiles'],
      lines: [
        'Cannot be moved through, attacked through or destroyed by any means.',
        'The silos run to the ceiling: unlike the Water Tower, Champions with Elevation Bypass cannot path over them.'
      ]
    },
    { id: 'mixing-reactor', name: 'Mixing Reactor', kind: 'Wall', letter: 'M', tone: 'dark',
      footprint: [2, 2], hp: null, blocks: ['Movement', 'Line of Sight', 'Projectiles'],
      lines: [
        'The plant’s central mixing machine. Cannot be moved through, attacked through or destroyed by any means.',
        'Breaks line of sight across the central platform, so a Champion holding the center cannot cover both gantry decks from one panel.'
      ]
    },
    { id: 'pipe-run', name: 'Pipe Run', kind: 'Half Obstacle', letter: 'P',
      footprint: [2, 1], hp: 400, blocks: ['Line of Sight (Partial)'],
      lines: [
        'Cuts the accuracy of any ranged ability shot over it in half. If the attack misses the target, it’ll hit the obstacle.',
        'Champions may stand on top of this obstacle (this does not change their elevation tier).',
        'When destroyed, the pipes rupture: both panels become Acid Spill for 2 battle turns.'
      ]
    },
    { id: 'the-great-vat', name: 'The Great Vat', kind: 'Hazard', letter: 'V',
      footprint: 'varies', note: '2-wide ring around the center', hp: null, blocks: ['Movement'],
      lines: [
        'Behaves as Void for movement: it cannot be walked into, and the normal Gap Jumping rules apply (crossing the 2-wide vat between a gantry deck and the central platform costs 5 STA).',
        'A unit pushed, pulled or knocked into the vat is Submerged instead of falling: it takes 1,200 damage, is inflicted with "Vulnerable" for 1 turn and "Poison" for 2 turns (using a fixed ATK and MAG of 200 in place of the inflictor’s stats), then returns on the vat-edge panel it was knocked from.',
        'As with Void, a unit that was not standing on a vat-edge panel catches itself on the edge instead (no damage).',
        'Non-playable enemies are defeated outright when Submerged.',
        'Airborne Champions cannot be Submerged; if pushed into the vat, they stop on the edge panel.'
      ]
    },
    { id: 'chemical-drum', name: 'Chemical Drum', kind: 'Hazard', letter: 'D', tone: 'light',
      footprint: [1, 1], hp: 300, blocks: ['Movement', 'Line of Sight (Partial)'],
      lines: [
        'Acts as a half obstacle: it cuts the accuracy of ranged abilities shot over it in half, and a missed attack hits the drum.',
        'When destroyed, it explodes: every unit within 1 panel (allies and enemies) takes 800 damage, and those panels become Acid Spill for 2 battle turns.',
        'Any other Chemical Drum within the blast detonates as well (chain reaction). Corroded Catwalk panels in the blast lose 1 Integrity.',
        'All damage from the chain is credited to whoever destroyed the first drum.'
      ]
    },
    { id: 'stairs', name: 'Stairs', kind: 'Access Point', letter: 'St', key: 's',
      footprint: [1, 1], hp: null, fields: [['Connects', 'Elevation 0 and +1']],
      lines: [
        'Moving onto or off a Stairs panel costs the normal 1 STA per panel, with no surcharge.',
        'A Champion standing on Stairs counts as being on both tiers for targeting: they can target, and be targeted by, units on either tier without elevation restrictions.',
        'Stairs never flood.'
      ]
    },
    { id: 'rotating-gantry', name: 'Rotating Gantry', kind: 'Special Tile', letter: 'R', tone: 'dark',
      footprint: [2, 2], hp: null, blocks: [],
      lines: [
        'A +1 walkway that connects the central platform to one gantry deck at a time: West or East. Both possible positions are shown on the map.',
        'Starts the battle retracted: both positions are Great Vat panels until a Gantry Control is used.',
        'Moves at most once per battle turn, and never while a unit is standing on it.'
      ]
    },
    { id: 'gantry-control', name: 'Gantry Control', kind: 'Interactive', letter: 'G',
      footprint: [1, 1], hp: null, blocks: ['Movement'],
      lines: [
        'A Champion adjacent to a Gantry Control may spend 2 STA to swing the Rotating Gantry to this side, or to retract it if it is already extended to this side.',
        'One Gantry Control sits on each gantry deck.'
      ]
    },
    { id: 'flood-control-console', name: 'Flood Control Console', kind: 'Interactive', letter: 'F', tone: 'light',
      footprint: [2, 1], hp: null, blocks: ['Movement'],
      lines: [
        'A Champion adjacent to the console may spend 2 STA to lock in the sector for the next Chemical Flood. It cannot lock the sector that flooded most recently.',
        'The last lock made before the alarm sounds wins.',
        'Locking a sector does not shorten the warning: the alarm still gives every Champion one full turn of notice.'
      ]
    },
    { id: 'pipe-valve', name: 'Pipe Valve', kind: 'Interactive', letter: 'Pv', key: 'v', tone: 'dark',
      footprint: [1, 1], hp: null, blocks: ['Movement'],
      lines: [
        'A Champion adjacent to a Pipe Valve may spend 2 STA to spray acid east or west along the corridor in a 3-wide, 4-long line (covering the corridor’s full width).',
        'Panels in the line become Acid Spill for 2 battle turns. Units in the line take the spill’s effect immediately (this counts as their entry for the turn).',
        'Each valve then has a 3-battle-turn cooldown.'
      ]
    },
    { id: 'hazmat-locker', name: 'Hazmat Locker', kind: 'Interactive', letter: 'H', tone: 'light',
      footprint: [2, 1], hp: null, blocks: ['Movement'],
      lines: [
        'A Champion adjacent to a locker may spend 1 STA to take a Hazmat Suit. Each locker holds 2 suits (4 per battle).',
        'A Champion can only carry one Hazmat Suit at a time.',
        'An empty locker becomes an inert full obstacle.'
      ]
    },
    { id: 'acid-spill', name: 'Acid Spill', kind: 'Special Tile', letter: 'Ac', key: 'a',
      footprint: [1, 1], hp: null, blocks: [],
      lines: [
        'A Champion who enters an Acid Spill (once per battle turn) or starts their turn on one takes 400 damage and is inflicted with "Poison" for 2 turns (using a fixed ATK and MAG of 200 in place of the inflictor’s stats).',
        'Airborne Champions take half damage and are not inflicted with "Poison".',
        'A Hazmat Suit negates the damage and the infliction entirely.',
        'The 12 permanent spills on the map are vat leaks. Floods, drums, valves, ruptured pipes and Chemical Canisters create temporary spills; a temporary spill on an existing spill refreshes its duration instead of stacking.'
      ]
    },
    { id: 'corroded-catwalk', name: 'Corroded Catwalk', kind: 'Special Tile', letter: 'C', tone: 'light',
      footprint: [1, 1], note: '+1, over the Great Vat', integrity: 3, blocks: [],
      lines: [
        'Each time a non-airborne Champion enters a Corroded Catwalk panel, it loses 1 Integrity. Explosions and acid landing on it also remove 1.',
        'At 0 Integrity the panel collapses once the current move resolves: any unit on it is Submerged, and the panel becomes part of the Great Vat for the rest of the battle.'
      ]
    }
  ],

  items: [
    { item: 'chemical-canister' },
    { item: 'explosive-gel' },
    { item: 'smoke-grenade' },
    { item: 'medkit' },
    { item: 'hazmat-suit', from: 'hazmat-locker', spawn: 'Hazmat Lockers: 4 suits' }
  ],
  enemies: [],

  rules: [
    { title: 'Sealed Plant', lines: ['The outer edge of the map is wall, not void — nothing falls off the map. The only fall on this battlefield is into the Great Vat.'] },
    { title: 'Chemical Floods', event: true, areas: true, lines: ['The plant is divided into five sectors:'] },
    { title: 'Alarm', event: true, lines: ['At the start of battle turn 3 the alarm sounds and the chosen sector’s panels flash. The flood arrives at the start of turn 4 and lasts 2 battle turns. The cycle repeats every 3 battle turns (alarms on turns 3, 6, 9…).'] },
    { title: 'Flooding', event: true, lines: ['While a sector is flooded, every elevation-0 panel in it is Acid Spill. Raised panels and Stairs never flood.'] },
    { title: 'Sector choice', event: true, lines: ['The same sector never floods twice in a row, and the first flood can never target a spawn bay. Otherwise the sector is random, unless it was locked at the Flood Control Console.'] },
    { title: 'No respawns', lines: ['Each item spawn tile holds one item per battle. Once it is picked up, nothing respawns there.'] },
    { title: 'Hazmat gear', lines: ['Hazmat Suits only come from the two Hazmat Lockers; they never appear on item spawn tiles.'] },
    { title: 'Environmental damage', lines: ['Damage from Acid Spill, Chemical Drums and the Great Vat is environmental damage — flat, and it skips the attack calculation.'] }
  ],
  areas: { noun: 'sector', list: [
    { id: 'west-bay', name: 'West Bay', floor: 1, rect: [0, 3, 7, 16] },
    { id: 'east-bay', name: 'East Bay', floor: 1, rect: [28, 3, 35, 16] },
    { id: 'north-corridor', name: 'North Corridor', floor: 1, rect: [0, 0, 35, 2] },
    { id: 'south-corridor', name: 'South Corridor', floor: 1, rect: [0, 17, 35, 19] },
    { id: 'vat-hall-floor', name: 'Vat Hall floor', floor: 1, rect: [8, 3, 27, 16] }
  ] },

  changelog: []
};
