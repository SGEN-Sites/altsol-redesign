// site.mjs: AltSol's facts and words for the build.
// Sources: "live" = captured from altsol.co (audit/raw, 2026-12-01); "brief" = the operator's brief for this pitch;
// "book" = AltSol's brand book (the owner's artifact); "press" = the outlet's own published headline.
// New words written for this redesign are neutral glue (labels, buttons, section names) unless marked "new copy".
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const J = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
export const strains = J('strains.json');
export const ledger = J('ledger.json');
export const shops = J('shops.json');
export const drop = J('drop.json');
export const media = J('media.json');

export const brand = {
  name: 'AltSol',
  legal: 'AltSol, LLC',
  long: 'Alternative Solutions',
  tagline: "DC's Genetic Authority",                       // live
  positioning: "DC's Genetic Authority · Est. 2015",       // live footer
  h1: "AltSol: D.C.'s Genetic Authority. Cultivator-first craft cannabis since 2015.", // live (home H1)
  heroLead: 'We are',                                       // live hero statement
  heroWords: ['a Cultivator.', 'a Community.', 'a Genetics House.', "D.C.'s Favorite Brand."], // live word roller
  seals: ['Hand-Finished', 'Est. 2015', 'Small Batch'],    // live (About)
  lines: {                                                  // book: "lines to reuse, not rewrite"
    friends: 'Built by friends. Grown in D.C.',
    flavor: 'Flavor over yield.',
    better: "Bigger isn't the goal. Better is.",
    fluff: "Started in a city that doesn't do fluff.",
  },
  instagram: { handle: '@altsol_dc', url: 'https://instagram.com/altsol_dc' },  // live
  merch: 'https://altsolmerch.com',                         // live
  compliance: 'For adults 21+ · Keep out of reach of children and pets · Please enjoy responsibly.', // brief (every page)
  liveLegal: '© 2026 AltSol, LLC · For adults 21+ · Keep out of reach of children', // live footer
  availability: { flag: 'Availability changes fast!', body: 'Drops can sell out the same day. Check with the store ahead to confirm stock before you make the trip.' }, // live strain page
  locatorAvail: { flag: 'Availability changes fast.', body: 'Drops can sell out the same day. Call the store before you go.' }, // live locator
};

// facts from the brief and the brand book, each kept to what those sources say
export const facts = {
  founded: 2015,
  friends: 'AltSol started with a handful of friends and one shared obsession: the plant.', // live
  medicalOnly: "They got in when D.C. was medical-only and the rest of the city ran on a “gifting” grey market.", // brief
  warehouse: 'They still grow out of a nondescript brick warehouse at the end of an industrial road in Takoma.', // brief
  rooms: ['a mother room', 'flowering rooms', 'a drying room'],  // brief
  running: 100,       // brief: "around 100 strains running at any time"
  hunted: 360,        // brief + live archive: "360 genetics deep"
  shopsAbout: 80,     // brief: "about 80 licensed shops across D.C. and West Virginia" (the live locator lists 139 AltSol stores: see docs/PITCH-NOTES.md)
};

export const values = [ // live, About: "Six things we don't compromise on"
  { n: '01', name: 'Rooted in Community', body: 'Our strength comes from our connections, to each other, our customers, and our community.' },
  { n: '02', name: 'Craft at Every Step', body: 'From genetic preservation to hand-finished buds, every detail reflects our commitment to excellence.' },
  { n: '03', name: 'Transparency Builds Trust', body: 'We openly share our methods, genetics, and quality standards.' },
  { n: '04', name: 'Elevating the Experience', body: 'We curate strains and products that create lasting memories.' },
  { n: '05', name: 'Sustainability in Action', body: 'Respecting the plant means protecting the planet.' },
  { n: '06', name: 'Growth Through Learning', body: 'We constantly innovate, experiment, and refine.' },
];

export const craft = [ // live, About: "The craft"
  { n: '01', title: 'Flavor over yield', body: "We pick the buds with the most terps, even when they come back smaller. Yield's a number. Flavor's the reason people come back.", img: 'bud-1' },
  { n: '02', title: 'A genetics house', body: "Our genetics program runs through hundreds of strains to find the keepers: hidden gems and proven favorites. It's how DC's Genetic Authority stays ahead.", img: 'bud-3' },
  { n: '03', title: 'Hand-finished, always', body: 'Every bud is finished by hand, in its natural form. No shortcuts, no machine cuts. Just the plant, presented right.', img: 'bud-4' },
];

export const mission = [ // live, About: "Our story & mission"
  'AltSol® is a craft cannabis company started in Washington, D.C. in 2015, when we first hit the market, expanding into West Virginia soon after. We are cultivators, innovators, and storytellers, a tight-knit team of friends turned industry leaders, committed to delivering the Mid-Atlantic’s most desired cannabis.',
  'While the science of cultivation can be found in textbooks, our true advantage lies in two irreplaceable elements: passion and perseverance. Each member of our team brings decades of experience, a love for the plant, and a relentless drive to improve ourselves and our garden.',
  'We prioritize flavor and experience over yield, selecting the terpiest, most flavorful buds even if they produce smaller harvests. Our genetics program explores hundreds of potential strains to uncover hidden gems, while still producing proven commercial champions. Every bud is hand-finished and presented in its natural form, honoring the individuality of each plant.',
];

