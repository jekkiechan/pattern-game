// Building blocks for signature moves. A signature owns a handful of draw calls: one
// floor pass that repaints the dish, and solid instanced pieces posed on the CPU.
// Solids are opaque on purpose: phones pay for every see-through layer.
import * as T from 'three';
import {SURFACE_GLSL, LIP_R, surfaceY, surfaceSlope} from './surface.js';
import {effectMaterial, effectMesh} from './vfx-layers.js';
import {strikeAt} from './signatures.js';

export const TAU = Math.PI*2;
export const {clamp, lerp, damp} = T.MathUtils;
export const hash = n => { const s = Math.sin(n*127.1)*43758.5453; return s-Math.floor(s); };
export const out3 = t => 1-(1-clamp(t, 0, 1))**3;
export const inOut = t => { t = clamp(t, 0, 1); return t*t*(3-2*t); };
// Arrives a little too far, then settles.
export const back = (t, s=1.5) => { t = clamp(t, 0, 1)-1; return t*t*((s+1)*t+s)+1; };
export const span = (t, a, b) => clamp((t-a)/(b-a), 0, 1);

export const PRELUDE = `#define TAU 6.2831853
uniform float uTime,uAge,uFade;uniform vec3 uAt,uFoe,uOther,uA,uB,uC;uniform vec4 uHit;uniform sampler2D noiseMap;
const vec3 HOT=vec3(1.,.96,.88);
vec4 noise(vec2 p){return texture2D(noiseMap,p);}
float inv(float x){return clamp(1.-x,0.,1.);}
// smoothstep that is also defined when the edges run downwards (GLSL leaves that open).
float sstep(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float hash(float n){return fract(sin(n*91.345)*4745.32);}
float hash2(vec2 p){return fract(sin(dot(p,vec2(12.71,31.17)))*4375.55);}
vec3 prism(float h){return .5+.5*cos(TAU*(h+vec3(0.,.33,.67)));}
vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
`;
// A few soft-boxes and a dark horizon stand in for a reflection map.
export const STUDIO = `vec3 studio(vec3 R){float sky=sstep(-.25,1.,R.y),a=sstep(.72,.96,sin(R.x*3.6+R.z*2.3+1.)),b=sstep(.84,.97,sin(R.z*5.-R.y*3.));return vec3(.02,.025,.05)+vec3(.24,.3,.46)*sky*sky+vec3(1.,.97,.92)*(a*.8+b*.55);}
`;
export const EMIT = PRELUDE+`
void emit(vec3 col,float a){
 #ifdef TONE_MAPPING
 col*=.8;
 #endif
 gl_FragColor=vec4(max(col,0.),clamp(a,0.,1.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`;
// The dish repainted: `lay` returns light (rgb) and how much it hides the real floor (a).
// Where two signatures meet, each keeps the half nearer its own blade.
export function floorPass(glsl, uniforms, tier, {order=8, extra={}}={}) {
 const rings = [8, 12, 16][tier], segs = [32, 56, 80][tier], position = [], index = [];
 for (let j = 0; j <= rings; j++) for (let i = 0; i <= segs; i++) { const a = i/segs*TAU; position.push(Math.cos(a)*j/rings, 0, Math.sin(a)*j/rings); }
 for (let j = 0; j < rings; j++) for (let i = 0; i < segs; i++) { const a = j*(segs+1)+i, b = a+segs+1; index.push(a, a+1, b, a+1, b+1, b); }
 const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(position, 3)); g.setIndex(index);
 const disc = {value:new T.Vector3(0, 0, LIP_R)}, material = effectMaterial([PRELUDE+SURFACE_GLSL+`uniform vec3 uDisc;varying vec2 vP;
  void main(){vec2 w=uDisc.xy+position.xz*uDisc.z;float r=length(w);w*=min(1.,${LIP_R.toFixed(2)}/max(r,.001));vP=w;
   gl_Position=projectionMatrix*viewMatrix*vec4(w.x,bowlY(length(w))+.032,w.y,1.);}`,
  EMIT+`varying vec2 vP;uniform vec3 uDisc;float px;
  // xy: offset inside the hexagon (width 1), zw: its centre
  vec4 hexCell(vec2 p){vec2 k=vec2(1.,1.7320508),a=mod(p,k)-k*.5,b=mod(p-k*.5,k)-k*.5,g=dot(a,a)<dot(b,b)?a:b;return vec4(g,p-g);}
  float hexWall(vec2 g){g=abs(g);return .5-max(g.x,dot(g,vec2(.5,.8660254)));}
  float line(float d,float w){return clamp((w-abs(d))/px+.5,0.,1.);}
  float past(float d){return clamp(d/px+.5,0.,1.);}
  ${glsl}
  void main(){vec2 p=vP;px=max(1e-4,.7*(length(dFdx(p))+length(dFdy(p))));float r=length(p);
   vec4 c=lay(p,r);float k=sstep(6.04,5.8,r);
   if(uOther.z>.0){float d=length(p-uOther.xy)-length(p-uAt.xz);k*=mix(1.,sstep(-.12,.12,d),uOther.z);c.rgb+=uB*exp(-abs(d)*7.)*uOther.z*.9;}
   emit(c.rgb*k*uFade,c.a*k*uFade);}`], {...uniforms, uDisc:disc, ...extra});
 material.precision = 'highp';
 const mesh = effectMesh(g, material, order); mesh.userData.disc = disc.value; mesh.visible = true; return mesh;
}

