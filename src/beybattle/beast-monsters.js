// Scale and shell: dragons, serpent, kraken, tyrannosaur, shark, tortoise.
import {TAU, lerp, mix3, rnd, smooth, curve, MAT, v3} from './beast-kit.js';
import {locks, claw, fang, teeth} from './beast-animals.js';

const {sin, cos, PI} = Math;

// ---- Dragons ---------------------------------------------------------------
export function dragonHead(K, {horn=K.pal.bone, mane=true, crown=false, lean=1, whiskers=true}={}) {
 const P = K.pal, H = {bone:'head'}, scale = {mat:MAT.scale};
 K.bone('jaw', 'head', [0, -.16, .02]);
 K.clay(.072, c => {
  c.ball([0, .1, -.05], [.44, .36, .56], H);
  c.limb([0, .1, .35], [0, .02, 1.36], .31*lean, .19, {...H, k:.24});
  c.ball([.13, -.05, 1.02], [.13, .11, .42], {...H, pair:true, k:.14});
  c.ball([.11, .14, 1.42], [.11, .1, .13], {...H, pair:true, k:.09});
  c.ball([.36, -.06, .12], [.18, .24, .36], {...H, pair:true, k:.2});
  c.limb([.09, .26, .82], [.46, .44, .22], .065, .115, {...H, pair:true, k:.1});
  c.cut([.13, .17, 1.54], [.05, .045, .07], {rot:[0, .5, .4], pair:true, k:.04});
  c.cut([.29, .2, .62], [.19, .085, .17], {rot:[0, .5, .5], pair:true, k:.06});
  c.cut([0, -.28, .85], [.17, .14, .72], {k:.07});
  c.paint([.29, .19, .64], [.17, .09, .22], {pair:true, color:P.dark});
  c.paint([0, .34, .5], [.1, .2, 1.1], {color:P.dark, soft:.16});
 }, scale);
 K.clay(.078, c => {
  c.limb([.27, -.2, .02], [.09, -.27, 1.2], .15, .1, {bone:'jaw', pair:true, k:.18});
  c.ball([0, -.33, .6], [.22, .11, .62], {bone:'jaw', k:.18, color:P.light});
  c.ball([0, -.27, 1.22], [.14, .12, .14], {bone:'jaw', k:.12});
  c.cut([0, -.1, .7], [.13, .13, .6], {k:.07});
 }, scale);
 K.orb([0, -.17, .72], [.13, .045, .5], {color:P.mouth, glow:.9, bone:'jaw'});
 K.orb([0, -.14, .36], [.25, .19, .38], {color:P.mouth, glow:2, bone:'head'});
 teeth(K, {x0:.12, x1:.27, y:-.1, z0:1.28, z1:.35, n:6, up:.15, down:.13, head:'head', jaw:'jaw'});
 K.pair((s, n) => {
  K.orb([s*.29, .2, .625], [.125, .06, .06], {rot:[0, s*.5, s*.5], color:P.eye, glow:5, bone:'head'});
  fang(K, [s*.13, -.08, 1.36], .32, .05, 'head'); fang(K, [s*.12, -.2, 1.2], -.26, .045, 'jaw');
  // Swept double horns give the crown silhouette.
  K.sweep([[s*.24, .32, -.12], [s*.5, .8, -.5], [s*.72, 1.1, -1.15], [s*.7, 1.62, -1.75]], {w:[.17, .15, .1, 0], n:8, seg:9, color:P.dark, tip:horn, tipGlow:.35, bone:'head', mat:MAT.metal});
  K.sweep([[s*.4, .06, -.15], [s*.82, .16, -.5], [s*1.12, .5, -1.0]], {w:[.12, .09, 0], n:6, seg:6, color:P.dark, tip:horn, bone:'head', mat:MAT.metal});
  K.sweep([[s*.38, -.2, .05], [s*.68, -.3, -.3], [s*.86, -.2, -.7]], {w:[.09, .07, 0], n:5, seg:4, color:P.dark, tip:horn, bone:'head', mat:MAT.metal});
  if (crown) K.sweep([[s*.1, .4, .1], [s*.22, .95, -.05], [s*.2, 1.55, -.35]], {w:[.11, .09, 0], n:6, seg:6, color:P.dark, tip:horn, tipGlow:.5, bone:'head', mat:MAT.metal});
  K.sweep([[s*.4, .42, .28], [s*.58, .62, .06], [s*.66, .86, -.2]], {w:[.08, .06, 0], n:5, seg:3, color:P.body, tip:horn, bone:'head', mat:MAT.metal});
  // Whiskers trail from the nostrils.
  if (whiskers) K.sweep([[s*.17, .02, 1.42], [s*.46, -.06, 1.5], [s*.85, .1, 1.1], [s*1.15, .0, .45], [s*1.6, .25, -.15], [s*2.0, .12, -.6]], {w:[.045, .04, .034, .026, .018, 0], n:5, seg:14, color:P.hot, glow:.5, tipGlow:1.6, bone:'head', flex:.12});
 });
 if (mane) locks(K, [
  {c:[0, .04, -.3], r:[.4, .34], n:13, len:.8, w:.2, lean:.85, color:P.body, tip:P.hot, tipGlow:.9},
  {c:[0, .0, -.6], r:[.44, .4], n:13, len:1.05, w:.22, lean:.95, color:P.dark, tip:P.hot, tipGlow:.9}
 ], {bone:'head', flex:.09});
 if (mane) locks(K, [{c:[0, -.32, 1.0], r:[.12, .1], n:5, len:.5, w:.1, lean:.5, from:-PI*.9, to:-PI*.1, color:P.body, tip:P.hot, tipGlow:.8, curl:.4}], {bone:'jaw', flex:.09});
}
// Saw-tooth fins standing along a curved back.
function backFins(K, path, ups, {n=14, h=.45, w=.2, bones, bone=0, from=.05, to=.98, color=K.pal.hot, tipGlow=.8}) {
 const N = K.detail(n, 7);
 for (let i = 0; i < N; i++) {
  const t = lerp(from, to, i/(N-1)), p = curve(path, t), q = curve(path, Math.min(1, t+.02)), tan = v3.norm(v3.add(q, p, -1));
  let u = typeof ups[0] === 'number' ? ups : curve(ups, t); u = v3.norm(v3.add(u, tan, -v3.dot(u, tan)));
  const k = h*(.55+.6*sin(Math.min(1, t*1.1)*PI)), r = bones ? bones[Math.min(bones.length-1, Math.round(t*(bones.length-1)))] : bone;
  K.sweep([v3.add(p, u, .1), v3.add(v3.add(p, u, .3+k*.5), tan, -.06), v3.add(v3.add(p, u, .34+k*1.15), tan, -.34*k-.1)], {w:[w, w*.7, 0], h:.045, n:4, seg:3, up:v3.cross(u, tan), color:mix3(K.pal.body, color, .3), tip:color, tipGlow, bone:r});
 }
}
const grip = (K, hand, b, k=1) => { for (let i = 0; i < 4; i++) { const a = (i-1.5)*.42; claw(K, hand, v3.norm([sin(a), i === 0 || i === 3 ? -.1 : .12, cos(a)]), .55*k, .085*k, b); } };

