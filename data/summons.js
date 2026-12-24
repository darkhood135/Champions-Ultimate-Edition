/* =====================================================================
   SUMMONS — icon, page and one-line description for every summon
   Written by tools/site/sync_summons.py from data/summons/<slug>.js and the
   Champions' `summons` lists, in roster order. Never edited by hand:
   change the summon's data file and run the script.
   'source' is the summoner; 'desc' is role · SIZE · the file's summary.
   Read by js/champion-sheet.js (the Summons panel, links and tooltips from
   quoted names), tools/site/sync_home.py (the count) and check_roster.js.
   ===================================================================== */
window.SUMMONS = {
  'champion-mimic': { name: 'Champion Mimic', img: 'images/summon-images/champion-mimic.jpg', href: 'summons/champion-mimic.html', source: 'The Summoner', desc: 'Adaptive · 1x1 · Becomes a copy of an ally or enemy The Summoner chooses, with 3,000 MAX HP' },
  'loki-clone': { name: 'Loki Clone', img: 'images/summon-images/loki-clones.jpg', href: 'summons/loki-clone.html', source: 'Loki', desc: 'Blaster · 1x1 · Disguised as Loki; explodes when defeated' },
  'dark-rider': { name: 'Dark Rider', img: 'images/summon-images/dark-rider.jpg', href: 'summons/dark-rider.html', source: 'Shadow', desc: 'Booster · 1x1 · Mount that soaks damage aimed at Shadow; explodes if destroyed; lasts 2 turns' },
  'speedster-afterimage': { name: 'Speedster Afterimage', img: 'images/summon-images/speedster-afterimage.jpg', href: 'summons/speedster-afterimage.html', source: 'The Flash', desc: 'Breaker · 1x1 · Disguised as The Flash; inflicts "Disorient" when it falls; lasts 2 turns' },
  'boom-tube': { name: 'Boom Tube', img: 'images/summon-images/boom-tube.jpg', href: 'summons/boom-tube.html', source: 'Cyborg', desc: 'Booster · 2x2 · Paired wormhole that teleports units to the other Tube; lasts 2 turns' },
  'hover-pod': { name: 'Hover Pod', img: 'images/summon-images/hover-pod.jpg', href: 'summons/hover-pod.html', source: 'Frieza', desc: 'Booster · 1x1 · Airborne mount that takes 70% of the damage aimed at Frieza; lasts 3 turns' },
  'frieza-force-soldier': { name: 'Frieza Force Soldier', img: 'images/summon-images/frieza-force-soldier.jpg', href: 'summons/frieza-force-soldier.html', source: 'Frieza', desc: 'Blaster · 1x1 · Gains "Taunt" when summoned; Frieza gains "Focus" when it dies' },
  'patronus(potter)': { name: 'Patronus (Potter)', img: 'images/summon-images/potter-patronus.jpg', href: 'summons/patronus(potter).html', source: 'Harry Potter', desc: 'Booster · 1x1 · Can\'t be damaged; -30% ATK and MAG to enemies within 5 panels' },
  'patronus(malfoy)': { name: 'Patronus (Malfoy)', img: 'images/summon-images/malfoy-patronus.jpg', href: 'summons/patronus(malfoy).html', source: 'Dracaena Malfoy', desc: 'Booster · 1x1 · Airborne and can\'t be damaged; -30% ATK and MAG to enemies within 5 panels' },
  'nagini': { name: 'Nagini', img: 'images/summon-images/nagini.jpg', href: 'summons/nagini.html', source: 'Lord Voldemort', desc: 'Striker · 1x1 · Carries "Horcrux" for Voldemort for 10 turns; lures enemies in' },
  'bar-counter': { name: 'Bar Counter', img: 'images/summon-images/bar-counter.jpg', href: 'summons/bar-counter.html', source: 'Femme Soule', desc: 'Booster · 3x1 · Half obstacle that allies drink from; Femme Soule can\'t Move while it stands' }
};
