// PHANTOM ORION: the hunter is drawn star by star over the arena, then his five great stars fall
// into orbit. One by one they sink into the blade, or a hit knocks them loose. BIG BANG PEGASIS:
// six star gates round the rim, wings that burn brighter at each, then a sonic-boom dive.
import * as T from 'three';
import {Signature, TAU, clamp, lerp, hash, out3, inOut, back, span, lathe, shape, weld, place} from './vfx-sig-kit.js';
import {SPRITE} from './vfx-shaders.js';
import {ENERGY} from './vfx-particles.js';
import {surfaceY} from './surface.js';
import {MOVES} from './roster.js';
import {closing, TURN, LAP} from './signature-rules.js';

const floorAt = (x, z) => surfaceY(Math.min(6, Math.hypot(x, z)));
const m0 = new T.Matrix4(), m1 = new T.Matrix4(), v = new T.Vector3(), w = new T.Vector3(), q = new T.Quaternion(), eul = new T.Euler(), one = new T.Vector3(1, 1, 1);

// --- PHANTOM ORION · Phantom Orbit ----------------------------------------------
const MOON = [.86, .93, 1], ICE = [.32, .62, 1], DUSK = [.55, .42, 1], AMBER = [1, .66, .30];
const GALAXY = `
uniform float uOpen;
vec4 lay(vec2 p,float r){
 vec2 q=p-uAt.xz;float d=length(q),ang=atan(q.y,q.x);
 // Two trailing arms of a spiral galaxy, wound round the blade and turning inward.
 float wind=ang+log(d+.18)*2.6+uTime*.5,arm=.5+.5*cos(wind*2.),n=noise(vec2(cos(wind),sin(wind))*.22+d*.10).r,n2=noise(q*.42+.3).g;
 float body=pow(clamp(arm*.75+n*.55-.18,0.,1.),2.2)*exp(-d*.24),core=exp(-d*1.35);
 vec3 col=vec3(.006,.010,.034)+mix(uC*.40,uB,sstep(4.2,.9,d))*body*.95+uA*body*body*body*.55+vec3(1.,.9,.78)*core*.35;
 col*=.55+.75*n2;
 // Star field: one star per cell, sized and twinkling by its own hash.
 for(int k=0;k<2;k++){float s=k==0?3.2:6.5;vec2 g=turn(q,-uTime*(k==0?.05:.09))*s,id=floor(g),f=fract(g)-.5;float h=hash2(id+float(k)*17.);
  vec2 o=(vec2(hash(h*7.),hash(h*13.))-.5)*.6;float l=length(f-o),on=step(k==0?.45:.74,h),tw=.55+.45*sin(uTime*(2.+3.*h)+h*40.);
  col+=mix(uA,vec3(1.),h)*on*tw*(sstep(.12*h,.0,l)*1.5+exp(-l*9.)*.22);}
 // Orbit rings with a tick scale, like an old star chart.
 float o1=line(d-1.62,.022),o2=line(d-2.45,.010),o3=line(d-3.5,.014),tick=step(.86,fract(ang/TAU*72.))*past(.06-abs(d-3.62));
 float runner=pow(.501+.499*cos(ang-uTime*2.2),14.)*(o1+o3)+pow(.501+.499*cos(ang+uTime*1.7),14.)*o2;
 col+=uB*(o1+o2+o3)*.8+uA*runner*1.8+uB*tick*.9;
 float flow=pow(.501+.499*sin(d*7.+uTime*9.),6.)*sstep(2.2,.7,d)*step(.8,d);col+=uA*flow*uOpen*.5;
 float k=sstep(uAge*9.,uAge*9.-1.6,d);col+=uA*exp(-abs(d-uAge*9.+.8)*4.)*1.4*step(uAge,1.4);
 return vec4(col*k,.95*k);
}`;
const STARLIT = `vec3 finish(vec3 N,vec3 V,vec3 tint){float nv=clamp(dot(N,V),0.,1.),f=pow(inv(nv),2.);vec3 R=reflect(-V,N);
 return tint*(.30+.5*nv)+studio(R)*.45*tint+uB*f*.7+(tint*.6+.4)*(vT.w*(.6+.9*nv)+pow(clamp(vE,0.,1.),2.)*(.25+vT.w*.6));}`;
