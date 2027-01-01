// How each Windup thinks. One rule for all of them: first it warns, then it acts, then it rests.
// `t.mode` says which, `t.t` counts down and `t.span` is how long it lasts, so the view can show how far along it is.
// Nothing here hurts without a warning that can be seen, and `game.hurry` only shortens the warnings.
const TAU = Math.PI*2, {hypot, atan2, sin, cos, min, max} = Math;
const turnTo = (from, to, most) => { const d = ((to-from+Math.PI)%TAU+TAU)%TAU-Math.PI; return from+max(-most, min(most, d)); };
const set = (t, mode, time) => { t.mode = mode; t.t = t.span = time; };
export const warned = t => t.mode === 'warn' ? 1-t.t/t.span : 0;
// Slower than a roll comes back (ROLL + rollRest in engine.js), so every ring can be rolled through.
export const DRUM = 1.3;
const look = (g, t, dt, k=1) => { t.face = turnTo(t.face, atan2(g.hero.z-t.z, g.hero.x-t.x), t.k.turn*k*dt); };
const far = (g, t) => hypot(g.hero.x-t.x, g.hero.z-t.z);
const drag = (g, t) => g.underfoot(t).paint ? .45 : 1;
// Walk, turning no faster than the toy can: that is what gives you its back.
function walk(g, t, dt, [x, z], k=1) { t.face = turnTo(t.face, atan2(z, x), t.k.turn*dt); const v = t.k.speed*k*drag(g, t)*dt; t.x += cos(t.face)*v; t.z += sin(t.face)*v; }
// A boss that gets cross drops a heart, so the hard part starts with a little help.
const cross = (g, t, part) => { if ((t.mind.part ?? 0) === part) return; t.mind.part = part; g.hearts.push({x:t.x, z:t.z, t:14}); g.settle(g.hearts.at(-1), .4); g.emit('mad', {id:t.id, part}); g.emit('heart', {x:t.x, z:t.z}); };
const touch = (g, t, more=0) => far(g, t) < t.r+.42+more && t.y < .6 && g.ouch(t.x, t.z, t.id);

