import PhotoCredit from './PhotoCredit.jsx';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import JourneyMascot,{mascotFor} from './JourneyMascot.jsx';
import {makeBattle,battleAction,battleView,CHEST_LABELS} from '../../../lib/battle-rush-core.js';
import {photoPriorityDeck} from '../../utils/worldGameEngine.js';
import {quizPhotoForPhase} from '../../utils/worldOriginalQuizPhotos.js';
import {rubySegments} from '../../utils/schoolQuestionBank.js';
import {playUiSound} from '../../utils/uiSound.js';
import './battleRush.css';
import './battlePremium.css';
import './battleRoleDashboard.css';
const clock=()=>Date.now();
const configuredEndpoint=(import.meta.env.VITE_BATTLE_RUSH_API_URL||'').replace(/\/$/,'');
const endpoint=/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(configuredEndpoint)?configuredEndpoint:'';

const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
const messages={invalid_questions:'出題データを確認してください。',room_unavailable:'ルームが見つからないか終了しました。',action_rejected:'最新の状態を確認してください。',busy:'通信が混雑しています。再試行してください。',forbidden:'このルームには参加できません。'};
async function request(body,signal){
 const response=await fetch(endpoint?endpoint+'/room':'/api/battle-rush',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal});
 const data=await response.json();if(!response.ok){const e=Error(messages[data.error]||'通信できません。接続を確認してください。');e.status=response.status;e.view=data.view;throw e;}return data;
}
function deckFor(pool){
 const available=pool.filter(q=>!q.photoQuestion||quizPhotoForPhase(q,false)?.url);
 return photoPriorityDeck(available,Math.min(120,available.length)).map(q=>{
  const p=quizPhotoForPhase(q,false);
  const photo=p?.url?{url:p.url,author:p.author,license:p.license,licenseUrl:p.licenseUrl,sourceUrl:p.sourceUrl}:null;
  return {id:q.id,country:q.country,prompt:q.prompt,choices:q.choices,correctIndex:q.correctIndex,explanation:q.explanation,language:q.language,gradeBand:q.gradeBand,readings:q.readings,photo,dataVisual:q.dataVisual};
 }).filter(q=>q.prompt.length<=2000&&q.choices.every(x=>x.length<=500));
}
function Timer({deadline,now,pausedAt}){const remaining=Math.max(0,Math.ceil((deadline-(pausedAt??now))/1000));return <div className={'br-clock '+(remaining<=30?'br-urgent':'')+(pausedAt!=null?' br-clock-paused':'')}><small>⌛ {pausedAt!=null?'一時停止中':'大会の残り時間'}</small><strong>{String(Math.floor(remaining/60)).padStart(2,'0')}:{String(remaining%60).padStart(2,'0')}</strong></div>;}
function BattleAvatar({slot}){return <span className="br-avatar"><JourneyMascot id={mascotFor(null,slot).id}/></span>;}
function Ranks({players,own,large=false}){
 const best=Math.max(1,...players.map(p=>p.score)),nodes=useRef(new Map()),previous=useRef(new Map()),oldRanks=useRef(new Map());
 const order=players.map(p=>p.slot).join(',');
 useLayoutEffect(()=>{
  const next=new Map(),ranks=new Map(),reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  players.forEach((p,i)=>{const node=nodes.current.get(p.slot);if(!node)return;const y=node.offsetTop;next.set(p.slot,y);ranks.set(p.slot,i);const old=previous.current.get(p.slot);if(old!=null&&old!==y&&!reduce){node.getAnimations?.().forEach(a=>a.cancel());node.animate?.([{transform:'translateY('+(old-y)+'px)',zIndex:3},{transform:'translateY(0)',zIndex:1}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});}});
  previous.current=next;oldRanks.current=ranks;
 },[order,large]);
 return <div className={'br-ranks '+(large?'br-tournament-ranks':'')} style={large?{'--row-count':Math.min(8,players.length)}:undefined}>
 {players.map((p,i)=><div ref={node=>{if(node)nodes.current.set(p.slot,node);else nodes.current.delete(p.slot);}} className={'br-rank br-rank-card br-place-'+(i+1)+' '+(i===0?'br-first ':'')+(own===p.slot?'br-own':'')} key={p.slot}>
 <b className="br-rank-medal">{i+1}</b><div className="br-rank-info"><BattleAvatar slot={p.slot}/><div><strong>{p.name}{own===p.slot&&<span className="br-you">YOU</span>}</strong>{!large&&<small>{p.correct}/{p.attempts} 正解</small>}</div></div><em>{p.score.toLocaleString()} <small>pt</small></em><div className="br-rank-track" aria-hidden="true"><i style={{width:Math.max(0,Math.min(100,p.score/best*100))+'%'}}/></div>{large&&<span className="br-rank-accuracy">{p.correct} / {p.attempts}</span>}</div>)}</div>;
}
function TournamentTitle({role,players}){return <div className="br-tournament-heading"><span className="br-role-plaque">{role==='host'?'▣ ホスト画面（大会運営）':role==='single'?'🎮 1台で対戦':'🎮 プレイヤー画面'}</span><div><div className="br-trophy-title"><span>❦</span> 🏆 WORLD QUIZ BATTLE <span>❦</span></div><small>GLOBAL QUIZ TOURNAMENT</small></div><span className="br-participant-plaque">👥 {players} チーム</span></div>;}
function HostDashboard({view,now,busy,act,network}){
 const [notice,setNotice]=useState(null);
 const event=view.event,sequence=event?.sequence??(event?event.name+'|'+event.label+'|'+event.target:null);
 useEffect(()=>{if(sequence==null||!event?.label)return;setNotice(event);const t=setTimeout(()=>setNotice(null),8500);return()=>clearTimeout(t);},[sequence]);
 const attempts=view.players.reduce((n,p)=>n+p.attempts,0),correct=view.players.reduce((n,p)=>n+p.correct,0),remaining=Math.max(0,Math.ceil((view.deadline-(view.pausedAt??now))/1000));
 return <div className="br-host-dashboard"><TournamentTitle role="host" players={view.players.length}/>
  <div className="br-host-dashboard-grid"><section className="br-panel br-host-rank-panel"><header className="br-host-rank-head"><h2>🏆 ライブランキング</h2><span className="br-live-tag"><i/> {network?'自動更新':'再接続中'}</span></header>
  <div className="br-host-rank-labels" aria-hidden="true"><span>順位</span><span>チーム</span><span>獲得ポイント</span><span>正解数 / 回答数</span></div><Ranks players={view.players} large/>
  {view.players.length>8&&<p className="br-rank-scroll-note">全{view.players.length}チーム · スクロールして全順位を表示</p>}</section>
  <aside className="br-host-sidebar"><Timer deadline={view.deadline} now={now} pausedAt={view.pausedAt}/>
  <section className="br-panel br-host-stats"><h2>⚑ 大会の状況</h2><div className="br-host-stat-grid"><div><small>参加チーム</small><b>{view.players.length}</b><span>チーム</span></div><div><small>総回答数</small><b>{attempts}</b><span>回</span></div><div><small>総正解数</small><b>{correct}</b><span>回</span></div></div></section>
  <section className="br-panel br-host-command"><h2>⚙ 大会コントロール</h2><div className="br-host-command-grid"><button disabled={busy||!view.canPause} className="br-pause" onClick={()=>act(view.paused?'resume':'pause')}><b>{view.paused?'▶':'Ⅱ'}</b>{view.paused?'再開':'一時停止'}</button><button disabled={busy} onClick={()=>act('extend',{seconds:30})}><b>+30</b>30秒延長</button><button disabled={busy} onClick={()=>act('extend',{seconds:60})}><b>+60</b>1分延長</button><button disabled={busy} className="br-stop" onClick={()=>{if(window.confirm('全チームの対戦を終了しますか？'))act('finish');}}><b>■</b>大会終了</button></div>{!view.canPause&&<small>通信サーバーの更新後に一時停止が利用できます。</small>}<p>各チームは自分のペースで連続回答します。</p></section>
  </aside></div>
  <div className={'br-tournament-message '+(notice?'br-event-highlight':'')} role="status"><b>📣 大会メッセージ</b><span>{view.paused?'大会は一時停止中です。':notice?'🎁 '+notice.name+'：'+notice.label+(notice.target?' ↔ '+notice.target:''):remaining<=30?'残り30秒以内！ 最後までがんばろう！':'各チームが自分のペースで挑戦中！'}</span></div>
 </div>;
}

