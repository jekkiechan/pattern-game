// What two devices agree on around a battle: who is here, which blades, who is ready, when a
// round starts. Each side only ever sends one message, "this is me now", so a broken wire needs
// no special care: once it is back, both say it again and the battle goes on where it stopped.
// No DOM and no network: give it a wire with sure(message) and fast(packet).
import {Match} from './engine.js';
import {ROSTER, ARENAS} from './roster.js';
import {Sync, fingerprint, delayFor, MAX_DELAY} from './friend-sync.js';
import {mirrorMatch, mirrorEvent, mirrorPoint, plainMatch} from './friend-view.js';
import {Tempo} from './tempo.js';
const SEND = 33, REST = 250, QUIET = 1500, STUCK = 900;
// A friend's words are shown on this device: keep them harmless in text and in attributes.
const text = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>&"`]/g, '').trim().slice(0, max) : '';
const count = v => Number.isSafeInteger(v) && v >= 0 ? v : 0;
const blade = v => Number.isInteger(v) && ROSTER[v] ? v : 0, share01 = v => Math.max(0, Math.min(1, Number(v) || 0));
let print;
// Playing six battles to number the rules takes a moment: do it before anyone waits for it.
export const rules = () => print ??= fingerprint();

export class FriendMatch {
 // on: change(), start(), launch(), reset(why), left()
 constructor({host, name, blade, on, now=() => performance.now(), random=Math.random}) {
  this.host = host; this.side = host ? 0 : 1; this.on = on; this.now = now; this.random = random;
  this.me = {id:Math.floor(random()*2**48).toString(36), v:rules(), name:text(name, 20), blade, ready:0, paused:false, rip:null, split:0, held:0, gone:false, ...(host ? {arena:'stadium', game:null} : {})};
  this.friend = null; this.game = null; this.sync = null; this.raw = null; this.view = null; this.wire = null; this.tempo = new Tempo();
  this.score = [0, 0]; this.tally = [0, 0]; this.trips = []; this.echo = null; this.sentAt = this.heardAt = this.movedAt = 0; this.bump = 0; this.counted = 0; this.sent = 0;
 }
 // --- the wire
 attach(wire) { this.wire = wire; this.heardAt = this.now(); this.echo = null; this.share(); }
 detach() { this.wire = null; this.on.change(); }
 share() { this.wire?.sure(this.me); }
 set(change) { Object.assign(this.me, change); this.share(); this.settle(); this.on.change(); }
 leave() { this.me.gone = true; this.share(); }

 heard(s) {
  if (!s || typeof s !== 'object') return;
  const was = this.friend, f = this.friend = {id:text(s.id, 20), v:text(s.v, 20), name:text(s.name, 20) || 'Friend', blade:blade(s.blade), ready:count(s.ready), paused:s.paused === true, rip:Array.isArray(s.rip) ? [count(s.rip[0]), share01(s.rip[1])] : null, split:count(s.split), held:count(s.held), gone:s.gone === true};
  this.heardAt = this.now();
  if (f.gone) return this.on.left();
  // They reloaded their page, so whatever we were playing is over.
  if (was && was.id !== f.id) { this.clear(); this.on.reset('new'); }
  if (!this.host) {
   this.arena = ARENAS.some(a => a.id === s.arena) ? s.arena : 'stadium';
   const g = s.game; if (g && g.to === this.me.id && count(g.n) > (this.game?.n ?? 0) && Array.isArray(g.blades) && Array.isArray(g.score) && ARENAS.some(a => a.id === g.arena)) this.begin({n:g.n, round:count(g.round) || 1, seed:count(g.seed), arena:g.arena, blades:[blade(g.blades[0]), blade(g.blades[1])], score:[count(g.score[0]), count(g.score[1])], delay:Math.max(1, Math.min(MAX_DELAY, count(g.delay)))});
  }
  this.settle(); this.on.change();
 }
 clear() { this.game = this.sync = this.raw = this.view = null; this.score = [0, 0]; this.tally = [0, 0]; this.bump = this.counted = this.sent = 0; Object.assign(this.me, {ready:0, rip:null, split:0}, this.host ? {game:null} : {}); this.share(); }
 // Different numbers mean a different copy of the game: the battle would drift apart.
 get fits() { return !this.friend || this.friend.v === this.me.v; }
 get next() { return (this.game?.n ?? 0)+1; }
 get iAmReady() { return this.me.ready >= this.next; }
 get friendIsReady() { return !!this.friend && this.friend.ready >= this.next; }
 get place() { return this.host ? this.me.arena : this.arena; }
 ready(on=true) { this.set({ready:on ? this.next : 0}); }

