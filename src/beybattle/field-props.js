// Scenery for the six islands: the painted ground, trees, buildings and everything a launch can wake.
import * as T from 'three';
import {TAU, at, ball, box, canvas, cone, cyl, living, lump, matte, merge, paint, ring, rng, sunlit} from './field-kit.js';
// ground, its edge, path, path edge, soil, tuft low/high, flowers, sky top/middle/bottom, sun, light from above/below
export const PALETTE = [
 {ground:'#86d04c', dark:'#74bf40', path:'#f0d79c', edge:'#c9a864', soil:['#6b4630','#a9744a'], tuft:['#4fa336','#b4ee62'], flowers:['#ff7f9e','#ffe066','#ffffff'], sky:['#2f8df0','#8fd6ff','#eafcff'], sun:'#fff0cf', power:2.7, hemi:['#d2ecff','#7f9a55'], tree:'leaf'},
 {ground:'#4fae5a', dark:'#429a50', path:'#d9b98a', edge:'#9a7748', soil:['#4a3527','#7d5b3e'], tuft:['#1f7a44','#7fe07a'], flowers:['#ffffff','#b8f08a','#ffc8e6'], sky:['#1f7f8c','#7fd8b8','#effff0'], sun:'#fff3c4', power:2.5, hemi:['#c9f5e0','#4f7a4a'], tree:'cedar'},
 {ground:'#4c7f92', dark:'#437385', path:'#c9b3a0', edge:'#7d6a72', soil:['#2b2a4a','#5a5178'], tuft:['#2f6a78','#7fc4c0'], flowers:['#ffd98a','#a9c8ff','#ffb4d0'], sky:['#0c1240','#2b3a8c','#8a6fc4'], sun:'#a9c0ff', power:1.7, hemi:['#7f96ff','#3a3a6a'], tree:'pine'},
 {ground:'#eef6ff', dark:'#dfebfa', path:'#c4d6ea', edge:'#9db6d4', soil:['#46608c','#a3bfe0'], tuft:['#a9c4e4','#ffffff'], flowers:['#8fdcff','#ffffff','#c9b8ff'], sky:['#3f8fe0','#a9dcff','#ffffff'], sun:'#fffaf0', power:2.3, hemi:['#e4f2ff','#9fb8d8'], tree:'snow'},
 {ground:'#8a5a52', dark:'#7b4e48', path:'#d9a878', edge:'#9c6a4c', soil:['#33191d','#7a3d33'], tuft:['#8a3a2c','#ff9a4c'], flowers:['#ffb03c','#ff6a3c','#ffd98a'], sky:['#5a1f3c','#e06a3c','#ffd98a'], sun:'#ffdcae', power:2.6, hemi:['#ffc9a0','#6a3434'], tree:'rock'},
 {ground:'#cfd6f4', dark:'#c1c9ec', path:'#ffe3a0', edge:'#d0a24a', soil:['#4f4a86','#a9a4dc'], tuft:['#8f9ce0','#ffffff'], flowers:['#ffd24a','#c9a8ff','#8fe4ff'], sky:['#2a2f8a','#a47fe0','#ffd0b0'], sun:'#ffeccc', power:2.5, hemi:['#e4dcff','#8f86c0'], tree:'pillar'}
];
const BARE = '~';
// Outline of the land: trace the tiles, then round every corner.
export function outlines(rows) {
 const h = rows.length, w = rows[0].length, land = (x, y) => (rows[y]?.[x] ?? BARE) !== BARE && rows[y][x] !== 'b', next = new Map(), key = (x, y) => x+','+y, loops = [];
 for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (land(x, y)) for (const [a, b, p, q] of [[0, -1, [x, y], [x+1, y]], [1, 0, [x+1, y], [x+1, y+1]], [0, 1, [x+1, y+1], [x, y+1]], [-1, 0, [x, y+1], [x, y]]]) if (!land(x+a, y+b)) { const k = key(...p); next.set(k, [...(next.get(k) || []), q]); }
 while (next.size) {
  const first = next.keys().next().value; let cur = first; const pts = [];
  do { const list = next.get(cur), q = list.pop(); if (!list.length) next.delete(cur); pts.push(q); cur = key(...q); } while (cur !== first && next.has(cur));
  let p = pts.filter(([x, y], i) => { const a = pts.at(i-1), b = pts[(i+1)%pts.length]; return (x-a[0])*(b[1]-y) !== (y-a[1])*(b[0]-x); });
  for (let k = 0; k < 3; k++) p = p.flatMap((a, i) => { const b = p[(i+1)%p.length]; return [[a[0]*.75+b[0]*.25, a[1]*.75+b[1]*.25], [a[0]*.25+b[0]*.75, a[1]*.25+b[1]*.75]]; });
  let area = 0; p.forEach((a, i) => { const b = p[(i+1)%p.length]; area += a[0]*b[1]-b[0]*a[1]; }); if (area > 4) loops.push(p.map(([x, y]) => [x-.5, y-.5]));
 }
 return loops;
}
// Everything flat, painted once: grass, paths, plaza, ice, rails and the soft shade under trees.
export function paintGround(rows, pal, px) {
 const h = rows.length, w = rows[0].length, tile = (x, y) => rows[y]?.[x] ?? BARE;
 return canvas((w+2)*px, (h+2)*px, (c, W, H) => {
  const r = rng(w*31+h); c.fillStyle = pal.ground; c.fillRect(0, 0, W, H); c.scale(px, px); c.translate(1.5, 1.5); c.lineCap = c.lineJoin = 'round';
  for (let i = 0; i < w*h*1.1; i++) { c.globalAlpha = .35; c.fillStyle = i%3 ? pal.dark : pal.tuft[1]; c.globalAlpha = i%3 ? .4 : .13; c.beginPath(); c.ellipse(r()*w, r()*h, .3+r()*.8, .2+r()*.45, r()*3, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  // One rounded brush for every winding thing: first its border, then its surface.
  const flow = (chars, size, style) => { c.strokeStyle = c.fillStyle = style; c.lineWidth = size; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (chars.includes(tile(x, y))) { c.beginPath(); c.arc(x, y, size/2, 0, TAU); c.fill(); for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) if (chars.includes(tile(x+a, y+b)) && (!a || !b || chars.includes(tile(x+a, y)) || chars.includes(tile(x, y+b)))) { c.beginPath(); c.moveTo(x, y); c.lineTo(x+a, y+b); c.stroke(); } } };
  const way = ',DEv'; flow(way, .98, pal.edge); flow(way, .82, pal.path);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (way.includes(tile(x, y))) for (let i = 0; i < 5; i++) { c.globalAlpha = .35; c.fillStyle = i%2 ? pal.edge : '#ffffff'; c.beginPath(); c.ellipse(x+(r()-.5)*.7, y+(r()-.5)*.7, .03+r()*.05, .025+r()*.03, 0, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  flow('i', 1.3, '#ffffff'); flow('ik*', 1.12, '#7cc9f2'); flow('i', .96, '#a5e2ff');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (tile(x, y) === 'i') { c.strokeStyle = '#ffffff'; c.globalAlpha = .55; c.lineWidth = .03; const a = r()*.5-.25; c.beginPath(); c.moveTo(x-.3+a, y+.25); c.lineTo(x+.1+a, y-.2); if (r() > .5) { c.moveTo(x-.1+a, y+.32); c.lineTo(x+.24+a, y-.06); } c.stroke(); if (r() > .8) { c.strokeStyle = '#4a9fd8'; c.globalAlpha = .4; c.beginPath(); c.moveTo(x-.3, y-.1); c.lineTo(x, y+.05); c.lineTo(x+.1, y+.3); c.moveTo(x, y+.05); c.lineTo(x+.3, y-.15); c.stroke(); } }
  c.globalAlpha = 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (tile(x, y) === 'r') { c.fillStyle = '#5a3a2a'; for (const o of [-.33, 0, .33]) c.fillRect(x+o-.09, y-.36, .18, .72); c.fillStyle = '#c9d4e6'; c.fillRect(x-.5, y-.26, 1, .07); c.fillRect(x-.5, y+.19, 1, .07); }
  // Soft shade where something stands: free contact shadows on every device.
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ('TRPHYWmtfFkn'.includes(tile(x, y))) { const s = 'T'.includes(tile(x, y)) ? .95 : .62, g = c.createRadialGradient(x, y+.1, 0, x, y+.1, s); g.addColorStop(0, '#0a1a3a70'); g.addColorStop(1, '#0a1a3a00'); c.fillStyle = g; c.fillRect(x-1, y-1, 2, 2.2); }
 });
}
// Land you walk on, its rounded rim, and the rock that hangs below it.
export function makeLand(rows, pal, air, px) {
 const group = new T.Group(), w = rows[0].length, h = rows.length, top = living(new T.MeshStandardMaterial({map:paintGround(rows, pal, px), roughness:rows.join('').includes('i') ? .5 : .92}), air), rock = living(matte({roughness:.95, side:T.DoubleSide}), air), r = rng(9);
 for (const loop of outlines(rows)) {
  const shape = new T.Shape(loop.map(([x, y]) => new T.Vector2(x, -y))), g = new T.ShapeGeometry(shape).rotateX(-Math.PI/2), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i)+1.5)/(w+2), 1-(p.getZ(i)+1.5)/(h+2));
  const cap = new T.Mesh(g, top); cap.receiveShadow = true; group.add(cap);
  const cx = loop.reduce((s, q) => s+q[0], 0)/loop.length, cy = loop.reduce((s, q) => s+q[1], 0)/loop.length, n = loop.length, size = Math.sqrt(loop.reduce((s, q) => Math.max(s, (q[0]-cx)**2+(q[1]-cy)**2), 0));
  // Rings going down: a grassy lip, a crumbling wall, then a point.
  const lip = new T.Color(pal.dark), light = new T.Color(pal.soil[1]), deep = new T.Color(pal.soil[0]), rings = [[1, 0, pal.ground], [1.012, -.1, pal.dark], [1.008, -.34, lip], [.985, -.36, light], [.97, -.95, light], [.86, -1.7, light.clone().lerp(deep, .4)], [.66, -2.9, light.clone().lerp(deep, .7)], [.36, -.42*size-1, deep], [.02, -.62*size-1.6, deep]];
  const pos = [], col = [], idx = [], k = new T.Color(), wob = loop.map((_, i) => Math.sin(i*.9)*.5+Math.sin(i*.37+2)*.5+(r()-.5)*.5);
  rings.forEach(([s, y, c], j) => loop.forEach(([x, z], i) => { const m = j < 3 ? 1 : 1+wob[i]*.05*Math.min(4, j-2); pos.push(cx+(x-cx)*s*m, y-(j === 2 ? .1*Math.abs(wob[i]) : j > 3 ? Math.abs(wob[i])*.35 : 0), cy+(z-cy)*s*m); k.set(c).multiplyScalar(j > 3 ? 1+wob[i]*.14 : 1).toArray(col, col.length); }));
  for (let j = 0; j < rings.length-1; j++) for (let i = 0; i < n; i++) { const a = j*n+i, b = j*n+(i+1)%n; idx.push(a, a+n, b, b, a+n, b+n); }
  const side = new T.BufferGeometry(); side.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); side.setAttribute('color', new T.Float32BufferAttribute(col, 3)); side.setIndex(idx); const flat = side.toNonIndexed(); flat.computeVertexNormals(); side.dispose(); group.add(new T.Mesh(flat, rock));
 }
 return group;
}
// --- plants and rocks (drawn many times from one shape) ----------------------
export const TREES = {
 leaf:() => { const l = [at(cyl(.09, .15, .5, '#7a4a2a', '#a96e40', 8), 0, .25, 0)]; for (const [x, y, z, r] of [[0, .8, 0, .46], [.3, .7, .14, .3], [-.3, .74, .1, .3], [.05, .66, .34, .27], [-.04, .74, -.3, .3], [.12, 1.12, .02, .32], [-.16, 1.04, .12, .27]]) l.push(at(ball(r, y > 1 ? '#5fc23c' : '#3c9a36', y > 1 ? '#c8f56a' : '#8fdd4c', r > .4 ? 12 : 9), x, y, z, 0, 0, 0, [1, .9, 1])); return merge(l); },
 cedar:() => merge([at(cyl(.1, .15, .45, '#5a3826', '#7a4f34', 8), 0, .22, 0), ...[[.62, .8, .3, 0], [.52, .74, .72, .5], [.4, .66, 1.12, 1], [.26, .56, 1.5, 1.5]].map(([r, h, y, t]) => at(cone(r, h, '#146b46', '#5fd07a', 9), 0, y+h/2-.05, 0, 0, t))]),
 pine:() => merge([at(cyl(.09, .13, .4, '#3a2c44', '#57456a', 8), 0, .2, 0), ...[[.55, .78, .28, 0], [.44, .7, .7, .5], [.3, .62, 1.1, 1]].map(([r, h, y, t]) => at(cone(r, h, '#17404f', '#4f9a9a', 8), 0, y+h/2-.05, 0, 0, t))]),
 snow:() => merge([at(cyl(.09, .13, .4, '#5a4636', '#7a624a', 8), 0, .2, 0), ...[[.56, .74, .28, 0], [.45, .66, .68, .5], [.31, .58, 1.06, 1]].flatMap(([r, h, y, t]) => [at(cone(r, h, '#2f7a86', '#7fc4c8', 9), 0, y+h/2-.05, 0, 0, t), at(cone(r*.76, h*.72, '#eaf6ff', '#ffffff', 9), 0, y+h*.66, 0, 0, t+.2)])]),
 rock:() => merge([at(lump(.5, '#3f2428', '#8f5a50', 3, .24, 1), 0, .3, 0, .2, 0, 0, [1.1, 1.05, 1]), at(lump(.3, '#4a2a2c', '#a36a58', 5, .24, 1), .34, .18, .2), at(lump(.26, '#5a2a24', '#ff8a3c', 8, .2, 1), -.26, .1, .26, 0, 0, 0, [1, .6, 1])]),
 pillar:() => merge([at(cyl(.4, .44, .2, '#8f8ad0', '#c9c6f0', 8), 0, .1, 0), at(cyl(.27, .31, 1.15, '#a9a6e0', '#f2f0ff', 8), 0, .75, 0), at(cyl(.4, .3, .16, '#d9a63c', '#ffe08a', 8), 0, 1.38, 0), at(ball(.16, '#ffc93a', '#fff2b8', 10), 0, 1.58, 0)])
};
export const boulder = pal => merge([at(lump(.44, pal.soil[0], pal.soil[1], 2, .2, 1), 0, .26, 0, 0, 0, 0, [1.1, .95, 1]), at(lump(.22, pal.soil[0], pal.soil[1], 6, .2, 1), .3, .12, .22)]);
const blade = (x, z, h, lean, turn, low, high) => { const g = new T.ConeGeometry(.062, h, 4); g.translate(0, h/2, 0); return at(paint(g, low, high), x, 0, z, lean, turn, lean*.6); };
export const tallGrass = pal => { const r = rng(5), l = []; for (let i = 0; i < 26; i++) { const a = i*2.4, d = Math.sqrt(i/26)*.52; l.push(blade(Math.cos(a)*d, Math.sin(a)*d, .5+r()*.26, (r()-.5)*.5, r()*3, pal.tuft[0], pal.tuft[1])); } return sunlit(merge(l), .85); };
export const tuft = pal => { const r = rng(3), l = []; for (let i = 0; i < 5; i++) l.push(blade((r()-.5)*.18, (r()-.5)*.14, .13+r()*.1, (r()-.5)*.7, r()*3, pal.dark, pal.tuft[1])); return sunlit(merge(l), .85); };
export const flower = () => { const l = [at(cyl(.012, .012, .16, '#4f9a3c', '#6fc04c', 5), 0, .08, 0)]; for (let i = 0; i < 5; i++) l.push(at(ball(.042, '#ffffff', '#ffffff', 6), Math.cos(i/5*TAU)*.05, .17, Math.sin(i/5*TAU)*.05, 0, 0, 0, [1, .5, 1])); l.push(at(ball(.03, '#ffd24a', '#ffe98a', 6), 0, .185, 0)); return merge(l); };
export const crate = () => { const l = [at(box(.74, .66, .74, '#a8662c', '#e0a052'), 0, .34, 0)]; for (const s of [-1, 1]) for (const [x, z, a] of [[0, s*.375, 0], [s*.375, 0, Math.PI/2]]) l.push(at(box(.78, .1, .04, '#7a4519', '#9a5c26'), x, .1, z, 0, a), at(box(.78, .1, .04, '#8a5020', '#b0702f'), x, .6, z, 0, a), at(box(.09, .62, .045, '#ffcf5a', '#ffe08a'), x+(a ? 0 : 0), .35, z, 0, a)); l.push(at(box(.8, .05, .8, '#c98540', '#f0b768'), 0, .69, 0)); return merge(l); };
// --- buildings --------------------------------------------------------------
export function house() {
 const l = [at(box(1.9, 1.15, 1.6, '#e2cfa4', '#fff4d8'), 0, .57, 0), at(box(1.98, .22, 1.68, '#8a5a34', '#a9713f'), 0, .11, 0)], roof = new T.CylinderGeometry(.02, 1.36, 1, 4, 1).rotateY(Math.PI/4); roof.scale(1.14, 1, .98); l.push(at(paint(roof, '#e0522c', '#ff9a4c'), 0, 1.62, 0));
 for (let i = 0; i < 3; i++) l.push(at(ring(.74+i*.2, .03, '#ffb46a', 4), 0, 1.9-i*.2, 0, Math.PI/2, 0, Math.PI/4, [1.1, .95, 1]));
 for (const [x, z] of [[-.97, .8], [.97, .8], [-.97, -.8], [.97, -.8]]) l.push(at(box(.12, 1.2, .12, '#8a5a34', '#b57a44'), x, .6, z));
 l.push(at(box(.5, .78, .06, '#5a3418', '#8a5426'), .4, .45, .82), at(ball(.035, '#ffd24a', '#fff0b0', 6), .56, .45, .87), at(box(.52, .44, .05, '#ffe9a0', '#fff8dc'), -.42, .66, .82), at(box(.06, .46, .07, '#8a5a34'), -.42, .66, .83), at(box(.56, .05, .08, '#8a5a34'), -.42, .66, .83), at(box(.64, .1, .16, '#c94f7a', '#ff8fb0'), -.42, .4, .88), at(box(.26, .7, .26, '#9a8f8f', '#c9c0bc'), .55, 1.95, -.2));
 // The maker's sign: a golden Bey.
 l.push(at(cyl(.27, .27, .07, '#d9962e', '#ffd24a', 6), 0, 1.36, .82, Math.PI/2), at(cyl(.15, .15, .1, '#2f8df0', '#8fd6ff', 12), 0, 1.36, .84, Math.PI/2)); return merge(l);
}
export const train = () => { const l = []; for (const [i, c, t] of [[-1, '#c9402c', '#ff7a4c'], [0, '#1f56b8', '#4c9cff'], [1, '#1f56b8', '#4c9cff']]) { l.push(at(box(.92, .56, .74, c, t), i, .5, 0), at(box(.98, .08, .8, '#ffc53a', '#ffe08a'), i, .8, 0), at(box(.84, .12, .66, '#e9f2ff', '#ffffff'), i, .9, 0), at(box(.96, .08, .78, '#1a2348'), i, .22, 0)); for (const x of [-.24, .24]) l.push(at(box(.28, .24, .02, '#ffe9a0', '#fff8dc'), i+x, .58, .38), at(cyl(.13, .13, .06, '#20284a', '#5a668f', 12), i+x*1.1, .14, .36, Math.PI/2)); } l.push(at(cyl(.1, .13, .36, '#ffc53a', '#ffe08a', 10), -1.24, 1.02, 0), at(ball(.09, '#fff2b8', '#ffffff', 9), -1.48, .46, 0)); return merge(l); };
export const fence = () => merge([at(box(1.02, .08, .06, '#b57a44', '#e0ab68'), 0, .44, 0), at(box(1.02, .08, .06, '#b57a44', '#e0ab68'), 0, .22, 0), ...[-.36, 0, .36].map(x => at(box(.13, .62, .1, '#a9713f', '#f0c07a'), x, .31, 0))]);
// The battle ring every rival waits in: a real little stadium.
export function arena(accent) {
 const bowl = new T.LatheGeometry([[0, .03], [.7, .06], [1.25, .16], [1.42, .26]].map(p => new T.Vector2(...p)), 48), l = [at(cyl(1.62, 1.74, .16, '#1f2f66', '#3a55a8', 48), 0, .08, 0), paint(bowl, '#16307a', '#4c8cff'), at(ring(1.46, .075, '#ffc53a', 48), 0, .25, 0, Math.PI/2), at(ring(.72, .018, '#ffffff', 40), 0, .075, 0, Math.PI/2), at(ring(1.12, .018, accent, 40), 0, .14, 0, Math.PI/2)];
 for (let i = 0; i < 6; i++) { const a = i/6*TAU+Math.PI/6; l.push(at(cyl(.1, .13, .34, '#d9962e', '#ffe08a', 6), Math.cos(a)*1.52, .22, Math.sin(a)*1.52), at(ball(.08, accent, '#ffffff', 8), Math.cos(a)*1.52, .44, Math.sin(a)*1.52)); } return merge(l);
}
export const gatePosts = (pal, wide) => { const l = [], x = wide/2+.24; for (const s of [-1, 1]) l.push(at(cyl(.13, .18, 2.3, '#b03a26', '#f0683c', 10), s*x, 1.15, 0), at(cyl(.21, .23, .2, '#5a4a5c', '#8f7f92', 10), s*x, .1, 0)); l.push(at(box(wide+1.1, .17, .26, '#b03a26', '#ff7a4c'), 0, 2.26, 0), at(box(wide+1.42, .12, .36, '#2a2f5c', '#4a5aa0'), 0, 2.42, 0), at(box(wide+.7, .1, .16, '#b03a26', '#f0683c'), 0, 2, 0), at(cyl(.17, .17, .08, '#d9962e', '#ffe08a', 6), 0, 2.2, .16, Math.PI/2)); return merge(l); };   // the lower beam clears the tallest hair
export const mill = () => { const l = [at(cyl(.42, .66, 1.9, '#d9c39c', '#fff4dc', 14), 0, .95, 0), at(cyl(.7, .74, .18, '#8a7a72', '#b0a096', 14), 0, .09, 0), at(cone(.58, .62, '#d94a2c', '#ff9a4c', 14), 0, 2.2, 0), at(box(.3, .5, .06, '#5a3418', '#8a5426'), 0, .3, .63, -.1), at(box(.2, .2, .05, '#ffe9a0', '#fff8dc'), 0, 1.1, .55, -.1), at(cyl(.09, .09, .3, '#8a5a34', '#b57a44', 8), 0, 1.72, .5, Math.PI/2)]; return merge(l); };
export const millWheel = () => { const l = [at(cyl(.12, .12, .12, '#d9962e', '#ffe08a', 8), 0, 0, 0, Math.PI/2)]; for (let i = 0; i < 4; i++) { const a = i/4*TAU, sail = merge([at(box(.06, 1.12, .05, '#8a5a34', '#b57a44'), 0, .56, 0), at(box(.34, .82, .02, '#ffffff', '#ffe9c4'), .17, .7, .01), at(box(.34, .07, .03, '#e0522c'), .17, 1.08, .012), at(box(.34, .07, .03, '#e0522c'), .17, .34, .012)]); sail.rotateZ(a); l.push(sail); } return merge(l); };
export const lampPost = () => merge([at(cyl(.2, .26, .16, '#3a3f6a', '#6a72a8', 8), 0, .08, 0), at(cyl(.05, .07, 1.05, '#3a3f6a', '#6a72a8', 8), 0, .62, 0), at(cone(.26, .2, '#b03a26', '#ff7a4c', 6), 0, 1.56, 0), at(cyl(.2, .16, .06, '#d9962e', '#ffe08a', 6), 0, 1.13, 0)]);
export const campfire = () => { const l = []; for (let i = 0; i < 4; i++) l.push(at(cyl(.07, .08, .62, '#5a3418', '#8a5a34', 7), 0, .1, 0, Math.PI/2-.16, i/4*TAU, 0)); for (let i = 0; i < 8; i++) l.push(at(lump(.11, '#6a6472', '#a9a2ae', i+1, .2, 1), Math.cos(i/8*TAU)*.38, .06, Math.sin(i/8*TAU)*.38)); return merge(l); };
export const stone = () => merge([at(lump(.36, '#5a6a72', '#a9bcc0', 2, .1, 2), 0, .46, 0, 0, 0, 0, [.92, 1.5, .72]), at(lump(.2, '#4f8a4a', '#8fd06a', 5, .2, 1), .2, .08, .16)]);
export const crystal = () => { const l = []; for (const [x, z, h, r, tx, tz] of [[0, 0, 1.15, .2, 0, 0], [.22, .08, .76, .14, .1, -.35], [-.22, .05, .84, .15, .05, .34], [.05, .22, .56, .12, .38, 0], [-.06, -.2, .7, .13, -.3, .08]]) { const g = new T.CylinderGeometry(.01, r, h*.35, 6); g.translate(0, h*.82, 0); const b = new T.CylinderGeometry(r, r*.72, h*.65, 6); b.translate(0, h*.33, 0); l.push(at(paint(g, '#8fdcff', '#ffffff'), x, 0, z, tx, 0, tz), at(paint(b, '#4a8fe8', '#a9e6ff'), x, 0, z, tx, 0, tz)); } return merge(l); };
export const fanFrame = () => merge([at(ring(.46, .07, '#c9402c', 24), 0, .62, 0), at(cyl(.24, .3, .16, '#4a3f4a', '#7a6c78', 10), 0, .08, 0), at(ring(.47, .025, '#ffc53a', 24), 0, .62, .06)]);
export const fanWheel = () => { const l = [at(ball(.1, '#d9962e', '#ffe08a', 10), 0, 0, 0)]; for (let i = 0; i < 5; i++) { const b = box(.15, .32, .03, '#dfe9f5', '#ffffff'); b.rotateY(.5); b.translate(0, .24, 0); b.rotateZ(i/5*TAU); l.push(b); } return merge(l); };
export const ventRim = () => merge([at(paint(new T.TorusGeometry(.33, .1, 8, 18), '#4a2a2c', '#a3604c'), 0, .05, 0, Math.PI/2, 0, 0, [1, 1, .8]), at(cyl(.3, .3, .02, '#ff7a2c', '#ffb04c', 18), 0, .03, 0)]);
export const kite = c => merge([at(paint(new T.CylinderGeometry(.44, .44, .02, 4), c, c), 0, 0, 0, 0, 0, 0, [.8, 1, 1.25]), at(box(.03, .03, 1.1, '#8a5a34'), 0, .02, 0), at(box(.7, .03, .03, '#8a5a34'), 0, .02, -.02), ...[1, 2, 3, 4].map(i => at(box(.13, .02, .07, i%2 ? '#ffffff' : c), Math.sin(i)*.05, 0, .6+i*.17))]);
export const hushling = () => merge([at(lump(.3, '#4a3f7a', '#8f82c8', 2, .08, 2), 0, .33, 0, 0, 0, 0, [1.08, .95, 1]), ...[-1, 1].flatMap(s => [at(ball(.085, '#ffffff', '#ffffff', 9), s*.115, .38, .235), at(ball(.045, '#1a1238', '#1a1238', 7), s*.11, .36, .3), at(box(.17, .06, .06, '#5a4c90'), s*.115, .44, .27, .3), at(ball(.09, '#3a3066', '#5a4c90', 8), s*.13, .06, .04)]), at(ball(.09, '#6a5ca8', '#a99ce0', 8), .06, .66, 0)]);
export const breeze = () => { const l = [ball(.16, '#8ff5e0', '#ffffff', 12), ...[-1, 1].map(s => at(ball(.026, '#14405a', '#14405a', 6), s*.055, .02, .148))]; for (let i = 0; i < 9; i++) { const a = i*.52; l.push(at(ball(.1-i*.009, '#6fe8d8', '#d9fff6', 8), Math.sin(a)*.09*(i/6), .1+i*.03, -.1-Math.cos(a)*.03-i*.026)); } return merge(l); };
export const letter = () => merge([box(.42, .03, .3, '#fff4dc', '#ffffff'), at(box(.3, .035, .02, '#d9b98a'), -.07, 0, -.06, 0, .6), at(box(.3, .035, .02, '#d9b98a'), .07, 0, -.06, 0, -.6), at(cyl(.05, .05, .045, '#d92c3c', '#ff5a5a', 10), 0, 0, .01)]);
export const bird = c => merge([at(ball(.17, c, '#ffffff', 12), 0, .17, 0, 0, 0, 0, [1, .95, 1.1]), at(cone(.035, .09, '#ff9a2c', '#ffc53a', 6), 0, .19, .2, Math.PI/2), ...[-1, 1].flatMap(s => [at(ball(.022, '#14182c', '#14182c', 6), s*.075, .235, .145), at(ball(.075, c, c, 8), s*.16, .17, -.01, 0, 0, 0, [.4, .8, 1.2])]), at(cone(.06, .12, c, c, 5), 0, .22, -.19, -1.9)]);
