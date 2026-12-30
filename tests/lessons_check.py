"""UI regression for the lessons, guided practice and the picture guide; serve repository on port 8000.
Pass "moves" (clips and practice) or "screens" (every size, picture guide) to run one half; without either, both run side by side.
"""
import subprocess, sys
from browser_common import *
PART=sys.argv[1] if len(sys.argv)>1 else ''
if not PART:
 runs=[subprocess.Popen([sys.executable,__file__,part]) for part in ('moves','screens')];sys.exit(max(run.wait() for run in runs))
def moves(browser):
 page=browser.new_page(viewport={'width':1440,'height':1000});observe(page);load(page)
 print('Visual learning',flush=True)
 page.click('#learn-button')
 assert page.locator('#help-dialog').is_visible()
 lessons=['How to win','Launch','Dash','Guard','Counter','Special','Spin clash','Knock-out','Steer','High ground']
 assert page.locator('[data-lesson]').count()==len(lessons)
 for i,name in enumerate(lessons):
  page.locator(f'[data-lesson="{i}"]').focus();page.keyboard.press('Enter')
  assert page.locator('[data-lesson][aria-pressed="true"]').get_attribute('data-lesson')==str(i)
  assert page.locator('#lesson-count').inner_text()==f'{i+1} / {len(lessons)}'
  assert page.locator('#lesson-title').inner_text().lower()==name.lower()
  assert 0<len(page.locator('#lesson-copy').inner_text().split())<=7,'a lesson is a few words'
  assert len(page.locator('#lesson-clip .clip-poster').get_attribute('alt'))>60,'every clip has a text alternative'
  # The clip is real video: it loads, moves, and is the only one held in memory.
  page.wait_for_function(f"{CLIP}==='playing'&&document.querySelector('#lesson-clip video').currentTime>0")
  assert page.evaluate("[document.querySelectorAll('video').length,...['muted','loop','playsInline'].map(k=>document.querySelector('#lesson-clip video')[k])]")==[1,True,True,True]
  assert page.locator('#lesson-clip source').first.get_attribute('src').split('?')[0].endswith('.mp4'),'Safari picks the first source it can play'
 page.click('#lesson-next');assert page.locator('#lesson-count').inner_text()=='1 / 10'
 page.keyboard.press('ArrowLeft');assert page.locator('#lesson-count').inner_text()=='10 / 10'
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
 print('Practice',flush=True)
 # Every move, performed on the real buttons when the coach asks. Practice cannot be lost.
 page.click('#play-practice');page.click('#start-match')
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
 # Climb, then dash down: the hit has to be a downhill one.
 page.goto('about:blank');page.goto(BASE+'/beybattle.html#try-hill');page.wait_for_function("window.__bey&&__bey.screen==='battle'");assert coached(page)==['climb','dive'];assert page.evaluate('__bey.match.blades[0].stats.downhills')>=1
 page.close()
 return ['gameplay clips/navigation/pause/replay','blocked autoplay and missing clips','guided practice of every move','still pictures for reduced motion/performance'],{}