export const MINDS = {
 // Claws up, then a short lunge the way it was looking. Miss, and it trips with its key in the air.
 scuttle(g, t, dt) {
  t.t -= dt;
  if (t.mode === 'walk') { walk(g, t, dt, g.toward(t)); if (t.t <= 0 && far(g, t) < 2.1 && g.clear(t.x, t.z, g.hero.x, g.hero.z)) { set(t, 'warn', .5*g.hurry); g.emit('warn', {id:t.id, type:t.type}); } }
  else if (t.mode === 'warn') { look(g, t, dt, .5); if (t.t <= 0) set(t, 'act', .24); }
  else if (t.mode === 'act') { t.x += cos(t.face)*9.5*dt; t.z += sin(t.face)*9.5*dt; if (touch(g, t)) t.mind.got = true; if (t.t <= 0) { t.open = !t.mind.got; t.mind.got = false; set(t, 'rest', t.open ? 1.15 : .75); } }
  else if (t.t <= 0) { t.open = false; set(t, 'walk', .2); }
 },
 // Keeps its distance, lifts its lid, shoots three.
 pepper(g, t, dt) {
  t.t -= dt; const d = far(g, t), sees = g.clear(t.x, t.z, g.hero.x, g.hero.z);
  if (t.mode === 'walk') {
   const [x, z] = g.toward(t); if (!sees || d > 7) walk(g, t, dt, [x, z]); else if (d < 3.6) { look(g, t, dt); t.x -= cos(t.face)*t.k.speed*.8*dt; t.z -= sin(t.face)*t.k.speed*.8*dt; } else { look(g, t, dt); const s = t.id%2 ? 1 : -1; t.x += -z*s*t.k.speed*.5*dt; t.z += x*s*t.k.speed*.5*dt; }
   if (t.t <= 0 && sees && d < 9) { set(t, 'warn', .75*g.hurry); g.emit('warn', {id:t.id, type:t.type}); }
  } else if (t.mode === 'warn') { look(g, t, dt, 1.2); if (t.t <= 0) { for (const k of [-1, 0, 1]) g.ball(t.x+cos(t.face)*.6, t.z+sin(t.face)*.6, t.face+k*.27, 6.2); g.emit('spit', {id:t.id, x:t.x, z:t.z}); set(t, 'rest', .6); } }
  else if (t.t <= 0) set(t, 'walk', (1.3+g.random()*.8)*g.hurry);
 },
 // Marks the floor where you stand, then comes down there.
 hopper(g, t, dt) {
  t.t -= dt; const m = t.mind;
  if (t.mode === 'walk') { walk(g, t, dt, g.toward(t)); if (t.t <= 0 && far(g, t) < 7) { const d = far(g, t), k = min(1, 5.6/d); m.x = t.x+(g.hero.x-t.x)*k; m.z = t.z+(g.hero.z-t.z)*k; const o = {x:m.x, z:m.z}; g.settle(o, t.r); m.x = o.x; m.z = o.z; m.fx = t.x; m.fz = t.z; set(t, 'warn', .55*g.hurry); g.emit('warn', {id:t.id, type:t.type}); } }
  else if (t.mode === 'warn') { t.face = turnTo(t.face, atan2(m.z-t.z, m.x-t.x), 6*dt); if (t.t <= 0) { set(t, 'act', .62); m.fx = t.x; m.fz = t.z; g.emit('hop', {id:t.id, x:t.x, z:t.z}); } }
  else if (t.mode === 'act') { const k = min(1, 1-t.t/t.span); t.x = m.fx+(m.x-m.fx)*k; t.z = m.fz+(m.z-m.fz)*k; t.y = sin(k*Math.PI)*2.3; if (t.t <= 0) { t.y = 0; g.shock(t.x, t.z, 2.1, 7.5, .3); touch(g, t, .2); set(t, 'rest', 1.1); } }
  else if (t.t <= 0) set(t, 'walk', .6+g.random()*.6);
 },
 // Tin in front. Charges in a straight line and sees stars when it meets a wall.
 bumper(g, t, dt) {
  t.t -= dt;
  if (t.mode === 'walk') { walk(g, t, dt, g.toward(t)); const off = Math.abs(turnTo(0, atan2(g.hero.z-t.z, g.hero.x-t.x)-t.face, 9)); if (t.t <= 0 && off < .35 && far(g, t) < 9 && g.clear(t.x, t.z, g.hero.x, g.hero.z, false)) { set(t, 'warn', .85*g.hurry); g.emit('warn', {id:t.id, type:t.type}); } }
  else if (t.mode === 'warn') { look(g, t, dt, t.t > t.span*.35 ? 1 : 0); if (t.t <= 0) { set(t, 'act', 1.1); g.emit('charge', {id:t.id, x:t.x, z:t.z}); } }
  else if (t.mode === 'act') { const x = t.x, z = t.z; t.x += cos(t.face)*11.5*dt; t.z += sin(t.face)*11.5*dt; touch(g, t); if (g.wallAt(x+cos(t.face)*.35, z+sin(t.face)*.35, t.r)) { g.emit('crash', {id:t.id, x:t.x, z:t.z}); g.dizzy(t, 2.2); } else if (t.t <= 0) set(t, 'rest', .9); }
  else if (t.t <= 0) set(t, 'walk', .7);
 },
 // A top on a spring: drifts, sprays in a spiral, falls over its own feet.
 twirl(g, t, dt) {
  t.t -= dt; const m = t.mind;
  if (t.mode === 'walk') { walk(g, t, dt, g.toward(t), .6); if (t.t <= 0 && far(g, t) < 8) { set(t, 'warn', .7*g.hurry); g.emit('warn', {id:t.id, type:t.type}); } }
  else if (t.mode === 'warn') { t.face += dt*(4+14*(1-t.t/t.span)); if (t.t <= 0) { const a = atan2(g.hero.z-t.z, g.hero.x-t.x)+(g.random()-.5); m.dx = cos(a); m.dz = sin(a); m.a = a; m.tick = 0; set(t, 'act', 2.5); } }
  else if (t.mode === 'act') {
   t.face += dt*18; const v = t.k.speed*drag(g, t)*dt; if (g.wallAt(t.x+m.dx*v, t.z, t.r)) m.dx = -m.dx; if (g.wallAt(t.x, t.z+m.dz*v, t.r)) m.dz = -m.dz; t.x += m.dx*v; t.z += m.dz*v; touch(g, t);
   if ((m.tick -= dt) <= 0) { m.tick = .24; m.a += .62; g.ball(t.x+cos(m.a)*.6, t.z+sin(m.a)*.6, m.a, 5.2, .24, 2.6); } if (t.t <= 0) g.dizzy(t, 2);
  } else if (t.t <= 0) set(t, 'walk', .5);
 },
 // A pony goes round with the carousel and catches darts. It bites nobody.
 horse(g, t) {
  const p = g.toys.find(o => o.id === t.owner); if (!p) { t.hp = 0; return; }
  const a = p.mind.turn+t.seat*TAU/4, r = 2.35; t.x = p.x+cos(a)*r; t.z = p.z+sin(a)*r; t.face = a+Math.PI/2; t.y = .18+.18*sin(t.wind*5+t.seat); if (t.mode !== 'walk') set(t, 'walk', 0);
 },
 // --- bosses: two attacks, then the spring runs down and everything counts as a key shot.
 clatter(g, t, dt) {
  t.t -= dt; const m = t.mind, mad = t.hp < t.k.hp*.5, k = (mad ? .82 : 1)*g.hurry; if (m.step === undefined) m.step = 0; cross(g, t, mad ? 1 : 0);
  if (t.mode === 'walk') {
   walk(g, t, dt, g.toward(t)); if (t.t > 0) return; const what = ['drum', 'march', 'call', 'down'][m.step++%4]; m.what = what; m.beat = t.face+.5; m.n = what === 'drum' ? (mad ? 4 : 3) : what === 'march' ? (mad ? 3 : 2) : 1;
   if (what === 'down') { t.open = true; set(t, 'open', mad ? 3.2 : 3.8); g.emit('open', {id:t.id}); } else { set(t, 'warn', (what === 'march' ? 1 : .8)*k); g.emit('warn', {id:t.id, type:t.type, what}); }
  } else if (t.mode === 'warn') {
   if (m.what === 'march') look(g, t, dt, t.t > .3 ? 2.4 : 0); else look(g, t, dt, .6); if (t.t > 0) return;
   if (m.what === 'drum') { g.shock(t.x, t.z, 9, 6, .34, {gaps:3, gap:.42, a:m.beat}); m.beat += .9; g.emit('drum', {id:t.id}); if (--m.n > 0) set(t, 'warn', DRUM); else set(t, 'rest', 1); }
   else if (m.what === 'march') { set(t, 'act', 1.5); g.emit('charge', {id:t.id, x:t.x, z:t.z, boss:true}); }
   else { const more = min(mad ? 4 : 3, 7-g.toys.length); for (let i = 0; i < more; i++) g.spawn('scuttle'); g.emit('call', {id:t.id}); set(t, 'rest', .7); }
  } else if (t.mode === 'act') {
   t.x += cos(t.face)*11*dt; t.z += sin(t.face)*11*dt; touch(g, t); const hit = g.wallAt(t.x+cos(t.face)*.3, t.z+sin(t.face)*.3, t.r);
   if (hit || t.t <= 0) { if (hit) g.emit('crash', {id:t.id, x:t.x, z:t.z, boss:true}); if (--m.n > 0) set(t, 'warn', .9*k); else set(t, 'rest', 1.1); }
  } else if (t.t <= 0) { if (t.open) { t.open = false; g.emit('rewound', {id:t.id}); } set(t, 'walk', mad ? .8 : 1.3); }
 },
 merry(g, t, dt) {
  t.t -= dt; const m = t.mind, mad = t.hp < t.k.hp*.5, k = g.hurry; if (m.turn === undefined) { m.turn = 0; m.step = 0; m.saddle = true; } cross(g, t, mad ? 1 : 0);
  m.turn += dt*(t.mode === 'act' ? 1.5 : t.open ? 0 : .8); if (m.saddle) { m.saddle = false; for (let i = 0; i < 4; i++) { const h = g.spawn('horse', t.x, t.z, {owner:t.id, seat:i}); set(h, 'walk', 0); } }
  const ponies = g.toys.some(o => o.owner === t.id && o.hp > 0);
  if (!ponies && !t.open) { t.open = true; set(t, 'open', mad ? 4 : 4.6); g.emit('open', {id:t.id}); return; }
  if (t.mode === 'walk') { walk(g, t, dt, g.toward(t), .8); if (t.t > 0) return; m.what = m.step++%2 ? 'parade' : 'spray'; set(t, 'warn', .9*k); g.emit('warn', {id:t.id, type:t.type, what:m.what}); }
  else if (t.mode === 'warn') { look(g, t, dt); if (t.t <= 0) { m.tick = 0; m.a = t.face; m.way = m.step%4 < 2 ? 1 : -1; set(t, 'act', m.what === 'spray' ? 3.4 : 3); } }
  else if (t.mode === 'act') {
   if (m.what === 'spray') { t.face += dt*2*m.way; if ((m.tick -= dt) <= 0) { m.tick = .2; m.a += .3*m.way; const n = mad ? 3 : 2; for (let i = 0; i < n; i++) g.ball(t.x+cos(m.a+i*TAU/n)*1.4, t.z+sin(m.a+i*TAU/n)*1.4, m.a+i*TAU/n, 5, .28, 4); } }
   else { walk(g, t, dt, g.toward(t), 1.55); touch(g, t, .05); }
   if (t.t <= 0) set(t, 'rest', 1.1);
  } else if (t.t <= 0) { if (t.open) { t.open = false; m.saddle = true; g.emit('rewound', {id:t.id}); } set(t, 'walk', 1); }
 },
 overwind(g, t, dt) {
  t.t -= dt; const m = t.mind, k = g.hurry, part = t.hp > t.k.hp*.66 ? 0 : t.hp > t.k.hp*.33 ? 1 : 2; if (m.step === undefined) m.step = 0; cross(g, t, part);
  if (t.mode === 'walk') {
   walk(g, t, dt, g.toward(t)); if (t.t > 0) return; const what = ['hands', 'hop', 'down', 'gears', 'call', 'hop', 'down'][m.step++%7]; m.what = what; m.n = what === 'hop' ? 2+part : 1;
   if (what === 'down') { t.open = true; set(t, 'open', 3.8); g.emit('open', {id:t.id}); return; }
   if (what === 'hands') { const n = part ? 3 : 2; m.hands = Array.from({length:n}, (_, i) => ({x:t.x, z:t.z, a:t.face+Math.PI/n+i*TAU/n, len:6.6})); m.way = m.step%2 ? 1 : -1; }
   set(t, 'warn', (what === 'hands' ? 1.1 : what === 'hop' ? .7 : .85)*k); g.emit('warn', {id:t.id, type:t.type, what}); if (what === 'hop') aim(g, t);
  } else if (t.mode === 'warn') {
   if (m.what !== 'hands') look(g, t, dt, 1.5); if (t.t > 0) return;
   if (m.what === 'hands') set(t, 'act', part === 2 ? 6 : 5); else if (m.what === 'hop') { set(t, 'act', .7); m.fx = t.x; m.fz = t.z; g.emit('hop', {id:t.id, x:t.x, z:t.z, boss:true}); }
   else if (m.what === 'gears') { const n = 6+part*2; for (let i = 0; i < n; i++) g.ball(t.x+cos(t.face+i*TAU/n)*1.7, t.z+sin(t.face+i*TAU/n)*1.7, t.face+i*TAU/n, 5.4, .42, 4.5, 2); g.emit('spit', {id:t.id, x:t.x, z:t.z, boss:true}); set(t, 'rest', 1.3); }
   else { const more = min(3, 6-g.toys.length); for (let i = 0; i < more; i++) g.spawn(['scuttle', 'hopper', 'pepper'][(m.step+i)%3]); g.emit('call', {id:t.id}); set(t, 'rest', .8); }
  } else if (t.mode === 'act') {
   if (m.what === 'hands') { // They slow down and turn back once, never suddenly.
    const gone = t.span-t.t, flip = part ? cos(min(Math.PI, max(0, gone-2.2)*2.4)) : 1, speed = min(1, gone*2)*min(1, t.t*2)*(.72+.12*part)*m.way*flip; for (const h of m.hands) { h.x = t.x; h.z = t.z; g.sweep(h, speed*dt, .28, false); } if (t.t <= 0) { m.hands = null; set(t, 'rest', .8); } return;
   }
   const q = min(1, 1-t.t/t.span); t.x = m.fx+(m.x-m.fx)*q; t.z = m.fz+(m.z-m.fz)*q; t.y = sin(q*Math.PI)*3; if (t.t <= 0) { t.y = 0; g.shock(t.x, t.z, 3.4, 7.5, .34); touch(g, t, .2); g.emit('crash', {id:t.id, x:t.x, z:t.z, boss:true}); if (--m.n > 0) { aim(g, t); set(t, 'warn', .6*k); } else set(t, 'rest', 1); }
  } else if (t.t <= 0) { if (t.open) { t.open = false; g.emit('rewound', {id:t.id}); } set(t, 'walk', .9); }
 }
};
function aim(g, t) { const m = t.mind, d = far(g, t), k = min(1, 7.5/d), o = {x:t.x+(g.hero.x-t.x)*k, z:t.z+(g.hero.z-t.z)*k}; g.settle(o, t.r); m.x = o.x; m.z = o.z; }
