"""Renders the arcade's front-page art from the games themselves.

Serve the repository, then:  python scripts/arcade-art.py [part ...]
Parts: pattern top spirit stadium lobby moments sky icons (default: all). Output: assets/arcade/.
Needs the tests' Playwright (GAME_URL and CHROMIUM_PATH work as in the browser suites).
Run it again whenever THE PATTERN's model, his spirit or the stadium changes.
"""
import base64, os, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8000')
OUT=Path(__file__).resolve().parent.parent/'assets'/'arcade'
HERO=31
# The page's own loop must not redraw over a picture while it is being taken.
HOLD='''const raf=requestAnimationFrame;window.artHold=false;window.requestAnimationFrame=f=>raf(t=>window.artHold?0:f(t));
localStorage.setItem('beybattleLeague',JSON.stringify({sound:false,motion:true,low:false,intro:false,player:%d,trained:true}))'''%HERO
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
# Three real moments of a duel, for the "how to play" strip. Time is stepped by hand, so every run looks the same.
SEED='''let artSeed=20;Math.random=()=>{artSeed=(artSeed*16807)%%2147483647;return artSeed/2147483647;};
localStorage.setItem('beybattleLeague',JSON.stringify({sound:false,motion:true,low:false,intro:false,player:%d,trained:true}));'''%HERO
SHOT='''([name,mode])=>{const d=__bey.display,[a,b]=d.fighters.map(f=>f.root.position),c=d.camera,w=640,h=427;d.render(0,1,0);d.renderer.setPixelRatio(1);d.renderer.setSize(w,h,false);d.post.resize(w,h);
 let look,from,fov=40;const mid=a.clone().add(b).multiplyScalar(.5),dir=b.clone().sub(a).setY(0).normalize();
 if(mode==='launch'){look=a.clone();look.y+=.35;from=look.clone();from.x+=1.5;from.y-=.2;from.z+=3.6;fov=46;}
 if(mode==='clash'){look=mid;look.y+=.25;from=mid.clone();from.x+=.6;from.y+=1.5;from.z+=3.3;fov=46;}
 if(mode==='special'){look=a.clone();look.y+=2.35;from=a.clone().addScaledVector(dir,6.6);from.y+=1.7;from.x-=dir.z*-1.4;from.z+=1.6;fov=52;}
 c.clearViewOffset();c.aspect=w/h;c.fov=fov;c.position.copy(from);c.up.set(0,1,0);c.lookAt(look);c.updateProjectionMatrix();d.post.aberration=d.post.zoom=0;d.draw(d.world);
 const out=Object.assign(document.createElement('canvas'),{width:w,height:h});out.getContext('2d').drawImage(d.canvas,0,0);d.resize();return [[name,out.toDataURL('image/webp',.5)]];}'''
def moments(browser):
 page=browser.new_page(viewport={'width':960,'height':640});page.on('pageerror',lambda e:print('Page error:',e));page.add_init_script(SEED);page.clock.install(time=1000000);page.clock.pause_at(1001000)
 def run(ms):
  while ms>0:page.clock.fast_forward(min(40,ms));ms-=40
 page.goto(BASE+'/beybattle.html?quality=2');page.wait_for_function('window.__bey');page.evaluate("__bey.setup('duel')")
 page.evaluate("()=>{const n=document.getElementById('change-rival');for(let i=0;i<4000&&document.getElementById('rival-name').textContent!==__bey.roster[30].name;i++)n.click();}")
 page.click('#start-match',force=True);run(600);save(page.evaluate(SHOT,['play-launch.webp','launch']))
 page.click('#auto-launch',force=True);page.evaluate("()=>{const d=__bey.display,event=d.event.bind(d);window.bigHit=false;d.event=e=>{if(e.type==='clash'&&e.power>9)window.bigHit=true;return event(e);};}")
 for _ in range(200):
  run(40)
  if page.evaluate('bigHit'):break
 run(80);save(page.evaluate(SHOT,['play-clash.webp','clash']))
 page.evaluate("()=>{const [a,b]=__bey.match.blades;b.decision=100;b.warning=0;a.energy=100;a.spin=70;}");page.keyboard.press('Space');run(1480);save(page.evaluate(SHOT,['play-special.webp','special']));page.close()

