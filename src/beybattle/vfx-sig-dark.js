// The three mythical moves. HELL KERBECS: chained jaws close on the rival. DIABLO NEMESIS:
// a black hole opens over it, then collapses. OBSIDIAN FANG: a crown of black glass thorns.
import * as T from 'three';
import {Signature, TAU, clamp, lerp, hash, out3, inOut, back, span, lathe, claw, shape, lay} from './vfx-sig-kit.js';
import {SPRITE} from './vfx-shaders.js';
import {ENERGY, EMBER} from './vfx-particles.js';
import {surfaceY} from './surface.js';

const floorAt = (x, z) => surfaceY(Math.min(6, Math.hypot(x, z)));
const m0 = new T.Matrix4(), m1 = new T.Matrix4(), v = new T.Vector3();

// --- OBSIDIAN FANG · Thorn Armor ---------------------------------------------
const GLASS = [.05, .03, .09], AMETHYST = [.52, .18, 1], LILAC = [.78, .55, 1];
const FISSURES = `
uniform float uGrow;
vec2 cellHash(vec2 p){return fract(sin(vec2(dot(p,vec2(12.7,31.1)),dot(p,vec2(26.9,18.3))))*vec2(4375.5,2543.1));}
vec4 lay(vec2 p,float r){
 vec2 q=p-uAt.xz;float d=length(q);
 // Broken plates: nearest and second nearest cell give the crack between them.
 vec2 g=p*.95,ip=floor(g),fp=fract(g),best=vec2(0.);float a=9.,b=9.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),c=o+cellHash(ip+o)*.82-fp;float k=dot(c,c);if(k<a){b=a;a=k;best=ip+o;}else if(k<b)b=k;}
 a=sqrt(a);b=sqrt(b);float gap=b-a,rnd=hash2(best),w=.03+.05*rnd;
 float n=noise(p*.35+rnd).r,reach=sstep(uGrow,uGrow-1.6,d+n*1.1),core=sstep(3.6,.6,d);
 vec2 tilt=cellHash(best+7.)-.5;float sheen=.5+.5*dot(normalize(tilt+vec2(.001)),normalize(best-g+vec2(.001))*min(1.,a*2.));
 float beat=.65+.35*sin(uTime*3.4-d*2.2);
 vec3 col=mix(vec3(.012,.008,.022),vec3(.085,.06,.14),sheen*sheen)*(.6+.8*rnd);
 col+=vec3(.55,.5,.75)*pow(sheen,9.)*.35;
 float crack=sstep(w,w*.25,gap),glow=exp(-gap*9.);
 col=mix(col,vec3(0.),crack*.6)+(uB*glow*.75+uC*crack*1.7)*(.18+core*1.15)*beat;
 vec2 h=p-uHit.xy;float hit=exp(-uHit.z*3.)*step(uHit.z,3.);col+=uC*hit*(glow*1.4)*sstep(3.6,.2,length(h));
 float front=exp(-abs(d-uGrow+.8)*5.)*step(uGrow,7.4);col+=uB*front*1.6+HOT*front*crack;
 return vec4(col*reach,.95*reach);
}`;
const OBSIDIAN = `vec3 finish(vec3 N,vec3 V,vec3 tint){vec3 R=reflect(-V,N);float nv=clamp(dot(N,V),0.,1.),f=pow(inv(nv),3.);
 vec3 c=tint*.25+studio(R)*vec3(.62,.55,.85)*(.55+.9*f);
 float root=sstep(.55,-.1,vL.y);c+=uB*root*root*(.35+vT.w)+uC*pow(clamp(vE,0.,1.),4.)*(.35+vT.w*1.6)+uB*f*(.35+vT.w*.8);
 return c;}`;
