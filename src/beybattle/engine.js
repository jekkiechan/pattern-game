import {ROSTER, SPECIALS, MOVES, MOVE_GUARD, MOVE_COUNTER, MOVE_REFLECT, abilityPower, combatProfile} from './roster.js';
import {RULES, HOLE_R, ruleOf, lunging, solid} from './signature-rules.js';
import {surfaceSlope} from './surface.js';
import {sin,cos,atan2,exp,hypot} from './steady-math.js';
export const STEP=1/120;
// How fast a round wears both blades down: plain spinning, bumps, dashes and walls. Specials, counters and clashes keep
// their full weight. Lower makes rounds longer; balance and the levels have to be measured again after a change.
export const WEAR=.7;
export const FINAL=44,TIME_UP=FINAL+18;  // seconds: the gates shut and the ring closes in; then most spin wins
// A spin clash is one ring closing on the blades and one tap each, as it meets the gold one. The closer tap wins.
// Only the first tap counts, so hammering the button throws it away. All in seconds.
export const BEAT=1.5,PERFECT=.08,GOOD=.22,LOCK_TIME=2;
export const LOCK_HIT=[0,5,8];           // the spin a won clash takes, by what the winning tap was worth
export const LOCK_OPEN=.5;               // a tap before this was still meant for the fight
// When one comes is a rule too, and the screen says so (clashReady): charged this long into a round, and again this long
// after each one. Then the next dash to land is a clash, every time, whoever made it. Two blades drifting into each other
// need to meet faster than HARD. A guard still blocks it.
export const FIRST_CLASH=6,NEXT_CLASH=11,HARD=8.5;
const LAG=.25;                           // a friend's tap may arrive this long after they made it
// High ground: a dash that starts further up the bowl than the rival comes down on it harder.
export const HIGH=1.1,HIGH_HOLD=.4,DOWNHILL=1.8;    // how far up, how long it still counts after, and how much harder
export const COOLDOWN={dash:3.2,guard:3.6};
// Three gaps in the rim. A weakened blade knocked through one is out of the round.
export const GATES=[Math.PI/2,Math.PI*7/6,Math.PI*11/6];
export const GATE_HALF=.3;
export const GATE_SPIN=20;
export const LEDGE={x:-2.3,z:-2.2};        // where practice asks a player to climb to
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TIMERS=['high','dashCD','guardCD','guard','rush','specialTime','hitFlash','railCD','counterReady','counterRush','recoil','thrown'];
// How well a computer rival plays. A level is only this: how it thinks, never how strong its blade is.
//  think   seconds between two decisions          wind    how long it winds up before a rush, which is the player's warning
//  eager   how often it attacks when it could     nerve   how often it gets a hard answer right
//  beat    how far off the beat its clash tap can be, in seconds; more than GOOD is a miss
//  reflex  sees a rush coming and guards after this long     clever  waits for openings and answers a perfect guard
//  climb   how often it waits to be above you before it attacks; it rides up the bowl to get there, for all to see
export const LEVELS={
 rookie:{think:1,wind:1,eager:.35,nerve:.15,beat:.9},
 challenger:{think:.8,wind:.9,eager:.5,nerve:.3,beat:.65},
 pro:{think:.45,wind:.7,eager:.7,nerve:.55,beat:.36},
 expert:{think:.35,wind:.55,eager:.75,nerve:.7,beat:.27,reflex:.36,climb:.5},
 master:{think:.25,wind:.45,eager:.8,nerve:.9,beat:.18,reflex:.16,clever:true,climb:.85}
};
// Both sides of a balance run. Not a level: changing it changes what every balance result means.
const BOT={think:.4,wind:.65,eager:.8,nerve:.65,beat:.32};
export function rng(seed){
 let n=seed>>>0;const next=()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
 next.mark=()=>n;next.back=to=>{n=to;};return next;   // where the stream stands, for save() and load()
}
// A copy that shares nothing with the original. Everything a match holds is a number, a word, a list or a plain object.
const copy=v=>Array.isArray(v)?v.map(copy):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,copy(x)])):v;
// Spin lost to anything but a hit: friction, heat, the wall, a bounce.
const wear=(b,n)=>{if(!solid(b))b.spin=Math.max(0,b.spin-n);};
const FIXED=new Set(['id','cfg','role','random']);   // of a blade: the same for the whole match, or kept another way
export function nearGate(x,z,margin=GATE_HALF){
 const a=atan2(z,x);
 return GATES.some(g=>Math.abs(atan2(sin(a-g),cos(a-g)))<margin);
}
export class Match {
 constructor(left,right,{seed=123,arena='stadium',difficulty='challenger',bots=false,practice=false,versus=false}={}) {
  this.time=0;this.state='ready';this.arena=arena;this.radius=arena==='void'?5.1:5.7;this.baseRadius=this.radius;
  this.difficulty=difficulty;this.wits=bots?BOT:LEVELS[difficulty]??LEVELS.challenger;this.bots=bots;this.practice=practice;this.versus=versus;   // versus: a second player, not the AI, drives blade 1
  this.events=[];this.winner=null;this.reason='';this.finishKind='';this.contact=0;
  this.lock=null;this.lockCD=FIRST_CLASH;
  this.cue='';   // guided practice only, set by drill()
  this.blades=[left,right].map((id,i)=>{
   const cfg=ROSTER[id],role=combatProfile(cfg);
   return {id,cfg,role,x:(i?1:-1)*3.7,z:i?-.8:.8,px:(i?1:-1)*3.7,pz:i?-.8:.8,vx:0,vz:0,angle:0,prevAngle:0,
    spin:100,energy:0,burst:0,high:0,downhill:false,dashCD:0,guardCD:0,guard:0,rush:0,specialTime:0,specialType:'',specialHit:false,specialPower:abilityPower(cfg),
    warning:0,reaction:0,decision:1+i*.1,random:rng(seed+i*7919),count:0,beat:0,turn:0,lap:1,wind:0,diving:false,caught:false,wary:false,tiles:[],rocks:[],orbit:i?1:-1,hitFlash:0,railCD:0,recoil:0,thrown:0,out:false,
    counterReady:0,counterRush:0,counterHit:false,perfectUsed:false,finishBurst:false,
    stats:{hits:0,guards:0,dashes:0,specials:0,damage:0,perfects:0,counters:0,rushHits:0,rails:0,cleanLaunches:0,locks:0,downhills:0},steer:null};
  });
 }
 // The whole battle as it stands, and back to it. Blades stay the same objects, so whoever draws them needs no telling.
 // `events` are news, not state: whoever goes back decides what to do with them.
 save(){
  const {events,blades,...rest}=this,own={};for(const k in rest)own[k]=k==='wits'?rest[k]:copy(rest[k]);
  own.blades=blades.map(b=>{const o={};for(const k in b)if(!FIXED.has(k))o[k]=copy(b[k]);o.stream=b.random.mark();return o;});return own;
 }
 load(at){
  for(const k in at)if(k!=='blades')this[k]=k==='wits'?at[k]:copy(at[k]);
  at.blades.forEach((o,i)=>{const b=this.blades[i];for(const k in o)if(k!=='stream')b[k]=copy(o[k]);b.random.back(o.stream);});
 }
 // Does the computer press the buttons for blade i?
 auto(i){return this.bots||i===1&&!this.versus;}
 emit(type,data={}){this.events.push({type,t:this.time,...data});if(this.events.length>80)this.events.shift();}
 launch(quality=.5,other=.5) {
  if(this.state!=='ready')return;this.state='playing';
  const pulls=[quality,other].map(q=>clamp(Number.isFinite(q)?q:.5,0,1));quality=pulls[0];
  this.blades.forEach((b,i)=>{const foe=this.blades[1-i],q=pulls[i];const d=hypot(foe.x-b.x,foe.z-b.z);const speed=5.8+q*.6;b.vx=(foe.x-b.x)/d*speed;b.vz=(foe.z-b.z)/d*speed;b.energy=q>=.8?14:q>=.4?6:0;if(q>=.8)b.stats.cleanLaunches++;});
  this.emit('launch',{quality});
 }
 dash(i,target=null) {
  const b=this.blades[i],foe=this.blades[1-i];if(this.state!=='playing'||this.lock)return false;
  if(this.lapping(b)){RULES.drive.dive(this,i);return true;}   // on the rim, any attack button means: dive now
  if(b.dashCD>0)return false;
  const counter=b.counterReady>0;
  // Without an aim it goes at the rival, or out of the thing that has a player caught. A computer aims for itself.
  const to=target??(counter||this.auto(i)?null:ruleOf(foe)?.flee?.(this,b,foe))??foe,dx=(to.x??foe.x)-b.x,dz=(to.z??foe.z)-b.z,d=hypot(dx,dz)||1;
  let speed=counter?12.5:11.2;if(this.arena==='rail'&&hypot(b.x,b.z)>this.radius*.7&&b.railCD<=0){speed=13.5;b.railCD=5;b.stats.rails++;this.emit('rail',{i});}
  if(counter){b.counterRush=1;b.counterReady=0;b.counterHit=false;b.guard=0;}
  b.vx=dx/d*speed;b.vz=dz/d*speed;b.rush=counter?1:.62;b.recoil=0;b.dashCD=COOLDOWN.dash;b.stats.dashes++;b.downhill=b.high>0;this.emit('dash',{i,counter,downhill:b.downhill});return true;
 }
 guard(i) {
  const b=this.blades[i];if(this.state!=='playing'||this.lock||b.guardCD>0)return false;
  b.guard=1.05;b.guardCD=COOLDOWN.guard;b.perfectUsed=false;this.emit('guard',{i});return true;
 }
 special(i) {
  const b=this.blades[i],foe=this.blades[1-i];if(this.state!=='playing'||this.lock)return false;
  if(this.lapping(b)){RULES.drive.dive(this,i);return true;}
  if(b.energy<100)return false;
  b.energy=0;b.stats.specials++;
  const type=b.cfg.special;
  b.specialType=type;b.specialTime=SPECIALS[type].duration;b.specialHit=false;
  Object.assign(b,{count:0,beat:0,wind:0,diving:false,caught:false,tiles:[],rocks:[]});
  this.emit('special',{i,name:b.cfg.specialName,kind:type});
  const rule=RULES[type];
  if(rule){
   // A computer rival decides once whether it saw this coming.
   foe.wary=!!rule.avoid&&this.auto(1-i)&&foe.random()<this.nerve();
   rule.start?.(this,i,b,foe);return true;
  }
  b.downhill=false;
  if(type==='rush'){b.rush=1.5;b.recoil=0;const d=hypot(foe.x-b.x,foe.z-b.z)||1;b.vx=(foe.x-b.x)/d*12;b.vz=(foe.z-b.z)/d*12;}
  const before=b.spin;
  if(type==='wave'){this.damage(1-i,14*b.specialPower,i,'special');this.push(1-i,b,7);}
  if(type==='guard')b.spin=Math.min(100,b.spin+7*b.specialPower);
  if(type==='counter')b.spin=Math.min(100,b.spin+4*b.specialPower);
  if(type==='mend')b.spin=Math.min(100,b.spin+15*b.specialPower);
  let gave=true;if(type==='drain'){const taken=this.damage(1-i,8*b.specialPower,i,'special');b.spin=Math.min(100,b.spin+taken);gave=taken>0;}
  // For the eye: the number over the blade. Zero means the spin was already full.
  if(gave&&['guard','counter','mend','drain'].includes(type))this.emit('heal',{i,amount:b.spin-before,kind:type});
  return true;
 }
 // Is blade i further up the bowl than its rival? `high` in the blade remembers it a moment longer.
 above(i){const [b,foe]=i?[this.blades[1],this.blades[0]]:this.blades;return hypot(b.x,b.z)-hypot(foe.x,foe.z)>HIGH;}
 inHole(i){const b=this.blades[i];return hypot(b.x,b.z)<HOLE_R;}
 // Final Drive on its way round the rim, before the dive.
 lapping(b){return b.specialTime>0&&b.specialType==='drive'&&!b.diving;}
 // How often a computer rival gets a hard answer right.
 nerve(){return this.wits.nerve;}
 // Knock a blade away from a point. "Thrown" blades can leave through a gate.
 push(i,from,speed){
  const b=this.blades[i],d=hypot(b.x-from.x,b.z-from.z)||1;if(solid(b))return;
  b.vx+=(b.x-from.x)/d*speed;b.vz+=(b.z-from.z)/d*speed;
  if(b.guard<=0){b.thrown=.9;b.recoil=Math.max(b.recoil,.5);}
 }
 damage(i,amount,source,kind='hit') {
  const b=this.blades[i],attacker=this.blades[source];
  let value=amount*b.role.resistance;
  if(solid(b)){if(value>=.5)this.emit('absorb',{i,amount:Math.min(b.spin,value),source,kind:kind==='special'?attacker.specialType:''});return 0;}
  if(b.guard>0){
   value*=.25;b.stats.guards++;this.emit('block',{i});
   // A freshly timed shield turns an incoming rush into a counter opportunity.
   if(b.guard>=.70&&!b.perfectUsed&&(attacker.rush>0||kind==='special')){
    value*=.4;b.perfectUsed=true;b.counterReady=1.8;b.dashCD=0;
    b.energy=clamp(b.energy+12,0,100);b.stats.perfects++;this.emit('perfect',{i});
   }
  }
  const unshielded=value;
  if(kind==='hit'&&value>0){const rule=ruleOf(b);if(rule?.struck)value=rule.struck(this,i,b,value);}
  if(b.specialTime>0&&b.specialType==='guard')value*=1-MOVE_GUARD*b.specialPower;
  if(b.specialTime>0&&b.specialType==='counter'){value*=1-MOVE_COUNTER*b.specialPower;const reflected=solid(attacker)?0:Math.min(attacker.spin,value*MOVE_REFLECT*b.specialPower);wear(attacker,value*MOVE_REFLECT*b.specialPower);if(reflected>0)this.emit('special-impact',{i,target:source,kind:'counter',x:attacker.x,z:attacker.z,amount:reflected,blocked:false});}
  const saved=Math.min(b.spin,unshielded)-Math.min(b.spin,value);if(saved>=.5)this.emit('absorb',{i,amount:saved,source,kind:kind==='special'?attacker.specialType:''});
  value=Math.min(b.spin,value);b.spin=Math.max(0,b.spin-value);b.hitFlash=.16;
  if(b.spin<=0&&(kind!=='hit'||attacker.rush>0))b.finishBurst=true;
  attacker.stats.damage+=value;attacker.energy=clamp(attacker.energy+value*.6,0,100);b.energy=clamp(b.energy+value*.35,0,100);
  b.burst=clamp(b.burst+value*(kind==='special'?1.2:.9),0,100);
  if(kind==='special'&&value>0)this.emit('special-impact',{i:source,target:i,kind:attacker.specialType,x:b.x,z:b.z,amount:value,blocked:b.guard>0||b.specialTime>0&&['guard','counter'].includes(b.specialType)});
  return value;
 }
 ai(i,dt) {
  const b=this.blades[i],foe=this.blades[1-i],{think,wind,eager,nerve,clever,climb}=this.wits;
  // The top levels see a rush coming; only a master is quick enough for perfect guards.
  const reflex=this.cue?0:this.wits.reflex;
  if(reflex&&foe.rush>.1&&hypot(foe.x-b.x,foe.z-b.z)<4&&b.guardCD<=0){b.reaction+=dt;if(b.reaction>=reflex)this.guard(i);}else b.reaction=0;
  if(b.warning>0){b.warning-=dt;if(b.warning<=0)this.dash(i);}
  b.decision-=dt;if(b.decision>0)return;
  b.decision=think+b.random()*.25;
  const distance=hypot(foe.x-b.x,foe.z-b.z);
  const mine=ruleOf(b),theirs=ruleOf(foe);
  if(foe.rush>.1&&distance<3.7&&b.random()<nerve)this.guard(i);
  const busy=theirs?.react?.(this,i,b,foe,nerve);
  const next=RULES[b.cfg.special];
  if(!mine&&b.energy>=100&&b.spin<82&&(next?next.ready?.(b,foe)??true:!clever||foe.guard<=0||['mend','guard','counter'].includes(b.cfg.special))){this.special(i);if(next)return;}
  if(clever&&b.counterReady>0&&b.dashCD<=0&&foe.guard<=0){this.dash(i);return;}
  if(mine?.own?.(this,i,b,foe)||busy)return;
  if(b.dashCD<=0&&b.warning<=0&&b.random()<eager){
   if(clever&&foe.guard>0||climb&&b.high<=0&&b.random()<climb)return;
   b.warning=wind;this.emit('warning',{i,duration:b.warning});
  }
 }
 // Guided practice: the coach directs the rival instead of the AI, so each move
 // can be set up, tried and retried. Real matches never call this, so their
 // rules, timing and random streams are untouched.
 //  spar: rival spars without attacking   apart: both blades wait on their marks
 //  rush: rival winds up and charges      counter: apart, with the counter window open
 //  clash: a head-on charge that locks    gate: a weak rival waits at a red gate
 //  climb: the rival waits low in the bowl    dive: and the player high up its side
 drill(cue){
  if(!this.practice||this.state!=='playing'||this.lock)return false;
  const [me,foe]=this.blades;this.cue=cue;foe.decision=Infinity;foe.warning=0;
  for(const b of this.blades)Object.assign(b,{rush:0,recoil:0,thrown:0,guard:0,specialTime:0,counterRush:0,counterReady:0,diving:false});
  if(cue==='rush'){foe.dashCD=0;foe.warning=.8;this.emit('warning',{i:1,duration:foe.warning});}
  if(cue==='counter'){me.counterReady=1.8;me.dashCD=0;}
  if(cue==='gate'){foe.spin=14;me.dashCD=0;}
  if(cue==='clash'){
   this.lockCD=this.contact=0;const d=hypot(foe.x-me.x,foe.z-me.z)||1,x=(foe.x-me.x)/d*9,z=(foe.z-me.z)/d*9;
   [me,foe].forEach((b,i)=>{b.vx=i?-x:x;b.vz=i?-z:z;b.rush=.8;b.spin=Math.max(40,b.spin);this.emit('dash',{i,counter:false});});
  }
  return true;
 }
 // Where a drilled blade waits. Rushes, hits and steering still move it freely.
 mark(b){
  if(!this.cue||this.cue==='spar'||b.steer||b.rush>0||b.thrown>0||b.recoil>.4||lunging(b))return null;
  const side=b===this.blades[0]?-1:1;
  if(this.cue==='gate'){const a=GATES[2],r=side>0?this.radius-1.5:-.7;return {x:cos(a)*r,z:sin(a)*r};}
  if(this.cue==='climb'||this.cue==='dive')return side>0?{x:.6,z:.5}:this.cue==='dive'?LEDGE:{x:-1.1,z:.9};
  const sway=this.time*1.7;return {x:2.7*side+cos(sway)*.2,z:-.7*side+sin(sway)*.2};
 }
 // Every blade shares one autopilot: ride the bowl after a hit, then come back
 // in for the next one. Player actions and steering supply the advantage.
 autopilot(b,foe){
  if(this.lapping(b))return RULES.drive.ride(this,b,foe);
  if(b.steer)return b.steer;
  if(lunging(b)||b.counterRush>0&&!b.counterHit)return foe;
  const r=hypot(b.x,b.z);
  const plan=ruleOf(b)?.ride?.(this,b,foe)??(b.wary?ruleOf(foe)?.avoid?.(this,b,foe):null);if(plan)return plan;
  if(b.recoil>0){
   const a=atan2(b.z,b.x)+b.orbit*.75,ride=Math.min(this.radius*.8,b.role.ride);
   return {x:cos(a)*ride,z:sin(a)*ride};
  }
  // Ready to strike, a rival that knows the bowl climbs beside its target first.
  if(this.wits.climb&&!this.cue&&this.auto(this.blades.indexOf(b))&&b.dashCD<=.5&&b.guard<=0&&foe.rush<=0){
   const a=atan2(foe.z,foe.x)+.4*b.orbit,up=this.radius-1.1;return {x:cos(a)*up,z:sin(a)*up};
  }
  const dist=hypot(foe.x-b.x,foe.z-b.z)||1,orbit=b.guard>0?1.7:.35;
  // Aim where the rival is heading, slightly off-centre, so paths curve.
  const lead=Math.min(.45,dist*.07);
  let x=foe.x+foe.vx*lead-(foe.z-b.z)/dist*orbit*b.orbit,z=foe.z+foe.vz*lead+(foe.x-b.x)/dist*orbit*b.orbit;
  if(r>this.radius*.8){x*=.35;z*=.35;}
  return {x,z};
 }
 move(b,i,dt){
  const foe=this.blades[1-i],mark=this.mark(b),to=mark||this.autopilot(b,foe);
  const dx=to.x-b.x,dz=to.z-b.z,d=hypot(dx,dz)||1;
  if(mark){   // glide to a drill's mark and wait there
   const go=Math.min(6.5,d*3)/d,k=1-exp(-dt*8);b.vx+=(dx*go-b.vx)*k;b.vz+=(dz*go-b.vz)*k;
  }else this.drive(b,dx/d,dz/d,dt);
  if(!solid(b))ruleOf(foe)?.grip?.(this,b,foe,dt);
  b.x+=b.vx*dt;b.z+=b.vz*dt;
  this.wall(b,i);
  if(this.arena==='volcano'&&this.time%10>8&&hypot(b.x,b.z)>this.radius*.7)wear(b,dt*2.5);
 }
 drive(b,ux,uz,dt){
  const foe=this.blades[b===this.blades[0]?1:0],lap=this.lapping(b),force=lap?34:(b.rush>0?4:b.thrown>0?3:13)*(solid(b)?1:ruleOf(foe)?.float??1)*(ruleOf(b)?.drag??1);b.vx+=ux*force*dt;b.vz+=uz*force*dt;
  // Gravity pulls down the bowl; the spinning tip makes every path curl.
  const r=hypot(b.x,b.z),pull=surfaceSlope(r)*7*dt/(r||1);b.vx-=b.x*pull;b.vz-=b.z*pull;
  const curl=(b.rush>0?.12:.5)*b.cfg.spin*dt,vx=b.vx;b.vx-=b.vz*curl;b.vz+=vx*curl;
  const friction=exp(-dt*(this.arena==='glacier'?.75:1.05));b.vx*=friction;b.vz*=friction;
  const speed=hypot(b.vx,b.vz),cap=lap?10.5:b.rush>0||b.thrown>0?13.5:b.guard>0?b.role.speed*.75:b.role.speed*(.62+.38*b.spin/100);
  if(speed>cap){const k=b.rush>0||b.thrown>0?cap/speed:Math.max(cap/speed,1-dt*6);b.vx*=k;b.vz*=k;}
 }
 wall(b,i){
  const r=hypot(b.x,b.z),limit=this.radius-.65;if(r<=limit)return;
  const nx=b.x/r,nz=b.z/r,out=b.vx*nx+b.vz*nz;
  if(b.thrown>0&&out>4.8&&b.guard<=0&&b.spin<GATE_SPIN&&(!this.practice||this.cue==='gate'&&i===1)&&this.time<=FINAL&&nearGate(b.x,b.z)){b.out=true;return;}
  b.x=nx*limit;b.z=nz*limit;
  if(out>0){b.vx-=1.7*out*nx;b.vz-=1.7*out*nz;if(out>5){wear(b,WEAR);this.emit('wall',{i,x:b.x,z:b.z,power:out});}}
 }
 collide(){
  const [a,b]=this.blades,dx=b.x-a.x,dz=b.z-a.z,dist=hypot(dx,dz),min=1.32;if(dist>=min)return;
  const nx=dist>1e-6?dx/dist:1,nz=dist>1e-6?dz/dist:0,over=(min-dist)/2;a.x-=nx*over;a.z-=nz*over;b.x+=nx*over;b.z+=nz*over;
  const rel=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(rel>=0)return;
  if(this.contact<=0&&this.clashReady&&(-rel>HARD||this.blades.some(x=>x.rush>0))&&this.blades.every(x=>x.guard<=0&&x.counterRush<=0)){this.startLock(nx,nz);return;}
  const impulse=-rel*.98+(this.contact<=0?.9:0);a.vx-=nx*impulse;a.vz-=nz*impulse;b.vx+=nx*impulse;b.vz+=nz*impulse;
  // A dash into the chain's owner snaps it, even straight after another touch.
  [a,b].forEach((x,i)=>{const foe=this.blades[1-i];if(x.rush>0)ruleOf(foe)?.snap?.(this,1-i,foe);});
  if(this.contact>0)return;
  this.contact=.23;
  const damage=(1.2+Math.min(20,-rel)*.17)*WEAR;
  const downhill=[a,b].map(x=>x.rush>0&&x.downhill),values=[a,b].map((x,i)=>damage*x.role.power*(x.rush>0?1.5:1)*(downhill[i]?DOWNHILL:1));
  const before=[a.spin,b.spin];
  this.damage(0,values[1],1);this.damage(1,values[0],0);
  downhill.forEach((on,i)=>{if(on){[a,b][i].stats.downhills++;this.emit('downhill',{i,x:(a.x+b.x)/2,z:(a.z+b.z)/2,blocked:this.blades[1-i].guard>0});}});
  [a,b].forEach((x,i)=>{x.stats.hits++;if(x.rush>0)x.stats.rushHits++;
   if(x.counterRush>0&&!x.counterHit){x.counterHit=true;x.stats.counters++;this.damage(1-i,3,i);this.emit('counter',{i});}
   if(lunging(x)){x.specialHit=true;if(x.diving)x.specialTime=Math.min(x.specialTime,.3);this.damage(1-i,x.specialType==='drive'?MOVES.drive.hit+MOVES.drive.grow*x.count:14*x.specialPower,i,'special');}
   x.orbit*=-1;x.recoil=.55+x.random()*.5;});
  // A clean rush sends the other blade flying.
  [a,b].forEach((x,i)=>{const foe=this.blades[1-i];if(x.rush>0&&foe.rush<=0)this.push(1-i,x,foe.guard>0?1:4.5);});
  [a,b].forEach((x,i)=>ruleOf(x)?.touch?.(this,i,x));
  [a,b].forEach(x=>{if(x.rush>0)x.rush=Math.min(x.rush,.12);});
  this.emit('clash',{x:(a.x+b.x)/2,z:(a.z+b.z)/2,power:-rel,taken:[before[0]-a.spin,before[1]-b.spin],downhill});
 }
 // Is the next dash to land a clash? Never while a special plays: its card, its slow motion and its rules would lie over the ring.
 get clashReady(){return this.state==='playing'&&!this.lock&&this.lockCD<=0&&(!this.practice||this.cue==='clash')&&this.blades.every(b=>b.specialTime<=0&&b.spin>12);}
 // Two hard-charging blades grind against each other until the closer tap throws the other one off.
 startLock(nx,nz){
  const [a,b]=this.blades;
  // marks: what each side's tap was worth, -1 while it has not tapped. offs: how far off the beat it was, early below zero.
  // plan: when a computer rival taps.
  this.lock={t:LOCK_TIME,x:(a.x+b.x)/2,z:(a.z+b.z)/2,angle:atan2(nz,nx),marks:[-1,-1],offs:[0,0],plan:[this.plan(0),this.plan(1)]};
  this.blades.forEach(x=>{x.warning=0;x.rush=0;x.recoil=0;});
  this.emit('lock',{x:this.lock.x,z:this.lock.z});
 }
 // Its tap lands somewhere round the beat.
 plan(i){
  if(!this.auto(i)||this.cue)return 99;const b=this.blades[i];   // the rival of a lesson never taps
  return Math.max(LOCK_OPEN+.02,BEAT+(b.random()+b.random()-1)*this.wits.beat);
 }
 // Seconds since the blades locked.
 get lockClock(){return this.lock?LOCK_TIME-this.lock.t:0;}
 // A tap in a clash. `at` is the clash's clock when the finger came down: a friend's tap travels first.
 tap(i,at=this.lockClock){
  const l=this.lock,now=this.lockClock;if(!l)return false;if(!(at>=now-LAG&&at<=now))at=now;
  if(at<LOCK_OPEN||l.marks[i]>=0)return false;
  const off=at-BEAT,near=Math.abs(off),mark=near<=PERFECT?2:near<=GOOD?1:0;
  l.marks[i]=mark;l.offs[i]=off;this.emit('lock-tap',{i,mark,off});return true;
 }
 // Who wins the clash as it stands. Of two good taps the closer one; two perfect ones are even, so a perfect tap never loses.
 ahead(){
  const {marks,offs}=this.lock,[p,q]=marks.map(m=>Math.max(0,m)),[d,e]=offs.map(Math.abs);
  return p!==q?p>q?0:1:p!==1||d===e?null:d<e?0:1;
 }
 lockLead(){const w=this.lock?this.ahead():null;return w===null?0:w?-1:1;}
 stepLock(dt){
  const l=this.lock,was=this.lockClock;l.t-=dt;l.angle+=dt*2.4;const now=this.lockClock;
  const ease=exp(-dt*1.2);l.x*=ease;l.z*=ease;
  if(was<BEAT&&now>=BEAT)this.emit('beat',{x:l.x,z:l.z});
  this.blades.forEach((b,i)=>{
   const side=i?1:-1;b.x=l.x+cos(l.angle)*.66*side;b.z=l.z+sin(l.angle)*.66*side;b.vx=b.vz=0;
   b.angle+=dt*(8+b.spin*.075)*b.cfg.spin;
   if(was<l.plan[i]&&now>=l.plan[i])this.tap(i);
  });
  if(l.t>0)return;
  const winner=this.ahead(),at={x:l.x,z:l.z},amount=winner===null?0:LOCK_HIT[l.marks[winner]];
  this.lock=null;this.lockCD=NEXT_CLASH;this.contact=.3;
  this.blades.forEach((b,i)=>{this.push(i,at,winner===null?6:winner===i?2.5:12);b.recoil=.7;if(winner===i||winner===null)b.thrown=0;});
  if(winner!==null){const w=this.blades[winner];w.stats.locks++;w.energy=clamp(w.energy+15,0,100);this.damage(1-winner,amount,winner,'lock');}
  this.emit('lock-end',{winner,x:at.x,z:at.z,marks:l.marks,amount});
 }
 step(dt=STEP) {
  if(this.state!=='playing')return;
  this.time+=dt;this.contact=Math.max(0,this.contact-dt);
  if(this.cue&&this.time>30)this.time=30;   // a lesson takes as long as it takes
  if(this.time>=FINAL&&this.time-dt<FINAL)this.emit('finalspin');
  if(this.time>FINAL)this.radius=Math.max(3.4,this.baseRadius-(this.time-FINAL)*.12);
  for(const b of this.blades){b.px=b.x;b.pz=b.z;b.prevAngle=b.angle;}
  if(this.lock)this.stepLock(dt);
  else{
   this.lockCD=Math.max(0,this.lockCD-dt);
   this.blades.forEach((b,i)=>{
    const pending=b.specialTime>0&&!b.specialHit?b.specialType:'';
    for(const k of TIMERS)b[k]=Math.max(0,b[k]-dt);
    if(this.above(i))b.high=HIGH_HOLD;
    if(b.specialTime<=0){if(pending==='rush')this.emit('rush-miss',{i});else RULES[pending]?.end?.(this,i,b,this.blades[1-i]);}
    else if(pending)RULES[pending]?.tick?.(this,i,b,this.blades[1-i],dt);
    b.angle+=dt*(8+Math.max(0,b.spin)*.075)*b.cfg.spin;
    b.energy=clamp(b.energy+dt*(6.4+(this.arena==='cyber'&&hypot(b.x,b.z)<1.4?1.8:0)),0,100);
    b.burst=Math.max(0,b.burst-dt*2.5);
    wear(b,b.role.decay*WEAR*dt*(this.time>FINAL+3?1.9:1));
    if(this.auto(i))this.ai(i,dt);
    this.move(b,i,dt);
   });
   this.collide();
  }
  if(this.practice){this.blades.forEach((b,i)=>{b.spin=Math.max(this.cue==='gate'&&i?10:25,b.spin);});if(!this.blades[1].out)return;}
  this.judge();
 }
 judge(){
  const [a,b]=this.blades,out=this.blades.map(x=>x.spin<=0||x.out);
  if(!out.some(Boolean)&&this.time<TIME_UP)return;
  this.state='over';this.lock=null;
  this.winner=out[0]&&out[1]?null:out[0]?1:out[1]?0:Math.abs(a.spin-b.spin)<.5?null:a.spin>b.spin?0:1;
  this.finishKind=this.blades.some(x=>x.out)?'over':this.blades.some(x=>x.finishBurst)?'burst':!out.some(Boolean)?'time':'spin';
  this.reason={over:'Over finish',burst:'Burst finish',time:'Spin remaining',spin:'Spin finish'}[this.finishKind];
  this.emit('finish',{winner:this.winner,loser:this.winner===null?null:1-this.winner,kind:this.finishKind});
 }
}
