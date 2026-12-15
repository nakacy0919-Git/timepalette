import {useBgmScene} from '../audio/BgmProvider.jsx';
import {gameMusic} from '../audio/bgmScenes.js';
import {JOURNEY_STYLES,journeyStyleValid,journeyAreaReady,journeyMacroStep} from '../../utils/journeyWizard.js';
import {JourneyWizardProgress,JourneyStyleChoices,JourneyAreaChoices} from './JourneyStyleWizard.jsx';
import {normalizeJourneyCountry} from '../../utils/domesticJourney.js';
import {JOURNEY_HEADINGS,normalizeJourneyHeading,headingMatches} from '../../utils/worldJourneyRoute.js';
import {buildJourneyRoute} from '../../utils/worldGameStrategy.js';
import {useEffect,useMemo,useState} from 'react';
import {ComposableMap,Geographies,Geography,Marker} from 'react-simple-maps';
import worldAtlas from 'world-atlas/countries-110m.json';
import {getLiveWorldLearningCountries,getOriginalQuizAtlasCountries} from '../../utils/worldLearningRegistry';
import {withOriginalQuizPhoto,quizPhotoForPhase} from '../../utils/worldOriginalQuizPhotos.js';
import {buildOriginalImageQuestions} from '../../utils/worldOriginalImageQuestions.js';
import {getGeography197Profile} from '../../utils/geography197';
import {isQualityPhotoQuestion} from '../../utils/worldGamePhotoQuality.js';
import japanReleasePhotos from '../../data/world-games/japanReleasePhotoQuestions.json';
import {makeLocalGameBank} from '../../utils/worldGameBank';
import {loadAiaPracticeBank} from '../../utils/aiaPracticeBank.js';
import {reviewElementaryPhotoQuestion,matchesElementaryStage} from '../../utils/elementaryPhotoReview.js';
import {loadSchoolQuestionBank,provisionalGrade,SCHOOL_LEVELS,rubySegments} from '../../utils/schoolQuestionBank.js';
import {localizeQuestion} from '../../utils/worldGameLanguage';
import {isWorldGameQuestion,questionPool,createGame,selectTerritory,rollJourney,answerGame,advanceGame,standings,missedQuestions,teamRank,availableTerritories,playableLimit,buySouvenir,classroomReport,classroomReportCsv} from '../../utils/worldGameEngine';
import {getUiSoundEnabled,setUiSoundEnabled,playUiSound,prepareUiSound} from '../../utils/uiSound';
import {TRAVEL_MODES,souvenirsForCountry,territoryChoices,regionalCollections,journeyAssets} from '../../utils/worldGameStrategy';
import './worldGameHub.css';
import OnlineBattle from './OnlineBattle.jsx';
import BattleRush from './BattleRush.jsx';
import JourneyMascot,{MASCOTS,mascotFor} from './JourneyMascot.jsx';
import {MapPresentationChoices,useJourneyMapPresentation} from './JourneyMapPresentation.jsx';
import './journeySetupRedesign.css';
import JourneyBoard from './JourneyBoard.jsx';
import JourneySouvenirShop from './JourneySouvenirShop.jsx';
import PhotoCredit from './PhotoCredit.jsx';
import './journeyPremiumShop.css';
import JourneyRaceOverview from './JourneyRaceOverview.jsx';
import JourneyResults from './JourneyResults.jsx';
import {createIndependentRace} from '../../utils/independentJourney.js';
import ShuffleStage from './ShuffleStage.jsx';
import {useQuizViewportFit} from './useQuizViewportFit.js';
import {JourneyRouteArt,JourneyDepartureArt} from './JourneyShowcaseArt.jsx';
import JourneyRoomLobby,{JourneyPlayMode} from './JourneyRoomLobby.jsx';
import {useJourneyRoom} from './useJourneyRelay.js';
import {journeyStop,buildJourneyStops} from '../../utils/worldJourneyStops.js';
import './brightWorldGames.css';
import countryFlags from '../../data/exploreCountryFlags.json';
import WorldCollectionLauncher from './WorldCollection.jsx';
import './journeyGeographic.css';
import './shuffleArcade.css';
import './worldArcadePlus.css';
import './journeyPolish.css';
import './journeyFullStage.css';
import './schoolQuestionLevels.css';
import './quizViewportFit.css';
import MyQuizLibrary,{QuizSourceSelect} from './MyQuizLibrary.jsx';
import {readQuizLists,writeQuizLists,restrictQuizPool} from '../../utils/myQuizLists.js';
import './journeyShowcase.css';
import {useSetupViewportFit,useJourneyPromptFit} from './useWorldViewportFit.js';
import './worldViewportFit.css';
import JourneyCitySelect from './JourneyCitySelect.jsx';
import './journeyStyleWizard.css';
const ONLINE_ENDPOINT=import.meta.env.VITE_WORLD_BATTLE_API_URL||'';

