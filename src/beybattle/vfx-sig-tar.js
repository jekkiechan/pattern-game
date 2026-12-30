// THE TAR · Roadblock. The dish turns to road and eight barriers drop round the blade, then close up into a wall
// nothing gets through. A lamp on each goes out as the time runs down; when the last one dies the wall splits
// open, and the cracks burn orange until somebody hits them.
import {Signature, TAU, clamp, lerp, hash, out3, inOut, back, span, lathe, shape} from './vfx-sig-kit.js';
import {SPRITE} from './vfx-shaders.js';
import {STEEL, EMBER} from './vfx-particles.js';
import {surfaceY} from './surface.js';
import {CRACKED, solid} from './signature-rules.js';
import {SPECIALS} from './roster.js';

const floorAt = (x, z) => surfaceY(Math.min(6, Math.hypot(x, z)));
const ASPHALT = [.075, .08, .092], LIME = [.62, 1, .05], PAINT = [.9, 1, .72], FIRE = [1, .42, .1], WALLS = 8, NEAR = 1.0, WIDE = 2.35;
const drop = j => .28+j*.055;   // when barrier j lands, in cut-in seconds
const ROAD = `
uniform float uLeft,uOpen;
vec4 lay(vec2 p,float r){
 vec2 q=p-uAt.xz;float d=length(q),front=uAge*9.-.8,reach=sstep(front,front-1.4,d),a=atan(p.y,p.x)/TAU,b=atan(q.y,q.x)/TAU+.25;
 vec3 lamp=mix(uB,vec3(1.,.42,.1),uOpen);
 float stones=noise(p*1.9).b*.6+noise(p*.45).r*.5;vec3 col=mix(vec3(.012,.013,.016),vec3(.075,.08,.09),stones*stones);
 // One ring road round the bowl, its centre line running, and a striped kerb outside it.
 float edges=line(r-2.7,.035)+line(r-4.5,.035),dash=line(r-3.6,.06)*sstep(.0,.04,.27-abs(fract(a*18.-uTime*.35)-.5));
 float kerb=past(r-4.85)*past(5.5-r)*step(.5,fract(a*40.+r*.9));
 col+=vec3(.85,.9,.8)*edges*.62+lamp*dash*1.35+uB*kerb*.42;
 // Round the blade: one dash of light for every bit of time left.
 float tick=sstep(.0,.05,.33-abs(fract(b*24.)-.5)),lit=step(fract(b),max(uLeft,uOpen));
 col=mix(col,vec3(.008),sstep(1.95,1.35,d)*.7)+lamp*line(d-1.62,.07)*tick*(.1+1.5*lit);
 // Split open: jagged gaps run out from under it.
 float m=b*7.+noise(p*.33).r*1.7+noise(p*1.3).g*.35,gap=abs(fract(m)-.5)*d*.9,run=2.6+1.8*hash(floor(m)),k=uOpen*sstep(run,run*.35,d);
 col=mix(col,vec3(0.),k*sstep(.13,.05,gap))+vec3(1.,.36,.06)*k*(sstep(.05,.0,gap)*2.4+exp(-gap*9.)*.55)*(.75+.25*sin(uTime*16.));
 float hit=exp(-uHit.z*4.)*step(uHit.z,2.),h=length(p-uHit.xy);col+=uC*hit*exp(-abs(h-uHit.z*7.)*3.)*1.4;
 col+=uB*exp(-abs(d-front+.7)*4.)*step(uAge,.9)*1.5;
 return vec4(col*reach,.95*reach);
}`;
// Old road with a painted band of chevrons. vM: how cracked, a seed, and how far the cracks have turned from lime to fire.
const BARRIER = `vec3 finish(vec3 N,vec3 V,vec3 tint){
 float key=clamp(dot(N,normalize(vec3(.3,.8,.45))),0.,1.),f=pow(inv(dot(N,V)),3.),grain=noise(vL.xy*1.7+vM.y).b;
 float band=step(.40,vL.y)*step(vL.y,.90)*step(abs(vL.x),.46),mark=step(.5,fract((abs(vL.x)*1.3+vL.y)*2.1));
 vec3 base=mix(tint*(.55+.9*grain),mix(vec3(.03),uB*.8,mark),band),c=base*(.22+.95*key)+uB*band*mark*.22+studio(reflect(-V,N))*(.10+.5*f);
 float n=noise(vL.xy*.42+vM.y*.37).r+.35*noise(vL.zy*1.1+vM.y).g,w=.01+.05*vM.x,rift=sstep(w,w*.2,abs(n-.66))*step(.02,vM.x);
 c=mix(c,vec3(0.),rift*.6)+mix(uC,vec3(1.,.40,.08),vM.z)*rift*(.5+2.*vM.x);
 return c+mix(uB,vec3(1.,.42,.1),vM.z)*(vT.w*(.12+f)+f*.12);}`;
