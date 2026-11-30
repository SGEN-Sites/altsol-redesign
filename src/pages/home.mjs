// home.mjs: the home page (MAIN). Story arc from the brand book: built by friends → doesn't do fluff → flavor over
// yield → 360 strains → this week's drop → find it near you. Every claim is captured or from site.mjs facts.
import { esc, url, asset, icon, genImg, plural } from '../lib/html.mjs';
import { strainCard, wtbButton, pillarStrip, noseTile, formatTile, seam, stat, ticker, rotation, bySlug, dropSizes, FORMAT_LABEL, sectionHead, skyline, rosette } from '../lib/parts.mjs';
import { byMarket } from '../lib/layout.mjs';
import { brand, values, craft, timeline, press, drop, shops, noses, formats, markets, facts } from '../content/site.mjs';
import fs from 'node:fs';
const JBOX = fs.readFileSync(new URL('../content/jar-boxes.json', import.meta.url), 'utf8');

const slugName = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function hero() {
  const buds = [ // the live hero's four buds, same strains, each a link to its sheet
    ['jack-herer-7ac22', 'b1', .55], ['zacks-cake', 'b2', .35], ['black-blue-eced6', 'b3', .7], ['gelatti-mints-e33df', 'b4', .45],
  ].map(([slug, c, z]) => { const s = bySlug.get(slug); return s ? `<a class="hh__bud ${c}" href="${url('/genetic/' + slug)}" data-bud="${z}" aria-label="${esc(s.name)}">
      <img src="${asset('img/strains/' + slug + '-s.webp')}" alt="" width="270" height="512" data-rim data-glint>
      <svg class="hh__tag" viewBox="0 0 200 60" aria-hidden="true"><defs><path id="arc-${c}" d="M14 46 Q100 6 186 46"/></defs><text><textPath href="#arc-${c}" startOffset="50%" text-anchor="middle">${esc(s.name.toUpperCase())}</textPath></text></svg>
    </a>` : ''; }).join('');
  const words = brand.heroWords.map((w, i) => ({ w, gold: i === brand.heroWords.length - 1 }));
  return `<section class="hh" data-spot data-guilloche="200,162,74">
  <div class="band__clip">
    <div class="spot-light"></div>
    <canvas class="guilloche"></canvas>
    <canvas class="motes" data-motes="back"></canvas>
    <div class="fog fog--a"></div>
    <div class="hh__sky">${skyline({ cls: 'skyline' })}</div>
    <div class="fog fog--b"></div>
    <canvas class="motes motes--front" data-motes="front"></canvas>
  </div>
  <div class="hh__in wrap">
    <div class="hh__copy">
      <p class="seals hh__seals" data-reveal>${brand.seals.map((s) => `<span class="foil-text">${esc(s)}</span>`).join('<i>·</i>')}</p>
      <h1 class="hh__h1" data-reveal style="--i:1"><span class="hh__k">AltSol:</span> <span class="hh__big">D.C.’s Genetic Authority.</span> <span class="hh__sub">Cultivator-first craft cannabis since 2015.</span></h1>
      <p class="hh__state" data-reveal style="--i:2"><span class="hh__we">${esc(brand.heroLead)}</span> <span class="roller" data-roller="${esc(JSON.stringify(words))}"><span class="roller__word">${esc(words[0].w)}</span></span></p>
      <div class="actions hh__acts" data-reveal style="--i:3">
        <a class="btn btn--foil" href="${url('/drop/')}" data-magnetic>Track Latest Drop</a>
        <a class="btn btn--ghost" href="${url('/locator')}">Find a Shop</a>
      </div>
      <div class="hh__tick" data-reveal style="--i:4">${ticker()}</div>
    </div>
    <div class="hh__stage" aria-hidden="false">
      <div class="hh__halo" aria-hidden="true"><canvas class="hh__rosette" data-rosette data-dur="3400"></canvas></div>
      <div class="hh__pool" aria-hidden="true"></div>
      <div class="jar" data-jar data-frames="${asset('img/jar/f###.webp')}" data-first="3" data-last="72" data-crop="600,90,720,960" data-box='${JBOX}'>
        <span class="jar__reflect" aria-hidden="true"></span>
        <canvas class="jar__cv" width="720" height="960" aria-hidden="true"></canvas>
        <img class="jar__still" src="${asset('img/jar/jar-hero.webp')}" alt="The AltSol jar, black with the gold guilloche label" width="720" height="960" fetchpriority="high">
      </div>
      ${buds}
    </div>
  </div>
  <a class="hh__cue label" href="#drop">Scroll ${icon('chev')}</a>
</section>`;
}

