// The factory: three places built from the same drawings the simulation walks on (config.js).
// One painted floor, one mesh for everything that stands still, one for the belts.
import * as T from 'three';
import {Toy, hex, ngon, GOLD, INK, WHITE, TAU} from './kit.js';
import {plastic} from './cast.js';

const {sin, cos, PI, floor, min, max, hypot} = Math, rnd = i => { const x = sin(i*127.1+311.7)*43758.5453; return x-floor(x); };
export const LOOK = {
 dock:{sky:'#0b1240', floor:['#3350a6', '#2e4998'], line:'#6fa8ff', trim:'#ffc42e', wall:hex('#22388c'), cap:hex('#ffc42e'), low:hex('#ffb02e'), sun:'#fff1d6', fill:['#a9c4ff', '#2b2a78']},
 paint:{sky:'#1a1046', floor:['#4a55ae', '#434da2'], line:'#9fb0ff', trim:'#ff7fd0', wall:hex('#3a2d90'), cap:hex('#ff7fd0'), low:hex('#35c8ff'), sun:'#fff0e4', fill:['#c3c2ff', '#3a2470']},
 clock:{sky:'#071a34', floor:['#1f6478', '#1b5a6e'], line:'#8fe0d8', trim:'#ffb52e', wall:hex('#164a66'), cap:hex('#ffb52e'), low:hex('#d98a1e'), sun:'#ffeccb', fill:['#a8e4ec', '#1c2a66']}
};
const PX = 72;

