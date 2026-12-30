// Spirit avatars: the giant creature that rises out of a blade on its special.
// createBeast(cfg,{tier}) -> {group, update(dt,t,motion), dispose(), height}
import * as T from 'three';
import {Kit, clamp, smooth} from './beast-kit.js';
import {spiritMaterials, palette, fxGeometry, dropNoise, MAX_BONES} from './beast-shader.js';
import * as animals from './beast-animals.js';
import * as monsters from './beast-monsters.js';
import * as arms from './beast-arms.js';
import * as gods from './beast-gods.js';

const {wolf, lion, bison, pegasus, unicorn, phoenix} = animals, {dragon, serpent, kraken, dino, shark, shell} = monsters;
const {sword, shield, scythe, arrow, chain, titan, meteor, eye, unknown} = arms, {pattern, emperor, bigbang, orion, cerberus, nemesis, obsidian, tar} = gods;
// Blades that share an emblem with lesser ones but have a spirit of their own.
const OWN = {22:bigbang, 26:obsidian, 30:emperor};
const MOTIFS = {wolf, cerberus, lion, bison, pegasus, unicorn, phoenix, dragon, serpent, kraken, dino, shark, shell, sword, shield, scythe, arrow, chain, titan, nemesis, orion, meteor, eye, pattern, tar, unknown};
const QUALITY = [.55, .8, 1];
// The densest sculpts model slightly coarser so every creature draws under 30k triangles.
const DENSITY = {bison:.9, cerberus:.85, pegasus:.92, shell:.92, dragon:.95, lion:.95};
// Bone names are spelled out once, so posing never builds strings per frame.
const HEADS = ['', 'A', 'B'].map((n, i) => ({head:'head'+n, jaw:'jaw'+n, earL:'earL'+n, earR:'earR'+n, phase:i*1.9}));
const WINGS = [{wing:'wingL', tip:'tipL', k:1}, {wing:'wingR', tip:'tipR', k:-1}];

// Shared body language. Each creature names its bones; whatever exists moves.
function perform(rig, s, d) {
 const {time, windup, roar, lunge, rise} = s, breathe = Math.sin(time*2.6), shake = roar*Math.sin(time*46)*.022;
 rig.turn('chest', breathe*.025-windup*.12+roar*.1+lunge*.22, Math.sin(time*1.3)*.05, 0);
 rig.turn('neck', breathe*.03-windup*.16+roar*.12, Math.sin(time*1.1)*.06, 0);
 for (const {head, jaw, earL, earR, phase:p} of HEADS) {
  rig.turn(head, Math.sin(time*2.1+p)*.04-windup*.34-roar*(d.lift ?? .16)+lunge*.1, Math.sin(time*1.5+p)*.1*(1-roar)+shake, Math.sin(time*1.2+p)*.05+shake);
  rig.turn(jaw, .1+(d.jaw ?? .6)*Math.max(roar, windup*.25, lunge*.8), 0, 0);
  rig.turn(earL, -.25*roar, 0, -.2*roar); rig.turn(earR, -.25*roar, 0, .2*roar);
 }
 const reach = Math.max(roar*.5, lunge);
 rig.turn('armL', -reach*.38-windup*.5+Math.sin(time*2.3)*.06, reach*.12, 0);
 rig.turn('armR', -reach*.55-windup*.2+Math.sin(time*2.3+2)*.06, -reach*.12, 0);
 const flap = d.flap ?? .42, beat = Math.sin(time*(d.beat ?? 6.5)), fold = (1-rise)*1.1;
 for (const {wing, tip, k} of WINGS) {
  rig.turn(wing, 0, k*(lunge*.55+roar*.08), k*(beat*flap*(1-roar*.55)+roar*.2-fold));
  rig.turn(tip, 0, k*lunge*.3, k*(Math.sin(time*(d.beat ?? 6.5)-1)*flap*.8*(1-roar*.5)-fold*.6));
 }
 rig.turn('tail', Math.sin(time*2.2)*.08, Math.sin(time*1.7)*.16, 0);
 d.pose?.(rig, s);
}

