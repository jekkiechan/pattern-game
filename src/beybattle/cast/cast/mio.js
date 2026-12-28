// Fern (id mio), the forest courier, about 11: quick, delighted, always half-way out of the door.
// For the figure. Build: small and light, the shortest but for the trainer, always leaning forward.
// Hair (geo): `front` and `rear` sweep from a parting over her left eye round to the right of the nape, where LOOK.braid begins; `green` leaf caught at the crown; one loose curl there, two on the forehead.
// Clothes: `green` cape to the elbows, round hem with one line of stitching, a fat rolled hood lying on the shoulders with `lining` inside, shut with a `gold` leaf; `oat` tunic with rolled cuffs, `leather` belt and satchel on her right hip,
//   strap from the left shoulder, letters sticking out in cream, blue, peach and lilac. A cream envelope with a red wind-swirl seal in the left hand. Trousers leather[0], soft boots leather[1]. Gold leaf earrings.
// Read by eye: heart-shaped head with a small pointed chin, hair swept off the forehead into one thick braid, a round cape, a letter held up.
import {ink, outline, rim, shift, turn} from '../pen.js';
import {swirl} from '../kit.js';
import {head} from '../head.js';
import {maw, tuck} from '../lips.js';
import {plait} from '../plait.js';
export const LOOK = {
 skin:{base:'#b8744a', hi:'#d99a6b', shade:'#8a4d35', deep:'#5f2f24', warm:'#a5603c', blush:'#dc5140'},
 hair:{deep:'#1a0d0d', shade:'#2d1615', base:'#4a2820', lift:'#70412c', sheen:'#c48a58', line:'#120709', root:'#3c1f1a'},
 eye:{white:'#fff8ee', ring:'#1c0d08', top:'#2a120a', mid:'#5b3413', low:'#8f6420', glow:'#cfae45', spark:'#f6ec9c', pupil:'#120706'},
 line:{lash:'#150a0e', lid:'#5f2f24', skin:'#43190f', soft:'#74402c', lip:'#5a1d1a', mouth:'#4a0d18'},
 green:['#34531f', '#5d8a33', '#93b94f', '#263f17', '#121f0c'], lining:['#1f3414', '#3c5f24'], oat:['#c2a274', '#f0dcb0', '#fff3d6', '#94754a', '#4a3218'], leather:['#6b3a1e', '#a05f30', '#cf8c4c', '#4f2812', '#2c1408'], paper:['#dcc6a0', '#fff4da', '#ffffff', '#b89a6c', '#4a3218'],
 gold:['#a8660f', '#f4b733', '#ffe99a'], goldLine:'#4a2a08', badge:['#7a1420', '#d23a34', '#ff9a7a', '#4a0a14', '#a3202a'], belt:['#5a3422', '#9a6a44'], rim:'#a8ecff', kick:'#7f8a4a',
 brow:{w:15.5, c:'#22100e', hi:'#5a3226', halo:'#94573a', lift:23}, lash:1.0, glance:.03, sink:30, pivot:[690, 1080],
 // Rounder than the trainer's and tipped up at the outer corner.
 lids:{in:[-.5, .17], out:[.53, -.02], up:[[-.45, -.12, .22], [-.27, -.43, .3], [.04, -.54, .34], [.34, -.43, .26], [.49, -.2, .12]], dn:[[.45, .24, .38], [.17, .47, .7], [-.16, .475, .66], [-.4, .33, .32]], crease:[[-.26, -.64, .02], [.07, -.74, -.02], [.4, -.59, -.04], [.55, -.38, -.02]], cast:[[.58, -.04, .14], [.46, -.02, .2], [.3, -.24, .3], [.05, -.35, .4], [-.22, -.25, .4], [-.42, .02, .3]], lashOut:[.62, -.12]}
};
// The braid in body units (it lies on the cape, so it does not tilt with the head): from the nape, over the near shoulder, to the gold tie.
LOOK.braid = {path:[[268, 640], [230, 710], [208, 786], [212, 866], [236, 940], [258, 990]], width:104, n:10};
LOOK.moods = {
 calm:{mouth:'beam', by:5, bi:7, bo:4, arch:1.25, lower:.16, blush:.7, tilt:-2},
 happy:{mouth:'whoop', by:15, bi:4, bo:8, arch:1.5, lower:.36, tilt:-5, lift:9},
 worried:{mouth:'grimace', open:.97, lower:.04, iris:.97, bi:23, bo:-9, by:8, arm:2},
 determined:{mouth:'tongue', bi:-17, bo:10, by:-4, arch:.7, near:{by:3}},
 surprised:{mouth:'gasp', open:1.02, lower:.03, iris:.97, by:27, bi:8, bo:6, arch:1.7, lift:12},
 sad:{mouth:'pout', arm:3}
};
// ---- the face she does not share ----
LOOK.own = {
 // A small round nose: a button with soft wings, no bridge.
 nose(P, {x, y, k}, look) {
  const S = look.skin, a = (u, v, c) => [x+u*k, y+v*k, c];
  return P.fill([a(7, -22), a(17, -10), a(24, 1), a(18, 11), a(2, 14), a(-14, 11), a(-22, 4), a(-8, 5), a(6, 0)], S.shade, .75)+P.oval(x-3*k, y-7*k, 10*k, 7.5*k, S.hi, {r:-14, op:.95})+P.oval(x-5.5*k, y-9.5*k, 3.6*k, 2.6*k, '#fff', {r:-20, op:.85})
   +ink([a(-23, -2), a(-21, 6), a(-12, 9), a(0, 13), a(13, 10), a(21, 5), a(22, -4)], 4.4*k, look.line.skin, {a:.05, b:.08, ta:.45, tb:.45});
 },
 mouth(P, {x, y, k, far}, look, kind) {
  const L = look.line, S = look.skin, a = (u, v, c) => [x+u*k*(u > 0 ? far : 1), y+v*k, c], under = (u, v, w, h=5) => P.oval(x+u*k, y+v*k, w*k, h*k, S.shade, {op:.6});
  if (kind === 'beam') return under(3, 28, 14)+maw(P, L, [a(-43, -14), a(-20, -4), a(4, -1), a(28, -5), a(50, -18)], [a(38, 6), a(18, 17), a(-4, 18), a(-27, 8)], {teeth:11, gap:[x+6*k, y, 3.6], w:5.6, wb:4.4})+tuck([a(-52, -18), a(-45, -14), a(-39, -10)], L)+tuck([a(47, -13), a(54, -20), a(56, -27)], L);
  if (kind === 'whoop') return under(4, 57, 15)+maw(P, L, [a(-56, -20), a(-28, -9), a(4, -5), a(34, -10), a(60, -24)], [a(54, 8), a(32, 38), a(2, 47), a(-27, 37), a(-49, 8)], {teeth:14, gap:[x+6*k, y-4*k, 4.6], tongue:[x+3*k, y+42*k, 29*k, 17*k]})+tuck([a(-65, -25), a(-58, -20), a(-51, -17)], L, 4.6)+tuck([a(56, -19), a(64, -26), a(67, -34)], L, 4.6);
  if (kind === 'grimace') return under(2, 30, 18)+maw(P, L, [a(-45, -2), a(-26, -11), a(-8, -8), a(10, -12), a(30, -8), a(47, -4)], [a(43, 13), a(26, 12), a(8, 17), a(-10, 13), a(-28, 16), a(-42, 10)], {teeth:36, lines:[-26, -8, 10, 26].map(u => x+u*k), w:5.6, wb:5})+ink([a(-42, 4), a(-14, 2), a(14, 3), a(42, 4)], 3, '#a98c9a', {a:.5, b:.5})+tuck([a(-50, -8), a(-49, 2), a(-45, 12)], L)+tuck([a(49, -9), a(51, 1), a(47, 10)], L);
  if (kind === 'tongue') { const t = [a(17, 0, 1), a(40, -9, 1), a(45, 5), a(37, 15), a(25, 13)]; return under(0, 21, 13)+P.cel(t, ['#c94a58', '#f07a7c', '#ffb0a8'], {by:[-3, -4], hiBy:[-9, -9], line:L.lip, w:4})+ink([a(29, -2), a(33, 7)], 2.4, '#c94a58', {a:.6, b:.1})+ink([a(-36, 0), a(-14, 5), a(10, 3), a(30, -5), a(46, -17)], 6.4, L.lip, {a:.4, b:.4, ta:.3, tb:.5})+tuck([a(40, -23), a(47, -18), a(50, -10)], L, 4)+tuck([a(-40, -6), a(-37, 0), a(-36, 6)], L, 3.4); }
  if (kind === 'gasp') { const top = [a(-19, -14), a(-6, -22), a(10, -21), a(22, -12)]; return under(1, 47, 13)+maw(P, L, top, [a(28, 10), a(17, 32), a(0, 37), a(-17, 31), a(-26, 8)], {teeth:7, tongue:[x, y+33*k, 20*k, 12*k], w:5.4}); }
  if (kind === 'pout') return under(3, 25, 16)+ink([a(-27, 8), a(-14, 0), a(3, -3), a(20, 1), a(31, 10)], 5.6, L.lip, {a:.2, b:.2})+ink([a(-9, 14), a(3, 17), a(14, 14)], 3.6, L.lip, {a:.1, b:.1, op:.8})+tuck([a(-32, 5), a(-29, 11), a(-25, 14)], L, 3.6);
 }
};
// ---- hair: a side parting over the far eye; everything sweeps back over the ear and is gathered low on the near side into the braid ----
LOOK.geo = {edge:14, hairline:[13, 23], casts:[6, 9], rims:[1], light:[330, 70, 500, 430], shine:[330, 170, 190, 100],
 cap:[[214, 470], [188, 400], [182, 326], [194, 246], [234, 172], [304, 112], [388, 80], [470, 72], [552, 84], [622, 122], [670, 186], [694, 262], [694, 336], [660, 436, 1], [650, 388], [642, 326], [622, 278], [592, 246], [556, 230, 1], [476, 238], [400, 268], [338, 320], [296, 378], [262, 430, 1], [236, 440]],
 behind:[ // from the crown down behind the ear to the root of the braid
  {a:[[200, 340], [178, 440], [190, 550], [236, 650]], b:[[330, 420], [330, 520], [300, 600], [236, 650]], sheen:0, z:-.5},
  {a:[[250, 420], [232, 520], [250, 600], [300, 668]], b:[[400, 460], [400, 560], [370, 630], [300, 668]], sheen:0, z:-.4}],
 front:[
  // far side, the wisp at the temple, then the three big sweeps from the parting
  {a:[[652, 340], [676, 400], [672, 456], [696, 492]], b:[[672, 340], [694, 398], [688, 450], [696, 492]], sheen:0, strands:[], under:0},
  {a:[[552, 78], [642, 100], [700, 170], [714, 262], [696, 350], [656, 440]], b:[[560, 150], [624, 196], [660, 262], [668, 330], [664, 390], [656, 440]], sheen:[.36, .5], strands:[[.4, .15, .9], [.7, .2, .7]], rim:[1, -.3]},
  {a:[[560, 144], [622, 188], [660, 254], [668, 330], [650, 424]], b:[[552, 226], [592, 248], [624, 296], [640, 356], [650, 424]], sheen:0, strands:[[.5, .1, .85]]},
  {a:[[300, 340], [288, 410], [292, 476], [324, 526]], b:[[322, 334], [306, 410], [310, 468], [324, 526]], sheen:0, strands:[], z:.1},
  {a:[[556, 80], [410, 54], [264, 106], [184, 224], [172, 350], [200, 480]], b:[[560, 140], [430, 130], [314, 186], [246, 284], [224, 380], [200, 480]], sheen:[.42, .56], strands:[[.35, .1, .9], [.7, .2, .8]], back:[-1, -.3]},
  {a:[[560, 122], [434, 116], [314, 170], [242, 268], [218, 360], [228, 440]], b:[[560, 184], [456, 184], [360, 234], [290, 312], [252, 384], [228, 440]], sheen:[.42, .57], strands:[[.35, .08, .9], [.68, .16, .8]]},
  {a:[[560, 166], [454, 168], [352, 222], [284, 304], [248, 376], [252, 424]], b:[[552, 230], [472, 236], [396, 266], [334, 318], [292, 376], [252, 424]], sheen:[.4, .55], strands:[[.3, .08, .9], [.64, .16, .8]]},
  // two strands that never stay in the braid, and a flyaway at the crown
  {a:[[540, 200], [474, 240], [430, 304], [438, 376]], b:[[552, 224], [500, 258], [460, 312], [438, 376]], sheen:0, strands:[], z:.1},
  {a:[[546, 206], [508, 246], [490, 294], [500, 334]], b:[[560, 222], [530, 256], [508, 300], [500, 334]], sheen:0, strands:[], z:.1},
  {a:[[330, 90], [290, 52], [240, 40], [186, 66]], b:[[300, 104], [276, 74], [240, 60], [186, 66]], sheen:0, root:.45, root0:.5, under:0, strands:[], back:[-1, -.4], z:-.4}],
 // seen from behind: two halves swept to her left side, where the braid starts
 rear:[
  {a:[[430, 90], [600, 120], [700, 240], [706, 400], [640, 560]], b:[[430, 170], [540, 220], [600, 320], [620, 440], [640, 560]], sheen:[.36, .5]},
  {a:[[430, 120], [540, 190], [616, 310], [636, 440], [636, 600]], b:[[420, 200], [480, 290], [530, 400], [570, 510], [636, 600]], sheen:[.34, .48]},
  {a:[[440, 90], [280, 120], [196, 240], [200, 400], [330, 560], [600, 620]], b:[[440, 190], [350, 230], [310, 330], [350, 440], [460, 540], [600, 620]], sheen:[.3, .42]}],
 face:[[280, 330], [270, 400], [271, 452], [282, 502], [308, 548], [352, 588], [406, 620], [456, 648], [492, 658], [520, 643], [554, 606], [596, 556], [628, 502], [641, 452], [633, 406], [643, 350], [638, 250], [560, 160], [400, 150], [290, 230]],
 tone:{warm:[[660, 380], [620, 404], [618, 456], [596, 512], [550, 562], [512, 606], [478, 622], [420, 604], [340, 566], [440, 680], [560, 670], [680, 520]], shade:[[660, 380], [627, 408], [626, 456], [606, 516], [560, 572], [520, 618], [484, 634], [424, 616], [350, 578], [430, 690], [560, 670], [680, 520]], blush:[[352, 536, 70, 42], [598, 536, 46, 40]]},
 near:{x:385, y:460, w:95, h:87, s:-1}, far:{x:568, y:460, w:79, h:85, s:1}, nose:{x:497, y:520, k:.92}, mouth:{x:484, y:571}};