function Question({view,act,busy,countryName,renderVisual}){
 const q=view.question,own=view.own;
 const [started,setStarted]=useState(!view.local),[media,setMedia]=useState(q.photo?.url?'loading':'ready'),[sent,setSent]=useState(false);
 useEffect(()=>{if(view.paused&&!own.ready)setSent(false);},[view.paused,own.ready]);
 useEffect(()=>{if(!started||media!=='loading')return;const t=setTimeout(()=>setMedia(m=>m==='loading'?'error':m),6500);return()=>clearTimeout(t);},[started,media]);
 useEffect(()=>{if(!started||busy||sent||own.ready||view.paused)return;if(media==='ready'||media==='error'){setSent(true);act(media==='error'?'skip':'ready');}},[started,media,busy,sent,own.ready,act,view.paused]);
 const read=text=>q.language!=='en'&&q.gradeBand==='elementary'&&q.readings?rubySegments(text,q.readings).map((p,i)=>p.reading?<ruby key={i}>{p.text}<rt>{p.reading}</rt></ruby>:p.text):text;
 const src=q.photo?.url?.startsWith('/')?import.meta.env.BASE_URL+q.photo.url.replace(/^\/+/,''):q.photo?.url;
 if(!started)return <section className="br-question br-handoff"><h2>{own.name} の番！</h2><p>端末を次のチームに渡してください。</p><button className="br-primary" disabled={view.paused} onClick={()=>setStarted(true)}>回答を始める →</button></section>;
 return <section className={'br-question'+(q.photo?.url&&!q.dataVisual?' br-has-photo':'')} lang={q.language==='en'?'en':'ja'}>
  <header className="br-country"><img src={'https://flagcdn.com/w160/'+q.country+'.png'} alt="" onError={e=>{e.currentTarget.style.display='none';}}/><div><small>WORLD CHALLENGE · QUESTION {String(own.cursor+1).padStart(2,'0')}</small><h2>{countryName(q.country,q.language)}</h2></div><div className="br-question-score"><small>YOUR SCORE</small><strong>⚡ {own.score.toLocaleString()} <span>pts</span></strong></div></header>
  <h2 className="br-prompt">{read(q.prompt)}</h2>
  {q.dataVisual&&renderVisual(q.dataVisual,q.language==='en')}
  {q.photo?.url&&<figure className="br-photo"><img src={src} alt={q.language==='en'?'Question photo':'問題の写真'} referrerPolicy="no-referrer" onLoad={e=>{if(e.currentTarget.naturalWidth)setMedia(m=>m==='error'?m:'ready');}} onError={()=>setMedia('error')}/><figcaption><PhotoCredit photo={q.photo} english={q.language==='en'}/></figcaption></figure>}
  {media==='loading'&&<p role="status">写真を読み込み中…</p>}{media==='error'&&<p role="status">写真が表示できないため次の問題へ移動します。</p>}
  <div className="br-options" aria-label="回答を選択">{q.choices.map((v,i)=><button key={i} disabled={busy||view.paused||!own.ready||media!=='ready'} onClick={()=>act('answer',{index:i})}><b>{'ABCD'[i]}</b><span>{read(v)}</span><i>›</i></button>)}</div>
  {!own.ready&&sent&&!busy&&<button className="br-subtle" onClick={()=>setSent(false)}>準備・通信を再試行</button>}
 </section>;
}
export default function BattleRush({pool,bankLoading,grade,setGrade,language,setLanguage,selected,setSelected,regions,domains,setDomains,domainOptions,countries,regionLabels,photoOnly,setPhotoOnly,countryName,renderVisual,onBack}){
 const [role,setRole]=useState(null),[screen,setScreen]=useState('mode'),[duration,setDuration]=useState(180),[names,setNames]=useState(['TEAM 1','TEAM 2']),[code,setCode]=useState(''),[team,setTeam]=useState(''),[session,setSession]=useState(null);
 const [local,setLocal]=useState(null),[remote,setRemote]=useState(null),[offset,setOffset]=useState(0),[now,setNow]=useState(clock),[busy,setBusy]=useState(false),[error,setError]=useState(''),[network,setNetwork]=useState(true);
 const busyRef=useRef(false),alive=useRef(true),controller=useRef(null),sessionRef=useRef(null),lastSound=useRef('');
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;controller.current?.abort();};},[]);
 useEffect(()=>{const t=setInterval(()=>setNow(clock()),250);return()=>clearInterval(t);},[]);
 const view=local?battleView(local,'local-host',now):remote;
 const accept=v=>{if(!v)return;setRemote(old=>!old||v.revision>=old.revision?v:old);setOffset(v.serverTime-clock());setNetwork(true);};
 useEffect(()=>{
  if(!session)return;let stopped=false,timer,abort,socket,reconnect,connected=false,polling=false,queued=false,lastPoll=0;
  const schedule=ms=>{clearTimeout(timer);if(!stopped)timer=setTimeout(poll,ms);};
  const wake=()=>{if(stopped)return;if(polling){queued=true;return;}schedule(Math.max(0,800-(clock()-lastPoll)));};
  const poll=async()=>{
   if(stopped||polling)return;if(busyRef.current){schedule(600);return;}
   polling=true;lastPoll=clock();abort=new AbortController();const timeout=setTimeout(()=>abort.abort(),9000);
   let ended=false;
   try{const data=await request({type:'view',...session},abort.signal);if(!stopped)accept(data.view);}
   catch(e){if(!stopped){setNetwork(false);if(e.status===404||e.status===403){setError(e.message);ended=true;}}}
   finally{clearTimeout(timeout);polling=false;}
   if(stopped||ended)return;
   const immediate=queued;queued=false;schedule(immediate?800:document.hidden?15000:connected?10000:2500);
  };
  const connect=()=>{
   if(stopped||!endpoint||typeof WebSocket==='undefined')return;
   try{
    const current=new WebSocket(endpoint.replace(/^https:/,'wss:')+'/rooms/'+session.code+'/signal',['timepalette-v1','auth.'+session.token]);socket=current;
    current.onopen=()=>{if(stopped||socket!==current)return;connected=true;wake();};
    current.onmessage=e=>{if(!stopped&&socket===current&&e.data==='changed')wake();};
    current.onerror=()=>{try{current.close();}catch{}};
    current.onclose=()=>{if(stopped||socket!==current)return;connected=false;wake();reconnect=setTimeout(connect,3000+Math.random()*2000);};
   }catch{reconnect=setTimeout(connect,5000);}
  };
  schedule(1000);connect();
  return()=>{stopped=true;clearTimeout(timer);clearTimeout(reconnect);abort?.abort();try{socket?.close();}catch{}};

 },[session]);
 const run=async(body,done)=>{
  if(busyRef.current)return;busyRef.current=true;setBusy(true);setError('');
  const abort=new AbortController();controller.current=abort;const timeout=setTimeout(()=>abort.abort(),15000);
  try{const data=await request(body,abort.signal);if(alive.current){accept(data.view);done?.(data);}}
  catch(e){if(alive.current){accept(e.view);setError(e.message||'通信に失敗しました。');}}
  finally{clearTimeout(timeout);busyRef.current=false;if(alive.current)setBusy(false);}
 };
 const act=(type,extra={})=>{
  const action={type,...(view?.own?{cursor:view.own.cursor,questionId:view.question?.id}:{}),...extra};
  if(local){const result=battleAction(local,'local-host',action,clock());if(result.error){setError(messages[result.error]);return;}setError('');setLocal(result.state);setNow(clock());}
  else if(session)void run({...session,...action});
 };
 const enter=async()=>{
  if(bankLoading||!pool.length||busyRef.current)return;
  const deck=deckFor(pool);if(!deck.length){setError('利用できる問題がありません。');return;}
  if(role==='single'){try{setLocal(makeBattle({deck,duration,hostToken:'local-host',localNames:names}));setScreen('room');}catch(e){setError('設定を確認してください。');}return;}
  const secret=token();await run({type:'create',token:secret,deck,duration},data=>{const s={code:data.code,token:secret};setSession(s);sessionRef.current=s;setScreen('room');});
 };
 const join=()=>{if(!/^\d{6}$/.test(code)||!team.trim())return;const secret=token();void run({type:'join',code,token:secret,name:team},data=>{const s={code:data.code,token:secret};setSession(s);sessionRef.current=s;setScreen('room');});};
 const back=()=>{if(view?.phase==='playing'&&!window.confirm('ゲームから退出しますか？'))return;if(session&&view?.role==='host')request({...session,type:'close'}).catch(()=>{});onBack();};
 const choose=r=>{setRole(r);setScreen(r==='join'?'join':'settings');setError('');};
 const last=view?.local?view.event?.feedback:view?.own?.last;
 useEffect(()=>{const k=view?.local?String(view.event?.sequence||''):view?.own?view.own.slot+':'+view.own.cursor+':'+last?.kind+':'+last?.effect:'';if(last&&k!==lastSound.current){lastSound.current=k;playUiSound(last.kind==='answer'?(last.correct?'correct':'wrong'):last.kind==='chest'?'coin':'tap');}},[last,view?.own?.cursor,view?.own?.slot]);
 const end=!!view&&view.phase==='finished',host=view?.role==='host'||view?.local;
 const isRemoteHost=view?.role==='host',gameNow=now+(local?0:offset);
 const showRules=<div className="br-rule-strip"><span>⚡ 正解 50〜100 pts</span><span>💡 不正解 +10 pts</span><span>🎁 3正解で宝箱</span></div>;
 return <main className={'br-arena'+(view?.phase==='playing'?' br-in-play':'')}><div className="br-bg" aria-hidden="true"/><div className="br-sparks" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div><div className="br-wrap">
  <header className="br-top"><button onClick={back}>← ホーム</button><b>🏆 WORLD QUIZ BATTLE</b><button onClick={()=>document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.()}>⛶</button></header>
  {error&&<div className="br-error" role="alert">{error}</div>}{session&&!network&&<div className="br-error" role="status">接続が不安定です。再接続中…</div>}
  {!view&&<section className={'br-panel br-setup br-setup-'+screen}><div className="br-setup-heading"><small>{screen==='settings'?'BATTLE SETTINGS':screen==='join'?'JOIN THE ARENA':screen==='roles'?'CHOOSE YOUR ROLE':'THINK FAST · PLAY SMART'}</small><h1>{screen==='settings'?'プレイ設定':screen==='join'?'ルームに参加':screen==='roles'?'役割を選択':'WORLD QUIZ BATTLE'}</h1>{screen==='settings'&&<p>制限時間、出題内容、参加チームを設定しよう。</p>}</div>{showRules}
   {screen==='mode'&&<><h2>どんな遊び方にする？</h2><div className="br-mode-grid"><button onClick={()=>choose('single')}><span>🎮</span><b>1台で遊ぶ</b><small>端末を順番に渡して対戦</small><i>すぐに設定へ →</i></button><button onClick={()=>setScreen('roles')}><span>🌐</span><b>複数端末で遊ぶ</b><small>最大40チームが同時回答</small><i>役割を選ぶ →</i></button></div></>}
   {screen==='roles'&&<><h2>役割を選ぼう</h2><div className="br-mode-grid"><button onClick={()=>choose('host')}><span>👑</span><b>ホストになる</b><small>ルーム作成・投影・時間管理</small><i>ルームを作成 →</i></button><button onClick={()=>choose('join')}><span>🔑</span><b>参加者になる</b><small>6桁コードで参加</small><i>コードを入力 →</i></button></div></>}
   {screen==='join'&&<form onSubmit={e=>{e.preventDefault();join();}}><h2>ルームに参加</h2><label>ルームコード<input value={code} onChange={e=>setCode(e.target.value.replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/\D/g,'').slice(0,6))} inputMode="numeric" maxLength={6} placeholder="000000"/></label><label>チーム名<input value={team} onChange={e=>setTeam(e.target.value)} maxLength={24} placeholder="TEAM A"/></label><button className="br-primary" disabled={busy||code.length!==6||!team.trim()}>参加する →</button></form>}
   {screen==='settings'&&<><h2>{role==='single'?'1台で遊ぶ':'ホストの設定'}</h2><div className="br-settings-grid">
    <label>学年<select value={grade} onChange={e=>setGrade(e.target.value)}><option value="elementary">小学校</option><option value="middle">中学校</option><option value="high">高校</option></select></label>
    <label>言語<select value={language} onChange={e=>setLanguage(e.target.value)}><option value="ja">日本語</option><option value="en">English</option></select></label>
    <section className="br-setting-card"><h3>⏱ 制限時間</h3><div className="br-choice-grid br-time-choices">{[60,120,180,300,600,900].map(n=><button type="button" key={n} aria-pressed={duration===n} onClick={()=>setDuration(n)}>{n/60}分</button>)}</div></section>
    <label>出題形式<select value={photoOnly?'photo':'all'} onChange={e=>setPhotoOnly(e.target.value==='photo')}><option value="all">すべて（写真優先）</option><option value="photo">写真クイズのみ</option></select></label>
   </div><h3>地域 · {selected.length}か国</h3><div className="br-pills"><button onClick={()=>setSelected(countries.map(c=>c.iso))}>全世界</button><button onClick={()=>setSelected([])}>解除</button>{regions.map(r=>{const ids=countries.filter(c=>c.region===r).map(c=>c.iso),active=ids.every(x=>selected.includes(x));return <button key={r} aria-pressed={active} onClick={()=>setSelected(old=>active?old.filter(x=>!ids.includes(x)):[...new Set([...old,...ids])])}>{regionLabels[r]||r}</button>;})}</div>
   <h3>カテゴリー</h3><div className="br-pills">{domainOptions.map(([id,label])=><button key={id} aria-pressed={domains.includes(id)} onClick={()=>setDomains(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])}>{label}</button>)}</div>
   {role==='single'&&<><section className="br-setting-card"><h3>👥 チーム数</h3><div className="br-choice-grid br-team-choices">{[2,3,4,5,6,7,8].map(n=><button type="button" key={n} aria-pressed={names.length===n} onClick={()=>setNames(old=>Array.from({length:n},(_,i)=>old[i]||'TEAM '+(i+1)))}>{n}チーム</button>)}</div></section><div className="br-settings-grid">{names.map((n,i)=><label key={i}>チーム {i+1}<input value={n} maxLength={24} onChange={e=>setNames(old=>old.map((x,j)=>i===j?e.target.value:x))}/></label>)}</div></>}
   <p role="status">{bankLoading?'問題を読み込み中…':pool.length.toLocaleString()+'問から最大120問を準備'}</p><button className="br-primary" disabled={busy||bankLoading||!pool.length} onClick={enter}>{busy?'準備中…':role==='single'?'対戦準備 →':'ルーム作成 →'}</button></>}
   {screen!=='mode'&&<button className="br-subtle" onClick={()=>{setScreen(screen==='roles'?'mode':screen==='join'||role==='host'?'roles':'mode');setError('');}}>← 戻る</button>}
  </section>}
  {view?.phase==='lobby'&&<section className="br-panel"><h1>{view.local?'READY TO BATTLE':'BATTLE ROOM'}</h1>{session&&<div className="br-room-code">{session.code}</div>}<p>{view.local?'準備できたらスタート！':host?'参加者は6桁コードで入室してください。':'ホストの開始を待っています。'}</p><h2>{view.players.length} チーム</h2><div className="br-ranks">{view.players.map(p=><div className="br-rank" key={p.slot}><strong>{p.name}</strong>{host&&!view.local&&<button disabled={busy} onClick={()=>act('remove',{slot:p.slot})}>解除</button>}</div>)}</div>{host&&<button className="br-primary" disabled={busy||view.players.length<2} onClick={()=>act('start')}>🚀 バトル開始！</button>}{showRules}</section>}
  {view?.phase==='playing'&&isRemoteHost&&<HostDashboard view={view} now={gameNow} busy={busy} act={act} network={network}/>}
  {view?.phase==='playing'&&!isRemoteHost&&<div className="br-player-dashboard"><TournamentTitle role={view.local?'single':'player'} players={view.players.length}/>
   <div className="br-player-hud"><div className="br-player-identity"><BattleAvatar slot={view.own?.slot??0}/><div><small>{view.local?'SINGLE DEVICE':'PLAYER · '+(session?.code||'')}</small><h2>{view.own?.name}</h2></div></div><Timer deadline={view.deadline} now={gameNow} pausedAt={view.pausedAt}/><div className="br-player-score"><small>チームの得点</small><strong>⚡ {(view.own?.score??0).toLocaleString()} <span>pt</span></strong></div></div>
   {view.local&&<div className="br-controls br-single-controls"><button disabled={busy} onClick={()=>act(view.paused?'resume':'pause')}>{view.paused?'▶ 再開':'Ⅱ 一時停止'}</button><button disabled={busy} onClick={()=>act('extend',{seconds:30})}>+30秒</button><button disabled={busy} onClick={()=>act('extend',{seconds:60})}>+1分</button><button disabled={busy} onClick={()=>{if(window.confirm('対戦を終了しますか？'))act('finish');}}>終了</button></div>}
   <div className="br-play-grid br-player-grid"><div>
      {last&&<div className={'br-feedback '+(last.kind==='answer'?(last.correct?'br-correct':'br-incorrect'):'br-bonus')} role="status">{last.kind==='answer'?<>{last.correct?'✓ 正解！':'💡 正解：'+last.answer} · +{last.points} pts {!last.correct&&<small>{last.explanation}</small>}</>:last.kind==='chest'?<>🎁 {CHEST_LABELS[last.effect]} {last.target?' ↔ '+last.target:''}</>:'写真の読み込み失敗 · スキップ'}</div>}
      {view.own?.chest?<section className="br-panel br-chest"><h2>🎁 TREASURE CHANCE!</h2><p>3回正解！好きな宝箱を1つ選ぼう。</p><div>{[0,1,2].map(i=><button key={i} disabled={busy||view.paused} onClick={()=>act('chest',{index:i})}><span>🎁</span><b>{i+1}</b></button>)}</div><small>ポイント増減・2倍・半分・ランダム交換のチャンス</small></section>:view.question?<Question key={view.own.slot+':'+view.own.cursor+':'+view.question.id} view={view} act={act} busy={busy} countryName={countryName} renderVisual={renderVisual}/>:<section className="br-panel"><h2>全問題に挑戦しました！</h2><p>ランキングを確認しましょう。</p></section>}

   </div><aside className="br-panel br-leader br-player-leader"><header className="br-leader-head"><div><small>COMPETITION BOARD</small><h2>🏆 ライブランキング</h2></div><span className="br-live-tag"><i/> LIVE</span></header><div className="br-leader-count">{view.players.length} チーム参加中</div><Ranks players={view.players} own={view.own?.slot}/><div className="br-rank-globe" aria-hidden="true"/></aside></div>
   <div className="br-tournament-message br-player-message" role="status"><b>{view.paused?'Ⅱ 一時停止中':'🎮 '+(view.own?.exhausted?'全問題に挑戦しました！':'あなたのチームが回答中です')}</b>{!view.paused&&<span>宝箱まで {view.own?.chest?'GET!':3-(view.own?.correct??0)%3} 正解</span>}</div>
  </div>}
  {end&&<section className="br-panel br-results"><small>FINAL RESULTS</small><h1>🏆 BATTLE COMPLETE!</h1><h2>{view.players[0]?.name} · {view.players[0]?.score.toLocaleString()} pts</h2><Ranks players={view.players} own={view.own?.slot}/><button className="br-primary" onClick={back}>ホームへ戻る</button></section>}
 </div></main>;
}
