// The five friends the trainer meets: parts that only some people need, and what each of them wears. Colours come from their drawings.
import {KIND, clamp, ease, lerp} from './clay.js';
import {CAST} from './rig.js';
import {R, strand} from './figure.js';
import {cell} from './flat.js';
import {nose} from './face.js';
import {ink, outline} from './pen.js';
import {OUTFIT, arms, blend, box, dab, legs, neck, seat, tone, trunk} from './outfits.js';
const TAU = Math.PI*2, bg = c => `<rect width="512" height="512" fill="${c}"/>`, two = c => tone(c[0], c[1]);
// Portrait units to the picture of the top: the middle of the body is x = 0.
const at = (x, y, c) => [256+x*1.3, (y-704)*1.174, c], both = f => f(-1)+f(1), line = (pts, w, c, o) => ink(pts.map(p => at(...p)), w, c, {a:1, b:1, ...o}), patch = (P, pts, c, l, w=6) => { const q = pts.map(p => at(...p)); return P.fill(q, c)+(l ? outline(q, w, l) : ''); };

// ---- parts ----
// A tube of hair, cloth or metal along points in head units, on the head bone.
const headTube = (k, list, seg, o) => k.clay.loft(list.map(({p, r, ...m}) => ({p:k.head(p), r:[r[0]*k.hs, r[1]*k.hs], ...m})), seg, {bone:k.B.head, ...o});
// A cape or a robe: rings of cloth round the body, wider than deep. `bone` decides what swings it.
export function cloth(k, rows, {c, l, seg=14, sq=2.1, bone, inside, uv, kind, ink:lines}) {
 k.clay.loft(rows.map(([y, a, b, z=0, col]) => ({p:[0, k.ty(y), z], r:[a*k.fig.wide, b*k.fig.wide*k.fig.deep], ...(col ? {c:col} : {})})), seg, {aim:false, sq, caps:[0, inside ? 1 : 0], c, l, bone, ...(uv ? {uv, kind} : {}), ...(lines ? {ink:lines} : {})});
}
// A short tilted ring of cloth with a fold in it: a collar, a hood lying down, a neckerchief.
export function roll(k, {y=716, r=112, h=58, tilt=26, c, l, back=1, puff=1}) {
 const {clay, ty, fig, B} = k, N = 12, cut = [[.6, h*.8], [1, h], [1.24, h*.45], [1.16, -h*.1], [1.4, -h*.4], [1.3, -h], [.8, -h*1.2]]; clay.part = 'scarf';
 clay.sheet(cut.map(([q, d]) => Array.from({length:N}, (_, j) => { const a = j/N*TAU, s = Math.sin(a), out = s < 0 ? 1+(back-1)*-s : 1; return [Math.cos(a)*r*q*fig.wide**.6, ty(y)+d*puff*(s < 0 ? back : 1)-s*tilt, s*r*.95*q*out*fig.wide**.6]; })), {line:l, part:i => i === 2 ? 1 : 0, dress:p => p ? [c[3], c[0]] : [c[0], c[1]], bone:B.chest, ink:i => i !== 2 && i < 5});
}
// A plait or a pony tail: a thick rope down a chain of bones. `fat(t)` is its half width.
export function rope(k, t, {c, l, fat, seg=6, rows, kind=KIND.hair, flat=.8, tip=0, band, shine}) {
 const {clay, B} = k, [x, y, z] = t.root, n = rows || t.n*2, L = t.length, bone = p => { const v = clamp((y-p[1])/L)*t.n, i = Math.min(t.n-1, Math.floor(v)), f = v-i; return f < .55 || i === t.n-1 ? [B[t.name+i], 1] : [B[t.name+i], .5, B[t.name+(i+1)], .5]; }; clay.part = 'rope';
 const ring = (s, w, col) => ({p:[x+(t.sway?.(s)[0] || 0), y-s*L, z+(t.sway?.(s)[1] || 0)], r:[w, w*flat], ...(col ? {c:col} : {})}), rings = []; for (let i = 0; i <= n; i++) rings.push(ring(i/n, i === n ? tip : fat(i/n, i)));
 if (band) { const w = fat(band.s)*1.12, i = rings.findIndex(q => (y-q.p[1])/L > band.s); rings.splice(i, 0, ring(band.s-.02, w, band.c), ring(band.s+.03, w), ring(band.s+.04, w*.8, c)); }
 clay.loft(rings, seg, {aim:false, caps:[1, 1], c, l, bone, kind, uv:kind === KIND.hair ? (r, q) => [shine ? (r/n-shine)*5.5 : ((r%4)/4-.4)*2.2, Math.cos(q/seg*TAU*2)*.9] : null});
}
// Hair combed one way: a strip over the head from one place to another. Places are [turn, tilt] in radians; 0, 0 is the middle of the face at eye height.
export function comb(k, from, to, w0, w1, {n=6, out=1.03, thick=30, sheen=[.3, .46], tip=0}={}) {
 const {clay, look, B} = k, H = look.hair, dir = ([a, e]) => [Math.sin(a)*Math.cos(e), Math.sin(e), Math.cos(a)*Math.cos(e)], A = dir(from), Z = dir(to), dot = clamp(A[0]*Z[0]+A[1]*Z[1]+A[2]*Z[2], -1, 1), w = Math.acos(dot), S = Math.sin(w) || 1, P = []; clay.part = 'hair';
 for (let r = 0; r <= n; r++) { const t = r/n, p = A.map((v, i) => (v*Math.sin((1-t)*w)+Z[i]*Math.sin(t*w))/S), side = [A[1]*Z[2]-A[2]*Z[1], A[2]*Z[0]-A[0]*Z[2], A[0]*Z[1]-A[1]*Z[0]].map(v => v/S), h = lerp(w0, w1, ease(t))/2*(r === n && tip ? 0 : 1), d = thick*Math.sin(Math.PI*clamp(.12+t*.8))*(r === n && tip ? 0 : 1), O = out*(r === 0 ? .97 : 1);
  P.push([[h, 0], [0, d], [-h, 0], [0, -d*.4]].map(([u, v]) => k.head([p[0]*(R[0]*O+v)+side[0]*u, p[1]*((p[1] > 0 ? R[1] : 300)*O+v)+side[1]*u, p[2]*(R[2]*O+v)+side[2]*u]))); }
 clay.sheet(P, {line:H.line, dress:() => [H.shade, H.base], kind:KIND.hair, bone:B.head, uv:(r, c) => [sheen ? (r/n-(sheen[0]+sheen[1])/2)/(sheen[1]-sheen[0])*2 : 3, [1, 0, -1, 0][c%4]], ink:(r, c) => c < 2, skip:(r, c) => c > 1 && r < 1});
}
// The cap of hair everyone has under the rest, as `hair` builds it, with a hem of one's own.
function scalp(k, low, {big=1, rows=4, seg=14, inkIt=r => r === rows-1, lift=1}={}) {
 const {clay, look, B} = k, H = look.hair, P = []; clay.part = 'hair';
 for (let b = 0; b <= rows; b++) P.push(Array.from({length:seg}, (_, a) => { const f = a/seg*TAU, e = lerp(Math.PI/2, low(Math.cos(f), f), b/rows), q = (b < rows ? 1 : .96)*lift; return k.head([Math.sin(f)*Math.cos(e)*R[0]*q*big, Math.sin(e)*(e > 0 ? R[1] : 300)*q, Math.cos(f)*Math.cos(e)*R[2]*q]); }));
 clay.sheet(P, {line:H.line, dress:() => [H.shade, H.base], kind:KIND.hair, bone:B.head, uv:() => [3, .5], ink:inkIt});
}
const hem = (front, side, back) => c => c > 0 ? lerp(side, front, ease(c)) : lerp(side, back, ease(-c));
// Something held: points along the forearm's far end. Returns the middle of the fist in body units.
const fist = (k, s) => [s*(152*k.fig.wide+63), k.ty(764)-392*k.fig.arm, 46];
const boots = (L, c, sole, l, more) => ({c:two(L), l:L[4], cuff:tone(L[3], L[0]), shoe:two(c), line2:l, sole, boot:1, ...more});
const own = (id, dx, dy) => (P, look, m, k) => { const a = CAST[id].acting(P, look, m), mouth = dx === undefined ? a.mouth : `<g transform="translate(${-dx} ${-dy})">${a.mouth}</g>`; return `<g transform="scale(1 ${k.toFixed(3)})">${nose(P, {x:0, y:look.nosy[0], k:look.nosy[1]}, look)}</g>`+a.eyes+a.brows+`<g transform="scale(1 ${k.toFixed(3)})">${mouth}</g>`; };

