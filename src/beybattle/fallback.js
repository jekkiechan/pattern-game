// Canvas compatibility renderer uses the same simulation and controls when WebGL is unavailable.
import {ROSTER,ARENAS} from './roster.js';
import {emblem} from './models.js';
import {GATES,GATE_HALF,FINAL} from './engine.js';
const TAU=Math.PI*2;
export class CanvasDisplay {
 constructor(canvas,{low=false,motion=true}={}){this.is3D=false;this.canvas=canvas;this.ctx=canvas.getContext('2d');this.low=low;this.motion=motion;this.mode='studio';this.hero={rotation:{y:0},userData:{cfg:ROSTER[0]}};this.width=1;this.height=1;this.sprites=new Map();this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas.parentElement);this.resize();}
 resize(){const r=this.canvas.parentElement.getBoundingClientRect();if(!r.width||!r.height)return;this.stale=true;this.width=r.width;this.height=r.height;const d=Math.min(devicePixelRatio,this.low?1:1.5);this.canvas.width=Math.round(r.width*d);this.canvas.height=Math.round(r.height*d);this.ctx.setTransform(d,0,0,d,0,0);this.unit=Math.min(this.width/13.4,this.height/11);}
 quality(low){this.low=low;this.resize();}
 select(id){this.mode='studio';this.hero.userData.cfg=ROSTER[id];this.resize();}
 battle(match){this.mode='battle';this.match=match;this.resize();}
 // Two players at the two ends of one screen: the dish is round and turned so blade 0 is nearest the bottom.
 players({above=false}={}){this.above=above;}
 thumbnail(id){return emblem(ROSTER[id],128).image.toDataURL('image/webp',.8);}
 sprite(id){if(this.sprites.has(id))return this.sprites.get(id);const cfg=ROSTER[id],c=document.createElement('canvas');c.width=c.height=384;const x=c.getContext('2d');x.translate(192,192);const R=138;
 const ring=x.createLinearGradient(-R,-R,R,R);ring.addColorStop(0,'#ecf3ff');ring.addColorStop(.25,'#71839b');ring.addColorStop(.5,'#ccdbeb');ring.addColorStop(1,'#35475f');
 x.fillStyle='#172337';x.beginPath();x.arc(0,0,R*.74,0,TAU);x.fill();
 for(let i=0;i<40;i++){x.save();x.rotate(i*TAU/40);x.fillStyle=ring;x.fillRect(R*.69,-4,R*.11,8);x.restore();}
 for(let i=0;i<cfg.wings;i++){x.save();x.rotate(i*TAU/cfg.wings);x.beginPath();x.moveTo(R*.24,-R*.12);x.bezierCurveTo(R*.5,-R*.5,R*.9,-R*.62,R*1.08,-R*.32);x.bezierCurveTo(R*1.2,0,R*.9,R*.2,R*.65,R*.25);x.lineTo(R*.83,R*.35);x.lineTo(R*.27,R*.12);x.closePath();x.fillStyle=ring;x.fill();x.strokeStyle='#d7e5f2';x.lineWidth=2;x.stroke();
 x.beginPath();x.moveTo(R*.48,-R*.33);x.quadraticCurveTo(R*.81,-R*.51,R*.99,-R*.28);x.lineTo(R*.86,-R*.16);x.quadraticCurveTo(R*.69,-R*.32,R*.52,-R*.18);x.closePath();x.fillStyle=cfg.color;x.fill();x.strokeStyle=cfg.accent;x.stroke();
 x.fillStyle='#0b1423';x.beginPath();x.ellipse(R*.68,0,R*.15,R*.07,-.1,0,TAU);x.fill();x.fillStyle='#d6c083';x.beginPath();x.arc(R*.58,R*.14,4,0,TAU);x.fill();x.restore();}
 x.fillStyle=ring;x.beginPath();x.arc(0,0,R*.5,0,TAU);x.fill();x.strokeStyle=cfg.accent;x.lineWidth=7;x.beginPath();x.arc(0,0,R*.45,0,TAU);x.stroke();x.drawImage(emblem(cfg,256).image,-R*.39,-R*.39,R*.78,R*.78);
 this.sprites.set(id,c);return c;}
 snapshot(id){return this.sprite(id).toDataURL('image/webp',.85);}
 point(cx,cy){const r=this.canvas.getBoundingClientRect();if(this.above)return {x:(this.height/2-cy+r.top)/this.unit,z:(cx-r.left-this.width/2)/this.unit};return {x:(cx-r.left-this.width/2)/this.unit,z:(cy-r.top-this.height/2)/(this.unit*.8)};}
 project(x,z,height=.4){if(this.above)return {x:this.width/2+z*this.unit,y:this.height/2-x*this.unit};return {x:this.width/2+x*this.unit,y:this.height/2+z*this.unit*.8-(height-.4)*this.unit};}
 event(){}
 render(dt,alpha=1){this.stale=false;const x=this.ctx,w=this.width,h=this.height;x.clearRect(0,0,w,h);
 if(this.mode==='studio'){if(this.motion)this.hero.rotation.y+=dt*.16;const size=Math.min(w*.93,h*.93);x.save();x.translate(w/2,h/2);x.scale(1,.78);x.rotate(this.hero.rotation.y);x.shadowColor='#0008';x.shadowBlur=25;x.shadowOffsetY=20;x.drawImage(this.sprite(this.hero.userData.cfg.id),-size/2,-size/2,size,size);x.restore();return;}
 const ar=ARENAS.find(a=>a.id===this.match.arena);x.save();x.translate(w/2,h/2);x.scale(this.unit,this.unit*(this.above?1:.8));if(this.above)x.rotate(-Math.PI/2);
 const grad=x.createRadialGradient(-2,-3,0,0,0,6);grad.addColorStop(0,'#364b65');grad.addColorStop(1,'#15253a');x.fillStyle=grad;x.beginPath();x.arc(0,0,6.1,0,TAU);x.fill();x.lineWidth=.2;x.strokeStyle='#7f95b0';x.stroke();x.lineWidth=.035;x.strokeStyle=ar.color;x.beginPath();x.arc(0,0,5.85,0,TAU);x.stroke();
 x.strokeStyle='#a9c4df22';x.lineWidth=.015;for(let r=1;r<6;r++){x.beginPath();x.arc(0,0,r,0,TAU);x.stroke();}
 x.strokeStyle='#ff5a4d';x.lineWidth=.22;for(const g of GATES){x.beginPath();x.arc(0,0,5.98,g-GATE_HALF,g+GATE_HALF);x.stroke();}
 if(this.match.arena==='cyber'){x.fillStyle='#83dfab20';x.strokeStyle='#83dfab99';x.lineWidth=.035;x.beginPath();x.arc(0,0,1.4,0,TAU);x.fill();x.stroke();}
 if(this.match.arena==='rail'){x.strokeStyle='#57d9ca88';x.lineWidth=.15;x.beginPath();x.arc(0,0,5.1,0,TAU);x.stroke();}
 if(this.match.arena==='volcano'&&this.match.time%10>7){x.strokeStyle=this.match.time%10>8?'#f58a5680':'#f58a5630';x.lineWidth=1.4;x.beginPath();x.arc(0,0,this.match.radius*.83,0,TAU);x.stroke();}
 if(this.match.time>FINAL||this.match.arena==='void'){x.strokeStyle='#d4b0ff88';x.lineWidth=.07;x.setLineDash([.25,.2]);x.beginPath();x.arc(0,0,this.match.radius,0,TAU);x.stroke();x.setLineDash([]);}
 x.fillStyle='#bacbdf44';if(this.above)x.rotate(Math.PI/2);x.textAlign='center';x.font='italic 800 .5px "Pattern Display", sans-serif';x.fillText('BEYBATTLE',0,.1);x.restore();
 // From above the rival, arrows show the way down.
 this.match.blades.forEach((b,i)=>{
  const foe=this.match.blades[1-i];if(b.high<=0||b.dashCD>0||b.rush>0||this.match.lock||this.match.state!=='playing'||i&&!this.match.versus&&b.warning<=0)return;
  const p=this.project(b.x,b.z),q=this.project(foe.x,foe.z),d=Math.hypot(q.x-p.x,q.y-p.y),u=this.unit;x.save();x.translate(p.x,p.y);x.rotate(Math.atan2(q.y-p.y,q.x-p.x));x.strokeStyle=i&&!this.match.versus?'#ff5a4d':i?'#ff9b75':'#82c9ff';x.lineWidth=u*.13;x.lineCap='round';
  for(let at=u*1.2;at<d-u*.9;at+=u*.55){x.beginPath();x.moveTo(at-u*.18,-u*.25);x.lineTo(at,0);x.lineTo(at-u*.18,u*.25);x.stroke();}x.restore();
 });
 this.match.blades.forEach((b,i)=>{if(this.match.state==='over'&&this.match.winner===1-i&&['burst','over'].includes(this.match.finishKind))return;const p=this.project(b.px+(b.x-b.px)*alpha,b.pz+(b.z-b.pz)*alpha);x.save();x.translate(p.x,p.y);x.strokeStyle=b.counterReady>0?'#f5df87':b.guard>0?'#e0f5ff':b.warning>0?'#ff7748':i?'#ff9b75':'#82c9ff';x.lineWidth=b.counterReady>0||b.guard>0?3:2;x.beginPath();x.ellipse(0,0,this.unit*.85,this.unit*(this.above?.85:.7),0,0,TAU);x.stroke();if(this.above)x.rotate(-Math.PI/2);else x.scale(1,.8);x.rotate(b.prevAngle+(b.angle-b.prevAngle)*alpha);x.drawImage(this.sprite(b.id),-this.unit,-this.unit,this.unit*2,this.unit*2);x.restore();});}
 stats(){return {backend:'canvas2d',textures:this.sprites.size};}
}
