// How everyone moves. Pure numbers from the state of the simulation: the same moment always looks the same.
import {ROLL} from './engine.js';
const {sin, cos, min, max, abs, PI} = Math, TAU = PI*2, soft = x => { x = max(0, min(1, x)); return x*x*(3-2*x); };

// s: {id, time, walk (distance), go 0..1, lean [x, z] (its own way of looking), kick 0..1, drum (turns), load 0..1, roll 0..1, act 0..1, ouch, down 0..1, won 0..1, calm}
export function heroPose(s) {
 const swing = sin(s.walk*2.6)*s.go*.95, bob = abs(cos(s.walk*2.6))*.09*s.go, breathe = s.calm ? 0 : sin(s.time*2.4)*.018, back = s.lean[1] < -.2 ? -1 : 1, load = sin(min(1, s.load)*PI);
 const pose = {
  legL:{r:[swing*back, 0, 0], p:[0, max(0, -sin(s.walk*2.6+.6))*.1*s.go, 0]}, legR:{r:[-swing*back, 0, 0], p:[0, max(0, sin(s.walk*2.6+.6))*.1*s.go, 0]},
  body:{p:[0, bob+breathe, 0], r:[s.lean[1]*.2*s.go-s.kick*.07, sin(s.walk*2.6)*.09*s.go, -s.lean[0]*.2*s.go]},
  head:{r:[-s.lean[1]*.12*s.go-s.kick*.05+load*.28, -sin(s.walk*2.6)*.08*s.go, s.lean[0]*.1*s.go], p:[0, breathe*.7, 0]},
  gun:{p:[0, load*-.1, -s.kick*.17], r:[-s.kick*.2+load*.75, load*.5, 0]}
 };
 if (s.id === 'pattern') { const open = s.act, flap = s.calm ? 0 : sin(s.time*3.2)*.06+s.go*.08*sin(s.walk*2.6); pose.drum = {r:[0, 0, -s.drum*TAU/6+load*TAU]}; for (const [n, k] of [['wingL', 1], ['wingR', -1]]) pose[n] = {r:[-.62+.5*open, -k*(.55-.35*open)+k*flap, k*(.12+.3*open)], s:1+.35*open}; }
 if (s.id === 'zip') { pose.ears = {r:[-.25-s.go*.5-s.act*.5+(s.calm ? 0 : sin(s.time*5+s.walk*2)*.05), 0, sin(s.walk*2.6)*.07*s.go]}; const odd = s.drum%2 ? 1 : 0; pose.gun = {p:[0, load*-.1, -s.kick*.16*odd], r:[-s.kick*.3*odd+load*.9, load*-.3, 0]}; pose.armL = {p:[0, load*-.1, -s.kick*.16*(1-odd)], r:[-s.kick*.3*(1-odd)+load*.9, load*.3, 0]}; }
 if (s.id === 'mallow') { pose.gun.p[2] -= s.kick*.14; pose.body.s = [1+s.kick*.05, 1-s.kick*.05+breathe, 1+s.kick*.05]; }
 if (s.id === 'wren') pose.cape = {r:[-s.go*.35*max(0, s.lean[1])-(s.calm ? 0 : .04*sin(s.time*3+s.walk)), 0, 0]};
 if (s.act > 0 && s.id === 'pattern') { pose.body.p[1] += .35*s.act; pose.legL.r[0] = .5*s.act; pose.legR.r[0] = -.25*s.act; pose.legL.p[1] += .35*s.act; pose.legR.p[1] += .35*s.act; }
 if (s.won > 0) { const j = abs(sin(s.time*5))*.35*s.won*(s.calm ? .2 : 1); for (const k of ['body', 'legL', 'legR']) pose[k].p = [0, (pose[k].p?.[1] || 0)+j, 0]; pose.gun.r = [-1.15*s.won, 0, 0]; pose.gun.p = [0, .3*s.won, -.12*s.won]; if (pose.armL) pose.armL = {r:[-1.15*s.won, 0, 0], p:[0, .25*s.won, 0]}; pose.head.r[0] = -.2*s.won; }
 if (s.down > 0) { const d = soft(s.down); pose.head.r = [.5*d, 0, .2*d]; pose.gun.r = [.8*d, .4*d, 0]; pose.legL.r = [-1.3*d, .3*d, 0]; pose.legR.r = [-1.3*d, -.3*d, 0]; for (const k of ['body', 'legL', 'legR']) pose[k].p = [0, -.33*d, 0]; pose.body.r = [.12*d, 0, .1*d]; }
 return pose;
}
export const rollTurn = left => soft(1-left/ROLL)*TAU;

