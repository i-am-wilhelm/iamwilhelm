// Web copies for the homepage room (src/components/museum/rooms/RoomWrapped.astro), into public/wrapped/:
//   wrapped-2026-9x16.mp4 + .jpg   the 9:16 film at 720 wide, H.264 CRF 26, AAC 160k; poster at 7.5 s
//   slide-01.mp4 + .jpg ...        each slide at 540 wide, H.264 CRF 27, AAC 160k; poster at 6 s
// All faststart. Run after `npm run wrapped` and `npm run wrapped:post`, so the copies carry the current score.
import { execFileSync } from 'node:child_process';
import { mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { HERE, PUBLIC } from './paths.mjs';
import { TL } from '../src/timeline.mjs';
const OUT = join(PUBLIC, 'wrapped'), p2 = (n) => String(n).padStart(2, '0');
const ff = (a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
mkdirSync(OUT, { recursive: true });

const film = (src, name, width, crf, at) => {
  const mp4 = join(OUT, `${name}.mp4`), jpg = join(OUT, `${name}.jpg`);
  ff(['-i', src, '-vf', `scale=${width}:-2:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', String(crf),
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', mp4]);
  ff(['-ss', String(at), '-i', src, '-frames:v', '1', '-vf', `scale=${width}:-2:flags=lanczos`, '-q:v', '4', jpg]);
  const kb = (f) => (statSync(f).size / 1024).toFixed(0);
  console.log(`${name}.mp4 ${kb(mp4)} KB, ${name}.jpg ${kb(jpg)} KB`);
};

film(join(HERE, 'post', 'wrapped-2026-9x16.mp4'), 'wrapped-2026-9x16', 720, 26, 7.5);
for (const n of Object.keys(TL).map(Number)) film(join(HERE, `slide-${p2(n)}.mp4`), `slide-${p2(n)}`, 540, 27, 6);
