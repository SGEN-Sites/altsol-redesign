// library-strain.mjs: /genetic/<slug> for every captured strain: the SPECIMEN SHEET, a field-guide entry.
// The cut-out stands on a lit plinth; the sheet keeps every captured word (lead, lineage, nose) and invents none.
// Sizes come only from this week's drop data; shop lists only from the live locator.
import { esc, url, asset, plural } from '../lib/html.mjs';
import { wtbButton, shopRow, sectionHead, rotation, bySlug, dropIds, dropSizes, FORMAT_LABEL } from '../lib/parts.mjs';
import { strains, shops, drop, ledger, media } from '../content/site.mjs';
import { MK, MK_PROSE, MK_UI, inMk, isRot, statusOf, specNo, card, carriers, sampleShops, carryRow, availFlag, signupBtns, specimenCase, rail, famLinks, sortSizes, byMarket } from './library-kit.mjs';

// the live SEO descriptions are cut at a fixed length, sometimes mid-word: end them on a whole word instead
function cleanDesc(desc, lead) {
  const d = String(desc || '').trim();
  if (d && lead && lead.startsWith(d) && d.length < lead.length && /\w$/.test(d) && !/\s/.test(lead.charAt(d.length))) {
    return d.slice(0, d.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…';
  }
  return d;
}

function pills(s) {
  const st = statusOf(s), d = dropIds(s.slug), out = [];
  for (const mk of MK) if (d[mk]) out.push(`<span class="pill pill--gold lib-pill">In this week's drop · ${MK_UI[mk]}</span>`);
  for (const mk of MK) if (inMk(s, mk)) out.push(`<span class="pill pill--live lib-pill">In rotation · ${MK_UI[mk]}</span>`);
  if (st === 'archive') out.push('<span class="pill lib-pill">From the archive</span>');
  if (s.status === 'coming-soon' && !Object.keys(d).length) out.push('<span class="pill lib-pill">Coming soon</span>');
  if (st === 'resting') out.push('<span class="pill lib-pill">Not in the current rotation</span>');
  return out.join('');
}

function specRows(s) {
  const rows = [];
  const row = (k, v, mk = '') => `<div class="lib-dl__row${mk ? ' mk-only' : ''}"${mk ? ` data-mk-only="${mk}"` : ''}><dt>${k}</dt><dd>${v}</dd></div>`;
  if (s.lineage) rows.push(row(s.format !== 'flower' ? 'Batch' : s.lineageSrc === 'description' ? 'Lineage <span class="lib-dl__src">(from the tasting notes)</span>' : 'Lineage', esc(s.lineage)));
  if (s.nose) rows.push(row('The Nose', esc(s.nose)));
  if ((s.noseFamilies || []).length) rows.push(row('Nose families', `<span class="lib-fams">${famLinks(s.noseFamilies)}</span><span class="lib-dl__note">Sorted from the tasting notes</span>`));
  rows.push(row('Format', esc(FORMAT_LABEL[s.format] || 'Flower')));
  const sz = dropSizes(s.slug);
  for (const mk of MK) if (sz[mk]) rows.push(row('Sizes this week', `${esc(sortSizes(sz[mk]).join(' · '))}<span class="lib-dl__note">${MK_UI[mk]} drop · ${esc(drop[mk].range)}</span>`, mk));
  return rows.join('');
}

function heroActions(s) {
  const st = statusOf(s), hot = Object.keys(dropIds(s.slug)).length > 0;
  if (st === 'rotation') return `${wtbButton(s, { cls: 'btn btn--foil', label: 'Where to buy' })}${hot ? `<a class="btn btn--ghost" href="${url('/drop/')}">Track Latest Drop</a>` : `<a class="btn btn--ghost" href="${url('/locator')}">Find a Shop</a>`}`;
  if (st === 'archive') return `<a class="btn btn--ghost" href="${url('/archive')}">Open the archive</a><a class="btn btn--quiet" href="#where-to-buy">Check availability</a>`;
  return `<a class="btn btn--ghost" href="${url('/genetics')}">See the rotation</a><a class="btn btn--quiet" href="#where-to-buy">Check availability</a>`;
}

function wtbBlock(s, mk) {
  const c = carriers(s, mk);
  if (c.length) {
    return `<div class="lib-wtb__grid">
  <div class="lib-wtb__side">
    <span class="kicker">Where to buy · ${MK_UI[mk]}</span>
    <h2 class="d-m lib-wtb__h">This week’s drop at ${c.length} shops · call ahead to confirm</h2>
    ${availFlag()}
    <div class="actions">${wtbButton(s, { cls: 'btn btn--ghost', label: 'Search all shops' })}<a class="btn btn--quiet" href="${url('/locator/' + mk + '/')}">See all shops</a></div>
    <p class="preview-note lib-wtb__src">Stock from AltSol’s live locator, ${esc(drop[mk].range)}.</p>
  </div>
  <ul class="shoplist lib-wtb__list" role="list">${c.map((x) => carryRow(x, mk)).join('')}</ul>
</div>`;
  }
  if (inMk(s, mk)) {
    const list = sampleShops(mk, 8);
    return `<div class="lib-wtb__grid">
  <div class="lib-wtb__side">
    <span class="kicker">Where to buy · ${MK_UI[mk]}</span>
    <h2 class="d-m lib-wtb__h">AltSol partner shops in ${MK_PROSE[mk]}</h2>
    <p class="lib-wtb__p">${esc(s.name)} is in the ${MK_PROSE[mk]} rotation. Shops with an online menu are listed first, so you can check the shelf before the trip.</p>
    ${availFlag()}
    <div class="actions">${wtbButton(s, { cls: 'btn btn--ghost', label: 'Search all shops' })}<a class="btn btn--quiet" href="${url('/locator/' + mk + '/')}">See all shops</a></div>
  </div>
  <div class="lib-wtb__listbox">
    <p class="label lib-wtb__listh">${list.length} of ${plural(shops[mk].length, 'partner shop')} · online menus first</p>
    <ul class="shoplist lib-wtb__list" role="list">${list.map((sh) => shopRow(sh, { mk })).join('')}</ul>
  </div>
</div>`;
  }
  const other = MK.find((m) => m !== mk);
  return `<div class="lib-wtb__grid lib-wtb__grid--solo">
  <div class="lib-wtb__side">
    <span class="kicker">Where to buy · ${MK_UI[mk]}</span>
    <h2 class="d-m lib-wtb__h">Not in the ${MK_PROSE[mk]} rotation</h2>
    <p class="lib-wtb__p">${esc(s.name)} is in the ${MK_PROSE[other]} rotation.</p>
    <div class="actions"><button type="button" class="btn btn--ghost" data-set-market="${other}">Switch to ${MK_PROSE[other]}</button><a class="btn btn--quiet" href="${url('/genetics')}">See the rotation</a></div>
  </div>
</div>`;
}

const OFF = {
  archive: { h: 'Retired from the rotation. Some of them come back.', p: '', link: ['Open the archive', '/archive'] },
  'coming-soon': { h: 'Coming soon.', p: 'Never miss a drop.', link: ['See the rotation', '/genetics'] },
  resting: { h: 'Not in the current rotation.', p: 'Some of them come back.', link: ['See the rotation', '/genetics'] },
};
function wtbSection(s) {
  const st = statusOf(s);
  if (st === 'rotation') return `<section class="band band--tight lib-wtb" id="where-to-buy" aria-label="Where to buy">
  <div class="wrap">${byMarket((mk) => wtbBlock(s, mk))}</div>
</section>`;
  const o = OFF[st];
  return `<section class="band band--tight lib-wtb lib-wtb--off" id="where-to-buy" aria-label="Where to buy">
  <div class="wrap"><div class="cta-band lib-off" data-reveal>
    <div><span class="kicker">Where to buy</span><h2 class="d-m">${esc(o.h)}</h2>${o.p ? `<p class="lead">${esc(o.p)}</p>` : ''}</div>
    <div class="actions">${signupBtns('btn btn--foil')}<a class="btn btn--ghost" href="${url(o.link[1])}">${esc(o.link[0])}</a></div>
  </div></div>
</section>`;
}

function gallery(s) {
  const gal = (media.strains[s.slug] && media.strains[s.slug].gallery) || [];
  if (!gal.length) return '';
  const fig = (g, i) => `<figure class="lib-film__f${g.alpha ? ' lib-film__f--cut' : ''}" style="--ar:${(g.w / g.h).toFixed(4)}"><img src="${asset('img/strains/' + g.file)}" alt="${esc(`${s.name}, photo ${i + 1} of ${gal.length}`)}" width="${g.w}" height="${g.h}" loading="lazy" decoding="async"></figure>`;
  const head = `<div><span class="kicker">Gallery</span><h2 class="d-m" id="lib-film-h">${esc(plural(gal.length, 'photo'))}</h2></div>`;
  return `<section class="band band--tight lib-filmsec" aria-labelledby="lib-film-h">
  <div class="wrap">${gal.length > 1
    ? rail({ cls: 'lib-film', label: `${s.name}: gallery, ${gal.length} photos`, head, items: gal.map(fig) })
    : `<div class="lib-film lib-film--one"><div class="lib-railbox__head">${head}</div>${fig(gal[0], 0)}</div>`}</div>
</section>`;
}

function more(s) {
  const list = (s.more || []).map((sl) => bySlug.get(sl)).filter(Boolean);
  if (!list.length) return '';
  const back = statusOf(s) === 'archive' ? ['Back to the archive', '/archive'] : ['Back to the library', '/genetics']; // live
  return `<section class="band band--tight lib-more">
  <div class="wrap">
    ${sectionHead({ title: 'More from the library', link: back })}
    <div class="lib-trio">${list.map((x, i) => card(x, { i })).join('')}</div>
  </div>
</section>`;
}

function sheet(s) {
  const st = statusOf(s);
  const rot = isRot(s);
  const meta = [s.type, FORMAT_LABEL[s.format]].filter(Boolean).join(' · ');
  const no = specNo(s);
  const plate = `AltSol Genetics · ${esc(no)}`;
  const leadHtml = s.lead
    ? `<div class="lib-spec__lead" data-reveal style="--i:2"><p>${esc(s.lead)}</p></div>`
    : st === 'archive' ? `<p class="lib-spec__note" data-reveal style="--i:2">${esc(ledger.lede)}</p>` : '';
  const crumbs = st === 'archive'
    ? [['Genetics', '/genetics'], ['The Archive', '/archive'], [s.name, '/genetic/' + s.slug]]
    : [['Genetics', '/genetics'], ['The Library', '/genetics'], [s.name, '/genetic/' + s.slug]];

  const hero = `<section class="lib-spec${s.format === 'flower' ? '' : ' lib-spec--warm'}" data-spot aria-labelledby="lib-spec-h">
  <div class="band__clip"><div class="spot-light"></div><canvas class="motes" data-motes="hero"></canvas></div>
  <div class="wrap lib-spec__grid">
    <div class="lib-spec__stage" data-reveal>${specimenCase(s, { eager: true, plate })}</div>
    <div class="lib-spec__info">
      <p class="lib-spec__no" data-reveal>${rot ? `<b class="num">${esc(no)}</b><span class="num lib-spec__of">/ ${rotation.length}</span>` : `<b class="num">${esc(no)}</b>`}</p>
      <div class="lib-pills" data-reveal style="--i:1">${pills(s)}</div>
      <h1 class="d-xl lib-spec__h" id="lib-spec-h" data-reveal style="--i:1">${esc(s.name)}</h1>
      ${meta ? `<p class="lib-spec__meta label" data-reveal style="--i:2">${esc(meta)}</p>` : ''}
      ${leadHtml}
      <dl class="lib-dl" data-reveal style="--i:3">${specRows(s)}</dl>
      ${rot ? availFlag('lib-spec__avail') : ''}
      <div class="actions" data-reveal style="--i:4">${heroActions(s)}</div>
    </div>
  </div>
</section>`;

  return {
    path: '/genetic/' + s.slug,
    title: (s.seo && s.seo.title) || `${s.name} | AltSol Genetics`,
    description: cleanDesc(s.seo && s.seo.description, s.lead) || 'AltSol craft cannabis genetics, hand-finished.',
    section: 'genetics',
    crumbs,
    ogImage: `img/strains/${s.slug}.webp`,
    scripts: ['library.js'],
    main: `${hero}
${wtbSection(s)}
${gallery(s)}
${more(s)}`,
  };
}

export default function build() {
  return strains.map(sheet);
}
