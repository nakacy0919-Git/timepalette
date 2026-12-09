import {DurableObject} from 'cloudflare:workers';
import {newCode,validCode,validToken,hashToken,roomRequest} from '../../../lib/journey-relay-core.js';
import {journeyRequest} from './service.js';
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
   const old=await this.ctx.storage.get('room'),now=Date.now();
   const out=journeyRequest(old,code,body,now);
   if(out.record){
    if(out.record.closed){await this.ctx.storage.deleteAll();await this.ctx.storage.deleteAlarm();notifyRoom(this.ctx,()=>false);}
    else{
     if(body.op==='create')await this.ctx.storage.setAlarm(out.record.expires);
     await this.ctx.storage.put('room',out.record);
     notifyRoom(this.ctx,actor=>allowedActor(out.record,actor));
    }
   }
   return json(out.data,out.status);
  });
 }
 webSocketMessage(socket,message){rejectUnexpectedMessage(socket,message);}
 async alarm(){await this.ctx.blockConcurrencyWhile(async()=>{
  const room=await this.ctx.storage.get('room');
  if(!room||room.expires<=Date.now()){await this.ctx.storage.deleteAll();notifyRoom(this.ctx,()=>false);}
  else await this.ctx.storage.setAlarm(room.expires);
 });}
}
function cors(response,origin){
 const headers=new Headers(response.headers);headers.set('Vary','Origin');
 headers.set('Access-Control-Allow-Origin',origin);headers.set('Access-Control-Allow-Methods','POST, OPTIONS');headers.set('Access-Control-Allow-Headers','Content-Type');headers.set('Access-Control-Max-Age','600');
 return new Response(response.body,{status:response.status,headers});
}
export default {async fetch(request,env){
 if(env.JOURNEY_ENABLED!=='true'||!env.JOURNEY_ALLOWED_ORIGINS)return fail(503,'relay_unavailable');
 const origin=request.headers.get('Origin'),origins=env.JOURNEY_ALLOWED_ORIGINS.split(',').map(x=>x.trim()).filter(Boolean);
 if(!origin||!origins.includes(origin))return fail(403,'origin');
 const path=new URL(request.url).pathname;
 if(path==='/health'&&request.method==='GET')return cors(json({ok:true,transport:'cloudflare-journey-v1'}),origin);
 if(request.method==='OPTIONS')return cors(new Response(null,{status:204}),origin);
 try{
  const match=/^\/rooms\/(\d{6})\/signal$/.exec(path);
  if(match&&request.headers.get('Upgrade')?.toLowerCase()==='websocket'){
   const stub=env.JOURNEY_ROOMS.get(env.JOURNEY_ROOMS.idFromName(match[1]));
   return await stub.fetch(new Request('https://internal/'+match[1],request));
  }
  if(request.method!=='POST'||path!=='/room')return cors(fail(405,'method'),origin);
  let body;try{body=await readBody(request);}catch{return cors(fail(400,'invalid_request'),origin);}
  const invoke=code=>env.JOURNEY_ROOMS.get(env.JOURNEY_ROOMS.idFromName(code)).fetch('https://internal/'+code,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(body.op==='create'){
   for(let i=0;i<5;i++){const response=await invoke(newCode());if(response.status!==409)return cors(response,origin);}
   return cors(fail(503,'busy'),origin);
  }
  if(!validCode(body.code))return cors(fail(400,'invalid_code'),origin);
  return cors(await invoke(body.code),origin);
 }catch{return cors(fail(503,'relay_unavailable'),origin);}
}};
