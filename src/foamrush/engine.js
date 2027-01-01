// The whole game without a picture or a sound: a fixed 60 Hz simulation. What happens is said through
// `events`; view.js shows them, sound.js plays them, app.js puts words to them. tests/foam.mjs plays it in Node.
import {TOYS, PARTS, PART_MAX, PLACES, MISSIONS, KEY_HIT, BOSS_EVERY, heroOf, readMap} from './config.js';
import {MINDS, warned} from './toys.js';

export const STEP = 1/60;
export const HERO_R = .48, ROLL = .36, SAFE = 1.15, PAD_R = 1.9, PAD_TIME = 9, REACH = 1.25, BELT = 2.3, DRIFT = 1.3;   // belts pull toys less: the slowest (2.2) could never walk up one
const TAU = Math.PI*2, FLOOR_MAX = 70, SHOTS_MAX = 90;
const {hypot, atan2, sin, cos, min, max, abs, round} = Math;
export const turnTo = (from, to, most) => { const d = ((to-from+Math.PI)%TAU+TAU)%TAU-Math.PI; return from+max(-most, min(most, d)); };
const random = seed => () => { seed = seed+0x6D2B79F5|0; let t = Math.imul(seed^seed>>>15, 1|seed); t = t+Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };

export class Game {
 // mode: 'mission' (with `mission`), 'rush' (endless) or 'demo' (behind the menus).
 constructor({mode='mission', mission=0, hero='pattern', seed=1, place=0}={}) {
  this.mode = mode; this.mission = mission; this.random = random(seed); this.def = heroOf(hero);
  this.parts = {}; this.events = []; this.time = 0; this.clock = 0; this.ids = 0; this.state = 'play';
  this.stats = {hits:0, keys:0, pops:0, darts:0, best:0, close:0}; this.streak = 0; this.streakTime = 0;
  this.input = {x:0, z:0, aim:null, fire:false, roll:false, special:false};
  this.hero = {x:0, z:0, px:0, pz:0, vx:0, vz:0, face:-Math.PI/2, pface:-Math.PI/2, hp:this.def.hearts, safe:0, roll:0, rollX:0, rollZ:0, rest:0, mag:this.def.mag, reload:0, idle:0, cool:0, shots:0, power:0, act:0, actTick:0, wish:0};
  this.pity = 0;
  const m = MISSIONS[mission]; this.goal = mode === 'mission' ? m.goal : mode; this.wave = 0; this.queue = []; this.rest = 1;
  this.load(mode === 'mission' ? PLACES[m.place].maps[mission%3] : PLACES[place].maps[0], mode === 'mission' ? m.place : place);
  if (this.goal === 'pads') { this.pad = 0; this.charge = 0; }
 }
 emit(kind, data={}) { this.events.push({kind, ...data}); if (this.events.length > 300) this.events.shift(); }
 // A new room: everything loose is swept away, the hero keeps what he has.
 load(name, place) {
  this.map = readMap(name); this.place = place;
  this.toys = []; this.darts = []; this.floor = []; this.balls = []; this.shocks = []; this.hearts = []; this.roller = null; this.way = null; this.wayAt = 0;
  const h = this.hero; [h.x, h.z] = this.map.start; h.px = h.x; h.pz = h.z; h.vx = h.vz = 0; this.hand = this.map.hand ? {x:this.map.hand[0], z:this.map.hand[1], a:-Math.PI/2, len:5.6} : null;
  this.rooms = (this.rooms || 0)+1; this.emit('room', {name, place});
 }
 // --- numbers the parts change
 has(id) { return this.parts[id] || 0; }
 get maxHearts() { return this.def.hearts+this.has('heart'); }
 get magMax() { return round(this.def.mag*(1+.4*this.has('pocket'))); }
 get rate() { return this.def.rate*(1+.15*this.has('spring')); }
 get reach() { return REACH+.9*this.has('magnet'); }
 get rollRest() { return .7/(1+.35*this.has('roll')); }
 get keyHit() { return KEY_HIT+.35*this.has('key'); }
 get acting() { return this.hero.act > 0; }
 get untouchable() { const h = this.hero; return h.safe > 0 || h.roll > 0 || h.act > 0 && (this.def.id === 'pattern' || this.def.id === 'zip'); }
 // How long toys warn before they act. Later missions and waves give less time; they never hit harder.
 get hurry() { return this.mode === 'rush' ? max(.5, 1-.024*this.wave) : this.mode === 'demo' ? 1 : 1-.035*this.mission; }

 // Endless: from wave 6 the toys are wound tighter and do everything faster. The screen says so.
 get wound() { return this.mode === 'rush' ? min(2.6, 1+.06*max(0, this.wave-5)) : 1; }