const MODES=[
 {id:'shuffle',icon:'🔀',name:'World Shuffle',desc:'国・地域を選んでランダム4択'},
 {id:'battle',icon:'🏆',name:'World Quiz Battle',desc:'制限時間内に連続回答！スピードと宝箱で対戦'},
 {id:'journey',icon:'🎲',name:'World Journey',desc:'サイコロで旅してTimePalette Moneyを集めよう'},
];
const DOMAINS=[['place','地理・場所'],['time','時間・時差'],['language','ことば'],['lifeCulture','生活・文化'],['japanConnection','日本とのつながり'],['thinkConnect','比較・思考・交流']];
const countries=getLiveWorldLearningCountries();
const byIso=Object.fromEntries(countries.map(c=>[c.iso,c]));
const byAtlas=Object.fromEntries(countries.map(c=>[c.atlasName,c.iso]));
let cachedBaseBank;
function getBaseBank(){return cachedBaseBank??=(makeLocalGameBank(countries).map(withOriginalQuizPhoto));}
const originalAtlasCountries=getOriginalQuizAtlasCountries();
let cachedOriginalImageBank;
function getOriginalImageBank(){return cachedOriginalImageBank??=[...buildOriginalImageQuestions(originalAtlasCountries),...japanReleasePhotos];}
const uniqueQuestions=items=>[...new Map(items.map(q=>[q.id,q])).values()];
let cachedPhotoGameBank;
function getPhotoGameBank(){
 if(cachedPhotoGameBank)return cachedPhotoGameBank;
 cachedPhotoGameBank=uniqueQuestions(getOriginalImageBank().filter(isQualityPhotoQuestion)).flatMap(q=>{
  try{const reviewed=reviewElementaryPhotoQuestion(provisionalGrade(q,{}));return isQualityPhotoQuestion(reviewed)?[reviewed]:[];}
  catch(error){console.warn('[TimePalette] Invalid photo quiz skipped',q?.id,error);return [];}
 });
 return cachedPhotoGameBank;
}
const domainEn={place:'Geography',time:'Time & Time Zones',language:'Language',lifeCulture:'Life & Culture',japanConnection:'Connections with Japan',thinkConnect:'Think & Connect'};
const geo=Object.fromEntries(countries.map(c=>{const p=getGeography197Profile(c.iso);return [c.iso,{center:p?.center,neighbors:(p?.neighbors||[]).map(n=>n.iso),region:c.region}];}));
const PRESET_KEY='timepalette.worldgames.settings.v4';
function readPreset(){try{const current=JSON.parse(localStorage.getItem(PRESET_KEY)||'null');if(current)return current;const {domains,photoOnly,questionSet,includePractice,includeOriginalPreview,...previous}=JSON.parse(localStorage.getItem('timepalette.worldgames.settings.v3')||'null')||{};return previous;}catch{return {};}}
function persistPreset(preset){try{localStorage.setItem(PRESET_KEY,JSON.stringify(preset));return true;}catch{return false;}}
const regionLabels={Asia:'アジア',Europe:'ヨーロッパ',Africa:'アフリカ',Americas:'南北アメリカ',Oceania:'オセアニア',Atlantic:'大西洋','Indian Ocean':'インド洋'};
const name=iso=>byIso[iso]?.nameJa||iso;
const flag=iso=>byIso[iso]?.flagEmoji||'🌐';
function Scoreboard({game}){
 if(game.mode==='journey')return <div className="wj-scoreboard" aria-label="チーム得点表">{game.teams.map(t=><div key={t.id} className={'wj-score-chip '+(game.turn===t.id?'active':'')} style={{'--team':t.color}}><div className="wj-score-rank"><JourneyMascot id={mascotFor(t.mascot,t.id).id}/><small>{t.id+1}</small></div><div className="wj-score-copy"><strong title={t.name}>{t.name}</strong><span><b>{t.score.toLocaleString()}</b> pts</span></div><div className="wj-score-money"><b>{t.money.toLocaleString()}</b><small>TPM</small></div><img src={countryFlags.flags[journeyStop(game,t.position).country]} alt={name(journeyStop(game,t.position).country)}/></div>)}</div>;
 return <div className="wg-scores">{game.teams.map(t=><div key={t.id} className={'wg-score '+(game.phase!=='finished'&&game.turn===t.id?'active':'')} style={{'--team':t.color}}>
 <strong>{t.name}</strong><span>{t.score} pts</span><small>{t.correctCount}/{t.attempts} 正解{t.streak>1?' · 🔥 '+t.streak+'連続':''}</small>{game.mode==='territory'&&<small>{Object.values(game.owners).filter(id=>id===t.id).length}か国{game.strategy?' · 地域バッジ '+regionalCollections(game,t.id).length:''}</small>}{game.mode==='journey'&&<small>{t.money.toLocaleString()} TPM · {name(journeyStop(game,t.position).country)} · {t.visits.length}か国訪問{game.travelEconomy?' · 記念品 '+t.souvenirs.length+'個':''}</small>}</div>)}</div>;
}
function TerritoryMap({game,onPick}){
 const choiceInfo=territoryChoices(game);
 const playable=availableTerritories(game);
 const enabled=new Set(playable);
 const selected=new Set(game.route);
 const [query,setQuery]=useState(''),[page,setPage]=useState(0),[picker,setPicker]=useState(false);
 const filtered=playable.filter(iso=>name(iso).includes(query)||byIso[iso]?.nameEn.toLowerCase().includes(query.toLowerCase()));
 const maxPage=Math.max(0,Math.ceil(filtered.length/12)-1),currentPage=Math.min(page,maxPage);
 const choose=iso=>{if(game.phase==='select'&&enabled.has(iso)){setPicker(false);onPick(iso);}};
 return <div className="wg-map-section">
 <div className="wg-map"><ComposableMap projectionConfig={{scale:125}} width={800} height={400}><Geographies geography={worldAtlas}>{({geographies})=>geographies.map(geo=>{
  const iso=byAtlas[geo.properties?.name],owner=game.owners[iso],active=selected.has(iso),pickable=game.phase==='select'&&enabled.has(iso);
  return <Geography key={geo.rsmKey} geography={geo} fill={owner!==undefined?game.teams[owner].color:active?(enabled.has(iso)?'#6b9da7':'#b1c1c9'):'#dce5ec'} stroke="#fff" strokeWidth={0.5} onClick={()=>choose(iso)} style={{default:{outline:'none',cursor:pickable?'pointer':'default'},hover:{outline:'none',fill:pickable?'#f1b94b':undefined},pressed:{outline:'none'}}}/>;
 })}</Geographies></ComposableMap></div>
 <div className="wg-strategy"><strong>{choiceInfo.kind==='neighbor'?'隣接国へ進出':choiceInfo.kind==='expedition'?'特別遠征':choiceInfo.kind==='start'?'出発地点を選択':'自由探索'}</strong><span>{choiceInfo.kind==='neighbor'?'獲得済みの国と陸で接する候補国へ進めます。':choiceInfo.kind==='expedition'?'隣接する未出題の候補がないため、離れた国にも挑戦できます。':choiceInfo.kind==='start'?'最初の拠点は自由に選べます。':'正解で国を獲得。相手の国にも挑戦できます。'}</span></div>
 {game.strategy&&<p>選択範囲内の同じ地域の国（2か国以上）をすべて獲得すると、その地域につき初回200 pts。実際の国境を変えるものではなく、知識を集めるゲームです。</p>}
 <div className="wg-territory-footer"><b>挑戦可能：{playable.length}か国・地域</b><button className="wg-primary" disabled={game.phase!=='select'} onClick={()=>setPicker(true)}>国を選ぶ</button></div>
 {picker&&game.phase==='select'&&<div className="wg-overlay" role="dialog" aria-modal="true" aria-label="挑戦する国"><section className="wg-settings wg-wizard"><header className="wg-wizard-head"><h2>挑戦する国を選ぼう</h2><button className="wg-back" onClick={()=>setPicker(false)}>閉じる</button></header><label className="wg-label">国を検索<input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}} placeholder="国名で検索"/></label><div className="wg-country-grid">{filtered.slice(currentPage*12,(currentPage+1)*12).map(iso=><button key={iso} onClick={()=>choose(iso)}>{flag(iso)} {name(iso)}</button>)}</div><div className="wg-page-controls"><button disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}>← 前</button><span>{currentPage+1} / {maxPage+1}</span><button disabled={currentPage===maxPage} onClick={()=>setPage(currentPage+1)}>次 →</button></div></section></div>}
 </div>;
}
function QuizCard({game,setGame,teacher,timer,roomAction,canControl=true,hostTimer=true,connectionNotice='',pendingAction=null}){
 const fitRef=useQuizViewportFit({nativeLayout:game.mode==='journey'});
 const [photoZoom,setPhotoZoom]=useState(false),[rewardBurst,setRewardBurst]=useState(false),[wrongBurst,setWrongBurst]=useState(false);
 const english=game.question?.language==='en';
 const tr=(ja,en)=>english?en:ja;
 const [choice,setChoice]=useState(null);
 const [ready,setReady]=useState(game.mode!=='battle'||game.phase==='review');
 const [seconds,setSeconds]=useState(timer);
 const [paused,setPaused]=useState(false),[showShop,setShowShop]=useState(false),[explainOpen,setExplainOpen]=useState(false);
 const active=ready&&game.phase==='question'&&timer>0;
 useEffect(()=>{
  if(!active||paused||seconds<=0)return;
  const id=window.setTimeout(()=>setSeconds(n=>Math.max(0,n-1)),1000);
  return ()=>clearTimeout(id);
 },[active,paused,seconds]);
 useEffect(()=>{
  if(active&&seconds===0&&!teacher&&hostTimer&&canControl){if(roomAction)roomAction('answer',{index:-1});else setGame(g=>g.question?.id===game.question?.id&&g.turn===game.turn?answerGame(g,-1):g);}
 },[active,seconds,teacher,setGame,game.question?.id,game.turn,hostTimer,canControl]);
 const q=game.question,review=game.phase==='review';
 const promptRef=useJourneyPromptFit(game.mode==='journey'&&!review?q?.id:null);
 useEffect(()=>{if(game.mode!=='journey'||!review||!game.last?.correct)return;setRewardBurst(true);const t=setTimeout(()=>setRewardBurst(false),1250);return()=>clearTimeout(t);},[review,game.mode,game.last?.correct,game.round]);
 useEffect(()=>{if(game.mode!=='journey'||!review||game.last?.correct!==false||game.answers[game.turn]===-1){setWrongBurst(false);return;}setWrongBurst(true);const t=setTimeout(()=>setWrongBurst(false),1450);return()=>clearTimeout(t);},[review,game.mode,game.last?.correct,game.round,game.turn,game.question?.id]);
 useEffect(()=>{if(review)playUiSound(game.mode==='battle'?'success':game.last?.correct?(game.mode==='journey'?'journeyReward':'correct'):'wrong');},[review,game.mode,game.last?.correct,game.round]);
 useEffect(()=>{if(!showShop)return;const close=e=>{if(e.key==='Escape')setShowShop(false);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[showShop]);
 if(!q)return null;
 const record=i=>{if(!canControl)return;if(roomAction)roomAction('answer',{index:i});else setGame(g=>g.question?.id===q.id&&g.turn===game.turn?answerGame(g,i):g);};
 const next=()=>{if(!canControl)return;if(roomAction)roomAction('next');else setGame(advanceGame);};
 const choose=i=>{if(review||!canControl)return;prepareUiSound();playUiSound('tap');if(teacher||roomAction)setChoice(i);if(!teacher)record(i);};
 const submit=()=>{if(choice!==null){prepareUiSound();record(choice);}};
 const correct=q.correctIndex;
 const pendingReveal=game.mode==='journey'&&game.parallelJourney&&!teacher&&!review&&pendingAction==='answer'&&choice!==null&&Number.isInteger(correct)&&correct>=0&&correct<q.choices.length;
 const read=value=>!english&&q.gradeBand==='elementary'&&q.readings?rubySegments(value,q.readings).map((part,i)=>part.reading?<ruby key={i}>{part.text}<rt>{part.reading}</rt></ruby>:part.text):value;
 const journeyReview=game.mode==='journey'&&review;
 const incorrect=journeyReview&&game.last?.correct===false&&game.answers[game.turn]!==-1;
 if(!ready&&!review)return <section className="wg-question wg-handoff"><div aria-hidden="true">🛡️</div><h2>{english?game.teams[game.turn].name+"'s turn":game.teams[game.turn].name+' の番です'}</h2><p>{tr('他のチームから回答が見えないように端末を渡してください。','Pass the device to the next team without revealing your answer.')}</p><button className="wg-primary" onClick={()=>setReady(true)}>{tr('回答を始める','Start answering')}</button></section>;
 return <section ref={game.mode==='journey'?fitRef:null} className={'wg-question '+(teacher?'teacher':'')+(game.mode==='journey'?' wj-fit-question wj-showcase-question':'')+(journeyReview?' wj-review-stage':'')+(!english&&q.gradeBand==='elementary'?' wg-furigana-question':'')} aria-label={tr("クイズ","Quiz")} lang={english?"en":"ja"}>
 <header><span>{game.mode==='shuffle'?'✈ WORLD SHUFFLE':flag(q.country)} {game.mode!=='shuffle'&&(english?(byIso[q.country]?.nameEn||q.country):name(q.country))} · {english?domainEn[q.domain]:DOMAINS.find(d=>d[0]===q.domain)?.[1]}</span><span className="ws-question-index">Q {game.round+1} <small>/ {game.limit}</small></span></header>
 {!journeyReview&&<div className="ws-country-banner"><div className="ws-flag-frame"><img className="ws-quiz-flag" src={'https://flagcdn.com/w320/'+q.country.toLowerCase()+'.png'} onError={e=>{const fallback=countryFlags.flags[q.country];if(fallback&&e.currentTarget.src!==fallback)e.currentTarget.src=fallback;}} alt={english?(byIso[q.country]?.nameEn||q.country)+' flag':name(q.country)+'の国旗'}/><span className="ws-flag-badge">✦</span></div><div className="ws-country-copy"><small>NOW EXPLORING / 冒険先</small><strong>{english?(byIso[q.country]?.nameEn||q.country):name(q.country)}</strong><span>{english?name(q.country):(byIso[q.country]?.nameEn||q.country)}</span></div><div className="ws-quiz-score"><span>★ SCORE</span><b>{game.teams[game.turn]?.score||0}</b><small>{tr('連続正解','STREAK')} {game.teams[game.turn]?.streak||0} 🔥</small></div></div>}
 {game.mode==='battle'&&!review&&<p className="wg-turn">{tr('回答者：','Answering team: ')}{game.teams[game.turn].name}{tr('（他チームは回答を見ないようにしてください）',' (Keep your answer private.)')}</p>}
 {game.mode==='journey'&&!review&&roomAction&&!canControl&&pendingAction==='answer'&&<div className={'wj-answer-pending'+(pendingReveal?(choice===correct?' wj-pending-correct':' wj-pending-wrong'):'')} role="status">{pendingReveal?<><strong>{choice===correct?tr('✓ 正解！','✓ Correct!'):tr('✕ 不正解','✕ Incorrect')}</strong><span>{tr('正解：','Answer: ')}{read(q.choices[correct])}</span><small>{tr('得点を同期中…','Syncing score…')}</small></>:tr('回答を同期中…','Submitting answer…')}</div>}
 {game.mode==='journey'&&connectionNotice&&<div className="wj-connection-banner" role="status">🌐 {connectionNotice}</div>}
 {active&&<div className="wg-timer"><div><strong>{seconds}{tr('秒',' sec')}</strong><span>{seconds===0?tr('時間終了','Time is up'):paused?tr('一時停止中','Paused'):tr('考える時間','Time to think')}</span>{teacher&&seconds>0&&<button disabled={!canControl} onClick={()=>setPaused(p=>!p)}>{paused?tr('再開','Resume'):tr('一時停止','Pause')}</button>}</div><div className="wg-timer-track"><i style={{width:(seconds/timer*100)+'%'}}/></div></div>}
 {game.mode==='journey'&&!review?<div ref={promptRef} className={"wj-question-media-row"+(!(q.dataVisual||quizPhotoForPhase(q,false))?" wj-no-media":"")}><div className="wj-question-prompt"><span className="wj-prompt-label">❔ {tr("問題","QUESTION")}</span>{!journeyReview&&<h2>{read(q.prompt)}</h2>}{q.originalDraft&&<small className="wg-original-review-note">{tr('教材情報：出典・内容確認中','Source and content review pending')}</small>}{q.practiceDraft&&!q.originalDraft&&<small style={{display:'block',color:'#496783',fontSize:'12px',margin:'3px 0'}}>{tr('追加学習問題（内容・翻訳確認中）','Supplementary practice (content and translation under review)')}</small>}</div>{(q.dataVisual||quizPhotoForPhase(q,false))&&<div className="wj-question-media">{!review&&q.dataVisual&&<QuizDataVisual data={q.dataVisual} english={english}/>}{!review&&quizPhotoForPhase(q,false)&&<QuizPhoto key={q.id+'-question'} photo={quizPhotoForPhase(q,false)} english={english} review={false}/>}</div>}</div>:<>{!journeyReview&&<h2>{read(q.prompt)}</h2>}{!review&&q.dataVisual&&<QuizDataVisual data={q.dataVisual} english={english}/>}{!review&&quizPhotoForPhase(q,false)&&<QuizPhoto key={q.id+'-question'} photo={quizPhotoForPhase(q,false)} english={english} review={false}/>}{q.originalDraft&&<small className="wg-original-review-note">{tr('教材情報：出典・内容確認中','Source and content review pending')}</small>}{q.practiceDraft&&!q.originalDraft&&<small style={{display:'block',color:'#496783',fontSize:'12px',margin:'3px 0'}}>{tr('追加学習問題（内容・翻訳確認中）','Supplementary practice (content and translation under review)')}</small>}</>}{!review&&<div className="wg-options">{q.choices.map((label,i)=><button key={i} disabled={review||!canControl} aria-pressed={!review&&choice===i} className={review?(i===correct?'correct':Object.values(game.answers).includes(i)?'wrong':''):choice===i?'selected':''} onClick={()=>choose(i)}><b>{'ABCD'[i]}</b><span>{read(label)}</span>{<i className="ws-answer-arrow" aria-hidden="true">›</i>}</button>)}</div>}
 {teacher&&!review&&<div className="wg-row"><button className="wg-primary" disabled={choice===null||!canControl} onClick={submit}>{game.mode==='battle'?tr('回答を確定','Submit answer'):tr('正解を発表','Reveal answer')}</button><button disabled={!canControl} onClick={()=>record(-1)}>{tr('パス・正解を確認','Pass / reveal')}</button></div>}
 {review&&!journeyReview&&<div className={'wg-feedback '+(game.last?.correct?'ws-success':'ws-try-again')} role="status"><h3>{game.mode==='shuffle'&&<span aria-hidden="true">{game.last?.correct?'⭐ ':'💡 '}</span>}{game.mode==='battle'?tr('正解発表','Answer reveal'):game.last.correct?tr('正解！','Correct!'):tr('正解を確認しよう','Let’s check the answer')}</h3><strong className="wg-correct-answer">✓ {read(q.choices[correct])}</strong><p>{read(q.explanation)}</p>{quizPhotoForPhase(q,true)&&<QuizPhoto key={q.id+'-review'} photo={quizPhotoForPhase(q,true)} english={english} review={true}/>} {game.mode!=='battle'&&!game.last?.correct&&<small>{tr('あなたの回答：','Your answer: ')}{game.answers[game.turn]===-1?tr('未回答','No answer'):read(q.choices[game.answers[game.turn]])}</small>}
 {game.last?.transfer&&<p className="wg-reward">🏳️ エリア獲得！</p>}{game.last?.newRegions?.map(r=><p key={r.region} className="wg-reward">🏅 {regionLabels[r.region]||r.region} 選択範囲達成 · +200 pts</p>)}
 {game.mode==='battle'&&<p>{game.teams.map(t=>t.name+'：'+(game.answers[t.id]===correct?tr('正解','Correct'):game.answers[t.id]===-1?tr('未回答','No answer'):tr('不正解','Incorrect'))).join(' ／ ')}</p>}
 <small>{tr('教材：','Source: ')}{q.origin||'TimePalette'}</small>
 <button className="wg-primary" disabled={!canControl} onClick={next}>{game.round+1===game.limit?tr('結果を見る','See results'):tr('次へ','Next')}</button></div>}
 {journeyReview&&<div className={'wg-feedback wj-celebration '+(game.last?.correct?'wj-win':incorrect?'wj-incorrect':'wj-learn')} role="status">
  <div className="wj-review-top"><div className="wj-result-country"><img src={countryFlags.flags[q.country]} alt=""/><b>{name(q.country)}</b></div><span>{game.last?.correct?tr('すばらしい！','GREAT JOB!'):tr('次もチャレンジ！','KEEP EXPLORING!')}</span></div>{(game.arrivalEvent||game.last?.card)&&<div className="wj-review-bonuses">{game.arrivalEvent&&<div className="wj-race-prize">🏁 {game.arrivalEvent.rank}位到着！ +{game.arrivalEvent.bonus.toLocaleString()} TPM</div>}{game.last?.card&&<div className="wj-race-card"><b>{game.last.card.icon} {game.last.card.label}</b><span>{game.last.card.description}</span></div>}</div>}
  <div className={"wj-review-showcase"+(quizPhotoForPhase(q,true)?" wj-review-has-photo":"")}><div className="wj-review-grid"><div className={'wj-reward-panel'+(incorrect?' wj-wrong-panel':'')}>
    {game.last?.correct?<><div className="wj-coin-burst" aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i} style={{'--i':i,'--x':((i%6)-2.5)*34+'px','--y':-(35+(i%4)*22)+'px'}}>T</i>)}</div><div className="wj-star-medal" aria-hidden="true">★</div><h3>{tr('正解！','CORRECT!')}</h3><div className="wj-tpm-reward"><span>🪙</span><b>+{game.last?.reward??300}</b><small>TPM</small></div><p>{tr('旅の資金を獲得！','Travel money earned!')}</p></>:<><div className={incorrect?'wj-wrong-medal':'wj-star-medal'} aria-hidden="true">{incorrect?<svg viewBox="0 0 64 64" focusable="false"><path d="M17 17L47 47M47 17L17 47" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round"/></svg>:'💡'}</div><h3>{incorrect?tr('不正解！','INCORRECT!'):tr('未回答','NO ANSWER')}</h3><div className="wj-tpm-reward"><span>🪙</span><b>+{game.last?.reward??50}</b><small>TPM</small></div><p>{tr('参加ボーナス！','Participation bonus!')}</p></>}
   </div><div className="wj-explanation"><small className="wj-explain-label">📖 {tr('解説','EXPLANATION')}</small><strong>✓ {read(q.choices[correct])}</strong><p>{read(q.explanation.length>230?q.explanation.slice(0,230)+'…':q.explanation)}</p>{q.explanation.length>230&&<button type="button" className="wg-back wj-full-explain" onClick={()=>setExplainOpen(true)}>{tr('解説全文','Read full explanation')}</button>}{!game.last?.correct&&<small>{tr('あなたの回答：','Your answer: ')}{game.answers[game.turn]===-1?tr('未回答','No answer'):read(q.choices[game.answers[game.turn]])}</small>}</div></div>
  {quizPhotoForPhase(q,true)&&<div className="wj-review-photo"><QuizPhoto key={q.id+'-journey-review'} photo={quizPhotoForPhase(q,true)} english={english} review={true}/><button type="button" className="wj-photo-enlarge" onClick={()=>setPhotoZoom(true)}>🔍 {tr("写真を拡大","Enlarge photo")}</button></div>}</div><footer className="wj-review-actions"><span className="wj-wallet">💰 <b>{game.teams[game.turn].money.toLocaleString()}</b> TPM</span>{game.travelEconomy&&<button type="button" className="wj-shop-launch" disabled={!canControl} aria-expanded={showShop} onClick={()=>{playUiSound('open');setShowShop(true);}}>🎁 {tr('お土産ショップ','Souvenir shop')}</button>}<button className="wg-primary wj-next-question" disabled={!canControl} onClick={next}>{game.round+1===game.limit?tr('結果を見る','See results'):tr('🚀 次の問題へ →','Next question →')}</button></footer>
 </div>}
 {journeyReview&&rewardBurst&&<div className="wj-success-burst" aria-hidden="true"><div className="wj-success-rays"/>{Array.from({length:24},(_,i)=><i key={i} style={{'--angle':i*15+'deg','--distance':(90+(i%5)*27)+'px','--hue':(i*47)%360}}/>)}<div className="wj-success-medal">✓</div><strong>{tr('正解！','CORRECT!')}</strong><b>+{game.last?.reward??300} TPM</b></div>}
 {incorrect&&wrongBurst&&<div className="wj-wrong-burst" aria-hidden="true"><div className="wj-wrong-rays"/><div className="wj-wrong-ring wj-wrong-ring-1"/><div className="wj-wrong-ring wj-wrong-ring-2"/>{Array.from({length:18},(_,i)=><i key={i} style={{'--angle':i*20+'deg','--distance':(75+(i%4)*32)+'px','--delay':(i%3)*35+'ms'}}/>)}<div className="wj-wrong-impact"><div className="wj-wrong-medal"><svg viewBox="0 0 64 64" focusable="false"><path d="M17 17L47 47M47 17L17 47" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round"/></svg></div><strong>{tr('不正解！','INCORRECT!')}</strong><b>{tr('次もチャレンジ！','TRY AGAIN!')}</b></div></div>}
 {journeyReview&&photoZoom&&<div className="wj-shop-overlay wj-photo-lightbox" role="dialog" aria-modal="true" aria-label={tr("写真を拡大","Enlarge photo")}><section className="wj-shop-modal"><QuizPhoto photo={quizPhotoForPhase(q,true)} english={english} review={true}/><button className="wg-primary" onClick={()=>setPhotoZoom(false)}>{tr('閉じる','Close')}</button></section></div>}
 {journeyReview&&showShop&&<JourneySouvenirShop country={q.country} countryName={name(q.country)} flagUrl={countryFlags.flags[q.country]} team={game.teams[game.turn]} items={souvenirsForCountry(q.country)} canControl={canControl} onClose={()=>setShowShop(false)} onBuy={item=>{playUiSound('coin');if(roomAction)roomAction('buy',{item:item.id});else setGame(g=>g.question?.id===q.id&&g.turn===game.turn?buySouvenir(g,item.id):g);}}/>}
 {journeyReview&&explainOpen&&<div className="wj-shop-overlay" role="dialog" aria-modal="true" aria-label="解説全文"><section className="wj-shop-modal wj-reading-modal"><h2>解説</h2><p>{read(q.explanation)}</p><button className="wg-primary" onClick={()=>setExplainOpen(false)}>閉じる</button></section></div>}

 </section>;
}

function QuizDataVisual({data,english}){
 const labels=english?data.labelsEn:data.labelsJa;
 if(data.type==='distance')return <div className="wg-data-visual" role="group" aria-label={english?'Distance comparison':'距離の比較'}>{data.values.map((v,i)=><div key={i} className="wg-data-row"><span>{labels[i]}</span><div className="wg-data-track"><i style={{width:Math.max(1,100*v/Math.max(...data.values,1))+'%'}}/></div><b>{v.toFixed(1)} km</b></div>)}</div>;
 const p=data.places||[];if(!p.length)return null;
 const longitude=data.axis==='longitude';
 // Unwrap longitudes relative to the first city for a local, dateline-safe plot.
 const value=c=>longitude?p[0].lon+((c.lon-p[0].lon+540)%360)-180:c.lat;
 const min=Math.min(...p.map(value)),max=Math.max(...p.map(value));
 const left=24,right=260,top=20,bottom=130,range=Math.max(max-min,.001);
 const name=longitude?(english?'Longitude positions (relative)':'4地点の経度の位置関係（相対表示）'):(english?'Latitude positions of four places':'4地点の緯度の位置関係');
 const degrees=c=>{const v=longitude?c.lon:c.lat;return Math.abs(v).toFixed(3)+'°'+(longitude?(v>=0?'E':'W'):(v>=0?'N':'S'));};
 return <div className="wg-data-visual wg-data-coordinate"><svg viewBox="0 0 300 154" role="img" aria-label={name}>
 <text x="5" y="12" fontSize="10" fill="currentColor">{longitude?'E ↑':'N ↑'}</text><text x="5" y="149" fontSize="10" fill="currentColor">{longitude?'W ↓':'S ↓'}</text>
 {[0,1,2].map(j=><line key={j} x1={left} x2={right+15} y1={top+j*(bottom-top)/2} y2={top+j*(bottom-top)/2} stroke="currentColor" opacity=".16"/>)}
 {p.map((c,i)=>{const x=left+42+i*64,y=bottom-(value(c)-min)/range*(bottom-top);return <g key={i}><circle cx={x} cy={y} r="8" fill="#2563eb"/><text x={x} y={y+3} fontSize="9" textAnchor="middle" fill="#fff">{c.letter}</text><text x={x} y={Math.max(12,y-12)} textAnchor="middle" fontSize="9" fill="currentColor">{degrees(c)}</text></g>;})}
 </svg><div className="wg-data-legend">{p.map(c=><span key={c.letter}><b>{c.letter}</b> {english?c.labelEn:c.labelJa}</span>)}</div></div>;
}
function QuizPhoto({photo,english,review,onPhotoReady,onPhotoError}){
 const [failed,setFailed]=useState(0),[photoShape,setPhotoShape]=useState('unknown');
 const selected=failed===0?photo:null;
 const observation=english?photo?.observationEn:photo?.observationJa;
 if(!selected)return !review&&observation?<div className="wg-editorial-photo" role="status"><strong>{english?'Photo unavailable — observation clue':'写真が読み込めませんでした — 観察の手がかり'}</strong><p>{observation}</p></div>:null;
 if(!review&&selected.stage!=='question')return null;
 const src=selected.localAsset?import.meta.env.BASE_URL+selected.url.replace(/^\//,''):selected.url;
 const caption=english?selected.altEn:selected.altJa;
 const context=selected.kind==='context';
 const place=selected.kind==='place';
 return <figure className="wg-editorial-photo" data-photo-shape={photoShape}>
  <div className="wg-editorial-photo-frame"><img src={src} alt={!review&&observation?observation:caption} decoding="async" referrerPolicy="no-referrer" onLoad={async e=>{const img=e.currentTarget;const w=img.naturalWidth,h=img.naturalHeight;if(w&&h)setPhotoShape(w/h<.9?'portrait':w/h>1.75?'wide':'standard');if(!onPhotoReady)return;try{if(typeof img.decode==='function')await img.decode();if(!img.naturalWidth)throw Error('empty photo');onPhotoReady();}catch{onPhotoError?.();}}} onError={()=>{setFailed(n=>n+1);onPhotoError?.();}}/></div>
  <figcaption><span className="wg-photo-type">{context?(english?'Country reference photo — not an answer illustration':'国・地域の参考写真（解答の写真ではありません）'):place?(english?'Photo of the named place':'問題に登場する場所の写真'):(english?'Topic reference photo':'問題に関連する写真')}</span>
   {(review||context)&&<span className="wg-photo-caption">{caption}</span>}
   <PhotoCredit photo={selected} english={english}/>
  </figcaption>
 </figure>;
}

function ClassroomResults({game}){
 const report=useMemo(()=>classroomReport(game),[game]);
 const [filter,setFilter]=useState('review');
 const [notice,setNotice]=useState('');
 const items=filter==='review'?report.review:report.questions;
 const download=()=>{
  try{
   const url=URL.createObjectURL(new Blob([classroomReportCsv(report)],{type:'text/csv;charset=utf-8'}));
   const link=document.createElement('a');
   link.href=url;link.download='timepalette-world-games-'+new Date().toISOString().slice(0,10)+'.csv';
   document.body.appendChild(link);link.click();link.remove();
   window.setTimeout(()=>URL.revokeObjectURL(url),30000);
   setNotice('CSVのダウンロードを開始しました。');
  }catch{setNotice('CSVを保存できませんでした。端末の設定を確認してください。');}
 };
 const percent=r=>r===null?'—':r+'%';
 return <section className="wg-class-report" aria-label="授業結果分析">
  <header><div><small>CLASSROOM INSIGHTS</small><h2>授業結果分析</h2><p>正答率は回答機会数を基準に集計。未回答も含みます。</p></div><button className="wg-primary" onClick={download}>CSVを保存</button></header>
  <p role="status">{notice}</p>
  <div className="wg-report-metrics">
   {[['正答率',percent(report.total.rate)],['正解',report.total.correct],['不正解',report.total.incorrect],['未回答',report.total.unanswered]].map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}
  </div>
  <div className="wg-report-columns">
   <section><h3>チーム別</h3>{report.teams.map(t=><div className="wg-report-stat" key={t.id}><div><b>{t.name}</b><strong>{percent(t.rate)}</strong></div><div className="wg-report-track"><i style={{width:(t.rate||0)+'%'}}/></div><small>{t.correct}/{t.attempts} 正解 · {t.unanswered} 未回答</small></div>)}</section>
   <section><h3>カテゴリー別</h3>{report.domains.map(d=><div className="wg-report-stat" key={d.domain}><div><b>{DOMAINS.find(x=>x[0]===d.domain)?.[1]||d.domain}</b><strong>{percent(d.rate)}</strong></div><div className="wg-report-track"><i style={{width:(d.rate||0)+'%'}}/></div><small>{d.correct}/{d.attempts} 正解</small></div>)}</section>
  </div>
  <h3>問題別・復習ポイント</h3><div className="wg-row"><button aria-pressed={filter==='review'} onClick={()=>setFilter('review')}>要復習（{report.review.length}）</button><button aria-pressed={filter==='all'} onClick={()=>setFilter('all')}>全問題（{report.questions.length}）</button></div>
  {items.length===0&&<p>復習が必要な問題はありません。</p>}
  <div className="wg-report-questions">{items.map(q=><details key={q.id}><summary><span>Q{q.round} · {flag(q.country)} {q.prompt}</span><strong>{percent(q.rate)}</strong></summary><p>正解：{q.correctAnswer}</p><p>{q.explanation}</p><div className="wg-report-responses">{q.responses.map(r=><div key={r.teamId}><b>{r.teamName}</b><span>{r.status==='correct'?'✓ 正解':r.status==='unanswered'?'— 未回答':'× 不正解'}{r.answer?' · '+r.answer:''}</span></div>)}</div></details>)}</div>
  <p className="wg-note">このゲームの結果のみを集計します。CSVは端末に保存され、サーバーに送信しません。学習活動の参考用であり、個人の成績を認証する機能ではありません。</p>
 </section>;
}

export default function WorldGameHub({onBackHome,initialMode}){
 const [preset]=useState(readPreset);
 const [showLibrary,setShowLibrary]=useState(initialMode==='library');
 const [quizLists,setQuizLists]=useState(readQuizLists),[sourceId,setSourceId]=useState(''),[quizOrder,setQuizOrder]=useState('random');
 const activeList=quizLists.find(l=>l.id===sourceId);
 const saveQuizLists=next=>{writeQuizLists(next);setQuizLists(next);};
 const [mode,setMode]=useState(MODES.some(m=>m.id===initialMode)?initialMode:MODES.some(m=>m.id===preset.mode)?preset.mode:'shuffle'),[selected,setSelected]=useState(()=>Array.isArray(preset.selected)?preset.selected.filter(iso=>byIso[iso]):countries.map(c=>c.iso)),[domains,setDomains]=useState(()=>Array.isArray(preset.domains)?preset.domains.filter(id=>DOMAINS.some(d=>d[0]===id)):DOMAINS.map(d=>d[0]));
 const [domesticCountry,setDomesticCountry]=useState(normalizeJourneyCountry(preset.journeyCountry));
 const [journeyStyle,setJourneyStyle]=useState(()=>preset.mode==='journey'&&journeyStyleValid(preset.journeyStyle)&&preset.journeyStyle!=='collection'?preset.journeyStyle:normalizeJourneyCountry(preset.journeyCountry)?'country':null);
 const [collectionType,setCollectionType]=useState('countries');
 const [collectionApplied,setCollectionApplied]=useState(false);
 const journeyCountry=mode==='journey'&&journeyStyle==='country'?domesticCountry:'';
 const scopedSelected=useMemo(()=>journeyCountry?[journeyCountry]:selected,[journeyCountry,selected]);
 const [photoPreference,setPhotoOnly]=useState(preset.photoOnly===true);
 const strictPhoto=showLibrary||['shuffle','journey','battle'].includes(mode);
 const photoOnly=strictPhoto||photoPreference;
 const [elementaryStage,setElementaryStage]=useState(['first','lower','upper'].includes(preset.elementaryStage)?preset.elementaryStage:'all');
 const [grade,setGrade]=useState(SCHOOL_LEVELS.some(([id])=>id!=='all'&&id===preset.grade)?preset.grade:'middle');
 const [school,setSchool]=useState({questions:[],index:{}}),[schoolStatus,setSchoolStatus]=useState('loading');
 const [schoolRetry,setSchoolRetry]=useState(0);
 useEffect(()=>{if(strictPhoto)return;let active=true;setSchoolStatus('loading');loadSchoolQuestionBank().then(data=>{if(active){setSchool(data);setSchoolStatus('ready');}}).catch(()=>{if(active)setSchoolStatus('error');});return()=>{active=false;};},[schoolRetry,strictPhoto,showLibrary]);
 const [practice,setPractice]=useState([]),[practiceStatus,setPracticeStatus]=useState('loading');
 const [practiceRetry,setPracticeRetry]=useState(0);
 useEffect(()=>{if(strictPhoto)return;let active=true;setPracticeStatus('loading');loadAiaPracticeBank().then(items=>{if(active){setPractice(items);setPracticeStatus('ready');}}).catch(()=>{if(active)setPracticeStatus('error');});return()=>{active=false;};},[practiceRetry,strictPhoto,showLibrary]);
 const photoGameBank=useMemo(()=>getPhotoGameBank(),[]);
 const allBank=useMemo(()=>strictPhoto?photoGameBank:uniqueQuestions(photoOnly?getOriginalImageBank():[...getBaseBank(),...school.questions,...practice,...getOriginalImageBank()]).map(q=>provisionalGrade(q,school.index)).filter(isWorldGameQuestion),[practice,school,photoOnly,strictPhoto,photoGameBank]);
 const sourceBank=useMemo(()=>restrictQuizPool(allBank,activeList),[allBank,activeList]);
 const bank=useMemo(()=>sourceBank.filter(q=>(grade==='all'||q.gradeBand===grade)&&(!strictPhoto||grade!=='elementary'||matchesElementaryStage(q,elementaryStage))),[sourceBank,grade,elementaryStage,strictPhoto]);
 const [online,setOnline]=useState(false);
 const [step,setStep]=useState(0),[countryPage,setCountryPage]=useState(0);
 const [search,setSearch]=useState(''),[limit,setLimit]=useState([5,8,10,12,20,30,50].includes(preset.limit)?preset.limit:10),[teams,setTeams]=useState(Number.isInteger(preset.teams)&&preset.teams>=2&&preset.teams<=8?preset.teams:2),[teacher,setTeacher]=useState(preset.teacher===true),[game,setGame]=useState(null);
 const [mapPresentation,setMapPresentation]=useJourneyMapPresentation();
 const [teamMascots,setTeamMascots]=useState(Array.isArray(preset.teamMascots)?preset.teamMascots:[]);
 const [voiceMode,setVoiceMode]=useState(preset.voiceMode===true);
 const [timer,setTimer]=useState([0,15,30,60].includes(preset.timer)?preset.timer:0),[teamNames,setTeamNames]=useState(Array.isArray(preset.teamNames)?preset.teamNames.slice(0,8):[]),[saved,setSaved]=useState('');
 const [questionLanguage,setQuestionLanguage]=useState(preset.questionLanguage==='en'?'en':'ja');
 const regions=useMemo(()=>[...new Set(countries.map(c=>c.region))].sort(),[]);
 const rawPool=useMemo(()=>questionPool(bank,scopedSelected,domains),[bank,scopedSelected,domains]);
 const pool=useMemo(()=>rawPool.map(q=>localizeQuestion(q,questionLanguage)).filter(Boolean),[rawPool,questionLanguage]);
 const selectedSet=new Set(scopedSelected);
 const filteredCountries=countries.filter(c=>(c.nameJa+' '+c.nameEn+' '+c.iso).toLowerCase().includes(search.toLowerCase()));
 const pageSize=12, maxPage=Math.max(0,Math.ceil(filteredCountries.length/pageSize)-1), shownPage=Math.min(countryPage,maxPage);
 const selectedMode=MODES.find(m=>m.id===mode);
 const actualLimit=playableLimit(mode,limit,pool.length,teams);
 const [sound,setSound]=useState(getUiSoundEnabled);
 const [full,setFull]=useState(false),[fullNotice,setFullNotice]=useState('');
 useEffect(()=>{const sync=()=>setFull(!!document.fullscreenElement);document.addEventListener('fullscreenchange',sync);return()=>document.removeEventListener('fullscreenchange',sync);},[]);
 const fullscreen=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else setFullNotice('この端末ではブラウザの全画面機能を使用してください。');}catch{setFullNotice('全画面に切り替えられませんでした。');}};
 const [journeyHeading,setJourneyHeading]=useState(normalizeJourneyHeading(preset.journeyHeading));
 const routePreview=useMemo(()=>{if(mode!=='journey')return [];const ids=[...new Set(pool.map(q=>q.country))];return buildJourneyRoute(ids,geo,ids.includes('jp')?'jp':undefined,journeyHeading);},[mode,pool,journeyHeading]);
 const [startCity,setStartCity]=useState(preset.journeyStartId||'');
 const [goalCity,setGoalCity]=useState(preset.journeyGoalId||'');
 const [journeyGoalRule,setJourneyGoalRule]=useState(preset.journeyGoalRule==='pass'?'pass':'exact');
 const cityOptions=useMemo(()=>routePreview.length?buildJourneyStops(routePreview,journeyHeading,journeyCountry):[],[routePreview,journeyHeading,journeyCountry]);
 const chosenStart=cityOptions.some(s=>s.id===startCity)?startCity:'';
 const chosenGoal=cityOptions.some(s=>s.id===goalCity)&&goalCity!==(chosenStart||cityOptions[0]?.id)?goalCity:'';
 const routeDistance=chosenGoal&&cityOptions.length?(cityOptions.findIndex(s=>s.id===chosenGoal)-Math.max(0,cityOptions.findIndex(s=>s.id===chosenStart))+cityOptions.length)%cityOptions.length:0;
 const headingPossible=routePreview.length>1&&headingMatches(geo[routePreview[0]]?.center,geo[routePreview[1]]?.center,journeyHeading);
 const [journeySpeed,setJourneySpeed]=useState(preset.journeySpeed==='fast'?'fast':'slow');
 const [diceCount,setDiceCount]=useState([1,2,3].includes(preset.diceCount)?preset.diceCount:1);
 const [strategy,setStrategy]=useState(preset.strategy!==false),[travelEconomy,setTravelEconomy]=useState(preset.travelEconomy!==false);
 const [roomLobby,setRoomLobby]=useState(false);

 const [starting,setStarting]=useState(false),[startError,setStartError]=useState('');
 const [playMode,setPlayMode]=useState(null);
 const [playStage,setPlayStage]=useState('mode');
 const choosePlay=kind=>{setPlayMode(kind);setStep(0);if(kind==='join')setRoomLobby(true);};
 const resetPlay=()=>{setPlayMode(null);setPlayStage('mode');};
 const session=useJourneyRoom({game,setGame,config:{speed:journeySpeed,teacher,timer},onGuestGame:(state,cfg)=>{setJourneySpeed(cfg.speed);setTeacher(cfg.teacher);setTimer(cfg.timer);setGame(state);setRoomLobby(false);}});
 useBgmScene(gameMusic({guest:session.room?.role==='guest'||playMode==='join',game,mode,voiceMode,roomLobby,showLibrary:typeof showLibrary!=='undefined'&&showLibrary}),10);
 const wizardSteps=[...(mode==='journey'?[{id:'style',title:'旅のスタイルを選ぼう',icon:'🌍',desc:'まずは、どんな旅をしたいかを選びます。'}]:[]),{id:'region',title:mode==='journey'?'旅のエリアを選ぼう':'冒険する地域・国',icon:'🌍',desc:mode==='journey'?'世界を旅するか、ひとつの国をじっくり巡るか選択。':'好きな地域・国を選ぼう。最初は全世界！'},{id:'learning',title:'出題内容を選ぼう',icon:'📚',desc:'学年・出題言語・出題カテゴリーを選択。'},{id:'rules',title:mode==='journey'?'プレイ設定 ①':'プレイ設定',icon:'🎮',desc:'ゲームの基本的な設定を行います。'},...(mode==='journey'?[{id:'travel',title:'プレイ設定 ②',icon:'🎮',desc:'出発地、目的地、旅のルールを設定します。'}]:[]),{id:'confirm',title:'出発の準備',icon:'🚀',desc:mode==='journey'?'キャラクターを選んで冒険へ！':'チーム名と設定を確認して、ゲームを始めよう！'}];
 const currentStep=wizardSteps[Math.min(step,wizardSteps.length-1)],stepId=currentStep.id,lastStep=stepId==='confirm';
 const scopePopup=mode==='journey'&&['style','region'].includes(stepId);
 const setupFitRef=useSetupViewportFit(scopePopup?'journey-scope':'wizard',mode+'-'+stepId+'-'+String(!!game)+'-'+String(playMode)+'-'+String(roomLobby));
 const bankLoading=!photoOnly&&(schoolStatus==='loading'||practiceStatus==='loading');
 const stepBlocked=(stepId==='style'&&!journeyStyleValid(journeyStyle))||(stepId==='region'&&(mode==='journey'?!journeyAreaReady(journeyStyle,{country:journeyCountry,selected:scopedSelected,collectionType,sourceId:activeList?.id||'',collectionApplied}):!scopedSelected.length))||(stepId==='learning'&&(!pool.length||bankLoading));
 const chooseAllDomains=()=>setDomains(DOMAINS.map(([id])=>id));
 const toggle=iso=>setSelected(s=>s.includes(iso)?s.filter(x=>x!==iso):[...s,iso]);
 const toggleRegion=region=>{const ids=countries.filter(c=>c.region===region).map(c=>c.iso);setSelected(s=>ids.every(x=>s.includes(x))?s.filter(x=>!ids.includes(x)):[...new Set([...s,...ids])]);};
 const start=()=>{if(!actualLimit||starting)return;setStarting(true);setStartError('');window.setTimeout(()=>{try{playUiSound('open');setGame(createGame({mode,pool,limit,preferPhotos:true,preserveOrder:!!activeList&&quizOrder==='registered',teamCount:teams,teamNames:Array.from({length:teams},(_,i)=>mode==='journey'?mascotFor(teamMascots[i],i).label:teamNames[i]||'チーム '+(i+1)),teamMascots:Array.from({length:teams},(_,i)=>mascotFor(teamMascots[i],i).id),geo,strategy,travelEconomy,diceCount,journeyHeading:journeyCountry?'auto':journeyHeading,journeyCountry,journeyStartId:chosenStart,journeyGoalId:chosenGoal,journeyGoalRule}));}catch(e){setStartError('ゲームを開始できませんでした。設定を確認してもう一度お試しください。');}finally{setStarting(false);}},60);};
 const startRoom=async people=>{if(starting||people.length<2)return;if(!playableLimit(mode,limit,pool.length,people.length)){setStartError('問題数が不足しています。');return;}setStarting(true);setStartError('');let locked=false;try{const result=await session.lock(people.map(p=>p.id));if(!result)return;locked=true;const roster=result.people.slice().sort((a,b)=>a.team-b.team);const next=createGame({mode,pool,limit,preferPhotos:true,teamCount:roster.length,teamNames:roster.map(p=>p.name),teamMascots:roster.map((p,i)=>mascotFor(p.mascot,i).id),geo,strategy,travelEconomy,diceCount,journeyHeading:journeyCountry?'auto':journeyHeading,journeyCountry,journeyStartId:chosenStart,journeyGoalId:chosenGoal,journeyGoalRule});const race=createIndependentRace(next);if(!await session.startAuthority(race))setGame(race);playUiSound('open');setRoomLobby(false);}catch(e){if(locked)await session.unlock();setStartError('ゲームを開始できませんでした。再試行してください。');}finally{setStarting(false);}};
 const save=()=>setSaved(persistPreset({mode,journeyStyle,selected,domains,limit,teams,teacher,timer,teamNames,teamMascots,strategy,travelEconomy,questionLanguage,diceCount,journeySpeed,journeyHeading:journeyCountry?'auto':journeyHeading,journeyCountry,journeyStartId:chosenStart,journeyGoalId:chosenGoal,journeyGoalRule,grade,elementaryStage,photoOnly,voiceMode})?'この端末に設定を保存しました。':'設定を保存できませんでした。');
 const replay=()=>{const missed=missedQuestions(game);if(missed.length)setGame(createGame({mode:'shuffle',pool:missed,limit:missed.length}));};
 const exit=()=>{if(!game||game.phase==='finished'||window.confirm('現在のゲームを終了しますか？')){session.close();setRoomLobby(false);setGame(null);setStep(0);resetPlay();}};
 const chooseQuizSource=id=>{setSourceId(id);if(id){setSelected(countries.map(c=>c.iso));setDomains(DOMAINS.map(d=>d[0]));setGrade('all');setElementaryStage('all');}else if(grade==='all')setGrade('middle');};
 const chooseJourneyStyle=id=>{if(id===journeyStyle)return;setJourneyStyle(id);setDomesticCountry('');setStartCity('');setGoalCity('');setCollectionApplied(false);setCollectionType('countries');chooseQuizSource('');setSelected(id==='world'?countries.map(c=>c.iso):[]);playUiSound('tap');};
 const chooseJourneyCountry=iso=>{setDomesticCountry(iso);setStartCity('');setGoalCity('');playUiSound('tap');};
 const chooseCollectionType=type=>{if(type===collectionType)return;setCollectionType(type);setCollectionApplied(false);chooseQuizSource('');setSelected([]);};
 const launchQuizList=(nextMode,list)=>{chooseQuizSource(list.id);if(nextMode==='journey'){setJourneyStyle('collection');setDomesticCountry('');setCollectionType('quiz');setCollectionApplied(true);}setQuestionLanguage('ja');setMode(nextMode);setStep(0);setOnline(false);setGame(null);resetPlay();setShowLibrary(false);};
 if(showLibrary)return <MyQuizLibrary bank={photoGameBank} countries={countries} domains={DOMAINS} regionLabels={regionLabels} lists={quizLists} onSave={saveQuizLists} onLaunch={launchQuizList} onBack={onBackHome}/>;
 if(online&&ONLINE_ENDPOINT&&!sourceId)return <OnlineBattle endpoint={ONLINE_ENDPOINT} config={{teamNames:Array.from({length:teams},(_,i)=>String(teamNames[i]||"").trim()||"TEAM "+(i+1)),limit,seconds:timer,language:questionLanguage,countries:selected,domains,grade,photoOnly,japanQuestionIds:pool.filter(q=>q.country==='jp'&&q.photoQuestion&&q.image?.url).map(q=>q.id)}} loading={bankLoading} onBack={()=>setOnline(false)}/>;
 if(mode==='battle'&&!game)return <BattleRush pool={pool} listMode={!!activeList} quizSource={<QuizSourceSelect lists={quizLists} sourceId={sourceId} onChange={chooseQuizSource} poolCount={pool.length}/>} bankLoading={bankLoading} grade={grade} setGrade={setGrade} elementaryStage={elementaryStage} setElementaryStage={setElementaryStage} language={questionLanguage} setLanguage={setQuestionLanguage} selected={selected} setSelected={setSelected} regions={regions} domains={domains} setDomains={setDomains} domainOptions={DOMAINS} countries={countries} regionLabels={regionLabels} photoOnly={photoOnly} setPhotoOnly={setPhotoOnly} countryName={(iso,lang)=>lang==='en'?(byIso[iso]?.nameEn||iso):name(iso)} renderVisual={(data,english)=><QuizDataVisual data={data} english={english}/>} onBack={onBackHome}/>;
 const preparingNext=game?.mode==='journey'&&game.parallelJourney&&game.phase==='review'&&session.pendingAction==='next'&&game.round+1<game.limit&&!game.teams[game.turn]?.arrivalRank;
 return <main className={"wg-shell wg-bright wg-arcade wg-theme-"+(game?.mode||mode)+(game?" wg-playing":" wg-setup")+(game?.mode==='journey'?' wj-full-map':'')}>
 {(!game||game.mode!=='journey')&&<header className="wg-top"><button className="wg-back" onClick={game?exit:onBackHome}>← {game?'ゲーム設定':'ホーム'}</button><span>TIMEPALETTE / WORLD GAMES</span><div className="wg-top-actions"><button className="wg-back" onClick={fullscreen}>{full?'全画面解除':'⛶ 全画面'}</button><button className="wg-back" aria-pressed={sound} onClick={()=>{setUiSoundEnabled(!sound);setSound(!sound);}}> {sound?'🔊 効果音 ON':'🔇 効果音 OFF'}</button></div></header>}{fullNotice&&<div className="wg-full-notice" role="status" onClick={()=>setFullNotice('')}>{fullNotice}</div>}
 {!game?<><div className="wg-mode-splash"><img src={import.meta.env.BASE_URL+'world-activities/'+mode+'.webp'} alt=""/><div><span>LET'S PLAY</span><h1>{selectedMode.name}</h1><p>{selectedMode.desc}</p></div></div>
 
 {(mode!=='journey'||(playMode&&playMode!=='join'&&!roomLobby))&&<div className={"wg-overlay wg-setup-overlay"+(scopePopup?" jgw-overlay":"")}><section ref={setupFitRef} className={"wg-settings wg-wizard wg-guided-wizard wg-quick-wizard wg-quick-"+stepId+(mode==='journey'?' wg-journey-setup-v2':'')+(scopePopup?' jgw-popup':'')} role="dialog" aria-modal="true" aria-label={selectedMode.name+' の設定'}><header className="wg-wizard-head">{scopePopup?<><div className="jgw-brand"><span aria-hidden="true">🌐</span> World Journey 設定</div><button className="jgw-close" type="button" aria-label="設定を閉じる" onClick={onBackHome}>×</button></>:<><div><small>{selectedMode.name} · STEP {mode==='journey'?journeyMacroStep(stepId):step+1} / {mode==='journey'?4:wizardSteps.length}</small><h2>{currentStep.icon} {currentStep.title}</h2><p className="ws-step-description">{currentStep.desc}</p></div>{mode==='journey'&&lastStep&&<div className="wj-departure-art"><JourneyDepartureArt/><JourneyMascot id="globie" hero/><JourneyMascot id="piratto" hero/><JourneyMascot id="moai" hero/></div>}{mode==='journey'&&['rules','travel'].includes(stepId)&&<span className="wj-setup-page">設定ページ {stepId==='rules'?1:2} / 2</span>}<button className="wg-back" onClick={onBackHome}>× ホーム</button></>}</header>
 {mode==='journey'?<JourneyWizardProgress stepId={stepId}/>:<div className="wg-guided-progress" role="progressbar" aria-label="設定の進み具合" aria-valuenow={step+1} aria-valuemin={1} aria-valuemax={wizardSteps.length}><i style={{width:(step+1)/wizardSteps.length*100+'%'}}/></div>}
 <div className="wg-wizard-body wg-guided-body" key={stepId}>
 {stepId==='region'&&mode!=='journey'&&<><QuizSourceSelect lists={quizLists} sourceId={sourceId} onChange={chooseQuizSource} poolCount={pool.length}/>{sourceId&&mode==='shuffle'&&<label className="mql-source">出題順<select value={quizOrder} onChange={e=>setQuizOrder(e.target.value)}><option value="random">ランダム</option><option value="registered">リストの登録順</option></select></label>}</>}
 {!initialMode&&stepId==='region'&&<label className="wg-label">ゲーム<select value={mode} onChange={e=>setMode(e.target.value)}>{MODES.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>}
 {stepId==='style'&&mode==='journey'&&<JourneyStyleChoices value={journeyStyle} onChange={chooseJourneyStyle}/>}
 {stepId==='region'&&mode==='journey'&&<JourneyAreaChoices style={journeyStyle} country={journeyCountry} onCountry={chooseJourneyCountry} countries={countries} selected={scopedSelected} onRegion={toggleRegion} onWorld={()=>setSelected(countries.map(c=>c.iso))}>{journeyStyle==='collection'&&<div className="jgw-collection-panel"><div className="jgw-collection-tabs" role="group" aria-label="コレクションの種類"><button type="button" aria-pressed={collectionType==='countries'} onClick={()=>chooseCollectionType('countries')}>🌍 My World Collection（国の組み合わせ）</button><button type="button" aria-pressed={collectionType==='quiz'} onClick={()=>chooseCollectionType('quiz')}>📚 My Quiz List（問題リスト）</button></div>{collectionType==='countries'?<><WorldCollectionLauncher countries={countries} selected={selected} onApply={ids=>{setSelected(ids);setCollectionApplied(ids.length>0);setStartCity('');setGoalCity('');}}/>{collectionApplied&&<p role="status" className="jgw-applied">✓ {selected.length}か国・地域のコレクションを適用しました。</p>}</>:<><QuizSourceSelect lists={quizLists} sourceId={sourceId} onChange={id=>{chooseQuizSource(id);setCollectionApplied(!!id);setStartCity('');setGoalCity('');}} poolCount={pool.length}/>{activeList&&<p role="status" className="jgw-applied">✓ {activeList.name} を選択しました。</p>}{!quizLists.length&&<p className="wg-note">ホームの My Quiz List で問題リストを作成できます。</p>}</>}</div>}</JourneyAreaChoices>}
 {stepId==='region'&&mode==='journey'&&journeyStyle==='world'&&<details className="jgw-custom"><summary>出題する国・地域を細かく調整する（任意）</summary><div className="jgw-custom-inner"><div className="wg-row wg-selection-actions"><button onClick={()=>setSelected(countries.map(c=>c.iso))}>全世界</button><button onClick={()=>setSelected([])}>すべて解除</button></div><div className="wg-guided-regions">{regions.map(r=><button key={r} type="button" aria-pressed={countries.filter(c=>c.region===r).every(c=>selectedSet.has(c.iso))} onClick={()=>toggleRegion(r)}><strong>{regionLabels[r]||r}</strong></button>)}</div><label className="wg-label">国名で検索<input value={search} onChange={e=>{setSearch(e.target.value);setCountryPage(0);}} placeholder="国名・英語名・国コード"/></label><div className="wg-country-grid">{filteredCountries.slice(shownPage*pageSize,(shownPage+1)*pageSize).map(c=><button key={c.iso} type="button" aria-pressed={selectedSet.has(c.iso)} onClick={()=>toggle(c.iso)}><img className="wg-country-flag" src={countryFlags.flags[c.iso]} alt=""/><span>{c.nameJa}</span></button>)}</div><div className="wg-page-controls"><button disabled={shownPage===0} onClick={()=>setCountryPage(shownPage-1)}>← 前</button><span>{shownPage+1} / {maxPage+1}</span><button disabled={shownPage===maxPage} onClick={()=>setCountryPage(shownPage+1)}>次 →</button></div></div></details>}
 {stepId==='region'&&mode!=='journey'&&<>{mode==='battle'&&ONLINE_ENDPOINT&&!sourceId&&<button className="wg-back" onClick={()=>setOnline(true)}>オンライン対戦・参加（限定テスト）</button>}<div className="wg-row wg-selection-actions"><button onClick={()=>setSelected(countries.map(c=>c.iso))}>🌐 全世界</button><button onClick={()=>setSelected([])}>すべて解除</button><b>{selected.length}か国・地域</b></div><div className="wg-guided-regions">{regions.map(r=>{const all=countries.filter(c=>c.region===r);const n=all.filter(c=>selectedSet.has(c.iso)).length;return <button key={r} aria-pressed={n===all.length} onClick={()=>toggleRegion(r)}><span>{{Asia:'🌏',Europe:'🌍',Africa:'🌍',Americas:'🌎',Oceania:'🌊',Atlantic:'🌊','Indian Ocean':'🌊'}[r]||'🌐'}</span><strong>{regionLabels[r]||r}</strong><small>{n}/{all.length}か国</small></button>;})}</div></>}
 {stepId==='region'&&mode!=='journey'&&<WorldCollectionLauncher countries={countries} selected={selected} onApply={setSelected}/>}
 {stepId==='region'&&mode!=='journey'&&<><label className="wg-label">個別の国を選ぶ<input value={search} onChange={e=>{setSearch(e.target.value);setCountryPage(0);}} placeholder="国名・英語名・国コード"/></label><div className="wg-country-grid">{filteredCountries.slice(shownPage*pageSize,(shownPage+1)*pageSize).map(c=><button key={c.iso} aria-pressed={selectedSet.has(c.iso)} onClick={()=>toggle(c.iso)}><img className="wg-country-flag" src={countryFlags.flags[c.iso]} alt=""/><span>{c.nameJa}</span><span className="wg-country-selected" aria-hidden="true">{selectedSet.has(c.iso)?'✓':'+'}</span></button>)}</div><div className="wg-page-controls"><button disabled={shownPage===0} onClick={()=>setCountryPage(shownPage-1)}>← 前</button><span>{shownPage+1} / {maxPage+1}</span><button disabled={shownPage===maxPage} onClick={()=>setCountryPage(shownPage+1)}>次 →</button></div></>}
 {stepId==='learning'&&<><h3 className="wg-quick-label">学年</h3><div className="wg-guided-choices wg-school-choices wg-three-levels">{SCHOOL_LEVELS.filter(([id])=>id!=='all'||!!activeList).map(([id,label,icon])=><button key={id} aria-pressed={grade===id} onClick={()=>setGrade(id)}><span>{icon}</span><strong>{label}</strong><small>{id==='elementary'?'漢字に振り仮名':id==='middle'?'基礎から応用':id==='high'?'世界史・地理・文化':'全レベル'} · {sourceBank.filter(q=>(id==='all'||q.gradeBand===id)&&selectedSet.has(q.country)&&localizeQuestion(q,questionLanguage)).length.toLocaleString()}問</small></button>)}</div>{grade==='elementary'&&strictPhoto&&<div className="wg-guided-choices wg-three-levels" role="group" aria-label="小学校の学年区分">{[['all','小学校すべて'],['first','小1年・はじめて'],['lower','小1〜3年'],['upper','小4〜6年']].map(([id,label])=><button key={id} aria-pressed={elementaryStage===id} onClick={()=>setElementaryStage(id)}><strong>{label}</strong><small>{sourceBank.filter(q=>q.gradeBand==='elementary'&&matchesElementaryStage(q,id)&&selectedSet.has(q.country)&&localizeQuestion(q,questionLanguage)).length}問</small></button>)}</div>}{!photoOnly&&<><p role="status">{schoolStatus==='loading'?'学年別教材を読み込み中…':schoolStatus==='error'?'学年別教材を読み込めませんでした。':'小学生向けは読み仮名付きの問題です。'}</p>{schoolStatus==='error'&&<button onClick={()=>setSchoolRetry(n=>n+1)}>再読み込み</button>}</>}</>}
 {stepId==='learning'&&<><h3 className="wg-quick-label">出題言語</h3><div className="wg-guided-choices wg-quick-language"><button aria-pressed={questionLanguage==='ja'} onClick={()=>setQuestionLanguage('ja')}><span>🇯🇵</span><strong>日本語</strong><small>問題・選択肢・解説を日本語で</small></button><button aria-pressed={questionLanguage==='en'} onClick={()=>setQuestionLanguage('en')}><span>🌐</span><strong>English</strong><small>Questions, choices and explanations in English</small></button></div></>}
 {stepId==='learning'&&<section className="wg-learning-direct" aria-label="出題内容"><div className="wg-learning-type"><h3 className="wg-quick-label">出題形式</h3>{strictPhoto?<p className="wg-note">📷 写真クイズ限定 · 一次選別を通過した問題のみ出題します。</p>:<div className="wg-type-choices"><button type="button" aria-pressed={!photoOnly} onClick={()=>setPhotoOnly(false)}>🌍 すべて（写真優先）</button><button type="button" aria-pressed={photoOnly} onClick={()=>setPhotoOnly(true)}>📷 写真クイズのみ</button></div>}</div><div className="wg-learning-category-head"><h3 className="wg-quick-label">出題カテゴリー <small>{domains.length} / {DOMAINS.length} 選択</small></h3><div className="wg-category-actions"><button type="button" onClick={chooseAllDomains}>✓ 全選択</button><button type="button" onClick={()=>setDomains([])}>すべて解除</button></div></div><div className="wg-domain-cards">{DOMAINS.map(([id,label],i)=>{const count=bank.filter(q=>q.domain===id&&selectedSet.has(q.country)&&localizeQuestion(q,questionLanguage)).length;return <button type="button" key={id} aria-pressed={domains.includes(id)} disabled={!count} onClick={()=>setDomains(d=>d.includes(id)?d.filter(x=>x!==id):[...d,id])}><span className="wg-domain-icon" aria-hidden="true">{['🌍','🕒','💬','🎨','🤝','💡'][i]}</span><strong>{label}</strong><small>{count.toLocaleString()}問</small><span className="wg-domain-check" aria-hidden="true">{domains.includes(id)?'✓':''}</span></button>;})}</div>{!photoOnly&&practiceStatus==='error'&&<div role="status" className="wg-learning-status">追加教材の読み込みに失敗しました。<button type="button" onClick={()=>setPracticeRetry(n=>n+1)}>再読み込み</button></div>}{!photoOnly&&practiceStatus==='loading'&&<small role="status" className="wg-learning-status">教材を読み込み中…</small>}</section>}

 {stepId==='rules'&&<section className="wg-quick-rule"><h3>🎯 クイズの数</h3><div className="wg-guided-choices wg-guided-numbers">{(mode==='journey'?[5,8,10,12,20,30,50]:[5,10,20,30,50]).map(n=><button key={n} aria-pressed={limit===n} onClick={()=>setLimit(n)}><strong>{n}</strong><small>問</small></button>)}</div></section>}
 {stepId==='rules'&&mode!=='shuffle'&&!(mode==='journey'&&playMode==='host')&&<section className="wg-quick-rule"><h3>👥 チームの数</h3><div className="wg-guided-choices wg-guided-numbers">{[2,3,4,5,6,7,8].map(n=><button key={n} aria-pressed={teams===n} onClick={()=>setTeams(n)}><span>👥</span><strong>{n}</strong><small>チーム</small></button>)}</div></section>}

 {stepId==='rules'&&<section className="wg-quick-rule"><h3>⏱️ 考える時間</h3><div className="wg-guided-choices wg-guided-numbers">{[0,15,30,60].map(n=><button key={n} aria-pressed={timer===n} onClick={()=>setTimer(n)}><span>⏱️</span><strong>{n||'なし'}</strong><small>{n?'秒':'制限なし'}</small></button>)}</div></section>}
 {stepId==='rules'&&mode==='shuffle'&&<section className="wg-quick-rule"><h3>🎙️ 回答方法</h3><div className="wg-guided-choices"><button aria-pressed={!voiceMode} onClick={()=>setVoiceMode(false)}><span>🖱️</span><strong>通常モード</strong><small>クリック・タップで回答</small></button><button aria-pressed={voiceMode} onClick={()=>setVoiceMode(true)}><span>🎙️</span><strong>Voiceモード</strong><small>A〜D・選択肢の内容を発言して概算集計</small></button></div></section>}
 {stepId==='rules'&&!(mode==='shuffle'&&voiceMode)&&!(mode==='journey'&&playMode==='host')&&<section className="wg-quick-rule"><h3>正解発表</h3><div className="wg-guided-choices"><button aria-pressed={!teacher} onClick={()=>setTeacher(false)}><span>⚡</span><strong>自動で発表</strong><small>答えるとすぐ正解がわかる</small></button><button aria-pressed={teacher} onClick={()=>setTeacher(true)}><span>🎓</span><strong>先生モード</strong><small>先生が正解発表を操作</small></button></div></section>}
 {stepId==='rules'&&mode==='territory'&&<section className="wg-quick-rule"><h3>陣取りルール</h3><div className="wg-guided-choices"><button aria-pressed={strategy} onClick={()=>setStrategy(true)}><span>🗺️</span><strong>戦略モード</strong><small>隣接国・地域を攻略</small></button><button aria-pressed={!strategy} onClick={()=>setStrategy(false)}><span>🌍</span><strong>自由探索</strong><small>好きな国に挑戦</small></button></div></section>}
 {stepId==='travel'&&mode==='journey'&&!journeyCountry&&<section className="wg-quick-rule"><h3>🧭 旅の出発方向</h3><div className="wg-guided-choices wg-journey-headings">{JOURNEY_HEADINGS.map(([id,label,icon,description])=><button type="button" key={id} aria-pressed={journeyHeading===id} onClick={()=>setJourneyHeading(id)}><span>{icon}</span><strong>{label}</strong><small>{description}</small></button>)}</div><p className="wg-note">出発方向を指定します。世界一周中は地理に合わせて進む方角が変わります。</p>{routePreview.length>0&&<p className="wg-note" role="status"><strong>ルートの先頭：</strong>{routePreview.slice(0,6).map(name).join(' → ')}{routePreview.length>6?' → …':''}{journeyHeading!=='auto'&&!headingPossible?'（選択範囲内に指定方向の出発先がないため、利用可能なルートを表示）':''}</p>}</section>}
 {stepId==='travel'&&mode==='journey'&&<section className="wg-quick-rule wj-route-setup" aria-label="出発地と目的地"><h3>📍 出発地・目的地とゴールのルール</h3><div className="wj-route-cards"><div className="wg-label wj-route-card wj-route-start"><JourneyRouteArt goal={false}/><span className="wj-route-title">✈️ 出発地</span><JourneyCitySelect label="出発地" value={chosenStart} options={cityOptions} countryName={name} countryEnglish={iso=>byIso[iso]?.nameEn} autoLabel="おまかせ（ルートの先頭）" onChange={setStartCity}/><small>ⓘ 旅のスタート地点を選びます。</small></div><div className="wj-route-flight" aria-hidden="true"><JourneyDepartureArt compact/></div><div className="wg-label wj-route-card wj-route-goal"><JourneyRouteArt goal/><span className="wj-route-title">🚩 目的地</span><JourneyCitySelect label="目的地" value={chosenGoal} options={cityOptions.filter(s=>s.id!==(chosenStart||cityOptions[0]?.id))} countryName={name} countryEnglish={iso=>byIso[iso]?.nameEn} autoLabel="おまかせ（ルーレット）" onChange={setGoalCity} goal/><small>ⓘ ゴールとなる地点を選びます。</small></div></div>{routeDistance>0&&<p className="wg-note">ルートに沿って {routeDistance} マス。遠い目的地は設定問題数内に到着できないことがあります。</p>}<div className="wj-goal-setup" aria-label="ゴールのルール"><h3>🏁 ゴールのルール</h3><div className="wg-guided-choices"><button type="button" aria-pressed={journeyGoalRule==='exact'} onClick={()=>setJourneyGoalRule('exact')}><span>🎯</span><strong>ぴったりでゴール</strong><small>目的地にちょうど止まる。通り過ぎたら次のターンで戻る。</small></button><button type="button" aria-pressed={journeyGoalRule==='pass'} onClick={()=>setJourneyGoalRule('pass')}><span>🏁</span><strong>通過してもゴール</strong><small>目的地までの残りマス以上の目が出れば、その場でゴール。</small></button></div><p className="wg-note">例：残り2マスで3が出たら、ぴったりでは1マス通過、通過OKでは目的地で止まります。</p></div></section>}
  {stepId==='travel'&&mode==='journey'&&<section className="wg-quick-rule"><h3>🎲 サイコロの数</h3><div className="wg-guided-choices wg-guided-dice">{[1,2,3].map(n=><button key={n} aria-pressed={diceCount===n} onClick={()=>setDiceCount(n)}><span>{'🎲'.repeat(n)}</span><strong>{n}個</strong><small>サイコロ</small></button>)}</div></section>}
 {stepId==='travel'&&mode==='journey'&&<section className="wg-quick-rule"><h3>旅のスピード</h3><div className="wg-guided-choices"><button aria-pressed={journeySpeed==='slow'} onClick={()=>setJourneySpeed('slow')}><span>🐢</span><strong>ゆっくり</strong><small>景色を楽しむ</small></button><button aria-pressed={journeySpeed==='fast'} onClick={()=>setJourneySpeed('fast')}><span>⚡</span><strong>高速モード</strong><small>移動 約5倍速</small></button></div></section>}
 {stepId==='travel'&&mode==='journey'&&<section className="wg-quick-rule"><h3>旅の通貨・お土産</h3><div className="wg-guided-choices"><button aria-pressed={travelEconomy} onClick={()=>setTravelEconomy(true)}><span>🎁</span><strong>旅行・通貨 ON</strong><small>移動パス・お土産を集める</small></button><button aria-pressed={!travelEconomy} onClick={()=>setTravelEconomy(false)}><span>🎲</span><strong>シンプル</strong><small>クイズとすごろくに集中</small></button></div></section>}
 {stepId==='travel'&&<section className="wg-quick-rule wj-victory-summary" aria-label="勝利条件"><h3>🏆 勝利条件</h3><p>全チームがゴールするか、設定した問題数を終了したら、最終TPMが最も多いチームが優勝。同額ならクイズ得点で比較します。<br/>到着ボーナス：1位 +1,500 ／ 2位 +1,150 ／ 3位 +800 ／ 4位 +450 TPM（5位以降 +300）。</p></section>}
 {lastStep&&mode==='journey'&&<><MapPresentationChoices value={mapPresentation} onChange={setMapPresentation}/><div className="wj-compact-summary" aria-label="今回の設定"><strong>今回の設定</strong>{[JOURNEY_STYLES.find(s=>s.id===journeyStyle)?.title,journeyCountry?name(journeyCountry)+'国内 · '+cityOptions.length+'地点':selected.length+'か国',SCHOOL_LEVELS.find(([id])=>id===grade)?.[1],questionLanguage==='en'?'English':'日本語',playMode==='host'?limit+'問（全体・参加人数に応じて調整）':actualLimit+'問',playMode==='host'?'参加人数で自動確定':teams+'チーム',timer?timer+'秒':'制限なし',playMode==='host'||!teacher?'自動発表':'先生モード',(cityOptions.find(s=>s.id===chosenStart)?.label||'おまかせ')+' → '+(cityOptions.find(s=>s.id===chosenGoal)?.label||'おまかせ'),diceCount+'個',journeyGoalRule==='pass'?'ゴール通過OK':'ぴったりゴール',journeySpeed==='slow'?'ゆっくり':'高速',travelEconomy?'旅行・通貨 ON':'シンプル'].map((v,i)=><span key={i}>{v}</span>)}</div>{playMode==='host'?<section className="wj-host-prep"><h3>参加端末でキャラクターを選択</h3><p>選んだキャラクターがチーム名になり、地図上を移動します。先生はルームを作成し、参加チームを確認して開始してください。</p></section>:<><h3 className="wj-mascot-title">👥 チームのキャラクターを選ぼう（24種類）</h3><p className="wg-note">選んだキャラクターがJourneyの地図上を移動します。</p><div className="wj-mascot-teams">{Array.from({length:teams},(_,i)=>{const selected=mascotFor(teamMascots[i],i);return <section key={i} className="wj-mascot-team" data-team-color={i%2}><strong>TEAM {i+1}</strong><div className="wj-mascot-team-body"><div className="wj-mascot-hero"><JourneyMascot key={selected.id} id={selected.id} hero/><b>❦ {selected.label} ❦</b></div><div><div className="wj-mascot-options">{MASCOTS.map(m=><button key={m.id} type="button" aria-label={'チーム '+(i+1)+' '+m.label} aria-pressed={selected.id===m.id} onClick={()=>{if(selected.id===m.id)return;playUiSound('mascotSelect');setTeamMascots(old=>{const a=[...old];a[i]=m.id;return a;});}}><JourneyMascot id={m.id} hero/><small>{m.label}</small></button>)}</div></div></div></section>;})}</div></>}<div className="wg-row"><button onClick={save}>この授業の設定を保存</button><small role="status">{saved}</small></div></>}
 {lastStep&&mode!=='journey'&&<>{mode!=='shuffle'&&!(mode==='journey'&&playMode==='host')&&<div className="wg-quick-team-grid">{Array.from({length:teams},(_,i)=><label key={i}><span style={{'--team':['#2563eb','#dc2626','#059669','#d97706','#7c3aed','#0891b2','#db2777','#475569'][i]}}>👥 チーム {i+1}</span><input aria-label={'チーム '+(i+1)+' の名前'} maxLength={24} value={teamNames[i]||''} placeholder={'チーム '+(i+1)} onChange={e=>setTeamNames(old=>{const a=[...old];a[i]=e.target.value;return a;})}/></label>)}</div>}<div className="wg-launch-summary"><div><span>🌍 エリア</span><b>{selected.length}か国</b></div><div><span>📚 出題形式</span><b>{photoOnly?'写真クイズのみ':'すべて（写真優先）'}</b></div>{mode==='shuffle'&&<div><span>🎙 回答方法</span><b>{voiceMode?'Voice':'通常'}</b></div>}<div><span>💬 言語</span><b>{questionLanguage==='en'?'English':'日本語'}</b></div><div><span>🎓 学年</span><b>{SCHOOL_LEVELS.find(([id])=>id===grade)?.[1]}</b></div><div><span>📚 カテゴリー</span><b>{domains.length}種類</b></div><div><span>🎯 出題数</span><b>{actualLimit}問</b></div>{mode!=='shuffle'&&<div><span>👥 チーム</span><b>{mode==='journey'&&playMode==='host'?'参加端末で自動確定':teams+'組'}</b></div>}<div><span>⏱ 時間</span><b>{timer?timer+'秒':'なし'}</b></div>{mode==='journey'&&<><div><span>🧭 出発方向</span><b>{JOURNEY_HEADINGS.find(([id])=>id===journeyHeading)?.[1]}</b></div><div><span>🎲 サイコロ</span><b>{diceCount}個</b></div><div><span>🚗 スピード</span><b>{journeySpeed==='slow'?'ゆっくり':'高速'}</b></div></>}</div><div className="wg-row"><button onClick={save}>この授業の設定を保存</button><small role="status">{saved}</small></div>{['territory','journey'].includes(mode)&&!(mode==='journey'&&playMode==='host')&&<p className="wg-note">公平な対戦：{actualLimit?'各チーム '+actualLimit/teams+' ターン':'問題数を増やすかチーム数を減らしてください。'}</p>}</>}
 {startError&&<p role="alert" className="wg-note">{startError}</p>}</div><footer className="wg-wizard-footer">{scopePopup?<div className="jgw-footer-caption">{stepId==='style'?'旅のスタイルを1つ選択':journeyCountry?name(journeyCountry)+'国内':scopedSelected.length+'か国・地域'}</div>:<div><b>{pool.length.toLocaleString()}問</b><small>利用可能 · 今回 {actualLimit}問</small></div>}<div className="wg-row">{step>0?<button onClick={()=>setStep(step-1)}>← もどる</button>:mode==='journey'&&<button onClick={resetPlay}>← もどる</button>}{!lastStep?<button className="wg-primary" disabled={stepBlocked} onClick={()=>setStep(step+1)}>次へ →</button>:<><button className="wg-primary" disabled={starting||bankLoading||!(mode==='journey'&&playMode==='host'?pool.length>=2:actualLimit)} onClick={mode==='journey'&&playMode==='host'?()=>{session.openHost(undefined,false);setRoomLobby(true);}:start}>{starting?'🧭 地図を準備中…':mode==='journey'&&playMode==='host'?'🌐 端末対戦ルームを作成 →':'🚀 ゲーム開始 →'}</button></>}</div></footer></section></div>}</>:<>
 {game.mode!=='journey'&&<><div className="wg-game-title"><h1>{MODES.find(m=>m.id===game.mode)?.name}</h1><span>{Math.min(game.round+1,game.limit)} / {game.limit}</span></div><div className="wg-game-progress" role="progressbar" aria-label="ゲーム進捗" aria-valuemin={0} aria-valuemax={game.limit} aria-valuenow={game.round}><i style={{width:game.round/game.limit*100+'%'}}/></div><Scoreboard game={game}/></>}
 {game.phase==='finished'?(game.mode==='journey'?<JourneyResults game={game} countryName={name} countryFlag={flag} domainName={id=>DOMAINS.find(d=>d[0]===id)?.[1]||id} onExit={exit} onReplay={!session.room?replay:null}/>:<div className="wg-overlay wg-results-overlay" role="dialog" aria-modal="true" aria-label="ゲーム結果"><section className="wg-settings wg-results-panel"><h2>🏆 GAME COMPLETE</h2>{game.mode==='shuffle'&&game.mediaSkipped>0&&<p className="wg-note">画像取得エラーで {game.mediaSkipped} 問を採点対象外にしました。</p>}{standings(game).map(t=><div key={t.id} className="wg-result"><div><strong>{teamRank(game,t)===1?'🏆 ':''}{teamRank(game,t)}位 · {t.name}</strong><small>{t.correctCount}/{t.attempts} 正解 · 最大{t.bestStreak}連続正解</small>{game.mode==='journey'&&<small>{t.visits.map(iso=>flag(iso)+' '+name(iso)).join(' · ')||'訪問なし'} · 現金{t.cashBeforeSale??t.money} TPM · お土産売却 +{t.souvenirSale??0} TPM（{t.soldSouvenirs?.length??0}個） · {t.arrivalRank?`${t.arrivalRank}位到着 +${t.arrivalBonus} TPM`:'未到着'}</small>}</div><span>{game.mode==='territory'?t.territories+'か国':game.mode==='journey'?t.assets+' TPM（トラベルポイント）':t.score+' pts'}</span></div>)}<div className="wg-row"><button className="wg-primary" onClick={exit}>設定に戻る</button>{!session.room&&missedQuestions(game).length>0&&<button onClick={replay}>間違えた{missedQuestions(game).length}問を復習</button>}</div><ClassroomResults game={game}/><details className="wg-review"><summary>今回の全問題と解説（{game.history.length}問）</summary>{game.history.map((row,i)=><article key={row.question.id}><b>{i+1}. {row.question.prompt}</b><p>{row.question.language==='en'?'Answer: ':'正解：'}{row.question.choices[row.question.correctIndex]}</p><small>{row.question.explanation}</small></article>)}</details></section></div>):<>
 {game.mode==='territory'&&<><h2 className="wg-turn">{game.teams[game.turn].name} のターン</h2><TerritoryMap game={game} onPick={iso=>setGame(g=>selectTerritory(g,iso))}/></>}
 {game.mode==='journey'&&game.race&&session.room?.role==='host'&&<JourneyRaceOverview game={game} countryName={name} countryFlag={flag} speed={journeySpeed} onExit={exit} roomLabel={session.room.code} notice={session.notice}/>}
 {game.mode==='journey'&&!(game.race&&session.room?.role==='host')&&<JourneyBoard game={game} scoreboard={<Scoreboard game={game}/>} onExit={exit} sound={sound} onToggleSound={()=>{setUiSoundEnabled(!sound);setSound(!sound);}} full={full} onFullscreen={fullscreen} onSpeedChange={setJourneySpeed} speed={journeySpeed} countryName={name} countryFlag={flag} canControl={session.canControl} requestPending={session.room?.role==='guest'&&session.busy&&session.room.team===game.turn} preparingNext={preparingNext} remoteRoll={session.roll} onRequestRoll={session.room?travel=>session.action('roll',{travel}):null} roomLabel={session.room?(session.notice||('🌐 '+session.room.code+' · '+(session.room.role==='host'?'ホスト':'チーム '+(session.room.team+1)))):null} onRoll={(travel,die)=>setGame(g=>rollJourney(g,die,Math.random,g.travelEconomy?travel:'standard'))}/>}
 {game.question&&game.mode==='shuffle'&&<ShuffleStage key={game.question.id+'-'+game.round} game={game} setGame={setGame} teacher={teacher} timer={timer} voiceMode={voiceMode} setVoiceMode={setVoiceMode} onExit={exit} onFullscreen={fullscreen} full={full} countryJa={name(game.question.country)} countryEn={byIso[game.question.country]?.nameEn||game.question.country} countryFlag={countryFlags.flags[game.question.country]} domain={game.question.language==='en'?domainEn[game.question.domain]:DOMAINS.find(d=>d[0]===game.question.domain)?.[1]} questionPhoto={!game.question.dataVisual?quizPhotoForPhase(game.question,false):null} questionMedia={game.question.dataVisual?<QuizDataVisual data={game.question.dataVisual} english={game.question.language==='en'}/>:quizPhotoForPhase(game.question,false)?<QuizPhoto key={game.question.id+'-question'} photo={quizPhotoForPhase(game.question,false)} english={game.question.language==='en'} review={false}/>:null} reviewMedia={quizPhotoForPhase(game.question,true)?<QuizPhoto key={game.question.id+'-review'} photo={quizPhotoForPhase(game.question,true)} english={game.question.language==='en'} review={true}/>:null}/>}
 {game.parallelJourney&&game.phase==='waiting'&&<div className="wg-overlay"><section className="wg-settings" role="status"><h2>🏁 あなたの旅は終了しました</h2><p>ほかのチームのゴール・問題終了を待っています。</p><p>全チーム終了後に結果を表示します。</p></section></div>}
 {!preparingNext&&game.question&&game.mode!=='shuffle'&&<div className="wg-overlay wg-quiz-overlay" role="dialog" aria-modal="true" aria-label="クイズ・解説"><QuizCard key={game.question.id+'-'+(game.mode==='battle'&&game.phase==='question'?game.turn:'review')+'-'+game.round} game={game} setGame={setGame} teacher={game.parallelJourney?false:teacher} timer={timer} canControl={session.canControl} connectionNotice={session.notice} pendingAction={session.pendingAction} hostTimer={!session.room||session.room?.role==='guest'&&session.room.team===game.turn||session.room?.role==='host'&&session.room.hostPlays&&game.turn===0} roomAction={session.room?session.action:null}/></div>}
 </>}</>}
 {!game&&mode==='journey'&&!playMode&&!roomLobby&&<JourneyPlayMode stage={playStage} onSingle={()=>choosePlay('single')} onMulti={()=>setPlayStage('roles')} onHost={()=>choosePlay('host')} onJoin={()=>choosePlay('join')} onBack={()=>setPlayStage('mode')} onClose={onBackHome}/>}
 {roomLobby&&<JourneyRoomLobby session={{...session,notice:session.notice||startError,busy:session.busy||starting}} teamNames={teamNames} onClose={()=>{session.close();setRoomLobby(false);if(playMode==='join'){setPlayMode(null);setPlayStage('roles');}}} onStart={startRoom}/>}
 {game&&session.room?.role==='guest'&&session.room.status==='error'&&<div className="wj-room-overlay"><section className="wj-room-panel" role="alertdialog" aria-label="接続が切れました"><h2>接続が切れました</h2><p>{session.notice}</p><button className="wg-primary" onClick={()=>{session.close();setGame(null);setStep(0);resetPlay();}}>設定に戻る</button></section></div>}
 </main>;
}