// ---- Gus: silver mane and beard, goggles, a leather apron with a kite in the pocket ----
OUTFIT.sora = {tall:70, wide:1.27, deep:1.22, torso:1.04, arm:1.06, head:1.03, stance:1.12, nose:1.9, skullWide:1.02,
 face:(P, L, m, k) => own('sora', 474, 404)(P, {...L, nosy:[92, 1.75], geo:{...L.geo, mouth:null}}, m, k),
 hair(k) { const g = k.look.geo; scalp(k, hem(.34, .06, -.6)); g.front.forEach((l, i) => i !== 1 && strand(k, l, i, {crown:true})); for (const l of g.front.slice(3)) strand(k, {...l, a:l.a.map(([x, y]) => [894-x, y]), b:l.b.map(([x, y]) => [894-x, y])}, 2, {yaw:-.28, crown:true}); g.rear.slice(2).forEach((l, i) => strand(k, l, i, {yaw:Math.PI, rear:true, n:5})); beard(k); goggles(k); },
 print:{front:(P, L) => shirt(P, L.cream, L)+gusBib(P, L), back:(P, L) => bg(L.cream[1])+[-1, 1].map(s => patch(P, [[s*96, 690], [s*128, 700], [-s*70, 1100], [-s*104, 1090]], L.apron[1], L.apron[4])).join('')+patch(P, [[-190, 1080, 1], [190, 1080, 1], [190, 1130, 1], [-190, 1130, 1]], L.apron[1], L.apron[4]), spare:(P, L) => skirtPrint(P, L)},
 wear(k, L) {
  const {B, ty, clay, fig} = k, D = {c:tone('#3f4260', '#5f6484'), l:'#1b1c30'}; neck(k); trunk(k, {line:L.cream[4], rings:[[706, 66, 58], [728, 128, 92], [768, 168, 112], [860, 170, 124], [980, 176, 138], [1080, 184, 142], [1140, 182, 134]]}); seat(k, {...D, wide:1.04});
  arms(k, {sleeve:1, c:two(L.cream), l:L.cream[4], end:246, cuff:64, wide:1}); legs(k, {...boots(L.apron, L.apron, tone('#2a1208', '#3f1e0c'), L.apron[4]), ...D, cuff:tone('#3f4260', '#7a7fa0')});
  // Apron from the belt to the knee, as wide as his front.
  clay.part = 'apron'; const N = 7, rows = [[1118, 1.02], [1180, 1.05], [1290, 1.08], [1400, 1.1]];
  clay.sheet(rows.map(([y, q]) => Array.from({length:N}, (_, i) => { const a = lerp(-1.22, 1.22, i/(N-1)); return [Math.sin(a)*188*fig.wide*q, ty(y), Math.cos(a)**.8*148*fig.wide*fig.deep*q]; })), {loop:false, line:L.apron[4], kind:KIND.print, dress:() => ['#a98a9c', '#ffffff'], uv:(r, c) => cell(clamp(c/(N-1), .02, .98), clamp((rows[r][0]-1118)/282, .02, .98), 3, 2), bone:p => blend(B, 'hips', p[0] < 0 ? 'legL' : 'legR', p[1], ty(1300), 160), ink:() => true});
  // The paper kite in the pocket.
  const x = 96, y = ty(1040), z = 196*fig.wide*fig.deep, q = (u, v, d=0) => [x+u*.94+v*.3, y+v*.94-u*.3, z+d+v*.12], T = q(0, 96), Rr = q(66, 22), C = q(0, 22, 8), D2 = q(0, -104), Lf = q(-66, 22);
  for (const [a, b, c, col] of [[T, C, Lf, '#ffffff'], [T, Rr, C, '#ff8a5c'], [Lf, C, D2, '#ff6f4d'], [C, Rr, D2, '#e9ddc4']]) clay.sheet([[a, a], [b, c]], {loop:false, orient:1, line:'#4a2030', dress:() => tone(col, col), bone:B.chest, ink:false}); clay.sheet([[T, T], [Rr, Lf], [D2, D2]], {loop:false, orient:-1, line:'#4a2030', dress:() => tone('#4a2030', '#c9b49a'), bone:B.chest});
 }};
