import assert from 'node:assert/strict';
import {randomBytes,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createGame} from '../src/utils/worldGameEngine.js';
import {createIndependentRace} from '../src/utils/independentJourney.js';
import {publicGame} from '../src/utils/journeyRoomProtocol.js';
const endpoint=process.argv[2],origin='https://timepalette.pic-speak-story.com';
assert.match(endpoint,/^https:\/\/timepalette-journey-api\.[a-z0-9-]+\.workers\.dev$/);
const token=()=>randomBytes(32).toString('hex'),host=token(),a=token(),b=token(),stranger=token();
const headers={Origin:origin,'Content-Type':'application/json'};
let code;
async function call(token,op,extra={},status=200){
 const res=await fetch(endpoint+'/room',{method:'POST',headers,body:JSON.stringify({token,op,code,...extra}),signal:AbortSignal.timeout(15000)});
 const data=await res.json();assert.equal(res.status,status,op+': '+JSON.stringify(data).slice(0,150));return data;
}
let health;
for(let attempt=0;attempt<6;attempt++){health=await fetch(endpoint+'/health',{headers:{Origin:origin},signal:AbortSignal.timeout(15000)});if(health.status===200)break;console.log('Journey health status',health.status);if(attempt<5)await new Promise(r=>setTimeout(r,3000));}
assert.equal(health.status,200,'Worker health: '+(health.status===200?'':(await health.text()).slice(0,180)));assert.equal((await health.json()).transport,'cloudflare-journey-v2');
assert.equal((await fetch(endpoint+'/health',{headers:{Origin:'https://example.org'}})).status,403);
const pool=Array.from({length:24},(_,i)=>({id:'qa-'+i,country:i%2?'jp':'kr',domain:'place',prompt:'Test '+i,choices:['A','B','C','D'],correctIndex:0,explanation:'A'}));
try{
 const created=await call(host,'create',{dynamic:true,authority:'server-v2'},201);code=created.code;assert.match(code,/^\d{6}$/);assert.equal(created.authority,'server-v2');
 await Promise.all([call(a,'join',{name:'QA A'}),call(b,'join',{name:'QA B'})]);
 const lobby=await call(host,'poll');await call(host,'lock',{ids:lobby.people.map(p=>p.id)});
 const game=createIndependentRace(createGame({mode:'journey',pool,limit:8,teamCount:2,journeyStartId:'jp-0',journeyGoalId:'kr-2',random:()=>.5}));
 const uploadId=randomUUID();await call(host,'bank',{uploadId,index:0,count:1,questions:pool});
 await call(host,'start',{uploadId,snapshot:{seq:1,game:publicGame(game),config:{speed:'fast',timer:30,teacher:false},roll:null},stops:game.journeyStops.map(({id,country})=>({id,country}))});
 await call(stranger,'poll',{},403);await call(host,'publish',{snapshot:{}},403);
 // No host polling, publishing, or acknowledgment during the following race.
 const action=(who,type,phase,extra={},id=randomUUID())=>call(who,'action',{id,action:{type,round:0,phase,...extra}});
 const rolls=await Promise.all([action(a,'roll','select',{travel:'standard'}),action(b,'roll','select',{travel:'standard'})]);
 assert.ok(rolls.every(v=>v.snapshot.roll&&v.snapshot.game.race===undefined));
 assert.ok(rolls.every(v=>v.snapshot.roll.stepMs===130),'New fast roll duration must be shared by server and clients');
 let ws;try{ws=execFileSync('curl',['--http1.1','--max-time','3','-sS','-D','-','-o','/dev/null','-H','Origin: '+origin,'-H','Connection: Upgrade','-H','Upgrade: websocket','-H','Sec-WebSocket-Version: 13','-H','Sec-WebSocket-Key: '+randomBytes(16).toString('base64'),'-H','Sec-WebSocket-Protocol: timepalette-v1, auth.'+a,endpoint+'/rooms/'+code+'/signal'],{encoding:'utf8',stdio:['ignore','pipe','pipe']});}catch(e){ws=e.stdout||'';}
 assert.match(ws,/HTTP\/1\.1 101\b/,'WebSocket upgrade failed');
 async function question(who){for(let i=0;i<30;i++){const v=await call(who,'poll');if(v.snapshot.game.phase==='question')return v;await new Promise(r=>setTimeout(r,500));}throw Error('roll did not finish');}
 const qs=await Promise.all([question(a),question(b)]);
 const id=randomUUID(),start=Date.now();
 const answers=await Promise.all([action(a,'answer','question',{index:qs[0].snapshot.game.question.correctIndex},id),action(b,'answer','question',{index:qs[1].snapshot.game.question.correctIndex})]);
 console.log('Live parallel answer response ms:',Date.now()-start);
 assert.ok(answers.every(v=>v.snapshot.game.phase==='review'&&v.snapshot.game.last.correct));
 const team=answers[0].snapshot.game.turn,score=answers[0].snapshot.game.teams[team].score;
 assert.equal((await action(a,'answer','question',{index:qs[0].snapshot.game.question.correctIndex},id)).snapshot.game.teams[team].score,score);
 const next=await action(a,'next','review');assert.equal(next.snapshot.game.round,1);
 assert.equal((await call(b,'poll')).snapshot.game.round,0);
 const view=await call(host,'poll');assert.equal(view.snapshot.game.race.length,2);assert.equal(view.actions.length,0);
 console.log('PASS: live Cloudflare Journey, independent guests, authenticated WebSocket, host-independent actions and duplicate protection');
}finally{if(code)await call(host,'close').catch(()=>{});}
