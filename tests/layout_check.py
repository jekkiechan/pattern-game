"""UI regression for the devices Beybattle is mostly played on: every screen at every size; serve repository on port 8000.
Pass "phones" or "tablets" to run one half; without either, both run side by side.
"""
import subprocess, sys
from browser_common import *
PART=sys.argv[1] if len(sys.argv)>1 else ''
if not PART:
 runs=[subprocess.Popen([sys.executable,__file__,part]) for part in ('phones','tablets')];sys.exit(max(run.wait() for run in runs))
def touch_layouts(browser):
 # One context per device: a resized page keeps the old layout width in mobile emulation. One size of each
 # shape runs in 3D; the rest use the quicker Canvas renderer, whose result card is the taller one (it has an emblem).
 for w,h in [size for size in TOUCH if (min(size)>=600)==(PART=='tablets')]:
  context=browser.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True);page=context.new_page();observe(page)
  if (w,h) not in [(390,844),(844,390),(820,1180)]:page.add_init_script("const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.startsWith('webgl')?null:get.call(this,t,...a)}")
  page.goto(BASE+'/beybattle.html?quality=0');page.wait_for_function('window.__bey');at=f'{w}x{h}'
  assert page.evaluate('innerWidth')==w,('something sliding in must not zoom the page out',at,page.evaluate('innerWidth'))
  page.evaluate("document.getAnimations().forEach(a=>a.effect.getComputedTiming().endTime===Infinity||a.finish())")   # measured where it lands, not on the way in
  fits(page,at+' home');inside(page,['#play-now'],48,at+' home');page.screenshot(path=str(OUT/f'touch-home-{at}.png'))
  small=page.evaluate("()=>[...document.querySelectorAll('.home-screen button,.home-screen a,.dock button,.dock a,.app-header button,.app-header a')].filter(b=>b.offsetParent).map(b=>[b.id||b.className,b.offsetWidth,b.offsetHeight]).filter(b=>b[1]<48||b[2]<48)");assert not small,(at,small)
  # Every way to play is on the first screen at every size: the lobby never scrolls and hides nothing but its extras.
  inside(page,['#play-now','#play-league','#play-journey','#play-championship','#play-practice','#play-duel','#help-button'],44,at+' home')
  # News that needs an answer hangs clear of the logo and opens the trainer.
  page.evaluate("document.getElementById('trainer-status').textContent='Choose which progress to keep'");page.wait_for_selector('#trainer-note:visible');inside(page,['#trainer-note'],48,at+' notice')
  over=page.evaluate("()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),a=r('#trainer-status'),b=r('.game-brand img');return b.height&&a.top<b.bottom-3&&a.bottom>b.top&&a.left<b.right&&a.right>b.left}");assert not over,(at,'the logo covers the notice')
  page.tap('#trainer-note');assert page.locator('#trainer-dialog').is_visible(),(at,'the notice opens the trainer');page.tap('#trainer-dialog .dialog-close')
  page.evaluate("document.getElementById('trainer-status').textContent='Progress saved to your trainer'");page.wait_for_selector('#trainer-note',state='hidden')
  # Your card is on the home screen too.
  inside(page,['#home-card'],48,at+' home');page.tap('#home-card');assert page.locator('#card-dialog').is_visible();page.tap('#card-dialog .dialog-close')
  # So does a tap anywhere on the blade, and that same tap presses nothing on the card. A swipe over it is no tap.
  box=page.locator('#hero-space').bounding_box();mid=box['x']+box['width']/2;who=page.evaluate('__bey.featured');taps=0
  for dx in (-60,0,60):
   for share in (.35,.6,.85):
    x,y=mid+dx,box['y']+box['height']*share
    if page.evaluate("([x,y])=>document.elementFromPoint(x,y)?.id",[x,y])!='scene':continue
    page.touchscreen.tap(x,y);page.wait_for_timeout(60);taps+=1
    assert page.locator('#card-dialog').is_visible() and page.evaluate("document.querySelector('.card-front .bey-card').innerText.toUpperCase().includes(__bey.roster[__bey.featured].name.toUpperCase())"),(at,'one tap picks the card up and no more',x,y)
    page.keyboard.press('Escape')
  assert taps>=3 and page.evaluate('__bey.featured')==who,(at,'the blade can be tapped',taps)
  touch=context.new_cdp_session(page);y=box['y']+box['height']*.7
  touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':mid,'y':y}]})
  for i in range(1,6):touch.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':mid,'y':y-i*12}]})
  # It stops before it lifts: Chromium ignores a tap that lands while a flick is still coasting.
  page.wait_for_timeout(250);touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});page.wait_for_timeout(60);assert not page.locator('#card-dialog').is_visible(),(at,'a swipe is not a tap')
  page.tap('#play-league');fits(page,at+' league');assert page.locator('.league-node').first.bounding_box()['height']>=48
  page.screenshot(path=str(OUT/f'touch-league-{at}.png'));page.locator('#league-screen .back-home').tap()
  page.tap('#play-duel');page.tap('[data-filter="all"]');fits(page,at+' setup');inside(page,['#start-match','#change-rival','#match-settings summary','#setup-screen .back-home'],48,at+' setup')
  # No card in the grid lets its numbers cover its name.
  cover=page.evaluate("()=>[...document.querySelectorAll('#blade-grid .bey-card')].filter(c=>{const w=c.querySelector('.bc-words'),s=c.querySelector('.bc-stats');return s.offsetHeight&&w.offsetTop+w.offsetHeight>s.offsetTop+.5}).map(c=>c.innerText)");assert not cover,(at,'numbers cover a name',cover)
  # The longest tier name must still fit beside the change button.
  room=page.evaluate("()=>{const r=document.getElementById('rival-tier'),was=r.innerHTML;for(const n of r.childNodes)if(n.nodeType===3)n.textContent='TRANSCENDENT';const words=document.createRange();words.selectNodeContents(r);const gap=document.getElementById('change-rival').getBoundingClientRect().left-words.getBoundingClientRect().right;r.innerHTML=was;return gap}");assert room>=0,(at,'rival tier runs under the change button',room)
  # Picking a rival: the levels, the way out and the one gold button stay put while the cards scroll between them.
  page.tap('#change-rival');still=['#rival-go','#rival-dialog .dialog-close'];inside(page,still,48,at+' rivals');inside(page,[f'#rival-dialog [data-difficulty={d}]' for d in ('rookie','challenger','pro','expert','master')],44,at+' levels')
  inside(page,['#rival-list'],150,at+' rivals');fits(page,at+' rivals');page.screenshot(path=str(OUT/f'touch-rivals-{at}.png'))
  rows=page.evaluate("()=>{const l=document.getElementById('rival-list'),r=e=>e.getBoundingClientRect(),t=r(document.querySelector('#rival-dialog .level-line')),b=r(l);l.scrollTo(0,9999);const last=r(l.lastElementChild);return [l.scrollTop>0,last.bottom<=b.bottom+1,getComputedStyle(l).overflowX==='hidden',t.bottom<=b.top+1||t.right<=b.left+1]}");assert rows==[True]*4,(at,'every rival can be reached',rows)
  inside(page,still,48,at+' rivals scrolled');page.tap('#rival-dialog .dialog-close')
  # A long thumb scroll keeps the chosen blade and the start button on screen, with one scroller doing it.
  page.evaluate("()=>{const c=document.getElementById('collection');(c.scrollHeight>c.clientHeight+4?c:document.scrollingElement).scrollBy(0,1500)}");page.wait_for_timeout(120)
  inside(page,['#start-match'],48,at+' setup scrolled');inside(page,['#blade-name'],18,at+' setup scrolled');inside(page,['#tier-jump'],48,at+' setup scrolled')
  assert page.evaluate("()=>{const c=document.getElementById('collection'),d=document.scrollingElement;return +(c.scrollHeight>c.clientHeight+4&&getComputedStyle(c).overflowY==='auto')+ +(d.scrollHeight>innerHeight+4)}")==1,(at,'one scroller')
  page.locator('#tier-jump [data-jump="LEGENDARY"]').tap()
  # The scroll is animated, so wait for the heading to come to rest just under the chips.
  under="()=>document.querySelector('#tier-legendary h3').getBoundingClientRect().top-document.getElementById('tier-jump').getBoundingClientRect().bottom"
  try:page.wait_for_function(f"()=>{{const d=({under})();return d>=-1&&d<60}}")
  except Exception:raise AssertionError((at,'jump lands under the chips',page.evaluate(under)))
  small=page.evaluate("()=>[...document.querySelectorAll('.setup-screen button,.setup-screen summary')].filter(b=>b.offsetParent&&(b.offsetWidth<48||b.offsetHeight<48)&&!b.closest('.match-settings-body')).map(b=>b.id||b.className||b.textContent)");assert not small,(at,small)
  page.screenshot(path=str(OUT/f'touch-setup-{at}.png'))
  # The big card fits whole, both sides, with everything on it inside its edges.
  page.tap('#see-card');inside(page,['#card-pick','#card-flip','#card-prev','#card-next','#card-dialog .dialog-close'],48,at+' card');inside(page,['.card-space'],190,at+' card')
  page.tap('.card-turn');assert page.locator('.card-turn.over').count()==1,(at,'a tap turns the card')
  page.evaluate("document.getAnimations().forEach(a=>a.effect.getComputedTiming().endTime===Infinity||a.finish())")
  for _ in range(34):
   # The front: name, move, chips and the three plates never touch, and each word stays on its plate.
   crowd=page.evaluate('''()=>{const f=document.querySelector('.card-front'),words=f.querySelector('.bc-words'),stats=f.querySelector('.bc-stats'),bad=[];
    if(words.offsetTop+words.offsetHeight>stats.offsetTop+1)bad.push('words over numbers');if(words.scrollWidth>words.clientWidth+1)bad.push('words too wide');
    for(const s of stats.children){const em=s.querySelector('em'),m=parseFloat(getComputedStyle(s.querySelector('svg')).width),n=s.querySelector('b').offsetWidth;if(em.offsetWidth>s.clientWidth-2||m+n>s.clientWidth-4)bad.push([s.textContent,em.offsetWidth,m+n,s.clientWidth].join(' '));}const chips=f.querySelector('.bc-move');if(chips.offsetHeight&&chips.offsetHeight>chips.firstElementChild.offsetHeight*1.5)bad.push('chips wrap');return bad}''');assert not crowd,(at,page.locator('#card-name').text_content(),crowd)
   spill=page.evaluate("()=>{const i=document.querySelector('.bc-info');return i.scrollHeight-i.clientHeight}");assert spill<=1,(at,'words run off the card',page.locator('.bc-info h3').text_content(),spill)
   page.evaluate("document.getElementById('card-next').click()")
  page.screenshot(path=str(OUT/f'touch-card-{at}.png'));page.tap('#card-dialog .dialog-close')
  # A locked blade says how to win it on the button that leads there, and never goes into battle.
  page.locator('#tier-jump [data-jump="TRANSCENDENT"]').tap();page.locator('#tier-transcendent .blade-card').first.tap();inside(page,['#start-match'],48,at+' locked')
  assert page.locator('#start-match').inner_text().upper().split()==['WIN','IT!','BEAT','TRANSCENDENT','TIER'],at
  page.screenshot(path=str(OUT/f'touch-locked-{at}.png'));page.evaluate("document.querySelector('#blade-grid [data-id=\"16\"]').click()")
  page.tap('#start-match')
  inside(page,['#first-try','#first-watch','#first-skip'],44,at+' first battle');page.screenshot(path=str(OUT/f'touch-first-{at}.png'))
  page.tap('#first-skip');page.tap('#skip-intro');page.tap('#auto-launch');page.wait_for_function('__bey.match.state==="playing"')
  # A spin clash: both rings are whole on the screen from the first moment, clear of the scoreboard and the panel, wherever the blades met.
  for where in (-3,3):
   page.evaluate('''(x)=>{const m=__bey.match;m.lock=null;m.blades.forEach((b,i)=>Object.assign(b,{x:x+i*.6,z:x*.6,spin:90}));m.startLock(1,0);m.lock.plan=[99,99];const t=m.lock.t;Object.defineProperty(m.lock,'t',{get:()=>t-.02,set(){},configurable:true});}''',where)
   page.wait_for_function("!document.getElementById('clash-ring').hidden&&!document.getElementById('clash-panel').hidden");page.wait_for_timeout(500)
   rings=page.evaluate('''()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),w=r('#clash-ring .closing'),g=r('#clash-ring .goal'),hit=e=>{const b=r(e),x=Math.max(b.left,Math.min(b.right,w.x+w.width/2)),y=Math.max(b.top,Math.min(b.bottom,w.y+w.height/2));return Math.hypot(x-w.x-w.width/2,y-w.y-w.height/2)<w.width/2-1;};
    return {in:w.left>=0&&w.right<=innerWidth&&w.top>=0&&w.bottom<=innerHeight,wider:w.width/g.width,gold:g.width,under:['#player-card','#opponent-card','#clash-button','#clash-track'].filter(hit)};}''')
   assert rings['in'] and not rings['under'] and rings['wider']>1.8 and rings['gold']>=70,(at,'the clash rings',where,rings)
   inside(page,['#clash-button'],66,at+' clash');fits(page,at+' clash')
  page.screenshot(path=str(OUT/f'touch-clash-{at}.png'))
  button=page.locator('#clash-button').bounding_box();assert w<h or button['x']+button['width']>w-40,(at,'sideways the clash button is under the thumb',button)
  # Hold clashes off while measuring the action bar they replace.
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
def body(browser):
 print('Touch layouts: '+PART,flush=True);touch_layouts(browser)
 return [f'touch layouts: {PART}','first battle offer on every size'],{}
run('tests/layout_check.py '+PART,body)
