// Continuous beds: the whirr of the two spinning tops and the arena crowd.
import {Tape,clamp,glide,hit,mix,path,swell} from './audio-synth.js';

// Vowel formants [Hz, gain, q]: ah, oh, eh, oo.
const VOWELS=[[[730,1,6],[1150,.7,8],[2500,.25,9]],[[560,1,6],[880,.7,8],[2450,.2,9]],[[420,1,6],[1900,.45,9],[2650,.25,9]],[[340,1,7],[760,.5,8],[2300,.12,9]]];
const TURNS=36;// revolutions in the one-second whirr loop, so every harmonic closes the loop exactly
const flat=()=>1;
// Crowds are built from a few synthesised voices stamped many times at different pitches; half bandwidth is plenty for them.
const people=(tape,count,part)=>Array.from({length:count},(_,i)=>{const voice=part(i);return new Tape(tape.rate,voice.time,90+i).voice(voice);});
export const BEDS={
 // Three-bladed whirr: air chopped by the blades plus blade-pass harmonics with a body resonance near 600 Hz.
 whirr:rate=>{
  const t=new Tape(rate,1.25,41);t.noise({time:1.25,freq:1500,q:.8,gain:1.6,env:flat});t.loop(.25);
  const d=t.data,w=Math.PI*2*TURNS/d.length;for(let i=0;i<d.length;i++)d[i]*=.35+.65*(.5+.5*Math.sin(3*w*i))**2*(.8+.2*Math.sin(w*i));
  for(let k=1;k<=54;k++){
   const blade=k%3===0?1:k<9?.16:0,freq=k*TURNS,amp=.5*blade*(1/(1+((freq-600)/420)**2)+.35/(1+(freq/160)**2));if(!amp)continue;
   const c=2*Math.cos(k*w),phase=t.random()*Math.PI*2;let y1=Math.sin(phase-k*w),y2=Math.sin(phase-2*k*w);for(let i=0;i<d.length;i++){const y=c*y1-y2;y2=y1;y1=y;d[i]+=amp*y;}
  }
  return t.finish(.8);},
 crowd:rate=>{
  const t=new Tape(rate/2,5.5,42),{random}=t;
  const voices=people(t,10,()=>({time:mix(.4,1.1,random()),freq:path([0,250],[.5,250*mix(.85,1.25,random())],[1,220]),formants:VOWELS[Math.floor(random()*4)],breath:.5,jitter:.05,env:swell(.35,1)}));
  for(let i=0;i<70;i++)t.stamp(voices[i%10],{at:random()*5,gain:mix(.25,1,random()**2),rate:mix(.72,1.5,random())});
  t.noise({time:5.5,freq:900,q:.5,gain:.5,env:flat});t.noise({time:5.5,freq:2400,q:.7,gain:.14,env:flat});return t.loop(.7).finish(.8);},
 cheer:rate=>{
  const t=new Tape(rate/2,2.8,43),{random}=t,env=path([0,0],[.2,1],[.6,.8],[1,0]);
  const voices=people(t,9,i=>({time:mix(1.1,1.8,random()),freq:path([0,270],[.3,mix(400,470,random())],[.7,mix(380,440,random())],[1,290]),formants:VOWELS[i%3?0:3],breath:.45,jitter:.05,env}));
  for(let i=0;i<64;i++)t.stamp(voices[i%9],{at:random()**1.5*.8,gain:mix(.4,1,random()),rate:mix(.7,1.4,random())});
  for(let i=0;i<5;i++)t.tone({at:.2+random()*1.1,time:.5,freq:path([0,1500+random()*500],[.4,2600],[1,2100]),gain:.35,env:swell(.4,1)});// finger whistles
  for(let i=0;i<150;i++)t.noise({at:.25+random()*2.2,time:.018,freq:mix(900,2100,random()),q:1.2,gain:.5*random(),env:hit(.05,3)});// clapping
  t.noise({time:2.75,freq:path([0,600],[.3,1500],[1,700]),q:.6,gain:1.3,env:swell(.28,1.4)});return t.finish();},
 gasp:rate=>{
  const t=new Tape(rate/2,1.1,44),{random}=t;
  const voices=people(t,6,i=>({time:.72,freq:path([0,330],[.2,405],[1,265]),formants:VOWELS[i%3?1:3],breath:.5,jitter:.04,env:path([0,0],[.12,1],[.4,.7],[1,0])}));
  for(let i=0;i<30;i++)t.stamp(voices[i%6],{at:random()*.12,gain:mix(.4,1,random()),rate:mix(.75,1.35,random())});
  t.noise({time:.5,freq:path([0,900],[1,2600]),q:1,gain:1.6,env:swell(.5,1.5)});return t.finish();},
};

export class Ambience{
 constructor(ctx,out,tape){Object.assign(this,{ctx,out,tape,tops:null,crowdBed:null});}
 bed(name,pan){
  const c=this.ctx,src=c.createBufferSource(),filter=c.createBiquadFilter(),level=c.createGain();let tail=level;
  src.buffer=this.tape(name);src.loop=true;filter.type='lowpass';filter.Q.value=.6;level.gain.value=0;src.connect(filter);filter.connect(level);
  if(pan&&c.createStereoPanner){tail=c.createStereoPanner();tail.pan.value=pan;level.connect(tail);}
  tail.connect(this.out);src.start();return{src,filter,level};
 }
 // One whirring top: a loop whose speed and brightness follow the spin, and a tremolo that deepens and slows as it starts to topple.
 top(pan){
  const c=this.ctx,top=this.bed('whirr',pan),wobble=c.createOscillator(),depth=c.createGain();
  wobble.frequency.value=5;depth.gain.value=0;wobble.connect(depth);depth.connect(top.level.gain);wobble.start();return{...top,wobble,depth};
 }
 battle({spin,speed,energy,playing}){
  if(!this.tops){if(!playing)return;this.tops=[this.top(-.35),this.top(.35)];}
  const t=this.ctx.currentTime;
  this.tops.forEach((top,i)=>{
   const s=clamp(+spin?.[i]||0),v=clamp((+speed?.[i]||0)/9),weak=(1-s)**2,level=playing&&s>.01?(.043+.043*s+.043*v)*(1+.25*clamp(+energy||0)):0;
   glide(top.src.playbackRate,(i?1.12:1)*mix(.38,1.25,s**.8)*(1+.08*v),t,.08);glide(top.filter.frequency,mix(520,3000,s)+2600*v,t,.08);glide(top.wobble.frequency,mix(7.5,2.6,weak),t,.2);
   // Each update also books a fade-out half a second ahead, so the whirr dies by itself whenever updates stop.
   for(const [param,value] of [[top.level.gain,level],[top.depth.gain,level*.75*weak]]){glide(param,value,t,.07);param.setTargetAtTime(0,t+.5,.12);}
  });
 }
 crowd(level){
  if(!this.crowdBed){if(!level)return;this.crowdBed=this.bed('crowd',0);}
  const t=this.ctx.currentTime;glide(this.crowdBed.level.gain,.42*level**1.3,t,.45);glide(this.crowdBed.filter.frequency,900+3600*level,t,.5);
 }
}
