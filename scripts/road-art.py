"""Pictures for the Wind Road, rendered from the same 3D models the game uses:
assets/road/1-6.webp (the islands on the map), assets/arcade/road.webp (the arcade card) and the
goal icons in assets/ui. Run after changing src/beybattle/field-*.js:
  python scripts/road-art.py            (needs `npm ci`, Playwright and Pillow)
"""
import base64, io, os, shutil, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
ENTRY = """
import * as T from 'three';
import {Field} from 'SRC/field-sim.js';
import {FieldView} from 'SRC/field-view.js';
import * as P from 'SRC/field-props.js';
import {studioEnvironment, makeBlade} from 'SRC/models.js';
import {ROSTER} from 'SRC/roster.js';
import {matte, merge, at, box, cyl, ball} from 'SRC/field-kit.js';
const r = new T.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true}); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; document.body.append(r.domElement);
const size = (w, h) => { r.setSize(w, h); r.setClearColor(0, 0); };
// A whole island. `sky` keeps the clouds for the arcade card; the map cuts the island out.
window.island = (i, w, h, sky, look) => {
 size(w, h); const s = new Field(i, {awake:true}), v = new FieldView(s, {renderer:r, tier:2, motion:true, blade:makeBlade(ROSTER[31], {tier:1}), ribbon:'#ffc04a'}); v.aspect = w/h; for (let k = 0; k < 90; k++) { s.update({}); s.events.length = 0; v.update(1/30, 1); }
 if (!sky) { v.scene.background = null; v.sky.mesh.visible = false; v.wind.forEach(g => g.m.visible = false); } for (const o of [v.pointer, v.compass, v.trail, v.hero.group, v.blade, v.halo]) o.visible = !!sky && o !== v.pointer && o !== v.compass;
 const c = v.camera, cx = s.w/2-.5, cz = s.h/2-.5; c.aspect = w/h; c.fov = 24; const d = (look?.d ?? 2.2)*s.w; c.position.set(cx+(look?.x ?? 0), d*(look?.up ?? .62), cz+d*(look?.back ?? .8)); c.lookAt(cx+(look?.tx ?? 0), look?.ty ?? -1.6, cz+(look?.tz ?? .3)); c.updateProjectionMatrix();
 Object.assign(v.sun.shadow.camera, {left:-20, right:20, top:20, bottom:-20}); v.sun.shadow.camera.updateProjectionMatrix(); v.sun.position.set(cx-7, 16, cz+6); v.sun.target.position.set(cx, 0, cz); r.render(v.scene, c); const url = r.domElement.toDataURL('image/png'); v.dispose(); return url;
};
const scroll = () => merge([at(box(1.5, .06, 1.1, '#f2d9a0', '#fff3cf'), 0, 0, 0), at(cyl(.12, .12, 1.24, '#c98540', '#f0b768', 12), -.78, .04, 0, Math.PI/2), at(cyl(.12, .12, 1.24, '#c98540', '#f0b768', 12), .78, .04, 0, Math.PI/2), ...[[-.42, .28], [-.18, .05], [.08, .2], [.3, -.08]].map(([x, z]) => at(ball(.055, '#ff7a3c', '#ff9a4c', 8), x, .05, z, 0, 0, 0, [1, .5, 1])), at(box(.3, .05, .09, '#e8331b', '#ff5a4c'), .44, .05, -.28, 0, .8), at(box(.3, .05, .09, '#e8331b', '#ff5a4c'), .44, .05, -.28, 0, -.8)]);
const paintBreeze = () => { const g = P.breeze(), c = g.attributes.color; for (let i = 0; i < c.count; i++) if (c.getX(i) > .15) c.setXYZ(i, c.getX(i)*.62, c.getY(i)*.96, c.getZ(i)*.9); return g; };
const ICONS = {map:() => [scroll(), 1.05, .5], breeze:() => [paintBreeze(), .75, -.45], crate:() => [P.crate(), .55, .6], letter:() => [P.letter(), 1.35, .2], note:() => [merge([...[-.3, .34].flatMap(x => [at(ball(.2, '#ff5a9c', '#ffc4dc', 14), x-.1, x > 0 ? .1 : 0, 0, 0, 0, .3, [1.2, .85, .9]), at(box(.09, .95, .09, '#ff5a9c', '#ff9ac4'), x+.08, x > 0 ? .58 : .48, 0)]), at(box(.74, .2, .1, '#ff7ab0', '#ffb0d0'), .06, 1, 0, 0, 0, .14)]), .15, .3], lamp:() => [merge([P.lampPost(), at(ball(.18, '#ffc93a', '#fff6c0', 12), 0, 1.31, 0)]), .22, .4], windmill:() => [merge([P.mill(), P.millWheel().translate(0, 1.72, .68)]), .3, .3], crystal:() => [P.crystal(), .4, .3], fan:() => [merge([P.fanFrame(), P.fanWheel().translate(0, .62, 0)]), .3, .3]};
window.icons = Object.keys(ICONS);
window.icon = name => {
 size(448, 448); const s = new T.Scene(), pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(studioEnvironment(), .03).texture; s.environmentIntensity = .4; const [geo, tilt, turn] = ICONS[name](), m = new T.Mesh(geo, matte({roughness:.45})); geo.computeBoundingSphere(); const b = geo.boundingSphere; m.position.copy(b.center).negate(); const g = new T.Group(); g.add(m); g.rotation.set(tilt*.75, -turn, 0); s.add(g);
 const sun = new T.DirectionalLight('#fff4dc', 1.9); sun.position.set(-3, 5, 5); s.add(sun, new T.HemisphereLight('#dcecff', '#4a5a8a', .75)); const c = new T.PerspectiveCamera(24, 1, .1, 50); c.position.set(0, 0, b.radius/Math.sin(.21)*.96); r.render(s, c); return r.domElement.toDataURL('image/png');
};
window.ready = true;
"""
def picture(url): return Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')
def crop(im, pad=6):
 x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); return im.crop((max(0, x0-pad), max(0, y0-pad), min(im.width, x1+pad), min(im.height, y1+pad)))
