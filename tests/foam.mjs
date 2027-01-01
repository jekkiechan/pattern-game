// Foam Rush without a browser: every mission with every hero, the Endless Rush, and the rules players are told.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Game, STEP, PAD_TIME} from '../src/foamrush/engine.js';
import {bot} from '../src/foamrush/bot.js';
import {HEROES, TOYS, PARTS, PART_MAX, MISSIONS, PLACES, MAX_HITS, KEY_HIT, BOSS_EVERY, owns, starsFor, countStars, nextMission, readMap} from '../src/foamrush/config.js';
import {SAVED_HEROES, STOPS, readFoam} from '../src/foamrush/save.js';
import {SLOTS, validateProgress} from '../src/shared/save-data.js';

const finite = g => [g.hero, ...g.toys, ...g.darts, ...g.balls, ...g.shocks, ...g.floor].every(o => Number.isFinite(o.x) && Number.isFinite(o.z));
// Plays until it ends. Returns the game; `seen` holds every kind of event that happened.
function play(options, skill, seconds=240, each) {
 const g = new Game(options), seen = new Set(); let n = 0;
 while (!['won', 'down'].includes(g.state) && n++ < seconds*60) {
  if (g.state === 'pick') g.choose(g.offers[Math.floor(g.random()*g.offers.length)]); bot(g, skill); g.step(); each?.(g);
  for (const e of g.events) seen.add(e.kind); g.events.length = 0; if (n%30 === 0) assert(finite(g), 'every place is a number');
 }
 return Object.assign(g, {seen});
}

// --- what is written down agrees with itself
assert.equal(STOPS, MISSIONS.length); assert.deepEqual(SAVED_HEROES, HEROES.map(h => h.id)); assert.equal(HEROES[0].id, 'pattern', 'THE PATTERN is always first'); assert.equal(HEROES[0].needs, null);
assert.equal(new Set(PARTS.map(p => p.id)).size, PARTS.length); assert(HEROES.slice(1).every(h => MISSIONS[h.needs.mission])); assert(SLOTS.includes('foamRush'));
const icons = readFileSync(new URL('../assets/ui/icons.svg', import.meta.url), 'utf8'); for (const p of PARTS) assert(icons.includes(`id="${p.icon}"`), p.icon);
const schema = readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8'); for (const slot of SLOTS) assert.equal(schema.split(`'${slot}'`).length, 3, `${slot} in both database rules`);
// The guide tells players these numbers.
const guide = readFileSync(new URL('../how-to-play.html', import.meta.url), 'utf8'), section = guide.slice(guide.indexOf('<section id="foamrush"'), guide.indexOf('<section id="climber"'));
assert(section.includes(`Get hit ${MAX_HITS} times or less`) && section.includes(`every <b>${BOSS_EVERY}</b> waves`) && KEY_HIT === 2 && PART_MAX === 3); for (const h of HEROES) assert(section.includes(h.id === 'pattern' ? 'THE PATTERN' : h.name) && section.includes(h.blaster), h.name);
for (const h of HEROES.slice(1)) assert(section.includes(`mission ${h.needs.mission+1} for <b>${h.name}</b>`), `${h.name} is won where the guide says`);

// --- saves: nothing odd gets in, nothing earned gets lost
assert.deepEqual(readFoam(null), readFoam({})); assert.deepEqual(readFoam({stars:[7, 99, -1, 'x', 3.5], hero:'dragon', best:-4}).stars.length, 9); assert.equal(readFoam({hero:'dragon'}).hero, 'pattern');
const kept = {version:1, stars:[7, 3, 1, 1, 0, 0, 0, 0, 0], hero:'zip', best:12, sound:false, reduced:true, low:true}; assert.deepEqual(validateProgress('foamRush', kept), readFoam(kept)); for (const [k, v] of Object.entries(kept)) assert.deepEqual(readFoam(kept)[k], v, k);
assert(readFoam({stars:[99, 255, -3, null, 'a']}).stars.every(n => Number.isInteger(n) && n >= 0 && n <= 7));
assert.equal(nextMission([0, 0, 0, 0, 0, 0, 0, 0, 0]), 0); assert.equal(nextMission([7, 1, 0, 0, 0, 0, 0, 0, 0]), 2); assert(!owns(HEROES[1], [7, 0]) && owns(HEROES[1], [0, 1]));
assert.equal(countStars(starsFor(0, {hits:0, keys:99, time:10})), 3); assert.equal(starsFor(0, {hits:9, keys:0, time:10}), 1, 'finishing is always a star'); assert.equal(starsFor(2, {hits:0, keys:0, time:999}), 3);

