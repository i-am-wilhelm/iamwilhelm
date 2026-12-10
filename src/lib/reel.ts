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

/** Fail the build when a shown piece is missing a still, so no frame hangs empty. */
export function assertReelFrames(where: string, ids: Iterable<string>, frames = REEL_FRAMES): void {
  for (const id of ids) {
    for (let n = 1; n <= frames; n++) {
      const file = resolve(process.cwd(), `public${reelSrc(id, n)}`);
      if (!existsSync(file)) throw new Error(`${where}: ${id} is missing its reel frame public${reelSrc(id, n)}.`);
    }
  }
}
