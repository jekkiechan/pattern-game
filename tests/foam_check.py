"""Foam Rush in a real browser. tests/foam.mjs plays every mission without one. Run against python -m http.server 8000.
Pass "play", "touch", "rooms" or "modes" to run one part; without any, all four run side by side.
"""
import json, subprocess, sys
from browser_common import BASE, OUT, TOUCH, errors, fits, inside, observe, run
PART=sys.argv[1] if len(sys.argv)>1 else ''
if not PART:
 runs=[subprocess.Popen([sys.executable,__file__,part]) for part in ('play','touch','rooms','modes')];sys.exit(max(r.wait() for r in runs))
HALF={'version':1,'stars':[7,3,1,1,1,1,0,0,0],'hero':'pattern','best':7,'sound':False,'reduced':False,'low':False}
def visit(browser,save=None,query='',init=None,**options):
 context=browser.new_context(**options);page=context.new_page();observe(page)
 if save:page.add_init_script(f"if(!localStorage.getItem('foamRush'))localStorage.setItem('foamRush',{json.dumps(json.dumps(save))})")
 if init:page.add_init_script(init)
 page.goto(BASE+'/foam-rush.html'+query);ready(page);return page
def ready(page):page.wait_for_function("window.foamRush?.view&&!document.getElementById('play-button').disabled&&!document.getElementById('splash')")
# The bot plays the page's own game, as fast as the machine can, until `until` is true. Then the page goes on by itself.
AUTO='''async([until,skill])=>{const {bot}=await import('/src/foamrush/bot.js'),g=foamRush.game,f=new Function('g','return '+until);let n=0;
 while(!f(g)&&n++<40000&&!['won','down'].includes(g.state)){bot(g,skill);if(g.state==='pick')break;g.step();if(g.events.length>120)g.events.splice(0,60);}
 Object.assign(g.input,{x:0,z:0,fire:false});return {state:g.state,wave:g.wave,time:g.time,hp:g.hero.hp};}'''
def auto(page,until,skill=1):return page.evaluate(AUTO,[until,skill])
def start(page,what):page.evaluate("s=>document.querySelector(s).click()",what);page.wait_for_function("foamRush.game&&foamRush.game.mode!=='demo'&&!document.getElementById('play-screen').hidden")
def saved(page):return page.evaluate("JSON.parse(localStorage.getItem('foamRush'))")
def count(page):return page.evaluate('foamRush.game.toys.length')

