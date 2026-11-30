// shops-forms.mjs: /wholesale, /contact, /signup, /signupwv, /privacy.
// Every label, list item, success message and the privacy text are AltSol's live words (audit/raw captures).
// In this preview no form sends: method="dialog" makes a submit a no-op without JS, and shops.js shows the live
// success message plus one line saying nothing was sent. Production keeps the live endpoints (MailerLite for sign-up).
import { esc, url, icon, plural } from '../lib/html.mjs';
import { pageHero, stat } from '../lib/parts.mjs';
import { byMarket } from '../lib/layout.mjs';
import { shops, brand } from '../content/site.mjs';
import { areas } from './shops-kit.mjs';

const PREVIEW = 'Preview: nothing was sent.';
const field = (id, label, input) => `<div class="field"><label for="${id}">${esc(label)}</label>${input}</div>`;
const okBlock = (msg) => `<div class="shp-sent" data-shp-ok tabindex="-1" hidden><p class="shp-sent__ok">${esc(msg)}</p><p class="shp-preview">${esc(PREVIEW)}</p></div>`;
const legal = 'By submitting your email, you agree to receive AltSol drop alert emails for your area. Unsubscribe anytime.';

function wholesale() {
  const benefits = {
    dc: ['New drops every week', 'Budtender incentives + exclusive merch', 'Table toppers + first-time customer offers'],
    wv: ['New drops every week', 'Exclusive merch for your budtenders', 'Table toppers + drop-week marketing kits'],
  };
  const lead = `<span data-mk-only="dc">We work with a network of dispensaries across D.C. If you want to stock the city's craft standard, tell us about your shop and we'll reach out.</span><span data-mk-only="wv">We work with medical dispensaries in West Virginia. Want AltSol on your shelves? Tell us about your shop and we'll reach out.</span>`;
  const main = pageHero({ kicker: 'Wholesale · Apply', title: 'Carry AltSol at your shop.', lead, cls: 'shp-fhero' }) + `
<section class="band band--tight shp-forms" aria-label="Apply to carry AltSol">
  <div class="wrap shp-forms__grid">
    <div class="shp-forms__side">
      ${byMarket((mk) => `<ul role="list" class="shp-perks">${benefits[mk].map((b, i) => `<li data-reveal style="--i:${i}">${icon('spark')}<span>${esc(b)}</span></li>`).join('')}</ul>`)}
      <div class="shp-proof glass" data-reveal>
        <p class="label gold">On AltSol's live store locator</p>
        <div class="stats shp-stats">${stat(shops.dc.length, 'D.C. partner stores')}${stat(shops.wv.length, 'West Virginia partner stores', { i: 1 })}</div>
        <p class="muted">${shops.dc.length + shops.wv.length} AltSol partner stores across ${areas('dc').length} D.C. quadrants and ${areas('wv').length} West Virginia towns.</p>
        <a class="link-arrow" href="${url('/locator')}">See the partner map ${icon('arrow')}</a>
      </div>
    </div>
    <form class="shp-form glass" method="dialog" data-shp-preview="${esc(PREVIEW)}" aria-label="Wholesale application" data-reveal>
      <div class="shp-form__fields">
        <div class="shp-form__row">
          ${field('w-shop', 'Shop name', '<input class="input" id="w-shop" name="shop" required autocomplete="organization">')}
          ${field('w-contact', 'Contact name', '<input class="input" id="w-contact" name="contact" required autocomplete="name">')}
        </div>
        <div class="shp-form__row">
          ${field('w-role', 'Role', '<input class="input" id="w-role" name="role" autocomplete="organization-title">')}
          ${field('w-phone', 'Phone', '<input class="input" id="w-phone" name="phone" type="tel" autocomplete="tel">')}
        </div>
        ${field('w-email', 'Email', '<input class="input" id="w-email" name="email" type="email" required autocomplete="email">')}
        ${field('w-msg', 'Tell us about your shop', '<textarea class="textarea" id="w-msg" name="message" rows="4"></textarea>')}
        <button class="btn btn--foil shp-form__go" type="submit" data-magnetic>Apply to carry AltSol</button>
      </div>
      ${okBlock("✓ Received. Our team will reach out.")}
    </form>
  </div>
</section>`;
  return { path: '/wholesale', title: 'Carry AltSol | Wholesale', description: "Stock AltSol at your dispensary. Apply to carry D.C.'s genetic authority.", section: 'story', crumbs: [['Wholesale', '/wholesale']], main, scripts: ['shops.js'] };
}