const shirt = (P, C, L, throat=60) => bg(C[1])+line([[-150, 1000], [-60, 930], [70, 960]], 26, C[0], {a:.1, b:.1, op:.5})+patch(P, [[-34, 690], [34, 690], [throat*.3, 800], [0, 850], [-throat*.3, 800]], L.skin.shade)+both(s => patch(P, [[s*20, 700], [s*84, 716], [s*70, 800], [s*30, 846], [s*8, 780]], C[2], C[4]));
const gusBib = (P, L) => { const A = L.apron, B = L.brass; return both(s => patch(P, [[s*92, 700], [s*128, 704], [s*112, 900], [s*76, 900]], A[1], A[4]))+patch(P, [[-104, 880, 1], [104, 880, 1], [150, 1000], [190, 1090], [190, 1160], [-190, 1160], [-190, 1090], [-150, 1000]], A[1], A[4], 7)+line([[-94, 894], [94, 894]], 3, '#e0a868')+both(s => P.oval(...at(s*92, 902), 11, 11, B[3])+P.oval(...at(s*92, 901), 8, 8, B[1])); };
const skirtPrint = (P, L) => { const A = L.apron; return bg(A[1])+P.fill([[0, 380], [160, 440], [380, 440], [512, 380], [512, 512], [0, 512]], A[0], .5)+ink([[16, 0], [16, 494], [496, 494], [496, 0]], 5, '#e0a868', {a:1, b:1})+(q => P.fill(q, A[1])+outline(q, 9, A[4]))([[110, 20, 1], [400, 20, 1], [392, 230], [256, 250], [118, 230]])+ink([[256, 22], [256, 246]], 6, A[4], {a:1, b:1}); };
// Beard: a shell round the jaw with seven broad points, and brass goggles pushed up into the hair.
function beard(k) {
 const {clay, look, B} = k, H = look.hair, N = 15, s = k.long, P = [[], [], [], []]; clay.part = 'beard';
 for (let i = 0; i < N; i++) { const a = lerp(-1.95, 1.95, i/(N-1)), f = Math.cos(a), side = Math.sin(a), w = 208*k.cheek, open = ease((f-.35)/.6), top = lerp(-30, -76-172*s*.96, open), low = -76-205*s-(i%2 ? 74 : 38)*ease((f+.5)/1.1), d = f > 0 ? 190 : 120;
  P[0].push([side*w*.99, top, f*d+4]); P[1].push([side*(w+20), lerp(top, low, .3), f*(d+22)+6]); P[2].push([side*(w-4), lerp(top, low, .68), f*(d+14)+4]); P[3].push([side*w*.62, low, f*d*.82+6]); }
 clay.sheet(P.map(r => r.map(k.head)), {loop:false, line:H.line, kind:KIND.hair, dress:() => [H.shade, H.base], bone:B.head, uv:(r, c) => [(r-1.2)*1.1, (c%2)*1.6-.8], orient:0, ink:() => true});
 // Two lobes of moustache.
 for (const q of [-1, 1]) headTube(k, [[4, -170, 214, 16, 20], [40, -178, 212, 30, 26], [92, -186, 186, 28, 24], [138, -176, 148, 10, 12]].map(([x, y, z, a, b]) => ({p:[q*x, -76+(y+76)*s*.92+6, z], r:[b, a]})), 5, {c:[H.base, H.lift], l:H.line, kind:KIND.hair, uv:() => [3, 0], ink:(i, j) => j > 2});
}
function goggles(k) {
 const {clay, look, B} = k, G = look.brass, A = look.apron; clay.part = 'goggles';
 clay.sheet([[1.05, 118], [1.1, 104], [1.1, 74], [1.05, 60]].map(([q, y]) => Array.from({length:12}, (_, j) => { const a = j/12*TAU; return k.head([Math.sin(a)*R[0]*.965*q, y+Math.cos(a)*26, Math.cos(a)*R[2]*.965*q]); })), {line:A[4], dress:() => two(A), bone:B.head, ink:r => r !== 1});
 for (const s of [-1, 1]) { const x = s*84, y = 124, z = 236, T = tone('#0d5a72', '#2fb6cc'), p = d => k.head([x+s*d*.28, y+d*.3, z+d]); clay.loft([{p:p(-26), r:[70, 70].map(v => v*k.hs)}, {p:p(18), r:[72, 72].map(v => v*k.hs)}, {p:p(26), r:[54, 54].map(v => v*k.hs), c:T}, {p:p(24), r:[40, 40].map(v => v*k.hs), c:tone('#1b9bb4', '#8df0f4')}], 8, {caps:[0, 1], c:two(G), l:G[3], bone:B.head, twist:TAU/16, ink:r => r < 2}); }
}

