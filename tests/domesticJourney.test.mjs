import test from 'node:test';
import assert from 'node:assert/strict';
import {domesticJourneyStops,DOMESTIC_JOURNEYS} from '../src/utils/domesticJourney.js';
import {createGame,rollJourney} from '../src/utils/worldGameEngine.js';
import {publicGame,restoreGame} from '../src/utils/journeyRoomProtocol.js';
const pool=['jp','np','bo','kr'].flatMap(country=>Array.from({length:10},(_,i)=>({id:country+i,country,domain:'place',prompt:'Question '+i,choices:['A','B','C','D'],correctIndex:0})));
for(const [country] of DOMESTIC_JOURNEYS)test('domestic '+country+' contains rural stops and stays in country after relay',()=>{const stops=domesticJourneyStops(country);assert.ok(stops.length>=20);assert.ok(stops.some(s=>s.kind==='village'));assert.equal(new Set(stops.map(s=>s.id)).size,stops.length);assert.ok(stops.every(s=>s.country===country&&s.coordinates.every(Number.isFinite)));const game=createGame({mode:'journey',pool,limit:8,journeyCountry:country,journeyStartId:stops[0].id,journeyGoalId:stops[3].id,random:()=>.5});assert.deepEqual(game.route,[country]);assert.ok(game.pool.every(q=>q.country===country));assert.equal(game.journeyStops[game.goalIndex].id,stops[3].id);assert.deepEqual(restoreGame(publicGame(game)).journeyStops,game.journeyStops);assert.equal(rollJourney(game,1,()=>.5).question.country,country);});
test('world route retains original stops',()=>{const game=createGame({mode:'journey',pool,limit:8,random:()=>.5});assert.ok(game.route.includes('kr'));assert.ok(game.journeyStops.every(s=>!s.id.includes('-dom-')));});
