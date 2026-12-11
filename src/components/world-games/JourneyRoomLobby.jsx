import {useEffect,useRef,useState} from 'react';
import {playUiSound} from '../../utils/uiSound.js';
import JourneyMascot,{MASCOTS,mascotFor} from './JourneyMascot.jsx';
import './journeyRoom.css';
import './journeyCheckin.css';
import {collectCheckins} from '../../utils/journeyCheckin.js';

export function JourneyPlayMode({stage,onSingle,onMulti,onHost,onJoin,onBack,onClose}){
 const roles=stage==='roles';
 return <div className="wj-room-overlay"><section className="wj-room-panel wj-mode-panel" role="dialog" aria-modal="true" aria-label={roles?'複数端末の役割を選ぶ':'遊び方を選ぶ'}>
 <header><span>🌐 WORLD JOURNEY · {roles?'MULTIPLAYER':'LET’S PLAY'}</span><button onClick={onClose} aria-label="閉じる">×</button></header>
 <h2>{roles?'どうやって参加する？':'どんな遊び方にする？'}</h2>
 <p>{roles?'ホストがルームを作り、ほかのチームは6桁の番号で参加。':'みんなで世界を冒険しよう！ 端末に合わせて選んでね。'}</p>
 <div className="wj-mode-cards">
 {roles?<><button className="wj-mode-card gold" onClick={onHost}><span className="wj-mode-icon">🏆</span><strong>ホストになる</strong><small>ルームを作って仲間を招待</small><b>ルームを作成 →</b></button><button className="wj-mode-card blue" onClick={onJoin}><span className="wj-mode-icon">🔑</span><strong>ルームに参加</strong><small>ホストの6桁コードを入力</small><b>コードを入力 →</b></button></>:<><button className="wj-mode-card gold" onClick={onSingle}><span className="wj-mode-icon">🎲</span><strong>1台で遊ぶ</strong><small>1つの画面で順番に対戦</small><b>すぐに設定へ →</b></button><button className="wj-mode-card blue" onClick={onMulti}><span className="wj-mode-icon">🌐</span><strong>複数端末で遊ぶ</strong><small>iPad・PC・スマホで対戦</small><b>2〜8チーム →</b></button></>}
 </div>
 <button className="wj-room-back" onClick={roles?onBack:onClose}>← {roles?'遊び方を選び直す':'ホームに戻る'}</button>
 </section></div>;
}

const checkinSparks=Array.from({length:18},(_,i)=>({x:(i*37%100)+'%',y:(i*53%100)+'%',color:['#ffd35c','#70d3bd','#ff9980','#79c5f6'][i%4],delay:(i%5)*.045+'s'}));
function HostDepartureLobby({session,teamNames,onStart,onClose}){
 const {room,notice,busy,approve,remove}=session;
 const approved=room.people.filter(p=>p.approved).sort((a,b)=>(a.team??0)-(b.team??0));
 const waiting=room.people.filter(p=>!p.approved);
 const hostPlays=room.hostPlays!==false,offset=hostPlays?1:0,capacity=room.dynamic?8:Math.max(0,room.teamCount||0);
 const count=approved.length+offset,ready=room.status==='ready'&&(room.dynamic?approved.length>=2:approved.length===room.teamCount-offset);
 const signature=approved.map(p=>p.id).join(','),seen=useRef({code:null,ids:new Set()});
 const [arrival,setArrival]=useState(null);
 useEffect(()=>{
  const changedRoom=seen.current.code!==room.code;
  const {seen:nextSeen,fresh}=collectCheckins(seen.current,room.code,approved);
  seen.current=nextSeen;
  if(changedRoom)setArrival(null);
  if(!fresh.length)return;
  setArrival({key:room.code+':'+fresh.map(p=>p.id).join(','),people:fresh});
 },[room.code,signature]);
 const slots=Array.from({length:Math.min(8,capacity)},(_,team)=>({team,p:hostPlays&&team===0?{id:'host',name:teamNames[0]||'ホスト',mascot:null}:approved.find(p=>p.team===team)}));
 return <div className="wj-room-overlay wj-checkin-overlay"><section className="wj-room-panel wj-checkin-panel" role="dialog" aria-modal="true" aria-label="World Journey 出発ロビー">
 <header className="wj-checkin-header"><div><small>TIMEPALETTE / WORLD JOURNEY</small><h2>✈ 冒険の出発ロビー</h2></div><button onClick={onClose} aria-label="閉じる">×</button></header>
 <div className="wj-checkin-pass"><div><small>BOARDING PASS · 参加コード</small><div className="wj-checkin-code" aria-label="ルームコード">{room.code}</div><p>複数端末で遊ぶ → ルームに参加</p></div><div className="wj-checkin-status"><small>{room.status==='connecting'?'接続準備中':room.status==='ready'?'参加受付中':'接続エラー'}</small><strong>{count}<span> / {capacity||'—'} チーム</span></strong><div className="wj-checkin-progress"><i style={{width:(capacity?Math.min(100,count/capacity*100):0)+'%'}}/></div><p>{hostPlays?'ホストも参加':'ホストは投影・進行専用'}</p></div></div>
 <div className="wj-checkin-title"><h3>🌍 冒険仲間</h3><span>{ready?'出発準備OK！':'仲間のチェックインを待っています'}</span></div>
 <div className="wj-checkin-grid">{slots.map(({team,p})=>p?<article key={p.id} className="wj-checkin-card is-ready"><span className="wj-checkin-team">TEAM {team+1}</span><span className="wj-checkin-stamp">✓ CHECKED IN</span><JourneyMascot id={mascotFor(p.mascot,team).id} hero/><strong title={p.name}>{p.name}</strong><small>チェックイン完了</small>{p.id!=='host'&&<button className="wj-checkin-remove" disabled={busy||room.locked} onClick={()=>remove(p.id)} aria-label={p.name+'の接続を解除'}>解除</button>}</article>:<article className="wj-checkin-card is-empty" key={'empty-'+team}><span className="wj-checkin-team">TEAM {team+1}</span><span className="wj-checkin-empty-art" aria-hidden="true">＋</span><strong>参加待ち</strong><small>冒険仲間を募集中</small></article>)}</div>
 {waiting.length>0&&<div className="wj-checkin-pending">{waiting.map(p=><div key={p.id}><b>{p.name}</b><button disabled={busy||room.locked} onClick={()=>approve(p.id)}>参加を許可</button><button disabled={busy||room.locked} onClick={()=>remove(p.id)}>解除</button></div>)}</div>}
 <div className="wj-checkin-footer"><div><strong>{busy?'出発の準備中…':ready?'さあ、世界へ出発しよう！':'あと'+Math.max(0,(room.dynamic?2:capacity)-count)+'チームで出発できます'}</strong><small>個人名不要 · インターネット接続で参加</small></div><button className="wj-checkin-start wg-primary" disabled={busy||!ready} onClick={()=>onStart(approved)}>{busy?'準備中…':'🚀 全員でゲーム開始 →'}</button><button className="wj-room-back" onClick={onClose}>← 戻る</button></div>
 {notice&&<p className="wj-room-error" role="alert">{notice}</p>}
 <div className="wj-checkin-announcement" role="status" aria-live="polite">{arrival?arrival.people.map(p=>p.name).join('、')+' チェックイン完了！':''}</div>
 {arrival&&<div key={arrival.key} className="wj-checkin-celebration" aria-hidden="true"><div className="wj-checkin-sparks">{checkinSparks.map((s,i)=><i key={i} style={{left:s.x,top:s.y,background:s.color,'--spark-delay':s.delay}}/>)}</div><div className="wj-checkin-welcome"><small>✦ WELCOME ABOARD ✦</small><div className="wj-checkin-welcome-art">{arrival.people.slice(0,3).map(p=><JourneyMascot key={p.id} id={mascotFor(p.mascot,p.team).id} hero/>)}</div><strong>{arrival.people.slice(0,3).map(p=>p.name).join('・')}{arrival.people.length>3?' ほか'+(arrival.people.length-3)+'チーム':''}</strong><b>✓ チェックイン完了！</b></div></div>}
 </section></div>;
}

