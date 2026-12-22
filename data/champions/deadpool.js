/* Deadpool — Champion data. Drawn by js/champion-sheet.js into champions/deadpool.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['deadpool'] = {
  slug: 'deadpool',
  name: 'Deadpool',
  realName: 'Wade Wilson',
  role: 'Berserker',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/deadpool.jpg',
  theme: 'champion-deadpool',
  bio: {
    tagline: 'A dying mercenary who traded his death for a healing factor that now refuses to let him have it, Wade Wilson talks, kills, and absolutely will not stay down as the Merc with a Mouth — Deadpool.',
    paragraphs: [
      "Wade Wilson was a dying man who agreed to become a lab rat, and he got exactly what he asked for and nothing he wanted. The program that cured his terminal cancer did it by giving him a healing factor that fights the disease to an endless stalemate — leaving his body a ruin of scar tissue that dies and rebuilds itself forever, and his mind scrambled past any hope of repair. What's left is the loudest man in any room and, beneath the noise, easily the saddest. The jokes never stop because they can't; they're the armor between Wade and a bottomless well of self-loathing over what he looks like, what he's done for money, and how few people can stand to be near him for long. He wants to be a hero. He idolizes the real ones with an earnestness that would be touching if it weren't so uncomfortable, and he keeps hurling himself at the mark and falling just short of it — a killer trying, clumsily and sincerely, to become something better. He talks to people who aren't there, knows things no one has told him, and addresses an audience nobody else can see. And for all the laughing, the cruelest joke belongs to him: Wade Wilson longs for death more than anything, and death is the one thing his body will never allow.",
      "That same curse makes him a nightmare to fight. Wade regenerates from wounds that would erase anyone else — bullets, blades, dismemberment, all of it inconvenient rather than fatal — and shrugs off poison, disease, and any attempt to enter a mind that reshapes itself faster than a telepath can read it. He is a genuinely elite combatant beneath the clowning, a master of firearms and blades who lives with a pair of katanas on his back and a working knowledge of every weapon ever made. Worst of all for anyone across from him, he cannot be predicted, planned for, or reasoned with — he simply keeps coming, cheerfully, long after any sane opponent would have stopped. He is unkillable, and it isn't a gift. It's a sentence — and Wade serves it out loud, cracking jokes the whole way, still hoping that one of these days he'll get to be one of the good guys."
    ],
    quote: 'Gentlemen. So nice of you to visit. Which of you scheduled the vivisection today?'
  },
  stats: { maxHp: 4600, atk: 350, mag: 130, heal: 200, def: 60, res: 30, acc: 96, crit: 150, critRate: 20, spd: 110, eva: 35, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 6, regen: 12 },
  links: [
    'Marvel Universe',
    'Anti-Hero',
    'Villain',
    'Mutant',
    'Road to Redemption',
    'Rapid Regeneration',
    'Comedic Genius',
    'Lab Experiment',
    'Eyes Beyond'
  ],
  tags: [
    'Self-Reposition',
    'Endurance',
    'Death Prevention',
    'Revival',
    'ACC Down',
    'Damage Over Time',
    'Forced Target',
    'ATK Up',
    'MAG Up',
    'Healing',
    'Multi-Hit',
    'Line Ability',
    'Extension',
    'Area of Effect',
    'HP Cost',
    'ULT Generation',
    'Resource Refill'
  ],
  leader: {
    name: 'Follow the Leader',
    effects: [
      '"Comedic Genius" or "Rapid Regeneration" allies gain **+20% ATK and RES** in battle.'
    ]
  },
  colors: {
    accent: '#ef4444',
    leader: '#991b1b',
    basic: '#f87171',
    special1: '#dc2626',
    special2: '#e5e7eb',
    special3: '#fca5a5',
    special4: '#fecaca',
    reserveSpecial: '#ef4444',
    corePassive: '#f4f4f5',
    passive: '#e4e4e7',
    reservePassive: '#71717a',
    ultimatum: '#b91c1c',
    reserveUltimatum: '#7f1d1d',
    synergy: '#f5f5f4'
  },
  forms: [
    {
      id: 'base',
      name: 'Deadpool',
      kind: 'base',
      kit: {
        basic: {
          name: 'Soaring Slice',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '5',
          effects: [
            'Deals **190% ATK** damage to the target.',
            'Positions self one panel away from the enemy (in front of enemy from where attack was launched).'
          ]
        },
        specials: [
          {
            name: 'Bullet Barrage',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '50',
            cooldown: '6 turns',
            range: '7',
            effects: [
              'Deals **60% ATK** damage to the target 10 times.',
              'Deals an additional **5% ATK** damage per instance for each cooldown turn ignored.'
            ]
          },
          {
            name: 'Break the Mold',
            type: 'Support',
            target: 'Self',
            energy: '60',
            cooldown: '5 turns',
            range: 'N/A',
            effects: [
              'Enhances Soaring Slice for **2 turns** (allowing it to extend itself into any enemy (*once per enemy*) within 5 panels of the target, *4 times per turn*).',
              'Enhances Bullet Barrage for **2 turns** (bullets pierce and can strike other enemies within the targeting line).',
              'Increases all cooldowns by **1 turn** (this ability included).'
            ]
          },
          {
            name: 'Nap Time',
            type: 'Support',
            target: 'Self',
            energy: '10',
            cooldown: '3 turns',
            range: 'N/A',
            effects: [
              'Becomes inactive for **1 turn** (can only be cancelled by stunning inflictions).',
              'Inactivity lasts an additional turn *if used while ignoring the cooldown*.',
              'Increases all cooldowns by the same duration as inactivity (this ability excluded).',
              'All allies gain **+10% ATK and MAG** for the same duration as inactivity.',
              'After inactivity duration, restores **100% HP**, **6 STA** and **120 EN** (unless cancelled).'
            ]
          },
          {
            name: 'Trickshot',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '20',
            cooldown: '1 turn',
            range: '9',
            effects: [
              '**-100% ACC** for this ability.',
              '**+20% ACC** for this ability per cooldown turn ignored (triggers even with "Overdrive").',
              'Loses **50% HP** *upon missing* (cannot kill, does not trigger endurance).',
              'Deals **1000% ATK** damage to the target.'
            ]
          },
          {
            name: 'Sexy Stance',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '8 turns',
            range: '3',
            effects: [
              'Inflicts 2 stacks of "Disorient" to the target for **2 turns**.',
              'Inflicts an additional stack of "Disorient" *if this ability\'s cooldown is ignored*.'
            ]
          },
          {
            name: "Don't Stop Me Now",
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '1 turns',
            range: 'N/A',
            effects: [
              '**+20% ATK** for **2 turns**.',
              'Cannot receive healing for **2 turns** (includes reversed damage from Breaking Conventions).',
              'This ATK buff cannot stack *if used again within 2 turns*.'
            ]
          }
        ],
        corePassive: {
          name: 'Hey, Champs!',
          effects: [
            'Endures a fatal blow (*3 times per battle*).',
            'Waiting increases the cooldown of Trickshot by **3 turns**.',
            'Able to consume **6% HP** (per turn of cooldown) to use an ability on cooldown (cannot kill, does not trigger endurance, does not trigger *while having "Overdrive"*).',
            'Gains **2% ULT** each time a cooldown turn is ignored (per turn ignored, self only).'
          ]
        },
        passives: [
          {
            name: 'You Should Probably Choose This One',
            effects: [
              '**+10% ATK**.',
              'Gains "Overdrive" and "Indestructible" for **1 turn** after defeating an enemy.'
            ]
          },
          {
            name: 'Breaking Conventions.',
            effects: [
              'Can be damaged by allies to restore HP (damage is converted to HP instead).',
              'Can be healed by allies to receive damage (healing is converted to damage instead, does not apply to self-healing).'
            ]
          },
          {
            name: 'Loudmouth Merc with an Annoying Attitude',
            effects: [
              'Inflicts "Retribution" for **2 turns** to a target *if they received more than 2*,000 damage from the ability used.',
              '**-20% DEF and RES** to all allies within 5 panels.'
            ]
          },
          {
            name: 'Plot Twist',
            effects: [
              'Resurrects after 5 turns (*once per battle*).',
              'Gains "Indestructible" for **1 turn** *upon resurrection*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'All for One',
            type: 'Melee',
            target: 'One Enemy',
            range: '2',
            cost: '100% ULT',
            effects: [
              'Consumes all EN and STA and reduces HP to 1%.',
              'Deals **40% ATK** damage to the target per **1 STA** consumed.',
              'Deals **4% ATK** damage to the target per **1 EN** consumed.',
              'Deals **7% ATK** damage to the target per 1% of maximum HP consumed.',
              'Cannot receive healing for **1 turn** (includes reversed damage from Breaking Conventions).'
            ]
          },
          {
            name: 'Bang Bang Bang',
            type: 'Ranged',
            target: 'All Enemies AOE',
            range: '5',
            cost: '100% ULT',
            effects: [
              'Deals **200% ATK** damage (per **20% HP** lost) to all targets.',
              'Inflicts "Bleed" to all targets for **2 turns**.'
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
      name: 'Regeneration Buddies',
      partner: 'wolverine',
      desc: "As far as Wade is concerned, the healing factor Weapon X built out of Logan's makes the two of them family — brothers, practically, whether the old man likes it or not. He does not. Wade has never let that slow him down: since neither of them has the decency to die, he treats their brawls as quality time and Logan's threats as terms of endearment, and he'll keep turning up no matter how many times he gets gutted for it. Beneath all the mouth is the thing Wade would never say straight — that Logan is exactly the kind of hero he has never quite managed to become, and one word of approval from him would mean more than Wade could stand to admit.",
      abilities: [
        {
          name: 'The Inescapable Moron',
          grant: 'New Passive',
          effects: [
            'Can damage allies named Wolverine (cannot kill).',
            'Damaging allies named Wolverine for more than **20% of their MAX HP** in a single ability use will give Wolverine 2 stacks of "Anger" for **2 turns**.'
          ]
        }
      ]
    },
    {
      name: 'Shoot Shoot Pow Pow',
      partner: 'the-punisher',
      desc: "Wade is convinced he and Frank Castle are two of a kind, and says so constantly, at length, over the sound of gunfire. Frank has never once agreed. To Wade it's a dream pairing — all the firepower, none of the lectures — so he chatters into a silence that never answers, entirely unbothered by a man who'd shoot him purely to make it stop. But there's a reason he keeps circling back: Wade recognizes someone who lost everything and built a war out of the wreckage, because he did the very same thing and just decided to laugh instead. Frank never laughs.",
      abilities: [
        {
          name: 'Bang Bang Bang Pow',
          grant: 'Upgraded ULTIMATUM',
          note: 'Overrides **Bang Bang Bang**',
          type: 'Ranged',
          target: 'All Enemies AoE',
          range: '5',
          cost: '100% ULT',
          effects: [
            'Deals **200% ATK** damage (per **15% HP** lost) to all targets.',
            'Inflicts 2 stacks of "Bleed" to all targets for **2 turns**.'
          ]
        }
      ]
    },
    {
      name: 'Reflection in Red',
      partner: 'spider-man',
      desc: "Of all the heroes Wade has ever wanted to be, Spider-Man is the one that stings. Same red suit, same running mouth, same refusal to shut up once the beating starts — and one enormous difference he can never quite talk his way around: Peter has never crossed the line, and Wade lives on the other side of it. So he trails after him, riffs at him, and treats every grudging team-up as the best day he's had in years, chasing an approval Peter won't hand over because Peter has seen exactly what Wade does when the jokes stop. And still he keeps coming back. Spider-Man is the closest thing Wade has to proof that a man with his mouth and his damage could have turned out good — and a daily reminder that he didn't.",
      abilities: [
        {
          name: 'Colorful Comments',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'All Allies AoE',
          energy: '10',
          cooldown: '3 turns',
          range: '3',
          effects: [
            'Restores **20 EN** and **3% HP**.',
            'All allies within 3 panels gain "Anger" for **1 turn**.'
          ]
        }
      ]
    },
    {
      name: 'The Fourth Round',
      partner: 'femme-soule',
      desc: "For years Wade has talked to someone nobody else could see, and for years everyone has looked at him like he'd finally snapped for good. Then a pink-haired demon behind a bar in Hell looked right past him, waved at the same someone, and told him to keep his hands off. Femme Soule is the first person who has ever proved Wade isn't crazy, or at least not about that, and he has been unbearable about it ever since: hogging the spotlight just to watch her seethe, toasting their mutual friend with every glass, and making a show of how none of her drinks can keep him down. The joke he doesn't tell is the one underneath. Her love ends in death, and death is the one thing his body will never let him have, so every round she pours is the closest anyone has come to offering. He keeps coming back for more. Neither of them is entirely sure whose game it really is.",
      abilities: [
        {
          name: 'Unnamed',
          grant: 'Unassigned',
          type: '—',
          target: '—',
          energy: '—',
          cooldown: '—',
          range: '—',
          effects: [
            '—'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/deadpool.jpg', default: true, rarity: 'common' },
    {
      name: 'Damaged',
      img: 'images/champion-images/costumes/deadpool(damaged).jpg',
      effectName: 'Ouch!',
      effect: '**+5% REGEN**.',
      rarity: 'uncommon'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Deadpool enters the roster.' }
      ]
    }
  ]
};
