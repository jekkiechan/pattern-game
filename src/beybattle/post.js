// HDR frame: MSAA scene target -> mip-chain bloom -> graded, tone-mapped output.
// Anything brighter than 1.0 in linear light glows. Tier 0 skips all of this.
// Tablets run out of memory bandwidth before anything else, so every byte per pixel counts here: see `format`.
import * as T from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';

const VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass = (uniforms, fragmentShader, extra={}) => new T.ShaderMaterial({uniforms, vertexShader:VERT, fragmentShader, depthTest:false, depthWrite:false, toneMapped:false, ...extra});
const LEVELS = 5;
// three.js gives a smoothed or baked target a depth buffer that nothing reads: beside a smoothed one it is a second
// copy, 12 MB on an iPad. Take it off again. Safe to call at any time, and needed again after the graphics were lost.
export function dropDepth(renderer, target) {
 const gl = renderer.getContext(); if (gl.isContextLost()) return;
 renderer.initRenderTarget(target); const p = renderer.properties.get(target), {state} = renderer; if (!p.__webglDepthbuffer) return;
 state.bindFramebuffer(gl.FRAMEBUFFER, p.__webglFramebuffer); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, null); state.bindFramebuffer(gl.FRAMEBUFFER, null);
 gl.deleteRenderbuffer(p.__webglDepthbuffer); p.__webglDepthbuffer = undefined;
}

