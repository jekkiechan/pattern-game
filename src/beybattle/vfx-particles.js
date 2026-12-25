// CPU-simulated effect pieces: sparks that bounce on the bowl, blade ribbons,
// and the physical parts of a burst blade.
import * as T from 'three';
import * as Models from './models.js';
import {surfaceY, surfaceNormal, LIP_R} from './surface.js';
import {trailShader} from './vfx-shaders.js';
import {effectMaterial, effectMesh} from './vfx-layers.js';

export const floorAt = (x, z) => surfaceY(Math.min(Math.hypot(x, z), LIP_R));
const normal = {x:0, y:1, z:0};

// Spark behaviour, indexed by kind.
export const STEEL = 0, EMBER = 1, ENERGY = 2, DROP = 3;
const GRAVITY = [15, 2.6, 0, 11], DRAG = [.9, 1.7, 3.4, .8], STREAK = [.062, .06, .085, .055], GLOWS_STEEL = [1, 1, 0, 0];
const FIELDS = 14; // x y z vx vy vz age life width r g b kind event

export class Sparks {
 constructor(layer) { this.layer = layer; this.capacity = layer.capacity-90; this.data = new Float32Array(this.capacity*FIELDS); this.n = 0; }
 emit(kind, x, y, z, vx, vy, vz, life, width, rgb, event=1) {
  if (this.n >= this.capacity) return;
  const d = this.data, o = this.n++*FIELDS;
  d[o] = x; d[o+1] = y; d[o+2] = z; d[o+3] = vx; d[o+4] = vy; d[o+5] = vz; d[o+6] = 0; d[o+7] = life; d[o+8] = width;
  d[o+9] = rgb[0]; d[o+10] = rgb[1]; d[o+11] = rgb[2]; d[o+12] = kind; d[o+13] = event;
 }
 step(dt) {
  const d = this.data, out = this.layer.data; this.layer.count = 0; this.events = 0;
  for (let i = 0; i < this.n; i++) {
   const o = i*FIELDS; d[o+6] += dt;
   if (d[o+6] >= d[o+7]) { this.n--; d.copyWithin(o, this.n*FIELDS, (this.n+1)*FIELDS); i--; continue; }
   const kind = d[o+12], stretch = STREAK[kind], k = Math.exp(-DRAG[kind]*dt);
   d[o+3] *= k; d[o+4] = d[o+4]*k-GRAVITY[kind]*dt; d[o+5] *= k;
   d[o] += d[o+3]*dt; d[o+1] += d[o+4]*dt; d[o+2] += d[o+5]*dt;
   const r2 = d[o]*d[o]+d[o+2]*d[o+2];
   if (kind !== ENERGY && r2 < 42) {
    const floor = floorAt(d[o], d[o+2])+.02;
    if (d[o+1] < floor) {
     surfaceNormal(d[o], d[o+2], normal); d[o+1] = floor;
     const into = d[o+3]*normal.x+d[o+4]*normal.y+d[o+5]*normal.z;
     if (into < 0) { const j = -1.42*into; d[o+3] = (d[o+3]+normal.x*j)*.8; d[o+4] = (d[o+4]+normal.y*j)*.9; d[o+5] = (d[o+5]+normal.z*j)*.8; d[o+6] += d[o+7]*.05; }
    }
   }
   const life = 1-d[o+6]/d[o+7], q = this.layer.count++*12;
   this.events += d[o+13];
   out[q] = d[o]; out[q+1] = d[o+1]; out[q+2] = d[o+2]; out[q+3] = d[o+8]*(.5+.5*life);
   out[q+4] = d[o]-d[o+3]*stretch; out[q+5] = d[o+1]-d[o+4]*stretch; out[q+6] = d[o+2]-d[o+5]*stretch; out[q+7] = life;
   out[q+8] = d[o+9]; out[q+9] = d[o+10]; out[q+10] = d[o+11]; out[q+11] = GLOWS_STEEL[kind];
  }
 }
 // One-frame line in the same draw call: speed lines, lightning, rays.
 segment(ax, ay, az, bx, by, bz, width, heat, rgb, bolt) {
  const l = this.layer; if (l.count >= l.capacity || heat <= .01) return;
  const out = l.data, q = l.count++*12;
  out[q] = bx; out[q+1] = by; out[q+2] = bz; out[q+3] = width; out[q+4] = ax; out[q+5] = ay; out[q+6] = az; out[q+7] = heat;
  out[q+8] = rgb[0]; out[q+9] = rgb[1]; out[q+10] = rgb[2]; out[q+11] = bolt ? 2 : 0;
 }
 clear() { this.n = this.events = 0; this.layer.clear(); }
}

