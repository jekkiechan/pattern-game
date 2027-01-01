// Everything flat or brief: warnings and rings on the floor, and the foam, stars and puffs of a hit.
// Two instanced meshes of squares and one of foam bits. Red on the floor always means: not here.
import * as T from 'three';

const MARKS = 150, GLINTS = 220, BITS = 170, {sin, cos, PI, max, min} = Math, TAU = PI*2;
export const KIND = {blob:0, ring:1, spot:2, lane:3, pad:4, arc:5, burst:6, aim:7};
const quad = n => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0; return g; };
const slot = (g, name, size, n) => { const a = new T.InstancedBufferAttribute(new Float32Array(n*size), size); a.setUsage(T.DynamicDrawUsage); g.setAttribute(name, a); return a; };
const see = {transparent:true, depthWrite:false, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneMinusSrcAlphaFactor, blendEquation:T.AddEquation, side:T.DoubleSide};

export class Marks {
 constructor(scene) {
  const g = this.geo = quad(MARKS); this.place = slot(g, 'aPlace', 4, MARKS); this.size = slot(g, 'aSize', 4, MARKS); this.more = slot(g, 'aMore', 4, MARKS); this.tone = slot(g, 'aTone', 4, MARKS); this.n = 0;
  // place: x, z, turn, height · size: half width, half depth, kind, how far along · more: whatever the kind needs
  const m = new T.ShaderMaterial({...see, uniforms:{time:{value:0}}, polygonOffset:true, polygonOffsetFactor:-2, vertexShader:`
   attribute vec4 aPlace,aSize,aMore,aTone;varying vec2 p;varying vec4 s,o,c;
   void main(){p=position.xy*aSize.xy;s=aSize;o=aMore;c=aTone;float a=cos(aPlace.z),b=sin(aPlace.z);vec2 q=vec2(p.x*a-p.y*b,p.x*b+p.y*a)+aPlace.xy;gl_Position=projectionMatrix*viewMatrix*vec4(q.x,aPlace.w,q.y,1.);}`,
   fragmentShader:`varying vec2 p;varying vec4 s,o,c;uniform float time;const float TAU=6.2831853;
   float line(float d,float w,float e){return 1.-smoothstep(w,w+e,abs(d));}
   float hexa(vec2 q){q=abs(q);return max(q.x*.866+q.y*.5,q.y);}
   void main(){float k=s.z,f=s.w,r=length(p),e=max(fwidth(r),.012)*1.4,a=0.,solid=0.;vec3 t=c.rgb;
    if(k<.5){a=smoothstep(s.x,s.x*.25,r)*c.a;solid=1.;}
    else if(k<1.5){float th=atan(p.y,p.x),gap=1.;if(o.y>0.){float z=mod((th-o.w)*o.y+3.14159,TAU)-3.14159;gap=smoothstep(o.z*o.y-.06,o.z*o.y+.06,abs(z));}
     float d=r-f;a=(line(d,o.x*.55,.08)+.55*smoothstep(-1.5,0.,d)*step(d,0.))*gap*c.a*smoothstep(s.x,s.x-.5,r);t*=1.+1.2*line(d,o.x*.2,.1);solid=.5;}
    else if(k<2.5){float d=r/s.x;a=(line(r-s.x+.07,.05,e)+.24+.4*step(d,f)+.5*line(r-s.x*f,.05,e))*step(r,s.x)*c.a;solid=.6;}
    else if(k<3.5){vec2 q=p/s.xy;float u=q.x*.5+.5;float ch=step(.5,fract(p.x*.8-abs(p.y)*.55-time*2.2));a=(.16+.2*ch+.5*step(u,f)+line(abs(p.y)-s.y+.06,.045,e))*c.a*smoothstep(1.,.86,u);solid=.6;}
    else if(k<4.5){float h=hexa(p),n=s.x*.84;float lvl=step(h/n,f);float wave=.5+.5*sin(time*4.-h*3.);a=(line(h-n,.08,e)+.18*step(h,n)*(1.+wave*o.x)+.5*lvl+.7*line(h-n*.62,.03,e)*o.x*wave)*c.a;solid=.55;}
    else if(k<5.5){float th=mod(atan(p.x,-p.y)+TAU,TAU)/TAU;a=(line(r-s.x+.1,.055,e)*(.22+.78*step(th,f)))*c.a;solid=.5;}
    else if(k<6.5){float d=r/s.x;a=(1.-f)*(smoothstep(1.,.93,d)*(.25+.75*smoothstep(f*.9-.25,1.,d)))*c.a;solid=.25;}
    else{float u=p.x/s.x*.5+.5;a=smoothstep(s.y,s.y*.2,abs(p.y))*smoothstep(.02,.16,u)*smoothstep(1.,.5,u)*step(.42,fract(p.x*1.5-time*3.))*c.a;solid=.2;}
    if(a<.004)discard;a=min(a,1.);gl_FragColor=vec4(t*a,a*solid);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
  this.mesh = new T.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; scene.add(this.mesh);
 }
 begin(time) { this.n = 0; this.mesh.material.uniforms.time.value = time; }
 add(kind, x, z, w, {d=w, turn=0, f=0, more=[0, 0, 0, 0], tone=[1, .12, .05], a=1, y=.04}={}) {
  if (this.n >= MARKS) return; const i = this.n++; this.place.setXYZW(i, x, z, turn, y+i*.0004); this.size.setXYZW(i, w, d, kind, f); this.more.setXYZW(i, ...more); this.tone.setXYZW(i, ...tone, a);
 }
 end() { this.geo.instanceCount = this.n; this.mesh.visible = this.n > 0; for (const a of [this.place, this.size, this.more, this.tone]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n*4); a.needsUpdate = true; } }
}

export class Sparks {
 constructor(scene) {
  // Foam bits that fall, bounce and shrink.
  this.bits = new T.InstancedMesh(new T.CylinderGeometry(.5, .5, .8, 6), new T.MeshStandardMaterial({roughness:.7}), BITS); this.bits.frustumCulled = false; this.bits.count = 0; this.bits.castShadow = false; for (let i = 0; i < BITS; i++) this.bits.setColorAt(i, new T.Color('#fff')); scene.add(this.bits); this.b = []; this.g = [];
  const g = this.geo = quad(GLINTS); this.place = slot(g, 'aPlace', 4, GLINTS); this.look = slot(g, 'aLook', 4, GLINTS); this.tone = slot(g, 'aTone', 4, GLINTS);
  this.mesh = new T.Mesh(g, new T.ShaderMaterial({...see, vertexShader:`attribute vec4 aPlace,aLook,aTone;varying vec2 p;varying vec2 k;varying vec4 c;
   void main(){p=position.xy;k=aLook.xy;c=aTone;float a=cos(aLook.z),b=sin(aLook.z);vec2 q=position.xy*aPlace.w*vec2(aLook.w,1.);q=vec2(q.x*a-q.y*b,q.x*b+q.y*a);vec4 v=viewMatrix*vec4(aPlace.xyz,1.);v.xy+=q;gl_Position=projectionMatrix*v;}`,
   fragmentShader:`varying vec2 p;varying vec2 k;varying vec4 c;void main(){float r=length(p),a;
    if(k.x<.5){vec2 q=abs(p);a=clamp(1.2-pow(q.x,.55)-pow(q.y,.55),0.,1.)*3.+smoothstep(.4,0.,r);}
    else if(k.x<1.5)a=smoothstep(1.,.2,r)*.8;
    else if(k.x<2.5)a=smoothstep(.16,.0,abs(r-.82));
    else a=smoothstep(1.,.0,abs(p.y))*smoothstep(1.,.3,abs(p.x));
    a=min(a,1.)*c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb*a,a*k.y);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; scene.add(this.mesh);
  this.m = new T.Matrix4(); this.q = new T.Quaternion(); this.e = new T.Euler(); this.p = new T.Vector3(); this.s = new T.Vector3(); this.c = new T.Color(); this.rate = 1;
 }
 clear() { this.b.length = this.g.length = 0; }
 bit(x, y, z, vx, vy, vz, size, color, life=1) { if (this.b.length >= BITS) this.b.shift(); this.b.push({x, y, z, vx, vy, vz, size, color, life, age:0, r:Math.random()*TAU, w:(Math.random()-.5)*14}); }
 // kind 0 star, 1 puff, 2 ring, 3 streak
 glint(kind, x, y, z, size, color, life=.35, {vx=0, vy=0, vz=0, grow=0, turn=0, wide=1, solid=0, a=1, drag=3}={}) { if (this.g.length >= GLINTS) this.g.shift(); this.g.push({kind, x, y, z, size, color, life, age:0, vx, vy, vz, grow, turn, wide, solid, a, drag}); }
 shower(n, x, y, z, colors, {speed=5, up=5, size=.16, life=.9, dx=0, dz=0}={}) { for (let i = 0; i < Math.round(n*this.rate); i++) { const a = Math.random()*TAU, v = speed*(.35+.65*Math.random()); this.bit(x, y, z, cos(a)*v+dx, up*(.4+.8*Math.random()), sin(a)*v+dz, size*(.6+.8*Math.random()), colors[i%colors.length], life*(.7+.5*Math.random())); } }
 run(dt) {
  let n = 0; for (const b of this.b) { b.age += dt; b.vy -= 17*dt; b.x += b.vx*dt; b.y += b.vy*dt; b.z += b.vz*dt; if (b.y < b.size*.4 && b.vy < 0) { b.y = b.size*.4; b.vy *= -.42; b.vx *= .6; b.vz *= .6; b.w *= .5; } b.r += b.w*dt; }
  this.b = this.b.filter(b => b.age < b.life); for (const b of this.b) { const s = b.size*min(1, (b.life-b.age)*4); this.m.compose(this.p.set(b.x, b.y, b.z), this.q.setFromEuler(this.e.set(b.r, b.r*.7, b.r*1.3)), this.s.setScalar(max(s, 1e-3))); this.bits.setMatrixAt(n, this.m); this.bits.setColorAt(n++, this.c.setRGB(...b.color)); }
  this.bits.count = n; this.bits.visible = n > 0; if (n) { this.bits.instanceMatrix.needsUpdate = true; this.bits.instanceColor.needsUpdate = true; }
  for (const g of this.g) { g.age += dt; const d = Math.exp(-dt*g.drag); g.x += g.vx*dt; g.y += g.vy*dt; g.z += g.vz*dt; g.vx *= d; g.vy *= d; g.vz *= d; } this.g = this.g.filter(g => g.age < g.life);
  this.g.forEach((g, i) => { const k = g.age/g.life; this.place.setXYZW(i, g.x, g.y, g.z, max(.001, g.size*(1+g.grow*k))); this.look.setXYZW(i, g.kind, g.solid, g.turn, g.wide); this.tone.setXYZW(i, ...g.color, g.a*(1-k)**(g.kind === 1 ? 1 : .7)); });
  this.geo.instanceCount = this.g.length; this.mesh.visible = this.g.length > 0; for (const a of [this.place, this.look, this.tone]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.g.length*4); a.needsUpdate = true; }
 }
}
