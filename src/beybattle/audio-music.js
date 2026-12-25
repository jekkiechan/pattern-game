// Original adaptive soundtrack: compact note data, a compiler that turns it into per-step events, and a look-ahead player.
import {Tape,glide,hit,midi,path,swell} from './audio-synth.js';

// ---- Instrument tapes ----
const FIFTH=1.4983;
// Electric guitar power chord: three plucked strings into heavy saturation and a speaker-cabinet filter, at double rate to avoid aliasing.
const guitar=(note,seconds,muted,seed)=>rate=>{const t=new Tape(rate*2,seconds,seed),f=midi(note);for(const [ratio,g] of [[1,1],[FIFTH*1.0006,.85],[2.002,.6]])t.string({freq:f*ratio,gain:g,decay:muted?.42:4.5,damp:muted?.5:.18,pick:muted?.45:.7});
 t.filter('high',muted?95:130,.7).drive(muted?9:7).filter('low',4300,.75).filter('low',5200,.7).filter('high',75,.7);return t.half().shape(muted?hit(.004,1.6):path([0,1],[.7,.8],[1,0])).finish(.8);};
const bass=(note,seed)=>rate=>{const t=new Tape(rate,.62,seed);for(const d of [.996,1.004])t.tone({time:.61,freq:midi(note)*d,shape:'saw',gain:.6,env:hit(.006,.9)});t.tone({time:.61,freq:midi(note)*2,shape:'square',gain:.45,env:hit(.006,1.2)});
 return t.filter('low',2300,1.1).drive(5).filter('low',3200).filter('high',80).finish(.8);};
const harp=(note,seed)=>rate=>{const t=new Tape(rate,2.1,seed);t.string({freq:midi(note),decay:2.6,damp:.42,pick:.35});t.string({freq:midi(note)*1.0015,decay:2.2,damp:.5,pick:.25,gain:.6});return t.filter('low',4200).shape(path([0,1],[.6,.8],[1,0])).finish(.8);};
const blipNote=(note,seed)=>rate=>{const t=new Tape(rate,.34,seed);t.tone({time:.33,freq:midi(note),shape:'square',gain:.5,env:hit(.008,2.6)});t.tone({time:.33,freq:midi(note)*1.005,shape:'saw',gain:.4,env:hit(.008,3.2)});return t.filter('low',3600,1.1).finish(.8);};
const hats=(seconds,power,seed)=>rate=>{const t=new Tape(rate,seconds,seed);t.noise({time:seconds,type:'high',freq:7200,q:1,gain:1,env:hit(.004,power)});for(const f of [3170,4210,5390,6130,8210])t.tone({time:seconds,freq:f,shape:'square',gain:.12,env:hit(.004,power)});return t.filter('high',5600).finish(.7);};
export const INSTRUMENTS={
 kick:rate=>{const t=new Tape(rate,.34,51);t.tone({time:.33,freq:u=>50+130*Math.exp(-u*15)+420*Math.exp(-u*95),env:hit(.003,2.6)});t.ring([[1650,.5,.028],[3100,.3,.018]]);t.noise({time:.01,type:'high',freq:1800,gain:.8,env:hit(.05,2)});return t.drive(3.4).finish();},
 snare:rate=>{const t=new Tape(rate,.32,52);t.tone({time:.15,freq:u=>188+90*Math.exp(-u*18),gain:.8,env:hit(.01,2.4)});t.ring([[332,.5,.12],[517,.25,.08]]);t.noise({time:.3,type:'high',freq:1500,q:.8,gain:.85,env:hit(.006,3.4)});return t.drive(1.8).finish();},
 clap:rate=>{const t=new Tape(rate,.26,53);for(const at of [0,.011,.023])t.noise({at,time:.012,freq:1400,q:1.1,gain:1.1,env:hit(.05,1.6)});t.noise({at:.032,time:.22,freq:1500,q:1,gain:1.2,env:hit(.01,3.6)});return t.finish();},
 hat:hats(.06,2.4,54),open:hats(.3,2.2,55),
 shaker:rate=>new Tape(rate,.09,56).noise({time:.09,freq:5600,q:1.2,env:swell(.35,1.2)}).finish(.7),
 tom:rate=>{const t=new Tape(rate,.42,57);t.tone({time:.41,freq:u=>112+95*Math.exp(-u*11),env:hit(.004,2.2)});t.ring([[298,.8,.2],[446,.6,.16],[770,.35,.09]]);t.noise({time:.03,type:'low',freq:2400,gain:.6,env:hit(.05,2)});return t.drive(3).finish();},
 crash:rate=>{const t=new Tape(rate,1.9,58),{random}=t;t.noise({time:1.85,type:'high',freq:u=>3200+2200*u,gain:.9,env:hit(.004,3)});for(let i=0;i<22;i++)t.ring([[2100+random()*6400,.07,.5+random()*1.1]]);return t.finish(.8);},
 riser:rate=>new Tape(rate,1.55,59).noise({time:1.5,freq:u=>420*13**u,q:1.8,env:swell(.98,2)}).finish(.8),
 bell:rate=>{const t=new Tape(rate,1.3,60);for(const [r,a,d] of [[1,1,1.2],[2,.35,.8],[3.01,.2,.4],[5.4,.1,.2]])t.ring([[midi(76)*r,a,d]],{split:.0008});return t.finish(.8);},
 chugL40:guitar(40,.24,true,61),chugR40:guitar(40,.24,true,62),chugL46:guitar(46,.24,true,63),chugR46:guitar(46,.24,true,64),
 openL40:guitar(40,1.7,false,65),openR40:guitar(40,1.7,false,66),openL46:guitar(46,1.7,false,67),openR46:guitar(46,1.7,false,68),
 bass28:bass(28,69),bass35:bass(35,70),harp55:harp(55,71),harp67:harp(67,72),harp79:harp(79,73),arp64:blipNote(64,74),arp76:blipNote(76,75),
};
const ZONES={bass:[28,35],harp:[55,67,79],arp:[64,76],chugL:[40,46],chugR:[40,46],openL:[40,46],openR:[40,46],bell:[76],tom:[45]};

