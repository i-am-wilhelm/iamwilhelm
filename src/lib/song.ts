/**
 * The Song That Cannot Close: the cards, read at build time from the
 * approved copy so no line of the essay is retyped.
 *
 *   _incoming/handoff-2026-12-26-song/copy-act-1.md
 *   _incoming/handoff-2026-12-26-song/copy-act-2.md
 *   _incoming/handoff-2026-12-26-song/copy-act-3.md
 *       Act I (the prologue, movements 1 and 2), Act II (movements 3 and 4)
 *       and Act III (movements 5 to 7), each with its fact check, cut whole
 *       from the copy doc's export (SOURCES.md there). Each paragraph under
 *       a movement heading is one card, numbered as in the build spec:
 *       P.01 to P.05, then M1.01, M2.01 and on.
 *
 * The last two words of a card are joined with a no-break space, so no word
 * sits alone on a last line. The build stops if the file is not the approved
 * one or a movement has a different number of cards from the spec.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const SONG_DIR = '_incoming/handoff-2026-12-26-song';
export const SONG_SOURCES = {
  'copy-act-1.md': '4960a9720866a2eacba0b2d76d0df272cbf6cb9852a90b14fbcd41f126b8295c',
  'copy-act-2.md': '06813bd34fafe041fd42a171052f966814002a2f19a4ae8ed2d7feb09e3e3c18',
  'copy-act-3.md': 'f7df39d16d2f98e2cecfb7e42bbffaaa8e0a8f7ad62df96cdcf41b6ef536633e',
} as const;

/** Cards per movement, from the build spec ("The stage"). */
export const CARDS: Record<string, number> = { P: 5, M1: 9, M2: 13, M3: 24, M4: 30, M5: 26, M6: 28, M7: 33 };

/** Cards whose scroll track is 2.5 times its normal length (build spec, "Bumpers, keys and modes"). */
export const BUMPERS: Record<string, string> = {
  'M1.01': 'zeros-silence',
  'M1.05': 'one-steps-out',
  'M2.06': 'the-flood',
  'M3.11': 'aim-him-sideways',
  'M3.18': 'the-formula',
  'M3.19': 'five-gods',
  'M3.20': 'the-quarter-turn',
  'M4.19': 'the-comma-named',
  'M4.29': 'so-it-moves',
  'M5.14': 'the-box-as-law',
  'M5.18': 'an-instrument',
  'M5.25': 'the-box-of-gods',
  'M6.20': 'the-breaking-rings',
  'M6.27': 'so-it-turns',
  'M7.11': 'the-box-fails',
  'M7.15': 'omega-named',
  'M7.28': 'the-silence',
  'M7.31': 'the-reprise',
  'M7.33': 'the-last-card',
};

export interface SongCard {
  /** "P.01", "M2.13". */
  id: string;
  html: string;
  /** The bumper's name, when the card carries one. */
  bumper?: string;
}
export interface SongMovement {
  key: string;
  /** "Prologue", "Movement 1". */
  label: string;
  name: string;
  cards: SongCard[];
}

function source(name: keyof typeof SONG_SOURCES): string {
  const bytes = readFileSync(resolve(process.cwd(), SONG_DIR, name));
  const sha = createHash('sha256').update(bytes).digest('hex');
  if (sha !== SONG_SOURCES[name]) throw new Error(`song: ${name} is not the approved file (sha256 ${sha.slice(0, 16)}…).`);
  return bytes.toString('utf8');
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s: string) => esc(s).replace(/"/g, '&quot;');

/** The space before the last word becomes a no-break space. */
export function keepLastTwo(s: string): string {
  const i = s.lastIndexOf(' ');
  return i < 0 ? s : `${s.slice(0, i)}&nbsp;${s.slice(i + 1)}`;
}

/** The one card that is a formula, as the copy writes it, and its markup. */
const FORMULA = '```latex\ne^{i\\pi} + 1 = 0\n```';
const FORMULA_HTML = '<p class="song-formula"><i>e</i><sup><i>iπ</i></sup> + 1 = 0</p>';

export function songMovements(): SongMovement[] {
  const acts = (Object.keys(SONG_SOURCES) as (keyof typeof SONG_SOURCES)[]).map(source);
  const out: SongMovement[] = [];
  for (const chunk of acts.flatMap((md) => md.slice(0, md.indexOf('\n## Fact check')).split(/\n### /).slice(1))) {
    const [head, ...rest] = chunk.split('\n');
    const m = head.match(/^(Prologue|Movement (\d)): (.+)$/);
    if (!m) throw new Error(`song: a movement heading the reader does not know: ${head}`);
    const key = m[2] ? `M${m[2]}` : 'P';
    const paras = rest.join('\n').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (paras.length !== CARDS[key]) throw new Error(`song: ${head} has ${paras.length} cards, the spec ${CARDS[key]}.`);
    out.push({
      key,
      label: m[1],
      name: m[3],
      cards: paras.map((p, i) => {
        if (p !== FORMULA && /[*_`[\]|]|^#/.test(p)) throw new Error(`song: ${key}.${i + 1}: markup in the copy.`);
        const id = `${key}.${String(i + 1).padStart(2, '0')}`;
        return { id, html: p === FORMULA ? FORMULA_HTML : `<p>${keepLastTwo(esc(p))}</p>`, ...(BUMPERS[id] && { bumper: BUMPERS[id] }) };
      }),
    });
  }
  if (out.map((m) => m.key).join() !== Object.keys(CARDS).join()) throw new Error('song: the movements are not the ones in the spec, in order.');
  return out;
}

/** Markdown links to anchors, everything else escaped. */
function inline(s: string): string {
  let out = '';
  let at = 0;
  for (const m of s.matchAll(/\[([^\]]+)\]\((?:<(https?:\/\/[^>\s]+)>|(https?:\/\/[^)\s]+))\)/g)) {
    out += `${esc(s.slice(at, m.index))}<a href="${attr(m[2] ?? m[3])}">${esc(m[1])}</a>`;
    at = m.index! + m[0].length;
  }
  return out + esc(s.slice(at));
}

/** The copy doc's fact checks as markup, act by act: the opening line, the table and the notes. */
export const songLedger = () => (Object.keys(SONG_SOURCES) as (keyof typeof SONG_SOURCES)[]).map(ledger).join('\n');

function ledger(name: keyof typeof SONG_SOURCES): string {
  const md = source(name);
  const lines = md.slice(md.indexOf('## Fact check')).split('\n');
  const out: string[] = [];
  let rows: string[][] = [];
  const flush = () => {
    if (!rows.length) return;
    const [head, ...body] = rows;
    out.push(
      `<table><thead><tr>${head.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>` +
        `${body.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
    );
    rows = [];
  };
  for (const line of lines) {
    if (/^\|[\s|:-]+\|$/.test(line)) continue;
    if (line.startsWith('| ')) {
      rows.push(line.slice(2, -2).split(' | ').map((c) => inline(c.trim())));
      continue;
    }
    flush();
    if (line.startsWith('## ')) out.push(`<h2>${esc(line.slice(3))}</h2>`);
    else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
  }
  flush();
  return out.join('\n');
}
