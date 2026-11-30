// layout.mjs: the page shell every page shares.
import { esc, url, asset, icon, base, isPreview, genImg, plural } from './html.mjs';
import { skyline, rosette, waves } from './svg.mjs';
import { brand, nav, footerCols, formats, noses, drop, strains, shops, markets } from '../content/site.mjs';

export const ORIGIN = 'https://www.altsol.co';
const strainBySlug = new Map(strains.map((s) => [s.slug, s]));
const rotation = strains.filter((s) => s.rotation.dc || s.rotation.wv);
const countFmt = (id) => rotation.filter((s) => s.format === id).length;

export const logo = (c = '') => `<img class="logo ${c}" src="${asset('img/brand/script-logo.svg')}" alt="AltSol" width="180" height="62">`;

// market-aware blocks: rendered for both markets, CSS shows the visitor's (html[data-mkt])
export const byMarket = (fn) => `<div class="mk mk--dc" data-mk="dc">${fn('dc')}</div><div class="mk mk--wv" data-mk="wv">${fn('wv')}</div>`;

function dropCardMini(mk) {
  const d = drop[mk];
  return `<a class="mega__drop" href="${url('/drop/')}">
    <span class="label gold">This week · ${esc(markets[mk].ui)} · ${esc(d.range)}</span>
    <span class="mega__dropimgs">${d.families.map((f) => `<img src="${asset('img/drop/' + f.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.webp')}" alt="" loading="lazy" width="160" height="240">`).join('')}</span>
    <b>${d.families.map((f) => esc(f.name)).join(' · ')}</b>
    <span class="link-arrow">Track Latest Drop ${icon('arrow')}</span>
  </a>`;
}

function megaShop() {
  return `<div class="mega__grid mega__grid--shop">
    <div class="mega__col">
      <p class="label mega__h">Formats</p>
      <ul role="list" class="mega__list">
        ${formats.map((f) => `<li><a href="${url(f.path)}">${icon(f.icon)}<span>${esc(f.label)}</span><em class="num">${countFmt(f.id)}</em></a></li>`).join('')}
        <li><a href="${url('/shop/')}">${icon('grid')}<span>All AltSol products</span><em class="num">${rotation.length}</em></a></li>
      </ul>
      <p class="mega__note">Every product shows the partner shops near you that carry it.</p>
    </div>
    <div class="mega__col mega__col--wide">
      <p class="label mega__h">Shop by nose</p>
      <ul role="list" class="mega__noses">
        ${noses.map((n) => `<li><a class="mnose" href="${url(n.path)}"><img src="${asset(`img/gen/${n.img}-560.webp`)}" alt="" loading="lazy" width="560" height="560" data-ai="generated"><span>${esc(n.label)}</span></a></li>`).join('')}
      </ul>
    </div>
    <div class="mega__col">${byMarket(dropCardMini)}</div>
  </div>`;
}
function megaGenetics() {
  const feat = ['zacks-cake', 'jack-herer-7ac22', 'gelatti-mints-e33df'].map((s) => strainBySlug.get(s)).filter(Boolean);
  return `<div class="mega__grid">
    <div class="mega__col">
      <p class="label mega__h">The genetics</p>
      <ul role="list" class="mega__list mega__list--big">
        <li><a href="${url('/genetics')}"><span>The Library</span><em>${rotation.length} in rotation</em></a></li>
        <li><a href="${url('/archive')}"><span>The Archive</span><em>360 genetics deep</em></a></li>
        <li><a href="${url('/the-hunt/')}"><span>The Hunt</span><em>How a keeper is chosen</em></a></li>
        <li><a href="${url('/learn/')}"><span>Learn</span><em>Read a specimen sheet</em></a></li>
      </ul>
    </div>
    <div class="mega__col mega__col--wide">
      <p class="label mega__h">From the library</p>
      <ul role="list" class="mega__strains">
        ${feat.map((s) => `<li><a href="${url('/genetic/' + s.slug)}"><span class="mega__cut"><img src="${asset('img/strains/' + s.slug + '-s.webp')}" alt="" loading="lazy"></span><b>${esc(s.name)}</b><em class="label">${esc(s.type || 'Strain')}</em></a></li>`).join('')}
      </ul>
    </div>
  </div>`;
}
function megaStory() {
  return `<div class="mega__grid">
    <div class="mega__col">
      <p class="label mega__h">AltSol</p>
      <ul role="list" class="mega__list mega__list--big">
        <li><a href="${url('/about')}"><span>Our Story</span><em>Built by friends. Grown in D.C.</em></a></li>
        <li><a href="${url('/the-craft/')}"><span>The Craft</span><em>Flavor over yield</em></a></li>
        <li><a href="${url('/press/')}"><span>Press</span><em>Awards and features</em></a></li>
      </ul>
    </div>
    <div class="mega__col">
      <p class="label mega__h">Read</p>
      <ul role="list" class="mega__list mega__list--big">
        <li><a href="${url('/journal/')}"><span>Journal</span><em>Notes from the grow</em></a></li>
        <li><a href="${url('/faq/')}"><span>FAQ</span><em>Drops, shops and the 21+ rules</em></a></li>
        <li><a href="${url('/wholesale')}"><span>Wholesale</span><em>Carry AltSol at your shop</em></a></li>
      </ul>
    </div>
    <a class="mega__card" href="${url('/about')}">${genImg('stage-finish', { sizes: '360px', w: 960, h: 536, small: 960 })}<span class="label">The walk-through</span><b>From mother room to hand-finish</b></a>
  </div>`;
}

