// library-genetics.mjs: /genetics, "The Library". The current rotation as a wall of lit specimen cards with a sticky
// filter bar (MAIN's site.js filters()), the since-2015 strip into the Archive, shop by nose, and a closing band.
import { esc, url, icon } from '../lib/html.mjs';
import { pageHero, noseTile, sectionHead, seam, rotation, bySlug } from '../lib/parts.mjs';
import { craft, noses, timeline } from '../content/site.mjs';
import { filterWall, libTabs, findBand, floatCut, mkOnly, mkCounts } from './library-kit.mjs';

export default function build() {
  const n = mkCounts(rotation);
  const hero = pageHero({
    kicker: 'Genetics',
    title: 'The Library',
    lead: esc(craft[1].body), // live (About, "A genetics house")
    img: 'vault',
    cls: 'lib-hero',
    actions: `<a class="btn btn--ghost" href="#rotation">See the rotation</a><a class="btn btn--quiet" href="${url('/archive')}">Open the archive</a>`,
  });

  const wall = `<section class="band band--tight lib-rot" id="rotation" aria-labelledby="lib-rot-h">
  ${floatCut(bySlug.get('zacks-cake') || rotation[0], { side: 'r', depth: -0.1, cls: 'lib-float--seam' })}
  <div class="wrap">
    <div class="lib-wallhead">
      <span class="kicker" data-reveal>Current Rotation</span>
      <h2 class="d-l" id="lib-rot-h" data-reveal style="--i:1">${mkOnly((mk) => `${n[mk]} strains`)}</h2>
      <div data-reveal style="--i:2">${libTabs('rotation')}</div>
    </div>
    ${filterWall(rotation, { id: 'library', label: 'Filter the library' })}
  </div>
</section>`;

  const since = `<section class="band band--tight lib-since" aria-labelledby="lib-since-h" data-spot>
  <div class="band__clip"><div class="spot-light"></div></div>
  <div class="wrap">
    <div class="lib-since__head">
      <div><span class="kicker" data-reveal>Since 2015</span><h2 class="d-l" id="lib-since-h" data-reveal style="--i:1">360 genetics deep.</h2></div>
      <a class="link-arrow" href="${url('/archive')}" data-reveal style="--i:2">Explore the archive ${icon('arrow')}</a>
    </div>
    <ol class="lib-time" role="list">
      ${timeline.map((t, i) => `<li class="lib-time__item" data-reveal style="--i:${i}">
        <span class="lib-time__node" aria-hidden="true"></span>
        <span class="lib-time__mark num">${esc(t.mark)}</span>
        <span class="lib-time__tag label">${esc(t.tag)}</span>
        <p class="lib-time__body">${esc(t.body)}</p>
      </li>`).join('')}
    </ol>
    <a class="lib-since__teaser" href="${url('/archive')}" data-reveal>
      <span class="label gold">The Archive</span>
      <span class="lib-since__line">Every strain we've ever run, 360 and counting.</span>
      <span class="link-arrow">Explore ${icon('arrow')}</span>
    </a>
  </div>
</section>`;

  const nose = `<section class="band band--tight lib-nosesec">
  <div class="wrap">
    ${sectionHead({ kicker: 'Shop by nose', title: 'Shop by the nose.', lead: 'Four aroma families, each sorted from the strain’s own tasting notes.', link: ['All AltSol products', '/shop/'] })}
    <div class="noses">${noses.map((x, i) => noseTile(x, i)).join('')}</div>
  </div>
</section>`;

  const close = `<section class="band band--tight lib-close">
  <div class="wrap">${findBand()}</div>
</section>`;

  const main = `${hero}
${wall}
${seam()}
${since}
${nose}
${close}`;

  return [{
    path: '/genetics',
    title: 'AltSol Strain Library | Craft Cannabis', // live
    description: 'The AltSol genetics library: the current rotation and every strain we’ve ever run. Hand-finished craft cannabis.', // live
    section: 'genetics',
    crumbs: [['Genetics', '/genetics'], ['The Library', '/genetics']],
    ogImage: 'img/gen/vault-1600.webp',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'AltSol: the current rotation', numberOfItems: rotation.length, itemListElement: rotation.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: 'https://www.altsol.co/genetic/' + s.slug })) }],
    scripts: ['library.js'],
    main,
  }];
}
