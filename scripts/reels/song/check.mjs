// Holds the spec to the page and to the reel rules, before anything is filmed: every caption is on its card word
// for word, holds long enough, and every cut falls on the beat. node scripts/reels/song/check.mjs
import { studio } from './open.mjs';
import { BEAT, END, REELS, find } from './reels.mjs';
const st = await studio(), { pg } = await st.open(), bad = [];
const words = (s) => s.split(/\s+/).length;
for (const r of REELS) {
  console.log(`${r.n} ${r.slug}`);
  for (const s of r.say) {
    let said;
    try { said = find(s, await pg.evaluate((s) => (s.prompt ? window.__reel.prompt() : window.__reel.read(s.card)), s)); } catch (e) { bad.push(`${r.n}: ${e.message}`); continue; }
    const need = Math.max(3.5, words(said) / 3.5 + 1), long = s.to - s.t;
    console.log(`   ${s.card ?? 'M7.33'}  ${said}${s.to ? `  [${long} s, needs ${need.toFixed(1)}]` : ''}`);
    if (s.to && long < need) bad.push(`${r.n}: "${said.slice(0, 30)}..." holds ${long} s of ${need.toFixed(1)}`);
  }
  let at = 0;
  for (const s of r.say) { if (s.t - at > 0.5) bad.push(`${r.n}: no caption from ${at} to ${s.t}`); at = s.to; }
  if (at !== r.len - END) bad.push(`${r.n}: the last caption ends at ${at}`);
  at = 0;
  for (const s of r.shots) { if (Math.abs(s.at - at) > 1e-6) bad.push(`${r.n}: a gap at ${at}`); if (s.at % BEAT) bad.push(`${r.n}: a cut off the beat at ${s.at}`); at = s.at + s.len; }
  if (at !== r.len) bad.push(`${r.n}: runs ${at} s of ${r.len}`);
}
console.log('end card:', (await pg.evaluate(() => window.__reel.end())).join(' / '));
await st.close();
if (bad.length) { console.error(`\n${bad.join('\n')}`); process.exit(1); }
