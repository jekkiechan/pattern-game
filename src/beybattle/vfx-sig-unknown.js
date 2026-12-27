// THE UNKNOWN · Black Hole. The dish goes out like a lamp, a hole opens in the middle of it, and
// the same dark figure is suddenly standing everywhere round the rim. The bright ring is exactly
// where the rules bite (HOLE_R); the ring closing on it is the time left to get out.
import * as T from 'three';
import {Signature, TAU, clamp, lerp, hash, out3, inOut, back, span, lathe, weld, place} from './vfx-sig-kit.js';
import {SPRITE} from './vfx-shaders.js';
import {ENERGY} from './vfx-particles.js';
import {HOLE_R, HOLE_EXIT} from './signature-rules.js';
import {SPECIALS} from './roster.js';
import {surfaceY} from './surface.js';

const NIGHT = [.05, .045, .11], VEIL = [.44, .39, .82], LIGHT = [.93, .90, 1], RIM = 5.7;
const v = new T.Vector3(), w = new T.Vector3(), m = new T.Matrix4();
const floorAt = (x, z) => surfaceY(Math.min(6, Math.hypot(x, z)));

const NOTHING = `
uniform float uHole,uLeft,uSnap,uUrge,uPlay;
vec4 lay(vec2 p,float r){
 float d=r-uHole,ang=atan(p.y,p.x)/TAU,fall=log(r+.25),seen=step(.03,uHole);
 vec3 col=vec3(.005,.004,.012);
 // Whatever light is left winds inward and is stretched thin on the way.
 float n=noise(vec2(ang*2.+fall*.55-uTime*.10,fall*.62+uTime*.34)).r,n2=noise(vec2(ang*5.+fall*1.3-uTime*.22,fall*1.5+uTime*.62)).g;
 float near=exp(-max(d,0.)*.95),flow=pow(clamp(n*1.25,0.,1.),3.)*1.5+pow(clamp(n2*1.15,0.,1.),4.);
 float side=1.+.45*cos((ang-.12)*TAU);
 col+=mix(uB,uC,near)*flow*(.05+1.15*near)*side*seen;
 // Past the edge: nothing, with a few faint lines going down.
 float in_=sstep(.03,-.03,d)*seen,deep=abs(fract(fall*2.1+uTime*.8)-.5);
 col*=1.-in_;col+=uB*in_*sstep(.47,.5,deep)*.10*sstep(.2,1.4,r);
 col+=uC*seen*(line(d,.055)*2.3+exp(-abs(d)*13.)*.5+line(d-.24,.014)*.7);
 // The time left.
 float R=mix(uHole,${RIM.toFixed(1)},uLeft);vec3 warn=mix(uC,vec3(1.,.34,.13),uUrge);
 col+=warn*uPlay*(line(r-R,.05+.04*uUrge)*1.7+exp(-abs(r-R)*9.)*.5);
 float wave=uSnap>0.?exp(-abs(r-uSnap*9.)*2.)*exp(-uSnap*3.6):0.;col+=uC*wave*2.;
 float k=sstep(0.,1.,uAge*6.-length(p-uAt.xz)*.62);
 return vec4(col*k,.97*k);
}`;
const HOLE = `
uniform float uSize;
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
// A robe, a head with nothing in it, a ring of light. `edge` is 1 on the ring only.
const shade = () => weld([
 [lathe([[.10, 1.62, 0], [.44, 1.48, 0], [.56, 1.2, 0], [.66, .5, 0], [.95, -.5, 0]], 9)], [lathe([[0, 2.30, 0], [.24, 2.18, 0], [.33, 1.95, 0], [.24, 1.72, 0], [0, 1.6, 0]], 9)],
 [lathe([[.335, 0, 1], [.40, .012, 1], [.45, 0, 1], [.40, -.012, 1]], 26, {closed:true}), place(0, 1.95, .1, Math.PI/2)]
]);
const SHADE = `vec3 finish(vec3 N,vec3 V,vec3 tint){float f=pow(inv(clamp(dot(N,V),0.,1.)),3.);return vec3(.004,.003,.010)+uB*f*.32+uC*step(.5,vE)*vT.w;}`;

export class UnknownSignature extends Signature {
 constructor(fx, i, spec) {
  super(fx, i, spec, [NIGHT, VEIL, LIGHT]); const n = value => ({value});
  this.f = {uHole:n(0), uLeft:n(0), uSnap:n(0), uUrge:n(0), uPlay:n(0)}; this.floor(NOTHING, {order:9, extra:this.f});
  this.h = {uSize:n(1)}; this.hole = this.card(HOLE, {order:19, extra:this.h});
  this.shades = this.pieces(shade(), SHADE, {capacity:[9, 13, 17][this.tier]}); this.release = .75;
 }
 begin() { this.shut = false; this.opened = false; }
 frame(raw, me, foe) {
  const {clock:c, time:t, still, f, fx} = this, cam = fx.camera, blade = me.blade, hold = this.spec.hold;
  const open = still ? 1 : back(span(c, hold-.56, hold-.1), 1.1), closing = this.on || still ? 0 : inOut(span(this.off, 0, .15)), left = this.on && !still ? clamp(blade.specialTime/SPECIALS.hole.duration, 0, 1) : 0, inside = Math.hypot(foe.pos.x, foe.pos.z) < HOLE_R;
  this.u.uOther.value.z = 0;   // the whole dish is the hole's, so nobody has to guess at half a ring
  f.uHole.value = HOLE_R*open*(1-closing); f.uLeft.value = left; f.uSnap.value = still ? 0 : this.off; f.uPlay.value = still || !this.on ? 0 : clamp((c-hold+.2)/.2, 0, 1); f.uUrge.value = this.on && inside && blade.specialTime < HOLE_EXIT ? 1 : 0;
  // It hangs in the air for the cut-in, then sinks and becomes the floor.
  const grow = still ? 0 : back(span(c, .42, .95), 1.2), sink = inOut(span(c, hold-.54, hold-.14)), s = 3.7*grow*(1-.45*sink); this.hole.visible = s > .02 && sink < 1; this.h.uSize.value = 1-sink**3;
  if (this.hole.visible) { m.copy(cam.matrixWorld).setPosition(0, lerp(2.3, .2, sink), 0); this.hole.matrix.copy(m).scale(v.set(s*(1+.25*sink), s*(1-.72*sink), 1)); this.hole.matrixWorld.copy(this.hole.matrix); }
  this.watch(c, still); if (still) return;
  if (!this.opened && c > hold-.54) { this.opened = true; fx.shake(.45); fx.light(1, 0, 1.4, 0, LIGHT, 40, .6); }
  if (!this.on) { if (!this.shut) { this.shut = true; fx.shake(.3); fx.ring(0, 0, LIGHT, .2, 5.6, .55, .8); } return; }
  if (open > .1) this.infall(t, foe);
 }
 // It is everywhere: the figures stand all the way round, except between you and the fight.
 watch(c, still) {
  const {shades} = this, n = shades.capacity, cam = this.fx.camera.position, look = Math.atan2(cam.z, cam.x), gone = inOut(this.gone);
  for (let j = 0; j < n; j++) {
   const a = (j+.5)/n*TAU, front = Math.cos(a-look), clear = clamp((.12-front)/.18, 0, 1), up = (still ? 1 : back(span(c, .35+hash(j)*.6, .85+hash(j)*.6), 1.2))*clear*(1-gone); if (up < .02) continue;
   const r = 6.75, size = 1.28+.22*hash(j+40), x = Math.cos(a)*r, z = Math.sin(a)*r, sway = still ? 0 : Math.sin(this.time*1.3+j*1.7)*.05;
   shades.put(shades.at(x, lerp(-1.2, 1.35, up), z, .16+.12*(1-this.f.uLeft.value)*(this.on ? 1 : 0), Math.atan2(-x, -z)+sway, sway, size, size*up, size), NIGHT, 1.5+.5*hash(j+9));
  }
 }
 // Threads of light fall in from the rim, and off the rival for as long as it is being pulled.
 infall(t, foe) {
  const {sparks} = this.fx, n = [7, 16, 26][this.tier], spin = this.fx.fighters[this.i].blade.cfg.spin;
  for (let j = 0; j < n; j++) {
   const beat = t*(.75+.4*hash(j))+hash(j+20), u = beat%1, seed = j+Math.floor(beat)*13, a0 = hash(seed)*TAU, at = k => { const q = clamp(k, 0, 1), r = lerp(5.5, HOLE_R+.05, q*q), a = a0+spin*q*q*1.9; return [Math.cos(a)*r, surfaceY(r)+.10+.5*hash(seed+3)*(1-q), Math.sin(a)*r]; };
   const p = at(u-.09), q = at(u); sparks.segment(...p, ...q, .026, .85*Math.sin(u*Math.PI), LIGHT, false);
  }
  const {x, y, z} = foe.pos, r = Math.hypot(x, z); if (r < .5) return;
  for (let j = 0; j < (this.tier ? 9 : 5); j++) {
   const u = (t*2.2+j*.37)%1, side = (hash(j)-.5)*1.1*(1-u), k0 = lerp(.55, r, u*.9)/r, k1 = Math.min(1, k0+.35/r), px = -z/r*side, pz = x/r*side, h = y+.15+.55*hash(j+5);
   sparks.segment(x*(1-k0)+px, h, z*(1-k0)+pz, x*(1-k1)+px*.7, h*.85, z*(1-k1)+pz*.7, .03, .9*Math.sin(u*Math.PI), LIGHT, false);
  }
 }
 impact(e) {
  const {fx} = this, y = floorAt(e.x, e.z)+.5, rgb = e.blocked ? [.5, .85, 1] : LIGHT; this.hitAge = 0;
  fx.shake(e.blocked ? .5 : .95); fx.sprite(SPRITE.STAR, e.x, y+.3, e.z, LIGHT, 2.8, .2, .1, 1); fx.ring(0, 0, LIGHT, .2, 6.4, .6, 1); fx.ring(0, 0, VEIL, .2, 4.8, .75, .9, .1);
  fx.spray(ENERGY, e.x, y, e.z, 130, 15, 5, .55, rgb, .036); fx.chips(e.blocked ? SPRITE.HEXCHIP : SPRITE.SHARD, e.x, y, e.z, 14, e.blocked ? rgb : VEIL, .2, 6); fx.light(0, e.x, y+1, e.z, rgb, 65, .4);
 }
}
