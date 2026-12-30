#!/usr/bin/env python3
"""Record the "how to play" clips and pictures from the real game.

  python scripts/capture-lessons.py               everything (about ten minutes)
  python scripts/capture-lessons.py dash gate     only these
  python scripts/capture-lessons.py --list        what there is

Run `npm run build` first, and again after any change to the arena, the blades, the
buttons or the scoreboard. Then raise VERSION in js/lessons.js so players get the new
files. Needs Playwright, Pillow and an ffmpeg with libx264 and libvpx-vp9 (a system one,
or `pip install imageio-ffmpeg`). CHROMIUM_PATH picks the browser, as in the tests.

Every shot drives the shipped page in Chromium with a frozen clock, one frame at a time,
so a slow machine still records smooth, repeatable play. Lessons call the real buttons;
finger targets come from the page's own layout, never from fixed positions.

Writes to assets/lessons: <id>.mp4 (H.264, what iPhone and iPad play), <id>.webm (VP9),
<id>.webp (poster) and <id>-steps.webp (three key moments; its geometry matches
.clip-steps in css/lessons.css), controls.webp, finish-*.webp and arena-*.webp.
"""
import argparse, functools, http.server, io, os, shutil, subprocess, sys, tempfile, threading, time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'assets'/'lessons'
FPS=24
SIZE=(576,720)                     # every clip: 384x480 css pixels at 1.5x, the phone layout
BUDGET=250_000                     # bytes per video file
ME,FOE=31,2                        # THE PATTERN against COBALT DRAGOON

