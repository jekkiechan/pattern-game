// The island figure, built from the same numbers as the portrait: its colours, its face, its shirt and its locks of hair.
// Shapes are in portrait units (y up from the soles). One person is one skinned shape with one picture: one draw, ink and all.
import * as T from 'three';
import {Clay, KIND, V, clamp, ease, lerp, trace} from './clay.js';
import {brush} from './brush.js';
import {cell, long, print} from './flat.js';
import {LOOK as BASE} from './cast/trainer.js';
import {OUTFIT, dress} from './outfits.js';
export const T0 = 1770, SIZE = .00102, YAW = .28, CELLS = ['calm', 'happy', 'worried', 'determined', 'surprised', 'sad', 'shut', 'talk'];

// ---- the head ----
// How wide a drawn face is at a height, on its own axis: this is what gives each person their own cheeks, jaw and chin.
const width = (pts, y) => { let lo = 1e9, hi = -1e9; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i+1)%pts.length]; if ((a[1]-y)*(b[1]-y) <= 0 && a[1] !== b[1]) { const x = lerp(a[0], b[0], (y-a[1])/(b[1]-a[1])); lo = Math.min(lo, x); hi = Math.max(hi, x); } } return hi > lo ? hi-lo : 0; };
const chinOf = pts => Math.max(...pts.map(p => p[1]));
// [height, half width, front, back, how far the nose stands out here]
const FACE = [[196, 150, 150, 150, 0], [110, 192, 190, 206, 0], [34, 197, 200, 216, 0], [-14, 196, 201, 212, 2], [-62, 194, 193, 204, 9], [-104, 190, 192, 188, 19], [-132, 184, 194, 170, 31], [-150, 178, 190, 154, 15], [-186, 158, 187, 126, 0], [-222, 122, 179, 96, 0], [-250, 78, 160, 66, 0], [-266, 24, 118, 26, 0]];
const ANGLES = [0, 12, 26, 44, 64, 84, 100, 128, 156];
export function skull(k) {
 const {clay, look, fig} = k, face = look.geo.face, ref = BASE.geo.face, chin = chinOf(face), stretch = long(look), eye = look.geo.near.y, cheek = k.cheek, nose = fig.nose ?? 1, col = [...ANGLES.map(a => -a).reverse(), ...ANGLES.slice(1), 180], P = [];
 for (const [y, w, f, b, n] of FACE) { const h = y < -76 ? -76+(y+76)*stretch : y, py = 380-y, qy = eye+(y < -76 ? (-76-y)*stretch : -76-y), wide = y > -40 ? 1 : lerp(1, width(face, Math.min(qy, chin-4))/(width(ref, Math.min(py, 646)) || 1)/cheek, ease((-40-y)/60)), W = w*wide*cheek;
  P.push(col.map(d => { const a = d*Math.PI/180, s = Math.sin(a), c = Math.cos(a), x = Math.sign(s)*Math.abs(s)**.9*W, z = c > 0 ? c**.8*f : c*b, q = n*nose*Math.exp(-((x/(19+n*.35))**2)); return [x, h, z+q]; })); }
 // The picture is wrapped round the head by length, not pressed on flat, so an eye keeps its shape from the side.
 const uv = (r, c) => { const p = P[r][c%col.length], a = Math.atan2(p[0], p[2]+24), x = lerp(p[0], a*205, .5), y = p[1] < -76 ? -76+(p[1]+76)/stretch : p[1]; return cell(clamp(.5+x/440, .02, .98), clamp(.5-(y+58)/440, .02, .98), 0, 0); }, S = look.skin;
 clay.part = 'face'; clay.sheet(P.map(row => row.map(k.head)), {loop:true, line:look.line.skin, dress:() => [ratio(S.shade, S.base), '#ffffff'], kind:KIND.face, uv, bone:k.B.head, ink:r => r > 1, nor:(r, c, n) => { const p = P[r][c%col.length], e = [p[0]/150, (p[1]-(p[1] < -100 ? -40 : 0))/300, p[2]/190], l = Math.hypot(...e)/.72; return [n[0]*.28+e[0]/l, n[1]*.28+e[1]/l, n[2]*.28+e[2]/l]; }});
 // Ears.
 for (const s of [-1, 1]) clay.loft([[-34, 4, 6], [-20, 26, 30], [16, 34, 44], [52, 20, 26], [64, 4, 6]].map(([y, a, b]) => ({p:k.head([s*(200*cheek+(a > 10 ? 6 : 0)), -78+y*(fig.ear ?? 1)-10, -14]), r:[a*.55*k.hs, b*k.hs]})), 6, {c:[S.shade, S.base], l:look.line.skin, bone:k.B.head, caps:[0, 0], aim:false});
}
const part = c => [1, 3, 5].map(i => parseInt(c.slice(i, i+2), 16)), lin = v => (v /= 255) < .04045 ? v/12.92 : ((v+.055)/1.055)**2.4, back = v => Math.round(255*(v < .0031308 ? v*12.92 : 1.055*v**(1/2.4)-.055));
// The colour that turns `b` into `a` when they are multiplied in light.
export const ratio = (a, b) => { const p = part(a), q = part(b); return '#'+p.map((v, i) => back(Math.min(1, lin(v)/Math.max(.004, lin(q[i])))).toString(16).padStart(2, '0')).join(''); };