// One free-standing painted sheet. `draw` gets -1..1 coordinates and returns colour and cover.
export function card(glsl, uniforms, {order=6, extra={}}={}) {
 const material = effectMaterial([PRELUDE+`varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
  EMIT+`varying vec2 vP;float px;float line(float d,float w){return clamp((w-abs(d))/px+.5,0.,1.);}float past(float d){return clamp(d/px+.5,0.,1.);}
  ${glsl}
  void main(){px=max(1e-4,.7*(length(dFdx(vP))+length(dFdy(vP))));vec4 c=draw(vP);emit(c.rgb,c.a);}`], {...uniforms, ...extra});
 material.precision = 'highp'; return effectMesh(new T.PlaneGeometry(2, 2), material, order);
}

// Solid instanced pieces, flat-shaded from screen derivatives so every facet is crisp.
// `finish` is GLSL: vec3 finish(vec3 N,vec3 V,vec3 tint), free to read vE (edge), vM and vL.
const FIELDS = 20, mat = new T.Matrix4(), quat = new T.Quaternion(), pos = new T.Vector3(), siz = new T.Vector3(), eul = new T.Euler();
export class Pieces {
 constructor(shape, finish, uniforms, {capacity, order=0, glass=false, extra={}, vertex=''}) {
  this.capacity = capacity; this.count = 0; this.data = new Float32Array(capacity*FIELDS);
  this.buffer = new T.InstancedInterleavedBuffer(this.data, FIELDS).setUsage(T.DynamicDrawUsage);
  const g = this.geometry = new T.InstancedBufferGeometry(); g.setIndex(shape.index); for (const n in shape.attributes) g.setAttribute(n, shape.attributes[n]);
  ['m0', 'm1', 'm2', 'iT', 'iM'].forEach((name, i) => g.setAttribute(name, new T.InterleavedBufferAttribute(this.buffer, 4, i*4)));
  const source = [PRELUDE+`attribute float edge;attribute vec4 m0,m1,m2,iT,iM;varying vec3 vW,vL;varying vec4 vT,vM;varying float vE;
   void main(){vec4 p=vec4(position,1.);vL=position;vT=iT;vM=iM;vE=edge;${vertex}vW=vec3(dot(m0,p),dot(m1,p),dot(m2,p));gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
   EMIT+STUDIO+`varying vec3 vW,vL;varying vec4 vT,vM;varying float vE;
   ${finish}
   void main(){vec3 N=cross(dFdx(vW),dFdy(vW));float l=dot(N,N);N=l>1e-20?N/sqrt(l):vec3(0.,1.,0.);vec3 V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;
    ${glass ? 'vec4 c=glass(N,V,vT.rgb);emit(c.rgb,c.a);' : 'emit(finish(N,V,vT.rgb),1.);'}}`];
  const u = {...uniforms, ...extra};
  this.material = glass ? effectMaterial(source, u) : new T.ShaderMaterial({vertexShader:source[0], fragmentShader:source[1], uniforms:u, side:T.DoubleSide});
  this.material.precision = 'highp';
  this.mesh = effectMesh(g, this.material, order);
 }
 begin() { this.count = 0; }
 // m: any Matrix4. rgb + glow, then up to four free numbers for the finish.
 put(m, rgb, glow=0, a=0, b=0, c=0, d=0) {
  if (this.count >= this.capacity) return;
  const e = m.elements, o = this.count++*FIELDS, t = this.data;
  for (let r = 0; r < 3; r++) { t[o+r*4] = e[r]; t[o+r*4+1] = e[r+4]; t[o+r*4+2] = e[r+8]; t[o+r*4+3] = e[r+12]; }
  t[o+12] = rgb[0]; t[o+13] = rgb[1]; t[o+14] = rgb[2]; t[o+15] = glow; t[o+16] = a; t[o+17] = b; t[o+18] = c; t[o+19] = d;
 }
 // Position, Euler turn (YXZ) and size, optionally inside a parent frame.
 at(x, y, z, rx, ry, rz, sx, sy, sz, parent=null) { mat.compose(pos.set(x, y, z), quat.setFromEuler(eul.set(rx, ry, rz, 'YXZ')), siz.set(sx, sy, sz)); if (parent) mat.premultiply(parent); return mat; }
 // Long axis (+y) pointed along a direction.
 aim(x, y, z, dx, dy, dz, sx, sy, sz, roll=0) {
  pos.set(dx, dy, dz).normalize(); quat.setFromUnitVectors(UP, pos); if (roll) quat.multiply(spin.setFromAxisAngle(UP, roll));
  return mat.compose(pos.set(x, y, z), quat, siz.set(sx, sy, sz));
 }
 flush() {
  this.mesh.visible = this.count > 0; this.geometry.instanceCount = this.count; if (!this.count) return;
  this.buffer.clearUpdateRanges(); this.buffer.addUpdateRange(0, this.count*FIELDS); this.buffer.needsUpdate = true;
 }
 dispose() { this.geometry.dispose(); this.material.dispose(); }
}
// A flat frame laid on the dish at x/z: leans with the bowl so a wide ring never dips into it.
export function lay(x, z, lift, turn, size, out) {
 const r = Math.hypot(x, z), s = surfaceSlope(r), k = r > 1e-4 ? 1/r : 0; tiltV.set(-x*k*s, 1, -z*k*s).normalize();
 return out.compose(pos.set(x, surfaceY(r)+lift+.02*size*size, z), quat.setFromUnitVectors(UP, tiltV).multiply(spin.setFromAxisAngle(UP, turn)), siz.set(size, size > .001 ? 1 : 0, size));
}
const tiltV = new T.Vector3();
// Several shapes welded into one, each placed by a matrix: heads, blades, feathers.
export function weld(parts) {
 const position = [], edge = [], index = []; let base = 0; const v = new T.Vector3();
 for (const [g, m] of parts) {
  const p = g.attributes.position, e = g.attributes.edge; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); position.push(v.x, v.y, v.z); edge.push(e.getX(i)); }
  for (let i = 0; i < g.index.count; i++) index.push(g.index.getX(i)+base); base += p.count; g.dispose();
 }
 return shape(position, edge, index);
}
export const place = (x, y, z, rx=0, ry=0, rz=0, sx=1, sy=sx, sz=sx) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz));
// A tapering horn: `bend` curls it along +x as it rises from 0 to 1.
export function claw(bend=.35, sides=5, rows=5, width=.2) {
 const position = [], edge = [], index = [];
 for (let j = 0; j <= rows; j++) { const t = j/rows, w = width*(1-t)**.8, x = bend*t*t; for (let i = 0; i <= sides; i++) { const a = i/sides*TAU; position.push(x+Math.cos(a)*w, t, Math.sin(a)*w*.8); edge.push(t*t); } }
 for (let j = 0; j < rows; j++) for (let i = 0; i < sides; i++) { const a = j*(sides+1)+i, b = a+sides+1; index.push(a, b, a+1, a+1, b, b+1); }
 return shape(position, edge, index);
}
const UP = new T.Vector3(0, 1, 0), spin = new T.Quaternion();

