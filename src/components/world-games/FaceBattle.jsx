import {useEffect,useRef,useState} from 'react';
import JourneyMascot,{mascotFor} from './JourneyMascot.jsx';
import PhotoCredit from './PhotoCredit.jsx';
import {rubySegments} from '../../utils/schoolQuestionBank.js';
import {playUiSound,prepareUiSound} from '../../utils/uiSound.js';
import {faceAction,facePhase,faceQuestion,faceRemaining,faceWinner} from '../../utils/faceBattle.js';
import './faceBattle.css';
const format=ms=>{const n=Math.ceil(ms/1000);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');};
function PlayerQuestion({q,p,active,paused,dispatch,countryName,renderVisual}){
 const [media,setMedia]=useState(q.photo?.url?'loading':'ready');
 const [shape,setShape]=useState('standard');
 const send=(type,extra={})=>dispatch({type,slot:p.slot,index:p.index,id:q.id,...extra});
 useEffect(()=>{if(media!=='loading')return;const t=setTimeout(()=>setMedia(m=>m==='loading'?'error':m),8500);return()=>clearTimeout(t);},[media]);
 useEffect(()=>{if(active&&!paused&&!p.ready&&!p.feedback){if(media==='ready')send('ready');if(media==='error')send('skip');}},[active,paused,p.ready,p.feedback,media]);
 useEffect(()=>{if(!p.feedback||paused||!active)return;const t=setTimeout(()=>send('advance'),Math.max(0,p.feedback.until-Date.now())+15);return()=>clearTimeout(t);},[p.feedback,paused,active]);
 const read=text=>q.language!=='en'&&q.gradeBand==='elementary'&&q.readings?rubySegments(text,q.readings).map((v,i)=>v.reading?<ruby key={i}>{v.text}<rt>{v.reading}</rt></ruby>:v.text):text;
 const src=q.photo?.url?.startsWith('/')?import.meta.env.BASE_URL+q.photo.url.replace(/^\/+/, ''):q.photo?.url;
 const long=q.choices.some(x=>x.length>22),fb=p.feedback;
 return <div className={'ff-question'+(long?' ff-long':'')+(q.dataVisual?' ff-visual':'')} lang={q.language==='en'?'en':'ja'}>
 <div className={'ff-question-body ff-shape-'+shape}><div className="ff-prompt"><div className="ff-country"><img src={'https://flagcdn.com/w160/'+q.country+'.png'} alt="" onError={e=>{e.currentTarget.style.visibility='hidden';}}/><b>{countryName(q.country,q.language)}</b></div><h2>{read(q.prompt)}</h2>{q.dataVisual&&<div className="ff-data-visual">{renderVisual(q.dataVisual,q.language==='en')}</div>}</div>
 <figure className="ff-photo"><div className="ff-photo-image">{src&&<img src={src} alt={q.language==='en'?'Question photo':'問題の写真'} referrerPolicy="no-referrer" onLoad={e=>{const {naturalWidth:w,naturalHeight:h}=e.currentTarget;if(w&&h){setShape(w/h<.9?'portrait':'standard');setMedia(m=>m==='error'?m:'ready');}}} onError={()=>setMedia('error')}/>} {media==='loading'&&<span role="status">写真を読み込み中…</span>}{media==='error'&&<span role="status">写真を読み込めません</span>}</div><figcaption><PhotoCredit photo={q.photo} english={q.language==='en'}/></figcaption></figure></div>
 <div className="ff-options" aria-label={p.name+' 回答'}>{q.choices.map((v,i)=><button type="button" key={i} className={'ff-opt ff-opt-'+i+(fb&&i===q.correctIndex?' ff-is-correct':'')+(fb&&!fb.correct&&i===fb.choice?' ff-is-wrong':'')} disabled={!active||paused||!p.ready||!!fb||media!=='ready'} onClick={()=>{prepareUiSound();send('answer',{choice:i});}}><b>{'ABCD'[i]}</b><span>{read(v)}</span></button>)}</div>
 {fb&&<div className={'ff-feedback '+(fb.correct?'ff-success':'ff-failure')} role="status"><div className="ff-feedback-icon">{fb.correct?'✓':'×'}</div><strong>{fb.correct?(q.language==='en'?'CORRECT!':'正解！'):(q.language==='en'?'Try again!':'不正解')}</strong><small>{fb.correct?'+1 '+(q.language==='en'?'correct':'正解'):(q.language==='en'?'Answer: ':'正解：')+fb.answer}</small>{fb.correct&&Array.from({length:16},(_,i)=><i key={i} aria-hidden="true" style={{'--angle':i*22.5+'deg','--hue':i*57%360}}/>)}</div>}
 </div>;
}
function FacePlayer({state,slot,now,phase,dispatch,countryName,renderVisual}){
 const p=state.players[slot],q=faceQuestion(state,slot),winner=faceWinner(state),remaining=faceRemaining(state,now);
 const other=state.players[1-slot],result=phase==='finished';
 return <section className={'ff-player ff-player-'+slot} aria-label={p.name+' プレイ画面'}>
 <header className="ff-hud"><div className="ff-identity"><JourneyMascot id={mascotFor(null,slot).id}/><strong>{p.name}</strong><b>{p.correct}<small> 正解</small></b></div><div className={'ff-timer'+(remaining<=30000?' ff-urgent':'')}><span>⌛</span><b>{format(remaining)}</b></div></header>
 {result?<div className="ff-result"><span>{winner===null?'🤝':winner===slot?'🏆':'🌟'}</span><h2>{winner===null?'引き分け！':winner===slot?'勝利！':'ナイスチャレンジ！'}</h2><strong>{p.correct} <small>正解</small></strong><p>{p.attempts}問回答 · 相手 {other.correct}問正解</p></div>:phase==='lobby'?<div className="ff-result"><JourneyMascot id={mascotFor(null,slot).id}/><h2>{p.name} 準備OK？</h2><p>iPadの短い辺に向かい合って座ろう！</p><button type="button" className="ff-start" onClick={()=>{prepareUiSound();dispatch({type:'start'});}}>同時にスタート ▶</button></div>:q?<PlayerQuestion key={p.index+':'+q.id} q={q} p={p} active={phase==='playing'} paused={state.pausedAt!==null} dispatch={dispatch} countryName={countryName} renderVisual={renderVisual}/>:<div className="ff-result"><h2>全問題に挑戦しました！</h2><strong>{p.correct} 正解</strong><p>残り時間が終了するまで待ちましょう。</p></div>}
 {phase==='playing'&&state.pausedAt!==null&&<div className="ff-paused" role="status">Ⅱ 一時停止中</div>}
 </section>;
}
export default function FaceBattle({initial,countryName,renderVisual,onExit}){
 const [state,setState]=useState(initial),[now,setNow]=useState(Date.now),current=useRef(initial);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),120);return()=>clearInterval(t);},[]);
 const dispatch=a=>{const stamp=Date.now(),old=current.current,next=faceAction(old,a,stamp);if(next===old)return;current.current=next;setState(next);setNow(stamp);if(a.type==='answer'){const fb=next.players[a.slot].feedback;playUiSound(fb.correct?'shuffleCorrect':'wrong');}};
 const phase=facePhase(state,now);
 useEffect(()=>{if(phase==='playing'&&state.players.every(p=>p.index===null))dispatch({type:'finish'});},[phase,state.players]);
 const exit=()=>{if(phase!=='playing'||window.confirm('対戦を終了してホームへ戻りますか？'))onExit();};
 return <main className="ff-viewport"><div className="ff-table">
 <FacePlayer state={state} slot={1} now={now} phase={phase} dispatch={dispatch} countryName={countryName} renderVisual={renderVisual}/>
 <div className="ff-divider"><span aria-hidden="true"/>{phase==='playing'?<><button type="button" onClick={()=>dispatch({type:state.pausedAt===null?'pause':'resume'})}>{state.pausedAt===null?'Ⅱ':'▶'}</button><button type="button" className="ff-end" onClick={()=>{if(window.confirm('対戦を終了しますか？'))dispatch({type:'finish'});}}>終了</button></>:<button type="button" onClick={exit}>← ホーム</button>}<span aria-hidden="true"/></div>
 <FacePlayer state={state} slot={0} now={now} phase={phase} dispatch={dispatch} countryName={countryName} renderVisual={renderVisual}/>
 </div></main>;
}
