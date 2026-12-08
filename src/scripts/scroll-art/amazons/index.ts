/**
 * True Amazons: the scripts behind the page's drawings. The page's own
 * script still runs every game; these only draw what it decides. The
 * `scene-*` modules are the depth pass: each paints one plate on a canvas
 * (paint.ts has what they share).
 */
import { drawIn } from './draw';
import { stage } from './stage';
import './kurgan';
import './pot';
import './bowplay';
import './hair';
import './scene-ground';
import './scene-blade';
import './scene-hero';
import './scene-law';
import './scene-map';
import './scene-kurgan';
import './scene-pot';
import './scene-salve';
import './scene-bow';
import './scene-echidna';
import './scene-hearth';
import './scene-gorgon';
import './scene-portrait';
import './scene-thesis';

drawIn('.amazons .plateart, .amazons .bowsvg');
stage('.amazons .blade.plate, .amazons .hearth, .amazons .pot, .amazons .medusa');
