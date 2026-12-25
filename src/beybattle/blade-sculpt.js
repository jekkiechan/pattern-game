// Procedural sculpting kit for the battle tops and launcher. Everything is built from two primitives:
//   loft  - an outline pushed up through a list of bands (wall, chamfer, lip, groove, panel ...)
//   sweep - a cross-section dragged along a curve (claws, feathers, swords, horns, tentacles)
// Colour, metalness, roughness and glow are vertex attributes, so a part needs only one clear-coat
// mesh ("shell") and one hardware mesh ("hard").
//
// Angles inside a part are measured in wing sectors: u=0 is the middle of a wing, u=-.5 its leading
// (attacking) side on a right-spin blade, u=+.5 its trailing side.
import * as T from 'three';

export const TAU = Math.PI*2;
export const lerp = (a, b, t) => a+(b-a)*t;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export function seeded(seed) { let n = seed*7919+17>>>0; return () => { n = Math.imul(n^n>>>15, 2246822519)+0x9E3779B9>>>0; return ((n^n>>>13)>>>0)/4294967296; }; }

// A style is a surface finish. `k` picks the mesh: shell (clear-coated plastic) or hard.
// `extra` is glow for hard parts and pearl shift for shells.
export const style = (k, color, metal, rough, extra=0) => ({k, c:new T.Color(color), m:metal, r:rough, e:extra});
export const tinted = (s, color, amount) => ({...s, c:s.c.clone().lerp(new T.Color(color), amount)});

class Mesher {
 p = []; n = []; c = []; f = []; i = [];
 get count() { return this.p.length/3; }
 vert(x, y, z, nx, ny, nz, s, fade, t) {
  this.p.push(x, y, z); this.n.push(nx, ny, nz); this.f.push(s.m, s.r, s.e);
  if (fade) this.c.push(lerp(s.c.r, fade.c.r, t), lerp(s.c.g, fade.c.g, t), lerp(s.c.b, fade.c.b, t)); else this.c.push(s.c.r, s.c.g, s.c.b);
  return this.p.length/3-1;
 }
 quad(a0, b0, a1, b1) { this.i.push(a0, a1, b0, b0, a1, b1); }
}

