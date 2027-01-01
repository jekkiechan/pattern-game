// The factory on screen. Reads the simulation, never changes it. Draws between two steps of it, so movement is
// smooth at any frame rate, and turns its events into light, foam and shake.
import * as T from 'three';
import '../beybattle/shading.js';
import {Post} from '../beybattle/post.js';
import {Governor, PROBE} from '../beybattle/governor.js';
import {Cast} from './cast.js';
import {Room, LOOK} from './room.js';
import {Marks, Sparks, KIND} from './marks.js';
import {heroPose, toyPose, rollTurn} from './poses.js';
import {heroOf, readMap, PLACES} from './config.js';
import {ROLL, PAD_R, HERO_R, warned} from './engine.js';

const {sin, cos, PI, min, max, abs, hypot, atan2, tan} = Math, TAU = PI*2, mix = (a, b, t) => a+(b-a)*t, bend = (a, b, t) => a+(((b-a+PI)%TAU+TAU)%TAU-PI)*t, lin = h => new T.Color(h).toArray();
const PITCH = 1.0, PIXELS = 3.2e6, RED = [1, .1, .04], AMBER = [1, .42, .04], STAR = [1.7, .95, .16], WHITE = [1.05, 1.1, 1.25];
const BITS = {scuttle:['#ff4f45', '#ffd34a'], pepper:['#14b8c8', '#eef6ff'], hopper:['#5fdc3a', '#e9ffc2'], bumper:['#7b3ff2', '#c9d6ea'], twirl:['#ff4fa8', '#ffe066'], horse:['#fff3e0', '#ff7fd0'], clatter:['#e02b3c', '#ffc42e', '#223a9e'], merry:['#ff6fc0', '#ffd34a', '#fff0dd'], overwind:['#ffc42e', '#fff4d6', '#136b58']};
for (const k in BITS) BITS[k] = BITS[k].map(lin);

// The same rough guess as in Beybattle; the governor corrects it while playing.
function capability() {
 const forced = new URLSearchParams(location.search).get('quality'), probe = document.createElement('canvas').getContext('webgl2'), info = probe?.getExtension('WEBGL_debug_renderer_info'), name = info ? probe.getParameter(info.UNMASKED_RENDERER_WEBGL) : ''; probe?.getExtension('WEBGL_lose_context')?.loseContext();
 if (['0', '1', '2'].includes(forced)) return {tier:+forced, locked:true}; if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return {tier:0, software:true};
 return {tier:matchMedia('(pointer: coarse)').matches && min(screen.width, screen.height) < 600 || (navigator.deviceMemory || 8) < 4 ? 1 : 2};
}
// The governor remembers its step under its own name here: this game draws different things from Beybattle.
const shelf = {getItem:() => { try { return localStorage.getItem('foamRushGraphics'); } catch { return null; } }, setItem:(_, v) => { try { localStorage.setItem('foamRushGraphics', v); } catch {} }};

