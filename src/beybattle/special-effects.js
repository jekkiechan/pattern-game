import {SPECIALS, SPECIAL_NOW, BLADE_TIERS} from './roster.js';
import {signatureOf, RANK} from './signatures.js';
import {FLAT, closeIn} from './signatures-canvas.js';
import {icon} from '../shared/icons.js';

const TAU = Math.PI * 2;
const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
const CRESTS = {rush:'dash', wave:'hit', guard:'guard', mend:'plus', drain:'bolt', counter:'counter'};
const tint = hex => '#' + hex.slice(1).match(/../g).map(channel => {
 const n = parseInt(channel, 16);
 return Math.round(n + (255-n)*.3).toString(16).padStart(2, '0');
}).join('');

// Signature-move name cards for every battle, plus the projected 2D effects used
// by the Canvas fallback (WebGL draws its effects in vfx.js). The clock advances
// with the battle frame, so pause freezes the entire move.
export class SpecialEffects {
 constructor(parent, display, options) {
  this.display = display;
  this.options = options;
  this.flat = !display.is3D;
  this.canvas = document.createElement('canvas');
  this.canvas.id = 'special-effects';
  this.canvas.setAttribute('aria-hidden', 'true');
  this.ctx = this.canvas.getContext('2d');
  if (this.flat) parent.append(this.canvas);
  this.callouts = [0, 1].map(i => {
   const el = document.createElement('div');
   el.className = `special-callout ${i ? 'rival' : 'player'}`;
   el.setAttribute('role', 'status');
   el.setAttribute('aria-atomic', 'true');
   el.innerHTML = '<img class="special-portrait" alt="" hidden><span class="special-crest" aria-hidden="true"></span><div><small></small><strong></strong><span class="special-kind"></span></div><i aria-hidden="true"></i>';
   parent.append(el);
   return el;
  });
  this.called(['You', 'Rival']); this.clear();
 }

 // How to call blade 0 and blade 1. `shared`: both players look at this screen, so nobody is "you".
 called(names, shared=false) { this.names = names; this.shared = shared; }
 line(kind, i) { return SPECIAL_NOW[kind].line[this.shared ? 0 : i]; }

 clear() {
  this.active = [null, null];
  this.impacts = [];
  this.callouts.forEach(el => { el.hidden = true; });
  this.cutIn(false);
  this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
 }

 battle(match) { this.clear(); this.match = match; }

 event(e) {
  if (e.type === 'finish') {
   this.active = [null, null];
   this.callouts.forEach(el => { el.hidden = true; });
   this.cutIn(false);
   return; // Let a finishing hit's burst fade out behind the victory message.
  }
  // A clash needs the whole view: a card still open from a short special gives way.
  if (e.type === 'lock') { for (const s of this.active) if (s) s.life = Math.min(s.life, s.age); this.callouts.forEach(el => { el.hidden = true; }); this.cutIn(false); }
  if (e.type === 'special') {
   const blade = this.match.blades[e.i];
   this.active[e.i] = {
    kind:e.kind, age:0, duration:Math.max(1.35, SPECIALS[e.kind].duration),
    x:blade.x, z:blade.z, color:tint(blade.cfg.accent), trail:[], sample:0, life:1.35, rank:0, last:0,
    spec:signatureOf(blade.cfg, e.kind)
   };
   const el = this.callouts[e.i];
   el.dataset.kind = e.kind;
   el.style.setProperty('--special-color', this.active[e.i].color);
   el.querySelector('.special-crest').innerHTML = icon(CRESTS[e.kind] ?? 'special');
   el.querySelector('small').textContent = `${this.names[e.i].toUpperCase()} · SPECIAL MOVE`;
   el.querySelector('strong').textContent = e.name;
   el.querySelector('.special-kind').textContent = this.line(e.kind, e.i);
   el.hidden = false;
   this.grand(this.active[e.i], el, e.i, blade.cfg);
  }
  if (e.type === 'special-impact' && this.flat && this.options.motion) {
   const b = this.match.blades[e.i]; this.impacts.push({...e, age:0, color:tint(b.cfg.accent), key:this.active[e.i]?.spec?.key, from:{x:b.x, z:b.z}, tiles:[...b.tiles], angle:Math.atan2(e.z-b.z, e.x-b.x)});
   if (this.impacts.length > 12) this.impacts.shift();
  }
 }

