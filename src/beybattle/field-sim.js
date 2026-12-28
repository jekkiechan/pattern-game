// Exploring an island: walking, launching your Bey, and everything it can wake. No drawing and no page here,
// so tests/field.mjs can play every island with the same inputs a thumb gives.
import {ISLANDS} from './field-maps.js';
export const TICK = 1/60;
const SPEED = 3.9, BODY = .3, RANGE = 4.7, FLY = 12.5, FIRE = 6.5, SLIDE = 6.4, NEAR = 1.35;
const SOLID = new Set('~TRPFHYWmtfknDE'), WALL = new Set('TRPHYDE'), TARGET = new Set('cCWmtfkn');
const VENT = {rest:1.9, warn:.6, blow:1};   // seconds; warn is when it bubbles
const dist = (a, b) => Math.hypot(a.x-b.x, a.y-b.y);

export class Field {
 // `quest` steps already done, `breezes` already caught (bits), `awake` once the island's seal is won.
 constructor(index, {quest=0, breezes=0, awake=false}={}) {
  const island = this.island = ISLANDS[index]; this.index = index; this.awake = awake; this.steps = island.steps;
  this.h = island.rows.length; this.w = island.rows[0].length; this.time = 0; this.events = []; this.busy = false;
  this.tiles = island.rows.map(r => [...r]); this.things = new Map(); this.friends = []; this.hushlings = []; this.loot = []; this.breezes = []; this.vents = [];
  this.smashed = 0; this.letters = 0; this.played = []; this.sung = false; let breeze = 0, stone = 0;
  this.tiles.forEach((row, y) => row.forEach((c, x) => {
   const at = {x, y, char:c};
   if ('GC*'.includes(c)) at.breeze = breeze++;
   if (TARGET.has(c) || 'gGL'.includes(c)) this.things.set(y*this.w+x, Object.assign(at, {on:false, hit:-9}));
   if (c === 'm') at.note = stone++;
   if (c === '*') { if (!(breezes >> at.breeze & 1)) this.breezes.push(at); row[x] = this.under(x, y); }
   if (c === 'h') { if (!awake) this.hushlings.push({x, y, home:{x, y}, a:x*2.1+y, calm:0, alive:true}); row[x] = '.'; }
   if (c === 'v') { this.vents.push({x, y, phase:((x*7+y*5)%6)/6*(VENT.rest+VENT.warn+VENT.blow)}); }
   if (c >= '1' && c <= '5') { this.friends.push({x, y, id:island.friends[c], home:{x, y}}); row[x] = '.'; }
   if (c === 'S') { this.start = {x, y}; row[x] = '.'; }
   if (c === 'O') { this.ring = {x, y}; row[x] = 's'; }
  }));
  this.caught = breezes; this.stones = [...this.things.values()].filter(t => t.char === 'm').sort((a, b) => a.note-b.note);
  this.rival = {x:this.ring.x, y:this.ring.y-.8, id:island.rival, rival:true};
  // On Ember Pass Tally hides by the ring; on other islands the rival simply waits in it.
  if (!this.friends.some(f => f.id === island.rival) || awake) this.friends = this.friends.filter(f => f.id !== island.rival).concat(this.rival);
  this.player = {x:this.start.x, y:this.start.y, px:this.start.x, py:this.start.y, fx:0, fy:1, moving:false, slide:null, stun:0, knock:null, speed:0};
  this.bey = {x:this.start.x-.6, y:this.start.y+.3, px:0, py:0, mode:'heel', dir:{x:0, y:1}, t:0, fire:0, hit:new Set()}; this.bey.px = this.bey.x; this.bey.py = this.bey.y;
  this.step = 0; const done = awake ? this.steps.length-1 : Math.min(quest, this.steps.length-1);
  for (let i = 0; i < done; i++) this.settle(this.steps[i]);
  this.step = awake ? this.steps.length : done;
  if (done > 0 && !awake) this.landNear(done);
  this.gather();
 }
 // Once only the duel is left, your rival walks over to the ring.
 gather() { const f = this.friends.find(f => f.id === this.rival.id); if (f && f !== this.rival && this.goal()?.need.ring) { Object.assign(f, this.rival); this.rival = f; return true; } return false; }
 // A picked-up tile shows whatever ground lies around it.
 under(x, y) { return [[1,0],[-1,0],[0,1],[0,-1]].some(([a, b]) => this.island.rows[y+b]?.[x+a] === 'i') ? 'i' : '.'; }
 // Coming back later: everything already done stays done.
 settle(step) {
  const {all, song, letters, smash} = step.need;
  if (all) for (const t of this.things.values()) if (t.char === all) this.turnOn(t, true);
  if (song) { this.sung = true; this.stones.forEach(t => t.on = true); }
  if (letters) { this.letters = letters; for (const t of [...this.things.values()]) if (t.char === 'L') this.clear(t); }
  if (smash) { this.smashed = smash; let n = smash; for (const t of [...this.things.values()]) if (t.char === 'c' && n-- > 0) this.clear(t); }
  if (step.open) this.openGate(step.open, true);
 }
 // Resume beside the last gate you opened, not back at the shore.
 landNear(done) {
  const last = this.steps.slice(0, done).map(s => s.open).filter(Boolean).pop(); if (!last) return;
  this.island.rows.forEach((r, y) => { const x = r.indexOf(last); if (x < 0) return; for (const [a, b] of [[0, 1], [1, 0], [0, 2]]) if (this.free(x+a, y+b) && this.tile(x+a, y+b) !== 'i') { Object.assign(this.player, {x:x+a, y:y+b, px:x+a, py:y+b}); Object.assign(this.bey, {x:x+a, y:y+b, px:x+a, py:y+b}); return; } });
 }
 clear(t) { this.things.delete(t.y*this.w+t.x); this.tiles[t.y][t.x] = '.'; }
 turnOn(t, quiet) { t.on = true; t.hit = quiet ? -9 : this.time; if (t.char === 'k') { this.things.delete(t.y*this.w+t.x); this.tiles[t.y][t.x] = 'i'; } }
 openGate(c, quiet) { this.tiles.forEach(r => r.forEach((x, i) => { if (x === c) r[i] = ','; })); if (!quiet) { const y = this.island.rows.findIndex(r => r.includes(c)); this.emit('open', {x:this.island.rows[y].indexOf(c), y, gate:c}); } }
 emit(type, more) { this.events.push({type, ...more}); }
 tile(x, y) { return this.tiles[Math.round(y)]?.[Math.round(x)] ?? '~'; }
 lit() { let n = 0, all = 0; for (const t of this.things.values()) if (t.char === 't') { all++; n += +t.on; } return all ? n/all : 1; }
 bridge(x) { return this.awake || (x-this.bridgeStart()+1)/this.bridgeLength() <= this.lit()+1e-6; }
 bridgeStart() { return this._b0 ??= Math.min(...this.island.rows.map(r => r.indexOf('b')).filter(i => i >= 0)); }
 bridgeLength() { return this._bn ??= Math.max(...this.island.rows.map(r => r.lastIndexOf('b')))-this.bridgeStart()+1; }
 free(x, y) { const c = this.tile(x, y); return c === 'b' ? this.bridge(Math.round(x)) : c !== 'c' && c !== 'C' && !SOLID.has(c); }
 goal() { return this.steps[this.step] || null; }
 // What the current step still wants, as things on the map.
 wanted() {
  const g = this.goal(); if (!g) return [];
  const {all, song, letters, smash, ring, talk} = g.need, things = [...this.things.values()];
  if (all) return things.filter(t => t.char === all && !t.on);
  if (song) return this.stones; if (letters) return things.filter(t => t.char === 'L'); if (smash) return things.filter(t => t.char === 'c');
  if (talk) return this.friends.filter(f => f.id === talk); return ring ? [this.ring] : [];
 }
 count() { const g = this.goal(); if (!g) return null; const {all, song, letters, smash} = g.need; if (all) { const total = this.island.rows.join('').split(all).length-1; return [total-this.wanted().length, total]; } if (letters) return [this.letters, letters]; if (smash) return [this.smashed, smash]; if (song) return [this.played.length, this.island.song.length]; return null; }
 talker() { let best = null, d = NEAR; for (const f of this.friends) { if (f.rival && !this.awake) continue; const n = dist(f, this.player); if (n < d) { d = n; best = f; } } return best; }

