/* Thor — Champion data. Drawn by js/champion-sheet.js into champions/thor.html.
   Format: data/champions/_template.js and the Kit Spec (Claude project doc claude/champion-kit-spec.md). */
window.CHAMPIONS = window.CHAMPIONS || {};
window.CHAMPIONS['thor'] = {
  slug: 'thor',
  name: 'Thor',
  realName: 'Thor Odinson',
  role: 'Defender',
  universe: 'marvel',
  pronoun: 'his',
  release: { version: 'v1.0.0', date: '2027-04-28' },
  portrait: 'images/champion-images/thor.jpg',
  theme: 'champion-thor',
  bio: {
    tagline: 'The Asgardian God of Thunder and heir to the throne of Asgard, Thor Odinson wields the enchanted hammer Mjolnir in defense of the Nine Realms and the mortal world he has come to love.',
    paragraphs: [
      "Thor was born a god and had to learn how to be a hero. Prince of Asgard and son of the Allfather Odin, he was in his youth as arrogant as he was mighty — until his father, despairing of that pride, stripped him of his power and cast him into a mortal life to walk the earth as one of the fragile beings he'd been so quick to look down upon. That humbling remade him. The god who returned had learned compassion, patience, and the worth of a single mortal life, and he has spent the ages since as one of Midgard's most devoted protectors — a warrior who still thrills to the glory of a good battle, but who fights now for those who cannot fight for themselves. Honor is the marrow of him: he keeps his word, meets his foes head-on, and would sooner fall than betray the code of a true warrior. And woven through all of it is the one measure that defines him above every other — worthiness. His power is not simply his to command; he must earn it, every day, remaining the kind of man fit to wield it. A prince who could rule chose instead to serve, and a god who could demand worship asks only to stand between the innocent and the storm.",
      'The power he commands is the raw fury of the heavens. As the God of Thunder, Thor summons lightning, gale, and tempest at will, and his godly strength and near-invulnerable Asgardian frame place him among the physically mightiest beings in all the realms. In his grip rests Mjolnir, a hammer forged in the heart of a dying star and bound by an enchantment so that only the worthy may lift it at all — and in worthy hands it calls down devastating bolts, looses blasts of energy, carries him through the sky like a hurled comet, and tears open the paths between worlds. Yet for all the thunder at his command, the truest source of his strength has never been the hammer. It is the worthiness that lets him raise it — the humility, honor, and love for others that a proud god learned the hard way, and has never once let go.'
    ],
    quote: 'All the power of the storm, from all the world, flows through my veins, and can be summoned by mine hammer at any time, wherever it is. A lightning storm in Japan? Mine. A hurricane off the coast of Barbados? Mine again. A brace of tornadoes in Kansas? Aye... mine. All that might, all that destructive force, mine to command. Channeled and guided through the mystic might of this hammer, guided right at thee!'
  },
  stats: { maxHp: 14600, atk: 360, mag: 250, heal: 0, def: 170, res: 160, acc: 98, crit: 150, critRate: 25, spd: 105, eva: 6, size: '1x1' },
  vitals: { maxEn: 120, maxSta: 8, regen: 2 },
  links: [
    'Marvel',
    'Hero',
    'Asgardian',
    'Avengers',
    'Supreme Power',
    'Worthy',
    'Tactical Mind',
    'Weight of the Crown',
    'Control of Nature',
    'Fierce Combatant',
    'Gifted by the Gods'
  ],
  tags: [
    'Self-Reposition',
    'Enemy Reposition',
    'Airborne',
    'Taunt',
    'Damage Reduction',
    'Infliction Resist',
    'Damage Over Time',
    'Stun',
    'Forced Target',
    'DEF Down',
    'RES Down',
    'Area of Effect',
    'Chain',
    'ATK Up',
    'DEF Up',
    'MAG Up',
    'RES Up',
    'Affliction Boost',
    'ULT Generation'
  ],
  leader: {
    name: "Asgard's Hope",
    effects: [
      '"Worthy", "Control of Nature" or "Asgardian" allies gain **+15% MAG and RES** in battle.',
      '"Asgardian" allies gain **+10% MAX HP** in battle.'
    ]
  },
  colors: {
    accent: '#38bdf8',
    leader: '#a16207',
    basic: '#7dd3fc',
    special1: '#0369a1',
    special2: '#0ea5e9',
    special3: '#475569',
    special4: '#ca8a04',
    reserveSpecial: '#38bdf8',
    corePassive: '#cfe4f5',
    passive: '#cbd5e1',
    reservePassive: '#cbd5e1',
    ultimatum: '#0c4a6e',
    reserveUltimatum: '#a16207',
    synergy: '#7dd3fc'
  },
  forms: [
    {
      id: 'base',
      name: 'Thor',
      kind: 'base',
      kit: {
        basic: {
          name: 'Hammer Swing',
          type: 'Melee',
          target: 'One Enemy',
          energy: 'None',
          cooldown: 'None',
          range: '1',
          effects: [
            'Deals **170% ATK** damage to the target.',
            '**70%** chance to inflict "Shock" to the target for **1 turn**.'
          ]
        },
        specials: [
          {
            name: 'Flight of Mjolnir',
            type: 'Ranged',
            target: 'One Enemy',
            energy: '30',
            cooldown: '1 turn',
            range: '8',
            effects: [
              'Deals **240% ATK** damage to the target.',
              'Deals **240% MAG** damage to any enemies within 1 panel of the target (target included).',
              '**50%** chance to inflict "Shock" for **1 turn** to any enemy damaged by this attack.'
            ]
          },
          {
            name: 'Lightning Surge',
            type: 'Ranged',
            target: 'One Enemy + Chain (up to 5)',
            energy: '50',
            cooldown: '3 turns',
            range: '8',
            effects: [
              'Deals **320% MAG** damage to the target.',
              'Chains to another enemy *if that enemy is within 2 panels* (up to 5 times).',
              'Inflicts 2 stacks of "Shock" for **2 turns** to any enemy damaged by this attack.',
              'Inflicts "Paralyze" for **2 turns** to any enemy damaged by this attack *if they attacked a Booster or Healer ally within the past 2 turns*.',
              'Cannot hit the same enemy twice within the same attack.'
            ]
          },
          {
            name: 'Hammer Crash',
            type: 'Melee',
            target: 'One Panel',
            energy: '30',
            cooldown: '2 turns',
            range: '5',
            effects: [
              'Deals **300% ATK** damage to any enemy standing on the targeted panel.',
              'Pushes any enemy standing on the targeted panel 1 panel away in the direction of attack.',
              'Deals **300% MAG** damage to all enemies within 2 panels of the targeted panel.',
              'Inflicts "Retribution" to all enemies within 2 panels of the targeted panel.',
              'Nullifies own airborne status.',
              'Positions self onto the targeted panel.'
            ]
          },
          {
            name: 'Power of the Odinforce',
            type: 'Support',
            target: 'Self',
            energy: '40',
            cooldown: '6 turns',
            range: 'N/A',
            effects: [
              'Gains 2 stacks of "Might" and "Technique" for **2 turns**.',
              'Gains "Taunt" for **1 turn**.',
              'Infliction chances are increased by 30% for **2 turns**.'
            ]
          },
          {
            name: 'Take to the Skies',
            type: 'Support',
            target: 'Self',
            energy: '20',
            cooldown: '4 turns',
            range: 'N/A',
            effects: [
              'Becomes airborne for **2 turns**.',
              'Immune to airborne nullification for **1 turn** (unless nullified by self).'
            ]
          },
          {
            name: 'Fists of Thunder',
            type: 'Melee',
            target: 'One Enemy',
            energy: '40',
            cooldown: '2 turns',
            range: '1',
            effects: [
              'Deals **400% ATK** damage to the enemy.',
              "Deals an additional **200% ATK** damage to the enemy *if they're below 20% HP* (of their MAX HP).",
              '**20%** chance to inflict "Paralyze" for **2 turns** to the target.'
            ]
          }
        ],
        corePassive: {
          name: 'God of Thunder',
          effects: [
            'Reduces melee damage received by **7%**.',
            'Immune to "Shock" and "Paralyze".',
            'Gains **1% ULT** each time an attack is received.',
            'Gains **1% ULT** each time an infliction lands on an enemy (counts individual stacks, self only).'
          ]
        },
        passives: [
          {
            name: 'Hammer Spin',
            effects: [
              'Blocking negates 80% of ranged attack damage.',
              '**20%** chance to reflect ranged attacks *while blocking* (sending 50% of the incoming damage back at the attacker).'
            ]
          },
          {
            name: 'Protector of Midgard',
            effects: [
              '"Taunt" status effects applied to self last 1 extra turn.',
              'Flight of Mjolnir inflicts "Retribution" for **1 turn** to any enemy damaged by the ability.'
            ]
          },
          {
            name: 'God in the Skies Above',
            effects: [
              '*While airborne*, attacks have a **30%** chance to inflict "Retribution" for **2 turns**.',
              '*While airborne*, "Shock" infliction chances are increased by 10%.',
              '*While airborne*, Hammer Crash deals **10% more damage**.'
            ]
          },
          {
            name: 'The Rage of Battle',
            effects: [
              'Hammer Swing deals an additional **60% ATK** damage *when used on the same target 2 turns in a row*.',
              'Hammer Swing deals an additional **120% ATK** damage *when used on the same target 3 turns in a row* (stacks with the two turn bonus).',
              'Hammer Swing deals an additional **200% ATK** damage *when used on the same target 4 turns in a row* (stacks with the other bonuses).',
              'Bonuses are lost *if any other enemy is attacked during the streak*.'
            ]
          }
        ],
        ultimatums: [
          {
            name: 'Might of Mjolnir',
            type: 'Melee',
            target: 'One Enemy',
            range: '4',
            cost: '100% ULT',
            effects: [
              'Deals **800% ATK** damage to the target.',
              'Deals **400% MAG** damage to the target.',
              'Inflicts "Deep Bruise" and "Sharp Sting" for **2 turns** to the target.'
            ]
          },
          {
            name: 'Wrath of Thunder',
            type: 'Ranged',
            target: 'All Enemies in Range',
            cost: '100% ULT',
            effects: [
              'After 1 turn, creates a 5x5 "Raging Thunderstorm" domain around self (using position after 1 turn as the center of the area) with a duration of **2 turns**.',
              'Damages a random enemy in range for **800% MAG** *twice per turn* (at the end of the battle turn) *while the domain is active*.',
              'Inflicts 3 stacks of "Shock" for **3 turns** to any enemy damaged by this ability.'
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
      name: 'Love and Loathing',
      partner: 'loki',
      desc: "Thor has never stopped loving his brother, and has never stopped being wounded by him. Raised side by side as sons of Odin, they were inseparable once, and some part of the thunder god refuses to believe that boy is gone no matter how many times Loki proves otherwise. He meets each betrayal with a heavy heart rather than a hateful one — grieved, furious, and yet forever leaving the door open for the brother he still prays will one day walk back through it. Thor will fight Loki whenever he must and forgive him far more often than he should, because to give up on him entirely is the one thing a brother's heart simply will not allow.",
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
            'Loki gains **+8% MAG**.',
            '**+8% ATK and MAG** *whenever an ally Summon is on the field*.'
          ]
        }
      ]
    },
    {
      name: 'Thunder and Iron',
      partner: 'iron-man',
      desc: "Few friendships have weathered as much as Thor's with the Man of Iron. They stood together at the Avengers' founding and have fought side by side across the centuries since — the god of thunder and the mortal of science, forever needling one another over magic and machine, faith and pragmatism, yet bound by a respect that runs beneath every argument. It has not gone untested: Stark once profaned Thor's very image, building a soulless machine in his likeness that spilled a hero's blood, and the betrayal cut the thunder god to the core. That the bond survived even that is proof of how deep it runs — two shield-brothers who will quarrel until the end of days and stand together against anything that comes.",
      abilities: [
        {
          name: 'Armored Crash',
          grant: 'Upgraded Special',
          note: 'Overrides **Hammer Crash**',
          type: 'Melee',
          target: 'One Panel',
          energy: '30',
          cooldown: '2 turns',
          range: '5',
          effects: [
            'Deals **350% ATK** damage to any enemy standing on the targeted panel.',
            'Pushes any enemy standing on the targeted panel 1 panel away in the direction of attack.',
            'Deals **320% MAG** damage to all enemies within 2 panels of the targeted panel.',
            'Inflicts "Retribution" to all enemies within 2 panels of the targeted panel.',
            'Nullifies own airborne status.',
            'Becomes airborne for **1 turn** *if own airborne status was nullified*.',
            'Cannot be interrupted.',
            'Positions self onto the targeted panel.'
          ]
        },
        {
          name: 'Healing Scars',
          grant: 'New Passive',
          effects: [
            'Take to the Skies airborne duration is increased by **1 turn**.',
            'Restores **1% HP** (of MAX HP) *whenever receving an attack* (*once per received ability*).'
          ]
        }
      ]
    },
    {
      name: 'Honor of the Worthy',
      partner: 'captain-america',
      desc: 'To Thor, no honor he can bestow runs deeper than the one Steve Rogers has already earned — for the Captain is that rarest of mortals, a man of such pure and unbending conviction that he can lift Mjolnir itself, a feat gods and kings have failed. Thor deems him worthy in every sense of the word, and leads beside him not as a god among men but as one warrior of honor beside another. When the Captain speaks, the thunder god listens, and trusts that voice as readily as he would the counsel of any son of Asgard.',
      abilities: [
        {
          name: 'Bring the Hammer Down',
          grant: 'Dynamic Special',
          note: 'Combo — both Champions must opt in; each spends their own resources on activation.',
          costs: [{ who: 'Captain America', cost: '10 EN' }, { who: 'Thor', cost: '50 EN + 1 STA' }],
          type: 'Ranged',
          target: 'All Enemies AOE',
          cooldown: '6 turns',
          range: '4',
          effects: [
            'Positions Thor 1 panel away from Captain America.',
            'Thor inflicts "Stun" for **1 turn** to all enemies within 1 panel of Captain America.',
            'Thor has a **50%** chance to inflict "Stun" to all enemies within 4 panels of Captain America.',
            'All enemies within 4 panels of Captain America are launched by 2 panels (in the direction of attack).',
            'Infliction chances on this ability are not affected by any increases.'
          ]
        },
        {
          name: 'Respect Amongst The Few Chosen',
          grant: 'New Passive',
          effects: [
            "*If affected by Captain America's Support or ULTIMATUM abilities*, the effects last for 1 extra turn.",
            '**+5% ATK and MAG** to "Worthy" allies.'
          ]
        }
      ]
    },
    {
      name: 'Children of the Pantheons',
      partner: 'wonder-woman',
      desc: 'A god of Asgard rarely meets his equal, and Thor knew Diana for one the moment their paths first crossed. Son of Odin and champion of the gods of Olympus, they are divine warriors cut from the same ancient cloth — each raised among immortals, each sworn to shield the mortals below, each holding to a code of honor no battle could ever make them break. Between them lies the easy, unspoken understanding of two who carry the blood and burden of the old gods, and there are few in any realm Thor would sooner call comrade, or trust more surely at his side when the storm breaks.',
      abilities: [
        {
          name: 'Power of the Old Gods',
          grant: 'Upgraded Special',
          note: 'Overrides **Power of the Odinforce**',
          type: 'Support',
          target: 'Self',
          energy: '40',
          cooldown: '5 turns',
          range: 'N/A',
          effects: [
            'Gains 2 stacks of "Might" and "Technique" for **2 turns**.',
            'Gains "Taunt" for **1 turn**.',
            'Infliction chances are increased by 50% for **2 turns**.'
          ]
        }
      ]
    }
  ],
  plannedSynergies: [],
  costumes: [
    { name: 'Classic', img: 'images/champion-images/thor.jpg', default: true, rarity: 'common' },
    {
      name: 'Oracle',
      img: 'images/champion-images/costumes/thor(oracle).jpg',
      effectName: 'Mortal Memories',
      effect: '**+5% MAX HP**.',
      rarity: 'uncommon'
    },
    {
      name: 'King',
      img: 'images/champion-images/costumes/thor(king).jpg',
      effectName: 'Successor to Odin',
      effect: '**+5% DEF and RES**.',
      rarity: 'rare'
    },
    {
      name: 'Ultimate',
      img: 'images/champion-images/costumes/thor(ultimate).jpg',
      effectName: 'Unsure Godhood',
      effect: '**+8% ATK and MAG** for the rest of battle *upon going below 30% HP* (of MAX HP, *once only*).',
      rarity: 'epic'
    },
    {
      name: 'War of the Realms',
      img: 'images/champion-images/costumes/thor(war-of-the-realms).jpg',
      effectName: 'Warbound',
      effect: '**+20% ATK and MAG** *while inflicted with "Duel"*.',
      rarity: 'legendary'
    },
    {
      name: 'Power Cosmic',
      img: 'images/champion-images/costumes/thor(power-cosmic).jpg',
      effectName: 'Herald of Thunder',
      effect: '**+8% MAG**, can receive buffs granted to "Heralds of Galactus" allies (including Leader Abilities).',
      rarity: 'mythic'
    }
  ],
  changelog: [
    {
      version: 'v1.0.0',
      date: '2027-04-28',
      changes: [
        { type: 'release', text: 'Thor enters the roster.' }
      ]
    }
  ]
};
