// The lessons dialog: one real gameplay clip at a time, a few words and TRY IT.
import {LESSONS,ICONS,LessonClip} from '../../js/lessons.js';

export class VisualTutorial{
 constructor(dialog,{still}){
  this.dialog=dialog;this.index=0;const q=s=>dialog.querySelector(s);
  this.parts={icon:q('#lesson-icon'),title:q('#lesson-title'),copy:q('#lesson-copy'),count:q('#lesson-count'),keys:q('#lesson-keys'),tabs:q('#lesson-tabs'),stage:q('.lesson-stage'),tryIt:q('#help-practice')};
  this.clip=new LessonClip(q('#lesson-clip'),{still});
  this.parts.tabs.innerHTML=LESSONS.map((l,i)=>`<button type="button" data-lesson="${i}" aria-pressed="false" aria-label="${l.name}">${ICONS[l.icon]}<span>${l.name}</span></button>`).join('');
  this.parts.tabs.onclick=e=>{const b=e.target.closest('[data-lesson]');if(b)this.show(+b.dataset.lesson);};
  q('#lesson-prev').onclick=()=>this.move(-1);q('#lesson-next').onclick=()=>this.move(1);
  dialog.addEventListener('keydown',e=>{const by={ArrowRight:1,ArrowLeft:-1}[e.key];if(by){e.preventDefault();this.move(by);}});
  dialog.addEventListener('close',()=>this.clip.stop());
  this.swipe(this.parts.stage);
 }
 get lesson(){return LESSONS[this.index];}
 move(by){this.show((this.index+by+LESSONS.length)%LESSONS.length,by);}
 // Drag the clip sideways, as in a photo album.
 swipe(stage){
  let from=null;const clip=this.clip,host=clip.host;
  const end=e=>{
   if(!from||e.pointerId!==from.id)return;const dx=e.clientX-from.x;from=null;host.style.transform='';host.classList.remove('dragging');
   if(e.type==='pointerup'&&Math.abs(dx)>46)this.move(dx<0?1:-1);
   setTimeout(()=>{clip.dragged=false;},0);
  };
  stage.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;from={x:e.clientX,y:e.clientY,id:e.pointerId};clip.dragged=false;});
  stage.addEventListener('pointermove',e=>{
   if(!from||e.pointerId!==from.id)return;const dx=e.clientX-from.x;
   if(!clip.dragged&&Math.abs(dx)>8){clip.dragged=true;host.classList.add('dragging');stage.setPointerCapture(e.pointerId);}
   if(clip.dragged)host.style.transform=`translateX(${dx*.6}px) rotate(${dx*.012}deg)`;
  });
  for(const type of ['pointerup','pointercancel'])stage.addEventListener(type,end);
 }
 show(index=0,from=0){
  this.index=index;const l=this.lesson,p=this.parts;
  p.icon.innerHTML=ICONS[l.icon];p.title.textContent=l.name;p.copy.textContent=l.line;p.count.textContent=`${index+1} / ${LESSONS.length}`;
  p.keys.innerHTML=(l.keys||[]).map(k=>`<kbd>${k}</kbd>`).join(' ');
  p.tryIt.querySelector('b').textContent=l.drill?'Try it!':'Try all moves!';
  p.tabs.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  const tab=p.tabs.children[index];p.tabs.scrollTo?.({left:tab.offsetLeft-(p.tabs.clientWidth-tab.offsetWidth)/2,behavior:'auto'});
  this.dialog.dataset.from=from>0?'next':from<0?'prev':'';
  const host=this.clip.host;host.classList.remove('enter');void host.offsetWidth;host.classList.add('enter');
  this.clip.show(l);if(this.dialog.open)this.clip.auto();
 }
}
