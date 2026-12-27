"""Renders the arcade's front-page art from the games themselves.

Serve the repository, then:  python scripts/arcade-art.py [part ...]
Parts: pattern spirit stadium lobby sky icons (default: all). Output: assets/arcade/.
'icons' also draws the clash in the logo (scripts/art/): rerun scripts/ui-art.py logos after it.
assets/arcade/favicon.svg is the same clash drawn by hand, simple enough for a browser tab.
Needs the tests' Playwright (GAME_URL and CHROMIUM_PATH work as in the browser suites).
Run it again whenever THE PATTERN's model, his spirit, the stadium or Skybound's islands change.
"""
import base64, os, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8000')
OUT=Path(__file__).resolve().parent.parent/'assets'/'arcade'
# Art that only feeds another picture (ui-art.py puts the clash in the logo) stays out of the site.
SOURCES=Path(__file__).resolve().parent/'art'
HERO=31
# The page's own loop must not redraw over a picture while it is being taken.
HOLD='''const raf=requestAnimationFrame;window.artHold=false;window.requestAnimationFrame=f=>raf(t=>window.artHold?0:f(t));
localStorage.setItem('beybattleLeague',JSON.stringify({sound:false,motion:true,low:false,intro:false,player:%d,trained:true,league:{medals:[1,1,1,1,1,1,1,1,1]}}))'''%HERO
KIT='''()=>{
 const d=window.__bey.display,r=d.renderer;window.artHold=true;
 const kit=window.art={d,
  size(w,h){r.setPixelRatio(1);r.setSize(w,h,false);d.post.resize(w,h);d.camera.aspect=w/h;},
  cam(from,to,fov){const c=d.camera;c.clearViewOffset();c.fov=fov;c.position.set(...from);c.up.set(0,1,0);c.lookAt(...to);c.updateProjectionMatrix();},
  grade(exposure,bloom=.5,vignette=0){r.toneMappingExposure=exposure;Object.assign(d.post,{bloom,vignette,zoom:0,aberration:0,flash:0});},
  canvas(w,h){return Object.assign(document.createElement('canvas'),{width:w,height:h});},
  // Average of several draws: the same motion blur a film camera gives a spinning top.
  blur(draws){const [w,h]=[d.canvas.width,d.canvas.height],sum=new Float32Array(w*h*4),c=kit.canvas(w,h),g=c.getContext('2d',{willReadFrequently:true});
   for(const draw of draws){draw();g.clearRect(0,0,w,h);g.drawImage(d.canvas,0,0);const p=g.getImageData(0,0,w,h).data;for(let i=0;i<p.length;i+=4){const a=p[i+3];sum[i]+=p[i]*a;sum[i+1]+=p[i+1]*a;sum[i+2]+=p[i+2]*a;sum[i+3]+=a;}}
   const image=g.createImageData(w,h);for(let i=0;i<sum.length;i+=4){const a=sum[i+3]||1;for(let k=0;k<3;k++)image.data[i+k]=sum[i+k]/a;image.data[i+3]=sum[i+3]/draws.length;}g.putImageData(image,0,0);return c;},
  bounds(c,floor=10){const {width:w,height:h}=c,p=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;let x0=w,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[(y*w+x)*4+3]>floor){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}return [x0,y0,x1-x0+1,y1-y0+1];},
  // The spirit's light turns greenish on its own; on the page it should read as gold.
  warm(c){const out=kit.canvas(c.width,c.height),g=out.getContext('2d');g.filter='hue-rotate(-14deg) saturate(1.25)';g.drawImage(c,0,0);return out;},
  crop(c,[x,y,w,h],width){const out=kit.canvas(width,Math.round(width*h/w)),g=out.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,x,y,w,h,0,0,out.width,out.height);return out;},
  // The transparency plane is stored without loss, so a few clean steps keep glows light to download.
  file(name,c,quality,steps=20){const g=c.getContext('2d',{willReadFrequently:true}),image=g.getImageData(0,0,c.width,c.height),p=image.data;
   for(let i=0;i<p.length;i+=4){const a=Math.round(p[i+3]/255*steps);p[i+3]=a*255/steps;if(!a)p[i]=p[i+1]=p[i+2]=0;}g.putImageData(image,0,0);return [name,c.toDataURL('image/webp',quality)];},
  // Showroom with coloured rim lights: gold catches cyan on one edge and pink on the other.
  studio(id){d.spirit=false;d.guest?.beast.group.removeFromParent();d.guest=null;d.select(id);d.pedestal.visible=false;
   if(!kit.rims){const find=k=>d.studio.children.find(o=>o[k]),Light=find('isDirectionalLight').constructor;find('isSpotLight').intensity=60;
    kit.rims=[['#2fcfff',9,[-5,.6,-3.2]],['#ff4fc8',8,[5,.4,-2.8]],['#8a5bff',3,[0,2,-5]]].map(([c,i,p])=>{const l=new Light(c,i);l.position.set(...p);d.studio.add(l);return l;});}
  },
  pose(turn,tilt=.3){d.hero.position.y=0;d.hero.rotation.set(tilt,turn,0,'XYZ');d.draw(d.studio);}
 };
}'''
# Six-fold symmetry: a sixth of a turn loops for ever.
PATTERN='''()=>{const {art}=window,TURN=Math.PI/3,FRAMES=12,COLS=4,WIDE=620;art.studio(31);art.size(1500,1200);art.cam([0,2.1,2.6],[0,.12,.1],54);art.grade(.84,.32);
 const frames=[];for(let i=0;i<FRAMES;i++)frames.push(art.blur(Array.from({length:8},(_,k)=>()=>art.pose(.3+(i+k/8*.42)*TURN/FRAMES))));
 const boxes=frames.map(c=>art.bounds(c)),x=Math.min(...boxes.map(b=>b[0])),y=Math.min(...boxes.map(b=>b[1])),box=[x,y,Math.max(...boxes.map(b=>b[0]+b[2]))-x,Math.max(...boxes.map(b=>b[1]+b[3]))-y];
 const still=art.blur([()=>art.pose(.3)]),high=Math.round(WIDE*box[3]/box[2]),sheet=art.canvas(WIDE*COLS,high*FRAMES/COLS),g=sheet.getContext('2d');
 frames.forEach((c,i)=>g.drawImage(art.crop(c,box,WIDE),i%COLS*WIDE,Math.floor(i/COLS)*high));
 return [art.file('pattern-still.webp',art.crop(still,box,900),.76),art.file('pattern-spin.webp',sheet,.48,8)];}'''
