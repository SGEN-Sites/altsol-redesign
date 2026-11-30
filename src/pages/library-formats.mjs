// library-formats.mjs: /shop/flower/, /shop/vapes/, /shop/concentrates/. One page per format that has AltSol
// products on the live site. Vapes has exactly one product and concentrates two: they are presented large, never padded.
import { esc, url, asset, icon } from '../lib/html.mjs';
import { pageHero, formatTile, noseTile, sectionHead, seam, wtbButton, rotation, bySlug, libIndex } from '../lib/parts.mjs';
import { formats, noses, craft, brand, media } from '../content/site.mjs';
import { filterWall, mkOnly, mkCounts, specimenCase, specNo, availFlag, dropEmails, famLinks, floatCut, MK, MK_UI, inMk } from './library-kit.mjs';

const F = Object.fromEntries(formats.map((f) => [f.id, f]));
const ALSO = 'Every product shows the partner shops near you that carry it.';

function xlinks(cur) {
  const others = formats.filter((f) => f.id !== cur);
  return `<section class="band band--tight lib-xlinks">
  <div class="wrap">
    ${sectionHead({ kicker: 'Keep shopping', title: 'More ways to shop', link: ['All AltSol products', '/shop/'] })}
    <div class="lib-duo lib-duo--tiles">${others.map((f, i) => formatTile(f, i)).join('')}</div>
    <p class="label gold lib-xlinks__k">Shop by nose</p>
    <div class="noses">${noses.map((x, i) => noseTile(x, i)).join('')}</div>
  </div>
</section>`;
}

// a product presented large: the cut-out on its plinth, AltSol's own photo beside it, the captured words, where to buy
function prodPanel(s, { wide = false, headTag = 'h2' } = {}) {
  const g = (media.strains[s.slug] && media.strains[s.slug].gallery || [])[0];
  const pills = MK.filter((mk) => inMk(s, mk)).map((mk) => `<span class="pill pill--live lib-pill">In rotation · ${MK_UI[mk]}</span>`).join('');
  const batch = s.format !== 'flower' && s.lineage ? `<p class="label gold lib-prod__batch">${esc(s.lineage)}</p>` : '';
  return `<article class="lib-prod${wide ? ' lib-prod--wide' : ''}" data-reveal>
  <div class="lib-prod__media">
    ${specimenCase(s, { plate: `AltSol · ${esc(specNo(s))}`, cls: 'lib-case--prod' })}
    ${g ? `<figure class="lib-prod__photo${g.alpha ? ' lib-prod__photo--cut' : ''}"><img src="${asset('img/strains/' + g.file)}" alt="${esc(s.name + ', AltSol product photo')}" width="${g.w}" height="${g.h}" loading="lazy" decoding="async"></figure>` : ''}
  </div>
  <div class="lib-prod__info">
    <p class="lib-spec__no"><b class="num">${esc(specNo(s))}</b><span class="num lib-spec__of">/ ${rotation.length}</span></p>
    <div class="lib-pills">${pills}</div>
    <${headTag} class="d-l lib-prod__h">${esc(s.name)}</${headTag}>
    ${batch}
    <p class="lib-prod__lead">${esc(s.lead)}</p>
    ${(s.noseFamilies || []).length ? `<p class="lib-prod__fams"><span class="label">Nose family</span> <span class="lib-fams">${famLinks(s.noseFamilies)}</span></p>` : ''}
    ${availFlag()}
    <div class="actions">${wtbButton(s, { cls: wide ? 'btn btn--foil' : 'btn btn--ghost', label: 'Where to buy' })}<a class="btn ${wide ? 'btn--ghost' : 'btn--quiet'}" href="${url('/genetic/' + s.slug)}">Open the sheet</a></div>
  </div>
</article>`;
}

