// Building blocks shared by every arena: one tiling noise texture, a geometry batcher
// that bakes light into vertices, and single-draw-call crowds, beams, particles and skies.
// All shaders read the same uniform objects, so the stadium updates each value once.
import * as T from 'three';

export const TAU = Math.PI*2;
export const FLOOR_Y = -1.6;    // stage level: the dish stands on this
export const linear = (hex, gain=1) => new T.Color(hex).multiplyScalar(gain);
export function seeded(n) {
 return () => { n = n+0x6D2B79F5 | 0; let t = Math.imul(n^n>>>15, n|1); t ^= t+Math.imul(t^t>>>7, t|61); return ((t^t>>>14)>>>0)/4294967296; };
}

// ---------------------------------------------------------------- noise
// R,G: two cloud fields. B: distance to cell walls (cracks). A: fine grain.
const NOISE = 256;
let noiseBytes = null;
function noiseData() {
 if (noiseBytes) return noiseBytes;
 const rand = seeded(7), out = new Uint8Array(NOISE*NOISE*4), cells = 9;
 const lattice = Float32Array.from({length:NOISE*NOISE}, rand), sites = Array.from({length:cells*cells}, () => [rand(), rand()]);
 const value = (x, y, period, seed) => {
  const i = Math.floor(x), j = Math.floor(y), u = x-i, v = y-j, s = u*u*(3-2*u), t = v*v*(3-2*v);
  const at = (a, b) => lattice[((a%period)+seed+((b%period)+seed)*NOISE) & 65535];
  return (at(i, j)*(1-s)+at(i+1, j)*s)*(1-t)+(at(i, j+1)*(1-s)+at(i+1, j+1)*s)*t;
 };
 const clouds = (x, y, seed) => { let sum = 0, amp = .5; for (let o = 0; o < 5; o++) { const p = 4<<o; sum += amp*value(x*p, y*p, p, seed+o*37); amp *= .5; } return sum/.97; };
 for (let y = 0; y < NOISE; y++) for (let x = 0; x < NOISE; x++) {
  const u = x/NOISE, v = y/NOISE, k = (y*NOISE+x)*4, cx = Math.floor(u*cells), cy = Math.floor(v*cells);
  let near = 9, next = 9;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
   const s = sites[(cx+i+cells)%cells+((cy+j+cells)%cells)*cells], d = Math.hypot(cx+i+s[0]-u*cells, cy+j+s[1]-v*cells);
   if (d < near) { next = near; near = d; } else if (d < next) next = d;
  }
  out[k] = clouds(u, v, 3)*255; out[k+1] = clouds(u, v, 91)*255; out[k+2] = Math.min(1, next-near)*255; out[k+3] = rand()*255;
 }
 return noiseBytes = out;
}
// Smooth cloud sample for building terrain on the CPU; repeats every 1 unit.
export function cloud(u, v, channel=0) {
 const d = noiseData(), x = (u-Math.floor(u))*NOISE, y = (v-Math.floor(v))*NOISE, i = x|0, j = y|0, s = x-i, t = y-j;
 const at = (a, b) => d[((b&255)*NOISE+(a&255))*4+channel]/255;
 return (at(i, j)*(1-s)+at(i+1, j)*s)*(1-t)+(at(i, j+1)*(1-s)+at(i+1, j+1)*s)*t;
}
export function noiseTexture() {
 const t = new T.DataTexture(noiseData(), NOISE, NOISE); t.wrapS = t.wrapT = T.RepeatWrapping;
 t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
 return t;
}

