// Battle effects. TAPES synthesise raw material once; EFFECTS layer those tapes per hit with power, pitch and brightness variation.
import {Tape,clamp,hit,midi,mix,path,swell} from './audio-synth.js';

const PLATE=[1,1.52,2.08,2.71,3.41,3.89,4.55,5.22,5.95,6.8,8.28,9.7,11.3];// inharmonic mode ratios of a struck metal disc
function metal(tape,base,{at=0,gain=1,decay=.8,split=.003,bright=.8,from=0}={}){const {random}=tape;
 return tape.ring(PLATE.slice(from).map((ratio,i)=>[base*ratio*mix(.97,1.03,random()),bright**i*mix(.6,1.1,random())*(i?1:.6),decay/(1+i*.17)]),{at,gain,split});}
const plastic=(tape,at,gain,scale=1)=>tape.ring([[310,1,.09],[540,.9,.07],[910,.7,.05],[1480,.55,.035],[2350,.35,.022]],{at,gain,scale});
const crack=(tape,at,gain,freq=3200,time=.012)=>tape.noise({at,time,gain,type:'high',freq,env:hit(.04,2)});
// Falling-sine boom. Saturation adds the 150-600 Hz harmonics that carry the weight on phone speakers.
const boom=(tape,at,time,from,to,gain,curve=2.4)=>tape.tone({at,time,gain,freq:u=>to+(from-to)*(1-u)**9,env:hit(.004,curve)});
const glass=(tape,at,freq,gain,decay)=>tape.ring([[1,1,decay],[2.76,.45,decay*.55],[5.4,.22,decay*.3],[8.93,.09,decay*.16]].map(([r,a,d])=>[r*freq,a,d]),{at,gain,split:.0012});
const clash=(base,seed)=>rate=>{const t=new Tape(rate,1.05,seed);metal(t,base,{decay:1,bright:.96,gain:.34});crack(t,0,.9);crack(t,.002,.7,1500,.016);plastic(t,0,.4);return t.drive(3.4).finish();};
// A bank of short random strokes: gears, sparks, shards and falling parts are all grains with different voicing.
function grains(tape,times,voice){times.forEach((at,i)=>voice(at,i/(times.length-1||1),tape.random));return tape;}
const bounces=(start,gap,ratio,count)=>{const out=[start];for(let i=1;i<count;i++){out.push(out[i-1]+gap);gap*=ratio;}return out;};

