// Pictures made by scripts/sky-art.py, plus the few that are cheap to make here. Nothing waits for them:
// until one has loaded the climb is drawn with plain shapes.
const SPRITE={w:340,h:320,unit:400/3,top:158,drum:69,gate:71},BEY={size:176,width:159,foot:119};   // see KINDS and beys() in sky-art.py
const KIND={normal:0,moving:2,fragile:3,boost:4,checkpoint:5,finish:7};
const pictures=new Map(),made=new Map();
function picture(path){let p=pictures.get(path);if(!p){p=new Image();p.decoding='async';p.src=path;pictures.set(path,p);}return p;}
const loaded=p=>p.complete&&p.naturalWidth>0;
const worldSheet=w=>picture(`assets/sky/world-${w+1}.webp?v=1`),things=()=>picture('assets/sky/things.webp?v=1'),beys=()=>picture('assets/sky/beys.webp?v=1');
const ui=name=>picture(`assets/ui/${name}.webp`),face=id=>picture(`assets/trainers/${id}.webp`);
const sheet=(w,h)=>Object.assign(document.createElement('canvas'),{width:Math.max(1,Math.round(w)),height:Math.max(1,Math.round(h))});
// Make once, keep a few.
function keep(key,make){let c=made.get(key);if(!c){c=make();if(!c)return null;made.set(key,c);if(made.size>60)made.delete(made.keys().next().value);}return c;}
// A white picture washed with two colours, lit from above.
function tinted(key,source,rect,top,low,strength=1){
 return loaded(source)?keep(key,()=>{const [x,y,w,h]=rect||[0,0,source.naturalWidth,source.naturalHeight],k=Math.min(1,420/w),c=sheet(w*k,h*k),g=c.getContext('2d');g.drawImage(source,x,y,w,h,0,0,c.width,c.height);
  const f=g.createLinearGradient(0,c.height*.2,0,c.height*.8);f.addColorStop(0,top);f.addColorStop(1,low);
  if(strength===1){g.globalCompositeOperation='multiply';g.fillStyle=f;g.fillRect(0,0,c.width,c.height);}else{g.globalCompositeOperation='source-atop';g.globalAlpha=strength;g.fillStyle=f;g.fillRect(0,0,c.width,c.height);}
  g.globalCompositeOperation='destination-in';g.globalAlpha=1;g.drawImage(source,x,y,w,h,0,0,c.width,c.height);return c;}):null;
}
const CLOUDS=[0,1,2].map(i=>[i*341,512,340,200]);
const cloud=(world,i)=>tinted(`cloud${world}.${i}`,things(),CLOUDS[i],WORLDS[world].cloud,WORLDS[world].shade);
const stormCloud=i=>tinted('storm'+i,things(),CLOUDS[i],'#7a58c4','#1c0f3c');
const farIsland=world=>tinted('isle'+world,picture(`assets/road/${WORLDS[world].isle}.webp`),null,WORLDS[world].far,WORLDS[world].sky[1],.62);
// The still part of a sky: colour, sun, rays and stars. Taller than the screen, so climbing has somewhere to go.
// Painted in small strokes: all at once takes long enough to drop frames when Storm Run enters a new world.
function* skyStrokes(world,w,h){
 const o=WORLDS[world],c=sheet(w,h),g=c.getContext('2d'),fill=g.createLinearGradient(0,0,0,h);o.sky.forEach((s,i)=>fill.addColorStop([0,.55,1][i],s));g.fillStyle=fill;g.fillRect(0,0,w,h);
 let seed=world*77+9;const r=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let i=0;i<(o.stars||0);i++){g.globalAlpha=.3+r()*.7;g.fillStyle=r()<.2?'#ffe9b0':'#ffffff';g.beginPath();g.arc(r()*w,r()*h*.8,(.5+r()*1.3)*Math.max(1,w/900),0,Math.PI*2);g.fill();}g.globalAlpha=1;yield;
 const [sx,sy,size,color]=[o.sun[0]*w,o.sun[1]*h,o.sun[2]*Math.min(w,h*.7),o.sun[3]];g.globalCompositeOperation='lighter';
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.15,b=.1+r()*.12,ray=g.createRadialGradient(sx,sy,size*.5,sx,sy,h*.8);ray.addColorStop(0,color+'38');ray.addColorStop(1,color+'00');g.fillStyle=ray;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(a)*h,sy+Math.sin(a)*h);g.lineTo(sx+Math.cos(a+b)*h,sy+Math.sin(a+b)*h);g.fill();yield;}
 const halo=g.createRadialGradient(sx,sy,size*.5,sx,sy,size*4);halo.addColorStop(0,color+'cc');halo.addColorStop(.3,color+'44');halo.addColorStop(1,color+'00');g.fillStyle=halo;g.fillRect(0,0,w,h);yield;
 g.globalCompositeOperation='source-over';const disc=g.createRadialGradient(sx-size*.2,sy-size*.25,0,sx,sy,size);disc.addColorStop(0,'#ffffff');disc.addColorStop(.85,color);disc.addColorStop(1,color+'00');g.fillStyle=disc;g.beginPath();g.arc(sx,sy,size,0,Math.PI*2);g.fill();return c;
}
const skyKey=(world,w,h)=>`sky${world}.${w}.${h}`;
function skyPicture(world,w,h){return keep(skyKey(world,w,h),()=>{const strokes=skyStrokes(world,w,h);for(;;){const s=strokes.next();if(s.done)return s.value;}});}
// One stroke a frame towards the next world, so it is ready before the climb gets there.
let ahead={};
function paintAhead(world,w,h){
 const key=skyKey(world,w,h);if(made.has(key))return;
 if(ahead.key!==key){ahead={key,strokes:skyStrokes(world,w,h)};worldSheet(world).decode?.().catch(()=>{});return;}
 const s=ahead.strokes.next();if(s.done){keep(key,()=>s.value);for(let i=0;i<3;i++)cloud(world,i);farIsland(world);ahead={};}
}
const glow=(color,size=64)=>keep('glow'+color+size,()=>{const c=sheet(size*2,size*2),g=c.getContext('2d'),f=g.createRadialGradient(size,size,0,size,size,size);f.addColorStop(0,color);f.addColorStop(.35,color+'99');f.addColorStop(1,color+'00');g.fillStyle=f;g.fillRect(0,0,size*2,size*2);return c;});
// The light turning inside a gate.
const swirl=()=>keep('swirl',()=>{const c=sheet(200,200),g=c.getContext('2d'),f=g.createRadialGradient(100,100,4,100,100,98);f.addColorStop(0,'#ffffff');f.addColorStop(.3,'#a8fff0');f.addColorStop(.7,'#2fc8ff');f.addColorStop(1,'#3a4fe0');g.fillStyle=f;g.beginPath();g.arc(100,100,98,0,Math.PI*2);g.fill();
 g.strokeStyle='#ffffffb0';g.lineCap='round';for(let a=0;a<3;a++){g.beginPath();for(let i=0;i<40;i++){const t=i/39,q=a/3*Math.PI*2+t*4.4;g[i?'lineTo':'moveTo'](100+Math.cos(q)*t*92,100+Math.sin(q)*t*92);}g.lineWidth=11;g.stroke();}return c;});