 // --- one tick -------------------------------------------------------------
 // input: {x, y} stick (-1..1, y grows south), `launch` on the tick the button goes down.
 update(input) {
  const p = this.player; this.time += TICK; p.px = p.x; p.py = p.y; this.bey.px = this.bey.x; this.bey.py = this.bey.y; for (const h of this.hushlings) { h.px = h.x; h.py = h.y; }
  this.walk(input);
  if (input.launch) this.launch();
  this.fly(); this.collect(); this.trouble(); this.check();
 }
 fits(x, y) { return this.free(x-BODY, y-BODY) && this.free(x+BODY, y-BODY) && this.free(x-BODY, y+BODY) && this.free(x+BODY, y+BODY) && !this.friends.some(f => Math.hypot(f.x-x, f.y-y) < .62 && Math.hypot(f.x-x, f.y-y) < Math.hypot(f.x-this.player.x, f.y-this.player.y)); }
 move(dx, dy) {
  const p = this.player; let went = false;
  if (dx && this.fits(p.x+dx, p.y)) { p.x += dx; went = true; } else if (dx && !dy) went = this.round(0, Math.abs(dx), Math.sign(dx)) || went;
  if (dy && this.fits(p.x, p.y+dy)) { p.y += dy; went = true; } else if (dy && !dx) went = this.round(1, Math.abs(dy), Math.sign(dy)) || went;
  return went;
 }
 // Walking square into a corner slips round it, so gaps one tile wide are easy to enter.
 round(axis, step, sign) {
  const p = this.player, cross = axis ? p.x : p.y, mid = Math.round(cross), off = mid-cross; if (Math.abs(off) < .02) return false;
  if (!this.free(axis ? mid : p.x+sign*.8, axis ? p.y+sign*.8 : mid)) return false;
  const d = Math.sign(off)*Math.min(step, Math.abs(off)); if (axis) { if (!this.fits(p.x+d, p.y)) return false; p.x += d; } else { if (!this.fits(p.x, p.y+d)) return false; p.y += d; } return true;
 }
 walk({x=0, y=0}) {
  const p = this.player; p.stun = Math.max(0, p.stun-TICK); p.moving = false;
  if (p.knock) { p.knock.t -= TICK; this.move(p.knock.x*TICK, p.knock.y*TICK); if (p.knock.t <= 0) p.knock = null; return; }
  if (this.busy) return;
  const size = Math.hypot(x, y); if (size > .2) { const k = Math.max(1, size); x /= k; y /= k; p.fx = x/Math.hypot(x, y); p.fy = y/Math.hypot(x, y); }
  if (this.tile(p.x, p.y) === 'i') return this.skate(size > .35 ? x : 0, size > .35 ? y : 0);
  p.slide = null; if (size < .2) return; p.moving = this.move(x*SPEED*TICK, y*SPEED*TICK); p.speed = Math.min(1, size);
 }
 // Ice: pick one of four ways and slide until something stops you.
 skate(x, y) {
  const p = this.player;
  if (!p.slide && (x || y)) { const across = Math.abs(x) > Math.abs(y), way = {x:across ? Math.sign(x) : 0, y:across ? 0 : Math.sign(y)}; if (this.free(Math.round(p.x)+way.x, Math.round(p.y)+way.y)) { p.slide = way; this.emit('slide'); } else { p.fx = way.x; p.fy = way.y; } }
  if (!p.slide) { p.x += (Math.round(p.x)-p.x)*.2; p.y += (Math.round(p.y)-p.y)*.2; return; }
  const s = p.slide, n = SLIDE*TICK; p.fx = s.x; p.fy = s.y;
  if (s.x) p.y += (Math.round(p.y)-p.y)*.25; else p.x += (Math.round(p.x)-p.x)*.25;
  const nx = p.x+s.x*n, ny = p.y+s.y*n, cx = Math.round(p.x), cy = Math.round(p.y);
  if (!this.free(cx+s.x, cy+s.y) && (s.x ? (nx-cx)*s.x : (ny-cy)*s.y) >= 0) { p.x = cx; p.y = cy; p.slide = null; this.emit('bonk'); return; }
  p.x = nx; p.y = ny;
 }
 // Launch: help the thumb by curving towards the nearest thing worth hitting that lies ahead.
 aim() {
  // On ice a push of the stick would slide you, so there the Bey looks all round.
  const p = this.player, from = {x:p.x, y:p.y}, ice = this.tile(p.x, p.y) === 'i'; let best = null, score = 1e9;
  const look = (t, extra=0) => { const dx = t.x-from.x, dy = t.y-from.y, d = Math.hypot(dx, dy); if (d > RANGE || d < .1) return; const turn = Math.acos(Math.max(-1, Math.min(1, (dx*p.fx+dy*p.fy)/d))); if (turn > (ice ? 4 : d < 1.9 ? 2 : .75) || !this.sees(from, t)) return; const s = d+turn*3+extra; if (s < score) { score = s; best = {x:dx/d, y:dy/d}; } };
  for (const t of this.things.values()) if (TARGET.has(t.char) && t.char !== 'f' && !(t.on && t.char !== 'm')) look(t, 'cC'.includes(t.char) ? .8 : 0);
  if (!this.bey.fire && this.wanted()[0]?.char === 't') for (const t of this.things.values()) if (t.char === 'f' || t.char === 't' && t.on) look(t, .5);
  for (const h of this.hushlings) if (h.alive) look(h, -.6);
  for (const s of this.breezes) look(s, 1);
  return best || {x:p.fx, y:p.fy};
 }
 sees(a, b) { const d = dist(a, b), n = Math.ceil(d/.25); for (let i = 1; i < n; i++) { const x = a.x+(b.x-a.x)*i/n, y = a.y+(b.y-a.y)*i/n; if (Math.round(x) === b.x && Math.round(y) === b.y) return true; if (WALL.has(this.tile(x, y))) return false; } return true; }
 launch() {
  const b = this.bey, p = this.player; if (b.mode !== 'heel' || this.busy || p.knock) return false;
  b.dir = this.aim(); if (!p.slide) { p.fx = b.dir.x; p.fy = b.dir.y; } b.mode = 'out'; b.t = 0; b.hit.clear(); b.x = p.x+b.dir.x*.3; b.y = p.y+b.dir.y*.3; this.emit('launch'); return true;
 }
 fly() {
  const b = this.bey, p = this.player; b.fire = Math.max(0, b.fire-TICK);
  if (b.mode === 'heel') { const tx = p.x-p.fx*.62-p.fy*.34, ty = p.y-p.fy*.62+p.fx*.34, k = 1-Math.exp(-TICK*9); b.x += (tx-b.x)*k; b.y += (ty-b.y)*k; return; }
  b.t += TICK; const n = FLY*TICK;
  if (b.mode === 'out') {
   b.x += b.dir.x*n; b.y += b.dir.y*n;
   if (b.t*FLY >= RANGE) b.mode = 'back';
   else if (WALL.has(this.tile(b.x, b.y))) { b.mode = 'back'; this.emit('clang', {x:b.x, y:b.y}); }
  } else { const d = dist(b, p), k = Math.min(1, n*1.15/Math.max(d, .001)); b.x += (p.x-b.x)*k; b.y += (p.y-b.y)*k; if (d < .5) { b.mode = 'heel'; this.emit('home'); } }
  this.strike(b);
 }
 strike(b) {
  const cx = Math.round(b.x), cy = Math.round(b.y);
  for (let y = cy-1; y <= cy+1; y++) for (let x = cx-1; x <= cx+1; x++) {
   const t = this.things.get(y*this.w+x); if (!t || b.hit.has(t)) continue; const d = Math.hypot(b.x-x, b.y-y); if (d > ('gGL'.includes(t.char) ? .85 : .72)) continue; b.hit.add(t); this.touch(t, b);
  }
  for (const h of this.hushlings) if (h.alive && dist(h, b) < .75) { h.alive = false; this.emit('pop', {x:h.x, y:h.y}); }
 }
 touch(t, b) {
  const drop = () => { if (t.breeze !== undefined && !(this.caught >> t.breeze & 1)) this.loot.push({kind:'breeze', id:t.breeze, x:t.x, y:t.y, px:t.x, py:t.y, t:0}); if (t.char === 'L') this.loot.push({kind:'letter', x:t.x, y:t.y, px:t.x, py:t.y, t:0}); };
  switch (t.char) {
  case 'g': case 'G': case 'L': this.emit('cut', {x:t.x, y:t.y}); drop(); this.clear(t); return;
  case 'c': case 'C': this.smashed++; this.emit('smash', {x:t.x, y:t.y}); drop(); this.clear(t); return;
  case 'f': b.fire = FIRE; this.emit('fire', {x:t.x, y:t.y}); return;
  case 't': if (t.on) { b.fire = FIRE; this.emit('fire', {x:t.x, y:t.y}); } else if (b.fire > 0) { this.turnOn(t); this.emit('light', {x:t.x, y:t.y}); } else { this.emit('dud', {x:t.x, y:t.y}); } b.mode = 'back'; return;
  case 'm': t.hit = this.time; this.sing(t); b.mode = 'back'; return;
  default: if (!t.on) { this.turnOn(t); this.emit(t.char === 'k' ? 'shatter' : 'wake', {x:t.x, y:t.y, char:t.char}); } else this.emit('clang', {x:t.x, y:t.y}); b.mode = 'back';
  }
 }
 sing(t) {
  const song = this.island.song; this.emit('note', {note:t.note, x:t.x, y:t.y});
  if (this.sung || !this.goal()?.need.song) return;
  if (song[this.played.length] === t.note) { this.played.push(t.note); t.on = true; if (this.played.length === song.length) this.sung = true; return; }
  this.played = []; this.stones.forEach(s => s.on = false); this.emit('wrong'); if (song[0] === t.note) { this.played.push(t.note); t.on = true; }
 }
 collect() {
  const p = this.player, b = this.bey;
  for (let i = this.breezes.length-1; i >= 0; i--) { const s = this.breezes[i]; if (dist(s, p) < .7 || b.mode !== 'heel' && dist(s, b) < .8) { this.breezes.splice(i, 1); this.loot.push({kind:'breeze', id:s.breeze, x:s.x, y:s.y, px:s.x, py:s.y, t:.45}); } }
  for (let i = this.loot.length-1; i >= 0; i--) {
   const l = this.loot[i]; l.px = l.x; l.py = l.y; l.t += TICK; if (l.t < .55) continue;
   const d = dist(l, p), k = Math.min(1, 9*TICK/Math.max(d, .001)); l.x += (p.x-l.x)*k; l.y += (p.y-l.y)*k;
   if (d < .35) { this.loot.splice(i, 1); if (l.kind === 'letter') { this.letters++; this.emit('letter', {n:this.letters}); } else { this.caught |= 1 << l.id; this.emit('breeze', {id:l.id}); } }
  }
 }
 steam(v) { const t = (this.time+v.phase)%(VENT.rest+VENT.warn+VENT.blow); return this.awake ? 0 : t < VENT.rest ? 0 : t < VENT.rest+VENT.warn ? 1 : 2; }
 bump(x, y, power=5) {
  const p = this.player; if (p.stun > 0 || p.knock) return; const d = Math.hypot(p.x-x, p.y-y);
  const nx = d > .05 ? (p.x-x)/d : -p.fx, ny = d > .05 ? (p.y-y)/d : -p.fy; p.knock = {x:nx*power, y:ny*power, t:.24}; p.stun = 1.1; p.slide = null;
  if (this.bey.fire > 0) { this.bey.fire = 0; this.emit('snuff'); } this.emit('bump', {x, y});
 }
 trouble() {
  const p = this.player; if (this.busy) return;
  for (const v of this.vents) if (this.steam(v) === 2 && dist(v, p) < .62) this.bump(v.x, v.y);
  for (const h of this.hushlings) {
   if (!h.alive) continue; h.calm = Math.max(0, h.calm-TICK); const d = dist(h, p), chase = d < 3.4 && !h.calm && dist(h, h.home) < 4.5; h.a += TICK*.7;
   const tx = chase ? p.x : h.home.x+Math.cos(h.a)*1.1, ty = chase ? p.y : h.home.y+Math.sin(h.a*1.3)*.9, n = Math.hypot(tx-h.x, ty-h.y) || 1, s = (chase ? 1.75 : .8)*TICK, nx = h.x+(tx-h.x)/n*Math.min(s, n), ny = h.y+(ty-h.y)/n*Math.min(s, n);
   if (this.free(nx, h.y)) h.x = nx; if (this.free(h.x, ny)) h.y = ny;
   if (d < .62) { this.bump(h.x, h.y); h.calm = 1.6; }
  }
 }
 // Step finished? Open the way and tell the story.
 check() {
  const g = this.goal(); if (!g || this.busy) return; const {all, song, letters, smash, ring, talk} = g.need;
  if (ring) { if (dist(this.player, this.ring) < 1.75 && !this.met) { this.met = true; this.emit('ring'); } return; }
  if (talk ? this.chatted === talk : all ? !this.wanted().length : song ? this.sung : letters ? this.letters >= letters : this.smashed >= smash) this.advance();
 }
 advance() { const done = this.step, g = this.steps[done]; this.step++; if (g.open) this.openGate(g.open); this.gather(); this.emit('step', {done, step:this.step}); }
 talk() { const f = this.talker(); if (!f) return null; this.chatted = f.id; this.player.fx = (f.x-this.player.x)/dist(f, this.player); this.player.fy = (f.y-this.player.y)/dist(f, this.player); this.emit('talk', {id:f.id, wanted:this.goal()?.need.talk === f.id}); return f; }
 // Shortest walk to a tile, for tapping where you want to go. Ice is left to the thumb.
 path(tx, ty, reach=0) {
  const sx = Math.round(this.player.x), sy = Math.round(this.player.y), w = this.w, from = new Map([[sy*w+sx, -1]]), queue = [[sx, sy]]; let end = null, near = 1e9, close = null;
  while (queue.length) {
   const [x, y] = queue.shift(), d = Math.hypot(x-tx, y-ty); if (d < near) { near = d; close = [x, y]; } if (d <= reach) { end = [x, y]; break; }
   for (const [a, b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) {
    const nx = x+a, ny = y+b, k = ny*w+nx; if (from.has(k) || !this.free(nx, ny) || this.tile(nx, ny) === 'i' || a && b && (!this.free(x+a, y) || !this.free(x, y+b)) || this.friends.some(f => Math.round(f.x) === nx && Math.round(f.y) === ny)) continue; from.set(k, y*w+x); queue.push([nx, ny]);
   }
  }
  end ??= close; const out = []; for (let k = end[1]*w+end[0]; k !== -1 && k !== undefined; k = from.get(k)) out.unshift({x:k%w, y:Math.floor(k/w)}); return out.slice(1);
 }
}
