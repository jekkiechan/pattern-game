// Flat versions of the signature moves for browsers without WebGL. Same story as the 3D
// ones, told with projected lines: `draw` runs while the move lasts, `hit` for .5 s after
// a reported impact, `still` is the picture without movement used with reduced motion. All of
// them show what the rule is counting: tiles, gates, stars, bites, rocks, thorns.
import {closing, solid, CRACKED, HOLE_R, HOLE_EXIT, LAP, REACH, ROCK_FALL, ROCK_R, TILE, TURN} from './signature-rules.js';
import {MOVES, SPECIALS} from './roster.js';
const TAU = Math.PI*2, clamp = (n, a=0, b=1) => Math.max(a, Math.min(b, n)), hash = n => { const s = Math.sin(n*127.1)*43758.5453; return s-Math.floor(s); };
const out = t => 1-(1-clamp(t))**3, hue = (h, l=72) => `hsl(${Math.round(h*360)%360} 90% ${l}%)`;
const poly = (x, z, r, n, turn, h, squash=1) => Array.from({length:n}, (_, j) => { const a = turn+j*TAU/n; return [x+Math.cos(a)*r, z+Math.sin(a)*r*squash, h]; });
const star = (x, z, r, turn, h, k=.45) => Array.from({length:10}, (_, j) => { const a = turn+j*TAU/10, q = j%2 ? r*k : r; return [x+Math.cos(a)*q, z+Math.sin(a)*q, h]; });
const inside = (x, z) => x*x+z*z < 32;
const facing = (b, foe) => { const x = foe.x-b.x, z = foe.z-b.z, d = Math.hypot(x, z) || 1; return {x:x/d, z:z/d, d}; };
// Drops the lights so the move owns the picture.
const dim = (fx, k) => { const c = fx.ctx; c.globalAlpha = .34*k; c.fillStyle = '#04060f'; c.fillRect(0, 0, fx.width, fx.height); };
const spike = (fx, x, z, a, len, wide, tilt, color, alpha, edge='#fff') => { const dx = Math.cos(a), dz = Math.sin(a), tip = [x+dx*len*tilt, z+dz*len*tilt, .1+len], l = [x-dz*wide, z+dx*wide, .08], r = [x+dz*wide, z-dx*wide, .08]; fx.path([l, tip, r], color, 1, alpha, true, true); fx.path([l, tip, r], edge, 1.5, alpha*.8); };

// The Unknown's other selves, standing down both sides of the dish.
const watchers = (fx, k) => { if (k <= .02) return; const c = fx.ctx; for (let j = 0; j < 10; j++) { const a = (j < 5 ? 0 : Math.PI)+(j%5-2.2)*.3, x = Math.cos(a)*6.35, z = Math.sin(a)*6.35, p = fx.point(x, z, 0), h = Math.abs(fx.point(x+1.25, z, 0).x-p.x)*k, r = h*.24, top = p.y-h*.6; c.save(); c.globalAlpha = Math.min(1, k); c.fillStyle = '#07060c'; c.strokeStyle = '#6c63a8'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(p.x-h*.38, p.y+h*.5); c.quadraticCurveTo(p.x-h*.3, top+r, p.x, top+r); c.quadraticCurveTo(p.x+h*.3, top+r, p.x+h*.38, p.y+h*.5); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(p.x, top, r, 0, TAU); c.fill(); c.lineWidth = Math.max(2, r*.34); c.strokeStyle = '#efeaff'; c.stroke(); c.restore(); } };
// This layer lies over the blades, so whatever paints the floor black has to let them through.
const reveal = (fx, blades) => { const c = fx.ctx; c.save(); c.globalCompositeOperation = 'destination-out'; for (const b of blades) { const p = fx.point(b.x, b.z, .2), r = Math.abs(fx.point(b.x+.98, b.z, .2).x-p.x), g = c.createRadialGradient(p.x, p.y, r*.72, p.x, p.y, r); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); c.globalAlpha = 1; c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); } c.restore(); };

