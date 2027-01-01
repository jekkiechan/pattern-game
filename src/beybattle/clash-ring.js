// The rings of a spin clash. A gold ring stands where the blades grind and a white one closes on it: one tap each, as they
// meet. A tap leaves its ring behind in that player's colour, so the closer one, the winner, is there to see. Both rings
// are whole on the screen from the first moment (`room`): a ring that starts off its edge is a ring nobody saw. Drawn over
// the arena in the page itself, so it is the same in the 3D view, the Canvas view, with reduced motion and for two
// players at one screen. It only shows the clash; the rules are BEAT, PERFECT and GOOD in engine.js.
import {BEAT, PERFECT, GOOD} from './engine.js';
// A tap answers the picture the player saw. When a slow frame got in between, that is an older one: this is how much
// older, in game seconds. Never the other way: a tap after the last frame still answers that frame.
const drawn = {at:0, rate:1};
export function frameDrawn(at, rate) { drawn.at = at; drawn.rate = rate; }
export function tapOffset(e) { const off = e ? (e.timeStamp-drawn.at)/1000 : 0; return off < 0 && off > -.2 ? off*drawn.rate : 0; }
const WIDE = 1.2, EDGE = 12, MOST = 150;  // how much wider the ring starts; room for its own line; the gold ring's largest radius, in pixels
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

// May the taps be shown yet? Not while a player at this screen still has theirs to make.
export const told = (match, seats=[0]) => seats.every(i => match.lock.marks[i] >= 0) || match.lockClock > BEAT+GOOD;

export class ClashRing {
 constructor(root, display) {
  this.root = root; this.display = display; this.room = null;
  root.innerHTML = '<i class="zone"></i><i class="goal"></i><i class="closing"></i><i class="tapped you"></i><i class="tapped foe"></i>'; [this.zone, this.goal, this.ring, ...this.taps] = root.children;
  // The gold line is as thick as a perfect tap is long, and the glow round it is every tap that counts.
  root.style.setProperty('--perfect', WIDE*PERFECT/BEAT); root.style.setProperty('--good', WIDE*GOOD/BEAT);
 }
 // Every frame. True while a tap now would count.
 update(match, seats=[0]) {
  const l = match.lock; if (this.root.hidden === !!l) this.root.hidden = !l; if (!l) return false;
  const {left:x0, top:y0, right:x1, bottom:y1} = this.room ?? {left:0, top:0, right:this.display.width, bottom:this.display.height};
  const r = Math.min(MOST, Math.max(30, (Math.min(x1-x0, y1-y0)/2-EDGE)/(1+WIDE))), out = r*(1+WIDE)+EDGE, c = this.display.project(l.x, l.z, .45), left = BEAT-match.lockClock;
  const keep = (v, from, to) => to-from < out*2 ? (from+to)/2 : Math.max(from+out, Math.min(to-out, v));
  this.root.style.transform = `translate(${keep(c.x, x0, x1).toFixed(1)}px,${keep(c.y, y0, y1).toFixed(1)}px)`; if (this.r !== r) { this.r = r; this.root.style.setProperty('--r', r.toFixed(1)+'px'); }   // five rings are drawn again for it
  const show = (ring, scale, on) => { if (ring.hidden === on) ring.hidden = !on; if (on) ring.style.transform = `translate(-50%,-50%) scale(${scale.toFixed(3)})`; };
  const open = seats.some(i => l.marks[i] < 0), hot = open && Math.abs(left) <= GOOD;
  show(this.ring, size(left), open && left > -GOOD);
  this.ring.classList.toggle('hot', Math.abs(left) <= PERFECT); this.zone.classList.toggle('hot', hot);
  // The other tap shows once yours is made or too late: until then there is one ring to watch.
  this.taps.forEach((ring, i) => { show(ring, size(-l.offs[i]), l.marks[i] >= 0 && told(match, seats)); ring.classList.toggle('miss', !l.marks[i]); });
  return hot;
 }
 // The gold ring answers a tap.
 tap(mark) { this.goal.dataset.mark = MARKS[mark]; this.goal.classList.remove('hit'); void this.goal.offsetWidth; this.goal.classList.add('hit'); }
}
