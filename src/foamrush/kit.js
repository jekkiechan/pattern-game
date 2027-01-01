// The toy shop: Beybattle's sculpting kit, plus bevelled boxes and turned shapes. A model is a handful of stiff
// parts; each part is one geometry with its colours in it (`aCol`: linear red, green, blue and how much it glows).
import * as T from 'three';
import {Kit, TAU, mix3} from '../beybattle/beast-kit.js';

export {TAU, mix3};
export const hex = h => new T.Color(h).toArray();
export const ngon = (n, r, turn=0) => Array.from({length:n}, (_, i) => [Math.cos(i/n*TAU+turn)*r, Math.sin(i/n*TAU+turn)*r]);
export const INK = hex('#10143a'), GOLD = hex('#ffc42e'), TIP = hex('#ff7a1a'), WHITE = hex('#fff6ea');
const turned = new Map();

export class Toy extends Kit {
 constructor(quality=1) { super({body:INK, eye:WHITE}, quality); }
 // Any three.js shape, painted one colour. Turned shapes are kept: many parts use the same ones.
 add(geo, color, {p=[0, 0, 0], r=[0, 0, 0], s=1, glow=0}={}) {
  this.at(p, r, s, () => {
   const a = geo.attributes.position, n = geo.attributes.normal, base = this.count, put = this.v;
   for (let i = 0; i < a.count; i++) { put.fromBufferAttribute(a, i); const q = [put.x, put.y, put.z]; put.fromBufferAttribute(n, i); this.vert(q, [put.x, put.y, put.z], typeof color === 'function' ? color(q) : color, glow, 0, 0, 0, 0, 0, 0, 0, 0); }
   const list = geo.index ? geo.index.array : a.count; if (typeof list === 'number') for (let i = 0; i < list; i++) this.idx.push(base+i); else for (const i of list) this.idx.push(base+i);
  });
 }
 // Radius and height pairs, spun round the y axis.
 lathe(profile, color, o={}) { const n = o.n || 18, key = n+JSON.stringify(profile); if (!turned.has(key)) turned.set(key, new T.LatheGeometry(profile.map(([x, y]) => new T.Vector2(x, y)), n)); this.add(turned.get(key), color, o); }
 rod(r, h, color, o={}) { const b = Math.min(r, h)*(o.round ?? .25); this.lathe([[0, -h/2], [r-b, -h/2], [r, -h/2+b], [r, h/2-b], [r-b, h/2], [0, h/2]], color, {n:12, ...o}); }
 // A box with soft edges: three corners share a bevel, and the light does the rounding.
 box(p, [w, h, d], color, {b=.05, r=[0, 0, 0], glow=0, top=color}={}) {
  const half = [w/2, h/2, d/2], soft = half.map(x => Math.min(b, x*.9));
  this.at(p, r, 1, () => {
   const base = this.count, at = (c, a) => base+c*3+a, sign = (c, a) => c>>a&1 ? 1 : -1;
   for (let c = 0; c < 8; c++) for (let a = 0; a < 3; a++) this.vert([0, 1, 2].map(k => sign(c, k)*(k === a ? half[k] : half[k]-soft[k])), [0, 1, 2].map(k => k === a ? sign(c, k) : 0), c>>1&1 ? top : color, glow, 0, 0, 0, 0, 0, 0, 0, 0);
   const V = i => { const k = (i-base)*3, c = Math.floor((i-base)/3), a = (i-base)%3; return [0, 1, 2].map(q => sign(c, q)*(q === a ? half[q] : half[q]-soft[q])); };
   const tri = (i, j, k) => { const A = V(i), B = V(j), C = V(k), u = B.map((x, q) => x-A[q]), v = C.map((x, q) => x-A[q]), m = A.map((x, q) => x+B[q]+C[q]); const out = (u[1]*v[2]-u[2]*v[1])*m[0]+(u[2]*v[0]-u[0]*v[2])*m[1]+(u[0]*v[1]-u[1]*v[0])*m[2]; this.idx.push(i, out > 0 ? j : k, out > 0 ? k : j); };
   for (let a = 0; a < 3; a++) { const u = 1<<(a+1)%3, v = 1<<(a+2)%3; for (const s of [0, 1<<a]) { tri(at(s, a), at(s|u, a), at(s|u|v, a)); tri(at(s, a), at(s|u|v, a), at(s|v, a)); } }
   for (let a = 0; a < 3; a++) { const x = (a+1)%3, y = (a+2)%3; for (let c = 0; c < 8; c++) if (!(c>>a&1)) { const e = c|1<<a; tri(at(c, x), at(e, x), at(e, y)); tri(at(c, x), at(e, y), at(c, y)); } }
   for (let c = 0; c < 8; c++) tri(at(c, 0), at(c, 1), at(c, 2));
  });
 }
 plate(outline, {p=[0, 0, 0], r=[0, 0, 0], s=1, ...o}) { this.at(p, r, s, () => this.slab(outline, {depth:.04, bevel:.8, ...o})); }
 // Swept, mirrored and moulded shapes disagree on which way round a triangle goes: its normals settle it.
 face() {
  const P = this.pos, N = this.nor, I = this.idx; for (let t = 0; t < I.length; t += 3) {
   const a = I[t]*3, b = I[t+1]*3, c = I[t+2]*3, ux = P[b]-P[a], uy = P[b+1]-P[a+1], uz = P[b+2]-P[a+2], vx = P[c]-P[a], vy = P[c+1]-P[a+1], vz = P[c+2]-P[a+2];
   if ((uy*vz-uz*vy)*(N[a]+N[b]+N[c])+(uz*vx-ux*vz)*(N[a+1]+N[b+1]+N[c+1])+(ux*vy-uy*vx)*(N[a+2]+N[b+2]+N[c+2]) < 0) { const k = I[t+1]; I[t+1] = I[t+2]; I[t+2] = k; }
  }
 }
 geometry() {
  this.face();
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3)); g.setAttribute('aCol', new T.Float32BufferAttribute(this.col, 4));
  g.setIndex(this.idx); g.computeBoundingSphere(); return g;
 }
}
// Two dots that look at you. White, ink and a spark: every face in the game uses these.
export function eyes(K, {y=0, z=0, x=.15, r=.1, tall=1.25, iris=null, glow=.12, lid=null, turn=.25}={}) {
 K.pair(s => {
  K.at([s*x, y, z], [0, s*turn, 0], 1, () => {
   K.orb([0, 0, 0], [r, r*tall, r*.45], {color:WHITE, glow, n:12});
   if (iris) K.orb([-s*r*.08, 0, r*.2], [r*.74, r*tall*.74, r*.36], {color:iris, glow:glow*2, n:12});
   K.orb([-s*r*.1, -r*.02, r*.3], [r*.5, r*tall*.56, r*.32], {color:hex('#090b22'), n:12}); K.orb([s*r*.16, r*.3, r*.56], r*.17, {color:WHITE, glow:.9, n:6});
   if (lid) K.orb([0, r*.3, -r*.04], [r*1.16, r*tall*.98, r*.42], {color:lid, n:12});
  });
 });
}