// A long eastern dragon winding out of the blade.
function coilDragon(K, cfg) {
 const P = K.pal, destroyer = cfg.id === 30;
 const path = [[.35, .1, .3], [1.15, .55, .2], [.72, 1.0, -.95], [-.85, 1.4, -.95], [-1.25, 1.85, .25], [-.15, 2.25, .85], [.85, 2.75, .1], [.42, 3.45, -.5], [0, 3.95, -.05], [0, 4.15, .5]];
 const ups = path.map(([x, , z], i) => i > 7 ? [0, .5, -1] : i > 5 ? [x*.5, .6, z-.8] : [x*.8, .75, z*.8]);
 K.bone('chest', 'root', [0, 1.2, 0]); K.bone('neck', 'chest', [.6, 2.7, .1]); K.bone('head', 'neck', [0, 3.95, 0]);
 const bones = ['root', 'root', 'chest', 'chest', 'chest', 'chest', 'neck', 'neck', 'head', 'head'];
 K.sweep(path, {w:[.12, .3, .42, .5, .53, .52, .46, .4, .36, .33], n:14, seg:52, up:ups, color:mix3(P.dark, P.body, .6), tip:P.body, belly:P.light, bones, mat:MAT.scale});
 backFins(K, path, ups, {n:20, h:.42, bones, from:.12, to:.92});
 K.at([0, 4.2, .62], [.14, 0, 0], 1.12, () => dragonHead(K, {crown:destroyer, horn:destroyer ? P.hot : P.bone}));
 // Forearms reach from the front loop with spread talons.
 K.bone('armL', 'chest', [.55, 2.35, .7]); K.bone('armR', 'chest', [-.9, 2.0, .7]);
 K.pair((s, n) => {
  const sh = s > 0 ? [.6, 2.4, .65] : [-.85, 2.05, .7], el = [s*1.5, s > 0 ? 1.85 : 1.5, 1.0], hand = [s*1.45, s > 0 ? 2.35 : 1.75, 1.95];
  K.clay(.12, c => { c.limb(sh, el, .32, .2, {bone:'arm'+n}); c.limb(el, hand, .23, .14, {bone:'arm'+n, k:.12}); c.ball(hand, [.23, .15, .23], {bone:'arm'+n, k:.12}); }, {sym:false, mat:MAT.scale});
  grip(K, v3.add(hand, [0, 0, .12]), 'arm'+n);
  locks(K, [{c:el, r:[.14, .14], n:5, len:.6, w:.15, lean:.8, color:P.body, tip:P.hot, tipGlow:.8}], {bone:'arm'+n, flex:.06});
  if (destroyer) batWing(K, s, n, {root:[.4, 2.9, -.55], span:.92, lift:.15});
 });
 // Tail tip flares out on the far side so the whole body reads as one ribbon.
 K.bone('tail', 'root', [0, .5, -.4]);
 const tail = [[.2, .3, -.3], [-1.1, .45, -.9], [-1.95, 1.0, -.2], [-2.15, 1.9, .3], [-1.75, 2.45, .45]];
 K.sweep(tail, {w:[.36, .3, .22, .13, .05], n:10, seg:20, up:[-.4, .8, 0], color:P.body, tip:P.hot, belly:P.light, bone:'tail', flex:.06, mat:MAT.scale});
 for (let i = 0; i < 5; i++) K.sweep([[-1.78, 2.4, .45], [-1.7+(i-2)*.14, 2.8, .5], [-1.5+(i-2)*.32, 3.15+.15*(i%2), .55]], {w:[.05, .14, 0], h:.03, n:4, seg:4, up:[0, 0, 1], color:P.hot, tipGlow:1.4, bone:'tail', flex:.1});
 return {height:5.5, base:.3, mouth:['head', [0, 4.0, 2.2]], jaw:.6, flap:.3, beat:5};
}

