"""UI regression: Python Playwright + Chromium; serve repository on port 8000."""
import json, os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8000')
OUT=Path(os.environ.get('QA_OUTPUT','/tmp/pattern-league-qa'));OUT.mkdir(parents=True,exist_ok=True)
errors=[];bad=[]
def observe(page):
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
def load(page,path='beybattle.html'):
 page.goto(BASE+'/'+path)
 if path=='beybattle.html':page.wait_for_function('window.__bey')
def screen(page,name):page.wait_for_function('(name)=>__bey.screen===name',arg=name)
def finish(page,winner):
 page.evaluate('(winner)=>{const m=__bey.match;m.blades[1-winner].spin=0;m.step();}',winner)
 screen(page,'result')
def skip_intro(page):
 # Every fresh rival gets an entrance scene; players can always skip it. Done in
 # one step, because a later round's short title may end by itself.
 page.evaluate("()=>{const b=document.getElementById('skip-intro');if(b?.offsetParent)b.click();}")
def launch(page):
 skip_intro(page);page.click('#auto-launch');page.wait_for_function('__bey.match.state==="playing"')
# --- lessons and guided practice
PHASE="document.getElementById('battle-screen').dataset.phase"
CLIP="document.getElementById('lesson-clip').dataset.state"
SIZES=[(390,844),(844,390),(390,664),(844,340),(412,915),(915,412),(320,568),(820,1180),(1180,820),(744,1133),(1133,744),(1024,1366),(1366,1024)]
def pointed(page,selector):
 """The hand touches the real control, the spotlight frames it, and the words stay clear of it."""
 page.wait_for_function('''(sel)=>{const r=e=>e.getBoundingClientRect(),q=id=>document.getElementById(id),b=r(document.querySelector(sel)),h=r(q('coach-hand')),s=r(q('coach-spot')),t=r(q('coach-title'));
  return !q('coach-hand').hidden&&b.width>=44&&b.height>=44&&b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&h.x>=b.x&&h.x<=b.right&&h.y>=b.y&&h.y<=b.bottom&&s.x<=b.x&&s.right>=b.right&&s.y<=b.y&&s.bottom>=b.bottom&&(!t.width||t.x>=0&&t.right<=innerWidth&&t.top>=0&&t.bottom<=b.top);}''',arg=selector,timeout=8000)
