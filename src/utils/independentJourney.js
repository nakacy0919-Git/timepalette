import {advanceGame,answerGame,buySouvenir,rollJourney} from './worldGameEngine.js';
import {journeyPositionAt} from './journeyRace.js';
import {journeyMovementStartAt} from './journeyPresentationTiming.js';
const fields=['round','used','history','phase','question','target','dice','diceFaces','travel','journeySkipped','arrivalEvent','moveSteps','last','answers','skipped'];
const pick=g=>Object.fromEntries(fields.map(k=>[k,g[k]??null]));
export const journeyStepMs=speed=>speed==='fast'?130:650;
// Old in-flight plans still use their original timing until the next roll.
export const journeyPlanStepMs=(plan,speed)=>Number.isFinite(plan?.stepMs)&&plan.stepMs>=100&&plan.stepMs<=1500?plan.stepMs:plan?(speed==='fast'?230:1250):journeyStepMs(speed);
export function createIndependentRace(game){
 if(game.mode!=='journey')throw Error('Journey required');
 return {...game,parallelJourney:true,race:game.teams.map(()=>({...pick(game),limit:Math.floor(game.limit/game.teams.length),roll:null,actionId:null})),teams:game.teams.map(t=>({...t,raceStatus:'select'}))};
}
export function raceLane(game,team){const lane=game.race?.[team];return lane?{...game,...lane,turn:team}:null;}
export function setRaceRoll(game,team,plan,actionId){
 if(!game.race?.[team]||game.race[team].roll)return game;
 return {...game,race:game.race.map((l,i)=>i===team?{...l,roll:plan,actionId}:l),teams:game.teams.map(t=>t.id===team?{...t,raceStatus:'moving'}:t)};
}
export function mergeRaceLane(game,team,next,actionId){
 const old=game.race[team],race=game.race.map((l,i)=>i===team?{...pick(next),limit:old.limit,roll:null,actionId}:l);
 const teams=game.teams.map(t=>t.id===team?{...next.teams[team],raceStatus:next.phase}:t),finished=race.every(l=>l.phase==='finished');
 return {...game,race,teams,arrivals:next.arrivals||game.arrivals,round:race.reduce((n,l)=>n+l.round,0),history:finished?race.flatMap(l=>l.history):[],phase:finished?'finished':'select',question:null};
}
export function applyRaceAction(game,team,action,actionId,random=Math.random){
 const lane=raceLane(game,team);if(!lane||lane.roll||lane.phase!==action.phase||lane.round!==action.round)return game;
 let next=lane;
 if(action.type==='answer'){
  next=answerGame(lane,action.index,random);
  if(next!==lane&&next.last?.card?.skip)next={...next,last:{...next.last,card:{...next.last.card,description:'ひと休みして次の旅へ！'}},teams:next.teams.map(t=>t.id===team?{...t,skip:0}:t)};
 }else if(action.type==='buy')next=buySouvenir(lane,action.item);
 else if(action.type==='next')next=advanceGame(lane.teams[team].arrivalRank?{...lane,limit:lane.round+1}:lane);
 else return game;
 return next===lane?game:mergeRaceLane(game,team,next,actionId);
}
export function finishRaceRoll(game,team,plan,random=Math.random){
 const lane=raceLane(game,team);if(!lane||lane.roll?.id!==plan.id)return game;
 const next=rollJourney(lane,plan.values,random,plan.travel);
 if(next===lane)return {...game,race:game.race.map((l,i)=>i===team?{...l,roll:null}:l),teams:game.teams.map(t=>t.id===team?{...t,raceStatus:'select'}:t)};
 return mergeRaceLane(game,team,next,lane.actionId);
}
export function raceDisplayTeams(game,now,speed){
 return game.teams.map(t=>{const roll=game.race?.[t.id]?.roll;if(!roll)return t;
 const moveAt=journeyMovementStartAt(roll);
 const steps=now<moveAt?0:Math.min(roll.steps,Math.floor((now-moveAt)/journeyPlanStepMs(roll,speed))+1);
 return {...t,position:journeyPositionAt(game,t,steps)};
 });
}
