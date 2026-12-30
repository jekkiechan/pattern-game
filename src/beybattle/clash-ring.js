// The rings of a spin clash. A gold ring stands round both blades and a white one closes on it: one tap each, as they
// meet. A tap leaves its ring behind in that player's colour, so the closer one, the winner, is there to see. Drawn over
// the arena in the page itself, so it is the same in the 3D view, the Canvas view, with reduced motion and for two
// players at one screen. It only shows the clash; the rules are BEAT, PERFECT and GOOD in engine.js.
import {BEAT, PERFECT, GOOD} from './engine.js';
// A tap answers the picture the player saw. When a slow frame got in between, that is an older one: this is how much
// older, in game seconds. Never the other way: a tap after the last frame still answers that frame.
const drawn = {at:0, rate:1};
export function frameDrawn(at, rate) { drawn.at = at; drawn.rate = rate; }
export function tapOffset(e) { const off = e ? (e.timeStamp-drawn.at)/1000 : 0; return off < 0 && off > -.2 ? off*drawn.rate : 0; }
const REACH = 1.5, WIDE = 2.4;            // round both blades, in arena units; how much wider the ring starts
export const MARKS = ['miss', 'good', 'perfect'];
// What a tap was worth, in words. A miss says which way it missed.
export const tapWord = ({mark, off}) => ['', 'GOOD', 'PERFECT!'][mark] || (off < 0 ? 'TOO SOON!' : 'TOO LATE!');
// What a player's button says: wait, now, and then how it went. It must never say "tap" while a tap would be too soon.
export function clashWord(lock, i, clock) {
 const mark = lock.marks[i]; if (mark >= 0) return tapWord({mark, off:lock.offs[i]});
 return clock < BEAT-GOOD ? 'WAIT\u2026' : clock <= BEAT+GOOD ? 'TAP!' : 'TOO LATE!';
}
// The size of the closing ring so long before the beat, or after it: at one speed all the way, so that as far off looks as far off.
const size = left => Math.max(.2, 1+WIDE*left/BEAT);

export class ClashRing {
 constructor(root, display) {
  this.root = root; this.display = display;
  root.innerHTML = '<i class="goal"></i><i class="closing"></i><i class="tapped you"></i><i class="tapped foe"></i>'; [this.goal, this.ring, ...this.taps] = root.children;
 }
 // Every frame. True while a tap now would count.
 update(match, seats=[0]) {
  const l = match.lock; this.root.hidden = !l; if (!l) return false;
  const at = (x, z) => this.display.project(x, z, .45), c = at(l.x, l.z), left = BEAT-match.lockClock;
  const r = Math.max(...[[REACH, 0], [0, REACH]].map(([x, z]) => { const p = at(l.x+x, l.z+z); return Math.hypot(p.x-c.x, p.y-c.y); }), 54), fit = Math.min(r, this.display.height*.25, this.display.width*.36);   // the camera comes close: keep the ring on a short screen
  this.root.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`; this.root.style.setProperty('--r', fit.toFixed(1)+'px');
  const show = (ring, scale, on) => { ring.hidden = !on; if (on) ring.style.transform = `translate(-50%,-50%) scale(${scale.toFixed(3)})`; };
  const open = seats.some(i => l.marks[i] < 0), hot = open && Math.abs(left) <= GOOD;
  show(this.ring, size(left), open && left > -GOOD); this.ring.style.opacity = left > 0 ? Math.min(1, 1.6-left/BEAT).toFixed(2) : Math.max(0, 1+left/GOOD*.8).toFixed(2);
  this.ring.classList.toggle('hot', Math.abs(left) <= PERFECT); this.goal.classList.toggle('hot', hot);
  this.taps.forEach((ring, i) => { show(ring, size(-l.offs[i]), l.marks[i] >= 0); ring.classList.toggle('miss', !l.marks[i]); });
  return hot;
 }
 // The gold ring answers a tap.
 tap(mark) { this.goal.dataset.mark = MARKS[mark]; this.goal.classList.remove('hit'); void this.goal.offsetWidth; this.goal.classList.add('hit'); }
}
