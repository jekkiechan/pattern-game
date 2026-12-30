"""Shared helpers for the Beybattle browser suites: Python Playwright + Chromium; serve repository on port 8000."""
import json, os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8000')
OUT=Path(os.environ.get('QA_OUTPUT','/tmp/pattern-league-qa'));OUT.mkdir(parents=True,exist_ok=True)
ALL_WON={'medals':[3]*9}   # every league star, so every blade can be used
errors=[];bad=[]
def observe(page):
 # One limit for every wait, there only to stop a hung page: a slow runner draws a frame or two a
 # second and the game's clock slows with it, so a short limit fails moves that are still playing.
 page.set_default_timeout(120000)
 page.on('pageerror',lambda e:errors.append(str(e)))
 # A shader that fails to build is only a console message: the thing it paints is simply missing.
 page.on('console',lambda m:errors.append(m.text[:400]) if m.type=='error' and 'THREE.WebGLProgram' in m.text else None)
 page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
def load(page,path='beybattle.html'):
 page.goto(BASE+'/'+path)
 if path.startswith('beybattle.html'):page.wait_for_function('window.__bey')
def screen(page,name):page.wait_for_function('(name)=>__bey.screen===name',arg=name)
def finish(page,winner):
 page.evaluate('(winner)=>{const m=__bey.match;m.blades[1-winner].spin=0;m.step();}',winner)
 screen(page,'result')
def flick(page,x1,y1,x2,y2,stall=0,late=False):
 """A finger across the arena. The page hangs for `stall` ms on the way; `late` lifts the finger after that, not before."""
 page.evaluate('''([x1,y1,x2,y2,stall,late])=>{const s=document.getElementById('scene'),make=(t,x,y)=>new PointerEvent(t,{pointerId:1,button:0,clientX:x,clientY:y,bubbles:true}),capture=s.setPointerCapture;s.setPointerCapture=()=>{};
  const down=make('pointerdown',x1,y1);let up=late?null:make('pointerup',x2,y2);s.dispatchEvent(down);s.dispatchEvent(make('pointermove',x2,y2));const end=performance.now()+stall;while(performance.now()<end);up??=make('pointerup',x2,y2);s.dispatchEvent(up);s.setPointerCapture=capture;}''',[x1,y1,x2,y2,stall,late])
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
# --- lessons and guided practice
PHASE="document.getElementById('battle-screen').dataset.phase"
CLIP="document.getElementById('lesson-clip').dataset.state"
def pointed(page,selector):
 """The hand touches the real control, the spotlight frames it, and the words stay clear of it."""
 page.wait_for_function('''(sel)=>{const r=e=>e.getBoundingClientRect(),q=id=>document.getElementById(id),b=r(document.querySelector(sel)),h=r(q('coach-hand')),s=r(q('coach-spot')),t=r(q('coach-title'));
  return !q('coach-hand').hidden&&b.width>=44&&b.height>=44&&b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&h.x>=b.x&&h.x<=b.right&&h.y>=b.y&&h.y<=b.bottom&&s.x<=b.x&&s.right>=b.right&&s.y<=b.y&&s.bottom>=b.bottom&&(!t.width||t.x>=0&&t.right<=innerWidth&&t.top>=0&&t.bottom<=b.top);}''',arg=selector)
def coached(page,tap=False):
 """Do what the coach asks, on the real controls, until practice ends. Returns the moves done."""
 buttons={'dash':'#dash-button','guard':'#guard-button','counter':'#dash-button','special':'#special-button','gate':'#dash-button','dive':'#dash-button'}
 press=page.tap if tap else page.click;moves=[]
 for _ in range(60):
  page.wait_for_function(f"__bey.screen!=='battle'||['ask','done'].includes({PHASE})")
  where,phase,move=page.evaluate(f"[__bey.screen,{PHASE},document.getElementById('battle-screen').dataset.move]")
  if where!='battle' or phase=='done':return moves
  if move not in moves:moves.append(move)
  if move=='launch':
   pointed(page,'#launch-button');page.evaluate("new Promise(done=>{const f=()=>{if(Math.abs(parseFloat(document.getElementById('launch-marker').style.left)-49)>7)return requestAnimationFrame(f);document.getElementById('launch-button').click();done();};f();})")   # in the page, so a slow machine still stops it in the blue
  elif move in buttons:
   if move=='dive':page.mouse.up()
   pointed(page,buttons[move]);wrong='#guard-button' if move in ('dash','dive') else None
   if wrong:page.evaluate("s=>document.querySelector(s).click()",wrong);assert page.evaluate('__bey.match.blades[0].guard')==0,'only the move being taught answers'
   press(buttons[move])
  elif move=='clash':
   pointed(page,'#clash-button')
   # One tap as each ring meets the gold one, timed in the page, so a slow machine still keeps the beat.
   page.evaluate('''()=>{const tap=()=>document.getElementById('clash-button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));tap();
    let n=1;const f=()=>{const m=__bey.match;if(!m.lock||n>2)return;if(m.lockClock>=[.75,1.3,1.85][n]){tap();n++;}requestAnimationFrame(f);};f();}''')
  elif move in ('steer','climb'):
   x,y=page.evaluate("(()=>{const r=document.getElementById('coach-dot').getBoundingClientRect();return [r.x,r.y];})()");page.mouse.move(x,y);page.mouse.down()
  elif move=='flick':
   page.mouse.up();page.evaluate('''()=>{const s=document.getElementById('scene'),r=s.getBoundingClientRect(),[a,b]=__bey.match.blades.map(b=>__bey.display.project(b.x,b.z,.1)),at=(t,p)=>s.dispatchEvent(new PointerEvent(t,{pointerId:1,button:0,clientX:r.x+p.x,clientY:r.y+p.y,bubbles:true}));const c=s.setPointerCapture;s.setPointerCapture=()=>{};at('pointerdown',a);at('pointermove',b);at('pointerup',b);s.setPointerCapture=c;}''')
  page.wait_for_function(f"([m,p])=>__bey.screen!=='battle'||{PHASE}!=='ask'||document.getElementById('battle-screen').dataset.move!==m",arg=[move,phase])
 raise AssertionError(('practice never ended',moves))
def run(suite,body):
 """Open the browser, run body(browser), then insist on no page errors or missing files."""
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
  checks,extra=body(browser)
  assert not errors,errors
  assert not bad,bad
  report={'suite':suite,**extra,'javascriptErrors':errors,'failedResources':bad,'checks':checks}
  (OUT/f"report{suite.partition(' ')[2] and '-'+suite.partition(' ')[2]}.json").write_text(json.dumps(report,indent=2));print(json.dumps(report));browser.close()
