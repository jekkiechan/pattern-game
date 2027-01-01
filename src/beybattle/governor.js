// Finds how much detail this device can draw smoothly. No drawing here: frame times in, a step on
// the ladder out. The step is kept on the device, so only the very first fight has to find it.
const SLOT = 1/60, KEY = 'beybattleGraphics', WEEK = 6048e5, SAVER = 1/45;   // a slot longer than SAVER: the screen itself is saving battery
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

// A lower tier has other shaders, lights and scenery: changing to it freezes the picture for a good second, so a fight never does.
// Until the next one starts it stays in its own tier and only gets softer, by at least as much as the lower tier would save.
export const soften = ({tier, sharpness}, drawn) => sharpness*.5**Math.max(0, drawn-tier);

export class Governor {
 constructor(top, storage=box()) {
  this.top = top; this.steps = ladder(top); this.storage = storage; this.step = this.floor = 0;
  try { const kept = JSON.parse(storage.getItem(KEY)); if (kept?.top === top && this.steps[kept.step]) { this.step = kept.step; if (this.steps[kept.floor] && Date.now()-kept.at < WEEK) this.floor = kept.floor; } } catch {}
  this.kept = this.step;
  this.reset();
 }
 get now() { return this.steps[this.step]; }
 reset() { this.slot = SLOT; this.probed = false; this.calm(); }
 calm() { this.probe = 0; this.debt = this.time = this.late = 0; this.fastest = 1; }
 // A new fight. After a clean one, try one step sharper; a step that proved too slow is not tried again for a week, on this or any later visit.
 // A screen found to be saving battery most likely still is: it is timed again only every fourth fight, or after one quick frame.
 begin() {
  const clean = this.time > 10 && this.late < this.time*.02 && this.slot < 1/55;
  if (clean) this.keep();
  this.trial = clean && this.step > this.floor; if (this.trial) this.step--;
  if (this.slot > SAVER && ++this.saved%4) this.calm(); else { this.saved = 0; this.reset(); } return this.trial;
 }
 // Feed the time of every frame played. 'step': the step changed. 'probe': leave the next PROBE frames undrawn.
 frame(raw) {
  if (raw > .25) return '';   // a hidden tab, not a slow frame
  if (this.probe > 0) {
   this.fastest = Math.min(this.fastest, raw); if (--this.probe) return '';
   this.probed = true; this.slot = Math.min(1/30, Math.max(SLOT, this.fastest));
   // Saving battery, a phone or tablet shows 30 pictures a second however little there is to draw. Blurring them would gain nothing.
   if (this.slot > SAVER) { this.debt = 0; return ''; }
   return this.down();
  }
  if (raw < SAVER) { if (this.slot > SAVER) this.probed = false; this.slot = SLOT; }
  const slow = raw > this.slot*1.26; this.time += raw; if (slow) this.late += raw;
  // One missed frame in ten already looks like stutter, so good frames pay back only a little.
  this.debt = Math.min(2, Math.max(0, this.debt+(slow ? raw : -raw*.2)));
  if (this.debt < .8) return '';
  if (!this.probed) { this.probe = PROBE; this.fastest = 1; return 'probe'; }
  return this.down();
 }
 down() {
  this.debt = this.time = this.late = 0; if (this.step >= this.steps.length-1) return '';
  this.step++; const failed = this.trial; if (failed) { this.floor = this.step; this.trial = false; }
  this.keep(failed); return 'step';
 }
 keep(failed) { if (this.kept === this.step && !failed) return; this.kept = this.step; try { this.storage?.setItem(KEY, JSON.stringify({top:this.top, step:this.step, ...this.floor && {floor:this.floor, at:Date.now()}})); } catch {} }
}
