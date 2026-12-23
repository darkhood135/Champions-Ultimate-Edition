/* =====================================================================
   SITE NAV — the site bar's sections, in order (2026-12-21)
   The one list: tools/site/sync_site_bar.py stamps it into the pages, and
   the Archive will read it when the two menus are unified (Project doc
   claude/link-pages-overhaul-plan.md, "Site bar and the Archive").
     id     what a page calls its section (the bar marks it as current)
     label  the words in the bar
     href   from the site root
     group  'game' or 'story': the home page's menu lists the sections in
            these two groups (tools/site/sync_home.py). The bar ignores it.
   ===================================================================== */
window.SITE_NAV = [
  { id: 'champions',    label: 'Champions',     href: 'champions.html',    group: 'game' },
  { id: 'links',        label: 'Links',         href: 'links.html',        group: 'game' },
  { id: 'items',        label: 'Items',         href: 'items.html',        group: 'game' },
  { id: 'summons',      label: 'Summons',       href: 'summons.html',      group: 'game' },
  { id: 'enemies',      label: 'Enemies',       href: 'enemies.html',      group: 'game' },
  { id: 'battlefields', label: 'Battlefields',  href: 'battlefields.html', group: 'game' },
  { id: 'artifacts',    label: 'Artifacts',     href: 'artifacts.html',    group: 'game' },
  { id: 'catechism',    label: 'The Catechism', href: 'catechism.html',    group: 'game' },
  { id: 'archive',      label: 'The Archive',   href: 'lore.html',         group: 'story' }
];
