// createStadium(arena, {tier, motion}) -> the battle dish and the full 3D world around it.
// Rules are only displayed here: update() turns match time and safe radius into hazard glow.
import {FINAL} from './engine.js';
import * as T from 'three';
import {Kit, linear, noiseTexture, FLOOR_Y} from './stadium-kit.js';
import {buildBowl} from './stadium-bowl.js';
import {LOOKS, WORLDS} from './stadium-worlds.js';

const {clamp, smoothstep} = T.MathUtils;

function buildLights(kit) {
 const {light} = kit.look, [sky, ground, gain] = light.fill;
 const key = light.spot ? new T.SpotLight(light.color, light.gain, 0, .42, .55, 0) : new T.DirectionalLight(light.color, light.gain);
 key.position.set(...light.at); key.target.position.set(0, 0, 0);
 const cam = key.shadow.camera; cam.near = 8; cam.far = 36;
 if (light.spot) key.shadow.focus = .82; else { cam.left = cam.bottom = -7.6; cam.right = cam.top = 7.6; }
 key.shadow.mapSize.setScalar(kit.tier > 1 ? 2048 : 1024); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 3; key.castShadow = kit.tier > 0;
 const back = new T.DirectionalLight(light.back[0], light.back[1]); back.position.set(...light.back[2]);
 const pulse = new T.PointLight('#ffffff', 0, 26, 1.6); pulse.position.set(0, 4.2, 0);   // impact and special flashes
 kit.group.add(key, key.target, back, back.target, pulse, new T.HemisphereLight(sky, ground, gain));
 return {key, pulse};
}
// Reflection source: the arena's own sky plus soft light panels, so metal mirrors this place.
function buildEnvironment(kit, skyDome) {
 const scene = new T.Scene(), dome = new T.Mesh(skyDome.geometry, skyDome.material); dome.scale.setScalar(.4); dome.frustumCulled = false; scene.add(dome);
 for (const [x, y, z, w, h, color, gain] of kit.look.boxes) {
  const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color:linear(color, gain), side:T.DoubleSide})); panel.position.set(x, y, z); panel.lookAt(0, 0, 0); scene.add(panel);
 }
 return scene;
}

// How near the middle a part comes and how low it hangs: enough to say that a camera looking straight down can never see it.
function nearest(mesh) {
 const {position, iPos, iTo, iSize, iShape} = mesh.geometry.attributes, at = iPos || iTo || position, mirror = mesh.material.defines?.MIRROR, {x, y, z} = mesh.position; let near = Infinity, low = Infinity;
 for (let i = 0; i < at.count; i++) {
  const spare = iShape ? iShape.getX(i)+iShape.getY(i) : iSize ? Math.hypot(iSize.getX(i), iSize.getZ(i))/2 : mesh.isMesh ? .2 : 1.2;   // its own width; flakes and sparks also drift
  near = Math.min(near, Math.hypot(at.getX(i)+x, at.getZ(i)+z)-spare); low = Math.min(low, mirror ? 2*FLOOR_Y-(at.getY(i)+y+(iSize?.getY(i) ?? 0)) : at.getY(i)+y);
 }
 return {mesh, near, low};
}

export function createStadium(arena, {tier=2, motion=true}={}) {
 const look = LOOKS[arena.id], noise = noiseTexture(), flashColor = new T.Color(), baseRadius = arena.id === 'void' ? 5.1 : 5.7;
 const u = {uTime:{value:0}, uMotion:{value:motion ? 1 : 0}, uExcite:{value:0}, uCheer:{value:0}, uFlash:{value:new T.Color(0, 0, 0)}, uFog:{value:linear(look.fog[0])}, uFogK:{value:look.fog[1]}, uDim:{value:1}, uNoise:{value:noise},
  uRadius:{value:baseRadius}, uClose:{value:0}, uHeat:{value:0}, uWarn:{value:0}};
 const kit = new Kit(arena, look, {tier, motion}, u);
 const {key, pulse} = buildLights(kit), dome = kit.sky(look.sky), {fence, flames, wear} = buildBowl(kit);
 WORLDS[arena.id](kit);
 const environment = buildEnvironment(kit, dome);
 let flashLevel = 0, cheerLevel = 0, low = false, reach = null, parts = null;
 // `fence` and `flames` come and go with the rules, in update().
 const show = () => { parts ??= kit.group.children.filter(o => !o.isLight && o.geometry && o !== fence && o !== flames).map(nearest); for (const p of parts) p.mesh.visible = !(low && kit.extras.includes(p.mesh)) && (!reach || p.near < reach(p.low)); }; const lamps = kit.group.children.filter(o => o.isLight && o !== pulse), levels = lamps.map(l => l.intensity);

 return {
  group:kit.group, paint:wear.paint, environment, background:null, fog:null, exposure:look.exposure, keyLight:key,
  update(dt, {time=0, radius=baseRadius, playing=true, motion:moving=motion, excitement=0}={}) {
   u.uMotion.value = moving ? 1 : 0;
   if (moving) { u.uTime.value = (u.uTime.value+dt)%3600; for (let i = 0; i < kit.spinners.length; i++) kit.spinners[i].rotation.y += kit.spinners[i].userData.turn*dt; }
   // Hazards read straight from the rules clock, so they stay truthful without motion.
   u.uRadius.value = radius; u.uClose.value = clamp((time-FINAL)/.6, 0, 1);
   const phase = arena.id === 'volcano' ? time%10 : 0, fade = 1-smoothstep(phase, 9.85, 10);
   u.uWarn.value = smoothstep(phase, 7, 7.8)*fade; u.uHeat.value = smoothstep(phase, 8, 8.25)*fade;
   fence.visible = u.uClose.value > 0 || arena.id === 'void'; if (flames) flames.visible = u.uWarn.value > .02;
   if (!moving) cheerLevel = flashLevel = 0;   // still markers carry the feedback instead
   cheerLevel = Math.max(0, cheerLevel-dt*.5); flashLevel *= Math.exp(-dt*7.5); if (flashLevel < .002) flashLevel = 0;
   u.uCheer.value = Math.min(1, cheerLevel); u.uExcite.value = clamp(excitement, 0, 1)*(playing ? 1 : .8);
   u.uFlash.value.copy(flashColor).multiplyScalar(flashLevel); pulse.color.copy(flashColor); pulse.intensity = flashLevel*70;
  },
  // Coloured light pulse from above the dish; reduced motion has none.
  flash(color, strength=1) { const s = Math.min(1.5, strength); if (s >= flashLevel) { flashColor.set(color); flashLevel = s; } },
  // Signature moves drop the house lights: 0 normal .. 1 dark. Only light levels change, so it costs nothing to draw.
  dim(k) { u.uDim.value = 1-.86*k; lamps.forEach((l, i) => { l.intensity = levels[i]*(1-.8*k); }); },
  cheer(level=1) { cheerLevel = Math.max(cheerLevel, Math.min(1.2, level)); },
  // Drops the decorative transparent layers and reflections when frames run long.
  setLowProfile(on) { low = on; show(); },
  // far(y): how far from the middle the picture reaches at that height, for a camera that stays put; null draws everything.
  within(far) { reach = far; show(); },
  dispose() {
   const owned = new Set([noise, wear]);
   for (const root of [kit.group, environment]) root.traverse(o => { if (o.geometry) owned.add(o.geometry); if (o.material) { owned.add(o.material); if (o.material.uniforms?.uAtlas) owned.add(o.material.uniforms.uAtlas.value); } if (o.isLight) o.dispose?.(); });
   owned.forEach(resource => resource.dispose()); kit.group.removeFromParent();
  }
 };
}
