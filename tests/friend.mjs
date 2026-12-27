// Two players, two devices, one battle: played here over a bad network, without a page.
import assert from 'node:assert/strict';
import * as steady from '../src/beybattle/steady-math.js';
import {Match, STEP, GATES, rng} from '../src/beybattle/engine.js';
import {Lockstep, encode, decode, digest, fingerprint, delayFor, TURN} from '../src/beybattle/friend-lockstep.js';
import {mirrorMatch, mirrorEvent} from '../src/beybattle/friend-view.js';
import {FriendMatch} from '../src/beybattle/friend-match.js';
import {tileOf} from '../src/beybattle/signature-rules.js';

// --- arithmetic that cannot depend on the browser
{
 const next = rng(5), near = (a, b, e) => assert(Math.abs(a-b) <= e, `${a} ${b}`);
 for (let i = 0; i < 200000; i++) {
  const a = (next()-.5)*400, b = (next()-.5)*20, c = (next()-.5)*20;
  near(steady.sin(a), Math.sin(a), 3e-16); near(steady.cos(a), Math.cos(a), 3e-16); near(steady.atan2(b, c), Math.atan2(b, c), 2e-15); near(steady.exp(b)/Math.exp(b), 1, 1e-15); near(steady.hypot(b, c), Math.hypot(b, c), 1e-14);
 }
 // The engine must never go back to the browser's own versions.
 const {readFile} = await import('node:fs/promises');
 for (const file of ['engine', 'roster', 'steady-math', 'friend-lockstep']) assert(!/Math\.(sin|cos|tan|atan2?|asin|acos|exp|expm1|log\w*|pow|hypot|cbrt|sinh|cosh|tanh)\b|\*\*/.test((await readFile(new URL(`../src/beybattle/${file}.js`, import.meta.url), 'utf8')).replace(/\/\/.*/g, '')), file+' uses arithmetic that differs between browsers');
 assert.equal(fingerprint(), fingerprint());
}

// --- a second player in place of the AI
{
 const m = new Match(0, 1, {versus:true, difficulty:'master', seed:4}); m.launch(1, .2);
 assert.deepEqual(m.blades.map(b => b.energy), [14, 0], 'each player has their own launch'); assert.deepEqual(m.blades.map(b => b.stats.cleanLaunches), [1, 0]);
 while (m.state === 'playing') m.step(); assert.deepEqual(m.blades.map(b => b.stats.dashes+b.stats.guards+b.stats.specials), [0, 0], 'nobody presses for a person');
 const solo = new Match(0, 1, {seed:4}); solo.launch(1); assert.equal(solo.blades[1].energy, 6, 'a computer rival launches as before');
}

// --- the guest's mirror
{
 for (const g of GATES) assert(GATES.some(h => Math.abs(Math.cos(h)+Math.cos(g)) < 1e-9 && Math.abs(Math.sin(h)-Math.sin(g)) < 1e-9), 'the gates look the same in the mirror');
 const m = new Match(3, 8, {versus:true}), v = mirrorMatch(m); m.launch(); m.dash(0); m.step();
 assert.equal(v.blades[0].id, 8); assert.equal(v.blades[0].x, -m.blades[1].x); assert.equal(v.blades[0].z, m.blades[1].z); assert.equal(v.blades[1].vx, -m.blades[0].vx);
 assert(v.blades[0].x < 0, 'the guest starts on the left too'); assert.equal(v.time, m.time); assert.equal(v.lock, null);
 assert.deepEqual(mirrorEvent({type:'lock-end', winner:0, x:2, z:1, push:[3, 5]}), {type:'lock-end', winner:1, x:-2, z:1, push:[5, 3]}); assert.equal(mirrorEvent({type:'finish', winner:null, loser:null}).winner, null);
 m.startLock(1, 0); m.mash(0); assert.equal(v.lockLead(), -m.lockLead()); assert.deepEqual(v.lock.push, [0, 1]);
 m.blades[0].spin = 0; m.lock = null; m.step(); assert.equal(m.winner, 1); assert.equal(v.winner, 0);
 // What the top-tier moves leave on the floor turns round with everything else, so the guest runs from the right shadow.
 const play = id => { const m = new Match(id, 6, {versus:true}), v = mirrorMatch(m); m.launch(); m.blades[0].energy = 100; m.special(0); return {m, v, mine:m.blades[0], seen:v.blades[1], foe:m.blades[1]}; };
 { const {m, seen, mine, foe} = play(31); for (let k = 0; k < 240; k++) { foe.vx = 3; m.step(); } assert(mine.tiles.length > 1); seen.tiles.forEach((o, k) => { assert(Math.abs(o.x+mine.tiles[k].x) < 1e-9 && o.z === mine.tiles[k].z); const t = tileOf(o.x, o.z); assert(Math.abs(t.x-o.x) < 1e-6 && Math.abs(t.z-o.z) < 1e-6, 'a gold tile lands on a tile in the mirror'); }); }
 { const {m, seen, mine} = play(20); for (let k = 0; k < 600 && !mine.rocks.length; k++) m.step(); assert(mine.rocks.length); assert.equal(seen.rocks[0].x, -mine.rocks[0].x); assert.equal(seen.rocks[0].z, mine.rocks[0].z); assert.equal(seen.rocks[0].t, mine.rocks[0].t); }
 { const {m, seen, mine} = play(22); for (let k = 0; k < 60; k++) m.step(); assert.equal(seen.lap, -mine.lap); assert(Math.abs(Math.cos(seen.turn)+Math.cos(mine.turn)) < 1e-9 && Math.abs(Math.sin(seen.turn)-Math.sin(mine.turn)) < 1e-9, 'the gates still ahead are on the guest\u2019s side of the rim too'); }
}

