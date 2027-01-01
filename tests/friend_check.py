"""Playing a friend, in real browsers: two devices over WebRTC, then two seats on one screen.
Run node tests/account-server.mjs first (rooms live in its database); set GAME_URL if it is not on port 8000.
Give `online`, `versions`, `table`, `hands` or `graphics` to run one part."""
import os, shutil, sys, time
from playwright.sync_api import sync_playwright
from browser_common import BASE, OUT, TOUCH, errors, bad, observe, load, screen, inside, fits, flick
part=sys.argv[1] if len(sys.argv)>1 else ''
duel='__bey.friends.duel'
def device(b,name='',size=(390,844),**kw):
 c=b.new_context(viewport={'width':size[0],'height':size[1]},has_touch=True,is_mobile=True,**kw)
 if name:c.add_init_script("if(location.host&&!localStorage.patternTrainerJourney)localStorage.patternTrainerJourney=JSON.stringify({version:1,name:%r,starter:0,completed:0,choices:{},scene:null})"%name)
 p=c.new_page();observe(p);return p
def both(pages,js):
 for p in pages:p.wait_for_function(js)
def skip(p):p.evaluate("()=>__bey.entrance.playing&&__bey.entrance.finish()")
# Weaken one blade on both devices before the launch, so a round ends at once and still ends the same way.
def rig(pages,loser):
 both(pages,"__bey.screen==='battle'&&__bey.match.state==='ready'")
 for p in pages:p.evaluate(f'(i)=>{{{duel}.raw.blades[i].spin=.01}}',loser)
def rip(pages):
 for p in pages:skip(p);p.tap('#auto-launch')
 both(pages,"__bey.match.state!=='ready'")
def same(a,b):
 marks=[dict(p.evaluate(f'[...{duel}.sync.digests]')) for p in (a,b)];shared=marks[0].keys()&marks[1].keys()
 assert shared and all(marks[0][k]==marks[1][k] for k in shared),marks
