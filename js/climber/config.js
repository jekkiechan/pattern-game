'use strict';
// Everything that describes the sky: worlds, blades, trails, the ten stages and the friends on the Storm Run.
const W = 400, GROUND = 560, GRAVITY = .34, JUMP = -9.1, METRE = 10, FALL = 330;
// sky: top to bottom. cloud/shade tint the clouds, far the islands in the distance. song: root note and chords for the music.
const WORLDS = [
 {name:'First Flight', accent:'#9df0d0', sky:['#1f7fe8','#7fd0ff','#e6fbff'], sun:[.76,.2,.09,'#fff7d0'], cloud:'#ffffff', shade:'#bfe2ff', far:'#7fc0f0', isle:1, at:0, song:[60,[0,5,7,5]]},
 {name:'Cloud Gardens', accent:'#a5d9ff', sky:['#2a4fd8','#6fb0ff','#ffe3f2'], sun:[.24,.24,.1,'#ffffff'], cloud:'#ffffff', shade:'#c4c9ff', far:'#8fb0f4', isle:2, at:150, song:[62,[0,-4,5,7]]},
 {name:'Ember Peaks', accent:'#ffbe94', sky:['#5a1f52','#e2553f','#ffd07a'], sun:[.62,.5,.15,'#ffe9a0'], cloud:'#ffc79a', shade:'#c2456a', far:'#a8364e', isle:5, at:400, song:[57,[0,3,-4,-2]]},
 {name:'Aurora Rise', accent:'#d0b6ff', sky:['#140d45','#4a2bb0','#5fd8d8'], sun:[.74,.18,.055,'#e9dcff'], cloud:'#b7a0ff', shade:'#4a35a8', far:'#4a35b0', isle:4, stars:90, aurora:true, at:800, song:[64,[0,-3,-7,-5]]},
 {name:'Star Sanctuary', accent:'#ffe096', sky:['#070a26','#2a2f86','#f0b86a'], sun:[.5,.24,.08,'#fff0b8'], cloud:'#d8c4f4', shade:'#4a478f', far:'#34368a', isle:6, stars:170, at:1400, song:[60,[0,4,5,7]]}
];
const CLIMB_TIERS = [{name:'Novice',at:0},{name:'Apprentice',at:2},{name:'Elite',at:4},{name:'Champion',at:6},{name:'Legendary',at:8},{name:'God',at:10}];
// Four real Beys. THE PATTERN is first and a touch better at everything; the bars say so.
// `art` is the picture in assets/blades, `row` the line in assets/sky/beys.webp. Ids are in players' saves.
const BLADES = [
 {id:'pattern',name:'The Pattern',tip:'Good at everything',art:31,row:0,force:.7,drag:.875,burst:-12.4,pickup:36,color:'#ffd98a',bars:[5,5,5]},
 {id:'comet',name:'Knight Shield',tip:'Sharp turns',art:6,row:1,force:.74,drag:.87,burst:-11.5,pickup:29,color:'#98d8ff',bars:[5,3,3]},
 {id:'nimbus',name:'Serpent Coil',tip:'Long reach',art:24,row:2,force:.55,drag:.88,burst:-11.5,pickup:40,color:'#8ff5b8',bars:[3,3,5]},
 {id:'volt',name:'Leon Claw',tip:'Biggest burst',art:8,row:3,force:.59,drag:.89,burst:-13,pickup:29,color:'#ffe066',bars:[4,5,3]}
];
const BLADE_BARS = ['Turns','Burst','Reach'];
// Trails open as you collect gems. Gems are never spent, so nothing can be lost or regretted.
const TRAILS = [
 {id:'spark',name:'Spark',at:0,colors:['#ffffff','#8fd8ff']},
 {id:'breeze',name:'Breeze',at:100,colors:['#c8fff0','#3df0b4']},
 {id:'petal',name:'Petals',at:300,colors:['#ffe0ee','#ff7fb0']},
 {id:'frost',name:'Frost',at:600,colors:['#ffffff','#9fc8ff']},
 {id:'ember',name:'Ember',at:1000,colors:['#ffe27a','#ff5a2c']},
 {id:'rainbow',name:'Rainbow',at:1600,colors:['#ff6a8a','#ffd24a','#5cf0a0','#5cb8ff','#b98aff']},
 {id:'crown',name:'The Pattern',at:2500,colors:['#fff2b8','#ffd24a','#c9a8ff']}
];
// Who left a flag on the Storm Run, and how high (metres).
const FRIENDS = [{id:'sora',name:'Gus',at:50},{id:'mio',name:'Fern',at:150},{id:'aki',name:'Miles',at:300},{id:'yuki',name:'Lumi',at:500},{id:'ren',name:'Tally',at:750},{id:'kaede',name:'Pepper',at:1000},{id:'echo',name:'Echo',at:1500}];
// Hand-made routes, one new idea at a time. Each letter is one landing: n steady, m moving, f crumbling,
// b spring, c checkpoint. No jump ever needs a burst. `with` puts things on the way, by landing:
// hush (bop it), ring (fly through it), magnet, bubble. `side` adds a gem islet: [landing it hangs beside, x].
const STAGES = [
 {name:'Launchpad',route:'nnnncnnnn',x:[200,155,105,160,205,260,305,250,190],gap:77,hint:'Hold a side. Your Bey bounces by itself!',side:[[6,120]]},
 {name:'Star Trail',route:'nnnbncnnnnn',x:[220,280,225,165,110,165,225,280,225,165,210],gap:80,hint:'Land in the middle for a Perfect. Perfects fill your Burst!',with:{4:'magnet'},side:[[2,90],[8,95]]},
 {name:'Cloud Cruise',route:'nnmnncmnnmn',x:[150,205,265,220,160,110,165,225,285,235,180],gap:81,hint:'A Hushling! Land on its head to bop it.',with:{1:'hush',4:'hush',8:'hush'},side:[[3,70],[7,85]]},
 {name:'Spring Garden',route:'nbnmncbnmnnb',x:[205,145,100,165,225,280,225,165,110,170,230,185],gap:82,hint:'Fly through a wind ring for a free boost!',with:{2:'ring',5:'bubble',8:'ring'},side:[[4,80],[9,310]]},
 {name:'Ember Steps',route:'nnfnncfnbnnfn',x:[170,110,165,225,285,230,170,110,165,225,280,220,165],gap:84,hint:'Cracked steps crumble. They come back in 3 seconds.',with:{1:'hush',4:'magnet',7:'hush',10:'hush'},side:[[3,85],[8,315]]},
 {name:'Sunset Sprint',route:'nmfnbcnmnfnbnn',x:[230,285,225,165,110,165,225,280,225,165,110,170,225,180],gap:85,hint:'5 Perfects in a row starts Flow: double gems!',with:{2:'hush',5:'bubble',6:'ring',10:'hush'},side:[[4,300],[9,310]]},
 {name:'Aurora Drift',route:'nmnbncmmnfnbnn',x:[155,110,170,230,285,230,170,115,175,235,285,225,170,225],gap:87,hint:'Watch for wind. It pushes the way the arrows go.',with:{2:'ring',5:'magnet',8:'hush',11:'ring'},side:[[4,90],[10,95]]},
 {name:'Prism Passage',route:'nfmnbcnmfbnmnfn',x:[225,280,225,165,110,165,225,280,225,170,110,165,225,180,230],gap:88,hint:'Save a Burst for a tricky landing.',with:{1:'hush',5:'bubble',7:'ring',10:'hush'},side:[[4,300],[10,310]]},
 {name:'Orbit Run',route:'nmbnfcnmnbfnmnn',x:[155,105,165,225,285,225,165,110,170,230,280,220,160,210,165],gap:90,hint:'Rings, springs, wind. You know them all!',with:{3:'hush',5:'magnet',6:'ring',9:'hush',12:'ring'},side:[[4,90],[10,90]]},
 {name:'The Sky Crown',route:'nmfbncnmfbnmnfnnn',x:[225,280,225,165,110,165,225,280,220,160,110,170,230,280,225,180,230],gap:91,hint:'The last climb. Show the sky what you can do!',with:{1:'hush',4:'ring',6:'bubble',9:'hush',12:'magnet',14:'ring'},side:[[4,300],[7,95],[13,95]]}
];
STAGES.forEach((s,i)=>{s.world=Math.floor(i/2);s.width=i<2?100:i<6?90:82;s.stars=5+Math.floor(i/2);});
function rankFor(cleared){return CLIMB_TIERS.filter(t=>cleared>=t.at).at(-1);}
