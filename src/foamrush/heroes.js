// The four who carry a blaster. Model space: about two units tall, feet on y = 0, looking along +z.
// Every part is [what it hangs on, where, how it is made]; poses.js moves the parts.
import {Toy, hex, ngon, eyes, mix3, INK, GOLD, TIP, WHITE, TAU} from './kit.js';
import {helm, PRISM} from '../beybattle/beast-gods.js';

const {sin, cos, PI} = Math, FRONT = [0, 0, 1];
const limb = (K, pts, w, color, o={}) => K.sweep(pts, {w, n:9, seg:5, up:FRONT, color, ...o});
const prism = t => { const x = Math.max(0, Math.min(1, t))*(PRISM.length-1), i = Math.min(PRISM.length-2, Math.floor(x)); return mix3(PRISM[i], PRISM[i+1], x-i); };

// ---- THE PATTERN and the Hexfire ------------------------------------------------
// The same king as in Beybattle: black-violet plate, gold edges, the horned helm, a honeycomb on his back.
const PLATE = [.13, .075, .42], UNDER = [.06, .035, .2], KING = [1, .46, .045], EMBER = [1, .7, .22];
const violet = hex('#6a3dff'), cyan = hex('#35c8ff');
const edged = (K, shape, o) => K.plate(shape, {depth:.05, dome:.05, color:PLATE, rim:KING, rimGlow:.3, ...o});
// Six barrels in a hexagon, one for each side of his honeycomb. They turn a sixth at every dart.
const hexBarrels = K => {
 for (let i = 0; i < 6; i++) { const a = i/6*TAU, x = cos(a)*.155, y = sin(a)*.155, gold = !i; K.rod(.078, .62, gold ? KING : cyan, {p:[x, y, .2], r:[PI/2, 0, 0], n:10}); K.rod(.088, .1, TIP, {p:[x, y, .53], r:[PI/2, 0, 0], n:10, glow:.25}); K.rod(.05, .03, INK, {p:[x, y, .58], r:[PI/2, 0, 0], n:8}); }
 for (const z of [-.06, .36]) K.plate(ngon(6, .285), {p:[0, 0, z], depth:.045, bevel:.86, color:z > 0 ? violet : PLATE, rim:KING, rimGlow:.25});
 K.rod(.06, .6, EMBER, {p:[0, 0, .2], r:[PI/2, 0, 0], n:6, glow:1.2});
};
const hexfire = K => {
 K.box([0, .02, -.08], [.27, .31, .56], violet, {b:.07}); K.box([0, .2, -.1], [.13, .1, .6], KING, {b:.04}); K.box([0, .0, -.42], [.22, .24, .2], PLATE, {b:.06});
 K.box([0, -.26, -.18], [.13, .32, .17], PLATE, {b:.05, r:[.25, 0, 0]}); K.box([0, -.17, .2], [.15, .13, .26], KING, {b:.05});
 K.pair(s => K.plate(ngon(6, .13), {p:[s*.145, .03, -.06], r:[0, s*PI/2, 0], depth:.03, color:EMBER, rim:KING, glow:1.5, rimGlow:.4}));
 K.rod(.045, .16, cyan, {p:[0, .29, .08], r:[PI/2, 0, 0], glow:1});   // sight
};
const wing = s => K => {
 const R = .168, hue = a => prism((a+.5)/1.7);
 for (let i = 0; i < 5; i++) for (let j = -3; j < 4; j++) {
  const x = (i+j*.5)*R*1.86, y = j*R*1.62, r = Math.hypot(x, y), a = Math.atan2(y, x); if (r < .16 || a < -.56 || a > 1.3 || r > .62+.4*Math.max(0, cos((a-.5)*1.4))) continue;
  K.plate(ngon(6, R, PI/6), {p:[s*(.1+x), y, -.08*r*r], r:[0, s*.16*r, 0], depth:.032, bevel:.74, dome:.035, color:hue(a), rim:KING, glow:.55, rimGlow:.35});
 }
 for (let k = 0; k < 5; k++) { const a = -.45+k*.38, r = .7+.34*Math.max(0, cos((a-.5)*1.4)); K.plate([[0, .24], [.075, .02], [.04, -.14], [-.04, -.14], [-.075, .02]], {p:[s*(.1+cos(a)*r), sin(a)*r, -.1], r:[0, 0, s*(a-PI/2)], depth:.03, color:hue(a), rim:EMBER, glow:.9, rimGlow:.6}); }
};
const pattern = {h:2.45, head:1.5, parts:{
 legL:[null, [.19, .6, 0], K => boot(K)], legR:[null, [-.19, .6, 0], K => boot(K)],
 body:[null, [0, .58, 0], K => {
  K.lathe([[0, 0], [.24, .0], [.27, .1], [.25, .2], [.35, .42], [.36, .56], [.22, .7], [0, .74]], PLATE, {s:[1, 1, .8]}); K.rod(.285, .09, KING, {p:[0, .12, 0], s:[1, 1, .84], n:12, glow:.15});
  K.pair(s => {
   edged(K, [[-.1, .13], [.13, .16], [.16, 0], [.05, -.15], [-.1, -.1]].map(([x, y]) => [x*s, y]), {p:[s*.15, .5, .28], r:[-.15, s*.35, 0]});
   for (let i = 0; i < 2; i++) edged(K, ngon(6, .23-i*.05, 0), {p:[s*(.42+i*.09), .64-i*.13, 0], r:[-PI/2+.1, s*(.62+i*.2), 0], dome:.09});
   for (let i = 0; i < 2; i++) edged(K, [[-.1, .12], [.1, .12], [.12, -.05], [0, -.25], [-.12, -.05]], {p:[s*(.13+i*.15), -.03, .2-i*.19], r:[-.28, s*(.25+i*.75), s*.08]});
  });
  K.plate(ngon(6, .13, PI/6), {p:[0, .42, .31], r:[-.08, 0, 0], depth:.05, color:[1, .86, .62], rim:[1, .4, .8], glow:2.4, rimGlow:1.2});
 }],
 wingL:['body', [.1, .52, -.27], wing(1)], wingR:['body', [-.1, .52, -.27], wing(-1)],
 head:['body', [0, .72, 0], K => K.at([0, .42, .02], [0, 0, 0], .54, () => helm(K, {plate:PLATE, gold:KING, ember:EMBER, prism}))],
 gun:['body', [-.08, .3, .5], K => { hexfire(K);
  limb(K, [[-.36, .3, -.45], [-.42, .0, -.32], [-.08, -.2, -.18]], [.11, .12, .1], PLATE); limb(K, [[.5, .3, -.45], [.48, .02, -.1], [.06, -.2, .2]], [.11, .12, .1], PLATE);
  K.orb([-.02, -.24, -.18], .105, {color:KING}); K.orb([.04, -.2, .2], .105, {color:KING});
 }],
 drum:['gun', [0, .03, .22], hexBarrels]
}};
const boot = K => { limb(K, [[0, .02, 0], [0, -.22, .02], [0, -.42, 0]], [.13, .12, .12], UNDER); K.box([0, -.48, .05], [.25, .24, .38], PLATE, {b:.07}); K.box([0, -.56, .22], [.22, .09, .12], KING, {b:.03}); K.plate(ngon(6, .11), {p:[0, -.2, .12], r:[-.1, 0, 0], depth:.04, color:KING, rim:EMBER, rimGlow:.4}); };

