// library-archive.mjs: /archive, "The Archive". A vault you explore: the counters, the 72 photographed specimens in
// drawers you scroll sideways, then the full ledger A to Z (every name; the ones with a sheet open it).
import { esc, url, icon, pad, plural } from '../lib/html.mjs';
import { pageHero, stat, seam, bySlug, rotation } from '../lib/parts.mjs';
import { ledger, strains } from '../content/site.mjs';
import { card, libTabs, rail, dropEmails, mkCounts, floatCut } from './library-kit.mjs';

const norm = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
const letterOf = (name) => { const c = String(name).trim().charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
const byName = (a, b) => a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });
const letterId = (k) => 'ledger-' + (k === '#' ? '0' : k.toLowerCase());

export default function build() {
  const photo = ledger.photographed.map((sl) => bySlug.get(sl)).filter(Boolean).sort((a, b) => byName(a.name, b.name));
  const n = mkCounts(rotation);

  // ---- drawers: consecutive letters, about a dozen specimens each ----
  const groups = new Map();
  for (const s of photo) { const k = letterOf(s.name); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(s); }
  const drawers = []; let cur = null;
  for (const [k, list] of groups) {
    if (!cur) cur = { from: k, to: k, list: [] };
    cur.to = k; cur.list.push(...list);
    if (cur.list.length >= 12) { drawers.push(cur); cur = null; }
  }
  if (cur) { if (drawers.length && cur.list.length < 6) { const last = drawers[drawers.length - 1]; last.to = cur.to; last.list.push(...cur.list); } else drawers.push(cur); }
  const range = (d) => (d.from === d.to ? d.from : `${d.from} to ${d.to}`);

  const drawerHtml = drawers.map((d, i) => rail({
    cls: 'lib-drawer',
    label: `Drawer ${pad(i + 1, 2)}, ${range(d)}`,
    head: `<div class="lib-drawer__id"><span class="label gold">Drawer ${pad(i + 1, 2)}</span><b class="lib-drawer__range">${esc(range(d))}</b><span class="label lib-drawer__n">${plural(d.list.length, 'specimen')}</span></div>`,
    items: d.list.map((s, k) => `<div class="lib-rail__item">${card(s, { i: k })}</div>`),
  })).join('');

  // ---- the full ledger: 72 photographed + 288 more = 360 names ----
  const sheetByName = new Map(strains.map((s) => [norm(s.name), s]));
  const names = [
    ...photo.map((s) => ({ name: s.name, s, photo: true })),
    ...Object.values(ledger.letters).flat().map((nm) => ({ name: nm, s: sheetByName.get(norm(nm)) || null, photo: false })),
  ];
  const letters = new Map();
  for (const x of names) { const k = letterOf(x.name); if (!letters.has(k)) letters.set(k, []); letters.get(k).push(x); }
  const keys = [...letters.keys()].sort((a, b) => (a === '#' ? -1 : b === '#' ? 1 : a.localeCompare(b)));
  for (const k of keys) letters.get(k).sort((a, b) => byName(a.name, b.name));
  const total = names.length;
  const linked = names.filter((x) => x.s).length;

  const nameLi = (x) => `<li data-lib-name="${esc(x.name.toLowerCase())}">${x.s
    ? `<a class="lib-name lib-name--sheet${x.photo ? ' lib-name--photo' : ''}" href="${url('/genetic/' + x.s.slug)}">${esc(x.name)}</a>`
    : `<span class="lib-name">${esc(x.name)}</span>`}</li>`;

  const ledgerHtml = `<div class="lib-ledger" data-lib-ledger>
  <div class="lib-ledger__bar">
    <nav class="lib-ledger__index" aria-label="Jump to a letter">${keys.map((k) => `<a class="lib-ledger__jump" href="#${letterId(k)}" data-lib-jump="${letterId(k)}">${esc(k)}</a>`).join('')}</nav>
    <label class="lib-ledger__q">${icon('search')}<span class="sr-only">Find a name in the ledger</span><input class="input" type="search" data-lib-q placeholder="Find a name" autocomplete="off" spellcheck="false"></label>
    <span class="lib-ledger__count label" data-lib-count data-total="${total}" aria-live="polite">${total} names</span>
  </div>
  <div class="lib-ledger__body">
    ${keys.map((k) => `<div class="lib-letter" id="${letterId(k)}" data-lib-letter>
      <div class="lib-letter__head"><h3 class="lib-letter__k" aria-label="${k === '#' ? 'Numbers and symbols' : 'Letter ' + esc(k)}">${esc(k)}</h3><span class="label lib-letter__n" data-lib-letter-n>${letters.get(k).length}</span></div>
      <ul class="lib-letter__names" role="list">${letters.get(k).map(nameLi).join('')}</ul>
    </div>`).join('')}
  </div>
  <p class="lib-empty" data-lib-empty hidden>Nothing in the archive matches that. Try fewer letters.</p>
</div>`;

  const hero = pageHero({
    kicker: 'Genetics',
    title: esc(ledger.h1), // live
    lead: esc(ledger.lede), // live
    img: 'pheno-rows',
    cls: 'lib-hero lib-hero--archive',
    actions: `<a class="btn btn--ghost" href="#photographed">Open the drawers</a><a class="btn btn--quiet" href="#ledger">Read the ledger</a>`,
    extra: `<div class="stats lib-hero__stats">
      ${stat(360, 'Genetics deep', { i: 3 })}
      ${stat(photo.length, 'Photographed', { i: 4 })}
      ${stat(total - photo.length, 'More, by name', { i: 5 })}
      <div class="lib-statmk mk-only" data-mk-only="dc">${stat(n.dc, 'In rotation · DC', { i: 6 })}</div>
      <div class="lib-statmk mk-only" data-mk-only="wv">${stat(n.wv, 'In rotation · WV', { i: 6 })}</div>
    </div>`,
  });

  const main = `${hero}
<section class="band band--tight lib-drawers" id="photographed" aria-labelledby="lib-photo-h">
  ${floatCut(bySlug.get('acapulco-gold') || photo[0], { side: 'r', depth: -0.08, cls: 'lib-float--seam' })}
  <div class="wrap">
    <div class="lib-wallhead">
      <span class="kicker" data-reveal>From the archive</span>
      <h2 class="d-l" id="lib-photo-h" data-reveal style="--i:1">${photo.length} photographed</h2>
      <div data-reveal style="--i:2">${libTabs('archive')}</div>
    </div>
    <p class="lib-drawers__note muted">Scroll each drawer sideways. Every specimen opens its sheet.</p>
    ${drawerHtml}
  </div>
</section>
${seam()}
<section class="band band--tight lib-ledgersec" id="ledger" aria-labelledby="lib-ledger-h">
  <div class="wrap">
    <div class="lib-wallhead">
      <span class="kicker" data-reveal>The full ledger</span>
      <h2 class="d-l" id="lib-ledger-h" data-reveal style="--i:1">${total - photo.length} more</h2>
      <p class="lead" data-reveal style="--i:2">Every strain we've ever run, ${total} genetics deep, A to Z. The ${linked} names in gold open their specimen sheets.</p>
    </div>
    ${ledgerHtml}
  </div>
</section>
<section class="band band--tight lib-close">
  <div class="wrap">${dropEmails()}</div>
</section>`;

  return [{
    path: '/archive',
    title: 'The Archive | AltSol Genetics', // live
    description: 'Every strain AltSol has ever run: 360 genetics, hand-finished.', // live
    section: 'genetics',
    crumbs: [['Genetics', '/genetics'], ['The Archive', '/archive']],
    ogImage: 'img/gen/pheno-rows-1600.webp',
    scripts: ['library.js'],
    main,
  }];
}
