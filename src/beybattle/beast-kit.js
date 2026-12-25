// Sculpting kit for the spirit beasts. Everything a creature needs ends up in
// ONE BufferGeometry: smooth "clay" blended from distance fields, swept shapes
// (horns, feathers, blades, tails), curved sheets (wings, cloaks) and slabs.
import * as T from 'three';

export const TAU = Math.PI*2;
export const clamp = (x, a=0, b=1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a+(b-a)*t;
export const mix3 = (a, b, t) => [lerp(a[0],b[0],t), lerp(a[1],b[1],t), lerp(a[2],b[2],t)];
export const smooth = (a, b, x) => { const t = clamp((x-a)/(b-a)); return t*t*(3-2*t); };
const add = (a, b, k=1) => [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm = a => { const l = Math.hypot(a[0],a[1],a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
export const v3 = {add, cross, dot, norm};
// Repeatable pseudo-random number for organic variation (never per frame).
export const rnd = i => { const x = Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); };

// Catmull-Rom through a list of numbers or vectors, t in 0..1.
export function curve(list, t) {
 if (typeof list === 'number') return list;
 if (typeof list === 'function') return list(t);
 const n = list.length-1, x = clamp(t)*n, i = Math.min(n-1, Math.floor(x)), f = x-i;
 const a = list[Math.max(0, i-1)], b = list[i], c = list[i+1], d = list[Math.min(n, i+2)];
 const at = (a, b, c, d) => .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f);
 return typeof b === 'number' ? at(a, b, c, d) : [at(a[0],b[0],c[0],d[0]), at(a[1],b[1],c[1],d[1]), at(a[2],b[2],c[2],d[2])];
}

// Surface looks understood by the spirit shader.
export const MAT = {smooth:0, scale:1, fur:2, rock:3, metal:4, crystal:5};

export class Kit {
 constructor(pal, quality=1) {
  this.pal = pal; this.q = quality;
  this.pos = []; this.nor = []; this.col = []; this.rig = []; this.surf = []; this.idx = [];
  this.bones = [{name:'root', parent:-1, p:new T.Vector3()}];
  this.m = new T.Matrix4(); this.nm = new T.Matrix3(); this.stack = [];
  this.v = new T.Vector3();
 }
 // Run `fn` in a local frame: position, euler rotation, scale (number or vector).
 at(p, r, s, fn) {
  this.stack.push(this.m.clone());
  const k = typeof s === 'number' ? [s,s,s] : s;
  this.m.multiply(new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...k)));
  this.nm.getNormalMatrix(this.m);
  fn();
  this.m = this.stack.pop(); this.nm.getNormalMatrix(this.m);
 }
 // Left and right copies; the callback mirrors x with s and names bones with n.
 pair(fn) { fn(1, 'L'); fn(-1, 'R'); }
 bone(name, parent, pivot) {
  this.bones.push({name, parent:this.find(parent), p:new T.Vector3(...pivot).applyMatrix4(this.m)});
  return this.bones.length-1;
 }
 find(b) { return typeof b === 'number' ? b : Math.max(0, this.bones.findIndex(x => x.name === b)); }
 vert(p, n, c, glow, a, b, w, flex, u, v, edge, mat) {
  const q = this.v;
  q.set(p[0],p[1],p[2]).applyMatrix4(this.m); this.pos.push(q.x, q.y, q.z);
  q.set(n[0],n[1],n[2]).applyMatrix3(this.nm).normalize(); this.nor.push(q.x, q.y, q.z);
  this.col.push(c[0], c[1], c[2], glow);
  this.rig.push(a, b, w, flex); this.surf.push(u, v, edge, mat);
 }
 get count() { return this.pos.length/3; }
 grid(base, rows, cols) {
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
   const a = base+i*(cols+1)+j, b = a+cols+1;
   this.idx.push(a, b, a+1, b, b+1, a+1);
  }
 }
 detail(n, low=2) { return Math.max(low, Math.round(n*this.q)); }

 // Sweep an elliptical section along a curve. n=4 gives a crisp lens section
 // (feathers, blades, tufts), larger n gives round limbs, horns and tails.
 sweep(pts, {w=.1, h=w, n=6, seg=8, up=[0,1,0], color=this.pal.body, tip=color, glow=0, tipGlow=glow, bone=0, bones=null, flex=0, mat=0, belly=null, spiral=0, from=0}={}) {
  const S = this.detail(seg, Math.min(seg, 3)), N = n > 5 ? this.detail(n, 5) : n, base = this.count;
  const chain = bones ? bones.map(b => this.find(b)) : null, one = this.find(bone), fixed = typeof up[0] === 'number';
  // A constant thickness still has to close where the width runs out.
  const flat = typeof w === 'number', thin = !flat && typeof h === 'number' ? Math.max(...w)*.4 : 0;
  let side = null, len = 0, last = null;
  for (let i = 0; i <= S; i++) {
   const t = i/S, p = curve(pts, t), step = add(curve(pts, Math.min(1, t+.02)), curve(pts, Math.max(0, t-.02)), -1), span = Math.hypot(...step) || 1, tan = norm(step);
   if (last) len += Math.hypot(p[0]-last[0], p[1]-last[1], p[2]-last[2]);
   last = p;
   let u = fixed ? up : curve(up, t), sd = cross(u, tan);
   if (Math.hypot(...sd) < .12 && side) sd = side; // curve runs along the hint: keep the previous frame
   sd = norm(add(sd, tan, -dot(sd, tan))); side = sd; u = cross(tan, sd);
   const rw = Math.max(0, curve(w, t)), rh = Math.max(0, h === w ? rw : thin ? h*Math.min(1, rw/thin) : curve(h, t));
   const lean = flat ? 0 : (curve(w, Math.min(1, t+.02))-curve(w, Math.max(0, t-.02)))/span; // cones and brims tilt their normals
   const k = t*t*flex, c = mix3(color, tip, t), g = lerp(glow, tipGlow, t);
   let a = one, b = one, bw = 0;
   if (chain) { const x = lerp(from, 1, t)*(chain.length-1), j = Math.min(chain.length-1, Math.floor(x)); a = chain[j]; b = chain[Math.min(chain.length-1, j+1)]; bw = smooth(0, 1, x-j); }
   for (let j = 0; j <= N; j++) {
    const th = j/N*TAU+spiral*t, cs = Math.cos(th), sn = Math.sin(th);
    const ridge = spiral ? 1+.16*Math.cos(th*3-spiral*t*4) : 1;
    const q = add(add(p, sd, cs*rw*ridge), u, sn*rh*ridge);
    const nn = norm(add(norm(add(add([0,0,0], sd, cs/(rw+.004)), u, sn/(rh+.004))), tan, -lean));
    const under = belly && sn < -.3;
    this.vert(q, nn, under ? belly : c, g, a, b, bw, k, j/N*TAU*Math.max(.12, (rw+rh)/2), len, n < 6 ? Math.abs(cs)**3 : 0, under && mat === 1 ? 0 : mat);
   }
  }
  this.grid(base, S, N);
 }
 // A closed hoop: halo, collar, chain link, gear ring.
 hoop(c, R, axis, {ry=R, ...o}={}) {
  const x = norm(cross(Math.abs(axis[1]) > .9 ? [1,0,0] : [0,1,0], axis)), y = norm(cross(axis, x)), K = o.seg || 24;
  this.sweep(t => add(add(c, x, Math.cos(t*TAU)*R), y, Math.sin(t*TAU)*ry), {...o, seg:K, up:t => add(add([0,0,0], x, Math.cos(t*TAU)), y, Math.sin(t*TAU))});
 }
 // Smooth ellipsoid for eyes, gems, suckers.
 orb(c, r, {rot=[0,0,0], n=10, color=this.pal.eye, glow=0, bone=0, mat=0, flex=0}={}) {
  const N = this.detail(n, 6), M = Math.max(4, Math.round(N*.6)), b = this.find(bone), rad = typeof r === 'number' ? [r,r,r] : r;
  this.at(c, rot, 1, () => {
   const base = this.count;
   for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) {
    const f = i/M*Math.PI, t = j/N*TAU, d = [Math.sin(f)*Math.cos(t), Math.cos(f), Math.sin(f)*Math.sin(t)];
    this.vert([d[0]*rad[0], d[1]*rad[1], d[2]*rad[2]], [d[0]/rad[0], d[1]/rad[1], d[2]/rad[2]], color, glow, b, b, 0, flex, j/N, i/M, 0, mat);
   }
   this.grid(base, M, N);
  });
 }
 // Curved sheet from fn(u,v) -> point. `edge(u,v)` marks glowing borders.
 sheet(fn, nu, nv, {color=this.pal.body, tip=color, glow=0, tipGlow=glow, bone=0, bone2=bone, blend=null, flex=0, mat=0, edge=null}={}) {
  const U = this.detail(nu, 3), V = this.detail(nv, 3), base = this.count, a = this.find(bone), b = this.find(bone2), e = .004;
  for (let i = 0; i <= V; i++) for (let j = 0; j <= U; j++) {
   const u = j/U, v = i/V, p = fn(u, v), s = u > .5 ? -e : e, r = v > .5 ? -e : e;
   const n = norm(cross(add(fn(u+s, v), p, -1).map(x => x/s), add(fn(u, v+r), p, -1).map(x => x/r)));
   this.vert(p, n, mix3(color, tip, v), lerp(glow, tipGlow, v), a, b, blend ? blend(u, v) : 0, flex*v*v, u*2, v*2, edge ? edge(u, v) : 0, mat);
  }
  this.grid(base, V, U);
 }
 // Bevelled plate from a star-shaped outline in the local x/y plane, facing +z.
 slab(outline, {depth=.12, bevel=.82, dome=0, color=this.pal.body, rim=color, glow=0, rimGlow=0, bone=0, mat=4}={}) {
  const b = this.find(bone), n = outline.length;
  const put = (x, y, z, nn, c, g, e) => { this.vert([x, y, z], nn, c, g, b, b, 0, 0, x*1.5, y*1.5, e, mat); return this.count-1; };
  for (const f of [1, -1]) {
   const mid = put(0, 0, f*(depth+dome), [0,0,f], color, glow, 0);
   const flat = [], bev = [], out = [];
   for (let i = 0; i <= n; i++) {
    const [x, y] = outline[i%n], l = Math.hypot(x, y) || 1;
    flat.push(put(x*bevel, y*bevel, f*depth, norm([x/l*dome*1.5, y/l*dome*1.5, f]), color, glow, 0));
    bev.push(put(x*bevel, y*bevel, f*depth, norm([x/l, y/l, f*.8]), rim, rimGlow, .4));
    out.push(put(x, y, 0, norm([x/l, y/l, f*.4]), rim, rimGlow, 1));
   }
   for (let i = 0; i < n; i++) { this.idx.push(mid, flat[i], flat[i+1], bev[i], out[i], bev[i+1], out[i], out[i+1], bev[i+1]); }
  }
 }
 // Blend a list of soft primitives into one organic skin (see Clay).
 clay(cell, fn, o={}) { const c = new Clay(this.pal, o); fn(c); c.mesh(this, cell/Math.sqrt(this.q)); }

 geometry() {
  const g = new T.BufferGeometry(), f = (a, n) => new T.BufferAttribute(new Float32Array(a), n);
  g.setAttribute('position', f(this.pos, 3)); g.setAttribute('normal', f(this.nor, 3));
  g.setAttribute('aCol', f(this.col, 4)); g.setAttribute('aRig', f(this.rig, 4)); g.setAttribute('aSurf', f(this.surf, 4));
  g.setIndex(this.count > 65535 ? new T.BufferAttribute(new Uint32Array(this.idx), 1) : new T.BufferAttribute(new Uint16Array(this.idx), 1));
  return g;
 }
}

