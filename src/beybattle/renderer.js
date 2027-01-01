// WebGL display: blade showroom for the menus, and the live 3D battle.
import * as T from 'three';
import './shading.js';
import {makeBlade, bladeParts, disposeBlade, setSpinBlur, makeLauncher, disposeLauncher, studioEnvironment, emblem, releaseModelTexture} from './models.js';
import {createStadium} from './stadium.js';
import {createBeast} from './beasts.js';
import {createPodium} from './podium.js';
import {BattleFX} from './vfx.js';
import {FieldView} from './field-view.js';
import {Post, dropDepth} from './post.js';
import {Governor, PROBE, soften} from './governor.js';
import {Director, INTRO} from './camera.js';
import {surfaceY, surfaceNormal, LIP_R} from './surface.js';
import {ROSTER, ARENAS} from './roster.js';
import {signatureOf} from './signatures.js';
import {breath, cutIn} from './tempo.js';
const {lerp, clamp, smoothstep, damp} = T.MathUtils;
const UP = new T.Vector3(0, 1, 0);
const TEAM = ['#82caff', '#ff9b75'];
const BLADE_SCALE = .68;
const DROP_TIME = .42, DROP_HEIGHT = 1.62;   // launcher to dish
const BEAST_TIME = 1.9;
const CACHE = 8;
const PIXELS = 3.2e6;   // an iPad's full screen is 3.9 to 5.6 million, more than its graphics can fill 60 times a second

// Rough capability guess; the frame governor corrects it while playing.
// Without a graphics chip every pixel costs CPU time: fewer pixels, no multisampling.
function capability() {
 const forced = new URLSearchParams(location.search).get('quality'), probe = document.createElement('canvas').getContext('webgl2');
 const info = probe?.getExtension('WEBGL_debug_renderer_info'), name = info ? probe.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
 probe?.getExtension('WEBGL_lose_context')?.loseContext();
 if (['0','1','2'].includes(forced)) return {tier:+forced, locked:true};
 if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return {tier:0, software:true};
 const touch = matchMedia('(pointer: coarse)').matches, small = Math.min(screen.width, screen.height) < 600;
 return {tier:touch && small || (navigator.deviceMemory || 8) < 4 ? 1 : 2};
}

export class Display {
 constructor(canvas, {low=false, motion=true}={}) {
  this.canvas = canvas; this.is3D = true; this.mode = 'studio';
  const {tier, locked, software} = capability();
  this.governor = new Governor(tier); this.fixed = locked || software; const start = this.fixed ? tier : this.governor.now.tier;
  // The canvas smooths its own edges only when drawn to directly. The glow pipeline has its own buffer, and a second set would sit in memory unused.
  this.smooth = !software && (low || !start);
  const r = this.renderer = new T.WebGLRenderer({canvas, antialias:this.smooth, alpha:true, powerPreference:'high-performance'});
  r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.info.autoReset = false;
  this.software = software; this.low = low; this.tier = low ? 0 : start; this.skip = 0;
  this.post = new Post(r, this.tier, (devicePixelRatio || 1) >= 1.9 && Math.min(screen.width, screen.height) >= 600 ? 2 : 4);
  this.camera = new T.PerspectiveCamera(38, 1, .1, 400);
  this.director = new Director(this.camera);
  this.models = new Map(); this.beasts = new Map(); this.launchers = [];
  this.buildStudio();
  this.world = new T.Scene();
  // Follows the camera for close-ups. Always present, so shaders never recompile.
  this.fill = new T.PointLight('#fff4e4', 0, 14, 1.6); this.world.add(this.fill);
  this.ray = new T.Raycaster(); this.mouse = new T.Vector2(); this.vec = new T.Vector3(); this.up = new T.Vector3(); this.quat = new T.Quaternion();
  this.hero2 = [new T.Vector3(), new T.Vector3()];
  this.width = this.height = 1;
  this.motion = motion;
  // The canvas moves from page to page, and its room can change after this frame was drawn: then draw at once, or an empty one is shown.
  this.observer = new ResizeObserver(() => { if (this.resize()) this.render(0); }); this.observer.observe(canvas);
  this.select(0); this.resize();
 }
 get motion() { return this._motion; }
 set motion(on) { this._motion = on; this.director.motion = on; this.fx?.setMotion(on); }
 get timeScale() { return this.mode === 'battle' ? this.director.timeScale : 1; }

