// Two devices, one battle. Both run the whole simulation and only trade what each player
// pressed. A press is stamped a few turns ahead, so it reaches the other device before either
// of them plays that turn. Both then hold the same battle, and neither player gets a head start.
// No DOM and no network here: `packet()` goes out, `receive()` takes in, any order, any losses.
import {Match, STEP} from './engine.js';
import {ROSTER, ARENAS} from './roster.js';

export const TURN = 4;                        // simulation steps in a turn: 30 turns a second
export const TURN_MS = TURN*STEP*1000;
export const MIN_DELAY = 2, MAX_DELAY = 16;
const KINDS = ['', 'dash', 'guard', 'special'];
const CHECK = 30;                             // compare the two battles once a second
const FAR = 2000, TAPS = 4, PRESSES = 4;      // limits on what the other device may send
const whole = v => Number.isFinite(v) ? Math.max(-FAR, Math.min(FAR, Math.round(v))) : 0;
const spot = p => p ? [whole(p.x*100), whole(p.z*100)] : 0;
const open = a => Array.isArray(a) ? {x:whole(a[0])/100, z:whole(a[1])/100} : null;

// A turn's input as sent: 0 for nothing, else [steer, presses, taps].
export function encode({steer=null, presses=[], taps=0}) {
 if (!steer && !presses.length && !taps) return 0;
 return [spot(steer), presses.slice(0, PRESSES).map(({kind, at}) => [KINDS.indexOf(kind), spot(at)]), Math.min(TAPS, taps)];
}
// Whatever arrives becomes a legal input. Your own presses take the same road, so both sides read the same numbers.
export function decode(raw) {
 if (!Array.isArray(raw)) return {steer:null, presses:[], taps:0};
 const presses = (Array.isArray(raw[1]) ? raw[1] : []).slice(0, PRESSES).filter(p => Array.isArray(p) && KINDS[p[0]]).map(p => ({kind:KINDS[p[0]], at:open(p[1])}));
 return {steer:open(raw[0]), presses, taps:Math.max(0, Math.min(TAPS, whole(raw[2])))};
}
// Everything that decides how a battle goes on, as one number.
export function digest(match) {
 const values = [match.time, match.radius, match.lockCD, match.contact, match.lock?.t ?? -1, ...(match.lock?.push ?? [])];
 for (const b of match.blades) values.push(b.x, b.z, b.vx, b.vz, b.spin, b.energy, b.burst, b.dashCD, b.guardCD, b.guard, b.rush, b.recoil, b.thrown, b.specialTime, b.counterReady, b.count, b.beat, b.turn, b.wind, +b.diving, +b.caught, ...b.tiles.map(o => o.x+o.z*31), ...b.rocks.map(o => o.t));
 const bits = new Uint32Array(Float64Array.from(values).buffer); let h = 2166136261;
 for (const word of bits) h = Math.imul(h^word, 16777619)>>>0;
 return h;
}
// Every blade and arena, and a few whole battles, boiled down to one number. Two devices with the same number have the
// same rules and the same arithmetic. An old copy of the game, kept for offline play, does not.
export function fingerprint() {
 let h = TURN; for (const c of JSON.stringify([ROSTER, ARENAS])) h = Math.imul(h^c.charCodeAt(0), 16777619)>>>0;
 ARENAS.forEach((arena, i) => {
  const m = new Match(i*5, ROSTER.length-1-i, {seed:7+i*31, arena:arena.id, bots:true}); m.launch(.3+i*.1, .9-i*.1);
  while (m.state === 'playing') m.step(STEP);
  h = Math.imul(h^digest(m), 16777619)>>>0;
 });
 return h.toString(36);
}
// How many turns ahead to stamp, for a measured round trip in milliseconds.
export const delayFor = trip => Math.max(MIN_DELAY, Math.min(MAX_DELAY, Math.ceil((trip/2+12)/TURN_MS)+1));

export class Lockstep {
 // me: which blade is mine, 0 for the host and 1 for the guest.
 constructor(match, me, delay) {
  this.match = match; this.me = me; this.delay = delay;
  this.turn = 0; this.sub = 0;
  this.inputs = [[], []];                     // raw, by turn, per blade
  for (const list of this.inputs) for (let t = 0; t < delay; t++) list[t] = 0;
  this.got = delay;                           // I hold every input of theirs before this turn
  this.acked = delay;                         // they hold every input of mine before this one
  this.steer = null; this.presses = []; this.taps = 0;
  this.digests = new Map(); this.told = null; this.split = false;
  this.theirTurn = 0; this.lead = 0; this.starved = false;
 }
 get mine() { return this.inputs[this.me]; }
 get theirs() { return this.inputs[1-this.me]; }
 press(kind, at=null) { if (this.presses.length < PRESSES) this.presses.push({kind, at}); }
 tap() { this.taps = Math.min(TAPS, this.taps+1); }
 // One simulation step, or false while the other player's next turn has not arrived.
 step() {
  if (this.match.state !== 'playing') return false;
  if (this.sub === 0) {
   if (this.turn >= this.got) { this.starved = true; return false; }
   this.starved = false;
   this.mine[this.turn+this.delay] = encode(this); this.presses = []; this.taps = 0;
   if (this.turn%CHECK === 0) this.note(digest(this.match));
   for (const i of [0, 1]) this.play(i, decode(this.inputs[i][this.turn]));
  }
  this.match.step(STEP);
  if (++this.sub === TURN) { this.sub = 0; this.turn++; }
  return true;
 }
 play(i, {steer, presses, taps}) {
  const m = this.match; m.blades[i].steer = steer;
  for (const {kind, at} of presses) m[kind](i, at);
  for (let n = 0; n < taps; n++) m.mash(i);
 }
 note(h) { this.told = [this.turn, h]; this.digests.set(this.turn, h); this.digests.delete(this.turn-CHECK*8); this.compare(); }
 compare() { const [turn, h] = this.heard || []; if (this.digests.has(turn) && this.digests.get(turn) !== h) this.split = true; }
 // Every turn they have not confirmed yet, so a lost packet costs nothing once the next one lands.
 packet() { return [this.got, this.turn+this.sub/TURN, this.acked, this.mine.slice(this.acked, this.acked+90), this.told]; }
 // `late` is how old the packet is, in milliseconds.
 receive(packet, late=0) {
  if (!Array.isArray(packet) || !Array.isArray(packet[3])) return false;
  const [got, turn, from, inputs, told] = packet;
  if (![got, turn, from].every(n => Number.isFinite(n) && n >= 0) || !Number.isInteger(from) || !Number.isInteger(got)) return false;
  if (got > this.acked && got <= this.mine.length) this.acked = got;
  if (from <= this.got && inputs.length <= 90) inputs.forEach((raw, k) => { const t = from+k; if (t === this.got) { this.theirs[t] = raw; this.got++; } });
  if (turn >= this.theirTurn) {
   this.theirTurn = turn; const lead = this.turn+this.sub/TURN-(turn+late/TURN_MS); this.lead += (lead-this.lead)*.1;
  }
  if (Array.isArray(told)) { this.heard = told; this.compare(); }
  return true;
 }
 // The device that runs ahead eases off a little, so neither has to stop and wait.
 get pace() { return this.lead > .4 ? Math.max(.85, 1-(this.lead-.4)*.06) : 1; }
}
