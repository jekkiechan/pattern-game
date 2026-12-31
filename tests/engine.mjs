import assert from 'node:assert/strict';
import {Match,STEP,LOCK_TIME,LOCK_HIT,LOCK_OPEN,FIRST_CLASH,NEXT_CLASH,HARD,BEAT,FINAL,TIME_UP,WEAR,PERFECT,GOOD,HIGH,HIGH_HOLD,DOWNHILL,GATES,GATE_SPIN} from '../src/beybattle/engine.js';
import {CRACKED,HOLE_R,HOLE_EXIT,LEASH,REACH,ROCK_R,RULES,answer,solid,tileOf} from '../src/beybattle/signature-rules.js';
import {MOVES,ROLES,ROSTER,ARENAS,SPECIALS,moveFacts,moveTime} from '../src/beybattle/roster.js';
import {frameDrawn,tapOffset,clashWord,told} from '../src/beybattle/clash-ring.js';
import {breath} from '../src/beybattle/tempo.js';
import {LEVEL_ORDER} from '../src/beybattle/progression.js';
import './progression.mjs';
import './tactics.mjs';
const run=(m,seconds)=>{for(let i=0;i<seconds/STEP;i++)m.step();};
const fresh=()=>{const m=new Match(0,1);m.launch();return m;};
{
 const m=fresh();assert(m.dash(0));assert(!m.dash(0));assert(m.guard(0));assert(!m.guard(0));assert(!m.special(0));
 const raw=10*m.blades[0].role.resistance;assert.equal(m.damage(0,10,1),raw*.25);assert.equal(m.blades[0].stats.guards,1);
 const spin=m.blades[0].spin;run(m,.1);assert(m.blades[0].spin<spin);assert(m.blades[0].dashCD>3);
}
for(const c of ROSTER){
 const m=new Match(c.id,(c.id+1)%ROSTER.length);m.launch();m.blades[0].spin=50;m.blades[0].energy=100;
 assert(m.special(0));assert.equal(m.special(0),c.special==='drive','only Final Drive has a second tap: the dive');assert(!m.special(0));assert.equal(m.blades[0].stats.specials,1);assert(m.blades[0].spin<=100);
 run(m,2);assert(m.blades.every(b=>[b.spin,b.energy,b.x,b.z].every(Number.isFinite)));
}
for(const a of ARENAS){
 const m=new Match(0,5,{arena:a.id,bots:true});m.launch();run(m,TIME_UP+1);assert.equal(m.state,'over');assert(m.time<=TIME_UP+.02);
}
{
 const a=new Match(4,32,{seed:543,bots:true}),b=new Match(4,32,{seed:543,bots:true});a.launch();b.launch();run(a,20);run(b,20);
 assert.deepEqual(a.blades.map(x=>[x.spin,x.x,x.z]),b.blades.map(x=>[x.spin,x.x,x.z]));assert.equal(a.winner,b.winner);
 const m=new Match(0,1,{practice:true});m.launch();run(m,120);assert.equal(m.state,'playing');assert(m.blades.every(b=>b.spin>=25));
}
{
 const m=fresh(),[a,b]=m.blades;a.x=-.5;b.x=.5;a.z=b.z=0;a.vx=-2;b.vx=2;a.vz=b.vz=0;const before=a.spin;
 m.step();assert(Math.abs(before-a.spin-a.role.decay*WEAR*STEP)<.001,'separating overlap cannot inflict damage');
 const n=new Match(0,1,{arena:'rail'});n.launch();n.blades[0].x=4.5;n.blades[0].z=0;n.dash(0);assert.equal(n.blades[0].railCD,5);assert.equal(n.events.filter(e=>e.type==='rail').length,1);
}
{
 const clean=new Match(0,1);clean.launch(1);assert.equal(clean.blades[0].energy,14);assert.equal(clean.blades[1].energy,6);assert.equal(clean.blades[0].stats.cleanLaunches,1);
 const standard=fresh();assert.equal(standard.blades[0].energy,6);assert.equal(standard.blades[1].energy,6);
 const invalid=new Match(0,1);invalid.launch(NaN);assert(invalid.blades.every(b=>Number.isFinite(b.vx)&&b.energy===6));
}
{
 const m=fresh(),[a,b]=m.blades;m.dash(0);m.guard(0);b.rush=.4;const before=a.energy;
 const damage=m.damage(0,10,1);assert(Math.abs(damage-10*a.role.resistance*.1)<1e-9,'fresh shield blocks 90% of a rush');
 assert.equal(a.stats.perfects,1);assert.equal(a.counterReady,1.8);assert.equal(a.dashCD,0);assert(a.energy>=before+12);
 m.damage(0,10,1);assert.equal(a.stats.perfects,1,'one perfect reward per guard');
 assert(m.dash(0));assert.equal(a.counterReady,0);assert.equal(a.guard,0,'counter dash trades away the remaining shield');
 a.x=-.5;b.x=.5;a.z=b.z=0;a.vx=5;b.vx=-5;a.vz=b.vz=0;m.step();
 assert.equal(a.stats.counters,1);assert.equal(a.stats.rushHits,1);assert(m.events.some(e=>e.type==='counter'));
 run(m,1);assert.equal(a.stats.counters,1,'counter bonus only lands once');
 const late=fresh();late.guard(0);late.blades[0].guard=.6;late.blades[1].rush=.4;
 assert.equal(late.damage(0,10,1),10*late.blades[0].role.resistance*.25);assert.equal(late.blades[0].counterReady,0);
 const expires=fresh();expires.guard(0);expires.blades[1].rush=.4;expires.damage(0,10,1);run(expires,1.9);assert.equal(expires.blades[0].counterReady,0);
}
{
 const baseline=new Match(0,31,{difficulty:'rookie'});
 for(const difficulty of LEVEL_ORDER){
  const m=new Match(0,31,{difficulty});assert.equal(m.blades[1].spin,100);assert.equal(m.blades[0].spin,100);
  assert.deepEqual(m.blades.map(b=>b.role),baseline.blades.map(b=>b.role),'difficulty cannot change either blade’s combat stats');
  m.launch();run(m,TIME_UP+1);assert.equal(m.state,'over');
 }
 const m=new Match(0,1,{practice:true});m.launch();run(m,FINAL+2);assert.equal(m.events.filter(e=>e.type==='finalspin').length,1);
}
console.log('Engine checks passed: cooldowns, 34 specials, 6 arenas, deterministic simulation, practice, collision, rail, launch energy, perfect guards, counters, fair AI tiers.');

