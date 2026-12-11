// Push invalidation is an optimization; authenticated HTTP reads remain authoritative.
// Disconnected sockets fall back to the old polling cadence and reconnect with jitter.
export function roomSignalUrl(endpoint,code){
 try{
  const url=new URL(endpoint);
  if(url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)))return null;
  if(url.username||url.password||url.search||url.hash||!/^(?:\d{6}|[0-9A-F]{8})$/.test(code))return null;
  url.protocol=url.protocol==='https:'?'wss:':'ws:';
  url.pathname=url.pathname.replace(/\/$/,'')+'/rooms/'+code+'/signal';
  return url.href;
 }catch{return null;}
}
export function connectRoomSignal(endpoint,session,wake,onView){
 const url=roomSignalUrl(endpoint,session.code);
 if(!url||typeof WebSocket==='undefined')return {connected:()=>false,close(){}};
 let socket=null,timer=null,stopped=false,ready=false,attempt=0;
 function connect(){
  if(stopped)return;
  try{socket=new WebSocket(url,['timepalette-v1','auth.'+session.token]);}catch{retry();return;}
  const current=socket;
  current.onopen=()=>{if(stopped||socket!==current)return;ready=true;attempt=0;wake();};
  current.onmessage=e=>{if(stopped||socket!==current)return;if(e.data==='changed'){wake();return;}if(onView&&typeof e.data==='string'){try{const data=JSON.parse(e.data);if(data?.ok&&data.code===session.code)onView(data);}catch{wake();}}};
  current.onerror=()=>{try{current.close();}catch{}};
  current.onclose=()=>{if(stopped||socket!==current)return;ready=false;wake();retry();};
 }
 function retry(){if(!stopped)timer=setTimeout(connect,Math.min(30000,1000*2**Math.min(attempt++,5))+Math.random()*500);}
 connect();
 return {connected:()=>ready,close(){stopped=true;ready=false;clearTimeout(timer);try{socket?.close();}catch{}}};
}
