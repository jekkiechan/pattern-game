// Miles (id aki), railway engineer, 16: long face, round curls under a charcoal cap, mustard overalls, a pocket watch. Crisp until he laughs.
// His head, cap, curls, mouth, watch and overalls are all in this file; only the eye, the brow and the pen are shared.
import {brow, eye} from '../face.js';
import {along, ink, lerp, outline, rim, shift, turn} from '../pen.js';
export const LOOK = {
 // Dark skin with its own light: red-brown in the shade, orange where it turns, gold where the sun lands, sky blue on the far edge. No grey anywhere.
 skin:{base:'#985434', hi:'#c47a48', glint:'#eaa468', shade:'#6d3029', deep:'#421820', warm:'#b9552e', blush:'#dc5234'},
 hair:{deep:'#170c1a', shade:'#24131f', base:'#3a2027', lift:'#5f3633', sheen:'#b87650', line:'#12081a', root:'#2c1822'},
 eye:{white:'#fff8ec', ring:'#1c0a0a', top:'#2e130c', mid:'#6a3414', low:'#b06a1e', glow:'#f0b04c', spark:'#ffe49a', pupil:'#0e0506'},
 line:{lash:'#14080f', lid:'#4a1a1e', skin:'#2f0f18', soft:'#5a2424', lip:'#35101a', mouth:'#4a0f1c'},
 lips:{up:'#7c2f30', low:'#ad4d45', hi:'#e0897a'},
 mustard:['#bd7a10', '#f4b41f', '#ffd968', '#8a520a', '#40210a'], char:['#1f2338', '#363d59', '#56608a', '#141729', '#0a0c1c'], brass:['#8a5410', '#e6a82e', '#ffe99a', '#3e2208'],
 rim:'#8fd2ff', brow:{w:25, c:'#1c0d14', hi:'#5f3a38', halo:'#985434', lift:23}, lash:.72, glance:.03, sink:-6
};
LOOK.moods = {
 calm:{lower:.1, bi:-3, bo:5, arch:.6, arm:0}, happy:{open:.8, lower:.55, bi:2, bo:9, by:14, arch:1.1, arm:-5, lean:-2, lift:8, tilt:-5}, worried:{open:1.04, bi:15, bo:-7, by:4, arch:.3, arm:3},
 determined:{open:.84, lower:.22, bi:-17, bo:11, by:-6, arch:.2, arm:-3}, surprised:{open:1.1, lower:0, iris:.86, by:18, bi:4, bo:6, arch:1.1, arm:4}, sad:{open:.7, bi:16, bo:-10, arch:.3, arm:3}
};
LOOK.geo = {near:{x:392, y:462, w:77, h:57, s:-1}, far:{x:560, y:462, w:65, h:56, s:1}, tiltEye:5, mouth:{x:478, y:628},
 face:[[310, 290], [298, 370], [296, 450], [300, 520], [310, 580], [330, 636], [374, 686], [436, 716], [498, 713], [550, 680], [590, 626], [611, 558], [622, 488], [626, 436], [614, 398], [622, 350], [622, 280], [560, 200], [420, 190], [330, 220]],
 // Curls are balls: [x, y, radius, turn of the spiral]. behind = drawn before the ear, front = over the face, rear = the back of the head for the figure.
 behind:[[228, 300, 38, 0], [200, 346, 36, 1.2], [222, 392, 40, 2.4], [206, 438, 33, .5], [234, 474, 33, 1.7], [222, 512, 26, 3], [254, 526, 24, 4]],
 front:[[262, 270, 36, 4.4], [258, 338, 37, 2], [288, 306, 37, .4], [294, 358, 28, 3.4], [270, 390, 24, 5], [336, 300, 32, 1.1], [330, 340, 22, 5.4], [372, 326, 25, 2.6], [412, 324, 23, .2], [446, 336, 19, 3.8], [540, 326, 21, 1.6], [574, 322, 23, 4.2], [610, 304, 25, .8]], side:[[640, 274, 32, 3], [662, 312, 32, 1], [648, 350, 27, 2.6], [660, 384, 21, 4], [640, 408, 15, .4]],
 rear:[[300, 330, 46], [380, 340, 48], [460, 344, 48], [540, 340, 48], [620, 330, 46], [270, 400, 44], [340, 414, 48], [420, 420, 50], [500, 420, 50], [580, 414, 48], [650, 400, 44], [300, 480, 42], [380, 494, 46], [460, 500, 46], [540, 494, 46], [610, 480, 42], [350, 556, 36], [420, 568, 38], [490, 568, 38], [560, 556, 36]]};
