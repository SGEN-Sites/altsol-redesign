// library-kit.mjs: the LIBRARY lane's shared pieces. It builds no pages of its own (default export returns []).
// Every word here is either captured from altsol.co (src/content/*) or neutral glue grounded in site.mjs facts.
import { esc, url, asset, icon, pad, plural } from '../lib/html.mjs';
import { strainCard, wtbButton, shopRow, ticker, rotation, libIndex, dropIds, NOSE_LABEL, FORMAT_LABEL } from '../lib/parts.mjs';
import { byMarket } from '../lib/layout.mjs';
import { shops, drop, brand, media, noses } from '../content/site.mjs';

export default () => [];

export const MK = ['dc', 'wv'];
export const MK_PROSE = { dc: 'D.C.', wv: 'West Virginia' };   // prose
export const MK_UI = { dc: 'DC', wv: 'WV' };                    // UI labels only
export const inMk = (s, mk) => !!(s && s.rotation && s.rotation[mk]);
export const isRot = (s) => inMk(s, 'dc') || inMk(s, 'wv');
export const mkList = (list, mk) => list.filter((s) => inMk(s, mk));
export const mkCounts = (list) => ({ dc: mkList(list, 'dc').length, wv: mkList(list, 'wv').length });
export const NOSE_BY_ID = Object.fromEntries(noses.map((n) => [n.id, n]));

// inline market variants: both are rendered, CSS shows the visitor's market (html[data-mkt])
export const mkOnly = (fn, tag = 'span', cls = '') => MK.map((mk) => `<${tag} class="mk-only${cls ? ' ' + cls : ''}" data-mk-only="${mk}">${fn(mk)}</${tag}>`).join('');
export { byMarket };

// where a strain stands today
export function statusOf(s) {
  if (isRot(s)) return 'rotation';
  if (s.status === 'archive') return 'archive';
  if (s.status === 'coming-soon') return 'coming-soon';
  return 'resting';
}
export const STATUS_TAG = { archive: 'From the archive', 'coming-soon': 'Coming soon', resting: 'Not in rotation' };

// the strain card, with an honest status in place of a library number for strains that are not in rotation
export function card(s, opts = {}) {
  const st = statusOf(s);
  let html = strainCard(s, { showWtb: st === 'rotation', ...opts });
  if (st !== 'rotation') html = html.replace('<span class="num">No. 000</span>', `<span class="num lib-cardtag">${esc(STATUS_TAG[st])}</span>`);
  return html;
}

const SPEC_WORD = { archive: 'Archive', 'coming-soon': 'Coming soon', resting: 'Not in rotation' };
export const specNo = (s) => (isRot(s) ? `No. ${pad(libIndex.get(s.slug) || 0)}` : SPEC_WORD[statusOf(s)]);

// ---------- the filter wall: MAIN's site.js filters() reads this markup ([data-filter-scope] > .fbar[data-filter-group]) ----------
const KEYS = {
  type: { label: 'Type', vals: [['hybrid', 'Hybrid'], ['indica', 'Indica'], ['landrace', 'Landrace'], ['unlisted', 'Unlisted']], get: (s) => [(s.type || 'unlisted').toLowerCase()] },
  format: { label: 'Format', vals: [['flower', 'Flower'], ['vape', 'Vape'], ['concentrate', 'Concentrate']], get: (s) => [s.format] },
  nose: { label: 'Nose', vals: noses.map((n) => [n.id, n.label]), get: (s) => s.noseFamilies || [] },
};
export const LIB_EMPTY = `Nothing in the library matches that. Try fewer letters, or dig the <a href="${url('/archive')}">Archive</a>.`; // live

