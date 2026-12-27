import assert from 'node:assert/strict';
import {Match,STEP,LOCK_TIME,GATES,GATE_SPIN,HOLE_R,HOLE_EXIT} from '../src/beybattle/engine.js';
import {ROSTER,ARENAS,moveFacts,moveTime} from '../src/beybattle/roster.js';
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
 const m=new Match(c.id,(c.id+1)%33);m.launch();m.blades[0].spin=50;m.blades[0].energy=100;
 assert(m.special(0));assert(!m.special(0));assert.equal(m.blades[0].stats.specials,1);assert(m.blades[0].spin<=100);
 run(m,2);assert(m.blades.every(b=>[b.spin,b.energy,b.x,b.z].every(Number.isFinite)));
}
for(const a of ARENAS){
 const m=new Match(0,5,{arena:a.id,bots:true});m.launch();run(m,51);assert.equal(m.state,'over');assert(m.time<=50.02);
}
{
 const a=new Match(4,32,{seed:543,bots:true}),b=new Match(4,32,{seed:543,bots:true});a.launch();b.launch();run(a,20);run(b,20);
 assert.deepEqual(a.blades.map(x=>[x.spin,x.x,x.z]),b.blades.map(x=>[x.spin,x.x,x.z]));assert.equal(a.winner,b.winner);
 const m=new Match(0,1,{practice:true});m.launch();run(m,120);assert.equal(m.state,'playing');assert(m.blades.every(b=>b.spin>=25));
}
{
 const m=fresh(),[a,b]=m.blades;a.x=-.5;b.x=.5;a.z=b.z=0;a.vx=-2;b.vx=2;a.vz=b.vz=0;const before=a.spin;
 m.step();assert(Math.abs(before-a.spin-a.role.decay*STEP)<.001,'separating overlap cannot inflict damage');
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
 for(const difficulty of ['rookie','challenger','expert','master']){
  const m=new Match(0,31,{difficulty});assert.equal(m.blades[1].spin,100);assert.equal(m.blades[0].spin,100);
  assert.deepEqual(m.blades.map(b=>b.role),baseline.blades.map(b=>b.role),'difficulty cannot change either blade’s combat stats');
  m.launch();run(m,51);assert.equal(m.state,'over');
 }
 const m=new Match(0,1,{practice:true});m.launch();run(m,34);assert.equal(m.events.filter(e=>e.type==='finalspin').length,1);
}
console.log('Engine checks passed: cooldowns, 33 specials, 6 arenas, deterministic simulation, practice, collision, rail, launch energy, perfect guards, counters, fair AI tiers.');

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
  while(a.specialTime>0){act(m,b,a.specialTime);m.step();}return [m,m.events.filter(e=>e.type==='special-impact'),m.events.filter(e=>e.type==='hole-miss')];};
 let [m,hit,miss]=open();assert.deepEqual([hit.length,miss.length],[1,0],'dragged in from the rim: '+arena);assert(Math.hypot(hit[0].x,hit[0].z)<HOLE_R);assert.equal(hit[0].kind,'hole');const full=hit[0].amount;
 run(m,1);assert.equal(m.events.filter(e=>e.type==='special-impact').length,1,'one bite');
 let shut=false;[m,hit]=open((m,b,left)=>{if(left<.5&&!shut)shut=m.guard(1);});assert(shut&&Math.abs(hit[0].amount-full)<1e-6&&!hit[0].blocked,'a guard does not help: '+arena);
 let gone=false;[m,hit,miss]=open((m,b,left)=>{if(left<HOLE_EXIT-.2&&!gone)gone=m.dash(1);});assert(gone);assert.deepEqual([hit.length,miss.length],[0,1],'a late dash gets out: '+arena);
 gone=false;[m,hit]=open((m,b,left)=>{if(left<1.75&&!gone)gone=m.dash(1);});assert.equal(hit.length,1,'an early dash is dragged back: '+arena);
 m=new Match(32,6,{arena});assert.equal(m.holeOn(0),0);assert.equal(m.holeOn(1),0);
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
console.log('Special effect cues passed: actual rush hits, blocked wave/drain, reflected counters and the black hole in six arenas.');

