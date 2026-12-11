import {useEffect,useRef,useState} from 'react';
import {raceLane,setRaceRoll,applyRaceAction,finishRaceRoll,journeyStepMs} from '../../utils/independentJourney.js';
import {connectRoomSignal} from '../../utils/roomSignalClient.js';
// Public endpoint, not a credential. Only the deployed TimePalette origins use it by default.
const LIVE_JOURNEY_ORIGINS=new Set(['https://timepalette.pic-speak-story.com','https://timepalette.vercel.app']);
const liveJourney=typeof window!=='undefined'&&LIVE_JOURNEY_ORIGINS.has(window.location.origin);
const JOURNEY_ENDPOINT=(import.meta.env.VITE_WORLD_JOURNEY_API_URL||(liveJourney?'https://timepalette-journey-api.nakacy0919.workers.dev':'')).replace(/\/$/,'');
import {rollJourney} from '../../utils/worldGameEngine.js';
import {journeyDiceCount} from '../../utils/journeyRace.js';
import {journeyPresentationTiming,journeyRollLeadMs,journeyRollFinishDelay} from '../../utils/journeyPresentationTiming.js';
import {TRAVEL_MODES} from '../../utils/worldGameStrategy.js';
import {publicGame,restoreGame,acceptsJourneyAction,applyJourneyAction} from '../../utils/journeyRoomProtocol.js';

