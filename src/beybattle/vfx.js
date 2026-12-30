// Real-time 3D combat effects for WebGL battles. Events start pooled, self-
// expiring items; blade state (shields, wind-ups, specials) is redrawn each
// frame from the live fighter, so nothing can outlast what it describes.
import * as T from 'three';
import {makeLayers, Item} from './vfx-layers.js';
import {Sparks, Trails, Debris, floorAt, STEEL, EMBER, ENERGY, DROP} from './vfx-particles.js';
import {FLOOR, SPRITE, WALL, SHELL, ARC, PLATE} from './vfx-shaders.js';
import {createSignature} from './vfx-signatures.js';

const TAU = Math.PI*2, {clamp, lerp, damp} = T.MathUtils;
const GOLD = [1, .46, .03], FIRE = [1, .25, .02], SHIELD = [.06, .46, 1], ALERT = [1, .32, .02], DANGER = [1, .07, .015];
const LEAF = [.1, 1, .22], SUN = [1, .72, .08], NEON = [.04, 1, .72], DUST = [.34, .37, .45], WHITE = [1, .95, .85];
const CONFETTI = [[1, .48, .02], [.02, .36, 1], [1, .05, .09], [.05, .8, .12], [.9, .9, .9], [.5, .08, 1]];
const COUNTS = [ // per quality tier
 {rail:2, lines:5, tendrils:3, orbs:4, bolts:1, confetti:18}, {rail:3, lines:10, tendrils:4, orbs:7, bolts:3, confetti:44}, {rail:5, lines:18, tendrils:6, orbs:11, bolts:5, confetti:84}];
const rand = (a=0, b=1) => a+Math.random()*(b-a);
const hash = n => { const s = Math.sin(n*127.1)*43758.5453; return s-Math.floor(s); };

// Blade paint can be near-black; light needs a saturated, bright version of it.
const tintColor = new T.Color(), hsl = {h:0, s:0, l:0};
function vivid(hex) {
 tintColor.set(hex).getHSL(hsl); tintColor.setHSL(hsl.h, hsl.s < .12 ? hsl.s : Math.max(.85, hsl.s), .55);
 const top = Math.max(tintColor.r, tintColor.g, tintColor.b), rgb = ['r', 'g', 'b'].map(c => Math.pow(tintColor[c]/top, 1.45)*.97+.03);
 if (rgb[2] > .9 && rgb[0] < .15) rgb[1] = Math.max(rgb[1], .42); // bright navy tone-maps to lavender: lean to azure
 return rgb;
}
const freshState = () => ({guard:0, ready:0, warn:0, high:0, flame:0, special:0, blaze:0, kind:'', age:9, guardAge:9, warnMax:.6, hitAge:9, hitX:1, hitZ:0, dash:0, rail:0, wave:0, dirX:1, dirZ:0, drip:0, mote:0, lines:WHITE});

export class BattleFX {
 constructor({tier=2, motion=true, camera=null, shake=() => {}}={}) {
  this.camera = camera; this.shake = shake; this.signatures = [null, null];
  this.group = new T.Group(); this.group.name = 'battle-fx'; this.motion = motion;
  this.brush = new Item(); this.states = [freshState(), freshState()]; this.time = 0; this.lock = null; this.lockSeed = {age:0, ring:0, lead:0, tap:[0, 0]};
  this.build(tier);
 }
 build(tier) {
  this.tier = clamp(Math.round(tier), 0, 2); this.scale = [.18, .5, 1][this.tier]; this.counts = COUNTS[this.tier];
  const {layers, uniforms} = makeLayers(this.tier);
  this.layers = layers; this.uniforms = uniforms; this.sparks = new Sparks(layers.streaks); this.trails = new Trails(uniforms, this.tier); this.debris = new Debris(this.group);
  for (const l of Object.values(layers)) this.group.add(l.mesh);
  this.group.add(this.trails.mesh);
  // A fixed set of lights (never toggled, so lit materials never recompile)
  // throws each flash onto the bowl and the blades' metal.
  this.lights = Array.from({length:this.tier}, () => { const light = new T.PointLight('#ffffff', 0, 8, 1.5); light.userData = {power:0, age:0, life:1}; this.group.add(light); return light; });
 }
 begin(match, fighters) {
  this.match = match; this.fighters = fighters;
  this.color = fighters.map(f => vivid(f.accent)); this.team = fighters.map(f => vivid(f.team)); this.trailColor = [this.team[0], this.team[1]];
  // Only these two blades' signature moves exist, ready before the first frame.
  this.dropSignatures(); this.signatures = fighters.map((f, i) => createSignature(this, i)); for (const s of this.signatures) if (s) this.group.add(s.group);
  this.uniforms.teamA.value.setRGB(...this.team[0]); this.uniforms.teamB.value.setRGB(...this.team[1]);
  this.clear();
 }
 setMotion(on) { if (this.motion === on) return; this.motion = on; this.clear(); }
 setTier(tier) {
  if (tier === this.tier) return;
  this.release(); this.build(tier); if (this.fighters) this.begin(this.match, this.fighters);
 }
 clear() {
  for (const k in this.layers) this.layers[k].clear();
  this.sparks.clear(); this.trails.clear(); this.debris.clear(); this.lock = null; this.over = false;
  for (const s of this.signatures) s?.stop();
  for (const s of this.states) Object.assign(s, freshState());
  for (const l of this.lights) { l.intensity = 0; l.userData.power = 0; }
 }
 active() {
  let n = this.sparks.events+this.debris.moving()+(this.lock ? 1 : 0);
  for (const k in this.layers) n += this.layers[k].active();
  for (const s of this.states) n += (s.dash > 0)+(s.rail > 0)+(s.wave > 0);
  for (const s of this.signatures) n += s?.active ? 1 : 0;
  return n;
 }
 dropSignatures() { for (const s of this.signatures) s?.dispose(); this.signatures = [null, null]; }
 // How dark the house lights should be for the moves now playing, 0..1.
 dim() { let k = 0; for (const s of this.signatures) if (s?.active) k = Math.max(k, s.spec.dim*s.power*(1-(s.gone || 0))*(s.clock < s.spec.hold ? 1 : .55)); return k; }
 release() { this.dropSignatures(); this.debris.clear(); for (const k in this.layers) this.layers[k].dispose(); this.trails.dispose(); this.uniforms.noiseMap.value.dispose(); for (const l of this.lights) l.dispose(); this.group.clear(); }
 dispose() { this.release(); this.group.removeFromParent(); this.fighters = null; }

 // --- frame -------------------------------------------------------------
 // `raw` is real time: it keeps signature moves at full speed through slow motion.
 update(dt, simulating, raw=dt) {
  if (!this.fighters) return;
  const {layers, motion} = this, live = simulating && !this.over;
  if (motion) this.time += dt;
  // Sparks and shockwaves keep real speed during a signature's cut-in: no debris hangs in front of it.
  const pace = motion && this.signatures.some(s => s?.active && s.clock < s.spec.hold) ? Math.max(dt, raw) : dt;
  this.uniforms.time.value = motion ? this.time%600 : 0;
  for (const k in layers) if (k !== 'streaks') layers[k].begin(pace);
  if (motion) {
   this.stepLights(pace); this.sparks.step(pace);
   for (let i = 0; i < 2; i++) this.bladeState(i, dt, live);
   if (this.lock) this.drawLock(dt);
   this.trails.build(this.fighters, this.trailColor);
  } else for (let i = 0; i < 2; i++) this.staticState(i, live);
  for (const s of this.signatures) s?.update(raw, live);
  this.debris.step(dt);
  for (const k in layers) layers[k].flush();
 }
 // Stage one single-frame instance; the caller sets the rest and writes it.
 paint(style, rgb, alpha, x, y, z, size) { const it = this.brush.reset(style, 1, rgb, alpha); it.x = x; it.y = y; it.z = z; it.size = size; return it; }
 light(slot, x, y, z, rgb, power, life) {
  const l = this.lights[Math.min(slot, this.lights.length-1)]; if (!l) return;
  const u = l.userData; if (u.age < u.life && u.power*(1-u.age/u.life) > power) return;
  l.position.set(x, y, z); l.color.setRGB(rgb[0]*.85+.15, rgb[1]*.85+.15, rgb[2]*.85+.15); u.power = power; u.age = 0; u.life = life;
 }
 stepLights(dt) { for (const l of this.lights) { const u = l.userData; u.age += dt; const k = Math.max(0, 1-u.age/u.life); l.intensity = u.power*.1*k*k; } }