function contact() {
  const main = pageHero({ kicker: 'Contact', title: 'Get in touch.', lead: `Questions about our genetics, press, or anything else, we'd like to hear from you. Looking to stock AltSol? <a class="shp-inline" href="${url('/wholesale')}">Apply to carry us ${icon('arrow')}</a>`, cls: 'shp-fhero' }) + `
<section class="band band--tight shp-forms" aria-label="Contact form">
  <div class="wrap shp-forms__grid">
    <div class="shp-forms__side">
      <ul role="list" class="shp-ways">
        <li data-reveal><a href="${esc(brand.instagram.url)}" target="_blank" rel="noopener noreferrer">${icon('insta')}<span><b>Instagram</b><span class="muted">${esc(brand.instagram.handle)}</span></span>${icon('arrow-ne')}</a></li>
        <li data-reveal style="--i:1"><a href="${url('/wholesale')}">${icon('store')}<span><b>Wholesale</b><span class="muted">Carry AltSol at your shop.</span></span>${icon('arrow')}</a></li>
        <li data-reveal style="--i:2"><a href="${url('/locator')}">${icon('pin')}<span><b>Find a Shop</b><span class="muted">Every AltSol partner store, with menus.</span></span>${icon('arrow')}</a></li>
      </ul>
    </div>
    <form class="shp-form glass" method="dialog" data-shp-preview="${esc(PREVIEW)}" aria-label="Contact AltSol" data-reveal>
      <div class="shp-form__fields">
        <div class="shp-form__row">
          ${field('c-name', 'Your name', '<input class="input" id="c-name" name="name" required autocomplete="name">')}
          ${field('c-email', 'Email', '<input class="input" id="c-email" name="email" type="email" required autocomplete="email">')}
        </div>
        <div class="shp-form__row">
          ${field('c-market', 'Which AltSol are you reaching out to?', '<select class="select" id="c-market" name="market" required><option value="">Select one...</option><option value="DC">Washington, DC</option><option value="WV">West Virginia</option></select>')}
          ${field('c-subj', 'Subject', '<select class="select" id="c-subj" name="subject"><option value="general">General</option><option value="press">Press</option><option value="genetics">Genetics</option></select>')}
        </div>
        ${field('c-msg', 'Message', '<textarea class="textarea" id="c-msg" name="message" rows="5" required></textarea>')}
        <button class="btn btn--foil shp-form__go" type="submit" data-magnetic>Send message</button>
      </div>
      ${okBlock("✓ Thanks. We'll be in touch.")}
    </form>
  </div>
</section>`;
  return { path: '/contact', title: 'Contact | AltSol', description: 'Get in touch with AltSol.', crumbs: [['Contact', '/contact']], main, scripts: ['shops.js'] };
}

