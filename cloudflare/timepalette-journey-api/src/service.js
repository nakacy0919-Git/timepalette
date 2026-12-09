import {createRoom,validCode,validToken,roomRequest} from '../../../lib/journey-relay-core.js';

// Transaction reducer shared by the Cloudflare adapter and Node tests.
export function journeyRequest(record,code,body,now){
 if(!body||typeof body!=='object'||Array.isArray(body)||!validCode(code)||!validToken(body.token))
  return {status:400,data:{ok:false,error:'invalid_request'}};
 if(body.op==='create'){
  if(record&&!record.closed&&record.expires>now)return {status:409,data:{ok:false,error:'collision'}};
  const next=createRoom(code,body.token,body.teamCount,now,body.hostPlays!==false,body.dynamic===true);
  if(!next)return {status:400,data:{ok:false,error:'invalid_config'}};
  return {status:201,data:{ok:true,code,teamCount:next.teamCount,hostPlays:next.hostPlays,dynamic:next.dynamic,locked:false,people:[],role:'host',team:null,status:'ready',actions:[]},record:next};
 }
 return roomRequest(record,body,now);
}
