// Procedural DSP toolkit. Sounds are computed once into sample arrays ("tapes") and then replayed as cheap buffer sources, so a phone
// pays for the heavy synthesis (modal metal, formant voices, distorted strings) a single time.
const TAU=Math.PI*2;
const BLOCK=32;// envelopes and filter sweeps are evaluated once per 32 samples and interpolated
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const mix=(a,b,u)=>a+(b-a)*u;
export const midi=note=>440*2**((note-69)/12);
// Click-free parameter change: replaces whatever was planned from `t` on, easing from the current value.
export function glide(param,value,t,tau){param.cancelScheduledValues(t);param.setTargetAtTime(value,t,tau);}
const curve=v=>typeof v==='function'?v:()=>v;

// Small seeded generator (mulberry32): every tape sounds the same on every visit.
export function rng(seed=1){
 let s=seed>>>0;
 return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
}

// Envelope shapes over u=0..1.
export const hit=(attack=.01,power=3)=>u=>u<attack?u/attack:((1-u)/(1-attack))**power;
export const swell=(peak=.7,power=2)=>u=>u<peak?(u/peak)**power:(1-u)/(1-peak);
// Piecewise-linear contour [[u,value],...] for pitch, filter and formant movement.
export const path=(...points)=>u=>{
 let i=1;while(i<points.length-1&&u>points[i][0])i++;
 const a=points[i-1],b=points[i];return mix(a[1],b[1],clamp((u-a[0])/(b[0]-a[0])));
};

// Topology-preserving state-variable filter: stable under fast sweeps. `band` has unity gain at its centre.
function svf(rate){
 let a=0,b=0,k=1,a1=0,a2=0,a3=0,v1=0,v2=0;
 const run=x=>{const v3=x-b;v1=a1*a+a2*v3;v2=b+a2*a+a3*v3;a=2*v1-a;b=2*v2-b;};
 return{
  set(freq,q){const g=Math.tan(Math.PI*Math.min(freq,rate*.45)/rate);k=1/q;a1=1/(1+g*(g+k));a2=g*a1;a3=g*a2;},
  low(x){run(x);return v2;},band(x){run(x);return k*v1;},high(x){run(x);return x-k*v1-v2;},
 };
}
// Rounds the step of a saw or square so it stays band-limited (polyBLEP).
const blep=(p,d)=>p<d?(p/=d,p+p-p*p-1):p>1-d?(p=(p-1)/d,p*p+p+p+1):0;

export class Tape{
 constructor(rate,seconds,seed=1){this.rate=rate;this.data=new Float32Array(Math.ceil(rate*seconds));this.random=rng(seed);this.looping=false;}

