// Weapons, warriors and wonders: the spirits that are not animals.
import {TAU, lerp, mix3, rnd, smooth, curve, MAT, v3} from './beast-kit.js';
import {locks, claw, fang} from './beast-animals.js';
import {dragonHead, batWing} from './beast-monsters.js';

const {sin, cos, PI} = Math;
const ngon = (n, r, turn=0, ry=r) => Array.from({length:n}, (_, i) => [cos(i/n*TAU+turn)*r, sin(i/n*TAU+turn)*ry]);
const STAR = [[0, 1.2], [.17, .17], [.7, 0], [.17, -.17], [0, -1.2], [-.17, -.17], [-.7, 0], [-.17, .17]];

// ---- Shared pieces ---------------------------------------------------------
// Muscled or armoured torso with two posed arms; joints are given per side.
function warrior(K, {skin=K.pal.body, mat=0, wide=1, arms, fist=.3, cell=.13, waist=.6, bump=null, neck=true}) {
 K.bone('chest', 'root', [0, 1.4, 0]); K.bone('head', 'chest', [0, 3.35, .05]);
 K.clay(cell, c => {
  c.ball([0, 2.55, -.05], [.95*wide, .8, .62], {bone:'chest', color:skin}); c.ball([.42*wide, 2.72, .32], [.48*wide, .4, .3], {bone:'chest', pair:true, color:skin, k:.14});
  c.limb([0, 2.1, 0], [0, 1.2, -.05], .62*wide, waist, {bone:'chest', color:skin, k:.3}); c.limb([0, 1.2, -.05], [0, .15, 0], waist, .25, {bone:'chest', color:skin, k:.3});
  c.limb([.25, 3.2, -.12], [1.05*wide, 2.95, -.05], .26, .34, {bone:'chest', pair:true, color:skin, k:.25});
  if (neck) c.limb([0, 3.0, 0], [0, 3.6, .1], .34, .28, {bone:'chest', color:skin});
 }, {mat, bump});
 K.pair((s, n) => {
  const [el, hand] = arms[n], sh = [s*1.18*wide, 2.88, 0];
  K.bone('arm'+n, 'chest', sh);
  K.clay(cell, c => {
   c.ball(sh, [.44, .46, .44], {bone:'arm'+n, color:skin}); c.limb(sh, el, .33, .24, {bone:'arm'+n, color:skin, k:.2}); c.limb(el, hand, .28, .18, {bone:'arm'+n, color:skin, k:.14});
   if (fist) { c.ball(hand, [fist, fist*.9, fist], {bone:'arm'+n, color:skin, k:.1}); for (let i = 0; i < 4; i++) c.ball(v3.add(hand, [(i-1.5)*fist*.5, fist*.35, fist*.8]), [fist*.3, fist*.42, fist*.34], {bone:'arm'+n, color:skin, k:.04}); }
  }, {sym:false, mat, bump});
 });
}
// Diamond-section blade with a glowing core line. Runs from a to b.
function blade(K, a, b, w, {bone=0, bend=[0, 0, 0], face=[0, 0, 1], color=K.pal.steel, core=K.pal.hot, thick=.5, wide=[.85, .95, 1, .9, 0], glow=1.6}={}) {
 const pts = [a, v3.add(mix3(a, b, .5), bend), b], len = Math.hypot(...v3.add(b, a, -1));
 K.sweep(pts, {w:wide.map(k => k*w), h:wide.map(k => Math.min(1, k*1.4)*w*thick), n:4, seg:10, up:face, color:mix3(color, core, .3), tip:color, bone, mat:MAT.crystal});
 K.sweep([curve(pts, .02), curve(pts, .45), curve(pts, .86)], {w:[w*.13, w*.16, 0], h:w*thick*1.08, n:4, seg:8, up:face, color:core, glow, tipGlow:glow*1.6, bone});
 return len;
}
function hilt(K, p, d, k, bone, {grip=K.pal.dark, metal=K.pal.gold}={}) {
 const at = (x, y) => [p[0]+d[0]*y-d[1]*x, p[1]+d[1]*y+d[0]*x, p[2]+d[2]*y];
 K.sweep([at(0, 0), at(0, -.55*k), at(0, -1.1*k)], {w:[.1*k, .12*k, .1*k], n:7, seg:3, color:grip, bone, mat:MAT.scale});
 K.orb(at(0, -1.2*k), .16*k, {color:metal, bone, mat:MAT.metal}); K.orb(at(0, .02), [.19*k, .19*k, .2*k], {color:K.pal.hot, glow:2.6, bone});
 for (const s of [1, -1]) K.sweep([at(0, 0), at(s*.42*k, .02), at(s*.8*k, .3*k)], {w:[.16*k, .15*k, 0], h:[.13*k, .09*k, 0], n:6, seg:6, up:[0, 0, 1], color:metal, bone, mat:MAT.metal});
}
// Hanging cloth from the shoulders with a torn hem.
function cloak(K, {top=3.2, low=.4, r0=.7, r1=1.7, open=.75, color, tip, bone='chest', z=-.1, tear=.55, glow=.6}) {
 K.sheet((u, v) => {
  const a = lerp(open, TAU-open, u), fold = 1+.09*sin(u*38)*v, r = lerp(r0, r1, v**.8)*fold, rip = tear*(.5+.5*sin(u*61)*cos(u*23))*smooth(.6, 1, v);
  return [sin(a)*r*1.15, lerp(top, low, v)+rip, z+cos(a)*r*.85];
 }, 44, 9, {color, tip, tipGlow:glow, bone, flex:.12, mat:MAT.fur, edge:(u, v) => smooth(.88, 1, v)});
}
const star = (K, p, k, bone, o={}) => K.at(p, o.rot || [0, 0, 0], k, () => K.slab(STAR, {depth:.12, bevel:.4, color:[1, 1, 1], rim:K.pal.hot, glow:2.6, rimGlow:1.2, bone, mat:0}));

