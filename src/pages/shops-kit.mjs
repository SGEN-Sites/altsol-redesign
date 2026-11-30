// shops-kit.mjs: SHOPS lane shared helpers (areas, drop lookups, distances, the engraved SVG map).
// It is a page module only so the build can import it safely: it renders no pages of its own.
import fs from 'node:fs';
import { esc, url, asset, icon, plural, slugify } from '../lib/html.mjs';
import { shopSlug, bySlug, firstSentence } from '../lib/parts.mjs';
import { shops, drop, markets, media, brand } from '../content/site.mjs';

export default function build() { return []; }

// Census boundaries, clipped and simplified at build prep (see the file's own "source" field)
export const GEO = JSON.parse(fs.readFileSync(new URL('../content/shops-geo.json', import.meta.url), 'utf8'));

// ---------- markets ----------
export const MK = {
  dc: { id: 'dc', ui: 'DC', name: 'Washington, D.C.', short: 'D.C.', path: '/locator/dc/', signup: '/signup', signupLabel: 'Join the drop list', groupWord: 'quadrant' },
  wv: { id: 'wv', ui: 'WV', name: 'West Virginia', short: 'W.Va.', path: '/locator/wv/', signup: '/signupwv', signupLabel: 'Get the AltSol Pass', groupWord: 'town' },
};
export const MARKETS = ['dc', 'wv'];
export const QUAD = { NW: 'Northwest', NE: 'Northeast', SE: 'Southeast', SW: 'Southwest' };
export const QUAD_ORDER = ['NW', 'NE', 'SE', 'SW'];
export const shopPath = (mk, s) => `/locator/${mk}/shop/${shopSlug(s)}/`;
export const telHref = (p) => 'tel:' + String(p).replace(/[^0-9+]/g, '');
export const dirHref = (s) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.name + ' ' + s.address)}`;
export const zipOf = (s) => (String(s.address).match(/\b\d{5}\b/g) || []).pop() || '';

// ---------- areas: D.C. quadrants and West Virginia towns (pages only where 3+ shops) ----------
const AREA_MIN = 3;
const areaCache = {};
export function areas(mk) {
  if (areaCache[mk]) return areaCache[mk];
  const g = new Map();
  for (const s of shops[mk]) {
    const key = mk === 'dc' ? (s.quadrant || 'NW') : s.city;
    if (!g.has(key)) g.set(key, []);
    g.get(key).push(s);
  }
  let list = [...g.entries()].map(([key, list]) => {
    const slug = mk === 'dc' ? key.toLowerCase() : slugify(key);
    const name = mk === 'dc' ? `${QUAD[key] || key} D.C.` : key;
    const lat = list.reduce((a, s) => a + s.lat, 0) / list.length, lng = list.reduce((a, s) => a + s.lng, 0) / list.length;
    const page = list.length >= AREA_MIN;
    return { mk, key, slug, name, short: mk === 'dc' ? key : key, list: [...list].sort(byName), lat, lng, page, path: page ? `/locator/${mk}/${slug}/` : null, drop: list.filter((s) => s.carriesDrop).length };
  });
  list = mk === 'dc'
    ? list.sort((a, b) => QUAD_ORDER.indexOf(a.key) - QUAD_ORDER.indexOf(b.key))
    : list.sort((a, b) => b.list.length - a.list.length || a.key.localeCompare(b.key));
  return (areaCache[mk] = list);
}
export const areaOf = (mk, s) => areas(mk).find((a) => a.list.includes(s));
export const byName = (a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });

// ---------- this week's drop ----------
const dropImgName = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const sizeNum = (z) => parseFloat(z) || 0;
const famCache = {};
export function families(mk) {
  if (famCache[mk]) return famCache[mk];
  const d = drop[mk];
  return (famCache[mk] = d.families.map((f) => {
    const ids = f.members.map((m) => m.id);
    const prod = d.products.filter((p) => ids.includes(p.id));
    const slug = prod[0]?.strainSlug;
    const strain = bySlug.get(slug) || null;
    const img = dropImgName(f.name);
    const dims = media.drop?.[img] || { w: 300, h: 900 };
    const sizes = [...new Set(f.members.map((m) => m.size).filter(Boolean))].sort((a, b) => sizeNum(a) - sizeNum(b));
    const carriers = shops[mk].filter((s) => s.carries.some((id) => ids.includes(id))).sort(byName);
    return { mk, name: f.name, slug, strain, ids, sizes, img: asset(`img/drop/${img}.webp`), w: dims.w, h: dims.h, format: f.format || 'flower', carriers };
  }));
}
// what this shop carries from this week's drop: [{ fam, sizes }]
export function carriedBy(mk, s) {
  return families(mk).map((fam) => {
    const mine = drop[mk].products.filter((p) => fam.ids.includes(p.id) && s.carries.includes(p.id));
    if (!mine.length) return null;
    return { fam, sizes: [...new Set(mine.map((p) => p.size).filter(Boolean))].sort((a, b) => sizeNum(a) - sizeNum(b)) };
  }).filter(Boolean);
}
export const dropShops = (mk) => shops[mk].filter((s) => s.carriesDrop).sort(byName);
export const carriesNames = (mk, s) => carriedBy(mk, s).map((c) => c.fam.name);
export const dropStamp = (mk) => `${MK[mk].ui} · ${drop[mk].range}`;
export const strainLine = (st) => (st ? firstSentence(st.lead, 170) : '');

// ---------- distance ----------
export function miles(a, b) {
  const r = Math.PI / 180; const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
}
export const fmtMi = (m) => (m < 10 ? m.toFixed(1) : Math.round(m)) + ' mi';
export function nearest(mk, s, n = 5) {
  return shops[mk].filter((o) => o !== s).map((o) => ({ s: o, d: miles(s, o) })).sort((a, b) => a.d - b.d).slice(0, n);
}

// ---------- the engraved map ----------
// equirectangular with cos(lat) scaling, 1000 units wide per market frame
export const PROJ = {};
for (const mk of MARKETS) {
  const [x0, y0, x1, y1] = GEO[mk].frame;
  const c = Math.cos(((y0 + y1) / 2) * Math.PI / 180);
  const k = 1000 / ((x1 - x0) * c);
  PROJ[mk] = { x0, y1, kx: k * c, ky: k, W: 1000, H: Math.round((y1 - y0) * k) };
}
export const xy = (mk, lng, lat) => { const p = PROJ[mk]; return [(lng - p.x0) * p.kx, (p.y1 - lat) * p.ky]; };
const r1 = (n) => Math.round(n * 10) / 10;
const ringPath = (mk, rings) => rings.map((r) => 'M' + r.map(([lng, lat]) => { const [x, y] = xy(mk, lng, lat); return `${r1(x)} ${r1(y)}`; }).join('L') + 'Z').join('');
const PATHS = {};
for (const mk of MARKETS) {
  const g = GEO[mk];
  PATHS[mk] = { state: ringPath(mk, g.state), water: g.water ? ringPath(mk, g.water) : '', nb: g.neighbors.map((n) => ({ id: n.id, name: n.name, d: ringPath(mk, n.rings) })) };
}
// neighbour-state labels, placed by hand inside each neighbour (lng, lat)
const NB_LABELS = {
  dc: [['Maryland', -76.928, 38.982], ['Virginia', -77.105, 38.835], ['Maryland', -76.93, 38.8]],
  wv: [['Ohio', -82.35, 39.75], ['Pennsylvania', -79.75, 40.5], ['Virginia', -79.3, 37.55], ['Kentucky', -82.55, 37.45]],
};
function labelsFor(mk) {
  const out = [];
  for (const [t, lng, lat] of NB_LABELS[mk]) out.push({ t, lng, lat, cls: 'nb' });
  if (mk === 'dc') {
    const Q = { NW: [-77.06, 38.958], NE: [-76.962, 38.94], SE: [-76.968, 38.852], SW: [-77.026, 38.872] };
    for (const [k, [lng, lat]] of Object.entries(Q)) out.push({ t: k, lng, lat, cls: 'q' });
    out.push({ t: 'U.S. Capitol', lng: GEO.dc.capitol[0], lat: GEO.dc.capitol[1], cls: 'cap' });
  } else {
    const towns = areas('wv').filter((a) => a.page);
    // a town with another labelled town just to its east gets its label below the pins
    for (const a of towns) out.push({ t: a.key, lng: a.lng, lat: a.lat, cls: towns.some((b) => b !== a && b.lng > a.lng && b.lng - a.lng < 1.1 && Math.abs(b.lat - a.lat) < 0.35) ? 'city shp-map__lab--below' : 'city' });
  }
  return out;
}
let uid = 0;
// mapFigure(mk, opts): an SVG of the market with HTML pins + labels positioned over it.
//   box: [x, y, w, h] crop in map units (default: whole frame) · pins: shops to pin (default: all)
//   hot: Set of shop slugs to emphasise · focus: one shop slug (the "you are here" of a shop page)
//   interactive: locator mode (pins are buttons for shops.js, data for zooming)
export function mapFigure(mk, { box, pins = shops[mk], hot = null, focus = null, interactive = false, grat = true, label = '', cls = '' } = {}) {
  const P = PROJ[mk]; const G = GEO[mk]; const id = `shp${mk}${++uid}`;
  const [bx, by, bw, bh] = box || [0, 0, P.W, P.H];
  const pct = (x, y) => `left:${r1(((x - bx) / bw) * 1000) / 10}%;top:${r1(((y - by) / bh) * 1000) / 10}%`;
  const inBox = (x, y, m = 0) => x >= bx - m && x <= bx + bw + m && y >= by - m && y <= by + bh + m;
  // graticule: D.C. every 0.05 degrees, West Virginia every degree
  const step = mk === 'dc' ? 0.05 : 1;
  const [fx0, fy0, fx1, fy1] = G.frame; const lines = []; const glabels = [];
  if (grat) {
    for (let lat = Math.ceil(fy0 / step) * step; lat <= fy1; lat += step) { const [, y] = xy(mk, fx0, lat); lines.push(`M${r1(bx - 50)} ${r1(y)}H${r1(bx + bw + 50)}`); if (!box && y > 40 && y < P.H - 40) glabels.push(`<span class="shp-map__gl shp-map__gl--lat" style="${pct(bx, y)}">${lat.toFixed(mk === 'dc' ? 2 : 0)}° N</span>`); }
    for (let lng = Math.ceil(fx0 / step) * step; lng <= fx1; lng += step) { const [x] = xy(mk, lng, fy0); lines.push(`M${r1(x)} ${r1(by - 50)}V${r1(by + bh + 50)}`); if (!box && x > 60 && x < P.W - 60) glabels.push(`<span class="shp-map__gl shp-map__gl--lng" style="${pct(x, by + bh)}">${Math.abs(lng).toFixed(mk === 'dc' ? 2 : 0)}° W</span>`); }
  }
  // D.C.: the four quadrants meet at the Capitol
  let quad = '';
  if (mk === 'dc') {
    const [cx, cy] = xy(mk, G.capitol[0], G.capitol[1]);
    quad = `<g class="shp-map__quad" clip-path="url(#${id}c)"><path d="M${r1(cx)} -50V${r1(cy)}M${r1(cx)} ${r1(cy)}H${P.W + 50}M${r1(cx)} ${r1(cy)}V${P.H + 50}M${r1(cx)} ${r1(cy)}H-50"/></g><circle class="shp-map__capitol" cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(Math.max(2.2, bw / 260))}"/>`;
  }
  const svg = `<svg class="shp-map__svg" viewBox="${r1(bx)} ${r1(by)} ${r1(bw)} ${r1(bh)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
<defs>
<pattern id="${id}h" width="6" height="6" patternUnits="userSpaceOnUse" data-pt="rotate(38)" patternTransform="rotate(38) scale(${+(bw / P.W).toFixed(3)})"><path d="M0 0V6" class="shp-map__hl"/></pattern>
<pattern id="${id}w" width="9" height="4" patternUnits="userSpaceOnUse" data-pt="" patternTransform="scale(${+(bw / P.W).toFixed(3)})"><path d="M0 2H9" class="shp-map__wl"/></pattern>
<clipPath id="${id}c"><path d="${PATHS[mk].state}"/></clipPath>
<radialGradient id="${id}g" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#1a1610"/><stop offset="1" stop-color="#060605"/></radialGradient>
</defs>
<g class="shp-map__grat">${lines.length ? `<path d="${lines.join('')}"/>` : ''}</g>
<g class="shp-map__nb">${PATHS[mk].nb.map((n) => `<path d="${n.d}"/>`).join('')}</g>
<path class="shp-map__land" d="${PATHS[mk].state}" fill="url(#${id}g)"/>
<path class="shp-map__hatch" d="${PATHS[mk].state}" fill="url(#${id}h)"/>
${PATHS[mk].water ? `<path class="shp-map__water" d="${PATHS[mk].water}"/><path class="shp-map__waterl" d="${PATHS[mk].water}" fill="url(#${id}w)"/>` : ''}
${quad}
<path class="shp-map__glow" d="${PATHS[mk].state}"/>
<path class="shp-map__edge" d="${PATHS[mk].state}"/>
</svg>`;
  const labs = labelsFor(mk).map((l) => { const [x, y] = xy(mk, l.lng, l.lat); return inBox(x, y) ? `<span class="shp-map__lab shp-map__lab--${l.cls}" data-x="${r1(x)}" data-y="${r1(y)}" style="${pct(x, y)}">${esc(l.t)}</span>` : ''; }).join('');
  const pinHtml = pins.map((s) => {
    const [x, y] = xy(mk, s.lng, s.lat);
    if (!interactive && !inBox(x, y, 8)) return '';
    const isHot = hot ? hot.has(s.slug) : true; const isFocus = focus === s.slug;
    const c = `shp-pin${s.carriesDrop ? ' shp-pin--drop' : ''}${isHot ? '' : ' shp-pin--dim'}${isFocus ? ' shp-pin--focus' : ''}`;
    const data = `data-pin="${esc(s.slug)}" data-x="${r1(x)}" data-y="${r1(y)}" style="${pct(x, y)}"`;
    return interactive
      ? `<a class="${c}" href="${url(shopPath(mk, s))}" ${data} tabindex="-1" title="${esc(s.name)}"><span class="sr-only">${esc(s.name)}</span></a>`
      : isFocus ? `<span class="${c}" ${data}><span class="shp-pin__tag">${esc(s.name)}</span></span>` : `<a class="${c}" href="${url(shopPath(mk, s))}" ${data} tabindex="-1" title="${esc(s.name)}"><span class="sr-only">${esc(s.name)}</span></a>`;
  }).join('');
  const ar = `${r1(bw)} / ${r1(bh)}`;
  const projData = interactive ? ` data-shp-map="${mk}" data-x0="${P.x0}" data-y1="${P.y1}" data-kx="${r1(P.kx * 1000) / 1000}" data-ky="${r1(P.ky * 1000) / 1000}" data-w="${P.W}" data-h="${P.H}"` : '';
  return `<figure class="shp-map${box ? ' shp-map--crop' : ' shp-map--full'} shp-map--${mk} ${cls}" style="--ar:${ar}"${projData}>
  <div class="shp-map__stage">${svg}<div class="shp-map__over" aria-hidden="true">${glabels.join('')}${labs}</div><div class="shp-map__pins">${pinHtml}</div></div>
  ${label ? `<figcaption class="shp-map__cap label">${label}</figcaption>` : ''}
</figure>`;
}
// a fixed-size crop centred on one shop (shop pages)
export function boxAt(mk, s, { w = mk === 'dc' ? 280 : 120, aspect = 1.5 } = {}) {
  const [x, y] = xy(mk, s.lng, s.lat); const h = w / aspect;
  return [x - w / 2, y - h / 2, w, h];
}
// a crop box around a set of shops, same rules for every mini map
export function boxAround(mk, list, { min = mk === 'dc' ? 230 : 80, pad = 1.35, aspect = 1 } = {}) {
  const pts = list.map((s) => xy(mk, s.lng, s.lat));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  let w = Math.max(min, (Math.max(...xs) - Math.min(...xs)) * pad, ((Math.max(...ys) - Math.min(...ys)) * pad) * aspect);
  w = Math.min(w, PROJ[mk].W * 1.05); const h = w / aspect;
  return [cx - w / 2, cy - h / 2, w, h];
}

