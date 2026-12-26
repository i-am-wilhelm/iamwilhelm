/**
 * The Song That Cannot Close, scene 6-H: counts the numbered asteroids by
 * distance from the Sun (semi-major axis), 2.00 to 3.50 AU in 150 bins of
 * 0.01 AU, from NASA JPL's Small-Body Database, and writes them beside the
 * date they were fetched to src/scripts/scroll-art/song/belt.json.
 *
 *   node scripts/song-belt.mjs
 *
 * The page never calls JPL; it ships the counts. Run this again only to
 * bring them up to date.
 */
import { writeFileSync } from 'node:fs';

const url = new URL('https://ssd-api.jpl.nasa.gov/sbdb_query.api');
url.search = new URLSearchParams({ fields: 'a', 'sb-kind': 'a', 'sb-ns': 'n', 'full-prec': 'true', 'sb-cdata': JSON.stringify({ AND: ['a|RG|2.0|3.5'] }) }).toString();
const res = await fetch(url);
if (!res.ok) throw new Error(`JPL answered ${res.status}`);
const { data, count, signature } = await res.json();
const bins = new Array(150).fill(0);
for (const [a] of data) { const i = Math.floor((Number(a) - 2) * 100 + 1e-9); if (i >= 0 && i < 150) bins[i]++; }
const total = bins.reduce((s, n) => s + n, 0);
if (total < 0.99 * Number(count)) throw new Error(`only ${total} of ${count} were counted`);
const file = new URL('../src/scripts/scroll-art/song/belt.json', import.meta.url);
writeFileSync(file, `${JSON.stringify({ source: signature.source, fetched: new Date().toISOString().slice(0, 10), from: 2, step: 0.01, total, bins })}\n`);
console.log(`${total} asteroids in ${bins.length} bins`);
