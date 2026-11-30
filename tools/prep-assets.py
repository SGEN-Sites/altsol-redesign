#!/usr/bin/env python3
"""prep-assets.py: build src/assets from the capture and the generated stills.
    python3 -I tools/prep-assets.py
Client media (strain cut-outs, gallery photos, jar frames, buds, marks, award) is resized and re-encoded only,
never altered. Generated stills (private/gen/stills) are graded to the palette, cropped, encoded to WebP and
labelled: XMP DigitalSourceType trainedAlgorithmicMedia plus a JSON sidecar (src/assets/img/gen/PROVENANCE.json).
"""
import json, os, re, shutil, hashlib
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = os.path.join(ROOT, 'src/assets')
inv = json.load(open(os.path.join(ROOT, 'audit/image-inventory.json')))['images']
by = {im['src']: im for im in inv}
strains = json.load(open(os.path.join(ROOT, 'src/content/strains.json')))
drop = json.load(open(os.path.join(ROOT, 'src/content/drop.json')))

def resolve(u):
    for k in (u, 'https://www.altsol.co' + u if u.startswith('/') else u):
        if k in by and by[k].get('localFile'):
            return os.path.join(ROOT, by[k]['localFile'])
    return None

def save_webp(im, path, q=82, xmp=None):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    kw = dict(quality=q, method=6)
    if xmp: kw['xmp'] = xmp
    im.save(path, 'WEBP', **kw)

def fit(im, max_w=None, max_h=None):
    w, h = im.size; s = 1.0
    if max_w and w > max_w: s = min(s, max_w / w)
    if max_h and h > max_h: s = min(s, max_h / h)
    return im.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS) if s < 1 else im

def trim_alpha(im, pad=8):
    if im.mode != 'RGBA': return im
    bb = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    if not bb: return im
    l, t, r, b = bb
    return im.crop((max(0, l - pad), max(0, t - pad), min(im.width, r + pad), min(im.height, b + pad)))

manifest = {'strains': {}, 'drop': {}, 'gen': {}}

# ---- strains: hero cut-out (trimmed) at two sizes + gallery photos ----
for s in strains:
    slug = s['slug']; entry = {'gallery': []}
    for i, u in enumerate(s['gallery']):
        p = resolve(u)
        if not p: continue
        im = Image.open(p)
        if i == 0:
            im = trim_alpha(im.convert('RGBA'))
            big = fit(im, max_h=1000); small = fit(im, max_h=520)
            save_webp(big, f'{OUT}/img/strains/{slug}.webp', 84); save_webp(small, f'{OUT}/img/strains/{slug}-s.webp', 80)
            entry['hero'] = {'w': big.width, 'h': big.height, 'sw': small.width, 'sh': small.height, 'alpha': True}
        else:
            im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
            alpha = im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] < 250
            if alpha: im = trim_alpha(im)
            g = fit(im, max_w=1100, max_h=1100)
            save_webp(g, f'{OUT}/img/strains/{slug}-g{i}.webp', 80)
            entry['gallery'].append({'file': f'{slug}-g{i}.webp', 'w': g.width, 'h': g.height, 'alpha': bool(alpha)})
    manifest['strains'][slug] = entry

# ---- this week's drop product images (live locator cut-outs) ----
for mk in ('dc', 'wv'):
    for f in drop[mk]['families']:
        p = resolve(f['image'])
        if not p: continue
        name = re.sub(r'[^a-z0-9]+', '-', f['name'].lower()).strip('-')
        im = trim_alpha(Image.open(p).convert('RGBA'))
        big = fit(im, max_h=900)
        save_webp(big, f'{OUT}/img/drop/{name}.webp', 84)
        manifest['drop'][name] = {'w': big.width, 'h': big.height}

# ---- client brand media, copied or re-encoded only ----
os.makedirs(f'{OUT}/img/brand', exist_ok=True)
for src, dst in [('assets/source/50406940-script-logo.svg', 'img/brand/script-logo.svg'), ('assets/source/e3d777a1-as-monogram.svg', 'img/brand/as-monogram.svg'), ('assets/source/82a65006-as-circle.svg', 'img/brand/as-circle.svg')]:
    shutil.copyfile(os.path.join(ROOT, src), f'{OUT}/{dst}')
award = resolve('/img/awards/nuggmd-2025-winner-white.png')
if award: save_webp(fit(Image.open(award).convert('RGBA'), max_w=604), f'{OUT}/img/brand/nuggmd-2025.webp', 88)
os.makedirs(f'{OUT}/img/jar', exist_ok=True)
for f in sorted(os.listdir(os.path.join(ROOT, 'assets/jar'))):
    if f.endswith('.webp'): shutil.copyfile(os.path.join(ROOT, 'assets/jar', f), f'{OUT}/img/jar/{f}')
for b in (1, 2, 3, 4):
    im = trim_alpha(Image.open(os.path.join(ROOT, f'assets/jar/bud-{b}.webp')).convert('RGBA'))
    save_webp(fit(im, max_h=900), f'{OUT}/img/buds/bud-{b}.webp', 82)

# ---- generated stills: grade, fix, crop, label ----
XMP = ('<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
       '<rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" xmlns:dc="http://purl.org/dc/elements/1.1/" '
       'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia">'
       '<dc:description><rdf:Alt><rdf:li xml:lang="x-default">AI-generated mood image (fal FLUX1.1 pro ultra) for a design concept. Not a photograph of AltSol, its facility, staff or products.</rdf:li></rdf:Alt></dc:description>'
       '</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>').encode()
GEN = os.path.join(ROOT, 'private/gen/stills')
prov = {}
for f in sorted(os.listdir(GEN)):
    if not f.endswith('.jpg'): continue
    name = f[:-4]; im = Image.open(os.path.join(GEN, f)).convert('RGB')
    if name == 'nose-gas':  # the model engraved garbled lettering on the cap top: soften that patch only
        box = (1260, 820, 1640, 1010); patch = im.crop(box).filter(ImageFilter.GaussianBlur(14))
        patch = ImageEnhance.Brightness(patch).enhance(0.8)
        mask = Image.new('L', patch.size, 0); ImageDraw.Draw(mask).ellipse((10, 10, patch.size[0] - 10, patch.size[1] - 10), fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(12)); im.paste(patch, box[:2], mask)
    im = ImageEnhance.Color(im).enhance(0.92)
    sizes = [1600, 960] if im.width > im.height else [900, 560]
    for w in sizes:
        save_webp(fit(im, max_w=w), f'{OUT}/img/gen/{name}-{w}.webp', 80, XMP)
    res = json.load(open(os.path.join(GEN, name + '.result.json')))
    prov[name] = {'model': res['app'], 'request_id': res['request_id'], 'seed': res['input'].get('seed'), 'prompt': res['input'].get('prompt'), 'sizes': sizes,
                  'edits': 'colour -8%' + ('; garbled engraving on the cap top softened' if name == 'nose-gas' else '')}
    manifest['gen'][name] = {'sizes': sizes, 'ratio': round(im.width / im.height, 4)}
json.dump(prov, open(f'{OUT}/img/gen/PROVENANCE.json', 'w'), indent=1)
json.dump(manifest, open(os.path.join(ROOT, 'src/content/media.json'), 'w'), indent=1)
total = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(OUT) for f in fs)
print('strains', len(manifest['strains']), 'drop', list(manifest['drop']), 'gen', len(manifest['gen']), 'MB', round(total / 1e6, 1))
