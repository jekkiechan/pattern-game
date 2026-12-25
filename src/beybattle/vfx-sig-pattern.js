// THE PATTERN · Pattern Recognition. The whole dish turns into a tessellated lattice that
// lights the rival's path, a living hexagon mandala rises behind him, then folds down
// into a shield of interlocking rings. Struck crystals fly back at the attacker.
import * as T from 'three';
import {Signature, TAU, clamp, lerp, hash, out3, inOut, back, span, hexFrame, hexGem, lathe, lay} from './vfx-sig-kit.js';
import {SPRITE, WALL} from './vfx-shaders.js';
import {ENERGY} from './vfx-particles.js';

const PEARL = [1, .9, .84], VIOLET = [.42, .2, 1], CHAMPAGNE = [1, .62, .24];
const SCALE = 1.62, W = 64, H = 32;   // lattice cells per unit; cell memory texture

const LATTICE = `
uniform sampler2D uCells;uniform float uFront,uGone,uCalm;uniform vec2 uFrom;
float hexd(vec2 p){p=abs(p);return max(p.x,dot(p,vec2(.5,.8660254)));}
vec4 lay(vec2 p,float r){
 vec4 h=hexCell(p*${SCALE});vec2 g=h.xy,id=h.zw;px*=${SCALE};
 vec4 mem=texture2D(uCells,(vec2(floor(id.x*2.+32.5),floor(id.y/.8660254+16.5))+.5)/vec2(${W}.,${H}.));
 vec2 c=id/${SCALE};float d=length(c-uFrom),lit=uFront-d,grow=sstep(0.,1.1,lit)*sstep(-.6,.5,12.5*(1.-uGone)-length(c-uAt.xz));
 float rnd=hash2(id*1.7),wall=hexWall(g),len=length(g);
 // Tumbling blocks: three shaded faces per cell make the floor read as stacked cubes.
 float a=mod(atan(g.y,g.x)-.5235988+TAU,2.0943951),face=floor(mod(atan(g.y,g.x)-.5235988+TAU,TAU)/2.0943951);
 float spoke=len*min(sin(min(a,1.5707963)),sin(min(2.0943951-a,1.5707963)));
 float tone=face<.5?.2:face<1.5?1.:.5;
 float open_=.5*(1.-grow),inside=past(wall-open_-.012);
 float rim=line(wall-open_-.035,.017)+line(wall-.155,.006)*grow,ribs=line(spoke,.007)*step(.035,wall);
 vec2 q=p-uAt.xz;float hd=hexd(q);
 float ring=exp(-abs(fract(hd*.30-uTime*.42)-.5)*13.)*sstep(5.5,.8,hd);          // hexagon pulses roll out from him
 float swell=.5+.5*sin(uTime*1.6+rnd*TAU),gem=sstep(.93,1.,rnd)*swell;
 vec3 hue=prism(d*.075+rnd*.10-uTime*.07+face*.05),pearl=mix(vec3(1.,.9,.84),hue,.38);
 rim*=uCalm;ribs*=uCalm;
 vec3 col=mix(vec3(.010,.006,.045),vec3(.075,.035,.20),tone)*(.75+.5*rnd);
 col+=uB*tone*(.05+.30*ring)+hue*gem*(.10+.25*tone);
 col+=pearl*(rim*(.50+1.25*ring)+ribs*(.16+.5*ring));
 // The rival's own path stays lit in gold; the cells he is heading for show an outline first.
 float trail=mem.r,next=mem.g,hit=mem.b;
 col+=uC*(trail*(.30+.95*tone)+rim*trail*1.6);
 col+=vec3(.35,.95,1.)*next*(line(wall-.10,.035)*1.5+line(wall-.27,.02)*1.2+past(.12-hexd(g))*1.1);
 col+=mix(prism(d*.2+uTime*.5),vec3(1.),.35)*hit*(tone*1.7+rim*1.8);
 float edge=exp(-max(lit,0.)*1.7)*step(0.,lit);                                         // the running front, split like light through glass
 col+=prism(lit*.36+.05)*edge*(.55+tone*.8)*1.25+HOT*exp(-abs(lit-.18)*7.)*rim*1.6;
 return vec4(col*inside*grow+uB*exp(-max(-lit,0.)*2.2)*step(lit,0.)*.35,.93*inside*grow);
}`;

