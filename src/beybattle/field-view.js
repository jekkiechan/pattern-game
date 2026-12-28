// Draws an island of the Wind Road: a toy-sized world in the sky, seen from above. field-sim.js decides what happens;
// this only shows it. Everything is hushed until the seal is won, then colour and wind sweep out from the ring.
import * as T from 'three';
import {TAU, breath, canvas, living, matte, release, rng, softDot} from './field-kit.js';
import * as P from './field-props.js';
import {makePerson} from './field-people.js';
import {disposeBlade, setSpinBlur, studioEnvironment} from './models.js';
const {damp, lerp, clamp} = T.MathUtils, UP = new T.Vector3(0, 1, 0);
export const RIBBONS = ['#ffc04a', '#6fe08a', '#ffd35c', '#8fdcff', '#ff8a4a', '#c6a2ff'];
const PUFFS = 220, TRAIL = 16;

export class FieldView {
 constructor(sim, {renderer, tier, motion, blade, ribbon}) {
  Object.assign(this, {sim, tier, motion, time:0, shake:0, zoom:1, focus:null, sweep:sim.awake ? 999 : -9});
  const pal = this.pal = P.PALETTE[sim.index], scene = this.scene = new T.Scene(), rows = sim.island.rows, air = this.air = breath(), w = sim.w, h = sim.h;
  air.wave.value.set(sim.ring.x, sim.ring.y, this.sweep); air.sway.value = +motion;
  const pm = new T.PMREMGenerator(renderer), env = studioEnvironment(); this.env = pm.fromScene(env, .04); scene.environment = this.env.texture; scene.environmentIntensity = sim.island.night ? .22 : .42; release(env); pm.dispose();
  scene.background = canvas(16, 256, x => { const g = x.createLinearGradient(0, 0, 0, 256); pal.sky.forEach((c, i) => g.addColorStop(i/2, c)); x.fillStyle = g; x.fillRect(0, 0, 16, 256); });
  const sun = this.sun = new T.DirectionalLight(pal.sun, pal.power); sun.castShadow = tier > 0; sun.shadow.mapSize.setScalar(tier > 1 ? 2048 : 1024); Object.assign(sun.shadow.camera, {left:-11, right:11, top:11, bottom:-11, near:1, far:40}); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4;
  scene.add(sun, sun.target, this.hemi = new T.HemisphereLight(pal.hemi[0], pal.hemi[1], sim.island.night ? 1.15 : 1.25));
  this.mat = living(matte(), air); this.leafy = living(matte({roughness:.8}), air, {sway:.05}); this.bright = matte(); this.dot = softDot();
  this.spot = new T.MeshBasicMaterial({map:this.dot, color:'#0a1a3a', transparent:true, opacity:tier ? .28 : .5, depthWrite:false});
  scene.add(P.makeLand(rows, pal, air, tier > 1 ? 72 : tier ? 56 : 40));
  this.clouds(); this.scenery(rows); this.wakeables(); this.actors(blade, ribbon); this.puffs(); this.gusts();
  this.camera = new T.PerspectiveCamera(30, 1, .5, 160); this.eye = new T.Vector3(sim.player.x, 0, sim.player.y); this.look = new T.Vector3(); this.shot = {x:sim.player.x, z:sim.player.y, zoom:1.5, drop:0};
 }
 mesh(geo, mat=this.mat, x=0, y=0, z=0, parent=this.scene, cast=true) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = mat !== this.leafy; parent.add(m); return m; }
 many(geo, mat, list, place, cast=true) {
  if (!list.length) return null; const m = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(), c = new T.Color(); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false;
  list.forEach((t, i) => { o.position.set(t.x, 0, t.y); o.rotation.set(0, 0, 0); o.scale.setScalar(1); c.set('#ffffff'); place?.(o, t, i, c); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c); }); this.scene.add(m); return m;
 }
 // Soft cloud banks far below the island.
 clouds() {
  const map = canvas(256, 128, x => { const r = rng(4); for (let i = 0; i < 22; i++) { const a = 30+r()*196, b = 74+r()*22-Math.sin((a-30)/196*Math.PI)*30, s = 16+r()*26, g = x.createRadialGradient(a, b, 0, a, b, s); g.addColorStop(0, '#ffffffd0'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 256, 128); } });
  const mat = this.cloudMat = new T.MeshBasicMaterial({map, transparent:true, depthWrite:false, opacity:this.sim.island.night ? .3 : .8, color:new T.Color(this.pal.sky[2]).multiplyScalar(this.sim.island.night ? 1 : 1.7)}), r = rng(17), list = Array.from({length:22}, () => ({x:r()*(this.sim.w+26)-13, y:-5-r()*8, z:r()*(this.sim.h+20)-14, s:7+r()*9}));
  this.sky = {list, mesh:new T.InstancedMesh(new T.PlaneGeometry(1, .5), mat, list.length)}; this.sky.mesh.frustumCulled = false; this.sky.mesh.renderOrder = -2; this.scene.add(this.sky.mesh); this.drift(0);
 }
 drift(dt) { const o = this._o ??= new T.Object3D(), {list, mesh} = this.sky, k = this.sweep > 20 ? 1 : .08; list.forEach((c, i) => { c.x += dt*k*(.25+i%4*.12); if (c.x > this.sim.w+15) c.x = -15; o.position.set(c.x, c.y, c.z); o.rotation.set(-.85, 0, 0); o.scale.setScalar(c.s); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }); mesh.instanceMatrix.needsUpdate = true; }
 scenery(rows) {
  const {sim, pal} = this, found = chars => rows.flatMap((r, y) => [...r].flatMap((c, x) => chars.includes(c) ? [{x, y, c}] : [])), r = rng(23+sim.index), tint = (c, a=.16) => c.offsetHSL((r()-.5)*.03, 0, (r()-.5)*a);
  const kind = P.TREES[pal.tree], forest = found({leaf:'T', cedar:'T', pine:'T', snow:'T', rock:'R', pillar:'P'}[pal.tree]);
  this.many(kind(), ['rock', 'pillar'].includes(pal.tree) ? this.mat : this.leafy, forest, (o, t, i, c) => { const p = pal.tree === 'pillar'; if (!p) { o.position.x += (r()-.5)*.3; o.position.z += (r()-.5)*.3; o.rotation.y = r()*TAU; } o.scale.setScalar(p ? 1 : .92+r()*.36); if (!p) tint(c); });
  if (pal.tree !== 'rock') this.many(P.boulder(pal), this.mat, found('R'), (o) => { o.rotation.y = r()*TAU; });
  // Little plants wherever nothing else is.
  const open = found('.'), dots = []; for (const t of open) for (let i = 0; i < (this.tier ? 3 : 1); i++) if (r() < .62) dots.push({x:t.x+(r()-.5)*.95, y:t.y+(r()-.5)*.95}); this.many(P.tuft(pal), this.leafy, dots, (o, t, i, c) => { o.rotation.y = r()*TAU; o.scale.setScalar(.8+r()*.7); tint(c, .1); }, false);
  if (!sim.island.hot) this.many(P.flower(), this.leafy, open.filter(() => r() < .3).map(t => ({x:t.x+(r()-.5)*.8, y:t.y+(r()-.5)*.8})), (o, t, i, c) => { o.rotation.y = r()*TAU; o.scale.setScalar(.9+r()*.5); c.set(pal.flowers[i%3]); }, false);
  const across = (t, c) => rows[t.y]?.[t.x-1] === c || rows[t.y]?.[t.x+1] === c;
  this.many(P.fence(), this.mat, found('F'), (o, t) => { if (!across(t, 'F') && !across(t, 'D')) o.rotation.y = Math.PI/2; });
  const mid = c => { const l = found(c); return l.length ? {x:l.reduce((s, t) => s+t.x, 0)/l.length, z:l.reduce((s, t) => s+t.y, 0)/l.length} : null; };
  const home = mid('H'), rail = mid('Y'); if (home) this.mesh(P.house(), this.mat, home.x, 0, home.z); if (rail) this.mesh(P.train(), this.mat, rail.x, 0, rail.z);
  this.mesh(P.arena(RIBBONS[sim.index]), this.mat, sim.ring.x, 0, sim.ring.y);
  // Gates: a barrier of still air between two red posts.
  this.gates = ['D', 'E'].flatMap(c => { const l = found(c); if (!l.length) return []; const x = l.reduce((s, t) => s+t.x, 0)/l.length, y = l[0].y, side = '.,'.includes(rows[y][l[0].x-1]) && '.,'.includes(rows[y][l.at(-1).x+1]), group = new T.Group(); group.position.set(x, 0, y); if (side) group.rotation.y = Math.PI/2; this.scene.add(group); this.mesh(P.gatePosts(pal, l.length), this.mat, 0, 0, 0, group);
   const veil = new T.Mesh(new T.PlaneGeometry(l.length+.2, 1.9), new T.ShaderMaterial({uniforms:{time:this.air.time, open:{value:+(sim.tile(l[0].x, y) !== c)}}, transparent:true, depthWrite:false, side:T.DoubleSide, vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader:'varying vec2 v;uniform float time,open;void main(){vec2 p=(v-.5)*vec2(1.6,1.3);float a=atan(p.y,p.x),r=length(p);float s=.5+.5*sin(a*3.+r*17.-time*1.6);float e=smoothstep(.5,.42,abs(v.x-.5))*smoothstep(.5,.42,abs(v.y-.5));float k=(1.-smoothstep(open*1.3-.25,open*1.3,.72-r))*step(open,.99);k=open>.001?smoothstep(open,open+.2,r):1.;gl_FragColor=vec4(mix(vec3(.45,.36,.95),vec3(.8,.92,1.),s),(.55+.4*s)*e*k);\n#include <colorspace_fragment>\n}'})); veil.position.y = .95; group.add(veil); return [{c, veil, group}]; });
  // The bridge of light: one plank per column, switched on by the lamps.
  const planks = found('b'); this.planks = [...new Set(planks.map(t => t.x))].map(x => { const l = planks.filter(t => t.x === x), g = new T.BoxGeometry(.9, .1, l.length), m = new T.Mesh(g, new T.MeshStandardMaterial({color:'#ffe9a0', emissive:'#ffb52e', emissiveIntensity:1.1, transparent:true, opacity:0, roughness:.4})); m.position.set(x, -.06, l.reduce((s, t) => s+t.y, 0)/l.length); m.visible = false; this.scene.add(m); return {m, x, k:0}; });
  if (sim.index === 0) this.kites = ['#ff5a4c', '#ffc53a', '#4c9cff', '#ff8fd0'].map((c, i) => { const m = this.mesh(P.kite(c), this.bright, 7+i*2.6, .1, 8+Math.sin(i*2)*1.6); m.userData = {x:m.position.x, z:m.position.z, i}; m.rotation.y = i*1.3; return m; });
  this.birds = []; const spots = open.filter(t => Math.hypot(t.x-sim.start.x, t.y-sim.start.y) > 2).sort(() => r()-.5).slice(0, 4); for (const [i, t] of spots.entries()) { const m = this.mesh(P.bird(['#ffd24a', '#ff9a8a', '#8fd6ff', '#ffffff'][i]), this.bright, t.x, 0, t.y); this.birds.push({m, home:t, x:t.x, z:t.y, to:null, wait:r()*3, hop:0}); }
 }
 // Grass, crates, lamps, stones, crystals, fans, vents and the windmill.
 wakeables() {
  const {sim, pal} = this, all = [...sim.things.values()], of = chars => all.filter(t => chars.includes(t.char)); this.index = new Map(); const r = rng(8);
  const grass = of('gGL'), boxes = of('cC'); this.grass = this.many(P.tallGrass(pal), living(matte({roughness:.8}), this.air, {sway:.16}), grass, (o, t, i, c) => { o.rotation.y = r()*TAU; o.scale.set(1.05, .9+r()*.3, 1.05); c.offsetHSL((r()-.5)*.04, 0, (r()-.5)*.08); this.index.set(t, i); }); this.crates = this.many(P.crate(), this.bright, boxes, (o, t, i) => { o.rotation.y = (r()-.5)*.24; this.index.set(t, i); });
  this.woken = []; const glow = (color, x, y, z, s) => { const m = new T.Sprite(new T.SpriteMaterial({map:this.dot, color, transparent:true, depthWrite:false, blending:T.AdditiveBlending})); m.position.set(x, y, z); m.scale.setScalar(s); m.userData.keep = true; this.scene.add(m); return m; };
  const pool = (color, x, z, s) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI/2), new T.MeshBasicMaterial({map:this.dot, color, transparent:true, opacity:.5, depthWrite:false, blending:T.AdditiveBlending})); m.position.set(x, .03, z); m.scale.setScalar(s); this.scene.add(m); return m; };
  const flame = (x, y, z, s) => { const g = new T.Group(), hot = new T.MeshBasicMaterial({color:new T.Color('#ff8a1c').multiplyScalar(2.2)}), core = new T.MeshBasicMaterial({color:new T.Color('#fff0a0').multiplyScalar(2.4)}); const a = new T.Mesh(new T.ConeGeometry(.2, .55, 7), hot), b = new T.Mesh(new T.ConeGeometry(.11, .34, 7), core); a.position.y = .26; b.position.y = .17; g.add(a, b); g.position.set(x, y, z); g.scale.setScalar(s); this.scene.add(g); return g; };
  for (const t of all) {
   const {x, y, char} = t;
   if (char === 'f') { this.mesh(P.campfire(), this.bright, x, 0, y); this.woken.push({t, kind:'fire', flame:flame(x, .1, y, 1.25), pool:pool('#ff9a3c', x, y, 5.5)}); }
   if (char === 't') { this.mesh(P.lampPost(), this.mat, x, 0, y); const m = new T.Mesh(new T.SphereGeometry(.17, 12, 10), new T.MeshStandardMaterial({color:'#8a93b8', emissive:'#ffb52e', emissiveIntensity:0, roughness:.4})); m.position.set(x, 1.31, y); this.scene.add(m); this.woken.push({t, kind:'lamp', bulb:m, glow:glow('#ffc45a', x, 1.31, y, 2), pool:pool('#ffb84a', x, y, 6), k:0}); }
   if (char === 'm') { const m = this.mesh(P.stone(), this.mat, x, 0, y), note = ['#ff7f9e', '#ffd84a', '#5ae0a0', '#6fb8ff'][t.note], rune = new T.Mesh(new T.TorusGeometry(.12, .032, 7, [3, 4, 6, 24][t.note]), new T.MeshBasicMaterial({color:note})); rune.position.set(x, .55, y+.3); rune.rotation.x = -.18; this.scene.add(rune); this.woken.push({t, kind:'stone', mesh:m, rune, tint:new T.Color(note), glow:glow(note, x, .6, y+.4, 1.6)}); }
   if (char === 'k') { const mat = new T.MeshStandardMaterial({vertexColors:true, roughness:.12, metalness:.1, emissive:'#2f7fff', emissiveIntensity:.5}), m = this.mesh(P.crystal(), mat, x, 0, y); this.woken.push({t, kind:'crystal', mesh:m, glow:glow('#7fd0ff', x, .6, y, 2.4)}); }
   if (char === 'n') { this.mesh(P.fanFrame(), this.mat, x, 0, y); this.woken.push({t, kind:'fan', wheel:this.mesh(P.fanWheel(), this.bright, x, .62, y), v:0}); }
   if (char === 'W') { this.mesh(P.mill(), this.mat, x, 0, y); this.woken.push({t, kind:'mill', wheel:this.mesh(P.millWheel(), this.bright, x, 1.72, y+.68), v:0}); }
  }
  const steam = new T.MeshBasicMaterial({map:this.dot, color:'#fff2e4', transparent:true, depthWrite:false, opacity:.85}); this.vents = sim.vents.map(v => { this.mesh(P.ventRim(), this.mat, v.x, 0, v.y); const m = Array.from({length:5}, () => { const s = new T.Sprite(steam); s.userData.keep = true; this.scene.add(s); return s; }); return {v, m}; });
 }
 actors(blade, ribbon) {
  const {sim} = this, shadow = this.tier > 0; this.people = new Map(); const person = id => { const p = makePerson(id, {shadow, spot:this.spot, tier:this.tier}); this.scene.add(p.group); return p; };
  this.hero = person('trainer'); this.hero.look(sim.player.fx, sim.player.fy); this.hero.snap();
  for (const f of sim.friends) { const p = person(f.id); p.group.position.set(f.x, f.rival ? .1 : 0, f.y); p.look(f.rival ? 0 : sim.start.x-f.x, f.rival ? 1 : Math.max(.4, sim.start.y-f.y+.6)); p.snap(); this.people.set(f, p); }
  this.blade = blade; if (blade) { blade.scale.setScalar(.44); setSpinBlur(blade, .55); this.scene.add(blade); } this.halo = new T.Mesh(new T.CircleGeometry(.42, 20).rotateX(-Math.PI/2), this.spot); this.halo.userData.keep = true; this.scene.add(this.halo);
  this.torch = new T.Group(); for (const [c, r, h] of [['#ff7a1c', .34, .6], ['#ffe08a', .2, .4]]) { const m = new T.Mesh(new T.ConeGeometry(r, h, 9), new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(2), transparent:true, opacity:.8, depthWrite:false})); m.position.y = h*.62; this.torch.add(m); } this.scene.add(this.torch);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(TRAIL*6), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(TRAIL*8), 4)); const idx = []; for (let i = 0; i < TRAIL-1; i++) idx.push(i*2, i*2+1, i*2+2, i*2+1, i*2+3, i*2+2); g.setIndex(idx);
  this.trail = new T.Mesh(g, new T.MeshBasicMaterial({vertexColors:true, transparent:true, depthWrite:false, side:T.DoubleSide})); this.trail.frustumCulled = false; this.scene.add(this.trail); this.ribbon(ribbon); this.path = Array.from({length:TRAIL}, () => new T.Vector3(sim.bey.x, .16, sim.bey.y));
  const soft = new T.MeshStandardMaterial({vertexColors:true, roughness:.45, emissive:'#3fd8c4', emissiveIntensity:.55}), shy = matte({roughness:.8}); this.breezeGeo = P.breeze(); this.letterGeo = P.letter(); this.softMat = soft; this.sprites = new Map(); this.shades = sim.hushlings.map(h => ({h, m:this.mesh(P.hushling(), shy, h.x, 0, h.y), k:1}));
  // A golden arrow that floats over what to do next, and a small one at your feet when it is far away.
  const gold = new T.MeshStandardMaterial({color:'#ffd24a', emissive:'#ff9a1c', emissiveIntensity:.7, roughness:.3, metalness:.2}); this.pointer = new T.Mesh(new T.ConeGeometry(.2, .36, 4), gold); this.pointer.rotation.x = Math.PI; this.scene.add(this.pointer);
  const arrow = new T.Shape([[0, .26], [.22, -.1], [0, 0], [-.22, -.1]].map(p => new T.Vector2(...p))); this.compass = new T.Mesh(new T.ShapeGeometry(arrow).rotateX(-Math.PI/2).rotateY(Math.PI), new T.MeshBasicMaterial({color:'#ffd24a', transparent:true, opacity:.95, depthWrite:false, side:T.DoubleSide})); this.scene.add(this.compass);
 }
 // The trail behind your Bey: earned by finding every Breeze on an island.
 ribbon(color) { const a = this.trail.geometry.attributes.color, c = new T.Color(color === 'rainbow' || !color ? '#8fe4ff' : color); for (let i = 0; i < TRAIL; i++) { if (color === 'rainbow') c.setHSL(i/TRAIL, .9, .62); for (const s of [0, 1]) a.setXYZW(i*2+s, c.r, c.g, c.b, (1-i/TRAIL)**1.4*.9); } a.needsUpdate = true; }
 puffs() {
  this.bits = Array.from({length:PUFFS}, () => ({life:0})); this.cursor = 0; const m = this.bitMesh = new T.InstancedMesh(new T.IcosahedronGeometry(.07, 0), new T.MeshBasicMaterial(), PUFFS); m.frustumCulled = false; const c = new T.Color('#fff'); for (let i = 0; i < PUFFS; i++) m.setColorAt(i, c); this.scene.add(m); this.flyBits(0);
 }
 burst(x, y, z, colors, n=10, power=2.6, {up=1.6, size=1, fall=7, life=.7}={}) {
  if (!this.motion) n = Math.ceil(n/3); const c = this._c ??= new T.Color(); for (let i = 0; i < n; i++) { const k = this.cursor = (this.cursor+1)%PUFFS, a = Math.random()*TAU, v = power*(.3+Math.random()*.8); Object.assign(this.bits[k], {x, y, z, vx:Math.cos(a)*v, vy:up*(.5+Math.random()), vz:Math.sin(a)*v, life:1, fade:1/(life*(.6+Math.random()*.7)), size:size*(.6+Math.random()*.9), fall, spin:Math.random()*9}); this.bitMesh.setColorAt(k, c.set(colors[i%colors.length]).multiplyScalar(1.15)); } this.bitMesh.instanceColor.needsUpdate = true;
 }
 flyBits(dt) { const o = this._o; this.bits.forEach((b, i) => { if (b.life > 0) { b.life -= dt*b.fade; b.vy -= b.fall*dt; b.x += b.vx*dt; b.y += b.vy*dt; b.z += b.vz*dt; if (b.y < .05 && b.fall > 0) { b.y = .05; b.vy *= -.35; b.vx *= .7; b.vz *= .7; } } o.position.set(b.x || 0, b.y || 0, b.z || 0); o.rotation.set(b.spin*b.life || 0, b.spin*b.life*.7 || 0, 0); o.scale.setScalar(Math.max(0, b.life || 0)*(b.size || 0)); o.updateMatrix(); this.bitMesh.setMatrixAt(i, o.matrix); }); this.bitMesh.instanceMatrix.needsUpdate = true; }
 // White curls of wind that cross the island once it is awake.
 gusts() {
  const r = rng(31); this.wind = Array.from({length:this.tier ? 7 : 4}, (_, i) => {
   const pts = []; for (let k = 0; k <= 26; k++) { const t = k/26, curl = t > .62 && t < .86 ? (t-.62)/.24*TAU : 0; pts.push(new T.Vector3(t*8-(curl ? Math.sin(curl)*.7 : 0), Math.sin(t*5+i)*.35+(curl ? (1-Math.cos(curl))*.7 : 0), Math.cos(t*4+i)*.4)); }
   const u = {t:{value:0}}, m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .035, 4), new T.ShaderMaterial({uniforms:u, transparent:true, depthWrite:false, vertexShader:'varying float k;void main(){k=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader:'varying float k;uniform float t;void main(){float a=smoothstep(t-.42,t-.12,k)*(1.-smoothstep(t-.04,t,k));gl_FragColor=vec4(1.,1.,1.,a*.85);}'})); m.frustumCulled = false; m.visible = false; this.scene.add(m); return {m, u, wait:r()*4, r};
  });
 }
 // --- each frame -------------------------------------------------------------
 event(e) {
  const {pal} = this, {x=0, y=0} = e, leaf = [pal.tuft[0], pal.tuft[1], '#ffffff'], hide = (mesh, t) => { const o = this._o; o.position.set(0, -50, 0); o.scale.setScalar(0); o.updateMatrix(); const list = mesh === this.grass ? 'gGL' : 'cC'; for (const [k, i] of this.index) if (list.includes(k.char) && k.x === t.x && k.y === t.y) { mesh.setMatrixAt(i, o.matrix); mesh.instanceMatrix.needsUpdate = true; } };
  switch (e.type) {
  case 'cut': hide(this.grass, e); this.burst(x, .3, y, leaf, 7, 1.8, {size:.9, fall:4}); break;
  case 'smash': hide(this.crates, e); this.burst(x, .4, y, ['#e0a052', '#a8662c', '#ffe08a'], 16, 3, {up:3.2, size:1.6}); this.jolt(.16); break;
  case 'shatter': this.burst(x, .6, y, ['#8fdcff', '#ffffff', '#4a8fe8'], 26, 3.4, {up:3.6, size:1.5}); this.jolt(.3); break;
  case 'light': this.burst(x, 1.3, y, ['#ffd24a', '#ff9a3c', '#fff2b8'], 18, 2.2, {up:2, fall:2}); this.jolt(.12); break;
  case 'fire': this.burst(x, .4, y, ['#ff9a3c', '#ffe08a'], 9, 1.4, {up:2.4, fall:-1, life:.5}); break;
  case 'snuff': this.burst(this.sim.player.x, .4, this.sim.player.y, ['#8f9ab8', '#c9d4e6'], 10, 1, {up:1.6, fall:-1}); break;
  case 'wake': this.burst(x, 1, y, ['#8ff5e0', '#ffffff', '#ffd24a'], 24, 3, {up:2.6, fall:3}); this.jolt(.3); break;
  case 'pop': this.burst(x, .4, y, ['#8f82c8', '#c9bcff', '#ffffff'], 16, 2.6, {up:2, fall:2}); this.jolt(.12); break;
  case 'breeze': this.burst(this.sim.player.x, .8, this.sim.player.y, ['#8ff5e0', '#ffffff', '#5ae0c4'], 18, 2, {up:2.4, fall:1.5}); break;
  case 'note': this.burst(x, .8, y, ['#ff7f9e', '#ffd84a', '#5ae0a0', '#6fb8ff'].slice(e.note, e.note+1), 8, 1.5, {up:2, fall:1}); break;
  case 'clang': case 'dud': this.burst(x, .3, y, ['#ffe08a', '#ffffff'], 6, 2.4, {size:.7}); break;
  case 'bump': this.burst(this.sim.player.x, .8, this.sim.player.y, ['#ffd24a', '#ffffff'], 10, 2.6, {up:2}); this.jolt(.3); break;
  case 'launch': this.throwing = 1; break;
  case 'open': { const g = this.gates.find(g => g.c === e.gate); if (g) g.go = true; this.glance = {x:e.x, z:e.y, t:1.5}; break; }
  }
 }
 jolt(n) { if (this.motion) this.shake = Math.max(this.shake, n); }
 // The seal is won: the wind bursts from the ring and the whole island wakes.
 awaken() { this.sim.awake = true; this.sim.hushlings.length = 0; this.shades.forEach(s => s.m.visible = false); this.sweep = Math.max(this.sweep, .01); this.burst(this.sim.ring.x, .8, this.sim.ring.y, ['#8ff5e0', '#ffffff', '#ffd24a'], 70, 6, {up:5, fall:3, life:1.4}); this.jolt(.7); for (const p of this.people.values()) p.cheer(3); this.hero.cheer(3); }
 speak(a, b, who) { this.focus = a ? {a, b, who} : null; }
 person(id) { for (const [f, p] of this.people) if (f.id === id) return {x:f.x, y:f.y, p}; return null; }
 update(dt, k, {talking=this.focus?.who}={}) {
  const {sim, time} = this, p = sim.player, live = this.motion ? dt : 0, x = lerp(p.px, p.x, k), z = lerp(p.py, p.y, k), b = sim.bey, awake = this.sweep > 6; this.time += dt; this.air.time.value += live;
  if (this.sweep > 0 && this.sweep < 60) this.sweep += dt*(this.motion ? 7.5 : 60); this.air.wave.value.z = this.sweep;
  // Hero
  const onIce = !!p.slide, up = sim.tile(x, z) === 's' ? .1 : 0; this.hero.group.position.set(x, damp(this.hero.group.position.y, up, 14, dt)+(p.knock ? Math.sin(p.knock.t/.24*Math.PI)*.35 : 0), z); this.hero.look(p.fx, p.fy); this.throwing = Math.max(0, (this.throwing || 0)-dt*4.5); this.hero.update(dt, {moving:p.moving ? Math.max(.45, p.speed) : 0, slide:onIce, throwing:this.throwing, wind:+awake, still:!this.motion, talking:talking === 'trainer'}); this.hero.group.visible = !(p.stun > .2 && Math.floor(time*16)%2);
  for (const [f, q] of this.people) { if (q.group.position.x !== f.x || q.group.position.z !== f.y) q.group.position.set(f.x, f.rival ? .1 : 0, f.y); const near = Math.hypot(f.x-x, f.y-z) < 3.2; if (near || talking) q.look(x-f.x, z-f.y); q.update(dt, {wind:+awake, still:!this.motion, talking:talking === f.id}); if (talking === f.id) q.head.rotation.z = Math.sin(time*9)*.05; }
  if (talking === 'trainer') this.hero.head.rotation.z = Math.sin(time*9)*.05;
  // Your Bey
  const bx = lerp(b.px, b.x, k), bz = lerp(b.py, b.y, k), by = (sim.tile(bx, bz) === 's' ? .14 : .02)+(b.mode === 'heel' ? Math.abs(Math.sin(time*5))*.03 : .22); if (this.blade) { this.blade.position.set(bx, by, bz); this.blade.rotation.y += live*(b.mode === 'heel' ? 16 : 34); this.blade.rotation.z = b.mode === 'heel' ? Math.sin(time*6)*.07 : 0; } this.halo.position.set(bx, .025, bz);
  this.torch.visible = b.fire > 0; if (b.fire > 0) { const s = .45+.55*Math.min(1, b.fire/3); this.torch.position.set(bx, by+.1, bz); this.torch.scale.set(s, s*(1+Math.sin(time*30)*.12), s); this.torch.rotation.y += dt*6; if (Math.random() < dt*14 && this.motion) this.burst(bx, by+.5, bz, ['#ff9a3c', '#ffe08a'], 1, .4, {up:1.6, fall:-1, life:.4, size:.8}); }
  this.path.pop(); this.path.unshift(new T.Vector3(bx, by+.08, bz)); const t = this.trail.geometry.attributes.position; this.path.forEach((q, i) => { const n = this.path[Math.min(TRAIL-1, i+1)], m = this.path[Math.max(0, i-1)], dx = m.x-n.x, dz = m.z-n.z, d = Math.hypot(dx, dz) || 1, s = .2*(1-i/TRAIL); t.setXYZ(i*2, q.x-dz/d*s, q.y, q.z+dx/d*s); t.setXYZ(i*2+1, q.x+dz/d*s, q.y, q.z-dx/d*s); }); t.needsUpdate = true; this.trail.visible = this.motion;
  this.things(dt, live, k); this.guide(dt, x, z); this.ambient(dt, live, awake); this.flyBits(dt); this.shoot(dt, x, z);
 }
 things(dt, live, k) {
  const {sim, time} = this, flick = 1+Math.sin(time*13)*.08+Math.sin(time*29)*.05, song = sim.goal()?.need.song && !sim.sung ? sim.island.song : null, beat = song ? (time%(song.length*.62+1.7))/.62 : -1;
  for (const w of this.woken) {
   const on = w.t.on || sim.awake;
   if (w.flame) { w.flame.scale.set(1.25, 1.25*flick, 1.25); w.flame.rotation.y += live*3; w.pool.material.opacity = (sim.island.night ? .5 : .16)*flick; }
   if (w.kind === 'lamp') { w.k = damp(w.k, +on, 5, dt); w.bulb.material.emissiveIntensity = w.k*3.4*flick; w.glow.material.opacity = w.k*.75; w.pool.material.opacity = w.k*(sim.island.night ? .55 : .2)*flick; }
   if (w.kind === 'stone') { const hit = Math.max(0, 1-(sim.time-w.t.hit)*1.8), cue = song && beat >= 0 && song[Math.floor(beat)] === w.t.note && !sim.played.length ? 1-beat%1 : 0, l = Math.max(hit, cue, on ? .55 : 0); if (cue && this.cued !== Math.floor(beat)) { this.cued = Math.floor(beat); this.hum?.(w.t); } w.rune.material.color.copy(w.tint).multiplyScalar(.55+l*2.4); w.glow.material.opacity = l*.8; w.glow.scale.setScalar(1.2+l*1.4); const s = 1+hit*.12*Math.sin(hit*20); w.mesh.scale.set(1/s, s, 1/s); }
   if (w.kind === 'crystal') { w.mesh.visible = !on; w.glow.material.opacity = on ? 0 : .35+.2*Math.sin(time*2+w.t.x); }
   if (w.wheel) { w.v = damp(w.v, on ? w.kind === 'fan' ? 13 : sim.awake ? 3 : 1.1 : 0, 1.6, dt); if (sim.time-w.t.hit < .5 && w.t.hit > 0) w.v = 16; w.wheel.rotation.z -= live*w.v; }
  }
  if (beat >= (song?.length || 0)) this.cued = -1;
  for (const {v, m} of this.vents) { const s = sim.steam(v), blow = s === 2; m.forEach((q, i) => { const a = (time*(blow ? 2.6 : 1.1)+i/5)%1; q.visible = s > 0; q.position.set(v.x+Math.sin(i*2.4+time*3)*.08*(1+a), .15+a*(blow ? 2.3 : .35), v.y); q.scale.setScalar((blow ? .5+a*1.1 : .18+a*.2)*(1-a*.35)); }); }
  for (const s of this.shades) { const {h, m} = s; s.k = damp(s.k, +h.alive, 12, dt); m.visible = s.k > .03 && !sim.awake; m.position.set(lerp(h.px ?? h.x, h.x, k), Math.abs(Math.sin(time*5+h.home.x))*.1, lerp(h.py ?? h.y, h.y, k)); m.scale.set(s.k*(1+Math.sin(time*5+h.home.x)*.07), s.k*(1-Math.sin(time*5+h.home.x)*.07), s.k); m.rotation.y = Math.atan2(sim.player.x-h.x, sim.player.y-h.y)*.6; }
  // Breezes and letters come and go; one figure each.
  const seen = new Set(); for (const l of [...sim.breezes, ...sim.loot]) { seen.add(l); let m = this.sprites.get(l); if (!m) { m = new T.Mesh(l.kind === 'letter' ? this.letterGeo : this.breezeGeo, this.softMat); m.userData.keep = true; this.sprites.set(l, m); this.scene.add(m); } const loot = l.kind, lift = loot ? .5+Math.sin(Math.min(1, l.t*2.2)*Math.PI*.5)*.7 : .55+Math.sin(time*2.6+l.x)*.12; m.position.set(loot ? lerp(l.px, l.x, k) : l.x+Math.sin(time*1.3+l.y)*.14, lift, loot ? lerp(l.py, l.y, k) : l.y); m.rotation.y = l.kind === 'letter' ? time*5 : Math.sin(time*1.3)*.7; m.scale.setScalar(l.kind === 'letter' ? 1.2 : 1.15); }
  for (const [l, m] of this.sprites) if (!seen.has(l)) { m.removeFromParent(); this.sprites.delete(l); }
  for (const g of this.gates) { const u = g.veil.material.uniforms.open; if (g.go || sim.awake) u.value = Math.min(1, u.value+dt*.9); g.veil.visible = u.value < .99; g.group.visible = !this.focus || g.group.position.z < this.focus.a.y; }   // never between the lens and a talk
  for (const q of this.planks) { q.k = damp(q.k, +sim.bridge(q.x), 5, dt); q.m.visible = q.k > .02; q.m.material.opacity = q.k*.92; q.m.position.y = -.06-(1-q.k)*1.4; }
 }
 guide(dt, x, z) {
  const {sim, time} = this, list = sim.goal()?.need.song && !sim.sung && sim.played.length ? [sim.stones[sim.island.song[sim.played.length]]] : sim.bey.fire <= 0 && sim.wanted()[0]?.char === 't' ? [...sim.things.values()].filter(t => t.char === 'f') : sim.wanted(); let to = null, d = 1e9;
  for (const t of list) { const n = Math.hypot(t.x-x, t.y-z); if (n < d) { d = n; to = t; } } this.target = to; const show = !!to && !this.focus && !sim.awake; this.pointer.visible = show && !(sim.goal()?.need.letters); this.compass.visible = show && d > 3.4; if (!show) return;
  const tall = {W:2.9, t:2.05, m:1.3, k:1.5, n:1.45, f:1.2, c:1.05, C:1.05}[to.char] ?? (to.id ? 2.25 : 1.7); this.pointer.position.set(to.x, tall+Math.abs(Math.sin(time*3.4))*.24, to.y); this.pointer.rotation.y = time*2;
  const a = Math.atan2(to.x-x, to.y-z), r = .78+Math.sin(time*6)*.06; this.compass.position.set(x+Math.sin(a)*r, .06, z+Math.cos(a)*r); this.compass.rotation.y = a+Math.PI;
 }
 ambient(dt, live, awake) {
  const {time, sim} = this; this.drift(live);
  this.kites?.forEach(m => { const {x, z, i} = m.userData, k = m.userData.k = damp(m.userData.k ?? +(awake && sim.awake), +awake, .7, dt); m.position.set(x+Math.sin(time*.7+i)*k, .1+k*(3.1+Math.sin(time*1.3+i*2)*.4), z-k*1.5); m.rotation.x = k*1.05; m.rotation.y = lerp(i*1.3, Math.sin(time+i)*.2, k); });
  for (const b of this.birds) { b.wait -= live; if (!b.to && b.wait < 0 && awake) { const a = Math.random()*TAU, nx = b.home.x+Math.cos(a)*.9, nz = b.home.y+Math.sin(a)*.9; if (sim.free(nx, nz)) b.to = [nx, nz]; b.wait = 1+Math.random()*3; } let y = 0; if (b.to) { const dx = b.to[0]-b.x, dz = b.to[1]-b.z, d = Math.hypot(dx, dz); if (d < .06) b.to = null; else { b.x += dx/d*live*1.3; b.z += dz/d*live*1.3; b.m.rotation.y = Math.atan2(dx, dz); y = Math.abs(Math.sin(time*11))*.16; } } b.m.position.set(b.x, y, b.z); const nap = awake ? 1 : .92+Math.sin(time*1.6+b.x)*.03; b.m.scale.set(1/nap, nap, 1); }
  for (const g of this.wind) { if (!awake || !this.motion) { g.m.visible = false; continue; } g.wait -= dt; if (g.wait < 0 && !g.m.visible) { g.m.visible = true; g.u.t.value = 0; g.m.position.set(this.eye.x-7+g.r()*7, 1+g.r()*2.4, this.eye.z-4+g.r()*8); } if (g.m.visible) { g.u.t.value += dt*.75; g.m.position.x += dt*1.6; if (g.u.t.value > 1.45) { g.m.visible = false; g.wait = .4+g.r()*2.6; } } }
 }
 // One steady angle from above. It slides with you, glances at gates and leans in for a talk.
 shoot(dt, x, z) {
  const s = this.shot, c = this.camera, a = this.aspect || 1.4, wide = a > 1; let lean = 0, tx = x+this.sim.player.fx*.5, tz = z+this.sim.player.fy*.35, zoom = 1, drop = 0;
  if (this.focus) { const {a:p, b:q} = this.focus; tx = q ? (p.x+q.x)/2 : p.x; tz = q ? (p.y+q.y)/2 : p.y; if (q && wide) tz -= .55; /* room for the far one's hair */ zoom = wide ? .56 : .66; drop = this.low || 0; lean = wide ? this.lean || 0 : 0; } else if (this.glance) { tx = this.glance.x; tz = this.glance.z; if ((this.glance.t -= dt) < 0) this.glance = null; } else if (this.sweep > 0 && this.sweep < 22) { zoom = 1.45; }
  const half = Math.tan(c.fov*Math.PI/360), d = Math.max((wide ? 13.4 : 8.2)/(2*half*a), (wide ? 8.6 : 9)/(2*half))*s.zoom;
  // Keep land in the picture: stop following a little before the shore.
  if (!this.focus) { const vw = half*a*d, vh = half*d*1.2, {w, h} = this.sim; tx = vw*2 > w+1 ? (w-1)/2 : clamp(tx, vw-(wide ? 3.2 : 1.6), w-vw+(wide ? 2.6 : .6)); tz = vh*2 > h ? (h-1)/2+.6 : clamp(tz, vh-1.4, h-vh+(wide ? 2.4 : 4.4)); }
  const q = 1-Math.exp(-dt*(this.focus || this.glance ? 4 : 5.5)); s.x += (tx-s.x)*q; s.z += (tz-s.z)*q; s.zoom += (zoom-s.zoom)*(1-Math.exp(-dt*3)); s.drop += (drop-s.drop)*q; s.lean = (s.lean || 0)+(lean-(s.lean || 0))*q; this.eye.set(s.x, 0, s.z);
 const shift = s.drop*d*half*1.15; this.shake = Math.max(0, this.shake-dt*1.6); const j = this.shake*this.shake*.5, jx = s.lean*d*half*a+(Math.random()-.5)*j, jy = (Math.random()-.5)*j;
  c.aspect = a; c.position.set(s.x+jx, d*.8+jy, s.z+shift+d*.6); c.up.copy(UP); c.lookAt(s.x+jx, .4+jy, s.z+shift); c.updateProjectionMatrix();
  this.sun.position.set(s.x-6, 14, s.z+5); this.sun.target.position.set(s.x, 0, s.z);
 }
 // Where a tap on the screen meets the ground.
 pick(nx, ny) { const v = new T.Vector3(nx*2-1, 1-ny*2, .5).unproject(this.camera).sub(this.camera.position), k = -this.camera.position.y/v.y; return k > 0 ? {x:this.camera.position.x+v.x*k, y:this.camera.position.z+v.z*k} : null; }
 // Point above someone's head, as a share of the screen.
 above(x, y, h=1.5) { const v = new T.Vector3(x, h, y).project(this.camera); return {x:(v.x+1)/2, y:(1-v.y)/2}; }
 dispose() { for (const p of [this.hero, ...this.people.values()]) p.dispose?.(); if (this.blade) { this.blade.removeFromParent(); disposeBlade(this.blade); } release(this.scene); this.breezeGeo.dispose(); this.letterGeo.dispose(); this.softMat.dispose(); this.spot.dispose(); this.dot.dispose(); this.scene.background?.dispose(); this.cloudMat.map.dispose(); this.env.dispose(); this.sun.dispose(); }
}
