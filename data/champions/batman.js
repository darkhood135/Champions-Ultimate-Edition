/* Batman — Champion data. Drawn by js/champion-sheet.js into champions/batman.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['batman'] = {
  slug: 'batman',
  name: 'Batman',
  realName: 'Bruce Wayne',
  role: 'Breaker',
  universe: 'dc',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/batman.jpg',
  theme: 'champion-batman',
  bio: {
    tagline: "Forged by the murder of his parents into a lifelong war on crime, billionaire Bruce Wayne stalks the night as Batman — the Dark Knight of Gotham City and the world's greatest detective.",
    paragraphs: [
      'Batman was born the night a boy knelt in a Gotham alley beside his dying mother and father and swore, in his grief, that no one else would ever suffer as he had. Everything Bruce Wayne became after was built on that oath. He is not a man who was given power but one who forged himself into it — driving a brilliant, traumatized mind and an ordinary human body through decades of relentless discipline until fear itself became his to command. He wages his war by a single unbreakable rule, refusing to take the life that would make him indistinguishable from the killers he hunts, and that line is the last thread tethering the mission to the man. To the underworld he is a myth made to haunt them; to those who know him, "Bruce Wayne" is the mask and the Bat is the truth beneath it — a figure of pure, obsessive will who does not rest, does not break, and will not stop until his city is safe, even knowing that day may never come.',
      "He does all of it without a single power. What Batman possesses instead is a body honed to the absolute peak of human capability and a mind sharper still — a master of a dozen martial arts, the finest detective alive, and a strategist so thorough he keeps a contingency for every threat imaginable, including his closest allies. Cowl and cape turn fear into a weapon; his vast fortune arms him with technology no one else can field, and the shadows do the rest. But the gadgets and the fortune were never what made him formidable. It's the will behind them — the refusal of one ordinary man to ever be powerless again, sharpened into something that makes gods and monsters check the darkness before they move."
    ],
    quote: "Ladies. Gentlemen. You have eaten well. You've eaten Gotham's wealth. Its spirit. Your feast is nearly over. From this moment on...none of you are safe."
  },
  stats: { maxHp: 7500, atk: 370, mag: 280, heal: 0, def: 120, res: 80, acc: 99, crit: 180, critRate: 25, spd: 108, eva: 15, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 2 },
  links: [
    'DC',
    'Hero',
    'Anchors of Hope',
    'Human',
    'Bat-Family',
    'Justice League',
    'Incredible Intelligence',
    'Tactical Mind',
    'Parental Bond',
    'Elite Class',
    'Stalker in the Shadows'
  ],
  tags: [
    'Enemy Reposition',
    'Self-Reposition',
    'Infliction Resist',
    'DEF Down',
    'RES Down',
    'ACC Down',
    'EVA Down',
    'Stun',
    'ATK Up',
    'SPD Up',
    'EVA Up',
    'Stealth Application',
    'Area of Effect',
    'Line Ability',
    'Extension',
    'Item Spawn',
    'ULT Generation',
    'Resource Refill',
    'Cooldown Reduction'
  ],
  leader: {
    name: 'CEO of Wayne Enterprises',
    effects: [
      '"Bat-Family" or "Tactical Mind" allies gain **+12% ATK and DEF** in battle.'
    ]
  },
  colors: {
    accent: '#fbbf24',
    leader: '#fbbf24',
    basic: '#fbbf24',
    special1: '#4a5260',
    special2: '#cbd5e1',
    special3: '#ca8a04',
    special4: '#991b1b',
    reserveSpecial: '#fbbf24',
    corePassive: '#d0d3da',
    passive: '#475569',
    reservePassive: '#475569',
    ultimatum: '#7f1d1d',
    reserveUltimatum: '#7f1d1d',
    synergy: '#f0cf6b'
  },
  forms: [
    {
      id: 'base',
      name: 'Batman',
      kind: 'base',
      kit: {
        basic: {
          name: 'Mastered Martial Arts',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **180% ATK** damage to the target.',
            'Extends into itself *if the target has "Stun"* (*once per turn*).'
          ]
        },
        specials: [
          {
            name: 'Batarangs',
            type: 'Ranged',
            target: 'One Enemy + AoE (3 Panels)',
            energy: '20',
            cooldown: '1 turn',
            range: '13',
            effects: [
              'Deals **150% MAG** damage to all enemies within 3 panels of the target (target included).',
              'Inflicts "Sting" for **3 turns** to all enemies within 3 panels of the target (target included).'
            ]
          },
          {
            name: 'Grapple Kick',
            type: 'Melee',
            target: 'One Enemy',
            energy: '20',
            cooldown: '3 turns',
            range: '9',
            effects: [
              'Deals **160% ATK** damage to the target.',
              'Pushes the target in the direction of attack by 2 panels.',
              'Positions self onto where the target previously stood.'
            ]
          },
          {
            name: 'Utility Belt',
            type: 'Support',
            target: 'Self',
            energy: '35',
            cooldown: '5 turns',
            range: 'N/A',
            effects: [
              'Gains a "Smoke Grenade" item.',
              'Restores **3 STA**.',
              'Reduces cooldowns for Grapple Kick and Batarangs by **1 turn**.'
            ]
          },
          {
            name: 'Takedown',
            type: 'Melee',
            target: 'One Enemy',
            energy: '60',
            cooldown: '3 turns',
            range: '1',
            effects: [
              'Deals **450% ATK** damage to the target.',
              'Deals an additional **250% ATK** damage to the target *if self has "Stealth" before the attack begins*.',
              'Inflicts 2 stacks of "Disorient" for **2 turns** to the target *if self has "Stealth" before the attack begins*.'
            ]
          },
          {
            name: 'Cape Stun',
            type: 'Melee',
            target: 'One Enemy',
            energy: '45',
            cooldown: '4 turns',
            range: '1',
            effects: [
              'Deals **100% ATK** damage to the target.',
              'Inflicts "Stun" to the target for **1 turn**.'
            ]
          },
          {
            name: 'Predator',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '20',
            cooldown: '3 turns',
            range: '14',
            effects: [
              'Inflicts "Terrify" to the target for **2 turns**.',
              'Self gains **+10% ATK** for **2 turns**.',
              'Self gains "Stealth" for **1 turn**.'
            ]
          }
        ],
        corePassive: {
          name: 'Defender of Gotham City',
          effects: [
            'Immune to "Terrify".',
            '**+5% ATK** against "Villain" enemies.',
            'Gains a "Smoke Grenade" item at the start of battle (*once only*).',
            'Gains **3% ULT** each time an attack lands (self only).'
          ]
        },
        passives: [
          {
            name: 'Reinforced Body Armor',
            effects: [
              '**+15% EVA** against melee attacks.',
              'Reduces CRIT RATE for incoming ranged attacks by 10%.'
            ]
          },
          {
            name: 'Bump in The Night',
            effects: [
              'Predator cooldown is reduced by **1 turn**.',
              'Takedown cooldown is increased by **1 turn**.',
              '**ATK +7%** *when launching an attack if the target has "Terrify"*.'
            ]
          },
          {
            name: 'Vantage Point',
            effects: [
              'Using Grapple Kick will no longer reposition self.',
              'Grapple Kick cooldown is reduced by **2 turns**.'
            ]
          },
          {
            name: 'Family Matters',
            effects: [
              '**+8% SPD** to "Bat-Family" allies (self excluded).',
              '*When self gains "Stealth"*, all "Bat-Family" allies also gain it for the same duration.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Vengeance',
            type: 'Melee',
            target: 'One Enemy',
            range: '1',
            cost: '100% ULT',
            effects: [
              'Deals **500% ATK** damage to the target.',
              'Deals an additional **500% ATK** damage to the target *if the target is below 50% HP*.'
            ]
          },
          {
            name: 'The Batmobile',
            type: 'Melee',
            target: 'All Enemies in 3-Wide Line',
            range: '8 panels (chosen direction)',
            cost: '100% ULT',
            effects: [
              'Charges 8 panels in any chosen direction from self, sweeping through a 3-panel-wide line.',
              'Deals **300% ATK** damage to all enemies caught in the line.',
              '**40%** chance to inflict "Disorient" on each enemy hit for **1 turn**.'
            ]
          }
        ]
      }
    }
  ],
  summons: [],
  items: ['smoke-grenade'],
  synergies: [
    {
      name: "World's Finest",
      partner: 'superman',
      desc: "Batman trusts almost no one, and Superman is the rare soul who has earned it — the one partner whose goodness Bruce has never once had cause to doubt, even as he keeps hidden away the means to stop him should the impossible ever come to pass. Where the Man of Steel is daylight and hope, Batman is midnight and fear, and it is that very difference that makes them the finest the world has to offer: the alien who chose to be humanity's better angel and the man who made himself its unyielding shield, standing as equals across the vast gulf of power between them.",
      abilities: [
        {
          name: 'Contingency Plan',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'Self',
          energy: '30',
          cooldown: '3 turns',
          range: 'N/A',
          effects: [
            '**+10% ATK** against "Hero" or "Anti-Hero" enemies for **2 turns**.',
            'Removes all inflictions from self.',
            'Becomes immune to all negative status effects for **1 turn**.'
          ]
        }
      ]
    },
    {
      name: 'Blood of the Bat',
      partner: 'robin',
      desc: 'Damian came to Bruce a stranger and a weapon — a son he never knew he had, bred by the League of Assassins into an arrogant, lethal child who took life without a flicker of doubt. To Batman he became the mission made painfully personal: less a partner to fight beside than a son to be saved, a boy Bruce is determined to teach that there is another way to be strong — one life spared, one hard lesson at a time.',
      abilities: [
        {
          name: 'The Dynamic Duo',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Batman', cost: '50 EN' }, { who: 'Robin', cost: '50 EN' }],
          type: 'Melee',
          target: 'One Enemy',
          cooldown: '6 turns',
          range: '5',
          effects: [
            'Batman and Robin each deal **450% ATK** damage to the target.',
            'Positions Batman and Robin one panel away from the target (side-by-side) in the direction of their initial position.',
            'Batman and Robin gain **+8% EVA** for **1 turn**.'
          ]
        },
        {
          name: 'Unrestrained Rage and Grief',
          grant: 'New Passive',
          effects: [
            '**+15% ATK** *when Robin is defeated*.',
            '**+10% DEF and RES** *when Robin is defeated*.'
          ]
        }
      ]
    },
    {
      name: 'Light of the Bat',
      partner: 'batgirl',
      desc: "Cassandra Cain was raised to be a killer, denied even language so that violence would be her only tongue, until she turned her back on the man who made her and found her way to Batman's door. In her Bruce saw not a weapon but a daughter worth saving, and he gave her the cowl and the code; she has become one of the truest lights his long war ever produced — proof that even a life engineered for death can be turned toward protecting it.",
      abilities: [
        {
          name: 'Tracking Batarangs',
          grant: 'Upgraded Special',
          note: 'Overrides **Batarangs**',
          type: 'Ranged',
          target: 'One Enemy + AoE (3 Panels)',
          energy: '20',
          cooldown: '1 turn',
          range: '13',
          effects: [
            'Deals **180% MAG** damage to all enemies within 3 panels of the target (target included).',
            'Inflicts "Sting" and "Tracker" for **3 turns** to all enemies within 3 panels of the target (target included).'
          ]
        }
      ]
    },
    {
      name: 'Two Kinds of Strength',
      partner: 'wonder-woman',
      desc: "Diana is one of the vanishingly few people alive Batman cannot out-plan, out-fight, or unsettle — a warrior whose strength is matched only by a moral certainty he finds faintly unnerving, because it comes without any of the fear that drives his own. He keeps the whole world at arm's length, and still her compassion reaches him further than he will ever say aloud. Her readiness to take a life when she deems it just sits hard against everything his code forbids, and they have stood on opposing sides over exactly that. But when the fight is real and the odds are long, there are precious few he would sooner trust at his back than the Amazon.",
      abilities: [
        {
          name: 'Cape of Zeus',
          grant: 'Upgraded Special',
          note: 'Overrides **Cape Stun**',
          type: 'Melee',
          target: 'One Enemy',
          energy: '35',
          cooldown: '4 turns',
          range: '1',
          effects: [
            'Deals **100% ATK** and **250% MAG** damage to the target.',
            'Inflicts "Shock" to the target for **4 turns**.'
          ]
        },
        {
          name: 'Loyalty and Friendship',
          grant: 'New Passive',
          effects: [
            '**+5% ATK and MAG** *when a "Justice League" ally is below 20% HP*.',
            '"Justice League" allies gain a **30%** chance not to consume an item *upon using it*.'
          ]
        }
      ]
    },
    {
      name: 'A Plan for Everyone',
      partner: 'black-panther',
      desc: 'Bruce has a plan for stopping the Black Panther. It runs to several pages, and he isn’t satisfied with any of them. T’Challa is as disciplined as he is, as well equipped and at least as patient, and he reached the same conclusions about the world by way of the same kind of loss. Bruce knows he is being studied in return, and he finds it strangely comfortable. There is no need to pretend with someone who is doing the same thing. What stays with him is watching the man go home. There is a family waiting there, and a whole nation glad to see him come back through the gates. Bruce has always believed that grief left him only one road. T’Challa is proof that there was another. He has noticed it more than once, and he has never written it down.',
      abilities: [
        {
          name: 'Comparing Notes',
          grant: 'New Passive',
          effects: [
            '**+10% CRIT RATE** against enemies damaged by Black Panther within the past 2 turns.'
          ]
        }
      ]
    },
    {
      name: 'Will and Discipline',
      partner: 'green-lantern',
      desc: "Batman has little patience for Hal Jordan, and makes little effort to hide it. Where Bruce plans for every contingency and leaves nothing to chance, the Lantern charges in on nerve and improvisation, wielding the single most powerful weapon in the universe with what Batman considers reckless disregard for everything that could go wrong. He's said as much to Hal's face more than once, unconvinced a man that impulsive should carry that much power. And yet he has seen, time and again, that Jordan's willpower is the genuine article — that when the fear comes and lesser men break, Hal simply doesn't. He will never say he likes him. But there are few he'd trust more to hold a line through the worst of it, precisely because he knows nothing in the universe can make Hal Jordan back down.",
      abilities: [
        {
          name: 'Raw Willpower',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'Self',
          energy: '10',
          cooldown: '3 turns',
          range: 'N/A',
          effects: [
            'Restores **40 EN** and **3 STA**.'
          ]
        }
      ]
    },
    {
      name: 'Begrudging Respect',
      partner: 'iron-man',
      desc: 'Two self-made men of genius and fortune, Batman and Iron Man are far too alike to ever truly get along — each a brilliant, controlling loner certain his own way is the only way, one all grim shadow and the other all dazzling spectacle. They needle, they clash, they trust each other only so far; but beneath the friction runs a real, grudging recognition that each is staring at the one other man who built his every advantage from nothing but mind and will.',
      abilities: [
        {
          name: 'Flying Kick',
          grant: 'Upgraded Special',
          note: 'Overrides **Grapple Kick**',
          type: 'Melee',
          target: 'One Enemy',
          energy: '20',
          cooldown: '3 turns',
          range: '9',
          effects: [
            'Deals **180% ATK** damage to the target.',
            'Pushes the target in the direction of attack by 2 panels.',
            'Positions self onto where the target previously stood.',
            'Can damage airborne targets.',
            'Grounds airborne enemies.'
          ]
        }
      ]
    },
    {
      name: 'Nothing But Questions',
      partner: 'the-summoner',
      desc: "A man of unknown and escalating power turns up in the middle of a multiversal catastrophe claiming to remember nothing of himself; Batman has never once in his life taken something like that on faith. He studies the stranger, tests him, and keeps a contingency filed away against the day the answers prove to be the wrong ones. And yet he fights at the Summoner's shoulder all the same, because the detective in him has weighed every action the Summoner has taken and found him honest. What unsettles Bruce isn't anything the Summoner might be hiding from him — it's the thing he grows more certain by the day is hiding inside the Summoner, somewhere not even the man himself can see.",
      abilities: [
        {
          name: 'Light of Fear',
          grant: 'New Special',
          note: 'Added on top of 4-special limit.',
          type: 'Support',
          target: 'Self',
          energy: '20',
          cooldown: '5 turns',
          range: 'N/A',
          effects: [
            'Gains "Light" for **2 turns**.',
            'Restores **3% HP** for every enemy inflicted with "Terrify" on the battlefield.'
          ]
        }
      ]
    },
    {
      name: 'A Familiar Silhouette',
      partner: 'black-cat',
      desc: "Batman has seen this act before — the charm, the acrobatics, the cat burglar who treats a guarded vault as an invitation and a smile as an alibi — and he has precisely no patience left for any of it. What unsettles him isn't that Felicia Hardy is a puzzle; it's that she isn't. He knows every move before she makes it, and he knows just as well where the blind spot in his own judgment sits when it comes to women who move the way she does. So he keeps her at arm's length, refuses to be charmed, and watches her a good deal more closely than he watches most thieves. He would never admit that the reason he hasn't simply put her away is that he has walked this road before, and it did not end the way he expected.",
      abilities: [
        {
          name: 'Prowling in the Dark',
          grant: 'New Passive',
          effects: [
            '**+5% ATK** *while having "Stealth"*.',
            'Consumes half the STA *while having "Stealth"*.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Modern', img: 'images/champion-images/batman.jpg', default: true, rarity: 'common' },
    {
      name: 'The Animated Series',
      img: 'images/champion-images/costumes/batman(the_animated_series).jpg',
      effectName: 'Legacy of the Batman',
      effect: '**+10% MAX HP** and **+5% ATK**.',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Batman enters the roster.' }
      ]
    }
  ]
};
