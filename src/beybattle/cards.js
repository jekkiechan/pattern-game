// Collector cards: one blade, its art, its three numbers and its move in its tier's metal. Everything on a card
// is read from the roster and the combat numbers. There is no overall score on purpose: blades of one role are
// equals and a tier is not strength, so the tier's emblem stands where other games print a rating.
import {ROSTER,ROLES,STAT_NAMES,BLADE_TIERS,WILD,bladeStats,factNumber,moveFacts,moveLine,moveTime,moveTip,tierRank} from './roster.js';
import {tierClass,tierMark,roleMark,spiritArt,bladeArt,isStrongest} from './tiers.js';
import {icon} from '../shared/icons.js';
const STAT_ROLES=['attack','defense','stamina'];
export const title=name=>name.toLowerCase().replace(/(^|[\s:-])\w/g,c=>c.toUpperCase());
// The best number wears its role's colour: what this blade is good at, at a glance. A gold number is above
// what the role gives, which only THE PATTERN has.
function numbers(cfg){
 const stats=bladeStats(cfg),usual=bladeStats({role:cfg.role}),top=Math.max(...stats),even=stats.every(n=>n===top);
 return stats.map((n,i)=>`<span class="${n===top&&!even&&!cfg.profile?'best':''} ${n>usual[i]?'extra':''}" style="--rc:${ROLES[STAT_ROLES[i]].color}"><b>${n}</b>${roleMark(STAT_ROLES[i])}<em>${STAT_NAMES[i]}</em><u style="--n:${n};--base:${Math.min(n,usual[i])}"></u></span>`).join('');
}
// Legendary and up are `rich`: three rings of metal, a gem on the point and a spirit that climbs out of the frame.
// Mythical and up (`shiny`) add foil, a glow and stars. All of it is a picture: the numbers stay as they are.
const STARS=[[90,9,11],[6,47,9],[95,38,8],[20,3,8],[94,60,7],[3,70,8],[97,72,9]];
const metal=(tier,inside)=>`<span class="tier-frame ${tierClass(tier)}"><span class="bc-inlay"><span class="bc-line"><span class="tier-face">${inside}</span></span></span></span>`;
const richness=tier=>{const rank=tierRank(tier);return `${tierClass(tier)} ${rank>5?'rich':''} ${rank>6?'shiny':''}`;};
const stars=tier=>STARS.slice(0,Math.max(0,tierRank(tier)*2-11)).map(([x,y,size],i)=>`<s class="bc-star" style="left:${x}%;top:${y}%;--s:${size};--d:${-i*.7}s">${icon('special')}</s>`).join('');
// Sized entirely by its own width (cqw), so the same card works in a grid of three and filling an iPad.
export function beyCard(id,classes=''){
 const c=ROSTER[id],spirit=spiritArt(id),rich=!!spirit,img=(kind,src)=>`<img class="${kind}" src="${src}" alt="" loading="lazy" decoding="async" draggable="false">`;
 return `<span class="bey-card ${richness(c.tier)} ${classes}">${rich?'<span class="bc-burst"></span>':''}${metal(c.tier,rich?'<span class="bc-foil"></span>':'')}${spirit?img('spirit',spirit):''}${img('blade',bladeArt(id))}
  <span class="bc-rank">${tierMark(c.tier)}<span style="color:${ROLES[c.role].color}">${roleMark(c.role)}</span></span>
  <span class="bc-words"><small>${BLADE_TIERS[c.tier].label} tier</small><b data-long="${c.name.length>15}" data-text="${c.name}">${c.name}</b><i>${icon('special')}${c.specialName}</i><span class="bc-move">${headline(c)}</span></span>
  <span class="bc-stats">${numbers(c)}</span>${rich?'<span class="bc-gem"></span>':''}${stars(c.tier)}</span>`;
}
// The move's numbers on the front.
const headline=c=>c.special==='chaos'?'<span>1 of 4 moves</span>':moveFacts(c).filter(f=>f.n!==undefined).map(f=>`<span style="--rc:${ROLES[f.stat].color}">${roleMark(f.stat)}<small>${f.word}</small>${factNumber(f)}</span>`).join('');
// One effect as a picture. Spin is drawn as the bar from a battle, 100 long, with the piece the move takes or gives;
// a shield fills up to the share of a hit it stops.
function meter(f,time){
 const n=Math.abs(f.n),spin=!f.unit,said=f.kind==='hit'?`Takes ${Math.round(n)} spin from your rival`:f.kind==='heal'?`Gives you ${Math.round(n)} spin`:f.kind==='block'?`Blocks ${Math.round(n)} percent of a hit`:`Sends ${Math.round(n)} percent of a hit back`;
 return `<div class="move-meter ${f.kind}" role="img" aria-label="${said}" style="--rc:${ROLES[f.stat].color};--k:${n.toFixed(1)}%"><span class="mm-mark">${roleMark(f.stat)}</span><span class="mm-label">${f.label}${time&&f.kind==='block'?` <em>for ${time}s</em>`:''}</span><i class="${spin?'spin':''}"><s></s></i><b>${factNumber(f)}</b></div>`;
}
const wildRow=c=>kind=>{const facts=moveFacts(c,kind);return `<div class="wild-row"><b>${{rush:'Rush',wave:'Blast',guard:'Shield',mend:'Heal'}[kind]}</b>${facts.map(f=>`<span style="--rc:${ROLES[f.stat].color}">${roleMark(f.stat)}${f.n===undefined?f.word:factNumber(f)}</span>`).join('')}</div>`;};
// The front says how strong; the back says what the move does and when to use it.
function back(id){
 const c=ROSTER[id],role=ROLES[c.role],rich=!!spiritArt(id),facts=moveFacts(c),time=moveTime(c.special),push=facts.some(f=>f.kind==='push');
 return `<div class="bey-card bc-back ${richness(c.tier)}">${rich?'<span class="bc-burst"></span>':''}${metal(c.tier,'')}<div class="bc-info">
  <p class="bc-kind"><span>${c.name}</span><span>${isStrongest(id)?'#1 of all 33':'No. '+(id+1)}</span></p>
  <h3 data-long="${c.specialName.length>15}">${icon('special')}<span>${c.specialName}</span></h3><p id="special-desc">${moveLine(c)}</p>
  <div class="move-meters">${facts.length?facts.filter(f=>f.n!==undefined).map(f=>meter(f,time)).join(''):WILD.map(wildRow(c)).join('')}</div>
  ${push?`<p class="move-tags"><span>${icon('dash')}Knocks them away</span></p>`:''}
  <div class="bc-tips"><p><b>${icon('bulb')}Best time</b>${moveTip(c)}</p><p id="role-tip"><b><span style="color:${role.color}">${roleMark(c.role)}</span>${role.label} blade</b>${role.tip}</p></div>
 </div>${rich?'<span class="bc-gem"></span>':''}</div>`;
}
// The card, big enough to hold: it turns with your finger, all the way round, and a flick sends it spinning.
// A tap turns it over. It always comes to rest on its front or its back.
const HALF=180,LEAN=16;
export class CardViewer{
 // `action` names what the big button does with a blade: use it, or how to win it.
 constructor(dialog,{motion,pick,sound,action}){
  this.dialog=dialog;this.action=action;this.motion=motion;this.pick=pick;this.sound=sound;this.list=[];this.angle=0;this.busy=0;this.spun=false;
  const q=s=>dialog.querySelector(s);this.el={card:q('.card-turn'),space:q('.card-space'),front:q('.card-front'),back:q('.card-back'),flip:q('#card-flip'),prev:q('#card-prev'),next:q('#card-next'),pick:q('#card-pick'),name:q('#card-name'),count:q('#card-count')};
  this.el.flip.onclick=()=>this.turn();this.el.prev.onclick=()=>this.step(-1);this.el.next.onclick=()=>this.step(1);
  this.el.pick.onclick=()=>{const id=this.id,rival=this.rival;dialog.close();if(!rival)this.pick(id);};
  dialog.addEventListener('keydown',e=>{const by={ArrowLeft:-1,ArrowRight:1}[e.key];if(by&&this.list.length>1){e.preventDefault();this.step(by);this.sound.play('select');}});
  this.handle();
 }
 handle(){
  const card=this.el.card;let from=null;
  const drop=()=>{from=null;this.settle(this.angle);};
  card.addEventListener('pointerdown',e=>{
   if(e.button||from)return;
   const box=this.el.space.getBoundingClientRect(),turn=this.now();this.swing?.cancel();
   from={id:e.pointerId,x:e.clientX,y:e.clientY,w:box.width,h:box.height,turn,moved:false,trail:[[e.timeStamp,e.clientX]]};
   card.setPointerCapture(e.pointerId);
   if(this.motion())this.pose(turn,0);   // catch it where it is, even mid-spin
  });
  card.addEventListener('pointermove',e=>{
   if(!from){if(e.pointerType==='mouse'&&this.motion())this.glance(e);return;}
   if(e.pointerId!==from.id)return;
   const dx=e.clientX-from.x,dy=e.clientY-from.y;if(Math.hypot(dx,dy)>9)from.moved=true;if(!from.moved)return;
   from.trail.push([e.timeStamp,e.clientX]);while(from.trail.length>2&&e.timeStamp-from.trail[0][0]>90)from.trail.shift();
   if(this.motion())this.pose(from.turn+dx/from.w*HALF,Math.max(-1,Math.min(1,dy/from.h*2)));
  });
  card.addEventListener('pointerup',e=>{
   if(e.pointerId!==from?.id)return;const {trail:[[t0,x0]],w,x,turn,moved}=from,was=this.over,rest=Math.round(turn/HALF)*HALF;from=null;
   if(!moved)this.settle(rest+HALF);
   else{
    // A flick carries on for a quarter of a second, up to two whole turns.
    const dx=e.clientX-x,speed=e.timeStamp-t0>150?0:(e.clientX-x0)/w*HALF/Math.max(16,e.timeStamp-t0);
    if(this.motion()){
     const to=Math.round((this.angle+Math.max(-540,Math.min(540,speed*260)))/HALF)*HALF,far=this.angle-rest;
     this.settle(to===rest&&Math.abs(far)>50&&speed*far>=0?rest+Math.sign(far)*HALF:to);   // a third of a turn is enough to mean it, unless flicked back
    }
    else this.settle(rest+(Math.abs(dx)>40?Math.sign(dx)*HALF:0));   // reduced motion: a swipe turns it over at once
    if(this.over!==was||Math.abs(dx)>w/3)this.learned();
   }
   if(this.over!==was)this.sound.play('select');
  });
  for(const type of ['pointercancel','lostpointercapture'])card.addEventListener(type,e=>{if(from&&e.pointerId===from.id)drop();});   // a second finger's events reach the card too
  card.addEventListener('pointerleave',()=>{if(!from&&this.glancing)this.settle(this.angle);});
 }
 // A mouse passing over tips the card towards it, like light on foil.
 glance(e){
  if(performance.now()<this.busy)return;   // still turning
  const r=this.el.space.getBoundingClientRect(),at=(v,a,size)=>Math.max(-1,Math.min(1,(v-a)/size*2-1));
  this.glancing=true;this.pose(Math.round(this.angle/HALF)*HALF+at(e.clientX,r.left,r.width)*LEAN,at(e.clientY,r.top,r.height)*.7,false);
 }
 // The angle on screen right now, which mid-spin is not yet the one it is heading for.
 now(){const m=new DOMMatrix(getComputedStyle(this.el.card).transform),seen=Math.atan2(m.m31,m.m11)*180/Math.PI,off=seen-this.angle;return this.angle+off-Math.round(off/360)*360;}
 pose(angle,y,keep=true){
  const s=this.el.card.style;if(keep)this.angle=angle;
  this.el.card.classList.add('held');s.setProperty('--turn',angle.toFixed(2)+'deg');s.setProperty('--lx',Math.sin(angle*Math.PI/180).toFixed(3));s.setProperty('--ly',y.toFixed(3));
 }
 settle(angle){
  const from=this.now(),to=Math.round(angle/HALF)*HALF;this.glancing=false;
  const time=Math.round(Math.min(1300,380+Math.abs(to-from)*1.6));
  this.pose(to,0);this.el.card.style.setProperty('--spin-time',time+'ms');this.el.card.classList.remove('held');this.busy=performance.now()+time;
  this.over=Math.abs(to/HALF)%2===1;this.el.front.setAttribute('aria-hidden',this.over);this.el.back.setAttribute('aria-hidden',!this.over);
  this.el.card.classList.toggle('over',this.over);this.el.flip.setAttribute('aria-pressed',this.over);
 }
 // The hint goes once they have done it.
 learned(){this.spun=true;if(!this.rival)this.el.count.innerHTML='';}
 // `list` is what the arrows leaf through. A rival's card is only to read.
 open(id,{list=[id],rival=false}={}){
  this.list=list.includes(id)?list:[id,...list];this.rival=rival;
  this.dialog.classList.toggle('single',this.list.length<2);
  this.show(id);this.dialog.showModal();
  // It swings in, so you can see that it turns.
  if(this.motion())this.swing=this.el.card.animate([{transform:'rotateY(-96deg)'},{transform:'rotateY(20deg)',offset:.62},{transform:'rotateY(-6deg)',offset:.84},{transform:'rotateY(0deg)'}],{duration:720,easing:'ease-out'});
 }
 show(id){
  this.id=id;const c=ROSTER[id];
  this.dialog.className=this.dialog.className.replace(/\bt-\w+/g,'').trim()+' '+tierClass(c.tier);
  this.el.front.innerHTML=beyCard(id);this.el.back.innerHTML=back(id);
  const [attack,defense,stamina]=bladeStats(c);
  this.el.name.textContent=`${title(c.name)}. ${BLADE_TIERS[c.tier].label} tier, ${ROLES[c.role].label}. Attack ${attack}, Defense ${defense}, Stamina ${stamina}. Special move: ${c.specialName}. ${moveLine(c)}`;
  this.el.pick.querySelector('b').textContent=this.rival?'Got it!':this.action(id);
  this.el.count.innerHTML=this.rival?'<b>Your rival</b>':this.spun?'':`<span>${icon('retry')}Drag to spin</span>`;
  this.swing?.cancel();this.pose(0,0);this.settle(0);
 }
 turn(){this.settle(this.angle+HALF);}
 step(by){
  const at=this.list.indexOf(this.id),card=this.el.card;this.show(this.list[(at+by+this.list.length)%this.list.length]);
  if(this.motion())this.swing=card.animate([{transform:`translateX(${by*34}%) rotateY(${by*50}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.1,.8,.3,1)'});
 }
}
