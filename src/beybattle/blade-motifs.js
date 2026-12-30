// What each battle top looks like: finishes, the four role silhouettes and one sculpt per motif.
import * as T from 'three';
import {bolts, blade, circle, facing, feather, gem, lerp, panel, polygon, ridge, round, seeded, slab, style, tinted} from './blade-sculpt.js';
import {CRESTS, crestShapes} from './blade-crests.js';

const METALS = {steel:['#d3dae2', .28], gold:['#ffc85a', .27], copper:['#e08a52', .3], gun:['#6b7686', .28], blue:['#8fb2e8', .24], pearl:['#f1ece2', .3], violet:['#9a86d8', .26], night:['#565272', .34]};
// id: [second plastic colour, contact metal, trim metal, crest plate colour, crest metal, lit colour]. Missing values follow the blade.
const TRIM = [
 ['#15161c', 'steel', 'steel'], ['#16264e', 'steel', 'gold', '#1a2c60'], ['#e9eef6', 'steel', 'steel'], ['#8c0b16', 'gold', 'gold'], ['#eef1f6', 'steel', 'gold'],
 ['#1b1626', 'gun', 'steel'], ['#f2f5fa', 'steel', 'gold', '', 'steel'], ['#0b2a4a', 'steel', 'steel', '#0a3550'], ['#8a2410', 'gold', 'gold', '#8a1c10'], ['#f0fff6', 'steel', 'gold'],
 ['#8a9cf0', 'pearl', 'gold', '#4356c8', 'steel'], ['#2a1f7a', 'steel', 'gold'], ['#f0dcb4', 'copper', 'steel'], ['#3b1a66', 'steel', 'gold', '#3b1a66'], ['#e8d5ad', 'copper', 'gold', '#4a2208'],
 ['#0c5a5a', 'gold', 'gold'], ['#2f6fe0', 'steel', 'gold', '#1d4fb8'], ['#f7b030', 'gold', 'gold'], ['#2f86b5', 'steel', 'steel', '#12608c'], ['#5a2a98', 'gold', 'gold', '#4b1f86'],
 ['#3a1c66', 'gun', 'violet'], ['#1d356e', 'steel', 'steel', '#16357e'], ['#f4f7fc', 'steel', 'steel', '', '', '#ff2436'], ['#2b2320', 'copper', 'gold', '#7a1c08', '', '#ff8a2a'], ['#0e4a4a', 'gold', 'gold', '#0b4d3c'],
 ['#f0e4ff', 'gold', 'gold'], ['#2c1d55', 'violet', 'steel'], ['#11201f', 'gun', 'steel'], ['#5a1a08', 'copper', 'copper'], ['#0d5a86', 'blue', 'steel'],
 ['#2c0a12', 'steel', 'gold'], ['#f6efe0', 'gold', 'gold', '#43278c', '', '#a06bff'], ['#07060c', 'night', 'night', '#010103', 'pearl', '#ece7ff'], ['#30343d', 'gun', 'steel', '#0c0e12', 'steel', '#c8ff24']
];
const GLOWING = new Set([5, 20, 23, 26, 27, 28, 29, 31, 32, 33]); // blades whose seams are lit
const PEARL = new Set(['pegasus', 'unicorn', 'orion', 'eye', 'pattern']); // plastics with a colour-shifting coat
export function palette(cfg) {
 const [second, contact, trim, plate, crest, light] = TRIM[cfg.id] || TRIM[0], metal = k => style('hard', METALS[k][0], .86, METALS[k][1]), lit = GLOWING.has(cfg.id);
 const pearl = PEARL.has(cfg.motif) ? .3 : 0, matte = cfg.motif === 'unknown', coat = matte ? 'hard' : 'shell', main = style(coat, cfg.color, matte ? 0 : .38, matte ? .8 : .24, pearl), // nothing shines on nothing
   hsl = main.c.getHSL({});
 // Near-black plastics need a little body colour or they vanish against the stadium floor.
 if (hsl.l < .035 && !matte) main.c.lerp(new T.Color(cfg.accent), cfg.motif === 'tar' ? .03 : .09);
 return {
  main, rim:hsl.l > .6 ? tinted(main, cfg.accent, .6) : main, second:style(coat, second, matte ? 0 : .25, matte ? .8 : .28, pearl), accent:style('shell', cfg.accent, .3, .22), plate:tinted(style('shell', plate || cfg.color, .2, .3), '#05070c', plate ? .3 : .6),
  metal:metal(contact), trim:metal(trim), crest:metal(crest || trim), dark:style('hard', '#39414e', .7, .42), black:style('hard', '#14171d', 0, .55), bone:style('hard', '#f3e6c8', 0, .34), tooth:style('hard', '#f2f8fb', .1, .25),
  glow:style('hard', light || cfg.accent, 0, .4, lit ? 1.9 : .7), lit
 };
}

// Slope away from the hub: high shoulder, low rim.
const fall = k => (x, z) => 1.4*k*(.8-Math.hypot(x, z));

