// The battle dish itself: a painted, moulded bowl surface (everything the rules care about is
// drawn here from live uniforms), a chunky rim with three knock-out gates, and the stage deck.
import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {SURFACE_GLSL, surfaceY, LIP_R} from './surface.js';
import {GATES, GATE_HALF} from './engine.js';
import {SHAPES, FLOOR_Y, TAU, linear} from './stadium-kit.js';

const DANGER = '#ff3a22';

// ---------------------------------------------------------------- surface shader
// Each paint function fills a Surf. Lines are anti-aliased analytically so the dish stays
// crisp from the intro crane down to a blade-height close-up without a giant texture.
const TOOLS = `
struct Surf{vec3 albedo;vec3 glow;vec2 slope;float rough;float metal;float ao;float alpha;float shine;};
uniform float uRadius,uClose,uHeat,uWarn;uniform vec3 cA,cB,cC,cLed;uniform sampler2D uWear;
float pxR,pxA;
float bar(float d,float w){return clamp((w-abs(d))/pxR+.5,0.,1.);}      // ring line, half width w
float barA(float d,float w){return clamp((w-abs(d))/pxA+.5,0.,1.);}     // line across the angle
float past(float d){return clamp(d/pxR+.5,0.,1.);}
float spoke(float a,float r,float n){return (fract(a*n/TAU+.5)-.5)*TAU/n*r;}
vec4 grain(vec2 p,float k){return textureLod(uNoise,p*k,max(0.,log2(pxA*k*256.)));}
void groove(inout Surf s,vec2 dir,float d,float w,float depth){float x=clamp(d/w,-1.,1.),f=w/(w+pxR*1.5);s.slope+=dir*sin(x*PI)*depth*f;s.ao*=1.-.4*(1.-abs(x))*f;}
void ledge(inout Surf s,vec2 dir,float d,float w,float depth){float x=clamp(d/w,-1.,1.);s.slope+=dir*(cos(x*PI)*.5+.5)*depth*w/(w+pxR*1.5);}
// Distance inside a gate opening (world units, negative outside). Gates sit 120 degrees apart.
float gateway(float a,float r){return (GATE_HALF-abs(fract((a-GATE_0)*3./TAU+.5)-.5)*TAU/3.)*r;}
// Lathe-turned finish: fine rings whose highlight fans out like a vinyl record (Kajiya-Kay on the ring tangent).
float turned(Surf s,vec2 dir,vec3 view,vec3 w,float r){vec3 h=normalize(normalize(vec3(-6.,21.,7.)-w)+view),t=vec3(-dir.y,0.,dir.x);float k=dot(t,h),fine=texture2D(uNoise,vec2(.37,r*.83)).a*.6+texture2D(uNoise,vec2(.71,r*.21)).a*.4;
 return pow(max(0.,1.-k*k),26.)*(.45+.9*fine)*smoothstep(.1,1.9,r);}
void wear(inout Surf s,vec2 m,vec3 pale,float k){s.albedo=mix(s.albedo,s.albedo*.35,m.y*k*.9);s.albedo=mix(s.albedo,pale,m.x*k);s.rough+=m.x*.2+m.y*.25;}
// Wordless crest: n swept wings inside a ring. q is centred, unit radius.
float crest(vec2 q,float k,float n){float l=length(q),e=atan(q.y,q.x)*n,w=.60+.20*cos(e+1.1*sin(e));return clamp((w-l)*k+.5,0.,1.)*clamp((l-.22)*k+.5,0.,1.)+clamp((.05-abs(l-.93))*k+.5,0.,1.);}
float chevrons(float along,float side,float t){return smoothstep(.45,.55,fract(along+abs(side)-t))*smoothstep(1.,.9,fract(along+abs(side)-t));}
`;
// ---------------------------------------------------------------- wear map
// Skid marks and worn lacquer never change during a visit, yet cost more than the rest of the dish
// put together. So they are painted once, into a texture the dish reads: r pale scratch, g dark rubber, b polish.
const WEAR_SPAN = 12.4, WEAR_SEED = {stadium:'1.3', rail:'4.7', glacier:'2.2', volcano:'7.1', cyber:'5.4', void:'9.3'};
const WEAR = seed => `varying vec2 vUv;uniform sampler2D uNoise;const float TAU=6.2831853,PI=3.14159265;
float pxA;
float hash(float n){return fract(sin(n*91.345)*4745.5453);}
float barA(float d,float w){return clamp((w-abs(d))/pxA+.5,0.,1.);}
vec4 grain(vec2 p,float k){return textureLod(uNoise,p*k,max(0.,log2(pxA*k*256.)));}
// Skid marks left by earlier battles: broken arcs of random circles.
vec2 scuffs(vec2 p){vec2 m=vec2(0.);for(int i=0;i<6;i++){float k=float(i)+${seed};vec2 c=vec2(hash(k*1.3+.1),hash(k*2.1+.4))*7.-3.5;float R=1.1+3.2*hash(k*3.7+.2),d=length(p-c)-R,q=grain(p,.06+.02*hash(k)).r;
  float on=smoothstep(.50,.66,q+.12*hash(k*5.1));m.x+=barA(d,.007)*on+barA(d-.05,.005)*on*.6;m.y+=smoothstep(.07,.0,abs(d+.12))*on*(.4+.6*grain(p,1.7).a);}return min(m,1.);}
void main(){vec2 p=(vUv-.5)*${WEAR_SPAN.toFixed(1)};float r=length(p),a=atan(p.y,p.x);pxA=1.2*${WEAR_SPAN.toFixed(1)}/SIZE;
 float arcs=grain(vec2(a/TAU*2.,r*1.7),1.).a*.6+grain(vec2(a/TAU*5.,r*3.1+.4),1.).a*.4;
 gl_FragColor=vec4(scuffs(p),smoothstep(.62,.95,arcs)*(.4+.6*smoothstep(.45,.7,grain(p,.05).g)),1.);}`;
