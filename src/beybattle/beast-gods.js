// The spirits of the top tiers. Each is one idea given a body, the same idea its special move plays out:
// order, nothingness (`unknown`, in beast-arms.js), an endless dragon, the big bang, the night sky,
// the gate of the underworld, the end of gravity, living glass and the road everyone drives over.
import {TAU, clamp, curve, lerp, mix3, rnd, smooth, MAT, v3} from './beast-kit.js';
import {locks, claw, horse, featherWing, forequarters, wolfHead} from './beast-animals.js';
import {dragonHead} from './beast-monsters.js';
import {warrior, cloak, ngon, star, STAR} from './beast-arms.js';

const {sin, cos, PI} = Math, X = MAT.crystal, M = MAT.metal, FRONT = [0, 0, 1];
// Three dimensional spike: a glass thorn, a ray, a horn.
const spike = (K, p, d, len, w, o={}) => K.sweep([p, v3.add(p, d, len*.35), v3.add(p, d, len)], {w:[w*.8, w, 0], n:4, seg:3, up:Math.abs(d[2]) > .8 ? [0, 1, 0] : FRONT, mat:X, ...o});
// A broken slab with a lumpy outline.
const shard = (K, p, r, rot, seed, o={}) => K.at(p, rot, 1, () => K.slab(Array.from({length:7}, (_, i) => { const a = i/7*TAU, k = r*(.72+.5*rnd(seed*7+i)); return [cos(a)*k, sin(a)*k]; }), {depth:r*.35, bevel:.7, dome:r*.3, mat:MAT.rock, ...o}));

// ---- THE PATTERN: order -------------------------------------------------------
// The king of the honeycomb: black-violet plate edged in gold, a horned helm, and wings made of the
// same hexagon tiles his special lights on the floor. Only his spirit carries every colour at once.
export const PRISM = [[1, .05, .3], [.62, .07, 1], [.1, .18, 1], [0, .5, 1], [0, .8, .42], [1, .5, .02]];
export function pattern(K) {
 const plate = [.085, .05, .26], under = [.05, .03, .15], gold = [1, .43, .035], ember = [1, .7, .22];
 const prism = t => { const x = clamp(t)*(PRISM.length-1), i = Math.min(PRISM.length-2, Math.floor(x)); return mix3(PRISM[i], PRISM[i+1], x-i); };
 const armour = (p, r, k, shape, bone, o={}) => K.at(p, r, k, () => K.slab(shape, {depth:.1, bevel:.84, dome:.1, color:plate, rim:gold, rimGlow:.35, bone, mat:M, ...o}));
 K.at([0, -.72, 0], [0, 0, 0], 1, () => { // low, so the blade and not the logo covers the end of him
 warrior(K, {skin:under, mat:M, wide:1.06, arms:{L:[[2.0, 2.2, .3], [2.05, 2.0, 1.5]], R:[[-2.0, 2.2, .3], [-2.05, 2.0, 1.5]]}, fist:0, cell:.15});
 // Halo: two hexagons turning against each other behind the head.
 for (const n of ['haloA', 'haloB']) K.bone(n, 'chest', [0, 3.95, -.55]);
 const hexagon = (r, w, bone, z, color, tip) => { for (let i = 0; i < 6; i++) {
  const a = k => k/6*TAU+PI/6, p = k => [cos(a(k))*r, 3.95+sin(a(k))*r, z]; K.sweep([p(i), mix3(p(i), p(i+1), .5), p(i+1)], {w:[w, w*1.25, w], h:.08, n:4, seg:2, up:[0, 0, 1], color, glow:.35, bone, mat:M});
  if (tip) K.at(p(i), [0, 0, a(i)-PI/2], 1, () => K.slab([[0, .62], [.17, .02], [0, -.2], [-.17, .02]], {depth:.09, bevel:.6, color:ember, rim:gold, glow:1.3, rimGlow:.5, bone, mat:X}));
 } };
 hexagon(1.5, .06, 'haloA', -.55, gold, true); hexagon(1.12, .05, 'haloB', -.5, [.75, .3, 1], false);
 K.pair((s, n) => {
  // Honeycomb wings: tiles on one lattice, fanned from the shoulder and ending in a rim of blades.
  K.bone('wing'+n, 'chest', [s*.55, 2.7, -.6]); K.bone('tip'+n, 'wing'+n, [s*1.9, 3.25, -.9]);
  const R = .335, turn = .3, hub = [.62, 2.62], reach = a => 1.35+1.15*Math.max(0, cos((a-.42)*1.35)), hue = a => prism((a+.62)/1.85), back = r => -.62-.13*r*r*.6;
  for (let i = -2; i < 9; i++) for (let j = -7; j < 9; j++) {
   const u = (i+j*.5)*R*1.84, v = j*R*1.6, x = u*cos(turn)-v*sin(turn), y = u*sin(turn)+v*cos(turn), r = Math.hypot(x, y), a = Math.atan2(y, x);
   if (r < .3 || r > reach(a) || a < -.62 || a > 1.23) continue;
   K.at([s*(hub[0]+x), hub[1]+y, back(r)], [0, s*.2*r, s*turn], 1, () => K.slab(ngon(6, R, PI/6), {depth:.07, bevel:.76, dome:.08, color:hue(a), rim:gold, glow:.5+.12*r, rimGlow:.35, bone:(r > 1.5 ? 'tip' : 'wing')+n, mat:X}));
  }
  for (let k = 0; k < 8; k++) {
   const a = -.6+k*.255, r = reach(a)-.05, len = .78+.5*sin((k+1)/9*PI)+(k%2 ? -.16 : .1), at = [s*(hub[0]+cos(a)*(r+len*.5)), hub[1]+sin(a)*(r+len*.5), back(r)-.08];
   K.at(at, [0, s*.35, s*(a-PI/2)], 1, () => K.slab([[0, len], [.19, len*.15], [.12, -len*.62], [-.12, -len*.62], [-.19, len*.15]], {depth:.05, bevel:.68, dome:.08, color:hue(a), rim:gold, glow:.78, rimGlow:.45, bone:'tip'+n, mat:X}));
  }
  // Shoulders: three stacked hexagons and a rising blade.
  for (let i = 0; i < 3; i++) armour([s*(1.25+i*.22), 3.12-i*.27, .16-i*.02], [-.35, s*(.5+i*.12), s*(-.32-i*.22)], [1, .8, 1], ngon(6, .62-i*.1, 0), 'arm'+n, {dome:.2});
  K.sweep([[s*1.2, 3.3, 0], [s*1.72, 3.72, -.1], [s*1.88, 4.35, -.25]], {w:[.2, .17, 0], h:.12, n:4, seg:5, up:[0, 0, 1], color:gold, tip:ember, tipGlow:.8, bone:'arm'+n, mat:M});
  K.hoop([s*1.62, 2.52, .16], .37, v3.norm([s*.8, -.68, .3]), {w:.07, h:.12, n:4, seg:10, color:gold, bone:'arm'+n, mat:M});
  // Gauntlets, and a tile of the pattern turning over each open hand.
  const wr = [s*2.12, 2.12, 1.4], palm = v3.add(wr, [s*.03, .1, .2]);
  K.sweep([[s*2.0, 2.18, .3], [s*2.08, 2.08, .85], wr], {w:[.27, .37, .25], h:[.27, .35, .22], n:6, seg:5, color:plate, bone:'arm'+n, mat:M});
  K.sweep([[s*2.24, 2.2, .9], [s*2.62, 2.45, .55], [s*2.86, 2.95, .15]], {w:[.17, .13, 0], h:.1, n:4, seg:4, up:[0, 0, 1], color:gold, tip:ember, tipGlow:.6, bone:'arm'+n, mat:M});
  K.orb(palm, [.27, .15, .27], {color:plate, bone:'arm'+n, mat:M});
  for (let i = 0; i < 5; i++) { const a = (i-2)*.62; claw(K, v3.add(palm, [sin(a)*.2, .02, cos(a)*.18]), v3.norm([sin(a)*.8, .75, cos(a)*.55]), .5-.05*Math.abs(i-2), .075, 'arm'+n, gold); }
  const tile = v3.add(palm, [0, .62, .02]); K.bone('tile'+n, 'arm'+n, tile);
  K.at(tile, [-.15, s*.3, 0], 1, () => K.slab(ngon(6, .3, PI/6), {depth:.09, bevel:.7, dome:.1, color:s > 0 ? PRISM[3] : PRISM[0], rim:gold, glow:1.15, rimGlow:.8, bone:'tile'+n, mat:X}));
  // Chest plates.
  armour([s*.47, 2.72, .52], [-.12, s*.3, s*.04], 1, [[-s*.4, .34], [s*.44, .42], [s*.56, .02], [s*.2, -.42], [-s*.34, -.3]], 'chest', {dome:.12});
  armour([s*.42, 1.62, .42], [.1, s*.45, s*.1], 1, [[-.2, .3], [.22, .26], [.24, -.2], [0, -.36], [-.24, -.2]], 'chest');
  // Tassets hang like blades.
  for (let i = 0; i < 3; i++) armour([s*(.3+i*.4), .72-i*.03, .46-i*.32], [-.16, s*(.3+i*.55), s*(.1+i*.12)], 1, [[-.2, .6], [.2, .6], [.24, 0], [0, -.75], [-.24, 0]], 0);
 });
 // The core: a burning hexagon, the first tile of the pattern.
 armour([0, 2.32, .66], [-.05, 0, 0], 1, ngon(6, .44, PI/6), 'chest', {color:under, rimGlow:.7});
 K.at([0, 2.32, .8], [0, 0, 0], 1, () => K.slab(ngon(6, .27, PI/6), {depth:.07, bevel:.7, dome:.06, color:[1, .86, .62], rim:[1, .4, .8], glow:3.2, rimGlow:1.6, bone:'chest', mat:0}));
 armour([0, 1.55, .6], [.08, 0, 0], 1, ngon(6, .26, PI/6), 'chest');
 // Helm.
 K.at([0, 3.98, .12], [.04, 0, 0], .92, () => helm(K, {plate, gold, ember, prism}));
 });
 return {height:5.1, base:.12, shift:.25, vein:.35, rim:1.2, flap:.07, beat:1.7, tone:{rim:[1, .56, .2], light:[1, .84, .6], dark:[.05, .03, .16]}, mouth:['head', [0, 3.1, .8]], jaw:0, lift:.06, pose:(r, s) => {
  r.turn('haloA', 0, 0, .16*sin(s.time*.5)+s.roar*PI/3); r.turn('haloB', 0, 0, -s.time*.6); r.size('haloA', 1+.12*s.roar-.2*s.windup); r.size('haloB', 1-.14*s.roar);
  r.turn('tileL', 0, s.time*1.2, 0); r.turn('tileR', 0, -s.time*1.2, 0); for (const n of ['tileL', 'tileR']) { r.move(n, 0, .06*sin(s.time*2.2)+.35*s.roar, 0); r.size(n, 1+.5*s.roar); }
  for (const [n, k] of [['L', 1], ['R', -1]]) { r.turn('wing'+n, 0, -k*.35*s.windup, k*(.12*s.roar-.3*s.windup)); r.turn('tip'+n, 0, 0, k*(.1*s.roar-.22*s.windup)); }
 }};
}
// A crowned war helm: dark cheeks, a gold face plate split by a ridge, and eyes that burn through the gap.
export function helm(K, {plate, gold, ember, prism}) {
 const bone = 'head', up = FRONT;
 K.orb([0, .08, -.12], [.6, .74, .6], {color:plate, bone, n:14, mat:M});
 K.slab([[0, .42], [.3, .56], [.62, .34], [.56, -.2], [.34, -.66], [0, -.92], [-.34, -.66], [-.56, -.2], [-.62, .34], [-.3, .56]], {depth:.38, bevel:.8, dome:.16, color:[.03, .015, .09], rim:plate, bone, mat:M});
 K.pair(s => {
  K.sweep([[s*.1, .05, .62], [s*.32, .15, .56], [s*.56, .33, .4]], {w:[.02, .085, 0], h:.06, n:4, seg:6, up, color:[1, .66, .22], glow:4.2, bone}); // eye
  K.sweep([[s*.02, .14, .72], [s*.34, .36, .62], [s*.72, .66, .34]], {w:[.1, .13, .04], h:.12, n:4, seg:5, up, color:gold, tip:ember, tipGlow:.3, bone, mat:M}); // brow
  K.sweep([[s*.6, .2, .3], [s*.46, -.32, .46], [s*.12, -.86, .5]], {w:[.1, .2, .06], h:.13, n:4, seg:6, up, color:gold, bone, mat:M}); // cheek
  // Great horns, then a crown of coloured fins behind them.
  K.sweep([[s*.3, .58, .3], [s*.78, 1.0, .18], [s*1.0, 1.62, 0]], {w:[.17, .16, 0], h:[.15, .13, 0], n:6, seg:9, color:gold, tip:ember, tipGlow:1, bone, mat:M});
  for (let i = 0; i < 3; i++) K.sweep([[s*(.42+i*.08), .5-i*.3, -.1], [s*(.82+i*.1), .82-i*.42, -.25], [s*(1.22+i*.06), 1.12-i*.62, -.5]], {w:[.15, .13, 0], h:.07, n:4, seg:4, up, color:prism(.15+i*.25), tip:ember, glow:.4, tipGlow:.9, bone, mat:X});
 });
 K.sweep([[0, .5, .62], [0, .02, .8], [0, -.5, .66], [0, -.9, .46]], {w:[.09, .08, .13, .03], h:.11, n:4, seg:7, up, color:gold, bone, mat:M}); // ridge
 K.sweep([[0, .46, .5], [0, 1.05, .34], [0, 1.72, .02]], {w:[.2, .17, 0], h:.12, n:4, seg:6, up, color:gold, tip:ember, tipGlow:1.1, bone, mat:M});
 K.at([0, .62, .68], [-.2, 0, 0], 1, () => K.slab(ngon(6, .19, PI/6), {depth:.07, bevel:.62, color:[1, .5, .85], rim:gold, glow:3, rimGlow:.8, bone, mat:0}));
}

