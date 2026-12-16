// One static server for a run: the built site at /, the repo's public/ files at /public/, this folder at
// /w/ and the shot plates at /plates/. Same origin for all, so canvases stay readable and fonts load.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { DIST, HERE, PLATES, PUBLIC } from './paths.mjs';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.txt': 'text/plain' };
export function serve(port = 4600 + Math.floor(Math.random() * 300)) {
  const srv = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.includes('..')) { res.writeHead(400); res.end(); return; }
    let f = p.startsWith('/w/') ? join(HERE, p.slice(3)) : p.startsWith('/plates/') ? join(PLATES, p.slice(8)) : p.startsWith('/public/') ? join(PUBLIC, p.slice(8)) : join(DIST, p);
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    if (!existsSync(f)) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(readFileSync(f));
  });
  return new Promise((r) => srv.listen(port, '127.0.0.1', () => r({ srv, port, close: () => srv.close() })));
}