const messages={name_required:'チーム名を入力してください。',roster_changed:'参加チームが変わりました。確認して再度開始してください。',room_unavailable:'ルームが終了したか、コードが違います。',room_full:'参加枠が満員です。ホストに空き枠を確認してください。',room_started:'ゲームがすでに開始されています。',room_not_ready:'参加者を確認してください。',stale_action:'ゲームの進行が更新されました。',relay_unavailable:'通信サービスに接続できません。再試行してください。'};
const SERVER_AUTHORITY='server-v2';
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
async function request(op,session,extra={}){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(JOURNEY_ENDPOINT?JOURNEY_ENDPOINT+'/room':'/api/journey-room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...session,...extra}),signal:controller.signal,cache:'no-store'});
  const data=await response.json();if(!response.ok||!data.ok){const e=Error(messages[data.error]||'通信に失敗しました。再試行してください。');e.status=response.status;e.code=data.error;throw e;}
  return data;
 }finally{clearTimeout(timer);}
}
export function useJourneyRoom({game,setGame,config,onGuestGame}){
 const [room,setRoom]=useState(null),[notice,setNotice]=useState(''),[roll,setRoll]=useState(null),[busy,setBusy]=useState(false);
 const raceTimers=useRef(new Map());
 const clearRaceTimers=()=>{for(const t of raceTimers.current.values())clearTimeout(t);raceTimers.current.clear();};
 const signalRef=useRef(null),pollRunning=useRef(false),pollAgain=useRef(false);
 const session=useRef(null),epoch=useRef(0),roomRef=useRef(null),gameRef=useRef(game),configRef=useRef(config),guestRef=useRef(onGuestGame),rollRef=useRef(null),timer=useRef(null),pollTimer=useRef(null),seq=useRef(0),guestSeq=useRef(-1),seen=useRef(new Map()),publishedSeq=useRef(0),publishedGame=useRef(null),guestGame=useRef(null),pending=useRef(null),publishing=useRef(false),acting=useRef(false),afterPublish=useRef(null),submitted=useRef(null),lastAction=useRef(null);
 gameRef.current=game;configRef.current=config;guestRef.current=onGuestGame;
 const update=value=>{const previous=roomRef.current;roomRef.current=value;if(JSON.stringify(previous)!==JSON.stringify(value))setRoom(value);};
 const reset=()=>{
  epoch.current++;clearRaceTimers();signalRef.current?.close();signalRef.current=null;pollRunning.current=false;pollAgain.current=false;clearTimeout(timer.current);clearTimeout(pollTimer.current);session.current=null;rollRef.current=null;pending.current=null;afterPublish.current=null;submitted.current=null;lastAction.current=null;publishing.current=false;acting.current=false;seen.current.clear();publishedSeq.current=0;publishedGame.current=null;guestGame.current=null;guestSeq.current=-1;seq.current=0;
  setRoll(null);update(null);setNotice('');setBusy(false);
 };
 const close=()=>{const s=session.current,r=roomRef.current;if(s)request(r?.role==='host'?'close':'leave',s).catch(()=>{});reset();};
 useEffect(()=>()=>{const s=session.current,r=roomRef.current;if(s&&!(r?.role==='host'&&r.authority===SERVER_AUTHORITY))request(r?.role==='host'?'close':'leave',s).catch(()=>{});epoch.current++;clearRaceTimers();signalRef.current?.close();clearTimeout(timer.current);clearTimeout(pollTimer.current);},[]);
 const fail=message=>{setNotice(message);if(roomRef.current)update({...roomRef.current,status:'error'});};
 const applyView=data=>{
  if(!session.current)return;
  update({role:data.role,code:data.code,status:data.status,people:data.people||[],teamCount:data.teamCount,hostPlays:data.hostPlays!==false,dynamic:!!data.dynamic,locked:!!data.locked,team:data.team,authority:data.authority||roomRef.current?.authority});
  setNotice('');
  if((data.role==='guest'||data.authority===SERVER_AUTHORITY&&data.role==='host')&&data.snapshot&&data.snapshot.seq>guestSeq.current){
   const s=data.snapshot;guestSeq.current=s.seq;const w=submitted.current;if(w&&(s.actionId===w.id||s.roll||s.game.round!==w.round||s.game.phase!==w.phase||s.game.turn!==w.turn)){submitted.current=null;setBusy(false);}rollRef.current=s.roll;setRoll(s.roll);const restored=restoreGame(s.game,guestGame.current);guestGame.current=restored;guestRef.current(restored,s.config);
  }
 };
 const snapshot=()=>({seq:++seq.current,game:publicGame(gameRef.current),config:configRef.current,roll:rollRef.current,actionId:lastAction.current});
 const flush=async()=>{
  if(publishing.current||!pending.current||!session.current)return;
  const id=epoch.current,s=session.current;publishing.current=true;
  try{
   while(pending.current&&epoch.current===id){
    const next=pending.current;await request('publish',s,{snapshot:next});
    if(epoch.current!==id)return;
    publishedSeq.current=Math.max(publishedSeq.current,next.seq);if(pending.current===next)pending.current=null;
    if(next.roll&&afterPublish.current?.id===next.roll.id){const done=afterPublish.current.run;afterPublish.current=null;done();}
   }
  }catch(e){if(epoch.current===id)setNotice('同期を再試行中…');}
  finally{if(epoch.current===id)publishing.current=false;}
 };
 const publish=()=>{if(roomRef.current?.role==='host'&&roomRef.current.authority!==SERVER_AUTHORITY&&gameRef.current){publishedGame.current=gameRef.current;pending.current=snapshot();void flush();}};
 useEffect(()=>{if(roomRef.current?.role==='host'&&game&&publishedGame.current!==game)publish();},[game]);
 const actHost=(action,team=null,id=null)=>{
  const g=gameRef.current;
  if(g?.race){
   const lane=raceLane(g,team);if(!lane||lane.roll||lane.phase!==action.phase||lane.round!==action.round||lane.actionId===id)return;
   const commit=next=>{if(next===gameRef.current)return;gameRef.current=next;setGame(next);publish();};
   if(action.type==='roll'){
    const travel=lane.travelEconomy?action.travel:'standard',ticket=TRAVEL_MODES[travel];if(!ticket||lane.teams[team].money<ticket.cost||lane.phase!=='select')return;
    const values=Array.from({length:journeyDiceCount(lane)},()=>1+Math.floor(Math.random()*6));const proposed=rollJourney(lane,values,Math.random,travel);if(proposed===lane)return;
    const plan={id:++seq.current,values,travel,round:lane.round,startAt:Date.now()+journeyRollLeadMs,...journeyPresentationTiming(configRef.current.speed,true),steps:proposed.moveSteps??values.reduce((a,b)=>a+b,0)+ticket.extra};
    commit(setRaceRoll(g,team,plan,id));const e=epoch.current;
    raceTimers.current.set(team,setTimeout(()=>{raceTimers.current.delete(team);if(e===epoch.current)commit(finishRaceRoll(gameRef.current,team,plan));},journeyRollFinishDelay(plan,journeyStepMs(configRef.current.speed))));
   }else commit(applyRaceAction(g,team,action,id));
   return;
  }
  if(rollRef.current||!acceptsJourneyAction(g,action,team))return;
  if(action.type==='roll'){
   const travel=g.travelEconomy?action.travel:'standard',ticket=TRAVEL_MODES[travel];
   if(g.phase!=='select'||!Object.hasOwn(TRAVEL_MODES,travel)||!ticket||g.teams[g.turn].money<ticket.cost)return;
   const values=Array.from({length:journeyDiceCount(g)},()=>1+Math.floor(Math.random()*6)),next=rollJourney(g,values,Math.random,travel);
   if(next===g)return;
   const plan={id:++seq.current,values,travel,round:g.round,startAt:Date.now()+journeyRollLeadMs,...journeyPresentationTiming(configRef.current.speed,true),steps:next.moveSteps??values.reduce((a,b)=>a+b,0)+ticket.extra};
   lastAction.current=id;rollRef.current=plan;setRoll(plan);
   afterPublish.current={id:plan.id,run:()=>{timer.current=setTimeout(()=>{rollRef.current=null;setRoll(null);gameRef.current=next;setGame(next);},journeyRollFinishDelay(plan,journeyStepMs(configRef.current.speed)));}};
   publish();
   return;
  }
  const next=applyJourneyAction(g,action,team);if(next!==g){lastAction.current=id;gameRef.current=next;setGame(next);publish();}else if(id){lastAction.current=id;publish();}
 };
 const poll=async id=>{
  if(id!==epoch.current||!session.current)return;
  if(pollRunning.current){pollAgain.current=true;return;}
  clearTimeout(pollTimer.current);pollRunning.current=true;pollAgain.current=false;
  const s=session.current;
  try{
   const data=await request('poll',s);
   if(id!==epoch.current)return;
   applyView(data);
   const wait=submitted.current;
   if(data.role==='guest'&&wait&&!acting.current&&Date.now()-wait.sentAt>8000){
    wait.sentAt=Date.now();setNotice('回答を同期中です。再接続しています…');
    try{const reply=await request('action',s,{id:wait.id,action:wait.action});if(id===epoch.current&&reply.authority===SERVER_AUTHORITY)applyView(reply);}catch(err){if(id!==epoch.current)return;if(err.status===400||err.status===403||err.status===404||roomRef.current?.authority===SERVER_AUTHORITY&&err.status===409){submitted.current=null;setBusy(false);setNotice(err.message);}}
   }
   if(data.role==='host'&&data.authority!==SERVER_AUTHORITY){
    for(const a of data.actions||[]){if(!seen.current.has(a.id)){actHost(a.action,a.team,a.id);seen.current.set(a.id,seq.current);}}
    if(pending.current)void flush();
    // Acknowledge only actions whose authoritative state is already persisted.
    const ids=(data.actions||[]).filter(a=>seen.current.has(a.id)&&seen.current.get(a.id)<=publishedSeq.current).map(a=>a.id);
    if(ids.length){await request('ack',s,{ids});for(const a of ids)seen.current.delete(a);}
   }
  }catch(e){
   if(id!==epoch.current)return;
   if(e.status===404||e.status===403){signalRef.current?.close();signalRef.current=null;fail(e.message);return;}
   setNotice('通信が不安定です。自動で再接続しています…');
  }finally{if(id===epoch.current)pollRunning.current=false;}
  if(id===epoch.current&&!(roomRef.current?.role==='guest'&&gameRef.current?.phase==='finished'))pollTimer.current=setTimeout(()=>poll(id),pollAgain.current?0:roomRef.current?.authority===SERVER_AUTHORITY?(submitted.current?1000:signalRef.current?.connected()?30000:document.hidden?15000:3000):submitted.current?250:document.hidden||gameRef.current?.phase==='finished'?3500:signalRef.current?.connected()?2500:gameRef.current?(roomRef.current?.role==='host'?400:850):1200);
 };
 useEffect(()=>{const wake=()=>{if(session.current&&(!document.hidden||navigator.onLine))void poll(epoch.current);};window.addEventListener('online',wake);document.addEventListener('visibilitychange',wake);return()=>{window.removeEventListener('online',wake);document.removeEventListener('visibilitychange',wake);};},[]);
 const enter=async(role,code,teamCount,hostPlays=true,name='',mascot=null)=>{
  reset();const id=epoch.current,s={token:token(),...(code?{code}:{})};
  update({role,code:code||'------',status:'connecting',teamCount,hostPlays,people:[],team:null});setBusy(true);
  try{
   const data=await request(role==='host'?'create':'join',s,{teamCount,hostPlays,dynamic:role==='host'&&teamCount==null,name,mascot,...(JOURNEY_ENDPOINT?{authority:SERVER_AUTHORITY}:{})});
   if(id!==epoch.current){request(role==='host'?'close':'leave',{...s,code:data.code}).catch(()=>{});return;}
   session.current={...s,code:data.code};applyView(data);if(JOURNEY_ENDPOINT)signalRef.current=connectRoomSignal(JOURNEY_ENDPOINT,session.current,()=>{if(id===epoch.current)void poll(id);},view=>{if(id===epoch.current&&view.authority===SERVER_AUTHORITY)applyView(view);});void poll(id);
  }catch(e){if(id===epoch.current)fail(e.message);}
  finally{if(id===epoch.current)setBusy(false);}
 };
 const openHost=(teamCount,hostPlays)=>void enter('host',null,teamCount,hostPlays);
 const join=(code,name,mascot)=>{if(!/^\d{6}$/.test(code)){setNotice('6桁の数字を入力してください。');return;}void enter('guest',code,undefined,true,name,mascot);};
 const approve=async id=>{
  if(!session.current||acting.current)return;
  acting.current=true;const e=epoch.current;
  try{const data=await request('approve',session.current,{id});if(e===epoch.current)applyView(data);}
  catch(err){if(e===epoch.current)setNotice(err.message);}
  finally{if(e===epoch.current)acting.current=false;}
 };
 const remove=async id=>{
  if(!session.current||acting.current)return;
  acting.current=true;const e=epoch.current;
  try{const data=await request('remove',session.current,{id});if(e===epoch.current)applyView(data);}
  catch(err){if(e===epoch.current)setNotice(err.message);}
  finally{if(e===epoch.current)acting.current=false;}
 };
 const lock=async ids=>{
  if(!session.current||acting.current)return null;acting.current=true;setBusy(true);const e=epoch.current;
  try{const data=await request('lock',session.current,{ids});if(e===epoch.current){applyView(data);return data;}}
  catch(err){if(e===epoch.current)setNotice(err.message);}
  finally{if(e===epoch.current){acting.current=false;setBusy(false);}}return null;
 };
 const unlock=async()=>{if(session.current){try{applyView(await request('unlock',session.current));}catch(err){setNotice(err.message);}}};
 const startAuthority=async next=>{
  if(roomRef.current?.authority!==SERVER_AUTHORITY)return false;
  if(!session.current||acting.current)throw Error('room_not_ready');
  const e=epoch.current,s=session.current;acting.current=true;setBusy(true);
  try{
   const chunks=[],encoder=new TextEncoder();let chunk=[],bytes=2,total=0;
   for(const q of next.pool){const size=encoder.encode(JSON.stringify(q)).length+1;if(size>145000)throw Error('invalid_questions');if(bytes+size>145000&&chunk.length){chunks.push(chunk);total+=bytes;chunk=[];bytes=2;}chunk.push(q);bytes+=size;}
   if(chunk.length){chunks.push(chunk);total+=bytes;}
   if(!chunks.length||chunks.length>100||total>12*1024*1024)throw Error('invalid_questions');
   const uploadId=crypto.randomUUID();
   for(let index=0;index<chunks.length;index++){
    if(e!==epoch.current)throw Error('room_closed');
    setNotice('出題データを準備中 '+(index+1)+'/'+chunks.length);
    const payload={uploadId,index,count:chunks.length,questions:chunks[index]};
    try{await request('bank',s,payload);}catch(err){if(err.status&&err.status<500)throw err;await request('bank',s,payload);}
   }
   if(e!==epoch.current)throw Error('room_closed');
   const payload={uploadId,snapshot:{seq:1,game:publicGame(next),config:configRef.current,roll:null,actionId:null},stops:next.journeyStops.map(({id,country})=>({id,country}))};
   let data;try{data=await request('start',s,payload);}catch(err){if(err.status&&err.status<500)throw err;data=await request('start',s,payload);}
   if(e!==epoch.current)throw Error('room_closed');
   applyView(data);return true;
  }finally{if(e===epoch.current){acting.current=false;setBusy(false);}}
 };
 const action=async(type,extra={})=>{
  const g=gameRef.current;if(!g||rollRef.current)return;
  const msg={type,round:g.round,phase:g.phase,...extra};
  if(roomRef.current?.role==='host'){if(roomRef.current.hostPlays===true&&g.turn===0)actHost(msg,0);return;}
  if(roomRef.current?.role!=='guest'||roomRef.current.status!=='ready'||roomRef.current.team!==g.turn||acting.current||submitted.current||!session.current)return;
  const id=crypto.randomUUID(),s=session.current,e=epoch.current;submitted.current={id,round:g.round,phase:g.phase,turn:g.turn,action:msg,sentAt:Date.now()};acting.current=true;setBusy(true);
  try{let reply;try{reply=await request('action',s,{id,action:msg});}catch(err){if(err.status&&err.status<500)throw err;reply=await request('action',s,{id,action:msg});}if(e===epoch.current&&reply.authority===SERVER_AUTHORITY)applyView(reply);}
  catch(err){if(e===epoch.current&&submitted.current?.id===id){if(err.status===400||err.status===403||err.status===404||roomRef.current?.authority===SERVER_AUTHORITY&&err.status===409){submitted.current=null;setBusy(false);setNotice(err.message);if(err.status===409)void poll(e);}else{setNotice('回答を同期中です。自動で再接続しています…');void poll(e);}}}
  finally{if(e===epoch.current){acting.current=false;if(submitted.current?.id===id)void poll(e);}}
 };
 return {room,notice,roll,busy,pendingAction:busy?submitted.current?.action?.type??null:null,openHost,join,approve,remove,lock,unlock,startAuthority,close,action,canControl:!room||(room.status==='ready'&&!busy&&!roll&&(room.role==='host'?room.hostPlays===true&&game?.turn===0:room.role==='guest'&&room.team===game?.turn))};
}