 // --- blade states ------------------------------------------------------
 bladeState(i, dt, live) {
  const f = this.fighters[i], b = f.blade, s = this.states[i], {floor, walls, shells, arcs} = this.layers, {x, y, z} = f.pos, t = this.time;
  const grounded = y-floorAt(x, z) < .12 && Math.hypot(x, z) < 6, on = live && grounded, move = Math.hypot(f.vel.x, f.vel.z);
  if (move > .4) { s.dirX = f.vel.x/move; s.dirZ = f.vel.z/move; }
  s.age += dt; s.hitAge += dt; s.guardAge += dt; s.dash = Math.max(0, s.dash-dt); s.rail = Math.max(0, s.rail-dt); s.wave = Math.max(0, s.wave-dt);
  const casting = on && b.specialTime > 0 && !(b.specialType === 'rush' && b.specialHit);
  if (casting) s.kind = b.specialType;
  s.guard = damp(s.guard, on && b.guard > 0 ? 1 : 0, 16, dt); s.ready = damp(s.ready, on && b.counterReady > 0 ? 1 : 0, 12, dt);
  s.warn = damp(s.warn, on && b.warning > 0 ? 1 : 0, 18, dt); s.flame = damp(s.flame, on && b.energy >= 100 ? 1 : 0, 6, dt);
  s.special = damp(s.special, casting ? 1 : 0, casting ? 22 : 11, dt); s.blaze = damp(s.blaze, on && b.rush > 0 ? 1 : 0, b.rush > 0 ? 30 : 9, dt);

  if (s.warn > .02) { // a rival (or you) winding up: the floor fuse fills as it is about to go
   const k = clamp(1-b.warning/s.warnMax, 0, 1), rgb = k > .72 ? DANGER : ALERT;
   let it = this.paint(FLOOR.WARN, rgb, s.warn*(.85+k*.3), x, .05, z, 1.95-k*.25); it.t = k; it.dx = .42; floor.write(it);
   it = this.paint(FLOOR.POOL, rgb, s.warn*(.2+k*.4), x, .03, z, 2.2); floor.write(it);
   it = this.paint(WALL.FLAME, rgb, s.warn*(.35+k*.6), x, 0, z, .88); it.dx = .3+k*.75; it.rot = i*3; walls.write(it);
   for (let j = 0; j < (this.tier ? 3 : 0); j++) { it = this.paint(ARC.SPIRAL, rgb, s.warn*(.4+k*.6), x, .16, z, .07); it.rot = j*TAU/3-t*7; it.dx = 2.1-k*.3; it.dy = 1.7; it.dz = .75; it.w = .5; arcs.write(it); }
   this.drip(s, dt*k*60, x, y+.1, z, FIRE);
  }
  s.high = damp(s.high, on && this.above(i) ? 1 : 0, 14, dt); if (s.high > .02) this.lane(i, s.high);
  if (s.guard > .02) {
   // The first moments of a shield can counter: they read gold, then blue.
   const fresh = b.guard >= .7 && !b.perfectUsed, it = this.paint(SHELL.DOME, fresh ? GOLD : SHIELD, s.guard*(1.05+.5*Math.exp(-s.guardAge*7)), x+f.up.x*.22, y+.24, z+f.up.z*.22, 1.12+.08*Math.exp(-s.hitAge*9));
   it.t = clamp(s.guardAge/.26, 0, 1); it.dx = s.hitX; it.dy = .25; it.dz = s.hitZ; it.dw = s.hitAge; shells.write(it);
   const ring = this.paint(FLOOR.HEX, fresh ? GOLD : SHIELD, s.guard*.6, x, .04, z, 1.55); ring.rot = t*.8; floor.write(ring);
  }
  if (s.ready > .02) {
   const pulse = 1+.18*Math.sin(t*14), it = this.paint(WALL.FLAME, GOLD, s.ready*.95*pulse, x, 0, z, .92); it.dx = 1.25; it.rot = 5+i; walls.write(it);
   const ring = this.paint(FLOOR.STAR, GOLD, s.ready*.95*pulse, x, .04, z, 1.5); ring.rot = -t*2.2; floor.write(ring);
   for (let j = 0; j < 2; j++) { const a = this.paint(ARC.ORBIT, GOLD, s.ready*1.2, x, y+.45+j*.22, z, .085); a.rot = t*9+j*Math.PI; a.dx = 1.05; a.dy = -2.4; a.dz = .1; a.w = 1; arcs.write(a); }
   this.drip(s, dt*26, x, y+.2, z, GOLD);
  }
  if (s.flame > .02 && s.special < .3) { const it = this.paint(WALL.FLAME, this.color[i], s.flame*(.55-.35*s.guard), x, 0, z, .84); it.dx = .95; it.rot = 9+i*2; walls.write(it); this.drip(s, dt*9, x, y+.3, z, this.color[i]); }
  if (s.special > .02 && !this.signatures[i]?.active) this[s.kind+'State']?.(i, dt, s, f); // 'wave' has none: its wall is a timed item. The top-tier moves always have their signature
  if (s.dash > 0) this.speedLines(f, s, clamp(s.dash/.2, 0, 1), s.lines);
  if (s.rail > 0) this.railArc(f, s);
  if (s.wave > 0) this.waveSpray(i, dt, s);
  this.trailColor[i] = s.kind === 'rush' && s.special > .1 ? this.color[i] : this.team[i];
  this.trails.sample(i, dt, x, z, f.vel.x, f.vel.z, s.blaze, b.rush > 0 ? 1 : clamp((f.speed-7)/5, 0, .5), on && move > .8);
  if (on) this.grindTrickle(i, dt, f, s, move);
 }
 // Reduced motion: still, labelled-by-shape markers and nothing else.
 staticState(i, live) {
  if (!live) return;
  const f = this.fighters[i], b = f.blade, {floor, shells} = this.layers, {x, y, z} = f.pos;
  const ring = (style, rgb, size, alpha=1) => { const it = this.paint(style, rgb, alpha, x, .04, z, size); it.t = style === FLOOR.WARN ? 1 : 0; it.dx = .4; floor.write(it); };
  if (b.warning > 0) ring(FLOOR.WARN, ALERT, 1.8, .6);
  if (b.counterReady > 0) ring(FLOOR.STAR, GOLD, 1.5); if (this.above(i)) this.lane(i, 1);
  if (b.guard > 0 || b.specialTime > 0 && b.specialType === 'guard' && !this.signatures[i]?.active) { const it = this.paint(SHELL.DOME, b.guard > 0 ? SHIELD : this.color[i], 1, x, y+.24, z, 1.12); it.t = 1; it.dw = -1; shells.write(it); }
  if (b.specialTime > 0 && !this.signatures[i]?.active) { ring(FLOOR.MARK, this.color[i], 1.75); const sigil = {guard:FLOOR.HEX, mend:FLOOR.ROSETTE, counter:FLOOR.STAR, drain:FLOOR.VORTEX}[b.specialType]; if (sigil !== undefined) ring(sigil, b.specialType === 'mend' ? LEAF : this.color[i], 1.4, .8); }
  if (this.match?.lock && !i) { const foe = this.fighters[1], it = this.paint(FLOOR.MARK, WHITE, .8, (x+foe.pos.x)/2, .04, (z+foe.pos.z)/2, 2.1); floor.write(it); }
 }
 // Above the rival with a dash to spare: the way down lights up. A computer rival shows it only as it winds up, as a warning.
 above(i) { const b = this.fighters[i].blade; return b.high > 0 && b.dashCD <= 0 && b.rush <= 0 && !this.match.lock && (!i || this.match.versus || b.warning > 0); }
 lane(i, alpha) {
  const a = this.fighters[i].pos, b = this.fighters[1-i].pos, dx = b.x-a.x, dz = b.z-a.z, it = this.paint(FLOOR.LANE, i && !this.match.versus ? DANGER : this.team[i], alpha, a.x, .05, a.z, clamp(Math.hypot(dx, dz)-.5, 1.7, 5.5)); it.rot = -Math.atan2(dz, dx); this.layers.floor.write(it);
 }
 // Glowing flecks that rise off a charged blade; `amount` is a running budget.
 drip(s, amount, x, y, z, rgb) {
  s.mote += amount*(.35+.65*this.scale);
  while (s.mote >= 1) { s.mote--; const a = rand(0, TAU), r = rand(.5, .95); this.sparks.emit(ENERGY, x+Math.cos(a)*r, y, z+Math.sin(a)*r, 0, rand(2.2, 4.6), 0, rand(.3, .6), .028, rgb, 0); }
 }
 grindTrickle(i, dt, f, s, speed) {
  const {x, y, z} = f.pos, r = Math.hypot(x, z), rush = f.blade.rush > 0, rim = r > this.match.radius-.72 && speed > 2.5, spin = f.blade.cfg.spin;
  s.drip += dt*(this.scale*.8+.2)*((rush ? 190 : speed > 4 ? 14+(speed-4)*16 : 0)+(rim ? 130 : 0));
  for (; s.drip >= 1; s.drip--) {
   if (rim && Math.random() < .5) { // blade edge against the wall throws sparks along its spin
    const nx = x/r, nz = z/r, k = rand(3, 8)*spin; this.sparks.emit(STEEL, x+nx*.72, y+.3, z+nz*.72, -nx*rand(.5, 3)+nz*k, rand(1, 4.5), -nz*rand(.5, 3)-nx*k, rand(.18, .45), .022, WHITE, 0); continue;
   }
   const back = rand(1, rush ? 6 : 3), side = rand(-1.8, 1.8); this.sparks.emit(STEEL, x-s.dirX*.1, y+.04, z-s.dirZ*.1, f.vel.x*.25-s.dirX*back-s.dirZ*side, rand(.6, rush ? 4 : 2.2), f.vel.z*.25-s.dirZ*back+s.dirX*side, rand(.12, rush ? .5 : .32), rush ? .024 : .017, WHITE, 0);
  }
 }
 speedLines(f, s, alpha, rgb) {
  const n = this.counts.lines, {x, y, z} = f.pos;
  for (let j = 0; j < n; j++) {
   const beat = this.time*5.5+hash(j+3), k = beat%1, seed = j+Math.floor(beat)*7, a = hash(seed)*TAU, r = .7+hash(seed+.5)*.55, side = Math.cos(a)*r, up = .4+Math.sin(a)*r*.7, back = .1+k*2.1, len = .7+1.5*hash(seed+.2);
   if (up < .06) continue;
   const hx = x-s.dirX*back-s.dirZ*side, hz = z-s.dirZ*back+s.dirX*side;
   this.sparks.segment(hx-s.dirX*len, y+up, hz-s.dirZ*len, hx, y+up, hz, .022, alpha*Math.sin(k*Math.PI), rgb, false);
  }
 }

