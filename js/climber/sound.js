// Every sound is made here, live: no files to load. Perfect landings climb a scale, so a good run plays a tune.
const Sound=(()=>{
 let ctx=null,out=null,music=null,noise=null,song=null,beat=0,due=0,gemAt=0,gemStep=0,on=false;
 const SCALE=[0,2,4,7,9,12,14,16,19,21,24],hz=n=>440*2**((n-69)/12);
 function start(){
  if(ctx)return true;const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;
  try{ctx=new Audio();}catch{return false;}
  const squash=ctx.createDynamicsCompressor();out=ctx.createGain();out.gain.value=.55;out.connect(squash);squash.connect(ctx.destination);music=ctx.createGain();music.gain.value=0;music.connect(out);
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return true;
 }
 function tone(f,{at=0,len=.2,vol=.2,type='sine',to=0,attack=.004,bus=out}={}){
  const t=ctx.currentTime+at,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.02);
 }
 function hiss({at=0,len=.3,vol=.2,from=800,to=3000,q=1.2,type='bandpass'}={}){
  const t=ctx.currentTime+at,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+len*.2);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+len+.02);
 }
 // A wooden bar and its bright overtone.
 const bar=(n,vol=.24,at=0,bus=out)=>{tone(hz(n),{at,vol,len:.42,bus});tone(hz(n)*3.98,{at,vol:vol*.28,len:.12,bus});};
 const many=(notes,gap,play)=>notes.forEach((n,i)=>play(n,i*gap));
 const KINDS={
  land:e=>{if(e.type==='boost')return KINDS.spring();if(e.fresh)bar(67+SCALE[Math.min(10,e.combo-1)],.26);else{tone(170,{to:95,len:.12,vol:.26});hiss({len:.07,vol:.05,from:1800,to:600});}},
  spring:()=>{tone(170,{to:640,len:.3,vol:.26,type:'triangle'});tone(340,{to:1280,len:.24,vol:.08,at:.03});},
  gem:()=>{const t=ctx.currentTime;gemStep=t-gemAt<.5?Math.min(gemStep+1,9):0;gemAt=t;const n=84+SCALE[gemStep];tone(hz(n),{len:.16,vol:.09});tone(hz(n+12),{len:.1,vol:.04,at:.02});},
  star:()=>many([79,83,86,91],.055,(n,at)=>bar(n,.17,at)),
  flow:()=>{many([72,76,79,84,88],.05,(n,at)=>bar(n,.2,at));hiss({len:.6,vol:.07,from:900,to:7000});},
  burst:()=>{hiss({len:.42,vol:.34,from:320,to:4200});tone(130,{to:560,len:.32,vol:.18,type:'sawtooth'});},
  ring:()=>{hiss({len:.4,vol:.16,from:700,to:5200});many([76,83,88],.04,(n,at)=>tone(hz(n),{at,len:.4,vol:.12}));},
  bop:()=>{tone(720,{to:150,len:.13,vol:.32,type:'triangle'});tone(1300,{to:2100,len:.09,vol:.1,at:.07});hiss({len:.09,vol:.14,from:2600,to:900});},
  bump:()=>{tone(190,{to:80,len:.2,vol:.3,type:'square'});},
  crumble:()=>{hiss({len:.34,vol:.26,from:1500,to:240,q:.7});many([0,.07,.13],1,(at)=>tone(150-at*300,{at,len:.08,vol:.13,type:'square'}));},
  orb:e=>{many(e.type==='rocket'?[60,67,72,79]:[74,79,83],.07,(n,at)=>bar(n,.22,at));if(e.type==='rocket')hiss({len:1.3,vol:.3,from:260,to:2600,q:.6});},
  saved:()=>{tone(900,{to:240,len:.12,vol:.25});hiss({len:.5,vol:.22,from:400,to:3400});many([67,72,76],.06,(n,at)=>bar(n,.2,at+.08));},
  checkpoint:()=>many([72,76,79,84],.09,(n,at)=>bar(n,.24,at)),
  rescue:()=>many([72,67,64],.1,(n,at)=>tone(hz(n),{at,len:.24,vol:.2,type:'triangle'})),
  pass:()=>many([79,84,88],.08,(n,at)=>bar(n,.24,at)),
  world:()=>many([60,67,72,76,79],.09,(n,at)=>bar(n,.18,at)),
  wind:()=>hiss({len:1.1,vol:.2,from:300,to:1100,q:2}),
  thunder:()=>{hiss({len:1.1,vol:.32,from:240,to:60,q:.5,type:'lowpass'});},
  clear:()=>{many([72,72,72,76,79,84],.11,(n,at)=>{bar(n,.26,at);tone(hz(n-12),{at,len:.2,vol:.1,type:'triangle'});});},
  over:()=>many([69,65,62,57],.14,(n,at)=>tone(hz(n),{at,len:.34,vol:.2,type:'triangle'})),
  best:()=>many([72,76,79,84,79,84,88],.1,(n,at)=>bar(n,.26,at)),
  tap:()=>tone(520,{to:760,len:.07,vol:.16,type:'triangle'})
 };
 // A quiet loop under the climb: bass, a rolling chord and a wandering bell. Each world has its own root and chords.
 function step(){
  const [root,chords]=song,bar4=Math.floor(beat/8)%4,n=root+chords[bar4],at=due-ctx.currentTime,k=beat%8,tone3=[0,7,12,16,19,16,12,7][k];
  if(k===0)tone(hz(n-24),{at,len:.8,vol:.34,type:'triangle',bus:music});if(k===4)tone(hz(n-12),{at,len:.4,vol:.16,type:'triangle',bus:music});
  tone(hz(n+tone3),{at,len:.32,vol:.12,bus:music});if((beat*7+bar4)%5===0)bar(n+12+SCALE[(beat*3)%7],.1,at,music);beat++;due+=.236;
 }
 return {
  play(kind,e={}){if(!on||!KINDS[kind]||!start())return;ctx.resume?.().catch(()=>{});try{KINDS[kind](e);}catch{}},
  set(value){on=!!value;if(!on&&ctx)ctx.suspend().catch(()=>{});else if(on&&ctx)ctx.resume().catch(()=>{});},
  // Called every frame while someone is climbing; it only ever looks a quarter of a second ahead.
  tune(world,playing,danger=0){
   if(!on||!ctx||ctx.state!=='running')return;song=WORLDS[world].song;music.gain.setTargetAtTime(playing?.34:0,ctx.currentTime,.25);
   if(!playing){due=0;return;}if(due<ctx.currentTime)due=ctx.currentTime+.05;while(due<ctx.currentTime+.25){step();due-=.05*danger;}
  }
 };
})();
