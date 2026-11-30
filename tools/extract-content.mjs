// extract-content.mjs: turn the untouched capture (audit/raw, the evidence) into the build's content files.
//   node tools/extract-content.mjs
// Writes src/content/{strains,ledger,shops,drop}.json. Every value is read from a captured page or from the
// live locator's own JSON; nothing here is typed from memory. Derived fields (nose families, formats) are
// computed from the captured words by the rules below and are marked as derived.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const RAW = path.join(ROOT, 'audit/raw');
const OUT = path.join(ROOT, 'src/content');
fs.mkdirSync(OUT, { recursive: true });

const ent = (s) => String(s || '')
  .replace(/&#39;|&#x27;|&rsquo;|&#8217;/g, '’').replace(/&lsquo;|&#8216;/g, '‘').replace(/&ldquo;|&#8220;/g, '“').replace(/&rdquo;|&#8221;/g, '”')
  .replace(/&quot;/g, '"').replace(/&#38;|&amp;/g, '&').replace(/&middot;/g, '·').replace(/&nbsp;/g, ' ').replace(/&times;/g, '×')
  .replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&hellip;/g, '…');
const text = (s) => ent(String(s || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const read = (f) => fs.readFileSync(path.join(RAW, f), 'utf8');
const meta = (h, sel) => { const m = h.match(new RegExp(`<meta[^>]+(?:name|property)="${sel}"[^>]*content="([^"]*)"`, 'i')) || h.match(new RegExp(`<meta[^>]+content="([^"]*)"[^>]+(?:name|property)="${sel}"`, 'i')); return m ? ent(m[1]) : ''; };
const title = (h) => text((h.match(/<title>([\s\S]*?)<\/title>/i) || [])[1]);

// ---------- rotation (both markets) ----------
const cardsOf = (f) => [...read(f).matchAll(/<a class="gcard[^"]*" href="\/genetic\/([^"]+)"/g)].map((m) => m[1]);
const rotDC = cardsOf('genetics-market-dc.html');
const rotWV = cardsOf('genetics-market-wv.html');

// ---------- archive ----------
const arch = read('archive.html');
const archivePhotographed = [...arch.matchAll(/<a class="acard[^"]*" href="\/genetic\/([^"]+)"/g)].map((m) => m[1]);
const ledger = {};
for (const g of arch.matchAll(/<h3 class="display aledger__letter"[^>]*>([^<]+)<\/h3>([\s\S]*?)(?=<h3 class="display aledger__letter"|<\/main>)/g)) {
  ledger[text(g[1])] = [...g[2].matchAll(/<li class="aledger__item"[^>]*>([\s\S]*?)<\/li>/g)].map((m) => text(m[1]));
}
const archiveHead = { h1: text((arch.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]), lede: text((arch.match(/class="ahead__lede"[^>]*>([\s\S]*?)<\/p>/) || [])[1]), count: text((arch.match(/class="label asect__count"[^>]*>([\s\S]*?)</) || [])[1]) };

// ---------- strain pages ----------
const files = fs.readdirSync(RAW).filter((f) => /^genetic-/.test(f) && !/-market-/.test(f));
const NOSE = {
  gas: /\b(gas|gassy|fuel|diesel|petrol|chem|skunk|skunky|funk|funky|garlic|onion|sour|kush|og)\b/i,
  fruit: /\b(fruit|fruity|berry|berries|citrus|lemon|lime|limeade|orange|tangerine|grape|cherry|mango|melon|cantaloupe|tropical|pineapple|punch|peach|apple|banana|strawberry|blueberry|huckleberry|candy|candied|juice|juicy|zest)\b/i,
  dessert: /\b(dessert|cake|cookie|cookies|dough|cream|creamy|vanilla|mint|minty|cocoa|chocolate|pastry|frosting|sweet|sugar|sugary|gelato|biscuit|biscotti|pie|caramel|candy)\b/i,
  earth: /\b(earth|earthy|pine|piney|wood|woody|cedar|spice|spicy|pepper|peppery|hash|hashy|herbal|soil|incense|sandalwood|forest|resin|resinous)\b/i,
};
const fmt = (slug, name) => (/cart\b/i.test(name) ? 'vape' : /badder|sugar|rosin|sauce|diamonds|wax|shatter/i.test(name) && !/\bx\b/i.test(name) && /^cured /i.test(name) ? 'concentrate' : 'flower');

const strains = [];
for (const f of files) {
  const h = read(f);
  const canon = (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || '';
  const slug = canon.replace(/^https?:\/\/[^/]+\/genetic\//, '').replace(/[?#].*$/, '') || f.replace(/^genetic-|\.html$/g, '');
  const sd = h.slice(h.indexOf('class="container sd"'), h.indexOf('sd__more') > 0 ? h.indexOf('sd__more') : undefined);
  const name = text((sd.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]);
  const type = text((sd.match(/class="label sd__type"[^>]*>([\s\S]*?)</) || [])[1]) || null;
  const badges = [...sd.matchAll(/class="label sd__(?:badge|flag|tag|status)[^"]*"[^>]*>([\s\S]*?)</g)].map((m) => text(m[1]));
  const status = /From the archive/.test(text(sd.slice(0, sd.indexOf('<h1')))) ? 'archive' : /Coming soon/.test(text(sd.slice(0, sd.indexOf('<h1')))) ? 'coming-soon' : null;
  const lead = text((sd.match(/<p[^>]*class="sd__lead"[^>]*>([\s\S]*?)<\/p>/) || [])[1]);
  const specs = {}; for (const m of sd.matchAll(/<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/g)) specs[text(m[1])] = text(m[2]);
  const hero = ent((sd.match(/<img[^>]+id="sd-hero"[^>]+src="([^"]+)"/) || sd.match(/<img[^>]+src="([^"]+)"[^>]+id="sd-hero"/) || [])[1] || '');
  const thumbs = [...sd.matchAll(/class="sd__thumb[^"]*"[^>]*data-src="([^"]+)"/g)].map((m) => ent(m[1]));
  const gallery = [...new Set([hero, ...thumbs].filter(Boolean))];
  const avail = text((h.match(/class="avail__body"[^>]*>([\s\S]*?)</) || [])[1]);
  const shopsH = text((h.match(/class="label sd__shops-h"[^>]*>([\s\S]*?)</) || [])[1]);
  const shopNames = [...h.matchAll(/class="shoprow__name"[^>]*>([\s\S]*?)</g)].map((m) => text(m[1]));
  const more = [...h.matchAll(/<a class="morecard" href="\/genetic\/([^"]+)"/g)].map((m) => m[1]);
  // nose families: scored from the captured tasting words only (the parents' names in an "A x B" cross are removed
  // first), earlier words weigh more; the top family plus any family scoring at least 70% of it, two at most.
  const tasting = `${specs['The Nose'] || ''} ${lead}`.replace(/(?:[A-Z0-9(][\w'’.#()-]*\s?){1,4}(?:\s?x\s(?:[A-Z0-9(][\w'’.#()-]*\s?){1,4})+/g, ' ');
  const tokens = tasting.toLowerCase().match(/[a-z’']+/g) || [];
  const score = {}; tokens.forEach((t, i) => { for (const [k, re] of Object.entries(NOSE)) if (re.test(t)) score[k] = (score[k] || 0) + 1 / (1 + i / 12); });
  const ranked = Object.entries(score).sort((a, b) => b[1] - a[1]);
  const nose = ranked.filter(([, v], i) => i === 0 || (i === 1 && v >= ranked[0][1] * 0.7)).map(([k]) => k);
  // lineage: the spec when given, else the "A x B" cross named in the captured description
  let lineage = specs.Lineage || null, lineageSrc = lineage ? 'spec' : null;
  if (!lineage) { const m = lead.match(/(?:this|a|an)\s+((?:[A-Z0-9][\w'’.#-]*\s?){1,4}(?:\s?x\s(?:[A-Z0-9(][\w'’.#()-]*\s?){1,4})+)\s+(?:cross|hybrid|indica|sativa)/); if (m) { lineage = m[1].trim(); lineageSrc = 'description'; } }
  strains.push({
    slug, name, type, status, lead, lineage, lineageSrc, nose: specs['The Nose'] || null, noseFamilies: nose,
    format: fmt(slug, name), specs, gallery, availability: avail || null,
    dropShops: shopNames.length ? { heading: shopsH, shops: shopNames } : null,
    more, rotation: { dc: rotDC.includes(slug), wv: rotWV.includes(slug) }, archivePhotographed: archivePhotographed.includes(slug),
    seo: { title: title(h), description: meta(h, 'description'), canonical: canon, ogImage: meta(h, 'og:image') },
    source: `audit/raw/${f}`,
  });
}
strains.sort((a, b) => a.name.localeCompare(b.name));

// ---------- shops + drop (the live locator's own JSON, both markets) ----------
const loc = JSON.parse(fs.readFileSync(path.join(ROOT, 'audit/data/locator-data.json'), 'utf8'));
const menus = fs.existsSync(path.join(ROOT, 'audit/data/shop-menus.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'audit/data/shop-menus.json'), 'utf8')) : {};
const WV_CITIES = ['Charles Town', 'White Hall', 'St. Albans', 'Barboursville', 'Wheeling', 'Beckley', 'Dunbar', 'Huntington', 'Martinsburg', 'Morgantown', 'Parkersburg', 'Charleston', 'Weirton', 'Belle', 'Hurricane', 'Milton', 'Weston', 'Buckhannon', 'Clarksburg', 'Westover', 'Bluefield', 'Williamstown', 'Elkins', 'Lewisburg', 'Princeton', 'Stollings', 'Summersville', 'Fairmont', 'Bridgeport', 'Romney', 'Kingwood', 'Cross Lanes', 'Kanawha City', 'South Charleston', 'Ranson', 'Kearneysville', 'Shepherdstown', 'Logan', 'Oak Hill', 'Ripley', 'Point Pleasant', 'Keyser', 'Moorefield', 'Philippi', 'Grafton', 'Ravenswood', 'Spencer', 'Nitro', 'Teays Valley', 'Vienna', 'Bethlehem', 'New Martinsville', 'Elkview', 'Mullens', 'Welch', 'Madison', 'Chapmanville', 'Inwood', 'Hedgesville', 'Petersburg', 'Sutton', 'Glenville', 'Ronceverte', 'Fayetteville'];
const cityOf = (addr, mk) => {
  if (mk === 'dc') return 'Washington';
  const a = String(addr).replace(/"/g, '');
  const hits = WV_CITIES.filter((c) => new RegExp(`\\b${c.replace('.', '\\.')}\\b`, 'i').test(a)).sort((x, y) => a.toLowerCase().lastIndexOf(y.toLowerCase()) - a.toLowerCase().lastIndexOf(x.toLowerCase()) || y.length - x.length);
  if (hits.length) return hits[0];
  const m = a.match(/,\s*([A-Za-z .'-]+?),?\s+(?:WV|West Virginia)\b/); return m ? m[1].trim() : '';
};
const quadrant = (addr) => (String(addr).match(/\b(NW|NE|SE|SW)\b/) || [])[1] || null;
const shops = { dc: [], wv: [] };
for (const mk of ['dc', 'wv']) {
  const seen = new Set(); const d = loc[mk];
  const carryMap = new Map((d.retailers || []).map((r) => [r.slug, r]));
  for (const s of [...(d.allStores || [])]) {
    if (seen.has(s.slug)) continue; seen.add(s.slug);
    const r = carryMap.get(s.slug) || s; const m = menus[s.slug] || {};
    let menuUrl = m.menuUrl || null;
    try { if (menuUrl && new URL(menuUrl).hostname.split('.').slice(-2).join('.') !== new URL(s.website).hostname.split('.').slice(-2).join('.') && !/dutchie|iheartjane|jane|weedmaps|leafly|dispensary\.shop|sweed|treez|meadow|blaze/.test(menuUrl)) menuUrl = null; } catch { menuUrl = null; }
    shops[mk].push({
      slug: s.slug, name: ent(s.name), address: ent(s.address), city: cityOf(s.address, mk), quadrant: mk === 'dc' ? quadrant(s.address) : null,
      hood: ent(s.hood || ''), phone: s.phone || '', website: s.website || '', menuUrl, hours: ent(s.hours || ''),
      lat: s.lat, lng: s.lng, carries: r.carries || [], carriesDrop: !!r.carriesDrop,
    });
  }
  shops[mk].sort((a, b) => (b.carriesDrop - a.carriesDrop) || a.name.localeCompare(b.name));
}
const stamp = (f) => { const h = read(f); return [...h.matchAll(/class="drop__stamp-[lr]"[^>]*>([^<]*)</g)].map((m) => ent(m[1])); };
const drop = {};
for (const [mk, f] of [['dc', 'market-dc.html'], ['wv', 'market-wv.html']]) {
  const d = loc[mk];
  drop[mk] = {
    market: mk, label: stamp(f)[0], range: stamp(f)[1], weekOf: d.preview && d.preview.weekOf,
    products: (d.products || []).map((p) => ({ id: p.id, name: ent(p.name), strainSlug: p.strainSlug, format: p.format, size: p.size || '', image: p.imageUrl || p.image, storeIds: p.storeIds || [] })),
    families: (d.families || []).map((fam) => ({ name: ent(fam.name), format: fam.format, image: fam.image, members: fam.members })),
    source: `audit/raw/locator${mk === 'wv' ? '-market-wv' : ''}.html #loc-data`,
  };
}
fs.writeFileSync(path.join(OUT, 'strains.json'), JSON.stringify(strains, null, 1));
fs.writeFileSync(path.join(OUT, 'ledger.json'), JSON.stringify({ ...archiveHead, photographed: archivePhotographed, letters: ledger, total: Object.values(ledger).reduce((n, a) => n + a.length, 0) }, null, 1));
fs.writeFileSync(path.join(OUT, 'shops.json'), JSON.stringify(shops, null, 1));
fs.writeFileSync(path.join(OUT, 'drop.json'), JSON.stringify(drop, null, 1));
const byFmt = strains.reduce((o, s) => ((o[s.format] = (o[s.format] || 0) + 1), o), {});
console.log(`strains ${strains.length} (rotation dc ${rotDC.length}, wv ${rotWV.length}; archive photographed ${archivePhotographed.length}); formats ${JSON.stringify(byFmt)}`);
console.log(`ledger ${Object.values(ledger).reduce((n, a) => n + a.length, 0)} names; shops dc ${shops.dc.length} (${shops.dc.filter((s) => s.menuUrl).length} menus), wv ${shops.wv.length} (${shops.wv.filter((s) => s.menuUrl).length} menus)`);
console.log(`drop dc ${drop.dc.range} ${drop.dc.products.map((p) => p.name + ' ' + p.size).join(', ')}; wv ${drop.wv.range} ${drop.wv.products.map((p) => p.name + ' ' + p.size).join(', ')}`);
const noLead = strains.filter((s) => !s.lead).length, noType = strains.filter((s) => !s.type).length, noImg = strains.filter((s) => !s.gallery.length).length;
const nf = { gas: 0, fruit: 0, dessert: 0, earth: 0 }; strains.filter((s) => s.rotation.dc || s.rotation.wv).forEach((s) => s.noseFamilies.forEach((k) => nf[k]++));
console.log(`no lead ${noLead}, no type ${noType}, no image ${noImg}; rotation nose families ${JSON.stringify(nf)}; lineage from description ${strains.filter((s) => s.lineageSrc === 'description').length}`);
