#!/usr/bin/env python3
"""Shelf-bar strips for champions.html (Champions page rework, Phase 3, 2026-12-20).

Each universe shelf header shows a faint strip of its universe backdrop. The full backdrops are
1920x1080 (48-304 KB each); a header only ever shows a thin band of one. This cuts that band
around the backdrop's focus point and saves it small:

    images/backdrops/strips/<universe id>.webp      (1280 px wide, webp)
    images/backdrops/strips/strips.json             what each strip was cut from (path, md5, focus)

champions.html uses the strip when it exists and falls back to the full backdrop when it doesn't.
check_roster.js warns when a universe's strip is missing, or when its backdrop or focus has
changed since the strip was cut (it compares the md5 in strips.json). Rerun this after
changing a universe backdrop or its focus in lore/data/ambience.js:

    python3 tools/roster/make_strips.py [--root SITE] [--check]

--check only reports (exit 1 if anything is missing or stale); without it, missing or stale strips
are written (existing up-to-date strips are left alone, so reruns change nothing).
Needs Python 3 with Pillow (webp support) and Node (to read lore/data/ambience.js).
"""
import argparse, hashlib, io, json, os, subprocess, sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = 'images/backdrops/strips'
WIDTH = 1280          # strip width in px (headers are at most ~1,120 CSS px wide)
BAND = 0.26           # share of the source height kept around the focus (a phone header shows ~24%)
QUALITY = 62


def read_universes(root):
    js = ("global.window=global;require(%s);"
          "process.stdout.write(JSON.stringify((window.ARCHIVE_AMBIENCE||{}).universes||[]))"
          % json.dumps(os.path.join(root, 'lore/data/ambience.js')))
    out = subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout
    return [u for u in json.loads(out) if u.get('backdrop')]


def focus_y(focus):
    try:
        parts = str(focus or '50% 50%').split()
        y = parts[1] if len(parts) > 1 else parts[0]
        return max(0.0, min(1.0, float(y.rstrip('%')) / 100.0))
    except ValueError:
        return 0.5


def md5(path):
    with open(path, 'rb') as f:
        return hashlib.md5(f.read()).hexdigest()


def cut(src_path, focus):
    im = Image.open(src_path).convert('RGB')
    w, h = im.size
    band = max(1, round(h * BAND))
    # the point CSS shows for background-position: <x> <y>% on a cover-fit header
    centre = focus_y(focus) * h
    top = int(round(min(max(0, centre - band / 2), h - band)))
    im = im.crop((0, top, w, top + band))
    out_h = max(1, round(band * WIDTH / w))
    im = im.resize((WIDTH, out_h), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=QUALITY, method=6)
    return buf.getvalue(), (WIDTH, out_h)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.normpath(os.path.join(HERE, '..', '..')))
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    root = a.root
    out_dir = os.path.join(root, OUT_DIR)
    man_path = os.path.join(out_dir, 'strips.json')
    try:
        with open(man_path, encoding='utf-8') as f:
            manifest = json.load(f)
    except (OSError, ValueError):
        manifest = {}

    problems, wrote = [], []
    universes = read_universes(root)
    for u in universes:
        uid, src = u['id'], u['backdrop']
        src_path = os.path.join(root, src)
        if not os.path.isfile(src_path):
            problems.append('%s: backdrop %s not found' % (uid, src))
            continue
        want = {'src': src, 'md5': md5(src_path), 'focus': u.get('focus') or '50% 50%'}
        dst = os.path.join(out_dir, uid + '.webp')
        have = manifest.get(uid)
        fresh = os.path.isfile(dst) and have and all(have.get(k) == want[k] for k in want)
        if fresh:
            continue
        why = 'missing' if not os.path.isfile(dst) else 'stale (backdrop or focus changed)'
        if a.check:
            problems.append('%s: strip %s' % (uid, why))
            continue
        data, size = cut(src_path, want['focus'])
        os.makedirs(out_dir, exist_ok=True)
        with open(dst, 'wb') as f:                  # written in place
            f.write(data)
        want['size'] = '%dx%d' % size
        manifest[uid] = want
        wrote.append('%s  %s  %d KB  (%s)' % (uid, want['size'], round(len(data) / 1024), why))

    if not a.check and wrote:
        with open(man_path, 'w', encoding='utf-8', newline='\n') as f:
            json.dump(manifest, f, indent=2, sort_keys=True)
            f.write('\n')

    for line in wrote:
        print('wrote ' + line)
    for p in problems:
        print('PROBLEM ' + p)
    if not wrote and not problems:
        print('All %d strips are up to date.' % len(universes))
    sys.exit(1 if problems else 0)


if __name__ == '__main__':
    main()
