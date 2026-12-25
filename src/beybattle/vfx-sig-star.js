// PHANTOM ORION: the hunter is drawn star by star over the arena, then his stars fall into
// orbit and pour light in. BIG BANG PEGASIS: a runway of star gates, wings of light and a
// sonic-boom dash that ends in a star-shaped blast.
import * as T from 'three';
import {Signature, TAU, clamp, lerp, hash, out3, inOut, back, span, lathe, shape, weld, place} from './vfx-sig-kit.js';
import {SPRITE} from './vfx-shaders.js';
import {ENERGY} from './vfx-particles.js';
import {surfaceY} from './surface.js';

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
 float o1=line(d-1.55,.014),o2=line(d-2.45,.010),o3=line(d-3.5,.014),tick=step(.86,fract(ang/TAU*72.))*past(.06-abs(d-3.62));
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
const LINES = [[1, 0], [0, 2], [1, 2], [1, 3], [2, 5], [3, 4], [4, 5], [3, 6], [5, 7], [6, 7], [1, 8], [8, 9], [9, 10], [8, 10], [2, 11], [12, 13], [11, 13], [13, 14], [14, 15], [4, 16]];
export class OrionSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [MOON, ICE, DUSK]); this.f = {uOpen:{value:0}}; this.floor(GALAXY, {extra:this.f});
  this.stars = this.pieces(starGem(), STARLIT, {capacity:24}); this.rods = this.pieces(rod(), STARLIT, {capacity:LINES.length}); this.hoops = this.pieces(hoop([24, 36, 48][this.tier]), STARLIT, {capacity:3}); this.release = .7;
 }
 begin() { this.lit = 0; this.pulse = 0; }
 frame(raw, me) {
  const {clock:c, time:t, still, stars, rods} = this, {x, z} = me.pos, y = floorAt(x, z), cam = this.fx.camera.position, fade = 1-inOut(this.gone), fall = still ? 1 : inOut(span(c, 1.5, 1.95));
  if (fall < 1) this.yaw = Math.atan2(cam.x-x, cam.z-z); const back_ = 1.35;
  this.f.uOpen.value = fall*fade;
  m0.compose(v.set(x-Math.sin(this.yaw)*back_, y+.35, z-Math.cos(this.yaw)*back_), q.setFromEuler(eul.set(0, this.yaw, 0)), one);
  const born = j => still ? 1 : span(c, .16+j*.055, .16+j*.055+.2), turn = still ? .6 : t;
  // Where star j sits on its orbit once the figure has fallen.
  const orbit = (j, out) => { const ring = j%3, a = turn*(1.7-ring*.35)*(ring === 1 ? -1 : 1)+j*2.4, r = 1.35+ring*.42; out.set(Math.cos(a)*r, 0, Math.sin(a)*r).applyQuaternion(this.tilt(ring, turn)); return out.add(w.set(x, y+.72, z)); };
  STARS.forEach(([sx, sy, size], j) => {
   const k = born(j); if (k <= 0) return; const pop = 1+(1-k)*3.2, beat = 1+.12*Math.sin(t*5+j*1.7);
   v.set(sx, sy, 0).applyMatrix4(m0); orbit(j, w2); v.lerp(w2, fall); v.y += Math.sin(fall*Math.PI)*.7;
   m1.compose(v, this.fx.camera.quaternion, w.setScalar(size*(.42-.2*fall)*pop*beat*Math.min(1, k*3)*fade)).multiply(m2.makeRotationZ(still ? 0 : t*.5*(j%2 ? 1 : -1)*fall));
   stars.put(m1, j%4 === 1 ? AMBER : j%4 === 3 ? ICE : MOON, .55+(1-k)*1.8);
   if (!still && k > .02 && this.lit === j) { this.lit = j+1; if (j < 8) this.fx.sprite(SPRITE.FLARE, v.x, v.y, v.z, MOON, .5, 1.5*size, .3, .8); }
  });
  if (fall < 1) LINES.forEach(([a, b], j) => {
   const k = still ? 0 : span(c, .24+Math.max(a, b)*.055, .24+Math.max(a, b)*.055+.18)*(1-span(c, 1.42, 1.58)); if (k <= 0) return;
   v.set(STARS[a][0], STARS[a][1], 0).applyMatrix4(m0); w.set(STARS[b][0], STARS[b][1], 0).applyMatrix4(m0).sub(v); const L = w.length();
   rods.put(rods.aim(v.x, v.y, v.z, w.x, w.y, w.z, .022, L*k, .022), ICE, .8);
  });
  const ringOn = still ? 1 : back(span(c, 1.5, 1.9), 1.2)*fade;
  if (ringOn > .01) for (let r = 0; r < 3; r++) { const s = (1.35+r*.42)*ringOn; m1.compose(v.set(x, y+.72, z), this.tilt(r, turn), w.set(s, 1.6, s)); this.hoops.put(m1, [ICE, AMBER, DUSK][r], .34); }
  // Light pours in along the orbits: that is the spin coming back.
  if (!still && this.on && fall > .7) {
   this.pulse += raw*(30+60*this.fx.scale);
   for (; this.pulse >= 1; this.pulse--) { orbit(Math.floor(Math.random()*17), v); const dx = x-v.x, dy = y+.6-v.y, dz = z-v.z; this.fx.sparks.emit(ENERGY, v.x, v.y, v.z, dx*3.6-dz*1.6, dy*3.6, dz*3.6+dx*1.6, .5, .035, Math.random() < .4 ? ICE : MOON, 0); }
   if (Math.floor(t*6) !== this.tick) { this.tick = Math.floor(t*6); const a = Math.random()*TAU, p = this.fx.sprite(SPRITE.PLUS, x+Math.cos(a)*.7, y+.5, z+Math.sin(a)*.7, MOON, .2, .3, .7, .9); p.vy = 2.1; p.rot = 0; }
  }
  if (!still && c > 1.88 && !this.locked) { this.locked = true; this.fx.ring(x, z, ICE, .4, 4.6, .7, .8); this.fx.light(1, x, y+1.4, z, MOON, 28, .8); } if (c < 1) this.locked = false;
 }
 tilt(ring, t) { return q.setFromEuler(eul.set([.5, -.62, .12][ring], t*.25*(ring%2 ? -1 : 1)+ring*2.1, [.22, .3, -.5][ring])); }
}
const w2 = new T.Vector3(), m2 = new T.Matrix4();