// ---- Miles: curls under a railway cap, mustard overalls, a pocket watch ----
OUTFIT.aki = {tall:112, wide:.95, deep:.95, torso:1.03, arm:1.06, head:.97, neck:4, nose:1.25,
 face:(P, L, m, k) => own('aki')(P, {...L, nosy:[92, 1.3], geo:{...L.geo, mouth:{x:0, y:166}}}, m, k),
 hair(k) {
  const g = k.look.geo, H = k.look.hair, {clay, B} = k; scalp(k, hem(.3, -.18, -.7), {lift:.99}); clay.part = 'curls';
  // Balls, packed round the head under the cap. The near side of the drawing is used for both sides.
  const ball = (a, y, r, i) => { const c = Math.sqrt(Math.max(.1, 1-(y/(y > 0 ? 292 : 330))**2)), O = R[0]*1.0, x = Math.sin(a)*c*O, z = Math.cos(a)*c*O, q = r*1.12, m = i*1.9; clay.loft([{p:k.head([x*.98, y+q*.75, z*.98]), r:[q*.66*k.hs, q*.66*k.hs]}, {p:k.head([x*1.04, y, z*1.04]), r:[q*k.hs, q*k.hs]}, {p:k.head([x*.98, y-q*.8, z*.98]), r:[q*.56*k.hs, q*.56*k.hs]}], 5, {aim:false, caps:[1, 1], twist:m, c:[H.shade, i%3 ? H.base : H.lift], l:H.line, kind:KIND.hair, uv:(row, j) => [row === 1 ? .2 : 2, j%5 === 2 ? 0 : 1.6], bone:B.head}); };
  const mid = k.mid, turn = (x, y) => Math.asin(clamp((x-447)/250, -.98, .98))-.28*(x > 447 ? .2 : .2), front = g.front.filter(([, y, r]) => r > 20 && y > 290); let i = 0;
  for (const [x, y, r] of front.slice(-6)) ball(turn(x, y)*.95, mid-y+8, r, i++); for (const s of [-1, 1]) for (const [a, y, r] of [[1.02, 20, 36], [1.3, 70, 36], [1.36, -24, 34], [1.66, 26, 36], [1.72, -70, 32], [1.98, -22, 34]]) ball(s*a, y, r, i++);
  for (const [x, y, r] of g.rear.filter((_, j) => j > 4)) ball(Math.PI-(x-460)/212, mid-y+6, r*.98, i++); cap(k);
 },
 print:{front:(P, L) => { const C = L.char, M = L.mustard, G = L.brass; return bg(C[1])+line([[0, 740], [0, 900]], 5, C[4])+[770, 812, 852].map(y => P.oval(...at(12, y), 7, 7, G[1])).join('')+both(s => patch(P, [[s*4, 716], [s*78, 706], [s*76, 768], [s*30, 806]], C[2], C[4]))+both(s => patch(P, [[s*92, 690], [s*132, 690], [s*122, 880], [s*84, 880]], M[1], M[4]))+patch(P, [[-120, 862, 1], [120, 862, 1], [136, 1000], [200, 1060], [200, 1160], [-200, 1160], [-200, 1060], [-136, 1000]], M[1], M[4], 7)+line([[-108, 876], [108, 876]], 3, M[2])+patch(P, [[-66, 930, 1], [66, 930, 1], [62, 1030], [0, 1044], [-62, 1030]], M[1], M[4], 5)+line([[-58, 946], [58, 946]], 3, M[3])+both(s => P.oval(...at(s*102, 884), 14, 14, G[3])+P.oval(...at(s*102, 883), 10, 10, G[1]))
   +line([[-118, 890], [-90, 960], [-40, 975], [-20, 940]], 6, G[3])+line([[-118, 890], [-90, 960], [-40, 975], [-20, 940]], 3, G[2])+P.oval(...at(14, 950), 40, 40, G[3])+P.oval(...at(14, 949), 34, 34, G[1])+P.oval(...at(14, 949), 25, 25, '#fffaf0')+line([[14, 932], [14, 949], [26, 956]], 4, G[3]); },
  back:(P, L) => bg(L.char[1])+[-1, 1].map(s => patch(P, [[s*92, 690], [s*130, 690], [-s*56, 1050], [-s*92, 1050]], L.mustard[1], L.mustard[4])).join('')+patch(P, [[-200, 1030, 1], [200, 1030, 1], [200, 1160], [-200, 1160]], L.mustard[1], L.mustard[4])},
 wear(k, L) { const M = L.mustard; neck(k); trunk(k, {line:L.char[4], rings:[[706, 62, 56], [726, 118, 88], [766, 156, 106], [860, 160, 112], [980, 156, 110], [1080, 160, 112], [1140, 164, 112]]}); seat(k, {c:two(M), l:M[4]}); arms(k, {sleeve:1, c:two(L.char), l:L.char[4], end:196, cuff:72}); legs(k, {...boots(M, tone('#141729', '#363d59'), two(M), L.char[4]), cuff:tone(M[1], M[2])}); }};
function cap(k) {
 const {clay, look, B} = k, C = look.char, M = look.mustard, G = look.brass, tilt = p => { const [x, y, z] = p, a = .13, c = Math.cos(a), s = Math.sin(a), q = .07; return k.head([x+(y-100)*q, 100+(y-100)*c+z*s, z*c-(y-100)*s-6]); }, N = 14, ring = (y, a, b=a, z=0) => Array.from({length:N}, (_, i) => { const t = i/N*TAU; return tilt([Math.sin(t)*a, y, Math.cos(t)*b+z]); }); clay.part = 'cap';
 clay.sheet([ring(84, 252), ring(104, 260), ring(112, 260), ring(152, 256), ring(196, 288, 276, -16), ring(214, 294, 282, -18), ring(224, 290, 278, -18), ring(264, 200, 190, -22), ring(278, 0, 0, -20)], {line:C[4], part:r => [0, 1, 0, 2, 2, 1, 3, 3][r], dress:p => [tone(C[3], C[0]), two(M), two(C), tone(C[1], C[2])][p], bone:B.head, ink:r => r === 0 || r === 3 || r === 4 || r === 6});
 const arc = (y, q, z) => Array.from({length:7}, (_, i) => { const t = lerp(-.95, .95, i/6); return tilt([Math.sin(t)*250*q, y-(1-Math.cos(t))*10, Math.cos(t)*250+z*Math.cos(t*1.5)]); });
 clay.sheet([arc(100, 1, 6), arc(82, 1, 66), arc(58, .96, 104), arc(54, .98, 66)], {loop:false, line:C[4], part:r => r === 1 ? 1 : 0, dress:p => p ? tone(C[1], '#aebbe8') : tone('#0c0e18', '#1b2036'), bone:B.head, orient:0});
 clay.loft([{p:tilt([0, 158, 262]), r:[42, 42]}, {p:tilt([0, 160, 284]), r:[40, 40]}, {p:tilt([0, 160, 286]), r:[28, 28], c:tone('#1f2338', '#1f2338')}, {p:tilt([0, 160, 288]), r:[13, 13], c:tone(G[1], G[2])}], 8, {caps:[0, 1], c:two(G), l:G[3], bone:B.head, ink:r => r < 1});
}

