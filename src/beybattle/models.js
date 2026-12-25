// Public entry for the 33 battle tops, the launcher that fires them and the showroom lighting.
// blade-sculpt.js holds the geometry kit, blade-motifs.js the designs, blade-crests.js the badge art,
// blade-finish.js the shared materials and spin blur.
import * as T from 'three';
import {Part, circle, clamp, polygon, style, tinted} from './blade-sculpt.js';
import {MOTIF, ROLE, buildChip, buildDisc, buildTip, palette} from './blade-motifs.js';
import {bakeContactShade, blurGeometry, blurMaterial, borrowFinishes, rasterTop, returnFinishes} from './blade-finish.js';
export {emblem, releaseModelTexture} from './blade-crests.js';

// ---------------------------------------------------------------- assembly
const PARTS = ['layer', 'disc', 'tip'];
// Adds a part's meshers to a parent as one mesh per finish.
function meshes(parent, part, set) {
 for (const [k, g] of Object.entries(part.mesh)) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(g.c, 3)); geo.setAttribute('finish', new T.Float32BufferAttribute(g.f, 3)); geo.setIndex(g.i);
  const m = new T.Mesh(geo, set[k]); m.name = part.name+'-'+k; m.castShadow = m.receiveShadow = true;
  parent.add(m);
 }
 return parent;
}
// Clones share geometry and finishes but fade their own blur, so mirror matches work.
class Blade extends T.Group {
 copy(source, recursive) {
  super.copy(source, recursive);
  linkParts(this);
  const {blur} = this.userData;
  if (blur) blur.material = blurMaterial(blur.material.userData.detail);
  this.userData.clone = true;
  return this;
 }
}
export function bladeParts(group) { return Object.fromEntries(PARTS.map(name => [name, group.getObjectByName(name)])); }
// Non-enumerable, because Object3D.copy() serialises userData.
function linkParts(group) {
 for (const [key, value] of [['parts', bladeParts(group)], ['blur', group.getObjectByName('blur')]]) Object.defineProperty(group.userData, key, {value, configurable:true});
}

// Origin at the contact tip, +Y the spin axis. userData: {cfg, parts:{layer,disc,tip}, height, tier}.
export function makeBlade(cfg, {tier=2}={}) {
 tier = clamp(tier, 0, 2);
 const q = [.32, .7, 1][tier], n = cfg.wings, P = palette(cfg), set = borrowFinishes(tier), group = new Blade();
 const layer = new Part('layer', q, n), disc = new Part('disc', q, n), tip = new Part('tip', q, n);
 ROLE[cfg.role](layer, P, n); (MOTIF[cfg.motif] || MOTIF.unknown)(layer, P, n, cfg.role);
 buildDisc(disc, P, n, cfg.role); buildTip(tip, P, n, cfg.role);
 if (cfg.spin < 0) layer.mirror();
 buildChip(layer, P, cfg.motif);
 const all = [layer, disc, tip].flatMap(p => Object.values(p.mesh)), top = rasterTop(all);
 bakeContactShade(all, top.height);
 for (const part of [layer, disc, tip]) { const g = new T.Group(); g.name = part.name; group.add(meshes(g, part, set)); }
 const blur = new T.Mesh(blurGeometry(top, tier), blurMaterial(set.detail)); blur.name = 'blur'; blur.visible = false; blur.renderOrder = 2;
 group.getObjectByName('layer').add(blur);
 Object.assign(group.userData, {cfg, height:layer.top, tier}); linkParts(group);
 return group;
}
// 0 = crisp model, 1 = full battle-speed shimmer. Safe to call every frame.
export function setSpinBlur(group, amount) {
 const {blur} = group.userData;
 blur.material.opacity = clamp(amount, 0, 1); blur.visible = amount > .01;
}
function release(group) { // safe to call twice
 group.removeFromParent();
 if (group.userData.released) return;
 group.userData.released = true;
 group.traverse(o => o.geometry?.dispose()); returnFinishes(group.userData.tier);
}
// Clones only own their blur; the original also owns the sculpt, so dispose it last.
export function disposeBlade(group) {
 group.userData.blur.material.dispose();
 if (group.userData.clone) group.removeFromParent(); else release(group);
}