// Graphics memory is lost with the context, so `paint` can run again.
function wearMap(kit) {
 const size = kit.pick(1024, 1024, 2048), target = new T.WebGLRenderTarget(size, size, {format:T.RGBFormat, internalFormat:'RGB565', depthBuffer:false,   // two bytes a texel do for marks this faint
  generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter, anisotropy:4});
 return {texture:target.texture, dispose() { target.dispose(); }, paint(renderer) {
  const material = new T.ShaderMaterial({uniforms:{uNoise:kit.u.uNoise}, defines:{SIZE:size.toFixed(1)}, vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader:WEAR(WEAR_SEED[kit.arena.id]), depthTest:false, depthWrite:false, toneMapped:false});
  const quad = new FullScreenQuad(material), before = renderer.getRenderTarget(); renderer.setRenderTarget(target); quad.render(renderer); renderer.setRenderTarget(before); quad.dispose(); material.dispose();
 }};
}
const BOWL = {
 stadium: `
  float outer=past(r-4.36),sweep=turned(s,dir,view,w,r);
  s.albedo=mix(mix(cA,cB,smoothstep(.2,4.2,r)),cC,outer);s.rough=.36;
  float sector=smoothstep(-.02,.02,sin(a*3.+PI*.5)*r);s.albedo*=1.+.10*(sector-.5)*(1.-outer)*smoothstep(1.2,1.4,r);
  groove(s,dir,r-1.2,.09,.5);groove(s,dir,r-2.75,.07,.4);ledge(s,dir,r-4.3,.16,-.42);groove(s,dir,r-5.55,.06,.5);
  // Printed markings: duel corners, tick scale, crest. They wear thin where tops have skidded.
  float print=.85-.55*smoothstep(.45,.75,grain(p,.33).r),t60=spoke(a,r,60.),t12=spoke(a,r,12.);vec3 white=vec3(.42,.50,.62);
  s.albedo=mix(s.albedo,white,print*(bar(r-1.42,.03)*.8+barA(t60,.014)*bar(r-3.62,.07)*.6+barA(t12,.024)*bar(r-3.62,.14)*.7));
  s.albedo=mix(s.albedo,white*1.25,bar(r-4.52,.045)*.95);
  s.albedo=mix(s.albedo,p.x<0.?vec3(.05,.34,.72):vec3(.72,.22,.05),print*bar(r-3.95,.055)*step(abs(p.y),abs(p.x)*.62));
  s.albedo=mix(s.albedo,white*.75,print*.55*crest(p/.98,.98/pxA,3.));
  float side=spoke(a-PI*.5+PI/3.,3.2,3.);s.albedo=mix(s.albedo,white*.8,print*.7*crest(vec2(side,r-3.2)/.26,.26/pxA,3.));
  float f=spoke(a,r,48.),pill=length(vec2(f,max(0.,abs(r-5.02)-.2)));s.slope+=dir.yx*vec2(-1.,1.)*sin(clamp(f/.11,-1.,1.)*PI)*.3*step(pill,.11);s.albedo*=1.-.22*smoothstep(.12,.09,pill);
  wear(s,old.xy,white,.42);s.albedo*=1.+sweep*1.5;
  s.glow+=cLed*bar(r-5.55,.028)*(.9+uExcite*.8);`,
 rail: `
  float edge=.7*uRadius;
  s.albedo=mix(cA,cB,smoothstep(.4,4.6,r))*(.82+.36*grain(p,.11).r);s.rough=mix(.2,.5,smoothstep(.4,.62,grain(p,.07).g));s.metal=.35;
  vec2 tow=floor(p*17.);float twill=step(.5,fract((tow.x+tow.y)*.25)),near=smoothstep(.05,.015,pxA);s.albedo*=1.+(twill-.5)*.24*near;s.rough+=(twill-.5)*.12*near;
  groove(s,dir,r-1.25,.07,.45);groove(s,dir,r-2.6,.05,.35);groove(s,dir,r-edge,.07,.5);
  float print=.9-.5*smoothstep(.45,.75,grain(p,.33).r),dash=step(.4,fract(a*24./TAU));vec3 chalk=vec3(.24,.33,.38);
  s.albedo=mix(s.albedo,chalk,print*(bar(r-3.3,.028)*dash+barA(spoke(a,r,36.),.014)*bar(r-3.05,.09)*.8+.4*crest(p/.98,.98/pxA,4.)));
  s.albedo=mix(s.albedo,p.x<0.?cLed*.55:cC*.6,print*bar(r-3.62,.05)*step(abs(p.y),abs(p.x)*.62));
  wear(s,old.xy,chalk*1.3,.5);s.albedo*=1.+1.1*turned(s,dir,view,w,r);
  s.albedo=mix(s.albedo,cC*.5,bar(r-1.42,.03)*.7);
  float zone=past(r-edge);s.albedo=mix(s.albedo,cLed*.07,zone*.55);s.glow+=cLed*bar(r-edge,.022)*.9;
  float lane=bar(r-5.2,.17),tracks=bar(abs(r-5.2)-.25,.045);
  s.albedo=mix(s.albedo,vec3(.62,.68,.74),tracks);s.metal=mix(s.metal,1.,tracks);s.rough=mix(s.rough,.22,tracks);groove(s,dir,abs(r-5.2)-.25,.1,.5);
  float flow=chevrons(a/TAU*60.,(r-5.2)*2.6,uTime*1.1);
  s.albedo=mix(s.albedo,vec3(.01),lane);s.glow+=lane*(cLed*(.12+1.9*flow));
  s.glow+=cC*bar(r-4.72,.02)*1.3;`,
 glacier: `
  vec2 q=p+view.xz/max(.25,view.y)*.22,q2=p+view.xz/max(.25,view.y)*.6;
  float n=grain(p,.09).r,deep=grain(q2,.05).g,cw=grain(q,.085).b,crack=(.62*smoothstep(.085,.04,cw)+.3*smoothstep(.15,.03,cw))*smoothstep(.35,.6,grain(p,.06).g),crack2=smoothstep(.06,.0,grain(q2,.05).b);
  s.albedo=mix(cA,cB,smoothstep(.3,.75,deep*.6+r*.08));s.albedo=mix(s.albedo,cC,crack*.5+crack2*.22);
  float frost=smoothstep(.45,.8,n+smoothstep(3.6,5.9,r)*.42);s.albedo=mix(s.albedo,vec3(.34,.48,.57),frost*.55);
  s.rough=mix(.17,.5,frost);s.slope+=(vec2(grain(p,.23).r,grain(p,.23).g)-.5)*.07;
  groove(s,dir,r-1.3,.06,.35);groove(s,dir,r-4.4,.09,.5);
  s.albedo=mix(s.albedo,vec3(.75,.88,.95),bar(r-1.3,.03)*.5+bar(r-4.4,.05)*.6);
  s.glow+=cLed*(bar(r-5.5,.03)*1.2+crack2*.05);
  vec3 rime=vec3(.72,.88,.98);float f=spoke(a,r,6.),k=fract(r*2.2),arm=barA(f,.016)*step(1.5,r)*step(r,4.1),twig=barA(abs(f)-k*.30*smoothstep(4.2,2.2,r)-.01,.010)*step(k,.8)*step(1.6,r)*step(r,4.);
  s.albedo=mix(s.albedo,rime,(arm+twig)*.5+.3*crest(p/.98,.98/pxA,6.)+barA(spoke(a,r,60.),.012)*bar(r-4.2,.09)*.6);
  wear(s,old.xy,rime,.75);s.albedo*=1.+.5*turned(s,dir,view,w,r);`,
 volcano: `
  float edge=.7*uRadius,zone=past(r-edge),ham=grain(p,.35).b,rock=grain(p,.16).r;
  s.albedo=mix(mix(cA,cB,smoothstep(.2,edge,r))*(.85+.3*ham),cC*(.5+rock),zone);s.metal=mix(.55,.0,zone);s.rough=mix(.46-.12*ham,.75,zone);
  s.slope+=(vec2(grain(p,.4).r,grain(p,.4).g)-.5)*mix(.16,.5,zone);
  float inner=step(r,2.6),seam=spoke(a+inner*.262,r,inner>.5?6.:12.),plate=(1.-zone)*step(1.25,r);s.slope+=vec2(-dir.y,dir.x)*sin(clamp(seam/.05,-1.,1.)*PI)*.4*plate;s.ao*=1.-.45*plate*barA(seam,.025);
  vec2 rv=vec2(abs(seam)-.16,abs(r-mix(edge-.32,2.38,inner))),rq=vec2(rv.x,min(rv.y,abs(r-mix(2.84,1.62,inner))));float rl=length(rq);s.slope+=(dir*sign(r-2.)*rq.y+vec2(-dir.y,dir.x)*rq.x*sign(seam))*9.*step(rl,.07)*plate;s.albedo=mix(s.albedo,vec3(.32,.26,.22),step(rl,.07)*plate);
  s.albedo=mix(s.albedo,vec3(.20,.12,.22),(1.-zone)*smoothstep(edge-1.1,edge,r)*.45);
  groove(s,dir,r-1.25,.08,.5);groove(s,dir,r-2.6,.06,.4);groove(s,dir,r-edge,.12,.7);
  s.albedo=mix(s.albedo,vec3(.36,.17,.07),.5*crest(p/.98,.98/pxA,5.));wear(s,old.xy*(1.-zone),vec3(.5,.42,.36),.6);s.albedo*=1.+1.3*(1.-zone)*turned(s,dir,view,w,r);
  s.albedo=mix(s.albedo,vec3(.42,.2,.08),(bar(r-1.45,.04)+bar(r-edge+.2,.05))*.9);
  float cell=grain(p,.12).b,flow=grain(p+vec2(uTime*.05,-uTime*.03),.09).r;
  float vein=smoothstep(.16,.0,cell),wide=smoothstep(.55,.0,cell);
  float level=.11+uWarn*.75+uHeat*1.1;
  vec3 lava=mix(vec3(1.,.09,.01),vec3(1.,.36,.05),clamp(flow*1.5-.35+uHeat*.1,0.,1.));
  s.glow+=zone*lava*(vein*level*1.6+wide*(uWarn*.12+uHeat*.45)*(.2+1.3*flow));
  s.glow+=vec3(1.,.36,.05)*bar(r-edge,.05)*(.35+uWarn*1.6+uHeat*1.2);
  s.glow+=vec3(1.,.3,.04)*zone*uWarn*(1.-uHeat)*chevrons((r-edge)*1.1,spoke(a,1.,36.)*3.,0.)*.3;`,
 cyber: `
  vec2 h=p*1.55;vec2 k=vec2(1.,1.732),h1=mod(h,k)-k*.5,h2=mod(h-k*.5,k)-k*.5,hx=dot(h1,h1)<dot(h2,h2)?h1:h2;vec2 id=h-hx;hx=abs(hx);
  float wall=.5-max(dot(hx,k*.5),hx.x),cell=hash2(id*.31),hexL=clamp((.022-wall)/(pxA*1.55)+.5,0.,1.);
  s.albedo=mix(cA,cB,smoothstep(.5,5.,r))*(.85+.3*cell);s.rough=.26+.14*cell;s.metal=.3;
  float body=smoothstep(1.55,1.75,r)*smoothstep(4.6,4.3,r);s.albedo=mix(s.albedo,cC,hexL*.5*body);
  float run=smoothstep(.93,1.,fract(cell*7.+uTime*.12));s.glow+=cLed*run*body*.07;
  groove(s,dir,r-1.62,.1,.6);ledge(s,dir,r-4.5,.12,-.35);
  float t=spoke(a,r,72.),trace=barA(t,.03)*step(4.7,r)*step(r,5.25+.25*hash(floor(a*72./TAU+.5)));s.glow+=cLed*trace*.35;
  s.glow+=cLed*(bar(r-4.6,.025)*.9+bar(r-5.56,.03)*1.2);
  float pad=1.-past(r-1.4),beat=fract(r*1.35+uTime*.55),dash=step(.18,fract(a*12./TAU+uTime*.05));
  s.albedo=mix(s.albedo,cLed*.035,pad);s.glow+=cLed*pad*(.025+.17*smoothstep(.72,.98,beat)*(1.-r*.35)+.35*crest(p/.86,.86/pxA,3.)+.10*hexL);wear(s,old.xy,cC*1.2,.35);s.albedo*=1.+.9*turned(s,dir,view,w,r);
  s.glow+=cLed*(bar(r-1.4,.045)*2.2+bar(r-1.19,.03)*dash*.9);`,
 void: `
  float dust=grain(p,.12).r,safe=1.-past(r-5.1);
  s.albedo=mix(cA,cB,smoothstep(.3,5.,r))*(.8+.4*dust);s.rough=mix(.24,.46,dust);s.metal=.25;
  groove(s,dir,r-1.3,.07,.5);groove(s,dir,r-2.9,.06,.4);groove(s,dir,r-4.45,.08,.5);
  vec3 gold=vec3(.62,.45,.2);float inlay=bar(r-1.3,.03)+bar(r-2.9,.022)+bar(r-4.45,.03);
  s.albedo=mix(s.albedo,gold,inlay);s.metal=mix(s.metal,1.,inlay);s.rough=mix(s.rough,.25,inlay);
  float m=spoke(a,4.45,12.),i=floor(a*12./TAU+.5),ph=cos(i/12.*TAU);vec2 c=vec2(m,r-3.68);float disc=clamp((.25-length(c))/pxA+.5,0.,1.),lit=clamp((c.x*sign(sin(i/12.*TAU)+.001)+ph*sqrt(max(0.,.0625-c.y*c.y)))/pxA+.5,0.,1.);
  s.albedo=mix(s.albedo,mix(cB*.35,vec3(.5,.47,.6),lit),disc*.75);
  // Star chart: engraved gold lines joining a wandering chain of stars.
  float chart=0.;vec2 from=vec2(2.,.4);for(int i=0;i<9;i++){float k=float(i)*2.4,R=1.75+.95*hash(k*.7+.3);vec2 to=vec2(cos(k*.29+.2),sin(k*.29+.2))*R,e=to-from,q=p-from;chart+=barA(length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.)),.009)*.55+clamp((.045-length(p-to))/pxA+.5,0.,1.);from=to;}
  s.albedo=mix(s.albedo,gold,min(1.,chart)*.7+.45*crest(p/.98,.98/pxA,8.)+barA(spoke(a,r,72.),.011)*bar(r-4.25,.08)*.7);
  wear(s,old.xy,vec3(.42,.40,.52),.5);s.albedo*=1.+1.2*turned(s,dir,view,w,r);
  float star=smoothstep(.987,.999,grain(p,.03).a)*smoothstep(.05,.02,pxA);s.glow+=vec3(.7,.6,1.)*star*.35;
  s.albedo=mix(vec3(.012,.008,.03),s.albedo,safe);s.rough=mix(.12,s.rough,safe);s.glow+=(1.-safe)*cLed*(.05+.5*smoothstep(.78,.86,grain(p+vec2(0.,uTime*.02),.13).a)*.2);`
};
// Rules every dish shares: wear, gate lanes, lip shadow and the closing boundary.
const BOWL_COMMON = `
 float wear=old.z;
 s.rough=clamp(s.rough+wear*.16,.05,1.);s.albedo*=1.+wear*.10;
 // Gate lanes run out through the rim and go dark once the closing ring seals them.
 float open_=1.-uClose,g=gateway(a,r),mouth=clamp(g/pxA+.5,0.,1.),lane=mouth*past(r-LANE);
 s.albedo=mix(s.albedo,vec3(.05,.012,.01),lane*.85);s.glow=mix(s.glow,vec3(0.),lane);
 s.glow+=vec3(1.,.12,.05)*open_*past(r-LANE)*(mouth*.6*smoothstep(.42,.52,fract(r*2.6-g*.55-uTime*.8))*smoothstep(1.,.92,fract(r*2.6-g*.55-uTime*.8))+barA(g,.045)*1.8);
 s.ao*=1.-.55*smoothstep(4.9,6.1,r);s.shine=.6;
 float d=r-uRadius,shut=max(uClose,VOID*(1.-mouth)),out_=past(d);vec3 alarm=mix(cLed,vec3(1.,.16,.06),uClose);
 float hatch=smoothstep(.42,.58,abs(fract((a*14./TAU*4.+r*.9)-uTime*.25*uClose)-.5)*2.);
 s.albedo=mix(s.albedo,s.albedo*.3,out_*uClose);s.glow*=1.-.75*out_*uClose;s.glow+=out_*uClose*vec3(1.,.11,.03)*(.07+.12*hatch);
 s.glow+=shut*alarm*(bar(d,.05)*2.6+.5*exp(-abs(d)*9.));
`;
// Stage deck around the dish. alpha<1 lets the mirrored world shine through as a reflection.
const STAGE = {
 stadium: `s.albedo=vec3(.022,.03,.055)*(.8+.4*grain(p,.05).r);s.rough=.2+.12*grain(p,.09).g;s.alpha=mix(.82,1.,smoothstep(8.,16.,r)*.4);
  float f=spoke(a,r,24.);s.glow+=cLed*(barA(f,.05)*step(9.4,r)*step(r,13.4)*(.5+1.1*smoothstep(.7,1.,sin(r*1.4-uTime*2.6+floor(a*24./TAU+.5)*.5)))+bar(r-9.1,.05)*1.5+bar(r-13.7,.07)*1.8);
  groove(s,dir,r-7.7,.08,.5);s.albedo=mix(s.albedo,vec3(.35,.4,.48),bar(r-7.9,.03));`,
 rail: `float pud=smoothstep(.46,.56,grain(p,.035).r);s.albedo=vec3(.035,.04,.05)*(.6+.8*grain(p,.3).a)*mix(1.,.5,pud);s.rough=mix(.62,.05,pud);s.alpha=mix(.93,.42,pud);
  vec2 tile=abs(fract(p/3.2)-.5)*3.2;float seam=clamp((max(tile.x,tile.y)-1.56)/pxA+.5,0.,1.);s.albedo*=1.-.5*seam;s.slope+=(vec2(grain(p+uTime*.13,.4).r,grain(p-uTime*.11,.4).g)-.5)*.09*pud;
  float paint_=smoothstep(.3,.5,grain(p,.2).r);s.albedo=mix(s.albedo,vec3(.4,.34,.08),(bar(r-9.2,.13)+bar(r-9.7,.05))*paint_*.7);s.glow+=cC*bar(r-12.6,.05)*1.8+cLed*bar(r-12.9,.05)*1.8;`,
 glacier: `float snow=smoothstep(.55,.62,grain(p,.022).r+(grain(p,.13).g-.5)*.16+smoothstep(20.,60.,r)*.2),vein=smoothstep(.07,0.,grain(p,.03).b),vein2=smoothstep(.05,0.,grain(p,.011).b);
  s.albedo=mix(vec3(.02,.10,.17),vec3(.30,.38,.47),snow);s.albedo=mix(s.albedo,vec3(.3,.5,.6),(vein*.35+vein2*.6)*(1.-snow));s.rough=mix(.06,.8,snow);s.alpha=mix(.62,1.,max(snow,vein*.5));s.slope+=(vec2(grain(p,.1).r,grain(p,.1).g)-.5)*mix(.04,.5,snow);
  s.glow+=cLed*(vein2*.10*(1.-snow)+bar(r-8.6,.05)*1.2);`,
 volcano: `float cell=grain(p,.05).b,crack=smoothstep(.12,0.,cell),n=grain(p,.12).r;s.albedo=vec3(.045,.036,.036)*(.5+n);s.rough=.8-.25*n;s.slope+=(vec2(grain(p,.2).r,grain(p,.2).g)-.5)*.7;
  s.glow+=vec3(1.,.2,.02)*crack*(.22+.5*smoothstep(8.,12.,r)+uHeat*.9)*(.6+.8*grain(p+uTime*.06,.05).r);float plate=bar(r-8.2,.5);s.albedo=mix(s.albedo,vec3(.16,.13,.12),plate);s.metal=plate*.9;s.rough=mix(s.rough,.4,plate);groove(s,dir,abs(r-8.2)-.5,.1,.6);`,
 cyber: `vec2 g=abs(fract(p/2.5)-.5)*2.5;float l=max(clamp((g.x-1.225)/pxA+.5,0.,1.),clamp((g.y-1.225)/pxA+.5,0.,1.))*min(1.,.05/pxA+.25);vec2 id=floor(p/2.5);
  float pulse=smoothstep(.0,.06,.06-abs(fract(r*.035-uTime*.16)-.5)*.5)*uMotion,lit=step(.93,hash2(id*.37));s.albedo=vec3(.004,.018,.02);s.rough=.16;s.metal=.4;s.alpha=.8;
  s.glow+=cLed*(l*(.3+1.6*pulse)+lit*.12*(.5+.5*sin(uTime*1.3+hash2(id)*9.)))*exp(-r*.012)+cLed*(bar(r-8.2,.06)*1.8+bar(r-8.6,.02)*1.);`,
 void: `vec2 k=vec2(1.,1.732),h=p*.62,h1=mod(h,k)-k*.5,h2=mod(h-k*.5,k)-k*.5,hx=dot(h1,h1)<dot(h2,h2)?h1:h2;vec2 id=h-hx;hx=abs(hx);float wall=.5-max(dot(hx,k*.5),hx.x),c=hash2(id*.31);
  s.albedo=vec3(.12,.115,.16)*(.7+.5*c)*(.8+.4*grain(p,.1).r);s.metal=.7;s.rough=.34+.2*c;float seam=clamp((.03-wall)/(pxA*.62)+.5,0.,1.);s.albedo*=1.-.8*seam;s.glow+=cLed*(step(.86,c)*seam*1.1+bar(r-8.4,.05)*1.6);s.glow+=vec3(1.,.72,.3)*bar(r-10.3,.06)*1.2;`
};
const STAGE_COMMON = `
 float g=gateway(a,min(r,7.6)),pad=clamp(g/pxA+.5,0.,1.)*past(r-6.9)*past(9.2-r);   // knock-out landing zone
 s.albedo=mix(s.albedo,vec3(.05,.012,.01),pad);s.alpha=mix(s.alpha,1.,pad);s.glow*=1.-pad;
 s.glow+=pad*vec3(1.,.12,.05)*(1.-uClose*.9)*(smoothstep(.55,.65,fract(r*1.3-g*.4-uTime*.8))*.2+step(g,.09)*1.1+bar(r-9.12,.05)*1.1);
 s.ao*=mix(.18,1.,smoothstep(4.4,8.2,r));s.shine=.35;
`;
export function surfaceMaterial(kit, paint, common, {coat=0, transparent=false, first='', tag, uniforms}) {
 const m = coat && kit.tier > 1 ? new T.MeshPhysicalMaterial({clearcoat:coat, clearcoatRoughness:.14}) : new T.MeshStandardMaterial();
 m.transparent = transparent; m.name = tag;
 m.onBeforeCompile = shader => {
  Object.assign(shader.uniforms, kit.u, uniforms);
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
   .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  shader.fragmentShader = shader.fragmentShader
   .replace('#include <common>', `#include <common>
    uniform float uTime,uMotion,uExcite;uniform vec3 uFlash;uniform sampler2D uNoise;varying vec3 vW;const float TAU=6.2831853,GATE_HALF=${GATE_HALF.toFixed(4)},GATE_0=${GATES[0].toFixed(5)};
    float hash(float n){return fract(sin(n*91.345)*4745.5453);}float hash2(vec2 p){return fract(sin(dot(p,vec2(12.71,31.17)))*4375.5453);}
    ${TOOLS}
    Surf surf(vec3 w){Surf s=Surf(vec3(.5),vec3(0.),vec2(0.),.5,0.,1.,1.,1.);vec2 p=w.xz;float r=length(p),a=atan(p.y,p.x);vec2 dir=p/max(r,1e-4);vec3 view=normalize(cameraPosition-w);
     pxA=max(1e-4,.6*(length(dFdx(p))+length(dFdy(p))));pxR=max(1e-4,fwidth(r));${first}{${paint}}${common}return s;}`)
   .replace('#include <color_fragment>', 'Surf su=surf(vW);diffuseColor=vec4(su.albedo*su.ao,su.alpha);')
   .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=su.rough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=su.metal;')
   .replace('#include <normal_fragment_maps>', 'normal=normalize(normal-(viewMatrix*vec4(su.slope.x,0.,su.slope.y,0.)).xyz);')
   .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>\n#ifdef USE_CLEARCOAT\nclearcoatNormal=normal;\n#endif')
   .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=su.glow;')
   .replace('#include <aomap_fragment>', `#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect*=.05;clearcoatSpecularIndirect*=su.ao*.8;\n#endif\nreflectedLight.directSpecular*=su.shine*su.shine;reflectedLight.indirectSpecular*=su.ao*su.shine;reflectedLight.indirectDiffuse*=su.ao;`);   // keep the lamps from burning white discs into the lacquer
 };
 m.customProgramCacheKey = () => tag+kit.tier;
 return m;
}
// Vertex-coloured PBR for hard parts: metalness, roughness and glow come from `pbr`.
export function partsMaterial() {
 const m = new T.MeshStandardMaterial({vertexColors:true});
 m.onBeforeCompile = shader => {
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 pbr;varying vec3 vPbr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr=pbr;');
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPbr;')
   .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vPbr.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vPbr.x;')
   .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vPbr.z;');
 };
 m.customProgramCacheKey = () => 'stadium-parts';
 return m;
}

