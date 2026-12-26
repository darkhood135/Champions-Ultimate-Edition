/* Loki — Champion data. Drawn by js/champion-sheet.js into champions/loki.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['loki'] = {
  slug: 'loki',
  name: 'Loki',
  realName: 'Loki Laufeyson',
  role: 'Summoner',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/loki.jpg',
  theme: 'champion-loki',
  bio: {
    tagline: 'The adopted son of Odin and eternal trickster of Asgard, Loki Laufeyson schemes without end for the throne, the vengeance, and the recognition he believes the God of Mischief is owed.',
    paragraphs: [
      "Loki was born unwanted and has spent an immortal lifetime making the world pay for it. A runt of the Frost Giants, cast aside to die and taken up by Odin as a spoil of war, he was raised in the golden halls of Asgard as a brother to Thor — and never for a single day allowed to forget that he did not belong there. A giant among gods, a schemer among warriors, a shadow beside a favored son whose every triumph deepened his own sense of exile, he learned early that he would never win the throne or his father's love by strength or valor, and so he chose the only weapons left to him: cunning, deception, and a silver tongue that has toppled kingdoms. That is the heart of him — not malice for its own sake, but a bottomless, aching need to be seen, twisted into endless mischief and grand betrayal. His hatred for Thor is real, and so, maddeningly, is his love; he can neither defeat his brother nor abandon him, forever circling the one bond he cannot cut. He is a villain who was, in some cruel measure, made into one — and who has embraced the role with a flourish, because if the world insists on casting him as the trickster, he will be the finest trickster it has ever feared.",
      'His power lies not in his fists but in his mind and his magic. Among the mightiest sorcerers in all the Nine Realms, Loki bends reality through illusion and enchantment — conjuring phantoms indistinguishable from truth, slipping between places in an instant, and reshaping his very form to wear any face, any voice, any guise he pleases. Beneath the sorcery runs the resilience and long life of his Asgardian upbringing, but it has always been the least of his weapons. His true art is manipulation: the whisper that turns ally against ally, the plan folded inside a plan inside a lie, the scheme already three moves ahead by the time anyone realizes a game is being played at all. The most dangerous thing about Loki is never the spell you can see — it is that you can never be certain which of his words is the truth, and by the time you are, the trap has already closed around you.'
    ],
    quote: 'Everything is part of my plan.'
  },
  stats: { maxHp: 7600, atk: 190, mag: 380, heal: 0, def: 60, res: 120, acc: 97, crit: 150, critRate: 25, spd: 116, eva: 10, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 3 },
  links: [
    'Marvel',
    'Anti-Hero',
    'Villain',
    'Asgardian',
    'Supreme Power',
    'Worthy',
    'Weight of the Crown',
    'Road to Redemption',
    'Reality Warper',
    'Gifted by the Gods',
    'Rampant Deception',
    'Prideful Personalities'
  ],
  tags: [
    'Position Swap',
    'Infliction Resist',
    'Damage Reduction',
    'RES Down',
    'ACC Down',
    'Damage Over Time',
    'Mind Control',
    'ATK Up',
    'MAG Up',
    'CRIT Up',
    'Affliction Boost',
    'Stealth Application',
    'Healing',
    'Area of Effect',
    'Summon',
    'Copy',
    'ULT Generation',
    'Resource Refill',
    'Cooldown Reduction'
  ],
  leader: {
    name: "Asgard's Dread",
    effects: [
      '"Reality Warper", "Gifted by the Gods" or "Road to Redemption" allies gain **+15% MAG and RES** in battle.',
      '"Rampant Deception" allies gain **+10% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#22c55e',
    leader: '#a16207',
    basic: '#4ade80',
    special1: '#16a34a',
    special2: '#047857',
    special3: '#0e7490',
    special4: '#ca8a04',
    reserveSpecial: '#22c55e',
    corePassive: '#bbf7d0',
    passive: '#efe4bf',
    reservePassive: '#eab308',
    ultimatum: '#14532d',
    reserveUltimatum: '#166534',
    synergy: '#4ade80'
  },
  forms: [
    {
      id: 'base',
      name: 'Loki',
      kind: 'base',
      kit: {
        basic: {
          name: 'Staff Swing',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **120% ATK** damage to the target.',
            '**30%** chance to inflict "Sting" on the target for **4 turns**.',
            'Loki allies (clones included) restore **10 EN**.'
          ]
        },
        specials: [
          {
            name: 'Doppelganger',
            type: 'Support',
            target: 'One Panel',
            energy: '50',
            cooldown: '4 turns',
            range: '6',
            effects: [
              'Summons a Loki Clone onto the targeted panel.',
              '**50%** chance to discreetly swap positions and resources (EN and STA) with the summoned clone.',
              'Replaces an existing Loki Clone *if 3 were already present on the battlefield* (defeats the oldest; the new clone is summoned normally).',
              'Increases the cooldown of Gone Without a Trace by **1 turn**.'
            ]
          },
          {
            name: 'Mystical Missile',
            type: 'Ranged',
            target: 'One Enemy + AoE (1 Panel)',
            energy: '30',
            cooldown: '1 turn',
            range: '8',
            effects: [
              'Deals **320% MAG** damage to all enemies within 1 panel of the target (target included).',
              '**30%** chance to inflict "Sting" on all enemies within 1 panel of the target (target included) for **4 turns**.'
            ]
          },
          {
            name: 'Jotun Mist',
            type: 'Ranged',
            target: 'All Enemies in Range',
            energy: '40',
            cooldown: '3 turns',
            range: '2',
            effects: [
              'Deals **300% MAG** damage to all enemies within 2 panels of self and of each summon (must be summoned by self); each enemy is damaged *once per cast*.',
              '**50%** chance to inflict 3 stacks of "Frost" for **2 turns** to any enemies damaged (rolls *once per stack*).'
            ]
          },
          {
            name: 'Devious Exchange',
            type: 'Support',
            target: 'One Summon (summoned by self)',
            energy: '10',
            cooldown: '3 turns',
            range: '14',
            effects: [
              'Discreetly swaps positions and resources (EN and STA) with the summoned clone.'
            ]
          },
          {
            name: 'Disorienting Illusions',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Attacks, for **2 turns**, gain a **50%** chance to inflict "Disorient" for **2 turns**.',
              'Attacks, for **2 turns**, gain a **20%** chance to inflict "Coercion" for **4 turns**.'
            ]
          },
          {
            name: 'Gone Without a Trace',
            type: 'Support',
            target: 'Self',
            energy: '40',
            cooldown: '5 turns',
            range: 'N/A',
            effects: [
              'Destroys all summoned Loki Clones.',
              'For each Loki clone destroyed, **+20% MAG** for **2 turns**.',
              'Gains "Invisible" for **2 turns**.',
              'The "Invisible" status effect is persistent *if at least two clones were destroyed*.'
            ]
          }
        ],
        corePassive: {
          name: 'God of Mischief',
          effects: [
            'Restores **2% MAX HP** *whenever a clone receives damage* (*once per ability*).',
            '**50%** chance for inflictions received to have their duration decreased by **1 turn**.',
            'Receives **50% less damage** from status effects.',
            'Gains **2% ULT** each time self or a summon deals damage (*once per ability*, must be summoned by self).'
          ]
        },
        passives: [
          {
            name: 'Attacks from Unexpected Angles',
            effects: [
              'Infliction chances are increased by 8% for each Loki Clone on the battlefield (self only, must be summoned by self).',
              '*Upon landing Mystical Missile (self or clones)*, **20%** chance for Loki allies (clones included) to restore **10 EN**.'
            ]
          },
          {
            name: 'Perfect Mimicry',
            effects: [
              '*Upon using Stolen Power*, Loki Clones transform into Champion Mimics of the same Champion for **1 turn** (maintaining current resources and HP).',
              "Transformed clones can only use the copied Champion's Basic Ability and passives.",
              'Transformed clones gain **+20% ATK and MAG**.'
            ]
          },
          {
            name: 'Uncertain Allegiance',
            effects: [
              'Gains the ability to damage allies.',
              'Damaging an ally with a special ability decreases the cooldowns of Doppelganger and Devious Exchange by **1 turn**.'
            ]
          },
          {
            name: 'Threads of Reincarnation',
            effects: [
              'HP is shared between self and summons.',
              'MAX HP is increased by 4,000 per summon on the battlefield (must be summoned by self, instantly increases *upon summoning*).',
              'The MAX HP increase applies to whichever form Loki is in, including Stolen Power transformations.',
              'Restores **1,500 HP** *upon summoning a Loki Clone*.',
              'Summon damage is decreased by 30%.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Stolen Power',
            type: 'Support',
            target: 'One Ally or Enemy',
            range: '6',
            cost: '100% ULT',
            effects: [
              'Transforms into the target Champion for **3 turns**.',
              "Transformation begins at a start-of-battle state, except HP, which starts at Loki's current HP percentage.",
              'The transformation does not gain buffs of any kind due to links.',
              'Passive ULT charge is increased to 38% per turn *while transformed*.',
              "Loki is defeated *if the transformation is defeated* (the copied kit's own endurance and revival effects still apply).",
              '*Upon exiting the transformation*, ULT is reset to 0%; MAX HP percentage and all other resources are retained.'
            ]
          },
          {
            name: 'Endless Trickery',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'For **3 turns**, Devious Exchange costs no EN and has no cooldown.',
              '**+20% MAG** to self and summons for **3 turns**.'
            ]
          }
        ]
      }
    }
  ],
  summons: ['loki-clone'],
  items: [],
  synergies: [
    {
      name: 'Love and Loathing',
      partner: 'thor',
      desc: "For all his scheming, everything Loki does traces back to Thor. He covets the throne his brother was promised, resents the golden favor Thor was given and he never was, and has plotted the thunder god's ruin more times than either could count — and yet, in the wreckage of every scheme, he can never quite bring himself to see it through. He tells himself he hates Thor, and part of him truly does; but the brother he grew up beside is the only soul who ever treated him as kin, and Loki has never learned how to stop needing that. Love and loathing, braided together too tightly to ever pull apart — the one knot the God of Lies has never managed to talk his way out of.",
      abilities: [
        {
          name: 'Future of Asgard',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Thor', cost: '60 EN + 1 STA' }, { who: 'Loki', cost: '20 EN' }],
          type: 'Ranged',
          target: 'One Enemy',
          cooldown: '6 turns',
          range: '4',
          effects: [
            'Thor deals **400% MAG** and **300% ATK** damage to the target.',
            'Loki deals **150% MAG** damage to the target.',
            'Loki gains "Stealth" for **1 turn** and restores **8 STA**.',
            'Pushes target towards Thor by 4 panels (cannot go past him).'
          ]
        },
        {
          name: 'Brothers Despite Everything',
          grant: 'New Passive',
          effects: [
            'Thor gains **+8% MAG**.',
            '**+8% ATK and MAG** *whenever an enemy on the field has "Retribution"*.'
          ]
        }
      ]
    },
    {
      name: 'The Liar and the Lasso',
      partner: 'wonder-woman',
      desc: 'Loki has unwound kings and gods alike with nothing but a well-placed word — and in Diana of Themyscira he has met the one opponent his gift slides right off of. She is truth made flesh, armed with a lasso that drags honesty from any throat it binds: everything the God of Lies has spent an eternity making himself the opposite of. He finds her maddening and fascinating in equal measure, a mind he cannot cloud and a will he cannot bend, forcing him to be genuinely clever rather than merely deceitful. To Loki there is no sport in fooling the foolish — Diana is the rare mark worth the effort, precisely because he knows she will see straight through him.',
      abilities: [
        {
          name: 'Frosty Winds of Boreas',
          grant: 'Upgraded Special',
          note: 'Overrides **Jotun Mist**',
          type: 'Ranged',
          target: 'All Enemies in Range',
          energy: '40',
          cooldown: '3 turns',
          range: '3',
          effects: [
            'Deals **300% MAG** damage to all enemies within 3 panels of self and of each summon (must be summoned by self); each enemy is damaged *once per cast*.',
            '**60%** chance to inflict 3 stacks of "Frost" for **3 turns** to any enemies damaged (rolls *once per stack*).'
          ]
        }
      ]
    },
    {
      name: 'Father of the Avengers',
      partner: 'iron-man',
      desc: "It is the single greatest irony of Loki's long life, and Stark will never let him forget it: the mightiest heroes of Midgard first banded together for the sole purpose of thwarting one of his schemes. He meddled with Thor, and in doing so authored the very team that has foiled him at every turn since — a legacy he never wanted and can never disown. Tony wears that history like a smirk, needling the trickster about the family he accidentally founded, and it galls Loki all the more because he cannot argue the point. Of all who oppose him, the armored futurist is the one who reminds him, gratingly, that his cleverest gambit was also his most catastrophic mistake.",
      abilities: [
        {
          name: 'Childish Outburst',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'Self',
          energy: '10',
          cooldown: '10 turns',
          range: 'N/A',
          effects: [
            'Gains "Anger" for **2 turns**.',
            'Restores **10 EN**.'
          ]
        },
        {
          name: 'Lingering Spite',
          grant: 'New Passive',
          effects: [
            'Childish Outburst cooldown is reduced by **1 turn** *whenever Iron Man uses an ability within 3 panels of self*.',
            'Dealing damage to a "Stark Industries" or "Avengers" Champion (enemy or ally) restores **1 STA** and **5 EN**.',
            '**+5% MAG** against "Avengers" enemies.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/loki.jpg', default: true, rarity: 'common' },
    {
      name: 'Classic',
      img: 'images/champion-images/costumes/loki(classic).jpg',
      effectName: 'Evil of a Past Life',
      effect: '**+5% CRIT RATE**.',
      rarity: 'rare'
    },
    {
      name: 'President',
      img: 'images/champion-images/costumes/loki(president).jpg',
      effectName: 'Clean Ballot',
      effect: '+5% to infliction chances (for self and summons).',
      rarity: 'epic'
    },
    {
      name: 'Lady Loki',
      img: 'images/champion-images/costumes/loki(lady-loki).jpg',
      effectName: 'Everchanging Form',
      effect: '**+7% MAG** *while at least one summon is active* (must be summoned by self).',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Loki enters the roster.' }
      ]
    }
  ]
};
