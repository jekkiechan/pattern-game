// The wire between two devices: a room code to find each other, then WebRTC straight from one
// to the other. Two channels: `sure` always arrives and in order, `fast` may drop packets but
// never waits for them. When the wire breaks (a call, a locked phone) it is laid again by itself.
//
// Joining has to feel instant, so all that can be done before the tap is done before it: the helper servers are
// asked for when the two-player screen opens, and each side works out its own addresses (`Line`) while the other is
// still typing. Then one note goes each way, and the server holds the call of whoever waits for one.
const AGAIN = 700, NOTE = 2500, SOON = 1200, ANSWER = 25000, OPEN = 12000, SHAKY = 4000, GIVE_UP = 180000, AWAY = 120000;
const STALE = 60000;   // a router forgets an address nobody uses
const HIDDEN = 120000; // a forgotten tab stops asking for guests after this long
const STUN = [{urls:['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302']}];   // the same as in server/ice.js, for when that does not answer
const fail = why => Object.assign(new Error(why), {why});
async function ask(url, {body, key, patience=12000}={}) {
 let response;
 try { response = await fetch(url, {method:body ? 'POST' : 'GET', cache:'no-store', signal:AbortSignal.timeout?.(patience), headers:{...(body ? {'Content-Type':'application/json'} : {}), ...(key ? {'x-room-key':key} : {})}, ...(body ? {body:JSON.stringify(body)} : {})}); }
 catch { throw fail('offline'); }
 if (!response.ok) throw fail({404:'missing', 429:'busy'}[response.status] ?? 'offline');
 return response.json().catch(() => { throw fail('offline'); });
}

// One connection in the making, with its own addresses already on the way.
class Line {
 constructor(ice, dials) {
  this.at = performance.now(); this.relay = ice.some(s => [s.urls].flat().some(u => /^turns?:/.test(u)));
  this.pc = new RTCPeerConnection({iceServers:ice, ...(dials ? {} : {iceCandidatePoolSize:1})});
  if (dials) { this.ways = [this.pc.createDataChannel('sure'), this.pc.createDataChannel('fast', {ordered:false, maxRetransmits:0})]; this.note = this.write(() => this.pc.createOffer()); this.note.catch(() => {}); }
 }
 get stale() { return performance.now()-this.at > STALE || this.pc.connectionState === 'closed'; }
 // One complete note instead of a trickle of them. It is ready once it holds an address seen from outside
 // (and the relay's, where there is one); a slow helper server must not hold it up.
 async write(make) {
  const {pc} = this, kinds = new Set(); let settle;
  const ready = new Promise(done => {
   const enough = () => kinds.has('srflx') && (!this.relay || kinds.has('relay'));
   settle = done; setTimeout(() => kinds.has('srflx') && done(), SOON); setTimeout(done, NOTE);
   pc.addEventListener('icecandidate', ({candidate:c}) => { if (!c) return done(); kinds.add(c.type ?? / typ (\w+)/.exec(c.candidate)?.[1]); if (enough()) setTimeout(done, 60); });
   pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') done(); });
  });
  await pc.setLocalDescription(await make()); if (pc.iceGatheringState === 'complete') settle(); await ready;
  return pc.localDescription.sdp;
 }
 close() { this.pc.close(); }
}
let servers = null, asked = 0, spare = null, bin = 0;
// Called when the two-player screen opens. It also wakes the server, which may have gone to sleep.
export function warm(base='api/room') {
 if (servers && performance.now()-asked < 3600e3) return servers; asked = performance.now();
 return servers = ask(base+'/ice', {patience:5000}).then(r => Array.isArray(r.ice) && r.ice.length ? r.ice : STUN).catch(() => { asked = -Infinity; return STUN; });
}
// Called when a player starts to type a code.
export async function prepare(base) {
 const ice = await warm(base); if (spare && !spare.stale) return; spare?.close();
 spare = new Line(ice, true); clearTimeout(bin); bin = setTimeout(() => { spare?.close(); spare = null; }, STALE);
}
const take = () => { const line = spare; spare = null; clearTimeout(bin); if (line?.stale) { line.close(); return null; } return line; };

export class FriendLink {
 // on: open(), down(), sure(message), fast(packet), away(yes), error(why). why: offline, missing, away, blocked, lost, busy
 constructor(on, {base='api/room'}={}) { this.on = on; this.base = base; this.closed = false; this.up = false; this.pc = null; this.early = []; this.last = ''; this.ever = false; this.wakers = new Set();
  this.stir = () => { if (!document.hidden) this.wake(); }; document.addEventListener('visibilitychange', this.stir); addEventListener('online', this.stir); }
 api(path, init) { return ask(this.base+path, init); }
 // Sleep, but not through anything worth waking for: the page coming back, the network, a broken line, the end.
 nap(ms) { return new Promise(done => { const over = () => { clearTimeout(timer); this.wakers.delete(over); done(); }, timer = setTimeout(over, ms); this.wakers.add(over); }); }
 wake() { for (const over of [...this.wakers]) over(); }