// ---- L-Drago: the dragon without an end ------------------------------------
// Three fire serpents chase each other round a burning ring; the emperor bursts out of the middle.
export function emperor(K) {
 const night = [.05, .006, .014], blood = [.42, .006, .02], fire = [1, .16, .01], sun = [1, .55, .06], C = [0, 2.85, -.75], R = 2.12;
 K.pal = {...K.pal, body:blood, dark:night, hot:fire, light:[.8, .2, .03], bone:sun, eye:[1, .86, .3], mouth:[1, .3, .02]};
 K.bone('ring', 'root', C); K.bone('chest', 'root', [0, 1, 0]); K.bone('neck', 'chest', [0, 1.7, -.2]); K.bone('head', 'neck', [0, 2.7, .2]);
 for (let k = 0; k < 3; k++) {
  const from = k/3*TAU, on = (t, r=R, z=0) => { const a = from+t*TAU*.29; return [C[0]+cos(a)*r, C[1]+sin(a)*r, C[2]+z+.16*sin(t*PI*2)]; }, out = t => { const a = from+t*TAU*.29; return [cos(a), sin(a), 0]; };
  K.sweep(t => on(t), {w:[.03, .17, .27, .33, .34, .27], n:9, seg:26, up:out, color:blood, tip:mix3(blood, fire, .6), tipGlow:.15, belly:[1, .4, .04], bone:'ring', mat:MAT.scale});
  for (let i = 0; i < 13; i++) { // a crest of flame, swept back by the spin
   const t = .08+i*.072, d = out(t), l = .42+.5*sin(t*PI)+.18*(i%2), p = on(t, R+.12), a = Math.atan2(d[1], d[0]);
   K.sweep([p, on(t-.03, R+.15+l*.5), on(t-.1, R+.1+l)], {w:[.15, .15, 0], h:.05, n:4, seg:4, up:FRONT, color:mix3(blood, fire, .6), tip:sun, glow:.25, tipGlow:1.15, bone:'ring', flex:.02});
  }
  K.at(on(1.0), [0, 0, from+TAU*.29+PI/2], 1.45, () => { // head, local +x runs along the ring
   K.sweep([[-.1, 0, 0], [.24, .04, .03], [.62, .02, .02], [.95, -.02, 0]], {w:[.29, .37, .22, .1], h:[.27, .3, .17, .07], n:8, seg:7, up:FRONT, color:mix3(blood, fire, .5), tip:fire, bone:'ring', mat:MAT.scale});
   K.sweep([[.1, .22, .05], [.45, .36, .05], [.8, .3, .03]], {w:[.12, .1, 0], n:5, seg:4, up:FRONT, color:blood, tip:sun, tipGlow:.6, bone:'ring', mat:M});
   K.pair(s => K.sweep([[.12, s*.2, .16], [-.2, s*.42, .24], [-.62, s*.46, .2]], {w:[.1, .08, 0], n:5, seg:4, up:FRONT, color:night, tip:sun, tipGlow:.9, bone:'ring', mat:M}));
   K.orb([.36, -.07, .27], [.075, .03, .04], {rot:[0, 0, .3], color:[1, .8, .3], glow:4, bone:'ring'}); K.orb([.36, .13, .27], [.075, .03, .04], {rot:[0, 0, -.3], color:[1, .8, .3], glow:4, bone:'ring'});
  });
 }
 // The emperor: black scale, molten belly.
 const neck = [[0, .05, .1], [.5, .7, -.2], [.1, 1.45, -.35], [-.12, 2.05, -.1], [0, 2.6, .3], [0, 2.85, .75]];
 K.sweep(neck, {w:[.3, .55, .64, .56, .45, .38], n:14, seg:26, up:[0, .3, -1], color:night, tip:mix3(night, blood, .6), belly:[1, .35, .04], bones:['root', 'chest', 'chest', 'neck', 'head', 'head'], mat:MAT.scale});
 K.at([0, 3.02, .82], [.14, 0, 0], 1.34, () => {
  dragonHead(K, {crown:true, horn:sun, mane:false, whiskers:true});
  locks(K, [{c:[0, .02, -.25], r:[.44, .36], n:12, len:.85, w:.22, lean:.55, color:blood, tip:fire, tipGlow:.9}, {c:[0, .05, -.55], r:[.5, .44], n:13, len:1.25, w:.25, lean:.5, color:mix3(blood, fire, .5), tip:sun, tipGlow:1.2}], {bone:'head', flex:.1});
 });
 K.pair((s, n) => {
  const b = 'arm'+n, el = [s*1.35, 1.35, .75], hand = [s*1.42, 1.75, 1.75]; K.bone(b, 'chest', [s*.5, 1.6, .1]);
  K.clay(.13, c => { c.limb([s*.35, 1.65, 0], el, .4, .25, {bone:b, color:night}); c.limb(el, hand, .28, .17, {bone:b, color:night, k:.12}); c.ball(hand, [.28, .18, .28], {bone:b, color:blood, k:.12}); }, {sym:false, mat:MAT.scale});
  for (let i = 0; i < 4; i++) { const a = (i-1.5)*.46; claw(K, v3.add(hand, [sin(a)*.12, 0, .1]), v3.norm([sin(a), .1, cos(a)]), .66, .1, b, sun); }
  locks(K, [{c:el, r:[.17, .17], n:5, len:.75, w:.17, lean:.8, color:fire, tip:sun, tipGlow:1.4}], {bone:b, flex:.08});
 });
 return {height:5.4, base:.2, rim:1.1, vein:.8, tone:{rim:[.62, .11, .01], light:[1, .6, .2], dark:[.12, .008, .012]}, mouth:['head', [0, 2.8, 2.6]], jaw:.6, pose:(r, s) => { r.turn('ring', 0, 0, s.time*.55+s.roar*1.5); r.size('ring', 1-.16*s.windup+.1*s.roar); }};
}

