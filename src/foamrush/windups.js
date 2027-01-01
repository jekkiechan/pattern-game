// The Windups, their three leaders, and the loose things: darts, foam balls, hearts, gears and clock hands.
// Each toy has one shape and one colour of its own, and a golden key on its back: that is where to aim.
import {Toy, hex, ngon, eyes, mix3, INK, GOLD, TIP, WHITE, TAU} from './kit.js';

const {sin, cos, PI} = Math, FRONT = [0, 0, 1], TIN = hex('#c9d6ea'), STEEL = hex('#7d8cab'), HOT = hex('#ff3b2f'), BRASS = hex('#d98a1e');
const key = size => K => K.at([0, 0, 0], [0, 0, 0], size, () => {
 K.rod(.055, .34, GOLD, {p:[0, 0, -.14], r:[PI/2, 0, 0], n:8}); K.rod(.1, .06, BRASS, {p:[0, 0, -.06], r:[PI/2, 0, 0], n:10});
 K.pair(s => K.hoop([s*.19, 0, -.36], .15, FRONT, {w:.05, h:.045, n:6, seg:12, color:GOLD, glow:.35})); K.box([0, 0, -.35], [.14, .1, .08], GOLD, {b:.03, glow:.35});
});
const wheel = (K, x, y, z, r, color) => { K.rod(r, .12, INK, {p:[x, y, z], r:[0, 0, PI/2], n:12}); K.rod(r*.55, .14, color, {p:[x, y, z], r:[0, 0, PI/2], n:8}); };
// An angry brow: two slanted bars say which toys are not friends yet.
const brow = (K, y, z, x, w, color, tilt=.45) => K.pair(s => K.box([s*x, y, z], [w, .05, .07], color, {b:.02, r:[0, s*.25, s*tilt]}));

const coral = hex('#ff4f45'), lemon = hex('#ffd34a');
const scuttle = {h:1.15, parts:{
 body:[null, [0, .24, 0], K => {
  K.lathe([[0, 0], [.4, .0], [.46, .08], [.43, .24], [.3, .42], [.12, .5], [0, .51]], coral, {s:[1.06, 1, .92], n:18}); K.lathe([[.43, .05], [.5, .09], [.43, .14]], lemon, {s:[1.06, 1, .92], n:18});
  for (const [x, z] of [[.3, .22], [-.3, .22], [.3, -.22], [-.3, -.22]]) wheel(K, x, -.09, z, .15, lemon);
  K.pair(s => { K.rod(.045, .22, coral, {p:[s*.15, .55, .16]}); K.at([s*.15, .7, .18], [0, 0, 0], 1, () => { K.orb([0, 0, 0], .125, {color:WHITE, glow:.12, n:12}); K.orb([-s*.015, -.01, .07], [.065, .075, .06], {color:INK, n:10}); K.orb([s*.01, .035, .12], .022, {color:WHITE, glow:1, n:6}); }); });
  brow(K, .83, .24, .15, .2, hex('#b3201f')); K.box([0, .2, .41], [.26, .06, .05], INK, {b:.02}); for (let i = -1; i < 2; i++) K.box([i*.075, .22, .43], [.05, .05, .03], WHITE, {b:.01});
  for (let i = 0; i < 5; i++) K.orb([cos(i*1.9)*.25, .36, sin(i*1.9)*.2-.05], [.06, .03, .06], {color:lemon, n:8});
 }],
 clawL:['body', [.38, .16, .2], K => pincer(K, 1)], clawR:['body', [-.38, .16, .2], K => pincer(K, -1)], key:['body', [0, .28, -.4], key(.95)]
}};
const pincer = (K, s) => { K.sweep([[0, 0, 0], [s*.14, .04, .1], [s*.1, .08, .26]], {w:[.06, .07, .07], n:8, seg:4, up:FRONT, color:lemon}); K.at([s*.08, .1, .36], [0, 0, 0], 1, () => { K.orb([0, 0, 0], [.14, .11, .15], {color:coral, n:12}); for (const k of [-1, 1]) K.sweep([[k*.06, 0, .06], [k*.13, .01, .2], [k*.03, .01, .34]], {w:[.08, .07, .01], n:6, seg:5, up:[0, 1, 0], color:coral, tip:WHITE}); }); };