# Skybound: painted skies behind platforms, stars and blades drawn by the game's own code.
SKY='''()=>{
 startStage(0);state='title';progress.reduced=true;
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),TAU=Math.PI*2;
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const file=(name,c,q=.72,steps=0)=>{if(steps){const g=c.getContext('2d'),image=g.getImageData(0,0,c.width,c.height),p=image.data;for(let i=3;i<p.length;i+=4){const a=Math.round(p[i]/255*steps);p[i]=a*255/steps;if(!a)p[i-1]=p[i-2]=p[i-3]=0;}g.putImageData(image,0,0);}return [name,c.toDataURL('image/webp',q)];};
 // Borrow the game's drawing functions for one picture at `k` times their size.
 const game=(w,h,k,draw,lit=false)=>{const c=canvas(w*k,h*k),g=c.getContext('2d'),before=ctx;g.scale(k,k);ctx=g;camera=0;draw(g);ctx=before;if(!lit)return c;const day=canvas(c.width,c.height),d=day.getContext('2d');d.filter='brightness(1.22) saturate(1.45)';d.drawImage(c,0,0);return day;};
 const platform=(type,w=112)=>game(w+16,56,3,g=>{for(let i=0;i<3;i++)drawPlatform({type,x:8,y:8,w});},true);
 function cloud(g,x,y,w,top,low,puff=.34){
  const n=Math.max(5,Math.round(w/70)),shape=new Path2D();shape.rect(x+w*.04,y-2,w*.92,w*.06);
  for(let i=0;i<=n;i++){const t=i/n,r=w*puff*(.32+.68*Math.sin(Math.PI*(t*.86+.07)))*(.55+rnd()*.35)*.5;shape.moveTo(x+t*w+r,y);shape.arc(x+t*w,y-r*.25,r,0,TAU);}
  const fill=g.createLinearGradient(0,y-w*puff*.55,0,y+w*.09);fill.addColorStop(0,top);fill.addColorStop(.62,low);fill.addColorStop(1,low.slice(0,7)+'00');
  g.fillStyle=fill;g.fill(shape);
 }
 // stops: sky colours from the zenith down; sun: [x,y,size,colour]; banks: far to near cloud colours.
 function sky(w,h,{stops,sun,banks,rays=0,stars=0,isles='#ffffff'},horizon=.66){
  const c=canvas(w,h),g=c.getContext('2d'),fill=g.createLinearGradient(0,0,0,h*.92);stops.forEach((s,i)=>fill.addColorStop(i/(stops.length-1),s));g.fillStyle=fill;g.fillRect(0,0,w,h);
  const [sx,sy,size,color]=[sun[0]*w,sun[1]*h,sun[2]*w,sun[3]];
  for(let i=0;i<stars;i++){g.globalAlpha=.25+rnd()*.7;g.fillStyle='#fff';g.beginPath();g.arc(rnd()*w,rnd()*h*.6,.6+rnd()*w/520,0,TAU);g.fill();}g.globalAlpha=1;
  for(let i=0;i<rays;i++){const a=i/rays*TAU+.1,b=TAU/rays*(.2+rnd()*.3),beam=g.createRadialGradient(sx,sy,size*.6,sx,sy,w*.95);beam.addColorStop(0,color+'55');beam.addColorStop(1,color+'00');g.fillStyle=beam;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(a-b)*w*1.4,sy+Math.sin(a-b)*w*1.4);g.lineTo(sx+Math.cos(a+b)*w*1.4,sy+Math.sin(a+b)*w*1.4);g.fill();}
  const halo=g.createRadialGradient(sx,sy,size*.4,sx,sy,size*4.6);halo.addColorStop(0,color+'f0');halo.addColorStop(.25,color+'70');halo.addColorStop(1,color+'00');g.fillStyle=halo;g.fillRect(0,0,w,h);
  g.fillStyle='#fffdf2';g.beginPath();g.arc(sx,sy,size,0,TAU);g.fill();
  // Far floating islands share the silhouette of the platforms you land on.
  for(const [x,y,s] of [[.13,.3,.12],[.86,.22,.09],[.36,.5,.055],[.93,.47,.05]]){const X=x*w,Y=y*h,S=s*w;g.globalAlpha=.5;g.fillStyle=isles;g.beginPath();g.moveTo(X-S/2,Y);g.quadraticCurveTo(X-S*.2,Y-S*.13,X,Y-S*.09);g.quadraticCurveTo(X+S*.25,Y-S*.2,X+S/2,Y);g.lineTo(X+S*.24,Y+S*.26);g.lineTo(X-S*.04,Y+S*.42);g.lineTo(X-S*.28,Y+S*.2);g.closePath();g.fill();}g.globalAlpha=1;
  banks.forEach(([top,low],i)=>{const k=i/(banks.length-1||1),y=h*(horizon+k*(1.04-horizon)),W=w*(.34+k*.36);for(let x=-W*.4-rnd()*W*.3;x<w;x+=W*(.5+rnd()*.22))cloud(g,x,y+(rnd()-.5)*h*.05,W*(.8+rnd()*.5),top,low);
   const base=g.createLinearGradient(0,y,0,y+h*.2);base.addColorStop(0,low.slice(0,7)+'00');base.addColorStop(1,low);g.fillStyle=base;g.fillRect(0,y,w,h-y);});
  return c;
 }
 const WORLD_ART=[
  {stops:['#0b4f8f','#1e93c9','#6fe0d8','#d9fff0'],sun:[.7,.42,.045,'#eafff2'],banks:[['#ffffff','#bff3ea'],['#ffffff','#8fdcd6'],['#f4fffb','#58b9c4']],rays:14,isles:'#0f6f94'},
  {stops:['#1d4fd0','#4a9cff','#a6dcff','#ffffff'],sun:[.3,.3,.05,'#ffffff'],banks:[['#ffffff','#d3ecff'],['#ffffff','#a3d2ff'],['#ffffff','#7cb6f5']],rays:16,isles:'#3a78da'},
  {stops:['#3b0f3f','#a5223f','#ff6a2e','#ffcf5c'],sun:[.6,.5,.08,'#ffe08a'],banks:[['#ffb35e','#d9473a'],['#ff8a4a','#8f2338'],['#d94a3c','#4a1030']],rays:12,isles:'#5c1531'},
  {stops:['#120b3a','#3a1f8f','#8d4be0','#5ff0d0'],sun:[.72,.3,.035,'#d9c4ff'],banks:[['#c7a4ff','#6b3fc4'],['#a07bff','#41248f'],['#6c4bd6','#24135c']],rays:9,stars:90,isles:'#2a1566'},
  {stops:['#050716','#101c4d','#3a3f94','#ffd77a'],sun:[.5,.36,.05,'#ffe9a8'],banks:[['#ffe7ad','#8c7fc0'],['#c3b4ee','#4b478f'],['#8078c4','#1f2154']],rays:18,stars:160,isles:'#181f55'}
 ];
 const files=WORLD_ART.map((art,i)=>file(`world-${i+1}.webp`,sky(440,330,art,.7),.62));
 seed=11;files.push(file('sky-dawn.webp',sky(1240,1000,{stops:['#2a2f8a','#7d4fc4','#ff7fa8','#ffb877','#ffe9a6'],sun:[.6,.5,.07,'#fff0b8'],banks:[['#fff3dc','#ffb3a0'],['#ffe3d2','#ff93a4'],['#ffd3d8','#c86bb0'],['#f7b8dc','#7446a4']],rays:18,stars:36,isles:'#a04f9e'},.62),.66));
 const near=canvas(1240,330),g=near.getContext('2d');seed=5;for(const [x,y,w,a,b] of [[-120,210,640,'#ffffff','#f7a9c8'],[430,240,560,'#fff4ee','#f39ac0'],[800,190,620,'#ffffff','#f7a9c8'],[180,300,700,'#ffe9f0','#c678c0'],[760,310,700,'#ffe9f0','#c678c0']])cloud(g,x,y,w,a,b,.36);
 files.push(file('sky-clouds.webp',near,.6));
 for(const type of ['normal','moving','fragile','boost','checkpoint'])files.push(file(`platform-${type}.webp`,type==='checkpoint'?game(128,96,3,()=>{checkpoint=null;const p={type,x:8,y:44,w:112};checkpoint=p;for(let i=0;i<3;i++)drawPlatform(p);},true):platform(type),.8));
 // The portal's label would be unreadable at poster size.
 const label=textAt;textAt=()=>{};files.push(file('portal.webp',game(144,150,3,()=>{for(let i=0;i<2;i++)drawPlatform({type:'finish',x:16,y:104,w:112});}),.6,12),file('star.webp',game(28,28,5,()=>drawStar({x:14,y:14})),.8));textAt=label;
 // The in-game glow is wider than the picture; fade it before it meets the edge.
 for(const {id} of BLADES){progress.blade=id;files.push(file(`blade-${id}.webp`,game(110,110,2.6,g=>{drawBeybladeArt(55,55,48,0,true);const m=g.createRadialGradient(55,55,49,55,55,54);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');g.globalCompositeOperation='destination-in';g.fillStyle=m;g.fillRect(0,0,110,110);}),.7,12));}
 return files;}'''
