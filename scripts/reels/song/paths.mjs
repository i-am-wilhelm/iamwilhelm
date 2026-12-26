// Where the reels read and write. Everything a run makes goes to scripts/reels/song/out/, which git ignores
// (set REELS_OUT to put it elsewhere).
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
export const { chromium } = createRequire(import.meta.url)('playwright');
export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '..', '..', '..');
export const OUT = process.env.REELS_OUT ? resolve(process.env.REELS_OUT) : join(HERE, 'out');
export const dir = (...p) => { const d = join(OUT, ...p); mkdirSync(d, { recursive: true }); return d; };