function header(p) {
  const megas = { shop: megaShop, genetics: megaGenetics, story: megaStory };
  return `<header class="hdr${p.heroOver ? ' hdr--over' : ''}" data-hdr>
  <div class="hdr__bar wrap">
    <a class="hdr__logo fx-foil" href="${url('/')}" aria-label="AltSol home">${logo()}</a>
    <nav class="hdr__nav" aria-label="Main">
      <ul role="list">
        ${nav.map((n) => n.mega
    ? `<li class="hdr__item has-mega"><a class="hdr__link${p.section === n.mega ? ' is-current' : ''}" href="${url(n.path)}" data-mega-trigger="${n.mega}" aria-haspopup="true" aria-expanded="false" aria-controls="mega-${n.mega}">${esc(n.label)}${icon('chev')}</a></li>`
    : `<li class="hdr__item"><a class="hdr__link${p.section === n.path ? ' is-current' : ''}" href="${url(n.path)}">${esc(n.label)}</a></li>`).join('')}
      </ul>
    </nav>
    <div class="hdr__tools">
      <div class="mkt" role="group" aria-label="Your market">
        <button type="button" class="mkt__btn" data-set-market="dc" aria-pressed="true" title="Washington, D.C.">DC</button>
        <button type="button" class="mkt__btn" data-set-market="wv" aria-pressed="false" title="West Virginia">WV</button>
        <span class="mkt__thumb" aria-hidden="true"></span>
      </div>
      <a class="btn btn--foil btn--sm hdr__cta" href="${url('/drop/')}" data-magnetic>Track Latest Drop</a>
      <button type="button" class="hdr__burger" data-drawer-open aria-expanded="false" aria-controls="drawer" aria-label="Open menu"><span></span><span></span><span></span></button>
    </div>
  </div>
  ${Object.entries(megas).map(([k, fn]) => `<div class="mega" id="mega-${k}" data-mega="${k}" hidden><div class="mega__in wrap">${fn()}</div></div>`).join('')}
</header>`;
}

function drawer() {
  const group = (title, links) => `<details class="drw__grp"><summary>${esc(title)}${icon('chev')}</summary><ul role="list">${links.map(([l, h]) => `<li><a href="${url(h)}">${esc(l)}</a></li>`).join('')}</ul></details>`;
  return `<div class="drw" id="drawer" data-drawer hidden>
  <div class="drw__in">
    <div class="drw__top">
      <span class="label gold">Your market</span>
      <div class="mkt mkt--lg" role="group" aria-label="Your market">
        <button type="button" class="mkt__btn" data-set-market="dc" aria-pressed="true">D.C.</button>
        <button type="button" class="mkt__btn" data-set-market="wv" aria-pressed="false">West Virginia</button>
        <span class="mkt__thumb" aria-hidden="true"></span>
      </div>
    </div>
    <nav class="drw__nav" aria-label="Menu">
      ${group('Shop', [['All AltSol products', '/shop/'], ...formats.map((f) => [f.label, f.path]), ...noses.map((n) => ['Nose: ' + n.label, n.path])])}
      ${group('Genetics', [['The Library', '/genetics'], ['The Archive', '/archive'], ['The Hunt', '/the-hunt/'], ['Learn', '/learn/']])}
      ${group('Our Story', [['Our Story', '/about'], ['The Craft', '/the-craft/'], ['Press', '/press/'], ['Journal', '/journal/'], ['FAQ', '/faq/']])}
      <a class="drw__link" href="${url('/drop/')}">The Drop</a>
      <a class="drw__link" href="${url('/locator')}">Find a Shop</a>
      <a class="drw__link" href="${url('/wholesale')}">Wholesale</a>
      <a class="drw__link" href="${url('/contact')}">Contact</a>
      <a class="drw__link" href="${url('/merch/')}">Merch</a>
    </nav>
    <div class="actions drw__ctas">
      <a class="btn btn--foil" href="${url('/drop/')}">Track Latest Drop</a>
      <a class="btn btn--ghost" href="${url('/locator')}">Find a Shop</a>
    </div>
    <p class="drw__legal">${esc(brand.compliance)}</p>
  </div>
</div>`;
}