// ---- Pegasis: the first second of everything -------------------------------
export function bigbang(K) {
 const deep = [.025, .045, .24], blue = [.05, .2, .85], ice = [.16, .6, 1], white = [.8, .94, 1], pink = [1, .07, .42], gold = [1, .62, .14], G = [0, 3.3, -1.3];
 K.pal = {...K.pal, body:deep, dark:[.015, .02, .1], hot:ice, light:[.3, .66, 1], steel:[.75, .82, .95], eye:white, mouth:pink};
 horse(K, {coat:deep, mane:ice, maneTip:[.6, .9, 1], hoof:gold});
 // Stars shine through a midnight coat.
 for (let i = 0; i < 22; i++) { const a = lerp(-1.25, 1.25, rnd(i+2)), y = lerp(1.35, 3.4, rnd(i+40)), k = y > 2.75 ? .4 : .7, z = (y > 2.75 ? .18 : .1)+cos(a)*(k+.02); star(K, [sin(a)*(k-.02), y, z], (.09+.1*rnd(i+9)**2), y > 2.75 ? 'neck' : 'chest', {rot:[0, a, 0]}); }
 K.at([0, 4.42, 1.12], [-.55, 0, 0], .2, () => K.slab(STAR, {depth:.2, bevel:.45, dome:.1, color:white, rim:gold, glow:2.8, rimGlow:1, bone:'head', mat:0}));
 K.sweep([[-.42, 2.68, .52], [0, 2.4, .8], [.42, 2.68, .52]], {w:[.05, .1, .05], h:.05, n:4, seg:8, up:FRONT, color:gold, bone:'chest', mat:M}); star(K, [0, 2.38, .92], .24, 'chest');
 // Two great wings, and four more made only of light.
 K.pair((s, n) => {
  featherWing(K, s, n, {root:[.4, 2.7, -.35], span:1.02, color:[.03, .14, .72], tip:[.3, .78, 1], back:deep, tipGlow:1.1, lift:.16});
  for (let w = 0; w < 2; w++) for (let i = 0; i < 5; i++) {
   const a = -.02-w*.52-i*.115, l = 2.55-w*.55-Math.abs(i-1.5)*.3, p = [s*.45, 2.35-w*.38, -.72-w*.12], at = (k, up) => [p[0]+s*cos(a)*l*k, p[1]+sin(a)*l*k+up, p[2]];
   K.sweep([p, at(.45, .22), at(1, .1)], {w:[.05, .15, 0], h:.035, n:4, seg:6, up:FRONT, color:w ? pink : blue, tip:w ? gold : ice, glow:.35, tipGlow:1.8, bone:'wing'+n, flex:.03});
  }
 });
 // The young galaxy turns behind, with the six stars of the drive on its rim.
 K.bone('galaxy', 'root', G);
 K.orb(G, [.72, .72, .12], {color:[1, .55, .5], glow:1.7, bone:'galaxy', n:18});
 for (let k = 0; k < 6; k++) {
  const a0 = k/6*TAU, on = (t, dr=0) => { const a = a0+t*2.1, r = .55+t*2.35+dr; return [G[0]+cos(a)*r, G[1]+sin(a)*r, G[2]-.05*t]; };
  K.sweep(t => on(t), {w:[.4, .42, .32, .17, 0], h:.03, n:4, seg:18, up:FRONT, color:k%2 ? pink : [.42, .05, 1], tip:k%2 ? [.42, .05, 1] : [.08, .3, 1], glow:1, tipGlow:1, bone:'galaxy'});
  for (let i = 0; i < 5; i++) star(K, v3.add(on(.25+i*.15, .32*(rnd(k*5+i)-.35)), [0, 0, .06]), .05+.05*rnd(k+i*3), 'galaxy');
  star(K, [G[0]+cos(a0+PI/6)*2.75, G[1]+sin(a0+PI/6)*2.75, G[2]+.05], .42, 'galaxy');
 }
 return {height:5.4, base:.6, rim:1, vein:.5, tone:{rim:[.07, .26, .62], light:[.85, .94, 1], dark:[.02, .03, .14]}, mouth:['head', [0, 3.6, 1.7]], jaw:.17, flap:.34, beat:5.5, pose:(r, s) => { r.turn('galaxy', 0, 0, -s.time*.35-s.roar*1.2); r.size('galaxy', (1-.45*s.windup+.22*s.roar)*(1-.85*smooth(0, .35, s.lunge))); }};
}

