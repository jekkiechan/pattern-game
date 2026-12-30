"""UI regression for the devices Beybattle is mostly played on, and for the tier ladder; serve repository on port 8000.
Pass "play" (tiers, two thumbs), "phones" or "tablets" (every layout) to run one part; without any, all three run side by side.
"""
import json, subprocess, sys
from browser_common import *
PART=sys.argv[1] if len(sys.argv)>1 else ''
if not PART:
 runs=[subprocess.Popen([sys.executable,__file__,part]) for part in ('play','phones','tablets')];sys.exit(max(run.wait() for run in runs))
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
# What the game has said since it opened, a few frames in. The words stay in the page after the message hides, however slow the machine.
SAID="()=>new Promise(done=>{let n=4;const f=()=>n--?requestAnimationFrame(f):done(document.getElementById('toast').textContent);f();})"
def prestige(browser):
 # A new player starts with a plain blade. THE PATTERN leads the rail as the one to win: he takes the stage, and the big button shows the way.
 context,page=saved_blade(browser,None)
 assert page.evaluate('[__bey.selected,__bey.featured]')==[16,16] and 'STORM PEGASUS' in page.locator('#play-now').inner_text().upper()
 rail=page.locator('.rail-tile');assert rail.first.get_attribute('aria-label')=='The Pattern, God tier. The strongest blade. Locked. Beat God tier'
 assert page.evaluate("[...document.querySelectorAll('.rail-tile')].map(b=>+b.dataset.id)")[:3]==[31,16,33]
 rail.first.click();assert page.evaluate('[__bey.selected,__bey.featured]')==[16,31]
 assert page.locator('#featured-name').inner_text()=='THE PATTERN' and 'STRONGEST BLADE' in page.locator('#featured-claim').inner_text().upper() and 'GOD TIER' in page.locator('#featured-tier').inner_text().upper()
 assert page.locator('#play-now').inner_text().upper().split()==['WIN','IT!','BEAT','GOD','TIER'];page.click('#play-now');assert page.evaluate('[__bey.screen,__bey.match]')==['league',None]
 # My blades: the four starters, then the next prize. A tier chip opens the whole collection.
 page.locator('#league-screen .back-home').click();page.click('#play-duel');mine="[...document.querySelectorAll('#blade-grid .blade-card')].map(b=>[+b.dataset.id,b.classList.contains('locked')])"
 assert page.evaluate(mine)==[[11,False],[17,False],[16,False],[15,False],[4,True]] and 'BEAT NOVICE TIER' in page.locator('.next-prize .lock-line').inner_text().upper()
 page.click('[data-jump="GOD"]');assert page.locator('.blade-card').count()==34 and page.locator('.blade-card.locked').count()==30
 page.locator('.blade-card').first.click();page.click('#see-card');assert page.locator('#card-pick').inner_text().upper()=='BEAT GOD TIER';page.click('#card-pick');assert page.evaluate('__bey.screen')=='league'
 assert page.evaluate("JSON.parse(localStorage.getItem('beybattleLeague')).player")==16
 # Links to practice never lend a locked blade either.
 page.click('#play-duel');page.locator('#tier-god .blade-card').click();page.click('#help-button');page.click('#help-practice');assert page.evaluate('[__bey.session.mode,__bey.session.player]')==['practice',16];context.close()
 # With every blade won, THE PATTERN is ready to play from the lobby.
 context,page=saved_blade(browser,{'player':31,'trained':False,'league':ALL_WON});rail=page.locator('.rail-tile')
 # Tapping a featured blade makes it yours, and Play now goes straight into a duel with it.
 rail.nth(2).click();chosen=int(rail.nth(2).get_attribute('data-id'));assert page.evaluate('[__bey.selected,__bey.featured]')==[chosen]*2 and rail.nth(2).get_attribute('aria-pressed')=='true'
 page.click('#play-now');page.click('#first-skip');assert page.evaluate('[__bey.screen,__bey.match.blades[0].id]')==['battle',chosen]
 page.reload();page.wait_for_function('window.__bey');assert page.evaluate('[__bey.selected,__bey.featured]')==[chosen]*2,'the choice is saved';context.close()
 # Saves from when every blade was free keep what their league wins have earned, and swap a locked blade for a starter, once, with a word about it.
 context,page=saved_blade(browser,{'player':31,'wins':7,'league':{'medals':[2]}});assert page.evaluate('[__bey.selected,__bey.featured]')==[16,16] and page.evaluate(SAID)=='New! Win blades in the League. You have 5 so far.'
 page.reload();page.wait_for_function('window.__bey');assert page.evaluate(SAID)==''
 context.close();context,page=saved_blade(browser,{'player':4,'wins':7,'league':{'medals':[2]}});assert page.evaluate('[__bey.selected,__bey.featured]')==[4,4] and page.evaluate(SAID)==''
 assert page.locator('.rail-tile[data-id="4"] > em').inner_text().upper()=='YOUR BLADE';page.click('#play-duel');assert page.locator('#blade-grid [aria-pressed="true"]').get_attribute('data-id')=='4'
 assert page.evaluate("JSON.parse(localStorage.getItem('beybattleLeague')).wins")==7;context.close()
 # The arcade links straight to a blade. It takes the stage, but the saved blade stays until this one is played.
 context=browser.new_context(viewport={'width':820,'height':1180});page=context.new_page();observe(page)
 page.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('beybattleLeague',JSON.stringify({player:4,trained:true,league:%s}))}"%json.dumps(ALL_WON))
 load(page,'beybattle.html#blade-30');stored="JSON.parse(localStorage.getItem('beybattleLeague')).player"
 assert page.evaluate('[__bey.screen,__bey.selected,__bey.featured]')==['home',30,30] and page.evaluate(stored)==4 and 'L-DRAGO' in page.locator('#play-now').inner_text().upper()
 for link,blade in [('blade-7',7),('blade-34',7),('blade-x',7),('blade-31',31)]:
  page.evaluate('(h)=>{location.hash=h}',link);page.wait_for_timeout(80);assert page.evaluate('[__bey.selected,__bey.featured]')==[blade]*2,link
 assert page.evaluate(stored)==4;page.click('#play-now');page.click('#rival-go');assert page.evaluate(stored)==31 and page.evaluate('__bey.match.blades[0].id')==31 and '#' not in page.url;context.close()
 # Blade select: strongest tier first, in labelled groups that say the tier in words.
 context,page=saved_blade(browser,{'league':ALL_WON});page.click('#play-duel');page.click('[data-filter="all"]')
 order=page.evaluate("async()=>{const r=await import('./src/beybattle/roster.js');return r.TIER_ORDER.map(t=>[t,r.ROSTER.filter(c=>c.tier===t).length])}")
 assert page.evaluate("[...document.querySelectorAll('.tier-group')].map(g=>[g.dataset.group,g.querySelectorAll('.blade-card').length])")==order
 cards=page.locator('.blade-card');assert cards.count()==34 and cards.first.get_attribute('data-id')=='31' and cards.first.get_attribute('aria-label')=='The Pattern, Balance, God tier. The strongest blade in the game'
 assert page.evaluate("[...document.querySelectorAll('.blade-card')].every(c=>/ tier/.test(c.getAttribute('aria-label')))")
 area=[b['width']*b['height'] for b in [page.locator(f'#tier-{t} .blade-card').first.bounding_box() for t in ['god','transcendent','elite']]];assert area[0]>area[1]*2>area[2]*2,'higher tiers get bigger cards'
 page.locator('[data-jump="LEGENDARY"]').focus();page.keyboard.press('Enter');page.wait_for_function("document.querySelector('[data-jump=LEGENDARY]').hasAttribute('aria-current')")
 assert page.evaluate("document.activeElement.closest('.tier-group').dataset.group")=='LEGENDARY';page.keyboard.press('Enter');assert page.evaluate("__bey.selected===+document.activeElement.dataset.id")
 page.locator('[data-jump="GOD"]').click();cards.first.click()
 assert page.locator('#special-line').is_visible() and page.locator('#special-line').inner_text(),'the special is explained without opening details'
 assert [page.locator('#blade-stats .stat-bar').nth(i).get_attribute('aria-label') for i in range(3)]==['Attack 8 out of 10','Defense 7 out of 10','Stamina 7 out of 10']
 # Every card prints the true combat numbers, and no score of its own.
 printed=page.evaluate("()=>[...document.querySelectorAll('.blade-card')].map(c=>[+c.dataset.id,[...c.querySelectorAll('.bc-stats b')].map(b=>+b.textContent)])")
 assert printed==page.evaluate("async()=>{const r=await import('./src/beybattle/roster.js');return r.BY_PRESTIGE.map(c=>[c.id,r.bladeStats(c)])}")
 page.click('[data-filter="attack"]');assert page.evaluate("[...document.querySelectorAll('.blade-card')].every(c=>c.getAttribute('aria-label').includes('Attack'))")
 page.click('[data-filter="mine"]');assert cards.count()==34 and page.locator('.next-prize').count()==0;page.click('[data-filter="all"]')
 # Prestige holds still, and stays distinct, when motion or graphics are turned down.
 moving="()=>[...document.querySelectorAll('#blade-stage .hero-light i,#blade-grid .tier-frame,#blade-grid .bc-star,#blade-grid .bc-foil')].some(e=>[null,'::before','::after'].some(p=>getComputedStyle(e,p).animationName!=='none'))"
 assert page.evaluate(moving)
 for setting in ['motion-setting','quality-setting']:
  page.click('#settings-button');page.locator('#'+setting).check();page.locator('#settings-dialog .dialog-close').click();assert not page.evaluate(moving),setting
  page.click('#settings-button');page.locator('#'+setting).uncheck();page.locator('#settings-dialog .dialog-close').click()
 frames=page.evaluate("()=>new Set([...document.querySelectorAll('.tier-group')].map(g=>{const s=getComputedStyle(g.querySelector('.tier-frame'));return s.backgroundImage+s.backgroundColor+s.paddingTop+s.clipPath})).size");assert frames==11,('eleven different frames',frames)
 context.close()
