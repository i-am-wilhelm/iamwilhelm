/**
 * The one view of everything on the site. Two collections feed it:
 *
 *   gallery   every framed piece is a scroll page (its own page under
 *             /gallery/, on Poem.astro or the descent treatment);
 *   writings  every `museum`-treatment entry is a reading, wall text at
 *             /writings/<id>/. The `descent` and `scrolly` entries are the
 *             scroll pages' meta and are represented by their gallery entry.
 *
 * Cards, rows, headers, series indexes, next-in-series and the feeds all
 * read from here, so a piece is numbered once and listed everywhere.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { series as registry, seriesLabel, type SeriesId } from '../config/series';
import { tags as tagRegistry, type TagId } from '../config/tags';
import { SITE_URL } from '../config/site';
import { numberClashes } from './series-numbers';
import { pickNewlyHung, STOA_SIZE } from './newly-hung';

export type PieceKind = 'scroll' | 'reading';

export interface Piece {
  id: string;
  kind: PieceKind;
  title: string;
  /** Site-root path, with trailing slash. */
  path: string;
  url: string;
  date: Date;
  /** One line: the gallery epigraph, or the reading's description. */
  line: string;
  /** Longer summary for feeds and meta. */
  description: string;
  verb?: string;
  series?: SeriesId;
  seriesNo?: number;
  /** "Futurist · No. 1", when in a series. */
  label?: string;
  /** Tags from src/config/tags.ts, in the order the entry lists them. */
  tags: TagId[];
  /** Share image path under public/, when the piece renders its own. */
  ogPath?: string;
  /** The plain-text twin (/gallery/<id>/twin/), for scroll pages. */
  twinPath?: string;
  gallery?: CollectionEntry<'gallery'>;
  writing?: CollectionEntry<'writings'>;
}

let cache: Promise<Piece[]> | undefined;

export function getPieces(): Promise<Piece[]> {
  return (cache ??= build());
}

async function build(): Promise<Piece[]> {
  const gallery = await getCollection('gallery');
  const writings = await getCollection('writings', ({ data }) => !data.draft);
  const byId = new Map(writings.map((w) => [w.id, w]));
  const pieces: Piece[] = [];

  /* Every number in a series is held by one piece (src/lib/series-numbers.ts). */
  const clashes = numberClashes([...gallery, ...writings].map((e) => ({ id: e.id, series: e.data.series, seriesNo: e.data.seriesNo })));
  if (clashes.length) throw new Error(`Two pieces share a series number. Renumber one:\n  ${clashes.join('\n  ')}`);

  for (const g of gallery) {
    if (g.data.status !== 'on-view' || !g.data.href) continue;
    const w = byId.get(g.id);
    if (w && (w.data.series !== g.data.series || w.data.seriesNo !== g.data.seriesNo)) {
      throw new Error(`${g.id}: the gallery and writings entries disagree on series/seriesNo.`);
    }
    /* A scroll page is tagged on its gallery entry, like its number; a
       writings entry that only carries the page's meta stays untagged so
       the two can never drift. (A reading under the same id, PHARMAKON's
       headnote, is its own piece and carries its own tags.) */
    if (w && w.data.treatment !== 'museum' && w.data.tags.length) {
      throw new Error(`${g.id}: tag the scroll page on its gallery entry, not on its writings entry.`);
    }
    const date = g.data.date ?? w?.data.date;
    if (!date) throw new Error(`${g.id}: the gallery entry needs a date.`);
    const line = g.data.epigraph ?? g.data.description ?? w?.data.description ?? '';
    pieces.push({
      id: g.id,
      kind: 'scroll',
      title: g.data.title,
      path: g.data.href,
      url: new URL(g.data.href, SITE_URL).href,
      date,
      line,
      description: g.data.description ?? w?.data.description ?? line,
      verb: g.data.verb,
      series: g.data.series,
      seriesNo: g.data.seriesNo,
      label: g.data.series && g.data.seriesNo ? seriesLabel(g.data.series, g.data.seriesNo) : undefined,
      tags: g.data.tags,
      ogPath: `/og/${g.id}.jpg`,
      twinPath: `${g.data.href.replace(/\/?$/, '/')}twin/`,
      gallery: g,
      writing: w,
    });
  }

  for (const w of writings) {
    if (w.data.treatment !== 'museum') continue;
    const path = `/writings/${w.id}/`;
    pieces.push({
      id: w.id,
      kind: 'reading',
      title: w.data.title,
      path,
      url: new URL(path, SITE_URL).href,
      date: w.data.date,
      line: w.data.description ?? '',
      description: w.data.description ?? '',
      series: w.data.series,
      seriesNo: w.data.seriesNo,
      label: w.data.series && w.data.seriesNo ? seriesLabel(w.data.series, w.data.seriesNo) : undefined,
      tags: w.data.tags,
      writing: w,
    });
  }

  return pieces.sort(newestFirst);
}

export const newestFirst = (a: Piece, b: Piece) => b.date.valueOf() - a.date.valueOf();

/** Scroll pages only, in wall order (the catalogue `order`, a sort key). */
export async function getScrollPieces(): Promise<Piece[]> {
  return (await getPieces())
    .filter((p) => p.kind === 'scroll')
    .sort((a, b) => a.gallery!.data.order - b.gallery!.data.order);
}

