// Materials shared by every battle top, baked contact shading and the spin-blur skin.
import * as T from 'three';
import {TAU, clamp, lerp, seeded} from './blade-sculpt.js';
import {Y} from './blade-motifs.js';

// One small texture for every surface. r: lathe-turned rings, g: handling scratches, b: flakes in the plastic.
function detailTexture() {
 const size = 256, c = document.createElement('canvas'), x = c.getContext('2d'), roll = seeded(5); c.width = c.height = size;
 x.fillStyle = '#000'; x.fillRect(0, 0, size, size); x.globalCompositeOperation = 'lighter';
 for (let i = 0; i < size; i++) { x.fillStyle = `rgb(${roll()*255|0},0,0)`; x.fillRect(i, 0, 1, size); }
 for (let i = 0; i < 130; i++) { const a = roll()*TAU, l = 10+roll()*90, px = roll()*size, py = roll()*size; x.strokeStyle = `rgba(0,255,0,${.15+roll()*.5})`; x.lineWidth = .6; x.beginPath(); x.moveTo(px, py); x.lineTo(px+Math.cos(a)*l, py+Math.sin(a)*l); x.stroke(); }
 for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,255,${roll()})`; const s = .7+roll()*1.6; x.fillRect(roll()*size, roll()*size, s, s); }
 const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
 return t;
}
// Reads per-vertex metalness/roughness/glow and adds object-space micro detail.
function applyFinish(material, detail, shell) {
 material.vertexColors = true;
 material.customProgramCacheKey = () => 'beyblade-finish-'+(shell ? 'shell' : 'hard');
 material.onBeforeCompile = s => {
  s.uniforms.detail = {value:detail};
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 finish;varying vec3 vFinish,vObj,vOut,vEye;')
   .replace('#include <fog_vertex>', '#include <fog_vertex>\nvFinish=finish;vObj=position;vOut=normalMatrix*vec3(position.x,0.,position.z);vEye=-mvPosition.xyz*mat3(modelViewMatrix);');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D detail;varying vec3 vFinish,vObj,vOut,vEye;')
   .replace('#include <color_fragment>', `#include <color_fragment>
    float worn=texture2D(detail,vObj.xz*.83+vObj.y*.31).g;${shell ? `
    // Flakes sit below the surface and slide with the view, so the plastic reads as deep and translucent.
    vec2 inside=vObj.xz-vEye.xz/max(vEye.y,.4*length(vEye))*.06;
    diffuseColor.rgb*=.86+.75*texture2D(detail,inside*2.6).b;` : ''}`)
   .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vFinish.y+worn*.22,.04,1.);')
   .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vFinish.x;')
   .replace('#include <normal_fragment_maps>', shell ? '' : 'normal=normalize(normal+normalize(vOut+1e-5)*(texture2D(detail,vec2(length(vObj.xz)*3.1,vObj.y*.7)).r-.5)*.12*vFinish.x*vFinish.x);')
   // Highlights may sparkle but not flood the bloom; only lit seams go brighter.
   .replace('#include <opaque_fragment>', 'outgoingLight=min(outgoingLight,vec3(1.5)+totalEmissiveRadiance);\n#include <opaque_fragment>')
   .replace('#include <emissivemap_fragment>', shell
    ? `float edge=1.-abs(dot(normal,normalize(vViewPosition)));
      totalEmissiveRadiance+=vColor*.22*edge*edge+(.5+.5*cos(6.283*(edge*1.4+vec3(.95,.3,.62))))*vFinish.z*edge*.5;`
    : 'totalEmissiveRadiance+=vColor*vFinish.z;');
 };
 return material;
}
// Shared by every live blade and launcher of the same tier; freed with the last one.
const finishes = new Map();
export function borrowFinishes(tier) {
 const physical = tier >= 2;
 let set = finishes.get(physical);
 if (!set) {
  const detail = detailTexture();
  finishes.set(physical, set = {users:0, detail,
   shell:applyFinish(physical ? new T.MeshPhysicalMaterial({clearcoat:1, clearcoatRoughness:.06, envMapIntensity:.9}) : new T.MeshStandardMaterial(), detail, true),
   hard:applyFinish(new T.MeshStandardMaterial(), detail, false)});
 }
 set.users++;
 return set;
}
export function returnFinishes(tier) {
 const set = finishes.get(tier >= 2);
 if (!set || --set.users > 0) return;
 [set.detail, set.shell, set.hard].forEach(x => x.dispose()); finishes.delete(tier >= 2);
}

// ---------------------------------------------------------------- top-down map: contact shading and spin blur colours
const MAP = 88, SPAN = 1.16;
export function rasterTop(meshers) {
 const height = new Float32Array(MAP*MAP), color = new Float32Array(MAP*MAP*3), plastic = new Float32Array(MAP*MAP), cell = v => (v/SPAN+1)*MAP/2-.5;
 for (const g of meshers) for (let t = 0; t < g.i.length; t += 3) {
  const a = g.i[t]*3, b = g.i[t+1]*3, c = g.i[t+2]*3, p = g.p, ax = cell(p[a]), az = cell(p[a+2]), bx = cell(p[b]), bz = cell(p[b+2]), cx = cell(p[c]), cz = cell(p[c+2]);
  const area = (bz-az)*(cx-ax)-(bx-ax)*(cz-az); if (area < 1e-3) continue;
  const x1 = Math.min(MAP-1, Math.floor(Math.max(ax, bx, cx))), z1 = Math.min(MAP-1, Math.floor(Math.max(az, bz, cz)));
  for (let z = Math.max(0, Math.ceil(Math.min(az, bz, cz))); z <= z1; z++) for (let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); x <= x1; x++) {
   const u = ((cx-ax)*(z-az)-(x-ax)*(cz-az))/area, v = ((x-ax)*(bz-az)-(bx-ax)*(z-az))/area; if (u < 0 || v < 0 || u+v > 1) continue;
   const y = p[a+1]*(1-u-v)+p[b+1]*u+p[c+1]*v, k = z*MAP+x;
   if (y > height[k]) { height[k] = y; plastic[k] = 1-.8*g.f[a]; const lit = 1+g.f[a+2]; for (let j = 0; j < 3; j++) color[k*3+j] = g.c[a+j]*lit; }
  }
 }
 return {height, color, plastic};
}
// Darkens vertices that sit lower than their surroundings, so layers look stacked instead of pasted.
export function bakeContactShade(meshers, height) {
 let soft = height;
 for (const step of [1, MAP, 1, MAP]) { // separable box blur, twice
  const next = new Float32Array(MAP*MAP);
  for (let k = 0; k < next.length; k++) { let sum = 0, n = 0; for (let j = -3; j <= 3; j++) { const q = k+j*step; if (q >= 0 && q < next.length) { sum += soft[q]; n++; } } next[k] = sum/n; }
  soft = next;
 }
 const cell = v => clamp(Math.round((v/SPAN+1)*MAP/2-.5), 0, MAP-1);
 for (const g of meshers) for (let v = 0; v < g.p.length; v += 3) {
  if (g.f[v+2] > .5) continue;
  const depth = soft[cell(g.p[v+2])*MAP+cell(g.p[v])]-g.p[v+1], shade = (1-clamp(depth*2.4-.03, 0, .64))*(g.n[v+1] < -.3 ? .6 : 1);
  g.c[v] *= shade; g.c[v+1] *= shade; g.c[v+2] *= shade;
 }
}

// The shimmer of a fast top: a skin over the blade's swept envelope, coloured with what the eye
// would average at each radius. Highlights stay put while faint streaks race round.
export function blurGeometry({height, color, plastic}, tier) {
 const bins = 26, inner = .36, outer = 1.1, ring = Array.from({length:bins}, () => ({r:0, g:0, b:0, w:0, n:0, hit:0, y:0}));
 for (let z = 0; z < MAP; z++) for (let x = 0; x < MAP; x++) {
  const r = Math.hypot((x+.5)/MAP*2-1, (z+.5)/MAP*2-1)*SPAN, b = Math.floor((r-inner)/(outer-inner)*bins), k = z*MAP+x; if (b < 0 || b >= bins) continue;
  const o = ring[b]; o.n++; o.y = Math.max(o.y, height[k]);
  if (height[k] > Y) { const w = plastic[k]; o.hit++; o.w += w; o.r += w*color[k*3]; o.g += w*color[k*3+1]; o.b += w*color[k*3+2]; }
 }
 const seg = [36, 56, 72][tier], p = [], n = [], c = [], index = [], rows = [];
 ring.forEach((o, i) => { // drop radii the blade never sweeps
  if (o.hit < o.n*.04) return;
  const y = Math.max(o.y, ring[i-1]?.y*.5+(ring[i+1]?.y ?? o.y)*.5 || 0)+.012;
  // Averaging greys colours out, so plastics outweigh bare metal and saturation is pushed back up.
  const mean = [o.r, o.g, o.b].map(v => v/o.w), grey = mean[0]*.3+mean[1]*.59+mean[2]*.11;
  rows.push([lerp(inner, outer, (i+.5)/bins), y, ...mean.map(v => Math.max(0, lerp(grey, v, 1.8)*.75)), clamp(.45+o.hit/o.n*.65, 0, 1)*clamp((i-1)/4, 0, 1)]);
 });
 const rim = rows.at(-1); for (const [y, a] of [[rim[1]-.05, .85], [Y+.02, .4], [Y-.06, 0]]) rows.push([rim[0]+.03, y, rim[2]*.45, rim[3]*.45, rim[4]*.45, a]); // a dark lip keeps the disc off a floor of its own colour
 rows.forEach(([r, y, red, green, blue, a], i) => {
  const q = rows[Math.min(rows.length-1, i+1)], o = rows[Math.max(0, i-1)], dr = q[0]-o[0], dy = q[1]-o[1], l = Math.hypot(dr, dy) || 1;
  for (let j = 0; j <= seg; j++) { const t = j*TAU/seg, x = Math.cos(t), z = Math.sin(t); p.push(x*r, y, z*r); n.push(-dy/l*x, dr/l, -dy/l*z); c.push(red, green, blue, a); }
  if (i) for (let j = 0; j < seg; j++) { const a0 = (i-1)*(seg+1)+j, b0 = i*(seg+1)+j; index.push(a0, a0+1, b0, b0, a0+1, b0+1); }
 });
 const g = new T.BufferGeometry();
 g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 4)); g.setIndex(index);
 return g;
}
export function blurMaterial(detail) {
 const m = new T.MeshStandardMaterial({vertexColors:true, transparent:true, depthWrite:false, metalness:.3, roughness:.42, opacity:0});
 m.userData.detail = detail;
 m.customProgramCacheKey = () => 'beyblade-blur';
 m.onBeforeCompile = s => {
  s.uniforms.detail = {value:detail};
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSwirl;')
   .replace('#include <fog_vertex>', `#include <fog_vertex>
    // Position with the blade's own spin removed, plus that spin angle: streaks race round at different fractions of the real speed.
    vec3 o=mat3(modelMatrix)*position,f=mat3(modelMatrix)*vec3(1.,0.,0.);
    vSwirl=vec3(o.xz/length(f),atan(f.z,f.x));`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D detail;varying vec3 vSwirl;')
   .replace('#include <color_fragment>', `#include <color_fragment>
    float r=length(vSwirl.xy),a=atan(vSwirl.y,vSwirl.x);
    float rings=texture2D(detail,vec2(r*.42,.5)).r*.6+texture2D(detail,vec2(r*1.3,.2)).r*.4;
    float streak=.5+.3*sin(a*3.-vSwirl.z*3.+r*9.)*sin(a*2.-vSwirl.z+r*5.)+.2*sin(a*7.-vSwirl.z*2.-r*14.);
    // Two fixed fans of light, as on any spinning metal disc.
    float fan=pow(abs(cos(a-.9)),14.)+.5*pow(abs(cos(a+.75)),22.);
    diffuseColor.rgb*=.3+rings*.72+streak*.38;
    diffuseColor.a*=.45+rings*.2+streak*.28+fan*.2;`)
   .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=(vColor.rgb*.8+.05)*fan*(.35+rings*.6);');
 };
 return m;
}