# Runs inside the page: the finger, the "NOW!" and css animations that follow our clock.
RECORDER=r"""()=>{
 const box=document.createElement('div');box.id='rec';
 box.innerHTML='<div class="rec-trail"></div><div class="rec-spot"></div><div class="rec-hand"><i></i><img src="assets/lessons/hand.svg" alt=""></div><b class="rec-word"></b>';
 const css=document.createElement('style');css.textContent=`
  .app-header,.match-topline,.battle-objective,#battle-hint,.steer-hint,.play-top,.play-caption,#coach,#toast{display:none!important}
  html,body{overflow:hidden!important;height:100%!important}
  .battle-screen{height:100vh!important}.scoreboard{margin-top:9px!important}.versus{visibility:hidden!important}
  body:not(.rec-talk) #battle-announcement{visibility:hidden!important}
  #rec{position:fixed;inset:0;z-index:9999;pointer-events:none;overflow:hidden}
  .rec-spot{position:absolute;border:4px solid #ffd24a;border-radius:14px;box-shadow:0 0 26px #ffd24a;opacity:0}
  .rec-spot.dim{box-shadow:0 0 26px #ffd24a,0 0 0 200vmax #0308146b}
  .rec-trail{position:absolute;height:26px;margin-top:-13px;border-radius:13px;transform-origin:0 50%;background:linear-gradient(90deg,#fff0,#ffd24a 70%,#fff);opacity:0}
  .rec-hand{position:absolute;left:0;top:0;width:0;height:0}
  .rec-hand img{position:absolute;width:104px;height:130px;left:-28px;top:-4px;filter:drop-shadow(0 8px 8px #0009)}
  .rec-hand i{position:absolute;width:96px;height:96px;left:-48px;top:-48px;border:6px solid #fff;border-radius:50%;box-shadow:0 0 18px #ffd24a;opacity:0}
  .rec-word{position:absolute;left:0;right:0;top:27%;text-align:center;font:italic 800 84px/1 var(--font-display);letter-spacing:0;color:#ffd24a;-webkit-text-stroke:3px #0b1730;paint-order:stroke fill;text-shadow:0 5px 0 #0b1730,0 0 40px #000;opacity:0}
  .rec-down{transform:translateY(4px) scale(.96)!important;filter:brightness(1.35)}
  .canvas-wrap{border:0!important;box-shadow:none!important;outline:0!important}
 `;
 document.head.append(css);document.body.append(box);
 const q=s=>box.querySelector(s),hand=q('.rec-hand'),ring=q('i'),word=q('.rec-word'),spot=q('.rec-spot'),trail=q('.rec-trail');
 const s={x:192,y:300,tx:192,ty:300,a:0,ta:0,down:0,tdown:0,rot:0,flip:1,up:1,ring:9,word:9,life:0,spot:0,tspot:0,spotEl:null,follow:null,pace:10,size:1,hold:0,trail:9};
 const seen=new WeakMap();
 const place=()=>{
  if(!s.follow)return;const el=document.querySelector(s.follow);const r=el?.getBoundingClientRect();if(!r?.width)return;
  // Reach down to the buttons at the bottom edge from above, clear of their names.
  s.up=innerHeight-r.bottom>45?1:-1;s.flip=r.left+r.width*.75+80>innerWidth?-1:1;s.tx=r.left+r.width*(s.flip<0?.25:.75);s.ty=r.top+r.height*(s.up>0?.55:.2);if(s.up>0)s.flip=1;
 };
 window.rec={
  point(sel){s.follow=sel;place();if(s.a<.05){s.x=s.tx+20*s.flip;s.y=s.ty-90;}s.ta=1;},
  touch(x,y,jump){s.follow=null;s.up=1;s.flip=1;s.tx=x;s.ty=y;if(jump||s.a<.05){s.x=x+(jump?0:20);s.y=y+(jump?0:80);}s.ta=1;},
  press(on=true){s.tdown=on?1:0;if(on){s.down=1;s.ring=0;}},
  // A held finger keeps pulsing; a flick leaves a streak behind it.
  hold(on){s.hold=on;},
  streak([x,y],[u,v]){const dx=u-x,dy=v-y;Object.assign(trail.style,{left:x+'px',top:y+'px',width:Math.hypot(dx,dy)+'px'});s.streak=Math.atan2(dy,dx);s.trail=0;},
  leave(){s.ta=0;s.tdown=0;s.follow=null;s.hold=0;},
  pace(n){s.pace=n;},
  word(text,life=.6){word.textContent=text;s.word=0;s.life=life;},
  spot(sel,dim){if(sel){s.spotEl=sel;spot.classList.toggle('dim',dim);}s.tspot=sel?1:0;},
  size(n){s.size=n;},
  held(sel,on){document.querySelector(sel)?.classList.toggle('rec-down',on);},
  // Css animations keep their own time, so hold them and move them by hand.
  sync(ms){for(const a of document.getAnimations()){
   if(!seen.has(a)){a.pause();seen.set(a,0);a.currentTime=0;continue;}
   if(a.playState==='running')a.pause();
   const at=seen.get(a)+ms,end=a.effect.getComputedTiming().endTime;seen.set(a,at);if(at>=end)a.finish();else a.currentTime=at;
  }},
  tick(ms,game){
   rec.sync(game);const d=ms/1000,k=1-Math.exp(-d*s.pace);place();
   s.x+=(s.tx-s.x)*k;s.y+=(s.ty-s.y)*k;s.a+=(s.ta-s.a)*(1-Math.exp(-d*14));s.down+=(s.tdown-s.down)*(1-Math.exp(-d*16));s.ring+=d;s.word+=d;s.spot+=(s.tspot-s.spot)*(1-Math.exp(-d*18));
   const lift=(1-s.down)*16,g=(1-s.down*.08)*s.size;
   hand.style.opacity=s.a;hand.style.transform=`translate(${s.x+lift*.5*s.flip}px,${s.y+lift*s.up}px) scale(${s.flip*g},${s.up*g}) rotate(${s.up<0?-14:0}deg)`;
   if(s.hold&&s.ring>.55)s.ring=0;const r=Math.min(1,s.ring/.4);ring.style.opacity=r<1?1-r*r:0;ring.style.transform=`scale(${.35+r*1.1})`;
   s.trail+=d;trail.style.opacity=s.trail<.55?1-s.trail/.55:0;if(s.trail<.6)trail.style.transform=`rotate(${s.streak}rad) scaleX(${Math.min(1,s.trail/.12)})`;
   const w=s.word,on=w<s.life?Math.min(1,w/.06):Math.max(0,1-(w-s.life)/.15);word.style.opacity=on;word.style.transform=`scale(${1+.7*Math.max(0,1-w/.14)})`;
   spot.style.opacity=s.spot;const el=s.spotEl&&document.querySelector(s.spotEl);if(el){const b=el.getBoundingClientRect();Object.assign(spot.style,{left:b.left-7+'px',top:b.top-7+'px',width:b.width+6+'px',height:b.height+6+'px'});}
  },
 };
 rec.sync(0);
}"""

