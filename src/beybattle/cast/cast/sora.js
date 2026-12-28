// Gus (id sora), the kite and Bey maker, about 65. Broad square head, big nose, silver beard, goggles that are always on his head.
// His head, beard, goggles, apron and kite are all in this file; only the eye, the pen and the fist are shared.
import {eye} from '../face.js';
import {shape, lock} from '../hair.js';
import {grip} from '../kit.js';
import {ink, lerp, outline, rim, shift, turn} from '../pen.js';
export const LOOK = {
 skin:{base:'#f0b08a', hi:'#ffd3b0', shade:'#d08263', deep:'#a5523c', warm:'#ec9672', blush:'#e8604a'},
 hair:{deep:'#6d7398', shade:'#a3abca', base:'#d3d9ec', lift:'#f1f5ff', sheen:'#ffffff', line:'#34355a', root:'#b9c1db'},
 eye:{white:'#fffaf2', ring:'#1b2c44', top:'#234a6e', mid:'#3f7fa8', low:'#6fb2cf', glow:'#b8e6ee', spark:'#e8fbff', pupil:'#0c1522'},
 line:{lash:'#33202c', lid:'#a5523c', skin:'#74302a', soft:'#b9654c', lip:'#7a2f2c', mouth:'#5a1524'},
 cream:['#c9ab84', '#f6e6c6', '#fffaea', '#9a7a58', '#4a3024'], apron:['#5c3016', '#935228', '#c27c42', '#3f1e0c', '#2a1208'], brass:['#8a5410', '#e0a02c', '#ffe594', '#3e2208'],
 rim:'#a8ecff', kick:'#ffffff', lash:.62, glance:.03, sink:22
};
LOOK.moods = {
 calm:{arc:0, lower:.26, slant:-.18, open:.95, bi:5, bo:-3, by:1}, happy:{arc:1, open:.8, lower:.5, slant:-.2, by:8, bi:5, bo:0, arm:-3, lean:-1.2, lift:5}, worried:{slant:-.3, open:1, lower:.05, bi:17, bo:-9, by:7, arm:3},
 determined:{open:.9, lower:.34, slant:.06, bi:-10, bo:5, by:-4, blush:.5, arm:-4}, surprised:{open:1.14, lower:-.08, slant:-.05, by:20, bi:3, bo:2, iris:.86, arm:2}, sad:{open:.66, lower:.1, slant:-.34, bi:16, bo:-13, by:0, arm:3}
};
LOOK.geo = {near:{x:386, y:404, w:66, h:54, s:-1}, far:{x:556, y:404, w:57, h:53, s:1},
 face:[[292, 270], [274, 340], [268, 420], [270, 500], [284, 570], [318, 626], [384, 656], [470, 664], [548, 650], [604, 610], [636, 552], [652, 490], [656, 434], [644, 392], [650, 340], [640, 260], [570, 180], [430, 160], [330, 190]],
 mane:[[298, 424, 1], [292, 372], [298, 322], [322, 286], [366, 266], [426, 270, 1], [474, 256], [536, 256], [592, 276], [624, 314], [637, 356], [638, 418, 1], [678, 372], [696, 290], [688, 206], [648, 132], [576, 84], [480, 62], [380, 64], [290, 92], [222, 146], [186, 220], [184, 310], [214, 400]]};
// The back of the head as seen from behind: combed down from the crown to the collar, the ends kicking out on both sides like the front.
LOOK.geo.rear = [
 {a:[[640, 260], [716, 226], [776, 220], [826, 178]], b:[[600, 380], [690, 372], [772, 312], [826, 178]]}, {a:[[260, 260], [184, 226], [124, 220], [74, 178]], b:[[300, 380], [210, 372], [128, 312], [74, 178]]},
 {a:[[650, 360], [720, 352], [782, 360], [838, 318]], b:[[600, 470], [690, 480], [778, 440], [838, 318]]}, {a:[[250, 360], [180, 352], [118, 360], [62, 318]], b:[[300, 470], [210, 480], [122, 440], [62, 318]]},
 {a:[[620, 440], [690, 480], [736, 502], [800, 494]], b:[[540, 520], [620, 566], [712, 580], [800, 494]]}, {a:[[280, 440], [210, 480], [164, 502], [100, 494]], b:[[360, 520], [280, 566], [188, 580], [100, 494]]},
 {a:[[560, 120], [650, 300], [640, 450], [560, 604]], b:[[440, 140], [470, 300], [500, 460], [560, 604]]}, {a:[[340, 120], [250, 300], [260, 450], [350, 612]], b:[[470, 140], [440, 300], [410, 460], [350, 612]]}, {a:[[400, 90], [370, 300], [390, 470], [452, 632]], b:[[520, 90], [540, 300], [520, 470], [452, 632]]}];