// ---------------------------------------------------------------- hard parts
// Rim cross-section [radius, height] from the inner lip over the crest and down the outside.
const RIM = [[LIP_R, surfaceY(LIP_R)], [6.09, 1.31], [6.22, 1.375], [6.29, 1.45], [6.38, 1.45], [6.44, 1.33], [6.96, 1.28], [7.09, 1.18], [7.15, .98], [7.10, .84], [6.95, .80], [6.95, .60], [7.10, .56], [7.13, .32]];
const BASE = [[7.13, .32], [7.02, .16], [6.3, -.3], [6.1, -.34], [5.0, -.8], [4.35, -.92], [4.2, -1.2], [4.8, -1.42], [5.1, -1.46], [5.2, FLOOR_Y]];
const RAMP = [[LIP_R, surfaceY(LIP_R)], [6.2, 1.2], [6.55, 1.0], [7.12, .5], [7.2, .3]];

function buildRim(kit) {
 const {rim} = kit.look, b = kit.batch(false), part = ([color, metal, rough, glow=0]) => ({tint:linear(color), pbr:[metal, rough, glow]});
 const body = part(rim.body), trim = part(rim.trim), lip = part([rim.trim[0], .8, .42]), panel = part(rim.panel), dark = part(rim.dark), segs = kit.pick(12, 20, 34), around = kit.pick(48, 72, 120);
 const led = kit.batch(false), strip = {tint:linear(kit.look.led), pbr:[0, 0, 0]}, alarm = {tint:linear(DANGER), pbr:[1, 0, 0]};
 GATES.forEach((gate, i) => {
  const a0 = gate+GATE_HALF, a1 = GATES[(i+1)%3]+(i === 2 ? TAU : 0)-GATE_HALF, n = 6, step = (a1-a0)/n;
  b.sweep(RIM, [lip, null, lip, lip, body, dark, body, body, trim, dark, dark, trim, body], {a0, a1, segs, caps:dark});
  led.sweep([RIM[1], RIM[2]], [strip], {a0, a1, segs}); led.sweep([[6.965, .79], [6.965, .61]], [strip], {a0, a1, segs});
  // Bolted panels: raised, bevelled plates that alternate colour around the deck.
  for (let k = 0; k < n; k++) {
   const p0 = a0+step*k+.03, p1 = a0+step*(k+1)-.03, face = k%2 ? body : panel;
   b.sweep([[6.47, 1.33], [6.51, 1.39], [6.86, 1.365], [6.93, 1.28]], [trim, face, trim], {a0:p0, a1:p1, segs:Math.ceil(segs/6), caps:trim});
   if (kit.tier > 0) for (const a of [p0+.035, p1-.035]) b.add(SHAPES.hex, {at:[Math.cos(a)*6.69, 1.385, Math.sin(a)*6.69], size:[.045, .045, .045], turn:[0, a, 0], ...trim});
   const m = (p0+p1)/2, at = r => [Math.cos(m)*r, 0, Math.sin(m)*r];   // rib and strut under each panel
   b.add(SHAPES.box, {at:[at(7.08)[0], .42, at(7.08)[2]], size:[.2, .5, .34], turn:[0, -m, 0], ...trim});
   if (k%2 === 0) b.add(SHAPES.box, {at:[at(5.9)[0], -.72, at(5.9)[2]], size:[2.5, .16, .3], turn:[0, -m, .52], ...body});
  }
  b.sweep(RAMP, [dark], {a0:gate-GATE_HALF, a1:gate+GATE_HALF, segs:10});
  for (const side of [-1, 1]) {   // gate posts with a red light bar on each cheek
   const a = gate+side*(GATE_HALF+.012), x = Math.cos(a), z = Math.sin(a);
   b.add(SHAPES.box, {at:[x*6.24, 1.3, z*6.24], size:[.42, .36, .16], turn:[0, -a, 0], ...panel}); b.add(SHAPES.box, {at:[x*6.8, 1.02, z*6.8], size:[.74, .7, .14], turn:[0, -a, 0], ...panel});
   led.add(SHAPES.box, {at:[x*6.24, 1.485, z*6.24], size:[.34, .03, .07], turn:[0, -a, 0], tint:alarm.tint, pbr:alarm.pbr}); led.add(SHAPES.box, {at:[x*6.8, 1.375, z*6.8], size:[.6, .03, .06], turn:[0, -a, 0], tint:alarm.tint, pbr:alarm.pbr});
   led.add(SHAPES.box, {at:[x*7.18, .95, z*7.18], size:[.03, .6, .06], turn:[0, -a, 0], tint:alarm.tint, pbr:alarm.pbr});
  }
  led.sweep([[6.55, 1.012], [7.12, .512]], [{tint:alarm.tint, pbr:[2, GATE_HALF*6.83, 0]}], {a0:gate-GATE_HALF*.94, a1:gate+GATE_HALF*.94, segs:8});
 });
 b.sweep(BASE, [trim, body, trim, dark, trim, dark, body, trim, dark], {segs:around});
 kit.look.adorn?.(kit, b, part);
 const rimMesh = kit.add(new T.Mesh(b.geometry(), partsMaterial())); rimMesh.castShadow = kit.tier > 1; rimMesh.receiveShadow = kit.tier > 0;
 const glow = kit.shader('attribute vec3 color,pbr;varying vec2 vUv;varying vec3 vC,vK;void main(){vUv=uv;vC=color;vK=pbr;gl_Position=place((modelMatrix*vec4(position,1.)).xyz);}',
  `varying vec2 vUv;varying vec3 vC,vK;uniform float uClose;void main(){vec3 c;float open_=1.-uClose*.94;
   if(vK.x<.5){float cell=smoothstep(.02,.07,abs(fract(vUv.x*1.4)-.5)),chase=smoothstep(.55,1.,sin(vUv.x*1.1-uTime*2.4))*uMotion;c=vC*cell*(1.1+uExcite*.9+chase*(.8+uExcite)+uCheer*.8)+uFlash*1.2;}
   else if(vK.x<1.5)c=vC*(1.7+.6*sin(uTime*3.5)*uMotion)*open_;
   else {float s=abs(vUv.x-vK.y*.94),k=fract(vUv.y*2.6+s*.55-uTime*.9);c=vC*(.05+.5*smoothstep(.42,.52,k)*smoothstep(1.,.92,k))*open_;}
   finish(c,1.);}`);
 kit.add(new T.Mesh(led.geometry(), glow));
}