// Leather wing: finger bones with a scalloped, glowing membrane between them.
export function batWing(K, s, n, {root=[.5, 2.9, -.5], span=1, lift=0, skin=mix3(K.pal.dark, K.pal.hot, .35), rim=K.pal.hot}={}) {
 const at = (x, y, z) => [s*(root[0]+x*span), root[1]+(y+x*lift)*span, root[2]+z*span], P = K.pal;
 const elbow = at(.95, 1.0, -.35), wrist = at(1.75, 1.85, -.2), tips = [at(3.0, 2.1, -.35), at(3.05, .95, -.5), at(2.5, -.05, -.55), at(1.45, -.6, -.5), at(.1, -.75, -.25)];
 K.bone('wing'+n, 'chest', at(0, 0, 0)); K.bone('tip'+n, 'wing'+n, elbow);
 const wing = 'wing'+n, tip = 'tip'+n;
 K.sweep([at(-.2, -.15, 0), elbow, wrist], {w:[.24, .17, .11], n:8, seg:8, color:P.body, bones:[wing, tip, tip], mat:MAT.scale});
 claw(K, wrist, [s*.1, 1, .3], .4, .08, tip);
 const bow = (a, b, k) => mix3(a, b, .5).map((x, i) => x+k[i]*span), rib = tips.map((e, i) => i === 4 ? [at(0, 0, 0), bow(at(0, 0, 0), e, [0, 0, -.1]), e] : [wrist, bow(wrist, e, [s*(i < 2 ? .1 : .16), i < 2 ? .28 : .12, -.1]), e]);
 rib.slice(0, 4).forEach((r, i) => K.sweep(r, {w:[.085, .06, 0], n:5, seg:7, color:P.body, tip:P.bone, bone:tip}));
 for (let i = 0; i < 4; i++) {
  K.sheet((u, v) => { // u runs rib to rib, v from the arm out to the scalloped hem
   const a = curve(rib[i], v), b = curve(rib[i+1], v), hem = sin(u*PI), p = mix3(a, b, u), hub = i === 3 ? mix3(wrist, at(0, 0, 0), u) : wrist, k = 1-.2*hem*v*v;
   return [hub[0]+(p[0]-hub[0])*k, hub[1]+(p[1]-hub[1])*k, hub[2]+(p[2]-hub[2])*k-.12*hem*v*span];
  }, 6, 7, {color:mix3(P.dark, skin, .4), tip:skin, bone:tip, bone2:i === 3 ? wing : tip, blend:i === 3 ? (u, v) => smooth(.2, 1, u) : null, edge:(u, v) => Math.max(smooth(.8, 1, v), .5*smooth(.86, 1, Math.abs(u*2-1))), mat:MAT.fur});
 }
}

// A broad-chested western drake with beating wings.
function drake(K, cfg) {
 const P = K.pal, wyvern = cfg.id === 9, scale = {mat:MAT.scale};
 K.bone('chest', 'root', [0, 1.2, -.3]); K.bone('neck', 'chest', [0, 2.8, -.1]); K.bone('head', 'neck', [0, 3.75, .35]);
 K.clay(.14, c => {
  c.ball([0, 2.1, -.15], [.92, 1.0, .85], {bone:'chest'}); c.ball([.5, 2.45, .15], [.48, .55, .5], {bone:'chest', pair:true, k:.25});
  c.limb([0, 1.5, -.3], [0, .15, -.1], .75, .3, {bone:'chest', k:.4});
 }, scale);
 const neck = [[0, 2.2, -.2], [0, 2.95, -.3], [0, 3.5, -.15], [0, 3.88, .35], [0, 3.95, .7]], up = [0, .5, -1];
 K.sweep(neck, {w:[.72, .56, .43, .36, .33], n:14, seg:16, up, color:P.body, bones:['chest', 'neck', 'neck', 'head', 'head'], mat:MAT.scale});
 for (let i = 0; i < 11; i++) { // overlapping belly plates
  const t = i/10, y = lerp(.95, 3.5, t), z = curve([.38, .62, .72, .62, .32, .26], t), w = curve([.4, .55, .58, .48, .36, .27], t);
  K.sweep([[-w, y+.1, z-.28], [-w*.5, y, z+.02], [0, y-.05, z+.1], [w*.5, y, z+.02], [w, y+.1, z-.28]], {w:[.02, .15, .17, .15, .02], h:.05, n:4, seg:7, up:[0, .35, 1], color:mix3(P.body, P.light, .6), bone:t > .75 ? 'neck' : 'chest'});
 }
 backFins(K, neck, up, {n:9, h:.55, w:.24, bones:['chest', 'neck', 'neck', 'head', 'head'], from:.0, to:.85});
 K.at([0, 4.08, .72], [.1, 0, 0], 1.18, () => dragonHead(K, {mane:!wyvern, lean:wyvern ? .85 : 1.05, crown:wyvern}));
 K.pair((s, n) => {
  const b = 'arm'+n, y = s > 0 ? .45 : 0;
  K.bone(b, 'chest', [s*.85, 2.4, .2]);
  const el = [s*1.3, 1.6+y*.4, .7], hand = [s*1.15, 1.6+y, 1.7];
  K.clay(.12, c => { c.limb([s*.8, 2.4, .1], el, .4, .24, {bone:b}); c.limb(el, hand, .27, .16, {bone:b, k:.12}); c.ball(hand, [.26, .17, .26], {bone:b, k:.12}); }, {sym:false, ...scale});
  grip(K, v3.add(hand, [0, 0, .14]), b, 1.1);
  batWing(K, s, n, {root:[.45, 2.75, -.5], span:wyvern ? 1.02 : .95, lift:wyvern ? .1 : .02});
 });
 K.bone('tail', 'root', [0, .9, -.7]);
 const tail = [[0, 1.0, -.5], [.5, .55, -1.5], [1.4, .7, -1.9], [2.0, 1.35, -1.5]];
 K.sweep(tail, {w:[.5, .34, .2, .06], n:10, seg:16, color:P.body, bone:'tail', flex:.05, mat:MAT.scale});
 K.sweep([[1.92, 1.25, -1.55], [2.15, 1.6, -1.4], [2.3, 2.15, -1.2]], {w:[.05, .3, 0], h:.06, n:4, seg:4, up:[0, 0, 1], color:P.hot, tipGlow:1, bone:'tail', flex:.05});
 return {height:5.4, base:.7, mouth:['head', [0, 3.95, 2.4]], jaw:.6, flap:.36, beat:wyvern ? 7 : 5.5};
}
export const dragon = (K, cfg) => (cfg.id === 2 || cfg.id === 30 ? coilDragon : drake)(K, cfg);

