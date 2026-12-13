// A static server for the built site (dist/). /__t/plates/ serves the shot plates and /__t/ the files beside
// this one (the director page), so the edit can load both from the same origin as the site's fonts.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { DIST, HERE, OUT } from './paths.mjs';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain', '.ico': 'image/x-icon', '.wasm': 'application/wasm' };
export function serve(port) {
  if (!existsSync(join(DIST, 'gallery', 'horoskopos', 'index.html'))) throw new Error('No built site in dist/: run `npm run build` first.');
  const srv = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.includes('..')) { res.writeHead(400); res.end(); return; }
    let f = p.startsWith('/__t/plates/') ? join(OUT, p.slice(5)) : p.startsWith('/__t/') ? join(HERE, p.slice(5)) : join(DIST, p);
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    if (!existsSync(f)) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' });
    res.end(readFileSync(f));
  });
  return new Promise((r) => srv.listen(port, '127.0.0.1', () => r(srv)));
}