// ---------------------------------------------------------------- shader plumbing
const SHARED = `
uniform float uTime,uMotion,uExcite,uCheer,uFogK,uDim;uniform vec3 uFlash,uFog;uniform sampler2D uNoise;
const float TAU=6.2831853;const float FLOOR_Y=${FLOOR_Y.toFixed(2)};
float hash(float n){return fract(sin(n*91.345)*4745.5453);}
float hash2(vec2 p){return fract(sin(dot(p,vec2(12.71,31.17)))*4375.5453);}
varying vec3 vW;
`;
// MIRROR draws the same mesh upside-down below the floor; the glossy floor on top is
// see-through, which gives true reflections for the price of one extra draw.
const VERTEX = `vec4 place(vec3 w){
#ifdef MIRROR
 w.y=2.*FLOOR_Y-w.y;
#endif
 vW=w;return projectionMatrix*viewMatrix*vec4(w,1.);}
`;
const FRAGMENT = `void finish(vec3 c,float a){
 float d=distance(vW,cameraPosition),clear=exp(-d*uFogK);
#ifdef GLOWING
 c*=clear;
#else
 c=mix(uFog,c,clear);
#endif
#ifdef MIRROR
 float t=(FLOOR_Y-cameraPosition.y)/(vW.y-cameraPosition.y);
 if(t<0.||t>1.||length(mix(cameraPosition.xz,vW.xz,t))>MIRROR)discard;
#endif
 gl_FragColor=vec4(c*uDim,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`;
