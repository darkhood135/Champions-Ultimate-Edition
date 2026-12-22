/* Anya — Champion data. Drawn by js/champion-sheet.js into champions/anya.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['anya'] = {
  slug: 'anya',
  name: 'Anya',
  realName: 'Anya Musume',
  role: 'Healer',
  universe: 'mouthwashing',
  pronoun: 'her',
  release: { version: 'v1.17.0', date: '2028-09-28' },
  portrait: 'images/champion-images/anya.jpg',
  theme: 'champion-anya',
  bio: {
    tagline: 'The gentle nurse of the freighter Tulpar, failed by everyone who should have protected her and lost to the dark, Anya has been pulled back from death into a second life she was never meant to have.',
    paragraphs: [
      "Anya was the one who took care of everyone else, and no one took care of her. As the Tulpar's nurse she was its quiet, steady heart — the soul who bound the wounds and soothed the fears of a crew that would, in the end, fail her utterly. Isolated aboard a ship with no one to turn to, she was wronged and betrayed in the cruelest way a person can be, abandoned by the very people sworn to keep her safe, and left to carry that terror alone until it consumed her. She died frightened, and she died failed, and for a long time that was all her story was permitted to be. But it is no longer where it ends. Torn back from death and cast into a splintering multiverse, Anya has been handed the one thing her life never once offered her — another chance at simply being, and with it the slow, uncertain, frightening work of becoming something more than the victim the Tulpar made of her. What defines her is the thing that all of it could not kill: a caregiver's heart that fear, betrayal, and death itself never managed to put out.",
      "Even at her most afraid, Anya's first instinct was always to reach for someone else — to steady a shaking hand, to close a wound, to keep another person breathing when she could barely breathe herself. That instinct, and the training beneath it, is what she carries onto a battlefield she never asked to stand on. Where the others around her fight to bring ruin, she fights to hold the line of the living, mending the hurt and drawing the fallen back from the edge with quiet, practiced hands. She is no warrior and has no wish to be one; her strength is the rarer and harder kind — the fierce compassion of someone who knows exactly what it is to be helpless and afraid, and who refuses, now, to let anyone beside her feel that way alone. Resurrected into chaos, the woman no one ever protected has become a protector in her own right — and in reclaiming the power to keep others safe, she begins, at long last, to reclaim herself."
    ],
    quote: "Our worst moments don't make us monsters."
  },
  stats: { maxHp: 4500, atk: 80, mag: 230, heal: 420, def: 40, res: 20, acc: 100, crit: 150, critRate: 30, spd: 117, eva: 45, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 1 },
  links: [
    'Mouthwashing Universe',
    'Hero',
    'Human',
    'Tulpar Crew',
    'Pure Heart',
    'Tactical Mind',
    'Inseparable Pair'
  ],
  tags: [
    'Taunt',
    'Cleanse',
    'Infliction Resist',
    'Damage Reduction',
    'Death Prevention',
    'EN Drain',
    'ATK Up',
    'DEF Up',
    'MAG Up',
    'EVA Up',
    'ACC Up',
    'Healing',
    'HEAL Up',
    'ULT Generation',
    'Resource Refill',
    'STA Support'
  ],
  leader: {
    name: 'Whispers from Another Life',
    effects: [
      '"Road to Redemption" or "Inseparable Pair" allies gain **+10% MAX HP** in battle.',
      '"Tulpar Crew" allies gain **+10% HEAL, DEF and RES** in battle.'
    ]
  },
  colors: {
    accent: '#fb7185',
    leader: '#9f1239',
    basic: '#fb7185',
    special1: '#334155',
    special2: '#be123c',
    special3: '#eef2f5',
    special4: '#6d4b6b',
    reserveSpecial: '#fb7185',
    corePassive: '#fecdd3',
    passive: '#3b4b6b',
    reservePassive: '#64748b',
    ultimatum: '#e11d48',
    reserveUltimatum: '#9f1239',
    synergy: '#fda4af'
  },
  forms: [
    {
      id: 'base',
      name: 'Anya',
      kind: 'base',
      kit: {
        basic: {
          name: 'Textbook Slam',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **50% ATK** damage to the target.',
            'The target loses **10 EN**.',
            '*If another ally is within 3 panels*, that ally gains "Taunt" for **1 turn**.'
          ]
        },
        specials: [
          {
            name: 'Psychological Evaluation',
            type: 'Support',
            target: 'One Ally',
            energy: '50',
            cooldown: '3 turns',
            range: '3',
            effects: [
              'Removes all inflictions from the target.',
              'Target restores **30 EN** and **3 STA**.'
            ]
          },
          {
            name: 'Emergency Medication',
            type: 'Support',
            target: 'One Ally',
            energy: '80',
            cooldown: '5 turns',
            range: '1',
            effects: [
              'The target gains "Indestructible" for **2 turns**.'
            ]
          },
          {
            name: 'Secure Bandages',
            type: 'Support',
            target: 'One Ally',
            energy: '30',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Target restores **450% HEAL** in HP.',
              'Self restores **4 STA**.'
            ]
          },
          {
            name: 'Working Overtime',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              '**+20% HEAL** for **2 turns**.',
              '**-20% EVA, DEF and RES** for **2 turns**.'
            ]
          },
          {
            name: 'Suppressed Rage',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '2 turns',
            range: 'N/A',
            effects: [
              '+30% ULTIMATUM damage on the next usage (cannot exceed 150%).',
              'Removes all stat debuffs on self (status effect or otherwise).'
            ]
          },
          {
            name: 'Seeking Safety',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Restores **8 STA**.',
              '**+15% EVA** for **2 turns**.'
            ]
          }
        ],
        corePassive: {
          name: 'Purity Amidst a Vile Freighter',
          effects: [
            'Immune to "Vulnerable".',
            '**+10% EVA** *while above 80% HP*.',
            'Receives **20% more healing**.',
            "Gains **5% ULT** *upon restoring an ally's HP*."
          ]
        },
        passives: [
          {
            name: 'Do No Harm',
            effects: [
              '**+7% HEAL**.',
              '**-80% ATK**.',
              'Immune to "Duel" and "Retribution".'
            ]
          },
          {
            name: 'Consistently Underestimated',
            effects: [
              '**+2% EVA** for **1 turn** *whenever evading an attack*.',
              '**+4% HEAL** for **3 turns** *whenever evading or receiving an attack*.',
              '**+30% ATK** *when using an ULTIMATUM*.'
            ]
          },
          {
            name: 'Unmatched Empathy',
            effects: [
              '**+10% HEAL** *when targeting an ally below 40% HP*.',
              '**+5% ATK and DEF** to "Pure Heart" allies.'
            ]
          },
          {
            name: 'Forgiving Our Worst Moments',
            effects: [
              '**+12% HEAL** *when targeting a "Road to Redemption" ally*.',
              'Reduces damage received from allies by 60%.',
              '**+20% ACC** for **5 turns** *upon missing an ability*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Alive Despite Everything',
            type: 'Support',
            target: 'All Allies',
            range: '∞',
            cost: '100% ULT',
            effects: [
              'Applies "Indestructible" to all allies below or at **80% HP** for **1 turn**.',
              'Applies "Impenetrable" to all allies above **80% HP** for **1 turn**.',
              '*If any ally did not receive an attack within that 1 turn*, the effect lasts for 1 additional turn (*once per usage*).'
            ]
          },
          {
            name: 'Ending the Abuse',
            type: 'Melee',
            target: 'One Enemy',
            range: '1',
            cost: '100% ULT',
            effects: [
              'Deals **5,000% ATK** damage to the target.',
              'Deals an additional **2,500% ATK** damage to the target *if the target is a "Villain" enemy*.',
              'Deals an additional **2,500% ATK** damage to the target *if the target is Jimmy*.'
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
      name: 'Forgiveness, in Time',
      partner: 'curly',
      desc: "Once, Anya had been glad of Curly — had trusted him, warmed to him, felt the first flicker of something that might have been more, on a ship where he was supposed to be the one she was safe with. That is precisely why his failure cut the way it did: the man who looked away was not a stranger but someone she'd let close, and no betrayal wounds like one from a person you believed was on your side. Seeing him again splits her clean in two. The hurt of it hasn't dissolved because he's broken now — and he is broken, hollowed by a guilt she can read in every step he can't steady and every glance he can't hold. But Anya was never able to stop caring for people, not even the ones who failed her, and least of all this one. Slowly, painfully, through a hurt that may never fully close, she finds she cannot hate the wreck of the man in front of her — and begins to wonder whether forgiveness, if she allows it, might set her free every bit as much as it would him.",
      abilities: [
        {
          name: 'Merciful Salvation',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Curly', cost: '30 EN' }, { who: 'Anya', cost: '40 EN' }],
          type: 'Support',
          target: 'One Ally',
          cooldown: '5 turns',
          range: '5',
          effects: [
            'Target restores **600% HEAL** in HP (from Anya).',
            'Target restores **30 EN**.',
            'Target gains **5% ULT**.'
          ]
        },
        {
          name: 'Haunting Memories',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'Self',
          energy: '20',
          cooldown: '2 turns',
          range: 'N/A',
          effects: [
            'Gains the ability to evade attacks that are guaranteed to land for **2 turns**.',
            'Inflicts "Terrify" to self for **2 turns**.'
          ]
        },
        {
          name: 'Stain of the Dead Pixel',
          grant: 'New Passive',
          effects: [
            '**+15% HEAL** *when targeting a "Hero" ally*.',
            '**-30% HEAL** *when targeting a "Villain" ally*.',
            '**+10% DEF and RES** to Curly.'
          ]
        }
      ]
    },
    {
      name: 'Angels Who Escaped Hell',
      partner: 'dagger',
      desc: "Anya knows the look in Tandy Bowen's eyes, because she has worn it herself — the particular steadiness of someone who learned to give comfort precisely because they went so long without ever receiving any. Both women walked through their own private hell and came out the far side not hardened but somehow kinder, each choosing to become the light for others that no one had thought to be for them. In Dagger, Anya finds the rare peer who understands that healing is not weakness but the hardest kind of strength — that tending another's wounds can be a way of surviving your own. Two angels who clawed their way out of the dark, they mend the world side by side, and, quietly, each other.",
      abilities: [
        {
          name: 'Breaking Free',
          grant: 'New Passive',
          effects: [
            '**+10% HEAL** to "Radiating Light" allies.',
            'Can receive buffs granted to "Radiating Light" allies (including Leader Abilities).'
          ]
        },
        {
          name: 'Professional Care',
          grant: 'Upgraded Special',
          note: 'Overrides **Secure Bandages**',
          type: 'Support',
          target: 'One Ally',
          energy: '30',
          cooldown: '2 turns',
          range: '1',
          effects: [
            'Target restores **550% HEAL** in HP.',
            'Self restores **4 STA**.'
          ]
        }
      ]
    },
    {
      name: 'Deniers of the Dark',
      partner: 'batgirl',
      desc: "Cassandra Cain and Anya were each handed a darkness they never asked for — one raised as a weapon and denied even the words to name it, the other wronged and failed by everyone who should have shielded her — and each made the same quiet, defiant choice: to refuse to become what that darkness wanted of them. Neither pretends the wound isn't there; they simply will not let it hold the pen. In Cassandra, Anya recognizes a kindred defiance — a woman who reclaimed a self that others tried to define for her, and turned the very pain of it toward protecting others from the same. They speak little of what was done to them. They don't have to. Each is, to the other, living proof that the dark does not get the final word.",
      abilities: [
        {
          name: 'Intense Focus',
          grant: 'Upgraded Special',
          note: 'Overrides **Working Overtime**',
          type: 'Support',
          target: 'Self',
          energy: '10',
          cooldown: '4 turns',
          range: 'N/A',
          effects: [
            '**+25% HEAL** for **2 turns**.',
            '**-15% EVA, DEF and RES** for **2 turns**.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/anya.jpg', default: true, rarity: 'common' },
    {
      name: 'Another Life',
      img: 'images/champion-images/costumes/anya(another-life).jpg',
      effectName: 'Walking Corpse',
      effect: '**+5% EVA**, **-50% DEF and RES**.',
      rarity: 'uncommon'
    },
    {
      name: 'Modern',
      img: 'images/champion-images/costumes/anya(modern).jpg',
      effectName: 'A Dream Fulfilled',
      effect: '**+5% HEAL**.',
      rarity: 'rare'
    },
    {
      name: 'Student',
      img: 'images/champion-images/costumes/anya(student).jpg',
      effectName: 'Dedication to Learn',
      effect: '**+1% EVA** for **1 turn** *whenever evading or receiving an attack*.',
      rarity: 'epic'
    },
    {
      name: 'Formal',
      img: 'images/champion-images/costumes/anya(formal).jpg',
      effectName: 'Reluctant Celebration',
      effect: '**+5% ATK and MAG** to "Tulpar Crew" allies.',
      rarity: 'epic'
    }
  ],
  changelog: [
    {
      version: 'v1.17.0',
      date: '2028-09-28',
      changes: [
        { type: 'release', text: 'Anya enters the roster.' }
      ]
    }
  ]
};