// The floor is a picture: plates, lines, puddles, and a soft shade at the foot of everything that stands.
function paintFloor(map, place, L) {
 const {W, H, tiles} = map, c = document.createElement('canvas'); c.width = W*PX; c.height = H*PX; const g = c.getContext('2d'); g.scale(PX, PX);
 const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
 g.fillStyle = L.floor[1]; g.fillRect(0, 0, W, H);
 if (place === 'clock') {
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { g.fillStyle = (i+j)%2 ? L.floor[0] : L.floor[1]; g.fillRect(i, j, 1, 1); }
  g.save(); g.translate(W/2, H/2); g.lineWidth = .09; for (const r of [2.1, 5.9, 6.5]) { g.strokeStyle = 'rgba(255,196,80,.75)'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
  g.fillStyle = 'rgba(10,40,70,.22)'; g.beginPath(); g.arc(0, 0, 5.85, 0, TAU); g.fill(); for (let i = 0; i < 60; i++) { const big = i%5 === 0; g.save(); g.rotate(i/60*TAU); g.fillStyle = big ? 'rgba(255,205,96,.95)' : 'rgba(255,205,96,.45)'; g.fillRect(-(big ? .09 : .03), -5.75, big ? .18 : .06, big ? .75 : .32); g.restore(); } g.restore();
 } else for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) {
  const k = rnd(i*31+j*7); g.fillStyle = L.floor[k > .5 ? 0 : 1]; rr(i+.03, j+.03, 1.94, 1.94, .14); g.fill(); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = .035; rr(i+.07, j+.07, 1.86, 1.86, .12); g.stroke(); g.strokeStyle = 'rgba(8,12,50,.28)'; g.lineWidth = .05; rr(i, j, 2, 2, .16); g.stroke();
  if (place === 'dock') { g.fillStyle = 'rgba(8,12,50,.25)'; for (const [a, b] of [[.22, .22], [1.78, .22], [.22, 1.78], [1.78, 1.78]]) { g.beginPath(); g.arc(i+a, j+b, .05, 0, TAU); g.fill(); } }
 }
 if (place !== 'clock') { // the honeycomb of the house in the middle
  g.save(); g.translate(W/2, H/2); g.lineWidth = .1; g.strokeStyle = L.line; g.globalAlpha = .5; for (const [x, y] of [[0, 0], [1.56, .9], [1.56, -.9], [-1.56, .9], [-1.56, -.9], [0, 1.8], [0, -1.8]]) { g.beginPath(); ngon(6, .95).forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a+x, b+y)); g.closePath(); g.stroke(); } g.globalAlpha = .16; g.fillStyle = L.trim; g.beginPath(); ngon(6, .8).forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)); g.fill(); g.restore();
 }
 if (place === 'paint') { const tones = ['#ff7fd0', '#ffd23e', '#35c8ff', '#5fdc3a', '#ff7a1a']; g.globalAlpha = .5; for (let k = 0; k < 26; k++) { const x = rnd(k*3)*W, y = rnd(k*5+1)*H, r = .12+rnd(k*7)*.34; g.fillStyle = tones[k%5]; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); for (let q = 0; q < 6; q++) { const a = rnd(k*11+q)*TAU, d = r*(1.2+rnd(k+q*9)*.9); g.beginPath(); g.arc(x+cos(a)*d, y+sin(a)*d, r*.22, 0, TAU); g.fill(); } } g.globalAlpha = 1; }
 // Puddles melt together.
 const wet = []; tiles.forEach((t, k) => t.paint && wet.push([k%W+.5, floor(k/W)+.5])); if (wet.length) for (const [grow, tone, dy] of [[.1, 'rgba(70,10,70,.45)', .07], [.04, '#e0309a', 0], [-.12, '#ff5fbe', -.04]]) { g.fillStyle = tone; for (const [x, y] of wet) { g.beginPath(); g.arc(x, y+dy, .72+grow+rnd(x*9+y)*.1, 0, TAU); g.fill(); } }
 if (wet.length) { g.fillStyle = 'rgba(255,255,255,.55)'; wet.forEach(([x, y], k) => { if (k%3) return; g.save(); g.translate(x-.18, y-.26); g.rotate(-.5); g.beginPath(); g.ellipse(0, 0, .2, .06, 0, 0, TAU); g.fill(); g.restore(); }); }
 // Shade where things meet the floor.
 const shade = (x, y, w, h, a) => { g.save(); g.shadowColor = `rgba(4,6,34,${a})`; g.shadowBlur = PX*.5; g.fillStyle = `rgba(4,6,34,${a})`; g.fillRect(x, y, w, h); g.restore(); };
 tiles.forEach((t, k) => { if (t.solid) shade(k%W+.06, floor(k/W)+.06, .88, .88, .5); }); for (const q of [[-1, -1, W+2, 1], [-1, -1, 1, H+2], [W, -1, 1, H+2], [-1, H, W+2, 1]]) shade(...q, .55);
 const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true; return tex;
}
function beltPicture() {
 const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#1b2354'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#252f6c'; for (let i = 0; i < 4; i++) g.fillRect(i*32, 0, 15, 128);
 g.strokeStyle = '#39d0ff'; g.lineWidth = 15; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(42, 26); g.lineTo(84, 64); g.lineTo(42, 102); g.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
}
// Neighbouring tiles of one kind become one big thing.
function blocks(map, kind) {
 const {W, H, tiles} = map, used = new Set(), out = [], is = (i, j) => i < W && j < H && tiles[j*W+i].solid === kind && !used.has(j*W+i);
 for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { if (!is(i, j)) continue; let w = 1, h = 1; while (is(i+w, j)) w++; while (Array.from({length:w}, (_, k) => is(i+k, j+h)).every(Boolean)) h++; for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) used.add((j+b)*W+i+a); out.push({x:i+w/2-W/2, z:j+h/2-H/2, w, h, n:out.length}); }
 return out;
}
const CARD = hex('#d99a55'), CARD2 = hex('#c27f3c'), TAPE = hex('#ffe2a8'), TAPES = ['#35c8ff', '#ffc42e', '#ff5d9e', '#5fdc3a'].map(hex), CANS = ['#ff4fa8', '#35c8ff', '#ffd23e', '#5fdc3a', '#ff7a1a'].map(hex), TIN = hex('#c9d6ea'), BRASS = hex('#e09a2c'), WOOD = hex('#7a4428');
function parcel(K, x, y, z, w, h, d, n, turn=0) { const tape = TAPES[n%4]; K.at([x, y+h/2, z], [0, turn, 0], 1, () => { K.box([0, 0, 0], [w, h, d], n%2 ? CARD : CARD2, {b:.05, top:hex('#eab577')}); K.box([0, 0, 0], [w*.18, h+.02, d+.02], tape, {b:.02}); K.plate(ngon(6, min(w, h)*.2), {p:[w*.28, 0, d/2+.01], depth:.015, color:GOLD, rim:INK}); }); }
function gear(K, x, y, z, r, h, color, {teeth=10, turn=0, flat=true}={}) { K.at([x, y+h/2, z], flat ? [0, turn, 0] : [PI/2, turn, 0], 1, () => { K.rod(r*.82, h, color, {n:22, round:.15}); for (let i = 0; i < teeth; i++) { const a = i/teeth*TAU; K.box([cos(a)*r*.88, 0, sin(a)*r*.88], [r*.3, h*.92, r*.3], color, {b:.05, r:[0, -a, 0]}); } K.rod(r*.5, h+.05, INK, {n:16, round:.1}); K.rod(r*.36, h+.12, GOLD, {n:12, round:.15, glow:.15}); }); }

