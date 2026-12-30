import assert from 'node:assert/strict';
import {Match,STEP,BEAT,rng} from '../src/beybattle/engine.js';
import {answer} from '../src/beybattle/signature-rules.js';

// Compare visible-input policies against the same final rival and seed set. 400 battles each: with 80, luck alone moves
// the result by about nine wins.
// A deliberate block/counter should beat blindly pressing every available move.
const results={};
for(const policy of ['idle','mash','timed']){
 const result=results[policy]={wins:0,perfects:0,counters:0};
 for(let seed=1;seed<=400;seed++){
  const match=new Match(0,31,{seed,difficulty:'master'});match.launch(.5);const luck=rng(seed);let tapAt=null;
  while(match.state==='playing'){
   const [player,rival]=match.blades,distance=Math.hypot(player.x-rival.x,player.z-rival.z);
   // In a clash the timed player taps once, near the beat; the masher hammers, which is too soon.
   if(!match.lock)tapAt=null;else if(policy==='mash')match.tap(0);else if(policy==='timed'){tapAt??=BEAT+(luck()+luck()-1)*.16;if(match.lockClock>=tapAt)match.tap(0);}
   if(policy==='timed'){
    // Reading includes his special move: stay on the gold tiles as the warning says, and use the button when it lights.
    const said=answer(match,0),learning=!!said&&!said.now;player.steer=learning?rival.tiles.at(-1):null;if(said?.now&&said.button==='guard')match.guard(0);
    if(rival.rush>.01&&distance<3.2)match.guard(0);
    if(player.counterReady>0||rival.warning<=0&&rival.rush<=0&&rival.guard<=0)match.dash(0);
    if(player.energy>=100&&player.spin<82&&rival.guard<=0)match.special(0);
   }else if(policy==='mash'){match.guard(0);match.dash(0);match.special(0);}
   match.step(STEP);
  }
  if(match.winner===0)result.wins++;
  result.perfects+=match.blades[0].stats.perfects;result.counters+=match.blades[0].stats.counters;
 }
}
assert(results.timed.wins>=results.mash.wins+75,'reading rushes must reward skill more than repeating every action');
assert(results.timed.wins>results.idle.wins+150,'the player’s choices must change the battle outcome');
assert(results.timed.counters>=200,'earned counter-dashes must connect often enough to feel useful');
console.log('Tactics checks passed (400 fixed-seed attempts each):',JSON.stringify(results));