export class View {
 constructor(canvas, {motion=true}={}) {
  this.canvas = canvas; this.motion = motion; const {tier, locked, software} = capability(); this.governor = new Governor(tier, shelf); this.fixed = locked || software; this.software = software; this.tier = this.fixed ? tier : this.governor.now.tier;
  const r = this.renderer = new T.WebGLRenderer({canvas, antialias:!software && !this.tier, powerPreference:'high-performance'}); r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.info.autoReset = false;
  this.post = new Post(r, this.tier, (devicePixelRatio || 1) >= 1.9 && min(screen.width, screen.height) >= 600 ? 2 : 4); this.post.bloom = .42; this.post.vignette = .22; this.post.saturation = 1.22;
  this.camera = new T.PerspectiveCamera(36, 1, .5, 120); this.scene = new T.Scene(); this.scene.background = new T.Color(LOOK.dock.sky); this.scene.fog = new T.Fog(LOOK.dock.sky, 34, 70);
  const sun = this.sun = new T.DirectionalLight('#fff1d6', 2.7); sun.shadow.mapSize.set(...Array(2).fill(this.tier > 1 ? 2048 : 1024)); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3; this.sky = new T.HemisphereLight('#a9c4ff', '#2b2a78', 1.7); this.scene.add(sun, sun.target, this.sky);
  this.cast = new Cast(this.scene, this.tier ? 1 : .75); this.marks = new Marks(this.scene); this.sparks = new Sparks(this.scene);
  this.root = new T.Matrix4(); this.m = new T.Matrix4(); this.e = new T.Euler(); this.q = new T.Quaternion(); this.p = new T.Vector3(); this.s = new T.Vector3(); this.v = new T.Vector3();
  this.time = 0; this.skip = 0; this.cam = {x:0, z:0, d:20, set:false}; this.shake = 0; this.slow = 0; this.inset = [0, 0]; this.cover = [[0, 0], [0, 0]]; this.fade = []; this.hero = null; this.shown = null; this.setTier(this.tier, true);
 }
 // --- how much this device can draw
 setTier(tier, first) {
  if (!first && tier === this.tier) return this.resize(); this.tier = tier; this.post.setTier(tier); this.renderer.shadowMap.enabled = tier > 0; this.sun.castShadow = tier > 0; this.cast.shadow(tier > 0); this.sparks.rate = tier > 1 ? 1 : tier ? .75 : .45; this.resize();
 }
 quality(low) { this.low = low; this.setTier(low ? 0 : this.fixed ? this.tier : this.governor.now.tier); }
 govern(raw) { if (this.fixed || this.low) return; const say = this.governor.frame(raw); if (say === 'probe') this.skip = PROBE; else if (say === 'step') this.setTier(this.governor.now.tier); }
 ratio() {
  const area = this.w*this.h, best = min(devicePixelRatio || 1, [this.software ? 1 : 1.2, 1.5, 2][this.tier]); if (this.software) return max(.35, min(best, Math.sqrt(3.2e5/area)));
  return max(.6, min(best, max(1, Math.sqrt(PIXELS/area)))*(this.fixed || this.low ? 1 : this.governor.now.sharpness));
 }
 resize() {
  const box = this.canvas.parentElement?.getBoundingClientRect(); if (!box || box.width < 1 || box.height < 1) return; this.w = box.width; this.h = box.height; const k = this.ratio();
  this.renderer.setPixelRatio(k); this.renderer.setSize(this.w, this.h, false); this.post.resize(this.w*k, this.h*k, true); this.camera.aspect = this.w/this.h; this.camera.updateProjectionMatrix(); this.cam.set = false;
 }
 // --- rooms
 build(name, place) {
  const key = name+place; if (this.built === key) return; this.built = key; this.room?.dispose(); const id = PLACES[place].id, L = LOOK[id]; this.map = readMap(name); this.room = new Room(this.map, id); this.scene.add(this.room.group);
  this.scene.background.set(L.sky); this.scene.fog.color.set(L.sky); this.sun.color.set(L.sun); this.sky.color.set(L.fill[0]); this.sky.groundColor.set(L.fill[1]); const c = this.sun.shadow.camera; c.left = -14; c.right = 14; c.top = 11; c.bottom = -11; c.near = 1; c.far = 50; c.updateProjectionMatrix(); this.sun.position.set(-7, 18, 8); this.sun.target.position.set(0, 0, 0);
 }
 // A new game. Shapes are made now, so the first toy of a kind never stops the picture.
 open(game) {
  this.game = game; this.shown = null; this.cast.drop(); this.sparks.clear(); this.fade = []; this.build(game.map.name, game.place); const id = game.def.id; this.cast.need(id, 1);
  const kinds = game.mode === 'demo' ? ['scuttle', 'pepper', 'hopper'] : game.boss || game.goal === 'boss' ? [PLACES[game.place].boss, 'scuttle', 'hopper', 'pepper', ...(game.place === 1 ? ['horse'] : [])] : ['scuttle', 'pepper', 'hopper', 'bumper', 'twirl'];
  for (const k of kinds) this.cast.need(k, TOYS_MAX(k)); this.cast.need('dart-'+id, 150); if (id === 'pattern') this.cast.need('dart-gold', 110); for (const [k, n] of [['ball', 110], ['heart', 4], ['spring', 24], ['key', 24], ['hand', 5], ['hub', 1], ['gear', 24], ['arrow', 1]]) this.cast.need(k, n); if (id === 'mallow') this.cast.need('roller', 1);
  this.hero = this.fresh(id); this.cam.set = false; if (!this.fixed && !this.low && this.governor.begin()) this.setTier(this.governor.now.tier); this.warm();
 }
 fresh(id) { return {id, walk:0, go:0, kick:0, drum:0, load:0, act:0, down:0, won:0, lean:[0, 1]}; }
 warm() { const sets = [...this.cast.sets.values()]; this.cast.clear(); for (const id of this.cast.sets.keys()) this.cast.put(id, this.at(0, -30, 0)); this.cast.flush(); this.post.prepare(this.scene, this.camera, !this.software); return sets.length; }
 // The hero on a stand, with toys running round behind. Home and the heroes page use it.
 show(id, {place=0}={}) { if (this.shown?.id === id && this.shown.place === place) return; this.game = null; this.cast.drop(); this.sparks.clear(); this.fade = []; this.build(PLACES[place].maps[2], place); this.cast.need(id, 1); for (const k of ['scuttle', 'pepper', 'hopper', 'twirl']) this.cast.need(k, 4); this.cast.need('plinth', 1); this.hero = this.fresh(id); this.shown = {id, place, born:this.time, shot:2.5, face:0, toys:['scuttle', 'hopper', 'scuttle', 'pepper', 'twirl'].map((type, i) => ({type, seat:i, wind:i, mode:'walk', t:1, span:1, dizzy:0, mind:{}, gone:0}))}; this.warm(); }

