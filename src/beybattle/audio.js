// Public sound API for the game. Owns the AudioContext lifecycle (gesture unlock, pause, hidden tab, settings) and the music clock;
// audio-mixer.js is the desk, audio-music.js the soundtrack, audio-sfx.js the effects, audio-ambience.js the tops and the crowd.
import {Mixer} from './audio-mixer.js';
import {EFFECTS} from './audio-sfx.js';
import {Player,SONGS} from './audio-music.js';
import {clamp,mix} from './audio-synth.js';

const TICK=25,HORIZON=.15;// the clock wakes every 25 ms and schedules notes 150 ms ahead
const hidden=()=>!!globalThis.document?.hidden;
const gestured=()=>globalThis.navigator?.userActivation?.hasBeenActive??true;
const safely=fn=>{try{return fn();}catch{return false;}};// sound must never break the game

export class Sound{
 constructor(enabled=true,{music=true}={}){
  Object.assign(this,{on:!!enabled,tune:!!music,context:null,mixer:null,player:null,paused:false,sceneName:'off',resumeStep:0,crowdLevel:0,waiting:null,clock:0,sleeper:0});
  const page=globalThis.document;if(!page?.addEventListener)return;
  page.addEventListener('visibilitychange',()=>this.sync());
  // Any tap or key wakes the engine, on the first visit and after a phone call or another app has interrupted it.
  for(const type of ['click','touchend','keydown'])page.addEventListener(type,()=>{if(!this.live)this.start();},{capture:true,passive:true});
 }
 get enabled(){return this.on;}
 set enabled(value){if(!!value===this.on)return;this.on=!!value;if(this.on&&gestured())this.start();this.sync();}
 get music(){return this.tune;}
 set music(value){this.tune=!!value;this.sync();}
 get live(){return this.on&&!hidden()&&this.context?.state==='running';}

 // Call from any user gesture. Creates or wakes the audio engine; a scene requested earlier begins as soon as the browser allows it.
 start(){
  if(!this.on)return false;
  return safely(()=>{
   if(!this.context){
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return false;
    const context=new Audio();this.mixer=new Mixer(context);this.context=context;context.onstatechange=()=>this.sync();this.mixer.warm();this.sync();
   }else if(!this.live)this.sync();
   return true;
  });
 }
 play(kind,opts){
  if(!this.on||!EFFECTS[kind])return;
  if(!this.live){if(!gestured()||!this.start())return;if(!this.live){this.waiting={kind,opts,until:Date.now()+400};return;}}// first tap: heard once the engine wakes
  safely(()=>{if(!this.paused||EFFECTS[kind]({power:.5,pitch:1}).ui)this.mixer.effect(kind,opts||{});});
 }
 scene(name){
  if(name===this.sceneName||name!=='off'&&!SONGS[name])return;
  this.sceneName=name;this.resumeStep=0;if(/menu|story|off/.test(name))this.crowd(0);// nobody is in the stands outside the arena
  if(!this.context&&gestured())this.start();else this.sync();
 }
 // Called about twelve times a second during a battle: drives the two whirring tops and how much of the arrangement plays.
 battle(state){
  if(!state||!this.live||this.paused)return;
  safely(()=>{if(!state.playing)this.mixer.finish();this.mixer.beds.battle(state);if(this.player)this.player.energy=mix(this.player.energy,clamp(state.energy??.5),.12);});
 }
 crowd(level){this.crowdLevel=clamp(+level||0);if(this.live)safely(()=>this.mixer.beds.crowd(this.crowdLevel));}
 pause(value){if(!!value===this.paused)return;this.paused=!!value;if(this.context)safely(()=>this.mixer.freeze(this.paused));this.sync();}

 // Brings the engine in line with the current settings. Every state change ends here, so no combination can leave music running.
 sync(){
  const c=this.context;if(!c)return;
  safely(()=>{
   const awake=this.on&&!hidden();this.mixer.mute(!awake);clearTimeout(this.sleeper);
   if(!awake)this.sleeper=setTimeout(()=>safely(()=>c.suspend()),150);// after the fade
   else if(c.state!=='running')Promise.resolve(c.resume()).catch(()=>{});// refused until a gesture; the state change calls back here
   this.conduct(this.live&&this.tune&&!this.paused&&SONGS[this.sceneName]?this.sceneName:null);
   if(!this.live)return;
   this.mixer.beds.crowd(this.crowdLevel);
   const first=this.waiting;this.waiting=null;if(first&&Date.now()<first.until)this.play(first.kind,first.opts);
  });
 }
 // Cross-fades to the wanted song or to silence. Battle and final trade places on the beat; interrupted songs resume at their bar.
 conduct(wanted){
  const old=this.player,now=this.context.currentTime;let at=now+.06;if(old?old.name===wanted:!wanted)return;
  clearInterval(this.clock);this.player=null;
  if(old&&old.name===this.sceneName){this.resumeStep=old.step-old.step%16;old.stop(now,.1);}
  else if(old){
   const fade=.3+(SONGS[this.sceneName]?.fade??.2);if(old.name==='battle'&&wanted==='final')at=Math.max(at,old.beat());
   old.pump(at+fade,now);old.stop(at,fade);
  }
  if(!wanted)return;
  this.mixer.keyRate=2**((SONGS[wanted].key||0)/12);const player=this.player=new Player(this.mixer,wanted,at,this.resumeStep);if(old)player.energy=old.energy;
  const tick=()=>safely(()=>player.pump(this.context.currentTime+HORIZON,this.context.currentTime));tick();this.clock=setInterval(tick,TICK);
 }
}
