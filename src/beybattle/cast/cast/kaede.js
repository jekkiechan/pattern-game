// Pepper (id kaede), the mountain guardian, about 35: big, loud and kind. A grown woman and the strongest person on the road.
// For the figure. Build: the broadest of the cast, thick neck, big forearms, standing square.
// Hair (geo): `front` combed back flat to one tie high on the back of the crown, `rear` the same from behind, `tail` the ponytail hung from that tie, up and out before it falls.
// Clothes: `coal` quilted jacket (diamond stitching in coal[3], light in coal[2]) shut with three brass clasps, belt in `leather` with a brass buckle; `brass` dome and two plates on her right shoulder only,
//   held by a leather strap to the left hip; `orange` neckerchief, point in front, knot and two short ends on the right; orange cuff right, leather bracer with brass bands left. Trousers coal[0], boots leather.
//   Ladle in the left hand: `steel`, a hook at the end of the handle, `soup` in the bowl.
// Read by eye: wide square jaw, small bright eyes under thick brows, a storm of a ponytail, shoulders that fill the frame, one brass guard, a ladle held like a sword.
import {ink, outline, rim, shift, turn} from '../pen.js';
import {grip} from '../kit.js';
import {lock, shape} from '../hair.js';
import {head} from '../head.js';
import {maw, tuck} from '../lips.js';
export const LOOK = {
 skin:{base:'#dc9660', hi:'#f3ba88', shade:'#b46b45', deep:'#82432d', warm:'#cc7f4e', blush:'#d9523a'},
 hair:{deep:'#3d0a14', shade:'#6b121f', base:'#9d2230', lift:'#c73d40', sheen:'#ff9078', line:'#2a060e', root:'#861a28'},
 eye:{white:'#fff8ee', ring:'#260d08', top:'#3a130a', mid:'#7e3212', low:'#b8601f', glow:'#f0a548', spark:'#ffdf94', pupil:'#140606'},
 line:{lash:'#1c0a10', lid:'#82432d', skin:'#58221a', soft:'#94543a', lip:'#6e2420', mouth:'#4c0c18'},
 coal:['#252833', '#3f4352', '#626880', '#1a1c25', '#0b0c13'], orange:['#c04a14', '#f58026', '#ffb35e', '#8e330e', '#45150a'], brass:['#9a6212', '#e2a833', '#ffe698', '#6e430c', '#3c2208'], steel:['#7c89aa', '#c1cbe1', '#f5f9ff', '#55607f', '#1a2036'], leather:['#5a301a', '#8d5228', '#bd7a40', '#40200f', '#241006'], soup:['#c24a12', '#ff9a32', '#ffd37a'],
 rim:'#a8ecff', kick:'#e0605a', lidTone:'#c67f52', brow:{w:27, c:'#420c14', hi:'#7d2028', halo:'#b8714a', lift:20}, lash:1.04, glance:.02, sink:24, fit:[.885, 34, 36], headSize:.92, pivot:[742, 1120], nape:[450, 680],
 // Small, level and a little hooded; the lower lid is always half-way to a laugh.
 lids:{in:[-.5, .2], out:[.55, .06], up:[[-.42, -.14, .3], [-.22, -.36, .38], [.08, -.43, .42], [.34, -.33, .34], [.48, -.12, .2]], dn:[[.42, .34, .36], [.14, .47, .62], [-.16, .47, .6], [-.4, .36, .3]], crease:[[-.38, -.44, .02], [-.06, -.78, -.06], [.32, -.7, -.06], [.6, -.28, .02]], cast:[[.58, .04, .3], [.45, .05, .34], [.3, -.14, .42], [.06, -.23, .5], [-.2, -.17, .48], [-.4, .04, .36]], under:[[-.28, .44, .5], [0, .5, .62], [.26, .45, .52], [.45, .3, .32]], iris:[1.18, 1.1, .02], lashOut:[.6, .02]}
};
LOOK.moods = {
 calm:{mouth:'broad', open:.95, lower:.14, bi:5, bo:4, by:7, arch:1.05, blush:.45, tilt:-1},
 happy:{mouth:'roar', open:.72, lower:.44, bi:3, bo:7, by:13, arch:1.3, blush:.9, tilt:-3, lift:4, arm:2, lean:-.6},
 worried:{mouth:'wry', open:.98, lower:.08, iris:1, bi:19, bo:-9, by:4, arch:.4, sweat:1, arm:3},
 determined:{mouth:'bared', open:.86, lower:.26, bi:-18, bo:10, by:-5, arch:.6, slant:.16, tilt:0, arm:-1, lean:1.2},
 surprised:{mouth:'boom', open:1, lower:.06, iris:1, bi:9, bo:7, by:19, arch:1.5, tilt:-1, arm:2, lean:-1.2, lift:8},
 sad:{mouth:'hold', open:.74, lower:.1, bi:18, bo:-11, by:1, arch:.4, tilt:4, arm:3}
};
LOOK.own = {
 // A proper nose: a broad bridge, a round tip and a wing on each side.
 nose(P, {x, y, k}, look) {
  const S = look.skin, a = (u, v, c) => [x+u*k, y+v*k, c];
  return P.fill([a(8, -74), a(17, -50), a(15, -30), a(25, -10), a(31, 3), a(24, 14), a(6, 18), a(-14, 14), a(-26, 6), a(-10, 6), a(10, -2), a(12, -20), a(7, -44)], S.shade, .72)+P.oval(x-4*k, y-7*k, 11*k, 9*k, S.hi, {r:-14, op:.95})+P.oval(x-7*k, y-10.5*k, 4*k, 3*k, '#fff', {r:-20, op:.8})
   +ink([a(-25, -8), a(-28, 2), a(-21, 9), a(-11, 8), a(0, 15), a(14, 12), a(24, 11), a(31, 3), a(28, -8)], 5*k, look.line.skin, {a:.05, b:.08, ta:.35, tb:.35})+ink([a(10, -72), a(17, -50), a(16, -32), a(24, -14)], 3*k, look.line.soft, {a:.02, b:.2, op:.65});
 },
 mouth(P, {x, y, k, far}, look, kind) {
  const L = look.line, S = look.skin, a = (u, v, c) => [x+u*k*(u > 0 ? far : 1), y+v*k, c], under = (u, v, w, h=6) => P.oval(x+u*k, y+v*k, w*k, h*k, S.shade, {op:.6});
  // The folds from nose to mouth: light, or she turns sixty.
  const lines = (o, w=3.2, up=0) => ink([a(-54-o, -34-up), a(-66-o, -18-up), a(-69-o, 0)], w, L.soft, {a:.05, b:.05, op:.6})+ink([a(62+o, -36-up), a(72+o, -21-up), a(74+o, -5)], w, L.soft, {a:.05, b:.05, op:.6});
  if (kind === 'broad') return lines(0)+under(3, 25, 22)+ink([a(-52, -14), a(-34, 1), a(-4, 7), a(28, 2), a(56, -17)], 7, L.lip, {a:.45, b:.4, ta:.25, tb:.35})+tuck([a(-59, -8), a(-54, -15), a(-46, -20)], L, 5)+tuck([a(50, -23), a(58, -18), a(61, -10)], L, 5);
  if (kind === 'roar') { const top = [a(-66, -26), a(-36, -13), a(2, -8), a(40, -14), a(72, -30)]; return lines(12, 4.4, 4)+under(4, 68, 22)+maw(P, L, top, [a(68, 6), a(44, 44), a(4, 56), a(-34, 44), a(-60, 6)], {teeth:20, lines:[-42, -22, 0, 22, 42].map(u => x+u*k), tongue:[x+3*k, y+50*k, 37*k, 20*k], w:7, wb:6})+tuck([a(-76, -30), a(-68, -26), a(-59, -23)], L, 5.4)+tuck([a(68, -25), a(76, -32), a(79, -41)], L, 5.4); }
  if (kind === 'wry') return lines(-6, 3.4)+under(0, 27, 22)+ink([a(-42, 12), a(-26, 1), a(-6, 3), a(14, -1), a(34, 2), a(48, 14)], 7, L.lip, {a:.2, b:.2, ta:.25, tb:.25})+tuck([a(-48, 8), a(-43, 14), a(-37, 17)], L, 4)+tuck([a(43, 18), a(50, 13), a(52, 6)], L, 4);
  if (kind === 'bared') { const top = [a(-54, -8), a(-28, -5), a(0, -6), a(30, -14), a(62, -30)]; return lines(4, 3.8)+under(6, 38, 22)+maw(P, L, top, [a(62, -6), a(42, 14), a(8, 23), a(-28, 21), a(-50, 10)], {teeth:46, lines:[-34, -16, 4, 22, 40].map(u => x+u*k), w:7, wb:5.6})+ink([a(-50, 4), a(-20, 7), a(12, 5), a(60, -16)], 3.4, '#a98c9a', {a:.5, b:.5})+tuck([a(-60, -14), a(-55, -8), a(-53, 1)], L, 5)+tuck([a(58, -36), a(66, -31), a(68, -21)], L, 5); }
  if (kind === 'boom') return lines(0, 3.6, 6)+under(1, 58, 18)+maw(P, L, [a(-24, -16), a(-8, -26), a(12, -26), a(28, -15)], [a(37, 12), a(24, 40), a(1, 47), a(-21, 39), a(-34, 11)], {teeth:12, tongue:[x, y+41*k, 26*k, 15*k], w:6.4, wb:6});
  if (kind === 'hold') return under(2, 27, 20)+ink([a(-36, 10), a(-20, 1), a(2, -2), a(24, 2), a(39, 12)], 6.8, L.lip, {a:.2, b:.2})+ink([a(-13, 17), a(3, 20), a(18, 17)], 4, L.lip, {a:.1, b:.1, op:.8})+tuck([a(-42, 6), a(-38, 13), a(-33, 16)], L, 4)+tuck([a(36, 17), a(42, 12), a(44, 5)], L, 4);
 }
};
// Lines at the outer corner of each eye, deeper when she laughs.
LOOK.marks = (P, m) => { const k = Math.max(0, m.lower-.1), w = 2+3.4*k, l = LOOK.line.soft, op = .35+k; return ink([[330, 456], [320, 451], [312, 449]], w, l, {a:.8, b:.05, op})+ink([[330, 466], [320, 467], [311, 470]], w, l, {a:.8, b:.05, op}); };
// ---- hair: combed hard back from a widow's peak to one high tie, then let go ----
LOOK.geo = {edge:14, hairline:[13, 25], casts:[4, 6], rims:[0], light:[330, 70, 520, 420], shine:[400, 170, 170, 80],
 cap:[[214, 462], [186, 396], [180, 320], [196, 240], [240, 166], [312, 108], [394, 80], [474, 74], [554, 88], [622, 128], [670, 190], [692, 262], [692, 340], [670, 430, 1], [650, 380], [642, 322], [620, 270], [578, 236], [528, 226], [486, 250, 1], [444, 228], [388, 246], [336, 290], [304, 346], [292, 420, 1], [262, 436]],
 shadow:[[700, 300], [672, 470], [640, 400], [632, 336], [610, 286], [570, 256], [528, 248], [490, 276, 1], [446, 252], [394, 270], [346, 312], [316, 364], [304, 440], [240, 430], [260, 200], [500, 120]],
 behind:[{a:[[230, 380], [214, 460], [224, 540], [262, 604]], b:[[330, 420], [320, 500], [300, 560], [262, 604]], sheen:0, z:-.5}],
 front:[
  {a:[[694, 372], [691, 256], [620, 127], [474, 73], [364, 86], [292, 124]], b:[[646, 352], [614, 258], [536, 188], [440, 138], [350, 118], [292, 124]], sheen:[.42, .56], strands:[[.35, .05, .9], [.7, .1, .85]], rim:[1, -.3], under:0},
  {a:[[612, 238], [546, 184], [448, 138], [354, 118], [290, 128]], b:[[490, 222], [446, 196], [386, 164], [334, 140], [290, 128]], sheen:[.4, .56], strands:[[.35, .03, .9], [.7, .03, .85]], under:0},
  {a:[[474, 212], [436, 190], [388, 162], [336, 140], [286, 130]], b:[[340, 252], [332, 226], [318, 194], [302, 154], [286, 130]], sheen:[.36, .54], strands:[[.3, .03, .9], [.62, .03, .85]], under:0},
  {a:[[336, 280], [328, 236], [312, 190], [300, 152], [284, 130]], b:[[240, 440], [196, 360], [198, 268], [236, 180], [284, 130]], sheen:[.34, .52], strands:[[.35, .05, .9], [.68, .05, .85]], under:0},
  // what the tie could not hold
  {a:[[476, 226], [556, 226], [612, 282], [608, 384]], b:[[468, 262], [528, 268], [572, 314], [608, 384]], sheen:0, strands:[[.5, .2, .8]], root:.3, under:0, z:.1},
  {a:[[290, 330], [266, 400], [270, 470], [306, 536]], b:[[318, 330], [300, 402], [296, 466], [306, 536]], sheen:0, strands:[[.5, .2, .8]], root:.3, under:0, z:.1},
  {a:[[668, 300], [692, 380], [686, 460], [652, 536]], b:[[648, 310], [664, 386], [662, 456], [652, 536]], sheen:0, strands:[], root:.3, under:0, rim:[1, 0]}],
 // the ponytail, from the tie: the figure hangs these from the crown
 tail:[
  {a:[[300, 180], [252, 260], [240, 370], [226, 470], [250, 590]], b:[[330, 230], [320, 340], [312, 450], [292, 530], [250, 590]], sheen:0},
  {a:[[290, 150], [196, 200], [140, 310], [130, 430], [166, 640]], b:[[320, 210], [274, 270], [246, 370], [226, 480], [166, 640]], sheen:[.44, .58], strands:[[.35, .2, .9], [.68, .25, .8]]},
  {a:[[300, 130], [190, 96], [86, 160], [40, 290], [56, 420], [38, 540]], b:[[310, 200], [230, 200], [178, 270], [156, 370], [130, 470], [38, 540]], sheen:[.44, .58], strands:[[.35, .15, .9], [.66, .2, .85]]},
  {a:[[310, 130], [250, 24], [140, -10], [40, 50], [-6, 170], [-12, 320]], b:[[300, 180], [220, 126], [140, 130], [84, 186], [44, 250], [-12, 320]], sheen:[.42, .56], strands:[[.35, .12, .9], [.68, .2, .85]], back:1},
  {a:[[312, 134], [296, 50], [230, -14], [120, -34]], b:[[286, 150], [250, 76], [196, 24], [120, -34]], sheen:0, strands:[[.5, .2, .85]], back:1}],
 rear:[
  {a:[[690, 420], [700, 280], [630, 160], [450, 110]], b:[[540, 520], [560, 380], [530, 240], [450, 110]], sheen:[.3, .46]},
  {a:[[210, 420], [200, 280], [270, 160], [450, 110]], b:[[360, 520], [340, 380], [370, 240], [450, 110]], sheen:[.3, .46]},
  {a:[[560, 540], [580, 380], [540, 230], [450, 110]], b:[[340, 540], [320, 380], [360, 230], [450, 110]], sheen:[.3, .46]}],
 face:[[280, 330], [270, 410], [272, 470], [279, 530], [290, 578], [310, 612], [350, 643], [402, 670], [446, 687], [496, 690], [532, 676], [572, 636], [600, 596], [618, 552], [638, 484], [645, 444], [633, 404], [643, 350], [638, 250], [560, 160], [400, 150], [290, 230]],
 tone:{light:[350, 490, 110, 100], warm:[[664, 380], [622, 404], [618, 470], [604, 536], [574, 596], [520, 640], [450, 654], [380, 640], [310, 600], [430, 730], [570, 710], [690, 540]], shade:[[664, 380], [630, 408], [628, 470], [613, 540], [584, 604], [530, 652], [452, 668], [380, 654], [312, 612], [430, 730], [570, 710], [690, 540]], side:[[250, 400], [296, 404], [294, 470], [298, 540], [318, 596], [350, 640], [280, 620], [240, 500]], blush:[[348, 552, 68, 42], [602, 552, 46, 40]]},
 near:{x:388, y:462, w:80, h:58, s:-1}, far:{x:568, y:462, w:67, h:56, s:1}, nose:{x:496, y:536, k:1.05}, mouth:{x:484, y:606, k:1.02}};