// Eight-pointed star: two crossed long needles and a small diagonal cross.
const starGem = () => { const spike = (a, l, wd) => [lathe([[0, l, 1], [wd, 0, 0], [0, -l, 1]], 4), place(0, 0, 0, 0, 0, a)]; return weld([spike(0, 1, .13), spike(Math.PI/2, 1, .13), spike(Math.PI/4, .5, .13), spike(-Math.PI/4, .5, .13), [lathe([[0, .22, .4], [.22, 0, .2], [0, -.22, .4]], 6), null]]); };
const rod = () => lathe([[1, 0, 1], [1, 1, 1]], 4);
const hoop = segs => lathe([[1.012, .012, 1], [1.03, 0, .3], [1.012, -.012, 1], [.988, -.012, 1], [.97, 0, .3], [.988, .012, 1]], segs, {closed:true});
// The hunter: x, y, size. Lines join pairs in drawing order.
const STARS = [[0, 4.55, .7], [-1.0, 3.75, 1.35], [.95, 3.65, 1.05], [-.38, 2.42, .95], [0, 2.52, 1.05], [.38, 2.62, .95], [-.85, .75, .95], [1.0, .62, 1.5], [-1.75, 4.55, .7], [-2.3, 5.5, .8], [-1.55, 5.75, .7], [1.95, 3.95, .7], [2.45, 5.0, .6], [2.75, 4.0, .75], [2.65, 2.95, .7], [2.15, 2.0, .6], [.05, 1.75, .6]];
// The five that come down: both shoulders, the middle of the belt, both knees. One for every heal.
const GREAT = [1, 2, 4, 6, 7].slice(0, MOVES.orbit.times), ORBIT = 1.62;
const LINES = [[1, 0], [0, 2], [1, 2], [1, 3], [2, 5], [3, 4], [4, 5], [3, 6], [5, 7], [6, 7], [1, 8], [8, 9], [9, 10], [8, 10], [2, 11], [12, 13], [11, 13], [13, 14], [14, 15], [4, 16]];
export class OrionSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [MOON, ICE, DUSK]); this.f = {uOpen:{value:0}}; this.floor(GALAXY, {extra:this.f});
  this.stars = this.pieces(starGem(), STARLIT, {capacity:24}); this.rods = this.pieces(rod(), STARLIT, {capacity:LINES.length}); this.hoops = this.pieces(hoop([24, 36, 48][this.tier]), STARLIT, {capacity:1}); this.release = .7; this.lost = [];
 }
 begin() { this.lit = 0; this.pulse = 0; this.left = GREAT.length; this.lost.length = 0; }
 // Where great star k is on its ring.
 seat(k, x, y, z, t, out) { const a = t*1.5+k*TAU/GREAT.length; return out.set(Math.cos(a)*ORBIT, 0, Math.sin(a)*ORBIT).applyQuaternion(this.tilt(t)).add(w.set(x, y+.72, z)); }
 frame(raw, me) {
  const {clock:c, time:t, still, stars, rods} = this, {x, z} = me.pos, y = floorAt(x, z), cam = this.fx.camera.position, fade = 1-inOut(this.gone), fall = still ? 1 : inOut(span(c, 1.5, 1.95));
  if (fall < 1) this.yaw = Math.atan2(cam.x-x, cam.z-z); const back_ = 1.35, turn = still ? .6 : t, left = me.blade.count;
  this.f.uOpen.value = fall*fade;
  m0.compose(v.set(x-Math.sin(this.yaw)*back_, y+.35, z-Math.cos(this.yaw)*back_), q.setFromEuler(eul.set(0, this.yaw, 0)), one);
  const born = j => still ? 1 : span(c, .16+j*.055, .16+j*.055+.2);
  STARS.forEach(([sx, sy, size], j) => {
   const k = born(j), great = GREAT.indexOf(j); if (k <= 0 || great >= 0 && fall >= .98 && great >= left) return;
   // The hunter himself burns out as his five great stars come down.
   const pop = 1+(1-k)*3.2, beat = 1+.12*Math.sin(t*5+j*1.7), next = great === left-1 && this.on ? 1-clamp(me.blade.beat/.65, 0, 1) : 0, shine = great < 0 ? size*.42*(1-fall) : lerp(size*.42, .62+.22*next, fall);
   if (shine < .01) return;
   v.set(sx, sy, 0).applyMatrix4(m0); if (great >= 0) { this.seat(great, x, y, z, turn, w2); v.lerp(w2, fall); v.y += Math.sin(fall*Math.PI)*.7; }
   m1.compose(v, this.fx.camera.quaternion, w.setScalar(shine*pop*beat*Math.min(1, k*3)*fade)).multiply(m2.makeRotationZ(still ? 0 : t*.5*(j%2 ? 1 : -1)*fall));
   stars.put(m1, great >= 0 ? great%2 ? ICE : AMBER : MOON, .55+(1-k)*1.8+next*.8);
   if (!still && k > .02 && this.lit === j) { this.lit = j+1; if (j < 8) this.fx.sprite(SPRITE.FLARE, v.x, v.y, v.z, MOON, .5, 1.5*size, .3, .8); }
   if (great >= 0 && !still && this.on && fall > .98 && (this.pulse += raw*14*this.fx.scale) >= 1) { this.pulse = 0; this.fx.sparks.emit(ENERGY, v.x, v.y, v.z, 0, .4, 0, .4, .03, great%2 ? ICE : AMBER, 0); }
  });
  if (fall < 1) LINES.forEach(([a, b], j) => {
   const k = still ? 0 : span(c, .24+Math.max(a, b)*.055, .24+Math.max(a, b)*.055+.18)*(1-span(c, 1.42, 1.58)); if (k <= 0) return;
   v.set(STARS[a][0], STARS[a][1], 0).applyMatrix4(m0); w.set(STARS[b][0], STARS[b][1], 0).applyMatrix4(m0).sub(v); const L = w.length();
   rods.put(rods.aim(v.x, v.y, v.z, w.x, w.y, w.z, .022, L*k, .022), ICE, .8);
  });
  // Leaving stars: home into the blade, or knocked away for good.
  for (let j = this.lost.length-1; j >= 0; j--) {
   const o = this.lost[j]; o.age += raw; const u = o.age/(o.home ? .3 : .7); if (u >= 1) { this.lost.splice(j, 1); continue; }
   if (o.home) v.set(lerp(o.x, x, u*u), lerp(o.y, y+.5, u*u), lerp(o.z, z, u*u)); else v.set(o.x+o.dx*o.age*7, o.y+o.age*4.5-o.age*o.age*9, o.z+o.dz*o.age*7);
   m1.compose(v, this.fx.camera.quaternion, w.setScalar(.6*(o.home ? 1-u*.5 : 1-u))).multiply(m2.makeRotationZ(o.age*(o.home ? 4 : 14))); stars.put(m1, o.home ? MOON : ICE, o.home ? 1.6 : .25);
  }
  const ringOn = still ? 1 : back(span(c, 1.5, 1.9), 1.2)*fade;
  if (ringOn > .01) { const s = ORBIT*ringOn; m1.compose(v.set(x, y+.72, z), this.tilt(turn), w.set(s, 1.6, s)); this.hoops.put(m1, ICE, .3); }
  if (!still && c > 1.88 && !this.locked) { this.locked = true; this.fx.ring(x, z, ICE, .4, 4.6, .7, .8); this.fx.light(1, x, y+1.4, z, MOON, 28, .8); } if (c < 1) this.locked = false;
 }
 note(e) {
  const home = e.type === 'heal'; if (!home && e.type !== 'star-lost') return;
  const {fx} = this, {x, z} = fx.fighters[this.i].pos, y = floorAt(x, z), n = fx.facing(this.i), dx = -n.x, dz = -n.z; this.left = Math.max(0, this.left-1); this.seat(this.left, x, y, z, this.time, w2);
  this.lost.push({x:w2.x, y:w2.y, z:w2.z, dx:dx+(Math.random()-.5)*1.4, dz:dz+(Math.random()-.5)*1.4, home, age:0});
  if (home) { fx.jet(ENERGY, w2.x, w2.y, w2.z, (x-w2.x)/ORBIT, (z-w2.z)/ORBIT, .3, 40, 6, 1, .35, MOON, .035); fx.ring(x, z, AMBER, .4, 2.4, .5, 1).wait(.2); fx.light(1, x, y+1, z, MOON, 34, .5); const p = fx.sprite(SPRITE.PLUS, x, y+.6, z, MOON, .3, .5, .8, 1); p.vy = 2.1; p.rot = 0; }
  else { fx.chips(SPRITE.SHARD, w2.x, w2.y, w2.z, 12, ICE, .2, 5); fx.sprite(SPRITE.STAR, w2.x, w2.y, w2.z, MOON, 1, 1.8, .14, 1); fx.shake(.25); }
 }
 // The ring leans only a little, so all five stars can be counted from above.
 tilt(t) { return q.setFromEuler(eul.set(.24, t*.25, .12)); }
}
const w2 = new T.Vector3(), m2 = new T.Matrix4();

