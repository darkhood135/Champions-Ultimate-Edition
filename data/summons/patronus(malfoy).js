/* =====================================================================
   PATRONUS (MALFOY) — summon data
   tools/site/sync_summons.py writes summons/patronus(malfoy).html and this summon's line in
   data/summons.js from this file. Its summoner, place in the order, colours and release
   come from the Champion who lists it in `summons`. Fields: data/summons/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.SUMMON_DATA = window.SUMMON_DATA || {};
window.SUMMON_DATA['patronus(malfoy)'] = {
  slug: 'patronus(malfoy)',
  name: 'Patronus (Malfoy)',
  subtitle: 'Peacock Patronus',
  role: 'Booster',
  duration: 'Temporary',
  art: 'images/summon-images/malfoy-patronus.jpg',

  summary: 'Airborne and can\'t be damaged; -30% ATK and MAG to enemies within 5 panels',
  description: [
    'For most of her life, Dracaena had nothing pure enough to conjure one — a Patronus is born of a happy memory held without a shadow over it, and hers were all tangled up in fear, legacy, and the lies she’d been raised to mistake for truth. It was only when she finally let herself look toward the one thing she’d spent years refusing to admit she felt — a love fragile and sincere and wholly her own — that the light at last had somewhere to come from. At her word, a peacock of brilliant silver bursts into the air, its tail unfurling in a great radiant fan: the old sigil of House Malfoy, so long a mark of cold and brittle pride, reborn now as something luminous and alive. It sweeps across the battlefield scattering despair and darkness alike, every feather blazing with the warmth she was once taught to be ashamed of. For Dracaena, casting it is less a spell than a confession — proof, written in light, that she has finally learned where to look for the happiness that was always just out of her reach.'
  ],
  quote: 'I\'ve spent my life staring within the abyss of sins, feeding on lies as if it\'s my birthright. But once, I looked the other way. I gazed upon a love so fragile, so sincere. Though I never wanted to admit it... unknowingly, it stares back. Now I know where to look. Fly high... Expecto Patronum!',

  stats: { acc: 100, spd: 130, size: '1x1' },
  vitals: { maxEn: 100, maxSta: 3, regen: 0 },

  tags: ['Mobile', 'Airborne', 'Damage Reduction', 'ATK Down', 'MAG Down', 'ACC Down', 'HEAL Up', 'Cooldown Reduction'],

  kit: {
    basic: { name: 'Blinding Light', type: 'Support', target: 'All Enemies in Range', energy: 'None', cooldown: 'None', range: '5',
      effects: [
        'Inflicts "Blindness" for 2 turns to all enemies in range.',
        'All Dracaena cooldowns are reduced by 1 turn.'
      ] },
    specials: [
      { name: 'Desperate Communication', type: 'Support', target: 'One Ally', energy: '10', cooldown: '1 turn', range: '30',
        effects: [
          'The targeted ally gains "Light" for 3 turns.'
        ] }
    ],
    passives: [
      { name: 'Spread Your Wings',
        effects: [
          'Cannot receive any damage from any source whatsoever.',
          'Airborne indefinitely.',
          '-30% ATK and MAG to all enemies within 5 panels.',
          '"Vast Darkness" enemies or allies within 3 panels cannot deal damage.',
          'Dracaena is immune to damage from "Vast Darkness" enemies while self is present on the battlefield.'
        ] },
      { name: 'All Good Things Must End',
        effects: [
          'Cannot receive healing from any source, including its own abilities.',
          'Cannot receive buffs from allies (self excluded).',
          'Persists until Dracaena is defeated or after the duration expires.'
        ] }
    ]
  },

  changelog: []
};