// ---------------------------------------------------------------- roles: the silhouette kids learn to read
export const Y = .5;      // underside of the contact frame
const TOP = Y+.13;  // top of the frame, where the sculpted plates stand
function deckRibs(L, P, count, r0, r1, y=TOP-.05) { // exposed machinery between the wings
 L.repeat(count, () => L.sweep([[r0, 0, y, .016, .05], [r1, 0, y, .016, .045]], [[-1, 0], [-1, 1, P.dark], [1, 1, P.dark], [1, 0, P.dark]], {steps:1}));
}
export const ROLE = {
 // Few big saw-tooth hooks with a steep smash face on the leading side.
 attack(L, P, n) {
  slab(L, L.trace([[.76, -.47, 1], [1.05, -.44, 1], [1.07, -.3], [1.0, -.1], [.88, .08, 1], [.8, .1, 1], [.76, .3]], n), [Y, TOP], P.metal, P.second);
  deckRibs(L, P, 24, .5, .72);
 },
 // A closed, heavy wall of armour with shallow scallops and a stepped second wall.
 defense(L, P, n) {
  const m = n*2;
  slab(L, L.trace([[.99, -.5, 1], [1.055, -.47, 1], [1.065, 0], [1.055, .47, 1]], m), [Y-.05, TOP], P.metal, P.dark);
  slab(L, L.trace([[.9, -.5, 1], [.96, -.44, 1], [.965, 0], [.96, .44, 1]], m), [Y+.05, TOP+.05], P.second, P.second, {lip:.05});
  deckRibs(L, P, 36, .5, .86, TOP+.012);
 },
 // A smooth open flywheel: thin wide ring, light hub, daylight between the spokes.
 stamina(L, P, n) {
  const c = Math.round(104*L.q);
  L.loft([circle(1.07, c), circle(.86, c)], [[.02, Y], [0, Y+.02, P.metal], [0, Y+.06, P.metal], [.018, Y+.08, P.metal], [.05, Y+.08, P.metal], [.056, Y+.06, P.dark], [.066, Y+.06, P.dark], [.07, Y+.1, P.rim], [.085, Y+.13, P.rim, {smooth:1}], [.1, Y+.135, P.rim, {smooth:1}]], {cap:P.rim});
  L.repeat(n*4, () => L.loft([L.trace([[.915, -.1/4, 1], [.915, .1/4, 1], [1.02, .1/4, 1], [1.02, -.1/4, 1]])], [[0, Y+.1], [0, Y+.145, P.trim], [.008, Y+.152, P.trim]], {cap:P.trim}), .125);
  slab(L, L.trace([[.6, -.5, 1], [.64, -.4], [.64, .4], [.6, .5, 1]], n), [Y-.02, TOP], P.metal, P.dark, {lip:.02});
  L.repeat(n, () => L.sweep([[.5, .12, Y, .15, .13], [.72, .04, Y, .09, .12], [.93, -.04, Y, .12, .08]], ridge(P.metal, P.metal, P.dark), {steps:8}));
  deckRibs(L, P, n*8, .48, .56);
 },
 // Big hook, small shield, big hook: attack and defense taking turns.
 balance(L, P, n) {
  slab(L, L.trace([[.86, -.48, 1], [1.05, -.45, 1], [1.065, -.3], [.99, -.08], [.92, .02, 1], [.92, .06, 1], [1.0, .09, 1], [1.02, .26], [.99, .43, 1]], n), [Y-.02, TOP], P.metal, P.second);
  deckRibs(L, P, 32, .5, .82);
 }
};

