/* =====================================================================
   THE ARCHIVE — ambience data (backdrops + music)
   Read by lore/archive-ambience.js. Paths are relative to the site root.

   universes – one entry per universe that has ambience. A universe with
               no entry (or no backdrop) shows the plain grey page.
     id        matches ARCHIVE_INDEX.universes ids, or a library-only id
               (give it a title + color here, e.g. 'halloween'). The music library
               lists a universe only once it has tracks; 'multiversal' is the
               Archive's own: Worlds Entwined, The Summoner, and pages
               with no universe (home, portals, categories, Memories
               library, Power rankings)
     title     display name (defaults to the ARCHIVE_INDEX title)
     color     accent for the library (defaults to the ARCHIVE_INDEX color)
     emblem    universe logo, transparent PNG (optional; shown as is, no
               circle). Without one the library shows a lettered circle.
               Logos live in images/lore/logos/<universe>.png
     backdrop  1920×1080 WebP; its credit lives in data/image-credits.js
     focus     CSS background-position: keeps the key subject in view
               when the screen crops the image (phones show the middle)
     track     main theme id (what its pages play with Follow page on when
               they have no track of their own)

   Which universe a page uses (from lore/data/archive-index.js):
     character pages   → their home universe (Multiversal if none)
     half: 'entwined'  → Multiversal
     universe: …       → that universe
     anything else     → Multiversal
   Per-page overrides go on the page's index entry (use rarely):
     backdrop: 'wizarding-world'                 another universe's backdrop
     backdrop: 'images/backdrops/x.webp'         a specific image
     backdrop: 'none'                            plain grey
     backdropFocus: '50% 40%'                    focus for that image
     track: 'some-track-id'                      a page's own track

   champions – a Champion's own backdrop, keyed by the sheet slug (the file
            name of champions/<slug>.html). It replaces the universe backdrop
            on that Champion's sheet and on their Archive page
            (lore/wiki/<slug>.html). Same rules as universe backdrops:
            1920×1080 WebP in images/backdrops/champions/<slug>.webp,
            credit in data/image-credits.js.
     backdrop  image path
     focus     CSS background-position for that image

   tracks – the music library. Every track is credited in full, as far as
            its source allows:
     id        unique; also the file name for universe themes
     title     YOUR custom title
     original  the real track name (shown as  Original: "…"). For Dokkan
               Battle themes: the name the source gives it, i.e. the unit
               plus the part, e.g. 'AGL Super Saiyan 3 Goku (Angel) Intro OST'
     by        composer or artist (optional: leave out when none is credited,
               as with Dokkan Battle themes)
     work      the original work it comes from
     year      the work's year (optional)
     file      audio file. Universe, battlefield and arc tracks go in
               audio/universe-themes/<id>.mp3; Champion tracks reuse
               audio/champion-themes/<slug>.mp3
     type      'main' | 'champion' | 'battlefield' | 'arc'
               (library rows: Main Theme / Champions / Battlefields / Arcs)
     universe  universe id ('multiversal' for the Multiversal theme)
     icon      image for the library grid (optional). Champions default to
               their index portrait, arcs to their index icon, main themes
               and battlefields to the universe backdrop
     champion  (type 'champion') the character's index id: it is that page's
               track (Follow page) and gets a "Play Champion theme" button.
               A character with several themes (forms) has one track each;
               the page picks by the form's index theme.audio = file, and
               the first track listed is the default form's
     arc       (type 'arc') the arc's index id
     location  (type 'battlefield') the location page's index id: it is
               that page's track (Follow page) and is marked "Here"
     previewAt (optional) seconds into the file where the champions.html preview
               starts, for themes with a long quiet intro (default 0:00).
               Only previews use it; playing the track starts at 0:00
     pages     index ids of other pages this track belongs to ("Here")

   What a page plays with Follow page on (lore/archive-music.js):
     1. its index entry's track: override
     2. its own track: the Champion theme (character pages, for the form
        the page opens on) or the battlefield with location: <page id>
     3. its universe's main theme (universes[].track)
   A track that is already playing just carries on.

   Loop modes (player button, cycles): Repeat track → Play universe (the
   universe's tracks in library order) → Shuffle all (every track here,
   nothing repeats until all have played).

   The Theme box on character pages (lore/archive.js) finds its track by
   file (data-theme-audio, or the form's theme.audio) and shows this
   file's title / original / source, so custom titles live here and on
   the Champion sheet (.theme-track) only.
   ===================================================================== */