// ---- Serpent ---------------------------------------------------------------
export function serpent(K) {
 const P = K.pal, pale = P.light, dark = P.dark;
 K.bone('chest', 'root', [0, 1.4, -.2]); K.bone('neck', 'chest', [0, 2.6, -.3]); K.bone('head', 'neck', [0, 4.1, .1]);
 const path = [];
 for (let i = 0; i <= 9; i++) { const a = i/9*TAU*1.55+2.3, r = lerp(1.75, .85, i/9); path.push([cos(a)*r, .38+i*.13, sin(a)*r]); }
 path.push([.1, 2.0, -.75], [0, 2.8, -.42], [0, 3.6, -.12], [0, 4.2, .2]);
 const ups = path.map(([x, , z], i) => i > 9 ? [0, .3, -1] : [x*.5, 1, z*.5]);
 K.sweep(path, {w:[.06, .2, .3, .38, .43, .46, .47, .47, .46, .45, .43, .4, .36, .32], n:12, seg:58, up:ups, color:mix3(dark, P.body, .35), tip:P.body, belly:pale, bones:[...Array(9).fill('root'), 'chest', 'chest', 'neck', 'head', 'head'], mat:MAT.scale});
 // Hood: a broad cupped shield with glowing false eyes.
 const hood = (u, v, f) => {
  const a = (u-.5)*2, w = 1.75*Math.pow(sin(Math.pow(v, .72)*PI*.93+.12), .8), y = lerp(1.95, 4.55, v), c = curve([-.6, -.38, -.12, .08], v);
  return [a*w, y+.1*(1-a*a), c+.42*a*a*w*.6-.12+(f ? .1 : -.1)*(1-a*a*a*a)];
 };
 const e = u => smooth(.8, 1, Math.abs(u*2-1));
 K.sheet((u, v) => hood(u, v, 0), 16, 14, {color:P.body, tip:P.body, bone:'neck', bone2:'head', blend:(u, v) => smooth(.75, 1.1, v)*.5, edge:e, mat:MAT.scale});
 K.sheet((u, v) => hood(u, v, 1), 16, 14, {color:mix3(P.body, dark, .55), tip:P.body, bone:'neck', bone2:'head', blend:(u, v) => smooth(.75, 1.1, v)*.5, edge:e, mat:MAT.scale});
 for (let i = 0; i < 9; i++) { const v = i/8, y = lerp(1.7, 4.0, v), z = curve([-.42, .0, .22, .3], v), w = lerp(.4, .27, v); K.sweep([[-w, y+.05, z-.16], [0, y-.04, z+.08], [w, y+.05, z-.16]], {w:[.02, .13, .02], h:.05, n:4, seg:6, up:[0, .3, 1], color:pale, bone:'neck'}); }
 K.pair(s => {
  const c = [s*.95, 3.35, .3];
  K.hoop(c, .3, [s*-.35, 0, 1], {ry:.4, w:.06, n:5, seg:16, color:P.hot, glow:1.5, bone:'neck'});
  K.orb(c, [.13, .2, .05], {color:P.hot, glow:2.4, bone:'neck'});
 });
 K.at([0, 4.4, .42], [.12, 0, 0], 1.4, () => {
  K.bone('jaw', 'head', [0, -.1, -.05]);
  K.clay(.068, c => {
   c.ball([0, .06, -.05], [.43, .25, .42], {bone:'head'}); c.limb([0, .06, .2], [0, .0, .82], .28, .19, {bone:'head', k:.25});
   c.ball([.3, -.02, .0], [.2, .19, .34], {bone:'head', pair:true, k:.2}); c.limb([.1, .2, .62], [.38, .25, .15], .05, .085, {bone:'head', pair:true, k:.09});
   c.cut([.27, .12, .45], [.15, .075, .14], {rot:[0, .55, .35], pair:true, k:.05}); c.cut([0, -.2, .5], [.22, .13, .5], {k:.07}); c.cut([.08, .06, 1.0], [.035, .03, .06], {pair:true, k:.03});
   c.paint([0, .3, .1], [.12, .2, .8], {color:dark, soft:.14}); c.paint([.27, .12, .45], [.14, .08, .18], {pair:true, color:dark});
  }, {mat:MAT.scale});
  K.clay(.075, c => { c.limb([.27, -.16, -.05], [.08, -.18, .72], .11, .09, {bone:'jaw', pair:true, k:.16, color:pale}); c.ball([0, -.22, .3], [.26, .07, .45], {bone:'jaw', k:.14, color:pale}); }, {mat:MAT.scale});
  K.orb([0, -.06, .12], [.24, .13, .25], {color:P.mouth, glow:1.9, bone:'head'});
  K.pair(s => {
   K.orb([s*.275, .125, .45], [.1, .055, .055], {rot:[0, s*.55, s*.35], color:P.eye, glow:5, bone:'head'});
   fang(K, [s*.13, -.08, .84], .55, .062, 'head', .35); fang(K, [s*.09, -.12, .76], -.22, .04, 'jaw');
   K.sweep([[s*.015, -.13, .3], [s*.03, -.08, .95], [s*.05, -.0, 1.35], [s*.22, .12, 1.7]], {w:[.045, .04, .03, 0], h:.015, n:4, seg:8, color:P.hot, glow:1.3, bone:'jaw', flex:.09});
  });
 });
 return {height:5.2, base:.2, mouth:['head', [0, 4.25, 1.8]], jaw:.95, pose:(r, s) => r.turn('neck', 0, Math.sin(s.time*2.4)*.1*(1-s.roar), Math.sin(s.time*1.9)*.07)};
}

