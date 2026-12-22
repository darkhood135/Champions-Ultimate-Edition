/* Goku (Super Saiyan) — Champion data. Drawn by js/champion-sheet.js into champions/goku(super-saiyan).html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['goku(super-saiyan)'] = {
  slug: 'goku(super-saiyan)',
  name: 'Goku (Super Saiyan)',
  realName: 'Son Goku · Kakarot',
  role: 'Defender',
  universe: 'dragon-ball',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/goku(super-saiyan).png',
  theme: 'champion-goku-super-saiyan',
  bio: {
    tagline: 'First awakened in grief and rage when Frieza murdered his closest friend, the Super Saiyan is now Goku\'s own — the golden form of legend, worn by the gentlest heart in the universe with every ounce of its fury held firmly in hand.',
    paragraphs: [
      "By the time he reached the dying world of Namek, Goku had already grown far beyond the warrior who once barely survived a Saiyan prince — but nothing had prepared him for Frieza. The galactic tyrant who annihilated the entire Saiyan race pushed him past every limit he had, through the Kaio-ken and a Spirit Bomb drawn from a whole world's life, and still it was not enough. Then, with Vegeta already dead at Frieza's hand and his final plea ringing in Goku's ears, the monster murdered Krillin before his eyes — and something in the gentlest heart in the universe simply broke. What rose in its place was the stuff of legend: the Super Saiyan, a transformation no living Saiyan had achieved in a thousand years, awakened not through ambition or lust for power as Vegeta had chased it, but through pure, righteous fury and the unbearable weight of loss. That origin is what makes the form so remarkable in his hands, and so terrifying to his enemies. The golden power that once had to be torn loose by tragedy now answers to him at will, and he has never stopped being himself inside it: the rage sharpens him but does not consume him. On Namek he offered even Frieza the mercy the tyrant had never once shown another living soul, and he would offer it again. The most devastating force the universe had seen in a millennium, and it was summoned by love rather than hatred.",
      "The transformation remakes him from the ground up. His hair blazes gold, his eyes burn a piercing teal, and a corona of golden light erupts around him as every ounce of his already staggering strength, speed, and durability is multiplied many times over in an instant — turning a warrior Frieza had toyed with into the tyrant's undeniable better. All that came before remains his to command: the Kamehameha wave now loosed with world-shaking force, the ki mastery, the flight, the hard-won techniques of a lifetime and one death. But the golden power, for all its glory, was never the true measure of him. Frieza sought immortality and Vegeta craved the legend, and neither could grasp the simple truth that unlocked it: Goku became the Super Saiyan not to conquer, not to rule, and not even to win — but to avenge a fallen friend, and to protect everyone still standing behind him. And having touched the power of legend, he never once let it change who he was."
    ],
    quote: "You already know, don't you? I am a Saiyan who came from Earth in order to defeat you."
  },
  stats: { maxHp: 13500, atk: 290, mag: 280, heal: 0, def: 140, res: 150, acc: 98, crit: 150, critRate: 10, spd: 107, eva: 15, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 7, regen: 2 },
  links: [
    'Dragon Ball Universe',
    'Hero',
    'Anchors of Hope',
    'Saiyan',
    'Z Fighters',
    'Pure Heart',
    'Supreme Power',
    'Parental Bond',
    'Transformation Boost',
    'Fierce Combatant',
    'Golden Warriors'
  ],
  tags: [
    'Self-Reposition',
    'Elevation Bypass',
    'Airborne',
    'Taunt',
    'Standby',
    'Counter',
    'Damage Reduction',
    'Infliction Resist',
    'DEF Down',
    'ATK Down',
    'MAG Down',
    'Stun',
    'Line Ability',
    'Multi-Hit',
    'Precise',
    'Guaranteed Hit',
    'Extension',
    'ATK Up',
    'MAG Up',
    'DEF Up',
    'RES Up',
    'SPD Up',
    'EVA Up',
    'Healing',
    'Transformation',
    'ULT Generation',
    'Resource Refill'
  ],
  leader: {
    name: 'Power Only Rumored to Exist',
    effects: [
      '"Supreme Power" or "Transformation Boost" allies gain **+10% ATK and MAG** in battle.',
      '"Supreme Power" allies gain **+12% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#facc15',
    leader: '#a16207',
    basic: '#fde047',
    special1: '#eab308',
    special2: '#ca8a04',
    special3: '#0d9488',
    special4: '#854d0e',
    reserveSpecial: '#facc15',
    corePassive: '#fef3c7',
    passive: '#fef3c7',
    reservePassive: '#fde047',
    ultimatum: '#713f12',
    reserveUltimatum: '#b45309'
  },
  forms: [
    {
      id: 'base',
      name: 'Goku (Super Saiyan)',
      kind: 'base',
      tagline: "Golden hair ablaze and eyes alight with cold fire, Goku ascends into the legend a thousand years in the making — his every power multiplied, his fury honed to a razor's edge rather than loosed.",
      kit: {
        basic: {
          name: 'Fierce Swings',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **180% ATK** damage to the target.'
          ]
        },
        specials: [
          {
            name: 'Super Kamehameha',
            type: 'Ranged',
            target: 'All Enemies in 3-Wide Line',
            energy: '30',
            cooldown: '3 turns',
            range: '7',
            effects: [
              'Launches a beam 7 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
              'Deals **220% MAG** damage to all enemies caught in the line.'
            ]
          },
          {
            name: 'Super Meteor Smash',
            type: 'Melee',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **150% ATK** damage to the target 3 times.',
              'Self gains "Taunt" for **1 turn**.'
            ]
          },
          {
            name: 'Surging Ki',
            type: 'Support',
            target: 'Self',
            energy: '60',
            cooldown: '5 turns',
            range: 'N/A',
            effects: [
              'Gains "Anger" for **2 turns**.',
              'Gains "Taunt" for **1 turn**.',
              'Restores **10% HP** and **3 STA**.',
              'Protects self from the next incoming attack (nullifies all damage, does not trigger on evasion).',
              'For **2 turns**, **50%** chance to Block temporarily *upon receiving an attack*.'
            ]
          },
          {
            name: 'Cruelty Prevention',
            type: 'Support',
            target: 'All Allies in Range',
            energy: '60',
            cooldown: '3 turns',
            range: '5',
            effects: [
              'Can only be used as the first action of the turn.',
              'Stands by for the remainder of the turn.',
              '*If an ally within 5 panels is attacked by a melee attack (ultimates excluded, self excluded)*, the ally is saved from the attack.',
              'Standby ends after 2 saves or upon expiration.'
            ]
          },
          {
            name: 'Gut Punch',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '3 turns',
            range: '1',
            effects: [
              'Deals **400% ATK** precise damage to the target.'
            ]
          },
          {
            name: 'Shocking Speed',
            type: 'Support',
            target: 'One Panel',
            energy: '20',
            cooldown: '2 turns',
            range: '7',
            effects: [
              'Locates self to the targeted panel.',
              'Ignores elevation.'
            ]
          }
        ],
        corePassive: {
          name: 'Righteous Fury of the Fabled Super Saiyan',
          effects: [
            'Transforms into "Goku (Enraged Super Saiyan)" (if not already transformed, for the rest of battle) *upon going below 20% HP for the first time*.',
            'Restores **20% HP** *upon going below 20% HP* (of MAX HP, *once per battle*).',
            '**+20% ATK and MAG** for the rest of battle *if an ally dies* (*once only*, does not stack with transformation).',
            '**+8% ATK and MAG** for the rest of battle *if Krillin dies* (*once only*, does not stack with transformation).',
            'Gains **2% ULT** each time an attack is received (self only).'
          ]
        },
        passives: [
          {
            name: 'Transcendent Power to Overcome the Odds',
            effects: [
              'Fierce Swings gains a **15%** chance to apply "Taunt" to self for **1 turn**.',
              '*Upon receiving an attack*, **10%** chance to counter with **200% ATK** damage.',
              'All melee attacks gain a **10%** chance to inflict "Bruise" for **2 turns**.'
            ]
          },
          {
            name: 'Last Ditch Effort',
            effects: [
              'Reduces damage received by **8%** *while below 20% HP*.',
              '**+2% DEF and RES** *upon receiving an attack* (for the rest of battle, up to 20%).',
              '**+8% ATK and MAG** *while below 20% HP*.'
            ]
          },
          {
            name: 'Clash on a Broken Battlefield',
            effects: [
              '**+100% ATK and MAG** against obstacles.',
              '**+1% SPD** for each turn passed from start of battle (up to 10%).'
            ]
          },
          {
            name: 'Focused on the Fight',
            effects: [
              'Immune to "Taunt".',
              '**+10% ATK and MAG**.',
              'Fierce Swings extends into itself (*once per turn*).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Fatal Kamehameha',
            type: 'Ranged',
            target: 'All Enemies in 3-Wide Line',
            range: '12',
            cost: '100% ULT',
            effects: [
              'Stands by for **2 turns**.',
              'Becomes airborne for the duration of standby (cannot be grounded).',
              '*Upon receiving an attack in standby*, launches a beam 12 panels in the direction of the attacker, sweeping through a 3-panel-wide line.',
              'Deals **800% MAG** damage to all enemies caught in the line.',
              'Deals an additional **500% MAG** damage to any enemies in the line who are below **25% HP** (of their MAX HP).',
              'Standby ends *upon launching the Fatal Kamehameha or upon expiration*.'
            ]
          },
          {
            name: 'Second Chance to Change',
            type: 'Support',
            target: 'All Enemies in Range',
            range: '5',
            cost: '100% ULT',
            effects: [
              '**-70% ATK and MAG** for **2 turns** to all enemies within 5 panels.'
            ]
          }
        ]
      }
    },
    {
      id: 'rage',
      name: 'Goku (Enraged Super Saiyan)',
      short: 'Enraged',
      kind: 'transformation',
      tagline: "Grief and rage burn away the last of his restraint, driving the Super Saiyan to its very limit — every ounce of the legend's power unleashed at once by the gentlest heart in the universe, pushed at last past its breaking point.",
      portrait: 'images/champion-images/transformations/goku(super-saiyan,rage).jpg',
      theme: 'champion-goku-super-saiyan-rage',
      colors: {
        accent: '#fb923c',
        basic: '#fdba74',
        special1: '#ea580c',
        special2: '#c2410c',
        special3: '#9a3412',
        special4: '#7c2d12',
        reserveSpecial: '#f97316',
        corePassive: '#fed7aa',
        passive: '#fed7aa',
        reservePassive: '#fed7aa',
        ultimatum: '#b91c1c',
        reserveUltimatum: '#b91c1c'
      },
      statChanges: { atk: 60, mag: 60, critRate: 10, spd: 3 },
      kit: {
        basic: {
          name: 'Fierce Assault',
          transforms: 'Fierce Swings',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **180% ATK** damage to the target twice.'
          ]
        },
        specials: [
          {
            name: 'Enraged Super Kamehameha',
            transforms: 'Super Kamehameha',
            type: 'Ranged',
            target: 'All Enemies in 3-Wide Line',
            energy: '30',
            cooldown: '3 turns',
            range: '7',
            effects: [
              'Launches a beam 7 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
              'Deals **320% MAG** damage to all enemies caught in the line.'
            ]
          },
          {
            name: 'Golden Crash',
            transforms: 'Super Meteor Smash',
            type: 'Melee',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **200% ATK** damage to the target 3 times.',
              'Self gains "Taunt" for **1 turn**.'
            ]
          },
          {
            name: 'Saiyan Roar',
            transforms: 'Surging Ki',
            type: 'Support',
            target: 'Self',
            energy: '60',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Gains "Anger" for **2 turns**.',
              'Gains "Taunt" for **2 turns**.',
              'Restores **15% HP** and **5 STA**.',
              'Protects self from the next incoming attack (nullifies all damage, does not trigger on evasion).',
              'For **2 turns**, **65%** chance to Block temporarily *upon receiving an attack*.'
            ]
          },
          {
            name: 'Protector of the Helpless',
            transforms: 'Cruelty Prevention',
            type: 'Support',
            target: 'All Allies in Range',
            energy: '60',
            cooldown: '3 turns',
            range: '5',
            effects: [
              'Can only be used as the first action of the turn.',
              'Stands by for the remainder of the turn.',
              '*If an ally within 5 panels is attacked by a melee attack (self excluded)*, the ally is saved from the attack.',
              'Standby ends after 3 saves or upon expiration.'
            ]
          },
          {
            name: 'Immeasurable Impact',
            transforms: 'Gut Punch',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '3 turns',
            range: '1',
            effects: [
              'Deals **600% ATK** precise damage to the target.',
              'Guaranteed to land.',
              'Inflicts "Stun" for **1 turn** *if this attack dealt more than 25% HP* (of the target\'s MAX HP).'
            ]
          },
          {
            name: 'Unfathomable Speed',
            transforms: 'Shocking Speed',
            type: 'Support',
            target: 'One Panel',
            energy: '20',
            cooldown: '2 turns',
            range: '9',
            effects: [
              'Locates self to the targeted panel.',
              'Ignores elevation.',
              '**+5% SPD** for **2 turns**.'
            ]
          }
        ],
        corePassive: {
          name: 'Unleashed Fury of the Fabled Super Saiyan',
          transforms: 'Righteous Fury of the Fabled Super Saiyan',
          effects: [
            'Reduces damage received by **5%**.',
            '**+20% ATK and MAG** for the rest of battle *if an ally dies* (*once only*, does not stack with base form).',
            '**+8% ATK and MAG** for the rest of battle *if Krillin dies* (*once only*, does not stack with base form).',
            'Gains **2% ULT** each time an attack is received (self only).'
          ]
        },
        passives: [
          {
            name: 'Transcendent Power to Overcome Evil',
            transforms: 'Transcendent Power to Overcome the Odds',
            effects: [
              '**+10% ATK and MAG** against Frieza.',
              'Fierce Swings gains a **20%** chance to apply "Taunt" to self for **1 turn**.',
              '*Upon receiving an attack*, **15%** chance to counter with **200% ATK** damage.',
              'All melee attacks gain a **15%** chance to inflict "Deep Bruise" for **2 turns**.'
            ]
          },
          {
            name: 'Pushed to the Limit',
            transforms: 'Last Ditch Effort',
            effects: [
              'Reduces damage received by **8%** *while below 40% HP*.',
              '**+1% ATK and MAG** *upon receiving an attack* (for the rest of battle, up to 15%).',
              '**+8% DEF and RES** *while below 30% HP*.'
            ]
          },
          {
            name: 'Clash on a Shattered World',
            transforms: 'Clash on a Broken Battlefield',
            effects: [
              '**+200% ATK and MAG** against obstacles.',
              '**+5% ATK and MAG** against "Galactic Invasion" enemies.',
              '**+1% EVA** for each turn passed from transformation entry turn (up to 10%).'
            ]
          },
          {
            name: 'One on One Battle',
            transforms: 'Focused on the Fight',
            effects: [
              'Immune to "Taunt".',
              '**+10% ATK and MAG**.',
              '**+3% ATK and MAG** per enemy defeated (up to 15%).',
              'Fierce Swings extends into itself (*once per turn*).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Final Kamehameha',
            transforms: 'Fatal Kamehameha',
            type: 'Ranged',
            target: 'All Enemies in 3-Wide Line',
            range: '12',
            cost: '100% ULT',
            effects: [
              'Self gains "Taunt" for **1 turn**.',
              'Stands by for **2 turns**.',
              'Becomes airborne for the duration of standby (cannot be grounded).',
              '*Upon receiving an attack in standby*, launches a beam 12 panels in the direction of the attacker, sweeping through a 3-panel-wide line.',
              'Deals **850% MAG** damage to all enemies caught in the line.',
              'Deals an additional **500% MAG** damage to any enemies in the line who are below **25% HP** (of their MAX HP).',
              'Standby ends *upon launching the Final Kamehameha or upon expiration*.'
            ]
          },
          {
            name: 'Last Chance to Change',
            transforms: 'Second Chance to Change',
            type: 'Support',
            target: 'All Enemies in Range',
            range: '5',
            cost: '100% ULT',
            effects: [
              '**-80% ATK and MAG** for **2 turns** to all enemies within 5 panels.'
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
      name: 'Catalyst of Awakening',
      partner: 'krillin',
      desc: "Of all the cruelties Frieza committed, the one Goku could not bear was Krillin's. His oldest friend — the boy he'd trained beside under Master Roshi, the man who had followed him into every impossible fight without the power to survive them — snuffed out in an instant, for sport. Something broke in Goku in that moment that had never broken before, and from the grief of it rose the Super Saiyan. He did not transform for the Saiyans, nor for glory, nor even for himself. He became a legend because Frieza took Krillin — and some things, even a heart as gentle as Goku's, cannot forgive.",
      abilities: [
        {
          name: 'Storm of Fury',
          grant: 'New Passive',
          effects: [
            'Gains "Anger" for **2 turns** *whenever an ally (excluding self) is damaged* (*once per 2 turns*).',
            'Transforms into "Goku (Enraged Super Saiyan)" (if not already transformed, for the rest of battle) *when Krillin is defeated* (*once only*).',
            '**+12% DEF and RES** (for the rest of battle) *when Krillin is defeated*.'
          ]
        }
      ]
    },
    {
      name: 'The Legend He Feared',
      partner: 'frieza',
      desc: "Frieza is everything Goku has ever stood against, given a throne and a smile — a tyrant who murders worlds for sport, who exterminated Goku's people, and who took Krillin's life without the faintest flicker of remorse. It was that final cruelty that broke something loose in the gentlest heart in the universe and lit the golden fire of legend. Goku fights him not for vengeance alone but to end the terror he embodies, to stand between this monster and everyone still drawing breath behind him. And when it is over and the tyrant lies broken, Goku does the one thing Frieza can neither understand nor forgive — he offers him mercy, because even now, even here, that is who Goku chooses to be.",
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
          name: 'Golden Bane of the Wicked',
          grant: 'New Passive',
          effects: [
            '**+8% ATK and MAG** against Frieza.',
            '**+5% ATK and MAG** against "Villain" enemies.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/goku(super-saiyan).png', default: true, rarity: 'common' },
    {
      name: 'Saiyan Armor',
      img: 'images/champion-images/costumes/goku(super-saiyan,saiyan-armor).jpg',
      effectName: 'Training in the Time Chamber',
      effect: '**+6% DEF and RES**.',
      rarity: 'rare'
    },
    {
      name: 'Daima',
      img: 'images/champion-images/costumes/goku(super-saiyan,daima).jpg',
      effectName: 'Returned Strength',
      effect: '**+5% ATK and MAG** after 5 turns pass from start of battle.',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Goku (Super Saiyan) enters the roster.' }
      ]
    }
  ]
};