export function buildBowl(kit) {
 const {look, arena, tier} = kit, wear = wearMap(kit), paint = {cA:{value:linear(look.floor[0])}, cB:{value:linear(look.floor[1])}, cC:{value:linear(look.floor[2])}, cLed:{value:linear(look.led)}};
 const rings = kit.pick(16, 26, 40), profile = Array.from({length:rings+1}, (_, i) => { const r = LIP_R*(1-i/rings); return new T.Vector2(r, surfaceY(r)); });
 const dish = new T.Mesh(new T.LatheGeometry(profile, kit.pick(64, 96, 144)), surfaceMaterial(kit, BOWL[arena.id], `const float VOID=${arena.id === 'void' ? '1.,LANE=5.05' : '0.,LANE=5.5'};`+BOWL_COMMON, {coat:look.coat, first:`vec4 old=texture2D(uWear,p/${WEAR_SPAN.toFixed(1)}+.5);`, tag:'bowl-'+arena.id, uniforms:{...paint, uWear:{value:wear.texture}}}));
 dish.receiveShadow = tier > 0; kit.add(dish);
 const stage = new T.Mesh(new T.RingGeometry(4.4, look.stage, 96, 6).rotateX(-Math.PI/2).translate(0, FLOOR_Y, 0), surfaceMaterial(kit, STAGE[arena.id], STAGE_COMMON, {tag:'stage-'+arena.id, transparent:tier > 0 && look.reflect, uniforms:paint}));
 stage.receiveShadow = tier > 0; kit.add(stage);
 buildRim(kit);
 // Standing curtain of light on the closing boundary, following the curve of the dish.
 const curtain = (radius, body, height) => {
  const m = kit.shader(`uniform float uRadius;${SURFACE_GLSL}varying vec2 vUv;void main(){vUv=uv;float r=${radius};gl_Position=place(vec3(position.x*r,bowlY(r)+uv.y*${height.toFixed(2)},position.z*r));}`,
   `uniform float uClose,uHeat,uWarn;uniform vec3 cLed;varying vec2 vUv;void main(){float g=abs(fract((atan(vW.z,vW.x)-${GATES[0].toFixed(5)})*3./TAU+.5)-.5)*TAU/3.,gate=mix(step(${GATE_HALF.toFixed(3)},g),1.,uClose);${body}}`, {glow:true, side:T.DoubleSide, uniforms:{cLed:paint.cLed}});
  const mesh = kit.add(new T.Mesh(new T.CylinderGeometry(1, 1, 1, kit.pick(48, 72, 96), 1, true), m), {order:1}); mesh.visible = false; return mesh;
 };
 const fence = curtain('uRadius', 'vec3 tone=mix(cLed,vec3(1.,.2,.07),uClose);float k=pow(1.-vUv.y,2.2),bars=.55+.45*sin(vUv.x*TAU*60.+uTime*3.);finish(tone*k*bars*.75*gate,1.);', .5);
 const flames = arena.id !== 'volcano' ? null : curtain('min(uRadius+.05,5.72)', `float n=texture2D(uNoise,vec2(vUv.x*9.,vUv.y*.35-uTime*.55)).r*.65+texture2D(uNoise,vec2(vUv.x*23.,vUv.y*.6-uTime*.9)).g*.5;
  float f=smoothstep(vUv.y*1.05,vUv.y*1.05+.3,n*(.55+uHeat*.5))*(uWarn*.25+uHeat);finish(mix(vec3(1.,.12,.01),vec3(1.,.55,.12),f)*f*f*1.5*gate,1.);`, .85);
 return {fence, flames, wear};
}