 // --- small helpers
 at(x, y, z, turn=0, s=1) { return this.root.compose(this.p.set(x, y, z), this.q.setFromEuler(this.e.set(0, turn, 0)), typeof s === 'number' ? this.s.setScalar(s) : this.s.set(...s)); }
 // Model space looks along +z, the simulation along +x.
 stand(x, y, z, face, pose) { this.at(x, y, z, PI/2-face); const o = pose?.root; if (o) this.root.multiply(this.m.compose(this.p.set(...o.p), this.q.setFromEuler(this.e.set(...o.r)), this.s.setScalar(o.s ?? 1))); return this.root; }
 project(x, y, z) { this.v.set(x, y, z).project(this.camera); return [(this.v.x+1)/2*this.w, (1-this.v.y)/2*this.h, this.v.z]; }

 // --- what just happened
 tell(list) {
  const s = this.sparks, g = this.game, me = this.hero, dart = lin(g.def.dart);
  for (const e of list) switch (e.kind) {
   case 'room': this.build(e.name, e.place); this.cam.set = false; s.clear(); this.fade = []; break;
   case 'shot': me.kick = 1; me.drum++; s.glint(0, e.x, .82, e.z, e.gold ? .62 : .36, e.gold ? STAR : [1.5, 1.2, .8], .09, {turn:e.n}); if (e.gold) s.glint(2, e.x, .82, e.z, .3, STAR, .18, {grow:1.6}); break;
   case 'hit': s.glint(0, e.x, .6, e.z, e.gold ? .55 : .34, e.gold ? STAR : [1.4, 1.3, 1], .12, {turn:e.id+this.time}); s.shower(e.gold ? 5 : 2, e.x, .6, e.z, [dart], {speed:3, up:3.5, size:.11, life:.5}); break;
   case 'key': s.glint(0, e.x, .85, e.z, .62, STAR, .16, {turn:this.time*3}); s.glint(2, e.x, .85, e.z, .35, STAR, .25, {grow:2}); s.shower(4, e.x, .8, e.z, [[1, .55, .03]], {speed:4, up:5, size:.13, life:.6}); break;
   case 'clang': s.glint(0, e.x, .6, e.z, .5, WHITE, .12, {turn:e.x*9}); for (let i = 0; i < 3; i++) s.glint(3, e.x, .6, e.z, .2, WHITE, .2, {vx:(Math.random()-.5)*9, vz:(Math.random()-.5)*9, vy:3, wide:.25, turn:Math.random()*3}); break;
   case 'pop': this.burst(e); break;
   case 'land': { const b = e.boss; for (let i = 0; i < (b ? 12 : 5); i++) { const a = i/(b ? 12 : 5)*TAU; s.glint(1, e.x+cos(a)*(b ? 1.3 : .4), .2, e.z+sin(a)*(b ? 1.3 : .4), b ? .7 : .35, [.5, .55, .8], .45, {vx:cos(a)*(b ? 6 : 3), vz:sin(a)*(b ? 6 : 3), grow:.8, solid:.5, a:.6}); } if (b) this.kickback(.5); break; }
   case 'roll': for (let i = 0; i < 4; i++) s.glint(1, e.x+(Math.random()-.5)*.5, .25, e.z+(Math.random()-.5)*.5, .32, [.6, .65, .9], .4, {vx:-cos(e.a)*3*Math.random(), vz:-sin(e.a)*3*Math.random(), grow:.8, solid:.5, a:.5}); break;
   case 'close': s.glint(2, e.x, .9, e.z, .7, [.5, 1.9, 2.4], .35, {grow:1.8}); s.glint(0, e.x, 1.1, e.z, .9, [.5, 1.9, 2.4], .2); break;
   case 'ouch': s.glint(0, e.x, 1, e.z, 1.2, [2.2, .3, .2], .2); s.shower(8, e.x, .9, e.z, [lin('#ff3f6e'), lin(g.def.color)], {speed:5, up:5}); this.kickback(.55); this.post.aberration = this.motion ? .8 : 0; break;
   case 'healed': for (let i = 0; i < 7; i++) s.glint(0, e.x+(Math.random()-.5), .5+Math.random(), e.z+(Math.random()-.5), .3, [2, .5, .9], .5, {vy:2.5}); break;
   case 'pick': s.glint(0, e.x, .3, e.z, .22, [.7, 1.4, 2], .16); break;
   case 'wall': s.glint(1, e.x, .6, e.z, .16, [.7, .75, .9], .2, {grow:.8, solid:.4, a:.6}); break;
   case 'bounce': s.glint(2, e.x, .6, e.z, .16, [1, 1.2, 1.5], .18, {grow:1.4}); break;
   case 'fizz': s.glint(1, e.x, .6, e.z, .22, [1.2, .4, .2], .25, {grow:.9, a:.7}); break;
   case 'burst': { const big = e.r > 1.8; this.fade.push({kind:KIND.burst, x:e.x, z:e.z, r:e.r, t:0, life:big ? .45 : .3, a:.7, tone:lin('#ff8fc4')}); s.shower(big ? 22 : 8, e.x, .5, e.z, [lin('#ffc4e0'), lin('#ffffff'), lin('#ff5d9e')], {speed:e.r*3, up:4, size:.18, life:.6}); s.glint(1, e.x, .6, e.z, e.r*.5, [1.4, .7, 1], .22, {grow:.8, a:.5}); this.kickback(big ? .3 : .08); break; }
   case 'bonk': s.glint(2, e.x, 1, e.z, .6, [1.6, .9, 1.3], .25, {grow:1.4}); this.kickback(.18); break;
   case 'volley': s.glint(2, e.x, .8, e.z, .7, STAR, .3, {grow:3}); if (!(e.n%2)) s.glint(0, e.x, 1.3, e.z, 1.1, STAR, .18, {turn:e.n}); break;
   case 'special': this.fade.push({kind:KIND.burst, x:e.x, z:e.z, r:4, t:0, life:.45, a:.5, tone:lin(g.def.color).map(v => v*1.3)}); this.slow = .22; this.kickback(.25); break;
   case 'ready': for (let i = 0; i < 8; i++) { const a = i/8*TAU; s.glint(0, g.hero.x+cos(a)*.7, .6, g.hero.z+sin(a)*.7, .35, STAR, .5, {vy:2.4}); } break;
   case 'crash': this.kickback(e.boss ? .6 : .3); s.shower(e.boss ? 12 : 6, e.x, .5, e.z, [lin('#c9d6ea'), lin('#ffd34a')], {speed:6, up:5}); s.glint(1, e.x, .5, e.z, e.boss ? 1.6 : .8, [.7, .7, .9], .4, {grow:.7, solid:.5, a:.6}); break;
   case 'drum': this.kickback(.3); break;
   case 'mad': s.glint(2, e.x ?? g.boss.x, 1.5, e.z ?? g.boss.z, 1.4, [2.2, .5, .2], .5, {grow:2}); this.kickback(.4); break;
   case 'open': { const t = g.toys.find(o => o.id === e.id); if (t) for (let i = 0; i < 8; i++) s.glint(1, t.x, 2, t.z, .5, [.9, .9, 1.1], .7, {vx:(Math.random()-.5)*5, vy:2, vz:(Math.random()-.5)*5, grow:1, solid:.5, a:.5}); break; }
   case 'powered': this.fade.push({kind:KIND.burst, x:e.x, z:e.z, r:4.5, t:0, life:.6, a:.55, tone:[.2, 1.1, 1.5]}); s.shower(26, e.x, .5, e.z, [lin('#35c8ff'), lin('#ffc42e'), lin('#ffffff')], {speed:6, up:8, life:1.2}); break;
   case 'won': s.shower(70, g.hero.x, 2.5, g.hero.z, ['#35c8ff', '#ffc42e', '#ff4fa8', '#5fdc3a', '#ffffff'].map(lin), {speed:7, up:10, life:1.9, size:.2}); break;
   case 'down': this.slow = .5; this.kickback(.5); break;
  }
 }
 burst(e) {
  const s = this.sparks, tones = BITS[e.type], big = e.boss; s.shower(big ? 90 : e.key ? 15 : 10, e.x, .7, e.z, tones, {speed:big ? 10 : 5.5, up:big ? 11 : 7, size:big ? .32 : .19, life:big ? 2 : 1, dx:e.dx*3, dz:e.dz*3});
  s.glint(0, e.x, .8, e.z, big ? 3.4 : e.key ? 1.15 : .85, e.key ? STAR : WHITE, .18, {turn:e.id}); s.glint(2, e.x, .7, e.z, big ? 1.6 : .5, e.key ? STAR : [.7, .85, 1.3], .3, {grow:big ? 3 : 1.9}); s.glint(1, e.x, .6, e.z, big ? 2 : .75, [.8, .85, 1.1], .3, {grow:.9, solid:.5, a:.55});
  if (e.type !== 'horse') for (const k of ['spring', 'key']) this.fade.push({prop:k, x:e.x, y:.7, z:e.z, vx:e.dx*4+(Math.random()-.5)*4, vy:7+Math.random()*3, vz:e.dz*4+(Math.random()-.5)*4, t:0, life:1, spin:Math.random()*9, size:big ? 2.4 : 1});
  if (big) { this.slow = .7; this.kickback(1); } else this.kickback(e.key ? .16 : .09);
 }
 kickback(k) { if (this.motion) this.shake = min(1, max(this.shake, k)); }
 // How fast the simulation should run right now: a blink of slow motion at the big moments.
 get pace() { return this.slow > 0 && this.motion ? .25 : 1; }