 // --- quality -----------------------------------------------------------
 quality(low) { this.low = low; this.setTier(low ? 0 : this.governor.now.tier); }
 setTier(tier) {
  if (tier === this.tier) return this.resize();
  this.tier = tier; this.post.setTier(tier); this.fx?.setTier(tier);
  this.renderer.shadowMap.enabled = tier > 0;
  if (this.stadium?.keyLight) this.stadium.keyLight.castShadow = tier > 0;
  if (this.field) this.field.sun.castShadow = tier > 0;
  this.resize();
  if (this.mode === 'battle' && this.fighters) this.warm();   // mid-fight: one stop now, not one more at every first special
 }
 pixelRatio() {
  const area = this.width*this.height, sharpest = Math.min(devicePixelRatio || 1, [this.smooth || this.software ? 1 : 1.2, 1.5, 2][this.tier]);
  if (this.software) return Math.max(.4, Math.min(sharpest, Math.sqrt(4.2e5/area)));
  return Math.max(.6, Math.min(sharpest, Math.max(1, Math.sqrt(PIXELS/area)))*(this.fixed || this.low ? 1 : soften(this.governor.now, this.tier)));
 }
 // Step down one notch when frames stay slow: resolution, scenery, then effects.
 govern(raw) {
  if (this.fixed || this.low || !['battle', 'field'].includes(this.mode)) return false;
  const verdict = this.governor.frame(raw); if (verdict === 'probe') this.skip = PROBE;
  if (verdict !== 'step') return false;
  if (this.mode === 'battle' && this.owed) { this.stadium?.setLowProfile(this.lean); this.resize(); } else this.tune(); return true;   // the tier itself waits for the next round
 }
 get lean() { return !this.fixed && this.governor.now.lean; }
 tune() { this.stadium?.setLowProfile(this.lean); this.quality(this.low); }
 // A new fight or map is the moment to try for a sharper picture.
 retune() { if (!this.fixed && !this.low && (this.governor.begin() || this.owed)) this.tune(); }
 // A tier the governor asked for in the middle of a fight, still to be put in place.
 get owed() { return !this.fixed && !this.low && this.governor.now.tier !== this.tier; }
 // Two people see each other's specials for the same time; the AI rival's are shorter than yours.
 holdOf(i, spec) { return cutIn(spec, !i || this.even); }
 // even: two people are playing. above: they sit at the two ends of this one screen.
 players({even=false, above=false}={}) { this.even = even; this.above = this.director.above = above; }
 insets(top, bottom) { this.director.insets = {top, bottom}; if (this.mode === 'battle') this.resize(); }
 // Resizing empties the canvas: `stale` asks the app for one redraw, even while paused. Returns whether it did.
 resize() {
  const r = this.renderer, rect = this.canvas.parentElement?.getBoundingClientRect(); if (!rect) return;
  // On a page without a picture, everything the size of the screen goes back: 155 MB on an iPad. Showing the picture sizes it again.
  if (rect.width < 1 || rect.height < 1) { this.post.release(); this.shade(false); r.setDrawingBufferSize(1, 1, 1); this.stale = false; return false; }
  this.width = rect.width; this.height = rect.height;
  const ratio = this.pixelRatio();
  // Every size set on a canvas may cost it a new set of buffers, so set it once, and only to a new one.
  const moved = r.getPixelRatio() !== ratio || this.canvas.width !== Math.floor(rect.width*ratio) || this.canvas.height !== Math.floor(rect.height*ratio);
  if (moved) r.setDrawingBufferSize(rect.width, rect.height, ratio);
  this.shade(); this.post.resize(rect.width*ratio, rect.height*ratio, this.mode !== 'studio');
  this.camera.aspect = rect.width/rect.height; this.camera.clearViewOffset(); this.camera.updateProjectionMatrix();
  this.director.resize(rect.width, rect.height); this.stale = this.empty = true; return moved;
 }

 // Shadows are drawn anew every frame, so only the scene on show keeps a shadow picture. Its depth only sorts what casts them: 16 bits are plenty.
 shade(shown=true) {
  for (const [light, mode] of [[this.key, 'studio'], [this.stadium?.keyLight, 'battle']]) {
   const s = light?.shadow, on = shown && this.tier > 0 && this.mode === mode; if (!s || on === !!s.map) continue;
   if (!on) { s.map.dispose(); s.map = null; continue; }
   const {x, y} = s.mapSize; s.map = new T.WebGLRenderTarget(x, y, {minFilter:T.NearestFilter, magFilter:T.NearestFilter, depthTexture:new T.DepthTexture(x, y, T.UnsignedShortType)}); s.camera.updateProjectionMatrix();
  }
 }

