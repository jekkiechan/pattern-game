// Entrance scene overlay: title cards timed to the director's intro shots.
// Works over WebGL and Canvas; reduced motion gets one still face-off card.
import {INTRO} from './camera.js';
import {ROLES} from './roster.js';
import {tierClass, tierPlate} from './tiers.js';
import {icon} from '../shared/icons.js';

const COUNT = .55, ROUND_TIME = 1.15;
const TIMELINES = {
 full: [['fly', INTRO.fly], ['player', INTRO.player], ['rival', INTRO.rival], ['versus', INTRO.versus], ['3', COUNT], ['2', COUNT], ['1', COUNT]],
 round: [['round', ROUND_TIME]],
 still: [['versus', 1.9]],
};

export class Entrance {
 constructor(root, {onPhase, onDone}) {
  this.root = root; this.onPhase = onPhase; this.onDone = onDone; this.steps = null;
  root.innerHTML = `<div class="cinema-bar top"></div><div class="cinema-bar bottom"></div>
   <div class="entrance-venue"><small></small><strong></strong><span></span></div>
   ${['player', 'rival'].map(side => `<div class="entrance-blader ${side}"><small>${side === 'player' ? 'YOUR BLADE' : 'YOUR RIVAL'}</small><div class="entrance-tier"></div><strong></strong><span><i></i><em></em></span></div>`).join('')}
   <div class="entrance-versus"><div class="versus-half player"><img alt=""><div class="versus-words"><span></span><b></b></div></div><span class="versus-mark" aria-hidden="true">VS</span><div class="versus-half rival"><img alt=""><div class="versus-words"><span></span><b></b></div></div></div>
   <div class="entrance-count" aria-hidden="true"></div><div class="entrance-round"><small></small><strong></strong></div>
   <button id="skip-intro" class="text-button" type="button">Skip${icon('skip')}</button>`;
  root.querySelector('#skip-intro').onclick = () => this.finish();
 }
 get playing() { return !!this.steps; }
 play(kind, {player, rival, arena, label, round, foe=''}) {
  const q = s => this.root.querySelector(s), fill = (el, small, strong) => { el.querySelector('small').textContent = small; el.querySelector('strong').textContent = strong; };
  fill(q('.entrance-venue'), label, arena.name); q('.entrance-venue span').textContent = arena.tag;
  q('.entrance-blader.rival small').textContent = foe ? foe+'’s blade' : 'YOUR RIVAL';
  for (const [side, cfg] of [['player', player], ['rival', rival]]) {
   const card = q('.entrance-blader.'+side), role = ROLES[cfg.role];
   card.querySelector('strong').textContent = cfg.name; card.querySelector('i').textContent = role.label.toUpperCase(); card.querySelector('em').textContent = cfg.specialName;
   card.className = `entrance-blader ${side} ${tierClass(cfg.tier)}`; card.querySelector('.entrance-tier').innerHTML = tierPlate(cfg.tier);
  card.style.setProperty('--blade', cfg.accent); card.style.setProperty('--role', role.color);
   const half = q('.versus-half.'+side); half.querySelector('img').src = `assets/blades/${cfg.id}.webp`; half.querySelector('b').textContent = cfg.name; half.querySelector('.versus-words span').innerHTML = tierPlate(cfg.tier); half.style.setProperty('--blade', cfg.color);
  }
  fill(q('.entrance-round'), label, 'ROUND '+round);
  this.root.dataset.kind = kind; this.root.hidden = false; this.steps = TIMELINES[kind]; this.index = -1; this.left = 0;
  this.advance();
 }
 advance() {
  const step = this.steps[++this.index]; if (!step) return this.finish();
  this.left += step[1]; this.root.dataset.phase = /\d/.test(step[0]) ? 'count' : step[0];
  const count = this.root.querySelector('.entrance-count'); count.textContent = /\d/.test(step[0]) ? step[0] : '';
  if (count.textContent) { count.classList.remove('beat'); void count.offsetWidth; count.classList.add('beat'); }
  this.onPhase(step[0]);
 }
 update(dt) { if (!this.steps) return; this.left -= dt; while (this.steps && this.left <= 0) this.advance(); }
 cancel() { this.steps = null; this.root.hidden = true; }
 finish() { if (!this.steps) return; this.cancel(); this.onDone(); }
}
