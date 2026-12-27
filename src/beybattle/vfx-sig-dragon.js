// L-DRAGO DESTROY · Dragon Emperor. Three armoured fire serpents leave the blade, wind
// round the rival and drink its spin for as long as it stays inside the burning ring.
import * as T from 'three';
import {Signature, TAU, clamp, lerp, inOut, back, span, lathe, claw, weld, place, PRELUDE, EMIT, STUDIO} from './vfx-sig-kit.js';
import {SPRITE} from './vfx-shaders.js';
import {EMBER, ENERGY} from './vfx-particles.js';
import {surfaceY} from './surface.js';
import {REACH} from './signature-rules.js';

const LAND = .85;   // when the heads arrive, in cut-in seconds

const floorAt = (x, z) => surfaceY(Math.min(6, Math.hypot(x, z)));
const CRIMSON = [.62, .03, .05], FIRE = [1, .30, .06], GOLD = [1, .74, .30], HORN = [.96, .80, .52];
const m0 = new T.Matrix4(), v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3(), s = new T.Vector3();

const HIDE = `
uniform float uGrip;
vec4 lay(vec2 p,float r){
 vec2 q=p-uFoe.xz,m=uAt.xz-uFoe.xz;float L=max(length(m),.6);m/=L;float x=dot(q,m),y=dot(q,vec2(-m.y,m.x)),d=length(q);
 // Overlapping dragon scales; the seams between them glow like cooling lava.
 vec2 g=vec2(p.x+p.y*.18,p.y-p.x*.18)*1.55;float row=floor(g.y),near=9.,rnd=0.,up_=0.;
 for(int k=0;k<2;k++){float rr=row+float(k),off=mod(rr,2.)*.5,cx=floor(g.x-off)+.5+off;vec2 c=vec2(cx,rr);vec2 e=(g-c)*vec2(1.,.86);float l=length(e);if(l<.62&&near>8.){near=l;rnd=hash2(c);up_=e.y;}}
 float seam=sstep(.50,.62,near),ridge=sstep(.05,.0,abs(fract(g.x-mod(row,2.)*.5)-.5))*.5;
 float n=noise(p*.22-m*uTime*.10).r,n2=noise(p*.6+uTime*.06).g;
 float lane=exp(-y*y*1.5)*sstep(-.8,.4,x)*sstep(L+.9,L-.3,x),flow=pow(.501+.499*sin(x*4.2-uTime*11.+n*5.),3.);   // spin running home
 float heat=exp(-abs(d-1.55)*1.9)*.6*uGrip+lane*(.35+.9*flow)*uGrip+sstep(.45,.85,n)*.38;
 vec3 col=mix(vec3(.030,.004,.008),vec3(.17,.018,.022),(.35+.65*rnd)*sstep(-.6,.5,up_))+vec3(.30,.06,.05)*ridge*.5;
 vec3 lava=mix(vec3(.75,.05,.02),mix(uB,uC,clamp(heat-.55,0.,1.)),clamp(heat*1.5,0.,1.));
 col+=lava*seam*(.22+heat*1.9)+uB*heat*heat*.30;
 float ring=line(d-1.62,.03)+line(d-1.76,.01);float claws=past(.10-abs(fract(atan(q.y,q.x)/TAU*9.+uTime*.12)-.5)*(2.15-d)*1.3)*step(1.76,d)*step(d,2.15);
 col+=mix(uB,uC,.55)*(ring*.75+claws*.42)*uGrip;
 // How far they stretch: outside this ring they have to let go.
 float far=length(p-uAt.xz)-REACH,teeth=abs(fract(atan(p.y-uAt.z,p.x-uAt.x)/TAU*36.-uTime*.25)-.5);col*=1.-.55*step(0.,far)*uGrip;
 col+=mix(uB,uC,.4)*uGrip*(line(far,.045)*1.7+past(.16-abs(far+.2)-teeth*.5)*.8+exp(-max(-far,0.)*2.6)*step(far,0.)*.30);
 float reach=uAge*8.5;vec2 z=p-uAt.xz;float e=length(z)+n2*.8,k=sstep(reach,reach-1.,e);col+=uB*exp(-abs(e-reach+.5)*3.2)*1.8*step(uAge,1.6);
 return vec4(col*k,.95*k);
}`;
const ARMOUR = `vec3 finish(vec3 N,vec3 V,vec3 tint){vec3 R=reflect(-V,N);float nv=clamp(dot(N,V),0.,1.),f=pow(inv(nv),2.5);
 vec3 c=tint*(.12+.75*studio(R))+studio(R)*vec3(1.,.55,.32)*(.10+.25*f)+uB*f*.6;
 float seam=pow(clamp(vE,0.,1.),2.);c+=mix(uB,uC,clamp(vT.w*.8,0.,1.))*(seam*(.22+vT.w*1.5)+vT.w*.32);return c;}`;