// ---- Zip: a hare in goggles, two little blasters ---------------------------------
const fur = hex('#ff8f2e'), cream = hex('#ffe6c4'), vest = hex('#2452e8'), sun = hex('#ffd23e');
const snap = (K, s) => { K.box([0, .03, .14], [.14, .18, .36], sun, {b:.045}); K.rod(.055, .22, hex('#2f6bff'), {p:[0, .05, .42], r:[PI/2, 0, 0]}); K.rod(.066, .08, TIP, {p:[0, .05, .54], r:[PI/2, 0, 0], glow:.25}); K.box([0, -.1, .06], [.09, .18, .1], hex('#2f6bff'), {b:.03, r:[.2, 0, 0]}); limb(K, [[s*.14, .1, -.3], [s*.1, -.02, -.12], [0, -.1, .05]], [.085, .08, .075], fur); K.orb([0, -.09, .07], .095, {color:cream}); };
const paw = (K, color, toe, big=1) => { limb(K, [[0, .02, 0], [0, -.2, .05], [0, -.36, -.02]], [.13*big, .11*big, .09*big], color); K.orb([0, -.42, .09], [.13*big, .1, .25*big], {color:toe, n:12}); };
const zip = {h:2.2, head:1.35, parts:{
 legL:[null, [.17, .5, 0], K => paw(K, fur, cream)], legR:[null, [-.17, .5, 0], K => paw(K, fur, cream)],
 body:[null, [0, .46, 0], K => {
  K.clay(.065, c => { c.ball([0, .28, 0], [.27, .33, .24], {color:fur}); c.ball([0, .2, .1], [.2, .24, .18], {color:cream}); });
  K.lathe([[.2, .12], [.31, .18], [.3, .42], [.19, .56]], vest, {s:[1, 1, .92], n:14}); K.rod(.3, .05, sun, {p:[0, .2, 0], s:[1, 1, .92], n:14});
  K.box([-.3, .14, -.1], [.14, .24, .3], hex('#8a4a22'), {b:.05}); K.box([-.375, .18, -.1], [.03, .1, .2], sun, {b:.012}); K.sweep([[-.26, .24, .1], [0, .46, .25], [.24, .52, .05]], {w:.035, h:.02, n:4, seg:6, up:FRONT, color:hex('#8a4a22')});
  K.orb([0, .06, -.27], .13, {color:cream, n:10});
 }],
 head:['body', [0, .58, 0], K => {
  K.clay(.06, c => { c.ball([0, .28, .02], [.34, .31, .31], {color:fur}); c.ball([0, .17, .22], [.19, .14, .15], {color:cream}); c.ball([.19, .16, .14], [.13, .12, .12], {color:cream, pair:true}); });
  K.orb([0, .22, .37], [.05, .035, .035], {color:hex('#ff5a7d'), glow:.2}); eyes(K, {y:.34, z:.28, x:.135, r:.095, iris:hex('#37c6ff')});
  // Goggles pushed up, so the eyes stay free.
  K.sweep([[-.35, .44, .02], [-.2, .53, .22], [0, .55, .27], [.2, .53, .22], [.35, .44, .02]], {w:.05, h:.03, n:4, seg:8, up:[0, 1, 0], color:INK});
  K.pair(s => { K.rod(.115, .09, sun, {p:[s*.14, .56, .24], r:[PI/2-.55, 0, 0]}); K.orb([s*.14, .59, .28], [.085, .03, .085], {rot:[PI/2-.55, 0, 0], color:cyan, glow:.9}); });
 }],
 ears:['head', [0, .5, -.04], K => K.pair(s => { K.sweep([[s*.13, 0, 0], [s*.2, .3, -.08], [s*.23, .62, -.2], [s*.2, .84, -.36]], {w:[.08, .125, .11, 0], h:.05, n:8, seg:8, up:FRONT, color:fur, tip:hex('#e05a10')}); K.sweep([[s*.14, .08, .045], [s*.2, .32, -.03], [s*.225, .6, -.145]], {w:[.03, .07, 0], h:.02, n:5, seg:5, up:FRONT, color:hex('#ffb7a0')}); })],
 armL:['body', [.34, .36, .2], K => snap(K, -1)], gun:['body', [-.34, .36, .2], K => snap(K, 1)]
}};

