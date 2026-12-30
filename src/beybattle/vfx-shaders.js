// GLSL for the pooled combat-effect layers. Every layer outputs premultiplied
// colour: alpha 0 adds light, alpha 1 covers what is behind it, so shapes keep a
// saturated edge even over a bright stadium floor.
import {SURFACE_GLSL} from './surface.js';

// `style` ids shared with the JS side (instance attribute iB.x).
export const FLOOR = {SHOCK:0, WARN:1, HEX:2, VORTEX:3, ROSETTE:4, STAR:5, CRACK:6, PULSE:7, MARK:8, POOL:9, LANE:10};
export const SPRITE = {STAR:0, BURST:1, DUST:2, PLUS:3, LEAF:4, SHARD:5, CONFETTI:6, SLASH:7, ORB:8, FLARE:9, HEXCHIP:10};
export const WALL = {WAVE:0, FLAME:1, PILLAR:2};
export const SHELL = {DOME:0, SHATTER:1, COMET:2, BOW:3, LOCK:4, NOVA:5};
export const ARC = {HELIX:0, TENDRIL:1, ORBIT:2, SPIRAL:3};
export const PLATE = {ARMOUR:0, MIRROR:1};

const COMMON = `#define TAU 6.2831853
uniform float time;uniform sampler2D noiseMap;
vec4 noise(vec2 p){return texture2D(noiseMap,p);}
float inv(float x){return max(0.,1.-x);} // safe for pow(): MSAA can extrapolate past 1
float hash(float n){return fract(sin(n*91.345)*4745.32);}
`;
// Instance data: iA position+size, iB style/alpha/life/rotation, iC colour+extra, iD extras.
const VERT = COMMON + SURFACE_GLSL + `
attribute vec4 iA,iB,iC,iD;varying vec4 vB,vC,vD;varying vec2 vUv;
float ground(vec2 p){return bowlY(min(length(p),6.1));}
`;
const FRAG = COMMON + `varying vec4 vB,vC,vD;varying vec2 vUv;
const vec3 HOT=vec3(1.,.96,.88);
float line(float d,float w){float f=fwidth(d);return 1.-smoothstep(w,w+f*1.5+1e-4,abs(d));}
float cut(float d){float f=fwidth(d)+1e-4;return smoothstep(-f,f,d);}
`;
// Hue-preserving shoulder, then coverage: a bright pixel also hides what is
// behind it. Overlaps settle on a colour instead of adding up to white, and the
// effects stay saturated over a pale stadium floor. TONE_MAPPING is only set when
// drawing straight to the screen (tier 0), where blending is harsher.
const END = `
 #ifdef TONE_MAPPING
 col*=.7;
 #endif
 col*=1./(1.+.34*max(col.r,max(col.g,col.b)));a=max(a,min(.92,.72*max(col.r,max(col.g,col.b))));
 gl_FragColor=vec4(col*vB.y,clamp(a*vB.y,0.,1.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.a=min(gl_FragColor.a,1.);}`;

