// The guest plays blade 1, but every screen, camera and sound is built around "blade 0 is you,
// on the left". So the guest sees the battle in a mirror: sides swapped, x turned round. A mirror
// and not a half turn, because the three gates only line up with themselves in a mirror.
const flip = v => v === undefined ? v : -v;
const side = i => i === 0 ? 1 : i === 1 ? 0 : i;
const spots = list => list.map(o => ({...o, x:-o.x}));   // gold tiles and falling rocks
const mirrorBlade = b => Object.create(b, {
 ...Object.fromEntries(['x', 'px', 'vx', 'lap'].map(k => [k, {get:() => -b[k]}])),
 turn:{get:() => Math.PI-b.turn}, tiles:{get:() => spots(b.tiles)}, rocks:{get:() => spots(b.rocks)},
});

export function mirrorEvent(e) {
 const out = {...e};
 for (const k of ['i', 'target', 'source', 'winner', 'loser']) if (k in out) out[k] = side(out[k]);
 if ('x' in out) out.x = flip(out.x);
 for (const k of ['taken', 'push']) if (out[k]) out[k] = [out[k][1], out[k][0]];
 return out;
}
// A live, read-only picture of the match. Never call step() or a move on it.
export function mirrorMatch(match) {
 const blades = [mirrorBlade(match.blades[1]), mirrorBlade(match.blades[0])];
 return Object.create(match, {
  blades:{value:blades}, winner:{get:() => side(match.winner)}, events:{get:() => match.events.map(mirrorEvent)},
  lock:{get:() => match.lock && {...match.lock, x:-match.lock.x, angle:Math.PI-match.lock.angle, push:[match.lock.push[1], match.lock.push[0]]}},
  lockLead:{value:() => -match.lockLead()},
 });
}
export const mirrorPoint = p => p && {x:-p.x, z:p.z};