const curls = (P, list, H, look, side) => {
 const mass = (d, c) => list.map(([x, y, r]) => P.oval(x, y, r+d, r+d, c)).join(''), spiral = (x, y, r, a0, r0, r1, turns) => Array.from({length:9}, (_, i) => { const k = i/8, a = a0+k*turns*Math.PI*2, q = lerp(r0, r1, k)*r; return [x+Math.cos(a)*q, y+Math.sin(a)*q]; });
 return mass(3, H.line)+mass(-2.5, H.shade)+list.map(([x, y, r, t]) => P.oval(x-r*.12, y-r*.14, r*.8, r*.78, H.base)
  +ink(spiral(x, y, r, t, .86, .1, 1.35), r*.13, H.line, {a:.3, b:.3, ta:.3, tb:.3})
  +ink(spiral(x-r*.03, y-r*.05, r, 3.35, .7, .7, .3), r*.2, H.lift, {a:.05, b:.05, ta:.45, tb:.45})+ink(spiral(x-r*.03, y-r*.05, r, 3.7, .7, .7, .17), r*.11, H.sheen, {a:.05, b:.05, ta:.45, tb:.45, op:.9})
  +ink(spiral(x, y, r, 3.6, .36, .34, .26), r*.12, H.lift, {a:.05, b:.05, ta:.4, tb:.4, op:.9})
  +(side ? ink(spiral(x, y, r, -.95, .92, .92, .28), 4.6, look.rim, {a:.02, b:.02, ta:.5, tb:.5, op:.9}) : '')).join('');
};
const eyes = (P, look, m) => { const g = look.geo, t = g.tiltEye, one = (e, r) => `<g transform="rotate(${r} ${e.x} ${e.y})">${eye(P, e, look, m)}</g>`; return P.glow(g.near.x, g.near.y-20, 62, 46, look.skin.shade, .6)+P.glow(g.far.x, g.far.y-20, 50, 44, look.skin.shade, .6)+one(g.near, t)+one(g.far, -t); };
// Full lips with their own colours. Closed moods bend one shape; the loud ones open right up.
const mouth = (P, look, m) => {
 const {x, y} = look.geo.mouth, L = look.line, C = look.lips, S = look.skin, k = m.mouth, out = [], a = (u, v, c) => [x+u*(u > 0 ? .9 : 1), y+v, c];
 const hole = (top, bot, {teeth=0, ty=40, tw=40, low=0}) => {
  const pts = [...top, ...bot], grow = (l, d, w=1.1) => l.map(([u, v, c]) => [x+(u-x)*w, v+d, c]);
  const ring = [...grow(top, -9), ...grow(bot, 12)];
  out.push(P.fill(ring, C.low), P.clip(ring, P.fill([...grow(top, -12), ...[...grow(top, 6)].reverse()], C.up)+ink(shift(bot.slice(1, -1), -4, 6), 5, C.hi, {a:.05, b:.05, op:.95})), outline(ring, 4, L.lip, {press:.8}), P.fill(pts, L.mouth),
   P.clip(pts, P.oval(x+2, y+ty, tw, 24, '#d9555c')+P.oval(x-6, y+ty-8, tw*.55, 8, '#ff9a90', {op:.8})+(teeth ? P.fill([...top.map(p => [p[0], p[1]-8, p[2]]), ...[...top].reverse().map(p => [p[0], p[1]+teeth, p[2]])], '#fffaf0')+P.fill([...top.map(p => [p[0], p[1]-8, p[2]]), ...[...top].reverse().map(p => [p[0], p[1]+4, p[2]])], '#c9a9b4', .7) : '')+(low ? P.fill([...bot.map(p => [p[0], p[1]+8, p[2]]), ...[...bot].reverse().map(p => [p[0], p[1]-low, p[2]])], '#f1dfd8') : '')), outline(pts, 4.4, L.lip));
 };
 if (k === 'grin') { hole([a(-66, -34, 1), a(-32, -22), a(4, -19), a(36, -24), a(68, -38, 1)], [a(62, 4), a(38, 38), a(2, 52), a(-36, 38), a(-58, 4)], {teeth:22, ty:46, tw:38}); out.push(ink([a(-86, -44), a(-78, -34), a(-73, -20)], 5, S.deep, {a:.1, b:.1, op:.9}), ink([a(80, -48), a(88, -38), a(88, -22)], 4.4, S.deep, {a:.1, b:.1, op:.9})); }
 else if (k === 'oh') hole([a(-29, -14), a(-14, -32), a(4, -36), a(20, -32), a(33, -14)], [a(34, 6), a(24, 28), a(2, 37), a(-20, 28), a(-30, 6)], {teeth:0, ty:34, tw:26});
 else if (k === 'talk') { const t = .3+m.talk*.7; hole([a(-42, -8, 1), a(-16, -8), a(6, -7), a(24, -9), a(44, -11, 1)], [a(38, 8*t), a(22, 20*t), a(2, 25*t), a(-20, 20*t), a(-36, 8*t)], {teeth:8, ty:26*t, tw:22}); }
 else {
  // c: how far the near and far corners lift. w: half width. f: fullness.
  const {c, d, w, f, wave=0} = {calm:{c:17, d:17, w:50, f:1}, smirk:{c:4, d:20, w:46, f:1}, firm:{c:-1, d:11, w:45, f:.8}, wobble:{c:-8, d:-5, w:38, f:.95, wave:4}, down:{c:-12, d:-10, w:38, f:1.05}, flat:{c:0, d:2, w:36, f:1}}[k] || {c:6, d:8, w:44, f:1};
  const line = [a(-w, -c), a(-w*.5, 1+wave), a(-2, 2-wave), a(w*.5, 0+wave), a(w, -d)], up = [a(-w, -c, 1), a(-w*.52, -11*f), a(-w*.12, -16*f), a(3, -12*f), a(w*.22, -16*f), a(w*.6, -11*f), a(w, -d, 1), ...[...line].reverse().slice(1, -1)], low = [...line.map((p, i) => i%4 ? p : [p[0], p[1], 1]), a(w*.55, 14*f), a(3, 20*f), a(-w*.5, 14*f)];
  out.push(P.fill(low, C.low), P.clip(low, P.oval(x-7, y+9*f, 17, 4.6*f, C.hi, {op:.95})), P.fill(up, C.up), ink([a(-w*.5, -10*f), a(-w*.12, -15*f), a(3, -11*f)], 2.4, C.hi, {a:.1, b:.1, op:.55}), ink(line, 6, L.lip, {a:.5, b:.5, ta:.3, tb:.3}), ink([a(-w*.4, 17*f), a(3, 23*f), a(w*.42, 17*f)], 3.6, L.soft, {a:.05, b:.05, op:.9}),
   ink([a(-w-5, -c-6), a(-w, -c), a(-w+1, -c+7)], 4, L.lip, {a:.1, b:.1}), ink([a(w+4, -d-7), a(w, -d), a(w+1, -d+7)], 4, L.lip, {a:.1, b:.1}));
 }
 return out.join('');
};
export const acting = (P, look, m) => ({mouth:mouth(P, look, m), eyes:eyes(P, look, m), brows:brow(P, look.geo.near, look, m)+brow(P, look.geo.far, look, m)});
const nose = (P, look) => {
 const S = look.skin, L = look.line, side = [[506, 440], [514, 490], [522, 522], [534, 546], [528, 562], [508, 566], [488, 570], [494, 556], [502, 540], [500, 510], [496, 470]];
 return P.fill(side, S.shade, .9)+P.glow(484, 500, 13, 60, S.glint, .75)+P.glow(484, 545, 26, 18, S.glint, .8)+P.oval(478, 540, 8, 5.4, '#ffe2c0', {r:-24, op:.95})
  +ink([[458, 536], [449, 550], [455, 564], [468, 564]], 5, L.skin, {a:.05, b:.3, ta:.5, tb:.3})+ink([[466, 562], [478, 568], [488, 574], [500, 570], [510, 564]], 5, L.skin, {a:.25, b:.25})+ink([[508, 565], [526, 566], [536, 554], [531, 540]], 5, L.skin, {a:.3, b:.05, ta:.3, tb:.6})+ink([[504, 446], [510, 474], [515, 500]], 3.4, L.soft, {a:.05, b:.05, op:.9});
};
const wheel = (P, x, y, r, G) => { const pt = (t, q) => [x+Math.cos(t)*q*r, y+Math.sin(t)*q*r]; return P.oval(x+3, y+5, r*1.08, r*1.08, '#0a0c1c', {op:.6})+P.oval(x, y, r*1.08, r*1.08, G[3])+P.oval(x, y, r*.97, r*.97, P.lin(x-r, y-r, x+r*.8, y+r, [0, G[2]], [.42, G[1]], [1, G[0]]))+P.oval(x, y, r*.72, r*.72, G[3])+P.oval(x, y, r*.67, r*.67, '#1f2338')+Array.from({length:8}, (_, i) => ink([pt(i*Math.PI/4+.2, .16), pt(i*Math.PI/4+.2, .74)], r*.15, i > 3 && i < 7 ? G[2] : G[1], {a:1, b:1})).join('')+P.oval(x, y, r*.27, r*.27, G[3])+P.oval(x, y, r*.21, r*.21, G[1])+P.oval(x-r*.06, y-r*.07, r*.08, r*.07, G[2]); };
// A soft cap, pushed a little back: the top slumps behind him and the peak leaves the forehead clear.
const cap = (P, look) => {
 const C = look.char, M = look.mustard, crown = [[284, 226, 1], [254, 214], [228, 182], [226, 146], [256, 116], [326, 96], [410, 94], [480, 86], [570, 90], [644, 110], [680, 142], [678, 176], [652, 212, 1], [560, 238], [460, 244], [350, 238]], band = [[280, 216, 1], [350, 234], [460, 242], [560, 236], [656, 208, 1], [656, 246, 1], [560, 273], [460, 280], [350, 273], [282, 256, 1]], peak = [[330, 268, 1], [390, 278], [470, 281], [560, 272], [644, 247, 1], [626, 290], [566, 315], [488, 324], [412, 316], [354, 294]];
 return '<g transform="rotate(-5 460 230)">'+P.fill(shift(peak, 2, 16), look.hair.deep, .6)+P.fill(crown, C[1])+P.clip(crown, [P.fill([[210, 130], [300, 90], [480, 76], [560, 84], [440, 112], [330, 140], [270, 172], [252, 206], [220, 200]], C[2]), P.fill([[700, 90], [650, 132], [626, 164], [560, 184], [470, 192], [370, 188], [300, 178], [262, 176], [270, 260], [720, 260]], C[0], .8), P.glow(370, 126, 110, 26, C[2], .7),
   // The top is a soft disc; the welt round it carries the mustard piping.
   ink([[226, 164], [274, 182], [370, 192], [470, 194], [580, 180], [684, 148]], 9, C[4], {a:1, b:1}), ink([[226, 161], [274, 179], [370, 189], [470, 191], [580, 177], [684, 145]], 5, M[1], {a:1, b:1}),
   ink([[330, 100], [344, 128], [336, 156]], 5, C[3], {a:.2, b:.05, op:.8}), ink([[560, 92], [580, 116], [574, 146]], 5, C[3], {a:.2, b:.05, op:.8}), ink([[322, 190], [326, 212], [334, 232]], 4.6, C[3], {a:.3, b:.1}), ink([[620, 174], [622, 196], [616, 220]], 4.6, C[3], {a:.3, b:.1}), rim(crown, 9, look.rim, {dir:[1, -.3], pow:1.8, op:.95})].join(''))+outline(crown, 6.5, C[4])
  +P.fill(band, C[3])+P.clip(band, P.fill(shift(band, -8, -8), '#262b45')+P.fill([[284, 220], [330, 230], [380, 238], [380, 276], [330, 270], [284, 256]], C[1], .7)+ink([[278, 248], [350, 266], [460, 273], [560, 266], [660, 239]], 4.2, M[1], {a:1, b:1})+rim(band, 8, look.rim, {dir:[1, 0], op:.9}))+outline(band, 6, C[4])
  +P.fill(peak, '#10121f')+P.clip(peak, P.fill([[334, 266], [400, 286], [480, 291], [570, 281], [648, 254], [600, 286], [540, 300], [470, 306], [400, 298]], '#3a4266')+P.fill([[360, 282], [410, 293], [470, 298], [470, 304], [410, 301], [370, 291]], '#aebbe8')+rim(peak, 7, look.rim, {dir:[.7, .7], pow:2, op:.8}))+outline(peak, 6, C[4])+wheel(P, 488, 212, 41, look.brass)+'</g>';
};
export function head(P, look, m) {
 const S = look.skin, H = look.hair, L = look.line, g = look.geo, a = acting(P, look, m), face = g.face;
 const back = curls(P, g.behind, {...H, base:H.shade, shade:H.deep, lift:H.base, sheen:H.lift}, look);
 const earP = [[312, 424], [286, 404], [254, 404], [236, 428], [236, 466], [252, 506], [276, 532], [308, 520]], ear = P.cel(earP, [S.shade, S.base, S.hi], {by:[-9, -9], hiBy:[-32, -20], line:L.skin, w:5.6})+ink([[290, 426], [266, 422], [252, 440], [257, 470], [272, 492]], 4.6, S.deep, {a:.1, b:.2})+ink([[294, 452], [278, 456], [276, 472], [286, 484]], 4.2, S.deep, {a:.1, b:.2, op:.9});
 const f = P.fill(face, S.base)+P.clip(face, [
  P.fill([[290, 380], [340, 390], [380, 420], [440, 430], [470, 470], [454, 540], [424, 590], [402, 668], [352, 656], [290, 560]], S.hi, .55), P.glow(350, 516, 84, 54, S.glint, .75), P.glow(440, 404, 90, 30, S.glint, .5), P.glow(436, 684, 44, 20, S.glint, .7),
  P.fill([[660, 380], [612, 396], [610, 440], [606, 488], [594, 548], [572, 608], [536, 658], [484, 690], [390, 702, 1], [460, 740], [660, 680]], S.warm, .75), P.fill([[660, 380], [618, 398], [618, 440], [615, 490], [604, 552], [584, 614], [546, 668], [488, 702], [408, 712, 1], [460, 740], [660, 680]], S.shade, .95),
  P.fill([[270, 400], [306, 410], [310, 460], [306, 520], [315, 580], [346, 644, 1], [290, 630], [270, 500]], S.shade, .8),
  P.glow(350, 540, 62, 36, S.blush, .18+.32*m.blush), P.glow(588, 536, 40, 34, S.blush, .18+.32*m.blush),
  // Shade under the peak and the curls.
  P.fill([[270, 260], [270, 430], [304, 414], [330, 384], [372, 372], [414, 368], [450, 374], [492, 366], [540, 368], [584, 362], [632, 346], [660, 260]], S.shade), P.fill([[270, 260], [280, 410], [320, 376], [372, 360], [414, 356], [450, 362], [492, 352], [540, 354], [584, 350], [630, 334], [660, 260]], S.deep, .55),
  // Bounce from the yellow overalls, and the sky on the far cheek.
  P.glow(466, 722, 90, 26, '#e08a2c', .55), rim(face, 11, look.rim, {dir:[1, .15], pow:2.4, op:.95})].join(''))+outline(face, 5.4, L.skin);
 const drop = [[634, 440, 1], [646, 466], [642, 484], [628, 488], [616, 476], [620, 458]], sweat = m.sweat ? P.g('sweat', P.fill(drop, '#bfeaff')+P.oval(626, 476, 4, 6, '#fff')+outline(drop, 3.6, '#3f7fae')) : '';
 return [back, [curls(P, g.side, H, look, 1), ear, f, nose(P, look), P.g('mouth', a.mouth), P.g('eyes', a.eyes), curls(P, g.front, H, look), cap(P, look), P.g('brows', a.brows), sweat].join('')];
}
// ---- the watch ----
const watch = (P, x, y, r, look) => {
 const G = look.brass, o = (q, c) => P.oval(x, y, r*q, r*q, c), hand = (t, q, w) => ink([[x-Math.sin(t)*r*.1, y+Math.cos(t)*r*.1], [x+Math.sin(t)*r*q, y-Math.cos(t)*r*q]], w, '#1c1730', {a:.8, b:.4});
 return P.cel([[x-10, y-r*1.02, 1], [x-12, y-r*1.2], [x+12, y-r*1.2], [x+10, y-r*1.02, 1]], G, {by:[-3, -2], hiBy:[-9, -4], line:G[3], w:4.6})+`<circle cx="${x}" cy="${y-r*1.36}" r="${r*.2}" fill="none" stroke="${G[3]}" stroke-width="11"/><circle cx="${x}" cy="${y-r*1.36}" r="${r*.2}" fill="none" stroke="${G[1]}" stroke-width="5"/>`
  +o(1.07, G[3])+o(.99, P.lin(x-r, y-r, x+r*.8, y+r, [0, G[2]], [.4, G[1]], [1, G[0]]))+o(.8, G[3])+o(.75, P.lin(x-r*.5, y-r, x+r*.5, y+r, [0, '#ffffff'], [1, '#efe2cc']))
  +Array.from({length:12}, (_, i) => { const t = i*Math.PI/6; return ink([[x+Math.sin(t)*r*(i%3 ? .6 : .53), y-Math.cos(t)*r*(i%3 ? .6 : .53)], [x+Math.sin(t)*r*.67, y-Math.cos(t)*r*.67]], i%3 ? 3 : 5.4, '#1c1730', {a:1, b:1}); }).join('')+hand(-1.0, .36, 6.4)+hand(.12, .56, 5)+ink([[x+r*.06, y+r*.2], [x-r*.26, y-r*.46]], 2, '#e0402e', {a:1, b:.6})+P.oval(x, y, 4.6, 4.6, '#1c1730')+P.clip([[x-r*.7, y-r*.2], [x-r*.2, y-r*.72], [x+r*.1, y-r*.74], [x-r*.72, y+r*.12]], o(.75, '#ffffff'))+'';
};
const chain = (P, pts, G) => { const n = Math.round(pts.reduce((s, p, i) => i ? s+Math.hypot(p[0]-pts[i-1][0], p[1]-pts[i-1][1]) : 0, 0)/13), q = Array.from({length:n+1}, (_, i) => along(pts, i/n)); return q.map((p, i) => { const a = q[Math.max(0, i-1)], b = q[Math.min(n, i+1)], r = Math.atan2(b[1]-a[1], b[0]-a[0])*180/Math.PI; return i%2 ? P.oval(p[0], p[1], 10, 3.6, G[3], {r})+P.oval(p[0], p[1], 7.6, 1.6, G[1], {r}) : `<g transform="rotate(${r.toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)})">`+P.oval(p[0], p[1], 10.5, 7.6, G[3])+P.oval(p[0], p[1], 8, 5.2, G[1])+P.oval(p[0], p[1]-.4, 4.4, 2.2, G[3])+P.oval(p[0]-2, p[1]-3.6, 3.4, 1.2, G[2])+'</g>'; }).join(''); };
export function draw(P, look, m) {
 const S = look.skin, L = look.line, C = look.char, M = look.mustard, G = look.brass, o = {}, [back, front] = head(P, look, m);
 const bare = p => P.cel(p, [S.shade, S.base, S.hi], {by:[-14, -9], hiBy:[-30, -16], mid:S.warm, line:L.skin, w:6}), cloth = (p, more={}) => P.cel(p, C, {by:[-16, -10], hiBy:[-50, -30], line:C[4], w:6.5, ...more}), fold = (l, w=5) => ink(l, w, C[4], {a:.05, b:.05, op:.8}), tuck = (l, w=14) => ink(l, w, C[0], {a:.05, b:.05});
 const button = (x, y, r=11) => P.oval(x+2, y+4, r+2, r+2, M[4], {op:.5})+P.oval(x, y, r+2.4, r+2.4, G[3])+P.oval(x, y, r, r, P.lin(x-r, y-r, x+r, y+r, [0, G[2]], [.5, G[1]], [1, G[0]]))+P.oval(x, y, r*.5, r*.5, G[0])+P.oval(x-r*.36, y-r*.42, r*.26, r*.2, '#fff8dc');
 // --- far arm ---
 const farA = [[632, 1000], [640, 1110], [650, 1240, 1], [728, 1240, 1], [736, 1110], [726, 1000]], farS = [[566, 766], [636, 780], [694, 830], [724, 920], [738, 1010, 1], [684, 1036], [620, 1018, 1], [614, 940], [598, 860]], farC = [[614, 990], [682, 1012], [742, 984], [750, 1034], [686, 1062], [612, 1040]];
 o.arms = bare(farA)+P.clip(farA, rim(farA, 11, look.rim, {dir:[1, 0], op:.95}))+cloth(farS, {rimC:look.rim, rimW:9, rimDir:[1, -.2], extra:tuck([[612, 930], [650, 934], [694, 906]])+fold([[614, 938], [652, 942], [698, 914]])+tuck([[610, 880], [640, 874], [672, 846]], 11)+fold([[610, 886], [642, 880], [676, 852]], 4)})+cloth(farC, {by:[-8, -12], hiBy:[-40, -26], w:6, rimC:look.rim, rimDir:[1, 0], extra:fold([[616, 1016], [684, 1038], [746, 1010]], 4)});
 // --- shirt ---
 const body = [[398, 752], [312, 774], [254, 832], [268, 930], [290, 1030], [300, 1120], [300, 1240, 1], [622, 1240, 1], [622, 1120], [628, 1030], [644, 930], [660, 832], [606, 774], [540, 752]];
 o.body = P.fill(body, C[0])+P.clip(body, [P.fill(shift(body, -22, -6), C[1]), P.fill([[290, 800], [340, 790], [380, 850], [360, 930], [300, 960]], C[2], .55), P.fill([[380, 740], [400, 800], [470, 850], [546, 800], [570, 740]], C[4], .5), ink([[472, 830], [473, 960]], 4.6, C[4], {a:1, b:1}), ink([[494, 836], [495, 960]], 2.4, C[2], {a:1, b:1, op:.7})].join(''))+outline(body, 6.5, C[4])+button(484, 884, 7.5)+button(484, 924, 7.5);
 // --- overalls ---
 const strap = p => P.fill(shift(p, 8, 10), C[4], .5)+P.cel(p, M, {by:[-7, -2], hiBy:[-26, -2], line:M[4], w:5.6}), stitch = l => ink(l, 2.6, M[3], {a:.9, b:.9, op:.8});
 const bib = [[342, 948, 1], [470, 958], [598, 944, 1], [602, 1006], [614, 1056], [626, 1116], [630, 1250, 1], [294, 1250, 1], [298, 1116], [314, 1060], [336, 1006]], pocket = [[396, 1040, 1], [476, 1046], [560, 1038, 1], [562, 1120], [548, 1160, 1], [478, 1174], [408, 1162, 1], [396, 1120]];
 o.body += strap([[306, 772, 1], [356, 758, 1], [400, 980, 1], [350, 984, 1]])+stitch([[315, 778], [359, 976]])+stitch([[346, 768], [390, 972]])+strap([[590, 758, 1], [638, 774, 1], [596, 980, 1], [548, 978, 1]])+stitch([[600, 768], [558, 970]])+stitch([[629, 780], [587, 974]])
  +P.fill(shift(bib, -2, -12), C[4], .45)+P.fill(bib, M[0])+P.clip(bib, [P.fill(shift(bib, -22, -5), M[1]), P.fill([[330, 950], [430, 960], [436, 1006], [388, 1024], [364, 1090], [340, 1180], [290, 1190]], M[2], .75), stitch([[336, 964], [470, 974], [606, 960]]), stitch([[588, 950], [592, 1010], [604, 1062], [615, 1118], [619, 1250]]), stitch([[354, 950], [347, 1010], [325, 1064], [309, 1120], [305, 1250]]), ink([[312, 1206], [356, 1184], [392, 1190]], 5, M[3], {a:.05, b:.05, op:.6}), ink([[612, 1096], [592, 1120], [578, 1124]], 5, M[3], {a:.05, b:.05, op:.6}), rim(bib, 7, '#fff0b0', {dir:[1, -.1], op:.6})].join(''))+outline(bib, 6.5, M[4])
  +P.cel(pocket, M, {by:[-10, -6], hiBy:[-70, -30], line:M[4], w:5.4, extra:stitch([[396, 1060], [476, 1066], [560, 1058]])+stitch([[404, 1050], [405, 1120], [416, 1156], [478, 1166], [541, 1152], [553, 1118], [552, 1050]])})+button(374, 966, 13)+button(570, 962, 13);
 // --- near arm, the watch held up beside him ---
 const upper = [[214, 980], [182, 1040], [172, 1090], [186, 1128], [226, 1134], [262, 1100], [280, 1040], [282, 980]], fore = [[108, 948], [118, 1010], [138, 1080], [168, 1128], [208, 1138], [240, 1112], [238, 1060], [212, 1004], [186, 940]];
 const nearS = [[330, 768], [264, 780], [212, 826], [180, 910], [166, 1000, 1], [222, 1032], [288, 1016, 1], [302, 940], [320, 870]], nearC = [[162, 974], [224, 1006], [290, 990], [294, 1038], [226, 1058], [156, 1026]];
 const W = [126, 868], palm = [[70, 862], [66, 910], [84, 952], [120, 976], [168, 972], [196, 936], [198, 890], [170, 840], [100, 830]], finger = (px, py, r, l) => { const q = [[-16, -13], [l-10, -14], [l, -2], [l-8, 12], [-16, 13]].map(p => [px+p[0], py+p[1]]); return P.cel(turn(q, px, py, r), [S.shade, S.base, S.hi], {by:[-3, -5], hiBy:[-6, -9], line:L.skin, w:5})+P.oval(...turn([[px+l-12, py-2]], px, py, r)[0].slice(0, 2), 6.5, 5, S.glint, {r:r*57, op:.75}); };
 const thumb = [[204, 956], [214, 920], [206, 888], [188, 868], [170, 872], [166, 892], [178, 914], [170, 944]];
 const inv = -(m.arm || 0)*Math.PI/180, end = turn([[424, 1042]], 262, 770, inv)[0], from = [W[0], W[1]-62*1.52];
 o.near = bare(upper)+cloth(nearS, {extra:tuck([[290, 930], [250, 940], [206, 916]])+fold([[288, 938], [250, 948], [204, 926]])+tuck([[300, 880], [270, 872], [244, 846]], 11)+fold([[300, 886], [268, 880], [240, 854]], 4)})+cloth(nearC, {by:[-8, -12], hiBy:[-34, -26], w:6, extra:fold([[160, 1000], [226, 1032], [292, 1014]], 4)})
  +P.fill(shift(fore, 12, 8), C[4], .35)+bare(fore)+ink([[196, 1088], [208, 1096], [222, 1090]], 4, S.deep, {a:.05, b:.1})+bare(palm)+watch(P, ...W, 62, look)+finger(66, 834, .1, 34)+finger(60, 862, 0, 36)+finger(62, 890, -.12, 35)+finger(72, 916, -.3, 32)+bare(thumb)+P.oval(180, 884, 7, 5, S.glint, {r:30, op:.75})
  +chain(P, [from, [186, from[1]+6], [232, 850], [276, 950], [336, 1030], end.slice(0, 2)], G);
 // --- neck and a collar done up to the top ---
 const neck = [[398, 620], [394, 716], [384, 782], [470, 824], [560, 782], [552, 716], [554, 620]];
 o.neck = P.fill(neck, S.base)+P.clip(neck, P.fill([[386, 600], [396, 716], [436, 754], [500, 764], [566, 744], [566, 600]], S.shade)+P.fill([[386, 600], [404, 696], [454, 730], [520, 724], [566, 690], [566, 600]], S.deep, .7)+rim(neck, 8, look.rim, {dir:[1, 0], op:.85}))+outline(neck, 5, L.skin);
 const col = p => P.fill(shift(p, 5, 10), C[4], .5)+P.cel(p, [C[0], C[1], C[2]], {by:[-6, -8], hiBy:[-14, -22], line:C[4], w:6});
 o.scarf = col([[392, 730], [368, 756], [364, 794], [394, 860, 1], [438, 842], [482, 826, 1], [436, 798], [406, 766]])+col([[558, 730], [580, 756], [586, 792], [566, 856, 1], [524, 842], [482, 826, 1], [526, 796], [548, 766]])+button(482, 842, 7.5);
 return {tail:'', back, arms:o.arms, body:o.body, sleeves:'', neck:o.neck, near:o.near, scarf:o.scarf, head:front};
}

