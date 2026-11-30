# Design language: "Midnight Case"

A jeweller's window at midnight in D.C. Confident, obsessive about craft, a little underground, hand-finished.
Never loud, hypey, stoner-cliché or corporate.

## Planes
- **Back (grounds and light).** True black #000. One warm key light per section (`[data-spot]` + `.spot-light`, the
  pointer steers it). A faint leaf-green glow (#A8E84B, low opacity) only behind live flower. The D.C. skyline
  (Capitol dome, Washington Monument, rowhouses) drawn in SVG at the base of key sections, with drifting fog and two
  layers of pollen and trichome motes (behind and in front).
- **Mid (glass).** Smoked black glass with a gold edge, like a cured-jar lid; never frosty or pastel. Header, drop bar,
  filter bars, sheets. Mega menus near-opaque (.97) so the links read.
- **Front (objects).** AltSol's cut-outs (colas, the jar) float with real shadow and a gold rim light that follows the
  pointer; sparkles (trichome glints) appear where the light lands on flower. At most one or two protrusions per screen.

## The signature devices, all from AltSol's own brand
- **The Spotlight:** the cursor is the light (page lamp, section key light, rim light, glints).
- **The Guilloche:** the jar label's engraving as a rosette (gate, hero halo, intro), as rippling wave lines that answer
  the cursor (`[data-guilloche]`), and as a wipe across section seams (`seam()`).
- **The Grow Room Walk-Through:** Our Story scrolls from the mother room to the hand-finish, light shifting from cool
  veg-blue to amber bloom, told against the timeline (2015, the medical years, West Virginia, the archive).
- **The Genetics Library:** a vault of specimens: filterable wall, tilt cards that reveal the nose, specimen sheets.
- **The Drop:** release day: a mono countdown ticker, tilting drop cards that catch the light, Track Latest Drop one
  tap away (header, drop bar, every page).
- **D.C. after dark:** the skyline, fog and motes as a quiet layer of place.

## Tokens
Colours, type, spacing, radius and motion live in `src/styles/01-tokens.css` (with contrast notes). Gold #C8A24A is the
one earned accent; the foil gradient (#8A7434 → #E9D9A9 → #C8A24A → #F6ECCA → #9A7B3E) only on the primary button and
premium moments. Type: Mundial ExtraBold uppercase headlines (Archivo set wide as the preview stand-in), JetBrains Mono
as the lab label for data, tags and CTAs. Square cards and imagery, 3px buttons, pills for tags only.

## Motion rules
Reveals light on (fade, rise, de-blur) with a 90 ms stagger and a fail-safe. Pointer effects only for a fine pointer.
Everything ambient pauses off screen. Under reduced motion: no intro, no jar rise (the still), no drift, no ripple.
Without JavaScript every page is complete and readable.
