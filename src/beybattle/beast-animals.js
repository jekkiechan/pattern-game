// Fur, hoof and feather: wolf, cerberus, lion, bison, pegasus, unicorn, phoenix.
import {TAU, lerp, mix3, rnd, curve, MAT, v3} from './beast-kit.js';

const {sin, cos, PI} = Math;

// Rows of pointed locks around an elliptical collar; the base of every mane.
export function locks(K, rings, {bone='head', flex=.05, mat=MAT.fur}={}) {
 rings.forEach(({c, r, n, len, w=.16, lean=.6, from=0, to=TAU, color=K.pal.body, tip=K.pal.hot, tipGlow=0, curl=.25, thick=.35, crown=1, droop=0, wave=.09}, row) => {
  const N = K.detail(n, 5);
  for (let i = 0; i < N; i++) {
   const a = lerp(from, to, (i+.5*(row%2)+.25*rnd(row*3+i))/N), x = cos(a), y = sin(a), l = len*(.78+.44*rnd(row*31+i))*lerp(1, crown, Math.max(0, y));
   const p = [c[0]+x*r[0], c[1]+y*r[1], c[2]], d = v3.norm([x*cos(lean), y*cos(lean), -sin(lean)]);
   const sway = wave*l*(i%2 ? 1 : -1), m = v3.add(v3.add(p, d, l*.5), [-y*sway, x*sway-droop*l*.22, 0]);
   const e = v3.add(v3.add(v3.add(p, d, l), [x*curl*.3, y*curl*.3+curl*.35, -curl], l*.6), [y*sway, -x*sway-droop*l, 0]);
   K.sweep([v3.add(p, d, -.12), v3.add(p, d, .05), m, e], {w:[w*.7, w, w*.75, 0], h:[w*thick, w*thick, w*thick*.7, 0], n:4, seg:3, up:[x, y, .4], color, tip, tipGlow, bone, flex, mat});
  }
 });
}
export const claw = (K, p, d, len, w, bone, color=K.pal.bone) =>
 K.sweep([p, v3.add(v3.add(p, d, len*.55), [0, len*.12, 0]), v3.add(v3.add(p, d, len), [0, -len*.35, 0])], {w:[w, w*.75, 0], n:5, seg:3, color, bone, mat:MAT.metal});
export const fang = (K, p, len, w, bone, back=.1) =>
 K.sweep([p, [p[0], p[1]-len*.55, p[2]+Math.abs(len)*.08], [p[0], p[1]-len, p[2]-Math.abs(len)*back]], {w:[w, w*.7, 0], n:5, seg:2, color:K.pal.bone, bone, mat:MAT.metal});
// Matching rows of teeth down both sides of a tapering muzzle.
export function teeth(K, {x0, x1, y, z0, z1, n, up=.13, down=.12, head, jaw, drop=.13}) {
 K.pair(s => { for (let i = 0; i < n; i++) {
  const t = i/(n-1), x = s*lerp(x0, x1, t), z = lerp(z0, z1, t), k = .75+.5*rnd(i+n);
  fang(K, [x, y, z], up*k, .038, head); fang(K, [x*.92, y-drop, z-.06], -down*k, .034, jaw);
 } });
}

