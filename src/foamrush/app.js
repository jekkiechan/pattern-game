// Saves, screens and words. The simulation is engine.js; this file starts it, feeds it what the thumbs do and keeps the score.
import {HEROES, HERO_BARS, TOYS, PARTS, PART_MAX, PLACES, MISSIONS, MAX_HITS, BOSS_EVERY, heroOf, owns, starsFor, thirdStar, countStars, nextMission} from './config.js';
import {Game, STEP} from './engine.js';
import {View} from './view.js';
import {FlatView} from './flat.js';
import {Sound} from './sound.js';
import {Controls} from './controls.js';
import {SLOT, readFoam} from './save.js';
import {icon, starRow} from '../shared/icons.js';

async function main() {
const $ = id => document.getElementById(id), face = id => `assets/foam/${id}.webp?v=1`, toyFace = id => `assets/foam/toy-${id}.webp?v=1`;
const accounts = await window.patternAccountsReady, raw = accounts.read(SLOT, null), fresh = !raw;
const save = readFoam(raw || {reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}); if (!owns(heroOf(save.hero), save.stars)) save.hero = 'pattern';
const sound = new Sound();
let view, tab = 'play', game = null, paused = false, last = 0, left = 0, dirty = true, toastLeft = 0, coachLeft = 0, shownHero = save.hero, lesson = null, run = 0, warned = false;
const playing = () => !$('play-screen').hidden, live = () => playing() && !paused && game?.state === 'play';
// A new version may reload the page here, and only here.
window.patternAtRest = () => !playing() && tab === 'play';
window.foamRush = {get game() { return game; }, get view() { return view; }, get tab() { return tab; }};   // for the browser tests

function store() {
 if (accounts.write(SLOT, save)) return; $('save-note').textContent = accounts.user ? 'Saving is off on this device. Keep this tab open until your trainer syncs.' : 'Saving is off. Your stars last for this visit.'; $('save-note').classList.add('storage-notice');
}
const announce = text => { $('game-status').textContent = text; };
function toast(text, secs=1.3) { const t = $('toast'); t.textContent = text; t.hidden = false; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; toastLeft = secs; announce(text); }
function coach(text, {secs=5, toy=null, point=null}={}) {
 $('coach-words').textContent = text; $('coach-face').hidden = !toy; if (toy) $('coach-face').src = toyFace(toy); $('coach').hidden = false; coachLeft = secs; announce(text);
 document.querySelectorAll('.point').forEach(e => e.classList.remove('point')); if (point) $(point).classList.add('point');
}
function hush() { $('coach').hidden = true; coachLeft = 0; document.querySelectorAll('.point').forEach(e => e.classList.remove('point')); }

// --- switches
const SWITCHES = {sound:['sound', 'Sound'], motion:['motion', 'Motion'], gauge:['gauge', 'Full effects']};
function settings() {
 document.body.classList.toggle('reduced-motion', save.reduced); if (view) view.motion = !save.reduced;
 for (const b of document.querySelectorAll('[data-switch]')) { const on = {sound:save.sound, motion:!save.reduced, gauge:!save.low}[b.dataset.switch], [art, name] = SWITCHES[b.dataset.switch]; b.setAttribute('aria-pressed', on); b.innerHTML = `${icon(art)}<span>${name} <b>${on ? 'On' : 'Off'}</b></span>`; }
}
document.querySelectorAll('[data-switch]').forEach(b => b.onclick = () => {
 const k = b.dataset.switch; if (k === 'sound') { save.sound = !save.sound; sound.set(save.sound); } else if (k === 'motion') save.reduced = !save.reduced; else { save.low = !save.low; view.quality(save.low); } store(); settings(); dirty = true; sound.play('tap');
});

// --- menus
const stars = () => save.stars.reduce((a, n) => a+countStars(n), 0), cleared = i => !!(save.stars[i]&1), finished = () => save.stars.every(n => n&1);
const open = i => i === 0 || cleared(i-1) || cleared(i);
const bossAt = wave => PLACES[(wave/BOSS_EVERY-1)%PLACES.length].boss;
function home() {
 const next = nextMission(save.stars), m = MISSIONS[next], wave = (Math.floor(save.best/BOSS_EVERY)+1)*BOSS_EVERY;
 $('star-total').textContent = stars(); $('next-number').textContent = `Mission ${next+1}`; $('next-name').textContent = m.name;
 $('rush-line').textContent = save.best ? `Your best: wave ${save.best}` : 'How many waves?'; $('rush-boss').src = toyFace(bossAt(wave)); $('rush-best').textContent = save.best;
 $('places').innerHTML = PLACES.map((p, k) => `<section class="place" style="--c:${p.accent};--art:url(../assets/foam/place-${p.id}.webp?v=1)"><h3 class="inked">${p.name}</h3><div class="stops">${[0, 1, 2].map(j => { const i = k*3+j, q = MISSIONS[i], can = open(i), boss = q.goal === 'boss';
  return `<button class="stop ${boss ? 'boss' : ''} ${i === next && !finished() ? 'next' : ''}" data-mission="${i}" ${can ? '' : 'disabled'} aria-label="Mission ${i+1}, ${q.name}${can ? `, ${countStars(save.stars[i])} of 3 stars` : ', locked'}"><span class="stop-art">${boss ? `<img src="${toyFace(q.boss)}" alt="">` : `<b class="inked">${i+1}</b>`}${can ? '' : icon('lock')}</span><span class="stop-name">${q.name}</span>${starRow(countStars(save.stars[i]))}</button>`; }).join('')}</div></section>`).join('');
 document.querySelectorAll('.stop').forEach(b => b.onclick = () => start({mission:+b.dataset.mission}));
 $('boss-ladder').innerHTML = [5, 10, 15].map(w => { const id = bossAt(w), won = save.best > w; return `<span role="listitem" class="rung ${won ? 'won' : ''} ${w === wave ? 'next' : ''}"><i><img src="${toyFace(id)}" alt=""></i><b>${TOYS[id].name}</b><small>${won ? 'Beaten!' : `Wave ${w}`}</small></span>`; }).join('');
 heroes();
}
function heroes() {
 const h = heroOf(shownHero), mine = owns(h, save.stars);
 $('hero-faces').innerHTML = HEROES.map(o => { const has = owns(o, save.stars); return `<button class="hero-face" data-hero="${o.id}" aria-pressed="${o.id === shownHero}" aria-label="${o.name}${has ? o.id === save.hero ? ', playing' : '' : ', locked'}" style="--c:${o.color}"><img src="${face(o.id)}" alt="" class="${has ? '' : 'off'}">${has ? o.id === save.hero ? icon('check') : '' : icon('lock')}</button>`; }).join('');
 document.querySelectorAll('.hero-face').forEach(b => b.onclick = () => { shownHero = b.dataset.hero; const o = heroOf(shownHero); if (owns(o, save.stars) && save.hero !== o.id) { save.hero = o.id; store(); } sound.play('shot', {hero:o.id}); home(); scene(); b.isConnected || document.querySelector(`[data-hero="${shownHero}"]`).focus({preventScroll:true}); });
 $('hero-name').textContent = h.name; $('hero-role').textContent = h.role; $('hero-blaster').textContent = h.blaster; $('hero-rule').textContent = h.rule; $('hero-special').textContent = h.special; $('hero-special-rule').textContent = h.specialRule;
 $('hero-bars').style.setProperty('--c', h.color); $('hero-bars').innerHTML = h.bars.map((n, i) => `<span>${HERO_BARS[i]}<i style="--n:${n}" role="img" aria-label="${n} of 5"></i></span>`).join('');
 const go = $('hero-go'); go.className = `g-btn ${mine ? '' : 'navy'}`; go.innerHTML = mine ? `<b>Play</b>` : `${icon('lock')}<b>Win mission ${h.needs.mission+1}</b>`; go.onclick = () => { sound.play('tap'); show(mine ? 'play' : 'missions'); };
}
// What stands behind the menus.
function scene() { const next = nextMission(save.stars); view.sideways = tab === 'heroes' ? .22 : 0; measure(); view.show(tab === 'heroes' ? shownHero : save.hero, {place:MISSIONS[next].place}); dirty = true; }
function show(name) {
 tab = name; document.body.dataset.tab = name; for (const t of ['play', 'missions', 'rush', 'heroes']) $(t+'-view').hidden = t !== name; if (name === 'heroes') { shownHero = save.hero; heroes(); }
 document.querySelectorAll('.dock-tab[data-tab]').forEach(b => b.dataset.tab === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
 if (name === 'missions') document.querySelector('.stop.next')?.closest('.place').scrollIntoView({block:'nearest'}); scene();
}
document.querySelectorAll('.dock-tab[data-tab]').forEach(b => b.onclick = () => { sound.play('tap'); show(b.dataset.tab); });
$('rush-card').onclick = () => { sound.play('tap'); show('rush'); }; $('settings-button').onclick = () => $('settings-dialog').showModal();
function goHome(where='missions') { run++; paused = false; game = null; controls.clear(); for (const d of ['pause-dialog', 'result-dialog', 'parts-dialog']) if ($(d).open) $(d).close(); $('menu').hidden = false; $('play-screen').hidden = true; document.body.classList.remove('in-game'); home(); show(where); }

// --- playing
const touch = () => document.body.classList.contains('touch');
function start({mission=null, seed=Math.random()*2**31|0}) {
 if (mission !== null && !(MISSIONS[mission] && open(mission))) return; run++; for (const d of ['pause-dialog', 'result-dialog', 'parts-dialog']) if ($(d).open) $(d).close();
 game = new Game(mission === null ? {mode:'rush', hero:save.hero, seed} : {mission, hero:save.hero, seed}); paused = false; warned = false; left = 0; controls.clear(); hush(); $('toast').hidden = true;
 $('menu').hidden = true; $('play-screen').hidden = false; document.body.classList.add('in-game'); $('play-screen').style.setProperty('--hero', game.def.color); measure(); view.open(game); game.events.length = 0;
 const m = MISSIONS[mission ?? 0]; lesson = mission === 0 && !cleared(0) ? 0 : null; game.met = new Set(mission === null ? Object.keys(TOYS) : newToys(mission));
 $('third-box').hidden = false; $('third-icon').setAttribute('href', `assets/ui/icons.svg#${mission === null ? 'trophy' : m.fast ? 'clock' : 'key'}`); $('third-of').textContent = mission === null ? '' : `/${m.fast || m.keys}`; $('third-box').setAttribute('aria-label', mission === null ? 'Toys popped' : thirdStar(m));
 hearts(); hud(); sound.play('tap'); $('game').focus({preventScroll:true}); last = 0;
 if (mission !== null) { toast(m.name, 1.6); if (lesson === null) coach(m.say, {secs:5, toy:m.boss}); } else toast('Endless Rush', 1.4);
}
const kinds = i => { const m = MISSIONS[i]; return m.boss ? [] : [...new Set((m.waves || [m.mix]).flatMap(w => Object.keys(w)))]; };
// Toys a mission brings for the first time get their own line, once, until that mission is won. The rest count as met.
const newToys = i => { const old = [...Array(i).keys()].flatMap(kinds); return Object.keys(TOYS).filter(t => cleared(i) || !kinds(i).includes(t) || old.includes(t) || i === 0 && t === 'scuttle'); };
const LESSONS = [
 {say:() => touch() ? 'Drag on the left to run' : 'W A S D to run', point:'stick', done:g => Math.hypot(g.hero.x-g.map.start[0], g.hero.z-g.map.start[1]) > 2.4, hold:true},
 {say:() => touch() ? 'Hold to blast!' : 'Hold the mouse button to blast!', point:'fire-button', when:g => g.toys.some(t => t.mode !== 'drop'), done:g => g.stats.pops > 0},
 {say:() => 'Dart in the back hits the gold key. That counts double!', when:g => g.toys.some(t => t.mode !== 'drop'), done:g => g.stats.keys > 0},
 {say:() => touch() ? 'Claws up? Roll away!' : 'Claws up? Roll away with Space!', point:'roll-button', when:g => g.toys.some(t => t.mode === 'warn'), done:g => g.hero.roll > 0},
 {say:() => `${game.def.special} is ready!${touch() ? '' : ' Press E'}`, point:'special-button', when:g => g.hero.power >= 100, done:g => g.hero.act > 0}
];
function teach() {
 if (lesson === null || lesson >= LESSONS.length) return; const l = LESSONS[lesson]; if (l.hold && !game.wave) game.rest = Math.max(game.rest, .5);   // only the first wave waits for it
 if (!l.shown) { if (l.when && !l.when(game)) return; l.shown = true; coach(l.say(), {secs:1e9, point:l.point}); } else if (l.done(game)) { l.shown = false; lesson++; hush(); }
}
function pause(value) {
 if (!playing() || value && (paused || game.state !== 'play')) return; paused = value; controls.clear();
 if (paused) { sound.tune(game.place, false); $('pause-note').textContent = game.mode === 'rush' ? `Endless Rush · wave ${Math.max(1, game.wave)}` : `Mission ${game.mission+1} · ${MISSIONS[game.mission].name}`; if (!$('pause-dialog').open) $('pause-dialog').showModal(); } else { if ($('pause-dialog').open) $('pause-dialog').close(); last = 0; left = 0; $('game').focus({preventScroll:true}); }
 dirty = true;
}
const controls = new Controls($('play-screen'), {live, pause:() => pause(!paused), at:() => game && view.project(game.hero.x, .8, game.hero.z), start:() => sound.start()});
const again = () => start(game.mode === 'rush' ? {} : {mission:game.mission});
$('play-button').onclick = () => start({mission:nextMission(save.stars)}); $('rush-start').onclick = () => start({}); $('pause-button').onclick = () => pause(true); $('resume-button').onclick = () => pause(false); $('restart-button').onclick = again; $('again-button').onclick = again;
const leave = () => goHome(game.mode === 'rush' ? 'rush' : 'missions'); $('leave-button').onclick = leave; $('result-leave').onclick = leave;
$('pause-dialog').addEventListener('cancel', e => { e.preventDefault(); pause(false); }); $('result-dialog').addEventListener('cancel', e => { e.preventDefault(); leave(); }); $('parts-dialog').addEventListener('cancel', e => e.preventDefault());
addEventListener('blur', () => pause(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });

// --- what the numbers say
function hearts() { const h = game.hero, n = game.maxHearts; $('hearts').innerHTML = Array.from({length:n}, (_, i) => icon('heart', i < h.hp ? '' : 'off')).join(''); $('hearts').setAttribute('aria-label', `${h.hp} of ${n} hearts`); $('hearts').classList.toggle('low', h.hp <= 2); }
const set = (e, text) => { if (e.textContent !== text) e.textContent = text; };
function hud() {
 const g = game, h = g.hero, m = MISSIONS[g.mission], part = g.size ? 1-g.alive()/g.size : 0, max = g.magMax; let text = '', fill = 0;
 if (g.mode === 'rush') { const boss = g.boss && g.boss.hp > 0 && g.toys.includes(g.boss) ? g.boss : null; text = boss ? boss.k.name : `Wave ${Math.max(1, g.wave)}`; fill = boss ? boss.hp/boss.k.hp : part; document.body.dataset.goal = boss ? 'boss' : 'clear'; }
 else if (g.goal === 'boss') { text = TOYS[m.boss].name; fill = g.boss ? Math.max(0, g.boss.hp)/g.boss.k.hp : 1; document.body.dataset.goal = 'boss'; } else if (g.goal === 'pads') { text = `Pad ${Math.min(3, g.pad+1)} of 3`; fill = (g.pad+g.charge)/3; document.body.dataset.goal = 'pads'; } else { const n = m.waves.length; text = `Wave ${Math.max(1, g.wave)} of ${n}`; fill = (Math.max(0, g.wave-1)+part)/n; document.body.dataset.goal = 'clear'; }
 set($('goal-text'), text); $('goal-fill').style.transform = `scaleX(${Math.max(0, Math.min(1, fill))})`; set($('third-count'), String(g.mode === 'rush' ? g.stats.pops : m.fast ? Math.floor(g.time) : g.stats.keys)); $('third-box').classList.toggle('won', g.mode !== 'rush' && (m.fast ? g.time <= m.fast : g.stats.keys >= m.keys));
 const loading = h.reload > 0; set($('ammo'), loading ? 'Reload' : String(h.mag)); $('fire-button').classList.toggle('loading', loading); $('ammo-ring').style.setProperty('--n', loading ? 1-h.reload/g.def.reload : h.mag/max);
 const full = h.power >= 100, act = h.act > 0; $('special-fill').style.transform = `scaleY(${act ? h.act/h.span : h.power/100})`; $('special-button').classList.toggle('ready', full || act); set($('special-label'), act ? 'Go!' : full ? 'Ready!' : `${Math.floor(h.power)}%`); $('special-button').setAttribute('aria-label', `${g.def.special}, ${full ? 'ready' : Math.floor(h.power)+' percent'}`);
 $('roll-button').classList.toggle('resting', h.rest > 0);
}
// Arrows on the rim point at toys you cannot see.
const arrows = Array.from({length:8}, () => { const i = document.createElement('i'); i.hidden = true; $('edges').append(i); return i; });
function edges() {
 const w = innerWidth, H = innerHeight, [top, low] = [view.inset[0]+8, Math.max(18, view.inset[1]*.4)], out = []; if (live()) for (const t of game.toys) { if (t.type === 'horse') continue; const [x, y] = view.project(t.x, .6, t.z); if (x > -6 && x < w+6 && y > view.inset[0]*.6 && y < H+6) continue; out.push([Math.max(20, Math.min(w-20, x)), Math.max(top, Math.min(H-low, y)), Math.atan2(y-H/2, x-w/2), t.k.boss || t.mode === 'warn']); }
 arrows.forEach((i, n) => { const o = out[n]; i.hidden = !o; if (o) { i.style.transform = `translate(${o[0]}px,${o[1]}px) rotate(${o[2]}rad)`; i.classList.toggle('hot', !!o[3]); } });
}
function happen(e) {
 sound.play(e.kind, e.kind === 'shot' ? {...e, hero:game.def.id} : e);
 switch (e.kind) {
  case 'ouch': case 'healed': hearts(); break; case 'land': meet(e.id); break;
  case 'wave': if (game.mode === 'rush') { if (e.wave%BOSS_EVERY) toast(`Wave ${e.wave}`); if (e.wave === 6) coach('The toys are wound tighter now. They get faster every wave!', {secs:5}); } else if (e.of > 1 && e.wave > 1) toast(e.wave === e.of ? 'Last wave!' : `Wave ${e.wave}`); break;
  case 'boss': if (game.mode !== 'rush') break; toast(TOYS[e.type].name, 1.6); if (game.wave <= 15) coach(TOYS[e.type].tip, {secs:6, toy:e.type}); break;
  case 'open': if (!warned) { warned = true; coach('He ran down! Blast away!'.replace('He', game.boss?.type === 'merry' ? 'She' : 'He'), {secs:3, toy:game.boss?.type}); } break;
  case 'pop': if (e.streak >= 5 && e.streak%5 === 0) toast(`${e.streak} in a row!`, .9); break; case 'powered': if (e.n < 3) toast('Power on!'); break;
  case 'pick-part': parts(e.offers); break; case 'part': hearts(); break; case 'room': if (game.mode === 'rush' && game.wave > 1 && game.wave%BOSS_EVERY === 1) coach(`Welcome to ${PLACES[e.place].name}!`, {secs:3}); break;
  case 'won': finish(true); break; case 'down': hearts(); finish(false); break;
 }
}
function meet(id) { const t = game.toys.find(o => o.id === id); if (!t || t.k.boss || game.met.has(t.type)) return; game.met.add(t.type); coach(TOYS[t.type].tip, {secs:5, toy:t.type}); }

// --- a part after every wave
function parts(offers) {
 const born = performance.now(); hush(); controls.clear(); hud(); $('parts-note').textContent = `Wave ${game.wave} done`; $('parts-list').innerHTML = offers.map((id, i) => { const p = PARTS.find(q => q.id === id), n = game.has(id); return `<button class="part" data-part="${id}">${icon(p.icon)}<b>${p.name}</b><small>${p.text}</small><span class="pips" role="img" aria-label="Level ${n+1} of ${PART_MAX}">${Array.from({length:PART_MAX}, (_, k) => `<i class="${k < n ? 'on' : k === n ? 'new' : ''}"></i>`).join('')}</span>${touch() ? '' : `<kbd>${i+1}</kbd>`}</button>`; }).join('');
 // A thumb still blasting must not choose for you.
 const choose = id => { if (performance.now()-born < 450 || !game.choose(id)) return; $('parts-dialog').close(); last = 0; $('game').focus({preventScroll:true}); };
 document.querySelectorAll('.part').forEach(b => b.onclick = () => choose(b.dataset.part)); $('parts-dialog').onkeydown = e => { const n = '123'.indexOf(e.key); if (e.key && n >= 0 && offers[n]) choose(offers[n]); }; $('parts-dialog').showModal(); announce('Pick a part: '+offers.map(id => PARTS.find(q => q.id === id).name).join(', '));
}

// --- the end
const TITLES = {rush:n => `Wave ${n}`};
const reason = () => { const by = game.hurtBy; return by === 'hand' ? 'The clock hand got you. Roll through it!' : TOYS[by]?.tip ? `${TOYS[by].name} got you. ${TOYS[by].boss ? TOYS[by].tip : TOYS[by].tip.replace(/^[^.!]*\. /, '')}` : 'So close! Try again.'; };
function finish(won) {
 const g = game, mine = run, m = MISSIONS[g.mission], rush = g.mode === 'rush', before = [...save.stars], record = rush && g.wave > save.best; hush(); controls.clear(); hud(); $('toast').hidden = true;
 const got = won ? starsFor(g.mission, {...g.stats, time:g.time}) : 0; if (won) save.stars[g.mission] |= got; if (record) save.best = g.wave; if (won || record) store();
 const fresh = HEROES.find(h => h.needs && !owns(h, before) && owns(h, save.stars)), box = $('result-dialog'); box.dataset.kind = won ? 'won' : rush ? 'rush' : 'down';
 $('result-title').textContent = rush ? TITLES.rush(g.wave) : won ? g.mission === 8 ? 'Factory saved!' : got === 7 ? 'Perfect!' : 'All calm!' : 'So close!'; $('result-title').className = $('result-title').textContent.length > 10 ? 'long' : '';
 $('result-note').textContent = rush ? record ? 'New best!' : `Your best: wave ${save.best}` : `Mission ${g.mission+1} · ${m.name}`;
 $('result-stars').innerHTML = rush || !won ? '' : [['Done', 1], [`Hit ${MAX_HITS} times or less`, 2], [thirdStar(m), 4]].map(([label, bit], i) => `<div class="${got&bit ? 'earned' : before[g.mission]&bit ? 'kept' : ''}" style="--i:${i}"><img src="assets/ui/star.webp" alt=""><span>${label}</span></div>`).join('');
 const s = g.stats; $('result-copy').textContent = won ? `${s.pops} toys · ${s.keys} key pop${s.keys === 1 ? '' : 's'} · ${Math.round(g.time)} seconds` : rush ? `${s.pops} toy${s.pops === 1 ? '' : 's'} popped. ${reason()}` : reason();
 $('result-hero').hidden = !fresh; if (fresh) { $('result-hero').innerHTML = `<img src="${face(fresh.id)}" alt=""><span><b>${fresh.name} joins you!</b><small>${fresh.blaster}</small></span><button class="g-btn navy" id="try-hero">Try ${fresh.name}</button>`; $('try-hero').onclick = () => { save.hero = fresh.id; store(); start({mission:Math.min(8, g.mission+1)}); }; }
 const next = $('next-button'); if (won) { const end = g.mission === 8; next.innerHTML = end ? `<b>Endless Rush!</b>` : `<b>Next mission</b>${icon('next')}`; next.onclick = () => end ? start({}) : start({mission:g.mission+1}); } else { next.innerHTML = `${icon('retry')}<b>Try again</b>`; next.onclick = again; } $('again-button').hidden = !won; $('result-leave').lastChild.textContent = rush ? 'Leave' : 'Missions';
 announce(`${$('result-title').textContent} ${$('result-note').textContent} ${$('result-copy').textContent}`);
 setTimeout(() => { if (run !== mine || !playing()) return; $('result-dialog').showModal(); sound.tune(g.place, false); if (won) [1, 2, 4].forEach((bit, i) => { if (got&bit) setTimeout(() => { if (run === mine) sound.play('star', {i}); }, 250+i*220); }); else if (record) sound.play('best'); }, save.reduced ? 300 : won ? 1700 : 1100);
}

// --- pictures
// Room for the score above and the thumbs below, so neither covers a toy.
function measure() {
 const wide = innerWidth > innerHeight; if (!playing()) { view.inset = wide ? [54, 84] : tab === 'heroes' ? [70, innerHeight*.56] : [Math.min(190, innerHeight*.21), innerHeight*.34]; return; }
 const hud = $('play-screen').querySelector('.hud').getBoundingClientRect(); view.inset = wide ? [touch() ? 0 : 60, 0] : [hud.bottom, touch() ? Math.min(190, innerHeight*.22) : 90];
 const box = e => e.getBoundingClientRect(), pads = box($('play-screen').querySelector('.pads')), stick = box($('stick')); view.cover = touch() ? [[stick.right+20, innerHeight-stick.top+20], [innerWidth-pads.left+20, innerHeight-pads.top+20]] : [[0, 0], [0, 0]];
}
function frame(now) {
 requestAnimationFrame(frame); const dt = last ? Math.min(.25, (now-last)/1000) : 0; last = now; if (document.hidden) return;
 if (!playing()) { const seen = tab === 'play' || tab === 'heroes'; if (seen && (!save.reduced || dirty) || dirty) { view.draw(1, save.reduced ? 0 : dt); dirty = false; } return; }
 if (paused) { if (dirty) { view.draw(1, 0); dirty = false; } return; }
 controls.read(game.input); left += Math.min(dt, .1)*view.pace; let ran = 0; if (game.state === 'pick') left = 0; while (left >= STEP && ran < 8) { game.step(); left -= STEP; ran++; if (ran === 1) controls.taken(); } if (ran === 8) left = 0;
 if (ran && lesson !== null && live()) teach(); if (toastLeft > 0 && (toastLeft -= dt) <= 0) $('toast').hidden = true; if (coachLeft > 0 && (coachLeft -= dt) <= 0) hush();
 const g = game; if (g.events.length) { const list = g.events.splice(0); view.tell(list); for (const e of list) if (game === g) happen(e); } if (game !== g) return;
 hud(); view.govern(dt); view.draw(Math.min(1, left/STEP), dt); edges(); sound.tune(g.place, g.state === 'play', g.boss && g.boss.hp > 0 && g.toys.includes(g.boss) || g.toys.length > 9 ? 1 : 0);
}
// A browser without WebGL 2 gets the same game from above. So does one whose picture never comes back.
function flat() { const old = $('game'), canvas = old.cloneNode(); old.replaceWith(canvas); document.body.dataset.picture = 'flat'; return new FlatView(canvas, {motion:!save.reduced}); }
function picture() {
 if (new URLSearchParams(location.search).get('renderer') === '2d') return flat();
 try { const v = new View($('game'), {motion:!save.reduced}); let waiting = 0; $('game').addEventListener('webglcontextlost', e => { e.preventDefault(); pause(true); waiting = setTimeout(() => { view = flat(); settings(); resume(); }, 4000); }); $('game').addEventListener('webglcontextrestored', () => { clearTimeout(waiting); dirty = true; }); return v; } catch { return flat(); }
}
const resume = () => { if (playing()) { measure(); view.open(game); } else scene(); dirty = true; };
document.body.classList.toggle('touch', matchMedia('(any-pointer: coarse)').matches); addEventListener('pointerdown', e => { if (e.pointerType === 'touch') document.body.classList.add('touch'); }, {capture:true, passive:true});
view = picture(); if (save.low) view.quality(true); sound.set(save.sound); settings(); home(); show('play');
let size = 0; const fit = () => { cancelAnimationFrame(size); size = requestAnimationFrame(() => { view.resize(); measure(); dirty = true; }); }; addEventListener('resize', fit); new ResizeObserver(fit).observe($('stage'));
if (accounts.user) $('save-note').textContent = `Your stars save with ${accounts.user.name}.`; if (fresh && !accounts.storageOK) store();
$('play-button').disabled = false; requestAnimationFrame(t => { frame(t); const splash = $('splash'); splash.classList.add('gone'); setTimeout(() => splash.remove(), 500); });
}
main().catch(error => { console.error(error); const p = document.querySelector('#splash p'); if (p) p.textContent = 'The toys did not start. Please reload this page.'; });
