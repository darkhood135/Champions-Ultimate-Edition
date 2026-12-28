/* =====================================================================
   BATTLEFIELD DATA TEMPLATE — copy to data/battlefields/<slug>.js
   ---------------------------------------------------------------------
   One file per finished battlefield. tools/site/battlefield_data.py reads
   it; the item and enemy pages take from it where an item or enemy is
   found, and the battlefield's own sheet (battlefields/<slug>.html) is
   written from it by tools/site/sync_battlefields.py. A new battlefield is a line in
   data/battlefield-roster.js and this file, never a copied page.

   What is NOT in this file, because it has one source somewhere else:
     the name, the universe and the release
         its line in data/battlefield-roster.js (a file that repeats one
         is refused)
     every number
         counted from the map: the size, the panels in play, the spawn
         points, the item and enemy spawns, the height levels, how many of
         each obstacle there are, an item's "2 tiles"
     the features (Elevation, Void Gaps, Hazards…)
         worked out from the map, the obstacles and the rules
     a floor's label and notes ("Floor 1 · The Maze", "Airborne disabled")
         worked out from the floor's name, `edge`, `airborne` and its tiles
     an obstacle's colour
         its kind's, the same on every battlefield (the KINDS table of
         tools/site/battlefield_data.py)
     an item's or an enemy's name, picture and sheet
         data/items/<slug>.js; data/enemy-roster.js and data/enemies/<slug>.js
     the theme
         the track `battlefield-<slug>` in lore/data/ambience.js
     the art credit
         data/image-credits.js, keyed by the `art` path. A picture with no
         entry there is not shown.

   THE MAP. `rows` is one string a row, one character a panel, every row
   the same length. Fixed characters, the same in every file:
       .  floor            _  void
       A  B  the teams' spawn points
       1 to 9  an item spawn that holds that item of `items` (1 = the first
               item with panels of its own)
       ?  a random item spawn: it holds one of the items that carry `count`
       !  an enemy spawn
   Every other character is an obstacle's `key` (its `letter` when it has
   no `key`). `height` is rows too, the same size: . for 0, + for +1,
   - for -1 (a digit for a higher level). Leave it out when the floor is
   flat. Height is written under whatever stands on the panel.
   Places on the map are written [x, y] (column, row), counted from 0;
   floors are counted from 1.

   After copying: rename 'new-battlefield' below to the slug, fill every
   field, delete what doesn't apply and delete these instructions. Then
     python3 tools/site/sync_battlefields.py --apply   (writes the sheet)
     python3 tools/site/sync_items.py --apply     (0 files when no item moved)
     python3 tools/site/sync_enemies.py --apply   (0 files when no enemy moved)
     node tools/roster/check_roster.js --strict

   Text: lines follow the Kit Spec (claude/champion-kit-spec.md,
   "Wording"): **bold** amounts, *italic* conditions, and statuses in
   "double quotes". Escape a ' inside '…' as \'.
   Files starting with _ are skipped by every tool.
   ===================================================================== */
