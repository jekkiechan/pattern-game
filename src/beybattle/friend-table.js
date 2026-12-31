// One screen, two players, no internet. Held upright, they sit at its two ends and the top seat
// is turned round; sideways, they sit next to each other. Each seat has its own bar and buttons.
import {Match, COOLDOWN} from './engine.js';
import {answer, solid, stateOf} from './signature-rules.js';
import {ARENAS, SPECIAL_NOW} from './roster.js';
import {icon} from '../shared/icons.js';
import {clashWord, tapWord, tapOffset} from './clash-ring.js';
export const SEATS = ['Blue', 'Orange'];
const KEYS = [{dash:'KeyQ', guard:'KeyE', special:'Space', left:'KeyA', right:'KeyD', up:'KeyW', down:'KeyS'}, {dash:'Comma', guard:'Period', special:'Slash', left:'ArrowLeft', right:'ArrowRight', up:'ArrowUp', down:'ArrowDown'}];
// The same words written again would still make the page lay itself out again.
const write = (el, words) => { if (el.textContent !== words) el.textContent = words; };
const CAPS = {Comma:',', Period:'.', Slash:'/', Space:'Space', KeyQ:'Q', KeyE:'E'};
const ACTS = [['guard', 'Guard'], ['dash', 'Dash'], ['special', 'Special']];
const wave = clock => (Math.sin(clock*2.7)+1)/2;

