// story-hunt.mjs: /the-hunt/ (new page). Pheno hunting, from facts only: facts.hunted (360, live archive), facts.running
// (around 100, brief), the current D.C. rotation counted from strains.json, mission 3 + craft 01/02 (live), the ledger
// lede (live). Zack's Cake as a pheno-hunted cross: the brand book, per the operator's brief.
import { esc, url, icon, genImg } from '../lib/html.mjs';
import { pageHero, stat, strainCard, wtbButton, bySlug, seam } from '../lib/parts.mjs';
import { facts, mission, craft, ledger, strains } from '../content/site.mjs';
import { clip, head, floatCut, closer } from './story-kit.mjs';

export default function build() {
  const dcRotation = strains.filter((s) => s.rotation.dc).length; // 41 on the captured library
  const zack = bySlug.get('zacks-cake');
  const more = ['motorbreath-d4b2a', 'mint-tao', 'gelatti-mints-e33df', 'tahiti-twist'].map((s) => bySlug.get(s)).filter(Boolean);
  // mission 3, second sentence (live): "Our genetics program explores hundreds of potential strains ..."
  const explore = mission[2].split(/(?<=\.)\s+/).find((t) => t.startsWith('Our genetics program')) || '';

  const hero = pageHero({
    kicker: 'The hunt',
    title: `${facts.hunted} strains and counting.`,
    lead: esc(craft[1].body),
    img: 'pheno-rows',
  });

  const stats = `<section class="band band--tight story-statsband" aria-label="The hunt in numbers">
  <div class="wrap">
    <div class="stats story-stats">
      ${stat(facts.hunted, 'Genetics in the archive', { suffix: '+', i: 0 })}
      ${stat(facts.running, 'Running at any time · approx.', { i: 1 })}
      ${stat(dcRotation, 'In the current D.C. rotation', { i: 2 })}
    </div>
  </div>
</section>`;

  const keeper = `<section class="band band--tight story-keeper" data-spot aria-labelledby="keeper-h">
  ${clip()}
  <div class="wrap story-keeper__grid">
    <figure class="story-keeper__fig" data-reveal>${genImg('trichome-macro', { alt: '', sizes: '(min-width: 900px) 45vw, 100vw' })}<figcaption class="label">Mood image</figcaption></figure>
    <div class="story-keeper__txt">
      <span class="kicker" data-reveal>How a keeper is chosen</span>
      <h2 class="d-l" id="keeper-h" data-reveal style="--i:1">Hundreds in. Keepers out.</h2>
      <p class="lead" data-reveal style="--i:2">In general, a pheno hunt grows out many plants from the same cross and compares them side by side: the nose, the resin, the structure. Here, one thing outranks the rest: we prioritize flavor and experience over yield.</p>
      <ol class="story-keeper__list" role="list">
        <li data-reveal style="--i:2"><span class="num gold">01</span><div><h3 class="d-s">Run hundreds.</h3><p>${esc(explore)}</p></div></li>
        <li data-reveal style="--i:3"><span class="num gold">02</span><div><h3 class="d-s">Pick for terps.</h3><p>${esc(craft[0].body)}</p></div></li>
        <li data-reveal style="--i:4"><span class="num gold">03</span><div><h3 class="d-s">Keep the record.</h3><p>${esc(ledger.lede)}</p></div></li>
      </ol>
    </div>
  </div>
</section>`;

  const from = `<section class="band band--tight story-from" aria-labelledby="from-h">
  ${floatCut({ src: 'img/buds/bud-3.webp', w: 238, h: 900, cls: 'story-float--hunt', depth: '-0.05' })}
  <div class="wrap">
    <div class="story-from__feat">
      <div class="story-from__copy">
        <span class="kicker" data-reveal>From the hunt</span>
        <h2 class="d-l" id="from-h" data-reveal style="--i:1">Zack’s Cake.</h2>
        <p class="label gold story-from__k">A pheno-hunted cross</p>
        <p class="story-from__lin d-s">${esc(zack.lineage)}</p>
        <p class="story-from__lead">${esc(zack.lead)}</p>
        <div class="story-from__acts">${wtbButton(zack)}<a class="link-arrow" href="${url('/genetic/' + zack.slug)}">Open the specimen sheet ${icon('arrow')}</a></div>
      </div>
      <div class="story-from__card">${strainCard(zack, { i: 1, showWtb: false })}</div>
    </div>
    <h3 class="label story-from__more">More from the current rotation</h3>
    <div class="walls story-from__grid">${more.map((s, i) => strainCard(s, { i })).join('')}</div>
  </div>
</section>`;

  const close = closer({
    kicker: 'The Archive',
    title: '360 genetics deep.',
    lead: esc(ledger.lede),
    actions: `<a class="btn btn--foil" href="${url('/archive')}" data-magnetic>Dig the Archive</a><a class="btn btn--ghost" href="${url('/genetics')}">Browse the Library</a>`,
  });

  return [{
    path: '/the-hunt/',
    title: 'The Hunt | 360 Strains and Counting | AltSol',
    description: 'AltSol’s genetics program runs through hundreds of strains to find the keepers. 360 genetics in the archive, around 100 running at any time.',
    section: 'genetics',
    crumbs: [['Genetics', '/genetics'], ['The Hunt', '/the-hunt/']],
    ogImage: 'img/gen/pheno-rows-1600.webp',
    scripts: ['story.js'],
    main: `${hero}
${stats}
${keeper}
${seam()}
${from}
${close}`,
  }];
}