// ---- Orion: the night sky, hunting ------------------------------------------
export function orion(K) {
 const night = [.012, .022, .085], glass = [.03, .1, .5], ice = [.2, .58, 1], white = [.93, .97, 1], gold = [1, .66, .2];
 K.pal = {...K.pal, body:glass, dark:night, hot:ice, light:white, eye:white, gold};
 const J = {L:[[1.75, 2.75, .75], [1.7, 3.2, 1.6]], R:[[-1.75, 2.8, -.05], [-.75, 3.0, .6]]};
 warrior(K, {skin:night, arms:J, wide:1.12, fist:.23, cell:.15, waist:.52, mat:M});
 // A cloak of sky, pinned with stars.
 cloak(K, {top:3.25, low:.15, r0:.75, r1:2.25, open:.9, color:[.02, .04, .17], tip:[.06, .3, 1], tear:.75, glow:.7});
 for (let i = 0; i < 16; i++) { const u = lerp(.04, .96, rnd(i+3)), v = lerp(.3, .85, rnd(i+21)), a = lerp(.95, TAU-.95, u), r = lerp(.75, 2.25, v**.8)*1.06; if (cos(a) > -.35) star(K, [sin(a)*r*1.15, lerp(3.25, .15, v), -.1+cos(a)*r*.85+.06], .07+.07*rnd(i), 'chest', {rot:[0, a, 0]}); }
 K.pair((s, n) => {
  for (let i = 0; i < 3; i++) K.at([s*(1.2+i*.17), 3.02-i*.24, .14], [-.3, s*(.4+i*.1), s*(-.35-i*.2)], 1, () => K.slab([[-s*.42, .2], [s*.1, .42], [s*.62, .12], [s*.5, -.2], [-s*.3, -.26]], {depth:.08, bevel:.82, dome:.16, color:glass, rim:ice, rimGlow:.5, bone:'arm'+n, mat:X}));
  K.at([s*.44, 2.66, .5], [-.12, s*.3, 0], 1, () => K.slab([[-s*.36, .32], [s*.44, .4], [s*.52, 0], [s*.16, -.44], [-s*.32, -.3]], {depth:.08, bevel:.85, dome:.12, color:glass, rim:ice, rimGlow:.45, bone:'chest', mat:X}));
  const [el, hand] = J[n]; K.sweep([el, mix3(el, hand, .5), hand], {w:[.26, .3, .22], n:6, seg:3, color:glass, tip:ice, bone:'arm'+n, mat:X});
 });
 // Great antlers carry the constellations: every point ends in a star.
 K.at([0, 3.92, .1], [.02, -.2, 0], 1.12, () => {
  K.clay(.09, c => { c.ball([0, .1, -.02], [.42, .5, .46], {bone:'head', color:night}); c.limb([0, -.1, .15], [0, -.34, .26], .28, .15, {bone:'head', color:night, k:.15}); }, {mat:M});
  K.pair(s => {
   K.sweep([[s*.02, .1, .56], [s*.24, .26, .46], [s*.5, .46, .16]], {w:[.07, .13, .05], h:.07, n:4, seg:5, up:FRONT, color:ice, tip:white, tipGlow:.4, bone:'head', mat:M});
   K.sweep([[s*.42, .12, .22], [s*.4, -.24, .32], [s*.14, -.56, .4]], {w:[.08, .13, .02], h:.07, n:4, seg:5, up:FRONT, color:glass, tip:ice, bone:'head', mat:X});
   K.orb([s*.175, .07, .43], [.115, .04, .05], {rot:[0, s*.3, s*.3], color:white, glow:5.5, bone:'head'});
   const beam = [[s*.24, .42, .05], [s*.62, .78, -.12], [s*1.08, 1.02, -.2], [s*1.32, 1.5, -.15], [s*1.22, 2.0, 0]], tips = [[s*1.22, 2.0, 0]];
   K.sweep(beam, {w:[.11, .1, .085, .06, .012], n:6, seg:14, color:glass, tip:white, glow:.15, tipGlow:1.2, bone:'head', mat:M});
   for (const [t, d, l] of [[.22, [s*.05, 1, .35], .62], [.45, [-s*.12, 1, .1], .78], [.62, [s*1, .35, .1], .62], [.8, [s*.9, .8, .1], .5]]) {
    const i = Math.floor(t*4), p = mix3(beam[i], beam[i+1], t*4-i), e = v3.add(p, v3.norm(d), l); tips.push(e);
    K.sweep([p, v3.add(mix3(p, e, .5), [s*.06, -.03, 0]), e], {w:[.07, .055, .01], n:5, seg:4, color:glass, tip:white, tipGlow:1.2, bone:'head', mat:M});
   }
   for (const p of tips) star(K, p, .17, 'head');
  });
 });
 // A crescent moon rides between them.
 K.sheet((u, v) => { const a = lerp(-1.32, 1.32, u)-PI/2, k = lerp(.92, .66, v), low = v*.34; return [cos(a)*k, 5.36+sin(a)*k+low, -.25-.04*sin(v*PI)]; }, 34, 3, {color:[1, .62, .2], tip:[1, .5, .1], glow:1.5, tipGlow:1.1, bone:'head'});
 // The hunter himself, joined star to star; his belt burns gold.
 const pts = {a:[1.14, 2.98, .62], b:[-1.14, 2.98, .62], c:[.46, 1.66, .68], d:[0, 1.58, .78], e:[-.46, 1.5, .68], f:[.72, .62, .66], g:[-.72, .62, .66]};
 for (const [x, y] of ['ac', 'be', 'cd', 'de', 'cf', 'eg', 'ab']) K.sweep([pts[x], pts[y]], {w:.022, n:4, seg:1, color:ice, glow:1.7, bone:'chest'});
 for (const [k, p] of Object.entries(pts)) K.at(p, [0, 0, 0], 'cde'.includes(k) ? .42 : .32, () => K.slab(STAR, {depth:.12, bevel:.4, color:'cde'.includes(k) ? [1, .8, .4] : white, rim:'cde'.includes(k) ? gold : ice, glow:2.8, rimGlow:1.2, bone:'chest', mat:0}));
 K.at([1.42, 3.2, 1.5], [0, -.62, -.18], 1.12, () => { // bow of light, arrow drawn
  K.pair(s => { K.sweep([[0, s*.05, .42], [0, s*.95, .32], [0, s*1.75, -.42], [0, s*2.0, -.2]], {w:[.1, .12, .07, 0], n:6, seg:12, up:[1, 0, 0], color:glass, tip:ice, glow:.1, tipGlow:1.6, bone:'armL', mat:M}); K.sweep([[0, s*1.75, -.42], [0, 0, -1.7]], {w:.016, n:4, seg:1, color:white, glow:2.4, bone:'armL'}); star(K, [0, s*1.95, -.2], .24, 'armL', {rot:[0, .6, 0]}); });
  K.sweep([[0, 0, -1.7], [0, 0, 1.0]], {w:.045, n:5, seg:2, color:gold, glow:2, bone:'armL'}); K.sweep([[0, 0, .9], [0, 0, 1.15], [0, 0, 1.8]], {w:[.05, .2, 0], h:[.04, .08, 0], n:4, seg:4, up:[1, 0, 0], color:[1, .85, .5], glow:3, bone:'armL'});
 });
 // Five stars on their orbit, the ones that heal him.
 const O = [0, 2.1, .1]; K.bone('tilt', 'root', O); K.bone('orbit', 'tilt', O);
 K.hoop(O, 2.55, [0, 1, 0], {w:.028, h:.028, n:4, seg:56, color:ice, glow:1.2, bone:'tilt'}); K.hoop(O, 2.75, [0, 1, 0], {w:.014, h:.014, n:4, seg:56, color:ice, glow:.9, bone:'tilt'});
 for (let i = 0; i < 5; i++) { const a = i/5*TAU, p = [O[0]+cos(a)*2.55, O[1], O[2]+sin(a)*2.55]; K.orb(p, .13, {color:[1, .9, .6], glow:3, bone:'orbit', n:8}); for (const y of [0, PI/2]) star(K, p, .36, 'orbit', {rot:[0, y, 0]}); }
 return {height:6.3, base:.1, rim:.95, vein:.35, tone:{rim:[.07, .22, .62], light:[.86, .93, 1], dark:[.012, .02, .08]}, mouth:['head', [0, 3.7, .9]], jaw:0, lift:0, pose:(r, s) => { r.turn('tilt', .3, 0, .26); r.turn('orbit', 0, s.time*.8+s.roar*1.4, 0); r.size('tilt', 1-.12*s.windup+.12*s.roar); }};
}

