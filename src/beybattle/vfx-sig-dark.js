// The three mythical moves. HELL KERBECS: chains to the rival, and three jaws round it that bite in turn.
// DIABLO NEMESIS: weight is switched off and three boulders fall into their own shadows. OBSIDIAN FANG:
// a coat of black glass thorns that grows with every hit, then flies out all at once.
import * as T from 'three';
import {Signature, TAU, clamp, lerp, hash, out3, inOut, back, span, lathe, claw, shape, lay} from './vfx-sig-kit.js';
import {SPRITE} from './vfx-shaders.js';
import {ENERGY, EMBER} from './vfx-particles.js';
import {surfaceY} from './surface.js';
import {closing, ROCK_R, ROCK_FALL} from './signature-rules.js';
import {MOVES} from './roster.js';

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
 begin() { this.stab = this.out = 9; this.face = 0; this.burst = 0; this.level = this.shot = 0; }
 frame(raw, me, foe) {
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
  // The armour he wears: short to begin with, longer and hotter with every hit he takes.
  const level = me.blade.count/MOVES.thorns.times; this.level = still ? level : lerp(this.level ?? 0, level, 1-Math.exp(-raw*9)); const shut = closing(me.blade), near0 = shut !== null && !still ? .5+.5*Math.sin(t*30) : 0;
  const grow = still ? 1 : back(span(c, .7, 1.05), 1.6)*(this.on ? 1 : 0), hit = this.stab < .75 ? Math.min(1, this.stab/.06)*(1-inOut(span(this.stab, .28, .75))) : 0, turn = still ? 0 : t*.35;
  if (grow > .01) for (let ring = 0; ring < 2; ring++) {
   const n = ring ? 13 : 9;
   for (let j = 0; j < n; j++) {
    const a = j*TAU/n+(ring ? -turn : turn), near = Math.max(0, 1-Math.abs(Math.atan2(Math.sin(a-this.face), Math.cos(a-this.face)))/.95)*hit, r = (ring ? 1.62 : 1.18)+near*.12, long = (ring ? 1.15 : .86)*(.5+.85*this.level)*(1+.3*hash(j+ring*20))*grow*(1+near*1.35);
    const b = a+Math.atan2(Math.sin(this.face-a), Math.cos(this.face-a))*near*.75, lift = lerp(ring ? .62 : 1.05, .22, near), px = x+Math.cos(a)*r, pz = z+Math.sin(a)*r;
    const wide = .62+.3*this.level; thorns.put(thorns.aim(px, floorAt(px, pz)+.02, pz, Math.cos(b), lift, Math.sin(b), wide, long, wide, j*2.1), GLASS, .06+near*1.3+.1*Math.sin(t*4+j)+.55*this.level+near0*.9);
   }
  }
  // Just before: splinters close on the rival from all sides.
  if (shut !== null) for (let j = 0; j < 8; j++) { const a = j*TAU/8+(still ? 0 : shut*.8), d = still ? 1.9 : lerp(3.6, 1.55, shut), px = foe.pos.x+Math.cos(a)*d, pz = foe.pos.z+Math.sin(a)*d; thorns.put(thorns.aim(px, floorAt(px, pz)+.3, pz, -Math.cos(a), .05, -Math.sin(a), .8, .95, .8, j), GLASS, .5+.9*shut); }
  // Time up: the whole coat flies out, more of it and further the more he was hit.
  this.out += raw;
  if (this.out < .5) { const n = Math.round((tier ? 14 : 8)+this.shot*(tier ? 4 : 2)); for (let j = 0; j < n; j++) { const a = j*TAU/n+hash(j)*.2, u = this.out/.5, d = 1.3+out3(u)*(2.6+this.shot*.55), px = this.hx+Math.cos(a)*d, pz = this.hz+Math.sin(a)*d, s = (1.1+.16*this.shot)*(1-u*u); if (px*px+pz*pz < 40) thorns.put(thorns.aim(px, floorAt(px, pz)+.45+Math.sin(u*Math.PI)*.5, pz, Math.cos(a), .5-u*.9, Math.sin(a), .7, s, .7, j*2), GLASS, 1.4*(1-u)+.3); } }
  // The rival is hit: a row of thorns runs out under it.
  if (this.stab < .8) for (let j = 0; j < 6; j++) {
   const d = 1.9+j*.5; if (d > this.reach) break; const k = back(span(this.stab, .02+j*.03, .1+j*.03), 1.4)*(1-inOut(span(this.stab, .4, .8))), px = this.hx+Math.cos(this.face)*d, pz = this.hz+Math.sin(this.face)*d; if (k <= .01 || px*px+pz*pz > 36) continue;
   for (const s of [-1, 1]) thorns.put(thorns.aim(px-Math.sin(this.face)*s*.2, floorAt(px, pz), pz+Math.cos(this.face)*s*.2, Math.cos(this.face)*.7-Math.sin(this.face)*s*.35, .9, Math.sin(this.face)*.7+Math.cos(this.face)*s*.35, .7, (.6+j*.13)*k, .7, j), GLASS, .8);
  }
  if (!still && this.burst < 3 && c > .14+this.burst*.17) { const r = 1.75+this.burst*.75; this.burst++; this.fx.shake(.35); this.fx.dust(x, z, 8, r, [.2, .15, .3]); this.fx.chips(SPRITE.SHARD, x, y+.3, z, 9, AMETHYST, .16, 3+r); this.fx.light(1, x, y+1, z, AMETHYST, 55, .5); }
 }
 note(e) {
  const {fx} = this, {x, z} = fx.fighters[this.i].pos, y = floorAt(x, z)+.4;
  if (e.type === 'thorn') { const n = fx.facing(this.i); this.stab = 0; this.face = Math.atan2(n.z, n.x); this.reach = 0; this.hitAge = 0; this.u.uHit.value.set(x+n.x, z+n.z, 0, 1); fx.chips(SPRITE.SHARD, x+n.x, y, z+n.z, 9, LILAC, .2, 4); fx.ring(x, z, AMETHYST, .8, 1.9+e.n*.2, .4, 1); fx.light(1, x, y+.7, z, AMETHYST, 16+e.n*8, .4); }
  if (e.type === 'thorns-out') { this.out = 0; this.shot = e.n; this.hx = x; this.hz = z; fx.shake(.4+e.n*.12); fx.ring(x, z, LILAC, .6, 4+e.n*.5, .5, 1.3); fx.ring(x, z, AMETHYST, .4, 3+e.n*.4, .7, 1, .08); fx.chips(SPRITE.SHARD, x, y, z, 14+e.n*4, LILAC, .24, 7); fx.light(1, x, y+1, z, LILAC, 40+e.n*10, .4); }
 }
 impact(e) {
  const {fx} = this, me = fx.fighters[this.i].pos, dx = e.x-me.x, dz = e.z-me.z, d = Math.hypot(dx, dz) || 1; this.hitAge = 0; this.u.uHit.value.set(e.x, e.z, 0, 1);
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
const SHUT = .72, qa = new T.Quaternion(), ea = new T.Euler(), va = new T.Vector3(), m2 = new T.Matrix4(), up = new T.Vector3(0, 1, 0);   // SHUT: when the chains go tight, in cut-in seconds
export class JawsSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [BRONZE, GLOOM, FLARE]); this.f = {uPit:{value:new T.Vector2()}, uSnap:{value:0}, uGrow:{value:0}}; this.floor(MAW, {extra:this.f});
  this.strike = SHUT; this.gums = this.pieces(gum(), FORGED, {capacity:3}); this.fangs = this.pieces(claw(.42, 5, 5, .2), FORGED, {capacity:24}); this.links = this.pieces(link(), FORGED, {capacity:this.tier ? 60 : 30}); this.release = .75;
 }
 begin() { this.broke = false; this.pit = null; this.done = 0; this.bites = [9, 9, 9]; this.f.uSnap.value = 0; }
 note(e) { if (e.type !== 'snap') return; const {fx} = this, a = fx.fighters[this.i].pos, b = fx.fighters[1-this.i].pos; this.broke = true; for (const u of [.3, .5, .7]) fx.chips(SPRITE.SHARD, lerp(a.x, b.x, u), a.y+.4, lerp(a.z, b.z, u), 9, FLARE, .22, 5); fx.shake(.5); fx.ring(b.x, b.z, FLARE, .4, 3, .45, 1.2); }
 frame(raw, me, foe) {
  const {clock:c, time:t, still} = this, a0 = me.pos, gone = inOut(this.gone), n0 = me.blade.count; this.pit ??= {x:foe.pos.x, z:foe.pos.z};
  if (this.on) { this.pit.x = foe.pos.x; this.pit.z = foe.pos.z; } while (this.done < n0) this.bites[this.done++] = 0;
  const {x, z} = this.pit, y = floorAt(x, z), open = still ? 1 : back(span(c, .12, .42), 1.3); this.f.uPit.value.set(x, z); this.f.uGrow.value = still ? 5 : 9*out3(span(c, .05, .8))+.4; this.f.uSnap.value = still || !this.done ? 0 : this.bites[this.done-1]+.01;
  const size = 1.75*open*(1-gone*.9)*(1+gone*.35), base = Math.atan2(a0.z-z, a0.x-x), taut = still ? .1 : .75*(1-span(c, .4, SHUT)), throwK = still ? 1 : out3(span(c, .22, .52));
  for (let j = 0; j < 3; j++) {
   if (!still) this.bites[j] += raw;
   // Each head waits, rears back when it is next, slams shut, then stays clamped.
   const since = this.bites[j], bit = n0 > j, next = this.on && j === n0 && c > SHUT, rear = next ? inOut(span(1-me.blade.beat/.85, .25, .9)) : 0, slam = still ? 1 : span(since, 0, .06), shut = bit ? lerp(lerp(-.35, 1, slam), .62, inOut(span(since, .25, .5))) : -.35*rear;
   const rattle = bit && since < .35 ? Math.sin(t*70)*.04*(1-since/.35) : next ? Math.sin(t*46)*.025*rear : 0, a = base+(j-1)*TAU/3+Math.PI, swing = lerp(lerp(1.15, -.42, shut), 1.5, gone)+rattle, px = x+Math.cos(a)*size, pz = z+Math.sin(a)*size, py = floorAt(px, pz);
   // Frame at the hinge: x points outward from the rival, y up; swinging tips the fangs in.
   m0.compose(v.set(px, py+.06, pz), qa.setFromEuler(ea.set(0, -a, 0)), va.setScalar(1)).multiply(m1.makeRotationZ(-swing));
   const heat = (still ? .25 : .14)+(bit ? 1.6*Math.exp(-since*5) : 0)+rear*1.1, sleep = bit ? .55 : 1;
   this.gums.put(this.gums.at(0, 0, 0, 0, 0, 0, size, size*.95, size, m0), BRONZE, heat*.6);
   for (let f = 0; f < 7; f++) { const b = (f/6-.5)*1.5, big = f%2 === 0 ? 1 : .62, r = size; this.fangs.put(this.fangs.at(Math.cos(b)*r-r, .1*size, Math.sin(b)*r, 0, Math.PI-b, 0, .92*size*big, 1.02*size*big*(1-.1*Math.abs(f-3)), .92*size*big, m0), f%2 ? FLARE : [.92*sleep, .72*sleep, .46*sleep], heat); }
   // Chains: from the blade out to each hinge, slack first, then hauled tight. A dash bursts them.
   const n = this.tier ? 18 : 10, sx = a0.x+Math.cos(a+Math.PI)*.4, sz = a0.z+Math.sin(a+Math.PI)*.4, sy = a0.y+.45, ey = py+.25, side = (j-1)*.8*taut, dx = px-sx, dz = pz-sz, L = Math.hypot(dx, dz) || 1, pt = u => v.set(sx+dx*u-dz/L*side*Math.sin(u*Math.PI), sy+(ey-sy)*u+1.5*Math.sin(u*Math.PI)*taut, sz+dz*u+dx/L*side*Math.sin(u*Math.PI));
   for (let k = 0; k < n; k++) {
    const u = (k+.5)/n*throwK, off = this.off, loose = this.broke ? 1 : .35, fall = clamp(gone*1.6-(k%5)*.12, 0, 1); if (fall >= 1) continue; pt(u); const qx = v.x+(this.on ? 0 : (hash(k+j*20)-.5)*off*7*loose), qy = v.y+(this.on ? 0 : off*(2+3*hash(k+7))*loose-off*off*8), qz = v.z+(this.on ? 0 : (hash(k+j*20+9)-.5)*off*7*loose); pt(u+.02); const s = Math.min(.62, L/n*1.25)*(1-fall);
    m1.lookAt(v, va.set(qx, qy, qz), up); m1.setPosition(qx, qy, qz); m1.multiply(m2.makeRotationZ(k%2 ? Math.PI/2 : 0)); m1.scale(va.setScalar(s)); this.links.put(m1, BRONZE, .1+.9*Math.max(0, Math.sin(k*.7+t*14))**6*(c > SHUT ? 1 : .35));
   }
  }
  if (!still && c > .12 && !this.roared) { this.roared = 1; this.fx.dust(x, z, 12, 1.8, [.32, .24, .4]); this.fx.shake(.25); } if (c < .1) this.roared = 0;
 }
 impact(e) {
  const {fx} = this, y = floorAt(e.x, e.z)+.5; this.hitAge = 0; const rgb = e.blocked ? [.5, .85, 1] : FLARE;
  fx.shake(e.blocked ? .25 : .5); fx.chips(e.blocked ? SPRITE.HEXCHIP : SPRITE.SHARD, e.x, y, e.z, 16, rgb, .2, 6); fx.spray(EMBER, e.x, y+.4, e.z, 120, 9, 6, .7, rgb, .035); fx.ring(e.x, e.z, BRONZE, .5, 2.6, .4, .8); fx.light(0, e.x, y+1, e.z, rgb, 60, .4);
  if (!e.blocked) fx.crack(e.x, e.z, FLARE, 2.2, 1.2);
 }
}