// --- rooms: you can walk to every pad and every corner
for (const {maps, name} of PLACES) for (const id of maps) {
 const {W, H, tiles, start, pads} = readMap(id), at = (x, z) => Math.floor(z+H/2)*W+Math.floor(x+W/2), seen = new Set([at(...start)]), todo = [...seen];
 while (todo.length) { const i = todo.pop(); for (const j of [i%W ? i-1 : -1, (i+1)%W ? i+1 : -1, i-W, i+W]) if (tiles[j] && !tiles[j].solid && !seen.has(j)) { seen.add(j); todo.push(j); } }
 assert.equal(seen.size, tiles.filter(t => !t.solid).length, `${name} ${id} has no closed corner`); assert(pads.every(p => seen.has(at(...p)))); }

// --- the rules
{ // The same presses give the same game, to the last dart.
 const run = () => { const g = play({mission:3, hero:'zip', seed:5}, .6, 20); return JSON.stringify([g.time, g.hero, g.toys.map(t => [t.type, t.x, t.z, t.hp]), g.darts, g.stats]); }; assert.equal(run(), run());
}
const quiet = (options={}) => { const g = new Game({mission:0, seed:3, ...options}); g.rest = 1e9; g.events.length = 0; return g; }, toy = (g, type, x, z, face) => { const t = g.spawn(type, x, z, {face}); t.mode = 'walk'; return t; };
{ // A dart in the key hits twice as hard; a tin front stops it.
 const g = quiet(), t = toy(g, 'scuttle', 0, -3, -Math.PI/2); const before = t.hp; g.strike(t, 1, 0, -1); assert.equal(before-t.hp, 2); t.face = Math.PI/2; const then = t.hp; g.strike(t, 1, 0, -1); assert.equal(then-t.hp, 1);
 const b = toy(g, 'bumper', 2, -3, Math.PI/2), full = b.hp; assert.equal(g.strike(b, 1, 0, -1), 'clang'); assert.equal(b.hp, full); b.face = -Math.PI/2; g.strike(b, 1, 0, -1); assert.equal(full-b.hp, 2);
}
{ // Rolling takes you through a ball; standing there costs one heart, never more.
 for (const roll of [true, false]) { const g = quiet(); g.hero.safe = 0; g.who = 'pepper'; g.ball(g.hero.x+2, g.hero.z, Math.PI, 6); g.ball(g.hero.x+2.3, g.hero.z, Math.PI, 6); g.input.x = 1; for (let i = 0; i < 60; i++) { if (roll && i === 2) g.input.roll = true; g.step(); } assert.equal(g.stats.hits, roll ? 0 : 1); assert.equal(g.hero.hp, g.def.hearts-(roll ? 0 : 1)); if (!roll) assert.equal(g.hurtBy, 'pepper', 'the result can say what hit you'); }
}
{ // Every sixth dart is gold, a tap blasts once, an empty blaster fills itself and darts can be picked up.
 const g = quiet(); toy(g, 'bumper', 0, -4, Math.PI/2); g.input.fire = true; for (let i = 0; i < 90; i++) { g.step(); } const shots = g.events.filter(e => e.kind === 'shot'); assert(shots.length >= 6, 'darts fly'); assert.deepEqual(shots.map(e => !!e.gold).slice(0, 6), [false, false, false, false, false, true]);
 g.input.fire = false; for (let i = 0; i < 60*4; i++) g.step(); assert.equal(g.hero.mag, g.magMax);
}
{ // Every toy can walk up a belt: a Twirl once stood on one for good, and the wave never ended.
 for (const type of Object.keys(TOYS).filter(t => TOYS[t].speed && !TOYS[t].boss)) { const g = new Game({mission:1, seed:4}); g.rest = 1e9; g.load('dock2', 0); Object.assign(g.hero, {x:9, z:5.5, hp:99}); const t = toy(g, type, -9, 5.5, 0); let near = 99; for (let i = 0; i < 60*25 && near > 9; i++) { g.hero.x = 9; g.hero.z = 5.5; g.step(); near = Math.min(near, Math.hypot(t.x-9, t.z-5.5)); } assert(near <= 9, `${type} walks up a belt (${near.toFixed(1)} away)`); }
}
{ // A difficulty is how soon and how many, never harder hits or tougher toys: a toy has the same strength everywhere.
 for (const [type, k] of Object.entries(TOYS)) for (const options of [{mission:0}, {mission:8}, {mode:'rush'}]) { const g = new Game(options); g.wave = 30; assert.equal(g.spawn(type, 0, -3).hp, k.hp); }
 const g = new Game({mode:'rush'}); g.wave = 5; assert.equal(g.wound, 1); g.wave = 6; assert(g.wound > 1);
}
{ // Parts: three different ones on offer, three of each at most, and choosing twice does nothing.
 const g = new Game({mode:'rush', seed:9}); for (let i = 0; i < 60; i++) { g.state = 'pick'; g.offers = g.deal(); assert.equal(new Set(g.offers).size, g.offers.length); if (!g.offers.length) break; const id = g.offers[0]; assert(g.choose(id)); assert(!g.choose(id)); } assert(Object.values(g.parts).every(n => n <= PART_MAX));
}

