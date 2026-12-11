import {DurableObject} from 'cloudflare:workers';
import {newCode,validCode,validToken,hashToken,roomRequest,roomViewForActorHash} from '../../../lib/journey-relay-core.js';
import {journeyRequest} from './service.js';
import {AUTHORITY,checkBankChunk,isHost,live,nextRollDeadline,settleAuthority} from './authority.js';
import {socketCredential,acceptRoomSocket,notifyRoom,rejectUnexpectedMessage} from '../../shared/roomSignals.js';

const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const fail=(status,error)=>json({ok:false,error},status);
async function readBody(request){
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))throw Error('content_type');
 const reader=request.body?.getReader();if(!reader)throw Error('missing_body');
 const chunks=[];let size=0;
 try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>900000){await reader.cancel();throw Error('too_large');}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
 const body=JSON.parse(new TextDecoder().decode(bytes));
 if(!body||typeof body!=='object'||Array.isArray(body)||JSON.stringify(body).length>270000||!validToken(body.token))throw Error('invalid_request');
 return body;
}
const allowedActor=(record,actor)=>!!record&&!record.closed&&record.expires>Date.now()&&(record.host===actor||record.people.some(p=>p.hash===actor));
export class JourneyRoom extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.bank=null;this.bankId=null;this.alarmAt=undefined;}
 async loadBank(r){const upload=r?.bankUpload;if(!upload||upload.next!==upload.count)return null;if(this.bankId===upload.id&&this.bank)return this.bank;const keys=Array.from({length:upload.count},(_,i)=>'bank:'+upload.id+':'+i),data=await this.ctx.storage.get(keys);const bank=keys.flatMap(k=>data.get(k)||[]);if(keys.some(k=>!data.has(k)))throw Error('bank incomplete');this.bankId=upload.id;this.bank=bank;return bank;}
 async schedule(r){const due=nextRollDeadline(r),at=Math.min(r.expires,due??r.expires);if(this.alarmAt===undefined)this.alarmAt=await this.ctx.storage.getAlarm();if(this.alarmAt!==at){await this.ctx.storage.setAlarm(at);this.alarmAt=at;}}
 async save(r){await this.ctx.storage.put('room',r);await this.schedule(r);if(r.authority!==AUTHORITY){notifyRoom(this.ctx,actor=>allowedActor(r,actor));return;}for(const ws of this.ctx.getWebSockets()){try{const data=roomViewForActorHash(r,ws.deserializeAttachment()?.actor);if(!data){ws.close(1008,'room unavailable');continue;}ws.send(JSON.stringify(data));}catch{try{ws.close(1011,'connection lost');}catch{}}}}
 async fetch(request){
  const url=new URL(request.url),code=url.pathname.slice(1);
  if(!validCode(code))return fail(400,'invalid_code');
  if(request.headers.get('Upgrade')?.toLowerCase()==='websocket'){
   const token=socketCredential(request,validToken);if(!token)return fail(403,'invalid_token');
   return this.ctx.blockConcurrencyWhile(async()=>{
    const record=await this.ctx.storage.get('room');
    if(roomRequest(record,{op:'poll',token},Date.now()).status!==200)return fail(403,'invalid_token');
    return acceptRoomSocket(this.ctx,hashToken(token));
   });
  }
  if(request.method!=='POST')return fail(405,'method');
  let body;try{body=await readBody(request);}catch{return fail(400,'invalid_request');}
  return this.ctx.blockConcurrencyWhile(async()=>{
   let old=await this.ctx.storage.get('room');const now=Date.now();
   if(body.op==='bank'){
    const out=checkBankChunk(old,body,now);
    if(out.record){
     if(old.bankUpload&&old.bankUpload.id!==body.uploadId){const keys=await this.ctx.storage.list({prefix:'bank:'+old.bankUpload.id+':'});if(keys.size)await this.ctx.storage.delete([...keys.keys()]);this.bank=null;this.bankId=null;}
     await this.ctx.storage.put({'room':out.record,['bank:'+body.uploadId+':'+body.index]:body.questions});
    }
    return json(out.data,out.status);
   }
   // Only authenticated room participants can trigger state settlement.
   if(old?.authority===AUTHORITY&&allowedActor(old,hashToken(body.token))&&nextRollDeadline(old)!==null&&nextRollDeadline(old)<=now){const settled=settleAuthority(old,await this.loadBank(old),now);if(settled!==old){await this.save(settled);old=settled;}}
   let bank=null;
   if(old?.authority===AUTHORITY&&((body.op==='start'&&isHost(old,body)&&live(old,now))||(body.op==='action'&&body.action?.type==='roll'&&allowedActor(old,hashToken(body.token)))))bank=await this.loadBank(old);
   const out=journeyRequest(old,code,body,now,bank);
   if(out.record){
    if(out.record.closed){await this.ctx.storage.deleteAll();await this.ctx.storage.deleteAlarm();this.alarmAt=null;this.bank=null;this.bankId=null;notifyRoom(this.ctx,()=>false);}
    else if(body.op==='create'){await this.ctx.storage.deleteAll();this.alarmAt=undefined;this.bank=null;this.bankId=null;await this.save(out.record);}
    else await this.save(out.record);
   }
   return json(out.data,out.status);
  });
 }
 webSocketMessage(socket,message){rejectUnexpectedMessage(socket,message);}
 async alarm(){this.alarmAt=null;await this.ctx.blockConcurrencyWhile(async()=>{
  const room=await this.ctx.storage.get('room');
  if(!room||room.expires<=Date.now()){await this.ctx.storage.deleteAll();this.bank=null;this.bankId=null;notifyRoom(this.ctx,()=>false);}
  else if(room.authority===AUTHORITY&&nextRollDeadline(room)!==null&&nextRollDeadline(room)<=Date.now()){const next=settleAuthority(room,await this.loadBank(room),Date.now());await this.save(next);}
  else await this.schedule(room);
 });}
}
function cors(response,origin){
 const headers=new Headers(response.headers);headers.set('Vary','Origin');
 headers.set('Access-Control-Allow-Origin',origin);headers.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');headers.set('Access-Control-Allow-Headers','Content-Type');headers.set('Access-Control-Max-Age','600');
 return new Response(response.body,{status:response.status,headers});
}
export default {async fetch(request,env){
 if(env.JOURNEY_ENABLED!=='true'||!env.JOURNEY_ALLOWED_ORIGINS)return fail(503,'relay_unavailable');
 const origin=request.headers.get('Origin'),origins=env.JOURNEY_ALLOWED_ORIGINS.split(',').map(x=>x.trim()).filter(Boolean);
 if(!origin||!origins.includes(origin))return fail(403,'origin');
 const path=new URL(request.url).pathname;
 if(path==='/health'&&request.method==='GET')return cors(json({ok:true,transport:'cloudflare-journey-v2',authority:AUTHORITY}),origin);
 if(request.method==='OPTIONS')return cors(new Response(null,{status:204}),origin);
 try{
  const match=/^\/rooms\/(\d{6})\/signal$/.exec(path),ip=request.headers.get('CF-Connecting-IP')||'unknown';
  if(match&&request.headers.get('Upgrade')?.toLowerCase()==='websocket'){
   if(!(await env.JOURNEY_ENTRY.limit({key:'signal:'+ip})).success)return cors(fail(429,'busy'),origin);
   const stub=env.JOURNEY_ROOMS.get(env.JOURNEY_ROOMS.idFromName(match[1]));
   return await stub.fetch(new Request('https://internal/'+match[1],request));
  }
  if(request.method!=='POST'||path!=='/room')return cors(fail(405,'method'),origin);
  let body;try{body=await readBody(request);}catch{return cors(fail(400,'invalid_request'),origin);}
  const limiter=body.op==='create'?env.JOURNEY_CREATE:body.op==='join'?env.JOURNEY_ENTRY:env.JOURNEY_ACTION;
  if(!(await limiter.limit({key:body.op==='create'||body.op==='join'?ip:body.token})).success)return cors(fail(429,'busy'),origin);
  const invoke=code=>env.JOURNEY_ROOMS.get(env.JOURNEY_ROOMS.idFromName(code)).fetch('https://internal/'+code,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(body.op==='create'){
   for(let i=0;i<5;i++){const response=await invoke(newCode());if(response.status!==409)return cors(response,origin);}
   return cors(fail(503,'busy'),origin);
  }
  if(!validCode(body.code))return cors(fail(400,'invalid_code'),origin);
  return cors(await invoke(body.code),origin);
 }catch{return cors(fail(503,'relay_unavailable'),origin);}
}};
