// shops-merch.mjs: /merch/, a teaser for AltSol's own merch store (altsolmerch.com).
// Live words from the store: "Drop 001 / '26", "Merch Collection", "Quantity Limited", "Shipping Nationwide",
// "Now Available". The tee is drawn here; the logo on it is AltSol's own script logo file, unaltered.
import { esc, asset, icon } from '../lib/html.mjs';
import { skyline } from '../lib/parts.mjs';
import { brand } from '../content/site.mjs';

const TEE = 'M225 42Q300 108 375 42L468 70Q540 112 586 192L522 250L458 214L462 604Q300 622 138 604L142 214L78 250L14 192Q60 112 132 70Z';

function tee() {
  return `<div class="shp-tee" data-tilt>
  <span class="shp-tee__spot" aria-hidden="true"></span>
  <svg class="shp-tee__svg" viewBox="0 0 600 640" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="shp-tee-f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b1a18"/><stop offset=".45" stop-color="#0b0b0a"/><stop offset="1" stop-color="#030303"/></linearGradient>
      <radialGradient id="shp-tee-l" cx="42%" cy="30%" r="60%"><stop offset="0" stop-color="rgba(255,226,170,.16)"/><stop offset="1" stop-color="rgba(255,226,170,0)"/></radialGradient>
      <linearGradient id="shp-tee-fold" x1="0" x2="1"><stop offset="0" stop-color="rgba(255,255,255,0)"/><stop offset=".5" stop-color="rgba(255,255,255,.05)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></linearGradient>
      <clipPath id="shp-tee-c"><path d="${TEE}"/></clipPath>
    </defs>
    <path d="M300 4V26" class="shp-tee__hook"/><path d="M262 44Q300 18 338 44" class="shp-tee__hanger"/>
    <path d="${TEE}" fill="url(#shp-tee-f)"/>
    <g clip-path="url(#shp-tee-c)">
      <path d="M225 42Q300 66 375 42Q300 82 225 42Z" fill="#050505"/>
      <path d="${TEE}" fill="url(#shp-tee-l)"/>
      <path d="M180 260Q210 430 190 600L232 600Q238 430 214 262Z" fill="url(#shp-tee-fold)"/>
      <path d="M392 300Q370 450 400 600L428 600Q402 450 420 300Z" fill="url(#shp-tee-fold)"/>
      <path d="M142 214Q300 236 458 214" class="shp-tee__seam"/>
      <path d="M140 588Q300 606 460 588" class="shp-tee__seam"/>
    </g>
    <path d="M225 42Q300 108 375 42" class="shp-tee__collar"/>
    <path d="M232 46Q300 98 368 46" class="shp-tee__rib"/>
    <path d="${TEE}" class="shp-tee__edge"/>
  </svg>
  <img class="shp-tee__logo" src="${asset('img/brand/script-logo.svg')}" alt="AltSol script logo on a black tee" width="1719" height="653" loading="eager">
  <span class="shp-tee__tag label">Drop 001 / '26</span>
</div>`;
}

export default function build() {
  const words = ['Quantity Limited', 'Shipping Nationwide', 'Now Available'];
  const main = `<section class="phero phero--left shp-merch" data-spot>
  <div class="band__clip"><div class="spot-light"></div><div class="phero__sky">${skyline({ cls: 'skyline' })}</div><canvas class="motes" data-motes="hero"></canvas></div>
  <div class="wrap phero__in shp-merch__in">
    <div class="shp-merch__copy">
      <span class="kicker" data-reveal>Drop 001 / '26</span>
      <h1 class="d-xl" data-reveal style="--i:1">Merch Collection</h1>
      <ul role="list" class="shp-merch__words" data-reveal style="--i:2">${words.map((w, i) => `<li class="pill${i === 2 ? ' pill--live' : ''}">${esc(w)}</li>`).join('')}</ul>
      <p class="lead" data-reveal style="--i:3">AltSol’s own merch, sold on its own store at altsolmerch.com.</p>
      <div class="actions" data-reveal style="--i:4"><a class="btn btn--foil" href="${esc(brand.merch)}" target="_blank" rel="noopener" data-magnetic>Shop merch ${icon('arrow-ne')}</a></div>
    </div>
    <div class="shp-merch__stage" data-reveal style="--i:2">${tee()}</div>
  </div>
</section>
<section class="band band--tight shp-merch__strip" aria-label="Merch Collection">
  <div class="wrap shp-merch__row">
    ${["Drop 001 / '26", 'Merch Collection', ...words].map((w) => `<span class="label">${esc(w)}</span>`).join('<span class="shp-merch__dot" aria-hidden="true">✦</span>')}
  </div>
</section>`;
  return [{
    path: '/merch/',
    title: 'Merch Collection | AltSol',
    description: "AltSol merch. Drop 001 / '26: Merch Collection. Quantity limited, shipping nationwide, now available at altsolmerch.com.",
    section: 'story',
    crumbs: [['Merch', '/merch/']],
    main,
  }];
}