// ---- Kraken ----------------------------------------------------------------
const kArm = i => lerp(.62, TAU-.62, i/7); // the gap in front keeps the face clear
const ARMS = Array.from({length:8}, (_, i) => ({name:'arm'+i, angle:kArm(i), phase:i*1.7}));
export function kraken(K) {
 const P = K.pal, skin = mix3(P.dark, P.body, .75), pale = mix3(P.body, P.light, .5);
 K.bone('chest', 'root', [0, 1.6, 0]); K.bone('head', 'chest', [0, 2.2, 0]); K.bone('jaw', 'head', [0, 1.75, .5]);
 K.clay(.13, c => {
  c.ball([0, 3.65, -.35], [1.12, 1.35, 1.08], {bone:'head', color:skin, rot:[-.28, 0, 0]});
  c.ball([0, 2.45, .05], [.92, .72, .82], {bone:'head', color:skin, k:.35});
  c.ball([.62, 2.62, .42], [.38, .36, .36], {bone:'head', pair:true, color:P.body, k:.18});
  c.limb([.18, 2.92, .86], [.88, 3.1, .42], .09, .15, {bone:'head', pair:true, color:P.dark, k:.12});
  c.ball([0, 1.6, .05], [.85, .55, .8], {bone:'chest', color:skin, k:.3});
  for (const [x, y, z, r] of [[.5, 4.2, .4, .16], [.75, 3.7, .45, .12], [.2, 3.6, .72, .13], [.35, 4.65, -.05, .13], [.9, 4.1, -.2, .15]]) c.ball([x, y, z], r, {bone:'head', pair:true, color:P.hot, k:.12});
  c.cut([.52, 2.62, .78], [.26, .17, .2], {rot:[0, .45, .32], pair:true, k:.07});
  c.paint([.52, 2.62, .78], [.26, .17, .22], {pair:true, color:P.dark});
 });
 K.pair(s => {
  K.orb([s*.53, 2.62, .72], [.23, .135, .1], {rot:[0, s*.45, s*.32], color:P.eye, glow:4.5, bone:'head'});
  K.orb([s*.56, 2.62, .81], [.035, .12, .04], {rot:[0, s*.45, 0], n:8, color:P.dark, bone:'head'});
  K.sheet((u, v) => { const a = lerp(-.5, 1.2, u); return [s*(.85+v*.8*sin(u*PI)), 3.85+a*.7, -.55-.25*v+.1*sin(u*9)*v]; }, 9, 3, {color:skin, tip:P.hot, tipGlow:.4, bone:'head', flex:.06, edge:(u, v) => smooth(.7, 1, v)});
 });
 // Beak in the middle of the arms.
 K.sweep([[0, 2.05, .75], [0, 1.95, 1.15], [0, 1.6, 1.3]], {w:[.24, .18, 0], n:7, seg:5, color:P.bone, bone:'head', mat:MAT.metal});
 K.sweep([[0, 1.75, .7], [0, 1.6, 1.0], [0, 1.72, 1.2]], {w:[.2, .14, 0], n:7, seg:4, color:P.bone, bone:'jaw', mat:MAT.metal});
 K.orb([0, 1.85, .7], [.26, .2, .2], {color:P.mouth, glow:2, bone:'head'});
 // Eight arms: rise, roll over and curl. Bones are shared in four pairs.
 for (let i = 0; i < 8; i++) {
  const a = kArm(i), front = cos(a), s = Math.sign(sin(a)), name = 'arm'+i, dir = [sin(a), 0, cos(a)], side = [cos(a), 0, -sin(a)], reach = 1+.12*rnd(i), hi = i%2 ? 1.45 : .6;
  const P2 = (r, y, w) => [dir[0]*r+side[0]*w, y, dir[2]*r+side[2]*w], c = (i%2 ? 1 : -1)*.4;
  K.bone(name, 'chest', P2(.5, 1.4, 0));
  const path = [P2(.35, 1.7, 0), P2(1.0, .95, 0), P2(1.75*reach, .95, c*.3), P2(2.3*reach, 1.6+hi*.4, c), P2(2.2*reach, 2.15+hi, c*1.5), P2(1.8*reach, 2.35+hi, c*1.3), P2(1.75*reach, 2.0+hi, c*.8), P2(1.95*reach, 1.95+hi, c*.75)];
  const up = path.map((p, j) => j < 4 ? [dir[0]*-.3, -1, dir[2]*-.3] : j < 6 ? [-dir[0], -.2, -dir[2]] : [dir[0], .5, dir[2]]);
  K.sweep(path, {w:[.42, .37, .29, .23, .17, .12, .08, .02], n:9, seg:22, up:path.map((p, j) => j < 3 ? [dir[0], 1, dir[2]] : [dir[0], .4, dir[2]]), color:skin, tip:P.hot, tipGlow:.5, belly:pale, bone:name, flex:.16});
  if (front > -.5) for (let j = 0; j < K.detail(8, 4); j++) { const t = .2+j*.075, p = curve(path, t), u = v3.norm(curve(up, t)), r = curve([.42, .37, .29, .23, .17, .12, .08, .02], t); K.orb(v3.add(p, u, r*.92), r*.36, {n:6, color:P.hot, glow:1.1, bone:name, flex:.16*t*t}); }
 }
 return {height:5, base:.25, mouth:['head', [0, 1.9, 1.3]], jaw:.5, pose:(r, s) => { for (const {name, angle:a, phase} of ARMS) { const k = Math.sin(s.time*2.2+phase)*.11+s.roar*.2-s.lunge*.5*Math.cos(a); r.turn(name, -Math.cos(a)*k-s.lunge*.5, 0, Math.sin(a)*k); } }};
}