// ---- Live voices, for lines that need legato, vibrato or slow swells ----
const VOICES={// osc: [type, cents, octave, gain]; cut: filter start, peak, resting Hz
 lead:{osc:[['sawtooth',-7,0,.5],['sawtooth',7,0,.5],['square',0,-1,.28]],cut:[1500,5200,3200],q:1.4,attack:.008,sustain:.78,release:.12,vibrato:16,slide:.028},
 harmony:{osc:[['sawtooth',4,0,.6],['square',-4,0,.25]],cut:[1100,3400,2200],q:1,attack:.012,sustain:.75,release:.12,vibrato:12,slide:.028},
 brass:{osc:[['sawtooth',-6,0,.5],['sawtooth',6,0,.5]],cut:[600,4400,2400],q:.9,attack:.018,sustain:.7,release:.16,vibrato:0},
 pad:{osc:[['sawtooth',-9,0,.5],['sawtooth',9,0,.5]],cut:[500,1150,1050],q:.5,attack:.28,sustain:.9,release:.5,vibrato:0},
 flute:{osc:[['triangle',0,0,.8],['sine',3,1,.18]],cut:[1800,3200,2600],q:.5,attack:.045,sustain:.85,release:.22,vibrato:14,slide:.02},
};

// ---- Song data. Lead bars are "note.length" in sixteenths ("-" rests); drum digits are velocities; every bar is 16 steps. ----
const CHORDS={Em:[40,3],G:[43,4],Am:[45,3],B:[47,4],Bm:[47,3],C:[48,4],D:[50,4]};
const DRUMS={
 rock:{kick:'9.....7.9.....5.',snare:'....9.......9...',hat:'7.4.7.4.7.4.7.4.'},
 drive:{kick:'9...8.6.9...8.6.',snare:'....9.......9..3',open:'..6...6...6...6.',hat:'5...5...5...5...'},
 double:{kick:'9.679.6.9.679.6.',snare:'....9..3....9.35',hat:'7464746474647464',open:'..5...5...5...5.'},
 half:{kick:'9.....6.........',snare:'........9.......',hat:'6...4...6...4.3.'},
 fill:{kick:'9.....7.9.......',snare:'....9.....567789',tom:'........87......',hat:'7.4.7.4.'},
 groove:{kick:'8.....5...7.....',clap:'....7.......7...',shaker:'5.365.365.365.36'},
 war:{tom:'9..7..8.5..7..6.',kick:'9.......7.......'},
 roll:{tom:'9..7..8.5..7..6.',kick:'9.......7.......',snare:'2222333344445555'},
 surge:{tom:'9.7.8.7.8.7.9.8.',kick:'9...7...8...8...',snare:'5555666677788899'},
 pulse:{kick:'7..5............',hat:'3...2...3...2...'},
 parade:{kick:'9.....7.9...7...',snare:'....9..4....9.45',hat:'6.4.6.4.6.4.6.4.'},
};
const GUITAR={gallop:'O..xx.xxO..xx.O.',riff:'O.xxO.xxO.xxO.O.',power:'O.....O.O..O..O.',ring:'O...............',stab:'O..O..O.O...x.xx'};
const BASS={drive:'9.6.8.6.9.6.8.6.',gallop:'9.679.679.679.67',funk:'9..6..8...7.5.6.',long:'8.......5.......'};
const ARP={run:'0123212343212321',high:'0242324252423212',sparse:'0..2..4..3..2.1.'};// each digit picks a chord tone
const RIFF='E4.2 -.2 E4.2 G4.2 -.2 A4.2 B4.4 | B4.2 A4.2 G4.2 E4.2 D4.2 E4.6 | C5.2 -.2 C5.2 B4.2 -.2 G4.2 E4.4 | F#4.2 G4.2 A4.2 F#4.2 D4.4 A4.4 | E4.2 -.2 E4.2 G4.2 -.2 A4.2 B4.4 | D5.3 B4.3 A4.2 G4.4 B4.4 | C5.3 D5.3 E5.2 G5.4 E5.4 | D#5.6 F#5.2 B4.8';
const ANSWER='E5.2 -.2 E5.2 D5.2 -.2 B4.2 G4.4 | B4.2 D5.2 B4.2 A4.2 G4.2 E4.6 | C5.2 -.2 C5.2 E5.2 -.2 D5.2 C5.4 | D5.2 E5.2 F#5.2 D5.2 A4.8 | G5.3 F#5.3 E5.2 B4.8 | G5.2 F#5.2 E5.2 F#5.2 G5.4 B5.4 | A5.3 G5.3 E5.2 C5.4 E5.4 | F#5.6 D#5.2 B4.4 D#5.4';
const HERO='B4.3 E5.3 F#5.2 G5.6 A5.2 | G5.3 F#5.3 E5.2 E5.4 C5.2 D5.2 | D5.3 G5.3 A5.2 B5.6 A5.2 | A5.3 G5.3 F#5.2 D5.6 -.2 | B4.3 E5.3 F#5.2 G5.6 A5.2 | G5.3 A5.3 B5.2 C6.6 B5.2 | A5.3 C6.3 B5.2 A5.6 G5.2 | ';
const VERSE={chords:'Em Em C D Em Em C B',bass:'drive'},CHORUS={chords:'Em C G D Em C Am B',drums:'drive',guitar:'power',bass:'drive',arp:'high',pad:true};
const BRIDGE={chords:'Am Em C G Am Em C B',drums:'half',guitar:'ring',bass:'long',arp:'run',pad:true,lead:'E5.8 C5.4 D5.4 | B4.12 G4.4 | C5.8 E5.4 D5.4 | B4.8 D5.8 | E5.8 A5.4 G5.4 | G5.6 F#5.2 E5.8 | E5.4 F#5.4 G5.4 A5.4 | B5.6 A5.2 F#5.4 D#5.4'};
export const SONGS={
 battle:{bpm:150,gain:.28,sections:[
  {...VERSE,drums:'rock',guitar:'gallop',lead:RIFF,arp:'sparse',arpMin:.55},
  {...CHORUS,lead:HERO+'F#5.6 D#5.2 F#5.4 B5.4'},
  {...VERSE,drums:'rock',guitar:'riff',lead:ANSWER,arp:'run',arpMin:.3},
  BRIDGE,
  {...CHORUS,lead:HERO+'F#5.4 B5.4 D#6.8',harmony:true}]},
 final:{bpm:160,key:2,gain:.29,sections:[
  {...CHORUS,drums:'double',bass:'gallop',guitar:'riff',lead:HERO+'F#5.6 D#5.2 F#5.4 B5.4',harmony:true},
  {...VERSE,drums:'double',bass:'gallop',guitar:'stab',lead:ANSWER,arp:'high',pad:true},
  {...CHORUS,drums:'double',bass:'gallop',guitar:'riff',lead:HERO+'F#5.4 B5.4 D#6.8',harmony:true}]},
 intro:{bpm:160,gain:.55,loop:5,sections:[
  {chords:'Em C',drums:'war',bass:'long',brass:['E3 B3 G4 B4','C3 G3 G4 C5']},
  {chords:'D',drums:'roll',bass:'long',brass:['D3 A3 F#4 D5'],beat:'9.....7.8.......'},
  {chords:'B',drums:'surge',bass:'drive',brass:['B2 F#3 B4 D#5'],beat:'9.....7.8...8...',riser:true,noFill:true},
  {chords:'Em Em Em C Em Em C D',drums:'pulse',noFill:true,crash:true,pad:true,arp:'sparse',arpGain:.6,brass:['E3 B3 G4 E5'],beat:'9...............',hold:14}]},
 menu:{bpm:104,gain:.28,swing:.14,fade:.8,sections:[
  {chords:'Em C G D',drums:'groove',bass:'funk',pluck:true,pad:true,noFill:true},
  {chords:'Em C G D',drums:'groove',bass:'funk',pluck:true,pad:true,noFill:true,bell:'B4.3 E5.3 F#5.2 G5.8 | E5.3 D5.3 C5.2 G4.8 | B4.3 D5.3 E5.2 D5.8 | A4.3 B4.3 A4.2 F#4.8'},
  {chords:'Am C Em D',drums:'groove',bass:'funk',pluck:true,pad:true,noFill:true,arp:'sparse',arpGain:.5,bell:'C5.3 E5.3 D5.2 C5.4 A4.4 | G4.3 C5.3 D5.2 E5.8 | G5.3 F#5.3 E5.2 B4.8 | D5.6 E5.2 F#5.8'},
  {chords:'C D Em G C Am D D',drums:'groove',bass:'funk',pluck:true,pad:true,noFill:true,arp:'sparse',arpGain:.5,flute:'E5.3 D5.3 C5.2 E5.8 | F#5.3 E5.3 D5.2 A4.8 | G5.6 F#5.2 E5.8 | D5.12 -.4 | E5.3 D5.3 C5.2 G4.8 | C5.3 D5.3 E5.2 A5.8 | F#5.4 E5.4 D5.4 A4.4 | -.16'}]},
 story:{bpm:80,gain:.4,fade:1.2,sections:[
  {chords:'G D Em C G C Am D',harp:true,pad:true,flute:'B4.8 D5.8 | A4.12 -.4 | G4.8 B4.8 | E5.6 D5.2 C5.8 | D5.12 B4.4 | C5.8 E5.8 | C5.6 B4.2 A4.8 | A4.12 -.4'},
  {chords:'Em Bm C G Am D G G',harp:true,pad:true,flute:'E5.8 G5.8 | F#5.12 D5.4 | E5.8 C5.4 D5.4 | B4.16 | C5.8 E5.8 | D5.6 C5.2 A4.8 | G4.12 B4.4 | -.16'}]},
 victory:{bpm:132,gain:.42,loop:4,sections:[
  {chords:'G C D G',drums:'parade',bass:'drive',pad:true,crash:true,fanfare:'9.....8.9.......',lead:'G4.2 B4.2 D5.4 G5.2 F#5.2 G5.4 | A5.3 G5.3 E5.2 G5.8 | F#5.3 G5.3 A5.2 D5.4 F#5.4 | G5.16'},
  {chords:'G D Em C G D C D',drums:'groove',bass:'funk',pluck:true,pad:true,noFill:true,level:.5,bell:'D5.6 B4.2 G4.8 | A4.6 F#4.2 D5.8 | B4.6 G4.2 E5.8 | C5.6 D5.2 E5.8 | D5.6 E5.2 G5.8 | F#5.6 E5.2 D5.8 | E5.6 D5.2 C5.8 | D5.12 -.4'}]},
 defeat:{bpm:76,gain:.4,loop:4,sections:[
  {chords:'Em C Am D',pad:true,harp:true,flute:'B4.4 A4.4 G4.8 | G4.4 F#4.4 E4.8 | C5.4 B4.4 A4.8 | A4.6 B4.2 D5.8'},
  {chords:'G C G D Em C D G',pad:true,harp:true,level:.7,flute:'B4.12 D5.4 | E5.8 C5.8 | D5.12 -.4 | A4.12 -.4 | G4.8 B4.8 | C5.8 E5.8 | D5.6 C5.2 A4.8 | B4.12 -.4'}]},
};