export class Kit {
 constructor(arena, look, {tier, motion}, uniforms) {
  Object.assign(this, {arena, look, tier, motion, u:uniforms, group:new T.Group(), extras:[], spinners:[], rand:seeded(arena.id.length*977+arena.id.charCodeAt(0))});
 }
 pick(...byTier) { return byTier[this.tier]; }
 between(a, b) { return a+this.rand()*(b-a); }
 add(mesh, {extra=false, order=0}={}) { mesh.frustumCulled = false; mesh.renderOrder = order; this.group.add(mesh); if (extra) this.extras.push(mesh); return mesh; }
 spin(mesh, speed) { mesh.userData.turn = speed; this.spinners.push(mesh); }
 shader(vertex, fragment, {uniforms={}, glow=false, ...options}={}) {
  const m = new T.ShaderMaterial({vertexShader:SHARED+VERTEX+vertex, fragmentShader:SHARED+FRAGMENT+fragment, ...options});
  m.uniforms = {...this.u, ...uniforms};   // by reference: shared values update everywhere
  if (glow) { m.defines.GLOWING = 1; m.transparent = true; m.depthWrite = false; m.blending = T.AdditiveBlending; }
  return m;
 }
 // Reflection copy of a mesh, visible only through the floor disc of the given radius.
 mirror(mesh, radius) {
  if (this.tier < 1) return null;
  const m = mesh.material, twin = this.shader('', '', {}); twin.vertexShader = m.vertexShader; twin.fragmentShader = m.fragmentShader; twin.uniforms = m.uniforms;
  twin.defines = {...m.defines, MIRROR:radius.toFixed(1)}; twin.side = m.side === T.FrontSide ? T.BackSide : m.side;
  twin.transparent = m.transparent; twin.depthWrite = m.depthWrite; twin.blending = m.blending;
  const copy = new T.Mesh(mesh.geometry, twin); copy.matrixAutoUpdate = false; copy.matrix = mesh.matrix; copy.matrixWorldAutoUpdate = true;
  return this.add(copy, {extra:true, order:-2});
 }
 batch(lit=true) { return new Batch(lit ? this.look.bake : null); }
 // Distant scenery: light is already in the vertices, plus grain, fresnel edge and flash.
 scenery(batch, {grain=.5, scale=.05, edge='#000', gloss=0, relief=0, veins='#000'}={}) {
  const material = this.shader(`attribute vec3 color;varying vec3 vC,vN;void main(){vC=color;vN=mat3(modelMatrix)*normal;gl_Position=place((modelMatrix*vec4(position,1.)).xyz);}`,
   `varying vec3 vC,vN;uniform float uGrain,uScale,uGloss,uRelief;uniform vec3 uEdge,uVeins;void main(){
    vec3 n=normalize(vN),v=normalize(cameraPosition-vW);vec2 q=abs(n.y)>.7?vW.xz:vec2(vW.x+vW.z,vW.y);
    float g=texture2D(uNoise,q*uScale).r*.65+texture2D(uNoise,q*uScale*5.3).g*.35;
    vec3 c=vC*mix(1.,.25+1.5*g,uGrain);
    c*=1.+uRelief*(g-texture2D(uNoise,q*uScale+.013).r*.65-texture2D(uNoise,q*uScale*5.3+.03).g*.35);   // embossed grain, lit from one side
    vec3 m=reflect(-v,n);c+=uEdge*(pow(1.-abs(dot(n,v)),3.)*(.5+g)+uGloss*pow(.5+.5*sin(dot(m,vec3(5.,4.,3.6))+g*3.),5.)*.55);
    float far=smoothstep(19.,26.,length(vW.xz));if(far*uVeins.r>0.)c+=uVeins*far*pow(smoothstep(.10,.0,texture2D(uNoise,q*uScale*.45).b),2.)*smoothstep(.5,.62,texture2D(uNoise,q*uScale*.11+.3).r)*exp(-max(0.,vW.y)*.06);
    c+=uFlash*(vC*.6+.02)*exp(-length(vW)*.05);finish(c,1.);}`,
   {uniforms:{uGrain:{value:grain}, uScale:{value:scale}, uEdge:{value:linear(edge)}, uGloss:{value:gloss}, uRelief:{value:relief}, uVeins:{value:linear(veins, 1.6)}}});
  return this.add(new T.Mesh(batch.geometry(), material));
 }
 sky(glsl) {
  const material = this.shader('varying vec3 vD;void main(){vD=position;gl_Position=place((modelMatrix*vec4(position,1.)).xyz);}',
   `varying vec3 vD;${glsl}
   void main(){vec3 d=normalize(vD);gl_FragColor=vec4((sky(d)+uFlash*.02)*uDim,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`, {side:T.BackSide, depthWrite:false});
  material.defines.DETAIL = this.tier;
  return this.add(new T.Mesh(new T.SphereGeometry(190, 32, 20), material), {order:5});   // after everything solid, so only the sky you can see is painted
 }
 // Instanced spectators. spots: flat [x,y,z,...] of their feet. style: 0 people, 1 holograms.
 crowd(spots, {style=0, sticks=['#4fc4ff', '#ff9a3d'], light=1}={}) {
  const n = spots.length/3, random = new Float32Array(n*4), quad = new T.PlaneGeometry(1.35, 1.7).translate(0, .82, 0), g = new T.InstancedBufferGeometry();
  for (let i = 0; i < n*4; i++) random[i] = this.rand();
  g.index = quad.index; g.attributes = quad.attributes; g.instanceCount = n;
  g.setAttribute('iPos', new T.InstancedBufferAttribute(new Float32Array(spots), 3)); g.setAttribute('iRnd', new T.InstancedBufferAttribute(random, 4));
  const atlas = new T.CanvasTexture(crowdAtlas()); atlas.anisotropy = 2;
  const material = this.shader(`attribute vec3 iPos;attribute vec4 iRnd;varying vec2 vUv;flat varying vec4 vR;varying float vLit;
   void main(){
    vec2 f=normalize(cameraPosition.xz-iPos.xz);vec3 right=vec3(f.y,0.,-f.x);
    float energy=clamp(uExcite*.45+uCheer,0.,1.),angle=atan(iPos.z,iPos.x);
    float wave=smoothstep(.75,1.,sin(angle*2.-uTime*3.))*uCheer*uMotion;
    float up=step(iRnd.y,.16+energy*.6+wave),back=step(0.,dot(f,iPos.xz));
    float hop=abs(sin(uTime*(4.+2.5*iRnd.z)+iRnd.x*TAU))*energy*step(iRnd.w,.25+energy)*uMotion;
    float size=.86+.3*iRnd.z;vec3 p=iPos+right*(position.x*size+sin(uTime*1.7+iRnd.x*TAU)*.05*uMotion*position.y);
    p.y+=position.y*size+hop*.42+wave*.4;
    float row=back>.5?2.:up;vUv=vec2((floor(iRnd.x*3.99)+uv.x)/4.,1.-(row+1.-uv.y)/3.);
    vR=iRnd;vLit=(1.2-min(1.,length(iPos.xz)/70.))*(1.-.55*back);gl_Position=place(p);}`,
   `varying vec2 vUv;flat varying vec4 vR;varying float vLit;uniform sampler2D uAtlas;uniform vec3 uStickA,uStickB;uniform float uLight;
   vec3 hue(float h){return .5+.5*cos(TAU*(h+vec3(0.,.33,.67)));}
   void main(){vec4 t=texture2D(uAtlas,vUv);if(t.a<.45)discard;t.rgb/=t.a;
    float stick=smoothstep(.55,.85,min(t.r,min(t.g,t.b)));vec3 team=vR.z>.5?uStickA:uStickB;
#if STYLE==1
    float body=max(t.r,max(t.g,t.b)),rise=vUv.y*3.-floor(vUv.y*3.),scan=.8+.2*sin(vW.y*70.-uTime*5.*uMotion),rim=smoothstep(1.,.5,t.a);   // projected figures fade out at the feet
    vec3 c=mix(vec3(.02,.05,.07),team,.55)*(.03+.26*body*body)*smoothstep(.02,.8,rise)*scan*(.7+uExcite*.4)+team*(rim*.5+stick*2.);
#else
    vec3 plain=mix(vec3(.10,.12,.17),hue(vR.z*7.)*.5,.35),shirt=vR.x>.45?team*.42+.02:plain,skin=mix(vec3(.62,.36,.22),vec3(.17,.08,.045),vR.w*vR.w);
    vec3 c=(shirt*t.r+skin*t.g+vec3(.05,.045,.06)*(t.b*2.))*(1.-stick)*uLight*vLit*(.22+.42*smoothstep(.25,.95,vUv.y*3.-floor(vUv.y*3.)));c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.78);
    c+=uFlash*(shirt*t.r+skin*t.g)*.4+team*stick*3.4*(.6+.4*uExcite);
#endif
    finish(c,1.);}`, {uniforms:{uAtlas:{value:atlas}, uStickA:{value:linear(sticks[0])}, uStickB:{value:linear(sticks[1])}, uLight:{value:light}}, side:T.DoubleSide});
  material.defines.STYLE = style;
  return this.add(new T.Mesh(g, material));
 }
 // Camera flashes popping in the crowd while it cheers.
 cameraFlashes(spots, count) {
  const pos = []; for (let i = 0; i < count; i++) { const k = Math.floor(this.rand()*spots.length/3)*3; pos.push(spots[k], spots[k+1]+1.3, spots[k+2]); }
  return this.points(pos, `vec3 p=position;float cell=floor(uTime*5.+iR.x*9.);float on=uMotion*step(hash(cell*.37+iR.y*9.),uCheer*.22+uExcite*.012);
   a=on*(1.-fract(uTime*5.+iR.x*9.));size=1.5;tone=vec3(2.6,2.9,3.4);`, {star:true});
 }
 // Point sprites. `glsl` sets p (world position), size, a (alpha) and tone from iR randoms.
 points(positions, glsl, {star=false}={}) {
  const g = new T.BufferGeometry(), n = positions.length/3, r = new Float32Array(n*4); for (let i = 0; i < n*4; i++) r[i] = this.rand();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3)); g.setAttribute('iR', new T.BufferAttribute(r, 4));
  const view = {value:new T.Vector4()}, material = this.shader(`attribute vec4 iR;uniform vec4 uView;varying vec3 vTone;varying float vA;
   void main(){float size=.1,a=1.;vec3 tone=vec3(1.);${glsl} gl_Position=place(p);float d=max(.1,gl_Position.w);
    vTone=tone;vA=a*smoothstep(1.5,4.,d);gl_PointSize=min(uView.w*.06,size*projectionMatrix[1][1]*uView.w*.5/d);if(vA<.003)gl_Position=vec4(2.,2.,2.,1.);}`,
   `varying vec3 vTone;varying float vA;void main(){vec2 q=gl_PointCoord*2.-1.;float d=length(q);
    float m=${star ? 'max(exp(-d*d*9.),.8*max(0.,1.-d)*exp(-abs(q.x*q.y)*60.))' : 'smoothstep(1.,.25,d)'};finish(vTone*m*vA,1.);}`, {glow:true, uniforms:{uView:view}});
  const mesh = new T.Points(g, material); mesh.onBeforeRender = renderer => renderer.getCurrentViewport(view.value);
  return this.add(mesh, {extra:true, order:3});
 }
 // Soft volumetric light shafts: [{from:[x,y,z], to:[x,y,z], color, width, sweep}]
 beams(list) {
  const cone = new T.CylinderGeometry(1, 1, 1, this.pick(8, 12, 16), 1, true).translate(0, .5, 0), g = new T.InstancedBufferGeometry(), n = list.length;
  g.index = cone.index; g.attributes = cone.attributes; g.instanceCount = n;
  const attribute = (name, size, pick) => g.setAttribute(name, new T.InstancedBufferAttribute(Float32Array.from(list.flatMap(pick)), size));
  attribute('iFrom', 3, b => b.from); attribute('iTo', 3, b => b.to); attribute('iTone', 3, b => linear(b.color, b.gain ?? .3).toArray()); attribute('iShape', 3, b => [b.width, b.sweep ?? 0, this.rand()*TAU]);
  const material = this.shader(`attribute vec3 iFrom,iTo,iTone,iShape;varying vec3 vN,vTone;varying float vL;
   void main(){float t=uTime*.45*uMotion+iShape.z;vec3 to=iTo+vec3(sin(t),0.,cos(t*.83))*iShape.y;
    vec3 d=normalize(to-iFrom),s=normalize(cross(d,vec3(.13,0.,1.))),q=cross(s,d);float l=position.y;
    vN=s*normal.x+q*normal.z;vL=l;vTone=iTone;
    gl_Position=place(mix(iFrom,to,l)+(s*position.x+q*position.z)*mix(.18,1.,l)*iShape.x);}`,
   `varying vec3 vN,vTone;varying float vL;void main(){vec3 v=normalize(cameraPosition-vW);float d=distance(cameraPosition,vW);
    float soft=abs(dot(normalize(vN),v));finish(vTone*soft*soft*pow(1.-vL,1.4)*smoothstep(3.,12.,d)*(.8+.4*uExcite+uCheer*.4),1.);}`, {glow:true, side:T.FrontSide});
  return this.add(new T.Mesh(g, material), {extra:true, order:2});
 }
 // Instanced towers: `glsl` defines vec3 facade(vec2 uv,vec3 n,vec4 rnd,vec3 size) in world units.
 towers(list, glsl) {
  const box = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), g = new T.InstancedBufferGeometry(), n = list.length;
  g.index = box.index; g.attributes = box.attributes; g.instanceCount = n;
  const attribute = (name, size, pick) => g.setAttribute(name, new T.InstancedBufferAttribute(Float32Array.from(list.flatMap(pick)), size));
  attribute('iPos', 4, b => [b.x, b.y, b.z, b.turn]); attribute('iSize', 3, b => [b.w, b.h, b.d]); attribute('iRnd', 4, () => [this.rand(), this.rand(), this.rand(), this.rand()]);
  const material = this.shader(`attribute vec4 iPos,iRnd;attribute vec3 iSize;varying vec2 vF;varying vec3 vN;flat varying vec3 vS;flat varying vec4 vR;
   void main(){vec3 q=position*iSize;float c=cos(iPos.w),s=sin(iPos.w);mat2 m=mat2(c,s,-s,c);
    vF=abs(normal.y)>.5?q.xz:vec2(abs(normal.x)>.5?q.z:q.x,q.y);vN=normal;vS=iSize;vR=iRnd;
    q.xz=m*q.xz;gl_Position=place(q+iPos.xyz);}`,
   `varying vec2 vF;varying vec3 vN;flat varying vec3 vS;flat varying vec4 vR;${glsl}
   void main(){vec3 c=facade(vF,vN,vR,vS);c+=uFlash*.05*exp(-length(vW)*.03);finish(c,1.);}`);
  return this.add(new T.Mesh(g, material));
 }
}

