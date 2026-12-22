/* Cyborg — Champion data. Drawn by js/champion-sheet.js into champions/cyborg.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['cyborg'] = {
  slug: 'cyborg',
  name: 'Cyborg',
  realName: 'Victor Stone',
  role: 'Booster',
  universe: 'dc',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/cyborg.jpg',
  theme: 'champion-cyborg',
  bio: {
    tagline: 'A gifted young athlete remade into a fusion of man and machine after a catastrophe that nearly killed him, Victor Stone fights as Cyborg — a hero who found his humanity inside the very technology that stole it away.',
    paragraphs: [
      "Victor Stone had his whole life ahead of him before it was torn apart in an instant. A brilliant, gifted young athlete with a future bright enough to blind, he was caught in the ruin of one of his scientist parents' experiments — an accident that killed his mother and left his own body broken past any hope of ordinary healing. To keep his son alive, Silas Stone rebuilt him in metal and circuitry, and Victor awoke to find himself something that had never existed before: half a man, half a machine, and certain he no longer belonged fully to either world. That is the war at the center of him — not against any villain, but against the question that stares back from every reflective surface: is he still human, or only a very convincing machine? He grieves the body that was taken, wrestles with a father who saved his life and remade it without asking, and carries the quiet ache of a young man who feels like a stranger in his own skin. And yet, out of all that loss, he built something no one handed him: a purpose, a place among heroes, and the hard-won certainty that the heart beating beneath the steel is as human as it ever was — often the steadiest and most human presence on any team lucky enough to have him.",
      "The machine he became is a marvel and an arsenal both. Cyborg's cybernetic frame grants him strength and durability far beyond flesh, and his body reshapes itself at will into whatever the moment demands — armor, tools, and above all the sonic cannon that erupts from his arm in a devastating white blast. But his most extraordinary gift is unseen: Victor is a technopath, able to interface with, command, and outthink virtually any machine or network in existence, plugging his mind straight into the digital world to hack, override, and see through every system around him. Sensors read what no human eye could catch, and his own frame repairs and upgrades itself over time. For all of it, though, the technology was never what made him a hero. It's the stubborn, unbroken humanity that refused to let the machine win — the man who lost nearly everything and chose, again and again, to remain exactly that: a man."
    ],
    quote: "You think you're timeless? Enduring? So is friendship. Loyalty."
  },
  stats: { maxHp: 9000, atk: 230, mag: 280, heal: 0, def: 160, res: 110, acc: 98, crit: 150, critRate: 12, spd: 107, eva: 10, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 7, regen: 5 },
  links: [
    'DC Universe',
    'Hero',
    'Human',
    'Justice League',
    'Titans',
    'Mechanical Physiology',
    'Incredible Intelligence',
    'Adaptive Measures',
    'Tactical Mind'
  ],
  tags: [
    'Elevation Bypass',
    'Anti-Air',
    'Damage Reduction',
    'Infliction Resist',
    'Cleanse',
    'ACC Down',
    'Buff Steal',
    'ATK Up',
    'MAG Up',
    'DEF Up',
    'RES Up',
    'SPD Up',
    'ACC Up',
    'Healing',
    'Line Ability',
    'Summon',
    'Inert',
    'ULT Generation',
    'Resource Refill',
    'STA Support'
  ],
  leader: {
    name: 'The Bridge Between',
    effects: [
      '"Mechanical Physiology" allies gain **+20% ATK and MAG** in battle.'
    ]
  },
  colors: {
    accent: '#22d3ee',
    leader: '#0e7490',
    basic: '#67e8f9',
    special1: '#06b6d4',
    special2: '#0369a1',
    special3: '#b91c1c',
    special4: '#475569',
    reserveSpecial: '#22d3ee',
    corePassive: '#c8d3e0',
    passive: '#cbd5e1',
    reservePassive: '#cbd5e1',
    ultimatum: '#991b1b',
    reserveUltimatum: '#ef4444',
    synergy: '#67e8f9'
  },
  forms: [
    {
      id: 'base',
      name: 'Cyborg',
      kind: 'base',
      kit: {
        basic: {
          name: 'Metallic Blows',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **160% ATK** damage to the target.',
            'Gains "Might" for **1 turn**.',
            'Buffs gained are inert.'
          ]
        },
        specials: [
          {
            name: 'Plasma Cannon',
            type: 'Ranged',
            target: 'All Enemies in 1-Wide Line',
            energy: '50',
            cooldown: '4 turns',
            range: '8 panels (chosen direction)',
            effects: [
              'Launches a beam 8 panels in any chosen direction from self, sweeping through a 1-panel-wide line.',
              'Deals **350% MAG** damage to all enemies caught in the line.',
              '**60%** chance to gain 1 stack of "Technique" for **1 turn** for every enemy damaged by this attack.',
              'Buffs gained are inert.'
            ]
          },
          {
            name: 'Awareness Enhancement',
            type: 'Support',
            target: 'One Ally',
            energy: '20',
            cooldown: '2 turns',
            range: '5',
            effects: [
              'Target gains "Focus" for **3 turns**.',
              'Target restores **20 EN** and **2 STA**.'
            ]
          },
          {
            name: 'Splicing Saw',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '2',
            effects: [
              'Deals **300% ATK** damage to the target.',
              'Steals 3 random buffs (1 stack at a time) from the target and applies them to self.',
              'Buffs stolen are inert.'
            ]
          },
          {
            name: 'Molecular Breakdown',
            type: 'Support',
            target: 'All Allies in Range',
            energy: '30',
            cooldown: '4 turns',
            range: '3',
            effects: [
              'Distributes active duplicates of any inert status effects applied to self to all allies within 3 panels (self excluded).',
              'The active duplicates retain the same duration as the inert effects they are copied from.',
              'Nullifies any inert status effects applied to self.'
            ]
          },
          {
            name: 'System Update',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '2 turns',
            range: 'N/A',
            effects: [
              'Cleanses all negative status effects applied to self.',
              'All inert status effects on self become active.'
            ]
          },
          {
            name: 'Sonic Disruptor',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '20',
            cooldown: '1 turn',
            range: '10',
            effects: [
              'Deals **100% MAG** damage to the target.',
              '**30%** chance to ground airborne enemies.',
              'Inflicts "Disorient" for **2 turns** to the target.'
            ]
          }
        ],
        corePassive: {
          name: 'Man and Machine',
          effects: [
            'Immune to Shock.',
            '**+5% DEF and RES** per inert buff (stack) on self.',
            'Landing an attack has a **20%** chance to apply "Energy Barrier" to self.',
            'Gains **2% ULT** *when an inert buff is provided to an ally* (by self only, at most *once per ally per turn*).',
            'Gains **1% ULT** each time an inert buff is gained (self only).'
          ]
        },
        passives: [
          {
            name: 'Adaptive Intelligence',
            effects: [
              'Becomes immune to any inflictions (negative status effects) dealt to self that have been active for 2 or more turns.',
              'Using Awareness Enhancement on an ally, while immune to status effects, allows that ally to also become immune for **2 turns**.'
            ]
          },
          {
            name: 'System Repair',
            effects: [
              'Inert inflictions (negative status effects) on self immediately become active after 1 turn of being inert.',
              '**+6% REGEN** *while below 40% HP*.',
              'Restores **15% HP** *upon going below 40% HP* (*once per battle*).'
            ]
          },
          {
            name: 'Metallic Exterior',
            effects: [
              'Blocking reduces melee damage received by **30%**.',
              '*When self gains an inert buff*, all "Mechanical Physiology" allies gain **+2% DEF and RES** for **2 turns**.'
            ]
          },
          {
            name: 'Irreproducible Outcome',
            effects: [
              'Buffs applied to allies last 1 extra turn.',
              'Inert status effects applied to self have a **50%** chance to become active per turn passed.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Boom Tube',
            type: 'Support',
            target: 'Four Panels (2x2)',
            range: '∞',
            cost: '100% ULT',
            effects: [
              'Summons a 2x2 Boom Tube directly in front of self (left side directly in front).',
              'Summons a paired 2x2 Boom Tube onto the targeted panels.',
              'Can target panels on different floors of the map.',
              'Ignores elevation.'
            ]
          },
          {
            name: 'Firewall',
            type: 'Support',
            target: 'All Allies',
            range: '∞',
            cost: '100% ULT',
            effects: [
              'Applies "Energy Barrier" to all allies.',
              '**+25% DEF and RES** to all allies for **2 turns**.'
            ]
          }
        ]
      }
    }
  ],
  summons: ['boom-tube'],
  items: [],
  synergies: [
    {
      name: 'Suit and Skin',
      partner: 'iron-man',
      desc: "Victor and Tony speak the same language — the only two who truly know what it is to live married to a machine, trading talk of systems and upgrades no one else in the room could begin to follow. But there's a gulf between them Victor can never quite talk his way across: at the end of the day, Tony Stark takes his armor off. He steps out of the suit and walks away a whole man, free to be human whenever he pleases — a luxury Victor will never know, because his machine isn't something he wears. It's what he is. He respects Tony, learns from him, and counts him a rare kindred mind — and still, some quiet part of him aches at the reminder that one of them got to keep the choice.",
      abilities: [
        {
          name: 'Super Plasma Unibeam',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Iron Man', cost: '50 EN' }, { who: 'Cyborg', cost: '50 EN' }],
          type: 'Ranged',
          target: 'One Enemy',
          cooldown: '5 turns',
          range: '7',
          effects: [
            'Iron Man and Cyborg each deal **450% MAG** damage to the target.',
            'Iron Man deals an additional **250% MAG** damage to the target.'
          ]
        },
        {
          name: 'Impressive Tech',
          grant: 'New Passive',
          effects: [
            'Can receive buffs granted to "Stark Industries" allies (including Leader Abilities).'
          ]
        }
      ]
    },
    {
      name: 'Still Human',
      partner: 'superman',
      desc: 'Of everyone Victor has stood beside, Superman is the one who steadied him when the doubt was loudest. The question that haunts him — whether a man rebuilt in metal is still truly a man — sounds different coming from someone who was never human to begin with and became the most humane soul on Earth regardless. Clark never lectures him about it; he simply treats Victor as exactly what he is, a person, and lets that speak for itself. To a young man who has felt like a freak, a machine, and a stranger in his own body all at once, the quiet, unwavering certainty of the Man of Steel is worth more than any reassurance could ever be.',
      abilities: [
        {
          name: 'Hopeful Analysis',
          grant: 'Upgraded Special',
          note: 'Overrides **Molecular Breakdown**',
          type: 'Support',
          target: 'All Allies in Range',
          energy: '30',
          cooldown: '4 turns',
          range: '4',
          effects: [
            'Distributes active duplicates of any inert status effects applied to self to all allies within 4 panels (self excluded).',
            'The active duplicates retain the same duration as the inert effects they are copied from.',
            'Nullifies 6 stacks of inert status effects applied to self.'
          ]
        }
      ]
    },
    {
      name: 'Rebuilt Against Their Will',
      partner: 'curly',
      desc: "Victor recognized Curly the moment he saw him — not the face, but the particular weariness of a man living in a body that was handed back to him at a price. He knows that weariness intimately: the machinery that saved his life and took his old one in the same stroke, the survivor's guilt of walking away from a disaster others didn't. Curly is earlier on that road than he is, still raw with it, and Victor meets him there without a trace of pity — only the quiet steadiness of someone who's already walked the distance and come out the far side still himself. He doesn't tell Curly it gets easy. He shows him, simply by being who he is, that the person inside the steel is still there to be found.",
      abilities: [
        {
          name: 'Hope in a Metal Frame',
          grant: 'New Passive',
          effects: [
            'Curly gains **+2% DEF and RES** per turn passed *while self is on the battlefield* (up to 20%).',
            '**+5% DEF and RES** to "Mechanical Physiology" allies.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/cyborg.jpg', default: true, rarity: 'common' },
    {
      name: 'Classic',
      img: 'images/champion-images/costumes/cyborg(classic).jpg',
      effectName: 'Youthful Days',
      effect: '**+2% SPD**.',
      rarity: 'uncommon'
    },
    {
      name: 'Retro',
      img: 'images/champion-images/costumes/cyborg(retro).jpg',
      effectName: 'Golden Age',
      effect: '**+5% DEF and RES**.',
      rarity: 'rare'
    },
    {
      name: 'Teen Titans',
      img: 'images/champion-images/costumes/cyborg(teen-titans).jpg',
      effectName: 'Booyah!',
      effect: '**+7% MAX HP**.',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Cyborg enters the roster.' }
      ]
    }
  ]
};
