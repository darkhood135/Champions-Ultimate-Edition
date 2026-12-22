/* The Hulk — Champion data. Drawn by js/champion-sheet.js into champions/the-hulk.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['the-hulk'] = {
  slug: 'the-hulk',
  name: 'The Hulk',
  realName: 'Robert Bruce Banner',
  role: 'Defender',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/the-hulk.jpg',
  theme: 'champion-the-hulk',
  bio: {
    tagline: 'A brilliant nuclear physicist caught in the blast of his own gamma bomb, Dr. Bruce Banner now shares his body with the Hulk — a towering green giant of limitless rage, and the strongest one there is.',
    paragraphs: [
      'Bruce Banner has spent most of his life running from a monster, and the hardest truth he has ever faced is that the monster was always a part of him. Long before the gamma bomb, he was a frightened boy in a house ruled by his father’s fists. He learned early that every tear and every flash of anger could set off something worse, so he buried them all as deep as they would go. He grew into a quiet, guarded man and one of the finest scientific minds of his generation, until the day a teenager wandered onto the testing range of the bomb he had built. Banner ran onto the field, threw the boy into a trench, and took the full force of the blast himself. That night, everything he had locked away came roaring out. The world has hunted the Hulk ever since: the army that once employed Banner, a public that calls him a menace, even the heroes he stood beside as a founding Avenger before he walked away. Only among the misfits of the Defenders has he found anything close to a place to belong. Through it all, the Hulk wants little more than what he has never been given, which is to be left alone. Yet again and again he finds himself standing between the innocent and something worse than himself. The uneasy truce between the man and the monster has slowly grown into something deeper: two halves of one soul learning that neither can survive without the other.',
      'The Hulk is a force of nature. Gamma radiation remakes Banner’s slight frame into a mountain of green muscle, and his strength has no known ceiling. The madder Hulk gets, the stronger Hulk gets, his power climbing with every surge of fury until he is shattering mountains and shrugging off blows that would level cities. A single bound carries him for miles, and a clap of his hands sends out a shockwave that flattens anything in its path. His gamma-charged body heals from nearly any wound in moments, endures the crushing deep of the ocean and the void of space, and refuses, time and again, to stay down. Behind it all is Banner’s own genius, among the greatest on Earth in the very radiation that made him. He has spent years trying to cure the Hulk, and longer still learning to understand him. The rage that first broke free to shield a frightened little boy was never only a curse. It was a protector all along, and it has never stopped standing guard over those who cannot protect themselves.'
    ],
    quote: 'Why do you attack Hulk? Hulk does not want to fight you. Hulk does not even know you!'
  },
  stats: { maxHp: 18800, atk: 300, mag: 200, heal: 0, def: 190, res: 160, acc: 94, crit: 130, critRate: 10, spd: 96, eva: 0, size: '2x2' },
  vitals: { maxEn: 80, maxSta: 5, regen: 2 },
  links: [
    'Marvel Universe',
    'Hero',
    'Human',
    'Monster',
    'Avengers',
    'Defenders',
    'Supreme Power',
    'Incredible Intelligence',
    'Second Nature',
    'Lab Experiment'
  ],
  tags: [
    'Self-Reposition',
    'Enemy Reposition',
    'Elevation Bypass',
    'Anti-Air',
    'Counter',
    'Taunt',
    'Displacement Immunity',
    'Damage Reduction',
    'Death Prevention',
    'DEF Down',
    'Stun',
    'Forced Target',
    'ATK Up',
    'DEF Up',
    'MAG Up',
    'RES Up',
    'CRIT Up',
    'Healing',
    'Area of Effect',
    'Line Ability',
    'ULT Generation',
    'Resource Refill'
  ],
  leader: {
    name: 'Man or Monster',
    effects: [
      '"Second Nature" allies gain **+18% ATK** in battle.',
      '"Monster" allies gain **+10% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#4ade80',
    leader: '#6b21a8',
    basic: '#86efac',
    special1: '#15803d',
    special2: '#4ade80',
    special3: '#b91c1c',
    special4: '#57534e',
    reserveSpecial: '#4ade80',
    corePassive: '#fecaca',
    passive: '#bbf7d0',
    reservePassive: '#bbf7d0',
    ultimatum: '#365314',
    reserveUltimatum: '#84cc16',
    synergy: '#86efac'
  },
  forms: [
    {
      id: 'base',
      name: 'The Hulk',
      kind: 'base',
      kit: {
        basic: {
          name: 'Gamma Fist',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **150% ATK** damage to the target.',
            'Pushes the target in the direction of attack by 2 panels.',
            '*If the target crashes into another enemy*, deals **100% ATK** damage to both the target and the enemy involved.',
            '*If the target crashes into another enemy*, the enemy involved is pushed in the direction of attack by 1 panel and the target takes their previous spot.'
          ]
        },
        specials: [
          {
            name: 'Monstrous Leap',
            type: 'Melee',
            target: '2x2 Area',
            energy: '30',
            cooldown: '2 turns',
            range: '6',
            effects: [
              'Relocates self to the targeted 2x2 area (4 panels), ignoring elevation.',
              'Deals **300% ATK** damage to all enemies within 2 panels of the landing area (enemies displaced by the landing are still hit).',
              'Inflicts "Bruise" for **2 turns** to all enemies hit.'
            ]
          },
          {
            name: 'Thunder Clap',
            type: 'Ranged',
            target: 'All Enemies in 2-Wide Line',
            energy: '30',
            cooldown: '2 turns',
            range: '10',
            effects: [
              'Sends a shockwave 10 panels in any chosen direction from self, sweeping through a 2-panel-wide line.',
              'Deals **300% MAG** damage to all enemies caught in the line.',
              '**35%** chance to ground airborne enemies caught in the line.',
              'Inflicts "Paralyze" for **1 turn** to the first enemy hit (the closest to self; self chooses *if tied*).',
              '**30%** chance to inflict "Paralyze" for **1 turn** to all other enemies caught in the line.'
            ]
          },
          {
            name: 'Confronting Roar',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              '*If self has fewer than 5 stacks of "Mounting Rage"*, gains "Taunt" for **2 turns**.',
              '*If self has 5 or more stacks of "Mounting Rage"*, restores **50 EN** and **5 STA** and gains "Might" for **2 turns**.'
            ]
          },
          {
            name: 'Seismic Tsunami',
            type: 'Melee',
            target: 'All Enemies in 2-Wide Line',
            energy: '40',
            cooldown: '5 turns',
            range: '5',
            effects: [
              'Rips debris from the ground 5 panels in any chosen direction from self, sweeping through a 2-panel-wide line.',
              'Deals **420% ATK** damage to all enemies caught in the line.',
              'Inflicts "Bruise" for **2 turns** to all enemies caught in the line.'
            ]
          },
          {
            name: 'Gamma Surge',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              '**+30% DEF and RES** for **2 turns**.',
              'Restores **20% HP** (of MAX HP).'
            ]
          },
          {
            name: 'Power Throw',
            type: 'Melee',
            target: 'One Enemy',
            energy: '20',
            cooldown: '3 turns',
            range: '1',
            effects: [
              '*If the target is 1x1*, throws the target 6 panels in a chosen cardinal direction from its current panel, ignoring elevation. The target passes over everything in between and lands on the 6th panel.',
              '*If the target lands on an obstacle or another enemy*, deals **300% ATK** damage to both the target and what it hit, and the target lands on the nearest free adjacent panel.',
              '*If the target lands on a void panel*, deals **400% ATK** damage to the target and it falls (it cannot catch itself on the edge).',
              '*If the target lands on an empty panel*, deals **180% ATK** damage to the target. (If it lands on an ally, the target lands on the nearest free adjacent panel instead.)',
              '*If the target is larger than 1x1*, deals **450% ATK** damage to the target instead.'
            ]
          }
        ],
        corePassive: {
          name: 'Empowered by Anger',
          effects: [
            'Gains "Mounting Rage" for **5 turns** *when receiving an attack* (*once per ability*).',
            'Reduces damage received by **3%** per stack of "Mounting Rage" on self (up to 45%).',
            'Cannot be moved by enemy effects (except portals or teleportation).',
            'Gains **2% ULT** *when receiving an attack* (*once per ability*).'
          ]
        },
        passives: [
          {
            name: 'Green Heart of Empathy',
            effects: [
              '**-12% ATK and MAG**.',
              'All attacks inflict "Retribution" for **1 turn** to their targets.'
            ]
          },
          {
            name: 'Strongest There Is',
            effects: [
              '**+10% CRIT RATE** and **+10% CRIT**.',
              'All buffs on self have their duration extended by **2 turns** *upon defeating an enemy*.',
              'Restores **5% HP** (of MAX HP) and **20 EN** *upon defeating an enemy*.'
            ]
          },
          {
            name: 'Desire for Solitude',
            effects: [
              'Gains **5% ULT** *when no allies or enemies are within 2 panels of self at the start of turn*.',
              'Restores **15% HP** (of MAX HP) *when no allies or enemies are within 3 panels of self at the start of turn*.'
            ]
          },
          {
            name: 'Immeasurable Resistance',
            effects: [
              'Nullifies the first ULTIMATUM attack received, including ULTIMATUMs that are "guaranteed to land" (*once per battle*; the attacker\'s ULT is still spent).',
              'Counters the nullified ULTIMATUM with **500% ATK** damage *if the attacker is within 2 panels*.',
              '**+5% DEF and RES** to all allies.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Puny Creature',
            type: 'Melee',
            target: 'One Enemy',
            range: '1',
            cost: '100% ULT',
            effects: [
              'Deals **1,000% ATK** damage to the target.',
              'Inflicts "Deep Bruise" for **2 turns** to the target.'
            ]
          },
          {
            name: 'Immortal Hulk',
            type: 'Support',
            target: 'Self',
            cost: '100% ULT',
            effects: [
              'Gains persistent "Indestructible" for **2 turns**.',
              'Gains "Taunt" for **2 turns**.',
              'Inflicts "Retribution" for **2 turns** to all enemies within 4 panels.'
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
      name: 'Storm and Fury',
      partner: 'thor',
      desc: 'Most of the world sees the Hulk and runs. Thor sees him and grins. They have clashed since the earliest days of the Avengers, the God of Thunder against the strongest one there is, in battles that leveled mountains and settled nothing, and the question of which of them is truly stronger has never been answered. For the Hulk, that is half the appeal. Thor is one of the precious few who can take everything he has and keep coming, and when the dust clears, the Asgardian claps him on the shoulder like a brother instead of chaining him like a beast. Hulk would never say it aloud, and he would deny it if asked, but there is something close to joy in a fight he doesn’t have to win, against someone who has always treated him as a warrior rather than a monster.',
      abilities: [
        {
          name: 'Thunder Wave',
          grant: 'Upgraded Special',
          note: 'Overrides **Thunder Clap**',
          type: 'Ranged',
          target: 'All Enemies in 2-Wide Line',
          energy: '30',
          cooldown: '2 turns',
          range: '10',
          effects: [
            'Sends a shockwave 10 panels in any chosen direction from self, sweeping through a 2-panel-wide line.',
            'Deals **300% MAG** damage to all enemies caught in the line.',
            '**35%** chance to ground airborne enemies caught in the line.',
            'Inflicts "Paralyze" for **1 turn** to the first enemy hit (the closest to self; self chooses *if tied*).',
            '**30%** chance to inflict "Paralyze" for **1 turn** to all other enemies caught in the line.',
            'Inflicts "Shock" for **2 turns** to all enemies caught in the line.'
          ]
        },
        {
          name: 'Clashing Against the Mightiest',
          grant: 'New Passive',
          effects: [
            '**+8% ATK and MAG** against "Supreme Power" enemies.',
            '**+3% ATK and MAG** to "Supreme Power" allies (self excluded).'
          ]
        }
      ]
    },
    {
      name: 'Genius and Betrayal',
      partner: 'iron-man',
      desc: 'Banner and Stark were among the first to answer the call that formed the Avengers, and in each other they found something rare: a mind that could keep pace. Bruce admires Tony’s brilliance and drive, and Tony is one of the few who has ever seen the Hulk as a problem worth solving instead of a monster worth killing. But Tony solves problems his own way. He built the Hulkbuster armor for the day his friend lost control. When he and his secret council decided the Hulk was too dangerous for Earth, they tricked him onto a ship and launched him into the stars. The Hulk came home with an army and a grudge, and Iron Man was first on his list. Their friendship has never fully healed. They still fight side by side, two geniuses who respect each other completely and trust each other only so far.',
      abilities: [
        {
          name: 'Earth-Destroying Slam',
          grant: 'Upgraded Special',
          note: 'Overrides **Monstrous Leap**',
          type: 'Melee',
          target: '2x2 Area',
          energy: '30',
          cooldown: '2 turns',
          range: '9',
          effects: [
            'Relocates self to the targeted 2x2 area (4 panels), ignoring elevation.',
            'Deals **350% ATK** damage to all enemies within 2 panels of the landing area (enemies displaced by the landing are still hit).',
            'Inflicts "Bruise" for **2 turns** to all enemies hit by the **350% ATK** damage.',
            'Deals **200% MAG** damage to all enemies within 4 panels of the landing area (this damage does not inflict "Bruise").'
          ]
        },
        {
          name: 'Cold Revenge',
          grant: 'New Passive',
          effects: [
            '**+5% ATK and MAG** against "Road to Redemption" enemies.'
          ]
        }
      ]
    },
    {
      name: 'Beasts Within',
      partner: 'wolverine',
      desc: 'The first time Logan came for him, he was an agent of the Canadian government, sent into the northern wilds to bring the Hulk down. He has been coming back ever since. Their fights are legend: claws that can cut through anything against skin that almost nothing can cut, two bodies that heal faster than either can break the other, and neither one with the sense to quit. The Hulk calls him a pest and means it. But Banner understands Logan better than almost anyone. Logan spends every day caging the animal inside him, and Banner has spent his whole life losing that same fight. Above all, the Hulk respects the little man for one thing: no matter how far he gets thrown, Logan always gets back up, and he always looks the Hulk in the eye when he does.',
      abilities: [
        {
          name: 'Fastball Special',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'The Hulk', cost: '10 EN' }, { who: 'Wolverine', cost: '10 EN' }],
          type: 'Support',
          target: 'One Panel',
          cooldown: '6 turns',
          range: '10',
          effects: [
            'Only usable *if Wolverine is within 1 panel of The Hulk*.',
            'The Hulk launches Wolverine to the targeted panel, ignoring elevation.',
            'Wolverine gains "Pinpoint" *upon landing*.'
          ]
        },
        {
          name: 'Overpowering Roar',
          grant: 'Upgraded Special',
          note: 'Overrides **Confronting Roar**',
          type: 'Support',
          target: 'Self',
          energy: '10',
          cooldown: '3 turns',
          range: 'N/A',
          effects: [
            '*If self has fewer than 5 stacks of "Mounting Rage"*, gains "Taunt" for **2 turns**.',
            '*If self has 5 or more stacks of "Mounting Rage"*, restores **50 EN** and **5 STA** and gains "Might" for **2 turns**.',
            'Restores **10% HP** (of MAX HP).'
          ]
        }
      ]
    },
    {
      name: 'Born of Rage',
      partner: 'goku(super-saiyan)',
      desc: 'In Goku, the Hulk met someone he could not make sense of: a man who smiles through every battle and asks strong opponents for a fight the way other people offer a handshake. He has asked the Hulk more times than anyone can count. Hulk keeps telling him no. Hulk does not want to fight. Yet Banner sees something familiar beneath the golden hair. The Super Saiyan was born the day Goku watched his best friend die and his grief turned to fury. It was the same kind of rage that first broke free to shield a frightened boy from a world he couldn’t survive alone. The difference is that Goku learned to carry that fury and set it down again at will, a peace Banner has chased for years. Every so often the Hulk gives in to a sparring match. It may be the only fight of his life where he gets to let go completely and nobody gets hurt.',
      abilities: [
        {
          name: 'Gamma Kamehameha',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Goku (Super Saiyan)', cost: '60 EN' }, { who: 'The Hulk', cost: '20 EN + 2 STA' }],
          type: 'Ranged',
          target: 'All Enemies in 3-Wide Line',
          cooldown: '7 turns',
          range: '7',
          effects: [
            'Only usable *if The Hulk is within 2 panels of Goku* (Super Saiyan).',
            'Goku launches a beam 7 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
            'Goku deals **300% MAG** damage and Hulk deals **300% ATK** damage to all enemies caught in the line.'
          ]
        }
      ]
    },
    {
      name: 'Pawn of Mischief',
      partner: 'loki',
      desc: 'The Avengers exist because Loki tried to use the Hulk. Hungry for revenge on his brother, the God of Mischief cast an illusion of the Hulk wrecking a railway, hoping to draw Thor into a battle that would finish him. Instead, the heroes who came running banded together as Earth’s Mightiest Heroes, with the Hulk among them. The Hulk has never forgotten being made a puppet. The whole world already treats him like a weapon to be aimed, and Loki is the one who actually tried to pull the trigger. The trickster still sees him as a blunt instrument, too simple to see through a lie. That is Loki’s mistake. The Hulk cares nothing for schemes or clever words, which makes him the one problem the liar can’t talk his way out of. And when Loki’s mouth runs too long, the Hulk has a very simple answer.',
      abilities: [
        {
          name: 'Puny God',
          grant: 'Upgraded ULTIMATUM',
          note: 'Overrides **Puny Creature**',
          type: 'Melee',
          target: 'One Enemy',
          range: '1',
          cost: '100% ULT',
          effects: [
            'Deals **1,150% ATK** damage to the target.',
            'Deals an additional **250% ATK** damage to the target *if the target is a "Supreme Power" enemy*.',
            'Inflicts "Deep Bruise" for **2 turns** to the target.'
          ]
        },
        {
          name: 'Green Bane of Asgardians',
          grant: 'New Passive',
          effects: [
            'Able to use Puny Creature (Puny God) on an allied Loki (cannot target a Loki Clone).',
            '**+10% DEF, RES, ATK and MAG** for the rest of battle *when Loki is defeated* (*once only*).',
            'Gains "Confidence" for **2 turns** *when Loki is defeated*.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/the-hulk.jpg', default: true, rarity: 'common' },
    {
      name: 'Modern',
      img: 'images/champion-images/costumes/the-hulk(modern).jpg',
      effectName: 'Man in the Forest',
      effect: '**+3% DEF and RES**.',
      rarity: 'uncommon'
    },
    {
      name: 'Gray',
      img: 'images/champion-images/costumes/the-hulk(gray).jpg',
      effectName: 'Faded Colors',
      effect: '**+7% MAG**.',
      rarity: 'uncommon'
    },
    {
      name: 'Joe Fixit',
      img: 'images/champion-images/costumes/the-hulk(joe-fixit).jpg',
      effectName: 'Subconscious Third Identity',
      effect: '**+3% MAX HP**.',
      rarity: 'rare'
    },
    {
      name: 'Blue',
      img: 'images/champion-images/costumes/the-hulk(blue).jpg',
      effectName: 'Cosmic Power',
      effect: 'Reduces damage received by **3%**.',
      rarity: 'rare'
    },
    {
      name: 'Cinematic',
      img: 'images/champion-images/costumes/the-hulk(cinematic).jpg',
      effectName: 'Always Angry',
      effect: '**+2% ATK and MAG** to "Avengers" allies.',
      rarity: 'epic'
    },
    {
      name: 'World Breaker',
      img: 'images/champion-images/costumes/the-hulk(world-breaker).jpg',
      effectName: 'Shattering Strength',
      effect: '**+5% ATK**.',
      rarity: 'legendary'
    },
    {
      name: 'Green Scar',
      img: 'images/champion-images/costumes/the-hulk(green-scar).jpg',
      effectName: 'Warbound',
      effect: 'Can receive buffs granted to "Galactic Invasion" allies (including Leader Abilities).',
      rarity: 'legendary'
    },
    {
      name: 'Maestro',
      img: 'images/champion-images/costumes/the-hulk(maestro).jpg',
      effectName: 'Conqueror of the World',
      effect: 'Can receive buffs granted to "Villain" allies (including Leader Abilities).',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'The Hulk enters the roster.' }
      ]
    }
  ]
};
