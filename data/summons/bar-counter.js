/* =====================================================================
   BAR COUNTER — summon data
   tools/site/sync_summons.py writes summons/bar-counter.html and this summon's line in
   data/summons.js from this file. Its summoner, place in the order, colours and release
   come from the Champion who lists it in `summons`. Fields: data/summons/_template.js.
   Filled 2026-12-23 from the hand-written sheet, word for word.
   ===================================================================== */
window.SUMMON_DATA = window.SUMMON_DATA || {};
window.SUMMON_DATA['bar-counter'] = {
  slug: 'bar-counter',
  name: 'Bar Counter',
  subtitle: 'The Counter of Pandemonium',
  role: 'Booster',
  duration: 'Persistent',
  art: 'images/summon-images/bar-counter.jpg',

  summary: 'Half obstacle that allies drink from; Femme Soule can\'t Move while it stands',
  description: [
    'Every soul who has ever stumbled into Pandemonium ended up in the same place: a stool at the long black counter, a shot glass in front of them, and Femme Soule smiling from the other side. When she fights, she simply brings the bar with her. With a snap of her fingers the counter rises out of nowhere onto the battlefield, polished dark wood under the pink glow of a hundred bottles, and from behind it the Demon of Drink goes back to doing what she does best: pouring. Glasses slide down its length to whoever she pleases, every one of them Hell\'s liquor and every one of them a gamble, a blessing for an ally or a trap for an enemy who can never quite tell which glass was meant for them. It doesn\'t move, because Pandemonium has never gone looking for anyone; sooner or later, everyone comes to the bar. Break it, and the bottles shatter in a flood of liquor and a rain of glass. Leave it standing, and the round never ends. For all its menace, the counter keeps one house rule that even a demon honors: no glass ever slides toward a child.'
  ],
  quote: 'Hell is waiting for you.',

  stats: { maxHp: 3000, def: 0, res: 500, size: '3x1' },
  vitals: {},

  tags: ['Stationary', 'ACC Down', 'Healing', 'STA Support'],

  kit: {
    passives: [
      { name: 'Need for a Bartender',
        effects: [
          'Femme Soule cannot use the Move action while this summon is on the battlefield.',
          'Acts as a half obstacle.',
          'Cuts the accuracy of any ranged ability shot over it in half (does not apply to allies or to abilities that are guaranteed to land). If the attack misses the target, it\'ll hit the obstacle.'
        ] },
      { name: 'Take Your Pain',
        effects: [
          'Allies (Femme Soule excluded) can Use this summon when standing adjacent to it (once per ally per 3 turns).',
          'When an ally (who isn\'t "Youth") Uses this summon, they\'re inflicted with 5 stacks of "Intoxication" for 3 turns but they also restore 30 EN and gain "Regeneration" for 3 turns.',
          'When an ally (who is "Youth") Uses this summon, they restore 4% HP, 10 EN and 2 STA.'
        ] },
      { name: 'Coming and Going from Hell\'s Gates',
        effects: [
          'Cannot receive healing from any source.',
          'Femme Soule can Use this summon at no cost to remove it from battle (doesn\'t end her turn). Removing it reduces Portable Pandemonium\'s cooldown by 1 turn.',
          'Destroyed if Femme Soule is defeated.',
          'Persists until defeated, removed or replaced.',
          'Cannot act or move.'
        ] }
    ]
  },

  changelog: []
};
