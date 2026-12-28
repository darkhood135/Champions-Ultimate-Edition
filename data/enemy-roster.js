/* =====================================================================
   ENEMY ROSTER — every enemy, finished or planned
   Edited by hand, like data/roster.js. Read by tools/site/sync_enemies.py
   (enemies.html and the enemy sheets), counted by tools/site/sync_home.py and checked by
   tools/roster/check_roster.js. Plan: Project doc claude/enemies-pages-plan.md.

   One line per enemy. The order of the lines does not matter: the pages
   sort by release, then A to Z (a leading "The" ignored).
     slug      the file names: data/enemies/<slug>.js, enemies/<slug>.html.
               A form goes in brackets, as on Champions: 'the-hulk(rewritten)'
     name      as shown
     role      one of the nine Champion roles
     universe  an id from lore/data/archive-index.js or lore/data/ambience.js:
               the badge, the filter, the backdrop and the music ('multiversal' when it has no home)
     release   that of what brings it: { version, date } (ISO date). Set here by
               hand for an enemy a story brings. LEFT OUT for an enemy a battlefield
               holds (data/battlefields/<slug>.js, `enemies`): its release is that
               battlefield's, in data/battlefield-roster.js (a line that carries one anyway is refused)
     rank      optional: 'Boss' or 'Mini-Boss'. What a planned enemy's card reads.
               A finished enemy must carry the tag of the same name (data/enemy-tags.js), and no rank means neither tag
     champion  optional, for a boss version of a Champion: that Champion's slug in
               data/roster.js. Not read yet (the Champion row is built with the first enemy that needs it)
     finished  true: it has a data file (data/enemies/<slug>.js, from _template.js) and a sheet
   Check with: node tools/roster/check_roster.js --strict
   ===================================================================== */
window.ENEMY_ROSTER = [
  /* ---- launch ---- */
  { slug: 'scrawl', name: 'Scrawl', role: 'Striker', universe: 'multiversal', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'unstable-scrawl', name: 'Unstable Scrawl', role: 'Berserker', universe: 'multiversal', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'blot-tendril', name: 'Blot Tendril', role: 'Booster', universe: 'multiversal', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'striking-draft', name: 'Striking Draft', role: 'Striker', universe: 'multiversal', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'blasting-draft', name: 'Blasting Draft', role: 'Blaster', universe: 'multiversal', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'healing-draft', name: 'Healing Draft', role: 'Healer', universe: 'multiversal', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'the-hulk(rewritten)', name: 'The Hulk (Rewritten)', role: 'Breaker', universe: 'marvel', release: { version: 'v1.0.0', date: '2027-04-28' }, rank: 'Boss', champion: 'the-hulk' },
  { slug: 'demon', name: 'Demon', role: 'Striker', universe: 'multiversal', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'elite-demon', name: 'Elite Demon', role: 'Defender', universe: 'multiversal', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'imp', name: 'Imp', role: 'Blaster', universe: 'multiversal', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'blot-well', name: 'Blot Well', role: 'Summoner', universe: 'multiversal', release: { version: 'v1.0.0', date: '2027-04-28' } },
  /* ---- Season 30, with Drunken Goddess Reflux ---- */
  { slug: 'femme-soule(demonic-fury)', name: 'Femme Soule (Demonic Fury)', role: 'Berserker', universe: 'drunken-goddess-reflux', release: { version: 'v1.29.0', date: '2029-09-28' }, rank: 'Boss', champion: 'femme-soule' },
  { slug: 'blackheart', name: 'Blackheart', role: 'Plunderer', universe: 'marvel', release: { version: 'v1.29.0', date: '2029-09-28' }, rank: 'Boss' },
  { slug: 'soul-of-sin', name: 'Soul of Sin', role: 'Breaker', universe: 'drunken-goddess-reflux', release: { version: 'v1.29.0', date: '2029-09-28' } },
  { slug: 'armored-soul', name: 'Armored Soul', role: 'Striker', universe: 'drunken-goddess-reflux', release: { version: 'v1.29.0', date: '2029-09-28' } },
  /* ---- Season 30, with The Backrooms (battlefield) ---- */
  { slug: 'the-pirate', name: 'The Pirate', role: 'Striker', universe: 'backrooms', rank: 'Mini-Boss', finished: true }
];