const teal = hex('#14b8c8'), cloud = hex('#eef6ff');
const pepper = {h:1.45, parts:{
 body:[null, [0, .12, 0], K => {
  K.lathe([[0, 0], [.42, 0], [.46, .06], [.36, .2], [.34, .6], [.42, .76], [.42, .84], [.28, .84], [.26, .7]], p => p[1] < .15 || p[1] > .7 ? teal : cloud, {n:20}); K.orb([0, .78, 0], [.25, .05, .25], {color:INK, n:12});
  for (let i = 0; i < 6; i++) { const a = i/6*TAU; K.box([cos(a)*.345, .32, sin(a)*.345], [.05, .24, .05], teal, {b:.02, r:[0, -a, 0]}); }
  eyes(K, {y:.5, z:.33, x:.13, r:.085, iris:teal}); brow(K, .64, .36, .13, .18, hex('#0c6f80')); K.orb([0, .34, .35], [.07, .05, .03], {color:INK, n:10});
  for (const a of [.6, 2.54, 3.9, 5.5]) wheel(K, cos(a)*.32, -.03, sin(a)*.32, .1, lemon);
 }],
 gun:['body', [0, .74, 0], K => { K.rod(.2, .24, HOT, {p:[0, 0, .0], n:14, glow:.2}); K.orb([0, .12, 0], [.17, .07, .17], {color:hex('#ffb199'), glow:1.2, n:12}); for (let i = 0; i < 3; i++) { const a = PI/2+(i-1)*.5; K.rod(.06, .2, HOT, {p:[cos(a)*.2, .06, sin(a)*.2], r:[PI/2, 0, PI/2-a], n:8, glow:.35}); } }],
 lid:['body', [0, .84, -.34], K => { K.lathe([[.43, 0], [.45, .05], [.34, .2], [.12, .3], [0, .31]], teal, {p:[0, 0, .34], n:20}); K.orb([0, .37, .34], .095, {color:GOLD, glow:.15, n:10}); for (let i = 0; i < 5; i++) { const a = i/5*TAU; K.orb([cos(a)*.22, .25, .34+sin(a)*.22], [.035, .02, .035], {color:INK, n:6}); } }],
 key:['body', [0, .42, -.34], key(.95)]
}};

const lime = hex('#5fdc3a'), grass = hex('#1f9e4a');
const hopper = {h:1.35, parts:{
 feet:[null, [0, 0, 0], K => { K.pair(s => { K.orb([s*.24, .06, .1], [.16, .07, .26], {color:grass, n:12}); for (let i = -1; i < 2; i++) K.orb([s*.24+i*.1, .05, .34], [.05, .045, .07], {color:lemon, n:8}); }); }],
 spring:[null, [0, .1, 0], K => { K.sweep(t => [cos(t*TAU*3.5)*.17, t, sin(t*TAU*3.5)*.17], {w:.04, n:6, seg:46, up:[0, 1, 0], color:TIN}); }],   // one unit tall; poses.js squeezes it
 body:[null, [0, .4, 0], K => {
  K.clay(.07, c => { c.ball([0, .3, 0], [.44, .3, .4], {color:lime}); c.ball([0, .2, .16], [.33, .2, .28], {color:hex('#e9ffc2')}); c.ball([.2, .56, .1], [.15, .15, .14], {color:lime, pair:true, k:.1}); });
  K.pair(s => { K.at([s*.2, .6, .17], [0, 0, 0], 1, () => { K.orb([0, 0, 0], [.11, .12, .08], {color:WHITE, glow:.12, n:12}); K.orb([-s*.01, 0, .05], [.055, .075, .05], {color:INK, n:10}); K.orb([s*.015, .04, .09], .02, {color:WHITE, glow:1, n:6}); }); K.orb([s*.3, .26, .28], [.06, .04, .03], {color:hex('#ff9db0'), n:8}); K.sweep([[s*.4, .2, .05], [s*.52, .08, .18], [s*.46, .0, .3]], {w:[.07, .07, .06], n:8, seg:4, up:FRONT, color:lime, tip:grass}); });
  brow(K, .74, .22, .2, .2, grass); K.sweep([[-.24, .32, .33], [0, .25, .42], [.24, .32, .33]], {w:.025, n:6, seg:6, up:[0, 1, 0], color:hex('#0d5a30')}); for (const [x, z] of [[-.16, -.18], [.18, -.1], [.02, -.24]]) K.orb([x, .54, z], [.08, .05, .08], {color:grass, n:8});
 }],
 key:['body', [0, .34, -.38], key(.95)]
}};