// Mother-of-pearl over metal: colour slides with the angle, edges burn.
const FINISH = `vec3 finish(vec3 N,vec3 V,vec3 tint){vec3 R=reflect(-V,N);float nv=clamp(dot(N,V),0.,1.),f=pow(inv(nv),2.5);
 vec3 film=prism(nv*.85+vW.y*.10+vM.x+uTime*.05),base=mix(tint,film,vM.y);
 vec3 c=base*(.16+.5*studio(R))+studio(R)*(.16+.35*f)*mix(vec3(1.),film,.6)+film*f*.55;
 c+=mix(tint,vec3(1.),.25)*sstep(.55,1.,vE)*(.5+vT.w*2.2)+mix(film,vec3(1.),.5)*vT.w*(.55+.7*nv);
 return c;}`;

const parent = new T.Matrix4(), other = new T.Matrix4(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), p0 = new T.Vector3(), p1 = new T.Vector3(), s0 = new T.Vector3(), s1 = new T.Vector3(), eul = new T.Euler(), v = new T.Vector3();
const halo = new T.Matrix4(), aura = new T.Matrix4();

export class PatternSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [PEARL, VIOLET, CHAMPAGNE]);
  this.cells = new Uint8Array(W*H*4); this.heat = new Float32Array(W*H*3);
  this.map = new T.DataTexture(this.cells, W, H); this.map.magFilter = this.map.minFilter = T.NearestFilter; this.map.needsUpdate = true; this.parts.push({dispose:() => this.map.dispose()});
  this.f = {uCells:{value:this.map}, uFront:{value:0}, uGone:{value:0}, uCalm:{value:1}, uFrom:{value:new T.Vector2()}};
  this.floor(LATTICE, {extra:this.f});
  this.frames = this.pieces(hexFrame(.055, .035), FINISH, {capacity:20});
  this.gems = this.pieces(hexGem(.2), FINISH, {capacity:26});
  this.rays = this.pieces(lathe([[0, 1, 1], [.16, .12, 0], [.1, -.2, .5], [0, -.42, 1]], 4), FINISH, {capacity:40});
  this.release = .8;
 }
 begin() { this.heat.fill(0); this.jolt = 0; this.kick = 0; this.lances = 9; this.slam = this.lit = false; this.sparks = 0; this.face = 0; this.f.uFrom.value.set(this.origin.x, this.origin.z); }
 // Marks the lattice cell under a point. The shader finds cells the same way.
 mark(x, z, channel, amount) {
  const u = x*SCALE, w = z*SCALE, k = 1.7320508, ax = Math.floor(u)+.5, az = (Math.floor(w/k)+.5)*k, bx = Math.floor(u-.5)+1, bz = (Math.floor((w-k/2)/k)+1)*k;
  const near = (u-ax)**2+(w-az)**2 < (u-bx)**2+(w-bz)**2, i = Math.round((near ? ax : bx)*2)+32, j = Math.round((near ? az : bz)/.8660254)+16;
  if (i < 0 || j < 0 || i >= W || j >= H) return; const o = (j*W+i)*3+channel; this.heat[o] = Math.max(this.heat[o], amount);
 }
 // Remembers where the rival has been and lights the cells it is heading for.
 remember(raw, foe) {
  const h = this.heat, slow = Math.exp(-raw*.75), quick = Math.exp(-raw*7), flash = Math.exp(-raw*3.4);
  for (let i = 0; i < h.length; i += 3) { h[i] *= slow; h[i+1] *= quick; h[i+2] *= flash; }
  if (this.on && this.clock > .9) {
   this.mark(foe.pos.x, foe.pos.z, 0, 1);
   const speed = Math.hypot(foe.vel.x, foe.vel.z), reach = Math.min(3.6, speed*.7);
   if (speed > .5) for (let s = .6; s < reach; s += .3) this.mark(foe.pos.x+foe.vel.x/speed*s, foe.pos.z+foe.vel.z/speed*s, 1, 1-s/(reach+.6));
  }
  for (let i = 0, o = 0; i < h.length; i += 3, o += 4) { this.cells[o] = h[i]*255; this.cells[o+1] = h[i+1]*255; this.cells[o+2] = h[i+2]*255; }
  this.map.needsUpdate = true;
 }
 // Blends two poses of one piece: part of the halo, then part of the shield.
 blend(layer, k, rgb, glow, a, b) { halo.decompose(p0, q0, s0); aura.decompose(p1, q1, s1); v.lerpVectors(p0, p1, k); v.y += Math.sin(k*Math.PI)*.9; layer.put(other.compose(v, q0.slerp(q1, k), s0.lerp(s1, k)), rgb, glow, a, b); }
 frame(raw, me, foe) {
  const {clock:c, time:t, tier} = this, {pos} = me, cam = this.fx.camera.position, fade = 1-this.gone, still = this.still;
  this.f.uFront.value = still ? 20 : 15.5*(1-(1-span(c, .32, 1.95))**1.7); this.f.uGone.value = still ? 0 : inOut(this.gone*.9);
  this.f.uCalm.value = still ? .5 : lerp(1, .5, inOut(span(c, 2, 2.9)));   // quieter once the fight is on, so both blades stay easy to follow
  this.remember(raw, foe);
  this.jolt = Math.max(0, this.jolt-raw*2.2); this.kick += raw*(1+this.jolt*7); this.lances += raw;
  const spin = still ? .4 : this.kick, fold = still ? 1 : inOut(span(c, 1.62, 2.12)), y = pos.y, yaw = Math.atan2(cam.x-pos.x, cam.z-pos.z), R = tier ? 1 : .96;
  if (fold < 1 || this.yaw === undefined) this.yaw = yaw;
  if (fold > .9 && !this.slam && !still) { this.slam = true; this.onSlam(pos); }
  // Upright behind him, turned to the lens.
  parent.compose(v.set(pos.x-Math.sin(this.yaw)*1.5, y+2.5, pos.z-Math.cos(this.yaw)*1.5), q0.setFromEuler(eul.set(0, this.yaw, 0)), s0.setScalar(R));
  const grow = (at, wide=3.2) => { const k = still ? 1 : back(span(c, at, at+.42), 1.25); return {k, far:1+(1-k)*wide}; };
  const breathe = 1+.02*Math.sin(t*3), hot = .5*Math.exp(-Math.max(0, c-1.2)*2.4)*inOut(span(c, .95, 1.2));
  // Three great rings: halo rims that become a gyroscope around the blade.
  for (let j = 0; j < 3; j++) {
   const {k, far} = grow(.42+j*.14, 1.6), r = [2.25, 3.05, 3.75][j]*k*far*breathe, dir = j%2 ? -1 : 1, w = [1.32, 1.62, 2.75][j]*(1+.05*this.jolt)*(j < 2 ? fade**.4 : 1+this.gone*.8);
   if (k <= .01) continue;
   halo.copy(this.frames.at(0, 0, -.12*j, Math.PI/2, 0, 0, r, 1.4, r, parent)); halo.multiply(other.makeRotationY(dir*spin*(.22+.1*j)+j*TAU/12));
   if (j < 2) aura.copy(this.frames.at(pos.x, y+.55, pos.z, j ? 1.12 : -.98, spin*(j ? -1.5 : 1.9), 0, w*fade, 1.5, w*fade)).multiply(other.makeRotationY(spin*(j ? .7 : -.9)));
   else lay(pos.x, pos.z, .1, -spin*.45, w*fade, aura);
   this.blend(this.frames, fold, j === 1 ? VIOLET : j ? PEARL : CHAMPAGNE, (.28+hot*.5)*(1-fold*.45)+this.jolt*.22, j*.21, j === 1 ? .35 : .55);
  }
  // Six interlocked hexagons with a crystal in each: the tessellation that shields him.
  for (let j = 0; j < 6; j++) {
   const {k, far} = grow(.62+j*.05), a = j*TAU/6+spin*.22, r = 2.72*far, bob = still ? 0 : Math.sin(t*3+j*1.05)*.05, on = Math.max(0, 1-Math.abs(Math.atan2(Math.sin(this.face-j*TAU/6), Math.cos(this.face-j*TAU/6)))/1.1)*this.jolt;
   if (k <= .01) continue;
   halo.copy(this.frames.at(Math.cos(a)*r, Math.sin(a)*r, j%2 ? .13 : -.1, Math.PI/2, 0, 0, 1.12*k, 1.5, 1.12*k, parent)).multiply(other.makeRotationY(-spin*.5));
   const b = j*TAU/6+(still ? 0 : spin*1.15), rr = (1.42+.5*this.gone+on*.12)*(1+.04*Math.sin(t*2+j)), px = pos.x+Math.cos(b)*rr, pz = pos.z+Math.sin(b)*rr;
   aura.copy(this.frames.at(px, y+.62+bob, pz, Math.PI/2-.16, Math.PI/2-b, 0, .5*fade, .7, .5*fade)).multiply(other.makeRotationY(TAU/12));
   this.blend(this.frames, fold, j%2 ? CHAMPAGNE : PEARL, .3+hot*.6+on*.8, .1+j*.08, .7);
   halo.copy(this.gems.at(Math.cos(a)*r, Math.sin(a)*r, .1, Math.PI/2, 0, 0, .52*k, .9, .52*k, parent)).multiply(other.makeRotationY(spin*.8));
   aura.copy(this.gems.at(px, y+.62+bob, pz, Math.PI/2-.16, Math.PI/2-b, 0, .36*fade, .32, .36*fade)).multiply(other.makeRotationY(TAU/12));
   this.blend(this.gems, fold, VIOLET, .16+hot*.8+on*.9, j*.166, .75);
  }
  // Outer crown: small crystals and rays, opening like a snowflake. They settle on the floor as a compass.
  const crown = tier ? 12 : 6;
  for (let j = 0; j < crown; j++) {
   const {k, far} = grow(.86+j*.022, 1.2), a = j*TAU/crown-spin*.12+TAU/24, big = j%2 === 0; if (k <= .01) continue;
   halo.copy(this.gems.at(Math.cos(a)*3.72*far, Math.sin(a)*3.72*far, .08, Math.PI/2, 0, 0, (big ? .34 : .2)*k, .6, (big ? .34 : .2)*k, parent));
   const b = a+spin*.55, r = 2.42+this.gone; aura.copy(this.gems.at(pos.x+Math.cos(b)*r, y+.2, pos.z+Math.sin(b)*r, 0, -b, 0, (big ? .2 : .11)*fade, .35, (big ? .2 : .11)*fade));
   this.blend(this.gems, fold, big ? CHAMPAGNE : PEARL, .3+hot, j*.083, .7);
   const l = (big ? 1.35 : .8)*k; halo.copy(this.rays.aim(Math.cos(a)*(4.1+far-1), Math.sin(a)*(4.1+far-1), 0, Math.cos(a), Math.sin(a), 0, .8, l, .8)).premultiply(parent);
   aura.copy(this.rays.aim(pos.x+Math.cos(b)*(r+.35), y+.16, pos.z+Math.sin(b)*(r+.35), Math.cos(b), .06, Math.sin(b), .5*fade, (big ? .62 : .32)*fade, .5*fade));
   this.blend(this.rays, fold, big ? PEARL : VIOLET, .35+hot, j*.083, .6);
  }
  // Struck: crystal lances leave the shield for the attacker.
  if (this.lances < .34 && this.target) {
   const k = this.lances/.34, n = tier ? 9 : 5;
   for (let j = 0; j < n; j++) {
    const u = clamp(k*1.5-j/n*.5, 0, 1); if (u <= 0 || u >= 1) continue;
    const side = (hash(j+3)-.5)*1.7*Math.sin(u*Math.PI), x0 = this.source.x, z0 = this.source.z, dx = this.target.x-x0, dz = this.target.z-z0, L = Math.hypot(dx, dz) || 1;
    this.rays.put(this.rays.aim(x0+dx*u-dz/L*side, y+.5+Math.sin(u*Math.PI)*(.3+hash(j)*.7), z0+dz*u+dx/L*side, dx, .1, dz, 1.1, .95, 1.1), j%3 ? PEARL : CHAMPAGNE, .4, j*.11, .75);
   }
  }
  if (!still) this.glints(raw, pos, fold);
 }
 // Motes of split light: drawn in while the halo builds, drifting up afterwards.
 glints(raw, pos, fold) {
  this.sparks += raw*(fold < 1 ? 46 : 14)*(.4+.6*this.fx.scale)*(this.on ? 1 : 0);
  for (; this.sparks >= 1; this.sparks--) {
   const a = Math.random()*TAU, r = fold < 1 ? 1+Math.random()*4 : .8+Math.random()*2, h = fold < 1 ? Math.random()*5 : .1, hue = Math.random(), rgb = [.5+.5*Math.cos(TAU*hue), .5+.5*Math.cos(TAU*(hue+.33)), .5+.5*Math.cos(TAU*(hue+.67))];
   this.fx.sparks.emit(ENERGY, pos.x+Math.cos(a)*r, pos.y+h, pos.z+Math.sin(a)*r, 0, 1.4+Math.random()*2, 0, .5+Math.random()*.6, .03, rgb.map(n => .25+n*.75), 0);
  }
  if (this.clock > .3 && !this.lit) { this.lit = true; this.fx.light(1, pos.x, pos.y+2, pos.z, PEARL, 60, 1.6); }
 }
 onSlam(pos) {
  const {fx} = this; fx.ring(pos.x, pos.z, CHAMPAGNE, .6, 6, .8, 1.3); fx.ring(pos.x, pos.z, VIOLET, .4, 4.4, .7, 1, .08); fx.shake(.5); fx.light(1, pos.x, pos.y+1.5, pos.z, PEARL, 70, .5);
  fx.chips(SPRITE.HEXCHIP, pos.x, pos.y+.4, pos.z, 14, PEARL, .16, 6);
  for (let a = 0; a < 24; a++) this.mark(pos.x+Math.cos(a/24*TAU)*1.6, pos.z+Math.sin(a/24*TAU)*1.6, 2, .9);
 }
 impact(e) {
  const {fx} = this, me = fx.fighters[this.i].pos, dx = e.x-me.x, dz = e.z-me.z, d = Math.hypot(dx, dz) || 1, quick = this.hitAge < .36; this.hitAge = 0;
  this.face = Math.atan2(dz, dx)-(this.kick || 0)*1.15; this.jolt = 1; this.source = {x:me.x+dx/d*.9, z:me.z+dz/d*.9}; this.target = {x:e.x, z:e.z}; if (quick) return;   // never more than three bursts a second
  this.lances = 0; const reach = Math.min(5, d+1.2);
  for (let s = .5; s < reach; s += .25) for (let w = -1; w <= 1; w++) this.mark(me.x+dx/d*s-dz/d*w*.32*s, me.z+dz/d*s+dx/d*w*.32*s, 2, 1.1-s/reach*.5);
  const y = me.y+.55; fx.chips(SPRITE.HEXCHIP, me.x+dx/d*1.1, y, me.z+dz/d*1.1, 12, PEARL, .2, 5); fx.jet(ENERGY, me.x+dx/d, y, me.z+dz/d, dx/d, dz/d, .5, 50, 17, 3, .4, CHAMPAGNE, .03); fx.light(0, e.x, y+.8, e.z, PEARL, 26, .3);
  fx.ring(e.x, e.z, CHAMPAGNE, .3, 2.8, .45, 1.1, .1); fx.ring(e.x, e.z, VIOLET, .2, 3.8, .6, .9, .16); fx.chips(SPRITE.SHARD, e.x, y, e.z, 14, PEARL, .22, 6);
 }
}
