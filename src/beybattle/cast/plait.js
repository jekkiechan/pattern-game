// A plait: plump strands that cross over the middle, one side and then the other, drawn from the top down.
// `path` is its middle line, `width` a number or a function of the way along it (0 to 1). H is a hair palette.
import {along, ink, outline, rim} from './pen.js';
export function plait(P, path, width, H, {n=12, w=5.5, rimC, kick, sheen=1, from=0, to=1}={}) {
 const wide = typeof width === 'function' ? width : () => width, N = 60, line = Array.from({length:N+1}, (_, i) => along(path, i/N));
 let L = 0; for (let i = 1; i <= N; i++) L += Math.hypot(line[i][0]-line[i-1][0], line[i][1]-line[i-1][1]);
 // A place on the plait: `s` along it, `v` across it in half widths; the ends run straight on.
 const at = (s, v, c) => { const t = Math.max(0, Math.min(1, s)), f = Math.min(N-1, Math.floor(t*N)), q = t*N-f, a = line[f], b = line[f+1], p = line[Math.max(0, f-1)], z = line[Math.min(N, f+2)], d = [z[0]-p[0], z[1]-p[1]], l = Math.hypot(...d) || 1, h = wide(t)/2, over = (s-t)*L; return [a[0]+(b[0]-a[0])*q-d[1]/l*v*h+d[0]/l*over, a[1]+(b[1]-a[1])*q+d[0]/l*v*h+d[1]/l*over, c]; };
 const step = (to-from)/n, out = [];
 // One strand: in under the last one at the top, out round the edge, then down and across the middle to a point.
 for (let i = 0; i < n; i++) {
  const s = i%2 ? 1 : -1, c = from+(i+.5)*step, q = (u, v, k) => at(c+u*step, s*v, k);
  const pts = [q(-1.15, .02, 1), q(-.95, .56), q(-.3, 1.0), q(.42, 1.05), q(1.05, .72), q(1.6, .1), q(1.95, -.42, 1), q(1.2, -.38), q(.35, -.24), q(-.5, -.16)];
  const lit = s > 0 ? 1 : 0; // the side towards the light when the path runs downwards
  out.push(P.fill(pts, lit ? H.base : H.shade)+P.clip(pts, [
   P.fill([q(-1.3, .1), q(-.9, .7), q(-.1, 1.15), q(.7, 1.1), q(.95, .74), q(.2, .5), q(-.6, .3)], lit ? H.lift : H.base, .95),
   P.fill([q(2.1, -.5), q(1.6, .35), q(1.1, .85), q(1.3, .1), q(.7, -.1), q(.1, -.12), q(.3, -.5)], H.deep, lit ? .55 : .75),
   sheen ? [[.8, -.42, .34], [.62, -.34, .5], [.44, -.3, .34]].map(([v, a, b]) => ink([q(a, v), q((a+b)/2, v+.03), q(b, v-.05)], wide(c)*.075, H.sheen, {a:.1, b:.05, ta:.4, tb:.6, op:lit ? .95*sheen : .4*sheen})).join('') : '',
   ink([q(-.8, .3), q(0, .52), q(.8, .32), q(1.6, -.2)], w*.42, H.line, {a:.05, b:.05, op:.75}), ink([q(-.5, .08), q(.2, .2), q(.9, .04)], w*.36, H.line, {a:.05, b:.05, op:.6}),
   kick && lit ? rim(pts, w*.9, kick, {dir:[-1, 0], pow:2, op:.8}) : '', rimC && !lit ? rim(pts, w*1.3, rimC, {dir:[1, -.1], pow:1.8, op:.9}) : ''
  ].join(''))+outline(pts, w, H.line, {press:.35}));
 }
 return {svg:out.join(''), at};
}
