import {STARTERS,BLADE_COUNT,LEVEL_ORDER,readLeague} from '../beybattle/progression.js';
import {readJourney} from '../beybattle/journey.js';
import {readFoam} from '../foamrush/save.js';

export const SLOTS=['beybattleLeague','patternTrainerJourney','climberSkybound','foamRush'];
const whole=n=>Number.isSafeInteger(n)&&n>0?Math.min(n,100000000):0;
export function validateProgress(slot,value){
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Invalid progress');
 if(slot==='patternTrainerJourney')return readJourney(value);
 if(slot==='climberSkybound')return {
  version:1,medals:Array.from({length:10},(_,i)=>Math.max(0,Math.min(7,Number(value.medals?.[i])|0))),
  blade:['pattern','comet','nimbus','volt'].includes(value.blade)?value.blade:'pattern',
  best:whole(value.best),gems:whole(value.gems),trail:['spark','breeze','petal','frost','ember','rainbow','crown'].includes(value.trail)?value.trail:'spark',
  // Saves from before Storm Run (no `best`) had sound off because nobody had chosen, so it starts on for them too.
  sound:value.best===undefined||value.sound!==false,reduced:value.reduced===true
 };
 if(slot==='foamRush')return readFoam(value);
 if(slot!=='beybattleLeague')throw new Error('Unknown save');
 const count=n=>Number.isSafeInteger(n)&&n>=0?Math.min(n,100000000):0;
 return {
  wins:count(value.wins),trophies:count(value.trophies),league:readLeague(value.league),trained:!!value.trained,
  player:Number.isInteger(value.player)&&value.player>=0&&value.player<BLADE_COUNT?value.player:STARTERS[0],   // the game swaps a blade that is not won yet
  arena:['stadium','rail','glacier','volcano','cyber','void'].includes(value.arena)?value.arena:'stadium',
  difficulty:LEVEL_ORDER.includes(value.difficulty)?value.difficulty:LEVEL_ORDER[0],
  rival:Number.isInteger(value.rival)&&value.rival>=0&&value.rival<BLADE_COUNT?value.rival:null,   // null: a surprise every time
  sound:value.sound!==false,music:value.music!==false,intro:value.intro!==false,motion:value.motion!==false,low:!!value.low
 };
}