def online(b):
 a=device(b,'Uncle');g=device(b,'Nephew',(844,390));pages=[a,g]
 load(a);a.tap('#play-friend');screen(a,'friend');a.tap('[data-do=host]');a.wait_for_selector('#send-link:enabled')
 code=a.evaluate('__bey.friends.code');assert a.locator('#code-tiles').inner_text().split()==list(code);inside(a,['#send-link','#friend-screen .back-button'],48,'code')
 # Wrong letters say so and keep the box; the right ones, typed small, get in.
 load(g);g.tap('#play-friend');g.fill('#friend-code','bbbb' if code!='BBBB' else 'cccc');g.tap('#friend-join');g.wait_for_selector('#friend-note:has-text("Check the letters")')
 g.fill('#friend-code',code.lower());g.wait_for_timeout(2600);asked=[];g.on('request',lambda r:asked.append(r.url) if '/api/room/' in r.url else None)
 g.tap('#friend-join');both(pages,"__bey.friends.page==='lobby'");assert len(asked)<=3,('one note there, one back',asked)
 assert 'Nephew' in a.locator('#friend-theirs').inner_text().title() and 'Uncle' in g.locator('#friend-theirs').inner_text().title()
 # The host picks the arena, each player their own blade.
 a.tap('[data-arena=glacier]');g.wait_for_selector('#friend-arena:has-text("Frost Circuit")');assert not g.locator('[data-arena]').count()
 g.tap('#friend-mine');assert g.locator('#friend-blades-list [data-id]').count()==4,'only blades you own';g.locator('#friend-blades-list [data-id]').first.tap();picked=g.evaluate(duel+'.me.blade');a.wait_for_function(f'(id)=>{duel}.friend.blade===id',arg=picked)
 g.tap('#friend-go');a.wait_for_selector('#friend-theirs .good');assert a.evaluate("__bey.screen")=='friend';a.tap('#friend-go');both(pages,"__bey.screen==='battle'")
 assert a.evaluate('__bey.match.blades.map(b=>b.id)')==g.evaluate('__bey.match.blades.map(b=>b.id)')[::-1];assert g.evaluate('__bey.match.arena')=='glacier'
 # Nobody drops before both have pulled.
 skip(a);a.tap('#auto-launch');a.wait_for_selector('#friend-wait:has-text("Nephew to launch")');assert a.evaluate('__bey.match.state')=='ready';skip(g);g.tap('#auto-launch');both(pages,"__bey.match.time>.6")
 assert g.locator('#opponent-who').inner_text()=='UNCLE' and a.locator('#foe-label').inner_text()=='NEPHEW'
 # What one player presses happens on both devices, in the mirror. Their own blade does not wait for the other device.
 g.evaluate("()=>{const w=__bey.friends.duel.wire,send=w.fast.bind(w);w.fast=()=>{};window.speak=()=>{w.fast=send;};}");g.dispatch_event('#dash-button','pointerdown',{'button':0});g.wait_for_function(duel+'.raw.blades[1].stats.dashes===1');assert a.evaluate(duel+'.raw.blades[1].stats.dashes')==0
 g.evaluate('speak()');a.wait_for_function(duel+'.raw.blades[1].stats.dashes===1');assert g.evaluate('__bey.match.blades[0].stats.dashes')==1
 g.mouse.move(600,250);g.mouse.down();a.wait_for_function(duel+'.raw.blades[1].steer!==null');at=a.evaluate(duel+'.raw.blades[1].steer');mine=g.evaluate('__bey.display.point(600,250)');assert abs(at['x']+mine['x'])<.02 and abs(at['z']-mine['z'])<.02,(at,mine);g.mouse.up()
 # A pause holds both, and says who.
 a.tap('#pause-button');g.wait_for_selector('#friend-wait:has-text("Uncle paused")');assert not a.locator('#pause-help').is_visible();g.wait_for_timeout(300);t=g.evaluate('__bey.match.time');g.wait_for_timeout(500);assert g.evaluate('__bey.match.time')==t
 a.tap('#resume-button');g.wait_for_function('(t)=>__bey.match.time>t+.3',arg=t);assert g.locator('#friend-wait').is_hidden()
 # The line breaks in the middle of the round. It is laid again by itself, and the same round goes on.
 n=a.evaluate(duel+'.game.n');g.evaluate('__bey.friends.link.drop()');g.wait_for_selector('#friend-wait:has-text("Connecting again")');t=a.evaluate('__bey.match.time')
 both(pages,duel+"?.waiting===null");a.wait_for_function('(t)=>__bey.match.time>t+1',arg=t);assert a.evaluate(duel+'.game.n')==n;same(a,g)
 for p,name in zip(pages,['host','guest']):p.screenshot(path=str(OUT/f'friend-battle-{name}.png'))
 # Leaving is said at once. The code still works, so a tap by mistake is easily put right; a link does too.
 g.tap('#pause-button');g.tap('#quit-match');screen(g,'home');a.wait_for_selector('#friend-note:has-text("Nephew left")');screen(a,'friend');assert a.evaluate('__bey.friends.code')==code
 g.goto('about:blank');g.goto(BASE+f'/beybattle.html#join-{code}');g.wait_for_function('window.__bey');both(pages,"__bey.friends.page==='lobby'");assert '#' not in g.url
 # A whole battle: two rounds to the guest, and a rematch that starts level.
 for p in pages:p.tap('#friend-go')
 for score in ['0–1','0–2']:
  rig(pages,0);rip(pages);both(pages,"__bey.screen==='result'");assert a.evaluate('__bey.session.score')==[0,int(score[-1])] and g.evaluate('__bey.session.score')==[int(score[-1]),0]
  if score=='0–1':
   assert [p.locator('#result-title').inner_text() for p in pages]==['ROUND LOST','ROUND WON!'];g.tap('#result-next');g.wait_for_selector('#result-next:disabled:has-text("Waiting for Uncle")');a.wait_for_selector('.result-tip:has-text("Nephew is ready")');a.screenshot(path=str(OUT/'friend-result.png'));a.tap('#result-next')
 assert [p.locator('#result-title').inner_text() for p in pages]==['GOOD BATTLE!','YOU WIN!'];assert [p.evaluate("JSON.parse(localStorage.beybattleLeague).wins") for p in pages]==[0,1]
 assert 'You 1' in g.locator('#result-description').inner_text() and 'Nephew 1' in a.locator('#result-description').inner_text()
 g.tap('#result-loadout');screen(g,'friend');g.tap('#friend-go');a.tap('#result-next');both(pages,"__bey.screen==='battle'");assert a.evaluate('[__bey.session.round,...__bey.session.score]')==[1,0,0]
 # The host's page goes away for good: the guest is told and lands somewhere useful.
 a.goto('about:blank');g.wait_for_selector('#friend-note:has-text("Uncle left")');assert g.locator('[data-do=host]').is_visible()
 g.route('**/api/room**',lambda r:r.abort());g.tap('[data-do=host]');g.wait_for_selector('#friend-note:has-text("Check the internet")')
 for p in pages:p.context.close()
 print('Online: codes, lobby, both launches, mirrored play, pause, broken line, leaving, link, results and rematch passed.')
