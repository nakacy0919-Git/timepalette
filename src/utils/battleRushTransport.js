const messages={
 invalid_questions:'出題データを確認してください。',room_unavailable:'ルームが見つからないか終了しました。',
 action_rejected:'最新の状態を確認してください。',busy:'通信が混雑しています。少し待って再試行してください。',
 forbidden:'このルームには参加できません。',relay_unavailable:'対戦サーバーに接続できません。少し待って再試行してください。',
 origin:'このURLから対戦サーバーに接続できません。公式サイトから開いてください。'
};
const networkMessage='対戦サーバーに接続できません。インターネット接続を確認して再試行してください。';
const relayPath='/api/battle-rush-relay';

// Both paths always access the same Cloudflare room store. Never switch to
// Vercel Blob as a recovery path: its room codes are not interchangeable.
export function createRushTransport(endpoint,fetcher=globalThis.fetch){
 let relay=!endpoint;
 const post=async(url,body,signal)=>{
  let response,data;
  try{
   response=await fetcher(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal});
   data=await response.json();
   if(!data||typeof data!=='object')throw Error('invalid response');
  }catch(cause){const e=Error(networkMessage,{cause});e.network=true;throw e;}
  if(!response.ok){const e=Error(messages[data.error]||networkMessage);e.status=response.status;e.view=data.view;throw e;}
  return data;
 };
 const probe=async(signal)=>{
  const controller=new AbortController(),abort=()=>controller.abort();
  if(signal?.aborted)return false;
  signal?.addEventListener('abort',abort,{once:true});
  const timer=setTimeout(abort,2500);
  try{
   // Non-simple Content-Type intentionally checks the browser's CORS preflight.
   const r=await fetcher(endpoint+'/health',{headers:{'Content-Type':'application/json'},cache:'no-store',signal:controller.signal});
   return r.ok&&(await r.json()).transport==='cloudflare-rush-v1';
  }catch{return false;}finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
 };
 return {
  get usingRelay(){return relay;},
  async request(body,signal){
   if(!relay&&(body.type==='create'||body.type==='join')&&!(await probe(signal)))relay=true;
   if(signal?.aborted)throw Error('通信がタイムアウトしました。再試行してください。');
   if(relay)return post(relayPath,body,signal);
   try{return await post(endpoint+'/room',body,signal);}
   catch(e){
    if(!e.network||signal?.aborted)throw e;
    relay=true;
    // A view is safe to replay. A join with the same token resumes the same
    // team. Never automatically replay scoring or other host mutations.
    if(body.type==='view'||body.type==='join')return post(relayPath,body,signal);
    throw Error('通信経路を切り替えました。もう一度操作してください。');
   }
  }
 };
}