// ---- Mallow: a marshmallow bear behind a very big barrel --------------------------
const puff = hex('#ffb3d4'), milk = hex('#fff0f4'), rose = hex('#ff5d9e'), mint = hex('#48e0c0');
const mallow = {h:2.3, head:1.5, parts:{
 legL:[null, [.26, .46, 0], K => paw(K, puff, milk, 1.35)], legR:[null, [-.26, .46, 0], K => paw(K, puff, milk, 1.35)],
 body:[null, [0, .38, 0], K => {
  K.clay(.08, c => { c.ball([0, .42, 0], [.5, .48, .44], {color:puff}); c.ball([0, .36, .17], [.36, .36, .32], {color:milk}); });
  K.lathe([[.3, .0], [.37, .04], [.37, .12], [.3, .16]], mint, {p:[0, .72, .02], s:[1, 1, .95], n:16}); K.sweep([[.18, .8, .3], [.25, .6, .44], [.22, .42, .5]], {w:[.08, .1, .09], h:.035, n:4, seg:5, up:FRONT, color:mint, tip:hex('#22b89a')}); K.orb([0, .2, -.44], .14, {color:milk});
 }],
 head:['body', [0, .8, 0], K => {
  K.clay(.07, c => { c.ball([0, .33, .0], [.45, .38, .38], {color:puff}); c.ball([0, .24, .27], [.2, .15, .15], {color:milk}); c.ball([.3, .64, -.04], [.14, .14, .09], {color:puff, pair:true, k:.08}); });
  K.pair(s => { K.orb([s*.3, .65, .035], [.085, .085, .04], {color:rose}); K.orb([s*.29, .24, .3], [.085, .055, .04], {rot:[0, s*.6, 0], color:rose, glow:.15}); });
  K.orb([0, .3, .42], [.065, .045, .04], {color:hex('#5a2147')}); eyes(K, {y:.4, z:.34, x:.165, r:.08, tall:1.15, iris:hex('#7a3b6a')});
 }],
 gun:['body', [-.16, .46, .46], K => {
  K.lathe([[0, -.5], [.16, -.5], [.19, -.42], [.19, -.1], [.24, .0], [.3, .3], [.33, .42], [.33, .52], [.27, .52], [.25, .4]], p => p[1] > .36 ? TIP : p[1] > -.06 ? rose : hex('#ff8fbf'), {r:[PI/2, 0, 0], n:16}); K.orb([0, 0, .42], .24, {color:milk, n:12, glow:.12});
  K.rod(.215, .07, WHITE, {p:[0, 0, .02], r:[PI/2, 0, 0], n:16}); K.rod(.2, .07, mint, {p:[0, 0, -.3], r:[PI/2, 0, 0], n:16, glow:.2}); K.box([0, -.24, -.05], [.12, .24, .14], hex('#a62c6b'), {b:.04});
  limb(K, [[-.36, .0, -.42], [-.42, -.2, -.2], [-.1, -.3, -.04]], [.15, .15, .13], puff); limb(K, [[.64, .02, -.42], [.6, -.12, .0], [.24, -.14, .18]], [.15, .15, .13], puff); K.orb([-.04, -.3, -.02], .14, {color:milk}); K.orb([.22, -.14, .2], .14, {color:milk});
 }]
}};

