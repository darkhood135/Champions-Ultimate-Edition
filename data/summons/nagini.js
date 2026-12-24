/* =====================================================================
   NAGINI — summon data
   tools/site/sync_summons.py writes summons/nagini.html and this summon's line in
   data/summons.js from this file. Its summoner, place in the order, colours and release
   come from the Champion who lists it in `summons`. Fields: data/summons/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.SUMMON_DATA = window.SUMMON_DATA || {};
window.SUMMON_DATA['nagini'] = {
  slug: 'nagini',
  name: 'Nagini',
  subtitle: 'Cursed Witch',
  role: 'Striker',
  duration: 'Persistent',
  art: 'images/summon-images/nagini.jpg',

  summary: 'Carries "Horcrux" for Voldemort for 10 turns; lures enemies in',
  description: [
    'Long before she was the Dark Lord’s serpent, Nagini was a woman — a Maledictus, born with a blood curse that would one day take her shape for good. For years she could still shed her scales at will, but each change left less of her to come back to, until the last of her humanity slipped away and only the great snake remained: twelve feet of coiled muscle and venom, hidden in the forests of Albania. There a broken, bodiless Voldemort found her, and in her he found the one companion he would ever keep. Her venom fed the potion that kept his wretched half-life going until his rebirth, and later he sealed the final fragment of his soul inside her, making her a living Horcrux and the last anchor of his immortality. Bound to him in mind as well as magic, she answers only his hissed commands. She hid inside the hollowed shell of Bathilda Bagshot to lead Harry Potter into a trap at Godric’s Hollow, and she strikes from the dark with fangs whose cursed venom leaves wounds that refuse to close. She stays coiled at her master’s side, beyond the reach of any hand but his, the only creature the Dark Lord ever cared to protect. When Neville Longbottom finally drew the Sword of Gryffindor and cut her down, more than a serpent fell. The black radiance that had made Voldemort untouchable fell with her, and a cursed witch, after so long, was finally set free.'
  ],
  quote: 'This way.',

  stats: { maxHp: 3500, atk: 300, mag: 200, heal: 0, def: 40, res: 40, acc: 85, crit: 150, critRate: 25, spd: 117, eva: 0, size: '1x1' },
  vitals: { maxEn: 80, maxSta: 10, regen: 0 },

  tags: ['Mobile', 'Enemy Reposition', 'DEF Down', 'RES Down', 'Damage Over Time', 'EVA Up'],

  kit: {
    basic: { name: 'Bite', type: 'Melee', target: 'One Enemy', energy: 'None', cooldown: 'None', range: '1',
      effects: [
        'Deals 220% ATK damage to the target.',
        '30% chance to inflict "Poison" for 2 turns to the target.'
      ] },
    specials: [
      { name: 'Parseltongue Lure', type: 'Support', target: 'One Panel', energy: '30', cooldown: '1 turn', range: '4',
        effects: [
          'Repositions the nearest enemy to the panel (within 3 panels of it) to the targeted panel.',
          '-20% DEF and RES to the repositioned enemy for 1 turn.'
        ] }
    ],
    passives: [
      { name: 'Cursed Forever',
        effects: [
          '+40% EVA for 1 turn upon being summoned.',
          'Inflicted with "Horcrux" (by Voldemort) for 10 turns upon being summoned.'
        ] },
      { name: 'Loyal Serpent',
        effects: [
          'Cannot receive healing from any source, including its own abilities.',
          'Cannot receive buffs from allies (self excluded).',
          'Persists until defeated (no duration limit).'
        ] }
    ]
  },

  changelog: []
};
