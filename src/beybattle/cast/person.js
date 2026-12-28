// One of the cast, alive on an island. The game asks for a person by id and tells them what is happening; this moves the bones.
import * as T from 'three';
import {OUTFIT} from './outfits.js';
import {CAST} from './rig.js';
import './wardrobe.js';
import {CELLS, material, picture, shape} from './figure.js';
const TAU = Math.PI*2, art = new Map(), clamp = (v, a=0, b=1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a+(b-a)*k;
// Shapes and pictures are made once and kept: walking on to the next island builds nothing.
export function ready(id, size=256) {
 const key = id+size; let a = art.get(key); if (a) return a; const look = CAST[id].LOOK, t0 = performance.now(), s = shape(look, id), t1 = performance.now(), c = picture(look, id, size), t2 = performance.now(), map = new T.CanvasTexture(c); map.flipY = false; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
 art.set(key, a = {look, ...s, map, ms:[t1-t0, t2-t1]}); return a;
}
// `tier` 0 leaves the ink out and uses a small picture.
export function makePerson(id, {shadow=true, spot, tier=shadow ? 2 : 0}={}) {
 if (!OUTFIT[id]) id = 'trainer'; const a = ready(id, tier > 1 ? 256 : tier ? 192 : 128), {look, fig} = a, group = new T.Group(), body = new T.Group(), mat = material(look, a.map), u = mat.userData.u, bones = a.bones.map(b => { const o = new T.Bone(); o.name = b.name; return o; }), J = {}; group.add(body);
 a.bones.forEach((b, i) => { const up = b.up === null ? null : a.B[b.up], o = J[b.name] = bones[i], q = up === null ? {x:0, y:0, z:0} : a.bones[up]; o.position.set(b.x-q.x, b.y-q.y, b.z-q.z); (up === null ? body : bones[up]).add(o); o.rotation.order = 'YXZ'; });
 const g = a.geometry, mesh = new T.SkinnedMesh(g.clone === undefined ? g : share(g), mat), skeleton = new T.Skeleton(bones, a.bones.map(b => new T.Matrix4().makeTranslation(-b.x, -b.y, -b.z))); mesh.bind(skeleton, new T.Matrix4()); mesh.boundingSphere = g.boundingSphere; mesh.userData.keep = true; mesh.castShadow = shadow; mesh.receiveShadow = shadow; group.add(mesh);
 // Ink is left out of the shadow, and out of the picture on the weakest devices.
 const {solid, all} = g.userData, count = tier ? all : solid; mesh.geometry.setDrawRange(0, count); mesh.onBeforeShadow = () => mesh.geometry.setDrawRange(0, solid); mesh.onAfterShadow = () => mesh.geometry.setDrawRange(0, count);
 if (spot) { const s = new T.Mesh(new T.CircleGeometry(.36, 20).rotateX(-Math.PI/2), spot); s.position.y = .02; s.userData.keep = true; group.add(s); }
 const {hips, chest, head, armL, armR, foreL, foreR, legL, legR, shinL, shinR, footL, footR, tool} = J, home = {hips:hips.position.y, head:head.position.y, tool:tool.position.clone()}, chains = (fig.chains || []).map(c => ({c, j:Array.from({length:c.n}, (_, i) => J[c.name+i])}));
 let phase = Math.random()*6, turn = 0, blink = 2+Math.random()*3, cheer = 0, toss = 0, was = 0, face = 'calm', free = !look.ghost, blow = free ? 1 : 0, drag = 0, held = false; const pose = new Float32Array(24), want = new Float32Array(24);
 const cell = name => { const i = Math.max(0, CELLS.indexOf(name)); u.uFace.value.set(i%4, i >> 2); };
 const hold = on => { if (held === on) return; held = on; if (on) { foreR.add(tool); tool.position.set(.012, -.235, .1); tool.rotation.set(-.2, -1.15, 0); } else { hips.add(tool); tool.position.copy(home.tool); tool.rotation.set(0, 0, 0); } };
 const person = {id, group, head, tris:count/3, art:a, mesh,
  look(x, z) { turn = Math.atan2(x, z); }, snap() { body.rotation.y = turn; }, cheer(t=1.6) { cheer = t; }, pace(n) { phase += n; },
  mood(name='calm') { face = name; cell(name); },
  // Echo's scarf hangs dead still until the story lets it go.
  let(on=true) { free = on; },
  update(dt, {moving=0, slide=false, throwing=0, wind=0, still=false, talking=false}={}) {
   const d = ((turn-body.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI; body.rotation.y += d*(1-Math.exp(-dt*14)); phase += dt*(moving ? 12*moving : 2.2); cheer = Math.max(0, cheer-dt); if (throwing > was) toss = 1; was = throwing; toss = Math.max(0, toss-dt*2.4);
   const s = Math.sin(phase), c = Math.cos(phase), run = moving ? .8*moving : 0, idle = still && !moving ? 0 : 1, br = Math.sin(phase)*idle, w = want, hop = cheer > 0 ? Math.abs(Math.sin(cheer*8)) : 0, up = Math.max(0, c), dn = Math.max(0, -c);
   // 0-3 legs and knees, 4-9 shoulders (swing, spread) and elbows, 10-12 body (lean, sway, twist), 13-14 head, 15 drop
   w.fill(0); w[5] = -.09; w[7] = .11; w[8] = w[9] = -.3; w[13] = -.24;
   if (cheer > 0) { const p = hop; w[4] = w[6] = -2.75; w[5] = -.32; w[7] = .32; w[8] = -.25-(1-p)*.95; w[9] = -.25-p*.95; w[0] = w[2] = -.34*(1-p); w[1] = w[3] = .62*(1-p); w[13] = -.34; w[15] = -.02*(1-p); }
   else if (slide) { w[0] = -.52; w[1] = .72; w[2] = .16; w[3] = .5; w[4] = -.35; w[6] = -.15; w[5] = -1.15; w[7] = 1.2; w[8] = w[9] = -.35; w[10] = -.14; w[11] = Math.sin(phase*4)*.05*idle; w[13] = -.1; w[15] = -.045; }
   else if (moving) { w[0] = -s*run; w[2] = s*run; w[1] = .14+1.25*run*up; w[3] = .14+1.25*run*dn; w[4] = s*run*.95; w[6] = -s*run*.95; w[5] = -.16; w[7] = .16; w[8] = w[9] = -.75-.5*moving; w[10] = .14*moving; w[12] = s*.13; w[13] = -.3; w[14] = s*.03; w[15] = -.03*moving; }
   else { w[0] = -.05; w[1] = .1; w[2] = .05; w[3] = .06; w[4] = .05+br*.02; w[6] = -.06-br*.02; w[8] = -.3-br*.03; w[9] = -.42+br*.03; w[10] = br*.012; w[11] = Math.sin(phase*.5)*.018*idle; w[14] = Math.sin(phase*.37)*.03*idle; }
   // Throw: the elbow leads, the forearm whips over and the launcher follows through.
   const t = 1-toss; if (toss > 0 && cheer <= 0) { const wind1 = clamp(t/.16), whip = clamp((t-.16)/.2), rest = clamp((t-.72)/.28), k = 1-rest; w[6] = mix(w[6], mix(-2.5*wind1, -1.25, whip), k); w[7] = mix(w[7], mix(.62, .1, whip), k); w[9] = mix(w[9], mix(-1.9*wind1, -.12, whip), k); w[4] = mix(w[4], .55, k*.8); w[12] += mix(-.4*wind1, .42, whip)*k; w[10] += mix(-.06, .2, whip)*k; if (!moving) { w[2] -= .5*k*whip; w[3] += .35*k; w[0] += .3*k*whip; } } hold(toss > .1 && toss < .995 && cheer <= 0);
   const q = 1-Math.exp(-dt*(toss > 0 ? 34 : moving ? 26 : 15)); for (let i = 0; i < 16; i++) pose[i] += (w[i]-pose[i])*q; const p = pose;
   legL.rotation.x = p[0]; shinL.rotation.x = p[1]; legR.rotation.x = p[2]; shinR.rotation.x = p[3]; footL.rotation.x = clamp(-(p[0]+p[1])*.7, -.5, .45); footR.rotation.x = clamp(-(p[2]+p[3])*.7, -.5, .45); if (!moving && !slide) { legL.rotation.z = -.05; legR.rotation.z = .05; legL.rotation.y = -.12; legR.rotation.y = .22; } else legL.rotation.z = legR.rotation.z = legL.rotation.y = legR.rotation.y = 0;
   armL.rotation.set(p[4], 0, p[5]); armR.rotation.set(p[6], 0, p[7]); foreL.rotation.set(p[8], 0, 0); foreR.rotation.set(p[9], 0, 0);
   chest.rotation.set(p[10]*.7, p[12], -p[11]); hips.rotation.set(p[10]*.3, -p[12]*.5, p[11]); head.rotation.set(p[13]-p[10]*.6, -p[12]*.6, p[14]); head.position.y = home.head+(moving ? 0 : br*.005);
   hips.position.y = home.hips+p[15]; body.position.y = moving ? Math.abs(c)*.055*moving : hop*.24+(fig.float ? .1+Math.sin(phase*.6)*.05*idle : 0);
   // Cloth: wind and running lift it, then a wave runs down it. In still air it only hangs.
   const live = free ? Math.max(wind, moving ? .75 : slide ? .7 : cheer > 0 ? .5 : 0) : 0; blow += (live-blow)*(1-Math.exp(-dt*3)); drag += ((moving ? 1 : 0)-drag)*(1-Math.exp(-dt*6));
   for (const {c:v, j} of chains) j.forEach((o, i) => { const wave = Math.sin(phase*(moving ? .8 : 2.1)*v.beat-i*1.15)*v.wave*(.35+.65*blow)*(free ? 1 : 0)*(i ? 1 : .35)*idle; o.rotation.x = i ? wave*(.25+blow)+(v.curl || 0) : (v.rest || 0)+v.lift*blow+.1*(1-blow)*(v.hang ? 0 : 1)+wave*.6; if (!i) o.rotation.y = v.yaw*(v.hang ? blow : 1)+wave*.4; });
   blink -= dt; u.uShut.value = blink < .12 && !look.ghost ? 1 : 0; if (blink < 0) blink = 2+Math.random()*3.4; u.uTalk.value = talking && !still && Math.sin(phase*7)*Math.sin(phase*2.9+1) > .02 ? 1 : 0; if (cheer > 0 !== person.glad) { person.glad = cheer > 0; cell(cheer > 0 && !look.ghost ? 'happy' : face); }
  },
  dispose() { skeleton.dispose(); mat.dispose(); mesh.geometry.dispose(); }
 };
 return person;
}
// The same points for everyone who shares a shape, with a draw range of their own.
function share(g) { const o = new T.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); o.boundingSphere = g.boundingSphere; o.boundingBox = g.boundingBox; return o; }
