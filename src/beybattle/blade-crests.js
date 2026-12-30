// Crest artwork: one set of outlines drives both the flat emblem and the raised metal badge.
import * as T from 'three';
import {TAU, clamp, lerp} from './blade-sculpt.js';

// Crest outlines in a -0.85..0.85 box, y down, as absolute M/L/Q/C/Z paths. A second sub-path is a
// hole. `solid` is raised metal, `glow` is the lit inlay. `sym` mirrors left/right, `rot` repeats.
const EYE = (x, y, s=1) => `M${x} ${y} L${x+.2*s} ${y-.13*s} L${x+.16*s} ${y+.06*s} L${x+.04*s} ${y+.08*s}Z`;
const HORSE = ['M-.30 .76 Q-.36 .20 -.12 -.10 Q-.18 -.36 .02 -.56 L.06 -.76 L.20 -.56 Q.46 -.40 .64 -.02 L.58 .14 L.38 .16 Q.18 .08 .14 .22 Q.18 .52 .38 .76Z',
 'M-.10 -.54 Q-.50 -.72 -.82 -.50 Q-.52 -.42 -.26 -.24Z', 'M-.24 -.14 Q-.58 -.26 -.82 -.06 Q-.56 .00 -.38 .14Z', 'M-.40 .24 Q-.62 .18 -.76 .40 Q-.56 .42 -.42 .54Z'];