// A gold leaf in her ear.
const leaf = (P, x, y, r, a, c, line, w=4.5) => { const p = q => turn(q.map(([u, v, k]) => [x+u*r, y+v*r, k]), x, y, a), b = p([[0, -1, 1], [.5, -.62], [.62, -.05], [.42, .5], [0, 1.1, 1], [-.42, .5], [-.62, -.05], [-.5, -.62]]); return P.cel(b, c, {by:[-r*.12, -r*.1], hiBy:[-r*.42, -r*.2], line, w})+ink(p([[0, -1.25], [.03, 0], [0, .9]]), w*.8, line, {a:.8, b:.1})+[[-.35, .1], [.12, .5]].map(([v, u]) => ink(p([[0, v+.18], [.38, v-.12]]), w*.5, line, {a:.8, b:.1})+ink(p([[0, v+.18], [-.38, v-.12]]), w*.5, line, {a:.8, b:.1})).join(''); };
LOOK.tuck = P => P.oval(252, 516, 5, 5, LOOK.goldLine)+P.oval(251.5, 515, 3, 3, LOOK.gold[2])+leaf(P, 250, 548, 26, .12, LOOK.gold, LOOK.goldLine, 4)+leaf(P, 236, 128, 36, -.95, LOOK.green, LOOK.green[4], 4.6);
export function draw(P, look, m) {
 const S = look.skin, L = look.line, G = look.green, O = look.oat, B = look.leather, Q = look.paper, H = look.hair, o = {}, rimC = look.rim, [back, front] = head(P, look, m);
 const folds = (list, c, op=1) => list.map(p => P.fill(p, c, op)).join(''), seam = (pts, c, w=4) => ink(pts, w, c, {a:.05, b:.6, ta:.6, tb:.2});
 // --- tunic, belt and trousers ---
 const body = [[372, 720], [318, 760], [306, 880], [312, 980], [304, 1080], [292, 1250, 1], [640, 1250, 1], [632, 1080], [622, 980], [630, 880], [620, 760], [548, 720]];
 o.body = P.fill(body, O[0])+P.clip(body, [P.fill(shift(body, -34, -6), O[1]), P.fill([[380, 860], [450, 880], [470, 980], [440, 1090], [380, 1080], [360, 960]], O[2], .8),
  folds([[[560, 860, 1], [530, 960], [500, 1080, 1], [548, 980], [590, 900]], [[420, 1040, 1], [470, 1086], [560, 1096, 1], [476, 1106], [410, 1080]], [[610, 1010, 1], [570, 1050], [520, 1060, 1], [580, 1072], [630, 1050]]], O[0], .9),
  // placket and two wooden toggles
  P.fill([[486, 850], [506, 850], [510, 1130], [488, 1130]], O[0], .8), ink([[484, 850], [487, 1000], [486, 1140]], 4, O[3], {a:1, b:1}), ...[960, 1040].map(y => ink([[466, y+2], [506, y-3]], 13, O[4], {a:.8, b:.8})+ink([[468, y+1], [504, y-4]], 7.5, B[1], {a:.8, b:.8})),
  P.fill([[290, 1126, 1], [460, 1146], [640, 1122, 1], [640, 1168, 1], [460, 1192], [290, 1172, 1]], B[0]), P.fill([[290, 1126, 1], [460, 1146], [640, 1122, 1], [640, 1136, 1], [460, 1160], [290, 1140, 1]], B[1]), ink([[290, 1124], [460, 1144], [640, 1120]], 5, B[4], {a:1, b:1}), ink([[290, 1173], [460, 1193], [640, 1169]], 5, B[4], {a:1, b:1}),
  // the satchel's strap, coming out from under the cape
  P.fill([[560, 880, 1], [600, 900, 1], [470, 1130, 1], [430, 1110, 1]], B[4]), P.fill([[566, 884, 1], [594, 898, 1], [464, 1126, 1], [436, 1110, 1]], B[1]), ink([[574, 892], [446, 1112]], 4, B[2], {a:1, b:1}),
  P.fill([[290, 1000], [330, 880], [360, 790], [470, 846], [600, 790], [640, 880], [650, 1000], [560, 930], [474, 880], [380, 930]], '#4a2a18', .32)].join(''))+outline(body, 6, O[4]);
 // --- the near arm hangs out of the cape ---
 const nearArm = [[170, 1000], [158, 1080], [150, 1150], [150, 1230, 1], [246, 1230, 1], [252, 1150], [262, 1060], [268, 1000]];
 o.arms = P.cel(nearArm, O, {by:[-22, -4], hiBy:[-52, -4], line:O[4], w:6, extra:P.fill([[140, 980], [280, 980], [280, 1072], [210, 1090], [140, 1066]], O[0], .95)+folds([[[262, 1120, 1], [220, 1142], [176, 1140, 1], [222, 1156], [260, 1150]]], O[0])});
 // --- satchel, too full to shut ---
 const letter = (x, y, w, h, r, c, more='') => { const p = turn([[x-w/2, y-h/2, 1], [x+w/2, y-h/2, 1], [x+w/2, y+h/2, 1], [x-w/2, y+h/2, 1]], x, y, r); return P.cel(p, c, {by:[-6, 4], line:Q[4], w:4.6, extra:more}); };
 const bag = [[262, 1100, 1], [370, 1090], [492, 1100, 1], [502, 1184], [498, 1260, 1], [256, 1260, 1], [254, 1184]], flap = [[252, 1096, 1], [370, 1082], [502, 1096, 1], [510, 1138], [490, 1176], [440, 1190], [378, 1202], [318, 1190], [266, 1176], [244, 1138]];
 o.bag = letter(312, 1060, 96, 104, -.3, ['#a9c3dc', '#d6e8f6'], ink([[270, 1040], [318, 1062], [348, 1020]], 4, '#8ba6c2', {a:.8, b:.8}))+letter(452, 1056, 92, 100, .24, ['#e0b9a0', '#ffdcc4'])+letter(380, 1044, 104, 110, -.05, [Q[0], Q[1]], ink([[328, 1000], [380, 1040], [430, 994]], 4, Q[3], {a:.8, b:.8}))+letter(424, 1084, 66, 84, .42, ['#c9b9e0', '#ece2fa'])
  +P.cel(bag, B, {by:[-14, -4], hiBy:[-60, -8], line:B[4], w:6.5})+P.fill(shift(flap, 4, 10), B[3], .6)+P.cel(flap, B, {by:[-12, -12], hiBy:[-54, -36], line:B[4], w:6.5, extra:ink([[262, 1134], [290, 1166], [378, 1184], [466, 1166], [494, 1134]], 3.4, B[3], {a:1, b:1})})
  +P.cel([[358, 1140, 1], [396, 1140, 1], [396, 1232, 1], [377, 1244, 1], [358, 1232, 1]], [B[3], B[0], B[1]], {by:[-5, -4], hiBy:[-18, -6], line:B[4], w:5})+P.cel([[350, 1160, 1], [404, 1160, 1], [404, 1192, 1], [350, 1192, 1]], look.gold, {by:[-4, -4], hiBy:[-18, -12], line:look.goldLine, w:5});
 // --- cape: two halves from the clasp, round over the shoulders ---
 const nearCape = [[390, 740], [306, 752], [222, 806], [158, 900], [124, 1000], [112, 1076, 1], [180, 1092], [250, 1082], [330, 1056], [394, 1010, 1], [432, 930], [466, 850, 1], [452, 780]], farCape = [[540, 740], [634, 752], [706, 806], [752, 890], [776, 980], [780, 1046, 1], [722, 1056], [650, 1040], [588, 1010], [544, 966, 1], [510, 910], [476, 850, 1], [496, 780]];
 const cape = (p, far) => P.fill(p, G[0])+P.clip(p, [P.fill(shift(p, far ? -26 : -14, -16), G[1]), P.clip(shift(p, -20, -14), P.fill(far ? [[520, 760], [600, 770], [668, 830], [690, 900], [640, 890], [560, 850]] : [[380, 770], [300, 780], [222, 850], [176, 950], [160, 1040], [214, 1010], [270, 920], [340, 850], [420, 820]], G[2], .72)),
  // folds that fall from the shoulder and open towards the hem
  folds(far ? [[[640, 846, 1], [682, 930], [690, 1070, 1], [650, 1060], [660, 940]], [[560, 850, 1], [606, 930], [618, 1050, 1], [584, 1020], [584, 930]], [[724, 880, 1], [752, 960], [752, 1070, 1], [732, 1070], [736, 960]]] : [[[290, 850, 1], [232, 960], [212, 1110, 1], [258, 1100], [256, 970]], [[396, 850, 1], [350, 940], [330, 1070, 1], [372, 1044], [376, 940]], [[204, 880, 1], [162, 980], [146, 1100, 1], [168, 1100], [178, 980]]], G[0], .92),
  // a turned hem with its stitching
  ink(far ? [[782, 1018], [722, 1030], [650, 1014], [584, 984], [530, 926]] : [[106, 1046], [182, 1064], [250, 1054], [326, 1028], [400, 976]], 3, G[3], {a:1, b:1, op:.8}),
  far ? rim(p, 10, rimC, {dir:[1, -.3], pow:1.8, op:.9}) : ''].join(''))+(far ? seam([[616, 1006], [606, 930], [564, 860]], G[3])+seam([[690, 1040], [682, 940], [642, 850]], G[3]) : seam([[212, 1080], [232, 960], [290, 850]], G[3])+seam([[332, 1040], [350, 940], [396, 850]], G[3]))+outline(p, 6.5, G[4]);
 o.sleeves = o.bag+cape(farCape, 1)+cape(nearCape, 0);
 // --- far arm: up out of the cape, a letter in her hand ---
 const fore = [[600, 1030], [616, 1092], [668, 1136], [734, 1128], [782, 1070], [806, 990], [806, 936, 1], [728, 924, 1], [708, 984], [684, 1008], [646, 1004]], ex = 762, ey = 806, er = .14, e = (u, v, c) => turn([[ex+u, ey+v, c]], ex, ey, er)[0], env = [e(-98, -64, 1), e(98, -64, 1), e(98, 64, 1), e(-98, 64, 1)];
 const palm = [[738, 936], [728, 900], [724, 858], [744, 836], [780, 840], [806, 862], [812, 900], [798, 942]], thumb = [[728, 904], [712, 876], [712, 842], [724, 822], [742, 826], [748, 850], [752, 880], [760, 906]];
 o.near = P.cel(fore, O, {by:[-10, -14], hiBy:[-32, -34], line:O[4], w:6.5, rimC, rimW:9, rimDir:[1, 0], extra:P.fill([[590, 1020], [640, 990], [690, 1000], [676, 1030], [640, 1050], [622, 1110], [590, 1100]], O[0], .95)+folds([[[684, 1008, 1], [706, 1044], [748, 1054, 1], [702, 1066], [672, 1040]], [[806, 1000, 1], [770, 1006], [738, 992, 1], [768, 1022], [806, 1024]]], O[0], .9)})
  +P.cel(palm, [S.shade, S.base, S.hi], {by:[-8, -8], hiBy:[-30, -20], line:L.skin, w:6, rimC, rimW:7})
  +P.fill(shift(env, 4, 12), G[4], .35)+P.cel(env, Q, {by:[-5, -7], line:Q[4], w:6, extra:P.fill([e(-98, 64, 1), e(-12, -4), e(12, -4), e(98, 64, 1)], Q[2], .9)+P.fill([e(-98, -64, 1), e(98, -64, 1), e(98, -52, 1), e(10, 24), e(-10, 24), e(-98, -52, 1)], Q[0], .8)+P.fill([e(-98, -66, 1), e(98, -66, 1), e(10, 12), e(-10, 12)], Q[1])+ink([e(-98, 64), e(-30, 8)], 4, Q[3], {a:.8, b:.3})+ink([e(98, 64), e(30, 8)], 4, Q[3], {a:.8, b:.3})+ink([e(-98, -64), e(-50, -24), e(-10, 12), e(10, 12), e(50, -24), e(98, -64)], 4.6, Q[3], {a:.9, b:.9})})
  +P.oval(...e(2, 14).slice(0, 2), 25, 24, look.badge[3], {op:.35})+swirl(P, ...e(0, 9).slice(0, 2), 19, look.badge)
  +P.cel(thumb, [S.shade, S.base, S.hi], {by:[-5, -6], hiBy:[-16, -14]})+outline([[734, 918], [720, 892], [711, 868], [712, 842], [724, 822], [742, 826], [748, 850], [752, 876]], 5.6, L.skin, {closed:false})+ink([[719, 834], [728, 828], [738, 832]], 2.6, L.soft, {a:.1, b:.1})
  // rolled cuff over the wrist
  +P.cel([[718, 930], [764, 918], [812, 934], [818, 966], [768, 982], [712, 966]], O, {by:[-7, -7], hiBy:[-26, -16], line:O[4], w:6, rimC, rimW:7});
 // --- neck and hood ---
 const neck = [[402, 560], [404, 660], [384, 740], [474, 836], [556, 740], [528, 660], [530, 560]];
 o.neck = P.fill(neck, S.base)+P.clip(neck, P.fill([[380, 560], [380, 660], [430, 716], [500, 730], [560, 716], [560, 560]], S.shade)+P.fill([[380, 560], [400, 650], [460, 690], [520, 680], [560, 640], [560, 560]], S.deep, .6))+outline(neck, 5, L.skin);
 const hoodIn = [[352, 672], [338, 720], [372, 780], [430, 820], [474, 836, 1], [520, 820], [574, 780], [606, 724], [592, 676], [560, 700], [530, 760], [474, 800, 1], [424, 762], [388, 706]], near = [[356, 668], [300, 686], [262, 728], [264, 790], [308, 840], [384, 862], [440, 856], [480, 836, 1], [430, 806], [386, 762], [362, 712]], far = [[588, 672], [640, 690], [676, 730], [676, 786], [640, 832], [570, 856], [514, 852], [468, 836, 1], [522, 804], [566, 760], [588, 712]];
 const roll = (p, far) => P.fill(shift(p, 2, 16), G[4], .4)+P.cel(p, G, {by:far ? [-16, -14] : [-8, -16], hiBy:far ? [-40, -30] : [-30, -36], line:G[4], w:6.5, rimC:far && rimC, rimW:8, rimDir:[1, -.4], extra:far ? ink([[640, 706], [630, 770], [560, 824]], 5, G[3], {a:.05, b:.05})+ink([[606, 700], [600, 760], [544, 812]], 4, G[3], {a:.05, b:.05}) : ink([[300, 712], [312, 780], [392, 834]], 5, G[3], {a:.05, b:.05})+ink([[336, 704], [348, 768], [416, 818]], 4, G[3], {a:.05, b:.05})});
 o.hood = P.fill(hoodIn, look.lining[1])+P.clip(hoodIn, P.fill(shift(hoodIn, 0, -22), look.lining[0]))+roll(far, 1)+roll(near, 0);
 o.clasp = P.oval(480, 866, 38, 40, G[4], {op:.35})+leaf(P, 480, 852, 50, .5, look.gold, look.goldLine, 5.5);
 // --- the braid, forward over the near shoulder ---
 const b = plait(P, look.braid.path, t => look.braid.width-26*t, H, {n:look.braid.n, w:6, kick:look.kick}), t = (u, v, k) => b.at(1+u, v, k);
 const tuft = [t(.0, -.62, 1), t(.12, -.86), t(.26, -.5), t(.42, -.1, 1), t(.3, .06), t(.36, .5, 1), t(.22, .62), t(.1, .92), t(0, .62, 1)];
 o.braid = P.cel(tuft, [H.shade, H.base, H.lift], {by:[-8, -4], hiBy:[-26, -8], line:H.line, w:6, extra:ink([t(0, -.2), t(.16, -.3), t(.36, -.14)], 3, H.line, {a:.8, b:.05})+ink([t(0, .2), t(.16, .3), t(.3, .34)], 3, H.line, {a:.8, b:.05})})+b.svg+P.cel([t(-.03, -.8, 1), t(-.03, .8, 1), t(.05, .86, 1), t(.05, -.86, 1)], look.gold, {by:[-5, -4], hiBy:[-20, -10], line:look.goldLine, w:5.5, extra:ink([t(.01, -.9), t(.018, 0), t(.01, .9)], 3, look.goldLine, {a:.8, b:.8, op:.7})});
 return {tail:'', back, arms:o.arms, body:o.body, sleeves:o.sleeves, neck:o.neck, near:o.near, scarf:o.hood+o.clasp+o.braid, head:front};
}
