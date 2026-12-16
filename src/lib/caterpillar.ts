/**
 * The Caterpillar Builds Its Own Unbecoming (Mythmaking No. 3): the cards,
 * read at build time from the two approved copy files so no line of the
 * essay is retyped.
 *
 *   _incoming/handoff-2026-12-15-caterpillar/acts-1-2-reference.html
 *       Acts I and II as approved in the review page (version
 *       1797376806-59c4). Each card's markup is taken as it stands, with its
 *       no-break spaces and quotation marks. Three pieces of review chrome
 *       come out, as the build spec asks: the hero's "Mythmaking" line
 *       (SeriesMark and Byline take its place on the page), the cue "Acts I
 *       and II of four · scroll" (now the one word "scroll"), and the closing
 *       "Next: The Unbecoming" card.
 *
 *   _incoming/handoff-2026-12-15-caterpillar/copy-acts-3-4.md
 *       Acts III and IV as approved (copy doc rev 732). Each numbered item
 *       is one card; a paragraph set wholly in bold is a big line (p.big),
 *       bold inside a paragraph stays bold. Straight double quotes become
 *       the curly pair Acts I and II use; apostrophes stay straight, as they
 *       are in Acts I and II.
 *
 * On every paragraph and heading the last two words are joined with a
 * no-break space, so no word sits alone on a last line (Acts I and II
 * already carry them). The build stops if either file is not the approved
 * one, or if its shape is not the one this reader expects.
 *
 * The canvas draws some of the essay's own words; they are marked here, in
 * place, so the drawing reads them from the page (data-cbu-word):
 *   broth   VIII The Broth, stop 3: the three quoted lines
 *   worthy  XI The Memory, stop 8: the quoted word
 *   lamp    XII Emergence, stop 9: the four who are waited on
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const DIR = '_incoming/handoff-2026-12-15-caterpillar';
export const CATERPILLAR_SOURCES = {
  'acts-1-2-reference.html': 'dd986ad85b1ec384bf48268abd0dd8bf439457d45ee1fb47730b70a7a988d04a',
  'copy-acts-3-4.md': '1699bc74edd370b40176ca906090197df73bc092ec7a9b6390d697bbe37ef326',
} as const;

export interface CbuStop {
  kind: 'stop';
  /** The card's inner markup. */
  html: string;
  /** A full-frame card, centred (the hero, the act titles, the last line). */
  center?: boolean;
}
export interface CbuBumper {
  kind: 'bumper';
  /** Named in the iw:bumper event: `<scene>-<n>`, n the copy stop it follows. */
  name: string;
  /** Height at 860px and up, and below. */
  desk: string;
  phone: string;
}
export interface CbuSection {
  /** The scene the canvas draws for it. */
  scene: string;
  /** "VII · The Spin", for the rail and the corner tag; absent on the hero and the act cards. */
  mv?: string;
  items: (CbuStop | CbuBumper)[];
}

/**
 * The bumper map (build spec, "Bumper map"): after which stop of a movement
 * each sits (the title card is stop 0), and its height on a desktop and a
 * phone. "Before stop n" is after stop n - 1.
 */
export const BUMPERS: Record<string, [number, string, string][]> = {
  wall: [[2, '120vh', '100vh'], [13, '120vh', '100vh'], [17, '120vh', '100vh']],
  signal: [[2, '120vh', '100vh']],
  spin: [[6, '140vh', '120vh']],
  broth: [[1, '120vh', '100vh'], [4, '140vh', '120vh']],
  discs: [[8, '120vh', '100vh']],
  emergence: [[4, '120vh', '100vh'], [15, '160vh', '140vh']],
};

/**
 * Stops after the title card, by movement, for Acts III and IV (build spec
 * headings). Acts I and II are the review page's own cards: it has 5, 5, 6,
 * 18, 5 and 7 where the spec's summary table says 6, 5, 6, 18, 6 and 8, and
 * the approved page is what is built.
 */
export const STOPS: Record<string, number> = {
  spin: 11, broth: 11, breath: 7, discs: 10, memory: 10, emergence: 16,
};

const SCENE: Record<string, string> = {
  VII: 'spin', VIII: 'broth', IX: 'breath', X: 'discs', XI: 'memory', XII: 'emergence',
};

function source(name: keyof typeof CATERPILLAR_SOURCES): string {
  const bytes = readFileSync(resolve(process.cwd(), DIR, name));
  const sha = createHash('sha256').update(bytes).digest('hex');
  if (sha !== CATERPILLAR_SOURCES[name]) throw new Error(`caterpillar: ${name} is not the approved file (sha256 ${sha.slice(0, 16)}…).`);
  return bytes.toString('utf8');
}

