/* The Summoner — Champion data. Drawn by js/champion-sheet.js into champions/the-summoner.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['the-summoner'] = {
  slug: 'the-summoner',
  name: 'The Summoner',
  realName: 'Unknown',
  role: 'Summoner',
  universe: 'multiversal',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/the-summoner.jpg',
  theme: 'champion-the-summoner',
  bio: {
    tagline: 'Awakened with no name, no past, and no memory of the world he woke into, the Summoner fights to hold a fracturing multiverse together — and to learn what he truly is.',
    paragraphs: [
      'Every other hero is built on something remembered: a murdered father, a lost world, a lesson learned too late. The Summoner has none of it. He opened his eyes into a reality already coming apart at the seams — worlds bleeding into one another, twisted by a gathering darkness that turns villains into instruments and realities into ruins — and he faced it with nothing behind him at all. No name he could recall. No home to defend. No wound to avenge. Where others fight to honor a past, the Summoner has only the present and the choices made in it, and so he built himself forward, one decision at a time. Standing beside a wall-crawler from a shattered New York and a shadow out of a broken Gotham — men whose every act is anchored to a grief they carry openly — he found no memory of his own to match, and took something better instead: a code to live by, chosen rather than inherited. Yet in the quiet after every battle, something stirs far beneath: an ancient ache with no source, a call in a voice that feels almost familiar, and the certainty that somewhere in the emptiness where his past should be, a piece of him is missing.',
      "His power revealed itself the way everything else has — all at once, in the middle of a fight he had no business surviving. Reaching for help he did not have, the Summoner tore open the space between worlds and pulled, dragging allies across the void to stand at his side; and when the enemy pressed, light answered his call unbidden, radiant and searing, driving back the darkness like a held breath released. Every use since has taught him the same unsettling lesson: the limit he expected to find isn't there. The deeper he reaches, the more there is to reach for, as though the power is not something he is learning but something he is remembering. And beneath the light, when he pushes too far, the other thing shifts — a vast and patient darkness that answers just as readily, and does not feel like temptation at all. It feels like coming home."
    ],
    quote: 'I... I remember.'
  },
  stats: { maxHp: 9000, atk: 300, mag: 300, heal: 300, def: 120, res: 120, acc: 100, crit: 150, critRate: 20, spd: 110, eva: 10, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 2 },
  links: [
    'Multiversal',
    'Hero',
    'Unknown Species',
    'Tactical Mind',
    'Radiating Light',
    'Vast Darkness',
    'Reality Warper',
    'Cosmic Threat',
    'Gifted by the Gods'
  ],
  tags: [
    'Self-Reposition',
    'Damage Reduction',
    'Vulnerability',
    'ATK Up',
    'MAG Up',
    'DEF Up',
    'RES Up',
    'HEAL Up',
    'Healing',
    'Area of Effect',
    'Chain',
    'Summon',
    'ULT Generation',
    'Resource Refill'
  ],
  leader: {
    name: 'Caller of Champions',
    effects: [
      'All allies gain **+8% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#f5b921',
    leader: '#f5b921',
    basic: '#fcd34d',
    special1: '#eab308',
    special2: '#7c4a0a',
    special3: '#f5f0e1',
    special4: '#6d5a9c',
    reserveSpecial: '#eab308',
    corePassive: '#e8e2d0',
    passive: '#e0d5b0',
    reservePassive: '#e0d5b0',
    ultimatum: '#fde68a',
    reserveUltimatum: '#6d5a9c',
    synergy: '#fcd34d'
  },
  forms: [
    {
      id: 'base',
      name: 'The Summoner',
      kind: 'base',
      kit: {
        basic: {
          name: 'Focus',
          type: 'Support',
          target: 'Self',
          energy: 'None',
          cooldown: 'None',
          range: 'N/A',
          effects: [
            'Restores **10 EN** and **1 STA**.'
          ]
        },
        specials: [
          {
            name: 'Searing Light',
            type: 'Ranged',
            target: 'One Enemy + Chain (up to 5)',
            energy: '30',
            cooldown: '1 turn',
            range: '7',
            effects: [
              'Deals **300% MAG** damage to the target.',
              'Chains to another enemy *if that enemy is within 3 panels* (up to 5 times).',
              'Deals **50% less MAG damage** per chain (50% from the initial 300% subtracted per chain, cannot go below 50%).',
              'Cannot hit the same enemy twice within the same attack.'
            ]
          },
          {
            name: 'A Shutter Within',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '2 turns',
            range: 'N/A',
            effects: [
              'Gains **25% ULT**.'
            ]
          },
          {
            name: 'Blade of Light',
            type: 'Melee',
            target: 'One Enemy',
            energy: '20',
            cooldown: '1 turn',
            range: '1',
            effects: [
              'Deals **350% ATK** damage to the target.'
            ]
          },
          {
            name: 'Portal to an Alternate Reality',
            type: 'Support',
            target: 'One Ally or Enemy',
            energy: '70',
            cooldown: '7 turns',
            range: '8',
            effects: [
              'Summons a Champion Mimic one panel in front of self (with the form of the target).',
              'Replaces an existing Champion Mimic *if one was already present on the battlefield* (defeats the old, new spawns in normally).'
            ]
          },
          {
            name: 'Sanctifying Light',
            type: 'Support',
            target: 'One Ally + Chain (up to 5)',
            energy: '50',
            cooldown: '2 turns',
            range: '7',
            effects: [
              'Target restores **300% HEAL** in HP.',
              'Chains to another ally *if that ally is within 3 panels* (up to 5 times).',
              'Restores **50% less HEAL** per chain (50% from the initial 300% subtracted per chain, cannot go below 50%).',
              'Cannot hit the same ally twice within the same usage.'
            ]
          },
          {
            name: 'Interdimensional Phase',
            type: 'Support',
            target: 'One Panel',
            energy: '10',
            cooldown: '1 turn',
            range: '6',
            effects: [
              'Teleports to the targeted panel.'
            ]
          }
        ],
        corePassive: {
          name: 'Unknown Depths of Power',
          effects: [
            'Receives **10% more healing**.',
            'Reduces damage received by **10%**.',
            'Standard passive ULT gain is nullified; instead, gains **25% ULT** for every 3 turns passed since the start of battle.'
          ]
        },
        passives: [
          {
            name: 'Path of Magic',
            effects: [
              '**+20%** MAG.',
              'Blade of Light has 150% of the ATK damage dealt changed into MAG damage.'
            ]
          },
          {
            name: 'Path of Attack',
            effects: [
              '**+20%** ATK.',
              'Searing Light has the initial damage burst (on the first target only) changed into ATK damage.'
            ]
          },
          {
            name: 'Path of Peace',
            effects: [
              '**+20%** HEAL.',
              'Sanctifying Light gains a **30%** chance to apply "Light" for **2 turns** to any ally restored.'
            ]
          },
          {
            name: 'Path of Protection',
            effects: [
              '**+20%** DEF and RES.',
              'Reduces damage received by an additional **5%** *while a summon is active* (must be summoned by self).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Glimmer of Restoration',
            type: 'Support',
            target: 'All Champions AoE',
            range: '30',
            cost: '100% ULT',
            effects: [
              'Applies "Light" to all allies within range for **3 turns**.',
              'Restores **6% MAX HP** to all enemies and allies within range (using their stat).'
            ]
          },
          {
            name: 'Glimmer of Destruction',
            type: 'Ranged',
            target: 'All Champions AoE',
            range: '30',
            cost: '100% ULT',
            effects: [
              'Inflicts "Darkness" to all enemies within range for **3 turns**.',
              'Deals **6% MAX HP** damage to all enemies and allies within range (using their stat).'
            ]
          }
        ]
      }
    }
  ],
  summons: ['champion-mimic'],
  items: [],
  synergies: [
    {
      name: 'No Questions Asked',
      partner: 'spider-man',
      desc: "The first person the Summoner ever met never once asked what he was. Peter Parker simply made room at his side, threw a joke into the space where an introduction should have gone, and fought alongside him as though he had always been there — offering a nameless stranger the one thing no one else could: somewhere to belong before he'd done anything to earn it. Whatever the Summoner eventually learns about himself, this will always remain the first kindness he ever knew, and a fair part of the reason he believes these worlds are worth holding together at all.",
      abilities: [
        {
          name: 'Memories Shattered',
          grant: 'New Passive',
          effects: [
            '**+4% ATK, MAG, DEF and RES** to all allies.'
          ]
        }
      ]
    },
    {
      name: 'Nothing But Questions',
      partner: 'batman',
      desc: "Batman gave the Summoner nothing for free. Where the wall-crawler offered a hand, the Dark Knight offered scrutiny — a hundred questions he had no answers to, trust parceled out an inch at a time and never one inch further than it had been earned. The Summoner doesn't resent him for it. Of all the minds in all the worlds now bleeding together, Bruce Wayne may be the only one capable of uncovering what he truly is, and that is exactly what makes standing beside him equal parts hope and dread — because some quiet part of the Summoner isn't certain he wants the answer.",
      abilities: [
        {
          name: 'Bounds Broken',
          grant: 'New Passive',
          effects: [
            '**+2% ATK and MAG** per turn passed in battle (up to 50%).'
          ]
        }
      ]
    },
    {
      name: 'My Darling',
      partner: 'femme-soule',
      desc: "The Summoner had never seen Femme Soule before in his life, and yet she greeted him like a lover home from a long trip: arms flung wide, a drink already poured, calling him Darling as if the word had always belonged to him. He doesn't remember Pandemonium. He doesn't remember the candles, the glasses, or the choice made on the last night the bar was open. What he cannot explain is everything else: how the taste of her liquor feels like something he once knew, how her laugh lands squarely in the hollow where his past should be, how her eyes never quite stop at his face, as though she is looking at someone standing just behind him. She is devoted, reckless and frankly frightening, and every instinct says to keep her at arm's length. But she is the only soul in all the colliding worlds who swears she knew him before any of this began, and for someone built from nothing, that is one door the Summoner cannot bring himself to close.",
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
          name: 'Familiar Taste',
          grant: 'New Passive',
          effects: [
            'Can receive buffs granted to "Fatal Attraction" allies (including Leader Abilities).',
            '**+2% ATK, MAG and HEAL** per stack of "Intoxication" on self.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [],
  costumesNote: 'The Summoner has a completely customizable appearance. Costume effects are replaced with choices between the following: +5% ATK, +5% MAG, +5% HEAL.',
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'The Summoner enters the roster.' }
      ]
    }
  ]
};
