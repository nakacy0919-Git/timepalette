import {useEffect,useId,useRef,useState} from 'react';
import {useBgmControls} from '../audio/BgmProvider.jsx';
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
 <div className={'ff-question-body ff-shape-'+shape}><div className="ff-prompt"><div className="ff-country"><img src={'https://flagcdn.com/w160/'+q.country+'.png'} alt="" onError={e=>{e.currentTarget.style.visibility='hidden';}}/><b>{countryName(q.country,q.language)}</b></div><div className="ff-prompt-copy"><h2>{read(q.prompt)}</h2>{q.dataVisual&&<div className="ff-data-visual">{renderVisual(q.dataVisual,q.language==='en')}</div>}</div></div>
 <figure className="ff-photo"><div className="ff-photo-image">{src&&<img src={src} alt={q.language==='en'?'Question photo':'問題の写真'} referrerPolicy="no-referrer" onLoad={e=>{const {naturalWidth:w,naturalHeight:h}=e.currentTarget;if(w&&h){setShape(w/h<.9?'portrait':'standard');setMedia(m=>m==='error'?m:'ready');}}} onError={()=>setMedia('error')}/>} {media==='loading'&&<span role="status">写真を読み込み中…</span>}{media==='error'&&<span role="status">写真を読み込めません</span>}</div><figcaption><PhotoCredit photo={q.photo} english={q.language==='en'}/></figcaption></figure></div>
 <div className="ff-options" aria-label={p.name+' 回答'}>{q.choices.map((v,i)=><button type="button" key={i} className={'ff-opt ff-opt-'+i+(fb&&i===q.correctIndex?' ff-is-correct':'')+(fb&&!fb.correct&&i===fb.choice?' ff-is-wrong':'')} disabled={!active||paused||!p.ready||!!fb||media!=='ready'} onClick={()=>{prepareUiSound();send('answer',{choice:i});}}><b>{'ABCD'[i]}</b><span className="ff-opt-label">{read(v)}</span>{fb&&i===q.correctIndex&&<span className="ff-option-check" aria-hidden="true">✓</span>}</button>)}</div>
 {fb&&<div className={'ff-feedback '+(fb.correct?'ff-success':'ff-failure')} role="status">{fb.correct&&<><div className="ff-answer-rays" aria-hidden="true"/><div className="ff-answer-ring" aria-hidden="true"/><div className="ff-answer-sparkles" aria-hidden="true">{Array.from({length:8},(_,i)=><span key={i} style={{'--angle':i*45+'deg','--delay':i%3*.06+'s'}}>✦</span>)}</div></>}<div className="ff-feedback-icon">{fb.correct?'✓':'×'}</div><strong>{fb.correct?(q.language==='en'?'CORRECT!':'正解！'):(q.language==='en'?'Try again!':'不正解')}</strong><small>{fb.correct?'+1 '+(q.language==='en'?'correct':'正解'):(q.language==='en'?'Answer: ':'正解：')+fb.answer}</small>{fb.correct&&Array.from({length:28},(_,i)=><i key={i} aria-hidden="true" style={{'--angle':i*360/28+'deg','--hue':i*57%360,'--distance':(70+i%5*25)+'px','--delay':i%4*.025+'s'}}/>)}</div>}
 </div>;
}
function TrophyArt(){const uid=useId().replace(/:/g,'');const gold='url(#'+uid+'gold)';return <svg className="ff-trophy-art" viewBox="0 0 240 150" aria-hidden="true"><defs><linearGradient id={uid+'gold'} x1="0" x2="1" y1="0" y2=".25"><stop stopColor="#a86108"/><stop offset=".22" stopColor="#fff2a3"/><stop offset=".43" stopColor="#ffc334"/><stop offset=".68" stopColor="#fff7c3"/><stop offset="1" stopColor="#b16c08"/></linearGradient></defs><g fill="none" stroke={gold} strokeWidth="7"><path d="M83 29H59C38 29 44 65 81 75M157 29H181C202 29 196 65 159 75"/></g><path d="M79 20H161L157 62Q153 88 127 91V115H143V123H97V115H113V91Q87 88 83 62Z" fill={gold} stroke="#ffea9e" strokeWidth="2"/><path d="M120 33 127 47 143 49 131 60 134 76 120 68 106 76 109 60 97 49 113 47Z" fill="#fff4ad" stroke="#bd7b17" strokeWidth="1.5"/><rect x="87" y="123" width="66" height="11" rx="4" fill={gold}/>{[false,true].map(mirror=><g key={String(mirror)} transform={mirror?'translate(240 0) scale(-1 1)':undefined} fill={gold}><path d="M83 132Q37 111 30 48" fill="none" stroke={gold} strokeWidth="2.5"/>{Array.from({length:7},(_,i)=>{const x=32+i*i*.9,y=53+i*11;return <g key={i} transform={'translate('+x+' '+y+') rotate('+(-29-i*6)+')'}><ellipse cx="-7" cy="-3" rx="4.8" ry="10"/><ellipse cx="6" cy="4" rx="4.5" ry="9" transform="rotate(60 6 4)"/></g>;})}</g>)}</svg>;}
function FaceResult({p,other,winner}){const won=winner===p.slot,tied=winner===null,rate=p.attempts?Math.round(p.correct/p.attempts*100):0;return <div className={'ff-result ff-final-result '+(won?'ff-winner':tied?'ff-tie':'ff-runner-up')} role="status"><div className="ff-final-backdrop" aria-hidden="true"/><div className="ff-final-orbit" aria-hidden="true"/>{won&&<><div className="ff-victory-rays" aria-hidden="true"/><div className="ff-victory-ring" aria-hidden="true"/>{Array.from({length:36},(_,i)=><i className="ff-victory-confetti" key={i} aria-hidden="true" style={{'--x':(i*37%100)+'%','--drift':(i%2===0?1:-1)*(30+i%6*14)+'px','--delay':i%12*.09+'s','--hue':i%3===0?43:i%3===1?192:286,'--spin':(i%2===0?1:-1)*(280+i%7*100)+'deg'}}/>)}<TrophyArt/></>}{!won&&<div className="ff-final-symbol" aria-hidden="true">{tied?'🤝':'✦'}</div>}<h2 className="ff-final-title">{won?'勝利！':tied?'引き分け！':'ナイスチャレンジ！'}</h2><div className="ff-final-score"><strong>{p.correct}</strong><b>正解</b></div><p className="ff-final-stats">{p.attempts}問回答 · 正解率 {rate}% · 相手 {other.correct}問正解</p></div>;}
function FacePlayer({state,slot,now,phase,dispatch,countryName,renderVisual}){
 const p=state.players[slot],q=faceQuestion(state,slot),winner=faceWinner(state),remaining=faceRemaining(state,now);
 const other=state.players[1-slot],result=phase==='finished';
 return <section className={'ff-player ff-player-'+slot} aria-label={p.name+' プレイ画面'}>
 <header className="ff-hud"><div className="ff-identity"><JourneyMascot id={mascotFor(null,slot).id}/><strong>{p.name}</strong><b>{p.correct}<small> 正解</small></b></div><div className={'ff-timer'+(remaining<=30000?' ff-urgent':'')}><span>⌛</span><b>{format(remaining)}</b></div></header>
 {result?<FaceResult p={p} other={other} winner={winner}/>:phase==='lobby'?<div className="ff-result"><JourneyMascot id={mascotFor(null,slot).id}/><h2>{p.name} 準備OK？</h2><p>iPadの短い辺に向かい合って座ろう！</p><button type="button" className="ff-start" onClick={()=>{prepareUiSound();dispatch({type:'start'});}}>同時にスタート ▶</button></div>:q?<PlayerQuestion key={p.index+':'+q.id} q={q} p={p} active={phase==='playing'} paused={state.pausedAt!==null} dispatch={dispatch} countryName={countryName} renderVisual={renderVisual}/>:<div className="ff-result"><h2>全問題に挑戦しました！</h2><strong>{p.correct} 正解</strong><p>残り時間が終了するまで待ちましょう。</p></div>}
 {phase==='playing'&&state.pausedAt!==null&&<div className="ff-paused" role="status">Ⅱ 一時停止中</div>}
 </section>;
}
export default function FaceBattle({initial,countryName,renderVisual,onExit}){
 const {setControlHost}=useBgmControls();
 const [state,setState]=useState(initial),[now,setNow]=useState(Date.now),current=useRef(initial);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),120);return()=>clearInterval(t);},[]);
 const dispatch=a=>{const stamp=Date.now(),old=current.current,next=faceAction(old,a,stamp);if(next===old)return;current.current=next;setState(next);setNow(stamp);if(a.type==='answer'){const fb=next.players[a.slot].feedback;playUiSound(fb.correct?'faceCorrect':'wrong');}};
 const phase=facePhase(state,now),playedFinal=useRef(false);
 useEffect(()=>{if(phase==='finished'&&!playedFinal.current){playedFinal.current=true;playUiSound(faceWinner(state)===null?'success':'faceVictory');}},[phase,state]);
 useEffect(()=>{if(phase==='playing'&&state.players.every(p=>p.index===null))dispatch({type:'finish'});},[phase,state.players]);
 const exit=()=>{if(phase!=='playing'||window.confirm('対戦を終了してホームへ戻りますか？'))onExit();};
 return <main className="ff-viewport"><div className="ff-table">
 <FacePlayer state={state} slot={1} now={now} phase={phase} dispatch={dispatch} countryName={countryName} renderVisual={renderVisual}/>
 <div className="ff-divider"><span aria-hidden="true"/>{phase==='playing'?<><button type="button" onClick={()=>dispatch({type:state.pausedAt===null?'pause':'resume'})}>{state.pausedAt===null?'Ⅱ':'▶'}</button><button type="button" className="ff-end" onClick={()=>{if(window.confirm('対戦を終了しますか？'))dispatch({type:'finish'});}}>終了</button></>:<button type="button" onClick={exit}>← ホーム</button>}<div ref={setControlHost} className="flex shrink-0 items-center"/><span aria-hidden="true"/></div>
 <FacePlayer state={state} slot={0} now={now} phase={phase} dispatch={dispatch} countryName={countryName} renderVisual={renderVisual}/>
 </div></main>;
}
