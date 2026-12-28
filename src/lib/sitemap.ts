/**
 * What the sitemap lists and when each page last changed. Used by
 * astro.config.mjs, which runs before the content collections exist, so the
 * dates are read straight from the entries' frontmatter.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { series, type SeriesId } from '../config/series.ts';

/**
 * Paths kept out. Private pages (the archived homepage, the lab, the
 * Horoskopos embed, the search index's source list), the search page (it is
 * noindex), and the tag pages: they are lists of pieces the sitemap already
 * names, and they outnumbered the pieces. Tag pages stay linked and
 * indexable; they are only no longer put forward.
 */
const LEFT_OUT = ['/atelier', '/lab/', '/horoskopos/embed', '/search/', '/tags/'];
const isTwin = (pathname: string) => /\/twin\/?$/.test(pathname);

export function inSitemap(pathname: string): boolean {
  return !LEFT_OUT.some((p) => `${pathname.replace(/\/$/, '')}/`.startsWith(p)) && !isTwin(pathname);
}

export interface DatedEntry {
  /** Site-root path, with trailing slash. */
  path: string;
  /** Last substantive revision (`updated`), else the day it was hung (`date`). */
  modified: Date;
  series?: string;
}

/** One frontmatter value, unquoted. */
export function field(source: string, name: string): string | undefined {
  const front = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  return front.match(new RegExp(`^${name}:[ \\t]*(.+?)[ \\t]*$`, 'm'))?.[1].replace(/^(["'])(.*)\1$/, '$2');
}

function entries(dir: string): DatedEntry[] {
  const out: DatedEntry[] = [];
  const read = (kind: 'gallery' | 'writings') => {
    const base = join(dir, kind);
    for (const file of readdirSync(base, { recursive: true, encoding: 'utf8' })) {
      if (!file.endsWith('.md')) continue;
      const source = readFileSync(join(base, file), 'utf8');
      const date = field(source, 'updated') ?? field(source, 'date');
      if (!date) continue;
      const modified = new Date(date);
      if (Number.isNaN(modified.valueOf())) throw new Error(`sitemap: ${kind}/${file}: cannot read the date "${date}".`);
      if (kind === 'gallery') {
        const path = field(source, 'href');
        if (path && field(source, 'status') !== 'forthcoming') out.push({ path, modified, series: field(source, 'series') });
      } else {
        const treatment = field(source, 'treatment') ?? 'museum';
        if (treatment !== 'museum' || field(source, 'draft') === 'true') continue;
        const id = file.replace(/\\/g, '/').replace(/\.md$/, '');
        out.push({ path: `/writings/${id}/`, modified, series: field(source, 'series') });
      }
    }
  };
  read('gallery');
  read('writings');
  return out;
}

/**
 * Path to last-changed date. A piece has its own date; the homepage, the
 * Gallery and each series index take their newest piece's. Every other page
 * is left without a date rather than given a made-up one.
 */
export function lastmods(list: DatedEntry[]): Map<string, Date> {
  const map = new Map<string, Date>();
  const newest = (path: string, d: Date) => {
    const had = map.get(path);
    if (!had || had < d) map.set(path, d);
  };
  for (const e of list) {
    newest(e.path, e.modified);
    if (e.path.startsWith('/gallery/')) {
      newest('/', e.modified);
      newest('/gallery/', e.modified);
    }
    const s = e.series && series[e.series as SeriesId];
    if (s) newest(s.href, e.modified);
  }
  return map;
}

export const siteLastmods = (contentDir = 'src/content') => lastmods(entries(contentDir));
