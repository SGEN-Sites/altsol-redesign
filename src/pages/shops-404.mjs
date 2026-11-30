// shops-404.mjs: /404 (written as 404.html). Lost in the vault: three ways back.
import { url } from '../lib/html.mjs';
import { pageHero } from '../lib/parts.mjs';

export default function build() {
  const main = pageHero({
    kicker: 'Error 404',
    title: 'Lost in the vault.',
    lead: 'This page is not on the shelf. The library, the shops and this week’s drop are.',
    img: 'vault',
    cls: 'shp-404',
    actions: `<a class="btn btn--foil" href="${url('/genetics')}" data-magnetic>Open the library</a><a class="btn btn--ghost" href="${url('/locator')}">Find a Shop</a><a class="btn btn--ghost" href="${url('/drop/')}">See the drop</a>`,
  });
  return [{ path: '/404', title: 'Not Found | AltSol', description: 'This page is not on the shelf. Try the library, the shop locator or this week’s drop.', main }];
}