# Home-screen icons: the blade from above, inside the safe circle for the maskable one.
ICONS='''()=>{const {art}=window;art.studio(31);art.size(1200,1200);art.cam([0,6,1.1],[0,.1,0],32);art.grade(.92,.4);const top=art.blur([()=>art.pose(.52,.12)]),box=art.bounds(top);
 return [['icon-192.png',192,.94],['icon-512.png',512,.94],['icon-maskable-512.png',512,.74],['apple-touch-icon.png',180,.86]].map(([name,size,fit])=>{const c=art.canvas(size,size),g=c.getContext('2d'),m=size/2,glow=g.createRadialGradient(m,m,0,m,m,size*.72);
  glow.addColorStop(0,'#7a5cff');glow.addColorStop(.45,'#2b2380');glow.addColorStop(1,'#0a1030');g.fillStyle=glow;g.fillRect(0,0,size,size);
  g.fillStyle='#ffffff14';for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(m,m);g.lineTo(m+Math.cos(a)*size,m+Math.sin(a)*size);g.lineTo(m+Math.cos(a+.2)*size,m+Math.sin(a+.2)*size);g.fill();}
  const w=size*fit,blade=art.crop(top,box,Math.round(w));g.drawImage(blade,(size-blade.width)/2,(size-blade.height)/2);
  // Fewer colour steps: a third of the PNG size, no visible change.
  const image=g.getImageData(0,0,size,size),p=image.data;for(let i=0;i<p.length;i++)if(i%4<3)p[i]=Math.round(p[i]/8.5)*8.5;g.putImageData(image,0,0);return [name,c.toDataURL('image/png')];});}'''
