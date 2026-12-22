/* Black Cat — Champion data. Drawn by js/champion-sheet.js into champions/black-cat.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['black-cat'] = {
  slug: 'black-cat',
  name: 'Black Cat',
  realName: 'Felicia Hardy',
  role: 'Plunderer',
  universe: 'marvel',
  pronoun: 'her',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/black-cat.jpg',
  theme: 'champion-black-cat',
  bio: {
    tagline: 'The daughter of a legendary cat burglar who set out to surpass him, Felicia Hardy prowls the rooftops as the Black Cat — a thief of extraordinary skill who answers to no rules but her own.',
    paragraphs: [
      "Felicia Hardy didn't fall into the life; she chose it, and then she trained until she was better at it than the man who inspired her. Raised idolizing a father whose reputation as a master thief outlived his freedom, she set out to eclipse him — and after a violation in her youth left her swearing she would never again be at anyone's mercy, she built herself into someone who never would be. What drives her has never really been the money. It's the rush: the sealed vault, the impossible rooftop, the thrill of taking something everyone swore couldn't be taken. That appetite has landed her on every side of the line at one point or another — thief, rival, reluctant ally, and once or twice something considerably worse — and she is entirely unbothered by the inconsistency, because she keeps to a code of her own making rather than anyone else's. Beneath the flirtation and the swagger is real warmth and a fierce loyalty to the very few people she lets close, chief among them a certain wall-crawler she fell for in the mask long before she had any interest in the man beneath it — a tangle neither of them has ever entirely worked out.",
      "She does it all on skill she earned rather than luck she was handed. Felicia is an Olympic-caliber acrobat and a formidable martial artist, a peerless infiltrator who can defeat any lock, alarm, or security system ever devised, moving through a guarded building like she was never there at all. Retractable claws let her scale sheer walls and tear through steel, a grapple line carries her across the skyline, and enhanced reflexes and night vision make the dark her home ground. Most dangerous of all is the misfortune that trails in her wake — a field of pure bad luck she can turn on an enemy, so that weapons jam, footing gives way, and the odds quietly stop being theirs. Whether the Black Cat is a hero, a criminal, or something in between depends entirely on the night and on what's in the safe — and she wouldn't have it any other way."
    ],
    quote: "I'm not a hero. I'm a thief. Born a thief. Raised a thief. Will die a thief."
  },
  stats: { maxHp: 8000, atk: 360, mag: 130, heal: 0, def: 110, res: 90, acc: 99, crit: 175, critRate: 15, spd: 110, eva: 13, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 10, regen: 2 },
  links: [
    'Marvel Universe',
    'Anti-Hero',
    'Human',
    'Grand Heist',
    'Road to Redemption',
    'Heir to the Mantle',
    'Street Level'
  ],
  tags: [
    'Self-Reposition',
    'Elevation Bypass',
    'Buff Steal',
    'Vulnerability',
    'Damage Over Time',
    'EN Drain',
    'STA Drain',
    'ATK Up',
    'EVA Up',
    'SPD Up',
    'CRIT Up',
    'Stealth Application',
    'Affliction Boost',
    'Area of Effect',
    'Line Ability',
    'Item Steal',
    'ULT Generation',
    'Resource Refill'
  ],
  leader: {
    name: 'The Hardy Legacy',
    effects: [
      '"Grand Heist" allies gain **+20% ATK and MAG** in battle.'
    ]
  },
  colors: {
    accent: '#34c793',
    leader: '#dfe1e6',
    basic: '#d8dae0',
    special1: '#1f8a5f',
    special2: '#0f4a33',
    special3: '#c9ccd4',
    special4: '#e8e9ed',
    reserveSpecial: '#1f8a5f',
    corePassive: '#d8dae0',
    passive: '#dfe1e6',
    reservePassive: '#c9ccd4',
    ultimatum: '#6d1b32',
    reserveUltimatum: '#6d1b32',
    synergy: '#6fdcb4'
  },
  forms: [
    {
      id: 'base',
      name: 'Black Cat',
      kind: 'base',
      kit: {
        basic: {
          name: 'Quick Swipes',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '2',
          effects: [
            'Deals **160% ATK** damage to the target.',
            '**30%** chance to inflict "Bleed" for **2 turns** to the target.'
          ]
        },
        specials: [
          {
            name: 'Breaking Trust',
            type: 'Support',
            target: 'One Ally',
            energy: '30',
            cooldown: '1 turn',
            range: '1',
            effects: [
              'Steals 2 buffs (one stack at a time) from the target.',
              'Steals a random item from the target.',
              'Prioritizes any buffs that buff ATK (strongest first).',
              'Cannot steal persistent buffs.'
            ]
          },
          {
            name: 'Sleight of Hand',
            type: 'Support',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Steals a buff (one stack at a time) from the target.',
              'Steals an additional 2 buffs (one stack at a time) from the target *if self has "Stealth"*.',
              'Steals a random item from the target.',
              'Steals an additional item from the target *if self has "Stealth"*.',
              'Prioritizes any buffs that buff ATK (strongest first).',
              'Cannot steal persistent buffs.'
            ]
          },
          {
            name: 'Claws of the Cat',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '2',
            effects: [
              'Deals **500% ATK** damage to the target.',
              '**70%** chance to inflict "Bleed" for **2 turns** to the target, rolls twice.'
            ]
          },
          {
            name: 'Clean Getaway',
            type: 'Support',
            target: 'One Panel',
            energy: '30',
            cooldown: '4 turns',
            range: '12',
            effects: [
              'Relocates self to the targeted panel.',
              'Gains "Stealth" for **2 turns**.',
              'Restores **2 STA**.'
            ]
          },
          {
            name: 'Catcall',
            type: 'Support',
            target: 'One Ally',
            energy: '30',
            cooldown: '3 turns',
            range: '3',
            effects: [
              'Inflicts "Vulnerable" for **2 turns** to the targeted ally.',
              'Self gains 2 stacks of "Might" for **2 turns**.'
            ]
          },
          {
            name: 'Whip Slash',
            type: 'Ranged',
            target: 'All Champions in 3-Wide Line',
            energy: '40',
            cooldown: '3 turns',
            range: '2 panels (chosen direction)',
            effects: [
              'Slashes all allies and enemies 2 panels ahead and 3 panels wide in a chosen direction.',
              'Deals **280% ATK** damage to all allies and enemies slashed.',
              '**40%** chance to steal a random buff from any slashed enemy or ally.'
            ]
          }
        ],
        corePassive: {
          name: 'The Master Thief',
          effects: [
            '**+2% SPD** for every stolen buff currently active on self.',
            'Ignores elevation *when moving*.',
            '**+25% EVA** *while having "Stealth"*.',
            'Gains **5% ULT** every time a buff is stolen (self only, *once per ability*).'
          ]
        },
        passives: [
          {
            name: 'Silent Step',
            effects: [
              'Gains "Stealth" for **2 turns** *whenever picking up an item* (excludes stealing).',
              'Gains "Stealth" for **1 turn** *whenever stealing an item*.'
            ]
          },
          {
            name: 'Jewels and Relics',
            effects: [
              '+10% to stealing chances.',
              '*When retrieving a random item from a container of any kind*, rolls again for a second item.',
              '**+7% EVA**.'
            ]
          },
          {
            name: 'Sharpened Claws',
            effects: [
              '**+8% ATK**.',
              '+10% to infliction chances (does not apply to stealing).'
            ]
          },
          {
            name: 'Blunt Paws',
            effects: [
              'No longer inflicts "Bleed" with any attacks.',
              'Deals an additional **70% ATK** damage instead of any bleed instances (maintaining the chances of the original inflictions).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Feline Fury',
            type: 'Melee',
            target: 'One Enemy',
            range: '3',
            cost: '100% ULT',
            effects: [
              'Deals **850% ATK** damage to the target.',
              'Inflicts "Bleed" to the target for **2 turns**.'
            ]
          },
          {
            name: 'Predatory Hiss',
            type: 'Support',
            target: 'One Enemy',
            range: '5',
            cost: '100% ULT',
            effects: [
              'Inflicts "Vulnerable" to the target for **3 turns**.',
              'Steals **50 EN** and **4 STA** from the target.'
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
      name: 'Never Quite Caught',
      partner: 'spider-man',
      desc: "Felicia fell for the mask long before she had any use for the man beneath it — the thrill of a partner who could match her stride for stride across a rooftop, who traded quips while the alarms screamed, who made the whole dangerous game feel like it had been built for the two of them. Learning his name spoiled that, and neither has ever fully recovered the balance since; they've been lovers, partners, rivals, and for one bitter stretch something considerably worse. Still she keeps circling back. He's the one person who ever tempted her to be better than she is, and the one she has never stopped trying to tempt in the other direction.",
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
          name: 'Whip of Web',
          grant: 'Upgraded Special',
          note: 'Overrides **Whip Slash**',
          type: 'Ranged',
          target: 'All Champions in 3-Wide Line',
          energy: '40',
          cooldown: '3 turns',
          range: '2 panels (chosen direction)',
          effects: [
            'Slashes all allies and enemies 2 panels ahead and 3 panels wide in a chosen direction.',
            'Deals **100% ATK** damage to all allies and enemies slashed.',
            'Inflicts 20 stacks of "Web" for **2 turns** to all allies and enemies slashed.',
            '**40%** chance to steal a random buff from any slashed enemy or ally.'
          ]
        }
      ]
    },
    {
      name: 'A Familiar Silhouette',
      partner: 'batman',
      desc: "Felicia took one look at the Dark Knight and saw the most interesting challenge of her career — a man with no weakness she can find, nothing she can charm, and a city positively full of things she'd like to steal. Batman, to her considerable irritation, was not remotely impressed. He has met her kind before, knows every step of this particular dance by heart, and long ago ran out of patience for cat burglars who think a smile constitutes an alibi. She'll keep at it regardless. It's the first time in years the game has been genuinely difficult, and she has no intention of walking away from that.",
      abilities: [
        {
          name: 'Prowling in the Dark',
          grant: 'New Passive',
          effects: [
            '**+5% ATK** *while having "Stealth"*.',
            'Consumes half the STA *while having "Stealth"*.',
            'Using Catcall on Batman does not inflict "Vulnerable".'
          ]
        },
        {
          name: 'Perfect Getaway',
          grant: 'Upgraded Special',
          note: 'Overrides **Clean Getaway**',
          type: 'Support',
          target: 'One Panel',
          energy: '30',
          cooldown: '4 turns',
          range: '12',
          effects: [
            'Relocates self to the targeted panel.',
            'Gains 2 stacks of "Stealth" for **2 turns**.',
            'Restores **2 STA** and **10 EN**.'
          ]
        }
      ]
    },
    {
      name: 'Nothing Worth the Bullet',
      partner: 'the-punisher',
      desc: "Felicia is one of the very few in the criminal world who understands precisely what Frank Castle is, which is exactly why she gives him the widest berth she can manage. He knows who she is, too, and has never once come for her — because for all she has taken over the years, she has never put a body in the ground, and Frank does not waste bullets on thieves. It's an understanding rather than an alliance: she keeps her hands clean and stays well out of his way, he tolerates her existence, and both of them know exactly what happens the day she crosses that line.",
      abilities: [
        {
          name: 'Expected Retaliation',
          grant: 'New Passive',
          effects: [
            '**+8% EVA** against ranged attacks.',
            '**20%** chance to counter received melee attacks with **100% ATK** damage.'
          ]
        }
      ]
    },
    {
      name: 'Lucky Choice',
      partner: 'femme-soule',
      desc: "Felicia has cased casinos, cracked crime lords' vaults and sat at every kind of high-stakes table there is, and she knows a rigged game when she sees one. Femme's isn't, and that's what hooked her. Every glass on that counter is exactly as dangerous as it looks; the cheating happens up the sleeve, in plain sight, with a smile, and Felicia hasn't respected a dealer that much in years. Put the two of them on the same side of the table and the odds simply stop belonging to anyone else: Felicia's bad luck curdles around the opposition while Femme picks the glass, and the house never loses. Femme is a demon, a goddess and a jealous lover all at once, and Felicia has no illusions about which of the three would win if she ever got too close to that Darling of hers. That's fine. She's never needed to steal everything in the room, only the things worth the risk.",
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
    { name: 'Classic', img: 'images/champion-images/black-cat.jpg', default: true, rarity: 'common' },
    {
      name: 'Rivals',
      img: 'images/champion-images/costumes/black-cat(rivals).jpg',
      effectName: 'Crossed My Path',
      effect: '**+3% SPD and ATK**.',
      rarity: 'uncommon'
    },
    {
      name: 'Spider',
      img: 'images/champion-images/costumes/black-cat(spider).jpg',
      effectName: 'Masked Maniacs',
      effect: '**+10% CRIT RATE** *when within 2 panels of Spider-Man*.',
      rarity: 'rare'
    },
    {
      name: 'Luxury',
      img: 'images/champion-images/costumes/black-cat(luxury).jpg',
      effectName: 'Riches Galore',
      effect: '+5% to stealing and infliction chances.',
      rarity: 'epic'
    },
    {
      name: 'Swimsuit',
      img: 'images/champion-images/costumes/black-cat(swimsuit).jpg',
      effectName: 'Fun in the Sun',
      effect: '**+5% EVA** and **+2% SPD**.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Black Cat enters the roster.' }
      ]
    }
  ]
};