// ---- Wolf and cerberus -----------------------------------------------------
export function wolfHead(K, {id='', furTip=K.pal.hot, fur=K.pal.body, muzzle=K.pal.light, ruff=1, cell=.072}={}) {
 const P = K.pal, head = 'head'+id, jaw = 'jaw'+id;
 K.bone(jaw, head, [0, -.18, .1]);
 K.clay(cell, c => {
  c.ball([0, .1, -.02], [.5, .44, .56], {bone:head, color:fur});
  c.limb([0, .12, .4], [0, 0, 1.3], .3, .16, {bone:head, k:.3, color:fur});
  c.ball([.1, -.08, 1.05], [.13, .13, .34], {bone:head, pair:true, k:.16, color:muzzle});
  c.ball([.33, -.12, .16], [.2, .26, .4], {bone:head, pair:true, k:.34, color:muzzle});
  c.limb([.06, .24, .74], [.42, .4, .34], .06, .09, {bone:head, pair:true, k:.16, color:fur});
  c.ball([0, .07, 1.42], [.13, .1, .1], {bone:head, k:.05, color:P.dark});
  c.cut([.27, .16, .66], [.18, .085, .16], {rot:[0, .5, .5], pair:true, k:.07});
  c.cut([0, -.3, .95], [.13, .13, .6], {k:.08});
  c.paint([0, .4, .4], [.16, .22, .85], {color:P.dark, soft:.2});
  c.paint([.27, .16, .68], [.16, .08, .2], {color:P.dark, pair:true, soft:.12});
 }, {mat:MAT.fur});
 K.clay(cell, c => {
  c.limb([.2, -.24, .1], [.06, -.29, 1.1], .15, .11, {bone:jaw, pair:true, k:.2, color:muzzle});
  c.ball([0, -.36, .5], [.24, .13, .6], {bone:jaw, k:.2, color:muzzle});
  c.cut([0, -.12, .75], [.09, .13, .55], {k:.08});
 }, {mat:MAT.fur});
 K.orb([0, -.2, .72], [.11, .05, .46], {rot:[.03, 0, 0], color:P.mouth, glow:.9, bone:jaw});
 K.orb([0, -.17, .36], [.21, .2, .36], {color:P.mouth, glow:1.7, bone:head});
 teeth(K, {x0:.1, x1:.2, y:-.12, z0:1.02, z1:.42, n:5, head, jaw});
 K.pair((s, n) => {
  K.orb([s*.265, .17, .655], [.11, .055, .06], {rot:[0, s*.5, s*.5], color:P.eye, glow:5, bone:head});
  fang(K, [s*.115, -.1, 1.2], .34, .05, head); fang(K, [s*.09, -.24, 1.1], -.28, .042, jaw);
  // Ears: a cupped outer leaf with a darker lining in front of it.
  K.bone('ear'+n+id, head, [s*.3, .4, -.02]);
  K.sweep([[s*.27, .28, .04], [s*.43, .84, -.02], [s*.54, 1.38, -.12]], {w:[.27, .22, 0], h:[.1, .06, 0], n:6, seg:4, up:[0, .2, -1], bone:'ear'+n+id, mat:MAT.fur, color:fur, tip:furTip});
  K.sweep([[s*.28, .4, .14], [s*.42, .84, .06], [s*.52, 1.24, -.05]], {w:[.15, .13, 0], h:.03, n:4, seg:3, up:[0, .2, -1], bone:'ear'+n+id, color:P.dark});
 });
 const m = ruff;
 if (ruff) locks(K, [
  {c:[0, -.08, .14], r:[.42, .33], n:17*m, len:.58, w:.14, lean:.75, from:-PI*1.12, to:PI*.12, color:muzzle, tip:muzzle, droop:.25},
  {c:[0, -.04, -.12], r:[.5, .44], n:20*m, len:.78, w:.17, lean:.85, color:fur, tip:furTip, crown:.6, curl:0, droop:.3},
  {c:[0, -.12, -.42], r:[.6, .5], n:20*m, len:.95, w:.2, lean:1.0, color:mix3(fur, P.dark, .5), tip:furTip, crown:.75, curl:0, droop:.4}
 ], {bone:head});
}

// Chest and two striking forelegs shared by the big cats and dogs.
export function forequarters(K, {fur=K.pal.body, bib=K.pal.light, bulk=1, clawLen=.42, paw=1, bibTip=K.pal.hot}={}) {
 const mat = MAT.fur;
 K.bone('chest', 'root', [0, 1.2, -.3]);
 K.bone('armL', 'chest', [1.0*bulk, 2.25, .2]); K.bone('armR', 'chest', [-1.0*bulk, 2.25, .2]);
 K.clay(.15, c => {
  c.ball([0, 2.05, -.25], [1.0*bulk, 1.25, .95], {bone:'chest', color:fur});
  c.limb([0, 1.1, -.35], [0, .1, -.1], .8*bulk, .3, {bone:'chest', color:fur, k:.4});
  c.limb([0, 2.6, .0], [0, 3.4, .5], .78*bulk, .58, {bone:'chest', color:fur, k:.35});
  c.ball([0, 2.15, .42], [.55*bulk, .8, .4], {bone:'chest', color:bib, k:.25});
 }, {mat});
 K.pair((s, n) => {
  const b = 'arm'+n, y = s > 0 ? .6 : 0, z = s > 0 ? .2 : 0, hand = [s*1.32*bulk, 1.6+y, 1.95+z], el = [s*1.42*bulk, 1.35+y*.3, .8+z*.5];
  K.clay(.125, c => {
   c.ball([s*.92*bulk, 2.25, .05], [.52, .72, .6], {bone:b, color:fur});
   c.limb([s*1.02*bulk, 2.05, .2], el, .42, .28, {bone:b, color:fur, k:.3});
   c.limb(el, hand, .29, .22, {bone:b, color:fur, k:.15});
   if (!clawLen) return;
   c.ball(v3.add(hand, [0, .02, .16]), [.33*paw, .23*paw, .38*paw], {bone:b, color:bib, k:.15});
   for (let i = 0; i < 4; i++) c.ball(v3.add(hand, [(i-1.5)*.17*paw, -.03, .48*paw-Math.abs(i-1.5)*.05]), [.1*paw, .13*paw, .17*paw], {bone:b, color:bib, k:.05});
  }, {sym:false, mat});
  if (!clawLen) K.pair(k => K.sweep([v3.add(hand, [k*.1, .06, .02]), v3.add(hand, [k*.13, -.02, .28]), v3.add(hand, [k*.12, -.1, .56])], {w:[.17, .19, .1], h:[.24, .22, .08], n:8, seg:4, color:K.pal.dark, tip:K.pal.hot, tipGlow:.6, bone:b, mat:MAT.metal}));
  if (clawLen) for (let i = 0; i < 4; i++) claw(K, v3.add(hand, [(i-1.5)*.17*paw, .02, .58*paw-Math.abs(i-1.5)*.05]), v3.norm([(i-1.5)*.12, -.12, 1]), clawLen, .068*paw, b);
  locks(K, [{c:[el[0], el[1], el[2]-.1], r:[.24, .24], n:6, len:.5, w:.15, lean:.5, color:fur, tip:bibTip}], {bone:b, flex:.03});
 });
 locks(K, [
  {c:[0, 3.0, -.45], r:[.95*bulk, .45], n:15, len:.85, w:.24, lean:1.0, from:-PI*.1, to:PI*1.1, color:fur, tip:bibTip, curl:0, droop:.55},
  {c:[0, 2.4, .5], r:[.72*bulk, .45], n:10, len:.75, w:.22, lean:-.1, from:-PI, to:0, color:bib, tip:bib},
  {c:[0, 1.75, .45], r:[.62*bulk, .4], n:8, len:.75, w:.22, lean:-.05, from:-PI*.95, to:-PI*.05, color:bib, tip:bibTip}
 ], {bone:'chest', flex:.04});
}

