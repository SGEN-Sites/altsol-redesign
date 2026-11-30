// shops-markets.mjs: the SEO layer of Find a Shop.
//   /locator/dc/ and /locator/wv/       market landing pages
//   /locator/dc/nw/ … /locator/wv/<town>/   area pages (D.C. quadrants and West Virginia towns with 3+ partner stores)
//   /locator/<mk>/shop/<slug>/          one page per partner store (139)
// Every fact comes from AltSol's live locator capture (shops.json, drop.json). Nothing about a shop is invented.
import { esc, url, icon, plural } from '../lib/html.mjs';
import { pageHero, shopRow, sectionHead, seam, stat } from '../lib/parts.mjs';
import { shops, drop } from '../content/site.mjs';
import { MK, MARKETS, areas, areaOf, families, carriedBy, carriesNames, dropShops, shopPath, telHref, dirHref, mapFigure, boxAround, boxAt, availNote, dropTile, nearest, fmtMi, miles, byName, QUAD } from './shops-kit.mjs';

const rows = (mk, list, cls = '') => `<ul role="list" class="shp-rows ${cls}">${list.map((s) => shopRow(s, { mk, carriesNames: carriesNames(mk, s) })).join('')}</ul>`;
const dropFirst = (mk, list) => [...list].sort((a, b) => (b.carriesDrop ? 1 : 0) - (a.carriesDrop ? 1 : 0) || byName(a, b));

function signupBand(mk) {
  const dc = mk === 'dc';
  return `<section class="band band--tight shp-sign" aria-label="Drop emails">
  <div class="wrap shp-sign__in glass" data-reveal>
    <div>
      <span class="kicker">${dc ? 'Drop emails' : 'The AltSol Pass · West Virginia'}</span>
      <h2 class="d-m">${dc ? 'We drop new strains every week.' : 'Never miss a WV drop.'}</h2>
      <p class="lead">${dc ? '21+ only.' : 'Every AltSol drop in the Mountain State, straight to your inbox.'}</p>
    </div>
    <div class="actions"><a class="btn btn--ghost" href="${url(MK[mk].signup)}">${esc(MK[mk].signupLabel)}</a></div>
  </div>
</section>`;
}

