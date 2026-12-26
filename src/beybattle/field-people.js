// The Wind Road cast as little figures: the same hair, colours and scarves as their portraits in assets/trainers/.
import * as T from 'three';
import {TAU, at, ball, box, canvas, cone, cyl, matte, merge, paint, ring, rng} from './field-kit.js';
const LOOK = {
 trainer:{skin:'#f2c09a', hair:['#1b2240','#39467a'], eyes:'#8a5a2c', coat:'#1f7a70', trim:'#14514f', shirt:'#efe3cc', legs:'#3a3550', shoes:'#7a4a26', scarf:'#ffc93a', style:'messy', strap:1},
 sora:{skin:'#e3a87f', hair:['#aeb4c0','#f1f3f7'], eyes:'#6b4a2a', coat:'#efe0c3', trim:'#c9b48e', shirt:'#c07a30', legs:'#5a4634', shoes:'#4a3222', style:'swept', apron:1, beard:1, goggles:1, big:1.08},
 ren:{skin:'#f0b88e', hair:['#a5290f','#ff6a2e'], eyes:'#b0591c', coat:'#26335c', trim:'#18203e', shirt:'#efe3cc', legs:'#4a3a34', shoes:'#7a4a26', scarf:'#ff4a34', style:'spiky', tail:1},
 mio:{skin:'#c98a5e', hair:['#33201a','#6b4532'], eyes:'#7a4a22', coat:'#3f9a4c', trim:'#27692f', shirt:'#e9ddb6', legs:'#6b5636', shoes:'#5a3a20', style:'braid', cape:'#4fb35c', bag:1},
 aki:{skin:'#9a6238', hair:['#241812','#4d3423'], eyes:'#5e3a1a', coat:'#2f56c4', trim:'#1d3a8c', shirt:'#e9ddb6', legs:'#284aa8', shoes:'#5a3a20', style:'curly', cap:'#2c50c0', goggles:1, straps:1},
 yuki:{skin:'#fbdcc8', hair:['#8f9ccc','#e4e9fb'], eyes:'#2f7fe0', coat:'#a9cff5', trim:'#4d7fc0', shirt:'#2f4f8c', legs:'#2b4576', shoes:'#30507e', style:'bob', cape:'#bfe0ff', gem:1},
 kaede:{skin:'#c98e62', hair:['#5a1a12','#b5402a'], eyes:'#c98a1c', coat:'#4b4a58', trim:'#2f2e3a', shirt:'#efe0c3', legs:'#3a3038', shoes:'#5a3320', scarf:'#ff5636', style:'ponytail', pauldron:1, big:1.06},
 echo:{skin:'#8f7fe0', hair:['#2a1c66','#6a4fd0'], eyes:'#ffffff', coat:'#5a45b8', trim:'#3a2a88', shirt:'#a99af0', legs:'#392a80', shoes:'#2c2068', scarf:'#8f7bf0', style:'messy', ghost:1}
};
const R = .31;   // head
// Eyes open on the left half of the picture, closed on the right.
const face = look => canvas(512, 256, x => {
 for (const shut of [0, 1]) {
  x.save(); x.translate(shut*256, 0); x.lineCap = 'round';
  for (const s of [-1, 1]) {
   const ex = 128+s*47;
   if (shut) { x.strokeStyle = look.ghost ? '#fff' : '#2a1a18'; x.lineWidth = 8; x.beginPath(); x.arc(ex, 126, 20, .15*Math.PI, .85*Math.PI); x.stroke(); }
   else if (look.ghost) { const g = x.createRadialGradient(ex, 132, 0, ex, 132, 34); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#ead9ff'); g.addColorStop(1, '#c9a8ff00'); x.fillStyle = g; x.beginPath(); x.ellipse(ex, 132, 26, 34, 0, 0, TAU); x.fill(); }
   else {
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ex, 134, 26, 34, 0, 0, TAU); x.fill();
    x.fillStyle = look.eyes; x.beginPath(); x.ellipse(ex-s*3, 137, 19, 27, 0, 0, TAU); x.fill();
    x.fillStyle = '#1a1014'; x.beginPath(); x.ellipse(ex-s*3, 138, 11, 18, 0, 0, TAU); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(ex-s*3+6, 126, 8, 0, TAU); x.arc(ex-s*3-7, 150, 4, 0, TAU); x.fill();
    x.strokeStyle = '#231518'; x.lineWidth = 8; x.beginPath(); x.ellipse(ex, 132, 26, 32, 0, 1.12*Math.PI, 1.88*Math.PI); x.stroke();
   }
   if (!look.ghost) { x.strokeStyle = look.hair[0]; x.lineWidth = 8; x.beginPath(); x.moveTo(ex-18, 84-s*3); x.lineTo(ex+18, 84+s*3); x.stroke(); x.fillStyle = '#ff6a5a48'; x.beginPath(); x.ellipse(128+s*78, 174, 17, 10, 0, 0, TAU); x.fill(); }
  }
  x.strokeStyle = look.ghost ? '#fff' : '#7a2f28'; x.lineWidth = 6; x.beginPath(); look.beard ? x.arc(128, 176, 16, .2*Math.PI, .8*Math.PI) : x.arc(128, 172, 14, .15*Math.PI, .85*Math.PI); x.stroke(); x.restore();
 }
});
const UP = new T.Vector3(0, 1, 0);
// A fat, soft drop with a pointed end: every lock of hair is one of these.
const drop = (w, len, seg=9) => new T.LatheGeometry([[0, -.12], [.62, -.05], [.95, .12], [1, .3], [.82, .55], [.45, .82], [0, 1]].map(([a, b]) => new T.Vector2(a*w, b*len)), seg);
// One lock that grows out of the scalp and curls down as it leaves it.
function lock(yaw, pitch, len, wide, [low, top], bend=.25) {
 const g = drop(wide, len), p = g.attributes.position;
 for (let i = 0; i < p.count; i++) { const k = Math.max(0, p.getY(i)/len); p.setZ(i, p.getZ(i)+k*k*len*bend); }
 g.computeVertexNormals(); const painted = paint(g, low, top), out = new T.Vector3(Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), Math.cos(yaw)*Math.cos(pitch)), q = new T.Quaternion().setFromUnitVectors(UP, out);
 painted.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)); return painted.translate(out.x*R*.84, out.y*R*.84, out.z*R*.84);
}
function hair(look) {
 const h = look.hair, list = [], r = rng(look.style.length*97+3), cap = (cut, tilt=-.42, size=1.09) => list.push(at(paint(new T.SphereGeometry(R*size, 20, 12, 0, TAU, 0, Math.PI*cut), h[0], h[1]), 0, .01, -.012, tilt)), tuft = (...a) => list.push(lock(...a));
 // Fringe over the forehead, shared by everyone without a cap.
 const fringe = (n, len, w, up=.86) => { for (let i = 0; i < n; i++) { const k = i/(n-1)-.5; list.push(at(paint(drop(w, len*(1+Math.abs(k)*.7)), h[1], h[0]), k*R*1.75, R*(up-Math.abs(k)*.18), R*(.72-Math.abs(k)*.5), Math.PI-.62, 0, k*1.1)); } };
 if (look.style === 'messy') { cap(.52, -.62); for (let i = 0; i < 24; i++) tuft(Math.PI*.46+(i*.618%1)*Math.PI*1.08, -.25+(i/24)*1.4, .22+r()*.08, .1, h, .5); for (let i = 0; i < 7; i++) tuft(-1.2+i*.4, 1.02+(i%2)*.22, .2, .09, h, .7); fringe(6, .17, .062); }
 if (look.style === 'spiky') { cap(.52, -.62); for (let i = 0; i < 22; i++) tuft(Math.PI*.46+(i*.618%1)*Math.PI*1.08, -.1+(i/22)*1.4, .28+r()*.1, .1, h, -.12); for (let i = 0; i < 7; i++) tuft(-1.2+i*.4, .95+(i%2)*.25, .28, .09, h, -.1); fringe(5, .13, .06, .92); }
 if (look.style === 'swept') { cap(.52, -.6); for (let i = 0; i < 20; i++) tuft(Math.PI*.46+(i*.618%1)*Math.PI*1.08, -.25+(i/20)*1.35, .2+r()*.06, .1, h, .5); for (let i = 0; i < 6; i++) tuft(-1.1+i*.44, 1.08+(i%2)*.2, .19, .09, h, -.5); }
 if (look.style === 'curly') { for (let i = 0; i < 26; i++) { const a = Math.PI*.42+i/25*Math.PI*1.16, y = -.1+(i%3)*.09; list.push(at(ball(.075+r()*.02, h[0], h[1], 8), Math.sin(a)*R*1.02, y-.03, Math.cos(a)*R*1.02)); } for (let i = 0; i < 6; i++) list.push(at(ball(.055, h[0], h[1], 8), -.2+i*.08, .16, .25)); }
 if (look.style === 'bob') { cap(.55, -.55, 1.1); for (let i = 0; i < 19; i++) { const a = .72+i/18*(TAU-1.44); list.push(at(paint(drop(.088, .4), h[1], h[0]), Math.sin(a)*R*.95, .1, Math.cos(a)*R*.95, Math.PI)); } fringe(7, .17, .06); for (let i = 0; i < 9; i++) { const a = -1.5+i*.375; list.push(at(ball(.034, h[0], h[1], 7), Math.sin(a)*R*1.08, .2, Math.cos(a)*R*.86)); } }
 if (look.style === 'braid') { cap(.54, -.58, 1.09); for (let i = 0; i < 18; i++) tuft(Math.PI*.46+(i*.618%1)*Math.PI*1.08, -.4+i/18*1.1, .2, .1, h, .7); fringe(6, .18, .062); for (let i = 0; i < 6; i++) list.push(at(ball(.075-i*.005, h[0], h[1], 9), .235+i*.004, -.14-i*.085, .12+i*.012, 0, 0, 0, [1.05, .9, 1])); list.push(at(ball(.035, '#ffd24a', '#ffe9a0', 8), .26, -.64, .19)); }
 if (look.style === 'ponytail') { cap(.54, -.58); fringe(6, .18, .062); list.push(at(ring(.09, .03, '#ffd24a', 14), 0, .3, -.17, 1)); for (let i = 0; i < 9; i++) list.push(at(ball(.12-i*.008, h[0], h[1], 9), Math.sin(i*1.2)*.02, .36-i*i*.012, -.2-i*.052, .6, 0, 0, [.95, 1, .95])); for (const s of [-1, 1]) list.push(at(paint(drop(.045, .34), h[1], h[0]), s*.27, -.1, .13, Math.PI)); }
 if (look.cap) list.push(at(paint(new T.SphereGeometry(R*1.14, 20, 10, 0, TAU, 0, Math.PI*.5), look.cap, '#5a80f0'), 0, .1, -.03, -.3), at(cyl(.2, .22, .035, '#16286a', '#16286a', 18), 0, .215, .22, -.05, 0, 0, [1, 1, .72]));
 if (look.goggles) { const up = look.cap ? .3 : .25, out = look.cap ? .235 : .225; for (const s of [-1, 1]) list.push(at(ring(.075, .024, '#d9962e', 16), s*.095, up, out, -.75), at(ball(.068, '#24506e', '#b8e6ff', 10), s*.095, up-.008, out-.012)); }
 if (look.beard) { list.push(at(paint(new T.SphereGeometry(R*.96, 18, 10, 0, TAU, Math.PI*.6, Math.PI*.4), h[1], h[0]), 0, -.015, .035)); for (const s of [-1, 1]) list.push(at(ball(.05, h[1], h[1], 8), s*.045, -.115, .285, 0, 0, s*.5, [1.5, .7, .8])); }
 return merge(list);
}
function torso(look) {
 const l = [at(paint(new T.CylinderGeometry(.15, .225, .36, 16), look.trim, look.coat), 0, .18, 0), at(cyl(.232, .236, .045, '#5a3a22', '#7a4f2e', 16), 0, .055, 0), at(box(.07, .055, .02, '#ffc53a'), 0, .055, .232), at(paint(new T.CylinderGeometry(.075, .115, .24, 10), look.shirt), 0, .2, .092, .04)];
 if (look.apron) l.push(at(box(.27, .3, .03, '#a8641f', '#c98534'), 0, .13, .2, -.14), at(box(.13, .08, .02, '#8a5218'), 0, .1, .225, -.14));
 if (look.scarf) l.push(at(paint(new T.TorusGeometry(.135, .062, 9, 20), look.scarf), 0, .37, .015, Math.PI/2, 0, 0, [1, .92, 1]), at(ball(.06, look.scarf, look.scarf, 9), .05, .325, .15));
 if (look.cape) l.push(at(paint(new T.CylinderGeometry(.14, .31, .33, 20, 1, true, .62, TAU-1.24), look.trim, look.cape), 0, .22, -.015), at(paint(new T.TorusGeometry(.135, .045, 8, 20), look.cape), 0, .37, 0, Math.PI/2), at(ball(.035, look.gem ? '#3fd8ff' : '#ffd24a', '#ffffff', 8), 0, .325, .155));
 if (look.strap || look.bag) l.push(at(box(.05, .43, .02, '#6b4123'), 0, .2, .185, -.17, 0, .62), at(box(.15, .13, .08, '#7a4a26', '#93602f'), -.22, .03, .07));
 if (look.straps) for (const s of [-1, 1]) l.push(at(box(.045, .32, .02, '#6b4123'), s*.09, .2, .185, -.15), at(ball(.022, '#ffc53a', '#ffe9a0', 6), s*.09, .16, .205));
 if (look.pauldron) l.push(at(paint(new T.SphereGeometry(.13, 14, 8, 0, TAU, 0, Math.PI*.55), '#8a5a22', '#ffd27a'), -.215, .29, 0, 0, 0, .5));
 return merge(l);
}
const arm = look => merge([at(paint(new T.CapsuleGeometry(.055, .15, 4, 9), look.trim, look.coat), 0, -.1, 0), at(ball(.057, look.skin, look.skin, 9), 0, -.225, 0)]);
const leg = look => merge([at(cyl(.075, .068, .17, look.legs, look.legs, 10), 0, -.085, 0), at(paint(new T.SphereGeometry(.088, 11, 8), look.shoes, look.shoes), 0, -.185, .03, 0, 0, 0, [1, .72, 1.3])]);

