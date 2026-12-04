import {createHash,randomInt,timingSafeEqual} from 'node:crypto';

export const TTL=90*60*1000;
export const validCode=x=>typeof x==='string'&&/^\d{6}$/.test(x);
export const validToken=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export const newCode=()=>String(randomInt(1000000)).padStart(6,'0');
export const hashToken=x=>createHash('sha256').update(x).digest('hex');
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const error=(status,error)=>({status,data:{ok:false,error}});
const ok=(data,record)=>({status:200,data:{ok:true,...data},record});
const hostPlays=r=>r.hostPlays!==false;
const guestCount=r=>r.dynamic?8:r.teamCount-(hostPlays(r)?1:0);
const cleanName=x=>typeof x==='string'?x.trim().replace(/[\u0000-\u001f\u007f]/g,'').slice(0,24):'';
const roster=r=>r.people.map(({id,team,approved,name})=>({id,team,approved,name:name||'チーム端末 '+id}));
const guestSnapshot=(snapshot,actor)=>{if(!snapshot?.game?.realtime)return snapshot;const g=snapshot.game;return {...snapshot,game:{...g,lanes:g.lanes.map((l,i)=>{if(i!==actor.team)return {phase:l.phase,round:l.round};if(!l.question||!['question','rescue'].includes(l.phase))return l;const {correctIndex,explanation,...question}=l.question;return {...l,question};})}};};
const view=(r,actor)=>({code:r.code,teamCount:r.teamCount,dynamic:!!r.dynamic,locked:!!r.locked,hostPlays:hostPlays(r),people:roster(r),role:actor?'guest':'host',team:actor?.team??null,status:actor&&!actor.approved?'waiting':'ready',snapshot:!actor?null:actor.approved?guestSnapshot(r.snapshot,actor):null,actions:actor?[]:r.actions});
export function createRoom(code,token,teamCount,now=Date.now(),plays=true,dynamic=false){
 if(!validCode(code)||!validToken(token)||(!dynamic&&(!Number.isInteger(teamCount)||teamCount<2||teamCount>8)))return null;
 return {code,host:hashToken(token),teamCount:dynamic?0:teamCount,dynamic:!!dynamic,hostPlays:dynamic?false:plays!==false,people:[],snapshot:null,actions:[],expires:now+TTL};
}
export function roomRequest(r,body,now=Date.now()){
 if(!r||r.expires<=now||r.closed)return error(404,'room_unavailable');
 if(!validToken(body.token))return error(403,'invalid_token');
 const hash=hashToken(body.token),host=equal(hash,r.host),actor=r.people.find(p=>equal(p.hash,hash));
 if(body.op==='join'){
  if(actor)return ok(view(r,actor));
  if(r.snapshot||r.locked)return error(409,'room_started');
  if(host||r.people.length>=guestCount(r))return error(409,'room_full');
  const name=cleanName(body.name);
  if(r.dynamic&&!name)return error(400,'name_required');
  const p={id:Math.max(r.lastId||0,...r.people.map(x=>x.id))+1,hash,team:r.dynamic?r.people.length:null,approved:!!r.dynamic,name};
  const next={...r,lastId:p.id,people:[...r.people,p],teamCount:r.dynamic?r.people.length+1:r.teamCount};
  return ok(view(next,p),next);
 }
 if(!host&&!actor)return error(403,'invalid_token');
 if(body.op==='poll')return ok(view(r,actor));
 if(body.op==='close'&&host)return ok({}, {...r,closed:true,people:[],snapshot:null,actions:[]});
 if(body.op==='leave'&&actor){
  if(r.dynamic&&(r.locked||r.snapshot))return ok({});
  const people=r.people.filter(p=>p!==actor).map((p,i)=>r.dynamic?{...p,team:i}:p);
  return ok({}, {...r,people,teamCount:r.dynamic?people.length:r.teamCount,actions:r.actions.filter(a=>a.team!==actor.team)});
 }
 if(body.op==='lock'&&host&&r.dynamic&&!r.snapshot){
  if(r.locked)return ok(view(r,null));
  if(r.people.length<2||r.people.length>8)return error(409,'room_not_ready');
  if(!Array.isArray(body.ids)||body.ids.length!==r.people.length||!r.people.every((p,i)=>p.id===body.ids[i]))return error(409,'roster_changed');
  const next={...r,locked:true,teamCount:r.people.length};return ok(view(next,null),next);
 }
 if(body.op==='unlock'&&host&&r.dynamic&&r.locked&&!r.snapshot){const next={...r,locked:false};return ok(view(next,null),next);}
 if(body.op==='remove'&&host&&!r.snapshot&&!r.locked){
  const p=r.people.find(x=>x.id===body.id);if(!p)return ok(view(r,null));
  const people=r.people.filter(x=>x!==p).map((x,i)=>r.dynamic?{...x,team:i}:x);const next={...r,people,teamCount:r.dynamic?people.length:r.teamCount};return ok(view(next,null),next);
 }
 if(body.op==='approve'&&host&&!r.snapshot){
  const p=r.people.find(x=>x.id===body.id&&!x.approved);
  if(!p)return ok(view(r,null));
  const used=new Set(r.people.map(x=>x.team)),team=Array.from({length:guestCount(r)},(_,i)=>i+(hostPlays(r)?1:0)).find(x=>!used.has(x));
  if(team===undefined)return error(409,'room_full');
  const next={...r,people:r.people.map(x=>x===p?{...x,team,approved:true}:x)};
  return ok(view(next,null),next);
 }
 if(body.op==='publish'&&host){
  const s=body.snapshot;
  if(!s||!Number.isSafeInteger(s.seq)||s.seq<1||s.game?.mode!=='journey'||s.game.teams?.length!==r.teamCount||!Array.isArray(s.game.route)||s.game.route.length>197||JSON.stringify(s).length>250000)return error(400,'invalid_snapshot');
  if(s.game.realtime&&(!Array.isArray(s.game.lanes)||s.game.lanes.length!==r.teamCount||!Number.isFinite(s.game.endsAt)||s.game.lanes.some(l=>!l||!['select','question','review','rescue','rescueReview','finished'].includes(l.phase)||!Number.isInteger(l.round)||l.round<0)))return error(400,'invalid_snapshot');
  if(!r.snapshot&&(r.dynamic?!r.locked||r.people.length!==r.teamCount:r.people.filter(p=>p.approved).length!==guestCount(r)))return error(409,'room_not_ready');
  if(r.snapshot&&s.seq<=r.snapshot.seq)return ok(view(r,null));
  const next={...r,snapshot:s};
  return ok(view(next,null),next);
 }
 if(body.op==='ack'&&host&&Array.isArray(body.ids)){
  const ids=new Set(body.ids.slice(0,32)),next={...r,actions:r.actions.filter(a=>!ids.has(a.id))};
  return ok(view(next,null),next.actions.length===r.actions.length?undefined:next);
 }
 if(body.op==='action'&&actor?.approved&&r.snapshot){
  const a=body.action,g=r.snapshot.game;
  if(!a||!['roll','answer','next','buy'].includes(a.type)||typeof body.id!=='string'||!/^[a-z0-9-]{8,64}$/.test(body.id))return error(400,'invalid_action');
  const lane=g.realtime?g.lanes?.[actor.team]:g;
  if(!lane||(g.realtime?(g.phase==='finished'||now>=g.endsAt):r.snapshot.roll||g.turn!==actor.team)||a.round!==lane.round||a.phase!==lane.phase)return error(409,'stale_action');
  if(r.actions.some(x=>x.id===body.id))return ok({});
  if(r.actions.some(x=>x.team===actor.team&&x.action.round===a.round&&x.action.phase===a.phase&&x.action.type===a.type&&(a.type!=='buy'||x.action.item===a.item)))return error(409,'stale_action');
  if(r.actions.length>=32)return error(409,'queue_full');
  const action={type:a.type,round:a.round,phase:a.phase,index:a.index,travel:a.travel,item:typeof a.item==='string'?a.item.slice(0,80):undefined};
  const phases=g.realtime?{roll:['select'],answer:['question','rescue'],next:['review','rescueReview'],buy:[]}:{roll:['select'],answer:['question'],next:['review'],buy:['review']};
  if(!phases[action.type].includes(lane.phase))return error(409,'stale_action');
  if(action.type==='answer'&&(!Number.isInteger(action.index)||action.index< -1||action.index>3))return error(400,'invalid_action');
  if(action.type==='roll'&&!['standard','rail','air'].includes(action.travel))return error(400,'invalid_action');
  const next={...r,actions:[...r.actions,{id:body.id,team:actor.team,action,...(g.realtime?{receivedAt:now}:{})}]};
  return ok({},next);
 }
 return error(403,'not_allowed');
}
