/* Spider-Man (Miles Morales) — Champion data. Drawn by js/champion-sheet.js into champions/miles-morales.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['miles-morales'] = {
  slug: 'miles-morales',
  name: 'Spider-Man (Miles Morales)',
  realName: 'Miles Morales',
  role: 'Breaker',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/miles-morales.jpg',
  theme: 'champion-miles-morales',
  bio: {
    tagline: 'A Brooklyn teenager bitten by a stolen, genetically altered spider, Miles Morales took up the name of a fallen hero and made it his own as the Spider-Man of a new generation.',
    paragraphs: [
      "Miles never wanted the mask — he inherited it, pulling it on in the shadow of a legend and spending every day since trying to prove he was worthy of a name that once belonged to someone else. What makes him singular isn't that he followed Peter Parker, but that he refused to simply be him: a good kid from a loving home, torn between the father who wears a badge and mistrusts men in masks, the mother who anchors him, and the uncle whose criminal life showed him exactly the person he's determined never to become. He carries the ordinary weight of a teenager — school, family, the ache of not measuring up — alongside the impossible one, and answers both with a warmth and earnestness the older heroes have long since had beaten out of them. Where his predecessor is defined by guilt, Miles is defined by heart: the constant, hopeful effort of a young man learning that living up to a legacy means becoming something new, not something borrowed.",
      'That effort is backed by a power set that echoes the original and then breaks from it. Miles has the proportionate strength, agility, wall-crawling, and danger-sense of the spider, but the stolen serum that changed him left two gifts wholly his own — a "venom blast" of bio-electric energy that can stun a foe or drop him cold with a touch, and a camouflage that bends light and sound around him until he vanishes from sight entirely. Together they make him something no Spider-Man was before: a hero who can strike from nowhere and end a fight in a heartbeat. But the powers were never what set him apart. It\'s that he took a borrowed name and a borrowed dream and, swing by swing, proved they were always meant to be his.'
    ],
    quote: "I'm not an Avenger. I'm not Thor. Or Cap. Or Peter. I'm just a kid in a mask. Doing the best I can. But I'll never give up on the world. Or this city. Or anyone that needs me. I'm Miles Morales. And I'm Spider-Man."
  },
  stats: { maxHp: 7300, atk: 310, mag: 270, heal: 0, def: 100, res: 90, acc: 97, crit: 175, critRate: 20, spd: 113, eva: 20, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 4 },
  links: [
    'Marvel Universe',
    'Hero',
    'Human',
    'Web Warrior',
    'Heir to the Mantle',
    'Comedic Genius',
    'Heroes of New York',
    'Youth'
  ],
  tags: [
    'Self-Reposition',
    'Enemy Reposition',
    'Evasion',
    'Damage Over Time',
    'Stun',
    'ATK Up',
    'MAG Up',
    'SPD Up',
    'EVA Up',
    'Stealth Application',
    'Affliction Boost',
    'Area of Effect',
    'Extension',
    'ULT Generation',
    'Improved EN Gain',
    'Improved STA Gain'
  ],
  leader: {
    name: 'Doing Things a Different Way',
    effects: [
      '"Web Warrior" allies gain +8% to infliction chances in battle.'
    ]
  },
  colors: {
    accent: '#c44dff',
    leader: '#a855f7',
    basic: '#c084fc',
    special1: '#d946ef',
    special2: '#3b82f6',
    special3: '#c7d2fe',
    special4: '#0891b2',
    reserveSpecial: '#d946ef',
    corePassive: '#4c1d95',
    passive: '#6366f1',
    reservePassive: '#6366f1',
    ultimatum: '#9d174d',
    reserveUltimatum: '#9d174d',
    synergy: '#e6a9f7'
  },
  forms: [
    {
      id: 'base',
      name: 'Spider-Man (Miles Morales)',
      kind: 'base',
      kit: {
        basic: {
          name: 'Quick Kicks',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **120% ATK** damage to the target.',
            '**50%** chance to inflict "Shock" on the target for **3 turns**.'
          ]
        },
        specials: [
          {
            name: 'Venom Strike',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **300% ATK** damage to the target.',
              'Deals **60% MAG** damage to the target.',
              '**35%** chance to inflict "Shock" on the target for **3 turns**.',
              '**20%** chance to inflict "Paralyze" on the target for **1 turn**.'
            ]
          },
          {
            name: 'Electrified Web',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '20',
            cooldown: '1 turn',
            range: '9',
            effects: [
              'Deals **50% MAG** damage to the target.',
              'Inflicts "Shock" on the target for **3 turns**.',
              'Extends into itself once for every 2 full turns since its last use (maximum of two extensions).',
              '**20%** chance to inflict 10 stacks of "Web" to the target for **3 turns**.',
              'Inflicts "Paralyze" on the target for **1 turn** *when used as an extension*.'
            ]
          },
          {
            name: 'Spider-Camouflage',
            type: 'Support',
            target: 'Self',
            energy: '25',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Gains **+30% EVA** for **2 turns**.',
              'Gains 3 stacks of "Stealth" for **2 turns**.'
            ]
          },
          {
            name: 'Venom Smash',
            type: 'Melee',
            target: 'One Panel + AoE (4 panels)',
            energy: '60',
            cooldown: '5 turns',
            range: '4',
            effects: [
              'Deals **300% MAG** damage to all enemies within 4 panels of the targeted panel.',
              'Inflicts "Shock" to all enemies within 4 panels of the targeted panel for **3 turns**.',
              'Deals **500% MAG** damage to all obstacles and summons within 4 panels of the targeted panel.'
            ]
          },
          {
            name: 'Venom Burst',
            type: 'Melee',
            target: 'One Enemy',
            energy: '35',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **100% ATK** damage to the target.',
              'Deals **100% MAG** damage to the target.',
              '**35%** chance to inflict "Shock" to the target for **3 turns**.',
              'Pushes the target in the direction of attack by 4 panels.'
            ]
          },
          {
            name: 'Quick Swing',
            type: 'Support',
            target: 'One Panel',
            energy: '40',
            cooldown: '4 turns',
            range: '20',
            effects: [
              "Self gains **+30 SPD** before this turn's initiative is calculated.",
              'Gains "Stealth" for **1 turn**.',
              'Positions self onto the targeted panel.'
            ]
          }
        ],
        corePassive: {
          name: 'Aftermath of a Special Spider Bite',
          effects: [
            'EN regen increased to **30% of MAX EN** per turn.',
            'STA regen increased to **50% of MAX STA** per turn.',
            'Gains **4% ULT** each time an ability (self only) inflicts "Shock" on an enemy.'
          ]
        },
        passives: [
          {
            name: 'Enhanced Spider-Sense',
            effects: [
              '**15%** chance to fully evade any incoming attack (rolls before EVA).',
              'Gains the ability to see and target enemies with "Stealth" or "Invisible".'
            ]
          },
          {
            name: 'Learning Responsibility',
            effects: [
              "**ATK and MAG +8%** for **2 turns** *whenever an ally lands an attack that deals more than 10% of an enemy's HP* (self excluded). Up to 20% at a time.",
              '**EVA +8%** for **2 turns** *whenever an ally evades an attack* (self excluded, *once per turn*).'
            ]
          },
          {
            name: 'Taught Combat Techniques',
            effects: [
              'Quick Kicks extends into itself.',
              '**30%** chance for extension attacks to further extend into Electrified Web (up to one success per turn).'
            ]
          },
          {
            name: "Peter's Suit Modifications",
            effects: [
              'Increases infliction chances by 5%.',
              '**+2 MAX STA**.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Ultimate Spider',
            type: 'Melee',
            target: 'One Enemy',
            range: '1',
            cost: '100% ULT',
            effects: [
              'Deals **800% ATK** damage to the target.',
              'Inflicts "Spider\'s Web" and "Paralyze" to the target for **2 turns**.'
            ]
          },
          {
            name: 'Surging Electrokinesis',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              '**ATK and MAG +12%** for **3 turns**.',
              'Increases infliction chances by 30% for **3 turns**.'
            ]
          }
        ]
      }
    }
  ],
  summons: [],
  items: [],
  synergies: [
    {
      name: 'Wearing the Mask',
      partner: 'spider-man',
      desc: "Miles grew up idolizing the Amazing Spider-Man, and when he first pulled on the mask himself, he felt the full weight of the name Peter had carried for years — along with the truth Peter always believed, that it was never one man's to keep. Mentor and protégé now, Miles measures himself against the hero who came before even as he steps out of that shadow into his own, proving with every swing that the responsibility was always meant to be shared.",
      abilities: [
        {
          name: 'Spiders In Sync',
          grant: 'New Passive',
          effects: [
            '**+10% ATK** and **+5% EVA**.',
            '*When Spider-Man uses an ULTIMATUM*, gain **20% ULT** charge.'
          ]
        },
        {
          name: 'Tandem Swing',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [
            { who: 'Spider-Man', cost: '30 EN · 1 STA' },
            { who: 'Spider-Man (Miles Morales)', cost: '30 EN · 1 STA' }
          ],
          type: 'Ranged',
          target: 'One Enemy + AoE (3 panels)',
          cooldown: '3 turns',
          range: '6',
          effects: [
            'Spider-Man deals **300% ATK** damage to the target.',
            'Spider-Man (Miles Morales) deals **200% MAG** damage to all enemies within 3 panels of the target.',
            '**45%** chance to inflict "Shock" for **2 turns** to any enemy damaged by Spider-Man (Miles Morales).'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/miles-morales.jpg', default: true, rarity: 'common' },
    {
      name: 'Modern',
      img: 'images/champion-images/costumes/miles-morales(modern).jpg',
      effectName: 'Proficiency',
      effect: '**+5% ATK and MAG**.',
      rarity: 'uncommon'
    },
    {
      name: 'Into the Spider-Verse',
      img: 'images/champion-images/costumes/miles-morales(into-the-spider-verse).jpg',
      effectName: 'Leap of Faith',
      effect: '**+10% MAG and SPD**, **-10% ACC**.',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Spider-Man (Miles Morales) enters the roster.' }
      ]
    }
  ]
};
