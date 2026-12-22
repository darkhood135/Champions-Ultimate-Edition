/* Superman — Champion data. Drawn by js/champion-sheet.js into champions/superman.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['superman'] = {
  slug: 'superman',
  name: 'Superman',
  realName: 'Clark Kent',
  role: 'Defender',
  universe: 'dc',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/superman.jpg',
  theme: 'champion-superman',
  bio: {
    tagline: "The last son of a dead world, rocketed to Earth as an infant and raised in the American heartland as Clark Kent, Kal-El became Superman — the Man of Steel and the world's greatest symbol of hope.",
    paragraphs: [
      "Superman could take this world in an afternoon, and the truest measure of him is that the thought never crosses his mind. The last child of Krypton was raised not in a palace but on a Kansas farm, by a couple who taught a boy of impossible power the most important thing he would ever learn — that strength is meaningless beside decency, and that the strong exist to lift up the weak. That upbringing is the whole of him: for all the talk of a Man of Steel, the man beneath the cape is Clark Kent, a farmer's son who happens to be able to move planets. His goodness is not the naivety his enemies mistake it for but a deliberate, daily choice — restraint held by the most powerful being alive, kindness offered by the one who least needs to bother with it. He carries the quiet loneliness of the last of his kind and answers it by loving his adopted world all the more fiercely, standing not as its ruler but as its example, the symbol that makes ordinary people believe they, too, can be better than they are.",
      "That example is backed by power drawn from the light of Earth's own sun. Beneath its yellow rays Kal-El soars faster than sound, shrugs off artillery like rain, and wields strength enough to hold a falling mountain or a falling airliner in the same steady hands. His eyes can loose searing heat or peer through walls and across miles; his breath can freeze a river; his senses catch a cry for help from half a city away. Only the poisoned fragments of his lost homeworld and the strange workings of magic can truly bring him low — reminders that even a god can bleed. But his power was never the reason the world looks up. It's that a being who could demand worship asks for nothing, and simply shows them, every single day, the very best of what they could be."
    ],
    quote: "It's never as bad as it seems. You're much stronger than you think you are. Trust me."
  },
  stats: { maxHp: 16800, atk: 350, mag: 230, heal: 0, def: 220, res: 140, acc: 97, crit: 150, critRate: 25, spd: 105, eva: 7, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 8, regen: 2 },
  links: [
    'DC Universe',
    'Hero',
    'Anchors of Hope',
    'Kryptonian',
    'Justice League',
    'Immeasurable Speed',
    'Pure Heart',
    'Supreme Power',
    'Worthy'
  ],
  tags: [
    'Enemy Reposition',
    'Ally Reposition',
    'Elevation Bypass',
    'Counter',
    'Taunt',
    'Standby',
    'DEF Down',
    'Damage Over Time',
    'Stun',
    'ATK Up',
    'MAG Up',
    'DEF Up',
    'RES Up',
    'Resource Refill',
    'ULT Generation',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'The Symbol of Hope',
    effects: [
      '"Hero" allies gain **+10% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#3b82f6',
    leader: '#fbbf24',
    basic: '#fbbf24',
    special1: '#dc2626',
    special2: '#1e3a8a',
    special3: '#67e8f9',
    special4: '#3b82f6',
    reserveSpecial: '#dc2626',
    corePassive: '#1d4ed8',
    passive: '#991b1b',
    reservePassive: '#1d4ed8',
    ultimatum: '#fde047',
    reserveUltimatum: '#fde047',
    synergy: '#f0cf6b'
  },
  forms: [
    {
      id: 'base',
      name: 'Superman',
      kind: 'base',
      kit: {
        basic: {
          name: 'Krypton Combo',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **180% ATK** damage to the target.',
            'Inflicts "Bruise" to the target for **2 turns**.'
          ]
        },
        specials: [
          {
            name: 'Heat Vision',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '20',
            cooldown: '1 turn',
            range: '7',
            effects: [
              'Deals **150% MAG** damage the target.',
              'Inflicts "Burn" to the target for **2 turns**.'
            ]
          },
          {
            name: 'Super Stance',
            type: 'Support',
            target: 'Self',
            energy: '50',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              '**+10% DEF and RES** for **2 turns**.',
              'Gains "Taunt" for **2 turns**.',
              'Counters the next incoming attack with **150% ATK** damage (expires after **1 turn**).'
            ]
          },
          {
            name: 'Frost Breath',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '40',
            cooldown: '5 turns',
            range: '4',
            effects: [
              'Inflicts "Frozen" to the target for **1 turn**.',
              'Inflicts 1 stack of "Frost" to the target for **1 turn**.'
            ]
          },
          {
            name: 'Soaring Save',
            type: 'Support',
            target: 'One Panel',
            energy: '20',
            cooldown: '3 turns',
            range: '12',
            effects: [
              'Can only be used as the first action of the turn.',
              'Stands by for the remainder of the turn.',
              '*If an ally within 12 panels is attacked*, the ally is saved from the attack and repositioned to the targeted panel. Standby ends after one save.',
              'Self gains "Taunt" for **1 turn** upon a successful rescue.'
            ]
          },
          {
            name: 'Mighty Toss',
            type: 'Melee',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **300% ATK** damage to the target.',
              'Inflicts 3 stacks of "Bruise" to the target for **3 turns**.',
              'Pushes the target in the opposite direction of the attack by 6 panels.'
            ]
          },
          {
            name: 'Solar Recharge',
            type: 'Support',
            target: 'Self',
            energy: '0',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Restores **80 EN**.',
              '**+15% DEF and RES** for **2 turns**.'
            ]
          }
        ],
        corePassive: {
          name: 'Shining Man of Tomorrow',
          effects: [
            'All allies gain **+15% DEF and RES** for **3 turns** at the start of battle (*once only*).',
            '**+10% DEF and RES** against "Villain" enemies.',
            'Gains **2% ULT** each time an attack is received (self only).'
          ]
        },
        passives: [
          {
            name: 'Unmatched Compassion',
            effects: [
              '"Taunt" buffs applied to self are persistent.',
              'Soaring Save cooldown is reduced by **1 turn**.'
            ]
          },
          {
            name: 'Might of the Man of Steel',
            effects: [
              'Krypton Combo deals an additional **60% ATK** damage.',
              'Mighty Toss deals an additional **100% ATK** damage.'
            ]
          },
          {
            name: 'The Power of Dreams',
            effects: [
              'All allies restore **10 EN** *whenever an ally defeats an enemy*.',
              'All allies gain **+10% DEF and RES** for **2 turns** *whenever an ally defeats an enemy* (self excluded).'
            ]
          },
          {
            name: 'The Last of Krypton',
            effects: [
              '**+5% ATK** to "Kryptonian" allies.',
              '**+20% DEF and RES** *when receiving an ULTIMATUM*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Solarpowered Punch',
            type: 'Melee',
            target: 'One Enemy',
            range: '1',
            cost: '100% ULT',
            effects: [
              'Deals **500% ATK** damage to the target, plus an additional **100% ATK** per attack intercepted since the last use of this ULTIMATUM (up to **+1500% ATK**).',
              'Inflicts 1 stack of "Deep Bruise" to the target for every 3 attacks intercepted since the last use of this ULTIMATUM (up to 3 stacks).',
              '"Intercepted attacks" include both Taunt redirections and saves from standby.',
              'Ignores elevation.'
            ]
          },
          {
            name: 'Priority to Protect',
            type: 'Support',
            target: 'All Allies',
            range: '20',
            cost: '100% ULT',
            effects: [
              'Can only be used as the first action of the turn.',
              'Stands by for the remainder of the turn.',
              '*If an ally within 20 panels is attacked while below 50% HP*, the ally is saved from the attack.',
              'Standby ends after 5 saves.'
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
      name: "World's Finest",
      partner: 'batman',
      desc: "Superman sees the good in everyone, but he holds a particular awe for the one man who does more good than almost anyone alive with no powers at all. He counts Bruce his closest friend and his conscience in equal measure — the partner who keeps him honest, sharp, and grounded — and though it aches to watch the darkness his friend insists on carrying alone, Clark trusts Batman without reservation, certain that wherever his own light can't reach, the Dark Knight is already waiting in the shadows.",
      abilities: [
        {
          name: 'Up in the Sky',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Melee',
          target: 'All Enemies AoE',
          energy: '30',
          cooldown: '4 turns',
          range: '3',
          effects: [
            'Becomes airborne for **1 turn**.',
            '*Upon exiting the airborne state (from this ability)*, deals **300% ATK** to all enemies within 3 panels.'
          ]
        }
      ]
    },
    {
      name: 'Hope Made Flesh',
      partner: 'wonder-woman',
      desc: "Of all the heroes Clark has ever stood beside, Diana is the one he never has to carry and never has to hold back around — a true equal in power, and something more than an equal in conviction. He leads with hope because he believes in people; she leads with it because she has chosen to, again and again, with clear eyes about exactly what the world is — and Clark draws a quiet strength from that he rarely admits needing. He agonizes over the hard lines she crosses without flinching, the warrior's resolve he could never quite bring himself to match, yet there is no one whose heart he trusts more surely, nor anyone he'd sooner have beside him when hope alone isn't enough.",
      abilities: [
        {
          name: 'Gods Amongst Mankind',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Superman', cost: '60 EN' }, { who: 'Wonder Woman', cost: '60 EN' }],
          type: 'Melee',
          target: 'One Enemy',
          cooldown: '8 turns',
          range: '7',
          effects: [
            'Superman deals **300% MAG** and **300% ATK** damage to the target.',
            'Wonder Woman deals **600% ATK** damage to the target.',
            'Pushes target in the direction of attack by 4 panels.',
            'Ignores elevation.'
          ]
        },
        {
          name: 'Heat of Helios',
          grant: 'Upgraded Special',
          note: 'Overrides **Heat Vision**',
          type: 'Ranged',
          target: 'One Enemy',
          energy: '30',
          cooldown: '1 turn',
          range: '7',
          effects: [
            'Deals **250% MAG** damage the target.',
            'Inflicts "Burn" to the target for **4 turns**.'
          ]
        }
      ]
    },
    {
      name: 'Paragons',
      partner: 'captain-america',
      desc: "In Steve Rogers, Clark found the rarest thing of all: a true equal. Both were raised humble and hold to the very same unbending line between right and wrong; both lead not by command but simply by being the man everyone around them wants to become. Superman has fought beside plenty who wield great power — but in Cap he found a brother who understands, exactly as he does, that the power was never the point, and there's no shoulder he'd sooner stand at when the odds turn grim.",
      abilities: [
        {
          name: 'Truth, Justice and the American Way',
          grant: 'New Passive',
          effects: [
            'Blocking negates 80% of ranged attack damage *when Captain America is defeated*.',
            '"Taunt" effects applied to self last **1 turn** longer *when Captain America is below 60% HP*.'
          ]
        }
      ]
    },
    {
      name: 'Still Human',
      partner: 'cyborg',
      desc: "Clark recognized Victor's struggle the moment he saw it, because in his own way he has lived a quieter version of it his whole life — the fear of being fundamentally other, of a body that sets you apart from the very people you're trying to protect. So he never offers Vic hollow comfort. He stands beside him as a friend and an equal, and lets the younger man see for himself that being made of something the world calls inhuman has nothing to do with whether a heart is. Superman believes in Victor's humanity without a flicker of doubt — and coming from him, that belief has a way of quietly becoming true.",
      abilities: [
        {
          name: 'Compassionate Salvation',
          grant: 'Upgraded Special',
          note: 'Overrides **Soaring Save**',
          type: 'Support',
          target: 'One Panel',
          energy: '30',
          cooldown: '3 turns',
          range: '12',
          effects: [
            'Can only be used as the first action of the turn.',
            'Stands by for the remainder of the turn.',
            '*If an ally within 15 panels is attacked*, the ally is saved from the attack and repositioned to the targeted panel. Standby ends after one save.',
            'The saved ally restores **10 EN**.',
            'Self gains "Taunt" for **2 turns** upon a successful rescue.'
          ]
        }
      ]
    },
    {
      name: 'Sons of Dying Worlds',
      partner: 'goku',
      desc: "In Goku, Clark met the one person alive who shares his whole improbable story — another child of a lost world, sent to Earth and raised by gentle, humble hands into its fiercest protector. He feels the kinship immediately and treasures it, because there are vanishingly few who understand what it is to hold this much power and choose, every single day, to be kind with it. The one thing he can't quite return is Goku's endless itch to test that power against his own; Superman has never once seen a fight as something to look forward to, and answers every cheerful challenge with a patient smile and a firm no — though he'll admit, if only to himself, to a quiet curiosity about what that fight might actually look like.",
      abilities: [
        {
          name: 'Ki-Infused Heat Vision',
          grant: 'Upgraded Special',
          note: 'Overrides **Heat Vision**',
          type: 'Ranged',
          target: 'One Enemy',
          energy: '20',
          cooldown: '1 turn',
          range: '7',
          effects: [
            'Deals **250% MAG** damage the target.',
            'Inflicts "Burn" and "Sting" to the target for **2 turns**.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/superman.jpg', default: true, rarity: 'common' },
    {
      name: 'New 52',
      img: 'images/champion-images/costumes/superman(new-52).jpg',
      effectName: 'Super Armor',
      effect: '**+5% DEF**.',
      rarity: 'uncommon'
    },
    {
      name: 'Black Suit',
      img: 'images/champion-images/costumes/superman(black-suit).jpg',
      effectName: 'Return of a Hero',
      effect: '**+20% ATK and DEF** for **3 turns** *when resurrected*.',
      rarity: 'rare'
    },
    {
      name: 'Kingdom Come',
      img: 'images/champion-images/costumes/superman(kingdom-come).jpg',
      effectName: 'New Heroes for a New Era',
      effect: '**+6% ATK, MAG, DEF and RES** to "Hero" allies (self excluded).',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Superman enters the roster.' }
      ]
    }
  ]
};