// A blow is coming that wants a guard: a shape closes on the rival and touches it as the blow lands.
export function closeIn(fx, b, foe, still) {
 const u = closing(b); if (u === null) return; const n = {pattern:6, drive:5, thorns:9}[b.specialType], r = still ? 1.7 : 3.5-2.4*u, color = u > .45 || still ? '#ff7a45' : '#fff';
 const at = (r, turn) => n === 5 ? star(foe.x, foe.z, r*1.25, turn, .2) : poly(foe.x, foe.z, r, n, turn, .2); fx.path(at(r, still ? 0 : u*1.4), color, 5, 1, true); if (!still) fx.path(at(r+.35, -u*1.4), color, 2, .7, true);
}

export const FLAT = {
 pattern:{
  tiles(fx, b, foe, k) { for (const o of b.tiles) { const cell = poly(o.x, o.z, TILE*.56, 6, TAU/12, .04); fx.path(cell, '#ffb52e', 1, .62*k, true, true); fx.path(cell, '#ffe9b0', 3, k, true); } reveal(fx, [b, foe]); },
  crystals(fx, b, turn, k) { for (let j = 0; j < MOVES.pattern.times; j++) { const a = j*TAU/6+turn, x = b.x+Math.cos(a)*1.5, z = b.z+Math.sin(a)*1.5, known = j < b.count; fx.path(poly(x, z, .3, 6, a, .75), known ? '#ffc23e' : '#5b3fb0', 1, (known ? 1 : .55)*k, true, true); fx.path(poly(x, z, .3, 6, a, .75), '#fff', 1.5, k, true); } },
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.7); const front = out(s.age/.9)*12;
   for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const x = (i+.5+(j&1)*.5)*TILE, z = (j+.5)*TILE*.8660254; if (!inside(x, z)) continue; const d = Math.hypot(x-s.x, z-s.z); if (d > front) continue; const lit = Math.exp(-(front-d)*1.2); fx.path(poly(x, z, TILE*.56, 6, TAU/12, .04), hue(d*.05+.72, 72), 1.5+lit*3, (.45+lit*.5)*fade, true); }
   this.tiles(fx, b, foe, fade); this.crystals(fx, b, s.age*1.1, fade);
  },
  hit(fx, h, t, s) { const u = out(t*1.8); for (const {x, z} of h.tiles || []) fx.path([[x+(h.x-x)*u*.7, z+(h.z-z)*u*.7, .3+Math.sin(u*Math.PI)], [x+(h.x-x)*u, z+(h.z-z)*u, .4+Math.sin(u*Math.PI)]], '#ffe9b0', 5, 1-t); for (let k = 0; k < 3; k++) fx.path(poly(h.x, h.z, 1+k*.35+(1-u)*2, 6, k*.5+t, .1+k*.3), k%2 ? '#b28cff' : '#ffc23e', 4, 1-t, true); },
  still(fx, s, b, foe) { this.tiles(fx, b, foe, 1); this.crystals(fx, b, 0, 1); },
 },
 hole:{
  draw(fx, s, b, foe, fade) {
   const on = b.specialTime > 0 && b.specialType === 'hole'; dim(fx, fade); const open = out((s.age-.1)/.5), R = HOLE_R*open, left = clamp(b.specialTime/SPECIALS.hole.duration), late = on && b.specialTime < HOLE_EXIT && Math.hypot(foe.x, foe.z) < HOLE_R;
   fx.path(poly(0, 0, 5.75, 48, 0, .02), '#05040a', 1, .93*fade, true, true);
   for (let arm = 0; arm < 9; arm++) { const pts = [], a0 = arm*TAU/9+hash(arm)*.5; for (let k = 0; k < 16; k++) { const r = R+.12+(5.6-R)*(k/15)**1.4, a = a0+Math.log(r+.25)*1.9-s.age*.7; pts.push([Math.cos(a)*r, Math.sin(a)*r, .04]); } fx.path(pts, '#8a7fd6', 10, .16*fade); fx.path(pts, '#efeaff', 1.6, .5*fade); }
   for (let j = 0; j < 26; j++) { const u = (s.age*(.6+.5*hash(j))+hash(j+20))%1, r = 5.4-(5.4-R)*u*u, a = hash(j+40)*TAU+u*u*1.9; fx.path([[Math.cos(a)*r, Math.sin(a)*r, .2], [Math.cos(a)*(r+.4), Math.sin(a)*(r+.4), .24]], '#fff', 2, Math.sin(u*Math.PI)*.8*fade); }
   if (R > .05) { fx.path(poly(0, 0, R, 48, 0, .05), '#000', 1, fade, true, true); fx.ring(0, 0, R, '#8a7fd6', .5*fade, .05, 0, TAU, 14); fx.ring(0, 0, R, '#fff', fade, .05, 0, TAU, 4); fx.ring(0, 0, R*(1-(s.age*.8)%1), '#8a7fd6', .3*fade, .05, 0, TAU, 1); }
   if (on && s.age > .5) fx.ring(0, 0, HOLE_R+(5.6-HOLE_R)*left, late ? '#ff7a45' : '#f1ecff', .95, .06, 0, TAU, late ? 6 : 3);
   reveal(fx, [b, foe]); watchers(fx, out((s.age-.1)/.6)*fade);
  },
  hit(fx, h, t) { for (let j = 0; j < 14; j++) { const a = j*TAU/14, r = .4+t*4.6; fx.path([[Math.cos(a)*r, Math.sin(a)*r, .3], [Math.cos(a)*(r+.7*(1-t)), Math.sin(a)*(r+.7*(1-t)), .3]], j%2 ? '#fff' : '#a99fe8', 3, 1-t); } fx.ring(0, 0, .2+t*5.2, '#fff', 1-t, .1, 0, TAU, 6*(1-t)+1); },
  still(fx, s, b, foe) { fx.path(poly(0, 0, HOLE_R, 48, 0, .05), '#000', 1, .95, true, true); fx.ring(0, 0, HOLE_R, '#8a7fd6', .5, .05, 0, TAU, 14); fx.ring(0, 0, HOLE_R, '#fff', 1, .05, 0, TAU, 4); reveal(fx, [b, foe]); watchers(fx, 1); },
 },
 orbit:{
  star(fx, x, z, h, r, color, k) { const p = fx.point(x, z, h), c = fx.ctx; c.globalAlpha = k; c.fillStyle = color; c.beginPath(); for (let j = 0; j < 8; j++) { const a = j*TAU/8, m = j%2 ? r*.28 : r; c.lineTo(p.x+Math.cos(a)*m, p.y+Math.sin(a)*m); } c.fill(); },
  ring(fx, b, turn, k) { fx.ring(b.x, b.z, 1.62, '#8fb8ff', .9*k, .6, 0, TAU, 2.5); for (let j = 0; j < b.count; j++) { const a = turn+j*TAU/MOVES.orbit.times; this.star(fx, b.x+Math.cos(a)*1.62, b.z+Math.sin(a)*1.62, .6, 17, j%2 ? '#e6efff' : '#ffd9a8', k); } },
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.9); for (let j = 0; j < 70; j++) { const x = hash(j)*11-5.5, z = hash(j+99)*11-5.5; if (inside(x, z)) fx.mote(x, z, .03, 1+hash(j+7)*1.6, '#dfeaff', fade*(.35+.5*Math.abs(Math.sin(s.age*3+j)))); }
   for (let arm = 0; arm < 2; arm++) { const pts = []; for (let j = 0; j < 26; j++) { const r = .7+j*.17, a = arm*Math.PI+Math.log(r+.2)*-2.4-s.age*1.2; pts.push([b.x+Math.cos(a)*r, b.z+Math.sin(a)*r, .04]); } fx.path(pts, '#6f9dff', 9, .22*fade); fx.path(pts, '#e6efff', 2, .5*fade); }
   // The hunter for a moment, then his five great stars.
   const S = [[0, 3.1], [-.75, 2.6], [.7, 2.5], [-.28, 1.75], [0, 1.82], [.28, 1.9], [-.6, .7], [.72, .6], [-1.3, 3.1], [-1.65, 3.7], [1.45, 2.9], [1.75, 2.1]], L = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 5], [3, 5], [3, 6], [5, 7], [6, 7], [1, 8], [8, 9], [2, 10], [10, 11]], fall = clamp((s.age-.45)/.2), show = s.age*40, at = j => [b.x+S[j][0], b.z-.6, .3+S[j][1]];
   if (fall < 1) { L.forEach(([p, q]) => { if (Math.max(p, q) < show) fx.path([at(p), at(q)], '#8fb8ff', 2, (1-fall)*fade); }); S.forEach((_, j) => { if (j < show) this.star(fx, ...at(j), j === 1 || j === 7 ? 9 : 6, j%4 === 1 ? '#ffd9a8' : '#fff', (1-fall)*fade); }); }
   this.ring(fx, b, s.age*1.5, fall*fade);
  },
  still(fx, s, b) { this.ring(fx, b, -TAU/4, 1); },
 },
 drive:{
  gates(fx, b, k) {
   if (b.diving) return; const rim = 5.7*LAP; for (const r of [rim-.65, rim+.65]) fx.ring(0, 0, r, '#6fdcff', .75*k, .05, 0, TAU, 2.5);
   for (let j = b.count; j < MOVES.drive.times; j++) { const a = b.turn+b.lap*(TURN*(j+1)-b.beat), x = Math.cos(a)*rim, z = Math.sin(a)*rim, pts = Array.from({length:10}, (_, i) => { const q = i*TAU/10+TAU/4, r = (i%2 ? .42 : 1)*.72; return [x+Math.cos(a)*Math.cos(q)*r, z+Math.sin(a)*Math.cos(q)*r, .85+Math.sin(q)*r]; }); fx.path(pts, j === b.count ? '#fff' : '#6fdcff', j === b.count ? 5 : 3, k, true); }
  },
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.6); const run = Math.hypot(b.vx, b.vz) > 2 ? Math.atan2(b.vz, b.vx) : Math.atan2(foe.z-b.z, foe.x-b.x), power = b.count/MOVES.drive.times;
   for (let j = 0; j < 22; j++) { const w = (hash(j)-.5)*10, u = ((s.age*(1.4+hash(j+5))+hash(j+9))%1)*12-6, x = Math.cos(run)*u-Math.sin(run)*w, z = Math.sin(run)*u+Math.cos(run)*w; if (inside(x, z) && inside(x+Math.cos(run), z+Math.sin(run))) fx.path([[x, z, .04], [x+Math.cos(run), z+Math.sin(run), .04]], '#4a9dff', 3, .4*fade); }
   this.gates(fx, b, fade);
   for (const side of [-1, 1]) for (let j = 0; j < 5; j++) { const q = run+Math.PI+side*(.35+j*.2), r = (2-j*.25)*(1+.35*power); fx.path([[b.x+Math.cos(q)*.5, b.z+Math.sin(q)*.5, .4], [b.x+Math.cos(q)*r*.7-Math.cos(run)*.1, b.z+Math.sin(q)*r*.7, .75], [b.x+Math.cos(q)*r, b.z+Math.sin(q)*r, .45+j*.12]], j%2 ? '#6fdcff' : '#fff', 5-j*.6, .9*fade); }
   if (b.diving) for (let j = 0; j < 3; j++) { const t = (s.age*3+j/3)%1; fx.path([-.9, -.45, 0, .45, .9].map(q => [b.x+Math.cos(run+q)*(1.35-t*.9), b.z+Math.sin(run+q)*(1.35-t*.9), .5]), '#c9f4ff', 4, (1-t)*fade); }
  },
  hit(fx, h, t) { const k = h.blocked ? .5 : 1; fx.path(star(h.x, h.z, (.5+t*3)*k, .3, .15), '#fff', 5*(1-t)+1, 1-t, true); fx.path(star(h.x, h.z, (.3+t*2.1)*k, .9, .4), '#6fdcff', 4*(1-t)+1, 1-t, true); },
  still(fx, s, b) { fx.path(star(b.x, b.z, 1.9, -TAU/4, .12), '#fff', 4, .95, true); this.gates(fx, b, .95); },
 },
 dragon:{
  // Outside this ring they have to let go.
  reach(fx, b, k) { const pts = []; for (let j = 0; j <= 60; j++) { const a = j*TAU/60, x = b.x+Math.cos(a)*REACH, z = b.z+Math.sin(a)*REACH; if (inside(x, z)) pts.push([x, z, .06]); else if (pts.length) { fx.path(pts.splice(0), '#ffcf66', 4, .9*k); } } if (pts.length > 1) fx.path(pts, '#ffcf66', 4, .9*k); },
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.6); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const x = (i+(j&1)*.5)*.95, z = j*.8; if (!inside(x, z) || Math.hypot(x-s.x, z-s.z) > s.age*18) continue; const hot = Math.exp(-Math.abs(Math.hypot(x-foe.x, z-foe.z)-1.3)*1.2); fx.path([0, 1, 2, 3, 4].map(k => [x+Math.cos(k/4*Math.PI)*.47, z+Math.sin(k/4*Math.PI)*.55, .04]), hot > .5 ? '#ffb04a' : '#d02a22', 2, (.35+.55*hot)*fade); }
   this.reach(fx, b, fade); const grow = out(s.age/.45), f = facing(b, foe);
   for (let k = 0; k < 3; k++) {
    const a0 = Math.atan2(-f.z, -f.x)+k*TAU/3+s.age*1.4, pts = [], n = 40; for (let j = 0; j <= n*grow; j++) { const u = j/n, c = clamp((u-.4)/.6), g = clamp(u/.45), a = a0+c*6.6, r = 1.4-.2*c, ex = foe.x+Math.cos(a0)*1.4, ez = foe.z+Math.sin(a0)*1.4, bow = Math.sin(g*Math.PI)*(k-1)*.9, w = clamp(c*5); pts.push([(b.x+(ex-b.x)*g-f.z*bow)*(1-w)+(foe.x+Math.cos(a)*r)*w, (b.z+(ez-b.z)*g+f.x*bow)*(1-w)+(foe.z+Math.sin(a)*r)*w, .25+Math.sin(g*Math.PI)*.8*(1-w)+c*1.3]); }
    fx.path(pts, '#4d0610', 13, .95*fade); fx.path(pts, '#e0262c', 8, fade); const c = fx.ctx; c.save(); c.setLineDash([4, 9]); c.lineDashOffset = s.age*90; fx.path(pts, '#ffcf66', 4, fade); c.restore();
    const e = pts[pts.length-1], d = pts[Math.max(0, pts.length-4)], p = fx.point(...e), q = fx.point(...d), g = Math.atan2(p.y-q.y, p.x-q.x); c.save(); c.globalAlpha = fade; c.translate(p.x, p.y); c.rotate(g); c.fillStyle = '#ff4a2e'; c.beginPath(); c.moveTo(17, 0); c.lineTo(0, -9); c.lineTo(-13, -13); c.lineTo(-5, 0); c.lineTo(-13, 13); c.lineTo(0, 9); c.fill(); c.fillStyle = '#ffe9a0'; c.fillRect(1, -6, 4, 3); c.fillRect(1, 3, 4, 3); c.restore();
   }
  },
  hit(fx, h, t) { for (let j = 0; j < 12; j++) { const a = j*TAU/12+t, r = .8+t*1.8; fx.path([[h.x+Math.cos(a)*r, h.z+Math.sin(a)*r, .1], [h.x+Math.cos(a+.2)*(r+.2), h.z+Math.sin(a+.2)*(r+.2), .9*(1-t)+.2], [h.x+Math.cos(a+.35)*r, h.z+Math.sin(a+.35)*r, .1]], j%2 ? '#ffcf66' : '#ff4a2e', 3, 1-t); } },
  still(fx, s, b, foe) { for (let k = 0; k < 3; k++) { const pts = []; for (let j = 0; j <= 20; j++) { const a = k*TAU/3+j/20*2.6, r = 1.75-j/20*.6; pts.push([foe.x+Math.cos(a)*r, foe.z+Math.sin(a)*r, .12]); } fx.path(pts, '#e0262c', 9, 1); fx.path(pts, '#ffcf66', 3, 1); } fx.ring(b.x, b.z, 1.15, '#ff4a2e', .9, .12, 0, TAU, 3); this.reach(fx, b, 1); },
 },
 jaws:{
  // Three heads round the rival: the ones that have bitten are shut, the next one glows.
  heads(fx, b, foe, open, k) {
   const base = Math.atan2(b.z-foe.z, b.x-foe.x);
   for (let n = 0; n < MOVES.jaws.times; n++) { const a = base+(n-1)*TAU/3+Math.PI, shut = n < b.count, next = n === b.count, r = 1.65*open; for (let j = -3; j <= 3; j++) { const q = a+j*.24; spike(fx, foe.x+Math.cos(q)*r, foe.z+Math.sin(q)*r, q+(shut ? Math.PI : 0), (1.25-.12*Math.abs(j))*open, .15, shut ? .8 : .35, shut ? '#8a6a3c' : next ? '#ffd27a' : '#e8c98c', k, next ? '#ff7a2e' : '#7a4a12'); } }
   const p = []; for (let j = 0; j <= 14; j++) { const u = j/14*open; p.push([b.x+(foe.x-b.x)*u, b.z+(foe.z-b.z)*u, .45+Math.sin(u*Math.PI)*.9*(1-open)]); } const c = fx.ctx; c.save(); c.setLineDash([11, 5]); fx.path(p, '#7a4a12', 10, k); fx.path(p, '#ffc65a', 6, k); c.restore();
  },
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.6); for (let r = 0; r < 3; r++) { const q = 1.5+((r-s.age*1.6)%3+3)%3*.95, pts = []; for (let j = 0; j < 36; j++) { const a = j*TAU/36+r*.09, m = j%2 ? q : q+.42; pts.push([foe.x+Math.cos(a)*m, foe.z+Math.sin(a)*m, .04]); } fx.path(pts.filter(p => inside(p[0], p[1])), r%2 ? '#8f4be0' : '#d99a3a', 2, .5*fade); }
   this.heads(fx, b, foe, out(s.age/.35), fade);
  },
  hit(fx, h, t) { for (let j = 0; j < 3; j++) { const a = j*TAU/3+.4; fx.path([[h.x+Math.cos(a)*(.3+t*2), h.z+Math.sin(a)*(.3+t*2), .2], [h.x+Math.cos(a+.5)*(1+t*2), h.z+Math.sin(a+.5)*(1+t*2), .8]], '#ffd27a', 6*(1-t)+1, 1-t); } fx.ring(h.x, h.z, .5+t*2, '#8f4be0', 1-t, .1, 0, TAU, 4*(1-t)+1); },
  still(fx, s, b, foe) { this.heads(fx, b, foe, 1, 1); },
 },
 void:{
  // Each rock is over its own shadow; the ring closing on the shadow is the time left.
  falling(fx, b, foe, k, still) {
   const live = b.rocks.filter(o => o.t > 0);
   for (const o of live) { const u = 1-o.t/ROCK_FALL, hot = u > .5 ? '#ff7a45' : '#d9c2ff'; fx.path(poly(o.x, o.z, ROCK_R, 28, 0, .04), '#05040c', 1, (.45+.4*u)*k, true, true); fx.ring(o.x, o.z, ROCK_R, hot, k, .05, 0, TAU, 5); if (!still) fx.ring(o.x, o.z, ROCK_R+(1-u)*2, hot, .8*k, .05, 0, TAU, 2.5); }
   if (live.length) reveal(fx, [b, foe]);
   for (const o of live) { const u = 1-o.t/ROCK_FALL, h = still ? 1.7 : .5+3.2*(1-u*u); fx.path(poly(o.x, o.z, .75, 7, u*2, h), '#5b5774', 1, k, true, true); fx.path(poly(o.x, o.z, .75, 7, u*2, h), '#d9c2ff', 2.5, k, true); }
  },
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.8); const lift = out(s.age/.4)*fade;
   for (let i = -5; i <= 5; i++) for (const flip of [0, 1]) { const pts = []; for (let j = 0; j <= 24; j++) { const px = flip ? i*1.1 : -5.6+j*.467, pz = flip ? -5.6+j*.467 : i*1.1; if (px*px+pz*pz <= 33) pts.push([px, pz, .06+lift*.1*(1+Math.sin(px*1.7+pz+s.age*4))]); } if (pts.length > 1) fx.path(pts, '#a07aff', 1.3, .5*fade); }
   for (let j = 0; j < 18; j++) { const a = hash(j)*TAU+s.age*.1, r = 1.4+hash(j+4)*3.8, x = Math.cos(a)*r, z = Math.sin(a)*r, h = .2+(.5+hash(j+8)*2)*lift+Math.sin(s.age*2+j)*.1; fx.path(poly(x, z, .08+.1*hash(j+2), 5, a+s.age, h), '#8a86a8', 1, fade, true, true); }
   this.falling(fx, b, foe, fade);
  },
  hit(fx, h, t) { fx.ring(h.x, h.z, .2+t*3.4, '#fff', 1-t, .1, 0, TAU, 6*(1-t)+1); for (let j = 0; j < 8; j++) { const a = j*TAU/8, r = .5+t*2.4; fx.path(poly(h.x+Math.cos(a)*r, h.z+Math.sin(a)*r, .2*(1-t)+.03, 5, a+t*4, .5+t*1.6-t*t*2), '#8a86a8', 1, 1-t, true, true); } },
  still(fx, s, b, foe) { this.falling(fx, b, foe, 1, true); fx.ring(b.x, b.z, 1.15, '#a07aff', .9, .12, 0, TAU, 3); },
 },
 thorns:{
  // Longer and brighter with every hit he takes.
  coat(fx, b, turn, up, k) { const level = b.count/MOVES.thorns.times; for (let ring = 1; ring >= 0; ring--) { const n = ring ? 13 : 9; for (let j = 0; j < n; j++) { const a = j*TAU/n+turn*(ring ? -1 : 1), r = ring ? 1.6 : 1.2; spike(fx, b.x+Math.cos(a)*r, b.z+Math.sin(a)*r, a, (.45+.75*level)*(1+.35*hash(j+ring*9))*up, .13+.06*level, .9, level > .5 ? '#6a2fc0' : ring ? '#1a1030' : '#2c1a4d', k, level > .5 ? '#fff' : '#b983ff'); } } },
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.6); for (let j = 0; j < 15; j++) { let a = j*TAU/15+.2*hash(j), x = b.x, z = b.z; const pts = [[x, z, .04]]; for (let k = 0; k < 6; k++) { a += (hash(j*7+k)-.5)*1.1; x += Math.cos(a)*.62; z += Math.sin(a)*.62; if (!inside(x, z) || k*.62 > s.age*14) break; pts.push([x, z, .04]); } if (pts.length > 1) fx.path(pts, '#a45cff', 2.5, .5*fade); }
   if (b.specialTime > 0) this.coat(fx, b, s.age*.3, out(s.age*4), fade);
  },
  hit(fx, h, t) { const n = 18; for (let j = 0; j < n; j++) { const a = h.angle+j*TAU/n, r = 1.2+out(t)*3.6, x = h.from.x+Math.cos(a)*r, z = h.from.z+Math.sin(a)*r; if (inside(x, z)) fx.path([[x, z, .5], [x+Math.cos(a)*.9*(1-t), z+Math.sin(a)*.9*(1-t), .45]], j%2 ? '#b983ff' : '#fff', 7*(1-t)+1, 1-t); } },
  still(fx, s, b) { this.coat(fx, b, 0, 1, 1); },
 },
 road:{
  // Eight barriers round it with a lamp each. The lamps go out as the time does; then the wall gapes and burns.
  wall(fx, b, turn, r, up, k) {
   const held = solid(b), left = held ? (b.specialTime-CRACKED)/SPECIALS.road.shield*8 : 0, c = held ? '#d2ff3c' : '#ff8a2e';
   for (let j = 0; j < 8; j++) {
    const a = j*TAU/8+turn, d = r+(held ? 0 : .22), out = [Math.cos(a), Math.sin(a)], w = held ? .47 : .38, tilt = held ? 0 : .3*(hash(j)-.5), at = (s, h) => [b.x+out[0]*(d+(held ? 0 : h*.3))-out[1]*s, b.z+out[1]*(d+(held ? 0 : h*.3))+out[0]*s, .05+h*up], tall = .62;
    const face = [at(-w, 0), at(w, 0), at(w, tall-tilt), at(-w, tall+tilt)]; fx.path(face, '#22252c', 1, .95*k, true, true); fx.path(face, held ? '#eef4e6' : c, 2, k, true);
    for (const s of [-.24, .02]) fx.path([at(s, .16), at(s+.22, tall-.16)], c, 4, k);
    if (left > j) fx.mote(...at(0, tall+.14), 4, '#f4ffd0', k); else if (!held) fx.path([at(-.1, 0), at(.08, .25), at(-.06, .4), at(.05, tall)], '#fff1d6', 2, k);
   }
  },
  road(fx, k, turn) { for (const r of [2.7, 4.5]) fx.ring(0, 0, r, '#eef4e6', .5*k, .05, 0, TAU, 2.5); for (let j = 0; j < 14; j++) fx.ring(0, 0, 3.6, '#d2ff3c', .75*k, .05, j*TAU/14+turn, .24, 4); },
  draw(fx, s, b, foe, fade) { dim(fx, fade*.6); this.road(fx, fade*out(s.age*3), s.age*.12); if (b.specialTime > 0) this.wall(fx, b, s.age*.45, 2.4-1.2*out((s.age-.35)*3), out(s.age*5), fade); },
  hit(fx, h, t) { const n = 12, u = out(t); for (let j = 0; j < n; j++) { const a = h.angle+(j-n/2)*.16, r = .3+u*2.4, x = h.x+Math.cos(a)*r, z = h.z+Math.sin(a)*r; if (inside(x, z)) fx.path([[x, z, .4], [x+Math.cos(a)*.7*(1-t), z+Math.sin(a)*.7*(1-t), .5]], j%2 ? '#d2ff3c' : '#fff', 6*(1-t)+1, 1-t); } fx.ring(h.x, h.z, .3+u*1.8, '#eef4e6', 1-t, .1, 0, TAU, 4); },
  still(fx, s, b) { this.road(fx, 1, 0); this.wall(fx, b, 0, 1.2, 1, 1); },
 },
};
