// parts.mjs: shared components. Lanes compose pages from these; they never restyle them at call sites.
import { esc, url, asset, icon, genImg, pad, plural } from './html.mjs';
import { skyline, waves, rosette } from './svg.mjs';
import { strains, drop, shops, markets, noses, formats, media, brand } from '../content/site.mjs';

export const NOSE_LABEL = Object.fromEntries(noses.map((n) => [n.id, n.label]));
export const FORMAT_LABEL = { flower: 'Flower', vape: 'Vape', concentrate: 'Concentrate' };
export const rotation = strains.filter((s) => s.rotation.dc || s.rotation.wv);
export const bySlug = new Map(strains.map((s) => [s.slug, s]));
export const libIndex = new Map(rotation.map((s, i) => [s.slug, i + 1]));

// this week's product ids per strain and market (from the live locator's own data)
export function dropIds(slug) {
  const out = {};
  for (const mk of ['dc', 'wv']) { const ids = drop[mk].products.filter((p) => p.strainSlug === slug).map((p) => p.id); if (ids.length) out[mk] = ids; }
  return out;
}
export function dropSizes(slug) {
  const out = {};
  for (const mk of ['dc', 'wv']) { const sz = drop[mk].products.filter((p) => p.strainSlug === slug && p.size).map((p) => p.size); if (sz.length) out[mk] = [...new Set(sz)]; }
  return out;
}
export const inDrop = (slug) => Object.keys(dropIds(slug)).length > 0;
export const strainImg = (s, small = false) => asset(`img/strains/${s.slug}${small ? '-s' : ''}.webp`);
export const strainDims = (s, small = false) => { const h = media.strains[s.slug]?.hero; return h ? (small ? [h.sw, h.sh] : [h.w, h.h]) : [400, 760]; };
export const firstSentence = (t, max = 150) => { if (!t) return ''; const m = t.match(/^(.{40,}?[.!?])\s/); let s = m ? m[1] : t; if (s.length > max) { s = s.slice(0, max); s = s.slice(0, s.lastIndexOf(' ')) + '…'; } return s; };

// the "where to buy" trigger: opens the market-filtered sheet; without JS it is a link to the specimen sheet
export function wtbButton(s, { label = 'Where to buy', cls = 'btn btn--quiet btn--sm', ids } = {}) {
  const d = ids || dropIds(s.slug);
  return `<a class="${cls} wtb-btn" href="${url('/genetic/' + s.slug)}#where-to-buy" data-wtb data-name="${esc(s.name)}" data-slug="${esc(s.slug)}" data-ids-dc="${esc((d.dc || []).join(','))}" data-ids-wv="${esc((d.wv || []).join(','))}" data-format="${esc(FORMAT_LABEL[s.format] || 'Flower')}">${icon('pin')}<span>${esc(label)}</span></a>`;
}

export function noseChips(s) {
  return (s.noseFamilies || []).map((n) => `<span class="chip chip--${n}">${esc(NOSE_LABEL[n])}</span>`).join('');
}

