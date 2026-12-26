// Plays every island of the Wind Road through the same inputs a thumb gives: walk, slide, launch, talk.
import assert from 'node:assert/strict';
import {ISLANDS} from '../src/beybattle/field-maps.js';
import {CHAPTERS,BREEZES,CHATTER,readJourney} from '../src/beybattle/journey.js';
import {Field} from '../src/beybattle/field-sim.js';
const count=(rows,chars)=>[...rows.join('')].filter(c=>chars.includes(c)).length;
assert.equal(ISLANDS.length,CHAPTERS.length);
ISLANDS.forEach((m,i)=>{
 const name=CHAPTERS[i].place;
 assert(m.rows.every(r=>r.length===m.rows[0].length),name+': rows are equally long '+m.rows.map(r=>r.length));
 assert.equal(count(m.rows,'GC*'),BREEZES,name+': Breezes');assert.equal(count(m.rows,'S'),1);assert.equal(count(m.rows,'O'),1);
 assert(!m.song||m.song.length===count(m.rows,'m')&&new Set(m.song).size===m.song.length,name+': song');
 assert(CHAPTERS[i].talks.arrive.length,name+': arrival');
 // The sky must close the island in, so nobody can walk off it.
 m.rows.forEach((r,y)=>[...r].forEach((c,x)=>{if('~TRPFHY'.includes(c))return;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=m.rows[y+b]?.[x+a]??'~';assert(n!=='~'||'rbc'.includes(c)||n===undefined,`${name}: open edge at ${x},${y} (${c})`);}}));
 for(const f of Object.values(m.friends))assert(CHATTER[f]?.length===2,f);
});
const report=[];
function bot(index,{saved}={}){
 const f=new Field(index,saved),name=CHAPTERS[index].place;let ticks=0,log={};
 const tick=(input={})=>{f.update(input);ticks++;for(const e of f.events.splice(0)){log[e.type]=(log[e.type]||0)+1;if(e.type==='step')f.last=e;if(e.type==='ring')f.reached=true;if(e.type==='breeze')log.ids=(log.ids||0)|1<<e.id;}assert(ticks<60*60*8,name+': took too long on '+f.goal()?.goal);assert(f.free(f.player.x,f.player.y),name+': stuck in a wall');};
 const p=f.player,at=()=>[Math.round(p.x),Math.round(p.y)];
 const towards=(x,y)=>{const d=Math.hypot(x-p.x,y-p.y)||1;return {x:(x-p.x)/d,y:(y-p.y)/d};};
 // Wait for a vent that is about to blow, as a careful player would.
 const safe=(x,y)=>!f.vents.some(v=>Math.hypot(v.x-x,v.y-y)<1.1&&f.steam(v)>0);
 function goTo(x,y,reach){let tries=0;while(Math.hypot(p.x-x,p.y-y)>reach){const path=f.path(x,y,reach*.8);if(!path.length)return false;const n=path[0];let t=0;while(Math.hypot(p.x-n.x,p.y-n.y)>.12&&t++<90){if(p.knock||!safe(n.x,n.y)&&safe(p.x,p.y)){tick();if(p.knock)break;continue;}tick(towards(n.x,n.y));}if(++tries>400)return false;}return true;}
 const flyHome=()=>{let n=0;while(f.bey.mode!=='heel'&&n++<200)tick();};
 function shoot(t){if(f.tile(p.x,p.y)!=='i')tick(towards(t.x,t.y));for(let i=0;i<3;i++)tick();tick({launch:true});flyHome();for(let i=0;i<50;i++)tick();}
 // Ice: search the four-way slides for a place to stand within reach of the target.
 function slides(goal){
  const step=(x,y,a,b)=>{if(!f.free(x+a,y+b)||f.friends.some(n=>n.x===x+a&&n.y===y+b))return null;x+=a;y+=b;while(f.tile(x,y)==='i'&&f.free(x+a,y+b)){x+=a;y+=b;}return [x,y];};
  const start=at(),seen=new Map([[start.join(),null]]),q=[start];while(q.length){const [x,y]=q.shift();if(goal(x,y)){const out=[];let k=[x,y].join();while(seen.get(k)){out.unshift(seen.get(k)[1]);k=seen.get(k)[0];}return out;}for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=step(x,y,a,b);if(n&&!seen.has(n.join())){seen.set(n.join(),[[x,y].join(),[a,b]]);q.push(n);}}}
  return null;
 }
 function skateTo(goal){const way=slides(goal);assert(way,name+': no slide reaches the target');for(const [a,b] of way){const [sx,sy]=at();let n=0;if(f.tile(p.x,p.y)!=='i'&&f.free(sx+a,sy+b)&&f.tile(sx+a,sy+b)!=='i'){while((Math.round(p.x)!==sx+a||Math.round(p.y)!==sy+b||Math.hypot(p.x-sx-a,p.y-sy-b)>.15)&&n++<120)tick(towards(sx+a,sy+b));}else{do tick({x:a,y:b});while((p.slide||n<16)&&n++<400);if(f.tile(p.x,p.y)!=='i'){const [cx,cy]=at();for(let i=0;i<30&&Math.hypot(p.x-cx,p.y-cy)>.12;i++)tick(towards(cx,cy));}for(let i=0;i<10;i++)tick();}}}
 const clear=t=>(x,y)=>Math.hypot(t.x-x,t.y-y)<4.2&&f.sees({x,y},t)&&f.free(x,y);
 const reach=t=>skateTo(clear(t));
 const hush=()=>{for(const h of f.hushlings)if(h.alive&&Math.hypot(h.x-p.x,h.y-p.y)<4&&f.sees(p,h)&&f.bey.mode==='heel')shoot(h);};
 while(f.goal()){
  const g=f.goal(),before=f.step;if(g.need.ring){const r=f.ring;if(index===3)skateTo((x,y)=>y<=7&&x===10);assert(goTo(r.x,r.y,1.5),name+': the ring can be reached');tick();assert(f.reached,name+': met the rival');break;}
  if(g.need.talk){const t=f.wanted()[0];assert(goTo(t.x,t.y,1.3),name+': reach '+g.need.talk);assert.equal(f.talk()?.id,g.need.talk);tick();}
  else if(g.need.song){for(const n of f.island.song){const t=f.stones[n];assert(goTo(t.x,t.y,1.5),name+': reach stone '+n);shoot(t);}}
  else if(g.need.all==='t'){
   const t=f.wanted()[0],fires=[...f.things.values()].filter(x=>x.char==='f'||x.char==='t'&&x.on).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y));
   goTo(t.x,t.y,1.6);hush();goTo(fires[0].x,fires[0].y,1.5);hush();tick(towards(fires[0].x,fires[0].y));tick({launch:true});flyHome();if(!f.bey.fire)continue;goTo(t.x,t.y,2.6);if(!f.bey.fire)continue;tick(towards(t.x,t.y));tick({launch:true});flyHome();
  }else{const t=f.wanted().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(index===3)reach(t);else assert(goTo(t.x,t.y,1.5),name+': reach '+t.char+' at '+t.x+','+t.y);shoot(t);}
  for(let i=0;i<4;i++)tick();if(f.step>before)assert.equal(f.last.step,f.step);
 }
 const quest=ticks;
 // Every Breeze can be found as well.
 for(const t of [...f.things.values(),...f.breezes].filter(t=>t.breeze!==undefined)){
  if(index===3){if(t.y===12)skateTo((x,y)=>y===12&&Math.abs(x-t.x)<4);else{skateTo((x,y)=>f.tile(x,y)!=='i'&&(t.y<10?y<=7:y>=14));goTo(t.x,t.y,t.char==='*'?.4:1.5);}}else assert(goTo(t.x,t.y,t.char==='*'?.4:1.5),name+': reach the Breeze at '+t.x+','+t.y);
  for(let i=0;i<120&&f.loot.length;i++)tick();for(let k=0;k<3&&!(f.caught>>t.breeze&1);k++){shoot(t);for(let i=0;i<120&&f.loot.length;i++)tick();}
 }
 return {f,ticks:quest,log};
}
for(let i=0;i<ISLANDS.length;i++){
 const {f,ticks,log}=bot(i);assert.equal(f.caught,2**BREEZES-1,CHAPTERS[i].place+': every Breeze can be caught '+f.caught.toString(2));
 report.push(`${CHAPTERS[i].place} ${(ticks/60).toFixed(0)}s`);
 // Leaving and coming back keeps finished steps finished and never locks the way.
 for(let q=1;q<ISLANDS[i].steps.length;q++){const {f:again}=bot(i,{saved:{quest:q,breezes:f.caught}});assert(again.reached);}
 const awake=new Field(i,{awake:true,breezes:f.caught});assert.equal(awake.goal(),null);assert(!awake.hushlings.length&&awake.lit()===1);
 assert(awake.path(awake.ring.x,awake.ring.y,1.5).length||i===3,'An awake island is open from end to end');
}
// A bump costs a moment and the flame, never the quest.
{const f=new Field(2);f.bey.fire=5;f.bump(f.player.x+.3,f.player.y);assert(f.player.knock&&f.bey.fire===0);for(let i=0;i<90;i++)f.update({});assert(!f.player.knock&&f.step===0);}
{const f=new Field(1);f.step=1;f.touch(f.stones[2],f.bey);assert(f.played.length===0&&f.events.some(e=>e.type==='wrong'),'A wrong stone starts the song again');}
assert.deepEqual(readJourney({version:1,starter:0,name:'A',completed:2,quest:[9,'x',-4],breezes:[31,99],place:5}).breezes,[31,31,0,0,0,0]);
assert.equal(readJourney({version:1,starter:0,name:'A',completed:2,place:5}).place,null,'Locked islands stay locked');
console.log('Field checks passed: '+report.join(', ')+'; every Breeze, resume point and open gate.');
