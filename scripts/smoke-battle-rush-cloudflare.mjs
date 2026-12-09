import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const endpoint=process.argv[2],origin='https://timepalette.vercel.app';
assert.match(endpoint,/^https:\/\/timepalette-battle-rush-api\.[a-z0-9-]+\.workers\.dev$/);
const token=()=>randomBytes(32).toString('hex'),host=token(),a=token(),b=token();
const headers={Origin:origin,'Content-Type':'application/json'};
let code;
async function call(payload,status=200){
 const res=await fetch(endpoint+'/room',{method:'POST',headers,body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
 assert.equal(res.status,status,'unexpected status '+res.status);return res.json();
}
const health=await fetch(endpoint+'/health',{headers:{Origin:origin},signal:AbortSignal.timeout(15000)});
assert.equal(health.status,200);assert.equal((await health.json()).transport,'cloudflare-rush-v1');
assert.equal((await fetch(endpoint+'/health',{headers:{Origin:'https://example.org'}})).status,403);
const deck=Array.from({length:12},(_,i)=>({id:'test-'+i,country:'jp',prompt:'Test '+i,choices:['A','B','C','D'],correctIndex:0,explanation:'A'}));
try{
 const created=await call({type:'create',token:host,deck,duration:60},201);code=created.code;assert.match(code,/^\d{6}$/);
 await Promise.all([call({type:'join',code,token:a,name:'QA A'}),call({type:'join',code,token:b,name:'QA B'})]);
 let v=(await call({type:'start',code,token:host})).view;assert.equal(v.phase,'playing');assert.equal(v.players.length,2);assert.equal(v.question,null);
 await call({type:'pause',code,token:a},409);
 v=(await call({type:'pause',code,token:host})).view;assert.equal(v.paused,true);
 assert.equal((await call({type:'view',code,token:a})).view.paused,true);
 v=(await call({type:'resume',code,token:host})).view;assert.equal(v.paused,false);
 const q=(await call({type:'view',code,token:a})).view.question;assert.equal(q.correctIndex,undefined);
 let ws;
 try{ws=execFileSync('curl',['--http1.1','--max-time','3','-sS','-D','-','-o','/dev/null','-H','Origin: '+origin,'-H','Connection: Upgrade','-H','Upgrade: websocket','-H','Sec-WebSocket-Version: 13','-H','Sec-WebSocket-Key: '+randomBytes(16).toString('base64'),'-H','Sec-WebSocket-Protocol: timepalette-v1, auth.'+a,endpoint+'/rooms/'+code+'/signal'],{encoding:'utf8',stdio:['ignore','pipe','pipe']});}catch(e){ws=e.stdout||'';}
 assert.match(ws,/HTTP\/1\.1 101\b/,'WebSocket upgrade failed');
 for(let i=0;i<3;i++){
  const v=(await call({type:'view',code,token:a})).view;
  const context={code,token:a,cursor:v.own.cursor,questionId:v.question.id};
  await call({type:'ready',...context});await call({type:'answer',...context,index:0});
 }
 v=(await call({type:'view',code,token:a})).view;assert.equal(v.own.chest,true);
 await call({type:'chest',code,token:a,cursor:v.own.cursor,questionId:v.question.id,index:0});
 v=(await call({type:'view',code,token:b})).view;assert.equal(v.own.cursor,0);
 await call({type:'extend',code,token:b,seconds:60},409);
 v=(await call({type:'extend',code,token:host,seconds:60})).view;assert.ok(v.deadline>Date.now()+60000);
 await call({type:'finish',code,token:host});
 assert.equal((await call({type:'view',code,token:a})).view.phase,'finished');
 console.log('Cloudflare live HTTP and WebSocket smoke passed: '+endpoint);
}finally{if(code)await call({type:'close',code,token:host}).catch(()=>{});}
