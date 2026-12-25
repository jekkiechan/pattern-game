// The six arena worlds. LOOKS holds palette, light and sky for each; WORLDS builds the scenery.
// Clear cone: outside radius 7 nothing solid rises above .55*r+1 (the seating stays near .47*r,
// so the intro crane at r=34, h=16 always sees over it).
import * as T from 'three';
import {GATES, GATE_HALF} from './engine.js';
import {SHAPES, FLOOR_Y, TAU, linear, cloud, terrace} from './stadium-kit.js';
import {displays} from './stadium-displays.js';

const {smoothstep} = T.MathUtils;
const bake = (sky, ground, key, keyGain, dir, under=null) => ({sky:linear(sky), ground:linear(ground), key:linear(key, keyGain), dir:new T.Vector3(...dir).normalize(), under});
const polar = (r, a, y=0) => [Math.cos(a)*r, y, Math.sin(a)*r];
const SIDES = GATES.map(g => g-Math.PI/3);   // the three directions between the gates
const facesStand = (a, limit=.86) => SIDES.some(s => Math.cos(a-s) > limit);

const STARS = `vec3 stars(vec3 d,float k){vec3 g=d*k,i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec3(1.7,9.2,5.3)))*437.58),s=fract(h*57.3);
  return mix(vec3(1.,.8,.65),vec3(.7,.82,1.),s)*step(.93,h)*smoothstep(.34*s+.08,0.,length(f))*(.4+2.*s);}\n`;
const SKIES = {
 stadium: `vec3 sky(vec3 d){float e=d.y,a=atan(d.z,d.x);vec3 c=mix(vec3(.010,.022,.06),vec3(.003,.006,.016),smoothstep(.1,.8,e))+vec3(.02,.06,.16)*exp(-abs(e-.32)*9.);
  if(e>.3){vec2 q=d.xz/e;float r=length(q),rib=smoothstep(.03,.012,abs(fract(a*18./TAU)-.5)*r*.35),hoop=smoothstep(.035,.015,abs(fract(r*1.6)-.5)/1.6);c+=vec3(.025,.045,.09)*max(rib,hoop);
   float lamp=smoothstep(.09,.03,length(vec2((fract(a*36./TAU)-.5)*r*TAU/36.,(fract(r*.8)-.5)/.8)));c+=vec3(1.6,2.,2.8)*lamp*step(.45,r);}return c;}`,
 rail: `vec3 sky(vec3 d){float e=max(d.y,0.);vec3 c=mix(vec3(.10,.035,.17),vec3(.008,.010,.035),smoothstep(0.,.55,e));float s=.5+.5*d.x;
  c+=mix(vec3(.36,.03,.20),vec3(.01,.22,.27),s)*exp(-e*8.)*.7;vec2 q=d.xz/(e+.22);float n=texture2D(uNoise,q*.07+uTime*.0012).r*.7+texture2D(uNoise,q*.21-uTime*.002).g*.3;
  c+=mix(vec3(.17,.03,.15),vec3(.02,.10,.15),s)*smoothstep(.42,.8,n)*smoothstep(.02,.25,e);return c*(smoothstep(-.5,-.02,d.y)*.8+.2);}`,
 glacier: STARS+`vec3 sky(vec3 d){float below=step(d.y,0.);d.y=abs(d.y);float e=d.y;vec3 c=mix(vec3(.018,.075,.15),vec3(.004,.010,.04),smoothstep(0.,.4,e));
  c+=stars(d,60.)*smoothstep(.05,.3,e);vec2 q=normalize(d.xz);   // curtains hang from a wandering hem; rays follow the compass direction
  for(int i=0;i<2+DETAIL/2;i++){float k=float(i),w=texture2D(uNoise,q*(.13+.05*k)+vec2(uTime*.0012,k*.37)).r,hem=.05+.075*k+(w-.42)*.42,v=e-hem;
   float ray=texture2D(uNoise,q*(1.7+.5*k)+w*.35+uTime*.0016).g,fold=smoothstep(-.012,.02,v)*exp(-max(0.,v)*(9.-1.6*k));
   c+=mix(vec3(.02,1.1,.38),mix(vec3(.05,.45,1.),vec3(.75,.1,.95),.4+.3*k),smoothstep(.02,.24,v))*fold*(.10+3.4*ray*ray*ray)*1.5*(1.-.2*k);}
  return c*mix(1.,.45,below);}`,
 volcano: `vec3 sky(vec3 d){float e=max(d.y,0.);vec2 q=d.xz/(e+.3);float t=uTime*.004,n=texture2D(uNoise,q*.10+t).r*.6+texture2D(uNoise,q*.23-t*1.7).g*.4,m=texture2D(uNoise,q*.05-t).g;
  vec3 c=mix(vec3(.95,.26,.06),vec3(.045,.022,.028),smoothstep(-.02,.34,e));c*=.25+1.9*n*n+.4*m;c+=vec3(1.2,.32,.05)*pow(smoothstep(.40,.80,n*.6+m*.45),2.)*exp(-e*2.6)*1.2;return c+vec3(1.,.36,.07)*exp(-e*13.)*.55;}`,
 cyber: `vec3 sky(vec3 d){float e=abs(d.y);vec3 c=mix(vec3(.004,.045,.075),vec3(.001,.005,.016),smoothstep(0.,.5,e));c+=vec3(.03,.6,.6)*exp(-e*26.)*.5;
  vec2 q=d.xz/max(e,.05),g=abs(fract(q*1.4)-.5)/1.4;float l=smoothstep(.03,.0,min(g.x,g.y));vec2 id=floor(q*1.4);float on=step(.8,hash2(id*.21));c+=vec3(.05,.6,.42)*(l*.16+on*.05)*smoothstep(.12,.4,e);
  vec2 s=vec2(d.x,d.y-.165)/.125;float r=length(s),band=step(.32,fract(s.y*4.5-uTime*.12*uMotion+.2))+step(.25,s.y);   // digital sun
  if(d.z<0.){c+=mix(vec3(.0,.45,.95),vec3(.1,1.,.55),s.y*.5+.5)*smoothstep(1.01,.99,r)*min(1.,band)*.6;c+=vec3(.01,.30,.36)*exp(-max(0.,r-1.)*1.6)*.45;}return c;}`,
 void: STARS+`vec3 sky(vec3 d){float n=texture2D(uNoise,vec2(d.x*.32+d.y*.2,d.z*.32-d.y*.3)+.13).r,m=texture2D(uNoise,vec2(d.z*.7,d.x*.55+d.y*.6)).g,b=exp(-pow(dot(d,normalize(vec3(.35,.75,.55)))*2.1,2.));
  vec3 c=vec3(.004,.004,.014)+mix(vec3(.11,.03,.24),vec3(.32,.08,.26),m)*b*smoothstep(.32,.8,n)*1.5+vec3(.02,.09,.22)*b*m*m;c+=stars(d,60.)*1.2;
#if DETAIL>0
  c+=stars(d.zxy,105.)*.55;
#endif
  // Home planet: a shaded sphere drawn directly into the sky.
  vec3 P=normalize(vec3(-.27,.165,-1.));float k=dot(d,P);if(k>0.){vec3 U=normalize(cross(vec3(0.,1.,0.),P)),V=cross(P,U);vec2 o=vec2(dot(d,U),dot(d,V))/.15;float l=length(o);vec3 L=normalize(vec3(-.65,.5,.42));
   c+=vec3(.12,.4,1.)*exp(-max(0.,l-1.)*9.)*.55*smoothstep(-.9,.7,dot(vec3(o,0.),L))*step(1.,l);
   if(l<1.){vec3 g=vec3(o,sqrt(1.-l*l));float day=smoothstep(-.12,.55,dot(g,L));vec2 uv=vec2(atan(g.x,g.z)*.16+uTime*.0009,g.y*.25);float land=smoothstep(.52,.57,texture2D(uNoise,uv*1.6).r),cl=smoothstep(.5,.78,texture2D(uNoise,uv*vec2(2.2,5.)+.3).g*.6+texture2D(uNoise,uv*7.).r*.4);
    vec3 s=mix(vec3(.012,.10,.36),mix(vec3(.05,.26,.09),vec3(.42,.32,.16),texture2D(uNoise,uv*3.).g),land);s=mix(s,vec3(.95),cl*.85);c=s*day*1.25+vec3(.08,.32,.95)*pow(1.-g.z,2.5)*(.15+day);}}
  float sun=max(0.,dot(d,normalize(vec3(.62,.36,.55))));return c+vec3(1.,.93,.82)*(pow(sun,1800.)*30.+pow(sun,60.)*.35);}`
};

