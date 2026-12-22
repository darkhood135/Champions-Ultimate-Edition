/* The Flash — Champion data. Drawn by js/champion-sheet.js into champions/the-flash.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['the-flash'] = {
  slug: 'the-flash',
  name: 'The Flash',
  realName: 'Barry Allen',
  role: 'Striker',
  universe: 'dc',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/the-flash.jpg',
  theme: 'champion-the-flash',
  bio: {
    tagline: 'Struck by a bolt of lightning that bound him to the Speed Force, forensic scientist Barry Allen guards Central City as the Flash — the Scarlet Speedster and the fastest man alive.',
    paragraphs: [
      'Barry Allen was chasing the truth long before he could outrun anything. He was only a boy when his mother was murdered in their home and his father was convicted of a crime he did not commit, and the grief of that night set him on a single path: to become the kind of man who finds answers when no one else will look. He grew into a forensic scientist for the Central City Police Department — patient, meticulous, and famously late to everything — until a lightning strike shattered a shelf of chemicals over him in his lab and connected him to the Speed Force, the energy that drives all motion through creation. He has carried the mantle of the Flash ever since with an optimism that his losses should have broken and never did. That hope has cost him dearly. Once, given the power to undo the worst day of his life, he ran back through time to save his mother and returned to find the world fractured around his choice, and letting her go again was the hardest thing he has ever done. It left him with the conviction that defines him still: the past is not his to rewrite, only the people in front of him to save. And so he gives them everything — a hero who looks for the best in everyone he meets, friend and enemy alike, and has never stopped believing he’ll find it.',
      'The Speed Force makes him the fastest man alive, and speed is only where it begins. Barry can cross a continent in a heartbeat and land a thousand blows before an opponent finishes a breath; his mind and senses race alongside his body, so that to him a speeding bullet hangs in the air like something to be plucked away. He can vibrate his molecules fast enough to pass through solid walls, heals in hours from wounds that would cripple others for months, and at his limits can outpace time itself, running into the past, the future, and the worlds that lie beside his own. Paired with a scientist’s mind that turns every fight into a problem to be solved, it makes him one of the most dangerous heroes in any universe. But the speed was never what made Barry Allen the Flash. It’s that he spends every second of it on someone else — the man who’s late for everything except the moment someone needs him.'
    ],
    quote: "Life is locomotion…if you're not moving, you're not living. But there comes a time when you've got to stop running away from things… and you've got to start running towards something, you've got to forge ahead. Keep moving. Even if your path isn't lit…trust that you'll find your way."
  },
  stats: { maxHp: 5200, atk: 360, mag: 100, heal: 0, def: 80, res: 30, acc: 99, crit: 120, critRate: 50, spd: 132, eva: 50, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 12, regen: 5 },
  links: [
    'DC Universe',
    'Hero',
    'Human',
    'Justice League',
    'Vessel of the Speed Force',
    'Comedic Genius',
    'Immeasurable Speed',
    'Pure Heart',
    'Tactical Mind'
  ],
  tags: [
    'Self-Reposition',
    'Ally Reposition',
    'Enemy Reposition',
    'Evasion',
    'Counter',
    'Standby',
    'DEF Down',
    'Vulnerability',
    'Damage Over Time',
    'EN Drain',
    'STA Drain',
    'Cooldown Increase',
    'ATK Up',
    'MAG Up',
    'SPD Up',
    'EVA Up',
    'Multi-Hit',
    'Guaranteed Hit',
    'Summon',
    'ULT Generation',
    'Improved EN Gain',
    'Improved STA Gain'
  ],
  leader: {
    name: 'Fastest Man Alive',
    effects: [
      '"Immeasurable Speed" allies gain **+12% ATK and MAG** in battle.',
      '"Vessel of the Speed Force" allies gain **+10% SPD** and **+8% EVA** in battle.'
    ]
  },
  colors: {
    accent: '#e8341c',
    leader: '#e8341c',
    basic: '#ff8b6e',
    special1: '#facc15',
    special2: '#c2410c',
    special3: '#fb923c',
    special4: '#f59e0b',
    reserveSpecial: '#facc15',
    corePassive: '#ffd4c7',
    passive: '#f4ede4',
    reservePassive: '#f4ede4',
    ultimatum: '#b4140b',
    reserveUltimatum: '#b4140b',
    synergy: '#ff8b6e'
  },
  forms: [
    {
      id: 'base',
      name: 'The Flash',
      kind: 'base',
      kit: {
        basic: {
          name: 'Quick Jabs',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '3',
          effects: [
            'Deals **40% ATK** damage to the target 6 times.'
          ]
        },
        specials: [
          {
            name: 'Instant Assault',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '8',
            effects: [
              'Deals **40% ATK** damage to the target 12 times.',
              '**10%** chance to inflict "Bruise" on the target for **2 turns**, rolls on each damage instance.'
            ]
          },
          {
            name: 'Accelerate',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Evades the next 3 received attacks (evades the whole ability, expires after **2 turns**).',
              'For **2 turns**, attacks inflict "Whiplash" for **2 turns** (*once per ability*).'
            ]
          },
          {
            name: 'Transporting Dash',
            type: 'Support',
            target: 'One Panel',
            energy: '20',
            cooldown: '3 turns',
            range: '8',
            effects: [
              'Relocates the nearest ally within 3 panels of self (self excluded) to the targeted panel.',
              'Relocates self instead *if no ally is within 3 panels*.'
            ]
          },
          {
            name: 'Speed Blitz',
            type: 'Melee',
            target: 'One Enemy',
            energy: '30',
            cooldown: '3 turns',
            range: '10',
            effects: [
              'Deals **550% ATK** damage to the target.',
              'Guaranteed to land.'
            ]
          },
          {
            name: 'Exposing Relocation',
            type: 'Support',
            target: 'One Enemy',
            energy: '30',
            cooldown: '3 turns',
            range: '7',
            effects: [
              '*If the target\'s SIZE is 1x1*, relocates the target to a panel adjacent to self and inflicts "Whiplash" on it for **3 turns**.',
              '*If the target\'s SIZE is larger than 1x1*, inflicts "Vulnerable" on the target for **3 turns**.'
            ]
          },
          {
            name: 'Phasing Sprint',
            type: 'Support',
            target: 'One Panel',
            energy: '30',
            cooldown: '3 turns',
            range: '6',
            effects: [
              'Relocates self to the targeted panel in a straight line, phasing through any enemies on the panels in between (a 1-panel-wide line).',
              'Any enemy phased through loses **50 EN** and **4 STA**.',
              'Any enemy phased through has a random cooldown increased by **2 turns**.'
            ]
          }
        ],
        corePassive: {
          name: 'The Scarlet Speedster',
          effects: [
            '**35%** chance to evade attacks guaranteed to land.',
            'STA regen increased to **50% of MAX STA**.',
            'EN regen increased to **40% of MAX EN**.',
            'Gains **2% ULT** each time an attack is evaded.'
          ]
        },
        passives: [
          {
            name: 'Momentum Unbroken',
            effects: [
              'Gains a stack of **+4% ATK** *when landing an ability (damaging or not) on an enemy other than the last enemy he landed an ability on* (maximum of 10 stacks, up to **+40% ATK**).',
              'Each stack lasts **3 turns** (each stack keeps its own timer).',
              'Loses all stacks after landing an ability on the same enemy as the last ability.'
            ]
          },
          {
            name: 'Initial Burst',
            effects: [
              'Evades all attacks for **1 turn** from start of battle (*once only*).',
              '**+15% ATK and SPD** for **5 turns** from start of battle (*once only*).'
            ]
          },
          {
            name: 'Gauging the Threat',
            effects: [
              '**+10% EVA** *when receiving an attack from an enemy with ATK or MAG higher than 560* (after all modifiers).',
              '**+5% SPD and ATK** *while any enemy has SPD higher than 120* (after all modifiers).'
            ]
          },
          {
            name: 'Afterimage',
            effects: [
              'Summons a Speedster Afterimage on the panel he left *when relocating self with an ability* (only *if he ends on a different panel*).',
              'Summons a Speedster Afterimage on the panel he left *when spending 7 STA or more in a single use of Move*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Worldwide Fist',
            type: 'Melee',
            target: 'One Enemy',
            range: '20',
            cost: '100% ULT',
            effects: [
              'Goes "Off-Field" for **1 turn**. The target is revealed to all enemies.',
              'Cannot gain HP, EN or STA *while Off-Field*.',
              'On returning, appears on a panel adjacent to the target and deals **1500% ATK** damage to it.',
              '*Upon dealing damage*, inflicts "Vulnerable" and "Deep Bruise" on the target for **2 turns**.',
              '*If the target can\'t be targeted when he returns (defeated, "Stealth", "Invisible", or more than 20 panels from the panel he left)*, targets the nearest targetable enemy within 20 panels of that panel instead. *If there is none*, he returns to the panel he left and the ULTIMATUM is spent with no effect.'
            ]
          },
          {
            name: 'Respond and Rescue',
            type: 'Support',
            target: 'All Allies in Range',
            range: '8',
            cost: '100% ULT',
            effects: [
              'Can only be used as the first action of the turn.',
              'Stands by for the remainder of the turn.',
              '*If an ally within 8 panels is attacked*, the ally is saved from the attack (including attacks guaranteed to land).',
              'Deals **500% ATK** damage to the attacker.',
              'Standby ends after 3 saves.',
              'A save that prevents a fatal blow does not count toward the 3 saves (*once per ally*).'
            ]
          }
        ]
      }
    }
  ],
  summons: ['speedster-afterimage'],
  items: [],
  synergies: [
    {
      name: 'The Brave and the Bold',
      partner: 'green-lantern',
      desc: 'Hal Jordan is the closest thing Barry has to a brother, and on paper the two should never have gotten along. One is a buttoned-up police scientist who has never once been on time; the other is a cocky test pilot who has never met a rule he couldn’t break, and each has spent years telling the other exactly how wrong he’s living. But beneath the bickering runs the easiest trust either man has ever known. Hal makes Barry braver, Barry makes Hal think twice, and whether the fight is a rogue loose in Central City or a war between the stars, each knows without asking that the other is already on his way. Barry may be late to everything else in his life, but never to Hal, and with one running on willpower and the other on lightning, there is very little in any universe that can keep up with them.',
      abilities: [
        {
          name: 'Lightning-Fast Beatdown',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'The Flash', cost: '50 EN · 3 STA' }, { who: 'Green Lantern', cost: '40 EN' }],
          type: 'Ranged',
          target: 'One Enemy + AoE (2 panels)',
          cooldown: '7 turns',
          range: '6',
          effects: [
            'The Flash deals **400% ATK** damage to the target.',
            'Green Lantern deals **300% ATK** damage to the target and all enemies within 2 panels of the target.'
          ]
        },
        {
          name: 'Sparking Hope',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'One Ally (self excluded)',
          energy: '20',
          cooldown: '4 turns',
          range: '3',
          effects: [
            'The targeted ally gains **+12% SPD** for **2 turns**.'
          ]
        }
      ]
    },
    {
      name: "A Father's Letter",
      partner: 'batman',
      desc: 'Barry once lived through a world where young Bruce Wayne died in that alley instead of his parents. In that world, a grieving Thomas Wayne took up the cowl and made it something far crueler. When Barry ran the timeline back into place, he carried home the one thing that other Batman pressed into his hand: a letter from a father to the son he never got to watch grow up. It’s a debt Bruce has never known how to repay, and a kinship Barry never expected. Both men were made by a murdered parent, and both chose to answer that grief by chasing the truth. Batman respects few minds the way he respects Barry’s, a forensic scientist who can read a crime scene nearly as well as he can. Barry, for his part, is one of the very few who can still see, beneath the cowl, the man Thomas Wayne hoped his son would be.',
      abilities: [
        {
          name: 'Intimidating Relocation',
          grant: 'Upgraded Special',
          note: 'Overrides **Exposing Relocation**',
          type: 'Support',
          target: 'One Enemy',
          energy: '30',
          cooldown: '3 turns',
          range: '7',
          effects: [
            'Inflicts "Terrify" to the target for **2 turns**.',
            '*If the target\'s SIZE is 1x1*, relocates the target to a panel adjacent to self and inflicts "Whiplash" on it for **3 turns**.',
            '*If the target\'s SIZE is larger than 1x1*, inflicts "Vulnerable" on the target for **3 turns**.'
          ]
        },
        {
          name: 'Friends Made Family',
          grant: 'New Passive',
          effects: [
            '**+5% ATK and MAG** to "Justice League" allies.',
            '**+5% SPD** *while at least one other "Justice League" ally is on the battlefield*.'
          ]
        }
      ]
    },
    {
      name: 'Race to the Finish',
      partner: 'superman',
      desc: 'Barry and Clark have raced each other more times than either cares to count — around the world, across the solar system, once all the way to the end of the universe — and they still can’t agree on who won. It may be the friendliest rivalry in either man’s life: no grudges, no stakes beyond bragging rights, just two of the kindest heroes alive grinning at each other across the starting line like a pair of boys. Beneath it runs a deep and simple respect. Barry knows exactly what Superman means to the world, and Clark knows that Barry’s courage has never once depended on how fast he can run. Not that either of them will ever turn down one more race.',
      abilities: [
        {
          name: 'Saving Dash',
          grant: 'Upgraded Special',
          note: 'Overrides **Transporting Dash**',
          type: 'Support',
          target: 'One Panel',
          energy: '20',
          cooldown: '3 turns',
          range: '8',
          effects: [
            'Relocates the nearest ally within 3 panels of self (self excluded) to the targeted panel.',
            'Relocates self instead *if no ally is within 3 panels*.',
            'The relocated ally (excludes self) restores **6% HP** (of their MAX HP) and **20 EN**.'
          ]
        },
        {
          name: 'Giving a Head Start',
          grant: 'New Passive',
          effects: [
            '**+6% SPD** to Superman.',
            '**+3% SPD** to "Immeasurable Speed" allies (Superman and self excluded).'
          ]
        }
      ]
    },
    {
      name: 'Running from What Was',
      partner: 'the-summoner',
      desc: 'Barry knows better than anyone what happens when one person decides they know how reality ought to go. He broke the timeline once to save his mother and woke into a world torn apart by that single act of love. So when he looks at the Summoner, a stranger whose fate seems tangled with every world at once, he sees a temptation he has already lived through and only barely survived. He doesn’t distrust him; Barry has never been able to distrust anyone who means well. But he worries, openly and often, and he asks the questions no one else thinks to: who decides what each world gets to keep, and who carries the weight when that choice turns out to be wrong? The Summoner listens. Barry can only hope he never has to learn the answer the way Barry did.',
      abilities: [
        {
          name: 'Magnify',
          grant: 'Upgraded Special',
          note: 'Overrides **Accelerate**',
          type: 'Support',
          target: 'Self',
          energy: '30',
          cooldown: '4 turns',
          range: 'N/A',
          effects: [
            'Evades the next 3 received attacks (evades the whole ability, expires after **2 turns**).',
            'For **3 turns**, attacks inflict "Whiplash" for **2 turns** (*once per ability*).',
            'All allies within 3 panels of self gain "Light" for **2 turns** (self excluded).'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/the-flash.jpg', default: true, rarity: 'common' },
    {
      name: 'Modern',
      img: 'images/champion-images/costumes/the-flash(modern).jpg',
      effectName: 'Untouchable',
      effect: '**+3% EVA**.',
      rarity: 'uncommon'
    },
    {
      name: 'Old Man',
      img: 'images/champion-images/costumes/the-flash(old-man).jpg',
      effectName: 'Speed Unceasing',
      effect: '**+4% SPD**.',
      rarity: 'rare'
    },
    {
      name: 'Blue Lantern',
      img: 'images/champion-images/costumes/the-flash(blue-lantern).jpg',
      effectName: 'Chosen Hope',
      effect: '**+3% ATK**, can receive buffs granted to "Lantern Corps" allies (including Leader Abilities).',
      rarity: 'epic'
    },
    {
      name: 'Future',
      img: 'images/champion-images/costumes/the-flash(future).jpg',
      effectName: 'Pure Energy',
      effect: '**+260 MAG**, all abilities that deal/buff ATK damage instead deal/buff MAG damage.',
      rarity: 'legendary'
    },
    {
      name: 'Red Death',
      img: 'images/champion-images/costumes/the-flash(red-death).jpg',
      effectName: 'Buried Inside a Merged Mind',
      effect: '**+3% REGEN**, **+10% SPD** *while below 80% HP*.',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'The Flash enters the roster.' }
      ]
    }
  ]
};
