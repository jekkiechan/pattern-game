// Lumi (id yuki), keeper of the lake: looks 18, has outlived a glacier or two. Very calm, very dry, quietly amused.
// For the figure. Build: slim and very upright, a long neck, narrow sloping shoulders, all the width in the sleeves.
// Hair (geo): `cut` locks end blunt. `front` fringe level with the brows, side panels over the ears to the jaw; `behind` and `rear` one level edge to the nape. LOOK.braid is the thin plait from her right temple to the collarbone, in head units, with a navy bead.
// Clothes: `ice` robe to the ankles, crossed left over right (navy collar band, then an ice one, then white), `navy` sash with ripples in crystal[1]; sleeves as wide as they are long, open at the wrist with a navy edge.
//   `crystal` pendant on a navy cord. `china` cup with green tea in the right hand, always steaming; the left hand inside its sleeve. White socks, navy sandals.
// Read by eye: a long oval face under a bob cut with a ruler, one thin braid, half-closed eyes, wide sleeves, a teacup that is always steaming.
import {ink, outline, rim, shift} from '../pen.js';
import {head} from '../head.js';
import {maw, tuck} from '../lips.js';
import {plait} from '../plait.js';
export const LOOK = {
 skin:{base:'#f7d2be', hi:'#ffead9', shade:'#d9979a', deep:'#a5617a', warm:'#eeb2a6', blush:'#ea7a84'},
 hair:{deep:'#5a5590', shade:'#8f8abf', base:'#bfbce2', lift:'#dcdbf4', sheen:'#ffffff', line:'#2a2650', root:'#aaa6d4'},
 eye:{white:'#fbfcff', ring:'#1d3560', top:'#2f5688', mid:'#5b94c6', low:'#8cc6e8', glow:'#c9f0ff', spark:'#ffffff', pupil:'#14234a'},
 line:{lash:'#1f1b40', lid:'#95607a', skin:'#61324c', soft:'#a06a80', lip:'#84384f', mouth:'#4a1c3c'},
 ice:['#86a8d2', '#b9d7f0', '#e6f5ff', '#6484b4', '#1f2c58'], navy:['#141c44', '#26356f', '#4c66ae', '#0c1230', '#090d24'], white:['#c3c9e6', '#f6f8ff', '#ffffff', '#949cc4', '#2b2f58'], china:['#a8bede', '#eef6ff', '#ffffff', '#6f8cba', '#1f2c58'], crystal:['#2f8ec4', '#6fd6f4', '#e2fbff', '#1d6496', '#12335e'],
 rim:'#a8ecff', kick:'#7f8fe0', lidTone:'#e5aca6', brow:{w:10.5, c:'#544e8a', hi:'#8f8ac4', halo:'#a5a1cf', lift:31}, lash:.86, glance:.02, sink:34, fit:[.94, 58, 8], pivot:[290, 900], nape:[462, 660],
 // Long and half shut: the upper lid runs almost straight, and there is a lot of it.
 lids:{in:[-.5, .24], out:[.57, .08], up:[[-.42, -.06, .34], [-.2, -.29, .44], [.1, -.36, .48], [.36, -.27, .4], [.5, -.08, .26]], dn:[[.44, .4, .34], [.16, .58, .6], [-.16, .57, .58], [-.4, .43, .3]], crease:[[-.36, -.56, .0], [-.04, -.86, -.12], [.32, -.78, -.12], [.6, -.42, -.06]], cast:[[.6, .04, .3], [.46, .08, .36], [.3, -.06, .46], [.06, -.14, .54], [-.2, -.08, .5], [-.4, .08, .38]], under:[[-.28, .54, .5], [0, .6, .6], [.26, .54, .5], [.46, .36, .3]], iris:[1.3, 1.2, .06], lashIn:[-.53, .22], lashOut:[.68, .02]}
};
LOOK.moods = {
 calm:{mouth:'calm', open:.84, near:{by:7, bi:1, bo:3}, far:{by:-1}, arch:.5, gaze:[.02, .02], lower:.12, tilt:-1.5, blush:.4},
 happy:{mouth:'laugh', open:.78, lower:.5, by:8, bi:3, bo:3, arch:.85, tilt:-4, lift:5, blush:.8, arm:-3, lean:-1},
 worried:{mouth:'wobble', open:.92, lower:.08, iris:1, bi:17, bo:-8, by:2, arch:.2, sweat:1, tilt:3, lift:-8, arm:2, gaze:[-.12, .12]},
 determined:{mouth:'level', open:.88, lower:.2, bi:-15, bo:8, by:-6, arch:.3, slant:.12, tilt:0, lift:4, arm:-3, lean:0},
 surprised:{mouth:'small', open:.94, lower:.09, bi:5, bo:4, by:10, arch:1.1, iris:1, tilt:-1, arm:2, lean:-1},
 sad:{mouth:'fall', open:.42, bi:14, bo:-11, by:-2, arch:.2, gaze:[-.14, .5], tilt:9, slant:-.12, lift:-10, arm:4}
};
LOOK.own = {
 // A straight, narrow nose with a real bridge.
 nose(P, {x, y, k}, look) {
  const S = look.skin, a = (u, v, c) => [x+u*k, y+v*k, c];
  return P.fill([a(5, -72), a(11, -46), a(13, -22), a(17, -4), a(12, 7), a(-2, 9), a(-10, 5), a(0, 1), a(5, -10), a(2, -36)], S.shade, .6)+P.oval(x-3*k, y-7*k, 5*k, 6*k, S.hi, {r:-18, op:.95})
   +ink([a(-9, 4), a(-2, 9), a(6, 8), a(14, 2)], 3.8*k, look.line.skin, {a:.05, b:.1, ta:.6, tb:.5})+ink([a(8, -66), a(11, -44), a(14, -20), a(17, -6)], 2.4*k, look.line.soft, {a:.02, b:.25, ta:.5, op:.6});
 },
 mouth(P, {x, y, k, far}, look, kind) {
  const L = look.line, S = look.skin, a = (u, v, c) => [x+u*k*(u > 0 ? far : 1), y+v*k, c], under = (u, v, w, h=4.4) => P.oval(x+u*k, y+v*k, w*k, h*k, S.shade, {op:.6});
  // The amusement is all in the far corner.
  if (kind === 'calm') return under(3, 18, 13)+ink([a(-26, 1), a(-10, 3), a(8, 3), a(24, -3), a(37, -14)], 5.2, L.lip, {a:.2, b:.35, ta:.4, tb:.4})+tuck([a(32, -18), a(38, -14), a(41, -8)], L, 3.6);
  if (kind === 'laugh') return under(3, 31, 13)+maw(P, L, [a(-32, -7), a(-14, -1), a(4, 0), a(24, -5), a(42, -17)], [a(34, 5), a(18, 18), a(0, 21), a(-18, 13)], {teeth:7, tongue:[x+3*k, y+20*k, 16*k, 8*k], w:5, wb:4})+tuck([a(-39, -9), a(-33, -7), a(-28, -3)], L, 3.6)+tuck([a(38, -20), a(44, -17), a(46, -10)], L, 3.6);
  if (kind === 'press') return under(2, 18, 14)+ink([a(-30, 8), a(-17, -1), a(-2, 3), a(12, -1), a(33, 9)], 5.6, L.lip, {a:.2, b:.2})+tuck([a(-31, 2), a(-29, 7), a(-25, 11)], L, 3.2);
  if (kind === 'level') return under(2, 17, 14)+ink([a(-28, 1), a(-10, 2), a(10, 1), a(30, -4)], 5.6, L.lip, {a:.35, b:.35})+tuck([a(28, -9), a(32, -4), a(33, 2)], L, 3.2);
  if (kind === 'small') return under(1, 29, 11)+maw(P, L, [a(-13, -4), a(-4, -10), a(7, -10), a(15, -3)], [a(18, 8), a(10, 19), a(-1, 21), a(-12, 17), a(-17, 7)], {tongue:[x, y+19*k, 11*k, 6*k], w:4.6, wb:4.4});
  if (kind === 'fall') return under(2, 18, 12)+ink([a(-28, 9), a(-13, 0), a(4, -2), a(19, 2), a(32, 12)], 5.4, L.lip, {a:.2, b:.2})+tuck([a(28, 16), a(34, 12), a(36, 6)], L, 3);
 }
};
// ---- hair: every end is cut straight. A fringe level with the brows, a front panel over the ear to the jaw, a shorter back ----
const sheen = [.44, .58];
LOOK.geo = {edge:13, casts:[1, 7], rims:[0], light:[300, 70, 540, 520], shine:[400, 170, 190, 90],
 cap:[[190, 430], [182, 336], [198, 240], [244, 160], [318, 104], [400, 78], [478, 74], [556, 88], [628, 130], [680, 196], [704, 274], [712, 360], [706, 440, 1], [660, 430], [640, 368, 1], [540, 366], [440, 366], [350, 370], [294, 376, 1], [250, 430]],
 behind:[{a:[[190, 300], [176, 460], [184, 640]], b:[[700, 300], [712, 460], [694, 640]], cut:1, sheen:0, z:-.5, strands:[[.1, .2, .95], [.28, .2, .95], [.72, .2, .95], [.9, .2, .95]], root:0}],
 front:[
  {root:.2, a:[[548, 90], [644, 131], [704, 216], [722, 340], [720, 490], [700, 650]], b:[[540, 92], [618, 172], [644, 274], [650, 400], [644, 540], [618, 672]], cut:1, sheen, strands:[[.3, .25, .97], [.62, .2, .97]], rim:[1, -.12]},
  // two tips that have grown out a little, under the fringe
  {a:[[448, 250], [444, 310], [450, 364], [466, 404]], b:[[482, 250], [480, 310], [476, 360], [466, 404]], sheen:0, strands:[], root:.75, root0:.4, under:0},
  {a:[[556, 260], [560, 310], [566, 350], [582, 392]], b:[[596, 260], [598, 310], [596, 354], [582, 392]], sheen:0, strands:[], root:.75, root0:.4, under:0},
  // the fringe, from the far side to the near one
  {a:[[508, 82], [532, 180], [542, 276], [546, 354]], b:[[560, 90], [612, 178], [636, 270], [640, 370]], cut:1, sheen:[.5, .66], strands:[[.5, .2, .97]]},
  {a:[[476, 80], [462, 180], [454, 280], [456, 356]], b:[[520, 82], [540, 180], [550, 276], [556, 374]], cut:1, sheen:[.5, .66], strands:[[.35, .2, .97], [.7, .3, .97]]},
  {a:[[446, 80], [400, 174], [374, 280], [364, 378]], b:[[486, 80], [470, 180], [464, 280], [470, 364]], cut:1, sheen:[.5, .66], strands:[[.35, .2, .97], [.7, .3, .97]]},
  {a:[[420, 82], [342, 160], [302, 270], [288, 388]], b:[[452, 82], [410, 174], [386, 280], [382, 368]], cut:1, sheen:[.5, .66], strands:[[.45, .2, .97]]},
  // near side: back panel, then the longer front one
  {root:.2, a:[[440, 78], [290, 110], [196, 216], [170, 350], [168, 500], [180, 648]], b:[[440, 86], [330, 146], [262, 250], [246, 380], [246, 520], [262, 668]], cut:1, sheen, strands:[[.3, .25, .97], [.62, .2, .97]], back:[-1, -.2]},
  {a:[[446, 82], [334, 140], [262, 250], [242, 380], [240, 520], [252, 674]], b:[[452, 88], [368, 170], [314, 274], [302, 390], [306, 540], [330, 700]], cut:1, sheen, strands:[[.3, .25, .97], [.62, .2, .97]]}],
 // seen from behind: three straight panels to the nape, cut level
 rear:[
  {a:[[430, 80], [250, 150], [190, 300], [180, 640]], b:[[440, 90], [350, 180], [326, 320], [330, 640]], cut:1, sheen},
  {a:[[460, 80], [640, 150], [704, 300], [712, 640]], b:[[450, 90], [540, 180], [566, 320], [562, 640]], cut:1, sheen},
  {a:[[430, 86], [340, 190], [316, 330], [320, 650]], b:[[470, 86], [550, 190], [574, 330], [572, 650]], cut:1, sheen}],
 face:[[290, 330], [284, 410], [287, 478], [300, 540], [330, 598], [376, 642], [430, 667], [476, 673], [516, 660], [554, 622], [590, 566], [618, 502], [630, 452], [624, 408], [632, 350], [628, 250], [560, 150], [400, 140], [296, 230]],
 tone:{light:[350, 500, 90, 100], warm:[[650, 380], [610, 404], [607, 460], [584, 520], [544, 580], [500, 624], [450, 640], [380, 624], [450, 700], [560, 690], [680, 540]], shade:[[650, 380], [616, 408], [614, 462], [594, 524], [552, 588], [508, 636], [452, 654], [392, 640], [450, 700], [560, 690], [680, 540]], side:[[250, 400], [318, 404], [318, 480], [324, 560], [346, 622], [380, 650], [300, 640], [250, 500]], blush:[[366, 540, 60, 34], [590, 540, 42, 32]]},
 near:{x:392, y:466, w:92, h:58, s:-1}, far:{x:564, y:466, w:76, h:56, s:1}, nose:{x:494, y:538, k:.96}, mouth:{x:480, y:596, k:1}};