// A knapped splinter: uneven rings so the light breaks differently on every face.
const thorn = () => { const g = lathe([[.24, -.35, 0], [.27, 0, 0], [.2, .3, .1], [.13, .62, .25], [.055, .88, .6], [0, 1, 1]], 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i); if (k > .05 && k < .95) { const j = Math.round(k*10); p.setX(i, p.getX(i)*(1+.35*hash(j))+.05*hash(j+4)); p.setZ(i, p.getZ(i)*(.75+.4*hash(j+9))); } } return g; };
export class ThornSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [GLASS, AMETHYST, LILAC]); this.f = {uGrow:{value:0}}; this.floor(FISSURES, {extra:this.f});
  this.thorns = this.pieces(thorn(), OBSIDIAN, {capacity:this.tier ? 66 : 40}); this.release = .6;
 }
 begin() { this.stab = 9; this.face = 0; this.burst = 0; }
 frame(raw, me) {
  const {clock:c, time:t, still, thorns, tier} = this, {x, z} = me.pos, y = floorAt(x, z), hold = this.spec.hold, gone = inOut(this.gone); this.stab += raw;
  this.f.uGrow.value = still ? 8 : 9.5*out3(span(c, .1, .95))+1;
  // The crown: three walls of splinters burst up, taller at the back, then sink away.
  if (!still && c < hold+.25) {
   const n = tier ? 30 : 16, camera = Math.atan2(this.fx.camera.position.z-z, this.fx.camera.position.x-x), sink = 1-inOut(span(c, hold-.3, hold+.2));
   for (let j = 0; j < n; j++) {
    const row = j%3, a = j*TAU/n*1.0+hash(j)*.12, away = .5-.5*Math.cos(a-camera), k = back(span(c, .12+row*.17+hash(j+5)*.07, .3+row*.17+hash(j+5)*.07), 1.3)*sink; if (k <= .01) continue;
    const r = 1.75+row*.75+hash(j+2)*.2, tall = lerp(.55, 1.6+row*1.05, away)*(1+.25*hash(j+8))*k, lean = .42+.12*row, px = x+Math.cos(a)*r, pz = z+Math.sin(a)*r;
    if (px*px+pz*pz > 38) continue;
    thorns.put(thorns.aim(px, floorAt(px, pz)-.05, pz, Math.cos(a)*lean, 1, Math.sin(a)*lean, .9+tall*.32, tall, .9+tall*.32, j*1.7), GLASS, .25+1.2*Math.exp(-c*2.4));
   }
  }
  // The armour he wears for the rest of the stance.
  const grow = still ? 1 : back(span(c, .7, 1.05), 1.6)*(1-gone), hit = this.stab < .75 ? Math.min(1, this.stab/.06)*(1-inOut(span(this.stab, .28, .75))) : 0, turn = still ? 0 : t*.35;
  if (grow > .01) for (let ring = 0; ring < 2; ring++) {
   const n = ring ? 13 : 9;
   for (let j = 0; j < n; j++) {
    const a = j*TAU/n+(ring ? -turn : turn), near = Math.max(0, 1-Math.abs(Math.atan2(Math.sin(a-this.face), Math.cos(a-this.face)))/.95)*hit, r = (ring ? 1.62 : 1.18)+near*.12, long = (ring ? 1.15 : .86)*(1+.3*hash(j+ring*20))*grow*(1+near*1.35);
    const b = a+Math.atan2(Math.sin(this.face-a), Math.cos(this.face-a))*near*.75, lift = lerp(ring ? .62 : 1.05, .22, near), px = x+Math.cos(a)*r, pz = z+Math.sin(a)*r;
    thorns.put(thorns.aim(px, floorAt(px, pz)+.02, pz, Math.cos(b), lift, Math.sin(b), .72, long, .72, j*2.1), GLASS, .12+near*1.3+.1*Math.sin(t*4+j));
   }
  }
  // Struck: a row of thorns runs out under the attacker.
  if (this.stab < .8) for (let j = 0; j < 6; j++) {
   const d = 1.9+j*.5; if (d > this.reach) break; const k = back(span(this.stab, .02+j*.03, .1+j*.03), 1.4)*(1-inOut(span(this.stab, .4, .8))), px = this.hx+Math.cos(this.face)*d, pz = this.hz+Math.sin(this.face)*d; if (k <= .01 || px*px+pz*pz > 36) continue;
   for (const s of [-1, 1]) thorns.put(thorns.aim(px-Math.sin(this.face)*s*.2, floorAt(px, pz), pz+Math.cos(this.face)*s*.2, Math.cos(this.face)*.7-Math.sin(this.face)*s*.35, .9, Math.sin(this.face)*.7+Math.cos(this.face)*s*.35, .7, (.6+j*.13)*k, .7, j), GLASS, .8);
  }
  if (!still && this.burst < 3 && c > .14+this.burst*.17) { const r = 1.75+this.burst*.75; this.burst++; this.fx.shake(.35); this.fx.dust(x, z, 8, r, [.2, .15, .3]); this.fx.chips(SPRITE.SHARD, x, y+.3, z, 9, AMETHYST, .16, 3+r); this.fx.light(1, x, y+1, z, AMETHYST, 55, .5); }
 }
 impact(e) {
  const {fx} = this, me = fx.fighters[this.i].pos, dx = e.x-me.x, dz = e.z-me.z, d = Math.hypot(dx, dz) || 1, quick = this.hitAge < .36; this.hitAge = 0; this.u.uHit.value.set(me.x+dx/d, me.z+dz/d, 0, 1); if (quick) return;
  this.stab = 0; this.face = Math.atan2(dz, dx); this.reach = d; this.hx = me.x; this.hz = me.z; const y = me.y+.4;
  fx.chips(SPRITE.SHARD, e.x, y, e.z, 16, LILAC, .24, 6); fx.jet(ENERGY, me.x+dx/d, y, me.z+dz/d, dx/d, dz/d, .4, 60, 13, 3, .4, LILAC, .035); fx.light(0, e.x, y+.8, e.z, LILAC, 45, .3); fx.ring(e.x, e.z, AMETHYST, .3, 2.6, .4, 1);
 }
}

