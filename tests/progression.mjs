import assert from 'node:assert/strict';
import {LEAGUE,STARTERS,STAR_PRIZES,BLADE_COUNT,ownedBlades,howToWin,readLeague,unlockedTier,totalStars,challengeGoals,awardTier,addStats,CUP,cupLevel,cupTiers,LEVEL_ORDER} from '../src/beybattle/progression.js';
import {ROSTER,ROLES,ARENAS,BLADE_TIERS,TIER_ORDER,BY_PRESTIGE,THE_PATTERN,tierRank,combatProfile,bladeStats,moveLine} from '../src/beybattle/roster.js';

const fresh=readLeague(null);
assert.equal(totalStars(fresh),0);assert.equal(unlockedTier(fresh),0);assert.equal(fresh.medals.length,9);
assert.deepEqual(readLeague({medals:[3,0,3,2]}).medals,[3,0,0,0,0,0,0,0,0],'later tiers require a contiguous cleared path');
assert.deepEqual(readLeague({medals:[5,2,-1,'3',NaN]}).medals,[3,2,0,0,0,0,0,0,0]);
assert.equal(awardTier(fresh,1,{guards:100},true).stars,0,'locked tiers cannot be awarded');
const stats=addStats(addStats({}, {rushHits:1,guards:1}),{rushHits:1,specials:2});
assert.equal(stats.rushHits,2);assert.equal(stats.guards,1);assert.equal(stats.specials,2);
const first=awardTier(fresh,0,stats,true);assert.equal(first.stars,3);assert(first.improved);assert.equal(unlockedTier(first.league),1);
assert.equal(totalStars(fresh),0,'awarding does not mutate the input save');
const replay=awardTier(first.league,0,{},true);assert.equal(replay.stars,1);assert.equal(replay.league.medals[0],3);assert(!replay.improved);
assert.deepEqual(awardTier(first.league,1,{},false).league,first.league,'losses keep stars and tier access');
let complete=fresh;
for(let i=0;i<LEAGUE.length;i++){
 const tier=LEAGUE[i];assert(ROSTER[tier.rival]);assert(ARENAS.some(a=>a.id===tier.arena));assert(BLADE_TIERS[tier.name.toUpperCase()]);
 const targetStats=Object.fromEntries(tier.goals.map(([key,n])=>[key,n]));
 assert(challengeGoals(i,targetStats,true).every(g=>g.done));
 complete=awardTier(complete,i,targetStats,true).league;
}
assert.equal(totalStars(complete),27);assert.equal(unlockedTier(complete),8);
assert.deepEqual(readLeague(JSON.parse(JSON.stringify(complete))),complete,'completed save round trips');
assert(ROSTER.every(c=>BLADE_TIERS[c.tier]));assert.equal(ROSTER[31].tier,'GOD');assert.equal(ROSTER[32].tier,'UNKNOWN');assert.equal(ROSTER[33].tier,'IMMORTAL');
assert.equal(BLADE_COUNT,ROSTER.length,'account saves accept exactly the blades there are');assert(ROSTER.every((c,i)=>c.id===i));
// The ladder is one order used everywhere, strongest first.
assert.deepEqual(TIER_ORDER,['GOD','IMMORTAL','UNKNOWN','TRANSCENDENT','MYTHICAL','LEGENDARY','CHAMPION','ELITE','ADVANCED','APPRENTICE','NOVICE']);
assert(TIER_ORDER.every((t,i)=>tierRank(t)===11-i));assert.equal(BY_PRESTIGE.length,34);assert.equal(BY_PRESTIGE[0].id,THE_PATTERN);
assert(BY_PRESTIGE.every((c,i,all)=>!i||tierRank(all[i-1].tier)>=tierRank(c.tier)));assert.equal(LEAGUE.at(-1).rival,THE_PATTERN);
// A tier never changes strength: only THE PATTERN has his own numbers, and the bars show them.
assert.deepEqual(ROSTER.filter(c=>c.profile).map(c=>c.id),[THE_PATTERN]);
for(const c of ROSTER)if(c.id!==THE_PATTERN)assert.deepEqual(combatProfile(c),{...ROLES[c.role]});
const total=c=>bladeStats(c).reduce((a,b)=>a+b);
assert.deepEqual(bladeStats(ROSTER[THE_PATTERN]),[8,7,7]);assert(ROSTER.every(c=>c.id===THE_PATTERN||total(c)<total(ROSTER[THE_PATTERN])));
assert(ROSTER.every(c=>moveLine(c).length<=48),'one short line explains each special');assert.equal(new Set(ROSTER.map(moveLine)).size,34,'and no two blades share one');
// Blades are won: four starters, one of each style, then every tier brings its own, and THE PATTERN only for beating him.
assert.deepEqual(new Set(STARTERS.map(id=>ROSTER[id].role)),new Set(Object.keys(ROLES)));assert(STARTERS.every(id=>tierRank(ROSTER[id].tier)<=3&&!howToWin(id)));
assert.deepEqual(ownedBlades(fresh),new Set(STARTERS));
assert.deepEqual([...STARTERS,...LEAGUE.flatMap(t=>t.prize),...STAR_PRIZES.map(([id])=>id)].sort((a,b)=>a-b),ROSTER.map(c=>c.id),'every blade is won exactly one way');
LEAGUE.forEach((tier,i)=>{assert(tier.prize.length);if(i>2)assert.deepEqual(tier.prize,ROSTER.filter(c=>c.tier===tier.name.toUpperCase()).map(c=>c.id));});
const won=(n,stars=1)=>ownedBlades(readLeague({medals:Array(n).fill(stars)}));for(let n=1;n<=9;n++)assert.equal(won(n).size,won(n-1).size+LEAGUE[n-1].prize.length,'one star is enough');
assert(!won(8).has(THE_PATTERN)&&won(9).has(THE_PATTERN)&&!won(9).has(32)&&!won(9).has(33));assert.equal(ownedBlades(complete).size,34);
// Stars win THE TAR at 18 of the 27, and THE UNKNOWN when none is missing.
assert.deepEqual(STAR_PRIZES,[[33,18],[32,27]]);assert(!won(5,3).has(33)&&won(6,3).has(33)&&won(9,2).has(33)&&!won(9,2).has(32)&&ownedBlades(complete).has(32));
assert.deepEqual([THE_PATTERN,32,33].map(howToWin),['Beat God tier','Win all 27 stars','Win 18 stars']);
// The Championship climbs: never above the level the player picked, never a step down, stronger tiers each time, and the three strongest only for experts.
for(const level of LEVEL_ORDER){
 const steps=CUP.map((_,i)=>LEVEL_ORDER.indexOf(cupLevel(i,level))),picked=LEVEL_ORDER.indexOf(level);assert.equal(steps.at(-1),picked,'the final is at the level picked');assert(steps.every((n,i)=>n<=picked&&(!i||n>=steps[i-1])));if(picked)assert(steps[0]<picked&&steps[1]<picked);
 const ranks=CUP.map((_,i)=>cupTiers(i,level).map(tierRank));assert(ranks.every((r,i)=>!i||Math.min(...r)>Math.max(...ranks[i-1])),'every stage draws from higher tiers');
 assert.equal(cupTiers(2,level).includes('GOD'),picked>=3);CUP.forEach((_,i)=>assert(ROSTER.filter(c=>cupTiers(i,level).includes(c.tier)).length>=7,'enough rivals for a surprise'));
}
assert.deepEqual(new Set(CUP.flatMap((_,i)=>cupTiers(i,'master'))),new Set(TIER_ORDER),'every blade can turn up somewhere');
console.log('League checks passed: legacy-safe saves, nine sequential unlocks, skill goals, best stars, loss protection, 34 historical blade tiers.');
const {validateProgress}=await import('../src/shared/save-data.js');
const saved=validateProgress('beybattleLeague',{music:false,intro:false,motion:false}),older=validateProgress('beybattleLeague',{sound:false});
assert.deepEqual([saved.music,saved.intro,saved.motion],[false,false,false],'music and entrance settings survive account saves');
assert.deepEqual([older.music,older.intro,older.sound],[true,true,false],'older saves start with music and entrances on');
assert.deepEqual([older.player,older.picked],[STARTERS[0],undefined],'new trainers start with a starter blade');
const sky=validateProgress('climberSkybound',{medals:[7,9],blade:'volt',sound:false}),storm=validateProgress('climberSkybound',{best:212.5,gems:40,trail:'petal',sound:false,blade:'x'});
assert.deepEqual([sky.medals.slice(0,3),sky.blade,sky.sound,sky.best,sky.trail],[[7,7,0],'volt',true,0,'spark'],'a sky save from before Storm Run keeps its medals and Bey');
assert.deepEqual([storm.best,storm.gems,storm.trail,storm.sound,storm.blade],[0,40,'petal',false,'pattern'],'a new sky save keeps what was chosen');
const chosen=validateProgress('beybattleLeague',{player:4,picked:true});assert.equal(chosen.player,4,'a chosen blade survives');
