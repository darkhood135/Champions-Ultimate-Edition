/* Curly — Champion data. Drawn by js/champion-sheet.js into champions/curly.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['curly'] = {
  slug: 'curly',
  name: 'Curly',
  realName: 'Orion "Curly" Carling',
  role: 'Defender',
  universe: 'mouthwashing',
  pronoun: 'his',
  release: { version: 'v1.17.0', date: '2028-09-28' },
  portrait: 'images/champion-images/curly.jpg',
  theme: 'champion-curly',
  bio: {
    tagline: 'The captain of the doomed freighter Tulpar, rebuilt across three years in metal and grief, Curly carries the weight of a crew he could not save — and a guilt no distance has ever let him outrun.',
    paragraphs: [
      'Curly was the kind one, and that was the whole tragedy of him. The captain who saw the best in everybody and worked to keep the peace, he mistook gentleness for goodness and looked away from the one thing that demanded he not — and by the time silence had run its course, his failure to act on what Jimmy had done to Anya had cost every soul aboard. When Jimmy drove the Tulpar into ruin, Curly alone lived, dragged from the wreck by a rescue vessel and pieced back together over three years of grafts and reconstruction, only to be returned to a world that had already decided he was the villain — the lone survivor, blamed for the deaths of friends whose bodies were never found, denied any life of his own. Yet no verdict the world could hand down is crueler than the one he passes on himself. He is a man drowning in a responsibility he shouldered far too late, haunted most of all by Anya — the crewmate he failed, whom he was forced to watch die, whose voice has never once left him — and hollowed out by the bitter, belated hatred of a friend he could no longer pretend not to see. He did not want to survive it. He did anyway, and surviving has been its own long sentence.',
      "What holds Curly together now is as much machine as man. Robotic prosthetics carry a body that by every right should not have lived, and he moves through the world on limbs of steel and servomotor, enduring where flesh alone would have given out — no warrior and no hero, simply a man with an unfathomable, punishing will to keep standing when so much of him longs to stop. His strength was never power; it is the plain and terrible refusal to lie down and let the guilt finish what the crash began. And then comes the impossible. Torn out of his ruined life and flung into a war spanning shattered realities, Curly is met by the one thing he never let himself hope for: Anya — alive, whole, unharmed — the person he failed above all others, given back to him by a broken multiverse. For the first time since the Tulpar, the man whose deferred responsibility destroyed everything he loved is handed the one thing he never dreamed he'd be offered again: the chance to finally take it."
    ],
    quote: "Am I figured out? Is this all I'll ever be?"
  },
  stats: { maxHp: 10000, atk: 170, mag: 150, heal: 0, def: 140, res: 120, acc: 98, crit: 120, critRate: 80, spd: 106, eva: 35, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 6, regen: 1 },
  links: [
    'Mouthwashing Universe',
    'Hero',
    'Human',
    'Tulpar Crew',
    'Road to Redemption',
    'Misaligned Morals',
    'Inseparable Pair',
    'Mechanical Physiology'
  ],
  tags: [
    'Taunt',
    'Standby',
    'Interrupt',
    'Cover',
    'Damage Reduction',
    'Endurance',
    'DEF Down',
    'RES Down',
    'EVA Down',
    'EN Drain',
    'Vulnerability',
    'Forced Target',
    'Stun',
    'ATK Up',
    'DEF Up',
    'MAG Up',
    'RES Up',
    'EVA Up',
    'ACC Up',
    'SPD Up',
    'HEAL Up',
    'Area of Effect',
    'ULT Generation',
    'Resource Refill',
    'Resource Reveal',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'Captain of the Damned',
    effects: [
      '"Tulpar Crew" allies gain **+12% MAX HP** and **+15% ATK and DEF** in battle.'
    ]
  },
  colors: {
    accent: '#14b8a6',
    leader: '#0f766e',
    basic: '#5eead4',
    special1: '#854d0e',
    special2: '#0d9488',
    special3: '#334155',
    special4: '#e7dcc8',
    reserveSpecial: '#14b8a6',
    corePassive: '#99f6e4',
    passive: '#7c2d12',
    reservePassive: '#b45309',
    ultimatum: '#a16207',
    reserveUltimatum: '#ca8a04',
    synergy: '#5eead4'
  },
  forms: [
    {
      id: 'base',
      name: 'Curly',
      kind: 'base',
      kit: {
        basic: {
          name: 'Mechanical Fists',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **200% ATK** damage to the target.',
            'Deals an additional **200% ATK** damage to the target *if the target is Jimmy*.',
            'Restores **20 EN**.'
          ]
        },
        specials: [
          {
            name: 'Watching Eye',
            type: 'Support',
            target: 'One Enemy',
            energy: '30',
            cooldown: '2 turns',
            range: '10',
            effects: [
              'Inflicts "Vulnerable" and "Retribution" to the target for **2 turns**.',
              'The target loses **10 EN**.'
            ]
          },
          {
            name: 'Taking Action',
            type: 'Support',
            target: 'Self',
            energy: '40',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              '**+15% EVA** for **2 turns**.',
              '**+60% ATK** for **2 turns**.',
              'Gains "Taunt" for **2 turns**.',
              'Reduces all cooldowns by **1 turn** (excluding this ability).'
            ]
          },
          {
            name: "Captain's Orders",
            type: 'Support',
            target: 'All Allies in Range',
            energy: '10',
            cooldown: '1 turn',
            range: '8',
            effects: [
              '**+8% ACC** to all allies in range for **2 turns**.',
              'All allies in range restore **10 EN**.'
            ]
          },
          {
            name: 'Flaring Pain',
            type: 'Support',
            target: 'All Allies',
            energy: '10',
            cooldown: '4 turns',
            range: '∞',
            effects: [
              '**+50% HEAL** to all allies for **1 turn**.',
              '**+30% HEAL** to Anya for **2 turns**.',
              '**+30% ATK** to Swansea and Daisuke for **1 turn**.',
              'Receives **40% more damage** for **2 turns**.'
            ]
          },
          {
            name: 'Overpowering Cybernetics',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '4 turns',
            range: '1',
            effects: [
              'Deals **400% ATK** damage to the target.',
              'Deals an additional **250% ATK** damage to the target *if the target is Jimmy*.',
              'Inflicts "Vulnerable" and "Terrify" to the target for **2 turns** *if the target is Jimmy*.'
            ]
          },
          {
            name: 'Pilot Vision',
            type: 'Support',
            target: 'One Enemy',
            energy: '30',
            cooldown: '3 turns',
            range: '6',
            effects: [
              'Reveals the ULT percentage of the target for **1 turn**.',
              '*If the target is damaged within the next turn*, the target loses **7% ULT** (*once per activation*).'
            ]
          }
        ],
        corePassive: {
          name: 'The Enabling Factor',
          effects: [
            '**+20% DEF and RES** *when at least one other "Tulpar Crew" ally is present on the battlefield*.',
            '**+50% ATK and MAG** against Jimmy.',
            '"Burn" or "Incinerate" inflictions on self last **2 turns** longer.',
            'Reduces damage received by **99%** *when receiving an ULTIMATUM attack* (*once only*).',
            'Gains **50% ULT** *when receiving an ULTIMATUM attack* (*once only*).',
            'Gains **5% ULT** each time an ally is protected (from taunt or directly, by self, *twice per turn*).'
          ]
        },
        passives: [
          {
            name: 'Anything, Anything',
            effects: [
              "Protects allies (redirects all damage to self, still rolls for evasion) from a fatal blow *if they're within 6 panels* (*once per battle*).",
              'Ally protection limit is ignored *if the ally being saved is Anya or Daisuke* (*twice per battle*).'
            ]
          },
          {
            name: 'The Next and Then Another',
            effects: [
              '**+5% DEF and RES** per turn passed from start of battle (up to 45%).',
              '**+10% MAX HP**.'
            ]
          },
          {
            name: 'Pleas for Atonement',
            effects: [
              '**+10% ATK and MAG** to "Road to Redemption" allies.',
              '**+5% SPD** to all allies *upon defeat* (for the rest of battle, *once only*).'
            ]
          },
          {
            name: 'Unending Pain of an Undying Soul',
            effects: [
              'Endures a fatal blow (*once per battle*).',
              'Reduces damage received by **10%** *while having "Taunt"*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Emergency Prevention',
            type: 'Support',
            target: 'All Allies in Range',
            range: '8',
            cost: '100% ULT',
            effects: [
              'Can only be used as the first action of the turn.',
              'Stands by for **1 turn**.',
              '*If an ally within 8 panels is attacked by a special attack or an ULTIMATUM*, prevents the attack and deals **1,500% ATK** damage to the attacker.',
              'Inflicts "Constraint" for **3 turns** on the attacker.',
              'Standby ends after 1 prevention.'
            ]
          },
          {
            name: 'Blazing Omen',
            type: 'Support',
            target: 'All Allies and Enemies in Range',
            range: '10',
            cost: '100% ULT',
            effects: [
              'Creates a 9x9 "WARNING" domain around self (as the center of the area) with a duration of **2 turns**.',
              'All allies within the domain take **15% less damage** (calculated after defenses).',
              'All enemies within the domain take **15% more damage** (calculated after defenses).'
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
      partner: 'anya',
      desc: "There had been something between Curly and Anya once, before it all — an ease, a warmth, a quiet gladness in each other's company that, on a better ship in a better life, might have grown into something more. That is what makes her the heaviest ghost he carries: he did not merely fail a crewmate, he failed someone he cared for, saw her fear and did nothing, and was forced to watch her die with all of it left unspoken between them. So when she stands before him alive, whole, and real, it very nearly unmakes him. He can barely meet her eyes. That old warmth rises in him alongside a guilt so total he feels he has no right to a single moment of her presence — nothing to offer but an apology that could never be enough. He does not expect her to forgive him; he isn't certain he could bear it if she did. But for as long as this impossible second chance lasts, he will spend every moment trying to be worthy of simply standing beside her again.",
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
          name: 'Painkillers',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'Self',
          energy: '30',
          cooldown: '4 turns',
          range: 'N/A',
          effects: [
            'Restores **30% HP**.',
            '**+35% DEF and RES** for **2 turns**.'
          ]
        },
        {
          name: 'Never Again',
          grant: 'New Passive',
          effects: [
            '**+40% ATK and MAG** against "Villain" enemies.',
            '**+10% DEF and RES** *when receiving an attack* (applies on top of buffs).',
            '**+10% HEAL** to Anya.'
          ]
        }
      ]
    },
    {
      name: 'The Weight of Doing Nothing',
      partner: 'spider-man',
      desc: 'Curly and Spider-Man carry the same wound. Both learned, in the cruelest way possible, that doing nothing when you could have acted is its own kind of guilt — that someone you love can die because you looked away or hesitated a moment too long. Where Peter forged that lesson into a creed and a lifetime of showing up, Curly let it very nearly drown him; and in the younger hero he finds the rarest thing of all — someone who understands the exact shape of his failure without needing a word of it explained, and who proves, simply by standing there, that such a weight can be carried toward something good rather than merely crushing the one who bears it. Peter offers him no absolution. He offers something Curly needs far more: the quiet proof that a man can fail someone and still spend the rest of his life becoming worthy of a second chance.',
      abilities: [
        {
          name: 'Monitoring Gaze',
          grant: 'Upgraded Special',
          note: 'Overrides **Watching Eye**',
          type: 'Support',
          target: 'One Enemy',
          energy: '30',
          cooldown: '2 turns',
          range: '10',
          effects: [
            'Inflicts "Vulnerable" and "Retribution" to the target for **2 turns**.',
            'The target loses **20 EN**.',
            'The target receives **20% less healing** for **2 turns**.'
          ]
        }
      ]
    },
    {
      name: 'Rebuilt Against Their Will',
      partner: 'cyborg',
      desc: "No one alive understands what it is to live in a body you never chose quite the way Victor Stone does. Both men were dragged from a catastrophe and remade in steel and circuitry — kept breathing by machinery that saved them and stole something from them in the same instant, each a survivor where others were not so lucky. Curly carries the guilt of that survival like a stone, and in Cyborg he finds someone who has walked further down the very same road: a man who knows the alienation of a reflection that no longer looks like you, the grief of the life the machine replaced, and — hardest of all — the slow, stubborn work of proving the person inside the metal is still worth something. They don't need many words for it. The understanding between two men rebuilt against their will runs deeper than speech.",
      abilities: [
        {
          name: 'The Man Within the Charred Exterior',
          grant: 'New Passive',
          effects: [
            '**+7% ATK and MAG** to "Mechanical Physiology" allies.',
            '**+4% REGEN**.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/curly.jpg', default: true, rarity: 'common' },
    {
      name: 'Tattered',
      img: 'images/champion-images/costumes/curly(tattered).jpg',
      effectName: 'Burning Flesh',
      effect: '**+5% MAX HP**, **-3% SPD**.',
      rarity: 'uncommon'
    },
    {
      name: 'Modern',
      img: 'images/champion-images/costumes/curly(modern).jpg',
      effectName: 'Restored But Broken',
      effect: '**+10% DEF and RES**, **-30% ATK**.',
      rarity: 'rare'
    },
    {
      name: 'Original',
      img: 'images/champion-images/costumes/curly(original).jpg',
      effectName: 'Enabling Ignorance',
      effect: 'All buffs affecting Anya will instead affect Jimmy.',
      rarity: 'legendary'
    }
  ],
  changelog: [
    {
      version: 'v1.17.0',
      date: '2028-09-28',
      changes: [
        { type: 'release', text: 'Curly enters the roster.' }
      ]
    }
  ]
};
