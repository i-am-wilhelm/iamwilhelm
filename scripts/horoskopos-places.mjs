/**
 * Builds the Horoskopos birthplace lists in public/machines/natal/:
 *
 *   cities.json        every place of 15,000 people or more (loaded when the chart library opens)
 *   cities-towns.json  every place of 1,000 to 14,999 people (loaded only when a search needs it)
 *
 * The data is GeoNames (https://www.geonames.org/, CC BY 4.0) as packaged by
 * the npm package `i18n-cities`. That package is read as text, never run, so
 * it does not need installing:
 *
 *   mkdir /tmp/places && cd /tmp/places
 *   npm pack i18n-cities@1.2.0 && tar -xzf i18n-cities-1.2.0.tgz
 *   node scripts/horoskopos-places.mjs /tmp/places/package/dist
 *
 * The same input gives byte-identical files. Not part of the site build:
 * run it by hand to move to a newer GeoNames snapshot.
 *
 * Both files: { tz: [IANA zone, ...], c: [[name, region, country, lat, lon, tz index, other names?], ...] }
 * in descending population order (the order is the ranking). `region` is the
 * state's postal code in the US and the first-level region's name elsewhere.
 * `other names` is there only when a place has them: what the place is called
 * in German, Spanish, French, Italian, Dutch, Portuguese and Catalan, and a
 * short list of former names (FORMER below), joined with "|".
 * cities.json also carries `n` (country code to name) and `us` (state code to name).
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(root, 'public/machines/natal');
const SPLIT = 15000;

/** Names a place used to go by, or is widely known by. [country, current name(s) to look for, names to add]. */
const FORMER = [
  ['IN', ['Mumbai'], ['Bombay']], ['IN', ['Chennai'], ['Madras']], ['IN', ['Kolkata'], ['Calcutta']], ['IN', ['Bengaluru'], ['Bangalore']],
  ['IN', ['Pune'], ['Poona']], ['IN', ['Varanasi'], ['Benares']], ['IN', ['Thiruvananthapuram'], ['Trivandrum']], ['IN', ['Kochi'], ['Cochin']],
  ['VN', ['Ho Chi Minh City'], ['Saigon']], ['MM', ['Yangon'], ['Rangoon']], ['BD', ['Dhaka'], ['Dacca']],
  ['CN', ['Beijing'], ['Peking']], ['CN', ['Guangzhou'], ['Canton']], ['CN', ['Nanjing'], ['Nanking']], ['CN', ['Chongqing'], ['Chungking']],
  ['RU', ['Saint Petersburg'], ['Leningrad', 'Petrograd', 'St Petersburg']], ['RU', ['Volgograd'], ['Stalingrad']],
  ['RU', ['Yekaterinburg'], ['Sverdlovsk', 'Ekaterinburg']], ['RU', ['Nizhniy Novgorod', 'Nizhny Novgorod'], ['Gorky', 'Nizhny Novgorod']],
  ['RU', ['Samara'], ['Kuybyshev']], ['RU', ['Kaliningrad'], ['Konigsberg']],
  ['TR', ['Istanbul'], ['Constantinople']], ['UA', ['Kyiv'], ['Kiev']], ['UA', ['Lviv'], ['Lvov', 'Lwow', 'Lemberg']], ['UA', ['Odesa', 'Odessa'], ['Odessa']],
  ['UA', ['Kharkiv'], ['Kharkov']], ['UA', ['Dnipro'], ['Dnipropetrovsk', 'Dnepropetrovsk']],
  ['PL', ['Gdańsk'], ['Danzig']], ['PL', ['Wrocław'], ['Breslau']], ['PL', ['Szczecin'], ['Stettin']],
  ['DE', ['Chemnitz'], ['Karl-Marx-Stadt']], ['SK', ['Bratislava'], ['Pressburg']], ['EE', ['Tallinn'], ['Reval']],
  ['KZ', ['Astana'], ['Nur-Sultan', 'Akmola', 'Tselinograd']], ['KZ', ['Almaty'], ['Alma-Ata']],
  ['KG', ['Bishkek'], ['Frunze']], ['GE', ['Tbilisi'], ['Tiflis']], ['IL', ['Tel Aviv'], ['Tel Aviv-Yafo', 'Jaffa']],
  ['US', ['New York City'], ['NYC']], ['US', ['Los Angeles'], ['LA']],
];

