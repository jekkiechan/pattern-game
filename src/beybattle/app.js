import {ROSTER,ROLES,ARENAS,TIER_ORDER,BY_PRESTIGE,ELITE_BLADES,moveLine,SPECIAL_NOW,MOVES} from './roster.js';
import {tierClass,tierMark,tierName,tierPlate,roleMark,statBars,moveChips,spiritArt,bladeArt,isStrongest,framed} from './tiers.js';
import {CardViewer,beyCard,title} from './cards.js';
import {icon,starRow} from '../shared/icons.js';
import {LEAGUE,LEVEL_ORDER,STARTERS,STAR_PRIZES,readLeague,ownedBlades,howToWin,unlockedTier,totalStars,challengeGoals,awardTier,addStats,CUP,cupLevel,cupTiers} from './progression.js';
import {Match,STEP,COOLDOWN,GATE_SPIN,FINAL,nearGate} from './engine.js';
import {answer,ruleOf,solid,lasting,stateOf} from './signature-rules.js';
import {Display} from './renderer.js';
import {Sound} from './audio.js';
import {CanvasDisplay} from './fallback.js';
import {TrainerJourney} from './journey-ui.js';
import {CHAPTERS,CHARACTERS} from './journey.js';
import {SpecialEffects} from './special-effects.js';
import {Entrance} from './entrance.js';
import {Popups} from './popups.js';
import {ClashRing,MARKS,clashWord,tapWord,frameDrawn,tapOffset,told} from './clash-ring.js';
import {signatureOf} from './signatures.js';
import {VisualTutorial} from './tutorial.js';
import {Practice} from './practice.js';
import {FriendPlay} from './friend-ui.js';
import {RivalPicker,showLevel,levelName,levelTag} from './rivals.js';
import {LESSONS,LessonClip,lesson} from '../../js/lessons.js';
async function main(){
const accounts=await window.patternAccountsReady;
const $=id=>document.getElementById(id);
// Clips become three still pictures for reduced motion and performance mode.
const still=()=>!options.motion||options.low,tutorial=new VisualTutorial($('help-dialog'),{still}),firstClip=new LessonClip($('first-clip'),{still});
function read(key,fallback){return accounts.read(key,fallback);}
const saved=read('beybattleLeague',{}),old=read('beybattleSave',{}),oldSettings=read('patternSettings',{});
const options={sound:saved.sound??oldSettings.sound??true,music:saved.music??true,intro:saved.intro??true,motion:saved.motion??!matchMedia('(prefers-reduced-motion: reduce)').matches,
 low:saved.low??false,difficulty:LEVEL_ORDER.includes(saved.difficulty)?saved.difficulty:LEVEL_ORDER[0],rival:Number.isInteger(saved.rival)&&ROSTER[saved.rival]?saved.rival:null,
 player:Number.isInteger(saved.player)&&ROSTER[saved.player]?saved.player:STARTERS[0],arena:ARENAS.some(a=>a.id===saved.arena)?saved.arena:'stadium',
 wins:Number(saved.wins)||0,trophies:Math.max(Number(saved.trophies)||0,Number(old.wins)||0),league:readLeague(saved.league),trained:!!saved.trained};
function save(){accounts.write('beybattleLeague',options);}
let owned=ownedBlades(options.league);
// Saves from when every blade was free may hold one that has to be won now.
const outgrown=!owned.has(options.player);if(outgrown)options.player=STARTERS[0];
const sound=new Sound(options.sound,{music:options.music});
// A canvas can only ever draw one way. A new one in its place must hear everything the old one did.
const wired=[],onScene=(type,act)=>{wired.push([type,act]);$('scene').addEventListener(type,act);};
function freshScene(){const fresh=document.createElement('canvas');fresh.id='scene';fresh.setAttribute('aria-label','Blade preview');$('scene').replaceWith(fresh);for(const [type,act] of wired)fresh.addEventListener(type,act);return fresh;}
function makeDisplay(flat){
 if(!flat)try{return new Display($('scene'),{low:options.low,motion:options.motion});}catch{}
 console.info('Using the Canvas compatibility renderer.');
 return new CanvasDisplay(freshScene(),{low:options.low,motion:options.motion});
}
let display=makeDisplay();
const specialEffects=new SpecialEffects($('battle-view'),display,options);
const popups=new Popups($('battle-view'),display),clashRing=new ClashRing($('clash-ring'),display);
const entrance=new Entrance($('entrance'),{onPhase:introPhase,onDone:introDone});
// `selected` and `featured` may be a locked blade the player is only looking at; options.player is always owned.
let screen='home',mode='duel',filter='mine',selected=options.player,featured=selected,arena=options.arena,rival=1,leagueTier=unlockedTier(options.league);
let session=null,match=null,paused=false,acc=0,last=0,hudClock=0,launchClock=0,noticeTime=0,finishDelay=0,finishHandled=false;
let pointerId=null,inspectX=0,downX=0,downY=0,inspected=0,pointer=null,keys=new Set();
const journey=new TrainerJourney($('journey-screen'),{battle:startJourneyBattle,home,storage:accounts,display,sound});
function openJourney(){closeDialogs();setPaused(false);match=null;session=null;mode='journey';show('journey');}
// --- a friend on the other blade: on their own device, or at the other end of this one
const friends=new FriendPlay($('friend-screen'),{accounts,display,sound,home,aim,
 name:()=>accounts.user?.name||journey.state?.name||'',blade:()=>options.player,pick,owned:()=>BY_PRESTIGE.map(c=>c.id).filter(id=>owned.has(id)),
 arena:()=>options.arena,setArena(id){options.arena=id;save();},dialog:id=>openDialog(id),usable:()=>screen==='battle'&&!paused&&!lost,
 enter:openFriends,start:friendRound,launch:friendLaunch,status:friendStatus});
const shared=()=>mode==='friend'&&friends.shared;   // both players look at this one screen
function openFriends(){closeDialogs();mode='friend';setPaused(false);match=null;session=null;show('friend');}
function playFriend(code,back){openFriends();friends.open(code,back);}
// Both sides said yes: the next round, or a new battle.
function friendRound(){
 const [left,right]=friends.view.blades,score=friends.score;mode='friend';
 if(!session||friends.round===1)session={mode,player:left.id,rivals:[right.id],stage:0,score,round:1,won:false,duelComplete:false,stats:{},arena:friends.view.arena,difficulty:'challenger'};
 session.score=score;session.round=friends.round;newRound();
}
function friendLaunch(pulls){if(pulls)match.launch(...pulls);ripped();}
function friendStatus(){
 const words=screen==='battle'?friends.holdup:'';hide($('friend-wait'),!words);say($('friend-wait'),words);
 if(screen==='result'&&!friends.shared&&friends.duel){const d=friends.duel,name=friends.names[1];$('result-next').disabled=d.iAmReady;nextStep(d.iAmReady?`Waiting for ${name}…`:friendNext(),d.iAmReady?'clock':'next');say($('result-tip'),d.waiting==='lost'?'Connecting again…':d.friendIsReady?`${name} is ready!`:'');$('result-tip').parentElement.hidden=!$('result-tip').textContent;}
}
const friendNext=()=>session.duelComplete?'Rematch':'Next round';
function friendResult(){
 friends.finish();session.score=friends.score;addStats(session.stats,match.blades[0].stats);
 const table=friends.shared,names=friends.names,winner=match.winner,done=session.score.some(s=>s>=2),tally=friends.tally;session.duelComplete=done;session.won=session.score[0]>=2;
 if(done&&session.won&&!table){options.wins++;save();}
 $('result-eyebrow').textContent=done?'BATTLE COMPLETE':match.reason.toUpperCase();
 $('result-title').textContent=winner===null?'It’s a tie!':table?names[winner]+' wins!':done?(session.won?'You win!':'Good battle!'):winner===0?'Round won!':'Round lost';
 $('result-description').textContent=winner===null?'Both blades stopped together. Play it again.':done?`Battles won: ${names[0]} ${tally[0]}, ${names[1]} ${tally[1]}`:Math.min(...session.score)?'Next round decides it!':`One more win takes the battle.`;
 $('result-score').innerHTML=faceOff();$('result-tip').textContent=table&&done?'Swap ends or pick new blades for the next one.':'';$('result-tip').parentElement.hidden=!$('result-tip').textContent;
 nextStep(friendNext(),done?'retry':'next');$('result-next').onclick=()=>friends.ready();
 $('result-loadout').hidden=!done;$('result-loadout').onclick=()=>{openFriends();friends.lobby();};
}
function startJourneyBattle(chapter,starter){
 const c=CHAPTERS[chapter];mode='journey';selected=starter;arena=c.arena;rival=c.rival;sound.start();
 session={mode,player:starter,rivals:[rival],stage:0,score:[0,0],round:1,won:false,duelComplete:false,stats:{},chapter,arena,difficulty:c.difficulty};
 newRound();
}
function toast(message,seconds=2.7){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').hidden=true,seconds*1000);}
// Touch players never see keyboard hints. In landscape their controls sit in the bottom corners;
// css/beybattle-roster.css uses the same query.
const touch=matchMedia('(hover:none), (pointer:coarse)'),corners=matchMedia('(orientation:landscape) and (pointer:coarse), (orientation:landscape) and (max-height:540px)');
const live=()=>!!display.spiritOn;   // a real 3D spirit is on stage, so the still one steps aside
// The rival the player picked, which may be the same blade as theirs, or a surprise.
const canPickRival=()=>['duel','practice'].includes(mode),picked=()=>canPickRival()?options.rival:null;
// A Championship rival for this stage, never the player's own blade.
function cupRival(stage){const tiers=cupTiers(stage,options.difficulty),pool=ROSTER.filter(c=>tiers.includes(c.tier)&&c.id!==selected);return pool[Math.floor(Math.random()*pool.length)].id;}
function chooseRival(){if(mode==='league')rival=LEAGUE[leagueTier].rival;else if(mode==='championship')rival=cupRival(0);else if(picked()!==null)rival=picked();else{const pool=ROSTER.filter(c=>c.id!==selected&&c.id!==rival);rival=pool[Math.floor(Math.random()*pool.length)].id;}updateRival();}
function updateRival(){if(rival===selected&&mode!=='league'&&picked()===null)rival=mode==='championship'?cupRival(0):(selected+1)%ROSTER.length;const r=ROSTER[rival];$('rival-name').textContent=r.name;$('rival-portrait').src=bladeArt(rival);$('rival-frame').className='tier-frame '+tierClass(r.tier);$('rival-tier').innerHTML=tierMark(r.tier)+tierName(r.tier).replace(' tier','<i>&nbsp;tier</i>');$('rival-tier').className=tierClass(r.tier);$('rival-caption').textContent=mode==='league'?LEAGUE[leagueTier].name.toUpperCase()+' TIER RIVAL':mode==='championship'?'FIRST RIVAL':'YOUR RIVAL';}
function show(next){
 if(lost)newGraphics();
 if(next!=='friend'&&(mode!=='friend'||!['battle','result'].includes(next)))friends.leave();
 const table=next==='battle'&&shared();document.body.classList.toggle('table',table);document.body.classList.toggle('with-friend',next==='battle'&&mode==='friend');$('seats').hidden=!table;
 specialEffects.clear();
 entrance.cancel();popups.clear();if(next!=='battle')drill.stop();if(next==='home')after=null;
 screen=next;document.querySelectorAll('main>.screen').forEach(el=>el.hidden=el.id!==next+'-screen');
 document.body.classList.toggle('in-battle',next==='battle');document.body.classList.toggle('in-practice',next==='battle'&&mode==='practice');document.body.dataset.screen=next;keys.clear();cancelPointer();
 if(!['battle','result'].includes(next))sound.scene(next==='journey'?'story':'menu');
 display.spirit=['home','setup'].includes(next);
 if(next==='home'){$('home-view').append($('scene'));display.select(featured);updateFeatured();updateRecord();}
 if(next==='league')renderLeague();
 if(next==='journey')journey.open();else journey.close();
 if(next==='setup'){$('setup-view').append($('scene'));display.select(selected);renderCollection();updateInspector();updateRival();updateSettings();}
 document.querySelectorAll('.dock-tab[data-place]').forEach(b=>b.dataset.place===next?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 frameStage();
 if(next==='battle'){
  const duo=mode==='friend',names=duo?friends.names:['You','Rival'];display.players?.({even:duo,above:table&&friends.table.facing});specialEffects.called(names,table);
  for(const id of ['player-who','clash-you'])$(id).textContent=names[0].toUpperCase();for(const id of ['opponent-who','clash-foe'])$(id).textContent=names[1].toUpperCase();$('you-label').textContent=names[0].toUpperCase();$('foe-label').textContent=names[1].toUpperCase();$('foe-label').hidden=!duo;
  $('battle-view').prepend($('scene'));display.battle(match);specialEffects.battle(match);updateHUD();placeHUD();}
 if(next==='result'&&display.is3D&&match){$('result-view').append($('scene'));display.victory(mode==='practice'?0:match.winner);}
 else if(next!=='battle')display.leave?.();
 display.resize();acc=0;last=performance.now();window.scrollTo(0,0);$('collection').scrollTop=0;
}
// Keep the showroom blade clear of the words laid over it.
function frameStage(){
 if(screen==='home')return frameLobby();
 if(!display.stage||screen!=='setup')return;
 const stage=$('blade-stage'),copy=stage.querySelector('.stage-copy'),a=stage.getBoundingClientRect(),b=copy.getBoundingClientRect();
 const beside=b.width<a.width*.72,free=beside?a.height:b.top-a.top;   // words beside the blade, or across the bottom
 stage.style.setProperty('--free',Math.round(free)+'px');
 // A still spirit needs head room above the blade.
 display.stage({top:display.spiritOn?0:free*(beside?.24:.34),...beside?{left:b.right-a.left}:{bottom:a.height-free}});
}
// The lobby leaves one empty cell for the podium; the stadium behind is slid until its dish lies underneath.
function frameLobby(){
 const hero=$('hero'),a=hero.getBoundingClientRect(),b=$('hero-space').getBoundingClientRect(),view=$('home-view');if(b.width<1)return;
 const still=!live()&&!$('hero-spirit').hidden,x=b.left+b.width/2-a.left,set=(el,o)=>{for(const k in o)el.style.setProperty(k,Math.round(o[k])+'px');};
 set(hero,{'--sx':x,'--sy':b.top-a.top+b.height*.02,'--sh':b.height*.66,'--sw':b.width*.8});
 let foot={x:b.left+b.width/2,y:b.top+b.height*.72};
 if(display.stage){view.style.inset='0';display.stage({left:b.left-a.left,right:a.right-b.right,top:b.top-a.top+(still?b.height*.36:b.height*.04),bottom:a.bottom-b.bottom-(live()?26:0)});const p=display.footing();foot={x:a.left+p.x,y:a.top+p.y};}
 else Object.assign(view.style,{inset:'auto',left:b.left-a.left+'px',top:b.top-a.top+b.height*.4+'px',width:b.width+'px',height:b.height*.58+'px'});
 // The dish is 84.6% of the way down the picture, in the middle; the picture must still cover the top and sides.
 const h=Math.max(foot.y/.846,(innerWidth+2*Math.abs(foot.x-innerWidth/2))*1421/1800)*1.06,w=h*1800/1421;
 set($('backdrop'),{'--bw':w,'--bx':foot.x-w/2,'--by':foot.y-h*.846,'--bf':foot.y+h*.154});
}
function updateRecord(){
 const frontier=unlockedTier(options.league),complete=options.league.medals.every(Boolean),stars=totalStars(options.league),tier=LEAGUE[frontier];
 $('record-line').textContent=options.wins||options.trophies?`${options.wins} duel wins · ${options.trophies} trophies · ${stars} league stars`:'Progress saves on this device.';
 $('league-preview-rank').textContent=complete?'God tier beaten!':prizeLine(tier);
 $('league-preview-stars').textContent=stars+' / 27 ★';
 // One rising bar per tier, one block per star, as on the arcade page.
 $('league-ladder').innerHTML=LEAGUE.map((t,i)=>`<i class="${tierClass(t.name.toUpperCase())} ${i===frontier&&!complete?'next':''}" style="--h:${46+6.75*i}%">${[1,2,3].map(n=>`<s class="${options.league.medals[i]>=n?'on':''}"></s>`).join('')}</i>`).join('');
 $('league-rival').innerHTML=framed(tier.rival);
 $('league-cta').textContent=complete?'Play again':stars?'Continue':'Start';
 // The bar on top: who you are and how far you have come.
 const road=journey.state,seals=road?.completed||0;
 $('plate-name').textContent=accounts.user?.name||road?.name||'Trainer';if(accounts.user&&!$('trainer-button').closest('.player-plate'))document.querySelector('.player-plate').append($('trainer-button'));$('plate-rank').innerHTML=complete?'<span>League </span>legend':tier.name+'<span> league</span>';
 $('plate-fill').style.setProperty('--k',(stars/27).toFixed(3));$('plate-blade').innerHTML=framed(options.player);
 $('count-stars').textContent=stars;$('count-cups').textContent=options.trophies;$('count-seals').textContent=seals;
 $('road-line').textContent=!road?.name?'Story adventure':seals>5?'The wind is free!':'Chapter '+(seals+1);
}
// What a tier still has to give: one blade by name, more by number.
function prizeLine(tier){return tier.prize.length>1?`Win ${tier.prize.length} blades`:'Win '+title(ROSTER[tier.prize[0]].name);}
function renderLeague(){
 const frontier=unlockedTier(options.league),stars=totalStars(options.league),done=options.league.medals.every(Boolean);
 $('league-stars').textContent=stars+' / 27';
 $('league-map').innerHTML=LEAGUE.map((tier,i)=>{
  const medals=options.league.medals[i],locked=i>frontier,key=tier.name.toUpperCase(),current=i===frontier&&!medals;
  return `<button class="league-node ${tierClass(key)} ${current?'current':''} ${medals?'complete':''}" data-tier="${i}" ${locked?'disabled':''} aria-label="${tier.name} tier. ${ROSTER[tier.rival].name}. ${medals?'':prizeLine(tier)+'. '}${locked?'Win the previous tier to unlock':medals?medals+' of 3 stars. Replay':'Ready to play'}">
   <span class="node-step">${i+1}</span>${framed(tier.rival,'node-art')}
   <span class="node-words">${tierPlate(key)}<strong>${title(ROSTER[tier.rival].name)}</strong><small ${medals?'':'class="node-prize"'}>${medals?ARENAS.find(a=>a.id===tier.arena).name:icon('blade')+prizeLine(tier)}</small></span>
   <span class="node-state">${locked?`${icon('lock')}<b>Locked</b>`:`${starRow(medals)}<b>${medals?'Play again':'Battle'}</b>`}</span></button>`;}).join('');
 $('league-summary').textContent=done?'All nine beaten! Now collect every star.':'Beat each rival to climb. Win up to 3 stars!';
}
function updateFeatured(){
 const c=ROSTER[featured],best=isStrongest(c.id);
 $('hero').className='hero '+tierClass(c.tier);$('lobby-name').className='lobby-name '+tierClass(c.tier);
 $('featured-tier').innerHTML=tierPlate(c.tier,'big');$('featured-name').textContent=$('featured-name').dataset.text=c.name;$('featured-name').dataset.long=c.name.length>14;
 $('featured-claim').innerHTML=best?'The strongest blade':icon('special')+c.specialName;
 $('featured-role').innerHTML=roleMark(c.role)+ROLES[c.role].label;$('featured-role').style.color=ROLES[c.role].color;
 $('featured-stats').innerHTML=statBars(c);$('featured-move').innerHTML=moveChips(c);$('side-card').innerHTML=beyCard(c.id,'mini');
 $('hero-spirit').hidden=live()||!spiritArt(c.id);if(!$('hero-spirit').hidden)$('hero-spirit').src=spiritArt(c.id);
 goButton($('play-now'),c.id,'Battle!','with '+title(c.name));
 // The rail leads with THE PATTERN, the one to win; your own blade comes right after him.
 const mine=options.player,rail=ELITE_BLADES.map(b=>b.id);for(const id of [featured,mine])if(!rail.includes(id))rail.splice(1,0,id);
 $('featured-switches').innerHTML=rail.map(id=>{const b=ROSTER[id],locked=!owned.has(id);return `<button class="rail-tile ${tierClass(b.tier)} ${isStrongest(id)?'crown':''} ${locked?'locked':''}" data-id="${id}" aria-pressed="${id===featured}" aria-label="${title(b.name)}, ${tierName(b.tier)}${isStrongest(id)?'. The strongest blade':''}${id===mine?'. Your blade':locked?'. Locked. '+howToWin(id):''}">${beyCard(id,'mini')}${locked?icon('lock','lock-mark'):''}<span class="rail-words">${tierMark(b.tier)}<b>${title(b.name)}</b>${isStrongest(id)?'<small>Strongest blade</small>':''}</span>${id===mine?'<em>Your blade</em>':''}</button>`;}).join('')+`<button class="rail-all" id="all-blades" aria-label="All ${ROSTER.length} blades. You have ${owned.size}"><b>All</b><span>${owned.size}/${ROSTER.length}</span></button>`;
 frameStage();
}
// beybattle.html#blade-31 puts that blade on the home stage. It is only a look: the saved blade
// stays until the player picks this one or plays with it, and then the link has done its job.
function linkedBlade(){const id=/^#blade-(0|[1-9]\d?)$/.exec(location.hash)?.[1];return ROSTER[id]?+id:null;}
function followBladeLink(){const id=linkedBlade();if(id===null||screen==='battle')return;home();look(id);show('home');}
// Put a blade on the home stage without choosing it. A locked one never becomes the blade in play.
function look(id){featured=id;if(owned.has(id))selected=id;}
function pick(id){selected=featured=options.player=id;save();if(linkedBlade()!==null)history.replaceState(null,'',location.pathname+location.search);}
// Play with this blade, or go and win it: one button does whichever is possible.
function goButton(button,id,words,small=''){const locked=!owned.has(id);button.innerHTML=`<b>${locked?'Win it!':words}</b>${locked||small?`<small>${locked?howToWin(id):small}</small>`:''}`;}
function startLabel(){goButton($('start-match'),selected,mode==='practice'?'Start practice':mode==='championship'?'Meet rivals':'Battle!');}
function useOwned(){if(!owned.has(selected))selected=options.player;}
function setup(nextMode){
 mode=nextMode;session=null;match=null;useOwned();closeDialogs();setPaused(false);arena=mode==='league'?LEAGUE[leagueTier].arena:options.arena;
 $('setup-mode').textContent=mode==='league'?LEAGUE[leagueTier].name.toUpperCase()+' TIER':{duel:'QUICK DUEL',practice:'PRACTICE',championship:'CHAMPIONSHIP'}[nextMode];
 $('change-rival').hidden=!canPickRival();$('match-settings').hidden=mode==='league';$('league-context').hidden=mode!=='league';
 if(mode==='league'){const tier=LEAGUE[leagueTier];$('league-context-title').textContent=tier.theme;$('league-context-copy').textContent=tier.tip;$('league-goals').innerHTML=challengeGoals(leagueTier).map(g=>`<span>${icon('star')}${g.label}</span>`).join('');}
 chooseRival();show('setup');
}
function updateInspector(){
 const c=ROSTER[selected],role=ROLES[c.role],best=isStrongest(c.id),stage=$('blade-stage');
 stage.className='blade-stage '+tierClass(c.tier);stage.style.setProperty('--blade',c.accent);
 $('blade-tier').innerHTML=tierPlate(c.tier);$('blade-name').textContent=$('blade-name').dataset.text=c.name;$('blade-name').dataset.long=c.name.length>14;$('blade-name').dataset.wide=c.name.length>11;
 $('blade-role').innerHTML=roleMark(c.role)+role.label;$('blade-role').style.color=role.color;$('blade-number').textContent=best?'#1 of all '+ROSTER.length:'No. '+(c.id+1);
 $('blade-stats').innerHTML=statBars(c);
 $('stage-spirit').hidden=!spiritArt(c.id)||live();if(!$('stage-spirit').hidden)$('stage-spirit').src=spiritArt(c.id);
 $('special-name').textContent=c.specialName;$('special-line').textContent=moveLine(c);$('special-chips').innerHTML=moveChips(c);startLabel();
}
function selectBlade(id){if(owned.has(id))pick(id);else selected=id;display.select(id);updateInspector();updateRival();frameStage();document.querySelectorAll('.blade-card').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.id===id));}
const filters=[['mine','My blades'],['all','All '+ROSTER.length],['attack','Attack'],['defense','Defense'],['stamina','Stamina'],['balance','Balance']];
// A top tier with one blade shows its card beside a word about it.
function bladeCard(c){
 const best=isStrongest(c.id),solo=best||['IMMORTAL','UNKNOWN'].includes(c.tier),locked=!owned.has(c.id);
 return `<button class="blade-card ${tierClass(c.tier)} ${solo?'solo':''} ${best?'throne':''} ${locked?'locked':''}" data-id="${c.id}" aria-pressed="${selected===c.id}" aria-label="${title(c.name)}, ${ROLES[c.role].label}, ${tierName(c.tier)}${best?'. The strongest blade in the game':''}${locked?'. Locked. '+howToWin(c.id):''}">${locked?`<span class="card-spot">${beyCard(c.id)}${icon('lock','lock-mark')}</span>`:beyCard(c.id)}${solo?`<span class="solo-words">${best?'The strongest blade in the game':moveLine(c)}${best?`<small>${moveLine(c)}</small>`:''}</span>`:''}</button>`;
}
// One line over a group says how to win what is still locked in it.
function lockLine(list){
 const locked=[...LEAGUE.flatMap(t=>t.prize),...STAR_PRIZES.map(([id])=>id)].filter(id=>!owned.has(id)&&list.some(c=>c.id===id)),ways=[...new Set(locked.map(howToWin))];if(!ways.length)return '';
 const how=ways.length>1?`Beat ${ways.map(w=>w.replace(/^Beat | tier$/g,'')).join(', ').replace(/, (?=[^,]*$)/,' and ')}`:ways[0];
 return `<p class="lock-line">${icon('lock')}<span>${how} to win ${locked.length>1?'these':'it'}</span></p>`;
}
// My blades end with the next ones to win.
function nextPrize(){
 const next=[LEAGUE[unlockedTier(options.league)].prize,...STAR_PRIZES.map(([id])=>[id])].map(ids=>ids.filter(id=>!owned.has(id))).find(ids=>ids.length);if(!next)return '';
 const list=next.map(id=>ROSTER[id]);
 return `<section class="tier-group next-prize ${tierClass(list[0].tier)}"><h3>Next to win</h3>${lockLine(list)}<div class="cards">${list.map(bladeCard).join('')}</div></section>`;
}
// Strongest tier first, one labelled group per tier.
function renderCollection(){
 $('blade-filters').innerHTML=filters.map(([key,label])=>`<button data-filter="${key}" aria-pressed="${filter===key}">${ROLES[key]?roleMark(key):''}${label}</button>`).join('');
 const query=$('blade-search').value.trim().toLowerCase(),mine=!query&&filter==='mine';
 const cards=BY_PRESTIGE.filter(c=>query?[c.name,c.role,tierName(c.tier)].some(t=>t.toLowerCase().includes(query)):mine?owned.has(c.id):filter==='all'||c.role===filter);
 const groups=TIER_ORDER.map(tier=>[tier,cards.filter(c=>c.tier===tier)]).filter(([,list])=>list.length);
 $('blade-grid').innerHTML=groups.map(([tier,list])=>`<section class="tier-group ${tierClass(tier)}" id="tier-${tier.toLowerCase()}" data-group="${tier}"><h3>${tierMark(tier)}${tierName(tier)}<small>${mine?'':`${list.filter(c=>owned.has(c.id)).length}/${list.length}`}</small></h3>${lockLine(list)}<div class="cards">${list.map(bladeCard).join('')}</div></section>`).join('')+(mine?nextPrize():'');
 $('tier-jump').innerHTML=TIER_ORDER.map(tier=>`<button class="${tierClass(tier)}" data-jump="${tier}" aria-label="Jump to ${tierName(tier)}" ${mine||groups.some(g=>g[0]===tier)?'':'disabled'}>${tierMark(tier)}${tier.toLowerCase()}</button>`).join('');
 $('empty-search').hidden=cards.length>0;
 spy();
}
// Light the chip of the tier on screen, and rest the animated cards that are not.
let watch=null;
function spy(){
 watch?.disconnect();if(screen!=='setup')return;
 // Everything above this line is behind the pinned stage and chips.
 const bar=$('tier-jump'),list=$('collection'),line=getComputedStyle(list).overflowY==='auto'?bar.getBoundingClientRect().bottom:parseFloat(getComputedStyle(bar).top)+bar.offsetHeight;
 watch=new IntersectionObserver(lit,{rootMargin:`-${Math.round(line)+12}px 0px -84px 0px`});document.querySelectorAll('.tier-group[data-group]').forEach(el=>watch.observe(el));
}
function lit(entries){
 for(const e of entries)e.target.classList.toggle('offstage',!e.isIntersecting);
 const top=document.querySelector('.tier-group[data-group]:not(.offstage)')?.dataset.group,bar=$('tier-jump');
 for(const b of bar.children){const on=b.dataset.jump===top;if(on&&!b.hasAttribute('aria-current'))bar.scrollTo({left:b.offsetLeft-bar.clientWidth/2+b.offsetWidth/2,behavior:options.motion?'smooth':'auto'});b.toggleAttribute('aria-current',on);if(on)b.setAttribute('aria-current','true');}
}
function jumpTo(tier){
 if(filter==='mine'&&!$('tier-'+tier.toLowerCase())){filter='all';renderCollection();}   // a tier I have none of yet
 const group=$('tier-'+tier.toLowerCase());if(!group)return;
 group.scrollIntoView({block:'start',behavior:options.motion?'smooth':'auto'});group.querySelector('.blade-card').focus({preventScroll:true});
}
function updateSettings(){
 showLevel(options.difficulty);
 $('arena-options').innerHTML=ARENAS.map(a=>`<button class="arena-option" data-arena="${a.id}" aria-pressed="${arena===a.id}"><i style="--arena-color:${a.color}"></i>${a.name}</button>`).join('');
 const ar=ARENAS.find(a=>a.id===arena);$('arena-desc').textContent=ar.description;const cup=mode==='championship';$('settings-summary').innerHTML=`<b>${ar.name}</b> ${cup?'Final: ':''}${levelName(options.difficulty)}`;$('level-legend').textContent=cup?'How tough is the final?':'How tough is your rival?';if(mode!=='league')options.arena=arena;save();
}
function startSession(){
 sound.start();useOwned();if(mode!=='practice')pick(selected);session={mode,player:selected,rivals:[rival],stage:0,score:[0,0],round:1,won:false,duelComplete:false,stats:{},tier:leagueTier,arena,difficulty:mode==='league'?LEAGUE[leagueTier].difficulty:options.difficulty};
 if(mode==='championship'){
  session.rivals.push(cupRival(1),cupRival(2));   // blade select has already shown the first one
  showBracket();
 }else newRound();
}
function newRound(){
 if(offerLessons())return;
 session.duelComplete=false;session.won=false;
 closeDialogs();setPaused(false);match=mode==='friend'?friends.view:new Match(session.player,session.rivals[session.stage],{seed:Math.floor(Math.random()*1e8),arena:session.arena,difficulty:mode==='championship'?cupLevel(session.stage,session.difficulty):session.difficulty,practice:mode==='practice'});
 finishHandled=false;finishDelay=0;launchClock=0;setLock(false);display.leave?.();$('launch-panel').hidden=false;$('battle-announcement').textContent='';$('rival-warning').hidden=true;
 battleHeading();if(mode==='practice')drill.begin(match,drillFrom);else drill.stop();
 show('battle');beginEntrance();
}
function battleHeading(){
 $('match-label').textContent=mode==='practice'?'PRACTICE · NO LOSING':`${mode==='journey'?CHAPTERS[session.chapter].place:mode==='league'?LEAGUE[session.tier].name.toUpperCase()+' TIER':mode==='championship'?`CHAMPIONSHIP ${session.stage+1}/3`:mode==='friend'?'2 PLAYERS':'DUEL'} · ROUND ${session.round}`;
 $('battle-objective').hidden=!['league','journey'].includes(mode);
 if(mode==='journey')$('battle-objective').textContent=CHAPTERS[session.chapter].objective+(touch.matches?'':' Dash · Q / Guard · E / Special · Space');
 $('arena-label').textContent=ARENAS.find(a=>a.id===match.arena).name.toUpperCase();
}
// A full entrance for each new rival; later rounds get a quick title.
function beginEntrance(){
 const fresh=session.met!==session.stage;session.met=session.stage;
 const kind=!options.intro||mode==='practice'||shared()?null:!options.motion||!display.is3D?(fresh?'still':null):fresh?'full':'round';
 document.body.classList.toggle('cinema',!!kind);
 if(!kind)return introDone();
 if(kind==='full')display.intro();else display.launchPose?.(0);
 sound.scene('intro');
 const names={journey:()=>CHAPTERS[session.chapter].place,league:()=>LEAGUE[session.tier].name+' tier',championship:()=>CUP[session.stage].name,friend:()=>'2 players'};
 entrance.play(kind,{player:match.blades[0].cfg,rival:match.blades[1].cfg,arena:ARENAS.find(a=>a.id===match.arena),label:names[mode]?.()??'Quick duel',round:session.round,foe:mode==='friend'?friends.names[1]:''});
}
function introPhase(phase){
 if(['player','rival','versus','round'].includes(phase))sound.play('slam',{pan:phase==='player'?-.4:phase==='rival'?.4:0,power:phase==='versus'?1:.7});
 if(phase==='fly')sound.play('cheer',{power:.8});
 if(phase==='3'){display.launchPose?.(1.1);}
 if(/\d/.test(phase))sound.play('countdown');
}
function introDone(){
 document.body.classList.remove('cinema');document.body.classList.add('launching');
 display.launchPose?.(options.motion?.5:0);friendStatus();placeHUD();launchClock=0;
 if(mode==='practice'&&drill.skipsLaunch)launch(true);
}
function launch(auto=false){if(screen!=='battle'||match?.state!=='ready'||paused||entrance.playing||shared()||$('launch-panel').hidden)return;sound.start();document.body.classList.remove('launching');const phase=(Math.sin(launchClock*2.7)+1)/2;const quality=auto?.5:1-Math.abs(phase-.5)*2;if(mode==='practice'&&!drill.launched(quality,auto)){document.body.classList.add('launching');return;}pulled=!auto&&quality>=.8;
 // A friend pulls too; the blades drop once both have.
 if(mode==='friend'){$('launch-panel').hidden=true;placeHUD();friends.duel.rip(quality);return;}
 match.launch(quality);ripped(quality);}
let pulled=false;
function ripped(quality=.8){
 document.body.classList.remove('launching');display.rip?.();sound.play('launch',{power:quality});sound.play('cheer',{power:.6});sound.scene('battle');$('launch-panel').hidden=true;placeHUD(!shared());
 pulled&&!shared()?announce('PERFECT LAUNCH!',1.2,'gold','+14 energy'):announce('LET IT RIP!',1.2,'hype');}
function announce(text,seconds=1.4,tone='',sub=''){if(drill.on&&!cheering)return;const el=$('battle-announcement');el.textContent=text;if(sub){const line=document.createElement('small');line.textContent=sub;el.append(' ',line);}el.dataset.tone=tone;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop');noticeTime=seconds;}
// Tell the camera how much of the view the scoreboard and controls cover, and the clash rings and pop-ups what is left. The 2D view has no camera to tell.
function placeHUD(camera=true){
 if(screen!=='battle')return;
 const view=$('battle-view').getBoundingClientRect(),clear=(left,top,right,bottom)=>{clashRing.room={left:left-view.left,top:top-view.top,right:right-view.left,bottom:bottom-view.top};};   // where nothing covers the rings of a clash
 if(shared()){const [near,far]=[...$('seats').children].map(el=>el.getBoundingClientRect()),facing=friends.table.facing;popups.top=facing?far.height:0;clear(view.left,view.top+popups.top,view.right,facing?near.top:view.bottom);if(!camera)return;return facing?display.insets?.(far.height,near.height):display.insets?.(0,0);}
 const board=mode==='practice'?drill.layout():$('scoreboard').getBoundingClientRect(),low=match?.lock?$('clash-panel'):match?.state==='ready'&&!$('launch-panel').hidden?$('launch-panel'):$('action-bar'),bar=low.getBoundingClientRect();
 const side=corners.matches,over=side&&(mode!=='practice'||innerHeight<541);   // the coach's words need their own strip on a tall screen
 popups.top=Math.max(0,board.bottom-view.top);
 const goal=$('battle-objective').getBoundingClientRect();$('clash-ready').style.top=Math.max(popups.top,goal.height&&goal.top<view.top+view.height/2?goal.bottom-view.top:0)+8+'px';
 if(low.id==='clash-panel'){const [words,button]=[$('clash-track'),$('clash-button')].map(el=>el.getBoundingClientRect()),apart=words.right<button.left;clear(apart?words.right:view.left,board.bottom,apart?button.left:view.right,apart?view.bottom:bar.top);}
 display.insets?.(over?0:popups.top,!bar.height?0:Math.max(0,view.bottom-bar.top)*(side?low.id==='launch-panel'?.5:0:1));
}
// Two seats: show their clash buttons, then see what room that leaves the rings (the screen may have been turned since the launch).
// The camera stays: telling it again would empty the picture and make it anew in the middle of a fight.
function setLock(on){document.body.classList.toggle('clashing',on);$('clash-panel').hidden=!on||shared();if(shared()){if(on){friends.table.update(launchClock,true);placeHUD(false);}return;}if(on){$('rival-warning').hidden=true;$('clash-button').focus({preventScroll:true});}placeHUD();}
function tapClash(e){if(paused||!match?.lock)return false;if(mode==='practice'&&!drill.allows('clash'))return true;mode==='friend'?friends.duel.tap(tapOffset(e)):match.tap(0,match.lockClock+tapOffset(e));const b=$('clash-button');b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');return true;}
// The rings move every frame; the button says when, and both taps stand side by side above it.
function showClash(){
 if(shared()){friends.table.live(launchClock);return clashRing.update(match,[0,1]);}
 const hot=clashRing.update(match),l=match.lock;if(!l)return;const both=told(match);
 $('clash-button').classList.toggle('now',hot);$('clash-button').classList.toggle('navy',!hot);say($('clash-word'),clashWord(l,0,match.lockClock));
 ['you','foe'].forEach((side,i)=>{const el=$(`clash-${side}-mark`),mark=i&&!both?-1:l.marks[i];el.dataset.mark=MARKS[mark]??'';say(el,mark<0?'':tapWord({mark,off:l.offs[i]}));});
}
function action(type,e){if(screen!=='battle'||!match||paused||match.state!=='playing'||shared())return;sound.start();if(match.lock)return tapClash(e);if(mode==='practice'&&!drill.allows(type))return;
 if(mode==='friend')friends.duel.press(type,type==='dash'?steerAt:null);else if(type==='dash')match.dash(0,steerAt);else match[type](0);updateHUD();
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
 if(from==='friend')return {label:'Play a friend',go:()=>playFriend()};
 return null;
}
// Put a battle that was left for practice back on screen, paused.
function resumeBattle(){
 finishHandled=false;finishDelay=0;$('launch-panel').hidden=match.state!=='ready'||!!friends.duel?.me.rip;$('battle-announcement').textContent='';
 battleHeading();show('battle');if(match.state==='ready')introDone();setLock(!!match.lock);openPause();
}
function warmup(from=null){
 if(mode!=='practice')after??=bookmark();
 closeDialogs();useOwned();mode='practice';drillFrom=from;arena=from?'stadium':options.arena;chooseRival();startSession();
}
function leavePractice(){trained();drill.stop();closeDialogs();setPaused(false);const back=after;after=null;if(back)back.go();else home();}
// A new player's first battle opens with a choice: try the moves, watch them, or skip.
let firstBattle=null;
function offerLessons(){
 if(options.trained||['practice','friend'].includes(mode))return false;   // a friend is waiting
 const at={mode,session,selected,arena,rival,leagueTier};
 firstBattle=()=>{firstBattle=null;({mode,session,selected,arena,rival,leagueTier}=at);newRound();};
 openDialog('first-dialog');firstClip.show(lesson('goal'));firstClip.auto();return true;
}
function startFirst(){trained();const go=firstBattle;closeDialogs();go?.();}
// The scoreboard word while a special has yet to pay off. Shields and the black hole count seconds, the other top-tier moves their own tiles, stars, bites.
function specialStatus(b){
 const now=stateOf(b);if(!now.status||b.specialHit)return '';if(b.diving)return 'DIVING';
 return now.timed?`${now.status} ${Math.ceil(lasting(b))}s`:now.tally?`${now.status} ${b.count}/${MOVES[b.specialType].times}`:now.status;
}
// Writing the same words again still makes the page lay itself out again, twelve times a second.
function say(el,words){words=String(words);if(el.textContent!==words)el.textContent=words;}
function hide(el,on){if(el.hidden!==on)el.hidden=on;}   // and so does hiding what is hidden
function updateHUD(){
 if(!match)return;const [a,b]=match.blades;document.body.classList.toggle('decided',match.state==='over');
 if(shared()){hide($('clash-ready'),true);return friends.table.update(launchClock,!paused);}   // each seat has its own bar, buttons and words: the scoreboard below is not on the screen
 say($('player-name'),a.cfg.name);say($('opponent-name'),b.cfg.name);
 [['player',a],['opponent',b]].forEach(([pre,x])=>{const img=$(pre+'-portrait');if(+img.dataset.id!==x.id){img.dataset.id=x.id;img.src=bladeArt(x.id);img.parentElement.className='fighter-portrait '+tierClass(x.cfg.tier);$(pre+'-tier').className='fighter-tier '+tierClass(x.cfg.tier);$(pre+'-tier').innerHTML=tierMark(x.cfg.tier)+`<span class="sr-only">${tierName(x.cfg.tier)}</span>`;}});
 [a,b].forEach((blade,i)=>{const pre=i?'opponent':'player';$(pre+'-spin').style.transform=$(pre+'-spin-ghost').style.transform=`scaleX(${blade.spin/100})`;$(pre+'-card').classList.toggle('danger',blade.spin<25&&match.state==='playing');say($(pre+'-spin-number'),Math.ceil(blade.spin));say($(pre+'-status'),blade.guard>0?'GUARDING':blade.specialTime>0&&specialStatus(blade)||(blade.spin<25?'LOW SPIN':match.state==='ready'?'READY':'SPINNING'));});
 ['player','opponent'].forEach((pre,who)=>{const el=$(pre+'-score'),won=session.score[who];if(el.dataset.won!==String(won)){el.dataset.won=won;el.innerHTML=[0,1].map(i=>`<i class="${i<won?'won':''}"></i>`).join('');}});
 say($('round-time'),`0:${String(Math.floor(match.time)).padStart(2,'0')}`);
 // The rival's top-tier move and what beats it. When its moment is now, that comes before an ordinary rush.
 const ready=match.state==='playing'&&!paused,move=answer(match,0);
 for(const [name,cd,total,label]of [['dash',a.dashCD,COOLDOWN.dash,a.counterReady>0?'Now!':move?.out?'Escape!':a.high>0&&!solid(b)?'Downhill!':'Attack'],['guard',a.guardCD,COOLDOWN.guard,'Block']]){
  $(name+'-button').disabled=!ready||cd>0;say($(name+'-status'),cd>0?cd.toFixed(1)+' s':label);$(name+'-button').style.setProperty('--k',(1-cd/total).toFixed(3));
 }
 const clash=match.clashReady&&!match.practice&&!paused;if(clash===$('clash-ready').hidden){$('clash-ready').hidden=!clash;if(clash)sound.play('select');}
 const lap=match.lapping(a),charged=a.energy>=100||lap;   // on the rim, Special means "dive now"
 $('special-button').disabled=!ready||!charged;$('special-button').classList.toggle('ready',charged);say($('special-status'),lap?'Dive!':charged?SPECIAL_NOW[a.cfg.special].ready:Math.floor(a.energy)+'%');$('special-button').style.setProperty('--k',lap?1:(a.energy/100).toFixed(3));
 const distance=Math.hypot(a.x-b.x,a.z-b.z),road=a.specialType==='road'&&a.specialTime>0,   // no use telling a player who cannot be hurt, or whose guard is locked, to guard
  incoming=!road&&(b.warning>0||b.rush>0),urgent=!road&&(b.rush>0&&distance<3.5||b.warning>0&&b.warning<.12&&distance<2.4);
 const act=move?.now,rush=urgent&&!act,press=act?move.button:rush?'guard':'';
 const warned=(incoming||!!move)&&match.state==='playing'&&!match.lock&&!display.cutInOn?.();hide($('rival-warning'),!warned);document.body.classList.toggle('warned',warned);say($('rival-warning'),rush?'RUSH! · GUARD NOW':move?move.warn:b.rush>0?`${mode==='friend'?friends.names[1].toUpperCase():'RIVAL'} RUSHING · GET READY`:b.high>0?'RIVAL IS ABOVE YOU…':'RIVAL WINDING UP…');$('rival-warning').classList.toggle('urgent',!!press);
 $('guard-button').classList.toggle('incoming',press==='guard'&&a.guardCD<=0&&ready);$('dash-button').classList.toggle('incoming',press==='dash'&&a.dashCD<=0&&ready);$('dash-button').classList.toggle('counter-ready',a.counterReady>0&&ready);$('dash-button').classList.toggle('high',a.high>0&&a.dashCD<=0&&!move?.out&&!solid(b)&&ready);
 say($('dash-button').querySelector('b'),a.counterReady>0?'COUNTER':'DASH');
 const danger=x=>x.spin<GATE_SPIN&&match.time<FINAL&&!match.practice&&Math.hypot(x.x,x.z)>match.radius*.55&&nearGate(x.x,x.z,.5);
 say($('battle-hint'),match.lock?'Spin clash! One tap, as the rings meet.':move?move.hint:road?stateOf(a).line:danger(a)?'Danger! Steer away from the red gate.':danger(b)?'Rival is at the gate. Dash to knock them out!':a.counterReady>0?`Perfect guard! Tap Counter in ${a.counterReady.toFixed(1)}s for a stronger reply.`:urgent?'Guard now! A well-timed block opens a counter-dash.':b.warning>0?b.high>0?'Your rival is above you, so this rush hits harder. Guard as it begins!':'Rival winding up. Get ready to guard as the rush begins.':match.arena==='volcano'&&match.time%10>7?'The outer ring is heating up! Steer toward the center.':ruleOf(a)?stateOf(a).line:a.energy>=100?`${moveLine(a.cfg)} Tap Special!`:b.guard>0?'Rival is guarding. Wait for the shield to fade before you dash.':clash?'Clash ready! The next dash to land locks both blades together.':a.spin<25?'Low spin. Guard a rush, then make your next dash count.':match.time>FINAL?'Final spin! The safe area is closing in.':a.high>0&&a.dashCD<=0?'You are above your rival! Dash down now for a harder hit.':match.time<5?'Your blade moves on its own. You choose when to strike.':match.arena==='cyber'?'Hold the glowing center to charge your Special faster.':match.arena==='rail'?'Near the outer rail? Dash to ride it for a speed boost.':'Hold the rim to climb above your rival. Then dash down!');
 if(mode==='league'){
  const goals=challengeGoals(session.tier,addStats({...session.stats},a.stats)),bonus=goals.slice(1),goal=bonus.find(g=>!g.done)||bonus[1];
  setLine('battle-objective',icon('star'),bonus.every(g=>g.done)?'Both skill stars ready! Win the duel to keep them.':`${goal.label} · ${goal.value} / ${goal.target}`);
 }
}
// The one big button after a battle: what it does, with its picture.
// Asked every frame while a friend decides. New contents under a finger would swallow the tap in Safari.
function nextStep(words,art){const b=$('result-next'),html=art==='next'?`<b>${words}</b>${icon(art)}`:`${icon(art)}<b>${words}</b>`;if(b.dataset.html!==html){b.dataset.html=html;b.innerHTML=html;}}
function setLine(id,art,words){if($(id).dataset.words===words)return;$(id).dataset.words=words;$(id).innerHTML=art;$(id).append(words);}
// Both blades and the score between them, for the pause and result slabs.
function faceOff(label=''){return `<span class="duo-frame">${framed(match.blades[0].id)}</span><div class="duo-words">${label?`<small>${label}</small>`:''}<div class="duo-score" role="img" aria-label="${mode==='friend'?`${friends.names[0]} ${session.score[0]}, ${friends.names[1]}`:`You ${session.score[0]}, rival`} ${session.score[1]}"><b>${session.score[0]}</b><i></i><b>${session.score[1]}</b></div></div><span class="duo-frame">${framed(match.blades[1].id)}</span>`;}
function finishRound(){
 $('result-reward').hidden=true;let prize=[];$('result-next').disabled=false;$('result-tip').parentElement.hidden=false;
 $('result-rival').hidden=mode!=='duel';$('result-loadout').hidden=mode==='journey';$('result-loadout').onclick=()=>setup(mode);
 const resultBack=$('result-screen').querySelector('.back-home');$('result-back').textContent=mode==='journey'?'Island':'Home';resultBack.onclick=mode==='journey'?openJourney:home;
 if(mode==='friend')friendResult();
 else if(mode==='practice'){
  trained();drill.stop();
  $('result-eyebrow').textContent='PRACTICE COMPLETE';$('result-title').textContent='You’re ready!';$('result-description').textContent='You know every move. Now win a real battle!';$('result-score').innerHTML='';$('result-tip').textContent='Orange warning? Guard. Gold bar? Special!';
  nextStep(after?.label??'Play a real duel','play');$('result-next').onclick=()=>{const back=after;after=null;if(back)back.go();else setup('duel');};
 }else{
  const winner=match.winner;if(winner!==null)session.score[winner]++;addStats(session.stats,match.blades[0].stats);
  const done=session.score.some(s=>s>=2);session.duelComplete=done;session.won=session.score[0]>=2;
  if(done&&session.won){options.wins++;if(mode==='championship'&&session.stage===2){options.trophies++;const legacy=read('beybattleSave',{});accounts.write('beybattleSave',{...legacy,wins:options.trophies,lastWinChar:ROSTER[selected].name});}save();}
  $('result-eyebrow').textContent=done?(mode==='championship'&&session.won&&session.stage===2?'CHAMPIONSHIP COMPLETE':'DUEL COMPLETE'):match.reason.toUpperCase();
  $('result-title').textContent=done?(session.won?(mode==='championship'&&session.stage===2?'Champion!':'Duel won!'):'Good battle!'):(winner===null?'It’s a tie!':winner===0?'Round won!':'Round lost');
  $('result-description').textContent=done?(session.won?mode==='championship'?session.stage<2?'One step closer to the trophy.':'The trophy is yours!':'':(session.score[0]?'So close':'Shake it off')+'. You can win the next one!'):winner===null?'Both blades stopped together. Play it again.':winner===0?'One more win takes the duel.':session.score[0]?'Next round decides it!':'Win the next round to stay in.';
  $('result-score').innerHTML=faceOff();
  const stats=match.blades[0].stats;$('result-tip').textContent=stats.guards===0?'See “Guard now”? Tap Guard. It blocks 75% of the hit.':stats.specials===0?'When Special turns all gold, tap it!':stats.perfects===0?'Guard at the last moment for a perfect block. Then counter!':stats.downhills===0?'Hold the rim to climb above your rival. Then dash down for a harder hit!':ROLES[ROSTER[selected].role].tip;
  // A battle that was much too hard or too easy: say where to change that.
  const level=LEVEL_ORDER.indexOf(session.difficulty);
  if(mode==='duel'&&done){if(!session.won&&level>0)$('result-tip').textContent=`Too hard? Tap Change rival and try ${levelName(LEVEL_ORDER[level-1])}.`;else if(!session.score[1]&&level<LEVEL_ORDER.length-1)$('result-tip').textContent=`Too easy? Tap Change rival and try ${levelName(LEVEL_ORDER[level+1])}.`;}
  if(mode==='championship'&&done&&!session.won&&level>0)$('result-tip').textContent=`Too hard? Tap Change blade, open the settings on top and try ${levelName(LEVEL_ORDER[level-1])}.`;
  !done?nextStep('Next round','next'):mode==='championship'&&session.won&&session.stage<2?nextStep('Next rival','next'):mode==='championship'&&!session.won?nextStep('Try again','retry'):nextStep('Rematch','retry');
  $('result-next').onclick=()=>{if(!done){session.round++;newRound();}else if(mode==='championship'&&session.won&&session.stage<2){session.stage++;session.score=[0,0];session.round=1;showBracket();}else{session.score=[0,0];session.round=1;if(mode==='championship'&&session.won)session.stage=0;newRound();}};
  if(done){
   const originalNext=$('result-next').onclick;$('result-next').onclick=()=>{session.stats={};originalNext();};
  }
  if(mode==='league'){
   const tier=LEAGUE[session.tier],award=awardTier(options.league,session.tier,session.stats,done&&session.won);
   $('result-reward').hidden=false;$('result-reward').innerHTML=`<p class="reward-title">${done&&session.won?starRow(award.stars):''}${tier.name} tier ${done&&session.won?'cleared':'stars'}</p><div>${award.goals.map(g=>`<span class="${g.done?'earned':''}">${icon('star')}${g.label} <small>${g.value} / ${g.target}</small></span>`).join('')}</div>`;
   if(done&&session.won){
    const had=owned;options.league=award.league;owned=ownedBlades(options.league);prize=[...owned].filter(id=>!had.has(id));save();$('result-title').textContent=session.tier===8?'God tier conquered!':tier.name+' conquered!';
    $('result-description').textContent=session.tier===8?'All nine rivals beaten! Now collect every star.':`${LEAGUE[session.tier+1].name} tier is open!`;
    nextStep(session.tier===8?'See my league':'Next tier','next');
    $('result-next').onclick=()=>{if(session.tier===8){match=null;show('league');}else{leagueTier=session.tier+1;setup('league');}};
   }else if(done){$('result-description').textContent='So close. Your stars are safe!';nextStep('Try again','retry');}
  }
  if(mode==='journey'&&done){
   const chapter=session.chapter,c=CHAPTERS[chapter];
   journey.complete(chapter,session.won);
   $('result-eyebrow').textContent=c.place+' · '+(session.won?'You won!':'Good fight');
   $('result-title').textContent=!session.won?'So close!':journey.again?'Rematch won!':c.seal+' seal won!';
   $('result-description').textContent=!session.won?`${CHARACTERS[c.loss.speaker].name}: “${c.loss.text}”`:journey.again?'':'The wind is stirring. Come and see!';
   session.won?nextStep(journey.again?'Back to the island':'Wake the wind!','motion'):nextStep('Again!','retry');
   $('result-next').onclick=session.won?openJourney:()=>startJourneyBattle(chapter,journey.state.starter);
  }
 }
 $('result-emblem').innerHTML=framed(mode==='friend'?match.blades[shared()&&match.winner||0].id:selected);$('result-stats').hidden=shared();
 const s=session.duelComplete?session.stats:match.blades[0].stats;$('result-stats').innerHTML=[['Dash hits',s.rushHits,'dash','#6cc6ff'],['Perfect guards',s.perfects,'perfect','#5ff0be'],['Specials',s.specials,'special','#ffd24a']].map(([label,n,art,color])=>`<div class="${n?'':'none'}" style="--c:${color}">${icon(art)}<b>${n||0}</b><span>${label}</span></div>`).join('');
 $('result-title').dataset.long=$('result-title').textContent.length>13;
 const good=mode==='practice'||match.winner===0||shared()&&match.winner===1;$('result-screen').classList.toggle('celebrate',good);sound.play(good?'win':'lose');sound.scene(good?'victory':'defeat');if($('result-reward').querySelector('.earned'))sound.play('star');show('result');if(mode==='friend')friendStatus();
 if(prize.length)showPrize(prize);
}
// The blades a league win brings. Tapping one makes it yours to play next.
function showPrize(ids){
 $('unlock-title').textContent=ids.length>1?ids.length+' new blades!':'New blade!';$('unlock-cards').dataset.count=ids.length;
 $('unlock-cards').innerHTML=ids.map((id,i)=>`<button type="button" class="blade-card ${tierClass(ROSTER[id].tier)}" data-id="${id}" aria-pressed="false" aria-label="Use ${title(ROSTER[id].name)}, ${tierName(ROSTER[id].tier)}" style="--i:${i}">${beyCard(id)}</button>`).join('');
 $('unlock-note').textContent=ids.length>1?'Tap one to use it next.':'Tap the card to use it next.';openDialog('unlock-dialog');
}
function showBracket(){
 $('bracket-list').innerHTML=session.rivals.map((id,i)=>`<div class="bracket-rival ${i===session.stage?'current':i<session.stage?'beaten':''}"><small>${CUP[i].name}</small>${beyCard(id)}${tierPlate(ROSTER[id].tier)}${levelTag(cupLevel(i,session.difficulty))}<span>${i<session.stage?icon('check')+'Won':i===session.stage?'Up next':'Waiting'}</span></div>`).join('');show('bracket');
}
function closeDialogs(){document.querySelectorAll('dialog[open]').forEach(d=>d.close());}
function openDialog(id,move){if(screen==='battle')setPaused(true);keys.clear();cancelPointer();if(!$(id).open)$(id).showModal();if(id==='help-dialog')tutorial.show(Math.max(0,LESSONS.indexOf(lesson(move))));}
function setPaused(on){if(mode==='friend'&&on!==paused)friends.paused(on);paused=on;sound.pause(on);}
function pause(){if(screen==='battle'&&!document.querySelector('dialog[open]'))openPause();}
function openPause(){$('pause-match').innerHTML=mode==='practice'?'':faceOff($('match-label').textContent);$('pause-match').hidden=mode==='practice';$('pause-help').hidden=mode==='friend';openDialog('pause-dialog');}
function home(){closeDialogs();setPaused(false);match=null;session=null;selected=featured=options.player;show('home');}
$('play-duel').onclick=()=>setup('duel');$('play-practice').onclick=()=>{after=null;drillFrom=null;setup('practice');};$('play-championship').onclick=()=>setup('championship');
$('play-league').onclick=()=>show('league');$('league-map').onclick=e=>{const b=e.target.closest('[data-tier]');if(b&&!b.disabled){leagueTier=+b.dataset.tier;setup('league');}};
$('play-journey').onclick=openJourney;$('play-friend').onclick=()=>playFriend();
$('dock').onclick=e=>{const place=e.target.closest('[data-place]')?.dataset.place;if(place==='home')home();if(place==='league')show('league');if(place==='journey')openJourney();};
$('tier-jump').onclick=e=>{const b=e.target.closest('[data-jump]');if(b)jumpTo(b.dataset.jump);};
$('play-now').onclick=()=>{if(!owned.has(featured))return show('league');pick(featured);mode='duel';arena=options.arena;chooseRival();options.trained?openRivals():startSession();};   // the very first battle offers the lessons instead
$('home-link').onclick=()=>screen==='battle'?pause():home();document.querySelectorAll('.back-home').forEach(b=>b.onclick=home);
$('blade-filters').onclick=e=>{const button=e.target.closest('[data-filter]');if(button){filter=button.dataset.filter;renderCollection();}};
$('blade-search').oninput=renderCollection;$('blade-grid').onclick=e=>{const button=e.target.closest('[data-id]');if(button)chooseCard(+button.dataset.id);};
document.querySelectorAll('.levels').forEach(el=>el.onclick=e=>{const b=e.target.closest('[data-difficulty]');if(b){options.difficulty=b.dataset.difficulty;updateSettings();}});
$('arena-options').onclick=e=>{const b=e.target.closest('[data-arena]');if(b){arena=b.dataset.arena;updateSettings();}};
// The arrows on the big card leaf through whatever the collection is showing, or all of them from home.
const cards=new CardViewer($('card-dialog'),{motion:()=>options.motion,pick:id=>!owned.has(id)?show('league'):screen==='home'?keepOnHome(id):selectBlade(id),sound,action:id=>owned.has(id)?'Use this blade':howToWin(id)});
function seeCard(){cards.open(screen==='home'?featured:selected,{list:screen==='home'?BY_PRESTIGE.map(c=>c.id):[...document.querySelectorAll('#blade-grid .blade-card')].map(b=>+b.dataset.id)});}
// The first tap picks a blade, the next one picks its card up.
function chooseCard(id){if(id===selected)seeCard();else selectBlade(id);}
$('see-card').onclick=$('home-card').onclick=seeCard;
const rivals=new RivalPicker($('rival-dialog'),{chosen:()=>options.rival,choose(id){options.rival=id;save();chooseRival();},see:id=>cards.open(id,{rival:true}),
 go(){chooseRival();startSession();}});
function openRivals(){showLevel(options.difficulty);rivals.fill(mode==='practice'?'Start practice':'Battle!');openDialog('rival-dialog');rivals.settle();}
$('change-rival').onclick=$('result-rival').onclick=openRivals;$('rival-card').onclick=()=>canPickRival()?openRivals():cards.open(rival,{rival:true});
$('start-match').onclick=()=>owned.has(selected)?startSession():show('league');
$('unlock-done').onclick=()=>$('unlock-dialog').close();
$('unlock-cards').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;pick(+b.dataset.id);for(const x of $('unlock-cards').children)x.setAttribute('aria-pressed',x===b);$('unlock-note').textContent=title(ROSTER[selected].name)+' is your blade now!';};
$('bracket-next').onclick=newRound;
$('launch-button').onclick=()=>launch();$('auto-launch').onclick=()=>launch(true);
// Act on the press: while one thumb holds the arena to steer, a second finger never sends a click.
// Clicks that follow a press are ignored; keyboards and assistive tech still use them.
for(const type of ['dash','guard','special']){
 const b=$(type+'-button');let pressed=false;
 b.onpointerdown=e=>{if(e.button)return;pressed=true;action(type,e);};
 b.onclick=e=>{if(pressed&&e.detail){pressed=false;return;}pressed=false;action(type);};
}
$('pause-button').onclick=pause;$('resume-button').onclick=()=>{$('pause-dialog').close();setPaused(false);};$('quit-match').onclick=()=>mode==='practice'?leavePractice():mode==='journey'?openJourney():home();
// While another finger rests on the glass no browser sends a click, and two players at one screen always have some down.
for(const id of ['pause-button','resume-button','result-next'])$(id).addEventListener('touchstart',e=>{if(e.touches.length>1){e.preventDefault();$(id).click();}},{passive:false});
$('learn-button').onclick=()=>openDialog('help-dialog');
$('settings-button').onclick=()=>openDialog('settings-dialog');$('help-button').onclick=()=>openDialog('help-dialog');
$('pause-help').onclick=()=>{$('pause-dialog').close();openDialog('help-dialog');};$('pause-settings').onclick=()=>openDialog('settings-dialog');$('leave-practice').onclick=$('coach-leave').onclick=leavePractice;
// TRY IT practises the move on show; the first lesson, and new players, get the whole path.
$('help-practice').onclick=()=>{const go=firstBattle;firstBattle=null;if(go)after={label:'Start your battle',go};warmup(tutorial.lesson.drill?tutorial.lesson.id:null);};
$('coach-skip').onclick=()=>match?.state==='ready'?launch(true):drill.skip();$('coach-again').onclick=()=>warmup(drill.lesson);
$('first-skip').onclick=startFirst;$('first-dialog').addEventListener('cancel',e=>{e.preventDefault();startFirst();});
$('first-try').onclick=()=>{const go=firstBattle;firstBattle=null;after={label:'Start your battle',go};warmup();};
$('first-watch').onclick=()=>{trained();$('first-dialog').close();openDialog('help-dialog');};
$('first-dialog').addEventListener('close',()=>firstClip.stop());$('help-dialog').addEventListener('close',()=>firstBattle?.());
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]')){setPaused(false);acc=0;last=performance.now();}});
$('clash-button').onpointerdown=e=>{e.preventDefault();sound.start();tapClash(e);};
$('music-setting').checked=options.music;$('intro-setting').checked=options.intro;
$('music-setting').onchange=e=>{options.music=e.target.checked;applyOptions();};$('intro-setting').onchange=e=>{options.intro=e.target.checked;save();};
$('sound-setting').checked=options.sound;$('motion-setting').checked=!options.motion;$('quality-setting').checked=options.low;
function applyOptions(){sound.enabled=options.sound;sound.music=options.music;display.motion=options.motion;document.body.classList.toggle('reduced-motion',!options.motion);document.body.classList.toggle('performance-mode',options.low);save();}
$('sound-setting').onchange=e=>{options.sound=e.target.checked;applyOptions();};$('motion-setting').onchange=e=>{options.motion=!e.target.checked;applyOptions();};$('quality-setting').onchange=e=>{options.low=e.target.checked;display.quality(options.low);applyOptions();if(screen==='home')updateFeatured();if(screen==='setup')updateInspector();};
onScene('pointerdown',e=>{if(e.button!==0||pointerId!==null||paused||shared()&&(screen==='battle'&&match?.state!=='over'))return;pointerId=e.pointerId;inspectX=downX=e.clientX;downY=e.clientY;inspected=0;$('scene').setPointerCapture(e.pointerId);
 if(screen!=='battle'||!match)return;
 if(match.state==='over'){if(finishDelay<1.6)finishDelay=Math.min(finishDelay,.05);return;}
 if(tapClash(e))return;
 pointer={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,at:performance.now(),down:e.timeStamp};});
onScene('pointermove',e=>{if(pointerId!==e.pointerId||paused)return;inspected=Math.max(inspected,Math.hypot(e.clientX-downX,e.clientY-downY));if(screen==='battle'){if(pointer){pointer.x=e.clientX;pointer.y=e.clientY;}}else if(display.hero&&screen!=='result'){display.hero.rotation.y+=(e.clientX-inspectX)*.012;inspectX=e.clientX;}});
// A quick flick across the arena is a dash; aiming near the rival homes in. Practice
// accepts a slower one, so the first try works. The finger's own times count: a slow frame must not lose a flick.
function flick(e){
 const p=pointer;if(!p||paused||screen!=='battle'||match?.state!=='playing'||e.timeStamp-p.down>(mode==='practice'?600:280)||mode==='practice'&&!drill.allows('dash'))return;
 const at=aim(match.blades[0],match.blades[1],p.startX,p.startY,e.clientX,e.clientY);if(at===undefined)return;
 sound.start();if(mode==='friend')friends.duel.press('dash',at);else match.dash(0,at);updateHUD();
}
// Where a flick sends a blade: null homes in on the rival, undefined was no flick at all.
function aim(me,foe,x1,y1,x2,y2){
 if(Math.hypot(x2-x1,y2-y1)<42)return undefined;const a=display.point(x1,y1),b=display.point(x2,y2);
 const way=Math.atan2(b.z-a.z,b.x-a.x),direct=Math.atan2(foe.z-me.z,foe.x-me.x),off=Math.abs(Math.atan2(Math.sin(way-direct),Math.cos(way-direct)));
 return off<.7?null:{x:me.x+Math.cos(way)*4,z:me.z+Math.sin(way)*4};
}
function cancelPointer(){const id=pointerId;pointerId=null;pointer=null;if(id!==null&&$('scene').hasPointerCapture(id))$('scene').releasePointerCapture(id);steerTo(null);}
// Where my blade is being steered. A friend's battle keeps its own copy, sent ahead of time.
let steerAt=null;
function steerTo(at){steerAt=at;if(mode==='friend')friends.duel?.steer(at);else if(match)match.blades[0].steer=at;}
onScene('pointerup',flick);
// In the menus, dragging turns the blade and tapping it picks up its card. It waits for the click:
// a dialog opened on pointerup would catch that same tap's click on one of its own buttons.
onScene('click',e=>{
 if(inspected>8||!['home','setup'].includes(screen))return;
 const r=$(screen==='home'?'hero-space':'blade-stage').getBoundingClientRect();if(screen==='home'&&(Math.abs(e.clientX-r.left-r.width/2)>Math.max(90,r.width*.26)||e.clientY<r.top||e.clientY>r.bottom))return;
 sound.play('select');seeCard();
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])onScene(event,cancelPointer);
document.addEventListener('keydown',e=>{
 if(e.target instanceof HTMLInputElement||e.target.id==='skip-intro')return;
 if(document.querySelector('dialog[open]'))return;
 if(screen!=='battle')return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 keys.add(e.code);if(e.repeat)return;
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();}
 if(shared()){if(!paused&&friends.table.key(e.code,e))e.preventDefault();return;}
 if(e.code==='Space'){if(entrance.playing)entrance.finish();else match.state==='ready'?launch():action('special',e);}
 if(e.code==='KeyQ')action('dash',e);if(e.code==='KeyE')action('guard',e);
});
document.addEventListener('keyup',e=>{keys.delete(e.code);friends.table.keys.delete(e.code);});
window.addEventListener('blur',()=>{keys.clear();friends.table.release();cancelPointer();pause();});
document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('page-hidden',document.hidden);if(document.hidden)pause();acc=0;last=performance.now();});
window.addEventListener('resize',()=>{if(screen==='battle'&&shared())display.players?.({even:true,above:friends.table.facing});display.resize();placeHUD();frameStage();spy();});
// Hold a direction, or hold a point on the arena, to steer.
function steer(){if(!match)return;if(shared())return friends.table.steer();const b=match.blades[0];if(mode==='practice'&&!drill.steers)return steerTo(null);if(pointer)return steerTo(performance.now()-pointer.at>110?display.point(pointer.x,pointer.y):null);const x=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);const z=(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0);steerTo(x||z?{x:b.x+x*3,z:b.z+z*3}:null);}
let frameCount=0;
// A tablet short of memory takes the graphics away. Mostly they come back by themselves within a second. Nothing is fought
// in the dark meanwhile, and after WAIT seconds, or for the next screen, the game gets itself new ones on a new canvas.
let lost=0,renewed=-Infinity;const WAIT=3,AGAIN=3e5;   // lost: seconds without a picture that somebody was looking, 0 while there is one
onScene('webglcontextlost',e=>{if(e.target!==$('scene'))return;e.preventDefault();lost||=.001;pause();toast('Graphics interrupted. Your battle is paused.');});
onScene('webglcontextrestored',e=>{if(e.target!==$('scene'))return;lost=0;display.restore();if(screen==='journey')journey.open();pause();toast('Graphics restored. Resume when you’re ready.');});
function newGraphics(){
 const old=display;lost=0;old.observer.disconnect();freshScene();
 const now=performance.now();display=makeDisplay(now-renewed<AGAIN);renewed=now;   // gone again within minutes: the simple view needs none
 for(const part of [specialEffects,popups,clashRing,drill,journey,journey.field,friends.table])if(part)part.display=display;
 if(!display.is3D){journey.field=null;specialEffects.flat=true;$('battle-view').append(specialEffects.canvas);}
 old.renderer?.dispose();
}
// Everything back where it was, on the new canvas. A battle waits, paused, for its players.
function relight(){newGraphics();if(screen==='battle')resumeBattle();else{if(screen==='result'&&match&&display.is3D)display.battle(match);show(screen);}toast(screen==='battle'?'Graphics restored. Resume when you’re ready.':'Graphics restored.');}
// One place turns simulation events into picture, sound and words.
// The healed stretch of the spin bar lights up green.
function flashSpin(i,amount){
 const flash=document.createElement('u'),now=match.blades[i].spin;
 flash.className='spin-gain';flash.style[i&&!shared()?'right':'left']=Math.max(0,now-amount)+'%';flash.style.width=Math.min(now,amount)+'%';
 for(const end of ['animationend','animationcancel'])flash.addEventListener(end,()=>flash.remove());
 (shared()?friends.table.seats[i].bar:$(i?'opponent-spin':'player-spin')).parentElement.append(flash);   // on a scoreboard nobody sees it would never end, and stay for good
}
function present(e){
 display.event(e);specialEffects.event(e);if(shared())friends.table.event(e);
 const b=match.blades[e.i],mine=e.i===0&&!shared(),pan=Math.max(-.7,Math.min(.7,(e.x??b?.x??0)/7));
 const power={clash:Math.min(1,(e.power||0)/22),wall:Math.min(1,(e.power||0)/12),'special-impact':e.blocked?.3:1,'lock-tap':(e.mark??0)/2}[e.type]??.7;
 const move=e.type==='special'||e.type==='special-impact'?signatureOf(b.cfg,e.kind):null,foe=match.blades[1-e.i];
 if(!['launch','win','lose'].includes(e.type)&&!(move&&e.type==='special'))sound.play(e.type,{power,pan,n:e.n});
 switch(e.type){
 case 'clash':e.taken?.forEach((n,i)=>{if(n>=1.5)popups.hit(match.blades[i],n,(i===0&&!shared()?'mine ':'')+(e.downhill?.[1-i]&&n>=5?'big':''));});break;
 case 'downhill':popups.word(b,e.blocked?'BLOCKED!':'DOWNHILL!',e.blocked?'blue':'gold',-46);break;
 case 'heal':if(e.amount<1){popups.word(b,'SPIN FULL!','heal');break;}popups.word(b,`+${Math.round(e.amount)} SPIN`,'heal');flashSpin(e.i,e.amount);break;
 case 'absorb':popups.saved(b,e.i,e.amount);break;
 case 'rush-miss':popups.word(b,'MISSED!','blue');break;
 case 'special-miss':{const out=['hole','dragon'].includes(e.kind);popups.word(foe,out?'ESCAPED!':'MISSED!','blue');if(out&&e.i===1&&!shared())announce('YOU GOT OUT!',.8);break;}
 case 'tile':if(e.n<MOVES.pattern.times)popups.count(foe,`TILE ${e.n}`,'gold',-46);break;
 case 'star-lost':if(e.lost)popups.word(b,e.lost>1?`${e.lost} STARS LOST!`:'STAR LOST!','blue',-40);break;
 case 'snap':popups.word(foe,'CHAIN SNAPPED!','blue',-40);if(e.i===1&&!shared())announce('YOU BROKE FREE!',.8);break;
 case 'crack':popups.count(b,'CRACKED!','gold',-46);break;
 case 'shatter':popups.count(b,'SMASHED!','gold',-46);break;
 case 'rock-miss':popups.word(foe,'DODGED!','blue');break;
 case 'special-impact':if(e.amount>=1)popups.hit(match.blades[e.target],e.amount,(e.target===0&&!shared()?'mine ':'')+(e.blocked?'weak':'big'));break;
 case 'special':if(move)sound.play('sig-'+move.key,{pan,pitch:mine||display.even?1:move.hold/move.rival});sound.play('roar',{pan,pitch:ROAR[b.cfg.motif]??1});break;
 case 'block':if(mine&&b.counterReady<=0)announce('NICE GUARD!',.7);popups.word(b,'BLOCK','blue',-40);break;
 case 'perfect':if(mine)announce('PERFECT GUARD!',1,'gold','Counter now');popups.word(b,'PERFECT!','gold',-72);break;
 case 'counter':if(mine)announce('COUNTER STRIKE!',.8,'gold');break;
 case 'rail':if(mine)announce('RAIL RUSH!',.7,'hype');break;
 case 'finalspin':announce('FINAL SPIN!',1.5,'danger','The ring is closing');sound.scene('final');break;
 case 'lock':keys.clear();setLock(true);sound.play('gasp');break;
 case 'lock-tap':if(mine||shared()){clashRing.tap(e.mark);if(!shared())popups.word(b,tapWord(e),['blue','','gold'][e.mark],-30);}break;
 case 'lock-end':setLock(false);if(shared()){announce(e.winner===null?'EVEN CLASH!':`${friends.names[e.winner].toUpperCase()} WINS THE CLASH!`,1,'gold');break;}announce(e.winner===0?'CLASH WON!':e.winner===1?'CLASH LOST':'EVEN CLASH!',1,e.winner===0?'gold':e.winner===1?'danger':'',e.winner===0?`${session?.mode==='friend'?friends.names[1]:'Rival'} −${e.amount} spin`:e.winner===1?`You −${e.amount} spin`:'');break;
 case 'finish':setLock(false);break;
 }
}
// How deep each spirit sounds.
const ROAR={dragon:.6,dino:.55,kraken:.5,bison:.7,shell:.65,titan:.6,meteor:.6,nemesis:.7,shark:.8,serpent:1.25,wolf:1.35,cerberus:1.1,pegasus:1.6,unicorn:1.7,phoenix:1.9,arrow:1.5,scythe:.85,unknown:.42,tar:.52,orion:1.2,eye:1.3,pattern:1.4};
const FINISH_WORDS={burst:'BURST FINISH!',over:'OVER FINISH!',spin:'SPIN FINISH!',time:'TIME UP!'};
let tuned=0;   // 1: tell the player once, after the round, never over a warning
// One broken effect must not cost the battle. The error is still reported like any other, and the rest goes on.
function safely(act){try{act();}catch(error){queueMicrotask(()=>{throw error;});}}
function frame(ts){
 requestAnimationFrame(frame);   // first: whatever goes wrong below, there is a next frame
 // A slow load can make the first frame's timestamp older than `last`; time never runs back.
 const elapsed=last?Math.max(0,ts-last)/1000:0,dt=Math.min(elapsed,.08);last=ts;frameCount++;
 if(screen==='battle'&&!paused&&match?.time>1&&display.govern?.(elapsed))tuned||=1;
 document.body.classList.toggle('tutorial-paused',paused||document.hidden);
 if(mode==='friend'){friends.pump(dt);if(screen==='battle')friendStatus();}
 if(!document.hidden){
  if(lost&&(lost+=Math.min(elapsed,.25))>WAIT)relight();
  if(screen==='battle'&&!paused&&!lost){
   const rate=mode==='friend'?friends.rate:null,live=dt*(rate??(display.timeScale??1)*(mode==='practice'?drill.pace:1));frameDrawn(ts,dt?live/dt:1);
   if(entrance.playing)entrance.update(Math.min(elapsed,.25));
   else if(match.state==='ready'){launchClock+=mode==='practice'?dt*.6:dt;if(mode==='friend'&&!shared()&&launchClock>20)launch(true);$('launch-marker').style.left=`${(Math.sin(launchClock*2.7)+1)*49}%`;}
   if(match.state==='playing'){steer();acc+=live;let n=0;
    // Online, a step may have to wait for a friend who has fallen silent.
    while(acc>=STEP&&n<10){if(mode!=='friend')match.step(STEP);else if(!friends.step()){acc=STEP;break;}acc-=STEP;n++;}if(n===10)acc=0;
    if(mode==='friend')friends.flush();
    for(const e of mode==='friend'?friends.events():match.events.splice(0))safely(()=>{present(e);if(mode==='practice')drill.event(e);});
   }
   if(mode==='practice'){drill.update(dt);if(drill.single&&match.state==='over')finishHandled=true;}
   if(match.state==='over'&&!finishHandled){
    finishHandled=true;finishDelay=display.is3D&&options.motion?3.1:1.3;
    announce(match.winner===null?'DOUBLE FINISH!':FINISH_WORDS[match.finishKind],2.6,match.winner===0||shared()?'win':'lose',match.winner===null?'Replay the round':shared()?`${friends.names[match.winner]} wins the round`:match.winner===0?'You win the round':`${mode==='friend'?friends.names[1]:'Rival'} takes the round`);sound.play(match.finishKind==='burst'?'burst':match.finishKind==='over'?'over':'finish',{power:1});sound.play(match.winner===1&&!shared()?'gasp':'cheer',{power:1});
   }
   if(finishDelay>0){finishDelay-=Math.min(elapsed,.25);if(finishDelay<=0){finishRound();if(tuned===1){tuned=2;toast('Graphics tuned for smoother play.');}}}
   noticeTime-=dt;if(noticeTime<=0)$('battle-announcement').textContent='';
   hudClock+=dt;if(hudClock>.08){updateHUD();hudClock=0;const [a,b]=match.blades;sound.battle({spin:[a.spin/100,b.spin/100],speed:[Math.hypot(a.vx,a.vz),Math.hypot(b.vx,b.vz)],energy:a.energy/100,playing:match.state==='playing'});sound.crowd(display.excitement??.35);}
   if(screen==='battle'){
    showClash();
    if(display.render(live,match.state==='playing'?acc/STEP:1,dt)==='landed')sound.play('land',{power:.9});specialEffects.render(display.is3D?dt:live);popups.update(dt);
    const me=match.blades[0],pos=display.anchor?display.anchor(0):display.project(me.x,me.z,1.05),label=$('you-label');label.style.transform=`translate(${pos.x}px,${pos.y}px) translate(-50%,-100%)`;label.hidden=pos.visible===false||match.state==='over'||entrance.playing;
    if(mode==='friend'){const foe=match.blades[1],at=display.anchor?display.anchor(1):display.project(foe.x,foe.z,1.05);$('foe-label').style.transform=`translate(${at.x}px,${at.y}px) translate(-50%,-100%)${shared()&&display.above?' rotate(180deg)':''}`;$('foe-label').hidden=at.visible===false||match.state==='over'||entrance.playing;}
   }
  }else if(screen==='home'||screen==='setup'){if(!document.querySelector('dialog[open]'))display.render(dt);}   // the showroom rests behind a dialog
  else if(screen==='journey'){if(!document.querySelector('dialog[open]')){journey.frame(dt);if(journey.field?.open)display.govern?.(elapsed);}}
  else if(screen==='result'&&display.is3D&&match&&!paused)display.render(dt,1,dt);
  if(display.stale)display.render(0);
 }
}
$('featured-switches').onclick=e=>{
 if(e.target.closest('#all-blades')){filter='all';return setup('duel');}
 const b=e.target.closest('[data-id]');if(!b)return;const id=+b.dataset.id;if(id===featured&&(id===options.player||!owned.has(id)))return seeCard();
 feature(id);$('featured-switches').querySelector(`[data-id="${featured}"]`).focus({preventScroll:true});
};
// Chosen from its card: show its tile, which redrawing the rail may also have robbed of focus.
function keepOnHome(id){
 feature(id);const tile=$('featured-switches').querySelector(`[data-id="${selected}"]`);
 tile?.scrollIntoView({block:'nearest',inline:'nearest'});if(document.activeElement===document.body)tile?.focus({preventScroll:true});
}
function feature(id){const at=$('featured-switches').scrollLeft;if(owned.has(id))pick(id);else look(id);display.select(featured);updateFeatured();updateRecord();$('featured-switches').scrollLeft=at;}
window.addEventListener('hashchange',followBladeLink);
if(linkedBlade()!==null)look(linkedBlade());
// Quiet news stays out of sight; anything the player should act on is shown.
const news=()=>{const text=$('trainer-status').textContent;$('trainer-note').hidden=!text||/^(Guest · saved|Progress saved|Saved on this device)/.test(text);};
$('trainer-note').onclick=()=>accounts.open();
new MutationObserver(news).observe($('trainer-status'),{childList:true,characterData:true,subtree:true});news();
document.body.classList.toggle('no-accounts',!accounts.enabled);
applyOptions();show('home');display.render(0);requestAnimationFrame(frame);
// Said once, so it waits for the lobby to be drawn: a slow device can spend seconds on the first frame.
if(outgrown)requestAnimationFrame(()=>requestAnimationFrame(()=>toast(`New! Win blades in the League. You have ${owned.size} so far.`,6)));
new ResizeObserver(()=>{if(screen==='home')frameLobby();}).observe($('hero-space'));
$('loading-note').classList.add('gone');setTimeout(()=>$('loading-note').hidden=true,options.motion?380:0);
// beybattle.html#story opens the Wind Road, #learn the lessons, #learn-guard one lesson, #try or #try-guard goes straight to practice.
window.patternAtRest=()=>screen==='home';   // a new version may reload the page here (update.js)
function followLink(){if(location.hash==='#story'&&screen==='home'){history.replaceState(null,'',location.pathname+location.search);return openJourney();}const join=/^#(?:join-([a-z]{4})|friend|(host))$/i.exec(location.hash);if(join){if(screen==='battle')return;history.replaceState(null,'',location.pathname+location.search);return playFriend(join[1]?.toUpperCase(),!!join[2]);}const [,verb,move]=/^#(learn|try)(?:-(\w+))?$/.exec(location.hash)||[];if(!verb||screen!=='home')return;history.replaceState(null,'',location.pathname+location.search);if(verb==='learn')openDialog('help-dialog',move);else warmup(lesson(move)?.drill?move:null);}
followLink();window.addEventListener('hashchange',followLink);
document.addEventListener('click',e=>{const b=e.target.closest('button,a,summary');if(b&&!b.disabled&&!b.closest('.action-bar,.clash-panel,.seat,.field-act,.talk')&&b.id!=='launch-button')sound.play(b.matches('.blade-card,[data-difficulty],[data-arena],[data-tier],[data-filter],[data-jump],.rail-tile')?'select':'click');});
// Inspection surface for reproducible browser regression tests.
window.__bey={sound,entrance,get match(){return match;},get screen(){return screen;},get selected(){return selected;},get featured(){return featured;},get session(){return session;},get paused(){return paused;},get league(){return options.league;},get journey(){return structuredClone(journey.state);},get field(){return journey.field;},friends,get display(){return display;},roster:ROSTER,setup};
// An exact match-up for scripts/capture-lessons.py.
window.__bey.stage=({player,rival:foe,arena:place='stadium'})=>{closeDialogs();mode='duel';selected=player;rival=foe;arena=place;startSession();};

}
main().catch(error=>{console.error('Game startup failed',error);document.getElementById('loading-text').textContent='Could not start the game. Please reload.';});