export const TAPES={
 clash0:clash(610,3),clash1:clash(730,8),clash2:clash(860,21),clash3:clash(670,34),
 ring:rate=>metal(new Tape(rate,2,5),690,{decay:2.1,split:.0035,bright:.78}).finish(),
 thump:rate=>{const t=new Tape(rate,.24,2);boom(t,0,.24,260,92,1);boom(t,0,.1,520,210,.5);return t.drive(1.8).finish();},
 boom:rate=>{const t=new Tape(rate,1.1,4);boom(t,0,1.05,230,64,1,2);t.noise({time:.9,gain:1.3,type:'low',freq:u=>180+2600*(1-u)**5,env:hit(.004,3)});return t.drive(4.2).filter('high',55).finish();},
 blast:rate=>{const t=new Tape(rate,1.3,6);t.noise({time:1.25,gain:1.2,type:'low',freq:u=>260+7800*(1-u)**6,q:.8,env:hit(.003,2.6)});
  const crackle=[];for(let s=.05;s<1;s+=.012+t.random()*.05*(1+s))crackle.push(s);grains(t,crackle,(at,u,r)=>t.noise({at,time:.006+r()*.012,gain:(1-u)*(.3+r()*.7),freq:1400+r()*4200,q:1.4,env:hit(.1,2)}));return t.drive(1.7).finish();},
 whoosh:rate=>{const t=new Tape(rate,.42,7);t.noise({time:.42,freq:path([0,420],[.42,2300],[1,560]),q:1.5,gain:1.8,env:swell(.36,1.6)});t.noise({time:.42,freq:path([0,900],[.4,5200],[1,1400]),q:1.1,gain:.45,env:swell(.4,2)});
  t.tone({time:.4,freq:path([0,190],[.4,330],[1,150]),shape:'saw',gain:.12,env:swell(.4,2)});return t.finish();},
 slash:rate=>{const t=new Tape(rate,.5,9);t.noise({time:.15,freq:path([0,1200],[.7,6800],[1,4200]),q:1.8,gain:2,env:swell(.72,2)});metal(t,1480,{at:.07,gain:.16,decay:.42,split:.004,bright:.86});return t.finish();},
 shield:rate=>{const t=new Tape(rate,.62,10),wave=s=>.72+.28*Math.sin(s*138);
  for(const [f,g] of [[1,1],[1.5,.7],[2.01,.5],[3.02,.25]])t.tone({time:.6,freq:path([0,165*f],[.35,330*f],[1,318*f]),shape:'saw',gain:g*.5,am:wave,env:u=>u<.3?u/.3:(1-(u-.3)/.7)**1.6});
  t.filter('low',2100,1.3);t.noise({time:.5,freq:path([0,900],[.4,4200],[1,2600]),q:2.4,gain:.5,env:swell(.35,1.4)});return t.finish();},
 deflect:rate=>{const t=new Tape(rate,.36,11);plastic(t,0,1.3,.72);t.ring([[212,1,.2],[398,.9,.16],[655,.6,.11],[1010,.35,.07]]);t.noise({time:.05,type:'low',freq:1700,gain:.9,env:hit(.03,2)});return t.drive(2.4).finish();},
 glass:rate=>{const t=new Tape(rate,1.5,12);glass(t,0,midi(76),.8,1.1);glass(t,.035,midi(83),.9,1.2);glass(t,.07,midi(88),.7,1.3);crack(t,0,.5,5200,.008);return t.finish();},
 ping:rate=>{const t=new Tape(rate,.9,13);glass(t,0,midi(83),.8,.35);glass(t,.075,midi(88),1,.8);glass(t,.15,midi(95),.3,.6);return t.finish();},
 scrape:rate=>{const t=new Tape(rate,.34,14),chatter=s=>s*70%1<.5?1:.25;plastic(t,0,1.4,1.15);t.ring([[1240,.5,.16],[2130,.4,.12],[3380,.25,.08]]);t.tone({at:.01,time:.24,freq:path([0,240],[1,130]),shape:'saw',gain:.24,am:chatter,env:hit(.03,1.6)});
  t.noise({at:.008,time:.3,freq:path([0,2600],[1,1100]),q:1.1,gain:.8,env:hit(.03,1.8)});return t.drive(2.6).finish();},
 zip:rate=>{const t=new Tape(rate,.52,15),buzz=s=>s*118%1<.55?1:.12;t.tone({time:.46,freq:u=>230*11**(u*u*.35+u*.65),shape:'saw',gain:.55,am:buzz,env:swell(.55,1)});t.tone({time:.46,freq:u=>345*11**(u*u*.35+u*.65),shape:'square',gain:.25,am:buzz,env:swell(.6,1.2)});
  t.filter('low',5200);const sparks=[];for(let s=.02;s<.46;s+=.008+t.random()*.022)sparks.push(s);grains(t,sparks,(at,u,r)=>t.noise({at,time:.005,gain:.35+r()*.7,freq:2600+r()*3600,q:1.6,env:hit(.1,2)}));return t.finish();},
 warning:rate=>{const t=new Tape(rate,.5,16),flutter=s=>.6+.4*Math.sin(s*165);for(const [n,g] of [[64,.6],[71,.6],[72,.35]])t.tone({time:.48,freq:path([0,midi(n-5)],[1,midi(n+2)]),shape:'saw',gain:g,am:flutter,env:swell(.82,1.3)});
  t.filter('low',2900,1.4);t.noise({time:.48,freq:path([0,700],[1,4600]),q:2.2,gain:.8,env:swell(.85,2)});return t.finish();},
 charge:rate=>{const t=new Tape(rate,.78,17);const pulse=s=>.55+.45*Math.sin(Math.PI*2*(9*s+16*s*s));
  for(const [f,g] of [[1,1],[1.007,.8],[1.5,.7],[2,.6],[3,.3]])t.tone({time:.76,freq:u=>110*f*2**(2.6*u*u+.4*u),shape:'saw',gain:g*.4,am:pulse,env:swell(.94,1.5)});t.filter('low',4200,1.1);
  t.noise({time:.76,freq:u=>380*14**u,q:2.6,gain:1.7,env:swell(.95,2)});return t.drive(1.5).finish();},
 // Spirit roar at natural "lion" pitch; EFFECTS slows it for dragons and speeds it up for wolves and birds.
 roar:rate=>{const t=new Tape(rate,1.7,18),growl=s=>.62+.38*Math.sin(s*Math.PI*2*(27-5*s));const contour=path([0,74],[.16,128],[.4,142],[.75,104],[1,62]);
  const throat=[[path([0,330],[.22,760],[.6,820],[1,380]),1,4],[path([0,820],[.22,1290],[.6,1180],[1,760]),.85,5],[path([0,2100],[.3,2750],[1,2200]),.5,5]];
  t.voice({time:1.66,freq:contour,formants:throat,breath:.2,jitter:.05,rough:.7,gain:2.4,env:path([0,0],[.1,.8],[.3,1],[.62,.85],[1,0])});const d=t.data;for(let i=0;i<d.length;i++)d[i]*=growl(i/rate);
  t.voice({time:1.66,freq:u=>contour(u)*1.49,formants:throat,breath:.08,jitter:.04,rough:.4,gain:1.1,env:path([0,0],[.14,.7],[.6,.7],[1,0])});
  t.noise({time:1.6,freq:path([0,1400],[.3,2900],[1,1500]),q:.9,gain:.16,env:path([0,0],[.14,1],[.6,.7],[1,0])});return t.drive(2.6).filter('low',5200).filter('high',70).finish();},
 // Howl/screech partner for the lighter spirits.
 cry:rate=>{const t=new Tape(rate,1.2,19),rasp=s=>.75+.25*Math.sin(s*Math.PI*2*63),bend=path([0,420],[.18,880],[.55,940],[1,560]);
  for(const [f,g] of [[1,1],[2,.6],[3,.4],[4,.2],[5.02,.1]])t.tone({time:1.16,freq:u=>bend(u)*f*(1+.012*Math.sin(u*46)),gain:g,am:rasp,env:path([0,0],[.12,1],[.6,.85],[1,0])});t.noise({time:1.1,freq:u=>bend(u)*3,q:3,gain:1.1,env:swell(.2,1)});return t.drive(1.6).finish();},
 // Ripcord: gear teeth accelerate, the cord snaps out at .44 s, and the freed top whirrs away.
 ripcord:rate=>{const t=new Tape(rate,1.15,20),teeth=[];for(let s=0,gap=.046;s<.43;s+=gap,gap=Math.max(.0105,gap*.9))teeth.push(s);
  grains(t,teeth,(at,u,r)=>{t.ring([[1150,1,.018],[2300,.9,.014],[3900,.7,.01],[6100,.35,.007]],{at,gain:.45+.55*u,scale:(.8+.5*u)*mix(.97,1.03,r())});crack(t,at,.25+.3*u,4200,.004);});
  t.tone({time:.45,freq:u=>70*7**u,shape:'saw',gain:.2,env:swell(.95,1.6)});plastic(t,.44,1.5,1.2);crack(t,.44,1.6,1800,.022);boom(t,.44,.16,300,120,.9);
  t.noise({at:.44,time:.62,freq:path([0,800],[.22,3900],[1,620]),q:1.3,gain:1.9,env:swell(.2,1)});t.tone({at:.46,time:.62,freq:path([0,210],[.25,520],[1,300]),shape:'saw',gain:.26,am:s=>.6+.4*Math.sin(s*230),env:swell(.2,1)});return t.drive(2.4).finish();},
 // Tip strikes the bowl, rattles down in shrinking hops, then bites and spins.
 land:rate=>{const t=new Tape(rate,.75,22);boom(t,0,.2,230,105,1);grains(t,bounces(0,.12,.62,7),(at,u,r)=>{const g=(1-u)**1.4;plastic(t,at,g*1.2,mix(.9,1.05,r()));metal(t,1150,{at,gain:g*.3,decay:.16});});
  t.noise({at:.06,time:.62,freq:path([0,1500],[1,2600]),q:1.6,gain:.7,env:swell(.3,1)});return t.drive(2).finish();},
 // Two rims grinding: metal modes re-excited by stick-slip chatter, plus a spray of sparks.
 grind:rate=>{const t=new Tape(rate,1.5,23),strikes=[];for(let s=0,gap=.034;s<1.3;s+=gap*mix(.7,1.3,t.random()),gap=Math.max(.014,gap*.985))strikes.push(s);
  grains(t,strikes,(at,u,r)=>{const g=.35+.65*r();metal(t,mix(560,760,r()),{at,gain:g*.5,decay:.15,split:0,from:1});t.noise({at,time:.012,gain:g*.7,freq:2400+r()*3800,q:1.3,env:hit(.1,2)});});
  t.noise({time:1.45,freq:u=>2300+500*Math.sin(u*31),q:2.2,gain:.8,env:path([0,0],[.06,1],[.7,.8],[1,0])});t.tone({time:1.45,freq:path([0,186],[1,290]),shape:'saw',gain:.26,am:s=>.6+.4*Math.sin(s*190),env:path([0,0],[.06,1],[.7,.8],[1,0])});return t.shape(path([0,1],[.75,.85],[1,0])).drive(1.3).finish();},
 tick:rate=>{const t=new Tape(rate,.13,24);t.tone({time:.12,freq:path([0,560],[1,760]),shape:'square',gain:.5,env:hit(.02,2.2)});t.filter('low',3600);t.ring([[2240,.5,.06],[3710,.35,.04]]);return t.finish();},
 // Shell cracking apart: a dense spray of shards, then heavier parts bouncing to rest.
 shatter:rate=>{const t=new Tape(rate,1.4,25),shards=[];for(let i=0;i<34;i++)shards.push(.42*t.random()**2.2);
  grains(t,shards,(at,u,r)=>{const f=1700+r()*4600;t.ring([[f,1,.05+r()*.12],[f*1.58,.6,.06]],{at,gain:(.25+.75*r())*(1-at)});});crack(t,0,2.2,1500,.03);crack(t,.02,1.2,2600,.05);
  for(const [start,gap,ratio,scale,g] of [[.2,.19,.68,.8,1],[.31,.15,.7,1.25,.75],[.44,.21,.6,1.02,.6]])grains(t,bounces(start,gap,ratio,7),(at,u)=>{plastic(t,at,g*(1-u)**1.2,scale*(1+.06*u));t.ring([[1900*scale,.5,.05],[3300*scale,.3,.04]],{at,gain:g*(1-u)});});return t.finish();},
 whistle:rate=>{const t=new Tape(rate,.95,26);t.tone({time:.92,freq:u=>(1680*.27**(u*u*.5+u*.5))*(1+.01*Math.sin(u*60)),gain:1,env:path([0,0],[.08,1],[.75,.7],[1,0])});t.tone({time:.92,freq:u=>840*.27**(u*u*.5+u*.5),shape:'saw',gain:.1,env:path([0,0],[.08,1],[.75,.7],[1,0])});t.noise({time:.92,freq:u=>1680*.27**(u*u*.5+u*.5),q:5,gain:.8,env:swell(.2,1)});return t.finish();},
 drop:rate=>{const t=new Tape(rate,1.5,27);t.tone({time:1.45,freq:u=>52+165*(1-u)**2.6,env:hit(.01,1.3)});t.tone({time:1.45,freq:u=>104+330*(1-u)**2.6,gain:.35,env:hit(.01,1.8)});return t.drive(4.5).finish();},
 alarm:rate=>{const t=new Tape(rate,1.7,28);for(const f of [1,1.006,.5])t.tone({time:1.66,freq:u=>midi(Math.floor(u*8)%2?71:76)*f,shape:'saw',gain:f===.5?.45:.6,env:path([0,.1],[.85,1],[1,0])});
  t.filter('low',2600,1.2);t.noise({time:1.66,freq:u=>400*8**u,q:1.6,gain:.55,env:swell(.88,2)});return t.finish();},
 beep:rate=>{const t=new Tape(rate,.24,29);t.tone({time:.22,freq:midi(76),shape:'square',gain:.4,env:path([0,0],[.03,1],[.55,.8],[1,0])});t.tone({time:.22,freq:midi(88),gain:.4,env:hit(.02,2)});return t.filter('low',3800).finish();},
 horn:rate=>{const t=new Tape(rate,.95,30);for(const n of [64,71,76,80])for(const f of [.997,1.004])t.tone({time:.92,freq:u=>midi(n)*f*(1-.09*Math.exp(-u*34)),shape:'saw',gain:.35,env:path([0,0],[.03,1],[.6,.85],[1,0])});return t.filter('low',3400,.9).drive(1.5).finish();},
 sweepIn:rate=>{const t=new Tape(rate,.2,31);t.noise({time:.19,freq:u=>300*13**u,q:1.3,gain:1.5,env:swell(.93,2.2)});return t.finish();},
 jingle:rate=>{const t=new Tape(rate,1.9,32);[67,71,74,79,83,86].forEach((n,i)=>{glass(t,i*.075,midi(n),.7,.55+.12*i);t.tone({at:i*.075,time:.3,freq:midi(n),shape:'square',gain:.14,env:hit(.02,2)});});glass(t,.45,midi(91),.8,1.3);glass(t,.45,midi(79),.6,1.3);return t.finish();},
 sigh:rate=>{const t=new Tape(rate,1.5,33);[[71,0],[69,.2],[67,.4],[64,.62]].forEach(([n,at],i)=>{const time=i===3?.85:.26;t.tone({at,time,freq:u=>midi(n)*(1-(i===3?.02*u:0)),shape:'saw',gain:.5,env:hit(.08,1.4)});t.tone({at,time,freq:midi(n-12),gain:.6,env:hit(.08,1.4)});});return t.filter('low',2200).finish();},
 blip:rate=>{const t=new Tape(rate,.2,35);t.tone({time:.07,freq:midi(76),shape:'square',gain:.35,env:hit(.03,1.5)});t.tone({at:.055,time:.13,freq:midi(83),shape:'square',gain:.4,env:hit(.03,2)});return t.filter('low',4200).finish();},
 // One accent per top-tier signature move, matched to its cut-in (signatures.js).
 // The Pattern: a hexagon of bells climbs in sixes over a deep held chord, then the whole lattice rings at once.
 sigPattern:rate=>{const t=new Tape(rate,3.1,41),air=path([0,0],[.3,.55],[.62,1],[.7,.75],[1,0]);for(const [n,g] of [[33,1],[45,.8],[52,.55],[57,.4],[64,.28]])for(const f of [.997,1.004])t.tone({time:3,freq:midi(n)*f,shape:n<50?'saw':'sine',gain:g*.34,env:air});t.filter('low',900,.8);
  [69,73,76,80,83,88,71,76,80,83,88,92].forEach((n,i)=>glass(t,.12+i*.115,midi(n),.34+.03*i,.5));for(const n of [69,76,81,85,88,93])glass(t,1.9,midi(n),.5,1.1);boom(t,1.9,1.1,210,48,1.1,1.8);return t.drive(1.2).finish();},
 // The Unknown: the lights go out, then one endless falling note with the air rushing down after it.
 sigHole:rate=>{const t=new Tape(rate,3.7,42);boom(t,0,.8,170,38,1.3,1.6);for(const [f,g] of [[1,1],[1.009,.9],[1.5,.4],[2.01,.35]])t.tone({at:.25,time:3.35,freq:u=>172*.21**u*f,shape:'saw',gain:g*.34,am:s=>.68+.32*Math.sin(s*(14+15*s)),env:path([0,0],[.25,.8],[.9,1],[1,0])});t.filter('low',1500,1.1);
  t.noise({at:.4,time:3.2,freq:u=>3600*.09**u,q:2.6,gain:1.1,env:swell(.93,1.5)});for(const [n,at] of [[88,.55],[83,.85],[76,1.15]])glass(t,at,midi(n),.16,1.2);return t.drive(1.9).finish();},
 // Orion: one note per star, then open fifths going round.
 sigOrbit:rate=>{const t=new Tape(rate,2.8,43);[64,71,76,78,83,81,88,90].forEach((n,i)=>glass(t,.16+i*.115,midi(n),.5,.7));for(const n of [52,59,64,71])t.tone({at:.5,time:2.2,freq:u=>midi(n)*(1+.004*Math.sin(u*40+n)),gain:.24,env:swell(.62,1.3)});t.noise({at:1.4,time:1.1,freq:path([0,5200],[1,1500]),q:3,gain:.5,env:swell(.3,1.4)});return t.finish();},
 // Pegasis: engines wind up, then the air breaks as it takes off along the rim.
 sigDrive:rate=>{const t=new Tape(rate,2.1,44);t.noise({time:1.3,freq:u=>260*22**(u*u),q:1.4,gain:1.5,env:swell(.97,1.7)});for(const f of [1,1.5,2.01])t.tone({time:1.3,freq:u=>84*f*7**(u*u),shape:'saw',gain:.24/f,am:s=>.7+.3*Math.sin(s*170),env:swell(.96,1.5)});
  crack(t,1.31,2.4,900,.03);boom(t,1.31,.6,300,58,1.3);t.noise({at:1.33,time:.7,freq:path([0,5200],[1,500]),q:.9,gain:1.4,env:hit(.01,2)});return t.drive(2).finish();},
 // L-Drago: fire roars along three bodies that hiss as they close round the rival.
 sigDragon:rate=>{const t=new Tape(rate,2.2,45);t.noise({time:2.1,type:'low',freq:path([0,300],[.38,1700],[1,420]),gain:1.5,env:path([0,0],[.12,.8],[.4,1],[1,0])});for(let i=0;i<3;i++)t.noise({at:.08+i*.2,time:.5,freq:path([0,900],[.6,3600],[1,1900]),q:3.4,gain:.9,env:swell(.6,1.6)});
  const pops=[];for(let s=.1;s<1.9;s+=.02+t.random()*.05)pops.push(s);grains(t,pops,(at,u,r)=>t.noise({at,time:.007,gain:(.3+r()*.7)*(1-u*.6),freq:1200+r()*3600,q:1.5,env:hit(.1,2)}));t.tone({time:1.7,freq:path([0,46],[.45,92],[1,58]),shape:'saw',gain:.5,am:s=>.6+.4*Math.sin(s*150),env:swell(.45,1.2)});return t.drive(2.4).finish();},
 // Kerbecs: chains run out link by link and pull taut. The bites have their own sound, when they land.
 sigJaws:rate=>{const t=new Tape(rate,1.7,46),links=[];for(let i=0;i<22;i++)links.push(.12+.5*(i/21)**.8);grains(t,links,(at,u,r)=>metal(t,mix(1500,2300,r()),{at,gain:.22+.2*r(),decay:.09,split:0,from:1}));metal(t,340,{at:.72,gain:.5,decay:.6,bright:.84});crack(t,.72,.8,1400,.02);t.tone({at:.72,time:.9,freq:path([0,62],[1,48]),shape:'saw',gain:.4,am:s=>.55+.45*Math.sin(s*96),env:hit(.06,1.4)});return t.drive(2.6).finish();},
 // Nemesis: weight lets go with a rising hum and stones knock together overhead. Each one lands with a sound of its own.
 sigVoid:rate=>{const t=new Tape(rate,1.9,47);for(const [f,g] of [[1,1],[1.007,.8],[1.5,.5],[2.01,.4]])t.tone({time:.9,freq:u=>70*3.1**(u*.5+u*u*.5)*f,shape:'saw',gain:g*.3,am:s=>.75+.25*Math.sin(s*44),env:swell(.72,1.2)});t.filter('low',1900);t.noise({time:.86,freq:u=>420+2300*u,q:2.6,gain:.7,env:swell(.7,1.8)});
  const knocks=[];for(let i=0;i<13;i++)knocks.push(.42+.4*(i/12)**.8);grains(t,knocks,(at,u,r)=>{plastic(t,at,.35+.4*u,.42+.2*r());crack(t,at,.3,900+r()*700,.01);});
  t.tone({at:.8,time:1.05,freq:path([0,196],[1,150]),shape:'saw',gain:.22,am:s=>.7+.3*Math.sin(s*38),env:hit(.12,1.6)});return t.drive(2.2).finish();},
 // Obsidian Fang: a coat of glass bursts through stone in three waves.
 sigThorns:rate=>{const t=new Tape(rate,1.9,48);[.12,.29,.46].forEach((at,i)=>{crack(t,at,1.8,1100,.03);boom(t,at,.3,260-i*30,84,.8);const shards=[];for(let k=0;k<11;k++)shards.push(at+t.random()*.16);grains(t,shards,(s,u,r)=>{const f=1500+r()*3400+i*300;t.ring([[f,1,.10+r()*.25],[f*2.1,.5,.09]],{at:s,gain:.3+.4*r()});});});t.tone({at:.1,time:1.6,freq:path([0,58],[1,43]),shape:'saw',gain:.3,am:s=>.6+.4*Math.sin(s*66),env:hit(.1,1.4)});return t.drive(1.9).finish();},
 // The Tar: eight barriers slam down one after another over a truck's engine, then the wall shuts and its horn sounds.
 sigRoad:rate=>{const t=new Tape(rate,2.5,49);t.tone({time:1.45,freq:path([0,38],[1,66]),shape:'saw',gain:.42,am:s=>.55+.45*Math.sin(s*(120+70*s)),env:swell(.9,1.1)});t.filter('low',900,.9);
  for(let j=0;j<8;j++){const at=.28+j*.055;boom(t,at,.2,240-j*9,92,.55);plastic(t,at,.5,.5+.03*j);crack(t,at,.5,1100,.012);}
  boom(t,1.42,.9,230,50,1.5,1.9);metal(t,250,{at:1.42,gain:.6,decay:.8,bright:.8});crack(t,1.42,1.8,900,.03);for(const n of [45,49,52])for(const f of [.996,1.004])t.tone({at:1.5,time:.92,freq:midi(n)*f,shape:'saw',gain:.2,env:path([0,0],[.06,1],[.72,.9],[1,0])});return t.drive(2.2).finish();},
 click:rate=>{const t=new Tape(rate,.07,36);t.ring([[1320,1,.03],[2510,.5,.018]]);t.tone({time:.035,freq:path([0,900],[1,520]),gain:.6,env:hit(.03,2)});return t.finish();},
};