export class Part {
 constructor(name, detail, sectors) { this.name = name; this.q = detail; this.n = sectors; this.mesh = {}; }
 bucket(k) { return this.mesh[k] ??= new Mesher(); }
 at(r, u) { const a = u*TAU/this.n; return [r*Math.cos(a), r*Math.sin(a)]; }
 // Closed outline through [radius, u, corner] keys: smooth unless a key is marked as a corner.
 // With `sectors` the keys describe one of that many repeats of a full-circle outline.
 trace(keys, sectors=0) {
  const out = [], K = keys.length, wide = sectors || this.n;
  const key = i => { const k = keys[(i%K+K)%K]; return [k[0], k[1]+(sectors ? Math.floor(i/K) : 0), k[2]]; };
  for (let s = 0; s < (sectors || 1); s++) for (let i = 0; i < K; i++) {
   const p = key(i-1), a = key(i), b = key(i+1), d = key(i+2), steps = Math.max(1, Math.round(Math.hypot((b[1]-a[1])/wide*90, (b[0]-a[0])*14)*this.q));
   for (let j = 0; j < steps; j++) {
    const t = j/steps, t2 = t*t, t3 = t2*t, h = [0, 1].map(c => (2*t3-3*t2+1)*a[c]+(t3-2*t2+t)*(a[2] ? b[c]-a[c] : (b[c]-p[c])/2)+(3*t2-2*t3)*b[c]+(t3-t2)*(b[2] ? b[c]-a[c] : (d[c]-a[c])/2));
    const ang = (h[1]+s)*TAU/wide; out.push([h[0]*Math.cos(ang), h[0]*Math.sin(ang)]);
   }
  }
  return out;
 }
 // Runs `build` once, then stamps rotated copies all the way round.
 repeat(count, build, offset=0) {
  const start = Object.fromEntries(['shell', 'hard'].map(k => [k, this.mesh[k] ? [this.mesh[k].count, this.mesh[k].i.length] : [0, 0]]));
  build();
  for (const [k, g] of Object.entries(this.mesh)) {
   const [v0, i0] = start[k], v1 = g.count, i1 = g.i.length, size = v1-v0; if (!size) continue;
   for (let copy = 1; copy <= count; copy++) {
    // The last pass turns the original in place, so an offset needs no extra geometry.
    const last = copy === count, a = ((last ? 0 : copy)/count+offset/this.n)*TAU, c = Math.cos(a), s = Math.sin(a);
    if (last && !offset) break;
    for (let v = v0*3; v < v1*3; v += 3) for (const d of [g.p, g.n]) {
     const x = d[v], y = d[v+1], z = d[v+2];
     if (last) { d[v] = x*c-z*s; d[v+2] = x*s+z*c; } else d.push(x*c-z*s, y, x*s+z*c);
    }
    if (last) continue;
    for (let v = v0*3; v < v1*3; v++) { g.c.push(g.c[v]); g.f.push(g.f[v]); }
    for (let i = i0; i < i1; i++) g.i.push(g.i[i]+size*copy);
   }
  }
 }
 // Left-spin blades are true mirror images of the right-hand sculpt.
 mirror() {
  for (const g of Object.values(this.mesh)) {
   for (let v = 2; v < g.p.length; v += 3) { g.p[v] *= -1; g.n[v] *= -1; }
   for (let i = 0; i < g.i.length; i += 3) [g.i[i], g.i[i+1]] = [g.i[i+1], g.i[i]];
  }
 }
 // bands: [inset, y, style, {to, mix, smooth}]. Each band paints the strip up to it from the previous one.
 // `to`/`mix` pulls a ring towards a circle of radius `to`; `smooth` hides the edge before this band.
 loft(contours, bands, {cap, warp, floor=-1}={}) {
  const rings = contours.map((contour, c) => prepareContour(contour, c > 0));
  const last = [];
  for (const ring of rings) {
   const levels = bands.map(([inset, y, , o]) => ring.offset(inset).map(([x, z]) => {
    if (o?.to != null) { const r = Math.hypot(x, z) || 1e-6, k = lerp(r, o.to, o.mix ?? 1)/r; x *= k; z *= k; }
    return [x, y, z];
   }));
   last.push(levels.at(-1));
   const normal = (b, col) => { // across x along, for the strip between level b-1 and b
    const p = levels[b-1][col.i], q = levels[b][col.i], ax = q[0]-p[0], ay = q[1]-p[1], az = q[2]-p[2], tx = -col.z, tz = col.x;
    const nx = ay*tz, ny = az*tx-ax*tz, nz = -ay*tx, l = Math.hypot(nx, ny, nz);
    return l > 1e-7 ? [nx/l, ny/l, nz/l] : [0, 1, 0];
   };
   const strips = bands.map((_, b) => b ? ring.columns.map(col => normal(b, col)) : null);
   const joint = (b, other, c) => { const a = strips[b][c], o = strips[other][c], l = Math.hypot(a[0]+o[0], a[1]+o[1], a[2]+o[2]) || 1; return [(a[0]+o[0])/l, (a[1]+o[1])/l, (a[2]+o[2])/l]; };
   for (let b = 1; b < bands.length; b++) {
    const st = bands[b][2], g = this.bucket(st.k), base = g.count;
    ring.columns.forEach((col, c) => {
     const n0 = bands[b][3]?.smooth && b > 1 ? joint(b, b-1, c) : strips[b][c], n1 = bands[b+1]?.[3]?.smooth ? joint(b, b+1, c) : strips[b][c];
     this.warped(g, levels[b-1][col.i], n0, st, bands[b-1][1] > floor && warp); this.warped(g, levels[b][col.i], n1, st, bands[b][1] > floor && warp);
    });
    for (const [a, z] of ring.links) g.quad(base+a*2, base+z*2, base+a*2+1, base+z*2+1);
   }
  }
  if (cap) {
   const g = this.bucket(cap.k), base = g.count, flat = last.map(r => r.map(p => new T.Vector2(p[0], p[2]))), all = last.flat();
   all.forEach(p => this.warped(g, p, [0, 1, 0], cap, warp));
   for (const [a, b, c] of T.ShapeUtils.triangulateShape(flat[0], flat.slice(1))) {
    const A = all[a], B = all[b], C = all[c], up = (B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]) > 0;
    g.i.push(base+a, base+(up ? b : c), base+(up ? c : b));
   }
  }
 }
 // `warp(x,z)` lifts everything above `floor` (ramps, domes); normals follow its gradient.
 warped(g, [x, y, z], [nx, ny, nz], st, warp) {
  if (warp) {
   const e = .004, h = warp(x, z), gx = (warp(x+e, z)-h)/e, gz = (warp(x, z+e)-h)/e;
   y += h; nx -= gx*ny; nz -= gz*ny;
   const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  }
  return g.vert(x, y, z, nx, ny, nz, st);
 }
 // path: control points [radius, u, y, halfWidth, height]; section: [side -1..1, lift 0..1, style, smooth].
 // `fade` blends the colour towards the tip (or into `stripes`), `ring` adds bulges along the length.
 sweep(path, section, {steps=12, fade, late=2, stripes, ring, xz}={}) {
  const keys = path.map(([r, u, ...rest]) => [...(xz ? [r, u] : this.at(r, u)), ...rest]);
  const count = Math.max(Math.min(3, steps), Math.round(steps*this.q)), rows = [];
  for (let i = 0; i <= count; i++) {
   const t = i/count*(keys.length-1), k = Math.min(keys.length-2, Math.floor(t)), f = t-k;
   const a = keys[Math.max(0, k-1)], b = keys[k], c = keys[k+1], d = keys[Math.min(keys.length-1, k+2)];
   rows.push(b.map((_, j) => .5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f*f*f)));
  }
  const grid = rows.map(([x, z, y, w, h], i) => {
   const a = rows[Math.max(0, i-1)], b = rows[Math.min(count, i+1)], l = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, tx = (b[0]-a[0])/l, tz = (b[1]-a[1])/l;
   const k = ring ? 1+ring[1]*Math.sin(i/count*ring[0]*TAU) : 1;
   w = Math.max(.002, w)*k; h = Math.max(.003, h);
   return section.map(([u, v]) => [x-tz*u*w, y+v*h*(v > .5 ? k : 1), z+tx*u*w]);
  });
  const normal = (i, j) => {
   const p = grid[i][j], q = grid[i][j+1], a = grid[Math.max(0, i-1)], b = grid[Math.min(count, i+1)];
   const ax = q[0]-p[0], ay = q[1]-p[1], az = q[2]-p[2], tx = b[j][0]+b[j+1][0]-a[j][0]-a[j+1][0], ty = b[j][1]+b[j+1][1]-a[j][1]-a[j+1][1], tz = b[j][2]+b[j+1][2]-a[j][2]-a[j+1][2];
   const nx = ay*tz-az*ty, ny = az*tx-ax*tz, nz = ax*ty-ay*tx, l = Math.hypot(nx, ny, nz) || 1;
   return [nx/l, ny/l, nz/l];
  };
  const strips = section.slice(1).map((_, j) => grid.map((_, i) => normal(i, j)));
  const blend = (a, b) => { const x = a[0]+b[0], y = a[1]+b[1], z = a[2]+b[2], l = Math.hypot(x, y, z) || 1; return [x/l, y/l, z/l]; };
  for (let j = 0; j < section.length-1; j++) {
   const st = section[j+1][2], g = this.bucket(st.k), base = g.count;
   grid.forEach((row, i) => {
    const n = strips[j][i], n0 = section[j+1][3] && j ? blend(n, strips[j-1][i]) : n, n1 = section[j+2]?.[3] ? blend(n, strips[j+1][i]) : n, t = !fade ? 0 : stripes ? Math.max(0, Math.sin(i/count*stripes*TAU))**.6 : (i/count)**late;
    g.vert(...row[j], ...n0, st, fade, t); g.vert(...row[j+1], ...n1, st, fade, t);
   });
   for (let i = 0; i < count; i++) { const a = base+i*2; g.quad(a, a+2, a+1, a+3); }
  }
  for (const [row, dir] of [[0, -1], [count, 1]]) { // close blunt ends
   if (rows[row][3] < .012) continue;
   const st = section[Math.ceil(section.length/2)][2], g = this.bucket(st.k), base = g.count, o = grid[row ? count-1 : 1][0], e = grid[row][0], l = Math.hypot(e[0]-o[0], e[2]-o[2]) || 1;
   grid[row].forEach(p => g.vert(...p, (e[0]-o[0])/l, 0, (e[2]-o[2])/l, st));
   for (let j = 1; j < section.length-1; j++) dir > 0 ? g.i.push(base, base+j, base+j+1) : g.i.push(base, base+j+1, base+j);
  }
 }
}

