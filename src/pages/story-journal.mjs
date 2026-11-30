// story-journal.mjs: /journal/ + six posts at /journal/<slug>/ (new pages). Editorial in AltSol's two registers:
// blunt and few-worded for the brand, warm and sensory for strains. Every claim traces to site.mjs (facts, mission,
// timeline, craft, values, press), strains.json (captured descriptions, lineage), drop.json (windows, sizes, shops)
// or ledger.json (archive lede, photographed count). No dates are shown: posts carry a reading time instead.
import { esc, url, asset, icon, genImg } from '../lib/html.mjs';
import { pageHero, wtbButton, bySlug, strainDims, NOSE_LABEL } from '../lib/parts.mjs';
import { brand, facts, timeline, craft, values, press, ledger, strains, drop, markets } from '../content/site.mjs';
import { clip, head, closer, dropWindow, readMins, plain, sky } from './story-kit.mjs';

const a = (href, text) => `<a href="${url(href)}">${esc(text)}</a>`;
const ext = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
const T = Object.fromEntries(timeline.map((t) => [t.mark, t]));
const dcRotation = strains.filter((s) => s.rotation.dc).length;
const shopsFor = (mk, slug) => new Set(drop[mk].products.filter((p) => p.strainSlug === slug).flatMap((p) => p.storeIds)).size;
const sizesFor = (mk, slug) => [...new Set(drop[mk].products.filter((p) => p.strainSlug === slug && p.size).map((p) => p.size))];
const list = (arr) => (arr.length < 2 ? arr.join('') : `${arr.slice(0, -1).join(', ')} and ${arr[arr.length - 1]}`);

