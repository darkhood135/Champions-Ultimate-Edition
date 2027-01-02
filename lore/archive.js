/* =====================================================================
   THE ARCHIVE — shared script for every Lore wiki page
   Needs: data/archive-index.js loaded first.
   Page setup:
     <html data-root="../../../">           path back to the site root
     <body data-page="<index id>">          the current page's index id
   ===================================================================== */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* ROOT and PAGE are re-read by init() on every page, including pages
     swapped in by archive-shell.js (seamless navigation). */
  var ROOT = '';
  var IDX = window.ARCHIVE_INDEX || { universes: [], pages: [] };
  var PAGE = '';

  /* document/window listeners go through on(): they are dropped by teardown()
     so a swapped-in page never stacks duplicates. */
  var CTRL = null;
  function on(target, type, fn, opts) {
    var o = (opts && typeof opts === 'object') ? Object.assign({}, opts) : { capture: !!opts };
    if (CTRL) o.signal = CTRL.signal;
    target.addEventListener(type, fn, o);
  }
  /* go to another page: through the shell when it is running, else a normal load */
  function nav(url) {
    if (window.ArchiveShell && window.ArchiveShell.go) window.ArchiveShell.go(url);
    else location.href = url;
  }

  var byId = {};
  IDX.universes.forEach(function (u) { u.type = 'universe'; byId[u.id] = u; });
  IDX.pages.forEach(function (p) { byId[p.id] = p; });

  var TYPE_LABEL = {
    universe: 'Universe', portal: 'Portal', category: 'Category', library: 'Library', event: 'Event',
    story: 'Story', character: 'Character', relationship: 'Relationship', location: 'Location', faction: 'Faction',
    object: 'Object', ability: 'Ability', system: 'System', memory: 'Memory', tool: 'Tool'
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function href(e) { return ROOT + e.path; }
  function exists(e) { return e && e.status !== 'planned'; }
  function uniTitle(id) { return byId[id] ? byId[id].title : ''; }

  /* <a> for an index entry: real link, or a red link if not built */
  function linkHTML(id, text, extraClass) {
    var e = byId[id];
    var label = esc(text || (e ? e.title : id));
    var cls = extraClass ? ' ' + extraClass : '';
    if (exists(e)) return '<a class="' + cls.trim() + '" href="' + href(e) + '">' + label + '</a>';
    /* placeholders with a blurb get a hover card instead of the tooltip */
    if (e && e.blurb) return '<a class="ax-red' + cls + '" data-link="' + esc(id) + '" aria-disabled="true">' + label + '</a>';
    return '<a class="ax-red' + cls + '" title="Not written yet" aria-disabled="true">' + label + '</a>';
  }

  /* ------------------------------------------------------------------
     Header
     ------------------------------------------------------------------ */
  function menuItem(e, opts) {
    opts = opts || {};
    var sw = opts.swatch ? '<span class="sw" style="background:' + opts.swatch + '"></span>' : '';
    if (exists(e)) return '<a href="' + href(e) + '">' + sw + esc(e.title) + '</a>';
    return '<span class="ax-menu-dead" title="Not built yet">' + sw + esc(e.title) + '<span class="note">soon</span></span>';
  }
  function navLink(id, label) {
    var e = byId[id];
    if (exists(e)) return '<div class="ax-nav-item"><a class="ax-nav-btn" href="' + href(e) + '">' + label + '</a></div>';
    return '<div class="ax-nav-item"><span class="ax-nav-btn" title="Not built yet" style="cursor:default;opacity:.55">' + label + '</span></div>';
  }

  function renderHeader() {
    var slot = document.getElementById('ax-header');
    if (!slot) return;
    var cur = byId[PAGE] || {};

    var apart = '<div class="ax-menu-label">Portal</div>' + menuItem(byId['worlds-apart']) +
      '<hr><div class="ax-menu-label">Universes</div>' +
      IDX.universes.map(function (u) { return menuItem(u, { swatch: u.color }); }).join('');

    var entwined = '<div class="ax-menu-label">Portal</div>' + menuItem(byId['worlds-entwined']) +
      '<hr><div class="ax-menu-label">Events</div>' +
      IDX.pages.filter(function (p) { return p.type === 'event' && p.half === 'entwined'; }).map(function (p) { return menuItem(p); }).join('') +
      '<hr><div class="ax-menu-label">Story</div>' +
      entwinedStories().map(function (p) {
        return exists(p) ? menuItem(p) : '<span class="ax-menu-dead">' + esc(p.title) + '<span class="note">being written</span></span>';
      }).join('');

    var explore = menuItem(byId['power-rankings']) + menuItem(byId['categories']) + menuItem(byId['characters']) + menuItem(byId['memories']) +
      '<hr><a href="#" data-random>Random article</a>';

    var inApart = cur.half === 'apart';
    var inEntwined = cur.half === 'entwined';

    slot.outerHTML =
      '<div class="ax-sitebar"><div class="ax-sitebar-inner">' +
        '<a href="' + ROOT + 'index.html">&larr; Champions Ultimate Edition</a>' +
        '<span>The Archive &middot; Lore wiki</span>' +
      '</div></div>' +
      '<header class="ax-header"><div class="ax-header-inner">' +
        '<a class="ax-wordmark" href="' + href(byId['the-archive']) + '"><span class="k">Champions Lore</span><span class="w">The Archive</span></a>' +
        '<nav class="ax-nav">' +
          '<div class="ax-nav-item"><button class="ax-nav-btn' + (inApart ? ' is-apart' : '') + '">Worlds Apart <span class="chev">&#9662;</span></button><div class="ax-menu">' + apart + '</div></div>' +
          '<div class="ax-nav-item"><button class="ax-nav-btn"' + (inEntwined ? ' style="border-bottom-color:var(--entwined)"' : '') + '><span class="dot" style="background:var(--entwined)"></span>Worlds Entwined <span class="chev">&#9662;</span></button><div class="ax-menu">' + entwined + '</div></div>' +
          navLink('characters', 'Characters') +
          navLink('memories', 'Memories') +
          '<div class="ax-nav-item"><button class="ax-nav-btn">Explore <span class="chev">&#9662;</span></button><div class="ax-menu">' + explore + '</div></div>' +
        '</nav>' +
        '<div class="ax-search"><span class="ico">&#9906;</span>' +
          '<input type="search" placeholder="Search the Archive" aria-label="Search the Archive" autocomplete="off">' +
          '<div class="ax-search-results" role="listbox"></div></div>' +
      '</div></header>';

    /* dropdowns: click to toggle (touch), hover works via CSS */
    document.querySelectorAll('.ax-nav-item > button').forEach(function (b) {
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var item = b.parentElement, was = item.classList.contains('open');
        document.querySelectorAll('.ax-nav-item.open').forEach(function (o) { o.classList.remove('open'); });
        if (!was) item.classList.add('open');
      });
    });
    on(document, 'click', function () {
      document.querySelectorAll('.ax-nav-item.open').forEach(function (o) { o.classList.remove('open'); });
    });

    document.querySelectorAll('[data-random]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        var pool = IDX.pages.filter(function (p) { return exists(p) && p.id !== PAGE && ['portal', 'category', 'library', 'tool'].indexOf(p.type) < 0; });
        if (pool.length) nav(href(pool[Math.floor(Math.random() * pool.length)]));
      });
    });

    initSearch();
  }

  /* ------------------------------------------------------------------
     Search
     ------------------------------------------------------------------ */
  function initSearch() {
    var input = document.querySelector('.ax-search input');
    var box = document.querySelector('.ax-search-results');
    if (!input) return;
    var all = IDX.universes.concat(IDX.pages);
    var active = -1;

    function render(q) {
      q = q.trim().toLowerCase();
      if (!q) { box.classList.remove('show'); return; }
      var hits = all.filter(function (e) {
        return (e.title + ' ' + (e.aliases || []).join(' ')).toLowerCase().indexOf(q) !== -1;
      }).sort(function (a, b) {
        var as = a.title.toLowerCase().indexOf(q) === 0 ? 0 : 1, bs = b.title.toLowerCase().indexOf(q) === 0 ? 0 : 1;
        return as - bs || (exists(b) - exists(a)) || a.title.localeCompare(b.title);
      }).slice(0, 12);
      active = -1;
      if (!hits.length) { box.innerHTML = '<div class="ax-sr-empty">No pages match &ldquo;' + esc(q) + '&rdquo;.</div>'; box.classList.add('show'); return; }
      box.innerHTML = hits.map(function (e) {
        var sub = [];
        if (e.universe) sub.push(uniTitle(e.universe));
        if (e.type === 'memory' && e.anchor) sub.push(uniTitle(e.anchor) + '’s Memory');
        if (!exists(e)) sub.push('not written yet');
        var inner = '<span><span class="t">' + esc(e.title) + '</span>' + (sub.length ? '<br><span class="s">' + esc(sub.join(' · ')) + '</span>' : '') + '</span>' +
          '<span class="tag">' + (TYPE_LABEL[e.type] || '') + '</span>';
        return exists(e) ? '<a class="ax-sr" href="' + href(e) + '">' + inner + '</a>'
                         : '<div class="ax-sr is-red">' + inner + '</div>';
      }).join('');
      box.classList.add('show');
    }
    input.addEventListener('input', function () { render(input.value); });
    input.addEventListener('focus', function () { if (input.value) render(input.value); });
    input.addEventListener('keydown', function (ev) {
      var rows = box.querySelectorAll('a.ax-sr');
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (!rows.length) return;
        active = (active + (ev.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
        rows.forEach(function (r, i) { r.classList.toggle('active', i === active); });
      } else if (ev.key === 'Enter') {
        var go = rows[active >= 0 ? active : 0];
        if (go) nav(go.getAttribute('href'));
      } else if (ev.key === 'Escape') { box.classList.remove('show'); input.blur(); }
    });
    on(document, 'click', function (ev) { if (!ev.target.closest('.ax-search')) box.classList.remove('show'); });
  }

  /* ------------------------------------------------------------------
     Auto-links:  <a data-link="harry-potter"></a>
     ------------------------------------------------------------------ */
  function resolveLinks(root) {
    (root || document).querySelectorAll('[data-link]').forEach(function (el) {
      var id = el.getAttribute('data-link'), e = byId[id];
      if (!el.textContent.trim()) el.textContent = e ? e.title : id;
      if (el.classList.contains('mem-link')) {
        if (e) {
          el.setAttribute('href', href(e));
          el.setAttribute('data-mem', (e.anchor ? uniTitle(e.anchor) + ' ' : '') + (e.bond ? 'Bond Story: ' : 'Memory: ') + e.title);
        }
        return;
      }
      if (exists(e)) { el.setAttribute('href', href(e)); el.classList.remove('ax-red'); }
      else { el.removeAttribute('href'); el.classList.add('ax-red'); if (!(e && e.blurb)) el.setAttribute('title', 'Not written yet'); }
    });
  }

  /* inline Memory link: first tap on touch shows the tooltip, second follows */
  function initMemLinks() {
    var lastTouch = false;
    on(document, 'pointerdown', function (e) { lastTouch = e.pointerType === 'touch'; }, true);
    document.querySelectorAll('.mem-link').forEach(function (el) {
      el.setAttribute('tabindex', '0');
      el.addEventListener('click', function (e) {
        if (lastTouch && !el.classList.contains('is-open')) {
          e.preventDefault();
          document.querySelectorAll('.mem-link.is-open').forEach(function (o) { o.classList.remove('is-open'); });
          el.classList.add('is-open');
        }
      });
    });
    on(document, 'pointerdown', function (e) {
      if (!e.target.closest('.mem-link')) document.querySelectorAll('.mem-link.is-open').forEach(function (o) { o.classList.remove('is-open'); });
    });
  }

  /* ------------------------------------------------------------------
     Tabs
     ------------------------------------------------------------------ */
  function initTabs() {
    var tabs = document.querySelectorAll('.ax-tab');
    if (!tabs.length) return;
    function show(id, push) {
      var ok = false;
      tabs.forEach(function (t) { var on = t.getAttribute('data-tab') === id; t.classList.toggle('active', on); if (on) ok = true; });
      if (!ok) return false;
      document.querySelectorAll('.ax-panel').forEach(function (p) { p.classList.toggle('active', p.id === id); });
      if (push) history.replaceState(null, '', '#' + id);
      return true;
    }
    tabs.forEach(function (t) { t.addEventListener('click', function () { show(t.getAttribute('data-tab'), true); }); });
    var h = location.hash.slice(1);
    if (!(h && show(h))) {
      show(tabs[0].getAttribute('data-tab'));
      /* hash pointing at a heading inside the first panel still scrolls normally */
    }
    /* links like <a href="#memories" data-tab-link> switch tabs */
    document.querySelectorAll('[data-tab-link]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        var id = a.getAttribute('href').slice(1);
        if (show(id, true)) { ev.preventDefault(); window.scrollTo({ top: document.querySelector('.ax-tabs').offsetTop - 70, behavior: 'smooth' }); }
      });
    });
  }

  /* ------------------------------------------------------------------
     Table of contents:  <nav class="ax-toc" data-toc="story"></nav>
     ------------------------------------------------------------------ */
  function slug(s) { return s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function initTOC() {
    document.querySelectorAll('[data-toc]').forEach(function (toc) {
      var scope = document.getElementById(toc.getAttribute('data-toc')) || document;
      var heads = scope.querySelectorAll('.ax-article h2, .ax-article h3, .ax-article h4');
      var root = { level: 1, kids: [] }, stack = [root];
      heads.forEach(function (h) {
        if (h.hasAttribute('data-no-toc') || h.closest('.ax-appear')) return;
        if (!h.id) h.id = slug(h.textContent);
        var lvl = +h.tagName.charAt(1), node = { level: lvl, h: h, kids: [] };
        while (stack.length > 1 && stack[stack.length - 1].level >= lvl) stack.pop();
        stack[stack.length - 1].kids.push(node);
        stack.push(node);
      });
      function render(list) {
        return '<ol>' + list.map(function (n) {
          return '<li><a href="#' + n.h.id + '">' + esc(n.h.textContent.trim()) + '</a>' + (n.kids.length ? render(n.kids) : '') + '</li>';
        }).join('') + '</ol>';
      }
      toc.innerHTML = '<div class="ax-toc-head"><span class="t">Contents</span><button type="button">hide</button></div>' + render(root.kids);
      toc.querySelector('button').addEventListener('click', function () {
        toc.classList.toggle('collapsed');
        this.textContent = toc.classList.contains('collapsed') ? 'show' : 'hide';
      });
    });
  }

  /* ------------------------------------------------------------------
     Memories of an arc:  <div data-memories-arc="the-philosophers-stone"></div>
     Counts:              <span data-count="memories:<arc>[:written]"></span>
     ------------------------------------------------------------------ */
  function memoriesOf(arc) { return IDX.pages.filter(function (p) { return p.type === 'memory' && p.arc === arc; }); }
  /* hideOn in the index keeps a Memory off one character's page (its card, count and art) */
  function hiddenOn(m, who) { return (m.hideOn || []).indexOf(who) >= 0; }
  function memoriesBy(anchor) { return IDX.pages.filter(function (p) { return p.type === 'memory' && p.anchor === anchor && !hiddenOn(p, anchor); }); }
  /* Worlds Entwined stories (Acts + Event Stories) on their one timeline (archive-architecture.md §15) */
  function entwinedStories() {
    return IDX.pages.filter(function (p) { return p.type === 'story' && p.half === 'entwined'; })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }
  /* every story, Worlds Apart arcs first (by order), then the Worlds Entwined timeline */
  function storiesInOrder() {
    return IDX.pages.filter(function (p) { return p.type === 'story'; }).sort(function (a, b) {
      return ((a.half === 'entwined') - (b.half === 'entwined')) || (a.order || 0) - (b.order || 0);
    });
  }
  function chapterOf(m) { var a = byId[m.arc]; return a && a.chapters && m.chapter ? a.chapters[m.chapter - 1] || '' : ''; }
  function chapterHead(arc, i) {
    var name = arc.chapters[i];
    return /^epilogue/i.test(name) ? esc(name) : 'Chapter ' + (i + 1) + ' &middot; ' + esc(name);
  }
  /* a story's Memories as one grid, or one grid per chapter when the story has chapters */
  function memGridHTML(arc, list, subFn) {
    var all = memoriesOf(arc.id);
    function card(m) { return memCard(m, all.indexOf(m) + 1, subFn(m)); }
    if (!arc.chapters) return '<div class="ax-mem-grid">' + list.map(card).join('') + '</div>';
    return arc.chapters.map(function (c, i) {
      var inCh = list.filter(function (m) { return m.chapter === i + 1; });
      if (!inCh.length) return '';
      return '<div class="ax-lib-group ax-mem-chapter"><h4 class="ax-mem-ch" data-no-toc>' + chapterHead(arc, i) + '<span class="n">' + inCh.length + '</span></h4>' +
        '<div class="ax-mem-grid">' + inCh.map(card).join('') + '</div></div>';
    }).join('');
  }
  /* Memories in which every id in a comma list appears, as anchor or in cast */
  function memoriesWith(ids) {
    ids = String(ids).split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    return IDX.pages.filter(function (p) {
      if (p.type !== 'memory') return false;
      var who = [p.anchor].concat(p.cast || []);
      return ids.every(function (id) { return who.indexOf(id) >= 0; });
    });
  }

  var READ_WPM = 230; /* reading speed for the ~N min on Memory cards; keep in step with analysis/memory_reading_time.py */
  function memCard(m, num, sub) {
    var anchor = byId[m.anchor] || {};
    var art = m.banner ? ' style="background-image:url(\'' + ROOT + m.banner + '\')"' : '';
    var por = anchor.image ? '<img class="por" src="' + ROOT + anchor.image + '" alt="' + esc(anchor.title || '') + '" loading="lazy">' : '<span class="por por--glyph" aria-hidden="true">' + esc((anchor.title || '?').charAt(0)) + '</span>';
    return '<a class="ax-mem-card' + (m.bond ? ' is-bond' : '') + '" href="' + href(m) + '">' +
      '<div class="art"' + art + '><span class="num">#' + num + '</span>' +
      '<span class="corner">' + (m.written && m.words ? '<span class="rt" title="' + m.words.toLocaleString('en-US') + ' words">~' + Math.max(1, Math.ceil(m.words / READ_WPM)) + ' min</span>' : '') +
      '<span class="status ax-chip ' + (m.written ? 'ax-chip--written">Written' : 'ax-chip--stub">Being written') + '</span></span>' +
      (m.mature ? '<span class="mature ax-chip ax-chip--mature" title="Contains an intimate scene (not explicit)">Mature</span>' : '') +
      ((m.favorite || m.rework || m.bond) ? '<span class="labels">' +
        (m.bond ? '<span class="ax-label ax-label--bond" title="Bond Story \u00b7 Bond Rank ' + m.bond + ' with The Summoner">Bond ' + m.bond + '</span>' : '') +
        (m.favorite ? '<span class="ax-label ax-label--fav" title="Author\u2019s favorite"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg></span>' : '') +
        (m.rework ? '<span class="ax-label ax-label--rework" title="Rework planned: this Memory may be revised"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></span>' : '') +
        '</span>' : '') + '</div>' +
      '<div class="body">' + por + '<div><div class="t">' + esc(m.title) + '</div>' +
      '<div class="s">' + sub + '</div></div></div></a>';
  }

  /* Memory art galleries, built from each Memory's `banner` (and `cast`) in the index.
       <div class="ax-gallery" data-memory-art="arc:the-goblet-of-fire"></div>   appends that arc's Memory art, story order
       <div data-memory-art="anchor:dracaena-malfoy" data-own-label="Her Memories" data-cast-label="Memories she appears in"></div> */
  function storyOrdered(list) {
    var pos = {}; IDX.pages.forEach(function (p, i) { pos[p.id] = i; });
    return list.slice().sort(function (a, b) {
      var oa = (byId[a.arc] || {}).order || 0, ob = (byId[b.arc] || {}).order || 0;
      return oa - ob || pos[a.id] - pos[b.id];
    });
  }
  function artFig(m) {
    return '<figure><img src="' + ROOT + m.banner + '" alt="' + esc(m.title) + '" data-zoom data-caption="' + esc(m.title) + '" loading="lazy" data-fallback="figure">' +
      '<figcaption><a data-link="' + esc(m.id) + '"></a></figcaption></figure>';
  }
  function initMemoryArt() {
    document.querySelectorAll('[data-memory-art]').forEach(function (box) {
      var spec = box.getAttribute('data-memory-art').split(':'), kind = spec[0], id = spec[1];
      var art = IDX.pages.filter(function (p) { return p.type === 'memory' && p.banner; });
      if (kind === 'arc') {
        box.insertAdjacentHTML('beforeend', art.filter(function (m) { return m.arc === id; }).map(artFig).join(''));
        return;
      }
      art = art.filter(function (m) { return !hiddenOn(m, id); });
      var own = storyOrdered(art.filter(function (m) { return m.anchor === id; }));
      var cast = storyOrdered(art.filter(function (m) { return m.anchor !== id && (m.cast || []).indexOf(id) >= 0; }));
      var html = '';
      [[box.getAttribute('data-own-label') || 'Own Memories', own], [box.getAttribute('data-cast-label') || 'Appears in', cast]].forEach(function (g) {
        if (!g[1].length) return;
        html += '<h4 class="ax-gal-sub">' + esc(g[0]) + ' <span class="n">' + g[1].length + '</span></h4><div class="ax-gallery">' + g[1].map(artFig).join('') + '</div>';
      });
      box.innerHTML = html || '<div class="ax-empty">No Memory art yet.</div>';
    });
  }

  function initMemories() {
    /* all Memories of one story arc, in story order */
    document.querySelectorAll('[data-memories-arc]').forEach(function (box) {
      var list = memoriesOf(box.getAttribute('data-memories-arc'));
      if (!list.length) { box.innerHTML = '<div class="ax-empty">No Memories yet.</div>'; return; }
      var arcE = byId[box.getAttribute('data-memories-arc')];
      if (arcE && arcE.chapters) {
        box.innerHTML = memGridHTML(arcE, list, function (m) { return '<b>' + esc((byId[m.anchor] || {}).title || '') + '</b> &middot; ' + (m.bond ? 'Bond Story' : 'Memory'); });
        return;
      }
      box.classList.add('ax-mem-grid');
      box.innerHTML = list.map(function (m, i) {
        var anchor = byId[m.anchor] || {};
        return memCard(m, i + 1, '<b>' + esc(anchor.title || '') + '</b> &middot; Memory');
      }).join('');
    });
    /* all Memories anchored to one character, grouped by arc */
    document.querySelectorAll('[data-memories-anchor]').forEach(function (box) {
      var who = box.getAttribute('data-memories-anchor');
      var mine = memoriesBy(who);
      var arcs = storiesInOrder();
      var html = '';
      arcs.forEach(function (arc) {
        var inArc = mine.filter(function (m) { return m.arc === arc.id; });
        if (!inArc.length) return;
        var all = memoriesOf(arc.id);
        html += '<h3 class="ax-mem-arc">' + linkHTML(arc.id) + '<span class="n">' + inArc.length + '</span></h3>' +
          '<div class="ax-mem-grid">' + inArc.map(function (m) {
            return memCard(m, all.indexOf(m) + 1, '<b>' + esc(arc.title) + '</b> &middot; ' + esc(chapterOf(m) || arc.label || ''));
          }).join('') + '</div>';
      });
      box.innerHTML = html || '<div class="ax-empty">No Memories yet.</div>';
    });
    /* Memories that feature every listed character (as anchor or in cast), grouped by arc.
       For relationship pages:  <div data-memories-with="harry-potter,dracaena-malfoy"></div>
       Count:                   <span data-count="with:harry-potter,dracaena-malfoy[:written]"></span> */
    document.querySelectorAll('[data-memories-with]').forEach(function (box) {
      var list = memoriesWith(box.getAttribute('data-memories-with'));
      var arcs = storiesInOrder();
      var html = '';
      arcs.forEach(function (arc) {
        var inArc = list.filter(function (m) { return m.arc === arc.id; });
        if (!inArc.length) return;
        var all = memoriesOf(arc.id);
        html += '<h3 class="ax-mem-arc" data-no-toc>' + linkHTML(arc.id) + '<span class="n">' + inArc.length + '</span></h3>' +
          '<div class="ax-mem-grid">' + inArc.map(function (m) {
            var anchor = byId[m.anchor] || {};
            return memCard(m, all.indexOf(m) + 1, '<b>' + esc(anchor.title || '') + '</b> &middot; ' + esc(chapterOf(m) || arc.label || ''));
          }).join('') + '</div>';
      });
      box.innerHTML = html || '<div class="ax-empty">No Memories yet.</div>';
    });
    /* counts:  memories:<arc>[:written]   anchor:<character>[:written]   with:<a,b>[:written] */
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var parts = el.getAttribute('data-count').split(':');
      var list = parts[0] === 'anchor' ? memoriesBy(parts[1]) : parts[0] === 'with' ? memoriesWith(parts[1]) : memoriesOf(parts[1]);
      if (parts[2] === 'written') list = list.filter(function (m) { return m.written; });
      el.textContent = list.length;
    });
  }


  /* ------------------------------------------------------------------
     Hub renderers (main page, portals, category, Memories library)
       <div data-char-cards="[universe]"></div>   built character cards
       <div data-char-list="[universe]"></div>    every character, built or planned, by universe
       <div data-arcs="[universe]"></div>         story arcs with icons + Memory counts
       <div data-arc-universes></div>             one section per universe with Worlds Apart arcs, in universe order
       <div data-type-cards="<type>[:universe]">   built articles of any type, as cards
       <div data-type-list="<type>[:universe]">    every article of that type, built or planned
       <div data-universe-tiles></div>            one tile per universe
       <div data-memory-library></div>            every Memory: Worlds Apart by universe and arc, then Worlds Entwined by story
       <div data-entwined-timeline></div>         Worlds Entwined Acts and Event Stories, in timeline order
       <div data-cat-index></div> · <div data-cat="<rule>"> · <div data-cat-cards="<rule>">  categories (see CAT_DEFS)
     ------------------------------------------------------------------ */
  /* Character order, everywhere characters are listed (2026-12-18): by universe, in the music
     library's order (Worlds Entwined / multiversal first, then IDX.universes); within a universe,
     Champions in roster order (data/roster.js, as on champions.html), then everyone else A to Z.
     Pages that list characters load data/roster.js; without it Champions fall back to A to Z. */
  function uniRank(p) {
    if (!p.universe) return 0;
    for (var i = 0; i < IDX.universes.length; i++) if (IDX.universes[i].id === p.universe) return i + 1;
    return IDX.universes.length + 1;
  }
  var ROSTER_RANK = null, ROSTER_N = -1;
  function rosterRank(p) {
    var R = window.ROSTER || [];
    if (ROSTER_N !== R.length) { ROSTER_RANK = {}; ROSTER_N = R.length; R.forEach(function (r, i) { ROSTER_RANK[r.slug] = i; }); }
    var c = p.champion || (p.forms && (p.forms.filter(function (f) { return f.champion; })[0] || {}).champion);
    if (!c) return 2e6;                                   /* not a Champion: after every Champion */
    var slug = c.replace(/^.*\//, '').replace(/\.html$/, '');
    return slug in ROSTER_RANK ? ROSTER_RANK[slug] : 1e6;
  }
  function charOrder(a, b) {
    return (uniRank(a) - uniRank(b)) || (rosterRank(a) - rosterRank(b)) || a.title.localeCompare(b.title);
  }
  function isChar(p) { return p.type === 'character'; }
  function charsOf(uni, builtOnly) {
    return IDX.pages.filter(function (p) {
      return p.type === 'character' && (!uni || p.universe === uni) && (!builtOnly || exists(p));
    }).sort(charOrder);
  }
  function arcsOf(uni) {
    return IDX.pages.filter(function (p) { return p.type === 'story' && p.half === 'apart' && (!uni || p.universe === uni); })
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }
  /* Categories (see initHubs). `rule` picks the pages; a category with its own page has an `id`,
     the rest are browsed on the All categories page under #cat-<anchor>. */
  var ARTICLE_TYPES = ['story', 'character', 'relationship', 'location', 'faction', 'object', 'ability', 'system', 'event'];
  var CAT_DEFS = [
    { group: 'Story and people', id: 'characters', title: 'Characters', rule: 'type:character', d: 'Every character, from the Champions to the people in their stories.' },
    { group: 'Story and people', id: 'cat-story-arcs', title: 'Story arcs', rule: 'type:story', d: 'Each universe’s story, arc by arc, in story order.' },
    { group: 'Story and people', anchor: 'relationships', title: 'Relationships', rule: 'type:relationship', d: 'Bonds and groups that shape the story, named in it or not.' },
    { group: 'Story and people', id: 'memories', title: 'Memories', rule: 'memories', d: 'Scenes told from inside the story, each from one character’s point of view.' },
    { group: 'Places and things', anchor: 'locations', title: 'Locations', rule: 'type:location', d: 'Castles, cities, worlds and the places between them.' },
    { group: 'Places and things', anchor: 'factions', title: 'Factions', rule: 'type:faction', d: 'Houses, families, orders and armies.' },
    { group: 'Places and things', anchor: 'objects', title: 'Objects', rule: 'type:object', d: 'Relics, wands, potions and enchanted things.' },
    { group: 'Places and things', anchor: 'abilities', title: 'Abilities', rule: 'type:ability', d: 'Spells, curses, techniques and powers.' },
    { group: 'Places and things', anchor: 'systems', title: 'Systems', rule: 'type:system', d: 'How each universe’s power works, and what it costs.' },
    { group: 'Places and things', anchor: 'events', title: 'Events', rule: 'type:event', d: 'The turning points that reach across more than one world.' },
    { group: 'Champions and the game', id: 'cat-champions', title: 'Champions', rule: 'champions', d: 'Characters in the Archive who are playable Champions.' },
    { group: 'Champions and the game', id: 'cat-power', title: 'Power scale', rule: 'power', d: 'Characters rated on the one multiversal Power scale.' },
    { group: 'Champions and the game', id: 'cat-upcoming', title: 'Upcoming', rule: 'upcoming', d: 'Articles covering story from a version that hasn’t been released yet.' }
  ];
  function releaseOf(p) { return p.release || (byId[p.universe] || {}).release || ''; }
  function isUpcoming(p) { var r = releaseOf(p); return !!r && !(IDX.current && verCmp(r, IDX.current) <= 0); }
  function catPages(rule) {
    if (rule.indexOf('type:') === 0) { var t = rule.slice(5); return IDX.pages.filter(function (p) { return p.type === t; }); }
    if (rule === 'champions') return IDX.pages.filter(function (p) { return p.type === 'character' && (p.champion || p.forms); });
    if (rule === 'power') return IDX.pages.filter(function (p) { return p.type === 'character' && (p.power || p.forms); });
    if (rule === 'upcoming') return IDX.pages.filter(function (p) { return ARTICLE_TYPES.indexOf(p.type) > -1 && exists(p) && isUpcoming(p); });
    return [];
  }
  function catGroupsHTML(list, rule) {
    var inOrder = rule === 'type:story';
    var ent = inOrder ? list.filter(function (p) { return p.half === 'entwined'; }) : [];
    if (ent.length) list = list.filter(function (p) { return p.half !== 'entwined'; });
    var groups = IDX.universes.map(function (u) { return { u: u, items: list.filter(function (p) { return p.universe === u.id; }) }; });
    var loose = list.filter(function (p) { return !p.universe || !byId[p.universe] || byId[p.universe].type !== 'universe'; });
    if (loose.length) groups.unshift({ u: { title: 'Across the worlds', color: 'var(--entwined)', status: 'planned' }, items: loose });
    if (ent.length) groups.unshift({ u: { id: 'worlds-entwined', title: 'Worlds Entwined', color: 'var(--entwined)', status: (byId['worlds-entwined'] || {}).status }, items: ent });
    return groups.filter(function (g) { return g.items.length; }).map(function (g) {
      var items = g.items.slice().sort(inOrder ? function (a, b) { return (a.order || 0) - (b.order || 0); }
                                     : g.items.every(isChar) ? charOrder
                                     : function (a, b) { return (exists(b) - exists(a)) || a.title.localeCompare(b.title); });
      var w = items.filter(exists).length;
      var n = rule === 'upcoming' ? items.length + (items.length === 1 ? ' article' : ' articles') : w + ' / ' + items.length + ' written';
      return '<div class="ax-clist"><h3><span class="sw" style="background:' + g.u.color + '"></span>' + (g.u.id && exists(g.u) ? linkHTML(g.u.id) : esc(g.u.title)) +
        '<span class="n">' + n + '</span></h3><div class="items">' + items.map(function (p) { return linkHTML(p.id); }).join('') + '</div></div>';
    }).join('');
  }

  function initHubs() {
    function cardsHTML(list) {
      return list.map(function (p) {
        var u = byId[p.universe] || {};
        var img = p.image || (p.forms && p.forms[0].image);
        return '<a class="ax-ccard" href="' + href(p) + '" style="--cc:' + (p.color || u.color || 'var(--accent)') + '">' +
          '<div class="pic"' + (img ? ' style="background-image:url(\'' + ROOT + img + '\')"' : '') + '></div>' +
          '<div class="body"><div class="k"><span class="sw" style="background:' + (u.color || '#888') + '"></span>' + esc(u.title || '') + '</div>' +
          '<div class="t">' + esc(p.title) + '</div>' +
          (p.blurb ? '<div class="d">' + esc(p.blurb) + '</div>' : '') +
          '<div class="tags">' + (p.forms ? (function (n) { return '<span class="ax-pill">' + (n === 1 ? 'Champion + transformation' : n + ' Champion forms') + '</span>'; })(p.forms.filter(function (f) { return f.kind === 'champion'; }).length) : '') +
          (p.release && !(IDX.current && verCmp(p.release, IDX.current) <= 0) ? '<span class="ax-pill ax-pill--upcoming">Upcoming &middot; ' + esc(p.release) + '</span>' : '') +
          '</div></div></a>';
      }).join('');
    }
    function clistHTML(list, u) {
      list = list.slice().sort(list.every(isChar) ? charOrder : function (a, b) { return (exists(b) - exists(a)) || a.title.localeCompare(b.title); });
      if (!list.length) return '';
      return '<div class="ax-clist"><h3><span class="sw" style="background:' + u.color + '"></span>' + (exists(u) ? linkHTML(u.id) : esc(u.title)) +
        '<span class="n">' + list.filter(exists).length + ' / ' + list.length + ' written</span></h3>' +
        '<div class="items">' + list.map(function (p) { return linkHTML(p.id); }).join('') + '</div></div>';
    }
    document.querySelectorAll('[data-char-cards]').forEach(function (box) {
      box.classList.add('ax-cards');
      box.innerHTML = cardsHTML(charsOf(box.getAttribute('data-char-cards'), true)) || '<div class="ax-empty">No character articles yet.</div>';
    });
    document.querySelectorAll('[data-char-list]').forEach(function (box) {
      var only = box.getAttribute('data-char-list');
      var loose = only ? [] : IDX.pages.filter(function (p) { return isChar(p) && !p.universe; });
      box.innerHTML = clistHTML(loose, { title: 'Across the worlds', color: 'var(--entwined)', status: 'planned' }) +
        IDX.universes.filter(function (u) { return !only || u.id === only; })
        .map(function (u) { return clistHTML(charsOf(u.id), u); }).join('');
    });
    /* Any other article type: data-type-cards / data-type-list = "<type>[:universe]"
       (system, location, faction, object, relationship). Same views as the character ones. */
    function typeArg(box, attr) { var a = box.getAttribute(attr).split(':'); return { type: a[0], uni: a[1] || '' }; }
    function pagesOfType(type, uni, builtOnly) {
      return IDX.pages.filter(function (p) { return p.type === type && (!uni || p.universe === uni) && (!builtOnly || exists(p)); });
    }
    document.querySelectorAll('[data-type-cards]').forEach(function (box) {
      var a = typeArg(box, 'data-type-cards');
      box.classList.add('ax-cards');
      box.innerHTML = cardsHTML(pagesOfType(a.type, a.uni, true)) || '<div class="ax-empty">No articles written yet.</div>';
    });
    document.querySelectorAll('[data-type-list]').forEach(function (box) {
      var a = typeArg(box, 'data-type-list');
      box.innerHTML = IDX.universes.filter(function (u) { return !a.uni || u.id === a.uni; })
        .map(function (u) { return clistHTML(pagesOfType(a.type, u.id), u); }).join('');
    });
    /* ---- Categories ----
       <div data-cat-index></div>    every category as a tile with counts, grouped
       <div data-cat="<rule>"></div>  one category's pages, grouped by universe
         rules: type:<type> · champions · power · upcoming (built articles only)
       A page is Upcoming when its release, or its universe's, is newer than IDX.current. */
    document.querySelectorAll('[data-cat-index]').forEach(function (box) {
      var group = '', html = '', browse = '';
      CAT_DEFS.forEach(function (c) {
        if (c.group !== group) { html += (group ? '</div></section>' : '') + '<section class="ax-hub-section"><h2>' + esc(c.group) + '</h2><div class="ax-unis ax-cattiles">'; group = c.group; }
        var list = c.rule === 'memories' ? IDX.pages.filter(function (p) { return p.type === 'memory'; }) : catPages(c.rule);
        var done = c.rule === 'memories' ? list.filter(function (m) { return m.written; }).length : list.filter(exists).length;
        var count = c.rule === 'upcoming' ? list.length + (list.length === 1 ? ' article' : ' articles')
                  : c.rule === 'memories' ? list.length + ' Memories &middot; ' + done + ' written'
                  : done + ' written &middot; ' + (list.length - done) + ' planned';
        var target = c.id ? byId[c.id] : null;
        var link = target && exists(target) ? href(target) : '#cat-' + c.anchor;
        html += '<a class="ax-uni" href="' + link + '"><span class="bar" style="background:var(--accent)"></span>' +
          '<div class="t">' + esc(c.title) + '</div><div class="s">' + esc(c.d) + '</div><div class="s n">' + count + '</div></a>';
        if (!target) browse += '<section class="ax-hub-section" id="cat-' + c.anchor + '"><h2>' + esc(c.title) + '</h2><p class="intro">' + esc(c.d) +
          ' Red links are articles that haven&rsquo;t been written yet.</p><div data-cat="' + c.rule + '"></div></section>';
      });
      box.innerHTML = html + '</div></section>' + browse;
    });
    document.querySelectorAll('[data-cat-cards]').forEach(function (box) {
      box.classList.add('ax-cards');
      var cards = catPages(box.getAttribute('data-cat-cards')).filter(exists);
      if (cards.every(isChar)) cards.sort(charOrder);
      box.innerHTML = cardsHTML(cards) || '<div class="ax-empty">No articles written yet.</div>';
    });
    document.querySelectorAll('[data-cat]').forEach(function (box) {
      var rule = box.getAttribute('data-cat');
      box.innerHTML = catGroupsHTML(catPages(rule), rule) || '<div class="ax-empty">No pages in this category yet.</div>';
    });
    /* Worlds Apart: one section per universe that has arcs, in universe order (blurb + portal link) */
    document.querySelectorAll('[data-arc-universes]').forEach(function (box) {
      box.innerHTML = IDX.universes.filter(function (u) { return arcsOf(u.id).length; }).map(function (u) {
        return '<section class="ax-hub-section"><h2>' + esc(u.title) + '</h2><p class="intro">' + (u.blurb ? esc(u.blurb) + ' ' : '') +
          (exists(u) ? linkHTML(u.id, 'Open the portal \u2192') : '') + '</p><div data-arcs="' + esc(u.id) + '"></div></section>';
      }).join('');
    });
    document.querySelectorAll('[data-arcs]').forEach(function (box) {
      var list = arcsOf(box.getAttribute('data-arcs'));
      box.classList.add('ax-arcs');
      box.innerHTML = list.map(function (a) {
        var n = memoriesOf(a.id).length, w = memoriesOf(a.id).filter(function (m) { return m.written; }).length;
        var chip = a.status === 'built' ? '<span class="ax-chip ax-chip--written">Archive</span>'
                 : a.status === 'legacy' ? '<span class="ax-chip ax-chip--stub" title="Still on its pre-Archive page">Classic page</span>'
                 : '<span class="ax-chip ax-chip--stub">Not written</span>';
        var inner = (a.icon ? '<img src="' + ROOT + a.icon + '" alt="" loading="lazy">' : '<span class="noicon">' + (a.glyph || a.order || '') + '</span>') +
          '<div class="main"><div class="t">' + esc(a.title) + '</div><div class="s">' + esc(a.label || '') + (n ? ' &middot; ' + n + ' Memories (' + w + ' written)' : '') + '</div></div>' + chip;
        return exists(a) ? '<a class="ax-arc" href="' + href(a) + '">' + inner + '</a>' : '<div class="ax-arc is-planned">' + inner + '</div>';
      }).join('') || '<div class="ax-empty">No story arcs yet.</div>';
    });
    document.querySelectorAll('[data-universe-tiles]').forEach(function (box) {
      box.classList.add('ax-unis');
      box.innerHTML = IDX.universes.map(function (u) {
        var arcs = arcsOf(u.id).length, chars = charsOf(u.id, true).length;
        var mems = IDX.pages.filter(function (p) { return p.type === 'memory' && byId[p.arc] && byId[p.arc].universe === u.id; }).length;
        var stats = [arcs ? arcs + ' arcs' : '', chars ? chars + (chars === 1 ? ' article' : ' articles') : '', mems ? mems + ' Memories' : ''].filter(Boolean).join(' &middot; ');
        var inner = '<span class="bar" style="background:' + u.color + '"></span><div class="t">' + esc(u.title) + '</div>' +
          '<div class="s">' + (stats || 'Nothing written yet') + '</div>';
        return exists(u) ? '<a class="ax-uni" href="' + href(u) + '">' + inner + '</a>' : '<div class="ax-uni is-planned" title="Portal not built yet">' + inner + '<span class="soon">soon</span></div>';
      }).join('');
    });
    document.querySelectorAll('[data-memory-library]').forEach(function (box) {
      function sub(m) { return '<b>' + esc((byId[m.anchor] || {}).title || '') + '</b> &middot; ' + esc(chapterOf(m) || (byId[m.arc] || {}).label || ''); }
      /* Worlds Apart: by universe, then arc */
      var apart = '';
      IDX.universes.forEach(function (u) {
        var arcs = arcsOf(u.id).filter(function (a) { return memoriesOf(a.id).length; });
        if (!arcs.length) return;
        apart += '<div class="ax-lib-set"><h3 class="ax-lib-uni"><span class="sw" style="background:' + u.color + '"></span>' + (exists(u) ? linkHTML(u.id) : esc(u.title)) + '</h3>';
        arcs.forEach(function (a) {
          var list = memoriesOf(a.id);
          apart += '<div class="ax-lib-group"><h4 class="ax-mem-arc">' + linkHTML(a.id) + '<span class="n">' + list.length + '</span></h4>' + memGridHTML(a, list, sub) + '</div>';
        });
        apart += '</div>';
      });
      /* Worlds Entwined: by story, Acts and Event Stories on one timeline */
      var ent = '';
      entwinedStories().filter(function (a) { return memoriesOf(a.id).length; }).forEach(function (a) {
        var list = memoriesOf(a.id), u = byId[a.universe];
        var kind = a.kind === 'event-story' ? 'Event Story' + (u ? ' &middot; ' + esc(u.title) : '') : esc(a.label || '');
        ent += '<div class="ax-lib-set"><h3 class="ax-lib-uni"><span class="sw" style="background:' + (a.kind === 'event-story' && u ? u.color : 'var(--entwined)') + '"></span>' + linkHTML(a.id) +
          '<span class="kind">' + kind + '</span><span class="n">' + list.length + '</span></h3>' + memGridHTML(a, list, sub) + '</div>';
      });
      box.innerHTML = '<div class="ax-lib-bar"><nav class="ax-lib-jump"><a href="#lib-apart">Worlds Apart</a><a href="#lib-entwined">Worlds Entwined</a></nav>' +
        '<label><input type="checkbox" data-f="written-only"> Written only</label><label><input type="checkbox" data-f="bond-only"> Bond Stories only</label></div>' +
        '<section class="ax-lib-half" id="lib-apart"><h2 class="ax-lib-halfhead">' + linkHTML('worlds-apart') + '</h2>' + (apart || '<div class="ax-empty">No Memories yet.</div>') + '</section>' +
        '<section class="ax-lib-half" id="lib-entwined"><h2 class="ax-lib-halfhead"><span class="dot"></span>' + linkHTML('worlds-entwined') + '</h2>' + (ent || '<div class="ax-empty">No Memories yet.</div>') + '</section>' +
        '<div class="ax-empty ax-lib-none">No Memories match these filters.</div>';
      box.querySelectorAll('input[data-f]').forEach(function (cb) {
        cb.addEventListener('change', function () { box.classList.toggle(cb.getAttribute('data-f'), cb.checked); });
      });
    });
    /* Worlds Entwined timeline: Acts and Event Stories interleaved */
    document.querySelectorAll('[data-entwined-timeline]').forEach(function (box) {
      box.classList.add('ax-arcs', 'ax-timeline');
      var only = box.getAttribute('data-entwined-timeline');
      box.innerHTML = entwinedStories().filter(function (a) { return !only || a.universe === only; }).map(function (a) {
        var u = byId[a.universe], isEv = a.kind === 'event-story';
        var n = memoriesOf(a.id).length, w = memoriesOf(a.id).filter(function (m) { return m.written; }).length;
        var bar = isEv && u ? u.color : 'var(--entwined)';
        var chip = exists(a) ? '<span class="ax-chip ax-chip--written">Archive</span>' : '<span class="ax-chip ax-chip--stub">Being written</span>';
        var inner = '<span class="bar" style="background:' + bar + '"></span>' +
          (a.icon ? '<img src="' + ROOT + a.icon + '" alt="" loading="lazy">' : '<span class="noicon" style="color:' + bar + '">' + (isEv ? '&#10022;' : esc(String(a.title).replace(/^Act /, ''))) + '</span>') +
          '<div class="main"><div class="k">' + (isEv ? 'Event Story' + (u ? ' &middot; ' + esc(u.title) : '') : esc(a.label || 'Act')) + '</div>' +
          '<div class="t">' + esc(a.title) + '</div><div class="s">' + (a.blurb ? esc(a.blurb) : '') + (n ? (a.blurb ? ' ' : '') + '<span class="m">' + n + ' Memories (' + w + ' written)</span>' : '') + '</div></div>' + chip;
        return exists(a) ? '<a class="ax-arc" href="' + href(a) + '">' + inner + '</a>' : '<div class="ax-arc is-planned">' + inner + '</div>';
      }).join('') || '<div class="ax-empty">No stories yet.</div>';
    });
  }

  /* ------------------------------------------------------------------
     Story sequence (prev / next) + infobox nav
     <div data-seq></div>   <span data-seq-prev></span> <span data-seq-next></span>
     ------------------------------------------------------------------ */
  function initSeq() {
    var cur = byId[PAGE];
    if (!cur || cur.type !== 'story') return;
    var ent = cur.half === 'entwined';
    var arcs = ent ? entwinedStories()
      : IDX.pages.filter(function (p) { return p.type === 'story' && p.half !== 'entwined' && p.universe === cur.universe; })
        .sort(function (a, b) { return a.order - b.order; });
    var i = arcs.indexOf(cur), prev = arcs[i - 1], next = arcs[i + 1];
    function cell(e) { return e ? linkHTML(e.id) : '<span class="none">&mdash;</span>'; }
    document.querySelectorAll('[data-seq-prev]').forEach(function (el) { el.innerHTML = cell(prev); });
    document.querySelectorAll('[data-seq-next]').forEach(function (el) { el.innerHTML = cell(next); });
    document.querySelectorAll('[data-seq]').forEach(function (el) {
      el.className = 'ax-seq';
      el.innerHTML =
        '<div class="prev"><div class="l">&larr; Preceded by</div>' + cell(prev) + '</div>' +
        '<div class="mid">' + esc(ent ? 'Worlds Entwined' : uniTitle(cur.universe)) + '<br>' + (i + 1) + ' of ' + arcs.length + '</div>' +
        '<div class="next"><div class="l">Followed by &rarr;</div>' + cell(next) + '</div>';
    });
  }

  /* ------------------------------------------------------------------
     Navbox:  <div data-navbox="wizarding-world"></div>
     ------------------------------------------------------------------ */
  var NAV_GROUPS = [
    ['story', 'Story arcs'], ['character', 'Characters'], ['relationship', 'Relationships'], ['location', 'Locations'],
    ['faction', 'Factions'], ['event', 'Events'], ['object', 'Objects'], ['ability', 'Abilities'], ['system', 'Systems']
  ];
  function initNavbox() {
    document.querySelectorAll('[data-navbox]').forEach(function (box) {
      var uni = box.getAttribute('data-navbox'), u = byId[uni];
      var rows = NAV_GROUPS.map(function (g) {
        var items = IDX.pages.filter(function (p) { return p.universe === uni && p.type === g[0]; });
        if (g[0] === 'story') items.sort(function (a, b) { return a.order - b.order; });
        if (!items.length) return '';
        return '<div class="ax-navbox-row"><div class="g">' + g[1] + '</div><div class="items">' +
          items.map(function (p) { return p.id === PAGE ? '<span class="self">' + esc(p.title) + '</span>' : linkHTML(p.id); }).join('<span class="dot">&bull;</span>') +
          '</div></div>';
      }).join('');
      box.className = 'ax-navbox';
      var head = exists(u) ? linkHTML(uni) : esc(u ? u.title : uni);
      box.innerHTML = '<div class="ax-navbox-head"><span class="t">' + head + '</span><button type="button">hide</button></div>' + rows;
      box.querySelector('button').addEventListener('click', function () {
        box.classList.toggle('collapsed');
        this.textContent = box.classList.contains('collapsed') ? 'show' : 'hide';
      });
    });
  }

  /* ------------------------------------------------------------------
     Lightbox:  <img data-zoom data-caption="...">
     ------------------------------------------------------------------ */
  function initLightbox() {
    var imgs = document.querySelectorAll('img[data-zoom]');
    if (!imgs.length) return;
    var lb = document.createElement('div');
    lb.className = 'ax-lightbox';
    lb.innerHTML = '<img alt=""><div class="cap"></div>';
    document.body.appendChild(lb);
    imgs.forEach(function (img) {
      img.addEventListener('click', function () {
        lb.querySelector('img').src = img.currentSrc || img.src;
        var cap = esc(img.getAttribute('data-caption') || img.alt || '');
        cap += ' &middot; ' + creditHTML(creditPath(img));
        lb.querySelector('.cap').innerHTML = cap;
        lb.classList.add('show');
      });
    });
    lb.addEventListener('click', function (e) { if (!e.target.closest('a')) lb.classList.remove('show'); });
    on(document, 'keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('show'); });
  }

  /* ------------------------------------------------------------------
     Power overview — multiversal power scale (1-10 per category).
     <div data-power='{"strength":1,...}' data-tier="Peak human"> <div class="ax-power-note">…</div> </div>
     Ratings compare every universe and every Champion on one scale.
     ------------------------------------------------------------------ */
  var TIER = ['Ordinary human', 'Peak human', 'Superhuman', 'Building level', 'City level',
              'Country level', 'Planetary', 'Stellar', 'Universal', 'Multiversal'];
  var SPEED = ['Ordinary human', 'Athletic human', 'Superhuman reflexes', 'Supersonic', 'Hypersonic',
               'Massively hypersonic', 'Light speed', 'Faster than light', 'Massively FTL', 'Beyond time'];
  var SKILL = ['Untrained', 'Novice', 'Trained', 'Skilled', 'Expert',
               'Veteran', 'Elite', 'Master', 'Among the multiverse\u2019s best', 'Peerless'];
  var VERSA = ['A single trick', 'A few abilities', 'Varied toolkit', 'Broad toolkit', 'One rule-bending ability',
               'Several rule-bending abilities', 'Extensive hax (mind, death, sealing)', 'Reality-bending', 'Reality-warping', 'Conceptual'];
  var POWER_CATS = [
    { key: 'strength',    label: 'Strength',    color: '#f97316', scale: TIER,  desc: 'Physical might: lifting, striking force.' },
    { key: 'durability',  label: 'Durability',  color: '#22c55e', scale: TIER,  desc: 'How much punishment the body (and its protections) can take.' },
    { key: 'speed',       label: 'Speed',       color: '#ef4444', scale: SPEED, desc: 'Movement, reaction and combat speed.' },
    { key: 'combat',      label: 'Combat',      color: '#3b82f6', scale: SKILL, desc: 'Fighting skill and technique, armed, unarmed or dueling.' },
    { key: 'intellect',   label: 'Intellect',   color: '#eab308', scale: SKILL, desc: 'Intelligence, strategy and knowledge.' },
    { key: 'power',       label: 'Power',       color: '#d946ef', scale: TIER,  desc: 'Energy output: magic, ki, beams, blasts.' },
    { key: 'versatility', label: 'Versatility', color: '#14b8a6', scale: VERSA, desc: 'Breadth of abilities, and how far they bend the rules (hax).' }
  ];
  function powerLegend() {
    return [['Strength, Durability, Power', TIER], ['Speed', SPEED], ['Combat, Intellect', SKILL], ['Versatility', VERSA]]
      .map(function (g) { return '<div><b>' + g[0] + '</b><ol>' + g[1].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div>'; }).join('') +
      '<div><b>How to read it</b>Every Champion and every universe is rated on the same 1&ndash;10 scale, so a 3 means the same thing for a wizard as for a Saiyan. These are story ratings, separate from gameplay stats.</div>';
  }
  function renderPowerBox(box, vals, tier, form) {
    var note = box.querySelector('.ax-power-note');
    var C = 2 * Math.PI * 32;
    var rings = POWER_CATS.map(function (c) {
      var v = Math.max(0, Math.min(10, +vals[c.key] || 0));
      var rank = v ? c.scale[v - 1] : '—';
      return '<div class="ax-ring" title="' + esc(c.label + ' ' + v + '/10: ' + rank + '. ' + c.desc) + '">' +
        '<svg viewBox="0 0 80 80" aria-hidden="true"><circle class="track" cx="40" cy="40" r="32"/>' +
        '<circle class="val" cx="40" cy="40" r="32" stroke="' + c.color + '" stroke-dasharray="' + (C * v / 10).toFixed(1) + ' ' + C.toFixed(1) + '"/>' +
        '<text class="num" x="40" y="40" text-anchor="middle" dominant-baseline="central">' + v + '</text></svg>' +
        '<div class="lbl">' + c.label + '</div><div class="rank">' + esc(rank) + '</div></div>';
    }).join('');
    var open = box.classList.contains('show-scale');
    box.classList.add('ax-power');
    box.innerHTML =
      '<div class="ax-power-head"><span class="t">Power overview</span>' +
      (form ? '<span class="form">' + esc(form) + '</span>' : '') +
      (tier ? '<span class="tier">' + esc(tier) + '</span>' : '') +
      '<span class="scale">Multiversal scale, 1&ndash;10 &middot; <button type="button">' + (open ? 'hide scale' : 'show scale') + '</button></span></div>' +
      '<div class="ax-power-rings">' + rings + '</div>' +
      '<div class="ax-power-legend">' + powerLegend() + '</div>';
    if (note) box.appendChild(note);
    box.querySelector('.scale button').addEventListener('click', function () {
      box.classList.toggle('show-scale');
      this.textContent = box.classList.contains('show-scale') ? 'hide scale' : 'show scale';
    });
  }
  function initPower() {
    document.querySelectorAll('[data-power]').forEach(function (box) {
      var vals = null, attr = box.getAttribute('data-power');
      if (attr) { try { vals = JSON.parse(attr); } catch (e) { vals = null; } }
      var me = byId[box.getAttribute('data-power-of') || PAGE] || {};
      if (!vals) vals = me.power;
      if (!vals) return;
      renderPowerBox(box, vals, box.getAttribute('data-tier') || me.tier || '');
    });
  }

  /* ------------------------------------------------------------------
     Power rankings table:  <div data-rankings></div>
     Built from every index entry that has a `power` block.
     ------------------------------------------------------------------ */
  function initRankings() {
    var box = document.querySelector('[data-rankings]');
    if (!box) return;
    /* characters with forms get one row per form (Champion forms and their transformations) */
    var rows = [];
    IDX.pages.forEach(function (p) {
      if (p.forms) p.forms.forEach(function (f) {
        if (f.power) rows.push({ id: p.id, title: p.title, universe: p.universe, form: f.name, formKey: f.key,
          tf: f.kind === 'transformation', image: f.image, tier: f.tier, power: f.power });
      });
      else if (p.power) rows.push(p);
    });
    var sortKey = 'total', dir = -1, uni = '', formsMode = 'all';
    function rowName(p) { return p.title + (p.form ? ' ' + p.form : ''); }
    function total(p) { return POWER_CATS.reduce(function (t, c) { return t + (+p.power[c.key] || 0); }, 0); }
    function val(p, k) { return k === 'total' ? total(p) : k === 'name' ? rowName(p) : k === 'universe' ? uniTitle(p.universe) : (+p.power[k] || 0); }
    var unis = rows.map(function (p) { return p.universe; }).filter(function (u, i, a) { return u && a.indexOf(u) === i; });
    function render() {
      var list = rows.filter(function (p) {
        return (!uni || p.universe === uni) && (formsMode === 'all' || !p.tf);
      }).sort(function (a, b) {
        var x = val(a, sortKey), y = val(b, sortKey);
        return (typeof x === 'string' ? x.localeCompare(y) : x - y) * dir || rowName(a).localeCompare(rowName(b));
      });
      var head = '<tr><th data-k="name">Character</th><th data-k="universe">Universe</th>' +
        POWER_CATS.map(function (c) { return '<th data-k="' + c.key + '" title="' + esc(c.desc) + '"><span class="sw" style="background:' + c.color + '"></span>' + c.label + '</th>'; }).join('') +
        '<th data-k="total">Total</th></tr>';
      var body = list.map(function (p) {
        var img = p.image ? '<img src="' + ROOT + p.image + '" alt="">' : '<span class="noimg"></span>';
        var who = p.formKey && exists(byId[p.id])
          ? '<a href="' + href(byId[p.id]) + '?form=' + p.formKey + '">' + esc(p.title) + '</a> <span class="form' + (p.tf ? ' tf' : '') + '">' + esc(p.form) + '</span>'
          : linkHTML(p.id) + (p.form ? ' <span class="form">' + esc(p.form) + '</span>' : '');
        return '<tr><td class="who">' + img + '<div>' + who + (p.tier ? '<div class="tier">' + esc(p.tier) + '</div>' : '') + '</div></td>' +
          '<td>' + esc(uniTitle(p.universe)) + '</td>' +
          POWER_CATS.map(function (c) {
            var v = +p.power[c.key] || 0;
            return '<td class="cell" title="' + esc(c.label + ': ' + (v ? c.scale[v - 1] : '\u2014')) + '"><span class="bar"><i style="width:' + v * 10 + '%;background:' + c.color + '"></i></span><b>' + v + '</b></td>';
          }).join('') + '<td class="tot">' + total(p) + '</td></tr>';
      }).join('');
      box.querySelector('table').innerHTML = '<thead>' + head + '</thead><tbody>' + (body || '<tr><td colspan="10" class="empty">No characters rated yet.</td></tr>') + '</tbody>';
      box.querySelectorAll('th').forEach(function (th) {
        if (th.getAttribute('data-k') === sortKey) th.classList.add('on', dir < 0 ? 'desc' : 'asc');
        th.addEventListener('click', function () {
          var k = th.getAttribute('data-k');
          if (k === sortKey) dir = -dir; else { sortKey = k; dir = (k === 'name' || k === 'universe') ? 1 : -1; }
          render();
        });
      });
      box.querySelector('.count').textContent = list.length + (list.length === 1 ? ' entry' : ' entries');
    }
    box.classList.add('ax-rankings');
    box.innerHTML = '<div class="ax-rankings-bar"><label>Universe <select><option value="">All universes</option>' +
      unis.map(function (u) { return '<option value="' + u + '">' + esc(uniTitle(u)) + '</option>'; }).join('') +
      '</select></label><label>Forms <select class="forms"><option value="all">Every form</option><option value="champions">Champion forms only</option></select></label>' +
      '<span class="count"></span><button type="button" class="legend-btn">show scale</button></div>' +
      '<div class="ax-power-legend">' + powerLegend() + '</div>' +
      '<div class="ax-rankings-wrap"><table></table></div>';
    box.querySelector('select').addEventListener('change', function () { uni = this.value; render(); });
    box.querySelector('select.forms').addEventListener('change', function () { formsMode = this.value; render(); });
    box.querySelector('.legend-btn').addEventListener('click', function () {
      box.classList.toggle('show-scale');
      this.textContent = box.classList.contains('show-scale') ? 'hide scale' : 'show scale';
    });
    render();
  }

  /* ------------------------------------------------------------------
     Content notice for universes with mature themes (e.g. Mouthwashing).
     Set `contentNotice` on the universe in the index (or on one page to
     override it); every page of that universe shows it: above the tabs on
     articles, under the hero on portals, otherwise at the top of the page.
     ------------------------------------------------------------------ */
  function initContentNotice() {
    var me = byId[PAGE];
    if (!me) return;
    var u = me.type === 'universe' ? me : byId[me.universe];
    var cn = me.contentNotice || (u && u.contentNotice);
    if (!cn) return;
    var el = document.createElement('div');
    el.className = 'ax-cnotice';
    el.setAttribute('role', 'note');
    el.innerHTML = '<span class="ico" aria-hidden="true">&#9888;</span><div><b>Content Notice.</b> Deals with ' +
      esc(cn) + '. Read at your own discretion.</div>';
    var tabs = document.querySelector('.ax-tabs'), hero = document.querySelector('.ax-hero'), main = document.querySelector('.ax-page');
    if (tabs) tabs.parentNode.insertBefore(el, tabs);
    else if (hero) hero.parentNode.insertBefore(el, hero.nextSibling);
    else if (main) main.insertBefore(el, main.firstChild);
  }

  /* ------------------------------------------------------------------
     Spoiler notice for unreleased (Upcoming) articles
     Uses the page's index `release` vs IDX.current (null = pre-release).
     ------------------------------------------------------------------ */
  function verCmp(a, b) {
    a = String(a).replace(/^v/, '').split('.').map(Number); b = String(b).replace(/^v/, '').split('.').map(Number);
    for (var i = 0; i < 3; i++) { var d = (a[i] || 0) - (b[i] || 0); if (d) return d; }
    return 0;
  }
  function initSpoiler() {
    var me = byId[PAGE], tabs = document.querySelector('.ax-tabs');
    if (!me || !me.release || !tabs) return;
    if (IDX.current && verCmp(me.release, IDX.current) <= 0) return;
    var el = document.createElement('div');
    el.className = 'ax-spoiler';
    el.innerHTML = '<span class="ico" aria-hidden="true">&#9888;</span><div><b>Upcoming content.</b> This article covers ' +
      (me.universe ? esc(uniTitle(me.universe)) + ' story' : 'story') + ' arriving in <b>' + esc(me.release) +
      '</b>, which hasn&rsquo;t been released yet. Read on at your own risk.</div>';
    tabs.parentNode.insertBefore(el, tabs);
  }

  /* ------------------------------------------------------------------
     Theme box:  <div data-theme-audio="audio/champion-themes/<slug>.mp3"></div>
     Hands off to the Archive music player (lore/archive-music.js): the
     credit comes from the track in lore/data/ambience.js whose `file` is
     this theme file, and ▶ plays it there (music on, Follow page off).
     Shows ❚❚ while that track is playing. On a character page with forms,
     initForms() swaps data-theme-audio to the form's theme.audio.
     ------------------------------------------------------------------ */
  function themeTrack(file) {
    var M = window.ArchiveMusic;
    if (M && M.track) return M.track(file);
    var A = window.ARCHIVE_AMBIENCE;
    return (A && (A.tracks || []).filter(function (t) { return t.file === file; })[0]) || null;
  }
  /* by · work (year), as in the music player */
  function themeSource(t) {
    var w = esc(t.work || '') + (t.year ? ' (' + esc(t.year) + ')' : '');
    return t.by ? esc(t.by) + ' &middot; ' + w : w;
  }
  function renderTheme(box) {
    var file = box.getAttribute('data-theme-audio') || '', t = themeTrack(file);
    var M = window.ArchiveMusic, st = M && M.state ? M.state() : null;
    var known = !!window.ARCHIVE_AMBIENCE, isCur = !!(t && st && st.track === t.id);
    var on = isCur && st.playing, missing = isCur && st.missing;
    box.classList.add('ax-theme');
    var key = file + '|' + (t ? t.id : known ? '-' : '?');
    if (box._themeKey !== key) {
      box._themeKey = key;
      box.innerHTML = '<button type="button">&#9654;</button><div><div class="k">Theme</div>' +
        (t ? '<div class="tr">' + esc(t.title) + '</div>' +
             '<div class="og">Original: &ldquo;' + esc(t.original) + '&rdquo;</div>' +
             '<div class="src">' + themeSource(t) + '</div>'
           : '<div class="src">' + (known ? 'Not in the music library yet' : 'Loading&hellip;') + '</div>') + '</div>';
    }
    var btn = box.querySelector('button');
    box.classList.toggle('playing', !!on);
    box.classList.toggle('missing', !t || !!missing);
    btn.disabled = !t || !M || !!missing;
    btn.innerHTML = on ? '&#10074;&#10074;' : '&#9654;';
    btn.setAttribute('aria-label', on ? 'Pause music' : 'Play theme in the music player' + (t ? ': ' + t.title : ''));
    btn.title = missing ? 'Audio file not found' : (t && !M ? 'Music player not loaded' : '');
  }
  function initTheme() {
    var boxes = document.querySelectorAll('[data-theme-audio]');
    if (!boxes.length) return;
    boxes.forEach(function (box) {
      renderTheme(box);
      box.addEventListener('click', function (ev) {
        var b = ev.target.closest('button'), M = window.ArchiveMusic;
        if (!b || b.disabled || !M) return;
        var t = themeTrack(box.getAttribute('data-theme-audio')), st = M.state();
        if (!t) return;
        if (st.playing && st.track === t.id) M.pause(); else M.pick(t.id);
      });
    });
    /* the player says what it is doing; boxes mirror it */
    on(document, 'archive:music', function () {
      document.querySelectorAll('[data-theme-audio]').forEach(renderTheme);
    });
  }

  /* ------------------------------------------------------------------
     Forms (characters with several Champion forms / transformations)
     Index entry `forms: [...]`. Markup hooks inside the infobox:
       <div data-forms></div>                 tab strip (above the portrait)
       <img data-form-img>  <div data-form-caption>  <div data-form-credit>
       <div data-form-card></div>             Champion / transformation note
       <div data-theme-audio data-form-theme> Theme box (form's theme.audio)
       <div data-form-champions></div>        list of every Champion sheet
     and <div data-power data-form-power> for the Power overview.
     ?form=<key> in the URL opens a form directly.
     ------------------------------------------------------------------ */
  function initForms() {
    var me = byId[PAGE];
    if (!me || !me.forms || !me.forms.length) return;
    var forms = me.forms, byKey = {};
    forms.forEach(function (f) { byKey[f.key] = f; });
    function champOf(f) { return f.kind === 'transformation' ? byKey[f.of] : f; }
    function sheetLink(f, text) {
      return f.built ? '<a href="' + ROOT + f.champion + '">' + text + '</a>'
                     : '<span class="ax-soon" title="Champion sheet not built yet">' + text + '</span>';
    }

    document.querySelectorAll('[data-form-champions]').forEach(function (el) {
      el.innerHTML = forms.filter(function (f) { return f.kind === 'champion'; }).map(function (f) {
        var tfs = forms.filter(function (t) { return t.of === f.key; }).map(function (t) { return esc(t.name); });
        return '<div class="ax-champ"><span class="sw" style="background:' + f.color + '"></span><div>' +
          sheetLink(f, esc(f.name)) + ' <span class="sub">' + esc(f.role) + (f.built ? '' : ' &middot; sheet coming') + '</span>' +
          (tfs.length ? '<div class="sub">Transforms: ' + tfs.join(', ') + '</div>' : '') + '</div></div>';
      }).join('');
    });

    var strip = document.querySelector('[data-forms]');
    if (!strip) return;
    var ib = strip.closest('.ax-infobox') || document.body;
    var img = ib.querySelector('[data-form-img]'), cap = ib.querySelector('[data-form-caption]'),
        credit = ib.querySelector('[data-form-credit]'), card = ib.querySelector('[data-form-card]'),
        theme = ib.querySelector('[data-form-theme]'), power = document.querySelector('[data-form-power]');
    strip.classList.add('ax-forms');
    strip.setAttribute('role', 'tablist');
    strip.innerHTML = '<div class="k">Form</div><div class="b">' + forms.map(function (f) {
      var tip = f.kind === 'transformation' ? f.name + ' (transformation of ' + byKey[f.of].name + ')' : f.name + ' (Champion · ' + f.role + ')';
      return '<button type="button" role="tab" class="' + (f.kind === 'transformation' ? 'tf' : '') + '" data-form="' + f.key + '" style="--fc:' + f.color + '" title="' + esc(tip) + '">' + esc(f.tab) + '</button>';
    }).join('') + '</div>';

    /* the form's backdrop (lore/data/ambience.js champions): a Champion form uses its sheet's backdrop; a
       transformation uses that sheet's forms[<id>] (sheetForm, else its key; 'ss-rage' also tries 'rage') */
    function formBackdrop(f, ch) {
      var tf = f.kind === 'transformation', id = tf ? (f.sheetForm || f.key) : null, ev,
          d = { champion: ch && ch.champion ? String(ch.champion).replace(/^.*\//, '').replace(/\.html$/, '') : null, form: id,
                alt: tf && f.of && f.key.indexOf(f.of + '-') === 0 ? f.key.slice(f.of.length + 1) : null, url: location.href };
      window.ARCHIVE_FORM = d;
      try { ev = new CustomEvent('archive:form', { detail: d }); }
      catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('archive:form', false, false, d); }
      document.dispatchEvent(ev);
    }
    /* the music follows a form switch the reader makes: if the old form's theme is playing and the
       new form has a different one, switch to it (Follow page on: the player re-reads ?form=), as on
       the Champion sheets (js/champion-sheet.js themeFollowsForm) */
    function formTrack(f) { var th = f && (f.theme || champOf(f).theme); return th ? themeTrack(th.audio) : null; }
    function musicFollowsForm(prev, next) {
      var M = window.ArchiveMusic, a = formTrack(prev), b = formTrack(next);
      if (!M || !a || !b || a === b) return;
      var st = M.state();
      if (!st.on || st.track !== a.id) return;
      if (st.follow) {
        var ev;
        try { ev = new CustomEvent('archive:ambience', { detail: { url: location.href } }); }
        catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('archive:ambience', false, false, { url: location.href }); }
        document.dispatchEvent(ev);
      } else M.pick(b.id);
    }
    var shown = null;
    function set(key, push) {
      var f = byKey[key] || forms[0], ch = champOf(f), prev = shown;
      shown = f;
      strip.querySelectorAll('button').forEach(function (b) {
        var on = b.getAttribute('data-form') === f.key;
        b.classList.toggle('active', on); b.setAttribute('aria-selected', on);
      });
      [ib, power].forEach(function (el) { if (el) { el.classList.add('ax-formed'); el.style.setProperty('--accent', f.color); } });
      if (img) {
        img.src = ROOT + f.image;
        img.alt = me.title + ' (' + f.name + ')';
        img.setAttribute('data-caption', me.title + ' · ' + f.name);
      }
      if (cap) cap.textContent = f.kind === 'transformation' ? f.name + ' · transformation' : f.name + ' · Champion portrait';
      if (credit) { credit.setAttribute('data-credit-for', f.image); credit.innerHTML = creditHTML(f.image); }
      if (card) {
        card.innerHTML = (f.kind === 'transformation'
          ? '<div class="k">Transformation</div><div>Unlocked by the ' + sheetLink(ch, esc(ch.name) + ' Champion') + ' <span class="sub">(' + esc(ch.role) + ')</span></div>'
          : '<div class="k">Champion &middot; ' + esc(f.role) + '</div><div>' + (f.built ? sheetLink(f, 'View the ' + esc(f.key === forms[0].key ? me.title : me.title + ' (' + f.name + ')') + ' Champion page &rarr;') : '<span class="sub">Champion sheet coming soon</span>') + '</div>') +
          (f.era ? '<div class="era"><span class="sub">Defining era:</span> ' + esc(f.era) + '</div>' : '');
      }
      if (theme) {
        var t = f.theme || ch.theme;
        theme.style.display = t ? '' : 'none';
        if (t && theme.getAttribute('data-theme-audio') !== t.audio) {
          theme.setAttribute('data-theme-audio', t.audio);
          renderTheme(theme);
        }
      }
      if (power && f.power) renderPowerBox(power, f.power, f.tier || '', f.name);
      formBackdrop(f, ch);
      if (push && window.history && history.replaceState) {
        var u = new URL(location.href);
        if (f.key === forms[0].key) u.searchParams.delete('form'); else u.searchParams.set('form', f.key);
        history.replaceState(null, '', u.toString());
      }
      if (push && prev && prev !== f) musicFollowsForm(prev, f);
    }
    strip.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-form]');
      if (b) set(b.getAttribute('data-form'), true);
    });
    strip.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      var i = forms.indexOf(byKey[strip.querySelector('button.active').getAttribute('data-form')]);
      i = (i + (ev.key === 'ArrowRight' ? 1 : -1) + forms.length) % forms.length;
      set(forms[i].key, true);
      strip.querySelector('button[data-form="' + forms[i].key + '"]').focus();
    });
    var q = null;
    try { q = new URLSearchParams(location.search).get('form'); } catch (e) { q = null; }
    set(q && byKey[q] ? q : forms[0].key, false);
    /* gallery "show this form" buttons: <a data-show-form="ss"> */
    document.querySelectorAll('[data-show-form]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        set(a.getAttribute('data-show-form'), true);
        var t = document.querySelector('.ax-tab[data-tab="article"]'); if (t) t.click();
        ib.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ------------------------------------------------------------------
     Hover previews (Fandom-style page previews) on built/legacy links
     ------------------------------------------------------------------ */
  function initPreviews() {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var card = document.createElement('div');
    card.className = 'ax-preview';
    document.body.appendChild(card);
    var timer = null, current = null;
    function entryFor(a) {
      if (a.closest('.ax-header, .ax-crumbs, .ax-menu, .ax-search-results, .ax-preview') || a.classList.contains('mem-link')) return null;
      var id = a.getAttribute('data-link');
      var e = id ? byId[id] : null;
      if (!e) {
        var href = (a.getAttribute('href') || '').split('?')[0];
        IDX.pages.concat(IDX.universes).some(function (p) { if (exists(p) && href && href === ROOT + p.path) { e = p; return true; } return false; });
      }
      if (a.classList.contains('ax-red')) return e && !exists(e) && e.blurb ? e : null;  /* placeholders: only with a blurb */
      return e && exists(e) && e.id !== PAGE && (e.blurb || e.image || e.icon || e.banner) ? e : null;
    }
    function show(a, e) {
      var img = e.preview || e.image || e.icon || e.banner;
      var kick = [TYPE_LABEL[e.type] || '', e.universe ? uniTitle(e.universe) : '', e.anchor ? uniTitle(e.anchor) : ''].filter(Boolean).join(' \u00b7 ');
      card.innerHTML = (img ? '<div class="pi" style="background-image:url(\'' + ROOT + img + '\')' + (e.previewPos ? ';background-position:' + esc(e.previewPos) : '') + '"></div>' : '') +
        '<div class="pb"><div class="pk">' + esc(kick) + '</div><div class="pt">' + esc(e.title) + '</div>' +
        (e.blurb ? '<div class="pd">' + esc(e.blurb) + '</div>' : '') +
        (e.release && !(IDX.current && verCmp(e.release, IDX.current) <= 0) ? '<span class="ax-pill ax-pill--upcoming">Upcoming &middot; ' + esc(e.release) + '</span>' : '') +
        (!exists(e) ? '<span class="ax-chip ax-chip--stub">Not written yet</span>' : '') + '</div>';
      card.classList.toggle('has-img', !!img);
      var r = a.getBoundingClientRect(), w = 320;
      var left = Math.min(Math.max(8, r.left + window.scrollX), window.scrollX + document.documentElement.clientWidth - w - 12);
      card.style.left = left + 'px';
      card.style.top = (r.bottom + window.scrollY + 8) + 'px';
      card.classList.add('show');
      var cr = card.getBoundingClientRect();
      if (cr.bottom > window.innerHeight - 8) card.style.top = (r.top + window.scrollY - cr.height - 8) + 'px';
    }
    function hide() { clearTimeout(timer); card.classList.remove('show'); current = null; }
    on(document, 'mouseover', function (ev) {
      var a = ev.target.closest && ev.target.closest('a');
      if (!a || a === current) return;
      var e = entryFor(a);
      clearTimeout(timer);
      if (!e) { if (!ev.target.closest('.ax-preview')) hide(); return; }
      current = a;
      timer = setTimeout(function () { show(a, e); }, 280);
    });
    on(document, 'mouseout', function (ev) {
      var a = ev.target.closest && ev.target.closest('a');
      if (a && a === current && !(ev.relatedTarget && a.contains(ev.relatedTarget))) hide();
    });
    on(window, 'scroll', hide, { passive: true });
  }

  /* ------------------------------------------------------------------
     Footnotes (Fandom <ref>):
       a claim.<sup data-ref>Source: <a data-link="the-deathly-hallows"></a>, "The Forest"</sup>
       name one to reuse it:  <sup data-ref="forest">…</sup> … later <sup data-ref="forest"></sup>
       the list:  <ol class="ax-refs" data-references></ol>  (under "Notes and references")
     Numbers follow reading order; hovering a number shows its source.
     ------------------------------------------------------------------ */
  /* inline spoilers: <span class="ax-spoiler-text">…</span> blurred until hovered, focused or tapped */
  function initSpoilers() {
    document.querySelectorAll('.ax-spoiler-text').forEach(function (el) {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', 'Spoiler: activate to reveal');
      if (!el.title) el.title = 'Spoiler: hover or tap to reveal';
      function reveal(e) {
        if (el.classList.contains('revealed')) return;
        e.preventDefault(); el.classList.add('revealed'); el.removeAttribute('role'); el.removeAttribute('aria-label');
      }
      el.addEventListener('click', reveal);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') reveal(e); });
    });
  }
  function initRefs() {
    var list = document.querySelector('[data-references]');
    var sups = document.querySelectorAll('sup[data-ref]');
    if (!list || !sups.length) return;
    var byKey = {}, order = [];
    sups.forEach(function (sup) {
      var html = sup.innerHTML.trim();
      var key = sup.getAttribute('data-ref') || html;
      var r = byKey[key];
      if (!r) { r = byKey[key] = { n: order.length + 1, html: html, uses: [] }; order.push(r); }
      else if (!r.html && html) r.html = html;
      var id = 'cite-ref-' + r.n + (r.uses.length ? '-' + r.uses.length : '');
      r.uses.push(id);
      sup.id = id;
      sup.className = 'ax-ref';
      sup.setAttribute('data-note', r.n);
      sup.innerHTML = '<a href="#cite-note-' + r.n + '">[' + r.n + ']</a>';
    });
    list.innerHTML = order.map(function (r) {
      var back = r.uses.length === 1
        ? '<a class="up" href="#' + r.uses[0] + '" title="Back to the text">&uarr;</a>'
        : '<span class="up">&uarr;</span><span class="back">' + r.uses.map(function (u, i) {
            return '<a href="#' + u + '" title="Back to the text">' + String.fromCharCode(97 + i) + '</a>'; }).join('') + '</span>';
      return '<li id="cite-note-' + r.n + '"><span class="n">' + r.n + '.</span>' + back + ' <span class="txt">' + (r.html || '<i>Source missing</i>') + '</span></li>';
    }).join('');
    var tip = document.createElement('div');
    tip.className = 'ax-reftip';
    document.body.appendChild(tip);
    var hideT = null;
    function hide() { tip.classList.remove('show'); }
    document.querySelectorAll('sup.ax-ref').forEach(function (sup) {
      sup.addEventListener('mouseenter', function () {
        clearTimeout(hideT);
        var li = document.getElementById('cite-note-' + sup.getAttribute('data-note'));
        tip.innerHTML = li ? li.querySelector('.txt').innerHTML : '';
        var r = sup.getBoundingClientRect();
        tip.classList.add('show');
        var w = tip.offsetWidth;
        tip.style.left = Math.max(8, Math.min(r.left + window.scrollX - 12, window.scrollX + document.documentElement.clientWidth - w - 12)) + 'px';
        tip.style.top = (r.bottom + window.scrollY + 6) + 'px';
      });
      sup.addEventListener('mouseleave', function () { hideT = setTimeout(hide, 250); });
    });
    tip.addEventListener('mouseenter', function () { clearTimeout(hideT); });
    tip.addEventListener('mouseleave', hide);
    on(window, 'scroll', hide, { passive: true });
  }

  /* ------------------------------------------------------------------
     Image credits (data/image-credits.js, keyed by path from site root)
     Every credit line comes from the one formatter there,
     window.IMAGE_CREDIT.html(), so it reads the same on every page.
     Gallery figures and in-text images (<figure class="ax-thumb">) get a
     credit line automatically.
     ------------------------------------------------------------------ */
  var CREDITS = window.IMAGE_CREDITS || {};
  function creditPath(img) {
    var src = img.getAttribute('src') || '';
    if (ROOT && src.indexOf(ROOT) === 0) src = src.slice(ROOT.length);
    return src;
  }
  function creditFor(img) { return CREDITS[creditPath(img)] || null; }
  function creditHTML(path) {
    var IC = window.IMAGE_CREDIT;
    return IC ? IC.html(path, { none: 'none' }) : '<span class="cr-none none">Artist uncredited</span>';
  }
  function initCredits() {
    /* explicit slots:  <div data-credit-for="images/…jpg"></div> */
    document.querySelectorAll('[data-credit-for]').forEach(function (el) {
      el.innerHTML = creditHTML(el.getAttribute('data-credit-for'));
    });
    document.querySelectorAll('.ax-gallery figure, figure.ax-thumb').forEach(function (fig) {
      var img = fig.querySelector('img'), cap = fig.querySelector('figcaption');
      if (!img || !cap) return;
      var c = creditFor(img), line = document.createElement('span');
      line.className = 'credit' + (c ? '' : ' none');
      line.innerHTML = creditHTML(creditPath(img));
      cap.appendChild(line);
    });
  }

  /* (Retired 2026-12-19: clearSectionFloats/initSectionFloats used to push each
     h2 below any floated thumb above it. Headings and section dividers now wrap
     around in-text images instead; see "Wrapping around images" in archive.css.) */

  /* hide images whose file is missing, keep layout tidy */
  function initImageFallbacks() {
    document.querySelectorAll('img[data-fallback]').forEach(function (img) {
      img.addEventListener('error', function () { img.closest(img.getAttribute('data-fallback')) && (img.closest(img.getAttribute('data-fallback')).style.display = 'none'); });
    });
  }

  /* ------------------------------------------------------------------
     Page setup. init() runs on load, and again (via archive-shell.js)
     after every seamless page swap; teardown() runs before each swap.
     ------------------------------------------------------------------ */
  function teardown() {
    if (CTRL) CTRL.abort();
    CTRL = null;
  }
  function init() {
    teardown();
    CTRL = window.AbortController ? new AbortController() : null;
    ROOT = document.documentElement.getAttribute('data-root') || '';
    PAGE = document.body.getAttribute('data-page') || '';
  renderHeader();
  initMemories();
  initMemoryArt();
  initHubs();
  initSeq();
  initNavbox();
  initRefs();
  initSpoilers();
  resolveLinks();
  initMemLinks();
  initTOC();
  initTabs();
  initContentNotice();
  initSpoiler();
  initPower();
  initRankings();
  initTheme();
  initPreviews();
  initCredits();
  initForms();
  initLightbox();
  initImageFallbacks();
  }

  window.ArchiveJS = { init: init, teardown: teardown };
  init();

  /* the persistent shell (seamless navigation, backdrops, music) */
  if (!window.ArchiveShell && !document.querySelector('script[src$="archive-shell.js"]')) {
    var sh = document.createElement('script');
    sh.src = ROOT + 'lore/archive-shell.js';
    document.body.appendChild(sh);
  }
})();