class Take:
 """One browser page and the frames recorded from it."""
 def __init__(self,browser,base,size=(384,480),dpr=1.5,seed=7,save=None,quality=2):
  self.context=browser.new_context(viewport={'width':size[0],'height':size[1]},device_scale_factor=dpr,has_touch=True,is_mobile=True)
  self.page=page=self.context.new_page();self.base=base;self.quality=quality;self.errors=[];self.frames=[];self.marks={};self.debt=0
  page.on('pageerror',lambda e:self.errors.append(str(e)))
  page.add_init_script(f"{{let n={seed};Math.random=()=>{{n=n*16807%2147483647;return (n-1)/2147483646;}};}}")
  if save:page.add_init_script(save)
  page.clock.install(time=1_000_000);page.clock.pause_at(1_001_000)
 def js(self,code,arg=None):return self.page.evaluate(code,arg)
 def advance(self,ms):
  """Move the game on without recording."""
  while ms>0:
   step=min(40,ms);self.page.clock.fast_forward(int(step));self.js('ms=>window.rec?.sync(ms)',step);ms-=step
 def run(self,seconds,speed=1,until=None):
  """Record; `speed` slows the game (0 freezes it) while the finger keeps real time."""
  for _ in range(round(seconds*FPS)):
   self.debt+=1000/FPS*speed;step=int(self.debt);self.debt-=step
   if step:self.page.clock.fast_forward(step)
   self.js('([ms,game])=>rec.tick(ms,game)',[1000/FPS,step])
   self.frames.append(self.page.screenshot(type='png'))
   if until and self.js(until):return True
  return not until
 def need(self,seconds,speed,until):
  if not self.run(seconds,speed,until):raise RuntimeError(f'never happened: {until}')
 def contact(self,seconds,speed):
  """Until the blades hit."""
  hits='__bey.match.blades[0].stats.hits';self.need(seconds,speed,f'{hits}>{self.js(hits)}')
 def mark(self,name,focus=.5):self.marks[name]=(len(self.frames)-1,focus)
 # --- the finger
 def point(self,sel):self.js('s=>rec.point(s)',sel)
 def tap(self,sel,event='click'):
  self.js("""([sel,event])=>{rec.press();rec.held(sel,true);const b=document.querySelector(sel);
   if(event==='click')b.click();else b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));}""",[sel,event])
 def lift(self,sel):self.js('s=>{rec.press(false);rec.held(s,false);}',sel)
 def leave(self):self.js('()=>rec.leave()')
 def word(self,text,life=.6):self.js('([t,l])=>rec.word(t,l)',[text,life])
 def spot(self,sel=None,dim=True):self.js('([s,d])=>rec.spot(s,d)',[sel,dim])

# --- Beybattle -----------------------------------------------------------------
SAVE="localStorage.setItem('beybattleLeague',JSON.stringify({sound:false,motion:true,low:false,intro:false,player:%d,trained:true,league:{medals:[1,1,1,1,1,1,1,1,1]}}));"%ME
def battle(browser,base,quality=2,arena='stadium',player=ME,rival=FOE,go=True,cue='apart',**kw):
 """A real duel, held at the point where the lesson starts."""
 t=Take(browser,base,save=SAVE,quality=quality,**kw)
 t.page.goto(f'{base}/beybattle.html?quality={quality}');t.page.wait_for_function('window.__bey',polling=50)
 t.js('o=>__bey.stage(o)',{'player':player,'rival':rival,'arena':arena})
 t.page.wait_for_function("[...document.images].filter(i=>i.offsetParent).every(i=>i.complete)",polling=50)
 t.js(RECORDER);t.advance(320 if go else 900)
 if go:
  t.js("()=>document.getElementById('auto-launch').click()");t.advance(400)
  # The practice hook parks both blades, so each move plays out cleanly.
  t.js("cue=>{const m=__bey.match;m.practice=true;m.drill(cue);m.blades.forEach(b=>{b.energy=0;b.dashCD=0;});}",cue);t.advance(1900)
  t.js("()=>{document.getElementById('battle-announcement').textContent='';}")
 return t
TALK="()=>document.body.classList.add('rec-talk')"   # let the game shout its result
ME_FOE="const [me,foe]=__bey.match.blades;"
def gap(d):return f"(()=>{{{ME_FOE}return Math.hypot(me.x-foe.x,me.z-foe.z)<{d};}})()"

def goal(b,base,q):
 t=battle(b,base,q);t.js(f"()=>{{{ME_FOE}me.spin=foe.spin=100;}}");t.advance(400);t.run(.4);t.mark(1);t.spot('#opponent-card',False)
 for n,left in enumerate((62,24)):
  t.js(f"()=>{{{ME_FOE}__bey.match.drill('apart');me.dashCD=0;__bey.match.dash(0);}}");t.contact(1.2,1)
  t.js(f"()=>{{{ME_FOE}foe.spin={left};}}");t.run(.13,.3)
  if n==0:t.mark(2)
  t.run(.62)
 t.js(f"()=>{{{ME_FOE}const m=__bey.match;m.drill('apart');me.dashCD=0;m.practice=false;m.dash(0);}}");t.contact(1.2,1)
 t.js(TALK);t.js(f"()=>{{{ME_FOE}foe.spin=0;foe.finishBurst=false;}}");t.need(.5,1,"__bey.match.state==='over'")
 t.run(1.15);t.mark(3);t.mark('poster');t.run(.75)
 return t

def launch(b,base,q):
 t=battle(b,base,q,go=False);at="Math.abs(parseFloat(document.getElementById('launch-marker').style.left)-49)"
 t.run(.25);t.point('#launch-button');t.mark(1);t.need(3,1,at+'>40');t.need(3,1,at+'<19');t.need(2,.35,at+'<5')
 t.word('NOW!',.5);t.run(.3,0);t.mark(2);t.mark('poster');t.tap('#launch-button');t.run(.14,0);t.lift('#launch-button');t.leave()
 t.run(1.1);t.mark(3,.42);t.run(.45)
 return t

