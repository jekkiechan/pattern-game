// Flat versions of the signature moves for browsers without WebGL. Same story as the 3D
// ones, told with projected lines: `draw` runs while the move lasts, `hit` for .5 s after
// a reported impact, `still` is the one-picture emblem used with reduced motion.
const TAU = Math.PI*2, clamp = (n, a=0, b=1) => Math.max(a, Math.min(b, n)), hash = n => { const s = Math.sin(n*127.1)*43758.5453; return s-Math.floor(s); };
const out = t => 1-(1-clamp(t))**3, hue = (h, l=72) => `hsl(${Math.round(h*360)%360} 90% ${l}%)`;
const poly = (x, z, r, n, turn, h, squash=1) => Array.from({length:n}, (_, j) => { const a = turn+j*TAU/n; return [x+Math.cos(a)*r, z+Math.sin(a)*r*squash, h]; });
const star = (x, z, r, turn, h, k=.45) => Array.from({length:10}, (_, j) => { const a = turn+j*TAU/10, q = j%2 ? r*k : r; return [x+Math.cos(a)*q, z+Math.sin(a)*q, h]; });
const inside = (x, z) => x*x+z*z < 32;
const facing = (b, foe) => { const x = foe.x-b.x, z = foe.z-b.z, d = Math.hypot(x, z) || 1; return {x:x/d, z:z/d, d}; };
// Drops the lights so the move owns the picture.
const dim = (fx, k) => { const c = fx.ctx; c.globalAlpha = .34*k; c.fillStyle = '#04060f'; c.fillRect(0, 0, fx.width, fx.height); };
const spike = (fx, x, z, a, len, wide, tilt, color, alpha, edge='#fff') => { const dx = Math.cos(a), dz = Math.sin(a), tip = [x+dx*len*tilt, z+dz*len*tilt, .1+len], l = [x-dz*wide, z+dx*wide, .08], r = [x+dz*wide, z-dx*wide, .08]; fx.path([l, tip, r], color, 1, alpha, true, true); fx.path([l, tip, r], edge, 1.5, alpha*.8); };