// ---------- market landing ----------
function marketPage(mk) {
  const m = MK[mk]; const all = [...shops[mk]].sort(byName); const ds = dropShops(mk); const ar = areas(mk); const fams = families(mk);
  const lead = mk === 'dc'
    ? `${all.length} partner stores carry AltSol across all four quadrants of Washington, D.C. ${ds.length} have this week’s drop.`
    : `${all.length} AltSol partner stores in ${ar.length} West Virginia towns. ${ds.length} have this week’s drop.`;
  const hero = pageHero({
    kicker: `Find a Shop · ${m.ui}`,
    title: esc(`AltSol in ${m.name}`),
    lead: esc(lead),
    cls: 'shp-mhero',
    actions: `<a class="btn btn--foil" href="${url('/locator')}?market=${mk}" data-magnetic>Open the map</a><a class="btn btn--ghost" href="${url('/drop/')}">See the drop</a>`,
    extra: `<div class="stats shp-stats" data-reveal style="--i:4">${stat(all.length, 'Partner stores')}${stat(ds.length, 'With this week’s drop', { i: 1 })}${stat(ar.length, mk === 'dc' ? 'Quadrants' : 'Towns', { i: 2 })}</div>${mk === 'wv' ? '<p class="label shp-mhero__note">For WV medical cannabis patients</p>' : ''}`,
  });

  const dropSec = `<section class="band band--tight shp-mdrop" aria-labelledby="shp-mdrop-h">
  <div class="wrap">
    ${sectionHead({ kicker: `This Week's Drop · ${m.ui} · ${drop[mk].range}`, title: `<span id="shp-mdrop-h">This week’s drop in ${esc(m.short)}</span>`, link: ['The drop', '/drop/'] })}
    <div class="shp-mdrop__grid">
      ${fams.map((f, i) => `<div class="shp-mdrop__fam">
        ${dropTile(f, { count: f.carriers.length, i, note: ' carry it this week' })}
        <div class="shp-mdrop__where" data-reveal style="--i:${i + 1}">
          <p class="label">Where ${esc(f.name)} landed</p>
          <ul role="list" class="shp-chips">${f.carriers.map((s) => `<li><a href="${url(shopPath(mk, s))}">${esc(s.name)}</a></li>`).join('')}</ul>
        </div>
      </div>`).join('')}
    </div>
    ${availNote()}
  </div>
</section>`;

  const mapSec = `<section class="band band--tight shp-marea" aria-labelledby="shp-marea-h">
  <div class="wrap shp-split">
    <div class="shp-split__map" data-reveal>${mapFigure(mk, { label: `${plural(all.length, 'partner store')} · ${esc(m.name)}` })}</div>
    <div>
      ${sectionHead({ kicker: mk === 'dc' ? 'By quadrant' : 'By town', title: `<span id="shp-marea-h">${mk === 'dc' ? 'Four quadrants, one city.' : 'Across the Mountain State.'}</span>` })}
      <ul role="list" class="shp-areas">
        ${ar.map((a, i) => `<li data-reveal style="--i:${i % 6}">${a.page ? `<a class="shp-areas__a" href="${url(a.path)}">` : '<div class="shp-areas__a shp-areas__a--static">'}
          <span class="shp-areas__n d-s">${esc(a.name)}</span>
          <span class="label">${plural(a.list.length, 'store')}${a.drop ? ` · ${a.drop} with the drop` : ''}</span>
          ${a.page ? `${icon('arrow')}</a>` : '</div>'}</li>`).join('')}
      </ul>
    </div>
  </div>
</section>`;

  const listSec = `<section class="band band--tight shp-mlist" aria-labelledby="shp-mlist-h">
  <div class="wrap">
    ${sectionHead({ kicker: 'AltSol partner stores', title: `<span id="shp-mlist-h">Every store in ${esc(m.short)}</span>`, lead: esc('Shops with this week’s drop are marked with the leaf. Tap a name for the shop’s page, menu and directions.') })}
    ${ar.filter((a) => a.page).map((a) => `<div class="shp-group" id="${esc(a.slug)}">
      <div class="shp-group__head"><h3 class="d-s">${esc(a.name)}</h3><span class="label">${plural(a.list.length, 'store')}</span><a class="link-arrow" href="${url(a.path)}">Area page ${icon('arrow')}</a></div>
      ${rows(mk, dropFirst(mk, a.list), 'shp-rows--2')}
    </div>`).join('')}
    <div class="shp-groups">${ar.filter((a) => !a.page).map((a) => `<div class="shp-group shp-group--small" id="${esc(a.slug)}">
      <div class="shp-group__head"><h3 class="d-s">${esc(a.name)}</h3><span class="label">${plural(a.list.length, 'store')}</span></div>
      ${rows(mk, dropFirst(mk, a.list))}
    </div>`).join('')}</div>
  </div>
</section>`;

  return {
    path: m.path,
    title: `AltSol in ${m.name}: ${all.length} Partner Stores | AltSol`,
    description: `Find AltSol in ${m.name}: ${all.length} partner stores, ${ds.length} with this week's drop (${drop[mk].range}). Directions for every shop, with menus and phone numbers where listed.`,
    section: '/locator',
    crumbs: [['Find a Shop', '/locator'], [m.name, m.path]],
    main: hero + dropSec + seam() + mapSec + listSec + signupBand(mk),
    scripts: ['shops.js'],
  };
}

