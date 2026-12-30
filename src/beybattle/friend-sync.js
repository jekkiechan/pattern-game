// Two devices, one battle. Both run the whole simulation and only trade what each player pressed.
// Nobody waits for the network: a turn whose news from the friend is still on its way is played with
// a guess (they keep steering as they were, and press nothing). When the news says otherwise, the
// battle goes back to that turn and plays it again, all within one frame. So your own blade answers
// at once, a late packet stops nobody, and both devices still end up with the same battle.
// No DOM and no network here: `packet()` goes out, `receive()` takes in, any order, any losses.
import {Match, STEP} from './engine.js';
import {ROSTER, ARENAS} from './roster.js';

export const TURN = 4;                        // simulation steps in a turn: 30 turns a second
export const TURN_MS = TURN*STEP*1000;
export const MIN_DELAY = 1, MAX_DELAY = 5;
export const AHEAD = 10;                      // turns to play on guesses before stopping to wait: a third of a second
const RULES = 4;                              // of this file. Two devices with different numbers must not play each other
// News that may be shown while it still rests on a guess, because it only sparks and clinks. The rest has words,
// camera shots or a score in it and waits until it is certain, a few hundredths of a second.
const QUICK = new Set(['launch', 'dash', 'guard', 'clash', 'wall', 'rail', 'lock-tap', 'beat', 'finalspin']);
const SAME = 14;                              // the same hit, played again, may land this many steps earlier or later
const KINDS = ['', 'dash', 'guard', 'special'];
const CHECK = 30;                             // compare the two battles once a second
const FAR = 2000, TAPS = 4, PRESSES = 4;      // limits on what the other device may send
const whole = v => Number.isFinite(v) ? Math.max(-FAR, Math.min(FAR, Math.round(v))) : 0;
const spot = p => p ? [whole(p.x*100), whole(p.z*100)] : 0;
const open = a => Array.isArray(a) ? {x:whole(a[0])/100, z:whole(a[1])/100} : null;

// A turn's input as sent: 0 for nothing, else [steer, presses, taps]. A tap in a clash is its moment on the clash's own
// clock, in simulation steps: it counts from when the finger came down, not from when the news arrives.
export function encode({steer=null, presses=[], taps=[]}) {
 if (!steer && !presses.length && !taps.length) return 0;
 return [spot(steer), presses.slice(0, PRESSES).map(({kind, at}) => [KINDS.indexOf(kind), spot(at)]), taps.slice(0, TAPS).map(at => whole(at/STEP))];
}
// Whatever arrives becomes a legal input. Your own presses take the same road, so both sides read the same numbers.
export function decode(raw) {
 if (!Array.isArray(raw)) return {steer:null, presses:[], taps:[]};
 const presses = (Array.isArray(raw[1]) ? raw[1] : []).slice(0, PRESSES).filter(p => Array.isArray(p) && KINDS[p[0]]).map(p => ({kind:KINDS[p[0]], at:open(p[1])}));
 return {steer:open(raw[0]), presses, taps:(Array.isArray(raw[2]) ? raw[2] : []).slice(0, TAPS).map(n => whole(n)*STEP)};
}
// Everything that decides how a battle goes on, as one number.
export function digest(match) {
 const values = [match.time, match.radius, match.lockCD, match.contact, match.lock?.t ?? -1, ...(match.lock ? [...match.lock.marks, ...match.lock.offs] : [])];
 for (const b of match.blades) values.push(b.x, b.z, b.vx, b.vz, b.spin, b.energy, b.burst, b.high, +b.downhill, b.dashCD, b.guardCD, b.guard, b.rush, b.recoil, b.thrown, b.specialTime, b.counterReady, b.count, b.beat, b.turn, b.wind, +b.diving, +b.caught, ...b.tiles.map(o => o.x+o.z*31), ...b.rocks.map(o => o.t));
 const bits = new Uint32Array(Float64Array.from(values).buffer); let h = 2166136261;
 for (const word of bits) h = Math.imul(h^word, 16777619)>>>0;
 return h;
}
// Every blade and arena, and a few whole battles, boiled down to one number. Two devices with the same number have the
// same rules and the same arithmetic. An old copy of the game, kept for offline play, does not.
export function fingerprint() {
 let h = TURN+RULES*100; for (const c of JSON.stringify([ROSTER, ARENAS])) h = Math.imul(h^c.charCodeAt(0), 16777619)>>>0;
 ARENAS.forEach((arena, i) => {
  const m = new Match(i*5, ROSTER.length-1-i, {seed:7+i*31, arena:arena.id, bots:true}); m.launch(.3+i*.1, .9-i*.1);
  while (m.state === 'playing') m.step(STEP);
  h = Math.imul(h^digest(m), 16777619)>>>0;
 });
 return h.toString(36);
}
// How many turns after a press it counts, for a measured round trip in milliseconds. One turn, a thirtieth of a second,
// is too little to feel and saves most corrections between two homes. A longer way is worth a turn or two more.
export const delayFor = trip => Math.max(MIN_DELAY, Math.min(3, Math.round(trip/90)));
const alike = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