// ---------------------------------------------------------------- motifs: what each blade is
export const MOTIF = {
 dragon(L, P, n, role) { // bat wing: scalloped membrane, finger bones, chrome talon
  const y = TOP-(role === 'stamina' ? .03 : 0), R = role === 'stamina' ? .98 : 1.07;
  L.repeat(n, () => {
   panel(L, [L.trace([[.44, -.36, 1], [.74, -.42], [R-.04, -.42, 1], [R, -.28], [R, -.14, 1], [R-.14, -.04], [R-.06, .1, 1], [R-.24, .18], [R-.17, .32, 1], [.66, .36], [.44, .42, 1]])], [y-.015, y+.14], P.main, P.main, {lip:.02, warp:fall(.2)});
   for (const [r, u, k] of [[R, -.13, .02], [R-.07, .1, 0], [R-.18, .315, -.02]]) L.sweep([[.46, -.22+k, y+.12, .036, .11], [lerp(.46, r, .5), lerp(-.3, u, .5), y+.09, .036, .1], [r, u, y+.02, .01, .06]], ridge(P.trim), {steps:9});
   L.sweep([[.62, -.14, y+.05, .07, .12], [.8, -.27, y+.04, .1, .17], [.98, -.39, y, .075, .16], [1.09, -.54, y-.05, .006, .05]], ridge(P.metal, P.metal, P.trim), {steps:12});
   for (let j = 0; j < 3; j++) L.sweep([[.5+j*.13, .02+j*.07, y+.12-j*.03, .035, .05], [.55+j*.13, .07+j*.07, y+.12-j*.03, .04, .075], [.63+j*.13, .15+j*.07, y+.1-j*.03, .004, .03]], ridge(P.second), {steps:4});
  });
 },
 sword(L, P, n) { // straight swords laid across the hub, points past the rim, over serrated wings
  const w = n === 2 ? 1 : 1.5, wing = (r, st) => panel(L, [L.trace([[r, -.14*w, 1], [1.0, -.17*w, 1], [1.05, -.1*w], [.98, -.045*w, 1], [1.05, -.01*w, 1], [1.05, .04*w], [.97, .085*w, 1], [1.02, .115*w, 1], [.95, .19*w, 1], [r, .21*w, 1]])], [TOP-.015, TOP+.09], st, st, {lip:.02, warp:fall(.24)});
  if (n === 2) L.repeat(n, () => {
   wing(.46, P.main);
   for (const u of [-.1, .02, .14]) L.sweep([[.5, u*.8, TOP+.14, .03, .05], [.7, u, TOP+.11, .045, .08], [.95, u*1.1, TOP+.03, .004, .03]], ridge(P.trim, P.metal), {steps:6});
  }, .5);
  L.repeat(n, () => {
   wing(.62, n === 2 ? P.accent : P.main);
   L.sweep([[.62, .56, TOP+.1, .035, .1], [.62, .36, TOP+.1, .045, .1], [.62, .28, TOP+.1, .11, .14], [.62, -.25, TOP+.08, .125, .16], [.6, -.72, TOP+.02, .1, .15], [.56, -.95, TOP-.03, .004, .06]], blade(P.metal, P.second), {steps:20, xz:1});
   L.sweep([[.44, .4, TOP+.13, .03, .1], [.62, .3, TOP+.12, .06, .19], [.86, .42, TOP+.05, .03, .12]], ridge(P.trim), {steps:8, xz:1});
   gem(L, polygon(.055, 6, .62, .31), TOP+.25, .09, P.glow);
   gem(L, polygon(.055, 8, .62, .58), TOP+.08, .13, P.trim);
   L.sweep([[1.02, -.02, TOP-.02, .01, .02], [.93, -.05, TOP+.03, .05, .1], [.78, -.12, TOP+.1, .01, .03]], ridge(P.accent), {steps:6});
  });
 },
 phoenix(L, P, n) { // fan of layered feathers, gold at the tips
  const gold = tinted(P.trim, '#ffcf60', .3);
  L.repeat(n, () => {
   for (let j = 0; j < 5; j++) L.sweep([[.44, -.26+j*.04, TOP+.02+j*.02, .06, .1], [.7, -.32+j*.13, TOP+j*.018, .115-j*.006, .12], [.99-j*.03, -.31+j*.17, TOP-.03+j*.014, .085-j*.004, .1], [1.1-j*.035, -.21+j*.175, TOP-.06+j*.01, .005, .04]], feather(j%2 ? P.second : P.main, gold), {steps:12, fade:gold, late:5});
  });
  L.repeat(n*2, () => L.sweep([[.44, -.05, TOP+.12, .06, .08], [.58, 0, TOP+.12, .075, .09], [.74, .14, TOP+.08, .005, .03]], feather(P.main, gold), {steps:7, fade:gold, late:4}));
 },
 pegasus(L, P, n) { // sleek jet wing with a metal leading edge
  const count = n === 3 ? 6 : 4, k = 4/count;
  L.repeat(n, () => {
   for (let j = 0; j < count; j++) L.sweep([[.44, -.2+j*.09*k, TOP+.08-j*.012, .08, .11], [.72, -.2+j*.13*k, TOP+.05-j*.014, .105, .13], [.97-j*.03, -.13+j*.17*k, TOP+.01-j*.014, .075, .1], [1.08-j*.04, .03+j*.18*k, TOP-.04, .005, .03]], feather(j%2 ? P.second : P.main, j%2 ? P.main : P.accent), {steps:12});
   L.sweep([[.44, -.3, TOP+.06, .08, .14], [.72, -.33, TOP+.05, .1, .2], [.97, -.27, TOP+.01, .085, .18], [1.1, -.07, TOP-.05, .005, .05]], ridge(P.metal, P.metal, P.trim), {steps:14});
   gem(L, L.trace([[.6, -.345, 1], [.72, -.3, 1], [.85, -.31, 1], [.72, -.365, 1]]), TOP+.17, .08, P.glow, .02);
  });
 },
 lion(L, P, n) { // three-claw swipe under a flaming mane
  L.repeat(n, () => {
   panel(L, [L.trace([[.44, -.4, 1], [.78, -.36], [.98, -.26, 1], [1.02, .0], [.94, .3, 1], [.74, .42], [.44, .46, 1]])], [TOP-.015, TOP+.05], P.main, P.main, {lip:.02, warp:fall(.2)});
   for (let j = 0; j < 3; j++) L.sweep([[.62, .1+j*.18, TOP+.05, .05, .1], [.82, .06+j*.17, TOP+.03, .085, .17], [1.0, -.08+j*.16, TOP-.01, .07, .15], [1.1, -.27+j*.16, TOP-.07, .005, .05]], ridge(P.metal, P.metal, P.trim), {steps:11});
  }, -.05);
  for (const [turn, st, r, y] of [[0, P.second, .86, TOP+.07], [.5, P.main, .76, TOP+.12]]) L.repeat(12, () => L.sweep([[.42, 0, y, .1, .08], [.58, .1*n/12, y, .105, .11], [r, .6*n/12, y-.04, .005, .04]], ridge(st), {steps:7, fade:P.trim, late:5}), turn*n/12);
 },
 wolf(L, P, n) { // broken-ice fur plates and paired fangs
  L.repeat(n, () => {
   panel(L, [L.trace([[.44, -.36, 1], [.8, -.4, 1], [1.0, -.3, 1], [.9, -.2, 1], [1.04, -.1, 1], [.92, 0, 1], [1.04, .1, 1], [.9, .2, 1], [1.0, .3, 1], [.8, .4, 1], [.44, .36, 1]])], [TOP-.015, TOP+.14], P.main, P.main, {lip:.022, bevel:.05, warp:fall(.22)});
   for (const u of [-.2, 0, .2]) L.sweep([[.48, u*.8, TOP+.14, .06, .08], [.68, u, TOP+.12, .06, .12], [.9, u*1.02, TOP+.05, .005, .05]], ridge(P.second, P.second, P.lit ? P.glow : P.accent), {steps:6});
  });
  L.repeat(n*2, () => L.sweep([[.7, .1, TOP-.02, .08, .15], [.92, .12, TOP-.02, .085, .19], [1.055, 0, TOP-.05, .05, .15], [1.09, -.17, TOP-.08, .005, .05]], P.lit ? ridge(P.metal, P.metal, P.glow) : ridge(P.trim), {steps:10}), .5);
 },
 shark(L, P, n) { // standing dorsal fins and rows of teeth
  L.repeat(n, () => {
   panel(L, [L.trace([[.44, -.36, 1], [.8, -.4], [1.03, -.38, 1], [1.02, -.18], [.92, .08], [.78, .3, 1], [.44, .46, 1]])], [TOP-.015, TOP+.06], P.second, P.second, {lip:.02, warp:fall(.2)});
   L.sweep([[.44, .3, TOP+.08, .1, .1], [.66, .2, TOP+.06, .12, .26], [.88, .02, TOP+.02, .1, .27], [1.09, -.36, TOP-.05, .005, .05]], ridge(P.metal, P.main, P.accent), {steps:14});
   for (let j = 0; j < 5; j++) L.sweep([[.88-j*.025, -.22+j*.13, TOP-.01, .045, .1], [.98-j*.03, -.26+j*.13, TOP-.02, .045, .1], [1.1-j*.04, -.38+j*.13, TOP-.05, .003, .03]], ridge(P.tooth), {steps:4});
   for (let j = 0; j < 3; j++) L.sweep([[.6+j*.05, -.02+j*.06-.2, TOP+.08, .012, .05], [.66+j*.05, -.02+j*.06-.24, TOP+.07, .014, .05]], ridge(P.accent), {steps:2});
  });
 },
 serpent(L, P, n, role) { // a scaled snake striking along the rim
  const y = role === 'stamina' ? TOP-.03 : TOP, scales = tinted(P.second, '#000000', .2);
  L.repeat(n, () => {
   L.sweep([[.46, .62, y+.06, .06, .1], [.62, .46, y+.05, .095, .15], [.88, .34, y, .115, .19], [.96, .1, y, .12, .2], [.76, -.06, y+.04, .11, .2], [.68, -.22, y+.05, .095, .19], [.86, -.33, y+.02, .085, .17]], round(P.main, P.accent), {steps:44, ring:[14, .05], fade:scales, stripes:14});
   L.loft([L.trace([[.77, -.3, 1], [.9, -.27], [1.03, -.34], [1.09, -.5, 1], [1.02, -.62], [.9, -.56], [.78, -.44]])], [[0, y], [0, y+.1, P.second], [.03, y+.17, P.main], [.07, y+.2, P.main, {smooth:1}]], {cap:P.main});
   for (const [r, u] of [[1.0, -.39], [.865, -.42]]) gem(L, facing(L, r, u, .034, 4), y+.15, .08, P.glow, .012);
   for (const u of [-.6, -.7]) L.sweep([[1.02, -.52, y, .026, .09], [1.05, u, y-.03, .004, .03]], ridge(P.trim), {steps:4});
  });
 },
 kraken(L, P, n) { // curling tentacles with lit suckers
  L.repeat(n, () => {
   L.sweep([[.42, .06, TOP+.02, .12, .16], [.6, .36, TOP, .11, .18], [.84, .4, TOP-.03, .095, .17], [1.0, .1, TOP-.04, .075, .15], [1.02, -.28, TOP-.05, .052, .12], [.9, -.46, TOP-.05, .034, .09], [.79, -.3, TOP-.04, .01, .05]], round(P.main, P.second), {steps:24, ring:[12, .06], fade:P.accent});
   for (const [r, u, k] of [[.6, .36, 1], [.73, .43, .95], [.87, .36, .9], [.97, .2, .8], [1.01, .0, .72], [1.02, -.18, .6]]) L.loft([circle(.042*k, Math.round(3+5*L.q), ...L.at(r, u))], [[0, TOP], [.004, TOP+.185-.2*(1-k)-(r-.6)*.08, P.trim], [.014*k, TOP+.19-.2*(1-k)-(r-.6)*.08, P.trim]], {cap:P.glow});
  });
 },
 shield(L, P, n) { // knightly heater shields over a backing wall
  L.repeat(n, () => { panel(L, [L.trace([[.44, -.3, 1], [.86, -.24], [.97, -.2, 1], [1.0, 0], [.97, .2, 1], [.86, .24], [.44, .3, 1]])], [TOP-.015, TOP+.04], P.trim, P.second, {warp:fall(.1)}); }, .5);
  L.repeat(n, () => {
   panel(L, [L.trace([[.46, 0, 1], [.58, -.24], [.8, -.31], [1.02, -.29, 1], [1.05, -.14], [1.09, 0, 1], [1.05, .14], [1.02, .29, 1], [.8, .31], [.58, .24]])], [TOP-.02, TOP+.13], P.metal, P.main, {lip:.05, sink:.035, warp:fall(.2)});
   panel(L, [L.trace([[.6, -.03, 1], [.75, -.04, 1], [.76, -.2, 1], [.86, -.19, 1], [.86, -.035, 1], [1.0, -.03, 1], [1.0, .03, 1], [.86, .035, 1], [.86, .19, 1], [.76, .2, 1], [.75, .04, 1], [.6, .03, 1]])], [TOP, TOP+.175], P.trim, P.trim, {lip:.008, sink:.008, bevel:.02, warp:fall(.2)});
   gem(L, facing(L, .806, 0, .06, 8), TOP+.15, .07, P.glow);
  });
  bolts(L, n, .92, TOP+.1, P.metal, .22); bolts(L, n, .92, TOP+.1, P.metal, -.22);
 },
 shell(L, P, n) { // overlapping turtle scutes
  const scute = (r, u, size, y, st) => panel(L, [facing(L, r, u, size, 6)], [TOP-.1, y], P.trim, st, {lip:.01, sink:.018, warp:(a, b) => .2*(.6-a*a-b*b)});
  L.repeat(n, () => { scute(.76, 0, .31, TOP+.12, P.main); scute(.88, .5, .24, TOP+.08, P.main); scute(.57, .5, .17, TOP+.14, P.accent); });
  L.repeat(n*2, () => L.sweep([[.86, -.11, TOP-.03, .06, .11], [1.0, 0, TOP-.04, .07, .13], [1.09, .12, TOP-.08, .008, .06]], ridge(P.metal), {steps:6}), .25);
 },
 chain(L, P, n) { // interlocked links around the rim
  const m = n*2, oval = (a, b, x=.82) => circle(1, Math.round(22*L.q)+8).map(([p, q]) => [x+a*Math.sign(p)*Math.abs(p)**.75, b*q]);
  L.repeat(m, () => L.loft([oval(.19, .29), oval(.095, .185)], [[0, TOP-.05], [0, TOP+.06, P.metal], [.022, TOP+.105, P.metal, {smooth:1}], [.04, TOP+.115, P.metal, {smooth:1}]], {cap:P.metal}));
  L.repeat(m, () => L.loft([oval(.075, .24)], [[0, TOP-.06], [0, TOP+.11, P.main], [.026, TOP+.165, P.main, {smooth:1}], [.045, TOP+.175, P.main, {smooth:1}]], {cap:P.main}), n/m/2);
  L.repeat(m, () => gem(L, facing(L, .82, 0, .075, 4), TOP-.02, .12, P.glow));
  L.repeat(m, () => panel(L, [L.trace([[.42, -.24, 1], [.58, -.2, 1], [.64, 0, 1], [.58, .2, 1], [.42, .24, 1]])], [TOP-.02, TOP+.17], P.trim, P.main, {lip:.012}), .25);
 },
 bison(L, P, n) { // rock armour and sweeping horns
  const pale = tinted(P.main, '#ffe9c8', .22);
  L.repeat(n, () => {
   L.loft([L.trace([[.44, -.44, 1], [.76, -.46, 1], [.95, -.36, 1], [1.01, -.12, 1], [.96, .08, 1], [1.01, .24, 1], [.86, .42, 1], [.44, .42, 1]])], [[0, TOP-.1], [.01, TOP+.02, P.main], [.08, TOP+.1, P.main], [.11, TOP+.1, P.dark], [.13, TOP+.15, pale]], {cap:P.main, warp:fall(.18)});
   for (const side of [-1, 1]) L.sweep([[.5, side*.07, TOP+.16, .06, .11], [.66, side*.22, TOP+.14, .068, .14], [.85, side*.34, TOP+.1, .058, .13], [1.02, side*.3, TOP+.08, .036, .1], [1.1, side*.14, TOP+.14, .003, .03]], round(P.bone), {steps:20, ring:[7, .03], fade:tinted(P.bone, '#1c100a', .92), late:2});
   gem(L, facing(L, .84, 0, .08, 5), TOP+.08, .1, P.trim);
  });
  bolts(L, n, .8, TOP+.1, P.trim, .5, .05);
 },
 cerberus(L, P, n) { // three heads: triple fangs over violet flames
  L.repeat(n, () => {
   for (let j = 0; j < 4; j++) L.sweep([[.44, .08+j*.13, TOP, .1, .1], [.74, .13+j*.12, TOP-.01, .115, .13], [1.0-j*.04, .3+j*.09, TOP-.05, .005, .05]], ridge(P.second, P.second, P.accent), {steps:9, fade:P.accent});
   for (const [u, k] of [[-.24, .88], [.16, .88], [-.04, 1]]) L.sweep([[.46, u*.7, TOP+.08, .08, .13], [.7*k+.02, u, TOP+.07, .125*k, .2*k], [.94*k+.03, u*.95-.02, TOP+.02, .08*k, .16], [1.09*k+.01, u*.8-.13, TOP-.05, .005, .05]], ridge(P.metal, P.main, P.trim), {steps:12});
   gem(L, L.trace([[.62, -.04, 1], [.7, -.085, 1], [.8, -.05, 1], [.7, .005, 1]]), TOP+.2, .09, P.glow, .02);
  });
 },
 unicorn(L, P, n) { // spiral horns riding the flywheel
  const y = TOP-.02;
  L.repeat(n, () => {
   for (let j = 0; j < 4; j++) L.sweep([[.44, -.02+j*.07, y+.06-j*.01, .08, .11], [.7, .04+j*.1, y+.04-j*.012, .1, .12], [.9-j*.02, .18+j*.11, y+.01, .06, .08], [.98-j*.03, .36+j*.1, y-.02, .005, .03]], feather(j%2 ? P.second : P.main, P.accent), {steps:11});
   L.sweep([[.44, -.04, y+.06, .11, .17], [.68, -.09, y+.06, .1, .19], [.9, -.22, y+.03, .066, .15], [1.07, -.46, y, .004, .03]], round(P.trim), {steps:36, ring:[10, .14]});
  });
 },
 arrow(L, P, n) { // arrowheads chasing each other round the rim
  const y = TOP-.02, head = (u, st, frame, lift) => panel(L, [L.trace([[.9, u-.24, 1], [1.08, u+.06, 1], [.96, u+.02, 1], [.95, u+.13, 1], [.85, u+.13, 1], [.84, u+.02, 1], [.68, u+.06, 1]])], [y-.01, y+.1+lift], frame, st, {lip:.018, warp:(x, z) => fall(.12)(x, z)});
  L.repeat(n, () => { head(-.16, P.main, P.trim, .03); head(.18, P.second, P.metal, 0); head(.5, P.accent, P.trim, .03); });
  L.repeat(n*2, () => gem(L, circle(1, 10).map(([a, b], i) => [.6+a*(i%2 ? .05 : .12), b*(i%2 ? .05 : .12)]), y+.03, .14, P.trim, .03), .1);
 },
 dino(L, P, n) { // jaw plates full of bone teeth, spiked back
  L.repeat(n, () => {
   panel(L, [L.trace([[.44, -.36, 1], [.8, -.42], [1.02, -.42, 1], [1.05, -.2], [.98, .04], [.84, .26, 1], [.68, .36], [.44, .42, 1]])], [TOP-.015, TOP+.13], P.main, P.main, {lip:.02, warp:fall(.2)});
   for (let j = 0; j < 4; j++) L.sweep([[.6+j*.13, -.36, TOP+.04-j*.02, .055, .13], [.64+j*.132, -.48, TOP+.02-j*.02, .05, .13], [.7+j*.13, -.62, TOP-.05, .004, .03]], ridge(P.bone), {steps:5});
   for (const [r, u, k] of [[.64, -.26, 1], [.77, -.27, .9], [.9, -.27, .8], [.7, .24, .9], [.83, .12, .9], [.95, -.02, .8], [.58, .28, .8]]) L.loft([facing(L, r, u, .05*k, 6)], [[0, TOP+.08], [.004, TOP+.145, P.accent], [.02, TOP+.158, P.accent]], {cap:P.accent, warp:fall(.2)});
   for (let j = 0; j < 4; j++) L.sweep([[.46+j*.13, -.12+j*.05, TOP+.13-j*.025, .02, .05], [.54+j*.13, -.06+j*.06, TOP+.12-j*.025, .075, .19-j*.02], [.65+j*.13, .02+j*.07, TOP+.08-j*.025, .005, .03]], ridge(P.second, P.metal, P.trim), {steps:6});
  });
 },
 titan(L, P, n) { // colossal hammer blocks split by molten seams
  const slabs = [[[.46, -.3], [.73, -.33], [.71, -.05], [.46, -.02]], [[.77, -.335], [1.06, -.33], [1.07, -.12], [.88, -.05], [.75, -.09]], [[.46, .03], [.72, 0], [.83, .02], [.79, .24], [.46, .28]], [[.88, .0], [1.07, -.07], [1.06, .06], [.98, .2], [.84, .23]]];
  L.repeat(n, () => {
   L.loft([L.trace([[.46, -.3, 1], [.95, -.33, 1], [1.05, -.32, 1], [1.06, .0, 1], [.98, .2, 1], [.46, .28, 1]])], [[.05, TOP-.01], [0, TOP, P.dark], [0, TOP+.02, P.glow], [.03, TOP+.03, P.glow]], {cap:P.glow, warp:fall(.15)});
   for (const pts of slabs) L.loft([L.trace(pts.map(p => [...p, 1]))], [[0, TOP-.04], [0, TOP+.12, P.main], [.028, TOP+.16, P.trim], [.045, TOP+.16, P.trim], [.052, TOP+.145, P.main]], {cap:P.main, warp:fall(.15)});
   for (const [u, st] of [[.36, P.second], [.5, P.metal]]) L.sweep([[.46, u, TOP+.02, .08, .11], [.8, u+.04, TOP, .1, .15], [1.05, u-.08, TOP-.06, .006, .05]], ridge(st, st, P.glow), {steps:8});
  });
 },
 eye(L, P, n) { // watching lenses
  const c = Math.round(12*L.q)+6, almond = (w, h) => Array.from({length:c*2}, (_, i) => { const t = (i%c)/c, s = i < c ? 1 : -1; return [.8+s*h*Math.sin(t*Math.PI)**.9, -s*(1-2*t)*w]; });
  L.repeat(n, () => {
   panel(L, [almond(.46, .275)], [TOP-.015, TOP+.09], P.trim, P.second, {lip:.045, sink:.04});
   L.loft([circle(.17, Math.round(30*L.q), .8)], [[0, TOP+.02], [0, TOP+.12, P.trim], [.014, TOP+.135, P.trim], [.03, TOP+.135, P.trim], [.036, TOP+.1, P.main], [.07, TOP+.15, P.main], [.1, TOP+.17, P.main, {smooth:1}]], {cap:P.main});
   gem(L, [[.69, 0], [.8, .038], [.91, 0], [.8, -.038]], TOP+.14, .045, tinted(P.black, '#000000', .6), .01);
   for (const s of [-1, 1]) gem(L, polygon(.026, 6, .85, s*.07), TOP+.14, .05, P.glow, .01);
  });
  L.repeat(n, () => { for (const s of [-1, 1]) L.sweep([[.44, s*.06, TOP+.06, .08, .1], [.68, s*.09, TOP+.04, .09, .15], [1.0, s*.03, TOP-.05, .006, .05]], ridge(P.main, P.main, P.trim), {steps:8}); }, .5);
 },
 meteor(L, P, n) { // cracked molten rock with a fire tail
  const roll = seeded(23), lava = style('hard', '#ff5a10', 0, .5, 2.2), stone = style('hard', '#4b3a33', .3, .55), ember = style('hard', '#a4552c', .35, .4), spots = [[.94, -.27, .165], [.965, -.06, .15], [.75, -.3, .16], [.77, -.07, .17], [.58, -.2, .13], [.57, .02, .12], [.84, .12, .12]];
  L.repeat(n, () => {
   L.loft([L.trace([[.46, -.34, 1], [.9, -.42, 1], [1.05, -.3, 1], [1.06, -.06, 1], [.94, .16, 1], [.46, .14, 1]])], [[.05, TOP-.01], [0, TOP, stone], [0, TOP+.05, lava], [.03, TOP+.06, lava]], {cap:lava, warp:fall(.12)});
   for (const [r, u, size] of spots) {
    const [x, z] = L.at(r, u), pts = polygon(size, 7, x, z, roll()*3).map(([a, b]) => [lerp(x, a, .75+roll()*.35), lerp(z, b, .75+roll()*.35)]), k = roll()*.06, tx = roll()-.5, tz = roll()-.5;
    L.loft([pts], [[0, TOP-.04], [.008, TOP+.1+k, stone], [.05, TOP+.17+k, stone]], {cap:roll() > .6 ? ember : stone, warp:(a, b) => (a-x)*tx+(b-z)*tz-(r-.78)*.12});
   }
   for (let j = 0; j < 4; j++) L.sweep([[.5+j*.13, .1, TOP+.05-j*.02, .075, .12], [.55+j*.13, .32, TOP+.04-j*.02, .085, .15], [.62+j*.13, .62-j*.05, TOP-.02, .005, .04]], ridge(P.main, P.main, P.accent), {steps:9, fade:P.accent});
  });
 },
 scythe(L, P, n) { // reaper crescents, lit along the cutting edge
  const cut = [[-1, 0], [-1, .14, P.glow], [-.72, .3, P.glow], [-.12, .95, P.metal], [-.02, .92, P.glow], [.1, 1, P.trim], [.55, .7, P.metal], [1, .5, P.main], [1, 0, P.main]];
  L.repeat(n, () => {
   panel(L, [L.trace([[.44, -.34, 1], [.62, -.36], [.74, -.2], [.76, .05], [.66, .28], [.44, .36, 1]])], [TOP-.015, TOP+.1], P.metal, P.main, {warp:fall(.1)});
   L.sweep([[.46, .52, TOP+.04, .05, .12], [.74, .44, TOP+.03, .11, .18], [.95, .22, TOP+.02, .15, .21], [.985, -.08, TOP+.01, .125, .2], [.88, -.34, TOP, .07, .15], [.7, -.5, TOP-.01, .005, .04]], cut, {steps:24});
   L.sweep([[.46, .14, TOP+.12, .045, .1], [.7, .2, TOP+.12, .05, .15], [1.06, .26, TOP+.02, .03, .14]], ridge(P.trim), {steps:8});
   gem(L, facing(L, .62, -.08, .07, 6), TOP+.1, .09, P.glow);
  });
 },
 orion(L, P, n) { // faceted stars strung along the ring
  const y = TOP-.02, star = (r, u, R, h, st) => gem(L, facing(L, r, u, R, 10).map((p, i) => { const [x, z] = L.at(r, u); return i%2 ? [lerp(x, p[0], .42), lerp(z, p[1], .42)] : p; }), y-.04, h, st, R*.28);
  L.repeat(n, () => {
   for (const [u, v] of [[-.1, -.34], [.1, .34]]) L.sweep([[.5, u, y, .024, .12], [.8, v, y, .026, .13], [.96, Math.sign(v)*.5, y-.02, .024, .1]], ridge(P.trim), {steps:7});
   star(.8, 0, .27, .2, P.metal); star(.97, .5, .13, .17, P.accent); star(.6, .5, .11, .19, P.main);
   gem(L, facing(L, .8, 0, .06, 8), y+.12, .1, P.glow);
  });
 },
 nemesis(L, P, n) { // stacked demon spikes with energy channels
  L.repeat(n, () => {
   panel(L, [L.trace([[.44, -.06, 1], [.72, -.08], [.98, .06, 1], [1.02, .22, 1], [.88, .24, 1], [.88, .4, 1], [.68, .42, 1], [.44, .5, 1]])], [TOP-.015, TOP+.11], P.metal, P.main, {lip:.02, warp:fall(.18)});
   for (const [u, r, y] of [[.06, .96, .1], [-.13, 1.03, .06], [-.32, 1.1, .02]]) L.sweep([[.46, u+.12, TOP+y+.02, .07, .12], [.72, u+.1, TOP+y, .1, .17], [r-.1, u-.01, TOP+y-.03, .07, .15], [r, u-.17, TOP+y-.09, .004, .04]], ridge(P.metal, P.second, P.glow), {steps:11});
  });
  bolts(L, n*2, .58, TOP+.13, P.trim, .25);
 },
 pattern(L, P, n) { // interlocking hexagon mosaic
  const tile = (r, u, size, y, st, frame) => panel(L, [facing(L, r, u, size, 6)], [TOP-.1, y], frame, st, {lip:.016, sink:.022, warp:fall(.12)});
  L.repeat(n, () => { tile(.82, 0, .27, TOP+.1, P.main, P.trim); gem(L, facing(L, .83, 0, .09, 6), TOP+.06, .1, P.glow, .02); tile(.57, .5, .15, TOP+.14, P.second, P.metal); });
  L.repeat(n, () => gem(L, L.trace([[1.06, 0, 1], [.88, -.24, 1], [.73, 0, 1], [.88, .24, 1]]), TOP-.08, .17, P.accent, .06), .5);
 },
 unknown(L, P, n) { // black arms falling into a ring of light
  const c = Math.round(96*L.q)+8, thread = {...P.glow, e:.55}, ring = (r, w, y, st) => L.loft([circle(r, c), circle(r-w, c)], [[0, y-.03], [0, y, st], [w*.3, y+.02, st]], {cap:st});
  L.repeat(n, () => {
   panel(L, [L.trace([[.44, -.5, 1], [.7, -.44], [.94, -.24], [1.09, .1, 1], [.99, .12], [.86, .06], [.74, .12], [.62, .3], [.44, .5, 1]])], [TOP-.015, TOP+.12], P.second, P.main, {lip:.02, warp:fall(.22)});
   for (const [u, r, w] of [[.02, 1.02, .013], [.3, .86, .01]]) L.sweep([[.62, u+.3, TOP+.13, w, .045], [.72, u+.16, TOP+.12, w, .045], [r-.08, u+.04, TOP+.08, w*.8, .045], [r, u, TOP+.045, .002, .02]], ridge(thread), {steps:12});
  });
  ring(.6, .045, TOP+.17, {...P.glow, e:1.3}); ring(.68, .012, TOP+.145, thread);
 },
 tar(L, P, n) { // a ring road, and four more that climb over it and curl down at the rim
  const c = Math.round(96*L.q)+8, road = style('hard', '#15171b', .05, .62), kerb = style('hard', '#23262d', .1, .5), paint = style('hard', '#eef4e6', 0, .4, .25), y = TOP+.07;
  L.loft([circle(1.01, c), circle(.62, c)], [[.02, TOP-.03], [0, TOP, kerb], [0, y, kerb], [.025, y+.02, kerb], [.03, y+.012, road]], {cap:road});
  for (const [r, w] of [[.962, .022], [.688, .022]]) L.loft([circle(r, c), circle(r-w, c)], [[0, y], [0, y+.022, paint]], {cap:paint});
  const dash = (u, w) => [[.795, u-w, 1], [.855, u-w, 1], [.855, u+w, 1], [.795, u+w, 1]];
  L.repeat(n*3, () => L.loft([L.trace(dash(0, .07))], [[0, y], [0, y+.026, P.glow]], {cap:P.glow}));
  L.repeat(n, () => {
   const arm = [[.46, .34, TOP+.13, .1, .1], [.68, .3, TOP+.2, .125, .1], [.92, .12, TOP+.17, .13, .1], [1.07, -.14, TOP+.06, .11, .1], [1.05, -.36, TOP-.05, .03, .05]], over = (k, w, up) => arm.map(([r, u, h, wide], i) => [r, u, h+up, i === 4 ? .004 : wide*w, .03]);
   L.sweep(arm, [[-1, 0], [-1, .7, P.main], [-.86, 1, P.main], [-.74, 1, paint], [-.66, 1, road], [.66, 1, road], [.74, 1, paint], [.86, 1, P.main], [1, .7, P.main], [1, 0, P.main]], {steps:22});
   for (const [i, k] of [[0, .35], [1, .4], [2, .4]]) { const [a, b] = [arm[i], arm[i+1]], mid = t => a.map((v, j) => lerp(v, b[j], t)); const p = mid(.3), q = mid(.3+k); L.sweep([[p[0], p[1], p[2]+.085, .018, .03], [q[0], q[1], q[2]+.085, .018, .03]], [[-1, 0], [-1, 1, P.glow], [1, 1, P.glow], [1, 0, P.glow]], {steps:4}); }
  });
 }
};