export function filterWall(list, { keys = ['type', 'format', 'nose'], id = 'wall', label = 'Filter the library', placeholder = 'Search by name', empty = LIB_EMPTY } = {}) {
  const groups = keys.map((k) => {
    const K = KEYS[k]; const present = K.vals.filter(([v]) => list.some((s) => K.get(s).includes(v)));
    if (present.length < 2) return '';
    return `<div class="fbar__grp" role="group" aria-label="${esc(K.label)}"><span class="fbar__k" aria-hidden="true">${esc(K.label)}</span>${present.map(([v, l]) => `<button type="button" class="fbtn" data-filter="${k}:${v}" aria-pressed="false">${esc(l)}</button>`).join('')}</div>`;
  }).join('');
  // "in this week's drop": one button per market, shown only in the visitor's market, only if that market's drop is on this wall
  const dropGrps = MK.filter((mk) => list.some((s) => inMk(s, mk) && (dropIds(s.slug)[mk] || []).length))
    .map((mk) => `<div class="fbar__grp mk-only" data-mk-only="${mk}" role="group" aria-label="This week"><button type="button" class="fbtn" data-filter="drop:${mk}" aria-pressed="false">In this week's drop</button></div>`).join('');
  const n = mkCounts(list);
  return `<div class="lib-scope" data-filter-scope id="${esc(id)}">
  <div class="fbar lib-fbar" data-filter-group role="search" aria-label="${esc(label)}">
    <label class="fbar__q">${icon('search')}<span class="sr-only">${esc(placeholder)}</span><input class="input" type="search" data-filter-q placeholder="${esc(placeholder)}" autocomplete="off" spellcheck="false"></label>
    ${groups}${dropGrps}
    <span class="fbar__count" data-filter-count aria-live="polite">${plural(n.dc, 'strain')}</span>
    <button type="button" class="fbar__reset" data-filter-reset>Clear all</button>
  </div>
  <div class="walls lib-walls">${list.map((s, i) => card(s, { i })).join('')}</div>
  <p class="lib-empty" data-filter-empty hidden>${empty}</p>
</div>`;
}

// ---------- the library tabs (Current Rotation / The Archive) ----------
export function libTabs(current) {
  const n = mkCounts(rotation);
  return `<nav class="lib-tabs" aria-label="The Library">
  <a class="lib-tab" href="${url('/genetics')}"${current === 'rotation' ? ' aria-current="page"' : ''}><span>Current Rotation</span><em class="num">${mkOnly((mk) => n[mk])}</em></a>
  <a class="lib-tab" href="${url('/archive')}"${current === 'archive' ? ' aria-current="page"' : ''}><span>The Archive</span><em class="num">360</em></a>
</nav>`;
}

// ---------- partner shops ----------
const sizeVal = (z) => parseFloat(String(z).replace(/[^0-9.]/g, '')) || 0;
export const sortSizes = (a) => [...new Set(a.filter(Boolean))].sort((x, y) => sizeVal(x) - sizeVal(y));
// shops whose live-locator stock includes this strain's products this week, with the sizes each one has
export function carriers(s, mk) {
  const ids = dropIds(s.slug)[mk] || [];
  if (!ids.length) return [];
  const sizeOf = new Map(drop[mk].products.map((p) => [p.id, p.size]));
  return shops[mk].filter((sh) => (sh.carries || []).some((c) => ids.includes(c)))
    .map((sh) => ({ shop: sh, sizes: sortSizes(sh.carries.filter((c) => ids.includes(c)).map((c) => sizeOf.get(c))) }));
}
// a short, useful sample of a market's partner shops: ones with an online menu first (so stock can be checked)
export function sampleShops(mk, n = 8) {
  const L = shops[mk].map((s, i) => ({ s, i, k: (s.menuUrl ? 0 : 2) + (s.carriesDrop ? 0 : 1) }));
  return L.sort((a, b) => a.k - b.k || a.i - b.i).slice(0, n).map((o) => o.s);
}
export const carryRow = (c, mk) => shopRow(c.shop, { mk, carriesNames: ['In stock this week', ...c.sizes] });

export const availFlag = (cls = '') => `<p class="avail lib-avail ${cls}"><b>${esc(brand.availability.flag)}</b> <span>${esc(brand.availability.body)}</span></p>`; // live

// ---------- drop emails, per market (live /signup and /signupwv words) ----------
export function dropEmails({ kicker } = {}) {
  return byMarket((mk) => mk === 'dc'
    ? `<div class="cta-band lib-mail" data-reveal>
    <div><span class="kicker">${esc(kicker || 'Drop Emails')}</span><h2 class="d-m">Never miss a drop.</h2><p class="lead">We drop new strains every week. 21+ only.</p></div>
    <div class="actions"><a class="btn btn--foil" href="${url('/signup')}" data-magnetic>Get drop emails</a></div>
  </div>`
    : `<div class="cta-band lib-mail" data-reveal>
    <div><span class="kicker">${esc(kicker || 'The AltSol Pass · West Virginia')}</span><h2 class="d-m">Never miss a WV drop.</h2><p class="lead">Every AltSol drop in the Mountain State, straight to your inbox. WV medical cannabis patients.</p></div>
    <div class="actions"><a class="btn btn--foil" href="${url('/signupwv')}" data-magnetic>Get the Pass</a></div>
  </div>`);
}
// the same, as two market-aware buttons for an .actions row
export const signupBtns = (cls = 'btn btn--ghost') => `<a class="${cls} mk-only" data-mk-only="dc" href="${url('/signup')}">Get drop emails</a><a class="${cls} mk-only" data-mk-only="wv" href="${url('/signupwv')}">Get the Pass</a>`;

