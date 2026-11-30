// shops-locator.mjs: /locator, Find a Shop. Every partner shop from AltSol's live locator, server-rendered per market
// (works without JS), with the engraved Census map, search, "Near me", the two live toggles and list/grid view.
import { esc, url, asset, icon, plural } from '../lib/html.mjs';
import { skyline } from '../lib/parts.mjs';
import { byMarket } from '../lib/layout.mjs';
import { shops, drop, brand } from '../content/site.mjs';
import { MK, MARKETS, areas, families, carriesNames, dropShops, shopPath, telHref, dirHref, mapFigure, availNote, byName, QUAD } from './shops-kit.mjs';

const zip = (s) => (String(s.address).match(/\b\d{5}\b/g) || []).pop() || '';

function locRow(mk, s) {
  const has = carriesNames(mk, s);
  const menu = s.menuUrl || s.website;
  const area = mk === 'dc' ? `${s.quadrant || ''} ${QUAD[s.quadrant] || ''}` : s.city;
  const q = `${s.name} ${s.address} ${s.city} ${area} ${zip(s)}`.toLowerCase().replace(/\s+/g, ' ');
  return `<li class="shp-row" data-shop="${esc(s.slug)}" data-lat="${s.lat}" data-lng="${s.lng}" data-q="${esc(q)}"${s.carriesDrop ? ' data-drop' : ''}>
  <div class="shp-row__main">
    <p class="shp-row__top"><span class="label shp-row__area">${esc(mk === 'dc' ? (s.quadrant || '') + ' · D.C.' : s.city)}</span><span class="shp-row__dist num" data-shp-dist hidden></span></p>
    <a class="shp-row__name" href="${url(shopPath(mk, s))}">${esc(s.name)}</a>
    <span class="shp-row__addr">${esc(s.address)}</span>
    ${has.length ? `<span class="shp-row__has">${icon('leaf')}<span>${esc(has.join(' · '))}</span></span>` : `<span class="shp-row__has shp-row__has--quiet">${icon('store')}<span>Carries AltSol</span></span>`}
  </div>
  <div class="shp-row__acts">
    ${menu ? `<a class="btn btn--quiet btn--sm shp-row__menu" href="${esc(menu)}" target="_blank" rel="noopener">${s.menuUrl ? 'Menu' : 'Website'} ${icon('arrow-ne')}</a>` : ''}
    <a class="shp-ic" href="${esc(dirHref(s))}" target="_blank" rel="noopener" aria-label="Directions to ${esc(s.name)}" title="Directions">${icon('route')}</a>
    ${s.phone ? `<a class="shp-ic" href="${esc(telHref(s.phone))}" aria-label="Call ${esc(s.name)}" title="Call">${icon('phone')}</a>` : ''}
    <button type="button" class="shp-ic shp-ic--map" data-shp-show="${esc(s.slug)}" aria-label="Show ${esc(s.name)} on the map" title="Show on map">${icon('pin')}</button>
  </div>
</li>`;
}

function marketPanel(mk) {
  const list = [...shops[mk]].sort(byName);
  const fams = families(mk);
  return `<div class="shp-loc__mk" data-shp-mk="${mk}">
  <p class="shp-loc__week label"><span class="gold">This week’s drop · ${esc(drop[mk].range)}</span><span>${fams.map((f) => esc(f.name)).join(' · ')}</span></p>
  <ol class="shp-list" role="list" data-shp-list="${mk}" aria-label="AltSol partner stores in ${esc(MK[mk].name)}">${list.map((s) => locRow(mk, s)).join('')}</ol>
</div>`;
}

