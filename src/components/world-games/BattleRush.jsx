import {useBgmScene} from '../audio/BgmProvider.jsx';
import WorldCollectionLauncher from './WorldCollection.jsx';
import FaceBattle from './FaceBattle.jsx';
import {createFaceBattle} from '../../utils/faceBattle.js';
import PhotoCredit from './PhotoCredit.jsx';
import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import JourneyMascot,{mascotFor} from './JourneyMascot.jsx';
import {makeBattle,battleAction,battleView,CHEST_LABELS} from '../../../lib/battle-rush-core.js';
import {photoPriorityDeck} from '../../utils/worldGameEngine.js';
import {quizPhotoForPhase} from '../../utils/worldOriginalQuizPhotos.js';
import {rubySegments} from '../../utils/schoolQuestionBank.js';
import {playUiSound,prepareUiSound} from '../../utils/uiSound.js';
import './battleRush.css';
import './battlePremium.css';
import './battleRoleDashboard.css';
import './battleGuidedSetup.css';
import {useSetupViewportFit} from './useWorldViewportFit.js';
import './worldViewportFit.css';
import {isQualityPhotoQuestion} from '../../utils/worldGamePhotoQuality.js';
import {setupCanAdvance,selectBattleRegion} from '../../utils/battleSetup.js';
const clock=()=>Date.now();
const configuredEndpoint=(import.meta.env.VITE_BATTLE_RUSH_API_URL||'').replace(/\/$/,'');
const endpoint=/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(configuredEndpoint)?configuredEndpoint:'';

