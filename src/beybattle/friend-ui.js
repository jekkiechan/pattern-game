// Everything about playing with a friend that is not the battle itself: choosing how, the room
// code, the lobby, and the bridge from the app to whoever plays the other blade.
// `online` is a FriendMatch over a FriendLink; `table` is a FriendTable on this one screen.
import {ROSTER, ARENAS, BY_PRESTIGE} from './roster.js';
import {title, beyCard} from './cards.js';
import {tierClass, tierName} from './tiers.js';
import {icon} from '../shared/icons.js';
import {FriendLink, warm, prepare} from './friend-link.js';
import {FriendMatch, rules} from './friend-match.js';
import {FriendTable, SEATS} from './friend-table.js';

export const LIVE = 'https://pattern-games.vercel.app/beybattle.html';
const SORRY = {
 offline:'No connection. Check the internet and try again.', missing:'No battle with that code. Check the letters.',
 away:'Your friend’s game is not open. Ask them to look at the code screen.', busy:'That did not work. Please try again.',
 blocked:'These two networks can’t reach each other. Try the same Wi-Fi.', lost:'The connection was lost.',
};
const letters = v => v.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
const plain = v => String(v).replace(/[<>&"]/g, '');
const put = (el, html) => { if (el.dataset.html !== html) { el.dataset.html = html; el.innerHTML = html; } };

export class FriendPlay {
 // app: accounts, display, sound, name(), owned(), blade(), pick(id), arena(), setArena(id), dialog(id), aim(), usable(), enter(), start(), launch(qualities), status(), home()
 constructor(root, app) {
  this.root = root; this.app = app; this.$ = id => document.getElementById(id); this.page = 'choose'; this.kind = null; this.duel = this.link = null; this.foe = null;
  this.table = new FriendTable(this.$('seats'), this.$('battle-view'), {display:app.display, on:{ready:() => app.usable(), aim:(...a) => app.aim(...a), press:() => app.sound.start(), launch:q => app.launch(q)}});
  root.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) this[b.dataset.do](b); });
  root.addEventListener('submit', e => { e.preventDefault(); this.join(letters(this.$('friend-code').value)); });
  // The connection gets itself ready while they type.
  root.addEventListener('focusin', e => { if (e.target.id === 'friend-code') prepare(); });
  root.addEventListener('input', e => { if (e.target.id !== 'friend-code') return; prepare(); e.target.value = letters(e.target.value); this.$('friend-join').disabled = e.target.value.length < 4; });
  this.$('friend-blades').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (!b) return; this.$('friend-blades').close(); this.picked(+b.dataset.id); });
  // Leaving the page says goodbye. Should the browser bring this very page back, start it afresh.
  // One screen has nobody to say goodbye to: its battle is still there, paused, when the page comes back.
  addEventListener('pagehide', () => { if (this.shared) return; this.left = !!(this.kind || this.link); if (this.renewing) this.link?.close(); else this.leave(); }); addEventListener('pageshow', e => { if (e.persisted && this.left) window.location.reload(); });
 }
 // --- where we are
 // A code joins at once; `back` is a host whose page went to get a newer version and still has its room.
 open(code, back) {
  this.leave(); this.show('choose');
  if (this.app.accounts.enabled) { warm(); setTimeout(rules, 400); this.fresh(); }
  const room = back && this.kept(); if (room) this.begin(true, room); else if (code) this.join(code);
 }
 show(page, note='') { this.page = page; this.note = note; this.root.dataset.page = page; this.root.innerHTML = this[page+'View'](); this.update(); this.awake(); this.root.querySelector('h2').focus({preventScroll:true}); }
 top(words) { return `<div class="screen-top"><button class="back-button" data-do="${this.page === 'choose' ? 'home' : 'back'}" aria-label="Back">${icon('back')}</button><div><p class="mode-tag">2 players</p><h2 tabindex="-1">${words}</h2></div></div><p id="friend-note" class="friend-note" role="status" ${this.note ? '' : 'hidden'}>${plain(this.note)}</p>`; }
 chooseView() {
  const live = this.app.accounts.enabled;
  return `${this.top('Play a friend')}<div class="friend-ways">
   <section class="friend-way"><span class="way-art">${icon('devices')}</span><h3>Two devices</h3><p>Play from anywhere. Needs internet.</p>
    ${live ? `<button class="g-btn way-go" data-do="host"><b>Start a battle</b></button><form class="friend-join"><label for="friend-code">Got a code?</label><input id="friend-code" name="code" maxlength="4" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="ABCD"><button class="g-btn blue" id="friend-join" disabled><b>Join</b></button></form>`
    : `<p class="way-elsewhere">Online battles are on the main game.</p><a class="g-btn way-go" href="${LIVE}#friend"><b>Open it</b></a>`}</section>
   <section class="friend-way"><span class="way-art">${icon('tablet')}</span><h3>One device</h3><p>Share this screen. Works without internet.</p><button class="g-btn navy way-go" data-do="share"><b>Play here</b></button></section></div>`;
 }
 waitView() {
  return `${this.top('Your code')}<div class="friend-wait-room"><div class="code-tiles" id="code-tiles" role="img" aria-label="Making your code"><i></i><i></i><i></i><i></i></div>
   <ol class="code-steps"><li>On the other device, open Beybattle</li><li>Tap <b>${icon('friends')}2 players</b></li><li>Type this code</li></ol>
   <button class="g-btn way-go" id="send-link" data-do="send" disabled>${icon('share')}<b>Send a link</b></button><p class="friend-pulse"><i></i>Waiting for your friend…</p></div>`;
 }
 joinView() { return `${this.top('Joining')}<div class="friend-wait-room"><div class="code-tiles" role="img" aria-label="Code ${this.code}">${[...this.code].map(l => `<i>${l}</i>`).join('')}</div><p class="friend-pulse"><i></i>Finding your friend…</p></div>`; }
 // Both blades, the arena, one button. The same view for two devices and for one.
 lobbyView() {
  const table = this.kind === 'table';
  return `${this.top(table ? 'Pick your blades' : 'Ready?')}<div class="friend-lobby">
   <button class="friend-card player" id="friend-mine" data-do="blade" data-seat="0"></button><div class="friend-vs"><b>VS</b><span id="friend-tally"></span></div>
   <${table ? 'button data-do="blade" data-seat="1"' : 'div'} class="friend-card rival" id="friend-theirs"></${table ? 'button' : 'div'}>
   <div class="friend-arena" id="friend-arena" role="group" aria-label="Arena"></div>
   <button class="g-btn way-go" id="friend-go" data-do="go"></button></div>`;
 }
 card(id, name, state, tone='') { return `<b class="friend-name">${plain(name)}</b>${beyCard(id)}<span class="friend-state ${tone}">${state}</span>`; }
 update() {
  if (this.page !== 'lobby') return; const d = this.duel, table = this.kind === 'table', change = `${icon('shuffle')}Change`, {$} = this;
  if (!table && !d?.friend) return;
  const [mine, theirs] = table ? this.table.blades : [d.me.blade, d.friend.blade], [me, you] = this.names, tally = this.tally;
  put($('friend-mine'), this.card(mine, me, change)); $('friend-mine').setAttribute('aria-label', `${me}: ${title(ROSTER[mine].name)}. Change blade`);
  put($('friend-theirs'), this.card(theirs, you, table ? change : d.waiting === 'lost' ? 'Connecting again…' : d.friendIsReady ? icon('check')+'Ready' : 'Choosing…', !table && d.friendIsReady ? 'good' : ''));
  if (table) $('friend-theirs').setAttribute('aria-label', `${you}: ${title(ROSTER[theirs].name)}. Change blade`);
  put($('friend-tally'), tally[0]+tally[1] ? `${tally[0]} – ${tally[1]}` : '');
  const place = table ? this.table.arena : d.place;
  put($('friend-arena'), table || d.host ? ARENAS.map(a => `<button class="arena-option" data-do="place" data-arena="${a.id}" aria-pressed="${a.id === place}"><i style="--arena-color:${a.color}"></i>${a.name}</button>`).join('') : `<p>${plain(you)} picks the arena: <b>${ARENAS.find(a => a.id === place).name}</b></p>`);
  const go = $('friend-go'), old = !table && !d.fits, mending = old && !this.stuck, wait = !table && d.iAmReady;
  go.disabled = mending; go.classList.toggle('navy', wait && !old); put(go, mending ? '<b>Updating…</b>' : old ? '<b>Update</b>' : wait ? `<b>Waiting for ${plain(you)}…</b>` : `<b>${table ? 'Battle!' : 'Ready!'}</b>`);
  if (mending) { this.say('Getting the newest game. This takes a few seconds.'); this.mend(d); } else if (old) this.say('One of you has an older game. Tap Update on both devices.');
 }
 say(words) { this.note = words; const el = this.$('friend-note'); if (el) { el.textContent = words; el.hidden = !words; } }

 // --- the same version on both devices
 // Nobody has met anyone yet: the best moment to fetch a newer game, if there is one.
 async fresh() { if (await window.patternOutdated?.().catch(() => false) && ['choose', 'wait', 'join'].includes(this.page) && !this.duel?.friend) this.renew(); }
 // Two versions met. The older one goes and gets the new one, the other waits for it to come back.
 async mend(duel) {
  if (this.mended === duel) return; this.mended = duel; this.stuck = false;
  if (await window.patternOutdated?.().catch(() => false) && await this.renew()) return;
  setTimeout(() => { if (duel === this.duel && !duel.fits) { this.stuck = true; this.update(); } }, 25000);
 }
 // Reload into the newest version and come straight back here. Without `force` only once a minute, so it can never go round in circles.
 async renew(force) {
  const {link} = this, host = this.hosting && link?.key;
  try { if (!force && Date.now()-(+sessionStorage.friendRenewed || 0) < 60000) return false; sessionStorage.friendRenewed = Date.now(); if (host) sessionStorage.friendRoom = JSON.stringify({code:link.code, key:link.key, last:link.last}); } catch { if (!force) return false; }
  this.renewing = true; this.say('Getting the newest game. This takes a few seconds.'); await window.patternRenew?.().catch(() => {}); if (!this.renewing) return false;
  window.history.replaceState(null, '', window.location.pathname+window.location.search+(host ? '#host' : this.kind === 'online' && !this.hosting ? '#join-'+this.code : '#friend')); window.location.reload(); return true;
 }
 // The page plays on until the new one arrives, which can take seconds. Whoever starts something else first keeps this
 // version: the reload is called off, or it would land in the middle of their battle.
 stay() { if (this.renewing && this.kind !== 'online') { this.renewing = false; window.stop(); } }
 kept() { try { const room = JSON.parse(sessionStorage.friendRoom); delete sessionStorage.friendRoom; return typeof room.code === 'string' && room.key ? room : null; } catch { return null; } }

 // --- buttons
 home() { this.app.home(); }
 back() { this.open(); }
 host() { this.begin(true); }
 join(code) { if (code.length === 4) { this.code = code; this.begin(false); } }
 share() {
  this.stay();
  const owned = this.app.owned(), mine = this.app.blade(); this.foe = owned.includes(this.foe) ? this.foe : owned.find(id => id !== mine) ?? mine;
  this.kind = 'table'; this.table.open([mine, this.foe], this.app.arena()); this.show('lobby');
 }
 blade(button) {
  this.seat = +button.dataset.seat; const now = this.kind === 'table' ? this.table.blades[this.seat] : this.duel.me.blade, owned = new Set(this.app.owned());
  this.$('friend-blades-title').textContent = this.kind === 'table' ? this.names[this.seat]+': pick a blade' : 'Pick your blade';
  this.$('friend-blades-list').innerHTML = BY_PRESTIGE.filter(c => owned.has(c.id)).map(c => `<button type="button" class="blade-card ${tierClass(c.tier)}" data-id="${c.id}" aria-pressed="${c.id === now}" aria-label="${title(c.name)}, ${tierName(c.tier)}">${beyCard(c.id)}</button>`).join('');
  this.app.dialog('friend-blades');
 }
 picked(id) {
  if (this.kind !== 'table') { this.app.pick(id); this.duel?.set({blade:id, ready:0}); return; }
  this.table.blades[this.seat] = id; if (this.seat) this.foe = id; else this.app.pick(id); this.update();
 }
 place(button) { const id = button.dataset.arena; this.app.setArena(id); if (this.kind === 'table') { this.table.arena = id; this.update(); } else this.duel.set({arena:id, ready:0}); }
 go() {
  this.app.sound.start();
  if (this.kind === 'table') return this.ready();
  if (!this.duel.fits) return this.renew(true);
  this.duel.ready(!this.duel.iAmReady);
 }
 async send() {
  const url = `${window.location.origin}${window.location.pathname}#join-${this.code}`, text = `Battle me in Beybattle! Code ${this.code}`;
  try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({title:'Beybattle', text, url}); else { await navigator.clipboard.writeText(url); this.say('Link copied. Paste it in a message to your friend.'); } }
  catch (error) { if (error.name !== 'AbortError') this.say(url); }
 }

 // --- two devices
 begin(host, room) {
  this.leave(); this.app.sound.start(); this.kind = 'online'; this.hosting = host; this.stuck = false;
  const link = this.link = new FriendLink({
   open:() => { if (link !== this.link) return; this.duel ??= this.meet(host); this.duel.attach(link); },
   down:() => { if (link === this.link) this.duel?.detach(); },
   away:yes => { if (link === this.link && this.page === 'join') this.say(yes ? SORRY.away : ''); },
   sure:m => { if (link === this.link) this.duel?.heard(m); }, fast:p => { if (link === this.link) this.duel?.fast(p); },
   error:why => { if (link === this.link) this.fail(why); },
  });
  if (!host) { this.show('join'); link.join(this.code); return; }
  this.show('wait');
  link.host(room).then(code => { if (link !== this.link) return; this.code = code; const tiles = this.$('code-tiles'); tiles.innerHTML = [...code].map(l => `<i>${l}</i>`).join(''); tiles.setAttribute('aria-label', 'Your code: '+[...code].join(' ')); this.$('send-link').disabled = false; }, error => { if (link === this.link) this.fail(error.why); });
 }
 meet(host) {
  const duel = new FriendMatch({host, name:this.app.name(), blade:this.app.blade(), on:{
   change:() => { if (duel !== this.duel) return; if (['wait', 'join'].includes(this.page) && duel.friend) this.show('lobby'); this.update(); this.app.status(); },
   start:() => this.app.start(), launch:() => this.app.launch(),
   reset:() => { this.app.enter(); this.show('lobby', `${duel.friend.name} is back!`); },
   left:() => this.gone(duel.friend.name),
  }});
  if (host) duel.me.arena = this.app.arena();
  return duel;
 }
 // The friend went home. The room stays open, so the same code lets them back in.
 gone(name) {
  const {link, hosting:host} = this; this.duel = null; this.app.enter();
  if (!host) { this.leave(); return this.show('choose', name+' left the battle.'); }
  link.drop(); this.show('wait', name+' left. The code still works.'); this.$('code-tiles').innerHTML = [...this.code].map(l => `<i>${l}</i>`).join(''); this.$('code-tiles').setAttribute('aria-label', 'Your code: '+[...this.code].join(' ')); this.$('send-link').disabled = false;
 }
 fail(why) { this.leave(); this.app.enter(); this.show('choose', SORRY[why] || SORRY.offline); if (why === 'missing' || why === 'away') { const box = this.$('friend-code'); if (box) { box.value = this.code; this.$('friend-join').disabled = false; } } }
 leave() {
  this.stay();
  const {link, duel} = this; this.link = this.duel = null; this.kind = null; this.table.close(); this.awake(false);
  if (duel) { duel.leave(); setTimeout(() => link.close(), 300); } else link?.close();   // let the goodbye get out first
 }
 // A tablet that shows a code, or waits for a friend, should not fall asleep.
 async awake(on=['wait', 'join', 'lobby'].includes(this.page)) {
  if (!on || this.lamp) { if (!on) { this.lamp?.then(l => l?.release()).catch(() => {}); this.lamp = null; } return; }
  this.lamp = navigator.wakeLock?.request('screen').catch(() => null) ?? null;
 }

 // --- the bridge to the battle. Index 0 is always the blade on the left of this screen.
 get shared() { return this.kind === 'table'; }
 get names() { return this.shared ? SEATS : ['You', this.duel?.friend?.name ?? 'Friend']; }
 get game() { return this.shared ? this.table : this.duel; }
 get view() { return this.game.view; }
 get score() { return this.shared ? [...this.table.score] : this.duel.mine(this.duel.score); }
 get tally() { return this.shared ? this.table.tally : this.duel.mine(this.duel.tally); }
 get round() { return this.shared ? this.table.round : this.duel.game.round; }
 // How fast this moment runs: slow motion, and a little more or less to stay level with the friend.
 get rate() { return this.shared ? null : this.duel.rate; }
 step() { return this.game.step(); }
 events() { return this.shared ? this.game.raw.events.splice(0) : this.duel.events(); }
 ready() { if (!this.shared) return this.duel.ready(); this.table.deal(); this.app.start(); }
 finish() { this.game.finish(); }
 paused(on) { if (this.duel && this.duel.me.paused !== on) this.duel.set({paused:on}); }
 lobby() { this.show('lobby'); }
 pump(dt) { this.duel?.pump(dt); }
 flush() { this.duel?.flush(); }
 // What to tell the player while nothing moves.
 get holdup() {
  const d = this.duel; if (!d?.raw) return ''; const name = d.friend.name, why = d.waiting;
  if (why) return {lost:'Connecting again…', paused:`${name} paused the game`, away:`Waiting for ${name}…`}[why];
  return d.raw.state === 'ready' && d.me.rip ? `Waiting for ${name} to launch…` : '';
 }
}
