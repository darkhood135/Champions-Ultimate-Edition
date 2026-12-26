/* Frieza — Champion data. Drawn by js/champion-sheet.js into champions/frieza.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['frieza'] = {
  slug: 'frieza',
  name: 'Frieza',
  realName: 'Emperor Frieza',
  role: 'Summoner',
  universe: 'dragon-ball',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/frieza.jpg',
  theme: 'champion-frieza',
  bio: {
    tagline: 'The galactic emperor whose very name is dreaded across a thousand worlds, Frieza rules through terror and slaughter — a tyrant of near-limitless power who once tasted defeat at a Saiyan\'s hands, and has never forgiven the universe for it.',
    paragraphs: [
      'Frieza is what absolute power becomes when it has never once been questioned. Emperor of an interstellar dominion built on conquest, he takes worlds, has them purged of every living thing, and sells the cleared husks to the highest bidder — an atrocity he conducts not in rage but with the bored elegance of a man tending to paperwork. That is what makes him so uniquely monstrous: he is soft-spoken, courteous, almost gentle in his manner even as he snuffs out civilizations, and he savors the fear and despair of others as a connoisseur savors fine wine. His arrogance is total and, until Namek, entirely earned — his power sits so far beyond any who might oppose him that he has never in his life been made to truly try. And beneath that serene supremacy lies the single fear that defines him: the legend of the Super Saiyan. It was that fear, and that alone, that drove him to annihilate the Saiyan race and their homeworld, murdering an entire people to smother a prophecy — then keeping the survivors as slaves to serve the very empire that orphaned them. The cruelest irony of his existence is that the genocide he committed to escape a legend is precisely what called that legend into being.',
      'The power he wields dwarfs nearly anything the heroes of Earth have ever faced. His strength, speed, and durability tower over Saiyan and Namekian alike, and he commands his ki with casual, surgical precision — impaling foes on the thin crimson thread of his Death Beam, and gathering, at the tip of a single finger, the planet-shattering sphere with which he unmade the Saiyan homeworld in an instant. He bends others to his will with a thought, soars through the void of space where lesser beings would perish, and, most fearsome of all, carries so much raw power that he must bind it — locking his true might behind a succession of transformations, each shed like a mask to reveal something sleeker and more terrible, until at last stands his final form, purest and deadliest of them all. Yet the most dangerous thing about Frieza has never been his strength. It is his pride, broken once by a Saiyan he called vermin and curdled ever since into a patient, bottomless hatred. A tyrant who has learned what defeat feels like will do anything never to feel it again.'
    ],
    quote: 'None surpass me! No one even comes close! ... I am the Emperor of the universe! The likes of you are only fit to be rubble at my feet!'
  },
  stats: { maxHp: 5800, atk: 220, mag: 330, heal: 0, def: 60, res: 60, acc: 99, crit: 150, critRate: 5, spd: 114, eva: 30, size: '1x1' },
  vitals: { maxEn: 150, maxSta: 4, regen: 3 },
  links: [
    'Dragon Ball',
    'Villain',
    'Anchors of Ruin',
    'Unknown Species',
    'Frieza Force',
    'Galactic Invasion',
    'Elite Class',
    'Psychotic Tendencies',
    'Rampant Deception',
    'Weight of the Crown',
    'Supreme Power',
    'Cosmic Threat',
    'Transformation Boost'
  ],
  tags: [
    'Airborne',
    'Evasion',
    'Damage Reduction',
    'Endurance',
    'RES Down',
    'DEF Down',
    'EVA Down',
    'Stun',
    'Piercing',
    'Precise',
    'Multi-Hit',
    'Area of Effect',
    'ATK Up',
    'MAG Up',
    'DEF Up',
    'RES Up',
    'SPD Up',
    'ACC Up',
    'EVA Up',
    'Healing',
    'Transformation',
    'Summon',
    'ULT Generation',
    'Resource Refill'
  ],
  leader: {
    name: 'Emperor of the Universe',
    effects: [
      '"Frieza Force", "Cosmic Threat" or "Galactic Invasion" allies gain **+5% MAX HP** in battle.',
      '"Villain" allies, that are also members of either "Cosmic Threat" or "Galactic Invasion", gain **+20% MAG and RES** in battle.'
    ]
  },
  colors: {
    accent: '#a855f7',
    leader: '#6b21a8',
    basic: '#c084fc',
    special1: '#a21caf',
    special2: '#7e22ce',
    special3: '#5b21b6',
    special4: '#be185d',
    reserveSpecial: '#a855f7',
    corePassive: '#e9d5ff',
    passive: '#e5e7eb',
    reservePassive: '#e5e7eb',
    ultimatum: '#86198f',
    reserveUltimatum: '#e11d48',
    synergy: '#c084fc'
  },
  forms: [
    {
      id: 'base',
      name: 'Frieza',
      kind: 'base',
      tagline: 'Every mask discarded at last, Frieza stands revealed in his true and final shape — deceptively slight, unnervingly serene, and holding more power in that slender frame than every monstrous form that came before it.',
      kit: {
        basic: {
          name: 'Tail Whip',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '3',
          effects: [
            'Deals **160% ATK** damage to the target.',
            '**50%** chance to inflict "Sting" for **2 turns** to the target.'
          ]
        },
        specials: [
          {
            name: 'Death Beam',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '50',
            cooldown: '4 turns',
            range: '15',
            effects: [
              'Deals **600% piercing, precise MAG** damage to the target.',
              'Any other enemies or obstacles in front of the target are damaged for **300% piercing, precise MAG** damage.'
            ]
          },
          {
            name: 'Deadly Drive',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '2',
            effects: [
              'Deals **100% ATK** damage to the target 4 times.',
              'Deals **180% MAG** damage to the target.'
            ]
          },
          {
            name: 'Hover Pod',
            type: 'Support',
            target: 'Self',
            energy: '40',
            cooldown: '6 turns',
            range: 'N/A',
            effects: [
              'Summons Hover Pod (for **3 turns**) onto self (immediately mounting it).'
            ]
          },
          {
            name: 'Army of Loyal Subjects',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Restores **30 EN** and **2 STA**.',
              'Summons two Frieza Force Soldiers on left and right sides of self.',
              'Replaces existing Frieza Force Soldiers *if 3 or 4 were already present on the battlefield* (defeats the 1-2 oldest, new spawns in normally).'
            ]
          },
          {
            name: 'Maniacal Laughter',
            type: 'Support',
            target: 'Self + All Enemies in Range',
            energy: '30',
            cooldown: '3 turns',
            range: '2',
            effects: [
              'Gains "Confidence" for **2 turns**.',
              'Inflicts "Terrify" for **2 turns** to all enemies within 2 panels.'
            ]
          },
          {
            name: 'Tail Strangle',
            type: 'Support',
            target: 'One Enemy',
            energy: '30',
            cooldown: '3 turns',
            range: '1',
            effects: [
              'Self gains **+30% DEF and RES** for **1 turn**.',
              'Inflicts "Constraint" on the target for **1 turn**.',
              'Self cannot act or evade until the target no longer has "Constraint".'
            ]
          }
        ],
        corePassive: {
          name: 'Final Form of the Maniacal Ruler',
          effects: [
            'Endures a fatal blow (*once per battle*) *if at least 3 turns have passed from start of battle*.',
            '**+55% EVA** for **1 turn** *upon enduring a fatal blow*.',
            'Transforms into "Frieza (Full Power)" (for the rest of battle) *upon surviving 1 turn after going below 10% HP* (for the first time).',
            'Restores **60% HP** (of new MAX HP stat) *upon transforming* (*once per battle*).',
            'Gains **1% ULT** each time an ally receives an attack.'
          ]
        },
        passives: [
          {
            name: 'Clash on a Crumbling Planet',
            effects: [
              '**+100% ATK and MAG** against obstacles.',
              'Restores **10 EN** and **1 STA** *when any obstacle is destroyed*.',
              'Gains "Technique" for **5 turns** once 5 turns have passed from start of battle (*once only*, does not stack with transformation).'
            ]
          },
          {
            name: 'Hurt for the First Time',
            effects: [
              '**20%** chance to evade attacks guaranteed to land *while below 50% HP*.',
              '**+5% EVA** to "Frieza Force" allies *while below 50% HP*.'
            ]
          },
          {
            name: 'Evil Intentions',
            effects: [
              '**+6% ATK and MAG** for **2 turns** *upon defeating an enemy*.',
              'Maniacal Laughter is made available immediately *upon defeating an enemy*.'
            ]
          },
          {
            name: 'Expectant Betrayal',
            effects: [
              'Gains the ability to damage allies.',
              '**+10% ATK and MAG** for **2 turns** *upon damaging an ally with a special attack* (summons excluded, *once per turn*).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Death Ball',
            type: 'Ranged',
            target: 'One Panel',
            range: '7',
            cost: '100% ULT',
            effects: [
              'Deals **850% MAG** damage to any enemies within 2 panels of the targeted panel.'
            ]
          },
          {
            name: 'Invading Horde',
            type: 'Support',
            target: 'All Panels in Range',
            range: '20',
            cost: '100% ULT',
            effects: [
              'Defeats all existing Frieza Force soldiers on the battlefield (summoned by self).',
              'Summons 4 Frieza Force soldiers around the battlefield at random (within range).'
            ]
          }
        ]
      }
    },
    {
      id: 'full-power',
      name: 'Frieza (Full Power)',
      short: 'Full Power',
      kind: 'transformation',
      tagline: 'For the first time in his life given cause to truly try, Frieza casts off the restraint even he imposed upon himself, swelling with the full and terrible extent of a power the universe was never meant to witness.',
      portrait: 'images/champion-images/transformations/frieza(full-power).jpg',
      theme: 'champion-frieza-full-power',
      colors: {
        accent: '#f0a3c0',
        basic: '#f0a3c0',
        special1: '#be123c',
        special2: '#9d174d',
        special3: '#a21caf',
        special4: '#86198f',
        reserveSpecial: '#e11d48',
        corePassive: '#fbcfe8',
        passive: '#fbcfe8',
        reservePassive: '#fbcfe8',
        ultimatum: '#9f1239',
        reserveUltimatum: '#9f1239'
      },
      statChanges: { maxHp: 3000, atk: 80, mag: 30, def: 70, res: 70, critRate: 10, eva: -25 },
      kit: {
        basic: {
          name: 'Tail Slash',
          transforms: 'Tail Whip',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '3',
          effects: [
            'Deals **180% ATK** damage to the target.',
            '**70%** chance to inflict "Sting" for **2 turns** to the target.'
          ]
        },
        specials: [
          {
            name: 'Full Power Death Beam',
            transforms: 'Death Beam',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '50',
            cooldown: '3 turns',
            range: '15',
            effects: [
              'Deals **630% piercing, precise MAG** damage to the target.',
              'Any other enemies or obstacles in front of the target are damaged for **400% piercing, precise MAG** damage.'
            ]
          },
          {
            name: 'Death Drive',
            transforms: 'Deadly Drive',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '2',
            effects: [
              'Deals **115% ATK** damage to the target 3 times.',
              'Deals **250% MAG** damage to the target.'
            ]
          },
          {
            name: 'Aerial Supremacy',
            transforms: 'Hover Pod',
            type: 'Support',
            target: 'Self',
            energy: '40',
            cooldown: '5 turns',
            range: 'N/A',
            effects: [
              '**+20% DEF and RES** for **3 turns**.',
              'Becomes airborne for **3 turns**.'
            ]
          },
          {
            name: 'No Army Necessary',
            transforms: 'Army of Loyal Subjects',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Restores **15% HP**, **50 EN** and **4 STA**.',
              '"Frieza Force" allies restore **10 EN**.'
            ]
          },
          {
            name: 'Delirious Laughter',
            transforms: 'Maniacal Laughter',
            type: 'Support',
            target: 'Self + All Enemies in Range',
            energy: '30',
            cooldown: '3 turns',
            range: '3',
            effects: [
              'Gains "Confidence" for **2 turns**.',
              'Inflicts "Terrify" for **2 turns** to all enemies within 3 panels.',
              'Status effects from this ability last for 1 extra turn *if self is below 50% HP*.'
            ]
          },
          {
            name: 'Disarming Shank',
            transforms: 'Tail Strangle',
            type: 'Melee',
            target: 'One Enemy',
            energy: '30',
            cooldown: '3 turns',
            range: '2',
            effects: [
              'Deals **300% ATK** damage to the target.',
              'Inflicts "Stun" on the target for **1 turn**.'
            ]
          }
        ],
        corePassive: {
          name: 'Full Power of the Maniacal Ruler',
          transforms: 'Final Form of the Maniacal Ruler',
          effects: [
            '**+8% ATK and MAG** against "Hero" enemies.',
            'Reduces damage received by **8%**.',
            '**+8% ATK and MAG** for **1 turn** *whenever an ally summon is defeated*.',
            'Gains **1% ULT** each time an ally receives an attack.'
          ]
        },
        passives: [
          {
            name: 'Clash on a Dying Planet',
            transforms: 'Clash on a Crumbling Planet',
            effects: [
              '**+200% ATK and MAG** against obstacles.',
              'Restores **3% HP**, **15 EN** and **2 STA** *when any obstacle is destroyed*.',
              'Gains "Technique" for **5 turns** once 5 turns have passed from start of battle (*once only*, does not stack with base form).'
            ]
          },
          {
            name: 'Challenged for the First Time',
            transforms: 'Hurt for the First Time',
            effects: [
              '**+10% ATK and MAG** *while below 30% HP*.',
              '**+25% DEF and RES** *while below 50% HP*.',
              '**+10% EVA** to "Frieza Force" allies *while below 50% HP* (self excluded).'
            ]
          },
          {
            name: 'Genocidal Intentions',
            transforms: 'Evil Intentions',
            effects: [
              '**+30% damage** inflicted against summons.',
              '**+10% ATK and MAG** for **2 turns** *upon defeating an enemy*.',
              'Maniacal Laughter is made available immediately *upon defeating an enemy*.'
            ]
          },
          {
            name: 'Raging Tantrum',
            transforms: 'Expectant Betrayal',
            effects: [
              'Gains the ability to damage allies.',
              '**+6% ATK and MAG** for **2 turns** *upon damaging an ally with a basic attack* (summons excluded, *once per turn*).',
              '**+12% ATK and MAG** for **2 turns** *upon damaging an ally with a special attack* (summons excluded, *once per turn*).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Full Power Death Ball',
            transforms: 'Death Ball',
            type: 'Ranged',
            target: 'One Panel',
            range: '7',
            cost: '100% ULT',
            effects: [
              'Deals **700% precise MAG** damage to any enemies within 2 panels of the targeted panel.'
            ]
          },
          {
            name: 'Sacrificial Lambs',
            transforms: 'Invading Horde',
            type: 'Support',
            target: 'All Panels in Range',
            range: '20',
            cost: '100% ULT',
            effects: [
              'Defeats all existing Frieza Force soldiers on the battlefield (summoned by self).',
              'Summons 4 Frieza Force soldiers around the battlefield at random (within range) with **1% HP** (of their MAX HP).'
            ]
          }
        ]
      }
    }
  ],
  summons: ['hover-pod', 'frieza-force-soldier'],
  items: [],
  synergies: [
    {
      name: 'The Legend He Feared',
      partner: 'goku(super-saiyan)',
      desc: "For all his power, Frieza spent his life haunted by a single ghost story — the Super Saiyan, a warrior of such might that even an emperor might fall — and he exterminated an entire race to be certain it stayed a myth. On Namek, that myth looked him in the eye. In the low-class Saiyan he'd dismissed as vermin, risen gold and terrible over the corpse of the friend he'd just murdered, the tyrant met the one thing he never believed he would face: first an equal, and then his better. It is the great unraveling of his existence — living proof that the genocide he committed to escape a prophecy was the very thing that forged it, and that the universe he ruled without fear held, after all, something worth fearing.",
      abilities: [
        {
          name: 'Combative Clash',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Goku (Super Saiyan)', cost: '30 EN' }, { who: 'Frieza', cost: '30 EN' }],
          type: 'Melee',
          target: 'All Enemies AOE',
          cooldown: '3 turns',
          range: '4',
          effects: [
            'Goku and Frieza clash (becoming adjacent to one another), each dealing **250% ATK** damage to any enemy within 3 panels of where they clash.'
          ]
        },
        {
          name: 'Hatred for the Saiyan Race',
          grant: 'New Passive',
          effects: [
            '**+8% ATK and MAG** against Goku.',
            '**+5% ATK and MAG** against "Saiyan" enemies and allies.'
          ]
        }
      ]
    },
    {
      name: "The Tyrant's Leash",
      partner: 'vegeta',
      desc: "To Frieza, the Saiyan prince was once a favored tool and nothing more — a sharp little knife he kept precisely because it fancied itself dangerous. He murdered Vegeta's father, burned his world to ash, and then raised the orphaned boy as a soldier of the very empire that did it, savoring the exquisite cruelty of a prince who knelt to the killer of his people. That knife has long since slipped from his hand, and the monkey's defiance has grown into real power, which Frieza finds insulting rather than frightening. He knows Vegeta hates him, and he still finds it delicious; he has not forgotten what that proud prince looked like on his knees. Whatever Vegeta has become, to Frieza he will always be property that ran away, and the emperor holds not the faintest doubt that, given the chance, he can put the leash right back on.",
      abilities: [
        {
          name: 'Strangling Torture',
          grant: 'Upgraded Special',
          note: 'Overrides **Tail Strangle** · Only applies to Base Form',
          type: 'Melee',
          target: 'One Enemy',
          energy: '40',
          cooldown: '4 turns',
          range: '1',
          effects: [
            'Self gains **+80% DEF and RES** for **2 turns**.',
            'Inflicts "Constraint" on the target for **2 turns**.',
            'Deals **100% ATK** damage to the target per turn until they no longer have "Constraint".',
            'Self cannot act or evade until the target no longer has "Constraint".'
          ]
        },
        {
          name: 'Snuffing Out Rebellion',
          grant: 'New Passive',
          effects: [
            '**+3% ATK and MAG** for **1 turn** *upon receiving an attack*.',
            'Immune to "Retribution".'
          ]
        }
      ]
    },
    {
      name: 'Will Against Fear',
      partner: 'green-lantern',
      desc: "Frieza has conquered half a galaxy, and the notion that a single creature in a glowing ring would presume to stop him strikes the emperor as almost charming. To him the Green Lantern is a self-appointed lawman policing an empire that answers to no law but Frieza's own — an insolence to be corrected, not a threat to be feared. Yet there is something in the ring-bearer's refusal to yield that the tyrant has rarely met and does not care for: a will that simply will not break, worn by a being who should, by every measure of power, already have knelt. Frieza rules through fear — and here at last is one who refuses to be afraid, which is the one thing, above any weapon, that he cannot abide.",
      abilities: [
        {
          name: 'Crushed in the Palm of a Hand',
          grant: 'New Special',
          note: 'Added on top of 4-special limit. Usable in both base form and transformation.',
          type: 'Support',
          target: 'Self',
          energy: '30',
          cooldown: '4 turns',
          range: '8',
          effects: [
            'Breaks a random item in inventory (if applicable).',
            '*If an item was broken*, **-12% ATK and MAG** to all "Hero" enemies within 8 panels for **2 turns**.',
            '**+5% DEF, RES and EVA** for **1 turn**.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/frieza.jpg', default: true, rarity: 'common' },
    {
      name: 'Third Form',
      img: 'images/champion-images/costumes/frieza(third-form).jpg',
      effectName: 'Spamming Blasts',
      effect: '**+4% MAG and RES**.',
      rarity: 'rare'
    },
    {
      name: 'Second Form',
      img: 'images/champion-images/costumes/frieza(second-form).jpg',
      effectName: 'Piercing Horns',
      effect: '**+4% ATK and DEF**.',
      rarity: 'epic'
    },
    {
      name: 'First Form',
      img: 'images/champion-images/costumes/frieza(first-form).jpg',
      effectName: 'Masked Potential',
      effect: '**+2% SPD**.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Frieza enters the roster.' }
      ]
    }
  ]
};
