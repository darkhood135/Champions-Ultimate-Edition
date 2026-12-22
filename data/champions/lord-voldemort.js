/* Lord Voldemort — Champion data. Drawn by js/champion-sheet.js into champions/lord-voldemort.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['lord-voldemort'] = {
  slug: 'lord-voldemort',
  name: 'Lord Voldemort',
  realName: 'Tom Marvolo Riddle',
  role: 'Berserker',
  universe: 'wizarding-world',
  pronoun: 'his',
  release: { version: 'v1.12.0', date: '2028-04-28' },
  portrait: 'images/champion-images/lord-voldemort.jpg',
  theme: 'champion-lord-voldemort',
  bio: {
    tagline: 'Born Tom Marvolo Riddle, the loveless orphan who would stop at nothing to escape death rose to become Lord Voldemort — the Dark Lord, the most dangerous wizard of any age, whose very name a generation was too afraid to speak.',
    paragraphs: [
      'Everything Lord Voldemort became grew out of a single terror: that he might one day die like anyone else. Conceived under a love potion and born in a Muggle orphanage to a mother who would not live even for his sake, he grew into a boy who already took what he wanted, hoarding small trophies stolen from the children he frightened, certain from the start that he was more than the people around him. Hogwarts gave him a world worthy of that certainty. He charmed his teachers, gathered followers rather than friends, opened the Chamber of Secrets as Slytherin’s heir, and murdered the Muggle father who had abandoned him, casting off the name they shared and rearranging the letters of himself into the title he would make the world fear. Then he did what no wizard had ever dared: he tore his soul apart and hid the pieces, so that while even one remained, he could not die. It was the purest expression of who he was — a genius whose arrogance outran even his brilliance, so sure of his own cunning that he never imagined anyone could find what he had hidden, and so sure of his own right that he believed the Elder Wand itself belonged to him by birthright. He feared death, despised the Muggle blood in his own veins, and held love in contempt as the weakness of lesser minds. On one night in Godric’s Hollow, a mother’s love for her son turned his own curse back on him and left him less than a ghost for thirteen years. He never forgave the world for it, and he never once understood what had beaten him.',
      'When he rose again from a cauldron in a graveyard, it was as something far more terrible than any legend had dared describe. The reborn Dark Lord moves with a speed and strength no wizard should possess, and his power is less a skill than a force of nature. Fire, stone, and the very air reshape themselves to his will, and the dark that pours off him presses down into the souls of those around him until the bravest cannot stand, cannot lift a wand, can barely breathe. The anchored pieces of his soul wrap him in a black radiance that turns aside blade, bullet, and lesser curse alike, and he can dissolve into living smoke and reform wherever he wishes, so that ordinary force finds nothing to strike. He flies unaided, speaks the tongue of serpents, and tears through minds as easily as he plants lies inside them. He wields the Killing Curse, the one spell no shield can stop, as carelessly as a man brushing dust from his sleeve, with the great serpent Nagini, the last anchor of his soul, forever coiled at his side. Yet for every power he tore out of the world, Voldemort never troubled to learn the oldest magic of all. He dismissed love as weakness to the very end, and love was the one thing he could never touch, never break, and never survive.'
    ],
    quote: 'There is no good and evil, there is only power, and those too weak to seek it.'
  },
  stats: { maxHp: 5000, atk: 190, mag: 260, heal: 0, def: 100, res: 130, acc: 95, crit: 150, critRate: 20, spd: 110, eva: 20, size: '1x1' },
  vitals: { maxEn: 150, maxSta: 4, regen: 5 },
  links: [
    'Wizarding World Universe',
    'Villain',
    'Anchors of Ruin',
    'Human',
    'Hogwarts Attendee',
    'Slytherin',
    'Masters of Magic',
    'Prideful Personalities',
    'Vast Darkness',
    'Figures of Prophecy'
  ],
  tags: [
    'Self-Reposition',
    'Damage Reduction',
    'Death Prevention',
    'Revival',
    'DEF Down',
    'RES Down',
    'SPD Down',
    'Stun',
    'Damage Over Time',
    'EN Drain',
    'STA Drain',
    'ATK Up',
    'MAG Up',
    'SPD Up',
    'EVA Up',
    'Area of Effect',
    'Guaranteed Hit',
    'Instant Defeat',
    'HP Cost',
    'Summon',
    'ULT Generation',
    'Resource Refill',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'He-Who-Must-Not-Be-Named',
    effects: [
      '"Vast Darkness" or "Anchors of Ruin" allies gain **+18% MAG and RES** in battle.'
    ]
  },
  colors: {
    accent: '#22c55e',
    leader: '#14532d',
    basic: '#86efac',
    special1: '#6b1a1d',
    special2: '#c2410c',
    special3: '#b91c1c',
    special4: '#15803d',
    reserveSpecial: '#22c55e',
    corePassive: '#fecaca',
    passive: '#d6d3c7',
    reservePassive: '#a8a497',
    ultimatum: '#22c55e',
    reserveUltimatum: '#dc2626',
    synergy: '#86efac'
  },
  forms: [
    {
      id: 'base',
      name: 'Lord Voldemort',
      kind: 'base',
      kit: {
        basic: {
          name: 'Serpent’s Lash',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '3',
          effects: [
            'Deals **150% ATK** damage to the target.',
            'Deals an additional **150% ATK** damage to the target *if at least one enemy or ally has "Horcrux"*.',
            '**30%** chance for this attack to use the MAG stat instead of ATK *if at least one enemy or ally has "Horcrux"*.'
          ]
        },
        specials: [
          {
            name: 'Horcrux Imbuement',
            type: 'Support',
            target: 'One Enemy',
            energy: '70',
            cooldown: '7 turns',
            range: '2',
            effects: [
              'Inflicts "Horcrux" and "Dark Seal" to the target for **3 turns**.',
              'Self loses **50% HP** (of MAX HP, cannot kill self).'
            ]
          },
          {
            name: 'Fiendfyre',
            type: 'Ranged',
            target: 'All Units and Obstacles in Range',
            energy: '50',
            cooldown: '3 turns',
            range: '4',
            effects: [
              'Deals **350% MAG** damage to all enemies, allies and obstacles within 4 panels of self (self excluded).',
              'Deals an additional **250% MAG** damage to all units and obstacles hit *if at least one enemy or ally has "Horcrux"*.',
              '**70%** chance to inflict "Burn" for **2 turns** to all units hit *if at least one enemy or ally has "Horcrux"*.'
            ]
          },
          {
            name: 'Thirst for Power',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'ATK and MAG stats are increased by 70 for **3 turns**.',
              'Loses **35% HP** (of MAX HP, cannot kill self).'
            ]
          },
          {
            name: 'Crucio',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '50',
            cooldown: '2 turns',
            range: '7',
            effects: [
              'Deals **250% MAG** damage to the target.',
              'Deals an additional **250% MAG** damage to the target *if at least one enemy or ally has "Horcrux"*.',
              'Inflicts "Cruciatus Curse" for **1 turn** to the target *if at least one enemy or ally has "Horcrux"*.'
            ]
          },
          {
            name: 'Legilimency',
            type: 'Support',
            target: 'One Enemy',
            energy: '10',
            cooldown: '3 turns',
            range: '3',
            effects: [
              'Steals up to **50 EN** and **3 STA** from the target (limited to what the target currently has).',
              'Self loses **1% HP** (of MAX HP, cannot kill self) per **5 EN** stolen and per **1 STA** stolen.'
            ]
          },
          {
            name: 'Dissolve',
            type: 'Support',
            target: 'One Panel',
            energy: '10',
            cooldown: '2 turns',
            range: '12',
            effects: [
              'Relocates to the targeted panel.',
              '**+10% EVA** for **1 turn**.'
            ]
          }
        ],
        corePassive: {
          name: 'The Dark Lord',
          effects: [
            '**+20% MAG** against Harry Potter.',
            '**+10% MAG** *while at least one enemy or ally has "Horcrux"*.',
            'Summons Nagini on an adjacent panel the first time self uses Wait (*once per battle*).',
            'Receives **30% less healing**.',
            'Passive ULT gain is reduced to 3% per turn.',
            'Gains **2% ULT** each time one of own abilities lands (*once per ability use*).'
          ]
        },
        passives: [
          {
            name: 'To Live Forever',
            effects: [
              'At the start of each turn, reduces the cooldown of Horcrux Imbuement by **1 turn** *if no enemies have "Horcrux"*.',
              '**+15% REGEN** and **+15% EVA** *while no enemies have "Horcrux"*.'
            ]
          },
          {
            name: 'Silver Shield Conjuration',
            effects: [
              '*While blocking*, each received attack has a **50%** chance to have all of its damage negated.',
              'Each attack negated this way reduces the cooldowns of Horcrux Imbuement and Fiendfyre by **1 turn** (up to *2 times per turn*).'
            ]
          },
          {
            name: 'Fall of Hogwarts',
            effects: [
              'Gains **2% ULT** each time one of own abilities lands on an enemy (*once per enemy per turn*, in addition to The Dark Lord).',
              'The "Dark Influence" domain from Enveloped in Darkness extends 2 additional panels in each direction (9x9).',
              'Avada Kedavra no longer defeats the target and instead deals **900% MAG** damage to it (a target with "Horcrux" cannot be reduced below **1 HP** by it and loses the status instead).'
            ]
          },
          {
            name: 'Defeated Again',
            effects: [
              '**+5% ATK and MAG** *while below 30% HP*.',
              '*Upon defeat*, all "Villain" allies gain **+12% ATK and MAG** for **2 turns**.',
              'Resurrects with **20% HP** after 5 turns (*once per battle*).',
              '*Upon being resurrected*, all abilities are immediately made available (excluding ULTIMATUM).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Avada Kedavra',
            type: 'Ranged',
            target: 'One Enemy',
            range: '7',
            cost: '100% ULT',
            effects: [
              'Defeats the target.',
              '*If the target has "Horcrux"*, the target survives at **1 HP** and the status effect is removed.',
              'Ignores endurance.',
              'Guaranteed to land.'
            ]
          },
          {
            name: 'Enveloped in Darkness',
            type: 'Support',
            target: 'All Enemies in Domain',
            range: 'Self (5x5 Domain)',
            cost: '100% ULT',
            effects: [
              '*If at least one enemy or ally has "Horcrux"*, creates a 5x5 "Dark Influence" domain centered on self for **2 turns** (the domain moves with self).',
              '**-15% SPD, DEF and RES** to all enemies within the domain.',
              'All enemies within the domain lose **50 EN** and **5 STA** per turn.',
              'The domain ends early as soon as no enemy or ally has "Horcrux".',
              '*If no enemy or ally has "Horcrux" when this ability is used*, a random enemy Champion is inflicted with "Horcrux" for **3 turns** instead (no domain is created).'
            ]
          }
        ]
      }
    }
  ],
  summons: ['nagini'],
  items: [],
  synergies: [
    {
      name: 'Neither Can Live',
      partner: 'harry-potter',
      desc: 'Of all the infants in Britain, Voldemort chose this one. Acting on half a prophecy, he marked the Potter boy as his equal with his own hand, and the curse meant to end that child rebounded off a mother’s love and left the Dark Lord less than a ghost. Every humiliation since traces back to that night. A boy who should have been nothing slipped through his fingers in a hidden chamber, in a graveyard and in the Ministry’s own atrium. Their wands refused to fight each other, and the bond between their minds, which Voldemort turned into a weapon, turned against him every time. The resemblance galls him most: two orphans, two Parselmouths, two boys who found their first true home at Hogwarts. It means the only thing that ever divided them is the one thing he has always dismissed as weakness. To the very end he believed Harry Potter lived on luck and a dead woman’s borrowed protection. He died believing it, his own curse hurled back at him by a wand he was certain was his by right. That wand had quietly chosen the boy instead, and the traitor girl at his side.',
      abilities: [
        {
          name: 'A Pathetic Death',
          grant: 'Upgraded ULTIMATUM',
          note: 'Overrides **Avada Kedavra**',
          type: 'Ranged',
          target: 'One Enemy',
          range: '7',
          cost: '100% ULT',
          effects: [
            'Inflicts "Deathbound" for **4 turns** to the target.',
            'Defeats the target.',
            '*If the target has "Horcrux"*, the target survives at **1 HP** and the status effect is removed.',
            'Ignores endurance.',
            'Guaranteed to land.'
          ]
        },
        {
          name: 'Hidden Horcrux',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'One Ally',
          energy: '60',
          cooldown: '10 turns',
          range: '2',
          effects: [
            'Inflicts "Horcrux" to the targeted ally for **3 turns**.',
            'Self loses **40% HP** (of MAX HP, cannot kill self).'
          ]
        }
      ]
    },
    {
      name: 'The Prophecy They Made',
      partner: 'frieza',
      desc: 'Voldemort has met few beings he could not look down on, and the galactic emperor is one of the rare ones he must look at as an equal. Frieza rules by terror on a scale the Dark Lord has only dreamed of, and beneath it all he wants exactly what Voldemort wants: never to die. Voldemort finds the emperor’s hunt for immortality faintly contemptible, a conqueror reduced to begging a dragon for the eternity Voldemort tore out of his own soul with his own hands. Frieza, for his part, sees the wizard as a talented warlord of one small, backward world, frightening in his way and nothing more. Neither notices how plainly the other mirrors him. Each heard a prophecy of his downfall, and each, in terror of it, struck first: one at an infant in a cradle, the other at an entire race. In striking, each forged the very enemy he feared. They are two masters of fear who never learned the lesson their own lives keep teaching, and each would sooner die than see himself in the other.',
      abilities: [
        {
          name: 'Lust for Power',
          grant: 'Upgraded Special',
          note: 'Overrides **Thirst for Power**',
          type: 'Support',
          target: 'Self',
          energy: '30',
          cooldown: '3 turns',
          range: 'N/A',
          effects: [
            'ATK and MAG stats are increased by 90 for **3 turns**.',
            'Loses **35% HP** (of MAX HP, cannot kill self).'
          ]
        },
        {
          name: 'Conqueror Seeking Immortality',
          grant: 'New Passive',
          effects: [
            '**+4% MAG** per enemy or ally on the battlefield with "Horcrux".',
            '**+5% ATK and MAG** to "Anchors of Ruin" allies.'
          ]
        }
      ]
    },
    {
      name: 'The Shadow She Defied',
      partner: 'dracaena-malfoy',
      desc: "To the Dark Lord, the Malfoy girl was never more than a convenient instrument — a tool to punish her father's failures, cheap and expendable, kept obedient by the simple leverage of everyone she loved. He never thought of her as a person, let alone a threat; her terror amused him, and her compliance he took entirely for granted. That a frightened child he'd long since broken might find the will to raise her wand against him was, to Voldemort, not even a possibility worth guarding against — which is precisely how it helped to undo him. He never grasped, to the very end, that the ones he deemed too small to matter were exactly the ones who would bring him down.",
      abilities: [
        {
          name: 'Merciless Crucio',
          grant: 'Upgraded Special',
          note: 'Overrides **Crucio**',
          type: 'Ranged',
          target: 'One Enemy',
          energy: '50',
          cooldown: '2 turns',
          range: '7',
          effects: [
            'Deals **250% MAG** damage to the target.',
            'Deals an additional **250% MAG** damage to the target *if at least one enemy or ally has "Horcrux"*.',
            'Inflicts "Cruciatus Curse" to the target for **1 turn**, or for **2 turns** *if at least one enemy or ally has "Horcrux"*.'
          ]
        },
        {
          name: 'Hatred for Love',
          grant: 'New Passive',
          effects: [
            '**+5% MAG** against "Hero" enemies.',
            '**+10% ATK and MAG** to "Slytherin" allies (self excluded).'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [
    { partner: 'ganondorf', name: 'Villains of Prophecy' },
    { partner: 'dumbledore', name: 'The One He Feared' },
    { partner: 'albert-wesker', name: 'Superior Blood' }
  ],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/lord-voldemort.jpg', default: true, rarity: 'common' },
    {
      name: 'Classic',
      img: 'images/champion-images/costumes/lord-voldemort(classic).jpg',
      effectName: 'Serpent Gaze',
      effect: '**+2% SPD**.',
      rarity: 'uncommon'
    },
    {
      name: 'Cinematic',
      img: 'images/champion-images/costumes/lord-voldemort(cinematic).jpg',
      effectName: 'From This Day Forth',
      effect: '**+5% MAX HP**.',
      rarity: 'legendary'
    },
    {
      name: 'Tom Riddle',
      img: 'images/champion-images/costumes/lord-voldemort(tom-riddle).jpg',
      effectName: 'Shocking Anagram',
      effect: '**+2% ATK and MAG**.',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.12.0',
      date: '2028-04-28',
      changes: [
        { type: 'release', text: 'Lord Voldemort enters the roster.' }
      ]
    }
  ]
};
