// Plays by the same inputs as a person: the home screen shows it off, the tests use it to finish every mission.
// `skill` 1 reads every warning; lower misses some of them and aims less for the keys, like a beginner.
import {HERO_R} from './engine.js';
const {hypot, atan2, cos, sin, PI} = Math;

export function bot(g, skill=1) {
 const i = g.input, h = g.hero, m = g.bot ??= {think:0, ax:0, az:0, side:1}; if (g.state !== 'play') { i.fire = false; i.x = i.z = 0; return; }
 i.aim = null; const t = g.target(); i.fire = !!t;
 if (--m.think > 0 && m.ready) { i.x = m.ax; i.z = m.az; return; } m.ready = true; m.think = Math.round(22-18*skill);   // a child looks again about three times a second
 const dice = g.dice ??= (() => { let s = 7; return () => (s = s*16807%2147483647)/2147483647; })(), sees = () => dice() < .3+.7*skill;
 // Try sixteen ways to go and take the one that looks best.
 const danger = (x, z, when) => {
  let bad = 0;
  for (const b of g.balls) { const k = Math.min(when, b.life), bx = b.x+b.dx*b.pace*k, bz = b.z+b.dz*b.pace*k, d = hypot(x-bx, z-bz); if (d < 1.3) bad += (1.3-d)*5; }
  for (const s of g.shocks) { const d = hypot(x-s.x, z-s.z); if (d < s.size+.3 && d > s.d-.3 && d-s.d < 3.5 && !g.inGap(s, x, z)) bad += d-s.d < 1.2 ? 2.5 : 1; }
  for (const o of g.toys) { const d = hypot(x-o.x, z-o.z)-o.r; if (o.mode === 'warn' || o.mode === 'act') { if ((o.type === 'hopper' || o.mind.what === 'hop') && hypot(x-o.mind.x, z-o.mind.z) < (o.k.boss ? 3.6 : 2.4)) bad += 5; if (o.type === 'bumper' || o.mind.what === 'march') { const dx = x-o.x, dz = z-o.z, along = dx*cos(o.face)+dz*sin(o.face), off = Math.abs(dx*sin(o.face)-dz*cos(o.face)); if (along > 0 && along < 12 && off < o.r+.8) bad += 5*(1.5-off/(o.r+.8)); } if (d < 2.4) bad += 2.4-d; } else if (d < 1.4 && !o.open && !(o.dizzy > 0)) bad += 1.4-d; }
  for (const c of [g.hand, ...g.toys.flatMap(o => o.mind.hands || [])]) if (c) { const a = atan2(z-c.z, x-c.x), off = ((a-c.a)%(2*PI)+3*PI)%(2*PI)-PI, d = hypot(x-c.x, z-c.z); if (d < c.len+.5 && Math.abs(off)*d < 1.5) bad += 4; }
  return bad;
 };
 let best = -1e9; const pad = g.goal === 'pads' && g.rest <= 0 ? g.map.pads[g.pad] : null, heart = h.hp < g.maxHearts && g.hearts[0], pads = pad && g.toPad?.at === g.pad ? g.toPad : pad && (g.toPad = {at:g.pad});
 for (let k = 0; k <= 16; k++) {
  const a = k*PI/8, go = k < 16 ? 1 : 0, x = h.x+cos(a)*go*1.3, z = h.z+sin(a)*go*1.3; if (go && (g.solid(x, z) || g.solid(h.x+cos(a)*.7+sin(a)*.3, h.z+sin(a)*.7-cos(a)*.3) || g.solid(h.x+cos(a)*.7-sin(a)*.3, h.z+sin(a)*.7+cos(a)*.3))) continue;
  let s = -danger(x, z, .2)*(sees() ? 1.4 : .3)-danger(h.x+cos(a)*go*.6, h.z+sin(a)*go*.6, .1);
  if (t) { const d = hypot(x-t.x, z-t.z), want = Math.min(g.def.range*.6, 5.2); s -= Math.abs(d-want)*.35; const back = ((x-t.x)*cos(t.face)+(z-t.z)*sin(t.face))/d; s -= back*(t.k.armour ? 1.3 : .6)*(.25+.75*skill); }
  if (pads && pad) { const d = hypot(x-pad[0], z-pad[1]); s -= d > 1.2 ? d*.9 : 0; } if (heart) s -= hypot(x-heart.x, z-heart.z)*.5;
  const edge = Math.min(g.map.W/2-Math.abs(x), g.map.H/2-Math.abs(z)); if (edge < 1.6) s -= (1.6-edge)*.8; for (const d of g.floor) if (hypot(x-d.x, z-d.z) < 1.2) s += .06; s += (m.ax*cos(a)+m.az*sin(a))*go*.35;
  if (s > best) { best = s; m.ax = cos(a)*go; m.az = sin(a)*go; }
 }
 // Crates in the way to a pad: walk round by the tiles.
 if (pad && !g.clear(h.x, h.z, ...pad, false)) { const keep = g.hero, far = g.paths.call({map:g.map, hero:{x:pad[0], z:pad[1]}}), {W, H} = g.map, c = Math.floor(keep.x+W/2), r = Math.floor(keep.z+H/2); let low = far[r*W+c]; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = far[(r+dz)*W+c+dx]; if (c+dx >= 0 && c+dx < W && r+dz >= 0 && r+dz < H && n >= 0 && n < low) { low = n; const x = c+dx-W/2+.5-keep.x, z = r+dz-H/2+.5-keep.z, l = hypot(x, z) || 1; m.ax = x/l; m.az = z/l; } } }
 i.x = m.ax; i.z = m.az;
 const near = danger(h.x+m.ax*.3, h.z+m.az*.3, .07)+(g.shocks.some(s => { const d = hypot(h.x-s.x, h.z-s.z)-s.d; return d > 0 && d < .7 && !g.inGap(s, h.x, h.z); }) ? 4 : 0); if (near > 2.2 && h.rest <= 0 && sees()) i.roll = true;
 if (h.power >= 100 && (g.toys.length >= 3 || g.toys.some(o => o.k.boss && (o.open || !o.k.armour)))) i.special = true;
}
export {HERO_R};