// --- HELL KERBECS · Dark Pull --------------------------------------------------
const BRONZE = [.72, .40, .12], GLOOM = [.38, .12, .72], FLARE = [1, .74, .3];
const MAW = `
uniform vec2 uPit;uniform float uSnap,uGrow;
vec4 lay(vec2 p,float r){
 vec2 q=p-uPit;float d=length(q),ang=atan(q.y,q.x)/TAU,fall=log(d+.35);
 // Rings of teeth slide down into the pit, each ring turned against the last.
 float w=fall*2.6+uTime*(.55+uSnap*1.4),id=floor(w),fw=fract(w),teeth=18.,s=abs(fract(ang*teeth+mod(id,2.)*.5)-.5)*2.;
 float tooth=past((fw-.18-s*.62)*.35),rimT=line((fw-.18-s*.62)*.35,.012),rnd=hash(id*3.1);
 float shade=.35+.65*fw;float n=noise(p*.30).r,n2=noise(p*1.1+rnd).g;vec3 stone=mix(vec3(.016,.010,.026),vec3(.105,.070,.110),shade*n*1.5)*(.55+.9*n2);
 float hot=sstep(5.2,.9,d);vec3 col=mix(uB*(.05+.42*hot*hot)*(.35+fw*fw),stone,tooth)+mix(uB,uA,hot)*rimT*(.18+.95*hot);
 float pit=sstep(1.35,.55,d);col=mix(col,vec3(.004,0.,.012),pit*.92);
 float swirl=noise(vec2(ang*3.,fall*.7+uTime*.7)).r;col+=uB*pow(clamp(swirl,0.,1.),3.)*sstep(3.2,.7,d)*1.5;
 col+=uC*(line(d-1.42,.028)*1.2+line(d-1.56,.01));
 float snap=exp(-uSnap*4.)*step(.001,uSnap);col+=uC*snap*exp(-abs(d-uSnap*9.)*2.4)*2.;
 float k=sstep(uGrow,uGrow-1.2,d+swirl*.6)*mix(1.,.35,sstep(3.4,6.5,d));
 return vec4(col*k,.95*k);
}`;
const FORGED = `vec3 finish(vec3 N,vec3 V,vec3 tint){vec3 R=reflect(-V,N);float nv=clamp(dot(N,V),0.,1.),f=pow(inv(nv),3.);
 vec3 c=tint*(.07+.80*studio(R))+studio(R)*(.12+.4*f)+uB*f*(.35+.4*step(V.y,.4));
 c+=uC*pow(clamp(vE,0.,1.),2.)*(.12+vT.w*1.5)+mix(tint,uC,.5)*vT.w*.8;return c;}`;
