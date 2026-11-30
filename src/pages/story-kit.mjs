// story-kit.mjs: shared pieces for the STORY lane pages (/about, /the-craft/, /the-hunt/, /press/, /faq/, /learn/,
// /journal/). It renders no page of its own: the default export returns an empty list so a full build skips it.
import { esc, url, asset, icon } from '../lib/html.mjs';
import { skyline } from '../lib/parts.mjs';
import { press, drop } from '../content/site.mjs';

export default () => [];

// ---------- night layers (MAIN's hooks: data-spot + .spot-light, data-motes, data-guilloche + canvas.guilloche) ----------
export const sky = (cls = '') => `<div class="story-sky ${cls}" aria-hidden="true">${skyline({ cls: 'skyline' })}</div>`;
export const clip = ({ spot = true, motes = false, fog = false, guill = false, extra = '' } = {}) =>
  `<div class="band__clip">${guill ? '<canvas class="guilloche"></canvas>' : ''}${extra}${spot ? '<div class="spot-light"></div>' : ''}${fog ? '<div class="fog"></div><div class="fog fog--b"></div>' : ''}${motes ? '<canvas class="motes" data-motes="hero"></canvas>' : ''}</div>`;

// a section head with an id on the h2 (for aria-labelledby); same classes as parts.sectionHead
export function head({ kicker, title, lead, id, link, center = false } = {}) {
  return `<div class="head${center ? ' head--center center' : ''}">
  <div>${kicker ? `<span class="kicker" data-reveal>${esc(kicker)}</span>` : ''}<h2 class="d-l"${id ? ` id="${id}"` : ''} data-reveal style="--i:1">${title}</h2>${lead ? `<p class="lead" data-reveal style="--i:2">${lead}</p>` : ''}</div>
  ${link ? `<a class="link-arrow" href="${url(link[1])}" data-reveal style="--i:2">${esc(link[0])} ${icon('arrow')}</a>` : ''}
</div>`;
}

// ---------- a cut-out that floats across a section seam (max 1-2 per screen) ----------
// The parallax (data-depth, MAIN) moves the wrapper; the img carries the rim light (data-rim, MAIN).
export const floatCut = ({ src, w, h, cls = '', depth = '-0.06' }) =>
  `<div class="story-float ${cls}" data-depth="${depth}" aria-hidden="true"><img class="story-float__img" src="${asset(src)}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async" data-rim></div>`;

// ---------- the drop windows, worded from the captured locator data (never typed by hand) ----------
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function dropWindow(mk) {
  const d = drop[mk];
  const [from, to] = String(d.range).split(/\s*[–—-]\s*/);
  const start = new Date(d.weekOf + 'T12:00:00Z');
  const end = new Date(start.getTime() + 6 * 864e5);
  // fail closed: only name weekdays when the captured window really is seven days from weekOf
  const ok = to && Number((to.match(/\d+/) || [])[0]) === end.getUTCDate() && Number((from.match(/\d+/) || [])[0]) === start.getUTCDate();
  return { text: to ? `${from} to ${to}` : String(d.range), startDay: ok ? DAY[start.getUTCDay()] : '', endDay: ok ? DAY[end.getUTCDay()] : '' };
}

// ---------- proof: the award and the published coverage (site.mjs press only) ----------
export const award = press.find((p) => p.kind === 'Award');
export const coverage = press.filter((p) => p.kind !== 'Award');
const outletShort = (o) => o.split(' · ')[0];

export function awardCard({ big = false, i = 0 } = {}) {
  const a = award;
  return `<article class="story-award${big ? ' story-award--big' : ''} glass" data-tilt="4" data-reveal style="--i:${i}">
  <a class="story-award__case" href="${esc(a.url)}" target="_blank" rel="noopener" aria-label="${esc(a.title)}, on ${esc(a.outlet)} (opens in a new tab)">
    <span class="story-award__glow" aria-hidden="true"></span>
    <img src="${asset('img/brand/nuggmd-2025.webp')}" alt="NuggMD 2025 Patients’ Choice Award Winner" width="604" height="331" loading="lazy" decoding="async">
  </a>
  <div class="story-award__txt">
    <p class="label story-meta"><span class="gold">${esc(a.kind)}</span><span class="num">${a.year}</span><span>${esc(a.outlet)}</span></p>
    <h3 class="${big ? 'd-m' : 'd-s'}">${esc(a.title)}</h3>
    <a class="link-arrow" href="${esc(a.url)}" target="_blank" rel="noopener">View on ${esc(a.outlet)} ${icon('arrow-ne')}</a>
  </div>
</article>`;
}

export function pressCard(p, i = 0) {
  return `<article class="story-press" data-reveal style="--i:${i}">
  <p class="label story-meta"><span class="gold">${esc(p.kind)}</span><span class="num">${p.year}</span></p>
  <p class="story-press__outlet">${esc(p.outlet)}</p>
  <h3 class="story-press__h">${esc(p.title)}</h3>
  <p class="story-press__note label">Published headline</p>
  <a class="link-arrow story-press__go" href="${esc(p.url)}" target="_blank" rel="noopener">Read on ${esc(outletShort(p.outlet))} ${icon('arrow-ne')}</a>
</article>`;
}

// ---------- the closing band: one key light, the skyline, one primary button ----------
export function closer({ kicker = '', title, lead = '', actions = '', id = '' } = {}) {
  return `<section class="band band--tight story-close" data-spot${id ? ` id="${id}"` : ''}>
  ${clip({ motes: true, fog: true })}
  <div class="wrap center story-close__in">
    ${kicker ? `<span class="kicker" data-reveal>${esc(kicker)}</span>` : ''}
    <h2 class="d-xl story-close__h" data-reveal style="--i:1">${title}</h2>
    ${lead ? `<p class="lead" data-reveal style="--i:2">${lead}</p>` : ''}
    ${actions ? `<div class="actions" data-reveal style="--i:3">${actions}</div>` : ''}
  </div>
  ${sky('story-sky--close')}
</section>`;
}

// ---------- reading time (journal) ----------
export const words = (html) => String(html).replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').split(/\s+/).filter(Boolean).length;
export const readMins = (html) => Math.max(1, Math.round(words(html) / 200));
export const plain = (html) => String(html).replace(/<\/(p|li|h\d|div|dd|dt)>|<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
// structured-data answer text: the prose only, without paragraphs that are nothing but a link (CTAs)
export const ldText = (html) => plain(String(html).replace(/<p>\s*<a [^>]*>[^<]*<\/a>\s*<\/p>/g, ''));
