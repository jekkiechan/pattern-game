// The mixing desk: buses, arena reverb, ducking, output limiting, tape cache and the effect voices. Works on any BaseAudioContext,
// so checks can render it through an OfflineAudioContext.
import {CEILING_RANGE,arenaImpulse,ceilingCurve,clamp,glide} from './audio-synth.js';
import {EFFECTS,TAPES} from './audio-sfx.js';
import {INSTRUMENTS} from './audio-music.js';
import {Ambience,BEDS} from './audio-ambience.js';

const LIBRARY={...TAPES,...BEDS,...INSTRUMENTS};
const MAX_LAYERS=24;// simultaneous effect sources
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;

export class Mixer{
 constructor(ctx){
  Object.assign(this,{ctx,rate:Math.min(48000,ctx.sampleRate),buffers:{},voices:[],last:{},keyRate:1,queue:[],ducked:{depth:0,until:0},stats:{peak:0,stolen:0}});
  const gain=(value,target)=>{const node=ctx.createGain();node.gain.value=value;node.connect(target);return node;};
  // music, world (sfx + ambience), ui and reverb -> master -> rumble filter -> compressor -> soft ceiling -> on/off switch
  this.output=gain(1,ctx.destination);
  const ceiling=ctx.createWaveShaper();ceiling.curve=ceilingCurve();ceiling.connect(this.output);
  const glue=ctx.createDynamicsCompressor();for(const [key,value] of Object.entries({threshold:-13,knee:8,ratio:4,attack:.004,release:.16}))glue[key].value=value;
  glue.connect(gain(1/CEILING_RANGE,ceiling));
  const rumble=ctx.createBiquadFilter();rumble.type='highpass';rumble.frequency.value=38;rumble.Q.value=.6;rumble.connect(glue);
  this.master=gain(.52,rumble);this.music=gain(1,this.master);this.ui=gain(1,this.master);
  this.world=gain(1,this.master);this.sfx=gain(1,this.world);this.ambience=gain(1,this.world);
  const room=ctx.createConvolver(),sides=arenaImpulse(ctx.sampleRate),impulse=ctx.createBuffer(2,sides[0].length,ctx.sampleRate);
  sides.forEach((side,i)=>impulse.getChannelData(i).set(side));room.normalize=false;room.buffer=impulse;room.connect(gain(.55,this.master));this.reverb=gain(1,room);
  this.tape=name=>this.buffer(name);this.beds=new Ambience(ctx,this.ambience,this.tape);
 }

 // ---- Tapes ----
 buffer(name){
  if(!this.buffers[name]){const tape=LIBRARY[name](this.rate),buffer=this.ctx.createBuffer(1,tape.data.length,tape.rate);buffer.getChannelData(0).set(tape.data);this.buffers[name]=buffer;}
  return this.buffers[name];
 }
 // Synthesises the remaining tapes one at a time while the browser is idle, so the first clash never stutters.
 warm(){
  const queue=this.queue=Object.keys(LIBRARY),later=globalThis.requestIdleCallback?fn=>requestIdleCallback(fn,{timeout:150}):fn=>setTimeout(fn,30);
  const next=()=>{const name=queue.shift();if(!name)return;this.buffer(name);later(next);};later(next);
 }
 // A fight waits for its launch: what is still missing is made now. On a slow phone it used to come in the middle of the round.
 finish(){for(const name of this.queue.splice(0))this.buffer(name);}