export const floorShader = [VERT + `varying float vR,vEdge;
void main(){vB=iB;vC=iC;vD=iD;vR=iA.w;
 // Travelling rings only need their outer band; skip shading the empty middle.
 float hollow=iB.x<.5||abs(iB.x-7.)<.5?max(0.,1.-2.2/iA.w):iD.x,r=mix(hollow,1.,position.y),a=position.x*TAU;vUv=vec2(cos(a),sin(a))*r;
 vec2 w=iA.xz+vUv*iA.w;vEdge=1.-smoothstep(5.7,6.12,length(w));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(w.x,ground(w)+iA.y,w.y,1.);}`,
FRAG + `varying float vR,vEdge;
float hexd(vec2 p){p=abs(p);return max(p.x*.866+p.y*.5,p.y);}
vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
void main(){float s=vB.x,t=vB.z,rr=length(vUv),base=atan(vUv.y,vUv.x),ang=base+vB.w,u=ang/TAU,w=rr*vR,a=0.;
 vec3 tint=vC.rgb,col=vec3(0.);float inside=cut(1.-rr);
 if(s<.5){ // shock ring: crisp leading edge, streaked falloff behind it
  float e=(1.-rr)*vR,n=noise(vec2(u*4.,w*.1-t*.4)).r;
  float tail=exp(-e*(2.2+7.*n))*inside,core=exp(-e*(14.+12.*t))*inside;
  col=tint*(tail*(.12+n*1.1)+core*2.)+HOT*core*core*.9;a=tail*.4+core*.6;
 }else if(s<1.5){ // wind-up warning: chevrons sucked inward, rim fills like a fuse
  float seg=fract(u*8.)-.5,ph=fract(w*2.1+abs(seg)*1.5+time*(1.1+2.4*t));
  float bar=smoothstep(0.,.1,ph)*(1.-smoothstep(.44,.54,ph))*(1.-smoothstep(.33,.39,abs(seg)));
  float body=bar*smoothstep(.93,.8,rr)*smoothstep(vD.x,vD.x+.2,rr);
  float rim=line(rr-.955,.022),fuse=step(fract(base/TAU+.25),t);
  col=tint*(body*(.8+1.6*t)+rim*(.45+1.7*fuse))+HOT*rim*fuse*.22;a=body*.8+rim*.85;
 }else if(s<2.5){ // hex armour sigil
  vec2 p=turn(vUv,vB.w),q=turn(vUv,-vB.w*.7+.5236);float h=hexd(p),k=hexd(q);
  float l=line(h-.84,.016)+line(h-.76,.006)+line(k-.6,.011)+line(k-.3,.008);
  float tick=line(rr-.9,.04)*step(.62,fract(u*36.))*step(.84,h);
  float spoke=(1.-smoothstep(.0,.02,abs(fract(atan(p.y,p.x)/TAU*6.)-.5)*rr))*step(.3,k)*step(k,.6);
  float fill=smoothstep(.2,.84,h)*step(h,.84);
  col=tint*(l*1.7+tick*1.1+spoke*1.1+fill*.3)+HOT*l*.22;a=l*.7+fill*.35;
 }else if(s<3.5){ // vortex: dark throat, bright log-spiral arms
  float n=noise(vec2(u*2.,log(rr+.06)*.4+time*.5)).r;
  float arm=sin(ang*3.+log(rr+.05)*6.5+time*8.)*.5+.5,m=smoothstep(.55,.8,arm*.75+n*.5);
  float mask=smoothstep(1.,.72,rr)*smoothstep(.1,.34,rr);
  col=tint*m*mask*1.8+HOT*smoothstep(.95,1.15,arm*.75+n*.5)*mask*.8;a=smoothstep(1.,.5,rr)*.65;
 }else if(s<4.5){ // mending flower
  float r1=.6+.26*cos(ang*6.),r2=.44+.16*cos((base-vB.w)*6.+3.1416);
  float l=line(rr-r1,.013)+line(rr-r2,.01)+line(rr-.93,.012)+line(rr-.89,.005);
  float fill=cut(r1-rr)*smoothstep(.1,.8,rr/r1);
  col=tint*(l*1.7+fill*.4)+HOT*l*.22;a=l*.6+fill*.35;
 }else if(s<5.5){ // counter stance: crossed blades dial
  vec2 p=abs(turn(vUv,vB.w)),q=abs(turn(vUv,-vB.w+.785));
  float f=pow(p.x+1e-3,.55)+pow(p.y+1e-3,.55),g=pow(q.x+1e-3,.55)+pow(q.y+1e-3,.55);
  float l=line(f-.98,.02)+line(rr-.95,.012)+line(rr-.86,.006),l2=line(g-.82,.015);
  float tick=step(.86,rr)*step(rr,.95)*step(.7,fract(u*24.)),fill=cut(.98-f);
  col=tint*(l*1.8+l2*1.1+tick*1.+fill*.4)+HOT*l*.28;a=l*.7+fill*.35;
 }else if(s<6.5){ // glowing floor cracks that cool
  float jag=noise(vec2(u*2.,vB.w)).g*.5+noise(vec2(rr*.9,u*3.+vB.w)).r*.35;
  float sp=abs(fract(u*7.+jag*1.6)-.5)*rr*2.,wd=.085*(1.-rr)*(1.-t*.6);
  float len=smoothstep(1.,.75,rr+jag*.4),l=(1.-smoothstep(wd*.35,wd,sp))*len;
  float hot=(1.-t)*(1.-t);
  col=mix(tint*vec3(1.,.4,.2),tint+HOT*.25,hot)*l*(.35+2.8*hot)+tint*exp(-rr*5.)*hot*.7;a=l*.8;
 }else if(s<7.5){ // stadium-wide pulse, lights a hex grid as it passes
  float e=(1.-rr)*vR;vec2 g=vUv*vR*1.5;vec2 k=vec2(1.,1.732),c1=mod(g,k)-k*.5,c2=mod(g-k*.5,k)-k*.5;
  vec2 c=dot(c1,c1)<dot(c2,c2)?c1:c2;float edge=line(.5-max(abs(c.x),dot(abs(c),vec2(.5,.866))),.018);
  float band=exp(-e*1.15)*inside,core=exp(-e*11.)*inside;
  col=tint*(band*(.22+edge*1.6)+core*1.9)+HOT*core*core*.8;a=band*.35+core*.5;
 }else if(s<8.5){ // static readable marker (reduced motion)
  float l=line(rr-.94,.03)+line(rr-.8,.012),f=smoothstep(.45,.94,rr)*inside;
  col=tint*(l*1.3+f*.25);a=l*.8+f*.2;
 }else if(s<9.5){float f=max(0.,1.-rr);col=tint*f*f*(1.+f);a=0.;
 }else{ // downhill lane: chevrons running from the blade above to the one below
  vec2 p=turn(vUv,vB.w)*vR;float side=abs(p.y),ph=fract((p.x+side*.8)*1.25-time*2.2);
  float bar=smoothstep(.0,.08,ph)*(1.-smoothstep(.42,.5,ph))*(1.-smoothstep(.36,.42,side))*smoothstep(.85,1.05,p.x)*smoothstep(1.,.86,rr);
  col=tint*bar*2.+HOT*bar*.25;a=bar*.8;
 }
 col*=vEdge;a*=vEdge;` + END];

