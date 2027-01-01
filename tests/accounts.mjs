import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {accountFixture} from './account-fixture.mjs';
import {requestURL} from '../server/request.js';
import {createIce} from '../server/ice.js';
import {createApp} from '../server/app.js';

const base='http://localhost:8000',fixture=await accountFixture(base);
assert.equal(requestURL({url:'/api/trainer?__trainer_route=auth%2Fget-session&disableCookieCache=true'},base).href,base+'/api/auth/get-session?disableCookieCache=true');
assert.equal(requestURL({url:'/api/trainer',query:{__trainer_route:'auth/sign-up/email'}},base).pathname,'/api/auth/sign-up/email');
assert.equal(requestURL({url:'/api/auth/get-session'},base).pathname,'/api/auth/get-session');
function player(){let cookie='',id;return {handle:fixture.handle,get id(){return id;},async request(path,body,method=body?'POST':'GET',extra={}){
 const [route,query]=path.split('?'),url=requestURL({url:'/api/trainer?__trainer_route='+encodeURIComponent(route)+(query?'&'+query:'')},base);
 const response=await this.handle(new Request(url,{method,headers:{origin:base,'content-type':'application/json',cookie,...(id?{'x-trainer-id':id}:{}),...extra},...(body?{body:JSON.stringify(body)}:{})}));
 for(const value of response.headers.getSetCookie()){const part=value.split(';')[0];const name=part.split('=')[0];cookie=cookie.split('; ').filter(c=>!c.startsWith(name+'=')).concat(part).filter(Boolean).join('; ');}
 const data=await response.json();if(data.user)id=data.user.id;return {status:response.status,data,cookies:response.headers.getSetCookie()};
 }};}
