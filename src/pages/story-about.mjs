// story-about.mjs: /about (live URL). "Our Story" as the grow-room walk-through.
// Live words (captured about.html): H1, lede, seals, "Our story & mission", the three mission paragraphs, "The craft",
// "Bigger isn't the goal. Better is.", the craft items, "Values", "Six things we don't compromise on", the six values,
// "Enough about us." and its line. Everything else is new glue whose claims trace to site.mjs facts/timeline/press.
import { esc, url, asset, icon, genImg, pad } from '../lib/html.mjs';
import { pageHero, seam, pillarStrip } from '../lib/parts.mjs';
import { brand, facts, mission, timeline, values, craft } from '../content/site.mjs';
import { sky, clip, head, floatCut, awardCard, pressCard, coverage, closer } from './story-kit.mjs';

// the light: cool veg blue (--veg #8FB8FF) to deep bloom amber (--amber #FFB347)
const VEG = [143, 184, 255], AMB = [255, 179, 71];
// returned as an "r g b" triplet so CSS can use rgb(var(--lc)) and rgb(var(--lc) / .3)
export const lightAt = (t) => VEG.map((v, k) => Math.round(v + (AMB[k] - v) * t)).join(' ');

// the stops, titled by the stage of the craft. Scenes are generated mood images (genImg marks them data-ai).
// era = the timeline row told alongside (site.mjs timeline: 2015 day one, the medical years, the expansion, the archive)
export const stops = [
  { id: 'address', img: 'brick-night', w: 1600, h: 686, label: 'The address', word: 'Takoma.', era: 0,
    body: 'We still grow out of a nondescript brick warehouse at the end of an industrial road in Takoma. From the street, nothing to see. Inside, the plant.' },
  { id: 'mother', img: 'stage-mother', label: 'The mother room', word: 'Mother.', era: 1,
    body: 'Where the genetics are kept. A mother plant stays in veg so cuttings can be taken from it, which is how a keeper stays in the garden. Craft at every step starts with genetic preservation.' },
  { id: 'flower', img: 'stage-flower', label: 'The flowering rooms', word: 'Flower.', era: 1,
    body: 'Rooms, plural. This is where the terps show. We pick the buds with the most terps, even when they come back smaller.' },
  { id: 'dry', img: 'stage-dry', label: 'The drying room', word: 'Dry.', era: 2,
    body: 'In any grow, drying is where a harvest gives up its moisture before it cures. Yield’s a number. Flavor’s the reason people come back.' },
  { id: 'cure', img: 'stage-cure', label: 'The cure', word: 'Cure.', era: 2,
    body: 'The slow rest after the dry, where a flower settles into its nose. The science of cultivation can be found in textbooks. The advantage is passion and perseverance.' },
  { id: 'finish', img: 'stage-finish', label: 'The hand-finish', word: 'Finish.', era: 3,
    body: craft[2].body },
];

export function walkThrough({ id = 'walk', headHtml = '' } = {}) {
  const n = stops.length;
  const stop = (s, k) => `<li class="story-stop" id="stop-${s.id}" data-walk-stop="${k}" data-era="${s.era}" style="--lc:${lightAt(k / (n - 1))}">
      <figure class="story-stop__fig">${genImg(s.img, { alt: '', sizes: '(min-width: 900px) 72vw, 100vw', w: s.w || 1600, h: s.h || 893, small: 960 })}<span class="story-stop__tint" aria-hidden="true"></span></figure>
      <div class="story-stop__txt">
        <p class="label story-stop__k"><span class="num">${pad(k + 1, 2)}</span><span>${esc(s.label)}</span></p>
        <h3 class="story-stop__word">${esc(s.word)}</h3>
        <p class="story-stop__body">${esc(s.body)}</p>
      </div>
    </li>`;
  const rail = `<ol class="story-rail" role="list" aria-label="Walk-through stops">${stops.map((s, k) => `<li><a class="story-rail__a" href="#stop-${s.id}" data-walk-tick="${k}"><span class="num">${pad(k + 1, 2)}</span><span class="story-rail__n">${esc(s.label)}</span></a></li>`).join('')}</ol>`;
  const time = `<aside class="story-time glass" aria-label="The timeline">
      <p class="label gold story-time__k">The timeline</p>
      <ol class="story-time__list" role="list">${timeline.map((t, k) => `<li class="story-time__it" data-walk-era="${k}"><b class="story-time__mark num">${esc(t.mark)}</b><span class="label story-time__tag">${esc(t.tag)}</span><p class="story-time__body">${esc(t.body)}</p></li>`).join('')}</ol>
    </aside>`;
  return `<section class="story-walk" id="${id}" data-story-walk aria-labelledby="${id}-h" style="--n:${n};--lc:${lightAt(0)}">
  <div class="wrap story-walk__head">${headHtml}</div>
  <div class="story-walk__track">
    <div class="story-walk__stage">
      <div class="story-walk__light" aria-hidden="true"></div>
      <ol class="story-stops" role="list">
    ${stops.map(stop).join('\n    ')}
      </ol>
      ${rail}
      ${time}
      <p class="story-walk__cue label" aria-hidden="true">Scroll ${icon('chev')}</p>
    </div>
  </div>
</section>`;
}

