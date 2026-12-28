// The pen: turns lists of points into smooth shapes, tapered ink, cel shade and rim light, as plain SVG strings.
// A point is [x, y]; [x, y, 1] is a corner. Runs in the page and in Node.
const f = n => { const v = Math.round(n*10)/10; return Object.is(v, -0) ? '0' : String(v); };
const sub = (a, b) => [a[0]-b[0], a[1]-b[1]], len = a => Math.hypot(a[0], a[1]), mix = (a, b, k) => [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k];
export const lerp = (a, b, k) => a+(b-a)*k;
export const shift = (pts, x, y) => pts.map(p => [p[0]+x, p[1]+y, p[2]]);
export const flip = (pts, cx) => pts.map(p => [2*cx-p[0], p[1], p[2]]);
export const morph = (a, b, k) => a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k), p[2]]);
export const turn = (pts, cx, cy, r) => { const c = Math.cos(r), s = Math.sin(r); return pts.map(p => [cx+(p[0]-cx)*c-(p[1]-cy)*s, cy+(p[0]-cx)*s+(p[1]-cy)*c, p[2]]); };

// One smooth run (centripetal Catmull-Rom) as cubic segments [p0, c1, c2, p3].
function run(p, loop=false) {
 const n = p.length, out = []; if (n < 2) return out; if (n === 2 && !loop) return [[p[0], mix(p[0], p[1], 1/3), mix(p[0], p[1], 2/3), p[1]]];
 const at = i => loop ? p[(i+n)%n] : p[i], end = loop ? n : n-1;
 for (let i = 0; i < end; i++) {
  const p0 = at(i-1), p1 = at(i), p2 = at(i+1), p3 = at(i+2), d2 = Math.sqrt(len(sub(p2, p1))) || .01; let b1, b2;
  if (p0) { const d1 = Math.sqrt(len(sub(p1, p0))) || .01, k = 3*d1*(d1+d2), c = 2*d1*d1+3*d1*d2+d2*d2; b1 = [0, 1].map(j => (d1*d1*p2[j]-d2*d2*p0[j]+c*p1[j])/k); }
  if (p3) { const d3 = Math.sqrt(len(sub(p3, p2))) || .01, k = 3*d3*(d3+d2), c = 2*d3*d3+3*d3*d2+d2*d2; b2 = [0, 1].map(j => (d3*d3*p1[j]-d2*d2*p3[j]+c*p2[j])/k); }
  if (!b1) { const q = mix(p2, b2, 1.5); b1 = mix(p1, q, 2/3); } if (!b2) { const q = mix(p1, b1, 1.5); b2 = mix(p2, q, 2/3); }
  out.push([p1, b1, b2, p2]);
 }
 return out;
}
// Split a point list at its corners: each run is drawn as one stroke of the pen.
export function runs(pts, closed) {
 if (!closed) { const out = []; let cur = [pts[0]]; for (let i = 1; i < pts.length; i++) { cur.push(pts[i]); if (pts[i][2] && i < pts.length-1) { out.push(run(cur)); cur = [pts[i]]; } } out.push(run(cur)); return out; }
 const k = pts.findIndex(p => p[2]); if (k < 0) return [run(pts, true)];
 const q = [...pts.slice(k), ...pts.slice(0, k), pts[k]]; return runs(q, false);
}
const seg = list => list.map(s => `C${f(s[1][0])} ${f(s[1][1])} ${f(s[2][0])} ${f(s[2][1])} ${f(s[3][0])} ${f(s[3][1])}`).join('');
export const area = pts => { const r = runs(pts, true); return `M${f(r[0][0][0][0])} ${f(r[0][0][0][1])}`+r.map(seg).join('')+'Z'; };
export const open = pts => { const r = runs(pts, false); return `M${f(r[0][0][0][0])} ${f(r[0][0][0][1])}`+r.map(seg).join(''); };
function sample(list, step=7) {
 const out = [];
 for (const [a, b, c, d] of list) { const L = len(sub(b, a))+len(sub(c, b))+len(sub(d, c)), n = Math.max(5, Math.min(36, Math.ceil(L/(L < 90 ? 4 : step)))); for (let i = out.length ? 1 : 0; i <= n; i++) { const t = i/n, u = 1-t; out.push([0, 1].map(j => u*u*u*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t*t*t*d[j])); } }
 let s = 0; const dist = out.map((p, i) => i ? s += len(sub(p, out[i-1])) : 0);
 return out.map((p, i) => { const a = out[Math.max(0, i-1)], b = out[Math.min(out.length-1, i+1)], t = sub(b, a), l = len(t) || 1; return {p, n:[-t[1]/l, t[0]/l], t:dist[i]/(s || 1), s:dist[i], L:s}; });
}
// A swelling line: width at each sample from `w(sample)`. `side` slides the line across the path (-1..1).
function swell(list, w, side=0) {
 const pts = sample(list), L = [], R = [];
 for (const q of pts) { const h = Math.max(0, w(q))/2, o = side*h; L.push([q.p[0]+q.n[0]*(h+o), q.p[1]+q.n[1]*(h+o)]); R.push([q.p[0]-q.n[0]*(h-o), q.p[1]-q.n[1]*(h-o)]); }
 const poly = [...L, ...R.reverse()]; let d = `M${f(poly[0][0])} ${f(poly[0][1])}`; for (let i = 1; i < poly.length; i++) d += `L${f(poly[i][0])} ${f(poly[i][1])}`; return d+'Z';
}
// The point a fraction k along a line of points.
export function along(pts, k) { const q = sample(runs(pts, false).flat(), 12), i = q.findIndex(v => v.t >= k); if (i <= 0) return i ? q[q.length-1].p : q[0].p; const a = q[i-1], b = q[i]; return mix(a.p, b.p, (k-a.t)/(b.t-a.t || 1)); }
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : Math.sin(x*Math.PI/2);
// `a` and `b`: how thick the two ends are; `ta`, `tb`: how much of the line each taper takes.
export const taper = (w, {a=.12, b=.12, ta=.35, tb=.35}={}) => q => w*Math.min(lerp(a, 1, ease(q.t/ta)), lerp(b, 1, ease((1-q.t)/tb)));
export const ink = (pts, w, color, o={}) => `<path d="${runs(pts, false).map(r => swell(r, taper(w, o))).join('')}" fill="${color}"${o.op ? ` opacity="${o.op}"` : ''}/>`;
// An outline that presses harder away from the light and thins out at the corners.
export function outline(pts, w, color, {closed=true, light=[-.6, -.8], a=.42, press=.55}={}) {
 let turnSum = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i+1)%pts.length]; turnSum += p[0]*q[1]-q[0]*p[1]; } const out = turnSum > 0 ? -1 : 1, rs = runs(pts, closed), smooth = closed && !pts.some(p => p[2]);
 return `<path d="${rs.map(r => swell(r, q => { const k = (q.n[0]*light[0]+q.n[1]*light[1])*out, e = smooth ? 1 : Math.min(lerp(a, 1, ease(q.s/Math.min(60, q.L*.4))), lerp(a, 1, ease((q.L-q.s)/Math.min(60, q.L*.4)))); return w*e*(1-press*Math.max(0, k)+.25*Math.max(0, -k)); })).join('')}" fill="${color}" stroke="${color}" stroke-width=".8" stroke-linejoin="round"/>`;
}
// Light caught on one side of a shape: a band just inside the edge, widest where the edge faces `dir`.
export function rim(pts, w, color, {dir=[1, -.25], pow=1.5, op=1, closed=true}={}) { // draw it inside P.clip, or half of it lies outside the shape
 let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i+1)%pts.length]; s += p[0]*q[1]-q[0]*p[1]; } const out = s > 0 ? -1 : 1, m = Math.hypot(...dir);
 return `<path d="${runs(pts, closed).map(r => swell(r, q => { const k = (q.n[0]*dir[0]+q.n[1]*dir[1])/m*out; return 2*w*Math.pow(Math.max(0, k), pow)*(pts.some(p => p[2]) ? ease(Math.min(q.s, q.L-q.s)/70) : 1); })).join('')}" fill="${color}" opacity="${op}"/>`;
}
// Colours, defs and clips for one drawing. Ids carry the drawing's name so several can share a page.
export function sheet(id) {
 let n = 0; const stops = s => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join(''), P = {};
 let defs = '';
 P.lin = (x1, y1, x2, y2, ...s) => { const k = `${id}${n++}`; defs += `<linearGradient id="${k}" gradientUnits="userSpaceOnUse" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}">${stops(s)}</linearGradient>`; return `url(#${k})`; };
 P.rad = (x, y, r, ...s) => { const k = `${id}${n++}`; defs += `<radialGradient id="${k}" gradientUnits="userSpaceOnUse" cx="${f(x)}" cy="${f(y)}" r="${f(r)}">${stops(s)}</radialGradient>`; return `url(#${k})`; };
 // A soft spot of colour with no edge.
 P.glow = (x, y, a, b, c, op=1) => { const k = `${id}${n++}`; defs += `<radialGradient id="${k}">${stops([[0, c, op], [.45, c, op*.55], [1, c, 0]])}</radialGradient>`; return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="url(#${k})"/>`; };
 P.fill = (pts, c, op) => `<path d="${area(pts)}" fill="${c}"${op == null ? '' : ` opacity="${op}"`}/>`;
 P.clip = (pts, inner) => { const k = `${id}${n++}`; defs += `<clipPath id="${k}"><path d="${area(pts)}"/></clipPath>`; return `<g clip-path="url(#${k})">${inner}</g>`; };
 P.oval = (x, y, a, b, c, {r=0, op}={}) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}"${r ? ` transform="rotate(${f(r)} ${f(x)} ${f(y)})"` : ''}${op == null ? '' : ` opacity="${op}"`}/>`;
 // Cel shading for a simple volume: shade everywhere, then the lit colour slid towards the light, then a glint slid further.
 P.cel = (pts, [deep, base, hi], {by=[-14, -12], hiBy=[-46, -34], mid, line, w=6, extra='', rimC, rimW=9, rimDir, over='', op}={}) => P.fill(pts, deep)+P.clip(pts, (mid ? P.fill(shift(pts, by[0]*.72, by[1]*.72), mid) : '')+P.fill(shift(pts, ...by), base)+(hi ? P.clip(shift(pts, ...by), P.fill(shift(pts, ...hiBy), hi)) : '')+extra+(rimC ? rim(pts, rimW, rimC, {dir:rimDir || [1, -.2], op:op ?? .85}) : ''))+over+(line ? outline(pts, w, line) : '');
 P.defs = () => `<defs>${defs}</defs>`;
 P.g = (name, inner, more='') => `<g data-part="${name}"${more}>${inner}</g>`;
 return P;
}