 // ---- Sources (each adds into the tape) ----
 // Runs `sample()` over a time span with a smoothed envelope; `control(u)` updates sweeps once per block.
 span(at,time,gain,env,control,sample){
  const start=Math.floor(at*this.rate),n=Math.min(Math.floor(time*this.rate),this.data.length-start),out=this.data;let level=gain*env(0);
  for(let b=0;b<n;b+=BLOCK){
   const end=Math.min(n,b+BLOCK),next=gain*env(end/n),step=(next-level)/(end-b);control(b/n);
   for(let i=b;i<end;i++){level+=step;out[start+i]+=sample()*level;}
   level=next;
  }
  return this;
 }
 // Struck object: decaying partials [Hz, amplitude, seconds to -60 dB] as two-pole resonators, so no per-sample trigonometry.
 // `split` detunes each partial into a slowly beating pair, as in real, slightly uneven metal.
 ring(partials,{at=0,gain=1,scale=1,split=0}={}){
  const out=this.data,start=Math.floor(at*this.rate);
  for(const [f,amp,decay] of partials)for(const side of split?[-1,1]:[0]){
   const freq=f*scale*(1+side*split);if(freq>this.rate*.45)continue;
   const w=TAU*freq/this.rate,r=10**(-3/(decay*this.rate)),c=2*r*Math.cos(w),d=r*r,n=Math.min(out.length-start,Math.ceil(decay*this.rate));
   let y1=0,y2=-Math.sin(w)/r*amp*gain*(split?.5:1);
   for(let i=0;i<n;i++){const y=c*y1-d*y2;y2=y1;y1=y;out[start+i]+=y;}
  }
  return this;
 }
 noise({at=0,time=.1,gain=1,env=hit(),type='band',freq=1000,q=1}={}){
  const f=svf(this.rate),hz=curve(freq),run=f[type],random=this.random;
  return this.span(at,time,gain,env,u=>f.set(hz(u),q),()=>run(random()*2-1));
 }
 // Oscillator with a pitch contour. `am` is an optional tremolo as a function of seconds.
 tone({at=0,time=.1,gain=1,env=hit(),freq=440,shape='sine',am=null}={}){
  const hz=curve(freq),{rate}=this;let phase=0,step=hz(0)/rate,target=step,trem=1;
  const waves={
   sine:()=>Math.sin(TAU*phase),
   saw:()=>2*phase-1-blep(phase,step),
   square:()=>{const half=(phase+.5)%1;return waves.saw()-(2*half-1-blep(half,step));},
  },wave=waves[shape];
  return this.span(at,time,gain,env,u=>{target=hz(u)/rate;trem=am?am(u*time):1;},()=>{step+=(target-step)*.08;phase+=step;if(phase>=1)phase-=1;return wave()*trem;});
 }
 // Throat: a jittery pulse train plus breath pushed through three moving vowel formants [contour, gain, q]. Crowd and spirit roars.
 // `rough` alternates strong and weak pulses, the subharmonic rasp of an animal growl.
 voice({at=0,time=.5,gain=1,env=swell(.3,1),freq=200,formants,breath=.15,jitter=.02,rough=0}={}){
  const hz=curve(freq),{rate,random}=this,[f1,f2,f3]=[0,1,2].map(()=>svf(rate)),tracks=formants.map(([track,,q])=>[curve(track),q]),[g1,g2,g3]=formants.map(v=>v[1]);
  let phase=0,step=0,smooth=0,wander=0,strong=true;
  const control=u=>{wander=wander*.8+(random()*2-1)*jitter;step=hz(u)*(1+wander)/rate;[f1,f2,f3].forEach((f,i)=>f.set(tracks[i][0](u),tracks[i][1]));};
  return this.span(at,time,gain,env,control,()=>{
   phase+=step;if(phase>=1){phase-=1;strong=!strong;}
   const pulse=((1-phase)**3*2-.5)*(1-rough+rough*(strong?1.6:.35))+(random()*2-1)*breath;smooth+=(pulse-smooth)*.6;
   return f1.band(smooth)*g1+f2.band(smooth)*g2+f3.band(smooth)*g3;
  });
 }
 // Karplus-Strong plucked string, tuned by an all-pass. `damp` darkens the loop, `pick` hardens the pluck, `decay` is seconds to -60 dB.
 string({freq=110,gain=1,decay=2,damp=.3,pick=.5}={}){
  const {rate,data:out,random}=this,period=rate/freq-damp,size=Math.floor(period-.1),frac=period-size,allpass=(1-frac)/(1+frac),loss=10**(-3/(decay*freq));
  const line=new Float32Array(size);let smooth=0,mean=0;for(let i=0;i<size;i++){smooth+=(random()*2-1-smooth)*pick;line[i]=smooth;mean+=smooth/size;}
  let p=0,x1=-mean,y1=0,last=0;
  for(let i=0;i<out.length;i++){
   const x=line[p]-(i<size?mean:0),y=allpass*(x-y1)+x1;x1=x;y1=y;line[p]=loss*((1-damp)*y+damp*last);last=y;
   out[i]+=x*gain;if(++p===size)p=0;
  }
  return this;
 }
 // Layers another finished tape on top, resampled: a handful of synthesised voices can fill a stadium cheaply.
 stamp({data},{at=0,gain=1,rate=1}={}){
  const out=this.data,start=Math.floor(at*this.rate),n=Math.min(out.length-start,Math.floor((data.length-1)/rate));
  for(let i=0;i<n;i++){const p=i*rate,j=p|0;out[start+i]+=gain*(data[j]+(data[j+1]-data[j])*(p-j));}
  return this;
 }

