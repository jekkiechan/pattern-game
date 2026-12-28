// The Wind Road on screen: choosing a partner, the sky map, exploring, talking, and the travel journal.
import {ROSTER,ROLES} from './roster.js';
import {JOURNEY_KEY,COMPANIONS,CHARACTERS,CHAPTERS,CHATTER,BREEZES,freshJourney,readJourney,beginJourney,travelTo,leaveIsland,markQuest,catchBreeze,breezeCount,visitChapter,chooseDialogue,advanceDialogue,finishJourneyDuel,storyText} from './journey.js';
import {FieldScreen,island} from './field-screen.js';
import {RIBBONS} from './field-view.js';
import {Likeness,drawn,moodFor,prepare} from './cast/stills.js';
import {icon} from '../shared/icons.js';
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title=value=>value.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
// Where each island floats on the map: held sideways, then upright (percent of the map, middle of the island).
const SPOTS=[[13,68,27,87],[28,30,71,73],[44,70,28,57],[59,30,71,43],[74,68,29,27],[88,28,69,12]];
const trail=k=>{const p=SPOTS.map(s=>[s[k],s[k+1]]);return p.slice(1).reduce((d,[x,y],i)=>{const [a,b]=p[i],m=(a+x)/2,n=(b+y)/2;return d+(k?` C${a} ${n} ${x} ${n} ${x} ${y}`:` C${m} ${b} ${m} ${y} ${x} ${y}`);},`M${p[0].join(' ')}`);};

