/* The Wasp — Champion data. Drawn by js/champion-sheet.js into champions/the-wasp.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['the-wasp'] = {
  slug: 'the-wasp',
  name: 'The Wasp',
  realName: 'Janet Van Dyne',
  role: 'Healer',
  universe: 'marvel',
  pronoun: 'her',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/the-wasp.jpg',
  theme: 'champion-the-wasp',
  bio: {
    tagline: "A brilliant heiress who gave Earth's Mightiest Heroes their very name, Janet van Dyne fights as the Wasp — the winged, stinging heart and soul of the Avengers.",
    paragraphs: [
      "Everyone underestimated Janet van Dyne, and one by one she proved every last one of them wrong. A glamorous heiress who first took up the fight to avenge her murdered father, she was written off in her early days as the team's socialite — all wit and fashion and flightiness — a hero no one thought to take seriously. But beneath the glamour was a spine of pure steel, and across the decades she grew into something none of them saw coming: not just a founding Avenger, but one of the finest leaders the team ever had, the chairwoman who held the line and turned back the Masters of Evil when the Avengers were at their lowest. She endured a marriage that nearly broke her and walked out the other side wholly her own woman, defined by no one but herself. Through it all she has remained the emotional core of Earth's Mightiest Heroes — the warmth that binds a room of clashing egos into a family, forever reinventing herself into more than anyone expected her to be.",
      'That reinvention is built on the science that changed her life. Infused with Pym particles, Janet can shrink to the size of an insect or tower as a giant in an instant, and at her smallest a pair of translucent wings unfurls to carry her through the air with darting, impossible speed. She strikes with the "wasp\'s sting" — bursts of bio-electric energy fired from her hands that punch far above her size — and fights with an aerial grace that makes her a maddening, near-untouchable target. But the particles were never what made her formidable. It\'s that a woman the world dismissed as ornamental became its fiercest protector, and taught a team of titans that the smallest of them could be its greatest heart.'
    ],
    quote: "A hundred years from now, when we're all dead and buried, there will be only two things that we're remembered for... what we did. And what we looked like. Our uniforms are as much a part of our legacy as anything we'll ever do."
  },
  stats: { maxHp: 6200, atk: 230, mag: 310, heal: 300, def: 70, res: 100, acc: 98, crit: 150, critRate: 25, spd: 119, eva: 35, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 12, regen: 3 },
  links: ['Marvel Universe', 'Hero', 'Human', 'Avengers', 'Tactical Mind', 'Heroes of New York', 'Elite Class'],
  tags: [
    'Airborne',
    'Interrupt',
    'Damage Over Time',
    'EN Drain',
    'STA Drain',
    'ATK Up',
    'DEF Up',
    'MAG Up',
    'RES Up',
    'SPD Up',
    'EVA Up',
    'ACC Up',
    'HEAL Up',
    'Healing',
    'Overhealth',
    'Affliction Boost',
    'Area of Effect',
    'Resource Refill',
    'STA Support',
    'ULT Generation',
    'Improved EN Gain',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'Veteran Avenger',
    effects: [
      '"Avengers" allies gain **+8% ATK and MAG** in battle.'
    ]
  },
  colors: {
    accent: '#eab308',
    leader: '#ca8a04',
    basic: '#fde047',
    special1: '#eab308',
    special2: '#0d9488',
    special3: '#92400e',
    special4: '#0f766e',
    reserveSpecial: '#eab308',
    corePassive: '#fef3c7',
    passive: '#fef9c3',
    reservePassive: '#0d9488',
    ultimatum: '#78350f',
    reserveUltimatum: '#92400e',
    synergy: '#f87171'
  },
  forms: [
    {
      id: 'base',
      name: 'The Wasp',
      kind: 'base',
      kit: {
        basic: {
          name: 'Size-Changing Combat',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **150% ATK** damage to the target.',
            '**20%** chance to inflict "Shock" on the target for **2 turns**.'
          ]
        },
        specials: [
          {
            name: 'Sting',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '8',
            effects: [
              'Deals **300% MAG** damage to the target.',
              '**50%** chance to inflict "Shock" on the target for **2 turns**.'
            ]
          },
          {
            name: 'Size Shift',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Shrinks down, increasing SPD and EVA by 20% for **2 turns**.',
              'Restores **4 STA**.'
            ]
          },
          {
            name: 'Stinging Surge',
            type: 'Support',
            target: 'One Ally',
            energy: '40',
            cooldown: '2 turns',
            range: '8',
            effects: [
              'Target gains **500% HEAL** in Overhealth for **2 turns**.',
              'Target loses **5 EN** and **1 STA**.'
            ]
          },
          {
            name: 'Particle Restoration',
            type: 'Support',
            target: 'One Ally',
            energy: '50',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Target restores **400% HEAL** in HP.',
              'Target restores **15 EN**.'
            ]
          },
          {
            name: 'Pym Particle Distribution',
            type: 'Support',
            target: 'One Ally',
            energy: '25',
            cooldown: '3 turns',
            range: '1',
            effects: [
              'Target grows in size, increasing ATK, DEF and RES by 10% for **2 turns**.'
            ]
          },
          {
            name: 'Wings of a Wasp',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Becomes airborne for **2 turns**.',
              'Gains **+20% HEAL** *while airborne*.'
            ]
          }
        ],
        corePassive: {
          name: 'Expert of Pym Particles and Bioenergy',
          effects: [
            'EN regen increased to **30% of MAX EN** per turn.',
            'Sting deals an additional **70% MAG** for each ally healed or granted overhealth since the last time it was used (up to 350%).',
            "Gains **8 EN** and **7% ULT** each time an ability (self only) restores an ally's HP or grants overhealth."
          ]
        },
        passives: [
          {
            name: 'Bio-Synthetic Wings',
            effects: [
              '**+5% SPD and ACC** *while airborne*.',
              '**+6% EVA** *while airborne*.'
            ]
          },
          {
            name: 'Empathetic Intellect',
            effects: [
              '**+20% HEAL** *when targeting an ally below 40% HP*.',
              'Reduces cooldown of Particle Restoration by **1 turn** *whenever 2 allies or more are below 50% HP* (*once per 3 turns*).'
            ]
          },
          {
            name: 'Combat Training',
            effects: [
              'Size-Changing Combat deals an additional **120% ATK** and guarantees "Shock" *if damaged by a melee attack within the last turn*.',
              'Sting infliction chance is increased by 20%.'
            ]
          },
          {
            name: 'Surge Model II',
            effects: [
              'Stinging Surge cooldown is reduced by **1 turn**.',
              'Stinging Surge applies **300% HEAL** less than usual and causes an extra **5 EN** loss.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Giant Stomp',
            type: 'Melee',
            target: 'One Panel + AoE (5 Panels)',
            range: '3',
            cost: '100% ULT',
            effects: [
              'Deals **100% MAG** damage to all enemies and obstacles within 5 panels of the targeted panel.',
              'Deals an additional **300% MAG** damage to obstacles.',
              'Enemies damaged by this attack lose **3 STA** and **30 EN**.',
              'Interrupts any standby and nullifies "Stealth" or "Invisible" for enemies damaged by this attack.'
            ]
          },
          {
            name: 'Avengers United',
            type: 'Support',
            target: 'All Allies',
            range: '7',
            cost: '100% ULT',
            effects: [
              '"Hero" allies within range restore **60 EN** and **8 STA**.',
              '"Avengers" allies within range restore **10% HP**.'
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
      name: 'Soul of the Avengers',
      partner: 'captain-america',
      desc: 'Janet gave the Avengers their name in their very first hour, and she has been their heart in every hour since — the warmth that binds a room of clashing titans into a family. In Steve she found her perfect counterweight: the spine to her soul, the discipline to her warmth, the one teammate who has carried the team as long and as faithfully as she has, and the one whose trust in her leadership never once wavered.',
      abilities: [
        {
          name: 'Starry Surge',
          grant: 'Upgraded Special',
          note: 'Overrides **Stinging Surge**',
          type: 'Support',
          target: 'One Ally',
          energy: '40',
          cooldown: '2 turns',
          range: '8',
          effects: [
            'Target gains **550% HEAL** in Overhealth for **2 turns**.'
          ]
        }
      ]
    },
    {
      name: 'Old Money, Old Friends',
      partner: 'iron-man',
      desc: "From that first gathering in Tony Stark's own mansion, Janet and Iron Man have been two of the pillars the Avengers were built upon — a pair of glamorous, quick-witted socialites who traded the ballroom for the battlefield and never lost the sparkle doing it. Beneath the easy banter runs the deep, unshakable trust of two people who were there when it all began, and have defended what they built together ever since.",
      abilities: [
        {
          name: 'Surge: STARK Model',
          grant: 'New Passive',
          effects: [
            'Overhealth provided by Stinging Surge lasts an additional turn.',
            'Can receive buffs granted to "Stark Industries" allies (including Leader Abilities).'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/the-wasp.jpg', default: true, rarity: 'common' },
    {
      name: 'Uncanny',
      img: 'images/champion-images/costumes/the-wasp(uncanny).jpg',
      effectName: 'Enhanced Sight',
      effect: '**+4% HEAL and MAG**.',
      rarity: 'uncommon'
    },
    {
      name: 'Classic',
      img: 'images/champion-images/costumes/the-wasp(classic).jpg',
      effectName: 'Legacy of Pym',
      effect: '"Ant-Man" gains **+7% ATK and MAG**.',
      rarity: 'rare'
    },
    {
      name: "Earth's Mightiest Heroes",
      img: 'images/champion-images/costumes/the-wasp(emh).jpg',
      effectName: 'Forever Fight as One',
      effect: '**+5% ATK and MAG** to "Avengers" allies.',
      rarity: 'epic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'The Wasp enters the roster.' }
      ]
    }
  ]
};
