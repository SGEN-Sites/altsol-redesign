// shops-drop.mjs: /drop/, THE DROP. Release day at a craft brewery: the market's strains on a lit shelf you can flip
// through (coverflow: drag, arrows, keys), the countdown, where the drop landed, and how the drop works.
// Words: "This Week's Drop", "We drop new strains every week.", the availability lines and the windows are live.
import { esc, url, icon, plural, pad } from '../lib/html.mjs';
import { ticker, wtbButton, sectionHead, seam, shopRow, skyline } from '../lib/parts.mjs';
import { byMarket } from '../lib/layout.mjs';
import { drop, brand } from '../content/site.mjs';
import { MK, MARKETS, families, carriesNames, dropShops, strainLine, availNote } from './shops-kit.mjs';

function card(f, j, n, mk) {
  const st = f.strain;
  return `<article class="shp-fcard" data-shp-card aria-roledescription="slide" aria-label="${j + 1} of ${n}: ${esc(f.name)}" style="--o:${j}">
  <div class="shp-fcard__in" data-tilt>
    <div class="shp-fcard__case" aria-hidden="true">
      <span class="shp-fcard__glow"></span><span class="shp-fcard__spot"></span>
      <img src="${f.img}" alt="" width="${f.w}" height="${f.h}" decoding="async" draggable="false" data-rim>
      <span class="shp-fcard__sheen"></span>
    </div>
    <div class="shp-fcard__body">
      <p class="shp-fcard__meta label"><span class="gold">No. ${pad(j + 1, 2)}</span><span>${esc(MK[mk].ui)} drop</span><span>${esc(st?.type || 'Flower')}</span></p>
      <h3 class="d-m">${esc(f.name)}</h3>
      ${f.sizes.length ? `<p class="shp-fcard__sizes num">${f.sizes.map(esc).join(' · ')}</p>` : ''}
      ${st?.lineage ? `<p class="shp-fcard__lin"><span class="label">Lineage</span>${esc(st.lineage)}</p>` : ''}
      ${st ? `<p class="shp-fcard__nose">${esc(strainLine(st))}</p>` : ''}
      <p class="label shp-fcard__at">At ${plural(f.carriers.length, 'partner store')}</p>
      <div class="shp-fcard__acts">
        ${st ? wtbButton(st) : ''}
        <a class="link-arrow" href="${url('/genetic/' + f.slug)}">Specimen sheet ${icon('arrow')}</a>
      </div>
    </div>
  </div>
</article>`;
}

function flow(mk) {
  const fams = families(mk); const n = fams.length;
  return `<div class="shp-flow" data-shp-flow tabindex="0" role="region" aria-roledescription="carousel" aria-label="This week’s drop in ${esc(MK[mk].name)}">
  <div class="shp-flow__stage" data-shp-flow-stage>${fams.map((f, j) => card(f, j, n, mk)).join('')}</div>
  <div class="shp-flow__ctl">
    <button type="button" class="shp-ic" data-shp-prev aria-label="Previous strain">${icon('arrow-l')}</button>
    <span class="num shp-flow__pos" data-shp-pos aria-live="polite">01 / ${pad(n, 2)}</span>
    <button type="button" class="shp-ic" data-shp-next aria-label="Next strain">${icon('arrow-r')}</button>
    <span class="label shp-flow__hint">Drag, or use the arrow keys</span>
  </div>
</div>`;
}