 // --- the player who starts the battle. `room` is one this device made before its page reloaded.
 async host(room) {
  this.ice = warm(this.base); this.ice.then(ice => { if (!this.closed && !this.up) this.line ??= new Line(ice, false); });
  const {code, key, last=''} = room ?? await this.api('', {body:{}}); this.code = code; this.key = key; this.last = last;
  if (!this.closed) this.listen();
  return code;
 }
 async listen() {
  let seen = performance.now();
  while (!this.closed) {
   if (!document.hidden) seen = performance.now();
   if (this.up || performance.now()-seen > HIDDEN) { await this.nap(5000); continue; }
   try {
    if (!this.pc && (!this.line || this.line.stale)) { this.line?.close(); this.line = new Line(await this.ice, false); }
    const offer = await this.api(`/${this.code}/offer?wait=1&after=${this.last}`, {key:this.key});
    if (offer.id && !this.closed && !this.up) { this.last = offer.id; await this.answer(offer); }
   } catch (error) { if (error.why === 'missing') return this.stop('lost'); await this.nap(AGAIN); }   // missing: the room is three hours old
  }
 }
 async answer(offer) {
  const line = this.line && !this.line.stale ? this.line : new Line(await this.ice, false); this.line = null; const pc = this.use(line);
  pc.ondatachannel = e => this.channel(e.channel, pc);
  try {
   await pc.setRemoteDescription({type:'offer', sdp:offer.sdp}); const sdp = await line.write(() => pc.createAnswer());
   if (pc === this.pc) await this.api(`/${this.code}/answer`, {key:this.key, body:{id:offer.id, sdp}});
  } catch (error) { if (pc === this.pc) this.drop(); if (error.why === 'missing') throw error; }
 }
 // --- the player who joins it
 join(code) { this.code = code; this.dial(); }
 async dial() {
  let tries = 0, since = performance.now();
  while (!this.closed) {
   if (this.up) { tries = 0; await this.nap(5000); since = performance.now(); continue; }
   if (this.ever && document.hidden) { since = performance.now(); await this.nap(5000); continue; }
   try { await this.offer(); continue; }
   catch (error) {
    if (this.up || this.closed) continue;
    this.drop(); const spent = performance.now()-since;
    if (error.why === 'missing') return this.stop(this.ever ? 'lost' : 'missing');
    if (this.ever ? spent > GIVE_UP : error.why === 'away' ? spent > AWAY : ++tries >= 3) return this.stop(this.ever ? 'lost' : error.why || 'blocked');
   }
   await this.nap(AGAIN);
  }
 }
 async offer() {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
  const line = take() ?? new Line(await warm(this.base), true), pc = this.use(line); for (const way of line.ways) this.channel(way, pc);
  const sdp = await line.note; await this.api(`/${this.code}/offer`, {body:{id, sdp}});
  for (const end = performance.now()+ANSWER;;) {
   if (this.closed) throw fail('closed');
   const reply = await this.api(`/${this.code}/answer?wait=1&id=${id}`);
   if (reply.sdp) { this.on.away?.(false); await pc.setRemoteDescription({type:'answer', sdp:reply.sdp}); break; }
   if (!reply.here) this.on.away?.(true);   // the friend put the game away, maybe to send the code. They will be back.
   if (performance.now() > end) throw fail(reply.here ? 'busy' : 'away');
   if (!reply.here) await this.nap(AGAIN);
  }
  for (const end = performance.now()+OPEN; !this.up;) { if (this.closed || performance.now() > end || pc !== this.pc) throw fail('blocked'); await this.nap(100); }
 }
 // --- both
 use(line) {
  this.drop(); const pc = this.pc = line.pc; let shaky;
  pc.onconnectionstatechange = () => {
   if (pc !== this.pc) return; clearTimeout(shaky);
   if (['failed', 'closed'].includes(pc.connectionState)) this.drop();
   if (pc.connectionState === 'disconnected') shaky = setTimeout(() => { if (pc === this.pc && pc.connectionState !== 'connected') this.drop(); }, SHAKY);
  };
  return pc;
 }
 channel(ch, pc) {
  if (!['sure', 'fast'].includes(ch.label)) return ch.close();
  this[ch.label+'Way'] = ch;
  ch.onopen = () => { if (pc === this.pc && !this.up && this.sureWay?.readyState === 'open' && this.fastWay?.readyState === 'open') { this.up = this.ever = true; this.wake(); this.on.open(); for (const m of this.early.splice(0)) this.on.sure(m); } };
  ch.onclose = () => { if (pc === this.pc) this.drop(); };
  ch.onmessage = e => { if (pc !== this.pc || typeof e.data !== 'string' || e.data.length > 40000) return; let data; try { data = JSON.parse(e.data); } catch { return; }
   // The friend's side may open first and say hello at once. Nobody listens here yet, and it is never said twice.
   if (this.up) this.on[ch.label](data); else if (ch.label === 'sure' && this.early.length < 50) this.early.push(data); };
  if (ch.readyState === 'open') ch.onopen();
 }
 drop() {
  const pc = this.pc, was = this.up; this.pc = this.sureWay = this.fastWay = null; this.up = false; this.early = [];
  pc?.close(); if (was) this.wake(); if (was && !this.closed) this.on.down();
 }
 sure(message) { if (this.up && this.sureWay.readyState === 'open') this.sureWay.send(JSON.stringify(message)); }
 // An old packet is worthless: never let them pile up on a slow line.
 fast(packet) { if (this.up && this.fastWay.readyState === 'open' && this.fastWay.bufferedAmount < 16000) this.fastWay.send(JSON.stringify(packet)); }
 stop(why) { if (this.closed) return; this.close(); this.on.error(why); }
 close() { this.closed = true; this.drop(); this.line?.close(); this.line = null; this.wake(); document.removeEventListener('visibilitychange', this.stir); removeEventListener('online', this.stir); }
}