const LAMP = `vec3 finish(vec3 N,vec3 V,vec3 tint){float nv=clamp(dot(N,V),0.,1.);return tint*(.10+vT.w*(.55+nv*.9))+vec3(1.)*vT.w*pow(nv,6.)*.35;}`;
// The road barrier everybody knows, standing on its wide foot: x along the wall, z towards the rival.
const barrier = () => {
 const side = [[.5, 0], [.5, .14], [.27, .36], [.17, 1], [-.17, 1], [-.27, .36], [-.5, .14], [-.5, 0]], position = [], edge = [], index = [], n = side.length;
 for (const x of [-.5, .5]) for (const [z, y] of side) { position.push(x, y, z); edge.push(0); }
 for (let i = 0; i < n; i++) { const j = (i+1)%n; index.push(i, i+n, j, j, i+n, j+n); }
 for (const o of [0, n]) for (let i = 1; i < n-1; i++) index.push(o, o+i, o+i+1);
 return shape(position, edge, index);
};
export class TarSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [ASPHALT, LIME, PAINT]); this.f = {uLeft:{value:1}, uOpen:{value:0}}; this.floor(ROAD, {extra:this.f});
  this.walls = this.pieces(barrier(), BARRIER, {capacity:WALLS*3}); this.lamps = this.pieces(lathe([[0, .16, 1], [.5, .12, .6], [.8, 0, 0], [.8, -.1, 0]], 8), LAMP, {capacity:WALLS}); this.release = .6;
 }
 begin() { this.landed = 0; this.open = 0; this.broke = false; this.bump = 9; this.face = 0; this.closed = false; this.x = this.origin.x; this.z = this.origin.z; }
 frame(raw, me, foe) {
  const {clock:c, time:t, still, walls, lamps} = this, b = me.blade, hold = this.spec.hold, held = this.on && solid(b), left = held ? clamp((b.specialTime-CRACKED)/SPECIALS.road.shield, 0, 1) : 0;
  if (this.on) { this.x = me.pos.x; this.z = me.pos.z; this.left = left; } this.bump += raw;
  this.open = still ? (held ? 0 : 1) : held ? 0 : Math.min(1, this.open+raw*9); this.f.uLeft.value = left; this.f.uOpen.value = this.on || this.broke ? this.open : 0;
  const shut = still ? 1 : back(span(c, hold-.5, hold-.18), 1.4), turn = still ? 0 : t*.45, off = still ? 0 : this.gone, throb = still ? 1 : .6+.4*Math.sin(t*16);
  for (let j = 0; j < WALLS; j++) {
   const a = j*TAU/WALLS+turn, fall = still ? 1 : span(c, drop(j)-.2, drop(j)); if (fall <= 0) continue;
   const hit = Math.max(0, 1-Math.abs(Math.atan2(Math.sin(a-this.face), Math.cos(a-this.face)))/.8)*Math.exp(-this.bump*7), split = this.open*(still ? 1 : back(this.open, 2));
   // Hit in the crack, the wall flies apart. Left alone, it sinks back into the road.
   const fly = this.broke ? out3(off) : 0, sink = this.broke ? 0 : inOut(off), r = lerp(WIDE, NEAR, shut)+split*.2+hit*.14+fly*(2.1+1.2*hash(j)), x = this.x+Math.cos(a)*r, z = this.z+Math.sin(a)*r; if (x*x+z*z > 40) continue;
   const size = lerp(1, .74, shut)*(1-fly*.75*off), high = lerp(.92, .56, shut)*(1-fly*.75*off), y = floorAt(x, z)-.04+(1-fall*fall)*5.5-sink*.7+Math.sin(Math.min(1, off*1.1)*Math.PI)*fly*(.8+hash(j+4)), lean = split*(.34+.14*hash(j+2))+fly*2.6, roll = split*(hash(j+7)-.5)*.3+fly*(hash(j)-.5)*4;
   if (size < .05) continue;
   const worn = held ? (1-left)*.55 : 1; walls.put(walls.at(x, y, z, lean, Math.PI/2-a, roll, size, high, .42*size), ASPHALT, hit*2.2+(1-shut)*.25*fall+this.open*.35*throb, worn, j*1.7, this.open);
   if (off > .5) continue;
   const on = still || c > hold ? held && left*WALLS > j : held && fall >= 1, top = high+.03, lx = x+Math.cos(a)*Math.sin(lean)*top, lz = z+Math.sin(a)*Math.sin(lean)*top;
   lamps.put(lamps.at(lx, y+Math.cos(lean)*top, lz, lean, Math.PI/2-a, roll, .11, .5, .11), on ? LIME : this.open ? FIRE : [.12, .13, .1], on ? 1.5 : this.open ? 1.3*throb : .15);
  }
  if (still) return;
  while (this.landed < WALLS && c > drop(this.landed)) { const a = this.landed++*TAU/WALLS+turn, x = this.x+Math.cos(a)*WIDE, z = this.z+Math.sin(a)*WIDE; this.fx.dust(x, z, 4, .8, [.3, .32, .34]); this.fx.shake(.16); this.fx.ring(x, z, PAINT, .2, 1.3, .3, .5); }
  if (!this.closed && c > hold-.28) { this.closed = true; const y = floorAt(this.x, this.z); this.fx.ring(this.x, this.z, LIME, 2.6, 1.1, .3, 1.3); this.fx.shake(.5); this.fx.light(1, this.x, y+1, this.z, LIME, 60, .35); this.fx.chips(SPRITE.SHARD, this.x, y+.4, this.z, 12, PAINT, .15, 4); }
 }
 note(e) {
  const {fx} = this, {x, z} = fx.fighters[this.i].pos, y = floorAt(x, z)+.45, n = fx.facing(this.i);
  if (e.type === 'absorb') { this.bump = 0; this.face = Math.atan2(n.z, n.x); fx.spray(STEEL, x+n.x*1.1, y, z+n.z*1.1, 40, 9, 4, .35, PAINT, .028); fx.light(1, x+n.x, y+.5, z+n.z, LIME, 26, .2); }
  if (e.type === 'crack') { fx.shake(.45); fx.ring(x, z, FIRE, .8, 2.9, .45, 1.2); fx.chips(SPRITE.SHARD, x, y, z, 14, FIRE, .18, 5); fx.dust(x, z, 8, 1.4, [.3, .3, .3]); fx.light(1, x, y+.8, z, FIRE, 45, .4); }
  if (e.type === 'shatter') { this.broke = true; this.x = x; this.z = z; fx.shake(.8); fx.ring(x, z, FIRE, .5, 5, .6, 1.4); fx.crack(x, z, FIRE, 2.4, 1.4); fx.chips(SPRITE.SHARD, x, y, z, 26, PAINT, .26, 8); fx.spray(EMBER, x, y+.2, z, 70, 9, 7, .8, FIRE, .036); fx.dust(x, z, 14, 1.9, [.3, .3, .3]); fx.light(0, x, y+1, z, FIRE, 85, .4); }
 }
 // The rival has driven into the wall.
 impact(e) {
  const {fx} = this, y = floorAt(e.x, e.z)+.45, me = fx.fighters[this.i].pos, dx = e.x-me.x, dz = e.z-me.z, d = Math.hypot(dx, dz) || 1, rgb = e.blocked ? [.5, .85, 1] : LIME; this.hitAge = 0; this.bump = 0; this.face = Math.atan2(dz, dx);
  const px = me.x+dx/d*.9, pz = me.z+dz/d*.9; this.u.uHit.value.set(px, pz, 0, 1); fx.shake(e.blocked ? .3 : .6); fx.sprite(SPRITE.STAR, px, y, pz, PAINT, .8, 2.3, .12); fx.ring(px, pz, rgb, .3, 3.1, .45, 1.2);
  fx.jet(STEEL, px, y, pz, dx/d, dz/d, .9, 130, 15, 6, .6, PAINT, .034); fx.dust(px, pz, 8, 1.1, [.3, .32, .34]); fx.light(0, px, y+.8, pz, rgb, 55, .28); if (e.blocked) fx.chips(SPRITE.HEXCHIP, e.x, y, e.z, 12, rgb, .18, 5); else fx.crack(px, pz, LIME, 1.6, .9);
 }
}
