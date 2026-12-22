/* Cloak — Champion data. Drawn by js/champion-sheet.js into champions/cloak.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['cloak'] = {
  slug: 'cloak',
  name: 'Cloak',
  realName: 'Tyrone Johnson',
  role: 'Breaker',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/cloak.jpg',
  theme: 'champion-cloak',
  bio: {
    tagline: 'A runaway who survived an experiment that killed everyone around him, Tyrone Johnson emerged as Cloak — a living gateway to an endless, hungering darkness, and a guardian of the lost children no one else protects.',
    paragraphs: [
      'Tyrone Johnson has carried guilt far longer than he has carried the void. As a boy in Boston, a stutter locked the words in his throat on the night they mattered most, and his best friend was gunned down by a policeman while Tyrone stood by, unable to force out the truth that might have saved him. He ran from that failure all the way to New York, where he and another runaway were seized by men who tested an experimental drug on children nobody would come looking for — and where every other kid died. What came out the other side was a gentle young man with an abyss living inside him. That is the whole shape of his struggle: the darkness he channels is not a costume but an appetite, a bottomless hunger for light and life that gnaws at him without pause and would, if he ever let it slip, turn him into precisely the monster the world already assumes he is. He fights that hunger every single day, and turns the terrible thing it makes him toward the only cause that could ever justify it — hunting down the predators who prey on runaway kids, so that no one else ends up on a table like the one he barely walked away from.',
      "The power he wields is not truly his own, but the Darkforce Dimension itself, to which he serves as a living door. Within the folds of his cloak lies a freezing, screaming void: he can swallow an enemy whole and cast them into a darkness where their own terrors wait, draining the strength and the will right out of them. He steps through that same void to cross a city in an instant, carrying allies with him, and physical harm means little to a man who is half-absent from the world to begin with. But every use feeds the hunger, and the hunger never sleeps — without Dagger's light to hold it at bay, the void would eventually consume him and everything he reached for. It is the cruelest bargain any hero has struck: Tyrone Johnson holds an appetite for oblivion in his own chest, and spends his life aiming it at the people who hurt children."
    ],
    quote: "We've got to make a pact Tandy...a vow if we're gonna survive this. I swear I will always be there for you, Do you hear me?"
  },
  stats: { maxHp: 6400, atk: 190, mag: 330, heal: 0, def: 90, res: 110, acc: 97, crit: 150, critRate: 10, spd: 108, eva: 10, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 10, regen: 4 },
  links: ['Marvel Universe', 'Hero', 'Human', 'Vast Darkness', 'Inseparable Pair', 'Reality Warper', 'Tactical Mind'],
  tags: [
    'Self-Reposition',
    'Ally Reposition',
    'Standby',
    'Interrupt',
    'Stun',
    'Vulnerability',
    'EVA Down',
    'EN Drain',
    'STA Drain',
    'Buff Steal',
    'ATK Up',
    'MAG Up',
    'HEAL Up',
    'EVA Up',
    'Healing',
    'Stealth Application',
    'Area of Effect',
    'Line Ability',
    'Resource Refill',
    'ULT Generation'
  ],
  leader: {
    name: 'The Darkforce',
    effects: [
      '"Vast Darkness" allies gain **+15% ATK and MAG** in battle.'
    ]
  },
  colors: {
    accent: '#8b5cf6',
    leader: '#4c1d95',
    basic: '#a78bfa',
    special1: '#bfdbfe',
    special2: '#ede9fe',
    special3: '#e9d5ff',
    special4: '#f3e8ff',
    reserveSpecial: '#7c3aed',
    corePassive: '#c4b5fd',
    passive: '#ede9fe',
    reservePassive: '#6d28d9',
    ultimatum: '#f3e8ff',
    reserveUltimatum: '#4c1d95',
    synergy: '#ddd6fe'
  },
  forms: [
    {
      id: 'base',
      name: 'Cloak',
      kind: 'base',
      kit: {
        basic: {
          name: 'Dark Slash',
          type: 'Ranged',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '5',
          effects: [
            'Deals **120% ATK** damage to the target.',
            'Deals **50% MAG** damage to the target.'
          ]
        },
        specials: [
          {
            name: 'Cover Rescue',
            type: 'Support',
            target: 'One Panel',
            energy: '50',
            cooldown: '4 turns',
            range: '8',
            effects: [
              'Can only be used as the first action of the turn.',
              'Stands by for the remainder of the turn.',
              '*If an ally within 2 panels is attacked by a ranged attack*, the ally is saved from the attack and repositioned to the targeted panel.',
              'Each enemy whose attack is intercepted is inflicted with "Darkness" for **2 turns**.',
              'Standby ends after 3 saves or after 1 turn.'
            ]
          },
          {
            name: 'Terror Cape',
            type: 'Ranged',
            target: 'All Enemies in 3-Wide Line',
            energy: '30',
            cooldown: '2 turns',
            range: '4 panels (chosen direction)',
            effects: [
              'Launches a dark veil 4 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
              'Deals **200% MAG** damage to all enemies caught in the line.',
              'Inflicts "Darkness" for **2 turns** to all enemies caught in the line.'
            ]
          },
          {
            name: 'Embrace the Darkness',
            type: 'Support',
            target: 'Allies in Range',
            energy: '40',
            cooldown: '3 turns',
            range: '4 panels',
            effects: [
              'Applies "Dark Vessel" to all allies within 4 panels for **2 turns**.'
            ]
          },
          {
            name: 'Darkforce Drain',
            type: 'Support',
            target: 'One Enemy',
            energy: '40',
            cooldown: '3 turns',
            range: '4',
            effects: [
              'Steals 3 buffs from the target (newest first, cannot steal uncancellable effects) and applies them to self for the same duration.',
              'Deals a baseline **100% MAG** damage and an additional **70% MAG** damage to the target for each buff stolen.'
            ]
          },
          {
            name: 'Dark Teleportation',
            type: 'Support',
            target: 'One Ally and One Panel',
            energy: '35',
            cooldown: '2 turns',
            range: '8',
            effects: [
              'Can only target allies within 3 panels.',
              'Repositions self and targeted ally to the targeted panel (self is positioned 1 panel adjacent in the direction the ability was used in).'
            ]
          },
          {
            name: 'Chaining Essence',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '3 turns',
            range: '5',
            effects: [
              'Inflicts "Constraint" for **1 turn** to the target — guaranteed *if the target is already inflicted with "Darkness"*, otherwise a **30%** chance.',
              '*While constrained by this ability*, any enemy that targets the constrained enemy with a Support ability has that ability interrupted and is itself inflicted with "Constraint" for **1 turn** (does not propagate further).'
            ]
          }
        ],
        corePassive: {
          name: 'Master of the Darkforce',
          effects: [
            '**+8% MAG** *when attacking an enemy inflicted with "Darkness"*.',
            'Restores **8% HP**, **10 EN** and **2 STA** *whenever an enemy inflicted with "Darkness" is defeated*.',
            'Gains **2% ULT** each time an attack lands or a buff is stolen (self only).'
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
              '**+10% HEAL** for Dagger.',
              '**+7% MAG** *while Dagger is present on the battlefield*.',
              '**+30% MAG** *while Dagger is defeated*.'
            ]
          },
          {
            name: 'Exhausting Presence',
            effects: [
              'Darkforce Drain no longer steals buffs. Instead, it steals up to **30 EN** and **3 STA** from the target.',
              'Darkforce Drain no longer deals damage.'
            ]
          },
          {
            name: 'Creeping Death',
            effects: [
              '**+15% MAG**.',
              'Gains the ability to see and target enemies with "Stealth" or "Invisible".',
              'Gains "Stealth" for **1 turn** *whenever using a teleporting ability* (Cover Rescue and Dark Teleportation), *once per 2 turns*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Darkness Unleashed',
            type: 'Support',
            target: 'All Enemies',
            range: '7',
            cost: '100% ULT',
            effects: [
              'Creates a 7x7 "Darkforce Dimension" domain around self (as the center of the area) with a duration of **2 turns**.',
              '**-10% EVA** to all enemies within the domain.',
              'All enemies within the domain take **15% more damage** (calculated after defenses, the same way as "Darkness"). This stacks with the "Darkness" status effect.'
            ]
          },
          {
            name: 'Light in the Darkness',
            type: 'Support',
            target: 'All Allies',
            range: '7',
            cost: '100% ULT',
            effects: [
              'Creates a 7x7 "Darkforce Dimension" domain around self (as the center of the area) with a duration of **2 turns**.',
              '**+30% MAG**, **+20% ATK** and **+10% EVA** to all allies within the domain.'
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
      partner: 'dagger',
      desc: 'Tandy Bowen is the only thing standing between Tyrone and whatever the darkness would eventually make of him. Two runaways who survived the same needle, they came out of it as halves of one whole — her light the single force that can quiet the hunger inside him, his darkness the only vessel able to hold the light that would otherwise burn her from within. But the need runs deeper than the arrangement: in all the world, she is the one person who has ever looked straight into the void he carries and refused, even once, to see a monster.',
      abilities: [
        {
          name: 'Majesty of Light and Dark',
          grant: 'New Passive',
          effects: [
            "*If own domain overlaps with Dagger's domain (even if just by 1 panel)*, their domains merge into one (covering the area of both and merging the effects).",
            'Can receive buffs granted to "Radiating Light" allies (including Leader Abilities).'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/cloak.jpg', default: true, rarity: 'common' },
    {
      name: 'Rivals',
      img: 'images/champion-images/costumes/cloak(rivals).jpg',
      effectName: 'Us Against the World',
      effect: '**+10% HEAL** to Dagger.',
      rarity: 'epic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Cloak enters the roster.' }
      ]
    }
  ]
};