// ---------------------------------------------------------------- geometry batching
const BOX = new T.BoxGeometry(1, 1, 1), HEX = new T.CylinderGeometry(1, 1, 1, 6), ROUND = new T.CylinderGeometry(1, 1, 1, 16), SPIKE = new T.CylinderGeometry(.04, 1, 1, 6), ROCK = new T.IcosahedronGeometry(1, 1);
export const SHAPES = {box:BOX, hex:HEX, round:ROUND, spike:SPIKE, rock:ROCK};
const mat4 = new T.Matrix4(), mat3 = new T.Matrix3(), turnQ = new T.Quaternion(), euler = new T.Euler(), vec = new T.Vector3(), nor = new T.Vector3(), siz = new T.Vector3(), shade = new T.Color();
// Collects primitives into one buffer. With a `bake` light the vertex colour is final
// (albedo x light + glow); without it colour stays albedo and `pbr` holds metal/rough/glow.
export class Batch {
 constructor(bake) { this.bake = bake; this.position = []; this.normal = []; this.color = []; this.pbr = []; this.uv = []; this.index = []; }
 vertex(p, n, tint, {glow=0, pbr=[0, .5, 0], u=0, v=0}={}) {
  this.position.push(p.x, p.y, p.z); this.normal.push(n.x, n.y, n.z); this.uv.push(u, v); this.pbr.push(pbr[0], pbr[1], pbr[2]);
  shade.copy(tint);
  if (this.bake) {
   const {sky, ground, key, dir, under} = this.bake, up = n.y*.5+.5, sun = Math.max(0, n.x*dir.x+n.y*dir.y+n.z*dir.z);
   const heat = under ? Math.exp(-Math.max(0, p.y-under.y)/under.fall)*(1-up*.75) : 0;
   for (const c of ['r', 'g', 'b']) shade[c] *= ground[c]*(1-up)+sky[c]*up+key[c]*sun+(under ? under.color[c]*heat : 0)+glow;
  }
  this.color.push(shade.r, shade.g, shade.b);
 }
 // Places a template shape. at/size: [x,y,z]; turn: euler angles.
 add(shape, {at=[0, 0, 0], size=[1, 1, 1], turn=[0, 0, 0], tint, glow=0, pbr}) {
  const base = this.position.length/3, {position, normal, uv} = shape.attributes;
  mat4.compose(vec.fromArray(at), turnQ.setFromEuler(euler.set(turn[0], turn[1], turn[2], 'YXZ')), siz.fromArray(size)); mat3.getNormalMatrix(mat4);
  for (let i = 0; i < position.count; i++) this.vertex(vec.fromBufferAttribute(position, i).applyMatrix4(mat4), nor.fromBufferAttribute(normal, i).applyMatrix3(mat3).normalize(), typeof tint === 'function' ? tint(vec, nor) : tint, {glow, pbr, u:uv?.getX(i), v:uv?.getY(i)});
  if (shape.index) for (const i of shape.index.array) this.index.push(base+i); else for (let i = 0; i < position.count; i++) this.index.push(base+i);
 }
 // Sweeps a [r,y] profile around Y with crisp edges: one material per profile segment.
 sweep(profile, materials, {a0=0, a1=TAU, segs=48, caps=null}={}) {
  for (let s = 0; s+1 < profile.length; s++) {
   const m = materials[s%materials.length]; if (!m) continue;
   const [r0, y0] = profile[s], [r1, y1] = profile[s+1], l = Math.hypot(r1-r0, y1-y0) || 1, nr = -(y1-y0)/l, ny = (r1-r0)/l, base = this.position.length/3;
   for (let i = 0; i <= segs; i++) {
    const a = a0+(a1-a0)*i/segs, c = Math.cos(a), z = Math.sin(a), arc = (a-a0)*(r0+r1)*.5; nor.set(c*nr, ny, z*nr);
    this.vertex(vec.set(c*r0, y0, z*r0), nor, m.tint, {...m, u:arc, v:0}); this.vertex(vec.set(c*r1, y1, z*r1), nor, m.tint, {...m, u:arc, v:l});
    if (i < segs) { const k = base+i*2; this.index.push(k, k+2, k+1, k+2, k+3, k+1); }
   }
  }
  if (caps) for (const [a, side] of [[a0, 1], [a1, -1]]) {
   const base = this.position.length/3, c = Math.cos(a), z = Math.sin(a), outline = profile.map(p => new T.Vector2(p[0], p[1])); nor.set(z*side, 0, -c*side);
   for (const p of profile) this.vertex(vec.set(c*p[0], p[1], z*p[0]), nor, caps.tint, caps);
   for (const f of T.ShapeUtils.triangulateShape(outline, [])) side > 0 ? this.index.push(base+f[0], base+f[1], base+f[2]) : this.index.push(base+f[0], base+f[2], base+f[1]);
  }
 }
 // Polar height field from r0 to r1; rings are spaced finer near the middle.
 terrain({r0, r1, rings, segs, height, tint}) {
  const base = this.position.length/3, e = .4, h = (x, z) => height(Math.hypot(x, z), Math.atan2(z, x), x, z);
  for (let j = 0; j <= rings; j++) for (let i = 0; i <= segs; i++) {
   const r = r0*Math.pow(r1/r0, j/rings), a = i%segs/segs*TAU, x = Math.cos(a)*r, z = Math.sin(a)*r, y = h(x, z);
   nor.set(h(x-e, z)-h(x+e, z), 2*e, h(x, z-e)-h(x, z+e)).normalize(); vec.set(x, y, z);
   this.vertex(vec, nor, tint(vec, nor, r));
   if (i < segs && j < rings) { const k = base+j*(segs+1)+i; this.index.push(k, k+1, k+segs+1, k+1, k+segs+2, k+segs+1); }
  }
 }
 geometry() {
  const g = new T.BufferGeometry();
  for (const [name, data, size] of [['position', this.position, 3], ['normal', this.normal, 3], ['color', this.color, 3], ['pbr', this.pbr, 3], ['uv', this.uv, 2]]) if (name !== 'pbr' || !this.bake) g.setAttribute(name, new T.Float32BufferAttribute(data, size));
  g.setIndex(this.index); return g;
 }
}
// Raked seating: builds the steps and fills `spots` with a place for each spectator.
export function terrace(kit, batch, spots, {r, y, rows, depth=1.15, rise=.56, a0=0, a1=TAU, aisles=0, tint, trim=null, segs=64}) {
 const spacing = kit.pick(2.1, 1.35, .98), step = {tint:linear(tint)}, riser = {tint:linear(tint, .5)}, profile = [[r, y]], full = a1-a0 > 6.2;
 for (let i = 0; i < rows; i++) {
  const inner = r+i*depth, top = y+(i+1)*rise, seat = inner+depth*.55, n = Math.floor((a1-a0)*seat/spacing); profile.push([inner, top], [inner+depth, top]);
  for (let s = 0; s < n; s++) {
   const a = a0+(a1-a0)*(s+.5+kit.between(-.2, .2))/n, lane = aisles ? Math.abs(((a/TAU*aisles)%1+1)%1-.5) : 0;
   if (lane > .5-.7*aisles/(TAU*seat) || kit.rand() < .07) continue;
   spots.push(Math.cos(a)*seat, top, Math.sin(a)*seat);
  }
 }
 if (!full) profile.push([r+rows*depth+.1, y-1]);
 batch.sweep(profile, [riser, step], {a0, a1, segs, caps:full ? null : riser});
 if (trim) batch.sweep([[r-.06, y+rise-.1], [r-.06, y+rise+.02], [r+.1, y+rise+.02]], [{tint:linear(trim), glow:2.4}], {a0, a1, segs});
 return profile[profile.length-1];
}

