// THE UNKNOWN · Fate's Hand. Reality tears open, a giant crystal hand spins the wheel of
// fate on its fingertips, and whatever symbol lands is the move the match really rolled.
import * as T from 'three';
import {Signature, TAU, clamp, lerp, hash, out3, inOut, back, span, lathe, claw} from './vfx-sig-kit.js';
import {SPRITE} from './vfx-shaders.js';
import {ENERGY} from './vfx-particles.js';
import {surfaceY} from './surface.js';

const floorAt = (x, z) => surfaceY(Math.min(6, Math.hypot(x, z)));
const VOID = [.20, .07, .42], MAGENTA = [1, .16, .78], CYAN = [.18, .92, 1];
const KINDS = ['rush', 'wave', 'guard', 'mend'], LAND = 1.32;
const m0 = new T.Matrix4(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), v = new T.Vector3(), w = new T.Vector3(), q = new T.Quaternion(), eul = new T.Euler(), one = new T.Vector3(1, 1, 1);

// Symbols of fate, about one unit tall: 0 dash arrows, 1 shockwave, 2 shield, 3 mend cross, 4 "?".
const GLYPH = `
float glyph(vec2 p,float k){
 if(k<.5){vec2 a=vec2(abs(p.x),p.y);float e=a.y+a.x*.95;return past(min(min(e-.10,.52-e),.62-a.x)*.7)+past(min(min(e+.62,-.20-e),.62-a.x)*.7);}
 if(k<1.5){vec2 a=p+vec2(0.,.55);float r=length(a),c=a.y-abs(a.x)*.75,o=0.;for(int i=0;i<3;i++)o+=past(min(.075-abs(r-.34-.33*float(i)),c));return o+past(.13-r);}
 if(k<2.5){vec2 a=vec2(abs(p.x),p.y);float s=min(min(.62-a.x,.60-a.y),(.80+a.y-a.x*.95)*.72);return past(s)-past(s-.13)*.92+past(min(.075-a.x,s-.24));}
 if(k<3.5){vec2 a=abs(p);float s=min(max(min(.20-a.x,.62-a.y),min(.20-a.y,.62-a.x)),1.);return past(s);}
 vec2 a=p-vec2(0.,.22);float r=length(a);float hook=min(.095-abs(r-.33),max(a.y,a.x)+.02);return past(hook)+past(min(.095-abs(p.x),min(p.y+.36,-.02-p.y)))+past(.115-length(p+vec2(0.,.56)));
}`;
const GLITCH = `
uniform float uKind,uLand,uTurn;
${GLYPH}
vec4 lay(vec2 p,float r){
 // The dish falls out of register: rows slip sideways and tiles flip in steps of time.
 float beat=floor(uTime*7.),band=floor(p.y*2.2),slip=(hash(band*3.7+beat)-.5)*step(.80,hash(band+beat*1.3))*.55;
 vec2 g=vec2(p.x+slip,p.y),q=g-uAt.xz;float d=length(q);vec2 id=floor(g*1.5),f=fract(g*1.5);float h=hash2(id),flip=step(.86,hash2(id+floor(uTime*2.+h*5.)));
 vec2 e=min(f,1.-f);float edge=min(e.x,e.y),px0=px;px*=1.5;float frame=line(edge-.05,.012),in_=past(edge-.05);px=px0;
 float scan=.72+.28*step(.5,fract(p.y*9.+uTime*.8)),n=noise(id*.071+uTime*.03).r;
 vec3 col=mix(vec3(.012,.004,.035),vec3(.10,.028,.22),n)*in_*(.7+.6*h);
 col+=mix(uB,uC,step(.5,h))*(frame*(.20+.5*exp(-d*.4))+flip*in_*scan*mix(.16,.34,step(.5,hash2(id+3.))));
 // Colour channels pulled apart along the slip.
 float ringA=line(length(p-uAt.xz+vec2(.05,0.))-2.25,.022),ringB=line(length(p-uAt.xz-vec2(.05,0.))-2.25,.022);
 vec2 s=turn(p-uAt.xz,uTurn)/1.55;s.x=-s.x;px/=1.55;float k=uLand>.01?uKind:4.,gl=glyph(s,k),ga=glyph(s+vec2(.045,0.),k),gb=glyph(s-vec2(.045,0.),k);px=px0;
 float sr=length(p-uAt.xz),disc=sstep(2.2,1.9,sr);col*=1.-.65*disc;
 col+=uB*(ringA*1.4+ga*.55)+uC*(ringB*1.4+gb*.55)+vec3(1.)*gl*(.35+1.1*uLand)*scan;
 float tick=past(.05-abs(sr-2.42))*step(.5,fract(atan(p.y-uAt.z,p.x-uAt.x)/TAU*36.+uTime*.12));col+=mix(uB,uC,.5)*tick*.8;
 float burst=uLand>.01?exp(-abs(sr-uLand*7.)*2.6)*exp(-uLand*1.5):0.;col+=mix(uC,uB,fract(sr*.4))*burst*1.8;
 float reach=uAge*8.-hash(band)*1.4,kk=step(d*.9+h*1.1,reach);
 return vec4(col*kk,.95*kk);
}`;
const WHEEL = `
uniform float uSpin,uKind,uLand,uOpen;
${GLYPH}
vec4 draw(vec2 p){
 float beat=floor(uTime*8.),slip=(hash(floor(p.y*7.)+beat*2.3)-.5)*step(.82,hash(floor(p.y*7.)*1.9+beat))*.16;p.x+=slip;
 float r=length(p),a0=atan(p.x,p.y)/TAU;
 // The tear: a star of broken glass with split-colour edges, looking into nothing.
 float jag=.5+.5*abs(fract(a0*11.+.2)-.5)*2.*(.5+.5*hash(floor(a0*11.+.2)))+.10*hash(floor(a0*29.)),R=(.50+.48*jag)*uOpen,t=R-r;
 vec3 col=vec3(0.);float a=0.,hole=past(t);
 float n=noise(p*.35+vec2(uTime*.03,0.)).r,rays=pow(.501+.499*sin(a0*TAU*23.+n*9.),8.);
 col+=hole*(vec3(.02,.004,.06)+uB*pow(n,3.)*.35+uC*rays*.10*sstep(.2,.9,r));a=hole*.97;
 col+=uB*line(t+.014,.012)*1.5+uC*line(t-.014,.012)*1.5+vec3(1.)*line(t,.006);
 // The wheel: eight wedges, four fates, one pointer.
 float W=.70*uOpen,q=r/max(W,.01);px/=max(W,.01);
 if(q<1.12){
  float th=a0*8.-uSpin,id=floor(th+.5),la=(fract(th+.5)-.5)/8.*TAU,k=mod(id,4.),won=uLand*step(abs(a0*8.),.5);
  float body=past(1.-q),hub=past(.27-q);vec3 tint=mix(uB,uC,mod(id,2.));
  vec3 w=mix(vec3(.035,.012,.09),tint*.42,sstep(.28,1.,q)*(.35+.65*won));
  w+=tint*(line((abs(la)-TAU/16.)*q,.010)*1.2);
  vec2 lp=vec2(sin(la)*q,cos(la)*q-.67)/.235;float ppx=px;px/=.235;float g=glyph(lp*.92,k);px=ppx;w=mix(w,mix(vec3(.92,.86,1.),vec3(1.4),won),clamp(g,0.,1.)*(.62+.38*won));
  w+=(line(q-.985,.022)*1.4+line(q-.90,.007)+line(q-.40,.007))*mix(uB,uC,.5+.5*sin(a0*TAU*2.+uTime*3.));
  w=mix(w,vec3(.02,0.,.05),hub);w+=hub*(line(q-.24,.014)*uC*1.5+vec3(1.)*glyph(p/max(W,.01)/.17,4.)*.9);
  vec2 pt=p/max(W,.01)-vec2(0.,1.06);float ptr=past(min(.10-abs(pt.x)-(-pt.y)*.0-(.10-pt.y)*.45,.10-pt.y)*.8)*step(-.14,pt.y);
  col=mix(col,w,body);col=mix(col,vec3(1.,.95,1.),ptr);a=max(a,max(body,ptr));
 }
 return vec4(col*uFade,a*uFade);
}`;
const SHARD = `vec3 finish(vec3 N,vec3 V,vec3 tint){vec3 R=reflect(-V,N);float nv=clamp(dot(N,V),0.,1.),f=pow(inv(nv),2.);
 float band=step(.72,noise(vec2(vW.y*.9,floor(uTime*6.)*.137)).r),scan=.8+.2*step(.5,fract(vW.y*7.-uTime*1.5));
 vec3 split=mix(uB,uC,clamp(.5+N.x*.9+.3*sin(vW.y*3.+uTime*2.),0.,1.));
 vec3 c=tint*(.34+1.1*studio(R))+studio(R)*vec3(.62,.42,1.)*.10+split*(f*.6+pow(clamp(vE,0.,1.),2.)*(.75+vT.w*1.3)+band*.18+vT.w*.30);return c*scan;}`;