// boxes: soft light panels that only exist in the reflection environment ([x,y,z,w,h,colour,gain]).
export const LOOKS = {
 stadium: {floor:['#335181', '#203a6b', '#122243'], led:'#2f9dff', coat:.75, stage:15.2, reflect:true, exposure:1, fog:['#10275a', .0095],
  rim:{body:['#aab6c6', .05, .3], panel:['#1b58d8', .1, .24], trim:['#b7c2d1', .95, .2], dark:['#121a29', .4, .38]},
  bake:bake('#31456e', '#0c1426', '#7f9ed8', .35, [0, 1, 0]), sky:SKIES.stadium,
  light:{spot:true, at:[-6, 21, 7], color:'#fff6ea', gain:3.4, fill:['#9fc0ff', '#1b2436', .75], back:['#5aa2ff', 1.5, [6, 7, -11]]},
  boxes:[[-9, 16, 6, 14, 6, '#ffffff', 7], [11, 13, 3, 5, 12, '#cfe2ff', 3.5], [0, 9, -17, 22, 2.2, '#4fa6ff', 7], [-17, 5, -4, 2, 12, '#ffffff', 4], [6, 5, 17, 14, 2, '#ffb26b', 4]]},
 rail: {floor:['#34505f', '#1c2f3e', '#ff3d9a'], led:'#19e6cf', coat:.8, stage:17, reflect:true, exposure:1.05, fog:['#2a1240', .0085],
  rim:{body:['#20283a', .55, .28], panel:['#0fa596', .25, .25], trim:['#8f9bb0', .95, .2], dark:['#0a0d16', .5, .3]},
  bake:bake('#3a2c5c', '#0e0a1a', '#2fb4b0', .35, [.6, .3, -.4], {color:linear('#ff3d9a', .5), y:-9, fall:10}), sky:SKIES.rail,
  light:{spot:true, at:[-7, 20, 6], color:'#eef4ff', gain:3.2, fill:['#8fb4ff', '#3a1840', .6], back:['#ff4fae', 1.3, [9, 5, -9]]},
  boxes:[[-8, 15, 6, 12, 5, '#f4f7ff', 9], [14, 5, -6, 2, 14, '#ff3d9a', 9], [-15, 5, -6, 2, 14, '#19e6cf', 9], [0, 7, -17, 16, 1.2, '#b98cff', 7], [10, 12, 9, 6, 4, '#cfe0ff', 3.5]]},
 glacier: {floor:['#154e78', '#2f789f', '#a9d8ea'], led:'#54dcff', coat:1, stage:62, reflect:true, exposure:.98, fog:['#0d3049', .0042],
  rim:{body:['#8fb6c8', .02, .2], panel:['#1f86b8', .1, .16], trim:['#d8e6ee', .9, .18], dark:['#174058', .3, .3]},
  bake:bake('#3f7ea6', '#123750', '#c9fff0', .75, [-.75, .45, .3]), sky:SKIES.glacier,
  light:{at:[-8, 20, 7], color:'#eefaff', gain:2.5, fill:['#a8d8ff', '#2c5f7a', .6], back:['#5cffc0', 1.5, [5, 7, -11]]},
  boxes:[[-8, 16, 6, 13, 6, '#f2fbff', 9], [6, 12, -13, 20, 3, '#4dffb0', 5], [14, 9, 3, 3, 12, '#7fd4ff', 6], [-15, 6, -6, 3, 10, '#9b8cff', 5]],
  adorn(kit, b, part) { rimClutter(kit, b, SHAPES.spike, 54, [part(['#a9e6f8', .05, .08, .10]), part(['#e4f7fd', .02, .16, .06])], [.13, .85], .55); }},
 volcano: {floor:['#6d6a70', '#4b4549', '#3a2723'], led:'#ff7a1f', coat:.25, stage:12.6, reflect:false, exposure:1.02, fog:['#7a2408', .0030],
  rim:{body:['#3a3536', .75, .45], panel:['#a4521f', .85, .32], trim:['#c78a4a', .95, .28], dark:['#171213', .5, .6]},
  bake:bake('#5a3a34', '#5a1c0a', '#ffb27a', .55, [-.6, .5, .6], {color:linear('#ff5a14', 2.2), y:-3.2, fall:5}), sky:SKIES.volcano,
  light:{spot:true, at:[-6, 20, 7], color:'#fff0dd', gain:3.3, fill:['#ffc7a0', '#8a2a0c', .85], back:['#ff6a22', 2.6, [6, 5, -11]]},
  boxes:[[-8, 16, 6, 12, 5, '#fff2e0', 9], [0, -7, 0, 60, 60, '#ff4a10', 1.6], [15, 5, -5, 3, 12, '#ff7a26', 9], [-15, 4, -8, 6, 6, '#ff3a08', 7], [8, 12, 10, 5, 4, '#ffd9b0', 6]],
  adorn(kit, b, part) { rimClutter(kit, b, SHAPES.rock, 42, [part(['#2b2322', .1, .85]), part(['#443634', .15, .8])], [.3, .3], 0); }},
 cyber: {floor:['#1d4353', '#122c3c', '#4fb898'], led:'#2dffa0', coat:.8, stage:150, reflect:true, exposure:1, fog:['#03181d', .0085],
  rim:{body:['#12333a', .5, .28], panel:['#19a372', .3, .25], trim:['#8fb7b5', .95, .2], dark:['#061417', .5, .3]},
  bake:bake('#12454a', '#04161a', '#35ffb0', .2, [0, 1, 0]), sky:SKIES.cyber,
  light:{spot:true, at:[-6, 21, 7], color:'#f0fff8', gain:3.2, fill:['#8fd8f5', '#08343a', .7], back:['#24ffd0', 2, [6, 6, -11]]},
  boxes:[[-8, 16, 6, 12, 5, '#f2fffa', 9], [0, 6, -17, 20, 1.5, '#2dffa0', 8], [15, 6, 3, 1.5, 14, '#33d9ff', 8], [-15, 6, 3, 1.5, 14, '#2dffa0', 7], [8, 13, 8, 5, 4, '#d6fff0', 3.5]]},
 void: {floor:['#6d6788', '#443e5f', '#c9a85c'], led:'#a06bff', coat:.6, stage:10.6, reflect:false, exposure:1, fog:['#07060f', .0012],
  rim:{body:['#9c98ab', .35, .34], panel:['#4b2f96', .35, .28], trim:['#d9b260', 1, .24], dark:['#15121f', .5, .4]},
  bake:bake('#232138', '#100e1c', '#fff1dc', 1.25, [.62, .42, .55]), sky:SKIES.void,
  light:{at:[11, 17, 9], color:'#fff4e4', gain:3.3, fill:['#8f86ff', '#2a2440', .75], back:['#7a5cff', 2, [-8, 6, -10]]},
  boxes:[[10, 15, 8, 9, 6, '#fff6e8', 13], [-12, 8, -10, 8, 8, '#4c8cff', 4], [-15, 5, 5, 2, 12, '#a06bff', 7], [4, 6, -17, 16, 1.2, '#ffd08a', 5]]}
};
// Rough natural clutter hugging the outer flank of the rim (kept under y=1.4, clear of gates).
function rimClutter(kit, b, shape, count, parts, [width, height], lean) {
 for (let i = 0; i < count; i++) {
  const a = kit.rand()*TAU, s = kit.between(.6, 1.15), tall = height*s;
  if (GATES.some(g => Math.cos(a-g) > Math.cos(GATE_HALF+.09))) continue;
  b.add(shape, {at:polar(7.2+kit.rand()*.25, a, Math.min(.42, 1.32-tall*.55)), size:[width*s, tall, width*s*kit.between(.8, 1.2)], turn:[0, -a, -lean*kit.between(.5, 1.2)], ...parts[i%parts.length]});
 }
}