const grape = hex('#7b3ff2'), plum = hex('#4b1fb0');
const bumper = {h:1.5, parts:{
 body:[null, [0, .26, 0], K => {
  K.box([0, .34, -.06], [.98, .64, 1.0], grape, {b:.17, top:hex('#9a67ff')}); K.box([0, .72, -.14], [.7, .26, .6], plum, {b:.1}); for (const [x, z] of [[.46, .32], [-.46, .32], [.46, -.4], [-.46, -.4]]) wheel(K, x, -.02, z, .25, lemon);
  eyes(K, {y:.78, z:.2, x:.17, r:.1, iris:hex('#ffb52e')}); brow(K, .93, .24, .17, .24, INK); for (const s of [-1, 1]) K.box([s*.3, .67, -.5], [.1, .05, .2], GOLD, {b:.02});
 }],
 plate:['body', [0, .26, .5], K => {   // the tin front that stops darts
  K.plate([[-.6, .3], [-.3, .42], [.3, .42], [.6, .3], [.62, -.2], [.42, -.38], [-.42, -.38], [-.62, -.2]], {depth:.1, bevel:.86, dome:.08, color:TIN, rim:STEEL}); for (const [x, y] of [[-.46, .2], [.46, .2], [-.46, -.18], [.46, -.18]]) K.orb([x, y, .1], .05, {color:GOLD, n:8});
  K.box([0, -.1, .17], [.5, .12, .06], INK, {b:.03}); for (let i = -2; i < 3; i++) K.box([i*.095, -.1, .19], [.07, .09, .05], WHITE, {b:.015});
  K.pair(s => K.sweep([[s*.42, .36, -.02], [s*.66, .5, .1], [s*.64, .74, .26]], {w:[.1, .09, 0], n:8, seg:6, up:FRONT, color:WHITE, tip:lemon}));
 }],
 key:['body', [0, .42, -.56], key(1.35)]
}};

const berry = hex('#ff4fa8'), candy = hex('#ffe066');
const twirl = {h:1.5, parts:{
 body:[null, [0, .06, 0], K => {
  K.lathe([[0, 0], [.05, .02], [.1, .14], [.46, .46], [.52, .54], [.46, .62], [.2, .72], [0, .74]], p => p[1] < .2 ? TIN : p[1] < .5 ? berry : p[1] < .58 ? candy : berry, {n:24}); for (let i = 0; i < 6; i++) { const a = i/6*TAU; K.orb([cos(a)*.37, .655, sin(a)*.37], [.07, .03, .07], {color:candy, n:8, glow:.2}); K.orb([cos(a)*.52, .54, sin(a)*.52], .045, {color:WHITE, glow:.5, n:6}); }
  K.pair(s => K.sweep([[s*.16, .8, 0], [s*.4, .9, .05], [s*.6, 1.02, 0]], {w:[.05, .045, .04], n:8, seg:4, up:FRONT, color:hex('#ffd9c2')}));
 }],
 head:['body', [0, .72, 0], K => { K.orb([0, .22, 0], [.24, .25, .23], {color:hex('#ffd9c2'), n:16}); K.orb([0, .31, -.05], [.26, .22, .23], {color:hex('#6a2bd9'), n:14}); K.orb([0, .58, -.05], .12, {color:hex('#6a2bd9'), n:10}); K.rod(.14, .05, candy, {p:[0, .5, -.05], n:12}); eyes(K, {y:.2, z:.19, x:.095, r:.06, tall:1.4}); brow(K, .32, .22, .1, .12, hex('#4c1aa8')); K.orb([0, .08, .215], [.045, .03, .02], {color:HOT, n:8}); }],
 key:['body', [0, .6, -.44], key(.9)]
}};