def dash(b,base,q):
 t=battle(b,base,q);t.run(.3);t.point('#dash-button');t.run(.6);t.mark(1);t.tap('#dash-button');t.run(.15);t.lift('#dash-button');t.leave()
 t.need(1,.55,gap(3.4));t.mark(2);t.contact(1.5,.3);t.run(.34,.2);t.mark(3);t.mark('poster');t.run(1.25)
 return t

def shield(t,late):
 """The rival charges; the finger waits, then taps Guard."""
 t.js("()=>__bey.match.drill('rush')");t.point('#guard-button');t.need(2,1,f"__bey.match.blades[1].rush>0&&{gap(4.2)}")
 if late:t.word('WAIT…',.35)
 t.need(2,.4,gap(late))

def guard(b,base,q):
 t=battle(b,base,q);t.run(.2);shield(t,2.7);t.mark(1);t.word('NOW!',.45);t.spot('#guard-button');t.run(.4,0)
 t.tap('#guard-button');t.run(.12,0);t.mark(2);t.spot();t.lift('#guard-button');t.leave();t.contact(1.5,.35);t.run(.3,.3);t.mark(3);t.mark('poster');t.run(1.3)
 return t

def counter(b,base,q):
 t=battle(b,base,q);t.run(.12);shield(t,2.1);t.word('NOW!',.4);t.spot('#guard-button');t.run(.34,0);t.mark(1);t.tap('#guard-button');t.run(.12,0);t.spot();t.lift('#guard-button')
 t.need(1.5,.4,"__bey.match.blades[0].counterReady>0");t.point('#dash-button');t.run(.35,.4);t.mark(2);t.run(.45,.8)
 t.js(f"()=>{{{ME_FOE}me.counterReady=1.8;foe.thrown=foe.recoil=0;}}");t.spot('#dash-button');t.run(.35,.1);t.tap('#dash-button');t.run(.12,.2);t.spot();t.lift('#dash-button');t.leave()
 t.contact(1.5,.45);t.run(.32,.2);t.mark(3);t.mark('poster');t.run(1)
 return t

def special(b,base,q):
 t=battle(b,base,q);t.js(f"()=>{{{ME_FOE}me.energy=46;}}")
 for i in range(16):
  t.js(f"()=>{{{ME_FOE}me.energy=Math.min(100,me.energy+3.6);}}");t.run(1/FPS)
  if i==3:t.mark(1)
  if i==9:t.point('#special-button')
 t.spot('#special-button');t.run(.4,.3);t.mark(2);t.tap('#special-button');t.run(.12,.3);t.spot();t.lift('#special-button');t.leave()
 t.run(1.2,1.25);t.mark('poster');t.js("()=>{document.getElementById('rival-warning').style.visibility='hidden';__bey.match.cue='';}")
 # The rival crosses the floor, tile after tile turns gold, and all of it strikes at once.
 t.need(3,1.9,"__bey.match.blades[0].specialHit");t.run(.2,.8);t.mark(3,.18);t.run(1,1.1)
 return t

def clash(b,base,q):
 t=battle(b,base,q);t.js("()=>__bey.match.drill('clash')");t.need(2,.6,'__bey.match.lock');t.js('()=>rec.pace(30)');t.point('#clash-button')
 # Three rings close, slowly enough to see it coming, and the finger lands as each one meets the gold.
 for i,beat in enumerate((.75,1.3,1.85)):
  if not i:t.need(3,.6,f'__bey.match.lockClock>={beat}-.3');t.mark(1)
  t.need(3,.55,f'__bey.match.lockClock>={beat}-.02');t.tap('#clash-button','pointerdown');t.run(.1,.55)
  if i==1:t.mark(2);t.mark('poster')
  t.lift('#clash-button');t.run(.1,.55)
 t.leave();t.js(TALK);t.run(.4,.4);t.mark(3);t.run(1.1)
 return t

def gate(b,base,q):
 t=battle(b,base,q,cue='gate');t.js(f"()=>{{{ME_FOE}foe.spin=14;foe.warning=0;}}");t.spot('#opponent-card',False);t.run(.75);t.mark(1);t.spot();t.point('#dash-button');t.run(.5);t.tap('#dash-button');t.run(.12);t.mark(2);t.lift('#dash-button');t.leave()
 t.contact(1.5,.5);t.js(TALK);t.need(2,.4,"__bey.match.state==='over'");t.run(.9,.6);t.mark(3);t.mark('poster');t.run(1.2)
 return t

