import test from 'node:test';import assert from 'node:assert/strict';
import {createIndependentRace,raceLane,setRaceRoll,finishRaceRoll,applyRaceAction} from '../src/utils/independentJourney.js';
import {createGame} from '../src/utils/worldGameEngine.js';
import {createRoom,roomRequest} from '../lib/journey-relay-core.js';
import {publicGame} from '../src/utils/journeyRoomProtocol.js';
const pool=Array.from({length:12},(_,i)=>({id:'q'+i,country:i%2?'jp':'kr',domain:'place',prompt:'Question '+i,choices:['A','B','C','D'],correctIndex:0,explanation:'Answer'}));
test('different teams roll concurrently and keep separate question states',()=>{
 let g=createIndependentRace(createGame({mode:'journey',pool,limit:8,teamCount:2,journeyStartId:'jp-0',journeyGoalId:'kr-0',random:()=>.5}));
 assert.equal(g.journeyStops[g.teams[0].position].id,'jp-0');assert.equal(g.journeyStops[g.goalIndex].id,'kr-0');
 const a={id:1,values:[1],travel:'standard',round:0,startAt:0,steps:1},b={...a,id:2,values:[2],steps:2};
 g=setRaceRoll(g,0,a,'action-1');g=setRaceRoll(g,1,b,'action-2');assert.equal(raceLane(g,0).roll.id,1);assert.equal(raceLane(g,1).roll.id,2);
 g=finishRaceRoll(g,0,a,()=>.5);assert.equal(raceLane(g,0).phase,'question');assert.equal(raceLane(g,1).roll.id,2);
 g=applyRaceAction(g,0,{type:'answer',round:0,phase:'question',index:0},'action-3',()=>.5);assert.equal(raceLane(g,0).phase,'review');
 g=finishRaceRoll(g,1,b,()=>.5);assert.equal(raceLane(g,1).phase,'question');assert.equal(raceLane(g,0).phase,'review');
 g=applyRaceAction(g,0,{type:'next',round:0,phase:'review'},'action-4');assert.equal(raceLane(g,1).round,0);assert.equal(raceLane(g,0).round,1);
});
test('relay permits separate team actions and guest sees only own lane',()=>{
 const host='a'.repeat(64),a='b'.repeat(64),b='c'.repeat(64),now=1000;let r=createRoom('123456',host,2,now,false,true);
 const req=(token,op,extra={})=>{const x=roomRequest(r,{token,op,...extra},now);if(x.record)r=x.record;return x;};
 req(a,'join',{name:'A'});req(b,'join',{name:'B'});req(host,'lock',{ids:r.people.map(p=>p.id)});
 let g=createIndependentRace(createGame({mode:'journey',pool,limit:8,teamCount:2,random:()=>.5}));g=setRaceRoll(g,0,{id:1,round:0,values:[1],steps:1,travel:'standard'},'old-action');
 assert.equal(req(host,'publish',{snapshot:{seq:1,game:publicGame(g),roll:null}}).status,200);
 assert.equal(req(a,'action',{id:'action-a1',action:{type:'roll',round:0,phase:'select',travel:'standard'}}).status,409);
 assert.equal(req(b,'action',{id:'action-b1',action:{type:'roll',round:0,phase:'select',travel:'standard'}}).status,200);
 const s=req(b,'poll').data.snapshot;assert.equal(s.game.turn,1);assert.equal(s.game.race,undefined);assert.equal(s.roll,null);
});

test('parallel Journey shares pass rule and stops at goal without affecting the other team',()=>{
 let g=createIndependentRace({...createGame({mode:'journey',pool,limit:8,teamCount:2,journeyGoalRule:'pass',random:()=>.5}),goalIndex:1});
 const plan={id:12,round:0,values:[5],steps:1,travel:'standard'};g=setRaceRoll(g,0,plan,'pass-action');g=finishRaceRoll(g,0,plan,()=>.5);
 assert.equal(g.teams[0].position,1);assert.equal(g.teams[0].arrivalRank,1);assert.equal(g.teams[1].position,0);assert.equal(g.teams[1].arrivalRank,undefined);assert.deepEqual(g.arrivals,[0]);assert.equal(raceLane(g,0).journeyGoalRule,'pass');assert.equal(publicGame(g).journeyGoalRule,'pass');
});