// --- BIG BANG PEGASIS F:D · Final Drive -------------------------------------------
const WHITE = [.92, .97, 1], AZURE = [.10, .42, 1], CYAN = [.42, .86, 1], RED = [1, .16, .12];
const RUNWAY = `
uniform vec2 uDir;uniform float uBlast;
float star5(vec2 p,float k){float a=atan(p.x,p.y)/TAU*5.;a=abs(fract(a+.5)-.5)*2.;return length(p)*(1.+k*a);}
vec4 lay(vec2 p,float r){
 vec2 q=p-uAt.xz;float x=dot(q,uDir),y=dot(q,vec2(-uDir.y,uDir.x)),d=length(q);
 // Everything streams along the flight line; a wedge opens behind the nose like a wake.
 float speed=uTime*9.,lane=floor(y*3.4),rnd=hash(lane*1.7),n=noise(vec2(x*.10-uTime*(.55+rnd*.5),lane*.137)).r;
 float streak=sstep(.50,.78,n)*(1.-abs(fract(y*3.4)-.5)*1.4),wake=abs(y)-max(0.,-x)*.42;
 vec3 col=mix(vec3(.008,.018,.07),vec3(.02,.075,.27),sstep(3.4,.2,abs(y)))+uB*streak*.55*sstep(-6.,3.,x+2.);
 float shock=exp(-abs(wake-.55)*7.)*step(x,.6);col+=uC*shock*1.1+uB*step(wake,.55)*step(x,0.)*.22;
 // The runway: hard chevrons racing down a lit lane.
 float road=past(.78-abs(y)),c=fract((x-abs(y)*.8)*.95-uTime*2.6),chev=past(min(c-.18,.55-c)*1.0)*road*step(0.,x);
 col=mix(col,uB*.30+vec3(.01,.02,.05),road*step(0.,x)*.7);col+=uC*chev*(.9+.5*exp(-x*.4))+uA*line(abs(y)-.86,.022)*step(-.2,x)*1.4+uC*line(abs(y)-.98,.008)*step(-.2,x);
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
  super(fx, i, spec, [WHITE, AZURE, CYAN]); this.f = {uDir:{value:new T.Vector2(1, 0)}, uBlast:{value:9}}; this.floor(RUNWAY, {extra:this.f});
  this.quills = this.pieces(quill(), LIGHTBLADE, {capacity:28}); this.gates = this.pieces(starFrame(), LIGHTBLADE, {capacity:10});
  this.cones = this.pieces(lathe([[.05, 0, 0], [.42, -.28, 0], [.78, -.65, .5], [1, -1, 1]], [14, 20, 28][this.tier]), BOOM, {capacity:3, order:17, glass:true}); this.release = .75; this.trail = [];
 }
 begin() { this.blast = 9; this.trail.length = 0; this.gone0 = 0; this.boom = 0; const n = this.fx.facing(this.i); this.dx = n.x; this.dz = n.z; }
 frame(raw, me, foe) {
  const {clock:c, time:t, still, spec} = this, {x, z} = me.pos, y = floorAt(x, z), n = this.fx.facing(this.i), speed = Math.hypot(me.vel.x, me.vel.z), go = still ? 0 : inOut(span(c, spec.hold-.45, spec.hold-.1)), fade = 1-inOut(this.gone); this.blast += raw;
  const k = 1-Math.exp(-raw*10), tx = go > .9 && speed > 2 && this.on ? me.vel.x/speed : n.x, tz = go > .9 && speed > 2 && this.on ? me.vel.z/speed : n.z; if (this.on) { this.dx = lerp(this.dx, tx, k); this.dz = lerp(this.dz, tz, k); } const L = Math.hypot(this.dx, this.dz) || 1, dx = this.dx/L, dz = this.dz/L;
  this.f.uDir.value.set(dx, dz); this.f.uBlast.value = still ? 9 : this.blast;
  // Wings of light: six quills a side, opening wide then sweeping flat for the dash.
  const open = still ? .8 : back(span(c, .25, .75), 1.5)*fade, sweep = lerp(.35, 1.18, go), yaw = Math.atan2(dx, dz);
  m0.compose(v.set(x-dx*.25, y+.5, z-dz*.25), q.setFromEuler(eul.set(0, yaw, 0)), one);
  if (open > .01) for (const s of [-1, 1]) for (let j = 0; j < 6; j++) {
   const u = j/5, beat = still ? 0 : Math.sin(t*7-j*.4)*.05*(1-go), len = (2.9-u*1.15)*open*(1-.25*go), up = lerp(1.05-u*.95, .28-u*.12, go)+beat;
   m1.compose(v.set(s*.45, .05-u*.05, -.1), q.setFromEuler(eul.set(-sweep*(.75+u*.35)*(1-go*.05), 0, -s*(Math.PI/2-up), 'YXZ')), w.set(1.5, len, 1.5)).premultiply(m0); this.quills.put(m1, j%2 ? CYAN : WHITE, .35+.5*go);
  }
  // Star gates down the runway; he goes through them.
  const far = Math.min(4.6, Math.hypot(foe.pos.x-x, foe.pos.z-z)+1.4), ox = go < .5 ? x : this.ox, oz = go < .5 ? z : this.oz, gx = go < .5 ? dx : this.gx, gz = go < .5 ? dz : this.gz; this.ox = ox; this.oz = oz; this.gx = gx; this.gz = gz;
  const gates = this.tier ? 5 : 3;
  for (let j = 0; j < gates; j++) {
   const d = 1.25+j*(far-1)/gates, px = ox+gx*d, pz = oz+gz*d; if (px*px+pz*pz > 34) continue;
   const passed = go > .5 && (x-px)*gx+(z-pz)*gz > 0, k = still ? .8 : back(span(c, .45+j*.09, .75+j*.09), 1.4)*fade; if (passed && !(this.gone0 & 1<<j)) { this.gone0 |= 1<<j; this.fx.ring(px, pz, CYAN, .3, 2.2, .35, .9); }
   if (k <= .01 || this.gone0 & 1<<j) continue; const s = (1.15+.12*j)*k*(1-.35*go), gy = floorAt(px, pz)+.55+s*.35;
   m1.compose(v.set(px, gy, pz), q.setFromUnitVectors(UP, w.set(gx, 0, gz)), w2.set(s, 1.2, s)).multiply(m2.makeRotationY(still ? 0 : (j%2 ? -1 : 1)*(1-span(c, .45+j*.09, 1.2))*2.4)); this.gates.put(m1, j%2 ? RED : CYAN, .2+.6*Math.exp(-Math.max(0, c-.5-j*.09)*4)*(go < .9 ? 1 : .4)+.5*Math.max(0, Math.sin(t*9-j*1.2))**4);
  }
  // Compressed air stacked on the nose while he runs.
  if (!still && go > .2) for (let j = 0; j < 3; j++) { const ph = (t*2.4+j/3)%1, s = (.75+ph*1.1)*go*fade; this.cones.put(this.cones.aim(x+dx*(.95-ph*1.5), y+.42, z+dz*(.95-ph*1.5), dx, .02, dz, s, 1.25*s, s), j%2 ? CYAN : WHITE, (1-ph)*Math.min(1, ph*6)*go*fade*(this.on ? 1 : .4)); }
  // Afterimages: a star frame left hanging where he was.
  if (!still && go > .8 && this.on) { const last = this.trail[0]; if (!last || Math.hypot(last.x-x, last.z-z) > .55) { this.trail.unshift({x, z, dx, dz, age:0}); if (this.trail.length > 4) this.trail.pop(); this.fx.jet(ENERGY, x-dx*.6, y+.4, z-dz*.6, -dx, -dz, .35, 34, 11, 2, .35, CYAN, .04); } }
  for (let j = this.trail.length-1; j >= 0; j--) { const g = this.trail[j]; g.age += raw; const k = 1-g.age/.45; if (k <= 0) { this.trail.splice(j, 1); continue; } m1.compose(v.set(g.x, floorAt(g.x, g.z)+.45, g.z), q.setFromUnitVectors(UP, w.set(g.dx, 0, g.dz)), w2.set(.95*k+.1, .8, .95*k+.1)); this.gates.put(m1, CYAN, .9*k); }
  // The blast: quills thrown out as a ten-pointed star.
  if (this.blast < .5) { const u = this.blast/.5, N = this.big ? 14 : 7; for (let j = 0; j < N; j++) { const a = j*TAU/N, s = (this.big ? 2.7 : 1.5)*(1-u)**.5, d = .5+out3(u)*(this.big ? 2.6 : 1.3); this.quills.put(this.quills.aim(this.bx+Math.cos(a)*d, this.by+.2+(j%2)*.5*(1-u), this.bz+Math.sin(a)*d, Math.cos(a), .18+(j%2)*.35, Math.sin(a), 1.9*(1-u), s, 1.9*(1-u)), [WHITE, CYAN, RED][j%3], .85*(1-u)); } }
  if (!still && go > .9 && !this.boom) { this.boom = 1; this.fx.shake(.6); this.fx.ring(x, z, CYAN, .5, 5.5, .6, 1.3); this.fx.jet(ENERGY, x-dx*.7, y+.35, z-dz*.7, -dx, -dz, .7, 110, 15, 3.5, .5, CYAN, .045); this.fx.dust(x-dx, z-dz, 9, 2.2, [.5, .68, .95]); this.fx.light(1, x, y+.9, z, CYAN, 60, .4); }
 }
 impact(e) {
  const {fx} = this, y = floorAt(e.x, e.z)+.45, rgb = e.blocked ? [.5, .85, 1] : WHITE; this.hitAge = 0; this.big = !e.blocked; this.blast = 0; this.bx = e.x; this.by = y; this.bz = e.z; this.u.uHit.value.set(e.x, e.z, 0, 1);
  fx.shake(e.blocked ? .5 : 1); fx.sprite(SPRITE.STAR, e.x, y+.3, e.z, rgb, e.blocked ? 1.2 : 2.4, .4, .14, 1); fx.spray(ENERGY, e.x, y, e.z, e.blocked ? 50 : 190, 16, 7, .6, CYAN, .04); fx.ring(e.x, e.z, CYAN, .4, e.blocked ? 2.8 : 6, .6, 1.3); fx.light(0, e.x, y+1, e.z, rgb, e.blocked ? 30 : 80, .4);
  if (e.blocked) fx.chips(SPRITE.HEXCHIP, e.x, y, e.z, 12, rgb, .18, 5); else { fx.chips(SPRITE.SHARD, e.x, y, e.z, 18, CYAN, .22, 8); fx.crack(e.x, e.z, CYAN, 2.4, 1.2); }
 }
}
const UP = new T.Vector3(0, 1, 0);