// ---- hair: lift each drawn lock off the paper and on to the head ----
export const R = [246, 292, 246];
function lift(p, yaw, z, out, big, back=1, mid=380) {
 const u = (p[0]-447)/(R[0]*out*big), v = (mid-p[1])/((p[1] < mid ? R[1] : 300)*out), d = Math.hypot(u, v), on = d < .97 ? Math.sqrt(1-d*d) : .24-(d-.97)*1.1, w = z ? lerp(on, z*(d < 1 ? Math.sqrt(1-d*d*.7)*.9+.25 : .3)-(back < 1 ? back*.55 : 0), back) : on; return V(u*R[0]*out*big, v*(p[1] < mid ? R[1] : 300)*out, w*R[2]*out).applyAxisAngle(V(0, 1, 0), -yaw);
}
export function strand(k, l, i, {yaw=YAW, rear=false, crown=false, n=6}={}) {
 const {clay, look} = k, H = look.hair, z = rear ? 0 : l.z && l.z < 0 ? l.z : 0, out = 1.02+i*.012, big = k.fig.skullWide ?? 1, A = trace(l.a, n), B = trace(l.b, n), P = [], root = V(0, 40, 0), tuft = crown && z < 0, foot = [(A[0][0]+B[0][0])/2, (A[0][1]+B[0][1])/2];
 // A tuft on the crown is seen from above on the island: shorter and fuller than on paper, or it reads as a feeler.
 if (tuft) for (const L of [A, B]) L.forEach((p, r) => { const k = .36*r/n; p[0] = lerp(p[0], foot[0], k); p[1] = lerp(p[1], foot[1], k); });
 for (let r = 0; r <= n; r++) { const t = r/n, o = out*(1-.13*Math.max(0, 1-t/.2)), sweep = crown ? ease(t*1.15)*.5 : 1, a = lift(A[r], yaw, z, o, big, sweep, k.mid), b = lift(B[r], yaw, z, o, big, sweep, k.mid), c = a.clone().lerp(b, .5), side = a.clone().sub(b); let h = side.length()/2; if (tuft) h = Math.max(h, 34*(1-(r/n)**2)); if (h > .01) side.normalize(); else side.set(1, 0, 0); const m = c.clone().sub(root).normalize(); m.addScaledVector(side, -m.dot(side)).normalize(); const thick = r === n ? (l.cut ? 9 : 0) : Math.min(46, Math.max(3, h)*.66)*Math.min(1, .35+t*2.2)*(1-t**5*.8);
  P.push([[h, 0], [0, thick], [-h, 0], [0, -thick*.35]].map(([x, y]) => k.head(c.clone().addScaledVector(side, r === n && !l.cut ? 0 : x).addScaledVector(m, y).toArray()))); }
 if (l.cut) { const e = P[n], m = [0, 1, 2].map(i => (e[0][i]+e[2][i])/2); P.push(e.map(() => m)); }
 const s = l.sheen || (rear ? [.34, .5] : 0), across = [1, 0, -1, 0];
 clay.sheet(P, {line:H.line, dress:() => [H.shade, H.base], kind:KIND.hair, bone:k.B.head, uv:(r, c) => [s ? (r/n-(s[0]+s[1])/2)/(s[1]-s[0])*2 : 3, across[c%4]], ink:(r, c) => c < 2 || r > n-3, orient:0, skip:(r, c) => c > 1 && r < 2});
}
export function hair(k) {
 const {clay, look, fig} = k, g = look.geo, H = look.hair, big = fig.skullWide ?? 1; clay.part = 'hair';
 // The cap under the locks: it only has to fill the gaps.
 const P = []; for (let b = 0; b <= 4; b++) P.push(Array.from({length:14}, (_, a) => { const f = a/14*Math.PI*2, c = Math.cos(f), low = c > .3 ? lerp(.02, fig.brow ?? .52, (c-.3)/.7) : lerp(fig.nape ?? -.62, .02, (c+1)/1.3), e = lerp(Math.PI/2, low, b/4), q = b < 3 ? .985 : .955; return k.head([Math.sin(f)*Math.cos(e)*R[0]*q*big, Math.sin(e)*(e > 0 ? R[1] : 300)*q, Math.cos(f)*Math.cos(e)*R[2]*q]); }));
 if (!fig.bald) clay.sheet(P, {line:H.line, dress:() => [H.shade, H.base], kind:KIND.hair, bone:k.B.head, uv:() => [3, .5], ink:r => r === 3});
 if (fig.hair) return fig.hair(k);
 const skip = fig.skip || [], n = fig.fine || 6; if (!fig.noLocks) { g.front.forEach((l, i) => skip.includes(i) || strand(k, l, i, {n, crown:true})); g.behind.forEach((l, i) => strand(k, l, i, {n:n-1})); (fig.rear || g.rear || []).forEach((l, i) => strand(k, l, i, {yaw:Math.PI, rear:true, n})); }
}