// Animation cues must describe real hits, without inventing hits on activation.
{
 const m=fresh(),[a,b]=m.blades;a.energy=100;m.events=[];m.special(0);
 assert.equal(m.events.filter(e=>e.type==='special').length,1);
 assert.equal(m.events.filter(e=>e.type==='special-impact').length,0,'a rush has to connect first');
 a.x=-.5;b.x=.5;a.z=b.z=0;a.vx=5;b.vx=-5;a.vz=b.vz=0;m.step();
 let hits=m.events.filter(e=>e.type==='special-impact');assert.equal(hits.length,1);
 assert.equal(hits[0].kind,'rush');assert.equal(hits[0].target,1);assert(hits[0].amount>0);
 run(m,.4);assert.equal(m.events.filter(e=>e.type==='special-impact'&&e.kind==='rush').length,1);
 for(const kind of ['wave','drain']){
  const id=ROSTER.find(c=>c.special===kind).id,n=new Match(id,1);n.launch();n.guard(1);n.blades[0].energy=100;n.events=[];n.special(0);
  const cue=n.events.find(e=>e.type==='special-impact');assert.equal(n.events[0].type,'special');assert.equal(cue.kind,kind);assert(cue.blocked);assert(cue.amount>0);assert.equal(cue.x,n.blades[1].x);assert.equal(cue.z,n.blades[1].z);
 }
 const n=new Match(4,1);n.launch();n.blades[0].energy=100;n.special(0);n.events=[];
 const spin=n.blades[1].spin;n.damage(0,10,1);
 const reflect=n.events.find(e=>e.type==='special-impact');assert.equal(reflect.kind,'counter');assert.equal(reflect.i,0);assert.equal(reflect.target,1);assert(Math.abs(reflect.amount-(spin-n.blades[1].spin))<1e-9);
}
// The black hole: it pulls from anywhere, bites once when it shuts, swallows a guard and lets a late dash go.
for(const {id:arena} of ARENAS){
 const open=(act=()=>{})=>{const m=new Match(32,6,{arena,versus:true});m.launch();const [a,b]=m.blades;a.energy=100;Object.assign(a,{x:-3.9,z:0,vx:0,vz:0});Object.assign(b,{x:3.9,z:0,vx:0,vz:0});m.events=[];m.special(0);
  while(a.specialTime>0){act(m,b,a.specialTime);m.step();}return [m,m.events.filter(e=>e.type==='special-impact'),m.events.filter(e=>e.type==='special-miss')];};
 let [m,hit,miss]=open();assert.deepEqual([hit.length,miss.length],[1,0],'dragged in from the rim: '+arena);assert(Math.hypot(hit[0].x,hit[0].z)<HOLE_R);assert.equal(hit[0].kind,'hole');const full=hit[0].amount;
 run(m,1);assert.equal(m.events.filter(e=>e.type==='special-impact').length,1,'one bite');
 let shut=false;[m,hit]=open((m,b,left)=>{if(left<.5&&!shut)shut=m.guard(1);});assert(shut&&Math.abs(hit[0].amount-full)<1e-6&&!hit[0].blocked,'a guard does not help: '+arena);
 let gone=false;[m,hit,miss]=open((m,b,left)=>{if(left<HOLE_EXIT-.2&&!gone)gone=m.dash(1);});assert(gone);assert.deepEqual([hit.length,miss.length],[0,1],'a late dash gets out: '+arena);
 gone=false;[m,hit]=open((m,b,left)=>{if(left<1.75&&!gone)gone=m.dash(1);});assert.equal(hit.length,1,'an early dash is dragged back: '+arena);
 m=new Match(32,6,{arena});assert.equal(answer(m,0),null);assert.equal(answer(m,1),null);
}
// The lit button alone is enough, wherever both blades are: no aim, and The Unknown often standing in the way.
{
 let out=0,n=0;const at=(k,r)=>({x:Math.cos(k*Math.PI/4)*r,z:Math.sin(k*Math.PI/4)*r,vx:0,vz:0,rush:0,dashCD:0});
 for(const left of [.75,.5,.3])for(let p=0;p<8;p++)for(const pr of [.3,1,1.7])for(let c=0;c<8;c++)for(const cr of [1,3,4.6]){
  const m=new Match(32,6,{versus:true}),[a,b]=m.blades;m.launch();a.energy=100;m.special(0);a.specialTime=left;Object.assign(a,at(c,cr));Object.assign(b,at(p,pr));if(Math.hypot(a.x-b.x,a.z-b.z)<1.3)continue;
  assert.equal(answer(m,1).button,'dash');m.events=[];m.dash(1);while(a.specialTime>0)m.step();n++;if(m.events.some(e=>e.type==='special-miss'))out++;
 }
 assert(n>1000&&out/n>.9,`a tap on the lit button gets out: ${out} of ${n}`);
}
// The other eight top-tier moves: what each one does, and that its answer beats it. Both seats are steered by the test.
{
 const D=Math.hypot,only=(m,type)=>m.events.filter(e=>e.type===type),bites=m=>only(m,'special-impact').filter(e=>e.target===1);
 const set=(kind,arena,seed=1)=>{
  const m=new Match(ROSTER.find(c=>c.special===kind).id,6,{arena,seed,versus:true});m.launch();const [a,b]=m.blades;a.energy=100;a.spin=b.spin=70;
  Object.assign(a,{x:-2,z:0,vx:0,vz:0});Object.assign(b,{x:2,z:0,vx:0,vz:0});m.events=[];return m;
 };
 // `act` runs before every step, for as long as the move lasts. Touching is switched off unless a test is about it.
 const cast=(m,act=()=>{},touch=false)=>{if(!touch)m.collide=()=>{};assert(m.special(0));let n=0;while(m.blades[0].specialTime>0){assert(n++<8/STEP,'it ends');act(m.blades[0],m.blades[1],m);m.step();}return m;};
 const hold=(b,x,z)=>Object.assign(b,{x,z,vx:0,vz:0}),kinds=Object.keys(RULES);
 assert.deepEqual(ROSTER.filter(c=>RULES[c.special]).map(c=>c.special).sort(),[...kinds].sort(),'one blade each');assert.deepEqual(Object.keys(MOVES).sort(),[...kinds].sort());
 for(const {id:arena} of ARENAS){
  // Pattern Recognition: each new tile counts once, six strike at once, standing still gives it nothing.
  let m=cast(set('pattern',arena),(a,b,m)=>{const t=m.time*3;hold(b,3.4*Math.cos(t),3.4*Math.sin(t));}),e=only(m,'tile');
  assert.deepEqual(e.map(o=>o.n),[1,2,3,4,5,6],arena);assert.equal(new Set(e.map(o=>o.x+','+o.z)).size,6,'six different tiles');assert.equal(bites(m).length,1);const full=bites(m)[0].amount;
  m=cast(set('pattern',arena),(a,b)=>hold(b,2,0));assert.equal(only(m,'tile').length,0);assert.equal(bites(m).length,0);assert.equal(only(m,'special-miss').length,1,'standing still beats it');
  let to=0;m=cast(set('pattern',arena),(a,b)=>{to=a.specialTime>2?2:.4;hold(b,to,0);});assert.equal(only(m,'tile').length,1);assert(Math.abs(bites(m)[0].amount*6-full)<1e-6,'one tile, a sixth of the hit');
  // Dragon Emperor: four sips in reach, none out of reach, and what they lose is what it gains.
  m=cast(set('dragon',arena),(a,b)=>{hold(a,-1,0);hold(b,1,0);});assert.equal(bites(m).length,4);assert.deepEqual(only(m,'heal').map(o=>+o.amount.toFixed(6)),bites(m).map(o=>+o.amount.toFixed(6)));
  m=cast(set('dragon',arena),(a,b)=>{hold(a,-1,0);hold(b,a.count<2?1:REACH-.9,0);});assert.equal(bites(m).length,2,'getting away stops it');assert.equal(only(m,'special-miss').length,1);
  // A dash without an aim goes the right way by itself for a player: out of reach, out of the shadow, but into the rival otherwise.
  m=cast(set('dragon',arena),(a,b,m)=>{hold(a,0,0);if(a.count===1)m.dash(1);});assert(bites(m).length<=2&&only(m,'special-miss').length===1,'one tap gets away: '+arena);
  for(const [x,z] of [[2,0],[-3.6,1],[0,-4.4]]){let gone=false,safe=false;m=set('void',arena);cast(m,(a,b,m)=>{if(gone){const o=a.rocks[0];if(o.t<=0)safe||=only(m,'rock-miss').length>0;return;}hold(b,x,z);if(answer(m,1).out)gone=m.dash(1);});assert(safe,'one tap leaves the shadow: '+[arena,x,z]);}
  // Final Drive: six gates in order round the rim, a bigger hit for each, the same button dives early, a guard takes most of it.
  const dive=(gates,guard)=>{const m=set('drive',arena);let sent=false;cast(m,(a,b)=>{hold(b,0,0);if(!sent&&a.count>=gates){sent=true;if(!a.diving)assert(m.special(0));}if(guard&&a.diving&&D(a.x,a.z)<2.6)m.guard(1);},true);return m;};
  m=dive(6);assert.deepEqual(only(m,'gate').map(o=>o.n),[1,2,3,4,5,6],arena);assert.equal(only(m,'dive').length,1);assert.equal(only(m,'dive')[0].n,6);const strong=bites(m)[0].amount;assert.equal(bites(m).length,1,'one hit');
  m=dive(2);assert.equal(only(m,'dive')[0].n,2);assert(bites(m)[0].amount<strong*.6,'an early dive is weaker');m=dive(6,true);assert(bites(m)[0].blocked&&bites(m)[0].amount<strong*.3,'a guard takes most of it');
  // Phantom Orbit: five stars, five heals; every hit costs him one.
  m=set('orbit',arena);m.blades[0].spin=40;cast(m,(a,b)=>{hold(a,-3,0);hold(b,3,0);});assert.equal(only(m,'heal').length,5);
  let struck=0;m=set('orbit',arena);m.blades[0].spin=40;cast(m,(a,b,m)=>{hold(a,-3,0);if(struck<3&&a.specialTime<3.4-struck*.1){struck++;m.damage(0,3,1);}});assert.equal(only(m,'star-lost').length,3);assert.equal(only(m,'heal').length,2,'three hits leave two stars');
  // Dark Pull: three bites on a short chain; a dash into him snaps it, a dash away does not.
  let far=0;m=cast(set('jaws',arena),(a,b)=>{hold(a,-1,0);b.vx+=.4;if(a.count)far=Math.max(far,D(a.x-b.x,a.z-b.z));});assert.equal(bites(m).length,3);assert(far<LEASH+1.6,'the chain holds: '+far);
  m=cast(set('jaws',arena),(a,b,m)=>{if(a.count===1)m.dash(1);},true);assert.equal(only(m,'snap').length,1,'a dash in snaps it');assert.equal(bites(m).length,1);
  m=cast(set('jaws',arena),(a,b,m)=>{hold(a,-1,0);if(a.count===1)m.dash(1,{x:9,z:0});});assert.equal(only(m,'snap').length,0);assert.equal(bites(m).length,3,'a dash away does not');
  // Zero-G Void: three rocks, each on the shadow shown for it, and only on what is under it.
  m=cast(set('void',arena),(a,b)=>hold(b,2,0));e=only(m,'rock');assert.equal(e.length,3);assert.equal(bites(m).length,3,'standing still is no answer');
  m=cast(set('void',arena),(a,b)=>hold(b,...[[2,0],[-2,0],[0,3],[0,-3]].find(([x,z])=>a.rocks.every(o=>o.t<=0||D(o.x-x,o.z-z)>ROCK_R))));assert.equal(bites(m).length,0,'out of the shadow is safe');assert.deepEqual(only(m,'rock-miss').map(o=>[o.x,o.z]),only(m,'rock').map(o=>[o.x,o.z]));
  // Thorn Armor: hits on him are cut and grow it, up to five; then it all flies out once, wherever they are.
  const prick=(n,guard)=>{let k=0;return cast(set('thorns',arena),(a,b,m)=>{if(k<n&&a.specialTime<3.8-k*.2){k++;m.damage(0,4,1);}if(guard&&a.specialTime<.4)m.guard(1);});};
  m=prick(0);const bare=bites(m)[0].amount;assert.equal(bites(m).length,1);m=prick(9);assert.equal(only(m,'thorn').at(-1).n,5,'five is the most');assert(Math.abs(bites(m)[0].amount/bare-(MOVES.thorns.hit+MOVES.thorns.grow*5)/MOVES.thorns.hit)<1e-6);
  assert(prick(0,true).events.find(o=>o.type==='special-impact').blocked,'a guard works');
  // Roadblock: for three seconds nothing costs it any spin or moves it; then it cracks, with no guard, and the first hit goes right through.
  let asked=0;m=cast(set('road',arena),(a,b,m)=>{
   hold(a,4.6,0);hold(b,-3,0);m.time=FINAL+6;if(!solid(a))return;assert.equal(a.spin,70,'friction, heat and wall included');
   if(asked++%30===0){assert.equal(m.damage(0,9,1),0);assert.equal(m.damage(0,9,1,'special'),0);m.push(0,b,7);assert.equal(D(a.vx,a.vz),0,'and it will not budge');}
  });
  assert(asked>=360&&only(m,'absorb').length>20);assert.equal(only(m,'crack').length,1);assert.equal(bites(m).length,0,'keeping away costs nothing');assert.equal(only(m,'shatter').length,0);
  // Every touch throws the rival back, and the first three hurt.
  let hardest=0;m=cast(set('road',arena),(a,b)=>{hold(a,0,0);if(!solid(a))hold(b,3,0);else if(D(b.x,b.z)>2)Object.assign(b,{vx:-b.x*4,vz:-b.z*4,thrown:0});else hardest=Math.max(hardest,b.vx*b.x+b.vz*b.z);},true);
  assert.equal(bites(m).length,3,'three crashes hurt');assert(hardest>4,'and throw the rival back');assert(bites(m).every(o=>o.amount===bites(m)[0].amount&&o.kind==='road'));
  const swing=when=>{let done=null;m=cast(set('road',arena),(a,b,m)=>{hold(a,-2,0);hold(b,2,0);if(!done&&a.specialTime<when){const was=a.spin;if(!solid(a))assert(!m.guard(0),'no guard while it is cracked');m.damage(0,6,1);done={lost:was-a.spin,over:a.specialTime<=0,smashed:only(m,'shatter').length};}});return done;};
  assert.deepEqual(swing(CRACKED+.1),{lost:0,over:false,smashed:0});const cracked=swing(CRACKED-.1);assert(Math.abs(cracked.lost/(6*ROLES.balance.resistance)-MOVES.road.open)<1e-6&&cracked.over&&cracked.smashed===1,'one hit through the crack ends it');
  // A move that takes nothing from it gives nothing back either.
  m=set('road',arena);assert(m.special(0));const thief=m.blades[1];thief.cfg=ROSTER.find(c=>c.special==='drain');thief.energy=100;m.special(1);assert.equal(thief.spin,70);assert.equal(only(m,'heal').length,0);
  // Nobody can start a struggle in the middle of one, and it is over when the round is.
  for(const kind of kinds)for(let seed=0;seed<3;seed++){const m=new Match(ROSTER.find(c=>c.special===kind).id,(seed*7+3)%31,{arena,seed,bots:true});m.launch();m.blades[0].energy=100;m.special(0);while(m.state==='playing'){const before=!!m.lock;m.step();if(!before&&m.lock)assert(m.blades.every(b=>!RULES[b.specialType]||b.specialTime<=0),kind+' and a clash lock');}}
 }
 // Both seats are told the answer in time, on a button that exists, and nobody is told anything once it is spent.
 for(const kind of kinds)for(const seat of [0,1]){
  const ids=[ROSTER.find(c=>c.special===kind).id,6],m=new Match(...(seat?ids:ids.reverse()),{versus:true,seed:5}),me=1-seat;m.launch();const foe=m.blades[me];assert.equal(answer(m,seat),null);foe.energy=100;m.special(me);let lit=0;
  while(foe.specialTime>0&&m.state==='playing'){const say=answer(m,seat);if(foe.specialHit)assert.equal(say,null);else{assert(say.hint&&say.hint.length<=74,kind+': '+say.hint);assert(['','dash','guard'].includes(say.button));if(say.now){lit++;assert(say.warn&&say.button);}}m.step();}
  assert(lit>0,kind+' lights the button that beats it');
 }
 // The answer has to work in a real fight, not just on paper: a player who presses the lit button a slow .4 s after it
 // lights loses clearly less than one who does nothing. (For the healing move: the rival gains less. For Roadblock: the rival comes out of it less far ahead.)
 const paid={};for(const kind of kinds)for(const reads of [false,true]){
  const id=ROSTER.find(c=>c.special===kind).id;let n=0,lost=0,healed=0,hurt=0;
  for(const {id:arena} of ARENAS)for(let s=0;s<40;s++){
   const m=new Match(s%30,id,{arena,seed:s+1,versus:true});m.launch(.5,.5);run(m,(1+s%7)*.6);const [b,a]=m.blades;if(m.state!=='playing'||m.lock||RULES[kind].ready&&!RULES[kind].ready(a,b))continue;
   a.energy=100;a.spin=60;b.spin=90;b.dashCD=b.guardCD=0;m.events=[];m.special(1);n++;let lit=0;
   while(a.specialTime>0&&m.state==='playing'){if(kind==='drive'&&!a.diving&&a.count>=2+s%4)m.special(1);const say=answer(m,0);if(reads&&say?.now&&(lit+=STEP)>.4)m[say.button](0);m.step();}
   lost+=90-b.spin;healed+=m.events.filter(e=>e.type==='heal').reduce((t,e)=>t+e.amount,0);hurt+=60-a.spin;
  }
  assert(n>=60,kind+' is tried often enough');(paid[kind]??=[]).push(+((kind==='orbit'?healed:kind==='road'?lost-hurt:lost)/n).toFixed(1));
 }
 for(const [kind,[idle,reads]] of Object.entries(paid))assert(reads<idle*.87,kind+' can be answered in time: '+idle+' to '+reads);
 console.log('Answers pay off, spin lost by doing nothing and by following the lit button .4 s late:',JSON.stringify(paid));
 // The lattice in the rules covers the floor with hexagons: every point belongs to the nearest centre.
 for(let i=0;i<400;i++){const x=(i*.618%1-.5)*11,z=(i*.383%1-.5)*11,t=tileOf(x,z);assert(D(t.x-x,t.z-z)<=1.5/Math.sqrt(3)+1e-6);assert.deepEqual(tileOf(t.x,t.z),t);const f=tileOf(-x,z);assert(Math.abs(f.x+t.x)<1e-9&&Math.abs(f.z-t.z)<1e-9,'and looks the same in the guest\u2019s mirror');}
}
// What the player is told a special did: healing (capped), damage a shield stopped, a rush that missed.
{
 const cast=(id,spin)=>{const m=new Match(id,1);m.launch();const b=m.blades[0];b.spin=spin;b.energy=100;m.events=[];m.special(0);return [m,b,m.events.find(e=>e.type==='heal')];};
 const mender=ROSTER.find(c=>c.special==='mend').id;
 let [m,b,heal]=cast(mender,50);assert(Math.abs(heal.amount-(b.spin-50))<1e-9&&heal.amount>0);
 [m,b,heal]=cast(mender,95);assert.equal(heal.amount,5,'healing stops at full spin');
 [m,b,heal]=cast(mender,100);assert.equal(heal.amount,0,'a wasted heal is still reported');
 [m,b]=cast(ROSTER.find(c=>c.special==='guard').id,60);m.events=[];
 const before=b.spin,dealt=m.damage(0,10,1),saved=m.events.find(e=>e.type==='absorb');
 assert(Math.abs(dealt-(before-b.spin))<1e-9);assert(Math.abs(saved.amount+dealt-10*b.role.resistance)<1e-9);assert.equal(saved.source,1);
 [m,b]=cast(ROSTER.find(c=>c.special==='rush').id,80);m.blades[1].x=99;m.events=[];
 m.collide=()=>{};m.wall=()=>{};run(m,2);assert.equal(m.events.filter(e=>e.type==='rush-miss').length,1);
}
console.log('Special effect cues passed: actual rush hits, blocked wave/drain, reflected counters, and the eight top-tier moves with their answers in six arenas.');