// ---------- area pages ----------
function areaPage(mk, a) {
  const m = MK[mk]; const ds = a.list.filter((s) => s.carriesDrop); const fams = families(mk);
  const others = areas(mk).filter((o) => o.page && o !== a).map((o) => ({ o, d: miles(a, o) })).sort((x, y) => x.d - y.d);
  const placeName = mk === 'dc' ? a.name : `${a.name}, West Virginia`;
  const hero = pageHero({
    kicker: `Find a Shop · ${m.ui} · ${mk === 'dc' ? a.key : a.name}`,
    title: esc(`AltSol in ${a.name}`),
    lead: esc(`${plural(a.list.length, 'AltSol partner store')} in ${placeName}. ${ds.length ? `${ds.length} ${ds.length === 1 ? 'has' : 'have'} this week’s drop.` : 'None is listed for this week’s drop yet.'}`),
    cls: 'shp-ahero',
    actions: `<a class="btn btn--foil" href="${url('/locator')}?market=${mk}" data-magnetic>Open the map</a><a class="btn btn--ghost" href="${url(m.path)}">All ${esc(m.short)} stores</a>`,
  });
  const here = fams.map((f) => ({ f, n: f.carriers.filter((s) => a.list.includes(s)).length }));
  const body = `<section class="band band--tight shp-area" aria-labelledby="shp-area-h">
  <div class="wrap shp-split shp-split--list">
    <div>
      <div class="shp-herenow" data-reveal>
        <p class="label gold">This Week's Drop · ${esc(m.ui)} · ${esc(drop[mk].range)}</p>
        <ul role="list" class="shp-herenow__list">${here.map(({ f, n }) => `<li><img src="${f.img}" alt="" width="${f.w}" height="${f.h}" loading="lazy"><span><b>${esc(f.name)}</b><span class="label">${n ? `At ${plural(n, 'store')} here` : 'Not listed here this week'}</span></span></li>`).join('')}</ul>
        <a class="link-arrow" href="${url('/drop/')}">The drop ${icon('arrow')}</a>
      </div>
      <h2 class="d-m shp-area__h" id="shp-area-h">Partner stores in ${esc(a.name)}</h2>
      ${availNote()}
      ${rows(mk, dropFirst(mk, a.list))}
    </div>
    <aside class="shp-split__map shp-sticky" aria-label="Map of ${esc(a.name)}">
      ${mapFigure(mk, { box: boxAround(mk, a.list, { aspect: 1 }), hot: new Set(a.list.map((s) => s.slug)), label: `${esc(a.name)} · ${plural(a.list.length, 'store')}` })}
    </aside>
  </div>
</section>`;
  const near = `<section class="band band--tight shp-nearby" aria-labelledby="shp-nearby-h">
  <div class="wrap">
    ${sectionHead({ kicker: 'Nearby areas', title: `<span id="shp-nearby-h">More AltSol in ${esc(m.short)}</span>` })}
    <ul role="list" class="shp-areas shp-areas--row">
      ${others.slice(0, 5).map(({ o, d }, i) => `<li data-reveal style="--i:${i}"><a class="shp-areas__a" href="${url(o.path)}"><span class="shp-areas__n d-s">${esc(o.name)}</span><span class="label">${plural(o.list.length, 'store')}${mk === 'wv' ? ` · ${fmtMi(d)}` : ''}</span>${icon('arrow')}</a></li>`).join('')}
      <li data-reveal style="--i:5"><a class="shp-areas__a shp-areas__a--all" href="${url(m.path)}"><span class="shp-areas__n d-s">All of ${esc(m.short)}</span><span class="label">${plural(shops[mk].length, 'store')}</span>${icon('arrow')}</a></li>
    </ul>
  </div>
</section>`;
  return {
    path: a.path,
    title: `AltSol in ${a.name} | Find a Shop | AltSol`,
    description: `${plural(a.list.length, 'AltSol partner store')} in ${placeName}${ds.length ? `, ${ds.length} with this week's drop` : ''}. Directions for every shop, with menus and phone numbers where listed.`,
    section: '/locator',
    crumbs: [['Find a Shop', '/locator'], [m.name, m.path], [a.name, a.path]],
    main: hero + body + near,
    scripts: ['shops.js'],
  };
}