 // --- the room
 tile(x, z) { const {W, H, tiles} = this.map, i = Math.floor(x+W/2), j = Math.floor(z+H/2); return i < 0 || j < 0 || i >= W || j >= H ? null : tiles[j*W+i]; }
 solid(x, z, flying) { const t = this.tile(x, z); return !t || (flying ? t.solid && t.solid !== 'low' : !!t.solid); }
 // Push a circle out of walls and crates. Says whether it touched one.
 settle(o, r) {
  const {W, H, tiles} = this.map, bx = W/2-r, bz = H/2-r; let hit = false;
  if (abs(o.x) > bx) { o.x = max(-bx, min(bx, o.x)); hit = true; } if (abs(o.z) > bz) { o.z = max(-bz, min(bz, o.z)); hit = true; }
  const i0 = Math.floor(o.x-r+W/2), i1 = Math.floor(o.x+r+W/2), j0 = Math.floor(o.z-r+H/2), j1 = Math.floor(o.z+r+H/2);
  for (let pass = 0; pass < 2; pass++) for (let j = max(0, j0); j <= min(H-1, j1); j++) for (let i = max(0, i0); i <= min(W-1, i1); i++) {
   if (!tiles[j*W+i].solid) continue;
   const cx = i-W/2+.5, cz = j-H/2+.5, nx = max(cx-.5, min(cx+.5, o.x)), nz = max(cz-.5, min(cz+.5, o.z)); let dx = o.x-nx, dz = o.z-nz; const d = hypot(dx, dz);
   if (d >= r) continue; hit = true;
   if (d > 1e-6) { o.x = nx+dx/d*r; o.z = nz+dz/d*r; }
   else { dx = o.x-cx; dz = o.z-cz; if (abs(dx) > abs(dz)) o.x = cx+(dx < 0 ? -1 : 1)*(.5+r); else o.z = cz+(dz < 0 ? -1 : 1)*(.5+r); }
  }
  return hit;
 }
 clear(ax, az, bx, bz, flying=true) {
  const n = Math.ceil(hypot(bx-ax, bz-az)/.3); for (let i = 1; i < n; i++) if (this.solid(ax+(bx-ax)*i/n, az+(bz-az)*i/n, flying)) return false; return true;
 }
 // Every tile knows how many steps it is from the hero, so toys walk round crates.
 paths() {
  const {W, H, tiles} = this.map, far = new Int16Array(W*H).fill(-1), h = this.hero, todo = [max(0, min(H-1, Math.floor(h.z+H/2)))*W+max(0, min(W-1, Math.floor(h.x+W/2)))]; far[todo[0]] = 0;
  for (let k = 0; k < todo.length; k++) { const at = todo[k], i = at%W, j = (at-i)/W; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i+dx, b = j+dz, n = b*W+a; if (a < 0 || b < 0 || a >= W || b >= H || far[n] >= 0 || tiles[n].solid) continue; far[n] = far[at]+1; todo.push(n); } }
  return far;
 }
 // Which way a toy should walk to get to the hero.
 toward(t) {
  const h = this.hero, d = hypot(h.x-t.x, h.z-t.z) || 1; if (this.clear(t.x, t.z, h.x, h.z, false)) return [(h.x-t.x)/d, (h.z-t.z)/d];
  const {W, H} = this.map, i = Math.floor(t.x+W/2), j = Math.floor(t.z+H/2), far = this.way; let best = null, low = far[j*W+i] < 0 ? 999 : far[j*W+i];
  for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
   const x = i+a, y = j+b; if (x < 0 || y < 0 || x >= W || y >= H) continue; const n = far[y*W+x]; if (n < 0 || n >= low) continue;
   if (a && b && (far[j*W+x] < 0 || far[y*W+i] < 0)) continue; low = n; best = [x-W/2+.5-t.x, y-H/2+.5-t.z];
  }
  if (!best) return [(h.x-t.x)/d, (h.z-t.z)/d]; const l = hypot(...best) || 1; return [best[0]/l, best[1]/l];
 }
 // What the floor does to whoever stands on it.
 underfoot(o) { const t = this.tile(o.x, o.z); return t || {belt:null, paint:false}; }

 // --- toys
 spawn(type, x, z, more={}) {
  const k = TOYS[type], h = this.hero;
  if (x === undefined) for (let tries = 0; tries < 60; tries++) {
   x = (this.random()-.5)*(this.map.W-3); z = (this.random()-.5)*(this.map.H-3);
   const room = [[0, 0], [k.r, 0], [-k.r, 0], [0, k.r], [0, -k.r]].every(([a, b]) => !this.solid(x+a, z+b)), d = hypot(x-h.x, z-h.z);
   if (room && d > 5-tries*.04 && this.toys.every(t => hypot(t.x-x, t.z-z) > 1.2)) break;
  }
  const toy = {id:++this.ids, type, k, x, z, px:x, pz:z, y:0, py:0, kx:0, kz:0, r:k.r, hp:k.hp, face:atan2(h.z-z, h.x-x), pface:0, mode:'drop', t:k.boss ? 1.4 : .8, span:k.boss ? 1.4 : .8, mind:{}, dizzy:0, open:false, flash:0, phase:this.random()*TAU, wind:0, ...more};
  toy.pface = toy.face; this.toys.push(toy); this.emit(k.boss ? 'boss' : 'drop', {id:toy.id, type, x, z}); return toy;
 }
 // A dart arriving from direction (dx, dz). Armour stops it from the front; the key on the back doubles it.
 strike(t, damage, dx, dz, {gold=false, burst=false, sure=false}={}) {
  if (t.hp <= 0 || t.mode === 'drop' || t.y > .9) return 'miss';
  const along = dx*cos(t.face)+dz*sin(t.face), weak = t.open || t.dizzy > 0, back = sure || weak || along > .42;
  if (t.k.armour && !weak && !sure && !burst && along < .1) { this.emit('clang', {id:t.id, x:t.x-dx*t.r, z:t.z-dz*t.r, boss:!!t.k.boss}); t.flash = .05; return 'clang'; }
  const shield = t.k.armour && !weak && burst && along < .1, key = back && !shield, hurt = damage*(key ? this.keyHit : 1)*(shield ? .4 : 1);
  t.hp -= hurt; t.flash = .11; const push = (t.k.boss ? .25 : 2.4)*min(1.6, .5+damage*.4)/(t.r*2); t.kx += dx*push; t.kz += dz*push;
  if (key) this.charge_(1.2);
  this.emit(key ? 'key' : 'hit', {id:t.id, x:t.x-dx*t.r*.7, z:t.z-dz*t.r*.7, gold, hurt, boss:!!t.k.boss});
  if (t.hp <= 0) { if (key && t.type !== 'horse') this.stats.keys++; this.pop(t, dx, dz, key); } return key ? 'key' : 'hit';
 }
 charge_(n) { const h = this.hero; if (h.act > 0 || h.power >= 100) return; h.power = min(100, h.power+n*(1+.35*this.has('power'))); if (h.power >= 100) this.emit('ready'); }
 pop(t, dx=0, dz=0, key=false) {
  t.hp = 0; t.mode = 'gone'; this.stats.pops++; this.pity++; this.streak = this.streakTime > 0 ? this.streak+1 : 1; this.streakTime = 1.6; this.stats.best = max(this.stats.best, this.streak); this.charge_(t.k.boss ? 30 : 5+t.k.cost);
  this.emit('pop', {id:t.id, type:t.type, x:t.x, z:t.z, dx, dz, key, streak:this.streak, boss:!!t.k.boss});
  const h = this.hero, low = h.hp <= 2; if (!t.k.boss && h.hp < this.maxHearts && this.hearts.length < 2 && (this.pity > (low ? 8 : 14)*(this.mode === 'rush' ? 1+this.wave*.25 : 1))) { this.pity = 0; this.hearts.push({x:t.x, z:t.z, t:12}); this.emit('heart', {x:t.x, z:t.z}); }
  if (t.k.boss) { for (const o of this.toys) if (o !== t && o.hp > 0) this.pop(o); this.balls = []; this.shocks = []; }
 }
 // --- you
 // `who` is the toy that is thinking; what it throws remembers it, so a result can say what got you.
 ouch(x, z, id=0, by=this.who) {
  const h = this.hero; if (this.state !== 'play') return false;
  if (this.untouchable) { if (h.roll > 0 && h.dodged !== (id || 1)) { h.dodged = id || 1; this.stats.close++; this.charge_(9); this.emit('close', {x:h.x, z:h.z}); } return false; }
  h.hp--; h.safe = SAFE; this.stats.hits++; this.streak = 0; const d = hypot(h.x-x, h.z-z) || 1; h.vx = (h.x-x)/d*9; h.vz = (h.z-z)/d*9;
  this.hurtBy = by; this.emit('ouch', {x:h.x, z:h.z, hp:h.hp, by}); if (h.hp <= 0 && this.mode !== 'demo') { this.state = 'down'; this.emit('down', {x:h.x, z:h.z}); } else if (h.hp <= 0) h.hp = this.maxHearts;
  return true;
 }
 // The toy a dart should go for: near, in sight, not behind a crate. `along` narrows it to a cone.
 target(reach=this.def.range+1, along=null, cone=.25) {
  const h = this.hero; let best = null, low = 1e9;
  for (const t of this.toys) {
   if (t.hp <= 0 || t.mode === 'drop') continue; const dx = t.x-h.x, dz = t.z-h.z, d = hypot(dx, dz)-t.r; if (d > reach) continue;
   let score = d; if (along !== null) { const off = abs(turnTo(0, atan2(dz, dx)-along, 9)); if (off > cone+t.r/(d+1)*.6) continue; score = off*8+d*.2; }
   else if (t.type === 'horse') score += .6;
   if (score < low && this.clear(h.x, h.z, t.x, t.z)) { low = score; best = t; }
  }
  return best;
 }
 aimAt(t) {   // a little ahead of where it is going
  const h = this.hero, d = hypot(t.x-h.x, t.z-h.z), lead = d/this.def.pace*.8/STEP; return atan2(t.z+(t.z-t.pz)*lead-h.z, t.x+(t.x-t.px)*lead-h.x);
 }
 shoot(angle, {gold=false, damage=this.def.damage, pierce=this.def.pierce || gold, free=false, small=false, from=.62}={}) {
  const h = this.hero, d = this.def, a = angle+(this.random()-.5)*2*d.spread;
  if (this.darts.length >= SHOTS_MAX) this.darts.shift();
  this.darts.push({x:h.x+cos(a)*from, z:h.z+sin(a)*from, px:h.x+cos(a)*.3, pz:h.z+sin(a)*.3, dx:cos(a), dz:sin(a), pace:d.pace*(gold ? 1.12 : 1), left:d.range, gold, damage, pierce, free, small, bounce:this.has('bounce'), met:null, burst:d.burst || 0});
 }
 fire(angle) {
  const h = this.hero, d = this.def, zoom = h.act > 0 && d.id === 'zip', eye = h.act > 0 && d.id === 'wren', gold = d.id === 'pattern' && h.shots%6 === 5;
  h.cool = 1/(this.rate*(eye ? 1.35 : 1)); h.shots++; h.idle = 0; if (!zoom) h.mag--; this.stats.darts++;
  this.shoot(angle, gold ? {gold, damage:d.damage*3} : {});
  for (const k of this.has('split') ? [-1, 1] : []) this.shoot(angle+k*.24, {damage:d.damage*.16*this.has('split'), free:true, small:true});
  this.emit('shot', {x:h.x+cos(angle)*.9, z:h.z+sin(angle)*.9, a:angle, gold, n:h.shots}); if (h.mag <= 0 && !zoom) this.refill();
 }
 refill() { const h = this.hero; if (h.reload > 0 || h.mag >= this.magMax) return; h.reload = this.def.reload; this.emit('reload'); }
 special() {
  const h = this.hero; if (h.power < 100 || h.act > 0) return; h.power = 0; h.actTick = 0; h.act = {pattern:1.7, zip:4.5, mallow:.5, wren:4.5}[this.def.id]; h.span = h.act;
  this.emit('special', {hero:this.def.id, x:h.x, z:h.z});
  if (this.def.id === 'mallow') { const t = this.target(20), a = this.input.aim ? atan2(this.input.aim[1], this.input.aim[0]) : t ? this.aimAt(t) : h.face; h.face = a; this.roller = {x:h.x+cos(a), z:h.z+sin(a), px:h.x, pz:h.z, dx:cos(a), dz:sin(a), t:4.6, r:1.05, turn:0, met:new Map()}; }
 }
 act(dt) {
  const h = this.hero, id = this.def.id; h.act -= dt; h.actTick -= dt;
  if (id === 'pattern' && h.actTick <= 0) { h.actTick += .2; const n = round((h.span-h.act)/.2); for (let i = 0; i < 12; i++) this.shoot(i*TAU/12+n*TAU/24, {gold:true, damage:1.5, free:true}); this.emit('volley', {x:h.x, z:h.z, n}); }
  if (id === 'zip') for (const t of this.toys) if (t.hp > 0 && t.mode !== 'drop' && hypot(t.x-h.x, t.z-h.z) < t.r+.9 && !(t.rammed > this.clock)) { t.rammed = this.clock+.35; const d = hypot(t.x-h.x, t.z-h.z) || 1, dx = (t.x-h.x)/d, dz = (t.z-h.z)/d; this.strike(t, 1.6, dx, dz, {burst:true}); if (!t.k.boss) { t.kx += dx*7; t.kz += dz*7; } }
  if (h.act <= 0) { h.act = 0; this.emit('spent'); }
 }
 moveHero(dt) {
  const h = this.hero, i = this.input, d = this.def, push = hypot(i.x, i.z), k = push > 1 ? 1/push : 1, mx = i.x*k, mz = i.z*k, on = this.underfoot(h);
  h.px = h.x; h.pz = h.z; h.pface = h.face; h.safe = max(0, h.safe-dt); h.rest = max(0, h.rest-dt); h.cool = max(0, h.cool-dt);
  // A roll pressed a moment too early still counts.
  if (i.roll) { i.roll = false; h.wish = .16; } if ((h.wish = max(0, h.wish-dt)) > 0) { if (h.rest <= 0 && h.roll <= 0) { h.wish = 0; const a = push > .2 ? atan2(mz, mx) : h.face+Math.PI; h.roll = ROLL; h.rollX = cos(a); h.rollZ = sin(a); h.rest = ROLL+this.rollRest; h.dodged = 0; this.emit('roll', {x:h.x, z:h.z, a}); } }
  if (i.special) { i.special = false; this.special(); } if (h.act > 0) this.act(dt);
  let speed = d.speed*(1+.1*this.has('feet')); if (on.paint && h.roll <= 0) speed *= .55; if (h.act > 0) speed *= d.id === 'zip' ? 1.6 : d.id === 'pattern' ? .75 : 1;
  if (h.roll > 0) { h.roll = max(0, h.roll-dt); h.vx = h.rollX*13.5; h.vz = h.rollZ*13.5; if (h.roll === 0) { h.vx = h.rollX*speed; h.vz = h.rollZ*speed; } }
  else { const grip = min(1, dt*(on.paint ? 9 : 16)); h.vx += (mx*speed-h.vx)*grip; h.vz += (mz*speed-h.vz)*grip; }
  h.x += h.vx*dt; h.z += h.vz*dt; if (on.belt && h.roll <= 0) { h.x += on.belt[0]*BELT*dt; h.z += on.belt[1]*BELT*dt; } this.settle(h, HERO_R);
  // Aim: your own direction with a little help, or the nearest toy when you only hold the button.
  let a = null; if (i.aim) { a = atan2(i.aim[1], i.aim[0]); const t = i.exact ? null : this.target(d.range+2, a, .23); if (t) a = this.aimAt(t); } else if (i.fire) { const t = this.target(); a = t ? this.aimAt(t) : null; }
  const firing = i.fire && h.roll <= 0 && !(h.act > 0 && d.id === 'pattern');
  if (a !== null && (i.fire || i.aim)) h.face = turnTo(h.face, a, dt*26); else if (push > .15) h.face = turnTo(h.face, atan2(mz, mx), dt*12);
  h.idle += dt; if (h.reload > 0) { h.reload -= dt; if (h.reload <= 0) { h.reload = 0; h.mag = this.magMax; this.emit('loaded'); } } else if (h.idle > 1.2 && h.mag < this.magMax) this.refill();
  if (firing && h.cool <= 0 && h.mag > 0) { h.reload = 0; if (a !== null) h.face = a; this.fire(h.face); }
 }
 // A dart that is done lies on the floor until someone runs over it.
 rest_(d, back=.3) {
  if (d.free) return; const o = {x:d.x-d.dx*back, z:d.z-d.dz*back, a:this.random()*TAU, born:this.clock, gold:d.gold}; this.settle(o, .2);
  this.floor.push(o); if (this.floor.length > FLOOR_MAX) this.floor.shift();
 }
 moveDarts(dt) {
  const keep = [], eye = this.hero.act > 0 && this.def.id === 'wren';
  for (const d of this.darts) {
   d.px = d.x; d.pz = d.z; const go = d.pace*dt, n = Math.ceil(go/.3); let alive = true;
   for (let k = 0; k < n && alive; k++) {
    d.x += d.dx*go/n; d.z += d.dz*go/n; d.left -= go/n;
    for (const t of this.toys) {
     if (t.hp <= 0 || t.mode === 'drop' || t.y > .9 || hypot(t.x-d.x, t.z-d.z) > t.r+(d.burst ? .3 : .12) || d.met?.has(t.id)) continue;
     if (d.burst) { this.burst(d); alive = false; break; }
     const what = this.strike(t, d.damage, d.dx, d.dz, {gold:d.gold, sure:eye}); (d.met ??= new Set()).add(t.id);
     if (!d.pierce || what === 'clang') { alive = false; this.rest_(d, .5); break; }
    }
    if (!alive) break;
    if (this.solid(d.x, d.z, true)) {
     if (d.bounce > 0) { const x = d.x-d.dx*go/n, z = d.z-d.dz*go/n; if (this.solid(d.x, z, true)) d.dx = -d.dx; if (this.solid(x, d.z, true)) d.dz = -d.dz; d.x = x; d.z = z; d.bounce--; d.left = max(d.left, this.def.range*.6); d.met = null; this.emit('bounce', {x, z}); continue; }
     if (d.burst) this.burst(d); else { this.emit('wall', {x:d.x, z:d.z}); this.rest_(d, .45); } alive = false; break;
    }
    if (d.left <= 0) { if (d.burst) this.burst(d); else this.rest_(d, 0); alive = false; }
   }
   if (alive) keep.push(d);
  }
  this.darts = keep;
 }
 burst(d) {
  this.emit('burst', {x:d.x, z:d.z, r:d.burst, small:d.small}); const sure = this.hero.act > 0 && this.def.id === 'wren';
  for (const t of this.toys) { const dx = t.x-d.x, dz = t.z-d.z, far = hypot(dx, dz)-t.r; if (t.hp <= 0 || far > d.burst) continue; const l = hypot(dx, dz), mix = l > .25 ? [dx/l, dz/l] : [d.dx, d.dz]; this.strike(t, d.damage*(far > d.burst*.6 ? .6 : 1), ...mix, {burst:true, sure}); }
  this.rest_(d, .3);
 }
 moveRoller(dt) {
  const o = this.roller; if (!o) return; o.px = o.x; o.pz = o.z; o.t -= dt; const go = 10.5*dt;
  if (this.wallAt(o.x+o.dx*go, o.z, o.r)) { o.dx = -o.dx; this.emit('bonk', {x:o.x, z:o.z}); } if (this.wallAt(o.x, o.z+o.dz*go, o.r)) { o.dz = -o.dz; this.emit('bonk', {x:o.x, z:o.z}); }
  o.x += o.dx*go; o.z += o.dz*go; this.settle(o, o.r*.8);
  for (const t of this.toys) if (t.hp > 0 && t.mode !== 'drop' && hypot(t.x-o.x, t.z-o.z) < t.r+o.r && !(o.met.get(t.id) > this.clock)) { o.met.set(t.id, this.clock+.45); this.strike(t, 4, o.dx, o.dz, {burst:true}); }
  this.balls = this.balls.filter(b => hypot(b.x-o.x, b.z-o.z) > o.r+b.r); if (o.t <= 0) { this.emit('burst', {x:o.x, z:o.z, r:2}); this.roller = null; }
 }
 wallAt(x, z, r) { const {W, H} = this.map; return abs(x) > W/2-r || abs(z) > H/2-r || this.solid(x, z) || [0, 1, 2, 3, 4, 5, 6, 7].some(i => this.solid(x+cos(i*TAU/8)*r*.8, z+sin(i*TAU/8)*r*.8)); }
 // --- what the toys throw
 ball(x, z, a, pace=6.4, r=.26, life=3.4, bounce=0) { if (this.balls.length > 110) return; this.balls.push({id:++this.ids, by:this.who, x, z, px:x, pz:z, dx:cos(a), dz:sin(a), pace, r, life, bounce}); }
 // A ring on the floor. A big one has `gaps` (half a gap is `gap` radians) to walk through, and dies before the walls.
 shock(x, z, size, pace=7, wide=.34, more={}) { this.shocks.push({id:++this.ids, by:this.who, x, z, d:.3, pd:.3, size, pace, wide, gaps:0, gap:0, a:0, ...more}); this.emit('shock', {x, z, size}); }
 inGap(s, x, z) { return s.gaps > 0 && abs(turnTo(0, (atan2(z-s.z, x-s.x)-s.a)*s.gaps, 9)) < s.gap*s.gaps; }
 moveDanger(dt) {
  const h = this.hero, balls = [];
  for (const b of this.balls) {
   b.px = b.x; b.pz = b.z; b.life -= dt; b.x += b.dx*b.pace*dt; b.z += b.dz*b.pace*dt;
   if (this.solid(b.x, b.z, true)) { if (b.bounce-- > 0) { const x = b.px, z = b.pz; if (this.solid(b.x, z, true)) b.dx = -b.dx; if (this.solid(x, b.z, true)) b.dz = -b.dz; b.x = x; b.z = z; } else { this.emit('fizz', {x:b.x, z:b.z}); continue; } }
   if (b.life <= 0) continue;
   if (hypot(b.x-h.x, b.z-h.z) < b.r+HERO_R*.78) { if (this.ouch(b.x-b.dx, b.z-b.dz, b.id, b.by)) { this.emit('fizz', {x:b.x, z:b.z}); continue; } if (h.act > 0) continue; }
   balls.push(b);
  }
  if (this.state === 'play') this.balls = balls;
  for (const s of this.shocks) { s.pd = s.d; s.d += s.pace*dt; const d = hypot(h.x-s.x, h.z-s.z); if (abs(d-s.d) < s.wide+.1 && s.d < s.size && !this.inGap(s, h.x, h.z)) this.ouch(s.x, s.z, s.id, s.by); }
  this.shocks = this.shocks.filter(s => s.d < s.size);
  for (const o of this.hearts) { o.t -= dt; const d = hypot(o.x-h.x, o.z-h.z); if (d < this.reach+.4 && h.hp < this.maxHearts) { o.x += (h.x-o.x)*min(1, dt*9); o.z += (h.z-o.z)*min(1, dt*9); if (d < .7) { o.t = 0; h.hp++; this.emit('healed', {x:h.x, z:h.z}); } } }
  this.hearts = this.hearts.filter(o => o.t > 0);
  if (this.hand) { this.who = 'hand'; this.sweep(this.hand, dt*.72); }
 }
 // A clock hand hits whoever it passes, toys too. Yours to use.
 sweep(hand, turn, width=.3, toys=true) {
  hand.pa = hand.a; hand.a += turn; const ux = cos(hand.a), uz = sin(hand.a);
  const touch = (o, r) => { const dx = o.x-hand.x, dz = o.z-hand.z, along = dx*ux+dz*uz, off = abs(dx*uz-dz*ux); return along > .5 && along < hand.len && off < width+r; }, h = this.hero;
  if (touch(h, HERO_R*.7)) this.ouch(h.x+uz*Math.sign(turn), h.z-ux*Math.sign(turn), 'hand');
  if (toys) for (const t of this.toys) if (t.hp > 0 && t.mode !== 'drop' && !t.k.boss && t.y < .5 && touch(t, t.r*.7) && !(t.swept > this.clock)) { t.swept = this.clock+1; const s = Math.sign(turn); this.strike(t, 2, -uz*s, ux*s, {burst:true, sure:true}); t.kx -= uz*s*6; t.kz += ux*s*6; }
 }
 moveToys(dt) {
  if (--this.wayAt <= 0) { this.way = this.paths(); this.wayAt = 12; }
  const slow = this.hero.act > 0 && this.def.id === 'wren' ? .32 : 1, wound = this.wound, live = this.toys.filter(t => t.hp > 0);
  for (const t of live) {
   const d = dt*slow*wound; t.px = t.x; t.pz = t.z; t.py = t.y; t.pface = t.face; t.flash = max(0, t.flash-dt); t.wind += d;
   if (t.mode === 'drop') { t.t -= d; if (t.t <= 0) { t.mode = 'walk'; t.t = .3+this.random()*.5; this.emit('land', {id:t.id, x:t.x, z:t.z, boss:!!t.k.boss}); } continue; }
   if (t.dizzy > 0) { t.dizzy -= d; if (t.dizzy <= 0) { t.dizzy = 0; t.mode = 'walk'; t.t = .5; this.emit('rewound', {id:t.id}); } } else { this.who = t.type; MINDS[t.type](this, t, d); }
   const on = this.underfoot(t); if (on.belt && t.y < .1 && !t.k.boss) { t.x += on.belt[0]*DRIFT*d; t.z += on.belt[1]*DRIFT*d; }
   if (t.mode === 'walk' && (t.look = (t.look || 0)-dt) <= 0) { if (hypot(t.x-t.wasX, t.z-t.wasZ) < .2 && !this.clear(t.x, t.z, this.hero.x, this.hero.z, false)) t.slip = 1; t.look = 1; t.wasX = t.x; t.wasZ = t.z; } if (t.slip > 0) t.slip -= dt;
   t.x += t.kx*dt; t.z += t.kz*dt; const fade = Math.exp(-dt*9); t.kx *= fade; t.kz *= fade;
  }
  // Nobody stands inside anybody else, except a toy that is jammed (`slip`): two can wedge each other between crates.
  for (let i = 0; i < live.length; i++) for (let j = i+1; j < live.length; j++) { const a = live[i], b = live[j], dx = b.x-a.x, dz = b.z-a.z, d = hypot(dx, dz) || .01, r = a.r+b.r; if (d >= r || a.slip > 0 || b.slip > 0 || a.y > .4 || b.y > .4 || a.type === 'horse' || b.type === 'horse') continue; const p = (r-d)/2/d, ka = a.k.boss ? 0 : b.k.boss ? 2 : 1, kb = 2-ka; a.x -= dx*p*ka; a.z -= dz*p*ka; b.x += dx*p*kb; b.z += dz*p*kb; }
  for (const t of live) { const hit = t.type === 'horse' ? false : this.settle(t, t.k.boss ? 1 : min(t.r, .48)); t.walled = hit; const h = this.hero, dx = h.x-t.x, dz = h.z-t.z, d = hypot(dx, dz) || .01; if (t.y < .5 && t.hp > 0 && t.mode !== 'drop' && d < t.r+HERO_R*.9 && h.roll <= 0) { const p = (t.r+HERO_R*.9-d)/d*(t.k.boss ? 1 : .6); h.x += dx*p; h.z += dz*p; this.settle(h, HERO_R); } }
  this.toys = this.toys.filter(t => t.hp > 0);
 }
 dizzy(t, time) { t.dizzy = time; t.mode = 'dizzy'; this.emit('dizzy', {id:t.id, x:t.x, z:t.z}); }
 pickUp() {
  const h = this.hero, r = this.reach, left = []; for (const d of this.floor) { const far = hypot(d.x-h.x, d.z-h.z); if (this.clock-d.born > .35 && far < r) { if (h.mag < this.magMax) h.mag++; this.charge_(.9); this.emit('pick', {x:d.x, z:d.z}); } else left.push(d); } if (left.length !== this.floor.length) this.floor = left;
 }
 // --- waves, pads and bosses
 alive() { return this.toys.length+this.queue.length; }
 plan(mix) { const list = Object.entries(mix).flatMap(([type, n]) => Array(n).fill(type)); for (let i = list.length-1; i > 0; i--) { const j = Math.floor(this.random()*(i+1)); [list[i], list[j]] = [list[j], list[i]]; } return list; }
 release(most) { if (this.queue.length && this.toys.length < most && (this.drip = (this.drip || 0)-STEP) <= 0) { this.drip = .28; this.spawn(this.queue.shift()); } }
 rushWave(n) {
  if (n%BOSS_EVERY === 0) { this.boss = this.spawn(PLACES[this.place].boss, 0, -3); return Array(Math.floor(n/BOSS_EVERY)*2-2).fill(0).map((_, i) => ['scuttle', 'pepper', 'hopper'][i%3]); }
  let left = 3+n*1.7+n*n*.16; const open = ['scuttle', ...(n > 1 ? ['pepper'] : []), ...(n > 2 ? ['hopper'] : []), ...(n > 3 ? ['bumper'] : []), ...(n > 5 ? ['twirl'] : [])], list = [];
  while (left >= 1) { const type = open[Math.floor(this.random()*open.length)], cost = TOYS[type].cost; if (cost > left || type !== 'scuttle' && list.filter(x => x === type).length >= 2+n*.35) { list.push('scuttle'); left--; } else { list.push(type); left -= cost; } }
  return list;
 }
 steer(dt) {
  if (this.goal === 'demo') { if (this.alive() < 3) this.spawn(['scuttle', 'scuttle', 'pepper', 'hopper'][Math.floor(this.random()*4)]); return; }
  if (this.rest > 0) { this.rest -= dt; if (this.rest > 0) return; this.next(); return; }
  if (this.goal === 'pads') return this.pads(dt);
  this.release(this.mode === 'rush' ? min(30, 6+this.wave*1.1) : 9);
  if (this.alive()) return;
  if (this.goal === 'boss' || this.goal === 'clear' && this.wave >= MISSIONS[this.mission].waves.length) return this.win();
  this.emit('cleared', {wave:this.wave});
  if (this.mode === 'rush') { this.offers = this.deal(); this.hero.safe = 1; if (this.offers.length) { this.state = 'pick'; this.emit('pick-part', {offers:this.offers}); return; } }
  this.rest = 1.3;
 }
 next() {
  this.wave++; const m = MISSIONS[this.mission];
  if (this.goal === 'boss') { this.boss = this.spawn(m.boss, 0, -3); this.emit('wave', {wave:1, of:1}); return; }
  if (this.goal === 'pads') { this.emit('pad', {n:0}); return; }
  // A new place after every boss, so a long run sees the whole factory.
  if (this.mode === 'rush' && this.wave > 1 && this.wave%BOSS_EVERY === 1) { const p = (this.place+1)%PLACES.length; this.load(PLACES[p].maps[Math.floor(this.wave/BOSS_EVERY/3)%2], p); }
  if (this.mode === 'rush' && this.wave%BOSS_EVERY === 0) this.load(PLACES[this.place].maps[2], this.place);
  this.queue = this.mode === 'rush' ? this.rushWave(this.wave) : this.plan(m.waves[this.wave-1]); this.size = this.alive(); this.emit('wave', {wave:this.wave, of:this.mode === 'rush' ? 0 : m.waves.length});
 }
 deal() { const open = PARTS.filter(p => this.has(p.id) < PART_MAX), out = []; while (out.length < 3 && open.length) out.push(open.splice(Math.floor(this.random()*open.length), 1)[0].id); return out; }
 choose(id) {
  if (this.state !== 'pick' || !this.offers.includes(id)) return false; this.parts[id] = this.has(id)+1; const h = this.hero;
  if (id === 'heart') h.hp = this.maxHearts; h.mag = this.magMax; h.reload = 0; this.offers = null; this.state = 'play'; this.rest = .9; this.emit('part', {id, n:this.parts[id]}); return true;
 }
 pads(dt) {
  const h = this.hero, [x, z] = this.map.pads[this.pad], on = hypot(h.x-x, h.z-z) < PAD_R; this.padOn = on;
  if (on) { this.charge += dt/PAD_TIME; if (this.charge >= 1) { this.charge = 0; this.pad++; this.emit('powered', {x, z, n:this.pad}); this.charge_(20); if (this.pad >= this.map.pads.length) { for (const t of this.toys) if (t.hp > 0) this.pop(t); this.toys = []; this.queue = []; this.balls = []; return this.win(); } this.emit('pad', {n:this.pad}); } }
  // The more pads are lit, the more toys notice.
  const mix = MISSIONS[this.mission].mix, most = 3+this.pad*2; if (this.toys.length < most && (this.drip = (this.drip ?? 0)-dt) <= 0) { this.drip = 1.5-.25*this.pad; if (!this.bag?.length) this.bag = this.plan(mix); this.spawn(this.bag.pop()); }
 }
 win() { if (this.state !== 'play') return; this.state = 'won'; this.balls = []; this.shocks = []; this.emit('won', {...this.stats}); }
 step() {
  const dt = STEP; if (this.state === 'pick') return; this.clock += dt;
  if (this.state === 'play') {
   this.time += dt; this.streakTime -= dt; if (this.streakTime <= 0) this.streak = 0;
   this.moveHero(dt); this.pickUp(); this.moveDarts(dt); this.moveRoller(dt); this.moveToys(dt); if (this.state === 'play') this.moveDanger(dt); if (this.state === 'play') this.steer(dt);
  } else { const h = this.hero; h.px = h.x; h.pz = h.z; h.pface = h.face; for (const t of this.toys) { t.px = t.x; t.pz = t.z; t.py = t.y; t.pface = t.face; } for (const o of [...this.darts, ...this.balls]) { o.px = o.x; o.pz = o.z; } this.moveDarts(dt); }
 }
}
export {warned};