def screens(browser):
 print('Lessons and coach on every size',flush=True)
 phone=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
 mobile=phone.new_page();observe(mobile);load(mobile)
 # The lessons fill a phone and sit comfortably on a tablet, whichever way it is held.
 mobile.tap('#help-button')
 for w,h in TOUCH:
  mobile.set_viewport_size({'width':w,'height':h})
  for i in (0,5,9):
   mobile.tap(f'[data-lesson="{i}"]')
   mobile.wait_for_function("document.getElementById('lesson-clip').getAnimations().every(a=>a.playState==='finished')")
   assert mobile.locator('#help-dialog').evaluate('(el)=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight'),f'Help overflow at {w}x{h}'
  clip=mobile.locator('#lesson-clip').bounding_box();assert clip['height']>=h*.42 and clip['width']>=200,('the clip is the star',w,h,clip)
  for control in ['#help-practice','#lesson-prev','#lesson-next','#lesson-clip .clip-toggle','#help-dialog .dialog-close','[data-lesson="9"]']:
   box=mobile.locator(control).bounding_box();assert box['height']>=44 and box['width']>=44 and box['x']>=0 and box['y']>=0 and box['x']+box['width']<=w+1 and box['y']+box['height']<=h+1,(control,w,h,box)
  assert mobile.locator('#lesson-keys').count()==1 and not mobile.locator('#lesson-keys').is_visible(),'no keyboard hints on touch screens'
  mobile.screenshot(path=str(OUT/f'tutorial-{w}x{h}.png'))
 # A swipe turns the page.
 mobile.set_viewport_size({'width':390,'height':844});count=mobile.locator('#lesson-count').inner_text();box=mobile.locator('#lesson-clip').bounding_box();y=box['y']+box['height']/2
 mobile.mouse.move(300,y);mobile.mouse.down();mobile.mouse.move(120,y,steps=4);mobile.mouse.up();assert count=='10 / 10' and mobile.locator('#lesson-count').inner_text()=='1 / 10'
 mobile.locator('#help-dialog .dialog-close').tap()
 # The coach's hand, spotlight and words follow the real controls at every size.
 mobile.goto(BASE+'/beybattle.html?quality=0#try');mobile.wait_for_function(f"window.__bey&&__bey.screen==='battle'&&{PHASE}==='ask'")
 for w,h in TOUCH:mobile.set_viewport_size({'width':w,'height':h});pointed(mobile,'#launch-button');mobile.screenshot(path=str(OUT/f'practice-launch-{w}x{h}.png'))
 mobile.tap('#coach-skip');mobile.wait_for_function(f"document.getElementById('battle-screen').dataset.move==='dash'&&{PHASE}==='ask'")
 for w,h in TOUCH:mobile.set_viewport_size({'width':w,'height':h});pointed(mobile,'#dash-button');mobile.screenshot(path=str(OUT/f'practice-dash-{w}x{h}.png'))
 mobile.set_viewport_size({'width':390,'height':844});mobile.tap('#dash-button');mobile.wait_for_function('__bey.match.blades[0].stats.dashes===1');mobile.tap('#leave-practice');screen(mobile,'home')
 mobile.close()
 # The picture guide: posters first, at most two clips decoding, and only those on screen.
 print('Picture guide',flush=True)
 for w,h in [(320,568),(390,844),(844,390),(820,1180),(1180,820),(1440,900)]:
  guide=browser.new_context(viewport={'width':w,'height':h},is_mobile=w<1400,has_touch=w<1400).new_page();observe(guide);guide.goto(BASE+'/how-to-play.html');guide.wait_for_selector('html[data-guide=ready]')
  assert guide.evaluate('document.documentElement.scrollWidth<=innerWidth'),('guide overflow',w)
  assert guide.locator('[data-lesson]').count()==16 and guide.locator('.rules details').evaluate_all('(all)=>all.length>=14&&all.every(d=>!d.open)')
  height=guide.evaluate('document.documentElement.scrollHeight');most=1 if w<700 else 2
  for y in range(0,height,int(h*.8)):
   guide.evaluate('y=>scrollTo(0,y)',y);guide.wait_for_timeout(120);assert guide.locator('video').count()<=most
  assert guide.evaluate("[...document.images].every(i=>i.naturalWidth>0||i.loading==='lazy'&&!i.complete||!i.offsetParent)"),'every picture exists'
  guide.evaluate("document.getElementById('guard').scrollIntoView({block:'center'})");guard=guide.locator('[data-lesson=guard]');guide.wait_for_function("document.querySelector('[data-lesson=guard]').dataset.state==='playing'")
  (guard.click if w>1400 else guard.tap)(position={'x':40,'y':150});assert guard.get_attribute('data-state')=='paused','one tap pauses'
  guide.evaluate('scrollTo(0,0)');guide.wait_for_timeout(150);guide.screenshot(path=str(OUT/f'guide-{w}x{h}.png'))
  if w==390:
   guide.emulate_media(reduced_motion='reduce');guide.reload();guide.wait_for_function("document.querySelector('[data-lesson=goal]')?.dataset.state==='steps'");assert guide.locator('video').count()==0
   assert guide.locator('a.move-try').count()==9 and guide.locator('#counter a.move-try').get_attribute('href')=='beybattle.html#try-counter'
  guide.context.close()
 # Pages left open keep drawing in 3D and starve the next ones, so finish with them first.
 return ['lessons, swipe and coach at 13 screen sizes','picture guide'],{}
run('tests/lessons_check.py '+PART,{'moves':moves,'screens':screens}[PART])