const horse = {h:1.5, parts:{body:[null, [0, .2, 0], K => {
 const coat = hex('#fff3e0'), mane = hex('#ff7fd0');
 K.clay(.07, c => { c.ball([0, .42, 0], [.21, .22, .4], {color:coat}); c.limb([0, .5, .26], [0, .86, .42], .15, .1, {color:coat}); c.limb([0, .88, .4], [0, .78, .64], .12, .085, {color:coat, k:.08}); for (const [x, z, k] of [[.12, .26, .14], [.12, -.28, -.14]]) c.limb([x, .36, z], [x, .02, z+k], .09, .06, {color:coat, pair:true, k:.08}); });
 for (let i = 0; i < 5; i++) K.orb([0, .98-i*.1, .32-i*.06], [.06, .09, .1], {color:mane, n:8}); K.sweep([[0, .5, -.38], [0, .5, -.6], [0, .24, -.68]], {w:[.06, .1, 0], n:7, seg:5, up:[1, 0, 0], color:mane}); K.box([0, .64, -.02], [.34, .08, .32], HOT, {b:.04}); K.rod(.16, .05, GOLD, {p:[0, .69, -.02], n:12});
 K.pair(s => { K.orb([s*.085, .86, .5], [.03, .045, .04], {color:INK, n:8}); K.sweep([[s*.05, .96, .38], [s*.07, 1.1, .36]], {w:[.045, 0], n:5, seg:2, up:FRONT, color:coat}); }); K.rod(.04, 1.5, GOLD, {p:[0, .8, -.02], n:8, glow:.2}); K.orb([0, 1.56, -.02], .075, {color:GOLD, n:8});
}]}};

