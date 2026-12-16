/**
 * The Seen institutions batch: pages mounted exactly as their approved
 * source files (in _incoming/art-scrollies/), by src/lib/seen.ts.
 *
 * `SEEN_CHAIN` is the reading order of the pages that take their
 * "Previous" and "Next" links from it, by slug: No. 1 to No. 3, then No. 7
 * to No. 15. No. 4 to No. 6 name their own neighbours (SEEN_SOURCES below).
 * Seen runs No. 1 to No. 15. The other pages src/lib/seen.ts mounts stand
 * outside the chain: The Snowflake Machine (Machines No. 1), and the pages
 * in SEEN_SOURCES that are shelved in another series or on the Elsewhere
 * wall.
 */
export const SEEN_CHAIN = [
  'the-double-image',
  'varos-workshop',
  'monet-invented-the-dither',
  'blake-wrote-it-backwards',
  'nobody-sees-the-same-sea',
  'type-is-an-image',
  'the-sleep-of-reason',
  'why-klimt-went-to-ravenna',
  'redons-turn',
  'how-to-throw-a-flame-twenty-miles',
  'living-vanitas',
  'the-mask-is-the-method',
] as const;

/**
 * The making-of line in every numbered page's colophon, and in the colophon
 * of any other page mounted from a source file that carries it (Nine
 * Hundred Lights, Per My Last Memo). The wording is pending the owner's
 * decision: change it here and every page mounted from a source file
 * follows. `SOURCE` is the sentence as the source files carry it (what gets
 * replaced); `LINE` is what the site prints.
 */
export const SEEN_AI_LINE_SOURCE =
  'Research, writing and code made with AI assistance and checked against the sources listed.';
export const SEEN_AI_LINE = SEEN_AI_LINE_SOURCE;

/**
 * Pages built on the same system (hero, pinned stages, cards) that were
 * delivered on their own, outside the batch: slug to source file.
 * src/lib/seen.ts mounts them the same way. Such a file may carry no meta
 * description; the gallery entry's `description` is printed in its place.
 * Fall Line and Off Soundings are filed beside the batch's sources but
 * shelved in Money (No. 2 and 3), and stand outside SEEN_CHAIN: their
 * colophons name no previous piece and carry no making-of line.
 */
export const SEEN_SOURCES: Record<string, string> = {
  'due-space': '_incoming/due-space/due-space.html',
  'nine-hundred-lights': '_incoming/elsewhere/nine-hundred-lights.html',
  'per-my-last-memo': '_incoming/elsewhere/per-my-last-memo.html',
  'fall-line': '_incoming/art-scrollies/fall-line.html',
  'off-soundings': '_incoming/art-scrollies/off-soundings.html',
  /* Seen No. 4 to 6, from their published artifacts. They name their own
     previous and next pieces, which src/lib/seen.ts links, so they too
     stand outside SEEN_CHAIN; like it, they follow Monet Invented the
     Dither and lead to Blake Wrote It Backwards. */
  'panofsky-for-internet-people': '_incoming/art-scrollies/panofsky-for-internet-people.html',
  'root-rectangles-in-desmos': '_incoming/art-scrollies/root-rectangles-in-desmos.html',
  'the-paranoiac-critical-method-applied': '_incoming/art-scrollies/the-paranoiac-critical-method-applied.html',
  /* Those Who Heard the Sky, Mythmaking No. 5. Filed with the Elsewhere
     sources, where it arrived; outside SEEN_CHAIN. */
  'those-who-heard-the-sky': '_incoming/elsewhere/those-who-heard-the-sky.html',
  /* The Loud Sky: an approved review prototype, the companion to Those Who
     Heard the Sky, on the Elsewhere wall with no series. Outside
     SEEN_CHAIN (it names no previous piece and carries no making-of line). Its bumpers and their drawings go in
     through src/lib/seen.ts FIXES; the file ships as delivered. */
  'the-loud-sky': '_incoming/elsewhere/the-loud-sky.html',
  /* The Myrtle and the Vine, Living Legends No. 3: the approved review
     prototype, as delivered (sha256 ff625160…baf039e). Outside
     SEEN_CHAIN; src/lib/seen.ts FIXES lists its bumpers and what else
     changes on the way in. */
  'the-myrtle-and-the-vine': '_incoming/elsewhere/the-myrtle-and-the-vine.html',
  /* The Sky in a Box: the Elsewhere wall, no series. */
  'the-sky-in-a-box': '_incoming/elsewhere/the-sky-in-a-box.html',
  'backgold-scrolly': '_incoming/elsewhere/backgold-scrolly.html',
  'lla-scrolly-homepage': '_incoming/elsewhere/lla-scrolly-homepage.html',
  /* The Label Comes Last, from its published artifact with the approval
     notes taken out: the Elsewhere wall, no series. Outside SEEN_CHAIN: its
     foot names no previous piece and carries no making-of line. */
  'the-label-comes-last': '_incoming/elsewhere/the-label-comes-last.html',
  /* Justin Murta for Governor: the campaign site's own page
     (governormurta.com), hung on the Elsewhere wall beside BackGold Scrolly
     and LLA Scrolly Homepage. Outside SEEN_CHAIN; src/lib/seen.ts FIXES
     lists what changes on the way in. */
  'governor-murta': '_incoming/elsewhere/governor-murta.html',
  /* The Pit, Machines No. 3: the sampler from governormurta.com, built as
     a page of its own. Its eyebrow and colophon print the number. */
  'the-pit': '_incoming/machines/the-pit.html',
  /* The Antikythera Machine, Machines No. 4; its eyebrow prints the number. */
  'the-antikythera-machine': '_incoming/machines/the-antikythera-machine.html',
  /* The Middle Voice, In the Original No. 7: the approved review prototype,
     as delivered (sha256 c57cf663…5d95301c). Outside SEEN_CHAIN (it names
     no previous piece and carries no making-of line). Its eyebrow becomes
     the series label (SEEN_SERIES_EYEBROW below); src/lib/seen.ts FIXES
     lists its bumpers, the pager and what else changes on the way in. */
  'the-middle-voice': '_incoming/in-the-original/the-middle-voice.html',
};

