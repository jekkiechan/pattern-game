(()=>{
 const $=id=>document.getElementById(id);
 const TIERS=[['Novice','#a9c8d6'],['Apprentice','#86dcb5'],['Advanced','#72cafa'],['Elite','#afabff'],['Champion','#ffbb74'],['Legendary','#ffb52e'],['Mythical','#ff5fc8'],['Transcendent','#3fe6ff'],['God','#ffe27a']];
 const WORLDS=['#7dffd9','#a5d9ff','#ffb27a','#d7b8ff','#ffe27a'];
 const ROOMS=['#5cc8ff','#ff7fd0','#ffc24a'];
 const CLIMB_RANKS=['Novice','Apprentice','Elite','Champion','Legendary','God'];
 const PLACES=['Kite Hill','Whispering Cedars','Lantern Crossing','Mirror Lake','Ember Pass','The Sky Spire'];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let stage;
 function openWhenReady(mode='login'){
  if(window.patternAccounts){window.patternAccounts.open(mode);return;}
  const dialog=$('trainer-dialog');
  dialog.innerHTML='<form method="dialog"><button class="dialog-close" aria-label="Close trainer"><svg class="ico" aria-hidden="true"><use href="assets/ui/icons.svg#close"/></svg></button></form><p class="eyebrow">YOUR PATTERN ARCADE TRAINER</p><h2>Opening your trainer…</h2>';
  if(!dialog.open)dialog.showModal();
  window.patternAccountsReady.then(accounts=>{if(dialog.open)accounts.open(mode);});
 }
 const add=(list=[])=>list.reduce((sum,n)=>sum+n,0),bits=n=>(n&1)+(n>>1&1)+(n>>2&1);
 // A staircase: one bar per step, one notch per star. The next step blinks.
 function rungs(values,color){
  const next=values.findIndex(n=>!n);
  return `<span class="rungs" aria-hidden="true">${values.map((n,i)=>`<i class="${i===next?'next':''}${i===values.length-1?' last':''}" style="--c:${color(i)};--h:${46+54*i/(values.length-1)}%">${[1,2,3].map(k=>`<s class="${n>=k?'on':''}"></s>`).join('')}</i>`).join('')}</span>`;
 }
 function renderProgress(accounts,user){
  const league=accounts.read('beybattleLeague',null),story=accounts.read('patternTrainerJourney',null),sky=accounts.read('climberSkybound',null),foam=accounts.read('foamRush',null);
  const stars=Array.from({length:9},(_,i)=>Math.min(3,league?.league?.medals?.[i]||0)),medals=Array.from({length:10},(_,i)=>bits(sky?.medals?.[i]||0)),toys=Array.from({length:9},(_,i)=>bits(foam?.stars?.[i]||0));
  const beaten=stars.filter(Boolean).length,cleared=medals.filter(Boolean).length,seals=story?.completed||0,met=story?.starter!==null&&story?.starter!==undefined;
  const battled=!!(league?.wins||beaten||met),climbed=cleared>0||sky?.best>0,blasted=toys.some(Boolean)||foam?.best>0,calmed=toys.filter(Boolean).length,played=battled||climbed||blasted;
  $('battle-progress').innerHTML=rungs(stars,i=>TIERS[i][1])+`<span class="goal">${!battled?'9 rivals. <b>1 final boss.</b>':beaten===9?'<b>League champion!</b> '+add(stars)+' / 27 stars':`Next: <b>${TIERS[beaten][0]} tier</b>`}</span>`;
  $('road-progress').innerHTML=`<span class="goal">${!met?'The wind has stopped. <b>Find out why.</b>':seals>5?'<b>The wind is free!</b>':`<b>Chapter ${seals+1}</b> · ${PLACES[seals]}`}</span>`;
  $('sky-progress').innerHTML=rungs(medals,i=>WORLDS[i>>1])+`<span class="goal">${climbed?`<b>${add(medals)} / 30 medals</b> · ${sky.best?`best ${sky.best} m`:CLIMB_RANKS[cleared>>1]}`:'10 stages. <b>1 huge sky.</b>'}</span>`;
  $('foam-progress').innerHTML=rungs(toys,i=>ROOMS[i/3|0])+`<span class="goal">${blasted?`<b>${add(toys)} / 27 stars</b>${foam.best?` · wave ${foam.best}`:calmed<9?` · mission ${Math.min(9,toys.findIndex(n=>!n)+1)}`:''}`:'Blast the toys. <b>Hit the key!</b>'}</span>`;
  $('battle-play').textContent=battled&&(league?.wins||beaten)?'Continue':'Play';$('road-play').textContent=met?'Continue':'Play';$('sky-play').textContent=climbed?'Continue':'Play';$('foam-play').textContent=blasted?'Continue':'Play';
  $('games-heading').textContent=played?'Keep going!':'Pick a game';
  const stats=$('trainer-stats');stats.hidden=!played;
  stats.innerHTML=[[add(stars),27,'stars','star'],[add(toys),27,'Foam Rush stars','blaster'],[seals,6,'seals','seal'],[add(medals),30,'medals','medal']].map(([n,total,name,art])=>`<li class="counter" aria-label="${n} of ${total} ${name}"><img src="assets/ui/${art}.webp" alt=""><b>${n}</b><small>/${total}</small></li>`).join('');
  $('trainer-blade').src=`assets/blades/${battled&&Number.isInteger(league?.player)?league.player:31}.webp`;
  document.querySelector('.trainer-badge').style.setProperty('--badge',beaten&&beaten<9?TIERS[beaten-1][1]:'var(--tier-god)');
  // The games' own motion and performance switches count here too.
  stage?.calm(league?.motion===false||league?.low===true||sky?.reduced===true||foam?.reduced===true||foam?.low===true);
  return played;
 }
 function render(accounts,verified){
  const user=accounts.user;
  document.body.classList.toggle('trainer-active',!!user);
  $('trainer-button').textContent=user?user.name:'Sign in';
  $('trainer-button').disabled=false;
  $('trainer-button').onclick=()=>openWhenReady();
  $('guest-progress-invite').hidden=true;
  const played=renderProgress(accounts,user);
  if(user){
   $('welcome-heading').replaceChildren(document.createTextNode('Welcome back, '),Object.assign(document.createElement('em'),{textContent:user.name+'.'}));
   $('welcome-copy').textContent=played?'Your stars are waiting.':'Tap a game. Win your first star.';
   $('welcome-actions').hidden=true;$('welcome-guest').hidden=true;
   $('welcome-trainer').hidden=false;$('manage-trainer').onclick=()=>openWhenReady();
   if(verified&&accounts.hasGuestProgress){$('guest-progress-invite').hidden=false;$('bring-guest-progress').onclick=()=>accounts.openImport();}
  }else{
   $('welcome-heading').textContent=played?'Welcome back!':accounts.enabled?'Save your stars':'Ready to play?';
   $('welcome-copy').textContent=accounts.enabled?'Make a trainer. Keep your stars on any device. No email.':'Your stars save on this device. Want them everywhere? Play at pattern-games.vercel.app.';
   // A host without accounts never shows a sign-in that cannot work.
   $('welcome-actions').hidden=!accounts.enabled;$('trainer-button').hidden=!accounts.enabled;$('welcome-guest').hidden=!accounts.enabled;$('welcome-trainer').hidden=true;
   $('create-trainer').disabled=false;$('sign-in-trainer').disabled=false;
   $('create-trainer').onclick=()=>openWhenReady('create');$('sign-in-trainer').onclick=()=>openWhenReady('login');
   $('play-guest').onclick=()=>{
    $('welcome-copy').textContent='Tap a game to play. Your stars save on this device.';
    $('games-heading').focus({preventScroll:true});scrollTo({top:0});
   };
  }
  // Hosts without accounts already know the answer; never cover it.
  if(!verified&&accounts.enabled)$('trainer-status').textContent='Checking your trainer…';
 }

 // --- the stage: THE PATTERN really spins, from 12 pictures of a sixth of a turn
 function createStage(){
  const section=document.querySelector('.stage'),battle=document.querySelector('.battle'),climb=document.querySelector('.climb'),canvas=$('hero-spin'),still=canvas.previousElementSibling,ctx=canvas.getContext('2d');
  const COLS=4,FRAMES=12,MAX_SPARKS=54,INKS=['#fff3c4','#ffd24a','#8fe4ff','#ff9be0'],sparks=[];
  let sheet=null,awake=true,off=false,raf=0,last=0,frame=0,rate=0,held=false,surge=0,clock=0,ratio=1;
  const quiet=()=>off||reduce.matches;
  function resize(){const r=canvas.getBoundingClientRect(),w=canvas.offsetWidth,h=canvas.offsetHeight;if(!r.width)return;ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(9e5/(w*h)));canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
  // Sparks leave the rim the way the blade turns, on the same tilted circle.
  function spark(speed){
   if(sparks.length>=MAX_SPARKS)return;
   const a=Math.random()*Math.PI*2,v=(.5+Math.random())*speed;
   sparks.push({x:Math.cos(a)*.47,y:Math.sin(a)*.36+.03,vx:-Math.sin(a)*v+Math.cos(a)*v*.35,vy:Math.cos(a)*v*.72+Math.sin(a)*v*.3-.12,life:1,fade:1.5+Math.random()*1.4,ink:INKS[Math.random()*4|0]});
  }
  function draw(){
   const w=canvas.width,h=canvas.height,size=w/1.7,cw=sheet.naturalWidth/COLS,ch=sheet.naturalHeight/(FRAMES/COLS),bh=size*ch/cw,x=(w-size)/2,y=(h-size*still.height/still.width)/2+(size*737/900-bh)/2;
   ctx.clearRect(0,0,w,h);
   const f=((frame%FRAMES)+FRAMES)%FRAMES,i=f|0,mix=f-i,cell=n=>ctx.drawImage(sheet,n%COLS*cw,(n/COLS|0)*ch,cw,ch,x,y,size,bh);
   cell(i);if(mix>.02){ctx.globalAlpha=mix;cell((i+1)%FRAMES);ctx.globalAlpha=1;}
   ctx.lineCap='round';
   for(const s of sparks){const px=w/2+s.x*size,py=h/2+s.y*size;ctx.globalAlpha=Math.min(1,s.life*1.6);ctx.strokeStyle=s.ink;ctx.lineWidth=(1+s.life*2.4)*ratio;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-s.vx*size*.055,py-s.vy*size*.055);ctx.stroke();}
   ctx.globalAlpha=1;
  }
  function tick(now){
   raf=0;if(!awake||quiet()||!sheet)return;
   const dt=Math.min(.05,(now-last)/1000||.016);last=now;clock+=dt;
   // Every few seconds it powers up by itself, so touch screens see it too.
   if(clock>5){clock=0;surge=1;for(let i=0;i<22;i++)spark(1.5);}
   surge=Math.max(0,surge-dt*1.1);battle.classList.toggle('surge',surge>.25||held);
   const goal=held?84:19+surge*60;rate+=(goal-rate)*Math.min(1,dt*5);frame+=rate*dt;
   if(Math.random()<dt*(held?70:16+surge*40))spark(held?1.4:.9);
   for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.life-=dt*s.fade;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=dt*.7;if(s.life<=0)sparks.splice(i,1);}
   draw();wake();
  }
  function wake(){if(!raf&&awake&&!quiet()&&sheet)raf=requestAnimationFrame(tick);}
  async function load(){
   if(sheet||quiet()||!ctx)return;
   const image=new Image();image.src='assets/arcade/pattern-spin.webp';
   try{await image.decode();}catch{return;}   // the still picture stays
   sheet=image;resize();rate=90;last=performance.now();draw();still.style.visibility='hidden';wake();
  }
  function settle(){
   document.body.classList.toggle('still',quiet());
   if(quiet())still.style.visibility='';else if(sheet)still.style.visibility='hidden';
   if(quiet())battle.classList.remove('surge');else if(document.readyState==='complete')load();wake();
  }
  const watch=el=>{const o=new IntersectionObserver(([entry])=>{el.classList.toggle('asleep',!entry.isIntersecting);if(el===section){awake=entry.isIntersecting&&!document.hidden;last=performance.now();wake();}});o.observe(el);};
  watch(section);
  document.addEventListener('visibilitychange',()=>{awake=!document.hidden&&!section.classList.contains('asleep');last=performance.now();wake();});
  new ResizeObserver(()=>{if(sheet){resize();draw();}}).observe(canvas);
  reduce.addEventListener?.('change',settle);
  const press=(card,on)=>()=>{
   if(card===battle)held=on;
   else card.querySelectorAll('.hop,.leap,.leap img,.clouds').forEach(el=>el.getAnimations?.().forEach(a=>{a.playbackRate=on?2:1;}));
   wake();
  };
  for(const card of [battle,climb]){for(const type of ['pointerenter','pointerdown','focus'])card.addEventListener(type,press(card,true));for(const type of ['pointerleave','pointercancel','blur'])card.addEventListener(type,press(card,false));}
  if(document.readyState==='complete')load();else window.addEventListener('load',()=>load(),{once:true});
  window.addEventListener('pageshow',event=>{if(event.persisted){held=false;last=performance.now();wake();}});
  settle();
  return {calm(value){if(value!==off){off=value;settle();}}};
 }
 // The line under the heading already says where a guest's stars live; only news is worth a second line.
 const status=$('trainer-status'),hush=()=>{status.hidden=/^Guest · saved/.test(status.textContent);};new MutationObserver(hush).observe(status,{childList:true,characterData:true,subtree:true});hush();
 stage=createStage();
 render(window.patternAccountsPreview,false);
 window.patternArcadePreviewReady=true;
 window.patternAccountsReady.then(accounts=>{
  render(accounts,true);
  window.patternArcadeReady=true;
 });
})();