// Distance-field modelling: ellipsoids and tapered limbs melt together with a
// smooth minimum, `cut` carves sockets and mouths, `paint` only recolours. The
// skin is extracted with surface nets, so muscles and brows flow like clay.
class Clay {
 constructor(pal, {sym=true, mat=0, bump=null}={}) { this.pal = pal; this.sym = sym; this.mat = mat; this.bump = bump; this.prims = []; }
 push(type, c, r, {rot=null, k=.18, color=this.pal.body, bone=0, op=0, pair=false, soft=.12, b=null, rb=0}={}) {
  const inv = rot ? new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)).transpose().elements : null;
  this.prims.push({type, c, r, inv, k, color, bone, op, pair, soft, b, rb, reach:type ? Math.max(r[0], rb) : Math.max(...r)});
 }
 ball(c, r, o) { this.push(0, c, typeof r === 'number' ? [r,r,r] : r, o); }
 limb(a, b, ra, rb, o={}) { this.push(1, a, [ra,ra,ra], {...o, b, rb}); }
 cut(c, r, o={}) { this.ball(c, r, {k:.08, ...o, op:1}); }
 paint(c, r, o={}) { this.ball(c, r, {...o, op:2}); }
 dist(p, x, y, z) {
  if (p.pair && x < 0) x = -x;
  x -= p.c[0]; y -= p.c[1]; z -= p.c[2];
  if (p.type) { // tapered capsule
   const bx = p.b[0]-p.c[0], by = p.b[1]-p.c[1], bz = p.b[2]-p.c[2], t = clamp((x*bx+y*by+z*bz)/(bx*bx+by*by+bz*bz));
   return Math.hypot(x-bx*t, y-by*t, z-bz*t)-p.r[0]-(p.rb-p.r[0])*t;
  }
  if (p.inv) { const m = p.inv, a = m[0]*x+m[4]*y+m[8]*z, b = m[1]*x+m[5]*y+m[9]*z; z = m[2]*x+m[6]*y+m[10]*z; x = a; y = b; }
  const r = p.r, ax = x/r[0], ay = y/r[1], az = z/r[2], k0 = Math.sqrt(ax*ax+ay*ay+az*az), bx = ax/r[0], by = ay/r[1], bz = az/r[2], k1 = Math.sqrt(bx*bx+by*by+bz*bz);
  return k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : k0*(k0-1)/k1;
 }
 field(x, y, z) {
  let d = 9;
  for (const p of this.prims) {
   if (p.op === 2) continue;
   const e = this.dist(p, x, y, z), k = p.k;
   if (p.op) { const h = Math.max(k-Math.abs(-e-d), 0)/k; d = Math.max(d, -e)+h*h*k*.25; }
   else { const h = Math.max(k-Math.abs(e-d), 0)/k; d = Math.min(d, e)-h*h*k*.25; }
  }
  return this.bump ? d+this.bump(x, y, z) : d;
 }
 mesh(kit, cell) {
  const lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9];
  for (const p of this.prims) if (!p.op) for (const c of p.b ? [p.c, p.b] : [p.c]) for (let i = 0; i < 3; i++) {
   lo[i] = Math.min(lo[i], c[i]-p.reach); hi[i] = Math.max(hi[i], c[i]+p.reach);
   if (i === 0 && (p.pair || this.sym)) { lo[0] = Math.min(lo[0], -c[0]-p.reach); hi[0] = Math.max(hi[0], -c[0]+p.reach); }
  }
  // Wrap surface patterns around the longest direction of the lump.
  const size = [0,1,2].map(i => hi[i]-lo[i]), ax = size.indexOf(Math.max(...size)), p1 = (ax+1)%3, p2 = (ax+2)%3;
  this.wrap = {ax, p1, p2, c1:(lo[p1]+hi[p1])/2, c2:(lo[p2]+hi[p2])/2, r:(size[p1]+size[p2])*.19};
  const n = [0,1,2].map(i => Math.ceil((hi[i]-lo[i])/cell)+4), o = [0,1,2].map(i => (lo[i]+hi[i])/2-(n[i]-1)*cell/2);
  const [nx, ny, nz] = n, F = new Float32Array(nx*ny*nz), half = this.sym ? Math.ceil(nx/2) : nx, at = (i, j, k) => i+nx*(j+ny*k);
  // Skip ahead through empty space: the field is close to a true distance.
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < half;) {
   const d = this.field(o[0]+i*cell, o[1]+j*cell, o[2]+k*cell), run = Math.max(1, Math.min(half-i, Math.floor(Math.abs(d)/cell*.6)));
   for (let q = 0; q < run; q++) { F[at(i+q, j, k)] = d; if (this.sym) F[at(nx-1-i-q, j, k)] = d; }
   i += run;
  }
  const id = new Int32Array(nx*ny*nz).fill(-1), step = [1, nx, nx*ny], bones = this.prims.map(p => kit.find(p.bone)), nearest = new Float32Array(kit.bones.length);
  for (let k = 0; k < nz-1; k++) for (let j = 0; j < ny-1; j++) for (let i = 0; i < nx-1; i++) {
   const c = at(i, j, k);
   let mask = 0;
   for (let q = 0; q < 8; q++) if (F[c+(q&1)+(q>>1&1)*nx+(q>>2)*nx*ny] < 0) mask |= 1<<q;
   if (!mask || mask === 255) continue;
   let x = 0, y = 0, z = 0, m = 0;
   for (let q = 0; q < 8; q++) for (let ax = 0; ax < 3; ax++) {
    if (q>>ax&1) continue;
    const r = q|1<<ax; if ((mask>>q&1) === (mask>>r&1)) continue;
    const a = F[c+(q&1)+(q>>1&1)*nx+(q>>2)*nx*ny], b = F[c+(r&1)+(r>>1&1)*nx+(r>>2)*nx*ny], t = a/(a-b);
    x += (q&1)+(ax === 0 ? t : 0); y += (q>>1&1)+(ax === 1 ? t : 0); z += (q>>2)+(ax === 2 ? t : 0); m++;
   }
   id[c] = kit.count;
   this.skin(kit, o[0]+(i+x/m)*cell, o[1]+(j+y/m)*cell, o[2]+(k+z/m)*cell, bones, nearest);
  }
  for (let k = 1; k < nz-1; k++) for (let j = 1; j < ny-1; j++) for (let i = 1; i < nx-1; i++) for (let ax = 0; ax < 3; ax++) {
   const c = at(i, j, k); if ((F[c] < 0) === (F[c+step[ax]] < 0)) continue;
   const u = step[(ax+1)%3], v = step[(ax+2)%3], a = id[c-u-v], b = id[c-v], d = id[c], e = id[c-u];
   if (a >= 0 && b >= 0 && d >= 0 && e >= 0) kit.idx.push(a, b, d, a, d, e);
  }
 }
 // One skin vertex: settle on the surface, take its normal, blend colour and bones.
 skin(kit, x, y, z, bones, nearest) {
  const e = .012, a = this.field(x+e,y-e,z-e), b = this.field(x-e,y-e,z+e), c = this.field(x-e,y+e,z-e), d = this.field(x+e,y+e,z+e);
  const n = norm([a-b-c+d, -a-b+c+d, -a+b-c+d]), off = (a+b+c+d)/4;
  x -= n[0]*off; y -= n[1]*off; z -= n[2]*off;
  let r = 0, g = 0, l = 0, sum = 1e-6; nearest.fill(9);
  this.prims.forEach((p, i) => {
   if (p.op) return;
   const q = this.dist(p, x, y, z), w = Math.exp(-Math.max(0, q)*14/(p.k*4+.3))+1e-5;
   r += p.color[0]*w; g += p.color[1]*w; l += p.color[2]*w; sum += w;
   if (q < nearest[bones[i]]) nearest[bones[i]] = q;
  });
  let col = [r/sum, g/sum, l/sum];
  for (const p of this.prims) if (p.op === 2) col = mix3(col, p.color, 1-smooth(-p.soft, p.soft, this.dist(p, x, y, z)));
  let A = 0, B = 0;
  nearest.forEach((q, i) => { if (q < nearest[A]) A = i; });
  B = A ? 0 : nearest.length > 1 ? 1 : 0;
  nearest.forEach((q, i) => { if (i !== A && q < nearest[B]) B = i; });
  const p = [x, y, z], {ax, p1, p2, c1, c2, r:girth} = this.wrap, u = p[p1]-c1, v = p[p2]-c2;
  kit.vert(p, n, col, 0, A, B, B === A ? 0 : .5*(1-smooth(0, .45, nearest[B]-nearest[A])), 0, Math.atan2(v, u)*girth, p[ax], smooth(girth*.35, girth*.95, Math.hypot(u, v))-1, this.mat);
 }
}