window.BATTLEFIELD_DATA = window.BATTLEFIELD_DATA || {};
window.BATTLEFIELD_DATA['new-battlefield'] = {
  slug: 'new-battlefield',                    // = the file names: data/battlefields/<slug>.js, battlefields/<slug>.html
  place: 'City, State',                       // where it is, under the name
  tagline: 'A few words for the card',        // the card's and the spotlight's line (no full stop)
  art: 'images/battlefields/new-battlefield.jpg',
  // focus: '50% 40%',                        // optional: where to hold the picture when it is cropped
  // backdrop: 'images/battlefields/new-battlefield.jpg',   // optional: a picture of its own, 1,920 x 1,080 or larger, credited. Without it: the universe's

  description: [
    'One string per paragraph.'
  ],
  quote: 'One line, without the quotation marks.',

  modes: ['Main Story', 'Arena'],             // the Content Types it is fought in, by name (the MODES table of tools/site/battlefield_data.py)

  // One entry a floor, the lowest first.
  //   edge      what is past the grid: 'sealed' (walls, nothing falls off) or 'void'
  //   airborne  false: airborne movement is disabled on this floor. Left out otherwise
  floors: [
    { name: 'The Yard', edge: 'void',
      rows: [
        '..........',
        '.A..W1..B.',
        '....W.....',
        '.A..__..B.',
        '..!.__....',
        '..........'
      ],
      height: [
        '..........',
        '....++....',
        '....++....',
        '..........',
        '..........',
        '..........'
      ]
    }
  ],

  // One entry an obstacle, in the order of their cards.
  //   id         its id on the sheet: the name as a slug (battlefields/<slug>.html#water-tank)
  //   kind       one of the eight, the first that fits in this order: Access Point, Special Tile, Interactive, Hazard,
  //              Half Obstacle, Low Obstacle, Cover, Wall
  //   letter     one or two characters: its mark on the map, in the legend and on its card. One letter from the name,
  //              two when it is taken; unique on this map; never A or B. Left out for a running wall
  //   key        its one character in `rows`. Left out when it is the letter ('#' for a running wall)
  //   tone       optional, 'light' or 'dark': when another of its kind is on this map
  //   footprint  [w, h], or 'varies'; `note` for what the footprint cannot say ('2-wide ring around the center')
  //   hp         a number, or null for Indestructible (`integrity: 3` in its place for a panel that wears out).
  //              Left out for an obstacle with neither
  //   blocks     a list of: Movement, Normal Movement, Line of Sight, Line of Sight (Partial), Projectiles. [] is "Nothing".
  //              Left out when the card has no Blocks field (a ladder)
  //   fields     the rare extra field, as written: [['Connects', 'Elevation 0 and +1']], [['Range', '3 panels']]
  //   lines      its effect lines. A line that names an enemy of `enemies` is shown on that enemy's sheet too
  obstacles: [
    { id: 'water-tank', name: 'Water Tank', kind: 'Cover', letter: 'W',
      footprint: [1, 2], hp: 800, blocks: ['Movement', 'Line of Sight', 'Projectiles'],
      lines: [
        'What it does, one string per line.'
      ]
    }
  ],

  // Every item found here, in the order of their numbers on the map.
  //   an item with panels of its own   { item: 'medkit' }: its number is its place among such items, and its spawn
  //                                    text is counted from its panels ("2 tiles")
  //   on a map with random item panels { item: 'medkit', count: 2 }: no number; the counts add up to the ? panels
  //   an item an obstacle gives        { item: 'hazmat-suit', from: 'hazmat-locker', spawn: 'Hazmat Lockers: 4 suits' }
  // A map is one or the other: numbered panels, or random ones with counts.
  items: [{ item: 'medkit' }],
  // Every enemy that can appear here, with the line its sheet and the index show. `key` (one character of `rows`,
  // in place of !) only when two enemies have spawn panels of their own.
  enemies: [{ enemy: 'the-pirate', spawn: '1 of 3 tiles · Hostile to All' }],

  // Stage Rules: one entry a rule ([] when it has none).
  //   event: true     a rule that changes the map on a schedule (the Stage Events feature reads it)
  //   areas: true     the rule that lists the areas below: their names follow its line as chips
  //   enemy: 'slug'   a rule about an enemy of `enemies`. Its lines are shown on that enemy's sheet: the first line,
  //                   then every obstacle line that names the enemy, then the rule's other lines
  rules: [
    { title: 'Rule Name', lines: ['What the rule says.'] }
  ],
  // Optional: named parts of a floor that a rule speaks of. `rect` is [x0, y0, x1, y1], both corners inside;
  // `rects: [[…], […]]` in its place for an area of several.
  // areas: { noun: 'sector', list: [{ id: 'west-bay', name: 'West Bay', floor: 1, rect: [0, 3, 7, 16] }] },
  // Optional: Access Points that lead to each other, each end [floor, x, y] (any panel of it).
  // pairs: [{ a: [1, 15, 0], b: [2, 18, 4] }],

  // Balance changes after release, newest first (types: buff, nerf, rework). The release itself is not an
  // entry: it is the badge. Dates are ISO, as in a Champion file.
  changelog: []
};