SPIRIT='''()=>{const {art}=window,{d}=art;art.studio(31);d.hero.visible=false;const b=d.beast(31),g=b.group;for(let i=0;i<24;i++)b.update(.05,.5,true);
 g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);d.studio.add(g);art.size(1300,1300);art.cam([0,2.4,12.5],[0,2.5,0],36);art.grade(1,.75);d.draw(d.studio);
 const c=art.blur([()=>d.draw(d.studio)]);g.removeFromParent();d.hero.visible=true;return [art.file('pattern-spirit.webp',art.warm(art.crop(c,art.bounds(c,24),780)),.66,12)];}'''
STADIUM='''()=>{const {art}=window,{d}=art;d.fighters.forEach(f=>{f.root.visible=f.launcher.visible=false;});d.stadium.cheer(1);
 for(let i=0;i<8;i++)d.stadium.update(.1,{time:3,radius:d.match.radius,playing:true,motion:true,excitement:1});
 art.size(1500,1180);art.cam([0,2.5,9.6],[0,3.35,0],60);art.grade(d.stadium.exposure??1,.6);d.draw(d.world);const c=art.canvas(1400,1101),g=c.getContext('2d');g.filter='blur(1.6px)';g.drawImage(d.canvas,-4,-4,1408,1109);
 d.fighters.forEach(f=>f.root.visible=true);return [['stadium.webp',c.toDataURL('image/webp',.6)]];}'''
# The lobby's backdrop: the same stadium from further back, brighter, out of focus behind the podium.
LOBBY='''()=>{const {art}=window,{d}=art;d.fighters.forEach(f=>{f.root.visible=f.launcher.visible=false;});d.stadium.cheer(1);d.stadium.flash('#6fb8ff',.5);
 for(let i=0;i<8;i++)d.stadium.update(.1,{time:3,radius:d.match.radius,playing:true,motion:true,excitement:1});
 art.size(1900,1500);art.cam([0,3.3,10.4],[0,4.15,0],62);art.grade((d.stadium.exposure??1)*1.5,.85);d.draw(d.world);const c=art.canvas(1800,1421),g=c.getContext('2d');g.filter='blur(2.4px) saturate(1.15)';g.drawImage(d.canvas,-6,-6,1812,1433);
 d.fighters.forEach(f=>f.root.visible=true);return [['../ui/lobby.webp',c.toDataURL('image/webp',.62)]];}'''