export function makePerson(id, {shadow=true, spot}={}) {
 const look = LOOK[id] || LOOK.trainer, group = new T.Group(), body = new T.Group(), mat = matte({roughness:.62}); group.add(body); if (look.big) body.scale.setScalar(look.big);
 if (look.ghost) { mat.emissive.set('#5a30d8'); mat.emissiveIntensity = .55; mat.transparent = true; mat.opacity = .92; }
 const add = (geo, parent, x=0, y=0, z=0, m=mat) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shadow && !look.ghost; parent.add(o); return o; };
 const chest = add(torso(look), body, 0, .2, 0), head = new T.Group(); head.position.set(0, .82, 0); head.rotation.x = -.2; body.add(head);   // chin up: the camera looks down on them
 add(merge([ball(R, look.skin, look.skin, 22), ...[-1, 1].map(s => at(ball(.062, look.skin, look.skin, 8), s*R*.97, -.02, .01)), at(ball(.026, look.skin, look.skin, 7), 0, -.06, R*1.01)]), head); add(hair(look), head);
 const map = face(look); map.repeat.set(.5, 1); const mask = add(new T.SphereGeometry(R*1.012, 24, 16, Math.PI/2-.92, 1.84, Math.PI/2-.8, 1.6), head, 0, 0, 0, new T.MeshBasicMaterial({map, transparent:true, depthWrite:false, toneMapped:!look.ghost})); mask.castShadow = false; mask.renderOrder = 2; if (look.ghost) mask.material.color.setScalar(2.2);
 const legs = [-1, 1].map(s => add(leg(look), body, s*.09, .235, 0)), arms = [-1, 1].map(s => { const a = add(arm(look), body, s*.2, .5, 0); a.rotation.z = s*.34; return a; });
 let tail = null; if (look.scarf) { tail = add(paint(at(new T.BoxGeometry(.11, .025, .36, 1, 1, 6), 0, 0, -.18), look.scarf), body, -.05, .55, -.12); tail.rotation.x = -.7; }
 if (spot) { const s = new T.Mesh(new T.CircleGeometry(.34, 20).rotateX(-Math.PI/2), spot); s.position.y = .02; s.userData.keep = true; group.add(s); }
 let phase = Math.random()*6, turn = 0, blink = 2+Math.random()*3, cheer = 0;
 return {id, group, head,
  look(x, z) { turn = Math.atan2(x, z); }, snap() { body.rotation.y = turn; }, cheer(t=1.6) { cheer = t; },
  pace(n) { phase += n; },
  update(dt, {moving=0, slide=false, throwing=0, wind=0, still=false}={}) {
   const d = ((turn-body.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI; body.rotation.y += d*(1-Math.exp(-dt*14)); phase += dt*(moving ? 13*moving : 2.2); cheer = Math.max(0, cheer-dt);
   const s = Math.sin(phase), run = moving ? .85*moving : 0, hop = cheer > 0 ? Math.abs(Math.sin(cheer*8))*.22 : 0; if (still && !moving) { body.position.y = hop; }
   legs[0].rotation.x = slide ? -.35 : s*run; legs[1].rotation.x = slide ? .3 : -s*run; body.position.y = moving ? Math.abs(s)*.05 : hop+(look.ghost ? .1+Math.sin(phase*.6)*.05 : 0); body.rotation.x = moving ? .12 : slide ? -.1 : 0;
   chest.scale.y = 1+(moving ? 0 : Math.sin(phase)*.018); head.position.y = .82+(moving ? -Math.abs(s)*.015 : Math.sin(phase)*.008); head.rotation.z = moving ? s*.035 : 0;
   arms[0].rotation.x = cheer > 0 ? -2.7 : throwing > 0 ? -2.6+throwing*3.6 : slide ? -.9 : -s*run*.9; arms[1].rotation.x = cheer > 0 ? -2.7 : slide ? -.9 : s*run*.9; for (const i of [0, 1]) arms[i].rotation.z = (i ? 1 : -1)*(slide ? 1.1 : cheer > 0 ? .5 : .34);
   if (tail) { tail.rotation.x = -.75+(moving || slide ? .6 : 0)+Math.sin(phase*.8)*(.06+wind*.16); tail.rotation.y = Math.sin(phase*.5)*(.1+wind*.25); }
   blink -= dt; map.offset.x = blink < .12 ? .5 : 0; if (blink < 0) blink = 2+Math.random()*3.4;
  }
 };
}