// --- Captain Clatter: a nutcracker with a drum. Tin in front, one enormous key behind.
const coat = hex('#e02b3c'), navy = hex('#223a9e');
const clatter = {h:3.9, parts:{
 legL:[null, [.38, .9, 0], K => bigLeg(K)], legR:[null, [-.38, .9, 0], K => bigLeg(K)],
 body:[null, [0, .85, 0], K => {
  K.lathe([[0, 0], [.7, 0], [.78, .12], [.7, .3], [.86, .9], [.8, 1.15], [.4, 1.3], [0, 1.32]], coat, {s:[1, 1, .8], n:22}); K.rod(.76, .14, GOLD, {p:[0, .28, 0], s:[1, 1, .82], n:22});
  K.plate([[-.5, .46], [0, .54], [.5, .46], [.56, 0], [.36, -.42], [0, -.52], [-.36, -.42], [-.56, 0]], {p:[0, .78, .62], r:[-.06, 0, 0], depth:.1, dome:.16, color:TIN, rim:GOLD}); for (let i = 0; i < 3; i++) K.pair(s => K.orb([s*.2, 1.05-i*.24, .86-i*.0], .055, {color:GOLD, n:8}));
  K.pair(s => { K.rod(.34, .14, GOLD, {p:[s*.86, 1.14, 0], r:[0, 0, s*.2], n:16}); for (let i = 0; i < 7; i++) { const a = i/7*TAU; K.rod(.035, .2, lemon, {p:[s*.88+cos(a)*.28, 1.02, sin(a)*.28], n:6}); } });
 }],
 drum:['body', [0, .12, .98], K => { K.rod(.56, .5, coat, {n:20}); for (const y of [-.25, .25]) K.rod(.6, .1, GOLD, {p:[0, y, 0], n:20}); K.rod(.5, .04, WHITE, {p:[0, .3, 0], n:20, glow:.1}); for (let i = 0; i < 10; i++) { const a = i/10*TAU; K.box([cos(a)*.56, 0, sin(a)*.56], [.04, .46, .06], WHITE, {b:.015, r:[i%2 ? .35 : -.35, -a, 0]}); } }],
 armL:['body', [.9, 1.05, .05], K => stickArm(K, 1)], armR:['body', [-.9, 1.05, .05], K => stickArm(K, -1)],
 head:['body', [0, 1.28, 0], K => {
  K.box([0, .42, .02], [.86, .7, .74], hex('#ffcfa6'), {b:.14}); K.box([0, .08, .32], [.5, .24, .28], WHITE, {b:.05}); for (let i = -2; i < 3; i++) K.box([i*.095, .1, .46], [.012, .2, .02], INK, {b:.004});
  K.pair(s => { K.sweep([[0, .28, .42], [s*.22, .3, .44], [s*.44, .48, .34]], {w:[.08, .09, 0], n:7, seg:6, up:FRONT, color:INK}); K.orb([s*.3, .36, .38], [.09, .07, .03], {color:hex('#ff8f7a'), n:10}); }); K.orb([0, .4, .44], [.08, .08, .1], {color:hex('#ffb389'), n:10}); eyes(K, {y:.56, z:.37, x:.19, r:.11, iris:hex('#2f6bff'), turn:.1}); brow(K, .75, .4, .2, .28, INK);
  K.lathe([[.5, 0], [.53, .08], [.46, .1], [.52, .78], [.56, .86], [0, .9]], p => p[1] < .09 ? GOLD : navy, {p:[0, .74, 0], n:20}); K.plate(ngon(6, .2, PI/6), {p:[0, 1.16, .5], depth:.05, color:GOLD, rim:BRASS, glow:.35}); K.box([0, .8, .42], [.7, .05, .34], INK, {b:.02, r:[.18, 0, 0]});
  K.sweep([[0, 1.6, 0], [.05, 1.95, -.02], [.0, 2.15, -.16]], {w:[.1, .17, .02], n:8, seg:6, up:FRONT, color:HOT, tip:lemon, tipGlow:.3});
 }],
 key:['body', [0, .78, -.72], key(2.5)]
}};
const bigLeg = K => { K.rod(.24, .6, navy, {p:[0, -.24, 0], n:12}); K.box([0, -.7, .08], [.46, .36, .66], INK, {b:.12}); K.rod(.27, .1, GOLD, {p:[0, -.5, 0], n:12}); };
const stickArm = (K, s) => { K.sweep([[0, 0, 0], [s*.28, -.32, .12], [s*.1, -.42, .55]], {w:[.2, .18, .15], n:10, seg:6, up:FRONT, color:coat}); K.orb([s*.08, -.42, .62], .18, {color:WHITE, n:12}); K.rod(.035, .8, hex('#c98a4a'), {p:[-s*.08, -.3, .9], r:[PI/2-.35, 0, s*.35], n:7}); K.orb([-s*.24, -.16, 1.25], .1, {color:WHITE, n:10}); };