def outline(im, size=224, edge=11):
 """The same dark sticker edge as the other icons."""
 im = crop(im, 0); k = (448-edge*2-8)/max(im.size); im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); box = Image.new('RGBA', (448, 448)); box.paste(im, ((448-im.width)//2, (448-im.height)//2))
 ink = Image.new('RGBA', (448, 448), (5, 10, 30, 0)); a = box.getchannel('A')
 for _ in range(edge//2): a = a.filter(ImageFilter.MaxFilter(5))
 ink.putalpha(a.filter(ImageFilter.GaussianBlur(1))); return Image.alpha_composite(ink, box).resize((size, size), Image.LANCZOS)
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
 (Path(tmp)/'art.js').write_text(ENTRY.replace('SRC', str(ROOT/'src/beybattle')))
 subprocess.run([str(ROOT/'node_modules/.bin/esbuild'), f'{tmp}/art.js', '--bundle', '--format=iife', f'--outfile={tmp}/out.js', '--log-level=warning'], check=True, env={**os.environ, 'NODE_PATH':str(ROOT/'node_modules')})
 browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'), args=['--no-sandbox', '--enable-unsafe-swiftshader']); page = browser.new_page(); page.on('pageerror', lambda e: print('page error:', e)); page.set_content('<body>'); page.add_script_tag(path=f'{tmp}/out.js'); page.wait_for_function('window.ready')
 (ROOT/'assets/road').mkdir(exist_ok=True)
 for i in range(6):
  im = crop(picture(page.evaluate('i => island(i, 1280, 1160)', i))); im.thumbnail((620, 620), Image.LANCZOS); im.save(ROOT/f'assets/road/{i+1}.webp', quality=84, method=6)
 picture(page.evaluate("island(0, 1200, 1000, true, {d:1.42, x:-2, tx:0, up:.5, back:.86, ty:-1, tz:.4})")).convert('RGB').save(ROOT/'assets/arcade/road.webp', quality=82, method=6)
 for name in page.evaluate('icons'): outline(picture(page.evaluate('n => icon(n)', name))).save(ROOT/f'assets/ui/{name}.webp', quality=88, method=6)
 browser.close()
print('Wind Road art written.')
