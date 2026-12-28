/* =====================================================================
   THE BACKROOMS — battlefield data
   Its name, universe and release are its line in data/battlefield-roster.js.
   Fields: data/battlefields/_template.js.
   Filled 2026-12-27 from the hand-written page (plan: Project doc claude/battlefields-pages-plan.md):
   every line is that page's own words, the map is its map, the height layer is a draft.
   ===================================================================== */
window.BATTLEFIELD_DATA = window.BATTLEFIELD_DATA || {};
window.BATTLEFIELD_DATA['the-backrooms'] = {
  slug: 'the-backrooms',
  place: 'Unknown',
  tagline: 'Maze of endless rooms, two floors',
  art: 'images/battlefields/the-backrooms.jpg',

  description: [
    'A parallel dimension primarily consisting of ginormous interconnected complexes of segmented and mostly non-unique rooms, halls and or doorways. God save you if you hear something wandering around nearby, because it sure as hell has heard you.'
  ],
  quote: 'It\'s like describing a dog to someone who has never seen one and then asking them to draw it.',

  modes: ['Event Story', 'Arena'],

  floors: [
    { name: 'The Maze', edge: 'sealed', airborne: false,
      rows: [
        '______________#DD#_____________##########_',
        '_##############..###############EEEEEE!E#_',
        '_#.C..C#.............H.FFFF#...#EEEEEEEE#_',
        '_#.....H.FFFF........H.FFFF#...EEEEEEEEE#_',
        '_#...C.H.FFFF....#.........#...EEEEEEEEE#_',
        '_#C....#.FFFF....#.........#...#EEEEEEEE#_',
        '_#....C#.FFFF....#........C#...#EEEEEEEE#_',
        '_#...............#...H.........#####EEE##_',
        '_#..........HHH####..H.....S......#.....#_',
        '_###HH##..C..........H............#.....#_',
        '_#...................H.................C#_',
        '_#................FFF#.....#####........#_',
        '_#.....##....HHHH########....H..........#_',
        '_#....#.#...........#FFFC....H.....C....#_',
        '_#...#..............#FFF.....H..........#_',
        '_#..#...............#.............#ooooo#_',
        '_#.#....H..#HH####..#.....###.....#ooooo#_',
        '_##.....H..#..#...........H.......#.....#_',
        '_#......#.................H.......#FF...#_',
        '_#.!....#....C............H.......#FF.!.#_',
        '_##################DD####################_'
      ]
    },
    { name: 'The Street', edge: 'sealed',
      rows: [
        '__________________________________________',
        '__________________________________________',
        '__________________________________________',
        '__________________________________________',
        '##################DD######################',
        '#.....FFFF..........FFFFF................#',
        '#...................FFFFF...FFF..........#',
        '#.A.A....FFF................FFF......B.B.#',
        '#........FFF................FFF..........#',
        '#........FFF................FFF..........#',
        '#.A.A....FFF................FFF......B.B.#',
        '#........FFF......FFF....................#',
        '#........FFF......FFF............FFF.....#',
        '#.A.A.............FFF............FFF.B.B.#',
        '#................................FFF.....#',
        '#......FFFFFFFFFFFF.......FFFFF..........#',
        '########################DD################',
        '__________________________________________',
        '__________________________________________',
        '__________________________________________',
        '__________________________________________'
      ]
    }
  ],

  obstacles: [
    { id: 'pile-of-furniture', name: 'Pile of Furniture', kind: 'Cover', letter: 'F',
      footprint: 'varies', hp: 800, blocks: ['Movement', 'Line of Sight', 'Projectiles'],
      lines: [
        'Acts as a full wall while standing — cannot be moved through, attacked through, or shot over.',
        'When destroyed, the panel converts to Floor with no debris field.'
      ]
    },
    { id: 'wall', name: 'Wall', kind: 'Wall', key: '#',
      footprint: 'varies', hp: null, blocks: ['Movement', 'Line of Sight', 'Projectiles'],
      lines: [
        'Cannot be moved through, attacked through, flown over or destroyed by any means.'
      ]
    },
    { id: 'half-wall', name: 'Half-Wall', kind: 'Half Obstacle', letter: 'H',
      footprint: 'varies', hp: 300, blocks: ['Line of Sight (Partial)'],
      lines: [
        'Cuts the accuracy of any ranged ability shot over it in half. If the attack misses the target, it\'ll hit the obstacle.',
        'Champions may jump over this obstacle at the normal cost of jumping a 1-wide gap (3 STA).'
      ]
    },
    { id: 'inverted-stop-sign', name: 'Inverted Stop Sign', kind: 'Hazard', letter: 'S',
      footprint: [1, 1], hp: 200, blocks: [], fields: [['Range', '3 panels']],
      lines: [
        'Any Champion entering or starting their turn within 3 panels of an Inverted Stop Sign is inflicted with Disorient for 2 turns.',
        'The infliction applies once per Champion per battle — repeated exposure does not refresh or stack.',
        'Destroying the sign disables the hazard for the rest of the battle.'
      ]
    },
    { id: 'door', name: 'Door', kind: 'Access Point', letter: 'D',
      footprint: [2, 1], hp: null, blocks: [],
      lines: [
        'A Champion can interact with a door while adjacent to it at the cost of 2 STA.',
        'Interacting with a door teleports the Champion to its paired door on the other floor: top doors connect to each other; bottom doors connect to each other.',
        'A Champion cannot use the same door twice in a row; they must use the other door (or another effect) before re-using a previously taken door.',
        'Doors are impassable (like walls).'
      ]
    },
    { id: 'chair', name: 'Chair', kind: 'Interactive', letter: 'C',
      footprint: [1, 1], blocks: [], fields: [['Throw Range', '3 panels']],
      lines: [
        'A Champion adjacent to a chair may pick it up and throw it at the nearest enemy within 3 panels as a free action.',
        'The throw deals 100 ATK damage and reduces the target\'s STA by 1.',
        'Throwing destroys the chair — the panel converts to Floor.'
      ]
    },
    { id: 'couches', name: 'Couches', kind: 'Low Obstacle', letter: 'Co', key: 'o',
      footprint: [5, 2], hp: 1500, blocks: ['Normal Movement'],
      lines: [
        'Champions may pass over couches at a cost of 3 STA.',
        'Does not block line of sight or projectiles — only normal movement.'
      ]
    },
    { id: 'false-exterior', name: 'False Exterior', kind: 'Special Tile', letter: 'E',
      footprint: [1, 1], hp: null, blocks: [],
      lines: [
        'A Champion standing on a False Exterior tile restores 5 EN and 1 STA at the start of each of their turns.',
        'Each Champion standing on a False Exterior tile increases The Pirate\'s spawn chance by +3% that turn — up to +15% (raising the base 5% chance to a maximum of 20% per turn).',
        'The bonus is counted per Champion, not per tile.'
      ]
    }
  ],

  items: [],
  enemies: [{ enemy: 'the-pirate', spawn: '1 of 3 tiles · Hostile to All' }],

  rules: [
    { title: 'Floor 1', lines: ['Airborne movement is disabled. Flight, levitation and hovering effects are suppressed by the dimension\'s ceiling — affected Champions revert to ground-level movement while standing on Floor 1.'] },
    { title: 'Floor 2', lines: ['Airborne movement is allowed by default.'] },
    { title: 'The Pirate', enemy: 'the-pirate',
      lines: [
        'A neutral hostile enemy may spawn at one of the three pink tiles once a Champion has reached Floor 1 and at least 3 turns have passed.',
        'Hostile to both teams. Spawns once only. A team can win regardless of his presence on the field.'
      ]
    }
  ],
  pairs: [{ a: [1, 15, 0], b: [2, 18, 4] }, { a: [1, 19, 20], b: [2, 24, 16] }],

  changelog: []
};
