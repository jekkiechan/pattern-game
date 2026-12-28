// What each of the cast wears on the island: a kit of parts, and one entry per person.
import {KIND, clamp, ease, lerp} from './clay.js';
import {PRINTS, cell} from './flat.js';
import {ratio, strand} from './figure.js';
const TAU = Math.PI*2, SIDES = [['L', -1], ['R', 1]];
export const blend = (B, a, b, y, mid, half) => { const k = ease((mid+half-y)/(2*half)); return k <= 0 ? [B[a], 1] : k >= 1 ? [B[b], 1] : [B[a], 1-k, B[b], k]; };   // `a` above the joint, `b` below it
export const tone = (deep, base) => [deep, base];

// ---- the body ----
// Chest: the drawn top wrapped round it, front half and back half.
export function trunk(k, {rings=[[706, 62, 56], [726, 122, 90], [766, 160, 108], [860, 165, 118], [980, 160, 115], [1080, 167, 117], [1140, 171, 117]], line, shade=['#b09ab6', '#ffffff'], seg=14, puff=0}={}) {
 const {clay, ty, fig, B, look} = k, w = fig.wide, d = fig.deep; clay.part = 'trunk';
 const P = rings.map(([y, a, b]) => ({p:[0, ty(y), 0], r:[a*w+puff, b*w*d+puff]})), half = 184*w+puff, top = ty(704), low = ty(1140);
 clay.loft(P, seg, {aim:false, sq:2.25, caps:[0, 0], c:shade, l:line || look.shirt[4], kind:KIND.print, bone:p => blend(B, 'chest', 'hips', p[1], ty(1085), 60),
  part:(r, c) => +(c >= seg/2), uv:(r, c, back, p) => cell(clamp(.5+p[0]/half*.48*(back ? -1 : 1), .01, .99), clamp((top-p[1])/(top-low), .01, .99), back, 2), ink:() => true, dress:() => shade});
}
export function neck(k) { const {clay, ty, fig, B, S, look} = k; clay.part = 'neck'; clay.loft([{p:[0, ty(620), -6], r:[60, 60]}, {p:[0, ty(730), -4], r:[70, 66]}], 8, {aim:false, caps:[0, 0], c:tone(S.shade, S.base), l:look.line.skin, bone:B.head, ink:false}); }
// Seat of the trousers and the belt.
export function seat(k, {c, l, belt, buckle, wide=1}) {
 const {clay, ty, fig, B} = k, w = fig.wide*wide, g = (y, a, b, col) => ({p:[0, ty(y), 0], r:[a*w, b*w*fig.deep], ...(col ? {c:col} : {})}); clay.part = 'seat';
 clay.loft(belt ? [g(1126, 170, 118, belt), g(1140, 178, 125), g(1172, 178, 125), g(1178, 166, 114, c), g(1212, 158, 110), g(1246, 104, 84)] : [g(1120, 164, 112), g(1150, 170, 116), g(1210, 158, 110), g(1246, 104, 84)], 12, {aim:false, sq:2.3, caps:[0, 1], c, l, bone:B.hips, ink:r => r > 0});
 if (buckle) box(k, [0, ty(1156), 126*w*fig.deep], [26, 20, 8], buckle, '#4a2a08', B.hips);
}
export function box(k, [x, y, z], [a, b, c], dress, line, bone, turn=0, tilt=0, ink=true) {
 const C = Math.cos(turn), S = Math.sin(turn), ct = Math.cos(tilt), st = Math.sin(tilt), at = (u, v, w) => { const X = u*ct-v*st, Y = u*st+v*ct; return [x+X*C+w*S, y+Y, z-X*S+w*C]; }, front = [[-a, b], [a, b], [a, -b], [-a, -b]];
 k.clay.sheet([[at(0, 0, c), at(0, 0, c), at(0, 0, c), at(0, 0, c)], front.map(([u, v]) => at(u, v, c)), front.map(([u, v]) => at(u, v, -c))], {dress:() => dress, line, bone, ink});
}
// An arm: a sleeve that ends where it likes, a bare forearm that bends, a mitten and a thumb.
export function arms(k, {sleeve, c, l, end=190, wide=1, cuff, bare=true, only, hand}) {
 const {clay, ty, fig, B, S, look} = k, a = fig.arm, y0 = ty(764), skin = tone(S.shade, S.base);
 for (const [q, s] of SIDES) { if (only && !only.includes(q)) continue; const x0 = s*152*fig.wide, bone = p => blend(B, 'arm'+q, 'fore'+q, p[1], y0-204*a, 34), P = (x, y, z, rx, rz, more) => ({p:[x0+s*x, y0+y*a, z], r:[rx, rz], ...more}), W = wide*fig.wide**.5;
  if (sleeve) { clay.part = 'sleeve'; const e = end, long = e > 215, rings = [P(-26, 32, 0, 26*W, 34*W), P(2, 20, 0, 54*W, 60*W), P(24, -34, 0, 69*W, 72*W), P(44, -120, 2, (long ? 66 : 77)*W, (long ? 68 : 78)*W), ...(long ? [P(56, -186, 2, 66*W, 66*W), P(62, -222, 6, 62*W, 62*W)] : []), P(long ? 68 : 56, -e, long ? 12 : 2, (cuff || (long ? 57 : 81))*W, (cuff || (long ? 57 : 80))*W), P(long ? 68 : 56, -e+4, long ? 12 : 2, 42, 42)];
   clay.loft(rings, 8, {caps:[1, 0], c:c || ['#b09ab6', '#ffffff'], l, kind:c ? KIND.plain : KIND.print, bone, dress:() => c || ['#b09ab6', '#ffffff'], part:() => 0, uv:c ? null : (r, i, _, p) => { const last = rings.length; return cell(.5, clamp(r >= last ? .985 : (y0+30*a-p[1])/((e+30)*a), .015, .985), 2, 2); }, ink:r => r < rings.length-1}); }
  clay.part = 'hand'; const skinTone = hand || skin, from = Math.min(end-34, 196);
  clay.loft([...(end < 230 ? [P(52, -from+(sleeve ? 0 : 140), 2, 45, 44), P(60, -222, 5, 43, 42)] : [P(66, -end+20, 12, 40, 39)]), P(66, -286, 16, 40, 39), P(68, -328, 27, 32, 33), P(67, -372, 38, 36, 48), P(61, -416, 46, 31, 45), P(53, -444, 48, 14, 22)], 7, {caps:[0, 1], c:skinTone, l:look.line.skin, bone});
  clay.loft([P(57, -350, 58, 13, 14), P(42, -384, 82, 16, 17), P(35, -416, 90, 6, 7)], 4, {caps:[0, 1], c:skinTone, l:look.line.skin, bone:B['fore'+q]});
 }
}
// A leg that bends, with room in the cloth, a cuff and a shoe.
export function legs(k, {c, l, cuff, shoe, line2, sole, slim=1, dots, charm, boot}) {
 const {clay, B, fig, leg} = k, f = leg/610;
 for (const [q, s] of SIDES) { const x0 = s*78*fig.stance, P = (x, y, z, rx, rz, more) => ({p:[x0+s*x, y*f, z], r:[rx*slim, rz*slim], ...more}), bone = p => p[1] > 200*f ? blend(B, 'leg'+q, 'shin'+q, p[1], leg*.5, 46) : blend(B, 'shin'+q, 'foot'+q, p[1], 84, 20); clay.part = 'leg';
  clay.loft([P(0, 640, 0, 84, 96), P(5, 520, 6, 84, 90), P(9, 380, 10, 74, 79), P(10, 305, 6, 71, 76), P(10, 230, 0, 72, 77), P(11, 140, -4, 68, 72), P(11, 122, -5, 56, 58, {c:cuff}), P(11, 62, -5, 53, 55)], 8, {caps:[0, 0], c, l, bone, ink:r => r > 0});
  clay.part = 'shoe'; const at = (y, a, b, z, col) => ({p:[x0+s*12, y, 26+z], r:[a, b], ...(col ? {c:col} : {})});
  if (boot) clay.loft([at(150, 62, 64, -30, shoe), at(110, 60, 66, -26), at(82, 62, 90, -8), at(46, 70, 112, 0), at(24, 72, 118, 0, sole), at(0, 70, 114, 0)], 9, {aim:false, sq:2.3, caps:[0, 0], c:shoe, l:line2, bone:B['foot'+q]});
  else clay.loft([at(112, 30, 44, -6, shoe), at(92, 56, 88, -4), at(52, 68, 112, 0), at(26, 71, 117, 0, sole), at(0, 71, 116, 0)], 10, {aim:false, sq:2.3, caps:[1, 0], c:shoe, l:line2, bone:B['foot'+q]});
  // Holes in the clog and the one little charm, set into the toe.
  if (dots) for (const [x, z] of [[-26, 104], [6, 112], [-10, 78]]) dab(k, [x0+s*12+x, 88-((z-60)/52)**2*18-(x/60)**2*20, z], 8, dots, B['foot'+q]);
  if (charm && s > 0) dab(k, [x0+s*12+28, 86, 82], 15, charm, B['foot'+q], 9);
 }
}
// A small raised button: four sides, no ink.
export function dab(k, [x, y, z], r, dress, bone, h=5) { const ring = (q, d) => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => [x+a*q, y+d-(b > 0 ? q*.5 : 0), z+b*q]); k.clay.sheet([ring(0, h), ring(r, h*.5), ring(r, -h)], {dress:() => dress, line:dress[0], bone, ink:false}); }

