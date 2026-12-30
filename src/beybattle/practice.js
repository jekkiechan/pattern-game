// Hands-on practice: one move at a time in the real arena, with the real buttons.
// The coach sets up each moment, slows time until the player taps, cheers, or
// quietly tries again. It only feeds the simulation less time, never other rules.
import {ICONS,HAND,lesson} from '../../js/lessons.js';
import {BEAT,GOOD,LEDGE} from './engine.js';

const MOVES={
 launch:{ask:'Tap in the blue!',cheer:'Perfect launch!',at:'#launch-button'},
 dash:{ready:'Get ready…',ask:'Tap Dash!',cheer:'Smash!',miss:'So close! Tap Dash again.',at:'#dash-button',action:'dash',wins:['clash'],settle:1.1},
 guard:{ready:'Wait for it…',ask:'Now! Guard!',cheer:'Perfect guard!',miss:'Oops! Try that again.',at:'#guard-button',action:'guard',wins:['perfect'],settle:.9},
 counter:{ready:'Dash is gold!',ask:'Now hit back!',cheer:'Counter strike!',miss:'Almost! One more time.',at:'#dash-button',action:'dash',wins:['counter'],settle:.7},
 special:{ready:'Fill the bar…',ask:'Full! Unleash it!',cheer:'Awesome power!',at:'#special-button',action:'special',settle:.2},
 clash:{ready:'Here they come…',ask:'Now! Tap!',again:'Now you do it!',cheer:'You won the clash!',miss:'So close! Once more.',at:'#clash-button',wins:['lock-end'],settle:1},
 gate:{ready:'Rival is weak…',ask:'Smash them out!',cheer:'Knock-out!',miss:'So close! Again!',at:'#dash-button',action:'dash',wins:['finish'],settle:1.3},
 steer:{ready:'Hold the arena',ask:'Hold here!',cheer:'You can steer!',settle:.4},
 climb:{ready:'Rival is down low…',ask:'Climb up here!',cheer:'High ground!',settle:.4},
 dive:{ready:'You are above them!',ask:'Dash down!',cheer:'Downhill smash!',miss:'So close! Again!',at:'#dash-button',action:'dash',wins:['downhill'],settle:.5},
 flick:{ready:'Now flick!',ask:'Flick at your rival!',cheer:'Flick dash!',miss:'Flick faster!',action:'dash',wins:['clash'],settle:.8},
};
export const PATH=['launch','dash','guard','counter','special','clash','gate'];
// A single lesson can need more than one move.
const SINGLE={counter:['guard','counter'],steer:['steer','flick'],hill:['climb','dive'],goal:PATH};
const ASK_PACE=.05;   // slow enough to read, fast enough to feel alive

export class Practice{
 constructor(battle,{display,cheer,sound,done}){
  this.battle=battle;this.display=display;this.onCheer=cheer;this.sound=sound;this.onDone=done;
  const q=s=>battle.querySelector(s);this.root=q('#coach');this.pips=q('#coach-progress');this.title=q('#coach-title');this.bar=q('#coach-bar');this.hand=q('#coach-hand');this.spot=q('#coach-spot');this.dot=q('#coach-dot');
  this.hand.innerHTML=`<i></i><img src="${HAND}" width="96" height="120" alt="">`;this.on=false;this.moves=PATH;this.index=0;
 }
 // `from` is a lesson id; without one the whole path runs, ending in a knock-out.
 begin(match,from){
  this.match=match;this.single=!!from&&from!=='goal';this.moves=this.single?SINGLE[from]||[from]:PATH;this.lesson=from||'goal';
  this.index=0;this.tries=0;this.on=true;this.root.hidden=false;this.battle.classList.remove('coach-finished');this.phase('wait');
  if(this.id==='launch')this.enter();   // later moves start once the blades have landed
 }
 stop(){if(!this.on)return;this.on=false;this.root.hidden=true;this.aim(null);this.battle.removeAttribute('data-move');this.battle.classList.remove('coach-asking','coach-finished');}
 get id(){return this.moves[this.index];}
 get move(){return MOVES[this.id];}
 // Lessons done by holding a spot in the arena.
 get steers(){return this.id==='steer'||this.id==='climb';}
 // The launch panel is only used when launching is the lesson.
 get skipsLaunch(){return this.on&&this.id!=='launch';}