export class TrainerJourney {
 constructor(root,{battle,home,storage,display,sound}){
  Object.assign(this,{root,battle,home,storage,display,sound,storageOK:storage.storageOK,tab:'map',starter:0,resetPending:false,chat:null,fresh:-1,face:new Likeness()});
  this.state=readJourney(storage.read(JOURNEY_KEY,null));
  root.innerHTML='<div class="road-field" hidden></div><div class="road-page"></div>';
  this.page=root.querySelector('.road-page');this.host=root.querySelector('.road-field');
  // Without 3D graphics the islands are pictures: the talks and duels carry the whole story.
  if(display.openField){this.field=new FieldScreen(this.host,{display,sound,on:{step:(done,step)=>this.stepped(done,step),talk:(id,wanted)=>this.chatWith(id,wanted),ring:()=>this.meet(),breeze:id=>{this.keep(catchBreeze(this.state,this.state.place,id));this.field.state=this.state;}}});}
  root.addEventListener('click',e=>this.click(e));
  document.addEventListener('keydown',e=>{if(!['Space','Enter'].includes(e.code)||e.repeat||e.target.closest?.('button,input,dialog')||document.querySelector('dialog[open]')||root.hidden||!this.lines())return;e.preventDefault();this.next();});
  root.addEventListener('submit',e=>{if(e.target.id!=='trainer-form')return;e.preventDefault();this.keep(beginJourney(new FormData(e.target).get('trainer-name'),this.starter));sound.play('go');this.land(true);});
 }
 keep(state){this.state=state;this.storageOK=this.storage.write(JOURNEY_KEY,state);}
 save(){this.keep(this.state);}
 text(text){return escape(storyText(text,this.state,title(ROSTER[this.state.starter??0].name)));}
 portrait(id,classes=''){const c=CHARACTERS[id];return `<span class="trainer-portrait ${classes}" data-portrait="${id}" role="img" aria-label="${this.text(c.name)||'Your trainer'} portrait" style="--portrait-color:${c.color}"><img src="assets/trainers/${id}.webp" width="660" height="880" alt="" draggable="false"></span>`;}
 scene(name){document.body.dataset.scene=name;this.root.dataset.scene=name;}
 // --- coming and going -------------------------------------------------------
 open(){this.resetPending=false;this.chat=null;if(this.state.starter!==null&&this.state.place!==null)return this.land();this.render();}
 close(){clearTimeout(this.pause);this.chat=null;this.field?.close();this.host.hidden=true;delete document.body.dataset.scene;}
 render(focus=false){
  this.field?.close();this.host.hidden=true;const active=this.state.starter!==null;
  this.scene(active?this.finale?'finale':this.tab==='journal'?'journal':'map':'start');this.root.scrollTop=0;
  this.page.innerHTML=!active?this.starters():this.tab==='journal'?this.journal():this.map();this.fresh=-1;
  if(focus)this.page.querySelector('[data-story-focus]')?.focus({preventScroll:true});
 }
 status(){return `<span class="journey-save ${this.storageOK?'':'warn'}" role="status">${this.storage.user?'Saved for '+escape(this.storage.user.name):this.storageOK?'Progress saves on this device':'Storage unavailable · progress lasts this visit'}</span>`;}
 // Set foot on an island: a title card, the greeting, then it is yours to explore.
 land(focus){
  const s=this.state,i=s.place,c=CHAPTERS[i],done=s.completed>i;clearTimeout(this.pause);this.page.innerHTML=this.storageOK?'':this.status();this.host.style.setProperty('--region',c.color);if(!s.scene)this.soon(done||s.quest[i]?[]:c.talks.arrive);
  if(this.field){this.host.hidden=false;this.field.start(i,s,{scene:s.scene?.part,woken:s.scene?.part==='after'&&s.scene.line>c.after.findIndex(l=>l.wave)});}else this.page.innerHTML+=`<div class="still-island"><img src="${island(i)}" alt=""></div>`;
  if(s.scene)return this.talk(focus);
  const greet=!done&&!s.quest[i],again=this.again;this.again=false;this.scene('field');
  // Pictures only: nobody walks the quest, so its talks follow the greeting.
  if(!this.field)return again?this.say([c.rematch[1]],()=>this.leave()):done?this.rematch():greet?this.say([...c.talks.arrive,...c.talks[0]||[],...c.talks[1]||[]],()=>this.meet()):this.meet();
  this.field.title(done?'The wind is back':'Chapter '+(i+1),c.place,done?'Welcome back!':c.title);
  const hello=again?[c.rematch[1]]:greet?c.talks.arrive:null;if(hello){this.field.talking=true;this.pause=setTimeout(()=>this.say(hello),again?600:1500);}
 }
 stepped(done,step){
  this.keep(markQuest(this.state,this.state.place,step));this.field.state=this.state;const lines=CHAPTERS[this.state.place].talks[done];
  if(lines){this.field.talking=true;clearTimeout(this.pause);this.pause=setTimeout(()=>this.say(lines),this.field.sim.goal()?.need.talk||this.chat?0:950);}
 }
 // Stopping for a chat. Once an island is awake its rival is always up for a rematch.
 chatWith(id,wanted){
  if(wanted)return;const i=this.state.place,awake=this.state.completed>i,lines=[{speaker:id,text:CHATTER[id][+awake]}];
  if(awake&&this.field.sim.rival.id===id)lines[0].offer=true;this.say(lines);
 }
 // Once an island is awake its first meeting stays in the past: one line, then straight into the ring.
 rematch(){const i=this.state.place;this.chat=null;this.say([CHAPTERS[i].rematch[0]],()=>this.battle(i,this.state.starter));}
 meet(){this.keep(visitChapter(this.state,this.state.place));this.field&&(this.field.talking=true);this.sound.play('gasp',{power:.4});this.talk(true);}
 leave(){clearTimeout(this.pause);this.chat=null;this.keep(leaveIsland(this.state));this.tab='map';this.render(true);}
 // --- talking ----------------------------------------------------------------
 say(lines,then){this.chat={lines,line:0,then};this.talk(true);}
 lines(){const s=this.state.scene;return this.chat?this.chat.lines:s?CHAPTERS[s.chapter][s.part]:null;}
 talk(focus=false){
  const s=this.state,scene=this.chat?null:s.scene,lines=this.lines(),line=this.chat?this.chat.line:scene.line,entry=lines[line],i=scene?.chapter??s.place,c=CHAPTERS[i],last=line===lines.length-1;
  const choice=scene&&entry.choices?.find(v=>v.id===s.choices[i]),speaker=choice?entry.replySpeaker||entry.speaker:entry.speaker,who=CHARACTERS[speaker],narrator=speaker==='narrator',said=choice?choice.reply:entry.text;
  this.scene('talk');if(this.field){this.field.talking=true;this.field.cast(narrator?c.character:speaker);if(entry.wave&&!this.field.sim.awake){this.field.view.awaken();this.field.host.classList.add('awake');this.sound.play('special-impact',{power:1});this.sound.play('cheer',{power:.8});}}
  let n=0;const words=this.text(said).split(' ').map(w=>`<span style="--i:${n++}">${w}</span>`).join(' ');
  const action=scene&&last?scene.part==='before'?'Battle!':i===5?'The end':'Fly on':'';
  const picks=entry.choices&&!choice?entry.choices.map(v=>`<button class="g-btn blue" data-choice="${v.id}">${escape(v.label)}</button>`):entry.offer?['<button class="g-btn" data-journey="rematch">Rematch!</button>','<button class="g-btn navy" data-journey="next">Later</button>']:null;
  const html=`<div class="talk ${scene?.part||'chat'} ${narrator?'told':''}" style="--region:${c.color}">
   ${narrator?'':this.portrait(speaker,'scene-avatar '+(speaker==='trainer'?'mine':''))}
   ${scene?.part==='after'?`<div class="scene-seal"><img src="assets/ui/seal.webp" alt=""><b class="inked">${c.seal} seal!</b></div>`:''}
   ${this.field?'':`<button class="g-square leave-talk" data-journey="leave-field" aria-label="Back to the map">${icon('map')}</button>`}<button class="skip g-btn navy" data-journey="skip">Skip</button>
   <div class="dialogue-panel" style="--speaker:${who.color}"><div class="name-plate"><b>${this.text(who.name)}</b>${who.role?`<span>${who.role}</span>`:''}</div>
    ${choice?`<p class="chosen-line">You: ${escape(choice.label)}</p>`:''}<p class="dialogue-text ${choice?'dialogue-reply':''}" data-story-focus tabindex="-1" aria-label="${this.text(said)}">${words}</p>
    ${picks?`<div class="dialogue-choices" role="group" aria-label="Your reply">${picks.join('')}</div>`:action?`<button class="g-btn ${scene.part==='before'?'red':''} dialogue-next big" data-journey="next">${action}</button>`:'<button class="dialogue-next" data-journey="next" aria-label="Next"><i></i></button>'}</div></div>`;
  const old=this.page.querySelector('.talk');if(old)old.outerHTML=html;else this.page.insertAdjacentHTML('beforeend',html);
  const talk=this.page.querySelector('.talk');talk.classList.toggle('same',this.voice===speaker&&!!old);this.voice=speaker;this.spoken=performance.now()+(still()?0:n*45);
  // The drawn face over the plain picture, in the mood of the line, and the same mood on the island.
  const mood=moodFor(entry,said),air=this.field?.sim?.awake?1:.1;if(drawn(speaker))this.face.show(talk.querySelector('.scene-avatar'),speaker,mood,{calm:still(),slow:this.display.tier===0,words:n*.045+.3,wind:air});this.field?.mood(speaker,mood);this.soon(lines.slice(line+1));
  this.sound.play('select',{power:.3,pitch:{echo:.62,kaede:.7,sora:.78,yuki:.95,aki:1.1,ren:1.25,mio:1.45}[speaker]??1});
  if(this.field)Object.assign(this.field.view,{low:innerWidth>innerHeight?.24:.6,lean:narrator?0:speaker==='trainer'?.3:-.3});
  if(focus)talk.querySelector('[data-story-focus]').focus({preventScroll:true});
 }
 // Pictures for the lines ahead, so that nobody waits for a face.
 soon(lines=[]){prepare(lines.flatMap(l=>[[l.speaker,moodFor(l)],...(l.choices||[]).map(c=>[l.replySpeaker||l.speaker,moodFor(l,c.reply)])]).slice(0,6));}
 // First tap finishes the sentence, the next one moves on.
 next(){
  const box=this.page.querySelector('.dialogue-text');if(box&&performance.now()<this.spoken){this.spoken=0;box.classList.add('done');return;}
  if(this.chat){if(this.chat.line<this.chat.lines.length-1){this.chat.line++;return this.talk();}return this.hush();}
  if(!this.state.scene)return;const step=advanceDialogue(this.state);if(step.action==='choice')return;const from=this.state.scene;this.keep(step.state);
  if(step.action==='battle')return this.battle(step.chapter,this.state.starter);
  if(step.action==='dialogue')return this.talk();
  this.tab='map';this.fresh=from.chapter+1;this.finale=from.chapter===5;this.render(true);
 }
 skip(){
  if(this.chat)return this.hush();const s=this.state.scene,lines=this.lines(),stop=lines.findIndex((l,i)=>i>=s.line&&l.choices&&!this.state.choices[s.chapter]);
  // A skip never answers for you, and never hides the moment the wind comes back.
  const wave=lines.findIndex((l,i)=>i>s.line&&l.wave);s.line=stop>=0?stop:wave>=0?wave:lines.length-1;this.save();this.talk();
 }
 hush(){const {then}=this.chat;this.chat=null;this.page.querySelector('.talk')?.remove();if(then)return then();this.scene('field');this.field.hush();this.field.talking=false;this.field.view.low=0;}
 // --- pages ------------------------------------------------------------------
 starters(){return `<form id="trainer-form" class="road-start"><div class="start-art" aria-hidden="true"><img class="start-island" src="${island(0)}" alt=""><img class="start-hero" src="assets/trainers/trainer.webp" alt=""></div>
  <div class="start-words"><img class="road-logo" src="assets/ui/logo-windroad.webp" width="908" height="221" alt="The Wind Road"><h2 data-story-focus tabindex="-1">The wind has stopped. Only your Bey still spins.</h2></div>
  <div class="start-panel"><label for="trainer-name"><b>Your name</b><input id="trainer-name" name="trainer-name" maxlength="20" placeholder="Type your name" autocomplete="off" autocapitalize="words" enterkeyhint="done" required value=""></label>
  <div class="starter-grid" role="group" aria-label="Choose your partner">${COMPANIONS.map(c=>`<button type="button" class="starter-card g-card" data-starter="${c.id}" aria-pressed="${this.starter===c.id}" style="--a:${ROSTER[c.id].accent};--b:${ROSTER[c.id].color}"><img src="assets/blades/${c.id}.webp" alt=""><b class="inked">${title(ROSTER[c.id].name)}</b><span>${c.style}</span><small>${c.tip}</small></button>`).join('')}</div>
  <button class="g-btn start-go shine" type="submit">Let’s go!</button>${this.status()}</div></form>`;}
 tabs(){return `<div class="road-tabs" role="group" aria-label="Journey view"><button class="g-btn ${this.tab==='map'?'blue':'navy'}" data-journey="map" aria-pressed="${this.tab==='map'}">Map</button><button class="g-btn ${this.tab==='journal'?'blue':'navy'}" data-journey="journal" aria-pressed="${this.tab==='journal'}">Journal</button></div>`;}
 map(){
  const s=this.state,finished=s.completed===CHAPTERS.length,now=Math.min(s.completed,5),found=s.breezes.reduce((n,_,i)=>n+breezeCount(s,i),0);
  return `<h2 class="sr-only" data-story-focus tabindex="-1">The Wind Road. ${finished?'All six seals earned.':'Chapter '+(now+1)+': '+CHAPTERS[now].place}</h2>
  <div class="road-map"><svg class="road-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[0,2].map(k=>`<g class="${k?'up':'across'}"><path class="line" d="${trail(k)}"/><path class="dash" d="${trail(k)}"/></g>`).join('')}</svg>
  ${CHAPTERS.map((c,i)=>{const locked=i>s.completed,won=i<s.completed,n=breezeCount(s,i),[x,y,px,py]=SPOTS[i];return `<button class="region-card ${locked?'locked':won?'won':'current'} ${i===this.fresh&&i<6?'fresh':''}" data-chapter="${i}" ${locked?'disabled':''} style="--x:${x}%;--y:${y}%;--px:${px}%;--py:${py}%;--region:${c.color};--d:${i*.4}s" aria-label="${c.place}. ${locked?'Locked':won?c.seal+' seal earned. '+n+' of '+BREEZES+' Breezes. Visit again':'Go here'}">
   <img class="isle" src="${island(i)}" alt="" draggable="false">${locked?'<img class="lock" src="assets/ui/lock.webp" alt="">':''}${i===now&&!finished?`<span class="here">${this.portrait('trainer')}</span>`:''}
   <span class="isle-name"><b>${c.place}</b>${won?`<i class="got"><img src="assets/ui/seal.webp" alt=""><img src="assets/ui/breeze.webp" alt=""><u>${n}/${BREEZES}</u></i>`:locked?'':'<i>Chapter '+(i+1)+'</i>'}</span></button>`;}).join('')}</div>
  <div class="road-bar"><img class="road-logo" src="assets/ui/logo-windroad.webp" width="908" height="221" alt="The Wind Road">${this.tabs()}</div>
  <div class="road-foot">${finished?`<button class="g-btn" data-journey="${this.finale?'ending':'journal'}">${found===30?'Wind Road legend!':`Breezes ${found}/30`}</button>`:`<button class="g-btn road-go shine" data-chapter="${now}"><b>Go!</b><small>${CHAPTERS[now].place}</small></button>`}${this.status()}</div>${this.finale?this.ending(found):''}`;
 }
 ending(found){return `<div class="finale" role="dialog" aria-label="The end"><div class="finale-cast" aria-hidden="true">${['aki','mio','yuki','trainer','echo','ren','kaede','sora'].map(id=>`<img src="assets/trainers/${id}.webp" alt="">`).join('')}</div><div class="finale-card"><strong class="inked">The wind is home!</strong><p>Six seals. One rematch. Everybody made it home for supper.</p><div class="finale-count"><span><img src="assets/ui/seal.webp" alt=""><b>6/6</b></span><span><img src="assets/ui/breeze.webp" alt=""><b>${found}/30</b></span></div><p class="finale-tip">${found<30?'Fly back to find every Breeze. Each island has a ribbon for your Bey!':'You found every Breeze. Your Bey leaves a rainbow!'}</p><button class="g-btn shine" data-journey="end-finale">Keep exploring</button></div></div>`;}
 journal(){
  const s=this.state,found=s.breezes.reduce((n,_,i)=>n+breezeCount(s,i),0);
  return `<div class="road-bar"><img class="road-logo" src="assets/ui/logo-windroad.webp" width="908" height="221" alt="The Wind Road">${this.tabs()}</div>
  <div class="travel-journal"><div class="journal-top">${this.portrait('trainer','traveler-avatar')}<div><h2 data-story-focus tabindex="-1">${escape(s.name)}</h2><p>Partner: ${title(ROSTER[s.starter].name)} · ${ROLES[ROSTER[s.starter].role].label}</p></div><span class="counter"><img src="assets/ui/seal.webp" alt="Seals"><b>${s.completed}</b><small>/6</small></span><span class="counter"><img src="assets/ui/breeze.webp" alt="Breezes"><b>${found}</b><small>/30</small></span></div>
  <div class="journal-list">${CHAPTERS.map((c,i)=>{const choice=c.before.find(l=>l.choices)?.choices.find(v=>v.id===s.choices[i]),won=i<s.completed,n=breezeCount(s,i);return `<article class="journal-entry ${won?'':'unwritten'}" style="--region:${c.color};--ribbon:${RIBBONS[i]}"><img class="isle" src="${island(i)}" alt=""><div><h3>${c.place}</h3><p>${won?c.recap:i===s.completed?'You are here. What happens next?':'Not yet!'}</p>${won&&choice?`<blockquote>“${escape(choice.label)}”</blockquote>`:''}</div>${i<=s.completed?`<span class="ribbon ${n===BREEZES?'full':''}" aria-label="${n} of ${BREEZES} Breezes${n===BREEZES?', ribbon earned':''}">${Array.from({length:BREEZES},(_,k)=>`<i class="${k<n?'on':''}"></i>`).join('')}</span>`:''}</article>`;}).join('')}</div>
  <p class="journal-tip">Find all 5 Breezes on an island and your Bey’s trail gets a new ribbon.</p>
  ${this.resetPending?`<div class="reset-confirm" role="group" aria-label="Start over confirmation"><p>Erase this story and start again? Your league and Skybound progress stay safe.</p><button class="g-btn green" data-journey="cancel-reset">Keep my story</button><button class="g-btn red" data-journey="confirm-reset">Start over</button></div>`:'<button class="g-btn navy reset" data-journey="reset">Start a new story</button>'}${this.status()}</div>`;
 }
 click(e){
  const b=e.target.closest('button');
  if(!b){if(e.target.closest('.talk')&&!this.page.querySelector('.dialogue-choices')&&!this.page.querySelector('.dialogue-next.big')||e.target.closest('.talk')&&performance.now()<this.spoken)this.next();return;}
  if(b.disabled)return;
  if(b.dataset.starter!==undefined){this.starter=+b.dataset.starter;this.root.querySelectorAll('[data-starter]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.starter===this.starter));return;}
  if(b.dataset.chapter!==undefined){this.finale=false;this.keep(travelTo(this.state,+b.dataset.chapter));this.sound.play('go');this.land(true);return;}
  if(b.dataset.choice){this.keep(chooseDialogue(this.state,b.dataset.choice));this.talk(true);return;}
  switch(b.dataset.journey){
   case 'next':return this.next();
   case 'skip':return this.skip();
   case 'rematch':return this.rematch();
   case 'leave-field':return this.leave();
   case 'map':case 'journal':this.tab=b.dataset.journey;this.finale=false;break;
   case 'end-finale':this.finale=false;break;
   case 'reset':this.resetPending=true;this.render();{const c=this.root.querySelector('[data-journey="cancel-reset"]');c.scrollIntoView({block:'center'});c.focus();}return;
   case 'cancel-reset':this.resetPending=false;break;
   case 'confirm-reset':this.keep(freshJourney());this.resetPending=false;this.tab='map';break;
   default:return;
  }
  this.render(true);
 }
 frame(dt){this.field?.frame(dt);this.face.update(dt,!!this.field?.sim?.busy);}
 complete(chapter,won){const again=this.state.completed>chapter;this.again=again&&won;this.keep(again?travelTo(this.state,chapter):finishJourneyDuel(this.state,chapter,won));}
}
const still=()=>document.body.classList.contains('reduced-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