// THE strain card: a specimen in its own spotlight. Tilts in 3D, the rim light follows the pointer, and on hover the
// back reveals the nose profile. Every field is captured; nose families are sorted from the strain's own notes.
export function strainCard(s, { i = 0, showWtb = true, reveal = true } = {}) {
  const [w, h] = strainDims(s, true); const d = dropIds(s.slug); const sizes = dropSizes(s.slug);
  const mkts = ['dc', 'wv'].filter((m) => s.rotation[m]);
  const hot = Object.keys(d);
  const notes = s.nose || firstSentence(s.lead, 130);
  return `<article class="scard${hot.length ? ' scard--drop' : ''}" data-tilt data-strain-card data-slug="${esc(s.slug)}" data-type="${esc((s.type || 'unlisted').toLowerCase())}" data-format="${esc(s.format)}" data-nose="${esc((s.noseFamilies || []).join(' '))}" data-mkts="${mkts.join(' ')}" data-drop="${hot.join(' ')}" data-name="${esc(s.name.toLowerCase())}"${reveal ? ` data-reveal style="--i:${i % 6}"` : ''}>
  <a class="scard__link" href="${url('/genetic/' + s.slug)}" aria-label="${esc(s.name)}: specimen sheet"></a>
  <div class="scard__stage" aria-hidden="true">
    <span class="scard__glow"></span><span class="scard__spot"></span>
    <img class="scard__img" src="${strainImg(s, true)}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async" data-rim>
    <span class="scard__glare"></span>
  </div>
  <div class="scard__body">
    <p class="scard__meta label"><span class="num">${libIndex.has(s.slug) ? `No. ${pad(libIndex.get(s.slug))}` : 'Archive'}</span><span>${esc(s.type || 'Strain')}</span><span>${esc(FORMAT_LABEL[s.format])}</span></p>
    <h3 class="scard__name">${esc(s.name)}</h3>
    ${hot.length ? hot.map((m) => `<span class="pill pill--gold scard__flag mk-only" data-mk-only="${m}">In this week's drop</span>`).join('') : ''}
    <div class="scard__chips">${noseChips(s)}</div>
    ${sizes.dc || sizes.wv ? `<p class="scard__sizes mono">${['dc', 'wv'].filter((m) => sizes[m]).map((m) => `<span class="mk-only" data-mk-only="${m}">${sizes[m].join(' · ')}</span>`).join('')}</p>` : ''}
  </div>
  <div class="scard__back" aria-hidden="true">
    <span class="label gold">The nose</span>
    <p>${esc(notes || 'Profile coming soon.')}</p>
    ${s.lineage ? `<span class="label">Lineage</span><p class="scard__lin">${esc(s.lineage)}</p>` : ''}
  </div>
  ${showWtb ? `<div class="scard__acts">${wtbButton(s)}<a class="scard__more link-arrow" href="${url('/genetic/' + s.slug)}">Sheet ${icon('arrow')}</a></div>` : ''}
</article>`;
}

// inner-page hero: one key light on black, an optional generated scene, the skyline as a quiet layer of place
export function pageHero({ kicker, title, lead, img, imgAlt = '', actions = '', cls = '', h1Class = 'd-xl', extra = '', sky = true, align = 'left' } = {}) {
  return `<section class="phero ${cls}${img ? ' phero--img' : ''} phero--${align}" data-spot>
  <div class="band__clip">
    ${img ? `<div class="phero__img" data-depth="0.12">${genImg(img, { alt: imgAlt, sizes: '100vw', eager: true, ...(media.gen[img] && media.gen[img].sizes[0] < 1000 ? { w: 900, h: Math.round(900 / media.gen[img].ratio), small: 560 } : { h: Math.round(1600 / ((media.gen[img] && media.gen[img].ratio) || 1.7917)) }) })}</div><div class="phero__scrim"></div>` : ''}
    <div class="spot-light"></div>
    ${sky ? `<div class="phero__sky">${skyline({ cls: 'skyline' })}</div>` : ''}
    <canvas class="motes" data-motes="hero"></canvas>
  </div>
  <div class="wrap phero__in">
    ${kicker ? `<span class="kicker" data-reveal>${esc(kicker)}</span>` : ''}
    <h1 class="${h1Class}" data-reveal style="--i:1">${title}</h1>
    ${lead ? `<p class="lead" data-reveal style="--i:2">${lead}</p>` : ''}
    ${actions ? `<div class="actions" data-reveal style="--i:3">${actions}</div>` : ''}
    ${extra}
  </div>
</section>`;
}

// cinematic section transition: the guilloche wipes across the seam as it enters
export const seam = (cls = '') => `<div class="seam ${cls}" data-seam aria-hidden="true">${waves({ cls: 'waves seam__waves', lines: 9, h: 90, amp: 20 })}</div>`;

export function sectionHead({ kicker, title, lead, link, center = false, id } = {}) {
  return `<div class="head${center ? ' head--center center' : ''}"${id ? ` id="${id}"` : ''}>
  <div>${kicker ? `<span class="kicker" data-reveal>${esc(kicker)}</span>` : ''}<h2 class="d-l" data-reveal style="--i:1">${title}</h2>${lead ? `<p class="lead" data-reveal style="--i:2">${lead}</p>` : ''}</div>
  ${link ? `<a class="link-arrow" href="${url(link[1])}" data-reveal style="--i:2">${esc(link[0])} ${icon('arrow')}</a>` : ''}
</div>`;
}

// the six values as a slow strip that pauses under the pointer (and on focus)
export function pillarStrip(values, extra = []) {
  const items = [...extra.map((t) => `<li class="pillar pillar--line"><span class="foil-text">${esc(t)}</span></li>`), ...values.map((v) => `<li class="pillar"><span class="num gold">${esc(v.n)}</span><b>${esc(v.name)}</b><span class="pillar__body">${esc(v.body)}</span></li>`)];
  const row = items.join('<li class="pillar__sep" aria-hidden="true">✦</li>');
  return `<div class="pillars" data-marquee><ul role="list" class="pillars__track"><li class="sr-only">AltSol's values</li>${row}<li class="pillar__sep" aria-hidden="true">✦</li></ul><ul role="list" class="pillars__track" aria-hidden="true">${row}<li class="pillar__sep">✦</li></ul></div>`;
}

