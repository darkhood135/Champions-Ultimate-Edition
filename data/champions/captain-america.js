/* Captain America — Champion data. Drawn by js/champion-sheet.js into champions/captain-america.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['captain-america'] = {
  slug: 'captain-america',
  name: 'Captain America',
  realName: 'Steve Rogers',
  role: 'Defender',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/captain-america.jpg',
  theme: 'champion-captain-america',
  bio: {
    tagline: 'A frail young man from the depths of the Great Depression transformed into a living legend by the Super-Soldier serum, Steve Rogers fights as Captain America — the Sentinel of Liberty and the unyielding conscience of a nation.',
    paragraphs: [
      "Long before the serum made him strong, Steve Rogers was already the man worth saving. A sickly kid from the wrong side of Depression-era New York, turned away again and again from the army he was desperate to serve, he was chosen for Project Rebirth not for a body he didn't have but for the thing that couldn't be manufactured — a stubborn, bone-deep refusal to let the strong prey on the weak. That is the truth of Captain America: the serum didn't create a hero, it simply gave a good man the frame to match his heart. Frozen in the closing days of one war and thawed into a world that had moved on without him, he carries the weight of a man out of time and answers it with unshakable conviction, holding the country he loves not to what it is but to the promise of what it swore to be. Where others waver, he stands — the moral north the entire hero community sets its compass by — and when he's beaten down, cornered, and told to stay down, he rises with the same four words: I can do this all day.",
      "That will is carried by a body pushed to the absolute peak of human potential — strength, speed, stamina, agility, and endurance at the very ceiling of what a person can achieve — married to a lifetime of combat mastery and a tactical mind that reads a battlefield like a page. In his hands rests a concave disc of vibranium and steel, nearly indestructible and perfectly balanced, an instrument of both defense and offense that he wields as a natural extension of his will, hurling it to strike down foes and catch it clean on its return. Yet the shield was never the source of his strength, nor the serum. It's the ordinary courage of the kid from Brooklyn who never learned how to quit — the conviction that a single person standing firm for what's right can hold a line no army can break."
    ],
    quote: "I'll never stop believing that life is something most sacred, something to be sacrificed only for the greatest of causes...liberty!"
  },
  stats: { maxHp: 14200, atk: 340, mag: 100, heal: 0, def: 140, res: 140, acc: 99, crit: 150, critRate: 20, spd: 106, eva: 9, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 8, regen: 2 },
  links: [
    'Marvel',
    'Hero',
    'Anchors of Hope',
    'Human',
    'Super Soldier',
    'Avengers',
    'New Avengers',
    'Heroes of New York',
    'Pure Heart',
    'Tactical Mind',
    'Street Level',
    'Worthy',
    'Lab Experiment'
  ],
  tags: [
    'Self-Reposition',
    'Enemy Reposition',
    'Elevation Bypass',
    'Obstacle Bypass',
    'Anti-Air',
    'Taunt',
    'Counter',
    'Cleanse',
    'Damage Reduction',
    'Endurance',
    'Death Prevention',
    'ACC Down',
    'Forced Target',
    'ATK Up',
    'DEF Up',
    'RES Up',
    'MAG Up',
    'SPD Up',
    'ACC Up',
    'Multi-Hit',
    'Chain',
    'Line Ability',
    'ULT Generation',
    'Resource Refill',
    'Improved EN Gain',
    'Improved STA Gain',
    'STA Support'
  ],
  leader: {
    name: 'The First Avenger',
    effects: [
      '"Avengers" or "New Avengers" allies gain **+10% MAX HP** and **+5% ATK** in battle.'
    ]
  },
  colors: {
    accent: '#60a5fa',
    leader: '#2563eb',
    basic: '#60a5fa',
    special1: '#dc2626',
    special2: '#1d4ed8',
    special3: '#1e3a8a',
    special4: '#374151',
    reserveSpecial: '#2563eb',
    corePassive: '#d0d3da',
    passive: '#cbd5e1',
    reservePassive: '#94a3b8',
    ultimatum: '#991b1b',
    reserveUltimatum: '#991b1b',
    synergy: '#7fc4ec'
  },
  forms: [
    {
      id: 'base',
      name: 'Captain America',
      kind: 'base',
      kit: {
        basic: {
          name: 'Brooklyn Blows',
          type: 'Melee',
          target: 'One Enemy or Obstacle',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **150% ATK** damage to the target.'
          ]
        },
        specials: [
          {
            name: 'Shield Throw',
            type: 'Ranged',
            target: 'One Enemy + Chain (up to 4)',
            energy: '35',
            cooldown: '2 turns',
            range: '9',
            effects: [
              'Deals **200% ATK** damage to the target.',
              'Chains to another enemy *if that enemy is within 4 panels* (up to 4 times).',
              '**35%** chance to inflict "Disorient" for **1 turn** to any enemy damaged by this attack.',
              'Cannot hit the same enemy twice within the same attack.'
            ]
          },
          {
            name: 'Rally',
            type: 'Support',
            target: 'All Allies',
            energy: '50',
            cooldown: '5 turns',
            range: '6',
            effects: [
              'Grants "Confidence" and "Overflow" for **2 turns** to all allies in range.'
            ]
          },
          {
            name: 'Charging Star',
            type: 'Melee',
            target: 'All Enemies in 1-Wide Line',
            energy: '30',
            cooldown: '2 turns',
            range: '8 panels (chosen direction)',
            effects: [
              'Charges 8 panels in any chosen direction from self, sweeping through a 1-panel-wide line.',
              'Ignores elevation and gaps.',
              'Deals **200% ATK** damage to all enemies caught in the line.',
              'Nullifies any counters received *while dashing*.'
            ]
          },
          {
            name: 'Shield Bash',
            type: 'Melee',
            target: 'One Enemy',
            energy: '35',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **400% ATK** damage to the target.',
              'Inflicts "Retribution" to the target for **2 turns**.',
              'Pushes the target in the direction of attack by 2 panels.'
            ]
          },
          {
            name: 'Prepare to Engage',
            type: 'Support',
            target: 'Self',
            energy: '50',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              '**+20% DEF and RES** for **2 turns**.',
              'Gains "Taunt" for **2 turns**.'
            ]
          },
          {
            name: 'Stars and Stripes',
            type: 'Melee',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '3',
            effects: [
              'Deals **200% ATK** damage to the target 3 times.',
              'Can damage airborne targets.',
              'Inflicts "Retribution" to the target for **1 turn**.'
            ]
          }
        ],
        corePassive: {
          name: 'Patriotic Symbol of Freedom',
          effects: [
            '**+5% ATK and DEF** to "Hero" allies.',
            'Blocking negates 80% of ranged attack damage.',
            'Gains **3% ULT** each time an attack is received.'
          ]
        },
        passives: [
          {
            name: 'Supreme Super Soldier',
            effects: [
              'Ignores elevation differences *when moving*.',
              'STA regen increased to **50% of MAX STA** per turn.'
            ]
          },
          {
            name: 'Vibranium Shield',
            effects: [
              'Reduces damage of incoming ranged attacks by 40% *while not blocking*, waiting, or affected by a movement- or action-restricting infliction.',
              '**+5% DEF and RES**.'
            ]
          },
          {
            name: 'Do This All Day',
            effects: [
              'Endures a fatal blow *once per battle*.',
              'Gains "Indestructible" for **1 turn** *upon enduring a fatal blow*.'
            ]
          },
          {
            name: 'No Soldier Left Behind',
            effects: [
              '**+10% DEF and RES** *while no ally is below 30% HP or defeated*.',
              '**+5% DEF and RES** *while one ally is below 30% HP or defeated*.',
              '**+7% DEF and RES** per ally below **30% HP** (includes defeated allies).',
              '**+5% ATK** per ally below **30% HP** (includes defeated allies).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Assemble',
            type: 'Support',
            target: 'All Allies',
            range: '20',
            cost: '100% ULT',
            effects: [
              'All allies in range gain **30 EN** and **4 STA**.',
              'All allies in range gain **+10% EN and STA** regeneration for **2 turns**.',
              'Grants "Confidence" and "Overflow" for **2 turns** to all allies in range.'
            ]
          },
          {
            name: 'No Surrender',
            type: 'Support',
            target: 'Self',
            cost: '100% ULT',
            effects: [
              'Cleanses all negative effects from self.',
              'Gains "Indestructible" for **2 turns** and "Taunt" for **3 turns**.',
              'For **3 turns**, each attack received is countered with **200% ATK** damage dealt to the attacker.'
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
      partner: 'iron-man',
      desc: "Steve and Tony forged the Avengers into the world's mightiest heroes shoulder to shoulder — the soldier's conviction and the futurist's vision holding the team's two poles in balance. But the very difference that made them stronger tore them apart when the question of registration turned brothers into enemies, and though that war has been mended more than once, Cap has never quite forgotten how easily the man he trusts most becomes the man he must fight.",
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
            '**+5% ATK**.',
            'Deals **6% more damage** to enemies that have dealt damage to Iron Man within the past 2 turns.'
          ]
        }
      ]
    },
    {
      name: 'Honor of the Worthy',
      partner: 'thor',
      desc: 'Steve has lifted Mjolnir in the darkest of hours, and he has never once let it go to his head — to him it was never proof of his own greatness, only a reminder of the standard he owes the world each day. He knows exactly what the gesture meant, coming from Thor, and he honors it the only way he knows how: by continuing, without fanfare, to be the man the hammer judged him to be. Between them runs the clean, uncomplicated trust of two warriors who lead by the same code — when Steve gives the word a god falls in beside him without question, and Steve would follow the thunder god into any storm in kind.',
      abilities: [
        {
          name: 'Bring the Hammer Down',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Captain America', cost: '10 EN' }, { who: 'Thor', cost: '50 EN + 1 STA' }],
          type: 'Ranged',
          target: 'All Enemies AOE',
          cooldown: '6 turns',
          range: '4',
          effects: [
            'Positions Thor 1 panel away from Captain America.',
            'Thor inflicts "Stun" for **1 turn** to all enemies within 1 panel of Captain America.',
            'Thor has a **50%** chance to inflict "Stun" to all enemies within 4 panels of Captain America.',
            'All enemies within 4 panels of Captain America are launched by 2 panels (in the direction of attack).',
            'Infliction chances on this ability are not affected by any increases.'
          ]
        },
        {
          name: 'Respect Amongst The Few Chosen',
          grant: 'New Passive',
          effects: [
            'Thor gains **+5% DEF and RES**.',
            '**+5% ATK and MAG** to "Control of Nature" allies.'
          ]
        }
      ]
    },
    {
      name: 'Entrusted to The Shield',
      partner: 'black-panther',
      desc: 'Steve was carrying a piece of Wakanda on his arm long before most of the world knew its name. The vibranium was a gift, made during the war by a Black Panther who had every reason to send an American soldier home with nothing, and Steve has never thought of the shield as entirely his. When he met T’Challa he recognized the bearing at once, and he put the man’s name forward to the Avengers without a second thought. T’Challa can be a hard friend to read. He’ll hold back a truth if his people are safer for it, and Steve, who has never been any good at holding things back, has told him so to his face. But he understands a man who has given himself to a country. He only hopes he has looked after the gift as well as it deserves.',
      abilities: [
        {
          name: 'The Gift Returned',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Black Panther', cost: '40 EN' }, { who: 'Captain America', cost: '20 EN' }],
          type: 'Melee',
          target: 'AoE (3 panels)',
          cooldown: '6 turns',
          range: '3',
          effects: [
            'Only usable *if Black Panther is within 5 panels of Captain America*.',
            'Positions Black Panther 1 panel away from Captain America.',
            'Black Panther deals **250% ATK** damage to all enemies within 3 panels of Captain America.',
            'Captain America inflicts "Retribution" for **1 turn** to all enemies damaged.',
            'Consumes Black Panther\'s "Kinetic Energy" as a Melee special does.'
          ]
        }
      ]
    },
    {
      name: 'True North',
      partner: 'spider-man',
      desc: 'When the rest of the world saw only a masked menace, Cap saw something rarer — a kid fighting at street level for people who\'d never know his name, living out "with great power" more purely than heroes twice his age. He vouched for Peter, brought him into the Avengers, and when war split their ranks, took quiet pride in finding the young man had crossed the line to stand at his side.',
      abilities: [
        {
          name: 'Shared Conviction',
          grant: 'New Passive',
          effects: [
            '**+5% DEF and RES**.',
            'Reduces the cooldowns of Rally and Prepare to Engage by **1 turn** *if an ally is below 20% HP at the start of turn* (*once per 4 turns*).'
          ]
        }
      ]
    },
    {
      name: 'Soul of the Avengers',
      partner: 'the-wasp',
      desc: "Janet van Dyne gave the Avengers their name and, through every era since, their heart — and Cap has stood beside her for all of it, the discipline to her warmth, the spine to her soul. He counts her among the precious few who've carried the team as long as he has, and there are no hands he'd sooner trust it to than hers.",
      abilities: [
        {
          name: 'Stings and Stripes',
          grant: 'Upgraded Special',
          note: 'Overrides **Stars and Stripes**',
          type: 'Melee',
          target: 'One Enemy',
          energy: '30',
          cooldown: '2 turns',
          range: '3',
          effects: [
            'Deals **200% ATK** damage to the target 3 times.',
            'Deals **100% MAG** damage to the target 3 times.',
            '**30%** chance to inflict "Shock" on the target for **2 turns**.',
            'Can damage airborne targets.',
            'Inflicts "Retribution" to the target for **1 turn**.'
          ]
        }
      ]
    },
    {
      name: 'Shield and Sword',
      partner: 'wonder-woman',
      desc: "In Diana, Steve found the rarest of things — a warrior cut from the very same cloth as himself, who fights for peace rather than glory and leads by asking nothing she wouldn't give first. He recognized her at once, the way one soldier of conscience knows another, and the respect between them needed no words to take hold. She strikes where he shields, presses where he holds the line; standing together, the sword and the shield, they anchor a front that few forces in any world could ever hope to break.",
      abilities: [
        {
          name: 'Lead the Way',
          grant: 'Upgraded Special',
          note: 'Overrides **Rally**',
          type: 'Support',
          target: 'All Allies in Range',
          energy: '50',
          cooldown: '4 turns',
          range: '6',
          effects: [
            'Grants "Confidence" and "Overflow" for **3 turns** to all allies in range.'
          ]
        }
      ]
    },
    {
      name: 'Paragons',
      partner: 'superman',
      desc: "Two men of the same rare cloth — the soldier who was good long before he was ever strong, and the powerhouse who could rule the world and chooses instead to be humble and kind — Steve and Clark saw in each other the one thing that can't be taught: an incorruptible decency that leads by example rather than command. Where lesser heroes would size each other up as rivals, they found a brother and an equal, each the standard his own world measures itself against, and neither has ever once had to wonder whether the other would do the right thing.",
      abilities: [
        {
          name: 'Truth, Justice and the American Way',
          grant: 'New Passive',
          effects: [
            '**+20% DEF and RES** *when Superman is defeated*.',
            '"Taunt" effects applied to self last **1 turn** longer *when Superman is below 60% HP*.'
          ]
        }
      ]
    },
    {
      name: 'The Weight of War',
      partner: 'wolverine',
      desc: "Two soldiers who've seen more war than any man should, Cap and Logan understand each other in the wordless way only the battle-worn ever can. Steve has never made peace with the lengths Logan will go to — the lines he'll cross that Cap never will — but when the shooting starts, there are few he'd sooner have holding the line at his shoulder.",
      abilities: [
        {
          name: 'Shield Launch',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Captain America', cost: '20 EN' }, { who: 'Wolverine', cost: '10 EN' }],
          type: 'Support',
          target: 'One Panel',
          cooldown: '4 turns',
          range: '5',
          effects: [
            'Only usable *if Wolverine is within 1 panel of Captain America*.',
            'Captain America launches Wolverine to the targeted panel, ignoring elevation.'
          ]
        }
      ]
    },
    {
      name: 'Unrequited Respect',
      partner: 'the-punisher',
      desc: "To Frank Castle, Captain America is the last untarnished ideal — the one soldier he'd never dream of raising a hand against, even as Cap once beat him bloody for the murders he'd done in a war Cap would never sanction. Steve sees only a good soldier lost: a man who kept the discipline of the uniform and abandoned its conscience, and no reverence Frank offers will ever earn Captain America's blessing.",
      abilities: [
        {
          name: 'Anger at Unacceptable Methods',
          grant: 'New Passive',
          effects: [
            'Gains "Anger" for **3 turns** *whenever The Punisher defeats an enemy*.',
            'Support or ULTIMATUM effects given by self to The Punisher have their duration shortened by **1 turn**.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/captain-america.jpg', default: true, rarity: 'common' },
    {
      name: 'Original',
      img: 'images/champion-images/costumes/captain-america(original).jpg',
      effectName: 'Patriotic Punches',
      effect: '**+5% ATK**.',
      rarity: 'uncommon'
    },
    {
      name: 'Nomad',
      img: 'images/champion-images/costumes/captain-america(nomad).jpg',
      effectName: 'A New Identity',
      effect: '**+5% SPD**, **-7% DEF and RES**.',
      rarity: 'rare'
    },
    {
      name: 'Ultimate',
      img: 'images/champion-images/costumes/captain-america(ultimate).jpg',
      effectName: 'A for America',
      effect: '**+12% ATK** against targets below **30% HP**.',
      rarity: 'epic'
    },
    {
      name: 'Traitor',
      img: 'images/champion-images/costumes/captain-america(traitor).jpg',
      effectName: 'Hail Hydra',
      effect: 'All buffs affecting "Hero" allies will instead affect "Villain" allies.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Captain America enters the roster.' }
      ]
    }
  ]
};
