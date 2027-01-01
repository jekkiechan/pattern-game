"""Two players on one screen, in real 3D. Serve the repository on port 8000, or set GAME_URL.
Every part is a function that takes the browser; name one to run only that: python tests/table_check.py memory"""
import os, shutil, sys, time
from playwright.sync_api import sync_playwright
from browser_common import OUT, errors, bad, observe, load, screen
# Counts the graphics memory the page holds. A page cannot ask its graphics chip, so every order for memory is written down as it goes by.
LEDGER='''(()=>{const P=WebGL2RenderingContext.prototype,held=window.held={tex:new Map(),rb:new Map(),buf:new Map(),built:0},now={};let unit=0;
 const wide={0x8058:4,0x8C43:4,0x881A:8,0x8C3A:4,0x81A6:4,0x81A5:2,0x8D62:2,0x8229:1},per=f=>wide[f]??4,chain=(w,h,f,n)=>{let b=0;for(let i=0;i<n;i++)b+=per(f)*Math.max(1,w>>i)*Math.max(1,h>>i);return b;};
 const on=(name,after)=>{const was=P[name];P[name]=function(...a){const r=was.apply(this,a);after(a,r);return r;};},slot=t=>t>=0x8515&&t<=0x851A?unit+':cube':unit+':'+(t===0x8513?'cube':t);
 on('activeTexture',([u])=>{unit=u;});on('bindTexture',([t,x])=>{now[slot(t)]=x;});on('bindRenderbuffer',([,x])=>{now.rb=x;});on('bindBuffer',([t,x])=>{now['b'+t]=x;});
 on('texStorage2D',([t,n,f,w,h])=>held.tex.set(now[slot(t)],{w,h,f,bytes:chain(w,h,f,n)*(t===0x8513?6:1)}));
 on('texImage2D',a=>{if(a.length>=9&&a[1]===0)held.tex.set(now[slot(a[0])],{w:a[3],h:a[4],f:a[2],bytes:per(a[2])*a[3]*a[4]});});
 on('generateMipmap',([t])=>{const e=held.tex.get(now[slot(t)]);if(e&&!e.mips){e.mips=1;e.bytes=chain(e.w,e.h,e.f,1+Math.floor(Math.log2(Math.max(e.w,e.h))));}});
 on('renderbufferStorage',([,f,w,h])=>held.rb.set(now.rb,{w,h,f,n:1,bytes:per(f)*w*h}));on('renderbufferStorageMultisample',([,n,f,w,h])=>held.rb.set(now.rb,{w,h,f,n,bytes:per(f)*w*h*n}));
 on('bufferData',([t,d])=>held.buf.set(now['b'+t],{bytes:typeof d==='number'?d:d?.byteLength??0}));on('createProgram',()=>{held.built++;});
 for(const [name,kind] of [['deleteTexture','tex'],['deleteRenderbuffer','rb'],['deleteBuffer','buf']])on(name,([x])=>held[kind].delete(x));
 held.sum=()=>{const kind=k=>[...held[k].values()].reduce((n,e)=>n+e.bytes,0),d=__bey.display,i=d.renderer.info;return {bytes:kind('tex')+kind('rb')+kind('buf'),geometries:i.memory.geometries,textures:i.memory.textures,programs:i.programs.length,models:d.models.size,canvas:[d.canvas.width,d.canvas.height],loose:[...held.rb.values()].filter(e=>e.n===1).map(e=>e.w+'x'+e.h)};};
})()'''
# What the game left on the canvas in the frame just drawn: its size, the size it should have, and how many colours are on it.
LOOK='''()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const s=document.getElementById('scene'),r=s.getBoundingClientRect(),c=document.createElement('canvas'),x=c.getContext('2d'),k=__bey.display.pixelRatio(),seen=new Set();
 c.width=c.height=24;x.drawImage(s,0,0,24,24);const d=x.getImageData(0,0,24,24).data;for(let i=0;i<d.length;i+=4)seen.add((d[i]>>4)*256+(d[i+1]>>4)*16+(d[i+2]>>4));done({size:[s.width,s.height],want:[Math.floor(r.width*k),Math.floor(r.height*k)],colours:seen.size});})))'''
def table(b,size=(390,844),quality=1):
 """A page with every blade won, drawing in 3D at a fixed quality even without a graphics chip."""
 c=b.new_context(viewport={'width':size[0],'height':size[1]},has_touch=True,is_mobile=True)
 c.add_init_script('if(!localStorage.beybattleLeague)localStorage.beybattleLeague=JSON.stringify({medals:Array(9).fill(3)})');c.add_init_script(LEDGER)
 p=c.new_page();observe(p);load(p,f'beybattle.html?quality={quality}');assert p.evaluate('__bey.display.is3D'),'needs WebGL';return p
def battle(p,blades,arena='stadium'):
 """From wherever the page is to the first round between these two blades."""
 if p.evaluate("__bey.screen!=='friend'"):p.tap('#play-friend');p.tap('[data-do=share]')
 p.evaluate('([blades,arena])=>{const t=__bey.friends.table;t.blades=blades;t.arena=arena;}',[blades,arena]);p.tap('#friend-go');ready(p)
