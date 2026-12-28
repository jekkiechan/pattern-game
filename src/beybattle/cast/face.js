// `look.own` may hold a character's own {brow, nose, mouth}; a mouth that returns nothing falls back to the shared one.
// The acting face: eyes, brows, nose and mouth as functions of a mood. Everyone in the cast shares it; `look` gives colours and proportions.
import {ink, lerp, outline} from './pen.js';
// lean, arm and lift move the body: a tilt from the waist, a swing of the near arm, how high the head is held.
// open: lids. lower: how far the cheek pushes the lower lid up. bi/bo: inner and outer end of the brow, up is positive. by: whole brow. gaze: x to the far side, y down.
export const MOODS = {
 calm:{open:1, lower:.06, bi:0, bo:0, by:0, arch:1, gaze:[.0, .0], iris:1, mouth:'calm', blush:.5, tilt:0, lean:0, arm:0, lift:0},
 happy:{open:1, lower:.34, bi:3, bo:7, by:13, arch:1.35, gaze:[0, -.05], iris:1.04, mouth:'grin', blush:1, tilt:-3, lean:-1.6, arm:-7, lift:6},
 worried:{open:1.02, lower:0, bi:20, bo:-9, by:3, arch:.35, gaze:[-.05, .1], iris:.9, mouth:'wobble', blush:.35, tilt:3, sweat:1, slant:-.08, lean:1.2, arm:5, lift:-12},
 determined:{open:.93, lower:.16, bi:-19, bo:9, by:-7, arch:.55, gaze:[.05, 0], iris:.98, mouth:'firm', blush:.35, tilt:-1.5, slant:.2, lean:1.8, arm:-10, lift:-2},
 surprised:{open:1.17, lower:-.1, bi:6, bo:4, by:21, arch:1.5, gaze:[0, 0], iris:.84, mouth:'oh', blush:.45, tilt:-1, lean:-2.2, arm:3, lift:8},
 sad:{open:.72, lower:.05, bi:19, bo:-12, by:-1, arch:.4, gaze:[-.08, .3], iris:1, mouth:'down', blush:.45, tilt:5, slant:-.14, lean:.8, arm:6, lift:-10},
 cheeky:{open:.96, lower:.3, bi:-6, bo:10, by:6, arch:1.1, gaze:[.05, -.02], iris:1.02, mouth:'smirk', blush:.8, tilt:-4, near:{by:13, bi:4}, far:{by:-5, bi:-9}}
};
// The shape of an eye, in halves of its own box: [across, height when open, height when shut]. A character may bring their own as `look.lids`; anything it leaves out is taken from here.
const LIDS = {in:[-.5, .15], out:[.51, .1], up:[[-.44, -.16, .22], [-.24, -.43, .3], [.06, -.52, .34], [.34, -.35, .28], [.47, -.1, .18]], dn:[[.4, .34, .42], [.12, .485, .72], [-.18, .46, .66], [-.4, .31, .32]], crease:[[-.3, -.61, .02], [.05, -.72, -.02], [.38, -.53, 0], [.53, -.3, .02]],
 cast:[[.56, .06, .2], [.44, .05, .25], [.3, -.17, .3], [.06, -.33, .4], [-.22, -.25, .4], [-.42, .02, .3]], under:[[-.3, .43, .6], [-.02, .5, .74], [.26, .445, .6], [.44, .29, .36]], iris:[1, 1, 0]};