function gate() {
  return `<div class="gate" data-gate hidden>
  <div class="gate__bg" aria-hidden="true"><div class="gate__spot"></div><canvas class="gate__rosette" data-rosette data-dur="3200"></canvas>${skyline({ cls: 'skyline gate__sky' })}<canvas class="gate__motes" data-motes="gate"></canvas></div>
  <div class="gate__card" role="dialog" aria-modal="true" aria-labelledby="gate-q">
    ${logo('gate__logo fx-foil')}
    <div class="gate__step" data-step="age">
      <span class="label gold">Washington, D.C. · West Virginia</span>
      <h2 class="gate__q display" id="gate-q">Are you 21 or older?</h2>
      <div class="gate__acts">
        <button type="button" class="btn btn--foil" data-gate-yes>Yes, I'm 21+</button>
        <button type="button" class="btn btn--ghost" data-gate-no>No, I'm under 21</button>
      </div>
      <p class="gate__deny" data-gate-deny hidden tabindex="-1">You must be 21 or older to enter. Come back when you're of age.</p>
    </div>
    <div class="gate__step" data-step="market" hidden>
      <span class="label gold">Choose Your Market</span>
      <h2 class="gate__q display">Where are you shopping?</h2>
      <div class="gate__mkts">
        <button type="button" class="gate__mkt" data-gate-market="dc">${icon('dome')}<b>Washington, D.C.</b><span class="label">${plural(shops.dc.length, 'partner shop')}</span></button>
        <button type="button" class="gate__mkt" data-gate-market="wv">${icon('mountain')}<b>West Virginia</b><span class="label">${plural(shops.wv.length, 'partner shop')}</span></button>
      </div>
      <p class="gate__note">You can change this anytime from the menu.</p>
    </div>
    <div class="gate__step" data-step="intent" hidden>
      <span class="label gold" data-gate-mktlabel>Washington, D.C.</span>
      <h2 class="gate__q display">Where to first?</h2>
      <div class="gate__intents">
        <a class="gate__intent" href="${url('/drop/')}" data-gate-go>${icon('calendar')}<b>Track the Drop</b><span>This week's strains and the countdown to the next.</span></a>
        <a class="gate__intent" href="${url('/locator')}" data-gate-go>${icon('pin')}<b>Find a Shop</b><span>Partner shops near you, with their menus.</span></a>
        <a class="gate__intent" href="${url('/genetics')}" data-gate-go>${icon('dna')}<b>Explore Genetics</b><span>The library, the archive, the hunt.</span></a>
      </div>
      <button type="button" class="link-arrow gate__stay" data-gate-stay>Stay on this page ${icon('arrow')}</button>
    </div>
    <p class="gate__legal">Please enjoy responsibly. Keep out of reach of children and pets.</p>
  </div>
</div>`;
}

function dropBar() {
  return `<aside class="dbar" data-dbar aria-label="Drop bar" hidden>
  <div class="dbar__in glass">
    <button type="button" class="dbar__mkt" data-toggle-market aria-label="Switch market between D.C. and West Virginia">
      <span class="dbar__badge" aria-hidden="true"><span data-mkt-ui>DC</span></span>
      <span class="dbar__txt"><small>Next drop</small><b class="num" data-countdown data-mkt-countdown>Wednesday</b></span>
    </button>
    <span class="dbar__now"><small data-dbar-label>This week</small><b data-dbar-drop>${esc(drop.dc.families.map((f) => f.name).join(' · '))}</b></span>
    <div class="dbar__acts">
      <a class="dbar__ic" href="${url('/locator')}">${icon('pin')}<span>Find a Shop</span></a>
      <a class="btn btn--foil btn--sm dbar__cta" href="${url('/drop/')}">Track Latest Drop</a>
    </div>
    <button type="button" class="dbar__x" data-dbar-close aria-label="Hide the drop bar">${icon('close')}</button>
  </div>
</aside>`;
}

