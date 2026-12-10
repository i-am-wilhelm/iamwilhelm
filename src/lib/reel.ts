/**
 * The reel: stills from a piece at public/reel/<id>/1.jpg … (800×420 JPEG),
 * shot from the places where the piece animates by `npm run reel -- <id>`
 * (scripts/reel-scrollies.mjs). The Painted Stoa cycles through all of them
 * on its centre frame; the Plan Chest lays the first one in its drawer.
 *
 * Build-time only (node:fs): import it from a component's frontmatter.
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/** Stills per piece. */
export const REEL_FRAMES = 5;

export const reelSrc = (id: string, frame: number) => `/reel/${id}/${frame}.jpg`;

const has = (path: string) => existsSync(resolve(process.cwd(), 'public', path.replace(/^\//, '')));

/**
 * A piece's preview, as the Gallery's wall and the series indexes show it:
 * the poster (public/reel/<id>/poster.jpg, the strongest frame of what the
 * piece animates), else the first reel still, else the share image; and
 * the five-second loop (public/reel/<id>/loop.mp4) where one has been shot.
 */
export function reelPreview(id: string): { poster?: string; loop?: string } {
  const poster = [`/reel/${id}/poster.jpg`, reelSrc(id, 1), `/og/${id}.jpg`].find(has);
  const loop = has(`/reel/${id}/loop.mp4`) ? `/reel/${id}/loop.mp4` : undefined;
  return { poster, loop };
}

/** Fail the build when a shown piece is missing a still, so no frame hangs empty. */
export function assertReelFrames(where: string, ids: Iterable<string>, frames = REEL_FRAMES): void {
  for (const id of ids) {
    for (let n = 1; n <= frames; n++) {
      const file = resolve(process.cwd(), `public${reelSrc(id, n)}`);
      if (!existsSync(file)) throw new Error(`${where}: ${id} is missing its reel frame public${reelSrc(id, n)}.`);
    }
  }
}
