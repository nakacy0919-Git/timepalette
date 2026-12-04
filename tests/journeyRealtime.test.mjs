import test from 'node:test';
import assert from 'node:assert/strict';
import {createRealtimeJourney,realtimeAction,expireRealtime,realtimeRank} from '../src/utils/journeyRealtime.js';
import {createRoom,roomRequest} from '../lib/journey-relay-core.js';
const q=(id)=>({id,country:'jp',domain:'time',prompt:'Quiz '+id,choices:['A','B','C','D'],correctIndex:0,explanation:'A'});
const setup=()=>createRealtimeJourney({mode:'journey',phase:'select',route:['jp'],journeyStops:Array.from({length:5},(_,i)=>({country:'jp',id:'jp-'+i,label:'Stop '+i})),goalIndex:3,limit:10,round:0,turn:0,arrivals:[],pool:[q('a'),q('b'),q('c')],used:[],history:[],diceCount:1,travelEconomy:false,teams:[0,1].map(id=>({id,name:'Team '+id,color:'#123456',money:0,position:0,score:0,attempts:0,correctCount:0,streak:0,bestStreak:0,visits:[],souvenirs:[]}))},{seconds:30,minutes:15,now:1000});
const act=(g,team,type,extra={},random=()=>.1,now=2000)=>realtimeAction(g,{type,round:g.lanes[team].round,phase:g.lanes[team].phase,...extra},team,random,now);
test('independent rolls, stale and unauthorized actions, fast answer',()=>{
 let g=setup();const initial=g;
 g=act(g,0,'roll',{travel:'standard'});assert.equal(g.lanes[0].phase,'question');assert.equal(g.lanes[1].phase,'select');assert.equal(g.teams[0].position,1);assert.equal(g.teams[1].position,0);
 g=act(g,1,'roll',{travel:'standard'});assert.equal(g.lanes[1].phase,'question');assert.equal(g.lanes[0].phase,'question');
 assert.equal(realtimeAction(g,{type:'roll',phase:'select',round:0,travel:'standard'},0,()=>.1,2500),g);
 assert.equal(realtimeAction(g,{type:'roll',phase:'select',round:0,travel:'standard'},9,()=>.1,2500),g);
 g=act(g,0,'answer',{index:g.lanes[0].question.correctIndex},()=>.9,5000);
 assert.equal(g.teams[0].extraDice,1);assert.equal(g.lanes[0].last.fast,true);assert.equal(g.lanes[1].phase,'question');assert.equal(initial.teams[0].position,0);
 g=act(g,0,'next',{},()=>.9,6000);assert.equal(g.lanes[0].phase,'select');assert.equal(g.lanes[0].round,1);assert.equal(g.lanes[1].round,0);
});
test('wrong answer, trouble, rescue and failure never impose a waiting turn',()=>{
 let g=act(setup(),0,'roll',{travel:'standard'});
 const wrong=(g.lanes[0].question.correctIndex+1)%4;
 g=act(g,0,'answer',{index:wrong},()=>.1,3000);assert.ok(g.lanes[0].event);assert.equal(g.lanes[0].phase,'review');
 g=act(g,0,'next',{},()=>.1,4000);assert.equal(g.lanes[0].phase,'rescue');
 const rescueIndex=g.lanes[0].question.correctIndex;
 const recovered=act(g,0,'answer',{index:rescueIndex},()=>.1,5000);assert.equal(recovered.lanes[0].last.correct,true);
 const failed=act(g,0,'answer',{index:(rescueIndex+1)%4},()=>.1,5000);assert.equal(failed.lanes[0].last.correct,false);assert.ok(failed.teams[0].money>=0);
 for(const result of [recovered,failed]){const next=act(result,0,'next',{},()=>.1,6000);assert.equal(next.lanes[0].phase,'select');assert.equal(next.lanes[1].phase,'select');}
});
test('timeout, shared deadline, exact arrival and rank',()=>{
 let g=act(setup(),0,'roll',{travel:'standard'});
 g=act(g,0,'answer',{index:g.lanes[0].question.correctIndex},()=>.9,33000);assert.equal(g.lanes[0].last.correct,false);assert.equal(g.lanes[0].last.index,-1);
 assert.equal(expireRealtime(g,1000+15*60000).phase,'finished');
 let arrived=act(setup(),1,'roll',{travel:'standard'},()=>.4,2000);assert.equal(arrived.teams[1].arrivalRank,1);
 arrived=act(arrived,1,'answer',{index:arrived.lanes[1].question.correctIndex},()=>.9,3000);
 arrived=act(arrived,1,'next',{},()=>.9,4000);assert.equal(arrived.lanes[1].phase,'finished');assert.equal(arrived.lanes[0].phase,'select');assert.equal(realtimeRank(arrived)[0].id,1);
});
test('room accepts independent guests and rejects stale lane actions; other questions are hidden',()=>{
 const host='a'.repeat(64),a='b'.repeat(64),b='c'.repeat(64);let r=createRoom('123456',host,null,1000,false,true);
 const request=(token,body,now=2000)=>{const out=roomRequest(r,{token,...body},now);if(out.record)r=out.record;return out;};
 assert.equal(request(a,{op:'join',name:'A'}).status,200);assert.equal(request(b,{op:'join',name:'B'}).status,200);
 assert.equal(request(host,{op:'lock',ids:[1,2]}).status,200);
 const game=setup();delete game.pool;delete game.journeyStops;
 assert.equal(request(host,{op:'publish',snapshot:{seq:1,game}}).status,200);
 const roll={type:'roll',phase:'select',round:0,travel:'standard'};
 assert.equal(request(a,{op:'action',id:'action-a1',action:roll}).status,200);
 assert.equal(request(b,{op:'action',id:'action-b1',action:roll}).status,200);
 assert.equal(request(a,{op:'action',id:'action-a2',action:roll}).status,409);
 const next={...game,lanes:game.lanes.map((l,i)=>({...l,phase:'question',question:q('q'+i),deadline:32000}))};
 assert.equal(request(host,{op:'publish',snapshot:{seq:2,game:next}}).status,200);
 const view=request(a,{op:'poll'}).data.snapshot.game;
 assert.equal(view.lanes[0].question.correctIndex,undefined);assert.equal(view.lanes[0].question.explanation,undefined);assert.equal(view.lanes[1].question,undefined);
 assert.equal(request(a,{op:'action',id:'action-a3',action:roll}).status,409);
});
