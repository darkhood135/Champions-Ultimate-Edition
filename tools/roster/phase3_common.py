"""Shared helpers for the Phase 3 roster tests (shell, spotlight, pin, backdrop).

Same setup as the Phase 1/2 tests (phase1_common.py): the site is served by tools/p4/range_server.py,
results go to <name>-results.json beside the scripts. The Archive's shell is on the page now, so the
backdrop layer (.axa-bd) and the music player (.axm) are real.
"""
import phase1_common as C

AUTOPLAY = ['--autoplay-policy=no-user-gesture-required']

SPOT = '() => window.__ROSTER_PAGE__.spot()'
ENTRY = "() => window.ARCHIVE_PAGE_ENTRY('champions.html')"
# the backdrop that is showing: the layer with .on, as a site path ('' when none)
BD = """() => { const l = document.querySelector('.axa-bd-layer.on'); if (!l || !document.documentElement.classList.contains('ax-bd')) return '';
  const m = /url\\("?(.*?)"?\\)$/.exec(l.style.backgroundImage || ''); if (!m) return '';
  return decodeURIComponent(new URL(m[1]).pathname).replace(/^\\//, ''); }"""
DIM = "() => parseFloat(getComputedStyle(document.querySelector('.axa-bd')).getPropertyValue('--axa-dim')) || 0"
ACTIVE = """() => { const a = document.activeElement; if (!a || a === document.body) return 'body';
  const cell = a.closest('.card-cell');
  return (cell ? cell.dataset.slug + ':' : '') + (a.classList.contains('champion-card') ? 'card'
    : a.getAttribute('data-k') ? 'sp:' + a.getAttribute('data-k') : (a.id || a.className || a.tagName)); }"""


def expected_backdrop(pg, slug, form=None):
    """What lore/data/ambience.js says the pinned Champion (and form) shows: (src, dim)."""
    return pg.evaluate("""([s, f]) => { const c = (window.ARCHIVE_AMBIENCE.champions || {})[s]; if (!c) return null;
      const fo = f && c.forms && c.forms[f];
      if (fo && fo.backdrop) return [fo.backdrop, fo.dim != null ? fo.dim : (c.dim || 0)];
      return [c.backdrop, c.dim || 0]; }""", [slug, form])


def universe_backdrop(pg, uid):
    return pg.evaluate("""u => { const x = (window.ARCHIVE_AMBIENCE.universes || []).find(v => v.id === u); return x ? [x.backdrop || '', x.dim || 0] : ['', 0]; }""", uid)


def open_page(browser, S, w, h=900, q='', touch=None, reduced=False, args=None, init=None):
    phone = w < 1000
    touch = phone if touch is None else touch
    ctx = browser.new_context(viewport={'width': w, 'height': h}, is_mobile=touch, has_touch=touch,
                              reduced_motion='reduce' if reduced else 'no-preference')
    if init: ctx.add_init_script(init)
    pg = ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(S.base + 'champions.html' + q)
    C.settled(pg)
    pg.wait_for_function("() => window.ArchiveAmbience && document.querySelector('.axm-pill')", timeout=15000)
    pg.wait_for_timeout(600)
    pg.errors = errors
    return ctx, pg


def wait_backdrop(pg, src, timeout=4000):
    try:
        pg.wait_for_function("src => (%s)() === src" % BD, arg=src, timeout=timeout)
        return True
    except Exception:
        return False


def cell(pg, slug):
    return '.card-cell[data-slug="%s"]' % slug


def scroll_to(pg, slug):
    pg.evaluate("""s => { const c = document.querySelector('.card-cell[data-slug="' + s + '"]');
      window.scrollTo(0, c.getBoundingClientRect().top + scrollY - innerHeight / 2 + 100); }""", slug)
    pg.wait_for_timeout(250)


def center(pg, sel):
    b = pg.locator(sel).bounding_box()
    return b['x'] + b['width'] / 2, b['y'] + b['height'] / 2
