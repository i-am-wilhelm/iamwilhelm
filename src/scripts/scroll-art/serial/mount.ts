/**
 * Everyone, Serialized: hangs every drawing on the page.
 *
 * The page's inline script owns the scroll, the steps of each exhibit, the
 * palette that follows the descent, and the frame loop. It calls whatever
 * is hung on `window.__serial`: an exhibit by its scene name, the hero and
 * the coda. Each exhibit is drawn in a space 1000 wide. Under reduced
 * motion nothing loops; the inline script redraws on scroll and on a step.
 */
import { host } from './pen';
import { mountHero } from './hero';
import { sig } from './sig';
import { room } from './room';
import { street } from './street';
import { patent } from './patent';
import './scan';
import { dust } from './dust';
import { tab } from './tab';
import { loop } from './loop';
import { because } from './because';
import './charged';
import { hope } from './hope';
import { eyes, mountCoda } from './eye';
import { mountSounding } from './sound';

mountHero();
mountSounding();
mountCoda();
host.DRAW.sig = sig;
host.DRAW.wifi = room;
host.DRAW.isac = street;
host.DRAW.token = patent;
host.DRAW.dust = dust;
host.DRAW.card = tab;
host.DRAW.loop = loop;
host.DRAW.because = because;
host.DRAW.hope = hope;
host.DRAW.eyes = eyes;
host.redraw();
