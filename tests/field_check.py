"""Exploring an island with real touches: two thumbs, tapping to walk, keys, saving, focus loss and performance mode.
tests/field.mjs plays all six islands to the end without a browser. Run against python -m http.server 8000.
Pass "touch", "keys" or "calm" to run one part; without any, all three run side by side.
"""
import json, os, shutil, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8000')
OUT=Path(os.environ.get('QA_OUTPUT','/tmp/pattern-field-qa'));OUT.mkdir(parents=True,exist_ok=True)
errors=[]
PART=sys.argv[1] if len(sys.argv)>1 else ''
if not PART:
 runs=[subprocess.Popen([sys.executable,__file__,part]) for part in ('touch','keys','calm')];sys.exit(max(run.wait() for run in runs))
def story(**more):return json.dumps({'version':1,'name':'Haru','starter':6,'completed':0,'choices':{},'scene':None,'place':0,'quest':[0]*6,'breezes':[0]*6,**more})
def visit(browser,state=None,query='',**options):
 context=browser.new_context(**options);context.set_default_timeout(240000);page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
 if state:page.add_init_script(f"if(!localStorage.getItem('patternTrainerJourney'))localStorage.setItem('patternTrainerJourney',{json.dumps(state)})")
 page.goto(BASE+'/beybattle.html'+query+'#story');page.wait_for_function('window.__bey?.screen==="journey"');return page
FACE=1.35   # how high a friend's face is
def explore(page):
 page.wait_for_function('document.body.dataset.scene!=="start"')
 if page.evaluate('!__bey.journey.quest[__bey.journey.place]&&__bey.journey.completed<=__bey.journey.place'):page.wait_for_selector('.talk');page.click('[data-journey="skip"]')
 page.wait_for_function('document.body.dataset.scene==="field"&&!__bey.field.sim.busy')
at='()=>{const p=__bey.field.sim.player;return [p.x,p.y];}'
# Below about nine frames a second an island runs slower than the clock on the wall, as it does on CI. So wait in
# the island's own time, and aim only once the camera has come to rest. At one frame a second, six of its seconds take
# over a minute: the limit in visit() is only there to catch a hang.
def pause(page,seconds):page.wait_for_function('end=>__bey.field.sim.time>=end',arg=page.evaluate('__bey.field.sim.time')+seconds)
def steady(page):page.evaluate("""()=>new Promise(done=>{let last=[9,9],calm=0;const look=()=>{const a=__bey.field.view.above(0,0,0);calm=Math.hypot(a.x-last[0],a.y-last[1])<.0004?calm+1:0;last=[a.x,a.y];calm>4?done():requestAnimationFrame(look);};look();})""")
class Thumbs:
 """Real multi-touch, so a second finger behaves as it does on glass."""
 def __init__(self,page):self.cdp=page.context.new_cdp_session(page);self.down={}
 def send(self,kind):self.cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in self.down.items()]})
 def press(self,i,x,y):self.down[i]=(x,y);self.send('touchStart')
 def move(self,i,x,y):self.down[i]=(x,y);self.send('touchMove')
 def lift(self,i):del self.down[i];self.send('touchEnd' if not self.down else 'touchMove') if not self.down else self.cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[{'x':x,'y':y,'id':n} for n,(x,y) in self.down.items()]})
def touch(browser):
 page=visit(browser,story(),viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);explore(page)
 assert page.locator('.field-hint').inner_text()=='Drag to walk'
 x0,y0=page.evaluate(at);t=Thumbs(page)
 # Left thumb walks east along the road.
 t.press(1,200,600);t.move(1,230,600);t.move(1,262,600);page.wait_for_function(f'__bey.field.sim.player.x>{x0}+1.6');assert page.locator('.field-stick.held').count()==1
 # Right thumb launches while the left one is still down, and walking goes on.
 box=page.locator('.field-act').bounding_box();x1=page.evaluate(at)[0];t.press(2,box['x']+60,box['y']+60);page.wait_for_function('__bey.field.sim.bey.mode!=="heel"');t.lift(2);page.wait_for_function(f'__bey.field.sim.player.x>{x1}+.8');t.lift(1)
 pause(page,.2);still=page.evaluate(at);pause(page,.3);assert page.evaluate(at)==still,'Letting go stops you'
 # Tap a crate: walk there and launch at it.
 def tap(find,height=.3):
  steady(page);spot=page.evaluate('([find,height])=>{const f=__bey.field,t=eval(find)(f.sim),a=f.view.above(t.x,t.y,height),r=document.getElementById("scene").getBoundingClientRect();return [r.left+a.x*r.width,r.top+a.y*r.height];}',[find,height]);page.touchscreen.tap(*spot)
 page.evaluate('()=>{const s=__bey.field.sim;Object.assign(s.player,{x:12,y:8,px:12,py:8});}')
 tap('s=>[...s.things.values()].find(t=>t.char==="c")');page.wait_for_function('__bey.field.sim.smashed>0')
 for _ in range(6):
  if page.evaluate('__bey.journey.quest[0]'):break
  page.wait_for_function('__bey.journey.quest[0]||__bey.field.sim.bey.mode==="heel"')
  if page.evaluate('__bey.journey.quest[0]'):break
  tap('s=>s.wanted()[0]');page.wait_for_function('([n,end])=>__bey.field.sim.smashed>n||__bey.field.sim.time>end',arg=page.evaluate('[__bey.field.sim.smashed,__bey.field.sim.time+6]'))
 page.wait_for_selector('.talk');assert page.evaluate('__bey.journey.quest[0]')>=1,'The finished step is saved';page.screenshot(path=str(OUT/'step-talk.png'))
 page.click('[data-journey="skip"]')
 # Come back later: the crates stay smashed and the goal has moved on.
 page.reload();page.wait_for_function('window.__bey?.screen==="home"');page.click('#play-journey');page.wait_for_function('document.body.dataset.scene==="field"');goal=page.locator('.goal-card b').inner_text();assert goal==['','Whack the windmill','Meet Tally at the ring'][page.evaluate('__bey.journey.quest[0]')],goal;assert page.evaluate('__bey.field.sim.smashed')==3
 # Tap a friend to talk.
 page.evaluate('()=>{const s=__bey.field.sim,f=s.friends.find(f=>f.id==="sora");Object.assign(s.player,{x:f.x+2,y:f.y+1,px:f.x+2,py:f.y+1});}');tap('s=>s.friends.find(f=>f.id==="sora")');page.wait_for_selector('.scene-avatar[data-portrait="sora"]');page.keyboard.press('Enter');page.wait_for_timeout(150);page.evaluate("document.querySelector('.talk [data-journey=next]')?.click()")
 page.wait_for_function('document.body.dataset.scene==="field"')
 # Their face counts as much as their feet, and the talk button stays under the right thumb.
 # A slow frame between finger down and finger up must not lose the tap.
 page.evaluate("()=>document.querySelector('.field-pad').addEventListener('pointerdown',()=>{const end=performance.now()+600;while(performance.now()<end);},{once:true})")
 page.evaluate('()=>{const s=__bey.field.sim,f=s.friends.find(f=>f.id==="sora");Object.assign(s.player,{x:f.x+2,y:f.y+2,px:f.x+2,py:f.y+2});}');tap('s=>s.friends.find(f=>f.id==="sora")',FACE);page.wait_for_selector('.scene-avatar[data-portrait="sora"]');page.click('[data-journey="skip"]')
 page.wait_for_function('document.body.dataset.scene==="field"');page.wait_for_selector('.field-act.talk');box=page.locator('.field-act').bounding_box();assert box['x']>1180/2 and box['y']>820/2,('Talk button',box);page.context.close()
