/* =====================================================================
   IMAGE CREDITS — site-wide
   Every piece of art used on the site has an entry here, keyed by its
   path from the site root. Every page draws its credits through the one
   formatter at the bottom of this file (window.IMAGE_CREDIT), so a credit
   is written once and reads the same everywhere: Archive infoboxes,
   galleries, in-text images and the lightbox, Champion sheets, Memory
   pages, backdrops and the music library.

   HOW A CREDIT READS
     Art by <artist>[ & <co-artist>][, inks by <inker>][, colors by <colorist>] · <work>
     Official art: <source> · <work>
     Screenshot: <source> · <work>
     Photo: <source> · <work>
     Logo: <source> · <work>
     Artist unknown            (we know it's someone's art, but not whose)
     Artist uncredited         (no entry here yet)
   Every name links to its url when it has one. Hovering an artist shows
   where the link goes ("on X", "on DeviantArt") and any other name they
   use; hovering a source shows its rights line (owner).

   FIELDS
     artist  – one artist: the name or handle exactly as they use it, with
               no platform tags (the link says where it goes)
     url     – that artist's profile (or, for a source, its official site)
     aka     – another name the artist goes by (shown on hover)
     artists – several artists, in credit order, instead of artist/url:
               [{ name, url, role }]. The first is the lead ("Art by");
               later ones take a role: 'pencils', 'inks', 'colors' or
               'letters' (no role = co-artist, joined with "&").
     kind    – 'official' | 'screenshot' | 'photo' | 'logo' | 'unknown'.
               Leave it out for an artist's art.
     source  – the game, show, site or brand an official image comes from
     owner   – rights line, shown on hover (start it with ©)
     work    – what the image is from or what it is, shown after " · "
               (an issue or cover, "character creator", "liquor bottle")
   Official sources used many times are defined once below (DGR,
   MOUTHWASHING, HOGWARTS_LEGACY, …); as(SOURCE, { work: '…' }) copies one
   and adds to it.
   ===================================================================== */
