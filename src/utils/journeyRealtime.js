import {rollJourney,shuffleOptions} from './worldGameEngine.js';
import {journeyDiceCount,journeyRemaining} from './journeyRace.js';
import {TRAVEL_MODES} from './worldGameStrategy.js';
export const EVENTS=[
 {id:'delay',label:'悪天候で欠航！',icon:'⛈️',description:'救済クイズで代替便を手配'},
 {id:'luggage',label:'荷物が行方不明！',icon:'🧳',description:'救済クイズで荷物を取り戻そう'},
 {id:'passport',label:'パスポートのトラブル！',icon:'🛂',description:'救済クイズで旅を再開'},
 {id:'connection',label:'乗り継ぎに失敗！',icon:'🚉',description:'救済クイズで次の便を確保'}
];
export function createRealtimeJourney(game,{seconds=30,minutes=15,now=Date.now()}={}){
 return {...game,realtime:true,phase:'select',seconds:[15,30,60].includes(seconds)?seconds:30,endsAt:now+minutes*60000,lanes:game.teams.map(()=>({phase:'select',round:0,used:[],question:null,last:null,deadline:null,event:null,lastActionId:null})),limit:game.limit};
}
export function realtimeRank(game){
 return [...game.teams].sort((a,b)=>(a.arrivalRank||Infinity)-(b.arrivalRank||Infinity)||journeyRemaining(game,a)-journeyRemaining(game,b)||b.score-a.score||b.money-a.money||a.id-b.id);
}
export function expireRealtime(game,now=Date.now()){
 return game?.realtime&&game.phase!=='finished'&&now>=game.endsAt?{...game,phase:'finished'}:game;
}
function changed(game,id,lane,teams=game.teams,extra={}){
 const lanes=game.lanes.map((l,i)=>i===id?lane:l);
 return {...game,...extra,lanes,teams,phase:lanes.every(l=>l.phase==='finished')?'finished':'select'};
}
export function realtimeAction(game,action,id,random=Math.random,now=Date.now(),actionId=null){
 if(!game?.realtime||game.phase==='finished'||!Number.isInteger(id)||!game.lanes[id])return game;
 if(now>=game.endsAt)return expireRealtime(game,now);
 const lane=game.lanes[id],team=game.teams[id];
 if(action.round!==lane.round||action.phase!==lane.phase)return game;
 const patch=(l,teams=game.teams,extra={})=>changed(game,id,{...l,lastActionId:actionId},teams,extra);
 const updateTeam=fn=>game.teams.map(t=>t.id===id?fn(t):t);
 if(action.type==='roll'&&lane.phase==='select'){
  const travel=game.travelEconomy?action.travel:'standard';
  if(!Object.hasOwn(TRAVEL_MODES,travel)||team.money<TRAVEL_MODES[travel].cost)return game;
  const view={...game,turn:id,phase:'select',used:lane.used,question:null};
  const values=Array.from({length:journeyDiceCount(view)},()=>1+Math.floor(random()*6));
  const next=rollJourney(view,values,random,travel);
  if(next===view||!next.question)return patch({...lane,phase:'finished'});
  return patch({...lane,phase:'question',question:next.question,deadline:now+game.seconds*1000,openedAt:now,dice:values,last:null,event:null},next.teams,{arrivals:next.arrivals});
 }
 if(action.type==='answer'&&['question','rescue'].includes(lane.phase)&&Number.isInteger(action.index)&&action.index>=-1&&action.index<=3){
  const index=now>lane.deadline?-1:action.index,correct=index===lane.question.correctIndex, rescue=lane.phase==='rescue';
  if(rescue){
   return patch({...lane,phase:'rescueReview',last:{correct,index,rescue:true,reward:correct?100:0},deadline:null,used:[...new Set([...lane.used,lane.question.id])]},updateTeam(t=>({...t,money:Math.max(0,t.money+(correct?100:-100)),score:t.score+(correct?100:0),attempts:t.attempts+1,correctCount:t.correctCount+Number(correct)})));
  }
  const fast=correct&&now-lane.openedAt<=Math.min(10000,game.seconds*500),event=(!correct||random()<.18)?EVENTS[Math.floor(random()*EVENTS.length)]:null,lucky=correct&&!event&&random()<.12;
  const reward=(correct?300:50)+(lucky?200:0);
  return patch({...lane,phase:'review',deadline:null,event,last:{correct,index,fast,lucky,reward},used:[...new Set([...lane.used,lane.question.id])]},updateTeam(t=>{const streak=correct?t.streak+1:0;return {...t,score:t.score+(correct?100:0),money:t.money+reward,extraDice:fast?1:0,attempts:t.attempts+1,correctCount:t.correctCount+Number(correct),streak,bestStreak:Math.max(t.bestStreak,streak),visits:[...new Set([...t.visits,lane.question.country])]};}));
 }
 if(action.type==='next'&&['review','rescueReview'].includes(lane.phase)){
  if(lane.phase==='review'&&lane.event){
   const candidates=game.pool.filter(q=>q.country===lane.question.country&&q.id!==lane.question.id&&!lane.used.includes(q.id));
   const q=candidates.length?candidates[Math.floor(random()*candidates.length)]:lane.question;
   return patch({...lane,phase:'rescue',question:shuffleOptions(q,random),openedAt:now,deadline:now+game.seconds*1000,last:null});
  }
  return patch({...lane,round:lane.round+1,phase:team.arrivalRank?'finished':'select',question:null,deadline:null,last:null,event:null});
 }
 return game;
}