// ---- things to wear ----
// Two loose turns of scarf, seen as one roll with a fold in it, and its two ends on chains of bones.
export function scarf(k, {c, y=716, wide=1, ends=true, ragged, big=1}) {
 const {clay, ty, fig, B} = k; clay.part = 'scarf'; const N = 13, cut = [[.62, 62], [1.02, 50], [1.2, 18], [1.02, -12], [1.32, -32], [1.3, -78], [.8, -98]], P = cut.map(([r, h], i) => Array.from({length:N}, (_, j) => { const a = j/N*TAU, b = 1+.05*Math.sin(a*5+i*1.4)+.03*Math.sin(a*3-i), f = Math.sin(a); return [Math.cos(a)*108*r*b*wide*fig.wide**.6, ty(y)+h*big-f*24, f*102*r*b*fig.wide**.6+2]; }));
 clay.sheet(P, {line:c[4], part:r => r === 2 || r === 3 ? 1 : 0, dress:p => p ? [c[3], c[0]] : [c[0], c[1]], bone:B.chest, ink:r => r !== 2 && r !== 3 && r < 5}); if (!ends) return;
 for (const t of fig.chains.filter(v => v.scarf)) ribbon(k, t, c, ragged && t.ragged);
}
// A strip of cloth down a chain of bones. Lifted and waved by the wind, not by the modeller.
export function ribbon(k, t, c, ragged) {
 const {clay, B} = k, n = t.n*2, step = t.length/n, [x, y, z] = t.root, at = (u, d, w) => [x+u, y-d, z+w], P = [], bone = (p, r) => { const v = r/2, i = Math.min(t.n-1, Math.floor(v)), f = v-i; return f < .4 || i === t.n-1 ? [B[t.name+i], 1] : [B[t.name+i], .5, B[t.name+(i+1)], .5]; };
 for (let r = 0; r <= n; r++) { const w = t.width/2*(.82+.3*r/n); P.push([at(-w, r*step, 0), at(0, r*step, 9), at(w, r*step, 0), at(0, r*step, -9)]); } clay.part = 'tails';
 clay.sheet(P, {line:c[4], part:r => ragged ? 0 : r === n-1 ? 1 : 0, dress:p => p ? [c[0], c[2]] : [c[0], c[1]], bone});
 // Fringe, or the one torn end.
 const last = B[t.name+(t.n-1)], w = t.width/2*1.1, teeth = ragged ? [[-1, -.45, 40], [-.45, .1, 14], [.1, .6, 52], [.6, 1, 22]] : [[-1, -.55, 34], [-.45, -.02, 36], [.08, .5, 34], [.6, 1, 32]];
 teeth.forEach(([a, b, d], i) => clay.sheet([[at(a*w, t.length-2, 4), at(b*w, t.length-2, 4), at(b*w, t.length-2, -4), at(a*w, t.length-2, -4)], [0, 1, 2, 3].map(() => at((a+b)/2*w, t.length+d, 0))], {line:c[4], dress:() => i%2 && !ragged ? [c[3], c[0]] : [c[0], c[1]], bone:last}));
}
// The Bey launcher: one turned shape with a gold ring and a bright core, on the hip or in the hand.
export function launcher(k, {body, line='#0b0e26', gold, core}) {
 const {clay, B, ty, fig} = k, x = 172*fig.wide, y = ty(1160), z = 62, turn = 1.15, C = Math.cos(turn), S = Math.sin(turn), at = (u, v, w) => [x+u*C+w*S, y+v, z-u*S+w*C]; clay.part = 'launcher';
 const row = (a, b, w) => Array.from({length:8}, (_, i) => { const t = (i+.5)/8*TAU; return at(Math.cos(t)*a, Math.sin(t)*b, w); }), bands = [body, body, body, gold, gold, core];
 clay.sheet([row(40, 34, -16), row(58, 50, -4), row(58, 50, 20), row(42, 38, 32), row(38, 34, 40), row(24, 22, 38), row(0, 0, 44)], {line, part:r => r, dress:r => bands[r], bone:B.tool, orient:0, ink:r => r < 3});
 clay.sheet([[-1, 1], [1, 1], [1, -1], [-1, -1]].reduce((P, [a, b]) => { P[0].push(at(a*17, -36, 6+b*13)); P[1].push(at(a*20-6, -124, 6+b*15)); P[2].push(at(-6, -126, 6)); return P; }, [[], [], []]), {line, dress:() => body, bone:B.tool});
}
export function dress(k) { k.fig.wear(k, k.look); }

