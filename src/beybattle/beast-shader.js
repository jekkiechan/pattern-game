// The shared "spirit" look: a solid-reading energy creature with a hot rim,
// scrolling veins and a dissolving edge, plus the coils and shock rings around it.
import * as T from 'three';
import {clamp, rnd} from './beast-kit.js';

export const MAX_BONES = 16;
let noise = null, users = 0;
// Tileable value noise, shared by every living beast and freed with the last one.
export function holdNoise() {
 users++;
 if (noise) return noise;
 const N = 128, data = new Uint8Array(N*N*4), ease = p => p*p*(3-2*p);
 for (let c = 0; c < 4; c++) {
  const sum = new Float32Array(N*N);
  for (let o = 0, f = c < 2 ? 6 : 14, amp = .55; o < 3; o++, f *= 2, amp *= .5) {
   const grid = Float32Array.from({length:f*f}, (_, i) => rnd(i*1.37+c*7.7+f));
   for (let y = 0; y < N; y++) {
    const w = y/N*f, j = Math.floor(w), t = ease(w-j), r0 = j*f, r1 = (j+1)%f*f;
    for (let x = 0; x < N; x++) {
     const u = x/N*f, i = Math.floor(u), s = ease(u-i), k = (i+1)%f, lo = grid[r0+i]+(grid[r0+k]-grid[r0+i])*s, hi = grid[r1+i]+(grid[r1+k]-grid[r1+i])*s;
     sum[y*N+x] += amp*(lo+(hi-lo)*t);
    }
   }
  }
  for (let i = 0; i < N*N; i++) data[i*4+c] = clamp((sum[i]-.48)*1.5+.5)*255;
 }
 noise = new T.DataTexture(data, N, N); noise.wrapS = noise.wrapT = T.RepeatWrapping;
 noise.magFilter = T.LinearFilter; noise.minFilter = T.LinearMipmapLinearFilter; noise.generateMipmaps = true; noise.needsUpdate = true;
 return noise;
}
export function dropNoise() { if (--users <= 0) { noise?.dispose(); noise = null; users = 0; } }

const hsl = {h:0, s:0, l:0}, col = new T.Color();
const tone = (hex, s0, s1, l0, l1, shift=0) => { col.set(hex).getHSL(hsl); col.setHSL((hsl.h+shift+1)%1, clamp(hsl.s, s0, s1), clamp(hsl.l, l0, l1)); return [col.r, col.g, col.b]; };
// Flames lean to the livelier neighbour: red to orange, blue to cyan, violet to pink.
const spark = h => h < .13 || h > .93 ? .06 : h < .2 ? -.05 : h < .45 ? -.08 : h < .7 ? clamp(.5-h, -.09, .03) : .08;
// Related tones from the two blade colours. Lightness is clamped so black
// blades stay visible and white blades keep form instead of blowing out.
export function palette(cfg) {
 const {l:lum, s:sat} = col.set(cfg.color).getHSL(hsl), dim = lum < .2 || sat < .3 && lum < .5, pale = lum > .8;
 const warm = col.set(cfg.accent).getHSL(hsl).h < .13 || hsl.h > .93, own = dim && sat < .45 ? cfg.accent : cfg.color;
 return {
  body:dim ? tone(own, .6, .9, .22, .28) : pale ? tone(cfg.color, .4, .6, .74, .78) : tone(cfg.color, .55, 1, .38, .5),
  dark:pale ? tone(cfg.accent, .5, .7, .24, .3) : tone(own, .55, .95, .11, .17),
  rim:tone(cfg.accent, .75, 1, .5, .62),
  hot:tone(cfg.accent, .85, 1, .52, .6, spark(col.set(cfg.accent).getHSL(hsl).h)), // hue-shifted partner for tips and flames
  light:pale ? tone(cfg.color, .5, .8, .88, .9) : tone(dim || lum > .7 ? cfg.accent : cfg.color, .55, .9, .64, .7),
  bone:tone(cfg.accent, .3, .55, .84, .88),
  eye:warm ? [1, .72, .16] : tone(cfg.accent, .9, 1, .78, .84),
  gold:[.9, .5, .1],
  steel:tone(cfg.accent, .08, .16, .6, .64),
  mouth:warm ? [1, .22, .02] : tone(cfg.accent, .95, 1, .42, .5)
 };
}

