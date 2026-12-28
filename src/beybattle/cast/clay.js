// The modeller: every piece of a figure is a sheet of points (rows by columns), pressed into one skinned shape.
// The ink is the same sheet again, turned inside out; the shader pushes it outwards. So a whole person is one draw.
import * as T from 'three';
import {runs} from './pen.js';
export const KIND = {plain:0, print:1, face:2, hair:3, ink:4};
export const V = (x, y, z) => new T.Vector3(x, y, z), lerp = (a, b, k) => a+(b-a)*k, clamp = (v, a=0, b=1) => Math.min(b, Math.max(a, v)), ease = v => { v = clamp(v); return v*v*(3-2*v); };
const hex = new Map(), rgb = c => { let v = hex.get(c); if (!v) { const n = parseInt(c.length === 4 ? [...c.slice(1)].map(q => q+q).join('') : c.slice(1), 16); hex.set(c, v = [n >> 16, n >> 8 & 255, n & 255]); } return v; };
// n+1 points, evenly spaced, along a smooth line through `pts`.
export function trace(pts, n) {
 const q = [], d = [0]; for (const [a, b, c, e] of runs(pts, false).flat()) for (let i = q.length ? 1 : 0; i <= 5; i++) { const t = i/5, u = 1-t, k = [u*u*u, 3*u*u*t, 3*u*t*t, t*t*t]; q.push([k[0]*a[0]+k[1]*b[0]+k[2]*c[0]+k[3]*e[0], k[0]*a[1]+k[1]*b[1]+k[2]*c[1]+k[3]*e[1]]); if (q.length > 1) d.push(d.at(-1)+Math.hypot(q.at(-1)[0]-q.at(-2)[0], q.at(-1)[1]-q.at(-2)[1])); }
 const out = []; let j = 0; for (let i = 0; i <= n; i++) { const s = d.at(-1)*i/n; while (j < d.length-2 && d[j+1] < s) j++; const k = clamp((s-d[j])/(d[j+1]-d[j] || 1)); out.push([lerp(q[j][0], q[j+1][0], k), lerp(q[j][1], q[j+1][1], k)]); } return out;
}
export class Clay {
 constructor(size) { this.size = size; this.n = 0; this.pos = []; this.nor = []; this.base = []; this.deep = []; this.art = []; this.bone = []; this.weight = []; this.solid = []; this.ink = []; this.count = {}; this.part = ''; }
 put(p, n, [deep, base], kind, u, v, w) { const s = this.size; this.pos.push(p[0]*s, p[1]*s, p[2]*s); this.nor.push(n[0], n[1], n[2]); this.base.push(...rgb(base), kind*50); this.deep.push(...rgb(deep), 255); this.art.push(u, v); this.bone.push(w[0], w[2] || 0, 0, 0); this.weight.push(w[1] ?? 1, w[3] || 0, 0, 0); return this.n++; }
 // P: rows of points. `dress(part)` gives [shade, light]; `part(r, c)` says which piece of cloth a square belongs to.
 sheet(P, {loop=true, dress, line, part, kind=KIND.plain, uv, bone=0, ink=true, orient=0, skip, nor}) {
  const R = P.length, C = P[0].length, W = loop ? C : C-1, at = (r, c) => P[r][c%C], N = P.map(row => row.map(() => [0, 0, 0])), quads = []; let turn = 0; const m = [0, 0, 0]; for (const row of P) for (const p of row) for (const i of [0, 1, 2]) m[i] += p[i]/(R*C);
  for (let r = 0; r < R-1; r++) for (let c = 0; c < W; c++) {
   if (skip?.(r, c)) continue; const a = at(r, c), b = at(r, c+1), d = at(r+1, c), e = at(r+1, c+1), x = [e[0]-a[0], e[1]-a[1], e[2]-a[2]], y = [d[0]-b[0], d[1]-b[1], d[2]-b[2]], n = [x[1]*y[2]-x[2]*y[1], x[2]*y[0]-x[0]*y[2], x[0]*y[1]-x[1]*y[0]];
   for (const [i, j] of [[r, c], [r, c+1], [r+1, c], [r+1, c+1]]) { const q = N[i][j%C]; q[0] += n[0]; q[1] += n[1]; q[2] += n[2]; } turn += n[0]*((a[0]+e[0])/2-m[0])+n[1]*((a[1]+e[1])/2-m[1])+n[2]*((a[2]+e[2])/2-m[2]); quads.push(r, c);
  }
  const flip = orient ? orient < 0 : turn < 0, same = (a, b) => Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]) < .01;
  for (let r = 0; r < R; r++) { if (same(P[r][0], P[r][C >> 1]) && same(P[r][0], P[r][1])) { const s = [0, 0, 0]; for (const q of N[r]) for (const i of [0, 1, 2]) s[i] += q[i]; N[r] = N[r].map(() => s); } for (let c = 0; c < C; c++) { const q = N[r][c], l = (Math.hypot(...q) || 1)*(flip ? -1 : 1); N[r][c] = [q[0]/l, q[1]/l, q[2]/l]; } }
  if (nor) for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const q = nor(r, c, N[r][c]), l = Math.hypot(...q) || 1; N[r][c] = [q[0]/l, q[1]/l, q[2]/l]; }
  const seen = new Map(), skin = typeof bone === 'function' ? bone : () => [bone, 1], point = (r, c, k, out) => { const key = (out ? -1 : k)*4096+r*64+c; let i = seen.get(key); if (i === undefined) { const p = at(r, c), [u, v] = !out && uv ? uv(r, c, k, p) : [0, 0]; seen.set(key, i = this.put(p, N[r][c%C], out ? [line, line] : dress(k), out ? KIND.ink : kind, u, v, skin(p, r, c))); } return i; };
  const tri = (list, a, b, c, pa, pb, pc, rev) => { if (same(pa, pb) || same(pb, pc) || same(pa, pc)) return; rev ? list.push(a, c, b) : list.push(a, b, c); }, t0 = this.solid.length+this.ink.length;
  for (let i = 0; i < quads.length; i += 2) { const r = quads[i], c = quads[i+1], k = part ? part(r, c) : 0, pts = [at(r, c), at(r, c+1), at(r+1, c), at(r+1, c+1)];
   // Rows run down and columns run round, so (a, d, b) faces out when `turn` is positive.
   for (const out of ink && (ink === true || ink(r, c)) ? [0, 1] : [0]) { const [a, b, d, e] = [[r, c], [r, c+1], [r+1, c], [r+1, c+1]].map(([y, x]) => point(y, uv && !out ? x : x%C, k, out)), list = out ? this.ink : this.solid, rev = flip !== !!out; tri(list, a, e, b, pts[0], pts[3], pts[1], !rev); tri(list, a, d, e, pts[0], pts[2], pts[3], !rev); } }
  this.count[this.part] = (this.count[this.part] || 0)+(this.solid.length+this.ink.length-t0)/3; return this;
 }
 // A tube through rings {p, r:[a, b], c?, l?}: a new `c` starts a clean band of colour. `aim` turns the rings to follow the path.
 loft(rings, seg, {aim=true, sq=2, caps=[1, 1], c, l, twist=0, ...o}) {
  const P = [], bands = []; let dress = c; const row = (g, i) => { const a = rings[Math.max(0, i-1)].p, b = rings[Math.min(rings.length-1, i+1)].p, up = aim ? V(b[0]-a[0], b[1]-a[1], b[2]-a[2]).normalize() : V(0, -1, 0), side = V(1, 0, 0).addScaledVector(up, -up.x).normalize(), fwd = V(0, 0, 0).crossVectors(up, side); if (fwd.z < 0) fwd.negate();
    return Array.from({length:seg}, (_, s) => { const t = s/seg*Math.PI*2+twist, u = Math.cos(t), v = Math.sin(t), x = Math.sign(u)*Math.abs(u)**(2/sq)*g.r[0], z = Math.sign(v)*Math.abs(v)**(2/sq)*g.r[1]; return [g.p[0]+side.x*x+fwd.x*z, g.p[1]+side.y*x+fwd.y*z, g.p[2]+side.z*x+fwd.z*z]; }); };
  if (caps[0]) { P.push(Array.from({length:seg}, () => [...rings[0].p])); bands.push(rings[0].c || c); }
  rings.forEach((g, i) => { if (g.c) dress = g.c; P.push(row(g, i)); if (i < rings.length-1 || caps[1]) bands.push(dress); });
  if (caps[1]) P.push(Array.from({length:seg}, () => [...rings.at(-1).p]));
  const kinds = [...new Set(bands)]; return this.sheet(P, {line:l, part:r => kinds.indexOf(bands[r]), dress:k => kinds[k], ...o});
 }
 geometry() {
  const g = new T.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s)), b = (n, a) => g.setAttribute(n, new T.BufferAttribute(new Uint8Array(a), 4, n !== 'skinIndex'));
  f('position', this.pos, 3); f('normal', this.nor, 3); f('art', this.art, 2); f('skinWeight', this.weight, 4); b('base', this.base); b('deep', this.deep); b('skinIndex', this.bone);
  g.setIndex(new T.BufferAttribute(new Uint16Array([...this.solid, ...this.ink]), 1)); g.userData = {solid:this.solid.length, all:this.solid.length+this.ink.length, count:this.count}; g.boundingSphere = new T.Sphere(V(0, .9, 0), 1.6); g.boundingBox = new T.Box3(V(-1, 0, -1), V(1, 2.2, 1)); return g;
 }
}