export const CRESTS = {
 dragon:{sym:1, solid:['M0 -.44 L.16 -.36 L.30 -.48 L.38 -.20 L.27 .10 L.21 .42 L.09 .72 L0 .76Z', 'M.20 -.48 Q.32 -.80 .72 -.84 Q.52 -.62 .47 -.34 L.35 -.30Z', 'M.40 -.12 L.80 -.30 L.60 -.02 L.76 .14 L.50 .15 L.54 .40 L.30 .30Z'], glow:[EYE(.08, -.02)]},
 dino:{solid:['M-.62 .30 L-.70 -.20 Q-.52 -.64 0 -.62 L.50 -.52 Q.80 -.42 .78 -.12 L.66 .08 L.54 -.06 L.44 .14 L.33 -.04 L.22 .14 L.11 -.02 L0 .16 L-.12 .02 L-.14 .28 L.60 .32 Q.62 .50 .44 .58 L-.20 .68Z', 'M-.70 -.34 L-.86 -.60 L-.58 -.52Z', 'M-.46 -.56 L-.52 -.84 L-.26 -.64Z'], glow:['M-.12 -.42 L.18 -.36 L-.04 -.20Z']},
 titan:{sym:1, solid:['M0 -.78 L.34 -.62 L.60 -.24 L.52 .10 L.18 0 L.16 .42 L0 .52Z', 'M.26 .14 L.56 .22 L.40 .64 L.14 .78 L0 .78 L0 .60 L.22 .46Z', 'M.42 -.64 L.80 -.80 L.68 -.26Z'], glow:['M.13 -.20 L.46 -.30 L.38 -.10 L.17 -.07Z']},
 phoenix:{sym:1, solid:['M0 -.74 L.11 -.50 L.09 -.10 L.18 .26 L.08 .46 L.24 .82 L0 .62Z', 'M.14 -.24 Q.40 -.30 .80 -.80 Q.86 -.40 .64 -.16 L.76 -.16 Q.66 .08 .47 .10 L.57 .18 Q.42 .36 .22 .26Z'], glow:['M0 -.24 L.08 -.08 L0 .12Z']},
 pegasus:{solid:HORSE, glow:['M.14 -.30 L.34 -.20 L.20 -.14Z']},
 unicorn:{solid:[...HORSE, 'M.22 -.62 L.80 -.86 L.40 -.44Z'], glow:['M.14 -.30 L.34 -.20 L.20 -.14Z']},
 sword:{sym:1, solid:['M0 -.86 L.15 -.60 L.12 .22 L0 .24Z', 'M0 .24 L.16 .26 L.58 .06 L.50 .34 L.14 .46 L0 .46Z', 'M0 .46 L.08 .46 L.08 .66 L.15 .76 L0 .86Z'], glow:['M0 -.56 L.045 -.42 L.04 .20 L0 .20Z']},
 arrow:{sym:1, solid:['M0 -.84 L.66 -.06 L.38 .04 L0 -.40Z', 'M0 -.22 L.52 .34 L.28 .44 L0 .14Z', 'M0 .30 L.36 .68 L.16 .80 L0 .62Z'], glow:['M0 -.36 L.09 -.24 L0 -.12Z']},
 shield:{sym:1, solid:['M0 -.80 L.60 -.58 L.64 -.02 Q.56 .46 0 .84Z'], glow:['M0 -.50 L.09 -.50 L.09 -.18 L.36 -.18 L.36 .02 L.09 .02 L.09 .46 L0 .54Z']},
 shell:{rot:6, solid:['M.36 -.18 L.66 -.35 L.76 0 L.66 .35 L.36 .18Z'], glow:['M0 -.29 L.25 -.145 L.02 0Z', 'M.25 -.125 L.25 .125 L.03 0Z']},
 chain:{solid:['M0 -.86 C.44 -.86 .44 -.08 0 -.08 C-.44 -.08 -.44 -.86 0 -.86Z M0 -.68 C.20 -.68 .20 -.26 0 -.26 C-.20 -.26 -.20 -.68 0 -.68Z', 'M0 .08 C.44 .08 .44 .86 0 .86 C-.44 .86 -.44 .08 0 .08Z M0 .26 C.20 .26 .20 .68 0 .68 C-.20 .68 -.20 .26 0 .26Z', 'M.46 -.30 L.80 0 L.46 .30Z', 'M-.46 -.30 L-.80 0 L-.46 .30Z'], glow:['M-.09 -.38 L.09 -.38 L.09 .38 L-.09 .38Z']},
 wolf:{sym:1, solid:['M0 -.32 L.14 -.38 L.36 -.84 L.54 -.36 L.76 .06 L.56 .05 L.62 .30 L.40 .26 L.24 .50 L.11 .76 L0 .80Z'], glow:[EYE(.12, .06)]},
 lion:{sym:1, solid:['M0 -.38 L.22 -.36 L.35 -.10 L.25 .26 L.12 .48 L0 .54Z', 'M.02 -.50 L.16 -.84 L.30 -.52 L.62 -.66 L.52 -.30 L.84 -.18 L.58 .04 L.78 .32 L.48 .30 L.50 .62 L.30 .52 L.20 .84 L.04 .64 L.32 .28 L.44 -.10 L.28 -.44Z'], glow:[EYE(.09, 0, .9)]},
 bison:{sym:1, solid:['M0 -.30 L.30 -.36 L.38 0 L.24 .44 L.15 .72 L0 .76Z', 'M.34 -.38 L.56 -.34 Q.70 -.46 .62 -.80 Q.96 -.42 .76 -.10 Q.62 .08 .42 .04Z'], glow:[EYE(.11, .08, .9), 'M.05 .48 L.12 .46 L.09 .58Z']},
 cerberus:{sym:1, solid:['M0 -.12 L.10 -.16 L.23 -.50 L.35 -.06 L.27 .24 L.15 .62 L0 .70Z', 'M.40 -.50 L.50 -.84 L.62 -.52 L.86 -.10 L.68 -.04 L.62 .20 L.40 .40 L.36 .16 L.44 -.10Z'], glow:[EYE(.06, .12, .8), EYE(.50, -.22, .8)]},
 serpent:{solid:[{line:'M-.60 .60 C.70 1.00 1.00 .10 .06 .04 C-.72 -.02 -.70 -.66 .10 -.56', w:[.02, .20]}, 'M.02 -.76 L.40 -.84 L.80 -.54 L.54 -.46 L.72 -.28 L.34 -.28 L.02 -.38Z'], glow:['M.26 -.66 L.44 -.60 L.28 -.52Z']},
 kraken:{sym:1, solid:['M0 -.84 Q.46 -.76 .38 -.22 L.24 0 L0 .06Z', {line:'M.24 -.06 C.40 .44 .86 .20 .74 -.18', w:[.17, .02]}, {line:'M.13 .04 C.16 .56 .52 .66 .70 .40', w:[.16, .02]}, {line:'M.05 .06 C.02 .46 .10 .74 .34 .82', w:[.13, .02]}], glow:[EYE(.08, -.26)]},
 eye:{solid:['M-.84 0 Q0 -.90 .84 0 Q0 .90 -.84 0Z M-.56 0 Q0 .56 .56 0 Q0 -.56 -.56 0Z', 'M-.10 -.56 L0 -.86 L.10 -.56Z', 'M-.10 .56 L0 .86 L.10 .56Z', 'M.40 -.46 L.64 -.66 L.54 -.36Z', 'M-.40 -.46 L-.64 -.66 L-.54 -.36Z'], glow:['M0 -.28 L.17 0 L0 .28 L-.17 0Z']},
 shark:{solid:['M-.82 .36 Q-.30 .10 -.06 -.80 Q.42 -.46 .36 -.02 L.82 .36 Q.36 .20 .02 .34 Q-.38 .50 -.82 .36Z', {line:'M-.70 .64 Q-.36 .46 0 .60 Q.36 .74 .70 .58', w:[.04, .10]}], glow:['M.02 -.40 L.14 -.06 L-.12 .10Z']},
 scythe:{solid:['M-.84 .02 Q-.34 -1.02 .60 -.80 L.80 -.60 L.60 -.36 Q-.10 -.56 -.84 .02Z', {line:'M.58 -.50 L-.36 .84', w:[.20, .17]}, 'M.12 .04 L.56 .16 L.0 .34Z'], glow:['M-.44 -.32 Q-.02 -.74 .46 -.64 Q0 -.60 -.44 -.32Z']},
 orion:{solid:['M0 -.86 L.10 -.42 L.42 -.62 L.24 -.28 L.60 -.16 L.18 -.02 L.10 .10 L0 .50 L-.10 .10 L-.18 -.02 L-.60 -.16 L-.24 -.28 L-.42 -.62 L-.10 -.42Z', {line:'M-.76 -.30 C-.66 .72 .66 .72 .76 -.30', w:[.05, .05]}, 'M0 .56 L.08 .70 L0 .86 L-.08 .70Z'], glow:['M0 -.42 L.08 -.20 L0 .06 L-.08 -.20Z']},
 nemesis:{sym:1, solid:['M0 -.18 L.20 -.32 L.44 -.16 L.36 .16 L.20 .42 L.10 .80 L0 .84Z', 'M.05 -.34 Q0 -.64 .20 -.88 Q.24 -.58 .38 -.38 L.20 -.42Z', 'M.44 -.30 Q.52 -.66 .86 -.72 Q.68 -.32 .56 -.04Z', 'M.50 .06 L.84 .18 L.42 .42Z'], glow:[EYE(.10, .04)]},
 meteor:{solid:['M-.74 .26 L-.54 -.06 L-.16 -.14 L.12 .14 L.10 .52 L-.20 .78 L-.58 .66Z', 'M-.38 -.24 L.32 -.86 L.02 -.26Z', 'M.02 -.14 L.84 -.78 L.26 .12Z', 'M.22 .22 L.80 -.22 L.24 .50Z'], glow:['M-.46 .18 L-.18 .08 L-.06 .38 L-.32 .54Z']},
 pattern:{rot:6, solid:['M.42 -.72 L.84 0 L.42 .72 L.36 .58 L.68 0 L.36 -.58Z', 'M0 -.58 L.17 -.30 L0 -.12 L-.17 -.30Z'], glow:['M.05 -.02 L.13 -.07 L.13 .07 L.05 .02Z']},
 tar:{sym:1, solid:['M0 -.80 L.17 -.80 L.52 .80 L.10 .80 L.085 .30 L0 .30Z', 'M0 .30 L.085 .30 L.10 .80 L0 .80Z M0 .36 L.055 .36 L.07 .74 L0 .74Z', {line:'M.36 .10 C.34 -.62 .86 -.72 .82 -.06', w:[.20, .12]}], glow:['M0 -.68 L.035 -.68 L.045 -.42 L0 -.42Z', 'M0 -.28 L.05 -.28 L.06 .10 L0 .10Z', 'M0 .36 L.055 .36 L.07 .74 L0 .74Z']},
 unknown:{solid:['M0 -.62 C.34 -.62 .62 -.34 .62 0 C.62 .34 .34 .62 0 .62 C-.34 .62 -.62 .34 -.62 0 C-.62 -.34 -.34 -.62 0 -.62Z M0 -.46 C.25 -.46 .46 -.25 .46 0 C.46 .25 .25 .46 0 .46 C-.25 .46 -.46 .25 -.46 0 C-.46 -.25 -.25 -.46 0 -.46Z'], glow:['M-.92 .20 Q-.10 .50 .92 -.24 Q.10 .20 -.92 .20Z']}
};