// Spin clash: a head-on charge locks both blades; one tap each, and the closer one wins.
{
 const charge=options=>{const m=new Match(0,1,options);m.launch();m.time=6;m.lockCD=0;const [a,b]=m.blades;Object.assign(a,{x:-.7,z:0,vx:6,vz:0,guard:0});Object.assign(b,{x:.7,z:0,vx:-6,vz:0,guard:0,decision:99});m.events=[];m.step();return m;};
 const m=charge({difficulty:'rookie'});assert(m.lock,'a head-on charge starts a clash');assert.equal(m.events.filter(e=>e.type==='lock').length,1);
 assert(!m.dash(0)&&!m.guard(0)&&!m.special(0),'battle moves wait until the clash ends');
 const spin=m.blades[1].spin,energy=m.blades[0].energy;m.lock.plan[1]=99;run(m,BEAT-m.lockClock);assert(m.tap(0));assert.equal(m.lock.marks[0],2,'a tap on the beat is perfect');assert(!m.tap(0),'one tap is all there is');
 run(m,LOCK_TIME+.05);assert.equal(m.lock,null);const end=m.events.find(e=>e.type==='lock-end');assert.equal(end.winner,0);
 assert.equal(m.events.filter(e=>e.type==='beat').length,1);assert(m.blades[1].spin<=spin-end.amount&&end.amount===LOCK_HIT[2]);assert(m.blades[0].energy>energy+15);assert.equal(m.blades[0].stats.locks,1);assert(!m.tap(0),'presses after a clash do nothing');
 // Both sides' taps, in seconds off the beat, or null for none: who wins, and what it takes.
 const duel=(p,q)=>{const n=charge({versus:true});for(const [i,off] of [[0,p],[1,q]].filter(o=>o[1]!==null).sort((x,y)=>x[1]-y[1])){run(n,BEAT+off-n.lockClock);assert(n.tap(i));}run(n,LOCK_TIME-n.lockClock+.05);const e=n.events.find(e=>e.type==='lock-end');return [e.winner,e.amount];};
 assert.deepEqual(duel(.12,-.18),[0,LOCK_HIT[1]],'of two good taps the closer one wins');assert.deepEqual(duel(-.18,.12),[1,LOCK_HIT[1]]);assert.deepEqual(duel(.15,.02),[1,LOCK_HIT[2]]);
 assert.deepEqual(duel(.05,-.01),[null,0],'a perfect tap never loses');assert.deepEqual(duel(null,.19),[1,LOCK_HIT[1]],'no tap loses to a good one');assert.deepEqual(duel(null,null),[null,0]);assert.deepEqual(duel(-.5,.3),[null,0],'two misses are even');
 // Only the first tap counts, so hammering throws the clash away. One left over from the fight does not.
 {const n=charge({versus:true});while(n.lock){n.tap(0);run(n,.1);}assert.deepEqual(n.events.filter(e=>e.type==='lock-tap').map(e=>[e.mark,e.off<0]),[[0,true]],'hammering is too soon');}
 {const n=charge({versus:true});run(n,LOCK_OPEN-.05);assert(!n.tap(0));assert.equal(n.lock.marks[0],-1);}
 for(const [off,mark] of [[-GOOD-.04,0],[-GOOD+.02,1],[-PERFECT+.02,2],[PERFECT-.02,2],[GOOD-.02,1],[GOOD+.04,0]]){const n=charge({versus:true});run(n,BEAT+off-n.lockClock);assert(n.tap(0));assert.equal(n.lock.marks[0],mark,`${off} s off the beat`);}
 // The button says tap only while a tap would score.
 {const n=charge({versus:true}),word=()=>clashWord(n.lock,0,n.lockClock);assert.equal(word(),'WAIT\u2026');run(n,BEAT-GOOD-.03-n.lockClock);assert.equal(word(),'WAIT\u2026');run(n,.05);assert.equal(word(),'TAP!');run(n,GOOD*2);assert.equal(word(),'TOO LATE!');}
 // The rival's tap stays hidden while mine is still to make: one ring to watch.
 {const n=charge({versus:true});run(n,BEAT-GOOD+.02-n.lockClock);n.tap(1);assert(!told(n)&&!told(n,[0,1]));n.tap(0);assert(told(n)&&told(n,[0,1]));const late=charge({versus:true});run(late,BEAT+GOOD+.02-late.lockClock);assert(told(late));}
 // A tap counts from when the finger came down, and only a moment back: nobody can claim a beat long gone.
 {const n=charge({versus:true});run(n,BEAT+.15);n.tap(0,BEAT);assert.equal(n.lock.marks[0],2);run(n,LOCK_TIME-.05-n.lockClock);n.tap(1,BEAT);assert.equal(n.lock.marks[1],0,'a missed beat stays missed');}
 // A tap handled after a newer frame answers the older one, slowed with the game; a clock that makes no sense is ignored.
 frameDrawn(1000,1);assert.equal(tapOffset(),0);assert(Math.abs(tapOffset({timeStamp:960})+.04)<1e-9);assert.equal(tapOffset({timeStamp:1030}),0);assert.equal(tapOffset({timeStamp:5}),0);frameDrawn(1000,.5);assert(Math.abs(tapOffset({timeStamp:960})+.02)<1e-9);
 {const n=charge({versus:true});run(n,BEAT+PERFECT+.05-n.lockClock);n.tap(0,n.lockClock-.08);assert.equal(n.lock.marks[0],2,'a slow frame does not spoil a perfect tap');}
 const taps=LEVEL_ORDER.map(difficulty=>{let sum=0;for(let seed=0;seed<200;seed++){const n=charge({difficulty,seed});run(n,LOCK_TIME-.03);sum+=Math.max(0,n.lock.marks[1]);}return sum/200;});
 assert(taps.every((n,i)=>!i||n>taps[i-1]),'rivals keep the beat better by difficulty: '+taps);
 assert.equal(charge({practice:true}).lock,null,'practice stays on its three lessons');
 const guarded=new Match(0,1);guarded.launch();guarded.time=6;guarded.lockCD=0;Object.assign(guarded.blades[0],{x:-.7,z:0,vx:6,vz:0});Object.assign(guarded.blades[1],{x:.7,z:0,vx:-6,vz:0,guard:1});guarded.step();assert.equal(guarded.lock,null,'a raised guard prevents the clash');
 const over=charge();over.blades[1].spin=0;over.step();assert.equal(over.state,'over');assert.equal(over.lock,null);
 // When one comes is a rule: charged on time, and then the next dash to land is a clash, however softly. The sign on the screen is `clashReady`.
 {
  const meet=(speed,extra={})=>{const n=new Match(0,1,{versus:true});n.launch();n.time=9;n.lockCD=0;Object.assign(n.blades[0],{x:-.65,z:0,vx:speed/2,vz:0});Object.assign(n.blades[1],{x:.65,z:0,vx:-speed/2,vz:0});const {foe,...me}=extra;Object.assign(n.blades[0],me);Object.assign(n.blades[1],foe);const sign=n.clashReady;n.step();return [sign,!!n.lock];};
  assert.deepEqual(meet(HARD-3),[true,false],'drifting into each other is no clash');assert.deepEqual(meet(HARD-3,{rush:.4}),[true,true],'any dash that lands is one');assert.deepEqual(meet(HARD-3,{foe:{rush:.4}}),[true,true],'the rival\u2019s too');
  assert.deepEqual(meet(HARD+3,{rush:.4,foe:{guard:1}}),[true,false],'a guard blocks it');
  for(const special of ['wave','guard','pattern'])assert.deepEqual(meet(HARD+3,{rush:.4,foe:{specialType:special,specialTime:1}}),[false,false],'no clash and no sign while a special plays: '+special);
  const early=new Match(0,1,{versus:true});early.launch();assert(!early.clashReady);early.lockCD=FIRST_CLASH;early.collide=()=>{};run(early,FIRST_CLASH-.1);assert(!early.clashReady);run(early,.2);assert(early.clashReady,'the first one is charged on time');
  const again=charge({versus:true});run(again,LOCK_TIME+.02);assert(!again.lock&&!again.clashReady&&again.lockCD>NEXT_CLASH-.1,'and the next one after a rest');
  assert.equal(breath({type:'lock'},again).slow[0],0,'slow motion ends as a clash begins: a ring at two speeds cannot be timed');
  // Every round holds one, soon after the sign.
  const waits=[];for(let seed=0;seed<120;seed++){const n=new Match(seed%34,(seed*7+5)%34===seed%34?0:(seed*7+5)%34,{seed,bots:true});n.launch();let sign=0,met=0;while(n.state==='playing'){if(n.clashReady)sign+=STEP;n.step();for(const e of n.events.splice(0))if(e.type==='lock'){waits.push(sign);sign=0;met++;}}assert(met,'a round without a clash: seed '+seed);}
  waits.sort((a,b)=>a-b);assert(waits[Math.floor(waits.length*.9)]<8,'nine signs in ten are kept within 8 s, not '+waits[Math.floor(waits.length*.9)]);
 }
}
// High ground: a dash that starts above the rival hits harder, and says so. Where the blades stand decides, nobody's name.
{
 const dive=(mine,foe,change={})=>{const m=new Match(0,1,{versus:true,seed:3});m.launch();m.time=6;m.lockCD=99;const [a,b]=m.blades;Object.assign(a,{x:-mine,z:0,vx:0,vz:0,energy:0});Object.assign(b,{x:foe,z:0,vx:0,vz:0,guard:0,energy:0},change);m.step();m.events=[];m.dash(0);for(let i=0;i<1/STEP&&!a.stats.rushHits;i++)m.step();return m;};
 const taken=m=>m.events.find(e=>e.type==='clash').taken[1],high=dive(4,.4),flat=dive(2,2);
 assert(high.events.find(e=>e.type==='dash').downhill&&!flat.events.find(e=>e.type==='dash').downhill);assert.equal(high.blades[0].stats.downhills,1);assert.equal(flat.blades[0].stats.downhills,0);
 assert.equal(high.events.filter(e=>e.type==='downhill').length,1);assert(!high.events.find(e=>e.type==='downhill').blocked);assert(!flat.events.some(e=>e.type==='downhill'));
 // The same hit, high and level, differs by DOWNHILL alone.
 const same=down=>{const m=new Match(0,1,{versus:true,seed:3});m.launch();m.lockCD=99;const [a,b]=m.blades;Object.assign(a,{x:-.5,z:0,vx:8,vz:0,rush:.4,downhill:down});Object.assign(b,{x:.5,z:0,vx:0,vz:0,guard:0});m.events=[];m.collide();return taken(m);};
 assert(Math.abs(same(true)/same(false)-DOWNHILL)<1e-6,'a downhill hit is '+DOWNHILL+' times as strong');assert(taken(high)>taken(flat));
 assert(dive(4,.4,{guard:1}).events.find(e=>e.type==='downhill').blocked,'a guard still answers it');
 // It is decided by the climb, with a moment to press after it.
 const m=new Match(0,1,{versus:true,seed:3});m.launch();const [a,b]=m.blades;Object.assign(a,{x:-HIGH-.3,z:0,vx:0,vz:0});Object.assign(b,{x:0,z:0,vx:0,vz:0});m.step();assert(a.high>0&&!(b.high>0));Object.assign(a,{x:-HIGH+.3,vx:0});run(m,HIGH_HOLD*.5);
 a.x=-HIGH+.3;assert(a.high>0,'a slow thumb still gets it');for(let i=0;i<HIGH_HOLD/STEP;i++){Object.assign(a,{x:-HIGH+.3,z:0,vx:0,vz:0});Object.assign(b,{x:0,z:0,vx:0,vz:0});m.step();}assert.equal(a.high,0,'and not for long');
}
// Over finish: only a weak, knocked blade leaves, and only through a gate.
{
 const shove=(change={},options={},gate=GATES[1])=>{const m=new Match(0,1,options);m.launch();m.time=options.late?FINAL+1:6;const b=m.blades[1],r=m.radius-.7;m.blades[0].x=m.blades[0].z=0;Object.assign(b,{x:Math.cos(gate)*r,z:Math.sin(gate)*r,vx:Math.cos(gate)*9,vz:Math.sin(gate)*9,spin:GATE_SPIN-2,thrown:.5,decision:99},change);m.events=[];run(m,.08);return m;};
 for(const gate of GATES){const m=shove({},{},gate);assert.equal(m.state,'over');assert.equal(m.winner,0);assert.equal(m.finishKind,'over');assert.equal(m.reason,'Over finish');assert.deepEqual([m.events.at(-1).loser,m.events.at(-1).kind],[1,'over']);}
 assert.equal(shove({spin:GATE_SPIN+5}).state,'playing','a healthy blade rebounds');
 assert.equal(shove({guard:1}).state,'playing','guarding holds the edge');
 assert.equal(shove({thrown:0}).state,'playing','steering near a gate is safe unless knocked');
 assert.equal(shove({},{},0).state,'playing','the solid rim holds');
 assert.equal(shove({},{practice:true}).state,'playing');assert.equal(shove({},{late:true}).state,'playing','the closing ring has no gates');
}
// Finish kinds explain how the round ended.
{
 const end=change=>{const m=fresh();change(m);m.step();return [m.finishKind,m.winner];};
 assert.deepEqual(end(m=>{m.blades[1].spin=0;}),['spin',0]);
 assert.deepEqual(end(m=>{m.blades[1].spin=1;m.blades[0].rush=.4;m.damage(1,20,0);}),['burst',0]);
 assert.deepEqual(end(m=>{m.time=TIME_UP;m.blades[0].spin=40;m.blades[1].spin=60;}),['time',1]);
 const m=fresh();m.blades[0].x=-.5;m.blades[1].x=.5;m.blades[0].z=m.blades[1].z=0;m.blades[0].vx=4;m.blades[1].vx=-1;m.blades[0].vz=m.blades[1].vz=0;const spins=m.blades.map(b=>b.spin);m.events=[];m.step();
 const clash=m.events.find(e=>e.type==='clash');assert(clash.taken.every((n,i)=>n>0&&n<=spins[i]-m.blades[i].spin+1e-9),'hit numbers report real spin lost');
}
console.log('Clash, high ground, gate and finish checks passed: one tap, the closer wins, hammering loses, difficulty order, guarded entry, downhill hits, three gates, safe rims, four finish kinds, honest hit numbers.');
// Guided practice: every drill must work first time with any blade, in any arena.
{
 const until=(m,done,seconds)=>{for(let i=0;i<seconds/STEP;i++){m.step();if(done())return true;}return false;},gap=m=>Math.hypot(m.blades[0].x-m.blades[1].x,m.blades[0].z-m.blades[1].z);
 for(const arena of ARENAS)for(const c of ROSTER){
  const m=new Match(c.id,c.id===2?0:2,{arena:arena.id,difficulty:'master',practice:true}),[a,b]=m.blades,at=c.name+' / '+arena.id,has=type=>m.events.some(e=>e.type===type&&(e.i??0)===0);
  assert.equal(m.drill('apart'),false,'a drill waits for the launch');m.launch(1);run(m,.5);
  assert(m.drill('apart'));run(m,1.6);assert(gap(m)>4.2,'both blades wait on their marks: '+at);assert(Math.hypot(b.vx,b.vz)<1.2,at);
  m.events=[];assert(m.dash(0));assert(until(m,()=>m.blades[0].stats.rushHits>0,1.2),'a dash lands: '+at);
  for(let i=0;i<2;i++){
   m.drill('apart');run(m,1.8);a.guardCD=0;m.events=[];assert(m.drill('rush'));assert.equal(m.events[0].type,'warning');
   assert(until(m,()=>b.rush>0&&gap(m)<2.75,1.6),'the rival charges on cue: '+at);m.guard(0);
   assert(until(m,()=>has('perfect'),.5),'guarding at the cue is a perfect guard: '+at);assert(a.counterReady>0);
  }
  run(m,.5);m.drill('counter');assert(a.counterReady>1.7&&a.dashCD===0);run(m,1);m.dash(0);assert(until(m,()=>has('counter'),1.4),'the counter lands: '+at);
  m.drill('apart');run(m,1.6);m.drill('clash');assert(until(m,()=>m.lock,1),'the charge locks: '+at);
  assert.equal(m.drill('apart'),false,'a clash plays out');run(m,BEAT-m.lockClock);m.tap(0);run(m,LOCK_TIME-m.lockClock-.05);assert.deepEqual(m.lock.marks,[2,-1],'the rival of a lesson never taps');run(m,LOCK_TIME-m.lockClock+.1);assert.equal(m.lock,null);assert.equal(a.stats.locks,1);
  assert(m.drill('dive'));assert(until(m,()=>a.high>0&&a.dashCD<=0,3),'waiting high up its side is high ground: '+at);run(m,.5);m.events=[];m.dash(0);assert(until(m,()=>has('downhill'),1.6),'the downhill dash lands: '+at);
  m.drill('gate');run(m,2);assert(b.spin<GATE_SPIN&&m.state==='playing');m.dash(0);assert(until(m,()=>m.state==='over',1.4),'the knock-out lands: '+at);
  assert.deepEqual([m.winner,m.finishKind],[0,'over'],at);
 }
 const m=new Match(0,1,{practice:true});m.launch();m.drill('spar');run(m,60);assert.equal(m.state,'playing');assert(m.time<=30&&m.radius===m.baseRadius,'a lesson never runs out of time');assert.equal(m.blades[1].stats.dashes,0,'the rival waits for its cue');
 // Real matches must not notice that drills exist.
 const play=(poke)=>{const n=new Match(4,32,{seed:543});n.launch();for(let i=0;i<12/STEP;i++){if(poke&&i%97===0)assert.equal(n.drill('gate'),false);n.step();}return [n.cue,...n.blades.flatMap(x=>[x.x,x.z,x.spin,x.energy])];};
 assert.deepEqual(play(true),play(false));
}
console.log('Guided practice checks passed: every drill with 34 blades in 6 arenas; real matches ignore drills.');
// The numbers printed on a card are what the special really does, for every blade.
{
 for(const c of ROSTER){
  const kind=c.special,m=new Match(c.id,c.id===2?0:2,RULES[kind]?{versus:true}:{practice:true});m.launch();m.blades[0].energy=100;m.blades[0].spin=50;m.events=[];const was={...m.blades[1]};m.special(0);assert.equal(m.blades[0].specialType,kind);
  const [me,foe]=m.blades,at=c.name+' / '+kind,facts=Object.fromEntries(moveFacts(c).map(f=>[f.kind,f])),near=(a,b)=>assert(Math.abs(a-b)<1e-6,at+': '+a+' is not '+b);
  assert.equal(!!facts.push,Math.hypot(foe.vx-was.vx,foe.vz-was.vz)>5,at+' pushes or not');
  if(kind==='rush'){for(let i=0;i<1.5/STEP&&!me.specialHit;i++)m.step();assert(me.specialHit,at+' lands');}
  if(RULES[kind]){
   // Played out at full strength, with nobody dodging: the card promises exactly this much.
   const lost=[],won=[];let k=0;m.collide=()=>{const {x,z}=me;if(kind==='drive'&&me.diving&&!me.specialHit){Match.prototype.collide.call(m);}else if(kind==='thorns'&&k<MOVES.thorns.times){k++;const before=me.spin;m.damage(0,10,1);near(1-(before-me.spin)/(10*me.role.resistance),facts.block.n/100);}else if(kind==='road'&&k<MOVES.road.times){k++;const before=me.spin;m.damage(0,10,1);near(1-(before-me.spin)/(10*me.role.resistance),facts.block.n/100);RULES.road.touch(m,0,me);}return x+z;};
   while(me.specialTime>0&&!me.specialHit){me.spin=50;foe.spin=100;if(kind==='pattern'){const t=m.time*3;foe.x=3.4*Math.cos(t);foe.z=3.4*Math.sin(t);}else if(kind==='dragon'){foe.x=me.x+1;foe.z=me.z;}else if(kind!=='hole'){foe.x=foe.z=foe.vx=foe.vz=0;if(kind==='thorns'||kind==='jaws')me.x=2;}m.events=[];m.step();for(const e of m.events){if(e.type==='special-impact'&&e.target===1)lost.push(e.amount/foe.role.resistance);if(e.type==='heal')won.push(e.amount);}}
   const f=facts.hit,h=facts.heal;assert.equal(lost.length,f?f.times??1:0,at+' hits');for(const v of lost)near(v,-f.n);assert.equal(won.length,h?h.times??1:0,at+' heals');for(const v of won)near(v,kind==='dragon'?h.n*foe.role.resistance:h.n);
   assert.equal(moveTime(kind),facts.block?SPECIALS[kind].shield??SPECIALS[kind].duration:0,at+' lasts as long as it says');continue;
  }
  assert(!facts.pull,at+' does not pull');
  const hit=m.events.find(e=>e.type==='special-impact'&&e.target===1);assert.equal(!!facts.hit,!!hit,at);if(hit)near(hit.amount/foe.role.resistance,-facts.hit.n);
  if(facts.heal&&!hit)near(me.spin-50,facts.heal.n);
  if(facts.block){
   const before=[me.spin,foe.spin];m.damage(0,10,1);near(1-(before[0]-me.spin)/(10*me.role.resistance),facts.block.n/100);near((before[1]-foe.spin)/(10*me.role.resistance),(facts.bounce?.n??0)/100);
  }
  assert.equal(moveTime(kind),facts.block?me.specialTime:0,at+' lasts as long as it says');
 }
}
console.log('Card checks passed: every number on 34 cards matches a real match.');