FINGER="""([type,x,y])=>{const c=document.getElementById('scene');c.setPointerCapture=()=>{};c.releasePointerCapture=()=>{};
 c.dispatchEvent(new PointerEvent(type,{pointerId:5,button:0,buttons:1,clientX:x,clientY:y,bubbles:true,cancelable:true}));}"""
def steer(b,base,q):
 where="([x,z])=>{const r=__bey.display.canvas.getBoundingClientRect(),p=__bey.display.project(x,z,.1);return [r.left+p.x,r.top+p.y];}"
 t=battle(b,base,q);t.run(.25);spot=[.6,2.7];x,y=t.js(where,spot)
 # Hold: the blade curves toward the finger.
 t.js('at=>rec.touch(...at)',[x,y]);t.run(.35);t.js('()=>{rec.press();rec.hold(1);}');t.js(FINGER,['pointerdown',x,y]);t.run(.2);t.mark(1)
 t.need(1.9,1,f"(()=>{{{ME_FOE}return Math.hypot(me.x-{spot[0]},me.z-{spot[1]})<1.05;}})()");t.mark(2);t.mark('poster')
 t.js(FINGER,['pointerup',x,y]);t.js('()=>rec.press(false)');t.leave();t.js("()=>{__bey.match.drill('apart');__bey.match.blades[0].dashCD=0;}");t.run(.7)
 # Flick: a quick swipe at the rival is a dash.
 a,c=(t.js(f"()=>{{{ME_FOE}return ({where})([{who}.x,{who}.z]);}}") for who in('me','foe'));end=[a[0]+(c[0]-a[0])*.85,a[1]+(c[1]-a[1])*.85]
 t.js('at=>{rec.touch(...at);rec.pace(20);}',a);t.run(.35);t.js('()=>rec.press()');t.js(FINGER,['pointerdown',*a])
 t.js('([a,b])=>{rec.touch(...b);rec.streak(a,b);}',[a,end]);t.run(.17);t.js(FINGER,['pointermove',*end]);t.js(FINGER,['pointerup',*end]);t.mark(3);t.js('()=>rec.press(false)');t.leave()
 t.contact(1,.5);t.run(1)
 return t

def hill(b,base,q):
 where="([x,z])=>{const r=__bey.display.canvas.getBoundingClientRect(),p=__bey.display.project(x,z,.1);return [r.left+p.x,r.top+p.y];}"
 t=battle(b,base,q,cue='climb');t.run(.3);spot=[-2.3,-2.2];x,y=t.js(where,spot)
 t.js('at=>rec.touch(...at)',[x,y]);t.run(.35);t.js('()=>{rec.press();rec.hold(1);}');t.js(FINGER,['pointerdown',x,y]);t.run(.25);t.mark(1)
 t.need(1.9,1,f"(()=>{{{ME_FOE}return Math.hypot(me.x-({spot[0]}),me.z-({spot[1]}))<.9;}})()")
 t.js("()=>{__bey.match.cue='dive';__bey.match.blades[0].dashCD=0;}");t.run(.25);t.js(FINGER,['pointerup',x,y]);t.js('()=>rec.press(false)');t.mark(2)
 t.point('#dash-button');t.run(.55,.6);t.tap('#dash-button');t.run(.12,.6);t.lift('#dash-button');t.leave()
 t.need(1.5,.5,'__bey.match.blades[0].stats.downhills>0');t.js(TALK);t.run(.2,.5);t.mark(3);t.mark('poster');t.run(.3,.5);t.run(.9)
 return t

