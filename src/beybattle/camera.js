// The match director: one perspective camera, a follow view that reframes the
// action, and short scripted shots for the entrance, specials and finishes.
import * as T from 'three';
import {surfaceY} from './surface.js';
const {lerp, clamp, smoothstep, damp} = T.MathUtils;
const RIM_R = 6.7, RIM_TOP = 1.75, CENTRE = new T.Vector3();
const ease = t => t*t*(3-2*t);
const out = t => 1-(1-t)**3;

export const INTRO = {fly:2.3, player:1.9, rival:1.9, versus:1.25};
export const INTRO_TIME = INTRO.fly+INTRO.player+INTRO.rival+INTRO.versus;

export class Director {
 constructor(camera) {
  this.camera = camera;
  this.pos = new T.Vector3(0, 12, 14); this.look = new T.Vector3(); this.fov = 38;
  this.fromPos = new T.Vector3(); this.fromLook = new T.Vector3(); this.fromFov = 38;
  this.goalPos = new T.Vector3(); this.goalLook = new T.Vector3(); this.goalFov = 38;
  this.focus = new T.Vector3(); this.spread = 6.35; this.side = new T.Vector3(); this.dir = new T.Vector3();
  this.insets = {top:0, bottom:0}; this.band = {below:0, above:0};
  this.motion = true;
  this.above = false;   // two players at the two ends of one screen: look straight down, blade 0 nearest the bottom
  this.reset();
 }
 reset() { this.trauma = 0; this.punch = 0; this.slow = 0; this.slowScale = 1; this.hold = 0; this.clock = 0; this.spread = 6.35; this.focus.set(0, 0, 0); this.cut('follow'); }

 // --- time: hit-stop freezes briefly, slow motion stretches big moments
 get timeScale() { return !this.motion ? 1 : this.hold > 0 ? .04 : this.slow > 0 ? this.slowScale : 1; }
 hitStop(seconds) { if (this.motion) this.hold = Math.max(this.hold, seconds); }
 slowMotion(seconds, scale) { if (this.motion) { this.slow = seconds; this.slowScale = scale; } }
 shake(amount) { if (this.motion) { this.trauma = Math.min(1, this.trauma+amount); this.punch = Math.min(1, this.punch+amount*.7); } }

 // --- framing
 resize(width, height) {
  this.aspect = width/height; this.width = width; this.height = height;
  const {top, bottom} = this.insets, usable = Math.max(.4, 1-(top+bottom)/height);
  this.portrait = this.aspect < .8;
  this.baseFov = this.portrait ? 50 : this.aspect > 1.9 ? 34 : 38;
  this.elevation = this.above ? 1.32 : this.portrait ? .94 : .72;
  // Distance at which everything within r of the focus stays in the clear area.
  const v = Math.tan(this.baseFov*Math.PI/360), h = v*this.aspect;
  this.reachScale = r => Math.max(r/h, r*Math.sin(this.elevation)/(v*usable)+r*.54);
  this.close = Math.max(1, .95/this.aspect);
 }
 // Shift the picture so the dish sits between the scoreboard and the controls.
 applyInsets(weight=1) {
  const card = this.shot === 'signature' ? 1 : 0, y = (this.insets.bottom+this.band.below*card-this.insets.top-this.band.above*card)/2*weight;
  if (Math.abs(y) < 1) this.camera.clearViewOffset(); else this.camera.setViewOffset(this.width, this.height, 0, y, this.width, this.height);
 }

