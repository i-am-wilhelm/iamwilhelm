/**
 * Chapter I: the rows of the search. Each row is the thing it names, drawn
 * small as an exhibit, with the redaction tape still on it until the search
 * runs.
 */
import { C, G, P, R, n, poly, svg } from './ink';

const bars = (hs: number[], x0: number, dx: number, w: number) => hs.map((h, i) => R(x0 + i * dx, 32 - h / 2, w, h, 'i')).join('');

const things: string[] = [
  /* texts: a message and its answer */
  P('M12 6h50a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H26l-10 9v-9h-4a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6Z', 'i')
  + P('M14 16h42M14 23h34M14 30h24', 'ln', 'style="stroke:var(--paper)"')
  + P('M46 36h38a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5h-3v6l-8-6H46a5 5 0 0 1-5-5V41a5 5 0 0 1 5-5Z', 'sh') + P('M48 44h32M48 50h20', 'ln w1'),
  /* emails: an envelope, sealed, franked */
  R(14, 17, 74, 44, 'h2 nl') + R(10, 12, 74, 44, 'sh') + P('M10 12l37 26 37-26M10 56l27-23M84 56L57 33', 'ln')
  + R(66, 16, 13, 15, 'gr') + P('M50 20a9 9 0 1 0 .1 0M38 26h22M38 30h22', 'ln w1'),
  /* photos: a print, and the pin that says where */
  G(R(22, 9, 58, 52, 'h2 nl') + R(18, 5, 58, 52, 'sh') + R(23, 10, 48, 34, 'd2 o') + P('M23 44l14-16 9 9 9-13 16 20Z', 'i') + C(60, 18, 4, 'sh') + P('M26 51h28', 'ln w1'), '', 'transform="rotate(-5 48 32)"')
  + P('M74 8a9 9 0 0 1 9 9c0 7-9 16-9 16s-9-9-9-16a9 9 0 0 1 9-9Z', 'r') + C(74, 17, 3.2, 'sh nl'),
  /* DMs: two voices in a closed room */
  P('M10 6h36a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H22l-8 7v-7h-4a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5Z', 'sh') + P('M12 14h30M12 21h20', 'ln w1')
  + P('M50 32h34a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5h-2v7l-9-7H50a5 5 0 0 1-5-5V37a5 5 0 0 1 5-5Z', 'i')
  + C(58, 44, 2.6, 'sh nl') + C(67, 44, 2.6, 'sh nl') + C(76, 44, 2.6, 'sh nl')
  + R(60, 9, 16, 12, 'i', 'rx="2"') + P('M63 9V6a5 5 0 0 1 10 0v3', 'ln w2'),
  /* deleted posts: the post, struck, on its way to a bin that keeps it */
  G(R(8, 6, 52, 40, 'sh', 'stroke-dasharray="4 3"') + C(18, 16, 5, 'i') + P('M27 14h26M27 19h18M13 28h42M13 34h36M13 40h22', 'ln w1') + P('M6 44L62 8', 'rl'), '', 'transform="rotate(-7 34 26)"')
  + poly([[64, 30], [92, 30], [89, 61], [67, 61]], 'gf') + P('M61 30h34M72 30v-4h12v4', 'ln w2') + P('M72 36l1 20M78 36v20M84 36l-1 20', 'ln'),
  /* the television, reporting what it shows */
  R(6, 5, 84, 48, 'i', 'rx="3"') + R(10, 9, 76, 40, 'd3', 'style="fill:var(--paper)"') + R(10, 9, 76, 40, 'd3') + poly([[10, 49], [10, 30], [34, 9], [58, 9]], 'dp nl', 'opacity=".9"')
  + R(40, 21, 6, 17, 'i') + R(50, 21, 6, 17, 'i') + R(44, 53, 8, 5, 'i') + R(28, 58, 40, 3, 'i', 'rx="1.5"') + C(84, 51, 1.2, 'r'),
  /* voice clips: the microphone and what it caught */
  R(8, 8, 14, 28, 'i', 'rx="7"') + P('M4 26a11 11 0 0 0 22 0M15 37v12M8 50h14', 'ln w2') + P('M11 14h8M11 19h8M11 24h8', 'ln w1', 'style="stroke:var(--paper)"')
  + bars([6, 14, 26, 40, 22, 34, 50, 30, 18, 38, 46, 24, 12, 20, 32, 16, 8, 4], 32, 3.4, 2),
  /* location pings: the folded map, the route, the pin */
  poly([[6, 16], [32, 8], [60, 16], [90, 8], [90, 52], [60, 60], [32, 52], [6, 60]], 'sh') + poly([[32, 8], [60, 16], [60, 60], [32, 52]], 'h1 nl') + P('M32 8v44M60 16v44', 'ln w1')
  + P('M10 44c10-12 16 4 26-6s8-16 22-10 12-8 28-10', 'ln', 'stroke-dasharray="3 3"')
  + C(58, 28, 9, 'rl', 'style="stroke-width:1"') + C(58, 28, 15, 'rl', 'style="stroke-width:.7"') + P('M58 14a7 7 0 0 1 7 7c0 5-7 12-7 12s-7-7-7-12a7 7 0 0 1 7-7Z', 'r') + C(58, 21, 2.4, 'sh nl'),
];

/** The exhibit for row `i`, with its two strips of tape. */
export function thing(i: number) {
  const tape = G(R(2, 14 + (i % 3) * 3, 92, 12, 'i', `transform="rotate(${n(-3 + (i % 4) * 2)} 48 20)"`) + R(10, 36 + (i % 2) * 4, 78, 11, 'i', `transform="rotate(${n(2 - (i % 3) * 2)} 48 42)"`), 'tape', `style="--i:${i}"`);
  return svg(96, 66, things[i] + tape, 'ix-thing');
}
