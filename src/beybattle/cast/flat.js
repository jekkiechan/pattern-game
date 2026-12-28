// Flat pieces of the drawing that wrap the island figure: the same face, straight on, and the same clothes laid out.
import {MOODS, brow, eye, mouth, nose} from './face.js';
import {swirl} from './kit.js';
import {ink, outline, sheet, shift} from './pen.js';
const svg = (P, w, h, box, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${w}" height="${h}">${P.defs()}${inner}</svg>`;
// Where a point (0..1, from the top left) of a cell sits in the picture of 4 by 3 cells.
export const cell = (u, v, col, row) => [(col+u)/4, (row+v)/3];
// 0..512 square, the face axis at x = 256. Everything is placed as in the portrait: eyes at 276, one unit is one unit.
// How much longer than the trainer's a face is below the eyes. The picture is drawn at his length and stretches with the head.
export const long = look => (Math.max(...look.geo.face.map(p => p[1]))-look.geo.near.y)/194;
export function face(look, mood='calm', more={}, own) {
 const P = sheet('f'+mood), m = {...MOODS[mood], ...look.moods?.[mood], ...more}, S = look.skin, g = look.geo, c = 256, y = 276, apart = 108*(g.far.x-g.near.x)/186, w = 120*g.near.w/102, h = 113*g.near.h/98, L1 = long(look), down = (p, d) => ((p?.y ?? g.near.y+d)-g.near.y)*1.164/L1, ny = y+down(g.nose, 80), my = y+down(g.mouth, 180), blush = x => P.glow(x, ny+18, 60, 36, S.blush, .4+.45*m.blush), out = [];
 const near = {x:c-apart, y, w, h, s:-1}, far = {x:c+apart, y, w, h, s:1}, L = {...look, flat:1, glance:0, lash:look.lash*1.15, ...(look.brow && {brow:{...look.brow, w:look.brow.w*1.25, lift:look.brow.lift+2}})};
 out.push(`<rect width="512" height="512" fill="${S.base}"/>`, look.ghost ? P.glow(c, 276, 250, 120, S.shade, .9) : P.glow(c, 210, 220, 160, S.hi, .8)); if (!look.ghost) out.push(blush(c-140), blush(c+140));
 if (look.freckles) out.push(...[[-82, 84, 6], [-106, 96, 5], [-58, 94, 5], [82, 84, 6], [106, 96, 5], [58, 94, 5]].map(([u, v, r]) => P.oval(c+u, y+v, r, r*.9, S.deep, {op:.6})));
 if (look.flat) out.push(look.flat(P, look, {c, y, near, far, ny, my}));
 // A character who draws their own eyes and mouth does so here too, in portrait units round the eye line.
 if (own) { const e = {y:0, w:g.near.w, h:g.near.h}, k = 1/L1; out.push(`<g transform="translate(${c} ${y}) scale(1.164)">`, own(P, {...L, geo:{...g, near:{...e, x:-apart/1.164, s:-1}, far:{...e, x:apart/1.164, s:1}}}, m, k), '</g>'); return svg(P, 512, 512, '0 0 512 512', out.join('')); }
 out.push(nose(P, {x:c, y:ny, k:1.05*(g.nose.k || 1)}, look), mouth(P, {x:c, y:my, k:1.2*(g.mouth.k || 1), far:1}, L, m.mouth, m.talk), eye(P, near, L, m), eye(P, far, L, m), brow(P, near, L, m), brow(P, far, L, m));
 return svg(P, 512, 512, '0 0 512 512', out.join(''));
}
// Cells for the clothes: front of the top, its back, the sleeve from shoulder to cuff, and one spare.
export function print(look, fig) { const make = (name, f) => { if (!f) return null; const P = sheet(name); return svg(P, 512, 512, '0 0 512 512', f(P, look)); }; return ['front', 'back', 'sleeve', 'spare'].map(n => make(n, fig.print?.[n])); }
const bg = c => `<rect width="512" height="512" fill="${c}"/>`;
export const PRINTS = {
 // The trainer's polo: white shoulders, a breeze in the cloth, buttons, badge and an edged collar.
 polo:back => (P, look) => { const D = 34, R = look.shirt, W = look.white, B = look.black, out = [bg(R[1])];
  out.push(P.fill([[0, 330], [120, 400], [256, 420], [392, 400], [512, 330], [512, 520], [0, 520]], R[0], .35), ink([[20, 500], [150, 390], [330, 350], [512, 400]], 34, R[0], {a:.1, b:.1, op:.5}), ink([[20, 545], [180, 440], [360, 410], [512, 460]], 17, R[0], {a:.1, b:.1, op:.5}));
  for (const s of [-1, 1]) { const f = pts => pts.map(([u, v]) => [256+s*u, v]), yoke = f([[84, -20], [90, 70], [150, 96], [262, 110], [270, -20]]); out.push(P.fill(yoke, W[1]), outline(yoke, 9, B[1], {press:0, a:1})); }
  out.push(ink([[-10, 492], [256, 500], [522, 492]], 5, R[3], {a:1, b:1})); if (back) return out.join('');
  const st = [[226, -10, 1], [286, -10, 1], [284, 250], [256, 266], [228, 250]]; out.push(P.fill(st, R[0]), P.fill(shift(st, -10, 0), R[1]), outline(st, 7, R[3]), ...[186, 226].map(y => P.oval(256, y, 11, 11, W[4])+P.oval(255, y-1, 8, 8, W[1])), swirl(P, 384, 232, 42, look.badge));
  for (const s of [-1, 1]) { const w = [[18, 60, 1], [150, 40, 1], [140, 96], [116, 186, 1], [70, 168], [18, 104, 1]].map(([u, v, q]) => [256+s*u, v+D, q]), e = [[150, 50], [116, 186], [18, 104]].map(([u, v]) => [256+s*u, v+D]); out.push(P.fill(shift(w, 0, 16), R[3], .5), P.fill(w, R[1]), P.clip(w, ink([e[0], [...e[1], 1], e[2]], 44, W[1], {a:1, b:1})+ink([e[0], [...e[1], 1], e[2]], 19, B[1], {a:1, b:1})), outline(w, 7, R[4])); }
  return out.join(''); },
 // Bands round a sleeve, from the shoulder (0) to the cuff (1).
 bands:list => () => list.map(([a, b, c]) => `<rect x="0" y="${a*512}" width="512" height="${(b-a)*512+1}" fill="${c}"/>`).join('')
};
