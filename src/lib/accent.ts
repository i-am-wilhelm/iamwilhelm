/**
 * An accent set inline (a series colour, a page's own hue) and its reading
 * under night. The Mysteries turn the wall dark, and a series hue chosen for
 * ivory (the Futurist stamp red, a deep teal) would sink into it, so every
 * inline accent carries `--accent-lit` beside it: the same hue mixed toward
 * the night ink. museum.css swaps it in under html[data-mode='mysteries'].
 *
 *   style={accentStyle('--series-accent', w.accent)}
 */
export const litAccent = (color: string) => `color-mix(in oklab, ${color} 45%, #f3ead8)`;

export const accentStyle = (prop: '--room-accent' | '--series-accent', color: string) =>
  `${prop}: ${color}; --accent-lit: ${litAccent(color)}`;