def versions(b):
 a=device(b,'Uncle');g=device(b,'Nephew');pages=[a,g];words=lambda p:p.locator('#friend-note').inner_text()
 # A newer game is out when the screen opens: get it first, once, and come straight back.
 g.add_init_script("window.patternOutdated=async()=>!sessionStorage.friendRenewed");load(g)
 with g.expect_navigation():g.tap('#play-friend')
 g.wait_for_function("window.__bey&&__bey.friends.page==='choose'&&__bey.screen==='friend'");assert '#' not in g.url and g.locator('#friend-code').is_visible()
 load(a);a.tap('#play-friend');a.tap('[data-do=host]');a.wait_for_selector('#send-link:enabled');code=a.evaluate('__bey.friends.code')
 # The host puts the game away to send the code. The guest is told, keeps trying, and gets in when the host is back.
 a.evaluate("()=>{const l=__bey.friends.link;l.napping=l.api;l.api=()=>new Promise(()=>{});}");a.wait_for_timeout(16500)
 g.fill('#friend-code',code);g.tap('#friend-join');g.wait_for_selector('#friend-note:has-text("not open")');assert g.evaluate('__bey.friends.page')=='join'
 a.evaluate("()=>{const l=__bey.friends.link;l.api=l.napping;l.listen();}");both(pages,"__bey.friends.page==='lobby'");assert g.locator('#friend-note').is_hidden()
 # Two versions meet. The old one, here the host, fetches the new one and keeps its room; the other waits for it.
 a.evaluate("window.patternOutdated=async()=>true")
 with a.expect_navigation():a.evaluate(duel+".set({v:'old'})")
 g.wait_for_selector('#friend-go:disabled:has-text("Updating")');a.wait_for_function("window.__bey&&__bey.friends.page==='lobby'");assert a.evaluate('__bey.friends.code')==code and '#' not in a.url
 g.wait_for_function(duel+'?.fits');g.wait_for_selector('#friend-note:has-text("Uncle is back")');assert g.locator('#friend-go').is_enabled()
 for p in pages:p.tap('#friend-go')
 rip(pages);both(pages,"__bey.match.time>.6");a.context.close();g.wait_for_selector('#friend-note:has-text("Uncle left")');g.context.close();print('Versions: a newer game first, a host who was away, and an old copy that updates itself passed.')
