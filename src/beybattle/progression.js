// League medals describe completed challenges, never hidden stat bonuses.
// Everyone starts with STARTERS, one blade of each style. Beating a tier wins its `prize`: that tier's blades, with
// the Advanced ones shared out over the first three so every win brings something. Stars win the rest: THE TAR takes 18, THE UNKNOWN every one.
// What a player owns is worked out from the medals and never saved, so it cannot be lost or drift.
// How well a computer rival plays, gentlest first. What each one means is LEVELS in engine.js.
export const LEVEL_ORDER=['rookie','challenger','pro','expert','master'];
export const STARTERS=[16,15,11,17];
// The Championship climbs: each stage draws its rival from higher tiers, and only the final is played at the level the
// player picked. The three strongest wait there from Expert up. Three rivals drawn from all 34, at one level, were a wall
// that began anywhere: one run in four held THE PATTERN, THE TAR or Obsidian Fang, often in the opening duel.
export const CUP=[
 {name:'Opening duel',ease:1,tiers:['NOVICE','APPRENTICE','ADVANCED']},
 {name:'Semi-final',ease:1,tiers:['ELITE','CHAMPION']},
 {name:'The final',ease:0,tiers:['LEGENDARY','MYTHICAL','TRANSCENDENT'],expert:['UNKNOWN','IMMORTAL','GOD']}
];
export const cupLevel=(stage,level)=>LEVEL_ORDER[Math.max(0,LEVEL_ORDER.indexOf(level)-CUP[stage].ease)];
export const cupTiers=(stage,level)=>[...CUP[stage].tiers,...LEVEL_ORDER.indexOf(level)>=LEVEL_ORDER.indexOf('expert')?CUP[stage].expert??[]:[]];
// As many as ROSTER holds (tests/progression.mjs checks). The account script checks saves on every page and should not carry the whole roster.
export const BLADE_COUNT=34;
export const LEAGUE = [
 {name:'Novice',prize:[4],rival:15,arena:'stadium',difficulty:'rookie',theme:'First sparks',tip:'Learn the rhythm: dash in, then guard the reply.',goals:[['rushHits',2,'Land 2 dash hits'],['guards',1,'Block 1 hit']]},
 {name:'Apprentice',prize:[7],rival:16,arena:'stadium',difficulty:'rookie',theme:'Find your timing',tip:'Watch the orange warning. Guard as the rush begins.',goals:[['guards',2,'Block 2 hits'],['cleanLaunches',1,'Make 1 clean launch']]},
 {name:'Advanced',prize:[12],rival:17,arena:'cyber',difficulty:'challenger',theme:'Power at the center',tip:'The glowing center charges your special faster. Steer in to claim it.',goals:[['specials',1,'Use your special'],['rushHits',3,'Land 3 dash hits']]},
 {name:'Elite',prize:[1,2,6,8,10,13,24],rival:2,arena:'rail',difficulty:'challenger',theme:'Ride the lightning',tip:'Dash from the rim for a rail boost. From up there you also hit harder.',goals:[['rails',1,'Ride the rail once'],['downhills',1,'Land 1 downhill dash']]},
 {name:'Champion',prize:[0,3,5,9,18,25],rival:0,arena:'glacier',difficulty:'pro',theme:'Keep your cool',tip:'The icy floor carries your momentum. A late guard opens a counter.',goals:[['perfects',1,'Make a perfect guard'],['specials',2,'Use 2 specials']]},
 {name:'Legendary',prize:[14,23,27,28,29],rival:28,arena:'volcano',difficulty:'pro',theme:'Into the fire',tip:'Keep away from the glowing rim. Counter after a perfect guard.',goals:[['counters',1,'Land a counter-dash'],['guards',3,'Block 3 hits']]},
 {name:'Mythical',prize:[19,20,26],rival:20,arena:'void',difficulty:'expert',theme:'Close encounters',tip:'This rival climbs before it dashes. Get above it, or guard.',goals:[['perfects',2,'Make 2 perfect guards'],['downhills',3,'Land 3 downhill dashes']]},
 {name:'Transcendent',prize:[21,22,30],rival:30,arena:'cyber',difficulty:'expert',theme:'The dragon’s test',tip:'This rival sees your rush coming and guards. Mix your timing.',goals:[['counters',2,'Land 2 counter-dashes'],['specials',2,'Use 2 specials']]},
 {name:'God',prize:[31],rival:31,arena:'stadium',difficulty:'master',theme:'Master the pattern',tip:'The final rival waits for openings. Guard, counter, then unleash your special.',goals:[['perfects',3,'Make 3 perfect guards'],['counters',2,'Land 2 counter-dashes']]}
];

// [blade, stars it takes], the nearest first.
export const STAR_PRIZES=[[33,18],[32,LEAGUE.length*3]];

export function readLeague(value){
 const medals=LEAGUE.map((_,i)=>Math.max(0,Math.min(3,Number.isInteger(value?.medals?.[i])?value.medals[i]:0)));
 // A later unlock must follow a completed earlier challenge.
 let gap=false;for(let i=0;i<medals.length;i++){if(gap)medals[i]=0;if(!medals[i])gap=true;}
 return {version:1,medals};
}
export function unlockedTier(league){const first=league.medals.findIndex(n=>n===0);return first<0?LEAGUE.length-1:first;}
export function totalStars(league){return league.medals.reduce((a,b)=>a+b,0);}
export function ownedBlades(league){return new Set([...STARTERS,...LEAGUE.flatMap((tier,i)=>league.medals[i]?tier.prize:[]),...STAR_PRIZES.filter(([,stars])=>totalStars(league)>=stars).map(([id])=>id)]);}
// How a blade is won, in the few words a button can hold. Empty for the starters.
export function howToWin(id){
 const tier=LEAGUE.find(t=>t.prize.includes(id));if(tier)return `Beat ${tier.name} tier`;
 const stars=STAR_PRIZES.find(([blade])=>blade===id)?.[1];return stars?`Win ${stars===LEAGUE.length*3?'all ':''}${stars} stars`:'';
}
export function challengeGoals(index,stats={},won=false){return [
 {label:'Win the duel',done:won,value:won?1:0,target:1},
 ...LEAGUE[index].goals.map(([key,target,label])=>({label,done:(stats[key]||0)>=target,value:Math.min(target,stats[key]||0),target}))
 ];}
export function awardTier(league,index,stats,won){
 const next=readLeague(league),goals=challengeGoals(index,stats,won);
 if(!won||index>unlockedTier(next))return {league:next,stars:0,improved:false,goals};
 const stars=goals.filter(g=>g.done).length,improved=stars>next.medals[index];
 next.medals[index]=Math.max(next.medals[index],stars);
 return {league:next,stars,improved,goals};
}
export function addStats(total,stats){for(const key of ['hits','guards','dashes','specials','damage','perfects','counters','rushHits','rails','cleanLaunches','locks','downhills'])total[key]=(total[key]||0)+(stats[key]||0);return total;}