// --- hostile or broken packets do nothing worse than nothing
{
 for (const raw of [null, 7, 'x', {}, [NaN, 'a', 1e99], [[1/0, 'q'], [[9, 0], [1, ['a', null]], null, [3]], -4], [[1e9, -1e9], Array(500).fill([1, 0]), 50]]) {
  const d = decode(raw); assert(d.presses.length <= 4 && d.taps >= 0 && d.taps <= 4); if (d.steer) assert(Math.abs(d.steer.x) <= 20 && Math.abs(d.steer.z) <= 20);
 }
 assert.equal(encode({}), 0); assert.deepEqual(decode(encode({steer:{x:1.239, z:-2}, presses:[{kind:'dash', at:null}, {kind:'guard', at:null}], taps:2})), {steer:{x:1.24, z:-2}, presses:[{kind:'dash', at:null}, {kind:'guard', at:null}], taps:2});
 const l = new Lockstep(new Match(0, 1, {versus:true}), 0, 3);
 for (const junk of [null, [], [1, 2, 3], ['a', 0, 0, []], [-1, 0, 0, []], [0, 0, 1.5, [1]], [1e9, 1, 900, [0, 0]], [0, NaN, 0, []]]) l.receive(junk);
 assert.equal(l.got, 3); assert.equal(l.acked, 3, 'they cannot confirm what was never sent');
 assert(delayFor(10) === 2 && delayFor(60) === 3 && delayFor(300) <= 7);
}

