// story-learn.mjs: /learn/ (new page). General education only, no effect or medical claims.
// The annotated specimen uses Motorbreath's captured fields (strains.json + drop.json); the noses are site.mjs noses;
// the plant types are the ones the library uses (Hybrid, Indica, Landrace in strains.json).
import { esc, url, asset, icon, pad } from '../lib/html.mjs';
import { pageHero, noseTile, noseChips, wtbButton, bySlug, libIndex, dropSizes, firstSentence, strainDims, FORMAT_LABEL, seam } from '../lib/parts.mjs';
import { noses, strains, craft } from '../content/site.mjs';
import { clip, head, closer } from './story-kit.mjs';

export default function build() {
  const s = bySlug.get('motorbreath-d4b2a');
  const sizes = dropSizes(s.slug);
  const sizeText = [...new Set([...(sizes.dc || []), ...(sizes.wv || [])])].join(' · ');
  const [w, h] = strainDims(s);
  const landraces = strains.filter((x) => x.type === 'Landrace').map((x) => x.name);

  // the fields of a specimen sheet, numbered to match the callouts on the specimen
  const fields = [
    ['No.', `${pad(libIndex.get(s.slug))}`, 'Its number in the library’s current rotation. Every strain on the shelf gets one.'],
    ['Type', s.type || 'Not listed', 'Hybrid, Indica or Landrace, where the type is on record. Where it is not, the sheet leaves it blank rather than guess.'],
    ['Lineage', s.lineage, `The parents, written as a cross. ${esc(s.lineage)} means those lines were bred together.`],
    ['The nose', firstSentence(s.lead, 120), 'Our own words on how it smells and tastes. Read this first.'],
    ['Nose families', '', 'The notes, sorted into four families: Gas, Fruit, Dessert, Earth &amp; Pine. Each family has its own shelf in the shop.'],
    ['Format and sizes', `${FORMAT_LABEL[s.format]}${sizeText ? ' · ' + sizeText : ''}`, 'Flower, vape or concentrate. When a strain is in this week’s drop, the sizes on the shelf show here.'],
    ['Where to buy', '', 'Opens the partner shops near you that carry it, filtered to your market. Availability changes fast: call the store before you go.'],
  ];

  const sheet = `<section class="band band--tight story-sheet" id="specimen-sheet" data-spot aria-labelledby="sheet-h">
  ${clip()}
  <div class="wrap">
    ${head({ kicker: 'Field guide · 01', id: 'sheet-h', title: 'How to read a specimen sheet.', lead: 'Every strain in the library has one. Here is Motorbreath’s, field by field.' })}
    <div class="story-sheet__grid">
      <div class="story-sheet__card glass" data-reveal>
        <div class="story-sheet__stage" aria-hidden="true"><span class="story-sheet__glow"></span><img src="${asset(`img/strains/${s.slug}.webp`)}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async" data-rim></div>
        <div class="story-sheet__fields">
          <p class="story-sheet__row" data-pair="1"><span class="story-pin num">1</span><span class="label">No.</span><b class="num">${esc(fields[0][1])}</b></p>
          <p class="story-sheet__row" data-pair="2"><span class="story-pin num">2</span><span class="label">Type</span><b>${esc(fields[1][1])}</b></p>
          <h3 class="story-sheet__name">${esc(s.name)}</h3>
          <p class="story-sheet__row" data-pair="3"><span class="story-pin num">3</span><span class="label">Lineage</span><b>${esc(fields[2][1])}</b></p>
          <p class="story-sheet__row story-sheet__row--nose" data-pair="4"><span class="story-pin num">4</span><span class="label">The nose</span><b>${esc(fields[3][1])}</b></p>
          <div class="story-sheet__row" data-pair="5"><span class="story-pin num">5</span><span class="label">Nose families</span><span class="story-sheet__chips">${noseChips(s)}</span></div>
          <p class="story-sheet__row" data-pair="6"><span class="story-pin num">6</span><span class="label">Format</span><b>${esc(fields[5][1])}</b></p>
          <div class="story-sheet__row" data-pair="7"><span class="story-pin num">7</span>${wtbButton(s)}</div>
        </div>
      </div>
      <ol class="story-sheet__key" role="list">
        ${fields.map(([k, , txt], i) => `<li data-pair="${i + 1}" data-reveal style="--i:${i % 4}"><span class="story-pin num">${i + 1}</span><div><h3 class="story-sheet__k">${esc(k)}</h3><p>${txt}</p></div></li>`).join('')}
      </ol>
    </div>
    <p class="story-sheet__go"><a class="link-arrow" href="${url('/genetic/' + s.slug)}">Open Motorbreath’s sheet ${icon('arrow')}</a></p>
  </div>
</section>`;

  const noseNotes = {
    gas: 'The loud end of the spectrum. Sharp, fuel-like notes that fill a room.',
    fruit: 'Bright and sweet. Peel, juice and candy on the nose.',
    dessert: 'Rich and sweet. Bakery notes, often with a cool edge of mint.',
    earth: 'Woody and grounded. Forest floor, spice and old-school hash.',
  };
  const nosesSec = `<section class="band band--tight story-noses" aria-labelledby="noses-h">
  <div class="wrap">
    ${head({ kicker: 'Field guide · 02', id: 'noses-h', title: 'The four noses.', lead: 'Aroma is where flavor starts, and flavor is what we pick for. The library sorts its strains into four families, by their own notes.' })}
    <div class="noses">${noses.map((n, i) => noseTile(n, i)).join('')}</div>
    <dl class="story-noses__notes">${noses.map((n, i) => `<div data-reveal style="--i:${i}"><dt class="label gold">${esc(n.label)}</dt><dd><span class="story-noses__words mono">${esc(n.words)}</span>${esc(noseNotes[n.id])}</dd></div>`).join('')}</dl>
    <p class="label story-note">Still lifes are mood images</p>
  </div>
</section>`;

  const types = [
    ['Hybrid', 'A cross of two different parent lines. Most modern cultivars are hybrids, bred to bring together traits from each side.'],
    ['Indica', 'A traditional label for short, bushy plants with broad leaves, descended from lines of the mountains of Central and South Asia.'],
    ['Landrace', `A line that grew up in one region over generations, adapted to its place before modern crossbreeding. In the archive: ${landraces.join(', ')}.`],
  ];
  const typesSec = `<section class="band band--tight story-types" data-guilloche="200,162,74" aria-labelledby="types-h">
  ${clip({ spot: false, guill: true })}
  <div class="wrap">
    ${head({ kicker: 'Field guide · 03', id: 'types-h', title: 'Plant types, as the library uses them.', lead: 'Type describes where a plant comes from and how it grows. It is a botanical label, not a promise about how a strain feels.' })}
    <ol class="story-types__grid" role="list">${types.map(([t, d], i) => `<li class="story-types__it glass" data-reveal style="--i:${i}"><span class="num gold">${pad(i + 1, 2)}</span><h3 class="d-m">${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
  </div>
</section>`;

  const gloss = [
    ['Cultivar', 'A cultivated variety of a plant. In cannabis, the formal word for a strain.'],
    ['Phenotype', 'How a plant actually turns out: its shape, nose and resin, shaped by its genetics and the room it grows in. Seeds from the same cross can grow into different phenotypes.'],
    ['Pheno hunt', 'Growing out many plants from the same cross and comparing them side by side to find the best phenotype, the keeper.'],
    ['Mother plant', 'A plant kept in vegetative growth so cuttings can be taken from it. Every cutting carries the mother’s genetics.'],
    ['Cure', 'The slow rest after drying, where a flower settles into its nose.'],
    ['Trichome', 'The tiny resin glands that make a flower look frosted. They hold most of its terpenes.'],
    ['Terpene', 'Aromatic compounds made by many plants, cannabis included. They are behind a strain’s smell: the gas, the fruit, the pine. Terps, for short.'],
    ['Hand-finish', `How AltSol finishes flower. ${craft[2].body}`],
    ['Lineage', 'A strain’s family tree, written as its parents’ cross.'],
    ['Drop', 'AltSol’s weekly release. We drop new strains every week, at licensed partner shops in D.C. and West Virginia.'],
  ];
  const glossSec = `<section class="band band--tight story-gloss" aria-labelledby="gloss-h">
  <div class="wrap">
    ${head({ kicker: 'Field guide · 04', id: 'gloss-h', title: 'Glossary.', lead: 'The words a grow runs on.' })}
    <dl class="story-gloss__list">${gloss.map(([t, d], i) => `<div class="story-gloss__it" id="term-${t.toLowerCase().replace(/[^a-z]+/g, '-')}" data-reveal style="--i:${i % 4}"><dt class="d-s">${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>
  </div>
</section>`;

  const hero = pageHero({
    kicker: 'Learn',
    title: 'Read it like a grower.',
    lead: 'How to read a specimen sheet, the four noses, the plant types in the library and the words behind them. General knowledge, plainly put.',
    img: 'trichome-macro',
    extra: `<ul class="story-jump" role="list" data-reveal style="--i:3">
      <li><a href="#specimen-sheet">Specimen sheet</a></li><li><a href="#noses-h">The four noses</a></li><li><a href="#types-h">Plant types</a></li><li><a href="#gloss-h">Glossary</a></li>
    </ul>`,
  });

  const close = closer({
    kicker: 'Put it to use',
    title: 'Read a real one.',
    lead: 'The library holds the current rotation, every strain with its own specimen sheet.',
    actions: `<a class="btn btn--foil" href="${url('/genetics')}" data-magnetic>Browse the Library</a><a class="btn btn--ghost" href="${url('/shop/')}">Shop AltSol</a>`,
  });

  return [{
    path: '/learn/',
    title: 'Learn | Read a Specimen Sheet, the Four Noses, Glossary | AltSol',
    description: 'How to read an AltSol specimen sheet, the four noses (Gas, Fruit, Dessert, Earth & Pine), the plant types in the library and a short glossary.',
    section: 'genetics',
    crumbs: [['Genetics', '/genetics'], ['Learn', '/learn/']],
    ogImage: 'img/gen/trichome-macro-1600.webp',
    scripts: ['story.js'],
    main: `${hero}
${sheet}
${seam()}
${nosesSec}
${typesSec}
${glossSec}
${close}`,
  }];
}