/**
 * The Painted Stoa's pieces, newest first: the newest scroll pages outside
 * Machines and not marked `newlyHung: false` (src/lib/newly-hung.ts).
 */
export async function getNewlyHung(limit = STOA_SIZE): Promise<Piece[]> {
  const candidates = (await getScrollPieces()).map((p) => ({
    piece: p,
    date: p.date,
    order: p.gallery!.data.order,
    series: p.series,
    newlyHung: p.gallery!.data.newlyHung,
  }));
  return pickNewlyHung(candidates, limit).map((c) => c.piece);
}

/** Readings only, newest first: the shelf at /writings/. */
export async function getReadings(): Promise<Piece[]> {
  return (await getPieces()).filter((p) => p.kind === 'reading');
}

/**
 * One series, newest first, as its feed and search list it (its index page
 * re-sorts by number, WritingsList); pieces dated to the same moment (the twelve
 * Seen pages hung on 9 November, Depth Chart and Fall Line) read from the
 * highest number down, so the order never rests on file order. A piece
 * with a scroll page and a reading under the same id (PHARMAKON and its
 * headnote) appears once, as the scroll page, with the reading reachable
 * as `companion`.
 */
export async function getSeriesPieces(id: SeriesId): Promise<(Piece & { companion?: Piece })[]> {
  const all = (await getPieces()).filter((p) => p.series === id);
  const out: (Piece & { companion?: Piece })[] = [];
  for (const p of all) {
    const twin = all.find((q) => q !== p && q.id === p.id);
    if (twin && p.kind === 'reading') continue;
    out.push(twin ? { ...p, companion: twin } : p);
  }
  return out.sort((a, b) => newestFirst(a, b) || (b.seriesNo ?? 0) - (a.seriesNo ?? 0));
}

/** The piece by id and kind (a scroll page unless `kind` says otherwise). */
export async function getPiece(id: string, kind: PieceKind = 'scroll'): Promise<Piece> {
  const p = (await getPieces()).find((q) => q.id === id && q.kind === kind);
  if (!p) throw new Error(`No ${kind} piece with id "${id}".`);
  return p;
}

/**
 * The next piece in a series by number, or the series index when the piece
 * is the last (so the chain wraps to the shelf rather than to No. 1).
 */
export async function nextInSeries(p: Piece): Promise<{ title: string; path: string; label: string; isIndex: boolean } | undefined> {
  if (!p.series || !p.seriesNo) return undefined;
  const s = registry[p.series];
  /* The next number hung, which need not be the next integer (Seen ran
     No. 1 to 3, then No. 7 on, until No. 4 to 6 were hung). */
  const next = (await getSeriesPieces(p.series))
    .filter((q) => (q.seriesNo ?? 0) > p.seriesNo!)
    .sort((x, y) => x.seriesNo! - y.seriesNo!)[0];
  if (next) return { title: next.title, path: next.path, label: next.label!, isIndex: false };
  return { title: s.title, path: s.href, label: `${s.name} · the series`, isIndex: true };
}

/**
 * Every piece filed under a tag, newest first. A scroll page and a reading
 * under the same id (PHARMAKON and its headnote) are two pieces and are
 * both listed when both carry the tag.
 */
export async function getTagPieces(id: TagId): Promise<Piece[]> {
  return (await getPieces()).filter((p) => p.tags.includes(id));
}

/** How many pieces carry each tag (tags no piece carries are left out). */
export async function getTagCounts(): Promise<Map<TagId, number>> {
  const counts = new Map<TagId, number>();
  for (const p of await getPieces()) for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return counts;
}

/**
 * The tags that turn up beside this one most often, for the "Also filed
 * with" line on a tag's page: by how many pieces they share, then by name.
 */
export async function relatedTags(id: TagId, limit = 8): Promise<{ id: TagId; shared: number }[]> {
  const shared = new Map<TagId, number>();
  for (const p of await getTagPieces(id)) {
    for (const t of p.tags) if (t !== id) shared.set(t, (shared.get(t) ?? 0) + 1);
  }
  return [...shared]
    .map(([t, n]) => ({ id: t, shared: n }))
    .sort((a, b) => b.shared - a.shared || tagRegistry[a.id].label.localeCompare(tagRegistry[b.id].label))
    .slice(0, limit);
}

/**
 * Other pieces that share at least two tags with this one, for the "Filed
 * near" line at the foot of a piece: most tags shared first; on a tie, a
 * piece from another series (the foot already offers the next in this
 * one), then the newer.
 */
export async function filedNear(p: Piece, limit = 3): Promise<Piece[]> {
  if (!p.tags.length) return [];
  const other = (q: Piece) => (q.series && q.series === p.series ? 0 : 1);
  return (await getPieces())
    .filter((q) => q.id !== p.id)
    .map((q) => ({ q, n: q.tags.filter((t) => p.tags.includes(t)).length }))
    .filter(({ n }) => n >= 2)
    .sort((a, b) => b.n - a.n || other(b.q) - other(a.q) || b.q.date.valueOf() - a.q.date.valueOf())
    .slice(0, limit)
    .map(({ q }) => q);
}