def ready(p):p.wait_for_function("__bey.screen==='battle'&&__bey.match.state==='ready'")
def fight(p,loser,lobby=False):
 """Launch, both specials, and the round is over. Then on to the next one, or back to the lobby."""
 for seat in ('player','rival'):p.evaluate("s=>document.querySelector(`.seat.${s} .seat-launch`).click()",seat)
 p.wait_for_function("__bey.match.state==='playing'")
 p.evaluate('()=>{const m=__bey.match;for(let i=0;i<90;i++)m.step();for(const b of m.blades)b.energy=100;m.special(0);m.special(1);}');p.wait_for_timeout(300)
 p.evaluate('i=>{const m=__bey.match;m.lock=null;m.blades[i].spin=0;}',loser);screen(p,'result')
 if lobby:p.evaluate("()=>{const b=document.getElementById('result-loadout');b.hidden=false;b.click();}");screen(p,'friend')
 else:p.evaluate("document.getElementById('result-next').click()");ready(p)
# An iPad closes a page that takes too much memory, which a player sees as a crash. So a rematch must cost nothing, and nothing may be held that is not on show.
def memory(b):
 p=table(b);battle(p,[31,32]);held=[]
 for n in range(4):fight(p,n%2);held.append(p.evaluate('held.sum()'))
 first=held[1]   # the second rematch has seen everything there is
 for now in held[2:]:
  for k in ('geometries','textures','programs','models'):assert now[k]==first[k],('a round left something behind',k,held)
  assert abs(now['bytes']-first['bytes'])<2e5,('graphics memory grows by the round',held)
 # three.js hands every smoothed target a second depth buffer that nobody reads.
 assert not first['loose'],('depth buffers nobody reads',first['loose'])
 # In the lobby the arena is out of sight, and everything the size of the screen has gone back.
 fight(p,0,lobby=True);p.wait_for_function('__bey.display.canvas.width===1');away=p.evaluate('held.sum()');assert away['bytes']<first['bytes']*.6,('the lobby holds on to the battle',away,first)
 # Other blades and arenas, then the first two again: a bounded cache, not a growing one.
 for n,arena in enumerate(['rail','glacier','volcano','cyber']):battle(p,[n*2+1,n*2+2],arena);fight(p,n%2,lobby=True)
 battle(p,[31,32]);fight(p,1);last=p.evaluate('held.sum()');assert last['models']<=8 and last['textures']<=first['textures']+8 and last['bytes']<first['bytes']*1.2,('matches pile up',first,last)
 return {'rounds':held,'lobby':away,'afterFiveMatches':last}
# The picture is given back whenever its page is out of sight. It has to return whole, at the right size, every time.
def picture(b):
 p=table(b);seen={}
 def look(where):
  v=p.evaluate(LOOK);assert v['size']==v['want'] and v['colours']>8,('blank or the wrong size',where,v);seen[where]=v['colours']
 look('home')
 for n in (1,2):
  battle(p,[1,2]);look(f'battle {n}')
  if n==1:
   p.set_viewport_size({'width':844,'height':390});look('turned');p.set_viewport_size({'width':390,'height':844});look('turned back')
   for tier in (0,2,1):p.evaluate('t=>__bey.display.setTier(t)',tier);look(f'quality {tier}')
   p.evaluate("()=>{window.lose=__bey.display.renderer.getContext().getExtension('WEBGL_lose_context');lose.loseContext();}");p.wait_for_function('__bey.paused');p.evaluate('lose.restoreContext()')
   p.wait_for_function('!__bey.display.renderer.getContext().isContextLost()');p.wait_for_timeout(500);p.evaluate("document.getElementById('resume-button').click()");look('graphics back')
  p.evaluate('()=>{const m=__bey.match;m.launch(1,1);m.blades[0].spin=0;}');screen(p,'result');look(f'result {n}')
  p.evaluate("()=>{const b=document.getElementById('result-loadout');b.hidden=false;b.click();}");screen(p,'friend')
  if n==1:   # the same while nothing is on show
   p.evaluate('lose.loseContext()');p.wait_for_timeout(300);p.evaluate('lose.restoreContext()');p.wait_for_function('!__bey.display.renderer.getContext().isContextLost()');p.wait_for_timeout(300)
   p.evaluate("()=>{if(__bey.paused)document.getElementById('resume-button').click();}")
 p.evaluate("()=>document.querySelector('#friend-screen .back-button').click()");p.evaluate("()=>document.querySelector('#friend-screen .back-button').click()");screen(p,'home');look('home again');p.evaluate("__bey.setup('duel')");look('blades')
 return {'colours':seen}
PARTS={'memory':memory,'picture':picture}
if __name__=='__main__':
 wanted=sys.argv[1:] or list(PARTS);assert set(wanted)<=set(PARTS),('parts are',*PARTS)
 with sync_playwright() as pw:
  for name in wanted:
   at=time.time();b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
   found=PARTS[name](b);b.close();assert not errors,errors;assert not bad,bad;print(name,'ok',round(time.time()-at),'s',found)
