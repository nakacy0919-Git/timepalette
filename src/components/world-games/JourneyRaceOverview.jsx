import {useEffect,useState} from 'react';
import JourneyAtlas from './JourneyAtlas.jsx';
import {raceDisplayTeams} from '../../utils/independentJourney.js';
import {journeyRemaining} from '../../utils/journeyRace.js';
import JourneyMascot,{mascotFor} from './JourneyMascot.jsx';
import useJourneyMusic from '../audio/useJourneyMusic.js';
export default function JourneyRaceOverview({game,countryName,countryFlag,speed,onExit,roomLabel}){
 const [now,setNow]=useState(Date.now);
 const moving=game.race.some(l=>l.roll);
 useEffect(()=>{if(!moving)return;const id=setInterval(()=>setNow(Date.now()),500);return()=>clearInterval(id);},[moving]);
 const teams=raceDisplayTeams(game,now,speed),start=game.journeyStops[game.startIndex||0],goal=game.journeyStops[game.goalIndex],bgm=useJourneyMusic();
 const statuses={select:'出発準備',moving:'移動中',question:'クイズ中',review:'解説中',finished:'旅終了'};
 return <section className="wj-board" aria-label="全チームの現在地">
  <JourneyAtlas overview game={{...game,teams}} cursor={game.startIndex||0} countryName={countryName} countryFlag={countryFlag} bgm={bgm}/>
  <aside style={{position:'absolute',top:12,left:12,zIndex:9,width:'min(390px,75%)',maxHeight:'80%',overflow:'auto',background:'rgba(255,255,255,.94)',borderRadius:14,padding:12,color:'#163959',boxShadow:'0 4px 18px #16395933'}}>
   <strong>🌍 WORLD JOURNEY · ライブ現在地</strong><p style={{margin:'6px 0'}}>📍 {start?.label} → 🏁 {goal?.label} · {roomLabel}</p>
   {teams.map(t=>{const stop=game.journeyStops[t.position],lane=game.race[t.id];return <div key={t.id} style={{borderLeft:'5px solid '+t.color,padding:'7px 9px',margin:'5px 0',background:'#eff6ff',borderRadius:8}}><strong className="wj-overview-team"><JourneyMascot id={mascotFor(t.mascot,t.id).id}/> {t.id+1}. {t.name}</strong><div>{countryFlag(stop.country)} {countryName(stop.country)} · {stop.label}</div><small>{statuses[t.raceStatus]||'準備中'} · {lane.round}/{lane.limit}問 · {t.arrivalRank?'🏁 '+t.arrivalRank+'位到着':'あと '+journeyRemaining(game,game.teams[t.id])+' マス'} · {t.money} TPM</small></div>;})}
   <button onClick={onExit}>← ゲーム終了</button>
  </aside>
 </section>;
}
