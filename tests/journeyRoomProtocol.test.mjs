import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,rollJourney} from '../src/utils/worldGameEngine.js';
import {roomCode,publicGame,restoreGame,acceptsJourneyAction,applyJourneyAction} from '../src/utils/journeyRoomProtocol.js';
const pool=Array.from({length:8},(_,i)=>({id:'q'+i,country:'jp',domain:'place',prompt:'Question '+i,choices:['A','B','C','D'],correctIndex:0,explanation:'A'}));
const game=()=>createGame({mode:'journey',pool,limit:4,teamCount:2,travelEconomy:true,random:()=>.4});
test('room code is exactly six digits',()=>{for(let i=0;i<100;i++)assert.match(roomCode(),/^\d{6}$/);});
test('public snapshot strips question bank and reconstructs identical route',()=>{
 const g=game(),snapshot=publicGame(g);
 assert.ok(!('pool' in snapshot));assert.ok(!('deck' in snapshot));
 assert.deepEqual(restoreGame(JSON.parse(JSON.stringify(snapshot))).journeyStops,g.journeyStops);
});
test('host accepts only current team, round and phase; duplicate answer cannot score',t=>{
 // Reward cards are random in production; keep this duplicate-answer test deterministic.
 t.mock.method(Math,'random',()=>.5);
 let g=rollJourney(game(),1,()=>.4),action={type:'answer',round:0,phase:'question',index:g.question.correctIndex};
 assert.equal(acceptsJourneyAction(g,action,1),false);
 assert.equal(applyJourneyAction(g,action,1),g);
 g=applyJourneyAction(g,action,0);assert.equal(g.teams[0].money,300);
 assert.equal(applyJourneyAction(g,action,0),g);
 g=applyJourneyAction(g,{type:'next',round:0,phase:'review'},0);
 assert.equal(g.turn,1);assert.equal(g.round,1);
 assert.equal(applyJourneyAction(g,action,0),g);
});

import {collectCheckins} from '../src/utils/journeyCheckin.js';
import {readFileSync} from 'node:fs';
test('check-in welcomes only newly approved IDs, handles simultaneous joins, removal and a new room',()=>{let seen={code:null,ids:new Set()};const a={id:1,name:'A'},b={id:2,name:'B'},c={id:3,name:'C'};let out=collectCheckins(seen,'123456',[a]);assert.deepEqual(out.fresh,[a]);seen=out.seen;out=collectCheckins(seen,'123456',[a]);assert.deepEqual(out.fresh,[]);out=collectCheckins(out.seen,'123456',[a,b,c]);assert.deepEqual(out.fresh,[b,c]);out=collectCheckins(out.seen,'123456',[c,b]);assert.deepEqual(out.fresh,[]);out=collectCheckins(out.seen,'123456',[c,b,{id:4,name:'A'}]);assert.deepEqual(out.fresh,[{id:4,name:'A'}]);out=collectCheckins(out.seen,'654321',[a]);assert.deepEqual(out.fresh,[a]);});
test('host lobby preserves start guard and roster callbacks and keeps animation local',()=>{const ui=readFileSync(new URL('../src/components/world-games/JourneyRoomLobby.jsx',import.meta.url),'utf8'),css=readFileSync(new URL('../src/components/world-games/journeyCheckin.css',import.meta.url),'utf8');assert.ok(ui.includes('onStart(approved)'));assert.ok(ui.includes('approved.length>=2'));assert.ok(ui.includes('disabled={busy||!ready}'));assert.ok(ui.includes('remove(p.id)'));assert.ok(ui.includes('approve(p.id)'));assert.ok(ui.includes('mascotFor(p.mascot,team).id'));assert.ok(ui.includes('collectCheckins'));assert.ok(css.includes('pointer-events:none'));assert.ok(css.includes('prefers-reduced-motion'));assert.ok(!ui.includes('fetch('));});
