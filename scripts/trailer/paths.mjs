// Where the trailer scripts read and write. The built site is dist/; everything the run makes (plates, the
// event list, the score, stills, the film) goes to scripts/trailer/out/, which git ignores.
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '..', '..');
export const DIST = join(ROOT, 'dist');
export const OUT = process.env.TRAILER_OUT ? resolve(process.env.TRAILER_OUT) : join(HERE, 'out');
mkdirSync(join(OUT, 'plates'), { recursive: true });
mkdirSync(join(OUT, 'stills'), { recursive: true });