 // --- specials that last ------------------------------------------------
 rushState(i, dt, s, f) {
  const {x, y, z} = f.pos, rgb = this.color[i], {shells, floor} = this.layers;
  let it = this.paint(SHELL.COMET, rgb, s.special*1.15, x, y+.36, z, 1.02); it.dx = s.dirX; it.dz = s.dirZ; it.dw = 3.1; shells.write(it);
  it = this.paint(SHELL.BOW, rgb, s.special, x+s.dirX*.15, y+.36, z+s.dirZ*.15, 1.12); it.dx = s.dirX; it.dz = s.dirZ; it.dw = 1.5; shells.write(it);
  floor.write(this.paint(FLOOR.POOL, FIRE, s.special*.45, x, .03, z, 2.2));
  this.speedLines(f, s, s.special, rgb); this.light(1, x, y+.9, z, FIRE, 26*s.special, .2);
  s.mote += dt*170*this.scale;
  for (; s.mote >= 1; s.mote--) { const a = rand(0, TAU), q = rand(.4, .9); this.sparks.emit(EMBER, x+Math.cos(a)*q, y+rand(.1, .8), z+Math.sin(a)*q, -s.dirX*rand(1, 6)+rand(-1, 1), rand(.4, 3), -s.dirZ*rand(1, 6)+rand(-1, 1), rand(.25, .7), .034, FIRE, 0); }
 }
 guardState(i, dt, s, f) {
  const {x, y, z} = f.pos, rgb = this.color[i], {plates, floor, shells} = this.layers, hit = Math.exp(-s.hitAge*6);
  for (let j = 0; j < 12; j++) {
   // Two counter-rotating courses fly in from outside and lock together.
   const top = j >= 6, k = 1-Math.pow(1-clamp((s.age-j*.018)/.2, 0, 1), 3), a = (top ? -.9 : .7)*this.time+(j+(top ? .5 : 0))*TAU/6, r = lerp(3.2, top ? .98 : 1.3, k);
   if (k <= 0) continue;
   const it = this.paint(PLATE.ARMOUR, rgb, Math.min(1, s.special*1.4), x+Math.cos(a)*r, y+(top ? 1.16 : .52)+(1-k)*1.4, z+Math.sin(a)*r, (top ? .4 : .56)*(.4+.6*s.special));
   it.rot = Math.PI/2-a; it.dy = top ? -.62 : -.06; it.dx = (1-k)*5; it.w = hit+(1-k)*1.2; plates.write(it);
  }
  let it = this.paint(FLOOR.HEX, rgb, s.special*1.25, x, .045, z, 2.15); it.rot = this.time*.5; floor.write(it);
  it = this.paint(SHELL.DOME, rgb, s.special*.42, x, y+.3, z, 1.2); it.t = clamp((s.age-.12)/.2, 0, 1); it.dx = s.hitX; it.dy = .25; it.dz = s.hitZ; it.dw = s.hitAge; shells.write(it);
 }
 mendState(i, dt, s, f) {
  const {x, y, z} = f.pos, {arcs, floor, walls, sprites} = this.layers, k = clamp(s.age/.18, 0, 1);
  for (let j = 0; j < 4; j++) { const thin = j > 1, it = this.paint(ARC.HELIX, j%2 ? SUN : LEAF, s.special*(thin ? .55 : 1.15), x, y+.05, z, thin ? .045 : .15); it.rot = j*Math.PI+(thin ? 1.2 : 0)+this.time*(thin ? -3.2 : 4.6); it.dx = thin ? 1.3 : 1.08; it.dy = 2.5*k; it.w = thin ? .3 : .9; arcs.write(it); }
  let it = this.paint(FLOOR.ROSETTE, LEAF, s.special*1.15, x, .045, z, 1.95*(.5+.5*k)); it.rot = this.time*.7; floor.write(it);
  floor.write(this.paint(FLOOR.POOL, LEAF, s.special*.4, x, .03, z, 2.4));
  it = this.paint(WALL.PILLAR, LEAF, s.special*.9, x, 0, z, 1.02); it.dx = 3.1; it.rot = i; walls.write(it);
  this.light(1, x, y+1.2, z, LEAF, 16*s.special, .2);
  s.mote += dt*44*(.3+.7*this.scale);
  for (; s.mote >= 1; s.mote--) {
   const a = rand(0, TAU), r = rand(.55, 1.4), leaf = Math.random() < .55, m = sprites.take(leaf ? SPRITE.LEAF : SPRITE.PLUS, rand(.6, 1), leaf && Math.random() < .4 ? SUN : LEAF, leaf ? .95 : 1.1);
   m.at(x+Math.cos(a)*r, y+rand(.05, .5), z+Math.sin(a)*r).grow(rand(.11, .17), .07); m.vx = -Math.sin(a)*1.6; m.vz = Math.cos(a)*1.6; m.vy = rand(1.8, 3.2); m.drag = .8; m.dx = m.dz = 1; m.rot = leaf ? rand(0, TAU) : 0; m.spin = leaf ? rand(-4, 4) : 0; m.fadeIn = .15; m.event = false;
  }
 }
 drainState(i, dt, s, f) {
  const foe = this.fighters[1-i], a = foe.pos, b = f.pos, rgb = this.color[i], {arcs, floor, sprites, walls} = this.layers, t = this.time;
  const dx = b.x-a.x, dz = b.z-a.z, len = Math.hypot(dx, dz) || 1, ay = a.y+.45, by = b.y+.5, count = this.counts.tendrils;
  for (let j = 0; j < count; j++) { const it = this.paint(ARC.TENDRIL, j%3 ? rgb : WHITE, s.special*(j%3 ? 1.1 : .6), a.x, ay, a.z, j%3 ? .13 : .05); it.rot = j*TAU/count-t*5; it.dx = b.x; it.dy = by; it.dz = b.z; it.dw = .5+.22*(j%2); it.w = .4; arcs.write(it); }
  const orbs = this.counts.orbs;
  for (let j = 0; j < orbs; j++) { // beads of stolen spin riding the same twist
   const k = (t*1.5+j/orbs)%1, bend = Math.sin(k*Math.PI), q = j*2.4-t*5+k*7, side = Math.cos(q)*bend*.6, it = this.paint(SPRITE.ORB, rgb, s.special*Math.min(1, bend*2.5), a.x+dx*k-dz/len*side, lerp(ay, by, k)+Math.sin(q)*bend*.45+bend*.45, a.z+dz*k+dx/len*side, .25*(1-.4*k)); it.dx = it.dz = 1; it.dy = .3; sprites.write(it);
  }
  let it = this.paint(FLOOR.VORTEX, rgb, s.special*1.1, a.x, .045, a.z, 2.05); floor.write(it);
  it = this.paint(FLOOR.SHOCK, rgb, s.special*.8, b.x, .045, b.z, 1.3+.12*Math.sin(t*22)); it.t = .4; floor.write(it);
  it = this.paint(WALL.FLAME, rgb, s.special*.95, b.x, 0, b.z, .9); it.dx = 1.3; it.rot = 2; walls.write(it);
 }
 counterState(i, dt, s, f) {
  const {x, y, z} = f.pos, rgb = this.color[i], {plates, floor, arcs} = this.layers, n = 6;
  for (let j = 0; j < n; j++) {
   const k = 1-Math.pow(1-clamp((s.age-j*.025)/.18, 0, 1), 3), a = this.time*2.3+j*TAU/n, r = lerp(.3, 1.34, k);
   const it = this.paint(PLATE.MIRROR, rgb, Math.min(1, s.special*1.4), x+Math.cos(a)*r, y+.72+.07*Math.sin(this.time*4+j*2), z+Math.sin(a)*r, .5*k*s.special);
   it.rot = Math.PI/2-a; it.dx = (1-k)*4+.12; it.dy = -.14; it.w = Math.exp(-Math.abs(s.hitAge*9-j*.35)*1.3)+(1-k); plates.write(it);
  }
  const it = this.paint(FLOOR.STAR, rgb, s.special*1.2, x, .045, z, 1.95); it.rot = this.time*.9; floor.write(it);
  for (let j = 0; j < 2; j++) { const a = this.paint(ARC.ORBIT, j ? WHITE : rgb, s.special*.75, x, y+.35+j*.7, z, .05); a.rot = this.time*2.3+j*Math.PI; a.dx = 1.34; a.dy = -2.6; a.w = .6; arcs.write(a); }
 }
 waveSpray(i, dt, s) { // droplets torn off the crest as it rolls out
  const w = s.crest; if (!w?.live || w.age < 0) return;
  s.mote += dt*260*this.scale;
  for (; s.mote >= 1; s.mote--) { const a = rand(0, TAU), r = w.size+.35, px = w.x+Math.cos(a)*r, pz = w.z+Math.sin(a)*r; if (Math.hypot(px, pz) < 5.8) this.sparks.emit(DROP, px, floorAt(px, pz)+w.dx*rand(.45, .8)*(1-w.t), pz, Math.cos(a)*rand(2, 5), rand(1, 4), Math.sin(a)*rand(2, 5), rand(.3, .6), .032, this.color[i], 0); }
 }
 // A jagged polyline, redrawn on a stepped clock so pausing freezes it.
 bolt(ax, ay, az, bx, by, bz, amp, width, heat, rgb, seed) {
  const n = this.tier ? 7 : 4, beat = seed+Math.floor(this.time*18)*3.7; let px = ax, py = ay, pz = az;
  for (let k = 1; k <= n; k++) {
   const u = k/n, w = k < n ? amp*Math.sin(u*Math.PI) : 0, qx = ax+(bx-ax)*u+(hash(beat+k)-.5)*w, qy = ay+(by-ay)*u+(hash(beat+k+20)-.35)*w, qz = az+(bz-az)*u+(hash(beat+k+40)-.5)*w;
   this.sparks.segment(px, py, pz, qx, qy, qz, width*(1.15-.5*u), heat, rgb, true); px = qx; py = qy; pz = qz;
  }
 }
 railArc(f, s) {
  const a0 = Math.atan2(f.pos.z, f.pos.x), k = clamp(s.rail/.25, 0, 1), reach = .25+(1-s.rail/.85)*1.1, r = this.match.radius+.18, n = this.counts.rail;
  for (let side = -1; side <= 1; side += 2) for (let j = 0; j < n; j++) {
   const a = a0+side*reach*j/n, b = a0+side*reach*(j+1)/n, y = floorAt(r, 0)+.12;
   this.bolt(Math.cos(a)*r, y, Math.sin(a)*r, Math.cos(b)*r, y, Math.sin(b)*r, .5, .045, k*(1-.6*j/n), NEON, j*5+side);
  }
  for (let j = 0; j < 2; j++) { const a = a0+(hash(Math.floor(this.time*18)+j)-.5)*1.1; this.bolt(f.pos.x, f.pos.y+.4, f.pos.z, Math.cos(a)*r, floorAt(r, 0)+.15, Math.sin(a)*r, .45, .035, k, NEON, 60+j*9); }
 }

