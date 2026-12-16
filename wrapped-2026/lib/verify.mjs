// The checks before a report: each film opens and is 1080x1350, 30 fps, H.264 High, yuv420p, AAC, faststart,
// holds its resolved frame 3 s or more, and sits at -14 LUFS with the true peak under -1 dBFS.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HERE } from './paths.mjs';
import { TL } from '../src/timeline.mjs';
let bad = 0;
for (const n of Object.keys(TL).map(Number)) {
  const f = join(HERE, `slide-${String(n).padStart(2, '0')}.mp4`);
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f], { encoding: 'utf8' }));
  const v = j.streams.find((s) => s.codec_type === 'video'), a = j.streams.find((s) => s.codec_type === 'audio');
  const l = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const I = (l.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/) || [])[1], TP = (l.match(/Peak:\s+(-?[\d.]+) dBFS(?![\s\S]*Peak:)/) || [])[1];
  const head = readFileSync(f).subarray(0, 4096).toString('latin1'), fast = head.includes('moov');
  const hold = TL[n].dur - TL[n].settle, dur = +j.format.duration;
  const ok = v.width === 1080 && v.height === 1350 && v.r_frame_rate === '30/1' && v.codec_name === 'h264' && v.profile === 'High' && v.pix_fmt === 'yuv420p' && a?.codec_name === 'aac' && fast && hold >= 3 && dur >= 7 && dur <= 9.05 && Math.abs(+I + 14) <= 1 && +TP < -1;
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} slide-${String(n).padStart(2, '0')}  ${v.width}x${v.height} ${v.r_frame_rate} ${v.codec_name}/${v.profile} ${v.pix_fmt} ${a?.codec_name} faststart:${fast} ${dur.toFixed(2)}s hold:${hold.toFixed(1)}s ${I} LUFS peak ${TP} dBFS ${(j.format.size / 1e6).toFixed(1)} MB`);
}
process.exit(bad ? 1 : 0);