export class FriendTable {
 // on: launch(qualities), press(), clash(seat)
 constructor(root, view, {display, on}) {
  this.root = root; this.viewport = view; this.display = display; this.on = on; this.active = false; this.touches = [null, null]; this.keys = new Set(); this.pulls = [null, null]; this.score = [0, 0];
  root.innerHTML = SEATS.map((name, i) => `<section class="seat ${i ? 'rival' : 'player'}" data-seat="${i}" aria-label="${name} player">
   <div class="seat-top"><b>${name}</b><div class="spin-track"><i></i><div></div></div><div class="score-dots"></div></div>
   <p class="seat-line" aria-live="polite"></p>
   <div class="seat-pad">${ACTS.map(([act, word]) => `<button type="button" class="action ${act}" data-act="${act}"><span class="action-symbol">${icon(act)}</span><span><b>${word}</b><small></small></span><kbd>${CAPS[KEYS[i][act]]}</kbd><i></i></button>`).join('')}</div>
   <button type="button" class="seat-launch g-btn blue"><span class="launch-meter" aria-hidden="true"><span class="sweet-spot"></span><i></i></span><b>Let it rip!</b></button>
   <button type="button" class="seat-clash g-btn"><b></b></button></section>`).join('');
  this.seats = [...root.children].map(el => ({el, line:el.querySelector('.seat-line'), bar:el.querySelector('.spin-track > div'), ghost:el.querySelector('.spin-track > i'), dots:el.querySelector('.score-dots'), marker:el.querySelector('.launch-meter i'), until:0, buttons:Object.fromEntries(ACTS.map(([act]) => [act, el.querySelector('.'+act)]))}));
  // Act on the press: four thumbs are down at once here, and only the first finger ever sends a click.
  root.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || e.button) return; e.preventDefault(); this.push(b, e); });
  root.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !e.detail) this.push(b); });   // keyboards and assistive tech
  view.addEventListener('pointerdown', e => this.down(e)); view.addEventListener('pointermove', e => { const p = this.touches.find(t => t?.id === e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY; } });
  view.addEventListener('pointerup', e => this.up(e)); for (const end of ['pointercancel', 'lostpointercapture']) view.addEventListener(end, e => this.drop(e.pointerId));
 }
 // The players sit at the two ends of the screen when it is held upright.
 get facing() { return innerHeight > innerWidth; }
 open(blades, arena) { this.active = true; this.blades = blades; this.arena = arena; this.score = [0, 0]; this.tally ??= [0, 0]; this.round = 0; }
 close() { this.active = false; this.raw = this.view = null; this.root.hidden = true; this.release(); }
 deal() {
  if (this.score.some(s => s >= 2)) { this.score = [0, 0]; this.round = 0; }
  this.round++; this.counted = false; this.pulls = [null, null]; this.view = this.raw = new Match(...this.blades, {seed:Math.floor(Math.random()*1e8), arena:ARENAS.some(a => a.id === this.arena) ? this.arena : 'stadium', versus:true});
  this.release(); for (const s of this.seats) s.until = 0;
 }
 finish() { if (this.counted || this.raw.state !== 'over') return; this.counted = true; const w = this.raw.winner; if (w !== null && ++this.score[w] >= 2) this.tally[w]++; }
 step() { if (this.raw.state !== 'playing') return false; this.raw.step(); return true; }

 // --- input
 push(button, e) {
  const i = +button.closest('[data-seat]').dataset.seat; if (!this.on.ready()) return;
  if (button.classList.contains('seat-launch')) this.pull(i); else if (button.classList.contains('seat-clash')) this.tap(i, e); else this.press(i, button.dataset.act);
 }
 pull(i) {
  if (this.raw?.state !== 'ready' || this.pulls[i] !== null) return;
  const q = 1-Math.abs(wave(this.clock)-.5)*2; this.pulls[i] = q; this.say(i, q >= .8 ? 'Perfect launch!' : 'Ready!', 9); this.seats[i].el.classList.add('pulled');
  if (this.pulls.every(p => p !== null)) { for (const s of this.seats) s.until = 0; this.on.launch(this.pulls); } else this.on.press();
 }
 tap(i, e) { if (!this.raw?.lock) return; this.raw.tap(i, this.raw.lockClock+tapOffset(e)); const button = this.seats[i].el.querySelector('.seat-clash'); button.classList.remove('tap'); void button.offsetWidth; button.classList.add('tap'); }
 press(i, act, at=this.raw?.blades[i].steer, e) {
  if (this.raw?.state !== 'playing') return; this.on.press(); if (this.raw.lock) return this.tap(i, e);
  act === 'dash' ? this.raw.dash(i, at) : this.raw[act](i);
 }
 key(code, e) {
  const i = KEYS.findIndex(k => Object.values(k).includes(code)); if (i < 0) return false;
  this.keys.add(code); const act = ['dash', 'guard', 'special'].find(a => KEYS[i][a] === code); if (!act) return true;
  if (this.raw.state === 'ready') this.pull(i); else this.press(i, act, undefined, e); return true;
 }
 // A finger belongs to whoever's half of the arena it lands in; from there it may go anywhere.
 owner(x, y) { const r = this.viewport.getBoundingClientRect(); return this.facing ? +(y < r.top+r.height/2) : +(x > r.left+r.width/2); }
 down(e) {
  if (!this.active || e.button || e.target.id !== 'scene' || !this.on.ready()) return; const i = this.owner(e.clientX, e.clientY);
  if (this.raw?.lock) return this.tap(i, e); if (this.raw?.state !== 'playing' || this.touches[i]) return;
  this.touches[i] = {id:e.pointerId, x:e.clientX, y:e.clientY, fromX:e.clientX, fromY:e.clientY, at:performance.now(), down:e.timeStamp}; e.target.setPointerCapture(e.pointerId);
 }
 up(e) {
  const i = this.touches.findIndex(t => t?.id === e.pointerId); if (i < 0) return; const p = this.touches[i]; this.touches[i] = null;
  if (this.on.ready() && e.timeStamp-p.down <= 280) { const at = this.on.aim(this.raw.blades[i], this.raw.blades[1-i], p.fromX, p.fromY, e.clientX, e.clientY); if (at !== undefined) this.press(i, 'dash', at); }
 }
 drop(id) { const i = this.touches.findIndex(t => t?.id === id); if (i >= 0) this.touches[i] = null; }
 release() { this.touches = [null, null]; this.keys.clear(); }
 steer() {
  this.raw.blades.forEach((b, i) => {
   const p = this.touches[i], k = KEYS[i], held = n => this.keys.has(k[n]) ? 1 : 0;
   if (p) { b.steer = performance.now()-p.at > 110 ? this.display.point(p.x, p.y) : null; return; }
   const x = held('right')-held('left'), y = held('down')-held('up'); b.steer = !x && !y ? null : this.display.above ? {x:b.x-y*3, z:b.z+x*3} : {x:b.x+x*3, z:b.z+y*3};
  });
 }

 // --- the two seats
 say(i, words, seconds=1.4) { const s = this.seats[i]; s.until = performance.now()+seconds*1000; write(s.line, words); }
 event(e) {
  const mine = {block:'Nice guard!', perfect:'Perfect! Counter now!', counter:'Counter strike!', rail:'Rail rush!'}[e.type]; if (mine) this.say(e.i, mine);
  if (e.type === 'finalspin') SEATS.forEach((_, i) => this.say(i, 'Final spin!'));
  if (e.type === 'lock-tap') this.say(e.i, tapWord(e), .5);
  if (e.type === 'lock-end') SEATS.forEach((_, i) => this.say(i, e.winner === null ? 'Even clash!' : e.winner === i ? 'Clash won!' : 'Clash lost'));
  if (e.type === 'finish') SEATS.forEach((_, i) => this.say(i, e.winner === null ? 'It’s a tie!' : e.winner === i ? 'You win the round!' : 'Good try!', 9));
 }
 update(clock, ready) {
  const m = this.raw; this.clock = clock; this.root.dataset.phase = m.state === 'ready' ? 'ready' : m.state === 'over' ? 'over' : m.lock ? 'clash' : 'play';
  this.seats.forEach((s, i) => {
   const b = m.blades[i], foe = m.blades[1-i], ago = performance.now() > s.until, road = b.specialType === 'road' && b.specialTime > 0, rushed = !road && foe.rush > 0 && Math.hypot(b.x-foe.x, b.z-foe.z) < 3.8, move = answer(m, i), act = move?.now, press = act ? move.button : rushed ? 'guard' : '';
   s.bar.style.transform = s.ghost.style.transform = `scaleX(${b.spin/100})`; s.el.classList.toggle('danger', b.spin < 25 && m.state === 'playing');
   if (s.score !== this.score[i]) { s.score = this.score[i]; s.dots.innerHTML = [0, 1].map(n => `<i class="${n < s.score ? 'won' : ''}"></i>`).join(''); }
   if (m.state === 'ready') { if (this.pulls[i] === null) { s.marker.style.left = wave(clock)*98+'%'; s.el.classList.remove('pulled'); } if (ago) write(s.line, 'Stop it in the blue!'); return; }
   const lap = m.lapping(b), special = b.energy >= 100 || lap, on = m.state === 'playing' && ready;
   for (const [act, off, k, words] of [['dash', b.dashCD > 0, 1-b.dashCD/COOLDOWN.dash, b.dashCD > 0 ? b.dashCD.toFixed(1)+' s' : b.counterReady > 0 ? 'Counter!' : move?.out ? 'Escape!' : b.high > 0 && !solid(foe) ? 'Downhill!' : 'Attack'], ['guard', b.guardCD > 0, 1-b.guardCD/COOLDOWN.guard, b.guardCD > 0 ? b.guardCD.toFixed(1)+' s' : 'Block'], ['special', !special, b.energy/100, lap ? 'Dive!' : special ? SPECIAL_NOW[b.cfg.special].ready : Math.floor(b.energy)+'%']]) {
    const el = s.buttons[act]; el.disabled = !on || off; el.style.setProperty('--k', k.toFixed(3)); write(el.querySelector('small'), words);
   }
   s.buttons.special.classList.toggle('ready', special); s.buttons.dash.classList.toggle('counter-ready', b.counterReady > 0 && on); s.buttons.dash.classList.toggle('high', b.high > 0 && b.dashCD <= 0 && !move?.out && !solid(foe) && on); s.buttons.dash.classList.toggle('incoming', press === 'dash' && b.dashCD <= 0 && on); s.buttons.guard.classList.toggle('incoming', press === 'guard' && b.guardCD <= 0 && on);
   if (m.lock) { const button = s.el.querySelector('.seat-clash'), word = clashWord(m.lock, i, m.lockClock); write(button.firstElementChild, word); button.classList.toggle('now', word === 'TAP!'); button.classList.toggle('navy', word !== 'TAP!'); }
   if (ago) write(s.line, m.lock ? 'One tap, as the rings meet!' : act ? move.warn : rushed && b.guard <= 0 ? 'Guard!' : move ? move.warn : road ? stateOf(b).line : m.clashReady ? 'Next hit: clash!' : b.spin < 25 ? 'Low spin!' : special ? 'Special is ready!' : m.time < 6 ? 'Hold the arena to steer' : '');
  });
 }
}
