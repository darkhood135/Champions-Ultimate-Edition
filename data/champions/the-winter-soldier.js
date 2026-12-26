/* The Winter Soldier — Champion data. Drawn by js/champion-sheet.js into champions/the-winter-soldier.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['the-winter-soldier'] = {
  slug: 'the-winter-soldier',
  name: 'The Winter Soldier',
  realName: 'James Buchanan "Bucky" Barnes',
  role: 'Blaster',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/the-winter-soldier.jpg',
  theme: 'champion-the-winter-soldier',
  bio: {
    tagline: 'Captain America’s partner in the fires of World War II, stolen from death and remade into the Cold War’s most feared assassin, James Buchanan “Bucky” Barnes now fights to atone for the blood on his hands as the Winter Soldier.',
    paragraphs: [
      'History remembered Bucky Barnes as a casualty: the young soldier at Captain America’s side who fell from an exploding drone plane in the last days of the war and was swallowed by the icy sea. The truth was crueler. Soviet hands pulled him from the water with his left arm gone and his memory shattered, and they rebuilt him into a weapon. His mind was wiped and rewritten, and his body was kept frozen between missions. That way the ghost his handlers called the Winter Soldier could surface across half a century of assassinations and vanish again without aging a day. When Steve Rogers finally broke through the conditioning and gave him back his name, he gave him back everything else too: every face, every target, every life ended by hands that were his but never by his choice. Bucky does not ask to be forgiven for any of it, and some days he doesn’t believe he deserves to be. Instead he works, quietly and relentlessly, turning the skills his captors drilled into him toward the very people they once sent him to destroy. Beneath the guarded silence and clipped soldier’s speech is still the loyal kid who would have followed his best friend anywhere. With him is a stubborn hope he rarely voices: that one day he might be more than the worst things done in his name.',
      'His captors made sure the weapon would last. A crude copy of the super-soldier formula pushed his strength, speed, stamina and reflexes far past any ordinary man’s, and decades of cryogenic sleep left him barely older than the day he fell. In place of the arm he lost is a cybernetic limb of staggering power. It is strong enough to crush steel and tear through armor, fast enough to catch a blow out of the air, and built to unleash concussive energy and crackling electromagnetic bursts that can fry any machine within reach. Behind it stands the finest training the Cold War could buy. He is a marksman who can make a shot from a mile out and an infiltrator who slips through locked doors and guarded halls like smoke. He has mastered the knife, the fist and nearly every weapon ever made, and he speaks the languages of the many nations he was sent into. He was built to be the perfect tool of someone else’s will. Every day since, he has chosen for himself where to aim it.'
    ],
    quote: "People tell me... I've redeemed myself. And some days... I think that's true. Other days... I don't. Helping people... helps me. To feel... worthwhile again. And maybe, hopefully... it'll help make those days where I really do feel like I've turned a corner... not be so rare."
  },
  stats: { maxHp: 8200, atk: 340, mag: 240, heal: 0, def: 130, res: 90, acc: 97, crit: 160, critRate: 20, spd: 107, eva: 15, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 7, regen: 2 },
  links: [
    'Marvel',
    'Hero',
    'Human',
    'Super Soldier',
    'New Avengers',
    'Wakanda',
    'Mechanical Physiology',
    'Firearm Expert',
    'Tactical Mind',
    'Road to Redemption',
    'Heir to the Mantle',
    'Stalker in the Shadows',
    'Street Level',
    'Lab Experiment'
  ],
  tags: [
    'Enemy Reposition',
    'Anti-Air',
    'Infliction Resist',
    'Damage Reduction',
    'Endurance',
    'DEF Down',
    'RES Down',
    'Damage Over Time',
    'Healing Reduction',
    'EN Drain',
    'ATK Up',
    'DEF Up',
    'MAG Up',
    'RES Up',
    'SPD Up',
    'Healing',
    'Area of Effect',
    'Line Ability',
    'Multi-Hit',
    'Extension',
    'HP Cost',
    'ULT Generation',
    'Resource Refill',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'One Man Army',
    effects: [
      '"Firearm Expert" or "Street Level" allies gain **+12% ATK and MAG** in battle.'
    ]
  },
  colors: {
    accent: '#e5484d',
    leader: '#b4232c',
    basic: '#f05a5f',
    special1: '#5232b0',
    special2: '#3a414b',
    special3: '#0f4a46',
    special4: '#a3adb9',
    reserveSpecial: '#9aa4b0',
    corePassive: '#eeb9bb',
    passive: '#46708f',
    reservePassive: '#7eb0d1',
    ultimatum: '#ffd9dc',
    reserveUltimatum: '#c0262f',
    synergy: '#b6d6ea'
  },
  forms: [
    {
      id: 'base',
      name: 'The Winter Soldier',
      kind: 'base',
      kit: {
        basic: {
          name: 'Vibranium Fist',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **160% ATK** damage to the target.',
            'Pushes the target in the direction of attack by 2 panels.'
          ]
        },
        specials: [
          {
            name: 'Tainted Voltage',
            type: 'Ranged',
            target: 'All Enemies in 1-Wide Line',
            energy: '20',
            cooldown: '1 turn',
            range: '8 panels (chosen direction)',
            effects: [
              'Launches a wave 8 panels in any chosen direction from self, sweeping through a 1-panel-wide line.',
              'Deals **120% MAG** damage to all enemies caught in the line.',
              'Inflicts "Bruise" and "Sting" for **2 turns** to all enemies caught in the line.',
              'All enemies damaged lose **10 EN**.',
              'Restores **1 STA** per enemy damaged.'
            ]
          },
          {
            name: 'Ceaseless Gunfire',
            type: 'Ranged',
            target: 'All Enemies in 5-Wide Line',
            energy: '60',
            cooldown: '4 turns',
            range: '4 panels (chosen direction)',
            effects: [
              'Shoots all enemies 4 panels ahead and 5 panels wide in a chosen direction.',
              'Deals **600% ATK** damage to all enemies shot.',
              '**50%** chance to inflict "Bleed" for **2 turns** to any enemy shot.'
            ]
          },
          {
            name: 'Kraken Impact',
            type: 'Melee',
            target: 'All Enemies in 3-Wide Line',
            energy: '50',
            cooldown: '3 turns',
            range: '3 panels (chosen direction)',
            effects: [
              'Slams all enemies 3 panels ahead and 3 panels wide in a chosen direction.',
              'Deals **320% ATK** damage to all enemies slammed.',
              'Restores **15 EN** per enemy slammed (up to **45 EN**).'
            ]
          },
          {
            name: 'Mechanical Slam',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '3',
            effects: [
              'Deals **200% ATK** damage to the target twice.',
              'Deals **160% ATK** damage to any enemies within 2 panels of the target (target excluded).',
              'Can damage airborne targets.',
              'Grounds airborne targets.'
            ]
          },
          {
            name: 'Hidden Blade',
            type: 'Melee',
            target: 'One Enemy',
            energy: '20',
            cooldown: '3 turns',
            range: '1',
            effects: [
              'Deals **300% ATK** damage to the target.',
              'Inflicts "Bleed" for **5 turns** to the target *if the target does not have "Bleed"*.',
              'Otherwise, inflicts "Deep Wound" for **1 turn** to the target.'
            ]
          },
          {
            name: 'Sparking Malfunction',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Reduces all cooldowns by **2 turns** (excluding this ability).',
              'Loses **20% HP** (of MAX HP, cannot kill).'
            ]
          }
        ],
        corePassive: {
          name: 'Red Star',
          effects: [
            'Endures a fatal blow (*once per battle*).',
            'Consumes STA at half the rate *while below 50% HP* (**1 STA** for 2 panels).',
            'Gains **2% ULT** *when an own ability damages at least one enemy* (*once per ability used*).'
          ]
        },
        passives: [
          {
            name: 'Breaking Conditioning',
            effects: [
              'Immune to "Brainwash" and "Imperius Curse".',
              'Inflictions received have their durations decreased by **1 turn** (minimum of 1 turn).'
            ]
          },
          {
            name: 'Vibranium Guard',
            effects: [
              '**+35% DEF and RES** against ranged attacks *while blocking*.',
              '**+20% DEF and RES** against melee attacks *while blocking*.',
              '**+8% ATK** for **3 turns** per attack received *while blocking* (*once per incoming ability*, up to 4 times in 3 turns).'
            ]
          },
          {
            name: "Assassin's Arsenal",
            effects: [
              'Hidden Blade inflicts "Deep Wound" for an extra turn.',
              'Ceaseless Gunfire infliction chance is increased by 12%.',
              'Dealing damage to an enemy restores **2% HP** (of MAX HP, *once per ability used*).'
            ]
          },
          {
            name: 'Weapon of Hydra',
            effects: [
              '**+10% ATK**.',
              '**+5% SPD**.',
              '**-15% MAX HP**.',
              'Can receive buffs granted to "Villain" allies (including Leader Abilities).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Eldritch Robotics',
            type: 'Ranged',
            target: 'AoE (4 panels)',
            range: '4',
            cost: '100% ULT',
            effects: [
              'Deals **800% ATK** damage to all enemies within 4 panels.'
            ]
          },
          {
            name: 'Surging Strength',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              '**+10% ATK** for **1 turn**.',
              'Cannot gain EN for **1 turn**.',
              'Gains "Overdrive" for **1 turn**.'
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
      name: 'Till the End of the Line',
      partner: 'captain-america',
      desc: 'Steve Rogers is the one thread that runs unbroken through every version of Bucky Barnes: the kid who tagged along, the soldier who fought beside him, and the ghost sent to kill him. Even buried under decades of conditioning, something in the Winter Soldier recognized the man he’d been ordered to destroy. It was Steve’s refusal to raise a hand against him that finally cracked the ice. Bucky has never known what to do with faith like that. He’s carried Steve’s shield and watched his back across two lifetimes, and he still feels the debt sitting heavy in his chest. Steve calls it friendship and insists there’s nothing to repay. Bucky has decided to spend the rest of his life repaying it anyway.',
      abilities: [
        {
          name: 'Stars Crossed',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Captain America', cost: '40 EN' }, { who: 'The Winter Soldier', cost: '40 EN' }],
          type: 'Melee',
          target: 'One Enemy',
          cooldown: '6 turns',
          range: '4',
          effects: [
            'Captain America and The Winter Soldier each deal **450% ATK** damage to the target.',
            '**+15% DEF and RES** to Captain America and The Winter Soldier for **2 turns**.',
            'The Champion with the least EN (between Captain America and The Winter Soldier, prioritizes The Winter Soldier *if equal*) restores **20 EN**.'
          ]
        },
        {
          name: 'Friends Through It All',
          grant: 'New Passive',
          effects: [
            '**+5% ATK** *while Captain America is within 10 panels*.',
            'Gains "Anger" for **3 turns** *when Captain America is defeated*.',
            'All allies gain **+8% DEF and RES** for **3 turns** *when Captain America is defeated* (self excluded).'
          ]
        }
      ]
    },
    {
      name: 'White Wolf',
      partner: 'black-panther',
      desc: 'For most of Bucky’s life, being taken somewhere new meant being put to work. When he was brought to Wakanda, he spent weeks waiting for the order. None came. There was a house by a lake, a few goats that didn’t care who he used to be, and a king who stopped by now and then and talked mostly about the weather. T’Challa never asked how he planned to earn it. The local children took to calling him the White Wolf, and it was the first name in decades that hadn’t come with a mission attached. Bucky has fought under a lot of flags, most of them without any say in it. Wakanda never asked him to fight under theirs. If it’s ever in trouble, he intends to be there before anyone has to call.',
      abilities: [
        {
          name: 'Wolf\'s Pounce',
          grant: 'Upgraded Special',
          note: 'Overrides **Mechanical Slam**',
          type: 'Melee',
          target: 'One Enemy',
          energy: '40',
          cooldown: '2 turns',
          range: '3',
          effects: [
            'Deals **200% ATK** damage to the target twice.',
            'Deals **160% ATK** damage to any enemies within 2 panels of the target (target excluded).',
            'Inflicts "Vibranium Mark" for **2 turns** to the target.',
            'Can damage airborne targets.',
            'Grounds airborne targets.'
          ]
        },
        {
          name: 'Before Anyone Has to Call',
          grant: 'New Passive',
          effects: [
            '*When Black Panther falls below 40% HP*, relocates self to a panel adjacent to him, ignoring elevation (*once per battle*, only *if within 10 panels*; not spent otherwise).',
            'Self gains "Taunt" for **1 turn** and **+20% DEF and RES** for **2 turns** *when this happens*.',
            '"Taunt" on Black Panther ends *when this happens*.'
          ]
        }
      ]
    },
    {
      name: 'Debts in Blood',
      partner: 'iron-man',
      desc: 'Of all the faces the Winter Soldier left behind, Howard and Maria Stark’s are the ones Bucky can never stop seeing, because their son is standing right in front of him. He remembers the snowy road, the wreck and the order he carried out without a flicker of hesitation. He also remembers the look on Tony’s face the day he learned the truth. Bucky has never offered an excuse and never will; he knows no words could make that night right. So he does the only thing left to him. He fights at Tony’s side, takes the hits meant for him, and keeps his distance when the anger flares. He doesn’t expect forgiveness. He’s only grateful, quietly and constantly, that Tony keeps choosing to stand beside him anyway.',
      abilities: [
        {
          name: 'Protective Redirection',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'Self',
          energy: '20',
          cooldown: '4 turns',
          range: 'N/A',
          effects: [
            'Gains "Taunt" for **1 turn**.',
            '"Taunt" duration is extended by **1 turn** *if Iron Man is within 3 panels*.',
            '**+30% DEF and RES** for **1 turn**.'
          ]
        }
      ]
    },
    {
      name: 'Men Out of Time',
      partner: 'wolverine',
      desc: 'Logan is one of the very few people alive who remembers Bucky Barnes from before, as a cocky young soldier in a foxhole in 1944. He’s one of fewer still who crossed paths with what came after. They’re two old soldiers who have each lived far longer than any man should, carrying more blood and more names than they’ll ever say aloud, and neither has much patience for the other’s brooding. Logan doesn’t coddle him, doesn’t absolve him, and doesn’t flinch at the worst of what he’s done; he’s done plenty of the same. For Bucky that’s a rare kind of relief: a man who knows exactly what it costs to keep getting back up, and who simply expects him to.',
      abilities: [
        {
          name: 'Berserk Impact',
          grant: 'Upgraded Special',
          note: 'Overrides **Kraken Impact**',
          type: 'Melee',
          target: 'All Enemies in 3-Wide Line',
          energy: '50',
          cooldown: '3 turns',
          range: '3 panels (chosen direction)',
          effects: [
            'Slams all enemies 3 panels ahead and 3 panels wide in a chosen direction.',
            'Deals **350% ATK** damage to all enemies slammed.',
            'Restores **15 EN** per enemy slammed (up to 45).'
          ]
        },
        {
          name: 'The Cost of Getting Back Up',
          grant: 'New Passive',
          effects: [
            'Endures a fatal blow *while Wolverine is not defeated* (*once per battle*, takes priority over core passive).'
          ]
        }
      ]
    },
    {
      name: 'Weapons Unmade',
      partner: 'batgirl',
      desc: 'Cassandra Cain was raised in silence and learned to read the language of the body before she ever spoke a word. Her father built her from childhood into the perfect killer, just as Bucky’s handlers rebuilt him. She took a life once, as a child, and has refused every day since to take another. In her, Bucky sees the redemption he’s still chasing: someone made into a weapon who chose, against everything she was taught, to be something else. She doesn’t need words to read the guilt he carries, and he doesn’t need them to understand hers. Between the two of them the silence says enough, and side by side in a fight they move like two people who have finally unlearned the same lesson.',
      abilities: [
        {
          name: 'Tracking Voltage',
          grant: 'Upgraded Special',
          note: 'Overrides **Tainted Voltage**',
          type: 'Ranged',
          target: 'All Enemies in 1-Wide Line',
          energy: '20',
          cooldown: '1 turn',
          range: '8 panels (chosen direction)',
          effects: [
            'Launches a wave 8 panels in any chosen direction from self, sweeping through a 1-panel-wide line.',
            'Deals **160% MAG** damage to all enemies caught in the line.',
            'Inflicts "Tracker", "Bruise" and "Sting" for **2 turns** to all enemies caught in the line.',
            'All enemies damaged lose **10 EN**.',
            'Restores **1 STA** per enemy damaged.'
          ]
        }
      ]
    },
    {
      name: "The Harm They Didn't Choose",
      partner: 'dracaena-malfoy',
      desc: "James Barnes recognized the look in Dracaena's eyes long before he knew her story, because he's worn it himself for the better part of a century — the particular hollowness of someone made to do terrible things by a will that wasn't their own, then left holding the guilt once the strings were finally cut. He knows the trap of it intimately: how easy it is to either excuse yourself completely or drown in a blame that was never wholly yours to carry. So he doesn't hand her easy absolution, and he doesn't let her wallow, either. What he offers is the quiet company of someone a little further down the same long road — living proof that you can carry what you were forced to do and still, slowly, become someone worth carrying it.",
      abilities: [
        {
          name: 'Living Proof',
          grant: 'New Passive',
          effects: [
            '**+6% ATK and MAG** to "Road to Redemption" allies.',
            '**+10% DEF and RES** against "Road to Redemption" enemies.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [
    { partner: 'black-widow', name: 'What the Red Room Took' },
    { partner: 'jill-valentine', name: 'Strings Cut' }
  ],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/the-winter-soldier.jpg', default: true, rarity: 'common' },
    {
      name: 'Classic',
      img: 'images/champion-images/costumes/the-winter-soldier(classic).jpg',
      effectName: 'Cold Blooded Killer',
      effect: '**+3% ATK**.',
      rarity: 'rare'
    },
    {
      name: 'Rivals',
      img: 'images/champion-images/costumes/the-winter-soldier(rivals).jpg',
      effectName: 'Again!',
      effect: '**30%** chance for Vibranium Fist to extend into itself (*once per turn*).',
      rarity: 'rare'
    },
    {
      name: 'Retro',
      img: 'images/champion-images/costumes/the-winter-soldier(retro).jpg',
      effectName: 'Sidekick',
      effect: '**+2% ATK and MAG** to all allies.',
      rarity: 'epic'
    },
    {
      name: 'Cinematic',
      img: 'images/champion-images/costumes/the-winter-soldier(cinematic).jpg',
      effectName: 'Saved from the Sea',
      effect: '**+2% SPD**.',
      rarity: 'legendary'
    },
    {
      name: 'Captain America',
      img: 'images/champion-images/costumes/the-winter-soldier(captain-america).jpg',
      effectName: 'Mantle of the Shield',
      effect: 'Blocking negates 40% of ranged attack damage.',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'The Winter Soldier enters the roster.' }
      ]
    }
  ]
};
