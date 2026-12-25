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
 if path.startswith('beybattle.html'):page.wait_for_function('window.__bey')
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
# The devices this game is mostly played on, held both ways, and the shorter space Safari leaves.
TOUCH=[(390,844),(844,390),(390,664),(844,340),(412,915),(915,412),(820,1180),(1180,820),(744,1133),(1133,744),(1024,1366),(1366,1024),(320,568)]
def inside(page,selectors,least,where):
 size=page.viewport_size
 for selector in selectors:
  box=page.locator(selector).bounding_box();assert box,(selector,where,'missing')
  assert box['width']>=least-.5 and box['height']>=least-.5,(selector,where,'too small',box)
  assert box['x']>=-1 and box['y']>=-1 and box['x']+box['width']<=size['width']+1 and box['y']+box['height']<=size['height']+1,(selector,where,'outside',box)
def fits(page,where):assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(where,'overflow')
def touch_layouts(browser):
 # One context per device: a resized page keeps the old layout width in mobile emulation. One size of each
 # shape runs in 3D; the rest use the quicker Canvas renderer, whose result card is the taller one (it has an emblem).
 for w,h in TOUCH:
  context=browser.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True);page=context.new_page();observe(page)
  if (w,h) not in [(390,844),(844,390),(820,1180)]:page.add_init_script("const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.startsWith('webgl')?null:get.call(this,t,...a)}")
  page.goto(BASE+'/beybattle.html?quality=0');page.wait_for_function('window.__bey');at=f'{w}x{h}'
  fits(page,at+' home');inside(page,['#play-now'],48,at+' home');page.screenshot(path=str(OUT/f'touch-home-{at}.png'))
  small=page.evaluate("()=>[...document.querySelectorAll('.home-screen button')].map(b=>[b.id||b.className,b.offsetWidth,b.offsetHeight]).filter(b=>b[1]<48||b[2]<48)");assert not small,(at,small)
  page.tap('#play-league');fits(page,at+' league');assert page.locator('.league-node').first.bounding_box()['height']>=48
  page.screenshot(path=str(OUT/f'touch-league-{at}.png'));page.locator('#league-screen .back-home').tap()
  page.tap('#play-duel');fits(page,at+' setup');inside(page,['#start-match','#change-rival','#match-settings summary','#setup-screen .back-home'],48,at+' setup')
  # The longest tier name must still fit beside the shuffle button.
  room=page.evaluate("()=>{const r=document.getElementById('rival-tier'),was=r.innerHTML;for(const n of r.childNodes)if(n.nodeType===3)n.textContent='TRANSCENDENT';const words=document.createRange();words.selectNodeContents(r);const gap=document.getElementById('change-rival').getBoundingClientRect().left-words.getBoundingClientRect().right;r.innerHTML=was;return gap}");assert room>=0,(at,'rival tier runs under the shuffle button',room)
  # A long thumb scroll keeps the chosen blade and the start button on screen, with one scroller doing it.
  page.evaluate("()=>{const c=document.getElementById('collection');(c.scrollHeight>c.clientHeight+4?c:document.scrollingElement).scrollBy(0,1500)}");page.wait_for_timeout(120)
  inside(page,['#start-match'],48,at+' setup scrolled');inside(page,['#blade-name'],18,at+' setup scrolled');inside(page,['#tier-jump'],48,at+' setup scrolled')
  assert page.evaluate("()=>{const c=document.getElementById('collection'),d=document.scrollingElement;return +(c.scrollHeight>c.clientHeight+4&&getComputedStyle(c).overflowY==='auto')+ +(d.scrollHeight>innerHeight+4)}")==1,(at,'one scroller')
  page.locator('#tier-jump [data-jump="LEGENDARY"]').tap()
  # The scroll is animated, so wait for the heading to come to rest just under the chips.
  under="()=>document.querySelector('#tier-legendary h3').getBoundingClientRect().top-document.getElementById('tier-jump').getBoundingClientRect().bottom"
  try:page.wait_for_function(f"()=>{{const d=({under})();return d>=-1&&d<60}}",timeout=8000)
  except Exception:raise AssertionError((at,'jump lands under the chips',page.evaluate(under)))
  small=page.evaluate("()=>[...document.querySelectorAll('.setup-screen button,.setup-screen summary')].filter(b=>b.offsetParent&&(b.offsetWidth<48||b.offsetHeight<48)&&!b.closest('.match-settings-body')).map(b=>b.id||b.className||b.textContent)");assert not small,(at,small)
  page.screenshot(path=str(OUT/f'touch-setup-{at}.png'))
  page.tap('#start-match');page.tap('#skip-intro');page.tap('#auto-launch');page.wait_for_function('__bey.match.state==="playing"')
  # A spin clash swaps the action bar for the clash panel (tested above), so hold one off while measuring.
  page.evaluate('()=>{const m=__bey.match;m.lock=null;m.lockCD=Infinity;document.body.classList.remove("clashing");document.getElementById("clash-panel").hidden=true}')
  fits(page,at+' battle');inside(page,['#dash-button','#guard-button','#special-button'],90,at+' battle');inside(page,['#pause-button','#settings-button'],48,at+' battle')
  boxes={k:page.locator(f'#{k}-button').bounding_box() for k in ['dash','guard','special']}
  if w>h or w>=700:
   assert boxes['guard']['x']<40 and boxes['special']['x']+boxes['special']['width']>w-40,(at,'controls sit in the corners',boxes)
   assert boxes['dash']['x']-boxes['guard']['x']-boxes['guard']['width']>w*.3,(at,'the arena stays clear between them')
  assert all(b['y']+b['height']>h*.85 for b in boxes.values()),(at,'thumb reach',boxes)
  board=page.locator('#scoreboard').bounding_box();assert board['y']+board['height']<h*.24+20,(at,'scoreboard',board)
  assert not page.locator('.action kbd').first.is_visible() and not page.locator('.steer-hint .keys-only').is_visible(),(at,'keyboard hints on touch')
  assert page.evaluate("()=>['scene','dash-button','battle-view'].every(i=>getComputedStyle(document.getElementById(i)).touchAction==='none')"),(at,'gestures')
  page.tap('#dash-button');assert page.evaluate('__bey.match.blades[0].stats.dashes')==1
  page.screenshot(path=str(OUT/f'touch-battle-{at}.png'))
  finish(page,0);page.wait_for_timeout(500);fits(page,at+' result');inside(page,['#result-next'],48,at+' result');page.screenshot(path=str(OUT/f'touch-result-{at}.png'))
  context.close()
