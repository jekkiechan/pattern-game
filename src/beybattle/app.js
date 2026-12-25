import {ROSTER,ROLES,SPECIALS,ARENAS,STARTERS,BLADE_TIERS,abilityDescription} from './roster.js';
import {LEAGUE,readLeague,unlockedTier,totalStars,challengeGoals,awardTier,addStats} from './progression.js';
import {Match,STEP,COOLDOWN,GATE_SPIN,nearGate} from './engine.js';
import {Display} from './renderer.js';
import {Sound} from './audio.js';
import {CanvasDisplay} from './fallback.js';
import {TrainerJourney} from './journey-ui.js';
import {CHAPTERS} from './journey.js';
import {SpecialEffects} from './special-effects.js';
import {Entrance} from './entrance.js';
import {Popups} from './popups.js';
import {VisualTutorial} from './tutorial.js';
import {Practice} from './practice.js';
import {LESSONS,LessonClip,lesson} from '../../js/lessons.js';
async function main(){
const accounts=await window.patternAccountsReady;
const $=id=>document.getElementById(id);
// Clips become three still pictures for reduced motion and performance mode.
const still=()=>!options.motion||options.low,tutorial=new VisualTutorial($('help-dialog'),{still}),firstClip=new LessonClip($('first-clip'),{still});
function read(key,fallback){return accounts.read(key,fallback);}
const saved=read('beybattleLeague',{}),old=read('beybattleSave',{}),oldSettings=read('patternSettings',{});
const options={sound:saved.sound??oldSettings.sound??true,music:saved.music??true,intro:saved.intro??true,motion:saved.motion??!matchMedia('(prefers-reduced-motion: reduce)').matches,
 low:saved.low??false,difficulty:['rookie','challenger','expert'].includes(saved.difficulty)?saved.difficulty:'rookie',
 player:Number.isInteger(saved.player)&&ROSTER[saved.player]?saved.player:0,arena:ARENAS.some(a=>a.id===saved.arena)?saved.arena:'stadium',
 wins:Number(saved.wins)||0,trophies:Math.max(Number(saved.trophies)||0,Number(old.wins)||0),league:readLeague(saved.league),trained:!!saved.trained};
function save(){accounts.write('beybattleLeague',options);}
const sound=new Sound(options.sound,{music:options.music});
let display;
try{display=new Display($('scene'),{low:options.low,motion:options.motion});}catch(error){
 const fresh=document.createElement('canvas');fresh.id='scene';fresh.setAttribute('aria-label','Blade preview');$('scene').replaceWith(fresh);
 display=new CanvasDisplay(fresh,{low:options.low,motion:options.motion});
 console.info('Using the Canvas compatibility renderer.');
}
const specialEffects=new SpecialEffects($('battle-view'),display,options);
const popups=new Popups($('battle-view'),display);
const entrance=new Entrance($('entrance'),{onPhase:introPhase,onDone:introDone});
let screen='home',mode='duel',filter='starters',tierFilter='all',selected=options.player,arena=options.arena,rival=1,leagueTier=unlockedTier(options.league);
let session=null,match=null,paused=false,acc=0,last=0,hudClock=0,launchClock=0,noticeTime=0,finishDelay=0,finishHandled=false;
let pointerId=null,inspectX=0,pointer=null,keys=new Set();
const journey=new TrainerJourney($('journey-screen'),{battle:startJourneyBattle,home,storage:accounts});
function openJourney(){closeDialogs();setPaused(false);match=null;session=null;mode='journey';show('journey');}
function startJourneyBattle(chapter,starter){
 const c=CHAPTERS[chapter];mode='journey';selected=starter;arena=c.arena;rival=c.rival;sound.start();
 session={mode,player:starter,rivals:[rival],stage:0,score:[0,0],round:1,won:false,duelComplete:false,stats:{},chapter,arena,difficulty:c.difficulty};
 newRound();
}
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').hidden=true,2700);}
function portrait(id){return `assets/blades/${id}.webp`;}
function chooseRival(){if(mode==='league'){rival=LEAGUE[leagueTier].rival;}else{const pool=ROSTER.filter(c=>c.id!==selected&&c.id!==rival);rival=pool[Math.floor(Math.random()*pool.length)].id;}updateRival();}
function updateRival(){if(rival===selected&&mode!=='league')rival=(selected+1)%ROSTER.length;$('rival-name').textContent=ROSTER[rival].name;$('rival-portrait').src=portrait(rival);$('rival-caption').textContent=mode==='league'?LEAGUE[leagueTier].name.toUpperCase()+' TIER RIVAL':mode==='championship'?'FIRST CHALLENGER':'YOUR RIVAL';}
function show(next){
 specialEffects.clear();
 entrance.cancel();popups.clear();if(next!=='battle')drill.stop();if(next==='home')after=null;
 screen=next;document.querySelectorAll('main>.screen').forEach(el=>el.hidden=el.id!==next+'-screen');
 document.body.classList.toggle('in-battle',next==='battle');document.body.classList.toggle('in-practice',next==='battle'&&mode==='practice');document.body.dataset.screen=next;keys.clear();cancelPointer();
 if(!['battle','result'].includes(next))sound.scene(next==='journey'?'story':'menu');
 display.spirit=next==='home';
 if(next==='home'){$('home-view').append($('scene'));display.select(selected);updateFeatured();updateRecord();}
 if(next==='league')renderLeague();
 if(next==='journey')journey.open();
 if(next==='setup'){$('setup-view').append($('scene'));display.select(selected);renderCollection();updateInspector();updateRival();updateSettings();}
 if(next==='battle'){$('battle-view').prepend($('scene'));display.battle(match);specialEffects.battle(match);updateHUD();placeHUD();}
 if(next==='result'&&display.is3D&&match){$('result-view').append($('scene'));display.victory(mode==='practice'?0:match.winner);}
 else if(next!=='battle')display.leave?.();
 display.resize();acc=0;last=performance.now();window.scrollTo(0,0);
}
function updateRecord(){
 const frontier=unlockedTier(options.league),complete=options.league.medals.every(Boolean);
 $('record-line').textContent=options.wins||options.trophies?`${options.wins} duel wins · ${options.trophies} trophies · ${totalStars(options.league)} league stars`:'Progress saves on this device.';
 $('league-preview-rank').textContent=complete?'GOD TIER CONQUERED':LEAGUE[frontier].name.toUpperCase()+' TIER';
 $('league-preview-stars').textContent=totalStars(options.league)+' / 27 ★';
 $('league-preview-fill').style.width=(totalStars(options.league)/27*100)+'%';
 $('league-preview-copy').textContent=complete?'Replay your favorite rivals and collect every skill star.':`${LEAGUE[frontier].theme} · ${frontier+1} of 9 tiers`;
 $('play-league').innerHTML=(totalStars(options.league)?'CONTINUE LEAGUE RUN':'START LEAGUE RUN')+' <span>→</span>';
}
function renderLeague(){
 const frontier=unlockedTier(options.league),stars=totalStars(options.league);
 $('league-stars').textContent=stars+' / 27';
 $('league-map').innerHTML=LEAGUE.map((tier,i)=>{const medals=options.league.medals[i],locked=i>frontier;return `<button class="league-node ${i===frontier?'current':''} ${medals?'complete':''}" data-tier="${i}" ${locked?'disabled':''} style="--tier:${BLADE_TIERS[tier.name.toUpperCase()].color}" aria-label="${tier.name} tier. ${locked?'Win the previous tier to unlock':medals?medals+' of 3 stars. Replay':'Ready to play'}"><span class="tier-node-top"><b>${String(i+1).padStart(2,'0')}</b><span>${locked?'LOCKED':medals?'★'.repeat(medals)+'☆'.repeat(3-medals):'UP NEXT'}</span></span><img src="${portrait(tier.rival)}" alt="" loading="lazy"><strong>${tier.name}</strong><span class="tier-theme">${tier.theme}</span><small>${ROSTER[tier.rival].name}</small><span class="tier-venue">${ARENAS.find(a=>a.id===tier.arena).name}</span><span class="tier-node-play">${locked?'Win '+LEAGUE[i-1].name:medals?'REPLAY CHALLENGE ↻':'ENTER THIS TIER →'}</span></button>`;}).join('');
 $('league-summary').textContent=options.league.medals.every(Boolean)?'All nine tiers conquered. Chase the remaining skill stars, one great move at a time.':'Win a duel to unlock the next tier. Two bonus skill stars reward clever play. Your best result stays saved.';
}
function updateFeatured(){const c=ROSTER[selected];$('featured-name').textContent=c.name;$('featured-role').textContent=ROLES[c.role].label.toUpperCase();$('featured-role').style.color=ROLES[c.role].color;document.querySelectorAll('#featured-switches button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.id===selected));}
function setup(nextMode){
 mode=nextMode;session=null;match=null;closeDialogs();setPaused(false);arena=mode==='league'?LEAGUE[leagueTier].arena:options.arena;
 $('setup-mode').textContent=mode==='league'?LEAGUE[leagueTier].name.toUpperCase()+' TIER / LOADOUT':nextMode.toUpperCase()+' / LOADOUT';
 $('change-rival').hidden=['championship','league'].includes(mode);$('match-settings').hidden=mode==='league';$('league-context').hidden=mode!=='league';
 if(mode==='league'){const tier=LEAGUE[leagueTier];$('league-context-title').textContent=`${leagueTier+1} / 9 · ${tier.theme}`;$('league-context-copy').textContent=tier.tip;$('league-goals').innerHTML=challengeGoals(leagueTier).map(g=>`<span>☆ ${g.label}</span>`).join('');}
 $('start-match').innerHTML=mode==='practice'?'START PRACTICE <span>→</span>':mode==='championship'?'VIEW YOUR BRACKET <span>→</span>':mode==='league'?'CHALLENGE '+LEAGUE[leagueTier].name.toUpperCase()+' <span>→</span>':'ENTER STADIUM <span>→</span>';chooseRival();show('setup');
}
function updateInspector(){
 const c=ROSTER[selected],role=ROLES[c.role];$('blade-name').textContent=c.name;$('blade-role').textContent=role.label.toUpperCase();$('blade-role').style.color=role.color;$('blade-number').textContent='NO. '+String(c.id+1).padStart(3,'0');$('blade-desc').textContent=c.description;
 $('blade-stats').innerHTML=role.stats.map((n,i)=>`<div aria-label="${['Attack','Defense','Endurance'][i]} ${n} out of 5"><span>${['ATTACK','DEFENSE','ENDURANCE'][i]}</span><div class="stat-ticks">${Array.from({length:5},(_,j)=>`<i class="${j<n?'on':''}"></i>`).join('')}</div></div>`).join('');
 $('special-name').textContent=c.specialName;$('special-desc').textContent=abilityDescription(c);$('role-tip').textContent=role.tip;
 $('blade-tier').textContent=BLADE_TIERS[c.tier].label.toUpperCase()+' TIER';$('blade-tier').style.setProperty('--tier',BLADE_TIERS[c.tier].color);
 options.player=selected;save();
}
function selectBlade(id){selected=id;display.select(id);updateInspector();updateRival();document.querySelectorAll('.blade-card').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.id===id));}
const filters=[['starters','Starter picks'],['all','All 33'],['attack','Attack'],['defense','Defense'],['stamina','Stamina'],['balance','Balance']];
function renderCollection(){
 $('blade-filters').innerHTML=filters.map(([key,label])=>`<button data-filter="${key}" aria-pressed="${filter===key}">${label}</button>`).join('');
 const query=$('blade-search').value.trim().toLowerCase();const cards=ROSTER.filter(c=>(query?true:filter==='all'||filter==='starters'&&STARTERS.includes(c.id)||c.role===filter)&&(tierFilter==='all'||c.tier===tierFilter)&&(!query||c.name.toLowerCase().includes(query)||c.role.includes(query)||c.tier.toLowerCase().includes(query)));
 $('blade-grid').innerHTML=cards.map(c=>`<button class="blade-card" data-id="${c.id}" aria-pressed="${selected===c.id}" aria-label="${c.name}, ${ROLES[c.role].label}, ${BLADE_TIERS[c.tier].label} tier"><img src="${portrait(c.id)}" alt="" width="128" height="96" loading="lazy" decoding="async"><b>${c.name}</b><span>${ROLES[c.role].label.toUpperCase()}</span><small class="tier-badge" style="--tier:${BLADE_TIERS[c.tier].color}">${BLADE_TIERS[c.tier].label.toUpperCase()}</small></button>`).join('');
 $('empty-search').hidden=cards.length>0;
}
function updateSettings(){
 const desc={rookie:'Longer warnings and a forgiving rival. A good place to learn.',challenger:'A reactive rival with the same stats and cooldowns as you.',expert:'A quicker rival that guards more often. No extra damage or health.'};
 document.querySelectorAll('[data-difficulty]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.difficulty===options.difficulty));$('difficulty-desc').textContent=desc[options.difficulty];
 $('arena-options').innerHTML=ARENAS.map(a=>`<button class="arena-option" data-arena="${a.id}" aria-pressed="${arena===a.id}"><i style="--arena-color:${a.color}"></i>${a.name}</button>`).join('');
 const ar=ARENAS.find(a=>a.id===arena);$('arena-desc').textContent=ar.description;$('settings-summary').textContent=ar.name+' · '+options.difficulty[0].toUpperCase()+options.difficulty.slice(1);if(mode!=='league')options.arena=arena;save();
}
function startSession(){
 sound.start();session={mode,player:selected,rivals:[rival],stage:0,score:[0,0],round:1,won:false,duelComplete:false,stats:{},tier:leagueTier,arena,difficulty:mode==='league'?LEAGUE[leagueTier].difficulty:options.difficulty};
 if(mode==='championship'){
  const pool=ROSTER.filter(c=>c.id!==selected);session.rivals=[];
  for(let i=0;i<3;i++){const at=Math.floor(Math.random()*pool.length);session.rivals.push(pool.splice(at,1)[0].id);}
  showBracket();
 }else newRound();
}
function newRound(){
 if(offerLessons())return;
 session.duelComplete=false;session.won=false;
 closeDialogs();setPaused(false);match=new Match(session.player,session.rivals[session.stage],{seed:Math.floor(Math.random()*1e8),arena:session.arena,difficulty:session.difficulty,practice:mode==='practice'});
 finishHandled=false;finishDelay=0;launchClock=0;setLock(false);display.leave?.();$('launch-panel').hidden=false;$('battle-announcement').textContent='';$('rival-warning').hidden=true;
 battleHeading();if(mode==='practice')drill.begin(match,drillFrom);else drill.stop();
 show('battle');beginEntrance();
}
function battleHeading(){
 $('match-label').textContent=mode==='practice'?'PRACTICE · NO LOSING':`${mode==='journey'?CHAPTERS[session.chapter].place:mode==='league'?LEAGUE[session.tier].name.toUpperCase()+' TIER':mode==='championship'?`CHAMPIONSHIP ${session.stage+1}/3`:'DUEL'} · ROUND ${session.round}`;
 $('battle-objective').hidden=!['league','journey'].includes(mode);
 if(mode==='journey')$('battle-objective').innerHTML=`${CHAPTERS[session.chapter].objective} <span class="keys-only">Dash · Q / Guard · E / Special · Space</span>`;
 $('arena-label').textContent=ARENAS.find(a=>a.id===match.arena).name.toUpperCase();
}
// A full entrance for each new rival; later rounds get a quick title.
function beginEntrance(){
 const fresh=session.met!==session.stage;session.met=session.stage;
 const kind=!options.intro||mode==='practice'?null:!options.motion||!display.is3D?(fresh?'still':null):fresh?'full':'round';
 document.body.classList.toggle('cinema',!!kind);
 if(!kind)return introDone();
 if(kind==='full')display.intro();else display.launchPose?.(0);
 sound.scene('intro');
 const names={journey:()=>CHAPTERS[session.chapter].place,league:()=>LEAGUE[session.tier].name+' tier',championship:()=>['Opening duel','Semi-final','The final'][session.stage]};
 entrance.play(kind,{player:match.blades[0].cfg,rival:match.blades[1].cfg,arena:ARENAS.find(a=>a.id===match.arena),label:names[mode]?.()??'Quick duel',round:session.round});
}
function introPhase(phase){
 if(['player','rival','versus','round'].includes(phase))sound.play('slam',{pan:phase==='player'?-.4:phase==='rival'?.4:0,power:phase==='versus'?1:.7});
 if(phase==='fly')sound.play('cheer',{power:.8});
 if(phase==='3'){display.launchPose?.(1.1);}
 if(/\d/.test(phase))sound.play('countdown');
}
function introDone(){
 document.body.classList.remove('cinema');document.body.classList.add('launching');
 display.launchPose?.(options.motion?.5:0);placeHUD();launchClock=0;
 if(mode==='practice'&&drill.skipsLaunch)launch(true);
}
function launch(auto=false){if(screen!=='battle'||match?.state!=='ready'||paused||entrance.playing)return;sound.start();document.body.classList.remove('launching');const phase=(Math.sin(launchClock*2.7)+1)/2;const quality=auto?.5:1-Math.abs(phase-.5)*2;if(mode==='practice'&&!drill.launched(quality,auto)){document.body.classList.add('launching');return;}match.launch(quality);display.rip?.();sound.play('launch',{power:quality});sound.play('cheer',{power:.6});sound.scene('battle');$('launch-panel').hidden=true;placeHUD();
 !auto&&quality>=.8?announce('PERFECT LAUNCH!',1.2,'gold','+14 energy'):announce('LET IT RIP!',1.2,'hype');}
function announce(text,seconds=1.4,tone='',sub=''){if(drill.on&&!cheering)return;const el=$('battle-announcement');el.textContent=text;if(sub){const line=document.createElement('small');line.textContent=sub;el.append(' ',line);}el.dataset.tone=tone;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');noticeTime=seconds;}
// Tell the camera how much of the view the scoreboard and controls cover.
function placeHUD(){
 if(!display.insets||screen!=='battle')return;
 const view=$('battle-view').getBoundingClientRect(),board=mode==='practice'?drill.layout():$('scoreboard').getBoundingClientRect(),low=match?.lock?$('clash-panel'):match?.state==='ready'&&!$('launch-panel').hidden?$('launch-panel'):$('action-bar'),bar=low.getBoundingClientRect();
 const side=innerHeight<541&&innerWidth>innerHeight;
 display.insets(side?0:Math.max(0,board.bottom-view.top),!bar.height?0:Math.max(0,view.bottom-bar.top)*(side?low.id==='action-bar'?0:.5:1));
}
function setLock(on){document.body.classList.toggle('clashing',on);$('clash-panel').hidden=!on;if(on){$('rival-warning').hidden=true;$('clash-button').focus({preventScroll:true});}placeHUD();}
function tapClash(){if(paused||!match?.lock)return false;match.mash(0);const b=$('clash-button');b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');return true;}
function action(type){if(screen!=='battle'||!match||paused||match.state!=='playing')return;sound.start();if(match.lock)return tapClash();if(mode==='practice'&&!drill.allows(type))return;
 if(type==='dash')match.dash(0,match.blades[0].steer);if(type==='guard')match.guard(0);if(type==='special')match.special(0);updateHUD();
}
// --- guided practice -------------------------------------------------------
let cheering=false,after=null,drillFrom=null;   // after: where practice returns to
const drill=new Practice($('battle-screen'),{display,sound,
 cheer(text){cheering=true;announce(text,1.2,'gold');cheering=false;sound.play('star');const b=$('coach-burst');b.classList.remove('go');void b.offsetWidth;b.classList.add('go');},
 done(){
  trained();if(!drill.single)return finishRound();
  const next=LESSONS[LESSONS.indexOf(lesson(drill.lesson))+1];
  $('coach-next').textContent=next?'Next: '+next.name:'Play now!';$('coach-next').onclick=()=>next?openDialog('help-dialog',next.id):after?leavePractice():setup('duel');
  $('coach-leave').textContent=after?.label??'Back to home';$('coach-next').focus({preventScroll:true});
 }});
function trained(){if(!options.trained){options.trained=true;save();}}
// Remember exactly where the player is, so trying a move never costs a battle.
function bookmark(){
 const at={mode,session,match,selected,arena,rival,leagueTier},from=screen,next=$('result-next').onclick,back=()=>{({mode,session,match,selected,arena,rival,leagueTier}=at);};
 if(from==='battle'&&match)return {label:'Back to your battle',go(){back();resumeBattle();}};
 if(from==='result'&&session)return {label:'Back to your match',go(){back();next();}};
 if(from==='setup')return {label:'Choose your blade',go(){back();setup(mode);}};
 if(from==='bracket')return {label:'Back to your bracket',go(){back();showBracket();}};
 if(from==='league')return {label:'Back to your league',go(){back();show('league');}};
 if(from==='journey')return {label:'Back to your journey',go:openJourney};
 return null;
}
// Put a battle that was left for practice back on screen, paused.
function resumeBattle(){
 finishHandled=false;finishDelay=0;$('launch-panel').hidden=match.state!=='ready';$('battle-announcement').textContent='';
 battleHeading();show('battle');if(match.state==='ready')introDone();setLock(!!match.lock);openDialog('pause-dialog');
}
function warmup(from=null){
 if(mode!=='practice')after??=bookmark();
 closeDialogs();mode='practice';drillFrom=from;arena=from?'stadium':options.arena;chooseRival();startSession();
}
function leavePractice(){trained();drill.stop();closeDialogs();setPaused(false);const back=after;after=null;if(back)back.go();else home();}
// A new player's first battle opens with a choice: try the moves, watch them, or skip.
let firstBattle=null;
function offerLessons(){
 if(options.trained||mode==='practice')return false;
 const at={mode,session,selected,arena,rival,leagueTier};
 firstBattle=()=>{firstBattle=null;({mode,session,selected,arena,rival,leagueTier}=at);newRound();};
 openDialog('first-dialog');firstClip.show(lesson('goal'));firstClip.auto();return true;
}
function startFirst(){trained();const go=firstBattle;closeDialogs();go?.();}
function updateHUD(){
 if(!match)return;const [a,b]=match.blades;
 if($('player-name').textContent!==a.cfg.name)$('player-name').textContent=a.cfg.name;if($('opponent-name').textContent!==b.cfg.name)$('opponent-name').textContent=b.cfg.name;
 [['player',a],['opponent',b]].forEach(([pre,x])=>{const img=$(pre+'-portrait');if(+img.dataset.id!==x.id){img.dataset.id=x.id;img.src=portrait(x.id);}});
 [a,b].forEach((blade,i)=>{const pre=i?'opponent':'player';$(pre+'-spin').style.transform=$(pre+'-spin-ghost').style.transform=`scaleX(${blade.spin/100})`;$(pre+'-card').classList.toggle('danger',blade.spin<25&&match.state==='playing');$(pre+'-spin-number').textContent=Math.ceil(blade.spin);$(pre+'-status').textContent=blade.guard>0?'GUARDING':blade.specialTime>0?'SPECIAL':blade.spin<25?'LOW SPIN':match.state==='ready'?'READY':'SPINNING';});
 $('player-score').innerHTML=Array.from({length:2},(_,i)=>`<i class="${i<session.score[0]?'won':''}"></i>`).join('');$('opponent-score').innerHTML=Array.from({length:2},(_,i)=>`<i class="${i<session.score[1]?'won':''}"></i>`).join('');
 $('round-time').textContent=`0:${String(Math.floor(match.time)).padStart(2,'0')}`;
 const ready=match.state==='playing'&&!paused;
 for(const [name,cd,total,label]of [['dash',a.dashCD,COOLDOWN.dash,a.counterReady>0?'Counter now!':'Close the gap'],['guard',a.guardCD,COOLDOWN.guard,'Block a rush']]){
  $(name+'-button').disabled=!ready||cd>0;$(name+'-status').textContent=cd>0?`Ready in ${cd.toFixed(1)}s`:label;$(name+'-button').querySelector('i').style.transform=`scaleX(${1-cd/total})`;
 }
 $('special-button').disabled=!ready||a.energy<100;$('special-button').classList.toggle('ready',a.energy>=100);$('special-status').textContent=a.energy>=100?'Ready to unleash':`Energy ${Math.floor(a.energy)}%`;$('special-button').querySelector('i').style.transform=`scaleX(${a.energy/100})`;
 const distance=Math.hypot(a.x-b.x,a.z-b.z),incoming=b.warning>0||b.rush>0,urgent=b.rush>0&&distance<3.5||b.warning>0&&b.warning<.12&&distance<2.4;
 if(match.lock){$('clash-fill').style.transform=`scaleX(${.5+match.lockLead()*.5})`;}
 const warned=incoming&&match.state==='playing'&&!match.lock&&!display.cutInOn?.();$('rival-warning').hidden=!warned;document.body.classList.toggle('warned',warned);document.body.classList.toggle('decided',match.state==='over');$('rival-warning').textContent=urgent?'RUSH! · GUARD NOW':b.rush>0?'RIVAL RUSHING · GET READY':'RIVAL WINDING UP…';$('rival-warning').classList.toggle('urgent',urgent);
 $('guard-button').classList.toggle('incoming',urgent&&a.guardCD<=0&&ready);$('dash-button').classList.toggle('counter-ready',a.counterReady>0&&ready);
 $('dash-button').querySelector('b').textContent=a.counterReady>0?'COUNTER':'DASH';
 const danger=x=>x.spin<GATE_SPIN&&match.time<32&&!match.practice&&Math.hypot(x.x,x.z)>match.radius*.55&&nearGate(x.x,x.z,.5);
 $('battle-hint').textContent=match.lock?'Spin clash! Tap as fast as you can.':danger(a)?'Danger! Steer away from the red gate.':danger(b)?'Rival is at the gate. Dash to knock them out!':a.counterReady>0?`Perfect guard! Tap Counter in ${a.counterReady.toFixed(1)}s for a stronger reply.`:urgent?'Guard now! A well-timed block opens a counter-dash.':b.warning>0?'Rival winding up. Get ready to guard as the rush begins.':match.arena==='volcano'&&match.time%10>7?'The outer ring is heating up! Steer toward the center.':a.energy>=100?'Your signature move is ready. Tap Special.':b.guard>0?'Rival is guarding. Wait for the shield to fade before you dash.':a.spin<25?'Low spin. Guard a rush, then make your next dash count.':match.time>32?'Final spin! The safe area is closing in.':match.time<5?'Your blade moves on its own. You choose when to strike.':match.arena==='cyber'?'Hold the glowing center to charge your Special faster.':match.arena==='rail'?'Near the outer rail? Dash to ride it for a speed boost.':'Dash to attack. Time your guard. Counter to strike back.';
 if(mode==='league'){
  const goals=challengeGoals(session.tier,addStats({...session.stats},a.stats)),bonus=goals.slice(1),goal=bonus.find(g=>!g.done)||bonus[1];
  $('battle-objective').textContent=bonus.every(g=>g.done)?'★ Both skill stars ready! Win the duel to keep them.':`☆ ${goal.label} · ${goal.value} / ${goal.target}`;
 }
}
function finishRound(){
 $('result-reward').hidden=true;
 $('result-loadout').hidden=mode==='journey';
 const resultBack=$('result-screen').querySelector('.back-home');resultBack.textContent=mode==='journey'?'Return to journey':'Back to home';resultBack.onclick=mode==='journey'?openJourney:home;
 if(mode==='practice'){
  trained();drill.stop();
  $('result-eyebrow').textContent='PRACTICE COMPLETE';$('result-title').textContent='You’re ready!';$('result-description').textContent='You know every move. Now win a real battle!';$('result-score').innerHTML='';$('result-tip').textContent='Orange warning? Guard. Gold bar? Special!';
  $('result-next').textContent=(after?.label??'Play a real duel')+' →';$('result-next').onclick=()=>{const back=after;after=null;if(back)back.go();else setup('duel');};
 }else{
  const winner=match.winner;if(winner!==null)session.score[winner]++;addStats(session.stats,match.blades[0].stats);
  const done=session.score.some(s=>s>=2);session.duelComplete=done;session.won=session.score[0]>=2;
  if(done&&session.won){options.wins++;if(mode==='championship'&&session.stage===2){options.trophies++;const legacy=read('beybattleSave',{});accounts.write('beybattleSave',{...legacy,wins:options.trophies,lastWinChar:ROSTER[selected].name});}save();}
  $('result-eyebrow').textContent=done?(mode==='championship'&&session.won&&session.stage===2?'CHAMPIONSHIP COMPLETE':'DUEL COMPLETE'):match.reason.toUpperCase();
  $('result-title').textContent=done?(session.won?(mode==='championship'&&session.stage===2?'Champion!':'Duel won!'):'Good battle.'):(winner===null?'Evenly matched.':winner===0?'Round won.':'Rival takes the round.');
  $('result-description').textContent=done?(session.won?'You read the battle and made your moves count.':'Your next attempt starts fresh. Every round is a chance to find your timing.'):(winner===null?'Both blades finished together. Replay this round.':`First to two wins. ${winner===0?'Keep your momentum.':'You can turn this around.'}`);
  $('result-score').innerHTML=`<div><span>YOU</span>${session.score[0]}</div><b class="divider">—</b><div><span>RIVAL</span>${session.score[1]}</div>`;
  const stats=match.blades[0].stats;$('result-tip').textContent=stats.guards===0?'Try this: wait for “GUARD NOW”, then tap Guard. It blocks 75% of incoming damage.':stats.specials===0?'Try this: watch the gold energy bar. When it fills, one tap unleashes your signature move.':stats.perfects===0?'Level up your timing: guard just as a rush hits to earn a perfect block and a counter-dash.':ROLES[ROSTER[selected].role].tip;
  $('result-next').textContent=!done?'NEXT ROUND →':mode==='championship'&&session.won&&session.stage<2?'NEXT CHALLENGER →':mode==='championship'&&!session.won?'RETRY THIS CHALLENGER →':'REMATCH →';
  $('result-next').onclick=()=>{if(!done){session.round++;newRound();}else if(mode==='championship'&&session.won&&session.stage<2){session.stage++;session.score=[0,0];session.round=1;showBracket();}else{session.score=[0,0];session.round=1;if(mode==='championship'&&session.won)session.stage=0;newRound();}};
  if(done){
   const originalNext=$('result-next').onclick;$('result-next').onclick=()=>{session.stats={};originalNext();};
  }
  if(mode==='league'){
   const tier=LEAGUE[session.tier],award=awardTier(options.league,session.tier,session.stats,done&&session.won);
   $('result-reward').hidden=false;$('result-reward').innerHTML=`<p class="reward-title">${done&&session.won?'★'.repeat(award.stars)+'☆'.repeat(3-award.stars)+' · '+tier.name.toUpperCase()+' TIER CLEARED':tier.name.toUpperCase()+' TIER · SKILL STARS'}</p><div>${award.goals.map(g=>`<span class="${g.done?'earned':''}">${g.done?'★':'☆'} ${g.label} <small>${g.value}/${g.target}</small></span>`).join('')}</div>`;
   if(done&&session.won){
    options.league=award.league;save();$('result-title').textContent=session.tier===8?'God tier conquered!':tier.name+' conquered!';
    $('result-description').textContent=session.tier===8?'Nine tiers. Nine rivals. You mastered the league. Replay any tier to collect every skill star.':`${LEAGUE[session.tier+1].name} tier is unlocked. Your ${award.stars} ${award.stars===1?'star is':'stars are'} saved. Replay anytime to improve your best.`;
    $('result-next').textContent=session.tier===8?'VIEW MY LEAGUE →':'NEXT TIER · '+LEAGUE[session.tier+1].name.toUpperCase()+' →';
    $('result-next').onclick=()=>{if(session.tier===8){match=null;show('league');}else{leagueTier=session.tier+1;setup('league');}};
   }else if(done){$('result-description').textContent='Your unlocked tiers and best stars are safe. Try this rival again with a fresh start.';$('result-next').textContent='TRY THIS TIER AGAIN →';}
  }
  if(mode==='journey'&&done){
   const chapter=session.chapter,c=CHAPTERS[chapter];
   journey.complete(chapter,session.won);
   $('result-eyebrow').textContent=c.place+' · '+(session.won?'Seal earned':'A chance to try again');
   $('result-title').textContent=session.won?c.seal+' seal earned.':'The road is still yours.';
   $('result-description').textContent=session.won?`${c.title} · Your partner and your story move forward.`:'Every trainer loses sometimes. Retry with full spin, or return to the map. Your earned seals are safe.';
   $('result-next').textContent=session.won?'Continue the story →':'Try this duel again →';
   $('result-next').onclick=session.won?openJourney:()=>startJourneyBattle(chapter,journey.state.starter);
  }
 }
 $('result-emblem').innerHTML=`<img src="${portrait(selected)}" alt="${ROSTER[selected].name}">`;
 const s=session.duelComplete?session.stats:match.blades[0].stats;$('result-stats').innerHTML=[['DASH HITS',s.rushHits],['PERFECT GUARDS',s.perfects],['SPECIALS',s.specials]].map(([label,n])=>`<div><b>${n||0}</b><span>${label}</span></div>`).join('');
 $('result-screen').classList.toggle('celebrate',mode==='practice'||match.winner===0);const good=mode==='practice'||match.winner===0;sound.play(good?'win':'lose');sound.scene(good?'victory':'defeat');if($('result-reward').querySelector('.earned'))sound.play('star');show('result');
}
function showBracket(){
 $('bracket-list').innerHTML=session.rivals.map((id,i)=>`<div class="bracket-rival ${i===session.stage?'current':''}"><small>${['OPENING DUEL','SEMI-FINAL','FINAL'][i]}</small><img src="${portrait(id)}" alt=""><b>${ROSTER[id].name}</b><span>${i<session.stage?'WON ✓':i===session.stage?'UP NEXT':'WAITING'}</span></div>`).join('');show('bracket');
}
function closeDialogs(){document.querySelectorAll('dialog[open]').forEach(d=>d.close());}
function openDialog(id,move){if(screen==='battle')setPaused(true);keys.clear();cancelPointer();if(!$(id).open)$(id).showModal();if(id==='help-dialog')tutorial.show(Math.max(0,LESSONS.indexOf(lesson(move))));}
function setPaused(on){paused=on;sound.pause(on);}
function pause(){if(screen==='battle'&&!document.querySelector('dialog[open]'))openDialog('pause-dialog');}
function home(){closeDialogs();setPaused(false);match=null;session=null;show('home');}
$('play-duel').onclick=()=>setup('duel');$('play-practice').onclick=()=>{after=null;drillFrom=null;setup('practice');};$('play-championship').onclick=()=>setup('championship');
$('play-league').onclick=()=>show('league');$('league-map').onclick=e=>{const b=e.target.closest('[data-tier]');if(b&&!b.disabled){leagueTier=+b.dataset.tier;setup('league');}};
$('play-journey').onclick=openJourney;
$('tier-filter').innerHTML='<option value="all">All tiers</option>'+Object.entries(BLADE_TIERS).map(([key,tier])=>`<option value="${key}">${tier.label}</option>`).join('');
$('tier-filter').onchange=e=>{tierFilter=e.target.value;filter='all';renderCollection();};
$('home-link').onclick=()=>screen==='battle'?pause():home();document.querySelectorAll('.back-home').forEach(b=>b.onclick=home);
$('blade-filters').onclick=e=>{const button=e.target.closest('[data-filter]');if(button){filter=button.dataset.filter;renderCollection();}};
$('blade-search').oninput=renderCollection;$('blade-grid').onclick=e=>{const button=e.target.closest('[data-id]');if(button)selectBlade(+button.dataset.id);};
$('difficulty-options').onclick=e=>{const b=e.target.closest('[data-difficulty]');if(b){options.difficulty=b.dataset.difficulty;updateSettings();}};
$('arena-options').onclick=e=>{const b=e.target.closest('[data-arena]');if(b){arena=b.dataset.arena;updateSettings();}};
$('change-rival').onclick=chooseRival;$('start-match').onclick=startSession;$('bracket-next').onclick=newRound;
$('launch-button').onclick=()=>launch();$('auto-launch').onclick=()=>launch(true);
$('dash-button').onclick=()=>action('dash');$('guard-button').onclick=()=>action('guard');$('special-button').onclick=()=>action('special');
$('pause-button').onclick=pause;$('resume-button').onclick=()=>{$('pause-dialog').close();setPaused(false);};$('quit-match').onclick=()=>mode==='practice'?leavePractice():mode==='journey'?openJourney():home();
$('learn-button').onclick=()=>openDialog('help-dialog');
$('settings-button').onclick=()=>openDialog('settings-dialog');$('help-button').onclick=()=>openDialog('help-dialog');
$('pause-help').onclick=()=>{$('pause-dialog').close();openDialog('help-dialog');};$('leave-practice').onclick=$('coach-leave').onclick=leavePractice;
// TRY IT practises the move on show; the first lesson, and new players, get the whole path.
$('help-practice').onclick=()=>{const go=firstBattle;firstBattle=null;if(go)after={label:'Start your battle',go};warmup(tutorial.lesson.drill?tutorial.lesson.id:null);};
$('coach-skip').onclick=()=>match?.state==='ready'?launch(true):drill.skip();$('coach-again').onclick=()=>warmup(drill.lesson);
$('first-skip').onclick=startFirst;$('first-dialog').addEventListener('cancel',e=>{e.preventDefault();startFirst();});
$('first-try').onclick=()=>{const go=firstBattle;firstBattle=null;after={label:'Start your battle',go};warmup();};
$('first-watch').onclick=()=>{trained();$('first-dialog').close();openDialog('help-dialog');};
$('first-dialog').addEventListener('close',()=>firstClip.stop());$('help-dialog').addEventListener('close',()=>firstBattle?.());$('result-loadout').onclick=()=>setup(mode);
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]')){setPaused(false);acc=0;last=performance.now();}});
$('clash-button').onpointerdown=e=>{e.preventDefault();sound.start();tapClash();};
$('music-setting').checked=options.music;$('intro-setting').checked=options.intro;
$('music-setting').onchange=e=>{options.music=e.target.checked;applyOptions();};$('intro-setting').onchange=e=>{options.intro=e.target.checked;save();};
$('sound-setting').checked=options.sound;$('motion-setting').checked=!options.motion;$('quality-setting').checked=options.low;
function applyOptions(){sound.enabled=options.sound;sound.music=options.music;display.motion=options.motion;document.body.classList.toggle('reduced-motion',!options.motion);document.body.classList.toggle('performance-mode',options.low);save();}
$('sound-setting').onchange=e=>{options.sound=e.target.checked;applyOptions();};$('motion-setting').onchange=e=>{options.motion=!e.target.checked;applyOptions();};$('quality-setting').onchange=e=>{options.low=e.target.checked;display.quality(options.low);applyOptions();};
$('scene').addEventListener('pointerdown',e=>{if(e.button!==0||pointerId!==null||paused)return;pointerId=e.pointerId;inspectX=e.clientX;$('scene').setPointerCapture(e.pointerId);
 if(screen!=='battle'||!match)return;
 if(match.state==='over'){if(finishDelay<1.6)finishDelay=Math.min(finishDelay,.05);return;}
 if(tapClash())return;
 pointer={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,at:performance.now()};});
$('scene').addEventListener('pointermove',e=>{if(pointerId!==e.pointerId||paused)return;if(screen==='battle'){if(pointer){pointer.x=e.clientX;pointer.y=e.clientY;}}else if(display.hero&&screen!=='result'){display.hero.rotation.y+=(e.clientX-inspectX)*.012;inspectX=e.clientX;}});
// A quick flick across the arena is a dash; aiming near the rival homes in. Practice
// accepts a slower one, so the first try works.
function flick(e){
 const p=pointer;if(!p||paused||screen!=='battle'||match?.state!=='playing'||performance.now()-p.at>(mode==='practice'?600:280)||mode==='practice'&&!drill.allows('dash'))return;
 const dx=e.clientX-p.startX,dy=e.clientY-p.startY;if(Math.hypot(dx,dy)<42)return;
 const a=display.point(p.startX,p.startY),b=display.point(e.clientX,e.clientY),me=match.blades[0],foe=match.blades[1];
 const aim=Math.atan2(b.z-a.z,b.x-a.x),direct=Math.atan2(foe.z-me.z,foe.x-me.x),off=Math.abs(Math.atan2(Math.sin(aim-direct),Math.cos(aim-direct)));
 sound.start();match.dash(0,off<.7?null:{x:me.x+Math.cos(aim)*4,z:me.z+Math.sin(aim)*4});updateHUD();
}
function cancelPointer(){const id=pointerId;pointerId=null;pointer=null;if(id!==null&&$('scene').hasPointerCapture(id))$('scene').releasePointerCapture(id);if(match)match.blades[0].steer=null;}
$('scene').addEventListener('pointerup',flick);
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('scene').addEventListener(event,cancelPointer);
document.addEventListener('keydown',e=>{
 if(e.target instanceof HTMLInputElement||e.target.id==='skip-intro')return;
 if(document.querySelector('dialog[open]'))return;
 if(screen!=='battle')return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 keys.add(e.code);if(e.repeat)return;
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();}
 if(e.code==='Space'){if(entrance.playing)entrance.finish();else match.state==='ready'?launch():action('special');}
 if(e.code==='KeyQ')action('dash');if(e.code==='KeyE')action('guard');
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();cancelPointer();pause();});
document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('page-hidden',document.hidden);if(document.hidden)pause();acc=0;last=performance.now();});
window.addEventListener('resize',()=>{display.resize();placeHUD();});
// Hold a direction, or hold a point on the arena, to steer.
function steer(){if(!match)return;const b=match.blades[0];if(mode==='practice'&&drill.id!=='steer'){b.steer=null;return;}if(pointer){b.steer=performance.now()-pointer.at>110?display.point(pointer.x,pointer.y):null;return;}const x=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);const z=(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0);b.steer=x||z?{x:b.x+x*3,z:b.z+z*3}:null;}
let frameCount=0;
$('scene').addEventListener('webglcontextlost',e=>{e.preventDefault();pause();toast('Graphics interrupted. Your battle is paused.');});
$('scene').addEventListener('webglcontextrestored',()=>{display.resize();toast('Graphics restored. Resume when you’re ready.');});
// One place turns simulation events into picture, sound and words.
function present(e){
 display.event(e);specialEffects.event(e);
 const b=match.blades[e.i],mine=e.i===0,pan=Math.max(-.7,Math.min(.7,(e.x??b?.x??0)/7));
 const power={clash:Math.min(1,(e.power||0)/22),wall:Math.min(1,(e.power||0)/12),'special-impact':e.blocked?.3:1,'lock-tap':match.lock?Math.min(1,match.lock.push[e.i]/14):0}[e.type]??.7;
 if(!['launch','win','lose'].includes(e.type))sound.play(e.type,{power,pan});
 switch(e.type){
 case 'clash':e.taken?.forEach((n,i)=>{if(n>=1.5)popups.hit(match.blades[i],n,i===0?'mine':'');});break;
 case 'special-impact':if(e.amount>=1)popups.hit(match.blades[e.target],e.amount,(e.target===0?'mine ':'')+(e.blocked?'weak':'big'));break;
 case 'special':sound.play('roar',{pan,pitch:ROAR[b.cfg.motif]??1});break;
 case 'block':if(mine&&b.counterReady<=0)announce('NICE GUARD!',.7);popups.word(b,'BLOCK','blue');break;
 case 'perfect':if(mine)announce('PERFECT GUARD!',1,'gold','Counter now');popups.word(b,'PERFECT!','gold');break;
 case 'counter':if(mine)announce('COUNTER STRIKE!',.8,'gold');break;
 case 'rail':if(mine)announce('RAIL RUSH!',.7,'hype');break;
 case 'finalspin':announce('FINAL SPIN!',1.5,'danger','The ring is closing');sound.scene('final');break;
 case 'lock':keys.clear();setLock(true);sound.play('gasp');break;
 case 'lock-end':setLock(false);announce(e.winner===0?'CLASH WON!':e.winner===1?'CLASH LOST':'EVEN CLASH!',1,e.winner===0?'gold':e.winner===1?'danger':'',e.winner===0?'Rival −9 spin':e.winner===1?'You −9 spin':'');break;
 case 'finish':setLock(false);break;
 }
}
// How deep each spirit sounds.
const ROAR={dragon:.6,dino:.55,kraken:.5,bison:.7,shell:.65,titan:.6,meteor:.6,nemesis:.7,shark:.8,serpent:1.25,wolf:1.35,cerberus:1.1,pegasus:1.6,unicorn:1.7,phoenix:1.9,arrow:1.5,scythe:.85,orion:1.2,eye:1.3,pattern:1.4};
const FINISH_WORDS={burst:'BURST FINISH!',over:'OVER FINISH!',spin:'SPIN FINISH!',time:'TIME UP!'};
let tuned=0;   // 1: tell the player once, after the round, never over a warning
function frame(ts){
 // A slow load can make the first frame's timestamp older than `last`; time never runs back.
 const elapsed=last?Math.max(0,ts-last)/1000:0,dt=Math.min(elapsed,.08);last=ts;frameCount++;
 if(screen==='battle'&&!paused&&match?.time>1&&display.govern?.(elapsed))tuned||=1;
 document.body.classList.toggle('tutorial-paused',paused||document.hidden);
 if(!document.hidden){
  if(screen==='battle'&&!paused){
   const slow=display.timeScale??1,live=dt*slow*(mode==='practice'?drill.pace:1);
   if(entrance.playing)entrance.update(Math.min(elapsed,.25));
   else if(match.state==='ready'){launchClock+=mode==='practice'?dt*.6:dt;$('launch-marker').style.left=`${(Math.sin(launchClock*2.7)+1)*49}%`;}
   if(match.state==='playing'){steer();acc+=live;let n=0;while(acc>=STEP&&n<10){match.step(STEP);acc-=STEP;n++;}if(n===10)acc=0;
    for(const e of match.events.splice(0)){present(e);if(mode==='practice')drill.event(e);}
   }
   if(mode==='practice'){drill.update(dt);if(drill.single&&match.state==='over')finishHandled=true;}
   if(match.state==='over'&&!finishHandled){
    finishHandled=true;finishDelay=display.is3D&&options.motion?3.1:1.3;
    announce(match.winner===null?'DOUBLE FINISH!':FINISH_WORDS[match.finishKind],2.6,match.winner===0?'win':'lose',match.winner===null?'Replay the round':match.winner===0?'You win the round':'Rival takes the round');sound.play(match.finishKind==='burst'?'burst':match.finishKind==='over'?'over':'finish',{power:1});sound.play(match.winner===1?'gasp':'cheer',{power:1});
   }
   if(finishDelay>0){finishDelay-=Math.min(elapsed,.25);if(finishDelay<=0){finishRound();if(tuned===1){tuned=2;toast('Graphics tuned for smoother play.');}}}
   noticeTime-=dt;if(noticeTime<=0)$('battle-announcement').textContent='';
   hudClock+=dt;if(hudClock>.08){updateHUD();hudClock=0;const [a,b]=match.blades;sound.battle({spin:[a.spin/100,b.spin/100],speed:[Math.hypot(a.vx,a.vz),Math.hypot(b.vx,b.vz)],energy:a.energy/100,playing:match.state==='playing'});sound.crowd(display.excitement??.35);}
   if(screen==='battle'){
    if(display.render(live,match.state==='playing'?acc/STEP:1,dt)==='landed')sound.play('land',{power:.9});specialEffects.render(display.is3D?dt:live);popups.update(dt);
    const me=match.blades[0],pos=display.anchor?display.anchor(0):display.project(me.x,me.z,1.05),label=$('you-label');label.style.transform=`translate(${pos.x}px,${pos.y}px) translate(-50%,-100%)`;label.hidden=pos.visible===false||match.state==='over'||entrance.playing;
   }
  }else if(screen==='home'||screen==='setup'){if(!document.querySelector('dialog[open]'))display.render(dt);}   // the showroom rests behind a dialog
  else if(screen==='result'&&display.is3D&&match&&!paused)display.render(dt,1,dt);
  if(display.stale)display.render(0);
 }
 requestAnimationFrame(frame);
}
$('featured-switches').innerHTML=[0,2,31].map(id=>`<button data-id="${id}" aria-label="Inspect ${ROSTER[id].name}" aria-pressed="${selected===id}"><img src="${portrait(id)}" alt=""></button>`).join('');
$('featured-switches').onclick=e=>{const b=e.target.closest('[data-id]');if(b){selected=+b.dataset.id;display.select(selected);updateFeatured();}};
applyOptions();show('home');display.render(0);$('loading-note').hidden=true;requestAnimationFrame(frame);
// beybattle.html#learn opens the lessons, #learn-guard one lesson, #try or #try-guard goes straight to practice.
function followLink(){const [,verb,move]=/^#(learn|try)(?:-(\w+))?$/.exec(location.hash)||[];if(!verb||screen!=='home')return;history.replaceState(null,'',location.pathname+location.search);if(verb==='learn')openDialog('help-dialog',move);else warmup(lesson(move)?.drill?move:null);}
followLink();window.addEventListener('hashchange',followLink);
document.addEventListener('click',e=>{const b=e.target.closest('button,a,summary');if(b&&!b.disabled&&!b.closest('.action-bar,.clash-panel')&&b.id!=='launch-button')sound.play(b.matches('.blade-card,[data-difficulty],[data-arena],[data-tier],[data-filter],.featured-switches button')?'select':'click');});
// Inspection surface for reproducible browser regression tests.
window.__bey={sound,entrance,get match(){return match;},get screen(){return screen;},get session(){return session;},get paused(){return paused;},get league(){return options.league;},get journey(){return structuredClone(journey.state);},display,roster:ROSTER,setup};
// An exact match-up for scripts/capture-lessons.py.
window.__bey.stage=({player,rival:foe,arena:place='stadium'})=>{closeDialogs();mode='duel';selected=player;rival=foe;arena=place;startSession();};

}
main().catch(error=>{console.error('Game startup failed',error);document.getElementById('loading-note').textContent='Could not start the game. Please reload.';});
