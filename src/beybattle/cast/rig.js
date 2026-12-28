// Puts a drawing together: the finished picture for the build script, or a living one for the page.
import {MOODS} from './face.js';
import {acting} from './head.js';
import {sheet} from './pen.js';
import * as echo from './cast/echo.js';
import * as aki from './cast/aki.js';
import * as kaede from './cast/kaede.js';
import * as mio from './cast/mio.js';
import * as ren from './cast/ren.js';
import * as sora from './cast/sora.js';
import * as trainer from './cast/trainer.js';
import * as yuki from './cast/yuki.js';
export {MOODS};
export const CAST = {trainer, ren, echo, sora, mio, aki, yuki, kaede};
export const moodOf = (id, name, more) => ({...MOODS.calm, ...MOODS[name], ...CAST[id].LOOK.moods?.[name], ...more});
// Where each layer sits for a mood. `b` is a breath, 0 to 1: the chest lifts, and the head follows a little later.
export const pose = (look, m, b=0) => { const y = (look.sink ?? 30)-(m.lift || 0)-b*3.5; return {all:`rotate(${(m.lean || 0).toFixed(2)} 450 1210)`, head:`translate(0 ${y.toFixed(2)}) rotate(${m.tilt.toFixed(2)} ${(look.nape || [450, 640]).join(' ')})${look.headSize ? ` translate(${look.nape.map(v => (v*(1-look.headSize)).toFixed(1)).join(' ')}) scale(${look.headSize})` : ''}`, near:`rotate(${(look.pose === 'still' ? 0 : m.arm || 0).toFixed(2)} ${(look.pivot || [262, 770]).join(' ')})`, chest:`translate(0 ${(-b*2.4).toFixed(2)})`}; };
// `bare` leaves out what blows behind the body, for a page that paints that on its own.
export function portrait(id, mood='calm', {t=0, box=[0, 0, 900, 1200], w=900, more={}, uid='', bare=false}={}) {
 const who = CAST[id], look = who.LOOK, P = sheet(id+mood+uid+'_'), m = moodOf(id, mood, more), d = who.draw(P, look, m, {t}), T = pose(look, m), g = (n, s, at) => P.g(n, s || '', at ? ` transform="${at}"` : '');
 const body = (d.aura || '')+`<g${look.fit ? ` transform="translate(${look.fit[1]} ${look.fit[2]}) scale(${look.fit[0]})"` : ''}>`+g('all', (bare ? '' : g('tail', d.tail))+g('hair-back', d.back, T.head)+g('arms', d.arms)+g('body', d.body)+g('sleeves', d.sleeves)+g('neck', d.neck)+g('near-arm', d.near, T.near)+g('scarf', d.scarf+(d.over || ''))+g('head', d.head, T.head), T.all)+'</g>';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" width="${w}" height="${Math.round(w*box[3]/box[2])}">${P.defs()}${body}</svg>`;
}
// A living portrait: moods blend, eyes blink, the chest breathes and the scarf keeps blowing. Only the parts that act are redrawn.
let serial = 0;
export function mount(el, id, mood='calm') {
 const who = CAST[id], look = who.LOOK, uid = 'l'+serial++; el.innerHTML = portrait(id, mood, {uid}); const part = {}; for (const n of ['all', 'tail', 'hair-back', 'head', 'near-arm', 'scarf', 'neck', 'mouth', 'eyes', 'brows', 'sweat']) part[n] = el.querySelector(`[data-part="${n}"]`);
 let from = moodOf(id, mood), to = from, mix = 1, blink = 1.4, words = 0, last = '', lastTail = -1; const num = (a, b, k) => typeof b === 'number' ? (a ?? 0)+(b-(a ?? 0))*k : b;
 const blend = k => { const o = {...to}; for (const n of Object.keys(to)) if (typeof to[n] === 'number') o[n] = num(from[n], to[n], k); o.gaze = [0, 1].map(i => num(from.gaze[i], to.gaze[i], k)); o.mouth = k < .4 ? from.mouth : to.mouth; return o; };
 return {
  mood(name) { from = blend(mix); to = moodOf(id, name); mix = 0; }, talk(seconds=1.2) { words = seconds; },
  // `still` is reduced motion: the mood still changes, at once, and nothing else moves.
  update(dt, t, {still=false, wind=1}={}) {
   mix = still ? 1 : Math.min(1, mix+dt/.18); blink -= dt; if (blink < -.13) blink = 2.2+Math.random()*2.6; words = Math.max(0, words-dt);
   const e = 1-(1-mix)**2, m = blend(e), b = still ? 0 : .5+.5*Math.sin(t*1.9), T = pose(look, m, b); if (!still && blink < 0 && look.pose !== 'still') m.open = m.open*Math.abs(blink+.065)/.065*.9+.02; if (words > 0) { m.mouth = 'talk'; m.talk = Math.round(Math.abs(Math.sin(t*11)*Math.sin(t*4.3+1))*4)/4; }
   part.all.setAttribute('transform', T.all); for (const n of ['hair-back', 'head']) part[n].setAttribute('transform', T.head); part['near-arm'].setAttribute('transform', T.near+' '+T.chest); part.scarf.setAttribute('transform', T.chest); if (part.sweat) part.sweat.style.opacity = to.sweat ? e : 0;
   const key = [m.open, m.lower, m.bi, m.bo, m.by, m.mouth, m.talk, m.gaze].join(); if (key !== last) { last = key; const P = sheet(uid+'a_'), a = (who.acting || acting)(P, look, m); part.eyes.innerHTML = P.defs()+a.eyes; part.mouth.innerHTML = a.mouth; part.brows.innerHTML = a.brows; }
   const beat = Math.floor(t*30); if (!still && who.tail && look.pose !== 'still' && beat !== lastTail) { lastTail = beat; const P = sheet(uid+'t_'); part.tail.innerHTML = who.tail(P, look, t*2.4, wind); }
  }
 };
}
