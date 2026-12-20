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

  var CREDITS = window.IMAGE_CREDITS = {

    /* ---------- Memory art ---------- */
    'images/lore/banners/memories/uncomfortable-resemblance.jpg': { artist: '@Sachi_Hwa',     url: 'https://x.com/Sachi_Hwa' },
    'images/lore/banners/memories/drawing-the-line.jpg':          { artist: '@Sachi_Hwa',     url: 'https://x.com/Sachi_Hwa' },
    'images/lore/banners/memories/an-unexpected-rejection.jpg':   { artist: '@Sachi_Hwa',     url: 'https://x.com/Sachi_Hwa' },
    'images/lore/banners/memories/first-flight.jpg':              { artist: '@Sachi_Hwa',     url: 'https://x.com/Sachi_Hwa' },
    'images/lore/banners/memories/detention.jpg': { artist: '@otonashi_Art', url: 'https://x.com/otonashi_Art' },
    'images/lore/banners/memories/endless-apologies.jpg': { artist: '@matsuudesu', url: 'https://x.com/matsuudesu' },
    'images/lore/banners/memories/hold-me-close.jpg': { artist: '@Patricckk0', url: 'https://x.com/Patricckk0' },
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

    /* ---------- Story banners ---------- */
    'images/lore/banners/the-philosophers-stone.jpg':                { artist: 'Jim Kay',        url: 'https://www.creepyscrawlers.com' },
    'images/lore/banners/the-chamber-of-secrets.jpg':             { artist: 'Jonny Duddle',   url: 'https://www.arenaillustration.com/artists/jonny-duddle/' },
    'images/lore/banners/the-prisoner-of-azkaban.jpg':            { artist: 'Jonny Duddle',   url: 'https://www.arenaillustration.com/artists/jonny-duddle/' },
    'images/lore/banners/the-goblet-of-fire.jpg':                 { artist: 'Jonny Duddle',   url: 'https://www.arenaillustration.com/artists/jonny-duddle/' },
    'images/lore/banners/the-order-of-the-phoenix.jpg':           { artist: 'Mary GrandPr\u00e9', url: 'https://www.marygrandpre.com' },
    'images/lore/banners/the-half-blood-prince.jpg':              { artist: 'Mary GrandPr\u00e9', url: 'https://www.marygrandpre.com' },
    /* (Deathly Hallows banner not credited yet) */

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
    'images/lore/wiki/ada-khumalo.jpg':                                     as(HOGWARTS_LEGACY, { kind: 'screenshot', work: 'character creator' }),
    'images/champion-images/duplicity-magnaloid.jpg': as(HOGWARTS_LEGACY, { kind: 'screenshot', work: 'character creator' }),
    'images/champion-images/costumes/duplicity-magnaloid(classic).jpg': as(HOGWARTS_LEGACY, { kind: 'screenshot', work: 'character creator' }),
    'images/champion-images/costumes/duplicity-magnaloid(first-year).jpg': as(HOGWARTS_LEGACY, { kind: 'screenshot', work: 'character creator' }),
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
    'images/lore/wiki/first-outing.jpg':                  { artists: [{ name: 'John Byrne', url: 'https://dc.fandom.com/wiki/Category:John_Byrne/Penciler_Images' }, { name: 'Dick Giordano', role: 'inks', url: 'https://dc.fandom.com/wiki/Category:Dick_Giordano/Inker_Images' }, { name: 'Tom Ziuko', role: 'colors', url: 'https://dc.fandom.com/wiki/Category:Tom_Ziuko/Colorist_Images' }], work: 'The Man of Steel #1 (DC, 1986)' },
    'images/lore/wiki/the-daily-planet-tower.jpg':        { artists: [{ name: 'Lee Weeks', url: 'https://dc.fandom.com/wiki/Category:Lee_Weeks/Penciler_Images' }, { name: 'Elizabeth Breitweiser', role: 'colors', url: 'https://dc.fandom.com/wiki/Category:Elizabeth_Breitweiser/Colorist_Images' }] },
    'images/lore/wiki/lexcorp-lex.jpg':                   { artists: [{ name: 'David Finch', url: 'https://dc.fandom.com/wiki/Category:David_Finch/Penciler_Images' }, { name: 'Joe Weems', role: 'inks', url: 'https://dc.fandom.com/wiki/Category:Joe_Weems/Inker_Images' }, { name: 'Peter Steigerwald', role: 'colors', url: 'https://dc.fandom.com/wiki/Category:Peter_Steigerwald/Colorist_Images' }] },
    'images/lore/wiki/the-daily-planet-staff.jpg':        { artists: [{ name: 'Clay Mann', url: 'https://dc.fandom.com/wiki/Category:Clay_Mann/Penciler_Images' }] },
    'images/lore/wiki/the-fortress-of-solitude.jpg':      { artists: [{ name: 'Steve Beach', url: 'https://dc.fandom.com/wiki/Category:Steve_Beach/Cover_Artist_Images' }] },

    /* ---------- Archive backdrops (lore/data/ambience.js) ---------- */
    'images/backdrops/wizarding-world.webp':                                as(HOGWARTS_LEGACY, { kind: 'screenshot' }),
    'images/backdrops/multiversal.webp':                                    { artist: 'George P\u00e9rez', work: 'JLA/Avengers (DC/Marvel, 2003)' },
    'images/backdrops/marvel.webp':                                         { artists: [{ name: 'Mark Bagley' }, { name: 'Scott Hanna', role: 'inks' }, { name: 'Justin Ponsor', role: 'colors' }], work: 'Ultimate End #1 (Marvel)' },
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
    'images/champion-images/jimmy.jpg': { kind: 'unknown' },
    'images/lore/icons/electric-and-constant-icon.jpg':                   MOUTHWASHING,
    'images/lore/logos/halloween.png':                                       { artist: 'Bob Gleason', work: 'Halloween (1978) poster art' },

    /* ---------- Battlefield images (library tiles in lore/data/ambience.js) ---------- */
    'images/battlefields/pym-labs.jpg':                                      { artists: [{ name: 'Elsa Charretier' }, { name: 'Ian Herring', role: 'colors' }], work: 'The Unstoppable Wasp #8 cover (Marvel, 2017)' },

    /* Drunken Goddess Reflux official art (2026-12-11) */
    'images/champion-images/femme-soule.jpg':                   DGR,
    'images/champion-images/transformations/femme-soule(drunk).jpg': DGR,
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
