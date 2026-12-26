// The champion's podium that every blade stands on in the menus: two hexagonal steps in navy steel
// and gold, lit strips, a shaft of light in the blade's colour and slow sparks. Drawn over the page.
import * as T from 'three';
const TAU = Math.PI*2, SPARKS = 46;
// Rings, ticks and three chevrons, painted once.
function plate() {
 const c = document.createElement('canvas'), n = c.width = c.height = 512, x = c.getContext('2d'), m = n/2; x.fillStyle = '#000'; x.fillRect(0, 0, n, n); x.translate(m, m); x.strokeStyle = x.fillStyle = '#fff';
 for (const [r, w, a] of [[236, 7, 1], [214, 2, .5], [150, 3, .7], [96, 2, .4]]) { x.globalAlpha = a; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); }
 for (let i = 0; i < 72; i++) { x.save(); x.rotate(i/72*TAU); x.globalAlpha = i%6 ? .35 : 1; x.fillRect(i%6 ? 196 : 184, -1.5, i%6 ? 12 : 26, 3); x.restore(); }
 for (let i = 0; i < 3; i++) { x.save(); x.rotate(i/3*TAU+.52); x.globalAlpha = .9; x.lineWidth = 9; x.beginPath(); x.moveTo(112, -20); x.lineTo(136, 0); x.lineTo(112, 20); x.stroke(); x.restore(); }
 const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function createPodium(group) {
 const add = (g, m, y=0) => { const o = new T.Mesh(g, m); o.position.y = y; o.receiveShadow = true; group.add(o); return o; };
 const steel = new T.MeshStandardMaterial({color:'#16305f', metalness:.8, roughness:.34}), dark = new T.MeshStandardMaterial({color:'#0a1838', metalness:.7, roughness:.45}), gold = new T.MeshStandardMaterial({color:'#ffb63a', metalness:.95, roughness:.24, emissive:'#5a2c00', emissiveIntensity:.5});
 const strip = new T.MeshBasicMaterial({color:'#7fd0ff'}), hex = (top, bottom, h) => new T.CylinderGeometry(top, bottom, h, 6).rotateY(Math.PI/6);
 // Lower step, gold lip, upper step, gold lip, round top.
 add(hex(2.95, 3.1, .3), dark, -.63); add(hex(2.99, 2.99, .055), gold, -.46); add(hex(2.3, 2.5, .26), steel, -.3); add(hex(2.36, 2.36, .05), gold, -.15);
 add(new T.CylinderGeometry(1.84, 1.92, .1, 72), dark, -.075);
 const face = add(new T.CircleGeometry(1.8, 72).rotateX(-Math.PI/2), new T.MeshStandardMaterial({color:'#0b1c42', metalness:.75, roughness:.3, emissive:'#ffffff', emissiveMap:plate(), emissiveIntensity:.8}), -.022);
 // A lit panel and a gold corner on each of the six sides.
 for (let i = 0; i < 6; i++) {
  const a = i/6*TAU+Math.PI/6, r = 2.68, light = add(new T.BoxGeometry(1.5, .085, .06), strip, -.62); light.position.x = Math.cos(a)*r; light.position.z = Math.sin(a)*r; light.rotation.y = Math.PI/2-a;
  const b = i/6*TAU, corner = add(new T.BoxGeometry(.24, .36, .24), gold, -.6); corner.position.x = Math.cos(b)*2.98; corner.position.z = Math.sin(b)*2.98; corner.rotation.y = -b;
 }
 const ring = (r, tube) => { const g = new T.TorusGeometry(r, tube, 8, 128).rotateX(Math.PI/2); g.setAttribute('color', new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1), 3)); return g; };
 const halo = add(ring(1.86, .03), new T.MeshBasicMaterial({color:'#ffffff', vertexColors:true}), -.02), halo2 = add(ring(2.16, .016), halo.material, -.13);
 const tint = {value:new T.Color('#7fd0ff')};
 const shaft = add(new T.CylinderGeometry(2.5, 1.82, 3.6, 64, 1, true), new T.ShaderMaterial({uniforms:{tint}, transparent:true, depthWrite:false, side:T.DoubleSide, blending:T.AdditiveBlending,
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vUv;uniform vec3 tint;void main(){float k=pow(1.-vUv.y,2.2)*.34*(.7+.3*sin(vUv.x*75.4));gl_FragColor=vec4(tint*k,k);}'}), 1.78); shaft.receiveShadow = false; shaft.renderOrder = 3;
 const seeds = Array.from({length:SPARKS}, (_, i) => ({a:i*2.399, r:1.2+(i*.618%1)*2.1, y:(i*.37)%1, v:.1+(i*.27%1)*.16})), dots = new T.BufferGeometry();
 dots.setAttribute('position', new T.BufferAttribute(new Float32Array(SPARKS*3), 3));
 const sparks = new T.Points(dots, new T.PointsMaterial({color:'#ffd98a', size:.055, transparent:true, opacity:.95, depthWrite:false, blending:T.AdditiveBlending})); sparks.frustumCulled = false; group.add(sparks);
 let time = 0;
 function place() { const p = dots.attributes.position; seeds.forEach((s, i) => { const k = (s.y+time*s.v)%1, a = s.a+time*.12; p.setXYZ(i, Math.cos(a)*s.r, -.5+k*4.6, Math.sin(a)*s.r); }); p.needsUpdate = true; }
 place();
 return {halo, halo2,
  tint(color) { tint.value.set(color); strip.color.set(color).multiplyScalar(1.7); face.material.emissive.set(color); },
  update(dt, tier) { sparks.visible = tier > 0; if (!dt) return; time += dt; place(); face.rotation.y += dt*.1; }
 };
}