/**
 * A page whose source carries a placeholder eyebrow where the site prints
 * its series label: the exact source element, by slug. src/lib/seen.ts
 * swaps it for the same element holding the label SeriesMark prints on the
 * Astro pages ("In the Original · No. 7", linked to the series index),
 * read from the gallery entry, so the number follows the series registry.
 */
export const SEEN_SERIES_EYEBROW: Record<string, string> = {
  'the-middle-voice': '<div class="eyebrow">In The Original · review draft</div>',
};

/**
 * Where each mounted page wears its breadcrumb trail (src/lib/crumbs.ts).
 * By default a small chip in the top-left corner: "Foyer / Gallery /
 * Seen" while the page opens, gone once the reader is under way (the
 * pages' own control bars use the top of the screen as they scroll), back
 * near the top. `side: 'right'` moves it to the top-right corner, for a
 * page whose own label sits top-left; `tone: 'light'` dresses it in ivory
 * for a light page. `none` leaves the top alone, for a page with
 * its own masthead across the top. Every page also ends on the trail and
 * its tags (the "Filed under" foot), after its own colophon, except the
 * pages in SEEN_NO_FOOT.
 */
export const SEEN_CRUMB_EXIT: Record<string, { side?: 'right'; tone?: 'light' } | 'none'> = {
  'fall-line': { side: 'right' },
  'off-soundings': { side: 'right', tone: 'light' },
  'the-label-comes-last': { side: 'right', tone: 'light' },
  'due-space': { tone: 'light' },
  'type-is-an-image': { tone: 'light' },
  'root-rectangles-in-desmos': { tone: 'light' },
  'backgold-scrolly': 'none',
  'lla-scrolly-homepage': 'none',
  'governor-murta': 'none',
  'the-pit': 'none',
  'the-antikythera-machine': 'none',
  'per-my-last-memo': 'none',
  'the-snowflake-machine': 'none',
  /* The Loud Sky keeps its own bar pinned across the top (the nine
     movement dots, the wavelength, the sound switch), corner to corner. */
  'the-loud-sky': 'none',
  /* The Middle Voice sets its eyebrow top-left, where the chip would sit. */
  'the-middle-voice': { side: 'right' },
};

/**
 * A page that holds the screen (no scroll, so no foot to reach) wears its
 * trail inline in its own bottom line instead: the exact source text the
 * trail goes in front of. Exhibit mode hides it with the rest of the line.
 */
export const SEEN_CRUMB_INLINE: Record<string, string> = {
  'the-snowflake-machine': '<button type="button" id="exhibitBtn"',
};

/** Pages that end without the "Filed under" foot: the screen-holding toy. */
export const SEEN_NO_FOOT: readonly string[] = ['the-snowflake-machine'];

/**
 * Type that reads (docs/scrolly-standards.md, section 4). The Seen essays
 * set their titles, pull quotes and verses in Cormorant Garamond 400, whose
 * thinnest strokes are 15 thousandths of the type size: at the 21px of an
 * italic verse on a phone, under one device pixel. The pages listed here
 * are set in a sturdier display face instead, in the page and in its
 * canvases (src/lib/seen.ts declares it under the family name the source
 * already asks for). The measurements, and a side-by-side of the two
 * candidates, are in docs/seen-art-ledger.md and
 * docs/screenshots/seen-art/type/.
 *
 * `SEEN_FACE` is the one switch for the whole series:
 *   'bodoni'    Bodoni Moda at weight 520 (680 where a page asks for 600):
 *               the sturdy cut (optical size 14) from 32px up, and a text
 *               cut (optical size 9, hairlines 26 thousandths) below 32px,
 *               where the sturdy cut's 16 thousandths would run thin again;
 *   'cormorant' Cormorant Garamond 700 at every size (hairlines 16 to 28
 *               thousandths: 1.0 to 1.3 device pixels at 21px on a phone).
 * The Astro pages of the seven (Varo's Workshop, Blake Wrote It Backwards)
 * read the same switch. The other Seen pages follow when each is next
 * worked on: add the slug.
 */
export const SEEN_FACE: 'bodoni' | 'cormorant' = 'bodoni';
export const SEEN_STURDY: readonly string[] = [
  'root-rectangles-in-desmos',
  'the-paranoiac-critical-method-applied',
  'living-vanitas',
  'redons-turn',
  'the-mask-is-the-method',
];