function once(html: string, find: string, put: string, what: string): string {
  const parts = html.split(find);
  if (parts.length !== 2) throw new Error(`caterpillar: expected ${what} once, found it ${parts.length - 1} times.`);
  return parts.join(put);
}

/* ---- Acts I and II: the review page's own cards ---------------------- */

function actsOneTwo(): CbuSection[] {
  const html = source('acts-1-2-reference.html');
  const main = html.match(/<main>\n([\s\S]*?)\n<\/main>/);
  if (!main) throw new Error('caterpillar: the reference page has no <main>.');
  const out: CbuSection[] = [];
  for (const m of main[1].matchAll(/<section data-scene="([a-z0-9]+)"(?: data-mv="([^"]+)")?>\n([\s\S]*?)\n<\/section>/g)) {
    const [, scene, mv, body] = m;
    if (scene === 'end') continue; /* "Next: The Unbecoming": review chrome */
    const items: (CbuStop | CbuBumper)[] = [];
    let n = -1;
    for (const chunk of body.split(/\n(?=\s*<div class="(?:stop|bumper)")/)) {
      const c = chunk.trim();
      if (c === '<div class="bumper"></div>') {
        items.push({ kind: 'bumper', name: `${scene}-${n}`, desk: '', phone: '' });
        continue;
      }
      const s = c.match(/^<div class="stop( center)?"><div class="card">\n?([\s\S]*?)\s*<\/div><\/div>$/);
      if (!s) throw new Error(`caterpillar: ${scene}: a card the reader does not know:\n${c.slice(0, 120)}`);
      n++;
      items.push({ kind: 'stop', html: s[2].replace(/^\s+/gm, '').trim(), ...(s[1] && { center: true }) });
    }
    out.push({ scene, ...(mv && { mv }), items });
  }
  const hero = out.find((s) => s.scene === 'hero')?.items[0] as CbuStop | undefined;
  if (!hero) throw new Error('caterpillar: the reference page has no hero.');
  hero.html = once(hero.html, '<div class="mono">Mythmaking</div>\n', '', 'the hero\'s series line');
  hero.html = once(hero.html, '<div class="mono cue">Acts I and II of four &nbsp;·&nbsp; scroll</div>', '<div class="mono cue">scroll</div>', 'the hero cue');
  return out;
}

/* ---- Acts III and IV: the copy doc ---------------------------------- */

const ROMAN = /^(VII|VIII|IX|X|XI|XII) · (.+)$/;

/** The last two words of a line, joined (the space before the last word becomes a no-break space). */
export function keepLastTwo(s: string): string {
  const i = s.lastIndexOf(' ');
  return i < 0 ? s : `${s.slice(0, i)}&nbsp;${s.slice(i + 1)}`;
}