function posts() {
  const mint = bySlug.get('mint-tao');
  const motor = bySlug.get('motorbreath-d4b2a');
  const dcW = dropWindow('dc'), wvW = dropWindow('wv');
  const coverage = press.filter((p) => p.kind !== 'Award');

  return [
    {
      slug: 'flavor-over-yield', cat: 'Craft', title: 'Flavor over yield, explained',
      dek: `${brand.lines.better} What that means, from the flowering rooms to the jar.`,
      hero: { gen: 'stage-flower' },
      body: `<p>Every grow makes the same trade: more weight, or more flavor. We picked a side.</p>
<h2>The trade</h2>
<p>Yield is the number a harvest gets weighed by. Flavor is what is waiting when the jar opens. The plants that put out the most terps do not always put out the most weight. Sometimes the buds come back smaller.</p>
<p>Our call: ${esc(craft[0].body.charAt(0).toLowerCase() + craft[0].body.slice(1))}</p>
<h2>Where it shows up</h2>
<p>In the flowering rooms, it decides which buds we pick. It runs through the genetics program too, where we explore hundreds of potential strains to uncover hidden gems, while still producing proven commercial champions.</p>
<p>At the end of the line, every bud is hand-finished and presented in its natural form, honoring the individuality of each plant. No machine cuts.</p>
<h2>What it means for you</h2>
<p>Smell it first. That is the whole argument.</p>
<p class="story-post__pull">${esc(brand.lines.better)}</p>`,
      links: [['The craft, stage by stage', '/the-craft/'], ['Browse the library', '/genetics']],
    },
    {
      slug: 'five-stages-one-standard', cat: 'Craft', title: 'Five stages, one standard',
      dek: 'Mother room to hand-finish, one stage at a time.',
      hero: { gen: 'stage-mother' },
      body: `<p>We still grow out of a nondescript brick warehouse at the end of an industrial road in Takoma. From the street, there is not much to see. The work is inside, and it runs in five stages.</p>
<h2>01. The mother room</h2>
<p>Where the genetics are kept. A mother plant stays in veg so cuttings can be taken from it. That is how a keeper stays in the garden, and it is where craft at every step begins: with genetic preservation.</p>
<h2>02. The flowering rooms</h2>
<p>Rooms, plural. Around ${facts.running} strains are running at any time. This is where the terps show, and where flavor over yield gets decided: we pick the buds with the most terps, even when they come back smaller.</p>
<h2>03. The drying room</h2>
<p>In any grow, this is where a harvest gives up its moisture before it cures. Nothing about it is glamorous. All of it matters.</p>
<h2>04. The cure</h2>
<p>The slow rest after the dry, where a flower settles into its nose. The science of cultivation can be found in textbooks. Our advantage is passion and perseverance.</p>
<h2>05. The hand-finish</h2>
<p>${esc(craft[2].body)}</p>
<h2>One standard</h2>
<p>${esc(T.WV.body)}</p>`,
      links: [['Take the walk-through', '/about#walk'], ['The craft', '/the-craft/']],
    },
    {
      slug: 'specimen-notes-mint-tao', cat: 'Specimen notes', title: 'Specimen notes: Mint Tao',
      dek: `Cool mint, cookie dough and a fuel-kissed finish. In the D.C. drop for ${dcW.text}.`,
      hero: { strain: mint },
      strain: mint,
      body: `<p class="story-post__sensory">${esc(mint.lead)}</p>
<h2>The cross</h2>
<p>${esc(mint.lineage)}. On the nose it sits in the ${esc((mint.noseFamilies || []).map((n) => NOSE_LABEL[n]).join(' and '))} family: cool mint and cream up front, earthy cocoa underneath, and a line of sharp gas that carries through to the finish.</p>
<h2>In the D.C. drop</h2>
<p>Mint Tao is in the D.C. drop for ${esc(dcW.text)}, in ${esc(list(sizesFor('dc', mint.slug)))}, at ${shopsFor('dc', mint.slug)} partner shops.</p>
<p>${esc(brand.locatorAvail.body)}</p>`,
      links: [['Open the specimen sheet', '/genetic/' + mint.slug], ['See this week’s drop', '/drop/'], ['D.C. shops', '/locator/dc/']],
    },
    {
      slug: 'specimen-notes-motorbreath', cat: 'Specimen notes', title: 'Specimen notes: Motorbreath',
      dek: `Raw fuel, earthy pine and sharp kush funk. In the West Virginia drop for ${wvW.text}.`,
      hero: { strain: motor },
      strain: motor,
      body: `<p class="story-post__sensory">${esc(motor.lead)}</p>
<h2>The cross</h2>
<p>${esc(motor.lineage)}: Chemdog on one side, SFV OG Kush on the other. On the nose it is all ${esc((motor.noseFamilies || []).map((n) => NOSE_LABEL[n]).join(' and '))}: raw fuel and kush funk up top, earthy pine underneath, and no candy anywhere near it.</p>
<h2>In West Virginia</h2>
<p>Motorbreath is in the West Virginia drop for ${esc(wvW.text)}, in ${esc(list(sizesFor('wv', motor.slug)))}, at ${shopsFor('wv', motor.slug)} partner shops. In West Virginia, AltSol is for ${esc(markets.wv.note.replace(/\.$/, ''))}.</p>
<p>${esc(brand.locatorAvail.body)}</p>`,
      links: [['Open the specimen sheet', '/genetic/' + motor.slug], ['West Virginia shops', '/locator/wv/'], ['Join the West Virginia list', '/signupwv']],
    },
    {
      slug: '360-genetics-deep', cat: 'Genetics', title: '360 genetics deep',
      dek: 'Every strain we’ve ever run. Retired, rotated out, or resting.',
      hero: { gen: 'pheno-rows' },
      body: `<p>${esc(ledger.lede)}</p>
<h2>What is in it</h2>
<p>The Archive is the record. ${esc(ledger.count.replace(/ photographed$/, ''))} of its strains are photographed. The rest are listed by name, from the numbers through Z.</p>
<p>It is what a genetics house looks like on paper. ${esc(craft[1].body.split(/(?<=\.)\s+/)[0])}</p>
<h2>Why keep it</h2>
<p>Because some of them come back. And because the record is part of the deal: ${esc(values[2].body.charAt(0).toLowerCase() + values[2].body.slice(1))}</p>
<h2>Where it stands now</h2>
<p>Around ${facts.running} strains are running at any time. The current D.C. rotation holds ${dcRotation}, every one of them with its own specimen sheet in the library.</p>`,
      links: [['Dig the Archive', '/archive'], ['Browse the library', '/genetics'], ['The hunt', '/the-hunt/']],
    },
    {
      slug: 'medical-only-to-now', cat: 'History', title: 'Medical-only to now',
      dek: 'From D.C.’s medical-only years to two markets and a weekly drop.',
      hero: { gen: 'brick-night', w: 1600, h: 686 },
      body: `<p>${esc(T['2015'].body)}</p>
<h2>The medical years</h2>
<p>${esc(facts.medicalOnly.replace(/^They got in/, 'We got in'))} Ours was licensed cultivation.</p>
<h2>West Virginia</h2>
<p>${esc(T.WV.body)}</p>
<h2>Now</h2>
<p>Two markets, D.C. and West Virginia. A drop every week, sold through licensed partner shops. An archive ${facts.hunted} genetics deep, and around ${facts.running} strains running at any time.</p>
<p>The market keeps changing, and the press has covered it:</p>
<ul>${coverage.map((p) => `<li>${ext(p.url, p.title)} <span class="story-post__src">${esc(p.outlet)}, ${p.year}</span></li>`).join('')}</ul>
<p>We still grow out of a nondescript brick warehouse in Takoma. Still a tight-knit team of friends. Still obsessed with the plant.</p>`,
      links: [['Our story', '/about'], ['Press', '/press/']],
    },
  ];
}