export default function build() {
  const n = { dc: shops.dc.length, wv: shops.wv.length };
  const d = { dc: dropShops('dc').length, wv: dropShops('wv').length };
  const towns = areas('wv').length;
  const lead = `<span data-mk-only="dc">${n.dc} AltSol partner stores across all four quadrants of the city. ${d.dc} have this week’s drop.</span><span data-mk-only="wv">In West Virginia: ${n.wv} AltSol partner stores in ${towns} towns. ${d.wv} have this week’s drop.</span>`;

  const hero = `<section class="phero phero--left shp-lochero" data-spot>
  <div class="band__clip"><div class="spot-light"></div><div class="phero__sky">${skyline({ cls: 'skyline' })}</div><canvas class="motes" data-motes="hero"></canvas></div>
  <div class="wrap phero__in shp-lochero__in">
    <div class="shp-lochero__copy">
      <span class="kicker" data-reveal>Find a Shop</span>
      <h1 class="d-l" data-reveal style="--i:1">Find AltSol Dispensaries Near You in Washington, D.C.</h1>
      <p class="lead" data-reveal style="--i:2">${lead}</p>
      <form class="shp-track" method="dialog" data-shp-preview="Preview: this form does not send." data-reveal style="--i:3" aria-label="Track Latest Drop">
        <label class="sr-only" for="shp-track-zip">ZIP code (optional)</label>
        <input class="input shp-track__zip" id="shp-track-zip" name="zip" inputmode="numeric" maxlength="5" pattern="[0-9]{5}" autocomplete="postal-code" placeholder="ZIP · OPTIONAL">
        <label class="sr-only" for="shp-track-email">Email</label>
        <input class="input shp-track__email" id="shp-track-email" name="email" type="email" autocomplete="email" placeholder="EMAIL" required>
        <button class="btn btn--foil shp-track__go" type="submit" data-magnetic>Track Latest Drop</button>
        <p class="shp-preview" data-shp-msg role="status" hidden></p>
      </form>
      <p class="shp-track__legal" data-reveal style="--i:4">By submitting your email, you agree to receive AltSol drop alert emails for your area. Unsubscribe anytime.</p>
    </div>
    <div class="shp-globe" data-shp-globe>
      <span class="shp-globe__light" aria-hidden="true"></span>
      <video class="shp-globe__vid" muted loop playsinline preload="none" poster="${asset('media/earth-still.webp')}" data-src="${asset('media/earth-loop.webm')}" aria-hidden="true" tabindex="-1" disablepictureinpicture></video>
      <button type="button" class="shp-globe__btn" data-shp-globe-btn aria-label="Pause the globe" hidden>${icon('pause', 'shp-i-pause')}${icon('play', 'shp-i-play')}<span>Pause</span></button>
    </div>
  </div>
</section>`;

  const app = `<section class="band band--tight shp-loc" id="shops" data-shp-loc data-view="all" data-layout="list" aria-label="AltSol partner stores">
  <div class="wrap">
    <div class="shp-loc__bar glass">
      <label class="shp-search">${icon('search')}<span class="sr-only">Search shops by name, town or ZIP</span><input class="input" type="search" placeholder="Search shops, towns or ZIP" autocomplete="off" enterkeyhint="search" data-shp-q></label>
      <button type="button" class="btn btn--quiet btn--sm shp-near" data-shp-near>${icon('target')}<span>Near me</span></button>
      <div class="shp-seg" role="group" aria-label="Which shops to show">
        <button type="button" class="shp-seg__btn" data-shp-view="drop" aria-pressed="false">Has the drop</button>
        <button type="button" class="shp-seg__btn" data-shp-view="all" aria-pressed="true">All AltSol stores</button>
      </div>
      <div class="shp-seg shp-seg--icons" role="group" aria-label="Layout">
        <button type="button" class="shp-seg__btn" data-shp-layout="list" aria-pressed="true">${icon('list')}<span>List</span></button>
        <button type="button" class="shp-seg__btn" data-shp-layout="grid" aria-pressed="false">${icon('grid')}<span>Grid view</span></button>
      </div>
      <div class="mkt mkt--lg shp-mkt" role="group" aria-label="Market">
        <button type="button" class="mkt__btn" data-set-market="dc" aria-pressed="true">D.C.</button>
        <button type="button" class="mkt__btn" data-set-market="wv" aria-pressed="false">West Virginia</button>
        <span class="mkt__thumb" aria-hidden="true"></span>
      </div>
    </div>
    ${availNote('shp-avail--bar')}
    <div class="shp-loc__grid">
      <div class="shp-loc__sum">
        <div aria-live="polite">
          <span class="label gold">AltSol partner stores</span>
          <h2 class="d-s shp-loc__count" data-shp-count><span data-mk-only="dc">${plural(n.dc, 'store')}</span><span data-mk-only="wv">${plural(n.wv, 'store')}</span></h2>
          <p class="shp-loc__msg" data-shp-status hidden></p>
        </div>
        <button type="button" class="btn btn--quiet btn--sm shp-loc__maptoggle" data-shp-maptoggle aria-expanded="false" hidden>${icon('pin')}<span>Show the map</span></button>
      </div>
      <div class="shp-loc__listcol">
        ${byMarket(marketPanel)}
        <div class="shp-empty" data-shp-empty hidden>
          <p class="d-s">No stores match “<span data-shp-term></span>”</p>
          <p class="muted">Check the spelling, or clear the search to see every AltSol store.</p>
          <button type="button" class="btn btn--quiet btn--sm" data-shp-clear>Clear search</button>
        </div>
      </div>
      <div class="shp-loc__mapcol" data-shp-mapcol>
        <div class="shp-loc__mapsticky">
          ${byMarket((mk) => mapFigure(mk, { interactive: true, label: `${plural(shops[mk].length, 'partner store')} · ${MK[mk].name} · Census boundaries` }))}
          <div class="shp-loc__mapacts">
            <span class="shp-legend label"><i class="shp-legend__d shp-legend__d--drop"></i>Has this week’s drop<i class="shp-legend__d"></i>Carries AltSol</span>
            <button type="button" class="btn btn--quiet btn--sm" data-shp-reset hidden>${icon('target')}<span>Show all</span></button>
          </div>
          <div class="shp-tip glass" data-shp-tip hidden></div>
        </div>
      </div>
    </div>
  </div>
</section>`;

  const browse = `<section class="band band--tight shp-browse" aria-labelledby="shp-browse-h">
  <div class="wrap">
    <div class="head"><div><span class="kicker" data-reveal>Browse by area</span><h2 class="d-m" id="shp-browse-h" data-reveal style="--i:1">Every partner store, by quadrant and town.</h2></div></div>
    <div class="shp-browse__grid">
      ${MARKETS.map((mk) => `<div class="shp-browse__col" data-reveal>
        <a class="shp-browse__mk" href="${url(MK[mk].path)}"><span class="label gold">${esc(MK[mk].ui)}</span><b class="d-s">${esc(MK[mk].name)}</b><span class="label">${plural(shops[mk].length, 'partner store')} ${icon('arrow')}</span></a>
        <ul role="list" class="shp-browse__list">
          ${areas(mk).map((a) => `<li>${a.page ? `<a href="${url(a.path)}">` : '<span>'}<span>${esc(a.name)}</span><em class="num">${a.list.length}</em>${a.page ? '</a>' : '</span>'}</li>`).join('')}
        </ul>
      </div>`).join('')}
    </div>
  </div>
</section>`;

  return [{
    path: '/locator',
    title: 'AltSol Store Locator | Find Dispensaries Carrying AltSol',
    description: "Find dispensaries carrying AltSol near you. See which stores received this week's drop. Check with the store for current availability.",
    section: '/locator',
    crumbs: [['Find a Shop', '/locator']],
    main: hero + app + browse,
    scripts: ['shops.js'],
  }];
}
