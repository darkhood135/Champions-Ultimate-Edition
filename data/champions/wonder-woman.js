/* Wonder Woman — Champion data. Drawn by js/champion-sheet.js into champions/wonder-woman.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['wonder-woman'] = {
  slug: 'wonder-woman',
  name: 'Wonder Woman',
  realName: 'Diana of Themyscira',
  role: 'Defender',
  universe: 'dc',
  pronoun: 'her',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/wonder-woman.jpg',
  theme: 'champion-wonder-woman',
  bio: {
    tagline: 'Princess of the immortal Amazons, shaped by the gods and sent forth from a hidden paradise into a world at war, Diana fights as Wonder Woman — a warrior of peerless skill and an unshakable champion of peace, truth, and compassion.',
    paragraphs: [
      "Wonder Woman is the rarest thing a warrior can be: one who fights for peace and means it. Raised on the hidden island of Themyscira among the immortal Amazons — a sisterhood of women forged in battle yet devoted to wisdom and love — Diana grew up the finest fighter of a race with millennia to perfect the art, and then chose to leave paradise behind to carry her people's ideals into a broken world of strangers. That is the paradox at the heart of her, and the source of everything remarkable about her. She leads with compassion where others lead with fear or force, seeking always to redeem an enemy before she defeats one, to understand before she strikes, to see in humanity the best of what it could be and hold it to that standard. Yet she is no naïf and no pacifist. Where Superman and Batman bind themselves with absolute rules, Diana carries a warrior's clear-eyed resolve: when mercy has been offered and refused and lives hang in the balance, she will do what must be done without flinching. Truth is sacred to her, cowardice and cruelty are the only things she cannot abide, and she loves a world that has rarely earned it — fiercely, and on purpose.",
      "The power to back that conviction was gifted by the gods themselves. Diana's strength, speed, and durability stand among the mightiest on Earth, enough to trade blows with beings that could level cities, and she carries a lifetime of Amazonian training that makes her perhaps the single greatest hand-to-hand and armed combatant alive. At her hip coils the Lasso of Truth, an unbreakable golden cord that compels any it binds to speak only what is real; upon her wrists sit the indestructible Bracelets that turn aside bullets and blasts with a flick; and in her hands, tiara, sword, and shield become extensions of a will honed over a lifetime of discipline. But her deadliest weapons were never the gods' gifts. It is the compassion she wields with the very same hands that can end any battle — the unbreakable belief that even in a world of war, love is the stronger and braver thing."
    ],
    quote: "For there is at least one truth, and both of us know it. It's one of the things that calls us to each other, despite everything. Because someday our battles will end. And there would be no greater tragedy... than facing that end alone."
  },
  stats: { maxHp: 14200, atk: 370, mag: 210, heal: 0, def: 170, res: 160, acc: 98, crit: 175, critRate: 10, spd: 111, eva: 10, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 9, regen: 3 },
  links: [
    'DC',
    'Hero',
    'Amazon',
    'Justice League',
    'Tactical Mind',
    'Weight of the Crown',
    'Supreme Power',
    'Gifted by the Gods',
    'Fierce Combatant'
  ],
  tags: [
    'Self-Reposition',
    'Anti-Air',
    'Counter',
    'Damage Reduction',
    'Endurance',
    'DEF Down',
    'Vulnerability',
    'Damage Over Time',
    'Forced Target',
    'Buff Removal',
    'Chain',
    'Extension',
    'ATK Up',
    'DEF Up',
    'RES Up',
    'MAG Up',
    'Healing',
    'ULT Generation',
    'Resource Refill',
    'Resource Reveal'
  ],
  leader: {
    name: 'The Mighty Amazon',
    effects: [
      '"Fierce Combatant" or "Gifted by the Gods" allies gain **+15% ATK and DEF** in battle.',
      '"Amazon" allies gain **+10% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#e11d48',
    leader: '#a16207',
    basic: '#fb7185',
    special1: '#1e40af',
    special2: '#ca8a04',
    special3: '#be123c',
    special4: '#475569',
    reserveSpecial: '#e11d48',
    corePassive: '#dbe4ff',
    passive: '#d4d8e0',
    reservePassive: '#d4d8e0',
    ultimatum: '#9f1239',
    reserveUltimatum: '#a16207',
    synergy: '#fb7185'
  },
  forms: [
    {
      id: 'base',
      name: 'Wonder Woman',
      kind: 'base',
      kit: {
        basic: {
          name: 'Flying Fists',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '5',
          effects: [
            'Deals **190% ATK** damage to the target.',
            'Inflicts "Bruise" for **1 turn**.',
            'Relocates self to one panel in front of the target (from direction of attack).'
          ]
        },
        specials: [
          {
            name: 'Battle Cry',
            type: 'Support',
            target: 'Self',
            energy: '40',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              '**+20% DEF and RES** for **2 turns**.',
              'Nullifies the next 2 received melee attacks and counters with **250% ATK** damage (expires after **1 turn**).',
              'Nullifies the next 2 received ranged attacks and reflects them back at the user(s) for 50% of the damage (expires after **1 turn**).'
            ]
          },
          {
            name: 'Lasso of Truth',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '3 turns',
            range: '5',
            effects: [
              'Removes all buffs from the target.',
              'Inflicts "Vulnerable" to the target for **2 turns**.',
              "Reveals the target's resources for **2 turns**."
            ]
          },
          {
            name: 'Sword of Hephaestus',
            type: 'Melee',
            target: 'One Enemy',
            energy: '50',
            cooldown: '2 turns',
            range: '3',
            effects: [
              'Deals **450% ATK** damage to the target.',
              'Inflicts "Bleed" and "Retribution" to the target for **2 turns**.'
            ]
          },
          {
            name: "Warrior's Honor",
            type: 'Support',
            target: 'One Enemy',
            energy: '20',
            cooldown: '3 turns',
            range: '5',
            effects: [
              'Inflicts "Duel" to self and the target for **2 turns**.',
              '**+20% ATK** for **2 turns**.'
            ]
          },
          {
            name: 'Tiara Fling',
            type: 'Ranged',
            target: 'One Enemy + Chain (up to 2)',
            energy: '35',
            cooldown: '3 turns',
            range: '8',
            effects: [
              'Deals **80% ATK** damage to the target.',
              'Inflicts "Retribution" to the target for **2 turns**.',
              'Chains to another enemy *if that enemy is within 5 panels* (up to 2 times).',
              'Cannot hit the same enemy twice within the same attack.'
            ]
          },
          {
            name: 'Chance to Strike',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '1 turn',
            range: '2',
            effects: [
              'Deals **300% ATK** damage to the target.',
              '**50%** chance to inflict "Bruise" to the target for **2 turns**.',
              'Extends into itself once for every 2 full turns since its last use (maximum of four extensions).'
            ]
          }
        ],
        corePassive: {
          name: 'Power of Olympus',
          effects: [
            'Dealing damage has a **30%** chance to apply "Might", "Overflow", "Pinpoint" or "Light" to self (chosen at random, *once per ability*).',
            'Reduces damage received by **80%** for the first turn of battle (*once only*).',
            'Gains **1% ULT** each time an attack lands (self only).'
          ]
        },
        passives: [
          {
            name: 'Bracelets of Submission',
            effects: [
              'Blocking negates 60% of ranged attack damage.',
              "Blocking has a **50%** chance to reflect ranged attacks back at the user(s) for 30% of the attack's damage."
            ]
          },
          {
            name: 'Enduring Spirit',
            effects: [
              '"Retribution" inflictions dealt to enemies have a **50%** chance to last an additional turn per instance.',
              'Endures a fatal blow (*once per battle*).',
              'Restores **120 EN** and **9 STA** *upon enduring a fatal blow*.'
            ]
          },
          {
            name: 'Necessity of War',
            effects: [
              '**+10% ATK** for the rest of battle for each enemy defeated by self or an ally (up to 40%).',
              'Restores **30 EN** and **10% HP** *upon defeating an enemy*.'
            ]
          },
          {
            name: 'Princess of Themyscira',
            effects: [
              '**+10% DEF and RES** to "Amazon" allies (self excluded).',
              'Reduces damage received by **10%** *while there is at least one other "Amazon" ally standing*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: "A Warrior's End",
            type: 'Melee',
            target: 'One Enemy',
            range: '3',
            cost: '100% ULT',
            effects: [
              'Deals **500% ATK** damage to the target, plus an additional **50% ATK** per attack landed since the last use of this ULTIMATUM (self only, up to **+1000% ATK**).',
              'Inflicts 3 stacks of Bleed to the target for **3 turns** *if at least 10 attacks landed since the last use of this ULTIMATUM*.',
              'Can target airborne enemies.'
            ]
          },
          {
            name: 'United Sisters',
            type: 'Support',
            target: 'All Allies',
            range: '10',
            cost: '100% ULT',
            effects: [
              '**+20% ATK, MAG, DEF and RES** to all "Amazon" allies within range for **3 turns**.'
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
      name: 'Hope Made Flesh',
      partner: 'superman',
      desc: 'Diana and Clark are the two great hopeful hearts of their world — each blessed with power beyond mortal reckoning, each an outsider who could have stood apart from humanity and instead chose, wholly and freely, to love it. She came to mankind as an ambassador and he was raised as one of their own, yet they arrived at the very same devotion, and in one another they found the rarest thing of all: an equal who leads not with fear or force but with compassion. There is no one whose faith in a better world Diana trusts more completely, and no one she would sooner stand beside to hold the line for it.',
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
          name: 'Solar Strike',
          grant: 'Upgraded Special',
          note: 'Overrides **Chance to Strike**',
          type: 'Melee',
          target: 'One Enemy',
          energy: '40',
          cooldown: '1 turn',
          range: '4',
          effects: [
            'Deals **300% ATK** and **100% MAG** damage to the target.',
            '**70%** chance to inflict "Bruise" to the target for **2 turns**.',
            'Extends into itself once for every 2 full turns since its last use (maximum of four extensions).'
          ]
        }
      ]
    },
    {
      name: 'Two Kinds of Strength',
      partner: 'batman',
      desc: "Diana has fought beside few mortals who ever truly earned an Amazon's respect as a warrior, and Batman is chief among them — his will, his discipline, and his refusal to yield are things she honors without reservation. What she cannot make peace with is the darkness he has chosen to live inside, the compassion he denies himself as though it were a weakness rather than the greatest strength of all. She is the warmth he keeps forever at arm's length, and he the shadow she wishes she could coax back into the light; they have stood on opposite sides when honor demanded it, and trusted each other absolutely in every fight that mattered.",
      abilities: [
        {
          name: 'Tracking Tiara',
          grant: 'Upgraded Special',
          note: 'Overrides **Tiara Fling**',
          type: 'Ranged',
          target: 'One Enemy + Chain (up to 3)',
          energy: '35',
          cooldown: '3 turns',
          range: '10',
          effects: [
            'Deals **140% ATK** damage to the target.',
            'Inflicts "Retribution" and "Tracker" to the target for **2 turns**.',
            'Chains to another enemy *if that enemy is within 5 panels* (up to 3 times).',
            'Cannot hit the same enemy twice within the same attack.'
          ]
        },
        {
          name: 'Loyalty and Friendship',
          grant: 'New Passive',
          effects: [
            '*If a "Justice League" ally is about to receive a fatal blow within 10 panels*, repositions self beside the ally and interrupts the enemy\'s attack (*once per battle*, self excluded).',
            'The rescued ally restores **5% HP**.'
          ]
        }
      ]
    },
    {
      name: 'Hidden Nations',
      partner: 'black-panther',
      desc: 'The first time Diana walked through Wakanda’s Golden City, she had to stop for a moment, because it felt like home. Here was a nation that had kept its wonders to itself and its people safe, and had paid for it the way Themyscira did, in the quiet knowledge of everyone it hadn’t helped. She has never quite known how to explain that guilt to anyone. T’Challa needed no explanation. He kneels to Bast the way she kneels to her own gods, with love and a few pointed questions. She teases him for weighing every word as though a treaty hung on it, and he reminds her that one usually does. Diana left her home to show the world a better way to live. In T’Challa she sees someone attempting the same thing without ever being able to leave his.',
      abilities: [
        {
          name: 'Beyond the Veil',
          grant: 'New Passive',
          effects: [
            '**+10% ATK** *while Black Panther has "Taunt"*.'
          ]
        },
        {
          name: 'Lasso of Shared Truth',
          grant: 'Upgraded Special',
          note: 'Overrides **Lasso of Truth**',
          type: 'Ranged',
          target: 'One Enemy',
          energy: '30',
          cooldown: '3 turns',
          range: '5',
          effects: [
            'Removes all buffs from the target.',
            'Inflicts "Vulnerable" to the target for **2 turns**.',
            'Reveals the target\'s resources for **2 turns**.',
            'Applies 2 random buffs removed by this ability to Black Panther for **2 turns** *if he is within 5 panels of Wonder Woman* (one stack at a time).'
          ]
        }
      ]
    },
    {
      name: 'Children of the Pantheons',
      partner: 'thor',
      desc: 'Diana understands the weight Thor carries, because it is also her own — the blood of the old gods, and the duty to spend that gift shielding mortals who will never fully grasp what it costs. In the son of Odin she found a warrior of a distant pantheon whose honor mirrors hers precisely: one who meets his foes head-on, holds his word as sacred, and asks nothing of others he would not first give himself. Gods seldom meet their equals, and Diana counts Thor among the rare few — with fewer still she would sooner have at her shoulder when the sky itself turns against them.',
      abilities: [
        {
          name: "Warrior's Devotion",
          grant: 'Upgraded Special',
          note: "Overrides **Warrior's Honor**",
          type: 'Support',
          target: 'One Enemy',
          energy: '20',
          cooldown: '3 turns',
          range: '5',
          effects: [
            'Inflicts "Duel" to self and the target for **3 turns**.',
            '**+20% ATK** for **3 turns**.'
          ]
        }
      ]
    },
    {
      name: 'Shield and Sword',
      partner: 'captain-america',
      desc: 'In the Captain, Diana found something she had all but stopped expecting from the world of men — a soldier whose honor and conviction ran as deep and as clean as her own. Both are warriors who fight for peace rather than glory, natural leaders who ask nothing of others they would not give first themselves, and each recognized a kindred spirit in the other almost at once. He guards and endures where she presses and strikes; back to back, the shield and the sword, they form a front that few forces in any world could hope to break.',
      abilities: [
        {
          name: 'Rallying Cry',
          grant: 'Upgraded Special',
          note: 'Overrides **Battle Cry**',
          type: 'Support',
          target: 'All Allies in Range',
          energy: '40',
          cooldown: '4 turns',
          range: '3',
          effects: [
            'All allies within 3 panels gain **+20% DEF and RES** for **2 turns**.',
            'Nullifies the next 2 received melee attacks and counters with **250% ATK** damage (expires after **1 turn**).',
            'Nullifies the next 2 received ranged attacks and reflects them back at the user(s) for 50% of the damage (expires after **1 turn**).',
            'Nullification windows are increased by **1 turn** *if all allies were affected by this ability* (must all be standing to trigger).'
          ]
        }
      ]
    },
    {
      name: 'The Liar and the Lasso',
      partner: 'loki',
      desc: 'Diana has no patience for deceit, and Loki is deceit given a crown — the God of Lies himself, whose every honeyed word is a hook with a trap on the end of it. She meets him with the one thing he can never corrupt: the truth, and the golden lasso that compels it. Where others are ensnared by his cleverness, Diana simply denies him the footing, cutting through illusion and flattery alike to the rot beneath. She will not be charmed, will not be misled, and will not look away — and Loki, who fears little, has learned to be wary of the Amazon who can strip his every lie bare with a single question.',
      abilities: [
        {
          name: 'Forceful Truth',
          grant: 'New Passive',
          effects: [
            'Gains the ability to target Loki and his clones.',
            'Using Lasso of Truth on Loki or his clones does not have any of the usual effects. Instead, Loki and his clones deals **90% less damage** to allies for the next **3 turns**.',
            'Reduces a random cooldown (self) by **2 turns** *upon using Lasso of Truth on Loki or his clones*.',
            'Makes Lasso of Truth immediately available *upon using Lasso of Truth on Loki or his clones* (*once per 3 turns*).'
          ]
        }
      ]
    },
    {
      name: 'A Worthy Opponent',
      partner: 'goku',
      desc: "Where others meet Goku's endless hunger for battle with discomfort or refusal, Diana understands it — for among the Amazons, too, a duel between worthy warriors is not violence but a form of respect, even love. She sees clearly the pure and honest heart beneath his craving for a challenge, and unlike those who wave him off, she would honor it: meeting him on the field as an equal, holding nothing back, and trading blows with a joy that surprises even her. Two warriors of immense power and deeper honor, they found across the gulf of worlds the one thing each most values — someone strong enough, and true enough, to truly test them.",
      abilities: [
        {
          name: 'Ki Slash',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Ranged',
          target: 'One Enemy',
          energy: '30',
          cooldown: '3 turns',
          range: '8',
          effects: [
            'Deals **100% ATK and MAG** damage to the target.',
            'Inflicts 3 stacks of "Sting" to the target for **2 turns**.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/wonder-woman.jpg', default: true, rarity: 'common' },
    {
      name: 'War',
      img: 'images/champion-images/costumes/wonder-woman(war).jpg',
      effectName: 'Bloodied Fists',
      effect: '**+5% ATK**.',
      rarity: 'epic'
    },
    {
      name: 'Retro',
      img: 'images/champion-images/costumes/wonder-woman(retro).jpg',
      effectName: 'Golden Age',
      effect: '**+15% DEF and RES** for the first 5 turns of battle.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Wonder Woman enters the roster.' }
      ]
    }
  ]
};
