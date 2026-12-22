/* The Punisher — Champion data. Drawn by js/champion-sheet.js into champions/the-punisher.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['the-punisher'] = {
  slug: 'the-punisher',
  name: 'The Punisher',
  realName: 'Francis Castle',
  role: 'Striker',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.1.0', date: '2027-05-28' },
  portrait: 'images/champion-images/the-punisher.jpg',
  theme: 'champion-the-punisher',
  bio: {
    tagline: 'A decorated combat veteran whose wife and children were slaughtered before his eyes, Frank Castle wages a one-man war of retribution against the guilty as the Punisher.',
    paragraphs: [
      'The man Frank Castle used to be died in a park in New York alongside his family, and what walked away has been fighting a war ever since. A devoted soldier and father, Castle came home from combat only to watch his wife and two children gunned down before him, casualties of a mob execution they were never meant to witness — and when the courts and the corrupt let the killers walk, he decided the guilty would answer to him instead. He is not a hero, and he has never once pretended to be. Where other men in masks fight to save and to protect, the Punisher fights to punish; his war is grief with a trigger, a cold and total certainty that some people forfeit the right to draw breath and that he is the one left to collect. It is a campaign without victory or end — the criminal world is bottomless — and Frank knows it, because the war was never truly about winning. It is the only thing tethering a dead man to the earth. Yet even in the depths of it he holds one absolute line: the innocent are never his to harm, and he would die before he crossed it.',
      "He does all of this without a shred of superhuman power. What Frank Castle has instead is the training of an elite soldier honed to a razor's edge and a discipline that borders on the inhuman — a master of every firearm and blade, an expert in tactics, demolitions, and the patient cruelty of guerrilla war. He plans for everything, breaks under nothing, and drives a body held together by scar tissue and sheer will through wounds that would stop any ordinary man. It is exactly that ordinariness that makes him terrifying: no serum, no birthright, just a man who turned a lifetime of soldiering and a bottomless well of grief into the single most relentless weapon a criminal will ever face. The guilty do not fear the Punisher because he is stronger than them. They fear him because he is already dead, he cannot be reasoned with, and he is coming."
    ],
    quote: "These men believe they are agents of death. The terrorists think that they bring war. But they don't know how long I've spent in the company of death and war. They don't know... death and war are my allies."
  },
  stats: { maxHp: 8200, atk: 230, mag: 370, heal: 0, def: 90, res: 160, acc: 99, crit: 150, critRate: 30, spd: 105, eva: 5, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 8, regen: 1 },
  links: ['Marvel Universe', 'Anti-Hero', 'Human', 'Tactical Mind', 'Firearm Expert', 'Street Level'],
  tags: [
    'Damage Over Time',
    'ATK Up',
    'MAG Up',
    'CRIT Up',
    'DEF Up',
    'RES Up',
    'Healing',
    'Multi-Hit',
    'Area of Effect',
    'Resource Refill',
    'ULT Generation',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'Flag to Cleanse the Filth',
    effects: [
      '"Anti-Hero" allies gain **+18% MAG** in battle.'
    ]
  },
  colors: {
    accent: '#e8e4da',
    leader: '#fce8e8',
    basic: '#e8e4da',
    special1: '#3d3126',
    special2: '#d8d5cc',
    special3: '#5c3a1e',
    special4: '#c8d8e8',
    reserveSpecial: '#5a5a62',
    corePassive: '#c8c5bc',
    passive: '#e8e4da',
    reservePassive: '#a09880',
    ultimatum: '#ffe8e8',
    reserveUltimatum: '#8b0000',
    synergy: '#9dc4e0'
  },
  forms: [
    {
      id: 'base',
      name: 'The Punisher',
      kind: 'base',
      kit: {
        basic: {
          name: 'Slashing Blade',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **160% ATK** damage to the target.',
            'Inflicts "Bleed" for **1 turn** to the target.',
            '**+10% MAG** for **1 turn**.'
          ]
        },
        specials: [
          {
            name: 'Deliverance',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '40',
            cooldown: '3 turns',
            range: '7',
            effects: [
              'Deals **600% MAG** damage to the target.',
              'Deals **80% less MAG damage** for each additional panel of distance from the target past 1 (80% from the initial 600% subtracted per panel, cannot go below 120%).',
              '20% increased CRIT RATE for this ability.',
              'Restores **7 STA**.',
              'Restores 1 less STA for each additional panel of distance from the target past 1 (1 from the initial 7 subtracted per panel, cannot go below 1).'
            ]
          },
          {
            name: 'Adjudication',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '8',
            effects: [
              'Deals **90% MAG** damage to the target 7 times.',
              '10% increased MAG for this ability.'
            ]
          },
          {
            name: 'Grenade Launcher',
            type: 'Ranged',
            target: 'One Panel',
            energy: '60',
            cooldown: '4 turns',
            range: '6',
            effects: [
              'Causes an explosion in a 1-panel radius around the targeted panel.',
              'All enemies in the explosion take **600% MAG** damage.'
            ]
          },
          {
            name: 'Sniper',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '50',
            cooldown: '4 turns',
            range: '18',
            effects: [
              'Deals **800% MAG** damage to the target.',
              '**+20% CRIT RATE** for this ability *if it is used at least 5 panels away from the target*.'
            ]
          },
          {
            name: 'Pistol',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '20',
            cooldown: '1 turn',
            range: '8',
            effects: [
              'Deals **120% MAG** damage to the target 3 times.'
            ]
          },
          {
            name: 'Tactical Reload',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '2 turns',
            range: 'N/A',
            effects: [
              'Reduces the cooldown of the ability with the greatest cooldown (on ability use) by **1 turn**.',
              'Restores **20 EN** and **2 STA**.'
            ]
          }
        ],
        corePassive: {
          name: 'Duty to Punish',
          effects: [
            'Restores **10 EN** *when landing a critical hit* (*once per ability per turn*).',
            '**+8% MAG** against "Villain" enemies.',
            'Gains **1% ULT** each time an attack lands (*once per ability per turn*).'
          ]
        },
        passives: [
          {
            name: 'Executioner to Avenge The Innocent',
            effects: [
              'Restores **10 EN** and **3 STA** *upon defeating an enemy*.',
              'Restores **7% HP** *upon defeating an enemy if below 35% HP*.'
            ]
          },
          {
            name: 'Knife Tactics',
            effects: [
              '**+30% ATK**.',
              'Slashing Blade inflicts "Bleed" for an additional **2 turns**.',
              '**+10% ATK and MAG** *when targeting an enemy inflicted with "Bleed"*.'
            ]
          },
          {
            name: 'Quick Thinking of a Soldier',
            effects: [
              'All special abilities deal **50% extra damage** against obstacles.',
              '**+50% DEF and RES** against throwable items.',
              'Restores **2 STA** and **5 EN** *when within 2 panels of an enemy* (*once per turn*).'
            ]
          },
          {
            name: 'Extended Magazines',
            effects: [
              'Adjudication deals an additional 2 instances of damage.',
              'Pistol deals an additional 1 instance of damage *while below 50% HP*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Expanded Arsenal',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'Reduces all cooldowns by **2 turns**.',
              '**+25% MAG** for **2 turns**.'
            ]
          },
          {
            name: 'Rocket Launcher',
            type: 'Ranged',
            target: 'One Panel',
            range: '10',
            cost: '100% ULT',
            effects: [
              'Causes an explosion in a 1-panel radius around the targeted panel.',
              'All enemies in the explosion take **1200% MAG** damage.'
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
      name: 'Unrequited Respect',
      partner: 'captain-america',
      desc: "To Frank Castle, Captain America is the last thing left untarnished — the ideal he still believes in, even knowing he betrayed it long ago. When Cap once beat him bloody for the men he'd gunned down, Frank absorbed every blow and never raised a hand in return, because there is no one alive he reveres more, and no one whose judgment cuts deeper. He knows Cap will never sanction his war, and he wages it anyway — quietly mourning the good soldier he might have stayed.",
      abilities: [
        {
          name: 'Flash Grenade',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Ranged',
          target: 'One Panel',
          energy: '40',
          cooldown: '3 turns',
          range: '9',
          effects: [
            'Causes an explosion in a 3-panel radius around the targeted panel after 1 turn.',
            'All enemies in the explosion take **100% MAG** damage and are inflicted with "Stun" for **1 turn**.'
          ]
        }
      ]
    },
    {
      name: 'Uneasy Alliance',
      partner: 'spider-man',
      desc: "Frank's road with Spider-Man began with the wall-crawler in his crosshairs, set on the boy by a lie that painted him a killer — and though he learned the truth long ago, the two have never once stood on the same ground. Frank looks at Peter and sees a good kid whose mercy will get someone killed one day; and yet, when their wars overlap, he'll fight at his side, because for all his contempt for that soft heart, Spider-Man is one of the few Frank will always count among the innocent he'd never turn his guns on.",
      abilities: [
        {
          name: 'Innocence on the Line',
          grant: 'New Passive',
          effects: [
            '**+10% MAG** for **1 turn** *whenever a "Hero" ally receives damage*.',
            'Tactical Reload cooldown is reduced by **1 turn** *when 2 or more special abilities are used within the same turn* (Tactical Reload excluded).'
          ]
        }
      ]
    },
    {
      name: 'Bad Blood',
      partner: 'wolverine',
      desc: "Frank and Logan are built for the same ugly work — the killing the bright-colored heroes won't dirty their hands with — and it has never once made them allies. Two lethal, stubborn men with nothing but contempt for each other's way of doing it, they've traded wounds as often as gunfire, and when they end up aimed at the same target it's by grim accident, not trust. Leave them in a room too long and the next bodies on the floor may well be each other's.",
      abilities: [
        {
          name: 'Final Deliverance',
          grant: 'Upgraded Special',
          note: 'Overrides **Deliverance**',
          type: 'Ranged',
          target: 'One Enemy',
          energy: '40',
          cooldown: '3 turns',
          range: '7',
          effects: [
            'Deals **700% MAG** damage to the target.',
            'Deals **100% less MAG damage** for each additional panel of distance from the target past 1 (100% from the initial 700% subtracted per panel, cannot go below 100%).',
            '25% increased CRIT RATE for this ability.',
            'Restores **7 STA**.',
            'Restores 1 less STA for each additional panel of distance from the target past 1 (1 from the initial 7 subtracted per panel, cannot go below 1).',
            'Inflicts "Deep Wound" for **2 turns** to the target *if the target is within 2 panels*.'
          ]
        }
      ]
    },
    {
      name: 'Shoot Shoot Pow Pow',
      partner: 'deadpool',
      desc: "Everything Frank Castle's war is not, Deadpool is — loud, laughing, treating slaughter like the punchline to a joke Frank will never find funny. He's got no patience for the merc's endless mouth and less for a man who cheapens death by grinning through it; but when the shooting starts, the two of them somehow end up back to back anyway, two of the deadliest trigger fingers alive emptying magazines in the same direction — Frank grinding his teeth the whole time.",
      abilities: [
        {
          name: 'Endless Arsenal',
          grant: 'Upgraded ULTIMATUM',
          note: 'Overrides **Expanded Arsenal**',
          type: 'Support',
          target: 'Self',
          range: 'N/A',
          cost: '100% ULT',
          effects: [
            'Gains "Overdrive" for **1 turn**.',
            '**+25% MAG** for **2 turns**.',
            'Reduces all cooldowns by **2 turns** after 1 turn has passed.'
          ]
        }
      ]
    },
    {
      name: 'Nothing Worth the Bullet',
      partner: 'black-cat',
      desc: "Frank keeps a list, and Felicia Hardy has never once been on it. She's a thief, and a very good one, but in all her years at it she has never taken a life — and Frank Castle's war has never been with people who lift jewelry off men who can afford to lose it. He knows her face, her haunts, and roughly what she's worth. He simply has better uses for the ammunition. There's even something close to approval buried in it somewhere, that she built a career in that world and kept her hands clean. She knows better than to test it, and he would have no trouble at all adding a name.",
      abilities: [
        {
          name: 'Expected Retaliation',
          grant: 'New Passive',
          effects: [
            '**+8% DEF and RES** against ranged attacks.',
            '**20%** chance to counter received ranged attacks with **100% ATK** damage.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/the-punisher.jpg', default: true, rarity: 'common' },
    {
      name: 'Classic',
      img: 'images/champion-images/costumes/the-punisher(classic).jpg',
      effectName: 'Modified Stock',
      effect: '**+4% MAG**.',
      rarity: 'uncommon'
    },
    {
      name: 'Franken-Castle',
      img: 'images/champion-images/costumes/the-punisher(franken-castle).jpg',
      effectName: 'Undead',
      effect: '**+4% MAX HP** and **+2% REGEN**.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.1.0',
      date: '2027-05-28',
      changes: [
        { type: 'release', text: 'The Punisher enters the roster.' }
      ]
    }
  ]
};
