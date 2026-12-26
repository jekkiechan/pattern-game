// Skybound without a browser: every stage with every blade, and the Storm Run on many skies.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=['config','engine'].map(f=>readFileSync(new URL(`../js/climber/${f}.js`,import.meta.url),'utf8')).join('\n');
const box=vm.createContext({console,Math});
const run=code=>vm.runInContext(code,box);
run(source);
const out=JSON.parse(run(`(()=>{
 const routes=[],storms=[];
 for(const blade of BLADES)for(let stage=0;stage<10;stage++){
  buildStage(stage,blade.id);state='playing';let finite=true,most=0;
  for(let f=0;f<12000&&state==='playing';f++){autopilot();update();events.length=0;most=Math.max(most,Math.abs(player.vx));finite&&=Number.isFinite(player.x+player.y+focus);}
  finite&&=[...platforms,...collectStars,...gems,...foes,...rings,...orbs].every(o=>Number.isFinite(o.x+o.y)&&o.x>=-1&&o.x<=W+1);
  routes.push({blade:blade.id,stage:stage+1,state,finite,rescues:run.rescues,stars:starsCollected,total:starsTotal,gems:run.gems,all:gems.length,bops:run.bops,seconds:Math.round(run.frames/60)});
 }
 for(const blade of BLADES)for(let seed=1;seed<=12;seed++){
  buildStorm(blade.id,seed*7919);state='playing';let most=0,worst=0;
  for(let f=0;f<60*240&&state==='playing';f++){autopilot();update();events.length=0;most=Math.max(most,platforms.length+gems.length+foes.length+rings.length+orbs.length);}
  storms.push({blade:blade.id,seed,metres:height(),gems:run.gems,most,seconds:Math.round(run.frames/60),passed:run.passed,state});
 }
 return JSON.stringify({routes,storms});
})()`));
for(const r of out.routes)assert(r.finite&&r.state==='clear'&&r.rescues===0&&r.gems>5,JSON.stringify(r));
const heights=out.storms.map(s=>s.metres).sort((a,b)=>a-b),middle=heights[heights.length>>1];
if(process.argv.includes('-v')){for(const r of out.routes)console.log(Object.values(r).join(' '));for(const s of out.storms)console.log(Object.values(s).join(' '));}
assert(heights[0]>=40,'Every sky gives a fair start: '+heights[0]);assert(middle>=250,'A steady player gets well into the climb: '+middle);
assert(Math.max(...out.storms.map(s=>s.most))<420,'A long run stays light');
// The rules people feel.
const check=JSON.parse(run(`(()=>{
 const r={},start=(s=0)=>{buildStage(s,'pattern');state='playing';};
 start(2);let f=foes[0];Object.assign(player,{x:f.x,y:f.y-40,vy:3,vx:0});for(let i=0;i<20&&f.alive;i++){f.baseX=player.x;update();}r.bop=[f.alive,player.vy<-9,run.bops,events.some(e=>e.kind==='bop')];
 start(2);f=foes[0];Object.assign(player,{x:f.x,y:f.y+34,vy:-6,vx:0});for(let i=0;i<8;i++)update();r.bump=[f.alive,events.some(e=>e.kind==='bump'),run.rescues];
 start(3);const g=rings[0];Object.assign(player,{x:g.x,y:g.y+6,vy:-5,vx:0});update();update();r.ring=[player.vy<-10,events.some(e=>e.kind==='ring')];
 start(0);player.bubble=true;player.y=GROUND+100;update();r.bubble=[run.rescues,player.bubble,player.vy<-15];
 start(2);checkpoint=platforms.find(p=>p.type==='checkpoint');collectStars[0].collected=true;starsCollected=1;player.y=GROUND+100;update();r.rescue=[run.rescues,starsCollected,player.x===checkpoint.x+checkpoint.w/2,player.energy];
 start(0);player.energy=100;input.burst=true;update();r.burst=[run.bursts,player.vy<-12];input.burst=true;update();r.empty=run.bursts;
 buildStorm('pattern',5);state='playing';run.frames=400;run.storm=player.y;update();r.storm=[state,events.some(e=>e.kind==='over')];
 buildStorm('pattern',5);const a=JSON.stringify(platforms.slice(0,20));buildStorm('pattern',5);r.same=a===JSON.stringify(platforms.slice(0,20));
 return JSON.stringify(r);
})()`));
assert.deepEqual(check,{bop:[false,true,1,true],bump:[true,true,0],ring:[true,true],bubble:[0,false,true],rescue:[1,1,true,100],burst:[1,true],empty:1,storm:['over',true],same:true});
console.log(`Climb checks passed: 40 routes with no rescues, 48 storm runs (middle ${middle} m, lowest ${heights[0]} m, highest ${heights.at(-1)} m), bop, bump, ring, bubble, rescue, burst and storm rules.`);
