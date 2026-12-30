import {createHash,randomBytes,randomInt,timingSafeEqual} from 'node:crypto';
import {EventEmitter} from 'node:events';

// Rooms where two players' devices find each other. A room only carries the two connection
// notes (WebRTC offer and answer); the battle itself then runs straight between the devices.
// The code is the only way in: no player list, no strangers, no chat. Rooms last three hours.
export const ROOM_SCHEMA=`CREATE TABLE IF NOT EXISTS friend_room (
 code text PRIMARY KEY,
 key_hash text NOT NULL,
 offer_id text,
 offer text,
 answer_id text,
 answer text,
 host_seen timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL
)`;
const LETTERS='BCDFGHJKLMNPQRTVWXYZ';   // no vowels, so no words; no S, which looks like 5
const LIFE="now()+interval '3 hours'",HERE="host_seen>now()-interval '15 seconds'";
const PATIENCE=8000,LOOK=250;   // how long a call may wait for the other player's note, and how often it looks again
const hash=value=>createHash('sha256').update(String(value)).digest('hex');
const note=body=>{
 if(typeof body?.id!=='string'||!/^[\w-]{8,40}$/.test(body.id)||typeof body.sdp!=='string'||!body.sdp.startsWith('v=0')||body.sdp.length>12000)return null;
 return body;
};

export function createRooms({database,throttle,json,ice,patience=PATIENCE}){
 // With `wait=1` a call is held until the note it asks about arrives, so nobody loses a second between two questions.
 // Both players mostly reach the same instance, where the bell rings at once; another instance finds it by looking.
 const bell=new EventEmitter().setMaxListeners(0),ring=(code,what)=>bell.emit(code+what);
 const pause=(name,ms)=>new Promise(done=>{const over=()=>{clearTimeout(timer);bell.off(name,over);done();},timer=setTimeout(over,ms);bell.once(name,over);});
 const hold=async(url,name,look)=>{
  const end=Date.now()+(url.searchParams.get('wait')==='1'?patience:0);
  for(;;){const found=await look();if(found.done||Date.now()+LOOK>end)return found.data;await pause(name,LOOK);}
 };
 let table;   // the first call after a deployment makes the table, so no manual step can be missed
 const ensure=()=>table??=database.query(ROOM_SCHEMA).catch(()=>database.query(ROOM_SCHEMA)).catch(error=>{table=null;throw error;});
 const gone=()=>json({error:'No battle with that code. Check the letters.'},404);
 return async function route(request,path){
  const url=new URL(request.url),ip=request.headers.get('x-real-ip')||'local',method=request.method;
  await ensure();
  // Asked when a player opens the two-player screen: it hands out the helper servers early and wakes this service up.
  if(path==='/ice'&&method==='GET')return await throttle(`room-ice:${ip}`,120)?json({ice:await ice()}):json({error:'Too many tries. Try again in five minutes.'},429);
  if(path===''&&method==='POST'){
   if(!await throttle(`room-new:${ip}`,20))return json({error:'Too many new battles. Try again in five minutes.'},429);
   await database.query('DELETE FROM friend_room WHERE expires_at<now()');
   const key=randomBytes(24).toString('base64url');
   for(let tries=0;tries<6;tries++){
    const code=Array.from({length:4},()=>LETTERS[randomInt(LETTERS.length)]).join('');
    const made=await database.query(`INSERT INTO friend_room (code,key_hash,expires_at) VALUES ($1,$2,${LIFE}) ON CONFLICT DO NOTHING RETURNING code`,[code,hash(key)]);
    if(made.rowCount)return json({code,key,ice:await ice()});
   }
   return json({error:'Could not start a battle. Please try again.'},503);
  }
  const [,code,part='']=/^\/([A-Z]{4})(?:\/(offer|answer))?$/.exec(path)||[];if(!code)return json({error:'Not found'},404);
  // Whoever knows the code may knock. The limit is there to stop guessing.
  if((!part&&method==='GET')||(part==='offer'&&method==='POST')){
   if(!await throttle(`room-join:${ip}`,120))return json({error:'Too many tries. Try again in five minutes.'},429);
   if(!part){const found=await database.query(`SELECT ${HERE} AS here FROM friend_room WHERE code=$1 AND expires_at>now()`,[code]);return found.rowCount?json({here:found.rows[0].here,ice:await ice()}):gone();}
   const offer=note(await request.json());if(!offer)return json({error:'Invalid connection'},400);
   const kept=await database.query('UPDATE friend_room SET offer_id=$2,offer=$3 WHERE code=$1 AND expires_at>now()',[code,offer.id,offer.sdp]);
   if(!kept.rowCount)return gone();ring(code,'offer');return json({ok:true});
  }
  // From here on an unknown code gets the same answer as a wrong note or key: these calls are not
  // counted, so they must not tell a guesser which codes are real.
  if(part==='answer'&&method==='GET'){
   // Only a note that was really left is worth waiting for. A host who is away is reported at once.
   return json(await hold(url,code+'answer',async()=>{
    const found=(await database.query(`SELECT ${HERE} AS here,CASE WHEN answer_id=$2 THEN answer END AS sdp FROM friend_room WHERE code=$1 AND offer_id=$2 AND expires_at>now()`,[code,url.searchParams.get('id')||''])).rows[0];
    return {data:found??{here:false,sdp:null},done:!found?.here||!!found.sdp};
   }));
  }
  // Only the player who made the room reads the notes left there and answers them.
  const found=await database.query('SELECT key_hash,offer_id,offer FROM friend_room WHERE code=$1 AND expires_at>now()',[code]);
  if(!found.rowCount)return gone();
  const room=found.rows[0];if(!timingSafeEqual(Buffer.from(hash(request.headers.get('x-room-key'))),Buffer.from(room.key_hash)))return gone();
  if(part==='offer'&&method==='GET'){
   await database.query(`UPDATE friend_room SET host_seen=now(),expires_at=${LIFE} WHERE code=$1`,[code]);
   const after=url.searchParams.get('after')||'';let first=room;
   return json(await hold(url,code+'offer',async()=>{
    const left=first??(await database.query('SELECT offer_id,offer FROM friend_room WHERE code=$1',[code])).rows[0];first=null;
    const news=left?.offer_id&&left.offer_id!==after;return {data:news?{id:left.offer_id,sdp:left.offer}:{},done:news||!left};
   }));
  }
  if(part==='answer'&&method==='POST'){
   const answer=note(await request.json());if(!answer)return json({error:'Invalid connection'},400);
   await database.query('UPDATE friend_room SET answer_id=$2,answer=$3 WHERE code=$1',[code,answer.id,answer.sdp]);ring(code,'answer');return json({ok:true});
  }
  return json({error:'Not found'},404);
 };
}