 // For the drawing alone: only the rows left after `top` and `bottom`, in the same place on screen. widen() puts the view back.
 narrow(top, bottom) { const v = this.camera.view, y = v?.enabled ? v.offsetY : 0; this.camera.setViewOffset(this.width, this.height, 0, y+top, this.width, this.height-top-bottom); }
 widen() { this.applyInsets(this.inset); this.camera.updateProjectionMatrix(); }
 // How far from the middle of the dish the picture reaches at height y, with room for a shake. Only for a camera above everything.
 reach() {
  const c = this.camera, {x, y, z} = this.pos; c.updateMatrixWorld();
  const rays = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => new T.Vector3(u*1.01, v*1.01, .5).unproject(c).sub(c.position));
  return at => Math.max(...rays.map(r => r.y < -.01 ? Math.hypot(x+r.x*(at-y)/r.y, z+r.z*(at-y)/r.y) : Infinity))+.3;
 }

 // Scripted shots stay over the open floor: move in and widen the lens instead
 // of backing into the stands or the scenery.
 keepInside(limit=10.4) {
  const p = this.goalPos, far = p.distanceTo(this.goalLook); if (Math.hypot(p.x, p.z) <= limit) return;
  for (let i = 0; i < 24 && Math.hypot(p.x, p.z) > limit; i++) p.lerp(this.goalLook, .04);
  this.goalFov = Math.min(68, 2*Math.atan(Math.tan(this.goalFov*Math.PI/360)*far/p.distanceTo(this.goalLook))*180/Math.PI);
 }

 // --- shots
 cut(name, data) { this.shot = name; this.data = data; this.t = 0; this.blend = 0; }
 play(name, data, blend=.6) {
  this.fromPos.copy(this.pos); this.fromLook.copy(this.look); this.fromFov = this.fov;
  this.shot = name; this.data = data; this.t = 0; this.blend = blend;
 }
 follow(blend=.9) { if (this.shot !== 'follow') this.play('follow', null, blend); }

 update(dt, fighters) {
  this.clock += dt; this.t += dt;
  if (this.hold > 0) this.hold -= dt; else if (this.slow > 0) this.slow -= dt;
  this.trauma = Math.max(0, this.trauma-dt*1.9); this.punch = Math.max(0, this.punch-dt*4);
  // Reduced motion: one still, wide view, at once, whatever was playing before.
  if (!this.motion) this.trauma = this.punch = this.hold = this.slow = 0;
  const still = !this.motion || this.above, shot = still ? 'follow' : this.shot;
  this.track(dt, fighters);
  this.inset = 1;
  this[shot+'Shot'](this.t, fighters);
  if (shot === 'special' || shot === 'signature' || shot === 'finish' || shot === 'lock') this.keepInside();
  const k = this.blend && !still ? ease(clamp(this.t/this.blend, 0, 1)) : 1;
  this.pos.lerpVectors(this.fromPos, this.goalPos, k); this.look.lerpVectors(this.fromLook, this.goalLook, k); this.fov = lerp(this.fromFov, this.goalFov, k);
  const c = this.camera, s = this.trauma*this.trauma, n = this.clock;
  c.position.copy(this.pos);
  if (s > 0) { c.position.x += Math.sin(n*61)*.22*s; c.position.y += Math.sin(n*73+1)*.18*s; }
  c.up.set(0, 1, 0); c.lookAt(this.look);
  if (s > 0) c.rotateZ(Math.sin(n*53+2)*.022*s);
  c.fov = this.fov-this.punch*2.2; this.applyInsets(this.inset); c.updateProjectionMatrix();
 }
 track(dt, fighters) {
  if (!this.motion || this.above) { this.focus.set(0, 0, 0); this.spread = 6.35; return; }
  if (!fighters) return;
  const [a, b] = fighters, pull = .62, rate = 2;
  this.focus.x = damp(this.focus.x, (a.pos.x+b.pos.x)/2*pull, rate, dt); this.focus.z = damp(this.focus.z, (a.pos.z+b.pos.z)/2*pull, rate, dt);
  const far = f => Math.hypot(f.pos.x-this.focus.x, f.pos.z-this.focus.z), want = clamp(Math.max(far(a), far(b))+1.25, 2.9, 6.35);
  this.spread = damp(this.spread, want, want > this.spread ? 3.5 : 1, dt);
 }
 followShot() {
  const d = this.reachScale(this.spread), yaw = this.above ? -Math.PI/2 : this.motion ? Math.sin(this.clock*.16)*.13 : 0, e = this.elevation;
  this.goalLook.set(this.focus.x, .25, this.focus.z);
  this.goalPos.set(this.focus.x*.8+Math.sin(yaw)*Math.cos(e)*d, .25+Math.sin(e)*d, this.focus.z+Math.cos(yaw)*Math.cos(e)*d);
  this.goalFov = this.baseFov;
 }
 // Both blades hang from their launchers over the dish.
 launchShot(t) {
  const d = Math.max(12.4, 5.6/(Math.tan(this.baseFov*Math.PI/360)*this.aspect)), sway = Math.sin(t*.7)*.05;
  this.goalPos.set(Math.sin(sway)*d, 2.4+d*(this.portrait ? .42 : .17), Math.cos(sway)*d*.96);
  this.goalLook.set(0, 2.05, 0); this.goalFov = this.baseFov;
 }
 // Low angle in front of the user, so its spirit rises against the arena.
 specialShot(t, fighters) {
  const f = fighters[this.data.i], foe = fighters[1-this.data.i], {dir, side} = this;
  if (t === this.t && !this.data.set) {
   this.data.set = true;
   dir.subVectors(foe.pos, f.pos).setY(0); if (dir.lengthSq() < .01) dir.set(1, 0, 0); dir.normalize();
   side.set(-dir.z, 0, dir.x); if (side.z < 0) side.negate();
  }
  const k = this.close, turn = lerp(-.3, .25, clamp(t/1.8, 0, 1));
  const ahead = 6.2*k, across = (7.2+turn*2)*k;
  this.goalPos.copy(f.pos).addScaledVector(dir, ahead*(1-turn)).addScaledVector(side, across); this.goalPos.y = 3.1+turn;
  this.goalLook.copy(f.pos).addScaledVector(dir, 1.1); this.goalLook.y = f.pos.y+2;
  this.goalFov = 40; this.inset = 1;
 }
 // A signature move brings its own keys: what to look at, how much of it to keep in
 // view and from where. Distance follows from the free part of the screen, so the
 // same script frames a phone held upright, an iPad and a wide monitor.
 signatureShot(t, fighters) {
  const {i, shots, rate} = this.data, self = fighters[i].pos, foe = fighters[1-i].pos, c = t*rate, {dir} = this;
  if (!this.data.set) {
   this.data.set = true; dir.subVectors(foe, self).setY(0); if (dir.lengthSq() < .01) dir.set(1, 0, 0);
   this.data.base = Math.atan2(dir.x, dir.z); this.data.hand = Math.sin(this.data.base) > 0 ? -1 : 1;   // swing past the player's side of the dish
  }
  let n = 0; while (n < shots.length-2 && c >= shots[n+1].at) n++;
  const a = shots[n], b = shots[Math.min(n+1, shots.length-1)], k = ease(clamp((c-a.at)/Math.max(.01, b.at-a.at), 0, 1)), mid = this.side.addVectors(self, foe).multiplyScalar(.5), spot = on => on === 'foe' ? foe : on === 'mid' ? mid : on === 'centre' ? CENTRE : self;
  const r = lerp(a.r, b.r, k), pitch = lerp(a.pitch, b.pitch, k), yaw = this.data.base+this.data.hand*lerp(a.yaw, b.yaw, k);
  this.goalLook.lerpVectors(spot(a.on), spot(b.on), k); this.goalLook.y += lerp(a.y, b.y, k); this.goalFov = this.portrait ? 50 : 40;
  const free = clamp(1-(this.insets.top+this.insets.bottom+this.band.below+this.band.above)/this.height, .3, 1), v = Math.tan(this.goalFov*Math.PI/360), d = r/Math.min(Math.sin(Math.atan(v*free)), Math.sin(Math.atan(v*this.aspect)));
  // The rival often stands nearer the lens than the caster. If it would slip under the name
  // card, back off and aim lower until both blades are clear.
  const cp = Math.cos(pitch), sp = Math.sin(pitch), dx = foe.x-this.goalLook.x, dy = foe.y-.25-this.goalLook.y, dz = foe.z-this.goalLook.z, near = dx*Math.sin(yaw)+dz*Math.cos(yaw)+.75, depth = d-near*cp-dy*sp, edge = v*free;
  const across = Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1, depth)/(v*this.aspect), seen = clamp((1.25-across)/.3, 0, 1)*ease(clamp((c-.2)/.4, 0, 1));
  const over = clamp((near*sp-dy*cp)/Math.max(1, depth)/edge*1.04-1, 0, .7)*seen, D = d*(1+over*.45);
  this.goalLook.y -= over*.55*edge*D;
  this.goalPos.set(this.goalLook.x+Math.sin(yaw)*cp*D, this.goalLook.y+sp*D, this.goalLook.z+Math.cos(yaw)*cp*D); this.inset = 1;
  // Look over the raised rim of the dish, never at the back of it.
  const p = this.goalPos, lx = this.goalLook.x, lz = this.goalLook.z, ox = p.x-lx, oz = p.z-lz, A = ox*ox+oz*oz, B = lx*ox+lz*oz, reach = (Math.sqrt(Math.max(0, B*B-A*(lx*lx+lz*lz-RIM_R*RIM_R)))-B)/Math.max(.01, A), floor = surfaceY(Math.min(6, Math.hypot(lx, lz)));
  if (reach > .05 && reach < 1) p.y = Math.max(p.y, floor+(RIM_TOP-floor)/reach);
 }
 lockShot(t, [p, q]) {
  // The locked blades slide toward the middle: go with them, so the rings stay on them.
  const x = (p.pos.x+q.pos.x)/2, z = (p.pos.z+q.pos.z)/2, a = .3+t*.35, d = 4.7*this.close;
  // High enough that both blades stay visible while they circle.
  this.goalPos.set(x+Math.sin(a)*d, 4.5*this.close-.3*t, z+Math.cos(a)*d); this.goalLook.set(x, surfaceY(Math.hypot(x, z))+.35, z); this.goalFov = 40-t*2; this.inset = 1;
 }
 // Stay with the beaten blade, then swing to the winner.
 finishShot(t, fighters) {
  const {winner, loser, x, z} = this.data, first = loser === null || t < 1.25, k = first ? 0 : ease(clamp((t-1.25)/.8, 0, 1));
  const w = winner === null ? null : fighters[winner].pos, px = w ? lerp(x, w.x, k) : x, pz = w ? lerp(z, w.z, k) : z, a = .5-t*.22, d = lerp(6.2, 4.4, k)*this.close;
  this.goalPos.set(px*.75+Math.sin(a)*d, lerp(3.2, 2.3, k)+surfaceY(Math.hypot(px, pz)), pz*.75+Math.cos(a)*d);
  this.goalLook.set(px, surfaceY(Math.hypot(px, pz))+.45, pz); this.goalFov = 38; this.inset = .4;
 }
 // Winner on show beside (or above) the results card.
 victoryShot(t) {
  const a = .4+t*.12, d = 4.7*Math.max(1, .75/this.aspect);
  this.goalPos.set(Math.sin(a)*d, 2.35, Math.cos(a)*d); this.goalLook.set(0, .5, 0); this.goalFov = 36; this.inset = 1;
  if (!this.portrait) {
   // Slide the subject to the left half; the card owns the right.
   this.side.set(Math.cos(a), 0, -Math.sin(a)); this.goalLook.addScaledVector(this.side, 1.15); this.goalPos.addScaledVector(this.side, 1.15);
  }
 }
 // Entrance: crane over the crowd, one hero close-up each, then face-off.
 introShot(t) {
  const {heroes} = this.data; let u = t;
  if (u < INTRO.fly) {
   const k = u/INTRO.fly, e = out(k), a = lerp(1.25, .12, e), r = lerp(33, 14.5, e);
   this.goalPos.set(Math.sin(a)*r, lerp(16.5, 5.4, ease(k)), Math.cos(a)*r); this.goalLook.set(0, lerp(3.5, 1.2, k), 0); this.goalFov = lerp(50, 40, k); this.inset = 0; return;
  }
  u -= INTRO.fly;
  for (const i of [0, 1]) {
   const span = i ? INTRO.rival : INTRO.player;
   if (u < span) {
    const k = u/span, s = i ? -1 : 1, a = s*(lerp(-.75, .35, out(k))), d = lerp(5.2, 4.3, out(k))*Math.max(1, .7/this.aspect), h = heroes[i], off = this.portrait ? 0 : -s*1.25;
    this.goalPos.set(h.x+Math.sin(a)*d, h.y+lerp(-.5, .55, ease(k)), h.z+Math.cos(a)*d);
    // Leave room for the name card on the outer side of the frame.
    this.side.set(Math.cos(a), 0, -Math.sin(a));
    this.goalLook.set(h.x, h.y+.5, h.z).addScaledVector(this.side, off); this.goalPos.addScaledVector(this.side, off);
    if (this.portrait) this.goalLook.y -= .5;
    this.goalFov = 38; this.inset = 0; return;
   }
   u -= span;
  }
  const k = clamp(u/INTRO.versus, 0, 1), d = lerp(12.5, 10.8, out(k))*clamp(1.25/this.aspect, 1, 1.35);
  this.goalPos.set(0, 2.9, d); this.goalLook.set(0, 1.75, 0); this.goalFov = 40; this.inset = 0;
 }
}