def rivals(browser):
 """Battle! asks who to fight and how tough they are, and remembers both."""
 context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);page=context.new_page();observe(page)
 page.add_init_script("if(!sessionStorage.seeded){sessionStorage.seeded=1;localStorage.setItem('beybattleLeague',JSON.stringify({trained:true,intro:false,player:16}))}")
 page.goto(BASE+'/beybattle.html?quality=0');page.wait_for_function('window.__bey');fight='[__bey.match.blades[1].id,__bey.match.difficulty]';saved="(s=>[s.rival,s.difficulty])(JSON.parse(localStorage.beybattleLeague))"
 def lost():page.evaluate('()=>{const m=__bey.match;__bey.session.score[1]=1;m.launch();m.blades[0].spin=0;m.step();}');screen(page,'result')
 # Two taps with nothing to choose: a surprise, on the gentlest level, and never the player's own blade.
 page.tap('#play-now');assert page.locator('#rival-dialog [data-difficulty=rookie]').get_attribute('aria-pressed')=='true' and 'SURPRISE' in page.locator('#rival-go').inner_text().upper()
 page.tap('#rival-go');screen(page,'battle');who,level=page.evaluate(fight);assert who!=16 and level=='rookie'
 lost();assert 'Change rival' not in page.locator('#result-tip').inner_text(),'nothing is easier than the first level'
 # A blade nobody has won yet can be the rival, even the strongest.
 page.tap('#result-rival');page.tap('#rival-dialog [data-difficulty=master]');page.tap('#rival-list [data-id="31"]');assert 'THE PATTERN' in page.locator('#rival-go').inner_text().upper();page.tap('#rival-go');screen(page,'battle')
 assert page.evaluate(fight)==[31,'master'] and page.evaluate(saved)==[31,'master'];lost();assert page.locator('#result-tip').inner_text()=='Too hard? Tap Change rival and try Expert.';page.screenshot(path=str(OUT/'rival-lost.png'))
 page.tap('#result-next');screen(page,'battle');assert page.evaluate(fight)==[31,'master'],'a rematch is the same battle'
 # Both choices are still there next time, with the picked card in view; the same blade on both sides is fine.
 page.reload();page.wait_for_function('window.__bey');page.tap('#play-now');page.tap('#rival-list [data-id="16"]');page.tap('#rival-dialog .dialog-close');page.tap('#play-duel');assert page.locator('#rival-name').text_content()=='STORM PEGASUS'
 page.tap('#rival-card');assert page.evaluate("()=>{const l=document.getElementById('rival-list').getBoundingClientRect(),c=document.querySelector('#rival-list [aria-pressed=true]').getBoundingClientRect();return c.top>=l.top&&c.bottom<=l.bottom}"),'the picked rival is in view'
 page.tap('#rival-go');screen(page,'battle');assert page.evaluate(fight)==[16,'master'] and page.evaluate('__bey.match.blades[0].id')==16
 # The League keeps its own rivals and levels.
 page.evaluate("document.querySelector('#result-screen .back-home').click()");page.tap('#play-league');page.tap('[data-tier="0"]');assert not page.locator('#change-rival').is_visible();page.tap('#rival-card');assert page.locator('#card-dialog').is_visible();page.tap('#card-pick')
 page.tap('#start-match');screen(page,'battle');assert page.evaluate(fight)==[15,'rookie'];lost();assert not page.locator('#result-rival').is_visible();context.close()