# --- Skybound ------------------------------------------------------------------
def sky(browser,base,stage):
 """The climb on a small upright phone: the real page, drawn a little closer. `stage` None is a Storm Run."""
 t=Take(browser,base,save="localStorage.setItem('climberSkybound',JSON.stringify({version:1,medals:[7,7,7,7,7,7,7,7,7,7],blade:'pattern',best:0,gems:0,trail:'spark',sound:false,reduced:false}));")
 t.page.goto(f'{base}/beyblade-climber.html');t.page.wait_for_function('window.patternClimberReady',polling=50)
 t.js("()=>{const size=resize;resize=()=>{size();Object.assign(view,{scale:.96,H:innerHeight/.96,W2:400,left:0,pad:118/.96});view.anchor=(view.H-view.pad)*.6;ctx.setTransform(canvas.width/view.W2,0,0,canvas.height/view.H,0,0);if(player)look(1);};}")
 t.js(RECORDER)
 t.js("""()=>{const s=document.createElement('style');s.textContent='.hud,#result-dialog{display:none!important}#burst-button{margin-left:0}';document.head.append(s);rec.size(.8);}""")
 t.js('i=>i===null?startStorm(77):startStage(i)',stage)
 # Pilot: hold the button that carries the Bey over its next landing, then let go.
 t.js("""()=>{window.pilot={to:null,auto:false};const read=readInput;
  readInput=()=>{let side=0;const p=pilot.to;if(pilot.auto){autopilot();side=input.right?1:input.left?-1:0;}else if(p){const d=p.x+(p.w||0)/2-(player.x+player.vx*6.5);side=player.vy<5&&Math.abs(d)>9?Math.sign(d):0;}held.right=side>0;held.left=side<0;const b=input.burst;read();input.burst=b;};
  window.step=i=>platforms.find(p=>p.i===i&&!p.side);
  // Drop the Bey onto platform i, a moment before it lands.
  window.put=(i,over=70)=>{const p=step(i);player.x=player.prevX=p.x+p.w/2;player.y=player.prevY=p.y-player.radius-over;player.vx=player.vy=0;run.highY=player.y;run.landed=i-1;run.combo=0;pilot.to=null;focus=player.prevFocus=Math.min(focus,player.y);clearBits();};
  window.finger=()=>{const now=held.left?'left':held.right?'right':'';for(const k of ['left','right'])document.getElementById(k+'-button').classList.toggle('held',k===now);
   if(now&&now!==finger.last)rec.point('#'+now+'-button');if(!!now!==!!finger.was)rec.press(!!now);finger.was=now;finger.last=now||finger.last;};}""")
 t.page.wait_for_timeout(1);t.js("async()=>{await Promise.all([worldSheet(run.world),things(),beys(),...FRIENDS.map(f=>face(f.id))].map(p=>p.decode()));}")
 return t
def climb(t,i,seconds=2,speed=1,finger=True,until=None):
 """Fly to platform i and stop on touchdown."""
 t.js('i=>{pilot.to=step(i);}',i);before=t.js('run.landings')
 for _ in range(round(seconds*FPS)):
  t.run(1/FPS,speed)
  if finger:t.js('()=>finger()')
  if t.js(until) if until else t.js('n=>run.landings>n||state!=="playing"',before):return
 raise RuntimeError(f'never reached platform {i}')

def sky_steer(b,base,q):
 t=sky(b,base,0);t.js('()=>put(3)');t.point('#right-button');climb(t,3,finger=False)
 climb(t,4,until='player.vy>-5');t.mark(1);climb(t,4,until='player.vy>2');t.mark(2);climb(t,4);t.run(.08);t.mark(3);t.mark('poster');climb(t,5);climb(t,6);t.leave();t.run(.45)
 return t

def sky_burst(b,base,q):
 t=sky(b,base,0);t.js('()=>{put(2);player.energy=20;syncHUD();}');climb(t,2,finger=False);climb(t,3,until='collectStars[1].collected');t.mark(1);climb(t,3)
 t.js('()=>{player.energy=100;syncHUD();}');t.leave();t.point('#burst-button');climb(t,4,finger=False,until='player.vy>-1.5');t.spot('#burst-button');t.run(.4,0);t.mark(2)
 t.tap('#burst-button','pointerdown');t.run(.12,.2);t.spot();t.lift('#burst-button');t.leave();t.run(.42,.8);t.mark(3);t.mark('poster');climb(t,7,finger=False,seconds=3);t.run(.2)
 return t

def sky_platforms(b,base,q):
 t=sky(b,base,9);t.js('()=>put(1)');climb(t,1,finger=False);climb(t,2);t.mark(1);climb(t,3);t.run(.12);t.mark(2);climb(t,4);t.run(.15,.6);t.mark(3);t.mark('poster');t.leave();climb(t,6,finger=False,seconds=2.5);t.run(.3)
 return t

def sky_bop(b,base,q):
 """Down onto a Hushling's head, then up off it."""
 t=sky(b,base,2);t.js('()=>put(3)');climb(t,3,finger=False);climb(t,4)
 t.js('()=>{const f=foes[1];pilot.to={get x(){return f.x;}};}');done='player.vy>.5'
 for goal,name in ((done,1),('player.vy>4.5||run.bops>0',2),('run.bops>0',3)):
  for _ in range(60):
   t.run(1/FPS,1 if name<3 else .5);t.js('()=>finger()')
   if t.js(goal):break
  else:raise RuntimeError('missed the Hushling')
  if name==3:t.run(.2,.4)
  t.mark(name)
 t.mark('poster');climb(t,7,finger=False,seconds=3);t.leave();t.run(.4)
 return t

def sky_storm(b,base,q):
 """The storm close behind, and the first friend's flag."""
 t=sky(b,base,None);t.js("()=>{for(let i=0;i<4000&&height()<24;i++){autopilot();update();}events.length=0;clearBits();pilot.auto=true;run.storm=run.highY+165;}")
 t.run(.05);t.run(.5);t.mark(1);chase="()=>{run.storm=Math.min(run.storm,run.highY+165);finger();}"
 for i in range(110):
  t.run(1/FPS);t.js(chase)
  if i==34:t.mark(2)
  if t.js('run.passed>0'):break
 else:raise RuntimeError('never passed the flag')
 t.run(.16);t.mark(3);t.mark('poster');t.word('YOU PASSED!',.8)
 for _ in range(30):t.run(1/FPS);t.js(chase)
 return t