/** Straight double quotes to the curly pair, in order; the count must be even. */
function curl(s: string, where: string): string {
  const n = (s.match(/"/g) || []).length;
  if (n % 2) throw new Error(`caterpillar: ${where}: an unpaired quotation mark.`);
  let open = true;
  return s.replace(/"/g, () => ((open = !open) ? '&rdquo;' : '&ldquo;'));
}

function paragraph(md: string, where: string): string {
  if (/[<>&]/.test(md)) throw new Error(`caterpillar: ${where}: markup in the copy.`);
  const whole = md.match(/^\*\*([^*]+)\*\*$/);
  const text = keepLastTwo(curl(whole ? whole[1] : md, where));
  if (whole) return `<p class="big">${text}</p>`;
  const html = text.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  if (html.includes('*')) throw new Error(`caterpillar: ${where}: emphasis the reader does not know.`);
  return `<p>${html}</p>`;
}

function actsThreeFour(): CbuSection[] {
  const md = source('copy-acts-3-4.md');
  const start = md.indexOf('\n## Act III · ');
  const end = md.indexOf('\n## Fact check');
  if (start < 0 || end < 0) throw new Error('caterpillar: the copy file has no Act III or no Fact check.');
  const out: CbuSection[] = [];
  let sec: CbuSection | null = null;
  let item: string[][] | null = null;
  const close = () => {
    if (!sec || !item) return;
    const where = `${sec.mv} stop ${sec.items.length}`;
    const ps = item.filter((p) => p.length).map((p) => paragraph(p.join(' '), where));
    sec.items.push({ kind: 'stop', html: ps.join('\n') });
    item = null;
  };
  for (const raw of md.slice(start + 1, end).split('\n')) {
    const line = raw.replace(/\s+$/, '');
    const act = line.match(/^## Act (III|IV) · (.+)$/);
    if (act) {
      close();
      out.push({ scene: act[1] === 'III' ? 'act3' : 'act4', items: [{ kind: 'stop', center: true, html: `<div class="num">ACT ${act[1]}</div>\n<h2>${keepLastTwo(act[2])}</h2>` }] });
      sec = null;
      continue;
    }
    const mv = line.match(/^### (.+)$/);
    if (mv) {
      close();
      const r = mv[1].match(ROMAN);
      if (!r) throw new Error(`caterpillar: a movement heading the reader does not know: ${mv[1]}`);
      sec = { scene: SCENE[r[1]], mv: mv[1], items: [{ kind: 'stop', html: `<div class="num">${r[1]}</div><h3>${keepLastTwo(r[2])}</h3>` }] };
      out.push(sec);
      continue;
    }
    const num = line.match(/^(\d+)\. (.+)$/);
    if (num) {
      close();
      if (!sec) throw new Error('caterpillar: a numbered card outside a movement.');
      if (Number(num[1]) !== sec.items.length) throw new Error(`caterpillar: ${sec.mv}: card ${num[1]} out of order.`);
      item = [[num[2].trim()]];
      continue;
    }
    if (!line.trim()) {
      if (item && item[item.length - 1].length) item.push([]);
      continue;
    }
    if (!item || !/^\s{3,}\S/.test(line)) throw new Error(`caterpillar: a line outside a card: ${line.slice(0, 60)}`);
    item[item.length - 1].push(line.trim());
  }
  close();
  return out;
}

/* ---- Words the canvas draws ----------------------------------------- */

function mark(sections: CbuSection[], scene: string, n: number, fn: (html: string) => string) {
  const st = sections.find((s) => s.scene === scene)?.items.filter((i): i is CbuStop => i.kind === 'stop')[n];
  if (!st) throw new Error(`caterpillar: no stop ${n} in ${scene}.`);
  st.html = fn(st.html);
}

function marks(sections: CbuSection[]) {
  /* VIII 3: the three quoted lines, each a paragraph of its own. */
  mark(sections, 'broth', 3, (h) => {
    let k = 0;
    const r = h.replace(/<p>(&ldquo;[^<]*&rdquo;)<\/p>/g, (_m, q) => (k++, `<p data-cbu-word="broth">${q}</p>`));
    if (k !== 3) throw new Error(`caterpillar: The Broth stop 3 has ${k} quoted lines, not 3.`);
    return r;
  });
  /* XI 8: the quoted word. */
  mark(sections, 'memory', 8, (h) => {
    const m = h.match(/&ldquo;([A-Za-z]+)/g);
    if (!m || m.length !== 1) throw new Error('caterpillar: The Memory stop 8 should quote one word.');
    return h.replace(/&ldquo;([A-Za-z]+)/, '&ldquo;<span data-cbu-word="worthy">$1</span>');
  });
  /* XII 9: the four who are waited on ("a parent, a doctrine, a boss, a crowd"). */
  mark(sections, 'emergence', 9, (h) => {
    const re = /\b(a [a-z]+), (a [a-z]+), (a [a-z]+), (a [a-z]+)\b/g;
    const found = h.match(re);
    if (!found || found.length !== 1) throw new Error('caterpillar: Emergence stop 9 should name four in one list.');
    return h.replace(re, (_m, ...w: string[]) => w.slice(0, 4).map((x) => `<span data-cbu-word="lamp">${x}</span>`).join(', '));
  });
}

/* ---- The whole piece ------------------------------------------------ */

let cache: CbuSection[] | undefined;

export function caterpillarSections(): CbuSection[] {
  if (cache) return cache;
  const sections = [...actsOneTwo(), ...actsThreeFour()];
  const order = ['hero', 'act1', 'gray', 'ought', 'skin', 'act2', 'wall', 'signal', 'question', 'act3', 'spin', 'broth', 'breath', 'discs', 'act4', 'memory', 'emergence'];
  const got = sections.map((s) => s.scene).join(' ');
  if (got !== order.join(' ')) throw new Error(`caterpillar: the movements are not the twelve in order: ${got}`);
  for (const s of sections) {
    const stops = s.items.filter((i) => i.kind === 'stop').length - 1;
    if (STOPS[s.scene] !== undefined && stops !== STOPS[s.scene]) throw new Error(`caterpillar: ${s.scene} has ${stops} stops, the spec ${STOPS[s.scene]}.`);
  }
  /* Bumpers: Acts I and II carry theirs where the map has them; III and IV get the map's. */
  for (const s of sections) {
    const map = BUMPERS[s.scene] ?? [];
    const built = s.items.filter((i) => i.kind === 'bumper') as CbuBumper[];
    if (built.length) {
      if (built.map((b) => b.name).join() !== map.map(([after]) => `${s.scene}-${after}`).join()) throw new Error(`caterpillar: ${s.scene}: the built bumpers are not where the map has them.`);
      built.forEach((b, i) => Object.assign(b, { desk: map[i][1], phone: map[i][2] }));
      continue;
    }
    for (const [after, desk, phone] of [...map].reverse()) {
      let n = -1, at = -1;
      s.items.forEach((it, i) => { if (it.kind === 'stop' && ++n === after) at = i; });
      if (at < 0) throw new Error(`caterpillar: ${s.scene}: no stop ${after} for a bumper.`);
      s.items.splice(at + 1, 0, { kind: 'bumper', name: `${s.scene}-${after}`, desk, phone });
    }
  }
  /* XII 16, the title line, stands alone and centred. */
  const last = sections[sections.length - 1].items.at(-1) as CbuStop;
  last.center = true;
  marks(sections);
  return (cache = sections);
}

/** The movements for the rail and the corner tag, in order, with a gap between acts. */
export function caterpillarRail(): ({ k: string; n: string; name: string } | null)[] {
  const out: ({ k: string; n: string; name: string } | null)[] = [];
  for (const s of caterpillarSections()) {
    if (!s.mv) {
      if (s.scene.startsWith('act') && s.scene !== 'act1') out.push(null);
      continue;
    }
    const [n, name] = s.mv.split(' · ');
    out.push({ k: s.scene, n, name });
  }
  return out;
}

/* ---- The ledger: the copy doc's fact check, carried as it is --------- */

function inlineMd(s: string, where: string, keep = false): string {
  if (/[<>]/.test(s)) throw new Error(`caterpillar: ${where}: markup in the ledger.`);
  const links: string[] = [];
  let out = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_m, t: string, u: string) => {
    links.push(`<a href="${u.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">${t.replace(/&/g, '&amp;')}</a>`);
    return `\u0000${links.length - 1}\u0000`;
  });
  out = curl(out.replace(/&/g, '&amp;'), where).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  /* The no-break space goes in while each link is still one token, so it never lands inside a tag. */
  if (keep) out = keepLastTwo(out);
  return out.replace(/\u0000(\d+)\u0000/g, (_m, i: string) => links[Number(i)]);
}

/**
 * The "Fact check" section of the copy doc as markup: its opening line, the
 * table of claims and sources, the note on XII 10, and its two lists (lines
 * resting on thinner ground, and what was left out on purpose).
 */
export function caterpillarLedger(): string {
  const md = source('copy-acts-3-4.md');
  const start = md.indexOf('\n## Fact check\n');
  const end = md.indexOf('\n## Visual sketches');
  if (start < 0 || end < 0) throw new Error('caterpillar: the copy file has no Fact check.');
  const out: string[] = [];
  let list: string[] | null = null;
  let table: string[][] | null = null;
  const flush = () => {
    if (list) out.push(`<ul>\n${list.map((li) => `<li>${li}</li>`).join('\n')}\n</ul>`);
    if (table) {
      const [head, ...rows] = table;
      out.push(
        `<table>\n<thead><tr>${head.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead>\n<tbody>\n` +
          rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('\n') +
          '\n</tbody>\n</table>',
      );
    }
    list = null;
    table = null;
  };
  for (const line of md.slice(start + 1, end).split('\n')) {
    const where = `ledger: ${line.slice(0, 40)}`;
    if (!line.trim()) { flush(); continue; }
    const h = line.match(/^(##|###) (.+)$/);
    if (h) { flush(); out.push(h[1] === '##' ? `<h2>${inlineMd(h[2], where, true)}</h2>` : `<h3>${inlineMd(h[2], where, true)}</h3>`); continue; }
    if (line.startsWith('| ')) {
      if (/^\|[\s|:-]+\|$/.test(line)) continue;
      (table ??= []).push(line.slice(2, -2).split(' | ').map((c) => inlineMd(c.trim(), where)));
      continue;
    }
    if (line.startsWith('- ')) { (list ??= []).push(inlineMd(line.slice(2), where, true)); continue; }
    flush();
    out.push(`<p>${inlineMd(line, where, true)}</p>`);
  }
  flush();
  return out.join('\n');
}