// ---- Wren: a small bird, a long barrel, all the time in the world -------------------
const leaf = hex('#12a886'), deep = hex('#0b5f66'), glowMint = hex('#7dffce'), beak = hex('#ffb42e');
const wren = {h:2.1, head:1.35, parts:{
 legL:[null, [.13, .42, 0], K => claw(K)], legR:[null, [-.13, .42, 0], K => claw(K)],
 body:[null, [0, .34, 0], K => {
  K.clay(.065, c => { c.ball([0, .32, .03], [.31, .35, .29], {color:hex('#d8fff0')}); c.ball([0, .36, -.08], [.33, .34, .27], {color:hex('#4fd8b0')}); });
  for (let i = -1; i < 2; i++) K.sweep([[i*.05, .2, -.28], [i*.12, .16, -.55], [i*.2, .24, -.86]], {w:[.06, .1, 0], h:.02, n:4, seg:5, up:[0, 1, 0], color:leaf, tip:glowMint, tipGlow:.5});
 }],
 cape:['body', [0, .62, -.08], K => { const at = (u, v) => { const a = (u-.5)*3.9, r = .24+v*(.25+.05*cos(a*5)); return [sin(a)*r, -v*.5, -cos(a)*r+.06]; }; K.sheet(at, 16, 6, {color:deep, tip:leaf}); K.sheet((u, v) => at(1-u, v).map((x, i) => i === 1 ? x-.012 : x*.97), 16, 6, {color:hex('#083e48')}); K.sweep(t => at(t, 1), {w:.022, n:5, seg:20, up:[0, 1, 0], color:GOLD, glow:.2}); }],
 head:['body', [0, .6, .02], K => {
  K.clay(.06, c => { c.ball([0, .27, .0], [.33, .31, .3], {color:hex('#4fd8b0')}); c.ball([0, .19, .1], [.25, .2, .2], {color:hex('#e6fff4')}); });
  K.lathe([[.36, 0], [.385, .05], [.36, .24], [.22, .42], [0, .5]], deep, {p:[0, .22, -.06], r:[-.18, 0, 0], n:16}); K.lathe([[.37, 0], [.4, .03], [.37, .07]], GOLD, {p:[0, .22, -.06], r:[-.18, 0, 0], n:16});
  K.sweep([[.22, .5, -.05], [.4, .74, -.2], [.44, 1.0, -.45]], {w:[.03, .09, 0], h:.02, n:4, seg:7, up:FRONT, color:leaf, tip:glowMint, glow:.2, tipGlow:1.1});
  K.sweep([[0, .2, .26], [0, .19, .38], [0, .13, .5]], {w:[.09, .065, 0], h:[.07, .05, 0], n:8, seg:4, up:[0, 1, 0], color:beak}); eyes(K, {y:.27, z:.315, x:.15, r:.09, tall:1.1, iris:hex('#ffb52e'), turn:.45}); K.pair(s => K.box([s*.155, .375, .325], [.15, .035, .05], deep, {b:.015, r:[0, s*.4, -s*.08]}));
 }],
 gun:['body', [-.12, .36, .36], K => {
  K.box([0, .02, .0], [.13, .18, .58], leaf, {b:.045}); K.rod(.055, .95, hex('#e9fff6'), {p:[0, .05, .66], r:[PI/2, 0, 0]}); for (const z of [.4, .7]) K.rod(.075, .06, GOLD, {p:[0, .05, z], r:[PI/2, 0, 0]}); K.rod(.085, .13, TIP, {p:[0, .05, 1.14], r:[PI/2, 0, 0], glow:.25});
  K.rod(.06, .3, deep, {p:[0, .19, .06], r:[PI/2, 0, 0]}); K.orb([0, .19, .22], [.05, .05, .02], {color:glowMint, glow:2}); K.box([0, -.12, -.06], [.09, .2, .1], deep, {b:.03, r:[.2, 0, 0]});
  for (const s of [-1, 0, 1]) K.sweep([[0, .02, -.24], [s*.1, .06+.08*(1-Math.abs(s)), -.42], [s*.13, .05+.14*(1-Math.abs(s)), -.62]], {w:[.03, .08, 0], h:.02, n:4, seg:4, up:[0, 1, 0], color:leaf, tip:glowMint, tipGlow:.6});
  K.pair(s => limb(K, [[s*.3+.12, .12, -.3], [s*.3+.1, -.06, s > 0 ? .1 : -.16], [s*.03, -.1, s > 0 ? .32 : -.04]], [.1, .09, .06], hex('#2fbf98'), {h:.06, tip:leaf}));
 }]
}};
const claw = K => { K.rod(.035, .34, beak, {p:[0, -.2, 0], n:7}); for (const a of [-.5, 0, .5]) K.sweep([[0, -.36, 0], [sin(a)*.1, -.37, .1], [sin(a)*.17, -.4, .18]], {w:[.04, .04, .015], n:6, seg:3, up:[0, 1, 0], color:beak}); K.orb([0, .0, 0], [.1, .12, .1], {color:hex('#d8fff0')}); };

export const HERO_MODELS = {pattern, zip, mallow, wren};
export {Toy};