export class Sync {
 // me: which blade is mine, 0 for the host and 1 for the guest.
 constructor(match, me, delay) {
  this.match = match; this.me = me; this.delay = delay;
  this.turn = 0; this.sub = 0; this.fed = false;   // fed: this turn's presses are already in the battle
  this.inputs = [[], []];                     // raw, by turn, per blade
  for (const list of this.inputs) for (let t = 0; t < delay; t++) list[t] = 0;
  this.got = delay;                           // I hold every input of theirs before this turn
  this.acked = delay;                         // they hold every input of mine before this one
  this.sure = 0;                              // every turn before this one was played with what they really pressed
  this.used = new Map(); this.past = new Map();   // for the turns after it: what I took theirs to be, and the battle before it
  this.steer = null; this.presses = []; this.taps = [];
  this.log = []; this.ghosts = [];            // events by step; ghosts were shown, then played again
  this.nudge = [{x:0, z:0}, {x:0, z:0}];      // how far each blade is still drawn from where a correction put it
  this.digests = new Map(); this.told = null; this.split = false;
  this.theirTurn = 0; this.lead = 0; this.theirLead = null; this.starved = false; this.rewinds = 0;
 }
 get mine() { return this.inputs[this.me]; }
 get theirs() { return this.inputs[1-this.me]; }
 press(kind, at=null) { if (this.presses.length < PRESSES) this.presses.push({kind, at}); }
 tap(off=0) { if (this.match.lock && this.taps.length < TAPS) this.taps.push(this.match.lockClock+off); }   // off: see tapOffset() in clash-ring.js
 // One simulation step, or false when there is nothing to do but wait for the friend.
 step() {
  this.settle(); if (this.match.state !== 'playing') return false;
  const went = (this.fed || this.turn-this.got < AHEAD) && this.advance();
  this.starved = !went; return went;
 }
 advance() {
  const m = this.match, guess = this.turn >= this.got; if (m.state !== 'playing') return false;
  if (!this.fed) {
   this.past.set(this.turn, m.save());
   // Playing a turn again does not press anything again.
   if (this.mine.length === this.turn+this.delay) { this.mine.push(encode(this)); this.presses = []; this.taps = []; }
   this.used.set(this.turn, guess ? this.guess() : this.theirs[this.turn]); this.feed(); this.fed = true; this.record();
  }
  m.step(STEP);
  // Nobody wins on a guess: take the last step back and wait until it is certain.
  if (guess && m.state === 'over') { m.load(this.past.get(this.turn)); this.feed(); for (let n = 0; n < this.sub; n++) m.step(STEP); m.events.length = 0; return false; }
  this.record(); if (++this.sub === TURN) { this.sub = 0; this.turn++; this.fed = false; }
  return true;
 }
 guess() { const last = this.theirs[this.got-1]; return Array.isArray(last) && last[0] ? [last[0], [], []] : 0; }
 feed() { for (const i of [0, 1]) this.play(i, decode(i === this.me ? this.mine[this.turn] : this.used.get(this.turn))); }
 play(i, {steer, presses, taps}) {
  const m = this.match; m.blades[i].steer = steer;
  for (const {kind, at} of presses) m[kind](i, at);
  for (const at of taps) m.tap(i, at);
 }
 // Compare what I guessed with what has arrived since.
 settle() {
  while (this.sure < this.got && this.sure < this.turn+this.fed) {
   const t = this.sure; if (t%CHECK === 0) this.note(t, digest(this.past.get(t)));
   if (!alike(this.used.get(t), this.theirs[t])) this.rewind(t);
   this.past.delete(t); this.used.delete(t); this.sure = t+1;
  }
 }
 // Back to the start of turn t, and forward again to where we were.
 rewind(t) {
  const {turn, sub, match:m} = this, seen = m.blades.map(b => ({x:b.x, z:b.z})), from = t*TURN; this.rewinds++;
  m.load(this.past.get(t)); this.turn = t; this.sub = 0; this.fed = false;
  this.ghosts.push(...this.log.filter(l => l.n >= from && l.shown)); this.log = this.log.filter(l => l.n < from);
  while ((this.turn < turn || this.turn === turn && this.sub < sub) && this.advance());
  // Blades glide to their corrected place instead of jumping there.
  m.blades.forEach((b, i) => { const n = this.nudge[i]; n.x += seen[i].x-b.x; n.z += seen[i].z-b.z; });
 }
 relax(dt) { for (const n of this.nudge) { const k = 1/(1+dt*14); n.x *= k; n.z *= k; } }
 // --- events. Each is shown once, however often its turn is played.
 record() {
  const n = this.turn*TURN+this.sub;
  for (const e of this.match.events.splice(0)) {
   const at = this.ghosts.findIndex(g => g.e.type === e.type && g.e.i === e.i && Math.abs(g.n-n) <= SAME);
   if (at >= 0) this.ghosts.splice(at, 1); this.log.push({n, e, shown:at >= 0});
  }
 }
 news() {
  this.settle(); const certain = this.got*TURN, out = [];
  for (const l of this.log) if (!l.shown && (l.n < certain || QUICK.has(l.e.type))) { l.shown = true; out.push(l.e); }
  this.log = this.log.filter(l => !l.shown || l.n >= certain); this.ghosts = this.ghosts.filter(g => g.n >= this.sure*TURN-SAME*2); return out;
 }
 note(turn, h) { this.told = [turn, h]; this.digests.set(turn, h); this.digests.delete(turn-CHECK*8); this.compare(); }
 compare() { const [turn, h] = this.heard || []; if (this.digests.has(turn) && this.digests.get(turn) !== h) this.split = true; }
 // Every turn they have not confirmed yet, so a lost packet costs nothing once the next one lands.
 packet() { return [this.got, this.turn+this.sub/TURN, this.acked, this.mine.slice(this.acked, this.acked+90), this.told, Math.round(this.lead*100)/100]; }
 // `late` is how old the packet is, in milliseconds.
 receive(packet, late=0) {
  if (!Array.isArray(packet) || !Array.isArray(packet[3])) return false;
  const [got, turn, from, inputs, told, theirs] = packet;
  if (![got, turn, from].every(n => Number.isFinite(n) && n >= 0) || !Number.isInteger(from) || !Number.isInteger(got)) return false;
  if (got > this.acked && got <= this.mine.length) this.acked = got;
  if (from <= this.got && inputs.length <= 90) inputs.forEach((raw, k) => { const t = from+k; if (t === this.got) { this.theirs[t] = raw; this.got++; } });
  if (turn >= this.theirTurn) {
   this.theirTurn = turn; const lead = this.turn+this.sub/TURN-(turn+late/TURN_MS); this.lead += (lead-this.lead)*.1; if (Number.isFinite(theirs)) this.theirLead = Math.max(-90, Math.min(90, theirs));
  }
  if (Array.isArray(told)) { this.heard = told; this.compare(); }
  return true;
 }
 // Do they still lack something I pressed?
 get owes() { return this.acked < this.mine.length; }
 // The device that runs ahead eases off a little and the other one hurries a little, so both play the same moment.
 // Each side's own reading leans the same way when the line is slow, so only the difference between the two counts.
 get pace() {
  const ahead = this.theirLead === null ? this.lead : (this.lead-this.theirLead)/2;
  return ahead > .3 ? Math.max(.85, 1-(ahead-.3)*.08) : ahead < -.3 ? Math.min(1.05, 1-(ahead+.3)*.04) : 1;
 }
}
