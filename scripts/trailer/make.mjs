// Makes the Horoskopos v.2 trailer from the built site, start to finish:
//   the event list (edl.mjs) -> the plates, shot three at a time (capture.mjs) and the score (score.py) -> the edit (direct.mjs)
// Run after a build: npm run trailer. Needs Playwright's Chromium, ffmpeg, and python3 with numpy and scipy.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { HERE, OUT } from './paths.mjs';
import { PLATES } from './edl.mjs';
const run = (cmd, args) => new Promise((ok, no) => { const p = spawn(cmd, args, { stdio: 'inherit' }); p.on('error', no); p.on('close', (c) => (c ? no(new Error(`${cmd} ${args.join(' ')} exited ${c}`)) : ok())); });
const node = (file, ...args) => run(process.execPath, [join(HERE, file), ...args]);
await node('edl.mjs');
const names = Object.keys(PLATES), lanes = [[], [], []];
names.sort((a, b) => (PLATES[b].t1 - PLATES[b].t0) - (PLATES[a].t1 - PLATES[a].t0)).forEach((n, i) => lanes[i % 3].push(n));
await Promise.all([...lanes.map((l) => node('capture.mjs', ...l)), run(process.env.PYTHON || 'python3', [join(HERE, 'score.py')])]);
await node('direct.mjs');
console.log('The trailer is at', join(OUT, 'horoskopos-v2-trailer.mp4'));
