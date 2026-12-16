// 2026, Wrapped: one command from the numbers to the ten films.
//   node wrapped-2026/make.mjs            everything (run `npx astro build` first, or use `npm run wrapped`)
//   node wrapped-2026/make.mjs 3 8        only slides 3 and 8, then the sheet again
//   --encode-only   films again from the frames in .work/
//   --plates   reshoot the dome and the loops        --silent   leave the sound off
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, copyFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HERE, WORK, PLATES, FRAMES, W, H, FPS } from './lib/paths.mjs';
import { shoot, pieces } from './lib/shoot.mjs';
import { render } from './lib/render.mjs';
import { TL } from './src/timeline.mjs';
import { CONFIG as C } from './config.mjs';

const args = process.argv.slice(2), only = args.filter((a) => /^\d+$/.test(a)).map(Number), slides = only.length ? only : Object.keys(TL).map(Number);
const silent = args.includes('--silent'), p2 = (n) => String(n).padStart(2, '0');
const ff = (a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);

// 0. the numbers must agree with each other before anything is drawn
if (C.POEMS + C.ESSAYS + C.MACHINES !== C.PIECES) throw new Error(`config: POEMS + ESSAYS + MACHINES = ${C.POEMS + C.ESSAYS + C.MACHINES}, PIECES = ${C.PIECES}. Settle the count first.`);
for (const k of ['ESSAYS', 'MACHINES', 'BOOKS']) if (C[k] == null) throw new Error(`config: ${k} is not set.`);

// 1. plates
mkdirSync(WORK, { recursive: true }); pieces();
const want = [];
if (args.includes('--plates') || !existsSync(join(PLATES, 'dome.json'))) want.push('dome');
if (args.includes('--plates') || !existsSync(join(PLATES, 'loop-horoskopos'))) want.push('loops');
if (want.length) await shoot(want);

// 2. frames (--encode-only keeps the frames already drawn)
if (!args.includes('--encode-only')) await render(slides);

// 3. sound
let sound = !silent;
if (sound) {
  writeFileSync(join(WORK, 'events.json'), JSON.stringify(TL));
  const r = spawnSync('python3', [join(HERE, 'lib/score.py'), WORK], { stdio: 'inherit' });
  if (r.status !== 0) { console.log('score failed: shipping silent'); sound = false; }
}

// 4. films and posters
for (const n of slides) {
  const dur = TL[n].dur, total = Math.round(dur * FPS), out = join(HERE, `slide-${p2(n)}.mp4`);
  const video = ['-framerate', String(FPS), '-i', join(FRAMES, p2(n), '%04d.png')];
  const vopt = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '17', '-r', String(FPS), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-frames:v', String(total)];
  let audio = ['-f', 'lavfi', '-t', String(dur), '-i', 'anullsrc=r=48000:cl=stereo'], af = [];
  if (sound) {
    const wav = join(WORK, 'audio', `${p2(n)}.wav`);
    // two passes: measure, then set to -14 LUFS with the true peak under -1 dBFS
    const m = spawnSync('ffmpeg', ['-hide_banner', '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.9:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
    const j = JSON.parse(m.slice(m.lastIndexOf('{'), m.lastIndexOf('}') + 1));
    audio = ['-i', wav]; af = ['-af', `loudnorm=I=-14:TP=-1.9:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,aresample=48000`];
  }
  ff([...video, ...audio, ...vopt, ...af, '-c:a', 'aac', '-b:a', '192k', '-t', String(dur), '-movflags', '+faststart', out]);
  copyFileSync(join(FRAMES, p2(n), String(total - 1).padStart(4, '0') + '.png'), join(HERE, `slide-${p2(n)}.png`));
  console.log(`slide-${p2(n)}.mp4`);
}

// 5. the contact sheet: all ten posters
const all = Object.keys(TL).map(Number).filter((n) => existsSync(join(HERE, `slide-${p2(n)}.png`)));
if (all.length === 10) {
  const TW = 540, TH = 675, G = 24, ins = all.flatMap((n) => ['-i', join(HERE, `slide-${p2(n)}.png`)]);
  const fc = all.map((_, i) => `[${i}]scale=${TW}:${TH}:flags=lanczos[v${i}]`).join(';') + ';' + all.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=10:fill=0x0c1016:layout=` + all.map((_, i) => `${G + (i % 5) * (TW + G)}_${G + Math.floor(i / 5) * (TH + G)}`).join('|') + `,pad=${G + 5 * (TW + G)}:${G + 2 * (TH + G)}:0:0:color=0x0c1016`;
  ff([...ins, '-filter_complex', fc, '-frames:v', '1', join(HERE, 'contact-sheet.png')]);
}

// 6. the caption, from the same numbers
writeFileSync(join(HERE, 'caption.txt'), `${C.YEAR}, wrapped.

${C.MOVES} moves. ${C.COMPANIES} companies. ${C.MARKETS} markets. ${C.SITES} sites. ${C.APPS} apps. ${C.PIECES} pieces hung in my own museum, a little over a year after I learned design.

Hours spent on astrology and synastry research: the stars have asked me not to say.

Swipe through. Please touch the exhibits: ${C.HANDLE}
`);
console.log(sound ? 'done, with sound' : 'done, SILENT');
