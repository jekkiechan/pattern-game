// Hair is a skull cap and a handful of big locks. A lock is two edges from root to tip: `a` the outer edge, `b` the inner one.
// The same edges build the figure's hair in figure.js, so both have one silhouette.
import {along, ink, lerp} from './pen.js';
const across = (l, t, q) => { const a = along(l.a, t), b = along(l.b, t); return [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; };
// `cut` is a lock with a blunt end: `a` and `b` stop side by side instead of meeting in a point.
export const shape = l => [...l.a.map((p, i) => [p[0], p[1], i === l.a.length-1 || i === 0 ? 1 : 0]), ...[...l.b].reverse().map((p, i) => [p[0], p[1], i === l.b.length-1 || (l.cut && i === 0) ? 1 : 0])];
export function lock(P, l, H, fill, {w=6, drop=[8, 14], under=true}={}) {
 const pts = shape(l), out = [], inner = [], q = (t, k) => across(l, t, k), s = l.sheen ?? [.3, .5], dark = l.dark ?? .58;
 out.push(P.fill(pts, fill));
 // Shade on the inner half, cut to a point towards the tip and the root.
 inner.push(P.fill([q(l.root0 ?? .16, 1.1), q((l.root0 ?? .16)+.18, .86), q(.55, dark+.12), q(.78, dark), q(1, .5), q(.98, 1.2), q(.7, 1.25), q(.4, 1.25)], H.shade, .95));
 if (l.lit !== 0) inner.push(P.fill([q(.5, -.1), q(.66, .16), q(.84, .28), q(1, .45), q(.9, -.1), q(.7, -.15)], H.lift, .75));
 // Sheen: a soft lit band across the lock, then combed streaks of light in it.
 if (s) {
  const [a, b] = s, W = Math.hypot(...q((a+b)/2, 0).map((v, i) => v-q((a+b)/2, 1)[i]));
  inner.push(P.fill([q(a+.02, -.1), q(a-.05, .3), q(a-.06, .6), q(a, 1.1), q(b-.02, 1.1), [...q(b-.05, .84), 1], q(b+.07, .7), [...q(b-.04, .56), 1], q(b+.13, .4), [...q(b-.03, .26), 1], q(b+.05, .12), q(b, -.1)], H.lift, .85));
  for (const [k, u, v, z] of [[.14, .05, .0, .1], [.27, .02, .05, .15], [.42, -.01, .1, .16], [.57, .0, .03, .13], [.7, .02, .06, .09]]) inner.push(ink([q(a+u, k), q((a+b)/2, k+.015), q(b+v, k+.02)], W*z, H.sheen, {a:.1, b:.02, ta:.35, tb:.75, op:l.gleam ?? .92}));
 }
 for (const [k, t0, t1] of l.strands || [[.5, .12, .82]]) inner.push(ink([q(t0, k), q(lerp(t0, t1, .5), k+.03), q(t1, k)], w*.42, H.line, {a:.05, b:.05, op:.75}));
 out.push(P.clip(pts, inner.join('')));
 out.push(ink(l.a, w, H.line, {a:.02, b:.5, ta:l.root ?? .55, tb:.15}), ink(l.b, w*1.1, H.line, {a:.02, b:.5, ta:l.root ?? .55, tb:.15}));
 if (l.cut) out.push(ink([l.a[l.a.length-1], l.b[l.b.length-1]], w, H.line, {a:.8, b:.8}));
 return {svg:out.join(''), under:under ? P.fill([q(.22, .6), q(.4, .9), q(.6, 1), q(.8, 1), [...q(1, .5), 1], q(.85, .4), q(.6, .4), q(.4, .4)].map(p => [p[0]+drop[0], p[1]+drop[1], p[2]]), H.deep, .62) : ''};
}
