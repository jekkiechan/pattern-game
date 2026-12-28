// The trainer: the player's own kid. Shapes are in portrait units, 900 x 1200, the head turned a little to the right.
import {ink, outline, rim, shift} from '../pen.js';
import {grip, launcher, ribbon, swirl} from '../kit.js';
import {head} from '../head.js';
export const LOOK = {
 skin:{base:'#f8c8a0', hi:'#ffe3c6', shade:'#e29b78', deep:'#c06c55', warm:'#f3a981', blush:'#f2705e'},
 hair:{deep:'#0d0d1a', shade:'#191a30', base:'#282a47', lift:'#3f4570', sheen:'#7d8ccb', line:'#08080f'},
 eye:{white:'#fffaf3', ring:'#26100c', top:'#34140b', mid:'#6b3216', low:'#a45a28', glow:'#e79a4e', spark:'#ffd690', pupil:'#160707'},
 line:{lash:'#160d18', lid:'#9a4a3c', skin:'#74302a', soft:'#b0604c', lip:'#7a2a2a', mouth:'#5a1220', out:'#241126'},
 shirt:['#a3182e', '#de2c35', '#f7544a', '#6d0f26', '#3a0818'], white:['#b4b9d6', '#f1f1f6', '#ffffff', '#8b8fb2', '#2a2540'], black:['#0e0f1c', '#24263c', '#474c70', '#0a0a14', '#07070f'],
 scarf:['#d98a12', '#ffc62e', '#ffe57a', '#b86a08', '#5c2f06'], belt:['#5a3422', '#9a6a44'], gold:['#a8660f', '#f4b733', '#ffe99a'], goldLine:'#4a2a08', badge:['#8a5410', '#f2b632', '#ffe68a', '#4a2a08', '#1b2350'], rim:'#a8ecff', kick:'#5673d6', brow:{w:18, c:'#17142a', hi:'#45426a', halo:'#e8ac88', lift:24}, lash:1.08, glance:.03
};
// Root to tip, far side first: the order they are laid on the head.
const CAP = [[214, 452], [186, 392], [180, 326], [190, 252], [228, 180], [296, 116], [380, 82], [462, 72], [548, 84], [622, 124], [672, 188], [696, 262], [696, 330], [676, 400, 1], [650, 372], [634, 322], [600, 262], [566, 214, 1], [470, 300], [380, 340], [312, 360], [300, 410], [284, 470, 1], [262, 430]];
const LOCKS = {
 behind:[
  {a:[[230, 380], [208, 450], [212, 510], [200, 566]], b:[[320, 430], [292, 510], [252, 552], [200, 566]], sheen:0, z:-.45},
  {a:[[232, 200], [186, 290], [176, 370], [172, 430], [140, 492]], b:[[290, 300], [262, 400], [232, 450], [190, 484], [140, 492]], sheen:0, z:-.55}
 ],
 front:[
  {a:[[250, 290], [250, 370], [262, 430], [284, 488]], b:[[340, 290], [318, 370], [306, 430], [284, 488]], sheen:0, flat:1, z:.1},
  {a:[[540, 90], [634, 108], [696, 180], [718, 262], [738, 346]], b:[[552, 150], [630, 200], [668, 262], [694, 316], [738, 346]], sheen:[.36, .5], strands:[[.5, .2, .85]]},
  {a:[[556, 130], [640, 180], [684, 252], [694, 330], [676, 438]], b:[[566, 206], [606, 262], [632, 320], [648, 374], [676, 438]], sheen:[.34, .48], strands:[[.5, .2, .8]]},
  {a:[[452, 76], [324, 92], [226, 162], [184, 258], [126, 344]], b:[[440, 130], [336, 180], [262, 260], [204, 322], [126, 344]], back:[-1, -.5], sheen:[.44, .58], strands:[[.5, .2, .85]]},
  {a:[[490, 80], [370, 104], [284, 180], [244, 280], [192, 386]], b:[[500, 150], [400, 214], [330, 296], [272, 358], [192, 386]], sheen:[.42, .56], strands:[[.42, .16, .85], [.7, .3, .7]]},
  {a:[[530, 96], [424, 134], [348, 202], [306, 282], [254, 384]], b:[[546, 170], [476, 240], [412, 296], [336, 346], [254, 384]], sheen:[.38, .52], strands:[[.36, .16, .88], [.66, .25, .75]]},
  {a:[[562, 128], [494, 170], [446, 228], [420, 284], [376, 342]], b:[[570, 206], [556, 252], [518, 294], [456, 327], [376, 342]], sheen:[.34, .49], strands:[[.5, .16, .85]]},
  {a:[[360, 100], [316, 72], [266, 66], [206, 92]], b:[[270, 150], [270, 118], [250, 96], [206, 92]], sheen:0, root:.4, root0:.5, under:0, strands:[], back:[-1, -.4], z:-.4},
  {a:[[500, 86], [430, 42], [356, 22], [274, 34]], b:[[392, 128], [378, 92], [340, 58], [274, 34]], sheen:0, root:.5, root0:.42, under:0, strands:[[.5, .4, .85]], z:-.3}
 ]
};
export const GEO = {cap:CAP, edge:14, ...LOCKS, rims:[1], casts:[1, 7],
 face:[[276, 330], [270, 410], [276, 476], [292, 530], [330, 585], [388, 625], [442, 647], [486, 650], [526, 632], [570, 590], [609, 538], [635, 484], [641, 444], [632, 404], [642, 350], [640, 250], [560, 150], [400, 140], [290, 230]],
 near:{x:384, y:456, w:102, h:98, s:-1}, far:{x:570, y:456, w:86, h:96, s:1}, nose:{x:496, y:517, k:.95}, mouth:{x:484, y:572}};