# Skybound's card: layers drawn by the game's own code, so they can move over each other.
SKY='''async()=>{
 window.requestAnimationFrame=()=>0;startStage(0);state='title';progress.reduced=true;const isle=picture('assets/road/1.webp');await Promise.all([worldSheet(0),things(),isle].map(p=>p.decode()));
 // Borrow the game's drawing for one picture at `k` times its size.
 const game=(name,w,h,k,draw,q=.8)=>{const c=sheet(w*k,h*k),g=c.getContext('2d'),before=ctx;g.scale(k,k);ctx=g;Object.assign(view,{W2:w,H:h,left:0});camera=0;draw(g);ctx=before;return [name,c.toDataURL('image/webp',q)];};
 const land=(name,type,look=0)=>game(name,128,120.5,2.65,()=>drawPlatform({type,look,world:0,x:14,y:59.5,w:100,hit:0,phase:0,i:0,charged:true}),.82);
 return [game('sky-day.webp',620,500,2,()=>{camera=-260;drawSky(0);},.7),land('sky-land-1.webp','normal'),land('sky-land-2.webp','boost'),land('sky-land-3.webp','moving'),land('sky-gate.webp','finish'),
  game('sky-hush.webp',64,64,2,()=>cell(0,256,128,128,32,32,64,64)),game('sky-front.webp',620,170,2,()=>{for(const [i,x,y,s] of [[0,60,110,330],[1,330,125,300],[2,560,105,340],[1,180,150,320],[0,470,155,330]]){const c=cloud(1,i);ctx.drawImage(c,x-s/2,y-s*.3,s,s*c.height/c.width);}},.72)];}'''
# Home-screen icons: the blade from above, inside the safe circle for the maskable one.
# The arcade's mark: THE PATTERN smashing into Impact Drake. Every edge is hard, so the logo can wear a sticker outline.
CLASH='''()=>{const {art}=window,cut=(id,turn,tilt,from)=>{art.studio(id);art.size(1200,1200);art.cam(from,[0,.1,0],32);art.grade(id===31?1:1.12,.26);const c=art.blur([()=>art.pose(turn,tilt)]),q=c.getContext('2d'),image=q.getImageData(0,0,1200,1200),p=image.data;
  // Bloom leaves a faint haze outside the metal; cut it, or the ink line follows the haze.
  for(let i=3;i<p.length;i+=4)p[i]=Math.max(0,Math.min(255,(p[i]-170)*4));q.putImageData(image,0,0);return art.crop(c,art.bounds(c,90),900);};
 const hero=cut(31,.52,.2,[0,5.2,3.2]),rival=cut(0,.35,.2,[0,5.2,3.2]);
 const burst=(g,x,y,n,out,inn,color,turn=0)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=turn+i*Math.PI/n,k=i%2?inn:out*(i%4?.78:1);g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}g.closePath();g.fillStyle=color;g.fill();};
 // Richer colour and an ink line round the shape: two busy blades must stay two shapes on a small icon.
 const inked=(c,w,line,filter)=>{const h=Math.round(w*c.height/c.width),o=line*2,flat=art.canvas(w+o*2,h+o*2),f=flat.getContext('2d'),out=art.canvas(w+o*2,h+o*2),g=out.getContext('2d');f.imageSmoothingQuality=g.imageSmoothingQuality='high';
  f.drawImage(c,o,o,w,h);f.globalCompositeOperation='source-in';f.fillStyle='#0a1140';f.fillRect(0,0,flat.width,flat.height);for(let i=0;i<48;i++){const a=i/48*Math.PI*2;g.drawImage(flat,Math.cos(a)*line,Math.sin(a)*line);}
  g.filter=filter;g.drawImage(c,o,o,w,h);return out;};
 const HERO=inked(hero,720,13,'saturate(1.5) contrast(1.12) brightness(1.04)'),RIVAL=inked(rival,620,13,'saturate(1.15) brightness(1.12)');
 const blade=(g,c,x,y,lean)=>{g.save();g.translate(x,y);g.rotate(lean);g.imageSmoothingQuality='high';g.drawImage(c,-c.width/2,-c.height/2);g.restore();};
 // Drawn on a 1000-unit square.
 art.clash=(g,size,fit=1)=>{const k=size/1000;g.save();g.translate(size/2,size/2);g.scale(k*fit,k*fit);g.translate(-500,-500);
  const X=596,Y=404;
  burst(g,X,Y,12,480,235,'#ff7a00',.06);burst(g,X,Y,12,415,205,'#ffd21f',.06);burst(g,X,Y,12,330,170,'#fffbe0',.06);
  blade(g,RIVAL,700,292,-.62);blade(g,HERO,372,634,-.62);
  burst(g,X,Y,8,205,64,'#ff8a00',.2);burst(g,X,Y,8,175,56,'#ffe94d',.2);burst(g,X,Y,8,128,46,'#ffffff',.2);
  g.restore();};
 const mark=art.canvas(900,900);art.clash(mark.getContext('2d'),900,.93);
 return [['clash.webp',mark.toDataURL('image/webp',.92)]];}'''
