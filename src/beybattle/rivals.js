// Choosing who to fight and how well they play: the sheet behind Battle! on the home screen, behind the rival
// in blade select, and behind "Change rival" after a duel. Any of the 34 blades can be a rival, won or not.
import {ROSTER, BY_PRESTIGE} from './roster.js';
import {LEVEL_ORDER} from './progression.js';
import {title, beyCard} from './cards.js';
import {tierClass, tierName} from './tiers.js';
import {icon} from '../shared/icons.js';

// A level is only how a rival thinks: LEVELS in engine.js. These words must stay true of those numbers.
const LINES = {
 rookie: 'Slow to attack, with long warnings.',
 challenger: 'Attacks a bit more often.',
 pro: 'Quick to attack. Guards some dashes.',
 expert: 'Short warnings. Sees your dash coming.',
 master: 'Waits for its moment, then strikes!'
};
export const levelName = id => title(id);
const bars = n => `<span class="level-bars" aria-hidden="true">${LEVEL_ORDER.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
// A level in a few letters: its bars and its name.
export const levelTag = id => `<span class="level-tag">${bars(LEVEL_ORDER.indexOf(id)+1)}${levelName(id)}</span>`;
const tiles = LEVEL_ORDER.map((id, i) => `<button type="button" data-difficulty="${id}" aria-label="${levelName(id)}. Level ${i+1} of ${LEVEL_ORDER.length}">${bars(i+1)}<b>${levelName(id)}</b></button>`).join('');
// The same five steps stand in the sheet and in the match settings.
export function showLevel(now) {
 for (const el of document.querySelectorAll('.levels')) {
  if (!el.children.length) el.innerHTML = tiles;
  for (const b of el.children) b.setAttribute('aria-pressed', b.dataset.difficulty === now);
 }
 for (const el of document.querySelectorAll('.level-line')) el.innerHTML = `<b>${levelName(now)}</b> ${LINES[now]}`;
}

export class RivalPicker {
 // chosen() is a blade id, or null for a surprise.
 constructor(dialog, {chosen, choose, see, go}) {
  Object.assign(this, {dialog, chosen, choose, see});
  this.list = dialog.querySelector('#rival-list'); this.button = dialog.querySelector('#rival-go');
  this.list.onclick = e => {
   const b = e.target.closest('.blade-card'); if (!b) return;
   const id = b.dataset.id ? +b.dataset.id : null;
   // The first tap picks a rival, the next one picks its card up, as in blade select.
   if (id === this.chosen()) return id === null ? undefined : this.see(id);
   this.choose(id); this.mark();
  };
  this.button.onclick = () => { dialog.close(); go(); };
  dialog.addEventListener('close', () => { this.list.innerHTML = ''; });   // 34 moving cards cost a phone something even unseen
 }
 fill(word) {
  this.word = word;
  this.list.innerHTML = `<button type="button" class="blade-card any-rival" aria-label="Surprise me. A different rival every time"><span>${icon('shuffle')}<b>Surprise me</b></span></button>`
   + BY_PRESTIGE.map(c => `<button type="button" class="blade-card ${tierClass(c.tier)}" data-id="${c.id}" aria-label="${title(c.name)}, ${tierName(c.tier)}">${beyCard(c.id)}</button>`).join('');
  this.mark();
 }
 // Call once the dialog is open: a closed one cannot scroll.
 settle() { this.list.scrollTop = 0; if (this.chosen() !== null) this.list.querySelector('[aria-pressed=true]').scrollIntoView({block: 'center'}); }
 mark() {
  const now = this.chosen();
  for (const b of this.list.children) b.setAttribute('aria-pressed', (b.dataset.id ? +b.dataset.id : null) === now);
  this.button.innerHTML = `<b>${this.word}</b><small>vs ${now === null ? 'a surprise rival' : title(ROSTER[now].name)}</small>`;
 }
}
