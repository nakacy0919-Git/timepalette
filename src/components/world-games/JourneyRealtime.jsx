import {useEffect,useState} from 'react';
import {ComposableMap,Geographies,Geography,Marker} from 'react-simple-maps';
import world from 'world-atlas/countries-110m.json';
import {journeyRemaining,journeyDiceCount} from '../../utils/journeyRace.js';
import {realtimeRank} from '../../utils/journeyRealtime.js';
import {TRAVEL_MODES} from '../../utils/worldGameStrategy.js';
import {playUiSound} from '../../utils/uiSound';
import './journeyRealtime.css';

const phases={select:'出発準備',question:'クイズ中',review:'解説中',rescue:'救済ミッション',rescueReview:'解説中',finished:'到着'};
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
export default function JourneyRealtime({game,session,onExit,onFullscreen,countryName,countryFlag,questionMedia,reviewMedia}){
 const id=session.room?.role==='guest'?session.room.team:null;
 const lane=game.lanes[id],team=game.teams[id],q=lane?.question;
 const [now,setNow]=useState(Date.now),[travel,setTravel]=useState('standard');
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),250);return()=>clearInterval(timer);},[]);
 useEffect(()=>{setTravel('standard');},[lane?.round]);
 const busy=session.busy||session.room?.status!=='ready';
 const action=(type,extra={})=>{if(!busy){playUiSound('tap');session.action(type,extra);}};
 useEffect(()=>{if(!busy&&game.phase!=='finished'&&lane&&['question','rescue'].includes(lane.phase)&&now>=lane.deadline)session.action('answer',{index:-1});},[now,busy,lane?.phase,lane?.deadline,game.phase]);
 const goal=game.journeyStops[game.goalIndex],rank=realtimeRank(game),done=game.phase==='finished',review=['review','rescueReview'].includes(lane?.phase);
 return <main className="wjrt-shell">
 <header className="wjrt-header"><div><small>TIMEPALETTE · LIVE RACE</small><h1>WORLD JOURNEY</h1><span>リアルタイム対戦 · {session.room?.code}</span></div><div className="wjrt-clock"><small>残り時間</small><b>{clock(game.endsAt-now)}</b></div><div className="wjrt-tools"><button onClick={onFullscreen}>⛶ 全画面</button><button onClick={onExit}>終了</button></div></header>
 {session.notice&&<p role="status">{session.notice}</p>}{session.room?.status==='error'&&<button onClick={onExit}>接続が切れました · 設定に戻る</button>}
 <div className="wjrt-layout">
 <section className="wjrt-map"><div className="wjrt-destination"><span>🏁 DESTINATION</span><strong>{goal&&countryFlag(goal.country)} {goal?.label}</strong><small>ぴったりの出目で到着！</small></div>
 <ComposableMap projection="geoEqualEarth" width={800} height={400} projectionConfig={{scale:145}}><Geographies geography={world}>{({geographies})=>geographies.map(geo=><Geography key={geo.rsmKey} geography={geo} fill="#B7D8D0" stroke="#F8FBFC" strokeWidth={.6}/>)}</Geographies>
 {goal?.coordinates&&<Marker coordinates={goal.coordinates}><circle r={9} fill="#F59E0B" stroke="white" strokeWidth={2}/><text y={-14} textAnchor="middle" fontSize={13} fontWeight="bold">🏁</text></Marker>}
 {game.teams.map(t=>{const stop=game.journeyStops[t.position];return stop?.coordinates&&<Marker key={t.id} coordinates={stop.coordinates}><g transform={'translate('+((t.id%4-1.5)*8)+','+(Math.floor(t.id/4)*8)+')'}><circle r={8} fill={t.color} stroke="white" strokeWidth={2}/><text fill="white" textAnchor="middle" y={3} fontSize={9} fontWeight="bold">{t.id+1}</text></g></Marker>;})}</ComposableMap>
 <div className="wjrt-rank">{rank.map((t,i)=><div key={t.id} className={t.id===id?'mine':''}><b style={{color:t.color}}>{i+1} · {t.name}</b><span>{game.journeyStops[t.position]?.label} · {t.arrivalRank?'到着':('あと '+journeyRemaining(game,t)+' マス')}</span><small>{t.money} TPM · {t.correctCount}/{t.attempts} 正解 · {phases[game.lanes[t.id].phase]}</small></div>)}</div></section>
 <section className="wjrt-card">
 {done?<><small>RACE COMPLETE</small><h2>🏆 ゲーム終了</h2><h3>{rank[0]?.name}</h3><p>到着順、未到着の場合は残り距離、得点、TPMの順で順位を決定します。</p><button className="wjrt-primary" onClick={onExit}>設定に戻る</button></>:id===null?<><small>HOST DASHBOARD</small><h2>🌍 全チームが同時に冒険中</h2><p>参加者の位置と進捗をリアルタイムで表示します。参加者は自分の端末から操作してください。</p></>:lane?.phase==='finished'?<><h2>🎉 {team.name} ゴール！</h2><p>{team.arrivalRank}位到着。全体の進捗を確認できます。</p></>:lane?.phase==='select'?<><small>YOUR JOURNEY</small><h2>{countryFlag(game.journeyStops[team.position].country)} {game.journeyStops[team.position].label}</h2><p>{team.name} · あと {journeyRemaining(game,team)} マス · {team.money} TPM</p>{team.extraDice>0&&<p className="wjrt-good">🚄 特急券発動！ 次のサイコロが1個増えます。</p>}{game.travelEconomy&&<select aria-label="移動パス" value={travel} onChange={e=>setTravel(e.target.value)}>{Object.entries(TRAVEL_MODES).map(([key,v])=><option key={key} value={key} disabled={team.money<v.cost}>{v.label} · {v.cost} TPM</option>)}</select>}<button disabled={busy} className="wjrt-primary" onClick={()=>action('roll',{travel})}>🎲 サイコロを振る（{journeyDiceCount({...game,turn:id})}個）</button></>:q&&<><small>{lane.dice?.length?'🎲 '+lane.dice.join(' + ')+' · ':''}{lane.phase==='rescue'||lane.phase==='rescueReview'?'RESCUE MISSION':'TIME CHALLENGE'}</small>{lane.event&&<div className="wjrt-event"><b>{lane.event.icon} {lane.event.label}</b><span>{lane.event.description}</span></div>}{!review?<><div className="wjrt-question-top"><b>{countryFlag(q.country)} {countryName(q.country)}</b><strong aria-label="残り解答時間">{clock(lane.deadline-now)}</strong></div><h2>{q.prompt}</h2>{questionMedia?.(q)}<div className="wjrt-options">{q.choices.map((c,i)=><button key={i} disabled={busy||now>=lane.deadline} onClick={()=>action('answer',{index:i})}>{'ABCD'[i]} · {c}</button>)}</div></>:<><h2>{lane.last.correct?'✅ 正解！':'💡 解説を確認しよう'}</h2><p className="wjrt-good">正解：{q.choices[q.correctIndex]}</p><p>{q.explanation}</p>{reviewMedia?.(q)}{lane.last.fast&&<p className="wjrt-good">🚄 スピード正解！ 特急券を獲得</p>}{lane.last.lucky&&<p className="wjrt-good">🍀 ラッキー！ +200 TPM</p>}{lane.last.rescue&&<p>{lane.last.correct?'トラブル解決！ +100 TPM':'100 TPM（残高を上限）で代替手段を手配。旅を再開できます。'}</p>}<button disabled={busy} className="wjrt-primary" onClick={()=>action('next')}>{lane.phase==='review'&&lane.event?'救済クイズへ →':'次の旅へ →'}</button></>}</>}
 {busy&&id!==null&&!done&&<small role="status">通信・同期待ち…</small>}
 </section></div></main>;
}