// ---- Swords ----------------------------------------------------------------
function dragonSword(K) {
 const P = K.pal, edge = mix3(P.steel, P.hot, .12);
 K.bone('chest', 'root', [0, 1.4, 0]); K.bone('head', 'chest', [0, 2.0, .1]);
 // One colossal blade, its hilt a dragon with spread wings.
 blade(K, [0, 2.2, -.1], [0, 5.95, -.1], .62, {bone:'chest', color:edge, thick:.55, wide:[.72, .98, 1, .98, .9, 0], glow:2});
 for (const s of [1, -1]) for (let i = 0; i < 3; i++) K.sweep([[s*.5, 2.75+i*.62, -.1], [s*.78, 2.98+i*.62, -.1], [s*.9, 3.32+i*.62, -.1]], {w:[.16, .1, 0], h:.09, n:4, seg:3, up:[0, 0, 1], color:P.hot, tip:edge, bone:'chest', mat:MAT.crystal});
 K.at([0, 2.0, .4], [-.12, 0, 0], .92, () => dragonHead(K, {mane:false, horn:P.gold, whiskers:false}));
 K.pair((s, n) => batWing(K, s, n, {root:[.3, 1.95, -.15], span:.72, lift:-.12, rim:P.gold}));
 K.sweep([[0, 1.8, 0], [0, 1.0, 0], [0, .1, 0]], {w:[.24, .2, .12], n:9, seg:8, color:P.dark, tip:P.hot, bone:'chest', mat:MAT.scale});
 K.pair((s, n) => { // flanking blades fan out like a crown
  const d = v3.norm([s*.55, 1, .1]), a = [s*1.0, 1.75, .25];
  K.bone('arm'+n, 'root', a);
  blade(K, v3.add(a, d, .15), v3.add(a, d, 2.7), .3, {bone:'arm'+n, face:[s*-.25, .1, 1], color:edge}); hilt(K, a, d, .62, 'arm'+n);
 });
 return {height:5.7, base:.35, mouth:['head', [0, 2.0, 1.6]], jaw:.42, flap:.2, beat:5, pose:(r, s) => {
  const fan = s.windup*.4-s.roar*.25; r.turn('armL', s.lunge*1.1, 0, fan); r.turn('armR', s.lunge*1.1, 0, -fan);
  r.turn('chest', s.lunge*.85-s.windup*.15, 0, 0); r.turn('head', -s.lunge*.7, 0, 0);
 }};
}
function samurai(K) {
 const P = K.pal, armour = mix3(P.dark, P.body, .7), lace = P.hot, gold = P.gold;
 warrior(K, {skin:armour, mat:MAT.metal, wide:.95, arms:{L:[[1.75, 2.35, .55], [1.35, 2.75, 1.25]], R:[[-1.75, 2.35, .55], [-1.35, 2.75, 1.25]]}, fist:.24, cell:.15});
 K.pair((s, n) => {
  // Laced shoulder guards, three lames each.
  for (let i = 0; i < 4; i++) K.sweep([[s*.95, 3.2-i*.24, .52+i*.04], [s*(1.5+i*.08), 3.12-i*.25, .1], [s*1.2, 3.15-i*.24, -.5]], {w:.16, h:.05, n:4, seg:7, up:[s, .4, 0], color:i%2 ? lace : armour, bone:'arm'+n, mat:MAT.metal});
  // Twin katanas sweep up into a V.
  const h = [s*1.35, 2.78, 1.3], d = v3.norm([s*.62, 1, .22]);
  blade(K, v3.add(h, d, .3), v3.add(h, d, 3.6), .17, {bone:'arm'+n, bend:[s*.26, -.1, -.1], face:[-s*.3, .1, 1], thick:.35, wide:[.95, 1, 1, .9, 0], core:P.light, glow:1.2});
  K.sweep([v3.add(h, d, -.75), v3.add(h, d, .24)], {w:.085, n:7, seg:3, color:P.dark, bone:'arm'+n, mat:MAT.scale});
  K.hoop(v3.add(h, d, .27), .19, d, {w:.05, n:6, seg:12, color:gold, bone:'arm'+n, mat:MAT.metal});
 });
 for (let i = 0; i < 4; i++) K.sweep([[-.75+i*.03, 2.35-i*.3, .3], [0, 2.3-i*.3, .66], [.75-i*.03, 2.35-i*.3, .3]], {w:.17, h:.05, n:4, seg:8, up:[0, .2, 1], color:i%2 ? armour : lace, bone:'chest', mat:MAT.metal});
 K.at([0, 3.95, .15], [.05, 0, 0], 1.12, () => {
  K.bone('jaw', 'head', [0, -.2, .1]);
  K.clay(.075, c => { // war mask under a lamellar helmet
   c.ball([0, .28, -.05], [.56, .48, .6], {bone:'head', color:armour}); c.ball([0, -.08, .18], [.4, .42, .4], {bone:'head', color:P.dark, k:.12});
   c.limb([.06, .13, .58], [.38, .27, .42], .06, .09, {bone:'head', pair:true, color:armour, k:.08}); c.ball([0, -.02, .6], [.08, .15, .1], {bone:'head', color:P.dark, k:.08}); c.ball([.22, -.12, .5], [.13, .1, .1], {bone:'head', pair:true, color:P.dark, k:.1});
   c.cut([.2, .1, .58], [.14, .06, .12], {rot:[0, .35, .3], pair:true, k:.04});
  }, {mat:MAT.metal});
  K.clay(.08, c => { c.ball([0, -.38, .36], [.28, .17, .26], {bone:'jaw', color:P.dark}); }, {mat:MAT.metal});
  K.orb([0, -.24, .42], [.24, .1, .18], {color:P.mouth, glow:2, bone:'head'});
  K.pair(s => { K.orb([s*.2, .09, .56], [.11, .045, .05], {rot:[0, s*.35, s*.3], color:P.eye, glow:5.5, bone:'head'}); fang(K, [s*.13, -.24, .58], .15, .035, 'head'); fang(K, [s*.17, -.32, .56], -.17, .035, 'jaw');
   K.sweep([[s*.05, .5, .55], [s*.62, .82, .52], [s*.98, 1.35, .42], [s*.86, 1.95, .34]], {w:[.12, .17, .13, 0], h:.05, n:4, seg:10, up:[0, 0, 1], color:gold, tip:[1, .8, .4], tipGlow:1.2, bone:'head', mat:MAT.metal}); // crescent crest
   K.sweep([[s*.5, .15, .32], [s*.82, .25, .3], [s*.95, .5, .18]], {w:[.16, .16, .05], h:.05, n:4, seg:5, up:[0, 0, 1], color:lace, bone:'head', mat:MAT.metal}); });
  K.orb([0, .5, .56], [.13, .13, .08], {color:P.hot, glow:2.4, bone:'head'});
  for (let i = 0; i < 4; i++) K.sweep(t => { const a = lerp(.95, TAU-.95, t), r = .58+i*.12; return [sin(a)*r, .14-i*.15, cos(a)*r*.95-.05]; }, {w:.12, h:.04, n:4, seg:14, up:[0, .55, 0], color:i%2 ? lace : armour, bone:'head', mat:MAT.metal});
  for (let i = 0; i < 6; i++) { const a = i/6*TAU+.5; K.sweep(t => { const e = t*1.5; return [cos(a)*sin(e)*.59, .28+cos(e)*.5, -.05+sin(a)*sin(e)*.63]; }, {w:.03, n:4, seg:5, up:[cos(a), 0, sin(a)], color:gold, bone:'head', mat:MAT.metal}); }
 });
 return {height:5.7, base:.75, mouth:['head', [0, 3.75, .9]], jaw:.4, pose:(r, s) => {
  const swing = s.lunge*1.1-s.windup*.2, open = Math.sin(s.time*2.4)*.05+s.roar*.35-s.lunge*.5; r.turn('armL', swing, 0, open); r.turn('armR', swing, 0, -open);
 }};
}
export const sword = (K, cfg) => (cfg.id === 4 ? samurai : dragonSword)(K);

// ---- Knight ----------------------------------------------------------------
export function shield(K) {
 const P = K.pal, plate = mix3(P.steel, P.body, .35), trim = P.gold;
 warrior(K, {skin:plate, mat:MAT.metal, wide:1.08, arms:{L:[[1.85, 2.3, .4], [1.25, 1.95, 1.1]], R:[[-1.95, 2.45, .3], [-1.75, 3.2, .9]]}, fist:.27, cell:.15});
 K.at([0, 3.98, .12], [.04, 0, 0], 1.12, () => { // great helm: faceted visor, cross slit, plume
  K.clay(.08, c => { c.ball([0, .2, 0], [.52, .52, .56], {bone:'head', color:plate}); c.limb([0, .1, .05], [0, -.35, .08], .48, .42, {bone:'head', color:plate, k:.2}); c.limb([0, .42, .5], [0, -.42, .62], .1, .1, {bone:'head', color:trim, k:.05}); c.cut([.24, .13, .52], [.2, .045, .2], {rot:[0, .3, .1], pair:true, k:.03}); for (let i = 0; i < 3; i++) c.cut([.2, -.14-i*.12, .52], [.1, .025, .1], {pair:true, k:.02}); }, {mat:MAT.metal});
  K.orb([0, .13, .3], [.42, .1, .2], {color:P.eye, glow:4.5, bone:'head'}); K.orb([0, -.26, .3], [.3, .2, .14], {color:P.hot, glow:1.5, bone:'head'});
  K.hoop([0, .28, 0], .55, [0, 1, 0], {w:.05, h:.09, n:6, seg:24, color:trim, bone:'head', mat:MAT.metal});
  K.pair(s => K.sweep([[s*.5, .25, .05], [s*.85, .6, -.15], [s*.95, 1.15, -.4]], {w:[.22, .24, 0], h:.05, n:4, seg:6, up:[0, 0, 1], color:trim, tip:P.light, tipGlow:.5, bone:'head', mat:MAT.metal}));
  for (let i = 0; i < 9; i++) K.sweep([[0, .68-i*.03, .2-i*.09], [0, 1.25-i*.05, .05-i*.16], [(i%2-.5)*.25, 1.5-i*.09, -.5-i*.17], [(i%2-.5)*.4, 1.05-i*.1, -1.15-i*.12]], {w:[.06, .15, .16, 0], n:4, seg:6, up:[1, 0, 0], color:P.hot, tip:P.light, tipGlow:.9, bone:'head', flex:.1, mat:MAT.fur});
 });
 K.pair((s, n) => { for (let i = 0; i < 3; i++) K.sweep([[s*.8, 3.3-i*.2, .42], [s*(1.45+i*.12), 3.35-i*.24, .05], [s*.9, 3.3-i*.2, -.45]], {w:[.2, .3, .2], h:.06, n:4, seg:8, up:[s*.6, 1, 0], color:i ? plate : trim, bone:'arm'+n, mat:MAT.metal}); });
 // The tower shield dominates the silhouette.
 const heater = [[0, 1.55], [.6, 1.42], [1.18, 1.5], [1.22, .6], [1.05, -.35], [.62, -1.15], [0, -1.75], [-.62, -1.15], [-1.05, -.35], [-1.22, .6], [-1.18, 1.5], [-.6, 1.42]];
 K.at([.72, 2.0, 1.55], [-.04, .16, -.05], 1.08, () => {
  K.slab(heater, {depth:.14, bevel:.84, dome:.2, color:P.body, rim:trim, bone:'armL'});
  K.slab(heater.map(([x, y]) => [x*.8, y*.8]), {depth:.2, bevel:.93, dome:.2, color:mix3(P.body, P.dark, .55), rim:P.hot, rimGlow:1.4, bone:'armL'});
  K.sweep([[0, 1.05, .34], [0, .1, .42], [0, -1.15, .3]], {w:[.17, .13, 0], h:.09, n:4, seg:5, up:[0, 0, 1], color:trim, bone:'armL', mat:MAT.crystal});
  K.sweep([[-.8, .5, .3], [0, .42, .42], [.8, .5, .3]], {w:[0, .15, 0], h:.09, n:4, seg:6, up:[0, 0, 1], color:trim, bone:'armL', mat:MAT.crystal});
  star(K, [0, .42, .46], .42, 'armL');
 });
 const h = [-1.75, 3.25, 1.0], d = v3.norm([-.32, 1, .18]);
 blade(K, v3.add(h, d, .3), v3.add(h, d, 2.9), .24, {bone:'armR', face:[.2, 0, 1]}); hilt(K, v3.add(h, d, .22), d, .55, 'armR');
 return {height:5.5, base:.75, mouth:['head', [0, 3.6, 1]], jaw:.2, pose:(r, s) => { r.turn('armL', -s.roar*.12, -s.lunge*.3, 0); r.turn('armR', s.lunge*1.3-s.windup*.3, 0, 0); }};
}

