"""Skybound in a real browser. tests/climb.mjs plays every route without one. Run against python -m http.server 8000.
Pass "routes", "play" or "touch" to run one part; without any, all three run side by side.
"""
import json, os, shutil, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE=os.environ.get('GAME_URL','http://127.0.0.1:8000')
OUT=Path(os.environ.get('QA_OUTPUT','/tmp/pattern-climber-qa'));OUT.mkdir(parents=True,exist_ok=True)
errors=[]
PART=sys.argv[1] if len(sys.argv)>1 else ''
if not PART:
 runs=[subprocess.Popen([sys.executable,__file__,part]) for part in ('routes','play','touch')];sys.exit(max(run.wait() for run in runs))
def ready(page):page.wait_for_function('window.patternClimberReady')
def visit(browser,save=None,**options):
 context=browser.new_context(**options);page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
 if save:page.add_init_script(f"if(!localStorage.getItem('climberSkybound'))localStorage.setItem('climberSkybound',{json.dumps(json.dumps(save))})")
 page.goto(BASE+'/beyblade-climber.html');ready(page);return page
def routes(browser):
 """Every stage with every Bey, then a long Storm Run, drawn as it goes: a bad coordinate passes the simulation but stops the canvas."""
 page=visit(browser,viewport={'width':360,'height':480});page.wait_for_function('pictureCount()>=4')
 out=page.evaluate('''()=>{window.requestAnimationFrame=()=>0;resize();const out=[];for(const blade of BLADES){progress.blade=blade.id;for(let stage=0;stage<10;stage++){startStage(stage);let frame=0;for(;frame<12000&&state==='playing';frame++){player.prevFocus=focus;autopilot();update();for(const e of events.splice(0)){show(e);happen(e);}tickBits();if(frame%5===0){look(1);drawBg();drawWorld(.5);}}look(1);drawBg();drawWorld(1);out.push({blade:blade.id,stage:stage+1,finished:state==='clear',stars:starsCollected,total:starsTotal,rescues:run.rescues,seconds:Math.round(run.frames/60),finite:platforms.every(p=>[p.x,p.y,p.w].every(Number.isFinite))});}}return out;}''')
 assert len(out)==40 and all(r['finished'] and r['finite'] and r['rescues']==0 for r in out),[r for r in out if not r['finished'] or r['rescues']]
 storm=page.evaluate('''()=>{startStorm(77);const worlds=new Set();for(let frame=0;frame<7200&&state==='playing';frame++){player.prevFocus=focus;autopilot();update();for(const e of events.splice(0)){show(e);happen(e);}tickBits();worlds.add(run.world);if(frame%6===0){look(1);drawBg();drawWorld(.5);}}
  return {metres:height(),worlds:worlds.size,kept:platforms.length,bits:bits.length,made:made.size};}''')
 assert storm['metres']>800 and storm['worlds']>=4 and storm['kept']<80 and storm['bits']<=170 and storm['made']<=60,storm   # nothing piles up on a long run
 (OUT/'routes.json').write_text(json.dumps({'routes':out,'storm':storm},indent=1))
