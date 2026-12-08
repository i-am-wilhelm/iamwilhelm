/**
 * No two pieces may share a series and a number. src/lib/pieces.ts runs
 * this over every gallery entry and every live writings entry before it
 * lists anything, so a clash stops the build (Horoskopos and The Pit both
 * carried Machines No. 2 until December 2026, and nothing caught it).
 *
 * A scroll page and its writings entry are one piece under one id and carry
 * the same pair by rule (src/lib/pieces.ts), as do a scroll page and a
 * reading under the same id (PHARMAKON and its headnote): an id met twice
 * under one number is the same piece, not a clash.
 *
 * Plain TypeScript with no Astro imports, so tests/series/ can run it.
 */
export interface Numbered {
  id: string;
  series?: string;
  seriesNo?: number;
}

/** One line per series number held by more than one piece; empty when there is none. */
export function numberClashes(entries: Iterable<Numbered>): string[] {
  const holders = new Map<string, Set<string>>();
  for (const { id, series, seriesNo } of entries) {
    if (series === undefined || seriesNo === undefined) continue;
    const key = `${series} No. ${seriesNo}`;
    if (!holders.has(key)) holders.set(key, new Set());
    holders.get(key)!.add(id);
  }
  return [...holders]
    .filter(([, ids]) => ids.size > 1)
    .map(([key, ids]) => `${key} is held by ${[...ids].sort().join(' and ')}.`);
}