// ---- Kerbecs: the gate nobody leaves ----------------------------------------
export function cerberus(K) {
 const q = K.q, coal = [.02, .014, .03], stone = [.05, .035, .085], gold = [1, .46, .05], fire = [.26, .015, .85], blaze = [.72, .12, 1];
 K.pal = {...K.pal, body:coal, dark:[.012, .008, .02], hot:fire, light:[.12, .08, .16], eye:[1, .55, .1], gold, bone:[.95, .8, .55], mouth:[1, .16, .35]};
 // The gate: two pillars, a pointed arch, bars with burning tips.
 K.pair(s => {
  K.sweep([[s*2.3, .1, -1.25], [s*2.3, 1.9, -1.25], [s*2.3, 3.5, -1.25]], {w:[.34, .27, .3], n:6, seg:5, color:stone, bone:0, mat:M});
  for (const y of [2.1, 3.45]) K.hoop([s*2.3, y, -1.25], .36, [0, 1, 0], {w:.09, h:.11, n:4, seg:8, color:gold, bone:0, mat:M});
  K.sweep([[s*2.3, 3.4, -1.25], [s*2.18, 4.35, -1.25], [s*1.35, 5.15, -1.25], [0, 5.75, -1.25]], {w:[.28, .26, .24, .2], h:.26, n:6, seg:9, up:FRONT, color:stone, tip:gold, bone:0, mat:M});
  K.sweep([[s*2.05, 3.4, -1.1], [s*1.95, 4.2, -1.1], [s*1.2, 4.9, -1.1], [0, 5.4, -1.1]], {w:.035, h:.05, n:4, seg:9, up:FRONT, color:blaze, glow:2, bone:0});
  for (let i = 0; i < 4; i++) { const t = i/3, p = [s*lerp(2.4, .75, t), lerp(3.7, 5.55, t**.75), -1.25]; spike(K, p, v3.norm([s*(1-t*.75), .5+t, 0]), .72, .13, {color:gold, tip:[1, .8, .4], tipGlow:.5, bone:0, mat:M}); }
  for (let i = 0; i < 2; i++) { const x = s*(.62+i*.72), top = 5.05-i*.55; K.sweep([[x, .3, -1.35], [x, top, -1.35]], {w:.065, n:5, seg:3, color:stone, tip:gold, bone:0, mat:M}); }
  for (let i = 0; i < 5; i++) { const a = (i-2)*.15, l = [.6, 1.0, 1.55, 1.15, .7][i]; K.sweep([[s*2.62+a, 3.5, -1.0], [s*2.66+a*1.5, 3.5+l*.4, -.98], [s*2.6+a*.7, 3.5+l*.75, -.98], [s*2.7+a*.5, 3.5+l, -.98]], {w:[.12, .22, .12, 0], h:.05, n:4, seg:5, up:FRONT, color:fire, tip:blaze, glow:.8, tipGlow:1.5, bone:0, flex:.12}); }
 });
 K.q = q*.6; // three heads share one budget
 forequarters(K, {fur:coal, bib:[.07, .045, .1], bulk:1.12, bibTip:fire, paw:1.15, clawLen:.52});
 for (const [id, x, y, z, yaw, k] of [['', 0, 3.95, .95, 0, 1.22], ['A', 1.38, 2.95, .8, .55, 1.02], ['B', -1.38, 2.95, .8, -.55, 1.02]]) {
  K.bone('head'+id, 'chest', [x*.6, y-.5, z-.5]);
  K.clay(.17, c => c.limb([x*.35, 2.3, -.2], [x, y-.12, z-.25], .55, .45*k, {bone:'head'+id, color:coal}), {sym:false, mat:MAT.fur});
  K.at([x, y, z], [.12, yaw, 0], k, () => {
   wolfHead(K, {id, fur:coal, muzzle:[.1, .07, .13], furTip:fire, ruff:0, cell:.095});
   // Hellfire for a mane, and a spiked collar.
   locks(K, [{c:[0, .02, -.1], r:[.46, .4], n:15, len:.75, w:.2, lean:.8, color:coal, tip:fire, tipGlow:.8}, {c:[0, .05, -.38], r:[.55, .5], n:17, len:1.15, w:.23, lean:.62, color:fire, tip:blaze, tipGlow:1.3, crown:1.35}], {bone:'head'+id, flex:.1});
   K.hoop([0, -.16, -.32], .64, [0, .2, 1], {w:.11, n:6, seg:16, color:gold, bone:'head'+id, mat:M});
   for (let i = 0; i < 8; i++) { const a = -PI*1.05+i/7*PI*1.1; K.sweep([[cos(a)*.66, sin(a)*.66-.16, -.28], [cos(a)*1.06, sin(a)*1.06-.16, -.14]], {w:[.1, 0], n:5, seg:1, color:[1, .75, .35], bone:'head'+id, mat:M}); }
  });
 }
 K.q = q;
 // Chains run from the collars to the pillars.
 K.pair(s => { for (const [a, b, sag] of [[[s*1.55, 2.6, .35], [s*2.2, 2.15, -1.0], .5], [[s*.75, 3.6, .2], [s*2.15, 3.42, -1.0], .45]]) for (let i = 0; i < 7; i++) {
  const at = t => { const p = mix3(a, b, t); p[1] -= sag*sin(t*PI); return p; }, p = at((i+.5)/7), d = v3.norm(v3.add(at((i+1)/7), at(i/7), -1)), side = v3.norm(v3.cross(d, i%2 ? FRONT : [0, 1, 0]));
  K.hoop(p, .15, side, {ry:.15, w:.042, n:5, seg:9, color:gold, bone:'chest', mat:M});
 } });
 return {height:6, base:.55, rim:.9, vein:.5, tone:{rim:[.13, .02, .36], light:[1, .55, 1], dark:[.03, .01, .06]}, mouth:['head', [0, 3.8, 2.5]], jaw:.55};
}