export function wolf(K) {
 forequarters(K);
 K.bone('head', 'chest', [0, 3.2, .3]);
 K.at([0, 3.72, .72], [.1, 0, 0], 1.32, () => wolfHead(K));
 return {height:5.2, base:.75, mouth:['head', [0, 3.6, 2.4]], jaw:.5};
}

export function cerberus(K) {
 K.q *= .6; // three heads share one budget
 const P = K.pal, fur = P.dark.map(x => x*.55), tip = P.gold;
 forequarters(K, {fur, bib:mix3(fur, P.gold, .35), bulk:1.12, bibTip:tip, paw:1.1});
 for (const [id, x, y, z, yaw, k] of [['', 0, 3.95, .85, 0, 1.2], ['A', 1.15, 3.2, .75, .5, 1.02], ['B', -1.15, 3.2, .75, -.5, 1.02]]) {
  K.bone('head'+id, 'chest', [x*.6, y-.5, z-.5]);
  K.clay(.17, c => c.limb([x*.35, 2.3, -.2], [x, y-.12, z-.25], .55, .45*k, {bone:'head'+id, color:fur}), {sym:false, mat:MAT.fur});
  K.at([x, y, z], [.12, yaw, 0], k, () => {
   wolfHead(K, {id, fur, muzzle:mix3(fur, P.gold, .3), furTip:tip, ruff:.7, cell:.095});
   K.hoop([0, -.1, -.42], .62, [0, .15, 1], {w:.09, n:6, seg:18, color:P.gold, bone:'head'+id, mat:MAT.metal});
   for (let i = 0; i < 9; i++) { const a = i/9*TAU; K.sweep([[cos(a)*.62, sin(a)*.62-.1, -.42], [cos(a)*1.02, sin(a)*1.02-.1, -.38]], {w:[.09, 0], n:5, seg:1, color:P.bone, bone:'head'+id, mat:MAT.metal}); }
  });
 }
 return {height:5.2, base:.75, rim:1.15, mouth:['head', [0, 3.9, 2.5]], jaw:.5};
}