SEAT=['.seat-pad .dash','.seat-pad .guard','.seat-pad .special']
def table(b):
 for size in TOUCH:
  p=device(b,size=size,reduced_motion='reduce');at='x'.join(map(str,size));load(p);inside(p,['#play-friend','#play-now'],48,at+' home');p.tap('#play-friend');fits(p,at+' choose');p.tap('[data-do=share]');fits(p,at+' lobby')
  p.locator('#friend-go').scroll_into_view_if_needed();inside(p,['#friend-go'],48,at+' lobby');p.screenshot(path=str(OUT/f'friend-lobby-{at}.png'));p.tap('#friend-go');screen(p,'battle');p.wait_for_selector('#seats[data-phase=ready]')
  seats=['.seat.player','.seat.rival'];inside(p,[s+' .seat-launch' for s in seats]+['#pause-button'],46,at+' launch')
  spot=p.evaluate('__bey.match.blades.map(b=>__bey.display.project(b.x,b.z))');assert spot[0]['y']>spot[1]['y']+100 if size[1]>size[0] else spot[0]['x']<spot[1]['x']-100,(at,'each blade starts at its own player',spot)
  p.tap(seats[1]+' .seat-launch');assert p.evaluate('__bey.match.state')=='ready';p.tap(seats[0]+' .seat-launch');p.wait_for_selector('#seats[data-phase=play]');fits(p,at+' play')
  inside(p,[s+' '+x for s in seats for x in SEAT]+['#pause-button'],48,at+' play')
  box=[p.locator(s).bounding_box() for s in seats];tall=size[1]>size[0];assert (box[1]['y']<box[0]['y'] and box[1]['y']+box[1]['height']<box[0]['y']) if tall else (box[0]['x']+box[0]['width']<box[1]['x']),(at,box)
  p.screenshot(path=str(OUT/f'friend-table-{at}.png'));p.context.close()
 # Four thumbs at once: both hold the arena, then both press a button while still holding.
 p=device(b);load(p);p.evaluate("()=>{Math.random=()=>.3}");p.tap('#play-friend');p.tap('[data-do=share]')
 p.locator('#friend-theirs').tap();assert 'ORANGE' in p.locator('#friend-blades-title').inner_text().upper();p.locator('#friend-blades-list [data-id]').last.tap();picked=p.evaluate('__bey.friends.table.blades');assert p.evaluate('__bey.selected')==picked[0],'the second blade is not saved as yours'
 p.tap('#friend-go');screen(p,'battle');assert p.evaluate('__bey.match.blades.map(b=>b.id)')==picked
 for s in ['.seat.player','.seat.rival']:p.tap(s+' .seat-launch')
 p.wait_for_function('__bey.match.time>.4');cdp=p.context.new_cdp_session(p);touch=lambda kind,*points:cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(points)]})
 low,high=(150,520),(240,320);touch('touchStart',low,high);p.wait_for_function('__bey.match.blades.every(b=>b.steer)');goal=p.evaluate('__bey.match.blades.map(b=>b.steer)');spots=p.evaluate('([a,b])=>[__bey.display.point(...a),__bey.display.point(...b)]',[low,high])
 assert all(abs(goal[i][k]-spots[i][k])<.05 for i in (0,1) for k in 'xz'),(goal,spots)
 def middle(sel):r=p.locator(sel).bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
 touch('touchStart',low,high,middle('.seat.player .guard'),middle('.seat.rival .guard'));p.wait_for_function('__bey.match.blades.every(b=>b.guardCD>0)');assert p.evaluate('__bey.match.blades.every(b=>b.steer)');touch('touchEnd')
 p.wait_for_function('__bey.match.blades.every(b=>!b.steer)')
 # The far player's flick, from their own half, is their dash.
 p.wait_for_function('__bey.match.state==="playing"&&!__bey.match.lock');touch('touchStart',(200,300));touch('touchMove',(200,390));touch('touchEnd');p.wait_for_function('__bey.match.blades[1].stats.dashes===1');assert p.evaluate('__bey.match.blades[0].stats.dashes')==0
 p.evaluate('()=>{const m=__bey.match;m.lock=null;m.lockCD=9;m.blades[1].dashCD=0}');flick(p,200,300,200,390,stall=450);assert p.evaluate('__bey.match.blades.map(b=>b.stats.dashes)')==[0,2],'a slow frame does not lose a flick'
 # A clash belongs to both: each player's button answers for their own side, once.
 p.evaluate('__bey.match.lock||__bey.match.startLock(1,0)');p.wait_for_selector('#seats[data-phase=clash]');p.evaluate('''()=>Object.defineProperty(__bey.match.lock,'t',{get:()=>window.__left??.6,set(){},configurable:true})''');p.tap('.seat.rival .seat-clash');p.tap('.seat.rival .seat-clash');m=p.evaluate('__bey.match.lock.marks');assert m==[-1,1],m;p.evaluate('window.__left=.5');p.tap('.seat.player .seat-clash');m=p.evaluate('__bey.match.lock.marks');assert m==[2,1],m;p.wait_for_function("document.querySelector('.seat.player .seat-clash').textContent==='PERFECT!'&&document.querySelector('.seat.rival .seat-clash').textContent==='GOOD'&&document.querySelectorAll('#clash-ring .tapped:not([hidden])').length===2");assert p.locator('#clash-ring .goal').is_visible();p.screenshot(path=str(OUT/'friend-clash.png'))
 p.tap('#pause-button');t=p.evaluate('__bey.match.time');p.wait_for_timeout(300);assert p.evaluate('__bey.match.time')==t;p.tap('#resume-button')
 for n in (1,2):
  p.evaluate('()=>{const m=__bey.match;m.lock=null;m.blades[0].spin=0}');screen(p,'result');assert p.locator('#result-title').inner_text()=='ORANGE WINS!' and p.evaluate('__bey.session.score')==[0,n];p.screenshot(path=str(OUT/f'friend-table-result-{n}.png'))
  if n==1:
   assert p.locator('#result-loadout').is_hidden();p.tap('#result-next');p.wait_for_selector('#seats[data-phase=ready]')
   for s in ['.seat.player','.seat.rival']:p.tap(s+' .seat-launch')
   p.wait_for_function('__bey.match.state==="playing"')
 assert p.evaluate("JSON.parse(localStorage.beybattleLeague).wins")==0,'a shared screen has no owner to win for';p.tap('#result-loadout');screen(p,'friend');assert p.locator('#friend-tally').inner_text()=='0 – 1';p.tap('.dock-tab[data-place=home]');screen(p,'home')
 # A normal duel afterwards is a normal duel.
 p.tap('#play-now');p.tap('#first-skip');screen(p,'battle');assert p.locator('#seats').is_hidden() and p.locator('#foe-label').is_hidden() and p.locator('#opponent-who').text_content()=='RIVAL' and not p.evaluate('__bey.match.versus');p.context.close()
 # A press shows on its button in the very next picture. Turned just before a clash, its widest ring still fits between the seats.
 p=device(b,reduced_motion='reduce');load(p);p.tap('#play-friend');p.tap('[data-do=share]');p.tap('#friend-go');p.wait_for_selector('#seats[data-phase=ready]')
 for s in ['.seat.player','.seat.rival']:p.tap(s+' .seat-launch')
 p.wait_for_function('__bey.match.time>.3');assert p.evaluate("()=>new Promise(done=>{const m=__bey.match;m.lock=null;m.lockCD=9;m.blades[1].guardCD=0;requestAnimationFrame(()=>requestAnimationFrame(()=>{__bey.friends.table.press(1,'guard');requestAnimationFrame(()=>requestAnimationFrame(()=>done(document.querySelector('.seat.rival .guard').disabled)));}));})"),'the far player sees a press late'
 for w,h in ((844,390),(390,844)):
  p.evaluate('__bey.match.lock=null');p.set_viewport_size({'width':w,'height':h});p.wait_for_function('([w,h])=>innerWidth===w&&innerHeight===h&&__bey.display.width<=w',arg=[w,h]);p.evaluate('()=>{const m=__bey.match;m.blades.forEach(b=>{b.spin=90});m.startLock(1,0)}');p.wait_for_selector('#seats[data-phase=clash]')
  clear=p.evaluate("()=>{const box=e=>e.getBoundingClientRect(),root=document.getElementById('clash-ring'),at=box(root),out=parseFloat(root.style.getPropertyValue('--r'))*2.2,[near,far]=[...document.querySelectorAll('.seat')].map(box);return innerHeight>innerWidth?[at.y-out-far.bottom,near.top-at.y-out]:[at.x-out-near.right,far.left-at.x-out];}");assert min(clear)>0,((w,h),'a seat covers the ring',clear)
 p.context.close()
 # Two sets of keys on one keyboard, side by side.
 c=b.new_context(viewport={'width':1280,'height':800});p=c.new_page();observe(p);load(p);p.click('#play-friend');p.click('[data-do=share]');p.click('#friend-go');p.wait_for_selector('#seats[data-phase=ready]');p.keyboard.press('Space');p.keyboard.press('Slash');p.wait_for_selector('#seats[data-phase=play]')
 p.keyboard.press('q');p.keyboard.press('Period');p.wait_for_function('__bey.match.blades[0].stats.dashes===1&&__bey.match.blades[1].guardCD>0');p.keyboard.down('ArrowRight');p.wait_for_function('__bey.match.blades[1].steer?.x>__bey.match.blades[1].x&&!__bey.match.blades[0].steer');p.keyboard.up('ArrowRight');c.close()
 # The copy of the game without a server still shares one screen, and says where to play online.
 p=device(b);p.route('**/beybattle.html',lambda r:r.fulfill(body=open('beybattle.html').read(),content_type='text/html'));load(p);p.tap('#play-friend');assert not p.locator('[data-do=host]').count() and p.locator('.friend-way a').get_attribute('href').startswith('https://pattern-games.vercel.app/beybattle.html');p.tap('[data-do=share]');p.tap('#friend-go');screen(p,'battle');p.context.close()
 print('One screen: seats at',len(TOUCH),'sizes, four thumbs, flick, clash, results, keyboard and the copy without a server passed.')
