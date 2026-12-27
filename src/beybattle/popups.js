// Pooled hit numbers and call-outs that float above the blades.
const LIFE = .85;
export class Popups {
 constructor(parent, display) {
  this.display = display; this.top = 0;   // the scoreboard's lower edge: words stay clear of it
  this.items = Array.from({length:8}, () => { const el = document.createElement('b'); el.className = 'popup'; el.setAttribute('aria-hidden', 'true'); el.hidden = true; parent.append(el); return {el, life:0}; });
 }
 // `dy` moves a word off the damage number it lands with, in screen pixels.
 show(blade, text, tone, dy = 0) {
  const p = this.items.reduce((a, b) => b.life < a.life ? b : a);
  Object.assign(p, {life:LIFE, x:blade.x, z:blade.z, dy, saver:null, counts:false}); p.el.textContent = text; p.el.className = 'popup '+tone; p.el.hidden = false; this.place(p);
  return p;
 }
 // What a shield stopped, under the blade. Bumps close together add up; a scrape of 1 says nothing.
 saved(blade, who, amount) {
  let p = this.items.find(q => q.saver === who && q.life > LIFE-.3);
  const total = amount+(p?.total || 0);
  if (!p) { p = this.show(blade, '', 'word blue', 44); p.saver = who; }
  p.total = total; p.el.textContent = 'SAVED '+Math.round(total); p.el.hidden = total < 2;
 }
 hit(blade, amount, tone) { this.show(blade, '-'+Math.round(amount), tone); }
 word(blade, text, tone, dy) { this.show(blade, text, 'word '+tone, dy); }
 // A running count: the new number takes the old one's place.
 count(blade, text, tone, dy) { const old = this.items.find(p => p.life > 0 && p.counts); if (old) { old.life = 0; old.el.hidden = true; } this.show(blade, text, 'word '+tone, dy).counts = true; }
 place(p) {
  const k = 1-p.life/LIFE, at = this.display.project(p.x, p.z, 1+k*1.1), pop = 1+Math.max(0, .5-k*4);
  p.el.style.transform = `translate(${at.x.toFixed(1)}px,${Math.max(this.top+20, at.y+p.dy).toFixed(1)}px) translate(-50%,-50%) scale(${pop.toFixed(2)})`; p.el.style.opacity = Math.min(1, p.life*4).toFixed(2);
 }
 update(dt) { for (const p of this.items) if (p.life > 0) { p.life -= dt; if (p.life <= 0) p.el.hidden = true; else this.place(p); } }
 clear() { for (const p of this.items) { p.life = 0; p.saver = null; p.el.hidden = true; } }
}
