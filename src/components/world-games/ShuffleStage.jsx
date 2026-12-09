import {cloneElement,useEffect,useRef,useState} from 'react';
import {quizPhotoForPhase} from '../../utils/worldOriginalQuizPhotos.js';
import {photoAssetUrl,warmShufflePhoto,skipUnavailableShuffleQuestion,settlePhotoState,shuffleIntroReady} from './shuffleIntro.js';
import {useShuffleVoice} from './useShuffleVoice.js';
import {voteSummary} from '../../utils/shuffleVoiceVotes.js';
import {answerGame,advanceGame} from '../../utils/worldGameEngine.js';
import {playUiSound,prepareUiSound,getUiSoundEnabled,setUiSoundEnabled} from '../../utils/uiSound.js';
import {rubySegments} from '../../utils/schoolQuestionBank.js';
import './shuffleTheater.css';

export default function ShuffleStage({game,setGame,teacher,timer,voiceMode,setVoiceMode,onExit,onFullscreen,full,countryJa,countryEn,countryFlag,domain,questionMedia,reviewMedia,questionPhoto}){
 const q=game.question,english=q.language==='en',tr=(ja,en)=>english?en:ja,review=game.phase==='review';
 const hasPhoto=!!questionPhoto?.url;
 const [photoState,setPhotoState]=useState(hasPhoto?'pending':'ready'),[introElapsed,setIntroElapsed]=useState(false);
 const observation=english?questionPhoto?.observationEn:questionPhoto?.observationJa;
 const clue=typeof observation==='string'&&observation.trim()?observation:null;
 const stageReady=review||shuffleIntroReady(introElapsed,photoState,!!clue);
 const showIntro=!review&&!stageReady;
 const unavailable=photoState==='error'&&!clue;
 useEffect(()=>{const min=setTimeout(()=>setIntroElapsed(true),hasPhoto?1200:850);const max=hasPhoto?setTimeout(()=>setPhotoState(p=>settlePhotoState(p,'error')),6500):null;return()=>{clearTimeout(min);clearTimeout(max);};},[hasPhoto]);
 useEffect(()=>{if(photoState==='pending')return;const current=quizPhotoForPhase(q,true);const next=game.round+1<game.limit?game.deck?.[game.round+1]:null;const upcoming=next&&!next.dataVisual?quizPhotoForPhase(next,false):null;const currentUrl=photoAssetUrl(questionPhoto,import.meta.env.BASE_URL);const urls=new Set([photoAssetUrl(current,import.meta.env.BASE_URL),upcoming?.stage==='question'?photoAssetUrl(upcoming,import.meta.env.BASE_URL):null]);for(const url of urls)if(url&&url!==currentUrl)warmShufflePhoto(url);},[photoState,q,game.round,game.limit,game.deck,questionPhoto]);
 const [choice,setChoice]=useState(null),[remaining,setRemaining]=useState(timer*1000),[paused,setPaused]=useState(false),[closed,setClosed]=useState(false);
 const remainingRef=useRef(timer*1000),dialogRef=useRef(null),nextRef=useRef(null),playedReveal=useRef(false);
 const [soundOn,setSoundOn]=useState(getUiSoundEnabled);
 const seconds=Math.ceil(remaining/1000),fraction=timer>0?Math.max(0,Math.min(1,remaining/(timer*1000))):0;
 const timerTone=seconds<=5?'urgent':fraction<=.35?'warning':'normal';
 const voice=useShuffleVoice(stageReady&&voiceMode&&!review&&!closed,q.language,q.choices,q.readings),summary=voteSummary(voice.counts);
 const [dictation,setDictation]=useState(''),[dictationOpen,setDictationOpen]=useState(false);
 const manual=teacher||voiceMode,canChoose=stageReady&&!review&&(!voiceMode||closed);
 const read=value=>!english&&q.gradeBand==='elementary'&&q.readings?rubySegments(value,q.readings).map((part,i)=>part.reading?<ruby key={i}>{part.text}<rt>{part.reading}</rt></ruby>:part.text):value;
 const answer=i=>{prepareUiSound();voice.stop();setGame(g=>g.phase==='question'&&g.question?.id===q.id?answerGame(g,i):g);};
 const endVote=()=>{voice.stop();setClosed(true);setChoice(summary.leaders.length===1?summary.leaders[0]:null);};
 const choose=i=>{if(!canChoose)return;playUiSound('tap');if(manual)setChoice(i);else answer(i);};
 const toggleVoice=()=>{voice.reset();setClosed(false);setChoice(null);setVoiceMode(!voiceMode);};
 useEffect(()=>{
  if(review||!stageReady||!timer||paused||(voiceMode&&closed)||remainingRef.current<=0)return;
  const started=performance.now(),initial=remainingRef.current;
  const tick=()=>{const left=Math.max(0,initial-(performance.now()-started));remainingRef.current=left;setRemaining(left);if(left===0)clearInterval(id);};
  const id=setInterval(tick,80);tick();
  return()=>{clearInterval(id);remainingRef.current=Math.max(0,initial-(performance.now()-started));};
 },[review,stageReady,timer,paused,voiceMode,closed]);
 useEffect(()=>{if(!review)return;const dialog=dialogRef.current;if(dialog&&!dialog.open)dialog.showModal();nextRef.current?.focus({preventScroll:true});},[review]);
 useEffect(()=>{
  if(review||!stageReady||!timer||seconds!==0)return;
  if(voiceMode){if(!closed)endVote();}
  else if(!teacher)answer(-1);
 },[seconds,review,stageReady,timer,voiceMode,closed,teacher]);
 useEffect(()=>{if(review&&!playedReveal.current){playedReveal.current=true;playUiSound(game.last?.correct?'shuffleCorrect':'shuffleTryAgain');}},[review,game.last?.correct]);
 const selected=review?game.answers[game.turn]:choice;
 const media=hasPhoto&&photoState==='error'?(clue?<div className="wst-photo-fallback" role="status"><strong>{tr('写真の代わりに観察の手がかり','Observation clue instead of photo')}</strong><p>{read(clue)}</p></div>:null):hasPhoto&&questionMedia?cloneElement(questionMedia,{onPhotoReady:()=>setPhotoState(p=>settlePhotoState(p,'ready')),onPhotoError:()=>setPhotoState(p=>settlePhotoState(p,'error'))}):questionMedia;
 const answerMedia=reviewMedia||media;
 const correct=!!game.last?.correct;
 const skipped=review&&selected===-1;
 return <section className={'wst-stage wst-tv'+(review?' wst-review':'')+(voiceMode?' wst-voice':'')+(media?' wst-has-media':'')+(!english&&q.gradeBand==='elementary'?' wg-furigana-question':'')} aria-label={tr('大型クイズ画面','Quiz stage')} lang={english?'en':'ja'}>
 <header className="wst-head"><button className="wst-utility" onClick={onExit}>‹ {tr('終了','Exit')}</button><div className="wst-brand"><span>TIMEPALETTE PRESENTS</span><strong>WORLD <i>SHUFFLE</i></strong></div><div className="wst-utilities"><button className="wst-utility wst-sound-toggle" aria-label={tr(soundOn?'効果音をオフにする':'効果音をオンにする',soundOn?'Mute effects':'Enable effects')} aria-pressed={soundOn} onClick={()=>{setUiSoundEnabled(!soundOn);setSoundOn(!soundOn);if(!soundOn){prepareUiSound();playUiSound('tap');}}}>{soundOn?'🔊':'🔇'}</button>{!review&&!showIntro&&<button className="wst-utility" aria-pressed={voiceMode} onClick={toggleVoice}>🎙 {voiceMode?'VOICE ON':'VOICE OFF'}</button>}<button className="wst-utility" onClick={onFullscreen}>{full?tr('全画面解除','Exit fullscreen'):'⛶ '+tr('全画面','Fullscreen')}</button></div></header>
 <div className="wst-progress" role="progressbar" aria-valuemin={0} aria-valuemax={game.limit} aria-valuenow={game.round+1} aria-label={tr('進捗','Progress')}><i style={{width:100*(game.round+1)/game.limit+'%'}}/></div>
 {showIntro&&<div className="wst-preshow" role="status" aria-live="polite">
  <div className="wst-preshow-stars" aria-hidden="true">{Array.from({length:20},(_,i)=><i key={i} style={{'--x':(i*73+13)%100+'%','--y':(i*37+9)%100+'%','--d':(i%7)*-.35+'s'}}/>)}</div>
  <div className="wst-preshow-kicker">TIMEPALETTE · WORLD SHUFFLE</div>
  <div className="wst-preshow-planet" aria-hidden="true"><div className="wst-preshow-orbit orbit-a"/><div className="wst-preshow-orbit orbit-b"/><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" className="planet-disc"/><ellipse cx="60" cy="60" rx="25" ry="52"/><ellipse cx="60" cy="60" rx="43" ry="52"/><path d="M8 60H112 M15 35Q60 48 105 35 M15 85Q60 72 105 85"/><path className="planet-land" d="M32 24l15-7 12 12-5 12-14 2-4 12-10-6-7-12zm14 36 17 5 8 12-8 23-9 9-6-19-8-16zm28-29 15-9 15 13-5 11-15 1-8 11-12-7zm7 32 17 3 7 12-10 9-14-8z"/></svg></div>
  <div className="wst-preshow-number">QUESTION <b>{String(game.round+1).padStart(2,'0')}</b><span> / {game.limit}</span></div>
  <div className="wst-preshow-country"><img src={countryFlag} alt=""/><strong>{english?countryEn:countryJa}</strong></div>
  <h2>{unavailable?tr('写真を取得できませんでした','Photo unavailable'):tr('次の冒険へ！','NEXT CHALLENGE')}</h2>
  <p>{unavailable?tr('この問題は採点せず、次へ進めます。','Skip this question without affecting your score.'):tr('問題を準備しています…','Preparing your question…')}</p>
  {unavailable?<button className="wst-gold" onClick={()=>setGame(g=>skipUnavailableShuffleQuestion(g,q.id))}>{game.round+1===game.limit?tr('結果を見る','Results'):tr('次の問題へ','Next question')} →</button>:<div className="wst-preshow-loader" aria-hidden="true"><i/></div>}
 </div>}
 <div className={'wst-body'+(showIntro?' wst-preparing':' wst-stage-ready')} inert={showIntro?true:undefined} aria-hidden={showIntro?true:undefined}>
 <div className="wst-instruments"><div className="wst-country"><img src={countryFlag} alt={countryJa+'の国旗'}/><div><small>NOW EXPLORING</small><strong>{english?countryEn:countryJa}</strong><span>{english?countryJa:countryEn} · {domain}</span></div></div><div className="wst-round"><small>QUESTION</small><b>{String(game.round+1).padStart(2,'0')}<em> / {game.limit}</em></b></div><div className="wst-score"><small>★ SCORE</small><b>{game.teams[0]?.score||0}</b><span>🔥 {game.teams[0]?.streak||0} {tr('連続正解','STREAK')}</span></div>{timer>0&&!review&&<button type="button" className={'wst-clock wst-ring-clock '+timerTone+(paused?' paused':'')} aria-label={tr('残り '+seconds+' 秒・'+(paused?'再開':'一時停止'),seconds+' seconds remaining · '+(paused?'Resume':'Pause'))} aria-pressed={paused} onClick={()=>setPaused(p=>!p)}><svg viewBox="0 0 100 100" aria-hidden="true"><circle className="wst-ring-track" cx="50" cy="50" r="43"/><circle className="wst-ring-fill" cx="50" cy="50" r="43" pathLength="100" strokeDasharray="100" strokeDashoffset={100*(1-fraction)} transform="rotate(-90 50 50)"/></svg><span className="wst-ring-face"><small>{paused?'PAUSED':'TIME'}</small><b>{seconds}<em>s</em></b><span>{seconds===0?tr('終了','END'):paused?'▶':'Ⅱ'}</span></span></button>}</div>
 <div className="wst-content"><div className="wst-main"><div className="wst-question-area"><div className="wst-prompt"><div className="wst-eyebrow">{review?(game.last?.correct?'★ CORRECT ANSWER':'◆ ANSWER REVEAL'):'◆ '+tr('世界の知識にチャレンジ','CHALLENGE THE WORLD')}</div><h2>{read(q.prompt)}</h2>{q.originalDraft&&<small>{tr('オリジナル試用問題（確認中）','Original preview — under review')}</small>}{q.practiceDraft&&!q.originalDraft&&<small>{tr('追加学習問題（確認中）','Supplementary practice — under review')}</small>}</div></div>
 <div className="wst-options">{q.choices.map((label,i)=><div key={i} className={'wst-option wst-option-'+i+(review&&i===q.correctIndex?' correct':'')+(review&&i===selected&&i!==q.correctIndex?' incorrect':'')+(!review&&choice===i?' selected':'')+(voiceMode&&closed&&summary.leaders.includes(i)?' popular':'')}>
 {voiceMode&&<div className="wst-vote-fill" style={{width:summary.percent[i]+'%'}}/>}<button className="wst-answer" disabled={!canChoose} aria-pressed={!review&&choice===i} onClick={()=>choose(i)}><b>{'ABCD'[i]}</b><span>{review&&i===q.correctIndex?'✓ ':''}{read(label)}</span>{voiceMode?<strong className="wst-vote-num">{summary.percent[i]}%<small>{voice.counts[i]} {tr('回','votes')}</small></strong>:review&&i===q.correctIndex?<strong aria-label={tr('正解','Correct')}>✓</strong>:<strong>›</strong>}</button>
 {voiceMode&&!review&&!closed&&<div className="wst-adjust"><button aria-label={'ABCD'[i]+tr('を1票追加',' add one vote')} onClick={()=>voice.adjust(i,1)}>＋</button><button aria-label={'ABCD'[i]+tr('を1票減らす',' remove one vote')} disabled={!voice.counts[i]} onClick={()=>voice.adjust(i,-1)}>−</button></div>}
 </div>)}</div></div>{media&&<div className="wst-media wst-hero-media">{media}</div>}</div>
 {review?null
 :voiceMode?<div className="wst-voicebar"><div className="wst-voice-status" role="status"><span className={voice.listening?'wst-live live':'wst-live'}/><div><b>{closed?tr('受付終了','Voting closed'):voice.listening?tr('音声受付中','Listening'):tr('音声投票','Voice voting')} · {summary.total}{tr('回認識・集計',' responses')}</b><small>{closed?(summary.leaders.length===1?tr('最多の選択肢を選びました','Top choice selected'):tr('選択肢を先生が選んでください','Teacher: select an answer')):voice.status||(!voice.supported?tr('音声認識非対応：端末の音声入力をご利用ください','Speech unavailable: use keyboard dictation'):tr('選択肢の内容をそのまま順番に発言。A〜Dだけではカウントしません。','Say the full answer in turn; letters alone do not count.'))}</small>{voice.transcript&&<small className="wst-transcript">{tr('聞き取った内容：','Heard: ')}{voice.transcript.slice(0,100)}</small>}</div></div><div className="wst-voice-actions">{!closed?<><button className="wst-utility" onClick={()=>{voice.stop();setDictationOpen(v=>!v);}}>{tr('音声入力','Dictation')}</button><button className="wst-utility" onClick={voice.reset}>{tr('リセット','Reset')}</button><button className="wst-mic" disabled={!voice.supported} onClick={voice.listening?voice.stop:voice.start}>{voice.listening?'⏸ '+tr('一時停止','Pause mic'):'🎙 '+tr('マイク開始','Start mic')}</button><button className="wst-gold" onClick={endVote}>{tr('受付終了','Close voting')}</button></>:<><button className="wst-utility" onClick={()=>{setClosed(false);setChoice(null);}}>{tr('受付再開','Reopen')}</button><button className="wst-gold" disabled={choice===null} onClick={()=>answer(choice)}>{tr('正解発表','Reveal answer')} ✨</button><button className="wst-utility" onClick={()=>answer(-1)}>{tr('パス','Pass')}</button></>}</div>{!closed&&(dictationOpen||!voice.supported)&&<form className="wst-dictation" onSubmit={e=>{e.preventDefault();if(dictation.trim()){voice.ingest(dictation.trim());setDictation('');}}}><input value={dictation} onChange={e=>setDictation(e.target.value)} placeholder={tr('キーボードの🎙で回答を音声入力','Use the keyboard microphone to dictate the answer')} aria-label={tr('端末の音声入力','Device dictation')}/><button className="wst-utility" type="submit">{tr('集計','Count')}</button></form>}<small className="wst-privacy">{tr('概算集計（人数ではありません）。マイク開始時、ブラウザの音声認識サービスに音声が送られる場合があります。','Approximate responses, not individuals. Browser speech recognition may send audio to its service.')}</small></div>
 :teacher?<div className="wst-actions"><button className="wst-utility" onClick={()=>answer(-1)}>{tr('パス','Pass')}</button><button className="wst-gold" disabled={choice===null} onClick={()=>answer(choice)}>{tr('正解発表','Reveal answer')} ✨</button></div>:<div className="wst-footnote">SELECT YOUR ANSWER · {tr('正解だと思う選択肢を選ぼう！','Choose your answer!')}</div>}
 </div>
 {review&&<dialog ref={dialogRef} className={'wst-reveal-dialog '+(correct?'is-correct':'is-incorrect')} aria-labelledby="wst-reveal-title" onCancel={e=>e.preventDefault()}>
  <div className="wst-reveal-shell">{correct&&<div className="wst-celebration" aria-hidden="true"><div className="wst-celebration-halo"/>{Array.from({length:36},(_,i)=><i key={i} style={{'--angle':i*137.508+'deg','--distance':(90+i%7*35)+'px','--delay':(i%9)*.024+'s','--hue':[45,155,190,285][i%4],'--spin':(i%2?220:-220)+'deg'}}/>)}</div>}
   <div className="wst-reveal-banner"><div className="wst-reveal-country"><img src={countryFlag} alt=""/><div><small>{tr('今回の国','NOW EXPLORING')}</small><strong>{english?countryEn:countryJa}</strong></div></div><span>QUESTION {String(game.round+1).padStart(2,'0')} / {game.limit}</span></div>
   <div className="wst-reveal-heading"><span className="wst-reveal-medal" aria-hidden="true">{correct?<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><path d="M27 51 43 67 75 34"/></svg>:'💡'}</span><div><small>{correct?'CORRECT ANSWER':skipped?'ANSWER REVEAL':'LET’S LEARN'}</small><h2 id="wst-reveal-title">{correct?tr('正解！','CORRECT!'):skipped?tr('正解を確認しよう','ANSWER REVEAL'):tr('不正解 · 次につなげよう！','NOT QUITE — KEEP LEARNING!')}</h2></div></div>
   <div className={'wst-reveal-content'+(answerMedia?' has-media':'')}><div className="wst-reveal-copy"><div className="wst-reveal-answer"><b>{'ABCD'[q.correctIndex]}</b><div><small>{tr('正解','CORRECT ANSWER')}</small><strong>{read(q.choices[q.correctIndex])}</strong></div></div>{!correct&&Number.isInteger(selected)&&selected>=0&&<p className="wst-your-answer">{tr('あなたの回答：','Your answer: ')}{'ABCD'[selected]} · {read(q.choices[selected])}</p>}<div className="wst-explanation"><h3>💡 {tr('解説','EXPLANATION')}</h3><p>{read(q.explanation)}</p></div><small className="wst-reveal-sources">{q.origin||'TimePalette'} {q.sources?.filter(s=>typeof s==='string'&&s.startsWith('https://')).slice(0,2).map((s,i)=><a key={s} href={s} target="_blank" rel="noreferrer"> · {tr('出典','Source')} {i+1}</a>)}</small></div>{answerMedia&&<div className="wst-media wst-reveal-media">{answerMedia}</div>}</div>
   <footer className="wst-reveal-footer"><span>★ SCORE <b>{game.teams[0]?.score||0}</b>{correct&&game.teams[0]?.streak>1&&<small className="wst-celebration-streak">🔥 {game.teams[0].streak} {tr('連続正解！','IN A ROW!')}</small>}</span><button ref={nextRef} className="wst-gold" onClick={()=>setGame(advanceGame)}>{game.round+1===game.limit?tr('結果を見る','Results'):tr('次の問題','Next question')} →</button></footer>
  </div>
 </dialog>}
 </section>;
}
