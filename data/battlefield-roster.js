/* =====================================================================
   BATTLEFIELD ROSTER — every battlefield, finished or planned
   Edited by hand, like data/roster.js. Read by tools/site/battlefield_data.py (and through it by
   sync_items.py and sync_enemies.py) and checked by tools/roster/check_roster.js.
   Plan: Project doc claude/battlefields-pages-plan.md.

   One line per battlefield. The pages sort by release, then A to Z (a leading "The" ignored), so the
   order of the lines matters in one place only: an item or enemy on several battlefields of the same
   release lists them in the order of these lines.
     slug      the file names: data/battlefields/<slug>.js, battlefields/<slug>.html
     name      as shown
     universe  an id from lore/data/archive-index.js or lore/data/ambience.js:
               the badge, the filter and the backdrop ('multiversal' when it has no home)
     release   { version, date } (ISO date), or null for a battlefield that comes with its mode
               (sorted last). Its enemies, and the items only battlefields spawn, take theirs from it
     finished  true: it has a data file (data/battlefields/<slug>.js, from _template.js) and a sheet
   Name, universe and release are only here: a battlefield's file is refused if it repeats one.
   Check with: node tools/roster/check_roster.js --strict
   ===================================================================== */
window.BATTLEFIELD_ROSTER = [
  /* ---- launch ---- */
  { slug: 'brooklyn-rooftops', name: 'Brooklyn Rooftops', universe: 'marvel', release: { version: 'v1.0.0', date: '2027-04-28' }, finished: true },
  { slug: 'ace-chemicals', name: 'ACE Chemicals', universe: 'dc', release: { version: 'v1.0.0', date: '2027-04-28' }, finished: true },
  { slug: 'the-danger-room', name: 'The Danger Room', universe: 'marvel', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'kamis-lookout', name: 'Kami’s Lookout', universe: 'dragon-ball', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'metropolis', name: 'Metropolis', universe: 'dc', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'the-spark', name: 'The Spark', universe: 'multiversal', release: { version: 'v1.0.0', date: '2027-04-28' } },
  { slug: 'world-martial-arts-tournament', name: 'World Martial Arts Tournament', universe: 'dragon-ball', release: { version: 'v1.0.0', date: '2027-04-28' } },
  /* ---- Season 30 ---- */
  { slug: 'the-backrooms', name: 'The Backrooms', universe: 'backrooms', release: { version: 'v1.29.0', date: '2029-09-28' }, finished: true },
  { slug: 'pandemonium', name: 'Pandemonium', universe: 'drunken-goddess-reflux', release: { version: 'v1.29.0', date: '2029-09-28' } },
  /* ---- with its mode: no release yet, sorted after every dated battlefield ---- */
  { slug: 'the-dark-dimension', name: 'The Dark Dimension', universe: 'multiversal', release: null }
];
