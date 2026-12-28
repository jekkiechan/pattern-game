// Authored story and save transitions. Kept independent of the DOM and battle simulation.
export const JOURNEY_KEY = 'patternTrainerJourney';
export const COMPANIONS = [
 {id:0,style:'The brave one',tip:'Attack · Rush in and hit first.'},
 {id:6,style:'The steady one',tip:'Defense · Guard, then answer back.'},
 {id:11,style:'The patient one',tip:'Stamina · Keep spinning. Outlast them all.'}
];
export const CHARACTERS = {
 sora:{name:'Gus',role:'Bey maker',color:'#d99a62'},
 ren:{name:'Tally',role:'Your rival (keeps score)',color:'#5f9bff'},
 mio:{name:'Fern',role:'Forest courier',color:'#6fcf8a'},
 aki:{name:'Miles',role:'Railway engineer',color:'#f2b02e'},
 yuki:{name:'Lumi',role:'Keeper of the lake',color:'#9fd4ff'},
 kaede:{name:'Pepper',role:'Mountain guardian',color:'#ff8f6b'},
 echo:{name:'Echo',role:'The one who looks like you',color:'#b48cff'},
 narrator:{name:'The Wind Road',role:'',color:'#ffe27a'},
 trainer:{name:'{name}',role:'Bey trainer',color:'#ffd24a'}
};
// The faces a portrait can make.
export const MOODS = ['calm','happy','worried','determined','surprised','sad'];
// A line is [who, words, face]. `wave` marks the moment the wind comes back and the island wakes up.
// A choice has a face too: the one its reply is said with.
const L=(speaker,text,mood,more)=>({speaker,text,mood,...more});
// The rule under every line: a seal lights when you win a match and the other player still says "Again!".
// "Never again" puts wind to sleep. "Again!" wakes it. Keep both words exact wherever they are said.
//
// `talks` happen while exploring: 'arrive' on landing, then one after each quest step in src/beybattle/field-maps.js.
// `before` is the meeting at the ring, with the choice Echo and your friends remember. `after` follows a win.
// `loss` is what the rival says when you lose. `rematch` is [before, after] once the island is awake.
export const CHAPTERS = [
 {place:'Kite Hill',title:'The morning the wind stopped',subtitle:'The kites fell down. Your Bey did not.',seal:'Spark',rival:15,character:'ren',arena:'stadium',difficulty:'rookie',color:'#ffc04a',
  objective:'Win a first-to-two duel with Tally. Dash when the way is clear!',
  recap:'The wind stopped, and every Bey on Kite Hill fell over. Yours kept spinning. Tally said “Again!” and the Spark seal lit up.',
  talks:{
   arrive:[
    L('sora','{name}, wake up! The wind has stopped. My kites just… fell down.','worried'),
    L('sora','No wind, and our islands SINK. There’s a cloud in my kitchen! Also, have you seen my goggles?','worried'),
    L('trainer','They’re on your head.','calm'),
    L('sora','So they are! Now look. Every Bey here fell over except {blade}. And it’s looking at YOU.','surprised'),
    L('trainer','But I lost to Tally yesterday. I shouted “NEVER AGAIN!” off the hill.','sad'),
    L('sora','Well, {blade} wasn’t listening! Quick, launch it at those crates!','happy')],
   0:[L('sora','That didn’t look like “never” to me! Now give the windmill a whack.','happy')],
   1:[
    L('sora','It moved! Your Bey can WAKE THE WIND! Near yours, other Beys can spin, too.','surprised'),
    L('sora','All wind comes from THE PATTERN, the strongest Bey of all, up on the Sky Spire. Somebody made it stop.','worried'),
    L('sora','There’s a wind seal on every island. Light five, and the Spire opens! The sixth is inside.','determined'),
    L('sora','To light one, win a match so good that the loser says “Again!” Go on, through the gate!','happy')]},
  before:[
   L('ren','There you are! You stomped off before I could ask for a rematch. So I’m asking NOW.','happy'),
   L('ren','Then I’m off to find out who stopped the wind. I packed snacks. Why are YOU going?','determined',{choices:[
    {id:'wonder',label:'To see what’s out there!',reply:'Same! One island has a TRAIN. A train, {name}!',mood:'happy'},
    {id:'courage',label:'To help everybody here.',reply:'Huh. That’s a better reason than snacks.',mood:'surprised'}]}),
   L('ren','First to two wins the Spark seal! And it’s Tally with two Ls. Neither one is for “lose”!','determined')],
  after:[
   L('ren','I won yesterday, you won today. One each! I’m writing that down. In pencil. Again!','happy'),
   L('narrator','“Again!” The Spark seal lights up, and every kite on Kite Hill jumps into the air!','happy',{wave:true}),
   L('sora','Feel that? WIND! But it’s only a puff. It won’t last without THE PATTERN.','happy'),
   L('ren','Hey, {name}? Who’s that, running for the Cedars? They look just like… you. And their scarf isn’t moving.','worried')],
  loss:L('ren','One more to me! …You’re not going to stomp off again, are you?','worried'),
  rematch:[L('ren','A rematch! Hang on, let me find our page. …Okay. GO!','happy'),L('ren','Writing it down! Same time tomorrow?','happy')]
 },
 {place:'Whispering Cedars',title:'Letters in the grass',subtitle:'The noisiest forest in the sky has gone quiet.',seal:'Root',rival:6,character:'mio',arena:'stadium',difficulty:'rookie',color:'#6fe08a',
  objective:'Win Fern’s duel. When the shield goes up, wait. Then strike!',
  recap:'You found Fern’s lost letters and played the forest’s song. One letter had no name. It only said “Please stop.”',
  talks:{
   arrive:[
    L('mio','Careful where you step! My mailbag tipped over. Three letters are hiding in the tall grass.','worried'),
    L('mio','We’ve sunk so low, I got a postcard from a FISH! Could your Bey give the grass a haircut?','worried')],
   0:[
    L('mio','All three! One’s for the FISH. One’s for YOU, from Gus: “Eat something. Seen my goggles?”','happy'),
    L('mio','And this one has no name. It just says: “Please stop.” Brr.','worried'),
    L('mio','The gate opens for a song. Listen to the stones, then play it back.','calm')],
   1:[L('mio','You listened! Most people just hit things. You listened, and THEN you hit things.','happy')]},
  before:[
   L('mio','Somebody with your face just ran by! They said, “Please stop playing.” Just like the letter!','worried'),
   L('mio','But they didn’t play the trees a song. You did. So, what do you do when you’re scared?','calm',{choices:[
    {id:'leaves',label:'I stop and listen.',reply:'Me too. Then the right moment comes, and you MOVE.',mood:'happy'},
    {id:'bey',label:'I do it scared.',reply:'Ha! Oh, the forest likes you.',mood:'happy'}]}),
   L('mio','Watch my shield. When it drops, that’s your chance. Ready?','determined')],
  after:[
   L('mio','That was FUN! Again, again! One Root seal, signed for and delivered.','happy'),
   L('narrator','The Root seal lights up. Wind rushes through ten thousand branches!','happy',{wave:true}),
   L('ren','I took a shortcut! It was mud. All of it was mud.','sad'),
   L('mio','Shh! The trees say your copy’s name is Echo. And Echo is looking for a train.','surprised')],
  loss:L('mio','Good try! Wait for the shield to drop. The trees want to see that again.','happy'),
  rematch:[L('mio','You came back! The trees had a bet on it.','happy'),L('mio','Again, again! After my letters. No, BEFORE my letters!','happy')]
 },
 {place:'Lantern Crossing',title:'The 5:15 to nowhere',subtitle:'The bridge is made of light. The lights are out.',seal:'Rail',rival:2,character:'aki',arena:'rail',difficulty:'challenger',color:'#ffd35c',
  objective:'Win the duel with Miles. Dash near the rim to ride the rail!',
  recap:'You carried fire to four lamps and lit the bridge. Echo left a one-way ticket. You and Tally promised to go together.',
  talks:{
   arrive:[
    L('aki','Stop! In three… two… one. Yes. That’s where the bridge ends.','calm'),
    L('aki','Four lamps hold it up, and they went out at 5:15. We’re sinking, AND we’re late!','worried'),
    L('aki','Launch through the campfire and your Bey carries the flame. Get it to a lamp before it fizzles!','determined'),
    L('aki','And dodge the Hushlings! They’re Breezes that gave up. They’ll bump your fire out.','worried')],
   0:[L('aki','Four lamps! Bridge in three… two… one… LOOK AT IT GO!','happy')]},
  before:[
   L('ren','{motive}','happy'),
   L('aki','That Echo sat on my train for AGES. It wasn’t even GOING anywhere. Just sat there. All alone.','sad'),
   L('aki','…Right. My arena has a rail. Dash near the edge and WHOOSH. What’s your plan?','determined',{choices:[
    {id:'bold',label:'Ride the rail!',reply:'Fast AND loud. I approve.',mood:'happy'},
    {id:'careful',label:'Watch you ride it first.',reply:'Sensible. Trains love sensible.',mood:'calm'}]}),
   L('aki','Rail seal match! Departing in three… two… one!','happy')],
  after:[
   L('aki','Right on time, and very well played! Again! I’m adding it to the timetable.','happy'),
   L('narrator','The Rail seal lights up. The lanterns swing, and the old train whistles all by itself!','happy',{wave:true}),
   L('aki','Echo left a ticket on the seat. To the Sky Spire. One way. Change trains at Mirror Lake.','worried'),
   L('ren','Who buys a ticket with no way home? {name}, promise me. We go up there TOGETHER.','worried'),
   L('trainer','I promise. Up together, and home together.','determined')],
  loss:L('aki','The next match departs in three… two… one…','happy'),
  rematch:[L('aki','You’re four seconds early. I LOVE it.','happy'),L('aki','That match goes on the timetable. Every day, right after lunch.','happy')]
 },
 {place:'Mirror Lake',title:'The other you',subtitle:'If your reflection waves first, don’t wave back.',seal:'Mist',rival:11,character:'yuki',arena:'glacier',difficulty:'challenger',color:'#8fdcff',
  objective:'Win Lumi’s duel. Ice is slippery, so stay near the middle!',
  recap:'You slid across the ice and met Echo. You shouted “Never again!” off a hill, and Echo is what came back.',
  talks:{
   arrive:[
    L('yuki','Welcome to Mirror Lake. We’re sinking sideways, so watch the ice. It’s very good at its job.','calm'),
    L('yuki','Three crystals have locked my ring. Slide close, then break them.','calm'),
    L('yuki','Oh, and if your reflection waves first… don’t wave back.','worried')],
   0:[
    L('echo','You got my letter. I even said please. Why didn’t you stop?','sad'),
    L('trainer','Echo! You… you’re ME!','surprised'),
    L('echo','I’m your echo. You shouted “NEVER AGAIN!” off the hill. I’m what came back.','calm'),
    L('echo','So I stopped it all, for YOU. No more spinning. No more losing. Why aren’t you happy?','sad'),
    L('trainer','{scared}','worried')]},
  before:[
   L('yuki','So that was your Echo. One quiet “never again” makes a Hushling. You shouted yours off a HILL!','calm'),
   L('yuki','Every Bey stops in the end, {name}. What makes you launch again?','calm',{choices:[
    {id:'partner',label:'My Bey. We’re a team.',reply:'Good. Ice is easier with two.',mood:'happy'},
    {id:'friends',label:'My friends. Even Tally.',reply:'Especially Tally. Never tell Tally I said so.',mood:'happy'}]}),
   L('yuki','On ice, small moves go far. Shall we?','determined')],
  after:[
   L('yuki','Lovely. Again? I haven’t laughed like that since the last ice age.','happy'),
   L('narrator','The Mist seal lights up. Warm wind slides over the lake, and the ice sings.','happy',{wave:true}),
   L('yuki','Echo isn’t a monster, {name}. Has anybody ever asked Echo for a rematch?','sad'),
   L('ren','There goes Echo, up Ember Pass! I’ll catch up. Back in a minute!','determined'),
   L('yuki','Tally? Alone? On a VOLCANO? …Go, {name}. Quickly!','worried')],
  loss:L('yuki','You slipped. So does everybody. That’s what second goes are for.','calm'),
  rematch:[L('yuki','A rematch? How nice. I’ll put the kettle on for after.','happy'),L('yuki','You’re getting good at sliding. It’s mostly falling, but slower.','happy')]
 },
 {place:'Ember Pass',title:'Third time lucky',subtitle:'Hot vents. Hotter soup.',seal:'Ember',rival:28,character:'kaede',arena:'volcano',difficulty:'expert',color:'#ff8a4a',
  objective:'Win Pepper’s duel. When the edge glows red, get to the middle!',
  recap:'Tally lost twice and said “Never again.” You sat down next to a rock and didn’t leave. Then you both won.',
  talks:{
   arrive:[
    L('kaede','Halt! Nobody goes up without soup. …Fine. Soup after.','determined'),
    L('kaede','We’re sinking, and the vents pop like corn! Wake my three fans. Run when the steam stops.','worried'),
    L('kaede','And find Tally for me? Lost to me twice, then ran off. Wouldn’t even take SOUP.','worried')],
   0:[L('kaede','Ahh, cool air! Tally went through that top gate. Look behind the rocks.','happy')],
   1:[
    L('ren','I’m not hiding. I’m… resting. Behind a rock.','sad'),
    L('trainer','For how long?','calm'),
    L('ren','Forever, probably. Echo says if I never play again, I’ll never lose again.','sad'),
    L('trainer','I said “never again”, too. It didn’t help. It just got quiet. And then we got Echo.','sad'),
    L('trainer','{invite}','calm')]},
  before:[
   L('ren','I’m only WATCHING. I lost TWICE. Once for each L. My score book’s in the volcano. Never again.','sad'),
   L('trainer','Move over. I’m sitting down, too.','calm',{replySpeaker:'ren',choices:[
    {id:'together',label:'We said we’d go together.',reply:'Yeah. We did. …Okay. Help me up.',mood:'happy'},
    {id:'practice',label:'Let’s practice. One launch at a time.',reply:'One launch. I can do ONE launch.',mood:'determined'}]}),
   L('kaede','THAT’S the spirit! {name} plays first. Then you, Tally!','happy')],
  after:[
   L('kaede','HA! What a match! AGAIN! …After soup.','happy'),
   L('ren','My turn! …I BEAT PEPPER! Two Ls: one for “lost”, one for “let’s go again”!','happy'),
   L('narrator','The Ember seal lights up. Wind roars up the mountain, and the old fans hum.','happy',{wave:true}),
   L('kaede','Five seals! The Spire is open. Up there are Echo, THE PATTERN and the last seal.','determined'),
   L('trainer','Then we all go. Together. Miles has a train!','determined'),
   L('ren','But to light that seal, ECHO has to say “Again!” And Echo is MADE of “never again”!','worried')],
  loss:L('kaede','HA! Tally lost to me twice, too. One spoon of soup. Then AGAIN!','happy'),
  rematch:[L('kaede','You came back! HA! The soup can wait. No. The soup can WATCH.','happy'),L('kaede','What a match! Sit. Eat. Then AGAIN!','happy')]
 },
 {place:'The Sky Spire',title:'Never say never',subtitle:'Nothing moves up here. Not even the clouds.',seal:'Sky',rival:31,character:'echo',arena:'cyber',difficulty:'expert',color:'#c6a2ff',
  objective:'Echo launches THE PATTERN! Hold the glowing middle to charge your special.',
  recap:'The wind came home. Next day, Fern brought a letter. It had a name on it this time. “Again? From Echo.”',
  talks:{
   arrive:[
    L('ren','Everybody came! Miles drove the train. Pepper brought soup.','happy'),
    L('mio','Look down! Gus’s kites are drooping. Our puff of wind is running out!','worried'),
    L('aki','Two gates to go! The first wants both lamps lit. {rail}','determined')],
   0:[L('yuki','The second gate wants a song. A longer one. Take your time.','calm')],
   1:[L('ren','{memory}','determined')]},
  before:[
   L('echo','Shh. THE PATTERN heard “NEVER AGAIN!” and went to sleep. Now it never has to fall.','calm'),
   L('echo','If nothing spins, nothing falls. Nobody loses. Nobody gets left behind. Isn’t that BETTER?','sad',{choices:[
    {id:'promise',label:'I fell LOTS. That’s how I learned.',reply:'Then show me. Show me it’s worth it!',mood:'determined'},
    {id:'friend',label:'You don’t have to be alone up here.',reply:'…Nobody ever said that to me. One match. Then we’ll see.',mood:'surprised'}]}),
   L('trainer','I said “never again”, and I was wrong. I’m sorry, Echo. Let’s play.','calm'),
   L('echo','Sorry isn’t enough! Open one eye, PATTERN. If we win, it ALL stays still. Forever.','determined')],
  after:[
   L('echo','It fell. THE PATTERN fell. I lost. And… I’m still here?','surprised'),
   L('trainer','{ending}','happy'),
   L('echo','{answer}','surprised'),
   L('narrator','The Sky seal lights up! THE PATTERN gets up by itself, and SINGS! The wind races home, and every island RISES!','happy',{wave:true}),
   L('kaede','THAT’S why it’s the strongest! Not because it never falls. Because it gets UP!','happy'),
   L('ren','Echo, your scarf’s MOVING! New score book, page one. {name}: one. Echo: zero. So far!','happy'),
   L('aki','And here’s your ticket home, Echo. No charge.','happy'),
   L('sora','I came by KITE! Supper, everybody! You too, Echo. Now, who’s seen my goggles?','happy'),
   L('echo','They’re on your head.','happy')],
  loss:L('echo','See? It hurts. You can stop now. …You’re not going to stop, are you?','sad'),
  rematch:[L('echo','You came back! You said “Again”, and you really DID.','happy'),L('echo','I lost again! Ha! I lost AGAIN! …Again?','happy')]
 }
];
// What friends say if you stop to chat: [while the wind is asleep, once it is back].
export const CHATTER = {
 sora:['Any crate will do. Aim, launch, CRASH. Mind the pots… I like the pots.','Squeak, squeak! That is the happiest windmill in the sky.'],
 mio:['If the grass giggles, that’s a Breeze hiding. They’re bits of wind that want to PLAY.','Hear that? The cedars are gossiping about you. Nice things!'],
 aki:['Fire, then lamp. Fire, then lamp. It’s basically a timetable.','The 5:15 left at 5:15. I cried a little.'],
 yuki:['Don’t look where you’re going. Look where you’ll STOP. It works for most things.','Listen. The wind is singing. A bit flat, but still.'],
 kaede:['Bubbles mean the steam is coming. No bubbles? RUN!','Soup? Soup. Sit. Eat.'],
 ren:['I’m not nervous. I’m humming. Loudly.','I keep score for EVERYBODY now. My pencil is tiny.'],
 echo:['…','Again? …Okay! Again!']
};
export const CHATTER_MOODS = {
 sora:['worried','happy'],mio:['calm','happy'],aki:['calm','happy'],yuki:['calm','happy'],kaede:['worried','happy'],ren:['worried','happy'],echo:['sad','happy']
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
// Your answers, said back to you later. Every one of the six choices returns at least once; the first returns twice.
// [chapter you chose in, the answer that gets the first line, first line, the other line]
const REMEMBERED = {
 motive:[0,'courage','You said you’d help everybody. Look at all those lamps!','You wanted to see what’s out there. THERE’S THE TRAIN! LOOK!'],
 scared:[1,'bey','My knees are shaking. But I’m not stopping. I’ll do it scared.','I stopped and listened. Echo isn’t mean. Echo is… sad.'],
 rail:[2,'careful','Look first. THEN go!','Fast AND loud!'],
 invite:[3,'friends','I told Lumi I launch for my friends. That’s you, Tally. Come and watch?','{blade} and I are a team. But we need somebody to keep score. Come and watch?'],
 memory:[4,'practice','One launch at a time. You taught me that. Up we go, {name}!','We said up together. So up we go. Right behind you, {name}!'],
 ending:[0,'courage','I came to help everybody. That means you too, Echo. Again?','I came to see what’s out there. I found you. Again?'],
 answer:[5,'promise','With ME? …You showed me. It IS worth it. AGAIN!','With ME? So I’m not alone? …Okay. AGAIN!']
};
export function storyText(text,state,blade){
 const recall=text.replace(/\{(\w+)\}/g,(token,key)=>{const r=REMEMBERED[key];return r?state.choices[r[0]]===r[1]?r[2]:r[3]:token;});
 return recall.replace(/\{(name|blade)\}/g,(_,key)=>({name:state.name,blade})[key]);
}
