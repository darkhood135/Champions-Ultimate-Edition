/* Krillin — Champion data. Drawn by js/champion-sheet.js into champions/krillin.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['krillin'] = {
  slug: 'krillin',
  name: 'Krillin',
  realName: 'Krillin',
  role: 'Breaker',
  universe: 'dragon-ball',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/krillin.jpg',
  theme: 'champion-krillin',
  bio: {
    tagline: "Goku's oldest and dearest friend, and the strongest ordinary human ever to walk the Earth, Krillin has spent a lifetime throwing himself into battles far beyond him — and never once backing down.",
    paragraphs: [
      "Krillin's whole life is a testament to the courage it takes to be outmatched and fight anyway. He began as a scheming little monk who came to train under Master Roshi alongside a strange boy named Goku, and what started as rivalry became the truest friendship either would ever know — the anchor around which his entire life would turn. As the world grew stranger and its threats grew into Saiyans, Namekians, androids, and gods, Krillin remained what he had always been: a human being, the very finest one the martial arts ever produced, and hopelessly outclassed by nearly everything he faced. That is exactly what makes him heroic. He has never had the power of his god-touched friends, and he has known it every time he stepped forward regardless — into fights he could not win, against monsters who could end him with a thought, because the people he loved needed someone to stand there. He has paid the ultimate price for that loyalty more than once, dying so that others might live and being called back by the Dragon Balls to do it all again. And in the end he did the wisest thing any of them ever managed: he set the fighting down, married a woman who was once his enemy, raised a daughter, and built a happy, ordinary life — finding the peace that all the warrior-gods around him chase and so rarely catch.",
      'For all that he stands in the shadow of titans, Krillin is a warrior of genuine mastery. A disciple of the Turtle School, he commands strength, speed, and skill far beyond any ordinary person, and wields his ki with a precision the brawlers around him never bother to learn — loosing the Kamehameha, blinding foes with the Solar Flare, and above all spinning the Destructo Disc, a razor-thin blade of pure energy sharp enough to cut clean through enemies many times his better. Where raw power fails him, wit and technique carry him, turning cleverness into a weapon that has threatened beings who should have been leagues beyond his reach. But his power level was never the measure of Krillin. It was his heart — the ordinary man who kept standing shoulder to shoulder with legends, refused to run when running would have been only sensible, and earned, through sheer courage and loyalty, a place among the mightiest heroes the world has ever known.'
    ],
    quote: "Even if I'm totally outclassed, I can't just sit here and do nothing!"
  },
  stats: { maxHp: 4800, atk: 290, mag: 340, heal: 0, def: 70, res: 140, acc: 99, crit: 200, critRate: 35, spd: 115, eva: 40, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 10, regen: 4 },
  links: ['Dragon Ball Universe', 'Hero', 'Human', 'Z Fighters', 'Tactical Mind', 'Law Enforcement'],
  tags: [
    'ACC Down',
    'Stun',
    'ATK Up',
    'MAG Up',
    'DEF Up',
    'SPD Up',
    'EVA Up',
    'Affliction Boost',
    'Area of Effect',
    'Line Ability',
    'Item Spawn',
    'ULT Generation',
    'Resource Refill',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'Breaking Past the Limits',
    effects: [
      '"Human" allies gain **+8% ATK and MAG** in battle.'
    ]
  },
  colors: {
    accent: '#f97316',
    leader: '#e8590c',
    basic: '#fb923c',
    special1: '#9a3412',
    special2: '#eab308',
    special3: '#1e40af',
    special4: '#4d7c0f',
    reserveSpecial: '#e8590c',
    corePassive: '#f0d6b8',
    passive: '#92400e',
    reservePassive: '#1e40af',
    ultimatum: '#a16207',
    reserveUltimatum: '#a16207',
    synergy: '#fb923c'
  },
  forms: [
    {
      id: 'base',
      name: 'Krillin',
      kind: 'base',
      kit: {
        basic: {
          name: 'Rapid Attack',
          type: 'Ranged',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '10',
          effects: [
            'Deals **150% ATK** damage to the target.'
          ]
        },
        specials: [
          {
            name: 'Destructo Disc',
            type: 'Ranged',
            target: 'All Enemies in 3-Wide Line',
            energy: '60',
            cooldown: '3 turns',
            range: '15',
            effects: [
              'Launches a disc 15 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
              'Deals **380% MAG** damage to all enemies caught in the line.',
              'Deals an additional **500% MAG** damage to obstacles.'
            ]
          },
          {
            name: 'Solar Flare',
            type: 'Ranged',
            target: 'All Enemies in 3-Wide Line',
            energy: '50',
            cooldown: '4 turns',
            range: '3',
            effects: [
              'Hits all enemies 3 panels ahead and 3 panels wide in a chosen direction.',
              'Inflicts "Blindness" on all enemies in range for **2 turns**.',
              'Deals **50% MAG** damage to all enemies in range.',
              '**20%** chance to inflict "Stun" on any enemy damaged by this attack for **1 turn**.',
              '+30% to infliction chances for this attack *if the enemy in question is above 50% HP*.'
            ]
          },
          {
            name: 'Fearful Warm-Up',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Restores **80 EN**.',
              '**+15% EVA** for **2 turns**.'
            ]
          },
          {
            name: 'Senzu Bean',
            type: 'Support',
            target: 'One Ally',
            energy: '10',
            cooldown: '9 turns',
            range: '5',
            effects: [
              'Grants a Senzu Bean item to the targeted ally.'
            ]
          },
          {
            name: 'Double Tsuihikidan',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '50',
            cooldown: '3 turns',
            range: '8',
            effects: [
              'Deals **600% MAG** damage to the target after 1 turn passes (homing: strikes the target wherever it is).'
            ]
          },
          {
            name: 'Aerial Kamehameha',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '40',
            cooldown: '3 turns',
            range: '8',
            effects: [
              'Deals **400% MAG** damage to the target.',
              'Deals **200% MAG** damage to any other enemies within 1 panel of the target *if the attack lands*.'
            ]
          }
        ],
        corePassive: {
          name: 'Teachings of the Turtle School',
          effects: [
            '**+10% MAG** and **+5% EVA** *when Goku or Goku (Super Saiyan) is an ally*.',
            'Dealing damage has a **30%** chance to reduce the cooldown of Solar Flare by **1 turn** (*once per ability*).',
            'Gains a "Senzu Bean" item at the start of battle (*once only*).',
            'Gains **2% ULT** each time one of his attacks lands (*once per ability*).'
          ]
        },
        passives: [
          {
            name: 'Fighting Despite Hesitations',
            effects: [
              '**+10%** ATK and MAG.',
              '+5% to infliction chances for **1 turn** *when an enemy is within 5 panels at the start of the turn*.'
            ]
          },
          {
            name: 'Strike at the Opening',
            effects: [
              'Solar Flare cooldown is reduced by **1 turn** *whenever an ally (self excluded) deals damage to an enemy with "Blindness"* (*once per Solar Flare cast*).',
              'Solar Flare is made available immediately *whenever an ally uses an ULTIMATUM*.'
            ]
          },
          {
            name: 'Trusted Friend',
            effects: [
              'All allies gain "Anger" for **2 turns** *upon defeat* (*once only*).',
              '**+10% MAG** *when attacking an enemy an ally damaged within the past turn*.'
            ]
          },
          {
            name: 'Prepared for the Worst',
            effects: [
              'Senzu Bean cooldown is reduced by **2 turns**.',
              '**+4% EVA** per defeated ally (excludes summons, must remain defeated).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Supreme Solar Flare',
            type: 'Ranged',
            target: 'All Enemies in 5-Wide Line',
            range: '4',
            cost: '100% ULT',
            effects: [
              'Hits all enemies 4 panels ahead and 5 panels wide in a chosen direction.',
              'Inflicts "Stun" and "Blindness" on all enemies in range for **2 turns**.',
              'Deals **150% MAG** damage to all enemies in range.'
            ]
          },
          {
            name: 'Stash of Senzus',
            type: 'Support',
            target: 'All Allies',
            range: '20',
            cost: '100% ULT',
            effects: [
              'Grants a Senzu Bean item to 2 random allies in range (cannot be the same ally twice, cannot be self).'
            ]
          }
        ]
      }
    }
  ],
  summons: [],
  items: ['senzu-bean'],
  synergies: [
    {
      name: 'Catalyst of Awakening',
      partner: 'goku(super-saiyan)',
      desc: "Krillin never wielded a fraction of Goku's power, and yet on Namek he changed the course of the universe all the same — not through any blow he struck, but through the life he lost. When Frieza murdered him before Goku's eyes, the grief and rage of it shattered something in his oldest friend and lit the golden fire of the first Super Saiyan in a thousand years. It is a bitter sort of legacy, that his death should be the spark for a legend. But it speaks to what Krillin always was to Goku: that of everyone in all the universe, it was the loss of him that drove the gentlest heart alive past its breaking point — because there was no one Goku loved, or would avenge, more fiercely.",
      abilities: [
        {
          name: 'Fearless Warm-Up',
          grant: 'Upgraded Special',
          note: 'Overrides **Fearful Warm-Up**',
          type: 'Support',
          target: 'Self',
          energy: '20',
          cooldown: '3 turns',
          range: 'N/A',
          effects: [
            'Restores **120 EN** and **3 STA**.',
            '**+15% EVA** for **2 turns**.'
          ]
        },
        {
          name: 'Amazement at the Incarnate Super Saiyan',
          grant: 'New Passive',
          effects: [
            '**+3% MAG** per "Saiyan" or "Z Fighters" ally on the battlefield.',
            '**+5% EVA** for **1 turn** *whenever Goku damages an enemy* (*once per turn*).'
          ]
        }
      ]
    },
    {
      name: 'Best Buddies of the Turtle School',
      partner: 'goku',
      desc: "Everything Krillin became began the day a strange, impossibly strong boy turned up to train under Master Roshi beside him. What started as rivalry between two young students grew into the deepest friendship of his life — decades of tournaments, adventures, and battles fought back to back. Goku is the reason Krillin kept getting stronger, the reason he keeps throwing himself into fights he has no business surviving, and the mark he's always cheerfully measured himself against. Through every death and every impossible stand, that bond has never once wavered: brothers in all but blood, forged in the same dojo and tempered by a lifetime side by side.",
      abilities: [
        {
          name: 'Turtle School Kamehameha',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Goku', cost: '50 EN' }, { who: 'Krillin', cost: '50 EN' }],
          type: 'Ranged',
          target: 'All Enemies in 3-Wide Line',
          cooldown: '6 turns',
          range: '10',
          effects: [
            'Goku repositions himself adjacent to Krillin.',
            'Goku and Krillin launch a beam 10 panels in any chosen direction from Krillin, sweeping through a 3-panel-wide line.',
            'Goku and Krillin each deal **300% MAG** damage to all enemies caught in the line.'
          ]
        }
      ]
    },
    {
      name: 'Mercy for Another',
      partner: 'vegeta',
      desc: 'Krillin held the blade that could have ended Vegeta. Bloodied and beaten, the Saiyan prince lay helpless after the battle for Earth, and every reason in the world said to finish him — the monster had slaughtered their friends without a flicker of remorse. But Goku asked him to stay his hand, and Krillin, against his own better judgment, chose mercy and let the prince crawl away to live. He has never been entirely sure he did the right thing, and Vegeta has given him cause to doubt it many times since. Yet some quiet part of Krillin holds to it still — that sparing a life, even one like that, was worth the risk of whatever it might someday become.',
      abilities: [
        {
          name: 'Undeserved Mercy',
          grant: 'New Passive',
          effects: [
            '**+7% MAG** *when targeting an enemy below 50% HP*.',
            'Inflicts "Stun" for **2 turns** on an enemy *if dealing damage to them caused them to go below 30% HP* (of their MAX HP, *once per enemy*).'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/krillin.jpg', default: true, rarity: 'common' },
    {
      name: 'Tattered',
      img: 'images/champion-images/costumes/krillin(tattered).jpg',
      effectName: 'No Backing Down Now',
      effect: '**+5% ATK and MAG** *while below 70% HP*',
      rarity: 'uncommon'
    },
    {
      name: 'Police',
      img: 'images/champion-images/costumes/krillin(police).jpg',
      effectName: 'Calling for Backup',
      effect: '**+5% ATK and MAG** to "Law Enforcement" allies (self excluded)',
      rarity: 'rare'
    },
    {
      name: 'Saiyan Armor',
      img: 'images/champion-images/costumes/krillin(saiyan-armor).jpg',
      effectName: 'Flexible Gear',
      effect: '**+3%** SPD and DEF',
      rarity: 'epic'
    },
    {
      name: 'Classic',
      img: 'images/champion-images/costumes/krillin(classic).jpg',
      effectName: 'The Old Days',
      effect: '**+2% EVA**, can receive buffs granted to "Echo of the Past" allies (including Leader Abilities)',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Krillin enters the roster.' }
      ]
    }
  ]
};
