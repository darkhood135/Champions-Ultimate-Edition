/* Black Panther — Champion data. Drawn by js/champion-sheet.js into champions/black-panther.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['black-panther'] = {
  slug: 'black-panther',
  name: 'Black Panther',
  realName: 'T\'Challa',
  role: 'Plunderer',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/black-panther.jpg',
  theme: 'champion-black-panther',
  bio: {
    tagline: 'King of Wakanda and heir to an ancient line of protectors, T’Challa fights as the Black Panther, sworn to a nation that comes before everything, himself included.',
    paragraphs: [
      'T’Challa was a boy when Ulysses Klaue came to Wakanda for its vibranium and murdered his father, King T’Chaka, to get it. The child picked up the killer’s own weapon and turned it on him. What he learned that day never left him: the world will come for whatever Wakanda has, and it will not ask politely. He studied in the finest universities abroad, came home to earn the mantle of the Black Panther by trial, and has lived ever since as two men who are not allowed to disagree. The king must weigh every life in his nation before he acts. The hero only wants to help whoever is in front of him. He has stood beside the Avengers and means every friendship he has made there, and none of those friends has ever doubted which promise he made first. He is patient, courteous and nearly impossible to read. By the time an enemy realizes he was being studied, the lesson is over.',
      'The heart-shaped herb, a gift of the panther goddess Bast, carries his senses past any human measure and gives him the strength, speed and reflexes to match. Over it he wears a suit woven with vibranium, which drinks in the force of every blow and holds it until he chooses to give it back. He has mastered the fighting arts of his own people and many of the world’s, and the tools he carries were designed by one of the finest scientific minds alive, which is to say by him. Yet the habit that defines him is a simpler one. When something terrible comes for the people behind him, T’Challa steps forward and lets it reach him first. He has never thought of it as courage. It is only where a king is supposed to stand.'
    ],
    quote: 'We have seen so much evil in the collapsing of worlds... But now we will see something truly wicked. What\'s worse than facing villains with the fate of your world hanging in the balance? Facing heroes.'
  },
  stats: { maxHp: 8600, atk: 370, mag: 110, heal: 80, def: 130, res: 110, acc: 99, crit: 175, critRate: 15, spd: 116, eva: 10, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 8, regen: 0 },
  links: [
    'Marvel',
    'Hero',
    'Human',
    'Avengers',
    'Wakanda',
    'Adaptive Measures',
    'Elite Class',
    'Heir to the Mantle',
    'Incredible Intelligence',
    'Tactical Mind',
    'Weight of the Crown',
    'Gifted by the Gods',
    'Stalker in the Shadows'
  ],
  tags: [
    'Self-Reposition',
    'Elevation Bypass',
    'Taunt',
    'Damage Reduction',
    'Endurance',
    'EVA Down',
    'Damage Over Time',
    'Buff Steal',
    'Buff Removal',
    'ATK Up',
    'DEF Up',
    'MAG Up',
    'RES Up',
    'SPD Up',
    'EVA Up',
    'ACC Up',
    'CRIT Up',
    'Healing',
    'Stealth Application',
    'Area of Effect',
    'Line Ability',
    'Precise',
    'ULT Generation',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'King of Wakanda',
    effects: [
      '"Wakanda" allies gain **+18% ATK and DEF** in battle.',
      '"Weight of the Crown" allies gain **+12% ATK and DEF** in battle (does not stack with the bonus above).',
      '"Wakanda" allies gain **+10% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#a184ff',
    leader: '#5b3fb0',
    basic: '#97a3ba',
    special1: '#6d3fd6',
    special2: '#475069',
    special3: '#b7791f',
    special4: '#4a3392',
    reserveSpecial: '#8a93ad',
    corePassive: '#d9ccff',
    passive: '#f0c764',
    reservePassive: '#c0a765',
    ultimatum: '#7c3aed',
    reserveUltimatum: '#5a2fae',
    synergy: '#c4b5fd'
  },
  forms: [
    {
      id: 'base',
      name: 'Black Panther',
      kind: 'base',
      kit: {
        basic: {
          name: 'Vibranium Claws',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **160% ATK** damage to the target.',
            '**20%** chance to inflict "Bleed" for **2 turns** to the target.'
          ]
        },
        specials: [
          {
            name: 'Spirit Rend',
            type: 'Melee',
            target: 'All Enemies in 1-Wide Line',
            energy: '40',
            cooldown: '4 turns',
            range: '5 panels (chosen direction)',
            effects: [
              'Slashes 5 panels in any chosen direction from self, sweeping through a 1-panel-wide line.',
              'Repositions self one panel past the last panel slashed.',
              'Deals **380% ATK** damage to all enemies caught in the line.',
              '**30%** chance to inflict "Bleed" for **2 turns** to any enemy caught in the line.',
              'Self restores **500% HEAL** in HP per enemy with "Vibranium Mark" damaged by this attack.',
              'The cooldown of this ability (from this usage) is reduced by **1 turn** per enemy with "Vibranium Mark" damaged by this attack.'
            ]
          },
          {
            name: 'Wakandan Salute',
            type: 'Support',
            target: 'Self',
            energy: '40',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Reduces damage received by **30%** for **2 turns**.',
              'Gains "Taunt" for **1 turn** *if above 50% HP* (of MAX HP).',
              '"Taunt" duration is increased by **1 turn** *if above 75% HP* (of MAX HP).',
              '**+20% DEF and RES** for **2 turns** to all "Wakanda" allies within 5 panels (self included).'
            ]
          },
          {
            name: 'Vibranium Spear',
            type: 'Ranged',
            target: 'One Panel + AoE (1 Panel)',
            energy: '30',
            cooldown: '2 turns',
            range: '7',
            effects: [
              'Deals **300% MAG** and **120% ATK** damage to all enemies within 1 panel of the targeted panel (panel included).',
              'Cannot damage airborne enemies.',
              'Inflicts "Vibranium Mark" for **2 turns** to all enemies damaged by this attack.',
              'Nullifies 3 random buffs from each damaged enemy (one stack at a time, prioritizes ones that can be nullified).',
              '**30%** chance for each nullified buff to be applied to self for **2 turns**.'
            ]
          },
          {
            name: 'Exploiting Slash',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '3 turns',
            range: '1',
            effects: [
              'Deals **400% precise ATK** damage to the target.',
              '**+10% CRIT RATE** for this attack.',
              'Steals 2 buffs from the target (one stack at a time, each keeps its remaining duration).',
              'Steals 1 additional buff per 10 stacks of "Kinetic Energy" consumed by this attack (up to 5 buffs in total).',
              'Prioritizes any buffs that buff ATK (strongest first).',
              'Cannot steal persistent buffs.'
            ]
          },
          {
            name: 'On The Prowl',
            type: 'Support',
            target: 'Self',
            energy: '40',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Gains 2 stacks of "Stealth" for **2 turns**.',
              'Gains "Efficiency" and "Acceleration" for **2 turns**.',
              'Ends the effects of Wakandan Salute on self.'
            ]
          },
          {
            name: 'Black Thrash',
            type: 'Melee',
            target: 'One Enemy',
            energy: '50',
            cooldown: '3 turns',
            range: '2',
            effects: [
              'Deals **250% ATK** damage to the target.',
              'Deals an additional **300% ATK** damage to the target *if self has "Stealth" before the attack begins*.',
              '**50%** chance to inflict "Bleed" for **3 turns** to the target.'
            ]
          }
        ],
        corePassive: {
          name: 'Wakanda\'s Strength',
          effects: [
            '"Wakanda" allies gain "Confidence" for **3 turns** at the start of battle (*once only*, self included).',
            'Gains 1 stack of "Kinetic Energy" for **3 turns** per 100 damage received from an attack (*once per ability received*, up to 10 stacks). Uses the ability\'s total damage to self, after the critical roll but before DEF, RES, blocking and damage modifiers.',
            'Self restores **100% HEAL** in HP *upon receiving damage from an ability* (*once per ability received*, status effect damage does not count).',
            'Gains **2% ULT** each time self receives or evades an attack (*once per ability received*).'
          ]
        },
        passives: [
          {
            name: 'Will of Bast',
            effects: [
              '**+10% ATK** against enemies below **35% HP**.',
              'Replenishes half of the "Kinetic Energy" stacks consumed (rounded down, with a duration of **2 turns**) *if self\'s attack that consumed them defeats an enemy*.'
            ]
          },
          {
            name: 'Unbreakable',
            effects: [
              '**+20% DEF and RES**, **-10% EVA**.',
              'Endures a fatal blow (*once per battle*).'
            ]
          },
          {
            name: 'Panther\'s Cunning',
            effects: [
              '**+8% ATK** against enemies with "Vibranium Mark".',
              'Vibranium Spear\'s chance to apply each nullified buff to self is increased to **50%**.',
              'Buffs stolen by self, or applied to self by Vibranium Spear, last 1 extra turn.'
            ]
          },
          {
            name: 'Subtle Step',
            effects: [
              'Ignores elevation differences *when moving*.',
              'No longer gains ULT *when receiving or evading attacks*.',
              'Gains **10% ULT** *whenever self consumes "Stealth" by using an attacking ability* (basic abilities included).',
              'Gains 1 stack of "Kinetic Energy" for **3 turns** per panel moved *while having "Stealth"* (up to 10 stacks per turn, normal movement only).',
              '"Stealth" buffs applied to self are persistent for their first turn (still expire *upon attacking*).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Bast\'s Descent',
            type: 'Melee',
            target: 'One Enemy',
            range: '2',
            cost: '100% ULT',
            effects: [
              'Deals **600% ATK** damage to the target.',
              '**50%** chance to inflict "Bleed" for **3 turns** to the target.'
            ]
          },
          {
            name: 'Vibranium Burst',
            type: 'Melee',
            target: 'AoE (3 panels)',
            range: '3',
            cost: '100% ULT',
            effects: [
              'Deals **500% ATK** damage to all enemies within 3 panels.'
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
      name: 'White Wolf',
      partner: 'the-winter-soldier',
      desc: 'T’Challa opened Wakanda to Bucky Barnes before he was certain it was wise. The man at his door had been a weapon for most of a century, and a cautious king would have turned him away. T’Challa looked at him and saw someone who had never once been allowed to set the weapon down. So he gave him a small house at the edge of a lake, healers patient enough to ease the last of the old commands out of his head, and nobody watching to see what he would do with the quiet. It was the village children who named him the White Wolf. T’Challa has never asked for repayment, and Bucky has never stopped trying to offer it. Wakanda has taken in very few strangers over the centuries. T’Challa has yet to regret this one.',
      abilities: [
        {
          name: 'A Place by the Lake',
          grant: 'New Passive',
          effects: [
            '**+6% ATK** to The Winter Soldier against enemies with "Vibranium Mark".',
            'Using Wakandan Salute removes 1 random infliction (one stack) from The Winter Soldier *if he is within 5 panels*.'
          ]
        }
      ]
    },
    {
      name: 'Entrusted to The Shield',
      partner: 'captain-america',
      desc: 'Long before T’Challa wore the mantle, another Black Panther met a young American soldier and trusted him with a piece of Wakanda’s most guarded treasure. The whole world knows what became of it. T’Challa grew up on that story, and when he finally met Steve Rogers he was fully prepared to be disappointed. Instead he found a man who had carried vibranium through a lifetime of wars and never once asked where he might find more. It was Cap who put T’Challa’s name forward to the Avengers, and T’Challa has never forgotten who vouched for him. They don’t always agree, since one of them answers to an ideal and the other to a nation. But whenever that shield comes down between an innocent and harm, T’Challa sees a promise his family made, still being kept.',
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
      name: 'Trust With Limits',
      partner: 'iron-man',
      desc: 'T’Challa first joined the Avengers to learn whether they were a danger to Wakanda, and no one on the team held his attention longer than Tony Stark. Here was a man who had made his fortune in weapons, and who could look at a marvel once and build a better one by morning. For a king whose nation sits on a metal the whole world wants, that is an uncomfortable sort of friend to have. Tony found out eventually. He was offended for about an hour, and then he wanted to know how he’d scored. They have respected each other ever since, two inventors with armor and strong opinions, and T’Challa counts him among the finest minds he has ever met. He has shown Tony a great deal of Wakanda. He has never shown him all of it, and Tony, to his credit, has stopped asking in front of other people.',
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
            'Reveals the resources of enemies with "Vibranium Mark".',
            '**+5% ATK** against enemies whose resources are revealed (by any ally, even partially).'
          ]
        }
      ]
    },
    {
      name: 'A Plan for Everyone',
      partner: 'batman',
      desc: 'T’Challa keeps a file on Batman. He assumes Batman’s file on him is longer, and would be a little insulted to learn otherwise. Each of them was a boy when he watched a parent murdered, and each came away resolved never to be caught unprepared again. They work well together and say almost nothing while they do it, two men in black who would both rather take the rooftop than the door. Where they part is in what came after the grief. Bruce made a mission of it and has never entirely left that alley. T’Challa had a nation waiting for him the next morning, and it needed him to be more than his loss. He sometimes wonders who Bruce might have become if anyone had asked the same of him. He has never said so aloud. He wrote it in the file.',
      abilities: [
        {
          name: 'The Rooftop Route',
          grant: 'Upgraded Special',
          note: 'Overrides **On The Prowl**',
          type: 'Support',
          target: 'Self',
          energy: '40',
          cooldown: '4 turns',
          range: 'N/A',
          effects: [
            'Gains 2 stacks of "Stealth" for **2 turns**.',
            'Gains "Efficiency" and "Acceleration" for **2 turns**.',
            'Batman gains "Stealth" for **1 turn** *if he is within 5 panels*.',
            'Ends the effects of Wakandan Salute on self.'
          ]
        },
        {
          name: 'Comparing Notes',
          grant: 'New Passive',
          effects: [
            '**+10% CRIT RATE** against enemies damaged by Batman within the past 2 turns.'
          ]
        }
      ]
    },
    {
      name: 'Hidden Nations',
      partner: 'wonder-woman',
      desc: 'T’Challa has met many people who claim to understand what Wakanda is. Diana is the first who didn’t need it explained. She was raised behind a veil of her own, among a people who looked at the rest of the world and decided, with good reason, to leave it alone. The gods of her home marked her as Bast marked him, and she walked out of paradise anyway. If he envies her anything, it’s how she left. A princess may go out into the world as an ambassador, but a king brings his whole country with him wherever he steps. Diana has told him, gently, that it was never quite that simple for her either. They have argued until dawn about what a hidden nation owes to everyone beyond its borders, and neither has won. T’Challa is already looking forward to the next one.',
      abilities: [
        {
          name: 'Beyond the Veil',
          grant: 'New Passive',
          effects: [
            '**+6% ATK** *while an enemy has "Retribution" inflicted by Wonder Woman*.',
            'Wakandan Salute also grants **+20% DEF and RES** for **2 turns** to all "Amazon" allies within 5 panels.'
          ]
        }
      ]
    },
    {
      name: 'A Prince Without a People',
      partner: 'vegeta',
      desc: 'Vegeta introduced himself as the prince of all Saiyans, and T’Challa, who was raised to observe the courtesies, asked after the health of his people. The silence that followed told him almost everything. Vegeta was promised a throne and left with only the title, and he wears his pride the way other kings wear armor. He finds T’Challa infuriating: calm, beloved, and forever worrying over farmers and schools when he could be growing stronger. T’Challa doesn’t argue. He has noticed who Vegeta puts himself in front of whenever Earth is threatened, and that he always has some other excuse ready. A king is whoever stands between his people and the thing that has come for them. T’Challa suspects Vegeta found his people years ago, and he is waiting, politely, for the prince to notice.',
      abilities: [
        {
          name: 'The Courtesy of a King',
          grant: 'New Passive',
          effects: [
            '**+8% ATK** for **2 turns** *whenever Vegeta defeats an enemy* (does not stack).',
            '**+5% DEF and RES** to Vegeta.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/black-panther.jpg', default: true, rarity: 'common' },
    {
      name: 'Classic',
      img: 'images/champion-images/costumes/black-panther(classic).jpg',
      effectName: 'Apex Predator',
      effect: '**+3% CRIT RATE**.',
      rarity: 'uncommon'
    },
    {
      name: 'Ultimate',
      img: 'images/champion-images/costumes/black-panther(ultimate).jpg',
      effectName: 'Careful Patrol',
      effect: '**+3% SPD and EVA**.',
      rarity: 'epic'
    },
    {
      name: 'Cinematic',
      img: 'images/champion-images/costumes/black-panther(cinematic).jpg',
      effectName: 'Quest for Revenge',
      effect: '**+5% ATK** against "Villain" or "Anti-Hero" enemies.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Black Panther enters the roster.' }
      ]
    }
  ]
};