def coached(page,tap=False):
 """Do what the coach asks, on the real controls, until practice ends. Returns the moves done."""
 buttons={'dash':'#dash-button','guard':'#guard-button','counter':'#dash-button','special':'#special-button','gate':'#dash-button'}
 press=page.tap if tap else page.click;moves=[]
 for _ in range(60):
  page.wait_for_function(f"__bey.screen!=='battle'||['ask','done'].includes({PHASE})",timeout=40000)
  where,phase,move=page.evaluate(f"[__bey.screen,{PHASE},document.getElementById('battle-screen').dataset.move]")
  if where!='battle' or phase=='done':return moves
  if move not in moves:moves.append(move)
  if move=='launch':
   pointed(page,'#launch-button');page.evaluate("new Promise(done=>{const f=()=>{if(Math.abs(parseFloat(document.getElementById('launch-marker').style.left)-49)>7)return requestAnimationFrame(f);document.getElementById('launch-button').click();done();};f();})")   # in the page, so a slow machine still stops it in the blue
  elif move in buttons:
   pointed(page,buttons[move]);wrong='#guard-button' if move=='dash' else None
   if wrong:page.evaluate("s=>document.querySelector(s).click()",wrong);assert page.evaluate('__bey.match.blades[0].guard')==0,'only the move being taught answers'
   press(buttons[move])
  elif move=='clash':
   pointed(page,'#clash-button')
   for i in range(8):page.evaluate("document.getElementById('clash-button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))")
  elif move=='steer':
   x,y=page.evaluate("(()=>{const r=document.getElementById('coach-dot').getBoundingClientRect();return [r.x,r.y];})()");page.mouse.move(x,y);page.mouse.down()
  elif move=='flick':
   page.mouse.up();page.evaluate('''()=>{const s=document.getElementById('scene'),r=s.getBoundingClientRect(),[a,b]=__bey.match.blades.map(b=>__bey.display.project(b.x,b.z,.1)),at=(t,p)=>s.dispatchEvent(new PointerEvent(t,{pointerId:1,button:0,clientX:r.x+p.x,clientY:r.y+p.y,bubbles:true}));const c=s.setPointerCapture;s.setPointerCapture=()=>{};at('pointerdown',a);at('pointermove',b);at('pointerup',b);s.setPointerCapture=c;}''')
  page.wait_for_function(f"([m,p])=>__bey.screen!=='battle'||{PHASE}!=='ask'||document.getElementById('battle-screen').dataset.move!==m",arg=[move,phase],timeout=20000)
 raise AssertionError(('practice never ended',moves))
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1440,'height':1000});observe(page);load(page)
 page.screenshot(path=str(OUT/'desktop-home.png'))
 print('Visual learning',flush=True)
 page.click('#learn-button')
 assert page.locator('#help-dialog').is_visible()
 lessons=['How to win','Launch','Dash','Guard','Counter','Special','Spin clash','Knock-out','Steer']
 assert page.locator('[data-lesson]').count()==len(lessons)
 for i,name in enumerate(lessons):
  page.locator(f'[data-lesson="{i}"]').focus();page.keyboard.press('Enter')
  assert page.locator('[data-lesson][aria-pressed="true"]').get_attribute('data-lesson')==str(i)
  assert page.locator('#lesson-count').inner_text()==f'{i+1} / {len(lessons)}'
  assert page.locator('#lesson-title').inner_text().lower()==name.lower()
  assert 0<len(page.locator('#lesson-copy').inner_text().split())<=7,'a lesson is a few words'
  assert len(page.locator('#lesson-clip .clip-poster').get_attribute('alt'))>60,'every clip has a text alternative'
  # The clip is real video: it loads, moves, and is the only one held in memory.
  page.wait_for_function(f"{CLIP}==='playing'&&document.querySelector('#lesson-clip video').currentTime>0",timeout=20000)
  assert page.evaluate("[document.querySelectorAll('video').length,...['muted','loop','playsInline'].map(k=>document.querySelector('#lesson-clip video')[k])]")==[1,True,True,True]
  assert page.locator('#lesson-clip source').first.get_attribute('src').split('?')[0].endswith('.mp4'),'Safari picks the first source it can play'
 page.click('#lesson-next');assert page.locator('#lesson-count').inner_text()=='1 / 9'
 page.keyboard.press('ArrowLeft');assert page.locator('#lesson-count').inner_text()=='9 / 9'
 page.keyboard.press('ArrowRight');page.wait_for_function(f"{CLIP}==='playing'")
 page.click('#lesson-clip .clip-toggle');assert page.evaluate(f"[{CLIP},document.querySelector('#lesson-clip video').paused]")==['paused',True]
 page.click('#lesson-clip .clip-replay');page.wait_for_function(f"{CLIP}==='playing'&&document.querySelector('#lesson-clip video').currentTime<2")
 page.keyboard.press('Escape');assert not page.locator('#help-dialog').is_visible()
 page.wait_for_function("!document.querySelector('video')")   # a closed dialog holds no video
 assert page.locator('#learn-button').evaluate('(el)=>el===document.activeElement')
 # Reduced motion, from the system or from either saved setting, teaches with three numbered pictures.
 def pictures():
  page.wait_for_function(f"{CLIP}==='steps'&&document.querySelector('.clip-steps img').naturalWidth>0")
  assert page.locator('video').count()==0,'still pictures never load a video'
  assert page.locator('#lesson-clip .clip-steps li').evaluate_all("(all)=>all.map(li=>li.firstChild.textContent+(li.lastChild.textContent.length>2))")==['1true','2true','3true']
 page.emulate_media(reduced_motion='reduce');page.click('#learn-button');page.click('[data-lesson="3"]');pictures()
 page.click('#lesson-clip .clip-toggle');page.wait_for_function(f"{CLIP}==='playing'");page.keyboard.press('Escape')   # still there for anyone who asks
 page.emulate_media(reduced_motion='no-preference')
 for setting in ['motion-setting','quality-setting']:
  page.click('#settings-button');page.locator('#'+setting).check();page.locator('#settings-dialog .dialog-close').click()
  page.click('#help-button');page.click('[data-lesson="5"]');pictures();page.screenshot(path=str(OUT/f'lesson-still-{setting}.png'))
  page.keyboard.press('Escape');page.click('#settings-button');page.locator('#'+setting).uncheck();page.locator('#settings-dialog .dialog-close').click()
 # Low Power Mode refuses autoplay: the poster stays, with one big button.
 picky=browser.new_page(viewport={'width':390,'height':844});observe(picky)
 picky.add_init_script("const play=HTMLMediaElement.prototype.play;let touched=false;addEventListener('click',e=>{if(e.target.closest('.clip-toggle'))touched=true;},true);HTMLMediaElement.prototype.play=function(){return touched?play.call(this):Promise.reject(new DOMException('no','NotAllowedError'));}")
 load(picky,'beybattle.html#learn-guard');assert picky.locator('#lesson-title').inner_text().lower()=='guard','deep links open a lesson'
 picky.wait_for_function(f"{CLIP}==='blocked'&&document.querySelector('.clip-poster').naturalWidth>0")
 box=picky.locator('#lesson-clip .clip-toggle').bounding_box();assert box['width']>=80;picky.click('#lesson-clip .clip-toggle');picky.wait_for_function(f"{CLIP}==='playing'")
 # A clip that cannot load leaves the pictures.
 picky.route('**/assets/lessons/*.mp4*',lambda route:route.abort());picky.route('**/assets/lessons/*.webm*',lambda route:route.abort())
 picky.click('#lesson-next');picky.wait_for_function(f"{CLIP}==='steps'");picky.context.close()
 print('Roster and duel flow',flush=True)
 page.click('#play-duel');assert page.locator('.blade-card').count()==4
 assert not page.locator('#special-desc').is_visible()
 page.locator('.blade-details summary').click();assert page.locator('#special-desc').is_visible()
 page.locator('.blade-details summary').click()
 page.click('[data-filter="all"]');assert page.locator('.blade-card').count()==33
 page.fill('#blade-search','not a blade');assert page.locator('#empty-search').is_visible()
 page.fill('#blade-search','the pattern');assert page.locator('.blade-card').count()==1
 page.click('.blade-card');assert page.locator('#blade-name').inner_text()=='THE PATTERN'
 page.fill('#blade-search','');page.locator('#match-settings summary').click()
 assert page.locator('[data-arena]').count()==6
 page.click('[data-arena="rail"]');page.click('[data-difficulty="expert"]')
 # A new player's first battle offers the lessons once, and one tap skips them for good.
 page.click('#start-match');assert page.locator('#first-dialog').is_visible() and page.evaluate('__bey.screen')=='setup'
 page.wait_for_function("document.getElementById('first-clip').dataset.state==='playing'");page.screenshot(path=str(OUT/'first-battle.png'))
 page.click('#first-skip');assert page.evaluate("JSON.parse(localStorage.getItem('beybattleLeague')).trained")
 launch(page)
 assert page.evaluate('__bey.match.arena')=='rail'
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
 page.evaluate("__bey.setup('duel')");page.evaluate('for(let i=0;i<33;i++)__bey.display.snapshot(i)')
 render=page.evaluate('__bey.display.stats()');assert render['models']<=8
 # Ditto matches need a separate scene object for each fighter.
 page.click('#start-match')
 separate=page.evaluate("""()=>{const match=__bey.match,id=match.blades[0].id;match.blades[1].id=id;__bey.display.battle(match);const [player,rival]=__bey.display.fighters;const ok=player.model!==rival.model&&player.model.parent===player.root&&rival.model.parent===rival.root;__bey.display.select(id);return ok;}""")
 assert separate,'Identical blades must render independently for both fighters'
 page.evaluate("__bey.setup('duel')")
 print('Entrance scene',flush=True)
 # Phases run on a clock that a slow screenshot can outlast, so hold each one until it has been checked.
 page.evaluate('()=>{const e=__bey.entrance;window.__onPhase=e.onPhase;e.onPhase=p=>{window.__onPhase(p);e.left=Infinity}}')
 page.click('#start-match');assert page.evaluate('__bey.entrance.playing');assert page.locator('#skip-intro').is_visible()
 assert not page.locator('#launch-panel').is_visible() and not page.locator('#dash-button').is_visible(),'the entrance owns the screen'
 for phase in ['fly','player','rival','versus','count']:
  page.wait_for_function('(p)=>document.getElementById("entrance").dataset.phase===p',arg=phase,timeout=20000)
  if phase=='player':assert page.locator('.entrance-blader.player strong').inner_text().upper()==page.evaluate('__bey.match.blades[0].cfg.name')
  if phase=='rival':assert page.locator('.entrance-blader.rival strong').inner_text().upper()==page.evaluate('__bey.match.blades[1].cfg.name')
  page.screenshot(path=str(OUT/f'entrance-{phase}.png'))
  if phase!='count':page.evaluate('__bey.entrance.left=0')
 page.evaluate('()=>{__bey.entrance.onPhase=window.__onPhase;__bey.entrance.left=0}')
 page.wait_for_function('!__bey.entrance.playing',timeout=20000)
 assert page.locator('#launch-panel').is_visible() and page.evaluate('__bey.match.state')=='ready','nothing starts until the player launches'
 page.screenshot(path=str(OUT/'launch-ready.png'))
 launch(page);finish(page,1);page.click('#result-next')
 assert page.locator('#entrance').get_attribute('data-kind')=='round','later rounds use the short title'
 page.wait_for_function('!__bey.entrance.playing',timeout=20000)
 print('Spin clash and flick dash',flush=True)
 launch(page)
 page.evaluate('''()=>{const m=__bey.match,[a,b]=m.blades;m.time=6;m.lockCD=0;b.decision=99;for(const x of [a,b])Object.assign(x,{guard:0,z:0,vz:0,specialTime:0,counterRush:0});Object.assign(a,{x:-.7,vx:7});Object.assign(b,{x:.7,vx:-7});}''')
 page.wait_for_function('!!__bey.match.lock');assert page.locator('#clash-button').is_visible()
 page.evaluate('__bey.match.lock.t=1000;__bey.match.lock.next[1]=1e9')
 before=page.evaluate('__bey.match.lock.push[0]');page.click('#clash-button');page.keyboard.press('Space');page.keyboard.press('q');page.locator('#scene').click(position={'x':300,'y':300})
 assert page.evaluate('__bey.match.lock.push[0]')==before+4,'button, keys and arena taps all count once'
 page.screenshot(path=str(OUT/'spin-clash.png'));spin=page.evaluate('__bey.match.blades[1].spin')
 page.evaluate('__bey.match.lock.t=.01');page.wait_for_function('!__bey.match.lock');assert page.locator('#clash-panel').is_hidden()
 assert page.evaluate('__bey.match.blades[1].spin')<spin-5 and page.evaluate('__bey.match.blades[0].stats.locks')==1
 page.evaluate('__bey.match.blades[0].dashCD=0');count=page.evaluate('__bey.match.blades[0].stats.dashes')
 page.evaluate('''()=>{const s=document.getElementById('scene'),r=s.getBoundingClientRect(),at=(t,x,y)=>s.dispatchEvent(new PointerEvent(t,{pointerId:1,button:0,clientX:r.x+x,clientY:r.y+y,bubbles:true}));const c=s.setPointerCapture;s.setPointerCapture=()=>{};at('pointerdown',500,400);at('pointermove',640,400);at('pointerup',640,400);s.setPointerCapture=c;}''')
 assert page.evaluate('__bey.match.blades[0].stats.dashes')==count+1,'a flick dashes'
 page.evaluate('''()=>{const m=__bey.match,b=m.blades[1],r=m.radius-.7;m.time=8;Object.assign(b,{x:0,z:r,vx:0,vz:9,spin:15,thrown:.6,guard:0,decision:99});m.step();}''')
 page.wait_for_function('__bey.match.state==="over"');assert page.evaluate('__bey.match.reason')=='Over finish';assert 'OVER FINISH' in page.locator('#battle-announcement').inner_text().upper()
 screen(page,'result');page.screenshot(path=str(OUT/'result-winner.png'))
 page.click('#settings-button');page.uncheck('#intro-setting');page.locator('#settings-dialog .dialog-close').click()
 page.click('#result-next')
 assert not page.evaluate('__bey.entrance.playing'),'entrance scenes can be turned off';assert page.locator('#launch-panel').is_visible()
 page.click('#settings-button');page.check('#intro-setting');page.locator('#settings-dialog .dialog-close').click()
 page.evaluate("__bey.setup('duel')")
 print('Championship',flush=True)
 page.locator('#setup-screen .back-home').click();page.click('#play-championship');page.click('#start-match')
 assert page.locator('.bracket-rival').count()==3
 for stage in range(3):
  page.click('#bracket-next');assert page.evaluate('__bey.session.stage')==stage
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
 print('Practice',flush=True)
 # Every move, performed on the real buttons when the coach asks. Practice cannot be lost.
 page.locator('#result-screen .back-home').click();page.click('#play-practice');page.click('#start-match')
 assert page.locator('#coach-progress li').count()==7 and page.locator('#launch-panel').is_visible()
 page.evaluate("()=>{const b=__bey.match.blades[0];window.__floor=100;setInterval(()=>{const m=__bey.match;if(m?.practice)window.__floor=Math.min(window.__floor,m.blades[0].spin);},50);}")
 assert coached(page)==['launch','dash','guard','counter','special','clash','gate']
 screen(page,'result');stats=page.evaluate('__bey.match.blades[0].stats')
 assert stats['perfects']>=1 and stats['counters']>=1 and stats['specials']==1 and stats['locks']==1 and page.evaluate('__bey.match.reason')=='Over finish',stats
 assert page.evaluate('window.__floor')>0
 assert page.locator('#result-eyebrow').inner_text()=='PRACTICE COMPLETE'
 # Steering is its own lesson, reached by link. Skipping and leaving always work.
 page.click('#result-screen .back-home');page.goto(BASE+'/beybattle.html#try-steer');page.wait_for_function("window.__bey&&__bey.screen==='battle'");assert coached(page)==['steer','flick']
 page.click('#coach-again');page.click('#coach-skip');page.wait_for_function("document.getElementById('battle-screen').dataset.move==='flick'");page.click('#leave-practice');screen(page,'home')
 print('Phone and fallback',flush=True)
 # Phone touch and responsive layouts.
 phone=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
 mobile=phone.new_page();observe(mobile);load(mobile);mobile.screenshot(path=str(OUT/'mobile-home.png'))
 assert 0<=mobile.evaluate('__bey.display.hero.position.y')<1.3,'a slow first frame must not run time backwards'
 # The lessons fill a phone and sit comfortably on a tablet, whichever way it is held.
 mobile.tap('#help-button')
 for w,h in SIZES:
  mobile.set_viewport_size({'width':w,'height':h})
  for i in (0,5,8):
   mobile.tap(f'[data-lesson="{i}"]')
   mobile.wait_for_function("document.getElementById('lesson-clip').getAnimations().every(a=>a.playState==='finished')")
   assert mobile.locator('#help-dialog').evaluate('(el)=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight'),f'Help overflow at {w}x{h}'
  clip=mobile.locator('#lesson-clip').bounding_box();assert clip['height']>=h*.42 and clip['width']>=200,('the clip is the star',w,h,clip)
  for control in ['#help-practice','#lesson-prev','#lesson-next','#lesson-clip .clip-toggle','#help-dialog .dialog-close','[data-lesson="8"]']:
   box=mobile.locator(control).bounding_box();assert box['height']>=44 and box['width']>=44 and box['x']>=0 and box['y']>=0 and box['x']+box['width']<=w+1 and box['y']+box['height']<=h+1,(control,w,h,box)
  assert mobile.locator('#lesson-keys').count()==1 and not mobile.locator('#lesson-keys').is_visible(),'no keyboard hints on touch screens'
  mobile.screenshot(path=str(OUT/f'tutorial-{w}x{h}.png'))
 # A swipe turns the page.
 mobile.set_viewport_size({'width':390,'height':844});count=mobile.locator('#lesson-count').inner_text();box=mobile.locator('#lesson-clip').bounding_box();y=box['y']+box['height']/2
 mobile.mouse.move(300,y);mobile.mouse.down();mobile.mouse.move(120,y,steps=4);mobile.mouse.up();assert count=='9 / 9' and mobile.locator('#lesson-count').inner_text()=='1 / 9'
 mobile.locator('#help-dialog .dialog-close').tap()
 # The coach's hand, spotlight and words follow the real controls at every size.
 mobile.goto(BASE+'/beybattle.html#try');mobile.wait_for_function(f"window.__bey&&__bey.screen==='battle'&&{PHASE}==='ask'")
 for w,h in SIZES:mobile.set_viewport_size({'width':w,'height':h});pointed(mobile,'#launch-button');mobile.screenshot(path=str(OUT/f'practice-launch-{w}x{h}.png'))
 mobile.tap('#coach-skip');mobile.wait_for_function(f"document.getElementById('battle-screen').dataset.move==='dash'&&{PHASE}==='ask'",timeout=30000)
 for w,h in SIZES:mobile.set_viewport_size({'width':w,'height':h});pointed(mobile,'#dash-button');mobile.screenshot(path=str(OUT/f'practice-dash-{w}x{h}.png'))
 mobile.set_viewport_size({'width':390,'height':844});mobile.tap('#dash-button');mobile.wait_for_function('__bey.match.blades[0].stats.dashes===1');mobile.tap('#leave-practice');screen(mobile,'home')
 mobile.set_viewport_size({'width':390,'height':844})
 mobile.tap('#play-duel');mobile.screenshot(path=str(OUT/'mobile-setup.png'));mobile.tap('#start-match');mobile.tap('#skip-intro');mobile.tap('#auto-launch');mobile.tap('#dash-button')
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
 page.evaluate("()=>{const saved=JSON.parse(localStorage.getItem('beybattleLeague'));saved.trained=false;localStorage.setItem('beybattleLeague',JSON.stringify(saved));}")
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
 page.reload();page.wait_for_function('window.__bey');page.click('#play-league');assert page.locator('[data-tier]:not([disabled])').count()==2
 # Check restored blade rarity labels and filtering.
 page.click('[data-tier="1"]');page.click('[data-filter="all"]');page.select_option('#tier-filter','GOD');assert page.locator('.blade-card').count()==1
 assert 'GOD' in page.locator('.blade-card').inner_text()
 # Climber has its own real-input route suite in climber_check.py.
 climber={'suite':'tests/climber_check.py','stages':10}
 for path in ['index.html','how-to-play.html','beyblade-climber.html']:
  load(mobile,path);assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth');mobile.screenshot(path=str(OUT/(path+'.png')))
 # The picture guide: posters first, at most two clips decoding, and only those on screen.
 print('Picture guide',flush=True)
 for w,h in [(320,568),(390,844),(844,390),(820,1180),(1180,820),(1440,900)]:
  guide=browser.new_context(viewport={'width':w,'height':h},is_mobile=w<1400,has_touch=w<1400).new_page();observe(guide);guide.goto(BASE+'/how-to-play.html');guide.wait_for_selector('html[data-guide=ready]')
  assert guide.evaluate('document.documentElement.scrollWidth<=innerWidth'),('guide overflow',w)
  assert guide.locator('[data-lesson]').count()==13 and guide.locator('.rules details').evaluate_all('(all)=>all.length>=14&&all.every(d=>!d.open)')
  height=guide.evaluate('document.documentElement.scrollHeight');most=1 if w<700 else 2
  for y in range(0,height,int(h*.8)):
   guide.evaluate('y=>scrollTo(0,y)',y);guide.wait_for_timeout(120);assert guide.locator('video').count()<=most
  assert guide.evaluate("[...document.images].every(i=>i.naturalWidth>0||i.loading==='lazy'&&!i.complete||!i.offsetParent)"),'every picture exists'
  guide.evaluate("document.getElementById('guard').scrollIntoView({block:'center'})");guard=guide.locator('[data-lesson=guard]');guide.wait_for_function("document.querySelector('[data-lesson=guard]').dataset.state==='playing'")
  (guard.click if w>1400 else guard.tap)(position={'x':40,'y':150});assert guard.get_attribute('data-state')=='paused','one tap pauses'
  guide.evaluate('scrollTo(0,0)');guide.wait_for_timeout(150);guide.screenshot(path=str(OUT/f'guide-{w}x{h}.png'))
  if w==390:
   guide.emulate_media(reduced_motion='reduce');guide.reload();guide.wait_for_function("document.querySelector('[data-lesson=goal]')?.dataset.state==='steps'");assert guide.locator('video').count()==0
   assert guide.locator('a.move-try').count()==8 and guide.locator('#counter a.move-try').get_attribute('href')=='beybattle.html#try-counter'
  guide.context.close()
 assert not errors,errors
 assert not bad,bad
 report={'renderer':render,'climber':climber,'javascriptErrors':errors,'failedResources':bad,'checks':['gameplay clips/navigation/pause/replay/swipe','blocked autoplay and missing clips','help and practice return to the same battle','guided practice of every move','coach aligned at 13 screen sizes','picture guide','entrance scene/skip/short rounds/off switch','spin clash by button, keys and arena taps','flick dash','over finish','still pictures for reduced motion/performance','optional blade details','mobile tutorial','roster/search','keyboard actions','pause/blur','round/duel/rematch','championship/trophy','practice real guard','touch controls','four viewport sizes','WebGL fallback','nine-tier progression/persistence','restored rarity filter','Climber responsive navigation']}
 (OUT/'report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report));browser.close()
