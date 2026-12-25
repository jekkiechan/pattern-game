// Pooled hit numbers and call-outs that float above the blades.
const LIFE = .85;
export class Popups {
 constructor(parent, display) {
  this.display = display;
  this.items = Array.from({length:8}, () => { const el = document.createElement('b'); el.className = 'popup'; el.setAttribute('aria-hidden', 'true'); el.hidden = true; parent.append(el); return {el, life:0}; });
 }
 show(blade, text, tone) {
  const p = this.items.reduce((a, b) => b.life < a.life ? b : a);
  Object.assign(p, {life:LIFE, x:blade.x, z:blade.z}); p.el.textContent = text; p.el.className = 'popup '+tone; p.el.hidden = false; this.place(p);
 }
 hit(blade, amount, tone) { this.show(blade, '-'+Math.round(amount), tone); }
 word(blade, text, tone) { this.show(blade, text, 'word '+tone); }
 place(p) {
  const k = 1-p.life/LIFE, at = this.display.project(p.x, p.z, 1+k*1.1), pop = 1+Math.max(0, .5-k*4);
  p.el.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px) translate(-50%,-50%) scale(${pop.toFixed(2)})`; p.el.style.opacity = Math.min(1, p.life*4).toFixed(2);
 }
 update(dt) { for (const p of this.items) if (p.life > 0) { p.life -= dt; if (p.life <= 0) p.el.hidden = true; else this.place(p); } }
 clear() { for (const p of this.items) { p.life = 0; p.el.hidden = true; } }
}