// ---------------------------------------------------------------- the parts under the energy layer
export function buildDisc(D, P, n, role) {
 const m = n*2, y = .28, R = {attack:.8, defense:.93, stamina:.88, balance:.86}[role];
 const keys = {
  attack:[[R-.11, 0, 1], [R, .06, 1], [R, .5, 1], [R-.11, .56, 1]], defense:[[R-.05, 0, 1], [R, .05, 1], [R, .6, 1], [R-.05, .65, 1]],
  stamina:[[R, 0], [R-.012, .5]], balance:[[R-.08, 0, 1], [R, .1, 1], [R-.02, .6, 1], [R-.08, .7, 1]]
 }[role];
 D.loft([D.trace(keys, m)], [
  [.3, y+.05, null, {to:.26, mix:1}], [.12, y+.02, P.metal], [.04, y, P.metal], [0, y+.035, P.metal], [0, y+.075, P.metal], [.018, y+.082, P.dark], [.018, y+.1, P.dark], [0, y+.108, P.metal], [0, y+.15, P.metal], [.03, y+.18, P.metal],
  [.09, y+.18, P.metal], [.1, y+.165, P.dark], [.17, y+.165, P.dark], [.18, y+.18, P.metal], [.2, y+.19, P.metal, {to:.3, mix:1}], [.2, y+.12, P.dark, {to:.29, mix:1}]]);
 // Machined balance pits: bright rims around dark wells.
 D.repeat(m, () => D.loft([circle(.06, Math.round(6+7*D.q), R-.17)], [[-.012, y+.16], [-.012, y+.188, P.metal], [0, y+.192, P.metal], [.006, y+.17, P.dark]], {cap:P.dark}), n/m*.8);
}
export function buildTip(D, P, n, role) {
 const q = D.q, c = Math.round(48*q), body = {...P.main, k:'hard'}, trim = {...P.second, k:'hard'}, spin = (r, bands, cap) => D.loft([circle(r, c)], bands.map(([rad, y, st, o]) => [r-rad, y, st, o]), {cap});
 // The contact tip is the part that writes the role: rubber flat, ball, needle or orbit ring.
 const tip = {
  attack:[[.0, 0], [.12, 0, P.black], [.135, .012, P.black], [.135, .07, P.black], [.1, .09, P.black]],
  defense:[[0, 0], [.05, .008, P.trim], [.085, .03, P.trim, {smooth:1}], [.1, .065, P.trim, {smooth:1}], [.085, .1, P.trim, {smooth:1}]],
  stamina:[[0, 0], [.018, .004, P.trim], [.07, .075, P.trim], [.075, .1, P.trim]],
  balance:[[0, 0], [.03, .006, P.trim], [.05, .03, P.trim, {smooth:1}], [.055, .05, P.trim], [.125, .05, P.black], [.13, .06, P.black], [.12, .095, P.black]]
 }[role];
 spin(.4, [...tip, [.15, .1, P.metal], [.165, .115, P.metal], [.165, .135, P.metal], [.14, .15, P.dark], [.2, .165, body], [.26, .215, body, {smooth:1}], [.3, .225, trim], [.31, .245, trim], [.3, .258, trim], [.33, .27, body], [.4, .33, body, {smooth:1}], [.4, .42, body], [.36, .44, trim], [.0, .44, P.dark]]);
 D.repeat(6, () => D.sweep([[.15, 0, .13, .035, .05], [.25, 0, .19, .045, .06], [.38, 0, .28, .05, .06]], ridge(trim), {steps:3}));
 D.repeat(3, () => D.loft([D.trace([[.36, -.12*n/3, 1], [.5, -.1*n/3, 1], [.5, .1*n/3, 1], [.36, .12*n/3, 1]])], [[.01, .2], [0, .21, P.trim], [0, .26, P.trim], [.012, .27, P.trim]], {cap:P.trim}));
}
// Locking collar, bezel and the raised metal crest on its enamel face.
export function buildChip(L, P, motif) {
 const c = Math.round(64*L.q), y = TOP+.17, ring = (r, bands, cap) => L.loft([circle(r, c)], bands.map(([rad, h, st, o]) => [r-rad, h, st, o]), {cap});
 L.loft([L.trace([[.47, 0, 1], [.515, .12, 1], [.515, .6, 1], [.47, .72, 1]], 12)], [[-.07, y-.2], [-.07, y-.15, P.metal], [-.055, y-.135, P.metal], [-.012, y-.1, P.dark], [0, y-.1, P.dark], [0, y+.035, P.dark], [.014, y+.05, P.trim]], {cap:P.dark});
 ring(.45, [[.45, y+.03], [.45, y+.105, P.trim], [.435, y+.125, P.trim], [.405, y+.128, P.trim], [.395, y+.108, P.dark], [.383, y+.108, P.glow], [.375, y+.1, P.dark], [.36, y+.112, P.plate], [.2, y+.128, P.plate, {smooth:1}]], P.plate);
 const {solid, glow} = crestShapes(motif), k = .4, place = shape => shape.map(contour => contour.map(([a, b]) => [a*k, b*k]));
 // Mirrored crests are folded along the middle like a cast badge.
 const fold = shape => { const x = shape[0].reduce((s, p) => s+p[0], 0); return CRESTS[motif]?.sym && (a => .03-Math.sign(x)*a*.16); };
 for (const s of solid) L.loft(place(s), [[-.003, y+.105], [-.003, y+.132, P.dark], [0, y+.132, P.dark], [0, y+.15, P.crest], [.012, y+.17, P.crest]], {cap:P.crest, warp:fold(s), floor:y+.133});
 for (const s of glow) L.loft(place(s), [[0, y+.12], [0, y+.17, P.dark], [.004, y+.177, P.glow]], {cap:P.glow, warp:fold(s), floor:y+.121});
 L.top = y+.2;
}
