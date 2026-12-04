/**
 * Questions Wearing Teeth: the drawing, handed to the page.
 *
 * The page's script draws one frame in a fixed order (sky, mountain, cave,
 * the walker, the dark, then what the lamp finds). Each routine here takes
 * one of those places. Nothing here keeps a loop of its own: the page's one
 * loop calls in, and under reduced motion its one repaint does.
 */
import { env } from './env';
import { ridges, tickMassif, trailAt } from './massif';
import { clouds, daySun, flockDraw } from './sky';
import { figure } from './figure';

const art: Record<string, unknown> = {
  ridges, trailAt, daySun, clouds, flockDraw, figure,
  tick(s: number) { tickMassif(s); },
};
(window as unknown as { __teeth: unknown }).__teeth = art;
env().repaint();