export function noseTile(n, i = 0) {
  const count = rotation.filter((s) => (s.noseFamilies || []).includes(n.id)).length;
  return `<a class="nose" href="${url(n.path)}" data-tilt data-reveal style="--i:${i}">
  <span class="nose__case">${genImg(n.img, { alt: '', w: 900, h: 900, small: 560, sizes: '(max-width: 760px) 50vw, 25vw' })}<span class="nose__light"></span><span class="nose__glass"></span></span>
  <span class="nose__txt"><span class="label gold">Shop by nose</span><b class="d-s">${esc(n.label)}</b><span class="nose__line">${esc(n.line)}</span><span class="label nose__n">${plural(count, 'strain')} ${icon('arrow')}</span></span>
</a>`;
}

export function formatTile(f, i = 0) {
  const list = rotation.filter((s) => s.format === f.id);
  const pics = list.slice(0, 3);
  return `<a class="ftile" href="${url(f.path)}" data-tilt data-reveal style="--i:${i}">
  <span class="ftile__stage">${pics.map((s, k) => `<img class="ftile__img f${k}" src="${strainImg(s, true)}" alt="" loading="lazy" data-rim>`).join('')}<span class="ftile__glow"></span></span>
  <span class="ftile__txt"><span class="label gold">${icon(f.icon)} ${plural(list.length, 'product')}</span><b class="d-m">${esc(f.label)}</b><span class="muted">${esc(f.blurb)}</span><span class="link-arrow">Shop ${esc(f.label)} ${icon('arrow')}</span></span>
</a>`;
}

// static shop row (locator lists, shop pages, specimen sheets); the menu link is the shop's own online menu when
// one was found on its site, else its website
export function shopRow(s, { mk, carriesNames = [] } = {}) {
  const dir = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.name + ' ' + s.address)}`;
  const menu = s.menuUrl || s.website;
  return `<li class="shoprow" data-shop="${esc(s.slug)}" data-lat="${s.lat}" data-lng="${s.lng}" data-name="${esc((s.name + ' ' + s.city + ' ' + s.address).toLowerCase())}"${s.carriesDrop ? ' data-has-drop' : ''}>
  <div class="shoprow__main">
    <a class="shoprow__name" href="${url(`/locator/${mk}/shop/${shopSlug(s)}/`)}">${esc(s.name)}</a>
    <span class="shoprow__addr">${esc(s.address)}</span>
    ${carriesNames.length ? `<span class="shoprow__has label">${icon('leaf')} ${esc(carriesNames.join(' · '))}</span>` : s.carriesDrop ? `<span class="shoprow__has label">${icon('leaf')} Has this week's drop</span>` : ''}
  </div>
  <div class="shoprow__acts">
    ${menu ? `<a class="btn btn--quiet btn--sm" href="${esc(menu)}" target="_blank" rel="noopener">${s.menuUrl ? 'Menu' : 'Website'} ${icon('arrow-ne')}</a>` : ''}
    <a class="shoprow__ic" href="${esc(dir)}" target="_blank" rel="noopener" aria-label="Directions to ${esc(s.name)}">${icon('route')}</a>
    ${s.phone ? `<a class="shoprow__ic" href="tel:${esc(s.phone.replace(/[^0-9+]/g, ''))}" aria-label="Call ${esc(s.name)}">${icon('phone')}</a>` : ''}
  </div>
</li>`;
}
export const shopSlug = (s) => s.slug.replace(/^(dc|wv):/, '').replace(/-{2,}/g, '-');

export function stat(n, label, { suffix = '', i = 0 } = {}) {
  return `<div class="stat" data-reveal style="--i:${i}"><b class="stat__n num" data-count="${n}">${n}${suffix}</b><span class="label">${esc(label)}</span></div>`;
}

export function faqList(items) {
  return `<div class="faq">${items.map(([q, a], i) => `<details class="faq__item" data-reveal style="--i:${i % 4}"><summary><span>${esc(q)}</span>${icon('chev')}</summary><div class="faq__a">${a}</div></details>`).join('')}</div>`;
}

// the drop countdown ticker (filled by site.js from the market's drop rhythm)
export const ticker = (cls = '') => `<div class="ticker ${cls}" data-ticker aria-live="off"><span class="label gold ticker__k">Next drop in</span><span class="ticker__v num"><span data-t="d">00</span><i>D</i><span data-t="h">00</span><i>H</i><span data-t="m">00</span><i>M</i><span data-t="s">00</span><i>S</i></span><span class="label ticker__when" data-t="when"></span></div>`;

export { skyline, waves, rosette };