const heroMedia = (p, { small = false } = {}) => {
  if (p.hero.gen) return genImg(p.hero.gen, { alt: '', sizes: small ? '(min-width: 900px) 33vw, 100vw' : '100vw', w: p.hero.w || 1600, h: p.hero.h || 893, small: 960 });
  const s = p.hero.strain; const [w, h] = strainDims(s, small);
  return `<img class="story-cut" src="${asset(`img/strains/${s.slug}${small ? '-s' : ''}.webp`)}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async" data-rim>`;
};

function card(p, i, { feature = false } = {}) {
  return `<article class="story-jcard${feature ? ' story-jcard--feat' : ''}${p.hero.strain ? ' story-jcard--cut' : ''}" data-reveal style="--i:${i % 3}">
  <a class="story-jcard__link" href="${url(`/journal/${p.slug}/`)}" aria-label="${esc(p.title)}"></a>
  <div class="story-jcard__media" aria-hidden="true">${p.hero.strain ? '<span class="story-jcard__glow"></span>' : ''}${heroMedia(p, { small: !feature })}</div>
  <div class="story-jcard__body">
    <p class="label story-meta"><span class="gold">${esc(p.cat)}</span><span>${p.mins} min read</span></p>
    <h3 class="${feature ? 'd-m' : 'd-s'} story-jcard__h">${esc(p.title)}</h3>
    <p class="story-jcard__dek">${esc(p.dek)}</p>
    <span class="link-arrow story-jcard__go">Read ${icon('arrow')}</span>
  </div>
</article>`;
}

