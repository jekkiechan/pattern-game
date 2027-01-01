// What each lesson says, and the clip player the game and the picture guide share.
// scripts/capture-lessons.py records <id>.mp4, <id>.webm, <id>.webp (poster) and
// <id>-steps.webp (three key moments, shown whenever a clip should not or cannot move).
const VERSION=10,FOLDER='assets/lessons/';
const file=name=>`${FOLDER}${name}?v=${VERSION}`;
export const HAND=file('hand.svg');

const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="assets/ui/icons.svg#${name}"/></svg>`;
const shape=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
export const ICONS={
 goal:icon('trophy'),
 launch:shape('<path d="M10.500 1h3v5h-3zM3 8h18l1 3-7 4.500L12.700 23h-1.400L9 15.500 2 11zm4 2-1 .6 4.200 2.500h3.600L18 10.600 17 10z"/>'),
 dash:icon('dash'),
 guard:icon('guard'),
 counter:icon('counter'),
 special:icon('special'),
 clash:shape('<path d="M1 5l8.500 7L1 19l2.800-7zm22 0-8.500 7L23 19l-2.800-7zM10.900 1h2.200l-.3 5h-1.600zm0 22h2.200l-.3-5h-1.600z"/>'),
 gate:shape('<path d="M12.500 3V6.200A6.300 6.300 0 1 0 17.800 11.500H21A9.500 9.500 0 1 1 12.500 3zM15 1h8v8l-2.700-2.700-6.600 6.600-2.600-2.600 6.600-6.600z"/>'),
 steer:shape('<path d="M12 0l4.500 5.500h-3v5h5v-3L24 12l-5.500 4.500v-3h-5v5h3L12 24l-4.500-5.500h3v-5h-5v3L0 12l5.500-4.500v3h5v-5h-3z"/>'),
 hill:shape('<path d="M1 22 23 8v14zM2.500 11.500l2.800-4.300 3.300 2.100 6.300-4.100-2.400-3.700 8.800-.3-4 7.800-1.300-2-7.600 4.900-2.800-1.800-1.100 1.600z"/>'),
 bounce:shape('<path d="M17 2l5.500 7h-3.700c-.6 5-2.800 8.500-6.800 10.500C10.500 15 8 12.700 4.500 13H2v-3h2.500c3.300-.2 5.900 1.400 7.700 4.200 1.700-1.400 2.700-3 3-5.200h-3.700zM2 20h20v2.500H2z"/>'),
 star:icon('star'),
 steps:shape('<path d="M1 17h8v4H1zm7-7h8v4H8zm7-7h8v4h-8z"/>'),
 portal:shape('<path d="M12 1c5.500 0 9 5 9 11s-3.500 11-9 11-9-5-9-11S6.500 1 12 1zm0 4c-3 0-5 3-5 7s2 7 5 7 5-3 5-7-2-7-5-7zm0 3.500L13.300 11l2.700 1-2.700 1-1.300 2.500L10.700 13 8 12l2.700-1z"/>'),
 blast:icon('blast'),key:icon('key'),heart:icon('heart'),part:icon('bolt'),pad:icon('perfect'),trophy:icon('trophy'),clock:icon('clock'),
 play:icon('play'),
 pause:icon('pause'),
 replay:icon('retry'),
};

// drill: the practice step TRY IT opens. steps: words for the three still pictures.
export const LESSONS=[
 {id:'goal',icon:'goal',name:'How to win',line:'Empty their spin. Win twice!',steps:['Full spin','Hit them','They stop!'],
  alt:'Two spinning tops fight in a round arena. Each hit empties the orange spin bar of the rival. The bar runs out, the rival falls over and you win the round.'},
 {id:'launch',icon:'launch',drill:'launch',name:'Launch',line:'Tap in the blue!',keys:['Space'],steps:['Wait…','Blue? Tap!','Extra energy'],
  alt:'A white marker slides over a bar. A finger taps the big yellow Let it rip button when the marker is in the blue middle. The blade drops in with bonus energy.'},
 {id:'dash',icon:'dash',drill:'dash',name:'Dash',line:'Tap to smash into them!',keys:['Q'],steps:['Tap Dash','Zoom!','Smash!'],
  alt:'A finger taps the Dash button. Your blade shoots across the arena and smashes into the rival. The rival loses spin.'},
 {id:'guard',icon:'guard',drill:'guard',name:'Guard',line:'Rival rushing? Tap to block!',keys:['E'],steps:['They rush','Tap Guard','Blocked!'],
  alt:'A warning shows the rival is rushing at you. A finger taps the Guard button. A shield pops up and the hit bounces off.'},
 {id:'counter',icon:'counter',drill:'counter',name:'Counter',line:'Block late. Then hit back!',keys:['E','Q'],steps:['Last second','Perfect!','Hit back!'],
  alt:'The rival rushes in. A finger taps Guard at the very last moment for a perfect guard. The Dash button turns gold and says Counter. The finger taps it and your blade hits back hard.'},
 {id:'special',icon:'special',drill:'special',name:'Special',line:'Gold bar full? Unleash it!',keys:['Space'],steps:['Fill it up','Tap it','Boom!'],
  alt:'The bar on the Special button fills with gold until the button glows. A finger taps it. A giant spirit rises over your blade and unleashes its power.'},
 {id:'clash',icon:'clash',drill:'clash',name:'Spin clash',line:'One tap, as the rings meet!',keys:['Space'],steps:['Wait for it…','Rings meet: tap!','You win it!'],
  alt:'Both blades crash head-on and lock together. A white ring closes on a gold ring. A finger taps the big gold button as they meet. The tap was perfect, and the rival is thrown back.'},
 {id:'gate',icon:'gate',drill:'gate',name:'Knock-out',line:'Low spin? Smash them out!',keys:['Q'],steps:['Almost empty','Dash!','Out!'],
  alt:'The rival has almost no spin left and wobbles next to a red gate. A finger taps Dash. Your blade knocks the rival out through the gate and wins the round.'},
 {id:'steer',icon:'steer',drill:'steer',name:'Steer',line:'Hold to move. Flick to dash.',keys:['W','A','S','D'],steps:['Hold here','It follows','Flick = Dash'],
  alt:'A finger holds a spot in the arena and your blade curves toward it. Then the finger flicks across the arena and your blade dashes that way.'},
 {id:'hill',icon:'hill',drill:'climb',name:'High ground',line:'Climb up. Dash down!',keys:['W','A','S','D','Q'],steps:['Climb the side','Get above them','Dash down!'],
  alt:'A finger holds the high side of the bowl and your blade climbs up there. The rival is below. Arrows light up on the floor, a finger taps Dash, and your blade races downhill into a bigger hit.'},
];
export const SKY_LESSONS=[
 {id:'sky-steer',icon:'bounce',name:'Bounce',line:'Hold a side. Land in the middle!',keys:['←','→'],steps:['Hold right','Fly over','Perfect!'],
  alt:'A Bey bounces by itself. A finger holds the right button and the Bey floats over to the next island. It lands in the middle for a Perfect.'},
 {id:'sky-burst',icon:'star',name:'Air burst',line:'Fill the bar. Jump in the air!',keys:['Space'],steps:['Grab a star','Bar is full','Burst!'],
  alt:'The Bey catches a gold star and the burst bar fills up. A finger taps the gold Burst button and the Bey jumps again in mid-air.'},
 {id:'sky-platforms',icon:'steps',name:'Platforms',line:'Pink breaks. Gold throws you up!',steps:['Blue moves','Pink breaks','Gold = spring'],
  alt:'The Bey lands on a blue airship that slides sideways, then on pink blocks that crumble after one bounce, then on a gold spring that throws it high up.'},
 {id:'sky-bop',icon:'counter',name:'Bop',line:'Land on a Hushling’s head!',steps:['Get above it','Drop down','Bop!'],
  alt:'A small purple Hushling floats beside the islands. The Bey flies over it, lands on its head and bounces up. Gems pop out.'},
 {id:'sky-storm',icon:'special',name:'Storm run',line:'Climb! Do not let it catch you.',steps:['Here it comes','Keep going','Pass a friend!'],
  alt:'A purple storm with angry eyes climbs after the Bey. The Bey hops from island to island and passes the flag of a friend called Gus, 50 meters up.'},
 {id:'sky-portal',icon:'portal',name:'Portal',line:'Flags save you. Reach the portal!',steps:['Touch the flag','Keep climbing','Portal!'],
  alt:'The Bey lands on an island with a green flag, which saves its place. It climbs on and lands in the glowing portal at the top. Stage clear.'},
];
export const FOAM_LESSONS=[
 {id:'foam-blast',icon:'blast',name:'Blast',line:'Run and hold Blast. It aims for you!',keys:['W','A','S','D'],steps:['Slide to run','Hold Blast','Pop!'],
  alt:'A thumb slides the stick and THE PATTERN runs across a toy room. The Blast button is held down. Foam darts fly at three red wind-up toys and they pop.'},
 {id:'foam-key',icon:'key',name:'Hit the key',line:'Tin front? Run round and hit the key!',steps:['Darts bounce off','Run round','Key pop!'],
  alt:'Foam darts bounce off the tin front of a purple toy bull. THE PATTERN runs round behind it and shoots the golden key on its back. It pops.'},
 {id:'foam-roll',icon:'dash',name:'Roll',line:'Roll right through trouble!',keys:['Space'],steps:['Trouble!','Tap Roll','Safe!'],
  alt:'A blue toy spits red balls. A finger taps the green Roll button and THE PATTERN rolls through the balls without losing a heart.'},
 {id:'foam-special',icon:'special',name:'Special',line:'Button gold? Let it go!',keys:['E'],steps:['It is ready','Tap it','Full Pattern!'],
  alt:'Six toys stand around THE PATTERN. A finger taps the gold Special button. Golden darts fly out in every direction and the toys pop.'},
 {id:'foam-pads',icon:'pad',name:'Pads',line:'Stand on the gold pad. Fill it up!',steps:['Step on it','Keep blasting','Pad done!'],
  alt:'THE PATTERN steps on a gold hexagon on the floor. It fills up while he stands there and blasts a toy that comes close. The pad turns blue and the next one lights up.'},
 {id:'foam-rush',icon:'trophy',name:'Endless Rush',line:'Pick a new part after every wave!',steps:['Clear the wave','Pick a part','More darts!'],
  alt:'The last toy of a wave pops. Three cards appear and a finger taps Split Tips. In the next wave three darts fly out at once.'},
];
export const lesson=id=>LESSONS.find(l=>l.id===id)||SKY_LESSONS.find(l=>l.id===id)||FOAM_LESSONS.find(l=>l.id===id);

const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const playing=[];   // clips holding a video, oldest first
let limit=1;
// Decoding several videos at once is what makes phones hot: keep one or two.
export function setClipLimit(n){limit=n;while(playing.length>limit)playing[0].stop();}

// One lesson clip: poster first, the video only when it is wanted.
// States: poster, loading, playing, paused, blocked (tap to play), steps (three still pictures).
export class LessonClip{
 constructor(host,{still=()=>false}={}){
  this.host=host;this.isStill=()=>quiet.matches||still();this.video=null;this.held=false;
  host.classList.add('clip');
  host.innerHTML=`<img class="clip-poster" width="576" height="720" loading="lazy" decoding="async" alt=""><div class="clip-steps" hidden><img width="576" height="720" loading="lazy" decoding="async" alt=""><ol>${'<li><b></b><span></span></li>'.repeat(3)}</ol></div><div class="clip-tools"><button type="button" class="clip-replay" aria-label="Play again from the start">${ICONS.replay}</button><button type="button" class="clip-toggle"></button></div>`;
  const q=s=>host.querySelector(s);this.poster=q('.clip-poster');this.steps=q('.clip-steps');this.strip=this.steps.querySelector('img');this.toggle=q('.clip-toggle');
  this.toggle.onclick=e=>{e.stopPropagation();this.flip();};q('.clip-replay').onclick=e=>{e.stopPropagation();this.replay();};
  host.addEventListener('click',()=>{if(!this.dragged)this.flip();});
  this.strip.onerror=()=>{this.steps.hidden=true;};   // the poster alone still shows the key moment
 }
 set state(value){
  this.host.dataset.state=value;const on=value==='playing'||value==='loading';
  this.toggle.innerHTML=on?ICONS.pause:ICONS.play;this.toggle.setAttribute('aria-label',(on?'Pause ':'Play ')+(this.lesson?.name||'')+' clip');
 }
 get state(){return this.host.dataset.state;}
 // Point the player at a lesson. Nothing but the poster loads until play().
 show(item){
  this.stop();this.lesson=item;this.held=false;
  this.poster.src=file(item.id+'.webp');this.poster.alt=item.alt;
  this.steps.querySelectorAll('li').forEach((li,i)=>{li.firstChild.textContent=i+1;li.lastChild.textContent=item.steps[i];});
  this.pictures(this.isStill());
 }
 pictures(on){
  if(on&&!this.strip.src.includes(this.lesson.id+'-steps'))this.strip.src=file(this.lesson.id+'-steps.webp');
  this.steps.hidden=!on;this.state=on?'steps':'poster';
 }
 // Autoplay unless the player paused it, or prefers still pictures.
 auto(){if(this.held)return;if(this.isStill()){if(this.state!=='playing')this.pictures(true);}else this.play();}
 flip(){if(this.state==='playing'||this.state==='loading'){this.held=true;this.pause();}else{this.held=false;this.play();}}
 replay(){this.held=false;if(this.video)this.video.currentTime=0;this.play();}
 play(){
  if(!this.lesson)return;
  if(!this.video){
   const v=this.video=document.createElement('video');
   // iPhone and iPad only autoplay a muted, inline video, and they need the H.264 file.
   Object.assign(v,{muted:true,defaultMuted:true,loop:true,playsInline:true,disablePictureInPicture:true,preload:'auto',poster:this.poster.src,tabIndex:-1});
   for(const name of ['muted','playsinline','webkit-playsinline','disableremoteplayback'])v.setAttribute(name,'');
   v.setAttribute('aria-hidden','true');   // the poster's text already describes the lesson
   v.innerHTML=`<source src="${file(this.lesson.id+'.mp4')}" type='video/mp4; codecs="avc1.4d401f"'><source src="${file(this.lesson.id+'.webm')}" type='video/webm; codecs="vp9"'>`;
   v.onplaying=()=>{if(this.video===v){this.steps.hidden=true;this.state='playing';}};
   v.lastElementChild.onerror=()=>{if(this.video===v){this.stop();this.pictures(true);}};   // no file worked: three pictures teach it instead
   this.poster.after(v);
  }
  const at=playing.indexOf(this);if(at>=0)playing.splice(at,1);playing.push(this);setClipLimit(limit);
  const v=this.video;if(this.state!=='playing')this.state='loading';
  // Low Power Mode refuses to autoplay: keep the poster and offer a big play button.
  v.play()?.catch(error=>{if(this.video===v&&error.name==='NotAllowedError')this.state='blocked';});
 }
 pause(){this.video?.pause();if(this.video)this.state='paused';}
 // Let go of the file and its decoder.
 stop(){
  const at=playing.indexOf(this);if(at>=0)playing.splice(at,1);
  if(!this.video)return;const v=this.video;this.video=null;v.pause();v.querySelectorAll('source').forEach(s=>s.remove());v.removeAttribute('src');v.load();v.remove();
  if(this.lesson)this.pictures(this.isStill());
 }
}
quiet.addEventListener?.('change',()=>{for(const clip of [...playing])if(quiet.matches)clip.stop();});
document.addEventListener('visibilitychange',()=>{for(const clip of [...playing]){if(document.hidden)clip.pause();else if(!clip.held)clip.play();}});