 // --- phases: ready (setting the scene), ask (waiting for the tap), act, cheer
 enter(){
  this.tries=0;this.shown=false;this.battle.dataset.move=this.id;
  this.pips.innerHTML=this.moves.map((id,i)=>`<li class="${i<this.index?'done':i===this.index?'now':''}">${ICONS[{flick:'dash',climb:'hill',dive:'dash'}[id]??id]||ICONS.dash}<span class="sr-only">${lesson(id)?.name||{flick:'Flick',climb:'Climb',dive:'Dash down'}[id]}${i<this.index?', done':i===this.index?', now':''}</span></li>`).join('');
  this.setup();
 }
 phase(name,words=''){
  this.state=name;this.t=0;this.battle.classList.toggle('coach-asking',name==='ask');this.battle.dataset.phase=name;
  if(this.title.textContent!==words)this.title.textContent=words;
  this.title.classList.remove('pop');void this.title.offsetWidth;this.title.classList.add('pop');
 }
 setup(retry=''){
  const {match,id}=this,[me,foe]=match.blades;this.battle.querySelector('#battle-announcement').textContent='';this.fired=false;this.charged=false;this.miss=!!retry;
  if(id==='launch')return this.phase('ask',retry||this.move.ask);
  if(match.state==='playing'){
   me.spin=Math.max(me.spin,72);foe.spin=Math.max(foe.spin,72);me.dashCD=me.guardCD=0;me.steer=null;
   if(id==='special')me.energy=Math.min(me.energy,45);
   match.drill(['counter','gate','climb','dive'].includes(id)?id:'apart');
  }
  this.phase('ready',retry||this.move.ready);
 }
 ask(){this.phase('ask',this.move.ask);this.sound.play('select');}
 // Which taps count right now. A tap that comes too early only gets a hint.
 allows(type){
  if(!this.on||this.id==='launch')return true;
  if(type==='clash')return this.state==='ask'||this.state==='act';   // a tap that came too soon does not spoil the go
  if(this.state==='ask'&&this.move.action===type)return true;
  if(this.steers)return false;
  if(this.state==='ready'&&this.move.action===type&&this.t>.25){this.title.classList.remove('pop');void this.title.offsetWidth;this.title.classList.add('pop');}
  return false;
 }
 // Stopping outside the blue asks again; the third try always counts.
 launched(quality,auto){
  if(!this.on||this.id!=='launch')return true;
  this.clean=!auto&&quality>=.8;if(auto||this.clean||++this.tries>2)return true;
  this.sound.play('select');this.setup('Almost! Try again.');return false;
 }
 event(e){
  if(!this.on)return;const mine=(e.i??0)===0;
  if(e.type==='launch'&&this.id==='launch')return this.success();
  if(this.state==='ask'&&mine&&(e.type===this.move.action||this.id==='clash'&&e.type==='lock-tap')){this.fired=true;this.phase('act');return;}
  if(this.id==='guard'&&this.state==='ask'&&e.type==='clash')return this.retry();   // the rush got through
  if(!this.move.wins?.includes(e.type))return;
  if(e.type==='lock-end'){if(e.winner!==0)return this.retry();if(this.shown)return this.success();this.shown=true;return this.setup(this.move.again);}
  if(e.type==='finish')return this.success();
  if(e.type==='clash'){if(this.state==='act'&&this.fired)this.success();return;}
  if(mine&&this.fired)this.success();
 }
 success(){
  if(this.state==='cheer')return;
  this.phase('cheer');this.onCheer(this.id==='launch'&&!this.clean?'Let it rip!':this.move.cheer);
  this.pips.children[this.index]?.classList.replace('now','done');
 }
 retry(){this.tries++;this.setup(this.move.miss);}
 next(){
  if(this.index+1<this.moves.length){this.index++;return this.enter();}
  this.phase('done');this.battle.classList.add('coach-finished');this.onDone();
 }
 skip(){
  if(!this.on||this.state==='done')return;
  const l=this.match.lock;if(l){this.fired=this.shown=true;this.phase('act');l.marks=[2,0];l.t=.01;}else this.next();
 }

 // A clash is won twice: once with the rings held still as they meet, then on the player's own timing. A miss brings the help back.
 get alone(){return this.id==='clash'&&this.shown&&!this.tries;}
 // How fast the match runs right now. Waiting for a tap nearly stops time, and
 // after a miss it stops completely.
 get pace(){
  if(!this.on)return 1;
  if(this.state==='done')return 0;
  if(this.state==='cheer')return this.id==='guard'?.35:1;
  if(this.id==='clash'&&this.match.lock&&(this.state!=='ask'||this.alone))return .6;   // the ring closes slowly
  if(this.state!=='ask'||this.id==='launch'||this.steers)return 1;
  return this.tries||this.id==='clash'?0:ASK_PACE;
 }
 update(raw){
  if(!this.on)return;this.t+=raw;
  if(this.state==='wait'){if(this.match.time>.6)this.enter();return;}
  const {match,id,t}=this,[me,foe]=match.blades,gap=Math.hypot(me.x-foe.x,me.z-foe.z);
  if(match.state==='playing')this.watch(raw,me,foe,gap,t,id);
  if(this.state==='cheer'&&t>(id==='gate'?3:id==='guard'?.9:1.25)){if(this.id==='gate'&&!this.single)this.stop();else this.next();}
  this.point(me,foe);
 }
 watch(raw,me,foe,gap,t,id){
  const m=this.match,settle=this.move.settle+(this.miss?.7:0);
  if(this.state==='ready'){
   if(id==='special'){me.energy=Math.min(100,me.energy+raw*70);if(me.energy>=100&&t>settle)this.ask();}
   else if(id==='guard'){
    if(!this.charged&&t>settle)this.charged=m.drill('rush');
    // Ask while the rush still has a moment to travel: any tap now is a perfect guard.
    else if(this.charged&&foe.rush>0&&gap<2.7)this.ask();
    else if(this.charged&&t>settle+2.4)this.retry();
   }else if(id==='clash'){if(m.lock){if(m.lockClock>=BEAT-(this.alone?GOOD:.03))this.ask();}else if(!this.charged&&t>settle)this.charged=m.drill('clash');else if(this.charged&&t>settle+1.6)this.setup();}
   else if(t>settle){if(this.steers)this.target=id==='climb'?LEDGE:{x:me.x<0?1.6:-1.6,z:2.3};this.ask();}
  }else if(this.state==='ask'){
   if(id==='guard'&&foe.rush<=0)this.retry();
   if(id==='counter'&&me.counterReady<=.2)me.counterReady=1.8;   // the window waits for a slow finger
   if(this.steers&&me.steer&&Math.hypot(me.x-this.target.x,me.z-this.target.z)<1.15)this.success();
  }else if(this.state==='act'){
   if(id==='special'){if(t>2.4)this.success();}
   else if(id!=='clash'&&t>1.6)this.retry();
  }
 }