export default function build() {
  const all = posts().map((p) => ({ ...p, mins: readMins(p.body) }));

  const index = {
    path: '/journal/',
    title: 'Journal | Notes from the Grow | AltSol',
    description: 'Notes from the grow: flavor over yield, the five stages, specimen notes on the current drops, the archive and the road from D.C.’s medical-only years.',
    section: 'story',
    crumbs: [['Journal', '/journal/']],
    ogImage: 'img/gen/stage-flower-1600.webp',
    main: `${pageHero({ kicker: 'Journal', title: 'Notes from the grow.', lead: 'The craft, the genetics and the drop, in our words. Short reads.' })}
<section class="band band--tight story-journal" aria-label="Posts">
  <div class="wrap">
    <div class="story-journal__grid">${all.map((p, i) => card(p, i, { feature: i === 0 })).join('')}</div>
  </div>
</section>
${closer({ kicker: 'Field guide', title: 'Learn the language.', lead: 'How to read a specimen sheet, the four noses and the words a grow runs on.', actions: `<a class="btn btn--foil" href="${url('/learn/')}" data-magnetic>Open the Guide</a><a class="btn btn--ghost" href="${url('/genetics')}">Browse the Library</a>` })}`,
  };

  const pages = all.map((p, k) => {
    const others = [all[(k + 1) % all.length], all[(k + 2) % all.length]];
    const s = p.strain;
    const heroHtml = p.hero.gen
      ? pageHero({ kicker: p.cat, title: esc(p.title), lead: esc(p.dek), img: p.hero.gen, h1Class: 'd-l', extra: `<p class="label story-post__time">${p.mins} min read</p>` })
      : pageHero({ kicker: p.cat, title: esc(p.title), lead: esc(p.dek), h1Class: 'd-l', cls: 'story-phero--cut',
        extra: `<p class="label story-post__time">${p.mins} min read</p><div class="story-phero__cut" aria-hidden="true"><span class="story-phero__glow"></span>${heroMedia(p)}</div>` });
    const aside = s ? `<aside class="story-post__aside glass" aria-label="${esc(s.name)} at a glance">
        <p class="label gold">At a glance</p>
        <dl class="spec">
          <dt>Lineage</dt><dd>${esc(s.lineage || 'Not listed')}</dd>
          <dt>Type</dt><dd>${esc(s.type || 'Not listed')}</dd>
          <dt>Nose</dt><dd>${esc((s.noseFamilies || []).map((n) => NOSE_LABEL[n]).join(' · '))}</dd>
        </dl>
        ${wtbButton(s)}
      </aside>` : '';
    const main = `${heroHtml}
<div class="story-progress" data-story-progress aria-hidden="true"><span></span></div>
<article class="band band--tight story-post" aria-label="${esc(p.title)}">
  <div class="wrap story-post__grid${aside ? '' : ' story-post__grid--solo'}">
    <div class="prose story-post__body" id="post-body" data-story-article>
${p.body}
      <p class="story-post__links">${p.links.map(([t, h]) => `<a class="link-arrow" href="${url(h)}">${esc(t)} ${icon('arrow')}</a>`).join('')}</p>
    </div>
    ${aside}
  </div>
</article>
<section class="band band--tight story-more" aria-labelledby="more-h">
  ${clip()}
  <div class="wrap">
    ${head({ kicker: 'Keep reading', id: 'more-h', title: 'From the journal.', link: ['All posts', '/journal/'] })}
    <div class="story-more__grid">${others.map((o, i) => card(o, i)).join('')}</div>
  </div>
  ${sky()}
</section>`;
    const heroImg = p.hero.gen ? `img/gen/${p.hero.gen}-1600.webp` : `img/strains/${s.slug}.webp`;
    return {
      path: `/journal/${p.slug}/`,
      title: `${p.title} | AltSol Journal`,
      description: plain(p.dek),
      section: 'story',
      crumbs: [['Journal', '/journal/'], [p.title, `/journal/${p.slug}/`]],
      ogImage: heroImg,
      scripts: ['story.js'],
      jsonld: [{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: plain(p.dek), image: 'https://www.altsol.co/assets/' + heroImg, author: { '@type': 'Organization', name: 'AltSol' }, publisher: { '@type': 'Organization', name: 'AltSol' }, mainEntityOfPage: `https://www.altsol.co/journal/${p.slug}/`, timeRequired: `PT${p.mins}M` }],
      main,
    };
  });

  return [index, ...pages];
}