export class Rig {
 constructor(bones, out) {
  this.out = out; this.index = new Map(bones.map((b, i) => [b.name, i]));
  this.bones = bones.map(b => ({parent:b.parent, p:b.p, r:new T.Euler(), o:new T.Vector3(), s:1}));
  this.q = new T.Quaternion(); this.a = new T.Vector3(); this.k = new T.Vector3(); this.m = new T.Matrix4();
 }
 reset() { for (const b of this.bones) { b.r.set(0, 0, 0); b.o.set(0, 0, 0); b.s = 1; } }
 turn(name, x, y, z) { const b = this.bones[this.index.get(name)]; if (b) { b.r.x += x; b.r.y += y; b.r.z += z; } }
 move(name, x, y, z) { this.bones[this.index.get(name)]?.o.add(this.a.set(x, y, z)); }
 size(name, k) { const b = this.bones[this.index.get(name)]; if (b) b.s *= k; }
 solve() {
  for (let i = 0; i < this.bones.length; i++) {
   const b = this.bones[i], m = this.out[i].compose(this.a.copy(b.p).add(b.o), this.q.setFromEuler(b.r), this.k.setScalar(b.s));
   m.multiply(this.m.makeTranslation(-b.p.x, -b.p.y, -b.p.z));
   if (b.parent >= 0) m.premultiply(this.out[b.parent]);
  }
 }
}

export function createBeast(cfg, {tier=2}={}) {
 const pal = palette(cfg), kit = new Kit(pal, (QUALITY[tier] ?? 1)*(DENSITY[cfg.motif] ?? 1)), def = (OWN[cfg.id] || MOTIFS[cfg.motif] || MOTIFS.unknown)(kit, cfg);
 if (kit.bones.length > MAX_BONES) throw new Error(`${cfg.motif}: ${kit.bones.length} bones`);
 const group = new T.Group(), body = new T.Group(), geometry = kit.geometry(), fx = fxGeometry(tier > 1 ? 1 : .6);
 const mats = spiritMaterials(def.tone ? {...pal, ...def.tone} : pal, {height:def.height, base:def.base ?? .8, rim:def.rim, shift:def.shift, vein:def.vein}), u = mats.u;
 const add = (geo, mat, order) => { const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; body.add(m); };
 if (tier > 0) { add(geometry, mats.depth, 20); add(geometry, mats.body, 21); } else add(geometry, mats.solo, 21);
 add(fx, mats.fx, 22); group.add(body);
 const rig = new Rig(kit.bones, u.uBones.value), s = {time:0, t:0, rise:1, windup:0, roar:0, lunge:0};
 const [mouthBone, mouth] = def.mouth, mouthAt = new T.Vector3(...mouth), mouthIndex = kit.find(mouthBone);

 // `strike` 0 keeps the creature in place: it stands guard instead of lunging.
 function update(dt, t, motion=true, strike=1) {
  t = clamp(t); s.t = t;
  if (motion) {
   s.time += dt; s.rise = smooth(0, .26, t)+.07*Math.sin(Math.PI*clamp((t-.19)/.14)); // a small overshoot, then settle
   s.windup = smooth(.2, .29, t)*(1-smooth(.31, .37, t));
   s.roar = smooth(.32, .385, t)*(1-smooth(.56, .7, t));
   s.lunge = strike*smooth(.72, .93, t)**1.5;
   u.uReveal.value = clamp(t/.24)*1.2; u.uGone.value = smooth(.82, 1, t); u.uAlpha.value = 1; u.uWave.value = 1;
   u.uRoar.value = clamp((t-.36)/.24);
  } else { // reduced motion: a finished, still pose that only fades
   s.time = 0; s.rise = 1; s.windup = s.lunge = 0; s.roar = .55;
   u.uReveal.value = 1.2; u.uGone.value = 0; u.uRoar.value = 0; u.uAlpha.value = smooth(0, .18, t)*(1-smooth(.82, 1, t)); u.uWave.value = .5;
  }
  u.uTime.value = s.time; u.uRise.value = s.rise; u.uLunge.value = s.lunge; u.uCharge.value = Math.max(s.roar, s.lunge);
  rig.reset(); perform(rig, s, def); rig.solve();
  u.uMouth.value.copy(mouthAt).applyMatrix4(u.uBones.value[mouthIndex]);
  body.position.set(0, -.25*s.lunge*def.height*.25, s.lunge*3.1); body.scale.setScalar(1+s.roar*.05+s.lunge*.14);
 }
 function dispose() {
  group.removeFromParent(); geometry.dispose(); fx.dispose(); dropNoise();
  for (const m of [mats.depth, mats.body, mats.solo, mats.fx]) m.dispose();
 }
 update(0, 0);
 return {group, update, dispose, height:def.height, triangles:geometry.index.count/3};
}
