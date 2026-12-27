// Collector cards: one blade, its art, its three numbers and its move in its tier's metal. Everything on a card
// is read from the roster and the combat numbers. There is no overall score on purpose: blades of one role are
// equals and a tier is not strength, so the tier's emblem stands where other games print a rating.
import {ROSTER,ROLES,STAT_NAMES,BLADE_TIERS,abilityDescription,bladeStats,moveLine,tierRank} from './roster.js';
import {tierClass,tierMark,roleMark,statBars,spiritArt,bladeArt,isStrongest} from './tiers.js';
import {icon} from '../shared/icons.js';
const STAT_ROLES=['attack','defense','stamina'];
export const title=name=>name.toLowerCase().replace(/(^|[\s:-])\w/g,c=>c.toUpperCase());
// The best number wears its role's colour: what this blade is good at, at a glance. A gold number is above
// what the role gives, which only THE PATTERN has.
function numbers(cfg){
 const stats=bladeStats(cfg),usual=bladeStats({role:cfg.role}),top=Math.max(...stats),even=stats.every(n=>n===top);
 return stats.map((n,i)=>`<span class="${n===top&&!even&&!cfg.profile?'best':''} ${n>usual[i]?'extra':''}" style="--rc:${ROLES[STAT_ROLES[i]].color}"><b>${n}</b><i>${roleMark(STAT_ROLES[i])}<em>${STAT_NAMES[i]}</em></i></span>`).join('');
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
  <span class="bc-words"><small>${BLADE_TIERS[c.tier].label} tier</small><b data-long="${c.name.length>15}" data-text="${c.name}">${c.name}</b><i>${icon('special')}${c.specialName}</i></span>
  <span class="bc-stats">${numbers(c)}</span>${rich?'<span class="bc-gem"></span>':''}${stars(c.tier)}</span>`;
}
function back(id){
 const c=ROSTER[id],role=ROLES[c.role];
 return `<div class="bey-card bc-back ${richness(c.tier)}">${metal(c.tier,'')}<div class="bc-info">
  <h3 data-long="${c.name.length>15}">${c.name}</h3><p class="bc-kind"><span style="color:${role.color}">${roleMark(c.role)}${role.label}</span><span>${isStrongest(id)?'#1 of all 33':'No. '+(id+1)}</span></p>
  <div class="stat-bars">${statBars(c)}</div>
  <h4>${icon('special')}${c.specialName}</h4><p id="special-desc">${abilityDescription(c)}</p>
  <h4>${icon('bulb')}How to win</h4><p id="role-tip">${role.tip}</p><p class="bc-flavour">${c.description}</p>
 </div></div>`;
}
// The card, big enough to hold: tap to turn it over, drag to tilt it in the light.
export class CardViewer{
 // `action` names what the big button does with a blade: use it, or how to win it.
 constructor(dialog,{motion,pick,sound,action}){
  this.dialog=dialog;this.action=action;this.motion=motion;this.pick=pick;this.sound=sound;this.list=[];
  const q=s=>dialog.querySelector(s);this.el={card:q('.card-turn'),front:q('.card-front'),back:q('.card-back'),flip:q('#card-flip'),prev:q('#card-prev'),next:q('#card-next'),pick:q('#card-pick'),name:q('#card-name'),count:q('#card-count')};
  this.el.flip.onclick=()=>this.turn();this.el.prev.onclick=()=>this.step(-1);this.el.next.onclick=()=>this.step(1);
  this.el.pick.onclick=()=>{const id=this.id,rival=this.rival;dialog.close();if(!rival)this.pick(id);};
  dialog.addEventListener('keydown',e=>{const by={ArrowLeft:-1,ArrowRight:1}[e.key];if(by&&this.list.length>1){e.preventDefault();this.step(by);this.sound.play('select');}});
  this.handle();
 }
 handle(){
  const card=this.el.card;let from=null;
  const lean=e=>{const r=this.box,x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));card.classList.add('held');this.set((x-.5)*2,(y-.5)*2);};
  const rest=()=>{card.classList.remove('held');this.set(0,0);};
  card.addEventListener('pointerdown',e=>{if(e.button||from)return;from={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};this.box=this.dialog.querySelector('.card-space').getBoundingClientRect();card.setPointerCapture(e.pointerId);});
  card.addEventListener('pointermove',e=>{
   if(from&&e.pointerId===from.id&&Math.hypot(e.clientX-from.x,e.clientY-from.y)>9)from.moved=true;
   if(!this.motion()||!from&&e.pointerType!=='mouse')return;
   this.box??=this.dialog.querySelector('.card-space').getBoundingClientRect();if(!from||from.moved)lean(e);
  });
  card.addEventListener('pointerup',e=>{if(e.pointerId!==from?.id)return;const tap=!from.moved;from=null;rest();if(tap){this.turn();this.sound.play('select');}});
  for(const type of ['pointercancel','lostpointercapture'])card.addEventListener(type,()=>{from=null;rest();});
  card.addEventListener('pointerleave',()=>{if(!from){this.box=null;rest();}});
 }
 set(x,y){const s=this.el.card.style;s.setProperty('--lx',x.toFixed(3));s.setProperty('--ly',y.toFixed(3));}
 // `list` is what the arrows leaf through. A rival's card is only to read.
 open(id,{list=[id],rival=false}={}){
  this.list=list.includes(id)?list:[id,...list];this.rival=rival;
  this.dialog.classList.toggle('single',this.list.length<2);
  this.show(id);this.dialog.showModal();
 }
 show(id){
  this.id=id;const c=ROSTER[id];
  this.dialog.className=this.dialog.className.replace(/\bt-\w+/g,'').trim()+' '+tierClass(c.tier);
  this.el.front.innerHTML=beyCard(id);this.el.back.innerHTML=back(id);
  const [attack,defense,stamina]=bladeStats(c);
  this.el.name.textContent=`${title(c.name)}. ${BLADE_TIERS[c.tier].label} tier, ${ROLES[c.role].label}. Attack ${attack}, Defense ${defense}, Stamina ${stamina}. Special move: ${c.specialName}. ${moveLine(c)}`;
  this.el.pick.querySelector('b').textContent=this.rival?'Got it!':this.action(id);
  this.el.count.innerHTML=this.rival?'<b>Your rival</b>':'';
  this.turn(false);
 }
 turn(over=!this.over){
  this.over=over;this.el.card.classList.toggle('over',over);this.el.front.setAttribute('aria-hidden',over);this.el.back.setAttribute('aria-hidden',!over);
  this.el.flip.setAttribute('aria-pressed',over);this.set(0,0);
 }
 step(by){
  const at=this.list.indexOf(this.id),card=this.el.card;this.show(this.list[(at+by+this.list.length)%this.list.length]);
  if(this.motion())card.animate([{transform:`translateX(${by*34}%) rotate(${by*7}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:220,easing:'cubic-bezier(.1,.8,.3,1)'});
 }
}
