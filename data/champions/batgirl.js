/* Batgirl — Champion data. Drawn by js/champion-sheet.js into champions/batgirl.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['batgirl'] = {
  slug: 'batgirl',
  name: 'Batgirl',
  realName: 'Cassandra Cain',
  role: 'Striker',
  universe: 'dc',
  pronoun: 'her',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/batgirl.jpg',
  theme: 'champion-batgirl',
  bio: {
    tagline: 'Raised from birth by an assassin to be the perfect killer — and denied even language so that violence would be her only tongue — Cassandra Cain turned her back on her making to become Batgirl.',
    paragraphs: [
      "Cassandra Cain was never taught to speak, because the man who made her had no use for words. The daughter of two of the deadliest assassins alive, she was raised from infancy by David Cain to be a living weapon, her mind shaped so completely around combat that she learned to read the language of the body — a flinch, a shift of weight, the intent behind a movement — as fluently as other children learn to read a page. She was eight years old the first time she killed, and in that instant she felt her victim's terror and pain written across his dying body, understood at last exactly what she had been built to do, and fled from it in horror. Everything she has become since is the long road back from that moment. Beneath the cowl is a quiet, lonely soul seeking to atone for a single life she took, learning slowly and painfully how to be a person rather than an instrument — and cherishing every life she now protects with a fierce, wordless empathy, precisely because she was raised to believe life was hers to end. In Batman and his family she found the thing she was never given: a home, and a self worth more than the weapon.",
      "For all that she carries no power, Cassandra may be the single finest hand-to-hand combatant the world has ever seen. Her gift is unique among them all — she reads an opponent's body like an open book, anticipating every strike before it lands, slipping blows and even gunfire as though the fight were already written and only she had read the ending. Trained from her first steps in every killing art, she can stand alone against a room of masters and walk out untouched. That same wiring came at a cost, leaving the world of words a far harder fight than any duel — but it is a price she pays without complaint. For the deadliest weapon ever forged laid down killing entirely, and chose instead to shield the innocent with the very skills meant to destroy them — her greatest strength not the violence she was taught, but the mercy she was not."
    ],
    quote: 'My name is Cassandra Cain...and I am no oracle. I do not tell the future. I know the past. I see the now. Faces. Movements. Patterns. Nerves. Intentions. Mistakes. My sight is my prophecy, and my fists are my medium. I simply read the cards laid out before me...and I play my hand. I am Batgirl. I write the fortunes of my enemies. No matter the hand I was dealt. I make my future. And I always will.'
  },
  stats: { maxHp: 7200, atk: 360, mag: 140, heal: 0, def: 110, res: 70, acc: 98, crit: 175, critRate: 30, spd: 110, eva: 25, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 10, regen: 1 },
  links: [
    'DC Universe',
    'Hero',
    'Human',
    'Bat-Family',
    'Street Level',
    'Tactical Mind',
    'Parental Bond',
    'Road to Redemption',
    'Heir to the Mantle',
    'Youth'
  ],
  tags: [
    'Self-Reposition',
    'Enemy Reposition',
    'Elevation Bypass',
    'Counter',
    'Infliction Resist',
    'ATK Up',
    'DEF Up',
    'RES Up',
    'EVA Up',
    'CRIT Up',
    'Area of Effect',
    'Extension',
    'Item Spawn',
    'ULT Generation',
    'Improved STA Gain',
    'STA Support'
  ],
  leader: {
    name: 'Loyalty to the Symbol',
    effects: [
      '"Bat-Family" allies gain +2% to passive ULT gain in battle.'
    ]
  },
  colors: {
    accent: '#fbbf24',
    leader: '#fbbf24',
    basic: '#fbbf24',
    special1: '#4a5260',
    special2: '#14532d',
    special3: '#ca8a04',
    special4: '#991b1b',
    reserveSpecial: '#fbbf24',
    corePassive: '#d0d3da',
    passive: '#5e2750',
    reservePassive: '#475569',
    ultimatum: '#7f1d1d',
    reserveUltimatum: '#7f1d1d',
    synergy: '#f0cf6b'
  },
  forms: [
    {
      id: 'base',
      name: 'Batgirl',
      kind: 'base',
      kit: {
        basic: {
          name: 'Skillful Strikes',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **180% ATK** damage to the target.'
          ]
        },
        specials: [
          {
            name: 'Tracking Batarang',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '20',
            cooldown: '2 turns',
            range: '8',
            effects: [
              'Deals **70% MAG** damage to the target.',
              'Inflicts "Tracker" for **2 turns** to the target.'
            ]
          },
          {
            name: 'What Comes Next',
            type: 'Support',
            target: 'Self',
            energy: '45',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Counters the next 3 melee attacks with **300% ATK** damage (expires after **3 turns**).',
              '**+10% EVA** against ranged attacks for **3 turns**.',
              '**+25% EVA** against ranged attacks for **3 turns** *when below 40% HP*.'
            ]
          },
          {
            name: 'Batclaw',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '20',
            cooldown: '2 turns',
            range: '7',
            effects: [
              'Deals **20% MAG** damage to the target.',
              'Pulls the target towards self by 4 panels.',
              'Ignores elevation (and will drag the target up or down accordingly).'
            ]
          },
          {
            name: 'Close Combat',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '1 turn',
            range: '1',
            effects: [
              'Deals **360% ATK** damage to the target.'
            ]
          },
          {
            name: 'Aerial Acrobatics',
            type: 'Support',
            target: 'One Panel',
            energy: '10',
            cooldown: '1 turn',
            range: '4',
            effects: [
              'Relocates self 4 panels away from original position in the direction of the targeted panel.',
              'Ignores elevation.'
            ]
          },
          {
            name: 'Assistance from Oracle',
            type: 'Support',
            target: 'All Allies',
            energy: '30',
            cooldown: '4 turns',
            range: '8',
            effects: [
              'All allies in range gain either a "Smoke Grenade" or "Explosive Gel" item (**50%** chance each).',
              'All allies in range gain **+5% ATK and CRIT RATE** for **2 turns**.'
            ]
          }
        ],
        corePassive: {
          name: 'Reading Every Move',
          effects: [
            'Gains the ability to see enemy resources for **2 turns** after damaging them.',
            '**+10% ATK** *when targeting an enemy who was hit with Batclaw in the same turn*.',
            'Consumes half the EN *when targeting an enemy with "Tracker"*.',
            '**+10% ATK** *when targeting an enemy with "Tracker"*.',
            'Gains **3% ULT** each time a counter lands (self only).'
          ]
        },
        passives: [
          {
            name: 'Thirst for Atonement',
            effects: [
              '**+6% ATK** *when the target is above 50% HP*.',
              '**+8% ATK** against "Villain" enemies.',
              '**-6% ATK** against "Hero" enemies.'
            ]
          },
          {
            name: 'Night Patrol',
            effects: [
              'STA regen increased to **60% of MAX STA** per turn.',
              'STA regen increased to **50% of MAX STA** per turn for "Bat-Family" allies (self excluded).'
            ]
          },
          {
            name: 'The Chance to Change',
            effects: [
              '**50%** chance for incoming inflictions to last for **1 turn** less (does not apply to 1-turn inflictions).',
              '**+7% DEF and RES** to "Road to Redemption" allies.'
            ]
          },
          {
            name: 'Mark of Cain',
            effects: [
              '**+10% ATK** *while below 50% HP*.',
              '**+30% RES**.',
              '**+10% EVA** against ranged attacks.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Image of Justice',
            type: 'Melee',
            target: 'One Enemy',
            range: '1',
            cost: '100% ULT',
            effects: [
              '**+20% ATK** for this attack.',
              'Deals **600% ATK** damage to the target, plus an additional **100% ATK** per attack countered since the last use of this ULTIMATUM (up to **+600% ATK**).'
            ]
          },
          {
            name: 'Crowd Control',
            type: 'Melee',
            target: 'One Enemy + AoE (3 panels)',
            range: '3',
            cost: '100% ULT',
            effects: [
              'Deals **400% ATK** damage to the target.',
              'Deals an additional **200% ATK** damage to the target *if this attack is an extension*.',
              'Extends into itself *if there is another enemy within 3 panels* (targeting the new enemy).',
              'Cannot target the same enemy within the same turn.'
            ]
          }
        ]
      }
    }
  ],
  summons: [],
  items: ['smoke-grenade', 'explosive-gel'],
  synergies: [
    {
      name: 'Light of the Bat',
      partner: 'batman',
      desc: "Batman found Cassandra when she had no words, no name she would claim, and nothing but the killing she'd fled — and where the world saw a weapon to be wielded, he saw a daughter to be saved. He gave her the cowl, the code, and the family she had never known, and in return she gave him a devotion too deep for speech: the father she chose, the man whose faith turned the deadliest thing David Cain ever made into a light worth following. She may never find the words to tell him what he means to her, but she says it every night in the only language she has ever truly spoken — how she fights, and who she fights for.",
      abilities: [
        {
          name: 'Perfected Combat',
          grant: 'Upgraded Special',
          note: 'Overrides **Close Combat**',
          type: 'Melee',
          target: 'One Enemy',
          energy: '40',
          cooldown: '1 turn',
          range: '1',
          effects: [
            'Deals **440% ATK** damage to the target.',
            '**+10% CRIT RATE** for this attack.'
          ]
        }
      ]
    },
    {
      name: 'Siblings of Shadow',
      partner: 'robin',
      desc: "Cassandra understands Damian's war because it was first her own — both of them raised by killers to be flawless weapons, both dragged toward the light beneath the same Bat. His pride and her silence could hardly be less alike, yet no words are needed between them; she reads the frightened, striving boy beneath the sneer as easily as she reads any fight, and finds in him a brother born of the same shadow, clawing toward the same redemption.",
      abilities: [
        {
          name: 'Stalking Shadow',
          grant: 'Upgraded Special',
          note: 'Overrides **Aerial Acrobatics**',
          type: 'Support',
          target: 'One Panel',
          energy: '10',
          cooldown: '2 turns',
          range: '4',
          effects: [
            'Relocates self 4 panels away from original position in the direction of the targeted panel.',
            'Ignores elevation.',
            'Gains "Stealth" for **1 turn**.',
            '**+5% SPD and ATK** for **1 turn**.'
          ]
        }
      ]
    },
    {
      name: 'Deniers of the Dark',
      partner: 'anya',
      desc: "Cassandra read Anya the way she reads everyone — not through words, but through the body: the braced shoulders, the guarded stillness, the particular way a person stands when they've decided that the thing which hurt them will not get to decide who they are. She knew that stance at a glance, because it is her own. Both were handed a darkness by someone else's cruelty, and both refused the shape it tried to force on them. Cassandra has never needed language to understand another soul, and she doesn't need it here; she simply sets herself at Anya's side, silent and certain — two women who denied the dark its victory, and who will not let it come back for either of them.",
      abilities: [
        {
          name: 'What The Future Holds',
          grant: 'Upgraded Special',
          note: 'Overrides **What Comes Next**',
          type: 'Support',
          target: 'Self',
          energy: '45',
          cooldown: '3 turns',
          range: 'N/A',
          effects: [
            'Counters the next 4 melee attacks with **380% ATK** damage (expires after **3 turns**).',
            '**+10% EVA** against ranged attacks for **3 turns**.',
            '**+25% EVA** against ranged attacks for **3 turns** *when below 60% HP*.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/batgirl.jpg', default: true, rarity: 'common' },
    {
      name: 'Orphan',
      img: 'images/champion-images/costumes/batgirl(orphan).jpg',
      effectName: 'Life on the Line',
      effect: '**+7% ATK**, **-15% EVA**.',
      rarity: 'uncommon'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Batgirl enters the roster.' }
      ]
    }
  ]
};
