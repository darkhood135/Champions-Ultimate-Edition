/* Shadow — Champion data. Drawn by js/champion-sheet.js into champions/shadow.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['shadow'] = {
  slug: 'shadow',
  name: 'Shadow',
  realName: 'Shadow the Hedgehog',
  role: 'Blaster',
  universe: 'sonic-the-hedgehog',
  pronoun: 'his',
  release: { version: 'v1.5.0', date: '2027-09-28' },
  portrait: 'images/champion-images/shadow.jpg',
  theme: 'champion-shadow',
  bio: {
    tagline: 'Engineered fifty years ago aboard the Space Colony ARK as the Ultimate Life Form, Shadow the Hedgehog wields the power of chaos in service of a single promise — Sonic’s dark rival, and the most dangerous being ever made in the name of saving a life.',
    paragraphs: [
      'Shadow was created to be perfect. Professor Gerald Robotnik, the greatest scientific mind of his age, built him in the depths of the ARK as the Ultimate Life Form — ageless, deathless, and impossibly powerful — in hopes of curing his granddaughter Maria’s fatal illness. Maria became Shadow’s only friend, the one person who ever showed him a life beyond the purpose he was made for. Then soldiers stormed the colony to shut the project down, and she was shot while sending him to safety, with one last wish on her lips: that he give the people of Earth a chance to be happy. Grief broke the Professor, who twisted Shadow’s memories toward vengeance, and when Shadow awoke half a century later, he came terrifyingly close to destroying the world Maria had loved. Only at the very end did he remember her true words, and he gave everything to save it instead. He has lived by that promise ever since. Cold, proud, and fiercely alone, Shadow trusts almost no one and explains himself to no one. He serves alongside G.U.N. not out of loyalty but because it lets him keep his word, and he would sooner fight Sonic than thank him. He would never call himself a hero. Still, no one who has seen him fight to keep that promise could call him anything else.',
      'Shadow matches Sonic stride for stride, skating across the ground on rocket-powered air shoes, but his true strength is drawn from chaos itself. With a single Chaos Emerald in hand he can invoke Chaos Control, bending time and space to vanish in an instant or still the world around him; he hurls Chaos Spears, bolts of raw energy that strike from afar, and when pushed to the edge he unleashes a Chaos Blast that obliterates everything near him. Even that is power held in check. The golden inhibitor rings on his wrists and ankles exist only to restrain him, and he takes them off only when he means to finish the fight. Gather all seven Emeralds, and he becomes Super Shadow, a blazing golden avatar of everything he was built to be. Shadow is a living weapon by design, the deadliest thing the Professor ever made. But he has decided for himself what that weapon is for: keeping a promise to a girl who believed the world deserved saving.'
    ],
    quote: "I'm letting go of that destructive anger. But I will continue to fight. Fight... with your wish in my heart. Your wish for everyone to have a chance to be happy."
  },
  stats: { maxHp: 6800, atk: 330, mag: 370, heal: 0, def: 70, res: 140, acc: 99, crit: 150, critRate: 35, spd: 129, eva: 30, size: '1x1' },
  vitals: { maxEn: 150, maxSta: 10, regen: 4 },
  links: [
    'Sonic the Hedgehog',
    'Anti-Hero',
    'Team Dark',
    'Hedgehog',
    'Supreme Power',
    'Lab Experiment',
    'Transformation Boost',
    'Firearm Expert',
    'Golden Warriors',
    'Road to Redemption',
    'Immeasurable Speed'
  ],
  tags: [
    'Self-Reposition',
    'Elevation Bypass',
    'Airborne',
    'Counter',
    'Infliction Resist',
    'Damage Reduction',
    'SPD Down',
    'ACC Down',
    'Stun',
    'ATK Up',
    'DEF Up',
    'MAG Up',
    'RES Up',
    'SPD Up',
    'EVA Up',
    'CRIT Up',
    'Healing',
    'Transformation',
    'Area of Effect',
    'Line Ability',
    'Multi-Hit',
    'Piercing',
    'Precise',
    'Item Spawn',
    'Summon',
    'ULT Generation',
    'Resource Refill',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'The Ultimate Lifeform',
    effects: [
      '"Team Dark" allies gain **+15% MAG and RES** in battle.',
      '"Lab Experiment" or "Team Dark" allies gain **+12% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#e5383b',
    leader: '#a16207',
    basic: '#fc8181',
    special1: '#dc2626',
    special2: '#3f3f46',
    special3: '#16a34a',
    special4: '#eab308',
    reserveSpecial: '#e5383b',
    corePassive: '#fecaca',
    passive: '#e5e7eb',
    reservePassive: '#e5e7eb',
    ultimatum: '#7f1d1d',
    reserveUltimatum: '#991b1b',
    synergy: '#fc8181'
  },
  forms: [
    {
      id: 'base',
      name: 'Shadow',
      kind: 'base',
      tagline: 'The Ultimate Life Form with his power held in check — inhibitor rings fastened, a Chaos Emerald in hand, and every move bent toward the promise he made a girl who believed the world deserved saving.',
      kit: {
        basic: {
          name: 'Rocket Kick',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '2',
          effects: [
            'Deals **150% ATK** damage to the target.',
            'Reduces a random cooldown by **1 turn** (prioritizing abilities on cooldown).'
          ]
        },
        specials: [
          {
            name: 'Pistol Fire',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '3 turns',
            range: '7',
            effects: [
              'Deals **400% precise ATK** damage to the target.',
              'Guaranteed critical hit.'
            ]
          },
          {
            name: 'Chaos Control',
            type: 'Support',
            target: 'All Enemies in Range',
            energy: '50',
            cooldown: '5 turns',
            range: '3',
            effects: [
              'Inflicts "Chaos Control" for **2 turns** to all enemies within 3 panels.'
            ]
          },
          {
            name: 'Chaos Spear',
            type: 'Ranged',
            target: 'All Enemies in 1-Wide Line',
            energy: '50',
            cooldown: '3 turns',
            range: '15 panels (chosen direction)',
            effects: [
              'Launches a spear 15 panels in any chosen direction from self, sweeping through a 1-panel-wide line (stops *upon hitting a second enemy*).',
              'Deals **320% MAG** damage to each enemy hit (up to 2 enemies).',
              'Deals an additional burst of **250% MAG** damage *when the spear hits a second enemy* (damaging said enemy and every enemy within 2 panels of them).'
            ]
          },
          {
            name: 'Chaos Blast',
            type: 'Ranged',
            target: 'All Enemies in Range',
            energy: '70',
            cooldown: '5 turns',
            range: '3',
            effects: [
              'Deals **500% MAG** damage to all enemies within 3 panels.',
              'Deals an additional **150% MAG** damage *while self is below 35% HP*.'
            ]
          },
          {
            name: 'Chaos Boost',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Gains 2 stacks of "Focused Power" for **4 turns**.',
              'Restores **60 EN**.'
            ]
          },
          {
            name: 'Motorcycle',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Summons Dark Rider (for **2 turns**) onto self (immediately mounting it).'
            ]
          }
        ],
        corePassive: {
          name: 'Project Shadow',
          effects: [
            'Immune to "Poison" and "Bleed".',
            '**+30% EVA** *while below 35% HP*.',
            'Gains a "Chaos Emerald" item *whenever one ability damages 2 or more enemies* (*once per 2 turns*; not *while transformed*).',
            'Cannot gain ULT passively.',
            '*If Super Shadow is slotted*, ULT equals 1/7 (≈14.3%) per "Chaos Emerald" item held by self and allies, reaching 100% at 7.',
            'Gains **6% ULT** *whenever landing an attack* (*once per ability landed*) *if Shadow Rifle is slotted*.'
          ]
        },
        passives: [
          {
            name: 'Hover Skates',
            effects: [
              'Ignores elevation differences *when moving*.',
              '**+2% SPD and ATK** for **2 turns** for every 2 panels traveled *while using Move* (includes movement on mounts).'
            ]
          },
          {
            name: 'Doom Wings',
            effects: [
              'Becomes airborne for **2 turns** *whenever using Wait* (*once per 4 turns*).',
              "Blocking has an **80%** chance to reflect ranged attacks back at the user(s) for 40% of the attack's damage (receiving no damage from the attack)."
            ]
          },
          {
            name: 'Memories of Maria',
            effects: [
              'Restores **10 EN** and **2 STA** *upon receiving healing from another Champion* (REGEN excluded).',
              'Restores **5% HP** *upon receiving a buff from another Champion*.'
            ]
          },
          {
            name: 'G.U.N. Agent',
            effects: [
              '**+5% CRIT RATE, ATK and MAG** to "Team Dark" or "Firearm Expert" allies.',
              '**+7% DEF and RES** to "Hedgehog" allies.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Super Shadow',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'Can only be used *while self and allies hold 7 "Chaos Emerald" items*.',
              'Transforms into Super Shadow for **3 turns**.',
              'All "Chaos Emerald" items held by self and allies are destroyed.'
            ]
          },
          {
            name: 'Shadow Rifle',
            type: 'Ranged',
            target: 'All Enemies in 1-Wide Line',
            range: '25',
            cost: '100% ULT',
            effects: [
              'Launches a beam 25 panels in any chosen direction from self, sweeping through a 1-panel-wide line.',
              'Deals **1,000% piercing, precise MAG** damage to all enemies caught in the line.'
            ]
          }
        ]
      }
    },
    {
      id: 'super',
      name: 'Super Shadow',
      short: 'Super',
      kind: 'transformation',
      tagline: 'The seven Chaos Emeralds pour their power into the Ultimate Life Form, and Shadow burns pale gold, streaked in crimson — unbound, untouchable, and at last everything he was made to be, turned toward the very world he was made to destroy.',
      portrait: 'images/champion-images/transformations/shadow(super).jpg',
      theme: 'champion-shadow-super',
      colors: {
        accent: '#fef08a',
        basic: '#fef08a',
        special1: '#facc15',
        special2: '#fde68a',
        special3: '#dc2626',
        special4: '#a16207',
        reserveSpecial: '#facc15',
        corePassive: '#fef3c7',
        passive: '#fef9c3',
        reservePassive: '#fef9c3',
        ultimatum: '#b91c1c'
      },
      statChanges: { maxHp: 1200, atk: 70, mag: 50, def: 90, res: 60, critRate: 15, eva: -30 },
      kit: {
        basic: {
          name: 'Super Rocket Kicks',
          transforms: 'Rocket Kick',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '2',
          effects: [
            'Deals **140% ATK** damage to the target twice.'
          ]
        },
        specials: [
          {
            name: 'Chaos Slash',
            transforms: 'Pistol Fire',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '7',
            effects: [
              'Deals **500% precise ATK** damage to the target.',
              'Guaranteed critical hit.'
            ]
          },
          {
            name: 'Unbound Chaos Control',
            transforms: 'Chaos Control',
            type: 'Support',
            target: 'All Enemies in Range',
            energy: '50',
            cooldown: '3 turns',
            range: '3',
            effects: [
              'Inflicts "Timebound" for **1 turn** to all enemies within 3 panels.',
              'Inflicts "Chaos Control" for **2 turns** to all enemies within 3 panels.'
            ]
          },
          {
            name: 'Radiant Chaos Spear',
            transforms: 'Chaos Spear',
            type: 'Ranged',
            target: 'All Enemies in 1-Wide Line',
            energy: '40',
            cooldown: '1 turn',
            range: '15 panels (chosen direction)',
            effects: [
              'Launches a spear 15 panels in any chosen direction from self, sweeping through a 1-panel-wide line.',
              'Deals **260% MAG** damage to all enemies caught in the line.',
              'Deals an additional burst of **150% MAG** damage for every enemy the spear hits (damaging said enemy and every enemy within 2 panels of them).'
            ]
          },
          {
            name: 'Unbound Chaos Blast',
            transforms: 'Chaos Blast',
            type: 'Ranged',
            target: 'All Enemies in Range',
            energy: '70',
            cooldown: '4 turns',
            range: '5',
            effects: [
              'Can only be used as the first action of the turn.',
              'Stands by for **1 turn**.',
              'After standby ends, deals **800% MAG** damage to all enemies within 5 panels.',
              'Immune to stunning inflictions for the duration of standby.'
            ]
          },
          {
            name: 'Chaos Surge',
            transforms: 'Chaos Boost',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Gains 2 stacks of "Focused Power" for **2 turns**.',
              'Restores **30 EN**.'
            ]
          },
          {
            name: 'Chaos Snap',
            transforms: 'Motorcycle',
            type: 'Support',
            target: 'One Panel',
            energy: '10',
            cooldown: '2 turns',
            range: '12',
            effects: [
              'Relocates self to the targeted panel.'
            ]
          }
        ],
        corePassive: {
          name: 'Broken Inhibitors',
          transforms: 'Project Shadow',
          effects: [
            'Immune to "Poison" and "Bleed".',
            'Airborne indefinitely (cannot be grounded whatsoever).',
            'Reduces damage received by **50%** for **1 turn** *upon transforming*.',
            '**+10% ATK and MAG** to all allies (self excluded).',
            'Gains **100% ULT** *upon defeating an enemy* (*once per battle*).',
            'ULT is set to 0% *upon detransforming* (regardless of ULT gained *while transformed*).'
          ]
        },
        passives: [
          {
            name: 'Super Speed',
            transforms: 'Hover Skates',
            effects: [
              'Reduces damage received by **25%** *when receiving an attack if the attack is performed by an enemy with a lower SPD stat than self* (includes modifiers).',
              '**+3% SPD and MAG** for **2 turns** for every 2 panels traveled *while using Move* (includes movement on mounts).'
            ]
          },
          {
            name: 'Harnessed Power of Black Doom',
            transforms: 'Doom Wings',
            effects: [
              "**15%** chance to reflect ranged attacks back at the user(s) for 40% of the attack's damage (receiving no damage from the attack) *while not blocking*, waiting, or affected by a movement- or action-restricting infliction.",
              "Blocking has an **80%** chance to reflect ranged attacks back at the user(s) for 40% of the attack's damage (receiving no damage from the attack)."
            ]
          },
          {
            name: 'Wish of Maria',
            transforms: 'Memories of Maria',
            effects: [
              'Restores **20 EN** and **3 STA** *upon receiving healing from another Champion* (REGEN excluded).',
              'Restores **6% HP** *upon receiving a buff from another Champion*.',
              '**+8% DEF and RES** to "Hero" allies.'
            ]
          },
          {
            name: 'Agent for the Sole Purpose of Salvation',
            transforms: 'G.U.N. Agent',
            effects: [
              '**+7% CRIT RATE, ATK and MAG** to "Team Dark" or "Firearm Expert" allies.',
              '**+10% damage reduction** to "Hedgehog" allies (self excluded).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'All of Me',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'Restores **60 EN** and **5 STA**.',
              'Gains "Impenetrable" for **1 turn**.'
            ]
          }
        ]
      }
    }
  ],
  summons: ['dark-rider'],
  items: ['chaos-emerald'],
  synergies: [
    {
      name: 'Faker',
      partner: 'sonic',
      desc: 'Sonic called him a faker the day they met, and Shadow shot back that Sonic wasn’t even good enough to be his fake. Neither has ever taken it back. Sonic runs for the fun of it; Shadow runs because there is always something that must be done, and nothing about the other’s carefree grin has ever sat right with him. Yet Sonic is the only one alive who has matched him stride for stride, the only rival Shadow has never once been able to dismiss. More than once they have stood together in gold to save a world, and in those moments the rivalry falls away into something Shadow will never call trust out loud. He’ll keep testing himself against Sonic for as long as they both draw breath. And though he will never say it, there is no one he would rather have running beside him when everything is on the line.',
      abilities: [
        {
          name: 'Black and Blue',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Shadow', cost: '40 EN' }, { who: 'Sonic', cost: '40 EN' }],
          type: 'Melee',
          target: 'One Enemy',
          cooldown: '6 turns',
          range: '6',
          effects: [
            'Shadow uses Chaos Control to warp himself and Sonic to free panels adjacent to the target (on opposite sides where possible), ignoring elevation.',
            'Sonic deals **350% ATK** damage to the target.',
            'Shadow deals **250% ATK** damage and **200% MAG** damage to the target.',
            'Inflicts "Vulnerable" for **2 turns** to the target.'
          ]
        },
        {
          name: 'Teamwork in Desperate Scenarios',
          grant: 'New Passive',
          effects: [
            'Transforms into Super Shadow for **3 turns** *whenever Sonic transforms into Super Sonic* (Super Shadow must be slotted).',
            'Does not gain the **50% damage** reduction from Broken Inhibitors *when transforming this way*.',
            '**+5% ATK and MAG** to Sonic.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [
    { partner: 'vegeta', name: 'Second to No One' },
    { partner: 'the-winter-soldier', name: 'Memories Not Their Own' },
    { partner: 'lord-voldemort', name: 'The Price of Forever' },
    { partner: 'the-summoner', name: 'Author of Himself' }
  ],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/shadow.jpg', default: true, rarity: 'common' },
    {
      name: 'Entwined',
      img: 'images/champion-images/costumes/shadow(entwined).jpg',
      effectName: 'Agent of S.H.I.E.L.D.',
      effect: '**+3% ATK and MAG** to "Firearm Expert" allies.',
      rarity: 'rare'
    },
    {
      name: 'Cinematic',
      img: 'images/champion-images/costumes/shadow(cinematic).jpg',
      effectName: 'Unexpected Survival',
      effect: '**+5% MAX HP**.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.5.0',
      date: '2027-09-28',
      changes: [
        { type: 'release', text: 'Shadow enters the roster.' }
      ]
    }
  ]
};