// ---------------------------------------------------------------- crowd sprites
// Red = shirt, green = skin, blue = hair/legs, white = light stick. The shader recolours.
let atlasCanvas = null;
function crowdAtlas() {
 if (atlasCanvas) return atlasCanvas;
 const W = 128, H = 160, c = document.createElement('canvas'); c.width = W*4; c.height = H*3; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round';
 const limb = (color, width, ...p) => { x.strokeStyle = color; x.lineWidth = width; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i+1]); x.stroke(); };
 const blob = (color, cx, cy, rx, ry) => { x.fillStyle = color; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill(); };
 for (let row = 0; row < 3; row++) for (let v = 0; v < 4; v++) {
  x.save(); x.translate(v*W, row*H); x.beginPath(); x.rect(1, 1, W-2, H-2); x.clip();
  const up = row === 1 || row === 2 && v%2 === 0, back = row === 2, head = 58+v%2*4;
  limb('#00a', 17, 54, 118, 53, 160); limb('#008', 17, 74, 118, 75, 160);
  x.fillStyle = '#e00'; x.beginPath(); x.roundRect(39, head+17, 50, 54, 15); x.fill(); x.fillStyle = '#900'; x.fillRect(39, head+58, 50, 9);
  if (!back) { x.fillStyle = v%2 ? '#900' : '#f44'; x.fillRect(58, head+24, 12, 32); }
  if (up) { limb('#c00', 13, 44, head+27, 27, head+6, 25, 34); limb('#0e0', 11, 25, 34, 25, 26); limb('#c00', 13, 84, head+27, 101, head+6, 103, 34); limb('#0e0', 11, 103, 34, 103, 26); }
  else { limb('#c00', 13, 44, head+27, 34, head+50, 50, head+42); limb('#c00', 13, 84, head+27, 94, head+50, 78, head+42); blob('#0e0', 57, head+41, 7, 6); blob('#0e0', 71, head+41, 7, 6); }
  if (up && v !== 3) limb('#fff', 7, 103, 27, 108+v*2, 4);
  if (!up && !back && v%2) limb('#fff', 6, 94, head+48, 104, head+20);
  if (up && v === 1) limb('#fff', 7, 25, 27, 19, 4);
  if (up && v === 3) { x.fillStyle = '#e00'; x.fillRect(16, 4, 94, 24); x.fillStyle = '#700'; for (let i = 0; i < 4; i++) x.fillRect(24+i*22, 4, 9, 24); }   // striped scarf
  blob('#0f0', 64, head, 17, 19);
  if (back) blob('#00d', 64, head-2, 18, 19);
  else {
   x.fillStyle = v === 2 ? '#f00' : '#00d'; x.beginPath(); x.ellipse(64, head-5, 19, 17, 0, Math.PI*.96, TAU*1.01); x.fill();
   if (v === 2) x.fillRect(44, head-8, 34, 5); if (v === 1) { blob('#00c', 46, head+6, 6, 15); blob('#00c', 82, head+6, 6, 15); }
   blob('#040', 57, head+2, 2.6, 3.4); blob('#040', 71, head+2, 2.6, 3.4); blob('#040', 64, head+10, up ? 6 : 4, up ? 5 : 2);
  }
  x.restore();
 }
 return atlasCanvas = c;
}