def play(browser):
 """The way through the game with keys and mouse: first lessons, pause, losing focus, a win, a new hero, a loss, Endless."""
 page=visit(browser,viewport={'width':1280,'height':800})
 assert page.locator('#play-button').is_visible() and 'MISSION 1' in page.locator('#play-view').inner_text().upper() and page.evaluate('patternAtRest()')
 page.screenshot(path=str(OUT/'foam-home.png'))
 for tab in ('missions','rush','heroes'):
  page.click(f'.dock-tab[data-tab={tab}]');assert page.locator(f'#{tab}-view').is_visible() and not page.evaluate('patternAtRest()')
 heroes=page.locator('.hero-face');assert heroes.count()==4 and heroes.first.get_attribute('data-hero')=='pattern' and heroes.first.get_attribute('aria-pressed')=='true'
 page.click('[data-hero=wren]');assert 'MISSION 6' in page.locator('#hero-go').inner_text().upper();page.click('#hero-go');assert page.locator('#missions-view').is_visible() or not page.locator('#play-screen').is_hidden()   # a locked hero says how to win them
 if page.locator('#missions-view').is_visible():assert page.locator('[data-mission]:not([disabled])').count()==1
 page.click('.dock-tab[data-tab=play]');page.click('#play-button');page.wait_for_function("!document.getElementById('play-screen').hidden");assert not page.evaluate('patternAtRest()')
 # The first mission teaches by doing: move, blast, roll. Each step waits for the real thing.
 page.wait_for_function("!document.getElementById('coach').hidden");first=page.locator('#coach-words').inner_text();x=page.evaluate('foamRush.game.hero.x')
 page.keyboard.down('KeyD');page.wait_for_function('x=>foamRush.game.hero.x>x+2.6',arg=x);page.keyboard.up('KeyD');page.wait_for_function('t=>document.getElementById("coach-words").textContent!==t',arg=first)
 page.keyboard.down('KeyF');page.wait_for_function('foamRush.game.stats.darts>2');page.keyboard.up('KeyF')
 page.keyboard.press('Space');page.wait_for_function("foamRush.game.hero.roll>0||foamRush.game.hero.rest>0")
 # Point and press with the mouse: the hero looks there.
 box=page.evaluate("(()=>{const h=foamRush.game.hero,p=foamRush.view.project(h.x,.5,h.z);return [p.x??p[0],p.y??p[1]]})()");page.mouse.move(box[0],box[1]-180);page.mouse.down();page.wait_for_function("Math.sin(foamRush.game.hero.face)<-.9");page.mouse.up()
 # Pause freezes everything; so does looking away.
 page.keyboard.press('KeyP');page.wait_for_selector('#pause-dialog[open]');t=page.evaluate('foamRush.game.time');page.wait_for_timeout(300);assert page.evaluate('foamRush.game.time')==t
 page.click('#resume-button');page.wait_for_function('t=>foamRush.game.time>t',arg=t);page.evaluate("window.dispatchEvent(new Event('blur'))");page.wait_for_selector('#pause-dialog[open]');page.click('#resume-button')
 # Win, save, reload: the stars are still there and the next mission is open.
 assert auto(page,'false')['state']=='won';page.wait_for_selector('#result-dialog[open]');assert 'ALL CALM' in page.locator('#result-title').inner_text().upper() and page.locator('#next-button').is_visible();page.wait_for_timeout(700);page.screenshot(path=str(OUT/'foam-won.png'))
 assert saved(page)['stars'][0]&1;page.reload();ready(page);assert 'MISSION 2' in page.locator('#play-view').inner_text().upper()
 # Mission 2 wins Zip. The result says so, and the tile opens.
 page.click('#play-button');page.wait_for_function("foamRush.game.mission===1");done=auto(page,'false');assert done['state']=='won',done;page.wait_for_selector('#result-dialog[open]');assert 'ZIP' in page.locator('#result-dialog').inner_text().upper()
 page.click('#result-leave');page.click('.dock-tab[data-tab=heroes]');page.click('[data-hero=zip]');page.click('#hero-go');page.click('#play-button');page.wait_for_function("foamRush.game?.def.id==='zip'");assert saved(page)['hero']=='zip'
 # A worse try never takes a star away.
 best=visit(browser,{**HALF,'stars':[7]*9},viewport={'width':1280,'height':800});start(best,'[data-mission="0"]');best.evaluate("()=>{const g=foamRush.game;g.stats.hits=9;g.win();}");best.wait_for_selector('#result-dialog[open]');assert saved(best)['stars'][0]==7
 # A loss says what hit you, and Again starts at once.
 lost=visit(browser,HALF,viewport={'width':1280,'height':800});start(lost,'[data-mission="3"]')
 lost.evaluate("()=>{const g=foamRush.game;g.rest=1e9;g.hero.hp=1;g.hero.safe=0;g.who='pepper';g.ouch(g.hero.x+1,g.hero.z);}");lost.wait_for_selector('#result-dialog[open]');assert 'PEPPER' in lost.locator('#result-dialog').inner_text().upper(),lost.locator('#result-dialog').inner_text()
 lost.wait_for_timeout(700);lost.screenshot(path=str(OUT/'foam-lost.png'));lost.click('#next-button');lost.wait_for_function("!document.querySelector('dialog[open]')&&foamRush.game.state==='play'&&foamRush.game.hero.hp===foamRush.game.maxHearts")
 return ['menus','THE PATTERN first','first lessons','keys and mouse','pause and lost focus','win, stars, new hero','stars never lost','a loss says why'],{}