def shared(p):p.tap('#play-friend');p.tap('[data-do=share]');p.tap('#friend-go');p.wait_for_selector('#seats[data-phase=ready]')
def pull(p):p.evaluate("()=>document.querySelectorAll('.seat-launch').forEach(b=>b.click())");p.wait_for_function('__bey.match.state==="playing"')
def runs(p):t=p.evaluate('__bey.match.time');p.wait_for_function('(t)=>__bey.match.time>t',arg=t)
# What two pairs of hands do to a screen. No way of holding, resting or leaving may cost them the battle.
def hands(b):
 p=device(b);load(p);shared(p);cdp=p.context.new_cdp_session(p);low,high=(150,520),(240,320)
 touch=lambda kind,*points:cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(points)]})
 def press(sel,*held):r=p.locator(sel).bounding_box();touch('touchStart',*held,(r['x']+r['width']/2,r['y']+r['height']/2));touch('touchMove',*held)
 # Fingers that came down early steer once there is something to steer, after the launch and after a clash.
 touch('touchStart',low,high);pull(p);p.wait_for_function('__bey.match.blades.every(b=>b.steer)')
 # Pause and Resume answer while other fingers stay on the glass: no browser sends a click then.
 press('#pause-button',low,high);p.wait_for_function('__bey.paused');touch('touchEnd');touch('touchStart',low);press('#resume-button',low);p.wait_for_function('!__bey.paused');touch('touchEnd');runs(p)
 p.evaluate('()=>{const m=__bey.match;m.lock=null;m.startLock(1,0);m.lock.t-=.45}');touch('touchStart',low,high);p.wait_for_function('!__bey.match.lock&&__bey.match.blades.every(b=>b.steer)');touch('touchEnd')
 # One broken effect is reported, and the battle goes on.
 p.evaluate("()=>{const s=__bey.sound,play=s.play;s.play=()=>{s.play=play;throw new Error('broken on purpose')};__bey.match.emit('wall',{i:0,x:0,z:0,power:6})}")
 runs(p);p.wait_for_timeout(200);assert [e for e in errors if 'on purpose' in e],'a thrown error must reach the page';errors[:]=[e for e in errors if 'on purpose' not in e]
 p.evaluate("()=>{const d=__bey.display,render=d.render;d.render=()=>{d.render=render;throw new Error('broken on purpose')}}");runs(p);p.wait_for_timeout(200);assert [e for e in errors if 'on purpose' in e];errors[:]=[e for e in errors if 'on purpose' not in e]
 # The page put away and brought back has the same battle on it.
 p.evaluate("()=>dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))");runs(p);assert p.evaluate('__bey.friends.shared')
 # A reload into a newer game may take seconds to arrive. Whoever starts playing first keeps the page.
 p.tap('#pause-button');p.tap('#quit-match');screen(p,'home');p.tap('#play-friend');p.evaluate("()=>{window.stop=()=>{window.calledOff=true};__bey.friends.renewing=true}");p.tap('[data-do=share]');assert p.evaluate('window.calledOff&&!__bey.friends.renewing')
 p.context.close();print('Hands: early fingers, pause and resume with fingers down, a broken effect, a page put away and a late reload passed.')
