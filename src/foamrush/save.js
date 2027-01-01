// What a player keeps: nine missions with three stars each, who he plays, his furthest Endless wave and his switches.
// The accounts server checks saves with this too, so it imports nothing. tests/foam.mjs holds it to config.js.
export const SLOT = 'foamRush', SAVED_HEROES = ['pattern', 'zip', 'mallow', 'wren'], STOPS = 9;
const whole = n => Number.isSafeInteger(n) && n > 0 ? Math.min(n, 1e6) : 0;
export function readFoam(value) {
 return {version:1, stars:Array.from({length:STOPS}, (_, i) => Math.max(0, Math.min(7, Number(value?.stars?.[i])|0))), hero:SAVED_HEROES.includes(value?.hero) ? value.hero : 'pattern',
  best:whole(value?.best), sound:value?.sound !== false, reduced:value?.reduced === true, low:value?.low === true};
}