// Flattens one crest path into contours of [x,y] points.
function tracePath(text) {
 const contours = []; let points, x = 0, y = 0;
 const curve = (steps, at) => { for (let i = 1; i <= steps; i++) points.push(at(i/steps)); };
 for (const [, op, args] of text.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
  const v = (args.match(/-?[\d.]+/g) || []).map(Number), px = x, py = y;
  if (op === 'Z') continue;
  [x, y] = v.slice(-2);
  if (op === 'M') contours.push(points = [[x, y]]);
  if (op === 'L') points.push([x, y]);
  if (op === 'Q') curve(7, t => { const s = 1-t; return [s*s*px+2*s*t*v[0]+t*t*x, s*s*py+2*s*t*v[1]+t*t*y]; });
  if (op === 'C') curve(14, t => { const s = 1-t, a = s*s*s, b = 3*s*s*t, c = 3*s*t*t, d = t*t*t; return [a*px+b*v[0]+c*v[2]+d*x, a*py+b*v[1]+c*v[3]+d*y]; });
 }
 return contours;
}
// A tapered stroke becomes a closed outline.
function traceStroke({line, w}) {
 const p = tracePath(line)[0], left = [], right = [];
 p.forEach(([x, y], i) => {
  const a = p[Math.max(0, i-1)], b = p[Math.min(p.length-1, i+1)], l = Math.hypot(b[0]-a[0], b[1]-a[1]), h = lerp(w[0], w[1], i/(p.length-1))/2/l;
  left.push([x-(b[1]-a[1])*h, y+(b[0]-a[0])*h]); right.unshift([x+(b[1]-a[1])*h, y-(b[0]-a[0])*h]);
 });
 return [[...left, ...right]];
}
const crestCache = new Map();
export function crestShapes(motif) {
 if (crestCache.has(motif)) return crestCache.get(motif);
 const def = CRESTS[motif] || CRESTS.unknown, out = {};
 for (const layer of ['solid', 'glow']) {
  const shapes = def[layer].map(p => typeof p === 'string' ? tracePath(p) : traceStroke(p)), all = [...shapes];
  const copy = f => shapes.forEach(s => all.push(s.map(c => c.map(f))));
  if (def.sym) copy(([x, y]) => [-x, y]);
  for (let i = 1; i < (def.rot || 1); i++) { const c = Math.cos(i*TAU/def.rot), s = Math.sin(i*TAU/def.rot); copy(([x, y]) => [x*c-y*s, x*s+y*c]); }
  out[layer] = all;
 }
 crestCache.set(motif, out);
 return out;
}