// --- Madam Merry: a carousel with a smile. Her ponies are toys of their own.
const pink = hex('#ff6fc0'), sky = hex('#58c8ff');
const merry = {h:3.9, parts:{
 base:[null, [0, 0, 0], K => { K.lathe([[0, .08], [1.3, .08], [1.42, .18], [1.42, .34], [1.3, .42], [0, .42]], p => p[1] < .2 ? plum : pink, {n:30}); for (let i = 0; i < 14; i++) { const a = i/14*TAU; K.orb([cos(a)*1.43, .26, sin(a)*1.43], .07, {color:lemon, glow:1, n:8}); } }],
 body:[null, [0, .4, 0], K => {
  K.lathe([[0, 0], [.72, 0], [.6, .3], [.62, 1.3], [.76, 1.62], [0, 1.64]], p => p[1] < .2 ? GOLD : hex('#fff0dd'), {n:22}); K.rod(.66, .1, GOLD, {p:[0, .3, 0], n:22});
  K.at([0, .98, .6], [0, 0, 0], 1, () => { eyes(K, {y:.1, z:.0, x:.24, r:.14, tall:1.35, iris:hex('#a23bff'), turn:.35}); K.pair(s => { for (let i = 0; i < 3; i++) K.sweep([[s*(.28+i*.05), .24, .05], [s*(.34+i*.08), .34+i*.01, .07]], {w:[.022, 0], n:5, seg:2, up:FRONT, color:INK}); K.orb([s*.38, -.16, -.1], [.1, .07, .03], {rot:[0, s*.6, 0], color:pink, glow:.1, n:10}); }); brow(K, .42, .04, .24, .24, hex('#8a2f7a'), .25); K.orb([0, -.02, .05], [.055, .05, .06], {color:pink, n:8}); K.sweep([[-.17, -.2, .0], [0, -.27, .06], [.17, -.2, .0]], {w:[.02, .06, .02], n:7, seg:6, up:[0, 1, 0], color:HOT}); });
 }],
 roof:['body', [0, 1.62, 0], K => {
  for (let i = 0; i < 12; i++) { const a = i/12*TAU, b = (i+1)/12*TAU, c = i%2 ? pink : WHITE; K.sheet((u, v) => { const t = a+(b-a)*u, r = 1.5*(1-v)**.85; return [-cos(t)*r, v*.95+.05*sin(u*PI), sin(t)*r]; }, 3, 5, {color:c}); K.orb([cos((a+b)/2)*1.47, -.02, sin((a+b)/2)*1.47], [.17, .14, .17], {color:i%2 ? GOLD : pink, n:8}); }
  K.orb([0, 1.0, 0], .15, {color:GOLD, glow:.4, n:12}); K.sweep([[0, 1.05, 0], [0, 1.5, 0]], {w:.025, n:6, seg:2, up:FRONT, color:GOLD}); K.plate([[0, .14], [.42, 0], [0, -.14]], {p:[.0, 1.42, 0], depth:.02, color:sky, rim:WHITE});
 }],
 key:['body', [0, .86, -.6], key(2.3)]
}};

