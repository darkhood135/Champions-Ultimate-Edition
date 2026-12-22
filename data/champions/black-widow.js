/* Black Widow — Champion data. Drawn by js/champion-sheet.js into champions/black-widow.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['black-widow'] = {
  slug: 'black-widow',
  name: 'Black Widow',
  realName: 'Natasha Romanoff',
  role: 'Striker',
  universe: 'marvel',
  pronoun: 'her',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/black-widow.jpg',
  theme: 'champion-black-widow',
  bio: {
    tagline: 'Molded by the Soviet Red Room into its deadliest weapon until she broke free to fight for the very world she was sent to deceive, Natasha Romanoff stands among the Avengers as the Black Widow — the most dangerous spy on Earth.',
    paragraphs: [
      'Natasha Romanoff was never given the chance to become anyone; she was built. Orphaned in the burning ruins of Stalingrad as a child, Natalia Romanova was delivered into the Red Room, where girls were trained against one another until only the best were left standing, and where even her memories became tools of her handlers — a ballerina’s life she never truly lived, written over the one she had. She was taught that she was a mission and nothing more, and for years she believed it, until an assignment against Tony Stark brought her face to face with the heroes she had been sent to destroy. Clint Barton saw something in her worth reaching for, and her defection became the first decision that was ever entirely her own. She has served the Avengers and S.H.I.E.L.D. ever since, though never as the bright, banner-waving kind of hero. She takes on the work no one else will, in the places no one else will go, and she has never once asked to be forgiven for who she used to be. Behind the dry wit and the cool, unreadable composure is a woman fiercely and quietly loyal to the few she calls family, sworn that no other girl will be broken the way she was. She doesn’t ask anyone to call her a hero. She just keeps doing the work, paying back what she owes one debt at a time.',
      'Her body bears the Red Room’s craftsmanship as surely as her mind does. A Soviet answer to the Super-Soldier serum honed her strength, speed, agility and endurance to the edge of human limits, quickened her healing and held back the march of age, keeping her decades younger than the history she carries. On that frame rests a lifetime of training few on Earth can match: a dancer’s grace turned to lethal acrobatics, mastery of a dozen fighting styles, deadly marksmanship, and fluency in more languages than most people could name. Bracelets at her wrists house the Widow’s Bite, stingers that loose crackling bolts of electricity, alongside a grappling Widow’s Line that carries her across rooftops and through any gap in a defense. Yet her sharpest weapon has always been the mind behind them: her gift for reading everyone in a room, becoming whoever she needs to be, and finding the crack in every lock, alibi and lie. The Red Room set out to make the perfect weapon. It never imagined the day she would choose her own side.'
    ],
    quote: 'We are not heroes. We are tools. And tools get used.'
  },
  stats: { maxHp: 8600, atk: 310, mag: 290, heal: 0, def: 130, res: 80, acc: 99, crit: 150, critRate: 30, spd: 114, eva: 20, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 7, regen: 1 },
  links: [
    'Marvel Universe',
    'Hero',
    'Human',
    'Super Soldier',
    'Avengers',
    'New Avengers',
    'Tactical Mind',
    'Firearm Expert',
    'Rampant Deception',
    'Road to Redemption',
    'Stalker in the Shadows',
    'Street Level'
  ],
  tags: [
    'Self-Reposition',
    'Elevation Bypass',
    'Stun',
    'Damage Over Time',
    'ATK Up',
    'MAG Up',
    'SPD Up',
    'EVA Up',
    'CRIT Up',
    'Stealth Application',
    'Multi-Hit',
    'Inert',
    'ULT Generation',
    'Resource Refill',
    'Resource Reveal'
  ],
  leader: {
    name: 'Built to Kill',
    effects: [
      '"Super Soldier" allies gain **+15% ATK** and **+3% SPD** in battle.',
      '"Rampant Deception" allies gain **+15% MAG** and **+3% EVA** in battle.'
    ]
  },
  colors: {
    accent: '#e8373f',
    leader: '#c41f2a',
    basic: '#f26369',
    special1: '#2f86e8',
    special2: '#123b78',
    special3: '#a7b0bb',
    special4: '#33373e',
    reserveSpecial: '#2f86e8',
    corePassive: '#f2a9ae',
    passive: '#9c3f26',
    reservePassive: '#b5502f',
    ultimatum: '#ffd6da',
    reserveUltimatum: '#a3161f',
    synergy: '#86d9ef'
  },
  forms: [
    {
      id: 'base',
      name: 'Black Widow',
      kind: 'base',
      kit: {
        basic: {
          name: 'Calculated Strikes',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **160% ATK** damage to the target.',
            'Guaranteed critical hit.'
          ]
        },
        specials: [
          {
            name: 'Dual Batons',
            type: 'Melee',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **120% ATK** damage to the target 5 times.',
              'Each hit has a **20%** chance to inflict "Shock" on the target for **2 turns**.'
            ]
          },
          {
            name: "Widow's Bite",
            type: 'Ranged',
            target: 'One Enemy',
            energy: '40',
            cooldown: '3 turns',
            range: '6',
            effects: [
              'Deals **350% MAG** damage to the target.',
              'Inflicts 3 stacks of "Shock" for **2 turns**.'
            ]
          },
          {
            name: "Widow's Line",
            type: 'Support',
            target: 'One Panel',
            energy: '20',
            cooldown: '3 turns',
            range: '8',
            effects: [
              'Relocates self to the targeted panel.',
              'Ignores elevation.',
              'Self gains "Stealth" for **1 turn**.'
            ]
          },
          {
            name: 'Red Room Rifle',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '60',
            cooldown: '5 turns',
            range: '13',
            effects: [
              'Deals **700% ATK** damage to the target.',
              'Guaranteed critical hit.'
            ]
          },
          {
            name: 'Reliable Sidearm',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '6',
            effects: [
              'Deals **300% MAG** damage to the target.',
              'Deals **200% ATK** damage to the target.'
            ]
          },
          {
            name: 'Spy Optics',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Can target enemies with "Invisible" or "Stealth" for **2 turns**.',
              'Reveals the resources of all enemies within 3 panels of self for **1 turn**.',
              'Self gains **+10% ATK and MAG** for **2 turns**.'
            ]
          }
        ],
        corePassive: {
          name: 'Killer Instinct',
          effects: [
            '**+10% ATK and MAG** *when targeting an enemy below 50% HP*.',
            'Restores **20 EN** *when dealing damage to a target below 35% HP* (*once per ability*).',
            'Ignores elevation differences *when moving*.',
            'Gains **3% ULT** each time one of her attacks lands (*once per ability*).'
          ]
        },
        passives: [
          {
            name: 'False Memories',
            effects: [
              'All positive status effects gained are immediately made inert *upon being received*, except "Stealth" and Legendary or Mythic status effects.',
              'Gains **2% ULT** for each positive status effect made inert this way.',
              'All positive inert status effects on self become active *upon using an ULTIMATUM* (affects that ability).',
              'Gains "Pinpoint" for **2 turns** *upon defeating an enemy*.'
            ]
          },
          {
            name: 'Red in the Ledger',
            effects: [
              '**+10% ATK and MAG** for **2 turns** *when an ally within 5 panels drops below 35% HP* (*once per ally per 3 turns*).',
              '**+20% ATK and MAG** for **2 turns** *when an ally is defeated*.'
            ]
          },
          {
            name: 'Enhanced Voltage',
            effects: [
              'Widow\'s Bite deals **470% MAG** damage and inflicts "Paralyze" for **2 turns** instead of "Shock".',
              "Widow's Bite cooldown is increased by **1 turn**."
            ]
          },
          {
            name: 'Agile Acrobatics',
            effects: [
              '**+10% EVA**.',
              '**+5% SPD**.',
              'Restores **1 STA** *upon landing an attack on an enemy that has not yet acted this turn* (*once per ability*).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Deadly Precision',
            type: 'Melee',
            target: 'One Enemy',
            range: '1',
            cost: '100% ULT',
            effects: [
              'Deals **920% ATK** damage to the target.',
              '**+15% damage** for each negative status effect on the target (max +60%; stacks of the same status effect count once).'
            ]
          },
          {
            name: 'Tightening Cables',
            type: 'Melee',
            target: 'One Enemy',
            range: '3',
            cost: '100% ULT',
            effects: [
              'Deals **380% ATK** damage to the target.',
              'Inflicts "Constraint" on the target for **2 turns**.'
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
      name: 'What the Red Room Took',
      partner: 'the-winter-soldier',
      desc: 'Before he was a ghost story and before she was the Black Widow, James Barnes was the man the Red Room assigned to teach Natalia Romanova how to fight. Somewhere between the lessons they fell in love, the one thing in that place that was never on anyone’s orders. When their handlers found out, they took it the way they took everything else: they wiped it from both of them and sent them into the world as strangers. Natasha spent decades not knowing what she’d lost. When it finally came back, it came back in pieces, to two people who had each become someone else in the meantime. She doesn’t pretend they can pick up where they left off. But Bucky is the only person alive who knew her inside the Red Room and loved her anyway, and she has no intention of letting anyone take that from her twice.',
      abilities: [
        {
          name: 'Guns Trained, Together',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Black Widow', cost: '30 EN' }, { who: 'The Winter Soldier', cost: '30 EN' }],
          type: 'Ranged',
          target: 'One Enemy',
          cooldown: '7 turns',
          range: '8',
          effects: [
            'Black Widow and The Winter Soldier each deal **450% ATK** damage to the target.'
          ]
        },
        {
          name: 'Living Weapons',
          grant: 'New Passive',
          effects: [
            '**+5% DEF and RES** to The Winter Soldier.',
            '**+5% ATK and MAG** to "Firearm Expert" allies.'
          ]
        }
      ]
    },
    {
      name: 'The First Assignment',
      partner: 'iron-man',
      desc: 'Tony Stark was the mark that brought Natasha to America. She was a Soviet spy sent to steal his secrets and sabotage his work, and she very nearly managed it. Since then she has studied the man more closely than almost anyone alive, closely enough to know that the arrogance is real, the genius is real, and the guilt beneath both runs deeper than he will ever say aloud. Tony has never entirely stopped glancing over his shoulder when she’s in the room. He jokes about it constantly, which is how he admits it. She respects him for that. He trusted her with his eyes open, knowing exactly what she was capable of, and in a life built on people trusting her blindly, she has come to value that kind of trust far more. Of every mission she ever ran against him, losing was the best thing that ever happened to her.',
      abilities: [
        {
          name: 'True Sight',
          grant: 'Upgraded Special',
          note: 'Overrides **Spy Optics**',
          type: 'Support',
          target: 'Self',
          energy: '30',
          cooldown: '4 turns',
          range: 'N/A',
          effects: [
            'Can target enemies with "Invisible" or "Stealth" for **2 turns**.',
            'All enemies within 3 panels of self lose **1 STA**.',
            'Reveals the resources of all enemies within 5 panels of self for **2 turns**.',
            'Self gains **+15% ATK and MAG** for **2 turns**.'
          ]
        }
      ]
    },
    {
      name: 'Straight Answers',
      partner: 'captain-america',
      desc: 'Natasha has a lie ready for everyone she meets, and Steve Rogers is one of the few people she no longer bothers to use one on. He is the most transparent man she has ever known, a soldier who says what he means and means what he says. To someone raised to treat every truth as a matter of circumstance, he was first a puzzle, then a provocation, and finally a relief. She pushes him on his idealism, his stubbornness, and the gap between the world he believes in and the one they actually work in, because someone has to, and he listens because she’s usually not wrong. He pushes back just as hard, holding her to the better instincts she insists she doesn’t have. Neither of them has ever quite won the argument. Both of them are better for having it.',
      abilities: [
        {
          name: 'The Alternative to Bloodshed',
          grant: 'Upgraded ULTIMATUM',
          note: 'Overrides **Tightening Cables**',
          type: 'Melee',
          target: 'One Enemy',
          range: '3',
          cost: '100% ULT',
          effects: [
            'Deals **380% ATK** damage to the target.',
            'Inflicts persistent "Constraint" on the target for **2 turns**.'
          ]
        },
        {
          name: 'A Rare Truth',
          grant: 'New Passive',
          effects: [
            'Reveals the resources of all enemies within 2 panels of Captain America for **1 turn** (*once per turn*).',
            'Self restores **10 EN** *whenever Captain America uses a Support ability on himself*.'
          ]
        }
      ]
    },
    {
      name: 'Before the Widow',
      partner: 'wolverine',
      desc: 'Logan remembers a little girl in Madripoor in 1941, an orphan he and Steve Rogers pulled from the hands of the men hunting her and returned to the one guardian sworn to protect her. Natasha doesn’t remember it at all. The Red Room saw to that, the same way Weapon X carved holes in Logan’s own past, which makes him one of the last living witnesses to a childhood she can’t reach. Neither of them is the sentimental type. They have fought beside each other, against each other and around each other for decades, trading barbs the way old soldiers do. But every so often he’ll mention something about the kid she used to be. Natasha trusts almost no one’s version of her life, least of all her own, and she finds that she believes his.',
      abilities: [
        {
          name: 'A Lost Day in Madripoor',
          grant: 'New Passive',
          effects: [
            'Gains "Might" and "Technique" for **2 turns** *whenever Wolverine defeats an enemy*.',
            'Gains "Focus" for **1 turn** *whenever Wolverine is within 4 panels of self at start of turn*.'
          ]
        }
      ]
    },
    {
      name: 'No Masks Left',
      partner: 'batgirl',
      desc: 'Natasha speaks dozens of languages and can lie fluently in every one of them. Cassandra Cain was raised with no language but the body’s, and she reads it so perfectly that no lie survives her gaze. For the first time in her life, Natasha found herself across from someone she simply could not deceive. It unsettled her more than any enemy had in years, until she realized how restful it was. They were forged the same way, little girls trained into killers by people who saw nothing in them but a weapon. Cass rejected it with her whole heart and never wavered, and Natasha, who took far longer to find her way out, regards her with something close to awe. She keeps a quiet watch over the younger woman all the same. She swore that no one would ever do to another girl what was done to her, and Cass is the reminder of why that promise is worth keeping.',
      abilities: [
        {
          name: "Widow's Claw",
          grant: 'Upgraded Special',
          note: "Overrides **Widow's Line**",
          type: 'Support',
          target: 'One Panel',
          energy: '20',
          cooldown: '3 turns',
          range: '8',
          effects: [
            'Relocates self to the targeted panel.',
            'Ignores elevation.',
            'Self gains "Stealth" for **2 turns**.',
            'Self gains an additional stack of "Stealth" (for **2 turns**) *if below 40% HP*.'
          ]
        }
      ]
    },
    {
      name: 'The Side She Was Born To',
      partner: 'dracaena-malfoy',
      desc: 'Natasha recognized the performance the moment they met: the cultivated sneer, the cold poise, the cruelty worn like a uniform someone else had picked out. She wore the same one for years. Dracaena was raised to serve monsters for the sake of her family, and Natasha to serve a regime that never once asked her name. Both learned early that the mask was safer than the face beneath it, and both eventually turned their backs on the only side they had ever known. What Natasha offers is the part no one warns you about: defecting is not the end of it, the habits of the mask outlast the cause, and you will spend years being looked at sideways by the very people you came over to stand beside. She doesn’t soften any of it. She simply makes sure Dracaena never has to wonder whether someone in the room understands.',
      abilities: [
        {
          name: 'Disarming Batons',
          grant: 'Upgraded Special',
          note: 'Overrides **Dual Batons**',
          type: 'Melee',
          target: 'One Enemy',
          energy: '30',
          cooldown: '2 turns',
          range: '1',
          effects: [
            'Deals **120% ATK** damage to the target 5 times.',
            'Each hit has a **20%** chance to inflict "Shock" on the target for **2 turns**.',
            'The target loses **15 EN**.',
            'The target has a random cooldown increased by **1 turn**.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/black-widow.jpg', default: true, rarity: 'common' },
    {
      name: 'Retro',
      img: 'images/champion-images/costumes/black-widow(retro).jpg',
      effectName: 'Brighter Than Intended',
      effect: '**+5% EVA**, **-10% DEF and RES**.',
      rarity: 'rare'
    },
    {
      name: 'War Widow',
      img: 'images/champion-images/costumes/black-widow(war-widow).jpg',
      effectName: 'Courtesy of Stark',
      effect: '**+5% CRIT and CRIT RATE**.',
      rarity: 'legendary'
    },
    {
      name: 'Venomized',
      img: 'images/champion-images/costumes/black-widow(venomized).jpg',
      effectName: 'Power Unfelt',
      effect: '**+4% ATK**.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Black Widow enters the roster.' }
      ]
    }
  ]
};