// Edges run from root to tip, as in every head: a = outer (upper), b = inner (lower). Everything is combed straight back off the forehead,
// so from the front the far side is one smooth curve and the loose ends all fly out behind, tips turned up.
LOOK.geo.behind = [
 {a:[[240, 400], [190, 440], [150, 464], [92, 456]], b:[[300, 460], [240, 512], [160, 520], [92, 456]], sheen:0, strands:[[.5, .3, .8]], z:-.5},
 {a:[[270, 480], [222, 520], [190, 548], [134, 552]], b:[[330, 520], [280, 584], [204, 604], [134, 552]], sheen:0, strands:[[.5, .3, .8]], z:-.45}];
LOOK.geo.front = [
 {a:[[600, 96], [650, 70], [690, 66], [728, 82]], b:[[674, 178], [690, 126], [706, 98], [728, 82]], sheen:0, strands:[], rim:[1, -.4], root0:.3, over:0},
 {a:[[670, 250], [706, 240], [734, 246], [764, 270]], b:[[668, 370], [704, 330], [734, 290], [764, 270]], sheen:0, strands:[[.5, .3, .8]], rim:[1, -.3], root0:.4, over:0},
 {a:[[670, 200], [612, 74], [476, 22], [300, 4]], b:[[438, 268], [404, 184], [332, 118], [300, 4]], sheen:[.34, .5], strands:[[.16, .06, .8], [.34, .02, .85], [.52, .05, .7], [.7, .1, .85]], back:[-.4, -1], root0:.36, over:0},
 {a:[[430, 160], [340, 84], [244, 82], [146, 42]], b:[[330, 278], [280, 224], [184, 172], [146, 42]], sheen:[.34, .5], strands:[[.3, .1, .85], [.62, .16, .8]], back:[-.6, -1], root0:.3, root:.9, over:0},
 {a:[[336, 210], [262, 180], [180, 196], [82, 158]], b:[[290, 366], [240, 330], [138, 288], [82, 158]], sheen:[.36, .52], strands:[[.35, .1, .8], [.66, .15, .8]], back:[-.6, -1], root0:.3, over:1},
 {a:[[300, 300], [236, 292], [162, 316], [70, 284]], b:[[290, 424], [232, 420], [136, 400], [70, 284]], sheen:[.4, .54], strands:[[.35, .15, .85], [.68, .2, .8]], back:[-.6, -1], root0:.3, over:1}];