// --- two whole devices. Virtual time; every packet may be late, lost, doubled or overtaken.
function devices({trip=60, jitter=20, loss=.05, seed=1, fps=[60, 60], blades=[4, 31], drag=[1, 1]}={}) {
 const luck = rng(seed); let clock = 0; const mail = [], late = () => trip/2+luck()*jitter;
 const sides = [0, 1].map(i => {
  const log = {starts:0, launches:0, resets:0, left:0}, m = new FriendMatch({host:i === 0, name:['Uncle', 'Nephew'][i], blade:blades[i], now:() => clock+i*5e6, random:rng(seed*7+i), on:{change() {}, start() { log.starts++; }, launch() { log.launches++; }, reset() { log.resets++; }, left() { log.left++; }}});
  return {m, log, acc:0, due:0, last:0, frames:0, dt:1000/fps[i], drag:drag[i], paused:false, auto:true, luck:rng(seed*31+i)};
 });
 const wire = i => ({sure(msg) { const copy = JSON.stringify(msg); sides[i].order = Math.max(sides[i].order || 0, clock+late()); mail.push({at:sides[i].order, to:1-i, copy, sure:true}); }, fast(msg) { const copy = JSON.stringify(msg); for (let n = luck() < .02 ? 2 : 1; n--;) if (luck() >= loss) mail.push({at:clock+late(), to:1-i, copy}); }});
 const join = () => sides.forEach((s, i) => s.m.attach(wire(i))), cut = () => { mail.length = 0; sides.forEach(s => s.m.detach()); };
 function frame(s) {
  const {m} = s, dt = Math.min(.08, (clock-s.last)/1000); s.last = clock; s.frames++;
  if (m.raw?.state === 'playing' && !s.paused) {
   if (s.auto && s.luck() < .12) m.press(['dash', 'guard', 'special'][Math.floor(s.luck()*3)], s.luck() < .5 ? {x:s.luck()*8-4, z:s.luck()*8-4} : null);
   if (s.auto) { m.steer(s.luck() < .5 ? {x:s.luck()*9-4.5, z:s.luck()*9-4.5} : null); if (m.raw.lock && s.luck() < .15) m.tap(); }
   s.acc += dt*m.sync.pace*s.drag; for (let n = 0; s.acc >= STEP && n < 10; n++) { if (!m.step()) { s.acc = 0; break; } s.acc -= STEP; }
  }
  m.pump(dt); if (m.raw?.state === 'over') m.finish();
 }
 const run = (ms, until) => { for (const end = clock+ms; clock < end;) {
  clock += 1; mail.filter(x => x.at <= clock).forEach(x => { mail.splice(mail.indexOf(x), 1); const m = sides[x.to].m; if (m.wire) x.sure ? m.heard(JSON.parse(x.copy)) : m.fast(JSON.parse(x.copy)); });
  for (const s of sides) if (clock >= s.due && !s.asleep) { s.due = clock+s.dt; frame(s); }
  if (until?.()) return true; } return !until; };
 const all = f => sides.every(s => f(s.m)), over = () => all(m => m.raw?.state === 'over');
 return {sides, a:sides[0], b:sides[1], run, join, cut, all, over, start() { sides.forEach(s => s.m.ready()); assert(run(3000, () => all(m => m.raw?.state === 'ready' && m.iAmReady === false)), 'a round is dealt'); sides[0].m.rip(.97); sides[1].m.rip(.4); assert(run(3000, () => all(m => m.raw.state !== 'ready')), 'both have launched'); }, now:() => clock};
}
const same = d => { const [x, y] = d.sides.map(s => s.m.raw); assert.equal(digest(x), digest(y), 'both devices hold the same battle'); assert.equal(x.winner, y.winner); assert.deepEqual(x.blades.map(b => b.stats), y.blades.map(b => b.stats)); };
const NETS = {'same Wi-Fi':{trip:8, jitter:4, loss:0}, 'two homes':{trip:50, jitter:20, loss:.02}, 'busy mobile':{trip:120, jitter:90, loss:.12, fps:[60, 30]}, 'across the world':{trip:260, jitter:40, loss:.03, fps:[120, 60]}, 'slow phone':{trip:40, jitter:15, loss:.02, fps:[60, 17], drag:[1, .93]}};
const seen = {};
for (const [name, net] of Object.entries(NETS)) for (let seed = 1; seed <= 3; seed++) {
 const d = devices({...net, seed, blades:[seed*5, 31-seed]}); d.join(); d.run(2500); assert(d.all(m => m.friend && m.fits), 'they met'); assert.equal(d.b.m.friend.name, 'Uncle');
 let rounds = 0; while (!d.a.m.score.some(s => s >= 2) && rounds < 8) {
  const was = [...d.a.m.score], began = d.now(); d.start(); rounds++; assert(d.run(200000, d.over), name+' finishes'); same(d); d.run(300);
  assert.deepEqual(d.a.m.score, d.b.m.score); const w = d.a.m.raw.winner; if (w !== null) was[w]++; assert.deepEqual(d.a.m.score, was);
  const played = d.now()-began, held = d.sides.map(s => s.m.me.held); (seen[name] ??= []).push({delay:d.a.m.game.delay, stall:Math.max(...held)/played});
 }
 assert.equal(d.a.log.starts, rounds); assert.equal(d.b.log.launches, rounds); assert.deepEqual(d.a.m.tally, d.b.m.tally); assert.equal(d.a.m.tally[0]+d.a.m.tally[1], 1); assert.deepEqual(d.a.m.mine(d.a.m.tally), d.b.m.mine(d.b.m.tally).reverse());
 d.start(); assert.deepEqual(d.b.m.game.score, [0, 0], 'a rematch starts level'); assert.equal(d.b.m.game.round, 1);
}
// All eight top-tier moves over a bad line: tiles, rocks, chains and gates come out the same on both devices.
{
 const used = new Set();
 for (const [j, blades] of [[31, 32], [30, 22], [21, 19], [20, 26]].entries()) {
  const d = devices({...NETS['busy mobile'], seed:20+j, blades}); d.join(); d.run(2500); d.start();
  assert(d.run(200000, () => { d.sides.forEach(s => s.m.raw.blades.forEach(b => b.specialTime > 0 && used.add(b.specialType))); return d.over(); }), 'top-tier battle finishes'); same(d);
 }
 assert.deepEqual([...used].sort(), ['dragon', 'drive', 'hole', 'jaws', 'orbit', 'pattern', 'thorns', 'void'], 'every top-tier move was used');
}
const summary = Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, {inputDelayMs:Math.round(v.reduce((n, r) => n+r.delay, 0)/v.length*TURN*STEP*1000), waiting:(v.reduce((n, r) => n+r.stall, 0)/v.length*100).toFixed(1)+'%'}]));
// A phone that cannot keep up holds the other one back by that much; a slow network alone must not.
for (const k of Object.keys(NETS)) assert(parseFloat(summary[k].waiting) < (k === 'slow phone' ? 7 : 4), k+' should run smoothly '+JSON.stringify(summary));

