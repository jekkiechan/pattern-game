"""Pictures for Skybound, rendered from the same 3D kit as the Wind Road:
assets/sky/world-1..5.webp (eight platforms a world), assets/sky/beys.webp (spinning blades) and
assets/sky/things.webp (gems, stars, Hushlings, rings, clouds). js/climber/art.js knows the layout. Run:
  python scripts/sky-art.py [worlds] [beys] [things]     (needs `npm ci`, Playwright and Pillow)
"""
import base64, io, os, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageEnhance
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
ENTRY = r"""
import * as T from 'three';
import * as P from 'SRC/field-props.js';
import {studioEnvironment, makeBlade, setSpinBlur} from 'SRC/models.js';
import {ROSTER} from 'SRC/roster.js';
import {TAU, matte, merge, at, box, cyl, cone, ball, ring, lump, paint, sunlit, rng} from 'SRC/field-kit.js';
const r = new T.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true}); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; document.body.append(r.domElement);
const pm = new T.PMREMGenerator(r), env = pm.fromScene(studioEnvironment(), .04).texture, PITCH = .36;
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
// Side view from a little above, without perspective, so every platform reads the same at any height.
function shot(group, w, h, units, {y=0, pitch=PITCH, sun='#fff2d8', power=2.6, hemi=['#dcecff', '#6a6a9a'], light=1.1, ss=2, exposure=1}={}) {
 const s = new T.Scene(); s.environment = env; s.environmentIntensity = .45; s.add(group); r.setSize(w*ss, h*ss); r.setClearColor(0, 0); r.toneMappingExposure = exposure;
 const d = new T.DirectionalLight(sun, power); d.position.set(-2.4, 6, 3.6); d.castShadow = true; d.shadow.mapSize.setScalar(2048); Object.assign(d.shadow.camera, {left:-2.4, right:2.4, top:2.4, bottom:-2.4}); d.shadow.normalBias = .02; s.add(d, new T.HemisphereLight(hemi[0], hemi[1], light));
 const k = units/2, c = new T.OrthographicCamera(-k, k, k*h/w, -k*h/w, .1, 40); c.position.set(0, y+Math.sin(pitch)*12, Math.cos(pitch)*12); c.lookAt(0, y, 0); r.render(s, c); s.remove(group); return r.domElement;
}
const solid = (geo, o={}) => { const m = new T.Mesh(geo, matte({roughness:.8, ...o})); m.castShadow = m.receiveShadow = true; return m; };
const group = (...list) => { const g = new T.Group(); g.add(...list.filter(Boolean)); return g; };
// --- one floating islet: a round-cornered top, a lip, then soil hanging to a crooked point -----------
const EDGE = 40;
function islet({top, dark, lip, soil, deep=.95, half=1, z=.42, seed=3, chunks=0, square=3.2, drip=.05}) {
 const q = rng(seed), wob = Array.from({length:EDGE}, () => q()), pos = [], col = [], idx = [], k = new T.Color(), ringAt = (s, y, c, rough) => { for (let i = 0; i < EDGE; i++) { const a = i/EDGE*TAU, m = 1/Math.pow(Math.abs(Math.cos(a))**square+Math.abs(Math.sin(a))**square, 1/square), w = 1+(wob[i]-.5)*rough; pos.push(Math.cos(a)*m*half*s*w, y-(rough > .1 ? (wob[(i*7)%EDGE]-.5)*rough*.9 : rough ? wob[i]*drip : 0), Math.sin(a)*m*z*s*w); k.set(c).toArray(col, col.length); } };
 ringAt(.001, 0, top, 0); ringAt(.82, 0, top, 0); ringAt(.97, -.012, top, 0); ringAt(1.02, -.07, lip, 0); ringAt(.99, -.15, dark, .04); ringAt(.93, -.17, soil[1], .06); ringAt(.8, -.36*deep, soil[1], .16); ringAt(.5, -.68*deep, soil[0], .3); ringAt(.2, -1.0*deep, soil[0], .4); ringAt(.001, -1.16*deep, soil[0], 0);
 const rings = pos.length/3/EDGE; for (let j = 0; j < rings-1; j++) for (let i = 0; i < EDGE; i++) { const a = j*EDGE+i, b = j*EDGE+(i+1)%EDGE; idx.push(a, b, a+EDGE, b, b+EDGE, a+EDGE); }
 const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); const f = g.toNonIndexed(); f.computeVertexNormals(); return f;
}
const scatter = (n, seed, half, z, make) => { const q = rng(seed), l = []; for (let i = 0; i < n; i++) l.push(make((q()*2-1)*half, (q()*2-1)*z, q, i)); return l; };
const WORLDS = [
 {pal:P.PALETTE[0], top:'#86d04c', lip:'#a6e85c', dark:'#5fae34', soil:['#6b4630', '#b07a4c'], sun:'#fff0cf', hemi:['#d2ecff', '#8aa860'], accent:'#ff7f9e',
  deco:(q, s) => [...scatter(5, 3+s, .85, .3, (x, z, r) => at(P.tuft(P.PALETTE[0]), x, 0, z, 0, r()*TAU, 0, 1.5)), ...scatter(3, 9+s, .8, .28, (x, z) => at(P.flower(), x, 0, z, 0, 0, 0, 1.5)), s ? at(P.TREES.leaf(), -.74, 0, -.22, 0, .4, 0, .52) : at(P.boulder(P.PALETTE[0]), .74, 0, -.2, 0, 0, 0, .45)]},
 {pal:P.PALETTE[1], cloud:true, top:'#ffffff', lip:'#ffffff', dark:'#d5e8ff', soil:['#9fbdf0', '#e4f1ff'], sun:'#fff6e4', hemi:['#ffffff', '#9fc0f0'], accent:'#8fd0ff',
  deco:(q, s) => [s ? at(P.flower(), .7, .1, .1, 0, 0, 0, 2) : null, at(P.flower(), -.66, .08, .16, 0, 0, 0, 1.8), s ? null : at(P.TREES.leaf(), .72, .04, -.16, 0, 1, 0, .46)]},
 {pal:P.PALETTE[4], top:'#a8685a', lip:'#d98a62', dark:'#ff7a34', soil:['#33191d', '#7a3d33'], sun:'#ffdcae', hemi:['#ffc9a0', '#8a3a34'], accent:'#ffb03c', square:2.6,
  deco:(q, s) => [...scatter(4, 5+s, .8, .28, (x, z, r) => at(P.tuft(P.PALETTE[4]), x, 0, z, 0, r()*TAU, 0, 1.4)), at(P.TREES.rock(), s ? .74 : -.76, 0, -.22, 0, s, 0, .4), ...[-.5, .1, .55].map((x, i) => at(ball(.07, '#ff8a2c', '#ffe07a', 8), x, -.22, .37, 0, 0, 0, [1.6, 1, .5]))]},
 {pal:P.PALETTE[3], top:'#eef6ff', lip:'#ffffff', dark:'#8fc4ff', soil:['#4a4fa8', '#9fd0ff'], sun:'#eef0ff', hemi:['#e4e0ff', '#7a8ae0'], accent:'#b99cff', square:2.8,
  deco:(q, s) => [at(P.crystal(), s ? -.76 : .76, 0, -.2, 0, s, 0, .42), at(P.crystal(), s ? .8 : -.5, -.04, -.26, 0, 2, 0, .24), ...[-.7, -.35, .05, .4, .75].map((x, i) => at(cone(.055, .22+(i%2)*.14, '#ffffff', '#bfe4ff', 6), x, -.26-(i%2)*.05, .38, Math.PI))]},
 {pal:P.PALETTE[5], top:'#e4e6fb', lip:'#ffe08a', dark:'#d9a63c', soil:['#3b3a7e', '#8f8ad8'], sun:'#ffeccc', hemi:['#e4dcff', '#7a74c8'], accent:'#ffd24a', square:4,
  deco:(q, s) => [at(P.TREES.pillar(), -.8, 0, -.2, 0, 0, 0, s ? .42 : .3), s ? at(P.TREES.pillar(), .8, 0, -.2, 0, 0, 0, .3) : at(P.boulder(P.PALETTE[5]), .74, 0, -.18, 0, 0, 0, .36), ...[-.5, 0, .5].map(x => at(ball(.05, '#ffc93a', '#fff2b8', 8), x, -.13, .42))]}
];
// Cloud Gardens: the ground is a cloud.
const puff = (half=1) => { const q = rng(8), l = []; for (let i = 0; i < 9; i++) { const t = i/8*2-1, rad = .34-.13*t*t+q()*.05; l.push(at(ball(rad, '#a9c6f6', '#ffffff', 18), t*half*.84, -.3+rad*.12, (q()-.5)*.22, 0, 0, 0, [1.15, .82, 1])); } l.push(at(paint(new T.CylinderGeometry(.9*half, .96*half, .1, 36), '#e4f0ff', '#ffffff'), 0, -.05, 0, 0, 0, 0, [1, 1, .44])); return merge(l); };
const base = (w, o={}) => w.cloud ? puff(o.half) : islet({...w, ...o});
const flag = (on, c) => { const l = [at(cyl(.035, .045, .98, on ? '#d9962e' : '#8a8f9c', on ? '#ffe08a' : '#c4cad6', 8), -.62, .48, -.12), at(ball(.075, on ? '#ffb52e' : '#9aa0ae', on ? '#fff2b8' : '#d5dae4', 10), -.62, 1.0, -.12)], cloth = new T.PlaneGeometry(.62, .4, 14, 4), p = cloth.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i)*9)*.06*(p.getX(i)+.31)*1.6); cloth.computeVertexNormals(); l.push(at(paint(cloth, on ? '#12b886' : '#8f96a6', on ? '#7dffd9' : '#c0c6d4'), -.27, .74, -.12)); return merge(l); };
const KINDS = [
 // Two looks for a plain landing.
 w => [solid(merge([base(w), ...w.deco(0, 0)].filter(Boolean)))],
 w => [solid(merge([base(w, {seed:11}), ...w.deco(0, 1)].filter(Boolean)))],
 // A little airship: always blue, with a fan at each end.
 w => [solid(merge([at(paint(new T.CylinderGeometry(.92, .8, .16, 40), '#1f5fd0', '#8fd0ff'), 0, -.08, 0, 0, 0, 0, [1, 1, .44]), at(paint(new T.CylinderGeometry(.74, .74, .03, 40), '#dff2ff', '#ffffff'), 0, .0, 0, 0, 0, 0, [1, 1, .4]), at(ball(.5, '#0e3a94', '#4c9cff', 22), 0, -.2, 0, 0, 0, 0, [1.3, .55, .62]), ...[-1, 1].flatMap(s => [at(paint(new T.TorusGeometry(.17, .055, 10, 26), '#d9962e', '#ffe08a'), s*.98, -.16, .05, 0, s*.5), at(ball(.06, '#c9402c', '#ff8a6a', 10), s*.98, -.16, .08), at(box(.27, .06, .02, '#ffffff'), s*.98, -.16, .06, 0, s*.5, .6)]), ...[-1, 1].map(s => at(cone(.09, .2, '#2380f2', '#2380f2', 3), s*.42, .025, 0, 0, s > 0 ? Math.PI/2 : -Math.PI/2, 0, [1, .1, 1]))]))],
 // Biscuit slabs with daylight between them: it will not hold for long.
 w => [solid(merge([[-.68, .02, .5], [-.16, -.01, .56], [.34, .015, .46], [.76, -.015, .38]].flatMap(([x, y, s], i) => [at(box(s, .16, .74-(i%2)*.1, '#c9576c', '#ffc2b0'), x, -.08+y, 0, 0, (i%2 ? 1 : -1)*.05, (i%2 ? 1 : -1)*.03), at(lump(.17, '#7a2f48', '#d9708a', i+2, .24, 1), x, -.26+y, 0, 0, 0, 0, [1.2, .8, 1]), at(box(.03, .02, .3, '#8a2f48'), x+.06, .005+y, .1, 0, .5)])))],
 // A drum on a spring.
 w => [solid(merge([base({...w, cloud:false, soil:w.soil}, {half:.8, deep:.7}), at(cyl(.4, .46, .16, '#c9402c', '#ff8a6a', 26), 0, .06, 0, 0, 0, 0, [1.3, 1, .8]), ...[0, 1, 2].map(i => at(paint(new T.TorusGeometry(.4, .045, 8, 30), '#8a94aa', '#f0f4ff'), 0, .17+i*.075, 0, Math.PI/2, 0, 0, [1.2, 1, .74])), at(paint(new T.CylinderGeometry(.72, .66, .14, 34), '#e08a12', '#ffd24a'), 0, .42, 0, 0, 0, 0, [1.18, 1, .56]), at(ball(.66, '#ffb52e', '#fff2a8', 28), 0, .47, 0, 0, 0, 0, [1.1, .14, .52]), at(cone(.2, .34, '#c96a00', '#e08a12', 3), 0, .575, 0, 0, Math.PI, 0, [1, .05, 1])]))],
 w => [solid(merge([base(w, {seed:5}), flag(false)])), ],
 w => [solid(merge([base(w, {seed:5}), flag(true)]))],
 // The gate stands on its own island. The light inside it is drawn by the game.
 w => [solid(merge([base(w, {seed:7, deep:1.05}), at(paint(new T.TorusGeometry(.48, .09, 14, 48), '#d99a2a', '#ffe99a'), 0, .57, -.02), ...[0, 1, 2, 3, 4, 5].map(i => at(ball(.085, '#3f9dff', '#dff6ff', 12), Math.cos(i/6*TAU+.52)*.49, .57+Math.sin(i/6*TAU+.52)*.49, .06)), ...[-1, 1].map(s => at(cyl(.13, .17, .22, '#8f8ad0', '#f2f0ff', 10), s*.36, .1, -.02))]))]
];
window.world = i => { const g = sheet(1360, 640), w = WORLDS[i]; KINDS.forEach((make, k) => { const c = shot(group(...make(w)), 340, 320, 2.55, {y:-.02, sun:w.sun, hemi:w.hemi, light:1.25}); g.imageSmoothingQuality = 'high'; g.drawImage(c, (k%4)*340, Math.floor(k/4)*320, 340, 320); }); return g.canvas.toDataURL(); };
// --- blades: a third of a turn in twelve pictures, each blurred the way a camera would ---------------
const BEYS = [[31, 6], [6, 3], [24, 3], [8, 3]];
window.beys = () => { const S = 176, g = sheet(S*12, S*4); BEYS.forEach(([id], row) => { const b = makeBlade(ROSTER[id], {tier:2}); setSpinBlur(b, .2); const box = new T.Box3().setFromObject(b), size = box.getSize(new T.Vector3()), k = 1.86/Math.max(size.x, size.z), holder = group(b); b.scale.setScalar(k); b.position.y = -box.min.y*k;
  for (let f = 0; f < 12; f++) { const sum = new Float32Array(S*S*4), t = sheet(S, S), N = 5; for (let n = 0; n < N; n++) { b.rotation.y = (f+n/N*.8)/12*TAU/3; const c = shot(holder, S, S, 2.06, {y:.42, pitch:.52, power:2.8, light:1.3, exposure:1.3}); t.clearRect(0, 0, S, S); t.drawImage(c, 0, 0, S, S); const p = t.getImageData(0, 0, S, S).data; for (let i = 0; i < p.length; i += 4) { const a = p[i+3]; sum[i] += p[i]*a; sum[i+1] += p[i+1]*a; sum[i+2] += p[i+2]*a; sum[i+3] += a; } }
   const im = t.createImageData(S, S); for (let i = 0; i < sum.length; i += 4) { const a = sum[i+3] || 1; for (let j = 0; j < 3; j++) im.data[i+j] = sum[i+j]/a; im.data[i+3] = sum[i+3]/N; } t.putImageData(im, 0, 0); g.drawImage(t.canvas, f*S, row*S); } }); return g.canvas.toDataURL(); };
// --- everything that floats -----------------------------------------------------------------------
const gem = () => merge([paint(new T.CylinderGeometry(.42, 0, .62, 6), '#12b886', '#5ff0c0'), at(paint(new T.CylinderGeometry(.22, .42, .26, 6), '#3df0b4', '#b8ffe6'), 0, .44, 0)]);
const starShape = () => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i/10*TAU+Math.PI/2, q = i%2 ? .42 : .88; s[i ? 'lineTo' : 'moveTo'](Math.cos(a)*q, Math.sin(a)*q); } s.closePath(); const g = new T.ExtrudeGeometry(s, {depth:.22, bevelEnabled:true, bevelThickness:.13, bevelSize:.12, bevelSegments:4}); g.translate(0, 0, -.11); return paint(g, '#ff9a14', '#ffe45c'); };
const swirl = half => { const g = new T.TorusGeometry(.92, .12, 14, 60, Math.PI); return at(paint(g, '#1f9dff', '#9fe6ff'), 0, 0, 0, half ? -Math.PI/2 : Math.PI/2); };
const cloudy = seed => { const q = rng(seed), l = [], n = 9; for (let i = 0; i < n; i++) { const t = i/(n-1)*2-1, rad = (.5-.34*t*t)*(.75+q()*.45); l.push(at(ball(rad, '#c9d8f4', '#ffffff', 22), t*1.7, rad*.55, (q()-.5)*.3)); } l.push(at(ball(1, '#c9d8f4', '#eef5ff', 26), 0, .04, 0, 0, 0, 0, [1.9, .16, .4])); return merge(l); };
window.things = () => { const S = 128, g = sheet(S*8, S*4+200), put = (c, x, y, w=S, h=S) => g.drawImage(c, x, y, w, h);
 for (let i = 0; i < 8; i++) { const m = solid(gem(), {roughness:.18, flatShading:true}); m.rotation.y = i/8*TAU/3; m.position.y = -.12; put(shot(group(m), S, S, 1.5, {pitch:.18, light:1.5}), i*S, 0); }
 for (let i = 0; i < 8; i++) { const m = solid(starShape(), {roughness:.35}); m.rotation.y = (i/8-.5)*Math.PI*.9; put(shot(group(m), S, S, 2.5, {pitch:.1, light:1.3}), i*S, S); }
 // Hushlings: floating, blinking, bopped.
 const hush = (shut, sad) => { const l = [at(lump(.62, '#4a3f8a', '#a99ce8', 2, .07, 2), 0, 0, 0, 0, 0, 0, [1.12, .92, 1]), ...[-1, 1].flatMap(s => [shut ? at(box(.24, .05, .05, '#1a1238'), s*.24, .1, .57, 0, s*.3, s*(sad ? .5 : 0)) : at(ball(.17, '#ffffff', '#ffffff', 14), s*.24, .12, .5), !shut && at(ball(.085, '#1a1238', '#1a1238', 10), s*.22, .1, .655), at(box(.3, .1, .1, '#6a5cb8'), s*.25, .28, .55, .2, 0, s*-.22), at(ball(.17, '#3a3070', '#6a5cb0', 12), s*.62, -.2, .1, 0, 0, 0, [1, .7, .8])].filter(Boolean)), at(paint(new T.TorusGeometry(.09, .03, 8, 14, Math.PI), '#1a1238'), 0, -.17, .6, 0, 0, sad ? 0 : Math.PI), at(ball(.15, '#8a7cd0', '#cfc4ff', 12), .05, .62, 0), at(ball(.1, '#a99ce8', '#e4dcff', 12), .17, .78, 0), ...[-.3, 0, .3].map((x, i) => at(ball(.13, '#4a3f8a', '#7a6cc8', 10), x, -.56-(i%2)*.06, 0))]; return merge(l); };
 [hush(false), hush(true), hush(true, true)].forEach((m, i) => put(shot(group(solid(m)), S, S, 1.95, {pitch:.16, y:.06, light:1.4}), i*S, S*2));
 // A wind ring in two halves, so a blade can pass through it.
 [0, 1].forEach(i => put(shot(group(solid(swirl(i), {roughness:.3})), S*2, S, 2.3, {pitch:.42, light:1.6}), (3+i*2)*S, S*2, S*2, S));
 // Three clouds, drawn white; the game tints them for each sky.
 [4, 9, 15].forEach((seed, i) => put(shot(group(solid(cloudy(seed), {roughness:1})), 340, 200, 4.4, {pitch:.05, y:.4, light:2, hemi:['#ffffff', '#c4d6ff'], power:1.6}), i*341, S*3+56+72, 340, 200)); return g.canvas.toDataURL(); };
window.ready = true;
"""
def picture(url): return Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')
want = sys.argv[1:] or ['worlds', 'beys', 'things']
OUT = ROOT/'assets/sky'; OUT.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
 (Path(tmp)/'art.js').write_text(ENTRY.replace('SRC', str(ROOT/'src/beybattle')))
 subprocess.run([str(ROOT/'node_modules/.bin/esbuild'), f'{tmp}/art.js', '--bundle', '--format=iife', f'--outfile={tmp}/out.js', '--log-level=warning'], check=True, env={**os.environ, 'NODE_PATH':str(ROOT/'node_modules')})
 browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'), args=['--no-sandbox', '--enable-unsafe-swiftshader']); page = browser.new_page(); page.on('pageerror', lambda e: print('page error:', e)); page.set_content('<body>'); page.add_script_tag(path=f'{tmp}/out.js'); page.wait_for_function('window.ready')
 def save(name, url, quality=86): im = picture(url); a = im.getchannel('A'); im = ImageEnhance.Color(im).enhance(1.22); im.putalpha(a); im.save(OUT/name, quality=quality, method=6); print(name, im.size, round((OUT/name).stat().st_size/1024), 'KB', flush=True)
 if 'things' in want: save('things.webp', page.evaluate('things()'))
 if 'worlds' in want:
  for i in range(5): save(f'world-{i+1}.webp', page.evaluate('i => world(i)', i))
 if 'beys' in want: save('beys.webp', page.evaluate('beys()'), 82)
 browser.close()
