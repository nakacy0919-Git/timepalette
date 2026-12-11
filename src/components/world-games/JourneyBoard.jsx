import {JOURNEY_HEADINGS} from '../../utils/worldJourneyRoute.js';
import {useEffect,useRef,useState} from 'react';
import {TRAVEL_MODES} from '../../utils/worldGameStrategy.js';
import {journeyStop,journeyPage,journeyReading} from '../../utils/worldJourneyStops.js';
import JourneyAtlas from './JourneyAtlas.jsx';
import {useJourneyMapPresentation} from './JourneyMapPresentation.jsx';
import {mapName} from '../../utils/journeyMapPresentation.js';
import {VEHICLES,crossesSea} from '../../utils/journeyMapFeatures.js';
import {playUiSound} from '../../utils/uiSound.js';
import flags from '../../data/exploreCountryFlags.json';
import {journeyDiceCount,journeyRemaining,journeyDirection,journeyPositionAt,journeyAnimationSteps} from '../../utils/journeyRace.js';
import './journeyRace.css';
import {journeyPlanStepMs} from '../../utils/independentJourney.js';
import {journeyPresentationTiming,journeyPlanTiming,journeyMovementStartAt} from '../../utils/journeyPresentationTiming.js';
import {useBgmControls} from '../audio/BgmProvider.jsx';