export const FLAT = {
 pattern:{
  draw(fx, s, b, foe, fade, dt) {
   dim(fx, fade*.9); const front = out(s.age/.9)*12, step = .92; s.path ??= []; s.path.push([foe.x, foe.z]); if (s.path.length > 60) s.path.shift();
   for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) {
    const x = (i+(j&1)*.5)*step, z = j*step*.866; if (!inside(x, z)) continue; const d = Math.hypot(x-s.x, z-s.z); if (d > front) continue;
    const lit = Math.exp(-(front-d)*1.2), crossed = s.path.some(([px, pz]) => (px-x)**2+(pz-z)**2 < .2), cell = poly(x, z, .5, 6, TAU/12, .04);
    if (crossed) fx.path(cell, '#ffd98f', 1, .55*fade, true, true); fx.path(cell, hue(d*.09+s.age*.2, 78), 1+lit*2, (.5+lit*.5)*fade, true);
   }
   for (let k = 0; k < 3; k++) fx.path(poly(b.x, b.z, (1.05+k*.42)*(1+.6*Math.exp(-s.age*6)), 6, s.age*(k%2 ? -1.6 : 1.3)+k, .25+k*.45), ['#fff3dc', '#b28cff', '#ffd08a'][k], 4-k*.6, fade, true);
   for (let k = 0; k < 6; k++) { const a = k*TAU/6+s.age*1.4, x = b.x+Math.cos(a)*1.5, z = b.z+Math.sin(a)*1.5; fx.path(poly(x, z, .3, 6, a, .75), hue(k/6+s.age*.3), 1, .7*fade, true, true); fx.path(poly(x, z, .3, 6, a, .75), '#fff', 1.5, fade, true); }
  },
  hit(fx, h, t) { for (let j = 0; j < 8; j++) { const a = h.angle+(j-3.5)*.13, r = .4+t*2.6; fx.path(poly(h.from.x+Math.cos(a)*r, h.from.z+Math.sin(a)*r, .2*(1-t)+.05, 6, a, .5), hue(j/8), 2, 1-t, true); } for (let k = 1; k < 4; k++) fx.path(poly(h.x, h.z, t*(1.2+k*.6), 6, k*.3, .1), k%2 ? '#ffd98f' : '#c9a8ff', 3*(1-t)+1, 1-t, true); },
  still(fx, s, b) { for (let k = 0; k < 3; k++) fx.path(poly(b.x, b.z, 1.1+k*.45, 6, k*TAU/12, .12), ['#fff3dc', '#b28cff', '#ffd08a'][k], 3, .95, true); for (let k = 0; k < 6; k++) fx.path(poly(b.x+Math.cos(k*TAU/6)*2.45, b.z+Math.sin(k*TAU/6)*2.45, .4, 6, 0, .1), '#fff3dc', 2, .8, true); },
 },
 fate:{
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.8); const c = fx.ctx, beat = Math.floor(s.age*7), k = {rush:0, wave:1, guard:2, mend:3}[s.kind];
   for (let j = 0; j < 46; j++) { const x = (Math.floor(hash(j)*11)-5)*1, z = (Math.floor(hash(j+60)*11)-5)*1+(hash(j+beat) > .85 ? .25 : 0); if (inside(x, z) && Math.hypot(x-s.x, z-s.z) < s.age*16) fx.path([[x-.45, z-.45, .03], [x+.45, z-.45, .03], [x+.45, z+.45, .03], [x-.45, z+.45, .03]], j%2 ? '#ff4fc6' : '#48e8ff', 1.5, .5*fade, true, hash(j+3) > .7); }
   const p = fx.point(b.x, b.z, 2.7), q = fx.point(b.x+1.15, b.z, 2.7), r = Math.max(24, Math.abs(q.x-p.x)), land = clamp(s.age/.75), turn = (1-land)**3*9; c.save(); c.translate(p.x, p.y); c.globalAlpha = fade*clamp(1.6-s.age*.9, .0, 1);
   if (c.globalAlpha > .01) { c.fillStyle = '#0a0418'; c.beginPath(); for (let j = 0; j < 22; j++) { const a = j*TAU/22, m = r*(j%2 ? 1.12 : 1.42+.2*hash(j)); c.lineTo(Math.cos(a)*m, Math.sin(a)*m); } c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = '#ff4fc6'; c.stroke(); for (let j = 0; j < 8; j++) { const a = -TAU/4+(j-k)*TAU/8+turn; c.fillStyle = j%2 ? '#0e6d80' : '#7c1a6a'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a-TAU/16, a+TAU/16); c.fill(); c.fillStyle = '#fff'; c.font = `bold ${Math.round(r*.34)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['➤', '◎', '⬡', '✚'][j%4], Math.cos(a)*r*.68, Math.sin(a)*r*.68); } c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -r*.88); c.lineTo(-r*.12, -r*1.12); c.lineTo(r*.12, -r*1.12); c.fill(); }
   c.restore(); if (s.age < .6) return;
   const f = facing(b, foe); if (s.kind === 'rush') { const a = Math.atan2(f.z, f.x); for (let j = 0; j < 3; j++) { const d = 1.1+j*.5; fx.path([[b.x+Math.cos(a+.5)*d, b.z+Math.sin(a+.5)*d, .2], [b.x+Math.cos(a)*(d+.55), b.z+Math.sin(a)*(d+.55), .2], [b.x+Math.cos(a-.5)*d, b.z+Math.sin(a-.5)*d, .2]], j%2 ? '#ff4fc6' : '#48e8ff', 5, fade); } }
   else if (s.kind === 'wave') for (let j = 0; j < 4; j++) spike(fx, foe.x+Math.cos(j*TAU/4)*1.2, foe.z+Math.sin(j*TAU/4)*1.2, j*TAU/4+Math.PI, 1.3, .2, .6, '#5a1f8e', fade);
   else for (let j = 0; j < 5; j++) { const a = j*TAU/5+s.age*.5; spike(fx, b.x+Math.cos(a)*1.35, b.z+Math.sin(a)*1.35, a+(s.kind === 'guard' ? Math.PI : 0), 1.7, .22, .45, s.kind === 'guard' ? '#5a1f8e' : '#1a7f92', .9*fade, '#ffb3ec'); }
  },
  hit(fx, h, t) { for (let j = 0; j < 12; j++) { const a = j*TAU/12, r = .4+t*2.4, z = .22*(1-t); fx.path([[h.x+Math.cos(a)*r-z, h.z+Math.sin(a)*r-z, .4], [h.x+Math.cos(a)*r+z, h.z+Math.sin(a)*r-z, .4], [h.x+Math.cos(a)*r+z, h.z+Math.sin(a)*r+z, .4], [h.x+Math.cos(a)*r-z, h.z+Math.sin(a)*r+z, .4]], j%2 ? '#ff4fc6' : '#48e8ff', 2, 1-t, true); } },
  still(fx, s, b) { fx.path(poly(b.x, b.z, 1.6, 8, TAU/16, .12), '#ff4fc6', 4, .95, true); fx.path(poly(b.x, b.z, 1.75, 8, TAU/16, .12), '#48e8ff', 2, .95, true); for (let j = 0; j < 8; j++) { const a = j*TAU/8+TAU/16; fx.path([[b.x+Math.cos(a)*1.05, b.z+Math.sin(a)*1.05, .12], [b.x+Math.cos(a)*1.6, b.z+Math.sin(a)*1.6, .12]], j%2 ? '#ff4fc6' : '#48e8ff', 3, .9); } },
 },
 orbit:{
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.9); for (let j = 0; j < 70; j++) { const x = hash(j)*11-5.5, z = hash(j+99)*11-5.5; if (inside(x, z)) fx.mote(x, z, .03, 1+hash(j+7)*1.6, '#dfeaff', fade*(.35+.5*Math.abs(Math.sin(s.age*3+j)))); }
   for (let arm = 0; arm < 2; arm++) { const pts = []; for (let j = 0; j < 26; j++) { const r = .7+j*.17, a = arm*Math.PI+Math.log(r+.2)*-2.4-s.age*1.2; pts.push([b.x+Math.cos(a)*r, b.z+Math.sin(a)*r, .04]); } fx.path(pts, '#6f9dff', 9, .22*fade); fx.path(pts, '#e6efff', 2, .5*fade); }
   const S = [[0, 3.1], [-.75, 2.6], [.7, 2.5], [-.28, 1.75], [0, 1.82], [.28, 1.9], [-.6, .7], [.72, .6], [-1.3, 3.1], [-1.65, 3.7], [1.45, 2.9], [1.75, 2.1]], L = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 5], [3, 5], [3, 6], [5, 7], [6, 7], [1, 8], [8, 9], [2, 10], [10, 11]], fall = clamp((s.age-.75)/.25), show = s.age*22;
   const at = j => { const a = s.age*3+j*2.4, r = 1.35+(j%3)*.35; return [b.x+S[j][0]*(1-fall)+Math.cos(a)*r*fall, b.z-.6*(1-fall)+Math.sin(a)*r*fall, .3+S[j][1]*(1-fall)+.4*fall]; };
   if (fall < 1) L.forEach(([p, q]) => { if (Math.max(p, q) < show) fx.path([at(p), at(q)], '#8fb8ff', 2, (1-fall)*fade); }); else for (let k = 0; k < 3; k++) fx.ring(b.x, b.z, 1.35+k*.35, k%2 ? '#8fb8ff' : '#f3f7ff', .8*fade, .5+.12*k);
   S.forEach((_, j) => { if (j > show) return; const p = fx.point(...at(j)), c = fx.ctx, r = j === 1 || j === 7 ? 9 : 6; c.globalAlpha = fade; c.fillStyle = j%4 === 1 ? '#ffd9a8' : '#fff'; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k*TAU/8, m = k%2 ? r*.28 : r; c.lineTo(p.x+Math.cos(a)*m, p.y+Math.sin(a)*m); } c.fill(); });
  },
  still(fx, s, b) { for (let k = 0; k < 3; k++) { fx.ring(b.x, b.z, 1.15+k*.4, k%2 ? '#8fb8ff' : '#f3f7ff', .95, .1, 0, TAU, 2); for (let j = 0; j < 3; j++) { const a = j*TAU/3+k; fx.mote(b.x+Math.cos(a)*(1.15+k*.4), b.z+Math.sin(a)*(1.15+k*.4), .1, 5, '#fff', 1); } } },
 },
 drive:{
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.6); const f = s.hit || facing(b, foe), a = Math.atan2(f.z, f.x), run = Math.hypot(b.vx, b.vz) > 3 ? Math.atan2(b.vz, b.vx) : a;
   for (let j = 0; j < 22; j++) { const w = (hash(j)-.5)*10, u = ((s.age*(1.4+hash(j+5))+hash(j+9))%1)*12-6, x = Math.cos(a)*u-Math.sin(a)*w, z = Math.sin(a)*u+Math.cos(a)*w; if (inside(x, z) && inside(x+Math.cos(a), z+Math.sin(a))) fx.path([[x, z, .04], [x+Math.cos(a), z+Math.sin(a), .04]], '#4a9dff', 3, .45*fade); }
   for (let j = 0; j < 4; j++) { const d = 1+j*.85, x = s.x+Math.cos(a)*d, z = s.z+Math.sin(a)*d, k = out(s.age*5-j*.4)*.75; if (k <= 0 || !inside(x, z)) continue; const pts = Array.from({length:10}, (_, i) => { const q = i*TAU/10+TAU/4, r = (i%2 ? .42 : 1)*k; return [x-Math.sin(a)*Math.cos(q)*r, z+Math.cos(a)*Math.cos(q)*r, .85+Math.sin(q)*r]; }); fx.path(pts, j%2 ? '#fff' : '#6fdcff', 3, .9*fade, true); }
   for (const side of [-1, 1]) for (let j = 0; j < 5; j++) { const q = run+Math.PI+side*(.35+j*.2), r = 2.1-j*.25; fx.path([[b.x+Math.cos(q)*.5, b.z+Math.sin(q)*.5, .4], [b.x+Math.cos(q)*r*.7-Math.cos(run)*.1, b.z+Math.sin(q)*r*.7, .75], [b.x+Math.cos(q)*r, b.z+Math.sin(q)*r, .45+j*.12]], j%2 ? '#6fdcff' : '#fff', 5-j*.6, .9*fade); }
   for (let j = 0; j < 3; j++) { const t = (s.age*3+j/3)%1; fx.path([-.9, -.45, 0, .45, .9].map(q => [b.x+Math.cos(run+q)*(1.35-t*.9), b.z+Math.sin(run+q)*(1.35-t*.9), .5]), '#c9f4ff', 3, (1-t)*fade); }
  },
  hit(fx, h, t) { const k = h.blocked ? .5 : 1; fx.path(star(h.x, h.z, (.5+t*3)*k, .3, .15), '#fff', 5*(1-t)+1, 1-t, true); fx.path(star(h.x, h.z, (.3+t*2.1)*k, .9, .4), '#6fdcff', 4*(1-t)+1, 1-t, true); },
  still(fx, s, b) { fx.path(star(b.x, b.z, 1.9, -TAU/4, .12), '#fff', 4, .95, true); fx.path(star(b.x, b.z, 2.2, -TAU/4, .12), '#6fdcff', 2, .95, true); },
 },
 dragon:{
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.6); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const x = (i+(j&1)*.5)*.95, z = j*.8; if (!inside(x, z) || Math.hypot(x-s.x, z-s.z) > s.age*18) continue; const hot = Math.exp(-Math.abs(Math.hypot(x-foe.x, z-foe.z)-1.3)*1.2); fx.path([0, 1, 2, 3, 4].map(k => [x+Math.cos(k/4*Math.PI)*.47, z+Math.sin(k/4*Math.PI)*.55, .04]), hot > .5 ? '#ffb04a' : '#d02a22', 2, (.35+.55*hot)*fade); }
   const grow = out(s.age/.45), f = facing(b, foe);
   for (let k = 0; k < 3; k++) {
    const a0 = Math.atan2(-f.z, -f.x)+k*TAU/3+s.age*1.4, pts = [], n = 40; for (let j = 0; j <= n*grow; j++) { const u = j/n, c = clamp((u-.4)/.6), g = clamp(u/.45), a = a0+c*6.6, r = 1.4-.2*c, ex = foe.x+Math.cos(a0)*1.4, ez = foe.z+Math.sin(a0)*1.4, bow = Math.sin(g*Math.PI)*(k-1)*.9, w = clamp(c*5); pts.push([(b.x+(ex-b.x)*g-f.z*bow)*(1-w)+(foe.x+Math.cos(a)*r)*w, (b.z+(ez-b.z)*g+f.x*bow)*(1-w)+(foe.z+Math.sin(a)*r)*w, .25+Math.sin(g*Math.PI)*.8*(1-w)+c*1.3]); }
    fx.path(pts, '#4d0610', 13, .95*fade); fx.path(pts, '#e0262c', 8, fade); const c = fx.ctx; c.save(); c.setLineDash([4, 9]); c.lineDashOffset = s.age*90; fx.path(pts, '#ffcf66', 4, fade); c.restore();
    const e = pts[pts.length-1], d = pts[Math.max(0, pts.length-4)], p = fx.point(...e), q = fx.point(...d), g = Math.atan2(p.y-q.y, p.x-q.x); c.save(); c.globalAlpha = fade; c.translate(p.x, p.y); c.rotate(g); c.fillStyle = '#ff4a2e'; c.beginPath(); c.moveTo(17, 0); c.lineTo(0, -9); c.lineTo(-13, -13); c.lineTo(-5, 0); c.lineTo(-13, 13); c.lineTo(0, 9); c.fill(); c.fillStyle = '#ffe9a0'; c.fillRect(1, -6, 4, 3); c.fillRect(1, 3, 4, 3); c.restore();
   }
  },
  hit(fx, h, t) { for (let j = 0; j < 12; j++) { const a = j*TAU/12+t, r = .8+t*1.8; fx.path([[h.x+Math.cos(a)*r, h.z+Math.sin(a)*r, .1], [h.x+Math.cos(a+.2)*(r+.2), h.z+Math.sin(a+.2)*(r+.2), .9*(1-t)+.2], [h.x+Math.cos(a+.35)*r, h.z+Math.sin(a+.35)*r, .1]], j%2 ? '#ffcf66' : '#ff4a2e', 3, 1-t); } },
  still(fx, s, b, foe) { for (let k = 0; k < 3; k++) { const pts = []; for (let j = 0; j <= 20; j++) { const a = k*TAU/3+j/20*2.6, r = 1.75-j/20*.6; pts.push([foe.x+Math.cos(a)*r, foe.z+Math.sin(a)*r, .12]); } fx.path(pts, '#e0262c', 9, 1); fx.path(pts, '#ffcf66', 3, 1); } fx.ring(b.x, b.z, 1.15, '#ff4a2e', .9, .12, 0, TAU, 3); },
 },
 jaws:{
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.6); const shut = clamp((s.age-.22)/.14), x = s.age < .4 ? foe.x : s.px, z = s.age < .4 ? foe.z : s.pz; s.px = x; s.pz = z;
   for (let r = 0; r < 4; r++) { const q = 1.5+((r-s.age*1.6)%4+4)%4*.95, pts = []; for (let j = 0; j < 36; j++) { const a = j*TAU/36+r*.09, m = j%2 ? q : q+.42; pts.push([x+Math.cos(a)*m, z+Math.sin(a)*m, .04]); } if (inside(x+q*.4, z)) fx.path(pts.filter(p => inside(p[0], p[1])), r%2 ? '#8f4be0' : '#d99a3a', 2, .6*fade); }
   const base = Math.atan2(b.z-z, b.x-x);
   for (let k = 0; k < 3; k++) { const a = base+k*TAU/3+TAU/6; for (let j = -3; j <= 3; j++) { const q = a+j*.24; spike(fx, x+Math.cos(q)*1.65, z+Math.sin(q)*1.65, q+(shut > .5 ? Math.PI : 0), 1.25-.12*Math.abs(j), .15, shut > .5 ? .85*shut : .7*(1-shut), '#e8c98c', fade, '#7a4a12'); } const p = [], m = 14; for (let j = 0; j <= m; j++) { const u = j/m; p.push([b.x+(x+Math.cos(a)*1.65-b.x)*u, b.z+(z+Math.sin(a)*1.65-b.z)*u, .4+Math.sin(u*Math.PI)*.8*(1-shut)]); } const c = fx.ctx; c.save(); c.setLineDash([9, 5]); fx.path(p, '#d99a3a', 5, fade); c.restore(); }
  },
  hit(fx, h, t) { for (let j = 0; j < 3; j++) { const a = j*TAU/3+.4; fx.path([[h.x+Math.cos(a)*(.3+t*2), h.z+Math.sin(a)*(.3+t*2), .2], [h.x+Math.cos(a+.5)*(1+t*2), h.z+Math.sin(a+.5)*(1+t*2), .8]], '#ffd27a', 6*(1-t)+1, 1-t); } fx.ring(h.x, h.z, .5+t*3, '#8f4be0', 1-t, .1, 0, TAU, 4*(1-t)+1); },
  still(fx, s, b, foe) { for (let j = 0; j < 9; j++) { const a = j*TAU/9; spike(fx, foe.x+Math.cos(a)*1.6, foe.z+Math.sin(a)*1.6, a+Math.PI, .8, .18, .8, '#e8c98c', .95, '#7a4a12'); } fx.path([[b.x, b.z, .4], [foe.x, foe.z, .4]], '#d99a3a', 4, .7); },
 },
 void:{
  draw(fx, s, b, foe, fade) {
   dim(fx, fade); const x = s.age < .4 ? foe.x : s.px, z = s.age < .4 ? foe.z : s.pz, open = out(s.age/.3)*(1-clamp((s.age-.42)/.08)); s.px = x; s.pz = z;
   for (let i = -5; i <= 5; i++) for (const flip of [0, 1]) { const pts = []; for (let j = 0; j <= 24; j++) { let px = flip ? i*1.1 : -5.6+j*.467, pz = flip ? -5.6+j*.467 : i*1.1; if (px*px+pz*pz > 33) continue; const dx = px-x, dz = pz-z, k = open*1.3/(dx*dx+dz*dz+1); pts.push([px-dx*k, pz-dz*k, .04]); } if (pts.length > 1) fx.path(pts, '#a07aff', 1.3, .55*fade); }
   const p = fx.point(x, z, 1.9), q = fx.point(x+.8, z, 1.9), r = Math.max(14, Math.abs(q.x-p.x))*open, c = fx.ctx; c.save(); c.globalAlpha = fade; c.translate(p.x, p.y); c.rotate(-.3); if (r > 1) { c.lineWidth = r*.22; c.strokeStyle = '#b48cff'; c.beginPath(); c.arc(0, 0, r*1.05, Math.PI, TAU); c.stroke(); c.fillStyle = '#000'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = r*.2; c.strokeStyle = '#eadcff'; c.beginPath(); c.ellipse(0, 0, r*2.3, r*.42, 0, .05, Math.PI-.05); c.stroke(); } c.restore();
   for (let j = 0; j < 16; j++) { const a = hash(j)*TAU+s.age*(2+hash(j)), d = (1+hash(j+4)*2.4)*(open > .05 ? 1 : 1+s.age), h = .3+hash(j+8)*2.4*Math.min(1, s.age*3); fx.path(poly(x+Math.cos(a)*d, z+Math.sin(a)*d, .09+.12*hash(j+2), 5, a, h), '#8a86a8', 1, fade, true, true); }
  },
  hit(fx, h, t) { fx.ring(h.x, h.z, .2+t*5, '#fff', 1-t, .1, 0, TAU, 6*(1-t)+1); fx.ring(h.x, h.z, .1+t*3.4, '#a07aff', 1-t, .1, 0, TAU, 5*(1-t)+1); },
  still(fx, s, b, foe) { const p = fx.point(foe.x, foe.z, 1.7), q = fx.point(foe.x+.6, foe.z, 1.7), r = Math.max(12, Math.abs(q.x-p.x)), c = fx.ctx; c.save(); c.globalAlpha = 1; c.fillStyle = '#000'; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#d9c2ff'; c.stroke(); c.beginPath(); c.ellipse(p.x, p.y, r*2.1, r*.4, -.3, 0, TAU); c.stroke(); c.restore(); fx.ring(b.x, b.z, 1.15, '#a07aff', .9, .12, 0, TAU, 3); },
 },
 thorns:{
  draw(fx, s, b, foe, fade) {
   dim(fx, fade*.7); for (let j = 0; j < 15; j++) { let a = j*TAU/15+.2*hash(j), x = b.x, z = b.z; const pts = [[x, z, .04]]; for (let k = 0; k < 6; k++) { a += (hash(j*7+k)-.5)*1.1; x += Math.cos(a)*.62; z += Math.sin(a)*.62; if (!inside(x, z) || k*.62 > s.age*14) break; pts.push([x, z, .04]); } if (pts.length > 1) fx.path(pts, '#a45cff', 2.5, .65*fade); }
   const up = out(s.age*4), hit = s.stab > 0 ? s.stab : 0; s.stab = Math.max(0, hit-.05);
   for (let ring = 1; ring >= 0; ring--) { const n = ring ? 13 : 9; for (let j = 0; j < n; j++) { const a = j*TAU/n+s.age*(ring ? -.3 : .3), near = Math.max(0, 1-Math.abs(Math.atan2(Math.sin(a-s.face), Math.cos(a-s.face)))) *hit, r = ring ? 1.65 : 1.2; spike(fx, b.x+Math.cos(a)*r, b.z+Math.sin(a)*r, a, (.75+.35*hash(j+ring*9))*up*(1+near), .15, .9, ring ? '#1a1030' : '#2c1a4d', fade, near > .2 ? '#fff' : '#b983ff'); } }
  },
  hit(fx, h, t, s) { if (s) { s.face = h.angle; if (t < .1) s.stab = 1; } for (let j = 0; j < 7; j++) { const a = h.angle+(j-3)*.16; spike(fx, h.from.x+Math.cos(a)*1.2, h.from.z+Math.sin(a)*1.2, a, 1.6*Math.sin(Math.min(1, t*1.6)*Math.PI), .14, 1, '#6a2fc0', 1-t); } },
  still(fx, s, b) { for (let j = 0; j < 11; j++) { const a = j*TAU/11; spike(fx, b.x+Math.cos(a)*1.3, b.z+Math.sin(a)*1.3, a, .8, .17, .95, '#2c1a4d', 1, '#b983ff'); } },
 },
};