// ---- Reaper ----------------------------------------------------------------
export function scythe(K) {
 const P = K.pal, cloth = mix3(P.dark, P.body, .35), bone = P.bone;
 K.bone('chest', 'root', [0, 1.4, 0]); K.bone('head', 'chest', [0, 3.1, 0]);
 cloak(K, {top:3.35, low:.35, r0:.62, r1:1.75, open:.5, color:cloth, tip:P.hot});
 K.clay(.14, c => { c.ball([0, 2.5, -.15], [.92, .95, .55], {bone:'chest', color:cloth}); c.limb([0, 2.2, -.1], [0, .5, -.1], .72, .85, {bone:'chest', color:cloth, k:.3}); c.limb([.3, 3.2, -.1], [1.1, 2.95, -.02], .3, .4, {bone:'chest', pair:true, color:cloth, k:.25}); }, {mat:MAT.fur});
 for (let i = 0; i < 5; i++) K.pair(s => K.sweep([[s*.05, 2.75-i*.24, .5], [s*.45, 2.85-i*.24, .42], [s*.68, 2.65-i*.24, .1]], {w:[.05, .065, .03], n:5, seg:5, color:bone, bone:'chest', mat:MAT.metal})); // ribs
 K.at([0, 3.85, .1], [.12, 0, 0], 1.25, () => {
  K.bone('jaw', 'head', [0, -.2, .1]);
  K.clay(.08, c => { // deep cowl with a peaked brow
   c.ball([0, .12, -.08], [.64, .72, .68], {bone:'head', color:cloth}); c.limb([0, .6, .1], [0, .98, -.45], .3, .06, {bone:'head', color:cloth, k:.35}); c.limb([.12, .72, .35], [.58, -.1, .38], .12, .16, {bone:'head', pair:true, color:P.body, k:.16}); c.limb([.58, -.1, .38], [.25, -.68, .3], .16, .18, {bone:'head', pair:true, color:P.body, k:.16});
   c.cut([0, .06, .5], [.44, .56, .62], {k:.08});
  }, {mat:MAT.fur});
  K.clay(.07, c => { // skull lurking in the dark
   c.ball([0, .16, .12], [.36, .36, .38], {bone:'head', color:bone}); c.ball([.2, -.06, .32], [.13, .1, .13], {bone:'head', pair:true, color:bone, k:.1}); c.ball([0, -.17, .38], [.18, .12, .13], {bone:'head', color:bone, k:.1});
   c.cut([.16, .1, .46], [.12, .1, .14], {rot:[0, .2, .25], pair:true, k:.04}); c.cut([0, -.06, .52], [.05, .08, .08], {k:.03});
  }, {mat:MAT.metal});
  K.clay(.08, c => c.limb([.17, -.3, .14], [.05, -.38, .4], .08, .1, {bone:'jaw', pair:true, color:bone}), {mat:MAT.metal});
  for (let i = 0; i < 6; i++) { fang(K, [(i-2.5)*.06, -.24, .48-Math.abs(i-2.5)*.02], .09, .026, 'head', 0); fang(K, [(i-2.5)*.055, -.38, .46-Math.abs(i-2.5)*.02], -.09, .024, 'jaw', 0); }
  K.pair(s => K.orb([s*.155, .1, .4], [.075, .06, .05], {color:P.eye, glow:6, bone:'head'}));
 });
 // Both bony hands grip the shaft; the great blade hooks over the head.
 K.bone('armL', 'chest', [.9, 2.9, 0]); K.bone('armR', 'chest', [-.9, 2.9, 0]);
 const low = [1.35, .55, 1.0], top = [-1.75, 5.2, .75], at = t => mix3(low, top, t);
 K.pair((s, n) => {
  const h = at(s > 0 ? .3 : .62), el = [s*1.75, s > 0 ? 2.1 : 2.35, .35];
  K.clay(.13, c => { c.limb([s*1.05, 2.9, 0], el, .4, .36, {bone:'arm'+n, color:cloth}); c.limb(el, mix3(el, h, .7), .36, .3, {bone:'arm'+n, color:cloth, k:.15}); }, {sym:false, mat:MAT.fur});
  for (let i = 0; i < 4; i++) claw(K, v3.add(h, [s*.1+(i-1.5)*.09, .1, .08]), v3.norm([(i-1.5)*.35, .1, 1]), .3, .05, 'armR', bone);
  K.orb(h, .16, {color:bone, bone:'armR', mat:MAT.metal});
 });
 K.sweep([low, mix3(at(.5), [0, 3, 1.1], .1), top], {w:[.07, .08, .1], n:7, seg:10, color:P.dark, tip:P.body, bone:'armR', mat:MAT.metal});
 K.hoop(at(.965), .13, v3.norm(v3.add(top, low, -1)), {w:.07, n:6, seg:10, color:P.hot, glow:1.2, bone:'armR'});
 K.sweep([[-1.72, 5.05, .78], [-.7, 5.75, .9], [.75, 5.6, 1.0], [1.85, 4.55, 1.05], [2.25, 3.4, 1.0]], {w:[.2, .42, .4, .24, 0], h:[.07, .07, .06, .04, 0], n:4, seg:18, up:[0, 0, 1], color:P.steel, tip:P.hot, tipGlow:1.4, bone:'armR', mat:MAT.crystal});
 K.sweep([[-1.6, 5.0, .8], [-.7, 5.5, .92], [.65, 5.36, 1.02], [1.7, 4.42, 1.07], [2.2, 3.45, 1.02]], {w:[.02, .06, .06, .04, 0], h:.09, n:4, seg:18, up:[0, 0, 1], color:P.hot, glow:2.2, bone:'armR'});
 K.sweep([[-1.78, 5.15, .74], [-2.25, 5.35, .7], [-2.6, 5.1, .65]], {w:[.14, .12, 0], h:.05, n:4, seg:5, up:[0, 0, 1], color:P.steel, bone:'armR', mat:MAT.crystal});
 return {height:5.7, base:.3, mouth:['head', [0, 3.7, .9]], jaw:.55, pose:(r, s) => r.turn('armR', s.lunge*.7, -s.windup*.4+s.lunge*.7, s.windup*.2-s.lunge*.35)};
}

