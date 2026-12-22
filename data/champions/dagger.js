/* Dagger — Champion data. Drawn by js/champion-sheet.js into champions/dagger.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['dagger'] = {
  slug: 'dagger',
  name: 'Dagger',
  realName: 'Tandy Bowen',
  role: 'Healer',
  universe: 'marvel',
  pronoun: 'her',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/dagger.jpg',
  theme: 'champion-dagger',
  bio: {
    tagline: 'A runaway heiress who survived an experiment that killed everyone else it touched, Tandy Bowen fights as Dagger — a wielder of living light that mends as readily as it wounds.',
    paragraphs: [
      "Tandy Bowen grew up with everything money could buy and nothing a child actually needs. Raised in wealth by a mother far more interested in her own life than her daughter's, she learned early that a person can be surrounded by comfort and still be utterly alone — and when she finally ran from it, she ran straight into a city that took the last of what she had within hours. What she found there instead was a boy with nothing at all, who needed her; and for the first time in her life, Tandy mattered to someone. The men who abducted them both, and the drug they were made to survive when no one else did, only forged that into permanence. What's remarkable about her is what she chose to do with a childhood of neglect: rather than harden, she became the warmth she was never given, incapable of walking past a frightened kid who feels unwanted because she knows precisely how that feels. She is the fire in their partnership and the fiercer half of it — the one who pushes forward when Tyrone falters, and the one who steps in front of him when the world recoils from the darkness he carries.",
      'The power she was given answers to that same nature. Tandy conjures daggers of pure living light and hurls them from her hands, blades that sap the strength and will from whoever they strike — yet the very same light is a balm as much as a weapon, capable of burning poison out of the blood, soothing a troubled mind, and lifting the grip of addiction from those the world had already given up on. It is a gift with a price, all the same: the light does not stop gathering inside her, and left to build, it will consume its own bearer from within. Only the void that Cloak carries can safely take the excess. So Tandy survives by giving her light away — which may be the truest thing about her, a girl offered nothing in her whole childhood who became an endless source of the one thing she never received.'
    ],
    quote: "I've got plenty of light to give and you're damn lucky to have it. I hope you know that. The church might be broken, the walls could fall in any minute, but the vows Ty...The vows still stand."
  },
  stats: { maxHp: 5800, atk: 180, mag: 260, heal: 340, def: 60, res: 110, acc: 99, crit: 120, critRate: 50, spd: 114, eva: 20, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 4 },
  links: ['Marvel Universe', 'Hero', 'Human', 'Radiating Light', 'Inseparable Pair', 'Tactical Mind'],
  tags: [
    'Evasion',
    'Standby',
    'Interrupt',
    'Infliction Resist',
    'Damage Reduction',
    'ATK Down',
    'MAG Down',
    'ATK Up',
    'DEF Up',
    'RES Up',
    'MAG Up',
    'HEAL Up',
    'EVA Up',
    'Healing',
    'Area of Effect',
    'Line Ability',
    'Resource Refill',
    'STA Support',
    'ULT Generation',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'The Lightforce',
    effects: [
      '"Radiating Light" allies gain **+15% DEF and RES** in battle.'
    ]
  },
  colors: {
    accent: '#f59e0b',
    leader: '#b45309',
    basic: '#fbbf24',
    special1: '#fed7aa',
    special2: '#fffbeb',
    special3: '#713f12',
    special4: '#fde68a',
    reserveSpecial: '#fbbf24',
    corePassive: '#fbbf24',
    passive: '#fef3c7',
    reservePassive: '#d97706',
    ultimatum: '#92400e',
    reserveUltimatum: '#b45309',
    synergy: '#c4b5fd'
  },
  forms: [
    {
      id: 'base',
      name: 'Dagger',
      kind: 'base',
      kit: {
        basic: {
          name: 'Light Pierce',
          type: 'Ranged',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '5',
          effects: [
            'Deals **160% MAG** damage to the target.',
            'Restores **4% HP** *if the attack lands*.'
          ]
        },
        specials: [
          {
            name: 'Dagger Storm',
            type: 'Support',
            target: 'All Champions in Range',
            energy: '50',
            cooldown: '4 turns',
            range: '3',
            effects: [
              'All allies within 3 panels restore **300% HEAL** in HP.',
              'All enemies within 3 panels are dealt **100% MAG** damage.'
            ]
          },
          {
            name: 'Lightforce Veil',
            type: 'Support',
            target: 'All Allies in 3-Wide Line',
            energy: '40',
            cooldown: '3 turns',
            range: '4 panels (chosen direction)',
            effects: [
              'Launches a light veil 4 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
              'All allies caught in the line restore **150% HEAL** in HP.',
              'Applies "Light" to all allies caught in the line for **2 turns**.'
            ]
          },
          {
            name: 'Embrace the Light',
            type: 'Support',
            target: 'Allies in Range',
            energy: '60',
            cooldown: '4 turns',
            range: '3 panels',
            effects: [
              'Applies "Light" to all allies within 3 panels for **2 turns**.',
              'All allies within 3 panels restore **20 EN** and **2 STA**.'
            ]
          },
          {
            name: 'Bright Beacon',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '6 turns',
            range: 'N/A',
            effects: [
              'Reduces all cooldowns by **1 turn** (not including this ability).',
              'Restores **60 EN** *if below or at 60 EN*.',
              'Restores **20% HP** *if below or at 70% HP*.',
              'Evades the next received attack (expires after **1 turn**).'
            ]
          },
          {
            name: 'Flashing Lights',
            type: 'Ranged',
            target: 'All Enemies in Range',
            energy: '40',
            cooldown: '5 turns',
            range: '3',
            effects: [
              'Can only be used as the first action of the turn.',
              'Stands by for the remainder of the turn.',
              '**+20% EVA** *while standby is active*.',
              '*If an enemy begins a basic action or special ability (not counting ULTIMATUM) within 3 panels*, the ability is interrupted and cancelled (cooldowns and EN will still be consumed).',
              'The interrupted enemy will be dealt **100% MAG** damage (cannot kill).',
              'Standby ends after 2 interrupts or 1 turn.'
            ]
          },
          {
            name: 'Precise Dagger',
            type: 'Ranged',
            target: 'One Ally',
            energy: '40',
            cooldown: '2 turns',
            range: '12',
            effects: [
              'Target restores **400% HEAL** in HP.',
              'Guaranteed critical hit.'
            ]
          }
        ],
        corePassive: {
          name: 'Master of the Lightforce',
          effects: [
            'Immune to "Darkness".',
            'Restores **2% HP** *whenever an ally with "Light" is healed*.',
            'Gains **2% ULT** each time an ability lands (self).'
          ]
        },
        passives: [
          {
            name: 'Binding Pact',
            effects: [
              '**+7% MAG and HEAL** to all allies within 2 panels of self.',
              'Restores **10 EN** *whenever an ally within 2 panels is damaged*.'
            ]
          },
          {
            name: 'Soulmates',
            effects: [
              '**+10% MAG** for Cloak.',
              '**+7% HEAL** *while Cloak is present on the battlefield*.',
              '**+30% HEAL** *while Cloak is defeated*.'
            ]
          },
          {
            name: 'Rejuvenating Presence',
            effects: [
              'Bright Beacon reduces a random cooldown by **1 turn** for all allies within 3 panels (self excluded).',
              'Bright Beacon no longer restores EN or HP.'
            ]
          },
          {
            name: 'Source of Light',
            effects: [
              '**+8% ATK, MAG, DEF and RES** to all allies *when present on the battlefield*.',
              '**-20% ATK, MAG, DEF and RES** to all allies *when defeated*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Light Unleashed',
            type: 'Support',
            target: 'All Allies',
            range: '7',
            cost: '100% ULT',
            effects: [
              'Creates a 7x7 "Lightforce Dimension" domain around self (as the center of the area) with a duration of **2 turns**.',
              'All allies within the domain take **30% less damage** (calculated after defenses).'
            ]
          },
          {
            name: 'Darkness in the Light',
            type: 'Support',
            target: 'All Enemies',
            range: '7',
            cost: '100% ULT',
            effects: [
              'Creates a 7x7 "Lightforce Dimension" domain around self (as the center of the area) with a duration of **2 turns**.',
              '**-35% ATK and MAG** to all enemies within the domain.'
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
      name: 'Balance',
      partner: 'cloak',
      desc: 'Tandy was raised amid every luxury and loved by no one, until she met a boy with nothing at all who needed her — and what the experiment made of them afterward only sealed it. The light that would burn her alive if she ever held it too long has exactly one safe place to go; the hunger that gnaws at Tyrone without end has exactly one thing that can quiet it. But she has never once thought of it as a bargain. The world flinches at the darkness he carries, and Tandy is the one who plants herself in front of him when it does — and she would sooner burn out entirely than leave him to face what lives inside him alone.',
      abilities: [
        {
          name: 'Majesty of Light and Dark',
          grant: 'New Passive',
          effects: [
            "*If own domain overlaps with Cloak's domain (even if just by 1 panel)*, their domains merge into one (covering the area of both and merging the effects).",
            'Can receive buffs granted to "Vast Darkness" allies (including Leader Abilities).'
          ]
        }
      ]
    },
    {
      name: 'Angels Who Escaped Hell',
      partner: 'anya',
      desc: "Tandy knows exactly what it costs to be the warmth for everyone else, because she has spent her whole life being it — and in Anya she finds the first person in a long while who carries that same quiet burden without complaint. They came out of different hells, but they came out the same door: not bitter, not broken past repair, but determined to be for others the comfort neither of them was ever given. Tandy learned the hard way that a healer's light can consume the one who carries it when she has no one to share the weight — and so she watches over Anya with a fierce, protective tenderness, a fellow angel who clawed her way out of the dark and whom she'll be damned if she lets slip back into it alone.",
      abilities: [
        {
          name: 'Embrace a Brighter Future',
          grant: 'Upgraded Special',
          note: 'Overrides **Embrace the Light**',
          type: 'Support',
          target: 'Allies in Range',
          energy: '60',
          cooldown: '4 turns',
          range: '3 panels',
          effects: [
            'Applies "Light" to all allies within 3 panels for **2 turns**.',
            'All allies within 3 panels restore **7% HP**, **30 EN** and **2 STA**.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/dagger.jpg', default: true, rarity: 'common' },
    {
      name: 'Rivals',
      img: 'images/champion-images/costumes/dagger(rivals).jpg',
      effectName: 'Us Against the World',
      effect: '**+10% MAG** to Cloak.',
      rarity: 'epic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Dagger enters the roster.' }
      ]
    }
  ]
};
