// svg.mjs: AltSol's drawn devices, all generated here (no stock art).
//  - skyline(): D.C. after dark: the Capitol dome, the Washington Monument, rowhouses and trees, as one silhouette
//  - rosette(): the guilloche from the jar label, as interwoven hypotrochoids (banknote engraving)
//  - waves(): the guilloche as a horizontal band of interwoven sine lines (section seams, footer)
const f1 = (n) => Math.round(n * 10) / 10;

export function skyline({ cls = 'skyline', id = '' } = {}) {
  // 1600 x 220 viewBox, ground at 220
  const g = 220;
  const parts = [];
  // rowhouses + trees, left
  let x = 0;
  const rows = [[60, 34], [44, 46], [70, 30], [52, 52], [38, 40], [66, 36], [48, 58], [58, 42]];
  for (const [w, h] of rows) { parts.push(`M${x} ${g}V${g - h}h${w * .45}l${w * .1} -6l${w * .1} 6h${w * .35}V${g}Z`); x += w; }
  const tree = (cx, r, h) => `M${cx - r} ${g - h + r}a${r} ${r} 0 1 1 ${2 * r} 0a${r * .8} ${r * .8} 0 0 1 ${-r * .2} ${r * .9}h${-r * 1.6}a${r * .8} ${r * .8} 0 0 1 ${-r * .2} ${-r * .9}Z M${cx - 2} ${g}V${g - h + r * 1.6}h4V${g}Z`;
  [[40, 22, 70], [130, 18, 62], [250, 26, 78], [360, 20, 66], [470, 16, 58]].forEach(([cx, r, h]) => parts.push(tree(cx, r, h)));
  // federal blocks
  parts.push(`M480 ${g}V${g - 48}h120V${g}Z`, `M620 ${g}V${g - 40}h70v-8h40v8h70V${g}Z`);
  // the Washington Monument (obelisk + pyramidion)
  parts.push(`M817 ${g}L823 ${g - 182}L830 ${g - 202}L837 ${g - 182}L843 ${g}Z`);
  [[700, 16, 54], [760, 22, 64], [900, 20, 60], [960, 14, 50]].forEach(([cx, r, h]) => parts.push(tree(cx, r, h)));
  // the Capitol: wings, centre block, drum, colonnade, dome, lantern, statue
  const cx = 1180;
  parts.push(`M${cx - 190} ${g}V${g - 52}h56v-8h268v8h56V${g}Z`);
  parts.push(`M${cx - 78} ${g - 60}V${g - 84}h156V${g - 60}Z`);
  parts.push(`M${cx - 70} ${g - 84}l70 -14l70 14Z`);
  parts.push(`M${cx - 48} ${g - 98}V${g - 122}h96V${g - 98}Z`);
  parts.push(`M${cx - 44} ${g - 122}V${g - 128}h88V${g - 122}Z`);
  parts.push(`M${cx - 40} ${g - 128}C${cx - 40} ${g - 168} ${cx - 16} ${g - 182} ${cx} ${g - 184}C${cx + 16} ${g - 182} ${cx + 40} ${g - 168} ${cx + 40} ${g - 128}Z`);
  parts.push(`M${cx - 7} ${g - 184}V${g - 196}h14V${g - 184}Z`, `M${cx - 2.5} ${g - 196}V${g - 212}h5V${g - 196}Z`);
  // right: trees + rowhouses
  [[1420, 22, 70], [1500, 18, 60], [1575, 24, 74]].forEach(([c, r, h]) => parts.push(tree(c, r, h)));
  x = 1400; for (const [w, h] of [[50, 40], [62, 30], [46, 48], [42, 36]]) { parts.push(`M${x} ${g}V${g - h}h${w}V${g}Z`); x += w; }
  // windows: a few lit (drawn separately so they can glow)
  const lit = [[30, g - 24], [112, g - 30], [196, g - 20], [282, g - 34], [410, g - 22], [520, g - 30], [560, g - 24], [650, g - 24], [740, g - 26], [1040, g - 34], [1110, g - 72], [1250, g - 72], [1320, g - 34], [1436, g - 28], [1520, g - 22]];
  const wins = lit.map(([a, b]) => `<rect x="${a}" y="${b}" width="5" height="7"/>`).join('');
  return `<svg class="${cls}"${id ? ` id="${id}"` : ''} viewBox="0 0 1600 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><path class="skyline__mass" d="${parts.join(' ')}"/><g class="skyline__lit">${wins}</g></svg>`;
}

function hypo(R, r, d, turns, steps, rot = 0) {
  const pts = []; const k = (R - r) / r;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2 * turns;
    const x = (R - r) * Math.cos(t) + d * Math.cos(k * t), y = (R - r) * Math.sin(t) - d * Math.sin(k * t);
    const c = Math.cos(rot), s = Math.sin(rot);
    pts.push(`${f1(x * c - y * s)} ${f1(x * s + y * c)}`);
  }
  return 'M' + pts.join('L');
}
// the rosette: 3 interwoven rings, drawn as strokes (pathLength=1 so CSS can draw them in)
export function rosette({ cls = 'rosette', rings = 3 } = {}) {
  const defs = [[120, 46, 58, 23, 1100, 0], [120, 46, 74, 23, 1100, .07], [92, 35, 46, 35, 900, .03], [150, 57, 30, 57, 1100, .02]].slice(0, rings + 1);
  const paths = defs.map(([R, r, d, turns, steps, rot], i) => `<path class="rosette__ring r${i}" pathLength="1" d="${hypo(R, r, d, turns, steps, rot)}"/>`).join('');
  return `<svg class="${cls}" viewBox="-200 -200 400 400" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width=".45">${paths}</g></svg>`;
}
// the band: interwoven sine lines across a strip
export function waves({ cls = 'waves', lines = 10, w = 1600, h = 120, amp = 26, period = 260 } = {}) {
  const out = [];
  for (let i = 0; i < lines; i++) {
    const ph = (i / lines) * Math.PI * 2; const pts = [];
    for (let x = 0; x <= w; x += 16) pts.push(`${x} ${f1(h / 2 + Math.sin((x / period) * Math.PI * 2 + ph) * amp * (0.55 + 0.45 * Math.sin(x / 520 + i)))}`);
    out.push(`<path pathLength="1" d="M${pts.join('L')}"/>`);
  }
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke">${out.join('')}</g></svg>`;
}