def sky_portal(b,base,q):
 t=sky(b,base,0);t.js('()=>put(4)');climb(t,4,finger=False);climb(t,5);t.run(.15,.6);t.mark(1);t.run(.5,.8)
 t.js('()=>{put(8);}');climb(t,8,finger=False);climb(t,9,until='player.vy>1');t.mark(2);climb(t,9);climb(t,10);t.leave();t.word('YES!',.9);t.run(.2);t.mark(3);t.mark('poster');t.run(1)
 return t

CLIPS={'goal':goal,'launch':launch,'dash':dash,'guard':guard,'counter':counter,'special':special,'clash':clash,'gate':gate,'steer':steer,'hill':hill,
 'sky-steer':sky_steer,'sky-burst':sky_burst,'sky-platforms':sky_platforms,'sky-bop':sky_bop,'sky-storm':sky_storm,'sky-portal':sky_portal}

# --- still pictures -----------------------------------------------------------
BARE="()=>{const s=document.createElement('style');s.textContent='.battle-screen>*:not(.arena-view),.arena-view>*:not(canvas),.toast{visibility:hidden!important}';document.head.append(s);}"
def arena(b,base,q,name):
 t=battle(b,base,q,arena=name,size=(960,600),dpr=1);t.js(BARE);t.advance(500);t.run(1/FPS);return t
def finish(b,base,q,kind):
 """The four ways a round ends, each a moment after the last hit."""
 t=battle(b,base,q,size=(800,600),dpr=1,cue='gate' if kind=='over' else 'apart');t.js(BARE)
 if kind=='over':t.js(f"()=>{{{ME_FOE}foe.spin=14;__bey.match.dash(0);}}");t.need(3,.8,"__bey.match.state==='over'");t.advance(520)
 elif kind=='time':t.js(f"()=>{{const m=__bey.match;{ME_FOE}me.spin=60;foe.spin=22;Object.assign(me,{{x:-1.2,z:.9,vx:0,vz:0}});Object.assign(foe,{{x:1.2,z:-.5,vx:0,vz:0}});m.practice=false;m.cue='';m.time=49.6;}}");t.need(2,1,"__bey.match.state==='over'");t.advance(900)
 else:
  t.js(f"()=>{{{ME_FOE}const m=__bey.match;m.practice=false;me.dashCD=0;m.dash(0);}}");t.contact(2,1)
  t.js(f"()=>{{{ME_FOE}foe.spin=0;foe.finishBurst={str(kind=='burst').lower()};}}");t.need(1,1,"__bey.match.state==='over'");t.advance(460 if kind=='burst' else 1700)
 t.run(1/FPS);return t
def screen(b,base,q,_):
 """A calm battle screen for the button map."""
 t=battle(b,base,q);t.advance(300);t.run(1/FPS);return t
STILLS={'controls':(screen,'',SIZE),**{f'arena-{n}':(arena,n,(560,350)) for n in('stadium','rail','glacier','volcano','cyber','void')},**{f'finish-{k}':(finish,k,(480,360)) for k in('spin','burst','over','time')}}

# --- files ----------------------------------------------------------------------
def ffmpeg():
 found=os.environ.get('FFMPEG') or shutil.which('ffmpeg')
 if found:return found
 import imageio_ffmpeg
 return imageio_ffmpeg.get_ffmpeg_exe()
def picture(image,path,limit,quality=82):
 """The best WebP that stays under its byte limit."""
 while True:
  data=io.BytesIO();image.save(data,'WEBP',quality=quality,method=6)
  if data.tell()<=limit or quality<40:break
  quality-=4
 path.write_bytes(data.getvalue());return data.tell()
def encode(folder,name,seconds):
 """H.264 for Safari and everyone else, VP9 for browsers without it. Same byte budget."""
 source=['-loglevel','error','-y','-framerate',str(FPS),'-i',str(folder/'%04d.png')]
 colour=['-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an']
 rate=int(BUDGET*8/seconds)   # VP9 takes a ceiling; H.264 is encoded again until it fits
 kinds={'mp4':(25,lambda crf:['-c:v','libx264','-preset','slow','-profile:v','main','-level','3.1','-movflags','+faststart','-crf',str(crf)]),
  'webm':(32,lambda crf:['-c:v','libvpx-vp9','-deadline','good','-cpu-used','3','-row-mt','1','-crf',str(crf),'-b:v',str(rate)])}
 sizes={}
 for ext,(crf,args) in kinds.items():
  target=OUT/f'{name}.{ext}'
  while True:
   subprocess.run([ffmpeg(),*source,*colour,*args(crf),str(target)],check=True)
   sizes[ext]=target.stat().st_size
   if sizes[ext]<=BUDGET or crf>=50:break
   crf+=2 if sizes[ext]<BUDGET*1.35 else 5;rate=int(rate*.85)
 return sizes