function wtbSheet() {
  return `<div class="sheet" data-wtb-sheet hidden>
  <div class="sheet__scrim" data-wtb-close></div>
  <section class="sheet__panel" role="dialog" aria-modal="true" aria-labelledby="wtb-h">
    <header class="sheet__head">
      <div>
        <span class="label gold">Where to buy</span>
        <h2 class="sheet__h display" id="wtb-h" data-wtb-name>AltSol</h2>
        <p class="sheet__sub" data-wtb-sub></p>
      </div>
      <button type="button" class="sheet__x" data-wtb-close aria-label="Close">${icon('close')}</button>
    </header>
    <div class="sheet__tools">
      <div class="mkt mkt--sheet" role="group" aria-label="Market">
        <button type="button" class="mkt__btn" data-set-market="dc" aria-pressed="true">D.C.</button>
        <button type="button" class="mkt__btn" data-set-market="wv" aria-pressed="false">West Virginia</button>
        <span class="mkt__thumb" aria-hidden="true"></span>
      </div>
      <label class="sheet__search">${icon('search')}<span class="sr-only">Search shops</span><input class="input" type="search" placeholder="Search shops or towns" data-wtb-q></label>
      <button type="button" class="btn btn--quiet btn--sm" data-wtb-near>${icon('target')} Near me</button>
    </div>
    <div class="sheet__avail"><b>${esc(brand.availability.flag)}</b> ${esc(brand.availability.body)}</div>
    <div class="sheet__list" data-wtb-list aria-live="polite"><p class="muted">Loading partner shops…</p></div>
  </section>
</div>`;
}

function footer(p = {}) {
  const signup = p.path === '/signup' || p.path === '/signupwv';
  return `<footer class="ftr" data-ftr>
  <div class="ftr__seam" aria-hidden="true">${waves({ cls: 'waves ftr__waves', lines: 12, h: 140 })}</div>
  <div class="ftr__cta wrap"${signup ? ' hidden' : ''}>
    <div>
      <span class="kicker">Drop emails</span>
      <h2 class="d-l">Never miss a drop.</h2>
      <p class="lead">We drop new strains every week. 21+ only.</p>
    </div>
    <div class="actions">
      <a class="btn btn--foil" href="${url('/signup')}" data-magnetic>Join the drop list</a>
      <a class="btn btn--ghost" href="${url('/locator')}">Find a Shop</a>
    </div>
  </div>
  <div class="ftr__grid wrap">
    <div class="ftr__brand">
      <a href="${url('/')}" class="fx-foil ftr__logo" aria-label="AltSol home">${logo()}</a>
      <p class="label ftr__pos">${esc(brand.positioning)}</p>
      <a class="ftr__award" href="https://nuggmd.com/the-2025-nuggmd-patients-choice-awards" target="_blank" rel="noopener"><img src="${asset('img/brand/nuggmd-2025.webp')}" alt="NuggMD 2025 Patients’ Choice Award Winner" width="604" height="331" loading="lazy"></a>
      <a class="ftr__ig" href="${brand.instagram.url}" target="_blank" rel="noopener noreferrer">${icon('insta')}<span>${esc(brand.instagram.handle)}</span></a>
    </div>
    ${footerCols.map((c) => `<details class="ftr__col" open><summary class="label">${esc(c.h)}</summary><ul role="list">${c.links.map(([l, h]) => `<li><a href="${url(h)}">${esc(l)}</a></li>`).join('')}</ul></details>`).join('')}
  </div>
  <div class="ftr__night" aria-hidden="true">
    <canvas class="motes motes--back" data-motes="back"></canvas>
    <div class="fog fog--a"></div>
    ${skyline({ cls: 'skyline ftr__sky' })}
    <div class="fog fog--b"></div>
    <canvas class="motes motes--front" data-motes="front"></canvas>
  </div>
  <div class="ftr__legal wrap">
    <p class="ftr__comply">${esc(brand.compliance)}</p>
    <p class="ftr__fine"><span>${esc(brand.liveLegal)}</span><span><a href="${url('/privacy')}">Privacy</a> · <a href="${url('/sitemap/')}">Site map</a> · <a href="${url('/contact')}">Contact</a></span></p>
    <p class="ftr__preview">Design concept preview, not the official AltSol website. Strain photos, the jar and the marks are AltSol's own; scene and still-life images are AI-generated mood images. Shop lists come from AltSol's live locator, week of ${esc(drop.dc.weekOf)}.</p>
  </div>
</footer>`;
}