 // The words sit under the scoreboard. On a short wide screen the pips fit between its cards.
 // Returns the area the HUD covers, for the camera.
 layout(){
  const box=this.battle.getBoundingClientRect(),rect=s=>this.battle.querySelector(s).getBoundingClientRect(),board=rect('#scoreboard'),left=rect('#player-card').right,right=rect('#opponent-card').left,side=innerHeight<541&&innerWidth>innerHeight&&right-left>230;
  this.bar.classList.toggle('beside',side);
  Object.assign(this.bar.style,side?{top:board.top-box.top+'px',left:left-box.left-60+'px',width:right-left+120+'px',gridTemplateRows:board.height+'px auto'}:{top:board.bottom-box.top+6+'px',left:'',width:''});this.aimed='';
  return {bottom:side?board.bottom:this.bar.getBoundingClientRect().bottom};
 }
 // --- the pointing hand, spotlight and steering dot follow the real controls
 point(me,foe){
  const steer=this.steers,flick=this.id==='flick',waiting=this.state==='ask'||this.state==='ready'&&!['clash','steer','climb','flick'].includes(this.id);
  if(!waiting||this.t<.05)return this.aim(null);
  if(steer||flick){
   const view=this.display.canvas.getBoundingClientRect(),at=p=>{const s=this.display.project(p.x,p.z,.1);return {x:view.left+s.x,y:view.top+s.y};};
   const a=at(steer?this.target:me),b=at(foe);
   return this.aim({left:a.x-38,top:a.y-38,width:76,height:76},steer?null:{x:(b.x-a.x)*.8,y:(b.y-a.y)*.8});
  }
  const el=this.battle.querySelector(this.move.at),r=el?.offsetParent?el.getBoundingClientRect():null;
  // Launching is about the moving marker too, so the light covers the whole panel.
  this.aim(r,null,r&&this.id==='launch'?el.closest('.launch-panel').getBoundingClientRect():r);
 }
 aim(r,swipe,lit=r){
  const ask=this.state==='ask',arena=this.steers||this.id==='flick',on=!!r&&r.width>0;
  this.hand.hidden=!on||!ask;this.spot.hidden=!on||arena;this.dot.hidden=!on||!arena||this.id==='flick';if(!on)return;
  const box=this.root.getBoundingClientRect(),x=r.left-box.left,y=r.top-box.top,key=[x,y,r.width,r.height,lit.top,lit.height,swipe?.x,swipe?.y].map(n=>Math.round(n||0)).join();
  if(key===this.aimed)return;this.aimed=key;
  const pad=lit===r?6:0;Object.assign(this.spot.style,{transform:`translate(${lit.left-box.left-pad}px,${lit.top-box.top-pad}px)`,width:lit.width+pad*2+'px',height:lit.height+pad*2+'px'});
  this.dot.style.transform=`translate(${x+r.width/2}px,${y+r.height/2}px)`;
  // The action buttons sit at the bottom edge, so the hand reaches down to them from
  // above, clear of the name, and mirrors itself where the screen ends.
  const above=!arena&&this.id!=='launch',flip=!arena&&x+r.width*.75+90>box.width;
  this.hand.style.transform=`translate(${x+r.width*(arena?.5:flip?.25:.75)}px,${y+r.height*(arena?.5:above?.16:.5)}px)${above?` scale(${flip?-1:1},-1) rotate(-14deg)`:flip?' scaleX(-1)':''}`;
  this.hand.classList.toggle('swipe',!!swipe);if(swipe){this.hand.style.setProperty('--dx',swipe.x+'px');this.hand.style.setProperty('--dy',swipe.y+'px');}
  this.hand.classList.toggle('press',arena&&!swipe);
 }
}