const patterns=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
const faces=[1,6,2,5,3,4];
const angles={1:[0,0],6:[0,180],2:[0,-90],5:[0,90],3:[-90,0],4:[90,0]};
function DiceFaces(){return faces.map((v,i)=><span key={v} className={'wj-face wj-face-'+i}>{Array.from({length:9},(_,p)=><i key={p} className={patterns[v].includes(p)?'pip':''}/>)}</span>);}
function DicePreview(){return <span className="wj-dice-preview" aria-hidden="true"><span className="wj-preview-cube"><DiceFaces/></span></span>;}
function MapDice({value,rolling,origin,index,count,spacing}){
 const [x,y]=angles[value],offset=(index-(count-1)/2)*spacing;
 const dx=origin.x-offset,dy=origin.y;
 return <div className={'wj-map-die '+(rolling?'rolling':'landed')} style={{'--offset':offset+'px','--dx':dx+'px','--dy':dy+'px','--rx':x+'deg','--ry':y+'deg','--sway':(index%2===0?1:-1)*18+'px','--delay':index*70+'ms'}}>
 <div className="wj-map-die-shadow"/><div className="wj-map-die-flight"><div className="wj-dice-cube"><DiceFaces/></div></div>
 </div>;
}
export default function JourneyBoard({game,onRoll,countryName,countryFlag,speed='slow',scoreboard,onExit,sound,onToggleSound,full,onFullscreen,onSpeedChange,canControl=true,remoteRoll,onRequestRoll,roomLabel,requestPending=false,preparingNext=false}){
 const team=game.teams[game.turn],stops=game.journeyStops;
 const [mapPresentation,setMapPresentation]=useJourneyMapPresentation();const mapLanguage=mapPresentation.language;
 const goal=stops[game.goalIndex],diceCount=journeyDiceCount(game);
 const [goalOpen,setGoalOpen]=useState(()=>!!goal&&game.round===0&&game.phase==='select'&&(game.parallelJourney||!game.goalExplicit)&&!remoteRoll),[rouletteTick,setRouletteTick]=useState(0),[goalReady,setGoalReady]=useState(!!game.goalExplicit);
 useEffect(()=>{if(!goalOpen||goalReady)return;let tick=0;const id=setInterval(()=>{tick++;setRouletteTick(tick);if(tick>=22){clearInterval(id);setGoalReady(true);playUiSound('diceReveal');}},115);return()=>clearInterval(id);},[goalOpen,goalReady]);
 const rouletteStop=goalReady?goal:stops[(rouletteTick*7+game.goalIndex)%stops.length];
 const [settingsOpen,setSettingsOpen]=useState(false);
 const [vehicles,setVehicles]=useState(()=>{try{return JSON.parse(localStorage.getItem('timepalette-journey-vehicles')||'{}')||{};}catch{return {};}});
 const [seaMoving,setSeaMoving]=useState(false),[terrainSegment,setTerrainSegment]=useState(null);
 const chooseVehicle=id=>canControl&&setVehicles(prev=>{const value={...prev,[team.id]:id};try{localStorage.setItem('timepalette-journey-vehicles',JSON.stringify(value));}catch{}return value;});
 const [travel,setTravel]=useState('standard'),[popup,setPopup]=useState(false),[rolling,setRolling]=useState(false),[dice,setDice]=useState([1]),[moving,setMoving]=useState(false),[cursor,setCursor]=useState(team.position);
 const timers=useRef([]),rollRef=useRef(false),callback=useRef(onRoll),boardRef=useRef(null),buttonRef=useRef(null);
 const [throwOrigin,setThrowOrigin]=useState({x:0,y:0,spacing:130});
 callback.current=onRoll;
 useEffect(()=>()=>timers.current.forEach(clearTimeout),[]);
 useEffect(()=>{setCursor(team.position);setTravel('standard');setSeaMoving(false);setTerrainSegment(null);},[game.turn,team.position]);
 const stop=journeyStop(game,cursor),{chapter,next}=journeyPage(game,cursor);
 const bgm=useBgmControls();
 const kana={'東京':'とうきょう','大阪':'おおさか','福岡':'ふくおか','釜山':'プサン','済州':'チェジュ','北京':'ペキン','上海':'シャンハイ','西安':'シーアン','咸興':'ハムフン','南浦':'ナムポ','新北市':'しんほくし','台中':'たいちゅう'};
 const stepMs=journeyPlanStepMs(remoteRoll,speed);
 const speedLocked=!!onRequestRoll||moving||popup||settingsOpen||goalOpen||game.phase!=='select'||requestPending;
 const timing=remoteRoll?journeyPlanTiming(remoteRoll,speed):journeyPresentationTiming(speed,!!onRequestRoll);
 const later=(fn,ms)=>{const t=setTimeout(fn,ms);timers.current.push(t);};
 const roll=(plan=null)=>{
  if(rollRef.current||game.phase!=='select'||(!plan&&(goalOpen||settingsOpen||!canControl)))return;
  if(!plan&&onRequestRoll){onRequestRoll(travel);return;}
  if(plan){setSettingsOpen(false);setGoalOpen(false);}
  rollRef.current=true;
  const selectedTravel=plan?.travel||travel,values=plan?.values||Array.from({length:diceCount},()=>1+Math.floor(Math.random()*6)),value=values.reduce((a,b)=>a+b,0),extra=TRAVEL_MODES[selectedTravel].extra;
  const reduced=!plan&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const board=boardRef.current?.getBoundingClientRect(),button=buttonRef.current?.getBoundingClientRect();if(board&&button)setThrowOrigin({x:button.left+button.width*.18-board.left-board.width/2,y:button.top+button.height/2-board.top-board.height*.50,spacing:Math.min(172,Math.max(76,board.width*.21))});
  const animation=plan?journeyPlanTiming(plan,speed):timing,moveAt=plan?journeyMovementStartAt(plan):0;
  const until=at=>Math.max(0,at-Date.now());
  playUiSound('diceRoll');setDice(values);setMoving(true);setPopup(true);setRolling(true);
  later(()=>{
   setRolling(false);playUiSound('diceReveal');
   later(()=>{
    setPopup(false);
    const count=plan?.steps??journeyAnimationSteps(game,value,extra);
    const move=i=>{const from=journeyPositionAt(game,team,i-1),to=journeyPositionAt(game,team,i);setTerrainSegment({from,to});setSeaMoving(crossesSea(stops[from],stops[to]));setCursor(to);};
    const already=plan?Math.min(count,Math.max(0,Math.floor((Date.now()-moveAt)/stepMs)+1)):0;
    if(already)move(already);
    for(let i=already+1;i<=count;i++)later(()=>move(i),plan?until(moveAt+(i-1)*stepMs):(i-1)*(reduced?0:stepMs));
    later(()=>{rollRef.current=false;setMoving(false);setSeaMoving(false);if(!plan)callback.current(selectedTravel,values);},plan?until(moveAt+count*stepMs+120):count*(reduced?0:stepMs)+120);
   },plan?until(moveAt):reduced?0:animation.revealMs);
  },plan?until(moveAt-animation.revealMs):reduced?0:animation.rollMs);
 };
 
 useEffect(()=>{
  if(!remoteRoll||remoteRoll.round!==game.round)return;
  const t=setTimeout(()=>roll(remoteRoll),Math.max(0,(remoteRoll.startAt||Date.now())-Date.now()));
  return()=>clearTimeout(t);
 },[remoteRoll?.id]);
 useEffect(()=>{
  if(onRequestRoll&&!remoteRoll&&game.phase!=='select'){
   timers.current.forEach(clearTimeout);timers.current=[];rollRef.current=false;setPopup(false);setRolling(false);setMoving(false);setSeaMoving(false);setCursor(team.position);
  }
 },[remoteRoll?.id,game.phase,team.position]);
 return <section ref={boardRef} className="wj-board" data-travel-speed={speed} style={{'--wj-dice-duration':timing.diceAnimationMs+'ms'}} aria-label="世界旅行すごろく">
  <JourneyAtlas mapPresentation={mapPresentation} onMapPresentationChange={setMapPresentation} terrainSegment={terrainSegment||{from:cursor,to:journeyPositionAt(game,team,1)}} bgm={bgm} game={game} vehicles={vehicles} seaMoving={seaMoving} cursor={cursor} moving={moving&&!popup} stepMs={stepMs} countryName={countryName} countryFlag={countryFlag} settingsOpen={settingsOpen} onCloseSettings={()=>setSettingsOpen(false)} settingsContent={<div className="wj-settings-extra">{mapPresentation.marker==='vehicle'&&<div className="wj-vehicle-select"><h3>🚗 {team.name} の乗り物</h3><div>{VEHICLES.map(([id,icon,label])=><button key={id} disabled={!canControl} aria-pressed={(vehicles[team.id]||'car')===id} onClick={()=>chooseVehicle(id)}><span>{icon}</span><small>{label}</small></button>)}</div><p>海を渡るときは自動で飛行機に変わります。</p></div>}<button type="button" aria-pressed={bgm.enabled} onClick={bgm.toggle}>{bgm.enabled?'🎵 BGM ON':'🔇 BGM OFF'} · {bgm.label}</button><button aria-pressed={sound} onClick={onToggleSound}>{sound?'🔊 効果音 ON':'🔇 効果音 OFF'}</button><button onClick={onFullscreen}>{full?'全画面解除':'⛶ 全画面'}</button><button aria-pressed={speed==='slow'} disabled={!!onRequestRoll} onClick={()=>onSpeedChange('slow')}>🐢 ゆっくり</button><button aria-pressed={speed==='fast'} disabled={!!onRequestRoll} onClick={()=>onSpeedChange('fast')}>⚡ 高速</button><button className="wj-exit-button" onClick={onExit}>← ゲームを終了</button></div>}/>
  <div className={"wj-stage-hud"+(moving&&!popup?" wj-stage-traveling":"")} style={{flexDirection:'column',flexWrap:'nowrap',alignItems:'stretch',gap:10}}><div style={{display:'flex',flexWrap:'wrap',alignItems:'flex-start',gap:8,minWidth:0}}><div className="wj-stage-location" aria-hidden={moving&&!popup}><img src={flags.flags[stop.country]} alt=""/><div><small>{countryName(stop.country)} · {game.journeyCountry?`${cursor+1}/${stops.length}地点`:`${chapter+1}/${game.route.length}か国`} · {JOURNEY_HEADINGS.find(([id])=>id===(game.journeyHeading||'auto'))?.[1]||'おまかせ'}</small><strong>{mapLanguage==='ja'&&journeyReading(stop.label)?<ruby>{stop.label}<rt>{journeyReading(stop.label)}</rt></ruby>:mapName(stop,mapLanguage)}</strong></div><span className="wj-stage-round">{Math.min(game.round+1,game.limit)}/{game.limit}</span></div><div className="wj-stage-scores">{scoreboard}</div></div>
   {goal&&<aside className="wj-goal-hud" aria-label="目的地" style={{position:'static',maxWidth:'100%',boxSizing:'border-box',flexWrap:'wrap',alignSelf:'flex-start'}}><img src={flags.flags[goal.country]} alt=""/><div><small>🏁 DESTINATION · {countryName(goal.country)}</small><strong>{goal.label}</strong></div><div className="wj-goal-distances" style={{minWidth:0,flex:'1 1 120px'}}>{game.teams.map(t=><span key={t.id} style={{'--runner':t.color,whiteSpace:'normal',overflowWrap:'anywhere',maxWidth:'100%'}}>{t.name} <b>{t.arrivalRank?`${t.arrivalRank}位 到着`:`${journeyDirection(game,t)<0?'↩ 戻り':''}あと${journeyRemaining(game,t)}マス`}</b></span>)}</div></aside>}
   {roomLabel&&<div className="wj-room-badge" role="status" style={{position:'static',transform:'none',maxWidth:'100%',overflowWrap:'anywhere',alignSelf:'flex-start'}}>{roomLabel}</div>}
  </div>
  <button className="wj-stage-settings" type="button" aria-label="ゲーム設定" aria-expanded={settingsOpen} disabled={moving||popup||game.phase!=='select'} onClick={()=>setSettingsOpen(v=>!v)}>⚙️ <span>設定</span></button>
  <div className="wj-stage-footer"><div className="wj-stage-turn" style={{'--turn-color':team.color}}><span className="wj-turn-dot"/><div><b>{team.name}{game.parallelJourney?' の旅':' のターン'}</b>{game.skipped?.length>0&&<small>☕ {game.skipped.join('・')} はお休み</small>}<small>{moving?(seaMoving?'✈️ 空の旅へ！':'移動中…'):game.phase==='select'?(canControl?(journeyDirection(game,team)<0?'目的地へ戻ろう！':'サイコロを振って出発！'):game.parallelJourney?'同期待ち…':'ほかのチームのターンです'):'クイズに挑戦！'}</small></div></div><div className="wj-stage-actions">{(game.phase==='select'||preparingNext)&&<><button type="button" className={'wj-travel-speed'+(speed==='fast'?' is-fast':'')} aria-label="高速移動モード" aria-pressed={speed==='fast'} disabled={speedLocked} title={onRequestRoll?'複数端末対戦では開始前に移動速度を設定します':speed==='fast'?'通常の移動速度に戻す':'高速移動に切り替える'} onClick={()=>onSpeedChange(speed==='fast'?'slow':'fast')}><span aria-hidden="true">{speed==='fast'?'⚡':'🐢'}</span><div><small>移動速度</small><strong>{speed==='fast'?'高速 5×':'通常 1×'}</strong></div></button>{game.travelEconomy&&<select aria-label="移動パス" value={travel} disabled={!canControl||moving||popup||settingsOpen} onChange={e=>setTravel(e.target.value)}>{Object.entries(TRAVEL_MODES).map(([id,o])=><option key={id} value={id} disabled={team.money<o.cost}>{o.icon} {o.label} · {o.cost} TPM</option>)}</select>}<button ref={buttonRef} className="wg-primary wj-roll" disabled={preparingNext||!canControl||moving||popup||settingsOpen||goalOpen} onClick={()=>roll()}><DicePreview/><span><small>{moving?'移動中':team.extraDice?'🚄 特急カード発動！':'タップして出発！'}</small><strong>{preparingNext?'サイコロを準備中…':requestPending?'送信・同期待ち…':!canControl?(game.parallelJourney?'同期待ち…':'観戦中'):'サイコロを振る'}</strong></span><b>{diceCount}個</b></button></>}{!preparingNext&&game.phase!=='select'&&game.dice!==null&&<strong className="wj-last-roll">🎲 {game.dice} → {mapName(journeyStop(game,team.position),mapLanguage)}</strong>}</div></div>
  {goalOpen&&goal&&<div className="wj-goal-overlay" role="dialog" aria-modal="true" aria-label="目的地ルーレット"><section className="wj-goal-roulette"><div className="wj-roulette-kicker">WORLD JOURNEY · DESTINATION</div><h2>{goalReady?'目的地 決定！':'次の冒険先は…？'}</h2><div className={'wj-roulette-window '+(goalReady?'revealed':'')}><div className="wj-roulette-glow"/><img src={flags.flags[rouletteStop.country]} alt=""/><div><small>{countryName(rouletteStop.country)}</small><strong>{mapName(rouletteStop,mapLanguage)}</strong></div></div><p>{goalReady?`出発地：${mapName(stops[game.startIndex||0],mapLanguage)}　🏁 ${(game.goalIndex-(game.startIndex||0)+stops.length)%stops.length}マス先`:game.journeyCountry?'国内をめぐるルーレット！':'世界をめぐるルーレット！'}</p><small>{game.journeyGoalRule==='pass'?'残りマス以上の出目で到着！目的地を通過する場合もゴールになります。':'ぴったりの出目で到着！通り過ぎたら次のターンで戻ります。'}</small><button className="wg-primary" disabled={!goalReady} onClick={()=>setGoalOpen(false)}>🚀 出発！</button></section></div>}
  {popup&&<div className="wj-dice-map-overlay" role="dialog" aria-modal="true" aria-label="サイコロ">
   {!rolling&&<div className="wj-dice-map-result wj-dice-landed-title" role="status"><small>{team.name} のターン</small><div><span>合計</span><b>{dice.reduce((sum,n)=>sum+n,0)}</b><span>マス！</span></div></div>}
   {dice.map((value,i)=><MapDice key={i} value={value} rolling={rolling} origin={throwOrigin} index={i} count={dice.length} spacing={throwOrigin.spacing}/>)}
  </div>}
 </section>;
}