// --- BIG BANG PEGASIS F:D · Final Drive -------------------------------------------
const WHITE = [.92, .97, 1], AZURE = [.10, .42, 1], CYAN = [.42, .86, 1], RED = [1, .16, .12];
const RUNWAY = `
uniform vec2 uDir;uniform float uBlast,uDive,uLap,uRim,uPower;
float star5(vec2 p,float k){float a=atan(p.x,p.y)/TAU*5.;a=abs(fract(a+.5)-.5)*2.;return length(p)*(1.+k*a);}
vec4 lay(vec2 p,float r){
 vec2 q=p-uAt.xz;float x=dot(q,uDir),y=dot(q,vec2(-uDir.y,uDir.x)),d=length(q);
 // Everything streams along the flight line; a wedge opens behind the nose like a wake.
 float speed=uTime*9.,lane=floor(y*3.4),rnd=hash(lane*1.7),n=noise(vec2(x*.10-uTime*(.55+rnd*.5),lane*.137)).r;
 float streak=sstep(.50,.78,n)*(1.-abs(fract(y*3.4)-.5)*1.4),wake=abs(y)-max(0.,-x)*.42;
 vec3 col=mix(vec3(.008,.018,.07),vec3(.02,.075,.27),sstep(3.4,.2,abs(y)))+uB*streak*.55*sstep(-6.,3.,x+2.);
 float shock=exp(-abs(wake-.55)*7.)*step(x,.6);col+=uC*shock*1.1+uB*step(wake,.55)*step(x,0.)*.22;
 // The runway: hard chevrons racing down a lit lane.
 float road=past(.78-abs(y))*uDive,c=fract((x-abs(y)*.8)*.95-uTime*2.6),chev=past(min(c-.18,.55-c)*1.0)*road*step(0.,x);
 col=mix(col,uB*.30+vec3(.01,.02,.05),road*step(0.,x)*.7);col+=uC*chev*(.9+.5*exp(-x*.4))+(uA*line(abs(y)-.86,.022)*1.4+uC*line(abs(y)-.98,.008))*step(-.2,x)*uDive;
 // Until the dive it runs round the rim instead, brighter with every gate.
 float o=r-uRim,run=atan(p.y,p.x)*uLap/TAU*26.,k2=fract(run-abs(o)*.8-uTime*2.6),lane2=past(.62-abs(o))*(1.-uDive);
 col=mix(col,uB*.26+vec3(.01,.02,.05),lane2*.75);col+=uC*past(min(k2-.18,.5-k2))*lane2*(.45+uPower)+(uA*line(abs(o)-.70,.022)*1.2+uC*line(abs(o)-.82,.008))*(1.-uDive);
 float s=star5(q,.62);col+=uC*(line(s-1.25,.02)+line(s-1.42,.008))*1.1;
 if(uBlast<2.){vec2 h=p-uHit.xy;float sd=star5(turn(h,.3),.75),R=.5+uBlast*9.;col+=(uA*exp(-abs(sd-R)*3.6)*1.9+uB*exp(-abs(sd-R*.6)*2.8)*1.1)*exp(-uBlast*2.6);}
 float k=sstep(uAge*11.,uAge*11.-1.5,d);
 return vec4(col*k,.95*k);
}`;
const LIGHTBLADE = `vec3 finish(vec3 N,vec3 V,vec3 tint){float nv=clamp(dot(N,V),0.,1.),f=pow(inv(nv),2.5);vec3 R=reflect(-V,N);
 vec3 base=mix(uB*.55,tint,sstep(.05,.95,vL.y));return base*(.14+.62*studio(R)+.30*nv)+studio(R)*.16+uC*f*.6+mix(uC,uA,.6)*pow(clamp(vE,0.,1.),2.)*(.35+vT.w*1.5)+tint*vT.w*.8;}`;