// ---- the bones ----
// Names and resting places; a chain is a run of small bones for anything that hangs and swings.
function bones(fig, ty, S, head) {
 const list = [], B = {}, add = (name, up, x, y, z, more={}) => { B[name] = list.length; list.push({name, up, x:x*S, y:y*S, z:z*S, ...more}); return name; }, w = fig.wide, leg = 610+fig.tall;
 add('hips', null, 0, ty(1130), 0); add('chest', 'hips', 0, ty(1080), 0); add('head', 'chest', 0, ty(690), -14);
 for (const [q, s] of [['L', -1], ['R', 1]]) { add('arm'+q, 'chest', s*152*w, ty(764), 0); add('fore'+q, 'arm'+q, s*(152*w+72), ty(764)-204*fig.arm, 2); add('leg'+q, 'hips', s*78*fig.stance, leg, 0); add('shin'+q, 'leg'+q, s*88*fig.stance, leg*.5, 0); add('foot'+q, 'shin'+q, s*90*fig.stance, 76, -4); }
 add('tool', 'hips', 172*w, ty(1160), 62);
 for (const c of fig.chains || []) { let up = c.on || 'chest'; const [x, y, z] = c.on === 'head' ? head(c.from) : [c.from[0], ty(c.from[1]), c.from[2]]; c.root = [x, y, z]; for (let i = 0; i < c.n; i++) up = add(c.name+i, up, x, y-c.length*i/c.n, z, {chain:c, i}); }
 return {list, B};
}
const FIG = {tall:0, wide:1, deep:1, torso:1, arm:1, head:1, stance:1};

// ---- the shape ----
export function shape(look, id) {
 const fig = {...FIG, ...OUTFIT[id]}, leg = 610+fig.tall, ty = y => y > 1160 ? (T0-y)/610*leg : leg+(1160-y)*fig.torso, clay = new Clay(SIZE), hs = .95*fig.head, neck = ty(690), g = look.geo, rise = 268+190*(long(look)-1)+(fig.neck || 0);
 // Head-space point to body point. A long chin lifts the head, so that the neck still shows.
 const head = p => [p[0]*hs, neck+(rise+p[1])*hs, 6+p[2]*hs], {list, B} = bones(fig, ty, SIZE, head);
 const k = {clay, look, fig, ty, B, hs, leg, head, mid:g.near.y-76, long:long(look), cheek:fig.cheek ?? width(g.face, g.near.y)/width(BASE.geo.face, 456), S:look.skin};
 skull(k); hair(k); dress(k); return {geometry:clay.geometry(), bones:list, B, fig};
}

// ---- the picture: eight faces, then the print of the clothes ----
export function picture(look, id, C=256) {
 const c = document.createElement('canvas'); c.width = C*4; c.height = C*3; const x = c.getContext('2d'), fig = {...FIG, ...OUTFIT[id]}, into = (i, svg, box=512) => { x.save(); x.beginPath(); x.rect(i%4*C, (i >> 2)*C, C, C); x.clip(); x.translate(i%4*C, (i >> 2)*C); x.scale(C/box, C/box); brush(x, svg); x.restore(); };
 CELLS.forEach((m, i) => into(i, cellFace(look, m, fig.face))); print(look, fig).forEach((svg, i) => svg && into(8+i, svg)); return c;
}
import {face} from './flat.js';
const cellFace = (look, m, own) => m === 'shut' ? face(look, 'calm', {open:.05}, own) : m === 'talk' ? face(look, 'calm', {mouth:'talk', talk:.8}, own) : face(look, m, {}, own);