// ---- Lion ------------------------------------------------------------------
export function lion(K) {
 const P = K.pal = {...K.pal, body:[.95, .47, .035], light:[1, .62, .16]}, fire = [.85, .13, .01], deep = [.42, .07, .01], cream = [1, .72, .34];
 forequarters(K, {bib:cream, bulk:1.08, paw:1.25, clawLen:.45, bibTip:fire});
 K.bone('head', 'chest', [0, 3.0, .2]); K.bone('jaw', 'head', [0, 3.2, 1.0]);
 K.at([0, 3.45, .85], [.08, 0, 0], 1.3, () => {
  K.clay(.075, c => {
   c.ball([0, .16, 0], [.54, .5, .52], {bone:'head'});
   c.limb([0, .24, .4], [0, .12, .98], .24, .17, {bone:'head', k:.25});
   c.ball([.16, -.09, .86], [.2, .17, .26], {bone:'head', pair:true, k:.12, color:cream});
   c.ball([.36, .02, .3], [.2, .24, .28], {bone:'head', pair:true, k:.3});
   c.limb([.07, .33, .66], [.42, .45, .42], .07, .1, {bone:'head', pair:true, k:.16});
   c.ball([0, .1, 1.08], [.2, .1, .09], {bone:'head', k:.05, color:deep});
   c.cut([.27, .22, .62], [.17, .08, .15], {rot:[0, .45, .42], pair:true, k:.07});
   c.cut([0, -.3, .7], [.2, .14, .45], {k:.08});
   c.paint([.27, .22, .62], [.16, .09, .2], {color:deep, pair:true, soft:.1});
  }, {mat:MAT.fur});
  K.clay(.08, c => {
   c.limb([.25, -.28, .1], [.1, -.34, .82], .15, .13, {bone:'jaw', pair:true, k:.2, color:cream});
   c.ball([0, -.42, .72], [.2, .16, .2], {bone:'jaw', k:.15, color:cream});
   c.cut([0, -.16, .55], [.13, .14, .42], {k:.08});
  }, {mat:MAT.fur});
  K.orb([0, -.26, .55], [.12, .04, .3], {color:P.mouth, glow:.8, bone:'jaw'});
  K.orb([0, -.16, .32], [.27, .2, .28], {color:P.mouth, glow:1.8, bone:'head'});
  teeth(K, {x0:.16, x1:.27, y:-.16, z0:.88, z1:.45, n:4, head:'head', jaw:'jaw'});
  K.pair((s, n) => {
   K.orb([s*.27, .225, .62], [.115, .058, .06], {rot:[0, s*.45, s*.42], color:P.eye, glow:5, bone:'head'});
   fang(K, [s*.16, -.14, 1.0], .36, .058, 'head'); fang(K, [s*.13, -.28, .88], -.3, .05, 'jaw');
   K.bone('ear'+n, 'head', [s*.4, .6, -.05]);
   K.sweep([[s*.4, .48, .05], [s*.58, .74, 0], [s*.68, .9, -.04]], {w:[.17, .21, .04], h:.07, n:6, seg:4, up:[0, .2, -1], bone:'ear'+n, mat:MAT.fur, tip:fire});
   for (let i = 0; i < 3; i++) K.sweep([[s*.25, -.06-i*.05, .98], [s*.65, .02-i*.1, 1.02], [s*1.0, -.08-i*.17, .85]], {w:[.013, .01, 0], n:4, seg:4, color:P.bone, glow:.6, bone:'head', flex:.03});
  });
  // The mane is the silhouette: a sunburst of fire behind a pale face.
  locks(K, [
   {c:[0, .02, .16], r:[.5, .52], n:20, len:.6, w:.2, lean:.35, color:P.body, tip:fire, curl:.1},
   {c:[0, .02, -.08], r:[.56, .6], n:22, len:1.0, w:.25, lean:.3, color:fire, tip:P.body, tipGlow:.5, curl:.2, wave:.1, droop:.12},
   {c:[0, -.02, -.36], r:[.6, .64], n:20, len:1.32, w:.3, lean:.42, color:deep, tip:fire, tipGlow:.9, curl:.35, wave:.1, droop:.15},
   {c:[0, -.1, -.6], r:[.6, .64], n:14, len:1.3, w:.32, lean:.85, color:deep, tip:fire}
  ], {bone:'head', flex:.07});
 });
 return {height:5.3, base:.75, rim:1.2, mouth:['head', [0, 3.3, 2.2]], jaw:.6};
}