// ---- Nemesis: where weight ends ----------------------------------------------
// Nothing holds him together. His armour hangs in pieces round a falling star.
export function nemesis(K) {
 const iron = [.035, .034, .06], slate = [.13, .13, .2], stone = [.24, .24, .33], hot = [.75, .03, .75], flare = [1, .16, .75], C = [0, 2.45, .1];
 K.pal = {...K.pal, body:slate, dark:iron, hot, light:flare, eye:[1, .75, 1], mouth:hot, bone:[.8, .7, 1]};
 const plate = (p, r, shape, bone, o={}) => K.at(p, r, 1, () => K.slab(shape, {depth:.12, bevel:.82, dome:.16, color:slate, rim:hot, rimGlow:.55, bone, mat:M, ...o}));
 // A moon he broke, still hanging where it was.
 K.bone('moon', 'root', [0, 3.2, -1.35]);
 for (let i = 0; i < 15; i++) { const a = i/15*TAU+.12, r = 2.3+.32*rnd(i+4), k = .4+.2*rnd(i+11); shard(K, [cos(a)*r, 3.2+sin(a)*r, -1.35+.25*(rnd(i)-.5)], k, [rnd(i+1)*.7, rnd(i+2)*.7, a], i, {color:stone, rim:slate, rimGlow:0, mat:M, bone:'moon'}); }
 K.sweep(t => { const a = t*TAU; return [cos(a)*2.02, 3.2+sin(a)*2.02, -1.4]; }, {w:.05, h:.05, n:4, seg:44, up:t => [cos(t*TAU), sin(t*TAU), 0], color:hot, glow:1.6, bone:'moon'});
 for (let i = 0; i < 9; i++) { const a = i/9*TAU+.3, r = 3.05+.35*rnd(i+30); shard(K, [cos(a)*r, 3.2+sin(a)*r*.86, -1.3+.6*(rnd(i+5)-.5)], .13+.1*rnd(i+8), [i, i*2, a], i+20, {color:stone, rim:slate, rimGlow:0, mat:M, bone:'moon'}); }
 // The core, with nothing round it.
 K.bone('core', 'root', C); K.orb(C, .34, {color:[1, .5, .85], glow:3.4, bone:'core', n:14});
 for (const [r, ax] of [[.58, [.3, 1, .25]], [.74, [-.5, .8, .5]]]) K.hoop(C, r, v3.norm(ax), {w:.035, n:4, seg:30, color:flare, glow:2, bone:'core'});
 for (let i = 0; i < 10; i++) { const a = i/10*TAU, d = v3.norm([cos(a), sin(a), .15]); spike(K, v3.add(C, d, .36), d, .4+.3*rnd(i), .05, {color:flare, tip:hot, glow:2.4, bone:'core', mat:0}); }
 // Breastplate split in two, waist in splinters.
 K.pair((s, n) => {
  K.bone('half'+n, 'root', [s*.7, 2.6, .2]);
  plate([s*.74, 2.95, .42], [-.15, s*.35, s*.12], [[-s*.3, .42], [s*.42, .5], [s*.66, .05], [s*.2, -.4], [-s*.12, -.3]], 'half'+n);
  plate([s*.86, 2.15, .3], [.05, s*.5, s*.2], [[-s*.1, .36], [s*.34, .3], [s*.3, -.2], [-s*.1, -.5], [-s*.3, -.05]], 'half'+n);
  plate([s*.62, 2.7, -.45], [.1, s*2.7, 0], [[-.42, .6], [.42, .6], [.34, -.5], [0, -.85], [-.34, -.5]], 'half'+n);
  // Pauldrons drift above the shoulders.
  K.bone('arm'+n, 'root', [s*1.6, 3.2, .1]);
  for (let i = 0; i < 3; i++) plate([s*(1.5+i*.24), 3.42-i*.3, .1], [-.3, s*(.45+i*.12), s*(-.4-i*.2)], [[-s*.5, .1], [-s*.1, .44], [s*.55, .16], [s*.44, -.22], [-s*.36, -.24]], 'arm'+n, {dome:.24});
  for (let i = 0; i < 3; i++) spike(K, [s*(1.45+i*.24), 3.6-i*.16, 0], v3.norm([s*(.35+i*.4), 1, -.1]), 1.0-i*.2, .15, {color:iron, tip:hot, tipGlow:.5, bone:'arm'+n, mat:M});
  // Gauntlets with no arms in them.
  K.bone('hand'+n, 'root', [s*2.05, 1.85, 1.1]);
  const h = [s*2.05, 1.75, 1.2];
  K.sweep([[s*2.12, 2.2, .1], [s*2.1, 1.98, .6], [s*2.06, 1.8, 1.0]], {w:[.46, .38, .24], h:[.42, .34, .2], n:6, seg:4, color:slate, tip:iron, bone:'hand'+n, mat:M});
  K.hoop([s*2.12, 2.2, .1], .45, v3.norm([0, -.4, 1]), {w:.06, n:4, seg:12, color:hot, glow:1.1, bone:'hand'+n});
  K.orb(h, [.32, .2, .32], {color:iron, bone:'hand'+n, mat:M});
  for (let i = 0; i < 5; i++) { const a = (i-2)*.5; claw(K, v3.add(h, [sin(a)*.24, .03, cos(a)*.22]), v3.norm([sin(a)*.9, .35, cos(a)]), .78-.06*Math.abs(i-2), .1, 'hand'+n, mix3(slate, hot, .4)); }
 });
 // What is left of the rest falls upward round him.
 K.bone('rocks', 'root', [0, 1.2, 0]);
 for (let i = 0; i < 13; i++) { const a = i*2.4, y = 1.55-i*.1, r = .42+.05*(i%3)-i*.012; shard(K, [cos(a)*r, y, sin(a)*r], .27-.009*i, [i*.7, i*1.3, a], i+40, {color:iron, rim:hot, rimGlow:.35, bone:'rocks', mat:M}); }
 for (const [x, y, z, k, i] of [[1.5, .95, .9, .34, 60], [-1.65, .8, .7, .4, 61], [-.9, .45, 1.2, .22, 62]]) shard(K, [x, y, z], k, [i, i*.7, 0], i, {color:stone, rim:slate, mat:M, bone:'rocks'});
 // The crown.
 K.bone('head', 'root', [0, 4.0, .15]);
 K.at([0, 4.02, .2], [.08, 0, 0], 1.16, () => {
  // No mouth and no skin: a war mask, split by the light behind it.
  K.orb([0, .1, -.1], [.5, .6, .52], {color:iron, bone:'head', n:12, mat:M});
  K.pair(s => {
   K.at([s*.27, .02, .32], [0, s*.45, 0], 1, () => K.slab([[-s*.25, .62], [s*.3, .5], [s*.36, .1], [s*.24, -.42], [-s*.12, -1.0], [-s*.24, -.5]], {depth:.1, bevel:.84, dome:.12, color:slate, rim:iron, bone:'head', mat:M}));
   K.sweep([[s*.09, .0, .62], [s*.3, .13, .58], [s*.58, .36, .36]], {w:[.02, .105, 0], h:.07, n:4, seg:5, up:FRONT, color:[1, .45, .85], glow:4.4, bone:'head'});
   K.sweep([[s*.05, .16, .68], [s*.36, .36, .6], [s*.8, .74, .22]], {w:[.08, .13, 0], h:.12, n:4, seg:5, up:FRONT, color:iron, tip:slate, bone:'head', mat:M});
   K.sweep([[s*.5, .1, .15], [s*.86, -.2, .1], [s*.98, -.75, .25]], {w:[.16, .13, 0], h:.1, n:4, seg:5, up:FRONT, color:iron, tip:hot, tipGlow:.4, bone:'head', mat:M});
  });
  K.sweep([[0, .5, .52], [0, -.2, .62], [0, -.95, .36]], {w:.022, h:.04, n:4, seg:5, up:FRONT, color:flare, glow:2.2, bone:'head'});
  for (let i = 0; i < 9; i++) { const s = (i-4)/4, l = 1.55-.7*Math.abs(s); K.sweep([[s*.44, .5-.16*Math.abs(s), 0], [s*.86, .55+l*.5-.1*Math.abs(s), -.12], [s*(1.0+.35*Math.abs(s)), .55+l, .08]], {w:[.13, .1, 0], n:6, seg:5, color:iron, tip:hot, tipGlow:.7, bone:'head', mat:M}); }
 });
 return {height:6.2, base:.15, rim:.8, vein:.8, tone:{rim:[.15, .015, .17], light:[.95, .6, 1], dark:[.035, .02, .08]}, mouth:['head', [0, 3.7, 1]], jaw:.5, lift:.05, pose:(r, s) => {
  // Every piece bobs on its own; winding up drags them in, the blast throws them out.
  const out = s.roar*.42-s.windup*.4, bob = (p, k=.07) => sin(s.time*1.25+p)*k;
  r.turn('moon', 0, 0, s.time*.09); r.size('moon', 1+.12*s.roar-.16*s.windup); r.size('core', 1+.09*sin(s.time*5)+.7*s.roar-.35*s.windup); r.turn('core', s.time*.7, s.time*1.1, 0); r.turn('rocks', 0, s.time*.6, 0); r.move('rocks', 0, bob(4), 0);
  r.move('head', 0, bob(0, .05)+out*.5, 0);
  for (const [n, k] of [['L', 1], ['R', -1]]) { r.move('half'+n, k*out*.8, bob(1+k, .05), 0); r.move('arm'+n, k*out*1.2, bob(2+k*.8, .09)+out*.5, 0); r.move('hand'+n, k*out*.9, bob(3+k*1.4, .13)+out*.2, s.lunge*.8); r.turn('hand'+n, -.25*s.roar, k*.12*s.windup, 0); }
 }};
}