export const timeline = [ // live rows + brief milestones
  { mark: '2015', tag: 'Day one', body: "2015 is when we first hit the market. First sale, first customers, D.C. Grown Since 2015. That's not a slogan. That's when the doors opened.", src: 'live' },
  { mark: 'Med', tag: 'The medical years', body: 'D.C. was medical-only. Licensed cultivation, while the rest of the city ran on a “gifting” grey market.', src: 'brief' },
  { mark: 'WV', tag: 'The expansion', body: 'Soon after, we took the same standards into West Virginia. Same genetics program, same hand-finished process, same drive. Bigger footprint, nothing watered down.', src: 'live' },
  { mark: '360+', tag: 'The archive', body: 'Every strain we’ve ever run, 360 genetics deep. Retired, rotated out, or resting. Some of them come back.', src: 'live (Archive)' },
];

export const press = [
  { outlet: 'NuggMD', title: '2025 NuggMD Patients’ Choice Award', kind: 'Award', year: 2025, url: 'https://nuggmd.com/the-2025-nuggmd-patients-choice-awards', src: 'live footer badge' },
  { outlet: 'WTOP · Matt About Town', title: 'DC’s marijuana market is changing. Some cultivators are seizing the moment', kind: 'Feature', year: 2025, url: 'https://wtop.com/matt-about-town/2025/09/matt-about-town-dc-marijuana-alt-sol-cannabis/', src: 'press (published headline)' },
  { outlet: 'Bisnow', title: 'Real Estate Squeeze Threatens D.C.’s Growing Legal Cannabis Market', kind: 'Report', year: 2025, url: 'https://www.bisnow.com/washington-dc/news/cannabis/behind-the-real-estate-struggle-to-supply-dcs-newly-regulated-cannabis-market-130507', src: 'press (published headline)' },
];

export const markets = {
  dc: { id: 'dc', label: 'D.C.', ui: 'DC', name: 'Washington, D.C.', long: 'Washington, D.C.', note: '' },
  wv: { id: 'wv', label: 'West Virginia', ui: 'WV', name: 'West Virginia', long: 'West Virginia', note: 'WV medical cannabis patients.' }, // live (signupwv)
};

// shop formats that have AltSol products on the live site. Pre-rolls, edibles, tinctures and topicals have none
// there, so they get no category page (no empty shelves): see docs/PITCH-NOTES.md
export const formats = [
  { id: 'flower', label: 'Flower', plural: 'Flower', icon: 'jar', path: '/shop/flower/', blurb: 'Hand-finished buds from the current rotation, in jars.' },
  { id: 'vape', label: 'Vapes', plural: 'Vapes', icon: 'vape', path: '/shop/vapes/', blurb: 'Live resin, in a cart.' },
  { id: 'concentrate', label: 'Concentrates', plural: 'Concentrates', icon: 'flask', path: '/shop/concentrates/', blurb: 'Cured badder and cured sugar, small batch.' },
];

export const noses = [
  { id: 'gas', label: 'Gas', path: '/shop/nose/gas/', img: 'nose-gas', line: 'Fuel, chem, skunk and funk.', words: 'gas · fuel · diesel · chem · skunk' },
  { id: 'fruit', label: 'Fruit', path: '/shop/nose/fruit/', img: 'nose-fruit', line: 'Citrus, berry, grape and candy.', words: 'citrus · berry · grape · tropical' },
  { id: 'dessert', label: 'Dessert', path: '/shop/nose/dessert/', img: 'nose-dessert', line: 'Cake, cream, cookie and mint.', words: 'cake · cream · cookie · mint · cocoa' },
  { id: 'earth', label: 'Earth & Pine', path: '/shop/nose/earth-pine/', img: 'nose-earth', line: 'Pine, wood, spice and hash.', words: 'pine · wood · earth · spice · hash' },
];

// primary navigation (labels are glue; every target is a page that exists in this build)
export const nav = [
  { label: 'Shop', path: '/shop/', mega: 'shop' },
  { label: 'Genetics', path: '/genetics', mega: 'genetics' },
  { label: 'The Drop', path: '/drop/' },
  { label: 'Our Story', path: '/about', mega: 'story' },
  { label: 'Find a Shop', path: '/locator' },
];

export const footerCols = [
  { h: 'Shop', links: [['All AltSol products', '/shop/'], ['Flower', '/shop/flower/'], ['Vapes', '/shop/vapes/'], ['Concentrates', '/shop/concentrates/'], ['Shop by nose', '/shop/#nose'], ['This week’s drop', '/drop/']] },
  { h: 'Genetics', links: [['The Library', '/genetics'], ['The Archive', '/archive'], ['The Hunt', '/the-hunt/'], ['Learn', '/learn/'], ['Journal', '/journal/']] },
  { h: 'AltSol', links: [['Our Story', '/about'], ['The Craft', '/the-craft/'], ['Press', '/press/'], ['FAQ', '/faq/'], ['Merch', '/merch/']] },
  { h: 'Find us', links: [['Find a Shop', '/locator'], ['D.C. shops', '/locator/dc/'], ['West Virginia shops', '/locator/wv/'], ['Wholesale', '/wholesale'], ['Contact', '/contact'], ['Drop emails', '/signup']] },
];

// the next weekly drop: inferred from the live drop windows (D.C. "Nov 25 – Dec 1" starts on a Wednesday,
// W.Va. "Nov 27 – Dec 3" on a Friday). Day and hour are to be confirmed by AltSol (docs/PITCH-NOTES.md).
export const dropRhythm = { dc: { weekday: 3, hourET: 0, label: 'Wednesdays' }, wv: { weekday: 5, hourET: 0, label: 'Fridays' } };