// ---- Wizard archer ---------------------------------------------------------
export function arrow(K) {
 const P = K.pal, robe = [.045, .008, .11], beard = mix3(P.light, [1, 1, 1], .4);
 K.bone('chest', 'root', [0, 1.4, 0]); K.bone('head', 'chest', [0, 3.05, .05]); K.bone('armL', 'chest', [.85, 2.75, .1]); K.bone('armR', 'chest', [-.85, 2.75, .1]); K.bone('bow', 'armL', [1.55, 2.75, 1.5]); K.bone('shot', 'chest', [.3, 2.8, 1]); K.bone('halo', 'root', [0, 3.2, -.8]);
 cloak(K, {top:3.1, low:.35, r0:.6, r1:1.55, open:.35, color:robe, tip:P.hot});
 K.clay(.14, c => { c.ball([0, 2.45, -.05], [.8, .85, .55], {bone:'chest', color:robe}); c.limb([0, 2.1, 0], [0, .4, 0], .66, .8, {bone:'chest', color:robe, k:.3}); c.ball([.75, 2.85, 0], [.42, .36, .4], {bone:'chest', pair:true, color:P.body, k:.2}); }, {mat:MAT.fur});
 K.at([0, 3.55, .15], [.06, 0, 0], 1.2, () => {
  K.clay(.085, c => { c.ball([0, .02, .02], [.4, .44, .4], {bone:'head', color:mix3(P.dark, P.body, .25)}); c.limb([0, .04, .38], [0, -.1, .58], .07, .1, {bone:'head', color:mix3(P.dark, P.body, .5), k:.08}); });
  K.pair(s => { K.orb([s*.17, .07, .385], [.1, .055, .05], {rot:[0, s*.3, s*.3], color:P.eye, glow:5.5, bone:'head'}); K.sweep([[s*.04, .15, .46], [s*.24, .25, .42], [s*.46, .22, .3]], {w:[.05, .07, 0], n:4, seg:4, color:beard, bone:'head', mat:MAT.fur}); K.sweep([[s*.03, -.16, .5], [s*.3, -.2, .52], [s*.58, -.42, .4]], {w:[.08, .09, 0], n:4, seg:5, color:beard, bone:'head', flex:.05, mat:MAT.fur}); });
  locks(K, [{c:[0, -.2, .3], r:[.3, .12], n:11, len:1.15, w:.17, lean:-.15, from:-PI*.98, to:-PI*.02, color:beard, tip:P.hot, tipGlow:.3, curl:-.15}, {c:[0, -.15, .15], r:[.36, .16], n:9, len:.85, w:.17, lean:0, from:-PI, to:0, color:beard, tip:beard, curl:-.1}], {bone:'head', flex:.07});
  // The hat: broad brim, crooked cone, gold band, star charm.
  K.sweep([[0, .22, 0], [0, .27, 0], [0, .33, 0], [0, .62, -.02], [0, 1.15, -.1], [.14, 1.62, -.32], [.42, 1.8, -.62]], {w:[.4, 1.08, .52, .4, .25, .13, 0], n:18, seg:26, up:[0, 0, 1], color:P.body, tip:P.hot, tipGlow:.5, bone:'head', mat:MAT.fur});
  K.hoop([0, .42, 0], .47, [0, 1, 0], {w:.035, h:.09, n:6, seg:20, color:P.gold, bone:'head', mat:MAT.metal}); star(K, [0, .5, .5], .2, 'head'); star(K, [.44, 1.78, -.62], .24, 'head');
 });
 // Bow, string and a comet of an arrow drawn back to the cheek.
 K.at([1.0, 2.75, 1.25], [0, -.72, -.32], 1.12, () => {
  K.pair((s) => {
   K.sweep([[0, s*.1, .35], [0, s*.75, .5], [0, s*1.45, .15], [0, s*1.95, -.35], [0, s*2.25, -.1]], {w:[.09, .13, .1, .07, 0], h:[.1, .08, .06, .05, 0], n:6, seg:14, up:[1, 0, 0], color:P.gold, tip:P.hot, tipGlow:1.6, bone:'bow', mat:MAT.metal});
   K.sweep([[0, s*.55, .52], [0, s*.85, .85], [0, s*1.25, .85]], {w:[.08, .1, 0], h:.04, n:4, seg:5, up:[1, 0, 0], color:P.hot, tipGlow:1, bone:'bow'});
   K.sweep([[0, s*1.95, -.35], [0, 0, -1.05]], {w:.018, n:4, seg:1, color:P.light, glow:2.4, bone:'bow'});
  });
  K.orb([0, 0, .38], [.14, .2, .14], {color:P.hot, glow:2.4, bone:'bow'});
  K.sweep([[0, 0, -1.1], [0, 0, .4], [0, 0, 1.75]], {w:[.045, .05, .06], n:6, seg:3, color:P.light, glow:1.8, bone:'shot'});
  K.sweep([[0, 0, 1.6], [0, 0, 1.85], [0, 0, 2.45]], {w:[.05, .27, 0], h:[.05, .1, 0], n:4, seg:4, up:[1, 0, 0], color:P.light, glow:2.4, tipGlow:3.5, bone:'shot'});
  for (let i = 0; i < 3; i++) K.at([0, 0, 0], [0, 0, i*TAU/3], 1, () => K.sweep([[0, .04, -.6], [0, .24, -.95], [0, .22, -1.35]], {w:[.16, .13, 0], h:.015, n:4, seg:3, up:[1, 0, 0], color:P.hot, glow:1, bone:'shot'}));
 });
 K.pair((s, n) => { const hand = s > 0 ? [1.2, 2.72, 1.55] : [-.05, 2.82, .85], el = s > 0 ? [1.45, 2.35, .7] : [-1.5, 2.75, .7]; K.clay(.13, c => { c.limb([s*.85, 2.8, .05], el, .34, .3, {bone:'arm'+n, color:robe}); c.limb(el, mix3(el, hand, .8), .3, .25, {bone:'arm'+n, color:P.body, k:.15}); c.ball(hand, .19, {bone:'arm'+n, color:P.bone, k:.05}); }, {sym:false, mat:MAT.fur}); });
 // Constellation of waiting arrows behind him.
 for (let i = 0; i < 7; i++) { const a = lerp(.12, PI-.12, i/6), d = [cos(a), sin(a), 0], l = 1.75+.25*(i%2), p = [d[0]*1.05, 3.3+d[1]*.85, -.75]; K.sweep([p, v3.add(p, d, l*.75)], {w:.028, n:4, seg:1, color:P.hot, glow:1.2, bone:'halo'}); K.sweep([v3.add(p, d, l*.7), v3.add(p, d, l*.8), v3.add(p, d, l)], {w:[.03, .14, 0], h:.05, n:4, seg:3, up:[0, 0, 1], color:P.light, glow:1.8, bone:'halo'}); star(K, p, .17, 'halo'); }
 return {height:5.7, base:.35, mouth:['head', [0, 3.3, .9]], jaw:.2, lift:0, pose:(r, s) => { r.turn('halo', 0, 0, Math.sin(s.time*1.4)*.1); r.turn('armL', .38*Math.max(s.roar*.5, s.lunge), 0, 0); r.turn('armR', .3*Math.max(s.roar*.5, s.lunge), 0, 0); r.move('shot', 1.7*s.lunge, .1*s.lunge, 2.2*s.lunge); }};
}