def keys(browser):
 # Keys, losing focus, and a Breeze that stays found.
 desk=visit(browser,story(completed=1,choices={0:'wonder'},place=1,quest=[2,1,0,0,0,0]),viewport={'width':1280,'height':800});explore(desk)
 x0,y0=desk.evaluate(at);desk.keyboard.down('ArrowUp');desk.wait_for_function(f'__bey.field.sim.player.y<{y0}-1');desk.evaluate("window.dispatchEvent(new Event('blur'))");pause(desk,.2);still=desk.evaluate(at);pause(desk,.3);assert desk.evaluate(at)==still,'Losing focus lets go of every key';desk.keyboard.up('ArrowUp')
 desk.keyboard.press('Space');desk.wait_for_function('__bey.field.sim.bey.mode!=="heel"')
 desk.evaluate('()=>{const s=__bey.field.sim,b=s.breezes[0];Object.assign(s.player,{x:b.x,y:b.y});}');desk.wait_for_function('__bey.journey.breezes[1]>0');assert desk.locator('.breeze-count b').inner_text()=='1'
 for _ in range(12):
  if desk.evaluate('__bey.journey.breezes[1]===31'):break
  desk.evaluate('()=>{const s=__bey.field.sim;for(const t of s.things.values())if(t.breeze!==undefined&&!(s.caught>>t.breeze&1)){s.touch(t,s.bey);break;}for(const b of s.breezes)Object.assign(s.player,{x:b.x,y:b.y});for(const l of s.loot)Object.assign(l,{x:s.player.x,y:s.player.y});}');pause(desk,1.1)
 assert desk.evaluate('__bey.journey.breezes[1]')==31;assert 'ribbon' in desk.locator('.field-say').inner_text().lower()
 desk.click('[data-journey="leave-field"]');assert desk.locator('.region-card').count()==6;assert desk.evaluate('__bey.display.field===null'),'Leaving frees the island';desk.click('[data-journey="journal"]');assert desk.locator('.ribbon.full').count()==1;desk.context.close()
def calm(browser):
 # Performance mode and reduced motion: every island still draws, each its own way.
 page=visit(browser,story(completed=5,choices={0:'wonder',1:'leaves',2:'bold',3:'partner',4:'together'},place=None,quest=[2,2,1,1,2,1]),query='?quality=0',viewport={'width':844,'height':390},has_touch=True,is_mobile=True,reduced_motion='reduce');seen=set()
 for i in range(6):
  page.click(f'.region-card[data-chapter="{i}"]');page.wait_for_function('document.body.dataset.scene==="field"');page.wait_for_timeout(500);page.screenshot(path=str(OUT/f'island-{i+1}.png'))
  stats=page.evaluate("()=>({...__bey.display.stats(),fit:document.documentElement.scrollWidth<=innerWidth})");assert stats['fit'] and 20<stats['calls']<330 and stats['triangles']<450000,stats
  # A steady picture: enough different colours to be a world, not a blank or black frame.
  seen.add(page.evaluate("()=>{__bey.display.render(0);const s=document.getElementById('scene'),c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.drawImage(s,0,0,24,24);const d=x.getImageData(0,0,24,24).data,k=new Set();for(let i=0;i<d.length;i+=4)k.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));return k.size;}")>25)
  page.click('[data-journey="leave-field"]')
 assert seen=={True},seen
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
 {'touch':touch,'keys':keys,'calm':calm}[PART](browser);browser.close()
assert not errors,errors
print({'touch':'Field touch checks passed: two thumbs, tap to walk, launch and talk, saved steps and resume.','keys':'Field key checks passed: keys, focus loss, Breezes, ribbon and leaving.','calm':'Field calm checks passed: six islands in performance mode with reduced motion.'}[PART])
