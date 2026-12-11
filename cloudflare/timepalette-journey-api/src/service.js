import {createRoom,validCode,validToken,roomRequest} from '../../../lib/journey-relay-core.js';
import {AUTHORITY,authorityAction,authorityView,decorateAuthority,startAuthority} from './authority.js';

// Transaction reducer shared by the Cloudflare adapter and Node tests.
export function journeyRequest(record,code,body,now,bank=null){
 if(!body||typeof body!=='object'||Array.isArray(body)||!validCode(code)||!validToken(body.token))
  return {status:400,data:{ok:false,error:'invalid_request'}};
 if(body.op==='create'){
  if(record&&!record.closed&&record.expires>now)return {status:409,data:{ok:false,error:'collision'}};
  let next=createRoom(code,body.token,body.teamCount,now,body.hostPlays!==false,body.dynamic===true);
  if(!next)return {status:400,data:{ok:false,error:'invalid_config'}};
  if(next.dynamic&&body.authority===AUTHORITY)next={...next,authority:AUTHORITY};
  return {status:201,data:{ok:true,code,teamCount:next.teamCount,hostPlays:next.hostPlays,dynamic:next.dynamic,locked:false,people:[],role:'host',team:null,status:'ready',actions:[],authority:next.authority},record:next};
 }
 if(record?.authority===AUTHORITY){
  if(body.op==='start')return startAuthority(record,body,bank,now);
  if(body.op==='action')return authorityAction(record,body,bank,now);
  if(body.op==='poll')return authorityView(record,body,now);
  if(['publish','ack'].includes(body.op))return {status:403,data:{ok:false,error:'not_allowed'}};
 }
 return decorateAuthority(roomRequest(record,body,now),record);
}
