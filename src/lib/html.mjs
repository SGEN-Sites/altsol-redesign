// html.mjs: tiny helpers shared by every template. No dependencies.
// The site can be served from any base path (GitHub Pages subpath): every internal URL goes through url().
let BASE = '/';
let PREVIEW = false;
export const setBase = (b) => { BASE = b.endsWith('/') ? b : b + '/'; };
export const base = () => BASE;
export const setPreview = (v) => { PREVIEW = !!v; };
export const isPreview = () => PREVIEW;

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const attr = (o) => Object.entries(o).filter(([, v]) => v !== false && v != null).map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`)).join('');

// internal links: "/genetics" -> "<base>genetics"; directory-style pages keep their trailing slash
export const url = (p = '/') => {
  if (/^(https?:|mailto:|tel:|#)/.test(p)) return p;
  const clean = String(p).replace(/^\//, '');
  return BASE + clean;
};
export const asset = (p) => BASE + 'assets/' + String(p).replace(/^\//, '');

export const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[’'"]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
export const pad = (n, w = 3) => String(n).padStart(w, '0');
export const cls = (...a) => a.filter(Boolean).join(' ');

// icons: one stroke family, 24 grid, 1.6 stroke
const P = {
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  'arrow-ne': '<path d="M7 17 17 7M8 7h9v9"/>',
  'arrow-l': '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  'arrow-r': '<path d="M4 12h15M13 6l6 6-6 6"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  menu: '<path d="M3 7h18M3 12h18M3 17h12"/>',
  pin: '<path d="M12 21s-7-6.4-7-12a7 7 0 0 1 14 0c0 5.6-7 12-7 12z"/><circle cx="12" cy="9" r="2.6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  target: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/>',
  leaf: '<path d="M6 20c0-7 4-12 13-15-1 9-6 14-13 15z"/><path d="M6 20l6-7"/>',
  drop: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>',
  flask: '<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5-10V3"/><path d="M7.5 14h9"/>',
  vape: '<rect x="9" y="2.5" width="6" height="5" rx="1"/><rect x="8" y="7.5" width="8" height="14" rx="1.5"/><path d="M10.5 11h3M10.5 14h3"/>',
  jar: '<rect x="6" y="7" width="12" height="14" rx="2"/><path d="M7 4h10v3H7zM9 12h6"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="1"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".9" fill="currentColor"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  dome: '<path d="M3 21h18M5 21v-6h14v6M7 15v-4h10v4M8 11a4 4 0 0 1 8 0M12 7V3"/>',
  mountain: '<path d="M2.5 19.5 9 8l4 6.5 2.5-3.5 6 8.5z"/><path d="M7.5 10.6 9 12l1.5-1.4"/>',
  grid: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  pause: '<path d="M8 5h3v14H8zM13 5h3v14h-3z"/>',
  scissors: '<circle cx="6" cy="7" r="2.6"/><circle cx="6" cy="17" r="2.6"/><path d="M8.2 8.4 20 17M8.2 15.6 20 7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 13.5-1.5 7.5 5-2.5 5 2.5-1.5-7.5"/>',
  quote: '<path d="M9 7H5v6h4v-2a4 4 0 0 1-4 4M19 7h-4v6h4v-2a4 4 0 0 1-4 4"/>',
  store: '<path d="M4 9h16l-1-4H5zM5 9v11h14V9M9 20v-6h6v6"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  dna: '<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12M8.5 7h7M8.5 17h7M10 12h4"/>',
};
export const icon = (n, c = '') => `<svg class="ico${c ? ' ' + c : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[n] || ''}</svg>`;

// responsive picture for a generated still (two widths prepared by tools/prep-assets.py)
export const genImg = (name, { alt = '', cls: c = '', sizes = '100vw', eager = false, w = 1600, h = 893, small = 960 } = {}) =>
  `<img class="${esc(c)}" src="${asset(`img/gen/${name}-${w}.webp`)}" srcset="${asset(`img/gen/${name}-${small}.webp`)} ${small}w, ${asset(`img/gen/${name}-${w}.webp`)} ${w}w" sizes="${esc(sizes)}" width="${w}" height="${h}" alt="${esc(alt)}" data-ai="generated" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