// Cone of squeezed air: only its rim and a few streaks show.
const BOOM = `vec4 glass(vec3 N,vec3 V,vec3 tint){float nv=clamp(dot(N,V),0.,1.),f=pow(inv(nv),2.2),along=clamp(-vL.y,0.,1.),a=atan(vL.z,vL.x)/TAU;
 float n=noise(vec2(a*3.,along*.5-uTime*1.9)).r,rim=sstep(.86,1.,along),s=sstep(.48,.8,n)*along;float k=vT.w*(f*.7+s*.55+rim*1.1);
 return vec4(tint*k*1.25+vec3(1.)*rim*vT.w*.35,clamp(k*.55,0.,.8));}`;
const quill = () => { const n = 4, position = [], edge = [], index = []; for (let i = 0; i <= n; i++) { const t = i/n, wd = .20*Math.sin(Math.min(1, t*1.6+.22)*Math.PI*.5)*(1-t**3), h = .045*(1-t); position.push(-wd*.55, t, 0, 0, t, h, wd, t-.06*t, 0, 0, t, -h); edge.push(1, 0, .7, 0); } for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i*4+j, b = i*4+(j+1)%4; index.push(a, a+4, b, b, a+4, b+4); } return shape(position, edge, index); };
// Five-pointed frame standing on edge, its opening along +y.
const starFrame = () => { const position = [], edge = [], index = [], ring = [[1, 0, .6], [.93, .05, .2], [.84, 0, 1], [.93, -.05, .2]]; for (let i = 0; i <= 10; i++) { const a = i/10*TAU+Math.PI/2, k = i%2 ? .5 : 1; for (const [r, h, e] of ring) { const rr = r*k+(i%2 ? 0 : (r-1)*.35); position.push(Math.cos(a)*rr, h, -Math.sin(a)*rr); edge.push(e); } } for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) { const a = i*4+j, b = i*4+(j+1)%4; index.push(a, a+4, b, b, a+4, b+4); } return shape(position, edge, index); };
export class DriveSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [WHITE, AZURE, CYAN]); this.f = {uDir:{value:new T.Vector2(1, 0)}, uBlast:{value:9}, uDive:{value:0}, uLap:{value:1}, uRim:{value:4}, uPower:{value:0}}; this.floor(RUNWAY, {extra:this.f});
  this.quills = this.pieces(quill(), LIGHTBLADE, {capacity:28}); this.gates = this.pieces(starFrame(), LIGHTBLADE, {capacity:12});
  this.cones = this.pieces(lathe([[.05, 0, 0], [.42, -.28, 0], [.78, -.65, .5], [1, -1, 1]], [14, 20, 28][this.tier]), BOOM, {capacity:3, order:17, glass:true}); this.release = .75; this.trail = [];
 }
 begin() { this.blast = 9; this.trail.length = 0; this.boom = 0; this.dove = 0; this.away = false; const n = this.fx.facing(this.i); this.dx = n.x; this.dz = n.z; }
 frame(raw, me, foe) {
  const {clock:c, time:t, still, spec} = this, {x, z} = me.pos, y = floorAt(x, z), n = this.fx.facing(this.i), speed = Math.hypot(me.vel.x, me.vel.z), b = me.blade, go = still ? 0 : inOut(span(c, spec.hold-.45, spec.hold-.1)), fade = 1-inOut(this.gone), power = b.count/MOVES.drive.times; this.blast += raw; this.dove = still ? +b.diving : Math.min(1, this.dove+(b.diving ? raw*9 : 0));
  const k = 1-Math.exp(-raw*10), tx = go > .9 && speed > 2 && this.on ? me.vel.x/speed : n.x, tz = go > .9 && speed > 2 && this.on ? me.vel.z/speed : n.z; if (this.on) { this.dx = lerp(this.dx, tx, k); this.dz = lerp(this.dz, tz, k); } const L = Math.hypot(this.dx, this.dz) || 1, dx = this.dx/L, dz = this.dz/L;
  const rim = this.fx.match.radius*LAP; this.f.uDir.value.set(dx, dz); this.f.uBlast.value = still ? 9 : this.blast; this.f.uDive.value = this.dove; this.f.uLap.value = b.lap; this.f.uRim.value = rim; this.f.uPower.value = power;
  // Wings of light: six quills a side, opening wide then sweeping flat for the dash.
  const open = still ? .8 : back(span(c, .25, .75), 1.5)*fade, sweep = lerp(.35, 1.18, go), yaw = Math.atan2(dx, dz);
  m0.compose(v.set(x-dx*.25, y+.5, z-dz*.25), q.setFromEuler(eul.set(0, yaw, 0)), one);
  if (open > .01) for (const s of [-1, 1]) for (let j = 0; j < 6; j++) {
   const u = j/5, beat = still ? 0 : Math.sin(t*7-j*.4)*.05*(1-go), len = (2.9-u*1.15)*open*(1-.25*go)*(1+.3*power), up = lerp(1.05-u*.95, .28-u*.12, go)+beat;
   m1.compose(v.set(s*.45, .05-u*.05, -.1), q.setFromEuler(eul.set(-sweep*(.75+u*.35)*(1-go*.05), 0, -s*(Math.PI/2-up), 'YXZ')), w.set(1.5, len, 1.5)).premultiply(m0); this.quills.put(m1, j%2 ? CYAN : WHITE, .3+.35*go+.7*power);
  }
  // Six star gates round the rim. The ones he has flown through are gone, and so is the rest once he dives.
  for (let j = b.count; j < MOVES.drive.times; j++) {
   const a = b.turn+b.lap*(TURN*(j+1)-b.beat), px = Math.cos(a)*rim, pz = Math.sin(a)*rim, k = (still ? 1 : back(span(c, .4+j*.09, .75+j*.09), 1.4))*(1-this.dove)*fade; if (k <= .01) continue;
   const s = .86*k, near = j === b.count ? 1 : 0; m1.compose(v.set(px, floorAt(px, pz)+.5+s*.4, pz), q.setFromUnitVectors(UP, w.set(-Math.sin(a)*b.lap, 0, Math.cos(a)*b.lap)), w2.set(s, 1.2, s)).multiply(m2.makeRotationY(still ? 0 : (1-span(c, .4+j*.09, 1.2))*2.4)); this.gates.put(m1, near ? WHITE : j%2 ? RED : CYAN, .3+.5*near*(1+Math.sin(t*12)*.5)+.5*Math.max(0, Math.sin(t*7-j*1.05))**4);
  }
  // Turning in: two star frames close on the rival, then he is off.
  const shut = closing(b);
  if (shut !== null) for (let j = 0; j < 2; j++) { const s = still ? 1.7+j*.5 : lerp(3.3+j*.8, 1.3+j*.25, shut); m1.compose(v.set(foe.pos.x, floorAt(foe.pos.x, foe.pos.z)+.14+j*.25, foe.pos.z), q.setFromEuler(eul.set(0, still ? 0 : (j ? -1 : 1)*shut*1.3, 0)), w2.set(s, 1, s)); this.gates.put(m1, j ? CYAN : WHITE, .5+.6*shut); }
  if (b.diving && b.wind <= 0 && this.on && !this.away && !still) {
   this.away = true; this.trail.length = 0; this.fx.shake(.55); this.fx.ring(x, z, WHITE, .5, 4+b.count*.4, .6, 1.3); this.fx.jet(ENERGY, x, y+.45, z, -n.x, -n.z, .7, 110, 15, 3.5, .5, CYAN, .045); this.fx.dust(x, z, 9, 2.2, [.5, .68, .95]); this.fx.light(1, x, y+.9, z, CYAN, 60, .4);
  }
  // Compressed air stacked on the nose while he runs.
  if (!still && go > .2) for (let j = 0; j < 3; j++) { const ph = (t*2.4+j/3)%1, s = (.75+ph*1.1)*go*fade; this.cones.put(this.cones.aim(x+dx*(.95-ph*1.5), y+.42, z+dz*(.95-ph*1.5), dx, .02, dz, s, 1.25*s, s), j%2 ? CYAN : WHITE, (1-ph)*Math.min(1, ph*6)*go*fade*(this.on ? 1 : .4)); }
  // Afterimages: a star frame left hanging where he was.
  if (!still && go > .8 && this.on) { const last = this.trail[0]; if (!last || Math.hypot(last.x-x, last.z-z) > .55) { this.trail.unshift({x, z, dx, dz, age:0}); if (this.trail.length > 4) this.trail.pop(); this.fx.jet(ENERGY, x-dx*.6, y+.4, z-dz*.6, -dx, -dz, .35, 34, 11, 2, .35, CYAN, .04); } }
  for (let j = this.trail.length-1; j >= 0; j--) { const g = this.trail[j]; g.age += raw; const k = 1-g.age/.45; if (k <= 0) { this.trail.splice(j, 1); continue; } m1.compose(v.set(g.x, floorAt(g.x, g.z)+.45, g.z), q.setFromUnitVectors(UP, w.set(g.dx, 0, g.dz)), w2.set(.95*k+.1, .8, .95*k+.1)); this.gates.put(m1, CYAN, .9*k); }
  // The blast: quills thrown out as a ten-pointed star.
  if (this.blast < .5) { const u = this.blast/.5, N = this.big ? 14 : 7; for (let j = 0; j < N; j++) { const a = j*TAU/N, s = (this.big ? 2.7 : 1.5)*(1-u)**.5, d = .5+out3(u)*(this.big ? 2.6 : 1.3); this.quills.put(this.quills.aim(this.bx+Math.cos(a)*d, this.by+.2+(j%2)*.5*(1-u), this.bz+Math.sin(a)*d, Math.cos(a), .18+(j%2)*.35, Math.sin(a), 1.9*(1-u), s, 1.9*(1-u)), [WHITE, CYAN, RED][j%3], .85*(1-u)); } }
  if (!still && go > .9 && !this.boom) { this.boom = 1; this.fx.shake(.4); this.fx.ring(x, z, CYAN, .5, 5.5, .6, 1.3); this.fx.jet(ENERGY, x-dx*.7, y+.35, z-dz*.7, -dx, -dz, .7, 110, 15, 3.5, .5, CYAN, .045); this.fx.dust(x-dx, z-dz, 9, 2.2, [.5, .68, .95]); this.fx.light(1, x, y+.9, z, CYAN, 60, .4); }
 }
 note(e) {
  const {fx} = this, {x, z} = fx.fighters[this.i].pos, y = floorAt(x, z)+.45;
  if (e.type === 'gate') { fx.ring(x, z, CYAN, .3, 1.6+e.n*.22, .4, .8+e.n*.1); fx.sprite(SPRITE.STAR, x, y+.3, z, e.n%2 ? CYAN : WHITE, .9, 1.5+e.n*.15, .16, 1); fx.jet(ENERGY, x, y, z, -this.dx, -this.dz, .5, 20+e.n*10, 9+e.n, 3, .4, CYAN, .036); fx.light(1, x, y+.6, z, CYAN, 14+e.n*6, .3); }
  if (e.type === 'dive') { fx.ring(x, z, WHITE, 2.6, .6, .35, 1.2); fx.sprite(SPRITE.STAR, x, y+.4, z, WHITE, 1.6, .5, .3, 1); fx.light(1, x, y+.9, z, WHITE, 30, .35); }
 }
 impact(e) {
  const {fx} = this, y = floorAt(e.x, e.z)+.45, rgb = e.blocked ? [.5, .85, 1] : WHITE; this.hitAge = 0; this.big = !e.blocked; this.blast = 0; this.bx = e.x; this.by = y; this.bz = e.z; this.u.uHit.value.set(e.x, e.z, 0, 1);
  fx.shake(e.blocked ? .5 : .6+.4*fx.fighters[this.i].blade.count/MOVES.drive.times); fx.sprite(SPRITE.STAR, e.x, y+.3, e.z, rgb, e.blocked ? 1.2 : 2.4, .4, .14, 1); fx.spray(ENERGY, e.x, y, e.z, e.blocked ? 50 : 190, 16, 7, .6, CYAN, .04); fx.ring(e.x, e.z, CYAN, .4, e.blocked ? 2.8 : 6, .6, 1.3); fx.light(0, e.x, y+1, e.z, rgb, e.blocked ? 30 : 80, .4);
  if (e.blocked) fx.chips(SPRITE.HEXCHIP, e.x, y, e.z, 12, rgb, .18, 5); else { fx.chips(SPRITE.SHARD, e.x, y, e.z, 18, CYAN, .22, 8); fx.crack(e.x, e.z, CYAN, 2.4, 1.2); }
 }
}
const UP = new T.Vector3(0, 1, 0);
