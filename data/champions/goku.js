/* Goku — Champion data. Drawn by js/champion-sheet.js into champions/goku.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['goku'] = {
  slug: 'goku',
  name: 'Goku',
  realName: 'Son Goku · Kakarot',
  role: 'Berserker',
  universe: 'dragon-ball',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/goku.jpg',
  theme: 'champion-goku',
  bio: {
    tagline: "A Saiyan infant sent to conquer Earth, only to be raised as one of its gentlest sons, Goku stands as the planet's mightiest protector — a warrior who fights not to destroy, but to defend.",
    paragraphs: [
      "Goku was bred by a warrior race to be a weapon, and became instead the kindest man on Earth by pure accident. Sent to a distant world to conquer it, he struck his head as an infant and lost every trace of the ruthless purpose written into his blood, growing up in the mountains as a cheerful, guileless boy who knew only how to be good. When his brother finally came to drag that heritage back into the light, Goku learned in a single afternoon that he was an alien, a Saiyan, and the last hope of a planet that had no idea what was coming for it — and without hesitation he chose Earth, his family, and his friends over the blood he'd just discovered. He is a fighter to his very core, alive in a way he never otherwise is when he faces an opponent who can push him to his limit, but that love of the battle is bound to something rarer: he fights only to protect, and there is no price he won't pay to do it. He gave up his own life to stop his brother, clung to an enemy so a friend could land the killing blow, and even standing over the Saiyan prince who'd butchered everyone he loved, he chose mercy. That is the paradox of him — the deadliest man on the planet, carrying its purest heart.",
      "Everything he can do, he earned through a lifetime of relentless training and one hard death. Goku is a peerless martial artist whose strength, speed, and durability tower far beyond any ordinary man's, and he bends his own life energy — his ki — to soar through the air, blur into afterimages, and unleash the wave of blue fire that is his signature Kamehameha. Slain against his brother, he trained beyond the grave under a master among the dead and returned with two techniques that changed everything: the Kaio-ken, which multiplies his every attribute in a searing red aura at the cost of tearing his own body apart, and the Spirit Bomb, a devastating sphere gathered from the borrowed energy of every living thing around him. But raw power was never the whole of his strength. It's that he rises every single time he is knocked down, reaches past his limits when the people behind him need him to, and simply refuses — cheerfully, stubbornly — to ever stop trying."
    ],
    quote: "You hate losing. You're not used to fighting someone stronger than you!"
  },
  stats: { maxHp: 9200, atk: 340, mag: 260, heal: 0, def: 100, res: 130, acc: 97, crit: 175, critRate: 20, spd: 114, eva: 8, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 3 },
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
    'Fierce Combatant'
  ],
  tags: [
    'Self-Reposition',
    'Enemy Reposition',
    'Airborne',
    'Standby',
    'Infliction Resist',
    'Endurance',
    'ACC Down',
    'RES Down',
    'Stun',
    'Area of Effect',
    'Line Ability',
    'Multi-Hit',
    'HP Cost',
    'ATK Up',
    'MAG Up',
    'DEF Up',
    'RES Up',
    'EVA Up',
    'Healing',
    'ULT Generation',
    'Resource Refill',
    'STA Support',
    'Transformation',
    'Improved STA Gain'
  ],
  leader: {
    name: 'Saiyan Raised on Earth',
    effects: [
      '"Pure Heart" or "Human" allies gain **+10% ATK** and **+8% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#f97316',
    leader: '#b45309',
    basic: '#fb923c',
    special1: '#c2410c',
    special2: '#1e3a8a',
    special3: '#9a3412',
    special4: '#7c2d12',
    reserveSpecial: '#f97316',
    corePassive: '#dbeafe',
    passive: '#dbeafe',
    reservePassive: '#60a5fa',
    ultimatum: '#7c2d12',
    reserveUltimatum: '#b45309'
  },
  forms: [
    {
      id: 'base',
      name: 'Goku',
      kind: 'base',
      tagline: "The gentle Saiyan at his natural strength — Earth's mightiest protector, fighting with a full heart and nothing held back but the technique that could tear him apart.",
      kit: {
        basic: {
          name: 'Basic Blows',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **150% ATK** damage to the target.'
          ]
        },
        specials: [
          {
            name: 'Kamehameha',
            type: 'Ranged',
            target: 'All Enemies in 1-Wide Line',
            energy: '40',
            cooldown: '3 turns',
            range: '8',
            effects: [
              'Launches a beam 8 panels in any chosen direction from self, sweeping through a 1-panel-wide line.',
              'Deals **250% MAG** damage to all enemies caught in the line.',
              'Deals an additional **200% MAG** damage to obstacles.'
            ]
          },
          {
            name: 'Unleash Kaioken',
            type: 'Transformation',
            target: 'Self',
            energy: '30',
            cooldown: '6 turns',
            range: 'N/A',
            effects: [
              'Transforms into Goku (Kaioken) for **2 turns**.',
              'Restores **60 EN**.'
            ]
          },
          {
            name: 'Ki Blasts',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '7',
            effects: [
              'Deals **50% MAG** damage to the target 8 times.',
              '**15%** chance to inflict "Sting" on the target for **3 turns**, rolls 8 times.'
            ]
          },
          {
            name: 'Meteor Combination',
            type: 'Melee',
            target: 'One Enemy',
            energy: '50',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **100% ATK** damage to the target 6 times.',
              'Guaranteed critical hit on the 6th damage instance.'
            ]
          },
          {
            name: 'Solar Flare',
            type: 'Support',
            target: 'One Enemy',
            energy: '30',
            cooldown: '4 turns',
            range: '4',
            effects: [
              'Inflicts "Stun" for **1 turn** to the target.'
            ]
          },
          {
            name: 'Side Step',
            type: 'Support',
            target: 'One Panel',
            energy: '20',
            cooldown: '2 turns',
            range: '5',
            effects: [
              'Locates self 5 panels away from original position in the direction of the targeted panel.',
              '**+10% EVA** for the remainder of the turn.'
            ]
          }
        ],
        corePassive: {
          name: 'Defender of Earth Against Saiyan Invaders',
          effects: [
            '**+10% ATK and MAG** against "Saiyan" or "Villain" enemies.',
            'Transforms into Goku (Kaioken) for **2 turns** *when at or below 30 EN* (activates *once per battle*).',
            'Gains **2% ULT** each time an attack lands (self only).'
          ]
        },
        passives: [
          {
            name: 'Sensing Ki',
            effects: [
              'Gains the ability to see enemy resources for **2 turns** after damaging them.',
              '**+6% ATK and MAG** against enemies with a lower MAX HP stat (impacted by status effects).'
            ]
          },
          {
            name: 'World Martial Artist',
            effects: [
              'STA regen increased to **50% of MAX STA** per turn.',
              'Basic Ability can be used twice within a single turn (cooldown of 2 turns).'
            ]
          },
          {
            name: 'Anticipated Arrival',
            effects: [
              'Allies restore **10 EN** and **1 STA** *upon landing an attack within 3 panels of them* (self excluded).',
              '**-7% ATK and MAG** to all allies *when defeated* (transformed passive does not stack).'
            ]
          },
          {
            name: 'Zenkai Boost',
            effects: [
              '**+3% REGEN** *while below 40% HP*.',
              '**+10% ATK, MAG, DEF and RES** for the rest of battle *upon being resurrected* (*once only*, transformed passive does not stack).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Spirit Bomb',
            type: 'Ranged',
            target: 'One Enemy + AoE (3 panels)',
            range: '20',
            cost: '100% ULT',
            effects: [
              'Can only be used as the first action of the turn.',
              'Stands by for **2 turns**.',
              'Becomes airborne for the duration of standby (cannot be grounded).',
              'Immune to stunning inflictions for the duration of standby.',
              'After standby ends, launches a Spirit Bomb at the target.',
              'Cannot deal damage to "Pure Heart" enemies.',
              'The spirit bomb deals **1200% MAG** damage to the target and **500% MAG** damage to any enemies within 3 panels of the target.'
            ]
          },
          {
            name: 'Channeling Energy',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              '**+20% ATK and MAG** for **3 turns**.'
            ]
          }
        ]
      }
    },
    {
      id: 'kaioken',
      name: 'Goku (Kaioken)',
      short: 'Kaioken',
      kind: 'transformation',
      tagline: "A searing crimson aura erupts as Goku multiplies every ounce of his power in an instant, trading his own body's ruin for the strength to stand against a foe he otherwise couldn't touch.",
      portrait: 'images/champion-images/transformations/goku(kaioken).jpg',
      theme: 'champion-goku-kaioken',
      colors: {
        accent: '#f87171',
        basic: '#f87171',
        special1: '#b91c1c',
        special2: '#7f1d1d',
        special3: '#991b1b',
        special4: '#6d1414',
        reserveSpecial: '#dc2626',
        corePassive: '#fecaca',
        passive: '#fee2e2',
        reservePassive: '#f87171',
        ultimatum: '#7f1d1d',
        reserveUltimatum: '#991b1b'
      },
      statChanges: { atk: 100, mag: 50, def: 40, res: 30, critRate: 10, spd: 5, maxEn: 30, regen: 2 },
      kit: {
        basic: {
          name: 'Blazing Blows',
          transforms: 'Basic Blows',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **200% ATK** damage to the target.',
            '**70%** chance to inflict "Disorient" for **1 turn** to the target.',
            'Self loses **5% HP** (of MAX HP, cannot kill).'
          ]
        },
        specials: [
          {
            name: 'Kaioken Kamehameha',
            transforms: 'Kamehameha',
            type: 'Ranged',
            target: 'All Enemies in 3-Wide Line',
            energy: '50',
            cooldown: '3 turns',
            range: '10',
            effects: [
              'Launches a beam 10 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
              'Deals **400% MAG** damage to all enemies caught in the line.',
              'Deals an additional **400% MAG** damage to obstacles.',
              'Pierces through 30% of enemy RES.',
              'Self loses **7% HP** (of MAX HP, cannot kill).'
            ]
          },
          {
            name: 'Genkidama Charge',
            transforms: 'Unleash Kaioken',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '4 turns',
            effects: [
              'Gains **35% ULT**.',
              'Restores **80 EN**.'
            ]
          },
          {
            name: 'Kaioken Ki Blasts',
            transforms: 'Ki Blasts',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '8',
            effects: [
              'Deals **60% MAG** damage to the target 8 times.',
              '**30%** chance to inflict persistent "Sting" on the target for **3 turns**, rolls 8 times.',
              'Self loses **7% HP** (of MAX HP, cannot kill).'
            ]
          },
          {
            name: 'Quiet Wrath',
            transforms: 'Meteor Combination',
            type: 'Melee',
            target: 'One Enemy',
            energy: '55',
            cooldown: '3 turns',
            range: '1',
            effects: [
              'Deals **140% ATK** damage to the target 6 times.',
              'Guaranteed critical hit on the 6th damage instance.',
              'Relocates the target 3 panels in the direction of self.',
              'Inflicts "Disorient" for **2 turns** to the target *if this attack dealt more than 20% of their MAX HP*.',
              'Self loses **8% HP** (of MAX HP, cannot kill).'
            ]
          },
          {
            name: 'Supreme Solar Flare',
            transforms: 'Solar Flare',
            type: 'Support',
            target: 'All Enemies in 3-Wide Line',
            energy: '30',
            cooldown: '4 turns',
            range: '4',
            effects: [
              'Hits all enemies 4 panels ahead and 3 panels wide in a chosen direction.',
              'Inflicts "Stun" for **1 turn** to all enemies hit.',
              'Self loses **5% HP** (of MAX HP, cannot kill).'
            ]
          },
          {
            name: 'Quick Flight',
            transforms: 'Side Step',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '5 turns',
            range: '5',
            effects: [
              'Locates self 5 panels away from original position in the direction of the targeted panel.',
              'Becomes airborne for **2 turns**.',
              '**+20% EVA** for the remainder of the turn.'
            ]
          }
        ],
        corePassive: {
          name: "King Kai's Training",
          transforms: 'Defender of Earth Against Saiyan Invaders',
          effects: [
            '**+10% ATK and MAG** against "Saiyan" or "Villain" enemies.',
            'Transformation lasts an additional turn *upon defeating an enemy*.',
            'Restores **12% HP** and **30 EN** *upon defeating an enemy*.',
            'Gains **2% ULT** each time an attack lands (self only).'
          ]
        },
        passives: [
          {
            name: 'Sensing a Powerful Threat',
            transforms: 'Sensing Ki',
            effects: [
              'Gains the ability to see enemy resources for **2 turns** after damaging them.',
              '**+10% ATK and MAG** against enemies with a higher MAX HP stat (impacted by status effects).'
            ]
          },
          {
            name: 'Overwhelming Exertion',
            transforms: 'World Martial Artist',
            effects: [
              'STA regen increased to **60% of MAX STA** per turn.',
              'Basic Ability can be used twice within a single turn (cooldown of 2 turns).',
              'Immune to Retribution.'
            ]
          },
          {
            name: 'Clash for Salvation',
            transforms: 'Anticipated Arrival',
            effects: [
              'Allies restore **10 EN** and **1 STA** *upon landing Kaioken Ki Blasts or Kaioken Kamehameha* (*once per ability per turn*, self excluded).',
              '**-7% ATK and MAG** to all allies *when defeated* (base passive does not stack).'
            ]
          },
          {
            name: 'Brink of Death',
            transforms: 'Zenkai Boost',
            effects: [
              '**+8% REGEN** *while below 40% HP*.',
              'Endures a fatal blow (*once per battle*).',
              '**+10% ATK, MAG, DEF and RES** for the rest of battle *upon being resurrected* (*once only*, base passive does not stack).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Desperate Spirit Bomb',
            transforms: 'Spirit Bomb',
            type: 'Ranged',
            target: 'One Enemy + AoE (3 panels)',
            range: '20',
            cost: '100% ULT',
            effects: [
              'Can only be used as the first action of the turn.',
              'Stands by for **2 turns**.',
              'Becomes airborne for the duration of standby (cannot be grounded).',
              'Immune to stunning inflictions for the duration of standby.',
              'After standby ends, launches a Spirit Bomb at the target.',
              'Cannot deal damage to "Pure Heart" enemies.',
              'The spirit bomb deals **800% MAG** damage to the target and **700% MAG** damage to any enemies within 3 panels of the target.',
              '*If defeated while in standby*, the Spirit Bomb explodes and deals **300% MAG** damage to all enemies within 3 panels of self.'
            ]
          },
          {
            name: 'Kaioken x20',
            transforms: 'Channeling Energy',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              '**+35% ATK and MAG** for **2 turns**.',
              'Every instance of HP depletion caused by self deals an additional **2% HP** (of MAX HP, cannot kill) for **2 turns**.'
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
      name: 'Best Buddies of the Turtle School',
      partner: 'krillin',
      desc: "Krillin was Goku's first true friend, the boy who trained beside him under Master Roshi when the world was still small and simple, and there is no one Goku has known longer or trusts more completely. He has watched his friend hurl himself into battles far beyond him time and again, carried by nothing but courage and loyalty, and it fills him with a fierce, protective love — Krillin is living proof, to Goku, that strength was never only a matter of power. Through every tournament and every war, Goku has always counted on his oldest friend to be there at his side, and Krillin has never once let him down.",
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
        },
        {
          name: 'Swift Solar Flare',
          grant: 'Upgraded Special',
          note: 'Overrides **Solar Flare** · Only applies to Base Form',
          type: 'Ranged',
          target: 'All Enemies in 1-Wide Line',
          energy: '40',
          cooldown: '3 turns',
          range: '8',
          effects: [
            '**+50% SPD** for **1 turn**.',
            'Inflicts "Stun" for **1 turn** to the target.'
          ]
        }
      ]
    },
    {
      name: 'Rivalry to Last a Lifetime',
      partner: 'vegeta',
      desc: 'Vegeta was once the most dangerous thing Goku had ever faced — a Saiyan prince who slaughtered his friends without a second thought and pushed him past every limit he had, dragging out the Kaio-ken and the Spirit Bomb just to survive the day. And yet, bloodied and victorious with his enemy lying helpless before him, Goku let him live, partly out of the goodness that never quite leaves him and partly out of the warrior in him, thrilled to find an opponent who could genuinely test his limits. It may be the best decision he ever made. The monster he spared became his fiercest rival, then a comrade, then something close to a brother, and no one in all the worlds pushes Goku further or keeps him sharper. Whenever one of them reaches a new height, the other is never far behind. Goku wouldn\'t trade that for anything, and he knows, even if Vegeta will never say it, that the prince feels exactly the same.',
      abilities: [
        {
          name: 'Beam Clash',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Goku', cost: '50 EN' }, { who: 'Vegeta', cost: '50 EN' }],
          type: 'Ranged',
          target: 'All Enemies AOE',
          cooldown: '8 turns',
          range: '5',
          effects: [
            'Goku and Vegeta fire 3-panel wide beams at each other, both dealing **200% MAG** damage to any enemy caught in between.',
            'Goku and Vegeta each deal **150% MAG** damage to any enemy within 3 panels of where their beams collide.'
          ]
        },
        {
          name: 'Mercy in the Face of Evil',
          grant: 'New Passive',
          effects: [
            'Every instance of HP depletion caused by self deals **1% less HP** (of MAX HP, cannot kill).',
            'Restores **5 STA** and **30 EN** *upon defeating any "Saiyan" enemy*.'
          ]
        }
      ]
    },
    {
      name: 'Sons of Dying Worlds',
      partner: 'superman',
      desc: "Two sons of dying worlds, sent to Earth as infants and raised by humble hands into its gentlest guardians — Goku and Superman are very nearly the same story told twice, and each recognized it in the other at once. But where the Man of Steel carries his power like a solemn duty, Goku can't help seeing the finest sparring partner he's ever laid eyes on: the one man who might be able to cut loose against him completely and still be standing at the end. Superman has no interest in trading blows with a friend, and Goku respects that even as he never quite stops asking — because to a warrior like him, the truest compliment he knows how to pay a man is wanting, more than anything, to find out just how strong he really is.",
      abilities: [
        {
          name: 'Solar-Fueled Kamehameha',
          grant: 'Upgraded Special',
          note: 'Overrides **Kamehameha** · Only applies to Base Form',
          type: 'Ranged',
          target: 'All Enemies in 1-Wide Line',
          energy: '40',
          cooldown: '3 turns',
          range: '8',
          effects: [
            'Launches a beam 8 panels in any chosen direction from self, sweeping through a 1-panel-wide line.',
            'Deals **275% MAG** damage to all enemies caught in the line.',
            'Deals an additional **300% MAG** damage to obstacles.',
            'Inflicts "Burn" for **2 turns** to all enemies caught in the line.'
          ]
        }
      ]
    },
    {
      name: 'A Worthy Opponent',
      partner: 'wonder-woman',
      desc: "For all the fighters Goku has met, Diana is the one who finally understands the thing everyone else recoils from — that when he asks for a real fight, he's offering the deepest respect he knows how to give. Where Superman only ever smiles and says no, the Amazon says yes, meeting him as an equal and holding nothing back, and Goku lights up like a kid every time. He treasures the challenge, but he treasures the understanding behind it more: here, across all the worlds, is a warrior strong enough to test him and wise enough to know exactly why that matters.",
      abilities: [
        {
          name: 'Fist of Truth',
          grant: 'New Special',
          note: 'Added on top of 4-special limit. Usable in both base form and transformation.',
          type: 'Ranged',
          target: 'One Enemy',
          energy: '30',
          cooldown: '4 turns',
          range: '5',
          effects: [
            'Deals **200% ATK and MAG** damage to the target.',
            'Removes all buffs from the target.',
            "Reveals the target's resources for **2 turns**."
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/goku.jpg', default: true, rarity: 'common' },
    {
      name: 'Tattered',
      img: 'images/champion-images/costumes/goku(tattered).jpg',
      effectName: 'Exhaustion',
      effect: '**+8% DEF and RES**, **-7% SPD**.',
      rarity: 'uncommon'
    },
    {
      name: 'First Encounter',
      img: 'images/champion-images/costumes/goku(first-encounter).jpg',
      effectName: 'Unexpected Allies',
      effect: '**+7% ATK and MAG** to Piccolo.',
      rarity: 'rare'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Goku enters the roster as the first Champion with a Transformation.' }
      ]
    }
  ]
};
