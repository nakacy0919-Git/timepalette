import {roomRequest,hashToken,validToken} from '../../../lib/journey-relay-core.js';
import {publicGame} from '../../../src/utils/journeyRoomProtocol.js';
import {isWorldGameQuestion,rollJourney} from '../../../src/utils/worldGameEngine.js';
import {raceLane,setRaceRoll,applyRaceAction,finishRaceRoll,journeyStepMs,journeyPlanStepMs} from '../../../src/utils/independentJourney.js';
import {journeyDiceCount} from '../../../src/utils/journeyRace.js';
import {journeyPresentationTiming,journeyRollLeadMs,journeyRollFinishDelay} from '../../../src/utils/journeyPresentationTiming.js';
import {TRAVEL_MODES} from '../../../src/utils/worldGameStrategy.js';

export const AUTHORITY='server-v2';
export const MAX_BANK_BYTES=12*1024*1024,MAX_BANK_CHUNKS=100,MAX_CHUNK_BYTES=160000;
const bad=(status,error)=>({status,data:{ok:false,error}});
export const isHost=(r,b)=>!!r&&validToken(b?.token)&&hashToken(b.token)===r.host;
export const live=(r,now)=>!!r&&!r.closed&&r.expires>now;
const decorate=(out,r)=>{if(!out.data?.ok||!r)return out;const data={...out.data,authority:r.authority};if(r.authority===AUTHORITY&&data.role==='host')data.snapshot=r.snapshot;return {...out,data};};
export function authorityView(r,b,now){return decorate(roomRequest(r,{op:'poll',token:b.token},now),r);}
export function checkBankChunk(r,b,now){
 if(!live(r,now))return bad(404,'room_unavailable');
 if(!isHost(r,b)||r.authority!==AUTHORITY||!r.locked||r.snapshot)return bad(403,'not_allowed');
 const {uploadId,index,count,questions}=b;
 if(typeof uploadId!=='string'||!/^[a-f0-9-]{36}$/.test(uploadId)||!Number.isInteger(count)||count<1||count>MAX_BANK_CHUNKS||!Number.isInteger(index)||index<0||index>=count||!Array.isArray(questions)||!questions.length||!questions.every(isWorldGameQuestion))return bad(400,'invalid_questions');
 const bytes=new TextEncoder().encode(JSON.stringify(questions)).length;
 if(bytes>MAX_CHUNK_BYTES)return bad(400,'invalid_questions');
 const old=r.bankUpload;
 if(old?.id===uploadId&&index<old.next&&count===old.count)return {status:200,data:{ok:true,duplicate:true}};
 const fresh=index===0&&old?.id!==uploadId;
 if(!fresh&&(!old||old.id!==uploadId||old.count!==count||old.next!==index))return bad(409,'invalid_upload');
 const total=(fresh?0:old.bytes)+bytes;
 if(total>MAX_BANK_BYTES)return bad(400,'invalid_questions');
 return {status:200,data:{ok:true},record:{...r,bankUpload:{id:uploadId,count,next:index+1,bytes:total}}};
}
export function startAuthority(r,b,bank,now){
 if(!live(r,now))return bad(404,'room_unavailable');
 if(!isHost(r,b)||r.authority!==AUTHORITY||!r.locked)return bad(403,'not_allowed');
 if(r.snapshot)return authorityView(r,b,now);
 const s=b.snapshot,g=s?.game,ids=g?.journeyStopIds,stops=b.stops,upload=r.bankUpload;
 if(!upload||upload.id!==b.uploadId||upload.next!==upload.count||!Array.isArray(bank)||!bank.length||new Set(bank.map(q=>q.id)).size!==bank.length)return bad(400,'invalid_questions');
 const countries=new Set(bank.map(q=>q.country));
 if(!g?.parallelJourney||g.phase!=='select'||g.round!==0||!Array.isArray(g.race)||g.race.length!==r.teamCount||!Array.isArray(g.teams)||g.teams.length!==r.teamCount||!g.teams.every((t,i)=>t.id===i)||!g.race.every(l=>l.phase==='select'&&l.round===0&&!l.roll&&Number.isInteger(l.limit)&&l.limit>=1&&l.limit<=50)||!Array.isArray(g.route)||!g.route.length||g.route.length>197||!Number.isInteger(g.goalIndex)||!Number.isInteger(g.startIndex)||!Array.isArray(ids)||!Array.isArray(stops)||stops.length!==ids.length||stops.length<2||stops.length>1500||g.goalIndex<0||g.goalIndex>=stops.length||g.startIndex<0||g.startIndex>=stops.length||!stops.every((p,i)=>p.id===ids[i]&&g.route.includes(p.country))||!g.route.every(c=>countries.has(c)))return bad(400,'invalid_snapshot');
 if(g.teams.some(t=>t.position!==g.startIndex)||!s.config||!['fast','slow'].includes(s.config.speed))return bad(400,'invalid_snapshot');
 const initial=roomRequest(r,{op:'publish',token:b.token,snapshot:{...s,seq:1,roll:null}},now);
 if(initial.status!==200||!initial.record)return initial;
 const next={...initial.record,authority:AUTHORITY,serverStops:stops.map(({id,country})=>({id,country})),actions:[],actionLog:[]};
 return {...authorityView(next,b,now),record:next};
}
const fullGame=(r,bank)=>({...r.snapshot.game,journeyStops:r.serverStops,pool:bank||[]});
const committed=(r,g)=>({...r,snapshot:{...r.snapshot,seq:r.snapshot.seq+1,game:publicGame(g),roll:null},actions:[]});
export function nextRollDeadline(r){
 if(r?.authority!==AUTHORITY||!r.snapshot)return null;
 const g=r.snapshot.game,speed=r.snapshot.config.speed,due=g.race.flatMap(l=>l.roll?[journeyRollFinishDelay(l.roll,journeyPlanStepMs(l.roll,speed),0)]:[]);
 return due.length?Math.min(...due):null;
}
export function settleAuthority(r,bank,now,random=Math.random){
 if(!live(r,now)||r.authority!==AUTHORITY||!r.snapshot)return r;
 const speed=r.snapshot.config.speed,delay=(plan,at)=>journeyRollFinishDelay(plan,journeyPlanStepMs(plan,speed),at);
 const due=r.snapshot.game.race.map((l,team)=>({team,plan:l.roll})).filter(x=>x.plan&&delay(x.plan,now)===0).sort((a,b)=>delay(a.plan,0)-delay(b.plan,0)||a.team-b.team);
 if(!due.length)return r;
 let g=fullGame(r,bank);
 for(const {team,plan} of due)g=finishRaceRoll(g,team,plan,random);
 return committed(r,g);
}
export function authorityAction(r,b,bank,now,random=Math.random){
 if(!live(r,now)||r.authority!==AUTHORITY||!r.snapshot)return bad(404,'room_unavailable');
 if(!validToken(b?.token))return bad(403,'invalid_token');
 const actor=r.people.find(p=>p.hash===hashToken(b.token)&&p.approved);
 if(!actor)return bad(403,'not_allowed');
 if(r.actionLog?.some(x=>x.id===b.id&&x.team===actor.team))return authorityView(r,b,now);
 const accepted=roomRequest(r,b,now);
 if(accepted.status!==200||!accepted.record)return accepted.status===200?authorityView(r,b,now):accepted;
 const g=fullGame(r,bank),lane=raceLane(g,actor.team),a=accepted.record.actions.at(-1).action;
 let next=g;
 if(a.type==='roll'){
  const travel=lane.travelEconomy?a.travel:'standard',ticket=TRAVEL_MODES[travel];
  if(!ticket||lane.teams[actor.team].money<ticket.cost||!bank?.length)return bad(409,'stale_action');
  const values=Array.from({length:journeyDiceCount(lane)},()=>1+Math.floor(random()*6));
  const proposed=rollJourney(lane,values,random,travel);if(proposed===lane)return bad(409,'stale_action');
  const plan={id:r.snapshot.seq+1,values,travel,round:lane.round,startAt:now+journeyRollLeadMs,...journeyPresentationTiming(r.snapshot.config.speed,true),stepMs:journeyStepMs(r.snapshot.config.speed),steps:proposed.moveSteps??values.reduce((a,b)=>a+b,0)+ticket.extra};
  next=setRaceRoll(g,actor.team,plan,b.id);
 }else next=applyRaceAction(g,actor.team,a,b.id,random);
 if(next===g)return bad(409,'stale_action');
 const state={...committed(r,next),actionLog:[...(r.actionLog||[]),{id:b.id,team:actor.team}].slice(-64)};
 return {...authorityView(state,b,now),record:state};
}
export function decorateAuthority(out,r){return decorate(out,out.record||r);}