// ---- Bison -----------------------------------------------------------------
export function bison(K) {
 const P = K.pal = {...K.pal, body:[.27, .1, .03], dark:[.06, .02, .008], light:[.6, .32, .13], hot:[1, .36, .06]}, wool = P.dark, tip = mix3(P.body, P.hot, .35);
 forequarters(K, {bulk:1.28, bib:wool, fur:P.body, clawLen:0, bibTip:tip});
 K.bone('head', 'chest', [0, 3.0, .2]); K.bone('jaw', 'head', [0, 2.5, 1.2]);
 K.clay(.17, c => { c.ball([0, 3.35, -.75], [1.35, 1.25, 1.15], {bone:'chest', color:wool}); }, {mat:MAT.fur});
 locks(K, [
  {c:[0, 3.2, -.05], r:[1.25, 1.1], n:20, len:.85, w:.26, lean:.7, color:wool, tip, curl:0, droop:.8},
  {c:[0, 3.3, -.7], r:[1.3, 1.2], n:20, len:.85, w:.28, lean:.95, color:wool, tip, curl:0, droop:.8}
 ], {bone:'chest', flex:.04});
 K.at([0, 3.1, 1.05], [.16, 0, 0], 1.25, () => {
  K.clay(.085, c => {
   c.ball([0, .1, 0], [.62, .56, .5], {bone:'head'});
   c.limb([0, .1, .3], [0, -.5, .72], .46, .3, {bone:'head', k:.3});
   c.ball([0, -.6, .8], [.34, .22, .24], {bone:'head', k:.14, color:P.dark});
   c.limb([.1, .12, .74], [.52, .3, .42], .07, .11, {bone:'head', pair:true, k:.14});
   c.cut([.16, -.55, 1.02], [.08, .06, .1], {rot:[0, .3, .5], pair:true, k:.05});
   c.cut([.34, .02, .72], [.15, .08, .14], {rot:[0, .5, .4], pair:true, k:.07});
   c.paint([.34, .02, .72], [.17, .1, .2], {color:P.dark, pair:true});
  }, {mat:MAT.fur});
  K.clay(.1, c => c.limb([0, -.6, .1], [0, -.86, .62], .26, .2, {bone:'jaw', color:wool}), {mat:MAT.fur});
  K.pair((s, n) => {
   K.orb([s*.345, .03, .72], [.105, .06, .06], {rot:[0, s*.5, s*.4], color:P.eye, glow:5, bone:'head'});
   K.sweep([[s*.42, .38, 0], [s*1.05, .42, .02], [s*1.52, .85, .2], [s*1.42, 1.5, .45]], {w:[.24, .22, .15, 0], n:9, seg:10, color:P.dark, tip:P.bone, tipGlow:.7, bone:'head', mat:MAT.metal});
   K.bone('ear'+n, 'head', [s*.6, .15, 0]);
   K.sweep([[s*.55, .15, 0], [s*.9, .05, .05], [s*1.1, -.15, .05]], {w:[.09, .14, 0], h:.04, n:6, seg:4, bone:'ear'+n, mat:MAT.fur});
  });
  locks(K, [
   {c:[0, .42, .22], r:[.4, .22], n:13, len:.45, w:.2, lean:-.3, color:wool, tip, curl:0},
   {c:[0, .3, -.1], r:[.62, .5], n:15, len:.6, w:.22, lean:.7, color:wool, tip, curl:0, droop:.5},
   {c:[0, -.55, .3], r:[.4, .3], n:11, len:1.05, w:.24, lean:.05, from:-PI, to:0, color:wool, tip, curl:-.2}
  ], {bone:'head', flex:.05});
 });
 return {height:5, base:.75, rim:1.15, mouth:['head', [0, 2.3, 2.2]], jaw:.3};
}

// ---- Wings -----------------------------------------------------------------
// Three overlapping rows of feathers along a raised arm. `s` mirrors the wing.
export function featherWing(K, s, n, {root=[.42, 2.75, -.35], span=1, color=K.pal.body, tip=K.pal.hot, back=K.pal.dark, tipGlow=.5, lift=0}={}) {
 const arm = [[0, 0, 0], [.72, .85, -.22], [1.5, 1.45, -.18], [1.85, 1.6, .02]].map(p => [s*(root[0]+p[0]*span), root[1]+(p[1]+lift*p[0])*span, root[2]+p[2]*span]);
 K.bone('wing'+n, 'chest', arm[0]); K.bone('tip'+n, 'wing'+n, arm[1]);
 const at = f => { const i = Math.min(2, Math.floor(f*3)), t = f*3-i; return mix3(arm[i], arm[i+1], t); };
 const row = (count, len, wide, z, c0, c1, g) => {
  for (let i = 0; i < count; i++) {
   const f = i/(count-1), p = at(Math.min(1, .05+f*1.05)), a = lerp(-1.5, 1.12, f**1.5), l = len*span*(.62+.5*sin(Math.min(1, f*1.15)*PI*.62))*(1+.06*(i%2));
   const d = [s*cos(a), sin(a)], P = (k, bend, dz) => [p[0]+d[0]*l*k-d[1]*s*bend*l, p[1]+d[1]*l*k-Math.abs(d[0])*bend*l, p[2]+z+dz*l];
   K.sweep([P(-.05, 0, 0), P(.3, -.02, .02), P(.7, .02, -.02), P(1, .1, -.14)], {w:[wide*.5, wide, wide*1.05, wide*.62, wide*.06].map(x => x*span), h:[.03, .035, .025, .004], n:4, seg:5, up:[0, 0, 1], color:c0, tip:c1, tipGlow:g, bone:f > .42 ? 'tip'+n : 'wing'+n, flex:.05, mat:MAT.fur});
  }
 };
 row(14, 1.75, .17, 0, mix3(back, color, .4), tip, tipGlow);
 row(11, 1.12, .17, .09, color, mix3(color, tip, .6), 0);
 row(10, .62, .16, .17, mix3(color, K.pal.light, .5), color, 0);
 row(8, .36, .16, .24, K.pal.light, mix3(color, K.pal.light, .5), 0);
 K.sweep(arm.map(p => [p[0], p[1], p[2]+.12]), {w:[.2, .16, .12, .04], n:7, seg:9, color, tip:K.pal.light, bones:['wing'+n, 'wing'+n, 'tip'+n, 'tip'+n], mat:MAT.fur});
}