export const spriteShader = [VERT + `
void main(){vB=iB;vC=iC;vD=iD;vUv=position.xy;
 vec4 m=modelViewMatrix*vec4(iA.xyz,1.);float c=cos(iB.w),s=sin(iB.w);vec2 q=position.xy*vec2(iD.x,iD.z);
 m.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*iA.w;gl_Position=projectionMatrix*m;
 // Pull towards the camera in depth only, so bodies never slice a flash.
 vec4 f=projectionMatrix*vec4(m.xy,min(m.z+iD.y,-.12),1.);gl_Position.z=f.z/f.w*gl_Position.w;}`,
FRAG + `
void main(){float s=vB.x,t=vB.z,r=length(vUv),a=0.;vec2 p=vUv,b=abs(p);vec3 tint=vC.rgb,col=vec3(0.);
 if(s<.5){ // four-point anime glint with a small diagonal cross
  float f=pow(b.x,.5)+pow(b.y,.5),g=pow(abs(p.x+p.y)*.95,.5)+pow(abs(p.x-p.y)*.95,.5);
  float k=smoothstep(.98,.6,f),d=smoothstep(.66,.45,g),c=smoothstep(.2,.04,r);
  col=tint*(k*1.4+d*.8+exp(-r*8.)*.3*(1.-smoothstep(.7,1.,r)))+HOT*(k*k*k*.7+c*.9);
 }else if(s<1.5){ // comic impact: ragged spikes, hollowing out as it opens
  float u=atan(p.y,p.x)/TAU*17.+vD.w*7.,id=floor(u),f=abs(fract(u)-.5)*2.;id=mod(id,17.);
  float h=hash(id+vD.w*17.),len=.42+.58*h,hole=len*mix(.3,.93,t),q=clamp((r-hole)/(len-hole),0.,1.);
  // A ring of needles, tapered at both ends: the blade in the middle stays clear.
  float w=pow(1.-q,1.25)*min(1.,q*3.)*(.62-.46*t)*.8/(.4+r),o=cut(w-f)*step(hole,r),i=cut(w*.42-q*.12-f)*step(hole,r);
  col=tint*o*1.9+(tint+vec3(1.,.8,.42))*i*1.2;a=o*.9;
 }else if(s<2.5){ // cel-shaded dust puff
  vec2 q=p*.32+vec2(vD.w,vD.w*.37);float n=noise(q).r*.65+noise(q*2.3+t*.1).b*.35;
  float d=1.-r-(n-.35)*.85-t*.45,body=smoothstep(0.,.14,d);
  float lit=smoothstep(-.35,.5,p.y*.8-p.x*.25+(noise(q+vec2(.05,-.07)).r-n)*3.);
  col=tint*mix(.42,1.,lit)*body;a=body;
 }else if(s<3.5){float c=min(b.x,b.y),l=max(b.x,b.y),k=cut(.13-c)*cut(.72-l);
  col=tint*(k*2.+exp(-r*4.)*.6*(1.-r))+HOT*k*cut(.05-c)*1.2;a=k*.7;
 }else if(s<4.5){ // leaf: vesica with a bright vein
  float e=1.-length(vec2(b.x+.75,p.y))/1.25,k=cut(e),v=cut(.035-b.x)*k;
  col=tint*k*(.9+.8*step(0.,p.x))+HOT*v*.7;a=k*.9;
 }else if(s<5.5){ // tumbling glass shard
  float k=cut(min(min(p.y+.62+p.x*.25,.55-p.y*.62-p.x*1.1),.5-p.y*.45+p.x*1.25)),f=step(p.x*.7,p.y*.4);
  float glint=pow(inv(abs(vD.x)),4.);
  col=tint*k*(.7+f*1.3)+HOT*k*(glint*3.+f*.12);a=k*.7;
 }else if(s<6.5){float l=.35+.75*abs(vD.x);col=tint*l;a=1.;
 }else if(s<7.5){ // sword slash: tapered crescent, wiped on from one end
  float o=length(p-vec2(0.,-.55)),an=atan(p.x,p.y+.55),wipe=smoothstep(-1.15,-1.,an)*(1.-smoothstep(-.9+t*4.2,-.75+t*4.2,an));
  float th=.2*cos(clamp(an*1.35,-1.57,1.57))*(1.-t*.7),d=th-abs(o-1.3+th*.5),k=cut(d)*wipe,c=cut(d-th*.45)*wipe;
  col=tint*(k*2.2+exp(-abs(o-1.25)*9.)*wipe*.35)+HOT*c*.9;a=k*.85;
 }else if(s<8.5){float k=cut(.42-r),g=max(0.,1.-r);col=tint*(k*1.8+g*g*1.2)+HOT*cut(.2-r)*2.;a=k*.5;
 }else if(s<9.5){ // anamorphic lens flare
  float l=exp(-b.y*42.)*pow(inv(b.x),1.6),c=exp(-r*16.);col=tint*l*1.3+HOT*(exp(-b.y*130.)*pow(inv(b.x),3.)*1.2+c*.3);
 }else{float h=max(b.x*.866+b.y*.5,b.y),k=cut(.8-h),l=line(h-.7,.07); // hex shield chip
  col=tint*(l*2.6+k*.45)+HOT*(l*.25+k*pow(inv(abs(vD.x)),4.)*3.);a=k*.5;
 }` + END];

