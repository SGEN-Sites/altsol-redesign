// serve.mjs: static server for a built folder, resolving extensionless URLs the way GitHub Pages does.
//   node tools/serve.mjs [dir=dist] [port=8790] [--base /altsol-redesign/]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const bi = process.argv.indexOf('--base');
const BASE = bi > -1 ? process.argv[bi + 1] : '/';
const ROOT = path.resolve(args[0] || 'dist');
const PORT = Number(args[1] || 8790);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webm': 'video/webm', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (BASE !== '/' && p.startsWith(BASE)) p = '/' + p.slice(BASE.length); else if (BASE !== '/' && p !== '/') { res.writeHead(404); return res.end('outside base'); }
  const tries = [p, p + '.html', path.join(p, 'index.html')];
  for (const t of tries) {
    const f = path.join(ROOT, t);
    if (!f.startsWith(ROOT)) break;
    if (fs.existsSync(f) && fs.statSync(f).isFile()) { res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); return fs.createReadStream(f).pipe(res); }
  }
  const nf = path.join(ROOT, '404.html');
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(fs.existsSync(nf) ? fs.readFileSync(nf) : 'not found');
}).listen(PORT, () => console.log(`serving ${ROOT} at http://localhost:${PORT}${BASE}`));