export default function build() {
  const hero = pageHero({
    kicker: 'Our story',
    title: esc(brand.lines.friends),
    lead: esc(`${facts.friends} Everything since has been proving that instinct right.`),
    extra: `<p class="seals story-seals" data-reveal style="--i:3">${brand.seals.map((s) => `<span>${esc(s)}</span>`).join('<i aria-hidden="true">·</i>')}</p>
    <a class="link-arrow story-hero__go" href="#walk" data-reveal style="--i:4">Take the walk-through ${icon('chev')}</a>`,
  });

  const walkHead = head({
    kicker: 'The walk-through',
    id: 'walk-h',
    title: 'From mother room to hand-finish.',
    lead: `Around ${facts.running} strains running at any time. Flavor over yield. Every bud finished by hand. Here is the path, stage by stage, with the timeline alongside.`,
  }) + '<p class="label story-walk__note">Scenes are mood images</p>';

  const missionSec = `<section class="band band--tight story-mission" data-guilloche="200,162,74" aria-labelledby="mission-h">
  ${clip({ spot: false, guill: true })}
  <div class="wrap story-mission__grid">
    <div class="story-mission__head">
      <span class="kicker" data-reveal>Our story &amp; mission</span>
      <h2 class="d-l" id="mission-h" data-reveal style="--i:1">${esc(brand.lines.fluff)}</h2>
      <dl class="story-facts" data-reveal style="--i:2">
        <div><dt class="label">Est.</dt><dd>${facts.founded}, Washington, D.C.</dd></div>
        <div><dt class="label">Grows in</dt><dd>Takoma, D.C.</dd></div>
        <div><dt class="label">Sells through</dt><dd>Licensed partner shops</dd></div>
        <div><dt class="label">Markets</dt><dd>D.C. · West Virginia</dd></div>
      </dl>
    </div>
    <div class="prose story-mission__body">${mission.map((p, i) => `<p data-reveal style="--i:${i}">${esc(p)}</p>`).join('')}</div>
  </div>
  ${sky()}
</section>`;

  const budW = { 'bud-1': 290, 'bud-2': 292, 'bud-3': 238, 'bud-4': 271 };
  const craftSec = `<section class="band band--tight story-craft" data-spot aria-labelledby="craft-h">
  ${clip()}
  ${floatCut({ src: 'img/buds/bud-2.webp', w: 292, h: 900, cls: 'story-float--craft' })}
  <div class="wrap">
    ${head({ kicker: 'The craft', id: 'craft-h', title: esc(brand.lines.better) })}
    <ol class="story-craft__list" role="list">
      ${craft.map((c, i) => `<li class="story-craft__it" data-reveal style="--i:${i}">
        <div class="story-spec" aria-hidden="true"><span class="story-spec__glow"></span><span class="story-spec__bob"><img class="story-spec__img" src="${asset(`img/buds/${c.img}.webp`)}" alt="" width="${budW[c.img]}" height="900" loading="lazy" decoding="async" data-rim></span><span class="story-spec__floor"></span></div>
        <p class="num gold story-craft__n">${esc(c.n)}</p>
        <h3 class="d-s">${esc(c.title)}</h3>
        <p class="story-craft__b">${esc(c.body)}</p>
      </li>`).join('')}
    </ol>
  </div>
</section>`;

  const valuesSec = `<section class="band band--tight story-values" id="values" aria-labelledby="values-h">
  <div class="wrap">${head({ kicker: 'Values', id: 'values-h', title: 'Six things we don’t compromise on' })}</div>
  ${pillarStrip(values, [brand.lines.flavor, brand.lines.better])}
  <div class="wrap">
    <ol class="story-values__grid" role="list">
      ${values.map((v, i) => `<li class="story-value" data-reveal style="--i:${i % 3}"><span class="num gold">${esc(v.n)}</span><h3 class="story-value__h">${esc(v.name)}</h3><p>${esc(v.body)}</p></li>`).join('')}
    </ol>
  </div>
</section>`;

  const proofSec = `<section class="band band--tight story-proof" data-spot aria-labelledby="proof-h">
  ${clip()}
  <div class="wrap">
    ${head({ kicker: 'Proof', id: 'proof-h', title: 'On the record.', lead: 'The 2025 NuggMD Patients’ Choice Award, and the published coverage of a changing D.C. market.', link: ['All press', '/press/'] })}
    <div class="story-proof__grid">
      ${awardCard({ i: 0 })}
      ${coverage.map((p, i) => pressCard(p, i + 1)).join('')}
    </div>
  </div>
</section>`;

  const close = closer({
    title: 'Enough<br> about us.',
    lead: 'The flower says it better than we can. Find a shop near you, or get into the genetics behind every batch.',
    actions: `<a class="btn btn--foil" href="${url('/locator')}" data-magnetic>Find a Shop</a><a class="btn btn--ghost" href="${url('/genetics')}">The Genetics</a>`,
  });

  const main = `${hero}
${walkThrough({ headHtml: walkHead })}
${seam()}
${missionSec}
${craftSec}
${seam()}
${valuesSec}
${proofSec}
${close}`;

  return [{
    path: '/about',
    title: 'About AltSol | Built by Friends, Grown in D.C.',
    description: 'AltSol started in 2015 with a handful of friends and one shared obsession: the plant. Walk the grow from mother room to hand-finish, and meet the values behind every batch.',
    section: 'story',
    crumbs: [['Our Story', '/about']],
    ogImage: 'img/gen/stage-finish-1600.webp',
    scripts: ['story.js'],
    main,
  }];
}