// ---- Horned ones: chained demon, titan, nemesis ----------------------------
function demonHelm(K, {metal, trim, horn, jawed=true}) {
 const P = K.pal;
 K.bone('jaw', 'head', [0, -.22, .05]);
 K.clay(.08, c => {
  c.ball([0, .16, 0], [.52, .5, .54], {bone:'head', color:metal}); c.limb([.3, .02, .3], [.26, -.45, .36], .2, .13, {bone:'head', pair:true, color:metal, k:.12}); c.limb([.05, .16, .56], [.46, .38, .36], .08, .13, {bone:'head', pair:true, color:trim, k:.07}); c.limb([0, .75, .12], [0, .12, .6], .08, .1, {bone:'head', color:trim, k:.06});
  c.cut([.23, .06, .5], [.17, .075, .18], {rot:[0, .4, .42], pair:true, k:.04}); c.cut([0, -.34, .5], [.2, .2, .3], {k:.05});
 }, {mat:MAT.metal});
 K.orb([0, -.2, .28], [.3, .3, .2], {color:P.mouth, glow:1.5, bone:'head'});
 K.pair(s => {
  K.orb([s*.225, .055, .48], [.14, .06, .06], {rot:[0, s*.4, s*.42], color:P.eye, glow:6, bone:'head'});
  for (let i = 0; i < 3; i++) { fang(K, [s*(.05+i*.075), -.14, .56-i*.03], .16-i*.02, .035, 'head'); if (jawed) fang(K, [s*(.06+i*.08), -.46, .52-i*.03], -.17+i*.02, .035, 'jaw'); }
  if (horn) K.sweep([[s*.36, .4, 0], [s*1.0, .62, .05], [s*1.35, 1.2, .25], [s*1.0, 1.85, .55]], {w:[.22, .2, .14, 0], n:9, seg:11, color:P.dark, tip:horn, tipGlow:.8, bone:'head', mat:MAT.metal});
 });
 if (jawed) K.clay(.09, c => c.limb([.24, -.42, .1], [0, -.56, .46], .11, .13, {bone:'jaw', pair:true, color:metal, k:.14}), {mat:MAT.metal});
}
export function chain(K) {
 const P = K.pal, iron = mix3(P.dark, P.body, .55);
 warrior(K, {skin:iron, mat:MAT.metal, wide:1.12, arms:{L:[[1.95, 2.35, .5], [1.6, 2.9, 1.35]], R:[[-1.95, 2.15, .55], [-1.55, 2.2, 1.5]]}, fist:.31, cell:.15});
 K.at([0, 3.92, .2], [.08, 0, 0], 1.25, () => demonHelm(K, {metal:iron, trim:P.hot, horn:P.bone}));
 K.pair((s, n) => { for (const [x, y, z, l] of [[1.05, 3.2, -.05, .8], [1.4, 3.1, .02, .9], [1.62, 2.85, .1, .7]]) K.sweep([[s*x, y, z], [s*(x+.2), y+l*.6, z-.05], [s*(x+.45), y+l, z-.1]], {w:[.2, .13, 0], n:6, seg:4, color:P.dark, tip:P.hot, tipGlow:.8, bone:'arm'+n, mat:MAT.metal}); });
 // Interlocked links: two orbiting loops and a bandolier across the chest.
 const links = (n, at, bone, k, c0) => { for (let i = 0; i < n; i++) { const p = at(i/n), q = at((i+.5)/n), t = v3.norm(v3.add(q, p, -1)), side = v3.norm(v3.cross(t, [.1, 1, .2])), up = v3.cross(side, t), ax = i%2 ? side : up, long = v3.norm(t);
  K.sweep(f => v3.add(v3.add(p, long, cos(f*TAU)*.24*k), v3.cross(ax, long), sin(f*TAU)*.14*k), {w:.055*k, n:5, seg:9, up:ax, color:c0, tip:c0, bone, mat:MAT.metal}); } };
 K.bone('ringA', 'root', [0, 2.3, 0]); K.bone('ringB', 'root', [0, 2.4, 0]);
 links(K.detail(26, 16), f => [cos(f*TAU)*2.35, 2.2+sin(f*TAU)*.75, sin(f*TAU)*2.2], 'ringA', 1.25, mix3(P.hot, P.steel, .5)); links(K.detail(26, 16), f => [cos(f*TAU)*2.2, 2.6-sin(f*TAU)*1.0, sin(f*TAU)*2.05], 'ringB', 1.25, P.steel);
 links(8, f => [lerp(.95, -.8, f), lerp(3.2, 1.6, f), .72-.35*Math.abs(f-.45)], 'chest', 1.1, P.gold);
 return {height:5.6, base:.75, mouth:['head', [0, 3.6, 1]], jaw:.5, pose:(r, s) => { r.turn('ringA', 0, s.time*1.5, 0); r.turn('ringB', 0, -s.time*1.2, 0); r.size('ringA', 1-.18*s.windup+.12*s.roar); r.size('ringB', 1-.18*s.windup+.12*s.roar); }};
}
export function titan(K) {
 const P = K.pal, rock = mix3(P.dark, [.09, .05, .045], .5), craggy = (x, y, z) => .035*sin(x*7+y*3)*sin(y*8-z*4)+.03*sin(z*9+x*5);
 warrior(K, {skin:rock, mat:MAT.rock, wide:1.35, arms:{L:[[2.2, 2.6, .5], [1.95, 3.75, 1.0]], R:[[-2.2, 2.25, .55], [-1.75, 2.35, 1.7]]}, fist:.52, waist:.85, bump:craggy});
 K.at([0, 3.72, .35], [.1, 0, 0], 1.3, () => {
  K.bone('jaw', 'head', [0, -.15, 0]);
  K.clay(.085, c => {
   c.ball([0, .12, 0], [.5, .44, .5], {bone:'head', color:rock}); c.limb([.04, .16, .52], [.44, .3, .32], .1, .15, {bone:'head', pair:true, color:rock, k:.08}); c.ball([.26, -.1, .32], [.18, .14, .2], {bone:'head', pair:true, color:rock, k:.12}); c.ball([0, -.02, .52], [.11, .13, .12], {bone:'head', color:rock, k:.08});
   c.cut([.21, .06, .48], [.14, .07, .16], {rot:[0, .35, .35], pair:true, k:.04}); c.cut([0, -.28, .42], [.26, .11, .3], {k:.05});
  }, {mat:MAT.rock, bump:craggy});
  K.clay(.09, c => { c.limb([.28, -.3, .02], [.1, -.42, .42], .15, .17, {bone:'jaw', pair:true, color:rock, k:.18}); }, {mat:MAT.rock, bump:craggy});
  K.orb([0, -.22, .25], [.3, .16, .24], {color:P.mouth, glow:3.2, bone:'head'});
  K.pair(s => {
   K.orb([s*.21, .055, .46], [.12, .055, .06], {rot:[0, s*.35, s*.35], color:P.eye, glow:6, bone:'head'});
   K.sweep([[s*.34, .32, -.02], [s*.95, .42, .05], [s*1.35, .95, .3], [s*1.1, 1.6, .7]], {w:[.25, .23, .16, 0], n:9, seg:11, color:rock, tip:mix3(P.hot, P.gold, .4), tipGlow:1.1, bone:'head', mat:MAT.metal});
   for (let i = 0; i < 3; i++) fang(K, [s*(.07+i*.08), -.36, .52-i*.04], -.17, .045, 'jaw');
  });
  locks(K, [{c:[0, .4, -.1], r:[.28, .2], n:9, len:.8, w:.2, lean:.25, from:.1, to:PI-.1, color:P.gold, tip:[1, .1, .01], tipGlow:.9, curl:.3}], {bone:'head', flex:.12});
 });
 K.pair((s, n) => { for (let i = 0; i < 4; i++) K.sweep([[s*(1.0+i*.24), 3.25-i*.06, -.25], [s*(1.12+i*.3), 3.75-i*.06, -.35], [s*(1.3+i*.36), 4.1-i*.16, -.5]], {w:[.22, .15, 0], n:5, seg:3, color:rock, tip:P.hot, tipGlow:1.4, bone:'chest', mat:MAT.rock}); });
 return {height:5.2, base:.7, rim:1.25, mouth:['head', [0, 3.5, 1.2]], jaw:.5, pose:(r, s) => { r.turn('armL', s.lunge*1.0+Math.max(0, s.roar)*.15*Math.sin(s.time*14), 0, 0); r.turn('armR', -s.windup*.4, 0, 0); }};
}
export function nemesis(K) {
 const P = K.pal, armour = mix3(P.dark, [.02, .015, .035], .65);
 warrior(K, {skin:armour, mat:MAT.metal, wide:1.02, arms:{L:[[1.8, 2.3, .55], [1.6, 2.85, 1.45]], R:[[-1.8, 2.05, .55], [-1.5, 2.15, 1.55]]}, fist:0, cell:.15});
 K.pair((s, n) => {
  const hand = s > 0 ? [1.6, 2.85, 1.45] : [-1.5, 2.15, 1.55];
  K.orb(hand, [.24, .17, .26], {color:armour, bone:'arm'+n, mat:MAT.metal}); for (let i = 0; i < 5; i++) { const a = (i-2)*.42; claw(K, v3.add(hand, [sin(a)*.18, .02, cos(a)*.18]), v3.norm([sin(a), .15, cos(a)]), .55, .075, 'arm'+n, P.hot); }
  batWing(K, s, n, {root:[.4, 3.0, -.45], span:1.02, lift:.22, skin:mix3(P.dark, P.hot, .45)});
  // Four blade-wings below the leather pair.
  for (let w = 0; w < 2; w++) for (let i = 0; i < 4; i++) { const a = lerp(.05, -.62, i/3)-w*.55, l = 2.3-i*.28-w*.45, d = [s*cos(a), sin(a)], p = [s*.55, 2.35-w*.4, -.7-w*.12]; K.sweep([p, [p[0]+d[0]*l*.5, p[1]+d[1]*l*.5+.22, p[2]-.12], [p[0]+d[0]*l, p[1]+d[1]*l, p[2]-.05]], {w:[.08, .19, 0], h:.05, n:4, seg:5, up:[0, 0, 1], color:armour, tip:P.hot, tipGlow:1, bone:'wing'+n, mat:MAT.metal}); }
  for (let i = 0; i < 2; i++) K.sweep([[s*(1.1+i*.3), 3.15-i*.1, -.05], [s*(1.4+i*.35), 3.6-i*.1, -.1], [s*(1.5+i*.5), 4.05-i*.25, -.05]], {w:[.24, .16, 0], h:[.14, .1, 0], n:5, seg:4, color:armour, tip:P.hot, tipGlow:1, bone:'arm'+n, mat:MAT.metal});
 });
 K.at([0, 3.92, .18], [.06, 0, 0], 1.18, () => {
  demonHelm(K, {metal:armour, trim:P.hot, horn:null});
  for (let i = 0; i < 7; i++) { const s = (i-3)/3, l = 1.7-.55*Math.abs(s); K.sweep([[s*.4, .52-.1*Math.abs(s), 0], [s*.75, .55+l*.55, -.12], [s*(.85+.2*Math.abs(s)), .55+l, .08]], {w:[.13, .1, 0], n:6, seg:6, color:P.dark, tip:P.hot, tipGlow:1.6, bone:'head', mat:MAT.metal}); } // crown of horns
 });
 K.orb([0, 2.68, .6], [.2, .26, .12], {color:P.hot, glow:3.5, bone:'chest'}); K.hoop([0, 2.68, .56], .3, [0, .1, 1], {ry:.38, w:.05, n:5, seg:16, color:P.gold, bone:'chest', mat:MAT.metal});
 cloak(K, {top:2.0, low:.3, r0:.6, r1:1.25, open:.4, color:armour, tip:P.hot, tear:.5});
 return {height:5.7, base:.35, rim:1.7, mouth:['head', [0, 3.6, 1]], jaw:.5, flap:.24, beat:4.5};
}

