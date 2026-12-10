// Authoritative, time-limited battle rules; shared by offline play and the room API.
export const MAX_PLAYERS=40;
export const MAX_QUESTIONS=120;
export const CHEST_LABELS={plus:'＋100 pts',minus:'−20 pts',double:'ポイント2倍',half:'ポイント半分',swap:'ポイント交換'};
const effects=['plus','plus','double','minus','half','swap'];
const cleanName=x=>String(x||'').trim().slice(0,24);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const player=(token,name,slot)=>({token,name:cleanName(name),slot,score:0,correct:0,attempts:0,cursor:0,readyAt:null,chest:null,last:null});
export function makeBattle({deck,duration=180,hostToken,localNames=[]},now=Date.now()){
 if(!Array.isArray(deck)||!deck.length||deck.length>MAX_QUESTIONS||!deck.every(q=>q&&typeof q.id==='string'&&typeof q.prompt==='string'&&q.prompt.length<=2000&&Array.isArray(q.choices)&&q.choices.length===4&&q.choices.every(x=>typeof x==='string'&&x.length<=500)&&Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4))throw Error('invalid_questions');
 if(![60,120,180,300,600,900].includes(duration))throw Error('invalid_duration');
 const local=localNames.length>0;
 return {hostToken,deck,duration,local,players:localNames.slice(0,8).map((n,i)=>player('local-'+i,n||'TEAM '+(i+1),i)),phase:'lobby',deadline:null,expires:now+7200000,revision:0,turn:0,event:null};
}
export function questionFor(s,p){return p&&p.cursor<s.deck.length?s.deck[(p.cursor+p.slot*17)%s.deck.length]:null;}
const phaseAt=(s,now)=>s.phase==='playing'&&s.pausedAt==null&&now>=s.deadline?'finished':s.phase;
const roster=s=>s.players.map(({slot,name,score,correct,attempts,cursor,group})=>({slot,name,score,correct,attempts,cursor,group:group??null})).sort((a,b)=>b.score-a.score||b.correct-a.correct||a.slot-b.slot);
export function groupStandings(s){
 const groups=Array.from({length:s.groupCount||0},(_,group)=>{
  const members=s.players.filter(p=>p.group===group);
  const total=members.reduce((n,p)=>n+p.score,0),correct=members.reduce((n,p)=>n+p.correct,0),attempts=members.reduce((n,p)=>n+p.attempts,0);
  return {group,name:'TEAM '+String.fromCharCode(65+group),members:members.length,total,score:members.length?total/members.length:0,correct,attempts};
 }).filter(g=>g.members);
 groups.sort((a,b)=>b.score-a.score||a.group-b.group);
 return groups.map((g,i)=>({...g,rank:i&&g.score===groups[i-1].score?groups.findIndex(x=>x.score===g.score)+1:i+1}));
}
function assignBalanced(s,p){
 if(!s.groupCount)return;
 const counts=Array.from({length:s.groupCount},(_,i)=>s.players.filter(x=>x.group===i).length);
 p.group=counts.indexOf(Math.min(...counts));
}
export function battleView(s,token,now=Date.now()){
 const host=token===s.hostToken,p=s.local?s.players[s.turn]:s.players.find(x=>x.token===token);
 if(!host&&!p)return null;
 const phase=phaseAt(s,now),q=phase==='playing'?questionFor(s,p):null;
 const question=q?{id:q.id,country:q.country,prompt:q.prompt,choices:q.choices,language:q.language,gradeBand:q.gradeBand,readings:q.readings,photo:q.photo,dataVisual:q.dataVisual}:null;
 return {revision:s.revision,role:host&&!s.local?'host':'player',local:s.local,phase,deadline:s.deadline,canPause:true,paused:s.pausedAt!=null,pausedAt:s.pausedAt??null,serverTime:now,players:roster(s),groupCount:s.groupCount||0,groups:groupStandings(s),own:p?{slot:p.slot,name:p.name,group:p.group??null,score:p.score,correct:p.correct,attempts:p.attempts,cursor:p.cursor,ready:p.readyAt!==null,chest:!!p.chest,last:p.last,exhausted:p.cursor>=s.deck.length}:null,question,event:s.event};
}
function rotate(s){if(s.local){for(let i=1;i<=s.players.length;i++){const n=(s.turn+i)%s.players.length;if(s.players[n].cursor<s.deck.length){s.turn=n;return;}}}}
export function battleAction(old,token,a,now=Date.now(),random=Math.random){
 const s=structuredClone(old),host=token===s.hostToken,p=s.local&&host?s.players[s.turn]:s.players.find(x=>x.token===token);
 const phase=phaseAt(s,now);
 const reject=()=>({state:old,error:'action_rejected'});
 const ok=()=>{s.revision++;return {state:s};};
 if(a.type==='join'){
  if(phase!=='lobby'||s.local||host)return reject();
  if(p)return {state:old};
  const name=cleanName(a.name);if(!name||s.players.length>=MAX_PLAYERS)return reject();
  const slot=Array.from({length:MAX_PLAYERS},(_,i)=>i).find(i=>!s.players.some(x=>x.slot===i));
  const joined=player(token,name,slot);assignBalanced(s,joined);s.players.push(joined);return ok();
 }
 if(host&&!s.local&&phase==='lobby'&&a.type==='configure_groups'&&Number.isInteger(a.count)&&(a.count===0||(a.count>=2&&a.count<=8))){
  s.groupCount=a.count;
  [...s.players].sort((x,y)=>x.slot-y.slot).forEach((p,i)=>{p.group=a.count?i%a.count:null;});
  return ok();
 }
 if(host&&!s.local&&phase==='lobby'&&a.type==='assign_group'&&Number.isInteger(a.group)&&a.group>=0&&a.group<s.groupCount){
  const member=s.players.find(x=>x.slot===a.slot);if(!member)return reject();member.group=a.group;return ok();
 }
 if(host&&a.type==='remove'&&phase==='lobby'&&!s.local){s.players=s.players.filter(x=>x.slot!==a.slot);return ok();}
 if(host&&a.type==='start'&&phase==='lobby'&&s.players.length>=2&&(!s.groupCount||groupStandings(s).length===s.groupCount)){s.phase='playing';s.deadline=now+s.duration*1000;return ok();}
 if(host&&a.type==='pause'&&phase==='playing'&&s.pausedAt==null){s.pausedAt=now;return ok();}
 if(host&&a.type==='resume'&&phase==='playing'&&s.pausedAt!=null){const delay=Math.max(0,now-s.pausedAt);s.deadline=Math.min(s.expires-60000,s.deadline+delay);for(const player of s.players)if(player.readyAt!=null)player.readyAt+=delay;s.pausedAt=null;return ok();}
 if(host&&a.type==='extend'&&phase==='playing'&&[30,60].includes(a.seconds)){s.deadline=Math.min(s.expires-60000,s.deadline+a.seconds*1000);return ok();}
 if(host&&a.type==='finish'&&phase==='playing'){s.phase='finished';return ok();}
 if(host&&a.type==='close'){s.phase='finished';s.expires=now;return ok();}
 if(phase!=='playing'||s.pausedAt!=null||!p||(!s.local&&host))return reject();
 const q=questionFor(s,p);
 if(a.cursor!==p.cursor||a.questionId!==q?.id)return reject();
 if(a.type==='chest'&&p.chest&&Number.isInteger(a.index)&&a.index>=0&&a.index<3){
  let effect=p.chest[a.index],target=null,before=p.score;
  if(effect==='swap'){
   const others=s.players.filter(x=>x.slot!==p.slot);
   if(others.length){target=others[Math.floor(random()*others.length)];[p.score,target.score]=[target.score,p.score];}
   else effect='plus';
  }
  if(effect==='plus')p.score+=100;
  if(effect==='minus')p.score=Math.max(0,p.score-20);
  if(effect==='double')p.score=Math.min(10000000,p.score*2);
  if(effect==='half')p.score=Math.floor(p.score/2);
  p.chest=null;p.last={kind:'chest',effect,delta:p.score-before,target:target?.name||null};
  s.event={name:p.name,label:CHEST_LABELS[effect],target:target?.name||null,effect,sequence:s.revision+1,...(s.local?{feedback:p.last}:{})};
  rotate(s);return ok();
 }
 if(p.chest||!q)return reject();
 if(a.type==='ready'){if(p.readyAt!==null)return {state:old};p.readyAt=now;return ok();}
 if(a.type==='skip'&&q.photo?.url&&p.readyAt===null){p.cursor++;p.readyAt=null;p.last={kind:'skip'};if(s.local)s.event={name:p.name,feedback:p.last,sequence:s.revision+1};rotate(s);return ok();}
 if(a.type!=='answer'||p.readyAt===null||!Number.isInteger(a.index)||a.index<0||a.index>3)return reject();
 const correct=a.index===q.correctIndex,elapsed=clamp(now-p.readyAt,0,15000);
 const points=correct?Math.round(100-50*elapsed/15000):10;
 p.score=Math.min(10000000,p.score+points);p.attempts++;p.correct+=Number(correct);p.cursor++;p.readyAt=null;
 p.last={kind:'answer',correct,points,answer:q.choices[q.correctIndex],explanation:q.explanation||''};
 if(s.local)s.event={name:p.name,feedback:p.last,sequence:s.revision+1};
 if(correct&&p.correct%3===0&&p.cursor<s.deck.length)p.chest=Array.from({length:3},()=>effects[Math.floor(random()*effects.length)]);
 if(!p.chest)rotate(s);
 return ok();
}
