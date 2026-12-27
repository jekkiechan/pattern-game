// Servers that help two devices find a path to each other. STUN is free and enough for most
// home networks. Some mobile networks block direct paths; a relay (TURN) gets through those.
// Set TURN_KEY_ID and TURN_KEY_API_TOKEN from a Cloudflare TURN key to switch the relay on.
const STUN=[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}];
const DAY=86400,FRESH=6*3600*1000;
export function createIce({env=process.env,fetch=globalThis.fetch,now=Date.now}={}){
 let kept=null,until=0;
 return async()=>{
  const {TURN_KEY_ID:id,TURN_KEY_API_TOKEN:token}=env;if(!id||!token)return STUN;
  if(kept&&now()<until)return kept;
  try{
   const response=await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${encodeURIComponent(id)}/credentials/generate-ice-servers`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({ttl:DAY}),signal:AbortSignal.timeout(4000)});
   if(!response.ok)throw new Error('HTTP '+response.status);
   // Browsers refuse port 53 and waste seconds trying it.
   const relays=[(await response.json()).iceServers].flat().filter(s=>s?.username).map(s=>({...s,urls:[s.urls].flat().filter(u=>!/:53(\?|$)/.test(u))}));
   if(!relays.length)throw new Error('no relay in the answer');
   kept=[...STUN,...relays];until=now()+FRESH;return kept;
  }catch(error){console.error('Relay unavailable:',error.message);return kept??STUN;}   // a direct path may still work
 };
}
