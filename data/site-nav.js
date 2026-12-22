/* =====================================================================
   SITE NAV — the site bar's sections, in order (2026-12-21)
   The one list: tools/site/sync_site_bar.py stamps it into the pages, and
   the Archive will read it when the two menus are unified (Project doc
   claude/link-pages-overhaul-plan.md, "Site bar and the Archive").
     id     what a page calls its section (the bar marks it as current)
     label  the words in the bar
     href   from the site root
   ===================================================================== */
window.SITE_NAV = [
  { id: 'champions',    label: 'Champions',     href: 'champions.html' },
  { id: 'links',        label: 'Links',         href: 'links.html' },
  { id: 'items',        label: 'Items',         href: 'items.html' },
  { id: 'summons',      label: 'Summons',       href: 'summons.html' },
  { id: 'enemies',      label: 'Enemies',       href: 'enemies.html' },
  { id: 'battlefields', label: 'Battlefields',  href: 'battlefields.html' },
  { id: 'artifacts',    label: 'Artifacts',     href: 'artifacts.html' },
  { id: 'catechism',    label: 'The Catechism', href: 'catechism.html' },
  { id: 'archive',      label: 'The Archive',   href: 'lore.html' }
];
