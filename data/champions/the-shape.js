/* The Shape — Champion data. Drawn by js/champion-sheet.js into champions/the-shape.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['the-shape'] = {
  slug: 'the-shape',
  name: 'The Shape',
  realName: 'Michael Myers',
  role: 'Striker',
  universe: 'halloween',
  pronoun: 'his',
  release: { version: 'v1.6.0', date: '2027-10-28' },
  portrait: 'images/champion-images/the-shape.jpg',
  theme: 'champion-the-shape',
  bio: {
    tagline: 'Michael Myers was six years old when he murdered his sister on Halloween night, and the silent, motiveless evil that grew behind his eyes has stalked Haddonfield ever since as the relentless killer known as The Shape.',
    paragraphs: [
      'Nothing in Michael Myers’s childhood explains him. He was an ordinary boy on an ordinary street in Haddonfield, Illinois, until Halloween night of 1963. That night he climbed the stairs of his family home in a clown costume and took a kitchen knife to his older sister, Judith. Then he walked out onto the front lawn and stood in silence before his stunned parents. He never gave a reason. He never gave anything at all. He was committed to Smith’s Grove Sanitarium and spent the next fifteen years without speaking a single word, staring at a wall. Dr. Sam Loomis tried to find the child he was sure was hiding somewhere inside, until he understood that there was no child to find, only something patient, waiting. On the night before Halloween in 1978, it stopped waiting. Michael escaped, stole a pale, featureless mask, and came home. He doesn’t hunt for money, revenge, or pleasure, and he doesn’t hate. Calling what drives him madness would give it a logic it doesn’t have. The Shape simply chooses, watches, and kills, and the lack of any why is the most frightening thing about him. The people he marks are no more guilty than anyone else: a babysitter glimpsed through a window, a family living in the house that was once his. No plea and no locked door will turn him away from them.',
      'No one has ever explained what Michael Myers is, and nothing has ever been able to end him. Whatever lives behind the mask gives him strength far beyond the body that carries it, enough to lift a grown man off his feet with one hand and pin him to a wall. His resilience borders on the impossible. He has been shot, stabbed, burned, and thrown from heights, and he rises again, often before his victims can catch their breath. The moment anyone looks away from the body, it’s gone. He never runs, because he doesn’t have to. He moves with slow, unhurried certainty, appearing in doorways and fading into hedgerows and dark closets as if the shadows were on his side. He kills with the simplest of tools, most often a kitchen knife, the same as the night it began. Yet his truest weapon is the dread he leaves behind. The Shape doesn’t need to be fast or clever, because he won’t stop and he can’t be bargained with, and somewhere out past the edge of the streetlight, he is already watching.'
    ],
    quote: "I met him, 15 years ago; I was told there was nothing left; no reason, no conscience, no understanding in even the most rudimentary sense of life or death, of good or evil, right or wrong. I met this... six-year-old child with this blank, pale, emotionless face, and... the blackest eyes - the Devil's eyes. I spent eight years trying to reach him, and then another seven trying to keep him locked up, because I realized that what was living behind that boy's eyes was purely and simply... evil."
  },
  stats: { maxHp: 9000, atk: 350, mag: 100, heal: 0, def: 140, res: 20, acc: 96, crit: 175, critRate: 25, spd: 100, eva: 0, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 2, regen: 5 },
  links: [
    'Halloween Universe',
    'Villain',
    'Unknown Species',
    'Slashers',
    'Unexplainable Motivations',
    'Stalker in the Shadows',
    'Vessel for Destruction'
  ],
  tags: [
    'Self-Reposition',
    'Obstacle Bypass',
    'Standby',
    'Interrupt',
    'Infliction Resist',
    'Damage Reduction',
    'Death Prevention',
    'Revival',
    'DEF Down',
    'ACC Down',
    'Stun',
    'Vulnerability',
    'Damage Over Time',
    'Healing Reduction',
    'ATK Up',
    'CRIT Up',
    'Healing',
    'Multi-Hit',
    'ULT Generation',
    'Resource Refill',
    'Improved STA Gain'
  ],
  leader: {
    name: 'The Shape in the Shadows',
    effects: [
      '"Unexplainable Motivations" allies gain **+20% ATK and DEF** in battle.',
      '"Stalker in the Shadows" allies gain **+10% ATK and DEF** in battle (does not stack with the bonus above).'
    ]
  },
  colors: {
    accent: '#f4782a',
    leader: '#e8711f',
    basic: '#f9a66c',
    special1: '#d6d0bf',
    special2: '#2b3a55',
    special3: '#a11d1d',
    special4: '#808894',
    reserveSpecial: '#f4782a',
    corePassive: '#d6d0bf',
    passive: '#8c4a1e',
    reservePassive: '#d6d0bf',
    ultimatum: '#7a1414',
    reserveUltimatum: '#7a1414',
    synergy: '#f8c98a'
  },
  forms: [
    {
      id: 'base',
      name: 'The Shape',
      kind: 'base',
      kit: {
        basic: {
          name: 'Slash',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **250% ATK** damage to the target.',
            'Deals an additional **60% ATK** damage to the target *if the target has "Predator\'s Prey"*.',
            '**30%** chance to inflict "Bleed" for **2 turns** to the target.'
          ]
        },
        specials: [
          {
            name: 'Watching from a Distance',
            type: 'Support',
            target: 'One Enemy',
            energy: '20',
            cooldown: '4 turns',
            range: '12',
            effects: [
              'Can target enemies behind an obstacle *if self is at a corner of that obstacle*.',
              'Inflicts "Predator\'s Prey" and "Anxiety" to the target for **1 turn**.',
              'The duration of these inflictions is increased by **1 turn** for every 2 panels of distance between self and the target (up to 5 turns total).',
              'Self restores **20 EN** and **7% HP** *if self is within 1 panel of an Impassable Wall*.'
            ]
          },
          {
            name: 'Choking Grasp',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '4 turns',
            range: '1',
            effects: [
              '*If the target is 1x1 size*, inflicts "Constraint" on the target for **2 turns** and deals **300% ATK** damage to them *once per turn* *while it lasts* (on use, then at the start of the next turn). Each hit is a separate attack.',
              '*If the target is larger than 1x1 size, or "Constraint" fails to apply*, deals **500% ATK** damage to the target instead.',
              'Inflicts "Predator\'s Prey" for **2 turns** *if the target takes more than 12% HP (of their MAX HP) in total from this ability*.',
              'Self cannot act or evade until the target no longer has "Constraint".',
              '"Constraint" from this ability ends *if self is defeated*.'
            ]
          },
          {
            name: 'Emotionless Stabs',
            type: 'Melee',
            target: 'One Enemy',
            energy: '50',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **320% ATK** damage to the target 3 times.',
              '**40%** chance to inflict "Bleed" for **2 turns** to the target, rolls *once per damage instance*.'
            ]
          },
          {
            name: 'Refusal to Die',
            type: 'Support',
            target: 'Self',
            energy: '30',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Gains "Indestructible" for **1 turn**.',
              'Restores **30% HP** (of MAX HP).'
            ]
          },
          {
            name: 'Into the Shadows',
            type: 'Support',
            target: 'One Panel',
            energy: '20',
            cooldown: '2 turns',
            range: '4',
            effects: [
              'Relocates self to the targeted panel *if no enemy has line of sight to self or to the targeted panel*.',
              'Otherwise, restores **1 STA** and **30 EN**.'
            ]
          },
          {
            name: 'Staring Into Nothing',
            type: 'Support',
            target: 'Self',
            energy: '50',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Can only be used as the first action of the turn (before moving).',
              'Stands by for the remainder of the turn.',
              '*If an enemy within 2 panels performs any action (including Move, Item, Block and Wait)*, deals **500% ATK** damage to that enemy and cancels the action.',
              'Standby ends after this effect triggers twice.'
            ]
          }
        ],
        corePassive: {
          name: 'Evil Within',
          effects: [
            'Immune to "Deathbound".',
            'STA regen increased to **100% of MAX STA** per turn.',
            'Resurrects self with **25% HP** after 1 complete turn passes since death. *If defeated again*, resurrects self with **40% HP** after 7 complete turns pass since that death (each *once per battle*).',
            'Cannot act for **1 turn** *upon being resurrected*.',
            'Gains **4% ULT** *upon inflicting an enemy with a status effect* (*once per status per ability*).'
          ]
        },
        passives: [
          {
            name: 'The Night He Came Home',
            effects: [
              '**+1 MAX STA**.',
              'Restores **1 STA** *upon dealing damage* (*once per ability*).'
            ]
          },
          {
            name: 'Dying Light',
            effects: [
              'Takes **20% less damage** from attacks by enemies more than 3 panels away.',
              '**+3% ATK** *when targeting an enemy per 10% of their HP depleted* (of their MAX HP).'
            ]
          },
          {
            name: 'Save The Best for Last',
            effects: [
              'Deals **20% more damage** to enemies without "Predator\'s Prey" *while any enemy has "Predator\'s Prey" inflicted by self*.',
              '**+30% ATK** *when only one enemy Champion remains*.'
            ]
          },
          {
            name: 'Emotionless Eyes',
            effects: [
              'Immune to "Terrify", "Anxiety", "Anger", "Mounting Rage" and "Coercion".',
              'Inflictions received have their duration decreased by **1 turn** (minimum of 1 turn).'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Brutalize',
            type: 'Melee',
            target: 'One Enemy',
            range: '1',
            cost: '100% ULT',
            effects: [
              'Deals **800% ATK** damage to the target.',
              'Guaranteed critical hit.',
              'Inflicts "Deep Wound" to the target for **1 turn**.'
            ]
          },
          {
            name: 'Force of Nature',
            type: 'Support',
            target: 'Self',
            range: 'N/A',
            cost: '100% ULT',
            effects: [
              'Gains "Determination" and "Indestructible" for **3 turns**.'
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
      name: 'The Real Thing',
      partner: 'ghostface',
      desc: 'Billy Loomis learned everything he knows from horror movies, and of all the monsters he studied, none ever loomed larger than the silent figure in the white mask. He even shares a surname with the doctor who spent fifteen years staring into Michael’s eyes. Now the Cataclysm has put the real thing in front of him. Stu can barely contain himself; Billy plays it cool, but he studies every step the Shape takes like a student at the feet of the master, and he has never wanted anyone’s approval more. Michael has never once looked his way. Billy tells himself that’s just part of the act.',
      abilities: [
        {
          name: 'Slash to Impress',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'The Shape', cost: 'None' }, { who: 'Ghostface', cost: '50 EN' }],
          type: 'Melee',
          target: 'One Enemy',
          cooldown: '4 turns',
          range: '3',
          effects: [
            'Only usable *if The Shape is within 2 panels of Ghostface*.',
            'Ghostface deals **450% ATK** damage to the target.',
            'Ghostface inflicts "Deep Wound" to the target for **2 turns**.'
          ]
        }
      ]
    },
    {
      name: 'Two of a Kind',
      partner: 'jason',
      desc: 'Put Michael Myers and Jason Voorhees in the same clearing and the night goes quiet. Each is the closest thing the other has to a reflection: two masked figures who never speak, never run, and never stay dead, each the walking ghost story of the small town that made him. But Jason kills for a reason. He carries a drowned boy’s grief and a mother’s last command, and he turns them on anyone who strays too near Crystal Lake. Michael has never had a reason at all. Neither gives up ground or says a word. They simply watch each other, two patient things that have each found something they cannot outwait.',
      abilities: [
        {
          name: 'Immovable Grasp',
          grant: 'Upgraded Special',
          note: 'Overrides **Choking Grasp**',
          type: 'Melee',
          target: 'One Enemy',
          energy: '40',
          cooldown: '4 turns',
          range: '1',
          effects: [
            '*If the target is 1x1 size*, inflicts persistent "Constraint" on the target for **2 turns** and deals **300% ATK** damage to them *once per turn* *while it lasts* (on use, then at the start of the next turn). Each hit is a separate attack.',
            '*If the target is larger than 1x1 size, or "Constraint" fails to apply*, deals **580% ATK** damage to the target instead.',
            'Inflicts "Predator\'s Prey" for **2 turns** *if the target takes more than 12% HP (of their MAX HP) in total from this ability*.',
            'Self cannot act or evade until the target no longer has "Constraint".',
            '"Constraint" from this ability ends *if self is defeated*.'
          ]
        }
      ]
    },
    {
      name: 'Already Dead',
      partner: 'the-punisher',
      desc: 'Frank Castle has spent his war making the guilty answer for what they’ve done, and he has never found anything guiltier than Michael Myers. The Shape kills the innocent, the one line Frank would die before crossing, and he is the one target Frank’s war can’t finish. Frank has emptied magazine after magazine into him, and every time the Shape has stood back up and kept walking. There is no fear to break, no confession to beat out of him, no crew behind him to tear down. The guilty fear Frank because he will never stop coming. Michael is the first thing Frank has ever hunted that he can say the same about.',
      abilities: [
        {
          name: 'Inability to Die',
          grant: 'Upgraded Special',
          note: 'Overrides **Refusal to Die**',
          type: 'Support',
          target: 'Self',
          energy: '30',
          cooldown: '4 turns',
          range: 'N/A',
          effects: [
            'Gains persistent "Indestructible" for **1 turn**.',
            'Restores **35% HP** (of MAX HP).'
          ]
        }
      ]
    },
    {
      name: 'Nothing to Dream',
      partner: 'freddy',
      desc: 'Freddy Krueger lives on fear. He slips into his victims’ dreams, turns their worst nightmares into a playground, and grows stronger with every scream, and he never stops talking while he does it. Michael Myers is the one mind in the Cataclysm he can’t get into. Freddy has tried. He has prowled the edges of whatever passes for the Shape’s sleep and found nothing waiting there: no memory to twist, no terror to feed on, only the quiet behind the mask. It drives the Springwood Slasher up the wall. The man who built his name on being everyone’s worst nightmare has finally met someone who doesn’t have any.',
      abilities: [
        {
          name: 'Play With Your Food',
          grant: 'New Passive',
          effects: [
            'Inflicts "Terrify" for **1 turn** to any damaged targets (*once per ability*, does not count towards ULT gain).',
            '**+10% SPD** *if an enemy is within 2 panels of self at the start of turn*.'
          ]
        }
      ]
    },
    {
      name: 'No Punchline',
      partner: 'the-joker',
      desc: 'The Joker has always insisted that madness is just one bad day away, and that anyone pushed hard enough will laugh their way over the edge right along with him. Michael Myers is the joke he can’t make land. There was no bad day. There was an ordinary boy on an ordinary Halloween, and then there was the knife: no tragedy, no trauma, no setup at all, only the punchline, delivered without a smile. The Clown Prince of Crime is fascinated by him and offended in equal measure. He keeps performing for the Shape, hungry for an audience, and Michael keeps walking past him as though he weren’t there. For a man who needs the world to laugh, there is no worse insult.',
      abilities: [
        {
          name: 'Evil Without Motive',
          grant: 'New Passive',
          effects: [
            '**+5% ATK** to "Psychotic Tendencies" or "Unexplainable Motivations" allies.',
            'Can receive buffs granted to "Anchors of Ruin" allies (including Leader Abilities).'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/the-shape.jpg', default: true, rarity: 'common' },
    {
      name: 'Tattered',
      img: 'images/champion-images/costumes/the-shape(tattered).jpg',
      effectName: 'Bleeding Eyes',
      effect: '**+5% ATK**, **-2% SPD and ACC**.',
      rarity: 'uncommon'
    },
    {
      name: 'Modern',
      img: 'images/champion-images/costumes/the-shape(modern).jpg',
      effectName: 'Mask Built for Murder',
      effect: '**+5% CRIT RATE**.',
      rarity: 'epic'
    },
    {
      name: 'Season of the Witch',
      img: 'images/champion-images/costumes/the-shape(season-of-the-witch).jpg',
      effectName: 'Sins of Silver Shamrock',
      effect: '**+6% MAX HP** and **+2% ATK**.',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.6.0',
      date: '2027-10-28',
      changes: [
        { type: 'release', text: 'The Shape enters the roster.' }
      ]
    }
  ]
};