// The braid hangs from the temple, over the front panel and on to the robe.
LOOK.braid = {path:[[334, 262], [302, 360], [288, 480], [286, 600], [294, 700], [300, 770]], width:30, n:17};
LOOK.tuck = P => { const H = LOOK.hair, N = LOOK.navy, C = LOOK.crystal, b = plait(P, LOOK.braid.path, LOOK.braid.width, H, {n:LOOK.braid.n, w:4.2, sheen:0}), t = (u, v, k) => b.at(1+u, v, k); return P.fill(shift([[334, 262], [318, 360], [304, 480], [302, 600], [310, 700], [316, 770], [290, 770], [280, 600], [280, 480], [296, 360]], 12, 10), H.deep, .5)+b.svg+P.cel([t(.02, -.6, 1), t(.07, -.8), t(.15, 0, 1), t(.07, .8), t(.02, .6, 1)], [H.shade, H.base, H.lift], {by:[-4, -2], line:H.line, w:4.2})+P.cel([t(-.03, -.85, 1), t(-.03, .85, 1), t(.03, .85, 1), t(.03, -.85, 1)], N, {by:[-4, -3], hiBy:[-14, -6], line:N[4], w:4.4})+P.oval(...t(0, 0).slice(0, 2), 6.5, 6.5, C[4])+P.oval(...t(0, 0).slice(0, 2), 4.6, 4.6, C[1])+P.oval(...t(-.004, .16).slice(0, 2), 1.8, 1.8, '#fff'); };
export function draw(P, look, m) {
 const S = look.skin, L = look.line, I = look.ice, N = look.navy, W = look.white, T = look.china, C = look.crystal, o = {}, rimC = look.rim, [back, front] = head(P, look, m);
 const folds = (list, c, op=1) => list.map(p => P.fill(p, c, op)).join(''), seam = (pts, c, w=4) => ink(pts, w, c, {a:.05, b:.6, ta:.6, tb:.2});
 // A folded edge: a band of cloth between two lines, with its own shade and ink.
 const band = (a, b, c, more='') => { const p = [...a.map((q, i) => [q[0], q[1], i === 0 || i === a.length-1 ? 1 : 0]), ...[...b].reverse().map((q, i) => [q[0], q[1], i === 0 || i === b.length-1 ? 1 : 0])]; return P.cel(p, c, {by:[-7, -5], hiBy:[-22, -8], line:c[4], w:5.2, extra:more}); };
 // Lake ripples, the only pattern she wears.
 const ripple = (x, y, r, c, op=.9) => [1, .66, .34].map((k, i) => ink([[x-r*k, y+r*.16*k], [x-r*.6*k, y-r*.22*k], [x, y-r*.34*k], [x+r*.6*k, y-r*.22*k], [x+r*k, y+r*.16*k]], 5-i*.8, c, {a:.05, b:.05, op})).join('');
 // --- robe ---
 const body = [[404, 800], [320, 826], [272, 880], [280, 980], [292, 1100], [270, 1330, 1], [690, 1330, 1], [668, 1100], [676, 980], [684, 880], [640, 826], [548, 800]];
 o.body = P.fill(body, I[0])+P.clip(body, [P.fill(shift(body, -40, -8), I[1]), P.fill([[330, 860], [400, 900], [420, 1010], [390, 1130], [330, 1120], [310, 980]], I[2], .8),
  folds([[[640, 900, 1], [600, 1000], [588, 1150, 1], [636, 1090], [660, 990]], [[560, 940, 1], [520, 1040], [500, 1170, 1], [548, 1100], [570, 1010]], [[330, 1010, 1], [330, 1090], [312, 1180, 1], [354, 1110], [352, 1050]]], I[0], .9),
  P.fill([[380, 790], [420, 880], [480, 930], [560, 890], [610, 800]], I[0], .7)].join(''))+outline(body, 6, I[4]);
 // Collars: white, pale and navy, the near side first and the far side over it.
 const near = [[404, 770], [430, 860], [488, 944]], far = [[546, 770], [530, 850], [470, 960], [404, 1070], [366, 1190]], off = (l, x, y) => l.map(p => [p[0]+x, p[1]+y]);
 o.collar = band(off(near, 0, 0), off(near, -18, 6), W)+band(off(near, -16, 4), off(near, -34, 12), I)+band(off(near, -32, 10), off(near, -68, 26), N, ink(off(near, -44, 14), 3, N[2], {a:1, b:1}))
  +band(off(far, 0, 0), off(far, 18, 4), W)+band(off(far, 16, 3), off(far, 34, 9), I)+band(off(far, 32, 8), off(far, 70, 20), N, ink(off(far, 44, 12), 3, N[2], {a:1, b:1}));
 const sash = [[284, 1166, 1], [380, 1186], [500, 1188], [676, 1164, 1], [690, 1340, 1], [270, 1340, 1]];
 o.sash = P.cel(sash, N, {by:[-20, -6], hiBy:[-120, -14], line:N[4], w:6, extra:[[360, 1262], [470, 1246], [580, 1262]].map(([x, y]) => ripple(x, y, 44, C[1], .75)).join('')+ink([[280, 1184], [380, 1204], [500, 1206], [680, 1182]], 4, C[1], {a:1, b:1, op:.8})});
 // --- far arm folded across the waist, its hand inside the sleeve ---
 const fs = [[584, 812], [662, 836], [718, 900], [754, 1000], [772, 1110], [752, 1216], [690, 1290], [560, 1330], [430, 1330, 1], [410, 1240], [404, 1168, 1], [500, 1136], [580, 1090], [606, 1010], [598, 900]];
 o.far = P.fill(fs, I[0])+P.clip(fs, [P.fill(shift(fs, -22, -16), I[1]), P.clip(shift(fs, -22, -16), P.fill([[600, 820], [660, 850], [700, 930], [722, 1040], [690, 1100], [640, 1060], [620, 940]], I[2], .75)+P.fill([[430, 1150], [540, 1130], [610, 1130], [560, 1180], [450, 1206]], I[2], .7)),
   folds([[[604, 1010, 1], [660, 1080], [730, 1100, 1], [660, 1110], [600, 1080]], [[590, 1090, 1], [600, 1170], [560, 1270, 1], [640, 1190], [640, 1120]], [[500, 1140, 1], [500, 1210], [470, 1310, 1], [532, 1220], [534, 1150]], [[760, 1010, 1], [716, 1020], [676, 990, 1], [710, 1042], [764, 1050]]], I[0], .9),
   ripple(690, 1246, 62, W[1], .85), P.fill([[398, 1160], [438, 1150], [446, 1230], [464, 1340], [420, 1340], [404, 1240]], N[0]), P.fill([[398, 1160], [430, 1152], [436, 1230], [452, 1340], [420, 1340], [404, 1240]], N[1]), ink([[438, 1146], [446, 1232], [466, 1340]], 5, N[4], {a:1, b:1}), ink([[424, 1160], [430, 1240], [446, 1330]], 3, N[2], {a:1, b:1}),
   rim(fs, 10, rimC, {dir:[1, -.2], pow:1.8, op:.9})].join(''))+outline(fs, 6.5, I[4])+ink([[606, 1006], [584, 1088], [504, 1136]], 5, I[4], {a:.05, b:.4});
 // --- near arm: lifted, the wide sleeve fallen back from the wrist, a cup in the fingers ---
 const mouthB = [[8, 1034, 1], [40, 984], [110, 954], [186, 950, 1], [170, 1000], [100, 1040]], fall = [[340, 818], [286, 836], [240, 880], [186, 950, 1], [170, 998], [100, 1038], [8, 1034, 1], [-4, 1120], [2, 1220], [30, 1330, 1], [330, 1330, 1], [330, 1180], [342, 1040], [352, 920]];
 const arm = [[52, 906], [60, 960], [70, 1090], [160, 1090], [152, 950], [134, 896]], x = 88, y = 838;
 const c = (u, v, k) => [x+u, y+v, k], cup = [c(-50, -44, 1), c(50, -44, 1), c(47, 4), c(33, 40), c(16, 48), c(-16, 48), c(-33, 40), c(-47, 4)];
 const palm = [c(-58, -6), c(-66, 24), c(-52, 60), c(-34, 84), c(44, 78), c(60, 44), c(58, 10), c(40, 20), c(0, 40)], finger = (v, l, r) => { const p = [c(-60, v+3), c(-52, v-8), c(-20, v-10+r*.4), c(l-10, v-7+r), c(l, v+2+r), c(l-8, v+11+r), c(-20, v+11+r*.4), c(-54, v+13)]; return P.cel(p, [S.shade, S.base, S.hi], {by:[-3, -5], hiBy:[-10, -11], line:L.skin, w:4.6}); };
 const steam = (pts, w) => ink(pts, w+8, I[3], {a:.15, b:.02, ta:.4, tb:.7, op:.55})+ink(pts, w, '#ffffff', {a:.1, b:.02, ta:.4, tb:.7, op:.92});
 o.near = P.fill(mouthB, N[3])+outline(mouthB, 5, N[4])+P.cel(arm, [S.shade, S.base, S.hi], {by:[-16, -2], hiBy:[-44, -2], line:L.skin, w:5.6, extra:P.fill([[40, 990], [170, 960], [170, 1040], [40, 1040]], S.shade, .8)})
  +P.fill(fall, I[0])+P.clip(fall, [P.fill(shift(fall, -26, -10), I[1]), P.clip(shift(fall, -26, -10), P.fill([[300, 830], [240, 890], [200, 960], [190, 1050], [240, 1010], [290, 920]], I[2], .85)+P.fill([[20, 1070], [90, 1080], [110, 1160], [80, 1280], [30, 1260]], I[2], .75)),
   folds([[[176, 990, 1], [186, 1100], [160, 1310, 1], [216, 1180], [220, 1060]], [[110, 1040, 1], [124, 1130], [96, 1290, 1], [150, 1180], [146, 1080]], [[250, 960, 1], [270, 1060], [256, 1230, 1], [300, 1110], [296, 1010]]], I[0], .9),
   ripple(86, 1256, 66, W[1], .9), ripple(226, 1290, 60, W[1], .9),
   P.fill([[192, 938, 1], [178, 998], [104, 1040], [0, 1034, 1], [-10, 1070, 1], [110, 1080], [206, 1030], [228, 952, 1]], N[1]), P.clip([[192, 938, 1], [178, 998], [104, 1040], [0, 1034, 1], [-10, 1070, 1], [110, 1080], [206, 1030], [228, 952, 1]], P.fill([[214, 942], [196, 1010], [108, 1056], [0, 1052], [-10, 1074], [110, 1084], [210, 1034], [232, 950]], N[0], .8)), ink([[228, 952], [207, 1026], [112, 1078], [-10, 1068]], 5, N[4], {a:.8, b:1})+ink([[186, 936], [208, 942], [230, 953]], 5, N[4], {a:.8, b:.8}), ink([[200, 950], [184, 1004], [106, 1048], [2, 1044]], 3, N[2], {a:1, b:1})].join(''))+outline(fall, 6.5, I[4])
  +P.cel(palm, [S.shade, S.base, S.hi], {by:[-8, -8], line:L.skin, w:5.4})
  +P.cel(cup, T, {by:[-10, -4], hiBy:[-50, -4], line:T[4], w:5.6, extra:ink([c(-52, -18), c(-26, -10), c(0, -18), c(26, -26), c(54, -18)], 6, N[2], {a:1, b:1})+ink([c(-52, -4), c(-26, 4), c(0, -4), c(26, -12), c(54, -4)], 4, N[2], {a:1, b:1, op:.6})})
  +P.oval(x, y-44, 51, 13, T[4])+P.oval(x, y-44, 46.5, 9.5, T[1])+P.oval(x, y-42, 40, 7, '#7d9c4e')+P.oval(x-10, y-43.5, 18, 2.6, '#c4d98a', {op:.9})
  +finger(46, 18, 8)+finger(28, 28, 5)+finger(10, 32, 2)
  +P.cel([c(62, 40), c(66, 14), c(60, -14), c(48, -24), c(40, -14), c(44, 10), c(44, 34)], [S.shade, S.base, S.hi], {by:[-4, -5], line:L.skin, w:4.8})
  +steam([c(-14, -66), c(-34, -104), c(-6, -146), c(-26, -196), c(-8, -236)], 13)+steam([c(16, -62), c(32, -92), c(12, -126), c(30, -164), c(22, -186)], 10);
 // --- neck and the crystal ---
 const neck = [[418, 600], [418, 700], [398, 790], [480, 950], [556, 790], [524, 700], [526, 600]];
 const ruff = [[340, 806], [372, 768], [424, 744], [482, 738], [538, 744], [586, 764], [622, 800], [560, 850], [400, 850]];
 o.neck = P.cel(ruff, N, {by:[-6, 10], line:N[4], w:5.2, extra:P.fill(shift(ruff, 0, 26), N[3])+ink([[352, 796], [424, 752], [482, 746], [538, 752], [612, 794]], 3, N[2], {a:1, b:1})})+P.fill(neck, S.base)+P.clip(neck, P.fill([[400, 600], [400, 690], [440, 752], [496, 772], [560, 750], [560, 600]], S.shade)+P.fill([[400, 600], [410, 690], [460, 730], [520, 718], [560, 680], [560, 600]], S.deep, .4)+P.fill([[520, 780], [500, 860], [470, 950], [580, 900], [580, 780]], S.shade, .6))+outline(neck, 5, L.skin)
  +ink([[436, 820], [450, 846], [462, 856]], 3.4, L.soft, {a:.05, b:.4, op:.8})+ink([[520, 818], [504, 846], [492, 856]], 3.4, L.soft, {a:.05, b:.4, op:.8});
 const gem = [[474, 906, 1], [494, 926, 1], [492, 968, 1], [474, 1000, 1], [456, 968, 1], [454, 926, 1]];
 o.gem = ink([[410, 772], [434, 856], [474, 906]], 5, N[1], {a:.8, b:.8})+ink([[546, 772], [520, 856], [474, 906]], 5, N[1], {a:.8, b:.8})+P.glow(474, 952, 74, 84, C[1], .6)+P.fill(gem, C[1])+P.clip(gem, P.fill([[474, 906, 1], [496, 926, 1], [494, 970, 1], [474, 1002, 1], [480, 936, 1]], C[0])+P.fill([[474, 906, 1], [480, 936, 1], [454, 928, 1]], C[2])+P.fill([[454, 928, 1], [466, 934, 1], [472, 1000, 1], [456, 970, 1]], C[2], .75)+ink([[480, 936], [474, 1000]], 2.6, C[3], {a:.8, b:.4}))+outline(gem, 5, C[4])+P.cel([[464, 900, 1], [484, 900, 1], [490, 916], [474, 922], [458, 916]], W, {by:[-3, -3], line:W[4], w:4});
 return {tail:'', back, arms:'', body:o.body, sleeves:'', neck:o.neck+o.collar+o.gem+o.sash+o.far, near:o.near, scarf:'', head:front};
}
