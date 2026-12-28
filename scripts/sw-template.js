// Offline play. Each version is a complete copy of the site. A new one takes over as soon as all of
// it is saved, so the next page opened is new; pages already open reload themselves when nobody is
// playing (src/shared/update.js). Waiting for every tab to close left players on old versions for weeks.
const CACHE=`pattern-${VERSION}`;
const url=path=>new URL(path,self.registration.scope).href;

self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>
 cache.addAll(FILES.map(file=>new Request(url(file),{cache:'reload'})))).then(()=>self.skipWaiting())));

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
