// The picture guide. The page is complete without this file: it only turns the posters
// into clips that play while they are on screen, and draws the icons.
import {ICONS,LessonClip,lesson,setClipLimit} from './lessons.js';

const shape=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const EXTRA={
 attack:ICONS.dash,defense:ICONS.guard,shield:ICONS.guard,comet:ICONS.dash,
 stamina:shape('<path d="M12 2a10 10 0 1 1-9.800 12h3.100A7 7 0 1 0 7 7.100L9.500 9.500H2V2l2.900 2.900A10 10 0 0 1 12 2zm-1.200 5h2.400v4.300l3 1.800-1.200 2-4.200-2.500z"/>'),
 balance:shape('<path d="M12 1 23 12 12 23 1 12zm0 4.200V18.800L18.800 12z"/>'),
 nimbus:shape('<path d="M7 19a5 5 0 0 1-.6-10A6 6 0 0 1 18 9.700 4.700 4.700 0 0 1 17.500 19z"/>'),
 volt:shape('<path d="M14 0 3 14h7l-2 10L20 9h-7z"/>'),
};
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=ICONS[el.dataset.icon]||EXTRA[el.dataset.icon]||'';

// Players who chose reduced motion or performance mode in Beybattle get three still pictures.
let still=false;
const clips=new Map(),seen=new Map();
function play(){
 const most=innerWidth<700?1:2;setClipLimit(most);
 // The clips closest to the middle of the screen play. The others go back to their poster.
 const middle=innerHeight/2,near=[...clips].filter(([el])=>(seen.get(el)||0)>.55).sort(([a],[b])=>{const far=el=>{const r=el.getBoundingClientRect();return Math.abs(r.top+r.height/2-middle);};return far(a)-far(b);});
 near.forEach(([el,clip],i)=>{if(i<most){if(clip.state==='poster'||clip.state==='steps')clip.auto();}else if(!clip.held)clip.stop();});
 for(const [el,clip] of clips)if((seen.get(el)||0)<.2)clip.stop();
}
const watch=new IntersectionObserver(entries=>{for(const e of entries)seen.set(e.target,e.intersectionRatio);play();},{threshold:[0,.2,.55,.8,1]});
Promise.race([window.patternAccountsReady,new Promise(done=>setTimeout(done,1500))]).catch(()=>{}).then(()=>{
 const saved=window.patternAccounts?.read('beybattleLeague',{})||{};still=saved.motion===false||saved.low===true;
 for(const el of document.querySelectorAll('[data-lesson]')){const clip=new LessonClip(el,{still:()=>still});clip.show(lesson(el.dataset.lesson));clips.set(el,clip);watch.observe(el);}
 document.documentElement.dataset.guide='ready';
});
addEventListener('resize',play);