function dropCard(fam, mk) {
  const slug = drop[mk].products.find((p) => p.name === fam.name)?.strainSlug;
  const s = slug && bySlug.get(slug);
  const sizes = s ? (dropSizes(s.slug)[mk] || []) : [];
  const ids = drop[mk].products.filter((p) => p.name === fam.name).map((p) => p.id);
  return `<article class="dcard" data-cf-item data-tilt="5">
  <div class="dcard__stage"><span class="dcard__glow"></span><img src="${asset('img/drop/' + slugName(fam.name) + '.webp')}" alt="${esc(fam.name)}, ${esc(FORMAT_LABEL[s?.format] || 'Flower')}" loading="lazy" data-rim data-glint><span class="dcard__glare"></span></div>
  <div class="dcard__body">
    <p class="label dcard__meta"><span class="gold">In this week’s drop</span><span>${esc(markets[mk].ui)} · ${esc(drop[mk].range)}</span></p>
    <h3 class="dcard__name">${esc(fam.name)}</h3>
    ${s && s.lineage ? `<p class="dcard__lin mono">${esc(s.lineage)}</p>` : ''}
    ${sizes.length ? `<p class="dcard__sizes mono">${sizes.map((z) => `<span>${esc(z)}</span>`).join('')}</p>` : ''}
    <div class="dcard__acts">${s ? wtbButton(s, { ids: { [mk]: ids }, cls: 'btn btn--quiet btn--sm' }) : ''}${s ? `<a class="link-arrow" href="${url('/genetic/' + s.slug)}">Specimen sheet ${icon('arrow')}</a>` : ''}</div>
  </div>
</article>`;
}

function dropSection() {
  const shopsWith = (mk) => shops[mk].filter((s) => s.carriesDrop).length;
  return `<section class="hd band" id="drop" data-spot>
  <div class="band__clip">
    <div class="hd__film"><video id="hd-film" class="hd__video" autoplay muted loop playsinline preload="none" poster="${asset('media/loop-flower.webp')}" data-src="${asset('media/loop-flower.mp4')}" aria-hidden="true"></video></div>
    <div class="hd__scrim"></div><div class="spot-light"></div>
  </div>
  <div class="wrap hd__grid">
    <div class="hd__copy">
      ${byMarket((mk) => `<span class="kicker">This Week’s Drop · ${esc(markets[mk].ui)} · ${esc(drop[mk].range)}</span>`)}
      <h2 class="d-xl" data-reveal>The drop.</h2>
      <p class="lead" data-reveal style="--i:1">We drop new strains every week. Like release day at your favorite brewery: a new jar on the shelf, a short window, and the shops that carry it listed right here.</p>
      <div data-reveal style="--i:2">${ticker('hd__ticker')}</div>
      ${byMarket((mk) => `<p class="hd__landed mono"><b class="num">${shopsWith(mk)}</b> ${esc(markets[mk].label)} shops carry this week’s drop</p>`)}
      <div class="actions" data-reveal style="--i:3">
        <a class="btn btn--foil" href="${url('/drop/')}" data-magnetic>Track Latest Drop</a>
        <a class="btn btn--ghost" href="${url('/signup')}">Drop emails</a>
      </div>
      <div class="avail hd__avail" data-reveal style="--i:4"><b>${esc(brand.availability.flag)}</b><span>${esc(brand.availability.body)}</span></div>
    </div>
    ${byMarket((mk) => `<div class="cflow" data-coverflow tabindex="0" aria-roledescription="carousel" aria-label="This week’s drop, ${esc(markets[mk].name)}">
      <div class="cflow__stage">${drop[mk].families.map((f) => dropCard(f, mk)).join('')}</div>
      <div class="cflow__nav"><button type="button" class="cflow__btn" data-cf-prev aria-label="Previous">${icon('arrow-l')}</button><span class="label num" data-cf-count>01 / 0${drop[mk].families.length}</span><button type="button" class="cflow__btn" data-cf-next aria-label="Next">${icon('arrow-r')}</button></div>
    </div>`)}
  </div>
  <button type="button" class="vidctl hd__vidctl" data-vidctl aria-controls="hd-film" aria-label="Pause video">${icon('pause')}</button>
</section>`;
}

