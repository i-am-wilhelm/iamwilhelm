/**
 * True Amazons: the scripts behind the page's drawings. The page's own
 * script still runs every game; these only draw what it decides.
 */
import { drawIn } from './draw';
import { stage } from './stage';
import './kurgan';
import './pot';
import './bowplay';
import './hair';

drawIn('.amazons .plateart, .amazons .bowsvg');
stage('.amazons .blade.plate, .amazons .hearth, .amazons .pot, .amazons .medusa');
