// Every sound is made here, live: no files to load. Key shots climb a scale, so a good run plays a tune.
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], hz = n => 440*2**((n-69)/12);
// One little march for each place: root note and four chords.
const SONGS = [{root:48, chords:[0, 5, 7, 5], step:.15, lead:[0, 4, 7, 12, 7, 4, 9, 7]}, {root:50, chords:[0, 9, 5, 7], step:.162, lead:[0, 7, 4, 9, 12, 9, 4, 7]}, {root:45, chords:[0, 3, 8, 7], step:.14, lead:[0, 3, 7, 12, 10, 7, 3, 7]}];
// The blasters: a pop of air and a spring, one colour each.
const SHOTS = {pattern:[520, 190, .07, .13], zip:[880, 380, .045, .1], mallow:[230, 80, .16, .3], wren:[1250, 240, .13, .2]};

export class Sound {
 constructor() { this.ctx = null; this.on = false; this.beat = 0; this.due = 0; this.last = {}; this.climb = 0; this.climbAt = 0; }
 start() {
  if (this.ctx) return true; const Audio = window.AudioContext || window.webkitAudioContext; if (!Audio) return false; try { this.ctx = new Audio(); } catch { return false; }
  const c = this.ctx, squash = c.createDynamicsCompressor(); this.out = c.createGain(); this.out.gain.value = .5; this.out.connect(squash); squash.connect(c.destination); this.music = c.createGain(); this.music.gain.value = 0; this.music.connect(this.out);
  this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1; return true;
 }
 tone(f, {at=0, len=.2, vol=.2, type='sine', to=0, attack=.004, bus=this.out}={}) {
  const t = this.ctx.currentTime+at, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t+len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t+attack); g.gain.exponentialRampToValueAtTime(.0001, t+len); o.connect(g); g.connect(bus); o.start(t); o.stop(t+len+.02);
 }
 hiss({at=0, len=.3, vol=.2, from=800, to=3000, q=1.2, type='bandpass', bus=this.out}={}) {
  const t = this.ctx.currentTime+at, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t+len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t+Math.min(.02, len*.2)); g.gain.exponentialRampToValueAtTime(.0001, t+len); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random()*.5); s.stop(t+len+.02);
 }
 // A toy piano: a struck bar with a bright overtone.
 bar(n, vol=.2, at=0, bus=this.out) { this.tone(hz(n), {at, vol, len:.4, type:'triangle', bus}); this.tone(hz(n)*4.02, {at, vol:vol*.25, len:.1, bus}); }
 run(notes, gap, vol=.2) { notes.forEach((n, i) => this.bar(n, vol, i*gap)); }
 // The same sound is not stacked on itself: twenty hits in one frame would only be noise.
 rare(name, gap) { const t = this.ctx.currentTime; if (t-(this.last[name] || -9) < gap) return true; this.last[name] = t; return false; }
 play(kind, e={}) { if (!this.on || !this[`_${kind}`] || !this.start()) return; this.ctx.resume?.().catch(() => {}); try { this[`_${kind}`](e); } catch {} }
 _tap() { this.tone(520, {to:760, len:.07, vol:.16, type:'triangle'}); }
 _shot(e) { const [a, b, len, vol] = SHOTS[e.hero] || SHOTS.pattern; if (e.gold) { this.tone(a*1.5, {to:b, len:.16, vol:.16, type:'triangle'}); this.bar(91, .05); } this.tone(a*(.96+Math.random()*.08), {to:b, len, vol, type:'triangle'}); this.hiss({len:len*.8, vol:vol*.55, from:2600, to:700, q:.8}); }
 _hit(e) { if (this.rare('hit', .035)) return; this.tone(300+Math.random()*60, {to:150, len:.06, vol:.12, type:'triangle'}); if (e.gold) this.tone(700, {to:300, len:.1, vol:.1, type:'triangle'}); }
 _key() { if (this.rare('key', .05)) return; const t = this.ctx.currentTime; this.climb = t-this.climbAt < 1 ? Math.min(this.climb+1, 9) : 0; this.climbAt = t; const n = 76+SCALE[this.climb]; this.tone(hz(n), {len:.16, vol:.13}); this.tone(hz(n+12), {len:.1, vol:.06, at:.02}); }
 _clang(e) { if (this.rare('clang', .06)) return; for (const f of [1740, 2590, 3310]) this.tone(f*(e.boss ? .6 : 1), {len:.13, vol:.05, type:'square'}); }
 _pop(e) { if (e.boss) { this.hiss({len:1, vol:.4, from:260, to:3000, q:.6}); this.run([60, 64, 67, 72, 76, 79, 84], .07, .24); return; } if (this.rare('pop', .03)) return; const k = 1+Math.min(8, e.streak)*.06; this.tone(420*k, {to:1100*k, len:.09, vol:.2, type:'triangle'}); this.hiss({len:.12, vol:.2, from:1400, to:4200}); this.tone(900*k, {to:240, len:.3, vol:.07, at:.06, type:'sawtooth'}); }
 _warn(e) { if (this.rare('warn', .09)) return; if (e.what) { this.tone(190, {to:330, len:.34, vol:.16, type:'sawtooth'}); return; } for (let i = 0; i < 4; i++) this.tone(1200+i*120, {at:i*.045, len:.025, vol:.05, type:'square'}); }
 _spit() { this.tone(300, {to:120, len:.14, vol:.18, type:'square'}); } _hop() { this.tone(200, {to:620, len:.24, vol:.16, type:'triangle'}); }
 _charge(e) { this.tone(e.boss ? 90 : 140, {to:e.boss ? 180 : 320, len:.5, vol:.2, type:'sawtooth'}); this.hiss({len:.5, vol:.14, from:300, to:1200}); }
 _crash(e) { this.tone(e.boss ? 80 : 130, {to:40, len:.4, vol:.36, type:'triangle'}); this.hiss({len:.3, vol:.3, from:1600, to:200, q:.6}); } _dizzy() { [84, 80, 84, 80].forEach((n, i) => this.tone(hz(n), {at:i*.09, len:.1, vol:.07})); }
 _drum() { this.tone(140, {to:55, len:.34, vol:.42, type:'triangle'}); this.hiss({len:.12, vol:.2, from:900, to:300}); } _shock(e) { if (e.size < 5) this.tone(150, {to:60, len:.2, vol:.24, type:'triangle'}); } _call() { this.run([72, 72, 77], .09, .16); }
 _open() { [0, .1, .22, .38, .6].forEach((at, i) => this.tone(700-i*100, {at, to:500-i*80, len:.09, vol:.12, type:'square'})); } _rewound() { if (this.rare('rewound', .1)) return; for (let i = 0; i < 7; i++) this.tone(500+i*90, {at:i*.035, len:.03, vol:.07, type:'square'}); } _mad() { this.tone(110, {to:260, len:.5, vol:.24, type:'sawtooth'}); this.tone(116, {to:275, len:.5, vol:.2, type:'sawtooth'}); }
 _land(e) { if (e.boss) { this.tone(70, {to:36, len:.5, vol:.5, type:'triangle'}); this.hiss({len:.5, vol:.3, from:500, to:90, q:.5}); } else if (!this.rare('land', .08)) this.tone(200, {to:90, len:.09, vol:.1, type:'triangle'}); } _boss() { this.run([48, 48, 51, 48, 54], .16, .26); }
 _burst(e) { this.tone(180, {to:60, len:.16, vol:.24, type:'triangle'}); this.hiss({len:.2, vol:e.r > 1.8 ? .3 : .16, from:900, to:240, q:.7}); } _bonk() { this.tone(160, {to:300, len:.16, vol:.24, type:'triangle'}); } _bounce() { if (!this.rare('bounce', .05)) this.tone(640, {to:900, len:.05, vol:.07}); }
 _roll() { this.hiss({len:.26, vol:.16, from:500, to:2400}); } _close() { this.bar(88, .16); this.bar(93, .14, .06); } _ouch() { this.tone(330, {to:110, len:.24, vol:.3, type:'square'}); this.hiss({len:.16, vol:.16, from:1200, to:400}); } _healed() { this.run([76, 79, 84], .06, .2); } _heart() { this.bar(84, .12); this.bar(88, .1, .08); }
 _pick() { if (!this.rare('pick', .03)) this.tone(1150+Math.random()*120, {to:1500, len:.045, vol:.05}); } _reload() { for (let i = 0; i < 6; i++) this.tone(420+i*50, {at:i*.06, len:.03, vol:.07, type:'square'}); } _loaded() { this.tone(900, {len:.05, vol:.12, type:'square'}); this.tone(1350, {at:.05, len:.07, vol:.1, type:'square'}); }
 _ready() { this.run([79, 84, 88, 91], .05, .2); } _special() { this.hiss({len:.6, vol:.28, from:300, to:5200}); this.run([60, 67, 72, 79, 84], .045, .24); } _volley() { if (this.rare('volley', .1)) return; this.tone(500, {to:200, len:.1, vol:.18, type:'triangle'}); this.hiss({len:.12, vol:.16, from:3200, to:900}); }
 _wave() { this.run([67, 72, 76], .08, .18); } _cleared() { this.run([72, 76, 79, 84], .07, .2); } _part() { this.run([79, 83, 86, 91], .055, .2); } _pad() { this.bar(72, .14); } _powered() { this.run([60, 64, 67, 72, 76, 79], .06, .22); this.hiss({len:.5, vol:.14, from:400, to:4000}); }
 _won() { [72, 72, 72, 76, 79, 84].forEach((n, i) => { this.bar(n, .26, i*.12+(i > 2 ? .06 : 0)); this.tone(hz(n-12), {at:i*.12, len:.2, vol:.1, type:'triangle'}); }); } _down() { [69, 65, 62, 57].forEach((n, i) => this.tone(hz(n), {at:i*.15, len:.34, vol:.2, type:'triangle'})); } _star(e) { this.run([79+(e.i || 0)*4, 86+(e.i || 0)*4], .06, .22); } _best() { this.run([72, 76, 79, 84, 79, 84, 88], .1, .24); }
 set(on) { this.on = !!on; if (!this.ctx) return; (this.on ? this.ctx.resume() : this.ctx.suspend()).catch(() => {}); }
 // Called for every picture while someone plays: it only ever looks a quarter of a second ahead.
 tune(place, playing, heat=0) {
  const c = this.ctx; if (!this.on || !c || c.state !== 'running') return; this.music.gain.setTargetAtTime(playing ? .3 : 0, c.currentTime, .25); if (!playing) { this.due = 0; return; }
  const s = SONGS[place]; if (this.due < c.currentTime) this.due = c.currentTime+.05; while (this.due < c.currentTime+.25) { this.step(s, heat); this.due += s.step*(1-.12*heat); }
 }
 step(s, heat) {
  const at = this.due-this.ctx.currentTime, k = this.beat%8, bar = Math.floor(this.beat/8), n = s.root+s.chords[Math.floor(bar/2)%4], bus = this.music; if (k%4 === 0) this.tone(hz(n-12), {at, len:.24, vol:.36, type:'triangle', bus}); if (k%4 === 2) this.tone(hz(n-5), {at, len:.14, vol:.2, type:'triangle', bus});
  if (k%2 === 0) this.hiss({at, len:.035, vol:k%4 ? .12 : .05, from:6000, to:7500, bus}); if (k === 4) this.hiss({at, len:.09, vol:.16, from:1700, to:900, bus}); if (heat && k%2) this.tone(hz(n+12), {at, len:.07, vol:.1, type:'square', bus});
  if (bar%4 !== 3 || k < 4) this.tone(hz(n+24+s.lead[(k+(bar%2)*3)%8]), {at, len:.13, vol:k%2 ? .07 : .12, type:'triangle', bus}); this.beat++;
 }
}
