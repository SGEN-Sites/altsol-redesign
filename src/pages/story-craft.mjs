// story-craft.mjs: /the-craft/ (new page). The process, grow to hand-finish, grounded only in stated facts:
// facts.rooms (a mother room, flowering rooms, a drying room), the cure, craft 01-03 (live), mission 3 (live),
// facts.running (around 100). General grow knowledge is phrased as general knowledge ("In any grow ...").
import { esc, url, icon, genImg } from '../lib/html.mjs';
import { pageHero, seam } from '../lib/parts.mjs';
import { brand, facts, mission, values, craft } from '../content/site.mjs';
import { clip, head, floatCut, closer } from './story-kit.mjs';

const steps = [
  { word: 'Grow', where: 'The mother room · The flowering rooms', img: 'stage-mother',
    body: `It starts in the mother room, where the genetics are kept, and moves to the flowering rooms. Around ${facts.running} strains are running at any time. In flower, we pick the buds with the most terps, even when they come back smaller.` },
  { word: 'Dry', where: 'The drying room', img: 'stage-dry',
    body: 'Next is the drying room. In any grow, drying is where a harvest gives up its moisture before it cures. Rushing it costs flavor, and flavor is the point.' },
  { word: 'Cure', where: 'The cure', img: 'stage-cure',
    body: 'Then the cure, the slow rest where a flower settles into its nose. The science of cultivation can be found in textbooks. Our advantage is passion and perseverance.' },
  { word: 'Finish', where: 'The hand-finish', img: 'stage-finish',
    body: craft[2].body },
];

export default function build() {
  const hero = pageHero({
    kicker: 'The craft',
    title: esc(brand.lines.flavor),
    lead: esc(`${brand.lines.better} Grow, dry, cure, hand-finish: the four stages, and the standard behind every one of them.`),
    img: 'stage-flower',
    imgAlt: '',
    extra: `<a class="link-arrow story-hero__go" href="#process" data-reveal style="--i:3">See the four stages ${icon('chev')}</a>`,
  });

  const process = `<section class="band band--tight story-process" id="process" aria-labelledby="process-h">
  <div class="wrap">
    ${head({ kicker: 'The process', id: 'process-h', title: 'Grow. Dry. Cure. Finish.', lead: `Four stages, from the mother room to the hand-finish. Around ${facts.running} strains running at any time, one standard for all of them.` })}
    <ol class="story-steps" role="list">
      ${steps.map((s, i) => `<li class="story-step" data-reveal style="--i:${i}">
        <figure class="story-step__fig">${genImg(s.img, { alt: '', sizes: '(min-width: 1100px) 25vw, (min-width: 700px) 50vw, 100vw' })}<span class="story-step__n num" aria-hidden="true">0${i + 1}</span></figure>
        <p class="label gold story-step__where">${esc(s.where)}</p>
        <h3 class="story-step__word">${esc(s.word)}</h3>
        <p class="story-step__b">${esc(s.body)}</p>
      </li>`).join('')}
    </ol>
    <p class="label story-note">Scenes are mood images</p>
  </div>
</section>`;

  const fov = `<section class="band band--tight story-fov" data-guilloche="200,162,74" aria-labelledby="fov-h">
  ${clip({ spot: false, guill: true })}
  ${floatCut({ src: 'img/buds/bud-1.webp', w: 290, h: 900, cls: 'story-float--fov' })}
  <div class="wrap story-fov__grid">
    <div>
      <span class="kicker" data-reveal>Flavor over yield</span>
      <h2 class="d-l story-fov__h" id="fov-h" data-reveal style="--i:1">Yield’s a number. Flavor’s the reason people come back.</h2>
    </div>
    <div class="prose story-fov__body">
      <p data-reveal>${esc(mission[2])}</p>
      <p data-reveal style="--i:1"><a href="${url('/journal/flavor-over-yield/')}">Flavor over yield, explained</a></p>
    </div>
  </div>
</section>`;

  const picks = [values[1], values[2], values[4]]; // Craft at Every Step, Transparency Builds Trust, Sustainability in Action (live)
  const tie = `<section class="band band--tight story-tie" data-spot aria-labelledby="tie-h">
  ${clip()}
  <div class="wrap">
    ${head({ kicker: 'Values', id: 'tie-h', title: 'What the craft rests on.', link: ['All six values', '/about#values'] })}
    <ol class="story-tie__grid" role="list">
      ${picks.map((v, i) => `<li class="story-tie__it glass" data-reveal style="--i:${i}"><span class="num gold">${esc(v.n)}</span><h3 class="d-s">${esc(v.name)}</h3><p>${esc(v.body)}</p></li>`).join('')}
    </ol>
  </div>
</section>`;

  const close = closer({
    kicker: 'The library',
    title: 'See where it ends up.',
    lead: 'Every strain in the current rotation has its own specimen sheet in the library. Start there.',
    actions: `<a class="btn btn--foil" href="${url('/genetics')}" data-magnetic>Browse the Library</a><a class="btn btn--ghost" href="${url('/the-hunt/')}">See the Hunt</a>`,
  });

  return [{
    path: '/the-craft/',
    title: 'The Craft | Flavor Over Yield | AltSol',
    description: 'Grow, dry, cure, hand-finish. How AltSol picks the buds with the most terps, even when they come back smaller, and finishes every bud by hand.',
    section: 'story',
    crumbs: [['Our Story', '/about'], ['The Craft', '/the-craft/']],
    ogImage: 'img/gen/stage-flower-1600.webp',
    scripts: ['story.js'],
    main: `${hero}
${process}
${seam()}
${fov}
${tie}
${close}`,
  }];
}