const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
const messages={invalid_questions:'出題データを確認してください。',room_unavailable:'ルームが見つからないか終了しました。',action_rejected:'最新の状態を確認してください。',busy:'通信が混雑しています。再試行してください。',forbidden:'このルームには参加できません。'};
async function request(body,signal){
 const response=await fetch(endpoint?endpoint+'/room':'/api/battle-rush',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal});
 const data=await response.json();if(!response.ok){const e=Error(messages[data.error]||'通信できません。接続を確認してください。');e.status=response.status;e.view=data.view;throw e;}return data;
}
function deckFor(pool,face=false){
 const available=pool.filter(q=>isQualityPhotoQuestion(q)&&quizPhotoForPhase(q,false)?.url);
 return photoPriorityDeck(available,face?available.length:Math.min(120,available.length)).map(q=>{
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

function Question({view,act,busy,countryName,renderVisual,correctChoice}){
 const q=view.question,own=view.own;
 const [photoRatio,setPhotoRatio]=useState(1.5),[layout,setLayout]=useState(null);
 const questionRef=useRef(null),titleRef=useRef(null);

 const [started,setStarted]=useState(!view.local||correctChoice!=null),[media,setMedia]=useState(q.photo?.url?'loading':'ready'),[sent,setSent]=useState(false);
 useLayoutEffect(()=>{
  if(!started||!q.photo?.url||q.dataVisual||!questionRef.current||!titleRef.current)return;
  const node=questionRef.current,title=titleRef.current;
  const measure=()=>{
   if(window.innerWidth<761||window.innerHeight<480){setLayout(null);return;}
   const css=getComputedStyle(node),gap=parseFloat(css.rowGap)||6;
   const width=node.clientWidth-(parseFloat(css.paddingLeft)||0)-(parseFloat(css.paddingRight)||0);
   const height=node.clientHeight-(parseFloat(css.paddingTop)||0)-(parseFloat(css.paddingBottom)||0)-title.offsetHeight-gap;
   if(width<200||height<100)return;
   const credit=20,answerMin=Math.min(width*.49,Math.max(280,width*.32)),answerRows=Math.max(116,Math.min(160,height*.30));
   const sideWidth=Math.min(width-answerMin-gap,Math.max(1,(height-credit)*photoRatio));
   const sideHeight=Math.min(height-credit,sideWidth/photoRatio);
   const stackHeight=Math.max(1,height-answerRows-gap-credit);
   const stackWidth=Math.min(width,stackHeight*photoRatio);
   const sideArea=sideWidth*sideHeight,stackArea=stackWidth*Math.min(stackHeight,stackWidth/photoRatio);
   const side=height>=184&&sideWidth>=100&&(sideArea>stackArea*.96||stackWidth<width*.84);
   const next=side?{mode:'side',width:Math.round(sideWidth)}:{mode:'stack',width:Math.round(stackWidth)};
   setLayout(old=>old?.mode===next.mode&&old?.width===next.width?old:next);
  };
  measure();const observer=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;observer?.observe(node);observer?.observe(title);window.addEventListener('resize',measure);
  return()=>{observer?.disconnect();window.removeEventListener('resize',measure);};
 },[started,photoRatio,q.photo?.url,q.dataVisual]);
 useEffect(()=>{if(view.paused&&!own.ready)setSent(false);},[view.paused,own.ready]);
 useEffect(()=>{if(!started||media!=='loading')return;const t=setTimeout(()=>setMedia(m=>m==='loading'?'error':m),6500);return()=>clearTimeout(t);},[started,media]);
 useEffect(()=>{if(!started||busy||sent||own.ready||view.paused)return;if(media==='ready'||media==='error'){setSent(true);act(media==='error'?'skip':'ready');}},[started,media,busy,sent,own.ready,act,view.paused]);
 const read=text=>q.language!=='en'&&q.gradeBand==='elementary'&&q.readings?rubySegments(text,q.readings).map((p,i)=>p.reading?<ruby key={i}>{p.text}<rt>{p.reading}</rt></ruby>:p.text):text;
 const src=q.photo?.url?.startsWith('/')?import.meta.env.BASE_URL+q.photo.url.replace(/^\/+/,''):q.photo?.url;
 if(!started)return <section className="br-question br-handoff br-handoff-stage" aria-labelledby="br-handoff-title">
  <div className="br-handoff-content">
   <svg className="br-handoff-art" viewBox="0 0 400 140" aria-hidden="true" focusable="false">
    <defs>
     <linearGradient id="br-pass-blue" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#78c8ff"/><stop offset="1" stopColor="#2456bf"/></linearGradient>
     <linearGradient id="br-pass-purple" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#deabff"/><stop offset="1" stopColor="#6739b6"/></linearGradient>
     <linearGradient id="br-pass-gold" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff4af"/><stop offset=".5" stopColor="#ffd272"/><stop offset="1" stopColor="#bc741b"/></linearGradient>
     <linearGradient id="br-pass-skin" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffecd0"/><stop offset="1" stopColor="#e8a76b"/></linearGradient>
    </defs>
    <g stroke="#25204f" strokeWidth="2.4" strokeLinejoin="round">
     <path d="M0 37 69 56 58 105 0 89Z" fill="url(#br-pass-blue)"/>
     <path d="M64 66 83 69 105 55 Q115 50 118 56 Q120 61 110 69 L102 76 137 84 Q144 87 140 91 Q138 94 131 92 L108 88 139 99 Q145 103 140 107 Q137 109 130 107 L104 99 130 112 Q135 116 130 119 Q126 121 119 117 L96 108 114 119 Q119 123 114 126 Q110 128 103 124 L78 113 56 100Z" fill="url(#br-pass-skin)"/>
     <circle cx="48" cy="96" r="3" fill="#c3dfff" stroke="none"/>
     <g transform="translate(400 0) scale(-1 1)"><path d="M0 37 69 56 58 105 0 89Z" fill="url(#br-pass-purple)"/><path d="M64 66 83 69 105 55 Q115 50 118 56 Q120 61 110 69 L102 76 137 84 Q144 87 140 91 Q138 94 131 92 L108 88 139 99 Q145 103 140 107 Q137 109 130 107 L104 99 130 112 Q135 116 130 119 Q126 121 119 117 L96 108 114 119 Q119 123 114 126 Q110 128 103 124 L78 113 56 100Z" fill="url(#br-pass-skin)"/><circle cx="48" cy="96" r="3" fill="#f1d5ff" stroke="none"/></g>
    </g>
    <g transform="translate(200 62) rotate(6) translate(-200 -62)">
     <rect x="133" y="17" width="134" height="90" rx="10" fill="#aca9d9" stroke="#161333" strokeWidth="3"/>
     <rect x="136" y="18" width="128" height="85" rx="9" fill="#f3edff" stroke="#b7a8ef" strokeWidth="2"/>
     <rect x="144" y="25" width="112" height="70" rx="4" fill="#29215d"/>
     <circle cx="139.5" cy="61" r="1.6" fill="#7b75ae"/>
     <path d="M183 39 H217 L214 56 Q212 68 203 70 V78 H214 V83 H186 V78 H197 V70 Q188 68 186 56Z" fill="url(#br-pass-gold)" stroke="#ffeaaa" strokeWidth="1"/>
     <path d="M184 43 H175 V49 Q175 60 190 62 M216 43 H225 V49 Q225 60 210 62" fill="none" stroke="#ffdb7c" strokeWidth="3"/>
     <path d="M181 76 Q162 65 166 45 M219 76 Q238 65 234 45" fill="none" stroke="#eab956" strokeWidth="2.3"/>
     {Array.from({length:4},(_,i)=><g key={i} fill="#f3c663"><ellipse cx={169+i*2.7} cy={51+i*6} rx="2.8" ry="5" transform={`rotate(-35 ${169+i*2.7} ${51+i*6})`}/><ellipse cx={231-i*2.7} cy={51+i*6} rx="2.8" ry="5" transform={`rotate(35 ${231-i*2.7} ${51+i*6})`}/></g>)}
    </g>
    <path d="M154 112 Q195 136 239 114" fill="none" stroke="url(#br-pass-gold)" strokeWidth="5" strokeLinecap="round"/><path d="m228 108 17 3-11 13Z" fill="url(#br-pass-gold)"/>
    <path d="m213 7-4 8 M231 3-6 12 M244 10-8 8" fill="none" stroke="#ffdf84" strokeWidth="4" strokeLinecap="round"/>
   </svg>
   <h2 id="br-handoff-title" className="br-handoff-title"><span aria-hidden="true">❦</span><strong>{own.name} の番！</strong><span aria-hidden="true">❦</span></h2>
   <p className="br-handoff-instruction">この端末を次のチームに渡してください</p>
   <p className="br-handoff-guide">準備ができたら「回答を始める」を押してください</p>
   <button className="br-primary br-handoff-start" disabled={view.paused||busy} onClick={()=>{prepareUiSound();setStarted(true);}}>{view.paused?'一時停止中':'回答を始める'} <span aria-hidden="true">→</span></button>
  </div>
 </section>;
 return <section ref={questionRef} className={'br-question'+(q.photo?.url&&!q.dataVisual?' br-has-photo br-adaptive-'+(layout?.mode||'stack'):'')} style={layout?{'--br-fit-width':`${layout.width}px`}:undefined} lang={q.language==='en'?'en':'ja'}>
  <div className="br-question-title" ref={titleRef}><header className="br-country"><img src={'https://flagcdn.com/w160/'+q.country+'.png'} alt="" onError={e=>{e.currentTarget.style.display='none';}}/><div><small>WORLD CHALLENGE · QUESTION {String(own.cursor+1).padStart(2,'0')}</small><h2>{countryName(q.country,q.language)}</h2></div><div className="br-question-score"><small>YOUR SCORE</small><strong>⚡ {own.score.toLocaleString()} <span>pts</span></strong></div></header>
  <h2 className="br-prompt">{read(q.prompt)}</h2></div>
  {q.dataVisual&&renderVisual(q.dataVisual,q.language==='en')}
  {q.photo?.url&&<figure className="br-photo"><div className="br-photo-stage"><img src={src} alt={q.language==='en'?'Question photo':'問題の写真'} referrerPolicy="no-referrer" onLoad={e=>{const {naturalWidth:w,naturalHeight:h}=e.currentTarget;if(w&&h){setPhotoRatio(w/h);setMedia(m=>m==='error'?m:'ready');}}} onError={()=>setMedia('error')}/></div><figcaption><PhotoCredit photo={q.photo} english={q.language==='en'}/></figcaption></figure>}
  {media==='loading'&&<p role="status">写真を読み込み中…</p>}{media==='error'&&<p role="status">写真が表示できないため次の問題へ移動します。</p>}
  <div className="br-options" aria-label="回答を選択">{q.choices.map((v,i)=><button key={i} className={correctChoice===i?'br-answer-glow':undefined} disabled={busy||view.paused||!own.ready||media!=='ready'} onClick={()=>act('answer',{index:i})}><b>{'ABCD'[i]}</b><span className={v.length>80?'br-answer-long':v.length>40?'br-answer-medium':undefined}>{read(v)}</span><i>›</i></button>)}</div>
  {!own.ready&&sent&&!busy&&<button className="br-subtle" onClick={()=>setSent(false)}>準備・通信を再試行</button>}
 </section>;
}
function CorrectBurst({result}){return <div className="br-correct-burst" role="status" aria-live="polite"><div className="br-burst-rays" aria-hidden="true"/><div className="br-burst-ring" aria-hidden="true"/>{Array.from({length:28},(_,i)=><i className="br-burst-confetti" aria-hidden="true" key={i} style={{'--angle':`${i*360/28}deg`,'--distance':`${100+(i%5)*29}px`,'--hue':(i*53)%360,'--delay':`${(i%4)*.025}s`}}/>)}<div className="br-burst-medal" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M15 33 27 45 49 20" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/></svg></div><div className="br-burst-ribbon"><span aria-hidden="true">❦</span> {result.english?'Correct!':'正解！'} <strong>+{result.points} pt</strong> <span aria-hidden="true">❦</span></div>{result.name&&<small>{result.name}</small>}</div>;}
export default function BattleRush({pool,listMode,quizSource,bankLoading,grade,setGrade,elementaryStage,setElementaryStage,language,setLanguage,selected,setSelected,regions,domains,setDomains,domainOptions,countries,regionLabels,photoOnly,setPhotoOnly,countryName,renderVisual,onBack}){
 const [role,setRole]=useState(null),[screen,setScreen]=useState('mode'),[duration,setDuration]=useState(180),[names,setNames]=useState(['TEAM 1','TEAM 2']),[code,setCode]=useState(''),[team,setTeam]=useState(''),[session,setSession]=useState(null);
 const [setupStep,setSetupStep]=useState(0),[face,setFace]=useState(null);
 const [local,setLocal]=useState(null),[remote,setRemote]=useState(null),[offset,setOffset]=useState(0),[now,setNow]=useState(clock),[busy,setBusy]=useState(false),[error,setError]=useState(''),[network,setNetwork]=useState(true);
 const [celebration,setCelebration]=useState(null),answerSnapshot=useRef(null);
 const busyRef=useRef(false),alive=useRef(true),controller=useRef(null),sessionRef=useRef(null),lastSound=useRef('');
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;controller.current?.abort();};},[]);
 useEffect(()=>{const t=setInterval(()=>setNow(clock()),250);return()=>clearInterval(t);},[]);
 const view=local?battleView(local,'local-host',now):remote;
 useBgmScene(role==='join'||(view&&!view.local&&view.role!=='host')?'silent':view?.phase==='finished'?'results':view?.phase==='playing'?'battle':view?.phase==='lobby'?'lobby':'battle',20);
 const setupFitRef=useSetupViewportFit('battle',screen+'-'+setupStep+'-'+String(!!view));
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
  if(type==='answer'){if(celebration||busyRef.current)return;prepareUiSound();answerSnapshot.current={view,index:extra.index};}
  const action={type,...(view?.own?{cursor:view.own.cursor,questionId:view.question?.id}:{}),...extra};
  if(local){const result=battleAction(local,'local-host',action,clock());if(result.error){setError(messages[result.error]);return;}setError('');setLocal(result.state);setNow(clock());}
  else if(session)void run({...session,...action});
 };
 const enter=async()=>{
  if(bankLoading||!pool.length||busyRef.current)return;
  if(!setupCanAdvance({listMode,step:2,grade,language,duration,selected,domains,eligibleCount,bankLoading,role,names}))return;
  const deck=deckFor(pool,role==='face');if(!deck.length){setError('利用できる問題がありません。');return;}
  if(role==='face'){try{setFace(createFaceBattle(deck,names,duration));}catch(e){setError('対面バトルには2問以上の写真付き問題が必要です。');}return;}
  if(role==='single'){try{setLocal(makeBattle({deck,duration,hostToken:'local-host',localNames:names}));setScreen('room');}catch(e){setError('設定を確認してください。');}return;}
  const secret=token();await run({type:'create',token:secret,deck,duration},data=>{const s={code:data.code,token:secret};setSession(s);sessionRef.current=s;setScreen('room');});
 };
 const join=()=>{if(!/^\d{6}$/.test(code)||!team.trim())return;const secret=token();void run({type:'join',code,token:secret,name:team},data=>{const s={code:data.code,token:secret};setSession(s);sessionRef.current=s;setScreen('room');});};
 const back=()=>{if(view?.phase==='playing'&&!window.confirm('ゲームから退出しますか？'))return;if(session&&view?.role==='host')request({...session,type:'close'}).catch(()=>{});onBack();};
 const choose=r=>{if(r==='face')setNames(old=>[old[0]||'TEAM 1',old[1]||'TEAM 2']);setRole(r);setSetupStep(0);setScreen(r==='join'?'join':'settings');setError('');};
 const last=view?.local?view.event?.feedback:view?.own?.last;
 useLayoutEffect(()=>{const k=view?.local?String(view.event?.sequence||''):view?.own?view.own.slot+':'+view.own.cursor+':'+last?.kind+':'+last?.effect:'';if(last&&k!==lastSound.current){lastSound.current=k;const snapshot=answerSnapshot.current;answerSnapshot.current=null;playUiSound(last.kind==='answer'?(last.correct?'shuffleCorrect':'wrong'):last.kind==='chest'?'coin':'tap');if(last.kind==='answer'&&last.correct&&view?.phase==='playing'){setCelebration({key:k,points:last.points,view:snapshot?.view,index:snapshot?.index,english:snapshot?.view?.question?.language==='en',name:view.local?view.event?.name:null});}}},[last,view?.own?.cursor,view?.own?.slot,view?.event?.sequence,view?.phase,view?.local]);
 useEffect(()=>{if(!celebration)return;const t=setTimeout(()=>setCelebration(null),1050);return()=>clearTimeout(t);},[celebration]);
 const shownView=celebration?.view||view;
 const end=!!view&&view.phase==='finished',host=view?.role==='host'||view?.local;
 const isRemoteHost=view?.role==='host',gameNow=now+(local?0:offset);
 const eligibleCount=useMemo(()=>pool.filter(q=>isQualityPhotoQuestion(q)&&quizPhotoForPhase(q,false)?.url&&q.prompt.length<=2000&&q.choices.every(x=>x.length<=500)).length,[pool]);
 const allIds=useMemo(()=>countries.map(c=>c.iso),[countries]);
 const allSelected=allIds.length>0&&allIds.every(id=>selected.includes(id));
 const settingsReady=setupCanAdvance({listMode,step:setupStep,grade,language,duration,selected,domains,eligibleCount,bankLoading,role,names});
 const headings=['基本設定','出題内容','最終確認'];
 const goSetup=step=>{setSetupStep(step);setError('');};
 const stepBack=()=>{if(screen==='settings'&&setupStep>0){goSetup(setupStep-1);return;}setScreen(screen==='roles'?'mode':screen==='join'||role==='host'?'roles':'mode');setError('');};
 const summary=[['遊び方',role==='face'?'対面バトル（2人同時）':role==='single'?'1台・交代制':'複数端末・ホスト'],['学年',({all:'全学年',elementary:'小学校',middle:'中学校',high:'高校'})[grade]||grade],['言語',language==='en'?'English':'日本語'],['制限時間',duration/60+'分'],['出題形式','写真クイズのみ'],['地域',allSelected?'全世界':selected.length+'か国・地域'],['カテゴリー',domainOptions.filter(([id])=>domains.includes(id)).map(([,label])=>label).join('・')],['参加チーム',role==='face'?'2人（固定）':role==='single'?names.length+'チーム':'2〜40チーム（入室時に確定）']];
 const showRules=<div className="br-rule-strip">{role==='face'?<><span>✓ 正解数で勝負</span><span>⏱ 2人同時・共通タイマー</span><span>📷 異なる写真問題</span></>:<><span>⚡ 正解 50〜100 pts</span><span>💡 不正解 +10 pts</span><span>🎁 3正解で宝箱</span></>}</div>;
 if(face)return <FaceBattle initial={face} countryName={countryName} renderVisual={renderVisual} onExit={onBack}/>;
 return <main className={'br-arena'+(view?.phase==='playing'?' br-in-play':'')+(view?.phase==='playing'&&!isRemoteHost?' br-player-arena':'')+(!view||view.phase==='lobby'?' br-guided-arena':'')}><div className="br-bg" aria-hidden="true"/><div className="br-sparks" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i}}/>)}</div><div className="br-wrap">
  <header className="br-top"><button onClick={back}>← ホーム</button><b>🏆 WORLD QUIZ BATTLE</b><button onClick={()=>document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.()}>⛶</button></header>
  {error&&<div className="br-error" role="alert">{error}</div>}{session&&!network&&<div className="br-error" role="status">接続が不安定です。再接続中…</div>}
  {!view&&<section ref={setupFitRef} className={'br-panel br-setup br-setup-'+screen+' br-guided-setup'}>
   <div className="br-setup-brand"><div className="br-gold-trophy" aria-hidden="true">❦ 🏆 ❦</div><div className="br-brand-title">WORLD QUIZ BATTLE</div><small>GLOBAL QUIZ TOURNAMENT</small></div>
   {screen==='settings'?<nav className="br-stepper" aria-label="設定の進行状況">{headings.map((label,i)=><button key={label} type="button" disabled={i>setupStep||busy} aria-current={i===setupStep?'step':undefined} onClick={()=>goSetup(i)}><i>{i<setupStep?'✓':i+1}</i>{label}</button>)}</nav>:showRules}
   <div className="br-guided-heading"><h1>{screen==='mode'?'どんな遊び方にする？':screen==='roles'?'役割を選ぼう':screen==='join'?'ルームに参加':'プレイ設定 '+(setupStep+1)+' / 3'}</h1><p>{screen==='mode'?'端末に合わせて、世界クイズ大会に挑戦！':screen==='roles'?'先生と参加チーム、それぞれの役割を選択':screen==='join'?'ホストから共有された6桁のコードを入力してください':['まずは基本設定を選びましょう','地域やカテゴリーを絞り込みましょう','大会の設定を確認して、対戦を始めましょう'][setupStep]}</p></div>
   {screen==='mode'&&<div className="br-mode-grid br-face-mode-grid"><button onClick={()=>choose('single')}><span>🎮</span><b>1台・交代制</b><small>端末を順番に渡して対戦</small><i>すぐに設定へ →</i></button><button onClick={()=>choose('face')}><span>⚔️</span><b>対面バトル</b><small>1台のiPadで2人同時プレイ</small><i>2人で対戦 →</i></button><button onClick={()=>setScreen('roles')}><span>🌐</span><b>複数端末で遊ぶ</b><small>最大40チームが同時回答</small><i>役割を選ぶ →</i></button></div>}
   {screen==='roles'&&<div className="br-mode-grid"><button onClick={()=>choose('host')}><span>👑</span><b>ホストになる</b><small>ルーム作成・投影・時間管理</small><i>ルームを作成 →</i></button><button onClick={()=>choose('join')}><span>🔑</span><b>参加者になる</b><small>6桁コードで参加</small><i>コードを入力 →</i></button></div>}
   {screen==='join'&&<form className="br-wizard-panel br-join-form" onSubmit={e=>{e.preventDefault();join();}}><label className="br-join-line"><span><i>STEP 1</i> 🔑 ルームコード</span><div className="br-code-entry"><div className="br-code-digits" aria-hidden="true">{Array.from({length:6},(_,i)=><b key={i} className={i===code.length?'br-digit-next':''}>{code[i]||'·'}</b>)}</div><input aria-label="6桁のルームコード" value={code} onChange={e=>setCode(e.target.value.replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/\D/g,'').slice(0,6))} inputMode="numeric" autoComplete="one-time-code" maxLength={6}/></div></label><label className="br-join-line"><span><i>STEP 2</i> 👥 チーム名</span><input aria-label="チーム名" value={team} onChange={e=>setTeam(e.target.value)} maxLength={24} placeholder="例：3年1組、チームサクラ"/></label><div className="br-join-line"><span><i>STEP 3</i> ▶ 参加</span><button type="submit" className="br-primary br-join-primary" disabled={busy||code.length!==6||!team.trim()}>{busy?'参加中…':'参加する →'}</button></div><p className="br-wizard-hint">ⓘ コードがわからない場合はホストに確認してください。</p></form>}
   {screen==='settings'&&<>
    {setupStep===0&&<div className="br-wizard-panel br-basic-settings">
     {quizSource}
     <section className="br-wizard-group"><h3>🎓 学年</h3><div className="br-wizard-choices br-cols-3">{[...(listMode?[['all','全学年']]:[]),['elementary','小学校'],['middle','中学校'],['high','高校']].map(([id,label])=><button type="button" key={id} aria-pressed={grade===id} onClick={()=>setGrade(id)}>{label}</button>)}</div>{grade==='elementary'&&<div className="br-wizard-choices br-cols-3" role="group" aria-label="小学校の学年区分">{[['all','小学校すべて'],['first','小1年・はじめて'],['lower','小1〜3年'],['upper','小4〜6年']].map(([id,label])=><button type="button" key={id} aria-pressed={elementaryStage===id} onClick={()=>setElementaryStage(id)}>{label}</button>)}</div>}</section>
     <section className="br-wizard-group"><h3>🌐 言語</h3><div className="br-wizard-choices br-cols-2">{[['ja','日本語'],['en','English']].map(([id,label])=><button type="button" key={id} aria-pressed={language===id} onClick={()=>setLanguage(id)}>{label}</button>)}</div></section>
     <section className="br-wizard-group"><h3>⏱ 制限時間</h3><div className="br-wizard-choices br-cols-6">{[60,120,180,300,600,900].map(n=><button type="button" key={n} aria-pressed={duration===n} onClick={()=>setDuration(n)}>{n/60}分</button>)}</div></section>
     <section className="br-wizard-group"><h3>🖼 出題形式</h3><div className="br-wizard-choices br-cols-2"><button type="button" aria-pressed={true} disabled>📷 写真クイズのみ</button><p className="br-wizard-hint">写真がある一次選別済みの問題で対戦します。</p></div></section>
    </div>}
    {setupStep===1&&<div className="br-wizard-panel br-content-settings">
     <section className="br-wizard-group"><h3>📍 地域 <small>{selected.length}か国・地域</small></h3><div className="br-wizard-choices br-region-choices"><button type="button" aria-pressed={allSelected} onClick={()=>setSelected(allIds)}>🌐 全世界</button>{regions.map(r=>{const ids=countries.filter(c=>c.region===r).map(c=>c.iso),active=!allSelected&&ids.length>0&&ids.every(x=>selected.includes(x));return <button type="button" key={r} aria-pressed={active} onClick={()=>setSelected(old=>selectBattleRegion(old,allIds,ids))}>{regionLabels[r]||r}</button>;})}</div><p className="br-wizard-hint">地域は複数選択できます。全世界から地域を選ぶと、その地域に絞り込みます。</p><WorldCollectionLauncher countries={countries} selected={selected} onApply={setSelected}/></section>
     <section className="br-wizard-group"><h3>📚 カテゴリー <small>{domains.length} / {domainOptions.length} 選択中</small></h3><div className="br-wizard-choices br-category-choices">{domainOptions.map(([id,label],i)=><button type="button" key={id} aria-pressed={domains.includes(id)} onClick={()=>setDomains(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])}>{['🌍','⏱','💬','🎨','🌸','💡'][i%6]} {label}</button>)}</div><div className="br-selection-tools"><button type="button" onClick={()=>setDomains(domainOptions.map(([id])=>id))}>全選択</button><button type="button" onClick={()=>setDomains([])}>解除</button></div></section>
     {(!selected.length||!domains.length)&&<p role="status" className="br-wizard-warning">地域とカテゴリーをそれぞれ1つ以上選択してください。</p>}{!bankLoading&&selected.length>0&&domains.length>0&&!eligibleCount&&<p role="status" className="br-wizard-warning">利用できる問題がありません。地域・カテゴリーを広げるか、基本設定を変更してください。</p>}
    </div>}
    {setupStep===2&&<div className="br-wizard-panel br-confirm-settings"><div className="br-confirm-rules">
      {role==='face'?<section className="br-wizard-group"><h3>👥 2人同時プレイ</h3><p>iPadを縦に置いて短辺側に向かい合って座ります。</p><div className="br-team-name-grid">{names.map((n,i)=><label key={i}><BattleAvatar slot={i}/><input aria-label={'プレイヤー '+(i+1)+' の名前'} value={n} placeholder={'TEAM '+(i+1)} maxLength={24} onChange={e=>setNames(old=>old.map((x,j)=>i===j?e.target.value:x))}/></label>)}</div></section>:role==='single'?<><section className="br-wizard-group"><h3>👥 チーム数</h3><div className="br-wizard-choices br-cols-7">{[2,3,4,5,6,7,8].map(n=><button type="button" key={n} aria-pressed={names.length===n} onClick={()=>setNames(old=>Array.from({length:n},(_,i)=>old[i]||'TEAM '+(i+1)))}>{n}</button>)}</div><details><summary>チーム名を変更（任意）</summary><div className="br-team-name-grid">{names.map((n,i)=><label key={i}><BattleAvatar slot={i}/><input aria-label={'チーム '+(i+1)+' の名前'} value={n} placeholder={'TEAM '+(i+1)} maxLength={24} onChange={e=>setNames(old=>old.map((x,j)=>i===j?e.target.value:x))}/></label>)}</div></details></section></>:<section className="br-wizard-group"><h3>👥 参加チーム</h3><strong className="br-confirm-big">2〜40 チーム</strong><p>ルーム作成後に6桁コードを共有し、参加者を確認して開始します。</p></section>}
      <section className="br-wizard-group"><h3>🏆 大会ルール</h3><div className="br-confirm-rule-list">{role==='face'?<><span>✓ 正解1問 = 1点、不正解0点</span><span>🎲 2人に重複しないランダム出題</span><span>⚔ 同時に自分のペースで回答</span><span>🏆 制限時間内の正解数で勝敗</span></>:<><span>⚡ 正解 50〜100 pt / 不正解 +10 pt</span><span>🎁 3正解ごとに宝箱（ポイント交換など）</span><span>✓ 正解は回答後に自動表示</span><span>⏱ {role==='single'?'交代で回答':'各チームが自分のペースで回答'}・制限時間で終了</span></>}</div></section>
     </div><section className="br-summary-panel"><h3>▤ 今回の設定</h3><dl>{summary.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section></div>}
    <footer className="br-wizard-footer"><button type="button" className="br-subtle" disabled={busy} onClick={stepBack}>← 戻る</button><div className="br-available-count" role="status"><small>{bankLoading?'問題を読み込み中…':'利用可能な問題'}</small><strong>{bankLoading?'…':eligibleCount.toLocaleString()} <span>問</span></strong>{!bankLoading&&<small>{role==='face'?'全問題からランダム出題':'最大'+Math.min(120,eligibleCount)+'問を準備'}</small>}</div>{setupStep<2?<button type="button" className="br-primary" disabled={busy||!settingsReady} onClick={()=>goSetup(setupStep+1)}>次へ →</button>:<button type="button" className="br-primary" disabled={busy||!settingsReady} onClick={enter}>{busy?'準備中…':role==='face'?'対面バトル準備 →':role==='single'?'対戦準備 →':'ルーム作成 →'}</button>}</footer>
   </>}
   {screen!=='mode'&&screen!=='settings'&&<button type="button" className="br-subtle br-guided-back" disabled={busy} onClick={stepBack}>← 戻る</button>}
  </section>}
  {view?.phase==='lobby'&&<section className="br-panel br-guided-lobby"><div className="br-setup-brand"><div className="br-gold-trophy">❦ 🏆 ❦</div><div className="br-brand-title">WORLD QUIZ BATTLE</div><small>GLOBAL QUIZ TOURNAMENT</small></div><div className="br-guided-heading"><h1>{view.local?'対戦準備':'参加ロビー'}</h1><p>{view.local?'準備できたらスタート！':host?'参加者は6桁コードで入室してください。':'ホストの開始を待っています。'}</p></div>{session&&<div className="br-lobby-code"><small>ROOM CODE</small><div className="br-code-digits">{session.code.split('').map((n,i)=><b key={i}>{n}</b>)}</div></div>}<div className="br-lobby-teams"><h2>👥 {view.players.length} チーム参加中</h2><div className="br-lobby-roster">{view.players.map(p=><div className="br-lobby-team" key={p.slot}><BattleAvatar slot={p.slot}/><strong>{p.name}</strong>{host&&!view.local&&<button disabled={busy} onClick={()=>act('remove',{slot:p.slot})}>解除</button>}</div>)}</div></div>{host?<button className="br-primary" disabled={busy||view.players.length<2} onClick={()=>act('start')}>🚀 バトル開始！</button>:<p role="status" className="br-lobby-wait">開始を待っています…</p>}{showRules}</section>}
  {view?.phase==='playing'&&isRemoteHost&&<HostDashboard view={view} now={gameNow} busy={busy} act={act} network={network}/>}
  {view?.phase==='playing'&&!isRemoteHost&&<div className="br-player-dashboard"><TournamentTitle role={view.local?'single':'player'} players={view.players.length}/>
   <div className="br-player-hud"><div className="br-player-identity"><BattleAvatar slot={view.own?.slot??0}/><div><small>{view.local?'SINGLE DEVICE':'PLAYER · '+(session?.code||'')}</small><h2>{view.own?.name}</h2></div></div><Timer deadline={view.deadline} now={gameNow} pausedAt={view.pausedAt}/><div className="br-player-score"><small>チームの得点</small><strong>⚡ {(view.own?.score??0).toLocaleString()} <span>pt</span></strong></div></div>
   {view.local&&<div className="br-controls br-single-controls"><button disabled={busy} onClick={()=>act(view.paused?'resume':'pause')}>{view.paused?'▶ 再開':'Ⅱ 一時停止'}</button><button disabled={busy} onClick={()=>act('extend',{seconds:30})}>+30秒</button><button disabled={busy} onClick={()=>act('extend',{seconds:60})}>+1分</button><button disabled={busy} onClick={()=>{if(window.confirm('対戦を終了しますか？'))act('finish');}}>終了</button></div>}
   <div className="br-play-grid br-player-grid"><div className="br-question-column">
      {last&&!(last.kind==='answer'&&last.correct)&&!celebration&&<div className={'br-feedback '+(last.kind==='answer'?(last.correct?'br-correct':'br-incorrect'):'br-bonus')} role="status">{last.kind==='answer'?<>{last.correct?'✓ 正解！':'💡 正解：'+last.answer} · +{last.points} pts {!last.correct&&<small>{last.explanation}</small>}</>:last.kind==='chest'?<>🎁 {CHEST_LABELS[last.effect]} {last.target?' ↔ '+last.target:''}</>:'写真の読み込み失敗 · スキップ'}</div>}
      {shownView.own?.chest?<section className="br-panel br-chest"><h2>🎁 TREASURE CHANCE!</h2><p>3回正解！好きな宝箱を1つ選ぼう。</p><div>{[0,1,2].map(i=><button key={i} disabled={busy||!!celebration||view.paused} onClick={()=>act('chest',{index:i})}><span>🎁</span><b>{i+1}</b></button>)}</div><small>ポイント増減・2倍・半分・ランダム交換のチャンス</small></section>:shownView.question?<Question key={shownView.own.slot+':'+shownView.own.cursor+':'+shownView.question.id} view={shownView} act={act} busy={busy||!!celebration} countryName={countryName} renderVisual={renderVisual} correctChoice={celebration?.index}/>:<section className="br-panel"><h2>全問題に挑戦しました！</h2><p>ランキングを確認しましょう。</p></section>}

   {celebration&&<CorrectBurst key={celebration.key} result={celebration}/>}</div><aside className="br-panel br-leader br-player-leader"><header className="br-leader-head"><div><small>COMPETITION BOARD</small><h2>🏆 ライブランキング</h2></div><span className="br-live-tag"><i/> LIVE</span></header><div className="br-leader-count">{view.players.length} チーム参加中</div><Ranks players={view.players} own={view.own?.slot}/><div className="br-rank-globe" aria-hidden="true"/></aside></div>
   <div className="br-tournament-message br-player-message" role="status"><b>{view.paused?'Ⅱ 一時停止中':'🎮 '+(view.own?.exhausted?'全問題に挑戦しました！':'あなたのチームが回答中です')}</b>{!view.paused&&<span>宝箱まで {view.own?.chest?'GET!':3-(view.own?.correct??0)%3} 正解</span>}</div>
  </div>}
  {end&&<section className="br-panel br-results"><small>FINAL RESULTS</small><h1>🏆 BATTLE COMPLETE!</h1><h2>{view.players[0]?.name} · {view.players[0]?.score.toLocaleString()} pts</h2><Ranks players={view.players} own={view.own?.slot}/><button className="br-primary" onClick={back}>ホームへ戻る</button></section>}
 </div></main>;
}