 // Top-tier blades get a name card worthy of the move: tier, portrait and a title sized to
 // the free strip of screen between the scoreboard and the buttons. The camera keeps clear of it.
 grand(s, el, i, cfg) {
  const rank = s.spec ? RANK[cfg.tier] || 1 : 0, art = el.querySelector('.special-portrait'), title = el.querySelector('strong');
  s.rank = rank; el.classList.toggle('grand', rank > 0); el.classList.toggle('god', rank > 2); el.dataset.rank = rank; el.dataset.tier = rank ? cfg.tier : ''; art.hidden = !rank; title.removeAttribute('role'); title.removeAttribute('aria-label');
  if (!rank) { for (const k of ['left', 'right', 'width']) el.style[k] = ''; this.under(s, el); this.cutIn(this.active.some((a, k) => k !== i && a?.rank)); return; }
  s.life = this.options.motion ? (this.flat ? 1.3 : i && !this.display.even ? s.spec.rival : s.spec.hold) : 1.6; s.duration = Math.max(s.duration, s.life);
  art.src = `assets/blades/${cfg.id}.webp`; el.querySelector('small').textContent = `${BLADE_TIERS[cfg.tier]?.label || ''} tier · ${this.names[i]}`;
  // Every letter is its own tile, so the title can assemble; readers get the whole name.
  title.setAttribute('role', 'img'); title.setAttribute('aria-label', title.textContent);
  title.replaceChildren(...title.textContent.split(' ').flatMap((word, w) => { const box = document.createElement('span'); for (const [n, ch] of [...word].entries()) { const l = document.createElement('b'); l.textContent = ch; l.style.setProperty('--n', n+w*4); box.append(l); } return w ? [' ', box] : [box]; }));
  this.place(s, el, i); this.cutIn(true);
 }
 // The small card hangs under the scoreboard, so the spin it talks about stays readable.
 under(s, el) {
  const board = document.getElementById('scoreboard').getBoundingClientRect();
  el.style.top = board.bottom-el.parentElement.getBoundingClientRect().top+8+'px'; s.at = this.shape();
 }
 place(s, el, i) {
  const box = n => n?.getBoundingClientRect(), view = box(el.parentElement), board = box(document.getElementById('scoreboard')), buttons = [...document.querySelectorAll('#action-bar .action')].map(box).filter(r => r.width).sort((a, b) => a.left-b.left);
  let left = view.left, right = view.right, low = view.bottom-10;
  if (buttons.length) {
   // Buttons in the corners leave a gap in the middle; a full row leaves the strip above it.
   let gap = 0, from = 0, to = 0; for (let k = 1; k < buttons.length; k++) { const w = buttons[k].left-buttons[k-1].right; if (w > gap) { gap = w; from = buttons[k-1].right; to = buttons[k].left; } }
   if (gap > 230 && view.height < 540) { left = from+12; right = to-12; if (i) { right = board?.right ?? view.right-12; left = right-Math.min(310, view.width*.37); } } else low = Math.min(...buttons.map(r => r.top))-10;
  }
  // On a short upright phone the card gives way, so the summoned figure still fits above it.
  const wide = right-left, tight = view.height < 540 && view.width > view.height, squeeze = clamp((low-(board?.bottom ?? view.top))/350, .62, 1), tall = Math.round(clamp(view.height*(tight ? .29 : s.rank > 2 ? .18 : .155), tight ? 88 : s.rank > 2 ? 118 : 106, Math.min(s.rank > 2 ? 156 : 128, wide*.4))*(tight ? 1 : squeeze)), art = tall*(wide < 520 ? .92 : 1.1), room = wide-art-(wide < 520 ? 26 : 70), text = el.querySelector('strong').textContent, longest = Math.max(...text.split(' ').map(w => w.length));
  const one = Math.min(tall*.4, room/(text.length*.555)), two = Math.min(tall*.265, room/(longest*.555)), size = Math.max(one, two);
  el.style.setProperty('--size', size.toFixed(1)+'px'); el.style.setProperty('--tall', tall+'px'); el.style.setProperty('--art', art.toFixed(0)+'px');
  el.style.left = left-view.left+'px'; el.style.width = wide+'px'; el.style.right = 'auto'; el.classList.toggle('boxed', wide < view.width-20); el.classList.toggle('slim', tall < 86 || tight && two > one);   // no room for the tier line over a title of two rows
  el.style.top = (i ? (board?.bottom ?? view.top)-view.top+8 : low-view.top-tall)+'px'; s.at = this.shape();
  if (this.options.motion) { const boxed = tight && wide < view.width-20; this.display.nameBand?.(i ? 'above' : 'below', i ? boxed ? 0 : tall+8 : boxed ? tall*.9 : tall+10);
   // In a sideways battle the arena runs under the scoreboard, but a summoned figure must not.
   if (boxed && board) this.display.nameBand?.('above', board.bottom-view.top+6); }
 }
 // Asked every frame, so never by measuring the page: the display fills the same box and knows its size.
 shape() { return this.display.width+'x'+this.display.height; }
 // Lets the page hide its hints and tags while a big move plays.
 cutIn(on) { document.body.classList.toggle('cut-in', on); if (!on) for (const side of ['above', 'below']) this.display.nameBand?.(side, 0); }
 // The card snaps open, holds, and snaps shut. All by the battle clock, so pause freezes it.
 card(s, el, i, motion) {
  const t = s.age, left = s.life-t, side = i ? 1 : -1, open = motion ? 1-(1-clamp(t/.24))**4 : 1, shut = motion ? clamp(left/.16) : 1;
  if (this.display.width && s.at !== this.shape()) this.place(s, el, i);
  if (this.shared && this.display.above) return;   // players at the two ends of a screen see no card (css/friend.css)
  el.style.opacity = shut; el.style.transform = motion ? `translateX(${(side*-26*(1-shut)).toFixed(1)}px) scaleY(${(.06+.94*open).toFixed(3)})` : 'none';
  const art = el.querySelector('.special-portrait'), a = motion ? clamp((t-.06)/.34) : 1, pop = 1+2.2*(a-1)**3+1.2*(a-1)**2;
  art.style.transform = motion ? `translateX(${(side*(1-pop)*90).toFixed(1)}px) rotate(${(side*(1-a)*70+side*-t*(s.rank > 2 ? 14 : 8)).toFixed(1)}deg) scale(${(.6+.4*pop).toFixed(3)})` : 'none'; art.style.opacity = a;
  const step = s.rank > 2 ? .045 : .02; el.querySelectorAll('strong b').forEach((l, n) => { const k = motion ? clamp((t-.12-n*step)/.2) : 1, e = 1-(1-k)**3; l.style.opacity = k; l.style.transform = k < 1 ? `translateY(${((1-e)*(s.rank > 2 ? -60 : 40)).toFixed(0)}%) scale(${(1+(1-e)*(s.rank > 2 ? 1.4 : .3)).toFixed(2)})` : 'none'; if (s.rank > 2) l.style.backgroundPosition = `${((t*46+n*9)%200).toFixed(0)}% 0`; });
 }