// --- pausing stops both, and the other one knows why
{
 const d = devices({seed:9}); d.join(); d.run(2500); d.start(); d.run(3000);
 d.b.paused = true; d.b.m.set({paused:true}); d.run(1500); const t = d.a.m.raw.time; d.run(4000);
 assert(d.a.m.raw.time-t < .01, 'the battle waits'); assert.equal(d.a.m.waiting, 'paused'); assert(d.a.m.me.held < 400, 'a pause is not a slow line');
 d.b.paused = false; d.b.m.set({paused:false}); d.run(1000); assert.equal(d.a.m.waiting, null); assert(d.a.m.raw.time > t); assert(d.run(200000, d.over)); same(d);
}
// --- the line drops in the middle, or a phone sleeps, and the same battle goes on
{
 const d = devices({seed:12, loss:.1}); d.join(); d.run(2500); d.start(); d.run(4000); d.cut(); const n = d.a.m.game.n; d.run(5000);
 assert.equal(d.a.m.waiting, 'lost'); d.join(); d.run(2000); assert.equal(d.a.m.game.n, n); assert.equal(d.a.m.waiting, null);
 d.b.asleep = true; d.run(9000); assert.equal(d.a.m.waiting, 'away'); d.b.asleep = false; d.b.last = d.now(); assert(d.run(200000, d.over)); same(d); assert.equal(d.b.log.starts, 1);
}
// The line drops between deciding to start and starting.
{ const d = devices({seed:13}); d.join(); d.run(1000); d.sides.forEach(s => s.m.ready()); d.run(20); d.cut(); d.join(); assert(d.run(3000, () => d.all(m => m.raw?.state === 'ready'))); d.a.m.rip(.5); d.cut(); d.join(); d.b.m.rip(.5); assert(d.run(3000, () => d.all(m => m.raw.state === 'playing'))); assert(d.run(200000, d.over)); same(d); }
// --- a friend whose page reloads starts afresh; a friend who leaves is gone
{
 const d = devices({seed:14}); d.join(); d.run(1000); d.start(); d.run(2000); d.b.m = new FriendMatch({host:false, name:'Nephew', blade:0, now:() => d.now(), on:{change() {}, start() {}, launch() {}, reset() {}, left() {}}}); d.join(); d.run(500);
 assert.equal(d.a.log.resets, 1); assert.equal(d.a.m.game, null); d.start(); assert(d.run(200000, d.over)); same(d); d.b.m.leave(); d.run(500); assert.equal(d.a.log.left, 1);
}
// --- an old copy of the game never starts a battle; two battles that part are played again
{
 const d = devices({seed:15}); d.b.m.me.v = 'old'; d.join(); d.run(500); d.sides.forEach(s => s.m.ready()); d.run(1500); assert(!d.a.m.fits && !d.b.m.fits); assert.equal(d.a.m.game, null);
 const e = devices({seed:16}); e.join(); e.run(500); e.start(); e.run(2000); e.b.m.raw.blades[0].spin -= 1; const before = e.a.m.game.n; assert(e.run(4000, () => e.all(m => m.game.n > before))); assert.deepEqual(e.a.m.game.score, [0, 0]); assert.equal(e.a.m.game.round, 1); e.a.m.rip(.5); e.b.m.rip(.5); assert(e.run(200000, e.over)); same(e);
}
// Names are shown on the other device, so markup never gets through.
{ const d = devices({seed:17}); d.b.m.me.name = '" onx=`<img&'; d.b.m.me.blade = 999; d.join(); d.run(300); assert(!/[<>&"`]/.test(d.a.m.friend.name) && d.a.m.friend.name.length <= 20); assert.equal(d.a.m.friend.blade, 0);
 for (const odd of ['map', '5', 'length', 1.5, -1, null]) { d.b.m.set({blade:odd, rip:[1, 1e999]}); d.run(300); assert.equal(d.a.m.friend.blade, 0); assert(d.a.m.friend.rip[1] <= 1); } }
console.log('Friend battles passed: same result on both devices over 5 networks, pause, lost line, sleep, reload, old copies, hostile packets, mirror and steady arithmetic.', JSON.stringify(summary));