// ---- Horses ----------------------------------------------------------------
function horse(K, {coat, mane, maneTip, hoof}) {
 const P = K.pal;
 K.bone('chest', 'root', [0, 1.3, -.4]); K.bone('neck', 'chest', [0, 2.6, .1]); K.bone('head', 'neck', [0, 3.95, .4]);
 K.bone('armL', 'chest', [.42, 2.2, .4]); K.bone('armR', 'chest', [-.42, 2.2, .4]); K.bone('tail', 'chest', [0, 1.3, -1]);
 K.clay(.105, c => {
  c.ball([0, 2.15, .02], [.66, .85, .7], {bone:'chest', color:coat});
  c.ball([.3, 2.2, .4], [.34, .5, .34], {bone:'chest', pair:true, color:coat, k:.2});
  c.limb([0, 1.9, -.2], [0, .95, -.75], .66, .6, {bone:'chest', color:coat, k:.4});
  c.limb([0, .95, -.7], [0, .1, -.1], .55, .22, {bone:'chest', color:coat, k:.4});
  c.limb([0, 2.65, .15], [0, 3.45, .2], .5, .36, {bone:'neck', color:coat, k:.35});
  c.limb([0, 3.45, .2], [0, 4.05, .52], .36, .27, {bone:'neck', color:coat, k:.25});
 });
 K.at([0, 4.12, .58], [.42, 0, 0], 1.08, () => {
  K.bone('jaw', 'head', [0, -.2, .25]);
  K.clay(.068, c => {
   c.ball([0, .08, 0], [.29, .32, .36], {bone:'head', color:coat});
   c.limb([0, .07, .2], [0, -.03, 1.08], .27, .165, {bone:'head', color:coat, k:.25});
   c.ball([.16, -.12, .16], [.14, .27, .3], {bone:'head', pair:true, color:coat, k:.22});
   c.ball([.07, -.03, 1.16], [.13, .14, .15], {bone:'head', pair:true, color:mix3(coat, P.dark, .35), k:.12});
   c.limb([.17, .2, .5], [.28, .23, .26], .05, .07, {bone:'head', pair:true, color:coat, k:.1});
   c.cut([.15, .02, 1.25], [.05, .06, .08], {rot:[0, .4, .4], pair:true, k:.05});
   c.cut([.27, .12, .42], [.08, .075, .13], {pair:true, k:.06});
   c.paint([.27, .12, .42], [.08, .09, .15], {pair:true, color:P.dark});
  });
  K.clay(.075, c => { c.limb([0, -.17, .3], [0, -.13, 1.04], .13, .1, {bone:'jaw', color:mix3(coat, P.dark, .25)}); });
  K.orb([0, -.1, .75], [.1, .06, .3], {color:P.mouth, glow:1.2, bone:'head'});
  K.pair((s, n) => {
   K.orb([s*.262, .125, .42], [.045, .06, .105], {rot:[s*-.3, 0, 0], color:P.eye, glow:5, bone:'head'});
   K.bone('ear'+n, 'head', [s*.15, .32, -.05]);
   K.sweep([[s*.14, .26, -.05], [s*.2, .5, -.03], [s*.2, .74, .05]], {w:[.09, .1, 0], h:[.06, .05, 0], n:6, seg:4, up:[s*.4, 0, -1], bone:'ear'+n, color:coat, tip:maneTip});
  });
  locks(K, [{c:[0, .3, .12], r:[.1, .06], n:6, len:.55, w:.1, lean:-.9, color:mane, tip:maneTip, tipGlow:.6, curl:-.35}], {bone:'head', flex:.06});
 });
 // Rearing forelegs: one tucked high, one striking out.
 K.pair((s, n) => {
  const b = 'arm'+n, L = s > 0, knee = [s*.52, L ? 2.62 : 2.12, L ? 1.4 : 1.45], ankle = [s*.52, L ? 1.92 : 1.62, L ? 1.85 : 2.05], toe = [s*.52, L ? 1.62 : 1.42, L ? 1.72 : 2.2];
  K.clay(.095, c => {
   c.limb([s*.42, 2.15, .45], knee, .33, .17, {bone:b, color:coat, k:.2}); c.ball(knee, .19, {bone:b, color:coat, k:.12});
   c.limb(knee, ankle, .15, .1, {bone:b, color:coat, k:.1}); c.ball(ankle, .14, {bone:b, color:coat, k:.1}); c.limb(ankle, toe, .11, .12, {bone:b, color:coat, k:.1});
  }, {sym:false});
  const d = v3.norm(v3.add(toe, ankle, -1));
  K.sweep([toe, v3.add(toe, d, .28)], {w:[.13, .2], n:8, seg:2, color:hoof, tip:hoof, tipGlow:.3, bone:b, mat:MAT.metal});
  K.orb(v3.add(toe, d, .28), [.19, .03, .19], {rot:[Math.atan2(-d[2], -d[1]), 0, 0], n:8, color:P.hot, glow:1.6, bone:b});
  locks(K, [{c:v3.add(ankle, [0, .05, -.04]), r:[.1, .1], n:6, len:.38, w:.1, lean:.6, color:mane, tip:maneTip}], {bone:b, flex:.03});
 });
 // Mane: long strands pouring off the crest, alternating sides.
 const N = K.detail(20, 11);
 for (let i = 0; i < N; i++) {
  const t = i/(N-1), y = lerp(4.5, 2.75, t), z = lerp(.45, -.32, t**.8), s = i%2 ? 1 : -1, l = .95+.55*rnd(i);
  K.sweep([[0, y, z], [s*.22, y+.16, z-.28*l], [s*(.42+.2*rnd(i+9)), y-.12*l, z-.75*l], [s*(.35+.3*rnd(i+5)), y-.1+.25*rnd(i), z-1.35*l]], {w:[.1, .19, .15, 0], h:[.06, .06, .04, 0], n:4, seg:5, up:[s, .5, 0], color:mane, tip:maneTip, tipGlow:.7, bone:t < .3 ? 'head' : 'neck', flex:.14, mat:MAT.fur});
 }
 for (let i = 0; i < 9; i++) {
  const a = (i-4)*.16, l = 1+.3*rnd(i+3);
  K.sweep([[0, 1.45, -1.1], [a*.8, 2.05, -1.75], [a*2.4, 1.6, -2.35*l], [a*3.4, .8+.4*rnd(i), -2.5*l]], {w:[.12, .24, .2, 0], h:[.08, .08, .05, 0], n:4, seg:6, up:[1, 0, 0], color:mane, tip:maneTip, tipGlow:.7, bone:'tail', flex:.2, mat:MAT.fur});
 }
}
export function pegasus(K, cfg) {
 const P = K.pal;
 horse(K, {coat:P.body, mane:P.hot, maneTip:P.light, hoof:P.steel});
 K.pair((s, n) => featherWing(K, s, n, {span:1.02, color:cfg.id === 22 ? P.body : P.light, tip:P.hot, back:P.dark}));
 return {height:5.1, base:.7, mouth:['head', [0, 3.6, 1.7]], jaw:.17, flap:.4, beat:7};
}
export function unicorn(K) {
 const P = K.pal, violet = [.42, .16, 1], pink = [1, .32, .75];
 horse(K, {coat:P.body, mane:violet, maneTip:pink, hoof:P.gold});
 K.at([0, 4.12, .58], [.42, 0, 0], 1.08, () => {
  K.sweep([[0, .28, .26], [0, 1.2, .66], [0, 2.15, 1.02]], {w:[.15, .1, 0], n:12, seg:18, spiral:10, color:P.gold, tip:[1, .8, .5], glow:.4, tipGlow:2.2, bone:'head', mat:MAT.metal});
 });
 // A halo of star shards marks it as the healer.
 K.bone('halo', 'root', [0, 3.4, -.9]);
 for (let i = 0; i < 9; i++) {
  const a = lerp(-.35, PI+.35, i/8), k = i%2 ? .3 : .44, x = cos(a)*2.15, y = 3.3+sin(a)*1.75;
  K.at([x, y, -.9], [0, 0, a-PI/2], k, () => K.slab([[0, 1.1], [.2, .2], [.62, 0], [.2, -.2], [0, -.7], [-.2, -.2], [-.62, 0], [-.2, .2]], {depth:.12, bevel:.45, color:P.light, rim:P.hot, glow:.9, rimGlow:.4, bone:'halo', mat:MAT.crystal}));
 }
 return {height:5.4, base:.7, mouth:['head', [0, 3.6, 1.7]], jaw:.17, pose:(r, s) => r.turn('halo', 0, 0, Math.sin(s.time*.9)*.12)};
}

