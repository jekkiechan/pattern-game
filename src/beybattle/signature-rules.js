// The rules of the nine top-tier special moves. Each has a rule nobody else has and one clear answer:
//  pattern  every new tile the rival crosses turns gold; six, or time up, and it strikes   stay on gold, then guard
//  hole     drags the rival to the middle and snaps shut; a guard does not help            dash out late
//  dragon   three serpents hold on and drink spin for as long as the rival is in reach    dash clear
//  drive    laps the rim, stronger with every gate, then dives when he likes               guard the dive
//  orbit    five stars heal him one by one; a hit knocks one loose, a dash two             keep hitting him
//  jaws     chains the rival to him while three heads bite in turn                         dash into him
//  void     no grip for the rival, and three rocks fall where it is heading                change direction
//  thorns   every hit on him grows a thorn, then they all fly out at once                  leave him alone
//  road     nothing hurts it, and whoever touches it crashes; then it cracks wide open      keep away, then hit
// Numbers live in MOVES (roster.js), so a card always shows what these rules do.
//
// start / tick / end   when it is used, every step, and when its time runs out
// ride / avoid         where the blade itself heads, and where a computer rival that saw it coming heads
// grip                 what it does to the rival's movement      struck  the caster is hit      touch  the two blades meet
// flee                 where a player's dash goes without an aim, when the answer is to get out
// react / own          a computer's decisions against it and while using it; true means "no ordinary attack now"
import {MOVES,SPECIALS,SPECIAL_NOW} from './roster.js';
import {sin,cos,atan2,hypot} from './steady-math.js';

export const HOLE_R=2.1;         // the black hole bites inside this ring
export const HOLE_EXIT=.8;       // a dash inside the last this many seconds always outlasts the pull
const HOLE_PULL=25;
export const TILE=1.5;           // width of a lattice tile
export const REACH=3.6;          // how far the serpents stretch
const LEAD=.42;                  // rocks aim this many seconds ahead of the rival; they cannot keep up with a dash
const HOLD=14;                    // how hard they hold on
const LOOSE=.3;                  // out of reach for this long, they let go
export const LEASH=2.6;          // length of the chain
export const WIND=.55;          // a player gets this long between "guard now" and the blow
export const ROCK_R=1.4;        // what a falling rock covers
export const ROCK_FALL=.75;      // from its shadow to its landing
export const CRACKED=SPECIALS.road.duration-SPECIALS.road.shield;   // Roadblock's last seconds, when a hit goes right through
export const TURN=Math.PI/3,LAP=.78;   // a gate every sixth of the way round, this far out

// The tile under a point: hexagons in rows, found the same way as in the floor shader.
export function tileOf(x,z){
 const k=1.7320508,u=x/TILE,w=z/TILE,ax=Math.floor(u)+.5,az=(Math.floor(w/k)+.5)*k,bx=Math.floor(u-.5)+1,bz=(Math.floor((w-k/2)/k)+1)*k;
 const near=(u-ax)*(u-ax)+(w-az)*(w-az)<(u-bx)*(u-bx)+(w-bz)*(w-bz);return {x:(near?ax:bx)*TILE,z:(near?az:bz)*TILE};
}
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
// Round the bowl, away from `from`. Straight back would only end at the wall.
function away(m,b,from){
 const a=atan2(b.z,b.x),f=atan2(from.z,from.x),side=sin(a-f)>=0?1:-1,r=m.radius*.74;return {x:cos(a+side*.8)*r,z:sin(a+side*.8)*r};
}
// The falling rock that would hit blade b where it is now.
const shadowOn=(b,foe)=>foe.rocks.find(o=>o.t>0&&gap(o,b)<ROCK_R+.5);
// Roadblock while it holds: no hit, throw, pull, heat, wall or friction costs this blade any spin.
export const solid=b=>b.specialType==='road'&&b.specialTime>CRACKED;
// Seconds of it left, and what to call the state a move is in now.
export const lasting=b=>solid(b)?b.specialTime-CRACKED:b.specialTime;
export const stateOf=b=>{const now=SPECIAL_NOW[b.specialType];return now.open&&!solid(b)?{...now,...now.open}:{...now,line:now.line[0]};};
const done=b=>{b.specialTime=0;b.specialHit=true;};
const missed=(m,i,b)=>{done(b);m.emit('special-miss',{i,kind:b.specialType});};