// ---- for whoever builds the island figure: everything above in words. Widths are relative to the trainer. ----
LOOK.spec = {
 size:{tall:1.18, shoulders:1, waist:.9, head:.96, note:'Lean and upright, the tallest of the young ones: long face, long neck, straight sides from chest to hip. No belly.'},
 hair:{
  front:'A fringe of small ball curls along the hairline, all of it showing below the peak of the cap (geo.front, the last seven).',
  sides:'Bigger balls packed from the temple to behind the ear, down to the level of the nose (geo.front and geo.behind on the near side, geo.side on the far side). The ear shows.',
  back:'geo.rear, seen from behind: twenty balls from under the cap to the nape, larger in the middle, smaller at the bottom, no gaps.',
  curl:'Every curl is [x, y, radius, turn]. Draw or model it as a ball: dark line round the whole cluster only, one spiral groove, one short warm glint at the upper left. Nothing is spiky.', colours:'LOOK.hair, near-black brown with copper lights.'},
 cap:'LOOK.char. Soft railway cap, pushed back a little and tilted 5 degrees: a slumped round top slightly wider than the band, one thin mustard line round the top and one along the band, a short glossy black peak, and the brass wheel badge (eight spokes, radius 41 units) at the front between top and band. Total height about 190 units, a quarter of the head with the cap on. No goggles.',
 skin:'LOOK.skin. Shade is red-brown (#6d3029), the turn into shade is orange (#b9552e), light is gold (#c47a48, then #eaa468 on cheekbone, nose, chin and knuckles), edge light is sky blue (LOOK.rim). Do not darken it with black or navy: it goes grey.',
 clothes:{
  shirt:'LOOK.char. Work shirt buttoned to the top, pointed collar, small brass buttons down the front, sleeves neatly turned up above the elbow, bare forearms.',
  overalls:'LOOK.mustard. Bib from mid chest, straight sides, two straps over the shoulders with a big brass button each, square chest pocket, double stitching 10 units inside the edges. Straight legs with one turn-up.',
  watch:'Brass pocket watch, white face, ring and crown on top, held up beside the shoulder in the near hand; its chain hangs in a curve to the top of the bib pocket. On the figure it can sit in the pocket with the chain showing.',
  legs:'Not in the portrait. Suggest black boots with mustard laces (LOOK.char, LOOK.mustard).', back:'The straps cross between the shoulder blades and button to a high waist.'}
};