const B = LOOK.beard = [[292, 398, 1], [272, 470], [266, 540], [240, 604, 1], [280, 602, 1], [282, 650], [304, 698, 1], [344, 682, 1], [364, 722], [402, 750, 1], [432, 720, 1], [464, 740], [508, 754, 1], [526, 720, 1], [560, 720], [602, 704, 1], [604, 674, 1], [632, 662], [660, 634, 1], [654, 608, 1], [670, 590], [684, 558, 1], [664, 510], [664, 460], [662, 404], [638, 396, 1], [637, 460], [624, 506], [594, 532], [540, 530], [470, 516], [400, 530], [346, 534], [312, 500], [300, 450]];
// A brow like a small brush: the shared numbers move it, the tufts are his.
const bushy = (P, {x, y, w, h, s}, look, m) => {
 const o = s < 0 ? m.near : m.far, bi = m.bi+(o?.bi || 0), bo = m.bo+(o?.bo || 0), by = m.by+(o?.by || 0), H = look.hair, at = (u, v, c) => { const k = (u+.6)/1.3, mid = lerp(bi, bo, k)+Math.sin(k*Math.PI)*9*m.arch; return [x+s*u*w, y-h*.5-24-by*1.1-mid-v, c]; };
 const p = [at(-.6, -13), at(-.76, 0), at(-.56, 13), at(-.2, 17), at(.12, 23, 1), at(.16, 15), at(.4, 14), at(.72, 17, 1), at(.7, 7), at(.86, 0), at(1.06, -5, 1), at(.74, -13), at(.3, -14), at(-.2, -16)];
 return P.fill(shift(p, 2, 9), look.skin.shade, .6)+P.cel(p, [H.shade, H.base, H.lift], {by:[-3, -7], hiBy:[-6, -13], line:H.line, w:4.4})+[[-.4, -6, -.2, 9], [0, -6, .22, 9], [.4, -6, .62, 5]].map(([a, b, c, d]) => ink([at(a, b), at(c, d)], 2.6, H.line, {a:.7, b:.1, op:.7})).join('');
};
// The mouth sits in a small bare patch, half hidden by the moustache, which swings with the mood.
const tacheLift = {grin:15, calm:5, firm:-1, oh:9, wobble:-7, down:-15, talk:4, flat:0, smirk:9};
const lips = (P, look, m) => {
 const S = look.skin, L = look.line, H = look.hair, x = 474, y = 598, k = m.mouth, up = tacheLift[k] ?? 0, out = [], a = (u, v, c) => [x+u*(u > 0 ? .9 : 1), y+v, c];
 const hole = (pts, teeth, ty) => { out.push(P.fill(pts, L.mouth), P.clip(pts, P.oval(x+2, ty, 36, 20, '#e8686a')+P.oval(x-4, ty-5, 18, 7, '#ff9a96', {op:.8})+(teeth ? P.fill([a(-80, -40, 1), a(80, -40, 1), a(80, teeth-4, 1), a(0, teeth+3), a(-80, teeth-4, 1)], '#fffaf0') : '')), outline(pts, 5, L.lip)); };
 if (k === 'grin') { hole([a(-64, -26, 1), a(0, -20), a(66, -28, 1), a(56, 12), a(30, 38), a(0, 44), a(-32, 37), a(-56, 12)], 4, y+42); out.push(ink([a(-26, 57), a(2, 61), a(28, 56)], 4, H.line, {a:.1, b:.1, op:.6})); }
 else if (k === 'oh') { hole([a(0, -24), a(24, -10), a(28, 14), a(16, 36), a(-4, 41), a(-22, 33), a(-29, 12), a(-22, -10)], 0, y+38); }
 else if (k === 'talk') { const t = .35+m.talk*.65; hole([a(-42, -20, 1), a(0, -16), a(42, -20, 1), a(30, 14*t), a(0, 26*t), a(-30, 14*t)], 0, y+26*t); }
 else {
  const patch = [a(-56, -24), a(0, -18), a(58, -24), a(50, 4), a(24, 20), a(0, 24), a(-26, 19), a(-49, 4)], bend = {calm:[-7, 10, 4], firm:[0, 2, 0], wobble:[7, -1, 0], down:[9, -3, 0], flat:[2, 2, 0], smirk:[-2, 8, 0]}[k] || [0, 8, 0];
  out.push(P.fill(patch, S.shade), P.clip(patch, P.oval(x-3, y+9, 25, 9, '#dd7f6c')+P.oval(x-9, y+7, 11, 3.6, '#f7ab95', {op:.9})), ink(k === 'wobble' ? [a(-36, 5), a(-20, -4), a(-6, 2), a(8, -4), a(22, 1), a(37, 5)] : [a(-44, bend[0]-6), a(-20, bend[1]-3), a(4, bend[1]-1), a(26, bend[1]-5), a(46, bend[0]-8-(k === 'firm' ? 5 : 0))], 6.4, L.lip, {a:.3, b:.3}));
 }
 // Two lobes, root under the nose, tips out over the cheeks.
 const near = [[474, 506, 1], [434, 494], [390, 508], [352, 534-up*.4], [322, 542-up*.8], [290, 536-up*1.3, 1], [304, 574-up], [344, 598-up*.6], [404, 590-up*.2], [450, 566], [474, 544, 1]], far = [[474, 506, 1], [518, 496], [560, 508], [598, 532-up*.4], [626, 538-up*.8], [656, 530-up*1.3, 1], [642, 568-up], [602, 594-up*.6], [544, 586-up*.2], [498, 566], [474, 544, 1]];
 const lobe = (p, s) => P.fill(shift(p, 3, 12), H.deep, .55)+P.cel(p, [H.shade, H.base, H.lift], {by:s < 0 ? [-3, -14] : [-8, -13], hiBy:s < 0 ? [-8, -24] : [-20, -22], line:H.line, w:5.6, rimC:s > 0 && look.rim, rimW:6, extra:(s < 0 ? [[[454, 522], [400, 536], [350, 562-up*.7], [314, 556-up]], [[460, 542], [412, 566], [360, 580-up*.6]]] : [[[494, 522], [546, 534], [598, 558-up*.7], [632, 550-up]], [[490, 542], [534, 562], [584, 576-up*.6]]]).map(l => ink(l, 3.6, H.line, {a:.1, b:.05, op:.6})).join('')});
 return out.join('')+lobe(far, 1)+lobe(near, -1);
};
const eyes = (P, look, m) => {
 const g = look.geo, S = look.skin, L = look.line, smile = Math.max(0, m.lower), feet = (x, y, s) => [[0, -13, 19, -24], [3, -1, 26, -3], [0, 11, 21, 18]].map(([a, b, c, d]) => ink([[x+s*a, y+b], [x+s*lerp(a, c, .5), y+(b+d)/2+1.5], [x+s*(a+(c-a)*(.72+smile*.6)), y+d]], 3.6, S.deep, {a:.6, b:.08, op:.55+smile*.5})).join('');
 const arc = ({x, y, w, h, s}) => { const at = (u, v) => [x+s*u*w, y+4+v*h]; return ink([at(-.56, .2), at(-.36, -.14), at(-.02, -.32), at(.32, -.16), at(.62, .22)], 10, L.lash, {a:.2, b:.12, ta:.4, tb:.4})+ink([at(-.3, -.52), at(.02, -.66), at(.36, -.5)], 3.4, L.lid, {a:.05, b:.1, op:.8}); };
 const bag = e => { const y = e.y+e.h*.5+11-smile*9, w = e.w*.5; return ink([[e.x-w*.95, y-7], [e.x-w*.1, y+3], [e.x+w*.9, y-6]], 3.6, S.deep, {a:.1, b:.1, op:.6}); };
 return P.oval(g.near.x, g.near.y+2, 48, 38, S.shade, {op:.32})+P.oval(g.far.x, g.far.y+2, 40, 36, S.shade, {op:.32})+(m.arc > .5 ? arc(g.near)+arc(g.far) : eye(P, g.near, look, m)+eye(P, g.far, look, m))+bag(g.near)+bag(g.far)+feet(g.near.x-45, g.near.y, -1)+feet(g.far.x+39, g.far.y, 1);
};
export const acting = (P, look, m) => ({mouth:lips(P, look, m), eyes:eyes(P, look, m), brows:bushy(P, look.geo.near, look, m)+bushy(P, look.geo.far, look, m)});
const nose = (P, look) => {
 const S = look.skin, L = look.line, n = [[492, 396], [478, 432], [450, 456], [436, 484], [450, 508], [480, 514], [512, 513], [540, 498], [544, 474], [530, 450], [518, 424], [516, 392]];
 return P.fill(shift([[440, 500], [480, 516], [540, 504], [530, 524], [480, 532], [446, 520]], 0, 0), look.hair.deep, .5)+P.fill(n, S.base)+P.clip(n, P.fill([[512, 380], [516, 424], [524, 452], [528, 478], [514, 498], [484, 506], [450, 500], [470, 530], [560, 520], [560, 380]], S.shade)+P.glow(488, 480, 52, 34, S.blush, .6)+P.glow(476, 466, 36, 24, S.hi, .9)+P.oval(474, 463, 12, 8, '#fff', {r:-24, op:.85})+P.oval(495, 474, 4, 3, '#fff', {op:.6}))
  +ink([[474, 440], [449, 457], [435, 484], [450, 508], [474, 512]], 5.4, L.skin, {a:.05, b:.3, ta:.6, tb:.3})+ink([[466, 505], [480, 516], [514, 515], [542, 499], [546, 474], [530, 449]], 5.4, L.skin, {a:.3, b:.06, ta:.2, tb:.6})+ink([[458, 494], [468, 488], [478, 496]], 4.4, L.skin, {a:.2, b:.1})+ink([[508, 498], [518, 490], [528, 494]], 4.4, L.skin, {a:.2, b:.1})+ink([[518, 430], [513, 404], [518, 384]], 3.6, L.soft, {a:.05, b:.1, op:.8});
};
// Brass goggles, pushed up and forgotten.
const goggles = (P, look, part) => {
 const G = look.brass, A = look.apron, strap = (p, l) => P.cel(p, [A[0], A[1], A[2]], {by:[-2, -7], hiBy:[-4, -20], line:A[4], w:5.5, extra:l.map(q => ink(q, 2.6, '#e0a868', {a:.9, b:.9, op:.8})).join('')});
 const cup = (x, y, rx, ry, r) => { const t = `transform="rotate(${r} ${x} ${y})"`, o = (a, b, c, op) => P.oval(x, y, a, b, c, {op}); return `<g ${t}>`+P.oval(x+6, y+12, rx+3, ry+2, look.hair.deep, {op:.6})+o(rx+3, ry+3, G[3])+o(rx-1, ry-1, P.lin(x-rx, y-ry, x+rx*.7, y+ry, [0, G[2]], [.4, G[1]], [1, G[0]]))+o(rx-13, ry-13, G[3])+o(rx-17, ry-17, P.lin(x-20, y-ry, x+24, y+ry, [0, '#0d5a72'], [.5, '#1b9bb4'], [1, '#8df0ea']))
   +P.oval(x-rx*.3, y-ry*.3, rx*.17, ry*.3, '#ffffff', {r:38, op:.9})+P.oval(x+rx*.28, y+ry*.3, rx*.08, ry*.14, '#ffffff', {r:38, op:.7})+[20, 110, 200, 290].map(d => P.oval(x+Math.cos(d*Math.PI/180)*(rx-7), y+Math.sin(d*Math.PI/180)*(ry-7), 3.4, 3.4, G[3])).join('')+'</g>'; };
 if (part === 'strap') return strap([[356, 160], [296, 172], [236, 208], [180, 270, 1], [196, 316, 1], [250, 254], [304, 222], [356, 212]], [[[350, 170], [298, 182], [242, 217], [188, 280]], [[350, 202], [302, 212], [248, 244], [194, 304]]])+P.clip(look.geo.mane, strap([[596, 166], [648, 180], [712, 226, 1], [712, 280, 1], [650, 230], [596, 216]], [[[600, 176], [648, 190], [704, 232]], [[600, 206], [650, 220], [704, 264]]]));
 return P.cel([[446, 164], [482, 156], [516, 164], [516, 194], [482, 186], [446, 194]], [A[0], A[1], A[2]], {by:[-2, -7], hiBy:[-4, -18], line:A[4], w:5})+cup(558, 188, 58, 60, 6)+cup(400, 190, 68, 63, -5);
};
export function head(P, look, m) {
 const S = look.skin, H = look.hair, L = look.line, g = look.geo, G = P.lin(330, 20, 480, 420, [0, H.lift], [.4, H.base], [1, H.root]), dark = P.lin(200, 360, 260, 600, [0, H.shade], [1, H.deep]), a = acting(P, look, m), face = g.face;
 const back = g.behind.map(l => lock(P, l, {...H, shade:H.deep}, dark).svg+P.clip(shape(l), rim(shape(l), 7, look.kick, {dir:[-1, .2], pow:2, op:.8}))).join('');
 const earP = [[298, 392], [268, 362], [230, 358], [206, 386], [206, 430], [224, 476], [250, 512], [294, 500]], ear = P.cel(earP, [S.shade, S.base, S.hi], {by:[-9, -9], hiBy:[-34, -20], line:L.skin, w:5.8})+ink([[270, 388], [244, 378], [226, 398], [230, 432], [248, 466]], 4.8, S.deep, {a:.1, b:.2, op:.9})+ink([[274, 416], [256, 420], [254, 440], [266, 456]], 4.4, S.deep, {a:.1, b:.2, op:.8});
 const up = Math.max(0, m.by)/20+Math.max(0, m.bi)/30, wr = (l, op) => ink(l, 4, S.deep, {a:.06, b:.06, op});
 const f = P.fill(face, P.lin(300, 240, 610, 600, [0, S.hi], [.45, S.base], [1, S.base]))+P.clip(face, [P.glow(350, 300, 120, 60, S.hi, .9), P.glow(338, 462, 70, 44, S.hi, .8),
  P.fill([[660, 240], [622, 300], [616, 350], [610, 392], [622, 430], [612, 480], [590, 530], [560, 600], [700, 620]], S.warm, .6), P.fill([[660, 240], [634, 300], [626, 350], [620, 392], [632, 432], [622, 484], [602, 540], [580, 600], [700, 620]], S.shade, .9),
  P.fill([[250, 330], [300, 360], [304, 430], [296, 500], [300, 560], [240, 560]], S.shade, .7), P.fill([[284, 420], [306, 350], [334, 300], [380, 280], [430, 286, 1], [476, 272], [540, 272], [592, 292], [626, 334], [640, 380], [680, 240], [560, 170], [360, 170], [270, 300]], S.shade, .8),
  P.glow(338, 482, 66, 42, S.blush, .34+.4*m.blush), P.glow(606, 480, 46, 40, S.blush, .34+.4*m.blush),
  wr([[372, 324-up*4], [440, 314-up*6], [500, 315-up*6], [560, 320-up*4]], .3+up*.35), wr([[404, 299-up*3], [450, 293-up*4], [520, 293-up*4], [548, 297-up*3]], .22+up*.4),
  // Cheek folds, from the nose round the moustache.
  ink([[428, 476], [398, 494], [374, 520]], 4.6, S.deep, {a:.1, b:.2, op:.75}), ink([[552, 478], [576, 492], [592, 514]], 4.2, S.deep, {a:.1, b:.2, op:.7})].join(''))+outline(face, 5.4, L.skin);
 const beard = P.fill(shift(B, 0, 0), P.lin(330, 480, 560, 740, [0, H.lift], [.4, H.base], [1, H.base]))+P.clip(B, [
  P.fill([[700, 380], [640, 420], [636, 520], [606, 590], [556, 634], [490, 652], [420, 652], [460, 760], [700, 760]], H.shade), P.fill([[700, 420], [650, 470], [650, 560], [620, 620], [580, 660], [520, 690], [560, 780], [700, 760]], H.deep, .5),
  P.fill([[286, 380], [318, 420], [318, 490], [350, 524], [300, 520], [260, 460]], H.shade, .6),
  [[[300, 520], [290, 560], [262, 590]], [[322, 540], [312, 600], [296, 652]], [[352, 556], [354, 630], [366, 694]], [[396, 620], [404, 660], [398, 690]], [[432, 640], [444, 690], [458, 728]], [[500, 640], [510, 676], [500, 700]], [[546, 624], [556, 670], [560, 708]], [[590, 590], [606, 640], [622, 664]], [[620, 550], [634, 584], [654, 592]]].map(l => ink(l, 4.4, H.line, {a:.05, b:.2, ta:.7, op:.55})).join(''),
  [[[336, 552], [330, 600], [318, 634]], [[374, 600], [376, 646], [380, 684]], [[414, 640], [420, 676], [428, 700]]].map(l => ink(l, 8, H.lift, {a:.1, b:.05, op:.95})).join(''),
  rim(B.slice(16, -6), 9, look.rim, {dir:[1, .2], pow:2, op:.9, closed:false})].join(''))+outline(B, 6, H.line);
 const hair = P.fill(g.mane, G)+P.clip(g.mane, P.fill([[190, 280], [250, 320], [306, 390], [292, 440], [180, 440]], H.shade, .7)+P.fill([[560, 262], [600, 200], [640, 170], [720, 200], [720, 420], [640, 380], [616, 300]], H.shade, .75)+[[[590, 276], [622, 220], [640, 150]], [[626, 316], [660, 260], [672, 200]], [[520, 256], [530, 220], [524, 180]]].map(l => ink(l, 4, H.line, {a:.6, b:.05, op:.6})).join('')+rim(g.mane, 10, look.rim, {dir:[1, -.1], pow:2, op:.9}))+outline(g.mane.slice(11), 6.5, H.line, {closed:false})+outline(g.mane.slice(0, 12), 5, H.line, {closed:false});
 const locks = n => g.front.filter(l => l.over === n).map(l => lock(P, l, H, G, {under:false}).svg+P.clip(shape(l), l.back ? rim(shape(l), 6, look.kick, {dir:l.back, pow:2, op:.9}) : rim(shape(l), 9, look.rim, {dir:l.rim, pow:1.8, op:.9}))).join('');
 const drop = [[678, 300, 1], [690, 326], [686, 344], [672, 348], [660, 336], [664, 318]], sweat = m.sweat ? P.g('sweat', P.fill(drop, '#bfeaff')+P.oval(670, 336, 4, 6, '#fff')+outline(drop, 3.6, '#3f7fae')) : '';
 return [back, [ear, f, P.g('eyes', a.eyes), beard, P.g('mouth', a.mouth), nose(P, look), hair, locks(0), goggles(P, look, 'strap'), locks(1), outline(g.mane.slice(0, 12), 5.4, H.line, {closed:false}), goggles(P, look), P.g('brows', a.brows), sweat].join('')];
}
// ---- clothes ----
const kite = (P, x, y, k, r) => {
 const at = (u, v, c) => [...turn([[x+u*k, y+v*k]], x, y, r)[0].slice(0, 2), c], T = at(0, -118, 1), R = at(82, -30, 1), D = at(0, 128, 1), l = at(-82, -30, 1), C = at(0, -30, 1), O = '#4a2030', all = [T, R, D, l];
 return P.fill(shift(all, 8, 14), '#2a1208', .45)+P.fill([T, C, l], '#ffffff')+P.fill([T, R, C], '#ff8a5c')+P.fill([l, C, D], '#ff6f4d')+P.fill([C, R, D], '#e9ddc4')+ink([T, C, D], 5, O, {a:.8, b:.8})+ink([l, C, R], 5, O, {a:.8, b:.8})+P.clip(all, ink([at(-60, -36), at(-6, -92)], 5, '#fff', {op:.7})+P.fill([at(70, -60, 1), at(90, -20, 1), at(0, 130, 1), at(24, -20, 1)], '#7a3a50', .18))+outline(all, 6, O);
};
export function draw(P, look, m) {
 const S = look.skin, L = look.line, C = look.cream, A = look.apron, G = look.brass, o = {}, [back, front] = head(P, look, m);
 const bare = p => P.cel(p, [S.shade, S.base, S.hi], {by:[-10, -14], hiBy:[-26, -38], line:L.skin, w:6});
 const body = [[372, 720], [300, 742], [238, 790], [226, 900], [222, 1000], [214, 1100], [220, 1240, 1], [716, 1240, 1], [716, 1100], [700, 1000], [690, 900], [676, 790], [610, 742], [560, 720]];
 const fold = (l, w=5) => ink(l, w, C[3], {a:.05, b:.05, op:.85}), crease = (l, w=15) => ink(l, w, C[0], {a:.05, b:.05});
 // --- far arm, hanging ---
 const farS = [[580, 734], [666, 750], [744, 790], [800, 872], [826, 970], [836, 1048, 1], [764, 1080], [700, 1062, 1], [690, 980], [664, 880]], farA = [[712, 1040], [716, 1120], [722, 1240, 1], [818, 1240, 1], [826, 1120], [824, 1040]];
 const farRoll = [[694, 1020], [764, 1046], [838, 1010], [846, 1062], [768, 1100], [694, 1072]];
 o.arms = bare(farA)+[[[740, 1110], [752, 1118]], [[752, 1140], [764, 1147]], [[738, 1168], [750, 1176]], [[770, 1112], [782, 1118]]].map(l => ink(l, 2.6, L.soft, {op:.7})).join('')+P.clip(farA, rim(farA, 10, look.rim, {dir:[1, 0], op:.9}));
 o.arms += P.cel(farS, C, {by:[-22, -10], hiBy:[-70, -30], line:C[4], w:6.5, rimC:look.rim, rimW:9, rimDir:[1, -.3], extra:crease([[690, 960], [740, 960], [790, 926]])+fold([[694, 968], [740, 970], [794, 934]])+crease([[690, 900], [720, 890], [750, 862]])+fold([[688, 906], [722, 898], [754, 868]])+fold([[700, 1010], [744, 1006], [790, 984]], 4)})+P.cel(farRoll, C, {by:[-8, -12], hiBy:[-40, -28], line:C[4], w:6, rimC:look.rim, rimDir:[1, 0], extra:fold([[698, 1046], [766, 1074], [840, 1036]], 4.4)});
 // --- shirt ---
 const bib = [[318, 936, 1], [470, 950], [606, 930, 1], [630, 990], [676, 1050], [702, 1130], [706, 1250, 1], [226, 1250, 1], [232, 1140], [262, 1060], [304, 1000]];
 o.body = P.fill(body, C[0])+P.clip(body, [P.fill(shift(body, -26, -8), C[1]), P.fill([[250, 790], [330, 770], [380, 830], [350, 900], [270, 960]], C[2], .8), P.fill([[360, 700], [390, 790], [470, 850], [560, 790], [600, 700]], C[0], .8), P.fill([[640, 780], [664, 900], [690, 1040], [730, 900]], C[0]), ink([[470, 850], [472, 940]], 5, C[4], {a:1, b:1}), P.oval(486, 904, 6.5, 6.5, C[4]), P.oval(485, 903, 4, 4, '#b98a5a'),
  crease([[620, 850], [650, 838], [676, 806]], 12), fold([[618, 856], [650, 846], [680, 812]])].join(''))+outline(body, 6.5, C[4]);
 // Straps, then the bib over them.
 const strap = (p, l) => P.fill(shift(p, 7, 10), C[3], .45)+P.cel(p, A, {by:[-6, -2], hiBy:[-20, -2], line:A[4], w:5.5, extra:l.map(q => ink(q, 2.6, '#e0a868', {a:.9, b:.9, op:.7})).join('')});
 o.body += strap([[602, 730, 1], [648, 744, 1], [614, 970, 1], [566, 970, 1]], [[[610, 740], [574, 960]], [[640, 748], [605, 960]]])+P.fill(shift(bib, -2, -12), C[3], .4)+P.fill(bib, A[0])+P.clip(bib, [P.fill(shift(bib, -24, -4), A[1]), P.fill([[320, 900], [420, 920], [440, 1020], [380, 1120], [280, 1180], [240, 1100]], A[2], .45), ink(shift([[306, 950], [470, 964], [614, 944]], 0, 0), 3, '#e0a868', {a:.9, b:.9, op:.8}), ink([[600, 940], [618, 992], [662, 1056], [688, 1130], [692, 1240]], 3, '#c98a4c', {a:.9, b:.9, op:.7}), ink([[250, 1190], [330, 1160], [400, 1170]], 5, A[3], {a:.05, b:.05, op:.6}), ink([[640, 1010], [610, 1040], [590, 1046]], 5, A[3], {a:.05, b:.05, op:.6}), rim(bib, 7, '#ffc98a', {dir:[1, -.1], op:.5})].join(''))+outline(bib, 6.5, A[4]);
 const rivet = (x, y) => P.oval(x, y, 9, 9, A[4])+P.oval(x-.5, y-.5, 6.4, 6.4, G[1])+P.oval(x-2, y-2.4, 2.4, 2, G[2]);
 o.body += rivet(588, 954);
 // Pocket: a screwdriver, a folding rule, and the paper kite that never quite fits.
 const pocket = [[430, 1068, 1], [540, 1082], [648, 1066, 1], [652, 1150], [644, 1260, 1], [436, 1260, 1], [428, 1160]], tail = [[600, 1078], [676, 1050], [700, 1090], [676, 1128], [712, 1160], [700, 1210]];
 const bow = (x, y, r, c) => { const q = p => turn(shift(p, x, y), x, y, r); return P.fill(q([[0, 0, 1], [-24, -13, 1], [-22, 14, 1]]), c)+P.fill(q([[0, 0, 1], [24, -13, 1], [22, 14, 1]]), c)+outline(q([[0, 0, 1], [-24, -13, 1], [-22, 14, 1]]), 4, '#4a2030')+outline(q([[0, 0, 1], [24, -13, 1], [22, 14, 1]]), 4, '#4a2030'); };
 o.body += P.cel([[446, 1090, 1], [444, 1004], [458, 990], [474, 1004], [474, 1090, 1]], ['#9a2418', '#e04a30', '#ff9a78'], {by:[-6, 0], hiBy:[-18, 0], line:A[4], w:5})+P.cel([[488, 1090, 1], [486, 1022, 1], [508, 1020, 1], [510, 1090, 1]], G, {by:[-5, 0], hiBy:[-14, 0], line:G[3], w:4.4, extra:[1036, 1048, 1060].map(y => ink([[486, y], [496, y]], 2.6, G[3], {a:1, b:1})).join('')})
  +ink(tail, 4, '#4a2030', {a:.8, b:.5})+kite(P, 578, 990, 1.02, .24)+P.cel(pocket, A, {by:[-12, -8], hiBy:[-90, -40], line:A[4], w:6, extra:ink([[436, 1084], [540, 1098], [646, 1082]], 3, '#e0a868', {a:.9, b:.9, op:.8})+ink([[540, 1090], [540, 1250]], 4, A[3], {a:.8, b:.8})})+rivet(438, 1078)+rivet(640, 1076)+bow(690, 1070, .5, '#ff8a5c')+bow(686, 1140, -.4, '#fff6e2')+bow(706, 1194, .7, '#ff6f4d');
 // --- near arm: fist on the apron strap, elbow out ---
 const nearS = [[306, 744], [230, 754], [148, 802], [92, 892], [60, 992], [56, 1082], [92, 1144], [158, 1156], [236, 1116, 1], [184, 1006, 1], [214, 940], [270, 860]], fore = [[176, 1040], [204, 1118], [262, 1096], [350, 1022], [376, 970], [328, 908], [250, 962], [196, 1004]];
 const local = (u, v, c) => [...turn([[206+u, 1066+v]], 206, 1066, -.6)[0].slice(0, 2), c], roll = [local(-26, -66), local(2, -74), local(24, -64), local(34, 0), local(24, 62), local(0, 72), local(-28, 64), local(-18, 0)], st = [[300, 744, 1], [346, 730, 1], [372, 946, 1], [324, 952, 1]];
 o.near = strap(st, [[[308, 750], [333, 944]], [[338, 742], [363, 942]]])+rivet(350, 958)+bare(fore)+[[[262, 1024], [272, 1034]], [[284, 1008], [292, 1018]], [[256, 1052], [266, 1060]], [[304, 984], [313, 993]]].map(l => ink(l, 2.6, L.soft, {op:.7})).join('')+`<g transform="rotate(-28 360 936)">${grip(P, 360, 936, look, 1.16)}</g>`
  +P.cel(nearS, C, {by:[-16, -12], hiBy:[-60, -34], line:C[4], w:6.5, extra:crease([[182, 1000], [132, 968], [92, 968]])+fold([[184, 1006], [130, 978], [90, 978]])+crease([[196, 960], [156, 914], [126, 904]])+fold([[198, 966], [156, 922], [124, 914]])+fold([[150, 1070], [108, 1054], [84, 1064]], 4)+P.fill([local(-20, -70), local(-50, 0), local(-22, 80), local(20, 70), local(20, -70)], C[0])})
  +P.cel(roll, C, {by:[-6, -10], hiBy:[-18, -24], line:C[4], w:6, extra:fold([local(-6, -70), local(9, 0), local(-4, 70)], 4.6)});
 // --- neck and open collar ---
 const neck = [[384, 600], [380, 700], [388, 770], [470, 862, 1], [552, 770], [562, 700], [560, 600]];
 o.neck = P.fill(neck, S.shade)+P.clip(neck, P.fill([[380, 760], [420, 780], [470, 800], [470, 870], [380, 800]], S.base)+P.fill([[370, 600], [390, 720], [470, 760], [560, 720], [580, 600]], S.deep, .6))+outline(neck, 5, L.skin);
 const col = (p) => P.fill(shift(p, 5, 10), C[3], .5)+P.cel(p, C, {by:[-6, -10], hiBy:[-20, -24], line:C[4], w:6});
 o.scarf = col([[380, 676], [356, 712], [342, 768], [366, 832, 1], [414, 816], [470, 864, 1], [424, 780], [392, 730]])+col([[562, 676], [588, 712], [600, 766], [578, 832, 1], [526, 816], [470, 864, 1], [520, 780], [550, 730]]);
 return {tail:'', back, arms:o.arms, body:o.body, sleeves:'', neck:o.neck, near:o.near, scarf:o.scarf, head:front};
}