// ---------------------------------------------------------------- launcher
const CORD_TRAVEL = 2.4;
const mirror4 = quarter => { // one quadrant of [x,z] points to a closed symmetric outline
 const half = [...quarter, ...quarter.map(([x, z]) => [-x, z]).reverse()];
 return [...half, ...half.map(([x, z]) => [x, -z]).reverse()];
};
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
// Copies a finished sub-assembly into another part through a matrix.
function weld(target, source, matrix) {
 const v = new T.Vector3(), normal = new T.Matrix3().getNormalMatrix(matrix);
 for (const [k, g] of Object.entries(source.mesh)) {
  const to = target.bucket(k), base = to.count;
  for (let i = 0; i < g.p.length; i += 3) { v.fromArray(g.p, i).applyMatrix4(matrix); to.p.push(v.x, v.y, v.z); v.fromArray(g.n, i).applyMatrix3(normal).normalize(); to.n.push(v.x, v.y, v.z); }
  for (const c of g.c) to.c.push(c); for (const f of g.f) to.f.push(f); for (const i of g.i) to.i.push(base+i);
 }
}
// Origin: where the crest of the held blade touches, so hang the blade at y = -height*scale.
// userData.cord slides along local x from 0 (inserted) to userData.cordTravel (ripped clear);
// userData.prongs spins about y with the blade.
export function makeLauncher(color, {tier=2}={}) {
 tier = clamp(tier, 0, 2);
 const q = [.32, .7, 1][tier], set = borrowFinishes(tier), group = new T.Group(), c = Math.round(48*q);
 const main = style('shell', color, .3, .24), dark = style('hard', '#2c333f', .6, .45), rubber = style('hard', '#15181f', 0, .62), steel = style('hard', '#d3dae2', .86, .28), pale = style('shell', '#eef2f7', .1, .28);
 const lit = tinted(style('hard', color, 0, .4, 2.6), '#ffffff', .3), hot = style('hard', '#ffb02e', .1, .35);
 const body = new Part('body', q, 1), grip = new Part('grip', q, 1), cord = new Part('cord', q, 1), prongs = new Part('prongs', q, 3);
 const ring = (part, r, y, bands, cap) => part.loft([circle(r, c)], bands.map(([rad, h, st, o]) => [r-rad, y+h, st, o]), {cap});
 // Housing: two clam-shell halves around a dark mechanism seam.
 body.loft([mirror4([[.86, .05], [.86, .2], [.72, .36], [.5, .42], [.4, .54], [.0001, .56]])], [[.2, .17], [.05, .19, dark], [0, .25, main], [0, .36, main], [.02, .375, dark], [.02, .44, dark], [0, .455, main], [0, .56, main], [.05, .63, main], [.085, .63, main], [.095, .61, dark], [.12, .61, dark], [.15, .645, pale]], {cap:pale});
 for (const s of [-1, 1]) {
  body.loft([box(s > 0 ? .78 : -.93, s > 0 ? .93 : -.78, -.17, .17)], [[.01, .29], [0, .31, steel], [0, .52, steel], [.03, .55, steel]], {cap:dark}); // cord ports
  for (let i = 0; i < 3; i++) body.loft([box(s*.5+i*s*.085-.022, s*.5+i*s*.085+.022, .06, .26-i*.03)], [[0, .6], [0, .665, dark], [.006, .672, lit]], {cap:lit}); // charge lights
  for (const z of [-1, 1]) body.loft([polygon(.045, 6, s*.42, z*.42)], [[0, .58], [0, .655, steel], [.01, .665, steel], [.022, .665, steel], [.026, .645, dark]], {cap:dark});
 }
 for (const z of [-1, 1]) { // cooling louvres and a name-plate on the long faces
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) body.loft([box(s*(.17+i*.075)-.02, s*(.17+i*.075)+.02, Math.min(z*.4, z*.56), Math.max(z*.4, z*.56))], [[.008, .465], [0, .475, dark], [0, .55, dark], [.01, .56, dark]], {cap:dark});
  body.loft([box(-.1, .1, Math.min(z*.5, z*.6), Math.max(z*.5, z*.6))], [[.02, .22], [0, .24, steel], [0, .56, steel], [.02, .58, steel]], {cap:steel});
 }
 // Drive drum under the housing, clutch collar on top of it.
 ring(body, .4, 0, [[.0, .1], [.3, .1, dark], [.32, .12, steel], [.32, .16, steel], [.38, .18, dark], [.4, .24, dark]]);
 ring(body, .36, .6, [[.36, 0], [.36, .08, steel], [.34, .1, steel], [.315, .1, steel], [.31, .085, dark], [.29, .085, lit], [.28, .1, dark], [.24, .16, main]], main);
 // Grip: rubber ribs with a coloured pommel, raked back like a joystick.
 const hold = mirror4([[.155, .06], [.15, .15], [.1, .215], [.0001, .23]]), ribs = [[0, -.05], [0, .04, main], [-.025, .07, main], [-.025, .13, main], [.01, .15, dark]];
 for (let i = 0; i < 6; i++) ribs.push([.012, .16+i*.075, rubber], [-.012, .175+i*.075, rubber], [-.012, .21+i*.075, rubber], [.012, .225+i*.075, rubber]);
 grip.loft([hold], [...ribs, [.01, .63, dark], [-.03, .65, steel], [-.03, .69, steel], [-.02, .7, main], [-.02, .79, main], [.03, .84, main], [.06, .84, main], [.068, .825, dark]], {cap:pale});
 grip.loft([box(-.055, .055, .12, .3)], [[.02, .2], [0, .22, hot], [0, .36, hot], [.02, .38, hot]], {cap:hot}); // trigger
 weld(body, grip, new T.Matrix4().makeRotationX(-.3).setPosition(0, .68, -.02));
 // Ripcord: toothed strip with a finger loop, teeth meshing with the drum.
 const teeth = [], pitch = .07; for (let x = -1.72; x < .84; x += pitch) teeth.push([x, -.1], [x+pitch*.42, -.1], [x+pitch*.5, -.055], [x+pitch*.92, -.055]);
 cord.loft([[...teeth, [.9, -.1], [.9, .1], [-1.7, .1], [-1.8, .03]]], [[.01, .375], [0, .385, hot], [0, .425, hot], [.012, .44, hot]], {cap:hot});
 const loop = (a, b) => circle(1, Math.round(20*q)+8).map(([x, z]) => [1.2+a*x+(x > 0 ? .06 : 0), b*z]);
 cord.loft([loop(.24, .27), loop(.12, .15)], [[.02, .32], [0, .34, rubber], [0, .46, rubber], [.03, .49, rubber], [.045, .49, dark], [.05, .5, {...main, k:'hard'}]], {cap:{...main, k:'hard'}});
 cord.loft([box(.88, 1.04, -.13, .13)], [[0, .34], [0, .46, steel], [.03, .48, steel]], {cap:steel});
 // Prong crown: three sprung hooks around the blade's collar.
 prongs.loft([prongs.trace([[.34, 0, 1], [.42, .3], [.6, .38, 1], [.6, .62, 1], [.42, .7]], 3)], [[.15, .03], [.02, .02, dark], [0, .04, steel], [0, .09, steel], [.02, .11, steel]], {cap:dark});
 prongs.repeat(3, () => {
  prongs.loft([prongs.trace([[.5, -.1, 1], [.61, -.11, 1], [.61, .11, 1], [.5, .1, 1]])], [[.03, -.15], [0, -.12, steel], [0, .13, steel], [.02, .15, steel]], {cap:steel});
  prongs.loft([prongs.trace([[.57, -.07, 1], [.64, -.075, 1], [.64, .075, 1], [.57, .07, 1]])], [[.015, -.1], [0, -.085, hot], [0, .09, hot], [.02, .11, hot]], {cap:hot});
 }, .5);
 for (const part of [body, cord, prongs]) { const g = new T.Group(); g.name = part.name; group.add(meshes(g, part, set)); }
 Object.assign(group.userData, {tier, cordTravel:CORD_TRAVEL});
 for (const name of ['cord', 'prongs']) Object.defineProperty(group.userData, name, {value:group.getObjectByName(name)});
 return group;
}
export const disposeLauncher = release;