LOOK.tuck = P => { const B = LOOK.brass, O = LOOK.orange, t = -.72, q = l => turn(l.map(([u, v, k]) => [296+u, 142+v, k]), 296, 142, t); return P.cel(q([[-24, -48], [22, -48], [30, -24], [30, 24], [22, 48], [-24, 48], [-30, 24], [-30, -24]]), O, {by:[-6, -7], hiBy:[-22, -14], line:O[4], w:6, extra:ink(q([[-22, -40], [-14, 0], [-22, 40]]), 4, O[3], {a:.3, b:.3})+ink(q([[23, -40], [30, 0], [23, 40]]), 4, O[3], {a:.3, b:.3})})+P.cel(q([[-9, -54, 1], [11, -54, 1], [15, 0], [11, 54, 1], [-9, 54, 1], [-5, 0]]), B, {by:[-4, -4], hiBy:[-12, -8], line:B[4], w:5})
 +P.oval(250, 521, 13, 13, B[4])+P.oval(250, 520, 10, 10, B[1])+P.oval(247, 517, 4, 4, B[2]); };
export function draw(P, look, m) {
 const S = look.skin, L = look.line, C = look.coal, O = look.orange, B = look.brass, T = look.steel, K = look.leather, H = look.hair, o = {}, rimC = look.rim, [back, front] = head(P, look, m);
 const folds = (list, c, op=1) => list.map(p => P.fill(p, c, op)).join('');
 const G = P.lin(330, -20, 60, 560, [0, H.lift], [.3, H.base], [.75, H.base], [1, H.root]), pony = look.geo.tail.map(l => lock(P, l, H, G).svg+(l.back ? P.clip(shape(l), rim(shape(l), 8, look.kick, {dir:[-.8, -.6], pow:1.8, op:.85})) : '')).join('');
 // Quilting: two sets of stitched lines crossing, each with its little puff of light.
 const quilt = (x0, x1, y0, y1, d, bow=0, lean=.62) => { const out = [], h = y1-y0, c = (x0+x1)/2; for (let i = -Math.ceil(h*lean/d); i <= (x1-x0)/d+Math.ceil(h*lean/d); i++) for (const s of [-1, 1]) { const at = k => { const x = x0+i*d+s*(k-.5)*h*lean; return [x, y0+k*h+bow*(1-((x-c)/(x1-x0)*2)**2)]; }, p = [0, .25, .5, .75, 1].map(at); out.push(ink(shift(p, -2.4, -3), 3, C[2], {a:1, b:1, op:.55}), ink(p, 3.8, C[3], {a:1, b:1})); } return out.join(''); };
 // --- jacket ---
 const body = [[380, 748], [276, 770], [222, 840], [226, 960], [246, 1080], [244, 1190], [232, 1400, 1], [712, 1400, 1], [696, 1190], [700, 1080], [716, 960], [722, 840], [668, 770], [556, 748]];
 o.body = P.fill(body, C[0])+P.clip(body, [P.fill(shift(body, -44, -6), C[1]), P.fill([[330, 860], [420, 900], [440, 1060], [430, 1240], [330, 1240], [300, 1100], [296, 960]], C[2], .38), quilt(210, 730, 740, 1240, 92, 26),
  folds([[[716, 900, 1], [668, 1010], [660, 1180, 1], [700, 1110], [730, 1000]], [[236, 1186, 1], [310, 1212], [390, 1218, 1], [310, 1236], [236, 1230]], [[704, 1170, 1], [640, 1200], [560, 1212, 1], [640, 1226], [710, 1214]]], C[0], .9),
  P.fill([[280, 770], [330, 880], [460, 960], [590, 890], [680, 770]], C[3], .75)].join(''))+outline(body, 7, C[4]);
 // Overlapping front, shut with three brass clasps.
 const flap = [[470, 800, 1], [516, 800, 1], [520, 1000], [514, 1240, 1], [470, 1240, 1], [474, 1000]], clasp = y => P.cel([[446, y, 1], [540, y-3, 1], [546, y+11], [540, y+25, 1], [446, y+28, 1], [440, y+14]], B, {by:[-4, -5], hiBy:[-24, -14], line:B[4], w:5})+P.oval(494, y+12, 8, 8, B[4])+P.oval(493, y+11, 5.4, 5.4, B[2]);
 o.body += P.cel(flap, C, {by:[-8, -4], line:C[4], w:5})+[1000, 1092, 1182].map(clasp).join('');
 // Belt.
 const belt = [[228, 1236, 1], [360, 1256], [500, 1260], [712, 1232, 1], [716, 1296, 1], [500, 1324], [360, 1320], [226, 1300, 1]];
 o.body += P.cel(belt, K, {by:[-10, -10], hiBy:[-80, -30], line:K[4], w:6})+P.cel([[430, 1246, 1], [530, 1246, 1], [530, 1334, 1], [430, 1334, 1]], B, {by:[-6, -6], hiBy:[-30, -26], line:B[4], w:6})+P.fill([[450, 1266, 1], [510, 1266, 1], [510, 1314, 1], [450, 1314, 1]], K[0])+ink([[456, 1306], [480, 1274], [504, 1306]], 6, B[2], {a:.8, b:.8});
 // The strap that carries the shoulder guard.
 const strap = [[300, 800, 1], [350, 782, 1], [704, 1050, 1], [700, 1102, 1]];
 o.body += P.clip(body, P.fill(shift(strap, -2, 14), C[4], .6)+P.fill(strap, K[1])+P.clip(strap, P.fill(shift(strap, -8, 22), K[0])+ink([[320, 798], [706, 1086]], 3, K[2], {a:1, b:1}))+outline(strap, 5.6, K[4]));
 // --- far upper arm ---
 const farUp = [[612, 760], [704, 776], [772, 838], [806, 930], [824, 1040], [830, 1130], [790, 1190], [716, 1190], [672, 1120], [656, 1000], [640, 880]];
 o.arms = P.fill(farUp, C[0])+P.clip(farUp, P.fill(shift(farUp, -24, -12), C[1])+P.clip(shift(farUp, -24, -12), P.fill([[640, 790], [710, 810], [750, 880], [760, 960], [700, 960], [660, 880]], C[2], .6))+quilt(600, 860, 740, 1220, 84, 18)+folds([[[650, 900, 1], [690, 990], [700, 1120, 1], [660, 1080]], [[830, 1000, 1], [780, 1040], [720, 1040, 1], [780, 1062], [836, 1050]]], C[0], .95)+rim(farUp, 11, rimC, {dir:[1, -.3], pow:1.8, op:.9}))+outline(farUp, 7, C[4]);
 // --- the near arm: hand on her hip ---
 const nearArm = [[250, 800], [160, 850], [112, 950], [66, 1050], [34, 1130], [36, 1186], [78, 1228], [150, 1244], [226, 1262, 1], [262, 1186, 1], [206, 1156], [184, 1130], [216, 1050], [262, 960], [300, 880]];
 o.near = P.fill(nearArm, C[0])+P.clip(nearArm, P.fill(shift(nearArm, -16, -16), C[1])+P.clip(shift(nearArm, -16, -16), P.fill([[110, 930], [180, 940], [160, 1040], [110, 1130], [60, 1150], [60, 1080]], C[2], .65))+quilt(10, 320, 800, 1290, 84, 0)+folds([[[196, 1120, 1], [130, 1110], [86, 1130, 1], [134, 1138], [190, 1150]], [[210, 1180, 1], [150, 1160], [110, 1180, 1], [150, 1186], [210, 1210]]], C[0], .95))+outline(nearArm, 7, C[4]);
 const cuffN = [[212, 1172, 1], [250, 1172], [268, 1180, 1], [250, 1272, 1], [222, 1276], [196, 1266, 1]], fistN = [[250, 1184], [286, 1176], [326, 1190], [346, 1216], [340, 1254], [312, 1284], [262, 1290], [236, 1268]];
 o.near += P.cel(fistN, [S.shade, S.base, S.hi], {by:[-8, -10], hiBy:[-30, -24], line:L.skin, w:6})+[[[300, 1222], [324, 1222], [344, 1226]], [[296, 1244], [320, 1246], [340, 1250]], [[290, 1266], [308, 1268], [324, 1270]]].map(p => ink(p, 4.6, L.skin, {a:.05, b:.8, ta:.8, tb:.1})).join('')+P.cel(cuffN, O, {by:[-6, -6], hiBy:[-20, -10], line:O[4], w:5.6});
 // --- shoulder guard: a dome and two plates, riveted ---
 const plate2 = [[318, 912], [250, 958], [160, 984], [92, 980], [66, 1016, 1], [150, 1040], [256, 1010], [330, 950, 1]], plate1 = [[330, 862], [260, 914], [170, 946], [92, 942], [74, 986, 1], [160, 1004], [262, 972], [342, 912, 1]], dome = [[352, 792], [300, 754], [226, 752], [152, 796], [104, 866], [84, 948, 1], [170, 966], [268, 930], [352, 866, 1]];
 const pl = p => P.fill(shift(p, 2, 12), C[4], .5)+P.cel(p, B, {by:[-8, -12], hiBy:[-26, -34], line:B[4], w:6.2});
 o.guard = pl(plate2)+pl(plate1)+P.fill(shift(dome, 2, 14), C[4], .5)+P.cel(dome, B, {by:[-14, -16], hiBy:[-58, -48], line:B[4], w:7, extra:ink([[92, 922], [172, 938], [264, 904], [350, 840]], 5, B[3], {a:1, b:1})+ink([[92, 914], [172, 930], [264, 896], [350, 832]], 3, B[2], {a:1, b:1})
   // a mountain, stamped into the brass
   +P.fill([[170, 892, 1], [212, 812, 1], [236, 846, 1], [252, 828, 1], [286, 866, 1], [236, 888]], B[0], .85)+P.fill([[198, 840, 1], [212, 812, 1], [228, 836, 1], [218, 842], [210, 834], [204, 846]], B[2])+ink([[150, 838], [176, 800], [214, 778]], 9, '#fffbe6', {a:.1, b:.1, op:.8})})
  +[[112, 934], [180, 946], [258, 916], [326, 870]].map(([x, y]) => P.oval(x, y+1, 7.5, 7.5, B[4])+P.oval(x-1, y, 5, 5, B[2])).join('');
 // --- the ladle, and the arm that means it ---
 const X = 826, Y = 890, r = .12, q = (u, v, c) => turn([[X+u, Y+v, c]], X, Y, r)[0], A = q(0, -368), e = (u, v, c) => { const k = -2.5, x = Math.cos(k), y = Math.sin(k); return [A[0]+u*x+v*-y, A[1]+u*y+v*x, c]; }; // e: along the rim from the handle, and out over the back of the bowl
 const ring = (R, b, u0=80, v0=0) => Array.from({length:12}, (_, i) => { const t = i/12*Math.PI*2; return e(u0+Math.cos(t)*R, v0+Math.sin(t)*b); }), stem = [q(-8, -352, 1), q(12, -352, 1), q(12, -200), q(12, 120), q(4, 156), q(-22, 164), q(-38, 146), q(-36, 124, 1), q(-22, 130), q(-14, 140), q(-9, 116), q(-9, -200)];
 const bowl = [e(-6, 0, 1), e(0, 44), e(28, 86), e(80, 104), e(132, 86), e(160, 44), e(166, 0, 1), e(140, -22), e(80, -34), e(20, -22)], neckS = [q(-11, -296, 1), q(-10, -326), e(24, -6), e(38, 26, 1), e(16, 48, 1), e(-8, 34), e(-16, 6), q(15, -326), q(14, -296, 1)], low = e(84, -30), drop = (x, y, k) => [[x-6*k, y-10*k], [x+6*k, y-10*k], [x+7*k, y+14*k], [x+9*k, y+34*k], [x, y+44*k], [x-9*k, y+34*k], [x-7*k, y+14*k]];
 o.ladle = P.cel(stem, T, {by:[-5, -1], hiBy:[-12, -1], line:T[4], w:6, rimC, rimW:4})+P.cel(bowl, T, {by:[-9, -10], hiBy:[-34, -26], line:T[4], w:7, rimC, rimW:9})
  +P.fill(ring(82, 33), T[2])+outline(ring(82, 33), 5, T[4])+P.fill(ring(70, 24), T[3])+P.clip(ring(70, 24), P.fill(ring(70, 24, 74, -17), look.soup[0])+P.fill(ring(66, 22, 72, -21), look.soup[1]))+outline(ring(70, 24), 4, T[4])
  +P.cel(neckS, T, {by:[-5, -2], hiBy:[-14, -2], line:T[4], w:5.4})+P.cel(drop(low[0]-6, low[1]+4, 1), look.soup, {by:[-3, -3], hiBy:[-9, -10], line:O[4], w:4.4})+P.cel([[low[0]-7, low[1]+72, 1], [low[0]+3, low[1]+92], [low[0]-7, low[1]+104], [low[0]-17, low[1]+92]], look.soup, {by:[-2, -2], line:O[4], w:4})+ink([e(118, 84), e(82, 95), e(46, 84)], 6, '#ffffff', {a:.1, b:.1, op:.9});
 const fore = [[668, 1108], [690, 1172], [752, 1208], [816, 1186], [858, 1112], [874, 1030], [874, 976, 1], [780, 958, 1], [764, 1010], [738, 1042], [700, 1050]], brace = [[788, 926, 1], [832, 926], [872, 938, 1], [880, 1040, 1], [824, 1048], [758, 1026, 1]];
 o.fore = o.ladle+P.fill(fore, C[0])+P.clip(fore, P.fill(shift(fore, -14, -14), C[1])+P.clip(shift(fore, -14, -14), P.fill([[690, 1080], [760, 1060], [800, 1090], [770, 1150], [710, 1150]], C[2], .6))+quilt(650, 900, 940, 1230, 80, 0)+folds([[[700, 1052, 1], [734, 1094], [790, 1110, 1], [730, 1116], [690, 1088]]], C[0], .95)+rim(fore, 11, rimC, {dir:[1, -.1], pow:1.8, op:.9}))+outline(fore, 7, C[4])
  +`<g transform="rotate(-24 ${X} ${Y})">${P.clip([[X-60, Y-80, 1], [X+90, Y-80, 1], [X+90, Y+70, 1], [X-60, Y+70, 1]], grip(P, X, Y, look, 1.12))}${ink([[X-58, Y-34], [X-61, Y], [X-58, Y+38]], 5.6, L.skin, {a:.6, b:.6})}</g>`
  +P.cel(brace, K, {by:[-10, -5], hiBy:[-34, -10], line:K[4], w:6.4, rimC, rimW:8, extra:ink([[776, 960], [826, 966], [878, 962]], 11, B[1], {a:1, b:1})+ink([[776, 954], [826, 960], [878, 956]], 3, B[2], {a:1, b:1})+ink([[760, 1008], [822, 1024], [884, 1018]], 11, B[1], {a:1, b:1})+ink([[760, 1002], [822, 1018], [884, 1012]], 3, B[2], {a:1, b:1})});
 // --- neck and neckerchief ---
 const neck = [[384, 600], [386, 690], [360, 760], [460, 830], [576, 756], [546, 690], [548, 600]];
 o.neck = P.fill(neck, S.base)+P.clip(neck, P.fill([[360, 600], [366, 690], [420, 752], [500, 766], [580, 746], [580, 600]], S.shade)+P.fill([[360, 600], [390, 690], [460, 724], [530, 712], [580, 670], [580, 600]], S.deep, .55))+outline(neck, 5.4, L.skin);
 const drape = [[322, 772], [320, 830], [372, 900], [440, 958], [482, 988, 1], [524, 948], [588, 888], [634, 820], [632, 768], [560, 800], [470, 818], [390, 804]], roll = [[338, 716], [306, 752], [318, 806], [386, 854], [474, 868], [562, 848], [628, 796], [638, 748], [604, 710], [570, 746], [470, 782], [382, 756]];
 const crease = (p, w=5) => ink(p, w, O[3], {a:.05, b:.05}), endA = [[352, 826], [324, 868], [290, 920], [270, 976, 1], [322, 966], [352, 976, 1], [376, 910], [388, 850]], endB = [[372, 836], [384, 890], [392, 950], [388, 1010, 1], [422, 984], [456, 988, 1], [440, 920], [420, 846]], knot = [[338, 806], [368, 792], [404, 800], [420, 830], [408, 862], [372, 872], [342, 856], [330, 830]];
 o.scarf = P.fill(shift(drape, 4, 16), C[4], .5)+P.cel(drape, O, {by:[-10, -14], hiBy:[-44, -26], line:O[4], w:6.5, extra:crease([[360, 850], [430, 900], [476, 960]])+crease([[610, 830], [560, 880], [500, 940]])+crease([[470, 860], [482, 910], [484, 960]], 4)})
  +P.cel(roll, O, {by:[-8, -20], hiBy:[-34, -30], line:O[4], w:6.8, rimC, rimW:8, rimDir:[1, -.4], extra:P.fill([[372, 700], [394, 768], [470, 796], [560, 762], [600, 700]], O[0], .85)+crease([[336, 758], [390, 812], [470, 832], [550, 818]], 6)+crease([[628, 756], [590, 802], [530, 830]], 6)})
  +P.fill(shift(endB, 4, 12), C[4], .5)+P.cel(endB, O, {by:[-10, -5], hiBy:[-34, -8], line:O[4], w:6, extra:crease([[396, 850], [408, 910], [414, 970]], 4)})+P.fill(shift(endA, 4, 12), B[4], .5)+P.cel(endA, O, {by:[-10, -5], hiBy:[-34, -8], line:O[4], w:6, extra:crease([[366, 850], [336, 900], [314, 950]], 4)})+P.cel(knot, O, {by:[-6, -8], hiBy:[-22, -18], line:O[4], w:6, extra:crease([[352, 818], [380, 836], [410, 834]], 4)});
 return {tail:'', back:pony+back, arms:o.arms, body:o.body, sleeves:o.near+o.guard, neck:o.neck, near:o.fore, scarf:o.scarf, head:front};
}