// ---- for whoever builds the island figure: everything above in words. Widths are relative to the trainer. ----
LOOK.spec = {
 size:{tall:1.08, shoulders:1.32, belly:1.3, head:1.04, note:'Broad and square with a soft belly under the apron. The beard hides the neck, so the head sits low between big round shoulders.'},
 hair:{
  front:'High hairline with a small peak in the middle (geo.mane is its edge). Nothing falls on the forehead. One big wave rises off the brow and rolls back over the crown (geo.front[2]).',
  sides:'Three fat wedges a side, combed straight back, bodies round and only the ends pointed, tips turned UP (geo.front[3], [4], [5]). In the turned portrait they are seen on the near side only; the far side is one smooth curve with a loose tuft at the temple and one at the crown. The ear shows below them.',
  back:'geo.rear, seen from behind: combed from the crown to just above the collar, ends kicking out left and right. Two darker tufts at the nape (geo.behind).',
  beard:'LOOK.beard is the outline: from the sideburns round the jaw to about 90 units below the lower lip, in seven broad points, about 25 units proud of the jaw. The moustache is two separate fat lobes from under the nose to beyond the mouth corners, tips up; it is the part that moves with the mood. Bushy brows, same silver.', colours:'LOOK.hair, cool silver; never pure white, never yellow.'},
 goggles:'Always on the hair just above the hairline, tilted back. Two brass cups (radius about 65 units) with four rivets, teal glass, short leather bridge, leather strap that goes under the side wedges and right round the head.',
 clothes:{
  shirt:'LOOK.cream. Loose work shirt, open collar with the throat showing in a V, two brown buttons, sleeves rolled in one thick roll just below the elbow, bare forearms.',
  apron:'LOOK.apron, brown leather. Bib from mid chest, widening to the sides, down to the knee. Two straps over the shoulders, crossed behind, brass rivet where each meets the bib. Pale stitch line 14 units inside every edge. One wide pocket at the belly, right of the middle, with a seam down its centre.',
  pocket:'From the middle outwards: red screwdriver handle, brass folding rule, then the paper kite: a diamond about 200 units tall leaning outwards, white, coral #ff6f4d, orange #ff8a5c and paper #e9ddc4, with a string and three bows hanging down his side.',
  legs:'Not in the portrait. Suggest trousers #5a5f7a with turn-ups and heavy brown boots (LOOK.apron).', back:'Plain cream shirt, apron straps crossing into a bow at the waist.'}
};
