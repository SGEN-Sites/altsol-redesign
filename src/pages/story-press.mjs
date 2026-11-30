// story-press.mjs: /press/ (new page). Every card is a site.mjs press item: outlet, kind, year, the outlet's own
// published headline, and the external link. No quotes, no invented coverage.
import { esc, url } from '../lib/html.mjs';
import { pageHero } from '../lib/parts.mjs';
import { award, coverage, awardCard, pressCard, clip, head, closer } from './story-kit.mjs';

export default function build() {
  const hero = pageHero({
    kicker: 'Press',
    title: 'Press and awards.',
    lead: 'The award and the published coverage, each linked to its source.',
  });

  const awardSec = `<section class="band band--tight story-pawards" data-spot aria-labelledby="award-h">
  ${clip({ motes: true })}
  <div class="wrap">
    ${head({ kicker: 'Award', id: 'award-h', title: esc(`${award.year}. Patients’ choice.`) })}
    ${awardCard({ big: true })}
  </div>
</section>`;

  const covSec = `<section class="band band--tight story-pcover" aria-labelledby="cover-h">
  <div class="wrap">
    ${head({ kicker: 'Coverage', id: 'cover-h', title: 'In the press.', lead: 'Headlines as the outlets published them.' })}
    <div class="story-pcover__grid">${coverage.map((p, i) => pressCard(p, i)).join('')}</div>
  </div>
</section>`;

  const close = closer({
    kicker: 'Press inquiries',
    title: 'Get in touch.',
    lead: 'Questions about our genetics, press, or anything else, we’d like to hear from you.',
    actions: `<a class="btn btn--foil" href="${url('/contact')}" data-magnetic>Contact AltSol</a><a class="btn btn--ghost" href="${url('/about')}">Read Our Story</a>`,
  });

  return [{
    path: '/press/',
    title: 'Press & Awards | AltSol',
    description: 'AltSol in the press: the 2025 NuggMD Patients’ Choice Award, WTOP and Bisnow, each linked to the published source.',
    section: 'story',
    crumbs: [['Our Story', '/about'], ['Press', '/press/']],
    ogImage: 'img/gen/vault-1600.webp',
    main: `${hero}
${awardSec}
${covSec}
${close}`,
  }];
}
