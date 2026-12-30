"""Stills of the spirits of the top six tiers, used wherever a live 3D spirit would be too heavy:
collection cards, the home rail, performance mode and the Canvas view.
Rerun after changing beast*.js:  python -m http.server 8000 &  python scripts/render-spirits.py
Needs tests/requirements.txt plus Pillow. GAME_URL and CHROMIUM_PATH work as in the tests."""
import base64,io,os,sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8000');OUT=Path(__file__).parent.parent/'assets/spirits';OUT.mkdir(exist_ok=True)
SHOT='''([id,w,h,back])=>{
 const d=__bey.display,beast=d.beast(id),scene=d.studio.clone(false),g=beast.group,was=d.spirit;d.spirit=false;d.renderStudio(0);
 scene.environment=d.studio.environment;d.studio.traverse(o=>{if(o.isLight&&o.parent===d.studio)scene.add(o.clone());});
 g.position.set(0,0,0);g.rotation.set(0,.22,0);g.scale.setScalar(1);scene.add(g);for(let i=0;i<40;i++)beast.update(.05,Math.min(.62,i*.02),true);
 const c=d.camera,tall=beast.height,dist=tall*back;c.clearViewOffset();c.fov=30;c.aspect=w/h;c.position.set(0,tall*.62,dist);c.up.set(0,1,0);c.lookAt(0,tall*.52,0);c.updateProjectionMatrix();
 const r=d.renderer;r.setPixelRatio(1);r.setSize(w,h,false);d.post.resize(w,h);r.toneMappingExposure=1.1;d.post.vignette=0;d.post.bloom=.42;d.draw(scene);
 const url=d.canvas.toDataURL('image/png');g.removeFromParent();d.spirit=was;d.resize();return url;}'''
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':900,'height':700});page.goto(BASE+'/beybattle.html?quality=2');page.wait_for_function('window.__bey')
 ids=[int(x) for x in sys.argv[1:]] or page.evaluate("__bey.roster.filter(c=>['GOD','IMMORTAL','UNKNOWN','TRANSCENDENT','MYTHICAL','LEGENDARY'].includes(c.tier)).map(c=>c.id)")
 for i in ids:
  for back in (3.1,3.7,4.4,5.2):   # step back until wide wings fit the frame
   im=Image.open(io.BytesIO(base64.b64decode(page.evaluate(SHOT,[i,1200,1200,back]).split(',')[1]))).convert('RGBA')
   box=im.split()[3].point(lambda a:255 if a>14 else 0).getbbox()
   if min(box[:2])>0 and max(box[2:])<1200:break
  else:raise SystemExit(f'{i} does not fit the frame')
  # Trim empty edges, then fit a common card size.
  im=im.crop(box);side=520 if i==31 else 380;im.thumbnail((side,side),Image.LANCZOS)
  im.save(OUT/f'{i}.webp',quality=74,alpha_quality=70,method=6);print(i,im.size,(OUT/f'{i}.webp').stat().st_size)
 b.close()