// ---- Phoenix ---------------------------------------------------------------
export function phoenix(K, cfg) {
 const P = K.pal, gold = [1, .58, .08], deep = mix3(P.dark, P.body, .35);
 K.bone('chest', 'root', [0, 1.4, 0]); K.bone('neck', 'chest', [0, 2.8, .05]); K.bone('head', 'neck', [0, 3.6, .25]); K.bone('tail', 'chest', [0, 1.4, -.4]);
 K.bone('armL', 'chest', [.3, 1.5, .1]); K.bone('armR', 'chest', [-.3, 1.5, .1]);
 K.clay(.1, c => {
  c.ball([0, 2.3, .05], [.6, .82, .62], {bone:'chest'});
  c.limb([0, 1.9, -.05], [0, .95, -.35], .5, .26, {bone:'chest', k:.35});
  c.limb([0, 2.75, .12], [0, 3.3, .05], .42, .27, {bone:'neck', k:.3});
  c.limb([0, 3.3, .05], [0, 3.8, .35], .27, .24, {bone:'neck', k:.2});
 }, {mat:MAT.fur});
 K.at([0, 3.92, .45], [.12, 0, 0], 1.12, () => {
  K.bone('jaw', 'head', [0, -.08, .2]);
  K.clay(.062, c => {
   c.ball([0, .04, 0], [.29, .28, .36], {bone:'head'});
   c.ball([0, .04, .3], [.17, .17, .16], {bone:'head', k:.14, color:gold});
   c.limb([.05, .15, .4], [.27, .25, .14], .04, .065, {bone:'head', pair:true, k:.08});
   c.cut([.2, .1, .27], [.12, .06, .12], {rot:[0, .55, .4], pair:true, k:.05});
   c.paint([.2, .08, .27], [.11, .08, .14], {pair:true, color:P.dark});
  }, {mat:MAT.fur});
  K.sweep([[0, .05, .3], [0, .09, .58], [0, -.02, .82], [0, -.26, .9]], {w:[.16, .13, .075, 0], h:[.15, .12, .08, 0], n:8, seg:8, up:[0, 1, 0], color:gold, tip:P.bone, bone:'head', mat:MAT.metal});
  K.sweep([[0, -.07, .25], [0, -.1, .52], [0, -.1, .7]], {w:[.13, .1, 0], h:[.07, .05, 0], n:6, seg:4, color:gold, bone:'jaw', mat:MAT.metal});
  K.pair(s => K.orb([s*.205, .095, .265], [.075, .045, .05], {rot:[0, s*.55, s*.4], color:P.eye, glow:5, bone:'head'}));
  for (let i = 0; i < 9; i++) { // crest: a crown of fire
   const s = (i-4)/4, l = 1.25-.45*Math.abs(s);
   K.sweep([[s*.12, .22, .05], [s*.3, .3+.4*l, -.25], [s*.62, .3+.72*l, -.75*l], [s*.85, .4+1.0*l, -1.15*l]], {w:[.06, .13, .17, 0], h:.02, n:4, seg:5, up:[.3, 0, 1], color:P.hot, tip:gold, tipGlow:1.6, bone:'head', flex:.09, mat:MAT.fur});
  }
 });
 locks(K, [
  {c:[0, 3.3, .1], r:[.26, .24], n:12, len:.45, w:.15, lean:-.1, from:-PI*1.1, to:PI*.1, color:P.body, tip:gold, curl:-.3},
  {c:[0, 2.85, .3], r:[.42, .3], n:12, len:.55, w:.18, lean:-.05, from:-PI*1.1, to:PI*.1, color:P.body, tip:P.hot, curl:-.2},
  {c:[0, 2.35, .42], r:[.46, .3], n:11, len:.6, w:.19, lean:-.05, from:-PI, to:0, color:P.body, tip:gold, curl:-.2},
  {c:[0, 1.85, .3], r:[.4, .3], n:9, len:.6, w:.18, lean:.05, from:-PI, to:0, color:deep, tip:P.hot, curl:-.2}
 ], {bone:'chest', flex:.03});
 K.pair((s, n) => {
  featherWing(K, s, n, {root:[.4, 2.7, -.2], span:1.12, color:P.body, tip:gold, back:deep, tipGlow:1.1, lift:-.05});
  const b = 'arm'+n, foot = [s*.55, 1.05, 1.0]; // talons
  K.clay(.11, c => { c.limb([s*.3, 1.55, .1], [s*.48, 1.3, .6], .27, .13, {bone:b}); c.limb([s*.48, 1.3, .6], foot, .1, .08, {bone:b, color:gold, k:.1}); }, {sym:false});
  for (let i = 0; i < 3; i++) claw(K, foot, v3.norm([(i-1)*.6+s*.1, .05, 1]), .5, .075, b, gold);
  claw(K, foot, [0, -.4, -.8], .35, .07, b, gold);
 });
 // Tail plumes sweep out behind and curl up into burning eyes.
 for (let i = 0; i < 7; i++) {
  const s = (i-3)/3, k = 1-.22*Math.abs(s), x = s*2.0, path = [[s*.15, 1.35, -.35], [x*.35, .75, -1.0], [x*.8, .5, -1.65*k], [x*1.12, .95+.45*Math.abs(s), -2.0*k], [x*1.18, 1.85+.7*Math.abs(s), -1.95*k]];
  K.sweep(path, {w:[.1, .15, .2, .36, 0], h:.035, n:4, seg:12, up:[[0, 1, .4], [0, 1, .4], [0, 1, .8], [0, .3, 1], [0, 0, 1]], color:P.body, tip:gold, tipGlow:.5, bone:'tail', flex:.12, mat:MAT.fur});
  K.orb(curve(path, .8), [.13, .19, .08], {color:gold, glow:2.2, n:8, bone:'tail', flex:.08});
 }
 return {height:5.4, base:.35, mouth:['head', [0, 3.85, 1.6]], jaw:.5, flap:.42, beat:6};
}