// ---------- closing band: find it on a shelf ----------
export function findBand() {
  return `<div class="cta-band lib-cta" data-reveal>
  <div>
    <span class="kicker">Where to buy</span>
    <h2 class="d-m">${mkOnly((mk) => `${esc(plural(shops[mk].length, 'partner shop'))} in ${esc(MK_PROSE[mk])}.`)}</h2>
    <p class="lead">${esc(brand.locatorAvail.body)}</p>
    ${ticker('lib-cta__ticker')}
  </div>
  <div class="actions"><a class="btn btn--foil" href="${url('/locator')}" data-magnetic>Find a Shop</a><a class="btn btn--ghost" href="${url('/drop/')}">Track Latest Drop</a></div>
</div>`;
}

// ---------- the lit case: a cut-out on a plinth under one warm key light ----------
const ALT_FORMAT = { flower: 'flower', vape: 'vape cart', concentrate: 'concentrate' };
export function specimenCase(s, { eager = false, plate = '', cls = '', tilt = 5 } = {}) {
  const h = (media.strains[s.slug] && media.strains[s.slug].hero) || { w: 400, h: 1000 };
  const leaf = s.format === 'flower';
  const r = h.w / h.h;
  const shape = r > 1.5 ? ' lib-case--wide lib-case--plate' : r > 0.6 ? ' lib-case--wide' : ''; // plate: the live image is a name wordmark
  return `<div class="lib-case${leaf ? ' lib-case--leaf' : ' lib-case--warm'}${shape}${cls ? ' ' + cls : ''}" data-tilt="${tilt}" data-glint-zone>
  <span class="lib-case__cone" aria-hidden="true"></span>
  <span class="lib-case__glow" aria-hidden="true"></span>
  <span class="lib-case__plinth" aria-hidden="true"></span>
  <img class="lib-case__img" src="${asset('img/strains/' + s.slug + '.webp')}" alt="${esc(s.name + ', ' + ALT_FORMAT[s.format])}" width="${h.w}" height="${h.h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" data-rim>
  <span class="lib-case__glare" aria-hidden="true"></span>
  <span class="lib-case__ticks" aria-hidden="true"></span>
  ${plate ? `<span class="lib-case__plate">${plate}</span>` : ''}
</div>`;
}

// a cut-out that crosses a section seam (decorative; parallax via data-depth, rim light via data-rim)
export function floatCut(s, { side = 'r', depth = -0.08, cls = '' } = {}) {
  if (!s) return '';
  const h = (media.strains[s.slug] && media.strains[s.slug].hero) || { sw: 200, sh: 520 };
  return `<img class="lib-float lib-float--${side}${cls ? ' ' + cls : ''}" src="${asset('img/strains/' + s.slug + '-s.webp')}" alt="" width="${h.sw}" height="${h.sh}" loading="lazy" decoding="async" data-depth="${depth}" data-rim aria-hidden="true">`;
}

// a horizontal rail of items with previous/next controls (library.js), scrollable by touch, wheel and keyboard
export function rail({ items, label, head = '', cls = '' }) {
  return `<div class="lib-railbox${cls ? ' ' + cls : ''}" data-lib-rail>
  <div class="lib-railbox__head">${head}<div class="lib-railbox__btns"><button type="button" class="lib-arrow" data-lib-prev aria-label="Scroll back">${icon('arrow-l')}</button><button type="button" class="lib-arrow" data-lib-next aria-label="Scroll on">${icon('arrow-r')}</button></div></div>
  <div class="lib-rail" data-lib-track tabindex="0" role="region" aria-label="${esc(label)}">${items.join('')}</div>
</div>`;
}

// nose family links (44px tap targets), each to its shop-by-nose page
export const famLinks = (ids) => (ids || []).map((id) => NOSE_BY_ID[id] ? `<a class="lib-fam lib-fam--${id}" href="${url(NOSE_BY_ID[id].path)}">${esc(NOSE_LABEL[id])}</a>` : '').join('');

export { FORMAT_LABEL, NOSE_LABEL };
