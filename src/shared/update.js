// A new version downloads in the background (sw.js) and takes over as soon as it is complete. The page
// on screen still runs the old code then, so it reloads itself: once, at a quiet moment, and never in a
// battle, a climb, an open dialog or the middle of a tap. A page says when it is idle with `patternAtRest`.
const CHECK=10*60e3,AGAIN=30e3,QUIET=1500;
export function keepUpdated(){
 const worker=navigator.serviceWorker;let known=!!worker.controller,touched=0,checked=Date.now(),watch=0;
 for(const type of ['pointerdown','keydown'])addEventListener(type,()=>{touched=Date.now();},{capture:true,passive:true});
 const resting=()=>!document.querySelector('dialog[open]')&&(window.patternAtRest?window.patternAtRest():document.hidden||scrollY<40)&&(document.hidden||Date.now()-touched>QUIET);
 // A reload that goes nowhere uncovers the page again, and is tried again later.
 let tries=0,next=0;
 const reload=()=>{
  if(Date.now()<next||!resting())return;
  const wait=10e3*2**tries++,note=document.createElement('div');next=Date.now()+wait;note.id='new-version';note.setAttribute('role','status');note.textContent='New version!';
  note.style.cssText='position:fixed;inset:0;z-index:999;display:grid;place-items:center;background:#040d2e;color:#ffd34d;font:italic 800 34px var(--font-display);text-transform:uppercase';
  document.body.append(note);setTimeout(()=>location.reload(),document.hidden?0:700);setTimeout(()=>note.remove(),wait-1e3);
 };
 // The first copy ever saved also takes over; that one is no update.
 worker.addEventListener('controllerchange',()=>{if(known&&!watch)watch=setInterval(reload,500);known=true;});
 // Two players on two devices need the same version, at once (friend-ui.js). The first call says whether a newer one
 // than this page is out; after the second, a reload gets it straight from the network instead of the saved copy.
 window.patternOutdated=async()=>{
  if(watch)return true;const saved=worker.controller&&await worker.getRegistration();if(!saved)return false;
  await saved.update();return !!(watch||saved.installing||saved.waiting);
 };
 window.patternRenew=async()=>{if(!watch)await (await worker.getRegistration())?.unregister();};
 // A home-screen app is woken rather than opened again, and may be left open: ask for news then too.
 const ask=()=>{checked=Date.now();worker.getRegistration().then(r=>r?.update()).catch(()=>{});};
 const look=()=>{if(!document.hidden&&Date.now()-checked>=CHECK)ask();};
 document.addEventListener('visibilitychange',look);setInterval(look,60e3);
 // A download that broke off goes on where it stopped, without waiting for the next visit.
 worker.ready.then(saved=>{
  const follow=()=>{const coming=saved.installing;coming?.addEventListener('statechange',()=>{if(coming.state==='redundant'&&!watch)setTimeout(ask,AGAIN);});};
  saved.addEventListener('updatefound',follow);follow();
 });
}