// ---------------------------------------------------------------- showroom lighting
// A dark photo studio: overhead softbox, side strips and coloured rims. Feed it to PMREMGenerator.fromScene().
export function studioEnvironment() {
 const scene = new T.Scene(), box = new T.BoxGeometry(1, 1, 1), room = new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({side:T.BackSide, vertexColors:true}));
 const p = room.geometry.attributes.position, c = new Float32Array(p.count*3), low = new T.Color('#141a24'), high = new T.Color('#6a7892'), k = new T.Color();
 for (let i = 0; i < p.count; i++) k.copy(low).lerp(high, clamp(p.getY(i)/20+.25, 0, 1)**1.5).toArray(c, i*3);
 room.geometry.setAttribute('color', new T.BufferAttribute(c, 3)); scene.add(room);
 const light = (color, power, size, at) => {
  const m = new T.Mesh(box, new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power)}));
  m.scale.set(...size, .05); m.position.set(...at); m.lookAt(0, 0, 0); scene.add(m);
 };
 light('#fff8ee', 7, [7, 3.4], [-2, 10, 2]);      // key softbox
 light('#ffffff', 9, [.7, 9], [-9, 4, 4]);        // tall strips draw long highlights down the metal
 light('#ffffff', 6, [.5, 9], [9, 5, 5]);
 light('#dfe9ff', 2.2, [9, 1.2], [0, 3.5, 11]);   // low front fill
 light('#4aa3ff', 7, [4, 1.6], [8, 3, -7]);       // cool and warm rims
 light('#ff9a4a', 6, [4, 1.4], [-8, 2.4, -7]);
 light('#ffffff', 3, [10, .5], [0, 7, -9]);
 return scene;
}
