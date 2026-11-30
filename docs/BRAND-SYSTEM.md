# Brand system

All values live in `src/styles/01-tokens.css`. Change a value there, never at a call site.

| Token | Value | Use |
|---|---|---|
| `--black` | #000000 | every ground |
| `--bone` | #FAFAF7 | headlines and body (about 20.1:1) |
| `--ash` | #9A9A93 | secondary copy and fine print (about 7.4:1) |
| `--stone` | #A1A1A6 | inactive nav, market labels |
| `--iron` | #5E5E58 | decoration only (skyline, dividers) |
| `--gold` | #C8A24A | the one earned accent: eyebrows, tags, active states |
| `--foil` | #8A7434 → #E9D9A9 → #C8A24A → #F6ECCA → #9A7B3E | primary button and premium moments only |
| `--on-gold` | #1C1608 | text on gold (never white on gold) |
| `--leaf` | #A8E84B | a glow behind live flower, never a fill or text |
| `--glass` / `--glass-edge` | smoked black with a gold edge | header, drop bar, filter bars, sheets |

Type: `--f-display` Mundial (Archivo set wide stands in until the web licence), `--f-mono` JetBrains Mono for labels,
data and buttons. Radius: 0 for cards and imagery, 3px buttons, pills for tags only. Text never below 13px, taps never
below 44px on phones. The AltSol script logo is used as supplied (`src/assets/img/brand/script-logo.svg`), never
redrawn or recoloured.
