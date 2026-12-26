// Shared pieces for the islands: painted geometry, and materials that wake up when the wind comes back.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const TAU = Math.PI*2;
export const rng = seed => () => (seed = (seed*16807)%2147483647)/2147483647;
const color = new T.Color(), high = new T.Color();
// One flat colour, or a blend from the bottom of the shape to its top.
export function paint(geo, low, top=low) {
 const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv'); g.computeBoundingBox(); const {min, max} = g.boundingBox, p = g.attributes.position, c = new Float32Array(p.count*3), span = max.y-min.y || 1;
 color.set(low); high.set(top); const a = color.clone(), b = high.clone();
 for (let i = 0; i < p.count; i++) color.copy(a).lerp(b, (p.getY(i)-min.y)/span).toArray(c, i*3);
 g.setAttribute('color', new T.BufferAttribute(c, 3)); return g;
}
export const at = (geo, x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1) => { if (rx || ry || rz) geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz))); if (s !== 1) Array.isArray(s) ? geo.scale(...s) : geo.scale(s, s, s); return geo.translate(x, y, z); };
export const merge = list => mergeGeometries(list, false);
export const box = (w, h, d, c, top) => paint(new T.BoxGeometry(w, h, d), c, top);
export const ball = (r, c, top, seg=14) => paint(new T.SphereGeometry(r, seg, Math.ceil(seg*.7)), c, top);
export const cyl = (a, b, h, c, top, seg=12) => paint(new T.CylinderGeometry(a, b, h, seg), c, top);
export const cone = (r, h, c, top, seg=8) => paint(new T.ConeGeometry(r, h, seg), c, top);
export const ring = (r, t, c, seg=28) => paint(new T.TorusGeometry(r, t, 8, seg), c);
// A ball pushed about by a few waves: detail 1 is a chipped rock, 2 and up a smooth lump.
export function lump(r, c, top, seed=1, rough=.16, detail=2) {
 const g = detail < 2 ? new T.IcosahedronGeometry(r, detail) : new T.SphereGeometry(r, 12, 9), p = g.attributes.position, v = new T.Vector3();
 for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1+rough*(Math.sin(v.x*5/r*.5+seed)*Math.cos(v.y*4/r*.5+seed*2)+.6*Math.sin(v.z*6/r*.5+seed*3)); p.setXYZ(i, v.x*n, v.y*n, v.z*n); }
 g.computeVertexNormals(); return paint(g, c, top);
}
// Leaves lit from above whichever way they lean: soft and bright, like a painted tuft.
export function sunlit(geo, k=1) { const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) { const v = new T.Vector3(n.getX(i)*(1-k), n.getY(i)*(1-k)+k, n.getZ(i)*(1-k)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return geo; }
// Until the wind returns an island is hushed: cool and pale. `wave` is where the wind starts (x, z) and how far it has reached.
export const breath = () => ({wave:{value:new T.Vector3(0, 0, -9)}, time:{value:0}, sway:{value:0}});
export function living(material, air, {sway=0, glow=1}={}) {
 material.onBeforeCompile = s => {
  Object.assign(s.uniforms, {uWave:air.wave, uTime:air.time, uSway:air.sway});
  s.vertexShader = 'uniform vec3 uWave;uniform float uTime,uSway;varying vec2 vLand;\n'+s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
   #ifdef USE_INSTANCING
   vec4 land=modelMatrix*instanceMatrix*vec4(transformed,1.);
   #else
   vec4 land=modelMatrix*vec4(transformed,1.);
   #endif
   vLand=land.xz;
   ${sway ? `{float live=smoothstep(uWave.z,uWave.z-3.,distance(vLand,uWave.xy))*uSway;float h=max(0.,position.y);float w=sin(uTime*2.1+land.x*.55+land.z*.35)+.4*sin(uTime*4.3+land.z);transformed.x+=w*live*h*${sway.toFixed(3)};transformed.z+=w*live*h*${(sway*.4).toFixed(3)};}` : ''}`);
  s.fragmentShader = 'uniform vec3 uWave;varying vec2 vLand;\n'+s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
   float reach=distance(vLand,uWave.xy),live=smoothstep(uWave.z,uWave.z-3.,reach);
   {vec3 c=diffuseColor.rgb;float g=dot(c,vec3(.3,.59,.11));diffuseColor.rgb=mix(mix(vec3(g),c,.6)*vec3(.72,.86,1.1),c,live);}`)
   .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
   totalEmissiveRadiance+=vec3(.55,1.,.95)*${glow.toFixed(1)}*exp(-pow((reach-uWave.z+1.2)*.9,2.))*step(0.,uWave.z)*step(uWave.z,60.);`);
 };
 material.customProgramCacheKey = () => 'living'+sway+glow; return material;
}
export const matte = (more={}) => new T.MeshStandardMaterial({vertexColors:true, roughness:.72, metalness:0, ...more});
export function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
export const softDot = () => canvas(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#ffffff90'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export function release(root) { root.traverse(o => { if (o.userData.keep) return; o.geometry?.dispose(); for (const m of [o.material].flat()) { if (!m) continue; m.map?.dispose(); m.dispose(); } }); }