// ---- Fern: swept hair and one thick braid, a round green cape, satchel and a letter ----
OUTFIT.mio = {tall:6, wide:.9, torso:.98, arm:.96, head:1.0, nose:.7,
 chains:[{name:'braid', on:'head', n:4, from:[-186, -176, -20], length:350, yaw:0, rest:0, lift:.3, wave:.1, beat:.8, hang:1, sway:s => [30*Math.sin(s*1.6)-14*Math.sin(s*3), 178*Math.min(1, s*2.3)**.8]}],
 hair(k) { const g = k.look.geo; scalp(k, hem(.62, .02, -.72)); g.front.forEach((l, i) => strand(k, l, i, {crown:true})); g.rear.forEach((l, i) => strand(k, l, i, {yaw:Math.PI, rear:true}));
  const c = k.fig.chains[0], H = k.look.hair, G = k.look.gold; k.clay.part = 'braid'; rope(k, c, {c:[H.shade, H.base], l:H.line, seg:6, rows:11, fat:(s, i=0) => (i%2 ? 50 : 35)*(1-s*.3), tip:4, band:{s:.86, c:[G[0], G[1]]}});
  // A leaf that got caught at the crown.
  const at = (u, v) => k.head([-60+u, 300+v, 30-u*.3]); k.clay.sheet([[at(0, 0), at(0, 0)], [at(-30, 38), at(-52, 12)], [at(-76, 48), at(-76, 48)]], {loop:false, line:k.look.green[4], dress:() => tone(k.look.green[1], k.look.green[2]), bone:k.B.head}); for (const s of [-1, 1]) dab(k, k.head([s*214, -128, -4]), 13, tone(G[0], G[1]), k.B.head, 10); },
 print:{front:(P, L) => { const O = L.oat, B = L.leather, G = L.gold; return bg(O[1])+line([[0, 720], [0, 1040]], 5, O[4])+[860, 930, 1000].map(y => line([[-26, y], [26, y]], 8, B[1])).join('')+line([[130, 700], [-190, 1130]], 34, B[4])+line([[130, 700], [-190, 1130]], 24, B[1])+line([[-200, 1100], [200, 1100]], 40, B[4])+line([[-200, 1100], [200, 1100]], 30, B[1])+patch(P, [[-22, 1078, 1], [22, 1078, 1], [22, 1122, 1], [-22, 1122, 1]], G[1], L.goldLine); }, back:(P, L) => bg(L.oat[1])+line([[-200, 1100], [200, 1100]], 30, L.leather[1])},
 wear(k, L) {
  const {B, ty, clay, fig} = k, Q = L.green, O = L.oat, W = L.leather, G = L.gold; neck(k); trunk(k, {line:O[4]}); seat(k, {c:tone(W[3], W[0]), l:W[4]}); clay.part = 'tunic'; cloth(k, [[1136, 172, 120], [1200, 182, 128], [1250, 190, 134]], {c:two(O), l:O[4], bone:B.hips, seg:12});
  arms(k, {sleeve:1, c:two(O), l:O[4], end:300, cuff:62}); legs(k, boots([W[3], W[0], W[1], W[3], W[4]], W, tone(W[4], W[3]), W[4]));
  // The cape: open a little in front, down to the elbows, and it follows the arms.
  clay.part = 'cape'; const N = 15, rows = [[742, 128, 104], [772, 206, 134], [850, 262, 168], [980, 300, 204], [992, 296, 200]], turn = i => lerp(.2, TAU-.2, i/(N-1));
  clay.sheet(rows.map(([y, a, b], r) => Array.from({length:N}, (_, i) => { const t = turn(i), f = 1+(r > 2 ? .05*Math.cos(i*2.1) : 0); return [Math.sin(t)*a*fig.wide*f, ty(y)-(r > 2 ? Math.abs(Math.sin(t))*-26 : 0), Math.cos(t)*b*f]; })), {loop:false, line:Q[4], part:r => r > 2 ? 1 : 0, dress:p => p ? tone(Q[0], L.lining[1]) : two(Q), bone:p => { const s = Math.abs(p[0])/(260*fig.wide); return s > .5 && p[1] < ty(800) ? [B.chest, .62, B[p[0] < 0 ? 'armL' : 'armR'], .38] : [B.chest, 1]; }, orient:0});
  clay.sheet(rows.slice(1).map(([y, a, b]) => Array.from({length:N}, (_, i) => { const t = turn(N-1-i); return [Math.sin(t)*(a-5)*fig.wide, ty(y)+Math.abs(Math.sin(t))*(y > 900 ? 26 : 0), Math.cos(t)*(b-5)]; })), {loop:false, line:Q[4], ink:false, dress:() => two(L.lining), bone:p => { const s = Math.abs(p[0])/(260*fig.wide); return s > .5 && p[1] < ty(800) ? [B.chest, .62, B[p[0] < 0 ? 'armL' : 'armR'], .38] : [B.chest, 1]; }, orient:0});
  roll(k, {y:724, r:122, h:52, c:[Q[1], Q[2], Q[0], Q[3], Q[4]], l:Q[4], back:1.45, tilt:30});
  clay.part = 'props'; const leaf = (u, v, z=0) => [u, ty(772)+v, 178+z]; clay.sheet([[leaf(0, 40), leaf(0, 40), leaf(0, 40)], [leaf(-28, 0), leaf(0, 0, 14), leaf(28, 0)], [leaf(0, -46), leaf(0, -46), leaf(0, -46)]], {loop:false, line:L.goldLine, dress:() => tone(G[0], G[1]), bone:B.chest, orient:0});
  // Satchel on her right hip, letters sticking out.
  const x = -192*fig.wide, y = ty(1206); for (const [u, c, t] of [[-26, '#bfe0f4', .1], [4, '#fff4da', -.08], [30, '#f6c6b0', .16]]) box(k, [x-6, y+66, 26+u], [30, 38, 5], tone(c, c), W[4], B.hips, -1.35, t, false); box(k, [x-6, y, 26], [72, 58, 30], two(W), W[4], B.hips, -1.35); box(k, [x-36, y+22, 34], [74, 34, 8], tone(W[1], W[2]), W[4], B.hips, -1.35, 0, false); dab(k, [x-46, y-8, 36], 12, tone(G[0], G[1]), B.hips, 4);
  // The letter in her left hand, sealed.
  const [hx, hy, hz] = fist(k, 1); box(k, [hx+6, hy-6, hz+64], [74, 50, 5], tone(L.paper[0], L.paper[1]), L.paper[4], B.foreR, .25, 0); clay.loft([{p:[hx+8, hy-6, hz+70], r:[16, 16]}, {p:[hx+10, hy-6, hz+77], r:[13, 13]}], 6, {caps:[0, 1], c:two(L.badge), l:L.badge[3], bone:B.foreR, ink:false});
 }};