 // Project at the same height as the arena objects, including elevated arcs.
 point(x, z, height = .15) { return this.display.project(x, z, height); }

 path(points, color, width = 2, opacity = 1, close = false, fill = false) {
  const c = this.ctx;
  c.beginPath();
  points.forEach((p, i) => { const v = this.point(...p); i ? c.lineTo(v.x, v.y) : c.moveTo(v.x, v.y); });
  if (close) c.closePath();
  c.globalAlpha = clamp(opacity);
  c.strokeStyle = c.fillStyle = color;
  c.lineWidth = width;
  fill ? c.fill() : c.stroke();
 }

 ring(x, z, radius, color, opacity, height = .12, start = 0, sweep = TAU, width = 2) {
  const count = this.options.low ? 24 : 40;
  const points = [];
  for (let j = 0; j <= count; j++) {
   const a = start + sweep * j / count;
   points.push([x + Math.cos(a) * radius, z + Math.sin(a) * radius, height]);
  }
  this.path(points, color, width, opacity);
 }

 mote(x, z, height, size, color, opacity = 1) {
  const c = this.ctx, p = this.point(x, z, height);
  c.globalAlpha = clamp(opacity); c.fillStyle = color;
  c.beginPath(); c.arc(p.x, p.y, size, 0, TAU); c.fill();
 }