// Three stacked ribbons per blade in one mesh: floor trail, cooling skid groove
// and a standing flame curtain.
const STRIPS = [{life:.46, lift:.035}, {life:2.3, lift:.022}, {life:.5, lift:.03}];
export class Trails {
 constructor(uniforms, tier) {
  const n = this.samples = [22, 40, 60][tier], vertices = 2*3*(n+1)*2, index = [];
  this.position = new Float32Array(vertices*3); this.info = new Float32Array(vertices*4); this.color = new Float32Array(vertices*4);
  for (let s = 0; s < 6; s++) for (let i = 0; i < n; i++) { const a = (s*(n+1)+i)*2; index.push(a, a+1, a+2, a+2, a+1, a+3); }
  this.geometry = new T.BufferGeometry(); this.geometry.setIndex(index);
  for (const [name, data, size] of [['position', this.position, 3], ['aInfo', this.info, 4], ['aColor', this.color, 4]])
   this.geometry.setAttribute(name, new T.BufferAttribute(data, size).setUsage(T.DynamicDrawUsage));
  this.material = effectMaterial(trailShader, uniforms);
  this.mesh = effectMesh(this.geometry, this.material, 11);
  // Per blade ring buffer: x z sideX sideZ age blaze heat distance
  this.paths = [0, 1].map(() => ({data:new Float32Array(n*8), head:0, count:0, distance:0}));
 }
 clear() { for (const p of this.paths) p.count = p.distance = 0; this.mesh.visible = false; }
 // blaze 0..1 widens and ignites the trail; heat 0..1 leaves a glowing groove.
 sample(i, dt, x, z, vx, vz, blaze, heat, moving) {
  const p = this.paths[i], d = p.data, n = this.samples;
  for (let k = 0; k < p.count; k++) d[(p.head-1-k+n*2)%n*8+4] += dt;
  while (p.count && d[((p.head-p.count+n*2)%n)*8+4] > STRIPS[1].life) p.count--;
  if (!moving || !dt) return;
  const last = (p.head-1+n)%n*8, step = p.count ? Math.hypot(x-d[last], z-d[last+1]) : 1;
  if (step < .13) return;
  if (step > 1.6) p.count = 0; // teleported (new round): never draw a chord
  const speed = Math.hypot(vx, vz) || 1, o = p.head*8;
  d[o] = x; d[o+1] = z; d[o+2] = -vz/speed; d[o+3] = vx/speed; d[o+4] = 0; d[o+5] = blaze; d[o+6] = heat; d[o+7] = p.distance += Math.min(step, 1);
  p.head = (p.head+1)%n; p.count = Math.min(n, p.count+1);
 }
 build(fighters, colors) {
  let shown = false;
  for (let i = 0; i < 2; i++) {
   const p = this.paths[i]; if (p.count > 1) shown = true;
   const f = fighters[i], rgb = colors[i], d = p.data, n = this.samples;
   for (let s = 0; s < 3; s++) {
    const {life, lift} = STRIPS[s], base = (i*3+s)*(n+1)*2;
    for (let k = 0; k <= n; k++) {
     // Row 0 is the live contact point; older rows walk back through history.
     const o = (p.head-Math.max(1, Math.min(k, p.count))+n*2)%n*8, live = !k && d[o+4] < .1;
     const x = live ? f.pos.x : d[o], z = live ? f.pos.z : d[o+1], age = p.count > 1 ? Math.min(1, d[o+4]/life) : 1, blaze = d[o+5];
     const tail = Math.min(1, (p.count-k)/5), width = s === 0 ? (.2+.42*blaze)*(1-age*.7)*Math.max(0, tail) : s === 1 ? .05+.05*d[o+6] : 0, y = floorAt(x, z);
     for (let side = -1; side <= 1; side += 2) {
      const v = base+k*2+(side > 0 ? 1 : 0), px = x+d[o+2]*width*side, pz = z+d[o+3]*width*side;
      const up = s === 2 ? (side > 0 ? (.25+.75*blaze)*(1-age*.4) : 0) : s < 2 && width > .1 ? floorAt(px, pz)-y : 0;
      this.position[v*3] = px; this.position[v*3+1] = y+lift+up; this.position[v*3+2] = pz;
      this.info[v*4] = age; this.info[v*4+1] = side; this.info[v*4+2] = s; this.info[v*4+3] = s === 1 ? d[o+6] : blaze;
      this.color[v*4] = rgb[0]; this.color[v*4+1] = rgb[1]; this.color[v*4+2] = rgb[2]; this.color[v*4+3] = d[o+7];
     }
    }
   }
  }
  this.mesh.visible = shown;
  if (shown) { const a = this.geometry.attributes; a.position.needsUpdate = a.aInfo.needsUpdate = a.aColor.needsUpdate = true; }
 }
 dispose() { this.geometry.dispose(); this.material.dispose(); }
}

