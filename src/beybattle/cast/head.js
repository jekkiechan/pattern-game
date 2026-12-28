// One head for the whole cast: ear, face, features and hair, laid over each other from the shapes in `look.geo`.
import {brow, eye, mouth, nose} from './face.js';
import {lock, shape} from './hair.js';
import {ink, outline, rim, shift} from './pen.js';
// The parts that act, on their own: the live page redraws only these when a mood changes or the eyes blink.
export function acting(P, look, m) {
 const g = look.geo, halo = brow(P, g.near, look, m, 1)+brow(P, g.far, look, m, 1);
 return {mouth:mouth(P, g.mouth, look, m.mouth, m.talk), eyes:eye(P, g.near, look, m)+eye(P, g.far, look, m), brows:g.front.slice(...g.casts).map(l => P.clip(shape(l), halo)).join('')+brow(P, g.near, look, m)+brow(P, g.far, look, m)};
}
export function head(P, look, m) {
 const S = look.skin, H = look.hair, L = look.line, g = look.geo, out = {}, G = P.lin(...(g.light || [330, 60, 500, 440]), [0, H.lift], [.32, H.base], [.62, H.base], [1, H.root || H.base]), dark = P.lin(200, 300, 300, 560, [0, H.shade], [1, H.deep]);
 out.back = g.behind.map(l => lock(P, l, {...H, shade:H.deep}, dark).svg+P.clip(shape(l), rim(shape(l), 7, look.kick, {dir:[-1, .2], pow:2, op:.8}))).join('');
 const E = g.ear, pin = E ? q => q.map(p => [E[0]+(p[0]-262)*E[2], E[1]+(p[1]-462)*E[2]]) : q => q; // `geo.ear`: [x, y, size] of the middle of the ear
 const ear = pin([[290, 420], [268, 404], [238, 402], [220, 426], [219, 462], [234, 498], [258, 518], [288, 508]]);
 out.ear = P.cel(ear, [S.shade, S.base], {by:[-8, -8], line:L.skin, w:5.5})+ink(pin([[268, 424], [246, 420], [236, 440], [241, 466], [255, 486]]), 4.4, S.deep, {a:.1, b:.2, op:.9})+ink(pin([[270, 446], [256, 448], [254, 462], [264, 474]]), 4, S.deep, {a:.1, b:.2, op:.7});
 const face = g.face, tone = g.tone || {}, blush = (x, y, a, b) => P.glow(x, y, a, b, S.blush, .28+.5*m.blush);
 out.face = P.fill(face, P.lin(300, 260, 600, 640, [0, S.hi], [.4, S.base], [1, S.base]))+P.clip(face, [
  P.glow(...(tone.light || [340, 480, 110, 90]), S.hi, .9),
  // Skin glows a little warmer just before it falls into shade.
  P.fill(tone.warm || [[660, 380], [620, 404], [616, 456], [597, 510], [553, 562], [500, 598], [440, 613], [370, 600], [440, 670], [560, 660], [680, 520]], S.warm || S.shade, .5),
  P.fill(tone.shade || [[660, 380], [626, 408], [624, 456], [606, 512], [562, 570], [506, 610], [440, 628], [380, 618], [440, 670], [560, 660], [680, 520]], S.shade, .85),
  P.fill(tone.side || [[250, 400], [296, 404], [296, 452], [290, 500], [302, 545], [330, 588], [270, 560], [240, 480]], S.shade, .6),
  ...(tone.blush || [[348, 534, 72, 44], [600, 534, 50, 42]]).map(b => blush(...b)), look.marks?.(P, m) || '',
  rim(face, 9, look.rim, {dir:[1, .2], pow:2.6, op:.9})
 ].join(''))+outline(face, 5.2, L.skin);
 if (look.freckles) out.face += P.clip(face, look.freckles.map(([x, y, r]) => P.oval(x, y, r*1.15, r, S.deep, {op:.62})).join(''));
 Object.assign(out, acting(P, look, m)); out.nose = nose(P, g.nose, look);
 const drop = [[634, 336, 1], [646, 362], [642, 380], [628, 384], [616, 372], [620, 354]];
 out.sweat = m.sweat ? P.g('sweat', P.fill(drop, '#bfeaff')+P.oval(626, 372, 4, 6, '#fff')+outline(drop, 3.6, '#3f7fae')) : '';
 // Every lock near the brow throws its own shadow on the skin.
 out.cast = P.clip(face, (g.shadow ? P.fill(g.shadow, S.shade) : '')+g.front.slice(...g.casts).map(l => P.fill(shift(shape(l), 4, 19), S.shade, 1)).join(''));
 const cap = P.fill(g.cap, G)+P.clip(g.cap, P.glow(...(g.shine || [350, 170, 190, 90]), H.lift, .95))+outline(g.cap.slice(0, g.edge), 7, H.line, {closed:false})+P.clip(g.cap, P.fill([[160, 300], [226, 330], [256, 420], [280, 500], [200, 480], [160, 400]], H.deep, .5));
 const hair = [];
 g.front.forEach((l, i) => { if (g.hairline && i === g.front.length-1) hair.push(outline(g.cap.slice(...g.hairline), 6, H.line, {closed:false})); const k = lock(P, l, H, G); if (l.under !== 0) hair.push(P.clip(g.cap, k.under)); hair.push(k.svg); if (l.back) hair.push(P.clip(shape(l), rim(shape(l), 6, look.kick, {dir:l.back, pow:2, op:.9}))); if (g.rims.includes(i)) hair.push(P.clip(shape(l), rim(shape(l), 11, look.rim, {dir:l.rim || [1, -.45], pow:1.8, op:.9}))); });
 out.front = cap+hair.join('')+(look.tuck?.(P, m) || '');
 return [out.back, [out.ear, out.face, out.cast, out.nose, P.g('mouth', out.mouth), P.g('eyes', out.eyes), out.front, P.g('brows', out.brows), out.sweat].join('')];
}
