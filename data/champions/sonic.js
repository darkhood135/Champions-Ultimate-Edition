/* Sonic — Champion data. Drawn by js/champion-sheet.js into champions/sonic.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['sonic'] = {
  slug: 'sonic',
  name: 'Sonic',
  realName: 'Sonic the Hedgehog',
  role: 'Striker',
  universe: 'sonic-the-hedgehog',
  pronoun: 'his',
  release: { version: 'v1.4.0', date: '2027-08-28' },
  portrait: 'images/champion-images/sonic.jpg',
  theme: 'champion-sonic',
  bio: {
    tagline: 'Free as the wind and twice as fast, Sonic the Hedgehog races across the world as its legendary blue blur — the fastest thing alive, and the one hero Dr. Eggman has never managed to stop.',
    paragraphs: [
      'Sonic answers to no one but the road ahead of him. A blue hedgehog with no home but wherever he happens to be running, he lives by a creed as simple as it is unshakable: go where you want, do what you know is right, and never let anyone take that freedom away — from you or from anyone else. It’s that last part that made him a hero. When the brilliant, egomaniacal Dr. Eggman began sealing the creatures of the world inside his robot army and paving its forests into factories, Sonic tore through the machines, set the animals free, and has been dismantling every scheme the doctor has dreamed up ever since. To most, he is cocky, impatient, and impossible to pin down — quick with a grin, a taunt, and a thumbs-up, and bored stiff by anything that asks him to slow down. But the swagger hides a fiercely loyal heart. He never leaves a friend behind, from Tails, the little brother who idolizes him, to Knuckles and Amy, and he has a habit of offering a second chance to the very rivals who came to bring him down. For all his love of the open road, he has never once failed to turn around when someone needed him.',
      'His speed is the stuff of legend. Sonic breaks the sound barrier at a sprint, races up walls and around loops without breaking stride, and reacts fast enough to slip through a storm of fire as though it were standing still. He fights the way he runs: curling into a whirling ball of razor-sharp quills, he launches into a spin dash that shreds steel, and his homing attack carries him from foe to foe without his feet ever touching the ground. Gather all seven Chaos Emeralds, and their power transforms him into Super Sonic: blazing gold, untouchable, and fast enough to fly through the void of space. The one thing he has never learned to outrun is deep water, and he will happily insist to anyone who asks that he simply doesn’t need to. Speed isn’t a power to him so much as who he is. He runs for the joy of it: the wind, the open road, the next horizon. Every machine he wrecks and every cage he breaks open keeps the same promise: no one stays locked away while there’s still a blue blur on the horizon.'
    ],
    quote: "Every world has its end. I know that's kind of sad, but... That's why we gotta live life to the fullest in the time we have. At least, that's what I figure."
  },
  stats: { maxHp: 7200, atk: 330, mag: 120, heal: 0, def: 120, res: 80, acc: 99, crit: 150, critRate: 20, spd: 131, eva: 30, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 10, regen: 3 },
  links: [
    'Sonic the Hedgehog',
    'Hero',
    'Anchors of Hope',
    'Hedgehog',
    'Team Sonic',
    'Supreme Power',
    'Transformation Boost',
    'Comedic Genius',
    'Immeasurable Speed',
    'Golden Warriors'
  ],
  tags: [
    'Self-Reposition',
    'Elevation Bypass',
    'Airborne',
    'Evasion',
    'Cleanse',
    'Damage Reduction',
    'Auto-Block',
    'DEF Down',
    'ACC Down',
    'Forced Target',
    'ATK Up',
    'DEF Up',
    'MAG Up',
    'RES Up',
    'SPD Up',
    'EVA Up',
    'ACC Up',
    'Healing',
    'Transformation',
    'Area of Effect',
    'Line Ability',
    'Multi-Hit',
    'Guaranteed Hit',
    'Item Spawn',
    'ULT Generation',
    'Resource Refill',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'The Blue Blur',
    effects: [
      '"Team Sonic", "Hedgehog" or "Immeasurable Speed" allies gain **+10% ATK** and **+6% SPD** in battle.',
      '"Team Sonic" allies gain **+10% MAX HP** and **+8% MAG** in battle.'
    ]
  },
  colors: {
    accent: '#3b8cff',
    leader: '#a16207',
    basic: '#93c5fd',
    special1: '#2f7cf6',
    special2: '#1d4ed8',
    special3: '#16a34a',
    special4: '#dc2626',
    reserveSpecial: '#3b8cff',
    corePassive: '#dbeafe',
    passive: '#dbeafe',
    reservePassive: '#93c5fd',
    ultimatum: '#1e3a8a',
    reserveUltimatum: '#dc2626'
  },
  forms: [
    {
      id: 'base',
      name: 'Sonic',
      kind: 'base',
      tagline: 'The blue blur at full sprint — the fastest thing alive, running on nothing but his own two feet, a cocky grin, and a heart that never leaves a friend behind.',
      kit: {
        basic: {
          name: 'Swift Beatdown',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '3',
          effects: [
            'Deals **160% ATK** damage to the target.',
            'Self gains **+4% SPD** for **2 turns**.'
          ]
        },
        specials: [
          {
            name: 'Homing Attack',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '6',
            effects: [
              'Deals **380% ATK** damage to the target.',
              'Guaranteed to land.',
              'Self gains **+8% ATK** for **2 turns**.'
            ]
          },
          {
            name: 'Spin Dash',
            type: 'Melee',
            target: 'All Enemies in 1-Wide Line',
            energy: '50',
            cooldown: '4 turns',
            range: '8 panels (chosen direction)',
            effects: [
              'Dashes 8 panels in any chosen direction from self, sweeping through a 1-panel-wide line (relocating self to the final panel).',
              'Ignores elevation and gaps.',
              'Deals **380% ATK** damage to all enemies caught in the line.',
              'Nullifies any counters received *while dashing*.'
            ]
          },
          {
            name: 'Blue Blitz',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '3 turns',
            range: '5',
            effects: [
              'Deals **600% ATK** damage to the target.',
              'Inflicts "Bruise" for **2 turns** to the target.',
              'Self gains **+6% SPD** for **2 turns**.'
            ]
          },
          {
            name: 'Boost',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Reduces all cooldowns by **1 turn** (this ability excluded).',
              '**+50% SPD** for **1 turn**.'
            ]
          },
          {
            name: 'Finger Wag',
            type: 'Support',
            target: 'One Enemy',
            energy: '20',
            cooldown: '3 turns',
            range: '6',
            effects: [
              'Inflicts "Retribution" and "Predictable" for **2 turns** to the target.',
              'Self restores **30 EN** the first time the target uses an ability on self during this effect.'
            ]
          },
          {
            name: 'Drop Dash',
            type: 'Melee',
            target: 'One Panel',
            energy: '30',
            cooldown: '2 turns',
            range: '8',
            effects: [
              'Relocates self to the targeted panel, ignoring elevation.',
              'Deals **280% ATK** damage to all enemies within 2 panels of the landing panel.'
            ]
          }
        ],
        corePassive: {
          name: 'Fastest Thing Alive',
          effects: [
            '**+15% EVA** *while above 80% HP*.',
            'Ignores elevation differences *when moving*.',
            'Gains a "Chaos Emerald" item every 3 turns in battle (not *while transformed*).',
            'Cannot gain ULT passively.',
            '*If Super Sonic is slotted*, ULT equals 1/7 (≈14.3%) per "Chaos Emerald" item held by self and allies, reaching 100% at 7.',
            'Gains **6% ULT** *whenever evading an attack* (*once per ability received*) *if Gotta Go Fast is slotted*.'
          ]
        },
        passives: [
          {
            name: 'Blue Guardian of Nature',
            effects: [
              '**+10% DEF and RES**.',
              '**50%** chance for allies (self excluded) within 3 panels to restore **10 EN** *whenever self receives or evades an attack* (*once per received ability*).'
            ]
          },
          {
            name: 'Beyond the Speed of Sound',
            effects: [
              '**30%** chance to evade attacks guaranteed to land.',
              '**+2% SPD** *upon evading an attack* (for the rest of battle, up to 10%).'
            ]
          },
          {
            name: 'Scattered Rings',
            effects: [
              '**40%** chance for allies (self excluded) within 3 panels to restore **6% HP** (of their MAX HP) *whenever self receives an attack*.',
              'Restores **6% HP** (of MAX HP) *whenever receiving an item*.'
            ]
          },
          {
            name: 'Rebellion Against Robotnik',
            effects: [
              '**+8% DEF and RES** to "Team Sonic" allies.',
              '**+5% EVA** to "Hedgehog" allies (self excluded).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Super Sonic',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'Can only be used *while self and allies hold 7 "Chaos Emerald" items*.',
              'Transforms into Super Sonic for **3 turns**.',
              'All "Chaos Emerald" items held by self and allies are destroyed.'
            ]
          },
          {
            name: 'Gotta Go Fast',
            type: 'Support',
            target: 'All Allies',
            range: '16',
            cost: '100% ULT',
            effects: [
              'Grants "Overflow", "Determination" and "Acceleration" to all allies in range for **3 turns**.'
            ]
          }
        ]
      }
    },
    {
      id: 'super',
      name: 'Super Sonic',
      short: 'Super',
      kind: 'transformation',
      tagline: 'The seven Chaos Emeralds answer his heart and set him ablaze in gold, eyes burning red, as Sonic takes to the air untouchable and unstoppable, every ounce of their power his for the moments the world can’t afford for him to lose.',
      portrait: 'images/champion-images/transformations/sonic(super).jpg',
      theme: 'champion-sonic-super',
      colors: {
        accent: '#fde047',
        basic: '#fef08a',
        special1: '#facc15',
        special2: '#eab308',
        special3: '#ca8a04',
        special4: '#a16207',
        reserveSpecial: '#fbbf24',
        corePassive: '#fef3c7',
        passive: '#fef3c7',
        reservePassive: '#fef3c7',
        ultimatum: '#b91c1c'
      },
      statChanges: { atk: 100, mag: 150, def: 80, res: 80, spd: 9, eva: -30 },
      kit: {
        basic: {
          name: 'Sustained Beatdown',
          transforms: 'Swift Beatdown',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '3',
          effects: [
            'Deals **160% ATK** damage to the target twice.',
            'Self gains **+6% SPD** for **2 turns**.'
          ]
        },
        specials: [
          {
            name: 'Chaos Energy',
            transforms: 'Homing Attack',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '1 turn',
            range: '6',
            effects: [
              'Deals **300% ATK** damage and **140% MAG** damage to the target.',
              'Guaranteed to land.',
              'Self gains **+6% ATK** for **2 turns**.'
            ]
          },
          {
            name: 'Instantaneous Zip',
            transforms: 'Spin Dash',
            type: 'Melee',
            target: 'All Enemies in 3-Wide Line',
            energy: '40',
            cooldown: '2 turns',
            range: '8 panels (chosen direction)',
            effects: [
              'Dashes 8 panels in any chosen direction from self, sweeping through a 3-panel-wide line (relocating self to the final panel).',
              'Ignores elevation and gaps.',
              'Deals **500% ATK** damage to all enemies caught in the line.',
              'Nullifies any counters received *while dashing*.'
            ]
          },
          {
            name: 'Golden Barrage',
            transforms: 'Blue Blitz',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '3 turns',
            range: '5',
            effects: [
              'Deals **500% ATK** damage to the target twice.',
              'Inflicts "Deep Bruise" for **2 turns** to the target.',
              'Self gains **+6% SPD** for **2 turns**.'
            ]
          },
          {
            name: 'Radiating Aura',
            transforms: 'Boost',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              '**+50% SPD, DEF and RES** for **1 turn**.',
              'Removes all stat debuffs on self (status effect or otherwise).'
            ]
          },
          {
            name: 'Taunting Challenge',
            transforms: 'Finger Wag',
            type: 'Support',
            target: 'One Enemy',
            energy: '20',
            cooldown: '3 turns',
            range: '6',
            effects: [
              'Inflicts "Anxiety", "Retribution" and "Disorient" for **2 turns** to the target.',
              'Self restores **30 EN** the first time the target uses an ability on self during this effect.'
            ]
          },
          {
            name: 'Super Slam',
            transforms: 'Drop Dash',
            type: 'Melee',
            target: 'One Panel',
            energy: '30',
            cooldown: '2 turns',
            range: '8',
            effects: [
              'Relocates self to the targeted panel, ignoring elevation.',
              'Deals **400% ATK** damage to all enemies within 2 panels of the landing panel.'
            ]
          }
        ],
        corePassive: {
          name: 'Strongest Thing Alive',
          transforms: 'Fastest Thing Alive',
          effects: [
            'Airborne indefinitely (cannot be grounded whatsoever).',
            'Reduces damage received by **50%** for **1 turn** *upon transforming*.',
            '**+10% DEF and RES** to all allies (self excluded).',
            'Gains **100% ULT** *upon defeating an enemy* (*once per battle*).',
            'ULT is set to 0% *upon detransforming* (regardless of ULT gained *while transformed*).'
          ]
        },
        passives: [
          {
            name: 'Golden Guardian of Nature',
            transforms: 'Blue Guardian of Nature',
            effects: [
              '**50%** chance to Auto-Block each received ability.',
              '**50%** chance for allies (self excluded) within 3 panels to restore **10 EN** *whenever self receives or evades an attack* (*once per received ability*).'
            ]
          },
          {
            name: 'Beyond the Limits of Power',
            transforms: 'Beyond the Speed of Sound',
            effects: [
              'Reduces damage received by **30%** *when receiving attacks guaranteed to land*.',
              '**+2% ATK** for **3 turns** *upon receiving an attack* (*once per received ability*).'
            ]
          },
          {
            name: 'Countdown to Normalcy',
            transforms: 'Scattered Rings',
            effects: [
              'Extends transformation by **1 turn** *upon defeating an enemy* (*once per battle*).',
              'Restores **60 EN** *upon detransforming from this form*.'
            ]
          },
          {
            name: 'Animals Preventing Destruction',
            transforms: 'Rebellion Against Robotnik',
            effects: [
              '**+15% DEF and RES** to "Team Sonic" allies.',
              '**+8% EVA** to "Hedgehog" allies (self excluded).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Undefeatable',
            transforms: 'Super Sonic',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'Restores **60 EN** and **10 STA**.',
              'Gains "Impenetrable" for **1 turn**.'
            ]
          }
        ]
      }
    }
  ],
  summons: [],
  items: ['chaos-emerald'],
  synergies: [
    {
      name: 'Faker',
      partner: 'shadow',
      desc: 'Shadow showed up wearing Sonic’s silhouette and a chip on his shoulder the size of the ARK, and Sonic has called him a faker ever since, mostly because nothing gets under Shadow’s skin faster. To Sonic he’s the best race there is: the only one who can keep up, the only one who never holds back, and the only rival who takes every loss as personally as Sonic takes every win lightly. Sonic has never needed Shadow to like him. He’s seen what Shadow fights for and what it cost him, and that’s enough. So when the world is on the line and the Emeralds start to glow, Sonic doesn’t wait to be asked. He flashes a grin, holds out a hand, and trusts the grumbling hedgehog beside him to burn just as bright.',
      abilities: [
        {
          name: 'Black and Blue',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Sonic', cost: '40 EN' }, { who: 'Shadow', cost: '40 EN' }],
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
            'Transforms into Super Sonic for **3 turns** *whenever Shadow transforms into Super Shadow* (Super Sonic must be slotted).',
            'Does not gain the **50% damage** reduction from Strongest Thing Alive *when transforming this way*.',
            '**+5% ATK and MAG** to Shadow.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [
    { partner: 'the-flash', name: 'Why We Run' },
    { partner: 'goku(super-saiyan)', name: 'Two Shades of Gold' },
    { partner: 'goku', name: 'Friends at First Fight' },
    { partner: 'frieza', name: 'Every Cage Broken' },
    { partner: 'the-summoner', name: 'Live and Learn' }
  ],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/sonic.jpg', default: true, rarity: 'common' },
    {
      name: 'Entwined',
      img: 'images/champion-images/costumes/sonic(modern).jpg',
      effectName: 'A Bigger World to Explore',
      effect: '**+2 MAX STA**.',
      rarity: 'rare'
    },
    {
      name: 'Boom',
      img: 'images/champion-images/costumes/sonic(boom).jpg',
      effectName: 'Hilarious Antics',
      effect: '**+3% ACC and SPD** to "Comedic Genius" allies.',
      rarity: 'rare'
    },
    {
      name: 'The Black Knight',
      img: 'images/champion-images/costumes/sonic(the-black-knight).jpg',
      effectName: 'Chosen One',
      effect: 'Can receive buffs granted to "Figures of Prophecy" allies (including Leader Abilities).',
      rarity: 'epic'
    },
    {
      name: 'Cinematic',
      img: 'images/champion-images/costumes/sonic(cinematic).jpg',
      effectName: 'Best Buddies',
      effect: '**+5% ATK and MAG** to "Human" allies.',
      rarity: 'legendary'
    },
    {
      name: 'Werehog',
      img: 'images/champion-images/costumes/sonic(werehog).jpg',
      effectName: 'Stretching Limbs',
      effect: '+1 range to all applicable abilities, can receive buffs granted to "Monster" allies (including Leader Abilities).',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.4.0',
      date: '2027-08-28',
      changes: [
        { type: 'release', text: 'Sonic enters the roster.' }
      ]
    }
  ]
};
