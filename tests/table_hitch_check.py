"""One screen, two players, in 3D: nothing may be built while a round is played, and the next round needs nothing new.
A shader, texture or shape that is first made in the middle of a fight stops the picture for both players.
It counts calls into the graphics chip, so it needs no fast machine: the drawing itself is left out."""
from browser_common import *
# Counts what is built, skips the drawing and lets the test turn the game's clock, one frame at a time.
INIT='''(()=>{const P=WebGL2RenderingContext.prototype,got=window.__built={};window.__calls=()=>{const out={...got};for(const k in got)delete got[k];return out;};
 for(const n of ['compileShader','linkProgram','createTexture','texImage2D','createBuffer','bufferData','createVertexArray','createFramebuffer','readPixels']){const f=P[n];P[n]=function(...a){got[n]=(got[n]||0)+1;return f.apply(this,a);};}
 for(const n of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[n]=()=>{};
 const size=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'width');Object.defineProperty(HTMLCanvasElement.prototype,'width',{...size,set(v){if(this.id==='scene')got.canvas=(got.canvas||0)+1;size.set.call(this,v);}});
 const raf=window.requestAnimationFrame.bind(window);let queue=null,at=0;window.requestAnimationFrame=f=>queue?queue.push(f):raf(f);
 window.__hold=()=>new Promise(done=>{queue=[];raf(t=>{at=t;raf(u=>{at=u;done();});});});
 window.__play=(n,stop)=>{for(let i=0;i<n;i++){at+=1000/30;for(const f of queue.splice(0))f(at);if(stop?.())return i;}return n;};
 localStorage.setItem('beybattleLeague',JSON.stringify({player:31,trained:true,league:%s}));})()'''%json.dumps(ALL_WON)
# A whole round through the game's own frames: each move, the special of each seat, both at once, a clash, the last seconds.
ROUND='''()=>{const d=__bey.display,out={},part=(name,body)=>{body();out[name]=__calls();},full=()=>{const m=__bey.match;m.lock=null;for(const b of m.blades){b.energy=100;b.spin=95;b.dashCD=b.guardCD=0;}return m;};__calls();
 part('ready',()=>__play(10));
 part('launch',()=>{for(const s of ['.seat.player','.seat.rival'])document.querySelector(s+' .seat-launch').click();__play(30);});
 part('moves',()=>{const m=full();m.guard(0);m.dash(1,{x:m.blades[0].x,z:m.blades[0].z});__play(25);full();m.dash(0,{x:m.blades[1].x,z:m.blades[1].z});m.guard(1);__play(25);});
 for(const i of [0,1])part('special of seat '+i,()=>{full().special(i);__play(150,()=>__bey.match.blades[i].specialTime<=0);});
 part('both specials',()=>{const m=full();m.special(0);__play(4);m.special(1);__play(150);});
 part('clash',()=>{const m=full();m.startLock(1,0);__play(12);m.tap(0);m.tap(1);__play(100,()=>!m.lock);});
 part('after the clash',()=>__play(12));
 part('last seconds',()=>{const m=full();m.time=Math.max(m.time,59);__play(30);});return out;}'''
END="()=>{const m=__bey.match;m.lock=null;m.blades[1].spin=0;__play(300,()=>__bey.screen==='result');__play(5);return [__bey.screen,__calls()];}"
NEXT="()=>{document.getElementById('result-next').click();const tap=__calls();__play(3);return [__bey.match.state,tap,__calls()];}"
# The next round uses the blades, launchers and signature moves of the last one again. Played the same way, it must look
# at every moment exactly like a round whose pieces are all new, however the last one ended.
SAME='''([pair,next,end,motion])=>{const d=__bey.display,Match=__bey.match.constructor,N=x=>+(+x).toFixed(4),make=ids=>new Match(...ids,{seed:5,arena:'stadium',versus:true});let s=0;Math.random=()=>(s=(s*16807+11)%2147483647)/2147483647;
 const tree=(o,out)=>{out.push([o.name,o.visible,...[o.position,o.quaternion,o.scale].flatMap(v=>v.toArray().map(N)),o.name==='blur'?N(o.material.opacity):0].join());for(const c of o.children)tree(c,out);return out;};
 const look=()=>JSON.stringify([d.fighters.map(f=>[tree(f.root,[]),tree(f.launcher,[])]),d.fx.signatures.map(g=>g?.active?[g.spec.key,N(g.clock),N(g.power),g.parts.map(p=>p.data?Array.from(p.data.subarray(0,p.count*20),N):0)]:g?.group.visible),Object.values(d.fx.layers).map(l=>l.active()),d.world.children.length,d.fx.group.children.length]);
 const run=(m,n,shots)=>{for(let k=0;k<n;k++){if(m.state==='playing')for(let j=0;j<6;j++)m.step();for(const e of m.events.splice(0))d.event(e);d.render(.05,1,.05);if(k%4===0)shots?.push(look());}};
 const play=(m,shots)=>{s=7;d.fx.time=0;shots?.push(look());run(m,2,shots);m.launch(0,1);m.launch(1,1);d.rip();run(m,14,shots);for(const i of [0,1]){m.lock=null;for(const b of m.blades)b.spin=90;m.blades[i].energy=100;m.special(i);run(m,40,shots);}};
 d.motion=motion;d.players({even:true,above:true});const last=make(pair);d.battle(last);play(last);last.lock=null;
 if(end==='tie')for(const b of last.blades)b.spin=0;else d.event({type:'finish',winner:0,loser:1,kind:end});run(last,30);d.victory(end==='tie'?null:0);run(last,8);d.leave();
 const old=d.fighters.map(f=>f.model),again=make(next),used=[],fresh=[];d.battle(again);const kept=d.fighters.map((f,i)=>f.model===old[i]);play(again,used);d.leave();
 d.clearBattle();d.fx.fighters=null;d.launchers.length=0;const anew=make(next);d.battle(anew);play(anew,fresh);d.leave();d.motion=true;return [kept,used.length,used.findIndex((x,i)=>x!==fresh[i])];}'''