 // --- shared bursts -----------------------------------------------------
 ring(x, z, rgb, from, to, life, gain=1, wait=0) { const it = this.layers.floor.take(FLOOR.SHOCK, life, rgb, gain).at(x, .05, z).grow(from, to, 2.6).wait(wait); it.dx = 0; return it; }
 sprite(style, x, y, z, rgb, from, to, life, gain=1) { const it = this.layers.sprites.take(style, life, rgb, gain).at(x, y, z).grow(from, to, 3); it.dx = it.dz = 1; it.dy = style === SPRITE.BURST ? 2.6 : .9; it.dw = Math.random(); it.rot = rand(0, TAU); it.snap = style === SPRITE.STAR || style === SPRITE.FLARE; return it; }
 dust(x, z, count, reach, rgb=DUST) {
  const n = Math.max(this.tier ? 2 : 0, Math.round(count*(.25+.75*this.scale)));
  for (let j = 0; j < n; j++) { const a = (j+rand(-.4, .4))*TAU/n, d = this.sprite(SPRITE.DUST, x+Math.cos(a)*.3, floorAt(x, z)+.12, z+Math.sin(a)*.3, rgb, .22, rand(.45, .8), rand(.5, .95), .34), v = reach*rand(1.6, 2.8); d.vx = Math.cos(a)*v; d.vz = Math.sin(a)*v; d.vy = rand(.5, 1.2); d.drag = 3.2; d.dy = .15; d.fade = 1.5; }
 }
 // Grinding steel: two crescent jets leave the contact along each edge's spin.
 grind(x, y, z, nx, nz, power, spinA, spinB) {
  const n = Math.round((36+430*Math.pow(power, 1.35))*this.scale);
  for (let j = 0; j < n; j++) {
   const jet = j%2 ? -spinB : spinA, a = rand(-1, 1)*rand(.1, .75), tx = nz*jet, tz = -nx*jet, c = Math.cos(a), s = Math.sin(a), lazy = j%14 === 0;
   const speed = lazy ? rand(2, 5) : rand(4, 9+13*power)*(1-Math.abs(a)*.45);
   const vx = (tx*c-tz*s)*speed, vz = (tx*s+tz*c)*speed, lead = rand(0, .045); // already spread along the jet
   this.sparks.emit(lazy ? EMBER : STEEL, x+vx*lead, y+rand(-.12, .16), z+vz*lead, vx, lazy ? rand(3, 6) : rand(.12, .6)*speed*.62+rand(.4, 2.4), vz, lazy ? rand(1.1, 2) : rand(.2, .45+.45*power), lazy ? .024 : rand(.011, .022), WHITE);
  }
 }
 spray(kind, x, y, z, count, speed, lift, life, rgb, width=.03) { // even radial burst
  const n = Math.round(count*this.scale);
  for (let j = 0; j < n; j++) { const a = rand(0, TAU), v = speed*rand(.35, 1), out = rand(.05, .4); this.sparks.emit(kind, x+Math.cos(a)*out, y, z+Math.sin(a)*out, Math.cos(a)*v, lift*rand(.1, 1), Math.sin(a)*v, life*rand(.45, 1), width*rand(.6, 1.1), rgb); }
 }
 jet(kind, x, y, z, dx, dz, spread, count, speed, lift, life, rgb, width=.03) { // aimed fan
  const n = Math.round(count*this.scale);
  for (let j = 0; j < n; j++) { const a = rand(-1, 1)*rand(0, spread), v = speed*rand(.3, 1), c = Math.cos(a), s = Math.sin(a); this.sparks.emit(kind, x, y, z, (dx*c-dz*s)*v, lift*rand(0, 1), (dx*s+dz*c)*v, life*rand(.4, 1), width*rand(.6, 1.1), rgb); }
 }
 chips(style, x, y, z, count, rgb, size, speed) { // tumbling glass or hex flakes
  const n = Math.max(4, Math.round(count*(.3+.7*this.scale)));
  for (let j = 0; j < n; j++) { const a = (j+Math.random())*TAU/n, v = speed*rand(.5, 1), c = this.sprite(style, x+Math.cos(a)*.7, y+rand(-.1, .5), z+Math.sin(a)*.7, rgb, size*rand(.6, 1.2), size*.4, rand(.4, .8)); c.vx = Math.cos(a)*v; c.vz = Math.sin(a)*v; c.vy = rand(1.5, 4.5); c.grav = 9; c.drag = .8; c.tumble = rand(9, 20); c.spin = rand(-6, 6); c.dy = .3; }
 }
 nova(x, y, z, rgb, from, to, life, gain=1) { return this.layers.shells.take(SHELL.NOVA, life, rgb, gain).at(x, y, z).grow(from, to, 2.4); }
 crack(x, z, rgb, size, life) { const it = this.layers.floor.take(FLOOR.CRACK, life, rgb, 1).at(x, .04, z).grow(size*.75, size, 6); it.rot = rand(0, 6); it.fade = .5; return it; }
 facing(i) { // unit vector from blade i to its rival
  const a = this.fighters[i].pos, b = this.fighters[1-i].pos, x = b.x-a.x, z = b.z-a.z, d = Math.hypot(x, z) || 1; this.aim ??= {x:1, z:0}; this.aim.x = x/d; this.aim.z = z/d; return this.aim;
 }