// ---- Star hunter -----------------------------------------------------------
export function orion(K) {
 const P = K.pal, night = P.dark.map(x => x*.3), line = P.light;
 const J = {L:[[1.8, 2.9, .7], [1.75, 3.5, 1.55]], R:[[-1.75, 2.95, -.05], [-.75, 3.25, .55]]};
 warrior(K, {skin:night, arms:J, wide:.98, fist:.2, cell:.14, waist:.52});
 K.clay(.14, c => { c.limb([.32, 1.2, 0], [.75, .6, .35], .36, .24, {bone:'root', pair:true, color:night}); c.limb([.75, .6, .35], [.8, .05, 0], .22, .14, {bone:'root', pair:true, color:night}); });
 K.at([0, 3.95, .1], [0, -.3, 0], 1.1, () => { // winged hunter's helm over a stern face
  K.clay(.085, c => { c.ball([0, .1, 0], [.4, .46, .44], {bone:'head', color:night}); c.limb([0, -.1, .15], [0, -.3, .26], .28, .16, {bone:'head', color:night, k:.15}); c.limb([.04, .16, .42], [.3, .24, .32], .05, .08, {bone:'head', pair:true, color:P.hot, k:.06}); c.limb([0, .14, .42], [0, -.04, .5], .05, .07, {bone:'head', color:night, k:.06}); });
  K.pair(s => { K.orb([s*.16, .09, .4], [.09, .04, .04], {rot:[0, s*.3, s*.2], color:P.eye, glow:5.5, bone:'head'}); for (let i = 0; i < 4; i++) K.sweep([[s*.38, .25-i*.06, .05], [s*(.62+i*.05), .55-i*.12, -.15], [s*(.8+i*.08), 1.1-i*.26, -.35]], {w:[.06, .13, 0], h:.03, n:4, seg:5, up:[0, 0, 1], color:P.body, tip:P.light, tipGlow:.7, bone:'head'}); });
  K.sweep([[0, .42, .4], [0, .74, .1], [0, .6, -.35]], {w:[.04, .1, .04], h:[.05, .22, .05], n:6, seg:7, up:[0, 1, 0], color:P.hot, glow:.5, bone:'head'});
 });
 // Constellation: bright joints, thin lines, the famous three-star belt.
 const pts = {a:[1.18, 3.0, .5], b:[-1.18, 3.0, .5], c:[.42, 1.62, .66], d:[0, 1.55, .74], e:[-.42, 1.48, .66], f:[.8, .55, .62], g:[-.8, .55, .62], h:[0, 2.9, .68]};
 for (const [x, y] of ['ah', 'hb', 'ac', 'be', 'cd', 'de', 'cf', 'eg']) K.sweep([pts[x], pts[y]], {w:.022, n:4, seg:1, color:line, glow:1.8, bone:'chest'});
 for (const [k, p] of Object.entries(pts)) star(K, p, 'cde'.includes(k) ? .36 : k === 'a' || k === 'g' ? .42 : .3, 'chest');
 K.pair((s, n) => { const [el, hand] = J[n], sh = [s*1.18, 2.95, .45], e = v3.add(el, [0, 0, .32]), h = v3.add(hand, [0, 0, .28]); K.sweep([sh, e], {w:.022, n:4, seg:1, color:line, glow:1.8, bone:'arm'+n}); K.sweep([e, h], {w:.022, n:4, seg:1, color:line, glow:1.8, bone:'arm'+n}); star(K, e, .28, 'arm'+n); });
 K.at([1.45, 3.45, 1.45], [0, -.62, -.18], 1.1, () => { // bow of light, arrow drawn
  K.pair(s => { K.sweep([[0, s*.05, .42], [0, s*.95, .32], [0, s*1.85, -.42], [0, s*2.1, -.25]], {w:[.09, .1, .06, 0], n:6, seg:14, up:[1, 0, 0], color:P.body, tip:P.light, tipGlow:1.8, bone:'armL', mat:MAT.metal}); K.sweep([[0, s*1.85, -.42], [0, 0, -1.7]], {w:.016, n:4, seg:1, color:line, glow:2.4, bone:'armL'}); star(K, [0, s*1.9, -.4], .22, 'armL', {rot:[0, .6, 0]}); });
  K.sweep([[0, 0, -1.7], [0, 0, 1.0]], {w:.04, n:5, seg:2, color:line, glow:2.2, bone:'armL'}); K.sweep([[0, 0, .9], [0, 0, 1.1], [0, 0, 1.65]], {w:[.05, .15, 0], h:[.04, .07, 0], n:4, seg:4, up:[1, 0, 0], color:P.light, glow:3, bone:'armL'});
 });
 return {height:5.4, base:.1, rim:1.25, mouth:['head', [0, 3.7, .9]], jaw:.2, lift:0};
}

// ---- Meteor ----------------------------------------------------------------
export function meteor(K) {
 const P = K.pal, rock = [.13, .045, .03], craggy = (x, y, z) => .05*sin(x*5+y*3)*sin(y*6-z*4)+.04*sin(z*8+x*6);
 K.bone('head', 'root', [0, 2.2, .3]); K.bone('jaw', 'head', [0, 1.9, .2]);
 K.clay(.13, c => {
  c.ball([0, 2.35, .35], [1.35, 1.25, 1.3], {bone:'head', color:rock}); c.limb([.12, 2.75, 1.5], [1.0, 3.1, 1.05], .16, .27, {bone:'head', pair:true, color:rock, k:.12}); c.ball([.72, 1.95, 1.18], [.36, .26, .3], {bone:'head', pair:true, color:rock, k:.15});
  c.cut([.52, 2.45, 1.52], [.34, .16, .34], {rot:[0, .4, .42], pair:true, k:.06}); c.cut([0, 1.55, 1.3], [.78, .32, .7], {k:.08}); c.cut([1.15, 2.9, .2], [.3, .3, .3], {pair:true, k:.08}); c.cut([.4, 3.5, .5], [.28, .2, .28], {k:.08});
 }, {mat:MAT.rock, bump:craggy, sym:false});
 K.clay(.14, c => c.ball([0, 1.32, .55], [.95, .42, .95], {bone:'jaw', color:rock}), {mat:MAT.rock, bump:craggy, sym:false});
 K.orb([0, 1.65, .75], [.85, .4, .7], {color:P.mouth, glow:3, bone:'head'});
 K.pair(s => { K.orb([s*.54, 2.43, 1.4], [.27, .12, .1], {rot:[0, s*.4, s*.42], color:P.eye, glow:6, bone:'head'}); for (let i = 0; i < 3; i++) { fang(K, [s*(.14+i*.24), 1.84, 1.55-i*.13], .34, .12, 'head', 0); fang(K, [s*(.02+i*.24), 1.5, 1.42-i*.12], -.3, .11, 'jaw', 0); } });
 // Fire torn backwards off the rock: three shells of long tongues.
 K.at([0, 2.4, .1], [.5, 0, 0], 1, () => locks(K, [
  {c:[0, 0, .1], r:[1.2, 1.15], n:19, len:1.5, w:.42, lean:.75, color:[1, .5, .08], tip:[1, .09, .01], tipGlow:.9, curl:.12, wave:.2},
  {c:[0, 0, -.5], r:[1.0, .95], n:16, len:2.5, w:.48, lean:1.0, color:[1, .16, .01], tip:[1, .55, .1], tipGlow:.9, curl:.1, wave:.18},
  {c:[0, 0, -.9], r:[.5, .5], n:9, len:3.4, w:.45, lean:1.25, color:[.8, .06, .01], tip:[1, .25, .02], tipGlow:.9, curl:.05, wave:.12}
 ], {bone:0, flex:.2}));
 K.bone('ringA', 'root', [0, 2.2, 0]);
 for (let i = 0; i < 7; i++) { const a = i/7*TAU, r = 2.2+.4*rnd(i), k = .16+.16*rnd(i+4); K.at([cos(a)*r, 1.7+1.3*rnd(i+2), sin(a)*r], [i, i*2, 0], k, () => K.slab(ngon(6, 1, 0, .8), {depth:.5, bevel:.6, dome:.3, color:rock, rim:P.hot, rimGlow:.8, bone:'ringA', mat:MAT.crystal})); }
 return {height:5.2, base:.25, rim:1.4, mouth:['head', [0, 1.7, 1.8]], jaw:.42, lift:.08, pose:(r, s) => r.turn('ringA', 0, s.time*1.8, 0)};
}