export default function build() {
  const names = (mk) => families(mk).map((f) => f.name);
  const and = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '');
  const stamp = MARKETS.map((mk) => `<span class="shp-stamp" data-mk-only="${mk}"><b>${esc(drop[mk].label)}</b><span>${esc(drop[mk].range)}</span></span>`).join('');
  const lead = MARKETS.map((mk) => `<span data-mk-only="${mk}">${esc(and(names(mk)))}. At ${plural(dropShops(mk).length, 'partner store')} in ${esc(MK[mk].name)} this week.</span>`).join('');

  const hero = `<section class="phero phero--left shp-dhero" data-spot>
  <div class="band__clip"><div class="spot-light"></div><div class="phero__sky">${skyline({ cls: 'skyline' })}</div><canvas class="motes" data-motes="hero"></canvas></div>
  <div class="wrap phero__in shp-dhero__in">
    <div class="shp-dhero__copy">
      <p class="shp-dhero__stamp" data-reveal><span class="kicker">The Drop</span>${stamp}</p>
      <h1 class="d-xl" data-reveal style="--i:1">This Week's Drop</h1>
      <p class="lead" data-reveal style="--i:2">${lead}</p>
      <div class="actions" data-reveal style="--i:3"><a class="btn btn--foil" href="#where-it-landed" data-magnetic>Track Latest Drop</a><a class="btn btn--ghost" href="${url('/locator')}?view=drop">Find a Shop</a></div>
    </div>
    <div class="shp-dhero__side glass" data-reveal style="--i:3">
      ${ticker('shp-dhero__ticker')}
      <div class="mkt mkt--lg shp-mkt" role="group" aria-label="Market">
        <button type="button" class="mkt__btn" data-set-market="dc" aria-pressed="true">D.C.</button>
        <button type="button" class="mkt__btn" data-set-market="wv" aria-pressed="false">West Virginia</button>
        <span class="mkt__thumb" aria-hidden="true"></span>
      </div>
      <p class="shp-dhero__note">Switch market to see the other drop.</p>
    </div>
  </div>
</section>`;

  const stage = `<section class="band band--tight shp-shelf" data-spot aria-labelledby="shp-shelf-h">
  <div class="band__clip"><div class="spot-light"></div></div>
  <div class="wrap">
    <h2 class="sr-only" id="shp-shelf-h">This week’s strains</h2>
    ${byMarket(flow)}
  </div>
</section>`;

  const landed = `<section class="band band--tight shp-landed" id="where-it-landed" aria-labelledby="shp-landed-h">
  <div class="wrap">
    ${sectionHead({ kicker: 'Where it landed', title: `<span id="shp-landed-h">Partner stores with this week’s drop</span>`, link: ['Open the map', '/locator?view=drop'] })}
    ${availNote()}
    ${byMarket((mk) => `<p class="shp-landed__count label"><span class="gold">${plural(dropShops(mk).length, 'store')}</span> carry this week’s drop in ${esc(MK[mk].name)}</p>
      <ul role="list" class="shp-rows shp-rows--2">${dropShops(mk).map((s) => shopRow(s, { mk, carriesNames: carriesNames(mk, s) })).join('')}</ul>`)}
  </div>
</section>`;

  const facts = [
    ['Every week', 'We drop new strains every week.'],
    ['This window', `${drop.dc.label}: ${drop.dc.range}. West Virginia: ${drop.wv.range}.`],
    ['Where it lands', 'Each drop goes out to AltSol partner stores. The locator shows which stores received this week’s drop.'],
    ['Call ahead', `${brand.locatorAvail.flag} ${brand.locatorAvail.body}`],
  ];
  const how = `<section class="band band--tight shp-how" aria-labelledby="shp-how-h">
  <div class="wrap">
    ${sectionHead({ kicker: 'How the drop works', title: `<span id="shp-how-h">Four things to know.</span>` })}
    <ol role="list" class="shp-how__grid">${facts.map(([k, v], i) => `<li class="shp-how__i glass" data-reveal style="--i:${i}"><span class="num gold">${pad(i + 1, 2)}</span><b class="d-s">${esc(k)}</b><p>${esc(v)}</p></li>`).join('')}</ol>
  </div>
</section>`;

  const emails = `<section class="band band--tight shp-emails" aria-labelledby="shp-emails-h">
  <div class="wrap">
    ${sectionHead({ kicker: 'Drop emails', title: `<span id="shp-emails-h">Drop alerts, by market.</span>` })}
    <div class="shp-emails__grid">
      <a class="shp-emails__c glass" href="${url('/signup')}" data-reveal><span class="label gold">${icon('dome')} Washington, D.C.</span><b class="d-s">Never miss a drop.</b><span class="muted">We drop new strains every week. 21+ only.</span><span class="link-arrow">Join the drop list ${icon('arrow')}</span></a>
      <a class="shp-emails__c glass" href="${url('/signupwv')}" data-reveal style="--i:1"><span class="label gold">${icon('mountain')} West Virginia</span><b class="d-s">Never miss a WV drop.</b><span class="muted">Every AltSol drop in the Mountain State, straight to your inbox.</span><span class="link-arrow">Get the AltSol Pass ${icon('arrow')}</span></a>
    </div>
  </div>
</section>`;

  return [{
    path: '/drop/',
    title: "This Week's Drop | AltSol",
    description: `This week's AltSol drop. D.C. (${drop.dc.range}): ${and(names('dc'))}. West Virginia (${drop.wv.range}): ${and(names('wv'))}. See which partner stores have it.`,
    section: '/drop/',
    crumbs: [['The Drop', '/drop/']],
    main: hero + stage + seam() + landed + how + emails,
    scripts: ['shops.js'],
  }];
}
