// The guest plays blade 1, but every screen, camera and sound is built around "blade 0 is you,
// on the left". So the guest sees the battle in a mirror: sides swapped, x turned round. A mirror
// and not a half turn, because the three gates only line up with themselves in a mirror.
const flip = v => v === undefined ? v : -v;
const side = i => i === 0 ? 1 : i === 1 ? 0 : i;
const spots = list => list.map(o => ({...o, x:-o.x}));   // gold tiles and falling rocks
// `n` is how far off the blade is still drawn after a correction (`nudge` in friend-sync.js).
const REST = {x:0, z:0}, glide = (b, n, sign) => ({...Object.fromEntries(['x', 'px'].map(k => [k, {get:() => sign*(b[k]+n.x)}])), ...Object.fromEntries(['z', 'pz'].map(k => [k, {get:() => b[k]+n.z}]))});
const mirrorBlade = (b, n) => Object.create(b, {
 ...glide(b, n, -1), ...Object.fromEntries(['vx', 'lap'].map(k => [k, {get:() => -b[k]}])),
 turn:{get:() => Math.PI-b.turn}, tiles:{get:() => spots(b.tiles)}, rocks:{get:() => spots(b.rocks)},
});

export function mirrorEvent(e) {
 const out = {...e};
 for (const k of ['i', 'target', 'source', 'winner', 'loser']) if (k in out) out[k] = side(out[k]);
 if ('x' in out) out.x = flip(out.x);
 for (const k of ['taken', 'marks', 'downhill']) if (out[k]) out[k] = [out[k][1], out[k][0]];
 return out;
}
// A live, read-only picture of the match. Never call step() or a move on it.
export function mirrorMatch(match, nudge=[REST, REST]) {
 const blades = [mirrorBlade(match.blades[1], nudge[1]), mirrorBlade(match.blades[0], nudge[0])];
 return Object.create(match, {
  blades:{value:blades}, winner:{get:() => side(match.winner)}, events:{get:() => match.events.map(mirrorEvent)},
  lock:{get:() => match.lock && {...match.lock, x:-match.lock.x, angle:Math.PI-match.lock.angle, marks:[match.lock.marks[1], match.lock.marks[0]], offs:[match.lock.offs[1], match.lock.offs[0]]}},
  lockLead:{value:() => -match.lockLead()},
 });
}
// The host sees it the way it is played, with the same gliding.
export const plainMatch = (match, nudge) => Object.create(match, {blades:{value:match.blades.map((b, i) => Object.create(b, glide(b, nudge[i], 1)))}});
export const mirrorPoint = p => p && {x:-p.x, z:p.z};
