/* Spider-Man — Champion data. Drawn by js/champion-sheet.js into champions/spider-man.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['spider-man'] = {
  slug: 'spider-man',
  name: 'Spider-Man',
  realName: 'Peter Parker',
  role: 'Striker',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/spider-man.jpg',
  theme: 'champion-spider-man',
  bio: {
    tagline: 'Bitten by a radioactive spider and bound by the lesson that great power demands great responsibility, Peter Parker guards the streets of New York as the friendly neighborhood hero known as the Amazing Spider-Man.',
    paragraphs: [
      "For all the wonders that crawl and soar through New York, the city's truest guardian is a kid from Queens who never asked to be extraordinary. Peter Parker was a bright, overlooked science student until a radioactive spider changed the shape of his life — and until a single act of selfishness cost him his Uncle Ben and taught him the lesson he has carried ever since: that great power demands great responsibility. Where others fight for glory or country, Spider-Man fights out of conscience, driven by the quiet certainty that anyone who can help and chooses not to is answerable for what follows. It is why he shows up when no one is watching and no reward is waiting, why he throws himself between the innocent and things far stronger than himself, and why — bruised, exhausted, and outmatched — he refuses to stay down. Beneath the wisecracks lies a young man who has lost more than most and keeps giving anyway, and the jokes he never stops telling are less bravado than armor, the only thing he can afford to bring into a fight that won't cost someone else.",
      'That defiance is matched by a body remade for it. The spider\'s bite granted Parker proportionate strength enough to lift many times his own weight, reflexes and agility that let him flow through a battle like water, and the near-uncanny "spider-sense" that warns him of danger before it strikes. He clings to sheer walls and ceilings as easily as walking, and swings across the skyline on webbing of his own design — the work of a scientific mind as formidable as his physique, forever engineering the edge that keeps him a step ahead of foes who outclass him on paper. But it is not the powers that make him the Amazing Spider-Man. It is that he uses them, again and again, for the friendly neighborhood that never knows his name.'
    ],
    quote: "Hope you were watching, Uncle Ben. 'Cause I did that for you. Kept everyone safe. Kept them from being scared. And I made it fun. It doesn't matter that most of 'em wouldn't have lifted a finger for Peter Parker. That's not why you do it. You do it 'cause it's the right thing to do. Because it's what you would've done. You were more than a father to me, Ben Parker. More than a role model... You were my hero. Now it's my turn. Because from now on, I'm going to be yours! You'll see. I'm going to give it my all! We'll have fun! I'll never quit--and it's going to be amazing!"
  },
  stats: { maxHp: 9600, atk: 340, mag: 300, heal: 0, def: 130, res: 150, acc: 98, crit: 175, critRate: 20, spd: 115, eva: 15, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 10, regen: 2 },
  links: [
    'Marvel Universe',
    'Hero',
    'Anchors of Hope',
    'Human',
    'Web Warrior',
    'New Avengers',
    'Comedic Genius',
    'Heroes of New York'
  ],
  tags: [
    'Self-Reposition',
    'Position Swap',
    'Elevation Bypass',
    'Obstacle Bypass',
    'Anti-Air',
    'Evasion',
    'Counter',
    'Endurance',
    'DEF Down',
    'Stun',
    'ATK Up',
    'MAG Up',
    'DEF Up',
    'RES Up',
    'EVA Up',
    'CRIT Up',
    'SPD Up',
    'HEAL Up',
    'Affliction Boost',
    'Multi-Hit',
    'Area of Effect',
    'ULT Generation',
    'Resource Refill',
    'Improved STA Gain'
  ],
  leader: {
    name: 'Heart of the Friendly Neighborhood',
    effects: [
      '"Web Warrior" allies gain **+15% ATK** and **+10% EVA** in battle.'
    ]
  },
  colors: {
    accent: '#ff5b5b',
    leader: '#dc2828',
    basic: '#ff8585',
    special1: '#2c5fcc',
    special2: '#1a3a8c',
    special3: '#a82d2d',
    special4: '#4a8de0',
    reserveSpecial: '#2c5fcc',
    corePassive: '#5a6270',
    passive: '#c5c8d0',
    reservePassive: '#c5c8d0',
    ultimatum: '#b91c1c',
    reserveUltimatum: '#b91c1c',
    synergy: '#7fc4ec'
  },
  forms: [
    {
      id: 'base',
      name: 'Spider-Man',
      kind: 'base',
      kit: {
        basic: {
          name: 'Swift Combo',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **140% ATK** damage to the target.',
            'Restores **10 EN** to self.'
          ]
        },
        specials: [
          {
            name: 'Crawler Assault',
            type: 'Melee',
            target: 'One Enemy',
            energy: '20',
            cooldown: '2 turns',
            range: '2',
            effects: [
              'Deals **200% ATK** damage to the target 3 times.',
              '**30%** chance to inflict "Deep Bruise" on the target for **2 turns**, rolls 3 times.'
            ]
          },
          {
            name: 'Web Shots',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '7',
            effects: [
              'Deals **30% MAG** damage to the target 8 times.',
              '**25%** chance to inflict 10 stacks of "Web" on the target for **4 turns**, rolls 8 times.'
            ]
          },
          {
            name: 'Sense Tingle',
            type: 'Support',
            target: 'Self',
            energy: '40',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Gains **+15% EVA** for **2 turns**.',
              'Counters the next 3 incoming attacks with **100% MAG** damage (expires after **1 turn**).',
              'Restores **2 STA**.'
            ]
          },
          {
            name: 'Web Swing',
            type: 'Support',
            target: 'One Obstacle or One Panel',
            energy: '10',
            cooldown: '1 turn',
            range: '10',
            effects: [
              "*If the target is an obstacle*, relocates self 1 panel away from the obstacle's panel (closest to original position).",
              '*If the target is a panel*, relocates self 5 panels away from original position in the direction of the targeted panel.',
              'Restores **2 STA**.'
            ]
          },
          {
            name: 'Web Bash',
            type: 'Ranged',
            target: 'One Enemy + AoE (4 panels)',
            energy: '40',
            cooldown: '2 turns',
            range: '6',
            effects: [
              'Deals **260% ATK** damage to the target. *If the target is airborne*, deals **400% ATK** damage instead and nullifies their airborne status.',
              '**35%** chance to inflict "Stun" to the target for **1 turn**.',
              'Deals an additional **120% ATK** damage to any enemies within 4 panels.'
            ]
          },
          {
            name: 'Daring Rescue',
            type: 'Support',
            target: 'One Ally',
            energy: '30',
            cooldown: '3 turns',
            range: '10',
            effects: [
              'Swap positions with an ally. That ally gains **+20% EVA** for **1 turn**.',
              'Self gains **+10% EVA, DEF and RES** for **2 turns**.'
            ]
          }
        ],
        corePassive: {
          name: 'Spider-Sense',
          effects: [
            '**20%** chance to fully evade any incoming attack (rolls before EVA).',
            'Gains **3% ULT** each time an attack is evaded.',
            'Gains **4% EVA, DEF and RES** for the rest of the turn each time an attack is evaded.'
          ]
        },
        passives: [
          {
            name: 'Wall-Crawler',
            effects: [
              'Ignores elevation differences *when targeting or moving*.',
              'STA regen increased to **60% of MAX STA** per turn.'
            ]
          },
          {
            name: 'Great Responsibility',
            effects: [
              '**ATK and MAG +10%** for **2 turns** *whenever an ally receives an attack that deals more than 10% of their HP* (self excluded).',
              '**ATK and MAG +20%** for the rest of battle *when HP falls below 50%*.'
            ]
          },
          {
            name: 'One Last Push',
            effects: [
              'Endures a fatal blow *once per battle*.',
              'Healing received +20%.'
            ]
          },
          {
            name: 'Modified Fluid Canisters',
            effects: [
              'Increases infliction chances by 10%.',
              '**+2% SPD** *while above 20% STA*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Maximum Spider',
            type: 'Ranged',
            target: 'All Enemies AOE',
            range: '6',
            cost: '100% ULT',
            effects: [
              'Deals **300% MAG** damage to all targets.',
              'Inflicts "Spider\'s Web" to all targets for **2 turns**.'
            ]
          },
          {
            name: 'Spider Strength',
            type: 'Melee',
            target: 'One Enemy',
            range: '1',
            cost: '100% ULT',
            effects: [
              'Deals **800% ATK** damage to the target.',
              'Deals an additional **50% ATK** damage to the target per **10 EN** remaining.',
              'Consumes all remaining EN.'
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
      name: 'Wearing the Mask',
      partner: 'miles-morales',
      desc: 'Peter was the legend Miles grew up idolizing, and taking up the mask taught the younger man what Peter had always believed — that "Spider-Man" was never one person\'s name to keep. Mentor and protégé now, they are two halves of the same promise, and in Miles, Peter sees living proof that the responsibility outlasts the man who first shouldered it.',
      abilities: [
        {
          name: 'Spiders In Sync',
          grant: 'New Passive',
          effects: [
            '**+10% ATK** and **+5% EVA**.',
            '*When Spider-Man (Miles Morales) uses an ULTIMATUM*, gain **20% ULT** charge.'
          ]
        },
        {
          name: 'Tandem Swing',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [
            { who: 'Spider-Man', cost: '30 EN · 1 STA' },
            { who: 'Spider-Man (Miles Morales)', cost: '30 EN · 1 STA' }
          ],
          type: 'Ranged',
          target: 'One Enemy + AoE (3 panels)',
          cooldown: '3 turns',
          range: '6',
          effects: [
            'Spider-Man deals **300% ATK** damage to the target.',
            'Spider-Man (Miles Morales) deals **200% MAG** damage to all enemies within 3 panels of the target.',
            '**45%** chance to inflict "Shock" for **2 turns** to any enemy damaged by Spider-Man (Miles Morales).'
          ]
        }
      ]
    },
    {
      name: 'Never Quite Caught',
      partner: 'black-cat',
      desc: "Felicia wanted Spider-Man and never Peter Parker, and for a man who has spent his entire life split between those two halves, few things have ever cut deeper. He loved her anyway, and has never entirely managed to stop. She's the one who makes the danger feel like fun instead of duty, the only partner who can keep pace with him across any rooftop in the city, and a standing temptation toward a looser set of rules than the ones he holds himself to. Peter knows exactly what she is and has never once given up on the better version of her he's certain is in there somewhere — which she finds by turns infuriating and the very reason she keeps coming back.",
      abilities: [
        {
          name: 'Clash of Motivations',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Spider-Man', cost: '50 EN' }, { who: 'Black Cat', cost: '10 EN · 1 STA' }],
          type: 'Melee',
          target: 'One Enemy',
          cooldown: '6 turns',
          range: '3',
          effects: [
            'Spider-Man deals **480% ATK** damage to the target.',
            'Black Cat deals **120% ATK** damage to the target.',
            'Black Cat steals 3 random buffs (one stack at a time) and one random item from the target.'
          ]
        },
        {
          name: 'Getaway Swing',
          grant: 'Upgraded Special',
          note: 'Overrides **Web Swing**',
          type: 'Support',
          target: 'One Obstacle or One Panel',
          energy: '10',
          cooldown: '1 turn',
          range: '10',
          effects: [
            "*If the target is an obstacle*, relocates self 1 panel away from the obstacle's panel (closest to original position).",
            '*If the target is a panel*, relocates self 5 panels away from original position in the direction of the targeted panel.',
            'Restores **2 STA**.',
            'Range (and self relocation *when targeting a panel*) is increased by 2 *if below 50% HP*.',
            'Restores **20 EN** and **6% HP** *if below 30% HP*.'
          ]
        }
      ]
    },
    {
      name: 'True North',
      partner: 'captain-america',
      desc: "To Peter, Cap is the ideal made flesh — the hero he measured himself against as a kid and still does as a man — and when the world saw only a masked menace, it was the Sentinel of Liberty who vouched for him and brought him into the Avengers. Even when the war over registration threw them onto opposing sides, Peter crossed the line to stand with Cap, because the old soldier's conscience has always been the compass his own points toward.",
      abilities: [
        {
          name: 'Shared Conviction',
          grant: 'New Passive',
          effects: [
            '**+7% ATK and MAG**.',
            "*If affected by Captain America's Support or ULTIMATUM abilities*, the effects last for 1 extra turn."
          ]
        },
        {
          name: 'Web Shield',
          grant: 'Upgraded Special',
          note: 'Overrides **Sense Tingle**',
          type: 'Support',
          target: 'Self',
          energy: '40',
          cooldown: '3 turns',
          range: 'N/A',
          effects: [
            'Gains **+15% EVA** for **2 turns**.',
            'Blocking negates 40% of ranged attack damage for **2 turns**.',
            'Counters the next 3 incoming attacks with **100% ATK** damage (expires after **2 turns**).',
            'Restores **2 STA**.'
          ]
        }
      ]
    },
    {
      name: 'A Trust Rebuilt',
      partner: 'iron-man',
      desc: 'Tony Stark was the mentor who armored Peter in Iron Spider red and urged him to step into the light — counsel that would cost Peter nearly everything he loved. Theirs is a bond of admiration soured by betrayal and slowly mended: the brilliant, flawed father-figure and the protégé who learned the hard way that even his heroes could steer him wrong.',
      abilities: [
        {
          name: 'Nano-Web Barrage',
          grant: 'Upgraded Special',
          note: 'Overrides **Web Shots**',
          type: 'Ranged',
          target: 'One Enemy',
          energy: '50',
          cooldown: '2 turns',
          range: '7',
          effects: [
            'Deals **30% MAG** damage to the target 10 times.',
            '**25%** chance to inflict 10 stacks of "Web" on the target for **4 turns**, rolls 10 times.',
            '**10%** chance to inflict "Sting" on the target for **2 turns**, rolls 10 times.'
          ]
        }
      ]
    },
    {
      name: 'Claws and Conscience',
      partner: 'wolverine',
      desc: "On paper they share nothing — the killer who's outlived a century of war and the kid who won't take a life — yet Logan quietly counts Peter among the best of them, and Peter is one of the rare few who can crack the old man's armor with a joke. Opposites in everything and brothers-in-arms all the same, they'd each take a bullet for the other and complain about it the whole way.",
      abilities: [
        {
          name: 'Crawler Barrage',
          grant: 'Upgraded Special',
          note: 'Overrides **Crawler Assault**',
          type: 'Melee',
          target: 'One Enemy',
          energy: '20',
          cooldown: '2 turns',
          range: '2',
          effects: [
            'Deals **215% ATK** damage to the target 3 times.',
            '**30%** chance to inflict "Deep Bruise" on the target for **2 turns**, rolls 3 times.',
            '**30%** chance to inflict "Bleed" on the target for **2 turns**, rolls 3 times.'
          ]
        }
      ]
    },
    {
      name: 'Uneasy Alliance',
      partner: 'the-punisher',
      desc: "Frank Castle's war began with Spider-Man in his crosshairs — tricked into hunting a hero he'd been told was a murderer — and though the guns eventually lowered, the gulf between them never has. Peter sees a good man drowned in his own grief; Frank sees a naïve kid whose mercy will get people killed; and every uneasy alliance since is just a truce drawn across a line neither will ever cross.",
      abilities: [
        {
          name: 'Maximum Suppression',
          grant: 'Upgraded ULTIMATUM',
          note: 'Overrides **Maximum Spider**',
          type: 'Ranged',
          target: 'All Enemies AoE',
          range: '6',
          cost: '100% ULT',
          effects: [
            'Deals **300% ATK** damage to all targets.',
            'Deals **100% MAG** damage to all targets.',
            'Inflicts "Spider\'s Web" to all targets for **2 turns**.'
          ]
        }
      ]
    },
    {
      name: 'Reflection in Red',
      partner: 'deadpool',
      desc: "Wade Wilson looks at Spider-Man and sees everything he wishes he were — the same motormouth in the same red, but on the right side of the line Wade keeps stepping over — and he chases Peter's approval like a man chasing his own reflection. Peter can't stomach the bloodshed and can't quite shake the merc either, forever the straight man to a partner who is his own worst joke told back at him.",
      abilities: [
        {
          name: 'Witty Wisecracks',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'Self + All Enemies AoE',
          energy: '10',
          cooldown: '1 turn',
          range: '3',
          effects: [
            'Restores **20 EN** and **3% HP**.',
            'All enemies within 3 panels (who are above **60 EN**) lose **10 EN**.'
          ]
        }
      ]
    },
    {
      name: 'No Questions Asked',
      partner: 'the-summoner',
      desc: "Peter has spent his whole career being judged by a city that decided what he was long before it ever thought to ask — so when a stranger with no name and no memory turned up in the middle of a fight, he was never going to be the one to make the stranger explain himself first. He made room, threw him a joke instead of an interrogation, and took him at his word. Peter knows no more about what the Summoner is than the Summoner does, and it has yet to change a thing about how he treats him: as somebody who shouldn't have to face the end of everything alone.",
      abilities: [
        {
          name: 'Light of Hope',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'Self',
          energy: '20',
          cooldown: '5 turns',
          range: 'N/A',
          effects: [
            'Gains "Light" for **2 turns**.',
            'Restores **3% HP** for every enemy inflicted with at least 10 stacks of "Web" on the battlefield.'
          ]
        }
      ]
    },
    {
      name: 'Life or Death',
      partner: 'carnage',
      desc: 'Of every horror Peter has ever faced, none unsettles him quite like Carnage. The spider-sense that has warned him of every danger since the day he was bitten falls silent before Cletus Kasady, leaving him blind against a killer who murders for the sheer love of it — the living antithesis of everything "with great power" was ever meant to stand for. Peter refuses to take a life even now, even his, and Carnage knows it and revels in it, laying bodies at his feet to see whether today will finally be the day the hero breaks his own most sacred rule. Holding that line against a monster who wants nothing more than to shatter it is among the hardest fights Spider-Man wages — and he wages it every single time they meet.',
      abilities: [
        {
          name: 'A Threat Beyond Biology',
          grant: 'New Passive',
          effects: [
            'Cannot evade attacks from Carnage.',
            '**+80% DEF and RES** against "Servants of Knull" enemies and allies.'
          ]
        }
      ]
    },
    {
      name: 'The Weight of Doing Nothing',
      partner: 'curly',
      desc: "Peter understands Curly in a way almost no one else can, because he has stood exactly where Curly stands — the night he let a criminal walk past him, and the price his family paid for it, taught him young precisely what the guilt of inaction feels like. So when he looks at Curly, he doesn't see the villain or the coward the world has decided on; he sees a man carrying the same wound that made him, one who was nearly drowned by it rather than remade. Peter won't pretend the failure didn't happen — he knows better than anyone that you can't — but he also knows it doesn't have to be the end of a man's story. He offers Curly no judgment and no easy forgiveness, only the hard-won truth he built his own life on: that you honor the ones you failed by who you choose to become next.",
      abilities: [
        {
          name: 'Our Responsibility',
          grant: 'New Passive',
          effects: [
            '**+5% ATK and MAG** *when within 3 panels of another ally*.',
            '**+3% ATK and MAG** for **2 turns** *when an ally (excluding self) receives an attack within 3 panels*.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/spider-man.jpg', default: true, rarity: 'common' },
    {
      name: 'Infiltration Suit',
      img: 'images/champion-images/costumes/spider-man(infiltration-suit).jpg',
      effectName: 'Shadow Step',
      effect: '**+3% SPD and EVA**.',
      rarity: 'uncommon'
    },
    {
      name: 'Iron Spider',
      img: 'images/champion-images/costumes/spider-man(iron-spider).jpg',
      effectName: "Stark's Enhancements",
      effect: '**+5% CRIT and CRIT RATE**.',
      rarity: 'rare'
    },
    {
      name: 'Symbiote (Black Suit)',
      img: 'images/champion-images/costumes/spider-man(symbiote).jpg',
      effectName: 'Alien Awareness',
      effect: '**+5% MAG and EVA**.',
      rarity: 'epic'
    },
    {
      name: 'Future Foundation',
      img: 'images/champion-images/costumes/spider-man(future-foundation).jpg',
      effectName: 'Fantastic Friend',
      effect: '**+10% MAX HP and SPD** *while a "Fantastic Four" ally is present*.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Spider-Man enters the roster.' }
      ]
    }
  ]
};
