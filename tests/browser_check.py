"""UI regression for the Beybattle game flow; serve repository on port 8000."""
from browser_common import *
def body(browser):
 page=browser.new_page(viewport={'width':1440,'height':1000});observe(page)
 page.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('beybattleLeague',JSON.stringify({player:31,league:%s}))}"%json.dumps(ALL_WON));load(page)
 page.screenshot(path=str(OUT/'desktop-home.png'))
 print('Roster and duel flow',flush=True)
 page.click('#play-duel');page.click('[data-filter="all"]');assert page.locator('.blade-card').count()==34
 assert not page.locator('#special-desc').is_visible()
 # The big card: a tap turns it over to the exact numbers, the arrows leaf through the collection, and closing it changes nothing.
 was=page.evaluate('__bey.selected');page.click('#see-card');front=page.locator('.card-front .bey-card');assert front.is_visible() and 'THE PATTERN' in front.inner_text()
 page.screenshot(path=str(OUT/'card-front.png'));page.click('.card-turn');assert page.locator('.card-turn.over').count()==1 and page.locator('.move-meter b').all_inner_texts()==['−34'] and page.locator('#special-desc').is_visible()
 page.wait_for_timeout(500);page.screenshot(path=str(OUT/'card-back.png'));page.keyboard.press('ArrowRight');assert page.locator('.card-turn.over').count()==0 and 'THE TAR' in front.inner_text()
 # It turns with the pointer: held half way, let go past a third, back again, and a short drag falls back.
 # A mouse passing over already tips it by up to 16 degrees, and the drag starts from there.
 still="document.querySelector('.card-turn').getAnimations().every(a=>a.playState!=='running')";page.wait_for_timeout(50);page.wait_for_function(still);box=page.locator('.card-space').bounding_box();y=box['y']+box['height']/2;left=box['x']+box['width']*.2
 def drag(share):
  page.mouse.move(left,y);page.mouse.down()
  for i in range(1,6):page.mouse.move(left+box['width']*share*i/5,y)
  page.wait_for_timeout(200);seen=page.evaluate("()=>{const m=new DOMMatrix(getComputedStyle(document.querySelector('.card-turn')).transform);return Math.atan2(m.m31,m.m11)*180/Math.PI}")
  page.screenshot(path=str(OUT/f'card-turning-{share}.png'));page.mouse.up();page.wait_for_function(still);return seen
 seen=drag(.5);assert abs(seen-90)<17,('it follows the pointer',seen)
 assert page.locator('.card-turn.over').count()==1 and page.locator('.card-front').get_attribute('aria-hidden')=='true','half way round, the back comes up'
 assert not page.locator('#card-count').inner_text(),'the hint goes once they have done it'
 drag(.5);assert page.locator('.card-turn.over').count()==0;drag(.15);assert page.locator('.card-turn.over').count()==0,'a nudge falls back'
 page.keyboard.press('Escape');assert page.evaluate('__bey.selected')==was
 # A second tap on the chosen blade picks its card up; so does home, which leafs through all 34.
 page.click('#blade-grid [aria-pressed="true"]');assert page.locator('#card-dialog').is_visible();page.keyboard.press('Escape')
 page.click('#see-card');page.click('#card-next');page.click('#card-pick');assert page.evaluate('__bey.selected')==33 and not page.locator('#card-dialog').is_visible()
 # The rival is picked from all 34, or left to chance. A second tap reads its card, which cannot be used.
 page.click('#rival-card');rivals=page.locator('#rival-list .blade-card');assert rivals.count()==35 and rivals.first.get_attribute('aria-pressed')=='true','a surprise until one is picked'
 pick=page.locator('#rival-list [data-id="19"]');pick.click();assert pick.get_attribute('aria-pressed')=='true' and page.locator('#rival-list [aria-pressed="true"]').count()==1
 name=page.locator('#rival-name').text_content();assert name==page.evaluate('__bey.roster[19].name') and name in page.locator('#rival-go').inner_text().upper()
 pick.click();assert name in front.inner_text().upper() and not page.locator('#card-next').is_visible();page.screenshot(path=str(OUT/'rival-card.png'))
 page.click('#card-pick');assert page.locator('#rival-dialog').is_visible() and page.evaluate('__bey.selected')==33;page.screenshot(path=str(OUT/'rival-picker.png'));page.keyboard.press('Escape')
 page.wait_for_function("!document.querySelector('#rival-list .blade-card')")   # its 34 cards rest once the sheet is closed
 page.click('[data-filter="all"]');assert page.locator('.blade-card').count()==34
 page.fill('#blade-search','not a blade');assert page.locator('#empty-search').is_visible()
 page.fill('#blade-search','god tier');assert page.locator('.blade-card').count()==1,'search knows tiers'
 page.fill('#blade-search','the pattern');assert page.locator('.blade-card').count()==1
 page.click('.blade-card');assert page.locator('#blade-name').inner_text()=='THE PATTERN'
 page.fill('#blade-search','');page.locator('#match-settings summary').click()
 assert page.locator('[data-arena]').count()==6
 page.click('[data-arena="rail"]');page.click('#match-settings [data-difficulty="expert"]')
 # A new player's first battle offers the lessons once, and one tap skips them for good.
 page.click('#start-match');assert page.locator('#first-dialog').is_visible() and page.evaluate('__bey.screen')=='setup'
 page.wait_for_function("document.getElementById('first-clip').dataset.state==='playing'");page.screenshot(path=str(OUT/'first-battle.png'))
 page.click('#first-skip');assert page.evaluate("JSON.parse(localStorage.getItem('beybattleLeague')).trained")
 launch(page)
 assert page.evaluate('[__bey.match.arena,__bey.match.difficulty,__bey.match.blades[1].id]')==['rail','expert',19]
 page.keyboard.press('q');assert page.evaluate('__bey.match.blades[0].stats.dashes')==1
 page.keyboard.press('e');assert page.evaluate('__bey.match.blades[0].guardCD')>0
 page.evaluate('__bey.match.blades[0].energy=100');page.keyboard.press('Space');assert page.evaluate('__bey.match.blades[0].stats.specials')==1
 page.click('#help-button');before=page.evaluate('__bey.match.time');page.click('#lesson-next');page.wait_for_timeout(100);assert page.evaluate('__bey.match.time')==before
 page.keyboard.press('Escape');page.wait_for_function('!__bey.paused && !document.querySelector("dialog[open]")')
 # Help from the pause menu returns to the same battle, still where it was.
 page.click('#pause-button');before=page.evaluate('[__bey.match.time,__bey.match.blades[0].spin]');page.click('#pause-help');page.click('#lesson-next');assert page.evaluate('[__bey.match.time,__bey.match.blades[0].spin]')==before
 page.keyboard.press('Escape');page.wait_for_function('([t])=>!__bey.paused&&__bey.match.time>t',arg=before)
 # Trying a move leaves the battle and comes back to it, paused.
 page.click('#help-button');page.click('[data-lesson="2"]');before=page.evaluate('(()=>{window.__real=__bey.match;return __bey.match.time;})()');page.click('#help-practice')
 assert page.evaluate("[__bey.session.mode,__bey.match===window.__real]")==['practice',False]
 assert coached(page)==['dash'];page.screenshot(path=str(OUT/'practice-done.png'));assert page.locator('#coach-next').inner_text().lower()=='next: guard'
 page.click('#coach-leave');assert page.locator('#pause-dialog').is_visible()
 assert page.evaluate('[__bey.match===window.__real,__bey.match.time,__bey.session.mode]')==[True,before,'duel'];page.click('#resume-button')
 page.click('#pause-button');before=page.evaluate('__bey.match.time');page.wait_for_timeout(200);assert page.evaluate('__bey.match.time')==before
 page.click('#resume-button');page.evaluate("window.dispatchEvent(new Event('blur'))");assert page.evaluate('__bey.paused');page.click('#resume-button')
 page.evaluate("document.getElementById('scene').dispatchEvent(new PointerEvent('pointercancel',{pointerId:1}))");assert page.evaluate('__bey.match.blades[0].steer') is None
 finish(page,0);assert page.evaluate('__bey.session.score')==[1,0]
 page.click('#result-next');launch(page);finish(page,0);assert page.evaluate('__bey.session.score')==[2,0]
 assert page.locator('#result-title').text_content()=='Duel won!'
 page.click('#result-next');assert page.evaluate('__bey.session.score')==[0,0]
 print('Model cache',flush=True)
 # All models build, thumbnails and GPU model cache remain bounded.
 page.evaluate("__bey.setup('duel')");page.evaluate('for(let i=0;i<34;i++)__bey.display.snapshot(i)')
 render=page.evaluate('__bey.display.stats()');assert render['models']<=8
 # Ditto matches need a separate scene object for each fighter.
 page.click('#start-match')
 separate=page.evaluate("""()=>{const match=__bey.match,id=match.blades[0].id;match.blades[1].id=id;__bey.display.battle(match);const [player,rival]=__bey.display.fighters;const ok=player.model!==rival.model&&player.model.parent===player.root&&rival.model.parent===rival.root;__bey.display.select(id);return ok;}""")
 assert separate,'Identical blades must render independently for both fighters'
 page.evaluate("__bey.setup('duel')")
 print('Nothing new mid-fight',flush=True)
 # Building a shader or uploading a shape takes several frames, so all of it is done before the fight: entrance, both specials, guard, dash and a burst add nothing.
 smooth=browser.new_page(viewport={'width':260,'height':420});observe(smooth);smooth.add_init_script("localStorage.setItem('beybattleLeague',JSON.stringify({player:31,trained:true,league:%s}))"%json.dumps(ALL_WON))
 # It counts what is built, so the drawing itself is left out: done in software, a hundred full-quality frames would hold up everything after them.
 smooth.add_init_script("for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[n]=()=>{}")
 for tier in (1,2):
  load(smooth,f'beybattle.html?quality={tier}')
  held=smooth.evaluate('''()=>{window.requestAnimationFrame=()=>0;__bey.stage({player:31,rival:19});const d=__bey.display,m=__bey.match,held={},count=()=>{const i=d.renderer.info;return [i.programs.length,i.memory.geometries,i.memory.textures];};
   const draw=(name,n,dt=1/20)=>{for(let k=0;k<n;k++){if(m.state==='playing')for(let s=0;s<6;s++)m.step();for(const e of m.events.splice(0))d.event(e);d.render(dt,1,dt);}held[name]=count();};
   draw('first',2);d.intro();draw('entrance',14,.5);d.launchPose();m.launch(0,1);m.launch(1,1);d.rip();draw('launch',12);
   for(const i of [0,1]){for(const b of m.blades)b.spin=90;m.blades[i].energy=100;m.special(i);draw('special '+i,14,.1);}
   m.guard(0);m.dash(1);draw('guard and dash',6);d.event({type:'lock',x:0,z:0});d.event({type:'lock-end',winner:0,x:0,z:0});draw('clash',3);d.event({type:'finish',winner:0,loser:1,kind:'burst'});draw('burst',4);return held;}''')
  assert len({tuple(n) for n in held.values()})==1,(tier,'made ready before the fight',held)
 # The view from above, for two players on one screen, may not need anything more either.
 smooth.evaluate("()=>{__bey.stage({player:31,rival:19});__bey.display.players({even:true,above:true});__bey.display.battle(__bey.match);}");assert smooth.evaluate('''()=>{const d=__bey.display,m=__bey.match,count=()=>{const i=d.renderer.info;return [i.programs.length,i.memory.geometries,i.memory.textures].join();},seen=new Set();
  const draw=(n,dt=1/20)=>{for(let k=0;k<n;k++){if(m.state==='playing')for(let s=0;s<6;s++)m.step();for(const e of m.events.splice(0))d.event(e);d.render(dt,1,dt);}seen.add(count());};
  draw(2);m.launch(0,1);d.rip();draw(12);for(const i of [0,1]){m.lock=null;for(const b of m.blades)b.spin=90;m.blades[i].energy=100;m.special(i);draw(14,.1);}return seen.size}''')==1,'made ready before a shared fight'
 smooth.close()
 print('Entrance scene',flush=True)
 # Phases run on a clock that a slow screenshot can outlast, so hold each one until it has been checked.
 page.evaluate('()=>{const e=__bey.entrance;window.__onPhase=e.onPhase;e.onPhase=p=>{window.__onPhase(p);e.left=Infinity}}')
 page.click('#start-match');assert page.evaluate('__bey.entrance.playing');assert page.locator('#skip-intro').is_visible()
 assert not page.locator('#launch-panel').is_visible() and not page.locator('#dash-button').is_visible(),'the entrance owns the screen'
 for phase in ['fly','player','rival','versus','count']:
  page.wait_for_function('(p)=>document.getElementById("entrance").dataset.phase===p',arg=phase)
  if phase=='player':assert page.locator('.entrance-blader.player strong').inner_text().upper()==page.evaluate('__bey.match.blades[0].cfg.name')
  if phase=='rival':assert page.locator('.entrance-blader.rival strong').inner_text().upper()==page.evaluate('__bey.match.blades[1].cfg.name')
  page.screenshot(path=str(OUT/f'entrance-{phase}.png'))
  if phase!='count':page.evaluate('__bey.entrance.left=0')
 page.evaluate('()=>{__bey.entrance.onPhase=window.__onPhase;__bey.entrance.left=0}')
 page.wait_for_function('!__bey.entrance.playing')
 assert page.locator('#launch-panel').is_visible() and page.evaluate('__bey.match.state')=='ready','nothing starts until the player launches'
 page.screenshot(path=str(OUT/'launch-ready.png'))
 launch(page);finish(page,1);page.click('#result-next')
 assert page.locator('#entrance').get_attribute('data-kind')=='round','later rounds use the short title'
 page.wait_for_function('!__bey.entrance.playing')
 print('Spin clash and flick dash',flush=True)
 launch(page)
 # The sign comes up when a clash is charged, and goes while a special plays.
 page.evaluate('()=>{const m=__bey.match;m.lockCD=99;m.contact=1;}');page.wait_for_selector('#clash-ready',state='hidden');page.evaluate('()=>{const m=__bey.match,go=m.collide.bind(m);m.lockCD=0;window.__go=go;m.collide=()=>{};}');page.wait_for_selector('#clash-ready:visible');page.screenshot(path=str(OUT/'spin-clash-sign.png'))
 page.evaluate("()=>{const b=__bey.match.blades[1];b.specialType='guard';b.specialTime=99;}");page.wait_for_selector('#clash-ready',state='hidden');page.evaluate('()=>{__bey.match.blades[1].specialTime=0;delete __bey.match.collide;}')
 page.evaluate('''()=>{const m=__bey.match,[a,b]=m.blades;m.time=6;m.lockCD=0;b.decision=99;for(const x of [a,b])Object.assign(x,{guard:0,z:0,vz:0,specialTime:0,counterRush:0});Object.assign(a,{x:-.7,vx:7});Object.assign(b,{x:.7,vx:-7});}''')
 page.wait_for_function('!!__bey.match.lock');assert page.locator('#clash-button').is_visible()
 # Hold the clash early, then on the beat. The button says wait, then tap; one tap is all there is, by button, battle key or arena.
 page.evaluate('''()=>{const l=__bey.match.lock;l.plan=[99,99];let clock=.8;Object.defineProperty(l,'t',{get:()=>2-clock,set(){},configurable:true});window.at=n=>{clock=n;};window.again=()=>{l.marks=[-1,-1];};}''')
 page.wait_for_function("document.getElementById('clash-word').textContent==='WAIT…'&&!document.querySelector('#clash-ring .zone').classList.contains('hot')");page.screenshot(path=str(OUT/'spin-clash-wait.png'))
 page.evaluate('at(1.5)');page.wait_for_function("document.getElementById('clash-word').textContent==='TAP!'&&!document.getElementById('clash-ring').hidden&&document.querySelector('#clash-ring .zone').classList.contains('hot')");page.screenshot(path=str(OUT/'spin-clash.png'))
 marks='__bey.match.lock.marks';taps=[]
 for tap in (lambda:page.keyboard.press('q'),lambda:page.locator('#scene').click(position={'x':300,'y':300}),lambda:page.click('#clash-button')):
  page.evaluate('again()');tap();taps.append(page.evaluate(marks))
 assert all(m[0]>0 and m[1]==-1 for m in taps),('button, keys and arena taps all count',taps)
 page.evaluate('at(1.8)');page.keyboard.press('Space');assert page.evaluate(marks)==taps[-1],'one tap a clash'
 page.wait_for_function("['GOOD','PERFECT!'].includes(document.getElementById('clash-you-mark').textContent)&&!document.querySelector('#clash-ring .tapped.you').hidden&&document.querySelector('#clash-ring .tapped.foe').hidden");page.screenshot(path=str(OUT/'spin-clash-tapped.png'))
 spin=page.evaluate('__bey.match.blades[1].spin')
 page.evaluate('()=>Object.defineProperty(__bey.match.lock,"t",{value:.01,writable:true,configurable:true})');page.wait_for_function('!__bey.match.lock');assert page.locator('#clash-panel').is_hidden()
 assert page.evaluate('__bey.match.blades[1].spin')<spin-4 and page.evaluate('__bey.match.blades[0].stats.locks')==1
 # Above the rival the button and the hint say so; the dash that starts there lands as a downhill hit.
 page.evaluate('''()=>{const m=__bey.match,[a,b]=m.blades;m.lockCD=99;b.decision=99;window.__still=setInterval(()=>{Object.assign(a,{x:-3.4,z:2,vx:0,vz:0,dashCD:0});Object.assign(b,{x:.8,z:-.4,vx:0,vz:0,guard:0,warning:0});},4);}''')
 page.wait_for_function("document.getElementById('dash-status').textContent==='Downhill!'&&document.getElementById('dash-button').classList.contains('high')");page.wait_for_timeout(200);page.screenshot(path=str(OUT/'high-ground.png'))
 # Both blades are held until the button goes down: let go any earlier and, on a slow machine, they drift apart and the dash misses.
 page.evaluate("()=>{__bey.match.blades[1].spin=90;document.getElementById('dash-button').addEventListener('pointerdown',()=>clearInterval(__still),{once:true,capture:true});}");page.click('#dash-button');page.wait_for_function('__bey.match.blades[0].stats.downhills===1')
 page.evaluate('__bey.match.blades[0].dashCD=0');count=page.evaluate('__bey.match.blades[0].stats.dashes')
 box=page.locator('#scene').bounding_box();across=(box['x']+500,box['y']+400,box['x']+640,box['y']+400);dashes='__bey.match.blades[0].stats.dashes'
 flick(page,*across,stall=450,late=True);assert page.evaluate(dashes)==count,'a slow drag is no flick'
 flick(page,*across);assert page.evaluate(dashes)==count+1,'a flick dashes'
 page.evaluate('__bey.match.lock=null;__bey.match.blades[0].dashCD=0');flick(page,*across,stall=450);assert page.evaluate(dashes)==count+2,'a slow frame does not lose a flick'
 page.evaluate('''()=>{const m=__bey.match,b=m.blades[1],r=m.radius-.7;m.time=8;Object.assign(b,{x:0,z:r,vx:0,vz:9,spin:15,thrown:.6,guard:0,decision:99});m.step();}''')
 page.wait_for_function('__bey.match.state==="over"');assert page.evaluate('__bey.match.reason')=='Over finish';assert 'OVER FINISH' in page.locator('#battle-announcement').inner_text().upper()
 screen(page,'result');page.screenshot(path=str(OUT/'result-winner.png'))
 page.click('#settings-button');page.uncheck('#intro-setting');page.locator('#settings-dialog .dialog-close').click()
 page.click('#result-next')
 assert not page.evaluate('__bey.entrance.playing'),'entrance scenes can be turned off';assert page.locator('#launch-panel').is_visible()
 page.click('#settings-button');page.check('#intro-setting');page.locator('#settings-dialog .dialog-close').click()
 page.evaluate("__bey.setup('duel')")
 print('Championship',flush=True)
 page.locator('#setup-screen .back-home').click();page.click('#play-championship');assert not page.locator('#change-rival').is_visible();first=page.locator('#rival-name').text_content();page.click('#start-match')
 assert page.evaluate('__bey.roster[__bey.session.rivals[0]].name')==first and page.evaluate('new Set([__bey.selected,...__bey.session.rivals]).size')==4,'the first rival is the one that was shown'
 assert page.locator('.bracket-rival .bey-card').count()==3
 # Each stage says how hard it is, and is played at that level: the first two one step under the final.
 levels=[t.strip().lower() for t in page.locator('.bracket-rival .level-tag').all_inner_texts()];picked=page.evaluate('__bey.session.difficulty')
 for stage in range(3):
  page.click('#bracket-next');assert page.evaluate('__bey.session.stage')==stage;assert page.evaluate('__bey.match.difficulty')==levels[stage],(levels,picked)
  if stage==0:
   for loss in range(2):
    launch(page);finish(page,1);page.click('#result-next')
   assert page.evaluate('__bey.session.stage')==0 and page.evaluate('__bey.session.score')==[0,0]
  for rnd in range(2):
   launch(page);finish(page,0)
   if rnd==0:page.click('#result-next')
  if stage<2:page.click('#result-next');screen(page,'bracket')
 assert page.locator('#result-title').text_content()=='Champion!'
 assert page.evaluate("JSON.parse(localStorage.getItem('beybattleLeague')).trophies")==1
 page.locator('#result-screen .back-home').click()
 print('Phone and fallback',flush=True)
 # Phone touch and responsive layouts.
 phone=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
 mobile=phone.new_page();observe(mobile);load(mobile);mobile.screenshot(path=str(OUT/'mobile-home.png'))
 assert 0<=mobile.evaluate('__bey.display.hero.position.y')<1.3,'a slow first frame must not run time backwards'
 mobile.tap('#play-duel');mobile.screenshot(path=str(OUT/'mobile-setup.png'));mobile.tap('#start-match');mobile.tap('#first-skip');mobile.tap('#skip-intro');mobile.tap('#auto-launch');mobile.tap('#dash-button')
 assert mobile.evaluate('__bey.match.blades[0].stats.dashes')==1
 # A spin clash swaps the action bar for the clash panel (tested above), so hold one off while measuring.
 mobile.evaluate('()=>{const m=__bey.match;m.lock=null;m.lockCD=Infinity;document.body.classList.remove("clashing");document.getElementById("clash-panel").hidden=true}')
 for w,h in [(390,844),(320,568),(844,390),(768,1024)]:
  mobile.set_viewport_size({'width':w,'height':h});mobile.wait_for_timeout(100)
  assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth'),str((w,h))+' overflow'
  for selector in ['#dash-button','#guard-button','#special-button']:
   box=mobile.locator(selector).bounding_box();assert box['height']>=44 and box['width']>=44;assert box['y']+box['height']<=h+1
  mobile.screenshot(path=str(OUT/f'battle-{w}x{h}.png'))
 mobile.tap('#pause-button');mobile.tap('#resume-button')
 # Software compatibility path remains fully playable.
 compat=browser.new_page(viewport={'width':390,'height':844});observe(compat)
 compat.add_init_script("const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:original.call(this,type,...args)}")
 load(compat);compat.click('#play-duel');compat.click('#start-match');compat.click('#first-skip');launch(compat);compat.click('#dash-button');assert compat.evaluate('__bey.match.blades[0].stats.dashes')==1
 compat.screenshot(path=str(OUT/'compatibility.png'))
 compat.goto(BASE+'/how-to-play.html');compat.click('#dash a.move-try');compat.wait_for_function("window.__bey&&__bey.screen==='battle'");assert coached(compat)==['dash'],'the coach works without 3D too'
 # New tier run persists its first unlock; existing modes remain playable.
 print('League progression',flush=True)
 page.evaluate("()=>{const saved=JSON.parse(localStorage.getItem('beybattleLeague'));saved.trained=false;saved.league=null;localStorage.setItem('beybattleLeague',JSON.stringify(saved));}")
 load(page);page.click('#play-league');assert page.locator('[data-tier]:not([disabled])').count()==1
 page.screenshot(path=str(OUT/'league-map.png'));page.click('[data-tier="0"]');page.click('#start-match')
 # Trying the moves first leads straight into the battle that was started.
 page.click('#first-try');assert page.evaluate('[__bey.session.mode,document.getElementById("coach-progress").children.length]')==['practice',7]
 page.click('#leave-practice');page.wait_for_function("__bey.session?.mode==='league'&&__bey.screen==='battle'")
 skip_intro(page);assert page.locator('#battle-objective').is_visible(),'the goal shows as soon as the entrance ends'
 for rnd in range(2):
  launch(page);finish(page,0)
  if rnd==0:page.click('#result-next')
 assert page.locator('#result-title').text_content()=='Novice conquered!'
 assert page.evaluate('__bey.league.medals[0]')>=1
 # The win brings its blade, one tap makes it yours, and it is still there after a reload. Winning again brings nothing new.
 assert page.locator('#unlock-dialog').is_visible() and page.locator('#unlock-cards .blade-card').count()==1;page.screenshot(path=str(OUT/'new-blade.png'))
 page.click('#unlock-cards [data-id="4"]');page.click('#unlock-done');page.click('#result-next');assert page.evaluate('[__bey.screen,__bey.selected]')==['setup',4] and not page.locator('#blade-grid [data-id="4"].locked').count()
 page.locator('#setup-screen .back-home').click();page.click('#play-league');page.click('[data-tier="0"]');page.click('#start-match')
 for rnd in range(2):
  launch(page);finish(page,0)
  if rnd==0:page.click('#result-next')
 assert page.evaluate('__bey.league.medals[0]')>=1 and not page.locator('#unlock-dialog').is_visible()
 page.reload();page.wait_for_function('window.__bey');assert page.evaluate('__bey.selected')==4;page.click('#play-league');assert page.locator('[data-tier]:not([disabled])').count()==2
 # A league rival shows its tier on the way in.
 page.click('[data-tier="1"]');assert page.locator('#setup-mode').inner_text()=='APPRENTICE TIER' and 'TIER' in page.locator('#rival-tier').inner_text().upper()
 # Climber has its own real-input route suite in climber_check.py.
 climber={'suite':'tests/climber_check.py','stages':10}
 for path in ['index.html','how-to-play.html','foam-rush.html','beyblade-climber.html']:
  load(mobile,path);assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth');mobile.screenshot(path=str(OUT/(path+'.png')))
 return ['nothing built or uploaded mid-fight','first battle offer','help and practice return to the same battle','entrance scene/skip/short rounds/off switch','spin clash on the beat by button, keys and arena taps','high ground','flick dash','over finish','optional blade details','roster/search','keyboard actions','pause/blur','round/duel/rematch','championship/trophy','touch controls','four viewport sizes','WebGL fallback','nine-tier progression/persistence','blades won in the league','Climber responsive navigation'],{'renderer':render,'climber':climber}
run('tests/browser_check.py',body)