function stand(K, map, place, L) {
 const {W, H} = map, hw = W/2, hh = H/2, rail = L.wall.map(v => v*1.9+.02);
 for (const b of blocks(map, 'tall')) {
  if (place === 'dock') { // a big parcel, and a smaller one on top
   parcel(K, b.x, 0, b.z, b.w-.1, 1.15, b.h-.1, b.n, (rnd(b.n)-.5)*.04); if (b.w > 1 || b.h > 1) parcel(K, b.x+(rnd(b.n+3)-.5)*.5, 1.15, b.z-.1, b.w*.52, .62, b.h*.5, b.n+1, (rnd(b.n+8)-.5)*.7);
  } else { K.box([b.x, .6, b.z], [b.w-.06, 1.2, b.h-.06], place === 'clock' ? WOOD : L.wall, {b:.09, top:place === 'clock' ? hex('#a2603a') : undefined}); K.box([b.x, 1.22, b.z], [b.w, .12, b.h], L.cap, {b:.04, glow:.12}); K.box([b.x, .1, b.z], [b.w, .16, b.h], L.cap, {b:.04}); }
 }
 map.tiles.forEach((t, k) => {
  const x = k%W-hw+.5, z = floor(k/W)-hh+.5; if (t.solid !== 'round') return;
  if (place === 'clock') { gear(K, x, 0, z, .62, .42, BRASS, {turn:rnd(k)}); gear(K, x, .44, z, .5, .34, hex('#58c8c0'), {turn:rnd(k+4), teeth:8}); }
  else { const tone = CANS[k%5]; K.lathe([[0, 0], [.47, 0], [.5, .06], [.47, .12], [.47, .9], [.5, .96], [.47, 1.02], [.41, 1.02], [.4, .92], [0, .92]], p => p[1] > .9 && hypot(p[0], p[2]) < .42 ? tone : TIN, {p:[x, 0, z], n:18}); K.rod(.478, .46, tone, {p:[x, .5, z], n:18, round:.05}); K.orb([x, .9, z], [.36, .05, .36], {color:tone, glow:.25, n:12}); K.sweep([[x+.45, .95, z+.1], [x+.5, .7, z+.12], [x+.48, .45, z+.1]], {w:[.07, .07, .05], n:7, seg:4, up:[0, 0, 1], color:tone, glow:.15}); }
 });
 for (const b of blocks(map, 'low')) { K.box([b.x, .24, b.z], [b.w-.04, .36, b.h*.5], INK, {b:.06}); const n = Math.round(b.w*2); for (let i = 0; i < n; i++) K.box([b.x-b.w/2+(i+.5)*b.w/n, .3, b.z], [b.w/n*.62, .3, b.h*.56], i%2 ? L.low : WHITE, {b:.05}); for (const s of [-1, 1]) K.rod(.17, .62, L.cap, {p:[b.x+s*(b.w/2-.12), .31, b.z], n:10, glow:.15}); }
 // Walls: high behind, knee-high at the sides, a lip in front so nothing hides.
 K.box([0, .8, -hh-.3], [W+1.2, 1.6, .6], L.wall, {b:.1}); K.box([0, 1.64, -hh-.3], [W+1.4, .14, .8], rail, {b:.05}); K.box([0, 1.66, -hh+.03], [W+1.2, .1, .1], L.cap, {b:.03, glow:.35}); for (const s of [-1, 1]) { K.box([s*(hw+.3), .4, 0], [.6, .8, H+.6], L.wall, {b:.1}); K.box([s*(hw+.3), .84, .1], [.76, .12, H+.8], rail, {b:.05}); K.box([s*(hw-.02), .86, .1], [.1, .1, H+.6], L.cap, {b:.03, glow:.35}); } K.box([0, .08, hh+.3], [W+1.2, .3, .6], rail, {b:.08}); K.box([0, .24, hh+.05], [W+.1, .1, .1], L.cap, {b:.03, glow:.35});
 for (let i = 0; i < 11; i++) { const x = (i-5)*(W/11); K.plate(ngon(6, .42), {p:[x, .82, -hh+.02], depth:.05, bevel:.78, color:i%2 ? L.cap : hex('#35c8ff'), rim:INK, glow:i%2 ? .35 : .7}); }
 // What stands outside. Never in front.
 const back = -hh-1.2;
 if (place === 'dock') { for (let s = -2; s < 3; s++) { const x = s*6.2; for (const y of [0, 2.1, 4.2]) K.box([x, y+.06, back-1], [5.6, .14, 1.7], hex('#4f6fe0'), {b:.04}); for (const a of [-2.75, 2.75]) K.box([x+a, 2.6, back-1], [.16, 5.4, 1.6], hex('#d98a1e'), {b:.04}); for (const y of [.14, 2.24, 4.34]) { let at = -2.5, n = s*7+y*3+40; while (at < 2.1) { const w = .7+rnd(n)*.8, h = .6+rnd(n+1)*.9; if (rnd(n+2) > .14) parcel(K, x+at+w/2, y, back-1, w, h, 1+rnd(n+3)*.3, floor(rnd(n+5)*8)); at += w+.1; n += 1.7; } } } }
 if (place === 'paint') for (let i = 0; i < 9; i++) { const x = (i-4)*3.3, tone = CANS[(i+1)%5], h = 2.4+rnd(i+2)*2; K.lathe([[0, 0], [1.25, 0], [1.3, .12], [1.2, .2], [1.2, h], [1.3, h+.1], [1.16, h+.2], [1.12, h-.1], [0, h-.1]], TIN, {p:[x, 0, back-1.3], n:20}); K.rod(1.215, h*.5, tone, {p:[x, h*.5, back-1.3], n:20, round:.02}); K.orb([x, h+.02, back-1.3], [1.1, .16, 1.1], {color:tone, glow:.3, n:16}); for (let q = 0; q < 3; q++) { const a = PI*.3+q*.45; K.sweep([[x+cos(a)*1.18, h+.16, back-1.3+sin(a)*1.18], [x+cos(a)*1.3, h-.3, back-1.3+sin(a)*1.3], [x+cos(a)*1.28, h-.8-rnd(i*3+q)*.9, back-1.3+sin(a)*1.28]], {w:[.2, .16, .13], n:8, seg:5, up:[0, 0, 1], color:tone, glow:.2}); } }
 if (place === 'clock') { K.box([0, 3.1, back-2.4], [W+8, 6.4, .5], hex('#123f5c'), {b:.1}); for (let i = 0; i < 7; i++) K.box([(i-3)*4.6, 3.1, back-2.05], [.4, 6.4, .3], BRASS, {b:.06}); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) gear(K, s*(hw+1.7+rnd(i)*.3), 0, -hh+3+i*5, .95, .5, i%2 ? BRASS : hex('#58c8c0'), {turn:rnd(i+2)}); }
 else for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -hh+1.4+i*3.4; if (place === 'dock') parcel(K, s*(hw+1.7+rnd(i+s)*.3), 0, z, 1.3, .8+rnd(i*3)*.6, 1.2, i+2, rnd(i+5)*.6); else K.rod(.55, 1+rnd(i)*.5, CANS[(i+(s > 0 ? 2 : 0))%5], {p:[s*(hw+1.6), .5, z], n:16}); }
}