 // --- rounds. The host deals them; both sides then play the same cards.
 settle() {
  if (this.host && this.friend && this.fits && this.wire) {
   const n = this.game?.n, broken = n && (this.friend.split === n || this.sync?.split);
   if (broken) this.deal(this.game.round, this.game.score);   // never expected; the round is simply played again
   else if ((!this.raw || this.raw.state === 'over') && this.iAmReady && this.friendIsReady) {
    const done = this.score.some(s => s >= 2); if (done) this.score = [0, 0];
    this.deal(this.game && !done ? this.game.round+1 : 1, this.score);
   }
  }
  const n = this.game?.n, mine = this.me.rip, theirs = this.friend?.rip;
  if (n && this.raw.state === 'ready' && mine?.[0] === n && theirs?.[0] === n) { this.raw.launch(...(this.host ? [mine[1], theirs[1]] : [theirs[1], mine[1]])); this.movedAt = this.now(); this.on.launch(); }
 }
 deal(round, score) {
  if (Math.max(this.me.held, this.friend.held) > 500) this.bump = Math.min(3, this.bump+1);   // the last round stuttered: look further ahead
  const game = {n:this.next, to:this.friend.id, round, seed:Math.floor(this.random()*1e8), arena:this.me.arena, blades:[this.me.blade, this.friend.blade], score:[...score], delay:Math.min(MAX_DELAY, delayFor(this.trip)+this.bump)};
  this.me.game = game; this.begin(game); this.share();
 }
 begin(game) {
  this.game = game; this.sent = 0; this.score = [...game.score]; this.me.rip = null; this.me.held = 0;
  this.raw = new Match(...game.blades, {seed:game.seed, arena:game.arena, versus:true}); this.sync = new Sync(this.raw, this.side, game.delay); this.tempo = new Tempo();
  this.view = (this.host ? plainMatch : mirrorMatch)(this.raw, this.sync.nudge); this.on.start();
 }
 rip(quality) { this.set({rip:[this.game.n, share01(Math.round(quality*1000)/1000)]}); }
 // Points and the running tally, counted once per round. Host first, as in `game`.
 finish() {
  if (this.counted === this.game.n || this.raw.state !== 'over') return; this.counted = this.game.n;
  const w = this.raw.winner; if (w !== null) this.score[w]++; if (this.score[w] >= 2) this.tally[w]++;
 }
 // [mine, theirs]
 mine(pair) { return this.host ? [...pair] : [pair[1], pair[0]]; }

 // --- during a round
 press(kind, at) { this.sync?.press(kind, this.seen(at)); }
 tap(off) { this.sync?.tap(off); }
 steer(at) { if (this.sync) this.sync.steer = this.seen(at); }
 seen(at) { return this.host ? at : mirrorPoint(at); }
 step() {
  if (this.friend?.paused) return false;   // no guessing on while they are away
  const went = this.sync.step(); if (went) this.movedAt = this.now(); if (this.sync.split && this.me.split !== this.game.n) this.set({split:this.game.n}); return went;
 }
 // What happened since the last call, seen from this side. Slow motion starts here, so both devices slow down alike.
 events() { const list = this.sync.news(); for (const e of list) this.tempo.event(e, this.raw); return this.host ? list : list.map(mirrorEvent); }
 get rate() { return this.tempo.rate*(this.raw?.state === 'playing' ? this.sync.pace : 1); }
 // Call every frame, also while paused: the other side may still need what I pressed.
 pump(dt=0) {
  const t = this.now(), playing = this.raw?.state === 'playing';
  if (playing && this.sync.starved && !this.me.paused && !this.friend?.paused) this.me.held += Math.round(dt*1000);
  this.sync?.relax(dt); if (!this.me.paused) this.tempo.tick(dt);
  if (t-this.sentAt >= (playing || this.sync?.owes ? SEND : REST)-4) this.send();
 }
 // A turn's presses leave the moment they are in the battle, not a frame later.
 flush() { if (this.sync && this.sync.mine.length > this.sent) this.send(); }
 send() {
  if (!this.wire) return; const t = this.now(); this.sent = this.sync?.mine.length ?? 0;
  this.sentAt = t; this.wire.fast([Math.round(t), this.echo?.[0] ?? null, this.echo ? Math.round(t-this.echo[1]) : 0, this.game?.n ?? 0, this.sync && this.raw.state !== 'ready' ? this.sync.packet() : 0]);
 }
 fast(p) {
  if (!Array.isArray(p) || !Number.isFinite(p[0])) return; const t = this.now(); this.heardAt = t; this.echo = [p[0], t];
  if (Number.isFinite(p[1]) && p[1] !== null && Number.isFinite(p[2])) { const trip = t-p[1]-p[2]; if (trip >= 0 && trip < 5000) { this.trips.push(trip); if (this.trips.length > 40) this.trips.shift(); } }
  if (p[4] && p[3] === this.game?.n && this.raw.state !== 'ready') this.sync.receive(p[4], this.trip/2);
 }
 // The usual round trip in milliseconds.
 get trip() { const s = [...this.trips].sort((a, b) => a-b); return s.length ? s[s.length>>1] : 80; }
 // Why nothing moves, if something is wrong: lost, paused, away.
 get waiting() {
  if (!this.friend) return null; const t = this.now();
  if (!this.wire) return 'lost'; if (this.friend.paused) return 'paused';
  if (t-this.heardAt > QUIET) return 'away';
  return this.raw?.state === 'playing' && this.sync.starved && t-this.movedAt > STUCK ? 'away' : null;
 }
}