// A slice of heavy ring that carries the fangs, 100 degrees wide, hinged on its outer edge.
const gum = () => {
 const n = 9, position = [], edge = [], index = [], sec = [[-.16, 0, .2], [.0, .2, 1], [.2, .16, .2], [.24, -.14, 0], [-.1, -.16, 0]];
 for (let i = 0; i <= n; i++) { const a = (i/n-.5)*1.75, w = .55+.45*Math.sin(i/n*Math.PI); for (const [r, h, e] of sec) { position.push(Math.cos(a)*(1+r*w)-1, h*w, Math.sin(a)*(1+r*w)); edge.push(e); } }
 for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const a = i*5+j, b = i*5+(j+1)%5; index.push(a, a+5, b, b, a+5, b+5); } return shape(position, edge, index);
};
const link = () => { const g = lathe([[.2, 0, 0], [.32, .1, 1], [.44, 0, .2], [.32, -.1, .4]], 6, {closed:true}); g.scale(.72, 1, 1.35); return g; };
export class JawsSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [BRONZE, GLOOM, FLARE]); this.f = {uPit:{value:new T.Vector2()}, uSnap:{value:0}, uGrow:{value:0}}; this.floor(MAW, {extra:this.f});
  this.gums = this.pieces(gum(), FORGED, {capacity:3}); this.fangs = this.pieces(claw(.42, 5, 5, .2), FORGED, {capacity:24}); this.links = this.pieces(link(), FORGED, {capacity:this.tier ? 60 : 30}); this.release = .75;
 }
 begin() { this.snapped = 0; this.pit = null; }
 frame(raw, me, foe) {
  const {clock:c, time:t, still, strike} = this, a0 = me.pos, gone = inOut(this.gone); this.pit ??= {x:foe.pos.x, z:foe.pos.z};
  if (!this.snapped && !still) { this.pit.x = foe.pos.x; this.pit.z = foe.pos.z; } if (still) { this.pit.x = foe.pos.x; this.pit.z = foe.pos.z; }
  const {x, z} = this.pit, y = floorAt(x, z), after = c-strike; this.f.uPit.value.set(x, z); this.f.uGrow.value = still ? 5 : 9*out3(span(c, .05, .8))+.4; this.f.uSnap.value = still ? 0 : Math.max(0, after); this.snapped = !still && after > 0 ? 1 : 0;
  const rise = still ? 1 : back(span(c, .12, .42), 1.3), shut = still ? .3 : after < 0 ? -.18*inOut(span(c, .42, strike-.08)) : 1, burst = still ? 0 : inOut(span(after, .42, .75)), size = 1.75*rise*(1-gone*.9)*(1+burst*.35);
  const rattle = after > 0 && after < .4 ? Math.sin(t*70)*.03*(1-after/.4) : 0, base = Math.atan2(a0.z-z, a0.x-x);
  for (let j = 0; j < 3; j++) {
   const a = base+j*TAU/3+TAU/6, swing = lerp(lerp(1.15, -.42, clamp(shut, -.3, 1)), 1.5, burst)+rattle, px = x+Math.cos(a)*size, pz = z+Math.sin(a)*size;
   // Frame at the hinge: x points outward from the rival, y up; swinging tips the fangs in.
   m0.compose(v.set(px, floorAt(px, pz)+.06, pz), new T.Quaternion().setFromEuler(new T.Euler(0, -a, 0)), new T.Vector3(1, 1, 1)).multiply(m1.makeRotationZ(-swing));
   const heat = still ? .25 : .18+1.6*Math.exp(-Math.abs(after)*5)*(after > -.1 ? 1 : 0);
   this.gums.put(this.gums.at(0, 0, 0, 0, 0, 0, size, size*.95, size, m0), BRONZE, heat*.6);
   for (let f = 0; f < 7; f++) { const b = (f/6-.5)*1.5, big = f%2 === 0 ? 1 : .62, r = size; this.fangs.put(this.fangs.at(Math.cos(b)*r-r, .1*size, Math.sin(b)*r, 0, Math.PI-b, 0, .92*size*big, 1.02*size*big*(1-.1*Math.abs(f-3)), .92*size*big, m0), f%2 ? FLARE : [.92, .72, .46], heat); }
   // Chains: from the blade out to each hinge, slack first, then hauled tight.
   const n = this.tier ? 18 : 10, sx = a0.x+Math.cos(a+Math.PI)*.4, sz = a0.z+Math.sin(a+Math.PI)*.4, sy = a0.y+.45, ex = px, ey = floorAt(px, pz)+.25, ez = pz, throwK = still ? 1 : out3(span(c, .22, .52)), taut = still ? .4 : after > 0 ? .06 : .75*(1-span(c, .4, strike)*.5);
   const side = (j-1)*.8*taut, dx = ex-sx, dz = ez-sz, L = Math.hypot(dx, dz) || 1, pt = u => v.set(sx+dx*u-dz/L*side*Math.sin(u*Math.PI), sy+(ey-sy)*u+(after > 0 ? 0 : 1.5*Math.sin(u*Math.PI)*taut), sz+dz*u+dx/L*side*Math.sin(u*Math.PI));
   for (let k = 0; k < n; k++) {
    const u = (k+.5)/n*throwK, fall = clamp(burst*1.6-(k%5)*.12, 0, 1); if (fall >= 1) continue; pt(u); const qx = v.x, qy = v.y, qz = v.z; pt(u+.02); const s = Math.min(.62, L/n*1.25)*(1-fall)*(1-gone);
    m1.lookAt(v, new T.Vector3(qx, qy, qz), new T.Vector3(0, 1, 0)); m1.setPosition(qx, qy-fall*.6, qz); m1.multiply(new T.Matrix4().makeRotationZ(k%2 ? Math.PI/2 : 0)); m1.scale(new T.Vector3(s, s, s)); this.links.put(m1, BRONZE, .1+.9*Math.max(0, Math.sin(k*.7+t*14))**6*(after > 0 ? 1 : .35));
   }
  }
  if (!still && c > .12 && !this.roared) { this.roared = 1; this.fx.dust(x, z, 12, 1.8, [.32, .24, .4]); this.fx.shake(.25); } if (c < .1) this.roared = 0;
 }
 impact(e) {
  const {fx} = this, y = floorAt(e.x, e.z)+.5; this.hitAge = 0; const rgb = e.blocked ? [.5, .85, 1] : FLARE;
  fx.shake(e.blocked ? .3 : .75); fx.chips(e.blocked ? SPRITE.HEXCHIP : SPRITE.SHARD, e.x, y, e.z, 16, rgb, .2, 6); fx.spray(EMBER, e.x, y+.4, e.z, 120, 9, 6, .7, rgb, .035); fx.ring(e.x, e.z, BRONZE, .5, 4.4, .55, 1.2); fx.ring(e.x, e.z, GLOOM, .3, 5.6, .75, 1, .08); fx.light(0, e.x, y+1, e.z, rgb, 60, .4);
  if (!e.blocked) fx.crack(e.x, e.z, FLARE, 2.2, 1.2);
 }
}