// ---- Compiler ----
const NAMES={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
const noteNumber=name=>{const [,letter,octave]=/^([A-G]#?)(\d)$/.exec(name);return 12*(+octave+1)+NAMES[letter];};
// All chord tones between two MIDI notes, low to high.
function tones(chord,low,high){
 const [root,third]=CHORDS[chord],classes=[0,third,7].map(n=>(root+n)%12),out=[];
 for(let n=low;n<=high;n++)if(classes.includes(n%12))out.push(n);
 return out;
}
const beats=(pattern,add)=>[...pattern].forEach((c,i)=>{if(c>'0'&&c<='9')add(i,c/9);});
// Returns {steps,loop,chords,length}: `steps` lists the events of every sixteenth, `length` is a sixteenth in seconds.
// An event is {inst,note,len,vel,min}; `min` is the battle energy it needs before it joins the arrangement.
export function compile(song){
 const steps=[],allChords=[];
 for(const section of song.sections){
  const chords=section.chords.split(' '),base=steps.length;for(let i=0;i<chords.length*16;i++)steps.push([]);
  const add=(bar,step,inst,note,len,vel=1,min=0)=>steps[base+bar*16+step].push({inst,note:note&&note+(song.key||0),len,vel:vel*(section.level||1),min});
  for(const inst of ['lead','flute','bell'])section[inst]?.split('|').forEach((bar,b)=>{
   let at=0;for(const token of bar.trim().split(' ')){
    const cut=token.lastIndexOf('.'),name=token.slice(0,cut),len=+token.slice(cut+1),vel=at%8?.9:1;
    if(name!=='-'){const note=noteNumber(name);add(b,at,inst,note,len,vel);if(section.harmony)add(b,at,'harmony',tones(chords[b],40,note-3).pop(),len,vel);}
    at+=len;}
   if(at!==16)throw Error(`Bar ${b} of ${inst} has ${at} steps`);});
  chords.forEach((chord,b)=>{allChords.push(chord);arrange(section,chord,b,chords.length,(...event)=>add(b,...event));});
 }
 return{steps,loop:(song.loop||0)*16,chords:allChords,length:60/song.bpm/4};
}
// The accompaniment of one bar, derived from its chord and the section's pattern names.
function arrange(section,chord,bar,bars,add){
 const [root,third]=CHORDS[chord],kit=DRUMS[section.drums&&bar===bars-1&&!section.noFill?'fill':section.drums],voicing=section.brass?.[bar];
 for(const part in kit)beats(kit[part],(i,v)=>add(i,part,part==='tom'?(i%8<3?45:i%3?42:40):0,1,v));
 if(bar===0&&(section.crash||section.guitar&&section.drums))add(0,'crash',0,1,.8);
 if(section.riser)add(0,'riser',0,16);
 if(section.guitar){const pattern=GUITAR[section.guitar];[...pattern].forEach((c,i)=>{if(c==='.')return;
  const next=pattern.slice(i+1).search(/[Ox]/),len=next<0?16-i:next+1;for(const side of ['L','R'])add(i,(c==='O'?'open':'chug')+side,root,len,c==='O'?1:.8);});}
 if(section.bass)beats(BASS[section.bass],(i,v)=>add(i,'bass',root-12+(section.bass==='funk'&&i===8?12:0),{long:8,gallop:1}[section.bass]||2,v));
 if(section.pad)for(const pc of [0,third,7])add(0,'pad',55+(root+pc+41)%12,16,.8);// nearest inversion from G3 up, so chords move smoothly
 if(section.arp){const set=tones(chord,64,92);[...ARP[section.arp]].forEach((c,i)=>{if(c!=='.')add(i,'arp',set[+c],1,(i%4?.7:1)*(section.arpGain||1),section.arpMin||0);});}
 if(section.pluck)for(const i of [2,6,10,13])for(const note of tones(chord,59,72).slice(-3))add(i,'harp',note,2,i===13?.4:.6);
 if(section.harp){const set=[root>47?root:root+12,...tones(chord,59,84)];[0,2,3,5,4,3,2,3].forEach((index,i)=>add(i*2,'harp',set[index],4,i?.65:1));}
 if(voicing)beats(section.beat||'9.......7.......',(i,v)=>{for(const name of voicing.split(' '))add(i,'brass',noteNumber(name),section.hold||(i?2:5),v);});
 if(section.fanfare)beats(section.fanfare,(i,v)=>{for(const note of tones(chord,52,69).slice(-4))add(i,'brass',note,i===8?6:2,v*.8);});
}
const compiled={};

// ---- Player ----
const CHANNELS={// gain, pan, reverb send, echo send
 kick:[.8,0,0],snare:[.86,0,.14],clap:[1,0,.16],hat:[1,.18,0],open:[.62,.18,.04],shaker:[.8,-.2,0],tom:[.9,-.1,.2],crash:[.5,.1,.2],riser:[.45,0,.2],
 openL:[.38,-.6,.06],openR:[.38,.6,.06],chugL:[.44,-.6,.02],chugR:[.44,.6,.02],bass:[1,0,0],lead:[.3,0,.16,.3],harmony:[.3,.12,.16,.2],brass:[.36,0,.25],
 pad:[.13,0,.2],flute:[.32,0,.3,.22],bell:[.5,.06,.28,.25],harp:[.55,-.08,.24],arp:[.25,.3,.12,.35],
};
// Plays one song from a start time. The owner calls pump() regularly and stop() to fade it out; it then frees itself.
export class Player{
 constructor({ctx,tape,music,reverb},name,at,step=0){
  const song=SONGS[name],score=compiled[name]||=compile(song);
  Object.assign(this,{ctx,tape,name,song,score,step,next:at,energy:.5,active:new Set(),channels:{},lastNote:{},dead:false});
  this.out=ctx.createGain();this.wet=ctx.createGain();
  for(const [node,target] of [[this.out,music],[this.wet,reverb]]){node.gain.value=0;node.gain.setValueAtTime(0,at);node.gain.setTargetAtTime(song.gain,at,(song.fade||.03)/4);node.connect(target);}
  this.vibrato=ctx.createOscillator();this.vibrato.frequency.value=5.7;this.vibrato.start(at);
  // Dotted-eighth echo for the melody instruments.
  this.echo=ctx.createDelay(1);const back=ctx.createGain(),tone=ctx.createBiquadFilter();this.echo.delayTime.value=score.length*3;back.gain.value=.34;tone.type='lowpass';tone.frequency.value=2400;
  this.echo.connect(tone);tone.connect(back);back.connect(this.echo);tone.connect(this.out);this.fixed=[this.out,this.wet,this.echo,back,tone,this.vibrato];
 }
 channel(name){
  if(this.channels[name])return this.channels[name];
  const [gain,pan,send=0,echo=0]=CHANNELS[name],c=this.ctx,node=c.createGain();let tail=node;node.gain.value=gain;this.fixed.push(node);
  if(pan&&c.createStereoPanner){tail=c.createStereoPanner();tail.pan.value=pan;node.connect(tail);this.fixed.push(tail);}
  tail.connect(this.out);
  for(const [amount,target] of [[send,this.wet],[echo,this.echo]])if(amount){const tap=c.createGain();tap.gain.value=amount;node.connect(tap);tap.connect(target);this.fixed.push(tap);}
  return this.channels[name]=node;
 }
 // Schedules every step that starts before `horizon`. Steps missed during a long main-thread stall are skipped, never bunched up.
 pump(horizon,now=0){
  const {steps,loop,length}=this.score,swing=(this.song.swing||0)*length;
  while(this.next<horizon){
   if(this.next>=now-.04){const at=Math.max(this.next+(this.step%2?swing:0),now);for(const e of steps[this.step])if(e.min<=this.energy)(VOICES[e.inst]?this.sing:this.strike).call(this,e,at,e.len*length);}
   this.next+=length;if(++this.step===steps.length)this.step=loop;
  }
 }
 // Remembers a source until it ends, then unplugs its nodes; a stopped player frees itself with its last source.
 track(source,nodes){
  this.active.add(source);
  source.onended=()=>{for(const node of nodes)node.disconnect();this.active.delete(source);if(this.dead&&!this.active.size)this.release();};
 }
 // Tape instruments: drums, guitars, bass, plucks.
 strike(e,t,length){
  const c=this.ctx,src=c.createBufferSource(),level=c.createGain(),zones=ZONES[e.inst];let name=e.inst,rate=1;
  if(zones){const zone=zones.reduce((a,b)=>Math.abs(b-e.note)<Math.abs(a-e.note)?b:a);rate=2**((e.note-zone)/12);if(zones.length>1)name+=zone;}
  src.buffer=this.tape(name);src.playbackRate.value=rate;level.gain.setValueAtTime(e.vel*(.95+Math.random()*.05),t);let end=t+src.buffer.duration/rate;
  if(/^(openL|openR|bass)$/.test(e.inst)){level.gain.setTargetAtTime(0,t+length*.92,.014);end=Math.min(end,t+length*.92+.12);}// damped by the player's hand
  src.connect(level);level.connect(this.channel(e.inst));src.start(t);src.stop(end);this.track(src,[src,level]);
 }
 // Live oscillator voices, for lines that need legato, vibrato or slow swells.
 sing(e,t,length){
  const c=this.ctx,v=VOICES[e.inst],amp=c.createGain(),filter=c.createBiquadFilter(),freq=midi(e.note),end=t+length*.94,rise=Math.min(v.attack,length*.5),bright=t+Math.max(.03,v.attack*1.6),nodes=[amp,filter];
  filter.type='lowpass';filter.Q.value=v.q;filter.frequency.setValueAtTime(v.cut[0],t);filter.frequency.linearRampToValueAtTime(v.cut[1],bright);filter.frequency.setTargetAtTime(v.cut[2],bright,.16);
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(e.vel,t+rise);amp.gain.setTargetAtTime(e.vel*v.sustain,t+rise,.12);amp.gain.setTargetAtTime(0,end,v.release/4);
  filter.connect(amp);amp.connect(this.channel(e.inst));let wobble=null;
  if(v.vibrato&&length>.28){wobble=c.createGain();wobble.gain.setValueAtTime(0,t+.14);wobble.gain.linearRampToValueAtTime(v.vibrato,t+.4);this.vibrato.connect(wobble);nodes.push(wobble);}
  const last=this.lastNote[e.inst],from=v.slide&&last&&t-last.end<.06?last.freq:0;this.lastNote[e.inst]={freq,end};// connected notes slide into each other
  v.osc.forEach(([type,cents,octave,gain],i)=>{
   const osc=c.createOscillator(),part=c.createGain(),scale=2**octave;osc.type=type;osc.detune.value=cents;part.gain.value=gain;
   osc.frequency.setValueAtTime((from||freq)*scale,t);if(from)osc.frequency.exponentialRampToValueAtTime(freq*scale,t+v.slide);
   wobble?.connect(osc.detune);osc.connect(part);part.connect(filter);osc.start(t);osc.stop(end+v.release*2);this.track(osc,i?[osc,part]:[osc,part,...nodes]);});
 }
 beat(){return this.next+(-this.step&3)*this.score.length;}// time of the next beat
 stop(at,fade){
  this.dead=true;for(const node of [this.out,this.wet])glide(node.gain,0,at,fade/5);
  for(const source of this.active)try{source.stop(at+fade*1.4);}catch{/* already finished */}
  if(!this.active.size)this.release();
 }
 release(){this.vibrato.stop();for(const node of this.fixed)node.disconnect();}
}
