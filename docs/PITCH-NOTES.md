# Pitch notes: AltSol redesign ("Midnight Case")

Captured from altsol.co on 2026-12-01: 429 pages (129 strain pages, each in D.C. and W.Va. variants), 692 images, the
locator's own retailer data for both markets. Nothing on this preview is typed from memory: AltSol's words are
captured, new copy is written only from those facts and the brief, and every number on the page traces to the capture.

## Kept exactly

- URLs: `/`, `/genetics`, `/genetic/<slug>` (129), `/archive`, `/about`, `/locator`, `/contact`, `/wholesale`,
  `/signup`, `/signupwv`, `/privacy`. The `?market=dc|wv` switch still works on every page.
- Words: the home H1, the "We are a Cultivator. / a Community. / a Genetics House. / D.C.'s Favorite Brand." roller,
  the About story, mission, timeline rows, craft items and six values, the Library and Archive headings, every strain's
  description, lineage and nose, the availability warning, the wholesale and contact copy, the sign-up lines, the full
  privacy policy, the 21+ and market gate wording, the footer line.
- Signature effects, rebuilt and extended: the jar rise (AltSol's own 73-frame render), floating buds with curved name
  tags, the gold foil sheen on the logo, magnetic buttons, gold motes, the drop coverflow, the hide-on-scroll header,
  the reveal cascade, the 21+ gate remembered for 30 days, the market gate.

## New

- Information architecture modelled on the strongest craft-cannabis and craft-brewery sites: a Shop hub, product walls
  per format (Flower, Vapes, Concentrates) and per nose (Gas, Fruit, Dessert, Earth & Pine), The Drop as a release-day
  page with a countdown, Find a Shop with an engraved SVG map, D.C. and West Virginia market pages, area pages
  (D.C. quadrants, the larger West Virginia cities), a page per partner shop (139), Our Story as a walk through the grow,
  The Craft, The Hunt, Learn (how to read a specimen sheet, the four noses, a glossary), FAQ, a Journal, Press, Merch,
  a site map and a 404.
- "Where to buy" on every product: the visitor's market, this week's stock first (from the locator data), then every
  other AltSol partner shop, with Menu, Directions and Call. 69 of the 139 partner shops link straight to an online menu
  found on the shop's own site; the other 70 link to the shop's website (labelled "Website").
- An age gate that also routes: 21+, then D.C. or West Virginia, then Track the Drop / Find a Shop / Explore Genetics.
- A sticky drop bar (market, live countdown, this week's strains, Find a Shop, Track Latest Drop) that appears past the
  hero, hides at the footer, while typing and when dismissed for the session.
- Compliance line on every page: "For adults 21+ · Keep out of reach of children and pets · Please enjoy responsibly."

## Not built, on purpose

- **Pre-rolls, edibles, tinctures, topicals.** altsol.co lists no product in these formats (the live locator's code
  knows a pre-roll format, but no pre-roll is listed this week). A category page with no products would break the
  "every Shop button lands on products" rule, so these formats wait for the client's SKUs.
- **Terpene percentages, THC, effects, COAs.** Not on the live site. The specimen sheet has the slots ready
  (lineage, nose, formats, where to buy); top terpenes and lab results need batch data from AltSol.
- **A drop archive by week.** The live site shows only the current week; past drops need AltSol's release history.
- **Merch products.** altsolmerch.com renders its products in the browser; the preview links out to it.

## Questions for AltSol

1. **Shop count.** The brief says "about 80 licensed shops"; the live locator lists 74 D.C. and 65 West Virginia
   "AltSol stores" (139). The site shows the locator's counts. Which should the brand claim?
2. **Drop day and hour.** The live drop windows run Nov 25 to Dec 1 (D.C., Wednesday start) and Nov 27 to Dec 3
   (W.Va., Friday start). The countdown assumes a new drop week at midnight Eastern on those days. What is the real
   release moment?
3. **Grow photography.** The walk-through uses AI mood images for the mother room, flowering, drying, cure and
   hand-finish. Photos of the Takoma rooms and the crew's hands at work would replace them (no names, as briefed).
4. **Mundial licence.** The brand face is Mundial (Adobe Fonts). The preview uses Archivo set wide, the brand book's
   own stand-in, and shows Mundial when a visitor has it installed. A web licence is needed before launch.
5. **Menus.** 70 partner shops have no menu link we could confirm (some sites refused automated visits or did not
   answer, others had no clear menu link). Production should take menu links from AltSol's retailer data.
6. **Formats.** Confirm which formats AltSol sells today (vape carts and AIOs, pre-rolls, more concentrates), so the
   Shop can grow beyond Flower, Vapes and Concentrates.
7. **Drop emails.** The live sign-up is a MailerLite embed; the preview uses a native form that does not send.
   Production keeps the MailerLite list.
8. **Lab results.** "Transparency Builds Trust" is a stated value. A COA per batch on each specimen sheet would prove it.

## Measured on the capture (live site defects worth fixing either way)

- Strain pages: 82 of 129 have no description, 28 have no type, only 3 carry "The Nose".
- Fine print on the live site uses #6E6E73 (4.1:1 on black, below the accessible minimum for small text); the preview
  uses ash #9A9A93 (7.4:1).