try{
 const nephew=player(),uncle=player(),anonymous=player();
 assert.deepEqual((await anonymous.request('trainer/bootstrap')).data,{user:null,saves:{}});
 assert.equal((await anonymous.request('trainer/progress')).status,401);
 for(const [client,username,name] of [[nephew,'nephew','Nephew'],[uncle,'uncle','Uncle']]){
  const created=await client.request('auth/sign-up/email',{username,name,password:'spinning-tops-123'});assert.equal(created.status,200,JSON.stringify(created));
 }
 assert.notEqual(nephew.id,uncle.id);
 const duplicate=await anonymous.request('auth/sign-up/email',{username:'NEPHEW',name:'Copy',password:'spinning-tops-123'});assert.notEqual(duplicate.status,200);
 // A new game goes live before anyone runs the migration: the first save finds the old list of games and makes it longer.
 await fixture.database.query("ALTER TABLE trainer_progress DROP CONSTRAINT trainer_progress_slot_check; ALTER TABLE trainer_progress ADD CONSTRAINT trainer_progress_slot_check CHECK (slot IN ('beybattleLeague','patternTrainerJourney','climberSkybound'))");
 const firstFoam=await nephew.request('trainer/progress',{slot:'foamRush',revision:0,data:{version:1,stars:[7,1],hero:'zip',best:9}},'PUT');assert.equal(firstFoam.status,200,JSON.stringify(firstFoam));
 const foamSave=(await nephew.request('trainer/progress')).data.saves.foamRush.data;assert.deepEqual(foamSave.stars,[7,1,0,0,0,0,0,0,0]);assert.equal(foamSave.best,9);assert.equal(foamSave.hero,'zip');
 assert((await fixture.database.query("SELECT pg_get_constraintdef(oid) AS text FROM pg_constraint WHERE conname='trainer_progress_slot_check'")).rows[0].text.includes('foamRush'),'the list of games stays, and stays closed');
 await fixture.database.query("DELETE FROM trainer_progress WHERE slot='foamRush'");   // the steps below go back to a list without it
 // If that check cannot run, the other games still save.
 const unlucky=createApp({database:{query:(text,...rest)=>/pg_constraint/.test(text)?Promise.reject(Object.assign(new Error('no'),{code:'42501'})):fixture.database.query(text,...rest)},auth:fixture.auth,recovery:null,baseURL:base});
 uncle.handle=unlucky;const unluckySave=await uncle.request('trainer/progress',{slot:'climberSkybound',revision:0,data:{medals:[1]}},'PUT');uncle.handle=fixture.handle;
 assert.equal(unluckySave.status,200,JSON.stringify(unluckySave));await fixture.database.query('DELETE FROM trainer_progress WHERE user_id=$1',[uncle.id]);
 const save={slot:'beybattleLeague',revision:0,data:{wins:4,trophies:1,league:{medals:[3,2]}}};
 assert.equal((await nephew.request('trainer/progress',save,'PUT')).status,200);
 const bootstrap=await nephew.request('trainer/bootstrap',null,'GET',{'x-trainer-id':uncle.id});
 assert.equal(bootstrap.status,200);
 assert.equal(bootstrap.data.user.id,nephew.id,'Bootstrap uses the session, not a supplied trainer ID');
 assert.equal(bootstrap.data.saves.beybattleLeague.data.wins,4);
 assert.deepEqual((await uncle.request('trainer/progress')).data.saves,{});
 const wrongOwner=await uncle.request('trainer/progress',{...save,userId:nephew.id},'PUT',{'x-trainer-id':nephew.id});assert.equal(wrongOwner.status,409);
 const stale=await nephew.request('trainer/progress',{...save,data:{wins:0}},'PUT');assert.equal(stale.status,409);assert.equal(stale.data.current.data.wins,4);
 const write=await nephew.request('trainer/progress',{...save,revision:1,data:{wins:5}},'PUT');assert.equal(write.data.revision,2);
 const story={version:1,name:'Nephew',starter:0,completed:2,choices:{},scene:null};
 assert.equal((await nephew.request('trainer/progress',{slot:'patternTrainerJourney',revision:0,data:story},'PUT')).status,200);
 assert.equal((await uncle.request('trainer/progress')).data.saves.patternTrainerJourney,undefined);
 // Reproduce the deployed two-slot constraint before upgrading an existing database.
 await fixture.database.query("ALTER TABLE trainer_progress DROP CONSTRAINT trainer_progress_slot_check; ALTER TABLE trainer_progress ADD CONSTRAINT trainer_progress_slot_check CHECK (slot IN ('beybattleLeague','patternTrainerJourney'))");
 await fixture.database.query(await readFile(new URL('../server/schema.sql',import.meta.url),'utf8'));
 const sky={version:1,medals:[7,1],blade:'nimbus',sound:true,reduced:false};
 assert.equal((await nephew.request('trainer/progress',{slot:'climberSkybound',revision:0,data:sky},'PUT')).status,200);
 const skySave=(await nephew.request('trainer/progress')).data.saves.climberSkybound;
 assert.deepEqual(skySave.data.medals,[7,1,0,0,0,0,0,0,0,0]);
 assert.equal((await uncle.request('trainer/progress')).data.saves.climberSkybound,undefined);
 assert.equal((await nephew.request('trainer/progress',{slot:'climberSkybound',revision:0,data:{medals:[]}},'PUT')).status,409);
 // Re-running the schema migration adds the slot without resetting old saves.
 await fixture.database.query(await readFile(new URL('../server/schema.sql',import.meta.url),'utf8'));
 assert.equal((await nephew.request('trainer/progress')).data.saves.beybattleLeague.data.wins,5);
 assert.equal((await nephew.request('trainer/progress')).data.saves.climberSkybound.data.blade,'nimbus');
 assert.equal((await nephew.request('trainer/progress',{slot:'__proto__',revision:0,data:{}},'PUT')).status,400);
 assert.equal((await nephew.request('trainer/progress',save,'PUT',{origin:'https://evil.example'})).status,403);
 const codeResult=await nephew.request('trainer/recovery-code',{password:'spinning-tops-123'});assert.equal(codeResult.status,200,JSON.stringify(codeResult));const code=codeResult.data.recoveryCode;
 assert.equal((await uncle.request('trainer/recovery-code',{password:'wrong-password'})).status,400);
 assert.equal((await anonymous.request('trainer/recover',{username:'nephew',code:'wrong',password:'new-password-123'})).status,400);
 const recovered=await anonymous.request('trainer/recover',{username:'nephew',code,password:'new-password-123'});assert.equal(recovered.status,200,JSON.stringify(recovered));assert.notEqual(recovered.data.recoveryCode,code);
 assert.equal((await nephew.request('trainer/progress')).status,401,'Recovery revokes old sessions');
 const revokedBootstrap=await nephew.request('trainer/bootstrap');
 assert.deepEqual(revokedBootstrap.data,{user:null,saves:{}},'Bootstrap cannot restore a revoked session');
 assert.ok(revokedBootstrap.cookies.some(cookie=>cookie.includes('session_token=')&&cookie.includes('Max-Age=0')),'Bootstrap clears a revoked session cookie');
 assert.equal((await anonymous.request('trainer/recover',{username:'nephew',code,password:'another-password'})).status,400,'Recovery codes are single use');
 assert.notEqual((await nephew.request('auth/sign-in/username',{username:'nephew',password:'spinning-tops-123'})).status,200);
 assert.equal((await nephew.request('auth/sign-in/username',{username:'NEPHEW',password:'new-password-123'})).status,200);
 assert.equal((await nephew.request('trainer/progress')).data.saves.beybattleLeague.data.wins,5);
 assert.equal((await nephew.request('auth/request-password-reset',{email:'anything@example.com'})).status,404);
 for(let i=0;i<4;i++)await anonymous.request('trainer/recover',{username:'nephew',code:'wrong',password:'another-password'});
 assert.equal((await anonymous.request('trainer/recover',{username:'nephew',code:'wrong',password:'another-password'})).status,429);
 const rows=await fixture.database.query('SELECT code_hash FROM trainer_recovery WHERE user_id=$1',[nephew.id]);assert.notEqual(rows.rows[0].code_hash,recovered.data.recoveryCode);
 assert.equal((await uncle.request('trainer/progress')).status,200,'Recovery leaves the other account signed in');
 // Rooms for playing a friend: no account, the code is the way in, the key belongs to whoever made the room.
 {
  const {database}=fixture,host=player(),guest=player(),sdp='v=0\r\no=- 1 1 IN IP4 127.0.0.1\r\n',id='abcdef0123456789',key=k=>({'x-room-key':k});
  assert.equal((await guest.request('room/BCDF')).status,404,'the first call makes its own table');
  const made=await host.request('room',{});assert.equal(made.status,200);assert.match(made.data.code,/^[BCDFGHJKLMNPQRTVWXYZ]{4}$/);assert(made.data.ice[0].urls.every(url=>url.startsWith('stun:')));
  const room='room/'+made.data.code,mine=key(made.data.key);
  const stored=(await database.query('SELECT * FROM friend_room')).rows[0];assert(!JSON.stringify(stored).includes(made.data.key),'only a hash of the key is kept');
  assert.equal((await guest.request('room/BCDFG')).status,404);assert.equal((await guest.request(room.toLowerCase())).status,404);
  assert.deepEqual((await host.request(room+'/offer',null,'GET',mine)).data,{},'nobody has knocked yet');
  const found=await guest.request(room);assert.equal(found.data.here,true);assert(!('key' in found.data));
  for(const bad of [{id,sdp:'hello'},{id:'x',sdp},{sdp},{id,sdp:'v=0'+'a'.repeat(13000)},{id:id+"';--",sdp}])assert.equal((await guest.request(room+'/offer',bad)).status,400);
  assert.equal((await guest.request(room+'/offer',{id,sdp})).status,200);
  assert.equal((await guest.request(room+'/offer',null,'GET')).status,404,'only the host reads what guests leave');
  assert.equal((await guest.request(room+'/answer',{id,sdp},'POST',key('wrong'))).status,404,'nobody else can answer for the host');
  for(const [path,init] of [['/offer',[null,'GET',key('wrong')]],['/answer?id=somebodyelse',[null,'GET']],['/answer',[{id,sdp},'POST',key('wrong')]]]){
   const real=await guest.request(room+path,...init),none=await guest.request((room==='room/BBBB'?'room/CCCC':'room/BBBB')+path,...init);assert.deepEqual([real.status,real.data],[none.status,none.data],'an uncounted call must not say which codes are real');
  }
  assert.deepEqual((await host.request(room+'/offer',null,'GET',mine)).data,{id,sdp});assert.deepEqual((await host.request(room+'/offer?after='+id,null,'GET',mine)).data,{});
  assert.deepEqual((await guest.request(room+'/answer?id='+id)).data,{here:true,sdp:null});
  assert.equal((await host.request(room+'/answer',{id,sdp:sdp+'a=1'},'POST',mine)).status,200);
  assert.equal((await guest.request(room+'/answer?id='+id)).data.sdp,sdp+'a=1');assert.equal((await guest.request(room+'/answer?id=somebodyelse')).data.sdp,null);
  // A call that waits ends the moment the other player's note is there, not at the next question.
  {
   const timed=async call=>{const at=performance.now(),{data}=await call;return {data,ms:performance.now()-at};},soon=ms=>new Promise(r=>setTimeout(r,ms)),next=id.replace('a','b');
   const heard=timed(host.request(room+'/offer?wait=1&after='+id,null,'GET',mine));await soon(150);await guest.request(room+'/offer',{id:next,sdp});let r=await heard;assert.deepEqual(r.data,{id:next,sdp});assert(r.ms>140&&r.ms<1200,'the host hears of a guest at once '+r.ms);
   const reply=timed(guest.request(room+'/answer?wait=1&id='+next));await soon(150);await host.request(room+'/answer',{id:next,sdp},'POST',mine);r=await reply;assert.equal(r.data.sdp,sdp);assert(r.ms>140&&r.ms<1200,'and the guest of the answer '+r.ms);
   await guest.request(room+'/offer',{id,sdp});await database.query("UPDATE friend_room SET host_seen=now()-interval '1 minute'");
   for(const path of ['/answer?wait=1&id='+id,'/answer?wait=1&id=somebodyelse']){r=await timed(guest.request(room+path));assert.deepEqual(r.data,{here:false,sdp:null});assert(r.ms<1200,'nobody there is said at once, and a wrong note looks the same');}
   assert.equal((await guest.request('room/ice')).data.ice.length,1,'the helper servers can be asked for early');
  }
  assert.equal((await host.request('room',{},'POST',{origin:'https://elsewhere.example'})).status,403);
  await database.query("UPDATE friend_room SET host_seen=now()-interval '1 minute'");assert.equal((await guest.request(room)).data.here,false,'the host has put the game away');
  await database.query("UPDATE friend_room SET expires_at=now()-interval '1 second'");assert.equal((await guest.request(room)).status,404);
  assert.equal((await host.request(room+'/offer',null,'GET',mine)).status,404);
  assert.equal((await host.request('room',{})).status,200);assert.equal((await database.query('SELECT count(*)::int AS n FROM friend_room')).rows[0].n,1,'old rooms are swept out');
  for(let i=0;i<18;i++)assert.equal((await host.request('room',{})).status,200);assert.equal((await host.request('room',{})).status,429);
  let status;for(let i=0;i<130;i++)status=(await guest.request('room/BBBB')).status;assert.equal(status,429,'codes cannot be tried one after another');
  // The relay is an extra: without a key, or when it is down, a direct path is still offered.
  const urls=list=>list.flatMap(s=>s.urls);let calls=[],answer=()=>Response.json({iceServers:[{urls:['stun:x:3478']},{urls:['turn:x:3478?transport=udp','turn:x:53?transport=udp'],username:'u',credential:'c'}]});
  const env={TURN_KEY_ID:'id',TURN_KEY_API_TOKEN:'secret'},fetch=async(...a)=>{calls.push(a);return answer();};let time=0;
  assert((await createIce({env:{},fetch})()).length===1&&!calls.length);
  const ice=createIce({env,fetch,now:()=>time}),list=await ice();assert.equal(calls[0][1].headers.Authorization,'Bearer secret');assert(!JSON.stringify(list).includes('secret'));assert(urls(list).includes('turn:x:3478?transport=udp')&&!urls(list).some(u=>u.includes(':53?')));
  await ice();assert.equal(calls.length,1,'one key serves everybody for a while');time=7*3600e3;answer=()=>new Response('',{status:500});const log=console.error;console.error=()=>{};assert.deepEqual(await ice(),list);assert.equal((await createIce({env,fetch})()).length,1);console.error=log;
 }
 console.log('Accounts: creation, isolation, optimistic saves, CSRF, recovery, revocation, rate limits, friend rooms and relay fallback passed.');
}finally{await fixture.close();}
