# AltSol redesign: "Midnight Case"

A design-concept preview for [altsol.co](https://www.altsol.co): AltSol (Alternative Solutions), D.C.'s craft cannabis
cultivator since 2015. Static, platform-free, no dependencies (Node builtins only).

**Preview:** https://sgen-sites.github.io/altsol-redesign/ (noindex, not the official AltSol website)

## What it is

- **AltSol's words and data, kept.** Every strain page (`/genetic/<slug>`, 129 of them), the Library (`/genetics`), the
  Archive (`/archive`, 360 genetics), About, Contact, Wholesale, the drop sign-ups and Privacy keep their live URLs and
  their captured copy. The partner-shop lists, this week's drop and stock per shop come from the live locator's own data.
- **A fuller structure.** New page types a craft cultivator's site needs: a Shop hub with product pages per format and
  per nose, The Drop (release day, live countdown), Find a Shop with an engraved map, market pages for D.C. and West
  Virginia, area pages and a page for every partner shop, Our Story as a walk through the grow, The Craft, The Hunt,
  Learn, FAQ, Journal, Press, Merch and a site map.
- **Every Shop button lands on products.** Each category and nose page is a wall of AltSol products, and every product
  has a "Where to buy" that lists the partner shops in the visitor's market (D.C. or West Virginia) with links to the
  shops' online menus, this week's stock first.
- **The art direction: a jeweller's window at midnight in D.C.** True black, bone type, AltSol gold as the one earned
  accent, the foil gradient on the primary button, smoked glass with a gold edge, one warm key light per section. The
  cursor is the spotlight (rim light and trichome glints on flower), the guilloche from the jar label is drawn, rippled
  and wiped across seams, the jar rises from AltSol's own render, and the D.C. skyline sits at the base of key sections
  with fog and drifting pollen.

## Build

```bash
node src/build.mjs                                   # -> dist/
node src/build.mjs --preview --base /altsol-redesign/ --out dist-preview   # GitHub Pages preview (noindex)
node tools/serve.mjs dist 8790                       # local server that resolves /genetics -> genetics.html
```

Content: `src/content/*.json` (written by `tools/extract-content.mjs` from the capture of altsol.co), `src/content/site.mjs`
(facts, each with its source). Pages: `src/pages/*.mjs`. Styles: `src/styles/*.css` (concatenated in order). Scripts:
`src/scripts/site.js` (working parts) and `src/scripts/fx.js` (the signature layer; everything degrades without it).

## Imagery

AltSol's own: strain photos and cut-outs, the jar render (rise frames), buds, the script logo, the monogram, the NuggMD
badge, the locator's earth loop. AI-generated (fal FLUX1.1 pro ultra stills, Kling video loops): mood and still-life
images only (grow-room stages, the four noses, the vault, brick at night, trichomes). They carry `data-ai="generated"`,
an XMP `trainedAlgorithmicMedia` tag, and their prompts and request ids are in `src/assets/img/gen/PROVENANCE.json`.
They never stand in for AltSol's facility, crew or products; real grow photography should replace the stage scenes.

See `docs/PITCH-NOTES.md` for what was kept, what is new, and the questions for AltSol.
