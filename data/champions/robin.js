/* Robin — Champion data. Drawn by js/champion-sheet.js into champions/robin.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['robin'] = {
  slug: 'robin',
  name: 'Robin',
  realName: 'Damian Wayne',
  role: 'Booster',
  universe: 'dc',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/robin.jpg',
  theme: 'champion-robin',
  bio: {
    tagline: 'The son of Batman and heir to the League of Assassins, bred from infancy to be the perfect weapon, Damian Wayne fights to earn a nobler name as Robin — the Boy Wonder.',
    paragraphs: [
      "Damian Wayne was engineered to be a killer before he was ever allowed to be a child. Son of Bruce Wayne and Talia al Ghul, grandson of the immortal Ra's al Ghul, he was raised in the League of Assassins as its groomed heir — schooled in a hundred ways to end a life and taught to believe the world was his by blood. When he finally came to his father, he arrived as an arrogant, lethal boy who thought the mantle of Robin was owed to him, and who took life without hesitation or regret. What makes him remarkable is everything that came after: the slow, furious struggle to become something his makers never intended. Beneath the sneer and the entitlement is a child at war with his own nature, straining against a heritage soaked in blood and reaching — clumsily, proudly, and with a buried desperation for his father's approval — toward the harder path of the hero. He is learning, one spared life at a time, the lesson his father built a war around: that the name of Robin cannot be inherited or seized, only earned.",
      'For all that he is still a boy, Damian fights with the honed lethality of a master many times his age. The League forged him into a peerless martial artist and a deadly hand with the blade, fluent in every weapon and killing art, and to that inheritance he adds the Wayne genius — a sharp tactical mind and the makings of a detective worthy of the cowl. On paper he outclasses grown men without a trace of superhuman power. But his hardest battle is never with the enemy in front of him; it is the constant, grinding effort to hold back the assassin he was raised to be, to choose restraint when instinct screams for the finishing blow. That is the true measure of Robin — not that a child can fight like an assassin, but that this one fights every day to be something better than the weapon he was born to be.'
    ],
    quote: "I am Robin. Son of Batman. And that's all you need to know!"
  },
  stats: { maxHp: 5300, atk: 320, mag: 180, heal: 0, def: 120, res: 30, acc: 98, crit: 200, critRate: 15, spd: 110, eva: 42, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 9, regen: 3 },
  links: [
    'DC Universe',
    'Hero',
    'Anti-Hero',
    'Human',
    'Titans',
    'Bat-Family',
    'Heir to the Mantle',
    'Street Level',
    'Road to Redemption',
    'Parental Bond',
    'Tactical Mind',
    'Youth'
  ],
  tags: [
    'Damage Over Time',
    'ATK Up',
    'MAG Up',
    'CRIT Up',
    'SPD Up',
    'EVA Up',
    'Stealth Application',
    'Item Spawn',
    'ULT Generation',
    'Resource Refill'
  ],
  leader: {
    name: 'Heir to the Cowl',
    effects: [
      '"Bat-Family" allies gain **+8% CRIT RATE** in battle.'
    ]
  },
  colors: {
    accent: '#dc2626',
    leader: '#fbbf24',
    basic: '#ef4444',
    special1: '#4a5260',
    special2: '#166534',
    special3: '#ca8a04',
    special4: '#064e3b',
    reserveSpecial: '#dc2626',
    corePassive: '#fde0e0',
    passive: '#b91c1c',
    reservePassive: '#166534',
    ultimatum: '#7f1d1d',
    reserveUltimatum: '#064e3b',
    synergy: '#f0cf6b'
  },
  forms: [
    {
      id: 'base',
      name: 'Robin',
      kind: 'base',
      kit: {
        basic: {
          name: 'Skilled Martial Arts',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **160% ATK** damage to the target.'
          ]
        },
        specials: [
          {
            name: 'Precise Batarang',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '1 turn',
            range: '10',
            effects: [
              'Guaranteed critical hit.',
              'Deals **150% MAG** damage to the target.'
            ]
          },
          {
            name: 'Fighting Side by Side',
            type: 'Support',
            target: 'One Ally',
            energy: '20',
            cooldown: '3 turns',
            range: '5',
            effects: [
              'Target and self gains "Might" and "Technique" for **2 turns**.'
            ]
          },
          {
            name: 'Utility Belt',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Gains an "Explosive Gel" item.',
              'Restores **30 EN** and **4 STA**.'
            ]
          },
          {
            name: 'Assassin Infiltration',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Gains "Stealth" and "Pinpoint" for **1 turn**.',
              '"Bat-Family" allies gain "Pinpoint" for **1 turn**.'
            ]
          },
          {
            name: 'Swift Slice',
            type: 'Melee',
            target: 'One Enemy',
            energy: '35',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **300% ATK** damage to the target.',
              'Inflicts "Bleed" for **2 turns** to the target.'
            ]
          },
          {
            name: 'Throwing Dagger',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '10',
            cooldown: 'None',
            range: '8',
            effects: [
              'Deals **40% ATK** damage to the target.',
              'Inflicts "Bleed" for **2 turns** to the target.'
            ]
          }
        ],
        corePassive: {
          name: 'Child Torn Between Two Identities',
          effects: [
            '**+5% SPD** *while above 50% HP*.',
            '**+5% EVA** *while below 50% HP*.',
            'Gains **2% ULT** each time an attack lands (self only).',
            'Gains **1% ULT** each time an ally lands an attack (self excluded).'
          ]
        },
        passives: [
          {
            name: 'Lurking in the Shadows',
            effects: [
              'Consumes STA at half the rate *while having "Stealth"*.',
              '**+20% EVA** *while having "Stealth"*.'
            ]
          },
          {
            name: 'A Proper Family',
            effects: [
              '**+6% ATK** to "Bat-Family" allies (self excluded).',
              '*When self deals damage*, all "Bat-Family" allies gain **+2% SPD** for **2 turns**.'
            ]
          },
          {
            name: 'Youthful and Swift Movements',
            effects: [
              '**+10% EVA** against melee attacks.',
              '**+2 MAX STA**.'
            ]
          },
          {
            name: 'Upbringing of an Assassin',
            effects: [
              '**+20% ATK** (+15% more *when below 50% HP*).',
              'No longer applies buffs to allies.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'New Habits',
            type: 'Support',
            target: 'One Ally',
            range: '5',
            cost: '100% ULT',
            effects: [
              'Target and self gains 3 stacks of "Might" and "Technique" for **2 turns**.'
            ]
          },
          {
            name: 'Old Habits',
            type: 'Melee',
            target: 'One Enemy',
            range: '1',
            cost: '100% ULT',
            effects: [
              'Deals **800% ATK** damage to the target.',
              'Inflicts 2 stacks of "Bleed" for **2 turns** to the target.',
              '*If used while in "Stealth"*, "Bleed" duration is doubled to 4 turns.'
            ]
          }
        ]
      }
    }
  ],
  summons: [],
  items: ['explosive-gel'],
  synergies: [
    {
      name: 'Blood of the Bat',
      partner: 'batman',
      desc: 'For all his talk of birthright, the thing Damian wants most is the approval of the one man who refuses to simply hand it to him. He came to Bruce certain the mantle of Robin was his by blood, and found instead a father who would make him earn every inch of it — and though the boy bristles at the lessons and hides his need behind a sneer, there is no example he follows more closely, and no one he is more quietly desperate to prove himself worthy of.',
      abilities: [
        {
          name: 'The Dynamic Duo',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Batman', cost: '50 EN' }, { who: 'Robin', cost: '50 EN' }],
          type: 'Melee',
          target: 'One Enemy',
          cooldown: '6 turns',
          range: '5',
          effects: [
            'Batman and Robin each deal **450% ATK** damage to the target.',
            'Positions Batman and Robin one panel away from the target (side-by-side) in the direction of their initial position.',
            'Batman and Robin gain **+8% EVA** for **1 turn**.'
          ]
        },
        {
          name: 'Unrestrained Rage and Grief',
          grant: 'New Passive',
          effects: [
            '**+15% ATK** *when Batman is defeated*.',
            '**+10% DEF and RES** *when Batman is defeated*.'
          ]
        }
      ]
    },
    {
      name: 'Siblings of Shadow',
      partner: 'batgirl',
      desc: 'Damian and Cassandra were both born into the dark — children raised by killers to be flawless weapons, each of whom clawed their way toward the light beneath the same Bat. Where words fail between the proud boy and the silent girl, understanding never does: each looks at the other and sees a mirror, a sibling forged in the same shadow, fighting the very same war to become something more than what they were made to be.',
      abilities: [
        {
          name: 'Sweeping Through Shadow',
          grant: 'Upgraded Special',
          note: 'Overrides **Assassin Infiltration**',
          type: 'Support',
          target: 'Self',
          energy: '40',
          cooldown: '3 turns',
          range: 'N/A',
          effects: [
            'Gains "Stealth" and "Pinpoint" for **2 turns**.',
            '"Bat-Family" allies gain "Pinpoint" for **1 turn**.',
            'Batman and Batgirl gain "Stealth" for **1 turn**.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/robin.jpg', default: true, rarity: 'common' },
    {
      name: 'Classic',
      img: 'images/champion-images/costumes/robin(classic).jpg',
      effectName: 'Deadly Defiance',
      effect: '**+10% ATK**.',
      rarity: 'uncommon'
    },
    {
      name: 'League of Assassins',
      img: 'images/champion-images/costumes/robin(league_of_assassins).jpg',
      effectName: 'Strike to Kill',
      effect: '**+8% CRIT RATE**.',
      rarity: 'epic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Robin enters the roster.' }
      ]
    }
  ]
};