def saved_blade(browser,save):
 context=browser.new_context(viewport={'width':1180,'height':820});page=context.new_page();observe(page)
 if save is not None:page.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('beybattleLeague',%s)}"%json.dumps(json.dumps(save)))
 load(page);return context,page
def prestige(browser):
 # A new player starts on THE PATTERN: on stage, first in the rail and ready to play.
 context,page=saved_blade(browser,None)
 assert page.evaluate('[__bey.selected,__bey.featured]')==[31,31]
 assert page.locator('#featured-name').inner_text()=='THE PATTERN' and 'STRONGEST BLADE' in page.locator('#featured-claim').inner_text().upper() and 'GOD TIER' in page.locator('#featured-tier').inner_text().upper()
 rail=page.locator('.rail-tile');assert rail.first.get_attribute('aria-label')=='The Pattern, God tier. The strongest blade. Your blade'
 assert page.evaluate("[...document.querySelectorAll('.rail-tile')].map(b=>+b.dataset.id)")[:2]==[31,32]
 # Tapping a featured blade makes it yours, and Play now goes straight into a duel with it.
 rail.nth(2).click();chosen=int(rail.nth(2).get_attribute('data-id'));assert page.evaluate('[__bey.selected,__bey.featured]')==[chosen]*2 and rail.nth(2).get_attribute('aria-pressed')=='true'
 page.click('#play-now');assert page.evaluate('[__bey.screen,__bey.match.blades[0].id]')==['battle',chosen]
 page.reload();page.wait_for_function('window.__bey');assert page.evaluate('[__bey.selected,__bey.featured]')==[chosen]*2,'the choice is saved';context.close()
 # Saves from before this update keep their blade, and still meet THE PATTERN on the home stage.
 context,page=saved_blade(browser,{'player':4,'wins':7});assert page.evaluate('[__bey.selected,__bey.featured]')==[4,31]
 assert page.locator('.rail-tile[data-id="4"] em').inner_text().upper()=='YOUR BLADE';page.click('#play-duel');assert page.locator('#blade-grid [aria-pressed="true"]').get_attribute('data-id')=='4'
 assert page.evaluate("JSON.parse(localStorage.getItem('beybattleLeague')).wins")==7;context.close()
 # The arcade links straight to a blade. It takes the stage, but the saved blade stays until this one is played.
 context=browser.new_context(viewport={'width':820,'height':1180});page=context.new_page();observe(page)
 page.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('beybattleLeague',JSON.stringify({player:4,picked:true}))}")
 load(page,'beybattle.html#blade-30');stored="JSON.parse(localStorage.getItem('beybattleLeague')).player"
 assert page.evaluate('[__bey.screen,__bey.selected,__bey.featured]')==['home',30,30] and page.evaluate(stored)==4 and 'L-DRAGO' in page.locator('#play-now').inner_text().upper()
 for link,blade in [('blade-7',7),('blade-33',7),('blade-x',7),('blade-31',31)]:
  page.evaluate('(h)=>{location.hash=h}',link);page.wait_for_timeout(80);assert page.evaluate('[__bey.selected,__bey.featured]')==[blade]*2,link
 assert page.evaluate(stored)==4;page.click('#play-now');assert page.evaluate(stored)==31 and page.evaluate('__bey.match.blades[0].id')==31 and '#' not in page.url;context.close()
 # Blade select: strongest tier first, in labelled groups that say the tier in words.
 context,page=saved_blade(browser,None);page.click('#play-duel')
 order=page.evaluate("async()=>{const r=await import('./src/beybattle/roster.js');return r.TIER_ORDER.map(t=>[t,r.ROSTER.filter(c=>c.tier===t).length])}")
 assert page.evaluate("[...document.querySelectorAll('.tier-group')].map(g=>[g.dataset.group,g.querySelectorAll('.blade-card').length])")==order
 cards=page.locator('.blade-card');assert cards.count()==33 and cards.first.get_attribute('data-id')=='31' and cards.first.get_attribute('aria-label')=='The Pattern, Balance, God tier. The strongest blade in the game'
 assert page.evaluate("[...document.querySelectorAll('.blade-card')].every(c=>/ tier/.test(c.getAttribute('aria-label')))")
 area=[b['width']*b['height'] for b in [page.locator(f'#tier-{t} .blade-card').first.bounding_box() for t in ['god','transcendent','elite']]];assert area[0]>area[1]*2>area[2]*2,'higher tiers get bigger cards'
 page.locator('[data-jump="LEGENDARY"]').focus();page.keyboard.press('Enter');page.wait_for_function("document.querySelector('[data-jump=LEGENDARY]').hasAttribute('aria-current')")
 assert page.evaluate("document.activeElement.closest('.tier-group').dataset.group")=='LEGENDARY';page.keyboard.press('Enter');assert page.evaluate("__bey.selected===+document.activeElement.dataset.id")
 page.locator('[data-jump="GOD"]').click();cards.first.click()
 assert page.locator('#special-line').is_visible() and page.locator('#special-line').inner_text(),'the special is explained without opening details'
 assert [page.locator('#blade-stats .stat-bar').nth(i).get_attribute('aria-label') for i in range(3)]==['Attack 8 out of 10','Defense 7 out of 10','Stamina 7 out of 10']
 page.click('[data-filter="attack"]');assert page.evaluate("[...document.querySelectorAll('.blade-card')].every(c=>c.getAttribute('aria-label').includes('Attack'))")
 page.click('[data-filter="starters"]');assert cards.count()==4;page.click('[data-filter="all"]')
 # Prestige holds still, and stays distinct, when motion or graphics are turned down.
 moving="()=>[...document.querySelectorAll('#blade-stage .hero-light i,#blade-grid .tier-frame')].some(e=>[null,'::before','::after'].some(p=>getComputedStyle(e,p).animationName!=='none'))"
 assert page.evaluate(moving)
 for setting in ['motion-setting','quality-setting']:
  page.click('#settings-button');page.locator('#'+setting).check();page.locator('#settings-dialog .dialog-close').click();assert not page.evaluate(moving),setting
  page.click('#settings-button');page.locator('#'+setting).uncheck();page.locator('#settings-dialog .dialog-close').click()
 frames=page.evaluate("()=>new Set([...document.querySelectorAll('.tier-group')].map(g=>{const s=getComputedStyle(g.querySelector('.tier-frame'));return s.backgroundImage+s.backgroundColor+s.paddingTop+s.clipPath})).size");assert frames==10,('ten different frames',frames)
 context.close()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1440,'height':1000});observe(page);load(page)
 page.screenshot(path=str(OUT/'desktop-home.png'))
 print('Visual learning',flush=True)
 page.click('#learn-button')
 assert page.locator('#help-dialog').is_visible()
 for i,move in enumerate(['dash','guard','special']):
  page.locator(f'[data-lesson="{i}"]').focus();page.keyboard.press('Enter')
  assert page.locator(f'[data-lesson="{i}"]').get_attribute('aria-pressed')=='true'
  assert page.locator('#lesson-count').inner_text()==f'{i+1} / 3'
  assert page.locator(f'#lesson-scene .move-{move}').count()==1
  assert page.locator('#lesson-copy').inner_text()
  assert page.locator('.help-details').evaluate('(el)=>!el.open')
  assert page.locator('#lesson-scene').evaluate('(el)=>el.getAnimations({subtree:true}).every(a=>a.effect.getTiming().iterations===1)')
 page.click('#lesson-replay');assert page.locator('#lesson-count').inner_text()=='3 / 3'
 page.click('#lesson-next');assert page.locator('#lesson-count').inner_text()=='1 / 3'
 page.emulate_media(reduced_motion='reduce')
 assert page.locator('#lesson-scene .demo-player').evaluate('(el)=>getComputedStyle(el).animationName')=='none'
 assert page.locator('#lesson-copy').is_visible()
 page.emulate_media(reduced_motion='no-preference')
 page.locator('.help-details summary').click();assert page.locator('.help-details').evaluate('(el)=>el.open')
 page.keyboard.press('Escape');assert not page.locator('#help-dialog').is_visible()
 assert page.locator('#learn-button').evaluate('(el)=>el===document.activeElement')
 # Both saved settings provide static demonstrations without hiding their meaning.
 for setting in ['motion-setting','quality-setting']:
  page.click('#settings-button');page.locator('#'+setting).check();page.locator('#settings-dialog .dialog-close').click()
  page.click('#help-button');page.click('[data-lesson="1"]')
  assert page.locator('#lesson-scene .demo-rival').evaluate('(el)=>getComputedStyle(el).animationName')=='none'
  page.keyboard.press('Escape');page.click('#settings-button');page.locator('#'+setting).uncheck();page.locator('#settings-dialog .dialog-close').click()
 print('Prestige',flush=True);prestige(browser)
 print('Roster and duel flow',flush=True)
 page.click('#play-duel');assert page.locator('.blade-card').count()==33
 assert not page.locator('#special-desc').is_visible()
 page.locator('.blade-details summary').click();assert page.locator('#special-desc').is_visible()
 page.locator('.blade-details summary').click()
 page.click('[data-filter="all"]');assert page.locator('.blade-card').count()==33
 page.fill('#blade-search','not a blade');assert page.locator('#empty-search').is_visible()
 page.fill('#blade-search','god tier');assert page.locator('.blade-card').count()==1,'search knows tiers'
 page.fill('#blade-search','the pattern');assert page.locator('.blade-card').count()==1
 page.click('.blade-card');assert page.locator('#blade-name').inner_text()=='THE PATTERN'
 page.fill('#blade-search','');page.locator('#match-settings summary').click()
 assert page.locator('[data-arena]').count()==6
 page.click('[data-arena="rail"]');page.click('[data-difficulty="expert"]')
 page.click('#start-match');launch(page)
 assert page.evaluate('__bey.match.arena')=='rail'
 page.keyboard.press('q');assert page.evaluate('__bey.match.blades[0].stats.dashes')==1
 page.keyboard.press('e');assert page.evaluate('__bey.match.blades[0].guardCD')>0
 page.evaluate('__bey.match.blades[0].energy=100');page.keyboard.press('Space');assert page.evaluate('__bey.match.blades[0].stats.specials')==1
 page.click('#help-button');before=page.evaluate('__bey.match.time');page.click('#lesson-next');page.wait_for_timeout(100);assert page.evaluate('__bey.match.time')==before
 page.keyboard.press('Escape');page.wait_for_function('!__bey.paused && !document.querySelector("dialog[open]")')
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
 # Practice actual actions; wait for warning and guard it, without injecting block stats.
 page.locator('#result-screen .back-home').click();page.click('#play-practice');page.locator('#match-settings summary').click() if not page.locator('#match-settings').evaluate('(el)=>el.open') else None;page.click('[data-difficulty="rookie"]');page.click('#start-match');launch(page);page.click('#dash-button')
 for attempt in range(20):
  if page.evaluate('__bey.match.blades[0].stats.guards')>0:break
  # The hit can land after click() returns. Stop on a real block even if it
  # arrives while waiting for the next cue, rather than waiting another rush.
  page.wait_for_function("__bey.match.blades[0].stats.guards>0 || (document.getElementById('guard-button').classList.contains('incoming') && __bey.match.blades[0].guardCD<=0)",timeout=20000)
  if page.evaluate('__bey.match.blades[0].stats.guards')>0:break
  page.click('#guard-button');page.wait_for_timeout(1100)
 assert page.evaluate('__bey.match.blades[0].stats.guards')>0,'Practice guard instruction must be usable'
 page.wait_for_function('!document.getElementById("special-button").disabled');page.click('#special-button');screen(page,'result')
 assert page.locator('#result-eyebrow').inner_text()=='PRACTICE COMPLETE'
 print('Phone and fallback',flush=True)
 # Phone touch and responsive layouts.
 phone=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
 mobile=phone.new_page();observe(mobile);load(mobile);mobile.screenshot(path=str(OUT/'mobile-home.png'))
 assert 0<=mobile.evaluate('__bey.display.hero.position.y')<1.3,'a slow first frame must not run time backwards'
 for w,h in [(390,844),(320,568),(844,390)]:
  mobile.set_viewport_size({'width':w,'height':h});mobile.tap('#help-button')
  for i in range(3):
   mobile.tap(f'[data-lesson="{i}"]')
   assert mobile.locator('#help-dialog').evaluate('(el)=>el.scrollWidth<=el.clientWidth'),f'Help overflow at {w}'
   assert mobile.locator(f'[data-lesson="{i}"]').bounding_box()['height']>=44
  mobile.locator('#help-dialog').evaluate('(el)=>el.scrollTop=0')
  box=mobile.locator('#help-practice').bounding_box();assert box['y']+box['height']<=h+1,('Tutorial practice action',w,h,box)
  mobile.screenshot(path=str(OUT/f'tutorial-{w}x{h}.png'))
  mobile.locator('#help-practice').scroll_into_view_if_needed();assert mobile.locator('#help-practice').is_visible()
  mobile.locator('#help-dialog .dialog-close').tap()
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
 load(compat);compat.click('#play-duel');compat.click('#start-match');launch(compat);compat.click('#dash-button');assert compat.evaluate('__bey.match.blades[0].stats.dashes')==1
 compat.screenshot(path=str(OUT/'compatibility.png'))
 # New tier run persists its first unlock; existing modes remain playable.
 print('League progression',flush=True)
 page.evaluate("()=>{const saved=JSON.parse(localStorage.getItem('beybattleLeague'));saved.trained=false;localStorage.setItem('beybattleLeague',JSON.stringify(saved));}")
 load(page);page.click('#play-league');assert page.locator('[data-tier]:not([disabled])').count()==1
 page.screenshot(path=str(OUT/'league-map.png'));page.click('[data-tier="0"]');page.click('#start-match')
 skip_intro(page);assert page.locator('#battle-objective').is_visible(),'the goal shows as soon as the entrance ends'
 page.click('#practice-tip');assert page.evaluate('__bey.session.mode')=='practice'
 launch(page);page.click('#dash-button')
 # Return flow is independent of skill scoring, covered by the real guard test above.
 page.evaluate('()=>{const m=__bey.match;m.blades[0].stats.guards=1;m.blades[0].stats.specials=1;}')
 screen(page,'result');page.click('#result-next');assert page.locator('#setup-mode').inner_text().startswith('NOVICE')
 page.click('#start-match')
 for rnd in range(2):
  launch(page);finish(page,0)
  if rnd==0:page.click('#result-next')
 assert page.locator('#result-title').text_content()=='Novice conquered!'
 assert page.evaluate('__bey.league.medals[0]')>=1
 page.reload();page.wait_for_function('window.__bey');page.click('#play-league');assert page.locator('[data-tier]:not([disabled])').count()==2
 # A league rival shows its tier on the way in.
 page.click('[data-tier="1"]');assert page.locator('#setup-mode').inner_text()=='APPRENTICE TIER' and 'TIER' in page.locator('#rival-tier').inner_text().upper()
 # Climber has its own real-input route suite in climber_check.py.
 climber={'suite':'tests/climber_check.py','stages':10}
 for path in ['index.html','how-to-play.html','beyblade-climber.html']:
  load(mobile,path);assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth');mobile.screenshot(path=str(OUT/(path+'.png')))
 # Pages left open keep drawing in 3D and starve the next ones, so finish with them first.
 for done in (page,mobile,compat):done.close()
 print('Touch layouts',flush=True);touch_layouts(browser)
 assert not errors,errors
 assert not bad,bad
 report={'renderer':render,'climber':climber,'javascriptErrors':errors,'failedResources':bad,'checks':['visual tutorial/navigation/replay','entrance scene/skip/short rounds/off switch','spin clash by button, keys and arena taps','flick dash','over finish','static reduced-motion/performance demos','optional blade details','mobile tutorial','roster/search','keyboard actions','pause/blur','round/duel/rematch','championship/trophy','practice real guard','touch controls','four viewport sizes','WebGL fallback','nine-tier progression/persistence','THE PATTERN first for new players','old saves keep their blade','arcade blade links','tier order, jump and labels','still prestige frames','thirteen touch layouts','Climber responsive navigation']}
 (OUT/'report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report));browser.close()
