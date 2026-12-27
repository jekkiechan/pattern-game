// Finds how much detail this device can draw smoothly. No drawing here: frame times in, a step on
// the ladder out. The step is kept on the device, so only the very first fight has to find it.
const SLOT = 1/60, KEY = 'beybattleGraphics';
export const PROBE = 4;   // frames left undrawn to time the screen itself
const box = () => { try { return globalThis.localStorage; } catch { return null; } };

// Resolution first, then scenery, then a whole tier down, where the ladder starts again.
export function ladder(top) {
 const steps = [];
 for (let tier = top; tier >= 0; tier--) {
  const lean = tier < top;
  for (const sharpness of [1, .82, .64]) steps.push({tier, sharpness, lean});
  if (!lean) steps.push({tier, sharpness:.64, lean:true});
 }
 return steps;
}

export class Governor {
 constructor(top, storage=box()) {
  this.top = top; this.steps = ladder(top); this.storage = storage; this.step = this.floor = 0;
  try { const kept = JSON.parse(storage.getItem(KEY)); if (kept?.top === top && this.steps[kept.step]) this.step = kept.step; } catch {}
  this.kept = this.step;
  this.reset();
 }
 get now() { return this.steps[this.step]; }
 reset() { this.slot = SLOT; this.probed = false; this.probe = 0; this.debt = this.time = this.late = 0; this.fastest = 1; }
 // A new fight. After a clean one, try one step sharper; a step that proved too slow is not tried again this visit.
 begin() {
  const clean = this.time > 10 && this.late < this.time*.02 && this.slot < 1/55;
  if (clean) this.keep();
  this.trial = clean && this.step > this.floor; if (this.trial) this.step--;
  this.reset(); return this.trial;
 }
 // Feed the time of every frame played. 'step': the step changed. 'probe': leave the next PROBE frames undrawn.
 frame(raw) {
  if (raw > .25) return '';   // a hidden tab, not a slow frame
  if (this.probe > 0) {
   this.fastest = Math.min(this.fastest, raw); if (--this.probe) return '';
   this.probed = true; this.slot = Math.min(1/30, Math.max(SLOT, this.fastest));
   // Saving battery, a phone or tablet shows 30 pictures a second however little there is to draw. Blurring them would gain nothing.
   if (this.slot > 1/45) { this.debt = 0; return ''; }
   return this.down();
  }
  if (raw < 1/45) this.slot = SLOT;
  const slow = raw > this.slot*1.26; this.time += raw; if (slow) this.late += raw;
  // One missed frame in ten already looks like stutter, so good frames pay back only a little.
  this.debt = Math.min(2, Math.max(0, this.debt+(slow ? raw : -raw*.2)));
  if (this.debt < .8) return '';
  if (!this.probed) { this.probe = PROBE; this.fastest = 1; return 'probe'; }
  return this.down();
 }
 down() {
  this.debt = this.time = this.late = 0; if (this.step >= this.steps.length-1) return '';
  this.step++; if (this.trial) { this.floor = this.step; this.trial = false; }
  this.keep(); return 'step';
 }
 keep() { if (this.kept === this.step) return; this.kept = this.step; try { this.storage?.setItem(KEY, JSON.stringify({top:this.top, step:this.step})); } catch {} }
}
