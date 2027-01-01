// Offline play. Each version is a complete copy of the site. A new one takes over as soon as all of
// it is saved, so the next page opened is new; pages already open reload themselves when nobody is
// playing (src/shared/update.js). Waiting for every tab to close left players on old versions for weeks.
const CACHE=`pattern-${VERSION}`;
const url=path=>new URL(path,self.registration.scope).href;

// A phone that sleeps or loses its signal half-way must not start again from nothing, or it may never finish. So files
// that did not change come from the copy it has, every download gets a few tries, and a try that still fails leaves
// what it saved for the next one. Pages have no print, as one host changes a line in them: they are always downloaded.
const WAITS=[1e3,2e3,4e3,8e3];
async function printOf(response){
 const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer()));
 return [...sum.slice(0,6)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}
async function save(file,print,cache,older){
 const at=url(file);if(await cache.match(at))return;
 if(print)for(const copy of older){const saved=await copy.match(at);if(saved&&await printOf(saved.clone())===print)return cache.put(at,saved);}
 for(let tries=0;;tries++)try{
  const fresh=await fetch(new Request(at,{cache:'reload'}));if(!fresh.ok)throw new Error(`${fresh.status} ${file}`);
  return await cache.put(at,fresh);
 }catch(error){if(tries===WAITS.length)throw error;await new Promise(done=>setTimeout(done,WAITS[tries]));}
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE),names=(await caches.keys()).filter(key=>key.startsWith('pattern-')&&key!==CACHE);
 const older=await Promise.all(names.map(name=>caches.open(name))),left=Object.entries(FILES);
 await Promise.all(Array.from({length:6},async()=>{while(left.length)await save(...left.shift(),cache,older);}));
 await self.skipWaiting();
})()));

self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('pattern-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));

self.addEventListener('fetch',event=>{
 const request=event.request,target=new URL(request.url);
 // Accounts always go to the network; the game already copes when that fails.
 if(request.method!=='GET'||!request.url.startsWith(url('./'))||request.url.startsWith(url('api/')))return;
 target.search=target.hash='';
 if(target.href===url('./'))target.href=url('index.html');
 event.respondWith((async()=>{
  const saved=await (await caches.open(CACHE)).match(target.href);
  if(!saved)return fetch(request);
  const range=/^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range')||'');
  if(!range)return saved;
  // Safari asks for videos in pieces and will not play a whole-file answer.
  const body=await saved.blob(),start=Number(range[1]),end=Math.min(range[2]?Number(range[2]):body.size-1,body.size-1);
  return new Response(body.slice(start,end+1),{status:206,headers:{
   'Content-Type':saved.headers.get('Content-Type')||'video/mp4',
   'Content-Range':`bytes ${start}-${end}/${body.size}`,'Content-Length':String(end-start+1)}});
 })());
});