// --- shapes: position + `edge` (0 inside a face .. 1 on its rim) ------------
// Revolves [radius, height, edge] points; few segments give prisms, frames and gems.
export function lathe(profile, segs, {phase=0, closed=false}={}) {
 const position = [], edge = [], index = [], n = profile.length, rows = closed ? n : n-1;
 for (const [r, y, e=0] of profile) for (let i = 0; i <= segs; i++) { const a = phase+i/segs*TAU; position.push(Math.cos(a)*r, y, Math.sin(a)*r); edge.push(e); }
 for (let j = 0; j < rows; j++) for (let i = 0; i < segs; i++) { const a = j*(segs+1)+i, b = (j+1)%n*(segs+1)+i; index.push(a, b, a+1, a+1, b, b+1); }
 return shape(position, edge, index);
}
export function shape(position, edge, index) {
 const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(position, 3)); g.setAttribute('edge', new T.Float32BufferAttribute(edge, 1)); g.setIndex(index); return g;
}
// Hexagon frame of radius 1, lying flat: a bevelled bar with a bright inner lip.
export const hexFrame = (w=.09, h=.06) => lathe([[1-w, 0, 1], [1-w*.55, h, .5], [1+w*.35, h, 0], [1+w, 0, .35], [1+w*.35, -h, 0], [1-w*.55, -h, .5]], 6, {closed:true});
export const hexGem = (h=.16) => lathe([[0, h, 0], [.66, h, .15], [1, h*.25, 1], [1, -h*.25, 1], [.66, -h, .15], [0, -h, 0]], 6);