// ---- light and ink ----
const FRAG = `
 uniform sampler2D uArt;uniform vec2 uFace;uniform float uShut,uTalk,uGlow;uniform vec3 uRim,uSheen,uLift,uInk;varying vec4 vBase;varying vec3 vDeep;varying vec2 vArt;
 // The game's lens bends every colour (ACES, then a little more saturation). These undo it first, so the drawing's own colours come out.
 vec3 unlens(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,.91));vec3 y=clamp(mat3(.643038,.059269,.005962,.311187,.931436,.063929,.045775,.009295,.930118)*c,0.,.84);
  vec3 b=.0245786-.432951*y,a=1.-.983729*y;y=(-b+sqrt(b*b+4.*a*(.000090537+.238081*y)))/(2.*a);return max(vec3(0.),mat3(1.764741,-.147028,-.036337,-.675778,1.160252,-.162436,-.088963,-.013224,1.198773)*y)*.577;}`;
const PAINT = `
 float kind=floor(vBase.a*5.1+.5);vec3 air=vec3(1.);
 #if NUM_DIR_LIGHTS > 0 && NUM_HEMI_LIGHTS > 0
 vec3 sun=directionalLights[0].color;float lit=dot(reflectedLight.directDiffuse,vec3(3.14159))/max(.001,sun.r+sun.g+sun.b);air=mix(vec3(1.),(sun*.42+mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,.7)*.8)*vec3(.62,.6,.69),.42);
 #else
 float lit=.6;
 #endif
 vec3 c;if(kind>3.5)c=vBase.rgb;else{
  vec3 art=vBase.rgb,low=vDeep;vec2 at=vArt;
  if(kind>1.5&&kind<2.5){vec2 q=fract(at*vec2(4.,3.));
   vec2 from=uTalk>.5&&abs(q.x-.5)<.16&&q.y>.725&&q.y<.93?vec2(3.,1.):uShut>.5&&q.y>.405&&q.y<.69?vec2(2.,1.):uFace;at+=from/vec2(4.,3.);}
  vec3 pic=texture2D(uArt,at).rgb;if(kind>.5&&kind<2.5){art=pic*vBase.rgb;low=pic*vDeep;}
  vec3 N=normalize(normal),E=normalize(vViewPosition);float k=smoothstep(.12,.26,lit);if(kind>1.5&&kind<2.5)k=mix(.38,1.,k);c=mix(low,art,k);
  if(kind>2.5){float x=vArt.x,y=vArt.y,z=abs(fract(y*2.1+.2)*2.-1.)*(.75+.45*sin(y*9.)),b=1.-smoothstep(0.,.1,abs(x+(z-.5)*.55)-.55);c=mix(c,uLift,(1.-smoothstep(1.1,1.3,abs(x)))*.7*k);c=mix(c,uSheen,b*smoothstep(1.,.86,abs(y))*(.3+.6*k));}
  else c=mix(c,mix(art,vec3(1.,.96,.88),.2),smoothstep(.8,.9,lit)*step(kind,1.5)*smoothstep(.02,.2,dot(art,vec3(.3,.6,.1))));
  float edge=pow(1.-max(0.,dot(N,E)),3.)*smoothstep(.1,.8,dot(N,normalize(vec3(.75,.5,-.3))));c=mix(c,uRim,smoothstep(.22,.34,edge*(kind>2.5?.62:kind>1.5?.5:.9))*.55);
  c+=uGlow*art*.12;}
 outgoingLight=unlens(c)*air;if(uGlow>.5&&kind>1.5&&kind<2.5)outgoingLight*=1.+2.6*smoothstep(.8,.97,min(c.r,c.g));
 #include <opaque_fragment>`;
export function material(look, map) {
 const m = new T.MeshLambertMaterial({color:'#fff'}), H = look.hair, u = m.userData.u = {uArt:{value:map}, uFace:{value:new T.Vector2()}, uShut:{value:0}, uTalk:{value:0}, uGlow:{value:look.ghost ? 1 : 0}, uInkWide:{value:1}, uRim:{value:new T.Color(look.rim)}, uSheen:{value:new T.Color(H.sheen)}, uLift:{value:new T.Color(H.lift)}, uInk:{value:new T.Color(H.line)}};
 m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
  s.vertexShader = 'attribute vec4 base,deep;attribute vec2 art;uniform float uInkWide;varying vec4 vBase;varying vec3 vDeep;varying vec2 vArt;vec3 light(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBase=vec4(light(base.rgb),base.a);vDeep=light(deep.rgb);vArt=art;')
   // Ink: a line of the figure's own size, never thinner than the screen can hold.
   .replace('#include <project_vertex>', '#include <project_vertex>\nif(base.a>.7){vec3 n=normalize(transformedNormal);mvPosition.xyz+=n*(.0062+.00026*-mvPosition.z)*uInkWide;gl_Position=projectionMatrix*mvPosition;}');
  s.fragmentShader = FRAG+'\n'+s.fragmentShader.replace('#include <opaque_fragment>', PAINT); };
 m.customProgramCacheKey = () => 'cast'; return m;
}