 // ---- Effects ----
 // Plays a recipe from EFFECTS at time `t`. A voice is one effect: several tape layers sharing a gain and a pan.
 effect(kind,opts={},t=this.ctx.currentTime){
  const recipe=EFFECTS[kind];if(!recipe)return false;
  const power=clamp(finite(opts.power,.5)),pan=clamp(finite(opts.pan,0),-1,1),pitch=clamp(finite(opts.pitch,1),.5,2);
  const {gap,duck=0,ui=false,bus=ui?'ui':'sfx',layers}=recipe({power,pitch,n:clamp(finite(opts.n,0),0,8)}),parts=layers.filter(Boolean);
  if(t-(this.last[kind]??-9)<gap)return false;
  this.last[kind]=t;this.makeRoom(parts.length,t);
  const c=this.ctx,out=c.createGain(),voice={out,nodes:[out],sources:[],start:t,length:.1,level:0};let tail=out;
  if(c.createStereoPanner){tail=c.createStereoPanner();tail.pan.value=pan*.75;out.connect(tail);voice.nodes.push(tail);}
  tail.connect(this[bus]);for(const part of parts)this.layer(voice,part,t);
  let open=voice.sources.length;
  const ended=()=>{if(--open)return;for(const node of voice.nodes)node.disconnect();const i=this.voices.indexOf(voice);if(i>=0)this.voices.splice(i,1);};
  for(const source of voice.sources)source.onended=ended;
  this.voices.push(voice);this.stats.peak=Math.max(this.stats.peak,this.layers());
  if(duck)this.duck(duck,t,Math.max(...parts.map(part=>part.at||0)));
  return true;
 }
 // tape -> optional low-pass -> level -> voice (plus a reverb send).
 layer(voice,{tape,at=0,gain=1,rate=1,lp=0,decay=0,send=0,key=0},t){
  const c=this.ctx,src=c.createBufferSource(),level=c.createGain(),begin=t+at,speed=rate*(key?this.keyRate:1);let head=src;
  src.buffer=this.buffer(tape);src.playbackRate.value=speed;level.gain.setValueAtTime(gain,t);let end=begin+src.buffer.duration/speed;
  if(lp){head=c.createBiquadFilter();head.type='lowpass';head.frequency.value=Math.min(lp,18000);head.Q.value=.4;src.connect(head);voice.nodes.push(head);}
  if(decay){level.gain.setTargetAtTime(0,begin+decay*.12,decay*.22);end=Math.min(end,begin+decay*1.5);}
  head.connect(level);level.connect(voice.out);
  if(send){const wet=c.createGain();wet.gain.value=send;level.connect(wet);wet.connect(this.reverb);voice.nodes.push(wet);}
  src.start(begin);src.stop(end);voice.sources.push(src);voice.nodes.push(src,level);voice.length=Math.max(voice.length,end-t);voice.level=Math.max(voice.level,gain);
 }
 layers(){return this.voices.reduce((n,voice)=>n+voice.sources.length,0);}
 // Steals the voice that is quietest now (loudness faded by age), which is almost always an old tail.
 makeRoom(count,t){
  const loudness=voice=>voice.level*Math.max(0,1-(t-voice.start)/voice.length)**2;
  while(this.voices.length&&this.layers()+count>MAX_LAYERS){this.cut(this.voices.reduce((a,b)=>loudness(b)<loudness(a)?b:a),t);this.stats.stolen++;}
 }
 cut(voice,t){
  voice.out.gain.setTargetAtTime(0,t,.006);for(const source of voice.sources)try{source.stop(t+.045);}catch{/* already finished */}
  this.voices.splice(this.voices.indexOf(voice),1);
 }

 // ---- Mix moves ----
 // Dips the music under a big hit, then lets it swell back. A smaller hit never lifts a deeper dip early.
 duck(depth,t,hold=0){
  if(t<this.ducked.until&&depth<this.ducked.depth)return;
  this.ducked={depth,until:t+hold+.1+depth*.25};glide(this.music.gain,1-depth,t,.014);this.music.gain.setTargetAtTime(1,this.ducked.until,.2);
 }
 // Pausing cuts the battle's sounds but leaves the interface bus alive.
 freeze(paused){const t=this.ctx.currentTime;glide(this.world.gain,paused?0:1,t,.02);if(paused)for(const voice of [...this.voices])this.cut(voice,t+.05);}
 mute(silent){glide(this.output.gain,silent?0:1,this.ctx.currentTime,.004);}
}