ICONS='''()=>{const {art}=window;
 return [['icon-192.png',192,.98],['icon-512.png',512,.98],['icon-maskable-512.png',512,.78],['apple-touch-icon.png',180,.96]].map(([name,size,fit])=>{const c=art.canvas(size,size),g=c.getContext('2d'),m=size/2,x=size*.57,y=size*.43,glow=g.createRadialGradient(x,y,0,m,m,size*.78);
  glow.addColorStop(0,'#5fc4ff');glow.addColorStop(.42,'#1f56c8');glow.addColorStop(1,'#0a1445');g.fillStyle=glow;g.fillRect(0,0,size,size);
  g.fillStyle='#ffffff1c';for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*size*1.5,y+Math.sin(a)*size*1.5);g.lineTo(x+Math.cos(a+.2)*size*1.5,y+Math.sin(a+.2)*size*1.5);g.fill();}
  const mark=art.canvas(size,size);art.clash(mark.getContext('2d'),size,fit);
  g.save();g.shadowColor='#050a1e';g.shadowBlur=size*.03;g.shadowOffsetY=size*.012;g.drawImage(mark,0,0);g.restore();
  // Fewer colour steps: a third of the PNG size, no visible change.
  const image=g.getImageData(0,0,size,size),p=image.data;for(let i=0;i<p.length;i++)if(i%4<3)p[i]=Math.round(p[i]/8.5)*8.5;g.putImageData(image,0,0);return [name,c.toDataURL('image/png')];});}'''
def save(files,out=OUT):
 for name,url in files:
  data=base64.b64decode(url.split(',')[1]);(out/name).write_bytes(data);print(f'{name}: {len(data)/1024:.0f} KB',flush=True)
def beybattle(browser):
 page=browser.new_page(viewport={'width':1200,'height':800});page.on('pageerror',lambda e:print('Page error:',e));page.add_init_script(HOLD)
 page.goto(BASE+'/beybattle.html?quality=2');page.wait_for_function('window.__bey');page.wait_for_timeout(1000);return page
def duel(page):
 page.evaluate("__bey.setup('duel')");page.click('#start-match',force=True);page.wait_for_function('__bey.match');page.wait_for_timeout(500);page.evaluate(KIT)
if __name__=='__main__':
 OUT.mkdir(parents=True,exist_ok=True);SOURCES.mkdir(exist_ok=True);want=sys.argv[1:] or ['pattern','spirit','stadium','lobby','sky','icons']
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
  if {'pattern','spirit','icons'}&set(want):
   page=beybattle(browser);page.evaluate(KIT)
   if 'pattern' in want:save(page.evaluate(PATTERN))
   if 'spirit' in want:save(page.evaluate(SPIRIT))
   if 'icons' in want:save(page.evaluate(CLASH),SOURCES);save(page.evaluate(ICONS))
   page.close()
  for part,shot in (('stadium',STADIUM),('lobby',LOBBY)):
   if part in want:page=beybattle(browser);duel(page);save(page.evaluate(shot));page.close()
  if 'sky' in want:
   page=browser.new_page();page.on('pageerror',lambda e:print('Page error:',e));page.goto(BASE+'/beyblade-climber.html');page.wait_for_function('window.patternClimberReady');save(page.evaluate(SKY));page.close()
  browser.close()