// ---------- shop pages ----------
function shopPage(mk, s) {
  const m = MK[mk]; const a = areaOf(mk, s); const carried = carriedBy(mk, s); const near = nearest(mk, s, 5);
  const placeName = mk === 'dc' ? `${QUAD[s.quadrant] || ''} D.C.`.trim() : `${s.city}, West Virginia`;
  const menu = s.menuUrl || s.website;
  const acts = [
    menu ? `<a class="btn btn--foil" href="${esc(menu)}" target="_blank" rel="noopener">${s.menuUrl ? 'View menu' : 'Visit website'} ${icon('arrow-ne')}</a>` : '',
    `<a class="btn btn--ghost" href="${esc(dirHref(s))}" target="_blank" rel="noopener">Get directions</a>`,
    s.phone ? `<a class="btn btn--quiet" href="${esc(telHref(s.phone))}">${icon('phone')} Call the shop</a>` : '',
  ].join('');
  const hero = pageHero({
    kicker: `AltSol partner store · ${placeName}`,
    title: esc(s.name),
    lead: esc(s.address),
    cls: 'shp-shero',
    h1Class: 'd-l',
    actions: acts,
  });
  const facts = `<dl class="shp-facts">
    <div><dt class="label">Address</dt><dd>${esc(s.address)}</dd></div>
    ${s.phone ? `<div><dt class="label">Phone</dt><dd><a href="${esc(telHref(s.phone))}">${esc(s.phone)}</a></dd></div>` : ''}
    ${s.hours ? `<div><dt class="label">Hours</dt><dd>${esc(s.hours)}</dd></div>` : ''}
    ${s.menuUrl ? `<div><dt class="label">Menu</dt><dd><a href="${esc(s.menuUrl)}" target="_blank" rel="noopener">The shop’s online menu ${icon('arrow-ne')}</a></dd></div>` : ''}
    ${s.website ? `<div><dt class="label">Website</dt><dd><a href="${esc(s.website)}" target="_blank" rel="noopener">${esc(s.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))} ${icon('arrow-ne')}</a></dd></div>` : ''}
    <div><dt class="label">Directions</dt><dd><a href="${esc(dirHref(s))}" target="_blank" rel="noopener">Open in Google Maps ${icon('arrow-ne')}</a></dd></div>
  </dl>
  <p class="shp-src">${['Address', s.phone ? 'phone' : '', s.hours ? 'hours' : ''].filter(Boolean).join(', ')} and this week’s drop listing as shown on AltSol's store locator for ${esc(drop[mk].range)}.${s.menuUrl ? ' The menu link was found on the shop’s own website.' : ''}</p>`;
  const hereNow = carried.length
    ? `<div class="shp-tiles">${carried.map((c, i) => dropTile(c.fam, { sizes: c.sizes, i })).join('')}</div>`
    : `<div class="shp-none glass" data-reveal><p class="d-s">An AltSol partner store.</p><p>${esc(s.name)} is not listed for this week’s drop. ${esc('Availability changes fast. Drops can sell out the same day. Call the store before you go.')}</p><a class="link-arrow" href="${url('/drop/')}">See this week’s drop ${icon('arrow')}</a></div>`;
  const body = `<section class="band band--tight shp-shop" aria-labelledby="shp-here-h">
  <div class="wrap shp-split shp-split--shop">
    <div>
      <span class="kicker">AltSol here this week</span>
      <h2 class="d-m" id="shp-here-h">${carried.length ? `${esc(carried.map((c) => c.fam.name).join(' and '))}` : 'Not on this week’s list'}</h2>
      <p class="label shp-shop__week">This Week's Drop · ${esc(m.ui)} · ${esc(drop[mk].range)}</p>
      ${hereNow}
      ${carried.length ? availNote() : ''}
    </div>
    <aside class="shp-card glass" aria-label="Shop details">
      ${mapFigure(mk, { box: boxAt(mk, s), focus: s.slug, hot: new Set([s.slug, ...near.map((n) => n.s.slug)]), grat: true })}
      ${facts}
    </aside>
  </div>
</section>`;
  const nearSec = `<section class="band band--tight shp-near5" aria-labelledby="shp-near-h">
  <div class="wrap">
    ${sectionHead({ kicker: 'Nearest partner stores', title: `<span id="shp-near-h">Five more close by</span>`, lead: 'Straight-line distance from this shop.', link: a && a.page ? [`All of ${a.name}`, a.path] : [`All of ${m.short}`, m.path] })}
    <ol role="list" class="shp-nearest">
      ${near.map(({ s: o, d }, i) => `<li data-reveal style="--i:${i}"><a class="shp-nearest__a" href="${url(shopPath(mk, o))}">
        <span class="shp-nearest__d num">${fmtMi(d)}</span>
        <span class="shp-nearest__n">${esc(o.name)}</span>
        <span class="label">${esc(mk === 'dc' ? `${o.quadrant || ''} · D.C.` : o.city)}${o.carriesDrop ? ' · has the drop' : ''}</span>
        ${icon('arrow')}</a></li>`).join('')}
    </ol>
  </div>
</section>`;
  const crumbs = [['Find a Shop', '/locator'], [m.name, m.path]];
  if (a && a.page) crumbs.push([a.name, a.path]);
  crumbs.push([s.name, shopPath(mk, s)]);
  return {
    path: shopPath(mk, s),
    title: `${s.name}: AltSol Partner Store in ${mk === 'dc' ? placeName : s.city + ', WV'} | AltSol`,
    description: `${s.name}, ${s.address}. ${carried.length ? `On this week's AltSol drop list: ${carried.map((c) => c.fam.name).join(' and ')}.` : 'An AltSol partner store.'} ${s.menuUrl ? 'Menu, directions' : s.website ? 'Website, directions' : 'Directions'} and the nearest partner stores.`,
    section: '/locator',
    crumbs,
    main: hero + body + nearSec,
    scripts: ['shops.js'],
  };
}

export default function build() {
  const out = [];
  for (const mk of MARKETS) {
    out.push(marketPage(mk));
    for (const a of areas(mk).filter((x) => x.page)) out.push(areaPage(mk, a));
    for (const s of [...shops[mk]].sort(byName)) out.push(shopPage(mk, s));
  }
  return out;
}