def two_thumbs(browser):
 """One thumb steers on the arena while the other presses the moves, as on an iPad held in both hands."""
 context=browser.new_context(viewport={'width':1180,'height':820},is_mobile=True,has_touch=True);page=context.new_page();observe(page)
 page.add_init_script("localStorage.setItem('beybattleLeague',JSON.stringify({trained:true,intro:false,player:31,league:%s}))"%json.dumps(ALL_WON))
 page.goto(BASE+'/beybattle.html?quality=0');page.wait_for_function('window.__bey');page.tap('#play-now');page.tap('#rival-go');page.tap('#auto-launch');page.wait_for_function('__bey.match.state==="playing"')
 page.evaluate('()=>{const m=__bey.match,[a,b]=m.blades;m.lockCD=Infinity;b.decision=Infinity;b.warning=0;a.energy=100}')
 touch=context.new_cdp_session(page);send=lambda kind,points:touch.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
 def finger(selector,i):
  box=page.locator(selector).bounding_box();return {'x':box['x']+box['width']/2,'y':box['y']+box['height']/2,'id':i}
 thumb={'x':500,'y':430,'id':1};send('touchStart',[thumb]);page.wait_for_function('!!__bey.match.blades[0].steer')
 for id,(move,done) in enumerate([('dash','b.stats.dashes===1'),('guard','b.guardCD>0'),('special','b.stats.specials===1')],2):   # every press is a new finger
  page.evaluate('()=>{__bey.match.blades[0].energy=100}');page.wait_for_function(f"!document.getElementById('{move}-button').disabled")
  send('touchStart',[thumb,finger(f'#{move}-button',id)]);page.wait_for_function(f'()=>{{const b=__bey.match.blades[0];return {done}}}')
  send('touchMove',[thumb]);assert page.evaluate('!!__bey.match.blades[0].steer'),(move,'steering goes on')
 send('touchEnd',[]);page.wait_for_function('!__bey.match.blades[0].steer')
 # An ordinary tap counts once, and the keyboard still presses the button.
 for press in (lambda:page.tap('#dash-button'),lambda:(page.focus('#dash-button'),page.keyboard.press('Enter'))):
  page.evaluate('()=>{__bey.match.blades[0].dashCD=0}');page.wait_for_function("!document.getElementById('dash-button').disabled")
  before=page.evaluate('__bey.match.blades[0].stats.dashes');press();page.evaluate('()=>{__bey.match.blades[0].dashCD=0}');page.wait_for_timeout(200);assert page.evaluate('__bey.match.blades[0].stats.dashes')==before+1
 context.close()
def body(browser):
 if PART=='play':
  print('Prestige',flush=True);prestige(browser)
  print('Picking a rival',flush=True);rivals(browser)
  print('Two thumbs',flush=True);two_thumbs(browser)
  return ['four starters, THE PATTERN first and locked','old saves keep earned blades','arcade blade links','tier order, jump and labels','still prestige frames','rival and level picked, kept and offered again','steer with one thumb, press with the other'],{}
 print('Touch layouts: '+PART,flush=True);touch_layouts(browser)
 return [f'touch layouts: {PART}','first battle offer on every size'],{}
run('tests/touch_check.py '+PART,body)