// ---- seamless sections: weave a dynamic divider between consecutive top-level <section>s of every page ----
// Depth-aware tag walk (comments, script and style blocks skipped whole); a malformed page is returned unchanged.
// No divider next to an existing seam, or before a section marked data-noseam. Three styles take turns:
// a drawn gold hairline with a travelling glint, the guilloche wave (draws in, light wipe), and drifting fog.
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const DIVIDERS = [
  () => '<div class="seam seam--hair" data-seam aria-hidden="true"><span class="seam__glow"></span><span class="seam__line"></span><span class="seam__bead"></span></div>',
  () => `<div class="seam" data-seam aria-hidden="true">${waves({ cls: 'waves seam__waves', lines: 9, h: 90, amp: 20 })}</div>`,
  () => '<div class="seam seam--fog" data-seam aria-hidden="true"><span></span><span></span></div>',
];
export function weave(html) {
  const re = /<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w:-]*)\b(?:"[^"]*"|'[^']*'|[^'">])*?(\/?)>/g;
  let depth = 0, m, cur = null; const top = [];
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<!--') || m[1]) continue;
    const closing = m[2] === '/', tag = m[3].toLowerCase();
    if (closing) { depth--; if (depth < 0) return html; if (depth === 0 && cur) { cur.end = re.lastIndex; top.push(cur); cur = null; } continue; }
    if (m[4] === '/' || VOID.has(tag)) continue;
    if (depth === 0) cur = { tag, open: m[0] };
    depth++;
  }
  if (depth !== 0) return html;
  const isSeam = (e) => /class="[^"]*\bseam\b/.test(e.open);
  let out = '', last = 0, k = 0;
  for (let i = 0; i < top.length - 1; i++) {
    const a = top[i], b = top[i + 1];
    if (a.tag === 'section' && b.tag === 'section' && !isSeam(a) && !isSeam(b) && !/data-noseam/.test(b.open)) {
      out += html.slice(last, a.end) + '\n' + DIVIDERS[k++ % DIVIDERS.length]() + '\n'; last = a.end;
    }
  }
  return out + html.slice(last);
}

// p: { path, title, description, main, section?, heroOver?, crumbs?, jsonld?, ogImage?, bodyClass?, canonical? }
export function page(p) {
  const canonical = p.canonical || ORIGIN + (p.path === '/' ? '/' : p.path.replace(/\/$/, p.path.endsWith('/') && p.path.length > 1 ? '/' : ''));
  const ld = [{ '@context': 'https://schema.org', '@type': 'Organization', name: 'AltSol', alternateName: 'Alternative Solutions', url: ORIGIN + '/', logo: ORIGIN + '/logo/script-logo.svg', slogan: brand.tagline, foundingDate: '2015', sameAs: [brand.instagram.url] }, ...(p.jsonld || [])];
  if (p.crumbs && p.crumbs.length) ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...p.crumbs].map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + (href || p.path) })) });
  const og = p.ogImage || 'img/gen/stage-flower-1600.webp';
  return `<!doctype html>
<html lang="en" data-mkt="dc">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${isPreview() ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website"><meta property="og:site_name" content="AltSol"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:image" content="${esc(asset(og))}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${asset('img/brand/as-monogram.svg')}" type="image/svg+xml">
<link rel="preload" href="${asset('fonts/archivo-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${asset('fonts/JetBrainsMono-700.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('css/site.css')}">
<script>document.documentElement.classList.add('js');try{var m=(location.search.match(/[?&]market=(dc|wv)/)||[])[1]||localStorage.getItem('altsol.market');if(m==='dc'||m==='wv')document.documentElement.dataset.mkt=m;var a=localStorage.getItem('altsol.age21');if(a&&Date.now()-(+a)<2592000000)document.documentElement.classList.add('age-ok');}catch(e){}window.ALTSOL={base:${JSON.stringify(base())}};</script>
<script defer src="${asset('js/site.js')}"></script>
<script defer src="${asset('js/fx.js')}"></script>
${(p.scripts || []).map((s) => `<script defer src="${asset('js/' + s)}"></script>`).join('\n')}
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body class="${esc(p.bodyClass || '')}">
<a class="skip" href="#main">Skip to content</a>
<div class="lamp" aria-hidden="true"></div>
${header(p)}
${drawer()}
<main id="main" tabindex="-1">
${p.crumbs && p.crumbs.length && !p.hideCrumbs ? `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol role="list"><li><a href="${url('/')}">Home</a></li>${p.crumbs.map(([n, h], i) => (i === p.crumbs.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${url(h)}">${esc(n)}</a></li>`)).join('')}</ol></nav>` : ''}
${weave(p.main)}
</main>
${footer(p)}
${dropBar()}
${wtbSheet()}
${gate()}
<script type="application/json" id="drop-data">${JSON.stringify({ dc: { range: drop.dc.range, names: drop.dc.families.map((f) => f.name) }, wv: { range: drop.wv.range, names: drop.wv.families.map((f) => f.name) } })}</script>
</body>
</html>`;
}
