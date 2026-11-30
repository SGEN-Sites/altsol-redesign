// library-noses.mjs: /shop/nose/gas/, /fruit/, /dessert/, /earth-pine/. A still life in a lit case, a short general
// explainer of the aroma family (general knowledge only: no effects, no medical claims, no invented AltSol data),
// then the rotation strains whose own tasting notes put them in the family.
import { esc, url, genImg } from '../lib/html.mjs';
import { noseTile, sectionHead, seam, rotation } from '../lib/parts.mjs';
import { noses } from '../content/site.mjs';
import { filterWall, mkOnly, mkCounts } from './library-kit.mjs';

// General cannabis knowledge, phrased as such. The lineage line under each is read straight from the captured
// lineages of the strains on that page (checked in build(): every family named there appears in a lineage).
const EXPLAIN = {
  gas: {
    h: 'The sharp end of the nose.',
    p: [
      'Gas covers fuel, diesel, chem, skunk and funk. It is one of the most sought-after aromas in modern cannabis.',
      'Researchers have traced much of that skunky edge to trace sulfur compounds rather than to terpenes alone.',
    ],
    lines: { text: 'Chem, GMO and Glue lines run through this family.', must: ['Chem', 'GMO', 'Glue|GG4'] },
  },
  fruit: {
    h: 'The bright end of the nose.',
    p: [
      'Fruit covers citrus, berry, grape, tropical and candy.',
      'Citrus notes are commonly linked to limonene, the terpene found in lemon and orange peel. Berry, grape and candy tones usually come from a blend of compounds rather than any single one.',
    ],
    lines: { text: 'Zkittlez, Runtz and Mimosa lines run through this family.', must: ['Zkittlez', 'Runtz', 'Mimosa'] },
  },
  dessert: {
    h: 'The sweet end of the nose.',
    p: [
      'Dessert covers cake, cream, cookie, mint and cocoa.',
      'Sweet, bakery notes usually come from a layered blend of terpenes and other aroma compounds rather than one star ingredient. That layering is why two dessert cuts can share a family and still smell different.',
    ],
    lines: { text: 'Gelato, Kush Mints and Cookies lines run through this family.', must: ['Gelato', 'Kush Mints', 'Cookies'] },
  },
  earth: {
    h: 'The grounded end of the nose.',
    p: [
      'Earth and pine covers pine, wood, spice and hash.',
      'Pine notes are commonly linked to pinene, the terpene named for the trees. Peppery spice is often credited to caryophyllene, which is also found in black pepper, and woody, earthy tones to humulene and myrcene.',
    ],
    lines: { text: 'Some of the oldest lines on the shelf live here, from a Panamanian landrace to Haze x Northern Lights #5 x Shiva Skunk.', must: ['Panamanian Landrace', 'Haze x Northern Lights #5 x Shiva Skunk'] },
  },
};
const GENERAL = 'A nose is the aroma a cultivar gives off when the jar opens. Much of it comes from terpenes, the aromatic compounds plants make, the same family of compounds that gives citrus peel, pine needles and black pepper their smell. A family is a way to shop by smell, not a promise of effect.';

function nosePage(n) {
  const list = rotation.filter((s) => (s.noseFamilies || []).includes(n.id));
  const c = mkCounts(list);
  const ex = EXPLAIN[n.id];
  // fail closed: a lineage line ships only if every family it names appears in this page's captured lineages
  const lin = list.map((s) => s.lineage || '').join(' | ');
  const linesOk = ex.lines.must.every((m) => new RegExp(m).test(lin));
  const others = noses.filter((x) => x.id !== n.id);

  const hero = `<section class="lib-nhero lib-nhero--${n.id}" data-spot aria-labelledby="lib-nh">
  <div class="band__clip"><div class="spot-light"></div><canvas class="motes" data-motes="hero"></canvas></div>
  <div class="wrap lib-nhero__grid">
    <div class="lib-nhero__txt">
      <span class="kicker" data-reveal>Shop by nose</span>
      <h1 class="d-xl" id="lib-nh" data-reveal style="--i:1">${esc(n.label)}</h1>
      <p class="lead" data-reveal style="--i:2">${esc(n.line)}</p>
      <p class="lib-nhero__words label" data-reveal style="--i:2">${esc(n.words)}</p>
      <p class="lib-nhero__n" data-reveal style="--i:3"><b class="num">${mkOnly((mk) => c[mk])}</b><span class="label">in the current rotation</span></p>
      <div class="actions" data-reveal style="--i:4"><a class="btn btn--ghost" href="#nose-wall">See the strains</a><a class="btn btn--quiet" href="${url('/genetics')}#filter=nose:${n.id}">Filter the library</a></div>
    </div>
    <div class="lib-nhero__case" data-tilt="4" data-reveal style="--i:1">
      ${genImg(n.img, { alt: '', w: 900, h: 900, small: 560, eager: true, sizes: '(max-width: 760px) 92vw, 44vw' })}
      <span class="lib-nhero__light" aria-hidden="true"></span><span class="lib-nhero__glass" aria-hidden="true"></span>
    </div>
  </div>
</section>`;

  const explain = `<section class="band band--tight lib-explain" aria-labelledby="lib-ex-h">
  <div class="wrap lib-explain__grid">
    <div><span class="kicker" data-reveal>What a ${esc(n.label.toLowerCase())} nose is</span><h2 class="d-l" id="lib-ex-h" data-reveal style="--i:1">${esc(ex.h)}</h2></div>
    <div class="lib-explain__body" data-reveal style="--i:2">
      ${ex.p.map((t) => `<p>${esc(t)}</p>`).join('')}
      ${linesOk ? `<p class="lib-explain__lines"><span class="label gold">On this shelf</span> ${esc(ex.lines.text)}</p>` : ''}
      <p class="lib-explain__gen">${esc(GENERAL)} Families here are sorted from each strain’s own tasting notes.</p>
    </div>
  </div>
</section>`;

  const wall = `<section class="band band--tight lib-all" aria-labelledby="lib-nw-h">
  <div class="wrap">
    <div class="lib-wallhead">
      <span class="kicker" data-reveal>${esc(n.label)} · Current Rotation</span>
      <h2 class="d-l" id="lib-nw-h" data-reveal style="--i:1">${mkOnly((mk) => `${c[mk]} strains`)}</h2>
    </div>
    ${filterWall(list, { id: 'nose-wall', keys: ['type', 'format'], label: `Filter ${n.label} strains`, placeholder: 'Search by name' })}
  </div>
</section>`;

  const more = `<section class="band band--tight lib-xlinks">
  <div class="wrap">
    ${sectionHead({ kicker: 'Shop by nose', title: 'The other three', link: ['All AltSol products', '/shop/'] })}
    <div class="lib-trio">${others.map((x, i) => noseTile(x, i)).join('')}</div>
  </div>
</section>`;

  return {
    path: n.path,
    section: 'shop',
    title: `${n.label} Strains | Shop by Nose | AltSol`,
    description: `AltSol strains with a ${n.label.toLowerCase()} nose: ${n.line.charAt(0).toLowerCase() + n.line.slice(1)} Sorted from each strain’s own tasting notes, with the partner shops in D.C. and West Virginia that carry them.`,
    crumbs: [['Shop', '/shop/'], ['Shop by nose', '/shop/#nose'], [n.label, n.path]],
    ogImage: `img/gen/${n.img}-900.webp`,
    scripts: ['library.js'],
    main: `${hero}
${explain}
${seam()}
${wall}
${more}`,
  };
}

export default function build() {
  return noses.map(nosePage);
}