// ---- Tyrannosaur -----------------------------------------------------------
export function dino(K) {
 const P = K.pal, scale = {mat:MAT.scale}, belly = mix3(P.body, P.light, .55);
 K.bone('chest', 'root', [0, 1.6, -.5]); K.bone('neck', 'chest', [0, 3.0, -.1]); K.bone('head', 'neck', [0, 3.7, .3]); K.bone('tail', 'root', [0, 1.8, -1.3]);
 K.bone('armL', 'chest', [.6, 2.5, .5]); K.bone('armR', 'chest', [-.6, 2.5, .5]);
 K.clay(.14, c => {
  c.ball([0, 2.25, -.5], [.95, 1.0, 1.15], {bone:'chest'}); c.ball([0, 2.4, .1], [.68, .8, .6], {bone:'chest', color:belly, k:.3});
  c.limb([0, 2.8, -.2], [0, 3.75, .2], .74, .54, {bone:'neck', k:.35});
  c.ball([.85, 1.75, -.45], [.46, .85, .72], {bone:'root', pair:true, k:.2}); c.limb([.98, 1.25, -.05], [1.02, .75, -.6], .3, .2, {bone:'root', pair:true, k:.18});
  c.limb([1.02, .75, -.6], [1.05, .22, -.1], .19, .17, {bone:'root', pair:true, k:.12}); c.ball([1.05, .16, .15], [.3, .15, .45], {bone:'root', pair:true, k:.14});
 }, scale);
 K.pair((s, n) => {
  for (let i = 0; i < 3; i++) claw(K, [s*1.05+(i-1)*.19, .16, .5], v3.norm([(i-1)*.25, 0, 1]), .4, .09, 'root');
  const b = 'arm'+n;
  K.clay(.1, c => { c.limb([s*.58, 2.5, .5], [s*.78, 2.2, .85], .17, .11, {bone:b}); c.limb([s*.78, 2.2, .85], [s*.62, 2.3, 1.2], .11, .08, {bone:b, k:.08}); }, {sym:false, ...scale});
  for (const d of [-.25, .25]) claw(K, [s*.62, 2.3, 1.22], v3.norm([d, -.1, 1]), .32, .055, b);
 });
 K.at([0, 4.0, .5], [.12, 0, 0], 1.42, () => {
  K.bone('jaw', 'head', [0, -.22, -.12]);
  K.clay(.078, c => {
   c.ball([0, .08, -.05], [.46, .4, .5], {bone:'head'}); c.limb([0, .1, .3], [0, .02, 1.12], .38, .27, {bone:'head', k:.2});
   c.ball([.2, -.05, .9], [.13, .15, .48], {bone:'head', pair:true, k:.14}); c.ball([.36, -.05, .05], [.18, .28, .34], {bone:'head', pair:true, k:.18});
   c.limb([.17, .36, .72], [.4, .42, .22], .075, .12, {bone:'head', pair:true, k:.08}); c.ball([.13, .22, 1.24], [.1, .08, .12], {bone:'head', pair:true, k:.08});
   c.cut([.36, .2, .5], [.13, .1, .16], {rot:[0, .7, .35], pair:true, k:.06}); c.cut([.15, .2, 1.36], [.05, .04, .06], {pair:true, k:.04}); c.cut([0, -.3, .75], [.24, .16, .7], {k:.07});
   c.paint([0, .42, .4], [.2, .2, 1.1], {color:P.dark, soft:.16}); c.paint([.36, .18, .5], [.12, .09, .18], {pair:true, color:P.dark});
  }, scale);
  K.clay(.085, c => {
   c.limb([.31, -.24, -.1], [.15, -.33, 1.02], .19, .14, {bone:'jaw', pair:true, k:.18}); c.ball([0, -.42, .55], [.3, .13, .65], {bone:'jaw', color:belly, k:.2}); c.cut([0, -.14, .65], [.19, .15, .6], {k:.07});
  }, scale);
  K.orb([0, -.27, .55], [.18, .05, .45], {color:P.mouth, glow:.9, bone:'jaw'}); K.orb([0, -.12, .15], [.3, .2, .28], {color:P.mouth, glow:2.4, bone:'head'});
  teeth(K, {x0:.17, x1:.33, y:-.13, z0:1.18, z1:.2, n:8, up:.25, down:.2, head:'head', jaw:'jaw', drop:.09});
  K.pair(s => K.orb([s*.37, .19, .47], [.05, .075, .1], {rot:[0, s*-.25, 0], color:P.eye, glow:5, bone:'head'}));
 });
 // The tail whips round to one side, so it shows from the front too.
 const tail = [[0, 2.15, -1.0], [.1, 1.85, -1.9], [.9, 1.65, -2.6], [1.95, 1.95, -2.5], [2.5, 2.7, -1.9]];
 K.sweep(tail, {w:[.78, .55, .36, .2, .03], n:12, seg:16, belly, bone:'tail', flex:.05, mat:MAT.scale});
 // Burning dorsal plates from brow to tail.
 const back = [[0, 4.35, .05], [0, 3.75, -.6], [0, 3.1, -1.2], [.1, 2.45, -1.9], [.9, 1.95, -2.6], [1.95, 2.1, -2.5]];
 for (let i = 0; i < 9; i++) { const t = i/8, p = curve(back, t), k = .55+.65*sin(t*PI*.85+.35); K.sweep([p, v3.add(p, [0, .45*k, -.3*k]), v3.add(p, [0, .85*k, -.95*k])], {w:[.28*k, .22*k, 0], h:.08, n:4, seg:3, up:[1, 0, 0], color:P.body, tip:P.hot, tipGlow:1.6, bone:t < .22 ? 'neck' : t < .5 ? 'chest' : 'tail'}); }
 return {height:5, base:.02, mouth:['head', [0, 3.8, 2.4]], jaw:.72, lift:.26};
}

