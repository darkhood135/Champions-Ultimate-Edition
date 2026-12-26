/* Vegeta — Champion data. Drawn by js/champion-sheet.js into champions/vegeta.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['vegeta'] = {
  slug: 'vegeta',
  name: 'Vegeta',
  realName: 'Prince Vegeta IV',
  role: 'Blaster',
  universe: 'dragon-ball',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/vegeta.jpg',
  theme: 'champion-vegeta',
  bio: {
    tagline: 'The proud prince of a fallen warrior race, Vegeta came to Earth as its would-be conqueror and stayed as one of its fiercest defenders — a Saiyan who kneels to no one and has spent a lifetime chasing the one rival he refuses to let surpass him.',
    paragraphs: [
      "Vegeta is what Goku might have become had he never lost the cruelty bred into his blood, and the living proof that even that cruelty could be outgrown. Prince of the Saiyans, raised in a culture that measured worth in conquest and body counts and forged into a weapon by the tyrant who destroyed his people, he first came to Earth as a conqueror chasing the Dragon Balls, cutting down anyone in his path without a flicker of remorse. What he found there instead was the wound that would define him: humbled for the first time in his life by a low-class Saiyan he had dismissed as trash. Pride has always been the whole engine of him, and that pride became an obsession — with Kakarot, with surpassing him, with proving that the Prince of all Saiyans bows to no one. Somewhere along that road, almost without his noticing, Earth stopped being a prize and became a home. He has a wife who matches his temper blow for blow, a son he would die for and once did, and a place among the very defenders he once tried to kill. He will never call them friends, and he will sneer at anyone who suggests it, but when the world is on the line Vegeta is there: still arrogant, still abrasive, and a hero in everything but his own description of himself.",
      "Behind that pride stands power earned the hard way. Vegeta's strength, speed and ferocity rank among the greatest of any Saiyan who has ever lived, driven by a training regimen every bit as relentless as his ego. His mastery of ki looses devastating blasts like the violet torrent of the Galick Gun, a beam that has met even Goku's Kamehameha head-on, and erupts from his body in explosive waves that leave nothing standing around him. And when brute force isn't enough, he can call on his race's oldest and most terrible weapon, the Great Ape: a towering monster with every ounce of his power multiplied tenfold. Yet what makes Vegeta truly dangerous was never one technique or one transformation. It is that he has never once accepted a ceiling. Every defeat only feeds the fire, and every rival who passes him finds the Saiyan Prince already clawing his way back ahead."
    ],
    quote: "We're going to wait for him to show his cowardly face...then we'll make him watch while we kill his son and all of his friends."
  },
  stats: { maxHp: 7800, atk: 280, mag: 370, heal: 0, def: 120, res: 130, acc: 97, crit: 150, critRate: 25, spd: 108, eva: 15, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 2 },
  links: [
    'Dragon Ball',
    'Anti-Hero',
    'Saiyan',
    'Z Fighters',
    'Supreme Power',
    'Elite Class',
    'Prideful Personalities',
    'Weight of the Crown'
  ],
  tags: [
    'Airborne',
    'Enemy Reposition',
    'Endurance',
    'RES Down',
    'Line Ability',
    'Area of Effect',
    'ATK Up',
    'MAG Up',
    'SPD Up',
    'Healing',
    'ULT Generation',
    'Resource Refill'
  ],
  leader: {
    name: 'Prince of the Saiyan Race',
    effects: [
      '"Saiyan" or "Elite Class" allies gain **+12% ATK and MAG** in battle.',
      '"Saiyan" allies gain **+8% DEF** in battle.'
    ]
  },
  colors: {
    accent: '#9333ea',
    leader: '#6d28d9',
    basic: '#c084fc',
    special1: '#7c3aed',
    special2: '#3730a3',
    special3: '#9333ea',
    special4: '#1d4ed8',
    reserveSpecial: '#9333ea',
    corePassive: '#ddd6f0',
    passive: '#e4e1d4',
    reservePassive: '#e4e1d4',
    ultimatum: '#5b21b6',
    reserveUltimatum: '#5b21b6',
    synergy: '#c084fc'
  },
  forms: [
    {
      id: 'base',
      name: 'Vegeta',
      kind: 'base',
      kit: {
        basic: {
          name: 'Saiyan Fists',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **170% ATK** damage to the target.'
          ]
        },
        specials: [
          {
            name: 'Ki Blast Barrage',
            type: 'Ranged',
            target: 'All Enemies in 6-Wide Line',
            energy: '60',
            cooldown: '1 turn',
            range: '4',
            effects: [
              'Blasts all enemies 4 panels ahead and 6 panels wide in a chosen direction.',
              'Range is increased by 2 panels in both directions *while airborne*.',
              'Deals **350% MAG** damage to all enemies blasted.',
              'Inflicts "Sting" for **2 turns** to all enemies blasted.'
            ]
          },
          {
            name: 'Saiyan Rage',
            type: 'Support',
            target: 'Self + AoE (1 panel)',
            energy: '30',
            cooldown: '3 turns',
            range: '2',
            effects: [
              'Gains "Anger" and "Overflow" for **2 turns**.',
              "Pushes all enemies 1 panel away *if they're within 2 panels of self*."
            ]
          },
          {
            name: 'Galick Gun',
            type: 'Ranged',
            target: 'All Enemies in 3-Wide Line',
            energy: '50',
            cooldown: '4 turns',
            range: '8 panels (chosen direction)',
            effects: [
              'Launches a beam 8 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
              'Deals **450% MAG** damage to all enemies caught in the line.',
              'Deals an additional **150% MAG** damage to all enemies caught in the line *while airborne*.'
            ]
          },
          {
            name: 'Effortless Ascent',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Becomes airborne for **2 turns**.'
            ]
          },
          {
            name: 'Final Bullet Attack',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **350% ATK** damage to the target.',
              'Deals **150% MAG** damage to the target.'
            ]
          },
          {
            name: 'Hyper Explosive Wave',
            type: 'Ranged',
            target: 'AoE (4 panels)',
            energy: '70',
            cooldown: '6 turns',
            range: '4',
            effects: [
              'Deals **500% MAG** damage to all enemies within 4 panels.'
            ]
          }
        ],
        corePassive: {
          name: 'Dominance of an Elite Warrior',
          effects: [
            '**+10% ATK and MAG** against "Hero" or "Pure Heart" enemies.',
            'Restores **50 EN** and **3 STA** *upon defeating an enemy*.',
            '**+10% MAG** for **2 turns** *upon defeating an enemy*.',
            'Gains **1% ULT** each time an enemy is damaged (self only).'
          ]
        },
        passives: [
          {
            name: 'Looking Down Upon Inferiors',
            effects: [
              '**+10% MAG** *while airborne*.',
              '**+5% ATK and MAG** against enemies with less than **50% HP** (of their MAX HP) remaining.'
            ]
          },
          {
            name: 'Aggressive Aura',
            effects: [
              'Saiyan Rage pulls enemies in instead of pushing them away.',
              'Saiyan Rage range is increased by 2 panels (affecting enemies up to 4 panels away).'
            ]
          },
          {
            name: 'Unexpected Survival',
            effects: [
              'Endures a fatal blow (*once per battle*).',
              'Restores **10% HP** and **30 EN** *upon enduring a fatal blow* (*once per battle*).'
            ]
          },
          {
            name: 'Scanning Power Levels',
            effects: [
              'Gains the ability to see all enemy resources for **1 turn** after using a Support ability.',
              '**+6% ATK and MAG** against enemies with a lower MAG stat (impacted by status effects).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Great Ape Slam',
            type: 'Melee',
            target: 'One Panel',
            range: '5',
            cost: '100% ULT',
            effects: [
              'Deals **1000% ATK** damage to all enemies within 4 panels of the targeted panel.'
            ]
          },
          {
            name: 'Merciless Execution',
            type: 'Melee',
            target: 'One Enemy or Ally',
            range: '1',
            cost: '100% ULT',
            effects: [
              'Grabs the enemy and hurls them into the air, causing them to land 1 panel away from self in a random direction.',
              'Deals **900% MAG** damage to the target.',
              'Guaranteed critical hit.',
              '*If the target was an ally*, self gains **+30% ATK and MAG** for **4 turns**.'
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
      name: 'Rivalry to Last a Lifetime',
      partner: 'goku',
      desc: "To Vegeta, there is no insult in all the universe like Kakarot. A low-class Saiyan, born beneath him by every measure a prince is raised to respect, somehow clawed his way high enough to humble the royal bloodline itself, and kept climbing every time Vegeta caught up. The hatred that once drove him has worn down over the years into something he would never name aloud: a rivalry that has become the axis of his whole life, the one fight he will never stop training for. He has fought at Kakarot's side against gods and monsters, and once even admitted, through gritted teeth, that the clown was the better warrior. He has never stopped trying to prove himself wrong. Goku is the mountain Vegeta was born to climb, and the day he finally stands at the top, he fully intends to look down and make sure Kakarot sees it.",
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
          name: 'Seething Hatred',
          grant: 'New Passive',
          effects: [
            '"Anger" status effects applied to self last for 1 additional turn.',
            'Restores **10% HP** *upon defeating any "Pure Heart" enemy*.'
          ]
        }
      ]
    },
    {
      name: "The Tyrant's Leash",
      partner: 'frieza',
      desc: "Every cruelty Vegeta ever learned traces back to the creature who once owned him. Frieza slaughtered his people, shattered his world, and forged the orphaned prince into a weapon for the very empire that did it, and Vegeta served, because he learned in blood what became of those who didn't. He has long since grown strong enough to look the tyrant in the eye, and the hatred he swallowed for all those years has never cooled. But something of the boy who knelt still lingers beneath the pride: an old, deep fear that no amount of power has ever entirely burned away, and that Vegeta would sooner die than admit to. Standing beside Frieza, the leash he spent his whole youth straining against still pulls, just a little, at his throat.",
      abilities: [
        {
          name: 'Rage of a Lone Survivor',
          grant: 'Upgraded Special',
          note: 'Overrides **Saiyan Rage**',
          type: 'Support',
          target: 'Self + AoE (1 panel)',
          energy: '30',
          cooldown: '3 turns',
          range: '2',
          effects: [
            'Gains "Anger" and "Overflow" for **2 turns**.',
            "Pushes all enemies 1 panel away *if they're within 2 panels of self*.",
            'Restores **12% HP** and **30 EN**.'
          ]
        },
        {
          name: 'Hidden Fear of a Ruthless Conqueror',
          grant: 'New Passive',
          effects: [
            'Deals **95% less damage** to allies named Frieza.',
            'Receives **50% more damage** from allies named Frieza.'
          ]
        }
      ]
    },
    {
      name: 'A Prince Without a People',
      partner: 'black-panther',
      desc: 'In Vegeta’s experience, kings are either tyrants or corpses, and his own father managed to be both. So he had no idea what to make of T’Challa, who rules the most advanced nation on Earth and spends his mornings listening to farmers complain about irrigation. The man is strong, for a human. He is dignified, which is more than anyone could say for Kakarot. And he addresses Vegeta by his title, without mockery and without being told to, which nobody else on this planet has ever thought to do. Vegeta finds it unbearable. A prince with no one left to rule has no business being spoken to like one. Lately he trains a little harder whenever T’Challa is watching. It has nothing to do with the question the king once asked him, about the health of his people, which Vegeta still hasn’t answered.',
      abilities: [
        {
          name: 'Someone Worth Outdoing',
          grant: 'New Passive',
          effects: [
            'Gains "Anger" for **2 turns** *whenever Black Panther defeats an enemy*.'
          ]
        },
        {
          name: 'Don\'t Get the Wrong Idea',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'One Ally',
          energy: '20',
          cooldown: '4 turns',
          range: '6',
          effects: [
            'Relocates self to a panel adjacent to the target, ignoring elevation.',
            '**+15% DEF and RES** to self and the target for **1 turn**.',
            'Self gains "Anger" for **2 turns** *if the target is below 50% HP*.'
          ]
        }
      ]
    },
    {
      name: 'Mercy for Another',
      partner: 'krillin',
      desc: 'Vegeta owes his life to a weak little human, and he has never known quite what to do with that. Beaten and broken on Earth, at the mercy of a warrior he would have crushed without a second thought, he was spared — not killed but pitied, and left to crawl away by the very people he had wronged. To a prince who measures all things by strength, being handed his life by a lesser man is a humiliation that gnaws at him to this day. And yet that mercy lodged somewhere he could not pry it loose. It was the first small, inconvenient proof that there might be another way to be, and everything Vegeta has since become grew from it, planted by the last person he would ever have expected to teach him anything.',
      abilities: [
        {
          name: 'Gradual Growth',
          grant: 'New Passive',
          effects: [
            '**+7% ATK and MAG** to "Z Fighters" allies after 8 turns have passed from start of battle.',
            '**+5% ATK and MAG** against "Psychotic Tendencies" or "Galactic Invasion" enemies.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/vegeta.jpg', default: true, rarity: 'common' },
    {
      name: 'Tattered',
      img: 'images/champion-images/costumes/vegeta(tattered).jpg',
      effectName: 'Overwhelmed by Lessers',
      effect: '**+6% MAG**, **-8% DEF and RES**.',
      rarity: 'uncommon'
    },
    {
      name: 'Retro',
      img: 'images/champion-images/costumes/vegeta(retro).jpg',
      effectName: 'Memories of Youth',
      effect: '**+2% REGEN and SPD**.',
      rarity: 'rare'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Vegeta enters the roster.' }
      ]
    }
  ]
};