// ---- Lumi: a bob cut with a ruler, a robe to the ankles, wide sleeves and a cup of tea ----
OUTFIT.yuki = {tall:96, wide:.86, deep:.94, torso:1.05, arm:1.02, head:.93, neck:16, nose:.8, stance:.9,
 hair(k) {
  const {clay, look, B} = k, H = look.hair, g = look.geo; scalp(k, hem(.62, .1, -.5), {lift:1.0}); clay.part = 'hair';
  // One smooth fall of hair from crown to jaw, open at the face, cut level.
  const N = 17, open = .78, rows = [[250, .5], [170, .84], [60, 1.02], [-90, 1.08], [-300, 1.1], [-304, 1.02]], P = rows.map(([y, q]) => Array.from({length:N}, (_, i) => { const t = lerp(open, TAU-open, i/(N-1)), f = y > 100 ? 1 : 1+(i%2 ? .012 : -.012); return k.head([Math.sin(t)*R[0]*q*f, y, Math.cos(t)*R[2]*q*f]); }));
  clay.sheet(P, {loop:false, line:H.line, dress:() => [H.shade, H.base], kind:KIND.hair, bone:B.head, uv:(r, c) => [[-3, -1.2, .1, 1.4, 3, 3][r], [-.75, 0, .75, 0][c%4]], orient:0}); clay.sheet(P.slice(2, 5).map(r => [...r].reverse().map(p => [p[0]*.97, p[1], p[2]*.97])), {loop:false, line:H.line, ink:false, dress:() => [H.deep, H.shade], bone:B.head, orient:0});
  // The fringe, level with the brows.
  g.front.slice(3, 7).forEach((l, i) => strand(k, l, i, {n:5})); comb(k, [-.62, .42], [-.2, 1.45], 120, 90, {out:1.05}); comb(k, [.62, .42], [.2, 1.45], 120, 90, {out:1.05});
  // One thin plait from the temple, with a bead.
  const N2 = look.navy; clay.part = 'braid'; headTube(k, Array.from({length:11}, (_, i) => ({p:[-168-i*2, 60-i*38, 196-i*2], r:[(i%2 ? 17 : 12), 12]})), 5, {aim:false, c:[H.shade, H.lift], l:H.line, kind:KIND.hair, uv:() => [3, 0]}); headTube(k, [{p:[-190, -322, 176], r:[15, 15]}, {p:[-190, -352, 176], r:[17, 17]}, {p:[-190, -366, 176], r:[8, 8]}], 5, {aim:false, c:two(N2), l:N2[4]});
 },
 print:{front:(P, L) => { const I = L.ice, N = L.navy, W = L.white, C = L.crystal, v = (o, w, c, l) => both(s => line([[s*(96+o), 690], [s*(52+o), 800], [s*(o*.6-10), 930]], w+8, l)+line([[s*(96+o), 690], [s*(52+o), 800], [s*(o*.6-10), 930]], w, c)); return bg(I[1])+P.fill([at(-60, 690), at(60, 690), at(0, 900)], L.skin.base)+v(0, 24, W[1], W[3])+v(20, 20, I[2], I[3])+v(48, 34, N[1], N[4])+line([[-14, 900], [-60, 1000]], 40, N[1])
   +patch(P, [[-210, 990, 1], [210, 990, 1], [210, 1170, 1], [-210, 1170, 1]], N[1], N[4])+line([[-210, 1006], [210, 1006]], 4, C[1])+[-110, 0, 110].map((x, i) => line([[x-46, 1090], [x, 1062], [x+46, 1090]], 5, C[1], {a:.1, b:.1})+line([[x-28, 1096], [x, 1080], [x+28, 1096]], 4, C[1], {a:.1, b:.1})).join('')+line([[-40, 760], [0, 850], [40, 760]], 5, N[1])+(q => P.fill(q, C[1])+outline(q, 5, C[3]))([at(0, 846), at(16, 872), at(0, 914), at(-16, 872)]); }, back:(P, L) => bg(L.ice[1])+patch(P, [[-210, 990, 1], [210, 990, 1], [210, 1170, 1], [-210, 1170, 1]], L.navy[1], L.navy[4])+patch(P, [[-60, 980], [60, 980], [80, 1110], [-80, 1110]], L.navy[2], L.navy[4]), sleeve:(P, L) => bg(L.ice[1])},
 wear(k, L) {
  const {B, ty, clay, fig} = k, I = L.ice, N = L.navy, T = L.china; neck(k); trunk(k, {line:I[4], rings:[[706, 56, 50], [728, 100, 76], [774, 140, 96], [860, 150, 106], [980, 142, 104], [1080, 150, 108], [1140, 160, 114]]});
  // Skirt of the robe: each side follows its own leg.
  clay.part = 'robe'; const bone = p => { const d = ease((ty(1180)-p[1])/500)*.72*Math.min(1, Math.abs(p[0])/60+.25); return d < .04 ? [B.hips, 1] : [B.hips, 1-d, B[(p[1] < ty(1470) ? 'shin' : 'leg')+(p[0] < 0 ? 'L' : 'R')], d]; };
  cloth(k, [[1120, 158, 114], [1200, 172, 124], [1360, 186, 134], [1520, 200, 144], [1640, 210, 152], [1646, 210, 152, 0, two(N)], [1684, 214, 156], [1686, 190, 134]], {c:two(I), l:I[4], bone, seg:14});
  clay.part = 'feet'; for (const [q, s] of [['L', -1], ['R', 1]]) clay.loft([{p:[s*70, 62, 10], r:[40, 44], c:two(L.white)}, {p:[s*72, 34, 40], r:[50, 90]}, {p:[s*72, 18, 44], r:[58, 100], c:two(N)}, {p:[s*72, 0, 44], r:[58, 100]}], 8, {aim:false, caps:[1, 0], c:two(L.white), l:N[4], bone:B['foot'+q]});
  // Sleeves as wide as they are long, open at the wrist.
  arms(k, {sleeve:0, end:240}); clay.part = 'sleeve'; const a = fig.arm, y0 = ty(764); for (const [q, s] of [['L', -1], ['R', 1]]) { const x0 = s*140*fig.wide, P = (x, y, z, rx, rz, c) => ({p:[x0+s*x, y0+y*a, z], r:[rx, rz], ...(c ? {c} : {})}); clay.loft([P(-20, 32, 0, 30, 40), P(8, 12, 0, 56, 62), P(36, -80, 0, 72, 84), P(58, -190, 0, 92, 116), P(74, -300, -10, 112, 152), P(76, -308, -10, 114, 155, two(N)), P(78, -330, -12, 115, 158), P(78, -322, -12, 100, 142, tone(N[4], N[3])), P(70, -250, -6, 60, 70)], 9, {aim:false, caps:[1, 0], c:two(I), l:I[4], ink:r => r < 7, bone:p => blend(B, 'arm'+q, 'fore'+q, p[1], y0-196*a, 60)}); }
  // The cup, always steaming, in her right hand.
  const [x, y, z] = fist(k, -1); clay.part = 'props'; clay.loft([{p:[x+2, y-52, z+96], r:[24, 24]}, {p:[x+2, y-34, z+96], r:[40, 40]}, {p:[x+2, y+34, z+96], r:[46, 46]}, {p:[x+2, y+30, z+96], r:[38, 38], c:tone('#7d9c4e', '#a9c46e')}, {p:[x+2, y+30, z+96], r:[2, 2]}], 8, {aim:false, caps:[1, 0], c:two(T), l:T[4], bone:B.foreL, ink:r => r < 3});
 }};