function shopSection() {
  return `<section class="band hs" id="shop">
  <div class="wrap">
    ${sectionHead({ kicker: 'Shop AltSol', title: 'Pick a format. Or follow your nose.', lead: 'AltSol doesn’t sell direct. Every product here shows the licensed partner shops near you that carry it, with a link to their menu.', link: ['All products', '/shop/'] })}
    <div class="ftiles">${formats.map((f, i) => formatTile(f, i)).join('')}</div>
    <div class="hs__nose" id="nose">
      <div class="hs__nosehead"><span class="kicker">Shop by nose</span><p class="muted">Four lit cases. Each one opens a shelf of strains that share the nose.</p></div>
      <div class="noses">${noses.map((n, i) => noseTile(n, i)).join('')}</div>
    </div>
  </div>
</section>`;
}

function storySection() {
  return `<section class="band hstory" data-spot>
  <div class="band__clip"><div class="hstory__img" data-depth="0.08">${genImg('brick-night', { alt: '', w: 1600, h: 686, small: 960 })}</div><div class="hstory__scrim"></div><div class="spot-light"></div></div>
  <img class="float-cut hstory__bud" src="${asset('img/buds/bud-2.webp')}" alt="" width="410" height="614" loading="lazy" data-depth="-0.06" data-rim>
  <div class="wrap hstory__grid">
    <div>
      <span class="kicker" data-reveal>Our story</span>
      <h2 class="d-xl" data-reveal style="--i:1">${esc(brand.lines.friends)}</h2>
      <p class="hstory__fluff d-s" data-reveal style="--i:2">${esc(brand.lines.fluff)}</p>
      <p class="lead" data-reveal style="--i:3">${esc(facts.friends)} ${esc(facts.medicalOnly.replace(/^They/, 'They'))} ${esc(facts.warehouse)}</p>
      <div class="actions" data-reveal style="--i:4"><a class="btn btn--ghost" href="${url('/about')}">Walk the grow</a></div>
    </div>
    <ol class="tline" role="list">
      ${timeline.map((t, i) => `<li class="tline__row" data-reveal style="--i:${i}"><b class="tline__mark foil-text">${esc(t.mark)}</b><span class="label gold">${esc(t.tag)}</span><p>${esc(t.body)}</p></li>`).join('')}
    </ol>
  </div>
</section>`;
}

function geneticsSection() {
  const pick = ['zacks-cake', 'jack-herer-7ac22', 'gelatti-mints-e33df', 'black-blue-eced6', 'permanent-marker-8e225', 'vice-city', 'petro-chem-faecc', 'fuel-biscuits-a4285'].map((s) => bySlug.get(s)).filter(Boolean);
  return `<section class="band hg" data-guilloche="200,162,74">
  <div class="band__clip"><canvas class="guilloche"></canvas><div class="hg__vault">${genImg('vault', { alt: '', w: 1600, h: 686, small: 960 })}</div><div class="hg__scrim"></div></div>
  <div class="wrap">
    <div class="hg__head">
      <div>
        <span class="kicker" data-reveal>DC’s Genetic Authority</span>
        <h2 class="d-xl" data-reveal style="--i:1">360 strains and counting.</h2>
        <p class="lead" data-reveal style="--i:2">A genetics house: around ${facts.running} strains running at any time, hunted for the keepers, and an archive of every strain run since 2015.</p>
      </div>
      <div class="stats hg__stats">
        ${stat(360, 'In the archive', { suffix: '+', i: 0 })}
        ${stat(rotation.filter((s) => s.rotation.dc).length, 'In the D.C. rotation', { i: 1 })}
        ${stat(facts.running, 'Running at any time', { suffix: '', i: 2 })}
        ${stat(2015, 'Since', { i: 3 })}
      </div>
    </div>
    <div class="walls hg__wall">${pick.map((s, i) => strainCard(s, { i })).join('')}</div>
    <div class="actions">
      <a class="btn btn--ghost" href="${url('/genetics')}">Explore Genetics</a>
      <a class="btn btn--quiet" href="${url('/archive')}">The Archive</a>
      <a class="btn btn--quiet" href="${url('/the-hunt/')}">The Hunt</a>
    </div>
  </div>
</section>`;
}