// Flat emblem for menus, thumbnails and the Canvas 2D fallback.
const emblems = new Map();
export function emblem(cfg, size=512) {
 const key = cfg.id+':'+size;
 if (emblems.has(key)) return emblems.get(key);
 const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = size;
 x.translate(size/2, size/2); x.scale(size/2, size/2);
 const base = new T.Color(cfg.color), tone = (l, s=1) => { const h = base.getHSL({}); return '#'+new T.Color().setHSL(h.h, clamp(h.s*s, 0, 1), l).getHexString(); };
 const radial = (stops, r=1) => { const g = x.createRadialGradient(-.25, -.35, 0, 0, 0, r); stops.forEach(([t, col]) => g.addColorStop(t, col)); return g; };
 const disc = (r, fill) => { x.fillStyle = fill; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); };
 const steel = x.createLinearGradient(-.8, -.9, .8, .9);
 [[0, '#ffffff'], [.28, '#9fb0c4'], [.46, '#f4f8fc'], [.62, '#66768b'], [1, '#d5dfea']].forEach(([t, col]) => steel.addColorStop(t, col));
 disc(.98, '#070b12'); disc(.95, steel); disc(.885, '#0a0f18');
 disc(.865, radial([[0, tone(.42)], [.55, tone(.2)], [1, tone(.07)]]));
 x.strokeStyle = cfg.accent; x.lineWidth = .02; x.shadowColor = cfg.accent; x.shadowBlur = size*.04;
 x.beginPath(); x.arc(0, 0, .81, 0, TAU); x.stroke(); x.shadowBlur = 0;
 const {solid, glow} = crestShapes(cfg.motif);
 const trace = shape => { x.beginPath(); shape.forEach(k => { k.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); }); };
 x.save(); x.scale(.82, .82); x.lineJoin = 'round';
 x.save(); x.translate(.02, .045); x.fillStyle = '#0009'; solid.forEach(s => { trace(s); x.fill('evenodd'); }); x.restore();
 solid.forEach(s => { trace(s); x.strokeStyle = '#1b2430'; x.lineWidth = .05; x.stroke(); });
 solid.forEach(s => { trace(s); x.fillStyle = steel; x.fill('evenodd'); x.strokeStyle = '#ffffffaa'; x.lineWidth = .014; x.stroke(); });
 x.shadowColor = cfg.accent; x.shadowBlur = size*.05; x.fillStyle = cfg.accent;
 glow.forEach(s => { trace(s); x.fill(); });
 x.restore();
 const texture = new T.CanvasTexture(c); texture.colorSpace = T.SRGBColorSpace; texture.anisotropy = 4;
 emblems.set(key, texture);
 return texture;
}
export function releaseModelTexture(id) {
 for (const [key, texture] of emblems) if (key.startsWith(id+':')) { texture.dispose(); emblems.delete(key); }
}
