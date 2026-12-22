/* Carnage — Champion data. Drawn by js/champion-sheet.js into champions/carnage.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['carnage'] = {
  slug: 'carnage',
  name: 'Carnage',
  realName: 'Cletus Kasady',
  role: 'Plunderer',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/carnage.jpg',
  theme: 'champion-carnage',
  bio: {
    tagline: 'A remorseless serial killer fused with a savage offspring of the Venom symbiote, Cletus Kasady revels in slaughter as the crimson horror called Carnage.',
    paragraphs: [
      'Cletus Kasady was a monster long before anything alien ever touched him. Forged in an abusive childhood he answered with cruelty of his own, he grew into a serial killer without a shred of remorse — and worse, one who made a gospel of it, preaching that chaos is the only truth in a meaningless world and that true freedom is the will to do anything at all, up to and including murder. When the spawn of the Venom symbiote seeped into an open wound and mixed with his very blood, it did not corrupt him; it found a mind already delighting in exactly what it was, and the two fell into a union more intimate and more terrible than Venom ever knew. That is what sets Carnage apart from every symbiote before him. Venom is bound by a code and steered by a cause; Carnage answers to neither. He kills for the sheer joy of the act, negotiates nothing, wants nothing beyond the next scream — and, most horrifying of all, he is genuinely, gleefully happy being what he is. In Cletus and the symbiote there is no host straining against a passenger, only one will and one bottomless appetite, laughing together at the ruin they leave behind.',
      'The power they share outstrips their bloodline. Carnage is stronger, faster, and more durable than Venom, scaling walls and reshaping his own body at a whim — sprouting blades, axes, and whipping tendrils of living crimson from any surface of himself, hardening flesh into weapons faster than the eye can follow. He can melt into his surroundings unseen, knit himself back together from grievous wounds, and, cruelest of all, he registers as nothing at all to the spider-sense that warns of every other danger, striking without the faintest whisper of a warning. Only the ancient banes of his kind — searing fire and shattering sound — can drive the symbiote screaming from its host. He is, in every sense, a nightmare that cannot be bargained with, because to Carnage the massacre was never a means to anything. It is, and has always been, the entire point.'
    ],
    quote: 'I was hollowed out inside... empty... just like my other. We were both sick... because we were incomplete... but not anymore. We healed each other... made each other whole. Neither one of us can survive without the other. Forget host. Forget symbiote. There is only Carnage.'
  },
  stats: { maxHp: 5000, atk: 420, mag: 80, heal: 200, def: 70, res: 70, acc: 93, crit: 200, critRate: 15, spd: 114, eva: 10, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 10, regen: 4 },
  links: [
    'Marvel Universe',
    'Villain',
    'Human',
    'Symbiote',
    'Servants of Knull',
    'Inseparable Pair',
    'Psychotic Tendencies',
    'Galactic Invasion',
    'Cosmic Threat'
  ],
  tags: [
    'Self-Reposition',
    'Elevation Bypass',
    'Infliction Resist',
    'Damage Over Time',
    'Mind Control',
    'Area of Effect',
    'Line Ability',
    'ATK Up',
    'SPD Up',
    'EVA Up',
    'Healing',
    'Affliction Boost',
    'ULT Generation',
    'Resource Refill',
    'STA Support'
  ],
  leader: {
    name: 'Depths of Depravity',
    effects: [
      '"Psychotic Tendencies" allies gain **+20% ATK and RES** in battle.'
    ]
  },
  colors: {
    accent: '#dc2626',
    leader: '#991b1b',
    basic: '#f87171',
    special1: '#dc2626',
    special2: '#9d174d',
    special3: '#b91c1c',
    special4: '#7f1d1d',
    reserveSpecial: '#dc2626',
    corePassive: '#f0c8c8',
    passive: '#e8e6e0',
    reservePassive: '#e8e6e0',
    ultimatum: '#a10d0d',
    reserveUltimatum: '#7f1010',
    synergy: '#f87171'
  },
  forms: [
    {
      id: 'base',
      name: 'Carnage',
      kind: 'base',
      kit: {
        basic: {
          name: 'Razor Claws',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **190% ATK** damage to the target.',
            '**60%** chance to inflict "Bleed" for **2 turns** to the target.'
          ]
        },
        specials: [
          {
            name: 'Absolute Carnage',
            type: 'Ranged',
            target: 'All Champions in 3-Wide Line',
            energy: '50',
            cooldown: '2 turns',
            range: '2 panels (chosen direction)',
            effects: [
              'Slashes all allies and enemies 2 panels ahead and 3 panels wide in a chosen direction.',
              'Deals **400% ATK** damage to all allies and enemies slashed.',
              'Inflicts "Bleed" for **2 turns** to all allies and enemies slashed.'
            ]
          },
          {
            name: 'Symbiotic Stab',
            type: 'Melee',
            target: 'One Enemy or Ally',
            energy: '50',
            cooldown: '5 turns',
            range: '1',
            effects: [
              'Deals **400% ATK** damage to the targeted ally or enemy.',
              'Inflicts "Coercion" to the targeted ally or enemy for **2 turns**.',
              'Self restores **600% HEAL** in HP *if the target is an ally*.'
            ]
          },
          {
            name: 'Frenzied Assault',
            type: 'Melee',
            target: 'One Panel',
            energy: '40',
            cooldown: '1 turn',
            range: '5',
            effects: [
              'Relocates self to the targeted panel.',
              'Ignores elevation.',
              'Deals **250% ATK** damage to any enemy or ally in the straight one-wide path of relocation.',
              'Inflicts "Bleed" for **2 turns** to any ally or enemy damaged.'
            ]
          },
          {
            name: 'Bursting Tendrils',
            type: 'Ranged',
            target: 'All Champions in Range',
            energy: '40',
            cooldown: '3 turns',
            range: '3',
            effects: [
              'Deals **200% ATK** damage to all allies or enemies within range of self.',
              'Deals an additional **300% ATK** damage to allies.',
              'Restores **10% HP**, **10 EN** and **2 STA** per ally damaged.',
              'Restores **5 EN** and **1 STA** per enemy damaged.'
            ]
          },
          {
            name: 'Scent of Blood',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Self gains "Bloodlust" for **1 turn**.'
            ]
          },
          {
            name: 'Surging Spikes',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '1 turn',
            range: '5',
            effects: [
              'Deals **280% ATK** damage to the target.',
              'Inflicts "Bleed" for **2 turns** to the target.'
            ]
          }
        ],
        corePassive: {
          name: 'Desire for Endless Slaughter',
          effects: [
            '**+2% ATK** per ally or enemy on the battlefield with "Bleed".',
            '**+10% ATK** for the rest of battle *upon defeating an ally* (*once only*).',
            'Gains **12% ULT** every time an ally is damaged by self.'
          ]
        },
        passives: [
          {
            name: 'Bloody Murder',
            effects: [
              '**+2% ATK** per ally or enemy defeated.',
              'Razor Claws and Surging Spikes infliction chances increased by 10%.'
            ]
          },
          {
            name: 'Hatred for Heroes',
            effects: [
              '**+7% ATK** against "Hero" enemies and allies.',
              'Immune to "Vulnerable".'
            ]
          },
          { name: 'Swift Symbiote', effects: ['**+3% SPD**.', '**+10% EVA**.'] },
          {
            name: 'Cult to Follow',
            effects: [
              'Allies within 3 panels gain **+6% ATK**.',
              'Allies restores **5 EN** and **1 STA** *upon receiving damage from self*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Maximum Carnage',
            type: 'Melee',
            target: 'One Enemy or Ally',
            range: '2',
            cost: '100% ULT',
            effects: [
              'Deals **800% ATK** damage to the target.',
              'Inflicts "Bleed" to the target for **3 turns**.',
              'Self restores **2000% HEAL** in HP *if the target is an ally*.'
            ]
          },
          {
            name: 'Maniacal Glee',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'Self gains "Bloodlust" for **3 turns**.'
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
      name: 'Life or Death',
      partner: 'spider-man',
      desc: "Spider-Man is Cletus Kasady's favorite toy. The wall-crawler's precious little rule — that he won't kill, not even something like Carnage — strikes Cletus as the funniest and most contemptible thing he's ever heard, a leash the hero fastened on himself that Carnage takes bottomless joy in yanking. He butchers where Spider-Man can see it, delights in a spider-sense that can't feel him coming, and dreams of the day he pushes the hero far enough to cross the single line he's built his whole miserable life around. To Carnage it was never about winning. It's about breaking the one man who won't break — and laughing the whole way down.",
      abilities: [
        {
          name: 'Kill the Spider',
          grant: 'New Passive',
          effects: [
            '**+5% ATK** against "Web Warrior" enemies and allies.',
            '**+5% ATK** against Spider-Man.',
            'Reduces a random cooldown by **1 turn** *upon launching an attack at Spider-Man*.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/carnage.jpg', default: true, rarity: 'common' },
    {
      name: 'Superior',
      img: 'images/champion-images/costumes/carnage(superior).jpg',
      effectName: 'New and Better',
      effect: '**+2% SPD and ATK**.',
      rarity: 'epic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Carnage enters the roster.' }
      ]
    }
  ]
};