PAIRS=[(31,32),(33,30),(21,22)]   # the six strongest specials, two at a time
SHAPES={'upright':(820,1180),'sideways':(1180,820)}
def table(b,tier,size,blades,arena='stadium'):
 p=b.new_context(viewport={'width':size[0],'height':size[1]},has_touch=True,is_mobile=True).new_page();observe(p);p.add_init_script(INIT);load(p,f'beybattle.html?quality={tier}')
 p.tap('#play-friend');p.tap('[data-do=share]');p.evaluate('([blades,arena])=>Object.assign(__bey.friends.table,{blades,arena})',[blades,arena]);p.evaluate('__hold()');p.evaluate("()=>{document.getElementById('friend-go').click();__play(3);}")
 assert p.evaluate('__bey.match.blades.map(b=>b.id)')==list(blades) and p.evaluate('__bey.display.tier')==tier;return p
def still(made,where):
 for part,calls in made.items():assert not calls,(where,part,'builds',calls)
def fights(b,tier,blades,shapes=SHAPES):
 """Both ways up, then turned round in the middle of a fight, then the next round."""
 for name in shapes:
  size=SHAPES[name];where=(f'tier {tier}',name,blades);p=table(b,tier,size,blades);still(p.evaluate(ROUND),where)
  # Turned round: the frame buffers take their new shape, once, and nothing else is made.
  p.set_viewport_size({'width':size[1],'height':size[0]});p.evaluate("()=>{dispatchEvent(new Event('resize'));__play(3);}");made=p.evaluate('__calls()')
  assert made.get('createTexture',0)<=6 and made.get('canvas')==1 and not set(made)-{'createTexture','texImage2D','createFramebuffer','canvas'},(*where,'turned',made)
  still({'specials after turning':p.evaluate("()=>{const m=__bey.match;m.lock=null;for(const b of m.blades){b.energy=100;b.spin=95;}m.special(0);m.special(1);__play(110);return __calls();}")},where)
  # Sideways the results fill the whole screen and the arena does not: that too is only a new shape for the frame buffers.
  turned=size[0]<size[1];extra={'canvas','createTexture','texImage2D','createFramebuffer'} if turned else set()
  screen_,made=p.evaluate(END);assert screen_=='result' and not set(made)-extra,(*where,'finish',screen_,made)
  state,tap,after=p.evaluate(NEXT);assert state=='ready' and not (set(tap)|set(after))-extra,(*where,'the next round builds',tap,after)
  if blades==PAIRS[0]:still(p.evaluate(ROUND),(*where,'round 2'))
  p.context.close()
def again(b):
 p=table(b,1,(390,844),(31,32))
 for pair,following,end,motion,keeps in [((31,32),(31,32),'burst',True,[True,True]),((31,32),(31,32),'over',True,[True,True]),((33,30),(33,30),'tie',True,[True,True]),((31,32),(31,32),'burst',False,[True,True]),((31,31),(31,31),'over',True,[True,True]),((31,32),(32,31),'over',True,[False,False]),((31,5),(31,19),'burst',True,[True,False])]:
  kept,shots,wrong=p.evaluate(SAME,[pair,following,end,motion]);assert kept==keeps and shots>20 and wrong==-1,(pair,following,end,motion,kept,shots,wrong)
 p.context.close()
def body(b):
 again(b);print('a round after a round',flush=True)
 for tier,blades,shapes in [(2,PAIRS[0],SHAPES),(2,PAIRS[1],['upright']),(2,PAIRS[2],['sideways']),(1,PAIRS[0],['upright'])]:fights(b,tier,blades,shapes);print('tier',tier,blades,flush=True)
 return ['a shared round builds nothing, either way up, turned round or played again','blades, launchers and signature moves used again look like new ones'],{}
if __name__=='__main__':run('table hitch',body)
