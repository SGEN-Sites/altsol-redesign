// build.mjs: render every page module in src/pages into a static site. Node builtins only.
//   node src/build.mjs [--out dist] [--base /] [--preview]
// Each src/pages/*.mjs default-exports build(ctx) -> [{ path, title, description, main, ...page options }].
// "/genetics" is written as genetics.html and "/drop/" as drop/index.html, so the live site's URLs keep working.
import fs from 'node:fs';
import path from 'node:path';
import { setBase, setPreview, url, base } from './lib/html.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i > -1 ? args[i + 1] : d; };
const OUT = path.resolve(ROOT, opt('--out', 'dist'));
const PREVIEW = args.includes('--preview');
setBase(opt('--base', '/')); setPreview(PREVIEW);
const ONLY = (opt('--only', '') || '').split(',').filter(Boolean);
const t0 = Date.now();

const { page } = await import('./lib/layout.mjs');
const site = await import('./content/site.mjs');

// clean output (keep nothing stale)
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// ---- assets ----
const copyDir = (s, d) => { fs.mkdirSync(d, { recursive: true }); for (const f of fs.readdirSync(s)) { if (f === '.DS_Store' || f === 'PROVENANCE.json') continue; const a = path.join(s, f), b = path.join(d, f); fs.statSync(a).isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b); } };
copyDir(path.join(ROOT, 'src/assets'), path.join(OUT, 'assets'));
fs.copyFileSync(path.join(ROOT, 'src/assets/img/gen/PROVENANCE.json'), path.join(OUT, 'assets/img/gen/provenance.json'));
const css = fs.readdirSync(path.join(ROOT, 'src/styles')).filter((f) => f.endsWith('.css')).sort()
  .map((f) => `/* ${f} */\n` + fs.readFileSync(path.join(ROOT, 'src/styles', f), 'utf8')).join('\n');
fs.mkdirSync(path.join(OUT, 'assets/css'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/css/site.css'), css.replace(/\n{2,}/g, '\n'));
fs.mkdirSync(path.join(OUT, 'assets/js'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'src/scripts'))) if (f.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'src/scripts', f), path.join(OUT, 'assets/js', f));

// shop data for the "where to buy" sheet and the locator (one file, fetched once)
const pack = (s) => ({ s: s.slug, n: s.name, a: s.address, c: s.city, q: s.quadrant || '', h: s.hood || '', p: s.phone || '', w: s.website || '', m: s.menuUrl || '', la: s.lat, ln: s.lng, k: s.carries, d: s.carriesDrop ? 1 : 0, hr: s.hours || '' });
const products = {}; for (const mk of ['dc', 'wv']) for (const p of site.drop[mk].products) products[p.id] = { n: p.name, z: p.size, f: p.format, slug: p.strainSlug, mk };
fs.mkdirSync(path.join(OUT, 'assets/data'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/data/shops.json'), JSON.stringify({ weekOf: { dc: site.drop.dc.weekOf, wv: site.drop.wv.weekOf }, range: { dc: site.drop.dc.range, wv: site.drop.wv.range }, dc: site.shops.dc.map(pack), wv: site.shops.wv.map(pack), products, rhythm: site.dropRhythm }));

// ---- pages ----
const pagesDir = path.join(ROOT, 'src/pages');
const mods = fs.readdirSync(pagesDir).filter((f) => f.endsWith('.mjs') && !f.startsWith('_')).sort();
const written = []; const seen = new Map(); const problems = [];
for (const f of mods) {
  if (ONLY.length && !ONLY.includes(f.replace(/\.mjs$/, ''))) continue;
  let list;
  try { const mod = await import(path.join(pagesDir, f)); list = await mod.default({ site }); }
  catch (e) { problems.push(`${f}: ${e.stack || e.message}`); continue; }
  for (const p of list) {
    if (seen.has(p.path)) { problems.push(`${f}: duplicate path ${p.path} (also in ${seen.get(p.path)})`); continue; }
    seen.set(p.path, f);
    const rel = p.path === '/' ? 'index.html' : p.path.endsWith('/') ? p.path.slice(1) + 'index.html' : p.path.slice(1) + '.html';
    const file = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, p.raw ? p.raw : page(p));
    written.push({ path: p.path, file: rel, title: p.title, changefreq: p.changefreq });
  }
}

// ---- the HTML site map (MAIN): every page this build wrote, grouped ----
if (!ONLY.length || ONLY.includes('sitemap')) {
  const { esc } = await import('./lib/html.mjs');
  const groups = [
    ['Shop', (p) => p === '/shop/' || p.startsWith('/shop/') || p === '/drop/'],
    ['Genetics', (p) => p === '/genetics' || p === '/archive' || p === '/the-hunt/' || p === '/learn/' || p.startsWith('/learn/')],
    ['Strain specimen sheets', (p) => p.startsWith('/genetic/')],
    ['Our story', (p) => ['/about', '/the-craft/', '/press/', '/faq/'].includes(p) || p.startsWith('/journal/')],
    ['Find a shop', (p) => p === '/locator' || (p.startsWith('/locator/') && !p.includes('/shop/'))],
    ['Partner shops', (p) => p.startsWith('/locator/') && p.includes('/shop/')],
    ['AltSol', (p) => ['/', '/wholesale', '/contact', '/signup', '/signupwv', '/privacy', '/merch/'].includes(p)],
  ];
  const listed = written.filter((w) => w.path !== '/404');
  const main = `<section class="phero phero--left" style="min-height:0"><div class="wrap phero__in"><span class="kicker">Site map</span><h1 class="d-xl">Every page.</h1><p class="lead">${listed.length + 1} pages: the library, every specimen sheet, every partner shop and the story behind them.</p></div></section>
<section class="band band--tight"><div class="wrap smap">${groups.map(([h, fn]) => { const items = listed.filter((w) => fn(w.path)); return items.length ? `<div class="smap__grp"><h2 class="label gold">${esc(h)} <span class="num">${items.length}</span></h2><ul role="list">${items.map((w) => `<li><a href="${url(w.path)}">${esc(String(w.title || w.path).replace(/ \| AltSol.*$/, '').replace(/^AltSol \| /, ''))}</a></li>`).join('')}</ul></div>` : ''; }).join('')}</div></section>`;
  const p = { path: '/sitemap/', title: 'Site map | AltSol', description: 'Every page on AltSol: shop, genetics, specimen sheets, partner shops and our story.', crumbs: [['Site map', '/sitemap/']], main };
  fs.mkdirSync(path.join(OUT, 'sitemap'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'sitemap/index.html'), page(p));
  written.push({ path: '/sitemap/', file: 'sitemap/index.html', title: p.title });
}

// ---- robots, sitemap, .nojekyll ----
const ORIGIN = 'https://www.altsol.co';
fs.writeFileSync(path.join(OUT, 'robots.txt'), PREVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${written.filter((w) => w.path !== '/404').map((w) => `<url><loc>${ORIGIN}${w.path}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.writeFileSync(path.join(OUT, 'pages.json'), JSON.stringify(written.map((w) => ({ path: w.path, file: w.file, title: w.title })), null, 1));

if (problems.length) { console.error('BUILD PROBLEMS:\n' + problems.join('\n')); }
console.log(`built ${written.length} pages from ${mods.length} modules into ${path.relative(ROOT, OUT) || '.'} (base ${base()}${PREVIEW ? ', preview/noindex' : ''}) in ${Date.now() - t0} ms`);
if (problems.length) process.exit(1);