// Precomputes edge normals, sharp corners and mitred insets for a closed outline.
function prepareContour(source, hole) {
 let points = source.filter((p, i) => { const q = source[(i+1)%source.length]; return Math.hypot(p[0]-q[0], p[1]-q[1]) > 1e-4; });
 const area = points.reduce((s, p, i) => { const q = points[(i+1)%points.length]; return s+p[0]*q[1]-q[0]*p[1]; }, 0);
 if (area > 0 === hole) points = points.reverse();
 // Half-crests meet on x=0; insets must not pull that seam apart.
 const N = points.length, seam = points.map(p => p[0] === 0), edge = points.map((p, i) => { const q = points[(i+1)%N], dx = q[0]-p[0], dz = q[1]-p[1], l = Math.hypot(dx, dz); return [dz/l, -dx/l]; });
 const columns = [], out = [], into = [];
 const mitre = points.map((_, i) => {
  const a = edge[(i+N-1)%N], b = edge[i], dot = a[0]*b[0]+a[1]*b[1], k = 1/Math.max(.3, 1+dot);
  const l = Math.hypot(a[0]+b[0], a[1]+b[1]) || 1, soft = dot > .82;
  out[i] = columns.push({i, x:soft ? (a[0]+b[0])/l : b[0], z:soft ? (a[1]+b[1])/l : b[1]})-1;
  into[i] = soft ? out[i] : columns.push({i, x:a[0], z:a[1]})-1;
  return [(a[0]+b[0])*k, (a[1]+b[1])*k];
 });
 return {columns, links:points.map((_, i) => [out[i], into[(i+1)%N]]), offset(d) {
  const ring = points.map((p, i) => [seam[i] ? 0 : p[0]-mitre[i][0]*d, p[1]-mitre[i][1]*d]);
  // Where an inset is deeper than a corner detail, collapse the folded edge instead of overlapping it.
  if (d) for (let pass = 0; pass < 4; pass++) for (let i = 0; i < N; i++) {
   const j = (i+1)%N, dx = ring[j][0]-ring[i][0], dz = ring[j][1]-ring[i][1];
   if (dx*-edge[i][1]+dz*edge[i][0] < -1e-6) ring[i] = ring[j] = [(ring[i][0]+ring[j][0])/2, (ring[i][1]+ring[j][1])/2];
  }
  return ring;
 }};
}

