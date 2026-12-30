// Builds the 3D side of a blade's signature move. Only the two blades on stage ever
// get one, so nothing is compiled or uploaded for the rest of the roster.
import {signatureOf} from './signatures.js';
import {PatternSignature} from './vfx-sig-pattern.js';
import {UnknownSignature} from './vfx-sig-unknown.js';
import {DragonSignature} from './vfx-sig-dragon.js';
import {OrionSignature, DriveSignature} from './vfx-sig-star.js';
import {TarSignature} from './vfx-sig-tar.js';
import {JawsSignature, VoidSignature, ThornSignature} from './vfx-sig-dark.js';

const MOVES = {pattern:PatternSignature, jaws:JawsSignature, void:VoidSignature, thorns:ThornSignature, hole:UnknownSignature, road:TarSignature, dragon:DragonSignature, orbit:OrionSignature, drive:DriveSignature};
export function createSignature(fx, i) {
 const spec = signatureOf(fx.fighters[i].blade), Move = spec && MOVES[spec.key];
 return Move ? new Move(fx, i, spec) : null;
}
