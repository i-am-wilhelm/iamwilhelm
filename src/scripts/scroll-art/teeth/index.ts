/**
 * Questions Wearing Teeth: the drawing, handed to the page.
 *
 * The page's script draws one frame in a fixed order (sky, mountain, cave,
 * the walker, the dark, then what the lamp finds). Each routine here takes
 * one of those places. Nothing here keeps a loop of its own: the page's one
 * loop calls in, and under reduced motion its one repaint does.
 */
import { env } from './env';
import { warm } from './warm';
import type { Hole } from './env';
import { ridges, skyLine, tickMassif, trailAt } from './massif';
import { clouds, daySun, flockDraw, tickClouds } from './sky';
import { figure } from './figure';
import { caveBack, caveFront, caveShell, eyesFront, wall } from './cave';
import { lamp, lampHoles, psyche } from './lamp';
import { lintel } from './lintel';
import { masksBack, masksFront, tickMasks } from './masks';
import { ribs, shadowFront, whaleHoles } from './whale';
import { gapFront } from './gap';
import { otherAt, othersHoles, wanderersBack, wanderersFront } from './others';
import { dogFront, dogHoles, dogTick } from './dog';
import { belt, goldSun } from './sun';
import { nightBoat } from './dawn';
import { oneMountain, tickSection } from './section';
import { summitGold, summitSky } from './summit';

const art: Record<string, unknown> = {
  ridges, skyLine, trailAt, clouds, daySun, flockDraw, figure, caveShell, eyesFront, wall, lamp, lintel, masksBack, masksFront, ribs, shadowFront, gapFront, otherAt, wanderersBack, wanderersFront, dogFront, goldSun,
  tick(s: number, dt: number) { tickMassif(s, dt); tickClouds(s, dt); tickMasks(s, dt); dogTick(s, dt); tickSection(s, dt); },
  back(s: number) { caveBack(s); },
  front(s: number, fogA: number) { caveFront(s, fogA); psyche(s, fogA); belt(s, fogA); },
  holes(s: number, holes: Hole[]) { lampHoles(s, holes); whaleHoles(s, holes); othersHoles(s, holes); dogHoles(s, holes); },
  over(s: number, dawn: number, morning: number) { nightBoat(s, dawn, morning); oneMountain(s, dawn, morning); summitGold(s, dawn, morning); },
  under(s: number, dawn: number, morning: number) { summitSky(s, dawn, morning); },
};
(window as unknown as { __teeth: unknown }).__teeth = art;
env().repaint();
warm();