export const circle = (r, count, x=0, z=0) => Array.from({length:count}, (_, i) => [x+r*Math.cos(i*TAU/count), z+r*Math.sin(i*TAU/count)]);

// Cross-sections for sweeps.
export const ridge = (edge, face=edge, spine=edge) => [[-1, 0], [-1, .3, edge], [-.72, .52, edge], [-.12, .95, face], [.12, .95, spine], [.72, .5, face], [1, .28, edge], [1, 0, edge]];
export const blade = (edge, fill) => [[-1, 0], [-1, .16, edge], [-.5, .86, edge], [-.4, 1, edge], [-.3, .84, edge], [.3, .84, fill], [.4, 1, edge], [.5, .86, edge], [1, .16, edge], [1, 0, edge]];
export const round = (st, belly=st) => [[-1, 0], [-1, .35, belly], [-.72, .74, st, 1], [-.28, .97, st, 1], [.28, .97, st, 1], [.72, .74, st, 1], [1, .35, belly, 1], [1, 0, belly]];
export const feather = (st, quill) => [[-1, 0], [-1, .4, st], [-.2, .82, st], [-.12, 1, quill], [.12, 1, quill], [.2, .8, quill], [1, .3, st], [1, 0, st]];

// A rim-to-hub slab: chamfered contact wall outside, a bright lip, then a recessed deck running to the hub.
export function slab(part, outline, [y0, y1], wall, deck, {edge=wall, lip=.035, sink=.03, hub=.44}={}) {
 part.loft([outline], [[.2, y0+.05, null, {to:.05}], [.2, y0+.03, deck], [.03, y0, wall], [0, y0+.025, edge], [0, y1-.03, wall], [.024, y1, edge], [lip+.024, y1, edge], [lip+.036, y1-sink, wall], [lip+.036, y1-sink, deck, {to:hub}]]);
}
// A thick sculpted plate: dark-lined seam, bevelled frame and an inset panel. `warp` slopes or domes it.
export function panel(part, contours, [y0, y1], frame, face, {lip=.026, sink=.024, bevel=.03, warp}={}) {
 const b = bevel*.8, inner = part.q < .5 ? [[b+lip+.012, y1-sink*.6, face]] : [[b+lip+.008, y1-sink, frame], [b+lip+.02, y1-sink, frame], [b+lip+.038, y1-.004, face]];
 part.loft(contours, [[.06, y0+.01], [0, y0+.012, frame], [0, y1-bevel, frame], [b, y1, frame], [b+lip, y1, frame], ...inner], {cap:face, warp, floor:y0+.013});
}
// A cut stone: girdle, crown facets and table.
export function gem(part, contour, y, h, st, crown=.045) { part.loft([contour], [[0, y], [.004, y+h*.4, st], [crown, y+h, st]], {cap:st}); }
export function bolts(part, count, r, y, st, offset=0, size=.034) {
 part.repeat(count, () => part.loft([circle(size, 6, r)], [[0, y-.04], [0, y+.012, st], [.007, y+.02, st], [size*.45, y+.02, st], [size*.5, y+.008, st]], {cap:st}), offset);
}
export const polygon = (r, count, x, z, turn=0) => circle(1, count).map(([a, b]) => [x+r*(a*Math.cos(turn)-b*Math.sin(turn)), z+r*(a*Math.sin(turn)+b*Math.cos(turn))]);
// Regular outline centred at a polar position and facing outwards.
export const facing = (part, r, u, size, count) => { const [x, z] = part.at(r, u); return polygon(size, count, x, z, Math.atan2(z, x)); };