// ---- Shark -----------------------------------------------------------------
export function shark(K) {
 const P = K.pal, white = mix3(P.light, [1, 1, 1], .5), back = mix3(P.dark, P.body, .4), fin = (pts, w, bone, o) => K.sweep(pts, {w, h:.08, n:4, seg:7, color:back, tip:P.hot, bone, ...o});
 K.at([0, 2.95, .1], [-.95, 0, 0], 1.1, () => {
  K.bone('chest', 'root', [0, 0, 0]); K.bone('head', 'chest', [0, 0, .7]); K.bone('jaw', 'head', [0, -.35, .75]); K.bone('tail', 'chest', [0, 0, -.8]); K.bone('fluke', 'tail', [0, .1, -2.2]);
  K.clay(.12, c => {
   c.ball([0, 0, 0], [.86, .9, 1.55], {bone:'chest', color:back});
   c.limb([0, -.02, -.9], [0, .12, -2.5], .62, .15, {bone:'tail', color:back, k:.4});
   c.limb([0, .12, .8], [0, .28, 2.3], .68, .13, {bone:'head', color:back, k:.35});
   c.ball([0, .12, 1.4], [.55, .36, .7], {bone:'head', color:back, k:.2});
   c.cut([0, -.42, 1.6], [.46, .34, .62], {k:.08}); c.cut([.5, .12, 1.5], [.1, .1, .12], {pair:true, k:.06});
   for (let i = 0; i < 4; i++) c.cut([.88, .0, .75-i*.17], [.12, .38, .035], {rot:[0, 0, -.12], pair:true, k:.04});
   c.paint([0, -.82, -.2], [.95, .72, 2.4], {color:white, soft:.16}); c.paint([0, -.2, 1.7], [.6, .27, .9], {color:white, soft:.1});
  });
  K.clay(.1, c => { c.limb([.38, -.52, .75], [.1, -.62, 1.62], .16, .13, {bone:'jaw', pair:true, color:white, k:.2}); c.ball([0, -.7, 1.1], [.42, .13, .6], {bone:'jaw', color:white, k:.18}); c.cut([0, -.42, 1.25], [.3, .2, .5], {k:.07}); });
  K.orb([0, -.34, 1.02], [.47, .34, .4], {color:mix3(P.mouth, P.dark, .7), glow:.6, bone:'head'}); K.orb([0, -.36, 1.28], [.2, .15, .2], {color:P.mouth, glow:2.2, bone:'head'}); K.orb([0, -.56, 1.2], [.24, .06, .36], {color:P.mouth, glow:.7, bone:'jaw'});
  for (let i = 0; i < 13; i++) { // horseshoe rows of triangular teeth
   const a = lerp(-1.35, 1.35, i/12), x = sin(a)*.44, z = 1.02+cos(a)*.98;
   K.sweep([[x, -.12-.02*cos(a), z], [x*.96, -.42, z-.05]], {w:[.09, 0], h:[.035, 0], n:4, seg:1, up:[sin(a), 0, cos(a)], color:P.bone, glow:.3, bone:'head'});
   K.sweep([[x*.85, -.5, .88+cos(a)*.76], [x*.82, -.25, .86+cos(a)*.74]], {w:[.075, 0], h:[.03, 0], n:4, seg:1, up:[sin(a), 0, cos(a)], color:P.bone, glow:.3, bone:'jaw'});
  }
  K.pair((s, n) => {
   K.orb([s*.5, .13, 1.5], [.055, .085, .1], {color:P.eye, glow:5, bone:'head'});
   K.sweep([[s*.42, .3, 1.75], [s*.62, .27, 1.45], [s*.68, .2, 1.15]], {w:[.02, .08, .02], n:5, seg:5, color:P.dark, bone:'head'});
   K.bone('wing'+n, 'chest', [s*.7, -.35, .3]);
   fin([[s*.6, -.3, .3], [s*1.3, -.62, -.05], [s*1.95, -.95, -.6], [s*2.35, -1.05, -1.2]], [.48, .4, .24, 0], 'wing'+n, {up:[0, 1, -.1], seg:8});
   fin([[s*.35, -.55, -1.2], [s*.75, -.85, -1.5], [s*.95, -1.0, -1.9]], [.2, .16, 0], 'tail', {up:[0, 1, 0]});
  });
  fin([[0, .7, .1], [0, 1.35, -.25], [0, 1.85, -.7], [0, 2.1, -1.15]], [.55, .42, .22, 0], 'chest', {up:[1, 0, 0]});
  fin([[0, .3, -1.7], [0, .62, -1.95], [0, .78, -2.2]], [.17, .12, 0], 'tail', {up:[1, 0, 0]});
  fin([[0, .1, -2.3], [0, .75, -2.8], [0, 1.45, -3.35], [0, 1.95, -3.55]], [.24, .3, .2, 0], 'fluke', {up:[1, 0, 0]});
  fin([[0, .1, -2.3], [0, -.35, -2.75], [0, -.85, -3.1]], [.22, .22, 0], 'fluke', {up:[1, 0, 0]});
 });
 K.at([0, .35, 0], [-PI/2, 0, 0], 1, () => locks(K, [ // splash crown where it breaks the surface
  {c:[0, 0, .1], r:[.75, .75], n:13, len:1.25, w:.34, lean:-.95, color:P.body, tip:P.light, tipGlow:.6, curl:-.45},
  {c:[0, 0, 0], r:[1.0, 1.0], n:17, len:1.15, w:.34, lean:-.55, color:P.dark, tip:P.hot, tipGlow:.7, curl:-.35}
 ], {bone:0, flex:.1}));
 return {height:5, base:.15, mouth:['head', [0, 3.6, 1.6]], jaw:.55, flap:.16, beat:5, pose:(r, s) => {
  const w = Math.sin(s.time*5); // curl the body into a leap, thrash from side to side
  r.turn('head', .72-.25*s.roar, w*.09, 0); r.turn('chest', 0, -w*.05, w*.05); r.turn('tail', .3, w*.2, 0); r.turn('fluke', .1, Math.sin(s.time*5-1)*.3, 0);
 }};
}