// Spin clash: a head-on charge locks both blades; pressing faster wins it.
{
 const charge=options=>{const m=new Match(0,1,options);m.launch();m.time=6;m.lockCD=0;const [a,b]=m.blades;Object.assign(a,{x:-.7,z:0,vx:6,vz:0,guard:0});Object.assign(b,{x:.7,z:0,vx:-6,vz:0,guard:0,decision:99});m.events=[];m.step();return m;};
 const m=charge({difficulty:'rookie'});assert(m.lock,'a head-on charge starts a clash');assert.equal(m.events.filter(e=>e.type==='lock').length,1);
 assert(!m.dash(0)&&!m.guard(0)&&!m.special(0),'battle moves wait until the clash ends');
 const spin=m.blades[1].spin,energy=m.blades[0].energy;for(let i=0;i<20;i++)assert(m.mash(0));
 run(m,LOCK_TIME+.05);assert.equal(m.lock,null);const end=m.events.find(e=>e.type==='lock-end');assert.equal(end.winner,0);
 assert(m.blades[1].spin<spin-7);assert(m.blades[0].energy>energy+15);assert.equal(m.blades[0].stats.locks,1);assert(!m.mash(0),'presses after a clash do nothing');
 const idle=charge({difficulty:'rookie'}),before=idle.blades[0].spin;run(idle,LOCK_TIME+.05);assert.equal(idle.events.find(e=>e.type==='lock-end').winner,1);assert(idle.blades[0].spin<before-7);
 const taps=['rookie','challenger','expert','master'].map(difficulty=>{const n=charge({difficulty});run(n,LOCK_TIME-.05);return n.lock.push[1];});
 assert(taps[0]<taps[1]&&taps[1]<=taps[2]&&taps[2]<taps[3],'rivals press faster by difficulty: '+taps);
 assert.equal(charge({practice:true}).lock,null,'practice stays on its three lessons');
 const guarded=new Match(0,1);guarded.launch();guarded.time=6;guarded.lockCD=0;Object.assign(guarded.blades[0],{x:-.7,z:0,vx:6,vz:0});Object.assign(guarded.blades[1],{x:.7,z:0,vx:-6,vz:0,guard:1});guarded.step();assert.equal(guarded.lock,null,'a raised guard prevents the clash');
 const over=charge();over.blades[1].spin=0;over.step();assert.equal(over.state,'over');assert.equal(over.lock,null);
}
// Over finish: only a weak, knocked blade leaves, and only through a gate.
{
 const shove=(change={},options={},gate=GATES[1])=>{const m=new Match(0,1,options);m.launch();m.time=options.late?33:6;const b=m.blades[1],r=m.radius-.7;m.blades[0].x=m.blades[0].z=0;Object.assign(b,{x:Math.cos(gate)*r,z:Math.sin(gate)*r,vx:Math.cos(gate)*9,vz:Math.sin(gate)*9,spin:GATE_SPIN-2,thrown:.5,decision:99},change);m.events=[];run(m,.08);return m;};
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
 assert.deepEqual(end(m=>{m.time=50;m.blades[0].spin=40;m.blades[1].spin=60;}),['time',1]);
 const m=fresh();m.blades[0].x=-.5;m.blades[1].x=.5;m.blades[0].z=m.blades[1].z=0;m.blades[0].vx=4;m.blades[1].vx=-1;m.blades[0].vz=m.blades[1].vz=0;const spins=m.blades.map(b=>b.spin);m.events=[];m.step();
 const clash=m.events.find(e=>e.type==='clash');assert(clash.taken.every((n,i)=>n>0&&n<=spins[i]-m.blades[i].spin+1e-9),'hit numbers report real spin lost');
}
console.log('Clash, gate and finish checks passed: tap race, difficulty order, guarded entry, three gates, safe rims, four finish kinds, honest hit numbers.');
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
  m.drill('apart');run(m,1.6);m.drill('clash',{taps:2});assert(until(m,()=>m.lock,1),'the charge locks: '+at);
  assert.equal(m.drill('apart'),false,'a clash plays out');for(let i=0;i<7;i++)m.mash(0);run(m,LOCK_TIME-.1);assert(m.lock.push[1]<=6&&m.lock.push[1]>=2);run(m,.2);assert.equal(m.lock,null);assert.equal(a.stats.locks,1);
  m.drill('gate');run(m,2);assert(b.spin<GATE_SPIN&&m.state==='playing');m.dash(0);assert(until(m,()=>m.state==='over',1.4),'the knock-out lands: '+at);
  assert.deepEqual([m.winner,m.finishKind],[0,'over'],at);
 }
 const m=new Match(0,1,{practice:true});m.launch();m.drill('spar');run(m,60);assert.equal(m.state,'playing');assert(m.time<=30&&m.radius===m.baseRadius,'a lesson never runs out of time');assert.equal(m.blades[1].stats.dashes,0,'the rival waits for its cue');
 // Real matches must not notice that drills exist.
 const play=(poke)=>{const n=new Match(4,32,{seed:543});n.launch();for(let i=0;i<12/STEP;i++){if(poke&&i%97===0)assert.equal(n.drill('gate'),false);n.step();}return [n.cue,...n.blades.flatMap(x=>[x.x,x.z,x.spin,x.energy])];};
 assert.deepEqual(play(true),play(false));
}
console.log('Guided practice checks passed: every drill with 33 blades in 6 arenas; real matches ignore drills.');
// The numbers printed on a card are what the special really does, for every blade.
{
 for(const c of ROSTER){
  const kind=c.special,m=new Match(c.id,c.id===2?0:2,{practice:true});m.launch();m.blades[0].energy=100;m.blades[0].spin=50;m.events=[];const was={...m.blades[1]};m.special(0);assert.equal(m.blades[0].specialType,kind);
  const [me,foe]=m.blades,at=c.name+' / '+kind,facts=Object.fromEntries(moveFacts(c).map(f=>[f.kind,f])),near=(a,b)=>assert(Math.abs(a-b)<1e-6,at+': '+a+' is not '+b);
  assert.equal(!!facts.push,Math.hypot(foe.vx-was.vx,foe.vz-was.vz)>5,at+' pushes or not');
  if(kind==='rush'){for(let i=0;i<1.5/STEP&&!me.specialHit;i++)m.step();assert(me.specialHit,at+' lands');}
  assert.equal(!!facts.pull,m.holeOn(1)>0,at+' pulls or not');if(facts.pull)while(!me.specialHit){assert(me.specialTime>0,at+' lands');m.collide=()=>{};m.step();}
  const hit=m.events.find(e=>e.type==='special-impact'&&e.target===1);assert.equal(!!facts.hit,!!hit,at);if(hit)near(hit.amount/foe.role.resistance,-facts.hit.n);
  if(facts.heal&&!hit)near(me.spin-50,facts.heal.n);
  if(facts.block){
   const before=[me.spin,foe.spin];m.damage(0,10,1);near(1-(before[0]-me.spin)/(10*me.role.resistance),facts.block.n/100);near((before[1]-foe.spin)/(10*me.role.resistance),(facts.bounce?.n??0)/100);
  }
  assert.equal(moveTime(kind),facts.block?me.specialTime:0,at+' lasts as long as it says');
 }
}
console.log('Card checks passed: every number on 33 cards matches a real match.');
