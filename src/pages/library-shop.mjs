// library-shop.mjs: /shop/, the Shop hub. AltSol does not sell direct: every product points to the licensed partner
// shops near the visitor that carry it. Formats, noses, this week's drop for the visitor's market, then every product.
import { esc, url, asset, icon } from '../lib/html.mjs';
import { pageHero, formatTile, noseTile, sectionHead, seam, ticker, rotation, bySlug } from '../lib/parts.mjs';
import { formats, noses, drop, media } from '../content/site.mjs';
import { filterWall, card, mkOnly, mkCounts, byMarket, MK_UI } from './library-kit.mjs';

// the hero's case of cut-outs: one of each format, standing at different depths
const CUTS = [
  ['cured-sugar', 'b1', 0.05], ['jack-herer-7ac22', 'b2', 0.07],
  ['zacks-cake', 'c', 0.12], ['live-resin-cart', 'f1', 0.18], ['cured-badder', 'f2', 0.2],
];
function cutCase() {
  const imgs = CUTS.map(([slug, pos, depth]) => {
    const s = bySlug.get(slug); if (!s) return '';
    const h = media.strains[slug] && media.strains[slug].hero;
    return `<img class="lib-cuts__i lib-cuts__i--${pos}" src="${asset('img/strains/' + slug + '-s.webp')}" alt="" width="${h ? h.sw : 200}" height="${h ? h.sh : 520}" fetchpriority="${pos === 'c' ? 'high' : 'auto'}" decoding="async" data-depth="${depth}" data-rim>`;
  }).join('');
  return `<div class="lib-cuts" aria-hidden="true" data-glint-zone><span class="lib-cuts__cone"></span><span class="lib-cuts__glow"></span>${imgs}<span class="lib-cuts__shelf"></span></div>`;
}

export default function build() {
  const n = mkCounts(rotation);
  const hero = pageHero({
    kicker: 'Shop',
    title: 'Shop AltSol',
    lead: esc('AltSol does not sell direct. Every product shows the licensed partner shops near you that carry it, with their menus.'),
    cls: 'lib-hero lib-hero--shop',
    actions: `<a class="btn btn--ghost" href="#all">Shop all products</a><a class="btn btn--quiet" href="${url('/locator')}">Find a Shop</a>`,
    extra: cutCase(),
  });

  const fmt = `<section class="band band--tight lib-fmts">
  <div class="wrap">
    ${sectionHead({ kicker: 'Formats', title: 'Shop by format', lead: 'Flower, vapes and concentrates from the current rotation.' })}
    <div class="ftiles">${formats.map((f, i) => formatTile(f, i)).join('')}</div>
  </div>
</section>`;

  const nose = `<section class="band band--tight lib-nosesec" id="nose">
  <div class="wrap">
    ${sectionHead({ kicker: 'Shop by nose', title: 'Shop by the nose.', lead: 'Four aroma families, each sorted from the strain’s own tasting notes.' })}
    <div class="noses">${noses.map((x, i) => noseTile(x, i)).join('')}</div>
  </div>
</section>`;

  const dropSec = `<section class="band band--tight lib-dropsec" id="drop" data-spot>
  <div class="band__clip"><div class="spot-light"></div></div>
  <div class="wrap">${byMarket((mk) => {
    // in the order the live drop lists its families
    const fam = drop[mk].families.map((f) => (drop[mk].products.find((p) => p.name === f.name) || {}).strainSlug);
    const list = [...new Set([...fam, ...drop[mk].products.map((p) => p.strainSlug)].filter(Boolean))].map((sl) => bySlug.get(sl)).filter(Boolean);
    return `<div class="lib-dropgrid">
      <div class="lib-dropgrid__txt">
        <span class="kicker" data-reveal>This week · ${MK_UI[mk]} · ${esc(drop[mk].range)}</span>
        <h2 class="d-l" data-reveal style="--i:1">This week’s drop</h2>
        <p class="lead" data-reveal style="--i:2">${esc(drop[mk].families.map((f) => f.name).join(' · '))}</p>
        <div data-reveal style="--i:3">${ticker('lib-dropgrid__ticker')}</div>
        <a class="link-arrow" href="${url('/drop/')}" data-reveal style="--i:4">Track Latest Drop ${icon('arrow')}</a>
      </div>
      <div class="lib-duo">${list.map((s, i) => card(s, { i })).join('')}</div>
    </div>`;
  })}</div>
</section>`;

  const all = `<section class="band band--tight lib-all" id="all" aria-labelledby="lib-all-h">
  <div class="wrap">
    <div class="lib-wallhead">
      <span class="kicker" data-reveal>All AltSol products</span>
      <h2 class="d-l" id="lib-all-h" data-reveal style="--i:1">${mkOnly((mk) => `${n[mk]} in rotation`)}</h2>
      <p class="lead" data-reveal style="--i:2">Every product shows the partner shops near you that carry it.</p>
    </div>
    ${filterWall(rotation, { id: 'shop-all', label: 'Filter all products', placeholder: 'Search products' })}
  </div>
</section>`;

  return [{
    path: '/shop/',
    title: 'Shop AltSol | Flower, Vapes and Concentrates',
    description: 'AltSol does not sell direct. Shop AltSol flower, vapes and concentrates and see the licensed partner shops in D.C. and West Virginia that carry each one, with their menus.',
    section: 'shop',
    crumbs: [['Shop', '/shop/']],
    ogImage: 'img/gen/stage-cure-1600.webp',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'AltSol products in the current rotation', numberOfItems: rotation.length, itemListElement: rotation.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: 'https://www.altsol.co/genetic/' + s.slug })) }],
    scripts: ['library.js'],
    main: `${hero}
${fmt}
${nose}
${seam()}
${dropSec}
${all}`,
  }];
}