 // ---- Processing ----
 // Soft saturation relative to the tape's own peak: thickens tails and adds harmonics; 1.5 is gentle, 8 is an amplifier at full tilt.
 drive(amount){const d=this.data,k=amount/this.top();for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*k);return this;}
 filter(type,freq,q=.7){const f=svf(this.rate),d=this.data,run=f[type];f.set(freq,q);for(let i=0;i<d.length;i++)d[i]=run(d[i]);return this;}
 shape(env){const d=this.data;for(let i=0;i<d.length;i++)d[i]*=env(i/d.length);return this;}
 half(){const d=this.data,out=new Float32Array(d.length>>1);for(let i=0;i<out.length;i++)out[i]=(d[2*i]+d[2*i+1])*.5;this.data=out;this.rate/=2;return this;}
 // Makes the tape loop seamlessly by cross-fading its extra tail into the start.
 loop(tail){
  const d=this.data,n=Math.floor(tail*this.rate),size=d.length-n,out=d.slice(0,size);
  for(let i=0;i<n;i++){const u=i/n;out[i]=d[i]*Math.sqrt(u)+d[size+i]*Math.sqrt(1-u);}
  this.data=out;this.looping=true;return this;
 }
 top(){let top=1e-6;for(const v of this.data)top=Math.max(top,Math.abs(v));return top;}
 // Removes DC, fades the edges so a tape can never click, and normalises.
 finish(peak=.9){
  const d=this.data,n=d.length,lead=Math.floor(this.rate*.0006),tail=Math.min(n>>2,Math.floor(this.rate*.012));let dc=0;for(const v of d)dc+=v/n;
  for(let i=0;i<n;i++){d[i]-=dc;if(!this.looping)d[i]*=(i<lead?i/lead:1)*(i>=n-tail?(n-1-i)/tail:1);}
  const k=peak/this.top();for(let i=0;i<n;i++)d[i]*=k;return this;
 }
}

// Arena impulse response: a few early slaps, then diffuse noise whose highs die first. The ears differ but are never phase-inverted.
export function arenaImpulse(rate,seconds=1){
 return[11,29].map(seed=>{
  const {data,random}=new Tape(rate,seconds,seed);let low=0,energy=0;
  for(let i=0;i<data.length;i++){const u=i/data.length;low+=(random()*2-1-low)*mix(.62,.08,Math.sqrt(u));data[i]=low*10**(-2.7*u)*Math.min(1,i/(rate*.012));}
  for(const [ms,gain] of [[17,.7],[29,.5],[41,.45],[63,.3]])data[Math.floor((ms+seed*.05)*rate/1000)]+=gain;
  for(const v of data)energy+=v*v;
  return data.map(v=>v/Math.sqrt(energy));
 });
}

// Output curve: transparent below ±knee, then bends smoothly so the result can never pass `ceiling` whatever is summed into it.
export const CEILING_RANGE=3;// a WaveShaper only accepts ±1, so the signal is divided by this first
export function ceilingCurve(ceiling=.93,knee=.6,size=4097){
 const room=ceiling-knee;
 return Float32Array.from({length:size},(_,i)=>{const x=(i/(size-1)*2-1)*CEILING_RANGE,a=Math.abs(x);return Math.sign(x)*(a<knee?a:knee+room*Math.tanh((a-knee)/room));});
}
