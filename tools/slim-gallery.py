#!/usr/bin/env python3
"""slim-gallery.py: keep at most 6 gallery photos per strain, 900px, q72 (re-encode only)."""
import json, os
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
D = os.path.join(ROOT, 'src/assets/img/strains')
m = json.load(open(os.path.join(ROOT, 'src/content/media.json')))
kept = 0
for slug, e in m['strains'].items():
    keep, drop = e['gallery'][:6], e['gallery'][6:]
    for g in drop:
        p = os.path.join(D, g['file'])
        if os.path.exists(p): os.remove(p)
    for g in keep:
        p = os.path.join(D, g['file']); im = Image.open(p)
        s = min(1, 900 / max(im.size))
        if s < 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        im.save(p, 'WEBP', quality=72, method=5); g['w'], g['h'] = im.size; kept += 1
    e['gallery'] = keep
json.dump(m, open(os.path.join(ROOT, 'src/content/media.json'), 'w'), indent=1)
tot = sum(os.path.getsize(os.path.join(D, f)) for f in os.listdir(D))
print('gallery kept', kept, 'strains dir MB', round(tot / 1e6, 1))
