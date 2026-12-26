// Story data and saves: every line can be spoken, every route is locked or open as it should be, and nothing earned is ever lost.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {BREEZES,CHAPTERS,CHARACTERS,CHATTER,COMPANIONS,advanceDialogue,beginJourney,breezeCount,catchBreeze,chooseDialogue,finishJourneyDuel,freshJourney,leaveIsland,markQuest,readJourney,storyText,travelTo,visitChapter} from '../src/beybattle/journey.js';
import {ISLANDS} from '../src/beybattle/field-maps.js';
import {ROSTER,ARENAS} from '../src/beybattle/roster.js';
const reload=state=>readJourney(JSON.parse(JSON.stringify(state)));
assert.deepEqual(readJourney(null),freshJourney());
assert.deepEqual(readJourney({version:1,starter:100}),freshJourney());
assert.equal(beginJourney('<Ada>',0).name,'Ada');
assert.equal(beginJourney('Ada',0).place,0,'A new story begins on the first island');
// --- the script ---
for(const [i,c] of CHAPTERS.entries()){
 assert(ROSTER[c.rival]);assert(ARENAS.some(a=>a.id===c.arena));assert.equal(ISLANDS[i].rival,c.character);
 assert(c.talks.arrive?.length,'Every island greets you');
 for(const step of Object.keys(c.talks).filter(k=>k!=='arrive'))assert(+step<ISLANDS[i].steps.length-1,`${c.place}: talk ${step} belongs to a quest step`);
 assert.equal(c.before.filter(l=>l.choices).length,1,'One choice a chapter, remembered in the journal');
 assert.equal(c.after.filter(l=>l.wave).length,1,'The wind comes back once');
 const lines=[...Object.values(c.talks).flat(),...c.before,...c.after];
 for(const l of [...lines,...lines.flatMap(l=>l.choices?.map(v=>({speaker:l.replySpeaker||l.speaker,text:v.reply}))||[])]){
  assert(CHARACTERS[l.speaker],'Unknown speaker '+l.speaker);
  if(l.speaker!=='narrator')assert(existsSync(`assets/trainers/${l.speaker}.webp`),'No portrait for '+l.speaker);
  assert(l.text.length<=150,`${c.place}: too long to read in one go (${l.text.length}): ${l.text}`);
 }
 for(const id of Object.values(ISLANDS[i].friends).concat(c.character))assert.equal(CHATTER[id].length,2);
 assert(existsSync(`assets/road/${i+1}.webp`));
}
// --- the whole road, with every partner ---
for(const companion of COMPANIONS){
 let state=beginJourney('Haru',companion.id);
 assert.equal(state.starter,companion.id);
 assert.equal(visitChapter(state,5).scene,null,'A locked island cannot be visited');assert.equal(travelTo(state,3).place,0);
 for(let i=0;i<CHAPTERS.length;i++){
  state=travelTo(state,i);assert.equal(state.place,i);assert.equal(state.scene,null,'You explore before you duel');
  state=markQuest(state,i,1);assert.equal(markQuest(state,i,0).quest[i],1,'Quest steps never go back');
  state=catchBreeze(catchBreeze(state,i,2),i,2);assert.equal(breezeCount(state,i),1,'A Breeze counts once');
  assert.deepEqual(catchBreeze(state,i,BREEZES),state);assert.deepEqual(reload(state),state,'Exploring resumes after reload');
  state=visitChapter(state,i);
  let step;
  do{
   step=advanceDialogue(state);state=step.state;
   if(step.action==='choice'){
    const entry=CHAPTERS[i].before[state.scene.line];
    assert.equal(advanceDialogue(chooseDialogue(state,'invalid')).action,'choice');
    state=chooseDialogue(state,entry.choices[companion.id===0?0:1].id);
    assert.deepEqual(reload(state),state,'Dialogue resumes after reload');
   }
  }while(step.action!=='battle');
  assert.equal(state.completed,i);
  assert.deepEqual(finishJourneyDuel(state,i,false),state,'Loss cannot award a seal');
  state=finishJourneyDuel(state,i,true);assert.equal(state.completed,i+1);assert.equal(state.scene.part,'after');
  do{step=advanceDialogue(state);state=step.state;}while(step.action!=='map');
  assert.equal(state.scene,null);assert.equal(state.place,null,'A won seal leads back to the map');
 }
 assert.equal(state.completed,6);
 const replay=finishJourneyDuel(visitChapter(state,0),0,true);assert.equal(replay.completed,6,'Replay preserves all seals');assert.deepEqual(replay.breezes,state.breezes);
 assert.equal(leaveIsland(travelTo(state,2)).place,null);
 assert(!storyText('{name} {blade} {motive} {memory} {ending}',state,'Drake').includes('{'));
}
// --- saves from before the islands, and broken ones ---
const old=readJourney({version:1,name:'Haru',starter:6,completed:3,choices:{0:'wonder',1:'leaves',2:'bold'},scene:null});
assert.equal(old.completed,3);assert.deepEqual(old.quest,[0,0,0,0,0,0]);assert.equal(old.place,null);assert.equal(old.choices[1],'leaves');
assert.equal(readJourney({...old,scene:{chapter:3,part:'before',line:1}}).place,3,'An old save in the middle of a talk lands beside it');
const corrupted=readJourney({version:1,name:'Haru',starter:0,completed:0,scene:{chapter:0,part:'before',line:999}});
assert.equal(advanceDialogue(corrupted).action,'choice','Corrupt cursor cannot bypass a choice');
assert.equal(readJourney({...corrupted,scene:{chapter:5,part:'after',line:0}}).scene,null);
assert.equal(readJourney({...corrupted,completed:Infinity}).completed,0);
assert.equal(readJourney({...corrupted,scene:null,place:4}).place,null,'A save cannot stand on a locked island');
assert.deepEqual(readJourney({...corrupted,breezes:[999,-4,'x',null,2.5],quest:'no'}).breezes,[31,0,0,0,0,0]);
console.log('Journey checks passed: script, portraits, all 3 partners, 6 chapters, locked routes, choices, exploring, Breezes, loss/replay protection, old saves and recovery.');