// ---------------------------------------------------------------- shared set pieces
// Three blocks of seats between the gates, used by the open-air arenas.
function stands(kit, b, spots, {r=14.4, rows=5, half=.44, tint, trim, y=FLOOR_Y, sides=SIDES}) {
 for (const a of sides) terrace(kit, b, spots, {r, y, rows, a0:a-half, a1:a+half, segs:18, tint, trim});
}
// Falling streaks: each line segment wraps through a box around the arena.
function rain(kit, count) {
 const p = [], end = []; for (let i = 0; i < count; i++) { const x = kit.between(-24, 24), y = kit.between(0, 24), z = kit.between(-24, 24); p.push(x, y, z, x, y, z); end.push(0, 1); }
 const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('end', new T.Float32BufferAttribute(end, 1));
 const m = kit.shader('attribute float end;varying float vA;void main(){vec3 p=position;p.y=mod(p.y-uTime*19.,24.)-1.6+end*.75;p.x+=end*.06;vA=(1.-end)*smoothstep(5.,9.,length(p.xz));gl_Position=place(p);vA*=smoothstep(3.,7.,gl_Position.w);}',
  'varying float vA;void main(){finish(vec3(.30,.36,.48)*vA*uMotion,1.);}', {glow:true});
 kit.add(new T.LineSegments(g, m), {extra:true, order:3});
}
// One irregular six-sided crystal from y=0 to 1: uneven faces, slanted shoulders, off-centre tip.
function crystal(rand) {
 const ring = (y, k) => Array.from({length:6}, (_, i) => { const a = (i+rand()*.5)/6*TAU, r = k*(.7+.45*rand()); return [Math.cos(a)*r, y+(y > .3 ? (rand()-.5)*.22 : 0), Math.sin(a)*r]; });
 const low = ring(0, .8), high = ring(.7, 1), tip = [(rand()-.5)*.7, 1, (rand()-.5)*.7], p = [];
 for (let i = 0; i < 6; i++) { const j = (i+1)%6; p.push(...low[i], ...high[i], ...low[j], ...high[i], ...high[j], ...low[j], ...high[i], ...tip, ...high[j]); }
 const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
const LAVA = `vec3 lava(vec2 p,float speed){vec2 w=vec2(texture2D(uNoise,p*.021+uTime*.004*speed).r,texture2D(uNoise,p*.021-uTime*.003*speed+.4).g)-.5;
  float n=texture2D(uNoise,p*.045+w*.5-vec2(0.,uTime*.012*speed)).r*.65+texture2D(uNoise,p*.13+w*.6+uTime*.008*speed).g*.35,crust=smoothstep(.44,.60,n),cell=smoothstep(.16,.0,texture2D(uNoise,p*.032+w*.22).b);
  return mix(vec3(.05,.014,.010),mix(vec3(.95,.07,.004),vec3(1.9,.62,.08),smoothstep(.55,.8,n+cell*.12)),max(crust,cell*.8));}`;
const CITY = `vec3 facade(vec2 uv,vec3 n,vec4 k,vec3 s){vec3 tone=k.y<.4?vec3(1.,.70,.36):k.y<.7?vec3(.45,.8,1.):vec3(1.,.42,.75);
  if(n.y>.5)return vec3(.03,.025,.05);float hgt=uv.y/s.y;vec2 g=vec2(uv.x/.82,uv.y/1.25),i=floor(g),f=fract(g);float on=step(.60-.22*k.x,hash2(i*.17+k.zw*9.)),line=step(.93,hash(i.y*.071+k.z)),win=step(.18,f.x)*step(.24,f.y);
  vec3 c=vec3(.018,.016,.036)*(1.+k.w)+tone*win*max(on*(.05+.75*pow(hash2(i*.31+k.xy),2.)),line*.8);
  float edge=smoothstep(.22,.1,s.x*.5-abs(uv.x));c+=(k.w>.55?vec3(.05,1.6,1.4):vec3(1.7,.12,.8))*edge*step(.6,k.z)*step(.3,hgt);return c+tone*step(s.y-uv.y,.35)*step(.4,k.x)*1.6;}`;
const CIRCUIT = `vec3 facade(vec2 uv,vec3 n,vec4 k,vec3 s){vec3 tone=k.x>.7?vec3(.04,.62,1.):vec3(.04,1.,.5);vec2 h=n.y>.5?s.xz*.5:vec2(s.x*.5,s.y),e=n.y>.5?h-abs(uv):vec2(h.x-abs(uv.x),min(uv.y,h.y-uv.y));
  float rim=smoothstep(.16,.06,min(e.x,e.y)),aa=max(.02,fwidth(uv.x)+fwidth(uv.y));vec2 g=uv/1.25,i=floor(g),f=fract(g)-.5;float t=hash2(i*.13+k.zw*7.);
  float line=t<.5?abs(f.x):abs(f.y),tr=smoothstep(.05+aa,.03,line)*step(.35,t),node=smoothstep(.16+aa,.12,length(f))*step(.86,t),run=smoothstep(.9,1.,fract(uv.y*.05-uTime*.22*uMotion+k.y));
  return vec3(.004,.022,.027)*(1.+k.w)+tone*(rim*1.5+tr*(.10+1.5*run)+node*.9)*(n.y>.5?.7:1.);}`;

// ---------------------------------------------------------------- worlds
export const WORLDS = {
 // Sold-out championship hall: two raked tiers, LED walls, a light rig sweeping the haze.
 stadium(kit) {
  const b = kit.batch(), spots = [], led = kit.look.led, wall = {tint:linear('#1a2742')};
  terrace(kit, b, spots, {r:15.5, y:FLOOR_Y, rows:13, tint:'#3d5688', aisles:12, segs:kit.pick(36, 60, 96), trim:led});
  b.sweep([[30.4, 5.6], [30.4, 8.2], [32, 8.2]], [wall, wall], {segs:72});
  if (kit.tier > 0) terrace(kit, b, spots, {r:32, y:8.2, rows:14, depth:1.35, rise:.74, tint:'#33497a', aisles:18, segs:kit.pick(36, 60, 84)});
  else b.sweep([[32, 8.2], [51, 18.5]], [{tint:linear('#2a3a62')}], {segs:48});
  b.sweep([[50.9, 18.5], [51, 30], [40, 40]], [wall, {tint:linear('#0a1122')}], {segs:48});
  const screens = [];
  for (const degrees of [150, 210, 270, 330]) {   // the intro crane flies in over the other two sides
   const a = degrees*Math.PI/180; screens.push({kind:0, a, width:12.6, r:31.6, y0:8.6, y1:14.4, out:1.3, color:led});
   b.sweep([[31.85, 8.3], [30.4, 14.8], [31.2, 15], [32.4, 8.3]], [wall], {a0:a-.214, a1:a+.214, segs:8, caps:wall});
  }
  screens.push({kind:1, a:0, width:TAU*30.3, r:30.3, y0:6.2, y1:7.5, color:led}, {kind:1, a:0, width:TAU*15.3, r:15.3, y0:FLOOR_Y, y1:FLOOR_Y+.95, color:led});
  // Light rig: a ring truss at the lip of the upper tier with a lamp on every node.
  const beams = [], truss = {tint:linear('#6b7c9c')}, lamps = kit.pick(8, 12, 18);
  for (const [r, y] of [[42, 23], [43.4, 23], [42.7, 24]]) b.sweep([[r, y], [r+.14, y+.14], [r+.28, y]], [truss], {segs:54});
  for (let i = 0; i < lamps; i++) {
   const a = (i+.5)/lamps*TAU, wash = i%3;
   b.add(SHAPES.round, {at:polar(42.6, a, 22.6), size:[.7, .5, .7], turn:[0, -a, .7], tint:linear('#dfeaff'), glow:5});
   beams.push({from:polar(42.2, a, 22.4), to:polar(wash ? 13+i%2*8 : 9, a+(i%2 ? .5 : -.4), FLOOR_Y), color:['#4aa8ff', '#dfeaff', '#ff9a4a'][wash], width:wash ? 2.2 : 3, sweep:wash ? 7 : 3, gain:.5});
  }
  kit.scenery(b, {grain:.15}); kit.mirror(displays(kit, screens), 15.3); kit.crowd(spots, {sticks:[led, '#ff8a2b']});
  if (kit.tier > 0) kit.beams(beams); if (kit.motion) kit.cameraFlashes(spots, kit.pick(60, 160, 320));
 },
 // Rain-soaked rooftop circled by a monorail, high in a neon city.
 rail(kit) {
  const b = kit.batch(), spots = [], pink = '#ff3d9a', teal = kit.look.led, deck = {tint:linear('#2b2f42')}, dark = {tint:linear('#191b2a')}, ring = kit.pick(48, 72, 120);
  b.sweep([[17, FLOOR_Y], [17, -1.1], [17.5, -1.1], [17.5, -4], [15, -60]], [deck, deck, dark, dark], {segs:48}); b.sweep([[17.02, -1.06], [17.48, -1.06]], [{tint:linear(teal), glow:1.6}], {segs:48});
  stands(kit, b, spots, {r:13.6, rows:3, half:.42, tint:'#4a4f72', trim:teal});
  const roofs = [0, 1, 2, 3, 4, 5].map(i => (i+.5)*TAU/6); stands(kit, b, spots, {r:25, rows:kit.pick(3, 5, 6), half:.36, y:-2, tint:'#4a3f6a', trim:pink, sides:roofs});
  for (const a of roofs) b.add(SHAPES.box, {at:polar(28.5, a, -22), size:[7, 38, 16], turn:[0, -a, 0], tint:linear('#1d1a30')});
  for (let i = 0; i < 9; i++) {   // rooftop plant with coloured beacons
   const a = GATES[i%3]+[.32, -.3, .02][Math.floor(i/3)];
   b.add(SHAPES.box, {at:polar(15.6, a, -.9), size:[1.3, 1.4, 1.7], turn:[0, -a, 0], tint:linear('#555c78')}); b.add(SHAPES.round, {at:polar(15.6, a, -.1), size:[.5, .2, .5], tint:linear(i%2 ? pink : teal), glow:1.5});
  }
  // Monorail loop and its train (a second mesh that simply rotates).
  const beam = {tint:linear('#3a3f5c')};
  b.sweep([[20.3, 1.9], [20.2, 2.5], [21.6, 2.5], [21.5, 1.9], [20.3, 1.9]], [beam], {segs:ring}); b.sweep([[20.17, 2.1], [20.17, 2.28]], [{tint:linear(pink), glow:2.6}], {segs:ring});
  for (let i = 0; i < 12; i++) b.add(SHAPES.hex, {at:polar(20.9, (i+.5)*TAU/12, -14), size:[.42, 32, .42], tint:linear('#2c2e44')});
  const train = kit.batch(), hull = {tint:linear('#cfd8e6')}, stripe = {tint:linear(teal), glow:1.8}, glass = {tint:linear('#ffe2a8'), glow:1.7};
  for (let i = 0; i < 5; i++) train.sweep([[20.1, 2.6], [20.02, 3.1], [20.02, 3.3], [20.05, 4.05], [20.3, 4.4], [21.5, 4.4], [21.75, 4.05], [21.78, 3.1], [21.7, 2.6]], [hull, stripe, glass, hull, hull, hull, glass, hull], {a0:i*.215, a1:i*.215+.2, segs:5, caps:hull});
  for (const r of [20.45, 21.35]) train.add(SHAPES.round, {at:polar(r, 1.066, 3), size:[.16, .16, .16], turn:[Math.PI/2, 0, 0], tint:linear('#ffffff'), glow:9});
  const city = [], signs = [], towers = kit.pick(110, 200, 300);
  for (let i = 0; i < towers; i++) {
   const r = 36+110*Math.pow(i/towers, 1.15), a = i*2.39996+kit.between(-.1, .1), w = kit.between(4, 8)*(1+r/100), top = r*kit.between(.04, .40)-3;
   city.push({x:Math.cos(a)*(r+w*.6), y:-46, z:Math.sin(a)*(r+w*.6), w, d:w*kit.between(.7, 1.2), h:46+top, turn:kit.rand()*3});
   if (kit.rand() < .45) { const last = city[city.length-1]; city.push({...last, w:last.w*.55, d:last.d*.55, h:last.h+Math.min(r*.06, 7)}); }   // stepped crown
   if (i%6 === 0 && r < 100) signs.push({kind:2, a, r:r-w*.35, width:kit.between(2.2, 3.4)*(1+r/90), y0:top-kit.between(8, 13)*(1+r/160), y1:top+1.5, color:[pink, teal, '#ffb43d', '#8d6bff'][(i/6)%4]});
  }
  for (let i = 0; i < 6; i++) signs.push({kind:2, a:(i+.02)*TAU/6, r:33, width:3.4, y0:2, y1:12.5, color:[teal, pink, '#8d6bff'][i%3]}, {kind:1, a:roofs[i], r:33.4, width:13, y0:3.6, y1:5.4, color:i%2 ? pink : teal});
  const skyline = kit.towers(city, CITY), scenery = kit.scenery(b, {grain:.35, scale:.09}), board = displays(kit, signs, {team:pink}), cars = kit.add(new T.Mesh(train.geometry(), scenery.material));
  kit.spin(cars, .16); kit.mirror(skyline, 17); kit.mirror(board, 17); if (kit.tier > 1) { kit.mirror(cars, 17); kit.mirror(scenery, 17); }
  kit.crowd(spots, {sticks:[teal, pink]});
  const lanes = []; for (let i = 0; i < kit.pick(40, 110, 220); i++) lanes.push(kit.between(38, 120), kit.between(-16, 12), i%2 ? 1 : -1);   // air traffic: radius, height, direction
  kit.points(lanes, 'float th=iR.x*TAU+uTime*position.z*(.03+.03*iR.y);vec3 p=vec3(cos(th)*position.x,position.y,sin(th)*position.x);size=.55;tone=position.z>0.?vec3(2.2,2.,1.6):vec3(2.4,.15,.12);');
  if (kit.motion && kit.tier > 0) rain(kit, kit.pick(0, 350, 700));
 },
 // Frozen lake under the aurora, ringed by ice spires and snowfields.
 glacier(kit) {
  const b = kit.batch(), ice = kit.batch(), spots = [], snow = linear('#dcecf6'), rock = linear('#2c5570'), deep = linear('#1f7fae'), pale = linear('#c5f3ff'), c = new T.Color();
  stands(kit, b, spots, {rows:kit.pick(4, 5, 6), tint:'#a9cfe4', trim:'#ffb35c'});
  stands(kit, b, spots, {r:24, rows:kit.pick(3, 4, 5), half:.3, y:FLOOR_Y+.4, tint:'#8fbcd6', sides:GATES});
  b.terrain({r0:44, r1:172, rings:kit.pick(9, 18, 32), segs:kit.pick(48, 88, 168), tint:(p, n) => c.copy(rock).lerp(snow, smoothstep(n.y+cloud(p.x*.02, p.z*.02)*.3, .72, .95)),
   height:(r, a, x, z) => FLOOR_Y-.4+smoothstep(r, 58, 118)*r*(.01+.20*Math.pow(1-Math.abs(cloud(x*.0085, z*.0085)*2-1), 3)+.07*cloud(x*.031, z*.031))});
  // Spires: clusters of leaning crystals, dark at the root and bright at the tip.
  const clusters = kit.pick(12, 20, 30), shapes = Array.from({length:7}, () => crystal(kit.rand));
  for (let i = 0; i < clusters; i++) {
   const a = (i+.5)/clusters*TAU+kit.between(-.07, .07), close = i%3 === 1, r = close ? kit.between(21, 23) : kit.between(30, 43), tall = r*kit.between(.22, .42), n = kit.pick(4, 7, 11);
   if (close && facesStand(a)) continue;
   for (let j = 0; j < n; j++) {
    const h = tall*(j ? kit.between(.18, .72) : 1), spread = j ? .7+kit.rand()*tall*.26 : 0, q = kit.rand()*TAU, w = h*kit.between(.09, .15), lean = j ? .14+spread*.09 : .08;
    ice.add(shapes[(i+j)%7], {at:[Math.cos(a)*r+Math.cos(q)*spread, FLOOR_Y-.3, Math.sin(a)*r+Math.sin(q)*spread], size:[w, h, w], turn:[Math.sin(q)*lean, 0, -Math.cos(q)*lean], tint:p => c.copy(deep).lerp(pale, Math.min(1, Math.max(0, (p.y-FLOOR_Y)/h))**1.5), glow:.03});
   }
  }
  for (const s of SIDES) for (const a of [s-.52, s+.52]) { b.add(SHAPES.hex, {at:polar(14.8, a, -.4), size:[.12, 2.4, .12], tint:linear('#35566b')}); b.add(SHAPES.round, {at:polar(14.8, a, 1), size:[.34, .5, .34], tint:linear('#ff9a3a'), glow:4.5}); }   // warm lanterns
  kit.scenery(b, {grain:.3, scale:.03, relief:1.5}); kit.mirror(kit.scenery(ice, {grain:.35, scale:.12, edge:'#7df0ff', gloss:1}), 60); kit.crowd(spots, {sticks:['#6fe9ff', '#ffb35c']});
  const flakes = []; for (let i = 0; i < kit.pick(150, 420, 900); i++) flakes.push(kit.between(-26, 26), kit.between(0, 18), kit.between(-26, 26));
  kit.points(flakes, 'vec3 p=position;p.y=mod(p.y-uTime*(.7+.7*iR.x),18.)-1.5;p.x+=sin(uTime*.5+iR.y*TAU)*.8;p.z+=cos(uTime*.4+iR.z*TAU)*.8;size=.05+.06*iR.w;a=smoothstep(4.,8.,length(p.xz))*.8+.12;tone=vec3(.75,.88,1.);');
 },
 // A forge platform floating in a caldera lava lake.
 volcano(kit) {
  const b = kit.batch(), spots = [], basalt = linear('#4f4542'), iron = linear('#6d5a52'), c = new T.Color(), lake = -3.4;
  b.sweep([[12.6, FLOOR_Y], [12.9, FLOOR_Y-.25], [12.6, -2.4], [11, lake-.6]], [{tint:iron}, {tint:iron}, {tint:basalt}], {segs:42});
  stands(kit, b, spots, {rows:kit.pick(4, 5, 6), tint:'#6a5450', trim:'#ff8a2b'});
  for (const s of SIDES) for (let i = -3; i < 4; i++) b.add(SHAPES.hex, {at:polar(17.5, s+i*.13, -2.9), size:[1.5, 2.4, 1.5], turn:[0, i, 0], tint:basalt});
  // Basalt organ-pipes: hexagonal columns whose heights follow a cloud field.
  for (let i = 0; i < kit.pick(90, 190, 330); i++) {
   const r = 20.5+24*Math.pow(kit.rand(), .8), a = Math.floor(kit.rand()*11)/11*TAU+(kit.rand()+kit.rand()-1)*.24, w = kit.between(.7, 1.25), top = Math.min(r*.36, 1+13*Math.pow(cloud(a*.8, r*.03), 1.4))*kit.between(.6, 1);
   if (r < 26 && facesStand(a)) continue;
   b.add(SHAPES.hex, {at:polar(r, a, (top+lake)/2), size:[w, top-lake, w], turn:[0, kit.rand(), 0], tint:c.copy(basalt).multiplyScalar(kit.between(.7, 1.2))});
  }
  const wall = (r, a, x, z) => lake-1+smoothstep(r, 52, 112)*r*(.09+.15*cloud(x*.0085, z*.0085)+.10*(1-Math.abs(cloud(x*.03, z*.03, 1)*2-1)));
  b.terrain({r0:50, r1:165, rings:kit.pick(8, 16, 28), segs:kit.pick(48, 88, 160), height:wall, tint:p => c.copy(basalt).multiplyScalar(.5+.8*cloud(p.x*.03+p.y*.05, p.z*.03))});
  // Forge pylons with burning crucibles beside every gate.
  const pylons = GATES.flatMap(g => [g-.42, g+.42]);
  for (const a of pylons) {
   const [x, , z] = polar(15.6, a);
   b.add(SHAPES.hex, {at:[x, .2, z], size:[.75, 7, .75], tint:iron}); b.add(SHAPES.hex, {at:[x, 1.7, z], size:[.95, .35, .95], tint:linear('#c0722e')});
   b.add(SHAPES.spike, {at:[x, 3.9, z], size:[1.35, 1.1, 1.35], turn:[Math.PI, 0, 0], tint:linear('#8a5a34')}); b.add(SHAPES.round, {at:[x, 4.45, z], size:[1.15, .12, 1.15], tint:linear('#ffa02e'), glow:3.4});
  }
  // Molten surfaces: the lake maps lava by world x/z, the wall falls by arc and
  // height, with colour.r running 0..1 across each fall so its edges can fray.
  const melt = kit.batch(false), pool = {tint:linear('#fff')}; melt.sweep([[10, lake], [30, lake], [60, lake], [100, lake]], [pool], {segs:40});
  const flat = melt.position.length/3; for (let i = 0; i < flat; i++) { melt.uv[i*2] = melt.position[i*3]; melt.uv[i*2+1] = melt.position[i*3+2]; }
  for (let i = 0; i < 9; i++) { const a = i*TAU/9+.05, w = kit.between(.03, .06); melt.sweep([56, 64, 72, 80, 88, 96, 104].map(r => [r, wall(r, a, Math.cos(a)*r, Math.sin(a)*r)+2]), [pool], {a0:a-w, a1:a+w, segs:4}); }
  for (let i = flat; i < melt.position.length/3; i++) { const side = (i-flat>>1)%5/4; melt.color[i*3] = side; melt.uv[i*2] = 500+Math.floor((i-flat)/60)*7+side*5; melt.uv[i*2+1] = melt.position[i*3+1]*1.4; }   // 60 vertices per fall
  kit.scenery(b, {grain:.8, scale:.07, relief:3, veins:'#ff5a12'}); kit.crowd(spots, {sticks:['#ffb02e', '#ff4a22'], light:1.1});
  kit.add(new T.Mesh(melt.geometry(), kit.shader('attribute vec3 color;varying vec2 vF;varying float vS;void main(){vF=uv;vS=color.r;gl_Position=place(position);}', `varying vec2 vF;varying float vS;uniform float uHeat;${LAVA}void main(){
   float edge=min(min(vS,1.-vS),(104.-length(vW.xz))*.03);float core=edge-.22*texture2D(uNoise,vec2(vF.x*.05,vF.y*.02+uTime*.012)).r;if(vF.x>400.&&core<0.)discard;finish(vF.x>400.?mix(vec3(.7,.05,.005),vec3(2.4,.85,.14),smoothstep(.32,.68,texture2D(uNoise,vec2(vF.x*.10,vF.y*.007+uTime*.03)).r*.6+texture2D(uNoise,vec2(vF.x*.31,vF.y*.013+uTime*.05)).g*.4))*mix(.12,1.,smoothstep(.0,.16,core)):lava(vF,1.)*(1.+.5*uHeat),1.);}`)));
  const embers = []; for (let i = 0; i < kit.pick(120, 320, 650); i++) embers.push(...polar(7.5+22*Math.sqrt(kit.rand()), kit.rand()*TAU, kit.between(0, 14)));
  kit.points(embers, 'vec3 p=position;float y=mod(p.y+uTime*(.8+1.6*iR.x),14.);p.y=y-3.;p.x+=sin(uTime*.9+iR.y*TAU+y*.5)*.9;p.z+=cos(uTime*.7+iR.z*TAU+y*.4)*.9;size=.05+.08*iR.w;a=smoothstep(14.,6.,y);tone=mix(vec3(2.6,.5,.06),vec3(3.,1.3,.3),iR.z);');
  const fires = []; for (const a of pylons) for (let i = 0; i < kit.pick(5, 9, 14); i++) fires.push(...polar(15.6, a, 4.4));
  kit.points(fires, 'float k=uMotion>.5?fract(uTime*(.7+.5*iR.x)+iR.y):iR.y;vec3 p=position+vec3((iR.z-.5)*1.5*(1.-k),k*2.3,(iR.w-.5)*1.5*(1.-k));size=1.5*(1.-k*.75);a=.42*(1.-k)*smoothstep(0.,.12,k);tone=mix(vec3(2.6,1.1,.2),vec3(1.8,.22,.02),k);');
 },
 // Inside the machine: a mirror-black grid, processor towers and orbiting data hoops.
 cyber(kit) {
  const b = kit.batch(), spots = [], city = [], led = kit.look.led, cyan = '#2fd0ff', count = kit.pick(90, 170, 280), g = 2.5;
  stands(kit, b, spots, {rows:kit.pick(4, 5, 6), tint:'#17525a', trim:led});
  for (let i = 0; i < count; i++) {
   const r = 27+105*Math.pow(i/count, 1.1), a = i*2.39996, w = kit.between(3, 7)*(1+r/90);
   if (Math.sin(a) < -.955) continue;   // an open avenue towards the digital sun
   city.push({x:Math.round(Math.cos(a)*r/g)*g, y:FLOOR_Y, z:Math.round(Math.sin(a)*r/g)*g, w:Math.round(w/g)*g, d:Math.round(w*kit.between(.7, 1.3)/g)*g, h:Math.max(1, r*kit.between(.03, .40)), turn:0});
  }
  const blocks = kit.towers(city, CIRCUIT);
  // Hoops of light turn around the arena at different heights.
  const light = kit.shader('attribute vec3 color;varying vec3 vC;void main(){vC=color;gl_Position=place((modelMatrix*vec4(position,1.)).xyz);}', 'varying vec3 vC;void main(){finish(vC*(.55+.6*uExcite+uCheer*.4)+uFlash*.4,1.);}', {glow:true, side:T.DoubleSide});
  for (const [r, y, dash, n, tone, speed] of [[21.5, 4.6, .62, 9, led, .10], [23, 7.2, .3, 24, cyan, -.07], [25.5, 9.8, .8, 5, led, .045]].slice(0, kit.pick(1, 2, 3))) {
   const h = kit.batch(false); for (let i = 0; i < n; i++) h.sweep([[r, y], [r-.06, y+.16]], [{tint:linear(tone, 1.3)}], {a0:i*TAU/n, a1:(i+dash)*TAU/n, segs:Math.ceil(90/n)+1});
   h.sweep([[r+.2, y-.1], [r+.2, y-.04]], [{tint:linear(tone, 2.4)}], {segs:128}); kit.spin(kit.add(new T.Mesh(h.geometry(), light), {order:2}), speed);
  }
  const falls = []; for (let i = 0; i < 9; i++) falls.push({kind:3, a:(i+.3)*TAU/9, width:8, r:44+i%3*7, y0:FLOOR_Y, y1:18+i%3*4, color:i%3 ? led : cyan});
  kit.scenery(b, {grain:.1, edge:'#1c8f78'}); kit.mirror(blocks, 150); displays(kit, falls, {glow:true}); kit.crowd(spots, {style:1, sticks:[led, cyan]});
  const wire = new T.EdgesGeometry(new T.IcosahedronGeometry(9, 1)), tone = linear(cyan, 1.4).toArray(); wire.setAttribute('color', new T.Float32BufferAttribute(Array.from({length:wire.attributes.position.count}, () => tone).flat(), 3));
  const solid = kit.add(new T.LineSegments(wire, light)); solid.position.set(62, 19, -40); kit.spin(solid, .12);
  const bits = []; for (let i = 0; i < kit.pick(100, 260, 520); i++) bits.push(...polar(9+34*Math.sqrt(kit.rand()), kit.rand()*TAU, kit.between(0, 16)));
  kit.points(bits, 'vec3 p=position;float y=mod(p.y+uTime*(.3+.9*iR.x),16.);p.y=y-1.5;size=.05+.07*iR.w;a=smoothstep(16.,9.,y)*.9;tone=iR.z>.6?vec3(.1,1.4,2.4):vec3(.1,2.4,1.2);');
 },
 // A gilded platform hovering over the lunar highlands, home planet on the horizon.
 void(kit) {
  const b = kit.batch(), spots = [], dust = linear('#7c7a88'), pale = linear('#c0bcc6'), c = new T.Color(), craters = [];
  for (let i = 0; i < 46; i++) { const r = 15+125*Math.pow(kit.rand(), .7), a = kit.rand()*TAU; craters.push([Math.cos(a)*r, Math.sin(a)*r, kit.between(2, 5)*(1+r/45)]); }
  const ground = (r, a, x, z) => {
   let y = -8.5+3*cloud(x*.012, z*.012)+.9*cloud(x*.05, z*.05)+smoothstep(r, 55, 150)*r*.30*cloud(x*.0085+.3, z*.0085, 1);
   for (const [cx, cz, s] of craters) { const dx = (x-cx)/s, dz = (z-cz)/s, q = dx*dx+dz*dz; if (q > 2.89) continue; const d = Math.sqrt(q); y += s*.28*(d < 1 ? d*d*1.35-.95 : .4*Math.pow(1-(d-1)/.7, 2)); }
   return y;
  };
  b.terrain({r0:5, r1:172, rings:kit.pick(18, 34, 64), segs:kit.pick(56, 96, 168), height:ground, tint:p => c.copy(dust).lerp(pale, cloud(p.x*.02, p.z*.02)).multiplyScalar(.75+.4*cloud(p.x*.11, p.z*.11, 1))});
  // Hovering deck: bevelled gold skirt with violet thruster rings underneath.
  const gold = {tint:linear('#d9b260')}, hull = {tint:linear('#6d6884')};
  b.sweep([[10.6, FLOOR_Y], [10.95, FLOOR_Y-.2], [10.95, FLOOR_Y-.5], [9.4, -3.1], [6, -4], [0, -4.2]], [gold, hull, hull, hull, hull], {segs:48}); b.sweep([[9.7, -2.86], [9.2, -3.2]], [{tint:linear('#9a62ff'), glow:3}], {segs:48});
  for (const s of SIDES) b.sweep([[13.6, FLOOR_Y-.3], [13.7, FLOOR_Y], [20.9, FLOOR_Y], [20.9, FLOOR_Y-.4], [17, -3.2], [13.6, FLOOR_Y-.3]], [gold, hull, gold, hull, hull], {a0:s-.5, a1:s+.5, segs:16, caps:hull});
  stands(kit, b, spots, {r:14.2, tint:'#7a7396', trim:'#9a62ff'});
  // Moon base: lit domes with beacon masts in the middle distance.
  const dome = new T.SphereGeometry(1, 18, 8, 0, TAU, 0, Math.PI/2);
  for (let i = 0; i < 9; i++) {
   const a = i*TAU/9+.35, r = 34+i%3*9, s = 3.2+i%3*1.3, [x, , z] = polar(r, a), y = ground(r, a, x, z)-.4, steel = linear('#8d93b8');
   b.add(dome, {at:[x, y, z], size:[s, s*.8, s], tint:p => { const t = (p.y-y)/s; return t > .22 && t < .34 ? c.set('#ffcf7a').multiplyScalar(3) : steel; }});
   b.add(SHAPES.round, {at:[x, y+.4, z], size:[s*1.12, .9, s*1.12], tint:linear('#5d5f7a')}); b.add(SHAPES.hex, {at:[x, y+s*.8+.9, z], size:[.07, 2, .07], tint:steel}); b.add(SHAPES.round, {at:[x, y+s*.8+1.9, z], size:[.16, .16, .16], tint:linear('#ff4a5a'), glow:6});
  }
  kit.scenery(b, {grain:.5, scale:.045, relief:3.2}); kit.crowd(spots, {sticks:['#b48aff', '#ffc85a']});
  const belts = [kit.batch(), kit.batch()];   // two slow belts of tumbling rock
  for (let i = 0; i < kit.pick(24, 44, 80); i++) { const r = kit.between(27, 80), s = kit.between(.25, .9)*(r > 45 ? 2.2 : 1); belts[i%2].add(SHAPES.rock, {at:polar(r, kit.rand()*TAU, Math.min(r*.3, kit.between(0, 24))), size:[s, s*kit.between(.5, .9), s*kit.between(.7, 1.2)], turn:[kit.rand()*3, kit.rand()*3, 0], tint:linear('#8f8794')}); }
  belts.forEach((s, i) => kit.spin(kit.scenery(s, {grain:.7, scale:.3}), i ? -.012 : .018));
  const motes = []; for (let i = 0; i < kit.pick(60, 160, 300); i++) motes.push(kit.between(-24, 24), kit.between(0, 14), kit.between(-24, 24));
  kit.points(motes, 'vec3 p=position;p.y=mod(p.y+uTime*.18*(.4+iR.x),14.)-1.;p.x+=sin(uTime*.2+iR.y*TAU);size=.04+.05*iR.w;a=.7*smoothstep(3.,8.,length(p.xz));tone=mix(vec3(1.4,1.,2.4),vec3(2.2,1.6,.8),step(.7,iR.z));');
 }
};