 // --- events ------------------------------------------------------------
 event(e) {
  if (!this.fighters) return;
  if (e.type === 'finish') { this.over = true; this.lock = null; }
  if (e.type === 'warning') this.states[e.i].warnMax = e.duration || .6;
  if (e.type === 'special') this.signature(e);
  if (!this.motion) { if (e.type === 'finish' && e.kind === 'burst' && e.loser !== null) this.burst(e.loser); return; }
  const move = e.i === undefined ? null : this.signatures[e.i]; if (move?.active) move.note?.(e);
  const handler = HANDLERS[e.type]; if (handler) this[handler](e);
 }
 // A blade with its own move replaces the shared picture for that kind.
 signature({i, kind}) { const s = this.signatures[i]; if (s?.spec.key === kind) s.start(kind); else s?.stop(); }
 onClash({x, z, power}) {
  const k = clamp(power/22, .12, 1), big = power > 9, y = floorAt(x, z)+.42, n = this.facing(0), [a, b] = this.fighters;
  this.sprite(SPRITE.STAR, x, y, z, GOLD, .6+.7*k, 1+1.7*k, .13+.07*k, .8+.3*k).fade = 1.7;
  this.ring(x, z, GOLD, .2, 1.5+1.9*k, .4, .55+.6*k); this.grind(x, y, z, n.x, n.z, k, a.blade.cfg.spin, b.blade.cfg.spin);
  this.dust(x, z, 3+7*k, .5+k); this.light(0, x, y+.6, z, FIRE, 14+46*k, .16+.16*k);
  if (!big) return;
  this.sprite(SPRITE.BURST, x, y, z, FIRE, 1.1, 1.8+2.1*k, .3, 1).fade = .6;
  const flare = this.sprite(SPRITE.FLARE, x, y, z, GOLD, 2.4, 3.6+2*k, .2, .8); flare.rot = 0; flare.dy = 2.5; flare.fade = 1.4;
  this.ring(x, z, this.team[0], .2, 2.4+2.4*k, .55, .8, .06); this.crack(x, z, FIRE, .9+1.1*k, .9);
 }
 onLaunch({quality=.5}) {
  this.fighters.forEach((f, i) => {
   const {x, z} = f.pos, y = floorAt(x, z), q = i ? .5 : quality;
   this.ring(x, z, this.team[i], .3, 2.3+1.6*q, .55, 1.1); this.ring(x, z, GOLD, .2, 1.5+q, .35, .6, .05); this.dust(x, z, 10, 1.2);
   this.crack(x, z, FIRE, 1.1+.6*q, .8); this.spray(STEEL, x, y+.08, z, 50+60*q, 7+4*q, 4, .5, WHITE, .026); this.sprite(SPRITE.STAR, x, y+.2, z, this.team[i], .8, 1.5+q, .1);
   if (q >= .8) { this.ring(x, z, GOLD, .3, 4.4, .75, 1.1, .08); this.spray(ENERGY, x, y+.3, z, 40, 6, 7, .6, GOLD); }
   this.light(i, x, y+.8, z, WHITE, 34, .3);
  });
 }
 onDash({i, counter, downhill}) {
  const f = this.fighters[i], s = this.states[i], b = f.blade, {x, y, z} = f.pos, v = Math.hypot(b.vx, b.vz), to = this.facing(i), dx = v > .5 ? b.vx/v : to.x, dz = v > .5 ? b.vz/v : to.z, rgb = s.lines = counter ? GOLD : downhill ? WHITE : this.team[i];
  s.dash = .42; s.dirX = dx; s.dirZ = dz;
  this.ring(x, z, rgb, .5, counter || downhill ? 3 : 2.3, .38, 1); this.dust(x-dx*.4, z-dz*.4, 6, .9);
  this.jet(ENERGY, x, y+.3, z, -dx, -dz, .7, 46, 9, 2.4, .4, rgb, .034); this.jet(STEEL, x, y+.05, z, -dx, -dz, .9, 60, 10, 3.6, .45, WHITE, .024);
  this.sprite(SPRITE.STAR, x-dx*.5, y+.3, z-dz*.5, rgb, .7, 1.6, .12); this.light(0, x, y+.7, z, rgb, 24, .22);
 }
 onGuard({i}) { const s = this.states[i], {x, z} = this.fighters[i].pos; s.guardAge = 0; s.hitAge = 9; this.ring(x, z, GOLD, 1.9, 1.05, .22, .8).fade = .3; }
 onBlock({i}) {
  const {x, y, z} = this.fighters[i].pos, s = this.states[i], n = this.facing(i), px = x+n.x*.85, pz = z+n.z*.85; s.hitAge = 0; s.hitX = n.x; s.hitZ = n.z;
  this.sprite(SPRITE.STAR, px, y+.5, pz, SHIELD, .6, 1.4, .12, .9); this.ring(x, z, SHIELD, 1, 2.1, .35, .8);
  this.chips(SPRITE.HEXCHIP, px, y+.45, pz, 7, SHIELD, .13, 3.4); this.jet(ENERGY, px, y+.45, pz, n.x, n.z, 1.3, 34, 8, 3, .35, SHIELD); this.light(0, px, y+.7, pz, SHIELD, 26, .22);
 }
 onPerfect({i}) {
  const {x, y, z} = this.fighters[i].pos;
  this.layers.shells.take(SHELL.SHATTER, .55, GOLD, 1.35).at(x, y+.24, z).grow(1.1, 2.7, 2.6).fade = .55;
  this.ring(x, z, GOLD, .9, 4, .6, 1.4); this.ring(x, z, GOLD, .6, 2.6, .4, .8, .05); this.sprite(SPRITE.STAR, x, y+.6, z, GOLD, 1.2, 3, .11).rot = 0;
  this.chips(SPRITE.SHARD, x, y+.6, z, 20, GOLD, .24, 6); this.spray(ENERGY, x, y+.5, z, 90, 11, 6, .6, GOLD, .036); this.light(0, x, y+1.2, z, GOLD, 70, .4);
 }
 onCounter({i}) {
  const n = this.facing(i), {x, y, z} = this.fighters[1-i].pos, px = x-n.x*.5, pz = z-n.z*.5;
  for (let j = 0; j < 2; j++) { const it = this.sprite(SPRITE.SLASH, px, y+.55, pz, GOLD, 1.9, 2.5, .42, 1.25).wait(j*.07); it.rot = .5+j*2.2; it.fade = .7; it.dy = 1.6; }
  this.nova(x, y+.35, z, GOLD, .5, 2.2, .4); this.ring(px, pz, GOLD, .3, 3.6, .5, 1.3); this.sprite(SPRITE.STAR, px, y+.5, pz, GOLD, 1, 2.4, .1);
  this.jet(ENERGY, px, y+.4, pz, n.x, n.z, .8, 80, 15, 5, .5, GOLD, .038); this.jet(STEEL, px, y+.4, pz, n.x, n.z, 1.1, 130, 14, 6, .6, WHITE); this.light(0, px, y+1, pz, GOLD, 64, .3);
 }
 // The full weight of a dash from above: the bowl cracks and steel flies on down the slope.
 onDownhill({i, x, z, blocked}) {
  if (blocked) return; const n = this.facing(i), y = floorAt(x, z)+.4, rgb = this.team[i];
  this.crack(x, z, FIRE, 2.6, 1.2); this.ring(x, z, rgb, .4, 4.6, .55, 1.2); this.nova(x, y-.1, z, rgb, .4, 2, .38);
  this.jet(STEEL, x, y, z, n.x, n.z, .8, 180, 17, 5, .65, WHITE, .032); this.dust(x, z, 12, 1.6); this.light(0, x, y+.7, z, FIRE, 70, .3);
 }
 onRail({i}) {
  const {x, y, z} = this.fighters[i].pos; this.states[i].rail = .85;
  this.sprite(SPRITE.STAR, x, y+.4, z, NEON, 1, 2.2, .12); this.ring(x, z, NEON, .4, 3, .45, 1.1); this.spray(ENERGY, x, y+.3, z, 60, 9, 5, .45, NEON); this.light(0, x, y+.8, z, NEON, 44, .5);
 }
 onWall({i, x, z, power=8}) {
  const f = this.fighters[i]; x ??= f.pos.x; z ??= f.pos.z;
  const r = Math.hypot(x, z) || 1, nx = x/r, nz = z/r, px = x+nx*.68, pz = z+nz*.68, y = floorAt(x, z)+.32, k = clamp(power/13, .3, 1), spin = f.blade.cfg.spin;
  this.jet(STEEL, px, y, pz, nz*spin-nx*.45, -nx*spin-nz*.45, .7, 170*k, 15*k, 5, .6, WHITE); this.spray(EMBER, px, y, pz, 8, 3, 5, 1.4, WHITE, .032);
  this.sprite(SPRITE.STAR, px, y, pz, FIRE, .6, .9+1.3*k, .11); this.ring(x, z, FIRE, .5, 1.6+k, .35, .8); this.dust(px, pz, 5, .6); this.light(0, x, y+.6, z, FIRE, 40*k, .22);
 }
 onFinalSpin() {
  for (let j = 0; j < 3; j++) { const it = this.layers.floor.take(FLOOR.PULSE, 1.5, j === 1 ? ALERT : DANGER, 1.25-j*.25).at(0, .05, 0).grow(.2, 6.1, 1.5).wait(j*.32); it.fade = .7; it.dx = 0; }
  this.light(0, 0, 2.4, 0, ALERT, 60, .9);
 }
 onSpecial({i, kind}) {
  const own = this.signatures[i]?.active, f = this.fighters[i], s = this.states[i], {x, y, z} = f.pos, mend = kind === 'mend', rgb = mend ? LEAF : this.color[i], n = this.facing(i);
  s.kind = kind; s.age = 0; s.hitAge = 9; s.dirX = n.x; s.dirZ = n.z; if (own) return;
  // Power-up: energy snaps inward, then the move opens out of the blade.
  this.ring(x, z, rgb, 3, .7, .3, 1).fade = .25; this.ring(x, z, rgb, .4, 3.2, .34, .6, .06); this.sprite(SPRITE.STAR, x, y+.6, z, rgb, 1, 2.6, .1).rot = 0; this.light(1, x, y+1.4, z, rgb, 40, .3);
  if (kind === 'rush') { this.nova(x, y+.35, z, rgb, .6, 2.3, .4); this.jet(EMBER, x, y+.3, z, -n.x, -n.z, .7, 110, 11, 5, .8, FIRE, .036); this.dust(x, z, 9, 1.2); this.crack(x, z, FIRE, 1.6, .9); }
  if (kind === 'wave') {
   s.wave = 1.1; const wall = s.crest = this.layers.walls.take(WALL.WAVE, 1.1, rgb, 1.15).at(x, 0, z).grow(.8, 7.4, 1.5); wall.dx = 2.5; wall.fade = .45; wall.rot = 1;
   if (this.tier > 1) { const back = this.layers.walls.take(WALL.WAVE, 1, rgb, .8).at(x, 0, z).grow(.6, 6, 1.5).wait(.17); back.dx = 1.5; back.fade = .6; back.rot = 4; }
   const pulse = this.layers.floor.take(FLOOR.PULSE, 1.1, rgb, 1.1).at(x, .05, z).grow(.8, 7.9, 1.5); pulse.fade = .5; pulse.dx = 0; this.dust(x, z, 8, 1.6);
  }
  if (kind === 'mend') this.spray(ENERGY, x, y+.2, z, 50, 3, 9, .8, SUN);
  if (kind === 'counter' || kind === 'guard') this.chips(kind === 'guard' ? SPRITE.HEXCHIP : SPRITE.SHARD, x, y+.5, z, 10, rgb, .16, 5);
 }
 onImpact(e) {
  const s = this.signatures[e.i];
  if (s?.active && s.kind === e.kind) s.impact(e); else this.genericImpact(e);
 }
 genericImpact({i, target, kind, x, z, blocked}) {
  const y = floorAt(x, z)+.45, s = this.states[i], n = this.facing(i), rgb = this.color[i];
  if (kind === 'counter') { s.hitAge = 0; const h = this.facing(i); s.hitX = h.x; s.hitZ = h.z; }
  if (blocked) { // the guard holds: small, cold and brief
   this.sprite(SPRITE.STAR, x, y, z, SHIELD, .7, 1.4, .12, .8); this.ring(x, z, SHIELD, 1, 2.4, .4, .7); this.chips(SPRITE.HEXCHIP, x, y, z, 10, SHIELD, .15, 4); this.spray(ENERGY, x, y, z, 26, 6, 3, .35, SHIELD); this.light(0, x, y+.6, z, SHIELD, 22, .25);
   const t = this.states[target]; t.hitAge = 0; t.hitX = -n.x; t.hitZ = -n.z; return;
  }
  const light = kind === 'counter' || kind === 'drain' ? .62 : 1;
  this.sprite(SPRITE.BURST, x, y, z, rgb, 1.3, 3.7*light, .32, 1).fade = .6; this.sprite(SPRITE.STAR, x, y, z, rgb, 1, 2.6*light, .1);
  this.ring(x, z, rgb, .8, 4.6*light, .5, 1); this.nova(x, y-.1, z, rgb, .5, 2.5*light, .42); this.light(0, x, y+1, z, rgb, 80*light, .35);
  this.spray(ENERGY, x, y, z, 80*light, 12, 6, .55, rgb, .038);
  if (kind === 'rush') { this.ring(x, z, FIRE, .3, 5.6, .75, 1, .08); this.crack(x, z, FIRE, 2.4, 1.3); this.jet(STEEL, x, y, z, n.x, n.z, 1.2, 260, 19, 8, .8, WHITE, .036); this.jet(EMBER, x, y, z, n.x, n.z, 1.5, 40, 7, 8, 1.6, FIRE, .036); this.dust(x, z, 12, 1.8); }
  if (kind === 'wave') { const w = this.layers.walls.take(WALL.WAVE, .6, rgb, 1).at(x, 0, z).grow(.5, 2.1, 2); w.dx = 1.8; w.fade = .6; w.rot = 7; this.spray(DROP, x, y, z, 120, 6, 9, .9, rgb, .036); }
  if (kind === 'drain') { this.ring(x, z, rgb, 2.8, .4, .4, 1.2).fade = .2; this.jet(ENERGY, x, y, z, -n.x, -n.z, .5, 60, 13, 3, .6, rgb, .036); }
  if (kind === 'counter') { const it = this.sprite(SPRITE.SLASH, x, y, z, rgb, 1.8, 2.4, .36, 1.2); it.dy = 1.6; it.fade = .7; this.chips(SPRITE.SHARD, x, y, z, 12, rgb, .2, 5); }
 }

