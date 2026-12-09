// Authenticated invalidation channel. The existing HTTP API remains authoritative.
const PROTOCOL='timepalette-v1';
export function socketCredential(request,valid){
 const offered=(request.headers.get('Sec-WebSocket-Protocol')||'').split(',').map(s=>s.trim());
 const credential=offered.find(s=>s.startsWith('auth.'))?.slice(5);
 return offered.includes(PROTOCOL)&&valid(credential)?credential:null;
}
export function acceptRoomSocket(ctx,actor){
 if(ctx.getWebSockets().length>=64)return new Response('room_busy',{status:429});
 const pair=new WebSocketPair(),client=pair[0],server=pair[1];
 ctx.acceptWebSocket(server);
 server.serializeAttachment({actor});
 ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));
 return new Response(null,{status:101,webSocket:client,headers:{'Sec-WebSocket-Protocol':PROTOCOL}});
}
export function notifyRoom(ctx,allowed){
 for(const socket of ctx.getWebSockets()){
  try{
   if(!allowed(socket.deserializeAttachment()?.actor)){socket.close(1008,'room unavailable');continue;}
   socket.send('changed');
  }catch{try{socket.close(1011,'connection lost');}catch{}}
 }
}
export function rejectUnexpectedMessage(socket,message){
 if(message!=='ping')socket.close(1008,'unsupported message');
}