// ---- Tortoise --------------------------------------------------------------
export function shell(K) {
 const P = K.pal, skin = P.body, plate = mix3(P.dark, P.hot, .1), pale = mix3(P.body, P.light, .6);
 K.bone('chest', 'root', [0, 1.2, -.3]); K.bone('head', 'chest', [0, 3.0, .3]); K.bone('armL', 'chest', [1.15, 2.6, .2]); K.bone('armR', 'chest', [-1.15, 2.6, .2]);
 K.at([0, 2.35, -.35], [-.18, 0, 0], 1, () => {
  // Domed carapace with raised hexagonal scutes and a spiked rim.
  K.clay(.15, c => { c.ball([0, .05, -.3], [1.75, 1.95, 1.05], {bone:'chest', color:plate}); c.ball([0, 0, .35], [1.3, 1.5, .42], {bone:'chest', color:pale, k:.2}); }, {mat:MAT.scale});
  const hex = k => Array.from({length:6}, (_, i) => [cos(i*TAU/6)*k, sin(i*TAU/6)*k]);
  for (const [x, y, k] of [[0, 1.12, .5], [0, .2, .58], [0, -.75, .5], [.95, .68, .46], [-.95, .68, .46], [.95, -.35, .46], [-.95, -.35, .46]]) {
   const q = Math.sqrt(Math.max(.05, 1-(x/1.75)**2-((y-.05)/1.95)**2)), z = -.3-1.05*q, N = v3.norm([x/3.06, (y-.05)/3.8, (z+.3)/1.1]);
   K.at([x, y, z], [Math.asin(-N[1])*1, Math.atan2(N[0], N[2]), 0], 1, () => { K.slab(hex(k), {depth:.12, bevel:.72, dome:.16, color:mix3(P.dark, P.body, .7), rim:P.hot, rimGlow:.5, bone:'chest'}); K.sweep([[0, 0, .1], [0, .05, .4], [0, .16, .72]], {w:[.17, .1, 0], n:6, seg:3, color:P.body, tip:P.bone, tipGlow:.5, bone:'chest', mat:MAT.metal}); });
  }
  for (let i = 0; i < 14; i++) { const a = (i+.5)/14*TAU, x = cos(a), y = sin(a); K.sweep([[x*1.55, y*1.75, -.12], [x*1.95, y*2.12, -.1], [x*2.2, y*2.42+.1, -.3]], {w:[.34, .24, 0], h:[.16, .11, 0], n:6, seg:3, up:[0, 0, 1], color:plate, tip:P.hot, tipGlow:.6, bone:'chest', mat:MAT.metal}); }
  K.hoop([0, .02, -.02], 1.62, [0, 0, 1], {ry:1.84, w:.2, h:.17, n:8, seg:32, color:mix3(P.dark, P.gold, .35), tip:mix3(P.dark, P.gold, .35), bone:'chest', mat:MAT.metal});
  for (let i = 0; i < 5; i++) { // broad belly bands, split down the middle
   const y = 1.0-i*.5, w = [.8, 1.08, 1.18, 1.05, .72][i], z = [.62, .74, .78, .74, .6][i];
   K.pair(s => K.sweep([[s*.03, y, z+.02], [s*w*.55, y+.02, z-.06], [s*w, y+.08, z-.36]], {w:[.21, .22, .13], h:[.05, .06, .03], n:4, seg:5, up:[0, 0, 1], color:pale, bone:'chest'}));
  }
 });
 K.clay(.12, c => c.limb([0, 3.0, .1], [0, 3.65, .8], .5, .4, {bone:'head', color:skin}), {mat:MAT.scale});
 K.at([0, 3.88, .95], [.14, 0, 0], 1.35, () => {
  K.bone('jaw', 'head', [0, -.14, .05]);
  K.clay(.075, c => {
   c.ball([0, .1, 0], [.44, .38, .5], {bone:'head', color:skin}); c.limb([0, .06, .3], [0, .02, .5], .33, .25, {bone:'head', color:skin, k:.2});
   c.limb([.08, .3, .58], [.44, .4, .1], .07, .12, {bone:'head', pair:true, color:P.dark, k:.1}); c.cut([.29, .2, .46], [.16, .085, .15], {rot:[0, .55, .42], pair:true, k:.06}); c.cut([0, -.28, .5], [.24, .14, .5], {k:.07}); c.paint([.29, .19, .46], [.15, .08, .19], {pair:true, color:P.dark});
  }, {mat:MAT.scale});
  K.clay(.085, c => { c.limb([.26, -.2, .05], [.1, -.24, .66], .13, .12, {bone:'jaw', pair:true, color:pale, k:.18}); c.ball([0, -.28, .35], [.28, .09, .4], {bone:'jaw', color:pale, k:.15}); }, {mat:MAT.scale});
  K.sweep([[0, .06, .42], [0, .1, .78], [0, .02, 1.0], [0, -.22, 1.04]], {w:[.36, .29, .17, 0], h:[.27, .19, .11, 0], n:8, seg:6, up:[0, 1, 0], color:P.gold, tip:P.bone, bone:'head', mat:MAT.metal}); // hooked beak
  K.sweep([[0, -.23, .35], [0, -.23, .68], [0, -.12, .84]], {w:[.3, .21, 0], h:[.1, .08, 0], n:6, seg:4, up:[0, 1, 0], color:P.gold, tip:P.bone, bone:'jaw', mat:MAT.metal});
  K.orb([0, -.08, .3], [.24, .13, .25], {color:P.mouth, glow:2.2, bone:'head'});
  K.pair(s => { K.orb([s*.295, .2, .45], [.11, .058, .06], {rot:[0, s*.55, s*.42], color:P.eye, glow:5, bone:'head'}); K.sweep([[s*.25, .4, -.1], [s*.42, .72, -.35], [s*.42, .95, -.8]], {w:[.12, .09, 0], n:6, seg:4, color:P.dark, tip:P.hot, bone:'head', mat:MAT.metal}); });
 });
 K.pair((s, n) => {
  const b = 'arm'+n, y = s > 0 ? .4 : 0, hand = [s*2.0, 1.95+y, 1.35], el = [s*1.95, 1.95+y*.5, .5];
  K.clay(.13, c => { c.limb([s*1.15, 2.5, .1], el, .45, .37, {bone:b, color:skin}); c.limb(el, hand, .38, .32, {bone:b, color:skin, k:.2}); c.ball(hand, [.38, .3, .36], {bone:b, color:skin, k:.15}); c.limb([s*1.0, .95, 0], [s*1.25, .4, .5], .52, .4, {bone:'root', color:skin, k:.2}); }, {sym:false, mat:MAT.scale});
  for (let i = 0; i < 4; i++) { claw(K, v3.add(hand, [(i-1.5)*.18, 0, .28]), v3.norm([(i-1.5)*.15, 0, 1]), .42, .085, b); if (i < 3) claw(K, [s*1.25+(i-1)*.22, .32, .8], v3.norm([(i-1)*.2, 0, 1]), .32, .09, 'root'); }
 });
 return {height:5, base:.1, mouth:['head', [0, 3.75, 2.2]], jaw:.5};
}
