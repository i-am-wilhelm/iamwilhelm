/**
 * The Painted Stoa: which pieces hang in the colonnade between Room I and
 * Room II on the homepage (components/museum/rooms/Stoa.astro). The newest
 * scroll pages hang there first, five at a time, then move to their drawers
 * in the Plan Chest below.
 *
 *   - Machines are instruments, not paintings: they stay out.
 *   - A gallery entry with `newlyHung: false` stays out (client-site
 *     designs hung as work: Murta for Governor, the LLA homepage).
 *   - Newest `date` first; two pieces hung at the same instant go by the
 *     higher catalogue `order` first, so the order never rests on file
 *     order (Cannot Be Uninstalled, 6.8, before The So-Called Count, 6.7).
 *
 * Plain TypeScript with no Astro imports, so tests/newly-hung/ can run it.
 * src/lib/pieces.ts (getNewlyHung) runs it over the collection.
 */
export interface Hangable {
  date: Date;
  /** The catalogue `order` from the gallery entry. */
  order: number;
  series?: string;
  newlyHung?: boolean;
}

/** How many pieces the Stoa hangs. */
export const STOA_SIZE = 5;

/** The newest `limit` pieces that may hang in the Stoa, newest first. */
export function pickNewlyHung<T extends Hangable>(pieces: readonly T[], limit = STOA_SIZE): T[] {
  return pieces
    .filter((p) => p.series !== 'machines' && p.newlyHung !== false)
    .sort((a, b) => b.date.valueOf() - a.date.valueOf() || b.order - a.order)
    .slice(0, limit);
}