LOOK.geo = GEO;
export const tail = (P, look, t=0, wind=1) => { const c = look.scarf; return ribbon(P, {from:[352, 716], angle:Math.PI+.16*wind, length:190, width:62, waves:.9, swing:22*wind, phase:2.4+t, droop:30, c}).svg+ribbon(P, {from:[340, 724], angle:Math.PI-.06+Math.sin(t*.37)*.04, length:270, width:84, waves:1.05, swing:30*wind, phase:.9+t, droop:20, c}).svg; };
export function draw(P, look, m, {t=0}={}) {
 const S = look.skin, L = look.line, R = look.shirt, W = look.white, B = look.black, Y = look.scarf, o = {}, rimC = look.rim, [back, front] = head(P, look, m), still = look.pose === 'still';
 // --- the scarf's two ends, streaming out behind the near shoulder ---
 if (!still) o.tail = tail(P, look, t);
 // In still air the end just hangs down the front.
 else { o.tail = ''; o.over = ribbon(P, {from:[404, 800], angle:Math.PI/2+.03, length:250, width:80, waves:.5, swing:2, flare:.12, c:Y, twist:0}).svg; }
 // --- arms ---
 const farArm = [[632, 930], [638, 1010], [656, 1090], [668, 1160], [670, 1230, 1], [736, 1230, 1], [744, 1160], [742, 1080], [730, 1000], [716, 920]];
 const downArm = [[172, 930], [156, 1010], [150, 1090], [152, 1160], [158, 1230, 1], [228, 1230, 1], [240, 1160], [256, 1090], [270, 1010], [282, 930]];
 const nearArm = [[172, 930], [150, 1010], [140, 1080], [156, 1124], [200, 1142], [270, 1130], [360, 1102, 1], [350, 1036, 1], [290, 1052], [262, 1040], [268, 1000], [282, 930]];
 const arm = (p, far) => P.cel(p, [S.shade, S.base, S.hi], {by:far ? [-20, -4] : [-10, -20], hiBy:far ? [-50, -4] : [-30, -44], mid:S.warm, line:L.skin, w:6, rimC:far && rimC, rimW:9, rimDir:[1, 0], extra:P.fill(far ? [[600, 900], [760, 900], [760, 984], [700, 1016], [620, 1012]] : [[130, 900], [300, 900], [300, 1022], [214, 1030], [130, 992]], S.shade, .95)});
 const farSleeve = [[590, 716], [652, 736], [700, 788], [730, 868], [750, 944, 1], [694, 978], [628, 978, 1], [620, 900], [606, 820]], nearSleeve = [[322, 716], [254, 738], [200, 792], [166, 870], [146, 950, 1], [208, 990], [290, 988, 1], [302, 900], [322, 820]];
 const cuff = far => far ? [[[744, 922], [694, 956], [622, 954]], [[738, 896], [690, 928], [618, 926]]] : [[[152, 928], [212, 966], [296, 962]], [[158, 902], [214, 938], [300, 934]]];
 const sleeve = (p, far) => { const c = cuff(far), band = (edge, w, col) => `<path d="${ink(edge, w, col, {a:1, b:1}).match(/d="([^"]+)"/)[1]}" fill="${col}"/>`; const yoke = far ? [[570, 700], [650, 726], [702, 786], [716, 838, 1], [676, 846], [640, 800], [590, 772]] : [[350, 700], [252, 728], [196, 790], [178, 842, 1], [226, 856], [268, 806], [340, 772]];
  return P.fill(p, R[0])+P.clip(p, [P.fill(shift(p, -18, -10), R[1]), P.fill(shift(p, far ? -62 : -82, -30), R[2], .6),
   // Folds that hang from the shoulder and bunch at the cuff.
   P.fill(far ? [[612, 846, 1], [648, 880], [700, 888, 1], [650, 900], [612, 896]] : [[316, 846, 1], [276, 882], [222, 890, 1], [272, 906], [316, 902]], R[0], .9), P.fill(far ? [[760, 826, 1], [722, 856], [690, 860, 1], [724, 872], [760, 868]] : [[150, 856, 1], [190, 880], [226, 878, 1], [190, 894], [150, 892]], R[0], .8),
   P.fill(yoke, W[1]), P.clip(yoke, P.fill(shift(yoke, far ? 26 : 30, 24), W[0], .75)), outline(yoke, 5, B[1], {press:0, a:1}),
   band(c[0], 48, W[1]), band(c[0], 26, B[1]), band(c[1], 3.4, R[4]), P.fill(far ? [[720, 860], [760, 930], [740, 1000], [700, 1000], [712, 930]] : [[262, 890], [312, 890], [300, 1000], [258, 1000], [268, 950]], '#2a1040', .28), far ? rim(p, 10, rimC, {dir:[1, -.3], pow:1.8, op:.9}) : ''].join(''))+outline(p, 6.5, R[4]); };
 // --- body ---
 const body = [[372, 700], [306, 722], [280, 790], [290, 880], [300, 960], [296, 1050], [282, 1134, 1], [380, 1158], [500, 1162], [640, 1136, 1], [630, 1050], [622, 960], [630, 870], [636, 790], [604, 720], [540, 700]];
 const pants = [[292, 1110], [284, 1230, 1], [648, 1230, 1], [632, 1110]];
 o.arms = arm(farArm, 1)+ink([[652, 1070], [668, 1078], [688, 1074]], 3.6, L.soft, {a:.05, b:.05}); o.near = still ? arm(downArm)+ink([[242, 1082], [226, 1090], [206, 1086]], 3.6, L.soft, {a:.05, b:.05}) : arm(nearArm)+ink([[262, 1040], [240, 1050], [222, 1048]], 4, L.skin, {a:.8, b:.05, ta:.05, tb:.9})+launcher(P, 404, 962, .92)+grip(P, 400, 1064, look, .96);
 const belt = P.fill(pants, B[1])+P.clip(pants, P.fill([[560, 1100], [600, 1240], [700, 1240], [660, 1100]], B[0])+P.fill([[280, 1146], [380, 1170], [500, 1174], [650, 1148], [650, 1184], [500, 1212], [380, 1208], [280, 1182]], look.belt[0])+P.fill([[280, 1146], [380, 1170], [500, 1174], [650, 1148], [650, 1156], [500, 1183], [380, 1179], [280, 1155]], look.belt[1]))+outline(pants, 6, B[4])+(still ? '' : P.cel([[560, 1140, 1], [622, 1128, 1], [628, 1206, 1], [566, 1218, 1]], ['#141a3e', '#27357a', '#4a62c0'], {line:'#0b0e26', w:5, by:[-7, -7], hiBy:[-24, -20]})+P.oval(594, 1172, 13, 13, '#4a2a08')+P.oval(594, 1172, 10, 10, '#f4b733'))+P.cel([[420, 1150, 1], [486, 1152, 1], [486, 1206, 1], [420, 1204, 1]], look.gold, {line:look.goldLine, w:5, by:[-5, -5], hiBy:[-20, -16]})+P.fill([[434, 1164, 1], [472, 1166, 1], [472, 1192, 1], [434, 1190, 1]], look.belt[0]);
 const fold = (pts, op=1) => P.fill(pts, R[0], op);
 o.body = belt+P.fill(body, R[0])+P.clip(body, [P.fill(shift(body, -30, -10), R[1]),
  P.fill([[330, 800], [420, 840], [470, 920], [440, 1010], [360, 1000], [320, 900]], R[2], .5),
  // Pulls from the armpits, a soft crease under the chest, bunching over the belt.
  fold([[292, 850, 1], [340, 884], [392, 896, 1], [340, 908], [292, 896]]), fold([[640, 846, 1], [604, 888], [556, 906, 1], [606, 918], [640, 900]]),
  fold([[290, 1010, 1], [360, 1052], [440, 1062, 1], [362, 1078], [290, 1060]], .85), fold([[640, 1000, 1], [580, 1050], [500, 1072, 1], [584, 1082], [644, 1056]], .9), fold([[286, 1110], [360, 1124], [440, 1118, 1], [380, 1142], [330, 1170], [280, 1160]], .9), fold([[640, 1096], [580, 1116], [520, 1112, 1], [572, 1140], [640, 1160]], .9),
  // The scarf's shadow on the chest.
  P.fill([[310, 740], [350, 812], [450, 856], [560, 830], [620, 750], [560, 690], [380, 690]], R[0]),
  // A breeze printed in the cloth.
  ink([[284, 1120], [360, 1030], [470, 1000], [640, 1040]], 26, R[0], {a:.1, b:.1, op:.4}), ink([[284, 1160], [380, 1072], [500, 1050], [640, 1092]], 13, R[0], {a:.1, b:.1, op:.4}),
  // Hem: a turned edge with its stitching.
  ink([[276, 1112], [380, 1136], [500, 1140], [644, 1114]], 3, R[3], {a:1, b:1, op:.8}), ink([[276, 1120], [380, 1144], [500, 1148], [644, 1122]], 2, R[2], {a:1, b:1, op:.7})].join(''))
  +ink([[292, 868], [344, 892], [396, 898]], 4, R[3], {a:.9, b:.05, tb:.8, ta:.05})+ink([[632, 868], [604, 896], [554, 908]], 4, R[3], {a:.9, b:.05, tb:.8, ta:.05})+ink([[294, 1040], [350, 1068], [420, 1074]], 3.6, R[3], {a:.9, b:.05, tb:.8, ta:.05})+ink([[632, 1030], [590, 1068], [520, 1082]], 3.6, R[3], {a:.9, b:.05, tb:.8, ta:.05})+outline(body, 6.5, R[4]);
 // Button band.
 const strip = [[458, 780, 1], [496, 780, 1], [494, 936], [476, 946], [456, 936]];
 o.body += P.fill(strip, R[1])+P.clip(strip, P.fill([[484, 780], [500, 780], [498, 950], [482, 950]], R[0]))+outline(strip, 3.6, R[3])+[872, 916].map(y => P.oval(476, y, 7.5, 8, W[4])+P.oval(475, y-1, 5.5, 6, W[1])).join('');
 o.sleeves = sleeve(farSleeve, 1); o.near += sleeve(nearSleeve, 0);
 // --- collar: wings lie on the shirt, under the scarf ---
 const wing = (p, edge) => P.fill(p, R[1])+P.clip(p, P.fill(shift(p, 16, 26), R[0], .5)+ink(edge, 34, W[1], {a:1, b:1})+ink(edge, 15, B[1], {a:1, b:1}))+outline(p, 5.5, R[4]);
 const wn = [[356, 716], [332, 762], [372, 860, 1], [420, 846], [468, 800, 1], [440, 740]], wf = [[590, 716], [612, 758], [580, 856, 1], [536, 842], [492, 800, 1], [520, 740]];
 o.collar = P.fill(shift(wn, 6, 14), R[3], .6)+P.fill(shift(wf, 4, 14), R[3], .6)+wing(wn, [[326, 750], [372, 860], [474, 796]])+wing(wf, [[618, 746], [580, 856], [486, 796]]);
 o.badge = P.g('badge', P.oval(571, 916, 33, 35, R[3], {op:.6})+swirl(P, 566, 908, 28, look.badge));
 // --- neck ---
 const neck = [[398, 560], [398, 650], [376, 720], [450, 770], [548, 716], [528, 650], [530, 560]];
 o.neck = P.fill(neck, S.base)+P.clip(neck, P.fill([[380, 560], [380, 650], [430, 700], [500, 712], [560, 700], [560, 560]], S.shade)+P.fill([[380, 560], [400, 640], [460, 668], [520, 660], [560, 620], [560, 560]], S.deep, .55))+outline(neck, 5, L.skin);
 // --- scarf: two loose turns ---
 const low = [[332, 706], [318, 746], [350, 798], [420, 830], [486, 832], [560, 806], [608, 754], [602, 706], [560, 700], [460, 740], [380, 706]], top = [[346, 654], [324, 690], [340, 736], [404, 780], [474, 790], [548, 768], [598, 722], [604, 680], [572, 642], [536, 682], [462, 712], [392, 692]];
 const crease = (a, w=5) => ink(a, w, Y[3], {a:.05, b:.05});
 o.scarf = P.cel(low, Y, {by:[-10, -16], hiBy:[-40, -30], line:Y[4], w:6.5, extra:crease([[352, 776], [420, 806], [500, 808]])+crease([[596, 744], [560, 782], [510, 800]])})
  +P.cel(top, Y, {by:[-8, -20], hiBy:[-30, -28], line:Y[4], w:6.5, rimC, rimW:7, rimDir:[1, -.4], extra:P.fill([[380, 640], [400, 700], [462, 726], [540, 700], [580, 640]], Y[0], .85)+crease([[344, 700], [390, 744], [460, 762], [520, 754]], 6)+crease([[600, 694], [566, 736], [510, 760]], 6)+crease([[336, 716], [372, 748], [410, 764]], 4.5)});
 return {tail:o.tail, back, arms:o.arms, body:o.body, sleeves:o.sleeves, near:o.near, neck:o.neck, scarf:o.collar+o.badge+o.scarf, head:front, over:o.over || ''};
}
// ---- the island figure's clothes, in the same units and colours ----
GEO.rear = [ // the back of the head, drawn as seen from behind
 {a:[[470, 110], [330, 170], [252, 280], [226, 390], [196, 494]], b:[[450, 190], [380, 270], [330, 370], [280, 446], [196, 494]]},
 {a:[[540, 130], [650, 200], [700, 310], [690, 430], [600, 520]], b:[[500, 150], [560, 260], [596, 360], [610, 450], [600, 520]]},
 {a:[[440, 150], [382, 240], [334, 350], [316, 450], [276, 560]], b:[[470, 210], [444, 310], [416, 410], [360, 500], [276, 560]]},
 {a:[[500, 140], [532, 260], [530, 380], [516, 480], [470, 580]], b:[[560, 170], [612, 290], [620, 400], [570, 520], [470, 580]]},
 {a:[[450, 140], [430, 260], [408, 380], [398, 490], [370, 596]], b:[[520, 170], [536, 310], [512, 430], [456, 530], [370, 596]]}
];
LOOK.figure = {tall:0, wide:1,
 tails:[{from:[-90, 722, -70], dir:[-.75, .02, -.62], length:330, width:92, waves:1.05, swing:34, phase:.9, droop:40}, {from:[-60, 716, -84], dir:[-.5, .22, -.8], length:230, width:70, waves:.9, swing:24, phase:2.4, droop:40}],
 dress({still, loft, blob, put, ty, look, T, smooth, dye, launcher=true}) {
  const Y = look.scarf, B = look.black, R = look.shirt, W = look.white;
  // Two turns of scarf.
  const turn = (y, a, b, r, tilt, z) => { const g = new T.TorusGeometry(1, r/a, 10, 34), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = Math.atan2(q.getY(i), q.getX(i)), d = Math.hypot(q.getX(i), q.getY(i)), v = Math.atan2(q.getZ(i), d-1), k = 1+.13*Math.sin(u*5+v*2+y)+.06*Math.sin(u*9-v*3); q.setXYZ(i, Math.cos(u)*(1+(d-1)*k), Math.sin(u)*(1+(d-1)*k), q.getZ(i)*k); } g.rotateX(Math.PI/2); g.scale(a, a*.92, b); g.rotateX(tilt); return smooth(dye(g.translate(0, ty(y), z), Y, Y[4])); };
  still.push(turn(738, 106, 96, 44, .2, 4), turn(686, 94, 84, 42, .26, 0));
  // Joggers' seat, belt, and the launcher on the hip.
  still.push(loft([[1118, 160, 110], [1150, 166, 114], [1200, 160, 112], [1236, 120, 96]].map(([y, a, b]) => ({p:[0, ty(y), 0], r:[a, b]})), 28, B, B[4], {aim:false, sq:2.3}));
  still.push(loft([[1140, 174, 122], [1174, 174, 122]].map(([y, a, b]) => ({p:[0, ty(y), 0], r:[a, b]})), 28, look.belt, '#2a140a', {aim:false, sq:2.3}));
  const N = look.ghost ? [B[1], R[1]] : ['#1a2458', '#3350b4'], G = look.ghost ? [W[0], W[1]] : ['#b87414', '#f4b733'], C = look.ghost ? ['#d9ceff', '#fff'] : ['#1286b8', '#4fdcf8'], ring = (r, t, c, l) => dye(new T.TorusGeometry(r, t, 8, 22), c, l), hip = (g, x, y, z) => put(g, x, y, z).applyMatrix4(new T.Matrix4().makeRotationY(1.15)).translate(152, ty(1160), 58);
  if (launcher) still.push(hip(smooth(put(blob(1, N, '#0b0e26', 18), 0, 0, 0, {s:[58, 50, 32]})), 0, 0, 22), hip(ring(34, 9, G, '#4a2a08'), 0, 0, 46), hip(put(blob(1, C, '#0b3a5e', 12), 0, 0, 0, {s:[25, 25, 10]}), 0, 0, 48), hip(put(blob(1, N, '#0b0e26', 12), 0, 0, 0, {s:[17, 48, 15]}), -4, -66, 20));
 },
 arm({s, loft, blob, put, look, sk, L, smooth}) {
  const R = look.shirt, W = look.white, B = look.black, out = [];
  out.push(loft([{p:[s*-14, 34, 0], r:[34, 44], c:[W[0], W[1]]}, {p:[s*16, 18, 0], r:[62, 66]}, {p:[s*34, -26, 0], r:[74, 74]}, {p:[s*46, -66, 0], r:[80, 78], c:[B[0], B[1]]}, {p:[s*48, -73, 0], r:[81, 79], c:[R[0], R[1]]}, {p:[s*60, -130, 2], r:[88, 84], c:[W[0], W[1]]}, {p:[s*63, -146, 2], r:[90, 85], c:[B[0], B[1]]}, {p:[s*68, -172, 2], r:[91, 86], c:[W[0], W[1]]}, {p:[s*71, -188, 2], r:[91, 86]}, {p:[s*70, -186, 2], r:[60, 56]}], 20, R, R[4]));
  // Arm and mitten in one piece, then the thumb.
  out.push(loft([{p:[s*60, -150, 2], r:[47, 46]}, {p:[s*72, -220, 4], r:[45, 43]}, {p:[s*80, -280, 14], r:[40, 39]}, {p:[s*83, -322, 26], r:[33, 34]}, {p:[s*84, -346, 32], r:[35, 41]}, {p:[s*82, -384, 40], r:[36, 50]}, {p:[s*76, -420, 46], r:[31, 46]}, {p:[s*68, -444, 48], r:[17, 28]}, {p:[s*65, -450, 48], r:[4, 6]}], 16, sk, L));
  out.push(loft([{p:[s*70, -352, 60], r:[14, 15]}, {p:[s*58, -378, 78], r:[16, 17]}, {p:[s*52, -404, 86], r:[14, 15]}, {p:[s*50, -418, 88], r:[4, 5]}], 10, sk, L));
  return out;
 },
 leg({s, loft, blob, put, look, smooth, drop, T, dye}) {
  const B = look.black, C = look.clog, g = look.gem || ['#b87414', '#ffce4a'], out = [], sole = -drop+22;
  // Joggers: full at the thigh, a fold at the knee, a ribbed cuff that bags over the ankle.
  const f = drop/640; out.push(loft([{p:[0, 30, 0], r:[86, 96]}, {p:[s*5, -90*f, 6], r:[84, 90]}, {p:[s*9, -230*f, 10], r:[75, 80]}, {p:[s*10, -340*f, 2], r:[72, 76]}, {p:[s*11, -420*f, -4], r:[74, 78]}, {p:[s*11, -468*f, -4], r:[66, 70]}, {p:[s*11, -480*f, -6], r:[56, 58], c:[B[0], look.cuff || '#343858']}, {p:[s*11, -545*f, -6], r:[52, 54]}], 20, B, B[4]));
  // Slip-on clogs: a round toe, a thick sole, three holes and one little charm.
  const shoe = (y, h, sx, sz, c, z=26, top=.5) => { const q = new T.SphereGeometry(1, 24, 14, 0, Math.PI*2, 0, Math.PI*top); q.scale(sx, h, sz); return smooth(dye(q.translate(s*12, y, z), c, C[4])); };
  out.push(loft([{p:[s*12, sole+22, 26], r:[70, 116], c:[C[3], C[0]]}, {p:[s*12, sole-20, 26], r:[72, 118]}], 24, C, C[4], {aim:false, sq:2.3}), shoe(sole+18, 92, 67, 112, [C[0], C[1]]));
  for (const [x, z] of [[-24, 96], [4, 104], [30, 92], [-10, 72]]) out.push(put(blob(1, [C[3], C[3]], C[4], 8), s*12+x, sole+20+92*Math.sqrt(Math.max(0, 1-(x/67)**2-((z-26)/112)**2))-2, z, {s:[7, 4, 7]}));
  if (s > 0) out.push(put(dye(new T.TorusGeometry(13, 6, 8, 16), g, C[4]), s*12+18, sole+94, 70, {r:[-1, .2, 0]}));
  return out;
 }
};
LOOK.clog = ['#a9794a', '#d9ab74', '#f0cfa0', '#6e4726', '#3a2312'];
