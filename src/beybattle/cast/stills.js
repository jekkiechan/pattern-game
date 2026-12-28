// Talking pictures. A mood is painted once and kept; after that only small patches change: the lids, the mouth and the scarf's tails.
import {brush, move} from './brush.js';
import {sheet} from './pen.js';
import {CAST, moodOf, portrait, pose} from './rig.js';
export const W = 660, H = 880, K = W/900; const MAX = 12, kept = new Map(), queue = [];
export const drawn = id => !!CAST[id];
// Until every line of the story carries a mood of its own, the words give it away.
const HINTS = [['worried', /sink|stopped\. my|fizzle|went out|scared|careful|afraid|losing|stay away|one way/i], ['sad', /i lost|alone|sorry|resting|probably|threw my|so sad|quit/i], ['surprised', /\?!|YOU'?RE|WAKE THE|what's that|who.s that|your face|LOOK AT/], ['determined', /ready\?|match!|duel|winner|launch|go, go|one!$|show me|halt|shall we|battle/i], ['happy', /ha!|ha\b|fun|yes|wind!|great|lovely|soup|thank|together|hello|supper|!$/i]];
export const moodFor = (line, said=line.text) => line.mood || (line.speaker === 'echo' ? 'calm' : HINTS.find(([, r]) => r.test(said))?.[0] || 'calm');
const canvas = (w, h) => Object.assign(document.createElement('canvas'), {width:w, height:h});
function paint(id, mood, more, box=[0, 0, W, H], bare=true) { const c = canvas(box[2], box[3]), x = c.getContext('2d'); x.translate(-box[0], -box[1]); x.scale(K, K); brush(x, portrait(id, mood, {more, bare})); return c; }
// Where a part of the head lands on the picture, once the head and body have leant over.
function spot(look, m, [x0, y0, x1, y1]) {
 const x = spot.x ||= canvas(1, 1).getContext('2d'), T = pose(look, m); x.setTransform(K, 0, 0, K, 0, 0); if (look.fit) move(x, `translate(${look.fit[1]} ${look.fit[2]}) scale(${look.fit[0]})`); move(x, T.all); move(x, T.head); const t = x.getTransform(), P = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([a, b]) => [t.a*a+t.c*b+t.e, t.b*a+t.d*b+t.f]), a = P.map(p => p[0]), b = P.map(p => p[1]), l = Math.max(0, Math.floor(Math.min(...a))), u = Math.max(0, Math.floor(Math.min(...b)));
 return [l, u, Math.min(W, Math.ceil(Math.max(...a)))-l, Math.min(H, Math.ceil(Math.max(...b)))-u];
}
// One mood of one person: the picture, and then (`part` 1 to 3) shut eyes and two open mouths, each a patch of the same picture.
export function still(id, mood='calm') {
 const key = id+mood; let s = kept.get(key); if (s) { kept.delete(key); kept.set(key, s); return s; }
 const look = CAST[id].LOOK, m = moodOf(id, mood), {near:n, far:f} = look.geo, q = look.geo.mouth, talk = q ? [q.x-78, q.y-44, q.x+78, q.y+62] : [270, 486, 670, 680], t0 = performance.now(); s = {id, mood, look, m, body:paint(id, mood), eyes:spot(look, m, [n.x-n.w, n.y-n.h*1.35, f.x+f.w, f.y+f.h]), lips:spot(look, m, talk), ms:0}; s.ms = performance.now()-t0;
 kept.set(key, s); if (kept.size > MAX) kept.delete(kept.keys().next().value); return s;
}
const extra = s => { if (!s.shut) s.shut = paint(s.id, s.mood, {open:.05}, s.eyes); else if (!s.talk) s.talk = [paint(s.id, s.mood, {mouth:'talk', talk:.35}, s.lips)]; else if (s.talk.length < 2) s.talk.push(paint(s.id, s.mood, {mouth:'talk', talk:.85}, s.lips)); else return false; return true; };
// Lines to come, painted one at a time while somebody is talking and nothing is moving.
export function prepare(list) { for (const [id, mood] of list) if (drawn(id) && !kept.has(id+mood) && !queue.some(q => q[0]+q[1] === id+mood)) queue.push([id, mood]); if (queue.length > 6) queue.splice(0, queue.length-6); }
export const prepared = () => kept;

