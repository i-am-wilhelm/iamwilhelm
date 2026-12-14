// Where things are read and written. Everything a run makes that is not a deliverable goes to .work/.
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
export const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');   // wrapped-2026/
export const ROOT = resolve(HERE, '..');                                       // the repo
export const DIST = join(ROOT, 'dist');
export const PUBLIC = join(ROOT, 'public');
export const WORK = process.env.WRAPPED_WORK || join(HERE, '.work');
export const PLATES = join(WORK, 'plates');
export const FRAMES = join(WORK, 'frames');
export const ASSETS = join(HERE, 'assets');
export const W = 1080, H = 1350, FPS = 30;