const bone = () => lathe([[0, -.02, .5], [.30, .0, .9], [.5, .16, .15], [.40, .55, 0], [.46, .84, .2], [.28, 1, 1], [0, 1.02, .5]], 5);
export class UnknownSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [VOID, MAGENTA, CYAN]); this.f = {uKind:{value:4}, uLand:{value:0}, uTurn:{value:0}, uSpin:{value:0}, uOpen:{value:0}};
  this.floor(GLITCH, {extra:this.f}); this.wheel = this.card(WHEEL, {order:7, extra:this.f}); this.bones = this.pieces(bone(), SHARD, {capacity:22}); this.nails = this.pieces(claw(-.3, 5, 4, .42), SHARD, {capacity:5}); this.release = .6;
 }
 begin() { this.k = Math.max(0, KINDS.indexOf(this.kind)); this.landed = this.opened = this.slam = false; this.motes = 0; this.strike = this.kind === 'wave' ? this.spec.strike : 0; }
 // One finger from a base frame: three bones and a nail, curling toward -z.
 finger(base, length, thick, curl, glow) {
  m1.copy(base); const L = [.46, .32, .26];
  for (let k = 0; k < 3; k++) { m1.multiply(m2.makeRotationX(-curl*(k ? 1 : .55))); const l = L[k]*length; this.bones.put(m2.copy(m1).scale(w.set(thick*(1-k*.17), l, thick*(1-k*.17))), VOID, glow); m1.multiply(m2.makeTranslation(0, l*.98, 0)); }
  this.nails.put(m1.scale(w.set(thick*.8, length*.24, thick*.8)), MAGENTA, glow+.3);
 }
 // A whole hand. `frame`: +y along the fingers, +x to the thumb, -z out of the palm.
 hand(frame, size, curls, spread, glow) {
  if (size < .02) return; m0.copy(frame).scale(w.set(size, size, size));
  this.bones.put(m2.copy(m0).multiply(m1.makeTranslation(0, -.62, 0)).scale(w.set(1.55, 1.3, .74)), VOID, glow); this.bones.put(m2.copy(m0).multiply(m1.makeTranslation(0, -1.75, 0)).scale(w.set(.92, 1.3, .74)), VOID, glow*.6);
  const base = this.fb ??= new T.Matrix4(), rot = this.fr ??= new T.Matrix4();
  for (let j = 0; j < 4; j++) { base.copy(m0).multiply(m1.makeTranslation(-.54+j*.36, .50-.06*Math.abs(j-1.6), 0)).multiply(rot.makeRotationZ((1.5-j)*spread)); this.finger(base, [1.0, 1.2, 1.28, 1.14][j], .40, curls[j], glow); m0.copy(frame).scale(w.set(size, size, size)); }
  base.copy(m0).multiply(m1.makeTranslation(.60, -.22, -.04)).multiply(rot.makeRotationZ(-.75-spread)); this.finger(base, 1.08, .46, curls[4], glow);
 }
 frame(raw, me, foe) {
  const {clock:c, time:t, still, k, kind, f} = this, {x, z} = me.pos, y = floorAt(x, z), cam = this.fx.camera.position, fade = 1-inOut(this.gone), n = this.fx.facing(this.i), land = still ? 1 : c-LAND;
  if (c < this.spec.hold || this.yaw === undefined) this.yaw = Math.atan2(cam.x-x, cam.z-z); const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
  f.uKind.value = k; f.uLand.value = still ? 1 : Math.max(0, land); f.uTurn.value = Math.PI/2-(kind === 'rush' ? Math.atan2(n.z, n.x) : Math.atan2(-cy, -sy));   // arrows aim at the rival, other signs stand upright
  // Wheel spins down to the real result; `spin` ends with wedge k under the pointer.
  const turn = span(c, .62, LAND), end = -k; f.uSpin.value = still ? end : end-30*(1-out3(turn))+Math.sin(clamp((c-LAND)*14, 0, Math.PI*3))*.12*Math.exp(-Math.max(0, c-LAND)*7);
  const close = still ? 1 : inOut(span(c, LAND+.22, LAND+.5)); f.uOpen.value = still ? 0 : back(span(c, .04, .42), 1.2)*(1-close);
  this.wheel.visible = f.uOpen.value > .02;
  if (this.wheel.visible) { const s = 2.35, up = 4.05; this.wheel.matrix.compose(v.set(x-sy*1.35, y+up, z-cy*1.35), q.setFromEuler(eul.set(0, this.yaw, 0)), w.set(s, s, 1)); this.wheel.matrixWorld.copy(this.wheel.matrix); }
  const jitter = still ? 0 : (hash(Math.floor(t*14))-.5)*.05, lift = still ? 0 : back(span(c, .3, .66), 1.4)*(1-inOut(span(c, LAND+.12, LAND+.26)));
  if (lift > .01) { // palm open to the lens, wheel balanced on the fingertips
   const tap = Math.sin(clamp((c-.56)/.16, 0, 1)*Math.PI)*.5; m2.compose(v.set(x-sy*1.0+jitter, y+1.75*lift-.35, z-cy*1.0), q.setFromEuler(eul.set(.12, this.yaw+Math.PI, tap*.25, 'YXZ')), one); this.hand(this.hf(m2), 1.22*lift, [.10, .02, .04, .12, .15].map(a => a+tap*.4+.04*Math.sin(t*3)), .17, .25);
  }
  const act = still ? 1 : back(span(c, LAND+.2, LAND+.42), 1.3)*fade;
  if (act > .01) this[kind](act, me, foe, n, y);
  if (still) return;
  if (!this.opened && c > .06) { this.opened = true; this.fx.shake(.4); this.fx.chips(SPRITE.SHARD, x, y+1.6, z, 14, CYAN, .22, 6); this.fx.light(1, x, y+2, z, MAGENTA, 60, .5); }
  if (!this.landed && land > 0) { this.landed = true; this.fx.shake(.5); this.fx.ring(x, z, MAGENTA, .4, 5.2, .7, 1.3); this.fx.ring(x, z, CYAN, .4, 4, .6, 1.1, .06); this.fx.light(1, x, y+1.5, z, CYAN, 60, .5); this.fx.chips(SPRITE.SHARD, x, y+.6, z, 12, MAGENTA, .2, 5); }
 }
 hf(m) { return (this.handFrame ??= new T.Matrix4()).copy(m); }
 rush(k, me, foe, n) { // one finger flicks the blade forward
  const {x, z} = me.pos, y = floorAt(x, z), push = this.still ? 0 : inOut(span(this.clock, LAND+.4, LAND+.6))*.55, speed = Math.hypot(me.vel.x, me.vel.z), go = this.on && speed > 2 && this.clock > this.spec.hold, dx = go ? me.vel.x/speed : n.x, dz = go ? me.vel.z/speed : n.z, r = 3.1-push;
  m2.makeBasis(v.set(dz, 0, -dx), w.set(dx, -.22, dz).normalize(), (this.zv ??= new T.Vector3()).crossVectors(v, w)).setPosition(x-dx*r, y+1.0, z-dz*r); this.hand(this.hf(m2), 1.12*k, [1.35, 1.3, .04, 1.4, .7], .05, .35+push);
 }
 wave(k, me, foe, n) { // the palm comes down on the rival
  const a = this.still ? -1 : this.clock-this.spec.strike, X = this.hx ?? foe.pos.x, Z = this.hz ?? foe.pos.z; if (a < 0) { this.hx = foe.pos.x; this.hz = foe.pos.z; }
  const y = floorAt(X, Z), h = this.still ? 1.9 : a < 0 ? lerp(3.4, .95, clamp(1+a/.16, 0, 1)**2) : .95+.25*Math.exp(-a*8)*Math.sin(a*30)+inOut(span(a, .35, .8))*3; const kk = k*(1-inOut(span(a, .4, .8))); m2.makeBasis(v.set(n.z, 0, -n.x), w.set(n.x, .10, n.z).normalize(), (this.zv ??= new T.Vector3()).crossVectors(v, w)).setPosition(X-n.x*.95, y+h, Z-n.z*.95);
  this.hand(this.hf(m2), 1.45*kk, [.12, .06, .08, .16, .2], .24, .3+1.2*Math.exp(-Math.abs(a)*6)*(a > -.05 ? 1 : 0));
 }
 // Five fingers up through the floor. Guard closes them over the blade, mend opens them like a flower.
 cage(k, me, curl, r, lean, glow) {
  const {x, z} = me.pos, base = this.fb ??= new T.Matrix4(), turn = this.still ? .3 : this.time*.45;
  for (let j = 0; j < 5; j++) { const a = j*TAU/5+turn, px = x+Math.cos(a)*r, pz = z+Math.sin(a)*r; base.compose(v.set(px, floorAt(px, pz)-.12, pz), q.setFromEuler(eul.set(lean, Math.PI/2-a, 0, 'YXZ')), one); this.finger(base, 1.75*k, .48, curl+.05*Math.sin(this.time*3+j), glow); }
 }
 guard(k, me) { this.cage(k, me, .52, 1.38, .28, .35+1.4*Math.exp(-this.hitAge*4)); }
 mend(k, me, foe, n, y) {
  this.cage(k, me, -.16+.06*Math.sin(this.time*4), .95, .62, .5); if (this.still || !this.on) return; const {x, z} = me.pos; this.motes += .016*60*(.4+this.fx.scale);
  for (; this.motes >= 1; this.motes--) { const a = Math.random()*TAU, r = 1.2+Math.random(); this.fx.sparks.emit(ENERGY, x+Math.cos(a)*r, y+1.8, z+Math.sin(a)*r, -Math.cos(a)*2.6, -2.2, -Math.sin(a)*2.6, .5, .035, Math.random() < .5 ? MAGENTA : CYAN, 0); }
  if (Math.floor(this.time*6) !== this.tick) { this.tick = Math.floor(this.time*6); const a = Math.random()*TAU, p = this.fx.sprite(SPRITE.PLUS, x+Math.cos(a)*.7, y+.5, z+Math.sin(a)*.7, CYAN, .22, .32, .7, .9); p.vy = 2.1; p.rot = 0; }
 }
 impact(e) {
  const {fx} = this, y = floorAt(e.x, e.z)+.5, rgb = e.blocked ? [.5, .85, 1] : CYAN; this.hitAge = 0; fx.shake(e.blocked ? .4 : .9);
  fx.ring(e.x, e.z, MAGENTA, .4, 5, .6, 1.3); fx.ring(e.x, e.z, rgb, .3, 3.6, .5, 1.1, .07); fx.chips(e.blocked ? SPRITE.HEXCHIP : SPRITE.SHARD, e.x, y, e.z, 18, rgb, .24, 7); fx.spray(ENERGY, e.x, y, e.z, 110, 13, 5, .5, MAGENTA, .04); fx.light(0, e.x, y+1, e.z, MAGENTA, 60, .4); if (!e.blocked) fx.crack(e.x, e.z, MAGENTA, 2.3, 1.2);
 }
}
