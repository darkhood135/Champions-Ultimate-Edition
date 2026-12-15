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
    tagline: 'The last prince of a merciless warrior race, Vegeta descends upon Earth as its would-be conqueror — a Saiyan of monstrous power who kneels to no one and believes, to his core, that the strong were born to rule the weak.',
    paragraphs: [
      "Vegeta is what Goku might have become had he never lost the cruelty bred into his blood. Prince of the Saiyans, raised in a culture that measured worth in conquest and body counts, he carries his royal lineage like a birthright to the entire universe — and his pride is not one trait among many but the whole of him, the engine behind every act of savagery he commits without a flicker of remorse. He came to Earth chasing the Dragon Balls and the immortality that would make his dominion eternal, and he treats every life beneath his own as an obstacle or an amusement, cutting down even his fellow Saiyan the instant the man ceased to be useful to him. Mercy, to Vegeta, is a disease that infects the weak. Yet for all his monstrousness, what truly defines his time on Earth is the wound he never saw coming: humbled for the first time in his life by a low-born Saiyan he'd dismissed as trash and a rabble of lesser creatures, bloodied and forced to flee, his body will heal long before his pride does. He does not retreat broken. He retreats insulted — and swearing, with everything he has, that it will never happen twice.",
      "The power backing that arrogance is, at this moment, greater than anything Earth's defenders have ever faced. Vegeta's strength, speed, and ferocity tower over every warrior sent against him, his mastery of ki loosing devastating blasts like the violet torrent of his Galick Gun — a beam that can answer even Goku's Kamehameha head-on. And when brute force isn't enough, he unveils the Saiyan race's most terrible weapon: hurling a sphere of light into the sky as a false moon, he swells into a Great Ape, a towering monster with his every ounce of power multiplied tenfold, laying waste to everything beneath him. He is defeated on Earth, but only barely, and only together — and as his pod streaks back into the stars, the most dangerous truth about the Saiyan Prince is that this humiliation is not the end of him. It is the beginning of an obsession that will make him stronger than anyone yet dares imagine."
    ],
    quote: "We're going to wait for him to show his cowardly face...then we'll make him watch while we kill his son and all of his friends."
  },
  stats: { maxHp: 7800, atk: 280, mag: 370, heal: 0, def: 120, res: 130, acc: 97, crit: 150, critRate: 25, spd: 108, eva: 15, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 2 },
  links: [
    'Dragon Ball Universe',
    'Villain',
    'Saiyan',
    'Supreme Power',
    'Frieza Force',
    'Galactic Invasion',
    'Elite Class',
    'Prideful Personalities',
    'Echo of the Past'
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
      '"Galactic Invasion" or "Saiyan" allies gain **+12% ATK and MAG** in battle.',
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
      desc: "To Vegeta, there is no insult in all the universe like Kakarot. A low-class Saiyan, born beneath him by every measure a prince is raised to respect, somehow clawed his way high enough to humble the royal bloodline itself — and that wound festers in Vegeta's pride like nothing ever has. He does not thank Goku for sparing his life; he despises him for it, for the pity buried in the mercy. From the moment his pod tears away from Earth, every waking hour bends toward a single purpose: to grow strong enough to wipe out that humiliation, and prove at last that the Prince of all Saiyans kneels to no one — least of all to Kakarot.",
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
      desc: "Every cruelty in Vegeta traces back to the creature who owns him. Frieza slaughtered his people, shattered his world, and forged the proud prince into a weapon for the empire that orphaned him — and Vegeta serves, because he has learned in blood what becomes of those who don't. Behind the sneer and the obedience burns a hatred without a bottom, and a single secret dream: to grow strong enough, one day, to look the tyrant in the eye and take back everything stolen from him. For now he swallows it, and smiles, and obeys — biding his time beneath a master he fears more than death and despises more than anything in all creation.",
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
      name: 'Mercy for Another',
      partner: 'krillin',
      desc: 'Vegeta owes his life to a weak little human, and he has never known quite what to do with that. Beaten and broken on Earth, at the mercy of a warrior he would have crushed without a second thought, he was spared — not killed but pitied, and left to crawl away by the very people he had wronged. To a prince who measures all things by strength, being handed his life by a lesser man is a humiliation that gnaws at him to this day. And yet, buried far beneath the pride, that mercy lodged somewhere he could not pry it loose — a small, inconvenient seed of proof that there might be another way to be, planted by the last person Vegeta would ever have expected to teach him anything.',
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
      effect: '**+6%** MAG, **-8%** DEF and RES',
      rarity: 'uncommon'
    },
    {
      name: 'Retro',
      img: 'images/champion-images/costumes/vegeta(retro).jpg',
      effectName: 'Memories of Youth',
      effect: '**+2%** REGEN and SPD',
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
