/* Femme Soule — Champion data. Drawn by js/champion-sheet.js into champions/femme-soule.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['femme-soule'] = {
  slug: 'femme-soule',
  name: 'Femme Soule',
  realName: 'Femme Soule',
  role: 'Breaker',
  universe: 'drunken-goddess-reflux',
  pronoun: 'her',
  release: { version: 'v1.29.0', date: '2029-09-28' },
  portrait: 'images/champion-images/femme-soule.jpg',
  theme: 'champion-femme-soule',
  bio: {
    tagline: "Once worshipped as a goddess of fertility, then cast aside by a world that chose purity over plenty, Femme Soule became the Demon of Drink: keeper of Pandemonium, Hell's bar, and of every soul that stumbles through its door looking for a way out.",
    paragraphs: [
      "Pandemonium isn't where the damned are sent. It's where the hurting go, drawn down by drink and despair to a bar where no tab comes due and nobody ever has to wake up. Femme pours for all of them, but she waits for only one: her Darling, a soul so tangled up with hers that she would drink it to death before letting it climb back to a world crueler than any Hell. Her love is possessive, reckless and completely sincere. She swallows Darling's pain so he never has to carry it, and she calls keeping him a kindness. Still, she plays fair. Every door out of Pandemonium is real and every glass is honest about its odds, and when her Darling finally chose to close Hell, she nailed herself to the cross with her own keys and said goodbye. The Cataclysm pried those nails loose. Now her Darling stands before her again as The Summoner, looking at her like a stranger, and Femme has never been happier to pour someone a drink.",
      "She fights the way she drinks: Hell's liquor in every glass, odds stacked like a roulette chamber, and card tricks up the sleeve of her uniform. The drunker she gets, the looser the rules of the fight become. Her limits climb, her deceptions get sharper, and the battlefield starts to sway to her whims. Rivals who match her glass for glass don't fall so much as surrender, vomiting up their souls for her to keep. Somewhere under the horns she is still a goddess, generous, fruitful and more than a little unhinged, and she'll share that power with anyone, so long as Darling stays for one more round."
    ],
    quote: "Surrender your life to me, darling. Let's spend eternity together."
  },
  stats: { maxHp: 18000, atk: 0, mag: 0, heal: 0, def: 50, res: 180, acc: 99, crit: 150, critRate: 35, spd: 116, eva: 0, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 7, regen: 4 },
  links: [
    'Drunken Goddess Reflux Universe',
    'Anti-Hero',
    'Demon',
    'Lords of Hell',
    'Transformation Boost',
    'Demon in a Bottle',
    'Gifted by the Gods',
    'Eyes Beyond',
    'Psychotic Tendencies',
    'Misaligned Morals',
    'Rampant Deception',
    'Fatal Attraction'
  ],
  tags: [
    'Enemy Reposition',
    'Taunt',
    'Infliction Resist',
    'Cleanse',
    'Death Prevention',
    'DEF Down',
    'RES Down',
    'ACC Down',
    'EVA Down',
    'MAX HP Down',
    'Damage Over Time',
    'EN Drain',
    'Cooldown Increase',
    'Buff Removal',
    'Forced Target',
    'ATK Up',
    'DEF Up',
    'MAG Up',
    'RES Up',
    'SPD Up',
    'EVA Up',
    'ACC Up',
    'Healing',
    'Affliction Boost',
    'Transformation',
    'Area of Effect',
    'Line Ability',
    'Guaranteed Hit',
    'Summon',
    'ULT Generation',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'Obsession Beyond Sanity',
    effects: [
      '"Fatal Attraction" allies gain **+20% ATK and MAG** in battle.',
      '"Fatal Attraction" allies gain **+8% MAX HP** in battle.',
      '"Demon in a Bottle" allies gain **+12% ATK and MAG** in battle (does not stack with the ATK and MAG bonus above).'
    ]
  },
  colors: {
    accent: '#ec4899',
    leader: '#831843',
    basic: '#f472b6',
    special1: '#db2777',
    special2: '#4c1d95',
    special3: '#3b3644',
    special4: '#9d174d',
    reserveSpecial: '#ec4899',
    corePassive: '#ede9fe',
    passive: '#ede9fe',
    reservePassive: '#a78bfa',
    ultimatum: '#701a75',
    reserveUltimatum: '#a21caf'
  },
  forms: [
    {
      id: 'base',
      name: 'Femme Soule',
      kind: 'base',
      tagline: "Hell's bartender with her wits still about her: teasing, attentive and sober enough to stack every glass in her favor, playing the long game for a soul she has already decided to keep.",
      kit: {
        basic: {
          name: "Hell's Liquor",
          type: 'Support',
          target: 'Self',
          energy: 'None',
          cooldown: 'None',
          range: 'N/A',
          effects: [
            'Inflicts self with a random amount of "Intoxication" for **20 turns** (**20%** chance for 5 stacks, **40%** chance for 3 stacks, **40%** chance for 1 stack).',
            'Inflicts self with an additional 10 stacks of "Intoxication" for **20 turns** *if self has "Rule Reinforcement"*.'
          ]
        },
        specials: [
          {
            name: 'Portable Pandemonium',
            type: 'Support',
            target: '3x1 Area',
            energy: '20',
            cooldown: '6 turns',
            range: '1',
            effects: [
              'Summons a Bar Counter horizontally on the 3 panels directly in front of self in any cardinal direction (north, south, east or west), with self standing one panel behind its center panel.',
              'All 3 panels must be empty.',
              'Replaces the existing Bar Counter *if one is already on the battlefield* (the old one is destroyed).'
            ]
          },
          {
            name: 'New Round',
            type: 'Support',
            target: 'One Enemy',
            energy: '20',
            cooldown: '3 turns',
            range: '8',
            effects: [
              'Inflicts "Duel" to self and the target for **2 turns** *if the target is not "Youth"*.',
              'Inflicts "Thirst for Alcohol" to the target for **2 turns** *if the target is not "Youth" and there is a Bar Counter present*.',
              'Self gains "Rule Reinforcement" for **2 turns** *if any infliction attempted on the target fails to land* ("Thirst for Alcohol" is not attempted without a Bar Counter; does not apply for "Youth" targets).',
              '*If the target is a "Youth" enemy*, they lose **20 EN** instead.'
            ]
          },
          {
            name: 'Cheers',
            type: 'Support',
            target: 'One Enemy',
            energy: '40',
            cooldown: '3 turns',
            range: '3',
            effects: [
              'Inflicts self with a random amount of "Intoxication" for **20 turns** (**20%** chance for 10 stacks, **30%** chance for 5 stacks, **50%** chance for 3 stacks).',
              'Inflicts self with an additional 10 stacks of "Intoxication" for **20 turns** *if self has "Rule Reinforcement"*.',
              '*If the target isn\'t "Youth"*, they\'re inflicted with a random amount of "Intoxication" for **3 turns** (**10%** chance for 20 stacks, **30%** chance for 12 stacks, **60%** chance for 8 stacks).',
              '*If the target is adjacent to a Bar Counter*, each "Intoxication" infliction from this ability (on self, and on the target *if they aren\'t "Youth"*) gains 5 more stacks.',
              'Self gains "Rule Reinforcement" for **2 turns** *if the infliction on the target fails to land* (does not apply for "Youth" targets).',
              '*If the target is a "Youth" enemy*, removes all of their buffs (status effect or otherwise) instead.'
            ]
          },
          {
            name: 'Getting Jiggy',
            type: 'Support',
            target: 'All Allies in Range',
            energy: '40',
            cooldown: '4 turns',
            range: '5',
            effects: [
              'All allies within 5 panels of self gain 2 stacks of "Acceleration" for **2 turns**.',
              'Self gains "Excitement" for **2 turns**.'
            ]
          },
          {
            name: 'Detoxicate',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Nullifies up to 10 stacks of "Intoxication" on self (newest first).',
              'Gains "Taunt" and 2 stacks of "Regeneration" for **1 turn**.'
            ]
          },
          {
            name: 'Playful Smirk',
            type: 'Support',
            target: 'One Enemy',
            energy: '20',
            cooldown: '3 turns',
            range: '5',
            effects: [
              'Inflicts "Anxiety" to the target for **2 turns**.'
            ]
          }
        ],
        corePassive: {
          name: 'Demon of The Drink',
          effects: [
            'Immune to "Poison".',
            'Transforms into Femme Soule (Drunk) *when self has 35 or more stacks of "Intoxication"*.',
            'Inflicts "Vulnerable" to self for **1 turn** at the start of her turn *if Hell\'s Liquor wasn\'t used in either of her last 2 turns* (turns spent transformed don\'t count).',
            "Gains **3% ULT** each time Hell's Liquor is used.",
            'Portable Pandemonium starts the battle off cooldown (usable on turn 1).'
          ]
        },
        passives: [
          {
            name: 'Get Me Drunk',
            effects: [
              '"Intoxication" stacks on self become persistent once they\'ve been on self for more than 4 turns, and stay persistent after transforming.',
              'Femme Soule\'s own abilities can still remove persistent "Intoxication" from self, whatever its source.',
              '"Intoxication" requirement for transforming into Femme Soule (Drunk) is set to 30.'
            ]
          },
          {
            name: 'Deceitful Play',
            effects: [
              'Cheers can be used on allies who aren\'t "Youth".',
              '*If Cheers is used on an ally*, each possible stack amount inflicted on them is reduced by 5.',
              '*If Cheers is used on an ally*, self cannot gain "Rule Reinforcement" from that ability.',
              '*If Cheers is used on an ally*, its cooldown is reduced by **1 turn** after use.'
            ]
          },
          {
            name: 'Bartender of the Helpless',
            effects: [
              'Detoxicate\'s "Taunt" lasts for 1 extra turn.',
              'Allies who Use the Bar Counter also gain "Armor" and "Shield" for **3 turns**.'
            ]
          },
          {
            name: 'Pitying the Water Chasers',
            effects: [
              '**40%** chance that any "Intoxication" infliction dealt to an ally by the Bar Counter is nullified immediately.',
              '*When an ally\'s "Intoxication" is nullified by this passive*, they also have 3 debuffs cleansed (one stack at a time).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Armageddon',
            type: 'Support',
            target: 'All Allies and Enemies',
            range: '∞',
            cost: '100% ULT',
            effects: [
              'Does not affect "Youth" allies or enemies (treated as *if they weren\'t on the field*).',
              'Inflicts self with 9 stacks of "Intoxication" for **20 turns** (guaranteed).',
              '**50%** chance to inflict 9 stacks of "Intoxication" for **3 turns** on each other ally and each enemy (rolled separately).',
              "*If the infliction doesn't land on an ally*, nullifies 3 of their debuffs instead (one stack at a time)."
            ]
          },
          {
            name: 'Last Call',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'Self gains "Last Call" for **3 turns**.'
            ]
          }
        ]
      }
    },
    {
      id: 'drunk',
      name: 'Femme Soule (Drunk)',
      short: 'Drunk',
      kind: 'transformation',
      tagline: 'Past her limit and still pouring: her form slips at the edges, the rules of the fight come unglued, and every glass she drains makes her more dangerous and a little less herself.',
      portrait: 'images/champion-images/transformations/femme-soule(drunk).jpg',
      theme: 'champion-femme-soule-drunk',
      colors: {
        accent: '#fb7185',
        basic: '#fb7185',
        special1: '#be123c',
        special2: '#881337',
        special3: '#9f1239',
        special4: '#6b0f2e',
        reserveSpecial: '#e11d48',
        corePassive: '#fecdd3',
        passive: '#ffe4e6',
        reservePassive: '#fb7185',
        ultimatum: '#881337',
        reserveUltimatum: '#9f1239'
      },
      statChanges: { atk: 310, mag: 400, def: -50, res: -180, acc: 8, eva: 35 },
      kit: {
        basic: {
          name: 'Hand of Fate',
          transforms: "Hell's Liquor",
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '2',
          effects: [
            'Deals **220% ATK** damage to the target.',
            'Deals an additional **120% ATK** damage to the target *if self has "Rule Reinforcement"*.',
            '*If the target is not "Youth"*, **50%** chance for the target to be inflicted with 2 stacks of "Intoxication".'
          ]
        },
        specials: [
          {
            name: 'Acidic Puke',
            transforms: 'Portable Pandemonium',
            type: 'Ranged',
            target: 'All Enemies in 1-Wide Line',
            energy: '50',
            cooldown: '3 turns',
            range: '4',
            effects: [
              'Guaranteed to land.',
              'Pukes 4 panels in any of the 8 directions from self, sweeping through a 1-panel-wide line.',
              'Deals **250% MAG** damage to all enemies caught in the line.',
              'Inflicts 3 stacks of "Poison" for **3 turns** to all enemies caught in the line.',
              '*If an enemy caught is not "Youth"*, **40%** chance for the enemy to be inflicted with 5 stacks of "Intoxication".'
            ]
          },
          {
            name: 'Reaching Your Limit',
            transforms: 'New Round',
            type: 'Support',
            target: 'One Enemy',
            energy: '30',
            cooldown: '3 turns',
            range: '8',
            effects: [
              'Cannot target "Youth" enemies.',
              'Inflicts "Duel" to self and the target for **2 turns**.',
              'Inflicts "Predictable" to the target for **1 turn**.',
              'Self gains "Rule Reinforcement" for **2 turns** *if either infliction on the target fails to land*.'
            ]
          },
          {
            name: 'Selfish Desire',
            transforms: 'Cheers',
            type: 'Support',
            target: 'One Ally or Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '3',
            effects: [
              'Steals all "Intoxication" stacks from the target (each keeps its remaining duration).',
              "Steals **5% of the target's MAX HP** as HP, restoring it to self (cannot kill)."
            ]
          },
          {
            name: 'Abundant Ecstasy',
            transforms: 'Getting Jiggy',
            type: 'Support',
            target: 'All Allies in Range',
            energy: '30',
            cooldown: '3 turns',
            range: '7',
            effects: [
              'All allies within 7 panels of self gain 2 stacks of "Acceleration" for **2 turns**.',
              'Self gains "Excitement" and "Focus" for **2 turns**.'
            ]
          },
          {
            name: 'Drunken Fury',
            transforms: 'Detoxicate',
            type: 'Ranged',
            target: 'AoE (3 panels)',
            energy: '70',
            cooldown: '3 turns',
            range: '3',
            effects: [
              'Deals **520% MAG** damage to all enemies within 3 panels ("Youth" enemies are ignored and take no damage).',
              'Distributes all stacks of "Intoxication" on self as evenly as possible among the enemies hit (each stack keeps its remaining duration; any remainder goes to the enemies nearest to self). *If no enemy is hit*, no stacks are distributed.'
            ]
          },
          {
            name: 'Intimidating Eyes',
            transforms: 'Playful Smirk',
            type: 'Support',
            target: 'One Enemy',
            energy: '20',
            cooldown: '3 turns',
            range: '7',
            effects: [
              'Inflicts persistent "Terrify" to the target for **2 turns**.'
            ]
          }
        ],
        corePassive: {
          name: 'Drunken Collector of Souls',
          transforms: 'Demon of The Drink',
          effects: [
            'Immune to "Poison".',
            'Transforms back into Femme Soule *when self has fewer than 35 stacks of "Intoxication"*.',
            '*Upon landing a final blow on an enemy*, inflicts "Stolen Soul" for **5 turns** to the enemy (inflicts before their defeat).',
            'Using the Wait basic ability removes all stacks of "Intoxication" from self.',
            'Gains **3% ULT** each time Hand of Fate is used.',
            "Hell's Liquor and Hand of Fate share the once-per-turn Basic limit (transforming mid-turn doesn't grant a second Basic)."
          ]
        },
        passives: [
          {
            name: 'Liking It Rough',
            transforms: 'Get Me Drunk',
            effects: [
              '**+1% ATK** per "Intoxication" stack on self.',
              '**+1% EVA** per 4 full stacks of "Intoxication" on self.',
              '"Intoxication" requirement for detransforming into Femme Soule is set to fewer than 30.'
            ]
          },
          {
            name: 'Disgusting Play',
            transforms: 'Deceitful Play',
            effects: [
              "Acidic Puke's line width is increased to 3 panels wide.",
              'Hand of Fate has a **35%** chance to inflict "Poison" for **1 turn**.'
            ]
          },
          {
            name: 'Foggy Mind',
            transforms: 'Bartender of the Helpless',
            effects: [
              "**20%** chance a special ability's cooldown is set to 1 turn *upon being used*.",
              "**30%** chance a special ability doesn't consume EN *upon being used* (rolled separately)."
            ]
          },
          {
            name: 'Heaven or Hell',
            transforms: 'Pitying the Water Chasers',
            effects: [
              '**50%** chance that any "Intoxication" infliction dealt to an enemy by self has its stacks increased by 5.',
              '*If the 50% chance fails*, self is inflicted with 3 stacks of "Intoxication" for **20 turns** instead.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Chaos Trick',
            transforms: 'Armageddon',
            type: 'Support',
            target: 'All Allies and Enemies',
            range: '∞',
            cost: '100% ULT',
            effects: [
              'Sets the cooldown of every special ability of all allies and enemies on the field (self excluded) to a random 1–3 turns (equal chances, rolled per ability), including abilities that are ready to use.',
              'Unique Basic Abilities stay at no cooldown, and ULTIMATUMs are unaffected.'
            ]
          },
          {
            name: 'Triple Deception',
            transforms: 'Last Call',
            type: 'Support',
            target: 'All Allies and Enemies',
            range: '∞',
            cost: '100% ULT',
            effects: [
              'Triples the stacks of every stackable status effect on all allies and enemies (self excluded).',
              "Each unit gains at most 10 extra stacks per status effect, and never more than that status effect's stack limit.",
              'New stacks copy the remaining duration of the stacks they were copied from. Non-stackable status effects and stat buffs are unaffected.'
            ]
          }
        ]
      }
    }
  ],
  summons: ['bar-counter'],
  items: [],
  synergies: [
    {
      name: 'My Darling',
      partner: 'the-summoner',
      desc: "Femme knew The Summoner the instant he was dragged before her. Not by the face, which is new, or the silence, which never used to be there, but by the soul, still tangled with hers exactly as it was the night it first stumbled into Pandemonium looking for a way out. He doesn't remember her. He doesn't remember the glasses, the candles, the long nights at the counter, or the morning he chose to close Hell and she let him, nailing herself up with her own keys so her Darling could walk away clean. She swallowed every last drop of it for him and has never once regretted the taste. Now the Cataclysm has poured him back into her arms, and she is giddy, devoted and more than a little dangerous about it, because she can feel what still moves behind his eyes, the one she has loved through him all along, and she has no intention of being forgotten twice. Whether The Summoner ever remembers is up to him. Whether she lets him out of her sight again is not.",
      abilities: [
        {
          name: 'Pukey Kiss',
          grant: 'Dynamic Special',
          bondRank: 5,
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Femme Soule', cost: '10 EN' }, { who: 'The Summoner', cost: '40 EN · 2 STA' }],
          type: 'Support',
          target: 'Femme Soule',
          cooldown: '4 turns',
          range: '1',
          effects: [
            'The Summoner must be adjacent to Femme Soule.',
            'The Summoner gives all of his "Intoxication" stacks to Femme Soule, doubled (each stack\'s duration is increased by **3 turns**).'
          ]
        },
        {
          name: 'Souls Bound by Fate',
          grant: 'New Passive',
          effects: [
            'The Summoner is inflicted with 1–2 stacks of "Intoxication" (equal chances) for **5 turns** *whenever self uses Hell\'s Liquor*.',
            '**+7% ATK, MAG, DEF and RES**.'
          ]
        }
      ]
    },
    {
      name: 'Drinks Without Limit',
      partner: 'swansea',
      desc: "Most souls who sit across from Femme fold by the third glass. Swansea just asks what's next. Thirteen years drunk, fifteen sober, and one long nightmare adrift in the dark that put the bottle right back in his hand: the old engineer's tolerance was hammered into him by a lifetime of reasons, and Femme has never been so delighted to watch someone outlast her pours. She calls him the best company she's had in ages, and she means it, because nothing earns her respect like a man who can keep up. But she knows exactly what he's drinking against, since it's the same thing every soul in Pandemonium is running from, and that is the part she never says aloud: a man like him should have found her bar years ago, and she would have poured for him gladly, for as long as it took him to forget.",
      abilities: [
        {
          name: 'Unnamed',
          grant: 'Unassigned',
          type: '—',
          target: '—',
          energy: '—',
          cooldown: '—',
          range: '—',
          effects: [
            '—'
          ]
        }
      ]
    },
    {
      name: 'The Fourth Round',
      partner: 'deadpool',
      desc: "Deadpool is the only other soul she has ever met who talks to the same someone she does, the presence just past the edge of the world that never stops watching, and she cannot stand it. Wade waves at the one she loves like an old drinking buddy, plays to them shamelessly and hogs their attention like a man who has never known the meaning of the word, and Femme takes every wink as a declaration of war. Worse, he is the one opponent her game can't finish: a healing factor that laughs off every poison means he can drink her under the table round after round and simply refuse to die, which is a cruel joke when her love ends in death and death is the only thing he's ever wanted. So they keep pouring, a demon who wants Darling all to herself and a mercenary who just wants someone to laugh, both of them glancing past the fight to make sure someone is still looking. It's the one table in Pandemonium where neither has to pretend they can't see.",
      abilities: [
        {
          name: 'Unnamed',
          grant: 'Unassigned',
          type: '—',
          target: '—',
          energy: '—',
          cooldown: '—',
          range: '—',
          effects: [
            '—'
          ]
        }
      ]
    },
    {
      name: 'Lucky Choice',
      partner: 'black-cat',
      desc: "Femme deals in honest odds and dishonest hands: every glass on her counter is exactly as dangerous as it looks, and every card up her sleeve is a lie. Felicia Hardy understood that within a single round, because it's how she has lived her whole life. The thief who sours an enemy's luck on command and the bartender who turns every drink into a coin toss ought to have been rivals; instead they make the most dangerous pair of card sharks in any world, Felicia tilting the odds while Femme picks the glass, neither of them ever losing a bet they actually cared about. Femme adores her for it, a woman with style, nerve and no patience for rules she didn't write herself, though she watches those clever hands very closely whenever Darling is at the table. Some things are not up for grabs.",
      abilities: [
        {
          name: 'Unnamed',
          grant: 'Unassigned',
          type: '—',
          target: '—',
          energy: '—',
          cooldown: '—',
          range: '—',
          effects: [
            '—'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/femme-soule.jpg', default: true, rarity: 'common' },
    {
      name: 'Modern',
      img: 'images/champion-images/costumes/femme-soule(modern).jpg',
      effectName: 'Souls of Sin',
      effect: '**10%** chance to gain one of the following status effects *once per turn* (equal chances, lasting **1 turn**): "Acceleration", "Regeneration", "Focus".',
      rarity: 'rare'
    },
    {
      name: 'Tattered',
      img: 'images/champion-images/costumes/femme-soule(tattered).jpg',
      effectName: 'The Day He Closed Hell',
      effect: '**+4% ATK and MAG** to "Lords of Hell" allies.',
      rarity: 'epic'
    }
  ],
  changelog: [
    {
      version: 'v1.29.0',
      date: '2029-09-28',
      changes: [
        { type: 'release', text: 'Femme Soule enters the roster.' }
      ]
    }
  ]
};
