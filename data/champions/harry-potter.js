/* Harry Potter — Champion data. Drawn by js/champion-sheet.js into champions/harry-potter.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['harry-potter'] = {
  slug: 'harry-potter',
  name: 'Harry Potter',
  realName: 'Harry James Potter',
  role: 'Striker',
  universe: 'wizarding-world',
  pronoun: 'his',
  release: { version: 'v1.12.0', date: '2028-04-28' },
  portrait: 'images/champion-images/harry-potter.jpg',
  theme: 'champion-harry-potter',
  bio: {
    tagline: 'Marked as an infant by a curse that should have killed him and spared by the power of his mother’s love, Harry Potter grew from an unwanted orphan into the Boy Who Lived — the wizard fated to bring down the darkest sorcerer the world had ever known.',
    paragraphs: [
      'Harry never asked to be a legend, and that is precisely what made him one. Orphaned by Voldemort before he could walk and raised without a scrap of affection by relatives who resented him, he learned at eleven that he was a wizard, that his parents had been murdered, and that the whole magical world already knew his name for surviving a night he couldn’t even remember. The weight of being the Chosen One would have crushed a prouder boy. But what set Harry apart was never raw talent — others were cleverer, others more gifted — it was his courage, his fierce and unwavering loyalty to the people he loved, and above all a capacity for love and self-sacrifice, inherited from the mother who died for him, that his enemy was utterly incapable of understanding. He wanted no glory and no power; he fought only to protect, and he extended, again and again, a hand of compassion and a second chance to those the rest of the world had already written off. He had a rare gift for making others braver than they believed they could be. And in the end, when it came to it, he walked willingly to his own death to spare everyone else — and it was that love, not any spell, that finally unmade the Dark Lord.',
      'For all that his heart was his greatest strength, Harry was no slouch with a wand. Bravest and most capable in the face of dark magic, he mastered the Patronus Charm while still a boy — a shining silver stag he can summon against the deepest despair — and flew a broom with a natural brilliance that made him the youngest Seeker in a century. His strange, scar-born bond with Voldemort left him able to speak the language of serpents, a double-edged gift that was as much burden as weapon. And famously, he won his hardest-fought duels not with cruelty or flash but with a single, simple disarming spell and an unbreakable nerve. Yet the wand was never where his true power lay. It was in the thing Voldemort, for all his terrible might, never once grasped — the quiet, stubborn strength of an ordinary boy’s heart, which proved in the end to be stronger than the darkest magic ever cast.'
    ],
    quote: "We've got one thing that Voldemort doesn't have: something worth fighting for."
  },
  stats: { maxHp: 7600, atk: 120, mag: 400, heal: 0, def: 80, res: 170, acc: 97, crit: 175, critRate: 20, spd: 110, eva: 20, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 7, regen: 1 },
  links: [
    'Wizarding World Universe',
    'Hero',
    'Anchors of Hope',
    'Human',
    'Hogwarts Attendee',
    'Gryffindor',
    'Masters of Magic',
    'Parental Bond',
    'Pure Heart',
    'Figures of Prophecy',
    'Tactical Mind'
  ],
  tags: [
    'Airborne',
    'Counter',
    'Interrupt',
    'Damage Reduction',
    'Revival',
    'Stun',
    'EN Drain',
    'STA Drain',
    'Cooldown Increase',
    'ATK Up',
    'MAG Up',
    'SPD Up',
    'EVA Up',
    'ACC Up',
    'HEAL Up',
    'Healing',
    'Stealth Application',
    'Summon',
    'ULT Generation',
    'Resource Refill',
    'Resource Reveal'
  ],
  leader: {
    name: 'Savior of The Wizarding World',
    effects: [
      '"Gryffindor" or "Masters of Magic" allies gain **+18% MAG and RES** in battle.',
      '"Gryffindor" or "Road to Redemption" allies gain **+10% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#e5484d',
    leader: '#b91c1c',
    basic: '#fca5a5',
    special1: '#c2410c',
    special2: '#e3b341',
    special3: '#3b4f8c',
    special4: '#2b6c8f',
    reserveSpecial: '#e3b341',
    corePassive: '#f5d0d2',
    passive: '#2d8a5f',
    reservePassive: '#2d8a5f',
    ultimatum: '#c8e3f5',
    reserveUltimatum: '#94a3b8',
    synergy: '#fca5a5'
  },
  forms: [
    {
      id: 'base',
      name: 'Harry Potter',
      kind: 'base',
      kit: {
        basic: {
          name: 'Magical Blasts',
          type: 'Ranged',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '6',
          effects: [
            'Deals **230% MAG** damage to the target.'
          ]
        },
        specials: [
          {
            name: 'Stupefy',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '40',
            cooldown: '4 turns',
            range: '7',
            effects: [
              'Deals **350% MAG** damage to the target.',
              'Inflicts "Stun" for **1 turn** to the target.'
            ]
          },
          {
            name: 'Expelliarmus',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '50',
            cooldown: '5 turns',
            range: '7',
            effects: [
              'Deals **450% MAG** damage to the target.',
              'The target loses all EN and STA.',
              'The target has all cooldowns increased by **1 turn**.'
            ]
          },
          {
            name: 'Impedimenta',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '40',
            cooldown: '3 turns',
            range: '7',
            effects: [
              'Deals **380% MAG** damage to the target.',
              'Inflicts "Impediment Jinx" to the target for **2 turns**.'
            ]
          },
          {
            name: 'Protego',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Applies "Shield Charm" to self for **2 turns**.',
              'For **2 turns**, self counters incoming attacks with **220% MAG** (up to 3 times).'
            ]
          },
          {
            name: 'Lumos',
            type: 'Support',
            target: 'All Enemies in Range',
            energy: '30',
            cooldown: '2 turns',
            range: '5',
            effects: [
              'Reveals the resources of all enemies in range for **2 turns**.',
              'Self gains "Light" for **2 turns**.'
            ]
          },
          {
            name: 'Flying Broomstick',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '5 turns',
            range: 'N/A',
            effects: [
              'Becomes airborne for **3 turns**.'
            ]
          }
        ],
        corePassive: {
          name: 'The Boy Who Lived',
          effects: [
            '**+20% MAG** against Voldemort.',
            'Resurrects self with **80% HP** after 3 complete turns pass since death (*once per battle*).',
            '**+8% MAG** to "Masters of Magic" allies.',
            'Gains **3% ULT** each time an ability lands (self only).'
          ]
        },
        passives: [
          {
            name: 'Love and Protection',
            effects: [
              'Protego can also be used on allies within 5 panels but only applies the effect (not granting any countering potential whatsoever).',
              '**+10% EVA** against ranged attacks.',
              '**+2% SPD** *when within 5 panels of Dracaena*, Ron, Hermione, Dumbledore or Hagrid.'
            ]
          },
          {
            name: 'Non-Lethal Methods',
            effects: [
              'Restores **3% HP** *when landing an ability on an enemy*.',
              'All allies within 10 panels gain "Confidence" for **1 turn** upon self inflicting "Impediment Jinx" or "Stun".'
            ]
          },
          {
            name: 'Quidditch Master',
            effects: [
              '**+12% EVA** *while airborne*.',
              'Using abilities *while airborne restores 10 EN and 1 STA* (*once per ability*).'
            ]
          },
          {
            name: 'House of Gryffindor',
            effects: [
              '"Figures of Prophecy" allies can receive buffs granted to "Gryffindor" allies (including Leader Abilities, persists even when defeated).',
              '**+2% SPD** to "Figures of Prophecy" allies.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Expecto Patronum',
            type: 'Support',
            target: 'One Panel',
            range: '2',
            cost: '100% ULT',
            effects: [
              'Summons "Patronus (Potter)" for **3 turns** on the targeted panel.'
            ]
          },
          {
            name: 'Invisibility Cloak',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'Gains persistent "Invisible" for **2 turns**.',
              'Gains 3 stacks of "Pinpoint" for **2 turns**.'
            ]
          }
        ]
      }
    }
  ],
  summons: ['patronus(potter)'],
  items: [],
  synergies: [
    {
      name: 'The Boy She Couldn’t Hate',
      partner: 'dracaena-malfoy',
      desc: "For years Harry wrote Dracaena Malfoy off as exactly what she presented — spoiled, cruel, his sharpest rival at every turn. It was only once he started truly watching her, convinced she was hiding something, that he began to see what lay underneath: not a villain, but a girl breaking under a weight no one should have to carry, performing a cruelty that fit her worse the longer the war dragged on. The more he understood the less he could hate her, and telling her she was better than everything she'd been raised to be — again and again, until she believed it herself — may be the most important thing he ever did; it was what gave her the nerve, in the end, to turn her wand on the Dark Lord and help him win. They came out the other side of the war having chosen each other, and walked out of Hogwarts to build the ordinary life neither of them had ever been allowed. When the dark tore that life apart and scattered them across the multiverse, finding her again became the promise Harry means to keep above every other.",
      abilities: [
        {
          name: 'Fate-Defying Expelliarmus',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in (unless one is defeated); each spends their own resources on activation.',
          costs: [{ who: 'Harry Potter', cost: '50 EN' }, { who: 'Dracaena Malfoy', cost: '50 EN' }],
          type: 'Ranged',
          target: 'One Enemy',
          cooldown: '8 turns',
          range: '7',
          effects: [
            'Harry and Dracaena become adjacent to one another (side by side, assuming both are alive).',
            'Harry and Dracaena each deal **550% MAG** damage to the target.',
            'The target loses all EN and STA.',
            'The target has all cooldowns increased by **1 turn**.',
            'Can be used even *if the other is defeated* (still applying their damage using their baseline stat with no buffs/debuffs).'
          ]
        },
        {
          name: 'The Warmth Beneath The Mask',
          grant: 'New Passive',
          effects: [
            '**+10% MAG** and **+5% EVA** *while within 3 panels of Dracaena Malfoy*.',
            'Gains "Anger" for **3 turns** *when Dracaena Malfoy is defeated*.',
            '**+30% DEF, RES and EVA** for **1 turn** *when Dracaena Malfoy is defeated*.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [
    { partner: 'ron-weasley', name: 'Brothers by Choice' },
    { partner: 'hermione-granger', name: 'Steadfast' },
    { partner: 'lord-voldemort', name: 'Neither Can Live' },
    { partner: 'dumbledore', name: 'The Man Who Prepared Him' },
    { partner: 'hagrid', name: 'The One Who Opened the Door' },
    { partner: 'batman', name: "Grief's Two Roads" },
    { partner: 'link', name: 'Heroes of Prophecy' },
    { partner: 'spider-man', name: 'Young Shoulders' }
  ],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/harry-potter.jpg', default: true, rarity: 'common' },
    {
      name: 'Quidditch',
      img: 'images/champion-images/costumes/harry-potter(quidditch).jpg',
      effectName: 'Potter Rules',
      effect: '**+3% EVA**.',
      rarity: 'rare'
    },
    {
      name: 'Formal',
      img: 'images/champion-images/costumes/harry-potter(formal).jpg',
      effectName: 'Memories of The Yule Ball',
      effect: '**+4% MAG**.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.12.0',
      date: '2028-04-28',
      changes: [
        { type: 'release', text: 'Harry Potter enters the roster.' }
      ]
    }
  ]
};