const VERT = `
attribute vec4 aCol,aRig,aSurf;
uniform mat4 uBones[${MAX_BONES}];uniform float uTime,uRise,uLunge,uHeight,uWave;
varying vec3 vPos,vNor,vView,vCol;varying float vGlow,vHigh;varying vec4 vSurf;
void main(){
 mat4 m=uBones[int(aRig.x+.5)]*(1.-aRig.z)+uBones[int(aRig.y+.5)]*aRig.z;
 vec3 p=position;float ph=uTime*3.4-aSurf.y*2.2+position.x*.7+position.y*.5;
 p+=aRig.w*uWave*vec3(sin(ph),.6*cos(ph*.83+1.),.7*sin(ph*.71+2.));
 p=(m*vec4(p,1.)).xyz;vec3 n=mat3(m)*normal;
 vHigh=clamp(p.y/uHeight,0.,1.2);
 // Birth: wrung out of the blade like a genie, unwinding as it grows.
 float k=1.-uRise,a=k*(2.2+vHigh*3.2),c=cos(a),s=sin(a),w=mix(1.,.16+.34*vHigh,k);
 p.xz=mat2(c,s,-s,c)*p.xz*w;n.xz=mat2(c,s,-s,c)*n.xz;p.y*=1.-.72*k;
 // Strike: the back of the body smears into speed streaks.
 float lag=fract(sin(floor(position.x*7.)*12.7+floor(position.y*7.)*41.3)*437.5);
 p.z-=uLunge*uLunge*(.6+lag*2.6)*smoothstep(1.4,-1.6,position.z);
 vPos=position;vCol=aCol.rgb;vGlow=aCol.a;vSurf=aSurf;vNor=normalize(normalMatrix*n);
 vec4 mv=modelViewMatrix*vec4(p,1.);vView=-mv.xyz;gl_Position=projectionMatrix*mv;
}`;

