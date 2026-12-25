// Pooled GPU-instanced effect layers. One layer = one draw call, however many
// effects are on screen. Timed items are animated here; state-driven items are
// written straight into the frame with `write`.
import * as T from 'three';
import {floorShader, spriteShader, wallShader, shellShader, arcShader, plateShader, streakShader} from './vfx-shaders.js';

const FLOATS = 16;

// Everything a shader needs for one instance (first 16 fields) plus a small
// self-contained animation, so events only fill in numbers.
export class Item {
 constructor() { this.reset(0, 1, [1, 1, 1], 1); }
 reset(style, life, rgb, gain) {
  this.style = style; this.life = life; this.gain = this.alpha = gain;
  this.r = rgb[0]; this.g = rgb[1]; this.b = rgb[2]; this.w = 0;
  this.x = this.y = this.z = this.t = this.rot = this.age = 0; this.size = 1;
  this.dx = this.dy = this.dz = this.dw = 0;
  this.from = this.to = 1; this.ease = 2.2;     // size over life
  this.fade = 1.2; this.fadeIn = 0;             // alpha over life
  this.vx = this.vy = this.vz = this.grav = this.drag = this.spin = this.tumble = 0;
  this.snap = false;
  this.live = this.event = true;
  return this;
 }
 at(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
 grow(from, to, ease=2.2) { this.from = this.size = from; this.to = to; this.ease = ease; return this; }
 wait(delay) { this.age = -delay; return this; }
 step(dt) {
  // Glints stay brief even while the director stretches time around a big hit.
  this.age += this.snap && dt > 0 ? Math.max(dt, .012) : dt;
  if (this.age >= this.life) { this.live = false; return; }
  if (this.age < 0) return;
  const t = this.t = this.age/this.life;
  this.size = this.from+(this.to-this.from)*(1-Math.pow(1-t, this.ease));
  this.alpha = this.gain*Math.pow(1-t, this.fade)*(this.fadeIn ? Math.min(1, t/this.fadeIn) : 1);
  const k = this.drag ? Math.exp(-this.drag*dt) : 1;
  this.vx *= k; this.vy = this.vy*k-this.grav*dt; this.vz *= k;
  this.x += this.vx*dt; this.y += this.vy*dt; this.z += this.vz*dt;
  this.rot += this.spin*dt;
  if (this.tumble) this.dx = Math.cos(this.age*this.tumble+this.dw*9);
 }
}

export class Layer {
 constructor(geometry, shader, uniforms, {capacity, order, vectors=4, options={}}) {
  this.stride = vectors*4; this.capacity = capacity; this.count = 0;
  this.data = new Float32Array(capacity*this.stride);
  this.buffer = new T.InstancedInterleavedBuffer(this.data, this.stride).setUsage(T.DynamicDrawUsage);
  this.geometry = new T.InstancedBufferGeometry();
  this.geometry.setIndex(geometry.index);
  for (const name in geometry.attributes) this.geometry.setAttribute(name, geometry.attributes[name]);
  ['iA','iB','iC','iD'].slice(0, vectors).forEach((name, i) => this.geometry.setAttribute(name, new T.InterleavedBufferAttribute(this.buffer, 4, i*4)));
  this.material = effectMaterial(shader, uniforms, options);
  this.mesh = effectMesh(this.geometry, this.material, order);
  this.items = [];
 }
 pool(size) { this.items = Array.from({length:size}, () => { const it = new Item(); it.live = false; return it; }); return this; }
 // Reuse a free item, or the one closest to finishing, so bursts never allocate.
 take(style, life, rgb, gain=1) {
  let pick = this.items[0], most = -1;
  for (const it of this.items) {
   if (!it.live) { pick = it; break; }
   const done = it.age/it.life; if (done > most) { most = done; pick = it; }
  }
  return pick.reset(style, life, rgb, gain);
 }
 begin(dt) {
  this.count = 0;
  for (const it of this.items) if (it.live) { it.step(dt); if (it.live && it.age >= 0) this.write(it); }
 }
 write(it) {
  if (this.count >= this.capacity || it.alpha <= .002) return;
  const d = this.data, o = this.count++*FLOATS;
  d[o] = it.x; d[o+1] = it.y; d[o+2] = it.z; d[o+3] = it.size;
  d[o+4] = it.style; d[o+5] = it.alpha; d[o+6] = it.t; d[o+7] = it.rot;
  d[o+8] = it.r; d[o+9] = it.g; d[o+10] = it.b; d[o+11] = it.w;
  d[o+12] = it.dx; d[o+13] = it.dy; d[o+14] = it.dz; d[o+15] = it.dw;
 }
 flush() {
  this.mesh.visible = this.count > 0;
  this.geometry.instanceCount = this.count;
  if (!this.count) return;
  this.buffer.clearUpdateRanges(); this.buffer.addUpdateRange(0, this.count*this.stride);
  this.buffer.needsUpdate = true;
 }
 active() { let n = 0; for (const it of this.items) if (it.live && it.event) n++; return n; }
 clear() { for (const it of this.items) it.live = false; this.count = 0; this.flush(); }
 dispose() { this.geometry.dispose(); this.material.dispose(); }
}

export function effectMaterial([vertexShader, fragmentShader], uniforms, options={}) {
 return new T.ShaderMaterial({vertexShader, fragmentShader, uniforms, transparent:true, depthWrite:false, side:T.DoubleSide, forceSinglePass:true,
  blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneMinusSrcAlphaFactor, ...options});
}
export function effectMesh(geometry, material, order) {
 const mesh = new T.Mesh(geometry, material);
 mesh.frustumCulled = false; mesh.renderOrder = order; mesh.matrixAutoUpdate = false; mesh.visible = false;
 return mesh;
}

// ---- base geometry -------------------------------------------------------
// Unit grid (0..1 both ways); shaders bend it into rings, walls and ribbons.
function grid(columns, rows, x0=0) {
 const g = new T.BufferGeometry(), position = [], index = [];
 for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) position.push(x0+(1-x0)*i/columns, j/rows, 0);
 for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) { const a = j*(columns+1)+i, b = a+columns+1; index.push(a, b, a+1, a+1, b, b+1); }
 g.setAttribute('position', new T.Float32BufferAttribute(position, 3)); g.setIndex(index);
 return g;
}
// Icosphere whose shader can find the nearest original vertex: its dual is a
// seamless hex-panel dome. `smooth` splits faces again for a round silhouette.
function hexSphere(detail, smooth) {
 const base = new T.IcosahedronGeometry(1, detail).getAttribute('position'), ids = new Map();
 const position = [], bary = [], cell = [], corners = [[1,0,0],[0,1,0],[0,0,1]], mid = [[.5,.5,0],[0,.5,.5],[.5,0,.5]];
 const tris = smooth ? [[corners[0],mid[0],mid[2]],[mid[0],corners[1],mid[1]],[mid[2],mid[1],corners[2]],[mid[0],mid[1],mid[2]]] : [corners];
 const p = [0, 1, 2].map(() => new T.Vector3()), v = new T.Vector3();
 for (let f = 0; f < base.count; f += 3) {
  const id = p.map((q, k) => {
   q.fromBufferAttribute(base, f+k);
   const key = `${q.x.toFixed(3)},${q.y.toFixed(3)},${q.z.toFixed(3)}`;
   if (!ids.has(key)) ids.set(key, ids.size);
   return ids.get(key);
  });
  for (const tri of tris) for (const b of tri) {
   v.set(0, 0, 0).addScaledVector(p[0], b[0]).addScaledVector(p[1], b[1]).addScaledVector(p[2], b[2]).normalize();
   position.push(v.x, v.y, v.z); bary.push(...b); cell.push(...id);
  }
 }
 const g = new T.BufferGeometry();
 g.setAttribute('position', new T.Float32BufferAttribute(position, 3));
 g.setAttribute('bary', new T.Float32BufferAttribute(bary, 3));
 g.setAttribute('cell', new T.Float32BufferAttribute(cell, 3));
 return g;
}
// Bevelled hexagonal plate; uv.x is the distance from its centre.
function hexPlate() {
 const position = [], uv = [], index = [], rings = [[0,.1],[.74,.1],[1,0],[.74,-.1],[0,-.1]];
 for (const [r, z] of rings) for (let i = 0; i < 6; i++) { const a = (i+.5)*Math.PI/3; position.push(Math.cos(a)*r, Math.sin(a)*r, z); uv.push(r, i/6); }
 for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const a = j*6+i, b = j*6+(i+1)%6; index.push(a, b, a+6, b, b+6, a+6); }
 const g = new T.BufferGeometry();
 g.setAttribute('position', new T.Float32BufferAttribute(position, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(index);
 return g;
}

// ---- shared noise --------------------------------------------------------
// Tileable: r soft fbm, g ridged filaments, b finer fbm. No mipmaps, because
// polar lookups would otherwise show a seam where the angle wraps.
function noiseTexture(size=128) {
 const lattice = new Float32Array(4096); let n = 7;
 for (let i = 0; i < 4096; i++) { n = Math.imul(n^n>>>15, 0x2c1b3c6d)+0x6d2b79f5|0; lattice[i] = ((n^n>>>13)>>>0)/4294967296; }
 const value = (x, y, period, salt) => {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x-ix, fy = y-iy, sx = fx*fx*(3-2*fx), sy = fy*fy*(3-2*fy);
  const at = (a, b) => lattice[((b%period)*57+(a%period)*131+salt*977)&4095];
  const top = at(ix, iy)*(1-sx)+at(ix+1, iy)*sx, low = at(ix, iy+1)*(1-sx)+at(ix+1, iy+1)*sx;
  return top*(1-sy)+low*sy;
 };
 const fbm = (x, y, period, salt, ridge) => {
  let sum = 0, amp = .5, total = 0;
  for (let o = 0; o < 4; o++) { const v = value(x*period/size, y*period/size, period, salt+o); sum += amp*(ridge ? 1-Math.abs(v*2-1) : v); total += amp; amp *= .5; period *= 2; }
  return sum/total;
 };
 const data = new Uint8Array(size*size*4), spread = v => Math.max(0, Math.min(255, ((v-.5)*1.7+.5)*255));
 for (let y = 0, o = 0; y < size; y++) for (let x = 0; x < size; x++, o += 4) {
  data[o] = spread(fbm(x, y, 4, 0)); data[o+1] = 255*fbm(x, y, 4, 9, true); data[o+2] = spread(fbm(x, y, 8, 21)); data[o+3] = 255;
 }
 const texture = new T.DataTexture(data, size, size);
 texture.wrapS = texture.wrapT = T.RepeatWrapping; texture.magFilter = texture.minFilter = T.LinearFilter; texture.needsUpdate = true;
 return texture;
}

// Builds the seven instanced layers. Lower tiers get coarser rings and domes.
export function makeLayers(tier) {
 const uniforms = {time:{value:0}, noiseMap:{value:noiseTexture()}, teamA:{value:new T.Color()}, teamB:{value:new T.Color()}};
 const fine = tier >= 2, coarse = tier <= 0, quad = grid(1, 1, -1);
 const flat = new T.PlaneGeometry(2, 2); flat.deleteAttribute('normal'); flat.deleteAttribute('uv');
 const layers = {
  plates:new Layer(hexPlate(), plateShader, uniforms, {capacity:36, order:9, options:{depthWrite:true}}),
  floor:new Layer(grid(coarse ? 40 : 72, 5), floorShader, uniforms, {capacity:44, order:10}).pool(28),
  walls:new Layer(grid(coarse ? 32 : 64, fine ? 8 : 5), wallShader, uniforms, {capacity:12, order:12}).pool(6),
  shells:new Layer(hexSphere(3, fine), shellShader, uniforms, {capacity:12, order:13}).pool(6),
  arcs:new Layer(grid(1, coarse ? 20 : 40, -1), arcShader, uniforms, {capacity:36, order:14}).pool(8),
  sprites:new Layer(flat, spriteShader, uniforms, {capacity:200, order:15}).pool([70, 120, 170][tier]),
  streaks:new Layer(quad, streakShader, uniforms, {capacity:[260, 640, 1150][tier], order:16, vectors:3}),
 };
 return {uniforms, layers};
}