// ---- Oracle eye ------------------------------------------------------------
export function eye(K) {
 const P = K.pal, lid = mix3(P.dark, P.body, .6), C = [0, 3.0, 0];
 K.bone('head', 'root', C); K.bone('jaw', 'root', C); K.bone('ringA', 'root', C); K.bone('ringB', 'root', C); K.bone('ringC', 'root', C); K.bone('lids', 'root', C);
 K.orb(C, 1.3, {n:26, color:mix3(P.light, P.body, .35), bone:'head'});
 const on = (a, r) => { const z = Math.sqrt(1.34*1.34-r*r); return [cos(a)*r, 3+sin(a)*r, z]; };
 for (let i = 0; i < 28; i++) { const a = i/28*TAU, k = i%2; K.sweep([on(a, .24), on(a, .5), on(a, k ? .76 : .68)], {w:[.02, .06, .03], h:.015, n:4, seg:3, up:[0, 0, 1], color:k ? P.hot : P.body, glow:k ? 2.2 : 1.1, tipGlow:.7, bone:'head'}); }
 K.sheet((u, v) => { const p = on(u*TAU, .05+v*.74); p[2] -= .02; return p; }, 30, 4, {color:P.hot, tip:P.dark, glow:.8, bone:'head'});
 K.hoop([0, 3, 1.08], .78, [0, 0, 1], {w:.045, n:5, seg:30, color:P.dark, bone:'head'}); K.hoop([0, 3, 1.3], .27, [0, 0, 1], {w:.025, n:4, seg:20, color:P.light, glow:3, bone:'head'});
 K.orb([0, 3, 1.25], [.12, .26, .12], {color:[.01, .0, .03], bone:'head'}); star(K, [.17, 3.22, 1.36], .13, 'head');
 for (let i = 0; i < 9; i++) { const a = rnd(i)*TAU, b = a+.25; K.sweep([on(a, 1.28), on(a+.12, 1.08), on(b, .9)], {w:[.03, .018, 0], h:.012, n:4, seg:4, up:[0, 0, 1], color:P.hot, bone:'head'}); }
 // Lids wrap the whole ball and leave an almond opening; lashes finish the outline.
 for (const [s, bone, open] of [[1, 'lids', .56], [-1, 'jaw', .44]]) {
  const slit = a => Math.abs(a) < 1.05 ? open*Math.pow(cos(a/1.05*PI/2), .8) : 0, skin = (a, f, r) => [sin(a)*r*cos(f), 3+s*sin(f)*r, cos(a)*r*cos(f)];
  K.sheet((u, v) => { const a = lerp(-PI, PI, u); return skin(a, lerp(slit(a), PI/2, v), 1.42+.05*sin(v*PI)); }, 46, 7, {color:lid, tip:P.dark, bone, mat:MAT.scale});
  K.sweep(t => { const a = lerp(-1.2, 1.2, t); return skin(a, slit(a), 1.44); }, {w:[.05, .1, .13, .1, .05], n:6, seg:20, up:[0, 0, 1], color:P.dark, tip:P.dark, bone, mat:MAT.metal});
  const n = s > 0 ? 9 : 6;
  for (let i = 0; i <= n; i++) { const a = lerp(-.98, .98, i/n), p = skin(a, slit(a)+.04, 1.48), l = (s > 0 ? 1.15 : .55)*(1-.3*Math.abs(a)), d = v3.norm([sin(a)*1.1, s*.9, cos(a)*.75]); K.sweep([p, v3.add(v3.add(p, d, l*.5), [0, -s*.1, .1]), v3.add(v3.add(p, d, l), [0, s*.22, 0])], {w:[.12, .1, 0], h:.07, n:5, seg:5, color:P.dark, tip:P.hot, tipGlow:1.3, bone}); }
 }
 // Armillary rings with rune plates.
 for (const [bone, r, ax] of [['ringA', 1.95, [.35, 1, .15]], ['ringB', 2.25, [-.5, .75, .3]], ['ringC', 2.55, [.1, .25, 1]]]) {
  const x = v3.norm(v3.cross([.3, .2, .9], ax)), n = v3.norm(ax), y = v3.cross(n, x);
  K.hoop(C, r, ax, {w:.05, h:.11, n:4, seg:48, color:P.gold, bone, mat:MAT.metal});
  for (let i = 0; i < 6; i++) { const a = i/6*TAU, d = v3.add(v3.add([0, 0, 0], x, cos(a)), y, sin(a)); K.sweep([v3.add(C, d, r-.17), v3.add(C, d, r), v3.add(C, d, r+.24)], {w:[0, .13, 0], h:.06, n:4, seg:4, up:n, color:P.hot, glow:1.4, bone}); }
 }
 for (let i = 0; i < 5; i++) { const a = i/5*TAU; K.sweep(t => { const f = a+t*3.4, r = (1-t)*.75*(1-.25*sin(t*PI)); return [cos(f)*r, 2.0-t*1.9, sin(f)*r]; }, {w:[.26, .17, .1, .05], n:6, seg:12, color:lid, tip:P.hot, tipGlow:.8, bone:0, flex:.08}); }
 return {height:5.3, base:.12, mouth:['head', [0, 3, 1.5]], jaw:0, lift:0, pose:(r, s) => {
  r.turn('ringA', s.time*.9, s.time*.5, 0); r.turn('ringB', 0, s.time*-.8, s.time*.5); r.turn('ringC', 0, 0, s.time*.7);
  const open = s.roar*.12-s.windup*.4; r.turn('lids', -open, 0, 0); r.turn('jaw', -.1+open*.7, 0, 0); r.turn('head', .08, 0, 0);
 }};
}