// `pitch` is the pace of the cut-in: the rival's is shorter, so its accents come sooner.
const signature=(tape,gain,hits=()=>[])=>({pitch=1})=>({gap:.3,duck:.65,layers:[{tape,rate:pitch**.6,gain,send:.32},...hits(pitch**.6)]});
const STEPS=[0,0,2,4,7,9,12,14,16];   // a major pentatonic, by count
const vary=(amount=.04)=>1+(Math.random()*2-1)*amount;
// One layer = {tape, at (s), gain, rate, lp (Hz low-pass), decay (s, shortens the tail), send (reverb)}.
// `duck` is how far the music dips, `gap` the shortest repeat time, `ui` keeps a sound audible while the game is paused.
// `key` marks pitched layers that follow the music's transposition.
export const EFFECTS={
 clash:({power:p})=>({gap:.07,duck:p>.65?.45*p:0,layers:[
  {tape:'clash'+Math.floor(Math.random()*4),rate:vary(.13)*mix(1.15,.9,p),gain:mix(.3,.95,p),lp:3200*5**p,decay:mix(.22,1.3,p),send:mix(.06,.35,p)},
  {tape:'thump',rate:vary(.08)*mix(1.25,.85,p),gain:.14+.7*p*p},
  p>.6&&{tape:'ring',rate:vary(.12)*1.2,gain:(p-.5)*.7,send:.3},p>.85&&{tape:'blast',gain:.4,decay:.5,send:.2}]}),
 dash:({power:p})=>({gap:.05,layers:[{tape:'whoosh',rate:vary(.07)*mix(.95,1.2,p),gain:mix(.5,.8,p),send:.1}]}),
 guard:()=>({gap:.08,layers:[{tape:'shield',rate:vary(.02),gain:.85,send:.12}]}),
 block:({power:p})=>({gap:.06,layers:[{tape:'deflect',rate:vary(.06),gain:mix(1.1,1.5,p),send:.12},{tape:'shield',rate:1.35,gain:.16,decay:.2}]}),
 perfect:()=>({gap:.06,duck:.35,layers:[{tape:'glass',gain:.75,send:.35,key:1},{tape:'clash2',rate:1.18,gain:.5,decay:.45,send:.2},{tape:'thump',gain:.4}]}),
 counter:({power:p})=>({gap:.06,duck:.35,layers:[{tape:'slash',rate:vary(.05),gain:.75,send:.2},{tape:'clash1',at:.1,rate:vary(.06),gain:mix(.55,.85,p),lp:8500,decay:.7,send:.25},{tape:'thump',at:.1,gain:.6}]}),
 wall:({power:p})=>({gap:.09,layers:[{tape:'scrape',rate:vary(.08)*mix(1.1,.88,p),gain:mix(.7,1.2,p),lp:4000*3**p,send:.14},{tape:'thump',rate:1.3,gain:.35*p}]}),
 rail:()=>({gap:.08,layers:[{tape:'zip',rate:vary(.05),gain:.6,send:.15},{tape:'whoosh',at:.08,rate:1.15,gain:.35}]}),
 warning:()=>({gap:.2,layers:[{tape:'warning',gain:.6,send:.1,key:1}]}),
 special:()=>({gap:.15,duck:.6,layers:[{tape:'charge',gain:.75,send:.2,key:1},{tape:'boom',at:.74,gain:.95,send:.3},{tape:'clash3',at:.74,rate:.8,gain:.6,send:.4},{tape:'whoosh',at:.72,rate:.7,gain:.8,send:.3},{tape:'ring',at:.74,rate:1.25,gain:.18,send:.4}]}),
 'sig-pattern':signature('sigPattern',1,s=>[{tape:'drop',at:.05,rate:.8,gain:.45},{tape:'glass',at:1.95/s,rate:.75,gain:.5,send:.5}]),
 'sig-hole':signature('sigHole',1),
 'sig-orbit':signature('sigOrbit',.85),
 'sig-drive':signature('sigDrive',.85,s=>[{tape:'ring',at:1.31/s,rate:1.4,gain:.2,send:.4}]),
 'sig-dragon':signature('sigDragon',.85,s=>[{tape:'boom',at:.85/s,rate:.9,gain:.6,send:.3}]),
 'sig-jaws':signature('sigJaws',.95),
 'sig-void':signature('sigVoid',1),
 'sig-thorns':signature('sigThorns',.95),
 'sig-road':signature('sigRoad',.95),
 // What the top-tier moves count, one step higher each time so the ear can count too.
 tile:({n})=>({gap:.05,layers:[{tape:'glass',rate:2**(STEPS[n]/12)*.75,gain:.6,send:.35,key:1},{tape:'thump',rate:1.4,gain:.35}]}),
 gate:({n})=>({gap:.05,layers:[{tape:'ping',rate:2**(STEPS[n]/12)*.7,gain:.55,send:.3,key:1},{tape:'whoosh',rate:.9+n*.07,gain:.5,send:.1}]}),
 dive:({n})=>({gap:.2,duck:.4,layers:[{tape:'zip',rate:.8,gain:.55,send:.2},{tape:'whoosh',at:.33,rate:.75+n*.04,gain:1,send:.25}]}),
 heal:()=>({gap:.12,layers:[{tape:'ping',rate:.8,gain:.32,send:.3,key:1}]}),
 'star-lost':()=>({gap:.05,layers:[{tape:'shatter',rate:1.5,gain:.35,decay:.4,send:.15},{tape:'ping',rate:.55,gain:.4,send:.3,key:1}]}),
 snap:()=>({gap:.2,duck:.4,layers:[{tape:'clash2',rate:.7,gain:.9,send:.3},{tape:'shatter',rate:.8,gain:.6,send:.2},{tape:'thump',gain:.6}]}),
 rock:()=>({gap:.1,layers:[{tape:'whoosh',at:.12,rate:.55,gain:.7,send:.15}]}),
 'rock-miss':()=>({gap:.05,duck:.25,layers:[{tape:'boom',rate:vary(.06)*1.1,gain:.6,decay:.7,send:.2},{tape:'land',rate:.7,gain:.7}]}),
 thorn:({n})=>({gap:.05,layers:[{tape:'glass',rate:.5*2**(STEPS[n]/12),gain:.5,send:.15},{tape:'slash',rate:1.3,gain:.3}]}),
 'thorns-out':({n})=>({gap:.2,duck:.45,layers:[{tape:'shatter',rate:.85,gain:.55+.08*n,send:.3},{tape:'whoosh',rate:1.25,gain:.8}]}),
 crack:()=>({gap:.2,duck:.35,layers:[{tape:'shatter',rate:.55,gain:.6,decay:.6,send:.2},{tape:'thump',rate:.8,gain:.8}]}),
 shatter:()=>({gap:.2,duck:.6,layers:[{tape:'shatter',rate:.7,gain:.95,send:.3},{tape:'boom',rate:1.05,gain:.8,send:.3},{tape:'clash0',rate:.7,gain:.5,send:.3}]}),
 'special-miss':()=>({gap:.1,layers:[{tape:'whoosh',rate:.6,gain:.55,send:.25},{tape:'drop',rate:1.3,gain:.3}]}),
 roar:({power:p,pitch=1})=>{const light=clamp((pitch-1.05)/.7);return{gap:.2,duck:.55,layers:[{tape:'roar',rate:pitch,gain:mix(.65,.85,p)*(1-.45*light),send:.3},light>0&&{tape:'cry',rate:mix(.62,1.25,light),gain:.42*light,send:.35},pitch<.8&&{tape:'boom',at:.1,rate:.9,gain:.4,send:.2}]};},
 'special-impact':({power:p})=>({gap:.08,duck:.6,layers:[{tape:'boom',rate:vary(.05),gain:mix(.75,1,p),send:.3},{tape:'clash'+Math.floor(Math.random()*4),rate:.82*vary(.05),gain:mix(.4,.75,p),send:.35},{tape:'blast',rate:1.1,gain:mix(.3,.55,p),send:.2}]}),
 launch:({power:p})=>({gap:.1,duck:.25,layers:[{tape:'ripcord',rate:mix(.96,1.06,p),gain:1,send:.2}]}),
 land:({power:p})=>({gap:.05,layers:[{tape:'land',rate:vary(.06),gain:mix(.7,1.1,p),send:.2}]}),
 lock:()=>({gap:.2,duck:.3,layers:[{tape:'clash0',rate:.9,gain:.75,send:.3},{tape:'grind',gain:.7,send:.2},{tape:'thump',gain:.7}]}),
 beat:({n})=>({gap:.1,layers:[{tape:'thump',rate:1+n*.12,gain:.8}]}),
 // On the beat it rings, close to it it ticks, off it it only knocks.
 'lock-tap':({power:p})=>({gap:.03,layers:p>.7?[{tape:'ping',rate:1.2,gain:.6,send:.25,key:1},{tape:'clash1',rate:1.5,gain:.35,decay:.4}]:p?[{tape:'tick',rate:1.5,gain:1,key:1},{tape:'clash1',rate:1.5,gain:.2,decay:.4}]:[{tape:'click',rate:.6,gain:1}]}),
 downhill:()=>({gap:.1,duck:.35,layers:[{tape:'boom',rate:1.1,gain:.75,decay:.7,send:.25},{tape:'clash2',rate:.75,gain:.6,send:.3}]}),
 'lock-end':()=>({gap:.15,duck:.65,layers:[{tape:'blast',gain:.85,send:.35},{tape:'boom',gain:.95,send:.3},{tape:'clash1',rate:.85,gain:.6,send:.4},{tape:'ring',gain:.25,send:.4}]}),
 burst:()=>({gap:.2,duck:.65,layers:[{tape:'shatter',gain:.85,send:.25},{tape:'boom',rate:1.05,gain:.9,send:.3},{tape:'blast',rate:1.15,gain:.5,send:.2},{tape:'clash2',rate:.85,gain:.45,send:.35}]}),
 over:()=>({gap:.3,duck:.3,layers:[{tape:'whistle',gain:.5,send:.35},{tape:'boom',at:.9,rate:1.1,gain:.6,lp:900,send:.6},{tape:'land',at:.92,gain:.4,lp:1800,send:.5}]}),
 finish:({power:p})=>({gap:.3,duck:.75,layers:[{tape:'boom',rate:.92,gain:1,send:.4},{tape:'drop',at:.03,gain:.75},{tape:'clash3',rate:.78,gain:.8,send:.5},{tape:'blast',rate:.9,gain:mix(.45,.7,p),send:.35},{tape:'ring',rate:.8,gain:.35,send:.6}]}),
 finalspin:()=>({gap:.5,duck:.45,layers:[{tape:'alarm',gain:.7,send:.25,key:1},{tape:'boom',at:1.42,gain:.55,send:.4}]}),
 countdown:()=>({gap:.1,layers:[{tape:'beep',gain:.6,send:.15},{tape:'thump',gain:.5}]}),
 go:()=>({gap:.1,duck:.35,layers:[{tape:'horn',gain:.5,send:.25},{tape:'thump',rate:.9,gain:.8},{tape:'blast',rate:1.3,gain:.3,decay:.4}]}),
 slam:({power:p})=>({gap:.08,duck:.4,layers:[{tape:'sweepIn',gain:.6},{tape:'boom',at:.18,rate:1.15,gain:mix(.7,1,p),decay:.7,send:.3},{tape:'clash0',at:.18,rate:.72,gain:mix(.35,.6,p),send:.35}]}),
 win:()=>({gap:.5,duck:.3,layers:[{tape:'jingle',gain:.7,send:.3}]}),
 lose:()=>({gap:.5,duck:.4,layers:[{tape:'sigh',gain:.65,send:.3}]}),
 select:()=>({gap:.04,ui:true,layers:[{tape:'blip',gain:.4}]}),
 click:()=>({gap:.03,ui:true,layers:[{tape:'click',rate:vary(.03),gain:.8}]}),
 star:({power:p})=>({gap:.06,ui:true,layers:[{tape:'ping',rate:2**(Math.round(p*4-2)/6),gain:.6,send:.25}]}),
 cheer:({power:p})=>({gap:.4,bus:'ambience',layers:[{tape:'cheer',rate:vary(.04),gain:mix(.4,1,p),send:.2}]}),
 gasp:({power:p})=>({gap:.4,bus:'ambience',layers:[{tape:'gasp',rate:vary(.03),gain:mix(.7,1.1,p),send:.2}]}),
};
