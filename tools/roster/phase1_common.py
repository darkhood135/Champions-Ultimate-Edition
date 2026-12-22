"""Shared helpers for the Phase 1 roster tests (Champions page rework).

Every test reads the site from two folders up (tools/roster -> site root), or --root.
The old page is `git show HEAD:champions.html` (or --old FILE). It is never written to the
site: Playwright serves it at /champions-old.html by intercepting that one request.
Pages are served by tools/p4/range_server.py (HTTP Range, like GitHub Pages).
"""
import argparse, json, os, socket, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
# results stay out of git: Claude outputs/ is ignored
OUT = os.path.join(DEFAULT_ROOT, 'Claude outputs', 'champion-page-build', 'tools', 'roster')
RANGE_SERVER = os.path.join(HERE, '..', 'p4', 'range_server.py')


def args(extra=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=DEFAULT_ROOT, help='site root (default: two folders up)')
    ap.add_argument('--old', help='old champions.html to compare against (default: git show HEAD:champions.html)')
    ap.add_argument('--out', default=OUT, help='where to write results/screens')
    ap.add_argument('--server', default=RANGE_SERVER, help='range_server.py')
    if extra: extra(ap)
    a = ap.parse_args()
    a.root = os.path.abspath(a.root)
    os.makedirs(a.out, exist_ok=True)
    return a


def old_html(a):
    if a.old:
        return open(a.old, 'rb').read()
    return subprocess.check_output(['git', 'show', 'HEAD:champions.html'], cwd=a.root)


def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p


class Server:
    def __init__(self, a):
        self.port = free_port()
        self.proc = subprocess.Popen([sys.executable, a.server, str(self.port), a.root],
                                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(50):
            try:
                socket.create_connection(('127.0.0.1', self.port), 0.2).close(); break
            except OSError:
                time.sleep(0.1)
        self.base = 'http://127.0.0.1:%d/' % self.port

    def close(self):
        self.proc.terminate()
        try: self.proc.wait(3)
        except Exception: self.proc.kill()

    def __enter__(self): return self
    def __exit__(self, *e): self.close()


def serve_old(context_or_page, html):
    """Answer /champions-old.html with the old page (any origin, file:// included)."""
    context_or_page.route('**/champions-old.html', lambda route: route.fulfill(
        status=200, content_type='text/html; charset=utf-8', body=html))


def settled(page, timeout=20000):
    page.wait_for_function('window.__ROSTER_PAGE__ && window.__ROSTER_PAGE__.pending() === 0', timeout=timeout)


def file_url(root, rel):
    from pathlib import Path
    return Path(os.path.join(root, rel)).as_uri()


class Report:
    def __init__(self, name):
        self.name = name; self.rows = []; self.failed = 0

    def check(self, ok, what, detail=''):
        self.rows.append({'ok': bool(ok), 'what': what, 'detail': detail})
        if not ok: self.failed += 1
        print(('PASS  ' if ok else 'FAIL  ') + what + (('  — ' + str(detail)) if detail != '' else ''))
        return ok

    def note(self, what):
        self.rows.append({'ok': None, 'what': what, 'detail': ''}); print('note  ' + what)

    def save(self, out):
        os.makedirs(out, exist_ok=True)
        p = os.path.join(out, self.name + '-results.json')
        json.dump({'test': self.name, 'failed': self.failed, 'rows': self.rows}, open(p, 'w'), indent=1)
        print('\n%s: %d check(s) failed. Results: %s' % (self.name, self.failed, p))
        return 1 if self.failed else 0


# ---------- Phase 2 helpers (layout): the filters live in a rail (1500px+), a drawer or a bottom
# sheet, and link/tag categories start folded. These click like a person would: open the drawer
# if there is one, unfold the pill's section/category, click the pill. close_filters() before using
# the toolbar again (the page behind an open drawer is inert).
def filters_modal(pg):
    return pg.is_visible('#filter-toggle')


def open_filters(pg):
    if filters_modal(pg) and pg.get_attribute('#filter-toggle', 'aria-expanded') != 'true':
        pg.click('#filter-toggle')
        pg.wait_for_selector('#filter-panel.open')


def close_filters(pg):
    if pg.get_attribute('#filter-toggle', 'aria-expanded') == 'true':
        pg.keyboard.press('Escape')
        pg.wait_for_selector('#filter-panel.open', state='detached')


UNFOLD = """sel => { const p = document.querySelector(sel); const heads = [];
  for (let n = p && p.parentElement; n && n.id !== 'filter-groups'; n = n.parentElement) {
    if (n.classList.contains('filter-cat') || n.classList.contains('filter-sec')) {
      const h = n.querySelector(':scope > .fold-head');
      if (h && h.getAttribute('aria-expanded') === 'false') heads.unshift(h);
    }
  }
  heads.forEach((h, i) => h.setAttribute('data-unfold', i)); return heads.length; }"""


def pill(pg, cat, value):
    open_filters(pg)
    sel = '.filter-pills[data-category="%s"] .filter-pill[data-value="%s"]' % (cat, value)
    n = pg.evaluate(UNFOLD, sel)
    for i in range(n):
        pg.click('[data-unfold="%d"]' % i)
    pg.evaluate("() => document.querySelectorAll('[data-unfold]').forEach(h => h.removeAttribute('data-unfold'))")
    pg.click(sel)