// --- Professor Overwind: a clock that walks, and the one who wound them all up.
const walnut = hex('#7a3b1d'), ivory = hex('#fff4d6'), green = hex('#136b58');
const overwind = {h:4.5, parts:{
 legL:[null, [.5, .8, 0], K => { K.rod(.18, .6, INK, {p:[0, -.25, 0], n:10}); K.box([0, -.65, .1], [.42, .3, .7], walnut, {b:.12}); K.rod(.24, .12, WHITE, {p:[0, -.48, 0], n:10}); }], legR:[null, [-.5, .8, 0], K => { K.rod(.18, .6, INK, {p:[0, -.25, 0], n:10}); K.box([0, -.65, .1], [.42, .3, .7], walnut, {b:.12}); K.rod(.24, .12, WHITE, {p:[0, -.48, 0], n:10}); }],
 body:[null, [0, 1.85, 0], K => {   // the clock, lying on its edge
  K.rod(1.3, .9, walnut, {r:[PI/2, 0, 0], n:32, round:.3}); K.rod(1.36, .24, GOLD, {p:[0, 0, .42], r:[PI/2, 0, 0], n:32}); K.rod(1.12, .2, ivory, {p:[0, 0, .5], r:[PI/2, 0, 0], n:32, glow:.25});
  for (let i = 0; i < 12; i++) { const a = i/12*TAU; K.box([cos(a)*.92, sin(a)*.92, .61], [i%3 ? .07 : .1, i%3 ? .16 : .26, .03], i%3 ? INK : HOT, {b:.01, r:[0, 0, a-PI/2]}); }
  K.pair(s => { K.plate([[-.1, .5], [.24, .42], [.3, -.5], [.02, -.72], [-.12, -.3]].map(([x, y]) => [x*s, y]), {p:[s*1.06, -.2, .1], r:[0, s*1.0, 0], depth:.1, color:green, rim:GOLD}); });
 }],
 handA:['body', [0, 0, .66], K => { K.plate([[0, .82], [.1, .55], [.05, 0], [0, -.2], [-.05, 0], [-.1, .55]], {depth:.025, color:INK, rim:INK}); K.rod(.1, .1, GOLD, {r:[PI/2, 0, 0], n:12}); }], handB:['body', [0, 0, .7], K => K.plate([[0, .55], [.13, .36], [.05, 0], [0, -.15], [-.05, 0], [-.13, .36]], {depth:.025, color:HOT, rim:HOT, glow:.3})],
 armL:['body', [1.2, .35, .1], K => glove(K, 1)], armR:['body', [-1.2, .35, .1], K => glove(K, -1)],
 head:['body', [0, 1.2, .1], K => {
  K.orb([0, .42, 0], [.52, .5, .48], {color:hex('#ffd2ad'), n:18}); K.pair(s => { for (let i = 0; i < 4; i++) K.orb([s*(.48+.06*(i%2)), .62-i*.17, -.08], [.19, .16, .2], {color:WHITE, n:8}); K.sweep([[s*.03, .3, .5], [s*.3, .3, .5], [s*.56, .52, .34]], {w:[.1, .13, 0], n:8, seg:6, up:FRONT, color:WHITE}); });
  K.orb([0, .4, .5], [.1, .1, .12], {color:hex('#ff9c86'), n:10}); eyes(K, {y:.56, z:.4, x:.2, r:.12, iris:hex('#13b38a'), turn:.15}); brow(K, .8, .42, .22, .3, WHITE, .5); K.hoop([.2, .56, .5], .17, FRONT, {w:.03, n:6, seg:16, color:GOLD, glow:.5});
  K.rod(.72, .09, INK, {p:[0, .88, 0], n:20}); K.rod(.46, .66, INK, {p:[0, 1.24, 0], n:18}); K.rod(.48, .14, HOT, {p:[0, 1.0, 0], n:18}); for (let i = 0; i < 10; i++) { const a = i/10*TAU; K.box([cos(a)*.3, 1.3+sin(a)*.3, .48], [.1, .1, .07], GOLD, {b:.02, r:[0, 0, a], glow:.2}); } K.rod(.27, .08, GOLD, {p:[0, 1.3, .48], r:[PI/2, 0, 0], n:16, glow:.2}); K.rod(.1, .1, INK, {p:[0, 1.3, .48], r:[PI/2, 0, 0], n:10});
 }],
 key:['body', [0, .05, -.5], key(3)]
}};
const glove = (K, s) => { K.sweep([[0, 0, 0], [s*.42, -.22, .1], [s*.5, -.5, .5]], {w:[.19, .17, .14], n:10, seg:6, up:FRONT, color:green}); K.orb([s*.5, -.54, .6], .22, {color:WHITE, n:12}); for (let i = 0; i < 3; i++) K.orb([s*(.38+i*.12), -.5, .78], [.07, .07, .12], {color:WHITE, n:8}); };

export const TOY_MODELS = {scuttle, pepper, hopper, bumper, twirl, horse, clatter, merry, overwind};