// ---- Pattern and Unknown ---------------------------------------------------
const mask = [[0, 1.25], [.42, 1.0], [.85, 1.02], [.95, .35], [.72, -.35], [.35, -.95], [0, -1.35], [-.35, -.95], [-.72, -.35], [-.95, .35], [-.85, 1.02], [-.42, 1.0]];
export function pattern(K) {
 const P = K.pal, violet = [.46, .28, .95], gold = [1, .66, .34], pearl = [.98, .88, .96], deep = P.dark, C = [0, 3, 0];
 for (const n of ['ringA', 'ringB', 'ringC', 'ringD']) K.bone(n, 'root', C);
 K.bone('head', 'root', C); K.bone('jaw', 'head', [0, 2.35, .4]);
 // Nested hexagons counter-rotate behind a calm mother-of-pearl mask.
 const hexRing = (r, bone, z, w, color, glow) => { for (let i = 0; i < 6; i++) { const a = i/6*TAU, b = (i+1)/6*TAU, p = [cos(a)*r, 3+sin(a)*r, z], q = [cos(b)*r, 3+sin(b)*r, z]; K.sweep([p, mix3(p, q, .5), q], {w:[w*.7, w, w*.7], h:.07, n:4, seg:2, up:[0, 0, 1], color, glow, bone, mat:MAT.metal}); K.at(p, [0, 0, a], 1, () => K.slab(ngon(6, w*1.9), {depth:.12, bevel:.7, dome:.05, color:deep, rim:gold, rimGlow:1.1, bone})); } };
 hexRing(2.55, 'ringA', -.35, .11, gold, 0); hexRing(2.02, 'ringB', -.15, .12, violet, .15); hexRing(1.5, 'ringC', .0, .1, gold, 0);
 for (let i = 0; i < 6; i++) { // interlocking petals: each hexagon links its neighbours
  const a = i/6*TAU+PI/6, c = [cos(a)*1.2, 3+sin(a)*1.2, -.3];
  for (let j = 0; j < 6; j++) { const u = j/6*TAU+a, v = (j+1)/6*TAU+a, z = c[2]+(j%2 ? .08 : -.08); K.sweep([[c[0]+cos(u)*1.1, c[1]+sin(u)*1.1, z], [c[0]+cos(v)*1.1, c[1]+sin(v)*1.1, -z-.6]], {w:.06, h:.05, n:4, seg:1, up:[0, 0, 1], color:violet, tip:gold, glow:.5, bone:'ringD'}); }
  const o = [cos(a)*2.62, 3+sin(a)*2.62, .1]; K.at(o, [0, 0, a], 1, () => K.slab(ngon(6, .42), {depth:.14, bevel:.72, dome:.12, color:mix3(violet, deep, .3), rim:gold, rimGlow:.8, bone:'ringA', mat:MAT.crystal})); star(K, [o[0], o[1], .4], .2, 'ringA');
 }
 K.at([0, 3.0, .35], [0, 0, 0], .98, () => guardianMask(K, {face:pearl, inner:mix3(violet, deep, .2), rim:gold}));
 K.sweep([[0, 1.75, 0], [0, 1.0, 0], [0, .1, 0]], {w:[.3, .14, .35], n:6, seg:8, color:violet, tip:gold, tipGlow:.8, bone:0, mat:MAT.crystal});
 return {height:5.7, base:.1, shift:.45, tone:{rim:[1, .66, .52], light:[.82, .70, 1]}, mouth:['head', [0, 2.5, 1]], jaw:.35, lift:0, pose:(r, s) => { const w = s.time*.6; r.turn('ringA', 0, 0, w*.6); r.turn('ringB', 0, s.roar*.5, -w); r.turn('ringC', 0, 0, w*1.4); r.turn('ringD', 0, 0, -w*.5); r.size('ringA', 1+.08*s.roar-.12*s.windup); r.size('ringB', 1-.1*s.roar); }};
}
// Carved face shared by the Pattern (serene) and the Unknown (splintered grin).
function guardianMask(K, {face, inner, rim}) {
 const P = K.pal, m = MAT.crystal;
 K.slab(mask, {depth:.2, bevel:.86, dome:.32, color:face, rim, rimGlow:.3, bone:'head', mat:m});
 K.pair(s => {
  K.sweep([[s*.12, .12, .5], [s*.42, .34, .46], [s*.78, .5, .3]], {w:[.05, .12, .03], h:.09, n:4, seg:5, up:[0, 0, 1], color:inner, bone:'head', mat:m}); // brow
  K.sweep([[s*.14, .0, .5], [s*.4, .1, .5], [s*.66, .26, .38]], {w:[0, .11, 0], h:.05, n:4, seg:6, up:[0, 0, 1], color:P.eye, glow:5, bone:'head'});
  K.sweep([[s*.68, .1, .32], [s*.56, -.35, .32], [s*.3, -.75, .3]], {w:[.02, .1, .02], h:.07, n:4, seg:5, up:[0, 0, 1], color:inner, bone:'head', mat:m});
  for (let i = 0; i < 3; i++) K.sweep([[s*(.62+i*.12), .95-i*.3, 0], [s*(.95+i*.2), 1.4-i*.32, -.1], [s*(1.05+i*.3), 2.0-i*.55, -.2]], {w:[.17, .15, 0], h:.09, n:4, seg:4, up:[0, 0, 1], color:inner, tip:rim, tipGlow:.9, bone:'head', mat:m});
 });
 K.sweep([[0, .35, .52], [0, -.05, .66], [0, -.22, .56]], {w:[.05, .1, .12], h:.1, n:4, seg:4, up:[0, 0, 1], color:face, bone:'head', mat:m});
 K.at([0, .72, .42], [0, 0, PI/6], 1, () => K.slab(ngon(6, .2), {depth:.1, bevel:.6, color:P.eye, rim, glow:3, rimGlow:1, bone:'head', mat:0}));
 K.sweep([[-.2, -.52, .46], [0, -.56, .5], [.2, -.52, .46]], {w:[0, .05, 0], h:.05, n:4, seg:4, up:[0, 0, 1], color:P.eye, glow:2.4, bone:'jaw'});
}
// Nothing, wearing a cloak. Where a face should be there is a black hole, and it is never in one
// place only: paler and smaller, the same figure stands behind itself on both sides.
export function unknown(K) {
 // Painted black at this strength, a surface keeps only a thread of rim light and never shows a form inside.
 const NIL = [.003, .002, .008], VEIL = .72, HEM = [.055, .045, .13], RING = [1, .97, 1], GLOW = K.pal.light;
 const hole = (p, k, bone, detail=1) => K.at(p, [0, 0, 0], k, () => {
  K.orb([0, 0, 0], .56, {color:NIL, glow:1, bone, n:16});
  // Light bent over the top, then the thin bright plate that crosses in front.
  K.sheet((u, v) => { const a = u*TAU, r = .565+v*(.17+.06*sin(a)); return [cos(a)*r, sin(a)*r, .06-v*.05]; }, 44, 2, {color:RING, tip:GLOW, glow:2.8, tipGlow:.3, bone});
  if (detail) K.at([0, 0, 0], [-1.36, .17, 0], 1, () => K.sheet((u, v) => { const a = u*TAU, r = .74+v*.72; return [cos(a)*r, sin(a)*r, 0]; }, 52, 3, {color:RING, tip:mix3(GLOW, HEM, .4), glow:2.8, tipGlow:.5, bone}));
 });
 const robe = (p, k, bone, wide, low=.1) => K.at(p, [0, 0, 0], k, () => K.sheet((u, v) => {
  const a = u*TAU, r = curve([.13, .62, .74, .86, 1, wide], v)*(1+.075*sin(u*TAU*9)*v), tear = .9*(.5+.5*sin(u*61)*cos(u*23))*smooth(.62, 1, v);
  return [sin(a)*r*1.12, lerp(3.62, low, v**1.25)+tear, cos(a)*r*.8];
 }, 54, 12, {color:NIL, tip:HEM, glow:VEIL, tipGlow:.72, bone, flex:.12, mat:MAT.fur, edge:(u, v) => smooth(.86, 1, v)}));
 K.bone('chest', 'root', [0, 1.4, 0]); K.bone('head', 'chest', [0, 4.1, .1]); K.bone('armL', 'chest', [.6, 3.0, 0]); K.bone('armR', 'chest', [-.6, 3.0, 0]);
 for (const n of ['echoL', 'echoR', 'farL', 'farR']) K.bone(n, 'root', [0, 0, 0]);
 K.pair((s, n) => { for (const [bone, x, y, z, k] of [['echo'+n, 1.62, .8, -1.1, .74], ['far'+n, 2.75, 1.35, -1.9, .5]]) { robe([s*x, y, z], k, bone, 1.2); hole([s*x, y+4.1*k, z+.08], k*.94, bone, 0); } });
 robe([0, 0, 0], 1, 'chest', 1.45);
 // Arms held open: long sleeves, longer fingers.
 K.pair((s, n) => {
  const wr = [s*2.0, 2.35, 1.0];
  K.sweep([[s*.5, 3.08, 0], [s*1.3, 2.35, .4], wr], {w:[.26, .3, .3], h:[.24, .34, .42], n:10, seg:10, color:NIL, tip:HEM, glow:VEIL, bone:'arm'+n});
  K.orb(wr, [.29, .4, .29], {color:NIL, glow:1, bone:'arm'+n});
  for (let i = 0; i < 5; i++) { const a = (i-2)*.36; claw(K, v3.add(wr, [(i-2)*.1, .16, .08]), v3.norm([sin(a)+s*.3, 1.1-.1*Math.abs(i-2), .3]), 1.02-.14*Math.abs(i-2), .062, 'arm'+n, mix3(HEM, GLOW, .45)); }
 });
 hole([0, 4.14, .12], 1.14, 'head');
 return {height:5.4, base:.3, rim:1.5, vein:0, tone:{dark:[.01, .008, .03], rim:[.46, .42, .86], light:[.86, .83, 1]}, mouth:['head', [0, 4.14, .5]], lift:.05, pose:(r, s) => {
  for (const [n, k, far] of [['L', 1, 0], ['R', -1, 0], ['L', 1, 1], ['R', -1, 1]]) { const b = (far ? 'far' : 'echo')+n, out = s.roar*(far ? .55 : .3)-s.windup*(far ? .9 : .5); r.move(b, k*out+sin(s.time*.9+far*2+k)*.07, sin(s.time*1.3+far+k)*.09, 0); }
  r.size('head', 1-.18*s.windup+.16*s.roar); r.turn('armL', 0, 0, .2*s.roar); r.turn('armR', 0, 0, -.2*s.roar);
 }};
}