function flower() {
  const f = F.flower;
  const list = rotation.filter((s) => s.format === 'flower');
  const n = mkCounts(list);
  const main = `${pageHero({
    kicker: 'Shop', title: esc(f.label), img: 'stage-cure', cls: 'lib-hero',
    lead: esc(`${f.blurb} ${ALSO}`),
    actions: `<a class="btn btn--ghost" href="#flower-wall">Browse the jars</a><a class="btn btn--quiet" href="${url('/locator')}">Find a Shop</a>`,
  })}
<section class="band band--tight lib-intro" data-spot>
  <div class="band__clip"><div class="spot-light"></div></div>
  ${floatCut(bySlug.get('gelatti-mints-e33df') || list[0], { side: 'r', depth: -0.07, cls: 'lib-float--intro' })}
  <div class="wrap lib-intro__grid">
    <div><span class="kicker" data-reveal>Hand-finished</span><h2 class="d-l" data-reveal style="--i:1">${esc(brand.lines.flavor)}</h2></div>
    <div class="lib-intro__body" data-reveal style="--i:2"><p>${esc(craft[0].body)}</p><p>${esc(craft[2].body)}</p></div>
  </div>
</section>
${seam()}
<section class="band band--tight lib-all" aria-labelledby="lib-fl-h">
  <div class="wrap">
    <div class="lib-wallhead">
      <span class="kicker" data-reveal>Flower · Current Rotation</span>
      <h2 class="d-l" id="lib-fl-h" data-reveal style="--i:1">${mkOnly((mk) => `${n[mk]} strains`)}</h2>
    </div>
    ${filterWall(list, { id: 'flower-wall', keys: ['type', 'nose'], label: 'Filter flower', placeholder: 'Search flower' })}
  </div>
</section>
${xlinks('flower')}`;
  return {
    path: f.path, section: 'shop',
    title: 'AltSol Flower | Hand-Finished Craft Cannabis',
    description: 'Hand-finished AltSol flower from the current rotation, with the licensed partner shops in D.C. and West Virginia that carry it.',
    crumbs: [['Shop', '/shop/'], [f.label, f.path]],
    ogImage: 'img/gen/stage-cure-1600.webp',
    scripts: ['library.js'],
    main,
  };
}

function vapes() {
  const f = F.vape;
  const list = rotation.filter((s) => s.format === 'vape');
  const main = `${pageHero({
    kicker: 'Shop', title: esc(f.label), img: 'trichome-macro', cls: 'lib-hero',
    lead: esc(`${f.blurb} ${ALSO}`),
    actions: `<a class="btn btn--ghost" href="#vape">See the cart</a><a class="btn btn--quiet" href="${url('/locator')}">Find a Shop</a>`,
  })}
<section class="band band--tight lib-prodsec" id="vape" data-spot>
  <div class="band__clip"><div class="spot-light"></div></div>
  <div class="wrap">
    <div class="lib-wallhead"><span class="kicker" data-reveal>Vapes · Current Rotation</span></div>
    ${list.map((s) => prodPanel(s, { wide: true })).join('')}
  </div>
</section>
<section class="band band--tight lib-close">
  <div class="wrap">${dropEmails()}</div>
</section>
${xlinks('vape')}`;
  return {
    path: f.path, section: 'shop',
    title: 'AltSol Vapes | Live Resin Cart',
    description: 'The AltSol Live Resin Cart, with the licensed partner shops in D.C. and West Virginia that carry AltSol.',
    crumbs: [['Shop', '/shop/'], [f.label, f.path]],
    ogImage: 'img/strains/live-resin-cart.webp',
    scripts: ['library.js'],
    main,
  };
}

function concentrates() {
  const f = F.concentrate;
  const list = rotation.filter((s) => s.format === 'concentrate');
  const main = `${pageHero({
    kicker: 'Shop', title: esc(f.label), img: 'trichome-macro', cls: 'lib-hero',
    lead: esc(`${f.blurb} ${ALSO}`),
    actions: `<a class="btn btn--ghost" href="#concentrate">See both</a><a class="btn btn--quiet" href="${url('/locator')}">Find a Shop</a>`,
  })}
<section class="band band--tight lib-prodsec" id="concentrate" data-spot>
  <div class="band__clip"><div class="spot-light"></div></div>
  <div class="wrap">
    <div class="lib-wallhead"><span class="kicker" data-reveal>Concentrates · Current Rotation</span></div>
    <div class="lib-duo lib-duo--prod">${list.map((s) => prodPanel(s)).join('')}</div>
  </div>
</section>
<section class="band band--tight lib-close">
  <div class="wrap">${dropEmails()}</div>
</section>
${xlinks('concentrate')}`;
  return {
    path: f.path, section: 'shop',
    title: 'AltSol Concentrates | Cured Badder and Cured Sugar',
    description: 'AltSol Cured Badder and Cured Sugar: small batch, limited run. See the licensed partner shops in D.C. and West Virginia that carry AltSol.',
    crumbs: [['Shop', '/shop/'], [f.label, f.path]],
    ogImage: 'img/strains/cured-sugar.webp',
    scripts: ['library.js'],
    main,
  };
}

export default function build() {
  return [flower(), vapes(), concentrates()];
}
