// When a battle holds its breath: a short stop on a hard hit, slow motion for a special or a finish. One table for the
// 3D view and for battles between two devices, which must slow down together even when one of them draws no slow motion.
import {signatureOf} from './signatures.js';

// Real seconds a special's cut-in stays, for whoever cast it (`own`) or for the shorter look a computer rival gets.
export const cutIn = (spec, own) => spec ? own ? spec.hold : spec.rival : own ? 1.5 : 1.15;
// {stop: seconds}, {slow: [seconds, scale]} or both, for one event of a match.
export function breath(e, match, even=false) {
 switch (e.type) {
 case 'clash': return e.power > 9 ? {stop:.05+Math.min(.05, e.power*.003)} : null;
 case 'perfect': return {stop:.09};
 case 'counter': return {stop:.08};
 case 'special-impact': return e.blocked ? null : {stop:e.amount < 8 ? .04 : .08};
 case 'lock': return {slow:[0, 1]};   // a ring that closes at two speeds cannot be timed: slow motion still running ends here
 case 'lock-end': return {stop:.1};
 case 'finish': return {stop:.12, slow:[.85, .2]};
 case 'special': {
  if (match.lock) return null; const own = !e.i || even, spec = signatureOf(match.blades[e.i], e.kind);
  return {slow:spec ? [cutIn(spec, own)-.12, .04] : [own ? 1.25 : .95, .13]};
 }
 }
 return null;
}
// The clock itself. `Director` in camera.js counts the same way for one device.
export class Tempo {
 constructor() { this.stop = 0; this.slow = 0; this.scale = 1; }
 event(e, match) { const b = breath(e, match, true); if (b?.stop) this.stop = Math.max(this.stop, b.stop); if (b?.slow) [this.slow, this.scale] = b.slow; }
 tick(dt) { if (this.stop > 0) this.stop -= dt; else if (this.slow > 0) this.slow -= dt; }
 get rate() { return this.stop > 0 ? .04 : this.slow > 0 ? this.scale : 1; }
}
