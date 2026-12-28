// Draws the climb over the whole screen. It reads the simulation and never changes it.
const canvas=$('game');let ctx=canvas.getContext('2d',{alpha:false});
// The climb is always 400 wide. On a wide screen the sky carries on either side, and the buttons live there.
const view={w:1,h:1,scale:1,H:600,W2:400,left:0,pad:0,anchor:300,wide:false,dpr:1,sharp:2};
let camera=0,shake=0,clock=0,lastTick=0,accumulator=0,skyFade=0,skyWas=0,flash=0,slow=0;
let bits=[],words=[],path=[];
const TAU=Math.PI*2,calm=()=>progress.reduced,lerp=(a,b,t)=>a+(b-a)*t;
function resize(){
 const w=innerWidth,h=innerHeight;view.w=w;view.h=h;view.wide=w>h&&(w-400*h/420)/2>=100;
 const under=view.wide?0:Math.min(190,Math.max(120,h*.19));   // room for thumbs below the climb on an upright screen
 view.scale=view.wide?Math.min(h/400,Math.max(h/600,.94),(w-200)/400,1.7):Math.min(w/400,(h-under)/470);
 view.H=h/view.scale;view.W2=w/view.scale;view.left=(view.W2-W)/2;view.pad=under/view.scale;view.anchor=(view.H-view.pad)*.57;
 view.dpr=Math.min(devicePixelRatio||1,view.sharp,Math.sqrt(3e6/(w*h)));canvas.width=Math.round(w*view.dpr);canvas.height=Math.round(h*view.dpr);
 ctx.setTransform(canvas.width/view.W2,0,0,canvas.height/view.H,0,0);if(player)look(1);
}
addEventListener('resize',resize);
function look(alpha){const y=lerp(player.prevFocus??focus,focus,alpha);camera=Math.min(GROUND+78-(view.H-view.pad),y-view.anchor);}
// --- little things that fly about -----------------------------------------------------------------------
function bit(o){if(calm()&&o.kind!=='ring')return;bits.push({vx:0,vy:0,g:0,life:30,max:o.life||30,size:4,turn:0,spin:0,kind:'dot',...o});if(bits.length>170)bits.splice(0,bits.length-170);}
function spray(x,y,colors,n=12,power=3,more={}){for(let i=0;i<n;i++){const a=i/n*TAU+Math.random()*.5,v=power*(.5+Math.random()*.7);bit({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.8,g:.1,life:24+Math.random()*16,size:2+Math.random()*3.5,color:colors[i%colors.length],...more});}}
function dust(x,y,color='#ffffff'){for(let i=0;i<8;i++){const s=i%2?1:-1;bit({x:x+s*6,y:y-1,vx:s*(1+Math.random()*2),vy:-Math.random()*.9,life:20,size:4+Math.random()*4,color,kind:'puff'});}}
function say(text,x,y,{size=26,color='#ffffff',edge='#0a1f52',life=52}={}){if(state==='demo')return;words.push({text,x,y,size,color,edge,life,max:life});if(words.length>7)words.shift();}
const bump=n=>{if(!calm())shake=Math.max(shake,n);};
const trail=()=>TRAILS.find(t=>t.id===progress.trail)||TRAILS[0];
// What each event looks like.
const LOOKS={
 land:e=>{const w=WORLDS[run.world];if(e.type==='boost'){spray(e.x,e.y-20,['#ffd24a','#fff2a8'],12,3.4);bump(3);say('Boing!',e.x,e.y-52,{color:'#ffe27a',edge:'#7a3a00'});return;}dust(e.x,e.y,e.type==='normal'?'#ffffff':w.accent);
  if(e.fresh){bit({kind:'ring',x:e.x,y:e.y,life:22,size:44,color:'#ffe27a',flat:.34});spray(e.x,e.y-6,['#ffe27a','#ffffff'],8,2.4,{kind:'spark'});say(e.combo>1?'Perfect ×'+e.combo:'Perfect!',e.x,e.y-58,{size:Math.min(38,24+e.combo*1.6),color:e.combo>=5?'#ffe27a':'#ffffff',edge:e.combo>=5?'#8a2be2':'#0a4fae'});}},
 flow:()=>{bit({kind:'ring',x:player.x,y:player.y,life:34,size:150,color:'#ffe27a'});spray(player.x,player.y,TRAILS[5].colors,22,5,{kind:'spark'});flash=.25;},
 gem:e=>{spray(e.x,e.y,['#7dffd9','#ffffff'],5,1.8,{kind:'spark',size:4});if(e.n>1)say('+2',e.x+14,e.y-8,{size:18,color:'#7dffd9',edge:'#064a3a',life:30});},
 star:e=>{spray(e.x,e.y,['#ffd24a','#ffffff','#ff9a2c'],18,4,{kind:'spark',size:6});bit({kind:'ring',x:e.x,y:e.y,life:26,size:60,color:'#ffd24a'});},
 burst:()=>{const c=run.blade.color;spray(player.x,player.y+10,[c,'#ffffff'],20,4.5);bit({kind:'ring',x:player.x,y:player.y+12,life:26,size:80,color:c,flat:.4});bump(5);},
 ring:e=>{bit({kind:'ring',x:e.x,y:e.y,life:26,size:90,color:'#8fe4ff',flat:.38});for(let i=0;i<14;i++)bit({x:e.x+(Math.random()-.5)*60,y:e.y+Math.random()*30,vy:-4-Math.random()*4,life:26,size:3,color:i%2?'#ffffff':'#8fe4ff',kind:'streak'});},
 bop:e=>{spray(e.x,e.y,['#a99ce8','#ffffff','#ffe27a'],16,4);bit({kind:'hush',x:e.x,y:e.y,vx:(e.x<W/2?-1:1)*2,vy:-5,g:.3,life:60,size:40,spin:.12});say(e.combo>1?'Bop! ×'+e.combo:'Bop!',e.x,e.y-34,{size:34,color:'#ffffff',edge:'#4a1fa8'});bump(6);slow=calm()?0:.05;},
 bump:e=>{spray(e.x,e.y,['#ff8a73','#ffffff'],8,3);say('Oof!',e.x,e.y-34,{color:'#ffc0b0',edge:'#7a1a0a'});bump(6);},
 crumble:e=>{for(let i=0;i<6;i++)bit({x:e.x+(i-2.5)*e.w/6,y:e.y+5,vx:(Math.random()-.5)*1.6,vy:Math.random()*1.4,g:.26,life:46,size:8+Math.random()*7,color:i%2?'#ffc2b0':'#d9708a',kind:'chunk',spin:(Math.random()-.5)*.3});},
 checkpoint:e=>{spray(e.x,e.y-30,['#7dffd9','#ffe27a','#ffffff'],24,4.6,{kind:'spark',size:6});flash=.2;},
 orb:e=>{bit({kind:'ring',x:e.x,y:e.y,life:26,size:80,color:'#ffffff'});spray(e.x,e.y,['#ffffff','#8fe4ff','#ffe27a'],16,4,{kind:'spark'});},
 saved:()=>{spray(player.x,player.y,['#c8f4ff','#ffffff'],24,5);bit({kind:'ring',x:player.x,y:player.y,life:30,size:110,color:'#c8f4ff'});bump(5);},
 rescue:()=>{path=[];spray(player.x,player.y,['#7dffd9','#ffffff'],16,3);},
 pass:e=>{spray(player.x,player.y-20,['#ffe27a','#7dffd9','#ff7fb0','#ffffff'],26,5,{kind:'spark',size:6});},
 world:()=>{flash=.35;},
 clear:e=>{for(let i=0;i<46;i++)bit({x:e.x+(Math.random()-.5)*90,y:e.y-60,vx:(Math.random()-.5)*7,vy:-3-Math.random()*6,g:.16,life:70+Math.random()*40,size:5+Math.random()*4,color:['#ff7fb0','#ffe27a','#7dffd9','#8fc4ff','#ffffff'][i%5],kind:'paper',spin:(Math.random()-.5)*.4});flash=.4;}
};
function show(e){LOOKS[e.kind]?.(e);}
function clearBits(){bits=[];words=[];path=[];shake=flash=slow=0;skyFade=0;}
function tickBits(){
 for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.x+=b.vx;b.y+=b.vy;b.vy+=b.g;b.vx*=.97;b.turn+=b.spin;if(--b.life<=0)bits.splice(i,1);}
 for(let i=words.length-1;i>=0;i--)if(--words[i].life<=0)words.splice(i,1);
 path.push({x:player.x,y:player.y});if(path.length>22)path.shift();const t=trail();
 if(run.frames%4===0&&t.at)bit({x:player.x+(Math.random()-.5)*18,y:player.y+(Math.random()-.5)*14,vx:(Math.random()-.5)*.8,vy:.4+Math.random()*.7,life:34,size:t.id==='petal'?6:4,color:t.colors[run.frames%t.colors.length],kind:t.id==='petal'?'petal':'spark',spin:.08});
 if(player.rocket)for(let i=0;i<2;i++)bit({x:player.x+(Math.random()-.5)*12,y:player.y+26,vx:(Math.random()-.5)*1.4,vy:4+Math.random()*3,life:20,size:7,color:i?'#ffb52e':'#ff5a2c',kind:'puff'});
 shake*=.84;flash*=.9;if(skyFade>0)skyFade=Math.max(0,skyFade-.012);
}
// --- sky -------------------------------------------------------------------------------------------------
const wrap=(v,n)=>(v%n+n)%n;
const skySize=()=>[Math.min(1300,Math.round(view.W2*1.4)),Math.min(1500,Math.round(view.H*1.8))];
function drawSky(world){
 const {W2,H}=view,p=skyPicture(world,...skySize()),climbed=Math.min(1,Math.max(0,(GROUND-camera-H*.6)/(mode==='stage'?1500:3200)));
 ctx.drawImage(p,0,-(1-climbed)*H*.22,W2,H*1.22);
 if(WORLDS[world].aurora)for(let i=0;i<3;i++){const y=H*(.16+i*.13),g=ctx.createLinearGradient(0,y-H*.16,0,y+H*.05);g.addColorStop(0,'#5fffd000');g.addColorStop(.7,['#5fffd04a','#a07bff4a','#5fc8ff40'][i]);g.addColorStop(1,'#5fffd000');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,y);for(let x=0;x<=W2;x+=W2/14)ctx.lineTo(x,y+Math.sin(x*.012+clock*.35+i*2)*24);for(let x=W2;x>=0;x-=W2/14)ctx.lineTo(x,y-H*.17+Math.sin(x*.009+clock*.28+i)*30);ctx.fill();}
 const isle=farIsland(world);if(isle)for(let i=0;i<4;i++){const s=[150,96,190,120][i],x=[.06,.82,.72,.2][i]*W2,y=wrap([.1,.36,.66,.9][i]*(H+300)-camera*(.05+i*.012),H+300)-190;ctx.globalAlpha=.75;ctx.drawImage(isle,x-s/2,y+(calm()?0:Math.sin(clock*.5+i*2)*4),s,s*isle.height/isle.width);}ctx.globalAlpha=1;
 for(let i=0;i<9;i++){const c=cloud(world,i%3);if(!c)break;const deep=i<5?.14:.3,s=(i<5?130:210)*(1+(i*7%5)*.12),x=wrap(i*W2*.37+(calm()?0:clock*(4+i)),W2+s*2)-s,y=wrap(i*197-camera*deep,H+260)-150;ctx.globalAlpha=i<5?.55:.8;ctx.drawImage(c,x,y,s,s*c.height/c.width);}ctx.globalAlpha=1;
}
function drawBg(){
 const world=run?.world??0;if(world!==drawBg.world){if(drawBg.world!==undefined&&mode==='storm'&&state==='playing'){skyWas=drawBg.world;skyFade=1;}drawBg.world=world;}
 drawSky(world);if(skyFade>0){ctx.globalAlpha=skyFade;const a=skyPicture(skyWas,...skySize());ctx.drawImage(a,0,0,view.W2,view.H*1.22);ctx.globalAlpha=1;}
 if(view.left>20)for(const [x,way] of [[view.left-26,1],[view.left+W,-1]]){const g=ctx.createLinearGradient(x,0,x+26,0);g.addColorStop(way>0?0:1,'#ffffff00');g.addColorStop(way>0?1:0,'#ffffff38');ctx.fillStyle=g;ctx.fillRect(x,0,26,view.H);ctx.fillStyle='#ffffff66';for(let i=0;i<4;i++)ctx.fillRect(x+4+i*6,wrap(i*230-camera*1.0-(calm()?0:clock*150),view.H+120)-90,2,60);}
 if(run?.wind){ctx.strokeStyle='#ffffff8c';ctx.lineWidth=3;ctx.lineCap='round';for(let i=0;i<12;i++){const x=wrap((calm()?0:clock*(run.wind>0?420:-420))+i*91,view.W2+90)-60,y=wrap(i*97,view.H);ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+24,y-7,x+54,y);ctx.stroke();}}
}
// --- the way up --------------------------------------------------------------------------------------------
function drawPlatform(p){
 const y=p.y-camera;if(y<-90||y>view.H+80)return;
 const k=p.w/(2*SPRITE.unit),lit=p.type==='checkpoint'&&checkpoint===p,cell=p.type==='normal'?p.look:KIND[p.type]+(lit?1:0),art=worldSheet(p.world);let back=1;
 if(p.broken){if(p.restore>45)back=.14;else back=.14+.5*(1-p.restore/45);}
 if(!loaded(art)){ctx.globalAlpha=back;ctx.fillStyle={normal:'#8fd06a',moving:'#5cb8ff',fragile:'#ff9ab0',boost:'#ffd24a',checkpoint:'#7dffd9',finish:'#ffe27a'}[p.type];ctx.beginPath();ctx.roundRect(p.x,y-3,p.w,16,8);ctx.fill();ctx.globalAlpha=1;if(p.type==='finish'){ctx.strokeStyle='#ffd24a';ctx.lineWidth=7;ctx.beginPath();ctx.arc(p.x+p.w/2,y-34,26,0,TAU);ctx.stroke();}return;}
 const hit=p.hit/12,dip=Math.sin(hit*Math.PI)*(p.type==='boost'?0:5),cx=p.x+p.w/2,drum=p.type==='boost'?SPRITE.drum*k:0,sway=calm()||p.type==='boost'?0:Math.sin(clock*1.3+p.phase)*1.2;
 if(p.type==='finish'){const s=swirl(),r=57*k,gy=y-SPRITE.gate*k+dip;ctx.save();ctx.drawImage(glow('#7dffd9'),cx-r*2.3,gy-r*2.3,r*4.6,r*4.6);ctx.translate(cx,gy);ctx.rotate(calm()?0:clock*1.6);ctx.drawImage(s,-r,-r,r*2,r*2);ctx.restore();}
 ctx.globalAlpha=back;const squash=p.type==='boost'?1-Math.sin(hit*Math.PI)*.34:1,h=SPRITE.h*k,top=y+drum-SPRITE.top*k;
 ctx.save();if(p.broken&&p.restore<=45||p.type==='fragile'&&p.hit)ctx.translate(Math.sin(clock*60)*1.2,0);
 if(squash<1){ctx.translate(0,y+drum+12);ctx.scale(1,squash);ctx.translate(0,-(y+drum+12));}
 ctx.drawImage(art,cell%4*SPRITE.w,Math.floor(cell/4)*SPRITE.h,SPRITE.w,SPRITE.h,cx-SPRITE.w*k/2,top+dip+sway,SPRITE.w*k,h);ctx.restore();ctx.globalAlpha=1;
 // The bright middle: land here for a Perfect.
 if(!p.charged&&!p.broken&&!p.side&&p.type!=='finish'&&p.type!=='boost'){ctx.globalAlpha=.55+(calm()?0:Math.sin(clock*4+p.i)*.25);ctx.strokeStyle='#fffbe0';ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(cx,y+dip+sway,p.w*.2,p.w*.058,0,0,TAU);ctx.stroke();ctx.globalAlpha=1;}
}
const cell=(sx,sy,sw,sh,x,y,w,h)=>{const t=things();if(loaded(t))ctx.drawImage(t,sx,sy,sw,sh,x-w/2,y-h/2,w,h);else{ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(x,y,w*.2,0,TAU);ctx.fill();}};
const seen=o=>{const y=o.y-camera;return y>-70&&y<view.H+70;};
const bob=(o,n=3)=>calm()?0:Math.sin(clock*2.6+o.x*.05)*n;
function drawThings(){
 const spin=calm()?0:Math.floor(clock*10);
 for(const g of gems)if(!g.taken&&seen(g))cell((spin+Math.round(g.x))%8*128,0,128,128,g.x,g.y-camera+bob(g,2),21,21);
 for(const s of collectStars)if(!s.collected&&seen(s)){const y=s.y-camera+bob(s);ctx.drawImage(glow('#ffe27a'),s.x-28,y-28,56,56);const f=calm()?4:Math.floor(clock*8)%16;cell((f<8?f:15-f)*128,128,128,128,s.x,y,38,38);}
 for(const o of orbs)if(!o.taken&&seen(o)){const y=o.y-camera+bob(o,4),p=ui(o.type);ctx.drawImage(glow('#ffffff'),o.x-40,y-40,80,80);ctx.fillStyle='#8fe4ff40';ctx.strokeStyle='#ffffffd0';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(o.x,y,25,0,TAU);ctx.fill();ctx.stroke();if(loaded(p))ctx.drawImage(p,o.x-19,y-19,38,38);ctx.fillStyle='#ffffffd0';ctx.beginPath();ctx.ellipse(o.x-10,y-14,7,4,-.6,0,TAU);ctx.fill();}
 for(const f of foes)if(f.alive&&seen(f)){const blink=Math.floor(clock*1.1+f.phase)%4===0&&(clock*1.1+f.phase)%1<.16,s=f.shy?1.12:1;cell(f.shy?256:blink?128:0,256,128,128,f.x,f.y-camera+bob(f,4),46*s,46/s);}
}
function drawRings(front){for(const r of rings)if(seen(r)){const s=r.rest?1+Math.sin(r.rest/70*Math.PI)*.18:1;ctx.globalAlpha=r.rest?.45:1;cell(front?384:640,256,256,128,r.x,r.y-camera+(calm()?0:Math.sin(clock*2+r.x)*2),88*s,44*s);ctx.globalAlpha=1;}}
function inked(text,x,y,size,color,edge){ctx.font=`italic 800 ${size}px "Pattern Display", sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=size*.26;ctx.strokeStyle=edge;ctx.strokeText(text,x,y+size*.05);ctx.fillStyle=color;ctx.fillText(text,x,y);}
function drawFlags(){for(const f of flags)if(seen(f)){const y=f.y-camera,x=view.wide?W-24:W-30,p=face(f.id);ctx.strokeStyle=f.passed?'#ffe27a':'#ffffffb0';ctx.lineWidth=2.5;ctx.setLineDash([9,9]);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(x-26,y);ctx.stroke();ctx.setLineDash([]);
  ctx.save();ctx.beginPath();ctx.arc(x,y,23,0,TAU);ctx.fillStyle=f.passed?'#ffe27a':'#dff2ff';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#0a1a44';ctx.stroke();ctx.beginPath();ctx.arc(x,y,20,0,TAU);ctx.clip();if(loaded(p))ctx.drawImage(p,100,40,450,450,x-21,y-20,42,42);ctx.restore();inked(f.name+' '+f.at+' m',x-66,y-8,17,'#ffffff','#0a1a44');}
 const best=mode==='storm'&&run.only===null&&progress.best>20?{y:GROUND-16-progress.best*METRE}:null;if(best&&seen(best)){const y=best.y-camera;ctx.strokeStyle='#ffe27a';ctx.lineWidth=3;ctx.setLineDash([14,8]);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();ctx.setLineDash([]);inked('Your best '+progress.best+' m',86,y-8,19,'#ffe27a','#5b2700');}
}
function drawTrail(){const c=trail().colors;for(let i=1;i<path.length;i++){const t=i/path.length,p=path[i],wide=(player.burstFrames||player.rocket||flowing()?15:9)*t;ctx.globalAlpha=t*.42;ctx.fillStyle=c[c.length>2?(i+Math.floor(clock*14))%c.length:t>.6?0:1];ctx.beginPath();ctx.arc(p.x,p.y-camera+4,wide,0,TAU);ctx.fill();}ctx.globalAlpha=1;}
function drawBey(alpha){
 const p=player,x=lerp(p.prevX,p.x,alpha),y=lerp(p.prevY,p.y,alpha)-camera,b=run.blade,ready=p.energy>=100;
 // Where you will come down, while you are coming down.
 if(p.vy>0){const q=platforms.find(q=>!q.broken&&q.y>p.y+15&&q.y<p.y+170&&x>=q.x-8&&x<=q.x+q.w+8);if(q){ctx.fillStyle='#08204a50';ctx.beginPath();ctx.ellipse(x,q.y-camera,15,4.4,0,0,TAU);ctx.fill();}}
 if(flowing()&&!calm()){const c=TRAILS[5].colors[Math.floor(clock*9)%5];ctx.drawImage(glow(c),x-52,y-52,104,104);}else if(ready)ctx.drawImage(glow(b.color),x-40,y-38,80,80);
 if(p.rocket){const f=24+(calm()?0:Math.random()*14);for(const [c,w,l] of [['#ff5a2c',15,1],['#ffb52e',10,.75],['#fff2a8',5,.5]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-w,y+12);ctx.quadraticCurveTo(x,y+14+f*2*l,x+w,y+12);ctx.fill();}}
 const s=calm()?0:p.squash/10,fly=calm()?0:Math.min(.14,Math.abs(p.vy)*.011)*(1-s),art=beys(),k=50/BEY.width,frame=calm()?0:Math.floor(wrap(lerp(p.prevAngle,p.angle,alpha),TAU/3)/(TAU/3)*12)%12;
 ctx.save();ctx.translate(x,y+p.radius+1);ctx.rotate(p.vx*.035);ctx.scale(1+s*.24-fly*.6,1-s*.26+fly);
 if(loaded(art))ctx.drawImage(art,frame*BEY.size,b.row*BEY.size,BEY.size,BEY.size,-BEY.size/2*k,-BEY.foot*k,BEY.size*k,BEY.size*k);else{ctx.fillStyle=b.color;ctx.beginPath();ctx.ellipse(0,-14,24,14,0,0,TAU);ctx.fill();}ctx.restore();
 if(p.burstFrames){ctx.globalAlpha=p.burstFrames/30;ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y+4,30+(30-p.burstFrames),12+(30-p.burstFrames)*.4,0,0,TAU);ctx.stroke();ctx.globalAlpha=1;}
 if(p.magnet){const r=calm()?56:36+wrap(clock*60,60);ctx.globalAlpha=p.magnet<90&&Math.floor(clock*8)%2?.15:.5;ctx.strokeStyle='#ff8a73';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,96-r,0,TAU);ctx.stroke();ctx.globalAlpha=1;const m=ui('magnet');if(loaded(m))ctx.drawImage(m,x-13,y-54,26,26);}
 if(p.bubble){ctx.fillStyle='#8fe4ff2e';ctx.strokeStyle='#e4faff';ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(x,y,34+(calm()?0:Math.sin(clock*5)*1.4),0,TAU);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffffc0';ctx.beginPath();ctx.ellipse(x-15,y-20,9,5,-.7,0,TAU);ctx.fill();}
}
function drawBits(){
 for(const b of bits){const t=b.life/b.max,y=b.y-camera;ctx.globalAlpha=Math.min(1,t*1.6);ctx.fillStyle=ctx.strokeStyle=b.color;
  if(b.kind==='ring'){ctx.lineWidth=7*t;const r=b.size*(1-t*t*.85);ctx.beginPath();ctx.ellipse(b.x,y,r,r*(b.flat||1),0,0,TAU);ctx.stroke();}
  else if(b.kind==='hush'){ctx.save();ctx.translate(b.x,y);ctx.rotate(b.turn);cell(256,256,128,128,0,0,b.size,b.size);ctx.restore();}
  else if(b.kind==='streak')ctx.fillRect(b.x-1.5,y,3,18*t);
  else if(b.kind==='puff'){ctx.globalAlpha*=.7;ctx.beginPath();ctx.arc(b.x,y,b.size*(1.6-t*.6),0,TAU);ctx.fill();}
  else if(b.kind==='dot'){ctx.beginPath();ctx.arc(b.x,y,b.size*t,0,TAU);ctx.fill();}
  else{ctx.save();ctx.translate(b.x,y);ctx.rotate(b.turn);const s=b.size;if(b.kind==='spark'){ctx.beginPath();for(let i=0;i<8;i++){const r=(i%2?.32:1.25)*s*Math.sqrt(t),a=i/8*TAU;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.fill();}else if(b.kind==='petal'){ctx.beginPath();ctx.ellipse(0,0,s,s*.5,0,0,TAU);ctx.fill();}else if(b.kind==='paper'){ctx.scale(1,Math.cos(b.turn*3));ctx.fillRect(-s/2,-s/3,s,s*.66);}else{ctx.beginPath();ctx.roundRect(-s/2,-s/2,s,s,2);ctx.fill();}ctx.restore();}
 }ctx.globalAlpha=1;
 for(const w of words){const t=1-w.life/w.max,pop=calm()?1:t<.16?.5+t*3.6:t<.26?1.18-(t-.16)*1.8:1,x=Math.max(56,Math.min(W-56,w.x));ctx.globalAlpha=Math.min(1,w.life/14);ctx.save();ctx.translate(x,w.y-camera-t*26);ctx.scale(pop,pop);inked(w.text,0,0,w.size,w.color,w.edge);ctx.restore();}ctx.globalAlpha=1;
}
// The storm has a face, and it is looking at you.
function drawStorm(){
 if(run.storm===null)return;const y=run.storm-camera,{W2,H,left}=view;if(y>H+90)return;
 ctx.save();ctx.translate(-left,0);const g=ctx.createLinearGradient(0,y-30,0,y+220);g.addColorStop(0,'#2a1458');g.addColorStop(1,'#0c0522');ctx.fillStyle=g;ctx.fillRect(0,y+26,W2,Math.max(0,H-y+60));
 for(let row=0;row<2;row++)for(let i=-1;i<W2/96+1;i++){const c=stormCloud(wrap(i+row,3));if(!c)break;const s=(row?230:190)*1.1,x=i*96+(calm()?0:Math.sin(clock*(.7+row*.3)+i)*16)+(row?40:0);ctx.drawImage(c,x-s/2+48,y-s*.36+row*34+(calm()?0:Math.sin(clock*1.7+i*1.3+row)*7),s,s*.59);}
 const ex=left+W/2+(player.x-W/2)*.5,ey=y+34,near=Math.max(0,1-(run.storm-player.y)/420);for(const s of [-1,1]){ctx.save();ctx.translate(ex+s*42,ey);ctx.rotate(s*.24);ctx.drawImage(glow('#b98aff'),-46,-46,92,92);ctx.fillStyle='#fff6c8';ctx.beginPath();ctx.ellipse(0,0,22,15+near*6,0,0,TAU);ctx.fill();ctx.fillStyle='#2a0f5c';ctx.beginPath();ctx.arc(Math.max(-9,Math.min(9,(player.x-ex)*.08)),-4,7+near*2,0,TAU);ctx.fill();ctx.fillStyle='#2a1458';ctx.fillRect(-26,-26,52,14-near*3);ctx.restore();}
 ctx.restore();if(!calm()&&Math.sin(clock*1.9)>.995&&flash<.05){flash=.3;if(state==='playing')Sound.play('thunder');}
}
function drawWorld(alpha=1){
 ctx.save();ctx.translate(view.left,0);if(shake>.3)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 drawFlags();drawRings(false);for(const p of platforms)drawPlatform(p);drawThings();if(player){drawTrail();drawBey(alpha);}drawRings(true);drawBits();if(run)drawStorm();ctx.restore();
 if(flash>.02){ctx.globalAlpha=Math.min(.6,flash);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,view.W2,view.H);ctx.globalAlpha=1;}
}
// --- time -----------------------------------------------------------------------------------------------
// 60 steps a second whatever the screen does. Drawing falls between two steps, so motion stays smooth at any rate.
function tick(){player.prevFocus=focus;const live=state==='playing';if(live)readInput();else autopilot();update();for(const e of events.splice(0)){if(live||state==='demo')show(e);if(live||state!=='demo')happen(e);}tickBits();}
let frames=0,late=0,probe=0,fastest=1,slot=1/60;
function loop(ts){
 const elapsed=lastTick?Math.min((ts-lastTick)/1000,.1):0;lastTick=ts;requestAnimationFrame(loop);
 if(document.hidden||paused||!player){accumulator=0;return;}
 const still=state==='demo'&&(calm()||!homeShown());
 if(still){accumulator=0;if(drawn===state+view.w+view.h+run.world+pictureCount())return;drawn=state+view.w+view.h+run.world+pictureCount();look(1);drawBg();drawWorld(1);return;}drawn='';
 clock+=elapsed;Sound.tune(run.world,state==='playing',run.storm?Math.max(0,1-(run.storm-player.y)/600):0);
 if(state==='clear'||state==='over'){accumulator+=elapsed;while(accumulator>=1/60){tickBits();accumulator-=1/60;}}
 else{if(slow>0)slow-=elapsed;else accumulator+=elapsed;let steps=0;while(accumulator>=1/60&&steps<5){tick();accumulator-=1/60;steps++;if(!moving())break;}if(steps===5)accumulator=0;}
 if(probe)timeScreen(elapsed);
 if(!probe){const alpha=moving()?Math.min(1,accumulator*60):1;look(alpha);drawBg();drawWorld(alpha);if(mode==='storm'&&state==='playing'&&run.world+1<WORLDS.length)paintAhead(run.world+1,...skySize());}
 // A slow device gets fewer pixels, never a slower game. One late frame in ten already looks like stutter.
 if(elapsed&&!probe){if(elapsed<1/45)slot=1/60;if(elapsed>slot*1.26)late++;if(++frames>=60){if(late>6&&view.sharp>1){probe=4;fastest=1;}frames=late=0;}}
}
// Four frames go undrawn to time the screen itself: saving battery, a tablet shows 30 a second whatever is drawn, and blurring them gains nothing.
function timeScreen(elapsed){
 if(elapsed)fastest=Math.min(fastest,elapsed);if(--probe)return;
 slot=Math.min(1/30,Math.max(1/60,fastest));if(slot<1/45){view.sharp=Math.max(1,view.sharp-.35);resize();}
}
let drawn='';const pictureCount=()=>[...pictures.values()].filter(loaded).length;
Sound.set(progress.sound);settingsUI();renderHome();demo();showTab('climb');requestAnimationFrame(loop);