// A foam dart lies along +z. Its foam is the hero's colour, its tip is soft and orange.
const dart = (foam, tip=TIP, glow=.35, fat=1) => ({parts:{body:[null, [0, 0, 0], K => { K.rod(.085*fat, .44, foam, {p:[0, 0, -.06], r:[PI/2, 0, 0], n:9, glow}); K.orb([0, 0, .18], [.105*fat, .105*fat, .1], {color:tip, glow:glow*.8, n:9}); }]}});
export const PROP_MODELS = {
 'dart-pattern':dart(hex('#35c8ff')), 'dart-gold':dart(hex('#ffc42e'), hex('#fff0b0'), 1.5, 1.35), 'dart-zip':dart(hex('#ffb03a'), hex('#2f7bff')), 'dart-mallow':{parts:{body:[null, [0, 0, 0], K => { K.orb([0, 0, 0], .2, {color:hex('#ffd0e4'), glow:.35, n:12}); K.hoop([0, 0, 0], .2, [0, 0, 1], {w:.025, n:5, seg:12, color:rosy, glow:.4}); }]}}, 'dart-wren':dart(hex('#48f0b4'), hex('#eafff6'), .8),
 // What hurts is always this red.
 ball:{parts:{body:[null, [0, 0, 0], K => { K.orb([0, 0, 0], 1, {color:hex('#ff3a24'), glow:1.15, n:10}); K.orb([0, .42, 0], [.62, .6, .62], {color:hex('#ffd9a8'), glow:1.6, n:8}); }]}},
 gear:{parts:{body:[null, [0, 0, 0], K => { K.rod(.8, .5, hex('#ff5a24'), {n:16, glow:.7}); for (let i = 0; i < 8; i++) { const a = i/8*TAU; K.box([cos(a)*.86, 0, sin(a)*.86], [.32, .44, .3], hex('#ff5a24'), {b:.08, r:[0, -a, 0], glow:.7}); } K.rod(.34, .56, hex('#ffe0a0'), {n:12, glow:1.3}); }]}},
 heart:{parts:{body:[null, [0, 0, 0], K => { K.pair(s => K.orb([s*.13, .1, 0], [.18, .17, .14], {rot:[0, 0, s*.5], color:hex('#ff3f6e'), glow:.7, n:12})); K.lathe([[0, -.28], [.1, -.16], [.24, .03], [.2, .1]], hex('#ff3f6e'), {s:[1.08, 1, .58], n:14, glow:.7}); K.orb([-.16, .17, .1], [.05, .04, .03], {color:WHITE, glow:1.5, n:6}); }]}},
 roller:{parts:{body:[null, [0, 0, 0], K => { K.orb([0, 0, 0], 1, {color:hex('#ffb3d4'), glow:.15, n:26}); for (const axis of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) K.hoop([0, 0, 0], .99, axis, {w:.07, n:6, seg:30, color:WHITE, glow:.35}); }]}},
 // One unit long: the room's clock hand and the Professor's are stretched to their length.
 hand:{parts:{body:[null, [0, 0, 0], K => { K.plate([[.02, .17], [.72, .13], [.78, .3], [1, 0], [.78, -.3], [.72, -.13], [.02, -.17]].map(([x, y]) => [x-.5, y]), {p:[.5, 0, 0], r:[-PI/2, 0, 0], depth:.1, bevel:.9, color:hex('#ffb52e'), rim:hex('#ff3a24'), glow:.3, rimGlow:1.5}); }]}},
 hub:{parts:{body:[null, [0, 0, 0], K => { K.rod(.5, .34, GOLD, {n:20, p:[0, .17, 0]}); K.rod(.3, .2, hex('#ff5a24'), {n:16, p:[0, .42, 0], glow:.6}); }]}},
 // Hangs over the pad you have to get to.
 arrow:{parts:{body:[null, [0, 0, 0], K => { K.plate([[0, -.62], [.5, .02], [.2, .02], [.2, .5], [-.2, .5], [-.2, .02], [-.5, .02]], {depth:.12, bevel:.8, color:GOLD, rim:hex('#fff0b0'), glow:.7, rimGlow:.9}); }]}},
 // What a hero stands on in the menus.
 plinth:{parts:{body:[null, [0, 0, 0], K => { K.at([0, .15, 0], [-PI/2, 0, 0], 1, () => { K.slab(ngon(6, 1.5), {depth:.15, bevel:.93, color:hex('#22388c'), rim:GOLD, rimGlow:.35}); }); K.at([0, .29, 0], [-PI/2, 0, 0], 1, () => K.slab(ngon(6, 1.12), {depth:.03, bevel:.95, color:hex('#3350a6'), rim:hex('#35c8ff'), rimGlow:1.4})); }]}},
 // What a popped toy leaves: its spring, a cog, a bit of foam.
 spring:{parts:{body:[null, [0, 0, 0], K => K.sweep(t => [cos(t*TAU*4)*.13, (t-.5)*.5, sin(t*TAU*4)*.13], {w:.032, n:5, seg:36, up:[0, 1, 0], color:TIN})]}},
 key:{parts:{body:[null, [0, 0, .2], key(.9)]}}
};
const rosy = hex('#ff5d9e');
