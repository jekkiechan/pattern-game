import assert from 'node:assert/strict';
import {availableParallelism} from 'node:os';
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {Match,STEP,LEVELS,BEAT,LOCK_OPEN,rng} from '../src/beybattle/engine.js';
import {answer} from '../src/beybattle/signature-rules.js';
import {LEAGUE,LEVEL_ORDER,STARTERS} from '../src/beybattle/progression.js';
import {CHAPTERS} from '../src/beybattle/journey.js';
import {ROSTER} from '../src/beybattle/roster.js';
import {validateProgress} from '../src/shared/save-data.js';
// How hard each level is for a child. Pretend players press like children do: late, not always, and off the beat
// of a clash. They are guesses, not measured children; what they check is that every step up is a step, not a wall.
//  every  seconds between two presses   beat  how far off a clash beat, at most  see  share of warnings answered   react  how late
const PLAYERS={idle:null,slow:{every:2.4,beat:.5,see:.1,react:.7},casual:{every:.9,beat:.34,see:0,react:1},sharp:{every:.7,beat:.16,see:.9,react:.25}};
function play(player,mine,rival,seed,difficulty){
 const m=new Match(mine,rival,{seed,difficulty}),rnd=rng(seed*31+7),p=PLAYERS[player],[me,foe]=m.blades;m.launch(p?.4+rnd()*.5:.5);
 let next=1,plan=null,rush=0,lit=0,wasRush=false,wasLit=false;   // rush and lit: seconds left before this player answers
 while(m.state==='playing'){
  if(p&&m.lock){plan??=Math.max(LOCK_OPEN+.02,BEAT+(rnd()+rnd()-1)*p.beat);if(m.lockClock>=plan&&m.lockClock-STEP<plan)m.tap(0);}
  else if(p){
   plan=null;
   const coming=foe.rush>.1&&Math.hypot(me.x-foe.x,me.z-foe.z)<4.5,said=answer(m,0);
   if(coming&&!wasRush&&rnd()<p.see)rush=p.react*(.3+rnd()*.3);wasRush=coming;
   if(said?.now&&!wasLit&&rnd()<p.see)lit=p.react;wasLit=!!said?.now;
   if(rush>0&&(rush-=STEP)<=0)m.guard(0);
   if(lit>0&&(lit-=STEP)<=0)said?.button==='dash'?m.dash(0):m.guard(0);
   if((next-=STEP)<=0){
    next=p.every*(.6+rnd()*.8);
    if(me.energy>=100)m.special(0);else if(me.counterReady>0||me.dashCD<=0&&(p.see<.5||foe.guard<=0||rnd()<.4))m.dash(0);else if(p.see<.5&&rnd()<.6)m.guard(0);
   }
  }
  m.step(STEP);
 }
 return m.winner===0?1:m.winner===null?.5:0;
}
// 1,056 rounds a cell. Its win rate is good to about 1.5 points; a quarter as many drifted by 3 and more, which is
// further than some results sit from the limits below, so a level could pass or fail by luck.
const SEEDS=8;
function rate([player,level]){let won=0,n=0;for(const mine of STARTERS)for(const c of ROSTER)for(let s=0;s<SEEDS;s++)if(c.id!==mine){won+=play(player,mine,c.id,n*977+13,level);n++;}return Math.round(won/n*100);}
if(!isMainThread){parentPort.on('message',cell=>parentPort.postMessage(rate(cell)));await new Promise(()=>{});}
// Every cell is its own set of seeded rounds, so playing them side by side changes nothing but the wait.
async function rates(cells){
 const out=[];let next=0;
 await Promise.all(Array.from({length:Math.min(availableParallelism(),cells.length)},()=>new Promise((done,fail)=>{
  const worker=new Worker(new URL(import.meta.url));let at;
  const give=()=>{if(next>=cells.length){worker.terminate();done();}else worker.postMessage(cells[at=next++]);};
  worker.on('message',won=>{out[at]=won;give();});worker.on('error',fail);give();
 })));
 return out;
}

assert.deepEqual(Object.keys(LEVELS),LEVEL_ORDER,'the engine and the menus name the same levels');
for(const key of ['think','wind','eager','nerve','beat'])LEVEL_ORDER.slice(1).forEach((id,i)=>{const a=LEVELS[LEVEL_ORDER[i]][key],b=LEVELS[id][key];assert(['think','wind','beat'].includes(key)?b<a:b>a,`${id} must be sharper than the level below in ${key}`);});
// A trainer's save keeps the level and the rival they picked; an older save has neither.
for(const [value,want] of [[{difficulty:'master',rival:31},['master',31]],[{difficulty:'pro',rival:0},['pro',0]],[{difficulty:'expert'},['expert',null]],[{difficulty:'boss',rival:34},['rookie',null]]]){
 const save=validateProgress('beybattleLeague',value);assert.deepEqual([save.difficulty,save.rival],want);
}
// The League and the story never step back down, and never skip a step.
for(const [name,list] of [['League',LEAGUE],['story',CHAPTERS]]){
 const steps=list.map(t=>LEVEL_ORDER.indexOf(t.difficulty));assert.equal(steps[0],0);assert(steps.every((n,i)=>!i||n===steps[i-1]||n===steps[i-1]+1),`${name} levels: ${steps}`);
}
const cells=['sharp','casual','slow'].flatMap(p=>LEVEL_ORDER.map(level=>[p,level])),[idle,...list]=await rates([['idle','rookie'],...cells]);
const won=Object.fromEntries(['slow','casual','sharp'].map(p=>[p,list.filter((_,i)=>cells[i][0]===p)]));
console.log('Rounds won, % by level '+LEVEL_ORDER.join(', ')+':',JSON.stringify(won));
assert(idle<=5,'doing nothing must not win');
assert(won.slow[0]>=60,'a slow child wins more often than not on the first level');
assert(won.casual[1]>=80&&won.casual[2]>=45&&won.casual[2]<=80&&won.casual[3]>=12,'pressing buttons gets a child well up the ladder');
assert(won.sharp[3]>=75&&won.sharp[4]>=30&&won.sharp[4]<=60,'the top level is hard and can be beaten');
for(const [p,list] of Object.entries(won))assert(list.every((n,i)=>!i||n<=list[i-1]+3),`${p}: every level is at least as hard as the one below: ${list}`);
