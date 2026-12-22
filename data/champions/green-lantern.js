/* Green Lantern — Champion data. Drawn by js/champion-sheet.js into champions/green-lantern.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['green-lantern'] = {
  slug: 'green-lantern',
  name: 'Green Lantern',
  realName: 'Hal Jordan',
  role: 'Blaster',
  universe: 'dc',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/green-lantern.jpg',
  theme: 'champion-green-lantern',
  bio: {
    tagline: 'A fearless test pilot chosen by a dying alien to wield a ring powered by sheer force of will, Hal Jordan guards the cosmos as Green Lantern — protector of Sector 2814 and among the greatest of the intergalactic Corps.',
    paragraphs: [
      "Hal Jordan was reckless long before he was chosen, and being chosen only gave that recklessness something worth spending itself on. A hotshot test pilot who lived to push machines past their limits, he was selected by the ring of the dying alien Abin Sur for a single, defining quality — not that he felt no fear, but that he could master it, overcome even the greatest terror through raw willpower. That made him the first human inducted into the Green Lantern Corps, a galaxy-spanning peacekeeping force answerable to the ancient Guardians of the Universe, and it thrust an ordinary man into a role holding the line for an entire sector of space. He is cocky, impulsive, and allergic to authority — forever chafing against the Guardians' rules and going his own way — but beneath the swagger runs a well of courage and conviction that has no bottom. He has known terrible grief and terrible falls, moments where the weight of it all nearly broke him, and every time he has clawed his way back to the light, because the one thing Hal Jordan will not do is stay down. His willpower is not merely a tool he wields; it is the whole measure of the man.",
      "That will is made manifest by the most versatile weapon in the universe. His power ring channels the green light of pure willpower into solid form, conjuring anything he can imagine — blades, shields, fists, jet engines, entire fortresses of hard green light — bounded by nothing but the strength of his resolve and the limits of his imagination. It carries him unaided across the void between stars, throws up barriers that turn aside armies, and looses blasts capable of felling the mightiest foes, so long as its lantern keeps it charged. But the ring, for all its wonders, is only ever as strong as the will that drives it — and few wills anywhere in the cosmos burn as fiercely, or as stubbornly, as Hal Jordan's. Hand that ring to a lesser man and it flickers; in Hal's grip, it blazes."
    ],
    quote: "The farther I get from the cockpit, the more I realize there's only ever two choices: Go down in flames—or do something crazy."
  },
  stats: { maxHp: 6800, atk: 330, mag: 300, heal: 0, def: 90, res: 90, acc: 96, crit: 150, critRate: 10, spd: 113, eva: 25, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 2 },
  links: [
    'DC Universe',
    'Hero',
    'Human',
    'Lantern Corps',
    'Justice League',
    'Heir to the Mantle',
    'Prideful Personalities',
    'Tactical Mind'
  ],
  tags: [
    'Enemy Reposition',
    'Airborne',
    'Damage Reduction',
    'EN Drain',
    'Line Ability',
    'Area of Effect',
    'HP Cost',
    'ATK Up',
    'MAG Up',
    'DEF Up',
    'RES Up',
    'SPD Up',
    'EVA Up',
    'ACC Up',
    'ULT Generation',
    'Resource Refill',
    'STA Support',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'The Greatest Lantern',
    effects: [
      '"Lantern Corps" allies gain **+20% ATK and MAG** in battle.',
      '"Hero" allies that are also members of "Lantern Corps" gain **+10% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#10b981',
    leader: '#047857',
    basic: '#34d399',
    special1: '#059669',
    special2: '#15803d',
    special3: '#16a34a',
    special4: '#0d9488',
    reserveSpecial: '#10b981',
    corePassive: '#bbf7d0',
    passive: '#e5e7eb',
    reservePassive: '#e5e7eb',
    ultimatum: '#15803d',
    reserveUltimatum: '#16a34a',
    synergy: '#34d399'
  },
  forms: [
    {
      id: 'base',
      name: 'Green Lantern',
      kind: 'base',
      kit: {
        basic: {
          name: 'Green Fist',
          type: 'Ranged',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '6',
          effects: [
            'Deals **180% ATK** damage to the target.'
          ]
        },
        specials: [
          {
            name: 'Lantern Lash',
            type: 'Ranged',
            target: 'All Enemies in 5-Wide Line',
            energy: '40',
            cooldown: '2 turns',
            range: '3',
            effects: [
              'Slashes all enemies 3 panels ahead and 5 panels wide in a chosen direction.',
              'Deals **400% ATK** damage to all enemies slashed.'
            ]
          },
          {
            name: 'Pure Willpower',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '1 turn',
            range: 'N/A',
            effects: [
              'Restores **70 EN** and **3 STA**.',
              'Gains **10% ULT**.'
            ]
          },
          {
            name: 'Construct Crash',
            type: 'Ranged',
            target: 'One Panel',
            energy: '60',
            cooldown: '4 turns',
            range: '10',
            effects: [
              'Causes an explosion in a 2-panel radius around the targeted panel.',
              'Deals **320% ATK** damage to all enemies caught in the blast.',
              '**40%** chance to deal an additional **150% ATK** damage to all enemies caught in the blast.',
              '**30%** chance to deal an additional **200% ATK** damage to all enemies caught in the blast.'
            ]
          },
          {
            name: 'Reckless Takeoff',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Becomes airborne for **3 turns**.',
              '**-20% EVA, DEF and RES** for **2 turns**.'
            ]
          },
          {
            name: 'Solid Shield',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Gains 2 stacks of "Energy Barrier" for **3 turns**.'
            ]
          },
          {
            name: 'Giant Fan',
            type: 'Support',
            target: 'All Enemies in 3-Wide Line',
            energy: '30',
            cooldown: '3 turns',
            range: '4 panels (chosen direction)',
            effects: [
              'Launches wind 4 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
              'Pushes all enemies caught in the wind to the end of the effective range.',
              'All enemies pushed lose **20 EN**.'
            ]
          }
        ],
        corePassive: {
          name: "Green Lantern's Light",
          effects: [
            'All ranges are increased by 3 *while airborne* (affecting sweeping distances for line abilities).',
            '**+20% EVA** against ranged attacks *while above 80% HP* (of MAX HP).',
            '**50%** chance each turn to gain "Overflow" or "Focus" (50%/50%) for **1 turn**.',
            'Gains **1% ULT** each time an enemy is damaged (self only, *once per enemy per ability*).'
          ]
        },
        passives: [
          {
            name: 'Pilot Who Held the Ring',
            effects: [
              '**+20% EVA** *while airborne*.',
              '**+10% ATK and MAG** *while airborne*.'
            ]
          },
          {
            name: 'Brazen Confidence',
            effects: [
              '**40%** chance to gain "Confidence" for **1 turn** *upon damaging an enemy*.',
              '**30%** chance for an ability to deal **20% more damage** at the cost of **7% of own HP** (of MAX HP, only triggers on damaging abilities, cannot kill self).'
            ]
          },
          {
            name: "Consequence of Evil's Might",
            effects: [
              '**+8% ATK and MAG** against "Villain" enemies.',
              '**+7% ATK and MAG** for **3 turns** *upon defeating an enemy*.'
            ]
          },
          {
            name: 'On-The-Fly Thinking',
            effects: [
              'All cooldowns are reduced by **1 turn**.',
              '**-30% ATK and MAG**.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Green Gatling',
            type: 'Ranged',
            target: 'All Champions in 5-Wide Line',
            range: '5',
            cost: '100% ULT',
            effects: [
              'Shoots all enemies 5 panels ahead and 5 panels wide in a chosen direction.',
              'Deals **800% MAG** damage to all enemies shot.'
            ]
          },
          {
            name: 'Shared Willpower',
            type: 'Support',
            target: 'All Allies in Range',
            range: '4',
            cost: '100% ULT',
            effects: [
              'All allies within 4 panels restore **120 EN** and **12 STA**.',
              'Self gains **+50% DEF and RES** for **2 turns**.',
              'Self gains **+20% EVA** for **2 turns**.'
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
      name: 'Flyboys',
      partner: 'iron-man',
      desc: "Put Hal Jordan and Tony Stark in the same room and you get two of the biggest egos in any universe, circling each other with grins and barbs. They're the same animal — hotshot aces who never met a rule they didn't want to break or a machine they couldn't push past its limits, each dead certain he's the smartest, fastest, and best thing in the sky. Hal gives as good as he gets and enjoys every second of it; the trash talk between them is half insult, half genuine delight at finding someone who can actually keep pace. Beneath the swagger, though, runs the easy trust of two men who've each stared down impossible odds and grinned — and who'd fly straight into hell for the other without hesitating, if only to prove they got there first.",
      abilities: [
        {
          name: 'Thrill of the Flight',
          grant: 'Upgraded Special',
          note: 'Overrides **Reckless Takeoff**',
          type: 'Support',
          target: 'Self',
          energy: '10',
          cooldown: '3 turns',
          range: 'N/A',
          effects: [
            'Becomes airborne for **4 turns**.',
            '**-15% EVA, DEF and RES** for **2 turns**.'
          ]
        },
        {
          name: 'Cocky Competition',
          grant: 'New Passive',
          effects: [
            '**+6% ATK and MAG** *while targeting an enemy damaged by a Blaster ally (self excluded) within the past 2 turns*.',
            '**+3% SPD** *while airborne*.'
          ]
        }
      ]
    },
    {
      name: 'Will and Discipline',
      partner: 'batman',
      desc: "Batman is exactly the kind of authority Hal Jordan has spent his whole life ignoring, and the feeling is thoroughly mutual. To Hal, the Dark Knight is a humorless control freak who trusts nothing he can't plan for and needs, badly, to loosen his grip. He knows full well Batman takes him for a reckless cowboy who'll get someone killed one day — and it needles him precisely because he can never quite prove the man wrong. And yet, when the chips are truly down, Hal has never once doubted that Batman will be exactly where he said he'd be — and he suspects, though he'd sooner swallow the ring than admit it, that the old man feels the very same about him. Two opposite ways of winning the same war, forever grating and forever holding.",
      abilities: [
        {
          name: 'Protective Shielding',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'One Ally',
          energy: '10',
          cooldown: '3 turns',
          range: '7',
          effects: [
            'Applies "Energy Barrier" for **2 turns** to the target.'
          ]
        }
      ]
    },
    {
      name: 'Will Against Fear',
      partner: 'frieza',
      desc: "Hal Jordan took an oath to protect his sector from precisely this — a world-devouring tyrant who slaughters civilizations for profit and calls the wreckage an empire. Frieza is everything the Green Lantern Corps exists to stand against, and Hal has never in his life been more certain of a fight. He knows the emperor outclasses him on raw power, knows the ring runs on nothing but his own resolve, and throws himself in anyway — because that resolve is the one thing the tyrant's terror can't reach. Frieza rules a galaxy through fear; Hal's entire strength is the will to overcome it. If ever there were a foe his ring was forged to face, it is the emperor who has never once in his life been told no.",
      abilities: [
        {
          name: 'Light in the Face of a Tyrant',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'Self',
          energy: '30',
          cooldown: '4 turns',
          range: '5',
          effects: [
            '**-8% ATK and MAG** to all "Villain" enemies within 5 panels for **2 turns**.',
            'All "Villain" enemies within 5 panels lose **10 EN**.',
            '**+20% ATK and MAG** against "Galactic Invasion" enemies for **2 turns**.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/green-lantern.jpg', default: true, rarity: 'common' },
    {
      name: 'War',
      img: 'images/champion-images/costumes/green-lantern(war).jpg',
      effectName: 'Warbound',
      effect: '**+2% ATK and MAG**.',
      rarity: 'rare'
    },
    {
      name: 'Parallax',
      img: 'images/champion-images/costumes/green-lantern(parallax).jpg',
      effectName: 'Corrupted to the Core',
      effect: '**+5% ATK and MAG** against "Hero" enemies.',
      rarity: 'legendary'
    },
    {
      name: 'Spectre',
      img: 'images/champion-images/costumes/green-lantern(spectre).jpg',
      effectName: 'Like a Ghost',
      effect: '**+4% SPD and EVA**.',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Green Lantern enters the roster.' }
      ]
    }
  ]
};