// --- DIABLO NEMESIS · Zero-G Void ------------------------------------------------
const SLATE = [.34, .33, .45], UMBRA = [.42, .16, .9], GLEAM = [.86, .72, 1];
const LIFTED = `
uniform float uLift;uniform vec4 uRock[3];
vec4 lay(vec2 p,float r){
 // A ruled sheet with the weight taken off it: it swells and its lines drift apart.
 vec2 w=p+uLift*.16*vec2(sin(p.y*1.7+uTime*1.3),cos(p.x*1.5-uTime*1.1));vec3 mark=vec3(0.);float shade=0.;
 for(int j=0;j<3;j++){vec4 o=uRock[j];if(o.w<-1.5)continue;vec2 q=p-o.xy;float d=length(q);
  if(o.w<0.){ // still falling: the shadow is where it will land, the ring closing on it is the time left
   float k=o.z,R=${ROCK_R.toFixed(2)};shade=max(shade,sstep(R,R*.55,d)*(.55+.45*k));w-=q*.30*exp(-d*d*.5)*(1.-k);
   mark+=mix(vec3(.62,.42,1.),vec3(1.,.30,.10),sstep(.25,.75,k))*(line(d-R,.055)*1.1+line(d-R-(1.-k)*2.2,.035+.03*k)*.95+exp(-abs(d-R)*7.)*.25);
  }else{float f=abs(d-o.w*8.);w+=normalize(q+vec2(.0001))*sin((d-o.w*8.)*4.5)*exp(-f*1.6-o.w*2.)*.35;mark+=uC*exp(-f*2.8-o.w*2.4)*.9;}}
 vec2 g=abs(fract(w*1.25)-.5),f=fwidth(w*1.25)+1e-4;float thin=max(inv(abs(.5-g.x)/f.x/1.3),inv(abs(.5-g.y)/f.y/1.3));
 vec2 G=abs(fract(w*.25+.5)-.5),F=fwidth(w*.25)+1e-4;float bold=max(inv(abs(.5-G.x)/F.x/2.2),inv(abs(.5-G.y)/F.y/2.2));
 float node=sstep(.16,.02,length(.5-g)),star=step(.985,hash2(floor(p*9.)))*(.5+.5*sin(uTime*3.+p.x*20.)),up=abs(fract(r*.42-uTime*.4)-.5);
 vec3 col=mix(vec3(.016,.014,.035),vec3(.045,.03,.095),noise(p*.16+uTime*.01).r)+vec3(.8,.8,1.)*star*.5;
 col+=mix(uB,uC,.35)*(thin*(.30+.18*uLift)+bold*.5+node*.35)+uB*uLift*sstep(.46,.5,up)*.35;
 col=col*(1.-shade*.92)+mark;float k=sstep(0.,1.,uAge*7.-length(p-uAt.xz)*.75);
 return vec4(col*k,.95*k);
}`;
const ROCK = `vec3 finish(vec3 N,vec3 V,vec3 tint){float nv=clamp(dot(N,V),0.,1.),f=pow(inv(nv),2.5);vec3 L=normalize(vec3(uAt.x-vW.x,2.2,uAt.z-vW.z)+vec3(.001));
 float k=clamp(dot(N,normalize(vec3(.3,.8,.4))),0.,1.);vec3 below=normalize(vec3(uFoe.x,uFoe.y-.4,uFoe.z)-vW+vec3(.001));
 return tint*(.05+.26*k)+uB*pow(clamp(dot(N,below),0.,1.),2.)*.35+uB*f*.8+mix(uB,vec3(1.,.45,.2),.5)*vT.w*(.12+f*.8);}`;