 // --- spin clash --------------------------------------------------------
 onLock({x, z}) {
  const l = this.lock = this.lockSeed, y = floorAt(x, z); l.age = l.ring = l.lead = 0; l.tap[0] = l.tap[1] = 0;
  this.sprite(SPRITE.BURST, x, y+.45, z, GOLD, 1.2, 3.8, .34, 1).fade = .6; this.sprite(SPRITE.STAR, x, y+.45, z, WHITE, 1, 2.6, .1); this.ring(x, z, this.team[0], .4, 5, .6, 1.2); this.ring(x, z, this.team[1], .4, 3.6, .55, 1.2, .08);
  const n = this.facing(0); this.grind(x, y+.42, z, n.x, n.z, .8, 1, 1); this.crack(x, z, FIRE, 1.9, 1.6); this.dust(x, z, 10, 1.5); this.light(0, x, y+1, z, WHITE, 80, .4);
 }
 onLockTap({i, mark}) {
  const l = this.lock; if (!l) return; l.lead = this.match.lockLead(); if (!mark) return;
  const {x, y, z} = this.fighters[i].pos, n = this.facing(i); l.tap[i] = mark/2;
  this.jet(ENERGY, x-n.x*.5, y+.4, z-n.z*.5, n.x, n.z, 1.1, 40*mark, 6+4*mark, 3.4, .36, this.team[i], .036); this.ring(x, z, mark > 1 ? GOLD : this.team[i], .7, 1.4+mark*.7, .3, .5*mark);
 }
 drawLock(dt) {
  const l = this.lock, [a, b] = this.fighters, grind = this.match.lock, {floor, shells, sprites} = this.layers, x = grind ? grind.x : (a.pos.x+b.pos.x)/2, z = grind ? grind.z : (a.pos.z+b.pos.z)/2, y = floorAt(x, z), n = this.facing(0), t = this.time;
  l.age += dt; l.ring += dt; l.tap[0] *= Math.exp(-9*dt); l.tap[1] *= Math.exp(-9*dt);
  if (!grind && l.age > 2) { this.lock = null; return; } // never outlive a missed lock-end
  const on = clamp(l.age/.12, 0, 1), push = Math.max(l.tap[0], l.tap[1]), heat = clamp(.6+l.age*.35, 0, 1.2);
  let it = this.paint(SHELL.LOCK, WHITE, on*(.95+push*.35), x, y+.22, z, 1.62+.05*Math.sin(t*19)+.12*push); it.dx = n.x; it.dz = n.z; it.dw = l.lead*.45; shells.write(it);
  it = this.paint(FLOOR.POOL, GOLD, heat*(.35+.15*hash(Math.floor(t*24))), x, .03, z, 2.6); floor.write(it);
  it = this.paint(SPRITE.STAR, FIRE, heat*.8, x, y+.42, z, .6+.35*hash(Math.floor(t*24)+.4)); it.dx = it.dz = 1; it.dy = .8; it.rot = Math.floor(t*24)*.7; sprites.write(it);
  if (l.ring > .24) { l.ring = 0; l.side = 1-(l.side || 0); this.ring(x, z, this.team[l.side], .8, 3.6, .5, .75); }
  // A steady shower of steel from the grinding edges, plus a tall fountain.
  l.spark = (l.spark || 0)+dt*620*(.3+.7*this.scale)*this.scale*heat;
  for (; l.spark >= 1; l.spark--) {
   const up = Math.random() < .3, jet = Math.random() < .5 ? 1 : -1, q = rand(-.55, .55), c = Math.cos(q), s = Math.sin(q), v = up ? rand(1, 4) : rand(5, 14), tx = n.z*jet, tz = -n.x*jet;
   this.sparks.emit(up && Math.random() < .25 ? EMBER : STEEL, x, y+.42, z, (tx*c-tz*s)*v, up ? rand(6, 11) : rand(1, 5), (tx*s+tz*c)*v, up ? rand(.6, 1.3) : rand(.2, .6), rand(.016, .032), WHITE);
  }
  for (let j = 0; j < this.counts.bolts; j++) { const beat = Math.floor(t*9)+j*13, q = hash(beat)*TAU, r = 1.7+hash(beat+.3)*1.3, px = x+Math.cos(q)*r, pz = z+Math.sin(q)*r; this.bolt(x+Math.cos(q)*.6, y+.5, z+Math.sin(q)*.6, px, floorAt(px, pz)+.05, pz, .7, .034, .85, Math.cos(q)*n.x+Math.sin(q)*n.z > 0 ? this.team[1] : this.team[0], j*11); }
  this.light(0, x, y+.9, z, GOLD, 34+20*hash(Math.floor(t*24)), .15);
 }
 onLockEnd({winner, x, z}) {
  const y = floorAt(x, z)+.45, win = winner === 0 || winner === 1, rgb = win ? this.team[winner] : GOLD, n = this.facing(win ? winner : 0); this.lock = null;
  this.sprite(SPRITE.BURST, x, y, z, rgb, 1.8, 5.4, .38, 1.1).fade = .6; this.sprite(SPRITE.STAR, x, y, z, WHITE, 1, 2.8, .1); const flare = this.sprite(SPRITE.FLARE, x, y, z, rgb, 4, 6, .14, 1); flare.rot = 0; flare.dy = 2.5;
  this.nova(x, y-.1, z, rgb, .8, 3.5, .5, 1.1); this.ring(x, z, rgb, .8, 5.8, .55, 1.1); this.ring(x, z, GOLD, .4, 5, .7, .7, .1); this.crack(x, z, FIRE, 2.8, 1.5); this.dust(x, z, 16, 2.2);
  if (win) { this.jet(STEEL, x, y, z, n.x, n.z, .9, 330, 22, 7, .85, WHITE, .036); this.jet(ENERGY, x, y, z, n.x, n.z, .7, 110, 20, 4, .55, rgb, .045); } else { this.spray(STEEL, x, y, z, 320, 19, 8, .85, WHITE, .034); this.spray(ENERGY, x, y, z, 80, 15, 5, .5, GOLD, .04); }
  this.spray(EMBER, x, y, z, 26, 5, 10, 1.9, WHITE, .036); this.light(0, x, y+1.2, z, rgb, 120, .5);
 }

