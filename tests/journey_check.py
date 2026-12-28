"""The Wind Road in a browser: story, choices, saves, locks, journal, ending and layouts.
Battle results use the existing engine test surface; tests/field_check.py walks the islands with real touches.
Run against python -m http.server 8000. Engine and tactics tests cover real battle rules.
Pass "story" or "pages" to run one half; without either, both run side by side.
"""
import os, shutil, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8000')
OUT=Path(os.environ.get('QA_OUTPUT','/tmp/pattern-journey-qa'));OUT.mkdir(parents=True,exist_ok=True)
SIZES=[(320,568),(390,844),(844,390),(820,1180),(1180,820)]
errors=[];bad=[]
PART=sys.argv[1] if len(sys.argv)>1 else ''
if not PART:
 runs=[subprocess.Popen([sys.executable,__file__,part]) for part in ('story','pages')];sys.exit(max(run.wait() for run in runs))
def load(page):
 page.goto(BASE+'/beybattle.html?quality=0');page.wait_for_function('window.__bey');page.click('#play-journey')
def portraits(page):
 """The portrait on screen is the person speaking, also when somebody else replies to a choice."""
 page.wait_for_selector('.scene-avatar',state='visible')
 expected=page.evaluate("""async()=>{const {CHAPTERS}=await import('./src/beybattle/journey.js');const s=__bey.journey;if(!s.scene)return null;const e=CHAPTERS[s.scene.chapter][s.scene.part][s.scene.line];return e.replySpeaker&&s.choices[s.scene.chapter]?e.replySpeaker:e.speaker;}""")
 shown=page.locator('.scene-avatar').get_attribute('data-portrait')
 if expected:assert shown==expected,(shown,expected)
 assert page.evaluate("async()=>{const i=document.querySelector('.scene-avatar img');await i.decode();return i.naturalWidth>300;}")
def talk(page):
 """Read to the end of the talk, answering with the first choice."""
 for _ in range(40):
  if page.locator('#first-dialog').is_visible():page.click('#first-skip')   # a new player's first battle offers the lessons
  if page.evaluate('__bey.screen')!='journey' or not page.locator('.talk').count():return
  if not page.locator('.told').count():portraits(page)
  choices=page.locator('[data-choice]')
  if choices.count():choices.first.click()
  else:page.click('.talk [data-journey="next"]')
 raise AssertionError('Dialogue did not terminate')
def to_ring(page):
 """Stand at the ring with the island's quest done: the walk itself is covered by field.mjs and field_check.py."""
 page.wait_for_function('document.body.dataset.scene==="field"')
 page.evaluate('()=>{const s=__bey.field.sim;s.step=s.steps.length-1;s.gather();Object.assign(s.player,{x:s.ring.x,y:s.ring.y+1,slide:null});}')
 page.wait_for_function('__bey.journey.scene?.part==="before"&&document.body.dataset.scene==="talk"')
def win_round(page,winner):
 page.evaluate("()=>{const b=document.getElementById('skip-intro');if(b?.offsetParent)b.click();}")  # one step: a short round title may end by itself
 page.click('#auto-launch')
 page.evaluate('(winner)=>{const m=__bey.match;m.blades[1-winner].spin=0;m.step();}',winner)
 page.wait_for_function('__bey.screen==="result"')
def fits(page,what):
 for width,height in SIZES:
  page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(60)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(what,width,height)
  small=page.evaluate("""()=>[...document.querySelectorAll('#journey-screen button')].filter(b=>b.offsetParent&&!b.disabled&&!b.closest('.talking')).map(b=>[b.className||b.dataset.journey,b.getBoundingClientRect()]).filter(([,r])=>r.width&&(Math.min(r.width,r.height)<47.5||r.left<-1||r.right>innerWidth+1)).map(([n,r])=>[n,Math.round(r.left),Math.round(r.width),Math.round(r.height)])""")
  assert not small,(what,width,height,small)
  yield width,height
