import {memo,useEffect,useId,useMemo,useState} from 'react';
import {geoNaturalEarth1,geoMercator,geoPath,geoGraticule10} from 'd3-geo';
import {feature} from 'topojson-client';
import atlas from 'world-atlas/countries-110m.json';
import regionalAtlas from 'world-atlas/countries-50m.json';
import {useNaturalEarth,NaturalEarthGeometry,NaturalEarthLabels,NaturalEarthDetails} from './JourneyNaturalEarth.jsx';
import flags from '../../data/exploreCountryFlags.json';
import {raceDisplayTeams} from '../../utils/independentJourney.js';
import {journeyRemaining} from '../../utils/journeyRace.js';
import {broadcastGroups,broadcastTrace,regionCenter} from '../../utils/journeyBroadcast.js';
import JourneyMascot from './JourneyMascot.jsx';
import useJourneyMusic from '../audio/useJourneyMusic.js';
import './journeyBroadcast.css';
const land=feature(atlas,atlas.objects.countries).features;
const regionalLand=feature(regionalAtlas,regionalAtlas.objects.countries).features;
const naturalLayers={terrain:true,water:true,labels:true};
const Terrain=memo(NaturalEarthGeometry);
const worldProjection=geoNaturalEarth1().fitExtent([[28,15],[972,480]],{type:'Sphere'});
const worldPath=geoPath(worldProjection);
const worldShapes=land.map(f=>worldPath(f));
const worldGrid=worldPath(geoGraticule10());
// The same sunlit greens as JourneyAtlas, retaining the lightweight memoized SVG map.
const liveLandColors=['#b8dc79','#a0d181','#c5e08c','#a9d6a0','#cbdc8d','#b7dca1'];
const statuses={select:'出発準備',moving:'移動中',question:'クイズ中',review:'解説中',finished:'旅終了'};
const Flag=({iso})=>flags.flags[iso]?<img className="wj-live-flag" src={flags.flags[iso]} alt=""/>:null;
const BaseMap=memo(function BaseMap({shapes,grid}){return <g className="wj-live-base"><path d={grid||''} fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth=".7"/>{shapes.map((d,i)=>d?<path key={i} d={d} fill={liveLandColors[i%liveLandColors.length]} stroke="#f8fff0" strokeWidth=".65" strokeLinejoin="round"/>:null)}</g>});
function LiveMap({game,teams,regional=false,label,natural,onSelect}){
 const uid='live'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const area=regionCenter(teams.map(t=>game.journeyStops[t.position])),w=regional?480:1000,h=regional?250:495;
 const lon=area.center[0],lat=area.center[1],span=area.span;
 const projection=useMemo(()=>regional?geoMercator().rotate([-lon,0]).center([0,lat]).scale(w/(span*Math.PI/180)).translate([w/2,h/2]).clipExtent([[0,0],[w,h]]):worldProjection,[regional,lon,lat,span,w,h]);
 const path=useMemo(()=>geoPath(projection),[projection]);
 const shapes=useMemo(()=>regional?regionalLand.map(f=>path(f)):worldShapes,[regional,path]);
 const viewport=useMemo(()=>regional?{lon,south:projection.invert([w/2,h])?.[1]??-90,north:projection.invert([w/2,0])?.[1]??90,radius:span/2+4}:null,[regional,lon,span,projection,w,h]);
 const grid=useMemo(()=>regional?path(geoGraticule10()):worldGrid,[regional,path]);
 const visible=pt=>pt&&pt.every(Number.isFinite)&&pt[0]>=0&&pt[0]<=w&&pt[1]>=0&&pt[1]<=h;
 const endpoints=[{stop:game.journeyStops[game.startIndex||0],text:'START',color:'#24617a'},{stop:game.journeyStops[game.goalIndex],text:'GOAL',color:'#9a5c0c'}];
 const grouped=new Map();
 for(const t of teams){const stop=game.journeyStops[t.position];if(!stop)continue;const key=stop.id;if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(t);}
 return <svg className="wj-live-map" viewBox={'0 0 '+w+' '+h} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
 <defs><linearGradient id={uid+'sea'} x2="0" y2="1"><stop stopColor="#c5f7ff"/><stop offset=".46" stopColor="#6ed7f4"/><stop offset="1" stopColor="#268fc9"/></linearGradient><pattern id={uid+'waves'} width="70" height="45" patternUnits="userSpaceOnUse"><path d="M8 10q7-4 14 0t14 0M35 33q7-4 14 0" fill="none" stroke="#fff" opacity=".17" strokeWidth="1.5"/></pattern></defs><rect width={w} height={h} fill={'url(#'+uid+'sea)'}/><rect width={w} height={h} fill={'url(#'+uid+'waves)'}/><BaseMap shapes={shapes} grid={grid}/><Terrain data={natural} projection={projection} viewport={viewport} view={regional?'region':'world'} zoom={1} uid={uid} layers={naturalLayers}/>
 <NaturalEarthLabels data={natural} projection={projection} viewport={viewport} w={w} h={h} view={regional?'region':'world'} zoom={1} layers={naturalLayers} moving={teams.some(t=>t.raceStatus==='moving')} occupied={teams.map(t=>projection(game.journeyStops[t.position]?.coordinates||[0,0])).filter(p=>p&&p.every(Number.isFinite)).map(([x,y])=>({x:x-38,y:y-35,w:76,h:60}))} onSelect={onSelect}/>
 {teams.map(t=>{const coords=broadcastTrace(game,t);return coords.length>1?<path key={'trace-'+t.id} d={path({type:'LineString',coordinates:coords})||''} fill="none" stroke={t.color} strokeWidth={regional?2.7:2} strokeLinecap="round" strokeOpacity=".85" strokeDasharray={t.raceStatus==='moving'?'5 4':undefined}/>:null;})}
 {endpoints.map(({stop,text,color})=>{if(!stop?.coordinates)return null;const pt=projection(stop.coordinates);if(!visible(pt))return null;return <g key={text} transform={'translate('+pt[0]+' '+pt[1]+')'}><circle r="5" fill={color} stroke="#fff5d5" strokeWidth="2"/><text x="9" y="-8" fill={color} fontSize={regional?10:12} fontWeight="800" stroke="#fff8dc" strokeWidth="3" paintOrder="stroke">{text}</text></g>;})}
 {[...grouped.values()].map(group=>{const stop=game.journeyStops[group[0].position],pt=projection(stop.coordinates);if(!visible(pt))return null;return <g key={stop.id}>{group.map((t,i)=>{const x=pt[0]+(i-(group.length-1)/2)*29,y=pt[1]-12;return <g key={t.id} transform={'translate('+x+' '+y+')'}><title>{t.name} · {stop.label}</title><path d={'M0 10L'+(pt[0]-x)+' 12'} stroke={t.color} strokeWidth="2"/><circle r="13" fill={t.color} stroke="#fff" strokeWidth="2"/><text textAnchor="middle" y="5" fontSize="14" fontWeight="950" fill="white" stroke="#16344e" strokeWidth=".6" paintOrder="stroke">{t.id+1}</text></g>;})}{regional&&<text x={Math.max(62,Math.min(w-62,pt[0]))} y={Math.min(h-8,pt[1]+18)} textAnchor="middle" fontSize="12" fontWeight="850" fill="#264e48" stroke="#fffbea" strokeWidth="3" paintOrder="stroke">{stop.label}</text>}</g>;})}
 </svg>;
}
export default function JourneyRaceOverview({game,countryName,speed,onExit,roomLabel,notice}){
 const [now,setNow]=useState(Date.now),[expanded,setExpanded]=useState(null),[naturalSpot,setNaturalSpot]=useState(null);
 const natural=useNaturalEarth(true);
 const moving=game.race.some(l=>l.roll);
 useEffect(()=>{setNow(Date.now());if(!moving)return;const id=setInterval(()=>setNow(Date.now()),Math.max(180,speed==='fast'?200:350));return()=>clearInterval(id);},[moving,game,speed]);
 useEffect(()=>{if(expanded===null)return;const close=e=>{if(e.key==='Escape')setExpanded(null);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[expanded]);
 const teams=raceDisplayTeams(game,now,speed),start=game.journeyStops[game.startIndex||0],goal=game.journeyStops[game.goalIndex],bgm=useJourneyMusic();
 const groups=broadcastGroups(game,teams),detail=groups.find(g=>g.region===expanded),arrived=teams.filter(t=>t.arrivalRank).length;
 const teamLine=t=>{const stop=game.journeyStops[t.position],lane=game.race[t.id],actual=game.teams[t.id],remaining=journeyRemaining(game,actual);return <div key={t.id} className="wj-live-team" style={{'--team-color':t.color}}><div className="wj-live-team-title"><span className="wj-live-number">{t.id+1}</span><JourneyMascot id={t.mascot}/><strong>{t.name}</strong><span className={'wj-live-status '+t.raceStatus}>{statuses[t.raceStatus]||'準備中'}</span></div><div className="wj-live-location"><Flag iso={stop?.country}/><span>{countryName(stop?.country)} · <b>{stop?.label}</b></span></div><div className="wj-live-metrics"><span>{lane.round}/{lane.limit} 問</span><span>{t.arrivalRank?'🏁 '+t.arrivalRank+'位到着':t.raceStatus==='moving'?'移動中':'あと '+remaining+'マス'}</span><b>{t.money.toLocaleString()} TPM</b></div><div className="wj-live-progress"><i style={{width:Math.min(100,lane.round/Math.max(1,lane.limit)*100)+'%'}}/></div></div>;};
 return <section className="wj-board wj-live-board" aria-label="全チームの現在地">
 <header className="wj-live-head"><div className="wj-live-brand"><span>TIMEPALETTE / WORLD JOURNEY</span><h1>LIVE <em>EXPEDITION</em></h1></div><div className="wj-live-route"><span><Flag iso={start?.country}/>{start?.label||'出発地'}</span><b>→</b><span><Flag iso={goal?.country}/>{goal?.label||'目的地'}</span></div><div className="wj-live-head-actions"><span className="wj-live-live"><i/> LIVE</span><small>ROOM {roomLabel}</small><button type="button" onClick={bgm.toggle} aria-label="BGM切替" aria-pressed={bgm.enabled}>{bgm.enabled?'🔊':'🔇'}</button><button onClick={onExit}>終了</button></div></header>
 {notice&&<div role="status" className="wj-live-notice">{notice}</div>}
 <div className="wj-live-content"><main className="wj-live-world"><div className="wj-live-world-heading"><div><small>GLOBAL TRACKING</small><strong>世界全体の現在地</strong></div><span>{teams.length} チーム · {arrived} 到着</span></div><LiveMap natural={natural.data} onSelect={setNaturalSpot} game={game} teams={teams} label="世界全体のライブ現在地"/><div className="wj-live-world-footer"><span>● チーム現在地　 ┄ 進行ルート</span><span>Natural Earth · 河川・湖・地形</span></div></main>
 <aside className="wj-live-regions" aria-label="地域別ライブ中継"><div className="wj-live-region-heading"><small>REGIONAL BROADCAST</small><h2>地域別ライブ中継 <span>{groups.length}</span></h2></div>{groups.map(g=><section className="wj-live-region" key={g.region}><header><div><i/> {g.region}</div><button aria-label={g.region+'の地図を拡大'} onClick={()=>setExpanded(g.region)}>⛶ 拡大</button></header><LiveMap natural={natural.data} onSelect={setNaturalSpot} game={game} teams={g.teams} regional label={g.region+'の現在地'}/>{g.teams.map(teamLine)}</section>)}</aside></div>
 {detail&&<div className="wj-live-expanded" role="dialog" aria-modal="true" aria-label={detail.region+'のライブ中継'}><div className="wj-live-expanded-panel"><header><h2>LIVE · {detail.region}</h2><button onClick={()=>setExpanded(null)}>✕ 閉じる</button></header><LiveMap natural={natural.data} onSelect={setNaturalSpot} game={game} teams={detail.teams} regional label={detail.region+'の拡大地図'}/><div className="wj-live-expanded-teams">{detail.teams.map(teamLine)}</div></div></div>}
 <NaturalEarthDetails spot={naturalSpot} onClose={()=>setNaturalSpot(null)}/>
 </section>;
}