// A toy that winds up shakes and squats; the key turns while it does, and hangs still when its spring has run down.
export function toyPose(t, time, warn, calm=false) {
 const step = t.wind*10, fast = t.mode === 'act' ? 1 : 0, shake = calm ? 0 : sin(time*55)*.03*warn, weak = t.open || t.dizzy > 0, key = {r:[0, 0, weak ? sin(time*3)*.15 : t.wind*(3+warn*16+fast*12)]}, walking = t.mode === 'walk' ? 1 : 0, mind = t.mind || {};
 const wob = weak && !calm ? sin(time*7)*.12 : 0, root = {p:[shake, 0, 0], r:[0, 0, wob], s:1};
 switch (t.type) {
  case 'scuttle': { const up = warn, out = fast; const trip = t.open ? 1 : 0; return {root:trip ? {p:[0, .1, 0], r:[.95, 0, wob], s:1} : root, body:{p:[0, abs(sin(step))*.05*walking, 0], r:[-.18*up+.16*out, 0, sin(step)*.05*walking]}, clawL:{r:[-1.25*up+.1*out, -.25*up+.3*out, 0], p:[0, .2*up, .16*out]}, clawR:{r:[-1.25*up+.1*out, .25*up-.3*out, 0], p:[0, .2*up, .16*out]}, key}; }
  case 'pepper': { const lift = t.mode === 'warn' ? soft(warn*1.6) : t.mode === 'rest' ? soft(t.t/t.span) : 0; return {root, body:{p:[0, abs(sin(step*.8))*.04*walking, 0], s:[1+.06*warn, 1-.08*warn, 1+.06*warn], r:[0, 0, sin(step*.8)*.06*walking]}, lid:{r:[-1.15*lift, 0, 0]}, gun:{p:[0, -.12+.26*lift, 0]}, key}; }
  case 'hopper': { const squat = t.mode === 'warn' ? .62*warn : t.mode === 'rest' ? .35*sin(min(1, (1-t.t/t.span)*4)*PI) : 0, air = t.mode === 'act' ? sin((1-t.t/t.span)*PI) : 0, hop = walking*abs(sin(step*.55))*.16, tall = .3*(1-squat)+.5*air+hop; return {root, feet:{p:[0, hop*.7, 0], r:[.5*air, 0, 0]}, spring:{s:[1+squat*.3, max(.06, tall), 1+squat*.3], p:[0, hop*.7, 0]}, body:{p:[0, tall-.3+hop*.7, 0], s:[1+.16*squat, 1-.18*squat, 1+.16*squat], r:[-.2*air, 0, 0]}, key}; }
  case 'bumper': return {root, body:{p:[0, abs(sin(step))*.03*walking, -.12*warn], r:[.1*warn-.14*fast, 0, sin(step)*.03*walking]}, plate:{p:[0, 0, .1*fast], r:[.1*fast, 0, 0]}, key};
  case 'twirl': { const spin = t.mode === 'act' ? 1 : warn, tip = weak ? .32 : .1*(1-spin); return {root:{p:[shake, 0, 0], r:[tip*sin(time*4), 0, tip*cos(time*4)], s:1}, body:{p:[0, .05*abs(sin(step))*walking, 0]}, head:{p:[0, .04*sin(step)*walking, 0]}, key}; }
  case 'horse': return {root, body:{r:[.12*sin(time*5+(t.seat || 0)), 0, 0]}};
  case 'clatter': { const beat = mind.what === 'drum' && t.mode === 'warn' ? warn : 0, hit = mind.what === 'drum' ? max(0, 1-(t.span-t.t)*6) : 0, march = mind.what === 'march' ? warn+fast : 0, call = mind.what === 'call' ? warn : 0, low = t.open ? 1 : 0, leg = sin(step*.7)*(walking*.5+fast*1.1); return {root:{p:[shake, 0, 0], r:[0, 0, wob*.3], s:1}, legL:{r:[leg, 0, 0]}, legR:{r:[-leg, 0, 0]}, body:{p:[0, abs(cos(step*.7))*.08*(walking+fast)-.12*low, 0], r:[.28*low+.2*march, 0, 0]}, head:{r:[.35*low-.3*call, 0, .1*low*sin(time*2)]}, armL:{r:[-1.35*beat+.35*hit-1.9*call, 0, 0]}, armR:{r:[-1.35*(beat > .5 ? beat : beat*.4)+.35*hit-.4*march, 0, 0]}, drum:{s:1+.06*hit}, key}; }
  case 'merry': { const turn = -(mind.turn || 0), low = t.open ? 1 : 0; return {root:{p:[shake, 0, 0], r:[0, 0, wob*.25], s:1}, base:{r:[0, turn, 0]}, body:{p:[0, .05*sin(time*4)*(1-low)-.1*low, 0], r:[.2*low, 0, 0]}, roof:{r:[0, turn*1.2, 0], p:[0, -.1*low, 0]}, key}; }
  case 'overwind': { const air = mind.what === 'hop' ? warn+fast : 0, low = t.open ? 1 : 0, wide = mind.what === 'hands' ? max(warn, fast) : 0, call = mind.what === 'call' || mind.what === 'gears' ? warn : 0, leg = sin(step*.7)*walking*.5; return {root:{p:[shake, 0, 0], r:[0, 0, wob*.25], s:1}, legL:{r:[leg-.5*air, 0, 0]}, legR:{r:[-leg-.5*air, 0, 0]}, body:{p:[0, abs(cos(step*.7))*.07*walking-.28*low-.22*air*(t.mode === 'warn' ? 1 : 0), 0], r:[.26*low-.15*air, 0, 0]}, handA:{r:[0, 0, -time*(low ? .1 : 2.4)]}, handB:{r:[0, 0, -time*(low ? .02 : .4)]}, armL:{r:[-1.7*call, 0, 1.0*wide]}, armR:{r:[-1.7*call, 0, -1.0*wide]}, head:{r:[.3*low, 0, sin(time*2)*(.05+.1*low)]}, key}; }
 }
 return {root};
}