// ---- the wardrobe ----
const tails = (more=[{}, {}]) => [{name:'tailA', scarf:1, n:4, from:[-62, 716, -78], length:330, width:92, yaw:.62, lift:1.35, wave:.34, beat:1, ragged:1, ...more[0]}, {name:'tailB', scarf:1, n:3, from:[-24, 712, -92], length:235, width:72, yaw:.3, lift:1.2, wave:.3, beat:1.27, ...more[1]}];
const jogger = (L, more) => ({c:tone(L.black[0], L.black[1]), l:L.black[4], cuff:tone(L.black[0], L.cuff || '#343858'), shoe:tone(L.clog[0], L.clog[1]), line2:L.clog[4], sole:tone(L.clog[3], L.clog[0]), ...more});
const TRAINER = {
 chains:tails(), print:{front:PRINTS.polo(0), back:PRINTS.polo(1), sleeve:(P, L) => PRINTS.bands([[0, .4, L.white[1]], [.4, .435, L.black[1]], [.435, .7, L.shirt[1]], [.7, .775, L.white[1]], [.775, .895, L.black[1]], [.895, 1, L.white[1]]])()},
 wear(k, L) {
  neck(k); trunk(k); seat(k, {c:tone(L.black[0], L.black[1]), l:L.black[4], belt:tone(L.belt[0], L.belt[1]), buckle:tone(L.gold[0], L.gold[1])}); arms(k, {sleeve:1, l:L.shirt[4]}); legs(k, jogger(L, {dots:tone(L.clog[3], L.clog[3]), charm:tone(...(L.gem || ['#b87414', '#ffce4a']))})); scarf(k, {c:L.scarf});
  launcher(k, L.ghost ? {body:tone(L.black[1], L.shirt[1]), gold:tone(L.white[0], L.white[1]), core:tone('#d9ceff', '#ffffff')} : {body:tone('#1a2458', '#3350b4'), gold:tone('#b87414', '#f4b733'), core:tone('#1286b8', '#4fdcf8')});
 }
};
const jacket = (P, L, back) => { return `<rect width="512" height="512" fill="${L.blue[1]}"/>`+L.print(P, a => a, back, 0); };
export const OUTFIT = {
 trainer:TRAINER,
 echo:{...TRAINER, float:1, chains:tails([{from:[-58, 776, 128], yaw:1.75, hang:1, length:300, lift:1.25}, {from:[30, 740, -138], yaw:-.1, hang:1, lift:1.1}])},
 ren:{tall:52, wide:.93, arm:1.05, chains:tails([{length:360, width:96}, {}]), print:{front:(P, L) => jacket(P, L, 0), back:(P, L) => jacket(P, L, 1), sleeve:(P, L) => PRINTS.bands([[0, .29, L.navy[1]], [.29, .325, L.white[1]], [.325, .85, L.blue[1]], [.85, .87, L.blue[0]], [.87, 1, L.navy[2]]])()},
  wear(k, L) {
   neck(k); trunk(k, {line:L.blue[4]}); seat(k, {c:tone(L.navy[0], L.navy[1]), l:L.navy[4], belt:tone(L.belt[0], L.belt[1])}); arms(k, {sleeve:1, l:L.blue[4], end:248}); legs(k, jogger(L)); scarf(k, {c:L.scarf, ragged:1});
   const {B, ty, clay} = k; clay.part = 'props'; box(k, [170, ty(1188), 40], [46, 62, 17], tone(L.navy[0], L.navy[1]), L.navy[4], B.hips, 1.2); box(k, [177, ty(1188), 43], [38, 55, 17], tone('#d8c69a', '#fff6dc'), '#4a2a08', B.hips, 1.2, 0, false);
   // The pencil behind his ear.
   const at = d => k.head([-222-d*.05, -34+d*.42, 10-d*.9]); clay.loft([{p:at(96), r:[8, 8], c:tone('#c46060', '#f08a8a')}, {p:at(78), r:[9, 9], c:tone('#c07f14', '#f4b733')}, {p:at(-78), r:[9, 9], c:tone('#d8b890', '#ffe6c4')}, {p:at(-108), r:[2, 2]}], 5, {caps:[1, 0], l:'#4a2a08', bone:B.head});
  }}
};
void ratio; void strand; void lerp;