export class Post {
 // `samples` smooths edges: 4 is right for ordinary screens, 2 is enough on dense ones.
 constructor(renderer, tier=2, samples=4) {
  this.renderer = renderer; this.samples = samples; this.solid = false;
  this.quad = new FullScreenQuad();
  this.bloom = .55;       // overall glow
  this.vignette = .32;
  this.saturation = 1.14;
  this.aberration = 0;    // impact lens split, 0..1
  this.zoom = 0;          // radial speed blur, 0..1
  this.flash = 0;         // white-out, 0..1
  this.flashColor = new T.Color('#ffffff');
  this.down = pass({map:{value:null}, texel:{value:new T.Vector2()}, first:{value:0}}, `
   varying vec2 vUv;uniform sampler2D map;uniform vec2 texel;uniform float first;
   vec3 tap(vec2 o){vec3 c=min(texture2D(map,vUv+o*texel).rgb,vec3(24.));
    if(first>.5){float l=max(c.r,max(c.g,c.b));float k=max(0.,l-1.);k=k*k/(k+.35);c*=k/max(l,1e-4);c/=1.+max(c.r,max(c.g,c.b))*.12;}return c;}
   void main(){vec3 c=tap(vec2(0.))*.25;
    c+=(tap(vec2(-1.,-1.))+tap(vec2(1.,-1.))+tap(vec2(-1.,1.))+tap(vec2(1.,1.)))*.125;
    c+=(tap(vec2(-2.,0.))+tap(vec2(2.,0.))+tap(vec2(0.,-2.))+tap(vec2(0.,2.)))*.0625;
    gl_FragColor=vec4(c,1.);}`);
  this.up = pass({map:{value:null}, texel:{value:new T.Vector2()}, gain:{value:1}}, `
   varying vec2 vUv;uniform sampler2D map;uniform vec2 texel;uniform float gain;
   void main(){vec2 t=texel;vec3 c=texture2D(map,vUv).rgb*4.;
    c+=(texture2D(map,vUv+vec2(t.x,0.)).rgb+texture2D(map,vUv-vec2(t.x,0.)).rgb+texture2D(map,vUv+vec2(0.,t.y)).rgb+texture2D(map,vUv-vec2(0.,t.y)).rgb)*2.;
    c+=texture2D(map,vUv+t).rgb+texture2D(map,vUv-t).rgb+texture2D(map,vUv+vec2(t.x,-t.y)).rgb+texture2D(map,vUv+vec2(-t.x,t.y)).rgb;
    gl_FragColor=vec4(c/16.*gain,1.);}`, {blending:T.AdditiveBlending, transparent:true});
  this.out = pass({map:{value:null}, glow:{value:null}, bloom:{value:0}, vignette:{value:0}, saturation:{value:1}, aberration:{value:0}, zoom:{value:0}, flash:{value:0}, flashColor:{value:this.flashColor}, seed:{value:0}, toneMappingExposure:{value:1}}, `
   varying vec2 vUv;uniform sampler2D map,glow;uniform float bloom,vignette,saturation,aberration,zoom,flash,seed;uniform vec3 flashColor;
   #include <tonemapping_pars_fragment>
   float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
   void main(){vec2 d=vUv-.5;float r2=dot(d,d);vec4 s=texture2D(map,vUv);vec3 c=s.rgb;
    if(zoom>.002){float n=hash(gl_FragCoord.xy);vec3 acc=c;for(int i=1;i<8;i++){float k=(float(i)-n)/8.;acc+=texture2D(map,vUv-d*k*zoom*.22).rgb;}c=mix(c,acc/8.,smoothstep(.015,.16,r2));}
    if(aberration>.002){vec2 o=d*r2*aberration*.09;c.r=texture2D(map,vUv-o).r;c.b=texture2D(map,vUv+o).b;}
    vec3 g=texture2D(glow,vUv).rgb*bloom;c+=g;
    c=mix(c,flashColor*2.4,flash);
    c=ACESFilmicToneMapping(c);
    float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,saturation));
    c*=1.-vignette*smoothstep(.12,.62,r2);
    float a=clamp(max(s.a,max(g.r,max(g.g,g.b))),0.,1.);
    gl_FragColor=sRGBTransferOETF(vec4(c,a));
    gl_FragColor.rgb+=(hash(gl_FragCoord.xy+7.)-.5)/255.;}`, {premultipliedAlpha:true});
  this.setTier(tier);
 }
 setTier(tier) {
  // Glow needs a float frame buffer. Without one, draw straight to the screen like tier 0.
  const float = ['EXT_color_buffer_float', 'EXT_color_buffer_half_float'].some(name => this.renderer.extensions.has(name));
  this.tier = float ? tier : 0;
  const gl = this.renderer.getContext(), packed = float && this.renderer.extensions.has('EXT_color_buffer_float') && gl.getInternalformatParameter(gl.RENDERBUFFER, gl.R11F_G11F_B10F, gl.SAMPLES);
  this.compact = packed?.[0] >= this.samples;
  this.release();
  if (this.w) this.resize(this.w, this.h, this.solid);
 }
 release() { this.main?.dispose(); this.mips?.forEach(m => m.dispose()); this.main = this.mips = null; }
 // Four bytes a pixel instead of eight where nothing behind the picture shows through.
 format(solid) { return solid && this.compact ? {format:T.RGBFormat, type:T.UnsignedInt101111Type} : {type:T.HalfFloatType}; }
 // Size in physical pixels. `solid`: the scene covers the whole canvas, so it needs no alpha.
 resize(w, h, solid=false) {
  this.w = w = Math.max(2, Math.round(w)); this.h = h = Math.max(2, Math.round(h));
  if (this.tier <= 0) return this.release();
  if (this.solid !== solid) { this.main?.dispose(); this.main = null; this.solid = solid; }
  if (this.main) this.main.setSize(w, h);
  else this.main = new T.WebGLRenderTarget(w, h, {...this.format(solid), samples:this.samples, resolveDepthBuffer:false});   // only its colour is read
  dropDepth(this.renderer, this.main);
  const size = i => [Math.max(2, w >> i+1), Math.max(2, h >> i+1)];
  if (this.mips) this.mips.forEach((m, i) => m.setSize(...size(i)));
  else this.mips = Array.from({length:LEVELS}, (_, i) => new T.WebGLRenderTarget(...size(i), {...this.format(true), depthBuffer:false}));
 }
 // Build every shader the scene needs, then draw it all once, four pixels wide: a graphics chip
 // finishes shaders, textures and shapes only when they are first drawn, which must not be mid-fight.
 // Without a graphics chip that draw takes seconds, so such a computer skips it.
 prepare(scene, camera, draw=true) {
  const r = this.renderer, main = this.tier > 0 && this.main || null, view = main ? main.viewport : r.getViewport(new T.Vector4()), whole = view.clone();
  r.toneMapping = main ? T.NoToneMapping : T.ACESFilmicToneMapping; r.setRenderTarget(main); r.compile(scene, camera);
  if (!draw) return r.setRenderTarget(null);
  if (main) view.set(0, 0, 4, 4); else r.setViewport(0, 0, 4, 4);
  r.setRenderTarget(main); r.render(scene, camera);
  if (main) view.copy(whole); else r.setViewport(whole);
  r.setRenderTarget(null);
 }
 blit(material, target) { this.quad.material = material; this.renderer.setRenderTarget(target); this.quad.render(this.renderer); }
 // `exposure` is read from renderer.toneMappingExposure so both paths match.
 // `rows`: {y, height}, the only rows of the picture to draw, in its own pixels from the bottom; `camera` must already show just those.
 render(scene, camera, rows=null) {
  const r = this.renderer;
  if (this.tier <= 0 || !this.main) {
   r.setRenderTarget(null); r.toneMapping = T.ACESFilmicToneMapping; const k = r.getPixelRatio(), whole = rows && r.getViewport(new T.Vector4());
   if (rows) r.setViewport(0, rows.y/k, whole.z, rows.height/k); r.render(scene, camera); if (rows) r.setViewport(whole); return;
  }
  const auto = r.autoClear;
  r.toneMapping = T.NoToneMapping;
  // render() clears by itself, after the shadows. A viewport, not a scissor: tablets then still start from an empty picture for free.
  if (rows) this.main.viewport.set(0, rows.y, this.w, rows.height);
  r.setRenderTarget(this.main); r.render(scene, camera); if (rows) this.main.viewport.set(0, 0, this.w, this.h);
  this.calls = r.info.render.calls; this.triangles = r.info.render.triangles;
  r.autoClear = false;
  const d = this.down.uniforms, u = this.up.uniforms, o = this.out.uniforms;
  let source = this.main;
  this.mips.forEach((m, i) => { d.map.value = source.texture; d.texel.value.set(1/source.width, 1/source.height); d.first.value = i ? 0 : 1; this.blit(this.down, m); source = m; });
  for (let i = LEVELS-1; i > 0; i--) { const m = this.mips[i]; u.map.value = m.texture; u.texel.value.set(1/m.width, 1/m.height); u.gain.value = .9; this.blit(this.up, this.mips[i-1]); }
  o.map.value = this.main.texture; o.glow.value = this.mips[0].texture; o.toneMappingExposure.value = r.toneMappingExposure;
  o.seed.value = (o.seed.value+.17)%10;
  for (const k of ['bloom','vignette','saturation','aberration','zoom','flash']) o[k].value = this[k];
  this.blit(this.out, null);
  r.autoClear = auto;
 }
 dispose() { this.release(); this.quad.dispose(); [this.down, this.up, this.out].forEach(m => m.dispose()); }
}
