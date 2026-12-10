import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,rollJourney,answerGame,advanceGame,buySouvenir,standings} from '../src/utils/worldGameEngine.js';
import {journeyDiceCount,journeyRemaining,journeyDirection,journeyPositionAt,journeyAnimationSteps} from '../src/utils/journeyRace.js';
import {publicGame,restoreGame} from '../src/utils/journeyRoomProtocol.js';
const random=()=>.5;
const pool=Array.from({length:20},(_,i)=>({id:'q'+i,country:'jp',domain:'place',prompt:'Question',choices:['one','two','three','four'],correctIndex:0,explanation:'one'}));
const start=()=>createGame({mode:'journey',pool,limit:12,teamCount:2,travelEconomy:true,random});
test('goal is not the start, stays within selected route, and synchronizes',()=>{const g=start();assert.ok(g.goalIndex>0&&g.goalIndex<g.journeyStops.length);assert.equal(g.journeyStops[0].label,'札幌');assert.equal(journeyRemaining(g,g.teams[0]),g.goalIndex);const copy=restoreGame(publicGame(g));assert.equal(copy.goalIndex,g.goalIndex);assert.equal(journeyRemaining(copy,copy.teams[0]),g.goalIndex);});
test('exact arrival rewarded once; final sale totals retained',()=>{let g={...start(),goalIndex:2};assert.equal(journeyAnimationSteps(g,2),2);g=rollJourney(g,2,random);assert.equal(g.teams[0].position,2);assert.equal(g.teams[0].arrivalRank,1);assert.equal(g.teams[0].money,1500);g=answerGame(g,g.question.correctIndex,random);g=buySouvenir(g,'postcard');g=advanceGame(g);g=rollJourney(g,2,random);assert.equal(g.teams[1].arrivalRank,2);assert.equal(g.teams[1].arrivalBonus,1150);g=answerGame(g,-1,random);g=advanceGame(g);assert.equal(g.phase,'finished');assert.equal(g.teams[0].souvenirSale,100);assert.equal(g.teams[0].money,1800);assert.equal(g.teams[1].money,1200);assert.equal(standings(g)[0].id,0);});
test('express adds one die, rest skips next turn, lucky adds cash',()=>{let g={...start(),goalIndex:10};g=rollJourney(g,1,random);g=answerGame(g,-1,()=>.05);assert.equal(g.teams[0].extraDice,1);g=advanceGame(g);g=rollJourney(g,1,random);g=answerGame(g,-1,()=>.15);assert.equal(g.teams[1].skip,1);g=advanceGame(g);assert.equal(journeyDiceCount(g),2);assert.equal(rollJourney(g,[1],random),g);g=rollJourney(g,[1,1],random);assert.equal(g.teams[0].extraDice,0);g=answerGame(g,-1,()=>.2);assert.equal(g.teams[0].money,300);g=advanceGame(g);assert.equal(g.turn,0);assert.equal(g.teams[1].skip,0);assert.equal(g.skipped.length,1);});

test('overshoot travels full roll, reverses next turn, and only exact landing awards arrival',()=>{
 let g={...start(),goalIndex:3}; const n=g.journeyStops.length;
 assert.equal(journeyAnimationSteps(g,5),5);
 g=rollJourney(g,5,random);assert.equal(g.teams[0].position,5);assert.equal(g.teams[0].arrivalRank,undefined);assert.equal(g.teams[0].money,0);
 assert.equal(journeyRemaining(g,g.teams[0]),2);assert.equal(journeyDirection(g,g.teams[0]),-1);
 const snapshot=restoreGame(publicGame(g));assert.equal(journeyDirection(snapshot,snapshot.teams[0]),-1);
 g={...g,phase:'select',turn:0};assert.equal(journeyPositionAt(g,g.teams[0],2),3);
 g=rollJourney(g,4,random);assert.equal(g.teams[0].position,1);assert.equal(g.teams[0].arrivalRank,undefined);assert.equal(journeyDirection(g,g.teams[0]),1);assert.equal(journeyRemaining(g,g.teams[0]),2);
 g=rollJourney({...g,phase:'select',turn:0},2,random);assert.equal(g.teams[0].position,3);assert.equal(g.teams[0].arrivalRank,1);assert.equal(g.teams[0].money,1500);
});
test('paid extra movement is included and an exhausted country never changes exact landing',()=>{
 let g={...start(),goalIndex:2,used:pool.map(q=>q.id)};g.teams[0].money=200;
 g=rollJourney(g,1,random,'rail');assert.equal(g.teams[0].position,2);assert.equal(g.teams[0].arrivalRank,1);assert.equal(g.teams[0].money,1600);assert.equal(g.moveSteps,2);assert.equal(g.question.country,g.journeyStops[2].country);
});

test('pass rule clamps actual and animated movement to goal, including paid extra movement',()=>{
 let g={...createGame({mode:'journey',pool,limit:12,teamCount:2,travelEconomy:true,journeyGoalRule:'pass',random}),goalIndex:3};
 assert.equal(g.journeyGoalRule,'pass');assert.equal(restoreGame(publicGame(g)).journeyGoalRule,'pass');assert.equal(journeyAnimationSteps(g,5),3);
 const short=rollJourney(g,2,random);assert.equal(short.teams[0].position,2);assert.equal(short.teams[0].arrivalRank,undefined);
 const exact=rollJourney(g,3,random);assert.equal(exact.teams[0].arrivalRank,1);
 g=rollJourney(g,5,random);assert.equal(g.teams[0].position,3);assert.equal(g.teams[0].goalOffset,0);assert.equal(g.teams[0].arrivalRank,1);assert.equal(g.teams[0].money,1500);assert.equal(g.moveSteps,3);assert.equal(g.question.country,g.journeyStops[3].country);
 const paid={...start(),journeyGoalRule:'pass',goalIndex:1};paid.teams[0].money=200;
 assert.equal(journeyAnimationSteps(paid,2,1),1);const p=rollJourney(paid,2,random,'rail');assert.equal(p.teams[0].position,1);assert.equal(p.teams[0].money,1600);
});
test('pass rule preserves wraparound goal and defaults old settings to exact',()=>{
 const g=start();assert.equal(g.journeyGoalRule,'exact');const n=g.journeyStops.length;
 const team={...g.teams[0],position:n-1};const wrap={...g,journeyGoalRule:'pass',goalIndex:1,teams:[team,g.teams[1]]};
 assert.equal(journeyAnimationSteps(wrap,6),2);const next=rollJourney(wrap,6,random);assert.equal(next.teams[0].position,1);assert.equal(next.teams[0].arrivalRank,1);
 const legacy={...g,goalIndex:1};delete legacy.journeyGoalRule;assert.equal(journeyAnimationSteps(legacy,3),3);assert.equal(rollJourney(legacy,3,random).teams[0].arrivalRank,undefined);
});