export const RULES={
 pattern:{
  start(m,i,b,foe){b.tiles=[tileOf(foe.x,foe.z)];},
  tick(m,i,b,foe){
   if(b.count>=MOVES.pattern.times)return;
   const t=tileOf(foe.x,foe.z);if(b.tiles.some(o=>o.x===t.x&&o.z===t.z))return;
   b.tiles.push(t);b.count++;m.emit('tile',{i,n:b.count,x:t.x,z:t.z});if(b.count>=MOVES.pattern.times)b.specialTime=Math.min(b.specialTime,WIND);
  },
  end(m,i,b){if(!b.count)return missed(m,i,b);done(b);m.damage(1-i,MOVES.pattern.hit*b.count,i,'special');},
  react(m,i,b,foe,nerve){if((foe.count>=MOVES.pattern.times||foe.specialTime<WIND)&&b.random()<nerve)m.guard(i);}
 },
 hole:{
  end(m,i,b,foe){
   if(!m.inHole(1-i))return missed(m,i,b);
   done(b);foe.guard=0;m.damage(1-i,MOVES.hole.hit,i,'special');foe.vx*=.3;foe.vz*=.3;
  },
  // Circle it while it works, wide enough to leave a dash room to get out.
  ride(m,b){const a=atan2(b.z,b.x)+b.orbit*.75;return {x:cos(a)*(HOLE_R+1.8),z:sin(a)*(HOLE_R+1.8)};},
  // A dash tears loose for as long as it lasts, so one spent too early is dragged back in.
  grip(m,b,foe,dt){const r=hypot(b.x,b.z),pull=HOLE_PULL*(b.rush>0?.2:1)*Math.min(1,r/.8)*dt/(r||1);b.vx-=b.x*pull;b.vz-=b.z*pull;},
  // Straight out, or past the rival's shoulder when it stands in the way.
  flee(m,b,foe){
   if(hypot(b.x,b.z)>=HOLE_R)return null;let a=atan2(b.z,b.x);const f=atan2(foe.z-b.z,foe.x-b.x),off=atan2(sin(a-f),cos(a-f)),need=gap(b,foe)<3.4?.75:0;
   if(Math.abs(off)<need)a=f+(off>=0?need:-need);return {x:b.x+cos(a),z:b.z+sin(a)};
  },
  // Inside it, save the dash to get out. Outside, let it feed: a hit would knock the rival clear.
  react(m,i,b,foe,nerve){if(foe.specialTime<.5&&m.inHole(i)&&b.random()<nerve)m.dash(i);return true;},
  own(){return true;}
 },
 dragon:{
  ready:(b,foe)=>gap(b,foe)<REACH-.6,
  start(m,i,b){b.beat=.5;},
  tick(m,i,b,foe,dt){
   // Out of reach, they let go. Used from far away, there is a moment to close in.
   b.recoil=0;const near=gap(b,foe)<REACH;b.beat-=dt;b.caught||=near;b.wind=near?0:b.wind+dt;if(b.wind>(b.caught?LOOSE:1))return missed(m,i,b);
   if(!near||b.beat>0)return;b.beat=.7;b.count++;
   const taken=m.damage(1-i,MOVES.dragon.hit,i,'special'),before=b.spin;b.spin=Math.min(100,b.spin+taken);if(taken)m.emit('heal',{i,amount:b.spin-before,kind:'dragon'});
   if(b.count>=MOVES.dragon.times)done(b);
  },
  ride:(m,b,foe)=>foe,
  // Coiled round the rival: a bounce does not shake them off, a dash does.
  grip(m,b,foe,dt){const d=gap(b,foe);if(d<1.8||b.rush>0)return;const pull=HOLD*dt/d;b.vx+=(foe.x-b.x)*pull;b.vz+=(foe.z-b.z)*pull;},
  avoid:away,
  flee(m,b,foe){return gap(b,foe)<REACH?away(m,b,foe):null;},
  react(m,i,b,foe,nerve){if(b.wary&&b.dashCD<=0&&b.random()<nerve)m.dash(i,away(m,b,foe));return b.wary;}
 },
 orbit:{
  start(m,i,b){b.count=MOVES.orbit.times;b.beat=.65;},
  tick(m,i,b,foe,dt){
   if((b.beat-=dt)>0)return;b.beat+=.65;b.count--;
   const before=b.spin;b.spin=Math.min(100,b.spin+MOVES.orbit.heal);m.emit('heal',{i,amount:b.spin-before,kind:'orbit'});if(b.count<=0)done(b);
  },
  struck(m,i,b,value){const lost=Math.min(b.count,m.blades[1-i].rush>0?2:1);for(let k=1;k<=lost;k++){b.count--;m.emit('star-lost',{i,n:b.count,lost:k===lost?lost:0,x:b.x,z:b.z});}if(b.count<=0)done(b);return value;},
  ride:away,
  drag:.15,                      // he all but stands still under his stars, so he can be caught
  own(){return true;}
 },
 drive:{
  start(m,i,b){b.lap=b.x*b.vz-b.z*b.vx>=0?1:-1;b.turn=atan2(b.z,b.x);b.beat=0;},
  tick(m,i,b,foe,dt){
   if(b.diving){if(b.wind>0&&(b.wind-=dt)<=0)this.strike(b,foe);return;}
   const a=atan2(b.z,b.x),step=atan2(sin(a-b.turn),cos(a-b.turn))*b.lap;b.turn=a;b.beat+=step;
   while(b.beat>=TURN*(b.count+1)&&b.count<MOVES.drive.times){b.count++;m.emit('gate',{i,n:b.count,x:b.x,z:b.z});}
   if(b.count>=MOVES.drive.times)this.dive(m,i);
  },
  dive(m,i){
   const b=m.blades[i];b.diving=true;b.wind=WIND-.2;b.specialTime=1.2+b.wind;b.vx*=.15;b.vz*=.15;m.emit('dive',{i,n:b.count});
  },
  strike(b,foe){const d=gap(b,foe)||1;b.wind=0;b.rush=1.2;b.recoil=0;b.vx=(foe.x-b.x)/d*13;b.vz=(foe.z-b.z)/d*13;},
  end(m,i,b){if(b.diving)missed(m,i,b);else this.dive(m,i);},
  ride(m,b,foe){if(b.diving)return b.wind>0?{x:b.x,z:b.z}:foe;const a=atan2(b.z,b.x)+b.lap*.55,r=m.radius*LAP;return {x:cos(a)*r,z:sin(a)*r};},
  own(m,i,b,foe){if(!b.diving&&b.count>=2&&foe.guard<=0&&(foe.guardCD>1||b.random()<.12))this.dive(m,i);return true;}
 },
 jaws:{
  ready:(b,foe)=>gap(b,foe)<5,
  start(m,i,b){b.beat=.45;},
  tick(m,i,b,foe,dt){if((b.beat-=dt)>0)return;b.beat+=.85;b.count++;m.damage(1-i,MOVES.jaws.hit,i,'special');if(b.count>=MOVES.jaws.times)done(b);},
  // A taut chain: no further out, and drawn back in.
  grip(m,b,foe,dt){
   const d=gap(b,foe);if(d<=LEASH)return;const nx=(b.x-foe.x)/d,nz=(b.z-foe.z)/d,out=(b.vx-foe.vx)*nx+(b.vz-foe.vz)*nz,pull=Math.max(0,out)*Math.min(1,dt*20)+Math.min(40,(d-LEASH)*26)*dt;b.vx-=nx*pull;b.vz-=nz*pull;
  },
  snap(m,i,b){done(b);m.emit('snap',{i,x:b.x,z:b.z,n:b.count});},
  react(m,i,b,foe,nerve){if(b.dashCD<=0&&b.random()<nerve)m.dash(i);return true;}
 },
 void:{
  start(m,i,b){b.beat=.25;b.rocks=[];},
  tick(m,i,b,foe,dt){
   if((b.beat-=dt)<=0&&b.count<MOVES.void.times){
    b.beat+=.7;b.count++;const lead=foe.rush>0?0:LEAD;let x=foe.x+foe.vx*lead,z=foe.z+foe.vz*lead;const r=hypot(x,z),k=r>m.radius-.8?(m.radius-.8)/r:1;x*=k;z*=k;
    b.rocks.push({x,z,t:ROCK_FALL});m.emit('rock',{i,n:b.count,x,z});
   }
   for(const o of b.rocks){if(o.t<=0)continue;o.t-=dt;if(o.t>0)continue;
    if(gap(o,foe)<ROCK_R){m.damage(1-i,MOVES.void.hit,i,'special');m.push(1-i,o,2.5);}else m.emit('rock-miss',{i,x:o.x,z:o.z});}
   if(b.count>=MOVES.void.times&&b.rocks.every(o=>o.t<=0))done(b);
  },
  float:.45,
  avoid(m,b,foe){const o=foe.rocks.find(o=>o.t>0&&gap(o,b)<2.6);if(!o)return null;const d=gap(o,b)||1;return {x:b.x+(b.x-o.x)/d*3-b.x*.2,z:b.z+(b.z-o.z)/d*3-b.z*.2};},
  // Straight out of the shadow, bent towards the middle so that the wall is not in the way.
  flee(m,b,foe){const o=shadowOn(b,foe);if(!o)return null;const d=gap(o,b)||1,near=hypot(b.x,b.z)||1,k=hypot(b.x,b.z)>m.radius*.55?1.2:.2;return {x:b.x+(b.x-o.x)/d-b.x/near*k,z:b.z+(b.z-o.z)/d-b.z/near*k};},
  react(m,i,b,foe,nerve){const o=foe.rocks.find(o=>o.t>0&&o.t<.6&&gap(o,b)<2);if(b.wary&&o&&b.dashCD<=0&&b.random()<nerve)m.dash(i,{x:b.x-b.vz-b.x*.3,z:b.z+b.vx-b.z*.3});}
 },
 thorns:{
  struck(m,i,b,value){b.count=Math.min(MOVES.thorns.times,b.count+1);m.emit('thorn',{i,n:b.count});return value*(1-MOVES.thorns.block);},
  end(m,i,b){done(b);m.emit('thorns-out',{i,n:b.count});m.damage(1-i,MOVES.thorns.hit+MOVES.thorns.grow*b.count,i,'special');},
  avoid:away,
  react(m,i,b,foe,nerve){if(foe.specialTime<.45&&b.random()<nerve)m.guard(i);return b.wary;}
 },
 road:{
  ready:(b,foe)=>gap(b,foe)<5,
  start(m,i,b){b.thrown=0;b.recoil=0;},
  tick(m,i,b){
   // The price of it: no guard while the road is open.
   if(b.caught||solid(b))return;b.caught=true;b.guard=0;b.guardCD=Math.max(b.guardCD,CRACKED);m.emit('crack',{i,x:b.x,z:b.z});
  },
  // Driving into a wall. The third crash is the last one that hurts, but it always throws the rival back.
  touch(m,i,b){if(!solid(b))return;if(b.count<MOVES.road.times){b.count++;m.damage(1-i,MOVES.road.hit,i,'special');}m.push(1-i,b,5);},
  struck(m,i,b,value){done(b);m.emit('shatter',{i,x:b.x,z:b.z});return value*MOVES.road.open;},
  end(m,i,b){done(b);},
  ride:(m,b,foe)=>solid(b)?foe:away(m,b,foe),
  avoid:(m,b,foe)=>solid(foe)?away(m,b,foe):null,
  react(m,i,b,foe,nerve){if(solid(foe))return b.wary;if(b.dashCD<=0&&b.random()<nerve)m.dash(i);return false;},
  own(){return true;}
 }
};
// The rule at work for a blade right now, if any.
export const ruleOf=b=>b.specialTime>0?RULES[b.specialType]:undefined;
// A move that lands by touching: the plain rush, or Final Drive once it dives.
export const lunging=b=>b.specialTime>0&&!b.specialHit&&(b.specialType==='rush'||b.specialType==='drive'&&b.diving&&b.wind<=0);

