// Draws every model. Each part of a model is one instanced mesh, so twenty toys cost as many draws as one.
import * as T from 'three';
import {Toy, HERO_MODELS} from './heroes.js';
import {TOY_MODELS, PROP_MODELS} from './windups.js';

export const MODELS = {...HERO_MODELS, ...TOY_MODELS, ...PROP_MODELS};
// Painted plastic: colours and glow sit in the shape, a hit flashes the whole toy white, and a rim of light
// lifts it off the dark floor. `instance` off gives the same paint for things that never move.
export function plastic({instance=true, rough=.42, metal=.06, rim=.5}={}) {
 const m = new T.MeshStandardMaterial({roughness:rough, metalness:metal});
 if (instance) m.defines = {...m.defines, TOYS:''};
 m.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aCol;varying vec4 vPaint;varying vec2 vShow;\n#ifdef TOYS\nattribute vec2 aShow;\n#endif')
   .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaint=aCol;\n#ifdef TOYS\nvShow=aShow;\n#else\nvShow=vec2(0.,1.);\n#endif');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vPaint;varying vec2 vShow;')
   .replace('#include <color_fragment>', 'diffuseColor.rgb=mix(vPaint.rgb,vec3(1.),vShow.x*.8);')
   .replace('#include <emissivemap_fragment>', `float edge=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);
    totalEmissiveRadiance+=vPaint.rgb*vPaint.a*vShow.y+vec3(1.,.93,.8)*vShow.x*.9+(vPaint.rgb*.7+vec3(.12,.2,.38))*edge*${rim.toFixed(2)};`);
 };
 m.customProgramCacheKey = () => 'foam'+instance+rim; return m;
}
const ONE = new T.Vector3(1, 1, 1);

export class Cast {
 constructor(scene, quality=1) { this.scene = scene; this.quality = quality; this.paint = plastic(); this.sets = new Map(); this.shadows = true; this.m = new T.Matrix4(); this.e = new T.Euler(); this.q = new T.Quaternion(); this.p = new T.Vector3(); this.s = new T.Vector3(); }
 // Build a model before it is needed: shaping a body takes a few hundredths of a second.
 need(id, most=24) {
  let set = this.sets.get(id); if (set) return set; const parts = MODELS[id].parts, names = Object.keys(parts);
  set = {most, n:0, parts:names.map(name => {
   const [on, at, make] = parts[name], K = new Toy(this.quality); make(K); const geo = K.geometry(); geo.setAttribute('aShow', new T.InstancedBufferAttribute(new Float32Array(most*2), 2).setUsage(T.DynamicDrawUsage));
   const mesh = new T.InstancedMesh(geo, this.paint, most); mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = this.shadows; mesh.receiveShadow = true; this.scene.add(mesh);
   return {name, on:on ? names.indexOf(on) : -1, at, mesh, m:new T.Matrix4()};
  })};
  this.sets.set(id, set); return set;
 }
 clear() { for (const s of this.sets.values()) s.n = 0; }
 // pose: {part:{p:[x, y, z], r:[x, y, z], s}} on top of how the part was made.
 put(id, root, pose=null, flash=0, glow=1) {
  const set = this.sets.get(id) || this.need(id); if (set.n >= set.most) return null; const n = set.n++;
  for (const part of set.parts) {
   const o = pose?.[part.name]; this.p.set(part.at[0]+(o?.p?.[0] || 0), part.at[1]+(o?.p?.[1] || 0), part.at[2]+(o?.p?.[2] || 0)); this.q.identity(); if (o?.r) this.q.setFromEuler(this.e.set(o.r[0], o.r[1], o.r[2], 'YXZ'));
   const s = o?.s; if (s === undefined) this.s.copy(ONE); else if (typeof s === 'number') this.s.setScalar(s || 1e-4); else this.s.set(...s);
   part.m.multiplyMatrices(part.on < 0 ? root : set.parts[part.on].m, this.m.compose(this.p, this.q, this.s)); part.mesh.setMatrixAt(n, part.m); part.mesh.geometry.attributes.aShow.setXY(n, flash, glow);
  }
  return set;
 }
 flush() { for (const s of this.sets.values()) for (const {mesh} of s.parts) { mesh.count = s.n; mesh.visible = s.n > 0; if (s.n) { mesh.instanceMatrix.needsUpdate = true; mesh.geometry.attributes.aShow.needsUpdate = true; } } }
 shadow(on) { this.shadows = on; for (const s of this.sets.values()) for (const {mesh} of s.parts) mesh.castShadow = on; }
 drop() { for (const s of this.sets.values()) for (const {mesh} of s.parts) { this.scene.remove(mesh); mesh.geometry.dispose(); mesh.dispose(); } this.sets.clear(); }
}