 // --- finishes ----------------------------------------------------------
 onFinish({winner, loser=null, kind='spin'}) {
  if (kind === 'burst' && loser !== null) this.burst(loser);
  if (kind === 'over' && loser !== null) this.ringOut(loser);
  if (kind === 'spin' && loser !== null) { const {x, z} = this.fighters[loser].pos; this.dust(x, z, 8, .7); this.ring(x, z, this.team[loser], .6, 2.4, .9, .7); this.spray(STEEL, x, floorAt(x, z)+.05, z, 40, 4, 2, .5, WHITE, .02); }
  if (winner === 0 || winner === 1) this.celebrate(winner, kind === 'victory' ? 0 : .55);
  else for (let i = 0; i < 2; i++) { const {x, z} = this.fighters[i].pos; this.ring(x, z, this.team[i], .4, 3.4, .8, 1); this.dust(x, z, 8, .9); } // draw
 }
 ringOut(i) {
  const {x, z} = this.fighters[i].pos, r = Math.hypot(x, z) || 1, nx = x/r, nz = z/r, y = floorAt(x, z)+.2, px = nx*5.7, pz = nz*5.7;
  this.jet(STEEL, px, y, pz, nx, nz, 1.2, 260, 13, 9, .9, WHITE, .034); this.jet(EMBER, px, y, pz, -nx, -nz, 1.4, 30, 4, 8, 1.8, WHITE, .034); this.dust(px, pz, 16, 1.7);
  this.sprite(SPRITE.BURST, px, y+.3, pz, this.team[i], 1.3, 3.6, .34).fade = .6; this.sprite(SPRITE.STAR, px, y+.3, pz, FIRE, 1, 2.4, .1); this.ring(x, z, this.team[i], .4, 4, .6, 1.2); this.light(0, px, y+1, pz, FIRE, 80, .4);
 }
 // The loser's real parts fly apart. The caller hides the original model.
 burst(i) {
  const f = this.fighters[i], {x, z} = f.pos, y = floorAt(x, z)+.4, n = this.facing(1-i); this.debris.throw(f.model, x, z, n.x, n.z, !this.motion);
  if (!this.motion) return;
  this.sprite(SPRITE.STAR, x, y, z, WHITE, 1, 2.8, .1); this.sprite(SPRITE.BURST, x, y, z, FIRE, 1.8, 5.4, .4, 1.1).fade = .6; const flare = this.sprite(SPRITE.FLARE, x, y, z, GOLD, 4, 6.5, .14); flare.rot = 0; flare.dy = 2.5;
  this.nova(x, y-.1, z, FIRE, .6, 3.8, .55, 1.1); this.ring(x, z, GOLD, .8, 6, .6, 1.1); this.ring(x, z, this.team[i], .4, 4.4, .7, 1, .1); this.crack(x, z, FIRE, 2.7, 1.9); this.dust(x, z, 18, 2);
  this.spray(STEEL, x, y, z, 380, 13, 14, 1.2, WHITE, .036); this.spray(EMBER, x, y, z, 40, 5, 11, 2.4, WHITE, .038); this.chips(SPRITE.SHARD, x, y, z, 14, this.color[i], .2, 7); this.light(0, x, y+1.4, z, FIRE, 130, .6);
 }
 celebrate(i, wait) {
  const {x, z} = this.fighters[i].pos, y = floorAt(x, z), {sprites, walls} = this.layers, n = this.counts.confetti;
  const beam = walls.take(WALL.PILLAR, 2.6, GOLD, 1.2).at(x, 0, z).grow(.8, 1.5, 3).wait(wait); beam.dx = 5; beam.fadeIn = .12; beam.fade = .8;
  this.ring(x, z, GOLD, .5, 3.4, .8, 1, wait); const star = this.sprite(SPRITE.STAR, x, y+.6, z, GOLD, .8, 2, .14).wait(wait); star.rot = 0;
  for (let j = 0; j < n; j++) {
   const a = rand(0, TAU), v = rand(.8, 4.2), c = sprites.take(SPRITE.CONFETTI, rand(1.6, 2.5), CONFETTI[j%6], 1).at(x+Math.cos(a)*.3, y+.5, z+Math.sin(a)*.3).wait(wait+rand(0, .22)); c.size = c.from = c.to = rand(.055, .1);
   c.vx = Math.cos(a)*v; c.vz = Math.sin(a)*v; c.vy = rand(7, 14); c.drag = 1.9; c.grav = 6.5; c.tumble = rand(5, 13); c.dw = Math.random(); c.dz = rand(.5, .8); c.spin = rand(-3, 3); c.rot = rand(0, TAU); c.fade = .25; c.dy = .1;
  }
 }
}
const HANDLERS = {clash:'onClash', launch:'onLaunch', dash:'onDash', guard:'onGuard', block:'onBlock', perfect:'onPerfect', counter:'onCounter', downhill:'onDownhill', rail:'onRail', wall:'onWall', finalspin:'onFinalSpin', special:'onSpecial', 'special-impact':'onImpact', lock:'onLock', 'lock-tap':'onLockTap', 'lock-end':'onLockEnd', finish:'onFinish'};
