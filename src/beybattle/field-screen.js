// The page around an island: thumb stick, launch button, goal card and hints.
// field-sim.js decides, field-view.js draws, journey-ui.js tells the story.
import {Field, TICK} from './field-sim.js';
import {RIBBONS} from './field-view.js';
import {BREEZES, breezeCount} from './journey.js';
import {icon} from '../shared/icons.js';
const REACH = 54, ICONS = {smash:'crate', letters:'letter', song:'note', ring:'battle', talk:'heart', t:'lamp', W:'windmill', k:'crystal', n:'fan'};
const TUNE = [1, 1.26, 1.5, 2];   // the four singing stones
export const island = i => `assets/road/${i+1}.webp`;
export const ribbonOf = s => { const full = s.breezes.map((_, i) => breezeCount(s, i) === BREEZES); return full.every(Boolean) ? 'rainbow' : full.lastIndexOf(true) < 0 ? null : RIBBONS[full.lastIndexOf(true)]; };

export class FieldScreen {
 constructor(host, {display, sound, on}) {
  Object.assign(this, {host, display, sound, on}); this.keys = new Set(); this.stick = null; this.walk = null; this.clock = 0; this.acc = 0; this.touch = matchMedia('(hover:none), (pointer:coarse)');
  host.innerHTML = `<div class="field-view" id="field-view"></div><div class="field-pad" aria-hidden="true"></div>
   <div class="field-hud"><button class="g-square" data-journey="leave-field" aria-label="Back to the map">${icon('map')}</button>
    <div class="goal-card" role="status"><img alt=""><b></b><i></i></div>
    <div class="counter breeze-count" role="img"><img src="assets/ui/breeze.webp" alt=""><b>0</b><small>/${BREEZES}</small></div></div>
   <p class="field-say" role="status" hidden></p><p class="field-hint" hidden></p>
   <div class="field-stick" aria-hidden="true"><i></i></div>
   <button class="field-act" aria-label="Launch"><img alt=""><b>Launch</b></button>
   <div class="field-title" hidden><small></small><strong class="inked"></strong><span></span></div>`;
  const $ = s => host.querySelector(s); this.el = {view:$('.field-view'), pad:$('.field-pad'), goal:$('.goal-card'), count:$('.breeze-count'), say:$('.field-say'), hint:$('.field-hint'), stick:$('.field-stick'), act:$('.field-act'), title:$('.field-title')};
  this.controls();
 }
 get open() { return !!this.sim; }
 // --- in and out -----------------------------------------------------------
 start(index, state, {scene=null, woken=false}={}) {
  this.close(); this.index = index; this.state = state; const done = state.completed > index, won = scene === 'after';
  // Right after a win the island is still hushed: the wind comes back during the talk, unless that line was read before a reload.
  const sim = this.sim = new Field(index, {quest:scene ? 9 : state.quest[index], breezes:state.breezes[index], awake:done && (!won || woken)}); this.acc = 0; this.met = !!scene;
  if (scene) { const r = sim.ring; Object.assign(sim.player, {x:r.x, y:r.y+1, px:r.x, py:r.y+1, fx:0, fy:-1}); Object.assign(sim.bey, {x:r.x+.7, y:r.y+1.3, px:r.x+.7, py:r.y+1.3}); sim.busy = sim.met = true; }
  this.el.view.append(this.display.canvas); this.view = this.display.openField(sim, state.starter, ribbonOf(state)); if (scene) Object.assign(this.view.shot, {x:sim.ring.x, z:sim.ring.y, zoom:.8}); this.view.hum = t => { if (!sim.busy) this.sound.play('select', {pitch:TUNE[t.note]*1.1, power:.4}); };
  this.el.act.querySelector('img').src = `assets/blades/${state.starter}.webp`; this.fresh = index === 0 && !done && !state.quest[0] && !scene; this.moved = 0; this.launched = 0; this.host.dataset.island = index; this.card(); this.hint(); this.tally(); this.host.classList.toggle('awake', sim.awake);
 }
 close() { if (!this.sim) return; this.sim = this.view = this.walk = null; this.release(); this.say(''); this.display.closeField(); }
 title(eyebrow, name, line) { const t = this.el.title; clearTimeout(this.titled); t.querySelector('small').textContent = eyebrow; t.querySelector('strong').textContent = name; t.querySelector('span').textContent = line; t.hidden = false; t.style.animation = 'none'; t.offsetWidth; t.style.animation = ''; this.titled = setTimeout(() => t.hidden = true, 2600); }
 set talking(on) { if (!this.sim) return; this.sim.busy = on; if (on) { this.release(); this.walk = null; } this.host.classList.toggle('talking', on); }
 // --- words ----------------------------------------------------------------
 card() {
  const g = this.sim.goal(), {goal} = this.el, n = this.sim.count(), left = BREEZES-breezeCount(this.state, this.index); let icon = 'star', text;
  if (g) { const k = Object.keys(g.need)[0]; icon = ICONS[g.need.all] || ICONS[k]; text = g.goal; } else { icon = left ? 'breeze' : 'battle'; text = left ? `${left} ${left > 1 ? 'Breezes' : 'Breeze'} still hiding here` : 'Every Breeze found! Play a rematch?'; }
  goal.querySelector('img').src = `assets/ui/${icon}.webp`; if (goal.querySelector('b').textContent !== text) { goal.querySelector('b').textContent = text; goal.classList.remove('new'); goal.offsetWidth; goal.classList.add('new'); } goal.querySelector('i').textContent = n ? n.join('/') : '';
 }
 tally(pop) { const n = breezeCount(this.state, this.index), c = this.el.count; c.querySelector('b').textContent = n; c.setAttribute('aria-label', `${n} of ${BREEZES} Breezes found`); c.classList.toggle('full', n === BREEZES); if (pop) { c.classList.remove('pop'); c.offsetWidth; c.classList.add('pop'); } }
 say(text, mood='', time=2400) { const e = this.el.say; clearTimeout(this.said); e.hidden = !text; e.textContent = text; e.className = 'field-say '+mood; if (text) this.said = setTimeout(() => e.hidden = true, time); }
 // The very first minutes: one short hint at a time, gone once you have done it.
 hint() {
  const h = this.el.hint, t = this.touch.matches; let text = '';
  if (this.sim.busy) text = ''; else if (this.fresh && this.moved < 1.2) text = t ? 'Drag to walk' : 'Walk with the arrow keys or WASD'; else if (this.fresh && this.launched < 2 && this.sim.step < 1 && this.sim.wanted().some(c => Math.hypot(c.x-this.sim.player.x, c.y-this.sim.player.y) < 3.6)) text = t ? 'Tap LAUNCH!' : 'Press Space to launch!';
  if (h.textContent !== text) { h.textContent = text; h.hidden = !text; } this.host.classList.toggle('teach-walk', text.includes('alk')); this.host.classList.toggle('teach-launch', /launch/i.test(text));
 }
 // --- hands ----------------------------------------------------------------
 controls() {
  const {pad, stick, act} = this.el;
  pad.addEventListener('pointerdown', e => { if (e.button || this.stick || !this.sim) return; e.preventDefault(); this.sound.start(); try { pad.setPointerCapture(e.pointerId); } catch { /* synthetic pointers have nothing to capture */ } this.stick = {id:e.pointerId, x:e.clientX, y:e.clientY, dx:0, dy:0, at:e.timeStamp, on:false}; });
  pad.addEventListener('pointermove', e => { const s = this.stick; if (!s || s.id !== e.pointerId) return; let dx = e.clientX-s.x, dy = e.clientY-s.y; const d = Math.hypot(dx, dy); if (!s.on && d < 10) return; s.on = true; this.walk = null; if (d > REACH*1.5) { s.x += dx*(1-REACH*1.5/d); s.y += dy*(1-REACH*1.5/d); } const k = Math.min(1, REACH/d); s.dx = dx*k/REACH; s.dy = dy*k/REACH; stick.classList.add('held'); stick.style.left = s.x+'px'; stick.style.top = s.y+'px'; stick.style.setProperty('--dx', s.dx*REACH+'px'); stick.style.setProperty('--dy', s.dy*REACH+'px'); });
  // Timed by when the finger moved, not by when this ran: one slow frame in between must not lose a tap.
  const up = e => { const s = this.stick; if (!s || s.id !== e.pointerId) return; const tap = e.type === 'pointerup' && !s.on && e.timeStamp-s.at < 450; this.stick = null; this.rest(); if (tap) this.tap(e.clientX, e.clientY); };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, up);
  pad.addEventListener('contextmenu', e => e.preventDefault());
  // Pressed, not clicked: the other thumb is still on the stick.
  let pressed = false; act.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); pressed = true; this.press(); }); act.addEventListener('click', e => { if (pressed && e.detail) { pressed = false; return; } pressed = false; this.press(); });
  document.addEventListener('keydown', e => { if (!this.sim || this.sim.busy || document.querySelector('dialog[open]') || e.target instanceof HTMLInputElement) return; if (/^(Arrow|Key[WASD]$|Space$)/.test(e.code)) { if (e.code === 'Space' && e.target.closest?.('button')) return; e.preventDefault(); } this.keys.add(e.code); if (e.code === 'Space' && !e.repeat) this.press(); if (e.code.startsWith('Arrow') || /^Key[WASD]$/.test(e.code)) this.walk = null; });
  document.addEventListener('keyup', e => this.keys.delete(e.code)); window.addEventListener('blur', () => this.release());
 }
 rest() { const s = this.el.stick; s.classList.remove('held'); s.removeAttribute('style'); }
 release() { this.stick = null; this.keys.clear(); this.fire = false; this.rest(); }
 press() { if (!this.sim || this.sim.busy) return; this.sound.start(); if (this.sim.talker()) this.sim.talk(); else this.fire = true; }
 // Tap a place to walk there, a friend to talk, or something to launch at it. `at` is where the tap meets the ground, which is
 // behind whatever stands under the finger, so a friend counts all the way from feet to hair.
 tap(cx, cy) {
  if (!this.sim || this.sim.busy) return; const {sim, view} = this, r = this.display.canvas.getBoundingClientRect(), at = view.pick((cx-r.left)/r.width, (cy-r.top)/r.height); if (!at) return; const p = sim.player, far = o => Math.hypot(o.x-at.x, o.y-at.y-.35), body = f => Math.hypot(f.x-at.x, Math.max(0, f.y-1.35-at.y, at.y-f.y));
  const friend = sim.friends.filter(f => body(f) < .55).sort((a, b) => body(a)-body(b))[0], thing = [...sim.things.values(), ...sim.hushlings.filter(h => h.alive)].filter(t => far(t) < .75 && !(t.on && t.char !== 'm')).sort((a, b) => far(a)-far(b))[0];
  if (thing && !friend) { const d = Math.hypot(thing.x-p.x, thing.y-p.y), hit = () => { const n = Math.hypot(thing.x-p.x, thing.y-p.y) || 1; p.fx = (thing.x-p.x)/n; p.fy = (thing.y-p.y)/n; this.fire = true; }; if (d < 4 && sim.sees(p, thing)) return hit(); this.walk = {list:sim.path(thing.x, thing.y, 2.2), then:hit}; }
  else { const to = friend || at; this.walk = {list:sim.path(Math.round(to.x), Math.round(to.y), friend ? 1.2 : 0), then:friend && (() => { if (sim.talker()) sim.talk(); })}; }
  this.walk.stuck = 0; this.mark = {x:thing?.x ?? friend?.x ?? at.x, y:thing?.y ?? friend?.y ?? at.y};
  view.burst(this.mark.x, .1, this.mark.y, ['#ffffff', '#ffe08a'], 6, 1.4, {up:.6, fall:0, life:.4, size:.7});
 }
 input() {
  const k = this.keys, s = this.stick, out = {x:0, y:0, launch:this.fire}; this.fire = false;
  if (s?.on) { out.x = s.dx; out.y = s.dy; return out; }
  out.x = (k.has('ArrowRight') || k.has('KeyD'))-(k.has('ArrowLeft') || k.has('KeyA')); out.y = (k.has('ArrowDown') || k.has('KeyS'))-(k.has('ArrowUp') || k.has('KeyW')); if (out.x || out.y) return out;
  const w = this.walk; if (!w) return out; const p = this.sim.player, to = w.list[0]; if (!to) { this.walk = null; w.then?.(); out.launch = this.fire; this.fire = false; return out; }
  const dx = to.x-p.x, dy = to.y-p.y, d = Math.hypot(dx, dy); if (d < .12) { w.list.shift(); return this.input(); }
  w.stuck = Math.hypot(p.x-p.px, p.y-p.py) < .005 ? w.stuck+1 : 0; if (w.stuck > 40) { this.walk = null; return out; } const n = Math.min(1, d*3); out.x = dx/d*Math.max(.3, n); out.y = dy/d*Math.max(.3, n); return out;
 }
 // --- each frame -------------------------------------------------------------
 frame(dt) {
  const {sim, view} = this; if (!sim) return; this.acc += Math.min(dt, .1); let n = 0;
  while (this.acc >= TICK && n++ < 7) { sim.update(sim.busy ? {} : this.input()); this.acc -= TICK; for (const e of sim.events.splice(0)) { this.happen(e); if (this.sim !== sim) return; } } if (n > 7) this.acc = 0;
  this.moved += Math.hypot(sim.player.x-sim.player.px, sim.player.y-sim.player.py);
  if ((this.clock -= dt) < 0) { this.clock = .1; this.card(); this.hint(); const f = !sim.busy && sim.talker(), a = this.el.act; if (a.classList.contains('talk') !== !!f) { a.classList.toggle('talk', !!f); a.querySelector('b').textContent = f ? 'Talk' : 'Launch'; a.setAttribute('aria-label', f ? 'Talk' : 'Launch'); } a.classList.toggle('away', sim.bey.mode !== 'heel'); a.classList.toggle('fire', sim.bey.fire > 0); }
  this.display.render(dt, this.acc/TICK);
 }
 happen(e) {
  const {sim, sound} = this, pan = Math.max(-.6, Math.min(.6, ((e.x ?? sim.player.x)-sim.player.x)/6)); this.view.event(e);
  const play = (kind, power=.5, pitch=1) => sound.play(kind, {power, pitch, pan});
  switch (e.type) {
  case 'launch': this.launched++; play('dash', .4, 1.15); break;
  case 'cut': play('dash', .12, 1.7); break;
  case 'smash': play('clash', .55, .8); break;
  case 'clang': play('wall', .3, 1.2); break;
  case 'fire': play('dash', .5, .6); if (sim.wanted()[0]?.char === 't') this.say('Fire! Quick, find a lamp!', 'hot', 1700); break;
  case 'snuff': this.say('The fire went out!', '', 1600); break;
  case 'dud': play('block', .4); this.say('It needs fire. Launch through the campfire first!'); break;
  case 'light': play('perfect', .7); break;
  case 'note': play('star', .4, TUNE[e.note]); break;
  case 'wrong': play('block', .5, .8); this.say('Not quite! Watch the stones glow, then try again.'); break;
  case 'wake': play('counter', .8); break;
  case 'shatter': play('burst', .5, 1.3); break;
  case 'pop': play('block', .6, 1.4); break;
  case 'bump': play('clash', .3, .6); navigator.vibrate?.(30); break;
  case 'slide': play('dash', .2, 1.4); break;
  case 'bonk': play('wall', .2, 1.3); break;
  case 'letter': play('star', .8); this.say(`Letter ${e.n} of 3!`, 'gold', 1500); break;
  case 'breeze': this.on.breeze(e.id); { const c = breezeCount(this.state, this.index); play(c === BREEZES ? 'win' : 'star', 1, 1.2); this.tally(true); if (c === BREEZES) { this.say(ribbonOf(this.state) === 'rainbow' ? 'All 30 Breezes! Your Bey leaves a rainbow!' : 'All 5 Breezes! Your Bey has a new ribbon!', 'gold', 4200); this.view.ribbon(ribbonOf(this.state)); } else this.say(`You found a Breeze! ${c} of ${BREEZES}`, 'mint', 1800); } break;
  case 'open': play('go', .8); break;
  case 'step': play('star', 1, .8); this.card(); this.on.step(e.done, e.step); break;
  case 'talk': this.on.talk(e.id, e.wanted); break;
  case 'ring': this.on.ring(); break;
  }
 }
 // Lights, camera: who is speaking, and to whom.
 cast(id) { const {sim, view} = this, p = {x:sim.player.x, y:sim.player.y}, him = view.person(id); view.speak(him ? {x:him.x, y:him.y} : p, him ? p : null, id); }
 mood(id, name) { const {view} = this; if (!view) return; for (const p of [view.hero, ...view.people.values()]) p.mood(p.id === id ? name : 'calm'); }
 hush() { this.view?.speak(null); this.mood(); }
}