// --- every mission can be finished by every hero, by a careful player and by a beginner
const report = []; let careful = 0, beginner = 0, games = 0;
for (let mission = 0; mission < MISSIONS.length; mission++) for (const {id:hero} of HEROES) for (const seed of [11, 42]) {
 const a = play({mission, hero, seed}, 1), b = play({mission, hero, seed}, 0); games++; assert.notEqual(a.state, 'play', `${MISSIONS[mission].name} with ${hero} came to an end`); assert.notEqual(b.state, 'play', `${MISSIONS[mission].name} with ${hero} came to an end`);
 if (a.state === 'won') { careful++; assert(a.time > 8 && a.time < 200); } if (b.state === 'won') beginner++; if (b.state === 'down') assert(b.hurtBy, 'a loss has a cause'); report.push([mission, hero, a.state === 'won', b.state === 'won', a.stats.hits, a.time]);
}
for (let mission = 0; mission < MISSIONS.length; mission++) for (const {id:hero} of HEROES) assert(report.some(r => r[0] === mission && r[1] === hero && r[2]), `${MISSIONS[mission].name} can be won with ${hero}`);
assert(careful >= games*.95, `careful play wins (${careful} of ${games})`); assert(beginner >= games*.6, `a beginner gets through (${beginner} of ${games})`); assert(report.filter(r => r[0] < 2).every(r => r[3]), 'nobody is stuck on the first two missions');

// --- Endless: it always ends, a better player gets further, and THE PATTERN is the strongest, by a little
const rush = (hero, skill, seeds) => { let sum = 0; for (let seed = 1; seed <= seeds; seed++) { const g = play({mode:'rush', hero, seed:seed*31}, skill, 60*20); assert.equal(g.state, 'down', `${hero} seed ${seed}: an Endless Rush ends`); sum += g.wave; } return sum/seeds; };
const waves = Object.fromEntries(HEROES.map(h => [h.id, [rush(h.id, 0, 10), rush(h.id, .4, 10)]])), total = Object.fromEntries(Object.entries(waves).map(([id, w]) => [id, w[0]+w[1]]));
for (const [id, [low, high]] of Object.entries(waves)) { assert(low >= 4, `${id}: a beginner sees a few waves (${low})`); assert(high > low, `${id}: playing better pays (${low}, ${high})`); }
const order = Object.entries(total).sort((a, b) => b[1]-a[1]); assert.equal(order[0][0], 'pattern', `THE PATTERN is the strongest: ${JSON.stringify(waves)}`); assert(order.at(-1)[1] > order[0][1]*.45, `no hero is left behind: ${JSON.stringify(waves)}`);
assert(STEP === 1/60 && PAD_TIME > 3);
console.log(`Foam Rush checks passed: ${games*2} missions (careful ${careful}/${games}, beginner ${beginner}/${games}); Endless waves ${Object.entries(waves).map(([id, w]) => `${id} ${w.map(n => n.toFixed(1)).join('/')}`).join(', ')}.`);