(function () {
  'use strict';

  /* copy a shared credit and add or change fields */
  function as(base, extra) {
    var o = {}, k;
    for (k in base) o[k] = base[k];
    for (k in extra || {}) o[k] = extra[k];
    return o;
  }

  /* ---------- shared official sources ---------- */
  var WB_HP = '\u00a9 Warner Bros. Entertainment Inc. Harry Potter Publishing Rights \u00a9 J.K. Rowling';
  var WIZARDING_WORLD = { kind: 'official', source: 'Wizarding World', url: 'https://www.harrypotter.com', owner: WB_HP };
  var HOGWARTS_LEGACY = { kind: 'official', source: 'Hogwarts Legacy', url: 'https://www.hogwartslegacy.com/', owner: '\u00a9 Warner Bros. Entertainment Inc. Hogwarts Legacy is published by Warner Bros. Games under the Portkey Games label. Publishing Rights \u00a9 J.K. Rowling' };
  var NOBLE_COLLECTION = { kind: 'photo', source: 'The Noble Collection', url: 'https://www.noblecollection.com/', owner: 'Harry Potter characters, names and related indicia are \u00a9 & \u2122 Warner Bros. Entertainment Inc.', work: 'official Harry Potter replica' };
  var DB = '\u00a9BIRD STUDIO/SHUEISHA, TOEI ANIMATION';
  var DB_LEGENDS = { kind: 'official', source: 'Dragon Ball Legends', url: 'https://apps.apple.com/us/app/-/id1358222641', owner: DB + ', \u00a9Bandai Namco Entertainment Inc.' };
  var DOKKAN = { kind: 'official', source: 'Dragon Ball Z Dokkan Battle', url: 'https://dbz-dokkan.bn-ent.net/en/', owner: DB + ', \u00a9Bandai Namco Entertainment Inc.' };
  var DB_ANIME = { kind: 'official', source: 'Dragon Ball Z', url: 'https://en.dragon-ball-official.com/', owner: DB, work: 'anime' };
  var MOUTHWASHING = { kind: 'official', source: 'Mouthwashing', owner: '\u00a9 Wrong Organ / CRITICAL REFLEX, 2024' };
  var DGR = { kind: 'official', source: 'Drunken Goddess Reflux', owner: '\u00a9 Alliance Arts / WHO YOU, 2026' };

  /* ---------- artists credited on several images ---------- */
  var JIMENEZ = { name: 'Jorge Jim\u00e9nez', url: 'https://dc.fandom.com/wiki/Category:Jorge_Jim%C3%A9nez/Penciler_Images' };
  var MOREY = { name: 'Tomeu Morey', role: 'colors' };
  var GARY_FRANK = { name: 'Gary Frank', url: 'https://dc.fandom.com/wiki/Category:Gary_Frank/Penciler_Images' };
  var JOE_PRADO = { name: 'Joe Prado', role: 'inks', url: 'https://dc.fandom.com/wiki/Category:Joe_Prado/Inker_Images' };
  var BRAD_ANDERSON = { name: 'Brad Anderson', role: 'colors', url: 'https://dc.fandom.com/wiki/Category:Brad_Anderson/Colorist_Images' };
  var PAGULAYAN_PAZ_SANTOS = [
    { name: 'Carlo Pagulayan', url: 'https://dc.fandom.com/wiki/Category:Carlo_Pagulayan/Penciler_Images' },
    { name: 'Jason Paz', role: 'inks', url: 'https://dc.fandom.com/wiki/Category:Jason_Paz/Inker_Images' },
    { name: 'Elmer Santos', role: 'colors', url: 'https://dc.fandom.com/wiki/Category:Elmer_Santos/Colorist_Images' }
  ];

  /* official sources added in the 2026-12-20 credits audit */
  var BATTLE_LINES = { kind: 'official', source: 'Marvel Battle Lines', owner: '\u00a9 MARVEL / Nexon' };
  var MARVEL_RIVALS = { kind: 'official', source: 'Marvel Rivals', url: 'https://www.marvelrivals.com/', owner: '\u00a9 MARVEL / NetEase Games' };
  var BACKROOMS = { kind: 'screenshot', source: 'Backrooms', owner: '\u00a9 A24, 2026', work: 'film by Kane Parsons' };
  var FORTNITE_ITEM = { kind: 'official', source: 'Fortnite', owner: '\u00a9 Epic Games', work: 'item art' };

  var CREDITS = window.IMAGE_CREDITS = {

    /* ---------- Memory art ---------- */
    'images/lore/banners/memories/uncomfortable-resemblance.jpg': { artist: '@Sachi_Hwa',     url: 'https://x.com/Sachi_Hwa' },
    'images/lore/banners/memories/drawing-the-line.jpg':          { artist: '@Sachi_Hwa',     url: 'https://x.com/Sachi_Hwa' },
    'images/lore/banners/memories/an-unexpected-rejection.jpg':   { artist: '@Sachi_Hwa',     url: 'https://x.com/Sachi_Hwa' },
    'images/lore/banners/memories/first-flight.jpg':              { artist: '@Sachi_Hwa',     url: 'https://x.com/Sachi_Hwa' },
    'images/lore/banners/memories/detention.jpg': { artist: '@otonashi_Art', url: 'https://x.com/otonashi_Art' },
    'images/lore/banners/memories/endless-apologies.jpg': { artist: '@matsuudesu', url: 'https://x.com/matsuudesu' },
    'images/lore/banners/memories/hold-me-close.jpg': { artist: '@AikaAnarchy', url: 'https://x.com/AikaAnarchy' },
    'images/lore/banners/memories/never-depart.jpg':              { artist: '@kumorine_leo',  url: 'https://x.com/kumorine_leo' },
    'images/lore/banners/memories/faint-apology.jpg': { artist: '@SchwannitySan', url: 'https://x.com/SchwannitySan' },
    'images/lore/banners/memories/trust-in-you.jpg': { artist: '@SchwannitySan', url: 'https://x.com/SchwannitySan' },
    'images/lore/banners/memories/in-another-life.jpg': { artist: '@SchwannitySan', url: 'https://x.com/SchwannitySan' },
    'images/lore/banners/memories/embracing-fate.jpg': { artist: '@SchwannitySan', url: 'https://x.com/SchwannitySan' },
    'images/lore/banners/memories/to-speak-the-unspoken.jpg':     { artist: '@Mochavani_Art', url: 'https://x.com/Mochavani_Art' },
    'images/lore/banners/memories/to-hear-the-unheard.jpg':       { artist: '@Mochavani_Art', url: 'https://x.com/Mochavani_Art' },
    'images/lore/banners/memories/imprints-of-ignorance.jpg':          { artist: '@spaz141', url: 'https://x.com/spaz141' },
    'images/lore/banners/memories/alive.jpg': { artist: '@InspiteGames', url: 'https://x.com/InspiteGames' },
    'images/lore/banners/memories/only-hers.jpg':                      { artist: '@nadiaa_aisyah', url: 'https://x.com/nadiaa_aisyah' },
    'images/lore/banners/memories/finally-mine.jpg':                   { artist: '@nadiaa_aisyah', url: 'https://x.com/nadiaa_aisyah' },
    'images/lore/banners/memories/never-too-late.jpg': { artist: '@Patricckk0', url: 'https://x.com/Patricckk0' },
    'images/lore/banners/memories/happiest-with-you.jpg':              { artist: '@MaroonR19', url: 'https://x.com/MaroonR19' },
    'images/lore/banners/memories/the-beauty-beneath.jpg':             { artist: '@Grin2702', url: 'https://x.com/Grin2702' },
    'images/lore/banners/memories/for-one-song.jpg':                   { artist: '@Grin2702', url: 'https://x.com/Grin2702' },
    'images/lore/banners/memories/room-for-two.jpg':                   { artist: '@Sora_pesci', url: 'https://x.com/Sora_pesci' },
    'images/lore/banners/memories/on-our-own.jpg':                     { artist: '@Grin2702',   url: 'https://x.com/Grin2702' },
    'images/lore/banners/memories/the-superior-house.jpg':             { artist: '@MAFRN3', url: 'https://x.com/MAFRN3' },
    'images/lore/banners/memories/hollow-friendships.jpg':             { artist: '@Grin2702', url: 'https://x.com/Grin2702' },
    'images/lore/banners/memories/an-unexpected-acceptance.jpg':       { artist: '@nitekidoe', url: 'https://x.com/nitekidoe' },
    'images/lore/banners/memories/masked-intentions.jpg':              { artist: '@Grin2702', url: 'https://x.com/Grin2702' },
    'images/lore/banners/memories/relentless-torment.jpg':             { artist: '@Grin2702', url: 'https://x.com/Grin2702' },
    'images/lore/banners/memories/uneasy-slumber.jpg':                 { artist: '@Grin2702', url: 'https://x.com/Grin2702' },
    'images/lore/banners/memories/just-another-malfoy.jpg':           { artist: '@Grin2702', url: 'https://x.com/Grin2702' },
    'images/lore/banners/memories/wall-of-glass.jpg': { artist: '@radomonis', url: 'https://x.com/radomonis' },
    'images/lore/banners/memories/layered-request.jpg': { artist: '@nadiaa_aisyah', url: 'https://x.com/nadiaa_aisyah' },
    'images/lore/banners/memories/my-priority.jpg': { artist: '@MaroonR19', url: 'https://x.com/MaroonR19' },
    'images/lore/banners/memories/im-sorry.jpg': { artist: '@MaroonR19', url: 'https://x.com/MaroonR19' },
    'images/lore/banners/memories/defying-fate.jpg': { artist: '@spaz141', url: 'https://x.com/spaz141' },
    'images/lore/banners/memories/a-trip-to-hogsmeade.jpg': { artist: '@kkuduckillust', url: 'https://x.com/kkuduckillust' },
    'images/lore/banners/memories/rebuilt-bridges.jpg': { artist: '@mob0bo', url: 'https://x.com/mob0bo' },
    'images/lore/banners/memories/surprising-difference.jpg': { artist: '@spaz141', url: 'https://x.com/spaz141' },
    'images/lore/banners/memories/matching-scars.jpg': { artist: '@AikaAnarchy', url: 'https://x.com/AikaAnarchy' },
    'images/lore/banners/memories/the-better-player.jpg': { artist: '@AikaAnarchy', url: 'https://x.com/AikaAnarchy' },
    'images/lore/banners/memories/skilled-seekers.jpg': { artist: '@SNovelite', url: 'https://x.com/SNovelite' },
    'images/lore/banners/memories/behind-closed-doors.jpg': { artist: '@redteneri', url: 'https://x.com/redteneri' },
    'images/lore/banners/memories/her-fathers-daughter.jpg': { artist: '@SNovelite', url: 'https://x.com/SNovelite' },
    'images/lore/banners/memories/sole-desire.jpg': { artist: '@Y4zzmyn_', url: 'https://x.com/Y4zzmyn_' },
    'images/lore/banners/memories/undeserved.jpg': { artist: '@EggBlade', url: 'https://x.com/EggBlade' },
    'images/lore/banners/memories/under-the-stairs.jpg': { artist: '@SeizedGuysavage', url: 'https://x.com/SeizedGuysavage' },
    'images/lore/banners/memories/to-gryffindor.jpg': WIZARDING_WORLD,

    'images/lore/wiki/pandemonium-bar.jpg': DGR,
    'images/lore/wiki/rule-triple.jpg': DGR,
    /* Drunken Goddess Reflux gameplay screenshots (Tyler's playthrough, 2026-12-19) */
    'images/lore/wiki/door-keyholes.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/cursed-soul-mirror.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/femmes-room.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/soul-of-greed.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/black-rabbit.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/femme-golden-key.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/goddess-fragment-falls.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/femme-admission.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/restroom.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/femme-note.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/darling-hand.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/femme-loses-round.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/astaquila-rule.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/femme-on-her-couch.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/femme-in-the-bar.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/wiki/femme-design-sheet.jpg': as(DGR, { work: 'character design sheet by odyk' }),
    /* Drunken Goddess Reflux Memory art (2026-12-12) */
    'images/lore/banners/memories/your-first-time.jpg': DGR,
    'images/lore/banners/memories/beginners-luck.jpg': DGR,
    'images/lore/banners/memories/not-yet.jpg': DGR,
    'images/lore/banners/memories/sweet-dreams.jpg': DGR,
    'images/lore/banners/memories/the-last-of-her.jpg': { artist: '@tabakko', url: 'https://x.com/tabakko' },
    'images/lore/banners/memories/taking-it-back.jpg': DGR,
    'images/lore/banners/memories/bye-bye.jpg': DGR,
    'images/lore/banners/memories/the-stars-again.jpg': { artist: '@__kokuhaku', url: 'https://x.com/__kokuhaku' },
    'images/lore/banners/memories/familiar-stranger.jpg': { artist: '@xiriusmoon', url: 'https://x.com/xiriusmoon' },
    'images/lore/banners/memories/the-door-that-wasnt-there.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/banners/memories/ye-who-enter-here.jpg': { artist: '@Bi_yen_', url: 'https://x.com/Bi_yen_' },
    'images/lore/banners/memories/first-rounds-on-me.jpg': { artist: '@kikiki_1123' }, /* found on Safebooru; profile link not confirmed yet */
    'images/lore/banners/memories/house-rules.jpg': { artist: '@HSomeone3090', url: 'https://x.com/HSomeone3090' },
    'images/lore/banners/memories/without-permission.jpg': { artist: '@chocojax', url: 'https://x.com/chocojax' },
    'images/lore/banners/memories/an-open-door.jpg': { artist: '@tuki_nami', url: 'https://x.com/tuki_nami' },
    'images/lore/banners/memories/day-one.jpg': { artist: 'Bob Layton', work: 'The Invincible Iron Man (Vol. 1) #128 cover (Marvel, 1979)' },
    'images/lore/banners/memories/takes-one-to-know-one.jpg': { artist: 'Dike Ruan', work: 'Magik #1 (Marvel, 2025)' },
    'images/lore/banners/memories/turned-away.jpg': { artist: '@akayashi11037', url: 'https://x.com/akayashi11037' },
    'images/lore/banners/memories/penance.jpg': { artists: [{ name: 'Geoff Shaw' }, { name: 'Antonio Fabela', role: 'colors' }], work: 'Thanos #15 (Marvel, 2018)' },
    'images/lore/banners/memories/you-have-me.jpg': { artist: '@Doggy78844152', url: 'https://x.com/Doggy78844152' },
    'images/lore/banners/memories/shut-out.jpg': { artist: 'Clark Huggins', url: 'https://www.clarkhuggins.com', work: 'Constantine & Doctor Strange' },
    'images/lore/banners/memories/misdirection.jpg': { artist: 'Jorge Molina', work: 'Batman (Vol. 4) #8 variant cover (DC, 2026)' },
    'images/lore/banners/memories/some-other-night.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/banners/memories/twice.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/banners/memories/before-the-fall.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/banners/memories/unforgivable.jpg': as(DGR, { kind: 'screenshot' }),
    'images/lore/banners/memories/breaking-her-hold.jpg': as(DGR, { kind: 'screenshot' }),

    /* ---------- Story banners ---------- */
    'images/lore/banners/the-philosophers-stone.jpg':                { artist: 'Jim Kay',        url: 'https://www.creepyscrawlers.com' },
    'images/lore/banners/the-chamber-of-secrets.jpg':             { artist: 'Jonny Duddle',   url: 'https://www.arenaillustration.com/artists/jonny-duddle/' },
    'images/lore/banners/the-prisoner-of-azkaban.jpg':            { artist: 'Jonny Duddle',   url: 'https://www.arenaillustration.com/artists/jonny-duddle/' },
    'images/lore/banners/the-goblet-of-fire.jpg':                 { artist: 'Jonny Duddle',   url: 'https://www.arenaillustration.com/artists/jonny-duddle/' },
    'images/lore/banners/the-order-of-the-phoenix.jpg':           { artist: 'Mary GrandPr\u00e9', url: 'https://www.marygrandpre.com' },
    'images/lore/banners/the-half-blood-prince.jpg':              { artist: 'Mary GrandPr\u00e9', url: 'https://www.marygrandpre.com' },

    /* ---------- Arc icons: Wizarding World (all seven by Olly Moss) ---------- */
    'images/lore/icons/the-philosophers-stone-icon.jpg':             { artist: 'Olly Moss',      url: 'https://www.ollymoss.com' },
    'images/lore/icons/the-ancient-legacy-icon.jpg':                 HOGWARTS_LEGACY,
    'images/lore/banners/the-ancient-legacy.jpg':                     HOGWARTS_LEGACY,
    'images/lore/icons/the-chamber-of-secrets-icon.jpg':          { artist: 'Olly Moss',      url: 'https://www.ollymoss.com' },
    'images/lore/icons/the-prisoner-of-azkaban-icon.jpg':         { artist: 'Olly Moss',      url: 'https://www.ollymoss.com' },
    'images/lore/icons/the-goblet-of-fire-icon.jpg':              { artist: 'Olly Moss',      url: 'https://www.ollymoss.com' },
    'images/lore/icons/the-order-of-the-phoenix-icon.jpg':        { artist: 'Olly Moss',      url: 'https://www.ollymoss.com' },
    'images/lore/icons/the-half-blood-prince-icon.jpg':           { artist: 'Olly Moss',      url: 'https://www.ollymoss.com' },
    'images/lore/icons/the-deathly-hallows-icon.jpg':             { artist: 'Olly Moss',      url: 'https://www.ollymoss.com' },

    /* ---------- Champion portraits, costumes, renders, summons ---------- */
    'images/champion-images/batman.jpg':                                { artists: [JIMENEZ, MOREY], work: 'Batman #116 (DC)' },
    'images/champion-images/renders/batman(render-1).jpg':             { artists: [JIMENEZ, MOREY], work: 'Batman #116 (DC)' },
    'images/champion-images/superman.jpg':                              { artists: PAGULAYAN_PAZ_SANTOS, work: 'Superman: The Ultimate Guide to the Man of Steel (new edition) cover (DC)' },
    'images/champion-images/renders/superman(render-1).jpg':           { artists: PAGULAYAN_PAZ_SANTOS, work: 'Superman: The Ultimate Guide to the Man of Steel (new edition) cover (DC)' },
    'images/champion-images/renders/superman(render-2).jpg':           { artists: [JIMENEZ, MOREY], work: 'Summer of Superman Special #1 cover (DC)' },
    'images/champion-images/costumes/superman(new-52).jpg':            { artist: 'Jim Lee' },
    'images/champion-images/costumes/superman(black-suit).jpg':        { artist: 'Dan Mora' },
    'images/champion-images/costumes/superman(kingdom-come).jpg':      { artist: 'Alex Ross' },
    'images/champion-images/dracaena-malfoy.jpg':                       { artist: '@Y4zzmyn_',   url: 'https://x.com/Y4zzmyn_' },
    'images/champion-images/costumes/dracaena-malfoy(quidditch).jpg':   { artist: '@nitekidoe',   url: 'https://x.com/nitekidoe' },
    'images/champion-images/costumes/dracaena-malfoy(broken).jpg':      { artist: '@nitekidoe',   url: 'https://x.com/nitekidoe' },
    'images/champion-images/costumes/dracaena-malfoy(formal).jpg':      { artist: '@nitekidoe',   url: 'https://x.com/nitekidoe' },
    'images/champion-images/costumes/dracaena-malfoy(gryffindor-scarf).jpg': { artist: '@NetQwrk', url: 'https://x.com/NetQwrk' },
    'images/champion-images/renders/dracaena-malfoy(render-1).jpg':        { artist: '@Y4zzmyn_',   url: 'https://x.com/Y4zzmyn_' },
    'images/champion-images/renders/dracaena-malfoy(render-2).jpg':        { artist: '@TaRinne',    url: 'https://x.com/TaRinne' },
    'images/champion-images/renders/dracaena-malfoy(render-3).jpg':        { artist: '@Patricckk0', url: 'https://x.com/Patricckk0' },
    'images/champion-images/renders/dracaena-malfoy(render-4).jpg':        { artist: '@propermint', url: 'https://x.com/propermint' },
    'images/champion-images/renders/dracaena-malfoy(render-5).jpg':        { artist: '@shigokin',   url: 'https://x.com/shigokin' },
    'images/champion-images/renders/dracaena-malfoy(render-6).jpg':        { artist: '@Orion_A2',   url: 'https://x.com/Orion_A2' },
    'images/summon-images/malfoy-patronus.jpg':                         { artist: '@MaroonR19',   url: 'https://x.com/MaroonR19' },

    /* ---------- Wizarding World Champions: portraits and render 1 (added 2026-11-26) ---------- */
    'images/champion-images/dumbledore.jpg':                               { artist: 'hirenkoi', url: 'https://hirenkoi.tumblr.com/' },
    'images/champion-images/renders/dumbledore(render-1).jpg':             { artist: 'hirenkoi', url: 'https://hirenkoi.tumblr.com/' },
    'images/champion-images/severus-snape.jpg':                            WIZARDING_WORLD,
    'images/champion-images/renders/severus-snape(render-1).jpg':          WIZARDING_WORLD,
    'images/champion-images/neville-longbottom.jpg':                       { artist: 'Drew Winchester', url: 'https://drew-winchester.tumblr.com/' },
    'images/champion-images/renders/neville-longbottom(render-1).jpg':     { artist: 'Drew Winchester', url: 'https://drew-winchester.tumblr.com/' },
    'images/champion-images/lord-voldemort.jpg':                           { artist: 'Evivan', url: 'https://www.deviantart.com/evivan' },
    'images/champion-images/renders/lord-voldemort(render-1).jpg':         { artist: 'Evivan', url: 'https://www.deviantart.com/evivan' },
    'images/champion-images/hagrid.jpg':                                   { artist: 'Jim Kay', url: 'https://www.creepyscrawlers.com' },
    'images/champion-images/renders/hagrid(render-1).jpg':                 { artist: 'Jim Kay', url: 'https://www.creepyscrawlers.com' },

    /* ---------- Goku (official art) ---------- */
    'images/champion-images/goku.jpg':                                     DB_LEGENDS,
    'images/champion-images/goku(super-saiyan-3).jpg':                     DB_LEGENDS,
    'images/champion-images/goku(super-saiyan-4).jpg':                     DB_LEGENDS,
    'images/champion-images/goku(super-saiyan-god).jpg':                   DB_LEGENDS,
    'images/champion-images/goku(ultra-instinct-sign).jpg':                DB_LEGENDS,
    'images/champion-images/transformations/goku(kaioken).jpg':            DB_LEGENDS,
    'images/champion-images/transformations/goku(ultra-instinct).jpg':     DB_LEGENDS,
    'images/champion-images/costumes/goku(first-encounter).jpg':           DB_LEGENDS,
    'images/champion-images/goku(super-saiyan).png':                       DOKKAN,
    'images/champion-images/goku(super-saiyan-2).jpg':                     DOKKAN,
    'images/champion-images/transformations/goku(super-saiyan,rage).jpg':  DOKKAN,
    'images/champion-images/transformations/goku(super-saiyan-blue).jpg':  DOKKAN,
    'images/champion-images/costumes/goku(tattered).jpg':                  DB_ANIME,
    'images/champion-images/costumes/goku(super-saiyan,saiyan-armor).jpg': DB_ANIME,
    'images/champion-images/costumes/goku(super-saiyan,daima).jpg':        as(DB_ANIME, { source: 'Dragon Ball Daima', url: 'https://dragonballdaima.com/en' }),
    /* ---------- Harry Potter (plus Hermione's and Ron's portraits) ---------- */
    'images/champion-images/harry-potter.jpg':                             { artist: '@Y4zzmyn_',   url: 'https://x.com/Y4zzmyn_' },
    'images/champion-images/renders/harry-potter(render-1).jpg':           { artist: '@Y4zzmyn_',   url: 'https://x.com/Y4zzmyn_' },
    'images/champion-images/renders/harry-potter(render-2).jpg':           { artist: 'Angel_Moonlight', url: 'https://www.reddit.com/user/Angel_Moonlight' },
    'images/champion-images/hermione-granger.jpg':                         { artist: '@Y4zzmyn_',   url: 'https://x.com/Y4zzmyn_' },
    'images/champion-images/renders/hermione-granger(render-1).jpg':       { artist: '@Y4zzmyn_',   url: 'https://x.com/Y4zzmyn_' },
    'images/champion-images/ron-weasley.jpg':                              { artist: '@Y4zzmyn_',   url: 'https://x.com/Y4zzmyn_' },
    'images/champion-images/renders/ron-weasley(render-1).jpg':            { artist: '@Y4zzmyn_',   url: 'https://x.com/Y4zzmyn_' },
    'images/champion-images/costumes/harry-potter(formal).jpg':            { artist: '@AikaAnarchy',    url: 'https://x.com/AikaAnarchy' },
    'images/summon-images/potter-patronus.jpg':                            { artist: 'maryquiZe',       url: 'https://www.deviantart.com/maryquize' },
    'images/champion-images/costumes/harry-potter(quidditch).jpg':         { kind: 'official', source: 'Harry Potter: Quidditch Champions', url: 'https://www.quidditchchampions.com/', owner: '© Warner Bros. Entertainment Inc. Publishing Rights © J.K. Rowling' },

    /* ---------- Archive wiki articles (places, objects, systems) ---------- */
    'images/lore/wiki/ancient-magic.jpg':                                   HOGWARTS_LEGACY,
    'images/lore/wiki/potter-memorial.jpg':                                 WIZARDING_WORLD,
    'images/lore/wiki/lily-potter.jpg':                                     { artist: 'viria13',  url: 'https://www.deviantart.com/viria13' },
    'images/lore/wiki/james-potter.jpg':                                    { artist: 'SandraGN', url: 'https://www.deviantart.com/sandragn' },
    'images/lore/wiki/the-fifth-keeper.jpg':                                as(HOGWARTS_LEGACY, { kind: 'screenshot', work: 'character creator' }),
    'images/lore/wiki/ada-khumalo.jpg':                                     as(HOGWARTS_LEGACY, { kind: 'screenshot', work: 'character creator' }),
    'images/lore/wiki/the-time-turner.jpg':                                 NOBLE_COLLECTION,
    'images/lore/wiki/philosophers-stone.jpg':                              NOBLE_COLLECTION,
    'images/lore/wiki/mirror-of-erised.jpg':                                WIZARDING_WORLD,
    'images/lore/wiki/sorting-hat.jpg':                                     WIZARDING_WORLD,
    'images/lore/wiki/fluffy.jpg':                                          WIZARDING_WORLD,
    'images/lore/wiki/nicolas-flamel.jpg':                                  { kind: 'official', source: 'Harry Potter: Hogwarts Mystery', url: 'https://www.harrypotterhogwartsmystery.com/', owner: '© Warner Bros. Entertainment Inc. Hogwarts Mystery is published by Jam City under the Portkey Games label. Publishing Rights © J.K. Rowling' },
    'images/lore/wiki/love-potion.jpg':                                     NOBLE_COLLECTION,
    'images/lore/wiki/amortentia.jpg':                                      { kind: 'photo', source: 'Sweet Tea + Thyme', url: 'https://www.sweetteaandthyme.com/' },
    'images/lore/wiki/sectumsempra.jpg':                                    { artist: '@SchwannitySan', url: 'https://x.com/SchwannitySan' },
    'images/lore/wiki/fiendfyre.jpg':                                       as(WIZARDING_WORLD, { work: 'Pottermore' }),
    'images/lore/wiki/chao-zheng.jpg':                                      { artist: 'moonmistix', url: 'https://moonmistix.tumblr.com' },

    /* ---------- Archive wiki: relationships ---------- */
    'images/lore/wiki/the-lion-and-the-serpent.jpg':                        { artist: '@LacanXG',   url: 'https://x.com/LacanXG' },
    'images/lore/wiki/the-lion-and-the-serpent(gallery-1).jpg':             { artist: '@S20_TBL',   url: 'https://x.com/S20_TBL' },
    'images/lore/wiki/houses-united.jpg':                                   { artist: '@Y4zzmyn_',  url: 'https://x.com/Y4zzmyn_' },
    'images/lore/wiki/houses-united(gallery-1).jpg':                        { artist: '@Y4zzmyn_',  url: 'https://x.com/Y4zzmyn_' },
    'images/lore/wiki/the-badger-and-the-eagle.jpg':                        { artist: 'alessiajontrunfio', url: 'https://www.reddit.com/user/alessiajontrunfio' },

    /* ---------- DC: The Man of Steel (2026-12-18) ---------- */
    'images/lore/banners/dc-the-man-of-steel.jpg':        { artists: [JIMENEZ, { name: 'Alejandro S\u00e1nchez', role: 'colors', url: 'https://dc.fandom.com/wiki/Category:Alejandro_S%C3%A1nchez/Colorist_Images' }] },
    'images/lore/icons/dc-the-man-of-steel-icon.jpg':     { artists: [GARY_FRANK] },
    'images/lore/wiki/krypton.jpg':                       { artists: [{ name: 'Kenneth Rocafort', url: 'https://dc.fandom.com/wiki/Category:Kenneth_Rocafort/Penciler_Images' }] },
    'images/lore/wiki/destruction-of-krypton.jpg':        { artists: [{ name: 'Andy Kubert', url: 'https://dc.fandom.com/wiki/Category:Andy_Kubert/Penciler_Images' }, JOE_PRADO, BRAD_ANDERSON] },
    'images/lore/wiki/the-pod-and-the-cape.jpg':          { artists: [{ name: 'Ivan Reis', url: 'https://dc.fandom.com/wiki/Category:Ivan_Reis/Penciler_Images' }, JOE_PRADO, { name: 'Alex Sinclair', role: 'colors', url: 'https://dc.fandom.com/wiki/Category:Alex_Sinclair/Colorist_Images' }] },
    'images/lore/wiki/clark-isolation-as-child.jpg':      { artists: [GARY_FRANK, { name: 'Jon Sibal', role: 'inks', url: 'https://dc.fandom.com/wiki/Category:Jon_Sibal/Inker_Images' }, BRAD_ANDERSON], work: 'Superman: Secret Origin (DC, 2009\u201310)' },
    'images/lore/wiki/past-of-superman.jpg':              { artists: [{ name: 'Ian Churchill', url: 'https://dc.fandom.com/wiki/Category:Ian_Churchill/Penciler_Images' }] },
    'images/lore/wiki/clark-and-lex-childhood.jpg':       { artists: [{ name: 'Leinil Francis Yu', url: 'https://dc.fandom.com/wiki/Category:Leinil_Francis_Yu/Penciler_Images' }, { name: 'Gerry Alanguilan', role: 'inks', url: 'https://dc.fandom.com/wiki/Category:Gerry_Alanguilan/Inker_Images' }, { name: 'Dave McCaig', role: 'colors', url: 'https://dc.fandom.com/wiki/Category:Dave_McCaig/Colorist_Images' }], work: 'Superman: Birthright (DC, 2003\u201304)' },
    'images/lore/wiki/the-beast-of-smallville.jpg':       { artists: [{ name: 'Dustin Nguyen', url: 'https://dc.fandom.com/wiki/Category:Dustin_Nguyen/Penciler_Images' }] },
    'images/lore/wiki/strange-and-constantine.jpg':       { artist: 'Clark Huggins', url: 'https://www.clarkhuggins.com', work: 'Constantine & Doctor Strange' },
    'images/lore/wiki/first-outing.jpg':                  { artists: [{ name: 'John Byrne', url: 'https://dc.fandom.com/wiki/Category:John_Byrne/Penciler_Images' }, { name: 'Dick Giordano', role: 'inks', url: 'https://dc.fandom.com/wiki/Category:Dick_Giordano/Inker_Images' }, { name: 'Tom Ziuko', role: 'colors', url: 'https://dc.fandom.com/wiki/Category:Tom_Ziuko/Colorist_Images' }], work: 'The Man of Steel #1 (DC, 1986)' },
    'images/lore/wiki/the-daily-planet-tower.jpg':        { artists: [{ name: 'Lee Weeks', url: 'https://dc.fandom.com/wiki/Category:Lee_Weeks/Penciler_Images' }, { name: 'Elizabeth Breitweiser', role: 'colors', url: 'https://dc.fandom.com/wiki/Category:Elizabeth_Breitweiser/Colorist_Images' }] },
    'images/lore/wiki/lexcorp-lex.jpg':                   { artists: [{ name: 'David Finch', url: 'https://dc.fandom.com/wiki/Category:David_Finch/Penciler_Images' }, { name: 'Joe Weems', role: 'inks', url: 'https://dc.fandom.com/wiki/Category:Joe_Weems/Inker_Images' }, { name: 'Peter Steigerwald', role: 'colors', url: 'https://dc.fandom.com/wiki/Category:Peter_Steigerwald/Colorist_Images' }] },
    'images/lore/wiki/the-daily-planet-staff.jpg':        { artists: [{ name: 'Clay Mann', url: 'https://dc.fandom.com/wiki/Category:Clay_Mann/Penciler_Images' }] },
    'images/lore/wiki/the-fortress-of-solitude.jpg':      { artists: [{ name: 'Steve Beach', url: 'https://dc.fandom.com/wiki/Category:Steve_Beach/Cover_Artist_Images' }] },

    /* ---------- Archive backdrops (lore/data/ambience.js) ---------- */
    'images/backdrops/wizarding-world.webp':                                as(HOGWARTS_LEGACY, { kind: 'screenshot' }),
    'images/backdrops/multiversal.webp':                                    { artist: 'George P\u00e9rez', work: 'JLA/Avengers (DC/Marvel, 2003)' },
    'images/backdrops/marvel.webp':                                         { artists: [{ name: 'Mark Bagley' }, { name: 'Scott Hanna', role: 'inks' }, { name: 'Justin Ponsor', role: 'colors' }], work: 'Ultimate End #1 (Marvel)' },
    'images/backdrops/backrooms.webp':                                      { kind: 'screenshot', source: 'Backrooms - Another level', work: '3D model on Sketchfab, via Wikimedia Commons ("Backrooms model.jpg", CC BY-SA 4.0)' }, /* the modeller is not named: neither the article it came from nor what could be read of Commons says (Tyler, 2026-12-26: use this) */
    'images/backdrops/dc.webp':                                             { artist: 'Claudio Castellini', work: 'official DC art' },
    'images/backdrops/dragon-ball.webp':                                    { kind: 'official', source: 'Dragon Ball Super', url: 'https://en.dragon-ball-official.com/', owner: DB },
    'images/backdrops/champions/spider-man.webp':                           { artist: '@MugiT49', url: 'https://x.com/MugiT49' },
    'images/backdrops/champions/miles-morales.webp':                        { artist: 'shinisart', aka: 'GriffithFm0 on Reddit', url: 'https://www.reddit.com/user/GriffithFm0' },
    'images/backdrops/champions/batman.webp':                               { artist: 'David Finch', work: 'Batman #700 cover (DC, 2010)' },
    'images/backdrops/champions/superman.webp':                             { artists: [JIMENEZ], work: 'Action Comics #1000 pinup (DC, 2018)' },
    'images/backdrops/champions/wonder-woman.webp':                         { artist: 'Alexandra-Auditore', url: 'https://www.deviantart.com/alexandra-auditore' },
    'images/backdrops/champions/captain-america.webp':                      { artist: 'Ryan Meinerding', work: 'Captain America: The First Avenger concept art (Marvel Studios, 2011)' },
    'images/backdrops/champions/goku.webp':                                 { artist: 'Zach Smithson', url: 'https://www.zachsmithson.com' },
    'images/backdrops/champions/goku(kaioken).webp':                        { artist: '@5002_bus', url: 'https://www.instagram.com/5002_bus/' },
    'images/backdrops/champions/goku(super-saiyan).webp':                   { artist: 'Sumu Kamiyama', aka: '\u795e\u5c71\u3059\u3080 / sumutemu' },
    'images/backdrops/champions/goku(super-saiyan,rage).webp':              { artist: 'H-TWO Studio' },
    'images/backdrops/champions/goku(ultra-instinct-sign).webp':            { artist: '@Miyabi_DB_3', url: 'https://x.com/Miyabi_DB_3' },
    /* Champion backdrops added 2026-12-20 */
    'images/backdrops/champions/the-summoner.webp':   { kind: 'screenshot', source: 'Avengers: Doomsday', owner: '\u00a9 Marvel Studios, 2026', work: 'the incursion scene' },
    'images/backdrops/champions/iron-man.webp':       { artist: 'Mark Brooks', work: 'Iron Man (Vol. 6) #1 (Marvel, 2020)' },
    'images/backdrops/champions/thor.webp':           { artist: 'Marko Djurdjevic', work: 'Thor Annual (Vol. 2) #1 (Marvel, 2009)' },
    'images/backdrops/champions/the-hulk.webp':       { artist: 'Alex Ross' },
    'images/backdrops/champions/black-widow.webp':    { artist: 'Jung-Geun Yoon', work: 'Web of Black Widow #5 (Marvel)' },
    'images/backdrops/champions/vegeta.webp':         DB_LEGENDS,
    'images/backdrops/champions/wolverine.webp':      { artists: [{ name: 'Dike Ruan' }, { name: 'Moreno Dinisio', role: 'colors' }], work: 'Spider-Man & Wolverine #1 Cover D foil variant (Marvel, 2025)' },
    'images/backdrops/champions/deadpool.webp':       { artist: 'Leinil Francis Yu', work: 'Deadpool & Wolverine: WWIII #3 (Marvel)' },
    'images/backdrops/champions/loki.webp':           { artist: 'Rod Reis', work: 'Loki (Vol. 4) #1 (Marvel, 2023)' },
    'images/backdrops/champions/sonic.webp':          { artist: 'Tracy Yardley', work: 'Sonic the Hedgehog #1 (IDW)' },
    'images/backdrops/champions/sonic(super).webp':   { artist: 'u/Darstrock1298', url: 'https://www.reddit.com/user/Darstrock1298' },
    'images/backdrops/champions/shadow.webp':         { artist: 'KornArt3', url: 'https://kornart3.newgrounds.com' },
    'images/backdrops/champions/shadow(super).webp':  { artist: 'BwapinArts' },
    'images/backdrops/champions/carnage.webp':        { artist: 'Iban Coello', work: 'Eddie Brock: Carnage #1 (Marvel)' },
    'images/backdrops/champions/the-flash.webp':      { artists: [{ name: 'Clayton Henry' }, { name: 'Marcelo Maiolo', role: 'colors' }], work: 'The Flash: Fastest Man Alive #4 (DC)' },
    'images/backdrops/champions/green-lantern.webp':  { artist: 'Alex Ross' },
    'images/backdrops/champions/cyborg.webp':         { artists: [{ name: 'Ivan Reis' }, JOE_PRADO, { name: 'Adriano Lucas', role: 'colors' }], work: 'Cyborg #1 (DC, 2015)' },
    'images/backdrops/champions/frieza.webp':             as(DB_ANIME, { source: 'Dragon Ball Z: Bardock \u2013 The Father of Goku', work: 'TV special (1990)' }),
    'images/backdrops/champions/bardock.webp':            as(DB_ANIME, { source: 'Dragon Ball Z: Bardock \u2013 The Father of Goku', work: 'TV special (1990)' }),
    'images/backdrops/champions/frieza(full-power).webp': DOKKAN,
    'images/backdrops/champions/harry-potter.webp':       { artist: 'Nikittysan', url: 'https://www.facebook.com/nikittysan' },
    'images/backdrops/champions/dracaena-malfoy.webp':    { artist: '@8log4ICY', url: 'https://x.com/8log4ICY' },
    'images/backdrops/champions/lord-voldemort.webp':     { artist: 'Ants-nest', url: 'https://www.reddit.com/user/Ants-nest' },
    'images/backdrops/champions/the-shape.webp':          { artist: 'Jason Edmiston', work: 'Halloween (1978) poster art' },
    'images/backdrops/champions/the-wasp.webp':           { artist: 'Kasia Nie', work: 'Wasp (2023) #1 (Marvel)' },
    'images/backdrops/champions/the-winter-soldier.webp': { artist: 'Winston Wesley' },
    'images/backdrops/champions/robin.webp':              { artists: [{ name: 'Andy Kubert' }, BRAD_ANDERSON], work: 'Robin #1 variant cover (DC, 2021)' },
    'images/backdrops/champions/batgirl.webp':            { artist: 'David Talaski', work: 'Batgirl (2024) #1 cover (DC)' },
    'images/backdrops/champions/krillin.webp':            { kind: 'screenshot', source: 'Dragon Ball FighterZ', owner: DB + ', \u00a9Bandai Namco Entertainment Inc.' },
    'images/backdrops/champions/the-punisher.webp':       { artist: 'Jes\u00fas Saiz', work: 'Punisher (2022) #1 (Marvel)' },
    'images/backdrops/champions/black-cat.webp':          { artist: 'Terry Dodson', work: 'Spider-Man/Black Cat: The Evil That Men Do (Marvel, 2002)' },
    'images/backdrops/champions/black-panther.webp':      { artist: 'Alex Ross', work: '\u201cWakanda Forever\u201d' },
    'images/backdrops/champions/curly.webp':              { artist: '@trichromachine', url: 'https://x.com/trichromachine' },
    'images/backdrops/champions/anya.webp':               { artist: 'Borcheim', url: 'https://borcheim.newgrounds.com' },
    'images/backdrops/champions/femme-soule.webp':        DGR,
    'images/backdrops/champions/femme-soule(drunk).webp': { artist: '@Revokx1', url: 'https://x.com/Revokx1' },
    'images/backdrops/champions/cloak.webp':              { artist: 'Joshua Middleton', work: 'Runaways (Vol. 1) #11 (Marvel)' },
    'images/backdrops/champions/dagger.webp':             { artist: 'AKA', work: 'Blood Hunters #1 variant cover (Marvel)' },
    'images/backdrops/sonic-the-hedgehog.webp':                             { kind: 'screenshot', source: 'Sonic Superstars', owner: '\u00a9 SEGA, 2023' },
    'images/backdrops/mouthwashing.webp':                                   as(MOUTHWASHING, { kind: 'screenshot' }),
    'images/backdrops/drunken-goddess-reflux.webp':                         DGR,
    'images/backdrops/halloween.webp':                                      { artist: 'Mark Levy', work: 'licensed Halloween art' },

    /* ---------- Universe logos (lore/data/ambience.js) ---------- */
    'images/lore/logos/wizarding-world.png':                                as(WIZARDING_WORLD, { kind: 'logo', source: 'Harry Potter' }),
    'images/lore/logos/marvel.png':                                          { kind: 'logo', source: 'Marvel', owner: '\u00a9 MARVEL' },
    'images/lore/logos/dc.png':                                              { kind: 'logo', source: 'DC', owner: '\u00a9 DC Comics', work: 'the \u201cDC bullet\u201d, designed by Milton Glaser' },
    'images/lore/logos/dragon-ball.png':                                     { artist: 'CmOrigins', url: 'https://www.deviantart.com/cmorigins', work: 'Dragon Ball Z logo (fan design)' },
    'images/lore/logos/sonic-the-hedgehog.png':                              { kind: 'logo', source: 'Sonic the Hedgehog', owner: '\u00a9 SEGA', work: 'emblem' },
    'images/lore/logos/drunken-goddess-reflux.png':                         as(DGR, { kind: 'screenshot', work: 'Lustful Soul, cut out' }),
    'images/lore/logos/mouthwashing.png':                                    as(MOUTHWASHING, { kind: 'logo', work: 'the Pony Express company logo' }),
    'images/lore/banners/the-final-delivery.jpg':                        as(MOUTHWASHING, { kind: 'screenshot' }),
    'images/lore/banners/adrift.jpg':                                    as(MOUTHWASHING, { kind: 'screenshot' }),
    'images/lore/banners/judgement.jpg':                                 as(MOUTHWASHING, { kind: 'screenshot' }),
    'images/lore/icons/the-final-delivery-icon.jpg':                      as(MOUTHWASHING, { kind: 'screenshot' }),
    'images/lore/icons/adrift-icon.jpg':                                  as(MOUTHWASHING, { kind: 'screenshot' }),
    'images/lore/icons/judgement-icon.jpg':                               as(MOUTHWASHING, { kind: 'screenshot' }),
    /* Mouthwashing fan art (2026-12-04) */
    'images/lore/wiki/failure-to-act.jpg': { artist: '@Alexxx_Rrr', url: 'https://x.com/Alexxx_Rrr' },
    'images/lore/wiki/echo-of-judas.jpg': { artist: '@Orbuz228', url: 'https://x.com/Orbuz228' },
    'images/lore/banners/memories/your-failure.jpg': { artist: '@Molab144', url: 'https://x.com/Molab144' },
    'images/lore/banners/memories/my-failure.jpg': { artist: '@Molab144', url: 'https://x.com/Molab144' },
    'images/lore/banners/memories/hatred.jpg': { artist: '@Molab144', url: 'https://x.com/Molab144' },
    'images/lore/banners/memories/talk-to-him.jpg': { artist: '@TheNovahStar', url: 'https://x.com/TheNovahStar' },
    'images/lore/banners/memories/agony.jpg': { artist: '@LexTVart', url: 'https://x.com/LexTVart' },
    'images/lore/banners/memories/pain.jpg': { artist: '@m0_nuke', url: 'https://x.com/m0_nuke' },
    'images/lore/banners/memories/last-supper.jpg': { artist: '@NanaPhawat', url: 'https://x.com/NanaPhawat' },
    'images/lore/banners/memories/too-late.jpg': { artist: '@a_kai202', url: 'https://x.com/a_kai202' },
    'images/lore/banners/memories/take-care-of-it.jpg': { artist: '@vtuber0ji', url: 'https://x.com/vtuber0ji' },
    'images/lore/banners/memories/fuck-you.jpg': { artist: '@uz_mzr_2nd', url: 'https://x.com/uz_mzr_2nd' },
    'images/lore/banners/memories/misery.jpg': { artist: '@_k0fkoa_', url: 'https://x.com/_k0fkoa_' },
    'images/lore/banners/memories/failure-of-a-son.jpg': { artist: '@v_rab13s_v', url: 'https://x.com/v_rab13s_v' },
    'images/lore/banners/memories/making-the-choice.jpg': { artist: '@uz_mzr_2nd', url: 'https://x.com/uz_mzr_2nd' },
    'images/lore/banners/memories/sacrificial-lamb.jpg': { artist: '@Nadi__Chan', url: 'https://x.com/Nadi__Chan' },
    'images/lore/banners/memories/accursed-temptation.jpg': { artist: '@hajukashii', url: 'https://x.com/hajukashii' },
    'images/lore/banners/memories/taking-care-of-it.jpg': { artist: '@anhaidule', url: 'https://x.com/anhaidule' },
    'images/lore/banners/memories/likely-story.jpg': { artist: '@a_kai202', url: 'https://x.com/a_kai202' },
    'images/lore/banners/memories/sick-of-you.jpg': { artist: '@sw0rdf1sh1_', url: 'https://x.com/sw0rdf1sh1_' },
    'images/lore/banners/memories/our-agreement.jpg': { artist: '@finch_iss', url: 'https://x.com/finch_iss' },
    'images/lore/wiki/the-tulpar-crew(gallery-1).jpg': { artist: '@sei_jurou25', url: 'https://x.com/sei_jurou25' },
    'images/lore/banners/memories/left-in-the-dark.jpg': { artist: '@MariOrSomething', url: 'https://x.com/MariOrSomething' },
    'images/lore/banners/memories/broken-cyst.jpg': { artist: 'das-sena', url: 'https://das-sena.tumblr.com' },
    'images/lore/entwined/healing-scars.jpg': { artist: '@Skyaaat', url: 'https://x.com/Skyaaat' },
    'images/lore/entwined/marks-of-abuse.jpg': { artist: '@_k0fkoa_', url: 'https://x.com/_k0fkoa_' },
    'images/champion-images/curly.jpg': { artist: '@rorokonaa', url: 'https://x.com/rorokonaa' },
    'images/champion-images/anya.jpg': { artist: '@rorokonaa', url: 'https://x.com/rorokonaa' },
    'images/champion-images/costumes/anya(student).jpg': { artist: '@InSomniphic', url: 'https://x.com/InSomniphic' },
    'images/champion-images/costumes/anya(formal).jpg': { artist: '@wermsroom', url: 'https://x.com/wermsroom' },
    'images/champion-images/costumes/anya(modern).jpg': { artist: '@Striezelzopf', url: 'https://x.com/Striezelzopf' },
    'images/champion-images/costumes/anya(another-life).jpg': { artist: '@November0Night', url: 'https://x.com/November0Night' },
    'images/champion-images/renders/anya(render-1).jpg': { artist: '@migatchii', url: 'https://www.instagram.com/migatchii' },
    'images/champion-images/renders/anya(render-2).jpg': as(MOUTHWASHING, { work: 'render' }),
    'images/champion-images/renders/anya(render-3).jpg': { artist: 'Peiriaig', url: 'https://peiriaig.newgrounds.com' },
    'images/champion-images/costumes/curly(modern).jpg': { artist: '@MyNemWynx', url: 'https://x.com/MyNemWynx' },
    'images/champion-images/costumes/curly(tattered).jpg': { artist: '@lenlken_', url: 'https://x.com/lenlken_' },
    'images/champion-images/costumes/curly(original).jpg': { artist: '@heterodont', url: 'https://x.com/heterodont' },
    'images/champion-images/renders/curly(render-1).jpg': { artist: '@DiabolicDominik', url: 'https://x.com/DiabolicDominik' },
    'images/champion-images/renders/curly(render-2).jpg': { artist: '@Hoquie1', url: 'https://x.com/Hoquie1' },
    'images/champion-images/renders/curly(render-3).jpg': as(MOUTHWASHING, { work: 'render' }),
    'images/champion-images/swansea.jpg': { artist: '@rorokonaa', url: 'https://x.com/rorokonaa' },
    'images/champion-images/daisuke.jpg': { artist: '@rorokonaa', url: 'https://x.com/rorokonaa' },
    'images/lore/icons/electric-and-constant-icon.jpg':                   MOUTHWASHING,
    'images/lore/logos/halloween.png':                                       { artist: 'Bob Gleason', work: 'Halloween (1978) poster art' },

    /* ---------- Battlefield images (library tiles in lore/data/ambience.js) ---------- */
    'images/battlefields/pym-labs.jpg':                                      { artists: [{ name: 'Elsa Charretier' }, { name: 'Ian Herring', role: 'colors' }], work: 'The Unstoppable Wasp #8 cover (Marvel, 2017)' },

    /* Drunken Goddess Reflux official art (2026-12-11) */
    'images/champion-images/femme-soule.jpg':                   DGR,
    'images/champion-images/transformations/femme-soule(drunk).jpg': { artist: '@GumaeArt', url: 'https://x.com/GumaeArt' },
    'images/champion-images/renders/femme-soule(render-1).jpg':  DGR,
    'images/champion-images/costumes/femme-soule(modern).jpg':   DGR,
    'images/champion-images/costumes/femme-soule(tattered).jpg': DGR,

    /* ---------- Drunken Goddess Reflux (all official art) ---------- */
    'images/battlefields/pandemonium.jpg':                       DGR,
    'images/lore/banners/abandon-all-despair.jpg':               DGR,
    'images/lore/icons/abandon-all-despair-icon.jpg':            DGR,
    /* Opening Pandora's Box (Worlds Entwined Event Story; added 2026-12-19) */
    'images/lore/banners/opening-pandoras-box.jpg':              { artist: '@xiriusmoon', url: 'https://x.com/xiriusmoon' },
    'images/lore/banners/opening-pandoras-box-full.jpg':         { artist: '@xiriusmoon', url: 'https://x.com/xiriusmoon' },
    'images/lore/icons/opening-pandoras-box-icon.jpg':           DGR,
    'images/lore/wiki/pandoras-box.jpg':                         as(DGR, { work: 'the PANDORA\u2019S BOX ending' }),
    'images/lore/wiki/femme-demonic-form.jpg':                   { artist: '@YanXun04', url: 'https://x.com/YanXun04', work: 'demonic-form sketch' },
    'images/lore/wiki/darling.jpg':                              DGR,
    'images/lore/wiki/silver-key.jpg':                           DGR,
    'images/lore/wiki/golden-key.jpg':                           DGR,
    'images/lore/wiki/goddess-fragment.jpg':                     DGR,
    'images/lore/wiki/painting-goddess-of-fertility.jpg':    DGR,
    'images/lore/wiki/painting-decay.jpg':                   DGR,
    'images/lore/wiki/painting-the-demon-of-drink.jpg':      DGR,
    'images/lore/wiki/golden-soul-mirror.jpg':               DGR,
    'images/lore/wiki/the-shot-trick.jpg':                   DGR,
    'images/lore/wiki/drunk-femme.jpg':                      DGR,
    'images/lore/wiki/goddess-regained.jpg':                 DGR,
    'images/lore/wiki/pandemonium-stairway.jpg':             DGR,
    'images/lore/wiki/final-choice.jpg':                     DGR,
    'images/lore/wiki/card-check.jpg':                      as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/card-double-fist.jpg':                as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/card-cool-off.jpg':                   as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/card-demons-blessing.jpg':            as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/card-bell-of-confusion.jpg':          as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/card-breakthrough.jpg':               as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/card-doping.jpg':                     as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/card-heaven-or-hell.jpg':             as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/card-pukey-kiss.jpg':                 as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/card-resetting-shot.jpg':             as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/card-demons-liver.jpg':               as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/card-bad-buzz.jpg':                   as(DGR, { work: 'Drunken Deception card' }),
    'images/lore/wiki/liquor-hellmouth.png':                as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-hellquila.png':                as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-water.png':                    as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-hellspirytus.png':             as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-lucifabsinthe.png':            as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-belphemead.png':               as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-asmoretto.png':                as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-satavodka.png':                as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-mammotreau.png':               as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-leviavit.png':                 as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-beelzebourbon.png':            as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-astaquila.png':                as(DGR, { work: 'liquor bottle' }),
    'images/lore/wiki/liquor-lineup.jpg':                   as(DGR, { work: 'the twelve bottles, arranged in one image' }),
    'images/summon-images/bar-counter.jpg':                     as(DGR, { kind: 'screenshot' }),
    /* =================================================================
       Credits from the 2026-12-20 audit (Sheet "Uncredited images").
       Lines marked  /* check *\/  came from Google's AI alone and still
       need a human look before they're treated as final.
       ================================================================= */

    /* ---------- Champion portraits ---------- */
    'images/champion-images/albert-wesker.jpg':          { artist: 'Daniel Kamarudin', work: 'TEPPEN card art (GungHo / Capcom)' },
    'images/champion-images/amy.jpg':                    { artist: 'PastelPlasma', url: 'https://www.reddit.com/user/PastelPlasma' },
    'images/champion-images/aquaman.jpg':                { artist: 'Paul Pelletier', work: 'Aquaman (Vol. 7) #18 cover (DC, 2013)' },
    'images/champion-images/bardock.jpg':                DB_LEGENDS,
    'images/champion-images/renders/bardock(render-1).jpg': DB_LEGENDS,
    'images/champion-images/batgirl.jpg':                { artist: 'Stanley \u201cArtgerm\u201d Lau' },
    'images/champion-images/black-cat.jpg':              { artists: [{ name: 'Emanuela Lupacchino' }, { name: 'David Curiel', role: 'colors' }], work: 'Absolute Carnage: Miles Morales #1 variant cover (Marvel, 2019)' },
    'images/champion-images/black-panther.jpg':          as(BATTLE_LINES, { work: 'promo art' }),
    'images/champion-images/black-widow.jpg':            { artist: 'Andrea Sorrentino', work: 'Secret Empire #7 cover (Marvel, 2017)' },
    'images/champion-images/captain-america.jpg':        { artists: [{ name: 'Bryan Hitch' }, { name: 'Butch Guice', role: 'inks' }, { name: 'Paul Mounts', role: 'colors' }] },
    'images/champion-images/carnage.jpg':                { artist: 'Kendrick \u201cKunkka\u201d Lim', work: 'Carnage #1 cover (Marvel, 2022)' },
    'images/champion-images/catwoman.jpg':               { artist: 'Matt Haley' },
    'images/champion-images/cloak.jpg':                  { artist: 'David Mack', work: 'Marvel Snap card art' },
    'images/champion-images/cyborg.jpg':                 { artists: [{ name: 'Tyler Kirkham' }, { name: 'Arif Prianto', role: 'colors' }], work: 'Justice League (Vol. 3) #33 (DC, 2017)' },
    'images/champion-images/dagger.jpg':                 { artist: 'David Nakayama', work: 'Cloak or Dagger #1 variant cover (Marvel, 2025)' },
    'images/champion-images/deadpool.jpg':               { artists: [{ name: 'Rog\u00ea Ant\u00f4nio' }, { name: 'Guru-eFX', role: 'colors' }], work: 'Deadpool (Vol. 9) #1 cover (Marvel)' },
    'images/champion-images/frankenstein.jpg':           { artists: [{ name: 'Patrick Gleason' }, { name: 'Mick Gray', role: 'inks' }, { name: 'John Kalisz', role: 'colors' }], work: 'Batman and Robin (Vol. 2) #31 cover (DC)' },
    'images/champion-images/freddy.jpg':                 { artist: 'VamkireTrannel', url: 'https://www.deviantart.com/vamkiretrannel', work: '\u201cA Beautiful Nightmare\u201d' }, /* check */
    'images/champion-images/frieza.jpg':                 as(DOKKAN, { work: 'LR PHY Final Form Frieza' }),
    'images/champion-images/ganondorf.jpg':              { artist: 'Melissa Gabric', url: 'https://www.deviantart.com/mgabric', work: 'Link\u2019s Blacklist series (2015)' },
    'images/champion-images/ghostface.jpg':              { artist: 'Mariano Mattos', url: 'https://www.instagram.com/marianomattosart' },
    'images/champion-images/gohan(super-saiyan-2).jpg':  { artist: '@horang4628', url: 'https://x.com/horang4628', work: 'fan redraw of a Super Hero scene (edited)' }, /* check */
    'images/champion-images/gohan(ultimate).jpg':        as(DB_LEGENDS, { work: 'Ultimate Gohan (DBL65-02S)' }),
    'images/champion-images/golden-frieza.jpg':          as(DOKKAN, { work: 'LR AGL Golden Frieza' }),
    'images/champion-images/grace-ashcroft.jpg':         { artist: 'Magion LoVun', aka: '@magion02', url: 'https://x.com/magion02' }, /* check */
    'images/champion-images/green-lantern.jpg':          { artist: 'Liam Sharp', work: 'The Green Lantern (DC, 2019)' },
    'images/champion-images/harley-quinn.jpg':           { artists: [{ name: 'Ken Lashley' }, { name: 'Matt Yackey', role: 'colors' }], work: 'Suicide Squad (Vol. 4) #14 solicited cover (DC, 2012)' },
    'images/champion-images/hawkeye.jpg':                { artists: [{ name: 'Stefano Caselli' }, { name: 'Federico Blee', role: 'colors' }], work: 'Thunderbolts (Vol. 5) #1 variant cover (Marvel, 2022)' },
    'images/champion-images/iron-fist.jpg':              { artists: [{ name: 'David Wachter' }, { name: 'Neeraj Menon', role: 'colors' }], work: 'Iron Fist: Heart of the Dragon #1 (Marvel, 2021)' }, /* check */
    'images/champion-images/iron-man.jpg':               { artists: [{ name: 'CAFU' }, { name: 'Frank D\'Armata', role: 'colors' }], work: 'Iron Man (Vol. 6) #1 (Marvel, 2020)' },
    'images/champion-images/jason.jpg':                  { artist: 'Frederick Cooper', url: 'https://www.instagram.com/frederickcooperarts' }, /* check */
    'images/champion-images/jill-valentine.jpg':         { artist: 'Cher-Ro', url: 'https://www.reddit.com/user/Cher-Ro' },
    'images/champion-images/krillin.jpg':                as(DB_LEGENDS, { work: 'SPARKING Krillin (DBL03-03S)' }),
    'images/champion-images/leon-kennedy.jpg':           { artist: 'almalvo', url: 'https://www.reddit.com/user/almalvo' },
    'images/champion-images/link.jpg':                   { artist: '@Amedan1126', url: 'https://x.com/Amedan1126' },
    'images/champion-images/loki.jpg':                   { artist: 'Jong-Ju Kim', work: 'Marvel Battle Lines card art (Nexon, 2018)' },
    'images/champion-images/martian-manhunter.jpg':      { artist: 'Don Hillsman II', work: 'JLA Secret Files and Origins #1 (DC, 1997)' }, /* check */
    'images/champion-images/master-chief.jpg':           { kind: 'official', source: 'Halo 3', owner: '\u00a9 Microsoft', work: 'key art (Bungie, 2007)' },
    'images/champion-images/miles-morales.jpg':          { artists: [{ name: 'Dike Ruan' }, { name: 'Alejandro S\u00e1nchez', role: 'colors' }], work: 'Miles Morales: Spider-Man (2022) #1 cover (Marvel)' }, /* check */
    'images/champion-images/minerva-mcgonagall.jpg':     { artist: 'kit466', url: 'https://www.deviantart.com/kit466' },
    'images/champion-images/robin.jpg':                  { artist: 'Javier Fern\u00e1ndez', work: 'Batman and Robin (2023) #14 cover (DC, 2024)' }, /* check */
    'images/champion-images/sonic.jpg':                  { artist: 'Tyson Hesse', work: 'Sonic the Hedgehog #75 1:50 variant cover (IDW)' }, /* check */
    'images/champion-images/spider-man.jpg':             { artists: [{ name: 'Dale Keown' }, { name: 'Frank D\'Armata', role: 'colors' }], work: 'Amazing Spider-Man: You\u2019re Hired! #1 variant cover (Marvel, 2011)' },
    'images/champion-images/tails.jpg':                  { artist: 'John Thacker', work: 'Magic: The Gathering Secret Lair x Sonic the Hedgehog, Miles \u201cTails\u201d Prower' },
    'images/champion-images/thanos.jpg':                 { artist: 'Kendrick \u201cKunkka\u201d Lim', work: 'Thanos (2023) #1 1:100 virgin variant cover (Marvel)' },
    'images/champion-images/the-flash.jpg':              { artist: 'Ivan Reis', work: 'The Flash (Vol. 4) #1 1:25 variant cover (DC, 2011)' },
    'images/champion-images/the-hulk.jpg':               { artists: [{ name: 'Olivier Coipel' }, { name: 'Mark Morales', role: 'inks' }, { name: 'Laura Martin', role: 'colors' }], work: 'Avengers vs. X-Men #11 (Marvel, 2012)' }, /* check */
    'images/champion-images/the-joker.jpg':              { artist: 'Gabriele Dell\'Otto', work: 'The Joker 80th Anniversary 100-Page Super Spectacular #1, 1990s variant cover (DC, 2020)' },
    'images/champion-images/the-punisher.jpg':           { artists: [{ name: 'David Marquez' }, { name: 'Guru-eFX', role: 'colors' }], work: 'Punisher (2026) #1 cover (Marvel)' },
    'images/champion-images/the-shape.jpg':              { artist: 'Vezaanto', work: 'Michael Myers print' },
    'images/champion-images/the-wasp.jpg':               { artist: 'Sujin Jo', work: 'Marvel Battle Lines card art (Nexon, 2018)' },
    'images/champion-images/the-winter-soldier.jpg':     { artist: 'Marco Checchetto', work: 'Tales of Suspense #100 cover (Marvel, 2017)' }, /* check */
    'images/champion-images/thor.jpg':                   { artists: [{ name: 'Marko Djurdjevic' }, { name: 'Jelena Kevic-Djurdjevic', role: 'colors' }], work: 'Thor (Vol. 3) #8 cover (Marvel, 2008)' },
    'images/champion-images/vegeta.jpg':                 as(DB_LEGENDS, { work: 'Saiyan Saga Vegeta' }),
    'images/champion-images/vegeta(super-saiyan).jpg':   as(DB_LEGENDS, { work: 'Super Saiyan Vegeta (DBL20-06S)' }),
    'images/champion-images/vegeta(super-saiyan-2).jpg': as(DB_LEGENDS, { work: 'SS3 Goku & SS2 Vegeta tag unit' }),
    'images/champion-images/vegeta(super-saiyan-3).jpg': as(DB_LEGENDS, { work: 'official wallpaper' }),
    'images/champion-images/vegeta(super-saiyan-blue-evolution).jpg': as(DOKKAN, { work: 'LR SSBE Vegeta' }),
    'images/champion-images/vegeta(super-saiyan-god).jpg': as(DB_LEGENDS, { work: 'SSG Vegeta' }),
    'images/champion-images/venom.jpg':                  { artists: [{ name: 'Ryan Stegman' }, { name: 'Frank Martin', role: 'colors' }], work: 'Venom (Vol. 4) #1 cover (Marvel, 2018)' }, /* check */
    'images/champion-images/wonder-woman.jpg':           { artist: 'Daniel Sampere', work: 'Wonder Woman #3 (DC, 2023)' },
    'images/champion-images/jimmy.jpg':                  { artist: '@klerdraws', url: 'https://www.instagram.com/klerdraws' },

    /* ---------- Renders added 2026-12-20 ---------- */
    'images/champion-images/renders/albert-wesker(render-1).jpg':  { artist: 'Daniel Kamarudin', work: 'TEPPEN card art (GungHo / Capcom)' },
    'images/champion-images/renders/amy(render-1).jpg':            { artist: 'PastelPlasma', url: 'https://www.reddit.com/user/PastelPlasma' },
    'images/champion-images/renders/aquaman(render-1).jpg':        { artist: 'Paul Pelletier' },
    'images/champion-images/renders/batgirl(render-1).jpg':        { artist: 'Stanley \u201cArtgerm\u201d Lau' },
    'images/champion-images/renders/captain-america(render-1).jpg': { artists: [{ name: 'Bryan Hitch' }, { name: 'Butch Guice', role: 'inks' }, { name: 'Paul Mounts', role: 'colors' }] },
    'images/champion-images/renders/catwoman(render-1).jpg':       { artist: 'Matt Haley' },
    'images/champion-images/renders/cyborg(render-1).jpg':         { artists: [{ name: 'Tyler Kirkham' }, { name: 'Arif Prianto', role: 'colors' }] },
    'images/champion-images/renders/deadpool(render-1).jpg':       { artists: [{ name: 'Rog\u00ea Ant\u00f4nio' }, { name: 'Guru-eFX', role: 'colors' }], work: 'Deadpool (Vol. 9) #1 cover (Marvel)' },
    'images/champion-images/renders/frankenstein(render-1).jpg':   { artists: [{ name: 'Patrick Gleason' }, { name: 'Mick Gray', role: 'inks' }, { name: 'John Kalisz', role: 'colors' }], work: 'Batman and Robin (Vol. 2) #31 cover (DC)' },
    'images/champion-images/renders/ganondorf(render-1).jpg':      { artist: 'Melissa Gabric', url: 'https://www.deviantart.com/mgabric', work: 'Link\u2019s Blacklist series (2015)' },
    'images/champion-images/renders/jimmy(render-1).jpg':          { artist: '@klerdraws', url: 'https://www.instagram.com/klerdraws' },

    /* ---------- Portraits and renders added 2026-12-24 ---------- */
    'images/champion-images/doctor-strange.jpg': { artists: [{ name: 'Marco Checchetto' }, { name: 'Richard Isanove', role: 'colors' }], work: 'Doctor Strange (2023) #1 1:50 variant cover (Marvel, 2023)' },
    'images/champion-images/renders/doctor-strange(render-1).jpg': { artists: [{ name: 'Marco Checchetto' }, { name: 'Richard Isanove', role: 'colors' }], work: 'Doctor Strange (2023) #1 1:50 variant cover (Marvel, 2023)' },
    'images/champion-images/john-constantine.jpg': { artists: [{ name: 'Ivan Reis', url: 'https://dc.fandom.com/wiki/Category:Ivan_Reis/Penciler_Images' }, JOE_PRADO, { name: 'Rod Reis', role: 'colors' }], work: 'Constantine #1 cover (DC, 2013)' },
    'images/champion-images/renders/john-constantine(render-1).jpg': { artists: [{ name: 'Ivan Reis', url: 'https://dc.fandom.com/wiki/Category:Ivan_Reis/Penciler_Images' }, JOE_PRADO, { name: 'Rod Reis', role: 'colors' }], work: 'Constantine #1 cover (DC, 2013)' },
    'images/champion-images/magik.jpg': { artist: 'Iv\u00e1n Talavera', work: 'X-Orcists #1 variant cover (Marvel, 2026)' },
    'images/champion-images/renders/magik(render-1).jpg': { artist: 'Iv\u00e1n Talavera', work: 'X-Orcists #1 variant cover (Marvel, 2026)' },
    'images/champion-images/zatanna.jpg': { artist: 'Jamal Campbell', work: 'Zatanna #1 cover (DC, 2025)' },
    'images/champion-images/renders/zatanna(render-1).jpg': { artist: 'Jamal Campbell', work: 'Zatanna #1 cover (DC, 2025)' },

    /* ---------- Iron Man's Archive article, added 2027-01-02 (Tyler's credits) ---------- */
    'images/champion-images/renders/iron-man(render-1).jpg': { artists: [{ name: 'CAFU' }, { name: 'Frank D\'Armata', role: 'colors' }], work: 'Iron Man (Vol. 6) #1 (Marvel, 2020)' },
    'images/lore/wiki/yinsen-and-tony.jpg': { artists: [{ name: 'Paco Medina' }, { name: 'Juan Vlasco', role: 'inks' }, { name: 'Jesus Aburtov', role: 'colors' }], work: 'U.S.Avengers #8 (Marvel, 2017)' },
    'images/lore/wiki/founding-avengers.jpg': { artist: 'Alex Ross' },
    'images/lore/wiki/tony-drunk-flight.jpg': { artists: [{ name: 'John Romita Jr.' }, { name: 'Bob Layton', role: 'inks' }, { name: 'Bob Sharen', role: 'colors' }, { name: 'John Costanza', role: 'letters' }], work: 'The Invincible Iron Man #128 (Marvel, 1979)' },
    'images/lore/wiki/baby-in-the-snow.jpg': { artists: [{ name: 'Luke McDonnell' }, { name: 'Steve Mitchell', role: 'inks' }], work: 'Iron Man #182 (Marvel, 1984)' },
    'images/lore/wiki/silver-centurion-vs-iron-monger.jpg': { artist: 'St\u00e9phane Roux', work: 'Avengers Assemble (Vol. 2) #14AU textless variant cover (Marvel, 2013)' },
    'images/lore/wiki/iron-man-vs-stingray.jpg': { artists: [{ name: 'Mark D. Bright' }, { name: 'Bob Layton', role: 'inks' }, { name: 'Nel Yomtov', role: 'colors' }, { name: 'Janice Chiang', role: 'letters' }], work: 'Iron Man #226 (Marvel, 1988)' },
    'images/lore/wiki/extremis.jpg': { artist: 'Adi Granov', work: 'Iron Man: Extremis (Marvel)' },
    'images/lore/wiki/iron-man-and-captain-america-stamford.jpg': { artist: 'Steve McNiven', work: 'Civil War #1 (Marvel, 2006)' },
    'images/lore/wiki/osborn-vs-iron-man.jpg': { artists: [{ name: 'Salvador Larroca' }, { name: 'Frank D\'Armata', role: 'colors' }], work: 'Invincible Iron Man #19 (Marvel, 2009)' },
    'images/lore/wiki/tony-meets-riri.jpg': { artists: [{ name: 'Mike Deodato Jr.' }, { name: 'Frank Martin Jr.', role: 'colors' }, { name: 'Clayton Cowles', role: 'letters' }], work: 'Invincible Iron Man (2015) #12 (Marvel, 2016)' },
    'images/lore/wiki/tony-and-rhodey.jpg': { artists: [{ name: 'David Marquez' }, { name: 'Justin Ponsor', role: 'colors' }], work: 'Civil War II #2 (Marvel, 2016)' },

    /* ---------- Transformations ---------- */
    'images/champion-images/transformations/frieza(full-power).jpg': as(DOKKAN, { work: 'LR AGL Frieza (Full Power)' }),
    'images/champion-images/transformations/shadow(super).jpg':      { artist: '@DaffDuff_Art', url: 'https://x.com/DaffDuff_Art' },
    'images/champion-images/transformations/sonic(super).jpg':       { artist: 'KenzaiPhx', work: '\u201cSuper Sonic 2\u201d print' },

    /* ---------- Costumes ---------- */
    'images/champion-images/costumes/batgirl(orphan).jpg':          { artists: [{ name: '\u00c1lvaro Mart\u00ednez Bueno' }, { name: 'Ra\u00fal Fern\u00e1ndez', role: 'inks' }, BRAD_ANDERSON], work: 'Detective Comics #938 (DC, 2016)' },
    'images/champion-images/costumes/batman(the_animated_series).jpg': { kind: 'official', source: 'Batman: The Animated Series', owner: '\u00a9 Warner Bros.', work: 'key art (1992)' },
    'images/champion-images/costumes/black-cat(luxury).jpg':        { artist: 'Sabine Rich', work: 'The Amazing Spider-Man #35 variant cover (Marvel, 2023)' },
    'images/champion-images/costumes/black-cat(rivals).jpg':        MARVEL_RIVALS,
    'images/champion-images/costumes/black-cat(spider).jpg':        { artist: 'Derrick Chew', work: 'Black Cat #1 variant cover (Marvel, 2025)' },
    'images/champion-images/costumes/black-cat(swimsuit).jpg':      { artist: 'J. Scott Campbell', work: 'Marvel Swimsuit Special: Brand New Beach Day #1 cover (Marvel, 2026)' },
    'images/champion-images/costumes/black-panther(cinematic).jpg': { artist: 'Ryan Meinerding' },
    'images/champion-images/costumes/black-panther(classic).jpg':   { artists: [{ name: 'John Byrne' }, { name: 'Dan Adkins', role: 'inks' }], work: 'Jungle Action (Vol. 2) #23 (Marvel)' },
    'images/champion-images/costumes/black-panther(ultimate).jpg':  { artists: [{ name: 'Stefano Caselli' }, { name: 'David Curiel', role: 'colors' }], work: 'Ultimate Black Panther #15 (Marvel)' },
    'images/champion-images/costumes/black-widow(retro).jpg':       { artist: 'Don Heck', work: 'The Avengers #36 (Marvel, 1967)' }, /* check */
    'images/champion-images/costumes/black-widow(venomized).jpg':   { artist: 'Derrick Chew', work: 'Venom War: Venomous #1 variant cover (Marvel, 2024)' },
    'images/champion-images/costumes/black-widow(war-widow).jpg':   { artist: 'Ed McGuinness', work: 'Avengers (Vol. 8) #28 (Marvel, 2020)' },
    'images/champion-images/costumes/captain-america(nomad).jpg':   { artist: 'Sal Buscema', work: 'Captain America #180 (Marvel, 1974)' },
    'images/champion-images/costumes/captain-america(traitor).jpg': { artist: 'Jes\u00fas Saiz', work: 'Captain America: Steve Rogers #1 (Marvel, 2016)' },
    'images/champion-images/costumes/captain-america(ultimate).jpg': { artists: [{ name: 'Bryan Hitch' }, { name: 'Andrew Currie', role: 'inks' }, { name: 'Paul Mounts', role: 'colors' }], work: 'The Ultimates (Marvel, 2002)' },
    'images/champion-images/costumes/carnage(superior).jpg':        { artist: 'Clayton Crain', work: 'Superior Carnage #5 cover (Marvel, 2013)' },
    'images/champion-images/costumes/cloak(rivals).jpg':            MARVEL_RIVALS,
    'images/champion-images/costumes/cyborg(classic).jpg':          { artists: [{ name: 'Ivan Reis' }, JOE_PRADO, { name: 'Adriano Lucas', role: 'colors' }], work: 'Cyborg #1 cover (DC, 2015)' },
    'images/champion-images/costumes/cyborg(retro).jpg':            { artists: [{ name: 'Ken Lashley' }, { name: 'Jonathan Glapion', role: 'inks' }, { name: 'J.D. Smith', role: 'colors' }], work: 'DC Special: Cyborg #1 cover (DC, 2008)' }, /* check */
    'images/champion-images/costumes/cyborg(teen-titans).jpg':      { kind: 'screenshot', source: 'Teen Titans', owner: '\u00a9 Warner Bros. Animation', work: 'animated series (2003)' },
    'images/champion-images/costumes/dagger(rivals).jpg':           MARVEL_RIVALS,
    'images/champion-images/costumes/deadpool(damaged).jpg':        { artist: 'Tyler Kirkham', work: 'Deadpool/Wolverine #1 battle-damage variant cover (Marvel, 2025)' },
    'images/champion-images/costumes/frieza(first-form).jpg':       as(DOKKAN, { work: '\u201cBeautiful Final View\u201d Frieza (1st Form)' }),
    'images/champion-images/costumes/frieza(second-form).jpg':      { kind: 'screenshot', source: 'Dragon Ball: Sparking! ZERO', owner: DB + ', \u00a9Bandai Namco Entertainment Inc.' },
    'images/champion-images/costumes/frieza(third-form).jpg':       as(DB_ANIME, { kind: 'screenshot', work: 'episode 82' }),
    'images/champion-images/costumes/green-lantern(spectre).jpg':   { artist: 'Ethan Van Sciver', work: 'Green Lantern: Rebirth #1 cover (DC, 2004)' },
    'images/champion-images/costumes/green-lantern(war).jpg':       { kind: 'screenshot', source: 'Justice League: War', owner: '\u00a9 Warner Bros. Animation', work: 'animated film (2014)' },
    'images/champion-images/costumes/iron-man(model-1).jpg':        { artists: [{ name: 'Steve Dillon' }, { name: 'Andy Lanning', role: 'inks' }, { name: 'Matt Hollingsworth', role: 'colors' }], work: 'Ultimate Avengers 3 #2 (Marvel, 2010)' }, /* check: the issue number */
    'images/champion-images/costumes/iron-man(model-37).jpg':       { artists: [{ name: 'David Marquez' }, { name: 'Justin Ponsor', role: 'colors' }], work: 'Invincible Iron Man (Vol. 3) #1 (Marvel, 2015)' }, /* check */
    'images/champion-images/costumes/iron-man(model-4).jpg':        { artist: 'Marc Silvestri', work: 'Invincible Iron Man #14 variant cover (Marvel, 2009)' },
    'images/champion-images/costumes/iron-man(model-49).jpg':       { artist: 'Greg Land', work: 'Iron Man (Vol. 5) #4 (Marvel, 2013)' }, /* check */
    'images/champion-images/costumes/iron-man(model-50).jpg':       { artist: 'Y\u0131ld\u0131ray \u00c7\u0131nar', work: 'Superior Iron Man #1 (Marvel, 2014)' },
    'images/champion-images/costumes/iron-man(model-7).jpg':        { artists: [{ name: 'Mark Bright' }, { name: 'Ian Akin & Brian Garvey', role: 'inks' }, { name: 'Bob Sharen', role: 'colors' }], work: 'Iron Man #200 (Marvel, 1985)' },
    'images/champion-images/costumes/krillin(classic).jpg':         as(DB_ANIME, { kind: 'screenshot', source: 'Dragon Ball' }),
    'images/champion-images/costumes/krillin(police).jpg':          as(DB_ANIME, { kind: 'screenshot', source: 'Dragon Ball Super', work: 'episode 75' }),
    'images/champion-images/costumes/krillin(saiyan-armor).jpg':    as(DB_ANIME, { kind: 'screenshot' }),
    'images/champion-images/costumes/krillin(tattered).jpg':        as(DB_ANIME, { kind: 'screenshot', source: 'Dragon Ball Z Kai', work: 'Saiyan Saga' }),
    'images/champion-images/costumes/loki(classic).jpg':            { artist: 'Lee Garbett', work: 'Loki: Agent of Asgard (Marvel, 2014)' },
    'images/champion-images/costumes/loki(lady-loki).jpg':          { artist: 'Stanley \u201cArtgerm\u201d Lau', work: 'Loki #1 variant cover (Marvel, 2023)' },
    'images/champion-images/costumes/loki(president).jpg':         { artists: [{ name: 'Tradd Moore' }, { name: 'Matthew Wilson', role: 'colors' }], work: 'Vote Loki #1 cover (Marvel, 2016)' },
    'images/champion-images/costumes/lord-voldemort(cinematic).jpg': as(WIZARDING_WORLD, { kind: 'screenshot', source: 'Harry Potter films', work: 'film still' }),
    'images/champion-images/costumes/lord-voldemort(classic).jpg':  { artist: 'Clay Isaac', aka: '@uruvarinart', url: 'https://www.instagram.com/uruvarinart' },
    'images/champion-images/costumes/lord-voldemort(tom-riddle).jpg': { artist: 'Karina Giada', aka: '@karinagiada', url: 'https://www.reddit.com/user/karinagiada' },
    'images/champion-images/costumes/miles-morales(into-the-spider-verse).jpg': { kind: 'official', source: 'Spider-Man: Into the Spider-Verse', owner: '\u00a9 Sony Pictures Animation', work: 'promo art (2018)' },
    'images/champion-images/costumes/miles-morales(modern).jpg':    { artist: 'Sara Pichelli', work: 'Miles Morales: Spider-Man #30 variant cover (Marvel, 2021)' },
    'images/champion-images/costumes/robin(classic).jpg':           { artists: [{ name: 'Frank Quitely' }, { name: 'Alex Sinclair', role: 'colors' }], work: 'Batman and Robin (Vol. 1) #1 (DC, 2009)' }, /* check */
    'images/champion-images/costumes/robin(league_of_assassins).jpg': { artist: 'Duh Dude', work: '\u201cDamian Wayne\u201d (ArtStation, 2021)' },
    'images/champion-images/costumes/shadow(cinematic).jpg':        { kind: 'official', source: 'Sonic the Hedgehog 3', owner: '\u00a9 Paramount Pictures / SEGA', work: 'promo art (2024)' },
    'images/champion-images/costumes/shadow(entwined).jpg':         { artist: 'heikokuru1224', url: 'https://heikokuru1224.tumblr.com' },
    'images/champion-images/costumes/sonic(boom).jpg':              { kind: 'official', source: 'Sonic Boom', owner: '\u00a9 SEGA' },
    'images/champion-images/costumes/sonic(cinematic).jpg':         { kind: 'official', source: 'Sonic the Hedgehog (film series)', owner: '\u00a9 Paramount Pictures / SEGA' },
    'images/champion-images/costumes/sonic(modern).jpg':            { artist: 'art.by.joe02', url: 'https://www.instagram.com/art.by.joe02' },
    'images/champion-images/costumes/sonic(the-black-knight).jpg':  { kind: 'official', source: 'Sonic and the Black Knight', owner: '\u00a9 SEGA, 2009', work: 'key art' },
    'images/champion-images/costumes/sonic(werehog).jpg':           { kind: 'official', source: 'Archie Comics', owner: '\u00a9 SEGA', work: 'Sonic the Hedgehog #265 cover (2014)' },
    'images/champion-images/costumes/spider-man(infiltration-suit).jpg': { artists: [{ name: 'Ed McGuinness' }, { name: 'Mark Morales & John Livesay', role: 'inks' }, { name: 'Jason Keith', role: 'colors' }], work: 'Spider-Man/Deadpool #8 (Marvel, 2016)' },
    'images/champion-images/costumes/spider-man(iron-spider).jpg':  { kind: 'official', source: 'Marvel: War of Heroes', owner: '\u00a9 MARVEL / DeNA', work: 'card art' },
    'images/champion-images/costumes/the-flash(blue-lantern).jpg':  { artists: [{ name: 'Ivan Reis' }, { name: 'Oclair Albert & Joe Prado', role: 'inks' }, { name: 'Alex Sinclair', role: 'colors' }], work: 'Blackest Night #6 (DC, 2009)' },
    'images/champion-images/costumes/the-flash(future).jpg':        { kind: 'official', source: 'Arena of Valor', owner: '\u00a9 Tencent Games / TiMi Studio', work: 'Flash \u201cOut of Time\u201d skin splash art' },
    'images/champion-images/costumes/the-flash(modern).jpg':        { artists: [{ name: 'Francis Manapul' }, { name: 'Brian Buccellato', role: 'colors' }], work: 'The Flash (Vol. 4), New 52 (DC, 2011\u201313)' }, /* check */
    'images/champion-images/costumes/the-flash(old-man).jpg':       { artist: 'Howard Porter', work: 'The Flash #70 (DC, 2019)' },
    'images/champion-images/costumes/the-flash(red-death).jpg':     { artists: [{ name: 'Jason Fabok' }, { name: 'Dean White', role: 'colors' }], work: 'Batman: The Red Death #1 cover (DC, 2017)' }, /* check */
    'images/champion-images/costumes/the-hulk(blue).jpg':           { artists: [{ name: 'Carlos Magno' }, { name: 'Al Vey', role: 'inks' }, { name: 'Guru-eFX', role: 'colors' }], work: 'Captain Universe: Incredible Hulk #1 (Marvel, 2006)' },
    'images/champion-images/costumes/the-hulk(cinematic).jpg':      { kind: 'official', source: 'Marvel Studios', owner: '\u00a9 MARVEL', work: 'MCU promo art' },
    'images/champion-images/costumes/the-hulk(gray).jpg':           { artist: 'Nic Klein', work: 'Hulk War: Infernal Rage #2 cover (Marvel)' }, /* check */
    'images/champion-images/costumes/the-hulk(green-scar).jpg':     { artists: [{ name: 'John Romita Jr.' }, { name: 'Klaus Janson', role: 'inks' }], work: 'World War Hulk #1 (Marvel, 2007)' },
    'images/champion-images/costumes/the-hulk(joe-fixit).jpg':      { artists: [{ name: 'Cully Hamner' }, { name: 'Jordie Bellaire', role: 'colors' }], work: 'Joe Fixit #1 cover (Marvel, 2023)' },
    'images/champion-images/costumes/the-hulk(maestro).jpg':        { artists: [{ name: 'Javier Pina' }, { name: 'Jesus Aburtov', role: 'colors' }], work: 'Maestro: War and Pax #1 (Marvel, 2021)' }, /* check */
    'images/champion-images/costumes/the-hulk(modern).jpg':         { artist: 'Kev Walker', work: 'The Incredible Hulk (Vol. 6) #26 (Marvel, 2025)' }, /* check */
    'images/champion-images/costumes/the-hulk(world-breaker).jpg':  { artists: [{ name: 'Paul Pelletier' }, { name: 'Danny Miki', role: 'inks' }], work: 'Incredible Hulks #632 cover (Marvel, 2011)' }, /* check */
    'images/champion-images/costumes/the-punisher(franken-castle).jpg': { artist: 'Dave Wilkins', url: 'https://www.deviantart.com/dave-wilkins', work: 'Punisher (Vol. 8) #11 cover (Marvel, 2010)' },
    'images/champion-images/costumes/the-shape(modern).jpg':        { kind: 'screenshot', source: 'Halloween (2018)', owner: '\u00a9 Universal Pictures / Blumhouse', work: 'film still' },
    'images/champion-images/costumes/the-shape(season-of-the-witch).jpg': { kind: 'screenshot', source: 'Halloween III: Season of the Witch', owner: '\u00a9 Universal Pictures, 1982', work: 'film still' },
    'images/champion-images/costumes/the-wasp(classic).jpg':        { artists: [{ name: 'Jack Kirby' }, { name: 'Don Heck', role: 'inks' }], work: 'Tales to Astonish #44 cover (Marvel, 1963)' },
    'images/champion-images/costumes/the-wasp(emh).jpg':            { kind: 'screenshot', source: 'The Avengers: Earth\u2019s Mightiest Heroes', owner: '\u00a9 Marvel Animation', work: 'animated series (2010)' },
    'images/champion-images/costumes/the-wasp(uncanny).jpg':        { artist: 'Olivier Coipel', work: 'Uncanny Avengers (Vol. 1) #5 (Marvel, 2013)' }, /* check */
    'images/champion-images/costumes/the-winter-soldier(captain-america).jpg': { artist: 'Alex Ross', work: 'Captain America (Vol. 5) #34 variant cover (Marvel, 2008)' }, /* check */
    'images/champion-images/costumes/the-winter-soldier(cinematic).jpg': { kind: 'screenshot', source: 'Captain America: The Winter Soldier', owner: '\u00a9 Marvel Studios, 2014', work: 'film still' },
    'images/champion-images/costumes/the-winter-soldier(retro).jpg': { artists: [{ name: 'Mark Bagley' }, { name: 'Andy Lanning', role: 'inks' }], work: 'Captain America and Bucky #620 variant cover (Marvel, 2011)' }, /* check */
    'images/champion-images/costumes/the-winter-soldier(rivals).jpg': MARVEL_RIVALS,
    'images/champion-images/costumes/thor(king).jpg':               { artist: 'Dan Brereton', work: 'Thor (Vol. 2) #60 cover (Marvel, 2003)' },
    'images/champion-images/costumes/thor(power-cosmic).jpg':       { artists: [{ name: 'Nic Klein' }, { name: 'Matthew Wilson', role: 'colors' }], work: 'Thor (2020) #1 (Marvel)' },
    'images/champion-images/costumes/thor(ultimate).jpg':           { artists: [{ name: 'Carlos Pacheco' }, { name: 'Dexter Vines', role: 'inks' }, { name: 'Frank D\'Armata & Edgar Delgado', role: 'colors' }], work: 'Ultimate Comics: Thor #1 cover (Marvel, 2010)' }, /* check */
    'images/champion-images/costumes/thor(war-of-the-realms).jpg':  { artists: [{ name: 'Russell Dauterman' }, { name: 'Matthew Wilson', role: 'colors' }], work: 'War of the Realms #6 (Marvel, 2019)' },
    'images/champion-images/costumes/vegeta(retro).jpg':            as(DB_ANIME, { kind: 'screenshot', work: 'Saiyan Saga' }),
    'images/champion-images/costumes/vegeta(tattered).jpg':         { artist: 'Akira Toriyama', work: 'Dragon Ball ch. 239, \u201cThe Worn-Out Warriors\u201d (Full Color edition)' },
    'images/champion-images/costumes/wolverine(casual).jpg':        { artist: 'Glen Angus', work: 'Marvel: Ultimate Alliance loading screen (Raven Software, 2006)' },
    'images/champion-images/costumes/wolverine(classic).jpg':       { artists: [{ name: 'Adam Kubert' }, { name: 'Frank Martin', role: 'colors' }], work: 'Wolverine #2 cover (Marvel, 2020)' },
    'images/champion-images/costumes/wonder-woman(retro).jpg':      { artist: 'Stanley \u201cArtgerm\u201d Lau', work: 'New History of the DC Universe #1 variant cover (DC, 2025)' },
    'images/champion-images/costumes/wonder-woman(war).jpg':        { artist: 'Mattia De Iulis', url: 'https://x.com/MattiaIulis', work: 'Absolute Wonder Woman #17 variant cover (DC)' },

    /* ---------- Summons ---------- */
    'images/summon-images/boom-tube.jpg':            { kind: 'screenshot', source: 'Superman: The Animated Series', owner: '\u00a9 Warner Bros.', work: '\u201cApokolips\u2026 Now!\u201d' },
    'images/summon-images/dark-rider.jpg':           { artist: 'raseinn', url: 'https://www.deviantart.com/raseinn' }, /* check */
    'images/summon-images/frieza-force-soldier.jpg': as(DB_ANIME, { kind: 'screenshot', source: 'Dragon Ball Z: Resurrection \u2018F\u2019', work: 'film (2015)' }),
    'images/summon-images/hover-pod.jpg':            as(DB_ANIME, { kind: 'screenshot', source: 'Dragon Ball Super', work: 'episode 131' }),
    'images/summon-images/loki-clones.jpg':          { artists: [{ name: 'Doug Braithwaite' }, { name: 'Diego Rodriguez', role: 'colors' }], work: 'Marvel Comics #1000, \u201cThe Journey\u201d (Marvel, 2019)' },
    'images/summon-images/nagini.jpg':               as(WIZARDING_WORLD, { work: 'Deathly Hallows \u2013 Part 2 promo render' }),
    'images/summon-images/speedster-afterimage.jpg': { artists: [{ name: 'Carmine Infantino' }, { name: 'Joe Giella', role: 'inks' }], work: 'The Flash (Vol. 1), Silver Age (DC)' }, /* check */

    /* ---------- Enemies ---------- */
    'images/enemy-images/the-pirate.jpg':               BACKROOMS,

    /* ---------- Unplayable characters ---------- */
    'images/unplayable-characters-images/argus-filch.jpg':   { artist: 'Varun Nair', work: '\u201cArgus Filch \u2013 Harry Potter Character Design\u201d (Behance)' },
    'images/unplayable-characters-images/madam-hooch.jpg':   { artist: 'WhiteElzora', url: 'https://www.deviantart.com/whiteelzora' },
    'images/unplayable-characters-images/madam-malkin.jpg':  { kind: 'official', source: 'J.K. Rowling\u2019s official website', work: 'art by Lightmaker (2004\u201311)' },
    'images/unplayable-characters-images/moaning-myrtle.jpg': { artist: 'Vladislav Pantic' },
    'images/unplayable-characters-images/ronan.jpg':         { artist: 'Sara Contreras', aka: 'YunaXD', work: '\u201cShompalhue\u201d, Mitos y Leyendas card art (2018)' },

    /* ---------- Battlefields ---------- */
    'images/battlefields/ace-chemicals.jpg':      { artist: 'Gray Rogers', work: 'Batman: The Enemy Within concept art (Telltale)' },
    'images/battlefields/brooklyn-rooftops.jpg':  { kind: 'photo', source: 'Waverly Terrace (503DTLA)', work: 'venue listing photo' }, /* check */
    'images/battlefields/the-spark.jpg':          { kind: 'screenshot', source: 'Super Smash Bros. Ultimate', url: 'https://www.smashbros.com/', owner: '\u00a9 Nintendo / HAL Laboratory, Inc.', work: 'Final Destination stage background' },
    'images/battlefields/the-backrooms.jpg':      { kind: 'photo', source: 'the original Backrooms photo', work: 'Oshkosh, Wisconsin (2002); photographer reportedly Bill Magritz Sr.' }, /* check */

    /* ---------- Archive banners ---------- */
    'images/lore/banners/the-deathly-hallows.jpg': { artist: 'Kazu Kibuishi', work: 'Harry Potter and the Deathly Hallows cover (Scholastic, 2013)' },

    /* ---------- Artifacts ---------- */
    'images/artifact-images/arc-reactor.png':            { artist: 'u/Boysauce7777', url: 'https://www.reddit.com/user/Boysauce7777', work: '3D render' }, /* check */
    'images/artifact-images/aunt-mays-wheat-cakes.png':  { kind: 'photo', source: 'America\u2019s Test Kitchen', work: 'Wheat Berry Pancakes' },
    'images/artifact-images/avengers-id-card.png':       { kind: 'official', source: 'Marvel Mystic Mayhem', owner: '\u00a9 MARVEL / NetEase Games' },
    'images/artifact-images/bat-signal.png':             { kind: 'official', source: 'VeVe', owner: '\u00a9 DC', work: 'DC Gallery \u201cBat-Signal\u201d digital collectible (2022)' },
    'images/artifact-images/batarang.png':               FORTNITE_ITEM,
    'images/artifact-images/binoculars.png':             { kind: 'photo', source: 'Bushnell', work: 'product photo' },
    'images/artifact-images/burglars-calling-card.png':  as(FORTNITE_ITEM, { work: 'Calling Card back bling' }),
    'images/artifact-images/captain-americas-shield.png': { kind: 'official', source: 'Captain America: The First Avenger', owner: '\u00a9 Marvel Studios, 2011', work: 'USO shield prop' },
    'images/artifact-images/daily-bugle-front-page.png': { kind: 'official', source: 'Spider-Man (2002)', owner: '\u00a9 Columbia Pictures / Sony', work: 'prop newspaper' },
    'images/artifact-images/fluffy-unicorn.png':         { kind: 'photo', source: 'Aurora World', work: 'product photo' },
    'images/artifact-images/gauze.png':                  { kind: 'photo', source: 'DeRoyal / Medline', work: 'product photo' },
    'images/artifact-images/kevlar-vest.png':            { kind: 'photo', source: 'RTS Tactical', work: 'product photo' },
    'images/artifact-images/korins-senzu-pouch.png':     { artist: 'heIIsing', work: 'Roblox \u201cSenzu Beans\u201d accessory (from the Dragon Ball FighterZ model)' }, /* check */
    'images/artifact-images/lock-pick-set.png':          { kind: 'photo', source: 'product photo', work: 'jackknife lock pick set' },
    'images/artifact-images/medical-supplies.png':       { kind: 'photo', source: '5.11 Tactical', work: 'product photo' },
    'images/artifact-images/mother-box.png':             { kind: 'photo', source: 'fan-made 3D-printed replica', work: 'Human Mother Box (Justice League)' }, /* check */
    'images/artifact-images/photography-camera.png':     { kind: 'photo', source: 'Hasselblad', work: 'product photo' },
    'images/artifact-images/police-badge.png':           { kind: 'photo', source: 'Smith & Warren', work: 'product photo' },
    'images/artifact-images/prowlers-glove.png':         { artist: 'Givewave Studios', work: 'Prowler EVA foam prop' },
    'images/artifact-images/radioactive-spider.png':     { artist: 'GMG616', url: 'https://www.deviantart.com/gmg616', work: 'render of Joey Vazquez\u2019s concept art (Your Friendly Neighborhood Spider-Man)' },
    'images/artifact-images/reinforced-gloves.png':      { kind: 'photo', source: 'SPETTON / Spearfishing World', work: 'product photo' },
    'images/artifact-images/reserve-ammo.png':           { kind: 'photo', source: 'Bear Creek Ballistics', work: 'product photo' },
    'images/artifact-images/running-shoes.png':          { kind: 'photo', source: 'Allbirds', work: 'product photo' },
    'images/artifact-images/saiyan-battle-armor.png':    { artist: 'jphelps23', url: 'https://www.deviantart.com/jphelps23' },
    'images/artifact-images/scouter.png':                { artist: 'Mattias Hellberg', work: 'Dragon Ball Scouter 3D model (Thangs)' },
    'images/artifact-images/signal-watch.png':           { kind: 'photo', source: 'Filippo Loreti x DC', work: 'product photo' },
    'images/artifact-images/stormbreaker.png':           { kind: 'official', source: 'Marvel Snap', owner: '\u00a9 MARVEL / Second Dinner', work: 'card art' },
    'images/artifact-images/sunglasses.png':             { kind: 'photo', source: 'BEX Sunglasses', work: 'product photo' },
    'images/artifact-images/tesseract.png':              { kind: 'official', source: 'VeVe', owner: '\u00a9 MARVEL', work: '\u201cTesseract\u201d digital collectible (2022)' },
    'images/artifact-images/turtle-shell.png':           { artist: 'BestBunny', work: 'Roblox \u201cMaster Roshi Turtle Shell\u201d accessory' }, /* check */
    'images/artifact-images/utility-belt.png':           { artist: 'Brad A. Yoo', aka: 'ReznorsRage', url: 'https://sketchfab.com/BradYoo', work: 'Batbelt, Team Fortress 2 Workshop item' },
    'images/artifact-images/wanted-poster.png':          { artist: 'Roman Sigaev', aka: 'zoom-zoom', work: 'stock image (iStock / Shutterstock)' }, /* check */
    'images/artifact-images/watchtower-teleporter.png':  { artist: 'anarres', url: 'https://openclipart.org', work: '\u201cTeleporter\u201d (Openclipart, public domain)' }, /* check */

    /* ---------- Items ---------- */
    'images/item-images/chaos-emerald.jpg':      { artist: 'Banjo2015', url: 'https://www.deviantart.com/banjo2015' }, /* check */
    'images/item-images/chemical-canister.png':  { kind: 'photo', source: 'Accutech Labels', work: 'blog graphic' },
    'images/item-images/explosive-gel.png':      { artist: 'Shrikant Kokate', work: 'Batman Arkham Series \u2013 Explosive Gel Gun (ArtStation)' },
    'images/item-images/firework.png':           { kind: 'official', source: 'Minecraft', owner: '\u00a9 Mojang Studios', work: 'firework rocket texture by Jasper \u201cJAPPA\u201d Boerstra' },
    'images/item-images/medkit.png':             { kind: 'photo', source: 'Marsupial Gear', work: 'product photo' },
    'images/item-images/senzu-bean.png':         { artist: 'Forever-DB', url: 'https://www.deviantart.com/forever-db', work: 'render of the Dokkan Battle Senzu Bean' }, /* check */
    'images/item-images/smoke-grenade.png':      { kind: 'official', source: 'Rust', owner: '\u00a9 Facepunch Studios', work: 'smoke grenade icon' },

    /* ---------- Obstacles ---------- */
    'images/obstacles/backrooms-chair.png':       { kind: 'screenshot', source: 'The Backrooms (Found Footage)', work: 'short film by Kane Parsons (2022)' },
    'images/obstacles/backrooms-door.png':        BACKROOMS,
    'images/obstacles/backrooms-half-wall.jpg':   BACKROOMS,
    'images/obstacles/backrooms-wall.jpg':        { kind: 'photo', source: 'the original Backrooms photo', work: 'wallpaper detail' },
    'images/obstacles/chemical-drum.jpg':         { artist: 'Gray Rogers', work: 'Batman: The Enemy Within concept art (Telltale)' },
    'images/obstacles/couches.jpg':               as(BACKROOMS, { kind: 'photo', work: 'behind-the-scenes set photo' }), /* check */
    'images/obstacles/false-exterior.png':        BACKROOMS,
    'images/obstacles/flood-control-console.jpg': { artist: 'Ronan Mahon', work: 'Batman: Arkham Knight, Ace Chemicals mixing chamber' },
    'images/obstacles/hazmat-locker.jpg':         { artist: 'Paulo Rodrigues', work: 'Lethal Company reimagining concept art (ArtStation, 2024)' }, /* check */
    'images/obstacles/inverted-stop-sign.png':    BACKROOMS,
    'images/obstacles/ladder.jpg':                { kind: 'photo', source: 'Parker House Furniture', work: 'product photo' },
    'images/obstacles/mixing-reactor.jpg':        { artist: 'Ronan Mahon', work: 'Batman: Arkham Knight, Ace Chemicals mixing chamber' },
    'images/obstacles/pigeon-coop.jpg':           { kind: 'photo', source: 'The Martha Stewart Blog', work: 'Duke Riley\u2019s Loft #3, Brooklyn Navy Yard' },
    'images/obstacles/pile-of-furniture.jpg':     BACKROOMS,
    'images/obstacles/rotating-gantry.jpg':       { kind: 'screenshot', source: 'Batman: Arkham Knight', owner: '\u00a9 Warner Bros. Games / Rocksteady, 2015' },
    'images/obstacles/storage-silo.jpg':          { artist: 'Ryan Rude', work: 'DC Universe Online, Ace Chemicals props' }, /* check */
    'images/obstacles/the-great-vat.jpg':         { kind: 'screenshot', source: 'Gotham', owner: '\u00a9 Warner Bros. Television / FOX', work: 'S5E7 \u201cAce Chemicals\u201d (2019)' },
    'images/obstacles/water-tower.jpg':           { kind: 'photo', source: 'Gary Heller', work: '\u201cNew York water tower 1\u201d' },

  };

  /* =====================================================================
     IMAGE_CREDIT — the one credit formatter
       IMAGE_CREDIT.html(pathOrEntry, opts) → one line of credit markup
         opts.bare  – leave out "Art by" (a slot already labelled "Artist")
         opts.none  – extra class for the "Artist uncredited" span
       IMAGE_CREDIT.get(path)  → the entry, normalized, or null
       IMAGE_CREDIT.fill(root) → fills every [data-credit-for="images/…"]
         (data-credit-style="bare" for bare; data-credit-none="class")
     Markup: names are <a> (with a url) or <span class="cr-n">; the work is
     <span class="cr-w">; "Artist uncredited" is <span class="cr-none">,
     "Artist unknown" is <span class="cr-unknown">.
     Runs on load and again on every Archive page swap (archive:page).
     ===================================================================== */
  var ROLE = { pencils: 'pencils by', inks: 'inks by', colors: 'colors by', letters: 'letters by' };
  var LABEL = { official: 'Official art:', screenshot: 'Screenshot:', photo: 'Photo:', logo: 'Logo:' };
  var PLATFORMS = [
    [/(^|\.)(x|twitter)\.com$/, 'X'], [/(^|\.)instagram\.com$/, 'Instagram'], [/(^|\.)deviantart\.com$/, 'DeviantArt'],
    [/(^|\.)tumblr\.com$/, 'Tumblr'], [/(^|\.)reddit\.com$/, 'Reddit'], [/(^|\.)newgrounds\.com$/, 'Newgrounds'],
    [/(^|\.)fandom\.com$/, 'DC Fandom'], [/(^|\.)artstation\.com$/, 'ArtStation'], [/(^|\.)pixiv\.net$/, 'pixiv']
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function platform(url) {
    var host = '';
    try { host = new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; }
    for (var i = 0; i < PLATFORMS.length; i++) if (PLATFORMS[i][0].test(host)) return PLATFORMS[i][1];
    return '';
  }
  /* any entry shape (including older ones) → { kind, artists, source, url, owner, work } */
  function norm(c) {
    if (!c) return null;
    var kind = c.kind || (c.unknown ? 'unknown' : c.photo ? 'photo' : c.source ? 'official' : 'art');
    var artists = c.artists || (c.artist ? [{ name: c.artist, url: c.url, aka: c.aka }] : []);
    return { kind: kind, artists: artists, source: c.source || c.photo || '', url: c.url || '', owner: c.owner || '', work: c.work || c.note || '' };
  }
  function name(text, url, tip) {
    var t = tip ? ' title="' + esc(tip) + '"' : '';
    return url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener"' + t + '>' + esc(text) + '</a>'
               : '<span class="cr-n"' + t + '>' + esc(text) + '</span>';
  }
  function artistTip(a) {
    var p = a.url ? platform(a.url) : '';
    return [a.aka, p ? 'on ' + p : ''].filter(Boolean).join(' \u00b7 ');
  }
  function html(x, opts) {
    opts = opts || {};
    var c = norm(typeof x === 'string' ? CREDITS[x] : x);
    if (!c) return '<span class="cr-none' + (opts.none ? ' ' + esc(opts.none) : '') + '">Artist uncredited</span>';
    var out;
    if (c.kind === 'unknown') out = '<span class="cr-unknown">Artist unknown</span>';
    else if (c.kind === 'art') {
      var lead = [], roles = [];
      c.artists.forEach(function (a, i) {
        var m = name(a.name, a.url, artistTip(a));
        if (i === 0 || !ROLE[a.role]) lead.push(m); else roles.push(ROLE[a.role] + ' ' + m);
      });
      out = (opts.bare ? '' : 'Art by ') + lead.join(' &amp; ') + (roles.length ? ', ' + roles.join(', ') : '');
    } else out = (LABEL[c.kind] || LABEL.official) + ' ' + name(c.source, c.url, c.owner);
    return out + (c.work ? ' &middot; <span class="cr-w">' + esc(c.work) + '</span>' : '');
  }
  function fill(root) {
    var els = (root || document).querySelectorAll('[data-credit-for]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      el.innerHTML = html(el.getAttribute('data-credit-for'), {
        bare: el.getAttribute('data-credit-style') === 'bare',
        none: el.getAttribute('data-credit-none') || 'none'
      });
    }
  }
  window.IMAGE_CREDIT = { html: html, get: function (path) { return norm(CREDITS[path]); }, fill: fill };

  if (typeof document !== 'undefined' && document.addEventListener) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { fill(); });
    else fill();
    document.addEventListener('archive:page', function () { fill(); });
  }
})();
