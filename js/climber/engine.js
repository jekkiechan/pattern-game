// The climb itself: a fixed 60 Hz simulation with no drawing, sound or page in it. It says what happened
// through `emit`; state.js and render.js decide what that looks like. tests/climb.mjs runs it on its own.
let state='title',mode='stage',currentStage=0,paused=false,player=null,run=null,checkpoint=null,focus=0;
let platforms=[],collectStars=[],gems=[],foes=[],rings=[],orbs=[],flags=[],events=[];
let starsCollected=0,starsTotal=0;
const input={left:false,right:false,drop:false,burst:false};
const emit=(kind,data={})=>{events.push({kind,...data});if(events.length>200)events.shift();};
const height=()=>Math.max(0,Math.floor((GROUND-16-run.highY)/METRE));
const flowing=()=>run.combo>=5;
const moving=()=>state==='playing'||state==='demo';   // demo: the climb behind the menus
const makePlatform=(x,y,w,type,i,more)=>({x,y,w,type,i,baseX:x,broken:false,restore:0,phase:i*1.71,charged:false,hit:0,look:i*7%2,world:0,...more});
function arc(a,b,count=3){   // gems along the path a bounce really takes
 const x0=a.x+a.w/2,x1=b.x+b.w/2,y0=a.y-16,rise=y0-(b.y-16),T=(-JUMP+Math.sqrt(JUMP*JUMP-2*GRAVITY*Math.min(rise,118)))/GRAVITY;
 for(let k=1;k<=count;k++){const t=T*(.18+.6*k/(count+.4));gems.push({x:x0+(x1-x0)*Math.min(1,t/T*1.08),y:y0+JUMP*t+GRAVITY*t*t/2,taken:false});}
}
const place=(what,x,y,i)=>{if(what==='hush')foes.push({x,y,baseX:x,phase:i*2.3,range:24,alive:true,shy:0});else if(what==='ring')rings.push({x,y,rest:0});else orbs.push({x,y,type:what,taken:false});};
function reset(blade){
 platforms=[];collectStars=[];gems=[];foes=[];rings=[];orbs=[];flags=[];events=[];starsCollected=0;starsTotal=0;input.left=input.right=input.drop=input.burst=false;
 player={x:W/2,y:GROUND-35,vx:0,vy:-5,angle:0,spinSpeed:.17,radius:16,energy:100,burstFrames:0,rocket:0,magnet:0,bubble:false,carry:0,squash:0,prevX:W/2,prevY:GROUND-35,prevAngle:0};
 run={blade:BLADES.find(b=>b.id===blade)||BLADES[0],frames:0,rescues:0,landings:0,clean:0,bursts:0,highY:player.y,combo:0,best:0,gems:0,bops:0,wind:0,usedDrop:false,landed:0,world:0,only:null,storm:null,passed:0};
 platforms.push(makePlatform(W/2-70,GROUND,140,'normal',0));checkpoint=platforms[0];focus=player.y;paused=false;
}
function buildStage(stageIdx,blade){
 mode='stage';currentStage=stageIdx;reset(blade);
 const cfg=STAGES[stageIdx],types={n:'normal',m:'moving',f:'fragile',b:'boost',c:'checkpoint'};starsTotal=cfg.stars;run.world=cfg.world;
 for(let i=0;i<cfg.route.length;i++)platforms.push(makePlatform(cfg.x[i]-cfg.width/2,GROUND-(i+1)*cfg.gap,cfg.width,types[cfg.route[i]],i+1));
 const last=platforms.at(-1);platforms.push(makePlatform(last.x+last.w/2-60,last.y-78,120,'finish',platforms.length));
 for(let i=0;i<cfg.stars;i++){const p=platforms[1+Math.round(i*(cfg.route.length-1)/(cfg.stars-1))];collectStars.push({x:p.x+p.w/2,y:p.y-27,collected:false,platform:p});}
 for(let i=0;i<platforms.length-1;i++)if(platforms[i].type!=='boost')arc(platforms[i],platforms[i+1]);
 for(const [i,what] of Object.entries(cfg.with||{})){
  const a=platforms[+i],b=platforms[+i+1],x=a.x+a.w/2;
  if(what==='hush')place(what,x>W/2?70:W-70,(a.y+b.y)/2-10,+i);                       // off the path: a choice, not a trap
  else if(what==='ring')place(what,(x+b.x+b.w/2)/2,b.y-52,+i);else place(what,x,a.y-72,+i);
 }
 for(const [i,x] of cfg.side||[]){const p=platforms[i],y=p.y-Math.round(cfg.gap*.45);platforms.push(makePlatform(x-31,y,62,'normal',i,{side:true}));for(let k=0;k<5;k++)gems.push({x:x+(k-2)*17,y:y-46-(k%2?0:12),taken:false});}
 for(const p of platforms)p.world=cfg.world;
}
// --- Storm Run: the sky never ends, and something is climbing after you ---------------------------------
const STORM_START=GROUND+520;
// `world` keeps one sky and leaves the storm out: that is the climb behind the menus.
function buildStorm(blade,seed=1+Math.floor(Math.random()*2147483000),world=null){
 mode='storm';reset(blade);run.seed=seed;run.random=()=>(run.seed=run.seed*16807%2147483647)/2147483647;run.storm=world===null?STORM_START:null;run.only=world;run.world=world??0;platforms[0].world=run.world;
 run.landed=0;run.next={y:GROUND,x:W/2,i:1,last:'normal',prize:7};flags=world===null?FRIENDS.map(f=>({...f,y:GROUND-16-f.at*METRE,passed:false})):[];extend();
}
const worldAt=metres=>{if(run.only!==null)return run.only;let w=0;WORLDS.forEach((o,i)=>{if(metres>=o.at)w=i;});return w;};
function extend(){
 const g=run.next,r=run.random;
 while(g.y>focus-1500){
  const metres=(GROUND-g.y)/METRE,hard=Math.min(1,metres/1300),i=g.i++;
  let type='normal';const p=r();
  if(i>3&&(g.last==='normal'||r()>.55))type=p<.13+hard*.2?'moving':p<.25+hard*.33?'fragile':p<.37+hard*.36?'boost':'normal';
  const w=Math.round(102-hard*24),gap=76+hard*15+(r()-.5)*4,step=46+r()*(34+hard*8);let side=r()<.5?-1:1;if(g.x+side*step<62||g.x+side*step>W-62)side=-side;
  const x=Math.max(62,Math.min(W-62,g.x+side*step)),y=g.y-gap,now=makePlatform(x-w/2,y,w,type,i,{world:worldAt(metres)}),before=platforms.at(-1).side?platforms.at(-2):platforms.at(-1);
  platforms.push(now);if(g.last!=='boost'&&r()<.75)arc(before,now);
  if(i===g.prize){place(['magnet','bubble','rocket'][Math.floor(r()*3)],x,y-72,i);g.prize+=10+Math.floor(r()*6);}
  else if(i>5&&r()<.12+hard*.16)place('hush',x>W/2?64+r()*20:W-64-r()*20,y+gap*.4,i);
  else if(i>8&&r()<.13)place('ring',(x+g.x)/2,y-50,i);
  else if(i>6&&r()<.1){const sx=x>W/2?x-150:x+150;if(sx>50&&sx<W-50){platforms.push(makePlatform(sx-31,y-30,62,'normal',i,{side:true,world:now.world}));for(let k=0;k<5;k++)gems.push({x:sx+(k-2)*17,y:y-76-(k%2?0:12),taken:false});}}
  Object.assign(g,{y,x,last:type});
 }
 // Forget what the storm has swallowed, so a long run stays light.
 const low=focus+900,keep=o=>o.y<low;if(platforms[0].y>low+300){platforms=platforms.filter(keep);gems=gems.filter(o=>keep(o)&&!o.taken);foes=foes.filter(keep);rings=rings.filter(keep);orbs=orbs.filter(o=>keep(o)&&!o.taken);}
}
function stormTick(){
 if(run.storm===null||run.frames<240)return;
 run.storm-=.62+Math.min(1.7,height()/1500)*.86;run.storm=Math.min(run.storm,run.highY+620);   // never too far behind to matter
 if(player.y+player.radius>run.storm&&!player.rocket&&!saved())lose();
}
function lose(){if(state==='over')return;state='over';emit('over',{metres:height()});}
// A bubble carries you back up from any fall, once.
function saved(){if(!player.bubble)return false;player.bubble=false;player.vy=-16.5;player.carry=70;player.energy=100;if(run.storm)run.storm+=220;emit('saved');return true;}
// ---------------------------------------------------------------------------------------------------
function burst(){
 if(!moving()||paused||player.energy<100||player.rocket)return false;
 player.vy=run.blade.burst;player.energy=0;player.burstFrames=30;run.bursts++;emit('burst');return true;
}
function rescue(){
 run.rescues++;run.combo=0;const p=checkpoint;Object.assign(player,{x:p.x+p.w/2,y:p.y-20,vx:0,vy:JUMP,energy:100,burstFrames:0});player.prevX=player.x;player.prevY=player.y;run.landed=p.i;
 focus=player.y;input.left=input.right=input.drop=input.burst=false;platforms.forEach(p=>{p.broken=false;p.restore=0;});emit('rescue');
}
const charge=n=>{player.energy=Math.min(100,player.energy+n);};
function land(p){
 player.y=p.y-player.radius;player.vy=p.type==='boost'?-12.4:JUMP;player.squash=10;player.carry=0;p.hit=12;run.landings++;run.landed=Math.max(run.landed,p.i);
 const centered=Math.abs(player.x-(p.x+p.w/2))<p.w*.25,fresh=centered&&!p.charged;
 if(fresh){p.charged=true;run.clean++;run.combo++;run.best=Math.max(run.best,run.combo);charge(35);}else if(!centered)run.combo=0;
 emit('land',{x:player.x,y:p.y,type:p.type,fresh,combo:run.combo});if(fresh&&run.combo===5)emit('flow');
 if(p.type==='fragile'){p.broken=true;p.restore=180;emit('crumble',{x:p.x+p.w/2,y:p.y,w:p.w});}
 if(p.type==='checkpoint'&&checkpoint!==p){checkpoint=p;player.energy=100;emit('checkpoint',{x:p.x+p.w/2,y:p.y});}
 if(p.type==='finish'){state='clear';emit('clear',{x:p.x+p.w/2,y:p.y});}
}
const near=(o,r)=>(player.x-o.x)**2+(player.y-o.y)**2<r*r;
function takeGem(g){g.taken=true;const n=flowing()?2:1;run.gems+=n;charge(3);emit('gem',{x:g.x,y:g.y,n});}
function touchThings(){
 const pull=player.magnet>0||player.rocket>0,reach=run.blade.pickup;
 for(const g of gems){if(g.taken||Math.abs(g.y-player.y)>150)continue;if(pull&&near(g,135)){g.x+=(player.x-g.x)*.22;g.y+=(player.y-g.y)*.22;}if(near(g,reach-6))takeGem(g);}
 for(const s of collectStars){if(s.collected)continue;s.x=s.platform.x+s.platform.w/2;if(near(s,pull?120:reach)){s.collected=true;starsCollected++;charge(45);emit('star',{x:s.x,y:s.y,all:starsCollected===starsTotal});}}
 for(const o of orbs)if(!o.taken&&near(o,34)){o.taken=true;if(o.type==='magnet')player.magnet=480;else if(o.type==='bubble')player.bubble=true;else{player.rocket=76;player.burstFrames=0;}emit('orb',{x:o.x,y:o.y,type:o.type});}
 for(const r of rings){if(r.rest>0){r.rest--;continue;}if(Math.abs(player.x-r.x)<34&&(player.prevY-r.y)*(player.y-r.y)<=0&&!player.rocket){r.rest=70;player.vy=-11.6;charge(15);emit('ring',{x:r.x,y:r.y});}}
 for(const f of foes){
  if(!f.alive)continue;f.x=f.baseX+Math.sin(run.frames*.025+f.phase)*f.range;if(f.shy>0)f.shy--;
  if(!near(f,31))continue;
  if(player.rocket||player.burstFrames>0||(player.vy>0&&player.y<f.y-6)){f.alive=false;run.bops++;run.combo++;run.best=Math.max(run.best,run.combo);charge(30);if(!player.rocket)player.vy=-10.6;player.squash=10;for(let k=0;k<5;k++)gems.push({x:f.x+(k-2)*18,y:f.y-58-(k%2?0:14),taken:false});emit('bop',{x:f.x,y:f.y,combo:run.combo});}
  else if(!f.shy){f.shy=45;run.combo=0;player.vx=(player.x<f.x?-1:1)*4.4;player.vy=Math.max(player.vy,-2);emit('bump',{x:f.x,y:f.y});}
 }
}
function update(){
 if(!moving()||paused)return;
 const p=player,b=run.blade;run.frames++;p.prevX=p.x;p.prevY=p.y;p.prevAngle=p.angle;if(p.squash>0)p.squash--;
 const move=(input.right?1:0)-(input.left?1:0),dropping=input.drop&&!p.rocket;
 if(dropping&&!run.usedDrop){run.usedDrop=true;emit('drop');}
 if(input.burst){input.burst=false;burst();}
 // A crosswind comes in waves, and always says so first.
 if(run.world>=3){const cycle=run.frames%600,way=Math.floor(run.frames/600)%2?-1:1;run.wind=cycle>330&&cycle<510?way*.045:0;if(cycle===270)emit('wind',{way});}else run.wind=0;
 p.vx=(p.vx+move*b.force+run.wind)*b.drag;
 if(p.rocket>0){p.rocket--;p.vy=p.rocket?-12:-9;}else p.vy=Math.min(15,p.vy+(dropping?.6:GRAVITY));
 if(p.carry>0){p.carry--;const home=platforms.filter(q=>!q.broken&&!q.side).reduce((a,q)=>Math.abs(q.y-run.highY)<Math.abs(a.y-run.highY)?q:a);p.vx+=Math.max(-.6,Math.min(.6,(home.x+home.w/2-p.x)*.02));}
 if(p.magnet>0)p.magnet--;p.burstFrames=Math.max(0,p.burstFrames-1);p.angle+=p.spinSpeed+(p.burstFrames||p.rocket?.2:0);
 const foot=p.y+p.radius;p.x+=p.vx;p.y+=p.vy;
 // Soft walls keep the route readable: nobody wraps round the screen.
 if(p.x<p.radius){p.x=p.radius;p.vx=Math.max(0,p.vx)*.5;}if(p.x>W-p.radius){p.x=W-p.radius;p.vx=Math.min(0,p.vx)*.5;}
 for(const q of platforms){if(q.hit>0)q.hit--;if(q.type==='moving')q.x=q.baseX+Math.sin(run.frames*.018+q.phase)*(q.world<2?18:24);if(q.broken&&--q.restore<=0)q.broken=false;}
 // Sweep the feet through the top of each platform: no landing from the side or below.
 if(p.vy>0&&!dropping&&!p.rocket)for(const q of platforms){if(q.broken||foot>q.y+1||p.y+p.radius<q.y||p.x+p.radius*.8<q.x||p.x-p.radius*.8>q.x+q.w)continue;land(q);break;}
 if(!moving())return;
 touchThings();run.highY=Math.min(run.highY,p.y);focus+=(p.y-focus)*(p.y<focus?.12:.06);
 if(mode==='storm'){
  extend();const metres=height(),world=worldAt(metres);if(world!==run.world){run.world=world;emit('world',{world});}
  for(const f of flags)if(!f.passed&&metres>=f.at){f.passed=true;run.passed++;emit('pass',{name:f.name,id:f.id,at:f.at});}
  stormTick();if(!moving())return;
 }
 if(p.y>focus+FALL||p.y>GROUND+85){if(saved())return;if(mode==='storm')lose();else rescue();}
}
// Plays by the same buttons as a person. The home screen shows it off; the tests use it to prove every route.
function autopilot(){
 const next=platforms.find(p=>!p.side&&p.i===run.landed+1)||platforms.find(p=>!p.side&&p.i>run.landed)||platforms.at(-1),up=player.rocket||player.carry?platforms.find(p=>!p.side&&p.y<player.y-20)||next:next;
 const dx=up.x+up.w/2-player.x-player.vx*5;input.right=dx>3;input.left=dx<-3;
 if(mode==='storm'&&player.vy>4&&player.y>next.y+20&&player.energy>=100)input.burst=true;
}
