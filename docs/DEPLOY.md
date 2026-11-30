# Deploy

The site is static HTML, CSS, JS and media. Any static host works (it needs extensionless URLs to resolve
`/genetics` to `genetics.html`, as GitHub Pages, Netlify, Vercel and Cloudflare Pages all do).

```bash
node src/build.mjs                       # production build into dist/ (indexable, canonical URLs on www.altsol.co)
node tools/serve.mjs dist 8790           # local check at http://localhost:8790/
node src/build.mjs --preview --base /altsol-redesign/ --out dist-preview   # noindex preview under a subpath
```

Before a production launch:
1. Replace the preview forms with the live endpoints (MailerLite drop list for D.C. and W.Va.; contact and wholesale
   handlers). The preview forms never send.
2. Re-run `node tools/extract-content.mjs` against a fresh capture so this week's drop and stock are current, or wire
   the "Where to buy" sheet to AltSol's live retailer feed (`assets/data/shops.json` has the shape it expects).
3. License Mundial for the web (Adobe Fonts) and add it to `src/styles/00-fonts.css`.
4. Replace the AI stage scenes with photography of the Takoma rooms when available (`src/assets/img/gen/`).
5. Add analytics only with AltSol's consent banner and IDs.