// ---- Obsidian Fang: do not touch ----------------------------------------------
// A wolf of volcanic glass. Where another wolf has fur, he has thorns.
export function obsidian(K) {
 const glass = [.03, .015, .06], facet = [.09, .04, .19], thorn = [.26, .03, .95], point = [.5, .16, 1];
 K.pal = {...K.pal, body:glass, dark:[.012, .006, .03], hot:thorn, light:facet, eye:[1, .16, .42], bone:[.85, .75, 1], mouth:[1, .08, .4]};
 forequarters(K, {fur:glass, bib:facet, bulk:1.04, bibTip:thorn, clawLen:.62, mat:X, hair:false});
 K.bone('head', 'chest', [0, 3.0, .3]); K.bone('mane', 'chest', [0, 2.75, -.2]);
 K.at([0, 3.45, .78], [.1, 0, 0], 1.36, () => {
  wolfHead(K, {fur:glass, muzzle:facet, furTip:thorn, ruff:0, cell:.095, mat:X});
  K.pair(s => { for (let i = 0; i < 4; i++) spike(K, [s*(.36+i*.03), .22-i*.17, .2-i*.05], v3.norm([s*1, .35-i*.35, -.5]), .52-.05*i, .085, {color:glass, tip:thorn, tipGlow:.9, bone:'head'}); });
  for (let i = 0; i < 4; i++) spike(K, [0, .44-.03*i, .32-i*.22], v3.norm([0, 1, -.35-i*.12]), .4+.13*i, .08, {color:glass, tip:thorn, tipGlow:1, bone:'head'});
 });
 // The mane: three rings of glass thorns, longest at the back.
 for (const [n, r, len, w, z, lean, y] of [[13, .55, .95, .13, .1, .42, 3.15], [17, .78, 1.6, .17, -.3, .3, 3.0], [15, .85, 2.35, .2, -.7, .14, 2.85]]) for (let i = 0; i < n; i++) {
  const a = lerp(-.62, PI+.62, (i+.5*(n%2)*0)/(n-1)), l = len*(.72+.42*sin(clamp((a+.62)/(PI+1.24))*PI))*(i%2 ? .72 : 1), d = v3.norm([cos(a), sin(a), -lean]);
  spike(K, [cos(a)*r*1.05, y+sin(a)*r*.8, z], d, l, w, {color:glass, tip:i%2 ? thorn : point, tipGlow:.42, bone:'mane'});
 }
 // Thorns down the forelegs and out of the chest.
 K.pair((s, n) => {
  const y = s > 0 ? .6 : 0, el = [s*1.48, 1.35+y*.3, .8];
  for (let i = 0; i < 5; i++) { const t = i/4, p = mix3([s*1.3, 2.35, .15], el, t); spike(K, p, v3.norm([s*1, .55-t*.7, -.25-t*.4]), .95-.1*i, .13, {color:glass, tip:thorn, tipGlow:.7, bone:'arm'+n}); }
  for (let i = 0; i < 3; i++) spike(K, [s*(.22+i*.2), 2.3-i*.32, .82-i*.1], v3.norm([s*(.3+i*.25), -.25, .75]), .42, .1, {color:facet, tip:thorn, tipGlow:.8, bone:'chest'});
 });
 return {height:5.4, base:.65, rim:.9, vein:2, tone:{rim:[.12, .025, .42], light:[.95, .7, 1], dark:[.03, .012, .07]}, mouth:['head', [0, 3.4, 2.4]], jaw:.5, pose:(r, s) => { r.size('mane', 1+.03*sin(s.time*2.6)-.22*s.windup+.26*s.roar); }};
}