// Three real parts of the losing blade, thrown apart. Clones share the model's
// geometry and materials, so clearing only detaches them.
const FALL = 17, turn = new T.Quaternion(), axis = new T.Vector3(), up = new T.Vector3(), bowl = new T.Vector3(), inverse = new T.Matrix4(), IDENTITY = new T.Quaternion();
export class Debris {
 constructor(parent) { this.parent = parent; this.parts = []; this.clock = 0; }
 throw(model, x, z, awayX, awayZ, settled) {
  this.clear(); model.updateWorldMatrix(true, true); this.parent.updateWorldMatrix(true, false);
  const found = Models.bladeParts?.(model) ?? model.children, source = Array.isArray(found) ? found : Object.values(found);
  const pieces = source.filter(o => o?.isObject3D).slice(0, 12);
  pieces.forEach((part, i) => {
   const group = Math.min(2, Math.floor(i*3/pieces.length)), node = part.clone(true), k = (group-1)*2.1+(Math.random()-.5)*.6;
   node.visible = true;
   inverse.copy(this.parent.matrixWorld).invert().multiply(part.matrixWorld).decompose(node.position, node.quaternion, node.scale);
   this.parent.add(node);
   const c = Math.cos(k), s = Math.sin(k), speed = 3.4+Math.random()*2.2;
   const p = {node, vx:(awayX*c-awayZ*s)*speed, vy:4.6+group*1.4+Math.random()*1.4, vz:(awayX*s+awayZ*c)*speed,
    ax:(Math.random()-.5)*16, ay:12+Math.random()*14, az:(Math.random()-.5)*16, rest:false, height:.16-group*.02};
   this.parts.push(p);
   if (settled) { node.position.set(x+p.vx*.32, 0, z+p.vz*.32); this.land(p, 1); p.rest = true; }
  });
  this.clock = 0;
 }
 // Seat a part on the bowl; `flat` 0..1 rolls it towards lying on its face.
 land(p, flat) {
  const n = p.node, r = Math.hypot(n.position.x, n.position.z), most = LIP_R-.5;
  if (r > most) { n.position.x *= most/r; n.position.z *= most/r; }
  n.position.y = Math.max(n.position.y, floorAt(n.position.x, n.position.z)+p.height);
  if (flat >= 1) n.position.y = floorAt(n.position.x, n.position.z)+p.height;
  surfaceNormal(n.position.x, n.position.z, bowl); up.set(0, 1, 0).applyQuaternion(n.quaternion);
  if (up.dot(bowl) < 0) up.negate();
  turn.setFromUnitVectors(up, bowl); if (flat < 1) turn.slerp(IDENTITY, 1-flat);
  n.quaternion.premultiply(turn);
 }
 step(dt) {
  if (!this.parts.length || !dt) return;
  this.clock += dt;
  for (const p of this.parts) {
   if (p.rest) continue;
   const {node} = p, pos = node.position; p.vy -= FALL*dt;
   pos.x += p.vx*dt; pos.y += p.vy*dt; pos.z += p.vz*dt;
   const spin = Math.hypot(p.ax, p.ay, p.az);
   if (spin > .01) node.quaternion.premultiply(turn.setFromAxisAngle(axis.set(p.ax/spin, p.ay/spin, p.az/spin), spin*dt));
   const r = Math.hypot(pos.x, pos.z), wall = LIP_R-.45;
   if (r > wall && pos.y < 2.4) {
    const nx = pos.x/r, nz = pos.z/r, out = p.vx*nx+p.vz*nz; pos.x = nx*wall; pos.z = nz*wall;
    if (out > 0) { p.vx -= 1.55*out*nx; p.vz -= 1.55*out*nz; }
   }
   if (pos.y <= floorAt(pos.x, pos.z)+p.height) {
    surfaceNormal(pos.x, pos.z, normal);
    const into = p.vx*normal.x+p.vy*normal.y+p.vz*normal.z;
    if (into < 0) {
     const j = -(into < -1.6 ? 1.38 : 1)*into, grip = into < -1.6 ? .78 : Math.exp(-3.2*dt);
     p.vx = (p.vx+normal.x*j)*grip; p.vy += normal.y*j; p.vz = (p.vz+normal.z*j)*grip;
     if (into < -1.6) { p.ax *= .6; p.az *= .6; p.ay *= .85; }
    }
    this.land(p, Math.min(.99, dt*(4+this.clock*6))); const slow = Math.exp(-2.4*dt); p.ax *= slow*slow; p.ay *= slow; p.az *= slow*slow;
    if (this.clock > 1.4 && Math.hypot(p.vx, p.vy, p.vz) < .5 || this.clock > 3) { this.land(p, 1); p.rest = true; }
   }
  }
 }
 moving() { let n = 0; for (const p of this.parts) if (!p.rest) n++; return n; }
 clear() { for (const p of this.parts) p.node.removeFromParent(); this.parts.length = 0; }
}
