/* Dracaena Malfoy — Champion data. Drawn by js/champion-sheet.js into champions/dracaena-malfoy.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['dracaena-malfoy'] = {
  slug: 'dracaena-malfoy',
  name: 'Dracaena Malfoy',
  realName: 'Dracaena Lucius Malfoy',
  role: 'Breaker',
  universe: 'wizarding-world',
  pronoun: 'her',
  release: { version: 'v1.12.0', date: '2028-04-28' },
  portrait: 'images/champion-images/dracaena-malfoy.jpg',
  theme: 'champion-dracaena-malfoy',
  bio: {
    tagline: 'Once the heir to a house built on blood and prejudice, Dracaena Malfoy turned her wand on the Dark Lord when it counted most, and walked out of the war free, beside the boy she was raised to hate.',
    paragraphs: [
      'The war took nearly everything from Dracaena Malfoy, and she has not forgiven herself for any of it. She mourns Ada Khumalo, the friend who died through a door she opened. She mourns her father, cruel to the whole world and gentle only to her, who died stepping into the curse meant to finish her. She carries Dumbledore, and every bystander her failed attempts on his life left wounded. Cleared at trial on the word of the people she saved, she left Hogwarts with Harry Potter to build something new, her mother alive somewhere in hiding and the Malfoy name hers now to remake. She is still proud, still quick with a cutting word, still a daughter of Slytherin to the bone; but the contempt she once performed for her family is gone, and what remains of the armor is only habit. Harry tells her that her worst moments don’t define her. She cannot quite believe him, but for him she tries, and she has given herself a cause to try for: Ada’s fight to free the house-elves, which she swore at her friend’s grave to carry forward.',
      'She fights the way she always has, through precision rather than force: a gifted duelist whose deep command of spellcraft was drilled into her long before Hogwarts, and who holds off far stronger opponents through cleverness, composure and a refusal to give ground. Her Patronus, conjured for the first time in the war’s final hour, takes the shape of a peacock, the old sigil of her house made luminous. The Elder Wand, the most powerful wand ever made, chose her alongside Harry for the strength of who she is rather than the blood she was born to, and would not strike either of them down; she has never needed to hold it. Everything she was built to be, she has already chosen against. She means to spend the rest of her life proving the choice was worth it.'
    ],
    quote: 'My father will hear about this!'
  },
  stats: { maxHp: 5200, atk: 110, mag: 370, heal: 0, def: 40, res: 180, acc: 95, crit: 150, critRate: 50, spd: 112, eva: 35, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 7, regen: 1 },
  links: [
    'Wizarding World Universe',
    'Hero',
    'Human',
    'Hogwarts Attendee',
    'Slytherin',
    'Prideful Personalities',
    'Masters of Magic',
    'Road to Redemption',
    'Parental Bond',
    'Elite Class',
    'Tactical Mind'
  ],
  tags: [
    'Infliction Resist',
    'Endurance',
    'RES Down',
    'Stun',
    'Mind Control',
    'Damage Over Time',
    'Vulnerability',
    'ATK Up',
    'MAG Up',
    'EVA Up',
    'SPD Up',
    'HEAL Up',
    'Healing',
    'Affliction Boost',
    'Summon',
    'ULT Generation',
    'Resource Refill',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'Heir to a Royal Blood',
    effects: [
      '"Slytherin", "Elite Class" or "Parental Bond" allies gain **+15% MAG and RES** in battle.',
      '"Slytherin" allies gain **+12% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#10b981',
    leader: '#047857',
    basic: '#6ee7b7',
    special1: '#059669',
    special2: '#064e3b',
    special3: '#0e7490',
    special4: '#166534',
    reserveSpecial: '#10b981',
    corePassive: '#a7f3d0',
    passive: '#cbd5e1',
    reservePassive: '#94a3b8',
    ultimatum: '#a5f3fc',
    reserveUltimatum: '#22d3ee',
    synergy: '#6ee7b7'
  },
  forms: [
    {
      id: 'base',
      name: 'Dracaena Malfoy',
      kind: 'base',
      kit: {
        basic: {
          name: 'Mocking Scoff',
          type: 'Support',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '4',
          effects: [
            'Inflicts "Sting" for **1 turn** to the target.',
            '**20%** chance to inflict "Sharp Sting" for **2 turns** to the target.'
          ]
        },
        specials: [
          {
            name: 'Petrificus Totalus',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '60',
            cooldown: '6 turns',
            range: '6',
            effects: [
              'Inflicts "Constraint" for **3 turns** to the target.'
            ]
          },
          {
            name: 'Hesitant Crucio',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '50',
            cooldown: '6 turns',
            range: '6',
            effects: [
              'Inflicts "Cruciatus Curse" for **1 turn** to the target.',
              '"Cruciatus Curse" lasts 3 extra turns *if the target is a "Villain" enemy*.'
            ]
          },
          {
            name: 'Imperio',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '70',
            cooldown: '8 turns',
            range: '6',
            effects: [
              'Inflicts "Imperius Curse" for **2 turns** to the target.'
            ]
          },
          {
            name: 'Serpensortia',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '20',
            cooldown: '2 turns',
            range: '4',
            effects: [
              'Deals **200% MAG** damage to the target.',
              'Inflicts "Poison" for **2 turns** to the target.'
            ]
          },
          {
            name: 'Occlumency',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Becomes immune to "Brainwash", "Duel", "Coercion" and "Retribution" for **2 turns**.',
              'Ignores enemies with "Taunt" for **1 turn**.',
              '**+10% EVA** for **2 turns**.'
            ]
          },
          {
            name: 'Mean Remarks',
            type: 'Support',
            target: 'One Enemy or Ally',
            energy: '40',
            cooldown: '3 turns',
            range: '5',
            effects: [
              '*If the target is an enemy*, inflicts "Vulnerable" to the target for **2 turns**.',
              '*If the target is an ally*, the ally gains "Anger" for **2 turns**.',
              '*If the target is Harry Potter*, the ally restores **7% HP** and **20 EN**.'
            ]
          }
        ],
        corePassive: {
          name: 'Defiant to a Deadly Bloodline',
          effects: [
            '**+12% EVA** against "Masters of Magic" or "Villain" enemies.',
            '**+5% MAG** to "Hogwarts Attendee" or "Road to Redemption" allies.',
            'Gains **3% ULT** each time an ability lands (self only).'
          ]
        },
        passives: [
          {
            name: 'Death Eater with a Conscience',
            effects: [
              '**-50% MAG** against "Hero" enemies.',
              '**+20% MAG** against "Villain" enemies.',
              'Inflictions against "Villain" enemies last for 1 extra turn.'
            ]
          },
          {
            name: 'Familiar Injury',
            effects: [
              'Endures a fatal blow (*twice per battle*).',
              '**+20% HEAL and SPD** to all Healer allies for **1 turn** *upon enduring a fatal blow*.'
            ]
          },
          {
            name: 'Bully Behavior',
            effects: [
              'Mean Remarks cooldown is reduced by **1 turn**.',
              'Status effects from Mean Remarks last for 1 extra turn.'
            ]
          },
          {
            name: 'House of Slytherin',
            effects: [
              '"Prideful Personalities" allies can receive buffs granted to "Slytherin" allies (including Leader Abilities, persists even when defeated).',
              '**+2% SPD** to "Prideful Personalities" allies.'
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
              'Summons "Patronus (Malfoy)" for **3 turns** on the targeted panel.'
            ]
          },
          {
            name: 'Empowerment of the Elder Wand',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'For **2 turns**, all dealt inflictions last for 1 extra turn.',
              '**+20% ATK and MAG** to self and Harry Potter for **2 turns**.'
            ]
          }
        ]
      }
    }
  ],
  summons: ['patronus(malfoy)'],
  items: [],
  synergies: [
    {
      name: 'The Boy She Couldn’t Hate',
      partner: 'harry-potter',
      desc: "From the moment she was old enough to be told whom to despise, Harry Potter sat at the very top of the list — and try as she might, year after year, she could never quite manage it. He was everything her family raised her to loathe, and the only person who ever bothered to look past the sneer she wore like armor and see the frightened girl holding it in place. A single dance cracked that armor; a borrowed curse nearly killed her and shattered it for good; and underneath it all his stubborn belief that she could be more than her name was what finally gave her the courage to raise her wand against the Dark Lord himself. When the war was won — her father dead in her defense, the unbeatable wand having quietly chosen them both — the boy she was supposed to hate had become the one person she couldn't imagine a life without, and for one bright season they built one together. Then the dark reached out of nowhere and tore them into separate corners of a fracturing multiverse; she has been fighting her way back to him ever since.",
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
          name: 'The Four-Eyed Light Amidst the Dark',
          grant: 'New Passive',
          effects: [
            '**+10% MAG** and **+5% EVA** *while within 3 panels of Harry Potter*.',
            'Gains "Anger" for **3 turns** *when Harry Potter is defeated*.',
            '**+30% DEF, RES and EVA** for **1 turn** *when Harry Potter is defeated*.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [
    { partner: 'lord-voldemort', name: 'The Shadow She Defied' },
    { partner: 'ron-weasley', name: 'It’s Alright, Mate' },
    { partner: 'hermione-granger', name: 'A Guarded Truce' },
    { partner: 'dumbledore', name: "The Mercy She Couldn't Take" },
    { partner: 'vegeta(super-saiyan-blue-evolution)', name: 'Pride Reforged' },
    { partner: 'the-winter-soldier', name: "The Harm They Didn't Choose" },
    { partner: 'catwoman', name: 'Women of the Grey' }
  ],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/dracaena-malfoy.jpg', default: true, rarity: 'common' },
    {
      name: 'Gryffindor Scarf',
      img: 'images/champion-images/costumes/dracaena-malfoy(gryffindor-scarf).jpg',
      effectName: 'Secret Crush',
      effect: '**+3% MAG** to Harry Potter.',
      rarity: 'uncommon'
    },
    {
      name: 'Quidditch',
      img: 'images/champion-images/costumes/dracaena-malfoy(quidditch).jpg',
      effectName: 'Potter Sucks',
      effect: '**+2% SPD**.',
      rarity: 'rare'
    },
    {
      name: 'Broken',
      img: 'images/champion-images/costumes/dracaena-malfoy(broken).jpg',
      effectName: 'Mournful Heart',
      effect: '**+12% MAG**, **-10% DEF, RES and EVA**.',
      rarity: 'epic'
    },
    {
      name: 'Formal',
      img: 'images/champion-images/costumes/dracaena-malfoy(formal).jpg',
      effectName: 'Shocking Invitation',
      effect: '**+5% MAX HP**.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.12.0',
      date: '2028-04-28',
      changes: [
        { type: 'release', text: 'Dracaena Malfoy enters the roster.' }
      ]
    }
  ]
};
