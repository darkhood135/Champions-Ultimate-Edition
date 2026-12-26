/* Iron Man — Champion data. Drawn by js/champion-sheet.js into champions/iron-man.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['iron-man'] = {
  slug: 'iron-man',
  name: 'Iron Man',
  realName: 'Anthony Stark',
  role: 'Blaster',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/iron-man.jpg',
  theme: 'champion-iron-man',
  bio: {
    tagline: 'A genius industrialist who built a suit of armor to escape captivity and never truly took it off, Tony Stark now defends the world he once armed as the invincible Iron Man.',
    paragraphs: [
      "Tony Stark spent the first half of his life building the weapons that made him rich, and the whole of the second half trying to answer for them. It took a battlefield ambush, a chest full of shrapnel, and a cave to change him — held captive and ordered to build for his captors, he instead built his escape alongside a man named Yinsen, who died so that he could walk out of it. Stark came home understanding at last what his creations had been doing to people who never asked for a war, and he has been paying that debt down ever since. What defines him is the futurist's curse: a mind that sees the catastrophe coming years before anyone else does and cannot rest until it's solved — a compulsion that has saved the world more than once and, in his arrogance and need for control, nearly torn it apart just as often. He is no clean-cut hero and has never claimed to be, having wrestled publicly with his own ego, his failures, and the bottle that once brought the great Tony Stark to his knees. But he is a man who rebuilds himself as relentlessly as he rebuilds his armor, and however far he falls, he always comes back with something better than what he had before.",
      "That relentlessness is worn on the outside. The Iron Man armor is the finest technology on Earth, an ever-evolving shell that grants him flight at incredible speed, strength and durability far beyond any man's, and an arsenal built around the repulsors in his palms and the unibeam at his chest — backed by sensors, AI, and a hangar of specialized suits designed for every threat he can imagine, from the ocean floor to deep space. Behind it all is the true weapon: one of the most brilliant minds alive, coupled with the resources of an empire. Yet the armor was never what made him Iron Man. It's the man sealed inside it — flawed, driven, and stubbornly unwilling to be remembered as the merchant of death he started out as."
    ],
    quote: "There's only two things I ever managed to believe in. Firstly, myself. And even then only about 50% of the time. Secondly, the future. That there would be one and we'd make it."
  },
  stats: { maxHp: 7700, atk: 210, mag: 390, heal: 0, def: 120, res: 120, acc: 99, crit: 150, critRate: 25, spd: 110, eva: 12, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 10, regen: 4 },
  links: [
    'Marvel',
    'Hero',
    'Human',
    'Stark Industries',
    'Avengers',
    'New Avengers',
    'Heroes of New York',
    'Mechanical Physiology',
    'Tactical Mind',
    'Incredible Intelligence',
    'Road to Redemption',
    'Elite Class',
    'Demon in a Bottle'
  ],
  tags: [
    'Airborne',
    'Infliction Resist',
    'RES Down',
    'ATK Up',
    'MAG Up',
    'DEF Up',
    'RES Up',
    'ACC Up',
    'EVA Up',
    'Healing',
    'Area of Effect',
    'Line Ability',
    'Guaranteed Hit',
    'Extension',
    'Resource Refill',
    'ULT Generation',
    'Improved EN Gain',
    'Improved STA Gain'
  ],
  leader: {
    name: 'Billionaire, Playboy, Philanthropist',
    effects: [
      '"Incredible Intelligence" or "Stark Industries" allies gain **+15% MAG and RES** in battle.',
      '"Stark Industries" allies gain **+6% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#fbbf24',
    leader: '#d97706',
    basic: '#fbbf24',
    special1: '#b91c1c',
    special2: '#1e3a5f',
    special3: '#b45309',
    special4: '#bfdbfe',
    reserveSpecial: '#dc2626',
    corePassive: '#c8c4be',
    passive: '#64748b',
    reservePassive: '#d97706',
    ultimatum: '#7f1d1d',
    reserveUltimatum: '#7f1d1d',
    synergy: '#8fbce8'
  },
  forms: [
    {
      id: 'base',
      name: 'Iron Man',
      kind: 'base',
      kit: {
        basic: {
          name: 'Melee Protocol',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **150% ATK** damage to the target.',
            'Deals an additional **50% ATK** damage to the target per exact **10% of HP** lost (self).'
          ]
        },
        specials: [
          {
            name: 'Repulsor Blast',
            type: 'Ranged',
            target: 'One Enemy + AoE (1 Panel)',
            energy: '20',
            cooldown: 'None',
            range: '14',
            effects: [
              'Deals **150% MAG** damage to all enemies within 1 panel of the target (target included).',
              'Inflicts "Sting" on all enemies within 1 panel of the target (target included) for **1 turn**.',
              'Extends into itself once for every 1 full turn since its last use (maximum of two extensions).',
              'Inflicts "Sting" for 1 extra turn for every 1 full turn since its last use (maximum of two extra turns).'
            ]
          },
          {
            name: 'Homing Missiles',
            type: 'Ranged',
            target: 'All Enemies',
            energy: '70',
            cooldown: '5 turns',
            range: '12',
            effects: [
              'Deals **650% MAG** damage to all enemies in range.',
              '**-60% ACC** against enemies hiding behind obstacles.',
              'Restores **10 EN** per enemy damaged by this ability (up to 40).'
            ]
          },
          {
            name: 'Unibeam',
            type: 'Ranged',
            target: 'All Enemies in 3-Wide Line',
            energy: '50',
            cooldown: '3 turns',
            range: '5 panels (chosen direction)',
            effects: [
              'Launches a beam 5 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
              'Deals **400% MAG** damage to all enemies caught in the line.',
              'Inflicts "Sting" for **2 turns** to all enemies caught in the line.'
            ]
          },
          {
            name: 'Taking Flight',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Becomes airborne for **3 turns**.',
              'Restores **20 EN**.'
            ]
          },
          {
            name: 'Energy Slash',
            type: 'Melee',
            target: 'One Enemy',
            energy: '20',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **150% ATK** and **120% MAG** damage to the target.',
              "Restores **30 EN** and **3 STA** *if the enemy was already within 2 panels of self at the start of Iron Man's turn*."
            ]
          },
          {
            name: 'Armor Repair',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Gains 2 stacks of "Regeneration" for **3 turns**.',
              'Gains "Energy Barrier" for **1 turn**.'
            ]
          }
        ],
        corePassive: {
          name: 'Genius with Few Limitations',
          effects: [
            'Immune to "Shock".',
            'Restores **2% HP** *when nullifying a "Shock" infliction*.',
            'STA regen increased to **60% of MAX STA** per turn *while airborne*.',
            'Gains **1% ULT** each time an enemy is damaged (self only, excluding extensions).',
            'Passive ULT generation is reduced to 4% per turn.'
          ]
        },
        passives: [
          {
            name: 'Assistance from JARVIS',
            effects: [
              '**+20% ACC** *while using Homing Missiles*.',
              '**+8% EVA, DEF and RES** against an attack for the rest of battle after receiving that same attack for a second time.'
            ]
          },
          {
            name: 'Emergency Protocol',
            effects: [
              'Gains 3 stacks of "Regeneration" for **2 turns** *upon being at or below 30% HP* (*once per battle*).',
              '**+20% EVA** *while at or below 30% HP*.'
            ]
          },
          {
            name: 'Enhanced Repulsors',
            effects: [
              'Repulsor Blast infliction and extension limits are increased to 3 (from 2).',
              '**+10% MAG** *while performing an extension attack*.'
            ]
          },
          {
            name: 'Armor Modifications',
            effects: [
              '**+20% DEF and RES**.',
              '**-10% MAG and EVA**.',
              '**-2% SPD**.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Legion of Armors',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'Activates after 2 turns.',
              'Suits of armor assist to have all attacks extend into themselves 1 time (lasts **1 turn**, does not apply to extension attacks).',
              'Suits of armor do not perform any extensions layered within an ability.'
            ]
          },
          {
            name: 'Self-Destructing Suit',
            type: 'Ranged',
            target: 'One Enemy',
            range: '7 panels',
            cost: '100% ULT',
            effects: [
              'Deals **1000% MAG** damage to the target.',
              'Guaranteed to land.'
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
      name: 'Conviction and Compromise',
      partner: 'captain-america',
      desc: "Tony has never stopped measuring himself against Steve Rogers, and has never quite believed he measures up. Together they built the Avengers into something the world could rely on — the futurist's vision married to the soldier's conviction — but when Tony saw catastrophe coming and chose control over conscience, it cost him his oldest friend and very nearly his soul. He would rather be hated and right than loved and wrong, and he has never forgiven himself for how thoroughly he once proved it.",
      abilities: [
        {
          name: 'Unibeam Dispersal',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Captain America', cost: '10 EN' }, { who: 'Iron Man', cost: '50 EN' }],
          type: 'Ranged',
          target: 'All Enemies AOE',
          cooldown: '5 turns',
          range: '4',
          effects: [
            'Iron Man deals **400% MAG** damage to all enemies within 4 panels of Captain America.',
            'Inflicts "Sting" for **1 turn** to all enemies damaged by Iron Man.'
          ]
        },
        {
          name: 'Complex History',
          grant: 'New Passive',
          effects: [
            '**+5% MAG**.',
            'Deals **6% more damage** to enemies that have dealt damage to Captain America within the past 2 turns.'
          ]
        }
      ]
    },
    {
      name: 'Thunder and Iron',
      partner: 'thor',
      desc: "Tony has ribbed Thor for years about hammers and gods and old-world nonsense, and beneath every joke sits a friendship he treasures more than he'd ever say plainly — one of the oldest he has, forged at the Avengers' very beginning. It's also one he nearly threw away for good. In a moment of arrogance he built a machine wearing his dead friend's face, and it spilled a good man's blood; Tony has carried the shame of profaning Thor's image ever since. That the thunder god forgave him at all is a thing Stark has never once taken lightly — and he guards the bond far more carefully now, for having already broken it once.",
      abilities: [
        {
          name: 'Thundering Unibeam',
          grant: 'Upgraded Special',
          note: 'Overrides **Unibeam**',
          type: 'Ranged',
          target: 'All Enemies in 3-Wide Line',
          energy: '50',
          cooldown: '3 turns',
          range: '5 panels (chosen direction)',
          effects: [
            'Launches a beam 5 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
            'Deals **450% MAG** damage to all enemies caught in the line.',
            'Inflicts "Sting" and "Shock" for **3 turns** to all enemies caught in the line.'
          ]
        },
        {
          name: 'Pained Regrets',
          grant: 'New Passive',
          effects: [
            '**+5% EVA** *while within 2 panels of Thor*.',
            '**+3% EVA** for **2 turns** *whenever receving an attack* (*once per received ability*).'
          ]
        }
      ]
    },
    {
      name: 'Trust With Limits',
      partner: 'black-panther',
      desc: 'Tony has been spied on by governments, by rivals and by at least one future teammate, but only T’Challa did it by joining the team, eating at his table and being perfectly polite the whole time. It stung, right up until Tony admitted that in the king’s place he’d have done the same, with worse manners. Now he can’t decide what bothers him more: that there’s an entire country whose technology makes his look quaint, or that T’Challa knows it bothers him. He gets a tour every time he visits, and every time there’s one door they walk past a little too quickly. Tony has stopped asking about it in company. He still asks in private, and T’Challa still smiles and changes the subject. Each of them knows exactly where the other’s trust runs out, and somehow the friendship has only ever been stronger for it.',
      abilities: [
        {
          name: 'On Loan From Wakanda',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Black Panther', cost: '20 EN' }, { who: 'Iron Man', cost: '40 EN' }],
          type: 'Ranged',
          target: 'All Enemies in 3-Wide Line',
          cooldown: '5 turns',
          range: '7 panels (chosen direction)',
          effects: [
            'Only usable *if Black Panther is within 5 panels of Iron Man*.',
            'Iron Man launches a beam 7 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
            'Iron Man deals **350% MAG** damage to all enemies caught in the line.',
            'Consumes up to 20 stacks of Black Panther\'s "Kinetic Energy" (closest to expiring first). Damage is increased by **3%** per stack consumed.'
          ]
        },
        {
          name: 'Threat Assessment',
          grant: 'New Passive',
          effects: [
            '**+5% MAG** against enemies whose resources are revealed (by any ally, even partially).'
          ]
        }
      ]
    },
    {
      name: 'Suit and Skin',
      partner: 'cyborg',
      desc: 'Tony has never met anyone who understands the technology the way Victor does, and their shop-talk runs circles around anything the rest of the League could follow. But Vic is also the one person who makes Tony sharply aware of his own good fortune. Stark gripes about the armor — the weight of it, the life it demands — and then remembers that he gets to take it off, and that the man across from him never will. It humbles him in a way little else does, and it makes him a gentler, more careful friend to Victor than he manages to be with almost anyone — because he knows the difference between them was never genius or skill. It was luck.',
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
            'Can receive buffs granted to "Adaptive Measures" allies (including Leader Abilities).'
          ]
        }
      ]
    },
    {
      name: 'Flyboys',
      partner: 'green-lantern',
      desc: "Tony rarely meets anyone whose mouth can keep pace with his, and Hal Jordan is the rare exception — a fellow flyboy with the same bottomless confidence and the same allergy to being told what to do. Stark needles him relentlessly and Hal fires it right back, and Tony wouldn't have it any other way; there's something restful about sparring with a man who isn't the least bit intimidated by him. He respects the sheer nerve of the guy, too — the willingness to throw himself at odds that would make anyone sane think twice. They compete over everything and mean about half of it, and if it ever came down to the wire, Tony knows the Lantern would be right there beside him, almost certainly claiming he arrived first.",
      abilities: [
        {
          name: 'Thrilling Flight',
          grant: 'Upgraded Special',
          note: 'Overrides **Taking Flight**',
          type: 'Support',
          target: 'Self',
          energy: '10',
          cooldown: '4 turns',
          range: 'N/A',
          effects: [
            'Becomes airborne for **4 turns**.',
            'Restores **30 EN**.'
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
      name: 'A Trust Rebuilt',
      partner: 'spider-man',
      desc: "In Peter Parker, Tony found the rarest thing of all — a mind that could keep pace with his own, wrapped around a far better heart. He wanted to hand the kid every advantage he'd never had: the armor, the resources, a seat at the table. Instead he spent that trust pushing Peter into the light, a decision that cost the young man nearly everything, and he has been quietly trying to make it right ever since — mentor to the one protégé whose good opinion he genuinely cares about keeping.",
      abilities: [
        {
          name: 'Homing Web Bombs',
          grant: 'Upgraded Special',
          note: 'Overrides **Homing Missiles**',
          type: 'Ranged',
          target: 'All Enemies',
          energy: '70',
          cooldown: '5 turns',
          range: '12',
          effects: [
            'Deals **650% MAG** damage to all enemies in range.',
            '**-60% ACC** against enemies hiding behind obstacles.',
            'Restores **10 EN** per enemy damaged by this ability (up to 40).',
            'Inflicts 20 stacks of "Web" for **2 turns** to all enemies damaged by this ability.'
          ]
        }
      ]
    },
    {
      name: 'Old Money, Old Friends',
      partner: 'the-wasp',
      desc: "It began in Tony's own home, where Janet van Dyne gave a mismatched handful of strangers the name that would outlive them all — and he has never forgotten it. Two glittering socialites who traded the ballroom for the battlefield, he and Jan share the effortless rapport of old money and older friendship. And when Tony fell about as far as a man can fall, hers was among the few hands that never once stopped reaching for him.",
      abilities: [
        {
          name: 'Nest Protocol',
          grant: 'New Passive',
          effects: [
            'Gains 3 stacks of "Energy Barrier" for **1 turn** *upon being at or below 30% HP* (*once per battle*).',
            'Armor Repair cooldown is reduced by **2 turns** *upon being at or below 20% HP* (*once per battle*).'
          ]
        }
      ]
    },
    {
      name: 'Begrudging Respect',
      partner: 'batman',
      desc: "Tony can't resist needling him — the grim one, the man who won't smile, won't delegate, and won't admit he's the wealthiest person in whatever room he's brooding in. The truth is they're the same animal: two self-made minds who built every advantage they have out of nothing but genius and a refusal to quit, each dead certain his own way is the right one. Tony would never say it aloud, but there's no one whose judgment he measures his own against more often.",
      abilities: [
        {
          name: 'Scanning Sensors',
          grant: 'New Passive',
          effects: [
            '**+15% EVA** against grounding attacks *while airborne* (attacks which would nullify the airborne status).',
            'Gains the ability to see and target enemies with "Stealth".'
          ]
        }
      ]
    },
    {
      name: 'Father of the Avengers',
      partner: 'loki',
      desc: "Tony has read the old files, and he never tires of the punchline: the Avengers first assembled to stop a Loki scheme, which makes the God of Mischief, technically and eternally, the reason they exist at all. He needles Loki about it at every opportunity — thanking him for the team, welcoming him to the family reunion — because few things are more satisfying than reminding a master manipulator that his masterstroke curdled into his own worst enemy. Beneath the mockery, though, Tony never underestimates him; he knows better than most that the trickster is most dangerous precisely when he appears to be losing, and he keeps one eye on Loki's hands even while his mouth is running.",
      abilities: [
        {
          name: 'Mocking Sarcasm',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'Loki (Ally)',
          energy: '10',
          cooldown: '2 turns',
          range: '5',
          effects: [
            "Reduces Loki's Childish Outburst cooldown by **1 turn**.",
            'Self restores **20 EN**.'
          ]
        },
        {
          name: 'Lingering Irony',
          grant: 'New Passive',
          effects: [
            'Dealing damage to an "Asgardian" or "Gifted by the Gods" enemy restores **1 STA** and **5 EN**.',
            '**+5% MAG** against "Asgardian" enemies.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern (Model 70)', img: 'images/champion-images/iron-man.jpg', default: true, rarity: 'common' },
    {
      name: 'Classic (Model 4)',
      img: 'images/champion-images/costumes/iron-man(model-4).jpg',
      effectName: 'Retro Technology',
      effect: '**+5% MAG**, **-3% SPD**.',
      rarity: 'uncommon'
    },
    {
      name: 'Silver Centurion (Model 7)',
      img: 'images/champion-images/costumes/iron-man(model-7).jpg',
      effectName: 'Need for Revenge',
      effect: '**+2% MAG** for **2 turns** *when receiving an attack*.',
      rarity: 'rare'
    },
    {
      name: 'Bleeding Edge (Model 37)',
      img: 'images/champion-images/costumes/iron-man(model-37).jpg',
      effectName: 'Implementation of Nano-Machines',
      effect: '**+20% ATK and MAG** *when using Energy Slash*.',
      rarity: 'epic'
    },
    {
      name: 'Original Sin (Model 49)',
      img: 'images/champion-images/costumes/iron-man(model-49).jpg',
      effectName: 'Gamma Blades',
      effect: '**+10% ATK and MAG** against Defender Champions.',
      rarity: 'epic'
    },
    {
      name: 'Superior (Model 50)',
      img: 'images/champion-images/costumes/iron-man(model-50).jpg',
      effectName: 'Smart-Metal Coating',
      effect: '**+7% DEF and RES**.',
      rarity: 'legendary'
    },
    {
      name: 'Original (Model 1)',
      img: 'images/champion-images/costumes/iron-man(model-1).jpg',
      effectName: 'Built with Scraps',
      effect: 'EN regen increased to **40% of MAX EN** per turn, **-30% DEF and RES**.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Iron Man enters the roster.' }
      ]
    }
  ]
};