def play(browser):
 """The way through the game with a keyboard: menus, a stage, a miss, a clear, a Storm Run, saves."""
 page=visit(browser,viewport={'width':1280,'height':860})
 assert page.locator('[data-stage]').count()==10 and page.locator('[data-stage]:not([disabled])').count()==1
 assert page.locator('[data-blade]').first.get_attribute('data-blade')=='pattern' and page.locator('[data-blade="pattern"]').get_attribute('aria-pressed')=='true'
 page.screenshot(path=str(OUT/'home-desktop.png'));assert page.evaluate("state==='demo'&&canvas.width>0")
 for tab in ['map','storm','blades']:page.click(f'.dock-tab[data-tab={tab}]');assert page.locator(f'#{tab}-view').is_visible();page.screenshot(path=str(OUT/f'{tab}-desktop.png'))
 assert page.locator('[data-trail="petal"]').is_disabled()
 assert page.evaluate("TRAILS.every(t=>patternAccounts.write('climberSkybound',{...progress,trail:t.id})&&patternAccounts.read('climberSkybound').trail===t.id)&&BLADES.every(b=>patternAccounts.write('climberSkybound',{...progress,blade:b.id})&&patternAccounts.read('climberSkybound').blade===b.id)&&saveProgress()===undefined")   # every choice survives the save
 page.click('[data-blade="nimbus"]');page.reload();ready(page);assert page.locator('[data-blade="nimbus"]').get_attribute('aria-pressed')=='true'
 page.click('#continue-button');page.keyboard.press('Space');page.wait_for_function('run.bursts===1');assert page.locator('#coach').is_visible()
 page.click('#climber-pause');before=page.evaluate('run.frames');page.wait_for_timeout(150);assert before==page.evaluate('run.frames')
 page.click('#climber-paused');page.evaluate("window.dispatchEvent(new Event('blur'))");assert page.evaluate('paused') and page.locator('#pause-dialog').is_visible();page.keyboard.press('Escape');assert not page.evaluate('paused')
 # Stop the clock from here: every step below is taken by hand.
 page.evaluate('window.requestAnimationFrame=()=>0');page.wait_for_timeout(120)
 step='const step=()=>{player.prevFocus=focus;update();for(const e of events.splice(0)){show(e);happen(e);}};const sink=()=>{for(let i=0;i<60&&state==="playing";i++){player.bubble=false;player.rocket=0;run.storm=player.y-60;step();}};'
 # A miss is a recoverable event: checkpoint, stars and Burst survive it.
 miss=page.evaluate('()=>{'+step+'''startStage(2);checkpoint=platforms.find(p=>p.type==='checkpoint');collectStars[0].collected=true;starsCollected=1;player.y=focus+900;step();return {rescues:run.rescues,stars:starsCollected,off:Math.abs(player.x-checkpoint.x-checkpoint.w/2),energy:player.energy};}''')
 assert miss['rescues']==1 and miss['stars']==1 and miss['energy']==100 and miss['off']<1,miss
 # The same time gives the same climb at any refresh rate.
 timing=page.evaluate('''()=>{const out=[];for(const hz of [30,60,120]){startStage(0);lastTick=0;accumulator=0;loop(1000);for(let i=1;i<=hz*2;i++)loop(1000+i*1000/hz);out.push({frames:run.frames,y:player.y});}return out;}''')
 assert max(t['frames'] for t in timing)-min(t['frames'] for t in timing)<=1 and max(t['y'] for t in timing)-min(t['y'] for t in timing)<10,timing
 # A clear pays gems once, saves its medals and opens the next stage.
 won=page.evaluate('()=>{'+step+"startStage(0);const before=progress.gems;for(let i=0;i<9000&&state==='playing';i++){autopilot();step();}return {state,gems:run.gems,gained:progress.gems-before,total:progress.gems,medals:progress.medals[0]};}")
 assert won['state']=='clear' and won['gained']==won['gems']>0 and won['medals']&5==5,won
 page.wait_for_selector('#result-dialog[open]');page.wait_for_timeout(900);page.screenshot(path=str(OUT/'result.png'));page.click('#result-map');assert page.locator('#map-view').is_visible() and page.locator('[data-stage]:not([disabled])').count()==2
 assert page.evaluate('progress.gems')==won['total']   # going home does not pay again
 assert page.evaluate("()=>{progress.medals[0]=7;startStage(0);run.rescues=1;starsCollected=0;finishStage();return progress.medals[0]}")==7
 page.wait_for_selector('#result-dialog[open]');page.click('#result-map')
 # Storm Run: a best is kept, a worse run never lowers it, a friend is named, Run again starts at once.
 storm=page.evaluate('()=>{'+step+"startStorm(5);for(let i=0;i<1500;i++){autopilot();step();}sink();return {state,metres:height(),best:progress.best};}")
 assert storm['state']=='over' and storm['best']==storm['metres']>50,storm
 page.wait_for_selector('#result-dialog[open]');assert page.locator('#result-title').inner_text().upper()==f"{storm['metres']} M" and page.locator('.new-best').count()==0   # nothing to beat the first time
 page.screenshot(path=str(OUT/'storm-result.png'));page.click('#next-button');assert page.evaluate("state==='playing'&&mode==='storm'&&!run.gems")
 # The next world's sky is painted a stroke a frame, long before the climb gets there: all at once it froze the picture.
 assert page.evaluate("()=>{lastTick=0;for(let i=1;i<=24;i++)loop(1000+i*1000/60);return made.has(skyKey(1,...skySize()))}")
 page.evaluate('()=>{'+step+'for(let i=0;i<300;i++){autopilot();step();}sink();}');assert page.evaluate("state==='over'") and page.evaluate('progress.best')==storm['best'];page.wait_for_selector('#result-dialog[open]');page.click('#result-map');assert page.locator('#storm-view').is_visible()
 page.evaluate("()=>{progress.medals.fill(1);progress.gems=700;saveProgress();}");page.reload();ready(page)
 assert page.locator('[data-stage]:not([disabled])').count()==10 and page.locator('#rank-name').text_content()=='God' and page.locator('#storm-best').text_content()==f"{storm['best']} m"
 page.click('.dock-tab[data-tab=blades]');page.click('[data-trail="petal"]');assert page.evaluate("JSON.parse(localStorage.getItem('climberSkybound')).trail")=='petal'
 # A save from the first Skybound keeps its medals and Bey.
 old=visit(browser,{'version':1,'medals':[7,3],'blade':'volt','sound':False,'reduced':False});assert old.locator('#medal-total').inner_text()=='5' and old.locator('[data-blade=volt]').get_attribute('aria-pressed')=='true' and old.evaluate('progress.sound')
 # Reduced motion: a still picture behind the menus, no shaking or confetti in play.
 still=visit(browser,reduced_motion='reduce');assert still.evaluate('progress.reduced') and still.evaluate("getComputedStyle(document.querySelector('.shine')).animationName")=='none'
 before=still.evaluate('run.frames');still.wait_for_timeout(400);assert still.evaluate('run.frames')==before
 still.click('#continue-button');still.evaluate("()=>{LOOKS.clear({x:200,y:300});bump(9);}");assert still.evaluate("bits.every(b=>b.kind==='ring')&&shake===0")
 # Storage failure must not prevent a playable session.
 blocked=browser.new_page();blocked.add_init_script("Storage.prototype.setItem=function(){throw new Error('Storage disabled')}");blocked.goto(BASE+'/beyblade-climber.html');ready(blocked)
 blocked.click('.dock-tab[data-tab=blades]');blocked.click('[data-blade="volt"]');blocked.click('.dock-tab[data-tab=climb]');assert blocked.locator('.storage-notice').is_visible();blocked.click('#continue-button');assert blocked.evaluate('state')=='playing'
 # Install to the home screen: every icon the manifest names is really there.
 for path in ['index.html','beyblade-climber.html']:
  page.goto(BASE+'/'+path);install=page.evaluate('''async()=>{const url=new URL(document.querySelector('link[rel=manifest]').getAttribute('href'),location.href),m=await(await fetch(url)).json();const files=[m.start_url,...m.icons.map(i=>i.src),...m.shortcuts.map(s=>s.url),document.querySelector('link[rel=apple-touch-icon]').href];return {sizes:m.icons.map(i=>i.sizes+' '+i.purpose),missing:(await Promise.all(files.map(async f=>(await fetch(new URL(f,url))).ok?'':f))).filter(Boolean)};}''')
  assert not install['missing'] and any('512' in s and 'maskable' in s for s in install['sizes']),install