window.ARCHIVE_AMBIENCE = {

  universes: [
    { id: 'multiversal',     title: 'Multiversal', color: '#a78bfa',
      backdrop: 'images/backdrops/multiversal.webp',     focus: '62% 45%', track: 'multiversal' },
    { id: 'marvel', emblem: 'images/lore/logos/marvel.png',
      backdrop: 'images/backdrops/marvel.webp',          focus: '40% 40%', track: 'marvel' },
    { id: 'dc', emblem: 'images/lore/logos/dc.png',
      backdrop: 'images/backdrops/dc.webp',              focus: '50% 35%', track: 'dc' },
    { id: 'dragon-ball', emblem: 'images/lore/logos/dragon-ball.png',
      backdrop: 'images/backdrops/dragon-ball.webp',     focus: '50% 55%', track: 'dragon-ball' },
    { id: 'wizarding-world',               emblem: 'images/lore/logos/wizarding-world.png',
      backdrop: 'images/backdrops/wizarding-world.webp', focus: '50% 45%', track: 'the-wizarding-world' },
    { id: 'sonic-the-hedgehog', emblem: 'images/lore/logos/sonic-the-hedgehog.png',
      backdrop: 'images/backdrops/sonic-the-hedgehog.webp', focus: '50% 55%', track: 'sonic-the-hedgehog' },
    { id: 'mouthwashing', emblem: 'images/lore/logos/mouthwashing.png',
      backdrop: 'images/backdrops/mouthwashing.webp',    focus: '62% 50%', track: 'mouthwashing' },
    { id: 'drunken-goddess-reflux', emblem: 'images/lore/logos/drunken-goddess-reflux.png',
      backdrop: 'images/backdrops/drunken-goddess-reflux.webp', focus: '72% 38%', track: 'drunken-goddess-reflux' },
    /* library-only (not in ARCHIVE_INDEX yet) */
    { id: 'halloween',       title: 'Halloween',   color: '#e0661f', emblem: 'images/lore/logos/halloween.png',
      backdrop: 'images/backdrops/halloween.webp',       focus: '68% 40%', track: 'halloween' },
    { id: 'backrooms',       title: 'The Backrooms', color: '#facc15',
      backdrop: 'images/backdrops/backrooms.webp', focus: '50% 50%', track: 'backrooms' },
    /* roster-only for now: title + colour for the champions.html universe pills (no tracks yet) */
    { id: 'overwatch',                    title: 'Overwatch',                     color: '#ffb347' },
    { id: 'ace-attorney',                 title: 'Ace Attorney',                  color: '#7d95ff' },
    { id: 'god-of-war',                   title: 'God of War',                    color: '#8fd3ff' },
    { id: 'metroid',                      title: 'Metroid',                       color: '#5ee6a8' },
    { id: 'invincible',                   title: 'Invincible',                    color: '#ffd51f' },
    { id: 'doom',                         title: 'Doom',                          color: '#ff4422' },
    { id: 'friday-the-13th',              title: 'Friday the 13th',               color: '#d9d2bf' },
    { id: 'a-nightmare-on-elm-street',    title: 'A Nightmare on Elm Street',     color: '#e05a4a' },
    { id: 'scream',                       title: 'Scream',                        color: '#b0b6c6' },
    { id: 'the-texas-chain-saw-massacre', title: 'The Texas Chain Saw Massacre',  color: '#b8742e' }
  ],

  /* a Champion's own backdrop, keyed by sheet slug (shown on the sheet and on their Archive page).
     focus: background-position (keep the character in view on phones and at 1100px)
     dim:   optional extra darkness, 0–1, for bright or busy art (sheet and Archive page alike)
     forms: optional per-transformation backdrops, keyed by the form's id in data/champions/<slug>.js
            (e.g. goku → forms.kaioken); a form without one keeps the Champion's backdrop */
  champions: {
    'spider-man':      { backdrop: 'images/backdrops/champions/spider-man.webp',      focus: '62% 20%' },
    'miles-morales':   { backdrop: 'images/backdrops/champions/miles-morales.webp',   focus: '45% 25%' },
    'batman':          { backdrop: 'images/backdrops/champions/batman.webp',          focus: '50% 25%' },
    'superman':        { backdrop: 'images/backdrops/champions/superman.webp',        focus: '45% 30%' },
    'wonder-woman':    { backdrop: 'images/backdrops/champions/wonder-woman.webp',    focus: '50% 30%' },
    'captain-america': { backdrop: 'images/backdrops/champions/captain-america.webp', focus: '66% 20%' },
    'goku':            { backdrop: 'images/backdrops/champions/goku.webp',            focus: '80% 60%',
                         forms: { kaioken: { backdrop: 'images/backdrops/champions/goku(kaioken).webp', focus: '70% 35%' } } },
    'goku(super-saiyan)': { backdrop: 'images/backdrops/champions/goku(super-saiyan).webp', focus: '50% 45%',
                         forms: { rage: { backdrop: 'images/backdrops/champions/goku(super-saiyan,rage).webp', focus: '20% 25%' } } },
    /* Goku (Ultra Instinct -Sign-): unreleased Champion, no sheet yet; shows on Goku's Archive page (UI Sign tab,
       and its UI transformation until that has its own) */
    'goku(ultra-instinct-sign)': { backdrop: 'images/backdrops/champions/goku(ultra-instinct-sign).webp', focus: '78% 50%' },
    /* Bardock: unreleased Champion, no sheet yet (added 2026-12-26) */
    'bardock':         { backdrop: 'images/backdrops/champions/bardock.webp', focus: '49% 25%' },
    /* added 2026-12-20 */
    'the-summoner':    { backdrop: 'images/backdrops/champions/the-summoner.webp', focus: '55% 45%' },
    'iron-man':        { backdrop: 'images/backdrops/champions/iron-man.webp', focus: '50% 30%' },
    'thor':            { backdrop: 'images/backdrops/champions/thor.webp', focus: '60% 25%' },
    'the-hulk':        { backdrop: 'images/backdrops/champions/the-hulk.webp', focus: '50% 40%' },
    'black-widow':     { backdrop: 'images/backdrops/champions/black-widow.webp', focus: '50% 20%' },
    'vegeta':          { backdrop: 'images/backdrops/champions/vegeta.webp', focus: '60% 40%' },
    'wolverine':       { backdrop: 'images/backdrops/champions/wolverine.webp', focus: '62% 30%' },
    'deadpool':        { backdrop: 'images/backdrops/champions/deadpool.webp', focus: '55% 25%' },
    'loki':            { backdrop: 'images/backdrops/champions/loki.webp', focus: '50% 35%' },
    'sonic':           { backdrop: 'images/backdrops/champions/sonic.webp',           focus: '55% 40%',
                         forms: { super: { backdrop: 'images/backdrops/champions/sonic(super).webp', focus: '50% 45%' } } },
    'shadow':          { backdrop: 'images/backdrops/champions/shadow.webp',          focus: '35% 35%',
                         forms: { super: { backdrop: 'images/backdrops/champions/shadow(super).webp', focus: '65% 45%' } } },
    'carnage':         { backdrop: 'images/backdrops/champions/carnage.webp', focus: '68% 40%' },
    'the-flash':       { backdrop: 'images/backdrops/champions/the-flash.webp', focus: '40% 30%' },
    'green-lantern':   { backdrop: 'images/backdrops/champions/green-lantern.webp', focus: '55% 35%' },
    'cyborg':          { backdrop: 'images/backdrops/champions/cyborg.webp', focus: '72% 25%' },
    'frieza':                { backdrop: 'images/backdrops/champions/frieza.webp', focus: '72% 50%',
                         forms: { 'full-power': { backdrop: 'images/backdrops/champions/frieza(full-power).webp', focus: '50% 45%' } } },
    'harry-potter':          { backdrop: 'images/backdrops/champions/harry-potter.webp', focus: '45% 20%' },
    'dracaena-malfoy':       { backdrop: 'images/backdrops/champions/dracaena-malfoy.webp', focus: '45% 40%' },
    'lord-voldemort':        { backdrop: 'images/backdrops/champions/lord-voldemort.webp', focus: '30% 25%' },
    'the-shape':             { backdrop: 'images/backdrops/champions/the-shape.webp', focus: '58% 18%' },
    'the-wasp':              { backdrop: 'images/backdrops/champions/the-wasp.webp', focus: '50% 20%' },
    'the-winter-soldier':    { backdrop: 'images/backdrops/champions/the-winter-soldier.webp', focus: '62% 20%' },
    'robin':                 { backdrop: 'images/backdrops/champions/robin.webp', focus: '45% 38%' },
    'batgirl':               { backdrop: 'images/backdrops/champions/batgirl.webp', focus: '55% 25%' },
    'krillin':               { backdrop: 'images/backdrops/champions/krillin.webp', focus: '42% 30%' },
    'the-punisher':          { backdrop: 'images/backdrops/champions/the-punisher.webp', focus: '50% 22%' },
    'black-cat':             { backdrop: 'images/backdrops/champions/black-cat.webp', focus: '60% 30%' },
    'black-panther':         { backdrop: 'images/backdrops/champions/black-panther.webp', focus: '76% 30%', dim: 0.2 },
    'curly':                 { backdrop: 'images/backdrops/champions/curly.webp', focus: '30% 45%' },
    'anya':                  { backdrop: 'images/backdrops/champions/anya.webp', focus: '60% 40%' },
    'femme-soule':           { backdrop: 'images/backdrops/champions/femme-soule.webp', focus: '30% 45%',
                         forms: { drunk: { backdrop: 'images/backdrops/champions/femme-soule(drunk).webp', focus: '55% 22%' } } },
    'cloak':                 { backdrop: 'images/backdrops/champions/cloak.webp', focus: '50% 28%' },
    'dagger':                { backdrop: 'images/backdrops/champions/dagger.webp', focus: '55% 32%' }
  },

  tracks: [
    /* ---------- Multiversal ---------- */
    { id: 'multiversal', title: 'Multiversal', original: 'Main Theme',
      by: 'Trevor Morris', work: 'Marvel: Ultimate Alliance 2', year: 2009,
      file: 'audio/universe-themes/multiversal.mp3', type: 'main', universe: 'multiversal' },
    { id: 'champion-the-summoner', title: 'The Gateway', original: 'PHY SSJ3 Vegeta (Mini) (Daima) Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/the-summoner.mp3', type: 'champion', universe: 'multiversal', icon: 'images/champion-images/the-summoner.jpg' },
    { id: 'battlefield-the-spark', title: 'Given Form', original: 'Final Destination',
      work: 'Super Smash Bros. Brawl', year: 2008,
      file: 'audio/universe-themes/battlefield-the-spark.mp3', type: 'battlefield', universe: 'multiversal', icon: 'images/battlefields/the-spark.jpg' },
    { id: 'backrooms', title: 'The Backrooms', original: 'Furniture Lament',
      by: 'Kane Parsons & Edo Van Breemen', work: 'Backrooms (Original Soundtrack)', year: 2026,
      file: 'audio/universe-themes/backrooms.mp3', type: 'main', universe: 'backrooms' },
    { id: 'battlefield-the-backrooms', title: 'Forgotten Memory', original: 'Handprint',
      by: 'Kane Parsons & Edo Van Breemen', work: 'Backrooms', year: 2026,
      file: 'audio/universe-themes/battlefield-the-backrooms.mp3', type: 'battlefield', universe: 'backrooms', icon: 'images/battlefields/the-backrooms.jpg' },

    /* ---------- Marvel ---------- */
    { id: 'marvel', title: 'Marvel', original: 'The Avengers',
      by: 'Alan Silvestri', work: 'The Avengers', year: 2012,
      file: 'audio/universe-themes/marvel.mp3', type: 'main', universe: 'marvel' },
    { id: 'champion-spider-man', title: 'Great Power', original: 'PHY LR SSJ Future Trunks Finish Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/spider-man.mp3', type: 'champion', universe: 'marvel', champion: 'spider-man', icon: 'images/champion-images/spider-man.jpg' },
    { id: 'champion-miles-morales', title: 'Leap of Faith', original: 'AGL LR Super Saiyan 4 Gogeta Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/miles-morales.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/miles-morales.jpg' },
    { id: 'champion-iron-man', title: 'Maximum Pulse', original: 'AGL LR Dr. Wheelo Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/iron-man.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/iron-man.jpg' },
    { id: 'champion-captain-america', title: 'No Surrender', original: 'AGL Gamma 1 Reversible Exchange OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/captain-america.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/captain-america.jpg' },
    { id: 'champion-thor', title: 'King of Asgard', original: 'TEQ LR Power Awakening Piccolo Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/thor.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/thor.jpg' },
    { id: 'champion-the-hulk', title: 'Vessel of Anger', original: 'PHY LR Bio Broly Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/the-hulk.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/the-hulk.jpg' },
    { id: 'champion-black-widow', title: 'The Red Death', original: 'INT Majin Buu (Good) Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/black-widow.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/black-widow.jpg' },
    { id: 'champion-wolverine', title: 'Adamantium Weapon', original: 'PHY Mercenary Tao Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/wolverine.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/wolverine.jpg' },
    { id: 'champion-deadpool', title: 'Whimsical War', original: 'STR Master Roshi Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/deadpool.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/deadpool.jpg' },
    { id: 'champion-loki', title: 'Fountain of Lies', original: 'LR STR Rose Goku Black + Zamasu Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/loki.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/loki.jpg' },
    { id: 'champion-carnage', title: 'Fragrant Lunacy', original: 'TEQ Dabura Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/carnage.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/carnage.jpg' },
    { id: 'champion-the-wasp', title: 'Stinging Sensation', original: 'PHY LR Majin Vegeta + SSJ2 Goku Reversible Exchange OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/the-wasp.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/the-wasp.jpg' },
    { id: 'champion-the-winter-soldier', title: 'Brainwashed Meltdown', original: 'PHY Golden Frieza (Angel) Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/the-winter-soldier.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/the-winter-soldier.jpg' },
    { id: 'champion-the-punisher', title: 'The Executioner', original: 'AGL LR Carnival Super Saiyan 3 Goku Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/the-punisher.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/the-punisher.jpg' },
    { id: 'champion-black-cat', title: 'Eyes on the Prize', original: 'AGL Good Android 21 Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/black-cat.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/black-cat.jpg' },
    { id: 'champion-black-panther', title: 'Wakanda Forever', original: 'PHY Tapion Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/black-panther.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/black-panther.jpg' },
    { id: 'champion-cloak', title: 'Symphony of Darkness', original: 'PHY Glorio Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/cloak.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/cloak.jpg' },
    { id: 'champion-dagger', title: 'Symphony of Light', original: 'PHY Glorio Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/dagger.mp3', type: 'champion', universe: 'marvel', icon: 'images/champion-images/dagger.jpg' },
    { id: 'battlefield-brooklyn-rooftops', title: 'Brawl in Kings County', original: 'City on Alert',
      by: 'John Paesano', work: 'Marvel\u2019s Spider-Man', year: 2018,
      file: 'audio/universe-themes/battlefield-brooklyn-rooftops.mp3', type: 'battlefield', universe: 'marvel', icon: 'images/battlefields/brooklyn-rooftops.jpg' },
    { id: 'battlefield-pym-labs', title: 'Running The Numbers', original: 'Inside the Numbers',
      by: 'John Paesano', work: 'Marvel\u2019s Spider-Man', year: 2018,
      file: 'audio/universe-themes/battlefield-pym-labs.mp3', type: 'battlefield', universe: 'marvel', icon: 'images/battlefields/pym-labs.jpg' },

    /* ---------- DC ---------- */
    { id: 'dc', title: 'DC', original: 'Prelude and Main Title March',
      by: 'John Williams', work: 'Superman', year: 1978,
      file: 'audio/universe-themes/dc.mp3', type: 'main', universe: 'dc' },
    { id: 'champion-batman', title: 'Vengeance in the Shadows', original: 'PHY LR Omega Shenron Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/batman.mp3', type: 'champion', universe: 'dc', champion: 'batman', icon: 'images/champion-images/batman.jpg' },
    { id: 'champion-superman', title: 'Hope of the Multiverse', original: 'STR LR GT Goku & SSJ4 Vegeta Finish Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/superman.mp3', type: 'champion', universe: 'dc', champion: 'superman', icon: 'images/champion-images/superman.jpg' },
    { id: 'champion-wonder-woman', title: 'Goddess Among Us', original: 'PHY LR SSJ2 Caulifla + SSJ2 Kale Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/wonder-woman.mp3', type: 'champion', universe: 'dc', champion: 'wonder-woman', icon: 'images/champion-images/wonder-woman.jpg' },
    { id: 'champion-the-flash', title: 'Blink of an Eye', original: 'TEQ SSJ4 Goku (Mini) (Daima) Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/the-flash.mp3', type: 'champion', universe: 'dc', icon: 'images/champion-images/the-flash.jpg' },
    { id: 'champion-green-lantern', title: 'Brightest Day', original: 'STR LR SSG Vegeta Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/green-lantern.mp3', type: 'champion', universe: 'dc', icon: 'images/champion-images/green-lantern.jpg' },
    { id: 'champion-cyborg', title: 'Metal of Man', original: 'AGL LR Dr. Wheelo Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/cyborg.mp3', type: 'champion', universe: 'dc', icon: 'images/champion-images/cyborg.jpg' },
    { id: 'champion-robin', title: 'Bird\u2019s Birthright', original: 'TEQ SSJ - SSJ2 Vegeta Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/robin.mp3', type: 'champion', universe: 'dc', icon: 'images/champion-images/robin.jpg' },
    { id: 'champion-batgirl', title: 'Breaking the Silence', original: 'INT Majin Vegeta Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/batgirl.mp3', type: 'champion', universe: 'dc', icon: 'images/champion-images/batgirl.jpg' },
    { id: 'battlefield-ace-chemicals', title: 'Under the Hood', original: 'Remnants',
      by: 'Nick Arundel', work: 'Batman: Arkham Knight', year: 2015,
      file: 'audio/universe-themes/battlefield-ace-chemicals.mp3', type: 'battlefield', universe: 'dc', icon: 'images/battlefields/ace-chemicals.jpg' },

    /* ---------- Dragon Ball ---------- */
    { id: 'dragon-ball', title: 'Dragon Ball', original: 'Cha-La Head-Cha-La',
      by: 'Hironobu Kageyama', work: 'Dragon Ball Z', year: 1989,
      file: 'audio/universe-themes/dragon-ball.mp3', type: 'main', universe: 'dragon-ball' },
    { id: 'champion-goku', title: 'Arrival of Salvation', original: 'INT LR Goku Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/goku.mp3', type: 'champion', universe: 'dragon-ball', champion: 'goku', icon: 'images/champion-images/goku.jpg' },
    { id: 'champion-goku-kaioken', title: 'Surging Red', original: 'PHY LR Saiyan Saga Goku OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/goku(kaioken).mp3', type: 'champion', universe: 'dragon-ball', champion: 'goku', icon: 'images/champion-images/transformations/goku(kaioken).jpg' },
    { id: 'champion-goku-super-saiyan', title: 'The Incarnate Legend', original: 'TEQ LR Super Saiyan Goku Transformation OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/goku(super-saiyan).mp3', type: 'champion', universe: 'dragon-ball', champion: 'goku', icon: 'images/champion-images/goku(super-saiyan).png' },
    { id: 'champion-goku-super-saiyan-rage', title: 'Grief and Fury', original: 'AGL LR Super Saiyan Goku Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/goku(super-saiyan,rage).mp3', type: 'champion', universe: 'dragon-ball', champion: 'goku', icon: 'images/champion-images/transformations/goku(super-saiyan,rage).jpg' },
    { id: 'champion-vegeta', title: 'Dust Beneath You', original: 'AGL Vegeta + Nappa Reversible Exchange OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/vegeta.mp3', type: 'champion', universe: 'dragon-ball', champion: 'vegeta' },
    { id: 'champion-frieza', title: 'Emperor\u2019s Amusement', original: 'PHY LR Final Form Frieza Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/frieza.mp3', type: 'champion', universe: 'dragon-ball', champion: 'frieza' },
    { id: 'champion-frieza-full-power', title: 'Dead by My Hand', original: 'PHY LR Final Form Frieza Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/frieza(full-power).mp3', type: 'champion', universe: 'dragon-ball', champion: 'frieza', icon: 'images/champion-images/transformations/frieza(full-power).jpg' },
    { id: 'champion-krillin', title: 'Discs of Destruction', original: 'AGL LR Krillin & Gohan OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/krillin.mp3', type: 'champion', universe: 'dragon-ball', champion: 'krillin' },
    { id: 'champion-bardock', title: 'Changing the Future', original: 'TEQ Bardock Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/bardock.mp3', type: 'champion', universe: 'dragon-ball', champion: 'bardock' },

    /* ---------- The Wizarding World ---------- */
    { id: 'the-wizarding-world', title: 'The Wizarding World', original: 'Hedwig\u2019s Theme',
      by: 'John Williams', work: 'Harry Potter and the Philosopher\u2019s Stone', year: 2001,
      file: 'audio/universe-themes/the-wizarding-world.mp3', type: 'main', universe: 'wizarding-world' },
    { id: 'champion-harry-potter', title: 'The Boy Who Lived', original: 'AGL Super Saiyan 3 Goku (Angel) Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/harry-potter.mp3', type: 'champion', universe: 'wizarding-world', champion: 'harry-potter' },
    { id: 'champion-ron-weasley', title: 'King of Hufflepuff', original: 'AGL LR Jiren Finish Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/ron-weasley.mp3', type: 'champion', universe: 'wizarding-world', champion: 'ron-weasley' },
    { id: 'champion-hermione-granger', title: 'Bastion of Freedom', original: 'AGL Super Saiyan 2 Kale Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/hermione-granger.mp3', type: 'champion', universe: 'wizarding-world', champion: 'hermione-granger' },
    { id: 'champion-dracaena-malfoy', title: 'Pureblooded Princess', original: 'PHY Evil Android 21 Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/dracaena-malfoy.mp3', type: 'champion', universe: 'wizarding-world', champion: 'dracaena-malfoy' },
    { id: 'champion-lord-voldemort', title: 'Life Eternal', original: 'PHY God of Destruction Toppo Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/lord-voldemort.mp3', type: 'champion', universe: 'wizarding-world', champion: 'lord-voldemort' },

    /* ---------- Sonic the Hedgehog ---------- */
    { id: 'sonic-the-hedgehog', title: 'Sonic the Hedgehog', original: 'Sky Sanctuary: Act 2',
      by: 'Jun Senoue', work: 'Sonic Generations', year: 2011,
      file: 'audio/universe-themes/sonic-the-hedgehog.mp3', type: 'main', universe: 'sonic-the-hedgehog' },
    { id: 'champion-sonic', title: 'Knight of The Wind', original: 'Knight of the Wind', by: 'Crush 40', work: 'Sonic and the Black Knight', year: 2009,
      file: 'audio/champion-themes/sonic.mp3', type: 'champion', universe: 'sonic-the-hedgehog', icon: 'images/champion-images/sonic.jpg' },
    { id: 'champion-sonic-super', title: 'Open Your Heart', original: 'Open Your Heart', by: 'Crush 40', work: 'Sonic Adventure', year: 1998,
      file: 'audio/champion-themes/sonic(super).mp3', type: 'champion', previewAt: 18.5, universe: 'sonic-the-hedgehog', icon: 'images/champion-images/transformations/sonic(super).jpg' },
    { id: 'champion-shadow', title: 'All of Me', original: 'I Am... All of Me', by: 'Crush 40', work: 'Shadow the Hedgehog', year: 2005,
      file: 'audio/champion-themes/shadow.mp3', type: 'champion', universe: 'sonic-the-hedgehog', icon: 'images/champion-images/shadow.jpg' },
    { id: 'champion-shadow-super', title: 'Live and Learn', original: 'Live & Learn', by: 'Crush 40', work: 'Sonic Adventure 2', year: 2001,
      file: 'audio/champion-themes/shadow(super).mp3', type: 'champion', previewAt: 1, universe: 'sonic-the-hedgehog', icon: 'images/champion-images/transformations/shadow(super).jpg' },

    /* ---------- Mouthwashing ---------- */
    { id: 'mouthwashing', title: 'Mouthwashing', original: 'Main Theme',
      by: 'Martin Halldin', work: 'Mouthwashing', year: 2024,
      file: 'audio/universe-themes/mouthwashing.mp3', type: 'main', universe: 'mouthwashing' },
    { id: 'champion-jimmy', title: 'Your Fault', original: 'INT LR SSJ Gohan & Goten Possessed (GT) Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/jimmy.mp3', type: 'champion', universe: 'mouthwashing', icon: 'images/champion-images/jimmy.jpg' },
    { id: 'champion-curly', title: 'Taking Responsibility', original: 'STR LR GT Goku & SSJ4 Vegeta Standby Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/curly.mp3', type: 'champion', previewAt: 11, universe: 'mouthwashing', icon: 'images/champion-images/curly.jpg' },
    { id: 'champion-anya', title: 'Always There', original: 'PHY Kid Goku Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/anya.mp3', type: 'champion', universe: 'mouthwashing', icon: 'images/champion-images/anya.jpg' },
    { id: 'champion-daisuke', title: 'Ray of Sunshine', original: 'AGL LR Pilaf & Shu & Mai Intro OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/daisuke.mp3', type: 'champion', universe: 'mouthwashing', icon: 'images/champion-images/daisuke.jpg' },
    { id: 'champion-swansea', title: 'Empty Bottle', original: 'STR Boujack Active Skill OST', work: 'Dragon Ball Z Dokkan Battle',
      file: 'audio/champion-themes/swansea.mp3', type: 'champion', universe: 'mouthwashing', icon: 'images/champion-images/swansea.jpg' },

    /* ---------- Drunken Goddess Reflux ---------- */
    { id: 'drunken-goddess-reflux', title: 'Drunken Goddess Reflux', original: 'Welcome Shot',
      by: 'Aiobahn +81', work: 'Drunken Goddess Reflux', year: 2026,
      file: 'audio/universe-themes/drunken-goddess-reflux.mp3', type: 'main', universe: 'drunken-goddess-reflux' },
    { id: 'champion-femme-soule', title: 'Die for Me', original: 'Vice', by: 'Aiobahn +81', work: 'Drunken Goddess Reflux', year: 2026,
      file: 'audio/champion-themes/femme-soule.mp3', type: 'champion', previewAt: 9.5, universe: 'drunken-goddess-reflux', champion: 'femme-soule', icon: 'images/champion-images/femme-soule.jpg' },
    { id: 'champion-femme-soule-drunk', title: 'Hell for You', original: 'Black Mass', by: 'Aiobahn +81', work: 'Drunken Goddess Reflux', year: 2026,
      file: 'audio/champion-themes/femme-soule(drunk).mp3', type: 'champion', universe: 'drunken-goddess-reflux', champion: 'femme-soule', icon: 'images/champion-images/transformations/femme-soule(drunk).jpg' },
    { id: 'battlefield-pandemonium', title: 'One More Round', original: 'Velvet Wake',
      by: 'Aiobahn +81', work: 'Drunken Goddess Reflux', year: 2026,
      file: 'audio/universe-themes/battlefield-pandemonium.mp3', type: 'battlefield', universe: 'drunken-goddess-reflux', location: 'pandemonium', icon: 'images/battlefields/pandemonium.jpg' },

    /* ---------- Halloween ---------- */
    { id: 'halloween', title: 'Halloween', original: 'Halloween Theme \u2013 Main Title',
      by: 'John Carpenter', work: 'Halloween', year: 1978,
      file: 'audio/universe-themes/halloween.mp3', type: 'main', universe: 'halloween' },
    { id: 'champion-the-shape', title: 'Last Halloween', original: 'Halloween Ends (Main Title)', by: 'John Carpenter, Cody Carpenter & Daniel Davies', work: 'Halloween Ends', year: 2022,
      file: 'audio/champion-themes/the-shape.mp3', type: 'champion', previewAt: 17.5, universe: 'halloween', icon: 'images/champion-images/the-shape.jpg' }
  ]
};