# The 3D view of a shared screen, drawn without a graphics chip: what it may not do is stop.
def graphics(p):
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=device(b,size=(390,664));load(p,'beybattle.html?quality=0');assert p.evaluate('__bey.display.is3D');shared(p);pull(p)
 # Both blades burst at once: nobody loses, and the round still ends.
 p.evaluate('()=>{const m=__bey.match;m.lock=null;m.blades.forEach(b=>{b.spin=1e-6;b.finishBurst=true})}');screen(p,'result');assert p.evaluate('__bey.match.finishKind')=='burst' and 'tie' in p.locator('#result-title').inner_text().lower()
 p.tap('#result-next');p.wait_for_selector('#seats[data-phase=ready]');pull(p);p.wait_for_function('__bey.match.time>.5')
 lose="()=>{window.ext=__bey.display.renderer.getContext().getExtension('WEBGL_lose_context');ext.loseContext()}";dark='__bey.display.renderer?.getContext().isContextLost()'
 # The graphics go and come back: paused, and on it goes.
 p.evaluate(lose);p.wait_for_function('__bey.paused');p.evaluate('ext.restoreContext()');p.wait_for_function('!'+dark);p.tap('#resume-button');runs(p)
 # They never come back. Nothing is fought in the dark, then the same battle waits on a new canvas; the second time on the simple view.
 for flat in (False,True):
  p.evaluate("()=>{window.was=__bey.match}");p.evaluate(lose);p.wait_for_function('__bey.paused');p.tap('#resume-button');t=p.evaluate('__bey.match.time');p.wait_for_timeout(600);assert p.evaluate(dark) is not True or p.evaluate('__bey.match.time')==t
  p.wait_for_function(f"!({dark})&&__bey.paused");assert p.evaluate('__bey.match===was') and p.evaluate('__bey.display.is3D')!=flat;p.tap('#resume-button');runs(p);p.screenshot(path=str(OUT/f'friend-relit-{"flat" if flat else "3d"}.png'))
 p.evaluate('()=>{const m=__bey.match;m.lock=null;m.blades[0].spin=0}');screen(p,'result');b.close();print('Graphics: a double burst, and graphics lost for a moment, for good and twice passed.')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-webgl','--disable-features=WebRtcHideLocalIpsWithMdns'])   # a CI machine may not answer .local names
 if part in ('','online'):online(b)
 if part in ('','versions'):versions(b)
 # The guest typed a wrong code and lost its server on purpose; nothing else may fail.
 assert not [u for u in bad if '/api/room/' not in u],bad
 if part in ('','table'):table(b)
 if part in ('','hands'):hands(b)
 if part in ('','graphics'):graphics(p)
 b.close()
assert not errors,errors
