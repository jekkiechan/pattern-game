// LED walls, ribbon boards, neon glyph signs and data falls: one mesh and one shader per arena.
// Each display is a curved strip; pbr = [kind+seed, width, height] and uv is in world units.
// kind 0 big screen, 1 ribbon, 2 glyph sign (invented symbols), 3 falling data.
import * as T from 'three';
import {linear} from './stadium-kit.js';

const FRAGMENT = `varying vec2 vUv;varying vec3 vC;flat varying vec3 vK;uniform vec3 uTeam;
 float glyph(vec2 q,float seed){vec2 i=floor(q*vec2(5.,6.));if(i.x<0.||i.x>4.||i.y<0.||i.y>5.)return 0.;i.x=abs(i.x-2.);vec2 f=fract(q*vec2(5.,6.));return step(.5,hash2(i*1.7+seed*13.))*step(.1,f.x)*step(.1,f.y);}
 // Two team colours split by a slash, with a spinning blade emblem and a level meter.
 vec3 jumbo(vec2 q,float seed){float r=length(q),a=atan(q.y,q.x),t=uTime*uMotion,cut=q.x+q.y*.4,side=smoothstep(-.015,.015,cut);
  vec3 tone=mix(vC,uTeam,side),c=tone*(.10+.13*step(.5,fract(cut*2.2-t*.18*(side*2.-1.)))+.25*smoothstep(1.2,.2,r));c+=vec3(1.4)*smoothstep(.03,.0,abs(cut));
  float s=a+t*1.6+seed*4.,w=.30+.085*cos(3.*s+1.1*sin(3.*s));c=mix(c,tone*.05,smoothstep(.02,-.02,r-w-.05));float blade=smoothstep(.012,-.012,r-w);
  c=mix(c,mix(vec3(1.5),tone*1.6,smoothstep(.13,.15,abs(r-.2)+.06)),blade);c=mix(c,tone*.15,smoothstep(.012,-.012,abs(r-.155)-.018)+smoothstep(.0,-.012,r-.05));
  c+=tone*1.8*smoothstep(.014,.0,abs(r-.43))*step(.3,fract(a*8./TAU-t*.3));
  float bars=step(q.y+.5,.05+.16*abs(sin(floor(q.x*16.)*1.7+t*4.))*(.4+uExcite))*step(.12,fract(q.x*16.));return c+tone*bars*.9;}
 void main(){float kind=floor(vK.x),seed=fract(vK.x),t=uTime*uMotion;vec3 c;
  if(kind<.5){c=jumbo((vUv-vK.yz*.5)/vK.z,seed)*(.8+.2*smoothstep(.1,.3,abs(fract(vUv.y*9.)-.5)));}
  else if(kind<1.5){float v=abs(vUv.y/vK.z-.5)*2.,k=fract(vUv.x*.28+v*.35-t*.45),block=step(.5,fract(vUv.x/22.));c=mix(vC,uTeam,block)*(.10+1.25*smoothstep(.55,.6,k)*smoothstep(.98,.93,k)*step(v,.72)+.9*step(.86,v))*(1.+uCheer*.8);}
  else if(kind<2.5){vec2 q=vUv/vK.yz,m=min(vUv,vK.yz-vUv);float n=max(1.,floor(vK.z/vK.y+.3)),cell=q.y*n;c=vC*(.05+2.6*glyph(vec2(q.x*1.4-.2,fract(cell)*1.3-.15),seed+floor(cell+floor(t*.35+seed*9.)*3.)*.37)+2.2*step(min(m.x,m.y),.09));}
  else {vec2 g=vec2(vUv.x*1.6,vUv.y*1.1);float col=floor(g.x),sp=.6+hash(col+seed*7.),y=g.y+t*sp*3.+hash(col*3.)*40.,trail=fract(y*.06),on=step(.42,hash2(vec2(col,floor(y))*.13));
   c=vC*on*pow(trail,3.)*2.6*step(.15,fract(g.x))*step(.2,fract(y))*step(.45,hash(col*1.7+seed))*smoothstep(0.,2.,vUv.y)*smoothstep(vK.z,vK.z*.6,vUv.y);}
  finish(c+uFlash*.1,1.);}`;

// list: [{kind, a: centre angle, width, r, y0, y1, out: forward lean, color}]
export function displays(kit, list, {team='#ff8a2b', glow=false}={}) {
 const b = kit.batch(false);
 for (const {kind, a, width, r, y0, y1, out=0, color} of list) {
  const half = width/r/2;
  b.sweep([[r, y0], [r-out, y1]], [{tint:linear(color), pbr:[kind+kit.rand()*.95, width, Math.hypot(y1-y0, out)]}], {a0:a-half, a1:a+half, segs:Math.max(2, Math.ceil(half*24))});
 }
 const material = kit.shader('attribute vec3 color,pbr;varying vec2 vUv;varying vec3 vC;flat varying vec3 vK;void main(){vUv=uv;vC=color;vK=pbr;gl_Position=place((modelMatrix*vec4(position,1.)).xyz);}', FRAGMENT, {uniforms:{uTeam:{value:linear(team)}}, side:T.DoubleSide, glow});
 return kit.add(new T.Mesh(b.geometry(), material), {order:glow ? 2 : 0});
}