// ---------- small shared blocks ----------
export const availNote = (cls = '') => `<p class="shp-avail ${cls}" role="note"><b>${esc(brand.locatorAvail.flag)}</b> <span>${esc(brand.locatorAvail.body)}</span></p>`;

// the drop strip used on market, area and shop pages: cut-out, name, sizes, specimen sheet
export function dropTile(fam, { sizes = fam.sizes, count = null, i = 0, note = '' } = {}) {
  const st = fam.strain;
  return `<article class="shp-dtile" data-reveal style="--i:${i}">
  <a class="shp-dtile__stage" href="${url('/genetic/' + fam.slug)}" aria-label="${esc(fam.name)}: specimen sheet" data-tilt>
    <span class="shp-dtile__glow" aria-hidden="true"></span>
    <img src="${fam.img}" alt="${esc(fam.name)}, this week's drop" width="${fam.w}" height="${fam.h}" loading="lazy" decoding="async" data-rim>
  </a>
  <div class="shp-dtile__body">
    <p class="label gold">${esc(st?.type || 'Flower')}${st?.type ? ' · Flower' : ''}</p>
    <h3 class="d-s">${esc(fam.name)}</h3>
    ${sizes.length ? `<p class="shp-dtile__sizes num">${sizes.map(esc).join(' · ')}</p>` : ''}
    ${count != null ? `<p class="shp-dtile__count label">${plural(count, 'shop')}${note}</p>` : ''}
    <a class="link-arrow" href="${url('/genetic/' + fam.slug)}">Specimen sheet ${icon('arrow')}</a>
  </div>
</article>`;
}
export { shopSlug };
