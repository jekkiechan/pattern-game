// Open mouths for characters who bring their own: the same layers as the shared mouths (dark, tongue, teeth, lip line) round any shape.
import {ink, lerp, shift} from './pen.js';
// `top` runs from the near corner to the far one, `bottom` back again without the corners. Sizes are in portrait units.
export function maw(P, L, top, bottom, {teeth=0, tongue, low=0, gap, lines, w=6, wb=5, tip='#ff9a96', tone='#ef6f74', white='#fffdf6'}={}) {
 const a = top[0], b = top[top.length-1], pts = [[a[0], a[1], 1], ...top.slice(1, -1), [b[0], b[1], 1], ...bottom], out = [P.fill(pts, L.mouth)], inner = [], back = l => [...l].reverse(), edge = [a, ...back(bottom), b];
 if (tongue) { const [x, y, rx, ry] = tongue; inner.push(P.oval(x, y, rx, ry, tone), P.oval(x-rx*.2, y-ry*.28, rx*.5, ry*.36, tip, {op:.8})); }
 if (teeth) { inner.push(P.fill([...shift(top, 0, -8), ...back(shift(top, 0, teeth))], white), P.fill([...shift(top, 0, -8), ...back(shift(top, 0, Math.min(5, teeth*.3)))], '#cdbfd6', .7));
  if (gap) inner.push(ink([[gap[0]-.5, gap[1]-6], [gap[0], gap[1]+teeth*.5], [gap[0]+.5, gap[1]+teeth+1]], gap[2] || 4.5, L.mouth, {a:.6, b:1, ta:.3, tb:.1}));
  for (const x of lines || []) { const k = (x-a[0])/(b[0]-a[0]), y = lerp(a[1], b[1], k); inner.push(ink([[x, y-4], [x+1, y+teeth+8]], 1.8, '#c9b9c4', {a:.6, b:.1, op:.8})); } }
 if (low) inner.push(P.fill([...shift(edge, 0, 6), ...back(shift(edge, 0, -low))], '#f4ecec'));
 out.push(P.clip(pts, inner.join('')), ink(top.map(p => p.slice(0, 2)), w, L.lip, {a:.35, b:.3}), ink(edge.map(p => p.slice(0, 2)), wb, L.lip, {a:.2, b:.2, ta:.3, tb:.3}));
 return out.join('');
}
// A short crease at a corner of the mouth, where the cheek folds.
export const tuck = (pts, L, w=4.2) => ink(pts, w, L.lip, {a:.1, b:.1});