/** A JS literal of strings and numbers as JSON text: single-quoted strings are re-quoted, nothing is evaluated. */
function toJson(t) {
  let out = '', i = 0;
  while (i < t.length) {
    const ch = t[i];
    if (ch === '"') { let j = i + 1; while (t[j] !== '"') j += t[j] === '\\' ? 2 : 1; out += t.slice(i, j + 1); i = j + 1; }
    else if (ch === "'") {
      let j = i + 1, buf = '';
      while (t[j] !== "'") { if (t[j] === '\\') { buf += t[j + 1] === "'" ? "'" : t.slice(j, j + 2); j += 2; } else { buf += t[j] === '"' ? '\\"' : t[j]; j++; } }
      out += '"' + buf + '"'; i = j + 1;
    } else { let j = i; while (j < t.length && t[j] !== '"' && t[j] !== "'") j++; out += t.slice(i, j); i = j; }
  }
  return out;
}
const keys = (t) => t.replace(/([{,]\s*)([A-Za-z_]\w*):/g, '$1"$2":');
/** The value assigned to `var name = ...;` in a bundled data file, up to the next `var`. */
function grab(src, name, next) {
  const k = '\nvar ' + name + ' = ', a = src.indexOf(k), b = src.indexOf(';\nvar ' + next + ' = ', a);
  if (a < 0 || b < 0) throw new Error('cannot find ' + name + ' in the data file');
  return src.slice(a + k.length, b);
}
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[.'’`]/g, '').replace(/[-/]/g, ' ').replace(/\s+/g, ' ').trim();

const dist = process.argv[2];
if (!dist) { console.error('usage: node scripts/horoskopos-places.mjs <path to i18n-cities/dist>'); process.exit(1); }
const file = readdirSync(dist).find((f) => /^cities-1000-.*\.js$/.test(f));
if (!file) throw new Error('no cities-1000-*.js in ' + dist);
const src = readFileSync(resolve(dist, file), 'utf8');
const countries = JSON.parse(keys(toJson(grab(src, 'countries', 'regions'))));
const regions = JSON.parse(toJson(grab(src, 'regions', 'cities')));
const cities = JSON.parse(toJson(grab(src, 'cities', 'cities_1000_default')));

/* Other names: the seven translations first, then the former names. */
const other = new Map();
const add = (id, name, own) => { const f = fold(name); if (!f || f === fold(own) || !/^[a-z0-9 ]+$/.test(f)) return; const set = other.get(id) || new Set(); set.add(f); other.set(id, set); };
const byId = new Map(cities.map((c) => [c[0], c]));
for (const lang of ['de', 'es', 'fr', 'it', 'nl', 'pt', 'ca']) {
  const t = readFileSync(resolve(dist, 'locales', lang + '.js'), 'utf8');
  const k = t.indexOf('cities: {'); if (k < 0) throw new Error('no city names in locales/' + lang + '.js');
  let depth = 0, end = k + 8; for (let i = end; i < t.length; i++) { if (t[i] === '"') { i++; while (t[i] !== '"') i += t[i] === '\\' ? 2 : 1; continue; } if (t[i] === '{') depth++; else if (t[i] === '}' && --depth === 0) { end = i + 1; break; } }
  const names = JSON.parse(toJson(t.slice(k + 8, end)));
  for (const id in names) { const c = byId.get(+id); if (c) add(c[0], names[id], c[1]); }
}
for (const [cc, now, was] of FORMER) {
  const c = cities.find((x) => x[4] === cc && now.includes(x[1]));
  if (!c) { console.warn('former names: no place called ' + now.join(' or ') + ' in ' + cc); continue; }
  for (const w of was) add(c[0], w, c[1]);
}

/* Rows, with places of one name, region and country within a few kilometres of a larger one dropped (districts listed twice). */
const seen = new Map(), rows = [[], []];
let dropped = 0;
for (const [id, name, lat, lon, cc, adm, pop, zone] of cities) {
  const region = cc === 'US' ? adm : (regions[cc + '.' + adm] || '').trim();
  const key = fold(name) + '|' + region + '|' + cc, near = seen.get(key) || [];
  if (near.some((p) => Math.abs(p[0] - lat) < 0.05 && Math.abs(p[1] - lon) < 0.05)) { dropped++; continue; }
  near.push([lat, lon]); seen.set(key, near);
  const row = [name, region, cc, Math.round(lat * 100) / 100, Math.round(lon * 100) / 100, zone];
  if (other.has(id)) row.push([...other.get(id)].join('|'));
  rows[pop >= SPLIT ? 0 : 1].push(row);
}
function pack(list, extra) {
  const tz = [], at = new Map();
  for (const r of list) { if (!at.has(r[5])) { at.set(r[5], tz.length); tz.push(r[5]); } r[5] = at.get(r[5]); }
  return JSON.stringify(Object.assign({ tz }, extra, { c: list }));
}
const n = {}; for (const cc of Object.keys(countries).sort()) n[cc] = countries[cc].trim();
const us = {}; for (const k of Object.keys(regions).sort()) if (k.startsWith('US.')) us[k.slice(3)] = regions[k];
writeFileSync(resolve(OUT, 'cities.json'), pack(rows[0], { source: 'GeoNames (geonames.org), CC BY 4.0, via i18n-cities; see README.md', n, us }));
writeFileSync(resolve(OUT, 'cities-towns.json'), pack(rows[1], {}));
console.log('cities.json: ' + rows[0].length + ' places; cities-towns.json: ' + rows[1].length + ' places; ' + dropped + ' doubles dropped; ' + other.size + ' places with other names');
