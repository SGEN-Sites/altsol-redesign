// story-faq.mjs: /faq/ (new page) with FAQPage JSON-LD. Answers only from facts: brand (live), the drop windows
// (drop.json, worded by dropWindow), craft 03 (live), the ledger lede (live), the wholesale and signup pages (live),
// facts.warehouse (brief), markets.wv.note (live), brand.merch (live).
import { esc, url, icon } from '../lib/html.mjs';
import { pageHero, faqList } from '../lib/parts.mjs';
import { brand, facts, craft, ledger, markets, timeline } from '../content/site.mjs';
import { dropWindow, ldText, closer } from './story-kit.mjs';

const a = (href, text) => `<a href="${url(href)}">${esc(text)}</a>`;
const ext = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;

export default function build() {
  const dc = dropWindow('dc'), wv = dropWindow('wv');
  const days = (w) => (w.startDay ? `, ${w.startDay} to ${w.endDay}` : '');
  const wvLine = timeline.find((t) => t.mark === 'WV');

  const groups = [
    { id: 'buying', title: 'Buying AltSol', items: [
      ['Where can I buy AltSol?', `<p>Only at licensed partner shops in D.C. and West Virginia. ${a('/locator', 'Find a Shop')} shows the partner shops near you, and every product page lists the shops near you that carry it.</p><p>${esc(brand.locatorAvail.flag)} ${esc(brand.locatorAvail.body)}</p>`],
      ['Does AltSol sell or deliver directly?', `<p>No. AltSol is a cultivator: we grow, and licensed partner shops sell. Buy from a partner shop. Each shop’s own menu shows how it sells.</p><p>${a('/locator', 'Find a Shop near you')}</p>`],
      ['Do I need to be 21?', `<p>Yes. AltSol is for adults 21+. Keep out of reach of children and pets. Please enjoy responsibly.</p>`],
      ['Is there AltSol merch?', `<p>Yes. AltSol merch lives at ${ext(brand.merch, 'altsolmerch.com')}.</p>`],
    ] },
    { id: 'drop', title: 'The weekly drop', items: [
      ['How does the weekly drop work?', `<p>We drop new strains every week. ${a('/drop/', 'The Drop')} shows this week’s strains for your market and the partner shops carrying them.</p><p>Drops can sell out the same day. Call the store before you go.</p>`],
      ['When do the drop windows run?', `<p>It depends on your market. The current windows show D.C. running ${esc(dc.text)}${esc(days(dc))}, and West Virginia running ${esc(wv.text)}${esc(days(wv))}. ${a('/drop/', 'The Drop')} always shows the current window.</p>`],
      ['How do I get the drop emails?', `<p>Join the drop list: we drop new strains every week, 21+ only. ${a('/signup', 'Sign up for drop emails')}. In West Virginia, ${a('/signupwv', 'join the West Virginia list')}.</p>`],
    ] },
    { id: 'wv', title: 'West Virginia', items: [
      ['Is AltSol in West Virginia?', `<p>Yes. AltSol started in D.C. in ${facts.founded}. ${esc(wvLine ? wvLine.body : '')}</p><p>In West Virginia, AltSol is for ${esc(markets.wv.note.replace(/\.$/, ''))}. ${a('/locator/wv/', 'See West Virginia shops')}, or ${a('/signupwv', 'get on the West Virginia list')}.</p>`],
    ] },
    { id: 'craft', title: 'The craft and the genetics', items: [
      ['What does hand-finished mean?', `<p>${esc(craft[2].body)}</p><p>${a('/the-craft/', 'See the craft, stage by stage')}</p>`],
      ['What is the Archive?', `<p>${esc(ledger.lede)}</p><p>${a('/archive', 'Dig the Archive')}</p>`],
      ['Where does AltSol grow?', `<p>In Takoma, D.C. ${esc(facts.warehouse.replace(/^They still grow/, 'We still grow').replace(/ in Takoma\.$/, '.'))}</p><p>${a('/about', 'Take the walk-through')}</p>`],
    ] },
    { id: 'shops', title: 'For shops', items: [
      ['How do I stock AltSol at my shop?', `<p>We work with a network of dispensaries across D.C. If you want to stock the city’s craft standard, tell us about your shop and we’ll reach out.</p><p>${a('/wholesale', 'Apply to carry AltSol')}</p>`],
    ] },
  ];

  const all = groups.flatMap((g) => g.items);
  const jsonld = [{
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: all.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ldText(ans) } })),
  }];

  const hero = pageHero({
    kicker: 'FAQ',
    title: 'Straight answers.',
    lead: `Where to buy, how the drop works, West Virginia, and the craft. Not here? ${a('/contact', 'Ask us')}.`,
  });

  const body = `<section class="band band--tight story-faq" aria-label="Questions and answers">
  <div class="wrap story-faq__grid">
    <nav class="story-faq__nav" aria-label="FAQ topics">
      <p class="label gold">Topics</p>
      <ul role="list">${groups.map((g) => `<li><a href="#${g.id}">${esc(g.title)} <span class="num">${g.items.length}</span></a></li>`).join('')}</ul>
    </nav>
    <div class="story-faq__groups">
      ${groups.map((g) => `<div class="story-faq__grp" id="${g.id}"><h2 class="d-s story-faq__h" data-reveal>${esc(g.title)}</h2>${faqList(g.items)}</div>`).join('')}
    </div>
  </div>
</section>`;

  const close = closer({
    kicker: 'Still looking?',
    title: 'Find it near you.',
    lead: 'Partner shops in D.C. and West Virginia, with their menus.',
    actions: `<a class="btn btn--foil" href="${url('/locator')}" data-magnetic>Find a Shop</a><a class="btn btn--ghost" href="${url('/contact')}">Contact AltSol</a>`,
  });

  return [{
    path: '/faq/',
    title: 'FAQ | Where to Buy, the Weekly Drop, West Virginia | AltSol',
    description: 'Where to buy AltSol, how the weekly drop works, West Virginia, hand-finished flower, the Archive and how to stock AltSol at your shop.',
    section: 'story',
    crumbs: [['FAQ', '/faq/']],
    jsonld,
    main: `${hero}
${body}
${close}`,
  }];
}