// Head: wedge skull, jaw, brow, swept horns and whisker blades. Nose along +y, crown on -x.
const head = () => weld([
 [lathe([[.30, -.75, .8], [.66, -.35, .1], [.60, .12, 0], [.34, .72, .1], [.20, 1.12, .8], [0, 1.2, .3]], 6), place(-.12, 0, 0, 0, 0, .1, .82, 1, 1)],
 [lathe([[.24, -.5, .6], [.42, -.2, .1], [.27, .5, .2], [.10, .92, .9], [0, .98, .5]], 5), place(.42, -.02, 0, 0, 0, -.52, .55, 1, .95)],
 ...[-1, 1].flatMap(k => [[claw(-.55, 5, 5, .17), place(-.42, -.32, k*.36, -k*.42, 0, 2.35, 1.1, 1.75, 1.1)], [claw(-.4, 4, 3, .13), place(-.05, -.42, k*.55, -k*1.0, 0, 2.6, 1, 1.05, 1)], [claw(.3, 4, 3, .10), place(.12, .62, k*.22, 0, 0, -1.9, 1, .36, 1)], [claw(.3, 4, 3, .08), place(.10, .92, k*.14, 0, 0, -1.8, 1, .30, 1)]]),
]);
const eye = () => lathe([[0, .5, 0], [.5, 0, 1], [0, -.5, 0]], 4);
// The body is one tube bent in the vertex shader. path() here and path() in the class
// are the same curve: the shader draws the body, the class places the heads on it.
const BODY = `
uniform vec4 uFrom,uCoil;uniform vec3 uGrow;varying vec4 vS;
vec3 path(float j,float u){
 float g=clamp(u/.44,0.,1.),c=clamp((u-.38)/.62,0.,1.),a0=uCoil.w+j*TAU/3.,an=a0+c*4.7,r=(1.62-.14*c)*uGrow.z,bow=sin(g*3.14159265),k=sstep(0.,.2,c);
 vec3 e=vec3(uCoil.x+cos(a0)*1.62*uGrow.z,uCoil.y+.24,uCoil.z+sin(a0)*1.62*uGrow.z),s=uFrom.xyz;vec2 d=e.xz-s.xz;float L=max(length(d),.01),lane=(j-1.)*1.15*bow;
 vec3 p=vec3(s.x+d.x*g-d.y/L*lane,mix(s.y,e.y,g)+bow*(.95+.45*(1.-abs(j-1.)))+sin(uFrom.w*4.-u*12.+j*2.)*.10*bow,s.z+d.y*g+d.x/L*lane);
 return mix(p,vec3(uCoil.x+cos(an)*r,uCoil.y+.22+c*c*1.25+sin(uFrom.w*3.+u*7.+j)*.04,uCoil.z+sin(an)*r),k);
}`;
const bodyMaterial = u => {
 const m = new T.ShaderMaterial({uniforms:u, vertexShader:PRELUDE+BODY+`void main(){float j=position.z,u=mix(uGrow.x,uGrow.y,position.x),a=position.y*TAU,t=position.x;
  vec3 p=path(j,u),d=path(j,u+.006)-path(j,u-.006);d=length(d)>1e-5?normalize(d):vec3(0.,1.,0.);vec3 n=vec3(uCoil.x-p.x,.6,uCoil.z-p.z);n-=d*dot(n,d);n=length(n)>1e-4?normalize(n):vec3(1.,0.,0.);vec3 b=cross(d,n);
  float w=(.045+.165*sin(min(1.,t*1.15+.04)*2.35))*sstep(1.,.965,t)*step(.0005,uGrow.y-uGrow.x),fin=1.+sstep(.72,1.,-cos(a))*(.55+.75*abs(fract(u*17.)*2.-1.));
  vS=vec4(u,position.y,t,j);vW=p+(n*cos(a)*fin+b*sin(a))*w;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`.replace('void main', 'varying vec3 vW;\nvoid main'),
  fragmentShader:EMIT+STUDIO+`varying vec4 vS;varying vec3 vW;uniform float uGrip;uniform vec3 uGrow;
  void main(){vec3 N=cross(dFdx(vW),dFdy(vW));float l=dot(N,N);N=l>1e-20?N/sqrt(l):vec3(0.,1.,0.);vec3 V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;
   float nv=clamp(dot(N,V),0.,1.),f=pow(inv(nv),2.5);
   // Rows of scales, belly plates on the side that grips the rival.
   vec2 g=vec2(vS.y*9.,vS.x*62.);float row=floor(g.y);g.x+=mod(row,2.)*.5;vec2 e=vec2(fract(g.x)-.5,fract(g.y));float rim=sstep(.34,.50,length(vec2(e.x,e.y*.5))),h=hash2(vec2(floor(g.x),row));
   float belly=sstep(.55,.85,cos(vS.y*TAU)),spine=sstep(.80,.95,-cos(vS.y*TAU));float plate=sstep(.72,.95,fract(vS.x*40.));
   float run=pow(clamp(sin((vS.x*2.6+uTime*2.4)*TAU),0.,1.),4.)*uGrip,lead=exp(-(uGrow.y-vS.x)*9.);
   vec3 R=reflect(-V,N),hide=mix(vec3(.30,.012,.022),vec3(.62,.045,.030),h);hide=mix(hide,vec3(.62,.15,.045),belly);hide=mix(hide,vec3(1.,.36,.06),spine);
   vec3 c=hide*(.16+.85*studio(R))+vec3(1.,.55,.32)*studio(R)*.10+uB*f*.65;
   float seam=mix(rim,plate,belly);c=mix(c,vec3(.03,0.,.004),seam*.45);c+=mix(uB,uC,run)*(seam*(.26+1.25*run+.6*lead)+run*.20)+uB*lead*.15;emit(c,1.);}`});
 m.precision = 'highp'; return m;
};
const tube = (rings, sides) => { const position = [], index = []; for (let j = 0; j < 3; j++) { const o = position.length/3; for (let i = 0; i <= rings; i++) for (let k = 0; k <= sides; k++) position.push(i/rings, k/sides, j); for (let i = 0; i < rings; i++) for (let k = 0; k < sides; k++) { const a = o+i*(sides+1)+k, b = a+sides+1; index.push(a, b, a+1, a+1, b, b+1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(position, 3)); g.setIndex(index); return g; };
export class DragonSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [CRIMSON, FIRE, GOLD]); this.strike = LAND; this.f = {uGrip:{value:0}, uFrom:{value:new T.Vector4()}, uCoil:{value:new T.Vector4()}, uGrow:{value:new T.Vector3(0, 0, 1)}}; this.floor(HIDE.replaceAll('REACH', REACH.toFixed(2)), {extra:this.f});
  this.body = this.solid(tube([40, 64, 88][this.tier], [8, 10, 12][this.tier]), bodyMaterial({...this.u, ...this.f}));
  this.heads = this.pieces(head(), ARMOUR, {capacity:3}); this.eyes = this.pieces(eye(), ARMOUR, {capacity:6}); this.release = .65;
 }
 begin() { this.ember = 0; }
 path(j, u, out) {
  const s = this.f.uFrom.value, o = this.f.uCoil.value, z = this.f.uGrow.value.z, g = clamp(u/.44, 0, 1), c = clamp((u-.38)/.62, 0, 1), a0 = o.w+j*TAU/3, an = a0+c*4.7, r = (1.62-.14*c)*z, bow = Math.sin(g*Math.PI), k = inOut(c/.2);
  const ex = o.x+Math.cos(a0)*1.62*z, ey = o.y+.24, ez = o.z+Math.sin(a0)*1.62*z, dx = ex-s.x, dz = ez-s.z, L = Math.max(Math.hypot(dx, dz), .01), lane = (j-1)*1.15*bow;
  return out.set(lerp(s.x+dx*g-dz/L*lane, o.x+Math.cos(an)*r, k), lerp(lerp(s.y, ey, g)+bow*(.95+.45*(1-Math.abs(j-1)))+Math.sin(s.w*4-u*12+j*2)*.1*bow, o.y+.22+c*c*1.25+Math.sin(s.w*3+u*7+j)*.04, k), lerp(s.z+dz*g+dx/L*lane, o.z+Math.sin(an)*r, k));
 }
 frame(raw, me, foe) {
  const {clock:c, still, strike, f} = this, gone = inOut(this.gone), after = c-strike, t = still ? .4 : this.time;
  if (this.on) f.uCoil.value.set(foe.pos.x, floorAt(foe.pos.x, foe.pos.z), foe.pos.z, 0); const X = f.uCoil.value.x, Z = f.uCoil.value.z;
  f.uFrom.value.set(me.pos.x, floorAt(me.pos.x, me.pos.z)+.3, me.pos.z, t); f.uCoil.value.w = (still ? .6 : 1.2)+t*.9; f.uGrip.value = still ? 1 : span(c, strike-.15, strike+.1)*(1-gone);
  const reach = still ? 1 : .02+.98*inOut(span(c, .06, strike)); f.uGrow.value.set(gone*reach, reach, still ? 1 : after < 0 ? 1.25-.1*span(c, .3, strike) : 1-.17*Math.exp(-after*4)*Math.cos(after*16)-.2*Math.exp(-this.hitAge*6)); this.body.visible = gone < .98;
  for (let j = 0; j < 3; j++) {
   this.path(j, reach, a); this.path(j, Math.max(0, reach-.03), b); n.subVectors(a, b).normalize(); a.addScaledVector(n, .12);
   if (after > -.1 || still) n.lerp(v.set(X-a.x, -.1, Z-a.z).normalize(), .5).normalize(); const size = .46*(1-gone)*(still ? 1 : back(span(c, .04, .3), 1.6)); if (size < .02) continue;
   const m = this.basis(a, n, X, Z, size, size); this.heads.put(m, CRIMSON, .14+.6*Math.exp(-Math.abs(after)*4)*(after > 0 ? 1 : 0)+.9*Math.exp(-this.hitAge*5)); m0.copy(m);
   for (const e of [-1, 1]) this.eyes.put(this.eyes.at(-.50, .22, e*.40, 0, 0, .2, .15, .38, .15, m0), GOLD, 3.2);
  }
  if (still || !this.on) return;
  this.ember += raw*(26+50*this.fx.scale);
  for (; this.ember >= 1; this.ember--) { this.path(Math.floor(Math.random()*3), Math.random()*reach, v); this.fx.sparks.emit(EMBER, v.x, v.y, v.z, (Math.random()-.5)*1.5, 1+Math.random()*2.2, (Math.random()-.5)*1.5, .4+Math.random()*.5, .034, Math.random() < .35 ? GOLD : FIRE, 0); }
 }
 // Frame along `dir` with the crown turned away from the rival.
 basis(p, dir, X, Z, wide, long) { const y = v.copy(dir).normalize(), x = a2.set(X-p.x, -.35, Z-p.z); x.addScaledVector(y, -x.dot(y)); if (x.lengthSq() < 1e-6) x.set(1, 0, 0); x.normalize(); const z = b2.crossVectors(x, y); m1.makeBasis(x, y, z); m1.scale(s.set(wide, long, wide)); return m1.setPosition(p); }
 impact(e) {
  const {fx} = this, y = floorAt(e.x, e.z)+.5, rgb = e.blocked ? [.5, .85, 1] : GOLD; this.hitAge = 0; const me = fx.fighters[this.i].pos, dx = me.x-e.x, dz = me.z-e.z, d = Math.hypot(dx, dz) || 1; fx.shake(e.blocked ? .15 : .3);
  // A swallow: light runs home along the bodies.
  fx.jet(ENERGY, e.x, y, e.z, dx/d, dz/d, .35, e.blocked ? 20 : 70, d*2.6, 4, .5, GOLD, .04); fx.spray(EMBER, e.x, y, e.z, 50, 6, 6, .6, FIRE, .036); fx.ring(e.x, e.z, FIRE, 2.4, .5, .4, 1.2).fade = .2; fx.ring(me.x, me.z, GOLD, .5, 2.2, .5, .9).wait(.22); fx.light(0, e.x, y+1, e.z, FIRE, 40, .4); fx.sprite(SPRITE.STAR, e.x, y+.3, e.z, rgb, 1.3, .4, .13, 1);
  if (e.blocked) fx.chips(SPRITE.HEXCHIP, e.x, y, e.z, 12, rgb, .18, 5);
 }
}
const m1 = new T.Matrix4(), a2 = new T.Vector3(), b2 = new T.Vector3();