export class Room {
 constructor(map, place) {
  const L = this.look = LOOK[place]; this.place = place; this.group = new T.Group(); this.trash = []; const {W, H} = map, keep = x => (this.trash.push(x), x), put = (geo, mat, y=0) => { const m = new T.Mesh(keep(geo), mat); m.position.y = y; m.receiveShadow = true; this.group.add(m); return m; };
  const floorMap = keep(paintFloor(map, place, L)), ground = put(new T.PlaneGeometry(W, H).rotateX(-PI/2), keep(new T.MeshStandardMaterial({map:floorMap, roughness:.62, metalness:.02})));
  ground.name = 'floor'; put(new T.PlaneGeometry(90, 60).rotateX(-PI/2), keep(new T.MeshStandardMaterial({color:new T.Color(L.sky).lerp(new T.Color(L.floor[1]), .25), roughness:.9})), -.06);
  const K = new Toy(); stand(K, map, place, L); this.solid = put(K.geometry(), keep(plastic({instance:false, rim:.3}))); this.solid.castShadow = true;
  // Belts run along their own length, so one moving picture serves every direction.
  const pos = [], uv = [], idx = [], rim = new Toy(); map.tiles.forEach((t, k) => { if (!t.belt) return; const x = k%W-W/2+.5, z = floor(k/W)-H/2+.5, [dx, dz] = t.belt, n = pos.length/3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x+a/2, 0, z+b/2); uv.push((a/2)*dx+(b/2)*dz+.5+(x*dx+z*dz)%1, (a/2)*-dz+(b/2)*dx+.5); } idx.push(n, n+2, n+1, n, n+3, n+2);
   for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = map.tiles[(floor(k/W)+b)*W+k%W+a]; if (!q?.belt) rim.box([x+a*.5, .05, z+b*.5], [a ? .09 : 1.02, .1, b ? .09 : 1.02], GOLD, {b:.02}); } });
  if (pos.length) { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); this.belt = keep(beltPicture()); put(geo, keep(new T.MeshStandardMaterial({map:this.belt, emissiveMap:this.belt, emissive:'#5a7cff', emissiveIntensity:.4, roughness:.6})), .025); put(rim.geometry(), this.solid.material); }
  // Big slow wheels behind the wall of the Clock Heart.
  this.wheels = []; if (place === 'clock') for (const [x, y, r, way] of [[-8, 3.4, 2.2, 1], [-4.6, 4.9, 1.5, -1.47], [0, 3.6, 2.6, 1], [4.4, 4.7, 1.6, -1.6], [8.1, 3.3, 2.2, 1]]) { const G = new Toy(); gear(G, 0, -.25, 0, r, .5, way > 0 ? BRASS : hex('#3fa7a8'), {teeth:way > 0 ? 14 : 10}); const m = put(G.geometry(), this.solid.material); m.rotation.x = PI/2; m.position.set(x, y, -H/2-2.6); this.wheels.push([m, way]); }
 }
 run(time) { if (this.belt) this.belt.offset.x = -(time*2.3)%1; for (const [m, way] of this.wheels) m.rotation.y = time*.25*way; }
 dispose() { this.group.parent?.remove(this.group); this.trash.forEach(x => x.dispose()); }
}