def touch(browser):
 """Every size, both ways up: the controls are big enough, inside the screen, and two thumbs work at once."""
 page=visit(browser,HALF,viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 for w,h in TOUCH:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(120)
  for tab in ('play','missions','rush','heroes'):
   page.evaluate("t=>document.querySelector(`.dock-tab[data-tab=${t}]`).click()",tab);fits(page,(w,h,tab))
  page.evaluate("document.querySelector('.dock-tab[data-tab=play]').click()");inside(page,['#play-button','#settings-button','.dock-tab[data-tab=play]'],44,(w,h));clash=page.evaluate("""()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),a=r('#play-button'),b=r('#play-view .logo, #play-view h1 img, .foam-logo')||{};return b.height&&a.top<b.bottom-4&&a.bottom>b.top+4&&a.left<b.right-4&&a.right>b.left+4}""") if page.locator('.foam-logo, #play-view h1 img').count() else False;assert not clash,(w,h,'logo under the button')
 page.set_viewport_size({'width':390,'height':844});start(page,'[data-mission="3"]');page.evaluate('()=>{foamRush.game.ouch=()=>{};}')   # nobody is playing: on a slow machine the toys would win before the last size
 for w,h in TOUCH:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(150);fits(page,(w,h));inside(page,['#pause-button','#fire-button','#roll-button','#special-button'],48,(w,h))
  apart=page.evaluate("""()=>{const r=['#fire-button','#roll-button','#special-button','#stick','#pause-button'].map(q=>document.querySelector(q).getBoundingClientRect());return r.every((a,i)=>r.every((b,j)=>j<=i||Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2)>(a.width+b.width)/2-6))}""");assert apart,(w,h,'buttons touch each other')
  shown=page.evaluate("""()=>{const h=foamRush.game.hero,p=foamRush.view.project(h.x,.6,h.z),x=p.x??p[0],y=p.y??p[1],r=document.querySelector('.pads').getBoundingClientRect();return x>0&&x<innerWidth&&y>0&&y<innerHeight}""");assert shown,(w,h,'the hero is off the screen')
  if (w,h) in [(390,844),(844,390),(1180,820)]:page.screenshot(path=str(OUT/f'foam-play-{w}.png'))
 # One thumb runs while the other blasts, rolls and aims: nothing waits for a click.
 page.set_viewport_size({'width':844,'height':390});page.wait_for_timeout(200);assert page.evaluate('foamRush.game.state')=='play';out=page.evaluate("""async()=>{const g=foamRush.game,f=document.getElementById('play-screen'),at=(q)=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},
  send=(el,type,id,x,y)=>el.dispatchEvent(new PointerEvent(type,{pointerId:id,pointerType:'touch',button:0,clientX:x,clientY:y,bubbles:true,cancelable:true})),until=async f=>{for(let i=0;i<900&&!f();i++)await new Promise(requestAnimationFrame);return f()};
  g.rest=1e9;g.queue=[];g.toys=[];[g.hero.x,g.hero.z]=g.map.start;/* the toys pushed him about */const x=g.hero.x,[fx,fy]=at('#fire-button'),fire=document.getElementById('fire-button'),roll=document.getElementById('roll-button'),darts=g.stats.darts;
  send(f,'pointerdown',1,110,290);send(f,'pointermove',1,160,290);const ran=await until(()=>g.hero.x>x+.7);send(fire,'pointerdown',2,fx,fy);const shot=await until(()=>g.stats.darts>darts+1);
  send(fire,'pointermove',2,fx,fy-60);const aimed=await until(()=>Math.sin(g.hero.face)<-.9);send(roll,'pointerdown',3,...at('#roll-button'));const rolled=await until(()=>g.hero.roll>0);const still=g.input.x>.5;
  send(f,'pointerup',1,160,290);send(fire,'pointerup',2,fx,fy);const n=await until(()=>g.input.x===0&&!g.input.fire);return {ran,shot,aimed,rolled,still,stops:n};}""");assert all(out.values()),out
 return ['every size, both ways','48 px controls','nothing overlaps','hero always in the picture','two thumbs at once'],{'sizes':len(TOUCH)}

def rooms(browser):
 """All nine missions and the Endless Rush drawn as they are played: a bad shape passes the simulation but breaks the picture."""
 page=visit(browser,{**HALF,'stars':[1]*9,'low':True},viewport={'width':480,'height':360})
 page.evaluate("()=>{window.requestAnimationFrame=()=>0;}");page.wait_for_timeout(100)
 out=page.evaluate("""async()=>{const {bot}=await import('/src/foamrush/bot.js'),heroes=['pattern','zip','mallow','wren'],out=[],info=foamRush.view.renderer?.info;
  for(let mission=0;mission<9;mission++){document.querySelector(`[data-mission="${mission}"]`).click();const g=foamRush.game,v=foamRush.view;let n=0,drawn=0;if(g.mission!==mission)return ['did not start '+mission];
   while(n++<60*200&&!['won','down'].includes(g.state)){bot(g,1);g.step();if(n%40===0){v.tell(g.events);v.draw(1,1/20);g.events.length=0;drawn++;}}
   v.tell(g.events);v.draw(1,1/20);g.events.length=0;out.push({mission,state:g.state,drawn,geometries:info?.memory.geometries,textures:info?.memory.textures,calls:info?.render.calls});}
  return out;}""")
 assert len(out)==9 and all(o['state']=='won' and o['drawn']>10 for o in out),out
 assert out[8]['geometries'] is None or out[8]['geometries']<out[2]['geometries']*2.2,out   # rooms are thrown away, not piled up
 assert all((o['calls'] or 0)<260 for o in out),out
 return ['nine missions drawn','memory is given back'],{'rooms':out}

def modes(browser):
 """The flat picture, reduced motion, performance mode, blocked storage, an Endless wave with its parts."""
 flat=visit(browser,HALF,'?renderer=2d',viewport={'width':844,'height':390},has_touch=True,is_mobile=True);assert flat.evaluate('!foamRush.view.renderer');flat.screenshot(path=str(OUT/'foam-flat-home.png'));start(flat,'[data-mission="4"]');auto(flat,'g.toys.length>3&&g.time>6');flat.wait_for_timeout(500);flat.screenshot(path=str(OUT/'foam-flat.png'));t=flat.evaluate('foamRush.game.time');flat.wait_for_function('t=>foamRush.game.time>t',arg=t)
 # A lost picture comes back flat, in the same game.
 lost=visit(browser,HALF,viewport={'width':640,'height':480});start(lost,'[data-mission="0"]');gone=lost.evaluate("()=>{const c=document.querySelector('canvas'),x=foamRush.view.renderer?.getContext().getExtension('WEBGL_lose_context');if(!x)return false;x.loseContext();return true;}")
 if gone:lost.wait_for_function("!foamRush.view.renderer");t=lost.evaluate('foamRush.game.time');lost.evaluate("document.querySelector('#pause-dialog[open] #resume-button')?.click()");lost.wait_for_function('t=>foamRush.game.time>t',arg=t)
 still=visit(browser,viewport={'width':640,'height':480},reduced_motion='reduce');assert still.evaluate("foamRush.view.motion===false&&document.body.classList.contains('reduced-motion')");start(still,'[data-mission="0"]');auto(still,'g.balls.length>0');t=still.evaluate('foamRush.game.time');still.wait_for_function('t=>foamRush.game.time>t',arg=t)
 # The first lesson holds back the first wave only. Held on the last one, the game would ask for a wave that is not there.
 late=visit(browser,viewport={'width':640,'height':480});late.click('#play-button');late.wait_for_function('foamRush.game?.mission===0');late.evaluate("()=>{const g=foamRush.game;g.rest=0;g.wave=4;g.queue=['scuttle'];g.hero.safe=1e9;g.hero.x=g.map.start[0]+4;}");t=late.evaluate('foamRush.game.time');late.wait_for_function('t=>foamRush.game.time>t+1.5',arg=t);assert late.evaluate('foamRush.game.wave')==4
 # Settings are kept, and performance mode really draws less.
 page=visit(browser,HALF,viewport={'width':900,'height':700});page.click('#settings-button');page.wait_for_selector('#settings-dialog[open]');page.evaluate("()=>{for(const i of ['sound','motion','gauge'])document.querySelector(`#settings-dialog [data-switch=${i}]`).click();}");now=saved(page);assert [now['sound'],now['reduced'],now['low']]==[True,True,True],now;page.evaluate("document.querySelector('#settings-dialog .dialog-close').click()");page.reload();ready(page);assert saved(page)['low']
 # Endless: a part after the wave, by key; it counts, and the best wave is kept after the run.
 start(page,'#rush-start');assert auto(page,"g.state==='pick'")['state']=='pick';page.wait_for_selector('#parts-dialog[open]');assert page.locator('.part').count()==3;page.wait_for_timeout(700);page.screenshot(path=str(OUT/'foam-parts.png'));name=page.locator('.part').nth(1).get_attribute('data-part');page.keyboard.press('2');page.wait_for_function('n=>foamRush.game.parts[n]===1',arg=name)
 page.evaluate("()=>{const g=foamRush.game;g.wave=12;g.hero.hp=1;g.hero.safe=0;g.hero.roll=0;g.who='scuttle';g.ouch(g.hero.x+1,g.hero.z);}");page.wait_for_selector('#result-dialog[open]');assert saved(page)['best']==12 and '12' in page.locator('#result-dialog').inner_text()
 # Blocked storage must not stop play, and the page says stars will not stay.
 blocked=visit(browser,init="Storage.prototype.setItem=function(){throw new Error('Storage disabled')}",viewport={'width':640,'height':700});blocked.click('#play-button');blocked.wait_for_function("foamRush.game?.mission===0");blocked.evaluate('()=>foamRush.game.win()');blocked.wait_for_selector('#result-dialog[open]');assert blocked.locator('.storage-notice').count() or 'save' in blocked.locator('body').inner_text().lower()
 # The arcade and the guide both know this game.
 page.goto(BASE+'/index.html');page.wait_for_function('window.patternArcadeReady');assert '9 / 27 stars' in page.locator('#foam-progress').inner_text() and 'wave 12' in page.locator('#foam-progress').inner_text(),page.locator('#foam-progress').inner_text();page.click('.game.foam');ready(page)
 page.goto(BASE+'/how-to-play.html#foamrush');page.wait_for_function("document.documentElement.dataset.guide==='ready'");assert page.locator('#foamrush .move').count()==6 and page.evaluate("[...document.querySelectorAll('#foamrush [data-icon]')].every(e=>e.innerHTML)")
 return ['flat picture','lost picture','reduced motion','settings kept','parts and best wave','blocked storage','arcade card and guide'],{}

run('foam '+PART,{'play':play,'touch':touch,'rooms':rooms,'modes':modes}[PART])