// s is -1 for the eye nearer the camera's left, +1 for the other. u runs from the nose outwards.
export function eye(P, {x, y, w, h, s}, look, m) {
 const at = (u, v, c) => [x+s*u*w, y+v*h, c], E = look.eye, L = look.line, open = m.open, low = m.lower, shut = open < .12, K = look.lids ? {...LIDS, ...look.lids} : LIDS;
 // The lid slides from wide open to a soft closed curve.
 const slant = m.slant || 0, lid = (u, v, down) => at(u, lerp(down, v, open)+slant*(.5-u)*.55), up = [at(...K.in, 1), ...K.up.map(q => lid(...q)), at(...K.out, 1)];
 const dn = [at(...K.out, 1), ...K.dn.map(q => at(q[0], q[1]-low*q[2])), at(...K.in, 1)];
 const out = [], lash = (a, k=1) => ink(a, 11.5*k*look.lash, L.lash, {a:.16, b:.1, ta:.75, tb:.16});
 const crease = K.crease.map(q => lid(...q));
 if (!shut) {
  const ball = [...up, ...dn.slice(1, -1)], ix = x+(m.gaze[0]*w*.5)+look.glance*w, iy = y+h*(-.02+m.gaze[1]*.5+K.iris[2]), rx = h*.385*m.iris*(s > 0 ? .93 : 1)*K.iris[0], ry = h*.455*m.iris*K.iris[1];
  if (look.ghost) {
   out.push(P.fill(ball, P.rad(ix, iy, h*.62, [0, '#ffffff'], [.45, '#f4ecff'], [1, '#b99bff'])), P.oval(ix, iy, rx*.78, ry*.8, '#ffffff'), P.clip(ball, P.oval(ix, iy, rx, ry, 'none', {})+`<ellipse cx="${ix}" cy="${iy}" rx="${rx}" ry="${ry}" fill="none" stroke="#c9b0ff" stroke-width="3.5" opacity=".9"/>`));
  } else out.push(P.fill(ball, E.white), P.clip(ball, [
   P.oval(ix, iy, rx+2.6, ry+2.6, E.ring),
   P.oval(ix, iy, rx, ry, P.lin(ix, iy-ry, ix, iy+ry, [0, E.top], [.4, E.mid], [.78, E.low], [1, E.glow])),
   // Light gathers at the bottom of the iris, with fine streaks running out from the pupil.
   P.glow(ix+rx*.04, iy+ry*.62, rx*.92, ry*.52, E.glow, .95), P.glow(ix+rx*.04, iy+ry*.74, rx*.55, ry*.28, E.spark, .85),
   ...[-74, -52, -32, -12, 9, 29, 50, 72].map((r, i) => { const a = (90+r)*Math.PI/180, c = Math.cos(a), d = Math.sin(a), e = i%2 ? .9 : .8; return ink([[ix+c*rx*.5, iy+d*ry*.54], [ix+c*rx*e, iy+d*ry*e]], 3.1, i%2 ? E.spark : E.mid, {op:i%2 ? .8 : .5, a:.9, b:.05, ta:.1, tb:.9}); }),
   `<ellipse cx="${ix}" cy="${iy}" rx="${rx-2}" ry="${ry-2}" fill="none" stroke="${E.ring}" stroke-width="5" opacity=".45"/>`,
   P.oval(ix, iy-ry*.02, rx*.44, ry*.47, E.pupil), P.glow(ix, iy-ry*.02, rx*.62, ry*.64, E.pupil, .55),
   // The lid throws a shadow over the white and the top of the iris.
   P.fill([...(look.lids ? [lid(K.in[0]-.1, K.in[1], .3), ...K.up.map(q => lid(...q))] : [lid(-.6, .12, .3), lid(-.44, -.16, .3), lid(-.24, -.43, .3), lid(.06, -.53, .34), lid(.34, -.35, .28)]), ...K.cast.map(q => lid(...q))], '#3a1a38', .34),
   P.oval(ix+rx*.45, iy-ry*.26, rx*.2, ry*.34, '#bfe6ff', {r:24, op:.42}),
   P.oval(ix-rx*.36, iy-ry*.42, rx*.335, ry*.31, '#ffffff', {r:-18}),
   P.oval(ix+rx*.4, iy+ry*.42, rx*.15, ry*.14, '#ffffff', {op:.95})
  ].join('')));
  out.push(ink(K.under.map(q => at(q[0], q[1]-low*q[2])), 3.6, L.lid, {a:.05, b:.3, ta:.6, tb:.5}));
 }
 if (look.lidTone && !shut) out.push(P.fill([...up.slice(0, -1), [...up[up.length-1].slice(0, 2), 1], ...[...crease].reverse()], look.lidTone, .8));
 if (open > .12) out.push(ink(crease, 3.4, L.lid, {a:.05, b:.1, op:.8}));
 // Upper lash line: thin at the nose, heavy over the outer third, then a flick.
 out.push(lash([at(...(K.lashIn || [-.52, .12])), ...up.slice(1, -1).map(p => [p[0], p[1]-1]), at(...(K.lashOut || [.57, lerp(.14, .0, open)]))]));
 if (look.flick) out.push(ink([lid(.4, -.25, .24), lid(.52, -.19, .22), lid(.63, -.23, .16)], 6*look.lash, L.lash, {a:.9, b:.04, ta:.2, tb:.9}));
 if (look.ghost && !shut && !look.flat) out.push(P.glow(x, y, w*1.05, h*1.05, '#ffffff', .75), P.glow(x-w*.1, y, w*2.1, h*.34, '#ffffff', .55));
 return out.join('');
}
// `halo` is the skin-coloured edge that keeps a brow readable where it lies over dark hair.
export function brow(P, {x, y, w, h, s}, look, m, halo) {
 if (look.own?.brow) return look.own.brow(P, {x, y, w, h, s}, look, m, halo);
 const o = s < 0 ? m.near : m.far, bi = m.bi+(o?.bi || 0), bo = m.bo+(o?.bo || 0), by = m.by+(o?.by || 0), t = look.brow, at = (u, v) => [x+s*u*w, y-h*.5-t.lift-by*1.1-v];
 const pts = [at(-.47, bi-2), at(-.16, lerp(bi, bo, .34)+7*m.arch), at(.2, lerp(bi, bo, .7)+10*m.arch), at(.6, bo-6)];
 if (halo) return ink(pts.map((p, i) => [p[0]+(i ? i-3 ? 0 : 3*s : -3*s), p[1]]), t.w+8, t.halo, {a:.75, b:.2, ta:.28, tb:.62});
 return ink(pts, t.w, t.c, {a:.62, b:.06, ta:.28, tb:.62})+ink([at(-.36, bi+1), at(-.1, lerp(bi, bo, .36)+9*m.arch), at(.2, lerp(bi, bo, .7)+11.5*m.arch)], t.w*.26, t.hi, {op:.65});
}
export function nose(P, {x, y, k=1}, look) {
 if (look.own?.nose) return look.own.nose(P, {x, y, k}, look);
 const S = look.skin, a = (u, v, c) => [x+u*k, y+v*k, c];
 return P.fill([a(10, -34), a(17, -14), a(21, 0), a(13, 9), a(-4, 10), a(-15, 5), a(-5, 2), a(5, -6), a(8, -18)], S.shade, .62)
  +P.oval(x-3*k, y-9*k, 7.5*k, 6*k, S.hi, {r:-25, op:.95})+P.oval(x-4.5*k, y-11*k, 3*k, 2.3*k, '#fff', {r:-25, op:.85})
  +ink([a(-13, 6), a(-3, 11), a(8, 10), a(17, 3)], 4.2*k, look.line.skin, {a:.05, b:.15, ta:.6, tb:.5})
  +ink([a(13, -31), a(17, -18), a(20, -6)], 2.6*k, look.line.soft, {a:.02, b:.2, op:.55});
}
// Mouths are drawn round (0, 0) with the near side on the left; `far` squeezes the other half.
export function mouth(P, {x, y, k=1, far=.86}, look, kind, talk=0) {
 const own = look.own?.mouth?.(P, {x, y, k, far}, look, kind, talk); if (own) return own;
 const S = look.skin, L = look.line, a = (u, v, c) => [x+u*k*(u > 0 ? far : 1), y+v*k, c], under = (u, v, w, h=5) => P.oval(x+u*k, y+v*k, w*k, h*k, S.shade, {op:.55}), out = [];
 const inside = (top, bottom, {teeth=0, tongue=0, tl=[4, 34, 26, 15], low=0}={}) => { const pts = [...top, ...bottom]; out.push(P.fill(pts, L.mouth), P.clip(pts, (tongue ? P.oval(x+tl[0]*k, y+tl[1]*k, tl[2]*k, tl[3]*k, '#ef6f74')+P.oval(x+(tl[0]-5)*k, y+(tl[1]-4)*k, tl[2]*.5*k, tl[3]*.36*k, '#ff9a96', {op:.8}) : '')+(teeth ? P.fill([...top.map(p => [p[0], p[1]-6, p[2]]), ...[...top].reverse().map(p => [p[0], p[1]+teeth*k, p[2]])], '#fffdf6')+P.fill([...top.map(p => [p[0], p[1]-8, p[2]]), ...[...top].reverse().map(p => [p[0], p[1]+4*k, p[2]])], '#cdbfd6', .7) : '')+(low ? P.fill([...bottom.map(p => [p[0], p[1]+6, p[2]]), ...[...bottom].reverse().map(p => [p[0], p[1]-low*k, p[2]])], '#f4ecec') : ''))); };
 if (kind === 'calm') out.push(under(3, 21, 13), ink([a(-37, -9), a(-24, 1), a(0, 6), a(22, 1), a(41, -13)], 5.8, L.lip, {a:.5, b:.3, ta:.3, tb:.5}), ink([a(-42, -4), a(-38, -10), a(-32, -14)], 3.8, L.lip, {a:.1, b:.1}));
 if (kind === 'flat') out.push(under(2, 20, 12), ink([a(-28, 0), a(-8, 2), a(12, 2), a(30, -1)], 5.6, L.lip, {a:.3, b:.3}));
 if (kind === 'grin') { const top = [a(-51, -15, 1), a(-26, -5), a(4, -1), a(32, -6), a(54, -17, 1)], bot = [a(54, -17, 1), a(47, 9), a(28, 31), a(2, 38), a(-25, 30), a(-44, 9), a(-51, -15, 1)]; out.push(under(4, 50, 16)); inside(top, bot.slice(1, -1), {teeth:13, tongue:1}); out.push(ink(top, 6, L.lip, {a:.35, b:.3}), ink(bot, 5, L.lip, {a:.2, b:.2, ta:.3, tb:.3}), ink([a(-59, -20), a(-53, -15), a(-46, -13)], 4.4, L.lip, {a:.1, b:.1}), ink([a(50, -14), a(57, -18), a(61, -23)], 4, L.lip, {a:.1, b:.1})); }
 if (kind === 'smirk') { const top = [a(-44, -8, 1), a(-18, -1), a(12, -3), a(38, -14), a(58, -29, 1)], bot = [a(58, -29, 1), a(55, -4), a(36, 17), a(8, 23), a(-20, 15), a(-44, -8, 1)]; out.push(under(10, 36, 15)); inside(top, bot.slice(1, -1), {teeth:19}); out.push(P.clip([...top, ...bot.slice(1, -1)], [-22, 2, 26, 44].map(u => ink([a(u, -20), a(u+1, 16)], 1.8, '#c9b9c4', {a:.6, b:.1, op:.8})).join('')), ink(top, 6, L.lip, {a:.35, b:.3}), ink(bot, 5, L.lip, {a:.2, b:.2, ta:.3, tb:.3}), ink([a(-51, -12), a(-46, -8), a(-40, -5)], 4.2, L.lip, {a:.1, b:.1}), ink([a(54, -25), a(63, -32), a(66, -41)], 4.6, L.lip, {a:.2, b:.1})); }
 if (kind === 'wobble') out.push(under(2, 24, 17), ink([a(-35, 10), a(-24, -1), a(-10, 3), a(3, -4), a(16, 2), a(27, -2), a(39, 9)], 6.4, L.lip, {a:.2, b:.15, ta:.25, tb:.25}), ink([a(-39, 7), a(-36, 12), a(-31, 14)], 3.6, L.lip, {a:.1, b:.1}));
 if (kind === 'firm') out.push(under(2, 22, 15, 5.5), ink([a(-38, 2), a(-16, 5), a(6, 3), a(26, -5), a(43, -18)], 6.8, L.lip, {a:.45, b:.45, ta:.3, tb:.5}), ink([a(37, -25), a(43, -19), a(46, -11)], 4, L.lip, {a:.1, b:.1}), ink([a(-42, -3), a(-38, 2), a(-37, 7)], 3.4, L.lip, {a:.1, b:.1}));
 if (kind === 'oh') { const o = [a(0, -19), a(17, -9), a(21, 10), a(12, 27), a(-3, 31), a(-17, 24), a(-22, 8), a(-16, -10)]; out.push(under(0, 44, 12)); out.push(P.fill(o, L.mouth), P.clip(o, P.oval(x, y+26*k, 17*k, 11*k, '#ef6f74')), outline(o, 5, L.lip)); }
 if (kind === 'down') out.push(under(2, 22, 13), ink([a(-28, 8), a(-14, 0), a(4, -2), a(20, 2), a(30, 9)], 5.4, L.lip, {a:.15, b:.15}), ink([a(-32, 6), a(-29, 10), a(-26, 13)], 3.4, L.lip, {a:.1, b:.1}));
 if (kind === 'talk') { const t = .35+talk*.65, top = [a(-32, -6, 1), a(-10, -5), a(12, -5), a(33, -8, 1)], bot = [a(33, -8, 1), a(24, 18*t), a(2, 26*t), a(-20, 18*t), a(-32, -6, 1)]; out.push(under(2, 22+18*t, 12)); inside(top, bot.slice(1, -1), {teeth:7, tongue:1, tl:[2, 24*t, 18, 9]}); out.push(ink(top, 5.4, L.lip, {a:.3, b:.3}), ink(bot, 4.4, L.lip, {a:.2, b:.2})); }
 return out.join('');
}
