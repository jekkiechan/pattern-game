// Thumbs, mouse and keys, turned into the one `input` the simulation reads. Everything acts on press: two thumbs are
// down at once, and browsers send no click for the second. Left side runs; the right side blasts, and aims when dragged.
const REACH = 54, AIM = 18, {hypot, min, max} = Math;

export class Controls {
 constructor(field, {live, pause, at, start}) {
  this.live = live; this.at = at; this.keys = {}; this.stick = null; this.aim = null; this.mouse = null; this.tap = this.roll = this.special = false; this.knob = field.querySelector('#stick'); this.fire = field.querySelector('#fire-button');
  const press = (id, what) => { const b = field.querySelector(id); let pressed = false; b.addEventListener('pointerdown', e => { if (e.button || !live()) return; e.preventDefault(); e.stopPropagation(); start(); pressed = true; this[what] = true; b.classList.add('held'); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(k, () => b.classList.remove('held')); b.addEventListener('click', () => { if (pressed) { pressed = false; return; } if (live()) this[what] = true; }); };
  press('#roll-button', 'roll'); press('#special-button', 'special'); this.fire.addEventListener('click', e => { if (!e.detail && live()) this.tap = true; });
  field.addEventListener('pointerdown', e => {
   if (!live() || e.target.closest('#pause-button')) return; e.preventDefault(); start();
   if (e.pointerType === 'mouse') { this.mouse = {x:e.clientX, y:e.clientY, fire:e.button === 0, free:!!e.target.closest('#fire-button'), seen:true}; if (e.button === 0) this.tap = true; if (e.button === 2) this.special = true; return; }
   const onFire = e.target.closest('#fire-button'), left = e.clientX < innerWidth*.46 && !onFire;
   if (left && !this.stick) { const x = max(REACH+10, e.clientX), y = min(innerHeight-REACH-10, e.clientY); this.stick = {id:e.pointerId, x, y, dx:0, dy:0}; this.slide(e); this.knob.classList.add('held'); }
   else if (!this.aim) { this.aim = {id:e.pointerId, x:e.clientX, y:e.clientY, to:null}; this.tap = true; this.fire.classList.add('held'); } else if (!this.stick) this.stick = {id:e.pointerId, x:e.clientX, y:e.clientY, dx:0, dy:0};
  });
  field.addEventListener('pointermove', e => {
   if (e.pointerType === 'mouse') { if (live()) this.mouse = {...this.mouse, x:e.clientX, y:e.clientY, free:this.mouse?.fire && this.mouse.free, seen:true}; return; } if (e.pointerId === this.stick?.id) this.slide(e);
   else if (e.pointerId === this.aim?.id) { const dx = e.clientX-this.aim.x, dy = e.clientY-this.aim.y, d = hypot(dx, dy); if (d > AIM || this.aim.to) { if (d > 8) this.aim.to = [dx/d, dy/d]; if (d > REACH*1.4) { this.aim.x = e.clientX-dx/d*REACH*1.4; this.aim.y = e.clientY-dy/d*REACH*1.4; } } }
  });
  const up = e => { if (e.pointerType === 'mouse') { if (this.mouse && e.button === 0) this.mouse.fire = false; return; } if (e.pointerId === this.stick?.id) { this.stick = null; this.knob.classList.remove('held'); this.knob.removeAttribute('style'); } if (e.pointerId === this.aim?.id) { this.aim = null; this.fire.classList.remove('held'); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); field.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
   if (field.hidden || document.querySelector('dialog[open]')) return; if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (!e.repeat) pause(); return; } if (!live() || e.ctrlKey || e.metaKey || e.altKey) return;
   const button = e.target.closest?.('button'); if ((e.code === 'Space' || e.code === 'Enter') && button) return; if (/^(Arrow|Key[WASDEFJ]$|Space|Shift)/.test(e.code)) e.preventDefault(); start(); this.keys[e.code] = true; if (e.repeat) return; if (e.code === 'Space' || e.code.startsWith('Shift')) this.roll = true; if (e.code === 'KeyE') this.special = true; if (e.code === 'KeyF' || e.code === 'KeyJ') this.tap = true;
  });
  addEventListener('keyup', e => { this.keys[e.code] = false; });
 }
 slide(e) { const s = this.stick, dx = e.clientX-s.x, dy = e.clientY-s.y, d = hypot(dx, dy); if (d > REACH) { s.x = e.clientX-dx/d*REACH; s.y = e.clientY-dy/d*REACH; } s.dx = (e.clientX-s.x)/REACH; s.dy = (e.clientY-s.y)/REACH; this.knob.style.cssText = `left:${s.x}px;top:${s.y}px;--x:${s.dx*REACH*.62}px;--y:${s.dy*REACH*.62}px`; }
 read(i) {
  const k = this.keys, s = this.stick; let x = (k.ArrowRight || k.KeyD ? 1 : 0)-(k.ArrowLeft || k.KeyA ? 1 : 0), z = (k.ArrowDown || k.KeyS ? 1 : 0)-(k.ArrowUp || k.KeyW ? 1 : 0);
  // Full speed comes early: half a thumb's way is enough.
  if (s) { const d = hypot(s.dx, s.dy); if (d > .16) { const v = min(1, (d-.1)/.5); x = s.dx/d*v; z = s.dy/d*v; } } i.x = x; i.z = z; i.aim = null; i.exact = false; i.fire = this.tap || !!this.aim || !!this.mouse?.fire || !!(k.KeyF || k.KeyJ);
  if (this.aim?.to) i.aim = this.aim.to; else if (this.mouse?.seen && !this.aim && !this.stick && !k.KeyF && !k.KeyJ && !(this.mouse.fire && this.mouse.free)) { const [hx, hy] = this.at(), dx = this.mouse.x-hx, dy = (this.mouse.y-hy)*1.19; if (hypot(dx, dy) > 12) { i.aim = [dx, dy]; i.exact = true; } }
  if (this.roll) { i.roll = true; this.roll = false; } if (this.special) { i.special = true; this.special = false; }
 }
 // The simulation has seen the tap.
 taken() { this.tap = false; }
 clear() { this.keys = {}; this.stick = this.aim = null; this.tap = this.roll = this.special = false; if (this.mouse) this.mouse = {...this.mouse, fire:false, seen:false}; this.knob.removeAttribute('style'); document.querySelectorAll('#play-screen .held').forEach(b => b.classList.remove('held')); }
}
