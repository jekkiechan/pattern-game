var br=[{id:"pattern",name:"The Pattern",role:"King of the honeycomb",blaster:"Hexfire",rule:"Every 6th dart is gold. Gold goes through toys and hits 3 times as hard.",special:"Full Pattern",specialRule:"Golden darts fly out in every direction. Nothing can touch him.",color:"#ffd24a",dart:"#4cc4ff",hearts:6,speed:6.3,damage:1,rate:7.5,mag:18,reload:1.15,range:11.5,pace:21,spread:.03,bars:[5,4,5],needs:null},{id:"zip",name:"Zip",role:"Fastest paws in the post",blaster:"Twin Snaps",rule:"Two little blasters, very quick, short reach.",special:"Zoomies",specialRule:"Runs so fast that toys bounce off. No reloading.",color:"#ff8a3c",dart:"#ffb35c",hearts:5,speed:7.4,damage:.68,rate:11.5,mag:26,reload:.95,range:8,pace:20,spread:.1,bars:[5,3,3],needs:{mission:1}},{id:"mallow",name:"Mallow",role:"Big, soft, hard to knock over",blaster:"Big Puff",rule:"Lobs a foam ball that bursts and hits everyone near.",special:"Big Bounce",specialRule:"A giant foam ball bounces round the room and flattens toys.",color:"#ff9ecb",dart:"#ffc4e0",hearts:7,speed:5.5,damage:2.3,rate:2.5,mag:7,reload:1.25,range:9.5,pace:14,spread:.02,burst:1.6,bars:[2,4,5],needs:{mission:2}},{id:"wren",name:"Wren",role:"Never in a hurry, never misses",blaster:"Longfeather",rule:"One long dart that goes through every toy in a line.",special:"Bullseye",specialRule:"The toys slow right down and every dart finds a key.",color:"#3df0b4",dart:"#8ff5c8",hearts:5,speed:6,damage:3.3,rate:2.1,mag:7,reload:1.2,range:18,pace:30,spread:0,pierce:!0,bars:[3,5,3],needs:{mission:5}}],$h=["Speed","Blast","Hearts"],qn=i=>br.find(e=>e.id===i)||br[0],Yi=(i,e)=>!i.needs||!!(e[i.needs.mission]&1),Zh=2,Gt={scuttle:{name:"Scuttle",hp:4,r:.5,speed:3.5,turn:4.5,cost:1,tip:"Runs up and pinches. Step aside when its claws go up, and it falls over!"},pepper:{name:"Pepper",hp:6,r:.55,speed:2.4,turn:2.6,cost:2,tip:"Shoots foam balls. Roll through the balls!"},hopper:{name:"Hopper",hp:7,r:.6,speed:2.6,turn:3.4,cost:2,tip:"Jumps where you are. Leave the circle!"},bumper:{name:"Bumper",hp:11,r:.75,speed:2.2,turn:1.5,cost:3,armour:!0,tip:"Tin in front. Let it hit a wall, then pop the key!"},twirl:{name:"Twirl",hp:10,r:.6,speed:3.8,turn:9,cost:3,tip:"Spins and sprays. Wait till it gets dizzy!"},horse:{name:"Pony",hp:7,r:.6,speed:0,turn:9,cost:0,tip:""},clatter:{name:"Captain Clatter",hp:210,r:1.45,speed:2.1,turn:1.5,cost:0,boss:!0,armour:!0,tip:"Roll through the drum rings. Shoot his key!"},merry:{name:"Madam Merry",hp:250,r:1.3,speed:2.3,turn:2,cost:0,boss:!0,tip:"Pop her four ponies. Then she runs down!"},overwind:{name:"Professor Overwind",hp:380,r:1.6,speed:2,turn:1.6,cost:0,boss:!0,armour:!0,tip:"Roll through the clock hands. Hit him when he runs down!"}},_r=[{id:"spring",name:"Quick Spring",text:"Blast 15% faster",icon:"bolt"},{id:"pocket",name:"Deep Pockets",text:"40% more darts",icon:"plus"},{id:"bounce",name:"Bouncy Foam",text:"Darts bounce off walls once more",icon:"swap"},{id:"split",name:"Split Tips",text:"Two small darts on the sides",icon:"share"},{id:"magnet",name:"Magnet Belt",text:"Pick things up from further away",icon:"perfect"},{id:"heart",name:"Big Heart",text:"One more heart, and all hearts full",icon:"heart"},{id:"feet",name:"Fast Feet",text:"Run 10% faster",icon:"dash"},{id:"key",name:"Key Master",text:"Key shots hit harder",icon:"key"},{id:"power",name:"Power Pack",text:"Special fills 35% faster",icon:"special"},{id:"roll",name:"Roly-Poly",text:"Roll again sooner",icon:"retry"}],vr=3,Df={dock1:`
......................
......................
...##............##...
...##............##...
......................
........==............
......................
...........@..........
......................
............==........
......................
...##............##...
...##............##...
......................
......................`,dock2:`
......................
.>>>>>>>>>2>>>>>>>>>>.
.>>>>>>>>>>>>>>>>>>>>.
......................
.....##........##.....
.....##........##.....
......................
..1........@..........
......................
.....##........##.....
.....##........##.....
......................
.<<<<<<<<<<<<<<<<<<<<.
.<<<<<<<<<<3<<<<<<<<<.
......................`,dock3:`
......................
......................
......................
....##..........##....
......................
......................
......................
......................
......................
......................
......................
....##.....@....##....
......................
......................
......................`,paint1:`
......................
..oo.............~~~..
..o............~~~~~..
................~~~...
......................
.......====...........
......................
..~~.......@..........
.~~~~.................
..~~~......====.......
......................
................o.....
...~~~.........oo.....
..~~~~~...............
......................`,paint2:`
......................
..1.......oo.......2..
..........oo..........
.....~~~........~~~...
....~~~~~......~~~~~..
.....~~~........~~~...
......................
...........@..........
......................
....o...........o.....
....oo.........oo.....
.........~~~~.........
........~~~~~~........
.........~3~~.........
......................`,paint3:`
......................
......................
..~~..............~~..
.~~~~............~~~~.
..~~..............~~..
......................
......................
......................
......................
......................
..~~..............~~..
.~~~~......@.....~~~~.
..~~..............~~..
......................
......................`,clock1:`
##..................##
#....................#
......................
......oo......oo......
......................
......................
......................
...........C..........
......................
......................
......................
......oo......oo......
...........@..........
#....................#
##..................##`,clock2:`
##..................##
#...1............2...#
......................
.....==........==.....
......................
.^...................v
.^...................v
.^.........C.........v
.^...................v
.^...................v
......................
.....==........==.....
..........@...........
#.........3..........#
##..................##`,clock3:`
###................###
##..................##
#....................#
......................
......................
......................
......................
......................
......................
......................
......................
...........@..........
#....................#
##..................##
###................###`},kf={"#":"tall",o:"round","=":"low"},Uf={">":[1,0],"<":[-1,0],"^":[0,-1],v:[0,1]};function Rs(i){let e=Df[i].trim().split(`
`),t=e.length,n=e[0].length,s=[],r=[],o={name:i,W:n,H:t,tiles:s,pads:r,start:[0,0],hand:null,half:[n/2,t/2]};return e.forEach((a,c)=>{if(a.length!==n)throw new Error("crooked map "+i);[...a].forEach((l,h)=>{let u=h-n/2+.5,d=c-t/2+.5;s.push({solid:kf[l]||null,belt:Uf[l]||null,paint:l==="~"}),l==="@"&&(o.start=[u,d]),l==="C"&&(o.hand=[u,d]),l>="1"&&l<="9"&&(r[l-1]=[u,d])})}),r.forEach(([a,c])=>{let l=Math.round(a+n/2-.5),h=Math.round(c+t/2-.5),u=s[h*n+l-1];Object.assign(s[h*n+l],{belt:u.belt,paint:u.paint})}),o}var Ct=[{id:"dock",name:"Parcel Dock",maps:["dock1","dock2","dock3"],accent:"#4cc4ff",boss:"clatter"},{id:"paint",name:"Paint Works",maps:["paint1","paint2","paint3"],accent:"#ff7fd0",boss:"merry"},{id:"clock",name:"Clock Heart",maps:["clock1","clock2","clock3"],accent:"#ffb52e",boss:"overwind"}],zt=[{place:0,name:"First Parcel",goal:"clear",keys:2,say:"The toys are wound too tight. Pop them to calm them down!",waves:[{scuttle:2},{scuttle:4},{scuttle:4,pepper:1},{scuttle:5,pepper:2}]},{place:0,name:"Belt Up",goal:"pads",keys:4,say:"Stand on the glowing pad to power it up!",mix:{scuttle:5,pepper:3,hopper:1}},{place:0,name:"Captain Clatter",goal:"boss",boss:"clatter",fast:75,say:"His front is tin. His key is not!"},{place:1,name:"Wet Paint",goal:"clear",keys:7,say:"Paint is slow going. Lead the toys into it!",waves:[{hopper:3,scuttle:2},{scuttle:5,pepper:2},{bumper:1,hopper:3},{scuttle:4,pepper:4},{scuttle:6,hopper:2},{bumper:2,hopper:2,pepper:2}]},{place:1,name:"Mix It Up",goal:"pads",keys:7,say:"Three pads. Three colours. Lots of toys!",mix:{scuttle:4,pepper:3,hopper:3,bumper:1}},{place:1,name:"Madam Merry",goal:"boss",boss:"merry",fast:55,say:"Her ponies catch your darts. Pop them first!"},{place:2,name:"Tick Tock",goal:"clear",keys:16,say:"Mind the clock hand. It hits toys too!",waves:[{scuttle:6,pepper:1},{twirl:2,scuttle:3},{hopper:4,bumper:1},{twirl:3,pepper:3},{bumper:3,scuttle:4},{twirl:3,bumper:2,hopper:3}]},{place:2,name:"Winding Room",goal:"pads",keys:12,say:"Keep moving. The hand never stops!",mix:{scuttle:4,pepper:2,hopper:3,bumper:2,twirl:2}},{place:2,name:"Professor Overwind",goal:"boss",boss:"overwind",fast:110,say:"He wound them all up. Time to wind him down!"}],Ql=2,Jh=(i,{hits:e,keys:t,time:n})=>{let{keys:s,fast:r}=zt[i];return 1|(e<=Ql?2:0)|((r?n<=r:t>=s)?4:0)},Kl=({keys:i,fast:e})=>e?`Win in ${e} seconds`:`${i} key pops`,To=i=>(i&1)+(i>>1&1)+(i>>2&1),Eo=i=>{let e=i.findIndex(t=>!(t&1));return e<0?zt.length-1:e},_n=5;var Rn=Math.PI*2,{hypot:Nf,atan2:wr,sin:Ht,cos:on,min:Yn,max:Qh}=Math,Ao=(i,e,t)=>{let n=((e-i+Math.PI)%Rn+Rn)%Rn-Math.PI;return i+Qh(-t,Yn(t,n))},ze=(i,e,t)=>{i.mode=e,i.t=i.span=t},tc=i=>i.mode==="warn"?1-i.t/i.span:0,Ff=1.3,ii=(i,e,t,n=1)=>{e.face=Ao(e.face,wr(i.hero.z-e.z,i.hero.x-e.x),e.k.turn*n*t)},wi=(i,e)=>Nf(i.hero.x-e.x,i.hero.z-e.z),Kh=(i,e)=>i.underfoot(e).paint?.45:1;function si(i,e,t,[n,s],r=1){e.face=Ao(e.face,wr(s,n),e.k.turn*t);let o=e.k.speed*r*Kh(i,e)*t;e.x+=on(e.face)*o,e.z+=Ht(e.face)*o}var ec=(i,e,t)=>{(e.mind.part??0)!==t&&(e.mind.part=t,i.hearts.push({x:e.x,z:e.z,t:14}),i.settle(i.hearts.at(-1),.4),i.emit("mad",{id:e.id,part:t}),i.emit("heart",{x:e.x,z:e.z}))},$i=(i,e,t=0)=>wi(i,e)<e.r+.42+t&&e.y<.6&&i.ouch(e.x,e.z,e.id),eu={scuttle(i,e,t){e.t-=t,e.mode==="walk"?(si(i,e,t,i.toward(e)),e.t<=0&&wi(i,e)<2.1&&i.clear(e.x,e.z,i.hero.x,i.hero.z)&&(ze(e,"warn",.5*i.hurry),i.emit("warn",{id:e.id,type:e.type}))):e.mode==="warn"?(ii(i,e,t,.5),e.t<=0&&ze(e,"act",.24)):e.mode==="act"?(e.x+=on(e.face)*9.5*t,e.z+=Ht(e.face)*9.5*t,$i(i,e)&&(e.mind.got=!0),e.t<=0&&(e.open=!e.mind.got,e.mind.got=!1,ze(e,"rest",e.open?1.15:.75))):e.t<=0&&(e.open=!1,ze(e,"walk",.2))},pepper(i,e,t){e.t-=t;let n=wi(i,e),s=i.clear(e.x,e.z,i.hero.x,i.hero.z);if(e.mode==="walk"){let[r,o]=i.toward(e);if(!s||n>7)si(i,e,t,[r,o]);else if(n<3.6)ii(i,e,t),e.x-=on(e.face)*e.k.speed*.8*t,e.z-=Ht(e.face)*e.k.speed*.8*t;else{ii(i,e,t);let a=e.id%2?1:-1;e.x+=-o*a*e.k.speed*.5*t,e.z+=r*a*e.k.speed*.5*t}e.t<=0&&s&&n<9&&(ze(e,"warn",.75*i.hurry),i.emit("warn",{id:e.id,type:e.type}))}else if(e.mode==="warn"){if(ii(i,e,t,1.2),e.t<=0){for(let r of[-1,0,1])i.ball(e.x+on(e.face)*.6,e.z+Ht(e.face)*.6,e.face+r*.27,6.2);i.emit("spit",{id:e.id,x:e.x,z:e.z}),ze(e,"rest",.6)}}else e.t<=0&&ze(e,"walk",(1.3+i.random()*.8)*i.hurry)},hopper(i,e,t){e.t-=t;let n=e.mind;if(e.mode==="walk"){if(si(i,e,t,i.toward(e)),e.t<=0&&wi(i,e)<7){let s=wi(i,e),r=Yn(1,5.6/s);n.x=e.x+(i.hero.x-e.x)*r,n.z=e.z+(i.hero.z-e.z)*r;let o={x:n.x,z:n.z};i.settle(o,e.r),n.x=o.x,n.z=o.z,n.fx=e.x,n.fz=e.z,ze(e,"warn",.55*i.hurry),i.emit("warn",{id:e.id,type:e.type})}}else if(e.mode==="warn")e.face=Ao(e.face,wr(n.z-e.z,n.x-e.x),6*t),e.t<=0&&(ze(e,"act",.62),n.fx=e.x,n.fz=e.z,i.emit("hop",{id:e.id,x:e.x,z:e.z}));else if(e.mode==="act"){let s=Yn(1,1-e.t/e.span);e.x=n.fx+(n.x-n.fx)*s,e.z=n.fz+(n.z-n.fz)*s,e.y=Ht(s*Math.PI)*2.3,e.t<=0&&(e.y=0,i.shock(e.x,e.z,2.1,7.5,.3),$i(i,e,.2),ze(e,"rest",1.1))}else e.t<=0&&ze(e,"walk",.6+i.random()*.6)},bumper(i,e,t){if(e.t-=t,e.mode==="walk"){si(i,e,t,i.toward(e));let n=Math.abs(Ao(0,wr(i.hero.z-e.z,i.hero.x-e.x)-e.face,9));e.t<=0&&n<.35&&wi(i,e)<9&&i.clear(e.x,e.z,i.hero.x,i.hero.z,!1)&&(ze(e,"warn",.85*i.hurry),i.emit("warn",{id:e.id,type:e.type}))}else if(e.mode==="warn")ii(i,e,t,e.t>e.span*.35?1:0),e.t<=0&&(ze(e,"act",1.1),i.emit("charge",{id:e.id,x:e.x,z:e.z}));else if(e.mode==="act"){let n=e.x,s=e.z;e.x+=on(e.face)*11.5*t,e.z+=Ht(e.face)*11.5*t,$i(i,e),i.wallAt(n+on(e.face)*.35,s+Ht(e.face)*.35,e.r)?(i.emit("crash",{id:e.id,x:e.x,z:e.z}),i.dizzy(e,2.2)):e.t<=0&&ze(e,"rest",.9)}else e.t<=0&&ze(e,"walk",.7)},twirl(i,e,t){e.t-=t;let n=e.mind;if(e.mode==="walk")si(i,e,t,i.toward(e),.6),e.t<=0&&wi(i,e)<8&&(ze(e,"warn",.7*i.hurry),i.emit("warn",{id:e.id,type:e.type}));else if(e.mode==="warn"){if(e.face+=t*(4+14*(1-e.t/e.span)),e.t<=0){let s=wr(i.hero.z-e.z,i.hero.x-e.x)+(i.random()-.5);n.dx=on(s),n.dz=Ht(s),n.a=s,n.tick=0,ze(e,"act",2.5)}}else if(e.mode==="act"){e.face+=t*18;let s=e.k.speed*Kh(i,e)*t;i.wallAt(e.x+n.dx*s,e.z,e.r)&&(n.dx=-n.dx),i.wallAt(e.x,e.z+n.dz*s,e.r)&&(n.dz=-n.dz),e.x+=n.dx*s,e.z+=n.dz*s,$i(i,e),(n.tick-=t)<=0&&(n.tick=.24,n.a+=.62,i.ball(e.x+on(n.a)*.6,e.z+Ht(n.a)*.6,n.a,5.2,.24,2.6)),e.t<=0&&i.dizzy(e,2)}else e.t<=0&&ze(e,"walk",.5)},horse(i,e){let t=i.toys.find(r=>r.id===e.owner);if(!t){e.hp=0;return}let n=t.mind.turn+e.seat*Rn/4,s=2.35;e.x=t.x+on(n)*s,e.z=t.z+Ht(n)*s,e.face=n+Math.PI/2,e.y=.18+.18*Ht(e.wind*5+e.seat),e.mode!=="walk"&&ze(e,"walk",0)},clatter(i,e,t){e.t-=t;let n=e.mind,s=e.hp<e.k.hp*.5,r=(s?.82:1)*i.hurry;if(n.step===void 0&&(n.step=0),ec(i,e,s?1:0),e.mode==="walk"){if(si(i,e,t,i.toward(e)),e.t>0)return;let o=["drum","march","call","down"][n.step++%4];n.what=o,n.beat=e.face+.5,n.n=o==="drum"?s?4:3:o==="march"?s?3:2:1,o==="down"?(e.open=!0,ze(e,"open",s?3.2:3.8),i.emit("open",{id:e.id})):(ze(e,"warn",(o==="march"?1:.8)*r),i.emit("warn",{id:e.id,type:e.type,what:o}))}else if(e.mode==="warn"){if(n.what==="march"?ii(i,e,t,e.t>.3?2.4:0):ii(i,e,t,.6),e.t>0)return;if(n.what==="drum")i.shock(e.x,e.z,9,6,.34,{gaps:3,gap:.42,a:n.beat}),n.beat+=.9,i.emit("drum",{id:e.id}),--n.n>0?ze(e,"warn",Ff):ze(e,"rest",1);else if(n.what==="march")ze(e,"act",1.5),i.emit("charge",{id:e.id,x:e.x,z:e.z,boss:!0});else{let o=Yn(s?4:3,7-i.toys.length);for(let a=0;a<o;a++)i.spawn("scuttle");i.emit("call",{id:e.id}),ze(e,"rest",.7)}}else if(e.mode==="act"){e.x+=on(e.face)*11*t,e.z+=Ht(e.face)*11*t,$i(i,e);let o=i.wallAt(e.x+on(e.face)*.3,e.z+Ht(e.face)*.3,e.r);(o||e.t<=0)&&(o&&i.emit("crash",{id:e.id,x:e.x,z:e.z,boss:!0}),--n.n>0?ze(e,"warn",.9*r):ze(e,"rest",1.1))}else e.t<=0&&(e.open&&(e.open=!1,i.emit("rewound",{id:e.id})),ze(e,"walk",s?.8:1.3))},merry(i,e,t){e.t-=t;let n=e.mind,s=e.hp<e.k.hp*.5,r=i.hurry;if(n.turn===void 0&&(n.turn=0,n.step=0,n.saddle=!0),ec(i,e,s?1:0),n.turn+=t*(e.mode==="act"?1.5:e.open?0:.8),n.saddle){n.saddle=!1;for(let a=0;a<4;a++){let c=i.spawn("horse",e.x,e.z,{owner:e.id,seat:a});ze(c,"walk",0)}}if(!i.toys.some(a=>a.owner===e.id&&a.hp>0)&&!e.open){e.open=!0,ze(e,"open",s?4:4.6),i.emit("open",{id:e.id});return}if(e.mode==="walk"){if(si(i,e,t,i.toward(e),.8),e.t>0)return;n.what=n.step++%2?"parade":"spray",ze(e,"warn",.9*r),i.emit("warn",{id:e.id,type:e.type,what:n.what})}else if(e.mode==="warn")ii(i,e,t),e.t<=0&&(n.tick=0,n.a=e.face,n.way=n.step%4<2?1:-1,ze(e,"act",n.what==="spray"?3.4:3));else if(e.mode==="act"){if(n.what==="spray"){if(e.face+=t*2*n.way,(n.tick-=t)<=0){n.tick=.2,n.a+=.3*n.way;let a=s?3:2;for(let c=0;c<a;c++)i.ball(e.x+on(n.a+c*Rn/a)*1.4,e.z+Ht(n.a+c*Rn/a)*1.4,n.a+c*Rn/a,5,.28,4)}}else si(i,e,t,i.toward(e),1.55),$i(i,e,.05);e.t<=0&&ze(e,"rest",1.1)}else e.t<=0&&(e.open&&(e.open=!1,n.saddle=!0,i.emit("rewound",{id:e.id})),ze(e,"walk",1))},overwind(i,e,t){e.t-=t;let n=e.mind,s=i.hurry,r=e.hp>e.k.hp*.66?0:e.hp>e.k.hp*.33?1:2;if(n.step===void 0&&(n.step=0),ec(i,e,r),e.mode==="walk"){if(si(i,e,t,i.toward(e)),e.t>0)return;let o=["hands","hop","down","gears","call","hop","down"][n.step++%7];if(n.what=o,n.n=o==="hop"?2+r:1,o==="down"){e.open=!0,ze(e,"open",3.8),i.emit("open",{id:e.id});return}if(o==="hands"){let a=r?3:2;n.hands=Array.from({length:a},(c,l)=>({x:e.x,z:e.z,a:e.face+Math.PI/a+l*Rn/a,len:6.6})),n.way=n.step%2?1:-1}ze(e,"warn",(o==="hands"?1.1:o==="hop"?.7:.85)*s),i.emit("warn",{id:e.id,type:e.type,what:o}),o==="hop"&&jh(i,e)}else if(e.mode==="warn"){if(n.what!=="hands"&&ii(i,e,t,1.5),e.t>0)return;if(n.what==="hands")ze(e,"act",r===2?6:5);else if(n.what==="hop")ze(e,"act",.7),n.fx=e.x,n.fz=e.z,i.emit("hop",{id:e.id,x:e.x,z:e.z,boss:!0});else if(n.what==="gears"){let o=6+r*2;for(let a=0;a<o;a++)i.ball(e.x+on(e.face+a*Rn/o)*1.7,e.z+Ht(e.face+a*Rn/o)*1.7,e.face+a*Rn/o,5.4,.42,4.5,2);i.emit("spit",{id:e.id,x:e.x,z:e.z,boss:!0}),ze(e,"rest",1.3)}else{let o=Yn(3,6-i.toys.length);for(let a=0;a<o;a++)i.spawn(["scuttle","hopper","pepper"][(n.step+a)%3]);i.emit("call",{id:e.id}),ze(e,"rest",.8)}}else if(e.mode==="act"){if(n.what==="hands"){let a=e.span-e.t,c=r?on(Yn(Math.PI,Qh(0,a-2.2)*2.4)):1,l=Yn(1,a*2)*Yn(1,e.t*2)*(.72+.12*r)*n.way*c;for(let h of n.hands)h.x=e.x,h.z=e.z,i.sweep(h,l*t,.28,!1);e.t<=0&&(n.hands=null,ze(e,"rest",.8));return}let o=Yn(1,1-e.t/e.span);e.x=n.fx+(n.x-n.fx)*o,e.z=n.fz+(n.z-n.fz)*o,e.y=Ht(o*Math.PI)*3,e.t<=0&&(e.y=0,i.shock(e.x,e.z,3.4,7.5,.34),$i(i,e,.2),i.emit("crash",{id:e.id,x:e.x,z:e.z,boss:!0}),--n.n>0?(jh(i,e),ze(e,"warn",.6*s)):ze(e,"rest",1))}else e.t<=0&&(e.open&&(e.open=!1,i.emit("rewound",{id:e.id})),ze(e,"walk",.9))}};function jh(i,e){let t=e.mind,n=wi(i,e),s=Yn(1,7.5/n),r={x:e.x+(i.hero.x-e.x)*s,z:e.z+(i.hero.z-e.z)*s};i.settle(r,e.r),t.x=r.x,t.z=r.z}var Ji=1/60,Zi=.48,Cs=.36,zf=1.15,ji=1.9,Of=9,Bf=1.25,tu=2.3,nu=1.3,ri=Math.PI*2,Vf=70,Gf=90,{hypot:dt,atan2:Mi,sin:Cn,cos:In,min:Ot,max:It,abs:$n,round:iu}=Math,Ro=(i,e,t)=>{let n=((e-i+Math.PI)%ri+ri)%ri-Math.PI;return i+It(-t,Ot(t,n))},Hf=i=>()=>{i=i+1831565813|0;let e=Math.imul(i^i>>>15,1|i);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296},Co=class{constructor({mode:e="mission",mission:t=0,hero:n="pattern",seed:s=1,place:r=0}={}){this.mode=e,this.mission=t,this.random=Hf(s),this.def=qn(n),this.parts={},this.events=[],this.time=0,this.clock=0,this.ids=0,this.state="play",this.stats={hits:0,keys:0,pops:0,darts:0,best:0,close:0},this.streak=0,this.streakTime=0,this.input={x:0,z:0,aim:null,fire:!1,roll:!1,special:!1},this.hero={x:0,z:0,px:0,pz:0,vx:0,vz:0,face:-Math.PI/2,pface:-Math.PI/2,hp:this.def.hearts,safe:0,roll:0,rollX:0,rollZ:0,rest:0,mag:this.def.mag,reload:0,idle:0,cool:0,shots:0,power:0,act:0,actTick:0,wish:0},this.pity=0;let o=zt[t];this.goal=e==="mission"?o.goal:e,this.wave=0,this.queue=[],this.rest=1,this.load(e==="mission"?Ct[o.place].maps[t%3]:Ct[r].maps[0],e==="mission"?o.place:r),this.goal==="pads"&&(this.pad=0,this.charge=0)}emit(e,t={}){this.events.push({kind:e,...t}),this.events.length>300&&this.events.shift()}load(e,t){this.map=Rs(e),this.place=t,this.toys=[],this.darts=[],this.floor=[],this.balls=[],this.shocks=[],this.hearts=[],this.roller=null,this.way=null,this.wayAt=0;let n=this.hero;[n.x,n.z]=this.map.start,n.px=n.x,n.pz=n.z,n.vx=n.vz=0,this.hand=this.map.hand?{x:this.map.hand[0],z:this.map.hand[1],a:-Math.PI/2,len:5.6}:null,this.rooms=(this.rooms||0)+1,this.emit("room",{name:e,place:t})}has(e){return this.parts[e]||0}get maxHearts(){return this.def.hearts+this.has("heart")}get magMax(){return iu(this.def.mag*(1+.4*this.has("pocket")))}get rate(){return this.def.rate*(1+.15*this.has("spring"))}get reach(){return Bf+.9*this.has("magnet")}get rollRest(){return .7/(1+.35*this.has("roll"))}get keyHit(){return Zh+.35*this.has("key")}get acting(){return this.hero.act>0}get untouchable(){let e=this.hero;return e.safe>0||e.roll>0||e.act>0&&(this.def.id==="pattern"||this.def.id==="zip")}get hurry(){return this.mode==="rush"?It(.5,1-.024*this.wave):this.mode==="demo"?1:1-.035*this.mission}get wound(){return this.mode==="rush"?Ot(2.6,1+.06*It(0,this.wave-5)):1}tile(e,t){let{W:n,H:s,tiles:r}=this.map,o=Math.floor(e+n/2),a=Math.floor(t+s/2);return o<0||a<0||o>=n||a>=s?null:r[a*n+o]}solid(e,t,n){let s=this.tile(e,t);return!s||(n?s.solid&&s.solid!=="low":!!s.solid)}settle(e,t){let{W:n,H:s,tiles:r}=this.map,o=n/2-t,a=s/2-t,c=!1;$n(e.x)>o&&(e.x=It(-o,Ot(o,e.x)),c=!0),$n(e.z)>a&&(e.z=It(-a,Ot(a,e.z)),c=!0);let l=Math.floor(e.x-t+n/2),h=Math.floor(e.x+t+n/2),u=Math.floor(e.z-t+s/2),d=Math.floor(e.z+t+s/2);for(let f=0;f<2;f++)for(let g=It(0,u);g<=Ot(s-1,d);g++)for(let x=It(0,l);x<=Ot(n-1,h);x++){if(!r[g*n+x].solid)continue;let m=x-n/2+.5,p=g-s/2+.5,v=It(m-.5,Ot(m+.5,e.x)),_=It(p-.5,Ot(p+.5,e.z)),y=e.x-v,T=e.z-_,A=dt(y,T);A>=t||(c=!0,A>1e-6?(e.x=v+y/A*t,e.z=_+T/A*t):(y=e.x-m,T=e.z-p,$n(y)>$n(T)?e.x=m+(y<0?-1:1)*(.5+t):e.z=p+(T<0?-1:1)*(.5+t)))}return c}clear(e,t,n,s,r=!0){let o=Math.ceil(dt(n-e,s-t)/.3);for(let a=1;a<o;a++)if(this.solid(e+(n-e)*a/o,t+(s-t)*a/o,r))return!1;return!0}paths(){let{W:e,H:t,tiles:n}=this.map,s=new Int16Array(e*t).fill(-1),r=this.hero,o=[It(0,Ot(t-1,Math.floor(r.z+t/2)))*e+It(0,Ot(e-1,Math.floor(r.x+e/2)))];s[o[0]]=0;for(let a=0;a<o.length;a++){let c=o[a],l=c%e,h=(c-l)/e;for(let[u,d]of[[1,0],[-1,0],[0,1],[0,-1]]){let f=l+u,g=h+d,x=g*e+f;f<0||g<0||f>=e||g>=t||s[x]>=0||n[x].solid||(s[x]=s[c]+1,o.push(x))}}return s}toward(e){let t=this.hero,n=dt(t.x-e.x,t.z-e.z)||1;if(this.clear(e.x,e.z,t.x,t.z,!1))return[(t.x-e.x)/n,(t.z-e.z)/n];let{W:s,H:r}=this.map,o=Math.floor(e.x+s/2),a=Math.floor(e.z+r/2),c=this.way,l=null,h=c[a*s+o]<0?999:c[a*s+o];for(let d=-1;d<2;d++)for(let f=-1;f<2;f++){let g=o+f,x=a+d;if(g<0||x<0||g>=s||x>=r)continue;let m=c[x*s+g];m<0||m>=h||f&&d&&(c[a*s+g]<0||c[x*s+o]<0)||(h=m,l=[g-s/2+.5-e.x,x-r/2+.5-e.z])}if(!l)return[(t.x-e.x)/n,(t.z-e.z)/n];let u=dt(...l)||1;return[l[0]/u,l[1]/u]}underfoot(e){return this.tile(e.x,e.z)||{belt:null,paint:!1}}spawn(e,t,n,s={}){let r=Gt[e],o=this.hero;if(t===void 0)for(let c=0;c<60;c++){t=(this.random()-.5)*(this.map.W-3),n=(this.random()-.5)*(this.map.H-3);let l=[[0,0],[r.r,0],[-r.r,0],[0,r.r],[0,-r.r]].every(([u,d])=>!this.solid(t+u,n+d)),h=dt(t-o.x,n-o.z);if(l&&h>5-c*.04&&this.toys.every(u=>dt(u.x-t,u.z-n)>1.2))break}let a={id:++this.ids,type:e,k:r,x:t,z:n,px:t,pz:n,y:0,py:0,kx:0,kz:0,r:r.r,hp:r.hp,face:Mi(o.z-n,o.x-t),pface:0,mode:"drop",t:r.boss?1.4:.8,span:r.boss?1.4:.8,mind:{},dizzy:0,open:!1,flash:0,phase:this.random()*ri,wind:0,...s};return a.pface=a.face,this.toys.push(a),this.emit(r.boss?"boss":"drop",{id:a.id,type:e,x:t,z:n}),a}strike(e,t,n,s,{gold:r=!1,burst:o=!1,sure:a=!1}={}){if(e.hp<=0||e.mode==="drop"||e.y>.9)return"miss";let c=n*In(e.face)+s*Cn(e.face),l=e.open||e.dizzy>0,h=a||l||c>.42;if(e.k.armour&&!l&&!a&&!o&&c<.1)return this.emit("clang",{id:e.id,x:e.x-n*e.r,z:e.z-s*e.r,boss:!!e.k.boss}),e.flash=.05,"clang";let u=e.k.armour&&!l&&o&&c<.1,d=h&&!u,f=t*(d?this.keyHit:1)*(u?.4:1);e.hp-=f,e.flash=.11;let g=(e.k.boss?.25:2.4)*Ot(1.6,.5+t*.4)/(e.r*2);return e.kx+=n*g,e.kz+=s*g,d&&this.charge_(1.2),this.emit(d?"key":"hit",{id:e.id,x:e.x-n*e.r*.7,z:e.z-s*e.r*.7,gold:r,hurt:f,boss:!!e.k.boss}),e.hp<=0&&(d&&e.type!=="horse"&&this.stats.keys++,this.pop(e,n,s,d)),d?"key":"hit"}charge_(e){let t=this.hero;t.act>0||t.power>=100||(t.power=Ot(100,t.power+e*(1+.35*this.has("power"))),t.power>=100&&this.emit("ready"))}pop(e,t=0,n=0,s=!1){e.hp=0,e.mode="gone",this.stats.pops++,this.pity++,this.streak=this.streakTime>0?this.streak+1:1,this.streakTime=1.6,this.stats.best=It(this.stats.best,this.streak),this.charge_(e.k.boss?30:5+e.k.cost),this.emit("pop",{id:e.id,type:e.type,x:e.x,z:e.z,dx:t,dz:n,key:s,streak:this.streak,boss:!!e.k.boss});let r=this.hero,o=r.hp<=2;if(!e.k.boss&&r.hp<this.maxHearts&&this.hearts.length<2&&this.pity>(o?8:14)*(this.mode==="rush"?1+this.wave*.25:1)&&(this.pity=0,this.hearts.push({x:e.x,z:e.z,t:12}),this.emit("heart",{x:e.x,z:e.z})),e.k.boss){for(let a of this.toys)a!==e&&a.hp>0&&this.pop(a);this.balls=[],this.shocks=[]}}ouch(e,t,n=0,s=this.who){let r=this.hero;if(this.state!=="play")return!1;if(this.untouchable)return r.roll>0&&r.dodged!==(n||1)&&(r.dodged=n||1,this.stats.close++,this.charge_(9),this.emit("close",{x:r.x,z:r.z})),!1;r.hp--,r.safe=zf,this.stats.hits++,this.streak=0;let o=dt(r.x-e,r.z-t)||1;return r.vx=(r.x-e)/o*9,r.vz=(r.z-t)/o*9,this.hurtBy=s,this.emit("ouch",{x:r.x,z:r.z,hp:r.hp,by:s}),r.hp<=0&&this.mode!=="demo"?(this.state="down",this.emit("down",{x:r.x,z:r.z})):r.hp<=0&&(r.hp=this.maxHearts),!0}target(e=this.def.range+1,t=null,n=.25){let s=this.hero,r=null,o=1e9;for(let a of this.toys){if(a.hp<=0||a.mode==="drop")continue;let c=a.x-s.x,l=a.z-s.z,h=dt(c,l)-a.r;if(h>e)continue;let u=h;if(t!==null){let d=$n(Ro(0,Mi(l,c)-t,9));if(d>n+a.r/(h+1)*.6)continue;u=d*8+h*.2}else a.type==="horse"&&(u+=.6);u<o&&this.clear(s.x,s.z,a.x,a.z)&&(o=u,r=a)}return r}aimAt(e){let t=this.hero,n=dt(e.x-t.x,e.z-t.z),s=n/this.def.pace*.8/Ji;return Mi(e.z+(e.z-e.pz)*s-t.z,e.x+(e.x-e.px)*s-t.x)}shoot(e,{gold:t=!1,damage:n=this.def.damage,pierce:s=this.def.pierce||t,free:r=!1,small:o=!1,from:a=.62}={}){let c=this.hero,l=this.def,h=e+(this.random()-.5)*2*l.spread;this.darts.length>=Gf&&this.darts.shift(),this.darts.push({x:c.x+In(h)*a,z:c.z+Cn(h)*a,px:c.x+In(h)*.3,pz:c.z+Cn(h)*.3,dx:In(h),dz:Cn(h),pace:l.pace*(t?1.12:1),left:l.range,gold:t,damage:n,pierce:s,free:r,small:o,bounce:this.has("bounce"),met:null,burst:l.burst||0})}fire(e){let t=this.hero,n=this.def,s=t.act>0&&n.id==="zip",r=t.act>0&&n.id==="wren",o=n.id==="pattern"&&t.shots%6===5;t.cool=1/(this.rate*(r?1.35:1)),t.shots++,t.idle=0,s||t.mag--,this.stats.darts++,this.shoot(e,o?{gold:o,damage:n.damage*3}:{});for(let a of this.has("split")?[-1,1]:[])this.shoot(e+a*.24,{damage:n.damage*.16*this.has("split"),free:!0,small:!0});this.emit("shot",{x:t.x+In(e)*.9,z:t.z+Cn(e)*.9,a:e,gold:o,n:t.shots}),t.mag<=0&&!s&&this.refill()}refill(){let e=this.hero;e.reload>0||e.mag>=this.magMax||(e.reload=this.def.reload,this.emit("reload"))}special(){let e=this.hero;if(!(e.power<100||e.act>0)&&(e.power=0,e.actTick=0,e.act={pattern:1.7,zip:4.5,mallow:.5,wren:4.5}[this.def.id],e.span=e.act,this.emit("special",{hero:this.def.id,x:e.x,z:e.z}),this.def.id==="mallow")){let t=this.target(20),n=this.input.aim?Mi(this.input.aim[1],this.input.aim[0]):t?this.aimAt(t):e.face;e.face=n,this.roller={x:e.x+In(n),z:e.z+Cn(n),px:e.x,pz:e.z,dx:In(n),dz:Cn(n),t:4.6,r:1.05,turn:0,met:new Map}}}act(e){let t=this.hero,n=this.def.id;if(t.act-=e,t.actTick-=e,n==="pattern"&&t.actTick<=0){t.actTick+=.2;let s=iu((t.span-t.act)/.2);for(let r=0;r<12;r++)this.shoot(r*ri/12+s*ri/24,{gold:!0,damage:1.5,free:!0});this.emit("volley",{x:t.x,z:t.z,n:s})}if(n==="zip"){for(let s of this.toys)if(s.hp>0&&s.mode!=="drop"&&dt(s.x-t.x,s.z-t.z)<s.r+.9&&!(s.rammed>this.clock)){s.rammed=this.clock+.35;let r=dt(s.x-t.x,s.z-t.z)||1,o=(s.x-t.x)/r,a=(s.z-t.z)/r;this.strike(s,1.6,o,a,{burst:!0}),s.k.boss||(s.kx+=o*7,s.kz+=a*7)}}t.act<=0&&(t.act=0,this.emit("spent"))}moveHero(e){let t=this.hero,n=this.input,s=this.def,r=dt(n.x,n.z),o=r>1?1/r:1,a=n.x*o,c=n.z*o,l=this.underfoot(t);if(t.px=t.x,t.pz=t.z,t.pface=t.face,t.safe=It(0,t.safe-e),t.rest=It(0,t.rest-e),t.cool=It(0,t.cool-e),n.roll&&(n.roll=!1,t.wish=.16),(t.wish=It(0,t.wish-e))>0&&t.rest<=0&&t.roll<=0){t.wish=0;let f=r>.2?Mi(c,a):t.face+Math.PI;t.roll=Cs,t.rollX=In(f),t.rollZ=Cn(f),t.rest=Cs+this.rollRest,t.dodged=0,this.emit("roll",{x:t.x,z:t.z,a:f})}n.special&&(n.special=!1,this.special()),t.act>0&&this.act(e);let h=s.speed*(1+.1*this.has("feet"));if(l.paint&&t.roll<=0&&(h*=.55),t.act>0&&(h*=s.id==="zip"?1.6:s.id==="pattern"?.75:1),t.roll>0)t.roll=It(0,t.roll-e),t.vx=t.rollX*13.5,t.vz=t.rollZ*13.5,t.roll===0&&(t.vx=t.rollX*h,t.vz=t.rollZ*h);else{let f=Ot(1,e*(l.paint?9:16));t.vx+=(a*h-t.vx)*f,t.vz+=(c*h-t.vz)*f}t.x+=t.vx*e,t.z+=t.vz*e,l.belt&&t.roll<=0&&(t.x+=l.belt[0]*tu*e,t.z+=l.belt[1]*tu*e),this.settle(t,Zi);let u=null;if(n.aim){u=Mi(n.aim[1],n.aim[0]);let f=n.exact?null:this.target(s.range+2,u,.23);f&&(u=this.aimAt(f))}else if(n.fire){let f=this.target();u=f?this.aimAt(f):null}let d=n.fire&&t.roll<=0&&!(t.act>0&&s.id==="pattern");u!==null&&(n.fire||n.aim)?t.face=Ro(t.face,u,e*26):r>.15&&(t.face=Ro(t.face,Mi(c,a),e*12)),t.idle+=e,t.reload>0?(t.reload-=e,t.reload<=0&&(t.reload=0,t.mag=this.magMax,this.emit("loaded"))):t.idle>1.2&&t.mag<this.magMax&&this.refill(),d&&t.cool<=0&&t.mag>0&&(t.reload=0,u!==null&&(t.face=u),this.fire(t.face))}rest_(e,t=.3){if(e.free)return;let n={x:e.x-e.dx*t,z:e.z-e.dz*t,a:this.random()*ri,born:this.clock,gold:e.gold};this.settle(n,.2),this.floor.push(n),this.floor.length>Vf&&this.floor.shift()}moveDarts(e){let t=[],n=this.hero.act>0&&this.def.id==="wren";for(let s of this.darts){s.px=s.x,s.pz=s.z;let r=s.pace*e,o=Math.ceil(r/.3),a=!0;for(let c=0;c<o&&a;c++){s.x+=s.dx*r/o,s.z+=s.dz*r/o,s.left-=r/o;for(let l of this.toys){if(l.hp<=0||l.mode==="drop"||l.y>.9||dt(l.x-s.x,l.z-s.z)>l.r+(s.burst?.3:.12)||s.met?.has(l.id))continue;if(s.burst){this.burst(s),a=!1;break}let h=this.strike(l,s.damage,s.dx,s.dz,{gold:s.gold,sure:n});if((s.met??(s.met=new Set)).add(l.id),!s.pierce||h==="clang"){a=!1,this.rest_(s,.5);break}}if(!a)break;if(this.solid(s.x,s.z,!0)){if(s.bounce>0){let l=s.x-s.dx*r/o,h=s.z-s.dz*r/o;this.solid(s.x,h,!0)&&(s.dx=-s.dx),this.solid(l,s.z,!0)&&(s.dz=-s.dz),s.x=l,s.z=h,s.bounce--,s.left=It(s.left,this.def.range*.6),s.met=null,this.emit("bounce",{x:l,z:h});continue}s.burst?this.burst(s):(this.emit("wall",{x:s.x,z:s.z}),this.rest_(s,.45)),a=!1;break}s.left<=0&&(s.burst?this.burst(s):this.rest_(s,0),a=!1)}a&&t.push(s)}this.darts=t}burst(e){this.emit("burst",{x:e.x,z:e.z,r:e.burst,small:e.small});let t=this.hero.act>0&&this.def.id==="wren";for(let n of this.toys){let s=n.x-e.x,r=n.z-e.z,o=dt(s,r)-n.r;if(n.hp<=0||o>e.burst)continue;let a=dt(s,r),c=a>.25?[s/a,r/a]:[e.dx,e.dz];this.strike(n,e.damage*(o>e.burst*.6?.6:1),...c,{burst:!0,sure:t})}this.rest_(e,.3)}moveRoller(e){let t=this.roller;if(!t)return;t.px=t.x,t.pz=t.z,t.t-=e;let n=10.5*e;this.wallAt(t.x+t.dx*n,t.z,t.r)&&(t.dx=-t.dx,this.emit("bonk",{x:t.x,z:t.z})),this.wallAt(t.x,t.z+t.dz*n,t.r)&&(t.dz=-t.dz,this.emit("bonk",{x:t.x,z:t.z})),t.x+=t.dx*n,t.z+=t.dz*n,this.settle(t,t.r*.8);for(let s of this.toys)s.hp>0&&s.mode!=="drop"&&dt(s.x-t.x,s.z-t.z)<s.r+t.r&&!(t.met.get(s.id)>this.clock)&&(t.met.set(s.id,this.clock+.45),this.strike(s,4,t.dx,t.dz,{burst:!0}));this.balls=this.balls.filter(s=>dt(s.x-t.x,s.z-t.z)>t.r+s.r),t.t<=0&&(this.emit("burst",{x:t.x,z:t.z,r:2}),this.roller=null)}wallAt(e,t,n){let{W:s,H:r}=this.map;return $n(e)>s/2-n||$n(t)>r/2-n||this.solid(e,t)||[0,1,2,3,4,5,6,7].some(o=>this.solid(e+In(o*ri/8)*n*.8,t+Cn(o*ri/8)*n*.8))}ball(e,t,n,s=6.4,r=.26,o=3.4,a=0){this.balls.length>110||this.balls.push({id:++this.ids,by:this.who,x:e,z:t,px:e,pz:t,dx:In(n),dz:Cn(n),pace:s,r,life:o,bounce:a})}shock(e,t,n,s=7,r=.34,o={}){this.shocks.push({id:++this.ids,by:this.who,x:e,z:t,d:.3,pd:.3,size:n,pace:s,wide:r,gaps:0,gap:0,a:0,...o}),this.emit("shock",{x:e,z:t,size:n})}inGap(e,t,n){return e.gaps>0&&$n(Ro(0,(Mi(n-e.z,t-e.x)-e.a)*e.gaps,9))<e.gap*e.gaps}moveDanger(e){let t=this.hero,n=[];for(let s of this.balls){if(s.px=s.x,s.pz=s.z,s.life-=e,s.x+=s.dx*s.pace*e,s.z+=s.dz*s.pace*e,this.solid(s.x,s.z,!0))if(s.bounce-- >0){let r=s.px,o=s.pz;this.solid(s.x,o,!0)&&(s.dx=-s.dx),this.solid(r,s.z,!0)&&(s.dz=-s.dz),s.x=r,s.z=o}else{this.emit("fizz",{x:s.x,z:s.z});continue}if(!(s.life<=0)){if(dt(s.x-t.x,s.z-t.z)<s.r+Zi*.78){if(this.ouch(s.x-s.dx,s.z-s.dz,s.id,s.by)){this.emit("fizz",{x:s.x,z:s.z});continue}if(t.act>0)continue}n.push(s)}}this.state==="play"&&(this.balls=n);for(let s of this.shocks){s.pd=s.d,s.d+=s.pace*e;let r=dt(t.x-s.x,t.z-s.z);$n(r-s.d)<s.wide+.1&&s.d<s.size&&!this.inGap(s,t.x,t.z)&&this.ouch(s.x,s.z,s.id,s.by)}this.shocks=this.shocks.filter(s=>s.d<s.size);for(let s of this.hearts){s.t-=e;let r=dt(s.x-t.x,s.z-t.z);r<this.reach+.4&&t.hp<this.maxHearts&&(s.x+=(t.x-s.x)*Ot(1,e*9),s.z+=(t.z-s.z)*Ot(1,e*9),r<.7&&(s.t=0,t.hp++,this.emit("healed",{x:t.x,z:t.z})))}this.hearts=this.hearts.filter(s=>s.t>0),this.hand&&(this.who="hand",this.sweep(this.hand,e*.72))}sweep(e,t,n=.3,s=!0){e.pa=e.a,e.a+=t;let r=In(e.a),o=Cn(e.a),a=(l,h)=>{let u=l.x-e.x,d=l.z-e.z,f=u*r+d*o,g=$n(u*o-d*r);return f>.5&&f<e.len&&g<n+h},c=this.hero;if(a(c,Zi*.7)&&this.ouch(c.x+o*Math.sign(t),c.z-r*Math.sign(t),"hand"),s){for(let l of this.toys)if(l.hp>0&&l.mode!=="drop"&&!l.k.boss&&l.y<.5&&a(l,l.r*.7)&&!(l.swept>this.clock)){l.swept=this.clock+1;let h=Math.sign(t);this.strike(l,2,-o*h,r*h,{burst:!0,sure:!0}),l.kx-=o*h*6,l.kz+=r*h*6}}}moveToys(e){--this.wayAt<=0&&(this.way=this.paths(),this.wayAt=12);let t=this.hero.act>0&&this.def.id==="wren"?.32:1,n=this.wound,s=this.toys.filter(r=>r.hp>0);for(let r of s){let o=e*t*n;if(r.px=r.x,r.pz=r.z,r.py=r.y,r.pface=r.face,r.flash=It(0,r.flash-e),r.wind+=o,r.mode==="drop"){r.t-=o,r.t<=0&&(r.mode="walk",r.t=.3+this.random()*.5,this.emit("land",{id:r.id,x:r.x,z:r.z,boss:!!r.k.boss}));continue}r.dizzy>0?(r.dizzy-=o,r.dizzy<=0&&(r.dizzy=0,r.mode="walk",r.t=.5,this.emit("rewound",{id:r.id}))):(this.who=r.type,eu[r.type](this,r,o));let a=this.underfoot(r);a.belt&&r.y<.1&&!r.k.boss&&(r.x+=a.belt[0]*nu*o,r.z+=a.belt[1]*nu*o),r.mode==="walk"&&(r.look=(r.look||0)-e)<=0&&(dt(r.x-r.wasX,r.z-r.wasZ)<.2&&!this.clear(r.x,r.z,this.hero.x,this.hero.z,!1)&&(r.slip=1),r.look=1,r.wasX=r.x,r.wasZ=r.z),r.slip>0&&(r.slip-=e),r.x+=r.kx*e,r.z+=r.kz*e;let c=Math.exp(-e*9);r.kx*=c,r.kz*=c}for(let r=0;r<s.length;r++)for(let o=r+1;o<s.length;o++){let a=s[r],c=s[o],l=c.x-a.x,h=c.z-a.z,u=dt(l,h)||.01,d=a.r+c.r;if(u>=d||a.slip>0||c.slip>0||a.y>.4||c.y>.4||a.type==="horse"||c.type==="horse")continue;let f=(d-u)/2/u,g=a.k.boss?0:c.k.boss?2:1,x=2-g;a.x-=l*f*g,a.z-=h*f*g,c.x+=l*f*x,c.z+=h*f*x}for(let r of s){let o=r.type==="horse"?!1:this.settle(r,r.k.boss?1:Ot(r.r,.48));r.walled=o;let a=this.hero,c=a.x-r.x,l=a.z-r.z,h=dt(c,l)||.01;if(r.y<.5&&r.hp>0&&r.mode!=="drop"&&h<r.r+Zi*.9&&a.roll<=0){let u=(r.r+Zi*.9-h)/h*(r.k.boss?1:.6);a.x+=c*u,a.z+=l*u,this.settle(a,Zi)}}this.toys=this.toys.filter(r=>r.hp>0)}dizzy(e,t){e.dizzy=t,e.mode="dizzy",this.emit("dizzy",{id:e.id,x:e.x,z:e.z})}pickUp(){let e=this.hero,t=this.reach,n=[];for(let s of this.floor){let r=dt(s.x-e.x,s.z-e.z);this.clock-s.born>.35&&r<t?(e.mag<this.magMax&&e.mag++,this.charge_(.9),this.emit("pick",{x:s.x,z:s.z})):n.push(s)}n.length!==this.floor.length&&(this.floor=n)}alive(){return this.toys.length+this.queue.length}plan(e){let t=Object.entries(e).flatMap(([n,s])=>Array(s).fill(n));for(let n=t.length-1;n>0;n--){let s=Math.floor(this.random()*(n+1));[t[n],t[s]]=[t[s],t[n]]}return t}release(e){this.queue.length&&this.toys.length<e&&(this.drip=(this.drip||0)-Ji)<=0&&(this.drip=.28,this.spawn(this.queue.shift()))}rushWave(e){if(e%_n===0)return this.boss=this.spawn(Ct[this.place].boss,0,-3),Array(Math.floor(e/_n)*2-2).fill(0).map((r,o)=>["scuttle","pepper","hopper"][o%3]);let t=3+e*1.7+e*e*.16,n=["scuttle",...e>1?["pepper"]:[],...e>2?["hopper"]:[],...e>3?["bumper"]:[],...e>5?["twirl"]:[]],s=[];for(;t>=1;){let r=n[Math.floor(this.random()*n.length)],o=Gt[r].cost;o>t||r!=="scuttle"&&s.filter(a=>a===r).length>=2+e*.35?(s.push("scuttle"),t--):(s.push(r),t-=o)}return s}steer(e){if(this.goal==="demo"){this.alive()<3&&this.spawn(["scuttle","scuttle","pepper","hopper"][Math.floor(this.random()*4)]);return}if(this.rest>0){if(this.rest-=e,this.rest>0)return;this.next();return}if(this.goal==="pads")return this.pads(e);if(this.release(this.mode==="rush"?Ot(30,6+this.wave*1.1):9),!this.alive()){if(this.goal==="boss"||this.goal==="clear"&&this.wave>=zt[this.mission].waves.length)return this.win();if(this.emit("cleared",{wave:this.wave}),this.mode==="rush"&&(this.offers=this.deal(),this.hero.safe=1,this.offers.length)){this.state="pick",this.emit("pick-part",{offers:this.offers});return}this.rest=1.3}}next(){this.wave++;let e=zt[this.mission];if(this.goal==="boss"){this.boss=this.spawn(e.boss,0,-3),this.emit("wave",{wave:1,of:1});return}if(this.goal==="pads"){this.emit("pad",{n:0});return}if(this.mode==="rush"&&this.wave>1&&this.wave%_n===1){let t=(this.place+1)%Ct.length;this.load(Ct[t].maps[Math.floor(this.wave/_n/3)%2],t)}this.mode==="rush"&&this.wave%_n===0&&this.load(Ct[this.place].maps[2],this.place),this.queue=this.mode==="rush"?this.rushWave(this.wave):this.plan(e.waves[this.wave-1]),this.size=this.alive(),this.emit("wave",{wave:this.wave,of:this.mode==="rush"?0:e.waves.length})}deal(){let e=_r.filter(n=>this.has(n.id)<vr),t=[];for(;t.length<3&&e.length;)t.push(e.splice(Math.floor(this.random()*e.length),1)[0].id);return t}choose(e){if(this.state!=="pick"||!this.offers.includes(e))return!1;this.parts[e]=this.has(e)+1;let t=this.hero;return e==="heart"&&(t.hp=this.maxHearts),t.mag=this.magMax,t.reload=0,this.offers=null,this.state="play",this.rest=.9,this.emit("part",{id:e,n:this.parts[e]}),!0}pads(e){let t=this.hero,[n,s]=this.map.pads[this.pad],r=dt(t.x-n,t.z-s)<ji;if(this.padOn=r,r&&(this.charge+=e/Of,this.charge>=1)){if(this.charge=0,this.pad++,this.emit("powered",{x:n,z:s,n:this.pad}),this.charge_(20),this.pad>=this.map.pads.length){for(let c of this.toys)c.hp>0&&this.pop(c);return this.toys=[],this.queue=[],this.balls=[],this.win()}this.emit("pad",{n:this.pad})}let o=zt[this.mission].mix,a=3+this.pad*2;this.toys.length<a&&(this.drip=(this.drip??0)-e)<=0&&(this.drip=1.5-.25*this.pad,this.bag?.length||(this.bag=this.plan(o)),this.spawn(this.bag.pop()))}win(){this.state==="play"&&(this.state="won",this.balls=[],this.shocks=[],this.emit("won",{...this.stats}))}step(){let e=Ji;if(this.state!=="pick")if(this.clock+=e,this.state==="play")this.time+=e,this.streakTime-=e,this.streakTime<=0&&(this.streak=0),this.moveHero(e),this.pickUp(),this.moveDarts(e),this.moveRoller(e),this.moveToys(e),this.state==="play"&&this.moveDanger(e),this.state==="play"&&this.steer(e);else{let t=this.hero;t.px=t.x,t.pz=t.z,t.pface=t.face;for(let n of this.toys)n.px=n.x,n.pz=n.z,n.py=n.y,n.pface=n.face;for(let n of[...this.darts,...this.balls])n.px=n.x,n.pz=n.z;this.moveDarts(e)}}};var Tu=0,kc=1,Eu=2;var Uc=1,ba=2,Qn=3,fi=0,tn=1,wn=2,gi=0,is=1,Qr=2,Nc=3,Fc=4,_a=5,Jn=100,Au=101,Ru=102,Cu=103,Iu=104,Pu=200,va=201,Lu=202,Du=203,Jo=204,Ws=205,ku=206,Uu=207,Nu=208,Fu=209,zu=210,Ou=211,Bu=212,Vu=213,Gu=214,wa=0,Ma=1,Sa=2,ss=3,Ta=4,Ea=5,Aa=6,Ra=7,zc=0,Hu=1,Wu=2,Mn=0,Xu=1,qu=2,Yu=3,cs=4,$u=5,Zu=6,Ju=7;var Oc=300,hs=301,us=302,Ca=303,Ia=304,Kr=306,Xs=1e3,Pi=1001,jo=1002,ln=1003,ju=1004;var eo=1005;var Un=1006,Pa=1007;var Fi=1008;var Fn=1009,Bc=1010,Vc=1011,Ks=1012,La=1013,zi=1014,zn=1015,Oi=1016,Da=1017,ka=1018,er=1020,Gc=35902,to=35899,Hc=1021,no=1022,Sn=1023,qs=1026,tr=1027,Ua=1028,Na=1029,Wc=1030,Fa=1031;var za=1033,io=33776,so=33777,ro=33778,oo=33779,Oa=35840,Ba=35841,Va=35842,Ga=35843,Ha=36196,Wa=37492,Xa=37496,qa=37808,Ya=37809,$a=37810,Za=37811,Ja=37812,ja=37813,Qa=37814,Ka=37815,el=37816,tl=37817,nl=37818,il=37819,sl=37820,rl=37821,ol=36492,al=36494,ll=36495,cl=36283,hl=36284,ul=36285,dl=36286;var Ir=2300,Qo=2301,Zo=2302,Ec=2400,Ac=2401,Rc=2402;var Qu=3200,Ku=3201;var Xc=0,ed=1,xi="",qt="srgb",rs="srgb-linear",Pr="linear",st="srgb";var ns=7680;var Cc=519,td=512,nd=513,id=514,qc=515,sd=516,rd=517,od=518,ad=519,Ic=35044,nr=35048;var Yc="300 es",kn=2e3,Lr=2001;var pi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},Wt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var nc=Math.PI/180,Ko=180/Math.PI;function ao(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Wt[i&255]+Wt[i>>8&255]+Wt[i>>16&255]+Wt[i>>24&255]+"-"+Wt[e&255]+Wt[e>>8&255]+"-"+Wt[e>>16&15|64]+Wt[e>>24&255]+"-"+Wt[t&63|128]+Wt[t>>8&255]+"-"+Wt[t>>16&255]+Wt[t>>24&255]+Wt[n&255]+Wt[n>>8&255]+Wt[n>>16&255]+Wt[n>>24&255]).toLowerCase()}function qe(i,e,t){return Math.max(e,Math.min(t,i))}function Wf(i,e){return(i%e+e)%e}function ic(i,e,t){return(1-t)*i+t*e}function Mr(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function an(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Ge=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Bt=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],d=r[o+0],f=r[o+1],g=r[o+2],x=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=d,e[t+1]=f,e[t+2]=g,e[t+3]=x;return}if(u!==x||c!==d||l!==f||h!==g){let m=1-a,p=c*d+l*f+h*g+u*x,v=p>=0?1:-1,_=1-p*p;if(_>Number.EPSILON){let T=Math.sqrt(_),A=Math.atan2(T,p*v);m=Math.sin(m*A)/T,a=Math.sin(a*A)/T}let y=a*v;if(c=c*m+d*y,l=l*m+f*y,h=h*m+g*y,u=u*m+x*y,m===1-a){let T=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=T,l*=T,h*=T,u*=T}}e[t]=c,e[t+1]=l,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],d=r[o+1],f=r[o+2],g=r[o+3];return e[t]=a*g+h*u+c*f-l*d,e[t+1]=c*g+h*d+l*u-a*f,e[t+2]=l*g+h*f+a*d-c*u,e[t+3]=h*g-a*u-c*d-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),d=c(n/2),f=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=d*h*u+l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u-d*f*g;break;case"YXZ":this._x=d*h*u+l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u+d*f*g;break;case"ZXY":this._x=d*h*u-l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u-d*f*g;break;case"ZYX":this._x=d*h*u-l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u+d*f*g;break;case"YZX":this._x=d*h*u+l*f*g,this._y=l*f*u+d*h*g,this._z=l*h*g-d*f*u,this._w=l*h*u-d*f*g;break;case"XZY":this._x=d*h*u-l*f*g,this._y=l*f*u-d*h*g,this._z=l*h*g+d*f*u,this._w=l*h*u+d*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],h=t[6],u=t[10],d=n+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(h-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+h)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(qe(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,h=t._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let f=1-t;return this._w=f*o+t*this._w,this._x=f*n+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-t)*h)/l,d=Math.sin(t*h)/l;return this._w=o*u+this._w*d,this._x=n*u+this._x*d,this._y=s*u+this._y*d,this._z=r*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(su.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(su.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this.z=qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this.z=qe(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return sc.copy(this).projectOnVector(e),this.sub(sc)}reflect(e){return this.sub(sc.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(qe(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},sc=new O,su=new Bt,Oe=class i{constructor(e,t,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],d=n[2],f=n[5],g=n[8],x=s[0],m=s[3],p=s[6],v=s[1],_=s[4],y=s[7],T=s[2],A=s[5],C=s[8];return r[0]=o*x+a*v+c*T,r[3]=o*m+a*_+c*A,r[6]=o*p+a*y+c*C,r[1]=l*x+h*v+u*T,r[4]=l*m+h*_+u*A,r[7]=l*p+h*y+u*C,r[2]=d*x+f*v+g*T,r[5]=d*m+f*_+g*A,r[8]=d*p+f*y+g*C,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8];return t*o*h-t*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=h*o-a*l,d=a*c-h*r,f=l*r-o*c,g=t*u+n*d+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return e[0]=u*x,e[1]=(s*l-h*n)*x,e[2]=(a*n-s*o)*x,e[3]=d*x,e[4]=(h*t-s*c)*x,e[5]=(s*r-a*t)*x,e[6]=f*x,e[7]=(n*c-l*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(rc.makeScale(e,t)),this}rotate(e){return this.premultiply(rc.makeRotation(-e)),this}translate(e,t){return this.premultiply(rc.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},rc=new Oe;function $c(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Dr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function ld(){let i=Dr("canvas");return i.style.display="block",i}var ru={};function Ys(i){i in ru||(ru[i]=!0,console.warn(i))}function cd(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var ou=new Oe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),au=new Oe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Xf(){let i={enabled:!0,workingColorSpace:rs,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===st&&(s.r=di(s.r),s.g=di(s.g),s.b=di(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===st&&(s.r=Hs(s.r),s.g=Hs(s.g),s.b=Hs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===xi?Pr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Ys("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Ys("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[rs]:{primaries:e,whitePoint:n,transfer:Pr,toXYZ:ou,fromXYZ:au,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:qt},outputColorSpaceConfig:{drawingBufferColorSpace:qt}},[qt]:{primaries:e,whitePoint:n,transfer:st,toXYZ:ou,fromXYZ:au,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:qt}}}),i}var je=Xf();function di(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Hs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Is,ea=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Is===void 0&&(Is=Dr("canvas")),Is.width=e.width,Is.height=e.height;let s=Is.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Is}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Dr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=di(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(di(t[n]/255)*255):t[n]=di(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},qf=0,$s=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:qf++}),this.uuid=ao(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(oc(s[o].image)):r.push(oc(s[o]))}else r=oc(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function oc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ea.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Yf=0,ac=new O,en=class i extends pi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Pi,s=Pi,r=Un,o=Fi,a=Sn,c=Fn,l=i.DEFAULT_ANISOTROPY,h=xi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Yf++}),this.uuid=ao(),this.name="",this.source=new $s(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Ge(0,0),this.repeat=new Ge(1,1),this.center=new Ge(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Oe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(ac).x}get height(){return this.source.getSize(ac).y}get depth(){return this.source.getSize(ac).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Oc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Xs:e.x=e.x-Math.floor(e.x);break;case Pi:e.x=e.x<0?0:1;break;case jo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Xs:e.y=e.y-Math.floor(e.y);break;case Pi:e.y=e.y<0?0:1;break;case jo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};en.DEFAULT_IMAGE=null;en.DEFAULT_MAPPING=Oc;en.DEFAULT_ANISOTROPY=1;var ht=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],h=c[4],u=c[8],d=c[1],f=c[5],g=c[9],x=c[2],m=c[6],p=c[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(g+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let _=(l+1)/2,y=(f+1)/2,T=(p+1)/2,A=(h+d)/4,C=(u+x)/4,D=(g+m)/4;return _>y&&_>T?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=A/n,r=C/n):y>T?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=A/s,r=D/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=C/r,s=D/r),this.set(n,s,r,t),this}let v=Math.sqrt((m-g)*(m-g)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(v)<.001&&(v=1),this.x=(m-g)/v,this.y=(u-x)/v,this.z=(d-h)/v,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this.z=qe(this.z,e.z,t.z),this.w=qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this.z=qe(this.z,e,t),this.w=qe(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(qe(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ta=class extends pi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Un,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new ht(0,0,e,t),this.scissorTest=!1,this.viewport=new ht(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new en(s);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:Un,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new $s(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},pn=class extends ta{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},kr=class extends en{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=Pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var na=class extends en{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=ln,this.minFilter=ln,this.wrapR=Pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var jn=class{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Pn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Pn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Pn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Pn):Pn.fromBufferAttribute(r,o),Pn.applyMatrix4(e.matrixWorld),this.expandByPoint(Pn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Io.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Io.copy(n.boundingBox)),Io.applyMatrix4(e.matrixWorld),this.union(Io)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Pn),Pn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Sr),Po.subVectors(this.max,Sr),Ps.subVectors(e.a,Sr),Ls.subVectors(e.b,Sr),Ds.subVectors(e.c,Sr),Si.subVectors(Ls,Ps),Ti.subVectors(Ds,Ls),Qi.subVectors(Ps,Ds);let t=[0,-Si.z,Si.y,0,-Ti.z,Ti.y,0,-Qi.z,Qi.y,Si.z,0,-Si.x,Ti.z,0,-Ti.x,Qi.z,0,-Qi.x,-Si.y,Si.x,0,-Ti.y,Ti.x,0,-Qi.y,Qi.x,0];return!lc(t,Ps,Ls,Ds,Po)||(t=[1,0,0,0,1,0,0,0,1],!lc(t,Ps,Ls,Ds,Po))?!1:(Lo.crossVectors(Si,Ti),t=[Lo.x,Lo.y,Lo.z],lc(t,Ps,Ls,Ds,Po))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Pn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Pn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(oi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),oi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),oi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),oi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),oi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),oi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),oi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),oi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(oi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},oi=[new O,new O,new O,new O,new O,new O,new O,new O],Pn=new O,Io=new jn,Ps=new O,Ls=new O,Ds=new O,Si=new O,Ti=new O,Qi=new O,Sr=new O,Po=new O,Lo=new O,Ki=new O;function lc(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Ki.fromArray(i,r);let a=s.x*Math.abs(Ki.x)+s.y*Math.abs(Ki.y)+s.z*Math.abs(Ki.z),c=e.dot(Ki),l=t.dot(Ki),h=n.dot(Ki);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var $f=new jn,Tr=new O,cc=new O,Li=class{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):$f.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Tr.subVectors(e,this.center);let t=Tr.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Tr,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(cc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Tr.copy(e.center).add(cc)),this.expandByPoint(Tr.copy(e.center).sub(cc))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ai=new O,hc=new O,Do=new O,Ei=new O,uc=new O,ko=new O,dc=new O,ia=class{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ai)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ai.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ai.copy(this.origin).addScaledVector(this.direction,t),ai.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){hc.copy(e).add(t).multiplyScalar(.5),Do.copy(t).sub(e).normalize(),Ei.copy(this.origin).sub(hc);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Do),a=Ei.dot(this.direction),c=-Ei.dot(Do),l=Ei.lengthSq(),h=Math.abs(1-o*o),u,d,f,g;if(h>0)if(u=o*c-a,d=o*a-c,g=r*h,u>=0)if(d>=-g)if(d<=g){let x=1/h;u*=x,d*=x,f=u*(u+o*d+2*a)+d*(o*u+d+2*c)+l}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;else d<=-g?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l):d<=g?(u=0,d=Math.min(Math.max(-r,-c),r),f=d*(d+2*c)+l):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-c),r),f=-u*u+d*(d+2*c)+l);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(hc).addScaledVector(Do,d),f}intersectSphere(e,t){ai.subVectors(e.center,this.origin);let n=ai.dot(this.direction),s=ai.dot(ai)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return l>=0?(n=(e.min.x-d.x)*l,s=(e.max.x-d.x)*l):(n=(e.max.x-d.x)*l,s=(e.min.x-d.x)*l),h>=0?(r=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-d.z)*u,c=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,c=(e.min.z-d.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,ai)!==null}intersectTriangle(e,t,n,s,r){uc.subVectors(t,e),ko.subVectors(n,e),dc.crossVectors(uc,ko);let o=this.direction.dot(dc),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Ei.subVectors(this.origin,e);let c=a*this.direction.dot(ko.crossVectors(Ei,ko));if(c<0)return null;let l=a*this.direction.dot(uc.cross(Ei));if(l<0||c+l>o)return null;let h=-a*Ei.dot(dc);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ye=class i{constructor(e,t,n,s,r,o,a,c,l,h,u,d,f,g,x,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,h,u,d,f,g,x,m)}set(e,t,n,s,r,o,a,c,l,h,u,d,f,g,x,m){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=g,p[11]=x,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/ks.setFromMatrixColumn(e,0).length(),r=1/ks.setFromMatrixColumn(e,1).length(),o=1/ks.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=o*h,f=o*u,g=a*h,x=a*u;t[0]=c*h,t[4]=-c*u,t[8]=l,t[1]=f+g*l,t[5]=d-x*l,t[9]=-a*c,t[2]=x-d*l,t[6]=g+f*l,t[10]=o*c}else if(e.order==="YXZ"){let d=c*h,f=c*u,g=l*h,x=l*u;t[0]=d+x*a,t[4]=g*a-f,t[8]=o*l,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-g,t[6]=x+d*a,t[10]=o*c}else if(e.order==="ZXY"){let d=c*h,f=c*u,g=l*h,x=l*u;t[0]=d-x*a,t[4]=-o*u,t[8]=g+f*a,t[1]=f+g*a,t[5]=o*h,t[9]=x-d*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let d=o*h,f=o*u,g=a*h,x=a*u;t[0]=c*h,t[4]=g*l-f,t[8]=d*l+x,t[1]=c*u,t[5]=x*l+d,t[9]=f*l-g,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let d=o*c,f=o*l,g=a*c,x=a*l;t[0]=c*h,t[4]=x-d*u,t[8]=g*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-l*h,t[6]=f*u+g,t[10]=d-x*u}else if(e.order==="XZY"){let d=o*c,f=o*l,g=a*c,x=a*l;t[0]=c*h,t[4]=-u,t[8]=l*h,t[1]=d*u+x,t[5]=o*h,t[9]=f*u-g,t[2]=g*u-f,t[6]=a*h,t[10]=x*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Zf,e,Jf)}lookAt(e,t,n){let s=this.elements;return dn.subVectors(e,t),dn.lengthSq()===0&&(dn.z=1),dn.normalize(),Ai.crossVectors(n,dn),Ai.lengthSq()===0&&(Math.abs(n.z)===1?dn.x+=1e-4:dn.z+=1e-4,dn.normalize(),Ai.crossVectors(n,dn)),Ai.normalize(),Uo.crossVectors(dn,Ai),s[0]=Ai.x,s[4]=Uo.x,s[8]=dn.x,s[1]=Ai.y,s[5]=Uo.y,s[9]=dn.y,s[2]=Ai.z,s[6]=Uo.z,s[10]=dn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],d=n[9],f=n[13],g=n[2],x=n[6],m=n[10],p=n[14],v=n[3],_=n[7],y=n[11],T=n[15],A=s[0],C=s[4],D=s[8],M=s[12],w=s[1],L=s[5],N=s[9],V=s[13],U=s[2],G=s[6],Y=s[10],re=s[14],q=s[3],ce=s[7],ue=s[11],_e=s[15];return r[0]=o*A+a*w+c*U+l*q,r[4]=o*C+a*L+c*G+l*ce,r[8]=o*D+a*N+c*Y+l*ue,r[12]=o*M+a*V+c*re+l*_e,r[1]=h*A+u*w+d*U+f*q,r[5]=h*C+u*L+d*G+f*ce,r[9]=h*D+u*N+d*Y+f*ue,r[13]=h*M+u*V+d*re+f*_e,r[2]=g*A+x*w+m*U+p*q,r[6]=g*C+x*L+m*G+p*ce,r[10]=g*D+x*N+m*Y+p*ue,r[14]=g*M+x*V+m*re+p*_e,r[3]=v*A+_*w+y*U+T*q,r[7]=v*C+_*L+y*G+T*ce,r[11]=v*D+_*N+y*Y+T*ue,r[15]=v*M+_*V+y*re+T*_e,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],h=e[2],u=e[6],d=e[10],f=e[14],g=e[3],x=e[7],m=e[11],p=e[15];return g*(+r*c*u-s*l*u-r*a*d+n*l*d+s*a*f-n*c*f)+x*(+t*c*f-t*l*d+r*o*d-s*o*f+s*l*h-r*c*h)+m*(+t*l*u-t*a*f-r*o*u+n*o*f+r*a*h-n*l*h)+p*(-s*a*h-t*c*u+t*a*d+s*o*u-n*o*d+n*c*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],h=e[8],u=e[9],d=e[10],f=e[11],g=e[12],x=e[13],m=e[14],p=e[15],v=u*m*l-x*d*l+x*c*f-a*m*f-u*c*p+a*d*p,_=g*d*l-h*m*l-g*c*f+o*m*f+h*c*p-o*d*p,y=h*x*l-g*u*l+g*a*f-o*x*f-h*a*p+o*u*p,T=g*u*c-h*x*c-g*a*d+o*x*d+h*a*m-o*u*m,A=t*v+n*_+s*y+r*T;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/A;return e[0]=v*C,e[1]=(x*d*r-u*m*r-x*s*f+n*m*f+u*s*p-n*d*p)*C,e[2]=(a*m*r-x*c*r+x*s*l-n*m*l-a*s*p+n*c*p)*C,e[3]=(u*c*r-a*d*r-u*s*l+n*d*l+a*s*f-n*c*f)*C,e[4]=_*C,e[5]=(h*m*r-g*d*r+g*s*f-t*m*f-h*s*p+t*d*p)*C,e[6]=(g*c*r-o*m*r-g*s*l+t*m*l+o*s*p-t*c*p)*C,e[7]=(o*d*r-h*c*r+h*s*l-t*d*l-o*s*f+t*c*f)*C,e[8]=y*C,e[9]=(g*u*r-h*x*r-g*n*f+t*x*f+h*n*p-t*u*p)*C,e[10]=(o*x*r-g*a*r+g*n*l-t*x*l-o*n*p+t*a*p)*C,e[11]=(h*a*r-o*u*r-h*n*l+t*u*l+o*n*f-t*a*f)*C,e[12]=T*C,e[13]=(h*x*s-g*u*s+g*n*d-t*x*d-h*n*m+t*u*m)*C,e[14]=(g*a*s-o*x*s-g*n*c+t*x*c+o*n*m-t*a*m)*C,e[15]=(o*u*s-h*a*s+h*n*c-t*u*c-o*n*d+t*a*d)*C,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,h=o+o,u=a+a,d=r*l,f=r*h,g=r*u,x=o*h,m=o*u,p=a*u,v=c*l,_=c*h,y=c*u,T=n.x,A=n.y,C=n.z;return s[0]=(1-(x+p))*T,s[1]=(f+y)*T,s[2]=(g-_)*T,s[3]=0,s[4]=(f-y)*A,s[5]=(1-(d+p))*A,s[6]=(m+v)*A,s[7]=0,s[8]=(g+_)*C,s[9]=(m-v)*C,s[10]=(1-(d+x))*C,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=ks.set(s[0],s[1],s[2]).length(),o=ks.set(s[4],s[5],s[6]).length(),a=ks.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Ln.copy(this);let l=1/r,h=1/o,u=1/a;return Ln.elements[0]*=l,Ln.elements[1]*=l,Ln.elements[2]*=l,Ln.elements[4]*=h,Ln.elements[5]*=h,Ln.elements[6]*=h,Ln.elements[8]*=u,Ln.elements[9]*=u,Ln.elements[10]*=u,t.setFromRotationMatrix(Ln),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=kn,c=!1){let l=this.elements,h=2*r/(t-e),u=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s),g,x;if(c)g=r/(o-r),x=o*r/(o-r);else if(a===kn)g=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===Lr)g=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=u,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=g,l[14]=x,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=kn,c=!1){let l=this.elements,h=2/(t-e),u=2/(n-s),d=-(t+e)/(t-e),f=-(n+s)/(n-s),g,x;if(c)g=1/(o-r),x=o/(o-r);else if(a===kn)g=-2/(o-r),x=-(o+r)/(o-r);else if(a===Lr)g=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=h,l[4]=0,l[8]=0,l[12]=d,l[1]=0,l[5]=u,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=g,l[14]=x,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ks=new O,Ln=new Ye,Zf=new O(0,0,0),Jf=new O(1,1,1),Ai=new O,Uo=new O,dn=new O,lu=new Ye,cu=new Bt,At=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(qe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,l),this._z=0);break;case"YXZ":this._x=Math.asin(-qe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(qe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-qe(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(qe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return lu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(lu,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return cu.setFromEuler(this),this.setFromQuaternion(cu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};At.DEFAULT_ORDER="XYZ";var Ur=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},jf=0,hu=new O,Us=new Bt,li=new Ye,No=new O,Er=new O,Qf=new O,Kf=new Bt,uu=new O(1,0,0),du=new O(0,1,0),fu=new O(0,0,1),pu={type:"added"},ep={type:"removed"},Ns={type:"childadded",child:null},fc={type:"childremoved",child:null},$t=class i extends pi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:jf++}),this.uuid=ao(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new O,t=new At,n=new Bt,s=new O(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ye},normalMatrix:{value:new Oe}}),this.matrix=new Ye,this.matrixWorld=new Ye,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ur,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Us.setFromAxisAngle(e,t),this.quaternion.multiply(Us),this}rotateOnWorldAxis(e,t){return Us.setFromAxisAngle(e,t),this.quaternion.premultiply(Us),this}rotateX(e){return this.rotateOnAxis(uu,e)}rotateY(e){return this.rotateOnAxis(du,e)}rotateZ(e){return this.rotateOnAxis(fu,e)}translateOnAxis(e,t){return hu.copy(e).applyQuaternion(this.quaternion),this.position.add(hu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(uu,e)}translateY(e){return this.translateOnAxis(du,e)}translateZ(e){return this.translateOnAxis(fu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(li.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?No.copy(e):No.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Er.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?li.lookAt(Er,No,this.up):li.lookAt(No,Er,this.up),this.quaternion.setFromRotationMatrix(li),s&&(li.extractRotation(s.matrixWorld),Us.setFromRotationMatrix(li),this.quaternion.premultiply(Us.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(pu),Ns.child=e,this.dispatchEvent(Ns),Ns.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ep),fc.child=e,this.dispatchEvent(fc),fc.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),li.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),li.multiply(e.parent.matrixWorld)),e.applyMatrix4(li),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(pu),Ns.child=e,this.dispatchEvent(Ns),Ns.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Er,e,Qf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Er,Kf,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(e.shapes,u)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),h=o(e.images),u=o(e.shapes),d=o(e.skeletons),f=o(e.animations),g=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};$t.DEFAULT_UP=new O(0,1,0);$t.DEFAULT_MATRIX_AUTO_UPDATE=!0;$t.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Dn=new O,ci=new O,pc=new O,hi=new O,Fs=new O,zs=new O,mu=new O,mc=new O,gc=new O,xc=new O,yc=new ht,bc=new ht,_c=new ht,Ii=class i{constructor(e=new O,t=new O,n=new O){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Dn.subVectors(e,t),s.cross(Dn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Dn.subVectors(s,t),ci.subVectors(n,t),pc.subVectors(e,t);let o=Dn.dot(Dn),a=Dn.dot(ci),c=Dn.dot(pc),l=ci.dot(ci),h=ci.dot(pc),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(l*c-a*h)*d,g=(o*h-a*c)*d;return r.set(1-f-g,g,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,hi)===null?!1:hi.x>=0&&hi.y>=0&&hi.x+hi.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,hi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,hi.x),c.addScaledVector(o,hi.y),c.addScaledVector(a,hi.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return yc.setScalar(0),bc.setScalar(0),_c.setScalar(0),yc.fromBufferAttribute(e,t),bc.fromBufferAttribute(e,n),_c.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(yc,r.x),o.addScaledVector(bc,r.y),o.addScaledVector(_c,r.z),o}static isFrontFacing(e,t,n,s){return Dn.subVectors(n,t),ci.subVectors(e,t),Dn.cross(ci).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Dn.subVectors(this.c,this.b),ci.subVectors(this.a,this.b),Dn.cross(ci).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Fs.subVectors(s,n),zs.subVectors(r,n),mc.subVectors(e,n);let c=Fs.dot(mc),l=zs.dot(mc);if(c<=0&&l<=0)return t.copy(n);gc.subVectors(e,s);let h=Fs.dot(gc),u=zs.dot(gc);if(h>=0&&u<=h)return t.copy(s);let d=c*u-h*l;if(d<=0&&c>=0&&h<=0)return o=c/(c-h),t.copy(n).addScaledVector(Fs,o);xc.subVectors(e,r);let f=Fs.dot(xc),g=zs.dot(xc);if(g>=0&&f<=g)return t.copy(r);let x=f*l-c*g;if(x<=0&&l>=0&&g<=0)return a=l/(l-g),t.copy(n).addScaledVector(zs,a);let m=h*g-f*u;if(m<=0&&u-h>=0&&f-g>=0)return mu.subVectors(r,s),a=(u-h)/(u-h+(f-g)),t.copy(s).addScaledVector(mu,a);let p=1/(m+x+d);return o=x*p,a=d*p,t.copy(n).addScaledVector(Fs,o).addScaledVector(zs,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},hd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ri={h:0,s:0,l:0},Fo={h:0,s:0,l:0};function vc(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var De=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=qt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,je.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=je.workingColorSpace){return this.r=e,this.g=t,this.b=n,je.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=je.workingColorSpace){if(e=Wf(e,1),t=qe(t,0,1),n=qe(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=vc(o,r,e+1/3),this.g=vc(o,r,e),this.b=vc(o,r,e-1/3)}return je.colorSpaceToWorking(this,s),this}setStyle(e,t=qt){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=qt){let n=hd[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=di(e.r),this.g=di(e.g),this.b=di(e.b),this}copyLinearToSRGB(e){return this.r=Hs(e.r),this.g=Hs(e.g),this.b=Hs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=qt){return je.workingToColorSpace(Xt.copy(this),e),Math.round(qe(Xt.r*255,0,255))*65536+Math.round(qe(Xt.g*255,0,255))*256+Math.round(qe(Xt.b*255,0,255))}getHexString(e=qt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=je.workingColorSpace){je.workingToColorSpace(Xt.copy(this),t);let n=Xt.r,s=Xt.g,r=Xt.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return e.h=c,e.s=l,e.l=h,e}getRGB(e,t=je.workingColorSpace){return je.workingToColorSpace(Xt.copy(this),t),e.r=Xt.r,e.g=Xt.g,e.b=Xt.b,e}getStyle(e=qt){je.workingToColorSpace(Xt.copy(this),e);let t=Xt.r,n=Xt.g,s=Xt.b;return e!==qt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Ri),this.setHSL(Ri.h+e,Ri.s+t,Ri.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Ri),e.getHSL(Fo);let n=ic(Ri.h,Fo.h,t),s=ic(Ri.s,Fo.s,t),r=ic(Ri.l,Fo.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Xt=new De;De.NAMES=hd;var tp=0,Di=class extends pi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:tp++}),this.uuid=ao(),this.name="",this.type="Material",this.blending=is,this.side=fi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Jo,this.blendDst=Ws,this.blendEquation=Jn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new De(0,0,0),this.blendAlpha=0,this.depthFunc=ss,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Cc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ns,this.stencilZFail=ns,this.stencilZPass=ns,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==is&&(n.blending=this.blending),this.side!==fi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Jo&&(n.blendSrc=this.blendSrc),this.blendDst!==Ws&&(n.blendDst=this.blendDst),this.blendEquation!==Jn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ss&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Cc&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ns&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ns&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ns&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Nr=class extends Di{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new De(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new At,this.combine=zc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var Et=new O,zo=new Ge,np=0,Ut=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:np++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ic,this.updateRanges=[],this.gpuType=zn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)zo.fromBufferAttribute(this,t),zo.applyMatrix3(e),this.setXY(t,zo.x,zo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix3(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyMatrix4(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.applyNormalMatrix(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Et.fromBufferAttribute(this,t),Et.transformDirection(e),this.setXYZ(t,Et.x,Et.y,Et.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Mr(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=an(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Mr(t,this.array)),t}setX(e,t){return this.normalized&&(t=an(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Mr(t,this.array)),t}setY(e,t){return this.normalized&&(t=an(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Mr(t,this.array)),t}setZ(e,t){return this.normalized&&(t=an(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Mr(t,this.array)),t}setW(e,t){return this.normalized&&(t=an(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=an(t,this.array),n=an(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=an(t,this.array),n=an(n,this.array),s=an(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=an(t,this.array),n=an(n,this.array),s=an(s,this.array),r=an(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Ic&&(e.usage=this.usage),e}};var Fr=class extends Ut{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var zr=class extends Ut{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var ot=class extends Ut{constructor(e,t,n){super(new Float32Array(e),t,n)}},ip=0,vn=new Ye,wc=new $t,Os=new O,fn=new jn,Ar=new jn,kt=new O,Pt=class i extends pi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ip++}),this.uuid=ao(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new($c(e)?zr:Fr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Oe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return vn.makeRotationFromQuaternion(e),this.applyMatrix4(vn),this}rotateX(e){return vn.makeRotationX(e),this.applyMatrix4(vn),this}rotateY(e){return vn.makeRotationY(e),this.applyMatrix4(vn),this}rotateZ(e){return vn.makeRotationZ(e),this.applyMatrix4(vn),this}translate(e,t,n){return vn.makeTranslation(e,t,n),this.applyMatrix4(vn),this}scale(e,t,n){return vn.makeScale(e,t,n),this.applyMatrix4(vn),this}lookAt(e){return wc.lookAt(e),wc.updateMatrix(),this.applyMatrix4(wc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Os).negate(),this.translate(Os.x,Os.y,Os.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ot(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new jn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];fn.setFromBufferAttribute(r),this.morphTargetsRelative?(kt.addVectors(this.boundingBox.min,fn.min),this.boundingBox.expandByPoint(kt),kt.addVectors(this.boundingBox.max,fn.max),this.boundingBox.expandByPoint(kt)):(this.boundingBox.expandByPoint(fn.min),this.boundingBox.expandByPoint(fn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Li);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){let n=this.boundingSphere.center;if(fn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Ar.setFromBufferAttribute(a),this.morphTargetsRelative?(kt.addVectors(fn.min,Ar.min),fn.expandByPoint(kt),kt.addVectors(fn.max,Ar.max),fn.expandByPoint(kt)):(fn.expandByPoint(Ar.min),fn.expandByPoint(Ar.max))}fn.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)kt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(kt));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)kt.fromBufferAttribute(a,l),c&&(Os.fromBufferAttribute(e,l),kt.add(Os)),s=Math.max(s,n.distanceToSquared(kt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ut(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let D=0;D<n.count;D++)a[D]=new O,c[D]=new O;let l=new O,h=new O,u=new O,d=new Ge,f=new Ge,g=new Ge,x=new O,m=new O;function p(D,M,w){l.fromBufferAttribute(n,D),h.fromBufferAttribute(n,M),u.fromBufferAttribute(n,w),d.fromBufferAttribute(r,D),f.fromBufferAttribute(r,M),g.fromBufferAttribute(r,w),h.sub(l),u.sub(l),f.sub(d),g.sub(d);let L=1/(f.x*g.y-g.x*f.y);isFinite(L)&&(x.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(L),m.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(L),a[D].add(x),a[M].add(x),a[w].add(x),c[D].add(m),c[M].add(m),c[w].add(m))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let D=0,M=v.length;D<M;++D){let w=v[D],L=w.start,N=w.count;for(let V=L,U=L+N;V<U;V+=3)p(e.getX(V+0),e.getX(V+1),e.getX(V+2))}let _=new O,y=new O,T=new O,A=new O;function C(D){T.fromBufferAttribute(s,D),A.copy(T);let M=a[D];_.copy(M),_.sub(T.multiplyScalar(T.dot(M))).normalize(),y.crossVectors(A,M);let L=y.dot(c[D])<0?-1:1;o.setXYZW(D,_.x,_.y,_.z,L)}for(let D=0,M=v.length;D<M;++D){let w=v[D],L=w.start,N=w.count;for(let V=L,U=L+N;V<U;V+=3)C(e.getX(V+0)),C(e.getX(V+1)),C(e.getX(V+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ut(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new O,r=new O,o=new O,a=new O,c=new O,l=new O,h=new O,u=new O;if(e)for(let d=0,f=e.count;d<f;d+=3){let g=e.getX(d+0),x=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,m),a.add(h),c.add(h),l.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)kt.fromBufferAttribute(e,t),kt.normalize(),e.setXYZ(t,kt.x,kt.y,kt.z)}toNonIndexed(){function e(a,c){let l=a.array,h=a.itemSize,u=a.normalized,d=new l.constructor(c.length*h),f=0,g=0;for(let x=0,m=c.length;x<m;x++){a.isInterleavedBufferAttribute?f=c[x]*a.data.stride+a.offset:f=c[x]*h;for(let p=0;p<h;p++)d[g++]=l[f++]}return new Ut(d,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){let d=l[h],f=e(d,n);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,d=l.length;u<d;u++){let f=l[u];h.push(f.toJSON(e.data))}h.length>0&&(s[c]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(t))}let r=e.morphAttributes;for(let l in r){let h=[],u=r[l];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[l]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},gu=new Ye,es=new ia,Oo=new Li,xu=new O,Bo=new O,Vo=new O,Go=new O,Mc=new O,Ho=new O,yu=new O,Wo=new O,wt=class extends $t{constructor(e=new Pt,t=new Nr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Ho.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],u=r[c];h!==0&&(Mc.fromBufferAttribute(u,e),o?Ho.addScaledVector(Mc,h):Ho.addScaledVector(Mc.sub(t),h))}t.add(Ho)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Oo.copy(n.boundingSphere),Oo.applyMatrix4(r),es.copy(e.ray).recast(e.near),!(Oo.containsPoint(es.origin)===!1&&(es.intersectSphere(Oo,xu)===null||es.origin.distanceToSquared(xu)>(e.far-e.near)**2))&&(gu.copy(r).invert(),es.copy(e.ray).applyMatrix4(gu),!(n.boundingBox!==null&&es.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,es)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=d.length;g<x;g++){let m=d[g],p=o[m.materialIndex],v=Math.max(m.start,f.start),_=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let y=v,T=_;y<T;y+=3){let A=a.getX(y),C=a.getX(y+1),D=a.getX(y+2);s=Xo(this,p,e,n,l,h,u,A,C,D),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),x=Math.min(a.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){let v=a.getX(m),_=a.getX(m+1),y=a.getX(m+2);s=Xo(this,o,e,n,l,h,u,v,_,y),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,x=d.length;g<x;g++){let m=d[g],p=o[m.materialIndex],v=Math.max(m.start,f.start),_=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let y=v,T=_;y<T;y+=3){let A=y,C=y+1,D=y+2;s=Xo(this,p,e,n,l,h,u,A,C,D),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let g=Math.max(0,f.start),x=Math.min(c.count,f.start+f.count);for(let m=g,p=x;m<p;m+=3){let v=m,_=m+1,y=m+2;s=Xo(this,o,e,n,l,h,u,v,_,y),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function sp(i,e,t,n,s,r,o,a){let c;if(e.side===tn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===fi,a),c===null)return null;Wo.copy(a),Wo.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Wo);return l<t.near||l>t.far?null:{distance:l,point:Wo.clone(),object:i}}function Xo(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,Bo),i.getVertexPosition(c,Vo),i.getVertexPosition(l,Go);let h=sp(i,e,t,n,Bo,Vo,Go,yu);if(h){let u=new O;Ii.getBarycoord(yu,Bo,Vo,Go,u),s&&(h.uv=Ii.getInterpolatedAttribute(s,a,c,l,u,new Ge)),r&&(h.uv1=Ii.getInterpolatedAttribute(r,a,c,l,u,new Ge)),o&&(h.normal=Ii.getInterpolatedAttribute(o,a,c,l,u,new O),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:c,c:l,normal:new O,materialIndex:0};Ii.getNormal(Bo,Vo,Go,d.normal),h.face=d,h.barycoord=u}return h}var Zs=class i extends Pt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],u=[],d=0,f=0;g("z","y","x",-1,-1,n,t,e,o,r,0),g("z","y","x",1,-1,n,t,-e,o,r,1),g("x","z","y",1,1,e,n,t,s,o,2),g("x","z","y",1,-1,e,n,-t,s,o,3),g("x","y","z",1,-1,e,t,n,s,r,4),g("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new ot(l,3)),this.setAttribute("normal",new ot(h,3)),this.setAttribute("uv",new ot(u,2));function g(x,m,p,v,_,y,T,A,C,D,M){let w=y/C,L=T/D,N=y/2,V=T/2,U=A/2,G=C+1,Y=D+1,re=0,q=0,ce=new O;for(let ue=0;ue<Y;ue++){let _e=ue*L-V;for(let ke=0;ke<G;ke++){let nt=ke*w-N;ce[x]=nt*v,ce[m]=_e*_,ce[p]=U,l.push(ce.x,ce.y,ce.z),ce[x]=0,ce[m]=0,ce[p]=A>0?1:-1,h.push(ce.x,ce.y,ce.z),u.push(ke/C),u.push(1-ue/D),re+=1}}for(let ue=0;ue<D;ue++)for(let _e=0;_e<C;_e++){let ke=d+_e+G*ue,nt=d+_e+G*(ue+1),$e=d+(_e+1)+G*(ue+1),He=d+(_e+1)+G*ue;c.push(ke,nt,He),c.push(nt,$e,He),q+=6}a.addGroup(f,q,M),f+=q,d+=re}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function ds(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Jt(i){let e={};for(let t=0;t<i.length;t++){let n=ds(i[t]);for(let s in n)e[s]=n[s]}return e}function rp(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Zc(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:je.workingColorSpace}var ud={clone:ds,merge:Jt},op=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ap=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Zt=class extends Di{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=op,this.fragmentShader=ap,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ds(e.uniforms),this.uniformsGroups=rp(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Or=class extends $t{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ye,this.projectionMatrix=new Ye,this.projectionMatrixInverse=new Ye,this.coordinateSystem=kn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ci=new O,bu=new Ge,_u=new Ge,Yt=class extends Or{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ko*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(nc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ko*2*Math.atan(Math.tan(nc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ci.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ci.x,Ci.y).multiplyScalar(-e/Ci.z),Ci.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ci.x,Ci.y).multiplyScalar(-e/Ci.z)}getViewSize(e,t){return this.getViewBounds(e,bu,_u),t.subVectors(_u,bu)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(nc*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Bs=-90,Vs=1,sa=class extends $t{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Yt(Bs,Vs,e,t);s.layers=this.layers,this.add(s);let r=new Yt(Bs,Vs,e,t);r.layers=this.layers,this.add(r);let o=new Yt(Bs,Vs,e,t);o.layers=this.layers,this.add(o);let a=new Yt(Bs,Vs,e,t);a.layers=this.layers,this.add(a);let c=new Yt(Bs,Vs,e,t);c.layers=this.layers,this.add(c);let l=new Yt(Bs,Vs,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===kn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Lr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,c),e.setRenderTarget(n,4,s),e.render(t,l),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Br=class extends en{constructor(e=[],t=hs,n,s,r,o,a,c,l,h){super(e,t,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},ra=class extends pn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Br(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Zs(5,5,5),r=new Zt({name:"CubemapFromEquirect",uniforms:ds(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:tn,blending:gi});r.uniforms.tEquirect.value=t;let o=new wt(s,r),a=t.minFilter;return t.minFilter===Fi&&(t.minFilter=Un),new sa(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},ui=class extends $t{constructor(){super(),this.isGroup=!0,this.type="Group"}},lp={type:"move"},Js=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ui,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ui,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ui,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let x of e.hand.values()){let m=t.getJointPose(x,n),p=this._getHandJoint(l,x);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,g=.005;l.inputState.pinching&&d>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&d<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(lp)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ui;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}};var Vr=class i{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new De(e),this.near=t,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Gr=class extends $t{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new At,this.environmentIntensity=1,this.environmentRotation=new At,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var oa=class extends en{constructor(e=null,t=1,n=1,s,r,o,a,c,l=ln,h=ln,u,d){super(null,o,a,c,l,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var mi=class extends Ut{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Gs=new Ye,vu=new Ye,qo=[],wu=new jn,cp=new Ye,Rr=new wt,Cr=new Li,os=class extends wt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new mi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,cp)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new jn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Gs),wu.copy(e.boundingBox).applyMatrix4(Gs),this.boundingBox.union(wu)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Li),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Gs),Cr.copy(e.boundingSphere).applyMatrix4(Gs),this.boundingSphere.union(Cr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Rr.geometry=this.geometry,Rr.material=this.material,Rr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Cr.copy(this.boundingSphere),Cr.applyMatrix4(n),e.ray.intersectsSphere(Cr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Gs),vu.multiplyMatrices(n,Gs),Rr.matrixWorld=vu,Rr.raycast(e,qo);for(let o=0,a=qo.length;o<a;o++){let c=qo[o];c.instanceId=r,c.object=this,t.push(c)}qo.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new mi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new oa(new Float32Array(s*this.count),s,this.count,Ua,zn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Sc=new O,hp=new O,up=new Oe,Zn=class{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Sc.subVectors(n,t).cross(hp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(Sc),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||up.getNormalMatrix(e),s=this.coplanarPoint(Sc).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},ts=new Li,dp=new Ge(.5,.5),Yo=new O,js=class{constructor(e=new Zn,t=new Zn,n=new Zn,s=new Zn,r=new Zn,o=new Zn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=kn,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],c=r[2],l=r[3],h=r[4],u=r[5],d=r[6],f=r[7],g=r[8],x=r[9],m=r[10],p=r[11],v=r[12],_=r[13],y=r[14],T=r[15];if(s[0].setComponents(l-o,f-h,p-g,T-v).normalize(),s[1].setComponents(l+o,f+h,p+g,T+v).normalize(),s[2].setComponents(l+a,f+u,p+x,T+_).normalize(),s[3].setComponents(l-a,f-u,p-x,T-_).normalize(),n)s[4].setComponents(c,d,m,y).normalize(),s[5].setComponents(l-c,f-d,p-m,T-y).normalize();else if(s[4].setComponents(l-c,f-d,p-m,T-y).normalize(),t===kn)s[5].setComponents(l+c,f+d,p+m,T+y).normalize();else if(t===Lr)s[5].setComponents(c,d,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ts.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ts.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ts)}intersectsSprite(e){ts.center.set(0,0,0);let t=dp.distanceTo(e.center);return ts.radius=.7071067811865476+t,ts.applyMatrix4(e.matrixWorld),this.intersectsSphere(ts)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Yo.x=s.normal.x>0?e.max.x:e.min.x,Yo.y=s.normal.y>0?e.max.y:e.min.y,Yo.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Yo)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Qs=class extends en{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},Hr=class extends en{constructor(e,t,n=zi,s,r,o,a=ln,c=ln,l,h=qs,u=1){if(h!==qs&&h!==tr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new $s(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Wr=class extends en{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var Xr=class i extends Pt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],g=0,x=[],m=n/2,p=0;v(),o===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(h),this.setAttribute("position",new ot(u,3)),this.setAttribute("normal",new ot(d,3)),this.setAttribute("uv",new ot(f,2));function v(){let y=new O,T=new O,A=0,C=(t-e)/n;for(let D=0;D<=r;D++){let M=[],w=D/r,L=w*(t-e)+e;for(let N=0;N<=s;N++){let V=N/s,U=V*c+a,G=Math.sin(U),Y=Math.cos(U);T.x=L*G,T.y=-w*n+m,T.z=L*Y,u.push(T.x,T.y,T.z),y.set(G,C,Y).normalize(),d.push(y.x,y.y,y.z),f.push(V,1-w),M.push(g++)}x.push(M)}for(let D=0;D<s;D++)for(let M=0;M<r;M++){let w=x[M][D],L=x[M+1][D],N=x[M+1][D+1],V=x[M][D+1];(e>0||M!==0)&&(h.push(w,L,V),A+=3),(t>0||M!==r-1)&&(h.push(L,N,V),A+=3)}l.addGroup(p,A,0),p+=A}function _(y){let T=g,A=new Ge,C=new O,D=0,M=y===!0?e:t,w=y===!0?1:-1;for(let N=1;N<=s;N++)u.push(0,m*w,0),d.push(0,w,0),f.push(.5,.5),g++;let L=g;for(let N=0;N<=s;N++){let U=N/s*c+a,G=Math.cos(U),Y=Math.sin(U);C.x=M*Y,C.y=m*w,C.z=M*G,u.push(C.x,C.y,C.z),d.push(0,w,0),A.x=G*.5+.5,A.y=Y*.5*w+.5,f.push(A.x,A.y),g++}for(let N=0;N<s;N++){let V=T+N,U=L+N;y===!0?h.push(U,U+1,V):h.push(U+1,U,V),D+=3}l.addGroup(p,D,y===!0?1:2),p+=D}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var qr=class i extends Pt{constructor(e=[new Ge(0,-.5),new Ge(.5,0),new Ge(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=qe(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],h=1/t,u=new O,d=new Ge,f=new O,g=new O,x=new O,m=0,p=0;for(let v=0;v<=e.length-1;v++)switch(v){case 0:m=e[v+1].x-e[v].x,p=e[v+1].y-e[v].y,f.x=p*1,f.y=-m,f.z=p*0,x.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:c.push(x.x,x.y,x.z);break;default:m=e[v+1].x-e[v].x,p=e[v+1].y-e[v].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),c.push(f.x,f.y,f.z),x.copy(g)}for(let v=0;v<=t;v++){let _=n+v*h*s,y=Math.sin(_),T=Math.cos(_);for(let A=0;A<=e.length-1;A++){u.x=e[A].x*y,u.y=e[A].y,u.z=e[A].x*T,o.push(u.x,u.y,u.z),d.x=v/t,d.y=A/(e.length-1),a.push(d.x,d.y);let C=c[3*A+0]*y,D=c[3*A+1],M=c[3*A+0]*T;l.push(C,D,M)}}for(let v=0;v<t;v++)for(let _=0;_<e.length-1;_++){let y=_+v*e.length,T=y,A=y+e.length,C=y+e.length+1,D=y+1;r.push(T,A,D),r.push(C,D,A)}this.setIndex(r),this.setAttribute("position",new ot(o,3)),this.setAttribute("uv",new ot(a,2)),this.setAttribute("normal",new ot(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}};var ki=class i extends Pt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=e/a,d=t/c,f=[],g=[],x=[],m=[];for(let p=0;p<h;p++){let v=p*d-o;for(let _=0;_<l;_++){let y=_*u-r;g.push(y,-v,0),x.push(0,0,1),m.push(_/a),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let v=0;v<a;v++){let _=v+l*p,y=v+l*(p+1),T=v+1+l*(p+1),A=v+1+l*p;f.push(_,y,A),f.push(y,T,A)}this.setIndex(f),this.setAttribute("position",new ot(g,3)),this.setAttribute("normal",new ot(x,3)),this.setAttribute("uv",new ot(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var Nn=class extends Di{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new De(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new De(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Xc,this.normalScale=new Ge(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new At,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var aa=class extends Di{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Qu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},la=class extends Di{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function $o(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function fp(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var as=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},ca=class extends as{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ec,endingEnd:Ec}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Ac:r=e,a=2*t-n;break;case Rc:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Ac:o=e,c=2*n-t;break;case Rc:o=1,c=n+s[1]-s[0];break;default:o=e-1,c=t}let l=(n-t)*.5,h=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,g=(n-t)/(s-t),x=g*g,m=x*g,p=-d*m+2*d*x-d*g,v=(1+d)*m+(-1.5-2*d)*x+(-.5+d)*g+1,_=(-1-f)*m+(1.5+f)*x+.5*g,y=f*m-f*x;for(let T=0;T!==a;++T)r[T]=p*o[h+T]+v*o[l+T]+_*o[c+T]+y*o[u+T];return r}},ha=class extends as{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,h=(n-t)/(s-t),u=1-h;for(let d=0;d!==a;++d)r[d]=o[l+d]*u+o[c+d]*h;return r}},ua=class extends as{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},mn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=$o(t,this.TimeBufferType),this.values=$o(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:$o(e.times,Array),values:$o(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ua(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ha(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ca(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Ir:t=this.InterpolantFactoryMethodDiscrete;break;case Qo:t=this.InterpolantFactoryMethodLinear;break;case Zo:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ir;case this.InterpolantFactoryMethodLinear:return Qo;case this.InterpolantFactoryMethodSmooth:return Zo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&fp(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Zo,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],h=e[a+1];if(l!==h&&(a!==1||l!==e[0]))if(s)c=!0;else{let u=a*n,d=u-n,f=u+n;for(let g=0;g!==n;++g){let x=t[u+g];if(x!==t[d+g]||x!==t[f+g]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let u=a*n,d=o*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};mn.prototype.ValueTypeName="";mn.prototype.TimeBufferType=Float32Array;mn.prototype.ValueBufferType=Float32Array;mn.prototype.DefaultInterpolation=Qo;var Ui=class extends mn{constructor(e,t,n){super(e,t,n)}};Ui.prototype.ValueTypeName="bool";Ui.prototype.ValueBufferType=Array;Ui.prototype.DefaultInterpolation=Ir;Ui.prototype.InterpolantFactoryMethodLinear=void 0;Ui.prototype.InterpolantFactoryMethodSmooth=void 0;var da=class extends mn{constructor(e,t,n,s){super(e,t,n,s)}};da.prototype.ValueTypeName="color";var fa=class extends mn{constructor(e,t,n,s){super(e,t,n,s)}};fa.prototype.ValueTypeName="number";var pa=class extends as{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(s-t),l=e*a;for(let h=l+a;l!==h;l+=4)Bt.slerpFlat(r,0,o,l-a,o,l,c);return r}},Yr=class extends mn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new pa(this.times,this.values,this.getValueSize(),e)}};Yr.prototype.ValueTypeName="quaternion";Yr.prototype.InterpolantFactoryMethodSmooth=void 0;var Ni=class extends mn{constructor(e,t,n){super(e,t,n)}};Ni.prototype.ValueTypeName="string";Ni.prototype.ValueBufferType=Array;Ni.prototype.DefaultInterpolation=Ir;Ni.prototype.InterpolantFactoryMethodLinear=void 0;Ni.prototype.InterpolantFactoryMethodSmooth=void 0;var ma=class extends mn{constructor(e,t,n,s){super(e,t,n,s)}};ma.prototype.ValueTypeName="vector";var ga=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=l.length;u<d;u+=2){let f=l[u],g=l[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return g}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},dd=new ga,xa=class{constructor(e){this.manager=e!==void 0?e:dd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};xa.DEFAULT_MATERIAL_NAME="__DEFAULT";var $r=class extends $t{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new De(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Zr=class extends $r{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy($t.DEFAULT_UP),this.updateMatrix(),this.groundColor=new De(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Tc=new Ye,Mu=new O,Su=new O,Pc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ge(512,512),this.mapType=Fn,this.map=null,this.mapPass=null,this.matrix=new Ye,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new js,this._frameExtents=new Ge(1,1),this._viewportCount=1,this._viewports=[new ht(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Mu.setFromMatrixPosition(e.matrixWorld),t.position.copy(Mu),Su.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Su),t.updateMatrixWorld(),Tc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Tc,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Tc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var ls=class extends Or{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Lc=class extends Pc{constructor(){super(new ls(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Jr=class extends $r{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy($t.DEFAULT_UP),this.updateMatrix(),this.target=new $t,this.shadow=new Lc}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var jr=class extends Pt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}};var ya=class extends Yt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var Jc="\\[\\]\\.:\\/",pp=new RegExp("["+Jc+"]","g"),jc="[^"+Jc+"]",mp="[^"+Jc.replace("\\.","")+"]",gp=/((?:WC+[\/:])*)/.source.replace("WC",jc),xp=/(WCOD+)?/.source.replace("WCOD",mp),yp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",jc),bp=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",jc),_p=new RegExp("^"+gp+xp+yp+bp+"$"),vp=["material","materials","bones","map"],Dc=class{constructor(e,t,n){let s=n||ft.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ft=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(pp,"")}static parseTrackName(e){let t=_p.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);vp.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===l){l=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ft.Composite=Dc;ft.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ft.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ft.prototype.GetterByBindingType=[ft.prototype._getValue_direct,ft.prototype._getValue_array,ft.prototype._getValue_arrayElement,ft.prototype._getValue_toArray];ft.prototype.SetterByBindingTypeAndVersioning=[[ft.prototype._setValue_direct,ft.prototype._setValue_direct_setNeedsUpdate,ft.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_array,ft.prototype._setValue_array_setNeedsUpdate,ft.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_arrayElement,ft.prototype._setValue_arrayElement_setNeedsUpdate,ft.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ft.prototype._setValue_fromArray,ft.prototype._setValue_fromArray_setNeedsUpdate,ft.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var mx=new Float32Array(1);function Qc(i,e,t,n){let s=wp(n);switch(t){case Hc:return i*e;case Ua:return i*e/s.components*s.byteLength;case Na:return i*e/s.components*s.byteLength;case Wc:return i*e*2/s.components*s.byteLength;case Fa:return i*e*2/s.components*s.byteLength;case no:return i*e*3/s.components*s.byteLength;case Sn:return i*e*4/s.components*s.byteLength;case za:return i*e*4/s.components*s.byteLength;case io:case so:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ro:case oo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ba:case Ga:return Math.max(i,16)*Math.max(e,8)/4;case Oa:case Va:return Math.max(i,8)*Math.max(e,8)/2;case Ha:case Wa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Xa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case qa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ya:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case $a:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case Za:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Ja:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case ja:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Qa:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Ka:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case el:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case tl:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case nl:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case il:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case sl:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case rl:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case ol:case al:case ll:return Math.ceil(i/4)*Math.ceil(e/4)*16;case cl:case hl:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ul:case dl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function wp(i){switch(i){case Fn:case Bc:return{byteLength:1,components:1};case Ks:case Vc:case Oi:return{byteLength:2,components:1};case Da:case ka:return{byteLength:2,components:4};case zi:case La:case zn:return{byteLength:4,components:1};case Gc:case to:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Nd(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Sp(i){let e=new WeakMap;function t(a,c){let l=a.array,h=a.usage,u=l.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,l,h),a.onUploadCallback();let f;if(l instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)f=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=i.SHORT;else if(l instanceof Uint32Array)f=i.UNSIGNED_INT;else if(l instanceof Int32Array)f=i.INT;else if(l instanceof Int8Array)f=i.BYTE;else if(l instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:d,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){let g=u[d],x=u[f];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++d,u[d]=x)}u.length=d+1;for(let f=0,g=u.length;f<g;f++){let x=u[f];i.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var Tp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ep=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ap=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Rp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Cp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ip=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Pp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Lp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Dp=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,kp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Up=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Np=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Fp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,zp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Op=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Bp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Vp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Gp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Hp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Wp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Xp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,qp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Yp=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,$p=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Zp=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Jp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,jp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Qp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Kp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,e0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,t0="gl_FragColor = linearToOutputTexel( gl_FragColor );",n0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,i0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,s0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,r0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,o0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,a0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,l0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,c0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,h0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,u0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,d0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,f0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,p0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,m0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,g0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,x0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,y0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,b0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,_0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,v0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,w0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,M0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,S0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,T0=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,E0=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,A0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,R0=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,C0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,I0=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,P0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,L0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,D0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,k0=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,U0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,N0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,F0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,z0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,O0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,B0=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,V0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,G0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,H0=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,W0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,X0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,q0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Y0=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,$0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Z0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,J0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,j0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Q0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,K0=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,em=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,tm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,nm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,im=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,sm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,rm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,om=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,am=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,lm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,cm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,hm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,um=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,dm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,fm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,pm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,mm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,gm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,xm=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,ym=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,bm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,_m=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,vm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,wm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Mm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Sm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Tm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Em=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Am=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Cm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Im=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Pm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Lm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Dm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,km=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Um=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Nm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Fm=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,zm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Om=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Bm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vm=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Hm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Xm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,qm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ym=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$m=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Zm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Km=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,e1=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,t1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,n1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,i1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Be={alphahash_fragment:Tp,alphahash_pars_fragment:Ep,alphamap_fragment:Ap,alphamap_pars_fragment:Rp,alphatest_fragment:Cp,alphatest_pars_fragment:Ip,aomap_fragment:Pp,aomap_pars_fragment:Lp,batching_pars_vertex:Dp,batching_vertex:kp,begin_vertex:Up,beginnormal_vertex:Np,bsdfs:Fp,iridescence_fragment:zp,bumpmap_pars_fragment:Op,clipping_planes_fragment:Bp,clipping_planes_pars_fragment:Vp,clipping_planes_pars_vertex:Gp,clipping_planes_vertex:Hp,color_fragment:Wp,color_pars_fragment:Xp,color_pars_vertex:qp,color_vertex:Yp,common:$p,cube_uv_reflection_fragment:Zp,defaultnormal_vertex:Jp,displacementmap_pars_vertex:jp,displacementmap_vertex:Qp,emissivemap_fragment:Kp,emissivemap_pars_fragment:e0,colorspace_fragment:t0,colorspace_pars_fragment:n0,envmap_fragment:i0,envmap_common_pars_fragment:s0,envmap_pars_fragment:r0,envmap_pars_vertex:o0,envmap_physical_pars_fragment:x0,envmap_vertex:a0,fog_vertex:l0,fog_pars_vertex:c0,fog_fragment:h0,fog_pars_fragment:u0,gradientmap_pars_fragment:d0,lightmap_pars_fragment:f0,lights_lambert_fragment:p0,lights_lambert_pars_fragment:m0,lights_pars_begin:g0,lights_toon_fragment:y0,lights_toon_pars_fragment:b0,lights_phong_fragment:_0,lights_phong_pars_fragment:v0,lights_physical_fragment:w0,lights_physical_pars_fragment:M0,lights_fragment_begin:S0,lights_fragment_maps:T0,lights_fragment_end:E0,logdepthbuf_fragment:A0,logdepthbuf_pars_fragment:R0,logdepthbuf_pars_vertex:C0,logdepthbuf_vertex:I0,map_fragment:P0,map_pars_fragment:L0,map_particle_fragment:D0,map_particle_pars_fragment:k0,metalnessmap_fragment:U0,metalnessmap_pars_fragment:N0,morphinstance_vertex:F0,morphcolor_vertex:z0,morphnormal_vertex:O0,morphtarget_pars_vertex:B0,morphtarget_vertex:V0,normal_fragment_begin:G0,normal_fragment_maps:H0,normal_pars_fragment:W0,normal_pars_vertex:X0,normal_vertex:q0,normalmap_pars_fragment:Y0,clearcoat_normal_fragment_begin:$0,clearcoat_normal_fragment_maps:Z0,clearcoat_pars_fragment:J0,iridescence_pars_fragment:j0,opaque_fragment:Q0,packing:K0,premultiplied_alpha_fragment:em,project_vertex:tm,dithering_fragment:nm,dithering_pars_fragment:im,roughnessmap_fragment:sm,roughnessmap_pars_fragment:rm,shadowmap_pars_fragment:om,shadowmap_pars_vertex:am,shadowmap_vertex:lm,shadowmask_pars_fragment:cm,skinbase_vertex:hm,skinning_pars_vertex:um,skinning_vertex:dm,skinnormal_vertex:fm,specularmap_fragment:pm,specularmap_pars_fragment:mm,tonemapping_fragment:gm,tonemapping_pars_fragment:xm,transmission_fragment:ym,transmission_pars_fragment:bm,uv_pars_fragment:_m,uv_pars_vertex:vm,uv_vertex:wm,worldpos_vertex:Mm,background_vert:Sm,background_frag:Tm,backgroundCube_vert:Em,backgroundCube_frag:Am,cube_vert:Rm,cube_frag:Cm,depth_vert:Im,depth_frag:Pm,distanceRGBA_vert:Lm,distanceRGBA_frag:Dm,equirect_vert:km,equirect_frag:Um,linedashed_vert:Nm,linedashed_frag:Fm,meshbasic_vert:zm,meshbasic_frag:Om,meshlambert_vert:Bm,meshlambert_frag:Vm,meshmatcap_vert:Gm,meshmatcap_frag:Hm,meshnormal_vert:Wm,meshnormal_frag:Xm,meshphong_vert:qm,meshphong_frag:Ym,meshphysical_vert:$m,meshphysical_frag:Zm,meshtoon_vert:Jm,meshtoon_frag:jm,points_vert:Qm,points_frag:Km,shadow_vert:e1,shadow_frag:t1,sprite_vert:n1,sprite_frag:i1},fe={common:{diffuse:{value:new De(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Oe}},envmap:{envMap:{value:null},envMapRotation:{value:new Oe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Oe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Oe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Oe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Oe},normalScale:{value:new Ge(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Oe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Oe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Oe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Oe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new De(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new De(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0},uvTransform:{value:new Oe}},sprite:{diffuse:{value:new De(16777215)},opacity:{value:1},center:{value:new Ge(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Oe},alphaMap:{value:null},alphaMapTransform:{value:new Oe},alphaTest:{value:0}}},Kn={basic:{uniforms:Jt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.fog]),vertexShader:Be.meshbasic_vert,fragmentShader:Be.meshbasic_frag},lambert:{uniforms:Jt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new De(0)}}]),vertexShader:Be.meshlambert_vert,fragmentShader:Be.meshlambert_frag},phong:{uniforms:Jt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new De(0)},specular:{value:new De(1118481)},shininess:{value:30}}]),vertexShader:Be.meshphong_vert,fragmentShader:Be.meshphong_frag},standard:{uniforms:Jt([fe.common,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.roughnessmap,fe.metalnessmap,fe.fog,fe.lights,{emissive:{value:new De(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Be.meshphysical_vert,fragmentShader:Be.meshphysical_frag},toon:{uniforms:Jt([fe.common,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.gradientmap,fe.fog,fe.lights,{emissive:{value:new De(0)}}]),vertexShader:Be.meshtoon_vert,fragmentShader:Be.meshtoon_frag},matcap:{uniforms:Jt([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,{matcap:{value:null}}]),vertexShader:Be.meshmatcap_vert,fragmentShader:Be.meshmatcap_frag},points:{uniforms:Jt([fe.points,fe.fog]),vertexShader:Be.points_vert,fragmentShader:Be.points_frag},dashed:{uniforms:Jt([fe.common,fe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Be.linedashed_vert,fragmentShader:Be.linedashed_frag},depth:{uniforms:Jt([fe.common,fe.displacementmap]),vertexShader:Be.depth_vert,fragmentShader:Be.depth_frag},normal:{uniforms:Jt([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,{opacity:{value:1}}]),vertexShader:Be.meshnormal_vert,fragmentShader:Be.meshnormal_frag},sprite:{uniforms:Jt([fe.sprite,fe.fog]),vertexShader:Be.sprite_vert,fragmentShader:Be.sprite_frag},background:{uniforms:{uvTransform:{value:new Oe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Be.background_vert,fragmentShader:Be.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Oe}},vertexShader:Be.backgroundCube_vert,fragmentShader:Be.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Be.cube_vert,fragmentShader:Be.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Be.equirect_vert,fragmentShader:Be.equirect_frag},distanceRGBA:{uniforms:Jt([fe.common,fe.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Be.distanceRGBA_vert,fragmentShader:Be.distanceRGBA_frag},shadow:{uniforms:Jt([fe.lights,fe.fog,{color:{value:new De(0)},opacity:{value:1}}]),vertexShader:Be.shadow_vert,fragmentShader:Be.shadow_frag}};Kn.physical={uniforms:Jt([Kn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Oe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Oe},clearcoatNormalScale:{value:new Ge(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Oe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Oe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Oe},sheen:{value:0},sheenColor:{value:new De(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Oe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Oe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Oe},transmissionSamplerSize:{value:new Ge},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Oe},attenuationDistance:{value:0},attenuationColor:{value:new De(0)},specularColor:{value:new De(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Oe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Oe},anisotropyVector:{value:new Ge},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Oe}}]),vertexShader:Be.meshphysical_vert,fragmentShader:Be.meshphysical_frag};var fl={r:0,b:0,g:0},fs=new At,s1=new Ye;function r1(i,e,t,n,s,r,o){let a=new De(0),c=r===!0?0:1,l,h,u=null,d=0,f=null;function g(_){let y=_.isScene===!0?_.background:null;return y&&y.isTexture&&(y=(_.backgroundBlurriness>0?t:e).get(y)),y}function x(_){let y=!1,T=g(_);T===null?p(a,c):T&&T.isColor&&(p(T,1),y=!0);let A=i.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,o):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(_,y){let T=g(y);T&&(T.isCubeTexture||T.mapping===Kr)?(h===void 0&&(h=new wt(new Zs(1,1,1),new Zt({name:"BackgroundCubeMaterial",uniforms:ds(Kn.backgroundCube.uniforms),vertexShader:Kn.backgroundCube.vertexShader,fragmentShader:Kn.backgroundCube.fragmentShader,side:tn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,C,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),fs.copy(y.backgroundRotation),fs.x*=-1,fs.y*=-1,fs.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(fs.y*=-1,fs.z*=-1),h.material.uniforms.envMap.value=T,h.material.uniforms.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(s1.makeRotationFromEuler(fs)),h.material.toneMapped=je.getTransfer(T.colorSpace)!==st,(u!==T||d!==T.version||f!==i.toneMapping)&&(h.material.needsUpdate=!0,u=T,d=T.version,f=i.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):T&&T.isTexture&&(l===void 0&&(l=new wt(new ki(2,2),new Zt({name:"BackgroundMaterial",uniforms:ds(Kn.background.uniforms),vertexShader:Kn.background.vertexShader,fragmentShader:Kn.background.fragmentShader,side:fi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=T,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=je.getTransfer(T.colorSpace)!==st,T.matrixAutoUpdate===!0&&T.updateMatrix(),l.material.uniforms.uvTransform.value.copy(T.matrix),(u!==T||d!==T.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,u=T,d=T.version,f=i.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function p(_,y){_.getRGB(fl,Zc(i)),n.buffers.color.setClear(fl.r,fl.g,fl.b,y,o)}function v(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(_,y=1){a.set(_),c=y,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(_){c=_,p(a,c)},render:x,addToRenderList:m,dispose:v}}function o1(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(w,L,N,V,U){let G=!1,Y=u(V,N,L);r!==Y&&(r=Y,l(r.object)),G=f(w,V,N,U),G&&g(w,V,N,U),U!==null&&e.update(U,i.ELEMENT_ARRAY_BUFFER),(G||o)&&(o=!1,y(w,L,N,V),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(U).buffer))}function c(){return i.createVertexArray()}function l(w){return i.bindVertexArray(w)}function h(w){return i.deleteVertexArray(w)}function u(w,L,N){let V=N.wireframe===!0,U=n[w.id];U===void 0&&(U={},n[w.id]=U);let G=U[L.id];G===void 0&&(G={},U[L.id]=G);let Y=G[V];return Y===void 0&&(Y=d(c()),G[V]=Y),Y}function d(w){let L=[],N=[],V=[];for(let U=0;U<t;U++)L[U]=0,N[U]=0,V[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:N,attributeDivisors:V,object:w,attributes:{},index:null}}function f(w,L,N,V){let U=r.attributes,G=L.attributes,Y=0,re=N.getAttributes();for(let q in re)if(re[q].location>=0){let ue=U[q],_e=G[q];if(_e===void 0&&(q==="instanceMatrix"&&w.instanceMatrix&&(_e=w.instanceMatrix),q==="instanceColor"&&w.instanceColor&&(_e=w.instanceColor)),ue===void 0||ue.attribute!==_e||_e&&ue.data!==_e.data)return!0;Y++}return r.attributesNum!==Y||r.index!==V}function g(w,L,N,V){let U={},G=L.attributes,Y=0,re=N.getAttributes();for(let q in re)if(re[q].location>=0){let ue=G[q];ue===void 0&&(q==="instanceMatrix"&&w.instanceMatrix&&(ue=w.instanceMatrix),q==="instanceColor"&&w.instanceColor&&(ue=w.instanceColor));let _e={};_e.attribute=ue,ue&&ue.data&&(_e.data=ue.data),U[q]=_e,Y++}r.attributes=U,r.attributesNum=Y,r.index=V}function x(){let w=r.newAttributes;for(let L=0,N=w.length;L<N;L++)w[L]=0}function m(w){p(w,0)}function p(w,L){let N=r.newAttributes,V=r.enabledAttributes,U=r.attributeDivisors;N[w]=1,V[w]===0&&(i.enableVertexAttribArray(w),V[w]=1),U[w]!==L&&(i.vertexAttribDivisor(w,L),U[w]=L)}function v(){let w=r.newAttributes,L=r.enabledAttributes;for(let N=0,V=L.length;N<V;N++)L[N]!==w[N]&&(i.disableVertexAttribArray(N),L[N]=0)}function _(w,L,N,V,U,G,Y){Y===!0?i.vertexAttribIPointer(w,L,N,U,G):i.vertexAttribPointer(w,L,N,V,U,G)}function y(w,L,N,V){x();let U=V.attributes,G=N.getAttributes(),Y=L.defaultAttributeValues;for(let re in G){let q=G[re];if(q.location>=0){let ce=U[re];if(ce===void 0&&(re==="instanceMatrix"&&w.instanceMatrix&&(ce=w.instanceMatrix),re==="instanceColor"&&w.instanceColor&&(ce=w.instanceColor)),ce!==void 0){let ue=ce.normalized,_e=ce.itemSize,ke=e.get(ce);if(ke===void 0)continue;let nt=ke.buffer,$e=ke.type,He=ke.bytesPerElement,K=$e===i.INT||$e===i.UNSIGNED_INT||ce.gpuType===La;if(ce.isInterleavedBufferAttribute){let ie=ce.data,xe=ie.stride,Ce=ce.offset;if(ie.isInstancedInterleavedBuffer){for(let ge=0;ge<q.locationSize;ge++)p(q.location+ge,ie.meshPerAttribute);w.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=ie.meshPerAttribute*ie.count)}else for(let ge=0;ge<q.locationSize;ge++)m(q.location+ge);i.bindBuffer(i.ARRAY_BUFFER,nt);for(let ge=0;ge<q.locationSize;ge++)_(q.location+ge,_e/q.locationSize,$e,ue,xe*He,(Ce+_e/q.locationSize*ge)*He,K)}else{if(ce.isInstancedBufferAttribute){for(let ie=0;ie<q.locationSize;ie++)p(q.location+ie,ce.meshPerAttribute);w.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=ce.meshPerAttribute*ce.count)}else for(let ie=0;ie<q.locationSize;ie++)m(q.location+ie);i.bindBuffer(i.ARRAY_BUFFER,nt);for(let ie=0;ie<q.locationSize;ie++)_(q.location+ie,_e/q.locationSize,$e,ue,_e*He,_e/q.locationSize*ie*He,K)}}else if(Y!==void 0){let ue=Y[re];if(ue!==void 0)switch(ue.length){case 2:i.vertexAttrib2fv(q.location,ue);break;case 3:i.vertexAttrib3fv(q.location,ue);break;case 4:i.vertexAttrib4fv(q.location,ue);break;default:i.vertexAttrib1fv(q.location,ue)}}}}v()}function T(){D();for(let w in n){let L=n[w];for(let N in L){let V=L[N];for(let U in V)h(V[U].object),delete V[U];delete L[N]}delete n[w]}}function A(w){if(n[w.id]===void 0)return;let L=n[w.id];for(let N in L){let V=L[N];for(let U in V)h(V[U].object),delete V[U];delete L[N]}delete n[w.id]}function C(w){for(let L in n){let N=n[L];if(N[w.id]===void 0)continue;let V=N[w.id];for(let U in V)h(V[U].object),delete V[U];delete N[w.id]}}function D(){M(),o=!0,r!==s&&(r=s,l(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:D,resetDefaultState:M,dispose:T,releaseStatesOfGeometry:A,releaseStatesOfProgram:C,initAttributes:x,enableAttribute:m,disableUnusedAttributes:v}}function a1(i,e,t){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),t.update(h,n,1)}function o(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),t.update(h,n,u))}function a(l,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];t.update(f,n,1)}function c(l,h,u,d){if(u===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<l.length;g++)o(l[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,d,0,u);let g=0;for(let x=0;x<u;x++)g+=h[x]*d[x];t.update(g,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function l1(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let C=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(C){return!(C!==Sn&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(C){let D=C===Oi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(C!==Fn&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==zn&&!D)}function c(C){if(C==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),_=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=g>0,A=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:v,maxVaryings:_,maxFragmentUniforms:y,vertexTextures:T,maxSamples:A}}function c1(i){let e=this,t=null,n=0,s=!1,r=!1,o=new Zn,a=new Oe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let g=u.clippingPlanes,x=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||g===null||g.length===0||r&&!m)r?h(null):l();else{let v=r?0:n,_=v*4,y=p.clippingState||null;c.value=y,y=h(g,d,_,f);for(let T=0;T!==_;++T)y[T]=t[T];p.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,g){let x=u!==null?u.length:0,m=null;if(x!==0){if(m=c.value,g!==!0||m===null){let p=f+x*4,v=d.matrixWorldInverse;a.getNormalMatrix(v),(m===null||m.length<p)&&(m=new Float32Array(p));for(let _=0,y=f;_!==x;++_,y+=4)o.copy(u[_]).applyMatrix4(v,a),o.normal.toArray(m,y),m[y+3]=o.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,m}}function h1(i){let e=new WeakMap;function t(o,a){return a===Ca?o.mapping=hs:a===Ia&&(o.mapping=us),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Ca||a===Ia)if(e.has(o)){let c=e.get(o).texture;return t(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new ra(c.height);return l.fromEquirectangularTexture(i,o),e.set(o,l),o.addEventListener("dispose",s),t(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var sr=4,fd=[.125,.215,.35,.446,.526,.582],gs=20,Kc=new ls,pd=new De,eh=null,th=0,nh=0,ih=!1,ms=(1+Math.sqrt(5))/2,ir=1/ms,md=[new O(-ms,ir,0),new O(ms,ir,0),new O(-ir,0,ms),new O(ir,0,ms),new O(0,ms,-ir),new O(0,ms,ir),new O(-1,1,-1),new O(1,1,-1),new O(-1,1,1),new O(1,1,1)],u1=new O,gl=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=u1}=r;eh=this._renderer.getRenderTarget(),th=this._renderer.getActiveCubeFace(),nh=this._renderer.getActiveMipmapLevel(),ih=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,n,s,c,a),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=yd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=xd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(eh,th,nh),this._renderer.xr.enabled=ih,e.scissorTest=!1,pl(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===hs||e.mapping===us?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),eh=this._renderer.getRenderTarget(),th=this._renderer.getActiveCubeFace(),nh=this._renderer.getActiveMipmapLevel(),ih=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:Un,minFilter:Un,generateMipmaps:!1,type:Oi,format:Sn,colorSpace:rs,depthBuffer:!1},s=gd(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=gd(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=d1(r)),this._blurMaterial=f1(r,e,t)}return s}_compileMaterial(e){let t=new wt(this._lodPlanes[0],e);this._renderer.compile(t,Kc)}_sceneToCubeUV(e,t,n,s,r){let c=new Yt(90,1,t,n),l=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,d=u.autoClear,f=u.toneMapping;u.getClearColor(pd),u.toneMapping=Mn,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let x=new Nr({name:"PMREM.Background",side:tn,depthWrite:!1,depthTest:!1}),m=new wt(new Zs,x),p=!1,v=e.background;v?v.isColor&&(x.color.copy(v),e.background=null,p=!0):(x.color.copy(pd),p=!0);for(let _=0;_<6;_++){let y=_%3;y===0?(c.up.set(0,l[_],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x+h[_],r.y,r.z)):y===1?(c.up.set(0,0,l[_]),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y+h[_],r.z)):(c.up.set(0,l[_],0),c.position.set(r.x,r.y,r.z),c.lookAt(r.x,r.y,r.z+h[_]));let T=this._cubeSize;pl(s,y*T,_>2?T:0,T,T),u.setRenderTarget(s),p&&u.render(m,c),u.render(e,c)}m.geometry.dispose(),m.material.dispose(),u.toneMapping=f,u.autoClear=d,e.background=v}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===hs||e.mapping===us;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=yd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=xd());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new wt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let c=this._cubeSize;pl(t,0,0,3*c,2*c),n.setRenderTarget(t),n.render(o,Kc)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=md[(s-r-1)%md.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new wt(this._lodPlanes[s],l),d=l.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*gs-1),x=r/g,m=isFinite(r)?1+Math.floor(h*x):gs;m>gs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${gs}`);let p=[],v=0;for(let C=0;C<gs;++C){let D=C/x,M=Math.exp(-D*D/2);p.push(M),C===0?v+=M:C<m&&(v+=2*M)}for(let C=0;C<p.length;C++)p[C]=p[C]/v;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=p,d.latitudinal.value=o==="latitudinal",a&&(d.poleAxis.value=a);let{_lodMax:_}=this;d.dTheta.value=g,d.mipInt.value=_-n;let y=this._sizeLods[s],T=3*y*(s>_-sr?s-_+sr:0),A=4*(this._cubeSize-y);pl(t,T,A,3*y,2*y),c.setRenderTarget(t),c.render(u,Kc)}};function d1(i){let e=[],t=[],n=[],s=i,r=i-sr+1+fd.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let c=1/a;o>i-sr?c=fd[o-i+sr-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),h=-l,u=1+l,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,x=3,m=2,p=1,v=new Float32Array(x*g*f),_=new Float32Array(m*g*f),y=new Float32Array(p*g*f);for(let A=0;A<f;A++){let C=A%3*2/3-1,D=A>2?0:-1,M=[C,D,0,C+2/3,D,0,C+2/3,D+1,0,C,D,0,C+2/3,D+1,0,C,D+1,0];v.set(M,x*g*A),_.set(d,m*g*A);let w=[A,A,A,A,A,A];y.set(w,p*g*A)}let T=new Pt;T.setAttribute("position",new Ut(v,x)),T.setAttribute("uv",new Ut(_,m)),T.setAttribute("faceIndex",new Ut(y,p)),e.push(T),s>sr&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function gd(i,e,t){let n=new pn(i,e,t);return n.texture.mapping=Kr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function pl(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function f1(i,e,t){let n=new Float32Array(gs),s=new O(0,1,0);return new Zt({name:"SphericalGaussianBlur",defines:{n:gs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:fh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function xd(){return new Zt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:fh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function yd(){return new Zt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:fh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:gi,depthTest:!1,depthWrite:!1})}function fh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function p1(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===Ca||c===Ia,h=c===hs||c===us;if(l||h){let u=e.get(a),d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d)return t===null&&(t=new gl(i)),u=l?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let f=a.image;return l&&f&&f.height>0||h&&f&&s(f)?(t===null&&(t=new gl(i)),u=l?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let c=0,l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function m1(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Ys("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function g1(i,e,t,n){let s={},r=new WeakMap;function o(u){let d=u.target;d.index!==null&&e.remove(d.index);for(let g in d.attributes)e.remove(d.attributes[g]);d.removeEventListener("dispose",o),delete s[d.id];let f=r.get(d);f&&(e.remove(f),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function a(u,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,t.memory.geometries++),d}function c(u){let d=u.attributes;for(let f in d)e.update(d[f],i.ARRAY_BUFFER)}function l(u){let d=[],f=u.index,g=u.attributes.position,x=0;if(f!==null){let v=f.array;x=f.version;for(let _=0,y=v.length;_<y;_+=3){let T=v[_+0],A=v[_+1],C=v[_+2];d.push(T,A,A,C,C,T)}}else if(g!==void 0){let v=g.array;x=g.version;for(let _=0,y=v.length/3-1;_<y;_+=3){let T=_+0,A=_+1,C=_+2;d.push(T,A,A,C,C,T)}}else return;let m=new($c(d)?zr:Fr)(d,1);m.version=x;let p=r.get(u);p&&e.remove(p),r.set(u,m)}function h(u){let d=r.get(u);if(d){let f=u.index;f!==null&&d.version<f.version&&l(u)}else l(u);return r.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function x1(i,e,t){let n;function s(d){n=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function c(d,f){i.drawElements(n,f,r,d*o),t.update(f,n,1)}function l(d,f,g){g!==0&&(i.drawElementsInstanced(n,f,r,d*o,g),t.update(f,n,g))}function h(d,f,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];t.update(m,n,1)}function u(d,f,g,x){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)l(d[p]/o,f[p],x[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,d,0,x,0,g);let p=0;for(let v=0;v<g;v++)p+=f[v]*x[v];t.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function y1(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function b1(i,e,t){let n=new WeakMap,s=new ht;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==u){let M=function(){C.dispose(),n.delete(a),a.removeEventListener("dispose",M)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],_=0;f===!0&&(_=1),g===!0&&(_=2),x===!0&&(_=3);let y=a.attributes.position.count*_,T=1;y>e.maxTextureSize&&(T=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let A=new Float32Array(y*T*4*u),C=new kr(A,y,T,u);C.type=zn,C.needsUpdate=!0;let D=_*4;for(let w=0;w<u;w++){let L=m[w],N=p[w],V=v[w],U=y*T*4*w;for(let G=0;G<L.count;G++){let Y=G*D;f===!0&&(s.fromBufferAttribute(L,G),A[U+Y+0]=s.x,A[U+Y+1]=s.y,A[U+Y+2]=s.z,A[U+Y+3]=0),g===!0&&(s.fromBufferAttribute(N,G),A[U+Y+4]=s.x,A[U+Y+5]=s.y,A[U+Y+6]=s.z,A[U+Y+7]=0),x===!0&&(s.fromBufferAttribute(V,G),A[U+Y+8]=s.x,A[U+Y+9]=s.y,A[U+Y+10]=s.z,A[U+Y+11]=V.itemSize===4?s.w:1)}}d={count:u,texture:C,size:new Ge(y,T)},n.set(a,d),a.addEventListener("dispose",M)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let f=0;for(let x=0;x<l.length;x++)f+=l[x];let g=a.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function _1(i,e,t,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,u=e.get(c,h);if(s.get(u)!==l&&(e.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==l&&(d.update(),s.set(d,l))}return u}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}var Fd=new en,bd=new Hr(1,1),zd=new kr,Od=new na,Bd=new Br,_d=[],vd=[],wd=new Float32Array(16),Md=new Float32Array(9),Sd=new Float32Array(4);function or(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=_d[s];if(r===void 0&&(r=new Float32Array(s),_d[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function Lt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Dt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function yl(i,e){let t=vd[e];t===void 0&&(t=new Int32Array(e),vd[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function v1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function w1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;i.uniform2fv(this.addr,e),Dt(t,e)}}function M1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Lt(t,e))return;i.uniform3fv(this.addr,e),Dt(t,e)}}function S1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;i.uniform4fv(this.addr,e),Dt(t,e)}}function T1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Lt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Dt(t,e)}else{if(Lt(t,n))return;Sd.set(n),i.uniformMatrix2fv(this.addr,!1,Sd),Dt(t,n)}}function E1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Lt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Dt(t,e)}else{if(Lt(t,n))return;Md.set(n),i.uniformMatrix3fv(this.addr,!1,Md),Dt(t,n)}}function A1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Lt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Dt(t,e)}else{if(Lt(t,n))return;wd.set(n),i.uniformMatrix4fv(this.addr,!1,wd),Dt(t,n)}}function R1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function C1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;i.uniform2iv(this.addr,e),Dt(t,e)}}function I1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Lt(t,e))return;i.uniform3iv(this.addr,e),Dt(t,e)}}function P1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;i.uniform4iv(this.addr,e),Dt(t,e)}}function L1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function D1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Lt(t,e))return;i.uniform2uiv(this.addr,e),Dt(t,e)}}function k1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Lt(t,e))return;i.uniform3uiv(this.addr,e),Dt(t,e)}}function U1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Lt(t,e))return;i.uniform4uiv(this.addr,e),Dt(t,e)}}function N1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(bd.compareFunction=qc,r=bd):r=Fd,t.setTexture2D(e||r,s)}function F1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Od,s)}function z1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Bd,s)}function O1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||zd,s)}function B1(i){switch(i){case 5126:return v1;case 35664:return w1;case 35665:return M1;case 35666:return S1;case 35674:return T1;case 35675:return E1;case 35676:return A1;case 5124:case 35670:return R1;case 35667:case 35671:return C1;case 35668:case 35672:return I1;case 35669:case 35673:return P1;case 5125:return L1;case 36294:return D1;case 36295:return k1;case 36296:return U1;case 35678:case 36198:case 36298:case 36306:case 35682:return N1;case 35679:case 36299:case 36307:return F1;case 35680:case 36300:case 36308:case 36293:return z1;case 36289:case 36303:case 36311:case 36292:return O1}}function V1(i,e){i.uniform1fv(this.addr,e)}function G1(i,e){let t=or(e,this.size,2);i.uniform2fv(this.addr,t)}function H1(i,e){let t=or(e,this.size,3);i.uniform3fv(this.addr,t)}function W1(i,e){let t=or(e,this.size,4);i.uniform4fv(this.addr,t)}function X1(i,e){let t=or(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function q1(i,e){let t=or(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Y1(i,e){let t=or(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function $1(i,e){i.uniform1iv(this.addr,e)}function Z1(i,e){i.uniform2iv(this.addr,e)}function J1(i,e){i.uniform3iv(this.addr,e)}function j1(i,e){i.uniform4iv(this.addr,e)}function Q1(i,e){i.uniform1uiv(this.addr,e)}function K1(i,e){i.uniform2uiv(this.addr,e)}function eg(i,e){i.uniform3uiv(this.addr,e)}function tg(i,e){i.uniform4uiv(this.addr,e)}function ng(i,e,t){let n=this.cache,s=e.length,r=yl(t,s);Lt(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Fd,r[o])}function ig(i,e,t){let n=this.cache,s=e.length,r=yl(t,s);Lt(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Od,r[o])}function sg(i,e,t){let n=this.cache,s=e.length,r=yl(t,s);Lt(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||Bd,r[o])}function rg(i,e,t){let n=this.cache,s=e.length,r=yl(t,s);Lt(n,r)||(i.uniform1iv(this.addr,r),Dt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||zd,r[o])}function og(i){switch(i){case 5126:return V1;case 35664:return G1;case 35665:return H1;case 35666:return W1;case 35674:return X1;case 35675:return q1;case 35676:return Y1;case 5124:case 35670:return $1;case 35667:case 35671:return Z1;case 35668:case 35672:return J1;case 35669:case 35673:return j1;case 5125:return Q1;case 36294:return K1;case 36295:return eg;case 36296:return tg;case 35678:case 36198:case 36298:case 36306:case 35682:return ng;case 35679:case 36299:case 36307:return ig;case 35680:case 36300:case 36308:case 36293:return sg;case 36289:case 36303:case 36311:case 36292:return rg}}var rh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=B1(t.type)}},oh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=og(t.type)}},ah=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},sh=/(\w+)(\])?(\[|\.)?/g;function Td(i,e){i.seq.push(e),i.map[e.id]=e}function ag(i,e,t){let n=i.name,s=n.length;for(sh.lastIndex=0;;){let r=sh.exec(n),o=sh.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Td(t,l===void 0?new rh(a,i,e):new oh(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new ah(a),Td(t,u)),t=u}}}var rr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);ag(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function Ed(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var lg=37297,cg=0;function hg(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Ad=new Oe;function ug(i){je._getMatrix(Ad,je.workingColorSpace,i);let e=`mat3( ${Ad.elements.map(t=>t.toFixed(4))} )`;switch(je.getTransfer(i)){case Pr:return[e,"LinearTransferOETF"];case st:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Rd(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+hg(i.getShaderSource(e),a)}else return r}function dg(i,e){let t=ug(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function fg(i,e){let t;switch(e){case Xu:t="Linear";break;case qu:t="Reinhard";break;case Yu:t="Cineon";break;case cs:t="ACESFilmic";break;case Zu:t="AgX";break;case Ju:t="Neutral";break;case $u:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var ml=new O;function pg(){je.getLuminanceCoefficients(ml);let i=ml.x.toFixed(4),e=ml.y.toFixed(4),t=ml.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function mg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(lo).join(`
`)}function gg(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function xg(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function lo(i){return i!==""}function Cd(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Id(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var yg=/^[ \t]*#include +<([\w\d./]+)>/gm;function lh(i){return i.replace(yg,_g)}var bg=new Map;function _g(i,e){let t=Be[e];if(t===void 0){let n=bg.get(e);if(n!==void 0)t=Be[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return lh(t)}var vg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Pd(i){return i.replace(vg,wg)}function wg(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ld(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Mg(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Uc?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===ba?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Qn&&(e="SHADOWMAP_TYPE_VSM"),e}function Sg(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case hs:case us:e="ENVMAP_TYPE_CUBE";break;case Kr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Tg(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case us:e="ENVMAP_MODE_REFRACTION";break}return e}function Eg(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case zc:e="ENVMAP_BLENDING_MULTIPLY";break;case Hu:e="ENVMAP_BLENDING_MIX";break;case Wu:e="ENVMAP_BLENDING_ADD";break}return e}function Ag(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Rg(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=Mg(t),l=Sg(t),h=Tg(t),u=Eg(t),d=Ag(t),f=mg(t),g=gg(r),x=s.createProgram(),m,p,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(lo).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(lo).join(`
`),p.length>0&&(p+=`
`)):(m=[Ld(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(lo).join(`
`),p=[Ld(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Mn?"#define TONE_MAPPING":"",t.toneMapping!==Mn?Be.tonemapping_pars_fragment:"",t.toneMapping!==Mn?fg("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Be.colorspace_pars_fragment,dg("linearToOutputTexel",t.outputColorSpace),pg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(lo).join(`
`)),o=lh(o),o=Cd(o,t),o=Id(o,t),a=lh(a),a=Cd(a,t),a=Id(a,t),o=Pd(o),a=Pd(a),t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",t.glslVersion===Yc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Yc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let _=v+m+o,y=v+p+a,T=Ed(s,s.VERTEX_SHADER,_),A=Ed(s,s.FRAGMENT_SHADER,y);s.attachShader(x,T),s.attachShader(x,A),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function C(L){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(x)||"",V=s.getShaderInfoLog(T)||"",U=s.getShaderInfoLog(A)||"",G=N.trim(),Y=V.trim(),re=U.trim(),q=!0,ce=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(q=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,T,A);else{let ue=Rd(s,T,"vertex"),_e=Rd(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+G+`
`+ue+`
`+_e)}else G!==""?console.warn("THREE.WebGLProgram: Program Info Log:",G):(Y===""||re==="")&&(ce=!1);ce&&(L.diagnostics={runnable:q,programLog:G,vertexShader:{log:Y,prefix:m},fragmentShader:{log:re,prefix:p}})}s.deleteShader(T),s.deleteShader(A),D=new rr(s,x),M=xg(s,x)}let D;this.getUniforms=function(){return D===void 0&&C(this),D};let M;this.getAttributes=function(){return M===void 0&&C(this),M};let w=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=s.getProgramParameter(x,lg)),w},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=cg++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=T,this.fragmentShader=A,this}var Cg=0,ch=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new hh(e),t.set(e,n)),n}},hh=class{constructor(e){this.id=Cg++,this.code=e,this.usedTimes=0}};function Ig(i,e,t,n,s,r,o){let a=new Ur,c=new ch,l=new Set,h=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,f=s.precision,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(M){return l.add(M),M===0?"uv":`uv${M}`}function m(M,w,L,N,V){let U=N.fog,G=V.geometry,Y=M.isMeshStandardMaterial?N.environment:null,re=(M.isMeshStandardMaterial?t:e).get(M.envMap||Y),q=re&&re.mapping===Kr?re.image.height:null,ce=g[M.type];M.precision!==null&&(f=s.getMaxPrecision(M.precision),f!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",f,"instead."));let ue=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,_e=ue!==void 0?ue.length:0,ke=0;G.morphAttributes.position!==void 0&&(ke=1),G.morphAttributes.normal!==void 0&&(ke=2),G.morphAttributes.color!==void 0&&(ke=3);let nt,$e,He,K;if(ce){let it=Kn[ce];nt=it.vertexShader,$e=it.fragmentShader}else nt=M.vertexShader,$e=M.fragmentShader,c.update(M),He=c.getVertexShaderID(M),K=c.getFragmentShaderID(M);let ie=i.getRenderTarget(),xe=i.state.buffers.depth.getReversed(),Ce=V.isInstancedMesh===!0,ge=V.isBatchedMesh===!0,Ie=!!M.map,mt=!!M.matcap,I=!!re,et=!!M.aoMap,Pe=!!M.lightMap,Ee=!!M.bumpMap,ve=!!M.normalMap,lt=!!M.displacementMap,we=!!M.emissiveMap,Ve=!!M.metalnessMap,Tt=!!M.roughnessMap,xt=M.anisotropy>0,R=M.clearcoat>0,b=M.dispersion>0,B=M.iridescence>0,j=M.sheen>0,se=M.transmission>0,Z=xt&&!!M.anisotropyMap,Te=R&&!!M.clearcoatMap,he=R&&!!M.clearcoatNormalMap,Me=R&&!!M.clearcoatRoughnessMap,E=B&&!!M.iridescenceMap,k=B&&!!M.iridescenceThicknessMap,$=j&&!!M.sheenColorMap,J=j&&!!M.sheenRoughnessMap,ne=!!M.specularMap,te=!!M.specularColorMap,pe=!!M.specularIntensityMap,P=se&&!!M.transmissionMap,ee=se&&!!M.thicknessMap,le=!!M.gradientMap,de=!!M.alphaMap,oe=M.alphaTest>0,Q=!!M.alphaHash,ye=!!M.extensions,Fe=Mn;M.toneMapped&&(ie===null||ie.isXRRenderTarget===!0)&&(Fe=i.toneMapping);let ct={shaderID:ce,shaderType:M.type,shaderName:M.name,vertexShader:nt,fragmentShader:$e,defines:M.defines,customVertexShaderID:He,customFragmentShaderID:K,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:f,batching:ge,batchingColor:ge&&V._colorsTexture!==null,instancing:Ce,instancingColor:Ce&&V.instanceColor!==null,instancingMorph:Ce&&V.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:ie===null?i.outputColorSpace:ie.isXRRenderTarget===!0?ie.texture.colorSpace:rs,alphaToCoverage:!!M.alphaToCoverage,map:Ie,matcap:mt,envMap:I,envMapMode:I&&re.mapping,envMapCubeUVHeight:q,aoMap:et,lightMap:Pe,bumpMap:Ee,normalMap:ve,displacementMap:d&&lt,emissiveMap:we,normalMapObjectSpace:ve&&M.normalMapType===ed,normalMapTangentSpace:ve&&M.normalMapType===Xc,metalnessMap:Ve,roughnessMap:Tt,anisotropy:xt,anisotropyMap:Z,clearcoat:R,clearcoatMap:Te,clearcoatNormalMap:he,clearcoatRoughnessMap:Me,dispersion:b,iridescence:B,iridescenceMap:E,iridescenceThicknessMap:k,sheen:j,sheenColorMap:$,sheenRoughnessMap:J,specularMap:ne,specularColorMap:te,specularIntensityMap:pe,transmission:se,transmissionMap:P,thicknessMap:ee,gradientMap:le,opaque:M.transparent===!1&&M.blending===is&&M.alphaToCoverage===!1,alphaMap:de,alphaTest:oe,alphaHash:Q,combine:M.combine,mapUv:Ie&&x(M.map.channel),aoMapUv:et&&x(M.aoMap.channel),lightMapUv:Pe&&x(M.lightMap.channel),bumpMapUv:Ee&&x(M.bumpMap.channel),normalMapUv:ve&&x(M.normalMap.channel),displacementMapUv:lt&&x(M.displacementMap.channel),emissiveMapUv:we&&x(M.emissiveMap.channel),metalnessMapUv:Ve&&x(M.metalnessMap.channel),roughnessMapUv:Tt&&x(M.roughnessMap.channel),anisotropyMapUv:Z&&x(M.anisotropyMap.channel),clearcoatMapUv:Te&&x(M.clearcoatMap.channel),clearcoatNormalMapUv:he&&x(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Me&&x(M.clearcoatRoughnessMap.channel),iridescenceMapUv:E&&x(M.iridescenceMap.channel),iridescenceThicknessMapUv:k&&x(M.iridescenceThicknessMap.channel),sheenColorMapUv:$&&x(M.sheenColorMap.channel),sheenRoughnessMapUv:J&&x(M.sheenRoughnessMap.channel),specularMapUv:ne&&x(M.specularMap.channel),specularColorMapUv:te&&x(M.specularColorMap.channel),specularIntensityMapUv:pe&&x(M.specularIntensityMap.channel),transmissionMapUv:P&&x(M.transmissionMap.channel),thicknessMapUv:ee&&x(M.thicknessMap.channel),alphaMapUv:de&&x(M.alphaMap.channel),vertexTangents:!!G.attributes.tangent&&(ve||xt),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,pointsUvs:V.isPoints===!0&&!!G.attributes.uv&&(Ie||de),fog:!!U,useFog:M.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:M.flatShading===!0&&M.wireframe===!1,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:xe,skinning:V.isSkinnedMesh===!0,morphTargets:G.morphAttributes.position!==void 0,morphNormals:G.morphAttributes.normal!==void 0,morphColors:G.morphAttributes.color!==void 0,morphTargetsCount:_e,morphTextureStride:ke,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:Fe,decodeVideoTexture:Ie&&M.map.isVideoTexture===!0&&je.getTransfer(M.map.colorSpace)===st,decodeVideoTextureEmissive:we&&M.emissiveMap.isVideoTexture===!0&&je.getTransfer(M.emissiveMap.colorSpace)===st,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===wn,flipSided:M.side===tn,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:ye&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ye&&M.extensions.multiDraw===!0||ge)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return ct.vertexUv1s=l.has(1),ct.vertexUv2s=l.has(2),ct.vertexUv3s=l.has(3),l.clear(),ct}function p(M){let w=[];if(M.shaderID?w.push(M.shaderID):(w.push(M.customVertexShaderID),w.push(M.customFragmentShaderID)),M.defines!==void 0)for(let L in M.defines)w.push(L),w.push(M.defines[L]);return M.isRawShaderMaterial===!1&&(v(w,M),_(w,M),w.push(i.outputColorSpace)),w.push(M.customProgramCacheKey),w.join()}function v(M,w){M.push(w.precision),M.push(w.outputColorSpace),M.push(w.envMapMode),M.push(w.envMapCubeUVHeight),M.push(w.mapUv),M.push(w.alphaMapUv),M.push(w.lightMapUv),M.push(w.aoMapUv),M.push(w.bumpMapUv),M.push(w.normalMapUv),M.push(w.displacementMapUv),M.push(w.emissiveMapUv),M.push(w.metalnessMapUv),M.push(w.roughnessMapUv),M.push(w.anisotropyMapUv),M.push(w.clearcoatMapUv),M.push(w.clearcoatNormalMapUv),M.push(w.clearcoatRoughnessMapUv),M.push(w.iridescenceMapUv),M.push(w.iridescenceThicknessMapUv),M.push(w.sheenColorMapUv),M.push(w.sheenRoughnessMapUv),M.push(w.specularMapUv),M.push(w.specularColorMapUv),M.push(w.specularIntensityMapUv),M.push(w.transmissionMapUv),M.push(w.thicknessMapUv),M.push(w.combine),M.push(w.fogExp2),M.push(w.sizeAttenuation),M.push(w.morphTargetsCount),M.push(w.morphAttributeCount),M.push(w.numDirLights),M.push(w.numPointLights),M.push(w.numSpotLights),M.push(w.numSpotLightMaps),M.push(w.numHemiLights),M.push(w.numRectAreaLights),M.push(w.numDirLightShadows),M.push(w.numPointLightShadows),M.push(w.numSpotLightShadows),M.push(w.numSpotLightShadowsWithMaps),M.push(w.numLightProbes),M.push(w.shadowMapType),M.push(w.toneMapping),M.push(w.numClippingPlanes),M.push(w.numClipIntersection),M.push(w.depthPacking)}function _(M,w){a.disableAll(),w.supportsVertexTextures&&a.enable(0),w.instancing&&a.enable(1),w.instancingColor&&a.enable(2),w.instancingMorph&&a.enable(3),w.matcap&&a.enable(4),w.envMap&&a.enable(5),w.normalMapObjectSpace&&a.enable(6),w.normalMapTangentSpace&&a.enable(7),w.clearcoat&&a.enable(8),w.iridescence&&a.enable(9),w.alphaTest&&a.enable(10),w.vertexColors&&a.enable(11),w.vertexAlphas&&a.enable(12),w.vertexUv1s&&a.enable(13),w.vertexUv2s&&a.enable(14),w.vertexUv3s&&a.enable(15),w.vertexTangents&&a.enable(16),w.anisotropy&&a.enable(17),w.alphaHash&&a.enable(18),w.batching&&a.enable(19),w.dispersion&&a.enable(20),w.batchingColor&&a.enable(21),w.gradientMap&&a.enable(22),M.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),M.push(a.mask)}function y(M){let w=g[M.type],L;if(w){let N=Kn[w];L=ud.clone(N.uniforms)}else L=M.uniforms;return L}function T(M,w){let L;for(let N=0,V=h.length;N<V;N++){let U=h[N];if(U.cacheKey===w){L=U,++L.usedTimes;break}}return L===void 0&&(L=new Rg(i,w,M,r),h.push(L)),L}function A(M){if(--M.usedTimes===0){let w=h.indexOf(M);h[w]=h[h.length-1],h.pop(),M.destroy()}}function C(M){c.remove(M)}function D(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:y,acquireProgram:T,releaseProgram:A,releaseShaderCache:C,programs:h,dispose:D}}function Pg(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Lg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Dd(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function kd(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(u,d,f,g,x,m){let p=i[e];return p===void 0?(p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:x,group:m},i[e]=p):(p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=x,p.group=m),e++,p}function a(u,d,f,g,x,m){let p=o(u,d,f,g,x,m);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):t.push(p)}function c(u,d,f,g,x,m){let p=o(u,d,f,g,x,m);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):t.unshift(p)}function l(u,d){t.length>1&&t.sort(u||Lg),n.length>1&&n.sort(d||Dd),s.length>1&&s.sort(d||Dd)}function h(){for(let u=e,d=i.length;u<d;u++){let f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function Dg(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new kd,i.set(n,[o])):s>=r.length?(o=new kd,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function kg(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new O,color:new De};break;case"SpotLight":t={position:new O,direction:new O,color:new De,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new De,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new De,groundColor:new De};break;case"RectAreaLight":t={color:new De,position:new O,halfWidth:new O,halfHeight:new O};break}return i[e.id]=t,t}}}function Ug(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ge};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ge};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ge,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Ng=0;function Fg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function zg(i){let e=new kg,t=Ug(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new O);let s=new O,r=new Ye,o=new Ye;function a(l){let h=0,u=0,d=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let f=0,g=0,x=0,m=0,p=0,v=0,_=0,y=0,T=0,A=0,C=0;l.sort(Fg);for(let M=0,w=l.length;M<w;M++){let L=l[M],N=L.color,V=L.intensity,U=L.distance,G=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)h+=N.r*V,u+=N.g*V,d+=N.b*V;else if(L.isLightProbe){for(let Y=0;Y<9;Y++)n.probe[Y].addScaledVector(L.sh.coefficients[Y],V);C++}else if(L.isDirectionalLight){let Y=e.get(L);if(Y.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let re=L.shadow,q=t.get(L);q.shadowIntensity=re.intensity,q.shadowBias=re.bias,q.shadowNormalBias=re.normalBias,q.shadowRadius=re.radius,q.shadowMapSize=re.mapSize,n.directionalShadow[f]=q,n.directionalShadowMap[f]=G,n.directionalShadowMatrix[f]=L.shadow.matrix,v++}n.directional[f]=Y,f++}else if(L.isSpotLight){let Y=e.get(L);Y.position.setFromMatrixPosition(L.matrixWorld),Y.color.copy(N).multiplyScalar(V),Y.distance=U,Y.coneCos=Math.cos(L.angle),Y.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),Y.decay=L.decay,n.spot[x]=Y;let re=L.shadow;if(L.map&&(n.spotLightMap[T]=L.map,T++,re.updateMatrices(L),L.castShadow&&A++),n.spotLightMatrix[x]=re.matrix,L.castShadow){let q=t.get(L);q.shadowIntensity=re.intensity,q.shadowBias=re.bias,q.shadowNormalBias=re.normalBias,q.shadowRadius=re.radius,q.shadowMapSize=re.mapSize,n.spotShadow[x]=q,n.spotShadowMap[x]=G,y++}x++}else if(L.isRectAreaLight){let Y=e.get(L);Y.color.copy(N).multiplyScalar(V),Y.halfWidth.set(L.width*.5,0,0),Y.halfHeight.set(0,L.height*.5,0),n.rectArea[m]=Y,m++}else if(L.isPointLight){let Y=e.get(L);if(Y.color.copy(L.color).multiplyScalar(L.intensity),Y.distance=L.distance,Y.decay=L.decay,L.castShadow){let re=L.shadow,q=t.get(L);q.shadowIntensity=re.intensity,q.shadowBias=re.bias,q.shadowNormalBias=re.normalBias,q.shadowRadius=re.radius,q.shadowMapSize=re.mapSize,q.shadowCameraNear=re.camera.near,q.shadowCameraFar=re.camera.far,n.pointShadow[g]=q,n.pointShadowMap[g]=G,n.pointShadowMatrix[g]=L.shadow.matrix,_++}n.point[g]=Y,g++}else if(L.isHemisphereLight){let Y=e.get(L);Y.skyColor.copy(L.color).multiplyScalar(V),Y.groundColor.copy(L.groundColor).multiplyScalar(V),n.hemi[p]=Y,p++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=fe.LTC_FLOAT_1,n.rectAreaLTC2=fe.LTC_FLOAT_2):(n.rectAreaLTC1=fe.LTC_HALF_1,n.rectAreaLTC2=fe.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let D=n.hash;(D.directionalLength!==f||D.pointLength!==g||D.spotLength!==x||D.rectAreaLength!==m||D.hemiLength!==p||D.numDirectionalShadows!==v||D.numPointShadows!==_||D.numSpotShadows!==y||D.numSpotMaps!==T||D.numLightProbes!==C)&&(n.directional.length=f,n.spot.length=x,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=y+T-A,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=C,D.directionalLength=f,D.pointLength=g,D.spotLength=x,D.rectAreaLength=m,D.hemiLength=p,D.numDirectionalShadows=v,D.numPointShadows=_,D.numSpotShadows=y,D.numSpotMaps=T,D.numLightProbes=C,n.version=Ng++)}function c(l,h){let u=0,d=0,f=0,g=0,x=0,m=h.matrixWorldInverse;for(let p=0,v=l.length;p<v;p++){let _=l[p];if(_.isDirectionalLight){let y=n.directional[u];y.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(m),u++}else if(_.isSpotLight){let y=n.spot[f];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(m),y.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(m),f++}else if(_.isRectAreaLight){let y=n.rectArea[g];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(m),o.identity(),r.copy(_.matrixWorld),r.premultiply(m),o.extractRotation(r),y.halfWidth.set(_.width*.5,0,0),y.halfHeight.set(0,_.height*.5,0),y.halfWidth.applyMatrix4(o),y.halfHeight.applyMatrix4(o),g++}else if(_.isPointLight){let y=n.point[d];y.position.setFromMatrixPosition(_.matrixWorld),y.position.applyMatrix4(m),d++}else if(_.isHemisphereLight){let y=n.hemi[x];y.direction.setFromMatrixPosition(_.matrixWorld),y.direction.transformDirection(m),x++}}}return{setup:a,setupView:c,state:n}}function Ud(i){let e=new zg(i),t=[],n=[];function s(h){l.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function c(h){e.setupView(t,h)}let l={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function Og(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Ud(i),e.set(s,[a])):r>=o.length?(a=new Ud(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Bg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Vg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Gg(i,e,t){let n=new js,s=new Ge,r=new Ge,o=new ht,a=new aa({depthPacking:Ku}),c=new la,l={},h=t.maxTextureSize,u={[fi]:tn,[tn]:fi,[wn]:wn},d=new Zt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ge},radius:{value:4}},vertexShader:Bg,fragmentShader:Vg}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let g=new Pt;g.setAttribute("position",new Ut(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new wt(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Uc;let p=this.type;this.render=function(A,C,D){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;let M=i.getRenderTarget(),w=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),N=i.state;N.setBlending(gi),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let V=p!==Qn&&this.type===Qn,U=p===Qn&&this.type!==Qn;for(let G=0,Y=A.length;G<Y;G++){let re=A[G],q=re.shadow;if(q===void 0){console.warn("THREE.WebGLShadowMap:",re,"has no shadow.");continue}if(q.autoUpdate===!1&&q.needsUpdate===!1)continue;s.copy(q.mapSize);let ce=q.getFrameExtents();if(s.multiply(ce),r.copy(q.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ce.x),s.x=r.x*ce.x,q.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ce.y),s.y=r.y*ce.y,q.mapSize.y=r.y)),q.map===null||V===!0||U===!0){let _e=this.type!==Qn?{minFilter:ln,magFilter:ln}:{};q.map!==null&&q.map.dispose(),q.map=new pn(s.x,s.y,_e),q.map.texture.name=re.name+".shadowMap",q.camera.updateProjectionMatrix()}i.setRenderTarget(q.map),i.clear();let ue=q.getViewportCount();for(let _e=0;_e<ue;_e++){let ke=q.getViewport(_e);o.set(r.x*ke.x,r.y*ke.y,r.x*ke.z,r.y*ke.w),N.viewport(o),q.updateMatrices(re,_e),n=q.getFrustum(),y(C,D,q.camera,re,this.type)}q.isPointLightShadow!==!0&&this.type===Qn&&v(q,D),q.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(M,w,L)};function v(A,C){let D=e.update(x);d.defines.VSM_SAMPLES!==A.blurSamples&&(d.defines.VSM_SAMPLES=A.blurSamples,f.defines.VSM_SAMPLES=A.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new pn(s.x,s.y)),d.uniforms.shadow_pass.value=A.map.texture,d.uniforms.resolution.value=A.mapSize,d.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(C,null,D,d,x,null),f.uniforms.shadow_pass.value=A.mapPass.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(C,null,D,f,x,null)}function _(A,C,D,M){let w=null,L=D.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(L!==void 0)w=L;else if(w=D.isPointLight===!0?c:a,i.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let N=w.uuid,V=C.uuid,U=l[N];U===void 0&&(U={},l[N]=U);let G=U[V];G===void 0&&(G=w.clone(),U[V]=G,C.addEventListener("dispose",T)),w=G}if(w.visible=C.visible,w.wireframe=C.wireframe,M===Qn?w.side=C.shadowSide!==null?C.shadowSide:C.side:w.side=C.shadowSide!==null?C.shadowSide:u[C.side],w.alphaMap=C.alphaMap,w.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,w.map=C.map,w.clipShadows=C.clipShadows,w.clippingPlanes=C.clippingPlanes,w.clipIntersection=C.clipIntersection,w.displacementMap=C.displacementMap,w.displacementScale=C.displacementScale,w.displacementBias=C.displacementBias,w.wireframeLinewidth=C.wireframeLinewidth,w.linewidth=C.linewidth,D.isPointLight===!0&&w.isMeshDistanceMaterial===!0){let N=i.properties.get(w);N.light=D}return w}function y(A,C,D,M,w){if(A.visible===!1)return;if(A.layers.test(C.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&w===Qn)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,A.matrixWorld);let V=e.update(A),U=A.material;if(Array.isArray(U)){let G=V.groups;for(let Y=0,re=G.length;Y<re;Y++){let q=G[Y],ce=U[q.materialIndex];if(ce&&ce.visible){let ue=_(A,ce,M,w);A.onBeforeShadow(i,A,C,D,V,ue,q),i.renderBufferDirect(D,null,V,ue,A,q),A.onAfterShadow(i,A,C,D,V,ue,q)}}}else if(U.visible){let G=_(A,U,M,w);A.onBeforeShadow(i,A,C,D,V,G,null),i.renderBufferDirect(D,null,V,G,A,null),A.onAfterShadow(i,A,C,D,V,G,null)}}let N=A.children;for(let V=0,U=N.length;V<U;V++)y(N[V],C,D,M,w)}function T(A){A.target.removeEventListener("dispose",T);for(let D in l){let M=l[D],w=A.target.uuid;w in M&&(M[w].dispose(),delete M[w])}}}var Hg={[wa]:Ma,[Sa]:Aa,[Ta]:Ra,[ss]:Ea,[Ma]:wa,[Aa]:Sa,[Ra]:Ta,[Ea]:ss};function Wg(i,e){function t(){let P=!1,ee=new ht,le=null,de=new ht(0,0,0,0);return{setMask:function(oe){le!==oe&&!P&&(i.colorMask(oe,oe,oe,oe),le=oe)},setLocked:function(oe){P=oe},setClear:function(oe,Q,ye,Fe,ct){ct===!0&&(oe*=Fe,Q*=Fe,ye*=Fe),ee.set(oe,Q,ye,Fe),de.equals(ee)===!1&&(i.clearColor(oe,Q,ye,Fe),de.copy(ee))},reset:function(){P=!1,le=null,de.set(-1,0,0,0)}}}function n(){let P=!1,ee=!1,le=null,de=null,oe=null;return{setReversed:function(Q){if(ee!==Q){let ye=e.get("EXT_clip_control");Q?ye.clipControlEXT(ye.LOWER_LEFT_EXT,ye.ZERO_TO_ONE_EXT):ye.clipControlEXT(ye.LOWER_LEFT_EXT,ye.NEGATIVE_ONE_TO_ONE_EXT),ee=Q;let Fe=oe;oe=null,this.setClear(Fe)}},getReversed:function(){return ee},setTest:function(Q){Q?ie(i.DEPTH_TEST):xe(i.DEPTH_TEST)},setMask:function(Q){le!==Q&&!P&&(i.depthMask(Q),le=Q)},setFunc:function(Q){if(ee&&(Q=Hg[Q]),de!==Q){switch(Q){case wa:i.depthFunc(i.NEVER);break;case Ma:i.depthFunc(i.ALWAYS);break;case Sa:i.depthFunc(i.LESS);break;case ss:i.depthFunc(i.LEQUAL);break;case Ta:i.depthFunc(i.EQUAL);break;case Ea:i.depthFunc(i.GEQUAL);break;case Aa:i.depthFunc(i.GREATER);break;case Ra:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}de=Q}},setLocked:function(Q){P=Q},setClear:function(Q){oe!==Q&&(ee&&(Q=1-Q),i.clearDepth(Q),oe=Q)},reset:function(){P=!1,le=null,de=null,oe=null,ee=!1}}}function s(){let P=!1,ee=null,le=null,de=null,oe=null,Q=null,ye=null,Fe=null,ct=null;return{setTest:function(it){P||(it?ie(i.STENCIL_TEST):xe(i.STENCIL_TEST))},setMask:function(it){ee!==it&&!P&&(i.stencilMask(it),ee=it)},setFunc:function(it,ni,Xn){(le!==it||de!==ni||oe!==Xn)&&(i.stencilFunc(it,ni,Xn),le=it,de=ni,oe=Xn)},setOp:function(it,ni,Xn){(Q!==it||ye!==ni||Fe!==Xn)&&(i.stencilOp(it,ni,Xn),Q=it,ye=ni,Fe=Xn)},setLocked:function(it){P=it},setClear:function(it){ct!==it&&(i.clearStencil(it),ct=it)},reset:function(){P=!1,ee=null,le=null,de=null,oe=null,Q=null,ye=null,Fe=null,ct=null}}}let r=new t,o=new n,a=new s,c=new WeakMap,l=new WeakMap,h={},u={},d=new WeakMap,f=[],g=null,x=!1,m=null,p=null,v=null,_=null,y=null,T=null,A=null,C=new De(0,0,0),D=0,M=!1,w=null,L=null,N=null,V=null,U=null,G=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Y=!1,re=0,q=i.getParameter(i.VERSION);q.indexOf("WebGL")!==-1?(re=parseFloat(/^WebGL (\d)/.exec(q)[1]),Y=re>=1):q.indexOf("OpenGL ES")!==-1&&(re=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),Y=re>=2);let ce=null,ue={},_e=i.getParameter(i.SCISSOR_BOX),ke=i.getParameter(i.VIEWPORT),nt=new ht().fromArray(_e),$e=new ht().fromArray(ke);function He(P,ee,le,de){let oe=new Uint8Array(4),Q=i.createTexture();i.bindTexture(P,Q),i.texParameteri(P,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(P,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ye=0;ye<le;ye++)P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY?i.texImage3D(ee,0,i.RGBA,1,1,de,0,i.RGBA,i.UNSIGNED_BYTE,oe):i.texImage2D(ee+ye,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,oe);return Q}let K={};K[i.TEXTURE_2D]=He(i.TEXTURE_2D,i.TEXTURE_2D,1),K[i.TEXTURE_CUBE_MAP]=He(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),K[i.TEXTURE_2D_ARRAY]=He(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),K[i.TEXTURE_3D]=He(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ie(i.DEPTH_TEST),o.setFunc(ss),Ee(!1),ve(kc),ie(i.CULL_FACE),et(gi);function ie(P){h[P]!==!0&&(i.enable(P),h[P]=!0)}function xe(P){h[P]!==!1&&(i.disable(P),h[P]=!1)}function Ce(P,ee){return u[P]!==ee?(i.bindFramebuffer(P,ee),u[P]=ee,P===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=ee),P===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=ee),!0):!1}function ge(P,ee){let le=f,de=!1;if(P){le=d.get(ee),le===void 0&&(le=[],d.set(ee,le));let oe=P.textures;if(le.length!==oe.length||le[0]!==i.COLOR_ATTACHMENT0){for(let Q=0,ye=oe.length;Q<ye;Q++)le[Q]=i.COLOR_ATTACHMENT0+Q;le.length=oe.length,de=!0}}else le[0]!==i.BACK&&(le[0]=i.BACK,de=!0);de&&i.drawBuffers(le)}function Ie(P){return g!==P?(i.useProgram(P),g=P,!0):!1}let mt={[Jn]:i.FUNC_ADD,[Au]:i.FUNC_SUBTRACT,[Ru]:i.FUNC_REVERSE_SUBTRACT};mt[Cu]=i.MIN,mt[Iu]=i.MAX;let I={[Pu]:i.ZERO,[va]:i.ONE,[Lu]:i.SRC_COLOR,[Jo]:i.SRC_ALPHA,[zu]:i.SRC_ALPHA_SATURATE,[Nu]:i.DST_COLOR,[ku]:i.DST_ALPHA,[Du]:i.ONE_MINUS_SRC_COLOR,[Ws]:i.ONE_MINUS_SRC_ALPHA,[Fu]:i.ONE_MINUS_DST_COLOR,[Uu]:i.ONE_MINUS_DST_ALPHA,[Ou]:i.CONSTANT_COLOR,[Bu]:i.ONE_MINUS_CONSTANT_COLOR,[Vu]:i.CONSTANT_ALPHA,[Gu]:i.ONE_MINUS_CONSTANT_ALPHA};function et(P,ee,le,de,oe,Q,ye,Fe,ct,it){if(P===gi){x===!0&&(xe(i.BLEND),x=!1);return}if(x===!1&&(ie(i.BLEND),x=!0),P!==_a){if(P!==m||it!==M){if((p!==Jn||y!==Jn)&&(i.blendEquation(i.FUNC_ADD),p=Jn,y=Jn),it)switch(P){case is:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qr:i.blendFunc(i.ONE,i.ONE);break;case Nc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Fc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}else switch(P){case is:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Nc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Fc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}v=null,_=null,T=null,A=null,C.set(0,0,0),D=0,m=P,M=it}return}oe=oe||ee,Q=Q||le,ye=ye||de,(ee!==p||oe!==y)&&(i.blendEquationSeparate(mt[ee],mt[oe]),p=ee,y=oe),(le!==v||de!==_||Q!==T||ye!==A)&&(i.blendFuncSeparate(I[le],I[de],I[Q],I[ye]),v=le,_=de,T=Q,A=ye),(Fe.equals(C)===!1||ct!==D)&&(i.blendColor(Fe.r,Fe.g,Fe.b,ct),C.copy(Fe),D=ct),m=P,M=!1}function Pe(P,ee){P.side===wn?xe(i.CULL_FACE):ie(i.CULL_FACE);let le=P.side===tn;ee&&(le=!le),Ee(le),P.blending===is&&P.transparent===!1?et(gi):et(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),o.setFunc(P.depthFunc),o.setTest(P.depthTest),o.setMask(P.depthWrite),r.setMask(P.colorWrite);let de=P.stencilWrite;a.setTest(de),de&&(a.setMask(P.stencilWriteMask),a.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),a.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),we(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?ie(i.SAMPLE_ALPHA_TO_COVERAGE):xe(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ee(P){w!==P&&(P?i.frontFace(i.CW):i.frontFace(i.CCW),w=P)}function ve(P){P!==Tu?(ie(i.CULL_FACE),P!==L&&(P===kc?i.cullFace(i.BACK):P===Eu?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):xe(i.CULL_FACE),L=P}function lt(P){P!==N&&(Y&&i.lineWidth(P),N=P)}function we(P,ee,le){P?(ie(i.POLYGON_OFFSET_FILL),(V!==ee||U!==le)&&(i.polygonOffset(ee,le),V=ee,U=le)):xe(i.POLYGON_OFFSET_FILL)}function Ve(P){P?ie(i.SCISSOR_TEST):xe(i.SCISSOR_TEST)}function Tt(P){P===void 0&&(P=i.TEXTURE0+G-1),ce!==P&&(i.activeTexture(P),ce=P)}function xt(P,ee,le){le===void 0&&(ce===null?le=i.TEXTURE0+G-1:le=ce);let de=ue[le];de===void 0&&(de={type:void 0,texture:void 0},ue[le]=de),(de.type!==P||de.texture!==ee)&&(ce!==le&&(i.activeTexture(le),ce=le),i.bindTexture(P,ee||K[P]),de.type=P,de.texture=ee)}function R(){let P=ue[ce];P!==void 0&&P.type!==void 0&&(i.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function b(){try{i.compressedTexImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function B(){try{i.compressedTexImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function j(){try{i.texSubImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function se(){try{i.texSubImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Z(){try{i.compressedTexSubImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Te(){try{i.compressedTexSubImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function he(){try{i.texStorage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Me(){try{i.texStorage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function E(){try{i.texImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function k(){try{i.texImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function $(P){nt.equals(P)===!1&&(i.scissor(P.x,P.y,P.z,P.w),nt.copy(P))}function J(P){$e.equals(P)===!1&&(i.viewport(P.x,P.y,P.z,P.w),$e.copy(P))}function ne(P,ee){let le=l.get(ee);le===void 0&&(le=new WeakMap,l.set(ee,le));let de=le.get(P);de===void 0&&(de=i.getUniformBlockIndex(ee,P.name),le.set(P,de))}function te(P,ee){let de=l.get(ee).get(P);c.get(ee)!==de&&(i.uniformBlockBinding(ee,de,P.__bindingPointIndex),c.set(ee,de))}function pe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},ce=null,ue={},u={},d=new WeakMap,f=[],g=null,x=!1,m=null,p=null,v=null,_=null,y=null,T=null,A=null,C=new De(0,0,0),D=0,M=!1,w=null,L=null,N=null,V=null,U=null,nt.set(0,0,i.canvas.width,i.canvas.height),$e.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ie,disable:xe,bindFramebuffer:Ce,drawBuffers:ge,useProgram:Ie,setBlending:et,setMaterial:Pe,setFlipSided:Ee,setCullFace:ve,setLineWidth:lt,setPolygonOffset:we,setScissorTest:Ve,activeTexture:Tt,bindTexture:xt,unbindTexture:R,compressedTexImage2D:b,compressedTexImage3D:B,texImage2D:E,texImage3D:k,updateUBOMapping:ne,uniformBlockBinding:te,texStorage2D:he,texStorage3D:Me,texSubImage2D:j,texSubImage3D:se,compressedTexSubImage2D:Z,compressedTexSubImage3D:Te,scissor:$,viewport:J,reset:pe}}function Xg(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ge,h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,b){return f?new OffscreenCanvas(R,b):Dr("canvas")}function x(R,b,B){let j=1,se=xt(R);if((se.width>B||se.height>B)&&(j=B/Math.max(se.width,se.height)),j<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let Z=Math.floor(j*se.width),Te=Math.floor(j*se.height);u===void 0&&(u=g(Z,Te));let he=b?g(Z,Te):u;return he.width=Z,he.height=Te,he.getContext("2d").drawImage(R,0,0,Z,Te),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+se.width+"x"+se.height+") to ("+Z+"x"+Te+")."),he}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+se.width+"x"+se.height+")."),R;return R}function m(R){return R.generateMipmaps}function p(R){i.generateMipmap(R)}function v(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function _(R,b,B,j,se=!1){if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let Z=b;if(b===i.RED&&(B===i.FLOAT&&(Z=i.R32F),B===i.HALF_FLOAT&&(Z=i.R16F),B===i.UNSIGNED_BYTE&&(Z=i.R8)),b===i.RED_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.R8UI),B===i.UNSIGNED_SHORT&&(Z=i.R16UI),B===i.UNSIGNED_INT&&(Z=i.R32UI),B===i.BYTE&&(Z=i.R8I),B===i.SHORT&&(Z=i.R16I),B===i.INT&&(Z=i.R32I)),b===i.RG&&(B===i.FLOAT&&(Z=i.RG32F),B===i.HALF_FLOAT&&(Z=i.RG16F),B===i.UNSIGNED_BYTE&&(Z=i.RG8)),b===i.RG_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.RG8UI),B===i.UNSIGNED_SHORT&&(Z=i.RG16UI),B===i.UNSIGNED_INT&&(Z=i.RG32UI),B===i.BYTE&&(Z=i.RG8I),B===i.SHORT&&(Z=i.RG16I),B===i.INT&&(Z=i.RG32I)),b===i.RGB_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),B===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),B===i.UNSIGNED_INT&&(Z=i.RGB32UI),B===i.BYTE&&(Z=i.RGB8I),B===i.SHORT&&(Z=i.RGB16I),B===i.INT&&(Z=i.RGB32I)),b===i.RGBA_INTEGER&&(B===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),B===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),B===i.UNSIGNED_INT&&(Z=i.RGBA32UI),B===i.BYTE&&(Z=i.RGBA8I),B===i.SHORT&&(Z=i.RGBA16I),B===i.INT&&(Z=i.RGBA32I)),b===i.RGB&&(B===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),B===i.UNSIGNED_INT_10F_11F_11F_REV&&(Z=i.R11F_G11F_B10F)),b===i.RGBA){let Te=se?Pr:je.getTransfer(j);B===i.FLOAT&&(Z=i.RGBA32F),B===i.HALF_FLOAT&&(Z=i.RGBA16F),B===i.UNSIGNED_BYTE&&(Z=Te===st?i.SRGB8_ALPHA8:i.RGBA8),B===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),B===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function y(R,b){let B;return R?b===null||b===zi||b===er?B=i.DEPTH24_STENCIL8:b===zn?B=i.DEPTH32F_STENCIL8:b===Ks&&(B=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===zi||b===er?B=i.DEPTH_COMPONENT24:b===zn?B=i.DEPTH_COMPONENT32F:b===Ks&&(B=i.DEPTH_COMPONENT16),B}function T(R,b){return m(R)===!0||R.isFramebufferTexture&&R.minFilter!==ln&&R.minFilter!==Un?Math.log2(Math.max(b.width,b.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?b.mipmaps.length:1}function A(R){let b=R.target;b.removeEventListener("dispose",A),D(b),b.isVideoTexture&&h.delete(b)}function C(R){let b=R.target;b.removeEventListener("dispose",C),w(b)}function D(R){let b=n.get(R);if(b.__webglInit===void 0)return;let B=R.source,j=d.get(B);if(j){let se=j[b.__cacheKey];se.usedTimes--,se.usedTimes===0&&M(R),Object.keys(j).length===0&&d.delete(B)}n.remove(R)}function M(R){let b=n.get(R);i.deleteTexture(b.__webglTexture);let B=R.source,j=d.get(B);delete j[b.__cacheKey],o.memory.textures--}function w(R){let b=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(b.__webglFramebuffer[j]))for(let se=0;se<b.__webglFramebuffer[j].length;se++)i.deleteFramebuffer(b.__webglFramebuffer[j][se]);else i.deleteFramebuffer(b.__webglFramebuffer[j]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[j])}else{if(Array.isArray(b.__webglFramebuffer))for(let j=0;j<b.__webglFramebuffer.length;j++)i.deleteFramebuffer(b.__webglFramebuffer[j]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let j=0;j<b.__webglColorRenderbuffer.length;j++)b.__webglColorRenderbuffer[j]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[j]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let B=R.textures;for(let j=0,se=B.length;j<se;j++){let Z=n.get(B[j]);Z.__webglTexture&&(i.deleteTexture(Z.__webglTexture),o.memory.textures--),n.remove(B[j])}n.remove(R)}let L=0;function N(){L=0}function V(){let R=L;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),L+=1,R}function U(R){let b=[];return b.push(R.wrapS),b.push(R.wrapT),b.push(R.wrapR||0),b.push(R.magFilter),b.push(R.minFilter),b.push(R.anisotropy),b.push(R.internalFormat),b.push(R.format),b.push(R.type),b.push(R.generateMipmaps),b.push(R.premultiplyAlpha),b.push(R.flipY),b.push(R.unpackAlignment),b.push(R.colorSpace),b.join()}function G(R,b){let B=n.get(R);if(R.isVideoTexture&&Ve(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&B.__version!==R.version){let j=R.image;if(j===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(j.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{K(B,R,b);return}}else R.isExternalTexture&&(B.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,B.__webglTexture,i.TEXTURE0+b)}function Y(R,b){let B=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&B.__version!==R.version){K(B,R,b);return}t.bindTexture(i.TEXTURE_2D_ARRAY,B.__webglTexture,i.TEXTURE0+b)}function re(R,b){let B=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&B.__version!==R.version){K(B,R,b);return}t.bindTexture(i.TEXTURE_3D,B.__webglTexture,i.TEXTURE0+b)}function q(R,b){let B=n.get(R);if(R.version>0&&B.__version!==R.version){ie(B,R,b);return}t.bindTexture(i.TEXTURE_CUBE_MAP,B.__webglTexture,i.TEXTURE0+b)}let ce={[Xs]:i.REPEAT,[Pi]:i.CLAMP_TO_EDGE,[jo]:i.MIRRORED_REPEAT},ue={[ln]:i.NEAREST,[ju]:i.NEAREST_MIPMAP_NEAREST,[eo]:i.NEAREST_MIPMAP_LINEAR,[Un]:i.LINEAR,[Pa]:i.LINEAR_MIPMAP_NEAREST,[Fi]:i.LINEAR_MIPMAP_LINEAR},_e={[td]:i.NEVER,[ad]:i.ALWAYS,[nd]:i.LESS,[qc]:i.LEQUAL,[id]:i.EQUAL,[od]:i.GEQUAL,[sd]:i.GREATER,[rd]:i.NOTEQUAL};function ke(R,b){if(b.type===zn&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===Un||b.magFilter===Pa||b.magFilter===eo||b.magFilter===Fi||b.minFilter===Un||b.minFilter===Pa||b.minFilter===eo||b.minFilter===Fi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,ce[b.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,ce[b.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,ce[b.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,ue[b.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,ue[b.minFilter]),b.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,_e[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===ln||b.minFilter!==eo&&b.minFilter!==Fi||b.type===zn&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){let B=e.get("EXT_texture_filter_anisotropic");i.texParameterf(R,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function nt(R,b){let B=!1;R.__webglInit===void 0&&(R.__webglInit=!0,b.addEventListener("dispose",A));let j=b.source,se=d.get(j);se===void 0&&(se={},d.set(j,se));let Z=U(b);if(Z!==R.__cacheKey){se[Z]===void 0&&(se[Z]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,B=!0),se[Z].usedTimes++;let Te=se[R.__cacheKey];Te!==void 0&&(se[R.__cacheKey].usedTimes--,Te.usedTimes===0&&M(b)),R.__cacheKey=Z,R.__webglTexture=se[Z].texture}return B}function $e(R,b,B){return Math.floor(Math.floor(R/B)/b)}function He(R,b,B,j){let Z=R.updateRanges;if(Z.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,b.width,b.height,B,j,b.data);else{Z.sort((k,$)=>k.start-$.start);let Te=0;for(let k=1;k<Z.length;k++){let $=Z[Te],J=Z[k],ne=$.start+$.count,te=$e(J.start,b.width,4),pe=$e($.start,b.width,4);J.start<=ne+1&&te===pe&&$e(J.start+J.count-1,b.width,4)===te?$.count=Math.max($.count,J.start+J.count-$.start):(++Te,Z[Te]=J)}Z.length=Te+1;let he=i.getParameter(i.UNPACK_ROW_LENGTH),Me=i.getParameter(i.UNPACK_SKIP_PIXELS),E=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,b.width);for(let k=0,$=Z.length;k<$;k++){let J=Z[k],ne=Math.floor(J.start/4),te=Math.ceil(J.count/4),pe=ne%b.width,P=Math.floor(ne/b.width),ee=te,le=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,pe),i.pixelStorei(i.UNPACK_SKIP_ROWS,P),t.texSubImage2D(i.TEXTURE_2D,0,pe,P,ee,le,B,j,b.data)}R.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,he),i.pixelStorei(i.UNPACK_SKIP_PIXELS,Me),i.pixelStorei(i.UNPACK_SKIP_ROWS,E)}}function K(R,b,B){let j=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(j=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(j=i.TEXTURE_3D);let se=nt(R,b),Z=b.source;t.bindTexture(j,R.__webglTexture,i.TEXTURE0+B);let Te=n.get(Z);if(Z.version!==Te.__version||se===!0){t.activeTexture(i.TEXTURE0+B);let he=je.getPrimaries(je.workingColorSpace),Me=b.colorSpace===xi?null:je.getPrimaries(b.colorSpace),E=b.colorSpace===xi||he===Me?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,E);let k=x(b.image,!1,s.maxTextureSize);k=Tt(b,k);let $=r.convert(b.format,b.colorSpace),J=r.convert(b.type),ne=_(b.internalFormat,$,J,b.colorSpace,b.isVideoTexture);ke(j,b);let te,pe=b.mipmaps,P=b.isVideoTexture!==!0,ee=Te.__version===void 0||se===!0,le=Z.dataReady,de=T(b,k);if(b.isDepthTexture)ne=y(b.format===tr,b.type),ee&&(P?t.texStorage2D(i.TEXTURE_2D,1,ne,k.width,k.height):t.texImage2D(i.TEXTURE_2D,0,ne,k.width,k.height,0,$,J,null));else if(b.isDataTexture)if(pe.length>0){P&&ee&&t.texStorage2D(i.TEXTURE_2D,de,ne,pe[0].width,pe[0].height);for(let oe=0,Q=pe.length;oe<Q;oe++)te=pe[oe],P?le&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,te.width,te.height,$,J,te.data):t.texImage2D(i.TEXTURE_2D,oe,ne,te.width,te.height,0,$,J,te.data);b.generateMipmaps=!1}else P?(ee&&t.texStorage2D(i.TEXTURE_2D,de,ne,k.width,k.height),le&&He(b,k,$,J)):t.texImage2D(i.TEXTURE_2D,0,ne,k.width,k.height,0,$,J,k.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){P&&ee&&t.texStorage3D(i.TEXTURE_2D_ARRAY,de,ne,pe[0].width,pe[0].height,k.depth);for(let oe=0,Q=pe.length;oe<Q;oe++)if(te=pe[oe],b.format!==Sn)if($!==null)if(P){if(le)if(b.layerUpdates.size>0){let ye=Qc(te.width,te.height,b.format,b.type);for(let Fe of b.layerUpdates){let ct=te.data.subarray(Fe*ye/te.data.BYTES_PER_ELEMENT,(Fe+1)*ye/te.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,Fe,te.width,te.height,1,$,ct)}b.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,0,te.width,te.height,k.depth,$,te.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,oe,ne,te.width,te.height,k.depth,0,te.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else P?le&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,oe,0,0,0,te.width,te.height,k.depth,$,J,te.data):t.texImage3D(i.TEXTURE_2D_ARRAY,oe,ne,te.width,te.height,k.depth,0,$,J,te.data)}else{P&&ee&&t.texStorage2D(i.TEXTURE_2D,de,ne,pe[0].width,pe[0].height);for(let oe=0,Q=pe.length;oe<Q;oe++)te=pe[oe],b.format!==Sn?$!==null?P?le&&t.compressedTexSubImage2D(i.TEXTURE_2D,oe,0,0,te.width,te.height,$,te.data):t.compressedTexImage2D(i.TEXTURE_2D,oe,ne,te.width,te.height,0,te.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):P?le&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,te.width,te.height,$,J,te.data):t.texImage2D(i.TEXTURE_2D,oe,ne,te.width,te.height,0,$,J,te.data)}else if(b.isDataArrayTexture)if(P){if(ee&&t.texStorage3D(i.TEXTURE_2D_ARRAY,de,ne,k.width,k.height,k.depth),le)if(b.layerUpdates.size>0){let oe=Qc(k.width,k.height,b.format,b.type);for(let Q of b.layerUpdates){let ye=k.data.subarray(Q*oe/k.data.BYTES_PER_ELEMENT,(Q+1)*oe/k.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Q,k.width,k.height,1,$,J,ye)}b.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,k.width,k.height,k.depth,$,J,k.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,ne,k.width,k.height,k.depth,0,$,J,k.data);else if(b.isData3DTexture)P?(ee&&t.texStorage3D(i.TEXTURE_3D,de,ne,k.width,k.height,k.depth),le&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,k.width,k.height,k.depth,$,J,k.data)):t.texImage3D(i.TEXTURE_3D,0,ne,k.width,k.height,k.depth,0,$,J,k.data);else if(b.isFramebufferTexture){if(ee)if(P)t.texStorage2D(i.TEXTURE_2D,de,ne,k.width,k.height);else{let oe=k.width,Q=k.height;for(let ye=0;ye<de;ye++)t.texImage2D(i.TEXTURE_2D,ye,ne,oe,Q,0,$,J,null),oe>>=1,Q>>=1}}else if(pe.length>0){if(P&&ee){let oe=xt(pe[0]);t.texStorage2D(i.TEXTURE_2D,de,ne,oe.width,oe.height)}for(let oe=0,Q=pe.length;oe<Q;oe++)te=pe[oe],P?le&&t.texSubImage2D(i.TEXTURE_2D,oe,0,0,$,J,te):t.texImage2D(i.TEXTURE_2D,oe,ne,$,J,te);b.generateMipmaps=!1}else if(P){if(ee){let oe=xt(k);t.texStorage2D(i.TEXTURE_2D,de,ne,oe.width,oe.height)}le&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,$,J,k)}else t.texImage2D(i.TEXTURE_2D,0,ne,$,J,k);m(b)&&p(j),Te.__version=Z.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function ie(R,b,B){if(b.image.length!==6)return;let j=nt(R,b),se=b.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+B);let Z=n.get(se);if(se.version!==Z.__version||j===!0){t.activeTexture(i.TEXTURE0+B);let Te=je.getPrimaries(je.workingColorSpace),he=b.colorSpace===xi?null:je.getPrimaries(b.colorSpace),Me=b.colorSpace===xi||Te===he?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Me);let E=b.isCompressedTexture||b.image[0].isCompressedTexture,k=b.image[0]&&b.image[0].isDataTexture,$=[];for(let Q=0;Q<6;Q++)!E&&!k?$[Q]=x(b.image[Q],!0,s.maxCubemapSize):$[Q]=k?b.image[Q].image:b.image[Q],$[Q]=Tt(b,$[Q]);let J=$[0],ne=r.convert(b.format,b.colorSpace),te=r.convert(b.type),pe=_(b.internalFormat,ne,te,b.colorSpace),P=b.isVideoTexture!==!0,ee=Z.__version===void 0||j===!0,le=se.dataReady,de=T(b,J);ke(i.TEXTURE_CUBE_MAP,b);let oe;if(E){P&&ee&&t.texStorage2D(i.TEXTURE_CUBE_MAP,de,pe,J.width,J.height);for(let Q=0;Q<6;Q++){oe=$[Q].mipmaps;for(let ye=0;ye<oe.length;ye++){let Fe=oe[ye];b.format!==Sn?ne!==null?P?le&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ye,0,0,Fe.width,Fe.height,ne,Fe.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ye,pe,Fe.width,Fe.height,0,Fe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):P?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ye,0,0,Fe.width,Fe.height,ne,te,Fe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ye,pe,Fe.width,Fe.height,0,ne,te,Fe.data)}}}else{if(oe=b.mipmaps,P&&ee){oe.length>0&&de++;let Q=xt($[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,de,pe,Q.width,Q.height)}for(let Q=0;Q<6;Q++)if(k){P?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,$[Q].width,$[Q].height,ne,te,$[Q].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,pe,$[Q].width,$[Q].height,0,ne,te,$[Q].data);for(let ye=0;ye<oe.length;ye++){let ct=oe[ye].image[Q].image;P?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ye+1,0,0,ct.width,ct.height,ne,te,ct.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ye+1,pe,ct.width,ct.height,0,ne,te,ct.data)}}else{P?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,ne,te,$[Q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,pe,ne,te,$[Q]);for(let ye=0;ye<oe.length;ye++){let Fe=oe[ye];P?le&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ye+1,0,0,ne,te,Fe.image[Q]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ye+1,pe,ne,te,Fe.image[Q])}}}m(b)&&p(i.TEXTURE_CUBE_MAP),Z.__version=se.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function xe(R,b,B,j,se,Z){let Te=r.convert(B.format,B.colorSpace),he=r.convert(B.type),Me=_(B.internalFormat,Te,he,B.colorSpace),E=n.get(b),k=n.get(B);if(k.__renderTarget=b,!E.__hasExternalTextures){let $=Math.max(1,b.width>>Z),J=Math.max(1,b.height>>Z);se===i.TEXTURE_3D||se===i.TEXTURE_2D_ARRAY?t.texImage3D(se,Z,Me,$,J,b.depth,0,Te,he,null):t.texImage2D(se,Z,Me,$,J,0,Te,he,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),we(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,j,se,k.__webglTexture,0,lt(b)):(se===i.TEXTURE_2D||se>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&se<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,j,se,k.__webglTexture,Z),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ce(R,b,B){if(i.bindRenderbuffer(i.RENDERBUFFER,R),b.depthBuffer){let j=b.depthTexture,se=j&&j.isDepthTexture?j.type:null,Z=y(b.stencilBuffer,se),Te=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,he=lt(b);we(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,he,Z,b.width,b.height):B?i.renderbufferStorageMultisample(i.RENDERBUFFER,he,Z,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,Z,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Te,i.RENDERBUFFER,R)}else{let j=b.textures;for(let se=0;se<j.length;se++){let Z=j[se],Te=r.convert(Z.format,Z.colorSpace),he=r.convert(Z.type),Me=_(Z.internalFormat,Te,he,Z.colorSpace),E=lt(b);B&&we(b)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,E,Me,b.width,b.height):we(b)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,E,Me,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,Me,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function ge(R,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let j=n.get(b.depthTexture);j.__renderTarget=b,(!j.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),G(b.depthTexture,0);let se=j.__webglTexture,Z=lt(b);if(b.depthTexture.format===qs)we(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,se,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,se,0);else if(b.depthTexture.format===tr)we(b)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,se,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,se,0);else throw new Error("Unknown depthTexture format")}function Ie(R){let b=n.get(R),B=R.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==R.depthTexture){let j=R.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),j){let se=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,j.removeEventListener("dispose",se)};j.addEventListener("dispose",se),b.__depthDisposeCallback=se}b.__boundDepthTexture=j}if(R.depthTexture&&!b.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");let j=R.texture.mipmaps;j&&j.length>0?ge(b.__webglFramebuffer[0],R):ge(b.__webglFramebuffer,R)}else if(B){b.__webglDepthbuffer=[];for(let j=0;j<6;j++)if(t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[j]),b.__webglDepthbuffer[j]===void 0)b.__webglDepthbuffer[j]=i.createRenderbuffer(),Ce(b.__webglDepthbuffer[j],R,!1);else{let se=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Z=b.__webglDepthbuffer[j];i.bindRenderbuffer(i.RENDERBUFFER,Z),i.framebufferRenderbuffer(i.FRAMEBUFFER,se,i.RENDERBUFFER,Z)}}else{let j=R.texture.mipmaps;if(j&&j.length>0?t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),Ce(b.__webglDepthbuffer,R,!1);else{let se=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Z=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Z),i.framebufferRenderbuffer(i.FRAMEBUFFER,se,i.RENDERBUFFER,Z)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function mt(R,b,B){let j=n.get(R);b!==void 0&&xe(j.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),B!==void 0&&Ie(R)}function I(R){let b=R.texture,B=n.get(R),j=n.get(b);R.addEventListener("dispose",C);let se=R.textures,Z=R.isWebGLCubeRenderTarget===!0,Te=se.length>1;if(Te||(j.__webglTexture===void 0&&(j.__webglTexture=i.createTexture()),j.__version=b.version,o.memory.textures++),Z){B.__webglFramebuffer=[];for(let he=0;he<6;he++)if(b.mipmaps&&b.mipmaps.length>0){B.__webglFramebuffer[he]=[];for(let Me=0;Me<b.mipmaps.length;Me++)B.__webglFramebuffer[he][Me]=i.createFramebuffer()}else B.__webglFramebuffer[he]=i.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){B.__webglFramebuffer=[];for(let he=0;he<b.mipmaps.length;he++)B.__webglFramebuffer[he]=i.createFramebuffer()}else B.__webglFramebuffer=i.createFramebuffer();if(Te)for(let he=0,Me=se.length;he<Me;he++){let E=n.get(se[he]);E.__webglTexture===void 0&&(E.__webglTexture=i.createTexture(),o.memory.textures++)}if(R.samples>0&&we(R)===!1){B.__webglMultisampledFramebuffer=i.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let he=0;he<se.length;he++){let Me=se[he];B.__webglColorRenderbuffer[he]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,B.__webglColorRenderbuffer[he]);let E=r.convert(Me.format,Me.colorSpace),k=r.convert(Me.type),$=_(Me.internalFormat,E,k,Me.colorSpace,R.isXRRenderTarget===!0),J=lt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,J,$,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+he,i.RENDERBUFFER,B.__webglColorRenderbuffer[he])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(B.__webglDepthRenderbuffer=i.createRenderbuffer(),Ce(B.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Z){t.bindTexture(i.TEXTURE_CUBE_MAP,j.__webglTexture),ke(i.TEXTURE_CUBE_MAP,b);for(let he=0;he<6;he++)if(b.mipmaps&&b.mipmaps.length>0)for(let Me=0;Me<b.mipmaps.length;Me++)xe(B.__webglFramebuffer[he][Me],R,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+he,Me);else xe(B.__webglFramebuffer[he],R,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+he,0);m(b)&&p(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Te){for(let he=0,Me=se.length;he<Me;he++){let E=se[he],k=n.get(E),$=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&($=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture($,k.__webglTexture),ke($,E),xe(B.__webglFramebuffer,R,E,i.COLOR_ATTACHMENT0+he,$,0),m(E)&&p($)}t.unbindTexture()}else{let he=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(he=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(he,j.__webglTexture),ke(he,b),b.mipmaps&&b.mipmaps.length>0)for(let Me=0;Me<b.mipmaps.length;Me++)xe(B.__webglFramebuffer[Me],R,b,i.COLOR_ATTACHMENT0,he,Me);else xe(B.__webglFramebuffer,R,b,i.COLOR_ATTACHMENT0,he,0);m(b)&&p(he),t.unbindTexture()}R.depthBuffer&&Ie(R)}function et(R){let b=R.textures;for(let B=0,j=b.length;B<j;B++){let se=b[B];if(m(se)){let Z=v(R),Te=n.get(se).__webglTexture;t.bindTexture(Z,Te),p(Z),t.unbindTexture()}}}let Pe=[],Ee=[];function ve(R){if(R.samples>0){if(we(R)===!1){let b=R.textures,B=R.width,j=R.height,se=i.COLOR_BUFFER_BIT,Z=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Te=n.get(R),he=b.length>1;if(he)for(let E=0;E<b.length;E++)t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+E,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+E,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Te.__webglMultisampledFramebuffer);let Me=R.texture.mipmaps;Me&&Me.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglFramebuffer);for(let E=0;E<b.length;E++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(se|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(se|=i.STENCIL_BUFFER_BIT)),he){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Te.__webglColorRenderbuffer[E]);let k=n.get(b[E]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,k,0)}i.blitFramebuffer(0,0,B,j,0,0,B,j,se,i.NEAREST),c===!0&&(Pe.length=0,Ee.length=0,Pe.push(i.COLOR_ATTACHMENT0+E),R.depthBuffer&&R.resolveDepthBuffer===!1&&(Pe.push(Z),Ee.push(Z),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,Ee)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Pe))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),he)for(let E=0;E<b.length;E++){t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+E,i.RENDERBUFFER,Te.__webglColorRenderbuffer[E]);let k=n.get(b[E]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Te.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+E,i.TEXTURE_2D,k,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Te.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&c){let b=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function lt(R){return Math.min(s.maxSamples,R.samples)}function we(R){let b=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Ve(R){let b=o.render.frame;h.get(R)!==b&&(h.set(R,b),R.update())}function Tt(R,b){let B=R.colorSpace,j=R.format,se=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||B!==rs&&B!==xi&&(je.getTransfer(B)===st?(j!==Sn||se!==Fn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),b}function xt(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(l.width=R.naturalWidth||R.width,l.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(l.width=R.displayWidth,l.height=R.displayHeight):(l.width=R.width,l.height=R.height),l}this.allocateTextureUnit=V,this.resetTextureUnits=N,this.setTexture2D=G,this.setTexture2DArray=Y,this.setTexture3D=re,this.setTextureCube=q,this.rebindTextures=mt,this.setupRenderTarget=I,this.updateRenderTargetMipmap=et,this.updateMultisampleRenderTarget=ve,this.setupDepthRenderbuffer=Ie,this.setupFrameBufferTexture=xe,this.useMultisampledRTT=we}function qg(i,e){function t(n,s=xi){let r,o=je.getTransfer(s);if(n===Fn)return i.UNSIGNED_BYTE;if(n===Da)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ka)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Gc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===to)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Bc)return i.BYTE;if(n===Vc)return i.SHORT;if(n===Ks)return i.UNSIGNED_SHORT;if(n===La)return i.INT;if(n===zi)return i.UNSIGNED_INT;if(n===zn)return i.FLOAT;if(n===Oi)return i.HALF_FLOAT;if(n===Hc)return i.ALPHA;if(n===no)return i.RGB;if(n===Sn)return i.RGBA;if(n===qs)return i.DEPTH_COMPONENT;if(n===tr)return i.DEPTH_STENCIL;if(n===Ua)return i.RED;if(n===Na)return i.RED_INTEGER;if(n===Wc)return i.RG;if(n===Fa)return i.RG_INTEGER;if(n===za)return i.RGBA_INTEGER;if(n===io||n===so||n===ro||n===oo)if(o===st)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===io)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===so)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ro)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===oo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===io)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===so)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ro)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===oo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Oa||n===Ba||n===Va||n===Ga)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Oa)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ba)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Va)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Ga)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ha||n===Wa||n===Xa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ha||n===Wa)return o===st?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Xa)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===qa||n===Ya||n===$a||n===Za||n===Ja||n===ja||n===Qa||n===Ka||n===el||n===tl||n===nl||n===il||n===sl||n===rl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===qa)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ya)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===$a)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Za)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ja)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ja)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Qa)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ka)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===el)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===tl)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===nl)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===il)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===sl)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===rl)return o===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ol||n===al||n===ll)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===ol)return o===st?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===al)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ll)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===cl||n===hl||n===ul||n===dl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===cl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===hl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ul)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===dl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===er?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Yg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,$g=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,uh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Wr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Zt({vertexShader:Yg,fragmentShader:$g,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new wt(new ki(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},dh=class extends pi{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,d=null,f=null,g=null,x=typeof XRWebGLBinding<"u",m=new uh,p={},v=t.getContextAttributes(),_=null,y=null,T=[],A=[],C=new Ge,D=null,M=new Yt;M.viewport=new ht;let w=new Yt;w.viewport=new ht;let L=[M,w],N=new ya,V=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let ie=T[K];return ie===void 0&&(ie=new Js,T[K]=ie),ie.getTargetRaySpace()},this.getControllerGrip=function(K){let ie=T[K];return ie===void 0&&(ie=new Js,T[K]=ie),ie.getGripSpace()},this.getHand=function(K){let ie=T[K];return ie===void 0&&(ie=new Js,T[K]=ie),ie.getHandSpace()};function G(K){let ie=A.indexOf(K.inputSource);if(ie===-1)return;let xe=T[ie];xe!==void 0&&(xe.update(K.inputSource,K.frame,l||o),xe.dispatchEvent({type:K.type,data:K.inputSource}))}function Y(){s.removeEventListener("select",G),s.removeEventListener("selectstart",G),s.removeEventListener("selectend",G),s.removeEventListener("squeeze",G),s.removeEventListener("squeezestart",G),s.removeEventListener("squeezeend",G),s.removeEventListener("end",Y),s.removeEventListener("inputsourceschange",re);for(let K=0;K<T.length;K++){let ie=A[K];ie!==null&&(A[K]=null,T[K].disconnect(ie))}V=null,U=null,m.reset();for(let K in p)delete p[K];e.setRenderTarget(_),f=null,d=null,u=null,s=null,y=null,He.stop(),n.isPresenting=!1,e.setPixelRatio(D),e.setSize(C.width,C.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){a=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(K){l=K},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(_=e.getRenderTarget(),s.addEventListener("select",G),s.addEventListener("selectstart",G),s.addEventListener("selectend",G),s.addEventListener("squeeze",G),s.addEventListener("squeezestart",G),s.addEventListener("squeezeend",G),s.addEventListener("end",Y),s.addEventListener("inputsourceschange",re),v.xrCompatible!==!0&&await t.makeXRCompatible(),D=e.getPixelRatio(),e.getSize(C),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let xe=null,Ce=null,ge=null;v.depth&&(ge=v.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,xe=v.stencil?tr:qs,Ce=v.stencil?er:zi);let Ie={colorFormat:t.RGBA8,depthFormat:ge,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Ie),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new pn(d.textureWidth,d.textureHeight,{format:Sn,type:Fn,depthTexture:new Hr(d.textureWidth,d.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,xe),stencilBuffer:v.stencil,colorSpace:e.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let xe={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,xe),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new pn(f.framebufferWidth,f.framebufferHeight,{format:Sn,type:Fn,colorSpace:e.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),He.setContext(s),He.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function re(K){for(let ie=0;ie<K.removed.length;ie++){let xe=K.removed[ie],Ce=A.indexOf(xe);Ce>=0&&(A[Ce]=null,T[Ce].disconnect(xe))}for(let ie=0;ie<K.added.length;ie++){let xe=K.added[ie],Ce=A.indexOf(xe);if(Ce===-1){for(let Ie=0;Ie<T.length;Ie++)if(Ie>=A.length){A.push(xe),Ce=Ie;break}else if(A[Ie]===null){A[Ie]=xe,Ce=Ie;break}if(Ce===-1)break}let ge=T[Ce];ge&&ge.connect(xe)}}let q=new O,ce=new O;function ue(K,ie,xe){q.setFromMatrixPosition(ie.matrixWorld),ce.setFromMatrixPosition(xe.matrixWorld);let Ce=q.distanceTo(ce),ge=ie.projectionMatrix.elements,Ie=xe.projectionMatrix.elements,mt=ge[14]/(ge[10]-1),I=ge[14]/(ge[10]+1),et=(ge[9]+1)/ge[5],Pe=(ge[9]-1)/ge[5],Ee=(ge[8]-1)/ge[0],ve=(Ie[8]+1)/Ie[0],lt=mt*Ee,we=mt*ve,Ve=Ce/(-Ee+ve),Tt=Ve*-Ee;if(ie.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(Tt),K.translateZ(Ve),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),ge[10]===-1)K.projectionMatrix.copy(ie.projectionMatrix),K.projectionMatrixInverse.copy(ie.projectionMatrixInverse);else{let xt=mt+Ve,R=I+Ve,b=lt-Tt,B=we+(Ce-Tt),j=et*I/R*xt,se=Pe*I/R*xt;K.projectionMatrix.makePerspective(b,B,j,se,xt,R),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function _e(K,ie){ie===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(ie.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let ie=K.near,xe=K.far;m.texture!==null&&(m.depthNear>0&&(ie=m.depthNear),m.depthFar>0&&(xe=m.depthFar)),N.near=w.near=M.near=ie,N.far=w.far=M.far=xe,(V!==N.near||U!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),V=N.near,U=N.far),N.layers.mask=K.layers.mask|6,M.layers.mask=N.layers.mask&3,w.layers.mask=N.layers.mask&5;let Ce=K.parent,ge=N.cameras;_e(N,Ce);for(let Ie=0;Ie<ge.length;Ie++)_e(ge[Ie],Ce);ge.length===2?ue(N,M,w):N.projectionMatrix.copy(M.projectionMatrix),ke(K,N,Ce)};function ke(K,ie,xe){xe===null?K.matrix.copy(ie.matrixWorld):(K.matrix.copy(xe.matrixWorld),K.matrix.invert(),K.matrix.multiply(ie.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(ie.projectionMatrix),K.projectionMatrixInverse.copy(ie.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Ko*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(d===null&&f===null))return c},this.setFoveation=function(K){c=K,d!==null&&(d.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(N)},this.getCameraTexture=function(K){return p[K]};let nt=null;function $e(K,ie){if(h=ie.getViewerPose(l||o),g=ie,h!==null){let xe=h.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let Ce=!1;xe.length!==N.cameras.length&&(N.cameras.length=0,Ce=!0);for(let I=0;I<xe.length;I++){let et=xe[I],Pe=null;if(f!==null)Pe=f.getViewport(et);else{let ve=u.getViewSubImage(d,et);Pe=ve.viewport,I===0&&(e.setRenderTargetTextures(y,ve.colorTexture,ve.depthStencilTexture),e.setRenderTarget(y))}let Ee=L[I];Ee===void 0&&(Ee=new Yt,Ee.layers.enable(I),Ee.viewport=new ht,L[I]=Ee),Ee.matrix.fromArray(et.transform.matrix),Ee.matrix.decompose(Ee.position,Ee.quaternion,Ee.scale),Ee.projectionMatrix.fromArray(et.projectionMatrix),Ee.projectionMatrixInverse.copy(Ee.projectionMatrix).invert(),Ee.viewport.set(Pe.x,Pe.y,Pe.width,Pe.height),I===0&&(N.matrix.copy(Ee.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),Ce===!0&&N.cameras.push(Ee)}let ge=s.enabledFeatures;if(ge&&ge.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let I=u.getDepthInformation(xe[0]);I&&I.isValid&&I.texture&&m.init(I,s.renderState)}if(ge&&ge.includes("camera-access")&&x){e.state.unbindTexture(),u=n.getBinding();for(let I=0;I<xe.length;I++){let et=xe[I].camera;if(et){let Pe=p[et];Pe||(Pe=new Wr,p[et]=Pe);let Ee=u.getCameraImage(et);Pe.sourceTexture=Ee}}}}for(let xe=0;xe<T.length;xe++){let Ce=A[xe],ge=T[xe];Ce!==null&&ge!==void 0&&ge.update(Ce,ie,l||o)}nt&&nt(K,ie),ie.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ie}),g=null}let He=new Nd;He.setAnimationLoop($e),this.setAnimationLoop=function(K){nt=K},this.dispose=function(){}}},ps=new At,Zg=new Ye;function Jg(i,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,Zc(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,v,_,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,y)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),x(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?c(m,p,v,_):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===tn&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===tn&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let v=e.get(p),_=v.envMap,y=v.envMapRotation;_&&(m.envMap.value=_,ps.copy(y),ps.x*=-1,ps.y*=-1,ps.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(ps.y*=-1,ps.z*=-1),m.envMapRotation.value.setFromMatrix4(Zg.makeRotationFromEuler(ps)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,v,_){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*v,m.scale.value=_*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,v){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===tn&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=v.texture,m.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function x(m,p){let v=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(v.matrixWorld),m.nearDistance.value=v.shadow.camera.near,m.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function jg(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(v,_){let y=_.program;n.uniformBlockBinding(v,y)}function l(v,_){let y=s[v.id];y===void 0&&(g(v),y=h(v),s[v.id]=y,v.addEventListener("dispose",m));let T=_.program;n.updateUBOMapping(v,T);let A=e.render.frame;r[v.id]!==A&&(d(v),r[v.id]=A)}function h(v){let _=u();v.__bindingPointIndex=_;let y=i.createBuffer(),T=v.__size,A=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,T,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,y),y}function u(){for(let v=0;v<a;v++)if(o.indexOf(v)===-1)return o.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(v){let _=s[v.id],y=v.uniforms,T=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let A=0,C=y.length;A<C;A++){let D=Array.isArray(y[A])?y[A]:[y[A]];for(let M=0,w=D.length;M<w;M++){let L=D[M];if(f(L,A,M,T)===!0){let N=L.__offset,V=Array.isArray(L.value)?L.value:[L.value],U=0;for(let G=0;G<V.length;G++){let Y=V[G],re=x(Y);typeof Y=="number"||typeof Y=="boolean"?(L.__data[0]=Y,i.bufferSubData(i.UNIFORM_BUFFER,N+U,L.__data)):Y.isMatrix3?(L.__data[0]=Y.elements[0],L.__data[1]=Y.elements[1],L.__data[2]=Y.elements[2],L.__data[3]=0,L.__data[4]=Y.elements[3],L.__data[5]=Y.elements[4],L.__data[6]=Y.elements[5],L.__data[7]=0,L.__data[8]=Y.elements[6],L.__data[9]=Y.elements[7],L.__data[10]=Y.elements[8],L.__data[11]=0):(Y.toArray(L.__data,U),U+=re.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,L.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(v,_,y,T){let A=v.value,C=_+"_"+y;if(T[C]===void 0)return typeof A=="number"||typeof A=="boolean"?T[C]=A:T[C]=A.clone(),!0;{let D=T[C];if(typeof A=="number"||typeof A=="boolean"){if(D!==A)return T[C]=A,!0}else if(D.equals(A)===!1)return D.copy(A),!0}return!1}function g(v){let _=v.uniforms,y=0,T=16;for(let C=0,D=_.length;C<D;C++){let M=Array.isArray(_[C])?_[C]:[_[C]];for(let w=0,L=M.length;w<L;w++){let N=M[w],V=Array.isArray(N.value)?N.value:[N.value];for(let U=0,G=V.length;U<G;U++){let Y=V[U],re=x(Y),q=y%T,ce=q%re.boundary,ue=q+ce;y+=ce,ue!==0&&T-ue<re.storage&&(y+=T-ue),N.__data=new Float32Array(re.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=y,y+=re.storage}}}let A=y%T;return A>0&&(y+=T-A),v.__size=y,v.__cache={},this}function x(v){let _={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(_.boundary=4,_.storage=4):v.isVector2?(_.boundary=8,_.storage=8):v.isVector3||v.isColor?(_.boundary=16,_.storage=12):v.isVector4?(_.boundary=16,_.storage=16):v.isMatrix3?(_.boundary=48,_.storage=48):v.isMatrix4?(_.boundary=64,_.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),_}function m(v){let _=v.target;_.removeEventListener("dispose",m);let y=o.indexOf(_.__bindingPointIndex);o.splice(y,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function p(){for(let v in s)i.deleteBuffer(s[v]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}var xl=class{constructor(e={}){let{canvas:t=ld(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;let g=new Uint32Array(4),x=new Int32Array(4),m=null,p=null,v=[],_=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Mn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let y=this,T=!1;this._outputColorSpace=qt;let A=0,C=0,D=null,M=-1,w=null,L=new ht,N=new ht,V=null,U=new De(0),G=0,Y=t.width,re=t.height,q=1,ce=null,ue=null,_e=new ht(0,0,Y,re),ke=new ht(0,0,Y,re),nt=!1,$e=new js,He=!1,K=!1,ie=new Ye,xe=new O,Ce=new ht,ge={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ie=!1;function mt(){return D===null?q:1}let I=n;function et(S,F){return t.getContext(S,F)}try{let S={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",le,!1),t.addEventListener("webglcontextrestored",de,!1),t.addEventListener("webglcontextcreationerror",oe,!1),I===null){let F="webgl2";if(I=et(F,S),I===null)throw et(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Pe,Ee,ve,lt,we,Ve,Tt,xt,R,b,B,j,se,Z,Te,he,Me,E,k,$,J,ne,te,pe;function P(){Pe=new m1(I),Pe.init(),ne=new qg(I,Pe),Ee=new l1(I,Pe,e,ne),ve=new Wg(I,Pe),Ee.reversedDepthBuffer&&d&&ve.buffers.depth.setReversed(!0),lt=new y1(I),we=new Pg,Ve=new Xg(I,Pe,ve,we,Ee,ne,lt),Tt=new h1(y),xt=new p1(y),R=new Sp(I),te=new o1(I,R),b=new g1(I,R,lt,te),B=new _1(I,b,R,lt),k=new b1(I,Ee,Ve),he=new c1(we),j=new Ig(y,Tt,xt,Pe,Ee,te,he),se=new Jg(y,we),Z=new Dg,Te=new Og(Pe),E=new r1(y,Tt,xt,ve,B,f,c),Me=new Gg(y,B,Ee),pe=new jg(I,lt,Ee,ve),$=new a1(I,Pe,lt),J=new x1(I,Pe,lt),lt.programs=j.programs,y.capabilities=Ee,y.extensions=Pe,y.properties=we,y.renderLists=Z,y.shadowMap=Me,y.state=ve,y.info=lt}P();let ee=new dh(y,I);this.xr=ee,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let S=Pe.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=Pe.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return q},this.setPixelRatio=function(S){S!==void 0&&(q=S,this.setSize(Y,re,!1))},this.getSize=function(S){return S.set(Y,re)},this.setSize=function(S,F,W=!0){if(ee.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}Y=S,re=F,t.width=Math.floor(S*q),t.height=Math.floor(F*q),W===!0&&(t.style.width=S+"px",t.style.height=F+"px"),this.setViewport(0,0,S,F)},this.getDrawingBufferSize=function(S){return S.set(Y*q,re*q).floor()},this.setDrawingBufferSize=function(S,F,W){Y=S,re=F,q=W,t.width=Math.floor(S*W),t.height=Math.floor(F*W),this.setViewport(0,0,S,F)},this.getCurrentViewport=function(S){return S.copy(L)},this.getViewport=function(S){return S.copy(_e)},this.setViewport=function(S,F,W,X){S.isVector4?_e.set(S.x,S.y,S.z,S.w):_e.set(S,F,W,X),ve.viewport(L.copy(_e).multiplyScalar(q).round())},this.getScissor=function(S){return S.copy(ke)},this.setScissor=function(S,F,W,X){S.isVector4?ke.set(S.x,S.y,S.z,S.w):ke.set(S,F,W,X),ve.scissor(N.copy(ke).multiplyScalar(q).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(S){ve.setScissorTest(nt=S)},this.setOpaqueSort=function(S){ce=S},this.setTransparentSort=function(S){ue=S},this.getClearColor=function(S){return S.copy(E.getClearColor())},this.setClearColor=function(){E.setClearColor(...arguments)},this.getClearAlpha=function(){return E.getClearAlpha()},this.setClearAlpha=function(){E.setClearAlpha(...arguments)},this.clear=function(S=!0,F=!0,W=!0){let X=0;if(S){let z=!1;if(D!==null){let ae=D.texture.format;z=ae===za||ae===Fa||ae===Na}if(z){let ae=D.texture.type,me=ae===Fn||ae===zi||ae===Ks||ae===er||ae===Da||ae===ka,Se=E.getClearColor(),be=E.getClearAlpha(),Le=Se.r,Ue=Se.g,Ae=Se.b;me?(g[0]=Le,g[1]=Ue,g[2]=Ae,g[3]=be,I.clearBufferuiv(I.COLOR,0,g)):(x[0]=Le,x[1]=Ue,x[2]=Ae,x[3]=be,I.clearBufferiv(I.COLOR,0,x))}else X|=I.COLOR_BUFFER_BIT}F&&(X|=I.DEPTH_BUFFER_BIT),W&&(X|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",le,!1),t.removeEventListener("webglcontextrestored",de,!1),t.removeEventListener("webglcontextcreationerror",oe,!1),E.dispose(),Z.dispose(),Te.dispose(),we.dispose(),Tt.dispose(),xt.dispose(),B.dispose(),te.dispose(),pe.dispose(),j.dispose(),ee.dispose(),ee.removeEventListener("sessionstart",Xn),ee.removeEventListener("sessionend",Gh),Xi.stop()};function le(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function de(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;let S=lt.autoReset,F=Me.enabled,W=Me.autoUpdate,X=Me.needsUpdate,z=Me.type;P(),lt.autoReset=S,Me.enabled=F,Me.autoUpdate=W,Me.needsUpdate=X,Me.type=z}function oe(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Q(S){let F=S.target;F.removeEventListener("dispose",Q),ye(F)}function ye(S){Fe(S),we.remove(S)}function Fe(S){let F=we.get(S).programs;F!==void 0&&(F.forEach(function(W){j.releaseProgram(W)}),S.isShaderMaterial&&j.releaseShaderCache(S))}this.renderBufferDirect=function(S,F,W,X,z,ae){F===null&&(F=ge);let me=z.isMesh&&z.matrixWorld.determinant()<0,Se=Af(S,F,W,X,z);ve.setMaterial(X,me);let be=W.index,Le=1;if(X.wireframe===!0){if(be=b.getWireframeAttribute(W),be===void 0)return;Le=2}let Ue=W.drawRange,Ae=W.attributes.position,Xe=Ue.start*Le,rt=(Ue.start+Ue.count)*Le;ae!==null&&(Xe=Math.max(Xe,ae.start*Le),rt=Math.min(rt,(ae.start+ae.count)*Le)),be!==null?(Xe=Math.max(Xe,0),rt=Math.min(rt,be.count)):Ae!=null&&(Xe=Math.max(Xe,0),rt=Math.min(rt,Ae.count));let _t=rt-Xe;if(_t<0||_t===1/0)return;te.setup(z,X,Se,W,be);let ut,at=$;if(be!==null&&(ut=R.get(be),at=J,at.setIndex(ut)),z.isMesh)X.wireframe===!0?(ve.setLineWidth(X.wireframeLinewidth*mt()),at.setMode(I.LINES)):at.setMode(I.TRIANGLES);else if(z.isLine){let Re=X.linewidth;Re===void 0&&(Re=1),ve.setLineWidth(Re*mt()),z.isLineSegments?at.setMode(I.LINES):z.isLineLoop?at.setMode(I.LINE_LOOP):at.setMode(I.LINE_STRIP)}else z.isPoints?at.setMode(I.POINTS):z.isSprite&&at.setMode(I.TRIANGLES);if(z.isBatchedMesh)if(z._multiDrawInstances!==null)Ys("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),at.renderMultiDrawInstances(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount,z._multiDrawInstances);else if(Pe.get("WEBGL_multi_draw"))at.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else{let Re=z._multiDrawStarts,yt=z._multiDrawCounts,tt=z._multiDrawCount,hn=be?R.get(be).bytesPerElement:1,As=we.get(X).currentProgram.getUniforms();for(let un=0;un<tt;un++)As.setValue(I,"_gl_DrawID",un),at.render(Re[un]/hn,yt[un])}else if(z.isInstancedMesh)at.renderInstances(Xe,_t,z.count);else if(W.isInstancedBufferGeometry){let Re=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,yt=Math.min(W.instanceCount,Re);at.renderInstances(Xe,_t,yt)}else at.render(Xe,_t)};function ct(S,F,W){S.transparent===!0&&S.side===wn&&S.forceSinglePass===!1?(S.side=tn,S.needsUpdate=!0,So(S,F,W),S.side=fi,S.needsUpdate=!0,So(S,F,W),S.side=wn):So(S,F,W)}this.compile=function(S,F,W=null){W===null&&(W=S),p=Te.get(W),p.init(F),_.push(p),W.traverseVisible(function(z){z.isLight&&z.layers.test(F.layers)&&(p.pushLight(z),z.castShadow&&p.pushShadow(z))}),S!==W&&S.traverseVisible(function(z){z.isLight&&z.layers.test(F.layers)&&(p.pushLight(z),z.castShadow&&p.pushShadow(z))}),p.setupLights();let X=new Set;return S.traverse(function(z){if(!(z.isMesh||z.isPoints||z.isLine||z.isSprite))return;let ae=z.material;if(ae)if(Array.isArray(ae))for(let me=0;me<ae.length;me++){let Se=ae[me];ct(Se,W,z),X.add(Se)}else ct(ae,W,z),X.add(ae)}),p=_.pop(),X},this.compileAsync=function(S,F,W=null){let X=this.compile(S,F,W);return new Promise(z=>{function ae(){if(X.forEach(function(me){we.get(me).currentProgram.isReady()&&X.delete(me)}),X.size===0){z(S);return}setTimeout(ae,10)}Pe.get("KHR_parallel_shader_compile")!==null?ae():setTimeout(ae,10)})};let it=null;function ni(S){it&&it(S)}function Xn(){Xi.stop()}function Gh(){Xi.start()}let Xi=new Nd;Xi.setAnimationLoop(ni),typeof self<"u"&&Xi.setContext(self),this.setAnimationLoop=function(S){it=S,ee.setAnimationLoop(S),S===null?Xi.stop():Xi.start()},ee.addEventListener("sessionstart",Xn),ee.addEventListener("sessionend",Gh),this.render=function(S,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),ee.enabled===!0&&ee.isPresenting===!0&&(ee.cameraAutoUpdate===!0&&ee.updateCamera(F),F=ee.getCamera()),S.isScene===!0&&S.onBeforeRender(y,S,F,D),p=Te.get(S,_.length),p.init(F),_.push(p),ie.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),$e.setFromProjectionMatrix(ie,kn,F.reversedDepth),K=this.localClippingEnabled,He=he.init(this.clippingPlanes,K),m=Z.get(S,v.length),m.init(),v.push(m),ee.enabled===!0&&ee.isPresenting===!0){let ae=y.xr.getDepthSensingMesh();ae!==null&&Jl(ae,F,-1/0,y.sortObjects)}Jl(S,F,0,y.sortObjects),m.finish(),y.sortObjects===!0&&m.sort(ce,ue),Ie=ee.enabled===!1||ee.isPresenting===!1||ee.hasDepthSensing()===!1,Ie&&E.addToRenderList(m,S),this.info.render.frame++,He===!0&&he.beginShadows();let W=p.state.shadowsArray;Me.render(W,S,F),He===!0&&he.endShadows(),this.info.autoReset===!0&&this.info.reset();let X=m.opaque,z=m.transmissive;if(p.setupLights(),F.isArrayCamera){let ae=F.cameras;if(z.length>0)for(let me=0,Se=ae.length;me<Se;me++){let be=ae[me];Wh(X,z,S,be)}Ie&&E.render(S);for(let me=0,Se=ae.length;me<Se;me++){let be=ae[me];Hh(m,S,be,be.viewport)}}else z.length>0&&Wh(X,z,S,F),Ie&&E.render(S),Hh(m,S,F);D!==null&&C===0&&(Ve.updateMultisampleRenderTarget(D),Ve.updateRenderTargetMipmap(D)),S.isScene===!0&&S.onAfterRender(y,S,F),te.resetDefaultState(),M=-1,w=null,_.pop(),_.length>0?(p=_[_.length-1],He===!0&&he.setGlobalState(y.clippingPlanes,p.state.camera)):p=null,v.pop(),v.length>0?m=v[v.length-1]:m=null};function Jl(S,F,W,X){if(S.visible===!1)return;if(S.layers.test(F.layers)){if(S.isGroup)W=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(F);else if(S.isLight)p.pushLight(S),S.castShadow&&p.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||$e.intersectsSprite(S)){X&&Ce.setFromMatrixPosition(S.matrixWorld).applyMatrix4(ie);let me=B.update(S),Se=S.material;Se.visible&&m.push(S,me,Se,W,Ce.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||$e.intersectsObject(S))){let me=B.update(S),Se=S.material;if(X&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Ce.copy(S.boundingSphere.center)):(me.boundingSphere===null&&me.computeBoundingSphere(),Ce.copy(me.boundingSphere.center)),Ce.applyMatrix4(S.matrixWorld).applyMatrix4(ie)),Array.isArray(Se)){let be=me.groups;for(let Le=0,Ue=be.length;Le<Ue;Le++){let Ae=be[Le],Xe=Se[Ae.materialIndex];Xe&&Xe.visible&&m.push(S,me,Xe,W,Ce.z,Ae)}}else Se.visible&&m.push(S,me,Se,W,Ce.z,null)}}let ae=S.children;for(let me=0,Se=ae.length;me<Se;me++)Jl(ae[me],F,W,X)}function Hh(S,F,W,X){let z=S.opaque,ae=S.transmissive,me=S.transparent;p.setupLightsView(W),He===!0&&he.setGlobalState(y.clippingPlanes,W),X&&ve.viewport(L.copy(X)),z.length>0&&Mo(z,F,W),ae.length>0&&Mo(ae,F,W),me.length>0&&Mo(me,F,W),ve.buffers.depth.setTest(!0),ve.buffers.depth.setMask(!0),ve.buffers.color.setMask(!0),ve.setPolygonOffset(!1)}function Wh(S,F,W,X){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[X.id]===void 0&&(p.state.transmissionRenderTarget[X.id]=new pn(1,1,{generateMipmaps:!0,type:Pe.has("EXT_color_buffer_half_float")||Pe.has("EXT_color_buffer_float")?Oi:Fn,minFilter:Fi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:je.workingColorSpace}));let ae=p.state.transmissionRenderTarget[X.id],me=X.viewport||L;ae.setSize(me.z*y.transmissionResolutionScale,me.w*y.transmissionResolutionScale);let Se=y.getRenderTarget(),be=y.getActiveCubeFace(),Le=y.getActiveMipmapLevel();y.setRenderTarget(ae),y.getClearColor(U),G=y.getClearAlpha(),G<1&&y.setClearColor(16777215,.5),y.clear(),Ie&&E.render(W);let Ue=y.toneMapping;y.toneMapping=Mn;let Ae=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),p.setupLightsView(X),He===!0&&he.setGlobalState(y.clippingPlanes,X),Mo(S,W,X),Ve.updateMultisampleRenderTarget(ae),Ve.updateRenderTargetMipmap(ae),Pe.has("WEBGL_multisampled_render_to_texture")===!1){let Xe=!1;for(let rt=0,_t=F.length;rt<_t;rt++){let ut=F[rt],at=ut.object,Re=ut.geometry,yt=ut.material,tt=ut.group;if(yt.side===wn&&at.layers.test(X.layers)){let hn=yt.side;yt.side=tn,yt.needsUpdate=!0,Xh(at,W,X,Re,yt,tt),yt.side=hn,yt.needsUpdate=!0,Xe=!0}}Xe===!0&&(Ve.updateMultisampleRenderTarget(ae),Ve.updateRenderTargetMipmap(ae))}y.setRenderTarget(Se,be,Le),y.setClearColor(U,G),Ae!==void 0&&(X.viewport=Ae),y.toneMapping=Ue}function Mo(S,F,W){let X=F.isScene===!0?F.overrideMaterial:null;for(let z=0,ae=S.length;z<ae;z++){let me=S[z],Se=me.object,be=me.geometry,Le=me.group,Ue=me.material;Ue.allowOverride===!0&&X!==null&&(Ue=X),Se.layers.test(W.layers)&&Xh(Se,F,W,be,Ue,Le)}}function Xh(S,F,W,X,z,ae){S.onBeforeRender(y,F,W,X,z,ae),S.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),z.onBeforeRender(y,F,W,X,S,ae),z.transparent===!0&&z.side===wn&&z.forceSinglePass===!1?(z.side=tn,z.needsUpdate=!0,y.renderBufferDirect(W,F,X,z,S,ae),z.side=fi,z.needsUpdate=!0,y.renderBufferDirect(W,F,X,z,S,ae),z.side=wn):y.renderBufferDirect(W,F,X,z,S,ae),S.onAfterRender(y,F,W,X,z,ae)}function So(S,F,W){F.isScene!==!0&&(F=ge);let X=we.get(S),z=p.state.lights,ae=p.state.shadowsArray,me=z.state.version,Se=j.getParameters(S,z.state,ae,F,W),be=j.getProgramCacheKey(Se),Le=X.programs;X.environment=S.isMeshStandardMaterial?F.environment:null,X.fog=F.fog,X.envMap=(S.isMeshStandardMaterial?xt:Tt).get(S.envMap||X.environment),X.envMapRotation=X.environment!==null&&S.envMap===null?F.environmentRotation:S.envMapRotation,Le===void 0&&(S.addEventListener("dispose",Q),Le=new Map,X.programs=Le);let Ue=Le.get(be);if(Ue!==void 0){if(X.currentProgram===Ue&&X.lightsStateVersion===me)return Yh(S,Se),Ue}else Se.uniforms=j.getUniforms(S),S.onBeforeCompile(Se,y),Ue=j.acquireProgram(Se,be),Le.set(be,Ue),X.uniforms=Se.uniforms;let Ae=X.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Ae.clippingPlanes=he.uniform),Yh(S,Se),X.needsLights=Cf(S),X.lightsStateVersion=me,X.needsLights&&(Ae.ambientLightColor.value=z.state.ambient,Ae.lightProbe.value=z.state.probe,Ae.directionalLights.value=z.state.directional,Ae.directionalLightShadows.value=z.state.directionalShadow,Ae.spotLights.value=z.state.spot,Ae.spotLightShadows.value=z.state.spotShadow,Ae.rectAreaLights.value=z.state.rectArea,Ae.ltc_1.value=z.state.rectAreaLTC1,Ae.ltc_2.value=z.state.rectAreaLTC2,Ae.pointLights.value=z.state.point,Ae.pointLightShadows.value=z.state.pointShadow,Ae.hemisphereLights.value=z.state.hemi,Ae.directionalShadowMap.value=z.state.directionalShadowMap,Ae.directionalShadowMatrix.value=z.state.directionalShadowMatrix,Ae.spotShadowMap.value=z.state.spotShadowMap,Ae.spotLightMatrix.value=z.state.spotLightMatrix,Ae.spotLightMap.value=z.state.spotLightMap,Ae.pointShadowMap.value=z.state.pointShadowMap,Ae.pointShadowMatrix.value=z.state.pointShadowMatrix),X.currentProgram=Ue,X.uniformsList=null,Ue}function qh(S){if(S.uniformsList===null){let F=S.currentProgram.getUniforms();S.uniformsList=rr.seqWithValue(F.seq,S.uniforms)}return S.uniformsList}function Yh(S,F){let W=we.get(S);W.outputColorSpace=F.outputColorSpace,W.batching=F.batching,W.batchingColor=F.batchingColor,W.instancing=F.instancing,W.instancingColor=F.instancingColor,W.instancingMorph=F.instancingMorph,W.skinning=F.skinning,W.morphTargets=F.morphTargets,W.morphNormals=F.morphNormals,W.morphColors=F.morphColors,W.morphTargetsCount=F.morphTargetsCount,W.numClippingPlanes=F.numClippingPlanes,W.numIntersection=F.numClipIntersection,W.vertexAlphas=F.vertexAlphas,W.vertexTangents=F.vertexTangents,W.toneMapping=F.toneMapping}function Af(S,F,W,X,z){F.isScene!==!0&&(F=ge),Ve.resetTextureUnits();let ae=F.fog,me=X.isMeshStandardMaterial?F.environment:null,Se=D===null?y.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:rs,be=(X.isMeshStandardMaterial?xt:Tt).get(X.envMap||me),Le=X.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Ue=!!W.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Ae=!!W.morphAttributes.position,Xe=!!W.morphAttributes.normal,rt=!!W.morphAttributes.color,_t=Mn;X.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(_t=y.toneMapping);let ut=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,at=ut!==void 0?ut.length:0,Re=we.get(X),yt=p.state.lights;if(He===!0&&(K===!0||S!==w)){let Kt=S===w&&X.id===M;he.setState(X,S,Kt)}let tt=!1;X.version===Re.__version?(Re.needsLights&&Re.lightsStateVersion!==yt.state.version||Re.outputColorSpace!==Se||z.isBatchedMesh&&Re.batching===!1||!z.isBatchedMesh&&Re.batching===!0||z.isBatchedMesh&&Re.batchingColor===!0&&z.colorTexture===null||z.isBatchedMesh&&Re.batchingColor===!1&&z.colorTexture!==null||z.isInstancedMesh&&Re.instancing===!1||!z.isInstancedMesh&&Re.instancing===!0||z.isSkinnedMesh&&Re.skinning===!1||!z.isSkinnedMesh&&Re.skinning===!0||z.isInstancedMesh&&Re.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&Re.instancingColor===!1&&z.instanceColor!==null||z.isInstancedMesh&&Re.instancingMorph===!0&&z.morphTexture===null||z.isInstancedMesh&&Re.instancingMorph===!1&&z.morphTexture!==null||Re.envMap!==be||X.fog===!0&&Re.fog!==ae||Re.numClippingPlanes!==void 0&&(Re.numClippingPlanes!==he.numPlanes||Re.numIntersection!==he.numIntersection)||Re.vertexAlphas!==Le||Re.vertexTangents!==Ue||Re.morphTargets!==Ae||Re.morphNormals!==Xe||Re.morphColors!==rt||Re.toneMapping!==_t||Re.morphTargetsCount!==at)&&(tt=!0):(tt=!0,Re.__version=X.version);let hn=Re.currentProgram;tt===!0&&(hn=So(X,F,z));let As=!1,un=!1,yr=!1,bt=hn.getUniforms(),yn=Re.uniforms;if(ve.useProgram(hn.program)&&(As=!0,un=!0,yr=!0),X.id!==M&&(M=X.id,un=!0),As||w!==S){ve.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),bt.setValue(I,"projectionMatrix",S.projectionMatrix),bt.setValue(I,"viewMatrix",S.matrixWorldInverse);let rn=bt.map.cameraPosition;rn!==void 0&&rn.setValue(I,xe.setFromMatrixPosition(S.matrixWorld)),Ee.logarithmicDepthBuffer&&bt.setValue(I,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&bt.setValue(I,"isOrthographic",S.isOrthographicCamera===!0),w!==S&&(w=S,un=!0,yr=!0)}if(z.isSkinnedMesh){bt.setOptional(I,z,"bindMatrix"),bt.setOptional(I,z,"bindMatrixInverse");let Kt=z.skeleton;Kt&&(Kt.boneTexture===null&&Kt.computeBoneTexture(),bt.setValue(I,"boneTexture",Kt.boneTexture,Ve))}z.isBatchedMesh&&(bt.setOptional(I,z,"batchingTexture"),bt.setValue(I,"batchingTexture",z._matricesTexture,Ve),bt.setOptional(I,z,"batchingIdTexture"),bt.setValue(I,"batchingIdTexture",z._indirectTexture,Ve),bt.setOptional(I,z,"batchingColorTexture"),z._colorsTexture!==null&&bt.setValue(I,"batchingColorTexture",z._colorsTexture,Ve));let bn=W.morphAttributes;if((bn.position!==void 0||bn.normal!==void 0||bn.color!==void 0)&&k.update(z,W,hn),(un||Re.receiveShadow!==z.receiveShadow)&&(Re.receiveShadow=z.receiveShadow,bt.setValue(I,"receiveShadow",z.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(yn.envMap.value=be,yn.flipEnvMap.value=be.isCubeTexture&&be.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&F.environment!==null&&(yn.envMapIntensity.value=F.environmentIntensity),un&&(bt.setValue(I,"toneMappingExposure",y.toneMappingExposure),Re.needsLights&&Rf(yn,yr),ae&&X.fog===!0&&se.refreshFogUniforms(yn,ae),se.refreshMaterialUniforms(yn,X,q,re,p.state.transmissionRenderTarget[S.id]),rr.upload(I,qh(Re),yn,Ve)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(rr.upload(I,qh(Re),yn,Ve),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&bt.setValue(I,"center",z.center),bt.setValue(I,"modelViewMatrix",z.modelViewMatrix),bt.setValue(I,"normalMatrix",z.normalMatrix),bt.setValue(I,"modelMatrix",z.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){let Kt=X.uniformsGroups;for(let rn=0,jl=Kt.length;rn<jl;rn++){let qi=Kt[rn];pe.update(qi,hn),pe.bind(qi,hn)}}return hn}function Rf(S,F){S.ambientLightColor.needsUpdate=F,S.lightProbe.needsUpdate=F,S.directionalLights.needsUpdate=F,S.directionalLightShadows.needsUpdate=F,S.pointLights.needsUpdate=F,S.pointLightShadows.needsUpdate=F,S.spotLights.needsUpdate=F,S.spotLightShadows.needsUpdate=F,S.rectAreaLights.needsUpdate=F,S.hemisphereLights.needsUpdate=F}function Cf(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(S,F,W){let X=we.get(S);X.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,X.__autoAllocateDepthBuffer===!1&&(X.__useRenderToTexture=!1),we.get(S.texture).__webglTexture=F,we.get(S.depthTexture).__webglTexture=X.__autoAllocateDepthBuffer?void 0:W,X.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,F){let W=we.get(S);W.__webglFramebuffer=F,W.__useDefaultFramebuffer=F===void 0};let If=I.createFramebuffer();this.setRenderTarget=function(S,F=0,W=0){D=S,A=F,C=W;let X=!0,z=null,ae=!1,me=!1;if(S){let be=we.get(S);if(be.__useDefaultFramebuffer!==void 0)ve.bindFramebuffer(I.FRAMEBUFFER,null),X=!1;else if(be.__webglFramebuffer===void 0)Ve.setupRenderTarget(S);else if(be.__hasExternalTextures)Ve.rebindTextures(S,we.get(S.texture).__webglTexture,we.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Ae=S.depthTexture;if(be.__boundDepthTexture!==Ae){if(Ae!==null&&we.has(Ae)&&(S.width!==Ae.image.width||S.height!==Ae.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ve.setupDepthRenderbuffer(S)}}let Le=S.texture;(Le.isData3DTexture||Le.isDataArrayTexture||Le.isCompressedArrayTexture)&&(me=!0);let Ue=we.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ue[F])?z=Ue[F][W]:z=Ue[F],ae=!0):S.samples>0&&Ve.useMultisampledRTT(S)===!1?z=we.get(S).__webglMultisampledFramebuffer:Array.isArray(Ue)?z=Ue[W]:z=Ue,L.copy(S.viewport),N.copy(S.scissor),V=S.scissorTest}else L.copy(_e).multiplyScalar(q).floor(),N.copy(ke).multiplyScalar(q).floor(),V=nt;if(W!==0&&(z=If),ve.bindFramebuffer(I.FRAMEBUFFER,z)&&X&&ve.drawBuffers(S,z),ve.viewport(L),ve.scissor(N),ve.setScissorTest(V),ae){let be=we.get(S.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+F,be.__webglTexture,W)}else if(me){let be=F;for(let Le=0;Le<S.textures.length;Le++){let Ue=we.get(S.textures[Le]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+Le,Ue.__webglTexture,W,be)}}else if(S!==null&&W!==0){let be=we.get(S.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,be.__webglTexture,W)}M=-1},this.readRenderTargetPixels=function(S,F,W,X,z,ae,me,Se=0){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let be=we.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&me!==void 0&&(be=be[me]),be){ve.bindFramebuffer(I.FRAMEBUFFER,be);try{let Le=S.textures[Se],Ue=Le.format,Ae=Le.type;if(!Ee.textureFormatReadable(Ue)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ee.textureTypeReadable(Ae)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=S.width-X&&W>=0&&W<=S.height-z&&(S.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+Se),I.readPixels(F,W,X,z,ne.convert(Ue),ne.convert(Ae),ae))}finally{let Le=D!==null?we.get(D).__webglFramebuffer:null;ve.bindFramebuffer(I.FRAMEBUFFER,Le)}}},this.readRenderTargetPixelsAsync=async function(S,F,W,X,z,ae,me,Se=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let be=we.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&me!==void 0&&(be=be[me]),be)if(F>=0&&F<=S.width-X&&W>=0&&W<=S.height-z){ve.bindFramebuffer(I.FRAMEBUFFER,be);let Le=S.textures[Se],Ue=Le.format,Ae=Le.type;if(!Ee.textureFormatReadable(Ue))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ee.textureTypeReadable(Ae))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Xe=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Xe),I.bufferData(I.PIXEL_PACK_BUFFER,ae.byteLength,I.STREAM_READ),S.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+Se),I.readPixels(F,W,X,z,ne.convert(Ue),ne.convert(Ae),0);let rt=D!==null?we.get(D).__webglFramebuffer:null;ve.bindFramebuffer(I.FRAMEBUFFER,rt);let _t=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await cd(I,_t,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Xe),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,ae),I.deleteBuffer(Xe),I.deleteSync(_t),ae}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,F=null,W=0){let X=Math.pow(2,-W),z=Math.floor(S.image.width*X),ae=Math.floor(S.image.height*X),me=F!==null?F.x:0,Se=F!==null?F.y:0;Ve.setTexture2D(S,0),I.copyTexSubImage2D(I.TEXTURE_2D,W,0,0,me,Se,z,ae),ve.unbindTexture()};let Pf=I.createFramebuffer(),Lf=I.createFramebuffer();this.copyTextureToTexture=function(S,F,W=null,X=null,z=0,ae=null){ae===null&&(z!==0?(Ys("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ae=z,z=0):ae=0);let me,Se,be,Le,Ue,Ae,Xe,rt,_t,ut=S.isCompressedTexture?S.mipmaps[ae]:S.image;if(W!==null)me=W.max.x-W.min.x,Se=W.max.y-W.min.y,be=W.isBox3?W.max.z-W.min.z:1,Le=W.min.x,Ue=W.min.y,Ae=W.isBox3?W.min.z:0;else{let bn=Math.pow(2,-z);me=Math.floor(ut.width*bn),Se=Math.floor(ut.height*bn),S.isDataArrayTexture?be=ut.depth:S.isData3DTexture?be=Math.floor(ut.depth*bn):be=1,Le=0,Ue=0,Ae=0}X!==null?(Xe=X.x,rt=X.y,_t=X.z):(Xe=0,rt=0,_t=0);let at=ne.convert(F.format),Re=ne.convert(F.type),yt;F.isData3DTexture?(Ve.setTexture3D(F,0),yt=I.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(Ve.setTexture2DArray(F,0),yt=I.TEXTURE_2D_ARRAY):(Ve.setTexture2D(F,0),yt=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,F.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,F.unpackAlignment);let tt=I.getParameter(I.UNPACK_ROW_LENGTH),hn=I.getParameter(I.UNPACK_IMAGE_HEIGHT),As=I.getParameter(I.UNPACK_SKIP_PIXELS),un=I.getParameter(I.UNPACK_SKIP_ROWS),yr=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,ut.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,ut.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Le),I.pixelStorei(I.UNPACK_SKIP_ROWS,Ue),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Ae);let bt=S.isDataArrayTexture||S.isData3DTexture,yn=F.isDataArrayTexture||F.isData3DTexture;if(S.isDepthTexture){let bn=we.get(S),Kt=we.get(F),rn=we.get(bn.__renderTarget),jl=we.get(Kt.__renderTarget);ve.bindFramebuffer(I.READ_FRAMEBUFFER,rn.__webglFramebuffer),ve.bindFramebuffer(I.DRAW_FRAMEBUFFER,jl.__webglFramebuffer);for(let qi=0;qi<be;qi++)bt&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,we.get(S).__webglTexture,z,Ae+qi),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,we.get(F).__webglTexture,ae,_t+qi)),I.blitFramebuffer(Le,Ue,me,Se,Xe,rt,me,Se,I.DEPTH_BUFFER_BIT,I.NEAREST);ve.bindFramebuffer(I.READ_FRAMEBUFFER,null),ve.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(z!==0||S.isRenderTargetTexture||we.has(S)){let bn=we.get(S),Kt=we.get(F);ve.bindFramebuffer(I.READ_FRAMEBUFFER,Pf),ve.bindFramebuffer(I.DRAW_FRAMEBUFFER,Lf);for(let rn=0;rn<be;rn++)bt?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,bn.__webglTexture,z,Ae+rn):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,bn.__webglTexture,z),yn?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Kt.__webglTexture,ae,_t+rn):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Kt.__webglTexture,ae),z!==0?I.blitFramebuffer(Le,Ue,me,Se,Xe,rt,me,Se,I.COLOR_BUFFER_BIT,I.NEAREST):yn?I.copyTexSubImage3D(yt,ae,Xe,rt,_t+rn,Le,Ue,me,Se):I.copyTexSubImage2D(yt,ae,Xe,rt,Le,Ue,me,Se);ve.bindFramebuffer(I.READ_FRAMEBUFFER,null),ve.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else yn?S.isDataTexture||S.isData3DTexture?I.texSubImage3D(yt,ae,Xe,rt,_t,me,Se,be,at,Re,ut.data):F.isCompressedArrayTexture?I.compressedTexSubImage3D(yt,ae,Xe,rt,_t,me,Se,be,at,ut.data):I.texSubImage3D(yt,ae,Xe,rt,_t,me,Se,be,at,Re,ut):S.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,ae,Xe,rt,me,Se,at,Re,ut.data):S.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,ae,Xe,rt,ut.width,ut.height,at,ut.data):I.texSubImage2D(I.TEXTURE_2D,ae,Xe,rt,me,Se,at,Re,ut);I.pixelStorei(I.UNPACK_ROW_LENGTH,tt),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,hn),I.pixelStorei(I.UNPACK_SKIP_PIXELS,As),I.pixelStorei(I.UNPACK_SKIP_ROWS,un),I.pixelStorei(I.UNPACK_SKIP_IMAGES,yr),ae===0&&F.generateMipmaps&&I.generateMipmap(yt),ve.unbindTexture()},this.initRenderTarget=function(S){we.get(S).__webglFramebuffer===void 0&&Ve.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Ve.setTextureCube(S,0):S.isData3DTexture?Ve.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Ve.setTexture2DArray(S,0):Ve.setTexture2D(S,0),ve.unbindTexture()},this.resetState=function(){A=0,C=0,D=null,ve.reset(),te.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=je._getDrawingBufferColorSpace(e),t.unpackColorSpace=je._getUnpackColorSpace()}};var ph=(i,e,t)=>{let n=Be[i],s=n.replace(e,t);if(s===n)throw new Error("three.js changed: "+i);Be[i]=s};ph("lights_fragment_begin","getPointLightInfo( pointLight, geometryPosition, directLight );","if ( pointLight.color != vec3( 0.0 ) ) { getPointLightInfo( pointLight, geometryPosition, directLight ); if ( directLight.visible ) {");var Vd="RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );";ph("lights_fragment_begin",Vd,Vd+" } }");ph("shadowmap_pars_fragment",/(uv -= f \* texelSize;\s*)shadow = \(/,`$1shadow = 0.2 * ( texture2DCompare( shadowMap, uv, shadowCoord.z ) + texture2DCompare( shadowMap, uv - texelSize, shadowCoord.z ) + texture2DCompare( shadowMap, uv + 2.0 * texelSize, shadowCoord.z ) +
  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ) + texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ) );
 if ( shadow > 0.01 && shadow < 0.99 ) shadow = (`);var Qg=new ls(-1,1,1,-1,0,1),mh=class extends Pt{constructor(){super(),this.setAttribute("position",new ot([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ot([0,2,0,0,2,0],2))}},Kg=new mh,bl=class{constructor(e){this._mesh=new wt(Kg,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Qg)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var e2="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",gh=(i,e,t={})=>new Zt({uniforms:i,vertexShader:e2,fragmentShader:e,depthTest:!1,depthWrite:!1,toneMapped:!1,...t}),Gd=5;function t2(i,e){let t=i.getContext();if(t.isContextLost())return;i.initRenderTarget(e);let n=i.properties.get(e),{state:s}=i;n.__webglDepthbuffer&&(s.bindFramebuffer(t.FRAMEBUFFER,n.__webglFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.RENDERBUFFER,null),s.bindFramebuffer(t.FRAMEBUFFER,null),t.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglDepthbuffer=void 0)}var _l=class{constructor(e,t=2,n=4){this.renderer=e,this.samples=n,this.solid=!1,this.quad=new bl,this.bloom=.55,this.vignette=.32,this.saturation=1.14,this.aberration=0,this.zoom=0,this.flash=0,this.flashColor=new De("#ffffff"),this.down=gh({map:{value:null},texel:{value:new Ge},first:{value:0}},`
   varying vec2 vUv;uniform sampler2D map;uniform vec2 texel;uniform float first;
   vec3 tap(vec2 o){vec3 c=min(texture2D(map,vUv+o*texel).rgb,vec3(24.));
    if(first>.5){float l=max(c.r,max(c.g,c.b));float k=max(0.,l-1.);k=k*k/(k+.35);c*=k/max(l,1e-4);c/=1.+max(c.r,max(c.g,c.b))*.12;}return c;}
   void main(){vec3 c=tap(vec2(0.))*.25;
    c+=(tap(vec2(-1.,-1.))+tap(vec2(1.,-1.))+tap(vec2(-1.,1.))+tap(vec2(1.,1.)))*.125;
    c+=(tap(vec2(-2.,0.))+tap(vec2(2.,0.))+tap(vec2(0.,-2.))+tap(vec2(0.,2.)))*.0625;
    gl_FragColor=vec4(c,1.);}`),this.up=gh({map:{value:null},texel:{value:new Ge},gain:{value:1}},`
   varying vec2 vUv;uniform sampler2D map;uniform vec2 texel;uniform float gain;
   void main(){vec2 t=texel;vec3 c=texture2D(map,vUv).rgb*4.;
    c+=(texture2D(map,vUv+vec2(t.x,0.)).rgb+texture2D(map,vUv-vec2(t.x,0.)).rgb+texture2D(map,vUv+vec2(0.,t.y)).rgb+texture2D(map,vUv-vec2(0.,t.y)).rgb)*2.;
    c+=texture2D(map,vUv+t).rgb+texture2D(map,vUv-t).rgb+texture2D(map,vUv+vec2(t.x,-t.y)).rgb+texture2D(map,vUv+vec2(-t.x,t.y)).rgb;
    gl_FragColor=vec4(c/16.*gain,1.);}`,{blending:Qr,transparent:!0}),this.out=gh({map:{value:null},glow:{value:null},bloom:{value:0},vignette:{value:0},saturation:{value:1},aberration:{value:0},zoom:{value:0},flash:{value:0},flashColor:{value:this.flashColor},seed:{value:0},toneMappingExposure:{value:1}},`
   varying vec2 vUv;uniform sampler2D map,glow;uniform float bloom,vignette,saturation,aberration,zoom,flash,seed;uniform vec3 flashColor;
   #include <tonemapping_pars_fragment>
   float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
   void main(){vec2 d=vUv-.5;float r2=dot(d,d);vec4 s=texture2D(map,vUv);vec3 c=s.rgb;
    if(zoom>.002){float n=hash(gl_FragCoord.xy);vec3 acc=c;for(int i=1;i<8;i++){float k=(float(i)-n)/8.;acc+=texture2D(map,vUv-d*k*zoom*.22).rgb;}c=mix(c,acc/8.,smoothstep(.015,.16,r2));}
    if(aberration>.002){vec2 o=d*r2*aberration*.09;c.r=texture2D(map,vUv-o).r;c.b=texture2D(map,vUv+o).b;}
    vec3 g=texture2D(glow,vUv).rgb*bloom;c+=g;
    c=mix(c,flashColor*2.4,flash);
    c=ACESFilmicToneMapping(c);
    float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,saturation));
    c*=1.-vignette*smoothstep(.12,.62,r2);
    float a=clamp(max(s.a,max(g.r,max(g.g,g.b))),0.,1.);
    gl_FragColor=sRGBTransferOETF(vec4(c,a));
    gl_FragColor.rgb+=(hash(gl_FragCoord.xy+7.)-.5)/255.;}`,{premultipliedAlpha:!0}),this.setTier(t)}setTier(e){let t=["EXT_color_buffer_float","EXT_color_buffer_half_float"].some(r=>this.renderer.extensions.has(r));this.tier=t?e:0;let n=this.renderer.getContext(),s=t&&this.renderer.extensions.has("EXT_color_buffer_float")&&n.getInternalformatParameter(n.RENDERBUFFER,n.R11F_G11F_B10F,n.SAMPLES);this.compact=s?.[0]>=this.samples,this.release(),this.w&&this.resize(this.w,this.h,this.solid)}release(){this.main?.dispose(),this.mips?.forEach(e=>e.dispose()),this.main=this.mips=null}format(e){return e&&this.compact?{format:no,type:to}:{type:Oi}}resize(e,t,n=!1){if(this.w=e=Math.max(2,Math.round(e)),this.h=t=Math.max(2,Math.round(t)),this.tier<=0)return this.release();this.solid!==n&&(this.main?.dispose(),this.main=null,this.solid=n),this.main?this.main.setSize(e,t):this.main=new pn(e,t,{...this.format(n),samples:this.samples,resolveDepthBuffer:!1}),t2(this.renderer,this.main);let s=r=>[Math.max(2,e>>r+1),Math.max(2,t>>r+1)];this.mips?this.mips.forEach((r,o)=>r.setSize(...s(o))):this.mips=Array.from({length:Gd},(r,o)=>new pn(...s(o),{...this.format(!0),depthBuffer:!1}))}prepare(e,t,n=!0){let s=this.renderer,r=this.tier>0&&this.main||null,o=r?r.viewport:s.getViewport(new ht),a=o.clone();if(s.toneMapping=r?Mn:cs,s.setRenderTarget(r),s.compile(e,t),!n)return s.setRenderTarget(null);r?o.set(0,0,4,4):s.setViewport(0,0,4,4),s.setRenderTarget(r),s.render(e,t),r?o.copy(a):s.setViewport(a),s.setRenderTarget(null)}blit(e,t){this.quad.material=e,this.renderer.setRenderTarget(t),this.quad.render(this.renderer)}render(e,t,n=null){let s=this.renderer;if(this.tier<=0||!this.main){s.setRenderTarget(null),s.toneMapping=cs;let h=s.getPixelRatio(),u=n&&s.getViewport(new ht);n&&s.setViewport(0,n.y/h,u.z,n.height/h),s.render(e,t),n&&s.setViewport(u);return}let r=s.autoClear;s.toneMapping=Mn,n&&this.main.viewport.set(0,n.y,this.w,n.height),s.setRenderTarget(this.main),s.render(e,t),n&&this.main.viewport.set(0,0,this.w,this.h),this.calls=s.info.render.calls,this.triangles=s.info.render.triangles,s.autoClear=!1;let o=this.down.uniforms,a=this.up.uniforms,c=this.out.uniforms,l=this.main;this.mips.forEach((h,u)=>{o.map.value=l.texture,o.texel.value.set(1/l.width,1/l.height),o.first.value=u?0:1,this.blit(this.down,h),l=h});for(let h=Gd-1;h>0;h--){let u=this.mips[h];a.map.value=u.texture,a.texel.value.set(1/u.width,1/u.height),a.gain.value=.9,this.blit(this.up,this.mips[h-1])}c.map.value=this.main.texture,c.glow.value=this.mips[0].texture,c.toneMappingExposure.value=s.toneMappingExposure,c.seed.value=(c.seed.value+.17)%10;for(let h of["bloom","vignette","saturation","aberration","zoom","flash"])c[h].value=this[h];this.blit(this.out,null),s.autoClear=r}dispose(){this.release(),this.quad.dispose(),[this.down,this.up,this.out].forEach(e=>e.dispose())}};var xh=.016666666666666666,Hd="beybattleGraphics",n2=6048e5,vl=1/45,yh=4,i2=()=>{try{return globalThis.localStorage}catch{return null}};function s2(i){let e=[];for(let t=i;t>=0;t--){let n=t<i;for(let s of[1,.82,.64])e.push({tier:t,sharpness:s,lean:n});n||e.push({tier:t,sharpness:.64,lean:!0})}return e}var wl=class{constructor(e,t=i2()){this.top=e,this.steps=s2(e),this.storage=t,this.step=this.floor=0;try{let n=JSON.parse(t.getItem(Hd));n?.top===e&&this.steps[n.step]&&(this.step=n.step,this.steps[n.floor]&&Date.now()-n.at<n2&&(this.floor=n.floor))}catch{}this.kept=this.step,this.reset()}get now(){return this.steps[this.step]}reset(){this.slot=xh,this.probed=!1,this.calm()}calm(){this.probe=0,this.debt=this.time=this.late=0,this.fastest=1}begin(){let e=this.time>10&&this.late<this.time*.02&&this.slot<.01818181818181818;return e&&this.keep(),this.trial=e&&this.step>this.floor,this.trial&&this.step--,this.slot>vl&&++this.saved%4?this.calm():(this.saved=0,this.reset()),this.trial}frame(e){if(e>.25)return"";if(this.probe>0)return this.fastest=Math.min(this.fastest,e),--this.probe?"":(this.probed=!0,this.slot=Math.min(1/30,Math.max(xh,this.fastest)),this.slot>vl?(this.debt=0,""):this.down());e<vl&&(this.slot>vl&&(this.probed=!1),this.slot=xh);let t=e>this.slot*1.26;return this.time+=e,t&&(this.late+=e),this.debt=Math.min(2,Math.max(0,this.debt+(t?e:-e*.2))),this.debt<.8?"":this.probed?this.down():(this.probe=yh,this.fastest=1,"probe")}down(){if(this.debt=this.time=this.late=0,this.step>=this.steps.length-1)return"";this.step++;let e=this.trial;return e&&(this.floor=this.step,this.trial=!1),this.keep(e),"step"}keep(e){if(!(this.kept===this.step&&!e)){this.kept=this.step;try{this.storage?.setItem(Hd,JSON.stringify({top:this.top,step:this.step,...this.floor&&{floor:this.floor,at:Date.now()}}))}catch{}}}};var Ne=Math.PI*2,Sl=(i,e=0,t=1)=>i<e?e:i>t?t:i,Bn=(i,e,t)=>i+(e-i)*t,ei=(i,e,t)=>[Bn(i[0],e[0],t),Bn(i[1],e[1],t),Bn(i[2],e[2],t)],xs=(i,e,t)=>{let n=Sl((t-i)/(e-i));return n*n*(3-2*n)},gn=(i,e,t=1)=>[i[0]+e[0]*t,i[1]+e[1]*t,i[2]+e[2]*t],co=(i,e)=>[i[1]*e[2]-i[2]*e[1],i[2]*e[0]-i[0]*e[2],i[0]*e[1]-i[1]*e[0]],r2=(i,e)=>i[0]*e[0]+i[1]*e[1]+i[2]*e[2],On=i=>{let e=Math.hypot(i[0],i[1],i[2])||1;return[i[0]/e,i[1]/e,i[2]/e]};function Tn(i,e){if(typeof i=="number")return i;if(typeof i=="function")return i(e);let t=i.length-1,n=Sl(e)*t,s=Math.min(t-1,Math.floor(n)),r=n-s,o=i[Math.max(0,s-1)],a=i[s],c=i[s+1],l=i[Math.min(t,s+2)],h=(u,d,f,g)=>.5*(2*d+(f-u)*r+(2*u-5*d+4*f-g)*r*r+(3*d-u-3*f+g)*r*r*r);return typeof a=="number"?h(o,a,c,l):[h(o[0],a[0],c[0],l[0]),h(o[1],a[1],c[1],l[1]),h(o[2],a[2],c[2],l[2])]}var ar={smooth:0,scale:1,fur:2,rock:3,metal:4,crystal:5},Ml=class{constructor(e,t=1){this.pal=e,this.q=t,this.pos=[],this.nor=[],this.col=[],this.rig=[],this.surf=[],this.idx=[],this.bones=[{name:"root",parent:-1,p:new O}],this.m=new Ye,this.nm=new Oe,this.stack=[],this.v=new O}at(e,t,n,s){this.stack.push(this.m.clone());let r=typeof n=="number"?[n,n,n]:n;this.m.multiply(new Ye().compose(new O(...e),new Bt().setFromEuler(new At(...t)),new O(...r))),this.nm.getNormalMatrix(this.m),s(),this.m=this.stack.pop(),this.nm.getNormalMatrix(this.m)}pair(e){e(1,"L"),e(-1,"R")}bone(e,t,n){return this.bones.push({name:e,parent:this.find(t),p:new O(...n).applyMatrix4(this.m)}),this.bones.length-1}find(e){return typeof e=="number"?e:Math.max(0,this.bones.findIndex(t=>t.name===e))}vert(e,t,n,s,r,o,a,c,l,h,u,d){let f=this.v;f.set(e[0],e[1],e[2]).applyMatrix4(this.m),this.pos.push(f.x,f.y,f.z),f.set(t[0],t[1],t[2]).applyMatrix3(this.nm).normalize(),this.nor.push(f.x,f.y,f.z),this.col.push(n[0],n[1],n[2],s),this.rig.push(r,o,a,c),this.surf.push(l,h,u,d)}get count(){return this.pos.length/3}grid(e,t,n){for(let s=0;s<t;s++)for(let r=0;r<n;r++){let o=e+s*(n+1)+r,a=o+n+1;this.idx.push(o,a,o+1,a,a+1,o+1)}}detail(e,t=2){return Math.max(t,Math.round(e*this.q))}sweep(e,{w:t=.1,h:n=t,n:s=6,seg:r=8,up:o=[0,1,0],color:a=this.pal.body,tip:c=a,glow:l=0,tipGlow:h=l,bone:u=0,bones:d=null,flex:f=0,mat:g=0,belly:x=null,spiral:m=0,from:p=0}={}){let v=this.detail(r,Math.min(r,3)),_=s>5?this.detail(s,5):s,y=this.count,T=d?d.map(V=>this.find(V)):null,A=this.find(u),C=typeof o[0]=="number",D=typeof t=="number",M=!D&&typeof n=="number"?Math.max(...t)*.4:0,w=null,L=0,N=null;for(let V=0;V<=v;V++){let U=V/v,G=Tn(e,U),Y=gn(Tn(e,Math.min(1,U+.02)),Tn(e,Math.max(0,U-.02)),-1),re=Math.hypot(...Y)||1,q=On(Y);N&&(L+=Math.hypot(G[0]-N[0],G[1]-N[1],G[2]-N[2])),N=G;let ce=C?o:Tn(o,U),ue=co(ce,q);Math.hypot(...ue)<.12&&w&&(ue=w),ue=On(gn(ue,q,-r2(ue,q))),w=ue,ce=co(q,ue);let _e=Math.max(0,Tn(t,U)),ke=Math.max(0,n===t?_e:M?n*Math.min(1,_e/M):Tn(n,U)),nt=D?0:(Tn(t,Math.min(1,U+.02))-Tn(t,Math.max(0,U-.02)))/re,$e=U*U*f,He=ei(a,c,U),K=Bn(l,h,U),ie=A,xe=A,Ce=0;if(T){let ge=Bn(p,1,U)*(T.length-1),Ie=Math.min(T.length-1,Math.floor(ge));ie=T[Ie],xe=T[Math.min(T.length-1,Ie+1)],Ce=xs(0,1,ge-Ie)}for(let ge=0;ge<=_;ge++){let Ie=ge/_*Ne+m*U,mt=Math.cos(Ie),I=Math.sin(Ie),et=m?1+.16*Math.cos(Ie*3-m*U*4):1,Pe=gn(gn(G,ue,mt*_e*et),ce,I*ke*et),Ee=On(gn(On(gn(gn([0,0,0],ue,mt/(_e+.004)),ce,I/(ke+.004))),q,-nt)),ve=x&&I<-.3;this.vert(Pe,Ee,ve?x:He,K,ie,xe,Ce,$e,ge/_*Ne*Math.max(.12,(_e+ke)/2),L,s<6?Math.abs(mt)**3:0,ve&&g===1?0:g)}}this.grid(y,v,_)}hoop(e,t,n,{ry:s=t,...r}={}){let o=On(co(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n)),a=On(co(n,o)),c=r.seg||24;this.sweep(l=>gn(gn(e,o,Math.cos(l*Ne)*t),a,Math.sin(l*Ne)*s),{...r,seg:c,up:l=>gn(gn([0,0,0],o,Math.cos(l*Ne)),a,Math.sin(l*Ne))})}orb(e,t,{rot:n=[0,0,0],n:s=10,color:r=this.pal.eye,glow:o=0,bone:a=0,mat:c=0,flex:l=0}={}){let h=this.detail(s,6),u=Math.max(4,Math.round(h*.6)),d=this.find(a),f=typeof t=="number"?[t,t,t]:t;this.at(e,n,1,()=>{let g=this.count;for(let x=0;x<=u;x++)for(let m=0;m<=h;m++){let p=x/u*Math.PI,v=m/h*Ne,_=[Math.sin(p)*Math.cos(v),Math.cos(p),Math.sin(p)*Math.sin(v)];this.vert([_[0]*f[0],_[1]*f[1],_[2]*f[2]],[_[0]/f[0],_[1]/f[1],_[2]/f[2]],r,o,d,d,0,l,m/h,x/u,0,c)}this.grid(g,u,h)})}sheet(e,t,n,{color:s=this.pal.body,tip:r=s,glow:o=0,tipGlow:a=o,bone:c=0,bone2:l=c,blend:h=null,flex:u=0,mat:d=0,edge:f=null}={}){let g=this.detail(t,3),x=this.detail(n,3),m=this.count,p=this.find(c),v=this.find(l),_=.004;for(let y=0;y<=x;y++)for(let T=0;T<=g;T++){let A=T/g,C=y/x,D=e(A,C),M=A>.5?-_:_,w=C>.5?-_:_,L=On(co(gn(e(A+M,C),D,-1).map(N=>N/M),gn(e(A,C+w),D,-1).map(N=>N/w)));this.vert(D,L,ei(s,r,C),Bn(o,a,C),p,v,h?h(A,C):0,u*C*C,A*2,C*2,f?f(A,C):0,d)}this.grid(m,x,g)}slab(e,{depth:t=.12,bevel:n=.82,dome:s=0,color:r=this.pal.body,rim:o=r,glow:a=0,rimGlow:c=0,bone:l=0,mat:h=4}={}){let u=this.find(l),d=e.length,f=(g,x,m,p,v,_,y)=>(this.vert([g,x,m],p,v,_,u,u,0,0,g*1.5,x*1.5,y,h),this.count-1);for(let g of[1,-1]){let x=f(0,0,g*(t+s),[0,0,g],r,a,0),m=[],p=[],v=[];for(let _=0;_<=d;_++){let[y,T]=e[_%d],A=Math.hypot(y,T)||1;m.push(f(y*n,T*n,g*t,On([y/A*s*1.5,T/A*s*1.5,g]),r,a,0)),p.push(f(y*n,T*n,g*t,On([y/A,T/A,g*.8]),o,c,.4)),v.push(f(y,T,0,On([y/A,T/A,g*.4]),o,c,1))}for(let _=0;_<d;_++)this.idx.push(x,m[_],m[_+1],p[_],v[_],p[_+1],v[_],v[_+1],p[_+1])}}clay(e,t,n={}){let s=new bh(this.pal,n);t(s),s.mesh(this,e/Math.sqrt(this.q))}geometry(){let e=new Pt,t=(n,s)=>new Ut(new Float32Array(n),s);return e.setAttribute("position",t(this.pos,3)),e.setAttribute("normal",t(this.nor,3)),e.setAttribute("aCol",t(this.col,4)),e.setAttribute("aRig",t(this.rig,4)),e.setAttribute("aSurf",t(this.surf,4)),e.setIndex(this.count>65535?new Ut(new Uint32Array(this.idx),1):new Ut(new Uint16Array(this.idx),1)),e}},bh=class{constructor(e,{sym:t=!0,mat:n=0,bump:s=null}={}){this.pal=e,this.sym=t,this.mat=n,this.bump=s,this.prims=[]}push(e,t,n,{rot:s=null,k:r=.18,color:o=this.pal.body,bone:a=0,op:c=0,pair:l=!1,soft:h=.12,b:u=null,rb:d=0}={}){let f=s?new Ye().makeRotationFromEuler(new At(...s)).transpose().elements:null;this.prims.push({type:e,c:t,r:n,inv:f,k:r,color:o,bone:a,op:c,pair:l,soft:h,b:u,rb:d,reach:e?Math.max(n[0],d):Math.max(...n)})}ball(e,t,n){this.push(0,e,typeof t=="number"?[t,t,t]:t,n)}limb(e,t,n,s,r={}){this.push(1,e,[n,n,n],{...r,b:t,rb:s})}cut(e,t,n={}){this.ball(e,t,{k:.08,...n,op:1})}paint(e,t,n={}){this.ball(e,t,{...n,op:2})}dist(e,t,n,s){if(e.pair&&t<0&&(t=-t),t-=e.c[0],n-=e.c[1],s-=e.c[2],e.type){let g=e.b[0]-e.c[0],x=e.b[1]-e.c[1],m=e.b[2]-e.c[2],p=Sl((t*g+n*x+s*m)/(g*g+x*x+m*m));return Math.hypot(t-g*p,n-x*p,s-m*p)-e.r[0]-(e.rb-e.r[0])*p}if(e.inv){let g=e.inv,x=g[0]*t+g[4]*n+g[8]*s,m=g[1]*t+g[5]*n+g[9]*s;s=g[2]*t+g[6]*n+g[10]*s,t=x,n=m}let r=e.r,o=t/r[0],a=n/r[1],c=s/r[2],l=Math.sqrt(o*o+a*a+c*c),h=o/r[0],u=a/r[1],d=c/r[2],f=Math.sqrt(h*h+u*u+d*d);return f<1e-6?-Math.min(r[0],r[1],r[2]):l*(l-1)/f}field(e,t,n){let s=9;for(let r of this.prims){if(r.op===2)continue;let o=this.dist(r,e,t,n),a=r.k;if(r.op){let c=Math.max(a-Math.abs(-o-s),0)/a;s=Math.max(s,-o)+c*c*a*.25}else{let c=Math.max(a-Math.abs(o-s),0)/a;s=Math.min(s,o)-c*c*a*.25}}return this.bump?s+this.bump(e,t,n):s}mesh(e,t){let n=[1e9,1e9,1e9],s=[-1e9,-1e9,-1e9];for(let T of this.prims)if(!T.op)for(let A of T.b?[T.c,T.b]:[T.c])for(let C=0;C<3;C++)n[C]=Math.min(n[C],A[C]-T.reach),s[C]=Math.max(s[C],A[C]+T.reach),C===0&&(T.pair||this.sym)&&(n[0]=Math.min(n[0],-A[0]-T.reach),s[0]=Math.max(s[0],-A[0]+T.reach));let r=[0,1,2].map(T=>s[T]-n[T]),o=r.indexOf(Math.max(...r)),a=(o+1)%3,c=(o+2)%3;this.wrap={ax:o,p1:a,p2:c,c1:(n[a]+s[a])/2,c2:(n[c]+s[c])/2,r:(r[a]+r[c])*.19};let l=[0,1,2].map(T=>Math.ceil((s[T]-n[T])/t)+4),h=[0,1,2].map(T=>(n[T]+s[T])/2-(l[T]-1)*t/2),[u,d,f]=l,g=new Float32Array(u*d*f),x=this.sym?Math.ceil(u/2):u,m=(T,A,C)=>T+u*(A+d*C);for(let T=0;T<f;T++)for(let A=0;A<d;A++)for(let C=0;C<x;){let D=this.field(h[0]+C*t,h[1]+A*t,h[2]+T*t),M=Math.max(1,Math.min(x-C,Math.floor(Math.abs(D)/t*.6)));for(let w=0;w<M;w++)g[m(C+w,A,T)]=D,this.sym&&(g[m(u-1-C-w,A,T)]=D);C+=M}let p=new Int32Array(u*d*f).fill(-1),v=[1,u,u*d],_=this.prims.map(T=>e.find(T.bone)),y=new Float32Array(e.bones.length);for(let T=0;T<f-1;T++)for(let A=0;A<d-1;A++)for(let C=0;C<u-1;C++){let D=m(C,A,T),M=0;for(let U=0;U<8;U++)g[D+(U&1)+(U>>1&1)*u+(U>>2)*u*d]<0&&(M|=1<<U);if(!M||M===255)continue;let w=0,L=0,N=0,V=0;for(let U=0;U<8;U++)for(let G=0;G<3;G++){if(U>>G&1)continue;let Y=U|1<<G;if((M>>U&1)===(M>>Y&1))continue;let re=g[D+(U&1)+(U>>1&1)*u+(U>>2)*u*d],q=g[D+(Y&1)+(Y>>1&1)*u+(Y>>2)*u*d],ce=re/(re-q);w+=(U&1)+(G===0?ce:0),L+=(U>>1&1)+(G===1?ce:0),N+=(U>>2)+(G===2?ce:0),V++}p[D]=e.count,this.skin(e,h[0]+(C+w/V)*t,h[1]+(A+L/V)*t,h[2]+(T+N/V)*t,_,y)}for(let T=1;T<f-1;T++)for(let A=1;A<d-1;A++)for(let C=1;C<u-1;C++)for(let D=0;D<3;D++){let M=m(C,A,T);if(g[M]<0==g[M+v[D]]<0)continue;let w=v[(D+1)%3],L=v[(D+2)%3],N=p[M-w-L],V=p[M-L],U=p[M],G=p[M-w];N>=0&&V>=0&&U>=0&&G>=0&&e.idx.push(N,V,U,N,U,G)}}skin(e,t,n,s,r,o){let c=this.field(t+.012,n-.012,s-.012),l=this.field(t-.012,n-.012,s+.012),h=this.field(t-.012,n+.012,s-.012),u=this.field(t+.012,n+.012,s+.012),d=On([c-l-h+u,-c-l+h+u,-c+l-h+u]),f=(c+l+h+u)/4;t-=d[0]*f,n-=d[1]*f,s-=d[2]*f;let g=0,x=0,m=0,p=1e-6;o.fill(9),this.prims.forEach((U,G)=>{if(U.op)return;let Y=this.dist(U,t,n,s),re=Math.exp(-Math.max(0,Y)*14/(U.k*4+.3))+1e-5;g+=U.color[0]*re,x+=U.color[1]*re,m+=U.color[2]*re,p+=re,Y<o[r[G]]&&(o[r[G]]=Y)});let v=[g/p,x/p,m/p];for(let U of this.prims)U.op===2&&(v=ei(v,U.color,1-xs(-U.soft,U.soft,this.dist(U,t,n,s))));let _=0,y=0;o.forEach((U,G)=>{U<o[_]&&(_=G)}),y=_?0:o.length>1?1:0,o.forEach((U,G)=>{G!==_&&U<o[y]&&(y=G)});let T=[t,n,s],{ax:A,p1:C,p2:D,c1:M,c2:w,r:L}=this.wrap,N=T[C]-M,V=T[D]-w;e.vert(T,d,v,0,_,y,y===_?0:.5*(1-xs(0,.45,o[y]-o[_])),0,Math.atan2(V,N)*L,T[A],xs(L*.35,L*.95,Math.hypot(N,V))-1,this.mat)}};var H=i=>new De(i).toArray(),jt=(i,e,t=0)=>Array.from({length:i},(n,s)=>[Math.cos(s/i*Ne+t)*e,Math.sin(s/i*Ne+t)*e]),Ze=H("#10143a"),We=H("#ffc42e"),ys=H("#ff7a1a"),Qe=H("#fff6ea"),_h=new Map,yi=class extends Ml{constructor(e=1){super({body:Ze,eye:Qe},e)}add(e,t,{p:n=[0,0,0],r:s=[0,0,0],s:r=1,glow:o=0}={}){this.at(n,s,r,()=>{let a=e.attributes.position,c=e.attributes.normal,l=this.count,h=this.v;for(let d=0;d<a.count;d++){h.fromBufferAttribute(a,d);let f=[h.x,h.y,h.z];h.fromBufferAttribute(c,d),this.vert(f,[h.x,h.y,h.z],typeof t=="function"?t(f):t,o,0,0,0,0,0,0,0,0)}let u=e.index?e.index.array:a.count;if(typeof u=="number")for(let d=0;d<u;d++)this.idx.push(l+d);else for(let d of u)this.idx.push(l+d)})}lathe(e,t,n={}){let s=n.n||18,r=s+JSON.stringify(e);_h.has(r)||_h.set(r,new qr(e.map(([o,a])=>new Ge(o,a)),s)),this.add(_h.get(r),t,n)}rod(e,t,n,s={}){let r=Math.min(e,t)*(s.round??.25);this.lathe([[0,-t/2],[e-r,-t/2],[e,-t/2+r],[e,t/2-r],[e-r,t/2],[0,t/2]],n,{n:12,...s})}box(e,[t,n,s],r,{b:o=.05,r:a=[0,0,0],glow:c=0,top:l=r}={}){let h=[t/2,n/2,s/2],u=h.map(d=>Math.min(o,d*.9));this.at(e,a,1,()=>{let d=this.count,f=(p,v)=>d+p*3+v,g=(p,v)=>p>>v&1?1:-1;for(let p=0;p<8;p++)for(let v=0;v<3;v++)this.vert([0,1,2].map(_=>g(p,_)*(_===v?h[_]:h[_]-u[_])),[0,1,2].map(_=>_===v?g(p,_):0),p>>1&1?l:r,c,0,0,0,0,0,0,0,0);let x=p=>{let v=(p-d)*3,_=Math.floor((p-d)/3),y=(p-d)%3;return[0,1,2].map(T=>g(_,T)*(T===y?h[T]:h[T]-u[T]))},m=(p,v,_)=>{let y=x(p),T=x(v),A=x(_),C=T.map((L,N)=>L-y[N]),D=A.map((L,N)=>L-y[N]),M=y.map((L,N)=>L+T[N]+A[N]),w=(C[1]*D[2]-C[2]*D[1])*M[0]+(C[2]*D[0]-C[0]*D[2])*M[1]+(C[0]*D[1]-C[1]*D[0])*M[2];this.idx.push(p,w>0?v:_,w>0?_:v)};for(let p=0;p<3;p++){let v=1<<(p+1)%3,_=1<<(p+2)%3;for(let y of[0,1<<p])m(f(y,p),f(y|v,p),f(y|v|_,p)),m(f(y,p),f(y|v|_,p),f(y|_,p))}for(let p=0;p<3;p++){let v=(p+1)%3,_=(p+2)%3;for(let y=0;y<8;y++)if(!(y>>p&1)){let T=y|1<<p;m(f(y,v),f(T,v),f(T,_)),m(f(y,v),f(T,_),f(y,_))}}for(let p=0;p<8;p++)m(f(p,0),f(p,1),f(p,2))})}plate(e,{p:t=[0,0,0],r:n=[0,0,0],s=1,...r}){this.at(t,n,s,()=>this.slab(e,{depth:.04,bevel:.8,...r}))}face(){let e=this.pos,t=this.nor,n=this.idx;for(let s=0;s<n.length;s+=3){let r=n[s]*3,o=n[s+1]*3,a=n[s+2]*3,c=e[o]-e[r],l=e[o+1]-e[r+1],h=e[o+2]-e[r+2],u=e[a]-e[r],d=e[a+1]-e[r+1],f=e[a+2]-e[r+2];if((l*f-h*d)*(t[r]+t[o]+t[a])+(h*u-c*f)*(t[r+1]+t[o+1]+t[a+1])+(c*d-l*u)*(t[r+2]+t[o+2]+t[a+2])<0){let g=n[s+1];n[s+1]=n[s+2],n[s+2]=g}}}geometry(){this.face();let e=new Pt;return e.setAttribute("position",new ot(this.pos,3)),e.setAttribute("normal",new ot(this.nor,3)),e.setAttribute("aCol",new ot(this.col,4)),e.setIndex(this.idx),e.computeBoundingSphere(),e}};function Vn(i,{y:e=0,z:t=0,x:n=.15,r:s=.1,tall:r=1.25,iris:o=null,glow:a=.12,lid:c=null,turn:l=.25}={}){i.pair(h=>{i.at([h*n,e,t],[0,h*l,0],1,()=>{i.orb([0,0,0],[s,s*r,s*.45],{color:Qe,glow:a,n:12}),o&&i.orb([-h*s*.08,0,s*.2],[s*.74,s*r*.74,s*.36],{color:o,glow:a*2,n:12}),i.orb([-h*s*.1,-s*.02,s*.3],[s*.5,s*r*.56,s*.32],{color:H("#090b22"),n:12}),i.orb([h*s*.16,s*.3,s*.56],s*.17,{color:Qe,glow:.9,n:6}),c&&i.orb([0,s*.3,-s*.04],[s*1.16,s*r*.98,s*.42],{color:c,n:12})})})}var{sin:Y_,cos:$_,PI:Z_}=Math;var{sin:ev,cos:tv,PI:nv}=Math;var a2=i=>Bn(.62,Ne-.62,i/7),iv=Array.from({length:8},(i,e)=>({name:"arm"+e,angle:a2(e),phase:e*1.7}));var{sin:c2,cos:h2,PI:cv}=Math,qd=(i,e,t=0,n=e)=>Array.from({length:i},(s,r)=>[h2(r/i*Ne+t)*e,c2(r/i*Ne+t)*n]);var{sin:Mv,cos:Sv,PI:u2}=Math,d2=ar.crystal,bs=ar.metal,f2=[0,0,1];var ho=[[1,.05,.3],[.62,.07,1],[.1,.18,1],[0,.5,1],[0,.8,.42],[1,.5,.02]];function Yd(i,{plate:e,gold:t,ember:n,prism:s}){let r="head",o=f2;i.orb([0,.08,-.12],[.6,.74,.6],{color:e,bone:r,n:14,mat:bs}),i.slab([[0,.42],[.3,.56],[.62,.34],[.56,-.2],[.34,-.66],[0,-.92],[-.34,-.66],[-.56,-.2],[-.62,.34],[-.3,.56]],{depth:.38,bevel:.8,dome:.16,color:[.03,.015,.09],rim:e,bone:r,mat:bs}),i.pair(a=>{i.sweep([[a*.1,.05,.62],[a*.32,.15,.56],[a*.56,.33,.4]],{w:[.02,.085,0],h:.06,n:4,seg:6,up:o,color:[1,.66,.22],glow:4.2,bone:r}),i.sweep([[a*.02,.14,.72],[a*.34,.36,.62],[a*.72,.66,.34]],{w:[.1,.13,.04],h:.12,n:4,seg:5,up:o,color:t,tip:n,tipGlow:.3,bone:r,mat:bs}),i.sweep([[a*.6,.2,.3],[a*.46,-.32,.46],[a*.12,-.86,.5]],{w:[.1,.2,.06],h:.13,n:4,seg:6,up:o,color:t,bone:r,mat:bs}),i.sweep([[a*.3,.58,.3],[a*.78,1,.18],[a*1,1.62,0]],{w:[.17,.16,0],h:[.15,.13,0],n:6,seg:9,color:t,tip:n,tipGlow:1,bone:r,mat:bs});for(let c=0;c<3;c++)i.sweep([[a*(.42+c*.08),.5-c*.3,-.1],[a*(.82+c*.1),.82-c*.42,-.25],[a*(1.22+c*.06),1.12-c*.62,-.5]],{w:[.15,.13,0],h:.07,n:4,seg:4,up:o,color:s(.15+c*.25),tip:n,glow:.4,tipGlow:.9,bone:r,mat:d2})}),i.sweep([[0,.5,.62],[0,.02,.8],[0,-.5,.66],[0,-.9,.46]],{w:[.09,.08,.13,.03],h:.11,n:4,seg:7,up:o,color:t,bone:r,mat:bs}),i.sweep([[0,.46,.5],[0,1.05,.34],[0,1.72,.02]],{w:[.2,.17,0],h:.12,n:4,seg:6,up:o,color:t,tip:n,tipGlow:1.1,bone:r,mat:bs}),i.at([0,.62,.68],[-.2,0,0],1,()=>i.slab(qd(6,.19,u2/6),{depth:.07,bevel:.62,color:[1,.5,.85],rim:t,glow:3,rimGlow:.8,bone:r,mat:0}))}var{sin:fo,cos:hr,PI:Mt}=Math,ur=[0,0,1],Gi=(i,e,t,n,s={})=>i.sweep(e,{w:t,n:9,seg:5,up:ur,color:n,...s}),Qd=i=>{let e=Math.max(0,Math.min(1,i))*(ho.length-1),t=Math.min(ho.length-2,Math.floor(e));return ei(ho[t],ho[t+1],e-t)},bi=[.13,.075,.42],p2=[.06,.035,.2],xn=[1,.46,.045],po=[1,.7,.22],Kd=H("#6a3dff"),Ah=H("#35c8ff"),Mh=(i,e,t)=>i.plate(e,{depth:.05,dome:.05,color:bi,rim:xn,rimGlow:.3,...t}),m2=i=>{for(let e=0;e<6;e++){let t=e/6*Ne,n=hr(t)*.155,s=fo(t)*.155,r=!e;i.rod(.078,.62,r?xn:Ah,{p:[n,s,.2],r:[Mt/2,0,0],n:10}),i.rod(.088,.1,ys,{p:[n,s,.53],r:[Mt/2,0,0],n:10,glow:.25}),i.rod(.05,.03,Ze,{p:[n,s,.58],r:[Mt/2,0,0],n:8})}for(let e of[-.06,.36])i.plate(jt(6,.285),{p:[0,0,e],depth:.045,bevel:.86,color:e>0?Kd:bi,rim:xn,rimGlow:.25});i.rod(.06,.6,po,{p:[0,0,.2],r:[Mt/2,0,0],n:6,glow:1.2})},g2=i=>{i.box([0,.02,-.08],[.27,.31,.56],Kd,{b:.07}),i.box([0,.2,-.1],[.13,.1,.6],xn,{b:.04}),i.box([0,0,-.42],[.22,.24,.2],bi,{b:.06}),i.box([0,-.26,-.18],[.13,.32,.17],bi,{b:.05,r:[.25,0,0]}),i.box([0,-.17,.2],[.15,.13,.26],xn,{b:.05}),i.pair(e=>i.plate(jt(6,.13),{p:[e*.145,.03,-.06],r:[0,e*Mt/2,0],depth:.03,color:po,rim:xn,glow:1.5,rimGlow:.4})),i.rod(.045,.16,Ah,{p:[0,.29,.08],r:[Mt/2,0,0],glow:1})},$d=i=>e=>{let n=s=>Qd((s+.5)/1.7);for(let s=0;s<5;s++)for(let r=-3;r<4;r++){let o=(s+r*.5)*.168*1.86,a=r*.168*1.62,c=Math.hypot(o,a),l=Math.atan2(a,o);c<.16||l<-.56||l>1.3||c>.62+.4*Math.max(0,hr((l-.5)*1.4))||e.plate(jt(6,.168,Mt/6),{p:[i*(.1+o),a,-.08*c*c],r:[0,i*.16*c,0],depth:.032,bevel:.74,dome:.035,color:n(l),rim:xn,glow:.55,rimGlow:.35})}for(let s=0;s<5;s++){let r=-.45+s*.38,o=.7+.34*Math.max(0,hr((r-.5)*1.4));e.plate([[0,.24],[.075,.02],[.04,-.14],[-.04,-.14],[-.075,.02]],{p:[i*(.1+hr(r)*o),fo(r)*o,-.1],r:[0,0,i*(r-Mt/2)],depth:.03,color:n(r),rim:po,glow:.9,rimGlow:.6})}},x2={h:2.45,head:1.5,parts:{legL:[null,[.19,.6,0],i=>Zd(i)],legR:[null,[-.19,.6,0],i=>Zd(i)],body:[null,[0,.58,0],i=>{i.lathe([[0,0],[.24,0],[.27,.1],[.25,.2],[.35,.42],[.36,.56],[.22,.7],[0,.74]],bi,{s:[1,1,.8]}),i.rod(.285,.09,xn,{p:[0,.12,0],s:[1,1,.84],n:12,glow:.15}),i.pair(e=>{Mh(i,[[-.1,.13],[.13,.16],[.16,0],[.05,-.15],[-.1,-.1]].map(([t,n])=>[t*e,n]),{p:[e*.15,.5,.28],r:[-.15,e*.35,0]});for(let t=0;t<2;t++)Mh(i,jt(6,.23-t*.05,0),{p:[e*(.42+t*.09),.64-t*.13,0],r:[-Mt/2+.1,e*(.62+t*.2),0],dome:.09});for(let t=0;t<2;t++)Mh(i,[[-.1,.12],[.1,.12],[.12,-.05],[0,-.25],[-.12,-.05]],{p:[e*(.13+t*.15),-.03,.2-t*.19],r:[-.28,e*(.25+t*.75),e*.08]})}),i.plate(jt(6,.13,Mt/6),{p:[0,.42,.31],r:[-.08,0,0],depth:.05,color:[1,.86,.62],rim:[1,.4,.8],glow:2.4,rimGlow:1.2})}],wingL:["body",[.1,.52,-.27],$d(1)],wingR:["body",[-.1,.52,-.27],$d(-1)],head:["body",[0,.72,0],i=>i.at([0,.42,.02],[0,0,0],.54,()=>Yd(i,{plate:bi,gold:xn,ember:po,prism:Qd}))],gun:["body",[-.08,.3,.5],i=>{g2(i),Gi(i,[[-.36,.3,-.45],[-.42,0,-.32],[-.08,-.2,-.18]],[.11,.12,.1],bi),Gi(i,[[.5,.3,-.45],[.48,.02,-.1],[.06,-.2,.2]],[.11,.12,.1],bi),i.orb([-.02,-.24,-.18],.105,{color:xn}),i.orb([.04,-.2,.2],.105,{color:xn})}],drum:["gun",[0,.03,.22],m2]}},Zd=i=>{Gi(i,[[0,.02,0],[0,-.22,.02],[0,-.42,0]],[.13,.12,.12],p2),i.box([0,-.48,.05],[.25,.24,.38],bi,{b:.07}),i.box([0,-.56,.22],[.22,.09,.12],xn,{b:.03}),i.plate(jt(6,.11),{p:[0,-.2,.12],r:[-.1,0,0],depth:.04,color:xn,rim:po,rimGlow:.4})},cr=H("#ff8f2e"),vs=H("#ffe6c4"),y2=H("#2452e8"),El=H("#ffd23e"),Jd=(i,e)=>{i.box([0,.03,.14],[.14,.18,.36],El,{b:.045}),i.rod(.055,.22,H("#2f6bff"),{p:[0,.05,.42],r:[Mt/2,0,0]}),i.rod(.066,.08,ys,{p:[0,.05,.54],r:[Mt/2,0,0],glow:.25}),i.box([0,-.1,.06],[.09,.18,.1],H("#2f6bff"),{b:.03,r:[.2,0,0]}),Gi(i,[[e*.14,.1,-.3],[e*.1,-.02,-.12],[0,-.1,.05]],[.085,.08,.075],cr),i.orb([0,-.09,.07],.095,{color:vs})},Al=(i,e,t,n=1)=>{Gi(i,[[0,.02,0],[0,-.2,.05],[0,-.36,-.02]],[.13*n,.11*n,.09*n],e),i.orb([0,-.42,.09],[.13*n,.1,.25*n],{color:t,n:12})},b2={h:2.2,head:1.35,parts:{legL:[null,[.17,.5,0],i=>Al(i,cr,vs)],legR:[null,[-.17,.5,0],i=>Al(i,cr,vs)],body:[null,[0,.46,0],i=>{i.clay(.065,e=>{e.ball([0,.28,0],[.27,.33,.24],{color:cr}),e.ball([0,.2,.1],[.2,.24,.18],{color:vs})}),i.lathe([[.2,.12],[.31,.18],[.3,.42],[.19,.56]],y2,{s:[1,1,.92],n:14}),i.rod(.3,.05,El,{p:[0,.2,0],s:[1,1,.92],n:14}),i.box([-.3,.14,-.1],[.14,.24,.3],H("#8a4a22"),{b:.05}),i.box([-.375,.18,-.1],[.03,.1,.2],El,{b:.012}),i.sweep([[-.26,.24,.1],[0,.46,.25],[.24,.52,.05]],{w:.035,h:.02,n:4,seg:6,up:ur,color:H("#8a4a22")}),i.orb([0,.06,-.27],.13,{color:vs,n:10})}],head:["body",[0,.58,0],i=>{i.clay(.06,e=>{e.ball([0,.28,.02],[.34,.31,.31],{color:cr}),e.ball([0,.17,.22],[.19,.14,.15],{color:vs}),e.ball([.19,.16,.14],[.13,.12,.12],{color:vs,pair:!0})}),i.orb([0,.22,.37],[.05,.035,.035],{color:H("#ff5a7d"),glow:.2}),Vn(i,{y:.34,z:.28,x:.135,r:.095,iris:H("#37c6ff")}),i.sweep([[-.35,.44,.02],[-.2,.53,.22],[0,.55,.27],[.2,.53,.22],[.35,.44,.02]],{w:.05,h:.03,n:4,seg:8,up:[0,1,0],color:Ze}),i.pair(e=>{i.rod(.115,.09,El,{p:[e*.14,.56,.24],r:[Mt/2-.55,0,0]}),i.orb([e*.14,.59,.28],[.085,.03,.085],{rot:[Mt/2-.55,0,0],color:Ah,glow:.9})})}],ears:["head",[0,.5,-.04],i=>i.pair(e=>{i.sweep([[e*.13,0,0],[e*.2,.3,-.08],[e*.23,.62,-.2],[e*.2,.84,-.36]],{w:[.08,.125,.11,0],h:.05,n:8,seg:8,up:ur,color:cr,tip:H("#e05a10")}),i.sweep([[e*.14,.08,.045],[e*.2,.32,-.03],[e*.225,.6,-.145]],{w:[.03,.07,0],h:.02,n:5,seg:5,up:ur,color:H("#ffb7a0")})})],armL:["body",[.34,.36,.2],i=>Jd(i,-1)],gun:["body",[-.34,.36,.2],i=>Jd(i,1)]}},_s=H("#ffb3d4"),Vi=H("#fff0f4"),Sh=H("#ff5d9e"),Th=H("#48e0c0"),_2={h:2.3,head:1.5,parts:{legL:[null,[.26,.46,0],i=>Al(i,_s,Vi,1.35)],legR:[null,[-.26,.46,0],i=>Al(i,_s,Vi,1.35)],body:[null,[0,.38,0],i=>{i.clay(.08,e=>{e.ball([0,.42,0],[.5,.48,.44],{color:_s}),e.ball([0,.36,.17],[.36,.36,.32],{color:Vi})}),i.lathe([[.3,0],[.37,.04],[.37,.12],[.3,.16]],Th,{p:[0,.72,.02],s:[1,1,.95],n:16}),i.sweep([[.18,.8,.3],[.25,.6,.44],[.22,.42,.5]],{w:[.08,.1,.09],h:.035,n:4,seg:5,up:ur,color:Th,tip:H("#22b89a")}),i.orb([0,.2,-.44],.14,{color:Vi})}],head:["body",[0,.8,0],i=>{i.clay(.07,e=>{e.ball([0,.33,0],[.45,.38,.38],{color:_s}),e.ball([0,.24,.27],[.2,.15,.15],{color:Vi}),e.ball([.3,.64,-.04],[.14,.14,.09],{color:_s,pair:!0,k:.08})}),i.pair(e=>{i.orb([e*.3,.65,.035],[.085,.085,.04],{color:Sh}),i.orb([e*.29,.24,.3],[.085,.055,.04],{rot:[0,e*.6,0],color:Sh,glow:.15})}),i.orb([0,.3,.42],[.065,.045,.04],{color:H("#5a2147")}),Vn(i,{y:.4,z:.34,x:.165,r:.08,tall:1.15,iris:H("#7a3b6a")})}],gun:["body",[-.16,.46,.46],i=>{i.lathe([[0,-.5],[.16,-.5],[.19,-.42],[.19,-.1],[.24,0],[.3,.3],[.33,.42],[.33,.52],[.27,.52],[.25,.4]],e=>e[1]>.36?ys:e[1]>-.06?Sh:H("#ff8fbf"),{r:[Mt/2,0,0],n:16}),i.orb([0,0,.42],.24,{color:Vi,n:12,glow:.12}),i.rod(.215,.07,Qe,{p:[0,0,.02],r:[Mt/2,0,0],n:16}),i.rod(.2,.07,Th,{p:[0,0,-.3],r:[Mt/2,0,0],n:16,glow:.2}),i.box([0,-.24,-.05],[.12,.24,.14],H("#a62c6b"),{b:.04}),Gi(i,[[-.36,0,-.42],[-.42,-.2,-.2],[-.1,-.3,-.04]],[.15,.15,.13],_s),Gi(i,[[.64,.02,-.42],[.6,-.12,0],[.24,-.14,.18]],[.15,.15,.13],_s),i.orb([-.04,-.3,-.02],.14,{color:Vi}),i.orb([.22,-.14,.2],.14,{color:Vi})}]}},lr=H("#12a886"),uo=H("#0b5f66"),Tl=H("#7dffce"),Eh=H("#ffb42e"),v2={h:2.1,head:1.35,parts:{legL:[null,[.13,.42,0],i=>jd(i)],legR:[null,[-.13,.42,0],i=>jd(i)],body:[null,[0,.34,0],i=>{i.clay(.065,e=>{e.ball([0,.32,.03],[.31,.35,.29],{color:H("#d8fff0")}),e.ball([0,.36,-.08],[.33,.34,.27],{color:H("#4fd8b0")})});for(let e=-1;e<2;e++)i.sweep([[e*.05,.2,-.28],[e*.12,.16,-.55],[e*.2,.24,-.86]],{w:[.06,.1,0],h:.02,n:4,seg:5,up:[0,1,0],color:lr,tip:Tl,tipGlow:.5})}],cape:["body",[0,.62,-.08],i=>{let e=(t,n)=>{let s=(t-.5)*3.9,r=.24+n*(.25+.05*hr(s*5));return[fo(s)*r,-n*.5,-hr(s)*r+.06]};i.sheet(e,16,6,{color:uo,tip:lr}),i.sheet((t,n)=>e(1-t,n).map((s,r)=>r===1?s-.012:s*.97),16,6,{color:H("#083e48")}),i.sweep(t=>e(t,1),{w:.022,n:5,seg:20,up:[0,1,0],color:We,glow:.2})}],head:["body",[0,.6,.02],i=>{i.clay(.06,e=>{e.ball([0,.27,0],[.33,.31,.3],{color:H("#4fd8b0")}),e.ball([0,.19,.1],[.25,.2,.2],{color:H("#e6fff4")})}),i.lathe([[.36,0],[.385,.05],[.36,.24],[.22,.42],[0,.5]],uo,{p:[0,.22,-.06],r:[-.18,0,0],n:16}),i.lathe([[.37,0],[.4,.03],[.37,.07]],We,{p:[0,.22,-.06],r:[-.18,0,0],n:16}),i.sweep([[.22,.5,-.05],[.4,.74,-.2],[.44,1,-.45]],{w:[.03,.09,0],h:.02,n:4,seg:7,up:ur,color:lr,tip:Tl,glow:.2,tipGlow:1.1}),i.sweep([[0,.2,.26],[0,.19,.38],[0,.13,.5]],{w:[.09,.065,0],h:[.07,.05,0],n:8,seg:4,up:[0,1,0],color:Eh}),Vn(i,{y:.27,z:.315,x:.15,r:.09,tall:1.1,iris:H("#ffb52e"),turn:.45}),i.pair(e=>i.box([e*.155,.375,.325],[.15,.035,.05],uo,{b:.015,r:[0,e*.4,-e*.08]}))}],gun:["body",[-.12,.36,.36],i=>{i.box([0,.02,0],[.13,.18,.58],lr,{b:.045}),i.rod(.055,.95,H("#e9fff6"),{p:[0,.05,.66],r:[Mt/2,0,0]});for(let e of[.4,.7])i.rod(.075,.06,We,{p:[0,.05,e],r:[Mt/2,0,0]});i.rod(.085,.13,ys,{p:[0,.05,1.14],r:[Mt/2,0,0],glow:.25}),i.rod(.06,.3,uo,{p:[0,.19,.06],r:[Mt/2,0,0]}),i.orb([0,.19,.22],[.05,.05,.02],{color:Tl,glow:2}),i.box([0,-.12,-.06],[.09,.2,.1],uo,{b:.03,r:[.2,0,0]});for(let e of[-1,0,1])i.sweep([[0,.02,-.24],[e*.1,.06+.08*(1-Math.abs(e)),-.42],[e*.13,.05+.14*(1-Math.abs(e)),-.62]],{w:[.03,.08,0],h:.02,n:4,seg:4,up:[0,1,0],color:lr,tip:Tl,tipGlow:.6});i.pair(e=>Gi(i,[[e*.3+.12,.12,-.3],[e*.3+.1,-.06,e>0?.1:-.16],[e*.03,-.1,e>0?.32:-.04]],[.1,.09,.06],H("#2fbf98"),{h:.06,tip:lr}))}]}},jd=i=>{i.rod(.035,.34,Eh,{p:[0,-.2,0],n:7});for(let e of[-.5,0,.5])i.sweep([[0,-.36,0],[fo(e)*.1,-.37,.1],[fo(e)*.17,-.4,.18]],{w:[.04,.04,.015],n:6,seg:3,up:[0,1,0],color:Eh});i.orb([0,0,0],[.1,.12,.1],{color:H("#d8fff0")})},ef={pattern:x2,zip:b2,mallow:_2,wren:v2};var{sin:Nt,cos:Vt,PI:St}=Math,cn=[0,0,1],go=H("#c9d6ea"),w2=H("#7d8cab"),ti=H("#ff3b2f"),af=H("#d98a1e"),_i=i=>e=>e.at([0,0,0],[0,0,0],i,()=>{e.rod(.055,.34,We,{p:[0,0,-.14],r:[St/2,0,0],n:8}),e.rod(.1,.06,af,{p:[0,0,-.06],r:[St/2,0,0],n:10}),e.pair(t=>e.hoop([t*.19,0,-.36],.15,cn,{w:.05,h:.045,n:6,seg:12,color:We,glow:.35})),e.box([0,0,-.35],[.14,.1,.08],We,{b:.03,glow:.35})}),Lh=(i,e,t,n,s,r)=>{i.rod(s,.12,Ze,{p:[e,t,n],r:[0,0,St/2],n:12}),i.rod(s*.55,.14,r,{p:[e,t,n],r:[0,0,St/2],n:8})},Hi=(i,e,t,n,s,r,o=.45)=>i.pair(a=>i.box([a*n,e,t],[s,.05,.07],r,{b:.02,r:[0,a*.25,a*o]})),Pl=H("#ff4f45"),Gn=H("#ffd34a"),M2={h:1.15,parts:{body:[null,[0,.24,0],i=>{i.lathe([[0,0],[.4,0],[.46,.08],[.43,.24],[.3,.42],[.12,.5],[0,.51]],Pl,{s:[1.06,1,.92],n:18}),i.lathe([[.43,.05],[.5,.09],[.43,.14]],Gn,{s:[1.06,1,.92],n:18});for(let[e,t]of[[.3,.22],[-.3,.22],[.3,-.22],[-.3,-.22]])Lh(i,e,-.09,t,.15,Gn);i.pair(e=>{i.rod(.045,.22,Pl,{p:[e*.15,.55,.16]}),i.at([e*.15,.7,.18],[0,0,0],1,()=>{i.orb([0,0,0],.125,{color:Qe,glow:.12,n:12}),i.orb([-e*.015,-.01,.07],[.065,.075,.06],{color:Ze,n:10}),i.orb([e*.01,.035,.12],.022,{color:Qe,glow:1,n:6})})}),Hi(i,.83,.24,.15,.2,H("#b3201f")),i.box([0,.2,.41],[.26,.06,.05],Ze,{b:.02});for(let e=-1;e<2;e++)i.box([e*.075,.22,.43],[.05,.05,.03],Qe,{b:.01});for(let e=0;e<5;e++)i.orb([Vt(e*1.9)*.25,.36,Nt(e*1.9)*.2-.05],[.06,.03,.06],{color:Gn,n:8})}],clawL:["body",[.38,.16,.2],i=>tf(i,1)],clawR:["body",[-.38,.16,.2],i=>tf(i,-1)],key:["body",[0,.28,-.4],_i(.95)]}},tf=(i,e)=>{i.sweep([[0,0,0],[e*.14,.04,.1],[e*.1,.08,.26]],{w:[.06,.07,.07],n:8,seg:4,up:cn,color:Gn}),i.at([e*.08,.1,.36],[0,0,0],1,()=>{i.orb([0,0,0],[.14,.11,.15],{color:Pl,n:12});for(let t of[-1,1])i.sweep([[t*.06,0,.06],[t*.13,.01,.2],[t*.03,.01,.34]],{w:[.08,.07,.01],n:6,seg:5,up:[0,1,0],color:Pl,tip:Qe})})},Rl=H("#14b8c8"),S2=H("#eef6ff"),T2={h:1.45,parts:{body:[null,[0,.12,0],i=>{i.lathe([[0,0],[.42,0],[.46,.06],[.36,.2],[.34,.6],[.42,.76],[.42,.84],[.28,.84],[.26,.7]],e=>e[1]<.15||e[1]>.7?Rl:S2,{n:20}),i.orb([0,.78,0],[.25,.05,.25],{color:Ze,n:12});for(let e=0;e<6;e++){let t=e/6*Ne;i.box([Vt(t)*.345,.32,Nt(t)*.345],[.05,.24,.05],Rl,{b:.02,r:[0,-t,0]})}Vn(i,{y:.5,z:.33,x:.13,r:.085,iris:Rl}),Hi(i,.64,.36,.13,.18,H("#0c6f80")),i.orb([0,.34,.35],[.07,.05,.03],{color:Ze,n:10});for(let e of[.6,2.54,3.9,5.5])Lh(i,Vt(e)*.32,-.03,Nt(e)*.32,.1,Gn)}],gun:["body",[0,.74,0],i=>{i.rod(.2,.24,ti,{p:[0,0,0],n:14,glow:.2}),i.orb([0,.12,0],[.17,.07,.17],{color:H("#ffb199"),glow:1.2,n:12});for(let e=0;e<3;e++){let t=St/2+(e-1)*.5;i.rod(.06,.2,ti,{p:[Vt(t)*.2,.06,Nt(t)*.2],r:[St/2,0,St/2-t],n:8,glow:.35})}}],lid:["body",[0,.84,-.34],i=>{i.lathe([[.43,0],[.45,.05],[.34,.2],[.12,.3],[0,.31]],Rl,{p:[0,0,.34],n:20}),i.orb([0,.37,.34],.095,{color:We,glow:.15,n:10});for(let e=0;e<5;e++){let t=e/5*Ne;i.orb([Vt(t)*.22,.25,.34+Nt(t)*.22],[.035,.02,.035],{color:Ze,n:6})}}],key:["body",[0,.42,-.34],_i(.95)]}},Rh=H("#5fdc3a"),Cl=H("#1f9e4a"),E2={h:1.35,parts:{feet:[null,[0,0,0],i=>{i.pair(e=>{i.orb([e*.24,.06,.1],[.16,.07,.26],{color:Cl,n:12});for(let t=-1;t<2;t++)i.orb([e*.24+t*.1,.05,.34],[.05,.045,.07],{color:Gn,n:8})})}],spring:[null,[0,.1,0],i=>{i.sweep(e=>[Vt(e*Ne*3.5)*.17,e,Nt(e*Ne*3.5)*.17],{w:.04,n:6,seg:46,up:[0,1,0],color:go})}],body:[null,[0,.4,0],i=>{i.clay(.07,e=>{e.ball([0,.3,0],[.44,.3,.4],{color:Rh}),e.ball([0,.2,.16],[.33,.2,.28],{color:H("#e9ffc2")}),e.ball([.2,.56,.1],[.15,.15,.14],{color:Rh,pair:!0,k:.1})}),i.pair(e=>{i.at([e*.2,.6,.17],[0,0,0],1,()=>{i.orb([0,0,0],[.11,.12,.08],{color:Qe,glow:.12,n:12}),i.orb([-e*.01,0,.05],[.055,.075,.05],{color:Ze,n:10}),i.orb([e*.015,.04,.09],.02,{color:Qe,glow:1,n:6})}),i.orb([e*.3,.26,.28],[.06,.04,.03],{color:H("#ff9db0"),n:8}),i.sweep([[e*.4,.2,.05],[e*.52,.08,.18],[e*.46,0,.3]],{w:[.07,.07,.06],n:8,seg:4,up:cn,color:Rh,tip:Cl})}),Hi(i,.74,.22,.2,.2,Cl),i.sweep([[-.24,.32,.33],[0,.25,.42],[.24,.32,.33]],{w:.025,n:6,seg:6,up:[0,1,0],color:H("#0d5a30")});for(let[e,t]of[[-.16,-.18],[.18,-.1],[.02,-.24]])i.orb([e,.54,t],[.08,.05,.08],{color:Cl,n:8})}],key:["body",[0,.34,-.38],_i(.95)]}},A2=H("#7b3ff2"),lf=H("#4b1fb0"),R2={h:1.5,parts:{body:[null,[0,.26,0],i=>{i.box([0,.34,-.06],[.98,.64,1],A2,{b:.17,top:H("#9a67ff")}),i.box([0,.72,-.14],[.7,.26,.6],lf,{b:.1});for(let[e,t]of[[.46,.32],[-.46,.32],[.46,-.4],[-.46,-.4]])Lh(i,e,-.02,t,.25,Gn);Vn(i,{y:.78,z:.2,x:.17,r:.1,iris:H("#ffb52e")}),Hi(i,.93,.24,.17,.24,Ze);for(let e of[-1,1])i.box([e*.3,.67,-.5],[.1,.05,.2],We,{b:.02})}],plate:["body",[0,.26,.5],i=>{i.plate([[-.6,.3],[-.3,.42],[.3,.42],[.6,.3],[.62,-.2],[.42,-.38],[-.42,-.38],[-.62,-.2]],{depth:.1,bevel:.86,dome:.08,color:go,rim:w2});for(let[e,t]of[[-.46,.2],[.46,.2],[-.46,-.18],[.46,-.18]])i.orb([e,t,.1],.05,{color:We,n:8});i.box([0,-.1,.17],[.5,.12,.06],Ze,{b:.03});for(let e=-2;e<3;e++)i.box([e*.095,-.1,.19],[.07,.09,.05],Qe,{b:.015});i.pair(e=>i.sweep([[e*.42,.36,-.02],[e*.66,.5,.1],[e*.64,.74,.26]],{w:[.1,.09,0],n:8,seg:6,up:cn,color:Qe,tip:Gn}))}],key:["body",[0,.42,-.56],_i(1.35)]}},nf=H("#ff4fa8"),Ch=H("#ffe066"),C2={h:1.5,parts:{body:[null,[0,.06,0],i=>{i.lathe([[0,0],[.05,.02],[.1,.14],[.46,.46],[.52,.54],[.46,.62],[.2,.72],[0,.74]],e=>e[1]<.2?go:e[1]<.5?nf:e[1]<.58?Ch:nf,{n:24});for(let e=0;e<6;e++){let t=e/6*Ne;i.orb([Vt(t)*.37,.655,Nt(t)*.37],[.07,.03,.07],{color:Ch,n:8,glow:.2}),i.orb([Vt(t)*.52,.54,Nt(t)*.52],.045,{color:Qe,glow:.5,n:6})}i.pair(e=>i.sweep([[e*.16,.8,0],[e*.4,.9,.05],[e*.6,1.02,0]],{w:[.05,.045,.04],n:8,seg:4,up:cn,color:H("#ffd9c2")}))}],head:["body",[0,.72,0],i=>{i.orb([0,.22,0],[.24,.25,.23],{color:H("#ffd9c2"),n:16}),i.orb([0,.31,-.05],[.26,.22,.23],{color:H("#6a2bd9"),n:14}),i.orb([0,.58,-.05],.12,{color:H("#6a2bd9"),n:10}),i.rod(.14,.05,Ch,{p:[0,.5,-.05],n:12}),Vn(i,{y:.2,z:.19,x:.095,r:.06,tall:1.4}),Hi(i,.32,.22,.1,.12,H("#4c1aa8")),i.orb([0,.08,.215],[.045,.03,.02],{color:ti,n:8})}],key:["body",[0,.6,-.44],_i(.9)]}},I2={h:1.5,parts:{body:[null,[0,.2,0],i=>{let e=H("#fff3e0"),t=H("#ff7fd0");i.clay(.07,n=>{n.ball([0,.42,0],[.21,.22,.4],{color:e}),n.limb([0,.5,.26],[0,.86,.42],.15,.1,{color:e}),n.limb([0,.88,.4],[0,.78,.64],.12,.085,{color:e,k:.08});for(let[s,r,o]of[[.12,.26,.14],[.12,-.28,-.14]])n.limb([s,.36,r],[s,.02,r+o],.09,.06,{color:e,pair:!0,k:.08})});for(let n=0;n<5;n++)i.orb([0,.98-n*.1,.32-n*.06],[.06,.09,.1],{color:t,n:8});i.sweep([[0,.5,-.38],[0,.5,-.6],[0,.24,-.68]],{w:[.06,.1,0],n:7,seg:5,up:[1,0,0],color:t}),i.box([0,.64,-.02],[.34,.08,.32],ti,{b:.04}),i.rod(.16,.05,We,{p:[0,.69,-.02],n:12}),i.pair(n=>{i.orb([n*.085,.86,.5],[.03,.045,.04],{color:Ze,n:8}),i.sweep([[n*.05,.96,.38],[n*.07,1.1,.36]],{w:[.045,0],n:5,seg:2,up:cn,color:e})}),i.rod(.04,1.5,We,{p:[0,.8,-.02],n:8,glow:.2}),i.orb([0,1.56,-.02],.075,{color:We,n:8})}]}},Ph=H("#e02b3c"),cf=H("#223a9e"),P2={h:3.9,parts:{legL:[null,[.38,.9,0],i=>sf(i)],legR:[null,[-.38,.9,0],i=>sf(i)],body:[null,[0,.85,0],i=>{i.lathe([[0,0],[.7,0],[.78,.12],[.7,.3],[.86,.9],[.8,1.15],[.4,1.3],[0,1.32]],Ph,{s:[1,1,.8],n:22}),i.rod(.76,.14,We,{p:[0,.28,0],s:[1,1,.82],n:22}),i.plate([[-.5,.46],[0,.54],[.5,.46],[.56,0],[.36,-.42],[0,-.52],[-.36,-.42],[-.56,0]],{p:[0,.78,.62],r:[-.06,0,0],depth:.1,dome:.16,color:go,rim:We});for(let e=0;e<3;e++)i.pair(t=>i.orb([t*.2,1.05-e*.24,.86-e*0],.055,{color:We,n:8}));i.pair(e=>{i.rod(.34,.14,We,{p:[e*.86,1.14,0],r:[0,0,e*.2],n:16});for(let t=0;t<7;t++){let n=t/7*Ne;i.rod(.035,.2,Gn,{p:[e*.88+Vt(n)*.28,1.02,Nt(n)*.28],n:6})}})}],drum:["body",[0,.12,.98],i=>{i.rod(.56,.5,Ph,{n:20});for(let e of[-.25,.25])i.rod(.6,.1,We,{p:[0,e,0],n:20});i.rod(.5,.04,Qe,{p:[0,.3,0],n:20,glow:.1});for(let e=0;e<10;e++){let t=e/10*Ne;i.box([Vt(t)*.56,0,Nt(t)*.56],[.04,.46,.06],Qe,{b:.015,r:[e%2?.35:-.35,-t,0]})}}],armL:["body",[.9,1.05,.05],i=>rf(i,1)],armR:["body",[-.9,1.05,.05],i=>rf(i,-1)],head:["body",[0,1.28,0],i=>{i.box([0,.42,.02],[.86,.7,.74],H("#ffcfa6"),{b:.14}),i.box([0,.08,.32],[.5,.24,.28],Qe,{b:.05});for(let e=-2;e<3;e++)i.box([e*.095,.1,.46],[.012,.2,.02],Ze,{b:.004});i.pair(e=>{i.sweep([[0,.28,.42],[e*.22,.3,.44],[e*.44,.48,.34]],{w:[.08,.09,0],n:7,seg:6,up:cn,color:Ze}),i.orb([e*.3,.36,.38],[.09,.07,.03],{color:H("#ff8f7a"),n:10})}),i.orb([0,.4,.44],[.08,.08,.1],{color:H("#ffb389"),n:10}),Vn(i,{y:.56,z:.37,x:.19,r:.11,iris:H("#2f6bff"),turn:.1}),Hi(i,.75,.4,.2,.28,Ze),i.lathe([[.5,0],[.53,.08],[.46,.1],[.52,.78],[.56,.86],[0,.9]],e=>e[1]<.09?We:cf,{p:[0,.74,0],n:20}),i.plate(jt(6,.2,St/6),{p:[0,1.16,.5],depth:.05,color:We,rim:af,glow:.35}),i.box([0,.8,.42],[.7,.05,.34],Ze,{b:.02,r:[.18,0,0]}),i.sweep([[0,1.6,0],[.05,1.95,-.02],[0,2.15,-.16]],{w:[.1,.17,.02],n:8,seg:6,up:cn,color:ti,tip:Gn,tipGlow:.3})}],key:["body",[0,.78,-.72],_i(2.5)]}},sf=i=>{i.rod(.24,.6,cf,{p:[0,-.24,0],n:12}),i.box([0,-.7,.08],[.46,.36,.66],Ze,{b:.12}),i.rod(.27,.1,We,{p:[0,-.5,0],n:12})},rf=(i,e)=>{i.sweep([[0,0,0],[e*.28,-.32,.12],[e*.1,-.42,.55]],{w:[.2,.18,.15],n:10,seg:6,up:cn,color:Ph}),i.orb([e*.08,-.42,.62],.18,{color:Qe,n:12}),i.rod(.035,.8,H("#c98a4a"),{p:[-e*.08,-.3,.9],r:[St/2-.35,0,e*.35],n:7}),i.orb([-e*.24,-.16,1.25],.1,{color:Qe,n:10})},mo=H("#ff6fc0"),L2=H("#58c8ff"),D2={h:3.9,parts:{base:[null,[0,0,0],i=>{i.lathe([[0,.08],[1.3,.08],[1.42,.18],[1.42,.34],[1.3,.42],[0,.42]],e=>e[1]<.2?lf:mo,{n:30});for(let e=0;e<14;e++){let t=e/14*Ne;i.orb([Vt(t)*1.43,.26,Nt(t)*1.43],.07,{color:Gn,glow:1,n:8})}}],body:[null,[0,.4,0],i=>{i.lathe([[0,0],[.72,0],[.6,.3],[.62,1.3],[.76,1.62],[0,1.64]],e=>e[1]<.2?We:H("#fff0dd"),{n:22}),i.rod(.66,.1,We,{p:[0,.3,0],n:22}),i.at([0,.98,.6],[0,0,0],1,()=>{Vn(i,{y:.1,z:0,x:.24,r:.14,tall:1.35,iris:H("#a23bff"),turn:.35}),i.pair(e=>{for(let t=0;t<3;t++)i.sweep([[e*(.28+t*.05),.24,.05],[e*(.34+t*.08),.34+t*.01,.07]],{w:[.022,0],n:5,seg:2,up:cn,color:Ze});i.orb([e*.38,-.16,-.1],[.1,.07,.03],{rot:[0,e*.6,0],color:mo,glow:.1,n:10})}),Hi(i,.42,.04,.24,.24,H("#8a2f7a"),.25),i.orb([0,-.02,.05],[.055,.05,.06],{color:mo,n:8}),i.sweep([[-.17,-.2,0],[0,-.27,.06],[.17,-.2,0]],{w:[.02,.06,.02],n:7,seg:6,up:[0,1,0],color:ti})})}],roof:["body",[0,1.62,0],i=>{for(let e=0;e<12;e++){let t=e/12*Ne,n=(e+1)/12*Ne,s=e%2?mo:Qe;i.sheet((r,o)=>{let a=t+(n-t)*r,c=1.5*(1-o)**.85;return[-Vt(a)*c,o*.95+.05*Nt(r*St),Nt(a)*c]},3,5,{color:s}),i.orb([Vt((t+n)/2)*1.47,-.02,Nt((t+n)/2)*1.47],[.17,.14,.17],{color:e%2?We:mo,n:8})}i.orb([0,1,0],.15,{color:We,glow:.4,n:12}),i.sweep([[0,1.05,0],[0,1.5,0]],{w:.025,n:6,seg:2,up:cn,color:We}),i.plate([[0,.14],[.42,0],[0,-.14]],{p:[0,1.42,0],depth:.02,color:L2,rim:Qe})}],key:["body",[0,.86,-.6],_i(2.3)]}},Ih=H("#7a3b1d"),k2=H("#fff4d6"),hf=H("#136b58"),U2={h:4.5,parts:{legL:[null,[.5,.8,0],i=>{i.rod(.18,.6,Ze,{p:[0,-.25,0],n:10}),i.box([0,-.65,.1],[.42,.3,.7],Ih,{b:.12}),i.rod(.24,.12,Qe,{p:[0,-.48,0],n:10})}],legR:[null,[-.5,.8,0],i=>{i.rod(.18,.6,Ze,{p:[0,-.25,0],n:10}),i.box([0,-.65,.1],[.42,.3,.7],Ih,{b:.12}),i.rod(.24,.12,Qe,{p:[0,-.48,0],n:10})}],body:[null,[0,1.85,0],i=>{i.rod(1.3,.9,Ih,{r:[St/2,0,0],n:32,round:.3}),i.rod(1.36,.24,We,{p:[0,0,.42],r:[St/2,0,0],n:32}),i.rod(1.12,.2,k2,{p:[0,0,.5],r:[St/2,0,0],n:32,glow:.25});for(let e=0;e<12;e++){let t=e/12*Ne;i.box([Vt(t)*.92,Nt(t)*.92,.61],[e%3?.07:.1,e%3?.16:.26,.03],e%3?Ze:ti,{b:.01,r:[0,0,t-St/2]})}i.pair(e=>{i.plate([[-.1,.5],[.24,.42],[.3,-.5],[.02,-.72],[-.12,-.3]].map(([t,n])=>[t*e,n]),{p:[e*1.06,-.2,.1],r:[0,e*1,0],depth:.1,color:hf,rim:We})})}],handA:["body",[0,0,.66],i=>{i.plate([[0,.82],[.1,.55],[.05,0],[0,-.2],[-.05,0],[-.1,.55]],{depth:.025,color:Ze,rim:Ze}),i.rod(.1,.1,We,{r:[St/2,0,0],n:12})}],handB:["body",[0,0,.7],i=>i.plate([[0,.55],[.13,.36],[.05,0],[0,-.15],[-.05,0],[-.13,.36]],{depth:.025,color:ti,rim:ti,glow:.3})],armL:["body",[1.2,.35,.1],i=>of(i,1)],armR:["body",[-1.2,.35,.1],i=>of(i,-1)],head:["body",[0,1.2,.1],i=>{i.orb([0,.42,0],[.52,.5,.48],{color:H("#ffd2ad"),n:18}),i.pair(e=>{for(let t=0;t<4;t++)i.orb([e*(.48+.06*(t%2)),.62-t*.17,-.08],[.19,.16,.2],{color:Qe,n:8});i.sweep([[e*.03,.3,.5],[e*.3,.3,.5],[e*.56,.52,.34]],{w:[.1,.13,0],n:8,seg:6,up:cn,color:Qe})}),i.orb([0,.4,.5],[.1,.1,.12],{color:H("#ff9c86"),n:10}),Vn(i,{y:.56,z:.4,x:.2,r:.12,iris:H("#13b38a"),turn:.15}),Hi(i,.8,.42,.22,.3,Qe,.5),i.hoop([.2,.56,.5],.17,cn,{w:.03,n:6,seg:16,color:We,glow:.5}),i.rod(.72,.09,Ze,{p:[0,.88,0],n:20}),i.rod(.46,.66,Ze,{p:[0,1.24,0],n:18}),i.rod(.48,.14,ti,{p:[0,1,0],n:18});for(let e=0;e<10;e++){let t=e/10*Ne;i.box([Vt(t)*.3,1.3+Nt(t)*.3,.48],[.1,.1,.07],We,{b:.02,r:[0,0,t],glow:.2})}i.rod(.27,.08,We,{p:[0,1.3,.48],r:[St/2,0,0],n:16,glow:.2}),i.rod(.1,.1,Ze,{p:[0,1.3,.48],r:[St/2,0,0],n:10})}],key:["body",[0,.05,-.5],_i(3)]}},of=(i,e)=>{i.sweep([[0,0,0],[e*.42,-.22,.1],[e*.5,-.5,.5]],{w:[.19,.17,.14],n:10,seg:6,up:cn,color:hf}),i.orb([e*.5,-.54,.6],.22,{color:Qe,n:12});for(let t=0;t<3;t++)i.orb([e*(.38+t*.12),-.5,.78],[.07,.07,.12],{color:Qe,n:8})},uf={scuttle:M2,pepper:T2,hopper:E2,bumper:R2,twirl:C2,horse:I2,clatter:P2,merry:D2,overwind:U2},Il=(i,e=ys,t=.35,n=1)=>({parts:{body:[null,[0,0,0],s=>{s.rod(.085*n,.44,i,{p:[0,0,-.06],r:[St/2,0,0],n:9,glow:t}),s.orb([0,0,.18],[.105*n,.105*n,.1],{color:e,glow:t*.8,n:9})}]}}),df={"dart-pattern":Il(H("#35c8ff")),"dart-gold":Il(H("#ffc42e"),H("#fff0b0"),1.5,1.35),"dart-zip":Il(H("#ffb03a"),H("#2f7bff")),"dart-mallow":{parts:{body:[null,[0,0,0],i=>{i.orb([0,0,0],.2,{color:H("#ffd0e4"),glow:.35,n:12}),i.hoop([0,0,0],.2,[0,0,1],{w:.025,n:5,seg:12,color:N2,glow:.4})}]}},"dart-wren":Il(H("#48f0b4"),H("#eafff6"),.8),ball:{parts:{body:[null,[0,0,0],i=>{i.orb([0,0,0],1,{color:H("#ff3a24"),glow:1.15,n:10}),i.orb([0,.42,0],[.62,.6,.62],{color:H("#ffd9a8"),glow:1.6,n:8})}]}},gear:{parts:{body:[null,[0,0,0],i=>{i.rod(.8,.5,H("#ff5a24"),{n:16,glow:.7});for(let e=0;e<8;e++){let t=e/8*Ne;i.box([Vt(t)*.86,0,Nt(t)*.86],[.32,.44,.3],H("#ff5a24"),{b:.08,r:[0,-t,0],glow:.7})}i.rod(.34,.56,H("#ffe0a0"),{n:12,glow:1.3})}]}},heart:{parts:{body:[null,[0,0,0],i=>{i.pair(e=>i.orb([e*.13,.1,0],[.18,.17,.14],{rot:[0,0,e*.5],color:H("#ff3f6e"),glow:.7,n:12})),i.lathe([[0,-.28],[.1,-.16],[.24,.03],[.2,.1]],H("#ff3f6e"),{s:[1.08,1,.58],n:14,glow:.7}),i.orb([-.16,.17,.1],[.05,.04,.03],{color:Qe,glow:1.5,n:6})}]}},roller:{parts:{body:[null,[0,0,0],i=>{i.orb([0,0,0],1,{color:H("#ffb3d4"),glow:.15,n:26});for(let e of[[1,0,0],[0,1,0],[0,0,1]])i.hoop([0,0,0],.99,e,{w:.07,n:6,seg:30,color:Qe,glow:.35})}]}},hand:{parts:{body:[null,[0,0,0],i=>{i.plate([[.02,.17],[.72,.13],[.78,.3],[1,0],[.78,-.3],[.72,-.13],[.02,-.17]].map(([e,t])=>[e-.5,t]),{p:[.5,0,0],r:[-St/2,0,0],depth:.1,bevel:.9,color:H("#ffb52e"),rim:H("#ff3a24"),glow:.3,rimGlow:1.5})}]}},hub:{parts:{body:[null,[0,0,0],i=>{i.rod(.5,.34,We,{n:20,p:[0,.17,0]}),i.rod(.3,.2,H("#ff5a24"),{n:16,p:[0,.42,0],glow:.6})}]}},arrow:{parts:{body:[null,[0,0,0],i=>{i.plate([[0,-.62],[.5,.02],[.2,.02],[.2,.5],[-.2,.5],[-.2,.02],[-.5,.02]],{depth:.12,bevel:.8,color:We,rim:H("#fff0b0"),glow:.7,rimGlow:.9})}]}},plinth:{parts:{body:[null,[0,0,0],i=>{i.at([0,.15,0],[-St/2,0,0],1,()=>{i.slab(jt(6,1.5),{depth:.15,bevel:.93,color:H("#22388c"),rim:We,rimGlow:.35})}),i.at([0,.29,0],[-St/2,0,0],1,()=>i.slab(jt(6,1.12),{depth:.03,bevel:.95,color:H("#3350a6"),rim:H("#35c8ff"),rimGlow:1.4}))}]}},spring:{parts:{body:[null,[0,0,0],i=>i.sweep(e=>[Vt(e*Ne*4)*.13,(e-.5)*.5,Nt(e*Ne*4)*.13],{w:.032,n:5,seg:36,up:[0,1,0],color:go})]}},key:{parts:{body:[null,[0,0,.2],_i(.9)]}}},N2=H("#ff5d9e");var F2={...ef,...uf,...df};function Dh({instance:i=!0,rough:e=.42,metal:t=.06,rim:n=.5}={}){let s=new Nn({roughness:e,metalness:t});return i&&(s.defines={...s.defines,TOYS:""}),s.onBeforeCompile=r=>{r.vertexShader=r.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 aCol;varying vec4 vPaint;varying vec2 vShow;
#ifdef TOYS
attribute vec2 aShow;
#endif`).replace("#include <begin_vertex>",`#include <begin_vertex>
vPaint=aCol;
#ifdef TOYS
vShow=aShow;
#else
vShow=vec2(0.,1.);
#endif`),r.fragmentShader=r.fragmentShader.replace("#include <common>",`#include <common>
varying vec4 vPaint;varying vec2 vShow;`).replace("#include <color_fragment>","diffuseColor.rgb=mix(vPaint.rgb,vec3(1.),vShow.x*.8);").replace("#include <emissivemap_fragment>",`float edge=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);
    totalEmissiveRadiance+=vPaint.rgb*vPaint.a*vShow.y+vec3(1.,.93,.8)*vShow.x*.9+(vPaint.rgb*.7+vec3(.12,.2,.38))*edge*${n.toFixed(2)};`)},s.customProgramCacheKey=()=>"foam"+i+n,s}var z2=new O(1,1,1),Ll=class{constructor(e,t=1){this.scene=e,this.quality=t,this.paint=Dh(),this.sets=new Map,this.shadows=!0,this.m=new Ye,this.e=new At,this.q=new Bt,this.p=new O,this.s=new O}need(e,t=24){let n=this.sets.get(e);if(n)return n;let s=F2[e].parts,r=Object.keys(s);return n={most:t,n:0,parts:r.map(o=>{let[a,c,l]=s[o],h=new yi(this.quality);l(h);let u=h.geometry();u.setAttribute("aShow",new mi(new Float32Array(t*2),2).setUsage(nr));let d=new os(u,this.paint,t);return d.instanceMatrix.setUsage(nr),d.count=0,d.frustumCulled=!1,d.castShadow=this.shadows,d.receiveShadow=!0,this.scene.add(d),{name:o,on:a?r.indexOf(a):-1,at:c,mesh:d,m:new Ye}})},this.sets.set(e,n),n}clear(){for(let e of this.sets.values())e.n=0}put(e,t,n=null,s=0,r=1){let o=this.sets.get(e)||this.need(e);if(o.n>=o.most)return null;let a=o.n++;for(let c of o.parts){let l=n?.[c.name];this.p.set(c.at[0]+(l?.p?.[0]||0),c.at[1]+(l?.p?.[1]||0),c.at[2]+(l?.p?.[2]||0)),this.q.identity(),l?.r&&this.q.setFromEuler(this.e.set(l.r[0],l.r[1],l.r[2],"YXZ"));let h=l?.s;h===void 0?this.s.copy(z2):typeof h=="number"?this.s.setScalar(h||1e-4):this.s.set(...h),c.m.multiplyMatrices(c.on<0?t:o.parts[c.on].m,this.m.compose(this.p,this.q,this.s)),c.mesh.setMatrixAt(a,c.m),c.mesh.geometry.attributes.aShow.setXY(a,s,r)}return o}flush(){for(let e of this.sets.values())for(let{mesh:t}of e.parts)t.count=e.n,t.visible=e.n>0,e.n&&(t.instanceMatrix.needsUpdate=!0,t.geometry.attributes.aShow.needsUpdate=!0)}shadow(e){this.shadows=e;for(let t of this.sets.values())for(let{mesh:n}of t.parts)n.castShadow=e}drop(){for(let e of this.sets.values())for(let{mesh:t}of e.parts)this.scene.remove(t),t.geometry.dispose(),t.dispose();this.sets.clear()}};var{sin:dr,cos:yo,PI:bo,floor:ws,min:O2,max:zv,hypot:B2}=Math,pt=i=>{let e=dr(i*127.1+311.7)*43758.5453;return e-ws(e)},_o={dock:{sky:"#0b1240",floor:["#3350a6","#2e4998"],line:"#6fa8ff",trim:"#ffc42e",wall:H("#22388c"),cap:H("#ffc42e"),low:H("#ffb02e"),sun:"#fff1d6",fill:["#a9c4ff","#2b2a78"]},paint:{sky:"#1a1046",floor:["#4a55ae","#434da2"],line:"#9fb0ff",trim:"#ff7fd0",wall:H("#3a2d90"),cap:H("#ff7fd0"),low:H("#35c8ff"),sun:"#fff0e4",fill:["#c3c2ff","#3a2470"]},clock:{sky:"#071a34",floor:["#1f6478","#1b5a6e"],line:"#8fe0d8",trim:"#ffb52e",wall:H("#164a66"),cap:H("#ffb52e"),low:H("#d98a1e"),sun:"#ffeccb",fill:["#a8e4ec","#1c2a66"]}},xo=72;function V2(i,e,t){let{W:n,H:s,tiles:r}=i,o=document.createElement("canvas");o.width=n*xo,o.height=s*xo;let a=o.getContext("2d");a.scale(xo,xo);let c=(d,f,g,x,m)=>{a.beginPath(),a.roundRect(d,f,g,x,m)};if(a.fillStyle=t.floor[1],a.fillRect(0,0,n,s),e==="clock"){for(let d=0;d<s;d++)for(let f=0;f<n;f++)a.fillStyle=(f+d)%2?t.floor[0]:t.floor[1],a.fillRect(f,d,1,1);a.save(),a.translate(n/2,s/2),a.lineWidth=.09;for(let d of[2.1,5.9,6.5])a.strokeStyle="rgba(255,196,80,.75)",a.beginPath(),a.arc(0,0,d,0,Ne),a.stroke();a.fillStyle="rgba(10,40,70,.22)",a.beginPath(),a.arc(0,0,5.85,0,Ne),a.fill();for(let d=0;d<60;d++){let f=d%5===0;a.save(),a.rotate(d/60*Ne),a.fillStyle=f?"rgba(255,205,96,.95)":"rgba(255,205,96,.45)",a.fillRect(-(f?.09:.03),-5.75,f?.18:.06,f?.75:.32),a.restore()}a.restore()}else for(let d=0;d<s;d+=2)for(let f=0;f<n;f+=2){let g=pt(f*31+d*7);if(a.fillStyle=t.floor[g>.5?0:1],c(f+.03,d+.03,1.94,1.94,.14),a.fill(),a.strokeStyle="rgba(255,255,255,.09)",a.lineWidth=.035,c(f+.07,d+.07,1.86,1.86,.12),a.stroke(),a.strokeStyle="rgba(8,12,50,.28)",a.lineWidth=.05,c(f,d,2,2,.16),a.stroke(),e==="dock"){a.fillStyle="rgba(8,12,50,.25)";for(let[x,m]of[[.22,.22],[1.78,.22],[.22,1.78],[1.78,1.78]])a.beginPath(),a.arc(f+x,d+m,.05,0,Ne),a.fill()}}if(e!=="clock"){a.save(),a.translate(n/2,s/2),a.lineWidth=.1,a.strokeStyle=t.line,a.globalAlpha=.5;for(let[d,f]of[[0,0],[1.56,.9],[1.56,-.9],[-1.56,.9],[-1.56,-.9],[0,1.8],[0,-1.8]])a.beginPath(),jt(6,.95).forEach(([g,x],m)=>a[m?"lineTo":"moveTo"](g+d,x+f)),a.closePath(),a.stroke();a.globalAlpha=.16,a.fillStyle=t.trim,a.beginPath(),jt(6,.8).forEach(([d,f],g)=>a[g?"lineTo":"moveTo"](d,f)),a.fill(),a.restore()}if(e==="paint"){let d=["#ff7fd0","#ffd23e","#35c8ff","#5fdc3a","#ff7a1a"];a.globalAlpha=.5;for(let f=0;f<26;f++){let g=pt(f*3)*n,x=pt(f*5+1)*s,m=.12+pt(f*7)*.34;a.fillStyle=d[f%5],a.beginPath(),a.arc(g,x,m,0,Ne),a.fill();for(let p=0;p<6;p++){let v=pt(f*11+p)*Ne,_=m*(1.2+pt(f+p*9)*.9);a.beginPath(),a.arc(g+yo(v)*_,x+dr(v)*_,m*.22,0,Ne),a.fill()}}a.globalAlpha=1}let l=[];if(r.forEach((d,f)=>d.paint&&l.push([f%n+.5,ws(f/n)+.5])),l.length)for(let[d,f,g]of[[.1,"rgba(70,10,70,.45)",.07],[.04,"#e0309a",0],[-.12,"#ff5fbe",-.04]]){a.fillStyle=f;for(let[x,m]of l)a.beginPath(),a.arc(x,m+g,.72+d+pt(x*9+m)*.1,0,Ne),a.fill()}l.length&&(a.fillStyle="rgba(255,255,255,.55)",l.forEach(([d,f],g)=>{g%3||(a.save(),a.translate(d-.18,f-.26),a.rotate(-.5),a.beginPath(),a.ellipse(0,0,.2,.06,0,0,Ne),a.fill(),a.restore())}));let h=(d,f,g,x,m)=>{a.save(),a.shadowColor=`rgba(4,6,34,${m})`,a.shadowBlur=xo*.5,a.fillStyle=`rgba(4,6,34,${m})`,a.fillRect(d,f,g,x),a.restore()};r.forEach((d,f)=>{d.solid&&h(f%n+.06,ws(f/n)+.06,.88,.88,.5)});for(let d of[[-1,-1,n+2,1],[-1,-1,1,s+2],[n,-1,1,s+2],[-1,s,n+2,1]])h(...d,.55);let u=new Qs(o);return u.colorSpace=qt,u.anisotropy=4,u.generateMipmaps=!0,u}function G2(){let i=document.createElement("canvas");i.width=i.height=128;let e=i.getContext("2d");e.fillStyle="#1b2354",e.fillRect(0,0,128,128),e.fillStyle="#252f6c";for(let n=0;n<4;n++)e.fillRect(n*32,0,15,128);e.strokeStyle="#39d0ff",e.lineWidth=15,e.lineJoin="miter",e.beginPath(),e.moveTo(42,26),e.lineTo(84,64),e.lineTo(42,102),e.stroke();let t=new Qs(i);return t.colorSpace=qt,t.wrapS=t.wrapT=Xs,t.anisotropy=4,t}function ff(i,e){let{W:t,H:n,tiles:s}=i,r=new Set,o=[],a=(c,l)=>c<t&&l<n&&s[l*t+c].solid===e&&!r.has(l*t+c);for(let c=0;c<n;c++)for(let l=0;l<t;l++){if(!a(l,c))continue;let h=1,u=1;for(;a(l+h,c);)h++;for(;Array.from({length:h},(d,f)=>a(l+f,c+u)).every(Boolean);)u++;for(let d=0;d<u;d++)for(let f=0;f<h;f++)r.add((c+d)*t+l+f);o.push({x:l+h/2-t/2,z:c+u/2-n/2,w:h,h:u,n:o.length})}return o}var H2=H("#d99a55"),W2=H("#c27f3c"),Ov=H("#ffe2a8"),X2=["#35c8ff","#ffc42e","#ff5d9e","#5fdc3a"].map(H),kh=["#ff4fa8","#35c8ff","#ffd23e","#5fdc3a","#ff7a1a"].map(H),pf=H("#c9d6ea"),kl=H("#e09a2c"),q2=H("#7a4428");function Dl(i,e,t,n,s,r,o,a,c=0){let l=X2[a%4];i.at([e,t+r/2,n],[0,c,0],1,()=>{i.box([0,0,0],[s,r,o],a%2?H2:W2,{b:.05,top:H("#eab577")}),i.box([0,0,0],[s*.18,r+.02,o+.02],l,{b:.02}),i.plate(jt(6,O2(s,r)*.2),{p:[s*.28,0,o/2+.01],depth:.015,color:We,rim:Ze})})}function Ul(i,e,t,n,s,r,o,{teeth:a=10,turn:c=0,flat:l=!0}={}){i.at([e,t+r/2,n],l?[0,c,0]:[bo/2,c,0],1,()=>{i.rod(s*.82,r,o,{n:22,round:.15});for(let h=0;h<a;h++){let u=h/a*Ne;i.box([yo(u)*s*.88,0,dr(u)*s*.88],[s*.3,r*.92,s*.3],o,{b:.05,r:[0,-u,0]})}i.rod(s*.5,r+.05,Ze,{n:16,round:.1}),i.rod(s*.36,r+.12,We,{n:12,round:.15,glow:.15})})}function Y2(i,e,t,n){let{W:s,H:r}=e,o=s/2,a=r/2,c=n.wall.map(h=>h*1.9+.02);for(let h of ff(e,"tall"))t==="dock"?(Dl(i,h.x,0,h.z,h.w-.1,1.15,h.h-.1,h.n,(pt(h.n)-.5)*.04),(h.w>1||h.h>1)&&Dl(i,h.x+(pt(h.n+3)-.5)*.5,1.15,h.z-.1,h.w*.52,.62,h.h*.5,h.n+1,(pt(h.n+8)-.5)*.7)):(i.box([h.x,.6,h.z],[h.w-.06,1.2,h.h-.06],t==="clock"?q2:n.wall,{b:.09,top:t==="clock"?H("#a2603a"):void 0}),i.box([h.x,1.22,h.z],[h.w,.12,h.h],n.cap,{b:.04,glow:.12}),i.box([h.x,.1,h.z],[h.w,.16,h.h],n.cap,{b:.04}));e.tiles.forEach((h,u)=>{let d=u%s-o+.5,f=ws(u/s)-a+.5;if(h.solid==="round")if(t==="clock")Ul(i,d,0,f,.62,.42,kl,{turn:pt(u)}),Ul(i,d,.44,f,.5,.34,H("#58c8c0"),{turn:pt(u+4),teeth:8});else{let g=kh[u%5];i.lathe([[0,0],[.47,0],[.5,.06],[.47,.12],[.47,.9],[.5,.96],[.47,1.02],[.41,1.02],[.4,.92],[0,.92]],x=>x[1]>.9&&B2(x[0],x[2])<.42?g:pf,{p:[d,0,f],n:18}),i.rod(.478,.46,g,{p:[d,.5,f],n:18,round:.05}),i.orb([d,.9,f],[.36,.05,.36],{color:g,glow:.25,n:12}),i.sweep([[d+.45,.95,f+.1],[d+.5,.7,f+.12],[d+.48,.45,f+.1]],{w:[.07,.07,.05],n:7,seg:4,up:[0,0,1],color:g,glow:.15})}});for(let h of ff(e,"low")){i.box([h.x,.24,h.z],[h.w-.04,.36,h.h*.5],Ze,{b:.06});let u=Math.round(h.w*2);for(let d=0;d<u;d++)i.box([h.x-h.w/2+(d+.5)*h.w/u,.3,h.z],[h.w/u*.62,.3,h.h*.56],d%2?n.low:Qe,{b:.05});for(let d of[-1,1])i.rod(.17,.62,n.cap,{p:[h.x+d*(h.w/2-.12),.31,h.z],n:10,glow:.15})}i.box([0,.8,-a-.3],[s+1.2,1.6,.6],n.wall,{b:.1}),i.box([0,1.64,-a-.3],[s+1.4,.14,.8],c,{b:.05}),i.box([0,1.66,-a+.03],[s+1.2,.1,.1],n.cap,{b:.03,glow:.35});for(let h of[-1,1])i.box([h*(o+.3),.4,0],[.6,.8,r+.6],n.wall,{b:.1}),i.box([h*(o+.3),.84,.1],[.76,.12,r+.8],c,{b:.05}),i.box([h*(o-.02),.86,.1],[.1,.1,r+.6],n.cap,{b:.03,glow:.35});i.box([0,.08,a+.3],[s+1.2,.3,.6],c,{b:.08}),i.box([0,.24,a+.05],[s+.1,.1,.1],n.cap,{b:.03,glow:.35});for(let h=0;h<11;h++){let u=(h-5)*(s/11);i.plate(jt(6,.42),{p:[u,.82,-a+.02],depth:.05,bevel:.78,color:h%2?n.cap:H("#35c8ff"),rim:Ze,glow:h%2?.35:.7})}let l=-a-1.2;if(t==="dock")for(let h=-2;h<3;h++){let u=h*6.2;for(let d of[0,2.1,4.2])i.box([u,d+.06,l-1],[5.6,.14,1.7],H("#4f6fe0"),{b:.04});for(let d of[-2.75,2.75])i.box([u+d,2.6,l-1],[.16,5.4,1.6],H("#d98a1e"),{b:.04});for(let d of[.14,2.24,4.34]){let f=-2.5,g=h*7+d*3+40;for(;f<2.1;){let x=.7+pt(g)*.8,m=.6+pt(g+1)*.9;pt(g+2)>.14&&Dl(i,u+f+x/2,d,l-1,x,m,1+pt(g+3)*.3,ws(pt(g+5)*8)),f+=x+.1,g+=1.7}}}if(t==="paint")for(let h=0;h<9;h++){let u=(h-4)*3.3,d=kh[(h+1)%5],f=2.4+pt(h+2)*2;i.lathe([[0,0],[1.25,0],[1.3,.12],[1.2,.2],[1.2,f],[1.3,f+.1],[1.16,f+.2],[1.12,f-.1],[0,f-.1]],pf,{p:[u,0,l-1.3],n:20}),i.rod(1.215,f*.5,d,{p:[u,f*.5,l-1.3],n:20,round:.02}),i.orb([u,f+.02,l-1.3],[1.1,.16,1.1],{color:d,glow:.3,n:16});for(let g=0;g<3;g++){let x=bo*.3+g*.45;i.sweep([[u+yo(x)*1.18,f+.16,l-1.3+dr(x)*1.18],[u+yo(x)*1.3,f-.3,l-1.3+dr(x)*1.3],[u+yo(x)*1.28,f-.8-pt(h*3+g)*.9,l-1.3+dr(x)*1.28]],{w:[.2,.16,.13],n:8,seg:5,up:[0,0,1],color:d,glow:.2})}}if(t==="clock"){i.box([0,3.1,l-2.4],[s+8,6.4,.5],H("#123f5c"),{b:.1});for(let h=0;h<7;h++)i.box([(h-3)*4.6,3.1,l-2.05],[.4,6.4,.3],kl,{b:.06});for(let h of[-1,1])for(let u=0;u<3;u++)Ul(i,h*(o+1.7+pt(u)*.3),0,-a+3+u*5,.95,.5,u%2?kl:H("#58c8c0"),{turn:pt(u+2)})}else for(let h of[-1,1])for(let u=0;u<5;u++){let d=-a+1.4+u*3.4;t==="dock"?Dl(i,h*(o+1.7+pt(u+h)*.3),0,d,1.3,.8+pt(u*3)*.6,1.2,u+2,pt(u+5)*.6):i.rod(.55,1+pt(u)*.5,kh[(u+(h>0?2:0))%5],{p:[h*(o+1.6),.5,d],n:16})}}var Nl=class{constructor(e,t){let n=this.look=_o[t];this.place=t,this.group=new ui,this.trash=[];let{W:s,H:r}=e,o=x=>(this.trash.push(x),x),a=(x,m,p=0)=>{let v=new wt(o(x),m);return v.position.y=p,v.receiveShadow=!0,this.group.add(v),v},c=o(V2(e,t,n)),l=a(new ki(s,r).rotateX(-bo/2),o(new Nn({map:c,roughness:.62,metalness:.02})));l.name="floor",a(new ki(90,60).rotateX(-bo/2),o(new Nn({color:new De(n.sky).lerp(new De(n.floor[1]),.25),roughness:.9})),-.06);let h=new yi;Y2(h,e,t,n),this.solid=a(h.geometry(),o(Dh({instance:!1,rim:.3}))),this.solid.castShadow=!0;let u=[],d=[],f=[],g=new yi;if(e.tiles.forEach((x,m)=>{if(!x.belt)return;let p=m%s-s/2+.5,v=ws(m/s)-r/2+.5,[_,y]=x.belt,T=u.length/3;for(let[A,C]of[[-1,-1],[1,-1],[1,1],[-1,1]])u.push(p+A/2,0,v+C/2),d.push(A/2*_+C/2*y+.5+(p*_+v*y)%1,A/2*-y+C/2*_+.5);f.push(T,T+2,T+1,T,T+3,T+2);for(let[A,C]of[[1,0],[-1,0],[0,1],[0,-1]])e.tiles[(ws(m/s)+C)*s+m%s+A]?.belt||g.box([p+A*.5,.05,v+C*.5],[A?.09:1.02,.1,C?.09:1.02],We,{b:.02})}),u.length){let x=new Pt;x.setAttribute("position",new ot(u,3)),x.setAttribute("uv",new ot(d,2)),x.setIndex(f),x.computeVertexNormals(),this.belt=o(G2()),a(x,o(new Nn({map:this.belt,emissiveMap:this.belt,emissive:"#5a7cff",emissiveIntensity:.4,roughness:.6})),.025),a(g.geometry(),this.solid.material)}if(this.wheels=[],t==="clock")for(let[x,m,p,v]of[[-8,3.4,2.2,1],[-4.6,4.9,1.5,-1.47],[0,3.6,2.6,1],[4.4,4.7,1.6,-1.6],[8.1,3.3,2.2,1]]){let _=new yi;Ul(_,0,-.25,0,p,.5,v>0?kl:H("#3fa7a8"),{teeth:v>0?14:10});let y=a(_.geometry(),this.solid.material);y.rotation.x=bo/2,y.position.set(x,m,-r/2-2.6),this.wheels.push([y,v])}}run(e){this.belt&&(this.belt.offset.x=-(e*2.3)%1);for(let[t,n]of this.wheels)t.rotation.y=e*.25*n}dispose(){this.group.parent?.remove(this.group),this.trash.forEach(e=>e.dispose())}};var fr=150,vo=220,Uh=170,{sin:$2,cos:Z2,PI:J2,max:mf,min:j2}=Math,gf=J2*2,vt={blob:0,ring:1,spot:2,lane:3,pad:4,arc:5,burst:6,aim:7},xf=i=>{let e=new jr;return e.setAttribute("position",new ot([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,1,2,0,2,3]),e.instanceCount=0,e},Ms=(i,e,t,n)=>{let s=new mi(new Float32Array(n*t),t);return s.setUsage(nr),i.setAttribute(e,s),s},yf={transparent:!0,depthWrite:!1,blending:_a,blendSrc:va,blendDst:Ws,blendEquation:Jn,side:wn},Fl=class{constructor(e){let t=this.geo=xf(fr);this.place=Ms(t,"aPlace",4,fr),this.size=Ms(t,"aSize",4,fr),this.more=Ms(t,"aMore",4,fr),this.tone=Ms(t,"aTone",4,fr),this.n=0;let n=new Zt({...yf,uniforms:{time:{value:0}},polygonOffset:!0,polygonOffsetFactor:-2,vertexShader:`
   attribute vec4 aPlace,aSize,aMore,aTone;varying vec2 p;varying vec4 s,o,c;
   void main(){p=position.xy*aSize.xy;s=aSize;o=aMore;c=aTone;float a=cos(aPlace.z),b=sin(aPlace.z);vec2 q=vec2(p.x*a-p.y*b,p.x*b+p.y*a)+aPlace.xy;gl_Position=projectionMatrix*viewMatrix*vec4(q.x,aPlace.w,q.y,1.);}`,fragmentShader:`varying vec2 p;varying vec4 s,o,c;uniform float time;const float TAU=6.2831853;
   float line(float d,float w,float e){return 1.-smoothstep(w,w+e,abs(d));}
   float hexa(vec2 q){q=abs(q);return max(q.x*.866+q.y*.5,q.y);}
   void main(){float k=s.z,f=s.w,r=length(p),e=max(fwidth(r),.012)*1.4,a=0.,solid=0.;vec3 t=c.rgb;
    if(k<.5){a=smoothstep(s.x,s.x*.25,r)*c.a;solid=1.;}
    else if(k<1.5){float th=atan(p.y,p.x),gap=1.;if(o.y>0.){float z=mod((th-o.w)*o.y+3.14159,TAU)-3.14159;gap=smoothstep(o.z*o.y-.06,o.z*o.y+.06,abs(z));}
     float d=r-f;a=(line(d,o.x*.55,.08)+.55*smoothstep(-1.5,0.,d)*step(d,0.))*gap*c.a*smoothstep(s.x,s.x-.5,r);t*=1.+1.2*line(d,o.x*.2,.1);solid=.5;}
    else if(k<2.5){float d=r/s.x;a=(line(r-s.x+.07,.05,e)+.24+.4*step(d,f)+.5*line(r-s.x*f,.05,e))*step(r,s.x)*c.a;solid=.6;}
    else if(k<3.5){vec2 q=p/s.xy;float u=q.x*.5+.5;float ch=step(.5,fract(p.x*.8-abs(p.y)*.55-time*2.2));a=(.16+.2*ch+.5*step(u,f)+line(abs(p.y)-s.y+.06,.045,e))*c.a*smoothstep(1.,.86,u);solid=.6;}
    else if(k<4.5){float h=hexa(p),n=s.x*.84;float lvl=step(h/n,f);float wave=.5+.5*sin(time*4.-h*3.);a=(line(h-n,.08,e)+.18*step(h,n)*(1.+wave*o.x)+.5*lvl+.7*line(h-n*.62,.03,e)*o.x*wave)*c.a;solid=.55;}
    else if(k<5.5){float th=mod(atan(p.x,-p.y)+TAU,TAU)/TAU;a=(line(r-s.x+.1,.055,e)*(.22+.78*step(th,f)))*c.a;solid=.5;}
    else if(k<6.5){float d=r/s.x;a=(1.-f)*(smoothstep(1.,.93,d)*(.25+.75*smoothstep(f*.9-.25,1.,d)))*c.a;solid=.25;}
    else{float u=p.x/s.x*.5+.5;a=smoothstep(s.y,s.y*.2,abs(p.y))*smoothstep(.02,.16,u)*smoothstep(1.,.5,u)*step(.42,fract(p.x*1.5-time*3.))*c.a;solid=.2;}
    if(a<.004)discard;a=min(a,1.);gl_FragColor=vec4(t*a,a*solid);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});this.mesh=new wt(t,n),this.mesh.frustumCulled=!1,this.mesh.renderOrder=2,e.add(this.mesh)}begin(e){this.n=0,this.mesh.material.uniforms.time.value=e}add(e,t,n,s,{d:r=s,turn:o=0,f:a=0,more:c=[0,0,0,0],tone:l=[1,.12,.05],a:h=1,y:u=.04}={}){if(this.n>=fr)return;let d=this.n++;this.place.setXYZW(d,t,n,o,u+d*4e-4),this.size.setXYZW(d,s,r,e,a),this.more.setXYZW(d,...c),this.tone.setXYZW(d,...l,h)}end(){this.geo.instanceCount=this.n,this.mesh.visible=this.n>0;for(let e of[this.place,this.size,this.more,this.tone])e.clearUpdateRanges(),e.addUpdateRange(0,this.n*4),e.needsUpdate=!0}},zl=class{constructor(e){this.bits=new os(new Xr(.5,.5,.8,6),new Nn({roughness:.7}),Uh),this.bits.frustumCulled=!1,this.bits.count=0,this.bits.castShadow=!1;for(let n=0;n<Uh;n++)this.bits.setColorAt(n,new De("#fff"));e.add(this.bits),this.b=[],this.g=[];let t=this.geo=xf(vo);this.place=Ms(t,"aPlace",4,vo),this.look=Ms(t,"aLook",4,vo),this.tone=Ms(t,"aTone",4,vo),this.mesh=new wt(t,new Zt({...yf,vertexShader:`attribute vec4 aPlace,aLook,aTone;varying vec2 p;varying vec2 k;varying vec4 c;
   void main(){p=position.xy;k=aLook.xy;c=aTone;float a=cos(aLook.z),b=sin(aLook.z);vec2 q=position.xy*aPlace.w*vec2(aLook.w,1.);q=vec2(q.x*a-q.y*b,q.x*b+q.y*a);vec4 v=viewMatrix*vec4(aPlace.xyz,1.);v.xy+=q;gl_Position=projectionMatrix*v;}`,fragmentShader:`varying vec2 p;varying vec2 k;varying vec4 c;void main(){float r=length(p),a;
    if(k.x<.5){vec2 q=abs(p);a=clamp(1.2-pow(q.x,.55)-pow(q.y,.55),0.,1.)*3.+smoothstep(.4,0.,r);}
    else if(k.x<1.5)a=smoothstep(1.,.2,r)*.8;
    else if(k.x<2.5)a=smoothstep(.16,.0,abs(r-.82));
    else a=smoothstep(1.,.0,abs(p.y))*smoothstep(1.,.3,abs(p.x));
    a=min(a,1.)*c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb*a,a*k.y);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=5,e.add(this.mesh),this.m=new Ye,this.q=new Bt,this.e=new At,this.p=new O,this.s=new O,this.c=new De,this.rate=1}clear(){this.b.length=this.g.length=0}bit(e,t,n,s,r,o,a,c,l=1){this.b.length>=Uh&&this.b.shift(),this.b.push({x:e,y:t,z:n,vx:s,vy:r,vz:o,size:a,color:c,life:l,age:0,r:Math.random()*gf,w:(Math.random()-.5)*14})}glint(e,t,n,s,r,o,a=.35,{vx:c=0,vy:l=0,vz:h=0,grow:u=0,turn:d=0,wide:f=1,solid:g=0,a:x=1,drag:m=3}={}){this.g.length>=vo&&this.g.shift(),this.g.push({kind:e,x:t,y:n,z:s,size:r,color:o,life:a,age:0,vx:c,vy:l,vz:h,grow:u,turn:d,wide:f,solid:g,a:x,drag:m})}shower(e,t,n,s,r,{speed:o=5,up:a=5,size:c=.16,life:l=.9,dx:h=0,dz:u=0}={}){for(let d=0;d<Math.round(e*this.rate);d++){let f=Math.random()*gf,g=o*(.35+.65*Math.random());this.bit(t,n,s,Z2(f)*g+h,a*(.4+.8*Math.random()),$2(f)*g+u,c*(.6+.8*Math.random()),r[d%r.length],l*(.7+.5*Math.random()))}}run(e){let t=0;for(let n of this.b)n.age+=e,n.vy-=17*e,n.x+=n.vx*e,n.y+=n.vy*e,n.z+=n.vz*e,n.y<n.size*.4&&n.vy<0&&(n.y=n.size*.4,n.vy*=-.42,n.vx*=.6,n.vz*=.6,n.w*=.5),n.r+=n.w*e;this.b=this.b.filter(n=>n.age<n.life);for(let n of this.b){let s=n.size*j2(1,(n.life-n.age)*4);this.m.compose(this.p.set(n.x,n.y,n.z),this.q.setFromEuler(this.e.set(n.r,n.r*.7,n.r*1.3)),this.s.setScalar(mf(s,.001))),this.bits.setMatrixAt(t,this.m),this.bits.setColorAt(t++,this.c.setRGB(...n.color))}this.bits.count=t,this.bits.visible=t>0,t&&(this.bits.instanceMatrix.needsUpdate=!0,this.bits.instanceColor.needsUpdate=!0);for(let n of this.g){n.age+=e;let s=Math.exp(-e*n.drag);n.x+=n.vx*e,n.y+=n.vy*e,n.z+=n.vz*e,n.vx*=s,n.vy*=s,n.vz*=s}this.g=this.g.filter(n=>n.age<n.life),this.g.forEach((n,s)=>{let r=n.age/n.life;this.place.setXYZW(s,n.x,n.y,n.z,mf(.001,n.size*(1+n.grow*r))),this.look.setXYZW(s,n.kind,n.solid,n.turn,n.wide),this.tone.setXYZW(s,...n.color,n.a*(1-r)**(n.kind===1?1:.7))}),this.geo.instanceCount=this.g.length,this.mesh.visible=this.g.length>0;for(let n of[this.place,this.look,this.tone])n.clearUpdateRanges(),n.addUpdateRange(0,this.g.length*4),n.needsUpdate=!0}};var{sin:Je,cos:Ol,min:Fh,max:Ss,abs:vi,PI:Bl}=Math,Nh=Bl*2,Vl=i=>(i=Ss(0,Fh(1,i)),i*i*(3-2*i));function zh(i){let e=Je(i.walk*2.6)*i.go*.95,t=vi(Ol(i.walk*2.6))*.09*i.go,n=i.calm?0:Je(i.time*2.4)*.018,s=i.lean[1]<-.2?-1:1,r=Je(Fh(1,i.load)*Bl),o={legL:{r:[e*s,0,0],p:[0,Ss(0,-Je(i.walk*2.6+.6))*.1*i.go,0]},legR:{r:[-e*s,0,0],p:[0,Ss(0,Je(i.walk*2.6+.6))*.1*i.go,0]},body:{p:[0,t+n,0],r:[i.lean[1]*.2*i.go-i.kick*.07,Je(i.walk*2.6)*.09*i.go,-i.lean[0]*.2*i.go]},head:{r:[-i.lean[1]*.12*i.go-i.kick*.05+r*.28,-Je(i.walk*2.6)*.08*i.go,i.lean[0]*.1*i.go],p:[0,n*.7,0]},gun:{p:[0,r*-.1,-i.kick*.17],r:[-i.kick*.2+r*.75,r*.5,0]}};if(i.id==="pattern"){let a=i.act,c=i.calm?0:Je(i.time*3.2)*.06+i.go*.08*Je(i.walk*2.6);o.drum={r:[0,0,-i.drum*Nh/6+r*Nh]};for(let[l,h]of[["wingL",1],["wingR",-1]])o[l]={r:[-.62+.5*a,-h*(.55-.35*a)+h*c,h*(.12+.3*a)],s:1+.35*a}}if(i.id==="zip"){o.ears={r:[-.25-i.go*.5-i.act*.5+(i.calm?0:Je(i.time*5+i.walk*2)*.05),0,Je(i.walk*2.6)*.07*i.go]};let a=i.drum%2?1:0;o.gun={p:[0,r*-.1,-i.kick*.16*a],r:[-i.kick*.3*a+r*.9,r*-.3,0]},o.armL={p:[0,r*-.1,-i.kick*.16*(1-a)],r:[-i.kick*.3*(1-a)+r*.9,r*.3,0]}}if(i.id==="mallow"&&(o.gun.p[2]-=i.kick*.14,o.body.s=[1+i.kick*.05,1-i.kick*.05+n,1+i.kick*.05]),i.id==="wren"&&(o.cape={r:[-i.go*.35*Ss(0,i.lean[1])-(i.calm?0:.04*Je(i.time*3+i.walk)),0,0]}),i.act>0&&i.id==="pattern"&&(o.body.p[1]+=.35*i.act,o.legL.r[0]=.5*i.act,o.legR.r[0]=-.25*i.act,o.legL.p[1]+=.35*i.act,o.legR.p[1]+=.35*i.act),i.won>0){let a=vi(Je(i.time*5))*.35*i.won*(i.calm?.2:1);for(let c of["body","legL","legR"])o[c].p=[0,(o[c].p?.[1]||0)+a,0];o.gun.r=[-1.15*i.won,0,0],o.gun.p=[0,.3*i.won,-.12*i.won],o.armL&&(o.armL={r:[-1.15*i.won,0,0],p:[0,.25*i.won,0]}),o.head.r[0]=-.2*i.won}if(i.down>0){let a=Vl(i.down);o.head.r=[.5*a,0,.2*a],o.gun.r=[.8*a,.4*a,0],o.legL.r=[-1.3*a,.3*a,0],o.legR.r=[-1.3*a,-.3*a,0];for(let c of["body","legL","legR"])o[c].p=[0,-.33*a,0];o.body.r=[.12*a,0,.1*a]}return o}var bf=i=>Vl(1-i/Cs)*Nh;function Gl(i,e,t,n=!1){let s=i.wind*10,r=i.mode==="act"?1:0,o=n?0:Je(e*55)*.03*t,a=i.open||i.dizzy>0,c={r:[0,0,a?Je(e*3)*.15:i.wind*(3+t*16+r*12)]},l=i.mode==="walk"?1:0,h=i.mind||{},u=a&&!n?Je(e*7)*.12:0,d={p:[o,0,0],r:[0,0,u],s:1};switch(i.type){case"scuttle":{let f=t,g=r;return{root:(i.open?1:0)?{p:[0,.1,0],r:[.95,0,u],s:1}:d,body:{p:[0,vi(Je(s))*.05*l,0],r:[-.18*f+.16*g,0,Je(s)*.05*l]},clawL:{r:[-1.25*f+.1*g,-.25*f+.3*g,0],p:[0,.2*f,.16*g]},clawR:{r:[-1.25*f+.1*g,.25*f-.3*g,0],p:[0,.2*f,.16*g]},key:c}}case"pepper":{let f=i.mode==="warn"?Vl(t*1.6):i.mode==="rest"?Vl(i.t/i.span):0;return{root:d,body:{p:[0,vi(Je(s*.8))*.04*l,0],s:[1+.06*t,1-.08*t,1+.06*t],r:[0,0,Je(s*.8)*.06*l]},lid:{r:[-1.15*f,0,0]},gun:{p:[0,-.12+.26*f,0]},key:c}}case"hopper":{let f=i.mode==="warn"?.62*t:i.mode==="rest"?.35*Je(Fh(1,(1-i.t/i.span)*4)*Bl):0,g=i.mode==="act"?Je((1-i.t/i.span)*Bl):0,x=l*vi(Je(s*.55))*.16,m=.3*(1-f)+.5*g+x;return{root:d,feet:{p:[0,x*.7,0],r:[.5*g,0,0]},spring:{s:[1+f*.3,Ss(.06,m),1+f*.3],p:[0,x*.7,0]},body:{p:[0,m-.3+x*.7,0],s:[1+.16*f,1-.18*f,1+.16*f],r:[-.2*g,0,0]},key:c}}case"bumper":return{root:d,body:{p:[0,vi(Je(s))*.03*l,-.12*t],r:[.1*t-.14*r,0,Je(s)*.03*l]},plate:{p:[0,0,.1*r],r:[.1*r,0,0]},key:c};case"twirl":{let f=i.mode==="act"?1:t,g=a?.32:.1*(1-f);return{root:{p:[o,0,0],r:[g*Je(e*4),0,g*Ol(e*4)],s:1},body:{p:[0,.05*vi(Je(s))*l,0]},head:{p:[0,.04*Je(s)*l,0]},key:c}}case"horse":return{root:d,body:{r:[.12*Je(e*5+(i.seat||0)),0,0]}};case"clatter":{let f=h.what==="drum"&&i.mode==="warn"?t:0,g=h.what==="drum"?Ss(0,1-(i.span-i.t)*6):0,x=h.what==="march"?t+r:0,m=h.what==="call"?t:0,p=i.open?1:0,v=Je(s*.7)*(l*.5+r*1.1);return{root:{p:[o,0,0],r:[0,0,u*.3],s:1},legL:{r:[v,0,0]},legR:{r:[-v,0,0]},body:{p:[0,vi(Ol(s*.7))*.08*(l+r)-.12*p,0],r:[.28*p+.2*x,0,0]},head:{r:[.35*p-.3*m,0,.1*p*Je(e*2)]},armL:{r:[-1.35*f+.35*g-1.9*m,0,0]},armR:{r:[-1.35*(f>.5?f:f*.4)+.35*g-.4*x,0,0]},drum:{s:1+.06*g},key:c}}case"merry":{let f=-(h.turn||0),g=i.open?1:0;return{root:{p:[o,0,0],r:[0,0,u*.25],s:1},base:{r:[0,f,0]},body:{p:[0,.05*Je(e*4)*(1-g)-.1*g,0],r:[.2*g,0,0]},roof:{r:[0,f*1.2,0],p:[0,-.1*g,0]},key:c}}case"overwind":{let f=h.what==="hop"?t+r:0,g=i.open?1:0,x=h.what==="hands"?Ss(t,r):0,m=h.what==="call"||h.what==="gears"?t:0,p=Je(s*.7)*l*.5;return{root:{p:[o,0,0],r:[0,0,u*.25],s:1},legL:{r:[p-.5*f,0,0]},legR:{r:[-p-.5*f,0,0]},body:{p:[0,vi(Ol(s*.7))*.07*l-.28*g-.22*f*(i.mode==="warn"?1:0),0],r:[.26*g-.15*f,0,0]},handA:{r:[0,0,-e*(g?.1:2.4)]},handB:{r:[0,0,-e*(g?.02:.4)]},armL:{r:[-1.7*m,0,1*x]},armR:{r:[-1.7*m,0,-1*x]},head:{r:[.3*g,0,Je(e*2)*(.05+.1*g)]},key:c}}}return{root:d}}var{sin:Ke,cos:Qt,PI:An,min:gt,max:Rt,abs:Kv,hypot:Q2,atan2:wo,tan:_f}=Math,mr=An*2,nn=(i,e,t)=>i+(e-i)*t,Hl=(i,e,t)=>i+(((e-i+An)%mr+mr)%mr-An)*t,Ft=i=>new De(i).toArray(),pr=1,K2=32e5,vf=[1,.1,.04],Oh=[1,.42,.04],En=[1.7,.95,.16],Bh=[1.05,1.1,1.25],Wl={scuttle:["#ff4f45","#ffd34a"],pepper:["#14b8c8","#eef6ff"],hopper:["#5fdc3a","#e9ffc2"],bumper:["#7b3ff2","#c9d6ea"],twirl:["#ff4fa8","#ffe066"],horse:["#fff3e0","#ff7fd0"],clatter:["#e02b3c","#ffc42e","#223a9e"],merry:["#ff6fc0","#ffd34a","#fff0dd"],overwind:["#ffc42e","#fff4d6","#136b58"]};for(let i in Wl)Wl[i]=Wl[i].map(Ft);function ex(){let i=new URLSearchParams(location.search).get("quality"),e=document.createElement("canvas").getContext("webgl2"),t=e?.getExtension("WEBGL_debug_renderer_info"),n=t?e.getParameter(t.UNMASKED_RENDERER_WEBGL):"";return e?.getExtension("WEBGL_lose_context")?.loseContext(),["0","1","2"].includes(i)?{tier:+i,locked:!0}:/swiftshader|llvmpipe|software|basic render/i.test(n)?{tier:0,software:!0}:{tier:matchMedia("(pointer: coarse)").matches&&gt(screen.width,screen.height)<600||(navigator.deviceMemory||8)<4?1:2}}var tx={getItem:()=>{try{return localStorage.getItem("foamRushGraphics")}catch{return null}},setItem:(i,e)=>{try{localStorage.setItem("foamRushGraphics",e)}catch{}}},Xl=class{constructor(e,{motion:t=!0}={}){this.canvas=e,this.motion=t;let{tier:n,locked:s,software:r}=ex();this.governor=new wl(n,tx),this.fixed=s||r,this.software=r,this.tier=this.fixed?n:this.governor.now.tier;let o=this.renderer=new xl({canvas:e,antialias:!r&&!this.tier,powerPreference:"high-performance"});o.shadowMap.type=ba,o.toneMapping=cs,o.toneMappingExposure=1.12,o.info.autoReset=!1,this.post=new _l(o,this.tier,(devicePixelRatio||1)>=1.9&&gt(screen.width,screen.height)>=600?2:4),this.post.bloom=.42,this.post.vignette=.22,this.post.saturation=1.22,this.camera=new Yt(36,1,.5,120),this.scene=new Gr,this.scene.background=new De(_o.dock.sky),this.scene.fog=new Vr(_o.dock.sky,34,70);let a=this.sun=new Jr("#fff1d6",2.7);a.shadow.mapSize.set(...Array(2).fill(this.tier>1?2048:1024)),a.shadow.bias=-6e-4,a.shadow.normalBias=.03,a.shadow.radius=3,this.sky=new Zr("#a9c4ff","#2b2a78",1.7),this.scene.add(a,a.target,this.sky),this.cast=new Ll(this.scene,this.tier?1:.75),this.marks=new Fl(this.scene),this.sparks=new zl(this.scene),this.root=new Ye,this.m=new Ye,this.e=new At,this.q=new Bt,this.p=new O,this.s=new O,this.v=new O,this.time=0,this.skip=0,this.cam={x:0,z:0,d:20,set:!1},this.shake=0,this.slow=0,this.inset=[0,0],this.cover=[[0,0],[0,0]],this.fade=[],this.hero=null,this.shown=null,this.setTier(this.tier,!0)}setTier(e,t){if(!t&&e===this.tier)return this.resize();this.tier=e,this.post.setTier(e),this.renderer.shadowMap.enabled=e>0,this.sun.castShadow=e>0,this.cast.shadow(e>0),this.sparks.rate=e>1?1:e?.75:.45,this.resize()}quality(e){this.low=e,this.setTier(e?0:this.fixed?this.tier:this.governor.now.tier)}govern(e){if(this.fixed||this.low)return;let t=this.governor.frame(e);t==="probe"?this.skip=yh:t==="step"&&this.setTier(this.governor.now.tier)}ratio(){let e=this.w*this.h,t=gt(devicePixelRatio||1,[this.software?1:1.2,1.5,2][this.tier]);return this.software?Rt(.35,gt(t,Math.sqrt(32e4/e))):Rt(.6,gt(t,Rt(1,Math.sqrt(K2/e)))*(this.fixed||this.low?1:this.governor.now.sharpness))}resize(){let e=this.canvas.parentElement?.getBoundingClientRect();if(!e||e.width<1||e.height<1)return;this.w=e.width,this.h=e.height;let t=this.ratio();this.renderer.setPixelRatio(t),this.renderer.setSize(this.w,this.h,!1),this.post.resize(this.w*t,this.h*t,!0),this.camera.aspect=this.w/this.h,this.camera.updateProjectionMatrix(),this.cam.set=!1}build(e,t){let n=e+t;if(this.built===n)return;this.built=n,this.room?.dispose();let s=Ct[t].id,r=_o[s];this.map=Rs(e),this.room=new Nl(this.map,s),this.scene.add(this.room.group),this.scene.background.set(r.sky),this.scene.fog.color.set(r.sky),this.sun.color.set(r.sun),this.sky.color.set(r.fill[0]),this.sky.groundColor.set(r.fill[1]);let o=this.sun.shadow.camera;o.left=-14,o.right=14,o.top=11,o.bottom=-11,o.near=1,o.far=50,o.updateProjectionMatrix(),this.sun.position.set(-7,18,8),this.sun.target.position.set(0,0,0)}open(e){this.game=e,this.shown=null,this.cast.drop(),this.sparks.clear(),this.fade=[],this.build(e.map.name,e.place);let t=e.def.id;this.cast.need(t,1);let n=e.mode==="demo"?["scuttle","pepper","hopper"]:e.boss||e.goal==="boss"?[Ct[e.place].boss,"scuttle","hopper","pepper",...e.place===1?["horse"]:[]]:["scuttle","pepper","hopper","bumper","twirl"];for(let s of n)this.cast.need(s,nx(s));this.cast.need("dart-"+t,150),t==="pattern"&&this.cast.need("dart-gold",110);for(let[s,r]of[["ball",110],["heart",4],["spring",24],["key",24],["hand",5],["hub",1],["gear",24],["arrow",1]])this.cast.need(s,r);t==="mallow"&&this.cast.need("roller",1),this.hero=this.fresh(t),this.cam.set=!1,!this.fixed&&!this.low&&this.governor.begin()&&this.setTier(this.governor.now.tier),this.warm()}fresh(e){return{id:e,walk:0,go:0,kick:0,drum:0,load:0,act:0,down:0,won:0,lean:[0,1]}}warm(){let e=[...this.cast.sets.values()];this.cast.clear();for(let t of this.cast.sets.keys())this.cast.put(t,this.at(0,-30,0));return this.cast.flush(),this.post.prepare(this.scene,this.camera,!this.software),e.length}show(e,{place:t=0}={}){if(!(this.shown?.id===e&&this.shown.place===t)){this.game=null,this.cast.drop(),this.sparks.clear(),this.fade=[],this.build(Ct[t].maps[2],t),this.cast.need(e,1);for(let n of["scuttle","pepper","hopper","twirl"])this.cast.need(n,4);this.cast.need("plinth",1),this.hero=this.fresh(e),this.shown={id:e,place:t,born:this.time,shot:2.5,face:0,toys:["scuttle","hopper","scuttle","pepper","twirl"].map((n,s)=>({type:n,seat:s,wind:s,mode:"walk",t:1,span:1,dizzy:0,mind:{},gone:0}))},this.warm()}}at(e,t,n,s=0,r=1){return this.root.compose(this.p.set(e,t,n),this.q.setFromEuler(this.e.set(0,s,0)),typeof r=="number"?this.s.setScalar(r):this.s.set(...r))}stand(e,t,n,s,r){this.at(e,t,n,An/2-s);let o=r?.root;return o&&this.root.multiply(this.m.compose(this.p.set(...o.p),this.q.setFromEuler(this.e.set(...o.r)),this.s.setScalar(o.s??1))),this.root}project(e,t,n){return this.v.set(e,t,n).project(this.camera),[(this.v.x+1)/2*this.w,(1-this.v.y)/2*this.h,this.v.z]}tell(e){let t=this.sparks,n=this.game,s=this.hero,r=Ft(n.def.dart);for(let o of e)switch(o.kind){case"room":this.build(o.name,o.place),this.cam.set=!1,t.clear(),this.fade=[];break;case"shot":s.kick=1,s.drum++,t.glint(0,o.x,.82,o.z,o.gold?.62:.36,o.gold?En:[1.5,1.2,.8],.09,{turn:o.n}),o.gold&&t.glint(2,o.x,.82,o.z,.3,En,.18,{grow:1.6});break;case"hit":t.glint(0,o.x,.6,o.z,o.gold?.55:.34,o.gold?En:[1.4,1.3,1],.12,{turn:o.id+this.time}),t.shower(o.gold?5:2,o.x,.6,o.z,[r],{speed:3,up:3.5,size:.11,life:.5});break;case"key":t.glint(0,o.x,.85,o.z,.62,En,.16,{turn:this.time*3}),t.glint(2,o.x,.85,o.z,.35,En,.25,{grow:2}),t.shower(4,o.x,.8,o.z,[[1,.55,.03]],{speed:4,up:5,size:.13,life:.6});break;case"clang":t.glint(0,o.x,.6,o.z,.5,Bh,.12,{turn:o.x*9});for(let a=0;a<3;a++)t.glint(3,o.x,.6,o.z,.2,Bh,.2,{vx:(Math.random()-.5)*9,vz:(Math.random()-.5)*9,vy:3,wide:.25,turn:Math.random()*3});break;case"pop":this.burst(o);break;case"land":{let a=o.boss;for(let c=0;c<(a?12:5);c++){let l=c/(a?12:5)*mr;t.glint(1,o.x+Qt(l)*(a?1.3:.4),.2,o.z+Ke(l)*(a?1.3:.4),a?.7:.35,[.5,.55,.8],.45,{vx:Qt(l)*(a?6:3),vz:Ke(l)*(a?6:3),grow:.8,solid:.5,a:.6})}a&&this.kickback(.5);break}case"roll":for(let a=0;a<4;a++)t.glint(1,o.x+(Math.random()-.5)*.5,.25,o.z+(Math.random()-.5)*.5,.32,[.6,.65,.9],.4,{vx:-Qt(o.a)*3*Math.random(),vz:-Ke(o.a)*3*Math.random(),grow:.8,solid:.5,a:.5});break;case"close":t.glint(2,o.x,.9,o.z,.7,[.5,1.9,2.4],.35,{grow:1.8}),t.glint(0,o.x,1.1,o.z,.9,[.5,1.9,2.4],.2);break;case"ouch":t.glint(0,o.x,1,o.z,1.2,[2.2,.3,.2],.2),t.shower(8,o.x,.9,o.z,[Ft("#ff3f6e"),Ft(n.def.color)],{speed:5,up:5}),this.kickback(.55),this.post.aberration=this.motion?.8:0;break;case"healed":for(let a=0;a<7;a++)t.glint(0,o.x+(Math.random()-.5),.5+Math.random(),o.z+(Math.random()-.5),.3,[2,.5,.9],.5,{vy:2.5});break;case"pick":t.glint(0,o.x,.3,o.z,.22,[.7,1.4,2],.16);break;case"wall":t.glint(1,o.x,.6,o.z,.16,[.7,.75,.9],.2,{grow:.8,solid:.4,a:.6});break;case"bounce":t.glint(2,o.x,.6,o.z,.16,[1,1.2,1.5],.18,{grow:1.4});break;case"fizz":t.glint(1,o.x,.6,o.z,.22,[1.2,.4,.2],.25,{grow:.9,a:.7});break;case"burst":{let a=o.r>1.8;this.fade.push({kind:vt.burst,x:o.x,z:o.z,r:o.r,t:0,life:a?.45:.3,a:.7,tone:Ft("#ff8fc4")}),t.shower(a?22:8,o.x,.5,o.z,[Ft("#ffc4e0"),Ft("#ffffff"),Ft("#ff5d9e")],{speed:o.r*3,up:4,size:.18,life:.6}),t.glint(1,o.x,.6,o.z,o.r*.5,[1.4,.7,1],.22,{grow:.8,a:.5}),this.kickback(a?.3:.08);break}case"bonk":t.glint(2,o.x,1,o.z,.6,[1.6,.9,1.3],.25,{grow:1.4}),this.kickback(.18);break;case"volley":t.glint(2,o.x,.8,o.z,.7,En,.3,{grow:3}),o.n%2||t.glint(0,o.x,1.3,o.z,1.1,En,.18,{turn:o.n});break;case"special":this.fade.push({kind:vt.burst,x:o.x,z:o.z,r:4,t:0,life:.45,a:.5,tone:Ft(n.def.color).map(a=>a*1.3)}),this.slow=.22,this.kickback(.25);break;case"ready":for(let a=0;a<8;a++){let c=a/8*mr;t.glint(0,n.hero.x+Qt(c)*.7,.6,n.hero.z+Ke(c)*.7,.35,En,.5,{vy:2.4})}break;case"crash":this.kickback(o.boss?.6:.3),t.shower(o.boss?12:6,o.x,.5,o.z,[Ft("#c9d6ea"),Ft("#ffd34a")],{speed:6,up:5}),t.glint(1,o.x,.5,o.z,o.boss?1.6:.8,[.7,.7,.9],.4,{grow:.7,solid:.5,a:.6});break;case"drum":this.kickback(.3);break;case"mad":t.glint(2,o.x??n.boss.x,1.5,o.z??n.boss.z,1.4,[2.2,.5,.2],.5,{grow:2}),this.kickback(.4);break;case"open":{let a=n.toys.find(c=>c.id===o.id);if(a)for(let c=0;c<8;c++)t.glint(1,a.x,2,a.z,.5,[.9,.9,1.1],.7,{vx:(Math.random()-.5)*5,vy:2,vz:(Math.random()-.5)*5,grow:1,solid:.5,a:.5});break}case"powered":this.fade.push({kind:vt.burst,x:o.x,z:o.z,r:4.5,t:0,life:.6,a:.55,tone:[.2,1.1,1.5]}),t.shower(26,o.x,.5,o.z,[Ft("#35c8ff"),Ft("#ffc42e"),Ft("#ffffff")],{speed:6,up:8,life:1.2});break;case"won":t.shower(70,n.hero.x,2.5,n.hero.z,["#35c8ff","#ffc42e","#ff4fa8","#5fdc3a","#ffffff"].map(Ft),{speed:7,up:10,life:1.9,size:.2});break;case"down":this.slow=.5,this.kickback(.5);break}}burst(e){let t=this.sparks,n=Wl[e.type],s=e.boss;if(t.shower(s?90:e.key?15:10,e.x,.7,e.z,n,{speed:s?10:5.5,up:s?11:7,size:s?.32:.19,life:s?2:1,dx:e.dx*3,dz:e.dz*3}),t.glint(0,e.x,.8,e.z,s?3.4:e.key?1.15:.85,e.key?En:Bh,.18,{turn:e.id}),t.glint(2,e.x,.7,e.z,s?1.6:.5,e.key?En:[.7,.85,1.3],.3,{grow:s?3:1.9}),t.glint(1,e.x,.6,e.z,s?2:.75,[.8,.85,1.1],.3,{grow:.9,solid:.5,a:.55}),e.type!=="horse")for(let r of["spring","key"])this.fade.push({prop:r,x:e.x,y:.7,z:e.z,vx:e.dx*4+(Math.random()-.5)*4,vy:7+Math.random()*3,vz:e.dz*4+(Math.random()-.5)*4,t:0,life:1,spin:Math.random()*9,size:s?2.4:1});s?(this.slow=.7,this.kickback(1)):this.kickback(e.key?.16:.09)}kickback(e){this.motion&&(this.shake=gt(1,Rt(this.shake,e)))}get pace(){return this.slow>0&&this.motion?.25:1}draw(e,t){if(this.skip>0){this.skip--;return}this.time+=t,this.slow=Rt(0,this.slow-t),this.shake=Rt(0,this.shake-t*2.6),this.post.aberration=Rt(0,this.post.aberration-t*3),this.cast.clear(),this.marks.begin(this.time),this.room?.run(this.time),this.game?this.scenePlay(e,t):this.shown&&this.sceneShow(t),this.sparks.run(t),this.marks.end(),this.cast.flush(),this.renderer.info.reset(),this.post.render(this.scene,this.camera)}scenePlay(e,t){let n=this.game,s=n.hero,r=nn(s.px,s.x,e),o=nn(s.pz,s.z,e);this.heroAt(n,s,r,o,Hl(s.pface,s.face,e),t);for(let a of n.toys)this.toyAt(a,e,t);this.loose(n,e,t),this.floorMarks(n,r,o),this.follow(n,r,o,t)}heroAt(e,t,n,s,r,o){let a=this.hero,c=(p,v,_)=>{a[p]+=(v-a[p])*gt(1,o*_)},l=Q2(t.vx,t.vz),h=wo(t.vz,t.vx),u=h-r,d=e.def;c("go",t.roll>0||e.state==="down"?0:gt(1,l/5),12),a.walk+=o*l,a.lean[0]+=(-Ke(u)*gt(1,l/4)-a.lean[0])*gt(1,o*10),a.lean[1]+=(Qt(u)*gt(1,l/4)-a.lean[1])*gt(1,o*10),a.kick=Rt(0,a.kick-o*(d.rate>6?14:6)),a.load=t.reload>0?1-t.reload/d.reload:0,c("act",t.act>0?1:0,10),a.down=e.state==="down"?gt(1,a.down+o*2.2):0,a.won=e.state==="won"?gt(1,a.won+o*3):0;let f=zh({...a,time:this.time,calm:!this.motion}),g=0,x=An/2-r;if(a.won&&(x=Hl(x,0,gt(1,a.won*2))),this.at(n,g,s,x),t.roll>0){let p=wo(t.rollZ,t.rollX)-r,v=bf(t.roll);this.root.multiply(this.m.makeTranslation(0,.75+.25*Ke(v/2),0)),this.v.set(Qt(p),0,Ke(p)),this.root.multiply(this.m.makeRotationAxis(this.v,v)),this.root.multiply(this.m.makeScale(.92,.88,.92)),this.root.multiply(this.m.makeTranslation(0,-.85,0))}d.id==="zip"&&t.act>0&&this.sparks.glint(3,n-Qt(h)*.6,.5+Math.random(),s-Ke(h)*.6,.35,[1.9,1,.2],.22,{vx:-t.vx*.2,vz:-t.vz*.2,wide:2.2});let m=t.safe>0&&e.state==="play"&&t.roll<=0&&e.mode!=="demo"?.5+.5*Ke(this.time*26):0;this.cast.put(d.id,this.root,f,m*.55,1+a.act*1.2),this.marks.add(vt.blob,n,s,.78,{tone:[.005,.01,.06],a:.55,y:.02})}toyAt(e,t,n){let s=nn(e.px,e.x,t),r=nn(e.pz,e.z,t),o=nn(e.py,e.y,t),a=Hl(e.pface,e.face,t),c=o,l=1;if(e.mode==="drop"){let m=e.t/e.span;c=m*m*(e.k.boss?14:9),this.marks.add(vt.spot,s,r,e.r*1.25,{f:1-m,tone:Oh,a:.55})}else e.landed===void 0&&(e.landed=.3);e.landed>0&&(e.landed-=n,l=1-.4*Ke(Rt(0,e.landed)/.3*An));let h=tc(e),u=Gl(e,this.time,h,!this.motion);if(this.stand(s,c,r,a,u),l<1&&this.root.multiply(this.m.makeScale(2-l,l,2-l)),e.type==="hopper"&&e.mode!=="act"&&this.root.multiply(this.m.makeTranslation(0,0,0)),this.cast.put(e.type,this.root,u,Rt(e.flash>.06?e.k.boss?.2:.6:0,h>.55?.22+.22*Ke(this.time*30):0)),this.marks.add(vt.blob,s,r,e.r*1.55*(1-gt(.5,c*.1)),{tone:[.005,.01,.06],a:.5*(1-gt(.6,c*.09)),y:.02}),e.mode==="drop")return;if(!e.k.boss&&e.hp<e.k.hp&&this.marks.add(vt.arc,s,r,e.r+.34,{f:e.hp/e.k.hp,tone:[1,.5,.1],a:.85}),(e.open||e.dizzy>0)&&e.hp>0){let m=e.k.boss?5:3,p=e.k.boss?3.4:1.55;if(Math.floor(this.time*12+e.id)%2===0)for(let v=0;v<m;v++){let _=this.time*4+v/m*mr,y=e.k.boss?1.1:.5;this.sparks.glint(0,s+Qt(_)*y,p,r+Ke(_)*y*.7,e.k.boss?.34:.2,En,.1)}}if(e.mode!=="warn"&&!(e.type==="hopper"&&e.mode==="act")&&!(e.mind.what==="hop"&&e.mode==="act"))return;let d=e.mode==="act"?1:h,f=e.mind,g=(m,p,v=a,_=vf)=>this.marks.add(vt.lane,s+Qt(v)*m/2,r+Ke(v)*m/2,m/2,{d:p,turn:v,f:d,tone:_,a:.85}),x=(m,p=s,v=r,_=vf)=>this.marks.add(vt.spot,p,v,m,{f:d,tone:_,a:.85});switch(e.type){case"scuttle":g(2.9,.5);break;case"pepper":for(let m of[-.27,0,.27])g(5.5,.2,a+m);break;case"hopper":x(2.1,f.x,f.z);break;case"bumper":g(this.reach(s,r,a,12),.78);break;case"twirl":x(1.5);break;case"merry":x(f.what==="parade"?3.2:2.5);break;case"clatter":f.what==="drum"?this.marks.add(vt.ring,s,r,3.4,{f:2.1+d*.5,more:[.3,3,.42,f.beat],a:.4+.5*d}):f.what==="march"?g(this.reach(s,r,a,16),1.45):x(2.2,s,r,Oh);break;case"overwind":if(f.what==="hop")x(3.4,f.x,f.z);else if(f.what==="hands")for(let m of f.hands)g(m.len,.3,m.a);else x(2.6,s,r,Oh);break}}reach(e,t,n,s){let r=1;for(;r<s&&!this.game.solid(e+Qt(n)*r,t+Ke(n)*r);)r+=.25;return r}loose(e,t,n){let s=this.cast,r="dart-"+e.def.id,o=Ft(e.def.dart);for(let l of e.darts){let h=nn(l.px,l.x,t),u=nn(l.pz,l.z,t);s.put(l.gold?"dart-gold":r,this.at(h,.78,u,An/2-wo(l.dz,l.dx),l.small?.6:l.gold?1.25:1),null,0,1.5),n&&(l.gold||e.def.id==="wren")&&this.sparks.glint(3,h,.78,u,l.gold?.1:.07,l.gold?En:o.map(d=>d*1.6),.12,{wide:3,turn:-wo(l.dz*.84,l.dx)})}for(let l of e.floor){let h=e.clock-l.born;this.at(l.x,.1+(h<.35?.5*Ke(h/.35*An):0),l.z,l.a,.95),s.put(l.gold?"dart-gold":r,this.root,null,0,.9+.35*Ke(this.time*4+l.a))}for(let l of e.balls){let h=nn(l.px,l.x,t),u=nn(l.pz,l.z,t);l.r>.4?s.put("gear",this.at(h,.5,u,this.time*6,l.r)):s.put("ball",this.at(h,.6,u,this.time*3,l.r*(1+.08*Ke(this.time*20+l.id)))),this.marks.add(vt.blob,h,u,l.r*2.2,{tone:[1,.1,.02],a:.35,y:.03})}for(let l of e.hearts)(l.t>3||Ke(this.time*18)>-.3)&&(s.put("heart",this.at(l.x,.75+.12*Ke(this.time*4),l.z,Ke(this.time*1.6)*.5,1.5)),this.marks.add(vt.arc,l.x,l.z,.75,{f:l.t/12,tone:[1,.2,.4],a:.9}));let a=e.roller;if(a){let l=nn(a.px,a.x,t),h=nn(a.pz,a.z,t);a.turn+=n*10,this.at(l,a.r,h,wo(a.dx,a.dz),a.r),this.root.multiply(this.m.makeRotationX(a.turn)),s.put("roller",this.root),this.marks.add(vt.blob,l,h,1.7,{tone:[.005,.01,.06],a:.6,y:.02})}let c=(l,h,u)=>{let d=Hl(l.pa??l.a,l.a,t);s.put("hand",this.at(l.x,h,l.z,-d,[l.len,1,u])),this.marks.add(vt.blob,l.x+Qt(d)*l.len/2,l.z+Ke(d)*l.len/2,l.len*.56,{d:.7,turn:d,tone:[.9,.12,.02],a:.28,y:.03})};e.hand&&(c(e.hand,.55,1.7),s.put("hub",this.at(e.hand.x,.2,e.hand.z)));for(let l of e.toys)if(l.mind.hands&&l.mode==="act")for(let h of l.mind.hands)c(h,.5,1.5);for(let l of this.fade)l.t+=n,l.prop?(l.vy-=17*n,l.x+=l.vx*n,l.y+=l.vy*n,l.z+=l.vz*n,l.y<.15&&l.vy<0&&(l.y=.15,l.vy*=-.4,l.vx*=.5,l.vz*=.5),this.at(l.x,l.y,l.z,l.spin+l.t*6,l.size*gt(1,(l.life-l.t)*5)),this.root.multiply(this.m.makeRotationX(l.t*9)),l.t<l.life&&s.put(l.prop,this.root)):this.marks.add(l.kind,l.x,l.z,l.r,{f:gt(1,l.t/l.life),tone:l.tone,a:l.a??1});this.fade=this.fade.filter(l=>l.t<l.life)}floorMarks(e,t,n){let s=this.marks,r=e.hero,o=Ft(e.def.color).map(a=>a*1.5);if(e.state!=="down"&&s.add(vt.arc,t,n,.86,{f:r.rest>0?1-r.rest/(Cs+e.rollRest):1,tone:r.rest>0?[.5,.6,.9]:o,a:r.rest>0?.6:.95,y:.05}),e.input.aim&&e.state==="play"){let a=r.face,c=e.def.range;s.add(vt.aim,t+Qt(a)*(c/2+.7),n+Ke(a)*(c/2+.7),c/2,{d:.1,turn:a,tone:o,a:.6})}for(let a of e.shocks){let c=a.size>5;s.add(vt.ring,a.x,a.z,a.size+.5,{f:a.d,more:[a.wide+.1,a.gaps,a.gap,a.a],a:c?1:.95})}e.goal==="pads"&&e.map.pads.forEach(([a,c],l)=>{let h=l===e.pad&&e.state==="play",u=l<e.pad;s.add(vt.pad,a,c,ji*1.19,{f:u?1:h?e.charge:0,more:[h?1:0,0,0,0],tone:u?[.1,.9,1.3]:h?[1.5,.75,.08]:[.3,.4,.8],a:u?.7:h?1:.45}),h&&this.cast.put("arrow",this.at(a,2.5+.25*Ke(this.time*4),c,this.time*1.5,e.padOn?.8:1.15))})}clearOf(e,t,n,s){let r=n*Ke(pr)*1.12,o=this.w/2+e*n*1.06,a=this.inset[0]+s/2+t*r,c=this.out=[0,0];for(let[l,h]of[[0,-1],[1,1]]){let[u,d]=this.cover[l],f=(h<0?u-o:o-this.w+u)/n,g=(a-this.h+d)/r;f<=0||g<=0||(f<g?c[0]=f*h:c[1]=g)}return c}follow(e,t,n,s){let{W:r,H:o}=this.map,a=this.cam,[c,l]=this.inset,h=Rt(120,this.h-c-l),u=gt(this.w/(r+2),h/((o+1.4)*Ke(pr)+1.6)),d=Rt(33,gt(46,gt(this.w,this.h)/10.6)),f=Rt(u,d),g=_f(this.camera.fov*An/360),x=this.h/(2*g*f),m=[this.w/f/2,h/f/2/Ke(pr)],p=e.boss&&e.boss.hp>0&&e.toys.includes(e.boss)?e.boss:null,v=e.hero.face,_=e.input.fire||e.input.aim?1.3:.5,y=t+Qt(v)*_,T=n+Ke(v)*_;p&&(y=nn(y,p.x,.3),T=nn(T,p.z,.3));let A=Rt(0,r/2+1-m[0]),C=Rt(0,o/2+1-m[1]);y=Rt(-A,gt(A,y)),T=Rt(-C-.6,gt(C,T)),e.state==="won"&&(y=nn(y,t,.7),T=nn(T,n,.7)),y+=this.clearOf(t-y,n-T,f,h)[0],T+=this.out[1];let D=e.state==="won"?x*.72:e.state==="down"?x*.8:x;a.set||(a.x=y,a.z=T,a.d=D*(this.motion?1.18:1),a.set=!0);let M=1-Math.exp(-s*5);a.x+=(y-a.x)*M,a.z+=(T-a.z)*M,a.d+=(D-a.d)*(1-Math.exp(-s*3));let w=this.shake**2*.55,L=this.time*41,N=a.x+Ke(L)*w,V=a.z+Qt(L*1.3)*w,U=(l-c)/2/this.h*2*g*a.d/Ke(pr);this.camera.position.set(N,Ke(pr)*a.d,V+U+Qt(pr)*a.d),this.camera.lookAt(N,.4,V+U)}sceneShow(e){let t=this.shown,n=qn(t.id),s=this.hero,r=!this.motion,o=this.time-t.born;t.shot-=e,s.kick=Rt(0,s.kick-e*(n.rate>6?12:5)),s.go=0;let a=.32+(r?0:.12*Ke(this.time*.7)),c=(p,v)=>{let _=this.time*(v%2?-.42:.5)+v*1.9,y=4.6+v*.55;return[Qt(_)*y*1.15,Ke(_)*y*.62-4.4,_+(v%2?-An/2:An/2)]};t.toys.forEach((p,v)=>{p.wind+=e;let[_,y,T]=c(p,v);p.x=_,p.z=y,this.stand(_,0,y,T,Gl(p,this.time,0,r)),this.cast.put(p.type,this.root,Gl(p,this.time,0,r)),this.marks.add(vt.blob,_,y,.85,{tone:[.005,.01,.06],a:.5,y:.02})}),this.at(0,.34,0,a),this.cast.put(t.id,this.root,zh({...s,time:this.time,calm:r}),0,1),this.cast.put("plinth",this.at(0,0,0)),this.marks.add(vt.blob,0,0,2.1,{tone:[.005,.01,.06],a:.6,y:.02}),this.marks.add(vt.arc,0,0,.98,{f:1,tone:Ft(n.color).map(p=>p*1.4),a:1,y:.33});let l=this.h>this.w,h=this.camera.fov*An/360,[u,d]=this.inset,f=Rt(3.55*this.h/Rt(140,this.h-u-d),3.5*this.h/this.w),g=f/2/_f(h),x=1.45-(d-u)/this.h*f/2,m=l?0:(this.sideways??0)*f*this.w/this.h;return this.camera.position.set(m+(r?0:Ke(this.time*.25)*.35),x+g*.24,g),this.camera.lookAt(m,x,0),o}dispose(){this.cast.drop(),this.room?.dispose(),this.post.dispose(),this.renderer.dispose()}},nx=i=>({horse:4,clatter:1,merry:1,overwind:1})[i]||26;var sn=Math.PI*2,{sin:gr,cos:xr,min:Ts,max:Es,hypot:iw}=Math,Wi=(i,e,t)=>i+(e-i)*t,wf={scuttle:"#ff4f45",pepper:"#14b8c8",hopper:"#5fdc3a",bumper:"#8a55ff",twirl:"#ff4fa8",horse:"#fff3e0",clatter:"#e02b3c",merry:"#ff6fc0",overwind:"#b56a2e"},ix={dock:"#2e4998",paint:"#434da2",clock:"#1b5a6e"},ql=class{constructor(e,{motion:t=!0}={}){this.flat=!0,this.canvas=e,this.g=e.getContext("2d"),this.motion=t,this.time=0,this.bits=[],this.cam=[0,0],this.inset=[0,0],this.cover=[],this.shown=null,this.slow=0,this.resize()}get pace(){return 1}quality(){}govern(){}resize(){let e=this.canvas.parentElement?.getBoundingClientRect();!e||e.width<1||(this.w=e.width,this.h=e.height,this.k=Ts(2,devicePixelRatio||1),this.canvas.width=this.w*this.k,this.canvas.height=this.h*this.k)}open(e){this.game=e,this.shown=null,this.bits=[],this.map=e.map,this.cam=[...e.map.start]}show(e,{place:t=0}={}){this.game=null,this.shown={id:e,place:t},this.map=Rs(Ct[t].maps[2])}tell(e){for(let t of e){t.kind==="room"&&(this.map=this.game.map,this.bits=[]);let n=t.kind==="pop"?wf[t.type]:t.kind==="key"?"#ffd24a":t.kind==="ouch"?"#ff3f6e":t.kind==="powered"?"#35c8ff":t.kind==="hit"?"#ffffff":null;if(n)for(let s=0;s<(t.kind==="pop"?10:4);s++){let r=Math.random()*sn,o=2+Math.random()*5;this.bits.push({x:t.x,z:t.z,vx:xr(r)*o,vz:gr(r)*o,t:.5,tone:n})}t.kind==="burst"&&this.bits.push({x:t.x,z:t.z,vx:0,vz:0,t:.3,tone:"#ff8fc4",r:t.r})}this.bits.length>160&&this.bits.splice(0,this.bits.length-160)}get size(){let{W:e,H:t}=this.map,n=Es(120,this.h-this.inset[0]-this.inset[1]);return Es(Ts(this.w/(e+1.4),n/(t+1.4)),Es(28,Ts(44,Ts(this.w,this.h)/12)))}project(e,t,n){let s=this.size;return[this.w/2+(e-this.cam[0])*s,(this.h+this.inset[0]-this.inset[1])/2+(n-this.cam[1])*s-t*s*.4,0]}draw(e,t){this.time+=t;let n=this.g,s=this.game;if(n.setTransform(this.k,0,0,this.k,0,0),n.fillStyle="#0b1240",n.fillRect(0,0,this.w,this.h),!this.map)return;let r=this.size,{W:o,H:a,tiles:c}=this.map;if(s){let g=s.hero,x=Es(0,o/2+.7-this.w/2/r),m=Es(0,a/2+.7-(this.h-this.inset[0]-this.inset[1])/2/r),p=1-Math.exp(-t*6);this.cam[0]+=(Es(-x,Ts(x,g.x))-this.cam[0])*p,this.cam[1]+=(Es(-m,Ts(m,g.z))-this.cam[1])*p}else this.cam=[0,0];let[l,h]=this.project(0,0,0);n.translate(l,h),n.scale(r,r);let u=Ct[s?s.place:this.shown.place],d=(g,x,m,p)=>{n.fillStyle=p,n.beginPath(),n.arc(g,x,m,0,sn),n.fill()},f=(g,x,m,p,v,_=0,y=sn)=>{n.strokeStyle=v,n.lineWidth=p,n.beginPath(),n.arc(g,x,m,_,y),n.stroke()};n.fillStyle=ix[u.id],n.fillRect(-o/2,-a/2,o,a),n.strokeStyle=u.accent,n.lineWidth=.12,n.strokeRect(-o/2,-a/2,o,a),c.forEach((g,x)=>{let m=x%o-o/2,p=Math.floor(x/o)-a/2;if(g.belt){n.fillStyle="#1b2354",n.fillRect(m,p,1,1),n.save(),n.translate(m+.5,p+.5),n.rotate(Math.atan2(g.belt[1],g.belt[0])),n.strokeStyle="#39d0ff",n.lineWidth=.1;let v=this.time*2.3%1-.5;n.beginPath(),n.moveTo(v-.15,-.22),n.lineTo(v+.1,0),n.lineTo(v-.15,.22),n.stroke(),n.restore()}g.paint&&d(m+.5,p+.5,.72,"#ff5fbe")}),c.forEach((g,x)=>{if(!g.solid)return;let m=x%o-o/2,p=Math.floor(x/o)-a/2;g.solid==="round"?(d(m+.5,p+.5,.5,"#c9d6ea"),d(m+.5,p+.5,.36,u.accent)):(n.fillStyle=g.solid==="low"?"#ffb02e":"#c98b4a",n.fillRect(m+.03,p+(g.solid==="low"?.25:.03),.94,g.solid==="low"?.5:.94))}),s?this.play(s,e,d,f,t):this.stand(d,f)}hero(e,t,n,s,r,o=1,a=!1){let c=this.g,l=qn(e);if(c.save(),c.translate(t,n),c.scale(o,o),c.rotate(s),e==="pattern")for(let h of["#ff2f8a","#9d4dff","#35c8ff","#2fe08a"]){let u=["#ff2f8a","#9d4dff","#35c8ff","#2fe08a"].indexOf(h);r(-.5,-.45+u*.3,.17,h)}r(0,0,.5,"#0a0f30"),r(0,0,.43,a?"#ffffff":e==="pattern"?"#5a35d8":l.color),c.fillStyle=l.dart,c.fillRect(.22,-.12,.62,.24),c.fillStyle="#ff7a1a",c.fillRect(.78,-.13,.14,.26),r(.16,-.16,.09,"#fff"),r(.16,.16,.09,"#fff"),c.restore()}stand(e,t){t(0,0,1.9,.12,"#ffc42e"),this.hero(this.shown.id,0,0,1.2,e,2.4);for(let n=0;n<4;n++){let s=this.time*.5+n*1.6,r=["scuttle","pepper","hopper","twirl"][n];this.toy({type:r,k:{r:.6},mode:"walk",wind:this.time,mind:{}},xr(s)*6,gr(s)*4,s+Math.PI/2,0,e,t)}}toy(e,t,n,s,r,o,a){let c=this.g,l=e.open||e.dizzy>0;c.save(),c.translate(t,n),c.scale(1+r*.15,1+r*.15),c.rotate(s),o(0,0,e.k.r+.06,"#0a0f30"),o(0,0,e.k.r,e.flash>.06?"#fff":wf[e.type]),e.k.armour&&(c.strokeStyle="#e8f0ff",c.lineWidth=.16,c.beginPath(),c.arc(0,0,e.k.r,-1.1,1.1),c.stroke()),c.translate(-e.k.r,0);let h=l?1:Math.abs(xr(e.wind*4));for(let u of[-1,1])a(-.12,u*.17*h*(e.k.boss?2:1),e.k.boss?.3:.15,.08,"#ffd24a");c.restore(),o(t+xr(s-.5)*e.k.r*.6,n+gr(s-.5)*e.k.r*.6,e.k.r*.2,"#fff"),o(t+xr(s+.5)*e.k.r*.6,n+gr(s+.5)*e.k.r*.6,e.k.r*.2,"#fff")}play(e,t,n,s,r){let o=this.g,a=e.hero,c="rgba(255,58,36,.45)";e.goal==="pads"&&e.map.pads.forEach(([u,d],f)=>{let g=f===e.pad;n(u,d,ji,g?"rgba(255,196,46,.3)":f<e.pad?"rgba(53,200,255,.4)":"rgba(255,255,255,.1)"),s(u,d,ji,.1,g?"#ffc42e":"#8fb4ff"),g&&s(u,d,ji-.25,.3,"#ffe27a",-sn/4,-sn/4+sn*e.charge)});for(let u of e.toys){u.mode==="drop"&&s(u.x,u.z,u.r*1.3,.08,"#ffb52e");let d=u.mind;if(u.mode!=="warn"&&!(u.type==="hopper"&&u.mode==="act"))continue;let f=(g,x,m=u.face)=>{o.save(),o.translate(u.x,u.z),o.rotate(m),o.fillStyle=c,o.fillRect(0,-x,g,x*2),o.restore()};u.type==="scuttle"?f(2.9,.5):u.type==="pepper"?[-.27,0,.27].forEach(g=>f(5.5,.2,u.face+g)):u.type==="hopper"?n(d.x,d.z,2.1,c):u.type==="bumper"||d.what==="march"?f(12,u.r):d.what==="hop"?n(d.x,d.z,3.4,c):d.what==="hands"?d.hands.forEach(g=>f(g.len,.3,g.a)):n(u.x,u.z,u.r+1.1,c)}for(let u of e.shocks)for(let d=0;d<(u.gaps||1);d++){let f=u.gaps?u.a+u.gap+d*sn/u.gaps:0;s(u.x,u.z,u.d,.34,"#ff3a24",f,f+(u.gaps?sn/u.gaps-u.gap*2:sn))}for(let u of e.floor)n(u.x,u.z,.12,u.gold?"#ffd24a":e.def.dart);for(let u of e.hearts)n(u.x-.13,u.z,.2,"#ff3f6e"),n(u.x+.13,u.z,.2,"#ff3f6e"),n(u.x,u.z+.16,.18,"#ff3f6e");for(let u of[e.hand,...e.toys.flatMap(d=>d.mode==="act"&&d.mind.hands||[])])u&&(o.strokeStyle="#ffb52e",o.lineWidth=.45,o.beginPath(),o.moveTo(u.x,u.z),o.lineTo(u.x+xr(u.a)*u.len,u.z+gr(u.a)*u.len),o.stroke());for(let u of e.toys)u.mode!=="drop"&&(this.toy(u,Wi(u.px,u.x,t),Wi(u.pz,u.z,t),u.face,u.y,n,s),!u.k.boss&&u.hp<u.k.hp&&s(u.x,u.z,u.r+.25,.09,"#ffb52e",-sn/4,-sn/4+sn*u.hp/u.k.hp));for(let u of e.balls)n(Wi(u.px,u.x,t),Wi(u.pz,u.z,t),u.r,"#ff3a24"),n(u.x,u.z,u.r*.5,"#ffd9a8");for(let u of e.darts){let d=Wi(u.px,u.x,t),f=Wi(u.pz,u.z,t);o.strokeStyle=u.gold?"#ffd24a":e.def.dart,o.lineWidth=u.gold?.26:.18,o.beginPath(),o.moveTo(d-u.dx*.4,f-u.dz*.4),o.lineTo(d,f),o.stroke(),n(d,f,.12,"#ff7a1a")}e.roller&&n(e.roller.x,e.roller.z,e.roller.r,"#ffb3d4");let l=Wi(a.px,a.x,t),h=Wi(a.pz,a.z,t);s(l,h,.8,.07,a.rest>0?"#8fa0d8":e.def.color,-sn/4,-sn/4+sn*(a.rest>0?1-a.rest/(.36+e.rollRest):1)),this.hero(e.def.id,l,h,a.face+(a.roll>0?a.roll*18:0),n,a.roll>0?.85:1,a.safe>0&&gr(this.time*26)>0),this.bits=this.bits.filter(u=>(u.t-=r)>0);for(let u of this.bits)u.x+=u.vx*r,u.z+=u.vz*r,o.globalAlpha=Ts(1,u.t*3),n(u.x,u.z,u.r||.12,u.tone),o.globalAlpha=1}dispose(){}};var sx=[0,2,4,7,9,12,14,16,19,21,24],Hn=i=>440*2**((i-69)/12),rx=[{root:48,chords:[0,5,7,5],step:.15,lead:[0,4,7,12,7,4,9,7]},{root:50,chords:[0,9,5,7],step:.162,lead:[0,7,4,9,12,9,4,7]},{root:45,chords:[0,3,8,7],step:.14,lead:[0,3,7,12,10,7,3,7]}],Mf={pattern:[520,190,.07,.13],zip:[880,380,.045,.1],mallow:[230,80,.16,.3],wren:[1250,240,.13,.2]},Yl=class{constructor(){this.ctx=null,this.on=!1,this.beat=0,this.due=0,this.last={},this.climb=0,this.climbAt=0}start(){if(this.ctx)return!0;let e=window.AudioContext||window.webkitAudioContext;if(!e)return!1;try{this.ctx=new e}catch{return!1}let t=this.ctx,n=t.createDynamicsCompressor();this.out=t.createGain(),this.out.gain.value=.5,this.out.connect(n),n.connect(t.destination),this.music=t.createGain(),this.music.gain.value=0,this.music.connect(this.out),this.noise=t.createBuffer(1,t.sampleRate,t.sampleRate);let s=this.noise.getChannelData(0);for(let r=0;r<s.length;r++)s[r]=Math.random()*2-1;return!0}tone(e,{at:t=0,len:n=.2,vol:s=.2,type:r="sine",to:o=0,attack:a=.004,bus:c=this.out}={}){let l=this.ctx.currentTime+t,h=this.ctx.createOscillator(),u=this.ctx.createGain();h.type=r,h.frequency.setValueAtTime(e,l),o&&h.frequency.exponentialRampToValueAtTime(o,l+n),u.gain.setValueAtTime(1e-4,l),u.gain.exponentialRampToValueAtTime(s,l+a),u.gain.exponentialRampToValueAtTime(1e-4,l+n),h.connect(u),u.connect(c),h.start(l),h.stop(l+n+.02)}hiss({at:e=0,len:t=.3,vol:n=.2,from:s=800,to:r=3e3,q:o=1.2,type:a="bandpass",bus:c=this.out}={}){let l=this.ctx.currentTime+e,h=this.ctx.createBufferSource(),u=this.ctx.createBiquadFilter(),d=this.ctx.createGain();h.buffer=this.noise,h.loop=!0,u.type=a,u.Q.value=o,u.frequency.setValueAtTime(s,l),u.frequency.exponentialRampToValueAtTime(r,l+t),d.gain.setValueAtTime(1e-4,l),d.gain.exponentialRampToValueAtTime(n,l+Math.min(.02,t*.2)),d.gain.exponentialRampToValueAtTime(1e-4,l+t),h.connect(u),u.connect(d),d.connect(c),h.start(l,Math.random()*.5),h.stop(l+t+.02)}bar(e,t=.2,n=0,s=this.out){this.tone(Hn(e),{at:n,vol:t,len:.4,type:"triangle",bus:s}),this.tone(Hn(e)*4.02,{at:n,vol:t*.25,len:.1,bus:s})}run(e,t,n=.2){e.forEach((s,r)=>this.bar(s,n,r*t))}rare(e,t){let n=this.ctx.currentTime;return n-(this.last[e]||-9)<t?!0:(this.last[e]=n,!1)}play(e,t={}){if(!(!this.on||!this[`_${e}`]||!this.start())){this.ctx.resume?.().catch(()=>{});try{this[`_${e}`](t)}catch{}}}_tap(){this.tone(520,{to:760,len:.07,vol:.16,type:"triangle"})}_shot(e){let[t,n,s,r]=Mf[e.hero]||Mf.pattern;e.gold&&(this.tone(t*1.5,{to:n,len:.16,vol:.16,type:"triangle"}),this.bar(91,.05)),this.tone(t*(.96+Math.random()*.08),{to:n,len:s,vol:r,type:"triangle"}),this.hiss({len:s*.8,vol:r*.55,from:2600,to:700,q:.8})}_hit(e){this.rare("hit",.035)||(this.tone(300+Math.random()*60,{to:150,len:.06,vol:.12,type:"triangle"}),e.gold&&this.tone(700,{to:300,len:.1,vol:.1,type:"triangle"}))}_key(){if(this.rare("key",.05))return;let e=this.ctx.currentTime;this.climb=e-this.climbAt<1?Math.min(this.climb+1,9):0,this.climbAt=e;let t=76+sx[this.climb];this.tone(Hn(t),{len:.16,vol:.13}),this.tone(Hn(t+12),{len:.1,vol:.06,at:.02})}_clang(e){if(!this.rare("clang",.06))for(let t of[1740,2590,3310])this.tone(t*(e.boss?.6:1),{len:.13,vol:.05,type:"square"})}_pop(e){if(e.boss){this.hiss({len:1,vol:.4,from:260,to:3e3,q:.6}),this.run([60,64,67,72,76,79,84],.07,.24);return}if(this.rare("pop",.03))return;let t=1+Math.min(8,e.streak)*.06;this.tone(420*t,{to:1100*t,len:.09,vol:.2,type:"triangle"}),this.hiss({len:.12,vol:.2,from:1400,to:4200}),this.tone(900*t,{to:240,len:.3,vol:.07,at:.06,type:"sawtooth"})}_warn(e){if(!this.rare("warn",.09)){if(e.what){this.tone(190,{to:330,len:.34,vol:.16,type:"sawtooth"});return}for(let t=0;t<4;t++)this.tone(1200+t*120,{at:t*.045,len:.025,vol:.05,type:"square"})}}_spit(){this.tone(300,{to:120,len:.14,vol:.18,type:"square"})}_hop(){this.tone(200,{to:620,len:.24,vol:.16,type:"triangle"})}_charge(e){this.tone(e.boss?90:140,{to:e.boss?180:320,len:.5,vol:.2,type:"sawtooth"}),this.hiss({len:.5,vol:.14,from:300,to:1200})}_crash(e){this.tone(e.boss?80:130,{to:40,len:.4,vol:.36,type:"triangle"}),this.hiss({len:.3,vol:.3,from:1600,to:200,q:.6})}_dizzy(){[84,80,84,80].forEach((e,t)=>this.tone(Hn(e),{at:t*.09,len:.1,vol:.07}))}_drum(){this.tone(140,{to:55,len:.34,vol:.42,type:"triangle"}),this.hiss({len:.12,vol:.2,from:900,to:300})}_shock(e){e.size<5&&this.tone(150,{to:60,len:.2,vol:.24,type:"triangle"})}_call(){this.run([72,72,77],.09,.16)}_open(){[0,.1,.22,.38,.6].forEach((e,t)=>this.tone(700-t*100,{at:e,to:500-t*80,len:.09,vol:.12,type:"square"}))}_rewound(){if(!this.rare("rewound",.1))for(let e=0;e<7;e++)this.tone(500+e*90,{at:e*.035,len:.03,vol:.07,type:"square"})}_mad(){this.tone(110,{to:260,len:.5,vol:.24,type:"sawtooth"}),this.tone(116,{to:275,len:.5,vol:.2,type:"sawtooth"})}_land(e){e.boss?(this.tone(70,{to:36,len:.5,vol:.5,type:"triangle"}),this.hiss({len:.5,vol:.3,from:500,to:90,q:.5})):this.rare("land",.08)||this.tone(200,{to:90,len:.09,vol:.1,type:"triangle"})}_boss(){this.run([48,48,51,48,54],.16,.26)}_burst(e){this.tone(180,{to:60,len:.16,vol:.24,type:"triangle"}),this.hiss({len:.2,vol:e.r>1.8?.3:.16,from:900,to:240,q:.7})}_bonk(){this.tone(160,{to:300,len:.16,vol:.24,type:"triangle"})}_bounce(){this.rare("bounce",.05)||this.tone(640,{to:900,len:.05,vol:.07})}_roll(){this.hiss({len:.26,vol:.16,from:500,to:2400})}_close(){this.bar(88,.16),this.bar(93,.14,.06)}_ouch(){this.tone(330,{to:110,len:.24,vol:.3,type:"square"}),this.hiss({len:.16,vol:.16,from:1200,to:400})}_healed(){this.run([76,79,84],.06,.2)}_heart(){this.bar(84,.12),this.bar(88,.1,.08)}_pick(){this.rare("pick",.03)||this.tone(1150+Math.random()*120,{to:1500,len:.045,vol:.05})}_reload(){for(let e=0;e<6;e++)this.tone(420+e*50,{at:e*.06,len:.03,vol:.07,type:"square"})}_loaded(){this.tone(900,{len:.05,vol:.12,type:"square"}),this.tone(1350,{at:.05,len:.07,vol:.1,type:"square"})}_ready(){this.run([79,84,88,91],.05,.2)}_special(){this.hiss({len:.6,vol:.28,from:300,to:5200}),this.run([60,67,72,79,84],.045,.24)}_volley(){this.rare("volley",.1)||(this.tone(500,{to:200,len:.1,vol:.18,type:"triangle"}),this.hiss({len:.12,vol:.16,from:3200,to:900}))}_wave(){this.run([67,72,76],.08,.18)}_cleared(){this.run([72,76,79,84],.07,.2)}_part(){this.run([79,83,86,91],.055,.2)}_pad(){this.bar(72,.14)}_powered(){this.run([60,64,67,72,76,79],.06,.22),this.hiss({len:.5,vol:.14,from:400,to:4e3})}_won(){[72,72,72,76,79,84].forEach((e,t)=>{this.bar(e,.26,t*.12+(t>2?.06:0)),this.tone(Hn(e-12),{at:t*.12,len:.2,vol:.1,type:"triangle"})})}_down(){[69,65,62,57].forEach((e,t)=>this.tone(Hn(e),{at:t*.15,len:.34,vol:.2,type:"triangle"}))}_star(e){this.run([79+(e.i||0)*4,86+(e.i||0)*4],.06,.22)}_best(){this.run([72,76,79,84,79,84,88],.1,.24)}set(e){this.on=!!e,this.ctx&&(this.on?this.ctx.resume():this.ctx.suspend()).catch(()=>{})}tune(e,t,n=0){let s=this.ctx;if(!this.on||!s||s.state!=="running")return;if(this.music.gain.setTargetAtTime(t?.3:0,s.currentTime,.25),!t){this.due=0;return}let r=rx[e];for(this.due<s.currentTime&&(this.due=s.currentTime+.05);this.due<s.currentTime+.25;)this.step(r,n),this.due+=r.step*(1-.12*n)}step(e,t){let n=this.due-this.ctx.currentTime,s=this.beat%8,r=Math.floor(this.beat/8),o=e.root+e.chords[Math.floor(r/2)%4],a=this.music;s%4===0&&this.tone(Hn(o-12),{at:n,len:.24,vol:.36,type:"triangle",bus:a}),s%4===2&&this.tone(Hn(o-5),{at:n,len:.14,vol:.2,type:"triangle",bus:a}),s%2===0&&this.hiss({at:n,len:.035,vol:s%4?.12:.05,from:6e3,to:7500,bus:a}),s===4&&this.hiss({at:n,len:.09,vol:.16,from:1700,to:900,bus:a}),t&&s%2&&this.tone(Hn(o+12),{at:n,len:.07,vol:.1,type:"square",bus:a}),(r%4!==3||s<4)&&this.tone(Hn(o+24+e.lead[(s+r%2*3)%8]),{at:n,len:.13,vol:s%2?.07:.12,type:"triangle",bus:a}),this.beat++}};var{hypot:$l,min:Sf,max:ox}=Math,Zl=class{constructor(e,{live:t,pause:n,at:s,start:r}){this.live=t,this.at=s,this.keys={},this.stick=null,this.aim=null,this.mouse=null,this.tap=this.roll=this.special=!1,this.knob=e.querySelector("#stick"),this.fire=e.querySelector("#fire-button");let o=(c,l)=>{let h=e.querySelector(c),u=!1;h.addEventListener("pointerdown",d=>{d.button||!t()||(d.preventDefault(),d.stopPropagation(),r(),u=!0,this[l]=!0,h.classList.add("held"))});for(let d of["pointerup","pointercancel","pointerleave"])h.addEventListener(d,()=>h.classList.remove("held"));h.addEventListener("click",()=>{if(u){u=!1;return}t()&&(this[l]=!0)})};o("#roll-button","roll"),o("#special-button","special"),this.fire.addEventListener("click",c=>{!c.detail&&t()&&(this.tap=!0)}),e.addEventListener("pointerdown",c=>{if(!t()||c.target.closest("#pause-button"))return;if(c.preventDefault(),r(),c.pointerType==="mouse"){this.mouse={x:c.clientX,y:c.clientY,fire:c.button===0,free:!!c.target.closest("#fire-button"),seen:!0},c.button===0&&(this.tap=!0),c.button===2&&(this.special=!0);return}let l=c.target.closest("#fire-button");if(c.clientX<innerWidth*.46&&!l&&!this.stick){let u=ox(64,c.clientX),d=Sf(innerHeight-54-10,c.clientY);this.stick={id:c.pointerId,x:u,y:d,dx:0,dy:0},this.slide(c),this.knob.classList.add("held")}else this.aim?this.stick||(this.stick={id:c.pointerId,x:c.clientX,y:c.clientY,dx:0,dy:0}):(this.aim={id:c.pointerId,x:c.clientX,y:c.clientY,to:null},this.tap=!0,this.fire.classList.add("held"))}),e.addEventListener("pointermove",c=>{if(c.pointerType==="mouse"){t()&&(this.mouse={...this.mouse,x:c.clientX,y:c.clientY,free:this.mouse?.fire&&this.mouse.free,seen:!0});return}if(c.pointerId===this.stick?.id)this.slide(c);else if(c.pointerId===this.aim?.id){let l=c.clientX-this.aim.x,h=c.clientY-this.aim.y,u=$l(l,h);(u>18||this.aim.to)&&(u>8&&(this.aim.to=[l/u,h/u]),u>54*1.4&&(this.aim.x=c.clientX-l/u*54*1.4,this.aim.y=c.clientY-h/u*54*1.4))}});let a=c=>{if(c.pointerType==="mouse"){this.mouse&&c.button===0&&(this.mouse.fire=!1);return}c.pointerId===this.stick?.id&&(this.stick=null,this.knob.classList.remove("held"),this.knob.removeAttribute("style")),c.pointerId===this.aim?.id&&(this.aim=null,this.fire.classList.remove("held"))};addEventListener("pointerup",a),addEventListener("pointercancel",a),e.addEventListener("contextmenu",c=>c.preventDefault()),addEventListener("keydown",c=>{if(e.hidden||document.querySelector("dialog[open]"))return;if(c.code==="Escape"||c.code==="KeyP"){c.preventDefault(),c.repeat||n();return}if(!t()||c.ctrlKey||c.metaKey||c.altKey)return;let l=c.target.closest?.("button");(c.code==="Space"||c.code==="Enter")&&l||(/^(Arrow|Key[WASDEFJ]$|Space|Shift)/.test(c.code)&&c.preventDefault(),r(),this.keys[c.code]=!0,!c.repeat&&((c.code==="Space"||c.code.startsWith("Shift"))&&(this.roll=!0),c.code==="KeyE"&&(this.special=!0),(c.code==="KeyF"||c.code==="KeyJ")&&(this.tap=!0)))}),addEventListener("keyup",c=>{this.keys[c.code]=!1})}slide(e){let t=this.stick,n=e.clientX-t.x,s=e.clientY-t.y,r=$l(n,s);r>54&&(t.x=e.clientX-n/r*54,t.y=e.clientY-s/r*54),t.dx=(e.clientX-t.x)/54,t.dy=(e.clientY-t.y)/54,this.knob.style.cssText=`left:${t.x}px;top:${t.y}px;--x:${t.dx*54*.62}px;--y:${t.dy*54*.62}px`}read(e){let t=this.keys,n=this.stick,s=(t.ArrowRight||t.KeyD?1:0)-(t.ArrowLeft||t.KeyA?1:0),r=(t.ArrowDown||t.KeyS?1:0)-(t.ArrowUp||t.KeyW?1:0);if(n){let o=$l(n.dx,n.dy);if(o>.16){let a=Sf(1,(o-.1)/.5);s=n.dx/o*a,r=n.dy/o*a}}if(e.x=s,e.z=r,e.aim=null,e.exact=!1,e.fire=this.tap||!!this.aim||!!this.mouse?.fire||!!(t.KeyF||t.KeyJ),this.aim?.to)e.aim=this.aim.to;else if(this.mouse?.seen&&!this.aim&&!this.stick&&!t.KeyF&&!t.KeyJ&&!(this.mouse.fire&&this.mouse.free)){let[o,a]=this.at(),c=this.mouse.x-o,l=(this.mouse.y-a)*1.19;$l(c,l)>12&&(e.aim=[c,l],e.exact=!0)}this.roll&&(e.roll=!0,this.roll=!1),this.special&&(e.special=!0,this.special=!1)}taken(){this.tap=!1}clear(){this.keys={},this.stick=this.aim=null,this.tap=this.roll=this.special=!1,this.mouse&&(this.mouse={...this.mouse,fire:!1,seen:!1}),this.knob.removeAttribute("style"),document.querySelectorAll("#play-screen .held").forEach(e=>e.classList.remove("held"))}};var Vh="foamRush",ax=["pattern","zip","mallow","wren"];var lx=i=>Number.isSafeInteger(i)&&i>0?Math.min(i,1e6):0;function Tf(i){return{version:1,stars:Array.from({length:9},(e,t)=>Math.max(0,Math.min(7,Number(i?.stars?.[t])|0))),hero:ax.includes(i?.hero)?i.hero:"pattern",best:lx(i?.best),sound:i?.sound!==!1,reduced:i?.reduced===!0,low:i?.low===!0}}var Wn=(i,e="")=>`<svg class="ico ${e}" aria-hidden="true" focusable="false"><use href="assets/ui/icons.svg#${i}"/></svg>`,Ef=(i,e=3)=>`<span class="stars" role="img" aria-label="${i} of ${e} stars">${Array.from({length:e},(t,n)=>Wn("star",n<i?"":"off")).join("")}</span>`;async function cx(){let i=E=>document.getElementById(E),e=E=>`assets/foam/${E}.webp?v=1`,t=E=>`assets/foam/toy-${E}.webp?v=1`,n=await window.patternAccountsReady,s=n.read(Vh,null),r=!s,o=Tf(s||{reduced:matchMedia("(prefers-reduced-motion: reduce)").matches});Yi(qn(o.hero),o.stars)||(o.hero="pattern");let a=new Yl,c,l="play",h=null,u=!1,d=0,f=0,g=!0,x=0,m=0,p=o.hero,v=null,_=0,y=!1,T=()=>!i("play-screen").hidden,A=()=>T()&&!u&&h?.state==="play";window.patternAtRest=()=>!T()&&l==="play",window.foamRush={get game(){return h},get view(){return c},get tab(){return l}};function C(){n.write(Vh,o)||(i("save-note").textContent=n.user?"Saving is off on this device. Keep this tab open until your trainer syncs.":"Saving is off. Your stars last for this visit.",i("save-note").classList.add("storage-notice"))}let D=E=>{i("game-status").textContent=E};function M(E,k=1.3){let $=i("toast");$.textContent=E,$.hidden=!1,$.style.animation="none",$.offsetWidth,$.style.animation="",x=k,D(E)}function w(E,{secs:k=5,toy:$=null,point:J=null}={}){i("coach-words").textContent=E,i("coach-face").hidden=!$,$&&(i("coach-face").src=t($)),i("coach").hidden=!1,m=k,D(E),document.querySelectorAll(".point").forEach(ne=>ne.classList.remove("point")),J&&i(J).classList.add("point")}function L(){i("coach").hidden=!0,m=0,document.querySelectorAll(".point").forEach(E=>E.classList.remove("point"))}let N={sound:["sound","Sound"],motion:["motion","Motion"],gauge:["gauge","Full effects"]};function V(){document.body.classList.toggle("reduced-motion",o.reduced),c&&(c.motion=!o.reduced);for(let E of document.querySelectorAll("[data-switch]")){let k={sound:o.sound,motion:!o.reduced,gauge:!o.low}[E.dataset.switch],[$,J]=N[E.dataset.switch];E.setAttribute("aria-pressed",k),E.innerHTML=`${Wn($)}<span>${J} <b>${k?"On":"Off"}</b></span>`}}document.querySelectorAll("[data-switch]").forEach(E=>E.onclick=()=>{let k=E.dataset.switch;k==="sound"?(o.sound=!o.sound,a.set(o.sound)):k==="motion"?o.reduced=!o.reduced:(o.low=!o.low,c.quality(o.low)),C(),V(),g=!0,a.play("tap")});let U=()=>o.stars.reduce((E,k)=>E+To(k),0),G=E=>!!(o.stars[E]&1),Y=()=>o.stars.every(E=>E&1),re=E=>E===0||G(E-1)||G(E),q=E=>Ct[(E/_n-1)%Ct.length].boss;function ce(){let E=Eo(o.stars),k=zt[E],$=(Math.floor(o.best/_n)+1)*_n;i("star-total").textContent=U(),i("next-number").textContent=`Mission ${E+1}`,i("next-name").textContent=k.name,i("rush-line").textContent=o.best?`Your best: wave ${o.best}`:"How many waves?",i("rush-boss").src=t(q($)),i("rush-best").textContent=o.best,i("places").innerHTML=Ct.map((J,ne)=>`<section class="place" style="--c:${J.accent};--art:url(../assets/foam/place-${J.id}.webp?v=1)"><h3 class="inked">${J.name}</h3><div class="stops">${[0,1,2].map(te=>{let pe=ne*3+te,P=zt[pe],ee=re(pe),le=P.goal==="boss";return`<button class="stop ${le?"boss":""} ${pe===E&&!Y()?"next":""}" data-mission="${pe}" ${ee?"":"disabled"} aria-label="Mission ${pe+1}, ${P.name}${ee?`, ${To(o.stars[pe])} of 3 stars`:", locked"}"><span class="stop-art">${le?`<img src="${t(P.boss)}" alt="">`:`<b class="inked">${pe+1}</b>`}${ee?"":Wn("lock")}</span><span class="stop-name">${P.name}</span>${Ef(To(o.stars[pe]))}</button>`}).join("")}</div></section>`).join(""),document.querySelectorAll(".stop").forEach(J=>J.onclick=()=>He({mission:+J.dataset.mission})),i("boss-ladder").innerHTML=[5,10,15].map(J=>{let ne=q(J),te=o.best>J;return`<span role="listitem" class="rung ${te?"won":""} ${J===$?"next":""}"><i><img src="${t(ne)}" alt=""></i><b>${Gt[ne].name}</b><small>${te?"Beaten!":`Wave ${J}`}</small></span>`}).join(""),ue()}function ue(){let E=qn(p),k=Yi(E,o.stars);i("hero-faces").innerHTML=br.map(J=>{let ne=Yi(J,o.stars);return`<button class="hero-face" data-hero="${J.id}" aria-pressed="${J.id===p}" aria-label="${J.name}${ne?J.id===o.hero?", playing":"":", locked"}" style="--c:${J.color}"><img src="${e(J.id)}" alt="" class="${ne?"":"off"}">${ne?J.id===o.hero?Wn("check"):"":Wn("lock")}</button>`}).join(""),document.querySelectorAll(".hero-face").forEach(J=>J.onclick=()=>{p=J.dataset.hero;let ne=qn(p);Yi(ne,o.stars)&&o.hero!==ne.id&&(o.hero=ne.id,C()),a.play("shot",{hero:ne.id}),ce(),_e(),J.isConnected||document.querySelector(`[data-hero="${p}"]`).focus({preventScroll:!0})}),i("hero-name").textContent=E.name,i("hero-role").textContent=E.role,i("hero-blaster").textContent=E.blaster,i("hero-rule").textContent=E.rule,i("hero-special").textContent=E.special,i("hero-special-rule").textContent=E.specialRule,i("hero-bars").style.setProperty("--c",E.color),i("hero-bars").innerHTML=E.bars.map((J,ne)=>`<span>${$h[ne]}<i style="--n:${J}" role="img" aria-label="${J} of 5"></i></span>`).join("");let $=i("hero-go");$.className=`g-btn ${k?"":"navy"}`,$.innerHTML=k?"<b>Play</b>":`${Wn("lock")}<b>Win mission ${E.needs.mission+1}</b>`,$.onclick=()=>{a.play("tap"),ke(k?"play":"missions")}}function _e(){let E=Eo(o.stars);c.sideways=l==="heroes"?.22:0,B(),c.show(l==="heroes"?p:o.hero,{place:zt[E].place}),g=!0}function ke(E){l=E,document.body.dataset.tab=E;for(let k of["play","missions","rush","heroes"])i(k+"-view").hidden=k!==E;E==="heroes"&&(p=o.hero,ue()),document.querySelectorAll(".dock-tab[data-tab]").forEach(k=>k.dataset.tab===E?k.setAttribute("aria-current","page"):k.removeAttribute("aria-current")),E==="missions"&&document.querySelector(".stop.next")?.closest(".place").scrollIntoView({block:"nearest"}),_e()}document.querySelectorAll(".dock-tab[data-tab]").forEach(E=>E.onclick=()=>{a.play("tap"),ke(E.dataset.tab)}),i("rush-card").onclick=()=>{a.play("tap"),ke("rush")},i("settings-button").onclick=()=>i("settings-dialog").showModal();function nt(E="missions"){_++,u=!1,h=null,Ie.clear();for(let k of["pause-dialog","result-dialog","parts-dialog"])i(k).open&&i(k).close();i("menu").hidden=!1,i("play-screen").hidden=!0,document.body.classList.remove("in-game"),ce(),ke(E)}let $e=()=>document.body.classList.contains("touch");function He({mission:E=null,seed:k=Math.random()*2**31|0}){if(E!==null&&!(zt[E]&&re(E)))return;_++;for(let J of["pause-dialog","result-dialog","parts-dialog"])i(J).open&&i(J).close();h=new Co(E===null?{mode:"rush",hero:o.hero,seed:k}:{mission:E,hero:o.hero,seed:k}),u=!1,y=!1,f=0,Ie.clear(),L(),i("toast").hidden=!0,i("menu").hidden=!0,i("play-screen").hidden=!1,document.body.classList.add("in-game"),i("play-screen").style.setProperty("--hero",h.def.color),B(),c.open(h),h.events.length=0;let $=zt[E??0];v=E===0&&!G(0)?0:null,h.met=new Set(E===null?Object.keys(Gt):ie(E)),i("third-box").hidden=!1,i("third-icon").setAttribute("href",`assets/ui/icons.svg#${E===null?"trophy":$.fast?"clock":"key"}`),i("third-of").textContent=E===null?"":`/${$.fast||$.keys}`,i("third-box").setAttribute("aria-label",E===null?"Toys popped":Kl($)),et(),Ee(),a.play("tap"),i("game").focus({preventScroll:!0}),d=0,E!==null?(M($.name,1.6),v===null&&w($.say,{secs:5,toy:$.boss})):M("Endless Rush",1.4)}let K=E=>{let k=zt[E];return k.boss?[]:[...new Set((k.waves||[k.mix]).flatMap($=>Object.keys($)))]},ie=E=>{let k=[...Array(E).keys()].flatMap(K);return Object.keys(Gt).filter($=>G(E)||!K(E).includes($)||k.includes($)||E===0&&$==="scuttle")},xe=[{say:()=>$e()?"Drag on the left to run":"W A S D to run",point:"stick",done:E=>Math.hypot(E.hero.x-E.map.start[0],E.hero.z-E.map.start[1])>2.4,hold:!0},{say:()=>$e()?"Hold to blast!":"Hold the mouse button to blast!",point:"fire-button",when:E=>E.toys.some(k=>k.mode!=="drop"),done:E=>E.stats.pops>0},{say:()=>"Dart in the back hits the gold key. That counts double!",when:E=>E.toys.some(k=>k.mode!=="drop"),done:E=>E.stats.keys>0},{say:()=>$e()?"Claws up? Roll away!":"Claws up? Roll away with Space!",point:"roll-button",when:E=>E.toys.some(k=>k.mode==="warn"),done:E=>E.hero.roll>0},{say:()=>`${h.def.special} is ready!${$e()?"":" Press E"}`,point:"special-button",when:E=>E.hero.power>=100,done:E=>E.hero.act>0}];function Ce(){if(v===null||v>=xe.length)return;let E=xe[v];if(E.hold&&!h.wave&&(h.rest=Math.max(h.rest,.5)),E.shown)E.done(h)&&(E.shown=!1,v++,L());else{if(E.when&&!E.when(h))return;E.shown=!0,w(E.say(),{secs:1e9,point:E.point})}}function ge(E){!T()||E&&(u||h.state!=="play")||(u=E,Ie.clear(),u?(a.tune(h.place,!1),i("pause-note").textContent=h.mode==="rush"?`Endless Rush \xB7 wave ${Math.max(1,h.wave)}`:`Mission ${h.mission+1} \xB7 ${zt[h.mission].name}`,i("pause-dialog").open||i("pause-dialog").showModal()):(i("pause-dialog").open&&i("pause-dialog").close(),d=0,f=0,i("game").focus({preventScroll:!0})),g=!0)}let Ie=new Zl(i("play-screen"),{live:A,pause:()=>ge(!u),at:()=>h&&c.project(h.hero.x,.8,h.hero.z),start:()=>a.start()}),mt=()=>He(h.mode==="rush"?{}:{mission:h.mission});i("play-button").onclick=()=>He({mission:Eo(o.stars)}),i("rush-start").onclick=()=>He({}),i("pause-button").onclick=()=>ge(!0),i("resume-button").onclick=()=>ge(!1),i("restart-button").onclick=mt,i("again-button").onclick=mt;let I=()=>nt(h.mode==="rush"?"rush":"missions");i("leave-button").onclick=I,i("result-leave").onclick=I,i("pause-dialog").addEventListener("cancel",E=>{E.preventDefault(),ge(!1)}),i("result-dialog").addEventListener("cancel",E=>{E.preventDefault(),I()}),i("parts-dialog").addEventListener("cancel",E=>E.preventDefault()),addEventListener("blur",()=>ge(!0)),document.addEventListener("visibilitychange",()=>{document.hidden&&ge(!0)});function et(){let E=h.hero,k=h.maxHearts;i("hearts").innerHTML=Array.from({length:k},($,J)=>Wn("heart",J<E.hp?"":"off")).join(""),i("hearts").setAttribute("aria-label",`${E.hp} of ${k} hearts`),i("hearts").classList.toggle("low",E.hp<=2)}let Pe=(E,k)=>{E.textContent!==k&&(E.textContent=k)};function Ee(){let E=h,k=E.hero,$=zt[E.mission],J=E.size?1-E.alive()/E.size:0,ne=E.magMax,te="",pe=0;if(E.mode==="rush"){let de=E.boss&&E.boss.hp>0&&E.toys.includes(E.boss)?E.boss:null;te=de?de.k.name:`Wave ${Math.max(1,E.wave)}`,pe=de?de.hp/de.k.hp:J,document.body.dataset.goal=de?"boss":"clear"}else if(E.goal==="boss")te=Gt[$.boss].name,pe=E.boss?Math.max(0,E.boss.hp)/E.boss.k.hp:1,document.body.dataset.goal="boss";else if(E.goal==="pads")te=`Pad ${Math.min(3,E.pad+1)} of 3`,pe=(E.pad+E.charge)/3,document.body.dataset.goal="pads";else{let de=$.waves.length;te=`Wave ${Math.max(1,E.wave)} of ${de}`,pe=(Math.max(0,E.wave-1)+J)/de,document.body.dataset.goal="clear"}Pe(i("goal-text"),te),i("goal-fill").style.transform=`scaleX(${Math.max(0,Math.min(1,pe))})`,Pe(i("third-count"),String(E.mode==="rush"?E.stats.pops:$.fast?Math.floor(E.time):E.stats.keys)),i("third-box").classList.toggle("won",E.mode!=="rush"&&($.fast?E.time<=$.fast:E.stats.keys>=$.keys));let P=k.reload>0;Pe(i("ammo"),P?"Reload":String(k.mag)),i("fire-button").classList.toggle("loading",P),i("ammo-ring").style.setProperty("--n",P?1-k.reload/E.def.reload:k.mag/ne);let ee=k.power>=100,le=k.act>0;i("special-fill").style.transform=`scaleY(${le?k.act/k.span:k.power/100})`,i("special-button").classList.toggle("ready",ee||le),Pe(i("special-label"),le?"Go!":ee?"Ready!":`${Math.floor(k.power)}%`),i("special-button").setAttribute("aria-label",`${E.def.special}, ${ee?"ready":Math.floor(k.power)+" percent"}`),i("roll-button").classList.toggle("resting",k.rest>0)}let ve=Array.from({length:8},()=>{let E=document.createElement("i");return E.hidden=!0,i("edges").append(E),E});function lt(){let E=innerWidth,k=innerHeight,[$,J]=[c.inset[0]+8,Math.max(18,c.inset[1]*.4)],ne=[];if(A())for(let te of h.toys){if(te.type==="horse")continue;let[pe,P]=c.project(te.x,.6,te.z);pe>-6&&pe<E+6&&P>c.inset[0]*.6&&P<k+6||ne.push([Math.max(20,Math.min(E-20,pe)),Math.max($,Math.min(k-J,P)),Math.atan2(P-k/2,pe-E/2),te.k.boss||te.mode==="warn"])}ve.forEach((te,pe)=>{let P=ne[pe];te.hidden=!P,P&&(te.style.transform=`translate(${P[0]}px,${P[1]}px) rotate(${P[2]}rad)`,te.classList.toggle("hot",!!P[3]))})}function we(E){switch(a.play(E.kind,E.kind==="shot"?{...E,hero:h.def.id}:E),E.kind){case"ouch":case"healed":et();break;case"land":Ve(E.id);break;case"wave":h.mode==="rush"?(E.wave%_n&&M(`Wave ${E.wave}`),E.wave===6&&w("The toys are wound tighter now. They get faster every wave!",{secs:5})):E.of>1&&E.wave>1&&M(E.wave===E.of?"Last wave!":`Wave ${E.wave}`);break;case"boss":if(h.mode!=="rush")break;M(Gt[E.type].name,1.6),h.wave<=15&&w(Gt[E.type].tip,{secs:6,toy:E.type});break;case"open":y||(y=!0,w("He ran down! Blast away!".replace("He",h.boss?.type==="merry"?"She":"He"),{secs:3,toy:h.boss?.type}));break;case"pop":E.streak>=5&&E.streak%5===0&&M(`${E.streak} in a row!`,.9);break;case"powered":E.n<3&&M("Power on!");break;case"pick-part":Tt(E.offers);break;case"part":et();break;case"room":h.mode==="rush"&&h.wave>1&&h.wave%_n===1&&w(`Welcome to ${Ct[E.place].name}!`,{secs:3});break;case"won":b(!0);break;case"down":et(),b(!1);break}}function Ve(E){let k=h.toys.find($=>$.id===E);!k||k.k.boss||h.met.has(k.type)||(h.met.add(k.type),w(Gt[k.type].tip,{secs:5,toy:k.type}))}function Tt(E){let k=performance.now();L(),Ie.clear(),Ee(),i("parts-note").textContent=`Wave ${h.wave} done`,i("parts-list").innerHTML=E.map((J,ne)=>{let te=_r.find(P=>P.id===J),pe=h.has(J);return`<button class="part" data-part="${J}">${Wn(te.icon)}<b>${te.name}</b><small>${te.text}</small><span class="pips" role="img" aria-label="Level ${pe+1} of ${vr}">${Array.from({length:vr},(P,ee)=>`<i class="${ee<pe?"on":ee===pe?"new":""}"></i>`).join("")}</span>${$e()?"":`<kbd>${ne+1}</kbd>`}</button>`}).join("");let $=J=>{performance.now()-k<450||!h.choose(J)||(i("parts-dialog").close(),d=0,i("game").focus({preventScroll:!0}))};document.querySelectorAll(".part").forEach(J=>J.onclick=()=>$(J.dataset.part)),i("parts-dialog").onkeydown=J=>{let ne="123".indexOf(J.key);J.key&&ne>=0&&E[ne]&&$(E[ne])},i("parts-dialog").showModal(),D("Pick a part: "+E.map(J=>_r.find(ne=>ne.id===J).name).join(", "))}let xt={rush:E=>`Wave ${E}`},R=()=>{let E=h.hurtBy;return E==="hand"?"The clock hand got you. Roll through it!":Gt[E]?.tip?`${Gt[E].name} got you. ${Gt[E].boss?Gt[E].tip:Gt[E].tip.replace(/^[^.!]*\. /,"")}`:"So close! Try again."};function b(E){let k=h,$=_,J=zt[k.mission],ne=k.mode==="rush",te=[...o.stars],pe=ne&&k.wave>o.best;L(),Ie.clear(),Ee(),i("toast").hidden=!0;let P=E?Jh(k.mission,{...k.stats,time:k.time}):0;E&&(o.stars[k.mission]|=P),pe&&(o.best=k.wave),(E||pe)&&C();let ee=br.find(Q=>Q.needs&&!Yi(Q,te)&&Yi(Q,o.stars)),le=i("result-dialog");le.dataset.kind=E?"won":ne?"rush":"down",i("result-title").textContent=ne?xt.rush(k.wave):E?k.mission===8?"Factory saved!":P===7?"Perfect!":"All calm!":"So close!",i("result-title").className=i("result-title").textContent.length>10?"long":"",i("result-note").textContent=ne?pe?"New best!":`Your best: wave ${o.best}`:`Mission ${k.mission+1} \xB7 ${J.name}`,i("result-stars").innerHTML=ne||!E?"":[["Done",1],[`Hit ${Ql} times or less`,2],[Kl(J),4]].map(([Q,ye],Fe)=>`<div class="${P&ye?"earned":te[k.mission]&ye?"kept":""}" style="--i:${Fe}"><img src="assets/ui/star.webp" alt=""><span>${Q}</span></div>`).join("");let de=k.stats;i("result-copy").textContent=E?`${de.pops} toys \xB7 ${de.keys} key pop${de.keys===1?"":"s"} \xB7 ${Math.round(k.time)} seconds`:ne?`${de.pops} toy${de.pops===1?"":"s"} popped. ${R()}`:R(),i("result-hero").hidden=!ee,ee&&(i("result-hero").innerHTML=`<img src="${e(ee.id)}" alt=""><span><b>${ee.name} joins you!</b><small>${ee.blaster}</small></span><button class="g-btn navy" id="try-hero">Try ${ee.name}</button>`,i("try-hero").onclick=()=>{o.hero=ee.id,C(),He({mission:Math.min(8,k.mission+1)})});let oe=i("next-button");if(E){let Q=k.mission===8;oe.innerHTML=Q?"<b>Endless Rush!</b>":`<b>Next mission</b>${Wn("next")}`,oe.onclick=()=>He(Q?{}:{mission:k.mission+1})}else oe.innerHTML=`${Wn("retry")}<b>Try again</b>`,oe.onclick=mt;i("again-button").hidden=!E,i("result-leave").lastChild.textContent=ne?"Leave":"Missions",D(`${i("result-title").textContent} ${i("result-note").textContent} ${i("result-copy").textContent}`),setTimeout(()=>{_!==$||!T()||(i("result-dialog").showModal(),a.tune(k.place,!1),E?[1,2,4].forEach((Q,ye)=>{P&Q&&setTimeout(()=>{_===$&&a.play("star",{i:ye})},250+ye*220)}):pe&&a.play("best"))},o.reduced?300:E?1700:1100)}function B(){let E=innerWidth>innerHeight;if(!T()){c.inset=E?[54,84]:l==="heroes"?[70,innerHeight*.56]:[Math.min(190,innerHeight*.21),innerHeight*.34];return}let k=i("play-screen").querySelector(".hud").getBoundingClientRect();c.inset=E?[$e()?0:60,0]:[k.bottom,$e()?Math.min(190,innerHeight*.22):90];let $=te=>te.getBoundingClientRect(),J=$(i("play-screen").querySelector(".pads")),ne=$(i("stick"));c.cover=$e()?[[ne.right+20,innerHeight-ne.top+20],[innerWidth-J.left+20,innerHeight-J.top+20]]:[[0,0],[0,0]]}function j(E){requestAnimationFrame(j);let k=d?Math.min(.25,(E-d)/1e3):0;if(d=E,document.hidden)return;if(!T()){((l==="play"||l==="heroes")&&(!o.reduced||g)||g)&&(c.draw(1,o.reduced?0:k),g=!1);return}if(u){g&&(c.draw(1,0),g=!1);return}Ie.read(h.input),f+=Math.min(k,.1)*c.pace;let $=0;for(h.state==="pick"&&(f=0);f>=Ji&&$<8;)h.step(),f-=Ji,$++,$===1&&Ie.taken();$===8&&(f=0),$&&v!==null&&A()&&Ce(),x>0&&(x-=k)<=0&&(i("toast").hidden=!0),m>0&&(m-=k)<=0&&L();let J=h;if(J.events.length){let ne=J.events.splice(0);c.tell(ne);for(let te of ne)h===J&&we(te)}h===J&&(Ee(),c.govern(k),c.draw(Math.min(1,f/Ji),k),lt(),a.tune(J.place,J.state==="play",J.boss&&J.boss.hp>0&&J.toys.includes(J.boss)||J.toys.length>9?1:0))}function se(){let E=i("game"),k=E.cloneNode();return E.replaceWith(k),document.body.dataset.picture="flat",new ql(k,{motion:!o.reduced})}function Z(){if(new URLSearchParams(location.search).get("renderer")==="2d")return se();try{let E=new Xl(i("game"),{motion:!o.reduced}),k=0;return i("game").addEventListener("webglcontextlost",$=>{$.preventDefault(),ge(!0),k=setTimeout(()=>{c=se(),V(),Te()},4e3)}),i("game").addEventListener("webglcontextrestored",()=>{clearTimeout(k),g=!0}),E}catch{return se()}}let Te=()=>{T()?(B(),c.open(h)):_e(),g=!0};document.body.classList.toggle("touch",matchMedia("(any-pointer: coarse)").matches),addEventListener("pointerdown",E=>{E.pointerType==="touch"&&document.body.classList.add("touch")},{capture:!0,passive:!0}),c=Z(),o.low&&c.quality(!0),a.set(o.sound),V(),ce(),ke("play");let he=0,Me=()=>{cancelAnimationFrame(he),he=requestAnimationFrame(()=>{c.resize(),B(),g=!0})};addEventListener("resize",Me),new ResizeObserver(Me).observe(i("stage")),n.user&&(i("save-note").textContent=`Your stars save with ${n.user.name}.`),r&&!n.storageOK&&C(),i("play-button").disabled=!1,requestAnimationFrame(E=>{j(E);let k=i("splash");k.classList.add("gone"),setTimeout(()=>k.remove(),500)})}cx().catch(i=>{console.error(i);let e=document.querySelector("#splash p");e&&(e.textContent="The toys did not start. Please reload this page.")});
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