// --- DIABLO NEMESIS · Zero-G Void ------------------------------------------------
const SLATE = [.34, .33, .45], UMBRA = [.42, .16, .9], GLEAM = [.86, .72, 1];
const SPACETIME = `
uniform vec2 uPit;uniform float uMass,uWave;
vec4 lay(vec2 p,float r){
 vec2 q=p-uPit;float d=length(q);
 // A ruled sheet dragged down a hole: lines bunch up and bend around the mass.
 vec2 w=p-q*uMass*1.25/(d*d+.55);w=turn(w-uPit,uMass*1.5/(1.+d*d))+uPit;
 float ripple=uWave>0.?sin((d-uWave*8.)*4.5)*exp(-abs(d-uWave*8.)*1.6)*exp(-uWave*2.):0.;w+=normalize(q+vec2(.0001))*ripple*.35;
 vec2 g=abs(fract(w*1.25)-.5),f=fwidth(w*1.25)+1e-4;float thin=max(inv(abs(.5-g.x)/f.x/1.3),inv(abs(.5-g.y)/f.y/1.3));
 vec2 G=abs(fract(w*.25+.5)-.5),F=fwidth(w*.25)+1e-4;float bold=max(inv(abs(.5-G.x)/F.x/2.2),inv(abs(.5-G.y)/F.y/2.2));
 float node=sstep(.16,.02,length(.5-g)),deep=sstep(2.6,.4,d)*uMass;
 float star=step(.985,hash2(floor(p*9.)))*(.5+.5*sin(uTime*3.+p.x*20.));
 vec3 col=mix(vec3(.016,.014,.035),vec3(.045,.03,.095),noise(p*.16+uTime*.01).r)+vec3(.8,.8,1.)*star*.5;
 col+=mix(uB,uC,sstep(3.5,.8,d))*(thin*(.32+.9*exp(-d*.75))+bold*.5+node*.5*exp(-d*.4));
 col*=1.-deep*.75;col+=uC*uMass*exp(-abs(d-.95)*9.)*1.1;
 float front=uWave>0.?exp(-abs(d-uWave*8.)*2.2)*exp(-uWave*1.6):0.;col+=uC*front*1.8;
 float k=sstep(0.,1.,uAge*7.-d*.75);
 return vec4(col*k,.95*k);
}`;
const HOLE = `
uniform float uSize,uCrush;
vec4 draw(vec2 p){
 float r=length(p),ang=atan(p.y,p.x);vec3 col=vec3(0.);float a=0.;
 vec2 t=turn(p,-.30);
 // Far side of the disc, bent up and over the shadow by gravity.
 float sh=.245,arc=length(vec2(t.x,t.y*(t.y>0.?.92:1.25)));
 float n=noise(vec2(ang*.48+uTime*.10,arc*1.7-uTime*.12)).r,n2=noise(vec2(ang*.95-uTime*.3,arc*3.5)).g;
 float boost=1.+.42*(-t.x/(r+.05));
 float halo=sstep(sh*1.02,sh*1.16,arc)*exp(-(arc-sh)*11.)*(.35+1.5*n*n+.4*n2)*boost;
 float photon=exp(-abs(r-sh*1.08)*70.)*1.6;
 // Near side: a thin bright plate crossing in front.
 vec2 e=vec2(t.x,t.y/.17);float er=length(e),ea=atan(e.y,e.x)/TAU;
 float band=sstep(.30,.36,er)*sstep(.98,.42,er),flow=noise(vec2(ea*3.-uTime*.55/(er+.3),er*1.3)).r,wisps=noise(vec2(ea*6.-uTime*.9/(er+.3),er*4.)).b;
 float plate=band*(.25+1.6*flow*flow+.6*wisps)*boost*mix(.0,1.,max(step(t.y,.0),sstep(sh,sh*1.08,r)));
 vec3 warm=mix(uB,uC,clamp(plate+halo*.8,0.,1.));
 float shadow=sstep(sh*1.05,sh*.98,r);
 col=warm*halo*1.7+uC*photon+vec3(1.,.95,1.)*halo*halo*.5;col*=1.-shadow;
 col+=mix(uB*1.4,vec3(1.,.93,.98),sstep(.75,.35,er)*clamp(plate,0.,1.))*plate*1.9;
 float dark=max(shadow,sstep(.62,.18,r)*.72);a=max(dark,clamp(plate*1.4+halo+photon*.6,0.,.96));
 float edge=sstep(1.,.8,r);return vec4(col*edge,a*edge)*uSize;
}`;
const ROCK = `vec3 finish(vec3 N,vec3 V,vec3 tint){float nv=clamp(dot(N,V),0.,1.),f=pow(inv(nv),2.5);vec3 L=normalize(vec3(uAt.x-vW.x,2.2,uAt.z-vW.z)+vec3(.001));
 float k=clamp(dot(N,normalize(vec3(.3,.8,.4))),0.,1.);vec3 toHole=normalize(vec3(uFoe.x,uFoe.y+2.,uFoe.z)-vW+vec3(.001));
 return tint*(.10+.55*k)+uC*pow(clamp(dot(N,toHole),0.,1.),2.)*.8+uB*f*.9+uC*vT.w*(.4+f);}`;
