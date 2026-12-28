// Paints the drawings on a canvas, at once. The pen writes a small, fixed set of SVG: paths, ovals, clips, two kinds of gradient.
// Reading that set here needs no picture to decode, so a face is ready in the same frame, on every browser.
const cache = new Map(), path = d => { let p = cache.get(d); if (!p) { if (cache.size > 900) cache.clear(); cache.set(d, p = new Path2D(d)); } return p; };
const read = s => { const o = {}; for (const [, k, v] of s.matchAll(/([\w-]+)="([^"]*)"/g)) o[k] = v; return o; }, id = v => v?.startsWith('url(#') ? v.slice(5, -1) : null;
export function move(x, t) { for (const [, name, list] of t.matchAll(/(\w+)\(([^)]*)\)/g)) { const [a, b=0, c=0] = list.split(/[ ,]+/).map(Number); if (name === 'translate') x.translate(a, b); else if (name === 'scale') x.scale(a, b || a); else if (name === 'rotate') { x.translate(b, c); x.rotate(a*Math.PI/180); x.translate(-b, -c); } } }
const fade = (g, stops) => { for (const s of stops) { const n = parseInt(s['stop-color'].slice(1).padEnd(6, '0'), 16), c = s['stop-color'].length === 4 ? s['stop-color'] : `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${s['stop-opacity'] ?? 1})`; g.addColorStop(+s.offset, c); } return g; };
export function brush(x, svg) {
 const defs = {}; let grad = null, clip = null, inDefs = false; const depth = [], skip = [];
 for (const [, close, tag, rest] of svg.matchAll(/<(\/?)(\w+)([^>]*)>/g)) {
  if (tag === 'defs') { inDefs = !close; continue; }
  if (close) { if (tag === 'g') x.restore(); if (/Gradient$/.test(tag)) grad = null; if (tag === 'clipPath') clip = null; continue; }
  const a = read(rest);
  if (/Gradient$/.test(tag)) { grad = defs[a.id] = {...a, line:tag[0] === 'l', stops:[]}; continue; }
  if (tag === 'stop') { grad.stops.push(a); continue; }
  if (tag === 'clipPath') { clip = a.id; continue; }
  if (inDefs) { if (clip) defs[clip] = path(a.d); continue; }
  if (tag === 'g') { x.save(); if (a.transform) move(x, a.transform); if (a['clip-path']) x.clip(defs[id(a['clip-path'])]); if (a.opacity) x.globalAlpha *= +a.opacity; continue; }
  if (tag === 'svg') continue;
  const shade = id(a.fill), k = shade && defs[shade], plain = !k || k.gradientUnits, alpha = x.globalAlpha; if (a.opacity) x.globalAlpha *= +a.opacity;
  if (k && plain) x.fillStyle = k.paint ||= fade(k.line ? x.createLinearGradient(+k.x1, +k.y1, +k.x2, +k.y2) : x.createRadialGradient(+k.cx, +k.cy, 0, +k.cx, +k.cy, +k.r), k.stops); else if (!k) x.fillStyle = a.fill;
  if (a.stroke) { x.strokeStyle = a.stroke; x.lineWidth = +a['stroke-width']; x.lineJoin = a['stroke-linejoin'] || 'miter'; }
  if (tag === 'path') { const p = path(a.d); if (a.fill !== 'none') x.fill(p); if (a.stroke) x.stroke(p); }
  else if (tag === 'rect') x.fillRect(+(a.x || 0), +(a.y || 0), +a.width, +a.height);
  else if (tag === 'ellipse') {
   if (a.transform || !plain) x.save(); if (a.transform) move(x, a.transform);
   if (plain) { x.beginPath(); x.ellipse(+a.cx, +a.cy, +a.rx, +a.ry, 0, 0, Math.PI*2); if (a.fill !== 'none') x.fill(); if (a.stroke) x.stroke(); }
   else { x.translate(+a.cx, +a.cy); x.scale(+a.rx, +a.ry); x.fillStyle = k.paint ||= fade(x.createRadialGradient(0, 0, 0, 0, 0, 1), k.stops); x.beginPath(); x.arc(0, 0, 1, 0, Math.PI*2); x.fill(); }
   if (a.transform || !plain) x.restore();
  }
  x.globalAlpha = alpha;
 }
 void depth; void skip;
}