const FRAG = `
uniform sampler2D uNoise;uniform vec3 uHot,uDeep;uniform float uTime,uAlpha,uRise,uReveal,uGone,uBase,uPre,uCharge,uHeight,uRim,uShift,uVein;
varying vec3 vPos,vNor,vView,vCol;varying float vGlow,vHigh;varying vec4 vSurf;
// Tilt the normal along the surface u/v directions, so scales and fur catch light.
vec3 relief(vec3 N,vec2 g){
 vec3 a=cross(dFdy(-vView),N),b=cross(N,dFdx(-vView));vec2 p=dFdx(vSurf.xy),q=dFdy(vSurf.xy);
 vec3 t=a*p.x+b*q.x,s=a*p.y+b*q.y;float m=max(dot(t,t),dot(s,s));
 return m<1e-14?N:normalize(N+(t*g.x+s*g.y)*inversesqrt(m));
}
void main(){
 vec4 na=texture2D(uNoise,vPos.xy*.16+vPos.z*vec2(.11,.07)-vec2(0.,uTime*.05));
 vec4 nb=texture2D(uNoise,vPos.zy*.21+vec2(.37+uTime*.03,-uTime*.09));
 float n=(na.r+nb.g)*.5;
 // One signed "is it here yet" value: birth front, wispy base, death.
 float e=uReveal*1.5-min(vHigh,1.)-(n-.5)*.7-.12;
 e=min(e,(vPos.y-uBase)*.55+(n-.5)*1.5);
 e=min(e,(n+.55)-uGone*1.5);
 if(e<0.)discard;
 if(uPre>.5){gl_FragColor=vec4(0.);return;}
 vec3 N=normalize(vNor),V=normalize(vView);
 float mat=floor(vSurf.w+.5);
 if(mat>4.5){vec3 g=cross(dFdx(vView),dFdy(vView));if(dot(g,g)>1e-20)N=normalize(g);} // crisp facets
 float nv=dot(N,V);if(nv<0.){N=-N;nv=-nv;}
 vec3 col=vCol;float gloss=.35,shade=1.;
 float soft=1.+min(0.,vSurf.z); // clay fades its pattern where the mapping pinches
 if(mat==1.){ // overlapping scales
  vec2 q=vSurf.xy*vec2(5.4,6.4);float row=floor(q.y);vec2 f=vec2(fract(q.x+.5*mod(row,2.))-.5,q.y-row);
  if(length(f*vec2(1.25,.95))>.8)f=vec2(f.x-sign(f.x)*.5,f.y-1.); // tucked under the row above
  float d=length(f*vec2(1.25,.95)),k=soft*clamp(1.5-length(fwidth(vSurf.xy*5.))*1.8,0.,1.);
  shade=mix(1.,mix(.4,1.15,smoothstep(.8,.5,d)*(f.y<0.?.8:1.)),k);N=relief(N,f*vec2(1.5,.8)*smoothstep(.1,.6,d)*k);gloss=.6;
 }else if(mat==2.){ // combed fur and feather barbs
  vec2 q=vec2(vSurf.x*1.5,vSurf.y*.2);float s=texture2D(uNoise,q).b,r=texture2D(uNoise,q+vec2(.012,0.)).b;
  shade=mix(1.,mix(.5,1.35,s),soft);N=relief(N,vec2(s-r,0.)*2.6*soft);gloss=.2;
 }else if(mat==3.){ // cracked rock with fire inside
  float s=abs(na.b-.5)+abs(nb.a-.5)*.7;shade=.5+.9*na.g;col=mix(col,uHot,smoothstep(.13,.04,s)*.9);gloss=.12;
  col+=uHot*smoothstep(.1,.02,s)*1.9;N=normalize(N+(vec3(na.b,nb.a,na.r)-.5)*.7);
 }else if(mat>3.5){ // polished metal and crystal mirror a dark horizon
  float h=uShift*(vHigh*1.3+nv*.9+uTime*.12);col=mix(col,.5+.5*cos(6.283*(h+vec3(0.,.33,.67))),uShift*.75*step(4.5,mat));
  shade=mix(.32,1.45,smoothstep(-.35,.95,dot(reflect(-V,N),vec3(-.55,.8,.2))+.2*(nb.b-.5)));gloss=1.5;
 }
 nv=clamp(dot(N,V),0.,1.);
 float key=dot(N,normalize(vec3(-.42,.78,.46)));
 float lit=smoothstep(-.15,1.1,key);
 vec3 deep=mix(uDeep*.7,col*col*.22,.5);
 vec3 c=mix(deep,col*.58,lit*shade);
 c+=uHot*max(0.,-N.y)*.16; // light from the blade below
 float spec=pow(max(dot(N,normalize(vec3(-.42,.78,.46)+V)),0.),mat>=4.?38.:20.);
 c+=(col*.55+.14)*spec*gloss;
 float fres=pow(1.-nv,3.),edge=clamp(vSurf.z,0.,1.);edge=mat>4.5?pow(edge,6.)*2.:edge*.45;
 c+=uHot*(fres*uRim+edge*.8+pow(1.-nv,6.)*.8);
 // Energy running through the body, strongest when it roars.
 float vein=smoothstep(.04,.0,abs(na.g-nb.r))*smoothstep(.35,.75,na.a);
 c+=uHot*vein*(.3+uCharge*1.1)*uVein;
 c+=uHot*(1.-smoothstep(0.,.55,(vPos.y-uBase)/uHeight*2.4))*.5;
 c+=uHot*smoothstep(.09,0.,e)*3.2+uHot*max(0.,1.-uRise)*1.1; // white-hot while forming
 // Mouths and gems fall off toward their rim; only eyes burn evenly.
 float core=mix(.5+.5*smoothstep(.15,.95,nv),1.,smoothstep(3.,4.5,vGlow));
 c=mix(c,vCol*vGlow*core,clamp(vGlow,0.,1.));
 float a=clamp(.93+fres*.07+vGlow,0.,1.)*mix(1.,.55,1.-smoothstep(0.,.16,e));
 gl_FragColor=vec4(min(c,vec3(12.))*uAlpha,a*uAlpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

const FX_VERT = `
attribute vec4 aFx; // kind, id, along, side
uniform vec3 uMouth;uniform float uTime,uRise,uRoar,uHeight,uLunge,uBase;
varying vec2 vUv;varying float vFade,vKind;
vec3 coil(float id,float u){ // ribbons winding up out of the blade
 float rise=clamp(uRise*1.25,0.,1.),a=id*1.571+u*(5.2+id*.6)-uTime*(3.2+id*.35);
 float r=(.7+1.6*u*(1.+.22*sin(id*2.1)))*(.4+.6*rise);
 return vec3(cos(a)*r,.1+u*uHeight*(.35+.65*rise)*(.62+.1*id),sin(a)*r);
}
vec3 shock(float id,float t,float u){ // roar ring racing forward from the mouth
 float q=1.-(1.-t)*(1.-t),a=u*6.28318,r=.45+q*(3.2-id*.5);
 return uMouth+vec3(cos(a)*r,sin(a)*r,.3+q*(1.6+id*.5));
}
void main(){
 float id=aFx.y,u=aFx.z,s=aFx.w,kind=aFx.x,wide;vUv=vec2(u,s);vKind=kind;vec4 mv;
 if(kind<1.5){
  float t=clamp(uRoar*1.18-id*.18,0.,1.);vec3 p,q;
  if(kind<.5){p=coil(id,u);q=coil(id,u+.01);wide=.03+.11*sin(u*3.14159);vFade=sin(u*3.14159)*mix(1.,.3,smoothstep(.75,1.,uRise))*(.45+.55*sin(u*9.-uTime*7.+id*2.));}
  else{p=shock(id,t,u);q=shock(id,t,u+.01);wide=.03+.05*t;vFade=step(.001,t)*(1.-t)*(1.-t);}
  // Turn the strip toward the camera so it never collapses edge-on.
  mv=modelViewMatrix*vec4(p,1.);vec3 dir=(modelViewMatrix*vec4(q,1.)).xyz-mv.xyz;vFade=max(vFade,0.);
  mv.xyz+=normalize(cross(dir,mv.xyz))*s*wide;
 }else if(kind>2.5){ // funnel tying the body to the blade
  float h=s*.5+.5,a=u*6.28318,r=mix(.34,1.05,h*h)*(.5+.5*uRise);
  mv=modelViewMatrix*vec4(cos(a)*r,.08+h*(uBase+.95)*uRise,sin(a)*r,1.);vFade=1.-uLunge;
 }else{ // embers drifting upward
  float k=fract(id*.618+uTime*(.32+.25*fract(id*.37))),a=id*2.4+k*2.6+uTime*.6,r=.6+2.1*fract(id*.73)*(.35+k);
  mv=modelViewMatrix*vec4(cos(a)*r,k*uHeight*(.3+.8*uRise),sin(a)*r-uLunge*k*2.5,1.);
  mv.xy+=vec2(u*2.-1.,s*(1.6+uLunge*3.))*(.035+.05*fract(id*.91))*(1.-k*.5);vFade=sin(k*3.14159);
 }
 gl_Position=projectionMatrix*mv;
}`;
const FX_FRAG = `
uniform vec3 uHot,uLight;uniform float uAlpha,uGone,uTime;varying vec2 vUv;varying float vFade,vKind;
void main(){
 float d;
 if(vKind>2.5){float h=vUv.y*.5+.5;d=pow(.5+.5*sin(vUv.x*18.85+h*5.+uTime*8.),2.)*(1.-h)*smoothstep(0.,.12,h)*.75;}
 else{d=max(0.,1.-(vKind>1.5?length(vec2(vUv.x*2.-1.,vUv.y)):abs(vUv.y)));d*=d;}
 gl_FragColor=vec4(mix(uHot,uLight,d)*d*max(0.,vFade)*2.4*uAlpha*(1.-uGone),0.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

const v = value => ({value});
// Yellow glows far brighter than blue at equal strength; even the rims out.
const balanced = ([r, g, b]) => { const k = Math.min(1.25, .6/(.21*r+.72*g+.07*b+.22)); return new T.Color(r*k, g*k, b*k); };
export function spiritMaterials(pal, {height, base, rim=1.7, shift=0, vein=1}) {
 const u = {uNoise:v(holdNoise()), uHot:v(balanced(pal.rim)), uLight:v(balanced(pal.light)), uDeep:v(new T.Color(...pal.dark).multiplyScalar(.55)), uBones:v(Array.from({length:MAX_BONES}, () => new T.Matrix4())), uMouth:v(new T.Vector3())};
 for (const [k, x] of Object.entries({uTime:0, uRise:0, uLunge:0, uHeight:height, uWave:1, uAlpha:1, uReveal:1, uGone:0, uBase:base, uCharge:0, uRoar:0, uRim:rim, uShift:shift, uVein:vein})) u[k] = v(x);
 // Premultiplied output: the rim adds light while the body still covers the arena.
 const premul = {transparent:true, premultipliedAlpha:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneMinusSrcAlphaFactor, blendEquation:T.AddEquation, side:T.DoubleSide};
 const make = (pre, extra) => new T.ShaderMaterial({uniforms:{...u, uPre:v(pre)}, vertexShader:VERT, fragmentShader:FRAG, ...premul, ...extra});
 return {
  u,
  depth:make(1, {colorWrite:false, depthWrite:true}),   // same program, so depths match exactly
  body:make(0, {depthWrite:false}),
  solo:make(0, {depthWrite:true}),                      // low tier: one pass only
  fx:new T.ShaderMaterial({uniforms:u, vertexShader:FX_VERT, fragmentShader:FX_FRAG, ...premul, depthWrite:false})
 };
}

// Ribbons, shock rings, embers and the base funnel in one draw call.
export function fxGeometry(q) {
 const a = [], idx = [], strip = (kind, id, n) => {
  const b = a.length/4;
  for (let i = 0; i <= n; i++) a.push(kind, id, i/n, -1, kind, id, i/n, 1);
  for (let i = 0; i < n; i++) idx.push(b+i*2, b+i*2+1, b+i*2+2, b+i*2+1, b+i*2+3, b+i*2+2);
 };
 for (let i = 0; i < 4; i++) strip(0, i, Math.round(48*q));
 for (let i = 0; i < 2; i++) strip(1, i, Math.round(56*q));
 for (let i = 0; i < Math.round(48*q); i++) strip(2, i, 1);
 strip(3, 0, Math.round(36*q));
 const g = new T.BufferGeometry();
 g.setAttribute('position', new T.BufferAttribute(new Float32Array(a.length/4*3), 3));
 g.setAttribute('aFx', new T.BufferAttribute(new Float32Array(a), 4)); g.setIndex(idx);
 return g;
}
