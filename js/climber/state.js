// Saves, screens and controls. The simulation is in engine.js; this file starts it, listens to it and keeps the score.
const $=id=>document.getElementById(id);
const trainerStorage=window.patternAccounts;
const icon=name=>`<svg class="ico" aria-hidden="true"><use href="assets/ui/icons.svg#${name}"/></svg>`,nextStep=(words,art)=>{$('next-button').innerHTML=(art==='retry'?icon(art):'')+`<b>${words}</b>`+(art==='next'?icon(art):'');};
function readSave(){const value=trainerStorage.read('climberSkybound',{});return value&&typeof value==='object'?value:{};}
const rawSave=readSave(),whole=n=>Number.isSafeInteger(n)&&n>0?n:0;
const progress={version:1,medals:Array.from({length:10},(_,i)=>Math.max(0,Math.min(7,Number(rawSave.medals?.[i])|0))),blade:BLADES.some(b=>b.id===rawSave.blade)?rawSave.blade:'pattern',
 best:whole(rawSave.best),gems:whole(rawSave.gems),trail:TRAILS.some(t=>t.id===rawSave.trail)?rawSave.trail:'spark',sound:rawSave.best===undefined||rawSave.sound!==false,reduced:typeof rawSave.reduced==='boolean'?rawSave.reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
let tab='climb',storageAvailable=true,toastFrames=0,coachFrames=0,banked=0,touchSide=0,arenaPointer=null,steerPointer=null;
const keys={},held={left:false,right:false,drop:false};
const bits3=m=>[1,2,4].filter(b=>m&b).length,completed=()=>{let n=0;while(n<10&&(progress.medals[n]&1))n++;return n;};
const medalCount=()=>progress.medals.reduce((a,m)=>a+bits3(m),0),homeShown=()=>!$('menu').hidden&&tab==='climb';
window.patternAtRest=homeShown;   // a new version may reload the page here
function saveProgress(){
 storageAvailable=trainerStorage.write('climberSkybound',progress);
 if(!storageAvailable){$('save-note').textContent=trainerStorage.user?'Saving is off on this device. Keep this tab open until your trainer syncs.':'Saving is off. Your climb lasts for this visit.';$('save-note').classList.add('storage-notice');}
}
// Gems are counted once, whether you finish, fall or go back to the map.
function bank(){if(!run||run.only!==null||state==='demo')return 0;const n=run.gems-banked;banked=run.gems;if(n>0){progress.gems+=n;saveProgress();}return n;}
function announce(text){$('game-status').textContent=text;}
function toast(text,frames=100){const t=$('toast');t.textContent=text;t.hidden=false;t.style.animation='none';void t.offsetWidth;t.style.animation='';toastFrames=frames;announce(text);}
function coach(text,frames=360){$('coach').textContent=text;$('coach').hidden=false;coachFrames=frames;}
function settingsUI(){
 document.body.classList.toggle('reduced-motion',progress.reduced);
 for(const b of document.querySelectorAll('[data-switch]')){const on=b.dataset.switch==='sound'?progress.sound:!progress.reduced;b.setAttribute('aria-pressed',on);b.innerHTML=`${icon(b.dataset.switch)}<span>${b.dataset.switch==='sound'?'Sound':'Motion'} <b>${on?'On':'Off'}</b></span>`;}
}
document.querySelectorAll('[data-switch]').forEach(b=>b.onclick=()=>{if(b.dataset.switch==='sound'){progress.sound=!progress.sound;Sound.set(progress.sound);}else progress.reduced=!progress.reduced;saveProgress();settingsUI();Sound.play('tap');});
// --- menus -------------------------------------------------------------------------------------------------
const medalRow=m=>[['medal',1],['star',2],['crown',4]].map(([art,bit])=>`<img src="assets/ui/${art}.webp" alt="" class="${m&bit?'':'off'}">`).join('');
// The map climbs from the first island to the crown: [across %, up in steps].
const SPOTS=[50,70,60,33,30,52,71,64,36,50];
function renderHome(){
 const done=completed(),next=Math.min(done,9),s=STAGES[next],rank=rankFor(done),friend=FRIENDS.find(f=>f.at>progress.best);
 $('gem-total').textContent=progress.gems;$('medal-total').textContent=medalCount();$('rank-name').textContent=rank.name;
 $('next-number').textContent='Stage '+(next+1);$('next-name').textContent=s.name;$('next-medals').innerHTML=medalRow(progress.medals[next]);
 $('storm-line').textContent=friend?`Beat ${friend.name} · ${friend.at} m`:`Your best · ${progress.best} m`;$('storm-friend').src=`assets/trainers/${friend?.id||'trainer'}.webp`;
 $('storm-best').textContent=progress.best+' m';
 $('friend-ladder').innerHTML=FRIENDS.map(f=>`<span role="listitem" class="friend ${progress.best>=f.at?'beaten':f===friend?'next':''}"><i><img src="assets/trainers/${f.id}.webp" alt=""></i><b>${f.name}</b><small>${progress.best>=f.at?'Beaten!':f.at+' m'}</small></span>`).join('');
 // --- map
 const STEP=132,high=STAGES.length*STEP+120,at=i=>[SPOTS[i],high-70-i*STEP-Math.floor(i/2)*10];
 let line='';for(let i=0;i<9;i++){const [x,y]=at(i),[u,v]=at(i+1);line+=`<path class="${i<done?'walked':''}" d="M${x*4} ${y-16} C${x*4} ${y-80} ${u*4} ${v+70} ${u*4} ${v+16}"/>`;}
 $('stage-map').innerHTML=`<div class="tower" style="height:${high}px">${WORLDS.map((w,i)=>`<div class="world-band" style="--top:${w.sky[0]};--mid:${w.sky[1]};bottom:${i*(STEP*2+10)}px"><img src="assets/road/${w.isle}.webp" alt="" loading="lazy"><b>${w.name}</b></div>`).join('')}<div class="route"><svg viewBox="0 0 400 ${high}" preserveAspectRatio="none" aria-hidden="true">${line}</svg>${STAGES.map((s,i)=>{const [x,y]=at(i),m=progress.medals[i],locked=i>done;
  return `<button class="stage-node ${i===done?'next':''}" data-stage="${i}" style="left:${x}%;top:${y}px;--w:url(../assets/sky/world-${s.world+1}.webp?v=1)" ${locked?'disabled':''} aria-label="Stage ${i+1}, ${s.name}${locked?', locked':', '+bits3(m)+' of 3 medals'}"><i class="isle"></i>${i===done?`<img class="you" src="assets/blades/${BLADES.find(b=>b.id===progress.blade).art}.webp" alt="">`:''}<b class="inked">${locked?'<img src="assets/ui/lock.webp" alt="">':i+1}</b><span class="node-name">${s.name}</span><span class="medal-row">${medalRow(m)}</span></button>`;}).join('')}</div></div>`;
 $('stage-map').querySelectorAll('.stage-node').forEach(el=>el.onclick=()=>startStage(Number(el.dataset.stage)));
 // --- Beys and trails
 $('blade-choices').innerHTML=BLADES.map(b=>`<button class="blade-choice" data-blade="${b.id}" aria-pressed="${progress.blade===b.id}" style="--c:${b.color}"><img src="assets/blades/${b.art}.webp" alt=""><b>${b.name}</b><small>${b.tip}</small><span class="bars">${b.bars.map((n,i)=>`<span>${BLADE_BARS[i]}<i style="--n:${n}"></i></span>`).join('')}</span></button>`).join('');
 $('blade-choices').querySelectorAll('button').forEach(el=>el.onclick=()=>{progress.blade=el.dataset.blade;saveProgress();Sound.play('orb',{type:'magnet'});const y=$('blades-view').scrollTop;renderHome();$('blades-view').scrollTop=y;demo();});
 const want=TRAILS.find(t=>t.at>progress.gems);$('trail-line').textContent=want?`${want.at-progress.gems} more gems for ${want.name}!`:'You have every trail!';
 $('trail-choices').innerHTML=TRAILS.map(t=>{const open=progress.gems>=t.at;return `<button class="trail-choice" data-trail="${t.id}" aria-pressed="${progress.trail===t.id}" ${open?'':'disabled'} style="--g:linear-gradient(90deg,${t.colors.join(',')})"><i></i><b>${t.name}</b><small>${open?progress.trail===t.id?'On':'Yours':`<img src="assets/ui/gem.webp" alt="Gems"> ${t.at}`}</small></button>`;}).join('');
 $('trail-choices').querySelectorAll('button').forEach(el=>el.onclick=()=>{progress.trail=el.dataset.trail;saveProgress();Sound.play('gem');const y=$('blades-view').scrollTop;renderHome();$('blades-view').scrollTop=y;});
}
function showTab(name){
 tab=name;document.body.dataset.tab=name;for(const t of ['climb','map','storm','blades'])$(t+'-view').hidden=t!==name;
 document.querySelectorAll('.dock-tab[data-tab]').forEach(b=>b.dataset.tab===name?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 if(name==='map'){const el=$('stage-map').querySelector('.next')||$('stage-map').querySelector('[data-stage="9"]');$('map-view').scrollTop=el.offsetTop-$('map-view').clientHeight*.52;}
}
document.querySelectorAll('.dock-tab[data-tab]').forEach(b=>b.onclick=()=>{Sound.play('tap');showTab(b.dataset.tab);});
$('storm-card').onclick=()=>{Sound.play('tap');showTab('storm');};$('settings-button').onclick=()=>$('settings-dialog').showModal();$('settings-done').onclick=()=>$('settings-dialog').close();
// The climb behind the menus: the real game, played by itself.
function demo(){buildStorm(progress.blade,4242,STAGES[Math.min(completed(),9)].world);state='demo';clearBits();for(let i=0;i<150;i++){autopilot();update();events.length=0;}player.bubble=false;resize();}
function showHome(where='map'){
 bank();paused=false;clearInput();for(const d of ['pause-dialog','result-dialog'])if($(d).open)$(d).close();$('menu').hidden=false;$('play-screen').hidden=true;document.body.classList.remove('in-game');renderHome();demo();showTab(where);
}
// --- playing -------------------------------------------------------------------------------------------------
function enter(){
 state='playing';banked=0;toastFrames=coachFrames=0;clearInput();for(const d of ['pause-dialog','result-dialog'])if($(d).open)$(d).close();
 $('menu').hidden=true;$('play-screen').hidden=false;$('play-screen').dataset.mode=mode;$('toast').hidden=$('coach').hidden=true;document.body.classList.add('in-game');clearBits();resize();lastTick=0;accumulator=0;syncHUD();canvas.focus({preventScroll:true});Sound.play('tap');
}
function startStage(idx){
 if(!Number.isInteger(idx)||idx<0||idx>=STAGES.length)return;bank();buildStage(idx,progress.blade);enter();const s=STAGES[idx];
 $('stage-title').textContent=s.name;coach(s.hint,420);announce(`Stage ${idx+1}. ${s.name}. ${s.hint}`);worldSheet(s.world);
}
function startStorm(seed){bank();buildStorm(progress.blade,seed);enter();$('stage-title').textContent='Storm Run';coach('Climb! The storm is right behind you.',260);announce('Storm Run. Climb before the storm catches you.');FRIENDS.forEach(f=>face(f.id));WORLDS.forEach((_,i)=>worldSheet(i));}
const READY_TEXT=matchMedia('(any-pointer: coarse)').matches?'Ready!':'Space';   // only a keyboard player is told about keys
function syncHUD(){
 if(!player)return;const full=player.energy>=100;$('star-counter').textContent=starsCollected+' / '+starsTotal;$('gem-counter').textContent=run.gems;$('burst-fill').style.transform=`scaleY(${player.energy/100})`;
 $('burst-button').classList.toggle('ready',full);$('burst-button').setAttribute('aria-label',full?'Burst ready':'Burst charging, '+Math.floor(player.energy)+' percent');$('burst-label').textContent=full?READY_TEXT:Math.floor(player.energy)+'%';
 if(mode==='stage')$('altitude-fill').style.width=Math.max(0,Math.min(100,(GROUND-run.highY)/(GROUND-platforms.find(p=>p.type==='finish').y)*100))+'%';else $('metres').firstElementChild.textContent=height();
}
const ORBS={magnet:'Gem magnet!',bubble:'Bubble! One free save.',rocket:'Rocket!'};
// The part of an event that is words, sound or score. render.js shows the rest.
function happen(e){
 Sound.play(e.kind,e);
 switch(e.kind){
  case 'flow':toast('Flow! Double gems');break;
  case 'star':if(e.all)toast('All stars!');break;
  case 'orb':toast(ORBS[e.type]);break;
  case 'saved':toast('Bubble save!');break;
  case 'checkpoint':toast('Checkpoint!');break;
  case 'rescue':toast('Caught you!');coach('Your stars are safe. Try a Burst when you miss!',240);break;
  case 'wind':coach(e.way>0?'Wind blowing right!':'Wind blowing left!',150);break;
  case 'pass':toast(`You passed ${e.name}!`,130);break;
  case 'world':toast(WORLDS[e.world].name,130);break;
  case 'drop':coach('Let go to land again.',150);break;
  case 'crumble':if(!run.crumbleTaught){run.crumbleTaught=true;coach('It comes back in 3 seconds.',200);}break;
  case 'clear':finishStage();break;
  case 'over':finishStorm();break;
 }
}
function readInput(){
 input.right=!!(keys.ArrowRight||keys.KeyD||held.right||touchSide>0);input.left=!!(keys.ArrowLeft||keys.KeyA||held.left||touchSide<0);input.drop=!!(keys.ArrowDown||keys.KeyS||held.drop);
 if(toastFrames>0&&--toastFrames===0)$('toast').hidden=true;if(coachFrames>0&&--coachFrames===0)$('coach').hidden=true;if(run.frames%4===0)syncHUD();
}
// --- results ---------------------------------------------------------------------------------------------------
function gemLine(before){
 const next=TRAILS.find(t=>t.at>progress.gems),from=TRAILS.filter(t=>t.at<=progress.gems).at(-1).at,won=TRAILS.filter(t=>t.at>before&&t.at<=progress.gems).at(-1);$('result-gems').textContent='+'+run.gems;
 $('gem-fill').style.width=(next?(progress.gems-from)/(next.at-from)*100:100)+'%';$('gem-next').textContent=won?`New trail: ${won.name}!`:next?`${next.at-progress.gems} to ${next.name}`:'Every trail!';if(won)progress.trail=won.id;return won;
}
// Give the portal its moment, then show the card. Anything that starts meanwhile cancels it.
function openResult(wait){const mine=run;$('coach').hidden=true;coachFrames=0;setTimeout(()=>{if(run===mine&&!$('play-screen').hidden)$('result-dialog').showModal();},progress.reduced?0:wait);}
function finishStage(){
 const oldRank=rankFor(completed()).name,before=progress.gems,had=progress.medals[currentStage],medals=1|(starsCollected===starsTotal?2:0)|(run.rescues===0?4:0);state='clear';clearInput();progress.medals[currentStage]|=medals;bank();const won=gemLine(before);saveProgress();syncHUD();
 $('result-dialog').dataset.kind='stage';$('result-tier').textContent=`Stage ${currentStage+1} · ${STAGES[currentStage].name}`;$('result-title').textContent=currentStage===9?'Sky legend!':medals===7?'Perfect climb!':'Sky high!';
 $('result-medals').innerHTML=[['medal','Portal',1],['star','All stars',2],['crown','No falls',4]].map(([art,label,bit],i)=>`<div class="${medals&bit?'earned':had&bit?'kept':''}" style="--i:${i}"><img src="assets/ui/${art}.webp" alt=""><span>${label}</span></div>`).join('');
 $('result-copy').textContent=`${starsCollected} of ${starsTotal} stars · ${Math.floor(run.frames/60)} seconds · best combo ${run.best}`;
 const rank=rankFor(completed()).name;$('result-promotion').textContent=won?'Your Bey leaves a new trail!':rank!==oldRank?`Tier up! You’re ${rank} now.`:progress.medals[currentStage]!==7?'Go again to win the rest. You keep what you have.':'';
 nextStep(currentStage===9?'Storm Run!':'Next stage','next');$('result-title').className=$('result-title').textContent.length>11?'long':'';announce($('result-title').textContent+' '+$('result-promotion').textContent);openResult(900);
}
function finishStorm(){
 const metres=height(),before=progress.gems,old=progress.best,record=metres>old,friend=FRIENDS.find(f=>f.at>Math.max(old,metres));clearInput();if(record)progress.best=metres;bank();const won=gemLine(before);saveProgress();syncHUD();if(record)setTimeout(()=>Sound.play('best'),500);
 $('result-dialog').dataset.kind='storm';$('result-tier').textContent='Storm Run';$('result-title').textContent=metres+' m';$('result-title').className='';$('result-medals').innerHTML=record&&old?`<strong class="new-best inked">New best!</strong>`:'';
 $('result-copy').textContent=friend?`Only ${friend.at-metres} m to ${friend.name}.`:'Nobody has climbed higher than you!';$('result-promotion').textContent=won?'Your Bey leaves a new trail!':record?'':`Your best is ${progress.best} m.`;
 nextStep('Run again','retry');announce(`${metres} metres. ${$('result-copy').textContent}`);openResult(700);
}
// --- controls ----------------------------------------------------------------------------------------------------
function clearInput(){for(const k in keys)keys[k]=false;for(const k in held)held[k]=false;document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));touchSide=0;arenaPointer=steerPointer=null;input.burst=false;}
function pauseClimber(value){
 if(state!=='playing')return;paused=value;clearInput();
 if(paused){Sound.tune(run.world,false);bank();$('pause-note').textContent=mode==='storm'?'Storm Run':`Stage ${currentStage+1} · ${STAGES[currentStage].name}`;if(!$('pause-dialog').open)$('pause-dialog').showModal();}else{if($('pause-dialog').open)$('pause-dialog').close();lastTick=0;accumulator=0;canvas.focus({preventScroll:true});}
}
$('continue-button').onclick=()=>startStage(Math.min(completed(),9));$('storm-start').onclick=()=>startStorm();
$('climber-pause').onclick=()=>pauseClimber(true);$('climber-paused').onclick=()=>pauseClimber(false);$('pause-dialog').addEventListener('cancel',e=>{e.preventDefault();pauseClimber(false);});$('result-dialog').addEventListener('cancel',e=>{e.preventDefault();showHome();});
const again=()=>{bank();if(mode==='storm')startStorm();else startStage(currentStage);};
$('restart-button').onclick=()=>{paused=false;again();};$('replay-button').onclick=again;$('pause-map').onclick=()=>showHome(mode==='storm'?'storm':'map');$('result-map').onclick=()=>showHome(mode==='storm'?'storm':'map');
$('next-button').onclick=()=>mode==='storm'?startStorm():currentStage<9?startStage(currentStage+1):startStorm();
// Everything acts on press: browsers send no click for a second finger, and both thumbs are busy.
const live=()=>state==='playing'&&!paused;
let burstPressed=false;const burstButton=$('burst-button'),letGo=()=>burstButton.classList.remove('held');
burstButton.onpointerdown=e=>{if(e.button||!live())return;e.preventDefault();burstPressed=true;input.burst=true;burstButton.classList.add('held');};burstButton.onpointerup=burstButton.onpointercancel=burstButton.onpointerleave=letGo;
burstButton.onclick=()=>{if(burstPressed){burstPressed=false;return;}if(live())input.burst=true;};
// One pad, two halves: a thumb can slide from left to right without lifting.
const steer=$('steer'),steerTo=e=>{const r=steer.getBoundingClientRect(),right=e.clientX>r.left+r.width/2;held.left=!right;held.right=right;$('left-button').classList.toggle('held',!right);$('right-button').classList.toggle('held',right);};
const steerEnd=e=>{if(e.pointerId!==steerPointer&&steerPointer!==null)return;steerPointer=null;held.left=held.right=false;$('left-button').classList.remove('held');$('right-button').classList.remove('held');};
steer.onpointerdown=e=>{if(!live())return;e.preventDefault();steerPointer=e.pointerId;try{steer.setPointerCapture(e.pointerId);}catch{}steerTo(e);};steer.onpointermove=e=>{if(e.pointerId===steerPointer)steerTo(e);};steer.onpointerup=steer.onpointercancel=steer.onlostpointercapture=steerEnd;
const dropButton=$('drop-button'),dropEnd=()=>{held.drop=false;dropButton.classList.remove('held');};dropButton.onpointerdown=e=>{if(!live())return;e.preventDefault();held.drop=true;dropButton.classList.add('held');try{dropButton.setPointerCapture(e.pointerId);}catch{}};dropButton.onpointerup=dropButton.onpointercancel=dropButton.onlostpointercapture=dropEnd;
// Or hold either side of the sky.
const sky=$('game'),side=e=>{touchSide=e.clientX<innerWidth/2?-1:1;},skyEnd=e=>{if(e.pointerId===arenaPointer){touchSide=0;arenaPointer=null;}};
sky.onpointerdown=e=>{if(!live())return;e.preventDefault();arenaPointer=e.pointerId;side(e);try{sky.setPointerCapture(e.pointerId);}catch{}sky.focus({preventScroll:true});};sky.onpointermove=e=>{if(e.pointerId===arenaPointer)side(e);};sky.onpointerup=sky.onpointercancel=sky.onlostpointercapture=skyEnd;
document.addEventListener('keydown',e=>{
 if(state!=='playing')return;if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)pauseClimber(!paused);return;}
 if(paused||(e.code==='Space'||e.code==='Enter')&&e.target.closest('button,a,input,select'))return;
 if(['ArrowLeft','ArrowRight','ArrowDown','KeyA','KeyD','KeyS','Space'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.code==='Space'&&!e.repeat)input.burst=true;
});
document.addEventListener('keyup',e=>keys[e.code]=false);document.addEventListener('contextmenu',e=>{if(state==='playing')e.preventDefault();});
addEventListener('blur',()=>{clearInput();if(state==='playing')pauseClimber(true);});document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')pauseClimber(true);});
if(trainerStorage.user)$('save-note').textContent='Your climb saves with '+trainerStorage.user.name+'.';
