/* =====================================================================
   META — tier, Best Partners and Best Teams, per game version.
   Read by js/champion-sheet.js (the tier box in the identity card, and
   the Best Partners / Best Teams panels in the left column). Anything
   missing shows the placeholder ("Once the meta settles").

   current   the version the sheets show
   versions  one entry per version, keyed like the release badges:
     tiers     { <slug>: 'Z' | 'S' | 'A' | 'B' | 'C' | 'D' | 'F' }
               ranked against the Champion's role for that version:
               Z Dominant · S Very Strong · A Strong · B Solid ·
               C Niche · D Underwhelming · F Bad
     partners  { <slug>: [ { partner: '<slug>', note: 'why (optional)' }, … ] }
     teams     { <slug>: [ { name: 'Team name (optional)', mode: 'Story (optional)',
                             members: ['<slug>', …], note: 'optional' }, … ] }
   Slugs are data/roster.js slugs (the sheet file names). Notes accept
   **bold** and *italic*.

   Example (v1.0.0):
     tiers:    { 'goku': 'S' },
     partners: { 'goku': [ { partner: 'krillin', note: 'Senzu Bean keeps Kaioken going' } ] },
     teams:    { 'goku': [ { name: 'Z Fighters', members: ['goku', 'vegeta', 'krillin', 'the-summoner'] } ] }
   ===================================================================== */
window.META = {
  current: 'v1.0.0',
  versions: {
    'v1.0.0': { tiers: {}, partners: {}, teams: {} }
  }
};
