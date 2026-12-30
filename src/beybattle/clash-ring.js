// The rings of a spin clash. A gold ring stands round both blades and three more close on it, one a beat: tap as they
// meet. Drawn over the arena in the page itself, so it is the same in the 3D view, the Canvas view, with reduced motion
// and for two players at one screen. It only shows the clash; the rules are BEATS, PERFECT and GOOD in engine.js.
import {BEATS, PERFECT, GOOD} from './engine.js';
// A tap answers the picture the player saw. When a slow frame got in between, that is an older one: this is how much
// older, in game seconds. Never the other way: a tap after the last frame still answers that frame.
const drawn = {at:0, rate:1};
export function frameDrawn(at, rate) { drawn.at = at; drawn.rate = rate; }
export function tapOffset(e) { const off = e ? (e.timeStamp-drawn.at)/1000 : 0; return off < 0 && off > -.2 ? off*drawn.rate : 0; }
const REACH = 1.5, WIDE = 2.4;            // round both blades, in arena units; how much wider a ring starts
export const MARKS = ['miss', 'good', 'perfect'];
// What a tap was worth, in words. A miss says which way it missed.
export const tapWord = ({mark, early}) => ['', 'GOOD', 'PERFECT!'][mark] || (early ? 'TOO SOON!' : 'TOO LATE!');

export class ClashRing {
 constructor(root, display) {
  this.root = root; this.display = display;
  root.innerHTML = `<i class="goal"></i>${BEATS.map(() => '<i class="closing"></i>').join('')}`; [this.goal, ...this.rings] = root.children;
 }
 // Every frame. True while a tap now would count.
 update(match, seats=[0]) {
  const l = match.lock; this.root.hidden = !l; if (!l) return false;
  const at = (x, z) => this.display.project(x, z, .45), c = at(l.x, l.z), clock = match.lockClock;
  const r = Math.max(...[[REACH, 0], [0, REACH]].map(([x, z]) => { const p = at(l.x+x, l.z+z); return Math.hypot(p.x-c.x, p.y-c.y); }), 54), fit = Math.min(r, this.display.height*.25, this.display.width*.36);   // the camera comes close: keep the ring on a short screen
  this.root.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`; this.root.style.setProperty('--r', fit.toFixed(1)+'px');
  let hot = false;
  this.rings.forEach((ring, n) => {
   // The first ring takes as long as the first beat, each of the others starts when the one before it has met the gold.
   const from = n ? BEATS[n-1] : 0, left = BEATS[n]-clock, open = seats.some(i => l.marks[i][n] < 0), on = clock >= from && left > -GOOD && open;
   ring.hidden = !on; if (!on) return;
   const k = Math.max(0, left/(BEATS[n]-from)), near = Math.abs(left) <= PERFECT; hot ||= Math.abs(left) <= GOOD;
   ring.style.transform = `translate(-50%,-50%) scale(${(left > 0 ? 1+WIDE*k : 1+left).toFixed(3)})`; ring.style.opacity = left > 0 ? Math.min(1, 1.5-k).toFixed(2) : Math.max(0, 1+left/GOOD*.8).toFixed(2);
   ring.classList.toggle('hot', near);
  });
  this.goal.classList.toggle('hot', hot); return hot;
 }
 // The gold ring answers a tap.
 tap(mark) { this.goal.dataset.mark = MARKS[mark]; this.goal.classList.remove('hit'); void this.goal.offsetWidth; this.goal.classList.add('hit'); }
}
// The three beats of each side: open, missed, good or perfect.
export function beatPips(el, marks, clock) {
 marks = marks.map((m, n) => m < 0 && clock > BEATS[n]+GOOD ? 0 : m);   // a beat nobody tapped for is missed too
 const key = marks.join(); if (el.dataset.marks === key) return; el.dataset.marks = key;
 el.innerHTML = marks.map(m => `<i class="${m < 0 ? '' : MARKS[m]}"></i>`).join('');
}