export default function JourneyRoomLobby({session,teamNames,onStart,onClose}){
 const [code,setCode]=useState(''),[mascot,setMascot]=useState(MASCOTS[0].id);
 const {room,notice,join}=session;
 if(room?.role==='host')return <HostDepartureLobby session={session} teamNames={teamNames} onStart={onStart} onClose={onClose}/>;
 return <div className="wj-room-overlay"><section className="wj-room-panel" role="dialog" aria-modal="true" aria-label="端末対戦ルーム">
 <header><span>🌐 WORLD JOURNEY · MULTIPLAYER</span><button onClick={onClose} aria-label="閉じる">×</button></header>
 <h2>ルームに参加</h2>
 {room&&room.status!=='error'?<>
 <div className="wj-room-code">{room.code}</div>
 <p role="status">{room.status==='connecting'?'接続中…':room.status==='waiting'?'ホストの参加許可を待っています…':room.status==='ready'?(room.people.find(p=>p.team===room.team)?.name||'チーム'+(room.team+1))+' で参加しました！ ゲーム開始までお待ちください。':'接続が停止しました'}</p>
 </>:<><p>ホストから教えてもらった6桁の番号を入力してね。</p><label className="wj-code-label">ルームコード<input className="wj-code-input" inputMode="numeric" pattern="[0-9]{6}" autoComplete="off" value={code} onChange={e=>setCode(e.target.value.replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/[^0-9]/g,'').slice(0,6))} placeholder="000000" maxLength={6}/></label><h3>キャラクターを選ぼう（24種類）</h3><div className="wj-mascot-options wj-join-mascots">{MASCOTS.map(m=><button type="button" key={m.id} aria-pressed={mascot===m.id} aria-label={m.label} onClick={()=>{if(mascot!==m.id){playUiSound('mascotSelect');setMascot(m.id);}}}><JourneyMascot id={m.id}/><small>{m.label}</small></button>)}</div><button className="wg-primary" disabled={session.busy||code.length!==6} onClick={()=>join(code,MASCOTS.find(m=>m.id===mascot).label,mascot)}>🌐 接続する →</button></>}
 {notice&&<p className="wj-room-error" role="alert">{notice}</p>}
 <small>🔒 HTTPS通信で同期します。別のWi-Fiでもインターネットに接続できれば参加できます。個人名は不要です。ホスト端末はゲーム中に画面を閉じないでください。</small>
 <button className="wj-room-back" onClick={onClose}>← 戻る</button>
 </section></div>;
}