def strip(frames,marks):
 """Three moments on one 4:5 card: two small ones above, the big finish below."""
 from PIL import Image
 card=Image.new('RGB',SIZE,'#070b16')
 for slot,box in ((1,(8,8,276,345)),(2,(292,8,276,345)),(3,(8,361,560,351))):
  index,focus=marks[slot];x,y,w,h=box;image=frames[index]
  if slot==3:   # a wide crop around the action
   high=SIZE[0]*h//w;top=round(min(max(0,SIZE[1]*focus-high/2),SIZE[1]-high));image=image.crop((0,top,SIZE[0],top+high))
  card.paste(image.resize((w,h),Image.LANCZOS),(x,y))
 return card
def shoot(job):
 global OUT
 name,base,quality,keep,out=job;OUT=Path(out)
 from PIL import Image
 from playwright.sync_api import sync_playwright
 began=time.time()
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or None,headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader'])
  try:
   if name in STILLS:
    make,what,size=STILLS[name];take=make(browser,base,quality,what)
   else:take=CLIPS[name](browser,base,quality)
   if take.errors:raise RuntimeError(take.errors)
  finally:browser.close()
 frames=[Image.open(io.BytesIO(f)).convert('RGB') for f in (take.frames[-1:] if name in STILLS else take.frames)]
 if name in STILLS:
  size=picture(frames[0].resize(STILLS[name][2],Image.LANCZOS),OUT/f'{name}.webp',45_000 if name=='controls' else 26_000);return f'{name:14} {size/1000:5.0f} KB   {time.time()-began:4.0f}s'
 assert frames[0].size==SIZE,frames[0].size
 poster=picture(frames[take.marks['poster'][0]],OUT/f'{name}.webp',45_000);steps=picture(strip(frames,take.marks),OUT/f'{name}-steps.webp',60_000)
 for i in range(5):frames[i-5]=Image.blend(frames[i-5],frames[0],(i+1)/6)   # melt back into the start, so the loop never flashes
 with tempfile.TemporaryDirectory() as temp:
  folder=Path(keep)/name if keep else Path(temp);folder.mkdir(parents=True,exist_ok=True)
  for old in folder.glob('*.png'):old.unlink()
  for i,frame in enumerate(frames):frame.save(folder/f'{i:04}.png',compress_level=1)
  sizes=encode(folder,name,len(frames)/FPS)
 return f"{name:14} {len(frames)/FPS:4.1f}s  mp4 {sizes['mp4']/1000:4.0f}  webm {sizes['webm']/1000:4.0f}  poster {poster/1000:3.0f}  steps {steps/1000:3.0f} KB   {time.time()-began:4.0f}s"

def main():
 parser=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
 parser.add_argument('names',nargs='*',help='clips or pictures to record; nothing means all of them');parser.add_argument('--list',action='store_true')
 parser.add_argument('--jobs',type=int,default=2,help='browsers at once');parser.add_argument('--quality',type=int,default=2,help='graphics tier, 0 to 2')
 parser.add_argument('--out',help='write somewhere else, for a trial');parser.add_argument('--base',help='use this running server');parser.add_argument('--keep',help='also leave every frame in this folder')
 args=parser.parse_args();every=[*CLIPS,*STILLS]
 if args.list:print('\n'.join(every));return 0
 names=[n for n in every if not args.names or n in args.names or any(n.startswith(a+'-') for a in args.names if a in('arena','finish','sky'))]
 unknown=[n for n in args.names if n not in every and n not in('arena','finish','sky')]
 if unknown or not names:parser.error('unknown: '+', '.join(unknown))
 out=Path(args.out).resolve() if args.out else OUT;out.mkdir(parents=True,exist_ok=True);server=None;base=args.base
 if not base:
  handler=type('Quiet',(http.server.SimpleHTTPRequestHandler,),{'log_message':lambda *a:None})
  server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(handler,directory=str(ROOT)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
 failed=[]
 with ProcessPoolExecutor(args.jobs) as pool:
  jobs={n:pool.submit(shoot,(n,base,args.quality,args.keep,str(out))) for n in names}
  for n,job in jobs.items():
   try:print(job.result(),flush=True)
   except Exception as error:failed.append(n);print(f'{n:14} FAILED {type(error).__name__}: {str(error)[:400]}',flush=True)
 if server:server.shutdown()
 files=list(out.iterdir());print(f'{out}: {sum(f.stat().st_size for f in files)/1e6:.1f} MB in {len(files)} files')
 return len(failed)
if __name__=='__main__':sys.exit(main())