// How far along the wind-up before a blow that wants a guard is, 0 to 1, or null. Every view draws it as a shape closing on the rival.
export function closing(b){
 if(b.specialTime<=0||b.specialHit)return null;const kind=b.specialType,dive=WIND-.2;
 const [left,all]=kind==='drive'?[b.diving&&b.wind>0?b.wind:9,dive]:kind==='pattern'||kind==='thorns'?[b.specialTime,WIND]:[9,WIND];return left<=all+.1?Math.max(0,Math.min(1,1-left/all)):null;
}
// What to tell the player in blade i's seat about the rival's move: a warning, a hint, the button that
// answers it, whether now is the moment, and if that means getting out (`out`). The words and the rule above must always agree.
export function answer(m,i){
 const b=m.blades[i],foe=m.blades[1-i];if(!ruleOf(foe)||foe.specialHit)return null;
 const say=(now,ready,act,button,hint)=>({now,warn:now?act:ready,button:now?button:'',out:now&&['hole','dragon','void'].includes(foe.specialType),hint});
 switch(foe.specialType){
  case 'pattern':{const last=closing(foe)!==null;return say(last,`STAY ON GOLD! \u00b7 ${foe.count} OF ${MOVES.pattern.times}`,'GUARD NOW!','guard','Every new tile you cross turns gold. Stay on the gold ones!');}
  case 'hole':return say(foe.specialTime<HOLE_EXIT&&m.inHole(i),'BLACK HOLE! \u00b7 GET READY','DASH OUT NOW!','dash','Black hole! Dash out just before it shuts.');
  case 'dragon':return say(gap(b,foe)<REACH,'KEEP AWAY!','DASH OUT NOW!','dash','They drink your spin inside the ring of fire. Dash out!');
  case 'drive':return say(foe.diving,`GATE ${foe.count} \u00b7 WATCH FOR THE DIVE`,'GUARD NOW!','guard','Every gate makes it hit harder. Guard when it turns in!');
  case 'orbit':return say(true,'','HIT THEM!','dash',`Every hit knocks a star loose, a dash knocks two. ${foe.count} left!`);
  case 'jaws':return say(true,'','DASH INTO THEM!','dash','You are chained! Dash into them to snap it.');
  case 'void':return say(!!shadowOn(b,foe),'ROCKS! \u00b7 KEEP TURNING','GET OUT OF THE SHADOW!','dash','Rocks fall where you are heading. Change direction!');
  case 'road':return say(!solid(foe),'CAN\u2019T BE HURT! \u00b7 KEEP AWAY','IT CRACKED! HIT NOW!','dash',solid(foe)?'Nothing hurts it now. Keep away until it cracks!':'It cracked wide open! Dash in before it closes.');
  case 'thorns':{const last=closing(foe)!==null;return say(last,'DON\u2019T TOUCH!','GUARD NOW!','guard','Every hit grows a thorn. Stay away, then guard!');}
 }
}
