/**
 * How the collection is kept on the homepage: the scroll pages grouped by
 * series in one fixed order. The Plan Chest (components/museum/PlanChest.astro,
 * one drawer to a series) reads it, as the Archive's shelves did before it
 * (components/museum/Archive.astro, unmounted).
 */
import { series as registry, type SeriesId } from '../config/series';
import type { Piece } from './pieces';

/**
 * Shelf order. Futurist leads, with Money, the charts that left it, beside
 * it; a piece in no series is kept under "Elsewhere" (null); Seen, the long
 * shelf, closes the run. A series not named here follows these, in registry
 * order.
 */
export const SHELF: (SeriesId | null)[] = ['futurist', 'money', 'in-the-original', 'through-the-lens', 'mythmaking', 'living-legends', 'poems', 'machines', null, 'seen'];

/** The accent for pieces in no series. */
export const ELSEWHERE_ACCENT = '#7a5a1f';

export interface Bay {
  /** The series id; undefined for Elsewhere. */
  id?: SeriesId;
  name: string;
  href?: string;
  accent: string;
  /** The series' one-line statement from src/config/series.ts; undefined for Elsewhere. */
  statement?: string;
  boxes: Piece[];
}

/**
 * The pieces grouped by series in SHELF order: a series in number order,
 * Elsewhere in catalogue order (the order `pieces` arrives in, from
 * getScrollPieces). Empty series are left out.
 */
export function buildBays(pieces: Piece[]): Bay[] {
  const order: (SeriesId | null)[] = [...SHELF, ...(Object.keys(registry) as SeriesId[]).filter((id) => !SHELF.includes(id))];
  const bays: Bay[] = [];
  for (const id of order) {
    const boxes =
      id === null
        ? pieces.filter((p) => !p.series)
        : pieces.filter((p) => p.series === id).sort((a, b) => (a.seriesNo ?? 0) - (b.seriesNo ?? 0));
    if (!boxes.length) continue;
    bays.push(
      id === null
        ? { name: 'Elsewhere', accent: ELSEWHERE_ACCENT, boxes }
        : { id, name: registry[id].name, href: registry[id].href, accent: registry[id].accent, statement: registry[id].statement, boxes },
    );
  }
  return bays;
}
