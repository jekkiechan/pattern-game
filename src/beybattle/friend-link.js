// The wire between two devices: a room code to find each other, then WebRTC straight from one
// to the other. Two channels: `sure` always arrives and in order, `fast` may drop packets but
// never waits for them. When the wire breaks (a call, a locked phone) it is laid again by itself.
const POLL = 1500, GATHER = 2500, ANSWER = 20000, OPEN = 12000, SHAKY = 4000, GIVE_UP = 180000;
const sleep = ms => new Promise(done => setTimeout(done, ms));
const fail = why => Object.assign(new Error(why), {why});

export class FriendLink {
 // on: open(), down(), sure(message), fast(packet), error(why). why: offline, missing, away, blocked, lost, busy
 constructor(on, {base='api/room'}={}) { this.on = on; this.base = base; this.closed = false; this.up = false; this.pc = null; this.last = ''; this.ever = false; }

 async api(path, {body, key}={}) {
  let response;
  try { response = await fetch(this.base+path, {method:body ? 'POST' : 'GET', cache:'no-store', signal:AbortSignal.timeout?.(12000), headers:{...(body ? {'Content-Type':'application/json'} : {}), ...(key ? {'x-room-key':key} : {})}, ...(body ? {body:JSON.stringify(body)} : {})}); }
  catch { throw fail('offline'); }
  if (!response.ok) throw fail({404:'missing', 429:'busy'}[response.status] ?? 'offline');
  return response.json().catch(() => { throw fail('offline'); });
 }
 // --- the player who starts the battle
 async host() {
  const {code, key, ice} = await this.api('', {body:{}}); this.code = code; this.key = key; this.ice = ice;
  if (!this.closed) this.listen();
  return code;
 }
 async listen() {
  while (!this.closed) {
   if (!this.up && !document.hidden) {
    try {
     const offer = await this.api(`/${this.code}/offer?after=${this.last}`, {key:this.key});
     if (offer.id && !this.closed && !this.up) { this.last = offer.id; await this.answer(offer); }
    } catch (error) { if (error.why === 'missing') return this.stop('lost'); }   // the room is three hours old
   }
   await sleep(POLL);
  }
 }
 async answer(offer) {
  const pc = this.fresh(); pc.ondatachannel = e => this.channel(e.channel);
  try {
   await pc.setRemoteDescription({type:'offer', sdp:offer.sdp}); await pc.setLocalDescription(await pc.createAnswer()); await this.gathered(pc);
   if (pc === this.pc) await this.api(`/${this.code}/answer`, {key:this.key, body:{id:offer.id, sdp:pc.localDescription.sdp}});
  } catch (error) { if (pc === this.pc) this.drop(); if (error.why === 'missing') throw error; }
 }
 // --- the player who joins it
 async join(code) {
  this.code = code; const room = await this.api('/'+code); this.ice = room.ice;
  this.dial();
 }
 async dial() {
  let tries = 0, since = performance.now();
  while (!this.closed) {
   if (this.up) { tries = 0; since = performance.now(); await sleep(500); continue; }
   if (document.hidden) { since = performance.now(); await sleep(500); continue; }
   try { await this.offer(); continue; }
   catch (error) {
    if (this.up) continue;
    this.drop(); tries++;
    if (error.why === 'missing') return this.stop(this.ever ? 'lost' : 'missing');
    if (!this.ever && (error.why === 'away' || tries >= 3)) return this.stop(error.why || 'blocked');
    if (this.ever && performance.now()-since > GIVE_UP) return this.stop('lost');
   }
   await sleep(1000);
  }
 }
 async offer() {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''), pc = this.fresh();
  this.channel(pc.createDataChannel('sure')); this.channel(pc.createDataChannel('fast', {ordered:false, maxRetransmits:0}));
  await pc.setLocalDescription(await pc.createOffer()); await this.gathered(pc);
  await this.api(`/${this.code}/offer`, {body:{id, sdp:pc.localDescription.sdp}});
  let here = true;
  for (const end = performance.now()+ANSWER;;) {
   if (this.closed) throw fail('closed');
   const reply = await this.api(`/${this.code}/answer?id=${id}`); here = reply.here;
   if (reply.sdp) { await pc.setRemoteDescription({type:'answer', sdp:reply.sdp}); break; }
   if (performance.now() > end) throw fail(here ? 'busy' : 'away');
   await sleep(900);
  }
  for (const end = performance.now()+OPEN; !this.up;) { if (this.closed || performance.now() > end || pc !== this.pc) throw fail('blocked'); await sleep(100); }
 }
 // --- both
 fresh() {
  this.drop(); const pc = this.pc = new RTCPeerConnection({iceServers:this.ice}); let shaky;
  pc.onconnectionstatechange = () => {
   if (pc !== this.pc) return; clearTimeout(shaky);
   if (['failed', 'closed'].includes(pc.connectionState)) this.drop();
   if (pc.connectionState === 'disconnected') shaky = setTimeout(() => { if (pc === this.pc && pc.connectionState !== 'connected') this.drop(); }, SHAKY);
  };
  return pc;
 }
 // Send one complete note instead of a trickle of them. A slow helper server must not hold it up.
 gathered(pc) {
  if (pc.iceGatheringState === 'complete') return;
  return new Promise(done => { const timer = setTimeout(done, GATHER); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(timer); done(); } }); });
 }
 channel(ch) {
  if (!['sure', 'fast'].includes(ch.label)) return ch.close();
  const pc = this.pc; this[ch.label+'Way'] = ch;
  ch.onopen = () => { if (pc === this.pc && !this.up && this.sureWay?.readyState === 'open' && this.fastWay?.readyState === 'open') { this.up = this.ever = true; this.on.open(); } };
  ch.onclose = () => { if (pc === this.pc) this.drop(); };
  ch.onmessage = e => { if (pc !== this.pc || typeof e.data !== 'string' || e.data.length > 40000) return; let data; try { data = JSON.parse(e.data); } catch { return; } this.on[ch.label](data); };
  if (ch.readyState === 'open') ch.onopen();
 }
 drop() {
  const pc = this.pc, was = this.up; this.pc = this.sureWay = this.fastWay = null; this.up = false;
  pc?.close(); if (was && !this.closed) this.on.down();
 }
 sure(message) { if (this.up && this.sureWay.readyState === 'open') this.sureWay.send(JSON.stringify(message)); }
 // An old packet is worthless: never let them pile up on a slow line.
 fast(packet) { if (this.up && this.fastWay.readyState === 'open' && this.fastWay.bufferedAmount < 16000) this.fastWay.send(JSON.stringify(packet)); }
 stop(why) { if (this.closed) return; this.close(); this.on.error(why); }
 close() { this.closed = true; this.drop(); }
}