 // --- one picture. `k`: how far between the last two steps. `dt`: seconds since the last picture, 0 while paused.
 draw(k, dt) {
  if (this.skip > 0) { this.skip--; return; } this.time += dt; this.slow = max(0, this.slow-dt); this.shake = max(0, this.shake-dt*2.6); this.post.aberration = max(0, this.post.aberration-dt*3);
  this.cast.clear(); this.marks.begin(this.time); this.room?.run(this.time); if (this.game) this.scenePlay(k, dt); else if (this.shown) this.sceneShow(dt); this.sparks.run(dt); this.marks.end(); this.cast.flush(); this.renderer.info.reset(); this.post.render(this.scene, this.camera);
 }
 scenePlay(k, dt) {
  const g = this.game, h = g.hero, x = mix(h.px, h.x, k), z = mix(h.pz, h.z, k); this.heroAt(g, h, x, z, bend(h.pface, h.face, k), dt); for (const t of g.toys) this.toyAt(t, k, dt); this.loose(g, k, dt); this.floorMarks(g, x, z); this.follow(g, x, z, dt);
 }
 heroAt(g, h, x, z, face, dt) {
  const me = this.hero, ease = (key, to, rate) => { me[key] += (to-me[key])*min(1, dt*rate); }, v = hypot(h.vx, h.vz), dir = atan2(h.vz, h.vx), off = dir-face, d = g.def;
  ease('go', h.roll > 0 || g.state === 'down' ? 0 : min(1, v/5), 12); me.walk += dt*v; me.lean[0] += (-sin(off)*min(1, v/4)-me.lean[0])*min(1, dt*10); me.lean[1] += (cos(off)*min(1, v/4)-me.lean[1])*min(1, dt*10); me.kick = max(0, me.kick-dt*(d.rate > 6 ? 14 : 6)); me.load = h.reload > 0 ? 1-h.reload/d.reload : 0; ease('act', h.act > 0 ? 1 : 0, 10); me.down = g.state === 'down' ? min(1, me.down+dt*2.2) : 0; me.won = g.state === 'won' ? min(1, me.won+dt*3) : 0;
  const pose = heroPose({...me, time:this.time, calm:!this.motion}); let y = 0, turn = PI/2-face; if (me.won) { turn = bend(turn, 0, min(1, me.won*2)); } this.at(x, y, z, turn);
  if (h.roll > 0) { const a = atan2(h.rollZ, h.rollX)-face, t = rollTurn(h.roll); this.root.multiply(this.m.makeTranslation(0, .75+.25*sin(t/2), 0)); this.v.set(cos(a), 0, sin(a)); this.root.multiply(this.m.makeRotationAxis(this.v, t)); this.root.multiply(this.m.makeScale(.92, .88, .92)); this.root.multiply(this.m.makeTranslation(0, -.85, 0)); }
  if (d.id === 'zip' && h.act > 0) this.sparks.glint(3, x-cos(dir)*.6, .5+Math.random(), z-sin(dir)*.6, .35, [1.9, 1, .2], .22, {vx:-h.vx*.2, vz:-h.vz*.2, wide:2.2});
  const blink = h.safe > 0 && g.state === 'play' && h.roll <= 0 && g.mode !== 'demo' ? .5+.5*sin(this.time*26) : 0; this.cast.put(d.id, this.root, pose, blink*.55, 1+me.act*1.2); this.marks.add(KIND.blob, x, z, .78, {tone:[.005, .01, .06], a:.55, y:.02});
 }
 toyAt(t, k, dt) {
  const x = mix(t.px, t.x, k), z = mix(t.pz, t.z, k), y = mix(t.py, t.y, k), face = bend(t.pface, t.face, k); let high = y, squash = 1; if (t.mode === 'drop') { const f = t.t/t.span; high = f*f*(t.k.boss ? 14 : 9); this.marks.add(KIND.spot, x, z, t.r*1.25, {f:1-f, tone:AMBER, a:.55}); } else if (t.landed === undefined) t.landed = .3; if (t.landed > 0) { t.landed -= dt; squash = 1-.4*sin(max(0, t.landed)/.3*PI); }
  const warn = warned(t), pose = toyPose(t, this.time, warn, !this.motion); this.stand(x, high, z, face, pose); if (squash < 1) this.root.multiply(this.m.makeScale(2-squash, squash, 2-squash)); if (t.type === 'hopper' && t.mode !== 'act') this.root.multiply(this.m.makeTranslation(0, 0, 0));
  this.cast.put(t.type, this.root, pose, max(t.flash > .06 ? t.k.boss ? .2 : .6 : 0, warn > .55 ? .22+.22*sin(this.time*30) : 0)); this.marks.add(KIND.blob, x, z, t.r*1.55*(1-min(.5, high*.1)), {tone:[.005, .01, .06], a:.5*(1-min(.6, high*.09)), y:.02}); if (t.mode === 'drop') return;
  if (!t.k.boss && t.hp < t.k.hp) this.marks.add(KIND.arc, x, z, t.r+.34, {f:t.hp/t.k.hp, tone:[1, .5, .1], a:.85});
  if ((t.open || t.dizzy > 0) && t.hp > 0) { const n = t.k.boss ? 5 : 3, up = t.k.boss ? 3.4 : 1.55; if (Math.floor(this.time*12+t.id)%2 === 0) for (let i = 0; i < n; i++) { const a = this.time*4+i/n*TAU, r = t.k.boss ? 1.1 : .5; this.sparks.glint(0, x+cos(a)*r, up, z+sin(a)*r*.7, t.k.boss ? .34 : .2, STAR, .1); } }
  if (t.mode !== 'warn' && !(t.type === 'hopper' && t.mode === 'act') && !(t.mind.what === 'hop' && t.mode === 'act')) return; const f = t.mode === 'act' ? 1 : warn, m = t.mind, lane = (len, half, a=face, tone=RED) => this.marks.add(KIND.lane, x+cos(a)*len/2, z+sin(a)*len/2, len/2, {d:half, turn:a, f, tone, a:.85}), spot = (r, X=x, Z=z, tone=RED) => this.marks.add(KIND.spot, X, Z, r, {f, tone, a:.85});
  switch (t.type) {
   case 'scuttle': lane(2.9, .5); break; case 'pepper': for (const q of [-.27, 0, .27]) lane(5.5, .2, face+q); break; case 'hopper': spot(2.1, m.x, m.z); break; case 'bumper': lane(this.reach(x, z, face, 12), .78); break; case 'twirl': spot(1.5); break; case 'merry': spot(m.what === 'parade' ? 3.2 : 2.5); break;
   case 'clatter': if (m.what === 'drum') this.marks.add(KIND.ring, x, z, 3.4, {f:2.1+f*.5, more:[.3, 3, .42, m.beat], a:.4+.5*f}); else if (m.what === 'march') lane(this.reach(x, z, face, 16), 1.45); else spot(2.2, x, z, AMBER); break;
   case 'overwind': if (m.what === 'hop') spot(3.4, m.x, m.z); else if (m.what === 'hands') for (const hand of m.hands) lane(hand.len, .3, hand.a); else spot(2.6, x, z, AMBER); break;
  }
 }
 reach(x, z, a, most) { let d = 1; while (d < most && !this.game.solid(x+cos(a)*d, z+sin(a)*d)) d += .25; return d; }
 loose(g, k, dt) {
  const c = this.cast, id = 'dart-'+g.def.id, tone = lin(g.def.dart); for (const d of g.darts) { const x = mix(d.px, d.x, k), z = mix(d.pz, d.z, k); c.put(d.gold ? 'dart-gold' : id, this.at(x, .78, z, PI/2-atan2(d.dz, d.dx), d.small ? .6 : d.gold ? 1.25 : 1), null, 0, 1.5); if (dt && (d.gold || g.def.id === 'wren')) this.sparks.glint(3, x, .78, z, d.gold ? .1 : .07, d.gold ? STAR : tone.map(v => v*1.6), .12, {wide:3, turn:-atan2(d.dz*.84, d.dx)}); }
  for (const o of g.floor) { const old = g.clock-o.born; this.at(o.x, .1+(old < .35 ? .5*sin(old/.35*PI) : 0), o.z, o.a, .95); c.put(o.gold ? 'dart-gold' : id, this.root, null, 0, .9+.35*sin(this.time*4+o.a)); }
  for (const b of g.balls) { const x = mix(b.px, b.x, k), z = mix(b.pz, b.z, k); if (b.r > .4) c.put('gear', this.at(x, .5, z, this.time*6, b.r)); else c.put('ball', this.at(x, .6, z, this.time*3, b.r*(1+.08*sin(this.time*20+b.id)))); this.marks.add(KIND.blob, x, z, b.r*2.2, {tone:[1, .1, .02], a:.35, y:.03}); }
  for (const o of g.hearts) if (o.t > 3 || sin(this.time*18) > -.3) { c.put('heart', this.at(o.x, .75+.12*sin(this.time*4), o.z, sin(this.time*1.6)*.5, 1.5)); this.marks.add(KIND.arc, o.x, o.z, .75, {f:o.t/12, tone:[1, .2, .4], a:.9}); }
  const o = g.roller; if (o) { const x = mix(o.px, o.x, k), z = mix(o.pz, o.z, k); o.turn += dt*10; this.at(x, o.r, z, atan2(o.dx, o.dz), o.r); this.root.multiply(this.m.makeRotationX(o.turn)); c.put('roller', this.root); this.marks.add(KIND.blob, x, z, 1.7, {tone:[.005, .01, .06], a:.6, y:.02}); }
  const turned = (hand, y, wide) => { const a = bend(hand.pa ?? hand.a, hand.a, k); c.put('hand', this.at(hand.x, y, hand.z, -a, [hand.len, 1, wide])); this.marks.add(KIND.blob, hand.x+cos(a)*hand.len/2, hand.z+sin(a)*hand.len/2, hand.len*.56, {d:.7, turn:a, tone:[.9, .12, .02], a:.28, y:.03}); };
  if (g.hand) { turned(g.hand, .55, 1.7); c.put('hub', this.at(g.hand.x, .2, g.hand.z)); } for (const t of g.toys) if (t.mind.hands && t.mode === 'act') for (const hand of t.mind.hands) turned(hand, .5, 1.5);
  for (const q of this.fade) { q.t += dt; if (q.prop) { q.vy -= 17*dt; q.x += q.vx*dt; q.y += q.vy*dt; q.z += q.vz*dt; if (q.y < .15 && q.vy < 0) { q.y = .15; q.vy *= -.4; q.vx *= .5; q.vz *= .5; } this.at(q.x, q.y, q.z, q.spin+q.t*6, q.size*min(1, (q.life-q.t)*5)); this.root.multiply(this.m.makeRotationX(q.t*9)); if (q.t < q.life) c.put(q.prop, this.root); } else this.marks.add(q.kind, q.x, q.z, q.r, {f:min(1, q.t/q.life), tone:q.tone, a:q.a ?? 1}); } this.fade = this.fade.filter(q => q.t < q.life);
 }
 floorMarks(g, x, z) {
  const M = this.marks, h = g.hero, tone = lin(g.def.color).map(v => v*1.5); if (g.state !== 'down') M.add(KIND.arc, x, z, .86, {f:h.rest > 0 ? 1-h.rest/(ROLL+g.rollRest) : 1, tone:h.rest > 0 ? [.5, .6, .9] : tone, a:h.rest > 0 ? .6 : .95, y:.05});
  if (g.input.aim && g.state === 'play') { const a = h.face, len = g.def.range; M.add(KIND.aim, x+cos(a)*(len/2+.7), z+sin(a)*(len/2+.7), len/2, {d:.1, turn:a, tone, a:.6}); }
  for (const s of g.shocks) { const big = s.size > 5; M.add(KIND.ring, s.x, s.z, s.size+.5, {f:s.d, more:[s.wide+.1, s.gaps, s.gap, s.a], a:big ? 1 : .95}); }
  if (g.goal === 'pads') g.map.pads.forEach(([px, pz], i) => { const on = i === g.pad && g.state === 'play', done = i < g.pad; M.add(KIND.pad, px, pz, PAD_R*1.19, {f:done ? 1 : on ? g.charge : 0, more:[on ? 1 : 0, 0, 0, 0], tone:done ? [.1, .9, 1.3] : on ? [1.5, .75, .08] : [.3, .4, .8], a:done ? .7 : on ? 1 : .45}); if (on) this.cast.put('arrow', this.at(px, 2.5+.25*sin(this.time*4), pz, this.time*1.5, g.padOn ? .8 : 1.15)); });
 }
 // Thumbs and buttons cover the two lower corners (`cover`: [width, height] in pixels, left and right). A hero who runs
 // in there moves the picture just enough to be seen: sideways or up, whichever is nearer.
 clearOf(x, z, px, free) {
  const up = px*sin(PITCH)*1.12, sx = this.w/2+x*px*1.06, sy = this.inset[0]+free/2+z*up, out = this.out = [0, 0]; for (const [i, side] of [[0, -1], [1, 1]]) { const [cw, ch] = this.cover[i], dx = (side < 0 ? cw-sx : sx-this.w+cw)/px, dz = (sy-this.h+ch)/up; if (dx <= 0 || dz <= 0) continue; if (dx < dz) out[0] = dx*side; else out[1] = dz; } return out;
 }
 // The camera: the whole room if it fits, else near the hero and looking a little ahead.
 follow(g, x, z, dt) {
  const {W, H} = this.map, c = this.cam, [top, low] = this.inset, free = max(120, this.h-top-low), fit = min(this.w/(W+2), free/((H+1.4)*sin(PITCH)+1.6)), least = max(33, min(46, min(this.w, this.h)/10.6)), px = max(fit, least), half = tan(this.camera.fov*PI/360), d = this.h/(2*half*px), sees = [this.w/px/2, free/px/2/sin(PITCH)];
  const boss = g.boss && g.boss.hp > 0 && g.toys.includes(g.boss) ? g.boss : null, a = g.hero.face, ahead = g.input.fire || g.input.aim ? 1.3 : .5; let tx = x+cos(a)*ahead, tz = z+sin(a)*ahead; if (boss) { tx = mix(tx, boss.x, .3); tz = mix(tz, boss.z, .3); } const roomX = max(0, W/2+1-sees[0]), roomZ = max(0, H/2+1-sees[1]); tx = max(-roomX, min(roomX, tx)); tz = max(-roomZ-.6, min(roomZ, tz)); if (g.state === 'won') { tx = mix(tx, x, .7); tz = mix(tz, z, .7); }
  tx += this.clearOf(x-tx, z-tz, px, free)[0]; tz += this.out[1];
  const want = g.state === 'won' ? d*.72 : g.state === 'down' ? d*.8 : d; if (!c.set) { c.x = tx; c.z = tz; c.d = want*(this.motion ? 1.18 : 1); c.set = true; } const e = 1-Math.exp(-dt*5); c.x += (tx-c.x)*e; c.z += (tz-c.z)*e; c.d += (want-c.d)*(1-Math.exp(-dt*3)); const q = this.shake**2*.55, t = this.time*41, X = c.x+sin(t)*q, Z = c.z+cos(t*1.3)*q;
  const shift = (low-top)/2/this.h*2*half*c.d/sin(PITCH); this.camera.position.set(X, sin(PITCH)*c.d, Z+shift+cos(PITCH)*c.d); this.camera.lookAt(X, .4, Z+shift);
 }
 sceneShow(dt) {
  const s = this.shown, d = heroOf(s.id), me = this.hero, still = !this.motion, age = this.time-s.born; s.shot -= dt; me.kick = max(0, me.kick-dt*(d.rate > 6 ? 12 : 5)); me.go = 0; let aim = .32+(still ? 0 : .12*sin(this.time*.7));
  const ring = (t, i) => { const a = this.time*(i%2 ? -.42 : .5)+i*1.9, r = 4.6+i*.55; return [cos(a)*r*1.15, sin(a)*r*.62-4.4, a+(i%2 ? -PI/2 : PI/2)]; };
  s.toys.forEach((t, i) => { t.wind += dt; const [x, z, f] = ring(t, i); t.x = x; t.z = z; this.stand(x, 0, z, f, toyPose(t, this.time, 0, still)); this.cast.put(t.type, this.root, toyPose(t, this.time, 0, still)); this.marks.add(KIND.blob, x, z, .85, {tone:[.005, .01, .06], a:.5, y:.02}); });
  this.at(0, .34, 0, aim); this.cast.put(s.id, this.root, heroPose({...me, time:this.time, calm:still}), 0, 1); this.cast.put('plinth', this.at(0, 0, 0)); this.marks.add(KIND.blob, 0, 0, 2.1, {tone:[.005, .01, .06], a:.6, y:.02}); this.marks.add(KIND.arc, 0, 0, .98, {f:1, tone:lin(d.color).map(v => v*1.4), a:1, y:.33});
  // The whole hero fits between the words above and below him, wings too where there is room.
  const tall = this.h > this.w, fov = this.camera.fov*PI/360, [top, low] = this.inset, high = max(3.55*this.h/max(140, this.h-top-low), 3.5*this.h/this.w), D = high/2/tan(fov), mid = 1.45-(low-top)/this.h*high/2, side = tall ? 0 : (this.sideways ?? 0)*high*this.w/this.h; this.camera.position.set(side+(still ? 0 : sin(this.time*.25)*.35), mid+D*.24, D); this.camera.lookAt(side, mid, 0); return age;
 }
 // A still for cards and pages: see scripts/foam-art.py.
 dispose() { this.cast.drop(); this.room?.dispose(); this.post.dispose(); this.renderer.dispose(); }
}
const TOYS_MAX = k => ({horse:4, clatter:1, merry:1, overwind:1}[k] || 26);
export {HERO_R};