// ---- Pepper: hair tied high, one brass shoulder, a quilted coat, a neckerchief and the ladle ----
OUTFIT.kaede = {tall:112, wide:1.3, deep:1.06, torso:1.06, arm:1.08, head:.93, stance:1.18, nose:1.2,
 chains:[{name:'pony', on:'head', n:4, from:[-44, 262, -104], length:520, yaw:.75, rest:2.0, curl:-.52, lift:-.25, wave:.16, beat:.9}],
 hair(k) {
  scalp(k, hem(.42, .04, -.5), {lift:1.02}); const tie = [Math.PI+.4, 1.16], c = k.fig.chains[0], H = k.look.hair, L = k.look;
  for (const [a, e, w] of [[-.62, .34, 130], [-.2, .46, 130], [.22, .5, 130], [.64, .36, 130], [1.1, .1, 140], [-1.1, .1, 140]]) comb(k, [a, e], tie, w, 46, {out:1.04, n:6, thick:34}); for (const [a, e, w] of [[1.72, -.25, 170], [-1.72, -.25, 170], [2.4, -.52, 170], [-2.4, -.52, 170], [3.14, -.55, 170]]) comb(k, [a, e], tie, w, 60, {out:1.03, n:4, sheen:[.36, .6]});
  for (const [a, b] of [[[.5, .5], [1.05, -.34]], [[-.9, .3], [-1.12, -.46]]]) comb(k, a, b, 44, 0, {out:1.1, thick:16, sheen:null, tip:1, n:4});
  rope(k, c, {c:[H.shade, H.base], l:H.line, seg:7, rows:8, shine:.42, flat:.72, fat:s => 36+104*Math.sin(Math.PI*clamp(s*.82+.1))**.8, tip:3}); k.clay.part = 'pony'; const [x, y, z] = c.root;
  // Loose ends down the tail and the brass tie.
  for (const [s, u, v] of [[.42, -96, 60], [.6, 92, 70], [.74, -60, 86]]) k.clay.loft([{p:[x+u*.45, y-c.length*(s-.16), z], r:[34, 24]}, {p:[x+u*.95, y-c.length*s, z-6], r:[26, 18]}, {p:[x+u*1.35, y-c.length*s-v*.9, z-8], r:[2, 2]}], 4, {c:[H.shade, H.base], l:H.line, kind:KIND.hair, uv:() => [3, 0], bone:k.B[c.name+Math.min(3, Math.floor(s*4))]});
  k.clay.loft([{p:[x, y+16, z], r:[46, 46]}, {p:[x, y-22, z], r:[48, 48]}], 7, {aim:false, caps:[0, 0], c:two(L.brass), l:L.brass[4], bone:k.B[c.name+0]}); for (const s of [-1, 1]) dab(k, k.head([s*210*k.cheek, -140, -2]), 13, tone(L.brass[0], L.brass[1]), k.B.head, 10);
 },
 print:{front:(P, L) => quilt(P, L, 0), back:(P, L) => quilt(P, L, 1), sleeve:(P, L) => { const C = L.coal, o = [bg(C[1])]; for (let i = -6; i < 8; i++) o.push(ink([[i*86, -10], [i*86+520, 510]], 5, C[3], {a:1, b:1, op:.8}), ink([[i*86+520, -10], [i*86, 510]], 5, C[3], {a:1, b:1, op:.8})); return o.join(''); }},
 wear(k, L) {
  const {B, ty, clay, fig} = k, C = L.coal, G = L.brass, W = L.leather, Q = L.orange; neck(k); clay.loft([{p:[0, ty(640), -4], r:[82, 76]}, {p:[0, ty(734), -2], r:[104, 84]}], 8, {aim:false, caps:[0, 0], c:tone(k.S.shade, k.S.base), l:L.line.skin, bone:B.chest, ink:false}); trunk(k, {line:C[4], shade:['#9a92b8', '#ffffff'], rings:[[706, 70, 60], [724, 134, 96], [762, 172, 116], [860, 176, 124], [980, 158, 112], [1080, 164, 116], [1140, 170, 118]]});
  seat(k, {c:tone(C[3], C[0]), l:C[4]}); clay.part = 'coat'; cloth(k, [[1140, 172, 122], [1200, 184, 130], [1262, 196, 138]], {c:two(C), l:C[4], bone:B.hips, seg:12}); arms(k, {sleeve:1, l:C[4], end:300, cuff:64, wide:1.08}); legs(k, {...boots(C, W, tone(W[4], W[3]), W[4]), c:tone(C[3], C[0])});
  // Orange cuff on the right, a leather bracer with brass bands on the left.
  const a = fig.arm, y0 = ty(764), band = (s, y1, y2, r, c, l) => { const x = s*(152*fig.wide+66); clay.loft([{p:[x, y0-y1*a, 12], r:[r, r]}, {p:[x, y0-y2*a, 14], r:[r-6, r-6]}], 8, {aim:false, caps:[0, 0], c, l, bone:B['fore'+(s < 0 ? 'L' : 'R')]}); }; clay.part = 'cuffs'; band(-1, 268, 318, 66, two(Q), Q[4]); band(1, 236, 324, 66, two(W), W[4]); band(1, 244, 262, 70, two(G), G[4]); band(1, 298, 314, 66, two(G), G[4]);
  // The guard: a dome and two plates, on her right shoulder only.
  clay.part = 'guard'; const X = -(152*fig.wide+8), dome = (y, r, h, c=two(G)) => clay.sheet([[0, 1, 0], [.62, .74, 0], [1, 0, 0], [1.02, -.22, 1], [.9, -.24, 1]].map(([q, v]) => Array.from({length:10}, (_, i) => { const t = i/10*TAU; return [X-14+Math.cos(t)*r*q, ty(y)+v*h, 4+Math.sin(t)*r*q*.98]; })), {line:G[4], part:i => i > 1 ? 1 : 0, dress:p => p ? tone(G[3], G[0]) : c, bone:B.armL, ink:i => i !== 2}); dome(836, 104, 60); dome(796, 110, 70); dome(760, 112, 92, tone(G[1], G[2]));
  // Neckerchief: the point in front, the knot and two ends on her right.
  roll(k, {y:726, r:120, h:40, c:[Q[1], Q[2], Q[0], Q[0], Q[4]], l:Q[4], tilt:26}); clay.part = 'props'; const f = (u, v, z) => [u, ty(v), z]; clay.sheet([[f(-116, 742, 124), f(0, 752, 172), f(116, 742, 124)], [f(-62, 812, 156), f(0, 818, 176), f(62, 812, 156)], [f(4, 884, 170), f(4, 884, 170), f(4, 884, 170)]], {loop:false, line:Q[4], dress:() => two(Q), bone:B.chest, orient:0});
  clay.loft([{p:[-92, ty(752), 142], r:[26, 22]}, {p:[-100, ty(776), 146], r:[28, 22]}], 6, {caps:[1, 1], c:tone(Q[0], Q[2]), l:Q[4], bone:B.chest}); for (const [u, v] of [[-128, 846], [-78, 862]]) clay.loft([{p:[-98, ty(780), 146], r:[14, 8]}, {p:[u, ty(v), 152], r:[24, 8]}, {p:[u-6, ty(v+18), 150], r:[4, 4]}], 4, {c:two(Q), l:Q[4], bone:B.chest});
  // The ladle, held up like a sword.
  const [x, y, z] = fist(k, 1), up = (d, s=0) => [x+8+s*.4, y-6+d*.42, z+12+d*.9]; clay.part = 'ladle'; clay.loft([{p:up(-96), r:[8, 8]}, {p:up(-60), r:[10, 10]}, {p:up(190), r:[9, 9]}], 5, {c:two(L.steel), l:L.steel[4], bone:B.foreR}); const b = d => up(236+d*0).map((v, i) => v+[0, d, 0][i]); clay.loft([{p:b(-46), r:[26, 26]}, {p:b(-22), r:[56, 56]}, {p:b(16), r:[64, 64]}, {p:b(12), r:[54, 54], c:two(L.soup)}, {p:b(12), r:[2, 2]}], 9, {aim:false, caps:[1, 0], c:two(L.steel), l:L.steel[4], bone:B.foreR, ink:r => r < 3});
 }};
const quilt = (P, L, back) => { const C = L.coal, G = L.brass, W = L.leather, o = [bg(C[1])]; for (let i = -6; i < 8; i++) o.push(ink([[i*74, -10], [i*74+430, 520]], 5, C[3], {a:1, b:1, op:.8}), ink([[i*74+430, -10], [i*74, 520]], 5, C[3], {a:1, b:1, op:.8}));
 o.push(line([[-150, 720], [190, 1090]], 34, W[4]), line([[-150, 720], [190, 1090]], 25, W[1])); if (!back) o.push(line([[0, 700], [0, 1100]], 6, C[4]), ...[840, 920, 1000].map(y => patch(P, [[-48, y-11, 1], [48, y-11, 1], [48, y+11, 1], [-48, y+11, 1]], G[1], G[4], 5))); o.push(line([[-210, 1100], [210, 1100]], 56, W[4]), line([[-210, 1100], [210, 1100]], 44, W[1])); if (!back) o.push(patch(P, [[-40, 1072, 1], [40, 1072, 1], [40, 1130, 1], [-40, 1130, 1]], G[1], G[4]), line([[-14, 1114], [0, 1086], [14, 1114]], 6, G[4])); return o.join(''); };