function signupPage(mk) {
  const dc = mk === 'dc';
  const hero = dc
    ? pageHero({ kicker: 'Drop Emails', title: 'Never miss a drop.', lead: 'We drop new strains every week. 21+ only.', cls: 'shp-fhero' })
    : pageHero({ kicker: 'The AltSol Pass · West Virginia', title: 'Never miss a WV drop.', lead: "Drop your email and we'll keep you on the West Virginia list. Every AltSol drop in the Mountain State, straight to your inbox. WV medical cannabis patients.", cls: 'shp-fhero' });
  const id = dc ? 's' : 'sw';
  const main = hero + `
<section class="band band--tight shp-forms" aria-label="Drop email sign-up">
  <div class="wrap shp-forms__grid shp-forms__grid--sign">
    <form class="shp-form shp-form--sign glass" method="dialog" data-shp-preview="${esc(PREVIEW)}" aria-label="${dc ? 'Drop emails' : 'The AltSol Pass'}" data-reveal>
      <div class="shp-form__fields">
        ${field(`${id}-email`, 'Email', `<input class="input" id="${id}-email" name="email" type="email" required autocomplete="email" placeholder="EMAIL">`)}
        <div class="shp-form__row">
          ${field(`${id}-zip`, 'ZIP · Optional', `<input class="input" id="${id}-zip" name="zip" inputmode="numeric" maxlength="5" pattern="[0-9]{5}" autocomplete="postal-code" placeholder="ZIP · OPTIONAL">`)}
          ${field(`${id}-market`, 'Market', `<select class="select" id="${id}-market" name="market"><option value="dc"${dc ? ' selected' : ''}>Washington, D.C.</option><option value="wv"${dc ? '' : ' selected'}>West Virginia</option></select>`)}
        </div>
        <button class="btn btn--foil shp-form__go" type="submit" data-magnetic>${dc ? 'Track Latest Drop' : 'Get the Pass'}</button>
        <p class="shp-form__legal">${esc(legal)}</p>
      </div>
      ${okBlock('✓ Received.')}
    </form>
    <div class="shp-forms__side">
      <a class="shp-other glass" href="${url(dc ? '/signupwv' : '/signup')}" data-reveal>
        <span class="label gold">${icon(dc ? 'mountain' : 'dome')} ${dc ? 'Shopping in West Virginia?' : 'Shopping in D.C.?'}</span>
        <b class="d-s">${dc ? 'The AltSol Pass · West Virginia' : 'Drop Emails · Washington, D.C.'}</b>
        <span class="link-arrow">${dc ? 'Get the AltSol Pass' : 'Join the drop list'} ${icon('arrow')}</span>
      </a>
      <a class="shp-other glass" href="${url('/drop/')}" data-reveal style="--i:1">
        <span class="label gold">${icon('calendar')} This Week's Drop</span>
        <b class="d-s">See what landed this week.</b>
        <span class="link-arrow">The drop ${icon('arrow')}</span>
      </a>
      <p class="shp-src"><a href="${url('/privacy')}">Privacy</a>: what we collect and how we use it.</p>
    </div>
  </div>
</section>`;
  return dc
    ? { path: '/signup', title: 'Sign Up for Drop Emails | AltSol', description: 'Sign up for AltSol drop emails. We drop new strains every week. 21+.', crumbs: [['Drop Emails', '/signup']], main, scripts: ['shops.js'] }
    : { path: '/signupwv', title: 'Get the AltSol Pass | West Virginia', description: 'AltSol drop alerts for West Virginia. Sign up and never miss a WV drop. For WV medical cannabis patients.', crumbs: [['The AltSol Pass', '/signupwv']], main, scripts: ['shops.js'] };
}

function privacy() {
  const main = pageHero({ kicker: 'Legal', title: 'Privacy Policy', lead: 'Last updated · June 2026', cls: 'shp-fhero', h1Class: 'd-l' }) + `
<section class="band band--tight shp-legal" aria-label="Privacy Policy">
  <div class="wrap">
    <div class="prose shp-legal__prose">
      <h2>What we collect</h2>
      <p>When you join the drop list or use the drop tracker, we collect your email, optional phone, and ZIP code to send drop alerts and show shops near you. We don't sell your information.</p>
      <h2>How we use it</h2>
      <p>To notify you about drops and restocks, surface nearby retailers, and improve the experience. You can unsubscribe at any time from any email.</p>
      <h2>Age</h2>
      <p>This site and AltSol products are for adults 21+ only. We use an age verification prompt on first visit. Visitors who do not confirm they are 21+ are redirected away and no data is collected from them. Keep cannabis products out of reach of children and pets.</p>
      <h2>Local storage</h2>
      <p>We use your browser's local storage to remember your age verification (30 days) and to temporarily hold your email address while you navigate between pages. This data stays on your device and is not transmitted unless you complete a sign-up form.</p>
      <h2>Contact</h2>
      <p>Questions about your data? <a href="${url('/contact')}">Get in touch.</a></p>
    </div>
  </div>
</section>`;
  return { path: '/privacy', title: 'Privacy | AltSol', description: 'AltSol privacy policy.', crumbs: [['Privacy', '/privacy']], main };
}

export default function build() {
  return [wholesale(), contact(), signupPage('dc'), signupPage('wv'), privacy()];
}