 glow(b, radius, color, opacity) {
  const c = this.ctx, p = this.point(b.x, b.z, .4);
  const edge = this.point(b.x + radius, b.z, .4);
  const r = Math.max(1, Math.abs(edge.x - p.x));
  const g = c.createRadialGradient(p.x, p.y, r * .15, p.x, p.y, r);
  g.addColorStop(0, color); g.addColorStop(1, color + '00');
  c.globalAlpha = opacity; c.fillStyle = g;
  c.fillRect(p.x - r, p.y - r, r * 2, r * 2);
 }

 // A clean sheet for the Canvas game's effects. WebGL draws its own, so there this canvas is never touched.
 wipe() {
  const c = this.ctx, {width, height} = this.display, ratio = Math.min(devicePixelRatio, this.options.low ? 1 : 1.7);
  if (this.width !== width || this.height !== height || this.ratio !== ratio) {
   this.width = width; this.height = height; this.ratio = ratio;
   this.canvas.width = Math.max(1, Math.round(width * ratio));
   this.canvas.height = Math.max(1, Math.round(height * ratio));
   c.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  c.clearRect(0, 0, width, height);
  c.lineCap = c.lineJoin = 'round';
 }

 render(dt) {
  const c = this.ctx, motion = this.options.motion;
  if (this.flat) this.wipe();
  if (!motion) this.impacts.length = 0;
  this.active.forEach((s, i) => {
   if (!s) return;
   s.age += dt;
   const el = this.callouts[i], b = this.match.blades[i], foe = this.match.blades[1-i];
   // A top-tier move lasts as long as its rule does, which can end early or late.
   const on = b.specialTime > 0 && b.specialType === s.kind; if (s.spec) { if (on) s.last = s.age; s.duration = Math.max(s.life, s.last+.25); }
   const bannerLife = clamp((s.life - s.age) / .22);
   if (s.rank && s.age >= s.life && !el.hidden) this.cutIn(this.active.some((a, k) => k !== i && a?.rank && a.age < a.life));
   el.hidden = s.age >= s.life;
   if (s.rank) { if (!el.hidden) this.card(s, el, i, motion); } else {
   if (this.display.width && s.at !== this.shape()) this.under(s, el);
   el.style.opacity = motion ? bannerLife : 1;
   el.style.transform = motion ? `translateX(${(i ? 1 : -1) * 18 * (1-clamp(s.age/.16))}px)` : 'none';
   el.querySelector('i').style.transform = `scaleX(${clamp(1-s.age/1.35)})`; }
   if (s.age >= s.duration) { this.active[i] = null; return; }
   if (!this.flat) return;
   const fade = s.spec ? clamp(1-(s.age-s.last)/.25) : clamp((s.duration - s.age) / .25);
   if (!motion) {
    // Keep readable move identity without pulses, travel, flashes or trails.
    s.trail.length = 0;
    if (s.spec) { if (on) { FLAT[s.spec.key].still(this, s, b, foe); closeIn(this, b, foe, true); } return; }
    this.ring(b.x, b.z, 1.12, s.color, .8);
    const p = this.point(b.x, b.z, 1.45);
    c.globalAlpha = 1; c.fillStyle = s.color; c.beginPath();
    for (let k = 0; k < 8; k++) { const a = k*TAU/8, r = k%2 ? 3 : 10; c.lineTo(p.x+Math.cos(a)*r, p.y+Math.sin(a)*r); }
    c.fill();
    return;
   }
   if (s.spec) { if (fade > 0) { FLAT[s.spec.key].draw(this, s, b, foe, fade); closeIn(this, b, foe); } return; }
   this.glow(b, 1.9, s.color, .16 * fade);
   // The initial crown contracts into the blade as the move powers up.
   if (s.age < .32) {
    const t = s.age / .32;
    this.ring(b.x, b.z, 1.9 - t, s.color, (1-t)*.8, .18, 0, TAU, 3);
    const rays = this.options.low ? 6 : 10;
    for (let j = 0; j < rays; j++) {
     const a = j * TAU/rays + t*.4, r = 2.2-t;
     this.path([[b.x+Math.cos(a)*r,b.z+Math.sin(a)*r,.3],[b.x+Math.cos(a)*(r+.4),b.z+Math.sin(a)*(r+.4),.6]],s.color,2,(1-t)*.65);
    }
   }
   this[s.kind](s, b, foe, fade, dt);
  });
  this.impacts = this.impacts.filter(hit => {
   hit.age += dt;
   if (hit.age >= .5) return false;
   const t = hit.age/.5, strength = hit.blocked ? .55 : 1;
   if (hit.key && FLAT[hit.key].hit) { FLAT[hit.key].hit(this, hit, t, this.active[hit.i]); if (!hit.blocked) return true; }
   this.ring(hit.x, hit.z, .3+t*2.6*strength, hit.color, (1-t)*.9, .25, 0, TAU, 4*(1-t)+1);
   const count = this.options.low ? 8 : 14;
   for (let j = 0; j < count; j++) {
    const a = j*TAU/count, r = .3+t*2.1*strength;
    this.path([[hit.x+Math.cos(a)*r,hit.z+Math.sin(a)*r,.5+Math.sin(t*Math.PI)*.5],
     [hit.x+Math.cos(a)*(r+.3),hit.z+Math.sin(a)*(r+.3),.55+Math.sin(t*Math.PI)*.7]],j%3?'#fff3cf':hit.color,2.5,(1-t)*strength);
   }
   return true;
  });
  c.globalAlpha = 1;
 }

 rush(s, b, foe, fade, dt) {
  s.sample += dt;
  if (s.sample >= 1/60) {
   s.trail.unshift([b.x, b.z, .38]);
   s.trail.length = Math.min(s.trail.length, this.options.low ? 10 : 20);
   s.sample %= 1/60;
  }
  for (let j = 1; j < s.trail.length; j++) {
   const tail = (1-j/s.trail.length)*fade;
   this.path([s.trail[j-1],s.trail[j]],s.color,14*tail,tail*.65);
   this.path([s.trail[j-1],s.trail[j]],'#fff6dc',3*tail,tail);
  }
  const a = Math.atan2(b.vz,b.vx);
  for (let j = -1; j <= 1; j++) {
   const angle = a+j*.4, r = 1.25;
   this.path([[b.x+Math.cos(angle)*r,b.z+Math.sin(angle)*r,.4],[b.x-Math.cos(a)*.3+Math.cos(angle)*.6,b.z-Math.sin(a)*.3+Math.sin(angle)*.6,.65]],s.color,3,fade*.85);
  }
  this.ring(b.x,b.z,1.05,s.color,fade,.3,s.age*10,Math.PI*1.3,3);
 }

 wave(s, b, foe, fade) {
  for (let j = 0; j < 3; j++) {
   const t = clamp((s.age-j*.1)/.75);
   if (t <= 0 || t >= 1) continue;
   this.ring(s.x,s.z,.9+t*6,s.color,(1-t)*.8,.1,0,TAU,5*(1-t)+1);
   this.ring(s.x,s.z,.7+t*6,'#e9faff',(1-t)*.45,.16,0,TAU,1.5);
  }
 }

 guard(s, b, foe, fade) {
  const c = this.ctx, p = this.point(b.x,b.z,.65);
  const edge = this.point(b.x+1.25,b.z,.65), r = Math.max(1,Math.abs(edge.x-p.x));
  const g = c.createRadialGradient(p.x-r*.3,p.y-r*.3,0,p.x,p.y,r);
  g.addColorStop(0,'#e0faff00'); g.addColorStop(.72,s.color+'12'); g.addColorStop(1,s.color+'70');
  c.globalAlpha = fade; c.fillStyle = g;
  c.beginPath(); c.ellipse(p.x,p.y,r,r*.86,0,0,TAU); c.fill();
  c.strokeStyle = s.color; c.lineWidth = 2; c.globalAlpha = .75*fade; c.stroke();
  for (let j = 0; j < 3; j++) this.ring(b.x,b.z,1.15,s.color,fade*.55,.15+j*.4,s.age*.5+j,Math.PI*1.5,1.5);
  // Hexagonal seal makes the shield distinct from a normal guard ring.
  const seal = [];
  for (let j = 0; j < 6; j++) seal.push([b.x+Math.cos(j*TAU/6)*1.35,b.z+Math.sin(j*TAU/6)*1.35,.15]);
  this.path(seal,s.color,2,fade*.85,true);
 }

 mend(s, b, foe, fade) {
  for (let arm = 0; arm < 2; arm++) {
   const points = [];
   for (let j = 0; j < 26; j++) {
    const t = j/25, a = t*TAU+s.age*5+arm*Math.PI;
    points.push([b.x+Math.cos(a)*(1.2-t*.5),b.z+Math.sin(a)*(1.2-t*.5),.15+t*2]);
   }
   this.path(points,arm?s.color:'#a4ffcd',2,fade*.65);
  }
  const count = this.options.low ? 5 : 9;
  for (let j = 0; j < count; j++) {
   const t = (s.age*.8+j/count)%1, a = j*2.4;
   const p = this.point(b.x+Math.cos(a)*1.05,b.z+Math.sin(a)*1.05,.3+t*2);
   const c = this.ctx, size = 3+Math.sin(t*Math.PI)*2;
   c.globalAlpha = Math.sin(t*Math.PI)*fade; c.strokeStyle = '#baffd4'; c.lineWidth = 2;
   c.beginPath(); c.moveTo(p.x-size,p.y); c.lineTo(p.x+size,p.y); c.moveTo(p.x,p.y-size); c.lineTo(p.x,p.y+size); c.stroke();
  }
  this.ring(b.x,b.z,1.3,'#a4ffcd',fade*.6);
 }

 drain(s, b, foe, fade) {
  const length = Math.hypot(foe.x-b.x,foe.z-b.z)||1;
  const nx = -(foe.z-b.z)/length, nz = (foe.x-b.x)/length;
  for (let strand = -1; strand <= 1; strand += 2) {
   const points = [];
   for (let j = 0; j <= 28; j++) {
    const t = j/28, arc = Math.sin(t*Math.PI)*strand*.65;
    points.push([foe.x+(b.x-foe.x)*t+nx*arc,foe.z+(b.z-foe.z)*t+nz*arc,.4+Math.sin(t*Math.PI)*.8]);
   }
   this.path(points,s.color,this.options.low?2:3,fade*.65);
   for (let j = 0; j < (this.options.low?3:6); j++) {
    const t = (s.age*1.6+j/6)%1, arc = Math.sin(t*Math.PI)*strand*.65;
    this.mote(foe.x+(b.x-foe.x)*t+nx*arc,foe.z+(b.z-foe.z)*t+nz*arc,.4+Math.sin(t*Math.PI)*.8,3,'#ebffed',fade);
   }
  }
  this.ring(foe.x,foe.z,1.1,s.color,fade*.6,.2,-s.age*5,Math.PI*1.5);
  this.ring(b.x,b.z,1.25,s.color,fade*.9,.2,s.age*5,Math.PI*1.5,3);
 }

 counter(s, b, foe, fade) {
  for (let j = 0; j < 4; j++) {
   const a = s.age*2.5+j*TAU/4, r = 1.35, x = b.x+Math.cos(a)*r, z = b.z+Math.sin(a)*r;
   const dx = Math.cos(a), dz = Math.sin(a);
   const shape = [[x+dx*.4,z+dz*.4,.35],[x-dz*.18,z+dx*.18,.7],[x-dx*.3,z-dz*.3,.35],[x+dz*.18,z-dx*.18,.2]];
   this.path(shape,s.color,2,fade*.28,true,true);
   this.path(shape,'#fff0ba',2,fade*.9,true);
   this.ring(b.x,b.z,r,s.color,fade*.65,.28,a-.5,.38,2);
  }
 }
}
