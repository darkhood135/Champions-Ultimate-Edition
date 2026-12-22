/* Wolverine — Champion data. Drawn by js/champion-sheet.js into champions/wolverine.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['wolverine'] = {
  slug: 'wolverine',
  name: 'Wolverine',
  realName: 'James "Logan" Howlett',
  role: 'Striker',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/wolverine.jpg',
  theme: 'champion-wolverine',
  bio: {
    tagline: 'A century-old mutant with unbreakable claws, a stolen past, and a healing factor that will not let him die, Logan fights alongside the X-Men as Wolverine — the best there is at what he does.',
    paragraphs: [
      "Logan has lived long enough to bury nearly everyone he ever loved, and he keeps letting himself love people anyway. Born James Howlett more than a hundred years ago, he has worn a dozen names across a dozen wars, and much of what he remembers of it is a lie — the Weapon X program that flooded his skeleton with adamantium also carved up his mind, leaving a man who cannot fully trust his own past. What that torture left behind was an animal, and the truest thing about him is the daily, grinding war he wages to keep it caged. He is a killer who works to be something better than a killer, holding to a hard-earned code of honor and a rigid line about who deserves his claws, knowing all the while how easily the berserker beneath takes the wheel. For all his snarling and his loner's posture, he is drawn again and again into the role he'd never claim out loud — the gruff protector, the mentor who takes in frightened young mutants and teaches them to survive a world that hates them. He carries more grief and more red in his ledger than any man should, and he keeps standing between that world and the people in it who can't stand for themselves.",
      "The body that carries him through it is a weapon in every sense. A mutant healing factor knits flesh, bone, and organ back together from wounds that would kill anything else, staving off disease and poison and slowing his aging to a crawl — pairing with senses so keen he can track a man by scent across miles. His entire skeleton is laced with indestructible adamantium, and from each forearm spring three claws of the same metal, able to shear through nearly any substance in existence. Add a century of combat mastered in every corner of the world and there are few living things that can stand against him. But the claws were never the hardest part of being Wolverine. That's the man holding them back — choosing, every single day, what to be."
    ],
    quote: "I'm Wolverine. I'm the best there is at what I do, but what I do best isn't very nice."
  },
  stats: { maxHp: 5700, atk: 410, mag: 0, heal: 0, def: 60, res: 40, acc: 96, crit: 150, critRate: 20, spd: 100, eva: 15, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 8, regen: 6 },
  links: [
    'Marvel Universe',
    'Hero',
    'Anti-Hero',
    'Mutant',
    'X-Men',
    'New Avengers',
    'Tactical Mind',
    'Road to Redemption',
    'Rapid Regeneration',
    'Lab Experiment',
    'Demon in a Bottle'
  ],
  tags: [
    'Self-Reposition',
    'Elevation Bypass',
    'Anti-Air',
    'Cleanse',
    'Endurance',
    'Death Prevention',
    'Revival',
    'Damage Over Time',
    'ATK Up',
    'DEF Up',
    'RES Up',
    'SPD Up',
    'EVA Up',
    'HEAL Up',
    'Healing',
    'Multi-Hit',
    'Line Ability',
    'Resource Refill',
    'ULT Generation'
  ],
  leader: {
    name: 'Man of Many Years and Regrets',
    effects: [
      '"Road to Redemption" allies gain **+18% ATK** in battle.'
    ]
  },
  colors: {
    accent: '#d97706',
    leader: '#b45309',
    basic: '#d97706',
    special1: '#7f1d1d',
    special2: '#fef3c7',
    special3: '#bbf7d0',
    special4: '#5c3200',
    reserveSpecial: '#b45309',
    corePassive: '#c8c0a8',
    passive: '#c8a870',
    reservePassive: '#64748b',
    ultimatum: '#ffe8e8',
    reserveUltimatum: '#7f1d1d',
    synergy: '#8fbce0'
  },
  forms: [
    {
      id: 'base',
      name: 'Wolverine',
      kind: 'base',
      kit: {
        basic: {
          name: 'Claw Slashes',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **120% ATK** damage to the target 3 times.',
            '**20%** chance to inflict "Bleed" to the target for **2 turns** per damage instance.'
          ]
        },
        specials: [
          {
            name: 'Berserker Barrage',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '2',
            effects: [
              'Deals **160% ATK** damage to the target 6 times.',
              '**15%** chance to inflict "Bleed" to the target for **2 turns** per damage instance.'
            ]
          },
          {
            name: 'Tornado Claw',
            type: 'Melee',
            target: 'All Enemies in 1-Wide Line',
            energy: '20',
            cooldown: '3 turns',
            range: '3',
            effects: [
              'Slashes 3 panels in any chosen direction from self, sweeping through a 1-panel-wide line.',
              'Slashes an additional 2 panels *if no enemy is caught in the line*.',
              'Deals **350% ATK** damage to all enemies caught in the line.'
            ]
          },
          {
            name: 'Lethal Pounce',
            type: 'Melee',
            target: 'One Enemy',
            energy: '60',
            cooldown: '4 turns',
            range: '5',
            effects: [
              'Ignores elevation (can target airborne enemies).',
              '-3 range against airborne targets.',
              'Deals **200% ATK** damage to the target 3 times.',
              '**15%** chance to inflict "Bleed" to the target for **2 turns** per damage instance.',
              'Positions self one panel away from the target ("behind them", relative to the direction of attack).',
              'Grounds airborne enemies.'
            ]
          },
          {
            name: 'Claws Out',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Gains "Bloodlust" for **2 turns**.',
              'Restores **30 EN** and **3 STA** *when below 60% HP*.'
            ]
          },
          {
            name: 'Brutal Pierce',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **400% ATK** damage to the target.',
              'Guaranteed critical hit.',
              '**70%** chance to inflict "Bleed" to the target for **2 turns**.'
            ]
          },
          {
            name: 'Rapid Healing',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Restores **20% HP**.',
              'Removes all inflictions from self.',
              'Able to be used *while unable to act*.',
              "Ends Wolverine's turn after usage."
            ]
          }
        ],
        corePassive: {
          name: 'Weapon X',
          effects: [
            'Resurrects self with **30% HP** after 2 turns (*once per battle*).',
            '**+2% SPD** per exact **10% of HP** remaining (of MAX HP, self).',
            'Restores **20 EN** *when receiving an attack* (*once per turn*).',
            'Gains **3% ULT** each time an attack lands (self only, *once per ability*).'
          ]
        },
        passives: [
          {
            name: 'Adamantium Skeleton',
            effects: [
              'Healing received +20%.',
              'Endures a fatal blow *if HP was depleted by 90% (of MAX HP) or more by that same ability* (*once per battle*).'
            ]
          },
          {
            name: 'Healing Factor',
            effects: [
              '**+4% REGEN**.',
              'Rapid Healing restores an additional **10% HP**.'
            ]
          },
          {
            name: 'Wild Fury',
            effects: [
              'Stacks **+5% ATK** *when landing an ability against the same target as the last ability* (maximum of 10 stacks, up to **+50% ATK**).',
              'Loses all ATK stacks after attacking a different target or using a multi-target attack.'
            ]
          },
          {
            name: 'Bone Claws',
            effects: [
              'No longer inflicts "Bleed" with any attacks.',
              'No longer gains "Bloodlust" with Claws Out (replaced with **+15% ATK** for **2 turns**).',
              '**+10% ATK**.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Bloodbath',
            type: 'Melee',
            target: 'One Enemy',
            range: '1',
            cost: '100% ULT',
            effects: [
              'Deals **700% ATK** damage to the target.',
              'Inflicts 2 stacks of "Bleed" to the target for **2 turns**.'
            ]
          },
          {
            name: 'Primal Rage',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              '**+10% ATK and SPD** for **1 turn**.',
              'Gains "Indestructible" for **1 turn**.'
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
      name: 'The Weight of War',
      partner: 'captain-america',
      desc: "Logan has followed a lot of men into a lot of wars, and Steve Rogers is the only one he's never once questioned. They're of the same vintage — two soldiers who were there for the worst of the last century — and that shared weight says more between them than words ever have. Logan knows full well that Cap disapproves of how he gets things done, and respects him the more for it; when Captain America gives an order, the old animal falls in without a word of argument.",
      abilities: [
        {
          name: 'Shield Launch',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Captain America', cost: '20 EN' }, { who: 'Wolverine', cost: '10 EN' }],
          type: 'Support',
          target: 'One Panel',
          cooldown: '4 turns',
          range: '5',
          effects: [
            'Only usable *if Wolverine is within 1 panel of Captain America*.',
            'Captain America launches Wolverine to the targeted panel, ignoring elevation.'
          ]
        },
        {
          name: "Captain's Orders",
          grant: 'New Passive',
          effects: [
            'Consumes no STA *when moving on a panel if it is within 2 panels of Captain America*.'
          ]
        }
      ]
    },
    {
      name: 'Claws and Conscience',
      partner: 'spider-man',
      desc: "Peter Parker is everything Logan stopped being long before the kid was ever born — clean hands, an unbroken code, and a mouth that jokes its way through the pain instead of snarling at it. Logan quietly counts him among the very best of them, and long ago appointed himself the boy's protector without once admitting it aloud. They agree on almost nothing, and there are damn few people the old man would rather have at his back.",
      abilities: [
        {
          name: 'Berserker Assault',
          grant: 'Upgraded Special',
          note: 'Overrides **Berserker Barrage**',
          type: 'Melee',
          target: 'One Enemy',
          energy: '40',
          cooldown: '2 turns',
          range: '2',
          effects: [
            'Deals **175% ATK** damage to the target 6 times.',
            '**15%** chance to inflict "Bleed" to the target for **2 turns** per damage instance.',
            '**30%** chance to inflict "Bruise" on the target for **2 turns** per damage instance.'
          ]
        }
      ]
    },
    {
      name: 'Bad Blood',
      partner: 'the-punisher',
      desc: "Logan has no use for Frank Castle. He's spent a century learning exactly where the lines are and paying dearly for every time he crossed one, and in Frank he sees a man who erased them altogether and calls the wreckage a war. They've put each other through hell more than once, and neither is inclined to let it go; when the two wind up on the same side of a fight, it's a temporary accident, and both are counting the minutes.",
      abilities: [
        {
          name: 'Final Pierce',
          grant: 'Upgraded Special',
          note: 'Overrides **Brutal Pierce**',
          type: 'Melee',
          target: 'One Enemy',
          energy: '40',
          cooldown: '2 turns',
          range: '1',
          effects: [
            'Deals **450% ATK** damage to the target.',
            'Guaranteed critical hit.',
            '**70%** chance to inflict "Bleed" to the target for **2 turns**.',
            'Kills the target (excluding endurance) *if the target was below or at 8% HP before this ability landed*.'
          ]
        }
      ]
    },
    {
      name: 'Regeneration Buddies',
      partner: 'deadpool',
      desc: "Wade's healing factor was built from Logan's, and Logan has been paying for it ever since. The merc treats him as a hero, a punching bag, and a captive audience all at once, and since neither of them has the decency to stay dead, their scraps simply grind on until somebody gets bored. Logan quit trying to kill him a long time ago — it never took, and the mouthy idiot has an unfortunate way of growing on a man.",
      abilities: [
        {
          name: 'Rage at an Inescapable Moron',
          grant: 'New Passive',
          effects: [
            'Can damage allies named Deadpool (cannot kill).',
            'Damaging allies named Deadpool restores own HP by 8%.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/wolverine.jpg', default: true, rarity: 'common' },
    {
      name: 'Classic',
      img: 'images/champion-images/costumes/wolverine(classic).jpg',
      effectName: 'Sharpened Senses',
      effect: '**+5% EVA and SPD**.',
      rarity: 'rare'
    },
    {
      name: 'Casual',
      img: 'images/champion-images/costumes/wolverine(casual).jpg',
      effectName: 'Scars and Bruises',
      effect: '**+70% DEF and RES**, **-14% ATK**, **-3% SPD**.',
      rarity: 'epic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Wolverine enters the roster.' }
      ]
    }
  ]
};