// --- one signature move -----------------------------------------------------
// Lives as long as the blade's special does, then lets go. `clock` is real time since the
// move began (so the cut-in plays at full speed in slow motion); everything it claims
// (protected, hit, reaching the rival) is read from the match.
export class Signature {
 constructor(fx, i, spec, colors) {
  const {uniforms} = fx, v = value => ({value});
  this.fx = fx; this.i = i; this.spec = spec; this.tier = fx.tier; this.group = new T.Group(); this.group.visible = false; this.parts = [];
  this.u = {noiseMap:uniforms.noiseMap, uTime:v(0), uAge:v(0), uFade:v(0), uAt:v(new T.Vector3()), uFoe:v(new T.Vector3()), uOther:v(new T.Vector3()), uHit:v(new T.Vector4(0, 0, 9, 0))};
  ['uA', 'uB', 'uC'].forEach((k, j) => { this.u[k] = v(new T.Vector3(...colors[j])); });
  this.strike = 0; this.active = false; this.on = false; this.clock = this.time = this.off = this.power = 0; this.origin = {x:0, z:0}; this.release = .55;
 }
 floor(glsl, options) { const mesh = floorPass(glsl, this.u, this.tier, options); this.group.add(mesh); this.parts.push({mesh, dispose:() => { mesh.geometry.dispose(); mesh.material.dispose(); }}); return mesh; }
 card(glsl, options) { const mesh = card(glsl, this.u, options); this.group.add(mesh); this.parts.push({mesh, dispose:() => { mesh.geometry.dispose(); mesh.material.dispose(); }}); return mesh; }
 solid(geometry, material, order=0) { const mesh = effectMesh(geometry, material, order); mesh.visible = true; this.group.add(mesh); this.parts.push({mesh, dispose:() => { geometry.dispose(); material.dispose(); }}); return mesh; }
 pieces(geometry, finish, options) { const p = new Pieces(geometry, finish, this.u, options); this.group.add(p.mesh); this.parts.push(p); return p; }
 start(kind) {
  const f = this.fx.fighters[this.i]; this.kind = kind; this.strike = strikeAt(this.spec, kind); this.active = this.on = true; this.clock = this.time = this.off = 0; this.power = 0; this.hitAge = 9; this.struck = null;
  this.rate = this.i && !this.fx.even ? this.spec.hold/this.spec.rival : 1; this.origin.x = f.pos.x; this.origin.z = f.pos.z; this.u.uHit.value.set(0, 0, 9, 0); this.begin?.();
 }
 stop() { this.active = this.on = false; this.struck = null; this.group.visible = false; this.power = 0; }
 // The real special is still running for this blade.
 running(b) { return b.specialTime > 0 && b.specialType === this.kind && !(this.kind === 'rush' && b.specialHit); }
 update(raw, live) {
  if (!this.active) return;
  const {fighters, motion} = this.fx, me = fighters[this.i], foe = fighters[1-this.i], still = !motion, on = live && this.running(me.blade);
  if (this.on && !on) this.on = false;
  this.still = still;
  if (still) { if (!on) return this.stop(); this.clock = this.spec.hold+.01; this.time = 0; this.power = 1; this.hitAge = 9; }
  else {
   this.clock += raw*this.rate; this.time += raw; this.hitAge += raw;
   if (!this.on) { this.off += raw; if (this.off >= this.release) return this.stop(); }
   this.power = this.on ? Math.min(1, this.clock/.25) : 1;
   if (this.struck && this.clock >= this.strike) this.flushHit();
  }
  const u = this.u, other = this.fx.signatures[1-this.i]; this.group.visible = true;
  this.gone = this.on ? 0 : clamp(this.off/this.release, 0, 1);
  u.uTime.value = this.time%600; u.uAge.value = this.clock; u.uFade.value = this.power*(1-this.gone); u.uAt.value.copy(me.pos); u.uFoe.value.copy(foe.pos);
  u.uHit.value.z = this.hitAge; u.uOther.value.set(foe.pos.x, foe.pos.z, other?.active ? other.power*(1-(other.gone || 0)) : 0);
  for (const p of this.parts) p.begin?.();
  this.frame(raw, me, foe);
  for (const p of this.parts) p.flush?.();
 }
 // A hit reported by the match. It is shown at `strike`, or at once if that has passed.
 hit(e) { if (this.clock < this.strike && this.fx.motion) this.struck = e; else this.impact(e); }
 flushHit() { if (this.struck) { const e = this.struck; this.struck = null; this.impact(e); this.fx.land(e); } }
 impact(e) { this.fx.genericImpact(e); }
 dispose() { this.group.removeFromParent(); for (const p of this.parts) p.dispose(); }
}