 // --- the Wind Road ------------------------------------------------------
 openField(sim, starter, ribbon) {
  this.closeField(); this.retune(); const blade = this.model(starter).clone(true); blade.visible = true; blade.position.set(0, 0, 0); blade.rotation.set(0, 0, 0);
  this.mode = 'field'; this.field = new FieldView(sim, {renderer:this.renderer, tier:this.tier, motion:this.motion, blade, ribbon}); this.resize(); this.rehearse(this.field.scene, this.field.camera); return this.field;
 }
 closeField() { this.field?.dispose(); this.field = null; if (this.mode === 'field') this.mode = 'rest'; }
 renderField(dt, k) {
  const f = this.field, p = this.post; if (!f) return; f.motion = this.motion; f.air.sway.value = +this.motion; f.aspect = this.width/this.height; f.update(Math.min(dt, .1), k);
  p.bloom = .4; p.vignette = .16; p.saturation = 1.1; p.aberration = 0; p.zoom = 0; this.renderer.toneMappingExposure = 1.04; this.draw(f.scene, f.camera); p.saturation = 1.14;
 }
 // --- showroom ----------------------------------------------------------
 buildStudio() {
  const s = this.studio = new T.Scene(); this.bakeStudio();
  const key = this.key = new T.SpotLight('#fff1dc', 90, 0, .5, .8); key.position.set(-3.6, 7.5, 4.5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 5;
  const rim = new T.DirectionalLight('#6fb4ff', 1.1); rim.position.set(4, 2.4, -5);
  s.add(key, key.target, rim, new T.HemisphereLight('#a9c6ee', '#0b1018', .35));
  this.pedestal = new T.Group(); s.add(this.pedestal);
  this.podium = createPodium(this.pedestal); this.halo = this.podium.halo; this.halo2 = this.podium.halo2;
 }
 bakeStudio() {
  const pm = new T.PMREMGenerator(this.renderer), env = studioEnvironment(); this.studioEnv?.dispose();
  this.studioEnv = pm.fromScene(env, .02); dropDepth(this.renderer, this.studioEnv); this.studio.environment = this.studioEnv.texture; pm.dispose();
  env.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); });
 }
 bakeWorld() {
  this.stadium.paint(this.renderer);
  const pm = new T.PMREMGenerator(this.renderer); this.worldEnv?.dispose();
  this.worldEnv = pm.fromScene(this.stadium.environment, .03); dropDepth(this.renderer, this.worldEnv); pm.dispose(); this.world.environment = this.worldEnv.texture;
 }
 // The browser took the graphics away and gave them back. Three.js uploads everything it
 // holds again; the baked reflections existed only on the graphics chip.
 restore() { this.ready = null; this.bakeStudio(); if (this.stadium) this.bakeWorld(); this.resize(); if (this.fighters && this.canvas.width > 1) this.warm(); }   // out of sight, the next battle does
 model(id) {
  if (!this.models.has(id)) this.models.set(id, makeBlade(ROSTER[id], {tier:Math.max(1, this.tier)}));
  return this.models.get(id);
 }
 select(id) {
  this.closeField(); this.mode = 'studio'; if (this.owed) this.tune();
  const next = this.model(id);
  if (this.hero !== next) { this.hero?.removeFromParent(); this.hero = next; this.enter = 0; }
  next.position.set(0, 0, 0); next.scale.setScalar(1.18); next.rotation.set(0, next.rotation.y, 0); setSpinBlur(next, 0);
  this.studio.add(next); this.lightRings(ROSTER[id]);
  this.resize(); this.trimModels();
 }
 // The blade's colour, or the full holographic sweep that only the God tier gets.
 lightRings(cfg) {
  const god = cfg.tier === 'GOD', tint = new T.Color(); this.halo.material.color.set(god ? '#ffffff' : cfg.accent).multiplyScalar(god ? 2.1 : 2.6); this.podium.tint(god ? '#ffd76a' : cfg.accent);
  for (const {geometry} of [this.halo, this.halo2]) {
   const p = geometry.attributes.position, c = geometry.attributes.color;
   for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i))/Math.PI/2+.5; if (god) tint.setHSL((a*2+.1)%1, .95, .62); else tint.set('#ffffff'); c.setXYZ(i, tint.r, tint.g, tint.b); }
   c.needsUpdate = true;
  }
 }
 // Pixels of the showroom that words cover, so the blade can stand in the free part.
 stage({left=0, right=0, top=0, bottom=0}={}) { this.covered = {left, right, top, bottom}; }
 // k blends from the close product view to a lower, wider one with the spirit.
 frameStudio(aspect, k=0, covered) {
  const c = this.camera; let zoom = 1;
  if (covered) { const w = Math.max(80, this.width-covered.left-covered.right), h = Math.max(80, this.height-covered.top-covered.bottom); zoom = this.height/h; aspect = w/h; }
  const d = zoom*lerp(Math.max(7.6, 7.9/aspect), Math.max(10.5, 9.6/aspect), k); c.clearViewOffset(); c.fov = 34; c.aspect = covered ? this.width/this.height : aspect;
  c.position.set(lerp(.28, .2, k)*d, lerp(.52, .34, k)*d, lerp(.8, .92, k)*d); c.up.set(0, 1, 0); c.lookAt(0, lerp(.16, 1.5, k), 0); c.updateProjectionMatrix();
  if (covered) c.setViewOffset(this.width, this.height, (covered.right-covered.left)/2, (covered.bottom-covered.top)/2, this.width, this.height);
 }
 // Where the podium meets the floor on screen, so a page can line up what lies behind it.
 footing() {
  this.frameStudio(this.width/this.height, +this.spiritOn, this.covered); this.camera.updateMatrixWorld();
  const p = this.vec.set(0, -.5, 0).project(this.camera); return {x:(p.x+1)/2*this.width, y:(1-p.y)/2*this.height};
 }
 // The chosen blade's spirit stands over it. A small stage (a phone's blade picker) shows a still instead.
 get spiritOn() { return !!this.spirit && this.tier > 0 && this.height > 280; }
 studioSpirit(dt) {
  const id = this.hero.userData.cfg.id, on = this.spiritOn; let s = this.guest;
  if (s && (!on || s.id !== id)) { s.beast.group.removeFromParent(); s = this.guest = null; }
  if (on && !s) {
   const beast = this.beast(id); s = this.guest = {id, beast, t:0};
   beast.group.position.set(-.35, .1, -2.3); beast.group.rotation.set(0, .22, 0); beast.group.scale.setScalar(.74*Math.min(1, 5/beast.height)); this.studio.add(beast.group); // crowns and antlers stay below the logo
  }
  this.wide = damp(this.wide ?? +on, +on, this.motion ? 5 : 90, dt);
  if (s) { s.t = Math.min(.715, s.t+dt*.24); s.beast.update(dt, this.motion ? s.t : .5, this.motion); }
 }
 renderStudio(dt) {
  if (this.hero && this.motion) {
   this.enter = Math.min(1, this.enter+dt*1.6); const e = 1-(1-this.enter)**4;
   this.hero.rotation.y += dt*(.3+(1-e)*22); this.hero.position.y = (1-e)*1.2+Math.sin(performance.now()*.0012)*.02+.03;
  } else if (this.hero) this.hero.position.y = .03;
  this.studioSpirit(dt); this.podium.update(this.motion ? dt : 0, this.tier); this.frameStudio(this.width/this.height, this.wide, this.covered);
  this.renderer.toneMappingExposure = 1; this.post.vignette = 0; this.post.bloom = .5; this.post.zoom = this.post.aberration = this.post.flash = 0;
  this.draw(this.studio);
 }

 // --- battle ------------------------------------------------------------
 battle(match) {
  this.closeField(); const last = this.fighters; this.clearBattle(true); this.retune(); this.mode = 'battle'; this.match = match; this.guest?.beast.group.removeFromParent(); this.guest = null;
  if (!this.post.solid) this.post.release();   // the showroom's picture, before the arena needs the room
  this.loadStadium(match.arena);
  this.fighters = match.blades.map((b, i) => this.makeFighter(b, i, last?.[i])); last?.forEach((f, i) => { if (f.model !== this.fighters[i].model) disposeBlade(f.model); });
  this.fx ??= new BattleFX({tier:this.tier, motion:this.motion, camera:this.camera, shake:n => this.director.shake(n)});
  this.world.add(this.fx.group); this.fx.setTier(this.tier); this.fx.even = this.even;
  // The next round of a match brings the same blades: their signature moves are kept, or six shaders would be built again every round.
  if (this.fx.fighters && last?.every((f, i) => f.model === this.fighters[i].model)) { this.fx.match = match; this.fx.fighters = this.fighters; this.fx.clear(); } else this.fx.begin(match, this.fighters);
  this.landed = match.state !== 'ready'; this.ripTime = -1; this.finish = null; this.summon = null; this.excitement = .35;
  // Quality may have changed since a cached spirit was built.
  for (const [id, b] of this.beasts) if (b.tier !== this.tier) { b.dispose(); this.beasts.delete(id); }
  this.place(1, 0); this.director.reset(); this.resize(); this.trimModels();
  this.renderer.shadowMap.enabled = this.tier > 0;
  // Everything on stage was drawn in the last round already: nothing to make ready.
  const cast = this.cast(); if (!cast.every((o, i) => o === this.ready?.[i])) this.warm();
 }
 // What a fight draws. New ones have shaders and shapes still to be built.
 cast() { return [this.stadium, this.fx.layers, ...this.fx.signatures, ...this.fighters.flatMap(f => [f.model, f.launcher]), ...this.match.blades.map(b => this.beast(b.id))]; }
 // Both spirits included, everything the fight can show is made ready before it starts.
 warm() {
  const spirits = this.match.blades.map(b => this.beast(b.id).group).filter(g => !g.parent);
  spirits.forEach(g => this.world.add(g)); this.rehearse(this.world, this.camera); spirits.forEach(g => g.removeFromParent()); this.ready = this.cast();
 }
 // Hidden things and effects not yet in use are shown for one tiny drawing, then put back.
 rehearse(scene, camera) {
  const was = [];
  scene.traverse(o => {
   if (o.isLight) return; const g = o.geometry?.isInstancedBufferGeometry && o.geometry; was.push([o, o.visible, o.frustumCulled, g, g && g.instanceCount]);
   o.visible = true; o.frustumCulled = false; if (g) g.instanceCount = Math.max(1, g.instanceCount);
  });
  this.post.prepare(scene, camera, !this.software);
  for (const [o, visible, culled, g, count] of was.reverse()) { o.visible = visible; o.frustumCulled = culled; if (g) g.instanceCount = count; }
 }
 loadStadium(id) {
  if (this.stadium && this.arenaId === id && this.stadiumTier === this.tier) return;
  if (this.stadium) { this.world.remove(this.stadium.group); this.stadium.dispose(); }
  this.dark = 0; const arena = ARENAS.find(a => a.id === id), s = this.stadium = createStadium(arena, {tier:this.tier, motion:this.motion});
  this.arenaId = id; this.stadiumTier = this.tier; if (this.lean) s.setLowProfile(true); this.world.add(s.group); this.world.background = s.background ?? null; this.world.fog = s.fog ?? null;
  this.bakeWorld();
 }
 // `last`: who stood here in the last round. The same blade comes back as it is.
 makeFighter(blade, i, last) {
  const source = this.model(blade.id), same = last?.source === source, root = same ? last.root : new T.Group(), model = same ? last.model : source.clone(true), cfg = blade.cfg;
  model.position.set(0, 0, 0); model.rotation.set(0, 0, 0); model.scale.setScalar(BLADE_SCALE); model.visible = root.visible = true; root.add(model); this.world.add(root);
  const launcher = this.launcherOf(i); launcher.position.set(0, 0, 0); launcher.userData.prongs.rotation.y = 0; this.world.add(launcher);
  const height = model.userData.height*BLADE_SCALE;
  return {root, model, source, launcher, height, blade, pos:new T.Vector3(), up:new T.Vector3(0, 1, 0), vel:new T.Vector3(), lean:new T.Vector2(), last:new T.Vector2(), speed:0, spin:1, turn:0, phase:i*2, fall:0, color:cfg.color, accent:cfg.accent, team:TEAM[i]};
 }
 // A seat's launcher is the same for every blade, so each seat keeps one.
 launcherOf(i) {
  const kept = this.launchers[i]; if (kept?.userData.tier === this.tier) return kept; if (kept) disposeLauncher(kept);
  const made = this.launchers[i] = makeLauncher(TEAM[i], {tier:this.tier}); made.scale.setScalar(BLADE_SCALE); made.rotation.y = i ? Math.PI : 0; return made;
 }
 // `keep`: the blades may be needed again for the next round.
 clearBattle(keep=false) {
  this.fx?.clear();
  this.fighters?.forEach(f => { this.world.remove(f.root, f.launcher); if (!keep) disposeBlade(f.model); });
  this.fighters = null;
  if (this.summon) this.world.remove(this.summon.beast.group);
  this.beasts.forEach(b => b.group.removeFromParent());
  this.summon = null; this.shown = undefined;
 }
 beast(id) {
  if (!this.beasts.has(id)) {
   for (const [old, b] of this.beasts) { if (this.beasts.size < 4) break; if (old !== this.guest?.id && !this.match?.blades.some(x => x.id === old)) { b.dispose(); this.beasts.delete(old); } }
   this.beasts.set(id, Object.assign(createBeast(ROSTER[id], {tier:this.tier}), {tier:this.tier}));
  }
  return this.beasts.get(id);
 }

 // Entrance and launch are driven by the app; the director owns the shots.
 intro() { const [a, b] = this.fighters; this.fighters.forEach((f, i) => this.hero2[i].set(f.pos.x, f.pos.y+f.height*.55, f.pos.z)); this.director.cut('intro', {heroes:this.hero2, a, b}); }
 // Close-up: the blade turns its face to the lens while its spirit rises behind.
 heroShow(raw) {
  const t = this.director.t-INTRO.fly, i = t < 0 ? -1 : t < INTRO.player ? 0 : t < INTRO.player+INTRO.rival ? 1 : -1, cam = this.camera.position;
  this.fill.intensity = 0;
  if (this.shown !== undefined && this.shown !== i) { this.world.remove(this.beast(this.fighters[this.shown].blade.id).group); this.shown = undefined; }
  if (i < 0) return;
  const f = this.fighters[i], beast = this.beast(f.blade.id), g = beast.group, k = i ? (t-INTRO.player)/INTRO.rival : t/INTRO.player;
  f.launcher.visible = false; f.turn += raw*2.6;
  this.up.subVectors(cam, f.root.position).normalize().multiplyScalar(1.15); this.up.y += .8; f.root.quaternion.setFromUnitVectors(UP, this.up.normalize());
  this.fill.position.copy(cam); this.fill.position.y += 1.6; this.fill.intensity = 26;
  this.vec.subVectors(f.root.position, cam).setY(0).normalize();
  g.position.copy(f.root.position).addScaledVector(this.vec, 3.6); g.position.y = f.root.position.y-1.5; g.rotation.set(0, Math.atan2(-this.vec.x, -this.vec.z), 0); g.scale.setScalar(.8);
  if (this.shown !== i) { this.world.add(g); this.shown = i; }
  beast.update(raw, .08+k*.6, this.motion);
 }
 launchPose(blend=.9) { this.director.play('launch', null, blend); }
 rip() { this.ripTime = 0; this.director.follow(1.1); }

 // Put visual blades on the bowl surface with bowl tilt, lean and wobble.
 place(alpha, dt) {
  const m = this.match, airborne = m.state === 'ready' ? 1 : clamp(1-m.time/DROP_TIME, 0, 1);
  this.fighters.forEach((f, i) => {
   const b = f.blade, x = lerp(b.px, b.x, alpha), z = lerp(b.pz, b.z, alpha);
   if (f.gone) return this.tumble(f, dt);
   surfaceNormal(x, z, f.up); f.pos.set(x, surfaceY(Math.hypot(x, z)), z);
   if (airborne > 0) { f.pos.y += DROP_HEIGHT*(1-(1-airborne)**2); f.up.lerp(UP, airborne); }
   f.vel.set(b.vx, 0, b.vz); f.speed = Math.hypot(b.vx, b.vz); f.spin = b.spin/100;
   // Lean into turns and hits; precess as the spin runs out.
   if (!this.motion) f.lean.set(0, 0);
   else if (dt > 0) {
    const ax = (b.vx-f.last.x)/dt, az = (b.vz-f.last.y)/dt; f.last.set(b.vx, b.vz);
    f.lean.x = damp(f.lean.x, clamp(ax*.012, -.3, .3), 9, dt); f.lean.y = damp(f.lean.y, clamp(az*.012, -.3, .3), 9, dt);
   }
   const lost = m.state === 'over' && this.finish?.loser === i && this.finish.kind !== 'burst';
   f.fall = lost ? Math.min(1, f.fall+dt*.62) : 0;
   const weak = clamp((34-b.spin)/34, 0, 1), sway = this.motion || lost ? .035+weak*.2+f.fall*.62 : 0;
   f.phase += dt*lerp(7.5, 4.6, Math.max(weak, f.fall))*b.cfg.spin;
   this.up.copy(f.up).lerp(UP, .35); this.up.x += f.lean.x+Math.cos(f.phase)*sway; this.up.z += f.lean.y+Math.sin(f.phase)*sway; this.up.normalize();
   f.root.position.copy(f.pos); f.root.quaternion.setFromUnitVectors(UP, this.up); f.root.position.y += f.fall*.16+weak*.02;
   const rate = m.state === 'ready' ? 0 : lost ? (1-f.fall)*(1-f.fall)*14 : 0;
   f.turn += rate*dt*b.cfg.spin;
   f.model.rotation.y = lerp(b.prevAngle, b.angle, alpha)*1.9+f.turn;
   f.model.visible = !f.burst;
   setSpinBlur(f.model, m.state === 'ready' || airborne > .9 ? 0 : lost ? .75*(1-f.fall)**2 : smoothstep(b.spin, 6, 60)*.8);
   this.launcher(f, airborne, dt);
  });
 }
 launcher(f, airborne, dt) {
  const l = f.launcher, b = f.blade; l.visible = airborne > 0 || this.ripTime >= 0 && this.ripTime < .8;
  if (!l.visible) return;
  const lift = Math.max(0, this.ripTime-.24);
  if (this.match.state === 'ready') l.position.set(b.x, surfaceY(Math.hypot(b.x, b.z))+DROP_HEIGHT+f.height, b.z);
  l.position.y += this.ripTime > .24 ? dt*(3+lift*22) : 0;
  const c = l.userData, k = clamp(this.ripTime/.24, 0, 1)**1.5; c.cord.position.x = k*c.cordTravel; if (this.ripTime >= 0) c.prongs.rotation.y += dt*30*b.cfg.spin;
 }
 // Over finish: the beaten blade sails through the gate and off the platform.
 tumble(f, dt) {
  f.vel.y -= 15*dt; f.pos.addScaledVector(f.vel, dt); f.root.position.copy(f.pos); f.root.rotateX(dt*7); f.root.rotateZ(dt*5); f.model.rotation.y += dt*12;
  if (f.pos.y < -7) f.model.visible = false;
 }

 // --- simulation events -------------------------------------------------
 event(e) {
  const m = this.match, d = this.director, b = m.blades[e.i], fx = this.fx;
  if (e.type === 'launch') { this.pendingLaunch = e; return; }   // plays at touchdown
  if (e.type === 'finish' && e.kind === 'burst' && e.loser !== null) setSpinBlur(this.fighters[e.loser].model, 0);   // debris copies the parts as they are
  fx.event(e);
  const pause = breath(e, m, this.even); if (pause?.stop) d.hitStop(pause.stop); if (pause?.slow) d.slowMotion(...pause.slow);
  switch (e.type) {
  case 'clash':
   this.excitement = Math.min(1, this.excitement+e.power*.02);
   d.shake(clamp(e.power/34, .05, .5)); this.stadium.flash('#ffd9a0', clamp(e.power/30, 0, .6));
   if (e.power > 9) { this.aberration = .7; this.stadium.cheer(.4); }
   break;
  case 'perfect': d.shake(.25); this.stadium.flash('#ffe39a', .8); this.stadium.cheer(.7); break;
  case 'counter': d.shake(.4); this.stadium.cheer(.7); break;
  case 'special': this.summonBeast(e.i, e.kind); break;
  case 'special-impact': this.bang(e); break;
  case 'lock': d.play('lock', {x:e.x, z:e.z}, .35); this.stadium.cheer(1); this.excitement = 1; break;
  case 'lock-tap': if (e.mark) d.shake(e.mark*.06); break;
  case 'downhill': if (!e.blocked) { d.shake(.35); this.stadium.cheer(.6); } break;
  case 'lock-end': d.follow(.55); d.shake(.8); this.aberration = 1; this.stadium.flash('#ffffff', 1); this.stadium.cheer(1); break;
  case 'finalspin': this.excitement = 1; this.stadium.cheer(.8); break;
  case 'finish': this.beginFinish(e); break;
  }
 }
 bang(e) {
  const d = this.director; const light = e.blocked || e.amount < 8; d.shake(e.blocked ? .15 : light ? .3 : .55); if (!e.blocked) this.aberration = light ? .5 : 1;
  this.stadium.flash(this.match.blades[e.i].cfg.accent, light ? .3 : 1);
 }
 summonBeast(i, kind) {
  const spec = signatureOf(this.fighters[i].blade, kind), hold = spec && this.holdOf(i, spec), f = this.fighters[i], foe = this.fighters[1-i], beast = this.beast(f.blade.id);
  if (this.summon) this.world.remove(this.summon.beast.group);
  this.summon = {i, beast, t:0, spec, life:spec ? spec.spirit*hold/spec.hold : BEAST_TIME}; const g = beast.group; g.position.copy(f.pos); g.rotation.set(0, Math.atan2(foe.pos.x-f.pos.x, foe.pos.z-f.pos.z), 0); g.scale.setScalar(this.director.portrait ? .74 : .82); this.world.add(g);
  this.stadium.flash(f.accent, 1); this.stadium.cheer(1); this.excitement = 1;
  if (this.match.lock) return;
  if (spec) { this.director.play('signature', {i, shots:spec.shots, rate:spec.hold/hold}, .22); this.cutIn = hold; return; }
  this.director.play('special', {i}, .28); this.cutIn = cutIn(null, !i || this.even);
 }
 beginFinish(e) {
  const d = this.director, loser = e.loser, f = loser === null ? null : this.fighters[loser];
  this.finish = {...e, t:0};
  if (this.summon) this.summon.t = Math.max(this.summon.t, this.summon.life*.72);
  const at = f ? f.pos : this.vec.set(0, 0, 0);
  d.play('finish', {winner:e.winner, loser, x:at.x, z:at.z}, .4); d.shake(.9); this.aberration = 1; this.cutIn = 0;
  this.stadium.cheer(1); this.excitement = 1;
  if (e.kind === 'burst' && f) f.burst = true;
  if (e.kind === 'over' && f) { const r = Math.hypot(f.pos.x, f.pos.z) || 1, k = Math.max(8, f.speed); f.gone = true; f.vel.set(f.pos.x/r*k, 5.2, f.pos.z/r*k); }
 }
 // The winner takes the centre of the dish behind the results card.
 victory(winner) {
  if (!this.fighters) return;
  this.fx.clear(); if (this.summon) this.world.remove(this.summon.beast.group); this.summon = null;
  this.director.insets = {top:0, bottom:this.director.portrait ? this.height*.5 : 0};
  this.fighters.forEach((f, i) => { f.root.visible = i === (winner ?? 0); f.launcher.visible = false; });
  const f = this.fighters[winner ?? 0]; f.model.visible = true; f.podium = true; f.pos.set(0, 0, 0); f.root.position.set(0, 0, 0); f.root.quaternion.identity();
  this.show = f; this.director.resize(this.width, this.height); this.director.cut('victory');
  if (winner !== null) this.fx.event({type:'finish', winner, loser:null, kind:'victory'});
 }

 render(dt, alpha=1, raw=dt) {
  this.stale = false;
  if (this.mode === 'studio') return this.renderStudio(dt);
  if (this.mode === 'field') return this.renderField(dt, alpha);
  if (this.mode === 'rest' || !this.match || !this.fighters) return;
  const m = this.match, d = this.director, playing = m.state === 'playing';
  if (this.ripTime >= 0) this.ripTime += dt;
  if (this.show) { this.show.model.rotation.y += raw*(this.motion ? 9 : 0); setSpinBlur(this.show.model, this.motion ? .45 : 0); }
  else this.place(alpha, dt);
  const landed = this.pendingLaunch && m.time >= DROP_TIME;
  if (landed) { this.fx.event(this.pendingLaunch); this.pendingLaunch = null; d.shake(.35); }
  if (this.cutIn > 0 && (this.cutIn -= raw) <= 0 && ['special', 'signature'].includes(d.shot)) d.follow(.5);
  d.update(raw, this.show ? null : this.fighters);   // first: spirits and halos turn to face the lens
  this.updateBeast(raw); this.fx.update(dt, playing, raw);
  const dark = this.motion ? this.fx.dim() : 0; if (dark !== this.dark) { this.dark = dark; this.stadium.dim(dark); this.world.environmentIntensity = 1-.5*dark; }
  this.excitement = this.motion ? damp(this.excitement, playing ? .35 : m.state === 'over' ? .8 : .3, .5, raw) : .35;
  this.stadium.update(raw, {time:m.time, radius:m.radius, playing, motion:this.motion, excitement:this.excitement});
  if (d.shot === 'intro' || this.shown !== undefined) this.heroShow(raw);
  const p = this.post; this.aberration = Math.max(0, (this.aberration || 0)-raw*3.2);
  p.aberration = this.motion ? this.aberration : 0; p.vignette = .34; p.bloom = .55;
  const rushing = playing && m.blades.some(b => b.rush > .2);
  p.zoom = damp(p.zoom, this.motion && this.tier > 1 && (rushing || d.shot === 'special' || d.shot === 'signature') ? .16 : 0, 8, raw);
  this.renderer.toneMappingExposure = this.stadium.exposure ?? 1;
  this.drawBattle();
  return landed ? 'landed' : '';
 }
 updateBeast(raw) {
  const s = this.summon; if (!s) return;
  s.t += raw; const t = s.t/s.life, f = this.fighters[s.i];
  if (t >= 1) { this.world.remove(s.beast.group); this.summon = null; return; }
  s.beast.group.position.copy(f.pos);
  if (s.spec?.face) s.beast.group.rotation.y = Math.atan2(this.camera.position.x-f.pos.x, this.camera.position.z-f.pos.z);
  s.beast.update(raw, t, this.motion, s.spec?.face ? 0 : 1);
 }
 // Two people at the two ends of one screen look straight down from a camera that stays put. Nothing is drawn under the
 // outer half of their panels (`.seat` in css/friend.css is solid there, and .47 allows for a panel that has just shrunk), nor the parts of the arena beyond the picture.
 drawBattle() {
  const d = this.director, s = this.stadium, on = this.above && !this.show; if (!on) { if (s.sight) { s.sight = null; s.within(null); } return this.draw(this.world); }
  const full = this.post.main?.height ?? this.canvas.height, k = full/this.height, {top, bottom} = d.insets, over = Math.floor(top*.47*k), under = Math.floor(bottom*.47*k), height = full-over-under;
  d.narrow(over/k, under/k);
  if (s.sight?.[0] !== over || s.sight[1] !== height || s.sight[2] !== this.canvas.width) { s.sight = [over, height, this.canvas.width]; s.within(d.reach()); }
  this.draw(this.world, this.camera, {y:under, height}); d.widen();
 }
 draw(scene, camera=this.camera, rows=null) {
  if (this.skip > 0 && this.skip-- && !this.empty) return;   // the last picture stays up for a blink
  this.empty = false;
  this.renderer.shadowMap.enabled = this.tier > 0;
  this.renderer.info.reset(); this.post.render(scene, camera, rows);
 }
 cutInOn() { return this.cutIn > 0; }
 beastOnStage() { return !!this.summon; }
 // Leaving the battle view: drop per-match state but keep the stadium warm.
 leave() { this.show = null; this.pendingLaunch = null; this.fx?.clear(); }

 // --- coordinates -------------------------------------------------------
 point(clientX, clientY) {
  const r = this.canvas.getBoundingClientRect(); this.mouse.set((clientX-r.left)/r.width*2-1, 1-(clientY-r.top)/r.height*2);
  this.ray.setFromCamera(this.mouse, this.camera); const {origin:o, direction:v} = this.ray.ray; let y = .2, x = 0, z = 0;
  for (let n = 0; n < 5; n++) { const k = v.y < -.02 ? (y-o.y)/v.y : 60; x = o.x+v.x*k; z = o.z+v.z*k; y = surfaceY(Math.min(LIP_R, Math.hypot(x, z))); }
  return {x, z};
 }
 project(x, z, height=.9) {
  this.vec.set(x, surfaceY(Math.hypot(x, z))+height, z).project(this.camera);
  return this.toScreen();
 }
 toScreen() { return {x:(this.vec.x*.5+.5)*this.width, y:(.5-this.vec.y*.5)*this.height, visible:this.vec.z < 1}; }
 // Screen point just above a blade, wherever it is drawn (including mid-air).
 anchor(i) { const f = this.fighters[i]; this.vec.copy(f.root.position); this.vec.y += f.height+.35; this.vec.project(this.camera); return this.toScreen(); }

 // --- portraits and cache -----------------------------------------------
 thumbnail(id) { return emblem(ROSTER[id], 128).image.toDataURL('image/webp', .8); }
 snapshot(id, width=192, height=160) {
  if (this.mode !== 'studio') return this.thumbnail(id);
  const current = this.hero.userData.cfg.id, turn = this.hero.rotation.y;
  const guest = this.guest?.beast.group; if (guest) guest.visible = false;
  this.select(id); this.hero.rotation.y = .35; this.hero.position.y = .02;
  const r = this.renderer; r.setPixelRatio(1); r.setSize(width, height, false); this.post.resize(width, height); this.frameStudio(width/height); this.camera.position.set(.6, 3.95, 3.15); this.camera.lookAt(0, .42, 0);
  this.pedestal.visible = false; r.toneMappingExposure = 1.2; this.post.vignette = 0; this.draw(this.studio); const url = this.canvas.toDataURL('image/webp', .9); this.pedestal.visible = true;
  this.select(current); this.hero.rotation.y = turn; this.enter = 1; if (guest) guest.visible = true; this.renderStudio(0); return url;
 }
 trimModels() {
  const keep = new Set([this.hero?.userData.cfg.id, ...(this.match?.blades.map(b => b.id) || [])]);
  for (const [id, model] of this.models) {
   if (this.models.size <= CACHE) break; if (keep.has(id)) continue;
   model.removeFromParent(); disposeBlade(model); releaseModelTexture(id); this.models.delete(id);
  }
 }
 stats() { return {calls:this.post.calls ?? this.renderer.info.render.calls, triangles:this.post.triangles ?? this.renderer.info.render.triangles, textures:this.renderer.info.memory.textures, models:this.models.size, tier:this.tier, effects:this.fx?.active() ?? 0, signatures:this.fx?.signatures.map(s => s?.active ? s.spec.key : null) ?? []}; }
 // Pixels above the controls that a big name card needs during a cut-in.
 nameBand(side, size) { this.director.band[side] = size; }
}