const rock = () => { const g = lathe([[0, .9, 0], [.62, .55, .3], [1, .05, 1], [.7, -.5, .3], [0, -.8, 0]], 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.round((Math.atan2(p.getZ(i), p.getX(i))+4)*3)+Math.round(p.getY(i)*7)*3; p.setXYZ(i, p.getX(i)*(.75+.5*hash(k)), p.getY(i)*(.8+.4*hash(k+3)), p.getZ(i)*(.75+.5*hash(k+6))); } return g; };
export class VoidSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [SLATE, UMBRA, GLEAM]); this.f = {uPit:{value:new T.Vector2()}, uMass:{value:0}, uWave:{value:0}}; this.floor(SPACETIME, {extra:this.f});
  this.h = {uSize:{value:1}, uCrush:{value:0}}; this.hole = this.card(HOLE, {order:19, extra:this.h}); this.rocks = this.pieces(rock(), ROCK, {capacity:this.tier ? 46 : 24}); this.release = .8;
 }
 begin() { this.pit = null; this.fell = 0; }
 frame(raw, me, foe) {
  const {clock:c, time:t, still, strike} = this, cam = this.fx.camera, after = still ? -1 : c-strike; this.pit ??= {x:0, z:0}; if (after < 0) { this.pit.x = foe.pos.x; this.pit.z = foe.pos.z; }
  const {x, z} = this.pit, y = floorAt(x, z), open = still ? .85 : out3(span(c, .1, .75)), crush = still ? 0 : inOut(span(c, strike-.14, strike+.02)), mass = open*(1-crush);
  this.f.uPit.value.set(x, z); this.f.uMass.value = mass; this.f.uWave.value = Math.max(0, after);
  const s = 3.1*open*(1-crush)*(still ? .62 : 1), h = y+2.35; this.hole.visible = s > .02; this.h.uSize.value = 1; m0.copy(cam.matrixWorld).setPosition(x, h, z); this.hole.matrix.copy(m0).scale(v.set(s*(1+crush*1.5), s*(1-crush*.7), 1)); this.hole.matrixWorld.copy(this.hole.matrix);
  // Rubble lifts off, spirals in, and is thrown out when the hole collapses.
  const n = this.rocks.capacity;
  for (let j = 0; j < n; j++) {
   const r0 = 1.5+hash(j)*3.1, a0 = hash(j+30)*TAU, rate = 2.3/r0**1.2, up = hash(j+60); let r, a, py, size = .11+.24*hash(j+90)**2;
   if (still) { r = r0; a = a0; py = y+.5+up*2; }
   else if (after < 0) { const u = c+.1; r = Math.max(.35, r0*(1-.16*u*u)); a = a0+u*rate*(1.1+u*.7); py = lerp(floorAt(x+Math.cos(a)*r, z+Math.sin(a)*r)-.15, y+.5+up*2.9, out3(span(c, .15+up*.3, 1))); }
   else { const u = Math.min(after, .8), k = 1-(1-u/.8)**2; r = r0*.7+k*(2.2+3*hash(j+7)); a = a0+(strike+.1)*rate*(1.1+strike*.7); py = Math.max(0, lerp(y+.5+up*2.9, y+.3+up*2, k)+u*2.2-u*u*6.2); size *= 1-inOut(span(after, .5, .8)); }
   const px = x+Math.cos(a)*r, pz = z+Math.sin(a)*r; if (size < .01) continue;
   this.rocks.put(this.rocks.at(px, Math.max(floorAt(px, pz)-.1, py), pz, t*(1+hash(j))+j, t*.8+j*2, j, size, size*.8, size), SLATE, .05+.5*crush);
  }
 }
 impact(e) {
  const {fx} = this, y = floorAt(e.x, e.z)+.5; this.hitAge = 0; const rgb = e.blocked ? [.5, .85, 1] : GLEAM;
  fx.shake(e.blocked ? .35 : .85); fx.sprite(SPRITE.STAR, e.x, y+1.7, e.z, GLEAM, 2.6, .3, .16, 1); fx.ring(e.x, e.z, GLEAM, .2, 6.2, .7, 1.4); fx.ring(e.x, e.z, UMBRA, .2, 4.6, .8, 1.2, .1); fx.spray(ENERGY, e.x, y+.6, e.z, 130, 15, 4, .6, rgb, .035); fx.light(0, e.x, y+1.2, e.z, rgb, 65, .4);
  if (e.blocked) fx.chips(SPRITE.HEXCHIP, e.x, y, e.z, 12, rgb, .18, 5);
 }
}