function craftSection() {
  return `<section class="band hc" data-spot>
  <div class="band__clip"><div class="spot-light"></div></div>
  <div class="wrap hc__grid">
    <div class="hc__film frame" data-reveal>
      <video id="hc-film" autoplay muted loop playsinline preload="none" poster="${asset('media/loop-trichome.webp')}" data-src="${asset('media/loop-trichome.mp4')}" aria-hidden="true"></video>
      <button type="button" class="vidctl" data-vidctl aria-controls="hc-film" aria-label="Pause video">${icon('pause')}</button>
      <p class="hc__cap label">Trichomes under the key light</p>
    </div>
    <div class="hc__copy">
      <span class="kicker" data-reveal>The craft</span>
      <h2 class="d-xl" data-reveal style="--i:1">${esc(brand.lines.flavor)}</h2>
      <p class="hc__better d-s foil-text" data-reveal style="--i:2">${esc(brand.lines.better)}</p>
      <ol class="hc__list" role="list">
        ${craft.map((c, i) => `<li class="hc__item" data-reveal style="--i:${i + 2}"><img src="${asset('img/buds/' + c.img + '.webp')}" alt="" width="200" height="300" loading="lazy" data-rim><div><span class="label gold num">${esc(c.n)}</span><h3 class="d-s">${esc(c.title)}</h3><p class="muted">${esc(c.body)}</p></div></li>`).join('')}
      </ol>
      <a class="link-arrow" href="${url('/the-craft/')}">The Craft ${icon('arrow')}</a>
    </div>
  </div>
</section>`;
}

function proofSection() {
  return `<section class="band band--tight hp">
  <div class="wrap hp__grid">
    <a class="hp__award" href="${press[0].url}" target="_blank" rel="noopener" data-reveal><img src="${asset('img/brand/nuggmd-2025.webp')}" alt="NuggMD 2025 Patients’ Choice Award Winner" width="604" height="331" loading="lazy"></a>
    <div class="hp__list">
      <span class="kicker" data-reveal>Proof</span>
      ${press.map((p, i) => `<a class="hp__item" href="${esc(p.url)}" target="_blank" rel="noopener" data-reveal style="--i:${i + 1}"><span class="label gold">${esc(p.outlet)} · ${esc(p.kind)} · ${p.year}</span><b>${esc(p.title)}</b>${icon('arrow-ne')}</a>`).join('')}
      <a class="link-arrow" href="${url('/press/')}">Press ${icon('arrow')}</a>
    </div>
  </div>
</section>`;
}

function findSection() {
  const card = (mk, ic) => `<a class="hf__card" href="${url('/locator/' + mk + '/')}" data-tilt="4" data-reveal>
    <span class="hf__ic">${icon(ic)}</span>
    <span class="label gold">${esc(markets[mk].name)}</span>
    <b class="hf__n num" data-count="${shops[mk].length}">${shops[mk].length}</b>
    <span class="hf__k">AltSol partner shops</span>
    <span class="muted">${shops[mk].filter((s) => s.carriesDrop).length} carry this week’s drop (${esc(drop[mk].range)})</span>
    <span class="link-arrow">See ${esc(markets[mk].label)} shops ${icon('arrow')}</span>
  </a>`;
  return `<section class="band hf" data-spot>
  <div class="band__clip"><div class="spot-light"></div><div class="hf__sky">${skyline({ cls: 'skyline' })}</div><canvas class="motes" data-motes="hero"></canvas></div>
  <div class="wrap">
    ${sectionHead({ kicker: 'Find it near you', title: 'D.C. or West Virginia.', lead: 'Same genetics program, same hand-finished standard in both markets. Pick yours and see which shops carry it this week.', center: true })}
    <div class="hf__grid">${card('dc', 'dome')}${card('wv', 'mountain')}</div>
    <div class="actions center"><a class="btn btn--foil" href="${url('/locator')}" data-magnetic>Find a Shop</a><a class="btn btn--ghost" href="${url('/wholesale')}">Carry AltSol</a></div>
  </div>
</section>`;
}

export default function build() {
  const main = `${hero()}
${pillarStrip(values, [brand.lines.flavor, brand.lines.better])}
${dropSection()}
${seam()}
${shopSection()}
${seam()}
${storySection()}
${geneticsSection()}
${seam()}
${craftSection()}
${proofSection()}
${findSection()}`;
  return [{
    path: '/', heroOver: true, bodyClass: 'is-home',
    title: 'AltSol | D.C.’s Genetic Authority · Craft Cannabis Since 2015',
    description: 'AltSol is D.C.’s craft cannabis cultivator: hand-finished, flavor-first genetics since 2015. Track the weekly drop and find AltSol at licensed shops in D.C. and West Virginia.',
    ogImage: 'img/gen/stage-flower-1600.webp',
    main,
  }];
}