// ---- THE TAR: the road ------------------------------------------------------
// Everyone drives over it and nothing hurts it. A driver in a suit of asphalt, arms folded, wearing the bright
// bands road crews wear; four roads tear loose behind the shoulders and curl over at their ends.
export function tar(K) {
 const pitch = [.03, .033, .04], suit = [.07, .077, .092], slate = [.15, .163, .19], deck = [.045, .049, .058], paint = [.84, .9, .8], lime = [.5, 1, .02], pale = [.72, 1, .16];
 K.pal = {...K.pal, body:suit, dark:pitch, hot:lime, light:pale, eye:pale, steel:slate, mouth:lime};
 const J = {L:[[1.5, 1.84, .66], [-.4, 2.06, 1.2]], R:[[-1.5, 1.8, .66], [.62, 1.72, 1.34]]};
 warrior(K, {skin:suit, arms:J, wide:1.1, fist:.25, cell:.13, waist:.58});
 const line = (pts, bone, w, color, glow, up=FRONT, h=.05) => K.sweep(pts, {w, h, n:4, seg:9, up, color, glow, bone});
 K.pair((s, n) => {
  // The jacket: broken slabs of road, and a stripe over each shoulder.
  K.at([s*.5, 2.62, .56], [-.1, s*.34, 0], 1, () => K.slab([[-s*.42, .36], [s*.1, .44], [s*.54, .3], [s*.52, -.12], [s*.1, -.5], [-s*.36, -.42]], {depth:.09, bevel:.88, dome:.12, color:slate, rim:pitch, bone:'chest', mat:MAT.rock}));
  for (const [dx, w, c, g] of [[0, .085, paint, .55], [.125, .03, lime, 1.3], [-.125, .03, lime, 1.3]]) line([[s*(.66+dx), 3.27, 0], [s*(.64+dx), 3.16, .4], [s*(.58+dx), 2.86, .78], [s*(.5+dx), 2.5, .84], [s*(.4+dx), 2.1, .74]], 'chest', w, c, g);
  const el = J[n][0], hand = J[n][1], sh = [s*1.3, 2.88, 0], d = v3.norm(v3.add(el, sh, -1)), f = v3.norm(v3.add(hand, el, -1));
  for (const [x, y, k] of [[.2, .72, 1], [.62, .3, .92], [.8, -.18, .78]]) { const z = Math.sqrt(1-x*x-y*y), ry = Math.asin(s*x); K.at(v3.add(sh, [s*x, y, z], .47), [-Math.asin(y/cos(ry)), ry, 0], k, () => K.slab([[-s*.4, .2], [-s*.06, .38], [s*.4, .26], [s*.44, -.14], [s*.08, -.34], [-s*.36, -.24]], {depth:.08, bevel:.86, dome:.15, color:slate, rim:pitch, bone:'arm'+n, mat:MAT.rock})); }
  for (const [at, r, w, c, g] of [[.66, .315, .075, paint, .55], [.54, .325, .028, lime, 1.3], [.78, .305, .028, lime, 1.3]]) K.hoop(mix3(sh, el, at), r, d, {w:.05, h:w, n:5, seg:18, color:c, glow:g, bone:'arm'+n});
  K.hoop(mix3(el, hand, .72), .2, f, {w:.045, h:.1, n:5, seg:16, color:slate, bone:'arm'+n, mat:M}); K.hoop(mix3(el, hand, .56), .225, f, {w:.03, h:.026, n:5, seg:16, color:lime, glow:1.3, bone:'arm'+n});
  K.at([s*1.55, 1.8, .74], [-.2, s*.55, 0], 1, () => K.slab(ngon(6, .27), {depth:.08, bevel:.7, dome:.14, color:slate, rim:pitch, bone:'arm'+n, mat:MAT.rock}));
  // Tar never quite lets go: it hangs off the elbows in strings.
  for (const [x, y, z, l] of [[1.42, 1.62, .66, .62], [1.2, 1.66, .84, .36], [1.62, 1.72, .5, .32]]) K.sweep([[s*x, y, z], [s*x, y-l*.35, z], [s*x, y-l*.7, z], [s*x, y-l, z]], {w:[.12, .045, .05, .085], n:7, seg:8, up:FRONT, color:pitch, bone:'arm'+n, flex:.03, mat:M});
 });
 // Belt, collar, and a coat that runs down into a pool.
 K.hoop([0, 1.5, -.04], .66, [0, 1, 0], {w:.06, h:.1, n:4, seg:26, color:paint, glow:.55, bone:'chest'}); for (const y of [1.36, 1.64]) K.hoop([0, y, -.04], .67, [0, 1, 0], {w:.05, h:.03, n:4, seg:26, color:lime, glow:1.3, bone:'chest'});
 K.sheet((u, v) => { const a = lerp(.42, TAU-.42, u), r = lerp(.4, .6, v)*(1+.1*Math.abs(cos(a/2))); return [sin(a)*r*1.12, 3.16+v*(.36+.2*(1-cos(a))/2), .06+cos(a)*r*.95]; }, 30, 4, {color:pitch, tip:slate, bone:'chest', edge:(u, v) => smooth(.8, 1, v)});
 K.sheet((u, v) => { const a = lerp(.3, TAU-.3, u), fold = sin(u*TAU*8), r = lerp(.62, 1.7, v**1.4)*(1+.09*fold*v); return [sin(a)*r*1.1, lerp(1.4, .5, v)-.5*(.5+.5*fold)*smooth(.45, 1, v), cos(a)*r*.85]; }, 60, 10, {color:[.012, .013, .016], tip:pitch, glow:.7, tipGlow:.62, bone:'chest', flex:.06, edge:(u, v) => smooth(.86, 1, v)});
 // The helmet. One wide visor, and the road runs straight over the top.
 K.at([0, 4.02, .14], [.05, 0, 0], 1.32, () => {
  const on = (a, b, k=1) => [sin(a)*cos(b)*.5*k, .08+sin(b)*.53*k, cos(a)*cos(b)*.55*k];
  K.clay(.085, c => { c.ball([0, .08, 0], [.5, .53, .55], {bone:'head', color:slate}); c.ball([0, -.2, .2], [.37, .26, .4], {bone:'head', color:slate, k:.12}); c.limb([.3, -.26, .16], [.14, -.32, .5], .14, .1, {bone:'head', pair:true, color:slate, k:.1}); }, {mat:M});
  K.sheet((u, v) => { const a = lerp(-1.28, 1.28, u), low = lerp(-.02, -.3, 1-Math.abs(a)/1.28), top = .36-.16*(a/1.28)**2; return on(a, lerp(top, low, v)*.9, 1.035); }, 26, 5, {color:pale, tip:lime, glow:1.9, tipGlow:.9, bone:'head'});
  line(Array.from({length:7}, (_, i) => { const a = lerp(-1.3, 1.3, i/6); return on(a, (.4-.16*(a/1.28)**2)*.9, 1.05); }), 'head', .05, pitch, 0, t => on(lerp(-1.3, 1.3, t), .3), .05);
  const strip = (x0, x1, b0, b1, k, color, glow=0) => K.sheet((q, v) => { const b = lerp(b0, b1, v), over = b > PI/2, p = on(over ? PI : 0, over ? PI-b : b, k); return [lerp(x0, x1, q), p[1], p[2]]; }, 1, b1-b0 > 1 ? 16 : 3, {color, glow, bone:'head'});
  strip(-.17, .17, .66, 2.9, 1.05, pitch); for (const s of [-1, 1]) strip(s*.135-.016, s*.135+.016, .66, 2.9, 1.06, paint, .6); for (let i = 0; i < 6; i++) strip(-.035, .035, .72+i*.36, .92+i*.36, 1.065, lime, 1.3);
  K.pair(s => K.at(on(s*1.52, .02, 1.02), [0, s*1.52, 0], 1, () => K.slab(ngon(6, .15), {depth:.05, bevel:.7, dome:.05, color:pitch, rim:lime, rimGlow:.6, bone:'head', mat:M})));
 });
 // The roads.
 const road = (pts, w, bone, n) => {
  const at = v => curve(pts, v), side = v => v3.norm(v3.cross(FRONT, v3.add(at(Math.min(1, v+.02)), at(Math.max(0, v-.02)), -1)));
  const on = (u, v, z=0) => { const p = v3.add(at(v), side(v), (u-.5)*2*curve(w, v)); return [p[0], p[1], p[2]+z]; };
  K.sheet((u, v) => on(u, v, -.07*Math.abs(u-.5)), 4, 34, {color:deck, bone, flex:.03});
  K.sheet((u, v) => on(u, v, -.2+.24*Math.abs(u-.5)), 2, 24, {color:pitch, bone, flex:.03, mat:M});
  for (const u of [.08, .92]) K.sheet((q, v) => on(u+(q-.5)*.07, v*.985, .012), 1, 34, {color:paint, glow:.6, bone, flex:.03});
  for (let i = 0; i < n; i++) { const a = (i+.22)/n, b = (i+.74)/n; K.sheet((q, v) => on(.5+(q-.5)*.17, lerp(a, b, v), .03), 1, 3, {color:lime, tip:pale, glow:1.3, tipGlow:1.3, bone, flex:.03}); }
  // Torn off at the end, still dripping.
  for (let i = 0; i < 4; i++) { const p = on(.14+i*.24, .985, -.05), l = [.3, .62, .22, .44][i]; K.sweep([p, v3.add(p, [0, -l*.4, 0]), v3.add(p, [0, -l*.75, 0]), v3.add(p, [0, -l, 0])], {w:[.13, .05, .045, .085], n:6, seg:7, up:FRONT, color:pitch, bone, flex:.05, mat:M}); }
 };
 K.pair((s, n) => {
  K.bone('high'+n, 'chest', [s*.45, 2.6, -.6]); K.bone('low'+n, 'chest', [s*.55, 2.0, -.6]);
  road([[s*.3, .9, -.75], [s*.72, 2.5, -.85], [s*1.05, 4.1, -.8], [s*1.68, 5.12, -.65], [s*2.62, 5.42, -.45], [s*3.38, 4.92, -.25], [s*3.6, 4.05, -.1]], [.44, .5, .52, .5, .45, .39, .32], 'high'+n, 10);
  road([[s*.4, .8, -.95], [s*1.4, 1.9, -1.0], [s*2.28, 2.95, -.95], [s*3.2, 3.38, -.75], [s*3.98, 3.0, -.55], [s*4.22, 2.2, -.4]], [.4, .46, .46, .42, .36, .29], 'low'+n, 8);
 });
 return {height:5.8, base:.35, rim:.7, vein:0, tone:{rim:[.085, .16, .006], light:pale, dark:[.02, .023, .024]}, mouth:['head', [0, 3.8, .9]], jaw:0, lift:.03, pose:(r, s) => {
  for (const [n, k] of [['L', 1], ['R', -1]]) { r.turn('high'+n, 0, k*.12*s.roar, k*(sin(s.time*1.1)*.03+.2*s.windup-.13*s.roar)); r.turn('low'+n, 0, k*.12*s.roar, k*(sin(s.time*1.1-.8)*.04+.3*s.windup-.1*s.roar)); }
 }};
}
