// The frame governor, played against pretend devices: what a frame costs to draw, and how often the screen refreshes.
import assert from 'node:assert/strict';
import {Governor,PROBE,ladder,soften} from '../src/beybattle/governor.js';
const box=()=>{const kept={};return {kept,getItem:key=>kept[key]??null,setItem:(key,value)=>{kept[key]=value;}};};
// A frame waits for the next refresh; a frame left undrawn costs next to nothing.
function play(governor,cost,seconds,hz=60){
 const steps=[];let time=0,skip=0;
 while(time<seconds){const ms=skip>0?1:cost(governor.now);if(skip)skip--;const frame=Math.max(1,Math.ceil(ms*hz/1000-1e-6))/hz,verdict=governor.frame(frame);time+=frame;if(verdict==='probe')skip=PROBE;if(verdict==='step')steps.push(time);}
 return steps;
}
const gpu=(pixels,rest)=>({tier,sharpness})=>pixels*[.25,.5,1][tier]*sharpness**2+rest*[.15,.4,1][tier];
assert.deepEqual(ladder(1).map(s=>[s.tier,s.sharpness,s.lean]),[[1,1,false],[1,.82,false],[1,.64,false],[1,.64,true],[0,1,true],[0,.82,true],[0,.64,true]]);
{const kept=box(),g=new Governor(2,kept);assert.deepEqual(play(g,gpu(6,4),60),[],'a fast device keeps the full picture');assert.deepEqual(kept.kept,{},'and nothing is stored');}
for(const hz of [90,120])assert.deepEqual(play(new Governor(2,box()),gpu(6,4),60,hz),[],`${hz} Hz screens are not pushed to their limit`);
{
 const kept=box(),g=new Governor(2,kept),slow=gpu(24,6),steps=play(g,slow,20);
 assert(steps.length>0&&steps[0]<1.2&&steps.at(-1)<4,'a slow device is smooth within seconds: '+steps);assert(slow(g.now)<=1000/60);
 const found=g.step;assert.equal(new Governor(2,kept).step,found,'the next visit starts there');
 assert.equal(new Governor(1,kept).step,0,'a different kind of screen starts fresh');
 assert.equal(g.begin(),true,'after a clean fight it tries one step sharper');assert.equal(g.step,found-1);
 play(g,slow,20);assert.equal(g.step,found,'too slow: back again');play(g,slow,20);
 for(let i=0;i<3;i++){assert.equal(g.begin(),false,'and it does not keep asking');play(g,slow,20);}
 play(g,gpu(6,4),20);
}
{const kept=box(),g=new Governor(2,kept);play(g,gpu(24,6),20);const g2=new Governor(2,kept),from=g2.step;for(let i=0;i<=from;i++){g2.begin();play(g2,gpu(6,4),20);}g2.begin();assert.equal(g2.step,0,'a device that was only busy gets its full picture back');assert.equal(new Governor(2,kept).step,0);}
{const g=new Governor(2,box());assert.deepEqual(play(g,gpu(6,4),60,30),[],'saving battery at 30 frames a second is not slow drawing');assert(g.slot>.03);assert(play(g,gpu(60,10),20,30).length>0,'but really slow drawing still counts there');}
{let g=new Governor(2,box()),step=0;for(let i=0;i<3600&&!step;i++)step=g.frame(i%8?1/60:1/30)==='step'?i:0;assert(step>0,'one late frame in eight is stutter');}
{let g=new Governor(2,box());for(let i=0;i<20000;i++)assert.equal(g.frame(i%30?1/60:1/30),'','the odd late frame is not');}
{const g=new Governor(2,box());for(let i=0;i<9;i++)assert.equal(g.frame(1),'','a hidden tab is not a slow frame');}
{const g=new Governor(2,{getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}});assert(play(g,gpu(24,6),20).length>0,'blocked storage changes nothing');new Governor(2,null);}
{const g=new Governor(0,box());assert.equal(play(g,gpu(400,90),30).length,3,'the ladder ends');}
// A match of short rounds on one shared screen: begin() runs before every round, and a special now and then costs half as much again.
function round(governor,cost,hz=60){let drawn=governor.now.tier;governor.begin();drawn=governor.now.tier;let late=0,frozen=0,skip=0,time=0;
 while(time<35){const hot=time%12>9,held=()=>cost({tier:drawn,sharpness:soften(governor.now,drawn)}),ms=skip>0?1:held()*(hot?1.5:1);if(skip){skip--;frozen++;}const frame=Math.max(1,Math.ceil(ms*hz/1000-1e-6))/hz;time+=frame;if(frame>1/hz+1e-6)late++;if(time>1&&governor.frame(frame)==='probe')skip=PROBE;}
 return {late,frozen};
}
for(const load of [gpu(10,5),gpu(16,5),gpu(24,6)]){
 const kept=box(),g=new Governor(2,kept),visit=(g,n)=>Array.from({length:n},()=>round(g,load).late);visit(g,2);
 assert.deepEqual(visit(g,4),[0,0,0,0],'once its step is found, every later round is smooth');
 assert.deepEqual(visit(new Governor(2,kept),4),[0,0,0,0],'and so is the next visit: a step that failed is not tried again each time');
 const old=JSON.parse(kept.kept.beybattleGraphics);old.at-=8*864e5;kept.kept.beybattleGraphics=JSON.stringify(old);const later=new Governor(2,kept);round(later,load);assert.equal(later.begin(),true,'a week later it may ask again');
}
{const g=new Governor(2,box()),frozen=Array.from({length:8},()=>round(g,gpu(6,4),30).frozen);assert(frozen.filter(Boolean).length<=2,'a screen saving battery is not timed afresh, with a frozen picture, every round: '+frozen);assert.equal(g.step,0);
 g.begin();for(let i=0;i<30;i++)g.frame(1/60);assert(!g.probed&&g.slot<1/55,'one quick frame ends that');}
for(let drawn=1;drawn<3;drawn++)for(const now of ladder(2).filter(s=>s.tier<drawn))for(const load of [gpu(24,6),gpu(40,10)])assert(soften(now,drawn)<=now.sharpness*.5**(drawn-now.tier)&&load({tier:drawn,sharpness:soften(now,drawn)})<load({tier:drawn,sharpness:.64}),'a lower tier put off until the next round still makes this one lighter');
console.log('Frame governor: ladder, stutter, battery saver, refresh rates, memory, recovery and the rounds of a shared match passed.');
