import test from 'node:test';
import assert from 'node:assert/strict';
import {makeBattle,battleAction,battleView} from '../lib/battle-rush-core.js';
const deck=Array.from({length:12},(_,i)=>({id:'q'+i,prompt:'Question '+i,country:'jp',choices:['A','B','C','D'],correctIndex:0,photo:i===0?{url:'/photo.webp'}:null}));
function setup(){let s=makeBattle({deck,duration:60,hostToken:'host'},1000);const act=(token,a,now=1000,random=()=>0)=>{const out=battleAction(s,token,a,now,random);s=out.state;return out;};act('a',{type:'join',name:'A'});act('b',{type:'join',name:'B'});act('host',{type:'start'});return {act,get:()=>s};}
const input=(s,t,type,extra={})=>{const v=battleView(s,t,1000);return {type,cursor:v.own.cursor,questionId:v.question.id,...extra};};
test('host is not a player; answers hidden; independent cursors; replay rejected',()=>{const g=setup(),s=g.get();assert.equal(battleView(s,'host',1000).question,null);assert.equal(battleView(s,'a',1000).question.correctIndex,undefined);assert.equal(battleView(s,'a',1000).question.id,'q0');const ready=input(s,'a','ready');g.act('a',ready,2000);const a=input(g.get(),'a','answer',{index:0});g.act('a',a,5000);assert.equal(battleView(g.get(),'a',5000).own.score,90);assert.equal(battleView(g.get(),'b',5000).own.cursor,0);assert.equal(g.act('a',a,5001).error,'action_rejected');});
test('wrong answer gets ten; only host can extend or finish; deadline enforced',()=>{const g=setup();g.act('a',input(g.get(),'a','ready'),2000);g.act('a',input(g.get(),'a','answer',{index:2}),3000);assert.equal(battleView(g.get(),'a',3000).own.score,10);assert.equal(g.act('a',{type:'extend',seconds:60}).error,'action_rejected');g.act('host',{type:'extend',seconds:60},5000);assert.equal(g.get().deadline,121000);assert.equal(battleView(g.get(),'a',121001).phase,'finished');assert.equal(g.act('a',input(g.get(),'a','ready'),121001).error,'action_rejected');});
test('three correct opens one hidden chest; double and swap are authoritative',()=>{const g=setup();for(let i=0;i<3;i++){g.act('a',input(g.get(),'a','ready'),2000+i*1000);g.act('a',input(g.get(),'a','answer',{index:0}),2000+i*1000,()=>.4);}const v=battleView(g.get(),'a',5000);assert.equal(v.own.chest,true);assert.equal(v.own.score,300);assert.equal(v.own.chest.length,undefined);const chest=input(g.get(),'a','chest',{index:0});g.act('a',chest,5000);assert.equal(battleView(g.get(),'a',5000).own.score,600);assert.equal(g.act('a',chest,5000).error,'action_rejected');});
test('photo unavailable skip has no score; local device rotates',()=>{const g=setup();g.act('a',input(g.get(),'a','skip'),2000);assert.equal(battleView(g.get(),'a',2000).own.score,0);assert.equal(battleView(g.get(),'a',2000).own.cursor,1);let s=makeBattle({deck,duration:60,hostToken:'local',localNames:['A','B']},1000);s=battleAction(s,'local',{type:'start'},1000).state;let v=battleView(s,'local',1000);assert.equal(v.own.name,'A');s=battleAction(s,'local',input(s,'local','ready'),1000).state;s=battleAction(s,'local',input(s,'local','answer',{index:0}),1001).state;assert.equal(battleView(s,'local',1001).own.name,'B');});

test('only the host can pause, frozen time and answer speed survive resume',()=>{const g=setup();g.act('a',input(g.get(),'a','ready'),2000);assert.equal(g.act('a',{type:'pause'},3000).error,'action_rejected');g.act('host',{type:'pause'},3000);const frozen=battleView(g.get(),'a',65000);assert.equal(frozen.phase,'playing');assert.equal(frozen.pausedAt,3000);assert.equal(g.act('a',{type:'answer',cursor:0,questionId:'q0',index:0},65000).error,'action_rejected');g.act('host',{type:'resume'},65000);assert.equal(g.get().deadline,123000);g.act('a',input(g.get(),'a','answer',{index:0}),67000);assert.equal(battleView(g.get(),'a',67000).own.score,90);});
test('swap updates both points and sorted ranks with a public event sequence',()=>{const g=setup();for(let i=0;i<3;i++){g.act('a',input(g.get(),'a','ready'),2000+i*1000);g.act('a',input(g.get(),'a','answer',{index:0}),2000+i*1000,()=>.99);}g.act('a',input(g.get(),'a','chest',{index:0}),6000);const v=battleView(g.get(),'host',6000);assert.equal(v.players[0].name,'B');assert.equal(v.players[0].score,300);assert.equal(v.event.effect,'swap');assert.equal(v.event.target,'B');assert.ok(v.event.sequence);});

test('host groups participants, balances late joins, and ranks by average without dropping zero scores',()=>{
 let s=makeBattle({deck,duration:60,hostToken:'host'},1000);
 const act=(t,a,now=1000)=>{const out=battleAction(s,t,a,now,()=>0);s=out.state;return out;};
 act('a',{type:'join',name:'A'});act('b',{type:'join',name:'B'});
 assert.equal(act('a',{type:'configure_groups',count:2}).error,'action_rejected');
 act('host',{type:'configure_groups',count:2});act('c',{type:'join',name:'C'});
 assert.equal(battleView(s,'c',1000).own.group,0);
 assert.equal(act('a',{type:'assign_group',slot:0,group:1}).error,'action_rejected');
 act('host',{type:'assign_group',slot:1,group:0});
 assert.equal(act('host',{type:'start'}).error,'action_rejected');
 act('host',{type:'assign_group',slot:1,group:1});
 act('host',{type:'start'});
 assert.equal(act('host',{type:'assign_group',slot:1,group:0}).error,'action_rejected');
 for(const t of ['a','b']){act(t,input(s,t,'ready'),2000);act(t,input(s,t,'answer',{index:0}),2000);}
 const v=battleView(s,'host',3000);
 assert.deepEqual(v.groups.map(g=>[g.name,g.members,g.score,g.rank]),[['TEAM B',1,100,1],['TEAM A',2,50,2]]);
 assert.equal(v.players.length,3);assert.equal(v.players.find(p=>p.name==='C').attempts,0);
 act('host',{type:'finish'},3000);
 assert.deepEqual(battleView(s,'c',3000).groups,v.groups);
});
test('equal team average shares first place; individual and legacy rooms remain compatible',()=>{
 const g=setup(),s=g.get();assert.deepEqual(battleView(s,'host',1000).groups,[]);
 let room=makeBattle({deck,duration:60,hostToken:'host'},1000);
 for(const t of ['a','b'])room=battleAction(room,t,{type:'join',name:t},1000).state;
 room=battleAction(room,'host',{type:'configure_groups',count:2},1000).state;
 assert.deepEqual(battleView(room,'host',1000).groups.map(x=>x.rank),[1,1]);
});
