// Pieces of clothing and body that more than one of the cast wears.
import {area, ink, lerp, outline, rim, runs} from './pen.js';
// A strip of cloth in the wind: `path(k)` is its middle line, shaded in bands where it folds. Returns plain SVG.
export function ribbon(P, {from, angle, length, width, waves=1.6, swing=26, phase=0, droop=0, flare=.25, end='fringe', c, w=6, twist=.32}) {
 const N = 46, mid = [], up = [], lo = [], tone = [], ca = Math.cos(angle), sa = Math.sin(angle);
 for (let i = 0; i <= N; i++) { const k = i/N, a = k*waves*Math.PI*2-phase, amp = swing*Math.pow(k, .8), u = k*length, v = Math.sin(a)*amp; mid.push([from[0]+u*ca-v*sa, from[1]+u*sa+v*ca+droop*k*k]); }
 for (let i = 0; i <= N; i++) { const k = i/N, a = mid[Math.max(0, i-1)], b = mid[Math.min(N, i+1)], L = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, nx = -(b[1]-a[1])/L, ny = (b[0]-a[0])/L, slope = Math.cos(k*waves*Math.PI*2-phase), h = width*(1+flare*k)*(1-twist*Math.abs(slope)*Math.min(1, swing/18))/2; up.push([mid[i][0]+nx*h, mid[i][1]+ny*h]); lo.push([mid[i][0]-nx*h, mid[i][1]-ny*h]); tone.push(swing < 3 ? 1 : slope > .35 ? 0 : slope < -.55 ? 2 : 1); }
 const line = (list, s='L') => list.map((p, i) => (i ? 'L' : s)+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(''), whole = line(up, 'M')+line([...lo].reverse())+'Z', out = [], edge = 5;
 const tip = [up[N], lo[N]], dir = [mid[N][0]-mid[N-2][0], mid[N][1]-mid[N-2][1]], dl = Math.hypot(...dir) || 1, d = [dir[0]/dl, dir[1]/dl];
 if (end === 'fringe') for (let j = 0; j < 7; j++) { const q = (j+.5)/7, b = [lerp(tip[0][0], tip[1][0], q), lerp(tip[0][1], tip[1][1], q)], l = width*(.3+.05*Math.sin(j*2.1+phase)), s = Math.sin(j*1.7+phase)*3, wob = [b[0]+d[0]*l*.5-d[1]*s, b[1]+d[1]*l*.5+d[0]*s], e = [b[0]+d[0]*l, b[1]+d[1]*l]; out.push(ink([b, wob, e], width/7+4.5, c[4], {a:1, b:.5, tb:.4}), ink([b, wob, e], width/7-1.5, j%2 ? c[1] : c[0], {a:1, b:.5, tb:.4})); }
 let ragged = ''; if (end === 'ragged') { const n = 7, z = []; for (let j = 0; j <= n; j++) { const q = j/n, l = [4, 40, 12, 58, 22, 34, 8, 26][j]*width/90; z.push([lerp(tip[0][0], tip[1][0], q)+d[0]*l, lerp(tip[0][1], tip[1][1], q)+d[1]*l]); } ragged = line(up, 'M')+line(z)+line([...lo].reverse())+'Z'; }
 const shape = ragged || whole;
 out.push(`<path d="${shape}" fill="${c[1]}"/>`);
 // Fold bands: runs of the same tone, cut on a slant with a curved edge so they look like cloth and not like stripes.
 const pt = p => p[0].toFixed(1)+' '+p[1].toFixed(1), bow = (p, q, i, k) => { const g = [mid[Math.min(N, i+1)][0]-mid[Math.max(0, i-1)][0], mid[Math.min(N, i+1)][1]-mid[Math.max(0, i-1)][1]], l = Math.hypot(...g) || 1; return `Q${pt([(p[0]+q[0])/2+g[0]/l*k, (p[1]+q[1])/2+g[1]/l*k])} ${pt(q)}`; };
 for (const [t, col] of [[0, c[0]], [2, c[2]]]) for (let i = 0; i <= N; i++) if (tone[i] === t && tone[i-1] !== t) { let j = i; while (j < N && tone[j+1] === t) j++; if (j-i < 2) continue; const a = [], b = []; for (let q = i; q <= j; q++) { a.push(up[Math.min(N, q+2)]); b.push(lo[Math.max(0, q-3)]); } b.reverse(); out.push(`<path d="${line(a, 'M')}${bow(a[a.length-1], b[0], j, width*.22)}${line(b)}${bow(b[b.length-1], a[0], i, -width*.2)}Z" fill="${col}" opacity="${t ? .8 : .95}"/>`); i = j; }
 // Stripe near the end, then the edge of the cloth.
 if (end !== 'ragged') for (const i of [N-6, N-3]) out.push(`<path d="M${pt(up[i])}${bow(up[i], lo[i], i, width*.12)}" fill="none" stroke="${c[3]}" stroke-width="${width*.07}" opacity=".9"/>`);
 const thin = up.filter((_, i) => i%5 === 0 || i === N), thinLo = lo.filter((_, i) => i%5 === 0 || i === N);
 out.push(ink(thin, w, c[4], {a:.7, b:.8, ta:.1, tb:.1}), ink(thinLo, w*1.15, c[4], {a:.7, b:.8, ta:.1, tb:.1}));
 if (ragged) out.push(`<path d="${ragged}" fill="none" stroke="${c[4]}" stroke-width="${w*.8}" stroke-linejoin="round"/>`);
 return {svg:out.join(''), whole};
}
// The badge: three curls of wind round a small spinning core. Invented for the game.
export function swirl(P, x, y, r, c=['#8a5410', '#f2b632', '#ffe68a', '#4a2a08', '#1b2350']) {
 const arms = [0, 1, 2].map(i => { const a0 = -Math.PI/2+i*Math.PI*2/3, pts = []; for (let k = 0; k <= 6; k++) { const t = k/6, a = a0+t*2.5, q = r*(.86-.6*t); pts.push([x+Math.cos(a)*q, y+Math.sin(a)*q*1.02]); } return pts; });
 return P.oval(x, y, r*1.16, r*1.16, c[3])+P.oval(x, y, r*1.02, r*1.02, P.lin(x-r, y-r, x+r, y+r, [0, c[2]], [.45, c[1]], [1, c[0]]))+P.oval(x, y, r*.86, r*.86, c[4])+arms.map(a => ink(a, r*.34, c[1], {a:.05, b:1, ta:.7, tb:.05})+ink(a.map(p => [p[0]-r*.03, p[1]-r*.05]), r*.13, c[2], {a:.05, b:.8, ta:.7})).join('')+P.oval(x, y, r*.17, r*.17, c[2]);
}
// The hand round a grip, seen from the back: knuckles to the right, thumb on top. (x, y) is the middle of the fist.
export function grip(P, x, y, look, k=1) {
 const S = look.skin, a = (u, v, c) => [x+u*k, y+v*k, c], fist = [a(-52, -30), a(-20, -46), a(22, -46), a(44, -34), a(46, -20), a(52, -10), a(50, 4), a(53, 14), a(48, 28), a(44, 38), a(24, 48), a(-14, 44), a(-52, 34)];
 return P.cel(fist, [S.shade, S.base, S.hi], {by:[-8, -11], hiBy:[-34, -26], extra:[[-14, 14, 46, -12], [5, 12, 49, 9], [23, 12, 46, 29]].map(([v, u, u2, v2]) => P.fill([a(u, v-1), a((u+u2)/2, v-3), a(u2+6, v2-2), a(u2+4, v2+7), a((u+u2)/2, v+5)], S.shade)+ink([a(u, v), a((u+u2)/2, v+1), a(u2+3, v2)], 4.4, look.line.skin, {a:.05, b:.9, ta:.8, tb:.1})).join('')})
  +outline([a(-66, -31), a(-52, -33), a(-20, -46), a(22, -46), a(44, -34), a(46, -20), a(48, -12, 1), a(53, -2), a(50, 7, 1), a(53, 17), a(47, 28, 1), a(45, 39), a(24, 48), a(-14, 45), a(-48, 38), a(-62, 38)], 6, look.line.skin, {closed:false})
  +P.cel([a(-30, -36), a(-10, -58), a(20, -62), a(38, -52), a(34, -38), a(8, -36), a(-10, -24)], [S.shade, S.base, S.hi], {by:[-4, -7], hiBy:[-14, -14], line:look.line.skin, w:5})+ink([a(22, -58), a(32, -54), a(33, -46)], 2.8, look.line.soft, {a:.1, b:.1});
}
// The launcher: a chunky toy with a gold ring and a ripcord. The grip runs down through the fist at (x, y+...).
export function launcher(P, x, y, k=1) {
 const a = (u, v, c) => [x+u*k, y+v*k, c], N = ['#141a3e', '#27357a', '#4a62c0'], C = ['#1286b8', '#37cdf2', '#b8f4ff'], G = ['#a8660f', '#f4b733', '#ffe99a'], O = '#0b0e26';
 const stem = [a(-19, 30, 1), a(21, 30, 1), a(26, 168), a(20, 182), a(-14, 182), a(-22, 168)], cord = [a(-118, -13, 1), a(-40, -9, 1), a(-40, 9, 1), a(-118, 5, 1)], pull = [a(-146, -26), a(-120, -30), a(-112, -14), a(-114, 8), a(-124, 20), a(-148, 14), a(-154, -6)];
 const body = [a(-62, -20), a(-48, -46), a(0, -56), a(50, -46), a(64, -18), a(64, 16), a(50, 40), a(0, 50), a(-48, 42), a(-62, 18)];
 return P.cel(stem, N, {by:[-9, -3], hiBy:[-26, -4], line:O, w:5.5})+P.fill(cord, C[1])+outline(cord, 4, O)+[-104, -90, -76, -62].map(u => ink([a(u, -8), a(u, 3)], 4*k, O, {a:.8, b:.8})).join('')+P.cel(pull, G, {by:[-6, -7], hiBy:[-16, -14], line:'#4a2a08', w:5})
  +P.cel(body, N, {by:[-8, -10], hiBy:[-30, -30], line:O, w:6})+P.oval(x+2*k, y-4*k, 42*k, 40*k, O)+P.oval(x+2*k, y-4*k, 38*k, 36*k, P.lin(x-30, y-40, x+34, y+30, [0, G[2]], [.45, G[1]], [1, G[0]]))+P.oval(x+2*k, y-4*k, 27*k, 25.5*k, '#0f1740')+P.oval(x+2*k, y-4*k, 22*k, 21*k, P.rad(x-4, y-12, 30*k, [0, C[2]], [.5, C[1]], [1, C[0]]))+[0, 1, 2].map(i => { const t = -Math.PI/2+i*Math.PI*2/3; return ink([[x+2*k+Math.cos(t)*4*k, y-4*k+Math.sin(t)*4*k], [x+2*k+Math.cos(t+.5)*13*k, y-4*k+Math.sin(t+.5)*13*k], [x+2*k+Math.cos(t+1.1)*21*k, y-4*k+Math.sin(t+1.1)*20*k]], 7*k, '#0f1740', {a:1, b:.2}); }).join('')
  +ink([a(-50, -26), a(-30, -44), a(0, -49)], 5*k, '#dfe8ff', {a:.1, b:.1, op:.85})+P.oval(x+52*k, y+20*k, 5*k, 5*k, C[1]);
}
export {area, rim, runs, outline};
