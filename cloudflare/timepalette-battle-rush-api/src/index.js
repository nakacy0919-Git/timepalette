import {DurableObject} from 'cloudflare:workers';
import {makeBattle,battleView,battleAction} from '../../../lib/battle-rush-core.js';
const validToken=t=>typeof t==='string'&&/^[a-f0-9]{64}$/.test(t);
const validCode=t=>typeof t==='string'&&/^\d{6}$/.test(t);
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const err=(error,status)=>json({error},status);
const code=()=>String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0');
const protocol='timepalette-v1';
async function body(req){
 if(!req.headers.get('Content-Type')?.startsWith('application/json')||Number(req.headers.get('Content-Length')||0)>900000)throw Error('invalid_request');
 const reader=req.body?.getReader();if(!reader)throw Error('invalid_request');
 const chunks=[];let size=0;
 try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>900000){await reader.cancel();throw Error('invalid_request');}chunks.push(value);}}
 finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let pos=0;for(const c of chunks){bytes.set(c,pos);pos+=c.length;}
 const b=JSON.parse(new TextDecoder().decode(bytes));if(!b||Array.isArray(b)||typeof b!=='object'||!validToken(b.token))throw Error('invalid_request');return b;
}
function cors(res,origin){const h=new Headers(res.headers);h.set('Vary','Origin');h.set('Access-Control-Allow-Origin',origin);h.set('Access-Control-Allow-Methods','POST, GET, OPTIONS');h.set('Access-Control-Allow-Headers','Content-Type');h.set('Access-Control-Max-Age','600');return new Response(res.body,{status:res.status,headers:h});}
export class RushRoom extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.record=null;ctx.blockConcurrencyWhile(async()=>{const records=await ctx.storage.get(['state','deck']);const s=records.get('state'),d=records.get('deck');if(s&&d)this.record={...s,deck:d};});}
 async save(s,initial=false){
  const {deck,...state}=s;
  if(initial){await this.ctx.storage.put({state,deck});await this.ctx.storage.setAlarm(s.expires);}
  else await this.ctx.storage.put('state',state);
  this.record=s;
 }
 notify(s,a){
  // Ordinary answers update the host immediately; other teams refresh their
  // leaderboard periodically. Global controls and chests wake all clients.
  const everyone=['start','extend','pause','resume','finish','close','chest','join','remove','configure_groups','assign_group'].includes(a.type);
  for(const ws of this.ctx.getWebSockets()){
   try{const actor=ws.deserializeAttachment()?.token;if(!actor||s.expires<=Date.now()||!battleView(s,actor)){ws.close(1008,'room unavailable');continue;}
    if(everyone||actor===s.hostToken)ws.send('changed');
   }catch{try{ws.close(1011,'connection lost');}catch{}}
  }
 }
 async fetch(req){
  const url=new URL(req.url);
  if(url.pathname==='/signal'){
   const offered=(req.headers.get('Sec-WebSocket-Protocol')||'').split(',').map(x=>x.trim());
   const t=offered.find(x=>x.startsWith('auth.'))?.slice(5);
   if(!offered.includes(protocol)||!validToken(t)||!this.record||this.record.expires<=Date.now()||!battleView(this.record,t))return err('forbidden',403);
   if(this.ctx.getWebSockets().length>=85)return err('busy',429);
   const pair=new WebSocketPair(),client=pair[0],server=pair[1];this.ctx.acceptWebSocket(server);server.serializeAttachment({token:t});
   return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':protocol}});
  }
  let b;try{b=await body(req);}catch{return err('invalid_request',400);}
  return this.ctx.blockConcurrencyWhile(async()=>{
   try{
    const now=Date.now(),old=this.record;
    if(b.type==='create'){
     if(old&&old.expires>now)return err('collision',409);
     let s;try{s=makeBattle({deck:b.deck,duration:b.duration,hostToken:b.token},now);}catch{return err('invalid_questions',400);}
     await this.save(s,true);return json({view:battleView(s,b.token,now)},201);
    }
    if(!old||old.expires<=now)return err('room_unavailable',404);
    const current=battleView(old,b.token,now);
    if(b.type==='view')return current?json({view:current}):err('forbidden',403);
    if(b.type!=='join'&&!current)return err('forbidden',403);
    const out=battleAction(old,b.token,b,now);
    if(out.error)return json({error:out.error,view:current},409);
    if(out.state!==old){await this.save(out.state);this.notify(out.state,b);}
    return json({view:battleView(out.state,b.token,now)});
   }catch{return err('relay_unavailable',503);}
  });
 }
 webSocketMessage(ws,msg){if(msg!=='ping')ws.close(1008,'unsupported message');else ws.send('pong');}
 async alarm(){await this.ctx.blockConcurrencyWhile(async()=>{if(!this.record||this.record.expires<=Date.now()){for(const ws of this.ctx.getWebSockets()){try{ws.close(1008,'room expired');}catch{}}await this.ctx.storage.deleteAll();this.record=null;}else await this.ctx.storage.setAlarm(this.record.expires);});}
}
export default {async fetch(req,env){
 const origin=req.headers.get('Origin'),allowed=(env.RUSH_ALLOWED_ORIGINS||'').split(',').map(x=>x.trim());
 if(env.RUSH_ENABLED!=='true')return err('disabled',503);
 if(!origin||!allowed.includes(origin))return err('origin',403);
 const send=res=>cors(res,origin);
 if(req.method==='OPTIONS')return send(new Response(null,{status:204}));
 const path=new URL(req.url).pathname;
 if(path==='/health'&&req.method==='GET')return send(json({ok:true,transport:'cloudflare-rush-v1'}));
 try{
  const signal=/^\/rooms\/(\d{6})\/signal$/.exec(path);
  const ip=req.headers.get('CF-Connecting-IP')||'unknown';
  if(signal&&req.headers.get('Upgrade')?.toLowerCase()==='websocket'){
   if(!(await env.ENTRY_LIMIT.limit({key:'signal:'+ip})).success)return send(err('busy',429));
   return await env.RUSH_ROOMS.get(env.RUSH_ROOMS.idFromName(signal[1])).fetch(new Request('https://internal/signal',req));
  }
  if(path!=='/room'||req.method!=='POST')return send(err('not_found',404));
  let b;try{b=await body(req);}catch{return send(err('invalid_request',400));}
  const limiter=b.type==='create'?env.CREATE_LIMIT:b.type==='join'?env.ENTRY_LIMIT:env.ACTION_LIMIT;
  const key=b.type==='create'||b.type==='join'?ip:b.token;
  if(!(await limiter.limit({key})).success)return send(err('busy',429));
  const invoke=async c=>env.RUSH_ROOMS.get(env.RUSH_ROOMS.idFromName(c)).fetch('https://internal/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
  if(b.type==='create'){
   for(let i=0;i<5;i++){const c=code(),res=await invoke(c);if(res.status===409)continue;const data=await res.json();return send(json(res.ok?{code:c,...data}:data,res.status));}
   return send(err('busy',503));
  }
  if(!validCode(b.code))return send(err('invalid_code',400));
  const res=await invoke(b.code),data=await res.json();return send(json(res.ok?{code:b.code,...data}:data,res.status));
 }catch{return send(err('relay_unavailable',503));}
}};