const rock = () => { const g = lathe([[0, .9, 0], [.62, .55, .3], [1, .05, 1], [.7, -.5, .3], [0, -.8, 0]], 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.round((Math.atan2(p.getZ(i), p.getX(i))+4)*3)+Math.round(p.getY(i)*7)*3; p.setXYZ(i, p.getX(i)*(.75+.5*hash(k)), p.getY(i)*(.8+.4*hash(k+3)), p.getZ(i)*(.75+.5*hash(k+6))); } return g; };
export class VoidSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [SLATE, UMBRA, GLEAM]); this.f = {uLift:{value:0}, uRock:{value:[0, 1, 2].map(() => new T.Vector4(0, 0, 0, -2))}}; this.floor(LIFTED, {extra:this.f});
  this.rocks = this.pieces(rock(), ROCK, {capacity:this.tier ? 64 : 34}); this.release = .8; this.landed = [];
 }
 begin() { this.landed = [9, 9, 9]; }
 frame(raw, me, foe) {
  const {clock:c, time:t, still, tier} = this, b = me.blade, lift = still ? 1 : out3(span(c, .06, .6))*(1-inOut(this.gone)); this.f.uLift.value = lift;
  // Everything loose floats up and hangs there: nothing here has any weight.
  const loose = tier ? 28 : 13;
  for (let j = 1; j <= loose; j++) {
   const r0 = 1.2+hash(j)*4.4, a0 = hash(j+30)*TAU+t*.05*(j%2 ? 1 : -1), high = hash(j+60), size = (.09+.2*hash(j+90)**2)*lift, X = Math.cos(a0)*r0, Z = Math.sin(a0)*r0; if (size < .01) continue;
   const rise = still ? 1 : out3(span(c, .05+high*.22, .8)); this.rocks.put(this.rocks.at(X, lerp(floorAt(X, Z)-.2, floorAt(X, Z)+.7+high*2.4+Math.sin(t*1.6+j)*.12, rise), Z, t*(.3+hash(j)*.5)+j, t*.3+j*2, j, size, size*.8, size), SLATE, .05);
  }
  // Three boulders wait overhead. Each picks its spot, shows its shadow, and falls into it.
  for (let j = 0; j < 3; j++) {
   const o = b.rocks[j], u = this.f.uRock.value[j]; let px, py, pz, s = .92, glow = .1;
   if (!o) { u.set(0, 0, 0, -2); if (!this.on) continue; const a = j*TAU/3+t*.5, wait = still ? 1 : back(span(c, .45+j*.12, .9+j*.12), 1.3); px = me.pos.x+Math.cos(a)*1.9; pz = me.pos.z+Math.sin(a)*1.9; py = 2.7; s *= wait*.72; if (s < .02) continue; }
   else if (o.t > 0) { const k = clamp(1-o.t/ROCK_FALL, 0, 1); u.set(o.x, o.z, k, -1); px = o.x; pz = o.z; py = lerp(4.6, floorAt(o.x, o.z)+.5, still ? .55 : k**2.2); glow = .15+.9*k; s = .84; }
   else {
    if (!still) this.landed[j] = this.landed[j] > 8 ? 0 : this.landed[j]+raw; const after = still ? 9 : this.landed[j]; u.set(o.x, o.z, 1, after > 1.4 ? -2 : after); if (after > .8) continue;
    for (let n = 0; n < (tier ? 9 : 5); n++) { const a = hash(n+j*9)*TAU, v0 = 1.2+3*hash(n+3), size = (.2+.22*hash(n+5))*(1-inOut(span(after, .5, .8))), d = .4+out3(after/.8)*v0*1.2, x = o.x+Math.cos(a)*d, z = o.z+Math.sin(a)*d; if (x*x+z*z > 36 || size < .01) continue; this.rocks.put(this.rocks.at(x, Math.max(floorAt(x, z)+.06, floorAt(o.x, o.z)+.4+after*(2.5+3*hash(n))-after*after*9), z, after*8+n, n*2, n, size, size*.8, size), SLATE, .5*Math.exp(-after*4)); }
    continue;
   }
   this.rocks.put(this.rocks.at(px, py, pz, t*.9+j, t*.6+j*2, .4, s, s, s), SLATE, glow);
   for (let n = 0; n < (tier ? 4 : 1); n++) { const a = n*TAU/4+t*1.4, e = (tier ? 1.15 : 1.05)*s; this.rocks.put(this.rocks.at(px+Math.cos(a)*e, py+Math.sin(a*2+j)*.35, pz+Math.sin(a)*e, t+n, t*.8+n, n, .24*s, .2*s, .24*s), SLATE, glow*.7); }
  }
 }
 // A boulder lands with or without the rival under it.
 land(x, z, k) { const {fx} = this; fx.shake(.45*k); fx.dust(x, z, 11, 1.3, [.3, .28, .42]); fx.ring(x, z, GLEAM, .3, 3, .45, .7*k); fx.crack(x, z, UMBRA, 1.9, 1.1); fx.light(0, x, floorAt(x, z)+1, z, GLEAM, 30*k, .3); }
 note(e) { if (e.type === 'rock-miss') this.land(e.x, e.z, .8); }
 impact(e) {
  const {fx} = this, y = floorAt(e.x, e.z)+.5; this.hitAge = 0; const rgb = e.blocked ? [.5, .85, 1] : GLEAM;
  this.land(e.x, e.z, 1); fx.ring(e.x, e.z, UMBRA, .2, 4.6, .8, 1.2, .1); fx.spray(ENERGY, e.x, y, e.z, 110, 13, 6, .6, rgb, .035); fx.light(0, e.x, y+1.2, e.z, rgb, 65, .4);
  if (e.blocked) fx.chips(SPRITE.HEXCHIP, e.x, y, e.z, 12, rgb, .18, 5);
 }
}