export const wallShader = [VERT + `varying float vV,vEdge,vFace;
void main(){vB=iB;vC=iC;vD=iD;float s=iB.x,v=position.y,u=position.x,a=u*TAU,r=iA.w,h=iD.x;vV=v;vUv=vec2(u,v);
 if(s<.5){float n=noise(vec2(u*3.+iB.w,time*.22)).r;h*=(.55+.9*n)*smoothstep(0.,.14,iB.z)*(1.-.55*iB.z);r+=(v*v*v*.62-sin(v*3.1416)*.28)*min(h,1.6);}
 else if(s<1.5)r*=1.-.3*v+.12*sin(v*3.1416);
 else r*=1.+.25*v;
 vec2 w=iA.xz+vec2(cos(a),sin(a))*r;vEdge=1.-smoothstep(5.9,6.5,length(w));
 vFace=dot(vec2(cos(a),sin(a)),normalize(cameraPosition.xz-w+1e-4));
 vec3 p=vec3(w.x,ground(w)+iA.y+v*h,w.y);vEdge*=smoothstep(1.2,4.4,distance(cameraPosition,p)); // never a curtain across the lens
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
FRAG + `varying float vV,vEdge,vFace;
void main(){float s=vB.x,v=clamp(vV,0.,1.),u=vUv.x,a=0.;vec3 tint=vC.rgb,col=vec3(0.);
 if(s<.5){ // energy tsunami: cel-banded water, torn white crest
  float n=noise(vec2(u*7.+vB.w,v*.5-time*.9)).r,m=noise(vec2(u*16.,v*.8-time*1.6)).b;
  float top=1.-smoothstep(.86,.95,v+(m-.5)*.55),foam=smoothstep(.72,.8,v+(m-.5)*.7)*top;
  float band=smoothstep(.5,.56,n+v*.12)*.7+smoothstep(.62,.66,n+v*.1)*.8;
  float foot=exp(-v*9.);
  col=(tint*(.16+v*.32+band*.85+foot*1.2+foam*.8)+HOT*(foam*.85+foot*.12))*top;a=(.62+.3*foam)*top;
  float near=1.-.5*smoothstep(0.,.35,vFace);col*=near;a*=near; // see the caster through the near side
 }else if(s<1.5){ // flame tongues with a hard two-tone edge
  float n=noise(vec2(u*3.,v*.24-time*.8+vB.w)).r*.62+noise(vec2(u*4.,v*.34-time*1.35)).b*.5;
  float f=n-.44-v*.46,up=smoothstep(0.,.2,v),o=smoothstep(0.,.05,f)*up,i=smoothstep(.12,.18,f)*up;
  col=tint*(o*(.75+.6*v)+exp(-v*7.)*.3+smoothstep(-.12,.05,f)*up*.18)+(tint+HOT*.35)*i*(1.-.5*v);a=o*.35;
 }else{ // light pillar: soft at the silhouette, and mostly behind the blade
  float ray=noise(vec2(u*3.+vB.w,time*.05)).r*noise(vec2(u*7.-time*.03,.3)).b;
  float f=pow(1.-v,1.6)*smoothstep(0.,.08,v)*vFace*vFace*(vFace<0.?1.:.18);col=(tint*(.12+ray*2.8)+HOT*ray*ray*.8)*f;}
 col*=vEdge;a*=vEdge;` + END];

export const shellShader = [VERT + `attribute vec3 bary,cell;varying vec3 vN,vP,vV,vBary,vCell;
void main(){vB=iB;vC=iC;vD=iD;vBary=bary;vCell=cell;vUv=vec2(0.);float s=iB.x;vec3 p=position,n=position;vP=p;
 if(s>1.5&&s<3.5){vec3 d=iD.xyz;float ax=dot(p,d);vec3 q=p-d*ax;
  if(s<2.5){float back=max(0.,-ax);p=d*(ax<0.?ax*iD.w:ax*1.05)+q*(1.-.55*back)*1.12;n=normalize(q+d*max(ax,0.)+d*.15);}
  else{float f=1.-max(ax,0.);p=d*(1.25-f*f*iD.w)+q*(.35+f*1.55);n=normalize(q*1.2+d*.55);}
  vP=vec3(ax,q.x*d.z-q.z*d.x,q.y);}
 vec3 w=iA.xyz+p*iA.w;vN=n;vV=cameraPosition-w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
FRAG + `uniform vec3 teamA,teamB;varying vec3 vN,vP,vV,vBary,vCell;
void main(){float s=vB.x,t=vB.z,a=0.;if(s>3.5&&!gl_FrontFacing)discard; // rim shells: one clean layer
 vec3 tint=vC.rgb,col=vec3(0.),N=normalize(vN),V=normalize(vV);
 float facing=abs(dot(N,V)),fres=pow(inv(facing),2.4);
 if(s<1.5){ // geodesic hex panels (dual of the icosphere)
  float hi=max(vBary.x,max(vBary.y,vBary.z)),lo=min(vBary.x,min(vBary.y,vBary.z)),e=2.*hi+lo-1.;
  float id=floor((vBary.x>=hi?vCell.x:vBary.y>=hi?vCell.y:vCell.z)+.5),h=hash(id+3.);
  if(s<.5){
   float on=smoothstep(h*.6,h*.6+.25,t)*smoothstep(-.32,-.12,vP.y),l=1.-smoothstep(.035,.05+fwidth(e)*1.4,e);
   float d=acos(clamp(dot(vP,vD.xyz),-1.,1.)),k=(d-vD.w*5.5)*3.2,rip=exp(-k*k)*exp(-vD.w*2.6)*step(0.,vD.w);
   float pop=exp(-abs(t-h*.6-.2)*9.)*step(t,.999),lit=smoothstep(.8,1.,sin(time*2.6+h*TAU))*.28;
   col=tint*(fres*1.3+l*(.4+fres*1.5+rip*2.6+pop*1.4)+lit*(.4+fres)+rip*1.+pop*.35)+HOT*(rip*l*1.4+pow(fres,3.)*.35+pop*l*.3);
   a=fres*.4+l*.3+rip*.25;col*=on;a*=on;
  }else{ // the dome bursts: panels shrink inside their cells as it expands
   float k=cut(e-t*.95),l=k*(1.-smoothstep(t*.95+.05,t*.95+.12,e));
   col=tint*(k*(.3+fres)+l*2.)+HOT*l*.45*(1.-t);a=k*.4;}
 }else if(s<2.5){ // comet: fire sheet torn back from a white-hot nose
  float ax=vP.x,an=atan(vP.y,vP.z)/TAU,n=noise(vec2(an*3.,ax*.32+time*1.9)).r,m=noise(vec2(an*7.,ax*.5+time*3.1)).b;
  float nose=smoothstep(.1,.95,ax),f=n*.85+m*.5+ax*.3-.42;
  float o=smoothstep(.0,.05,f),i=smoothstep(.24,.3,f),rim=pow(inv(facing),1.4);
  col=(tint*o*1.5+vec3(1.,.5,.08)*i*1.5)*(rim*rim*1.05+.02)+HOT*nose*pow(rim,3.)*.8;a=o*rim*rim*.5;
 }else if(s<3.5){ // bow shock: thin curved sheets ahead of the blade
  float ax=vP.x,an=atan(vP.y,vP.z)/TAU,n=noise(vec2(an*5.,ax*.6+time*2.6)).r;
  float body=smoothstep(.02,.5,ax),edge=pow(inv(facing),2.2);
  col=(tint*(edge*1.6+smoothstep(.6,.66,n)*.55)+HOT*edge*edge*.8)*body;a=edge*body*.3;
 }else if(s<4.5){ // spin clash: two energies pressing on one crackling seam
  float side=dot(vP,vD.xyz)-vD.w,wob=noise(vP.xy*.6+time*.4).r-.5,sd=side+wob*.3;
  vec3 c=mix(teamA,teamB,cut(sd));float rg=noise(vec2(atan(vP.z,vP.x)/TAU*3.,vP.y*.8)+vec2(time*.21,-time*.34)).g;fres=pow(inv(facing),3.6);
  float bolt=smoothstep(.84,.97,rg),seam=exp(-abs(sd)*13.);
  col=c*(fres*2.+bolt*(.12+fres*2.5))+HOT*(seam*(.1+fres*1.2)+pow(fres,3.)*.2);
 }else{ // nova: rim-lit blast skin that burns away
  float n=noise(vec2(atan(vP.z,vP.x)/TAU*3.,vP.y*.6-t*.3)).r,k=smoothstep(t*1.05-.12,t*1.05,n+.1),b=k*(1.-smoothstep(t*1.05,t*1.05+.12,n+.1));
  col=(tint*(fres*1.9+b*1.3*(1.-t)*inv(facing))+HOT*fres*fres*.25)*k;}
` + END];

export const arcShader = [VERT + `varying float vV;
// Ribbon spine for each style. s runs 0 (tail) to 1 (head).
vec3 spine(float s){float k=iB.x,ph=iB.w;
 if(k<.5){float a=ph+s*TAU*1.35;float r=iD.x*(1.05-.35*s);return iA.xyz+vec3(cos(a)*r,s*iD.y,sin(a)*r);}
 if(k<1.5){vec3 d=iD.xyz-iA.xyz;float L=max(length(d),.01);vec3 f=d/L,x=normalize(vec3(-f.z,0.,f.x)+vec3(0.,1e-4,0.)),y=cross(x,f);
  float b=sin(s*3.1416),a=ph+s*7.;return iA.xyz+d*s+(x*cos(a)+y*sin(a))*b*iD.w+vec3(0.,b*.45,0.);}
 if(k<2.5){float a=ph+s*iD.y;return iA.xyz+vec3(cos(a)*iD.x,iD.z*sin(a*2.+ph),sin(a)*iD.x);}
 float a=ph-s*iD.y,r=mix(iD.x,iD.z,s);vec2 w=iA.xz+vec2(cos(a),sin(a))*r;return vec3(w.x,ground(w)+iA.y,w.y);}
void main(){vB=iB;vC=iC;vD=iD;float s=position.y;vUv=vec2(position.x,s);vV=s;
 vec3 p=spine(s),q=spine(s+.01),e=normalize(cross(q-p,cameraPosition-p)+1e-5);
 float wd=iA.w*(.12+.88*smoothstep(0.,.5,s)*smoothstep(1.02,.8,s));
 gl_Position=projectionMatrix*viewMatrix*vec4(p+e*position.x*wd,1.);}`,
FRAG + `varying float vV;
void main(){float s=vV,v=abs(vUv.x),t=vB.z,n=noise(vec2(s*.9-time*1.7+vB.w,vUv.x*.16+vB.w*.3)).r;vec3 tint=vC.rgb;
 float ends=smoothstep(0.,.16,s)*smoothstep(1.,.93,s),body=smoothstep(1.,.45,v+(1.-n)*.75-.22)*ends,core=smoothstep(.42,.1,v)*ends;
 vec3 col=tint*(body*1.7+core)+HOT*core*(.4+n*1.5)*vC.w;float a=body*.6;` + END];

export const plateShader = [VERT + `varying vec3 vW;varying vec2 vQ;
void main(){vB=iB;vC=iC;vD=iD;vUv=position.xy;vec3 p=position;vQ=vec2(uv.x,uv.y);
 if(iB.x>.5){p.y*=abs(p.y)>.75?1.75:.75;p.x*=.5;}
 p*=iA.w;float c=cos(iD.x),s=sin(iD.x);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z); // roll
 c=cos(iD.y);s=sin(iD.y);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);                 // tilt
 c=cos(iB.w);s=sin(iB.w);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);                // yaw
 vW=iA.xyz+p;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
FRAG + `varying vec3 vW;varying vec2 vQ;
void main(){vec3 tint=vC.rgb,N=normalize(cross(dFdx(vW),dFdy(vW))),V=normalize(cameraPosition-vW),R=reflect(-V,N);
 float fres=pow(inv(abs(dot(N,V))),3.),a=1.;vec3 col;
 // A few procedural soft-boxes stand in for a reflection map.
 float sky=smoothstep(-.1,.9,R.y),strip=smoothstep(.86,.9,sin(R.x*5.+R.z*3.+1.))+smoothstep(.9,.94,sin(R.z*7.-R.y*4.));
 if(vB.x<.5){float e=vQ.x,l=line(e-.93,.05)+line(e-.55,.035),chev=step(.55,e)*step(e,.93);
  col=tint*(.1+sky*.22+strip*.22+chev*.1)+tint*l*(1.35+vC.w*2.)+HOT*(l*vC.w*.8+fres*.2);a=.86;
 }else{ // polished shard: dark-to-sky gradient with a glint travelling up the glass
  float g=clamp(vUv.y*.4+.5+R.y*.35,0.,1.),band=abs(fract(vUv.y*.3+vUv.x*.35-time*.7+vB.w*.2)-.5);
  col=mix(tint*.1+vec3(.02,.03,.05),tint*.35+vec3(.5,.56,.62),g*g)+HOT*(strip*.5+smoothstep(.07,.03,band)*1.5)+tint*(fres*1.4+.12)+(tint+HOT)*vC.w*(.9+strip*2.)+tint*line(vQ.x-.97,.06)*1.5;a=.96;}
 ` + END];

export const streakShader = [COMMON + `attribute vec4 iA,iB,iC;varying vec2 vUv;varying vec4 vC;varying float vHeat;
void main(){vC=iC;vHeat=iB.w;float s=position.y;vUv=position.xy;
 vec4 h=modelViewMatrix*vec4(iA.xyz,1.),q=modelViewMatrix*vec4(iB.xyz,1.),m=mix(q,h,s);
 vec2 d=h.xy/max(.1,-h.z)-q.xy/max(.1,-q.z);d=dot(d,d)<1e-10?vec2(0.,1.):normalize(d);
 // Never thinner than about a pixel, so distant sparks glint instead of crawl.
 float w=max(iA.w*(iC.w>1.5?1.:mix(.3,1.,s)),-m.z*.00125);
 m.xy+=(vec2(-d.y,d.x)*position.x+d*(s*2.-1.)*.8)*w;gl_Position=projectionMatrix*m;}`,
COMMON + `varying vec2 vUv;varying vec4 vC;varying float vHeat;
void main(){float x=inv(vUv.x*vUv.x),s=clamp(vUv.y,0.,1.),bolt=step(1.5,vC.w),k=vHeat*mix(.25+.75*s,1.,bolt),core=pow(x,5.);
 vec3 steel=mix(vec3(1.,.1,.01),vec3(1.,.4,.05),smoothstep(.08,.45,k));steel=mix(steel,vec3(1.,.72,.26),smoothstep(.45,1.,k));
 vec3 tint=mix(vC.rgb,vec3(1.,.98,.94),core*smoothstep(.3,.9,k)*.5),c=mix(tint,steel,step(.5,vC.w)*(1.-bolt));
 float g=(k*k*7.+k*1.6)*(x*x*.45+core)*(1.-.45*bolt);
 vec4 vB=vec4(1.);vec3 col=c*g*mix(s*s*.7+.3*s,1.,bolt);float a=0.;` + END];

// Blade ribbons are rebuilt on the CPU: aInfo = age 0..1, side -1..1, kind, heat.
export const trailShader = [COMMON + `attribute vec4 aInfo;attribute vec4 aColor;varying vec4 vI,vC;varying vec2 vW;
void main(){vI=aInfo;vC=aColor;vW=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
COMMON + `varying vec4 vI,vC;varying vec2 vW;
void main(){vec4 vB=vec4(1.);float age=vI.x,v=vI.y,e=abs(v),heat=vI.w,a=0.;vec3 col=vec3(0.),HOT=vec3(1.,.96,.88);
 float n=noise(vW*.33+vec2(0.,time*.1)).r,m=noise(vec2(vC.w*.16-time*.9,v*.22)).b;
 if(vI.z<.5){ // floor ribbon: twin light rails normally, a torn blaze when rushing
  float f=1.-age,rail=smoothstep(.62,.8,e)*(1.-smoothstep(.86,1.,e)),fill=1.-smoothstep(.2,1.,e);
  float fire=smoothstep(.35,.5,m+f*.75-e*.7);
  col=vC.rgb*((rail*1.1+fill*.18)*f*f*(1.-heat)+heat*fire*f*1.5)+HOT*heat*smoothstep(.82,.98,m*.45+f*.75-e*.9)*1.1;a=heat*fire*f*.6+rail*f*f*.4*(1.-heat);
 }else if(vI.z<1.5){ // skid: metal-hot groove cooling to nothing
  float cool=max(0.,1.-age*1.15),l=1.-smoothstep(.15,1.,e+(n-.5)*.6),k=cool*cool*heat;
  col=mix(vec3(.9,.07,.01),vec3(1.,.5,.13),smoothstep(.25,.8,k))*l*k*2.6+HOT*pow(l,4.)*smoothstep(.6,1.,k)*1.3;a=l*heat*.5*(1.-age);
 }else{ // standing flame curtain above the rushing blade's path
  float y=v*.5+.5,f=m*.8+n*.25+(1.-age)*.55-y*.95-.28,o=smoothstep(0.,.06,f),i=smoothstep(.2,.27,f);
  col=(vC.rgb*o*1.2+(vC.rgb+HOT*.5)*i*.9)*heat;a=o*.45*heat;}
` + END];
