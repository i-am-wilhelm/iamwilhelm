// Formats the set for posting. Reads the frames a render left in .work/ and writes post/:
//   wrapped-2026-4x5.mp4    the ten slides as one film, 1080x1350: Facebook feed, LinkedIn
//   wrapped-2026-9x16.mp4   the same film in a 1080x1920 frame: TikTok, Reels, Shorts
//   wrapped-2026-linkedin.pdf   the ten posters as a document post, if a swipe is wanted there
//   cover-4x5.jpg, cover-9x16.jpg   the cover's resolved frame
//   captions.txt            the caption per platform, from config.mjs
// Run `node wrapped-2026/make.mjs` first. The Instagram carousel is slide-01.mp4 to slide-10.mp4 as they are.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { HERE, WORK, FRAMES, FPS } from './paths.mjs';
import { TL } from '../src/timeline.mjs';
import { CONFIG as C } from '../config.mjs';
const POST = join(HERE, 'post'), p2 = (n) => String(n).padStart(2, '0'), ns = Object.keys(TL).map(Number);
const ff = (a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
for (const n of ns) if (!existsSync(join(FRAMES, p2(n), '0000.png'))) throw new Error(`No frames for slide ${n}: run make.mjs first.`);
mkdirSync(POST, { recursive: true });
const total = ns.reduce((a, n) => a + TL[n].dur, 0);

// sound: the cues in order over one bed, set to -14 LUFS
writeFileSync(join(WORK, 'events.json'), JSON.stringify(TL));
const sc = spawnSync('python3', [join(HERE, 'lib/score.py'), WORK, 'film'], { stdio: 'inherit' });
if (sc.status !== 0) throw new Error('score failed');
const wav = join(WORK, 'audio', 'film.wav');
const m = spawnSync('ffmpeg', ['-hide_banner', '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.9:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }).stderr, j = JSON.parse(m.slice(m.lastIndexOf('{'), m.lastIndexOf('}') + 1));
const af = `loudnorm=I=-14:TP=-1.9:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=48000`;

// a mask that feathers the top and bottom of the 4:5 picture into the taller frame
spawnSync('python3', ['-c', `
from PIL import Image
im = Image.new('L', (1080, 1350), 255); px = im.load(); F = 90
for y in range(F):
    v = int(255 * (y / F) ** 1.5)
    for x in range(1080): px[x, y] = v; px[x, 1349 - y] = v
im.save(${JSON.stringify(join(WORK, 'mask.png'))})`], { stdio: 'inherit' });

const ins = ns.flatMap((n) => ['-framerate', String(FPS), '-i', join(FRAMES, p2(n), '%04d.png')]), cat = ns.map((_, i) => `[${i}:v]`).join('') + `concat=n=${ns.length}:v=1:a=0`;
const enc = ['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '18', '-r', String(FPS), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-af', af, '-c:a', 'aac', '-b:a', '192k', '-t', String(total), '-movflags', '+faststart'];
const tv = 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p';
// the tall frame: the picture itself, enlarged, blurred and darkened, behind the picture
const tall = (src) => `${src}split[a][b];[a]scale=96:120,gblur=sigma=5,scale=1536:1920:flags=bicubic,crop=1080:1920,eq=brightness=-0.16:saturation=0.85[bg];[b]format=rgba[f];[f][m]alphamerge[fg];[bg][fg]overlay=0:285`;

ff([...ins, '-i', wav, '-filter_complex', `${cat},${tv}[v]`, '-map', '[v]', '-map', `${ns.length}:a`, ...enc, join(POST, 'wrapped-2026-4x5.mp4')]);
console.log('wrapped-2026-4x5.mp4');
ff([...ins, '-i', wav, '-loop', '1', '-i', join(WORK, 'mask.png'), '-filter_complex', `${cat}[c];[${ns.length + 1}:v]format=gray[m];${tall('[c]')},${tv}[v]`, '-map', '[v]', '-map', `${ns.length}:a`, ...enc, join(POST, 'wrapped-2026-9x16.mp4')]);
console.log('wrapped-2026-9x16.mp4');

// covers and the document
ff(['-i', join(HERE, 'slide-01.png'), '-q:v', '2', join(POST, 'cover-4x5.jpg')]);
ff(['-i', join(HERE, 'slide-01.png'), '-i', join(WORK, 'mask.png'), '-filter_complex', `[1:v]format=gray[m];${tall('[0:v]')}`, '-frames:v', '1', '-q:v', '2', join(POST, 'cover-9x16.jpg')]);
spawnSync('python3', ['-c', `
from PIL import Image
ims = [Image.open(${JSON.stringify(HERE + '/slide-%02d.png')} % n).convert('RGB') for n in range(1, 11)]
ims[0].save(${JSON.stringify(join(POST, 'wrapped-2026-linkedin.pdf'))}, save_all=True, append_images=ims[1:], resolution=144, quality=92)`], { stdio: 'inherit' });

const body = `${C.MOVES} moves. ${C.COMPANIES} companies. ${C.MARKETS} markets. ${C.SITES} sites. ${C.APPS} apps. ${C.PIECES} pieces hung in my own museum, a little over a year after I learned design.

Hours spent on astrology and synastry research: the stars have asked me not to say.`;
writeFileSync(join(POST, 'captions.txt'), `INSTAGRAM CAROUSEL (slide-01.mp4 to slide-10.mp4)
${C.YEAR}, wrapped.

${body}

Swipe through. Please touch the exhibits: ${C.HANDLE}


TIKTOK, REELS, SHORTS, FACEBOOK, LINKEDIN (one film: nothing to swipe, so that line is dropped)
${C.YEAR}, wrapped.

${body}

Please touch the exhibits: ${C.HANDLE}
`);
console.log('post/ ready,', total.toFixed(1), 's');