// The one living picture on the page: a canvas that moves from speaker to speaker.
export class Likeness {
 constructor() { this.el = canvas(W, H); this.el.className = 'likeness'; this.x = this.el.getContext('2d'); }
 // `calm` is reduced motion: the picture changes, and nothing in it moves. `slow` is the weakest devices: the scarf keeps still.
 show(host, id, mood, {calm=false, slow=false, words=0, wind=.35}={}) {
  const s = still(id, mood), fresh = this.s?.id !== id; Object.assign(this, {s, calm, slow, wind, words, blink:1.2+Math.random()*1.6, was:'', beat:0, rest:.25}); if (fresh) this.t = Math.random()*4; host.classList.add('drawn'); host.append(this.el); this.whole();
 }
 tails() { const {s, x} = this, who = CAST[s.id]; if (!who.tail) return; const P = sheet('t'), d = who.tail(P, s.look, s.look.pose === 'still' ? 0 : this.t*2.4, this.wind); x.save(); x.scale(K, K); move(x, pose(s.look, s.m).all+` rotate(${(-26*(1-Math.min(1, this.wind))).toFixed(1)} 345 720)`); brush(x, `<svg>${P.defs()}${d}</svg>`); x.restore(); }
 whole() { const {x, s} = this; x.clearRect(0, 0, W, H); this.tails(); x.drawImage(s.body, 0, 0); this.was = ''; }
 patch(img, [l, t, w, h]) { this.x.clearRect(l, t, w, h); this.x.drawImage(img, l, t); }
 // `ahead`: nobody is on screen yet, but a talk is about to start.
 update(dt, ahead=false) {
  if (!this.s || !this.el.isConnected) { if (ahead && queue.length && (this.rest = (this.rest || 0)-dt) < 0) { this.rest = .12; still(...queue.shift()); } return; } this.t = (this.t || 0)+dt; const {s, x} = this;
  if ((this.rest -= dt) < 0) { this.rest = .09; if (!this.calm && extra(s)) return; if (queue.length) return void still(...queue.shift()); } if (this.calm) return;
  // The scarf blows a dozen times a second: only its corner of the picture is painted again.
  if (CAST[s.id].tail && !this.slow && s.look.pose !== 'still' && (this.beat -= dt) < 0) { this.beat = 1/12; const r = [0, Math.round(560*K), Math.round(400*K), Math.round(420*K)]; x.save(); x.beginPath(); x.rect(...r); x.clip(); x.clearRect(...r); this.tails(); x.drawImage(s.body, ...r, ...r); x.restore(); this.was = ''; }
  // Lids and lips.
  this.blink -= dt; if (this.blink < -.12) this.blink = 2.2+Math.random()*2.6; this.words = Math.max(0, this.words-dt); const shut = this.blink < 0 && s.shut && s.look.pose !== 'still', q = this.words > 0 && s.talk?.length > 1 ? Math.sin(this.t*11)*Math.sin(this.t*4.3+1) : 0, lips = Math.abs(q) < .12 ? 0 : Math.abs(q) < .5 ? 1 : 2, now = (shut ? 'x' : 'o')+lips;
  if (now !== this.was) { this.was = now; if (s.lips) lips ? this.patch(s.talk[lips-1], s.lips) : (x.clearRect(...s.lips), x.drawImage(s.body, ...s.lips, ...s.lips)); shut ? this.patch(s.shut, s.eyes) : (x.clearRect(...s.eyes), x.drawImage(s.body, ...s.eyes, ...s.eyes)); }
 }
}