# THE PATTERN from above, for the little blade that hops through Skybound's card.
TOP='''()=>{const {art}=window;art.studio(31);art.size(900,900);art.cam([0,6,1.1],[0,.1,0],32);art.grade(.92,.4);const top=art.blur([()=>art.pose(.52,.12)]);return [art.file('blade-pattern.webp',art.crop(top,art.bounds(top),286),.8)];}'''
def save(files):
 for name,url in files:
  data=base64.b64decode(url.split(',')[1]);(OUT/name).write_bytes(data);print(f'{name}: {len(data)/1024:.0f} KB',flush=True)
def beybattle(browser):
 page=browser.new_page(viewport={'width':1200,'height':800});page.on('pageerror',lambda e:print('Page error:',e));page.add_init_script(HOLD)
 page.goto(BASE+'/beybattle.html?quality=2');page.wait_for_function('window.__bey');page.wait_for_timeout(1000);return page
def duel(page):
 page.evaluate("__bey.setup('duel')");page.click('#start-match',force=True);page.wait_for_function('__bey.match');page.wait_for_timeout(500);page.evaluate(KIT)
if __name__=='__main__':
 OUT.mkdir(parents=True,exist_ok=True);want=sys.argv[1:] or ['pattern','top','spirit','stadium','lobby','moments','sky','icons']
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
  if {'pattern','top','spirit','icons'}&set(want):
   page=beybattle(browser);page.evaluate(KIT)
   if 'pattern' in want:save(page.evaluate(PATTERN))
   if 'top' in want:save(page.evaluate(TOP))
   if 'spirit' in want:save(page.evaluate(SPIRIT))
   if 'icons' in want:save(page.evaluate(ICONS))
   page.close()
  for part,shot in (('stadium',STADIUM),('lobby',LOBBY)):
   if part in want:page=beybattle(browser);duel(page);save(page.evaluate(shot));page.close()
  if 'moments' in want:moments(browser)
  if 'sky' in want:
   page=browser.new_page();page.on('pageerror',lambda e:print('Page error:',e));page.goto(BASE+'/beyblade-climber.html');page.wait_for_function('window.patternClimberReady');save(page.evaluate(SKY));page.close()
  browser.close()