CONTROLS=['#left-button','#right-button','#drop-button','#burst-button']
def touch(browser):
 """Two thumbs, and every phone and tablet both ways up."""
 page=visit(browser,viewport={'width':390,'height':664},is_mobile=True,has_touch=True);page.tap('#continue-button');page.wait_for_timeout(200)
 cdp=page.context.new_cdp_session(page)
 def finger(selector,i):
  box=page.locator(selector).bounding_box();return {'x':box['x']+box['width']/2,'y':box['y']+box['height']/2,'id':i}
 send=lambda kind,*points:cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':list(points)})
 # Burst must fire while another finger still holds a direction. Browsers send no click for a second finger.
 steer,tap=finger('#right-button',1),finger('#burst-button',2)
 send('touchStart',steer);page.wait_for_function('held.right');send('touchStart',steer,tap);page.wait_for_function('run.bursts===1')
 # The thumb slides to the other arrow without lifting.
 send('touchMove',{**finger('#left-button',1)},tap);page.wait_for_function('held.left&&!held.right');send('touchEnd');page.wait_for_function('!held.left&&!held.right');assert page.evaluate('run.bursts')==1
 # Holding the sky steers too, and a cancelled touch lets go.
 sky={'x':40,'y':300,'id':3};send('touchStart',sky);page.wait_for_function('touchSide===-1');send('touchCancel');page.wait_for_function('touchSide===0')
 page.evaluate('paused=true')
 for w,h in [(390,664),(844,340),(320,568),(568,320),(412,915),(915,412),(744,1133),(1133,744),(820,1180),(1180,820),(1024,1366),(1366,1024)]:
  page.set_viewport_size({'width':w,'height':h});page.evaluate('()=>{buildStage(3);enter();$("stage-title").textContent=STAGES[3].name;paused=true;}');page.wait_for_timeout(60)
  # Where the climb is on the screen: the 400-wide column, above the thumbs when upright and between them when sideways.
  climb=page.evaluate('()=>{look(1);const k=innerWidth/view.W2,feet=Math.max(...platforms.slice(0,3).map(p=>p.y));return {left:view.left*k,right:(view.left+W)*k,bottom:(view.H-view.pad)*k,ground:(feet-camera)*k,start:(player.y-camera)*k,wide:view.wide,sharp:canvas.width/innerWidth};}')
  assert climb['left']>=-1 and climb['right']<=w+1 and 0<climb['start']<climb['bottom'] and climb['ground']<=climb['bottom']+1,(w,h,climb)
  boxes=[page.locator(s).bounding_box() for s in CONTROLS]
  for selector,box in zip(CONTROLS,boxes):
   assert box['width']>=56 and box['height']>=56 and box['x']>=0 and box['x']+box['width']<=w and box['y']+box['height']<=h,(w,h,selector,box)
   if climb['wide']:assert box['x']+box['width']<=climb['left']+30 or box['x']>=climb['right']-30,(w,h,selector,'covers the climb',box,climb)
   else:assert box['y']>=climb['bottom']-1,(w,h,selector,'covers the climb',box,climb)
  for i,a in enumerate(boxes):
   for b in boxes[i+1:]:assert a['x']+a['width']<=b['x'] or b['x']+b['width']<=a['x'] or a['y']+a['height']<=b['y'] or b['y']+b['height']<=a['y'],(w,h,'controls overlap',a,b)
  pause=page.locator('#climber-pause').bounding_box();assert pause['width']>=48 and pause['x']>=0 and pause['y']>=0
  assert page.evaluate("['#game','#steer','#burst-button','#drop-button'].every(s=>{const c=getComputedStyle(document.querySelector(s));return c.touchAction==='none'})&&getComputedStyle(document.getElementById('game')).userSelect==='none'&&document.documentElement.scrollHeight<=innerHeight&&document.documentElement.scrollWidth<=innerWidth"),(w,h)
  page.evaluate('()=>{drawBg();drawWorld(1);}');page.screenshot(path=str(OUT/f'play-{w}x{h}.png'))
  # Menus fit the same screens: nothing cut off, nothing too small for a thumb.
  page.evaluate("paused=false;showHome('climb')")
  for tab in ['climb','map','storm','blades']:
   page.tap(f'.dock-tab[data-tab={tab}]')
   bad=page.evaluate('''()=>[...document.querySelectorAll('#menu button,#menu a')].filter(e=>e.offsetParent||getComputedStyle(e).position==='fixed').map(e=>[e.id||e.className,e.getBoundingClientRect()]).filter(([,r])=>r.width&&(r.width<47.5||r.height<47.5||r.left<-1||r.right>innerWidth+1)).map(([n,r])=>[n,Math.round(r.left),Math.round(r.right),Math.round(r.width),Math.round(r.height)])''');assert not bad,(w,h,tab,bad)
  page.tap('.dock-tab[data-tab=storm]');page.locator('#storm-start').scroll_into_view_if_needed();run=page.locator('#storm-start').bounding_box();dock=page.locator('.dock').bounding_box();assert run['y']+run['height']<=dock['y']+1,(w,h,run,dock)
  page.tap('.dock-tab[data-tab=climb]');page.evaluate('document.getAnimations().forEach(a=>a.effect.getTiming().iterations===Infinity||a.finish())');go,card,dock=(page.locator(s).bounding_box() for s in ['#continue-button','#storm-card','.dock']);assert go['y']>50 and go['y']+go['height']<=dock['y'] and card['y']+card['height']<=dock['y'],(w,h,go,card)
  page.screenshot(path=str(OUT/f'home-{w}x{h}.png'));page.evaluate("showTab('map')");assert page.evaluate("(()=>{const r=document.querySelector('.stage-node.next').getBoundingClientRect();return r.top>40&&r.bottom<document.querySelector('.dock').getBoundingClientRect().top+30})()"),(w,h)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox'])
 {'routes':routes,'play':play,'touch':touch}[PART](browser);browser.close()
assert not errors,errors
print({'routes':'Skybound route checks passed: 40 drawn stage runs and one long Storm Run.','play':'Skybound play checks passed: menus, a miss, timing, gems, medals, Storm Run, old saves, reduced motion, blocked storage and install files.','touch':'Skybound touch checks passed: two thumbs, sliding, 12 screens for play and menus.'}[PART])