def story(browser):
 page=browser.new_page(viewport={'width':844,'height':390},reduced_motion='reduce')
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
 load(page);page.evaluate('document.fonts.ready')
 page.fill('#trainer-name','Haru');page.click('[data-starter="6"]');page.click('#trainer-form button[type="submit"]')
 assert page.evaluate('[__bey.journey.starter,__bey.journey.place]')==[6,0]
 page.wait_for_selector('.talk');talk(page);to_ring(page)
 page.click('.talk [data-journey="next"]');assert page.locator('[data-choice]').count()==2
 page.click('[data-choice="wonder"]');assert page.locator('.dialogue-reply').is_visible();assert 'You:' in page.locator('.chosen-line').inner_text()
 # Reload in the middle of a talk: same line, same answer, standing at the ring.
 load(page);page.wait_for_selector('.dialogue-reply');assert page.evaluate('__bey.journey.scene.line')==1;portraits(page)
 assert page.evaluate('document.fonts.check("16px Rubik")')
 page.screenshot(path=str(OUT/'dialogue.png'))
 for chapter in range(6):
  # Software 3D draws a few frames a second. field_check.py draws every island; here only the first is on show.
  if chapter==1:page.evaluate('()=>{__bey.display.renderField=()=>{};}')
  if chapter:
   assert page.locator('.region-card.current').get_attribute('data-chapter')==str(chapter)
   page.click(f'.region-card[data-chapter="{chapter}"]');page.wait_for_selector('.talk');talk(page);to_ring(page)
  if chapter==2:page.click('[data-journey="skip"]');assert page.locator('[data-choice]').count()==2,'Skipping stops at your choice'
  talk(page);assert page.evaluate('__bey.session.chapter')==chapter;assert page.evaluate('__bey.session.player')==6
  if chapter==0:
   win_round(page,1);page.click('#result-next');win_round(page,1)
   assert page.evaluate('__bey.journey.completed')==0
   assert page.locator('#result-title').text_content()=='So close!'
   page.click('#result-next')
  win_round(page,0);page.click('#result-next');win_round(page,0)
  assert page.evaluate('__bey.journey.completed')==chapter+1
  assert not page.locator('#result-loadout').is_visible()
  page.click('#result-next');page.wait_for_selector('.scene-seal');assert page.evaluate('__bey.field.sim.awake')==(chapter==5),'The wind waits for its line; on the Spire that is the first one'
  for _ in range(6):
   if page.evaluate('__bey.field.sim.awake'):break
   page.click('.talk [data-journey="next"]')
  assert page.evaluate('__bey.field.sim.awake'),'The wind comes back during the talk'
  if chapter==0:
   page.click('.talk [data-journey="next"]');load(page);page.wait_for_selector('.scene-seal');assert page.evaluate('__bey.field.sim.awake'),'A reload after that line keeps the island awake'
  talk(page);assert page.locator('.region-card:not([disabled])').count()==min(chapter+2,6)
 assert page.locator('.finale').is_visible();assert page.evaluate("()=>{const c=document.querySelector('.finale-card').getBoundingClientRect();return c.left>=0&&c.right<=innerWidth&&c.top>=0&&c.bottom<=innerHeight;}"),'The ending fits a sideways phone';page.screenshot(path=str(OUT/'ending.png'));page.click('[data-journey="end-finale"]')
 load(page);assert page.evaluate('__bey.journey.completed')==6
 page.click('[data-journey="journal"]');assert page.locator('.journal-entry:not(.unwritten)').count()==6
 page.screenshot(path=str(OUT/'journal.png'),full_page=True)
 page.click('[data-journey="reset"]');page.click('[data-journey="cancel-reset"]');assert page.evaluate('__bey.journey.completed')==6
 # Back on an island you have won: awake, no quest, and its rival is up for a rematch.
 page.click('[data-journey="map"]');page.click('.region-card[data-chapter="1"]');page.wait_for_function('document.body.dataset.scene==="field"');assert page.evaluate('__bey.field.sim.awake&&!__bey.field.sim.goal()')
 page.evaluate('()=>{const s=__bey.field.sim,r=s.rival;Object.assign(s.player,{x:r.x,y:r.y+1});}');page.wait_for_selector('.field-act.talk');page.click('.field-act');page.click('[data-journey="rematch"]');talk(page);assert page.evaluate('__bey.session.chapter')==1
 page.close()
def pages(browser):
 # Every page fits every way of holding a phone or iPad, with a long name.
 mobile=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 mobile.on('pageerror',lambda e:errors.append(str(e)));load(mobile)
 for w,h in fits(mobile,'starter'):mobile.screenshot(path=str(OUT/f'starter-{w}x{h}.png'))
 mobile.fill('#trainer-name','A name with < > &');mobile.click('[data-starter="11"]');mobile.click('#trainer-form button[type="submit"]');mobile.wait_for_selector('.talk')
 for w,h in fits(mobile,'dialogue'):
  assert mobile.evaluate("()=>{const a=document.querySelector('.dialogue-panel').getBoundingClientRect(),t=document.querySelector('.dialogue-text').getBoundingClientRect();return a.top>=0&&a.bottom<=innerHeight&&t.bottom<=a.bottom;}"),('dialogue',w,h)
 mobile.set_viewport_size({'width':390,'height':844});mobile.click('[data-journey="skip"]');mobile.click('[data-journey="leave-field"]');assert mobile.locator('.region-card').count()==6
 for w,h in fits(mobile,'map'):
  assert mobile.evaluate("()=>{const d=document.getElementById('dock').getBoundingClientRect().top;return [...document.querySelectorAll('.isle-name,.road-go')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=d+1&&r.top>=0;});}"),('map',w,h)
  mobile.screenshot(path=str(OUT/f'map-{w}x{h}.png'))
 mobile.set_viewport_size({'width':390,'height':844});mobile.click('[data-journey="journal"]')
 for _ in fits(mobile,'journal'):pass
 mobile.click('[data-journey="reset"]');mobile.click('[data-journey="confirm-reset"]');assert mobile.locator('#trainer-form').is_visible();mobile.close()
 # Denied storage is visible and does not prevent a journey, even without 3D graphics: the talks carry the story.
 compat=browser.new_page()
 compat.add_init_script("Storage.prototype.setItem=function(){throw new Error('blocked')};const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:original.call(this,type,...args)}")
 load(compat);compat.fill('#trainer-name','Aki');compat.click('#trainer-form button[type="submit"]');assert 'Storage unavailable' in compat.locator('.journey-save').inner_text();assert compat.locator('.still-island img').is_visible();talk(compat);assert compat.evaluate('__bey.screen')=='battle'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
 {'story':story,'pages':pages}[PART](browser);browser.close()
assert not errors,errors
assert not bad,bad
print({'story':'Journey story checks passed: full six-chapter ending, loss/retry, choices, skip, reload, locks, rematch, journal and reset.','pages':'Journey page checks passed: five layouts of every page, blocked storage and Canvas fallback.'}[PART])
