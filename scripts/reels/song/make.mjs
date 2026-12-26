// Makes the reels named by number: film, sound, and one encode to out/<n>-<slug>.mp4.
//   node scripts/reels/song/make.mjs 01 04        (after npm run build)
//   ... --chord                                   a second cut of a reel with a `hold`, its chord carried on
//   ... --sound                                   keep the frames, redo the sound and the encode
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { HERE, OUT } from './paths.mjs';
import { film } from './film.mjs';
import { meter, sound } from './sound.mjs';
import { FPS, REELS } from './reels.mjs';
const args = process.argv.slice(2), only = args.includes('--sound');
execFileSync(process.execPath, [join(HERE, 'check.mjs')], { stdio: ['ignore', 'ignore', 'inherit'] });
for (const n of args.filter((a) => !a.startsWith('--'))) {
  const reel = REELS.find((r) => r.n === n);
  if (!reel?.shots) throw new Error(`reel ${n} has no shots in reels.mjs yet`);
  if (!only) await film(reel);
  await sound(reel);
  const home = join(OUT, reel.slug), to = join(OUT, `${n}-${reel.slug}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(home, 'frames', '%05d.jpg'), '-i', join(home, 'mix.wav'),
    '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-level', '4.2', '-g', '60', '-bf', '2',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', String(reel.len), '-movflags', '+faststart', to]);
  /* The page plays no chord under the pull-back; --chord makes a second cut that carries the roll call's through it. */
  if (args.includes('--chord') && reel.shots.some((s) => s.hold)) {
    await sound(reel, { chord: true });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', to, '-i', join(home, 'mix-chord.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-t', String(reel.len), '-movflags', '+faststart', to.replace('.mp4', '-chord.mp4')]);
  }
  const m = meter(to); console.log(`${to}: ${m.I} LUFS, true peak ${m.TP} dBFS`);
}
