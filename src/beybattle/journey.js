// Authored story and save transitions. Kept independent of the DOM and battle simulation.
export const JOURNEY_KEY = 'patternTrainerJourney';
export const COMPANIONS = [
 {id:0,style:'The brave one',tip:'Attack · Rush in and hit first.'},
 {id:6,style:'The steady one',tip:'Defense · Guard, then answer back.'},
 {id:11,style:'The patient one',tip:'Stamina · Keep spinning. Outlast them all.'}
];
export const CHARACTERS = {
 sora:{name:'Sora',role:'Bey maker',color:'#e8b35a'},
 ren:{name:'Ren',role:'Your rival (keeps score)',color:'#ff7a5c'},
 mio:{name:'Mio',role:'Forest courier',color:'#6fcf8a'},
 aki:{name:'Aki',role:'Railway engineer',color:'#6fa2ff'},
 yuki:{name:'Yuki',role:'Keeper of the lake',color:'#9fd4ff'},
 kaede:{name:'Kaede',role:'Mountain guardian',color:'#ff8f6b'},
 echo:{name:'Echo',role:'The one who looks like you',color:'#b48cff'},
 narrator:{name:'The Wind Road',role:'',color:'#ffe27a'},
 trainer:{name:'{name}',role:'Bey trainer',color:'#ffd24a'}
};
// A line is [who, words]. `wave` marks the moment the wind comes back and the island wakes up.
const L=(speaker,text,more)=>({speaker,text,...more});
// `talks` happen while exploring: 'arrive' on landing, then one after each quest step in src/beybattle/field-maps.js.
// `before` is the meeting at the ring, with the choice Echo and your friends remember. `after` follows a win.
export const CHAPTERS = [
 {place:'Hoshimi Village',title:'The morning the wind stopped',subtitle:'The kites fell down. Your Bey did not.',seal:'Spark',rival:15,character:'ren',arena:'stadium',difficulty:'rookie',color:'#ffc04a',
  objective:'Win a first-to-two duel with Ren. Dash when the way is clear!',
  recap:'The wind stopped, and every Bey in Hoshimi fell over. Yours kept spinning. You woke the windmill and won the Spark seal.',
  talks:{
   arrive:[L('sora','{name}, wake up! The wind has stopped. My kites just… fell down.'),L('sora','The wind holds our islands in the sky. No wind, and we start to SINK. Also, have you seen my goggles?'),L('trainer','They’re on your head.'),L('sora','So they are! Now look: every Bey in the village fell over. But {blade} here is still spinning. And it’s looking at you.'),L('sora','Quick! Launch {blade} at those crates and clear the road to the windmill!')],
   0:[L('sora','What a launch! See the big wheel on the windmill? Give it a whack.')],
   1:[L('sora','It turned! Your Bey can WAKE THE WIND!'),L('sora','All wind comes from THE PATTERN, the great Bey on top of the Sky Spire. Somebody made it stop.'),L('sora','Six seals open the Spire. One sleeps on each island. The first is right through that gate!')]},
  before:[L('ren','There you are! I already packed. Snacks, socks, more snacks.'),L('ren','I’m going to find out who stopped the wind. Before you do. Why are YOU going?',{choices:[{id:'wonder',label:'To see what’s out there!',reply:'Same! One island has a TRAIN. A train, {name}!'},{id:'courage',label:'To help everybody here.',reply:'Huh. That’s a better reason than snacks.'}]}),L('ren','Winner takes the Spark seal. First to two. I keep score, by the way. Always.')],
  after:[L('ren','One for you, zero for me. I’m writing that down. In pencil.'),L('narrator','The Spark seal lights up. The windmill turns, and every kite in Hoshimi jumps into the air!',{wave:true}),L('sora','Ha! Feel that? That’s WIND! Five more islands to go.'),L('ren','Hey, {name}? Who’s that on the hill? They look just like… you.')]
 },
 {place:'Whispering Cedars',title:'Letters in the grass',subtitle:'The noisiest forest in the sky has gone quiet.',seal:'Root',rival:6,character:'mio',arena:'stadium',difficulty:'rookie',color:'#6fe08a',
  objective:'Win Mio’s duel. When the shield goes up, wait. Then strike!',
  recap:'You found Mio’s lost letters and played the forest’s song. One letter had no name. It only said “Please stop.”',
  talks:{
   arrive:[L('mio','Careful where you step! My mailbag tipped over. Three letters are hiding in the tall grass.'),L('mio','I’d ask the wind to blow the grass flat, but… you know.'),L('mio','Could your Bey give it a haircut?')],
   0:[L('mio','All three! This one’s for Aki. This one’s for Yuki. And this one… has no name on it.'),L('mio','It just says: “Please stop.” Brr. Anyway!'),L('mio','The gate opens for a song. Listen to the stones, then play it back.')],
   1:[L('mio','You listened! Most people just hit things. You listened, and THEN you hit things.')]},
  before:[L('mio','Somebody tried to take my seal last night. They had your face, {name}.'),L('mio','But they didn’t say hello to the trees. You did. So tell me: what do you do when you’re scared?',{choices:[{id:'leaves',label:'I stop and listen.',reply:'Me too. Then the right moment comes, and you MOVE.'},{id:'bey',label:'I do it scared.',reply:'Ha! Oh, the forest likes you.'}]}),L('mio','Watch my shield. When it drops, that’s your chance. Ready?')],
  after:[L('mio','That was FUN! One Root seal, signed for and delivered.'),L('narrator','Wind rushes through ten thousand branches. The cedars have a LOT to say.',{wave:true}),L('ren','I took a shortcut! It was mud. All of it was mud.'),L('mio','Shh! The trees say your copy has a name. They call it… Echo.')]
 },
 {place:'Lantern Crossing',title:'The 5:15 to nowhere',subtitle:'The bridge is made of light. The lights are out.',seal:'Rail',rival:2,character:'aki',arena:'rail',difficulty:'challenger',color:'#ffd35c',
  objective:'Win Aki’s duel. Dash near the rim to ride the rail!',
  recap:'You carried fire to four lamps and the bridge of light came back. Echo left a train ticket behind. One way.',
  talks:{
   arrive:[L('aki','Stop! In three… two… one. Yes. That’s where the bridge ends.'),L('aki','Four lamps hold it up, and they went out at 5:15. It ruined my whole timetable.'),L('aki','Launch through the campfire and your Bey carries the flame. Get it to a lamp before it fizzles!'),L('aki','And dodge the Hushlings. They bump into you and put the fire out. Rude little things.')],
   0:[L('aki','Four lamps! Bridge in three… two… one… LOOK AT IT GO!')]},
  before:[L('ren','{motive}'),L('aki','Echo was here last night. Didn’t take the train. Just sat and watched it leave. All alone.'),L('aki','Now! My arena has a rail. Dash near the edge and WHOOSH. What’s your plan?',{choices:[{id:'bold',label:'Ride the rail!',reply:'Fast AND loud. I approve.'},{id:'careful',label:'Watch you ride it first.',reply:'Sensible. Trains love sensible.'}]}),L('aki','Rail seal match! Departing in three… two… one!')],
  after:[L('aki','Right on time and very well played. The Rail seal is yours!'),L('narrator','The lanterns swing. Far down the valley, a train whistle answers.',{wave:true}),L('aki','Echo left this on the bench. A ticket to the Sky Spire. One way.'),L('ren','One way? Who buys a ticket with no way home?')]
 },
 {place:'Mirror Lake',title:'The other you',subtitle:'If your reflection waves first, don’t wave back.',seal:'Mist',rival:11,character:'yuki',arena:'glacier',difficulty:'challenger',color:'#8fdcff',
  objective:'Win Yuki’s duel. Ice is slippery, so stay near the middle!',
  recap:'You slid across the ice and met Echo, the part of you that hates it when the spinning stops.',
  talks:{
   arrive:[L('yuki','Welcome to Mirror Lake. Mind the ice. It’s very good at its job.'),L('yuki','Three crystals have locked my ring. Slide close, then break them.'),L('yuki','Oh, and if your reflection waves first… don’t wave back.')],
   0:[L('echo','You’re still going? After all those people you made lose?'),L('trainer','Echo! You… you’re ME!'),L('echo','I’m the part of you that hates it when the spinning stops. So I stopped everything first.'),L('yuki','Hm. That one is rude. And very, very sad.')]},
  before:[L('yuki','You’ve gone quiet. People do, after they meet themselves.'),L('yuki','Every Bey stops one day, {name}. What makes you launch again?',{choices:[{id:'partner',label:'My Bey. We’re a team.',reply:'Good. Ice is easier with two.'},{id:'friends',label:'My friends. Even Ren.',reply:'Especially Ren. Never tell Ren I said so.'}]}),L('yuki','On ice, small moves go far. Shall we?')],
  after:[L('yuki','Lovely. I haven’t laughed like that since the last ice age.'),L('narrator','Warm wind slides over the lake. The ice sings, and the whole sky shows up in it.',{wave:true}),L('yuki','Take the Mist seal. And {name}? Echo isn’t a monster. Echo is what happens when nobody asks for a rematch.')]
 },
 {place:'Ember Pass',title:'Third time lucky',subtitle:'Hot vents. Hotter soup.',seal:'Ember',rival:28,character:'kaede',arena:'volcano',difficulty:'expert',color:'#ff8a4a',
  objective:'Win Kaede’s duel. When the edge glows red, get to the middle!',
  recap:'Ren lost twice and wanted to quit. You sat down next to a rock and didn’t leave. Then you both won.',
  talks:{
   arrive:[L('kaede','Halt! Nobody goes up without soup. …Fine. Soup after.'),L('kaede','With no wind to cool them, the vents pop like corn. Wake up my three fans! Run when the steam stops.'),L('kaede','And find Ren for me? Ran off after we played. Wouldn’t even take soup.')],
   0:[L('kaede','Ahh, cool air! The top gate is open. Ren went that way. Look behind the rocks.')],
   1:[L('ren','I’m not hiding. I’m… resting. Behind a rock.'),L('trainer','For how long?'),L('ren','Forever, probably.'),L('trainer','Kaede’s ring is right there. Come and watch, at least?')]},
  before:[L('ren','I lost to Kaede. Twice. I threw my score book in the volcano.'),L('trainer','You sit down next to Ren.',{replySpeaker:'ren',choices:[{id:'together',label:'We said we’d go together.',reply:'Yeah. We did. …Okay. Help me up.'},{id:'practice',label:'Let’s practice. One launch at a time.',reply:'One launch. I can do ONE launch.'}]}),L('kaede','THAT’S the spirit! Now you, {name}. And no crying in my soup!')],
  after:[L('kaede','HA! What a match! One Ember seal and TWO bowls of soup!'),L('ren','I beat Kaede! Third try! I’m buying a new score book!'),L('narrator','The wind roars up the mountain. The old fans spin so fast they hum.',{wave:true}),L('kaede','One seal left. It’s at the Sky Spire, and so is Echo. Go together, you hear me?')]
 },
 {place:'The Sky Spire',title:'The last launch',subtitle:'Nothing moves up here. Not even the clouds.',seal:'Sky',rival:31,character:'echo',arena:'cyber',difficulty:'expert',color:'#c6a2ff',
  objective:'Echo launches THE PATTERN! Hold the glowing middle to charge your special.',
  recap:'You beat THE PATTERN, the wind came home, and Echo got a rematch. Then another one.',
  talks:{
   arrive:[L('ren','Everybody came! Mio, Aki, Yuki, Kaede. Kaede brought soup.'),L('mio','The Spire is shut tight. It wants everything you’ve learned.'),L('aki','First gate: two lamps! Fire’s in the middle. Go, go, go!')],
   0:[L('yuki','The second gate wants a song. A longer one. Take your time.')],
   1:[L('kaede','That’s it. Up you go, {name}. We’re right behind you.')]},
  before:[L('echo','Stop there. THE PATTERN is asleep. The strongest Bey of all, and now it never has to fall.'),L('trainer','{memory}'),L('echo','If nothing spins, nothing falls. Nobody loses. Nobody gets left behind. Isn’t that BETTER?',{choices:[{id:'promise',label:'Falling is how I learned to launch.',reply:'Then show me. Show me it’s worth it!'},{id:'friend',label:'You don’t have to be alone up here.',reply:'…Nobody ever said that to me. One match. Then we’ll see.'}]}),L('echo','Wake up, PATTERN! Let’s see you stand up after THIS!')],
  after:[L('narrator','THE PATTERN hums. Then it SINGS. Wind pours off the Spire and races down the road, island after island after island!',{wave:true}),L('echo','I lost. And it’s… okay? I’m still here.'),L('trainer','{ending}'),L('echo','You want to play AGAIN? With ME?'),L('ren','New score book, page one. {name}: one. Echo: zero. So far!'),L('sora','Everyone home for supper! The wind is back, the kites are up, and I’ve lost my goggles.')]
 }
];
// What friends say if you stop to chat: [while the wind is asleep, once it is back].
export const CHATTER = {
 sora:['Any crate will do. Aim, launch, CRASH. Mind the pots… I like the pots.','The windmill hasn’t squeaked like this in years. Beautiful!'],
 mio:['If the grass giggles, that’s a Breeze hiding.','Listen to them all! The cedars won’t stop gossiping.'],
 aki:['Fire, then lamp. Fire, then lamp. It’s basically a timetable.','The 5:15 left at 5:15. I cried a little.'],
 yuki:['Once you slide, you slide until something stops you. Life is like that.','Listen. The ice is singing. A bit flat, but still.'],
 kaede:['Bubbles mean the steam is coming. No bubbles? RUN!','Soup? Soup. Sit. Eat.'],
 ren:['I’m not lost. I’m exploring. Loudly.','Rematch? Any time. I keep score, remember?'],
 echo:['…','Again? …Okay! Again!']
};
export const BREEZES = 5;   // hidden on every island
export function freshJourney(){return {version:1,name:'',starter:null,completed:0,choices:{},scene:null,place:null,quest:[0,0,0,0,0,0],breezes:[0,0,0,0,0,0]};}
const whole=(n,max)=>Number.isInteger(n)?Math.max(0,Math.min(max,n)):0;
export function readJourney(value){
 const s=freshJourney();
 if(!value||value.version!==1||!COMPANIONS.some(c=>c.id===value.starter))return s;
 s.name=typeof value.name==='string'?value.name.replace(/[\u0000-\u001f\u007f<>]/g,'').trim().slice(0,20)||'Trainer':'Trainer';
 s.starter=value.starter;s.completed=whole(value.completed,CHAPTERS.length);
 for(let i=0;i<CHAPTERS.length;i++){
  const choice=CHAPTERS[i].before.find(l=>l.choices)?.choices.find(c=>c.id===value.choices?.[i]);
  if(choice)s.choices[i]=choice.id;
  // Exploring: how many quest steps are done, and which Breezes were found. Saves from before the islands have neither.
  s.quest[i]=whole(value.quest?.[i],9);s.breezes[i]=whole(value.breezes?.[i],2**BREEZES-1);
 }
 if(Number.isInteger(value.place)&&value.place>=0&&value.place<CHAPTERS.length&&value.place<=s.completed)s.place=value.place;
 const v=value.scene;
 if(v&&Number.isInteger(v.chapter)&&v.chapter>=0&&v.chapter<CHAPTERS.length&&v.chapter<=s.completed&&['before','after'].includes(v.part)&&(v.part!=='after'||v.chapter<s.completed)){
  const lines=CHAPTERS[v.chapter][v.part];
  s.scene={chapter:v.chapter,part:v.part,line:whole(v.line,lines.length-1)};s.place=v.chapter;
  // Invalid/corrupt saves cannot skip the conversation's unanswered choice.
  const choiceAt=lines.findIndex(l=>l.choices);
  if(choiceAt>=0&&!s.choices[v.chapter])s.scene.line=Math.min(s.scene.line,choiceAt);
 }
 return s;
}
export function beginJourney(name,starter){return readJourney({...freshJourney(),name,starter,place:0});}
// Land on an island and explore it.
export function travelTo(value,index){
 const s=readJourney(value);
 if(s.starter===null||!Number.isInteger(index)||index<0||index>=CHAPTERS.length||index>s.completed)return s;
 s.place=index;s.scene=null;return s;
}
export function leaveIsland(value){const s=readJourney(value);s.place=null;s.scene=null;return s;}
// Progress on an island only ever grows.
export function markQuest(value,index,step){const s=readJourney(value);if(index in s.quest)s.quest[index]=Math.max(s.quest[index],whole(step,9));return s;}
export function catchBreeze(value,index,id){const s=readJourney(value);if(index in s.breezes&&Number.isInteger(id)&&id>=0&&id<BREEZES)s.breezes[index]|=1<<id;return s;}
export const breezeCount=(s,i)=>{let n=0;for(let k=0;k<BREEZES;k++)n+=s.breezes[i]>>k&1;return n;};
// Meet the island's rival at the ring.
export function visitChapter(value,index){
 const s=travelTo(value,index);
 if(s.place===index)s.scene={chapter:index,part:'before',line:0};return s;
}
export function chooseDialogue(value,id){
 const s=readJourney(value),scene=s.scene,line=scene&&CHAPTERS[scene.chapter][scene.part][scene.line];
 if(line?.choices?.some(c=>c.id===id))s.choices[scene.chapter]=id;
 return s;
}
export function advanceDialogue(value){
 const s=readJourney(value);if(!s.scene)return {state:s,action:'map'};
 const {chapter,part,line}=s.scene,lines=CHAPTERS[chapter][part];
 if(lines[line].choices&&!s.choices[chapter])return {state:s,action:'choice'};
 if(line<lines.length-1){s.scene.line++;return {state:s,action:'dialogue'};}
 if(part==='before')return {state:s,action:'battle',chapter};
 s.scene=null;s.place=null;return {state:s,action:'map'};
}
export function finishJourneyDuel(value,index,won){
 const s=readJourney(value);
 if(!won||s.starter===null||!Number.isInteger(index)||index<0||index>=CHAPTERS.length||index>s.completed)return s;
 s.completed=Math.max(s.completed,index+1);s.scene={chapter:index,part:'after',line:0};s.place=index;return s;
}
export function storyText(text,state,blade){
 const motive=state.choices[0]==='courage'?'You said you’d help everybody. Look at all those lamps!':'You wanted to see what’s out there. THERE’S THE TRAIN! LOOK!';
 const memory=state.choices[4]==='practice'?'One launch at a time. That’s how we got here.':'We said we’d get here together. And we did.';
 const ending=state.choices[0]==='courage'?'I came to help everybody. That means you too, Echo. Rematch?':'I came to see what’s out there. I found you. Rematch?';
 return text.replace(/\{(name|blade|motive|memory|ending)\}/g,(_,key)=>({name:state.name,blade,motive,memory,ending})[key]);
}
