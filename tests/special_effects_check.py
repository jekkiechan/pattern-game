"""Signature move rendering checks; called by browser_check.py in CI."""
import os, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

PIXELS = """() => {
 const c=document.getElementById('special-effects');
 const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
 let n=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>0)n++;return n;
}"""
IMAGE = "document.getElementById('special-effects').toDataURL()"
# WebGL draws its effects inside the 3D scene: count live effects, and compare the
# exact picture by drawing one extra frame in which no time passes.
LIVE = '__bey.display.stats().effects'
FRAME = "(()=>{const d=__bey.display;d.render(0,1,0);return d.canvas.toDataURL();})()"

SIGNATURE = {19:'jaws',20:'void',21:'orbit',22:'drive',26:'thorns',30:'dragon',31:'pattern',32:'hole',33:'road'}
PICK = """(id) => {
 document.getElementById('change-rival').click();const card=document.querySelector(id===null?'#rival-list .any-rival':`#rival-list [data-id="${id}"]`);
 if(card.getAttribute('aria-pressed')!=='true')card.click();   // a second tap would open its card
 document.querySelector('#rival-dialog .dialog-close').click();
 if(id!==null&&document.getElementById('rival-name').textContent!==__bey.roster[id].name)throw Error('rival not picked');
}"""


def check_special_effects(browser, base, out, backends=(False, True)):
 errors=[]
 for fallback in backends:
  context=browser.new_context(viewport={'width':1280,'height':900})
  page=context.new_page();page.on('pageerror',lambda error:errors.append(str(error)))
  page.add_init_script("localStorage.setItem('beybattleLeague',JSON.stringify({sound:false,motion:true,low:false,intro:false,trained:true,league:{medals:[3,3,3,3,3,3,3,3,3]}}))")
  if fallback:
   page.add_init_script("const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.startsWith('webgl')?null:get.call(this,t,...a)}")
  # Install and pause before the app queues requestAnimationFrame. Switching
  # a live animation clock in Playwright 1.55 can leave stale resize frames.
  page.clock.install(time=1000000);page.clock.pause_at(1001000)
  page.goto(base+'/beybattle.html');page.wait_for_function('window.__bey')
  if fallback:assert page.evaluate('__bey.display.stats().backend')=='canvas2d'
  else:assert page.evaluate('__bey.display.stats().models')>0

  drawn,picture=(PIXELS,IMAGE) if fallback else (LIVE,FRAME)
  def advance(ms):
   # Keep software WebGL work bounded per browser-clock turn.
   while ms>0:
    step=min(80,ms);page.clock.fast_forward(step);ms-=step

  def begin(blade,rival=None):
   page.evaluate("__bey.setup('duel')")
   assert page.evaluate(drawn)==0,'menu transition must clear effects'
   page.click('[data-filter="all"]',force=True)
   page.fill('#blade-search',page.evaluate('(id)=>__bey.roster[id].name',blade))
   if page.evaluate('__bey.selected')!=blade:page.click(f'#blade-grid [data-id="{blade}"]',force=True)   # a second tap would open its card
   page.evaluate(PICK,rival)   # none: a surprise again, whoever was picked before
   page.click('#start-match',force=True);page.click('#auto-launch',force=True)
   advance(1000)
   # Keep AI choices out of screenshot timing; the actual special input is tested.
   page.evaluate('__bey.match.blades[1].decision=100;__bey.match.blades[1].warning=0;__bey.match.blades[0].energy=100')

  for blade,kind in [(0,'rush'),(3,'wave'),(6,'guard'),(9,'mend'),(2,'drain'),(4,'counter'),(32,'hole'),(33,'road')]:
   print(f'Special effect: {kind} / {"Canvas" if fallback else "WebGL"}',flush=True)
   begin(blade)
   page.keyboard.press('Space');advance(200)
   actual=page.evaluate('__bey.match.blades[0].specialType')
   assert actual==kind
   banner=page.locator('.special-callout.player')
   assert banner.is_visible() and banner.get_attribute('data-kind')==actual
   assert page.evaluate('__bey.match.blades[0].cfg.specialName') in banner.text_content()
   assert page.evaluate(drawn)>(100 if fallback else 0),'special must visibly render in the arena'
   if not fallback:assert page.evaluate('__bey.display.beastOnStage()'),'a signature move summons its spirit'
   assert page.evaluate('__bey.match.blades[0].stats.specials')==1
   page.screenshot(path=str(out/f'special-{kind}-{ "canvas" if fallback else "webgl" }.png'))
   if kind=='rush':
    page.keyboard.press('p');frozen=page.evaluate(picture)
    advance(500);assert page.evaluate(picture)==frozen,'pause must freeze visual time'
    page.click('#resume-button',force=True);advance(100)
    assert page.evaluate(picture)!=frozen
   left=round(page.evaluate('__bey.match.blades[0].specialTime')*1000)
   advance(max(3400,left+600)+(0 if fallback else 2200))   # as long as the move lasts, and the slow-motion cut-in
   assert page.locator('.special-callout:not([hidden])').count()==0
   assert page.evaluate(PIXELS if fallback else '__bey.display.beastOnStage()?1:0')==0,'expired moves must not leave trails or shields'

  # The top tiers own their moves: each must draw its own signature, not the shared
  # kind effect. Two per match also proves that a pair of them can share the arena.
  for mine,theirs in [(31,20),(32,30),(21,19),(22,26),(33,31)]:
   print(f'Signatures: {mine} + {theirs} / {"Canvas" if fallback else "WebGL"}',flush=True)
   begin(mine,theirs)
   programs=None if fallback else page.evaluate('__bey.display.renderer.info.programs.length')
   page.keyboard.press('Space')
   page.evaluate('__bey.match.blades[1].energy=100;__bey.match.special(1)');advance(480)
   for i,side,blade in [(0,'player',mine),(1,'rival',theirs)]:
    card=page.locator(f'.special-callout.{side}')
    assert card.is_visible() and card.get_attribute('data-tier')==page.evaluate('(id)=>__bey.roster[id].tier',blade)
    assert page.evaluate('(id)=>__bey.roster[id].specialName',blade) in card.text_content()
    assert card.locator('img').evaluate('(el)=>el.src').endswith(f'/{blade}.webp')
    assert ('god' in card.get_attribute('class').split())==(page.evaluate('(id)=>__bey.roster[id].tier',blade)=='GOD')
    if not fallback:assert page.evaluate('(i)=>__bey.display.stats().signatures[i]',i)==SIGNATURE[blade],(blade,page.evaluate('__bey.display.stats().signatures'))
   assert page.evaluate(drawn)>(100 if fallback else 0)
   if mine==31:
    page.keyboard.press('p');frozen=page.evaluate(picture);advance(400)
    assert page.evaluate(picture)==frozen,'pause must freeze a signature move'
    cards=[page.locator('.special-callout.'+side).evaluate('(el)=>el.innerHTML') for side in ('player','rival')];advance(160)
    assert cards==[page.locator('.special-callout.'+side).evaluate('(el)=>el.innerHTML') for side in ('player','rival')],'pause must freeze the name cards'
    page.click('#resume-button',force=True)
   # Cut the specials short: the picture must let go soon after the rules do.
   page.evaluate('__bey.match.blades.forEach(b=>{b.specialTime=0})');advance(3000 if fallback else 3600)
   assert page.locator('.special-callout:not([hidden])').count()==0 and not page.evaluate("document.body.classList.contains('cut-in')")
   if fallback:assert page.evaluate(PIXELS)==0,'an expired signature must clear'
   else:
    assert page.evaluate('__bey.display.stats().signatures')==[None,None],'an expired signature must let go'
    assert page.evaluate('__bey.display.renderer.info.programs.length')==programs,'no shader may compile during a fight'

  # Name cards keep off the scoreboard, the buttons and each other on phones and tablets.
  begin(31,32);page.keyboard.press('Space');page.evaluate('__bey.match.blades[1].energy=100;__bey.match.special(1)');advance(320)
  for width,height in [(390,664),(844,340),(820,1180)]:
   page.set_viewport_size({'width':width,'height':height});advance(160)
   boxes={s:page.locator(s).bounding_box() for s in ['.special-callout.player','.special-callout.rival','#scoreboard','#dash-button','#guard-button','#special-button']}
   for card in ['.special-callout.player','.special-callout.rival']:
    a=boxes[card];assert a and a['x']>=-1 and a['x']+a['width']<=width+1 and a['y']>=0 and a['y']+a['height']<=height,(card,a)
    for other,b in boxes.items():
     if other!=card:assert a['x']+a['width']<=b['x']+1 or b['x']+b['width']<=a['x']+1 or a['y']+a['height']<=b['y']+1 or b['y']+b['height']<=a['y']+1,(width,height,card,a,other,b)
   page.screenshot(path=str(out/f'signature-cards-{width}-{ "canvas" if fallback else "webgl" }.png'))
  # On short phones, either way up, THE PATTERN's figure stands clear between the scoreboard and his card.
  if not fallback:
   for width,height in [(390,664),(375,553),(844,390)]:
    page.set_viewport_size({'width':width,'height':height});begin(31,2);page.keyboard.press('Space');advance(1500)
    head,foot,top,card=page.evaluate("""()=>{const d=__bey.display,p=d.fighters[0].root.position,box=q=>document.querySelector(q).getBoundingClientRect(),y=h=>box('#battle-view').top+d.project(p.x,p.z,h).y;
     return [y(4),y(0),Math.max(box('#scoreboard').bottom,box('#pause-button').bottom),box('.special-callout.player').top];}""")
    assert top<=head<foot<=card,(width,height,'the summoned figure is covered',head,foot,top,card)
    page.screenshot(path=str(out/f'signature-figure-{width}x{height}.png'))
  page.set_viewport_size({'width':1280,'height':900})

  # A chosen rival: the top tiers' spirits leave sooner, and one may go between the two still pictures below.
  begin(6,2);page.keyboard.press('Space')
  page.evaluate('__bey.match.blades[1].energy=100;__bey.match.special(1)');advance(100)
  assert page.locator('.special-callout:not([hidden])').count()==2
  for width,height in [(390,844),(320,568),(844,390)]:
   page.set_viewport_size({'width':width,'height':height})
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'transient overflow at {width}x{height}'
   advance(160)
   overflow=page.evaluate("""() => ({width:innerWidth,scroll:document.documentElement.scrollWidth,
    elements:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth).map(el=>({id:el.id,cls:el.className,right:el.getBoundingClientRect().right}))})""")
   if overflow['scroll']>overflow['width']:page.screenshot(path=str(out/f'overflow-{width}.png'))
   assert overflow['scroll']<=overflow['width'],overflow
   for selector in ['.special-callout.player','.special-callout.rival','#dash-button','#guard-button','#special-button']:
    box=page.locator(selector).bounding_box()
    assert box and box['x']>=0 and box['x']+box['width']<=width+1,(width,height,selector,box)
    assert box['y']>=0 and box['y']+box['height']<=height+1,(width,height,selector,box)
   if fallback:assert page.locator('#special-effects').evaluate('(el)=>getComputedStyle(el).pointerEvents')=='none'
   page.screenshot(path=str(out/f'special-simultaneous-{width}-{ "canvas" if fallback else "webgl" }.png'))

  # Switching settings mid-special removes motion immediately on resume.
  page.click('#settings-button',force=True);page.check('#motion-setting',force=True);page.check('#quality-setting',force=True)
  page.locator('#settings-dialog .dialog-close').click(force=True);advance(160)
  assert page.evaluate('__bey.display.motion') is False
  assert page.locator('.special-callout.player').evaluate('(el)=>el.style.transform')=='none','reduced motion must render after the settings dialog closes'
  canvas=page.locator('#special-effects' if fallback else '#scene')
  # Performance mode never draws more than one pixel per CSS pixel; without a
  # graphics chip the 3D view stays inside a smaller pixel budget as well.
  pixels,shown=canvas.evaluate('(el)=>el.width'),round(page.evaluate('__bey.display.width'))
  assert pixels==shown if fallback else shown*.39<=pixels<=shown,(pixels,shown)
  # With positions fixed, reduced motion has no time-varying arena decoration.
  page.evaluate('__bey.match.step=()=>{}')
  before=page.evaluate(picture);advance(200);assert page.evaluate(picture)==before
  if not fallback:assert page.evaluate('__bey.display.timeScale')==1 and page.evaluate('__bey.display.director.trauma')==0,'no slow motion or shake with reduced motion'
  page.screenshot(path=str(out/f'special-reduced-{ "canvas" if fallback else "webgl" }.png'))
  # A signature move without motion is one still emblem of its own, held while it lasts.
  begin(31,30);page.keyboard.press('Space');page.evaluate('__bey.match.blades[1].energy=100;__bey.match.special(1);__bey.match.step=()=>{}');advance(160)
  if not fallback:assert page.evaluate('__bey.display.stats().signatures')==['pattern','dragon'] and page.evaluate('__bey.display.timeScale')==1
  before=page.evaluate(picture);advance(240);assert page.evaluate(picture)==before,'a reduced-motion signature must hold still'
  page.screenshot(path=str(out/f'signature-reduced-{ "canvas" if fallback else "webgl" }.png'))

  page.click('#settings-button',force=True);page.uncheck('#motion-setting',force=True)
  page.locator('#settings-dialog .dialog-close').click(force=True)
  begin(3);page.evaluate('__bey.match.blades[1].spin=1');page.keyboard.press('Space');advance(48)
  assert page.evaluate('__bey.match.state')=='over'
  assert page.evaluate(drawn)>0,'a finishing special still shows its hit burst'
  advance(1500 if fallback else 3400)
  assert page.evaluate('__bey.screen')=='result'
  if fallback:assert page.evaluate(PIXELS)==0
  context.close()
 assert not errors,errors
 print('Special effects: all seven types, eight named signatures and their name cards, WebGL/Canvas, pause, cleanup, simultaneous moves, mobile, reduced motion, performance mode, finishing hit.',flush=True)


if __name__=='__main__':
 out=Path(os.environ.get('QA_OUTPUT','/tmp/beybattle-special-qa'));out.mkdir(parents=True,exist_ok=True)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
  check_special_effects(browser,os.environ.get('GAME_URL','http://127.0.0.1:8000'),out)
  browser.close()
