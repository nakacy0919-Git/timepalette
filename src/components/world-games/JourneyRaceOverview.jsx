import {memo,useEffect,useId,useMemo,useState} from 'react';
import {geoNaturalEarth1,geoMercator,geoPath,geoGraticule10} from 'd3-geo';
import {feature} from 'topojson-client';
import atlas from 'world-atlas/countries-110m.json';
import regionalAtlas from 'world-atlas/countries-50m.json';
import {useNaturalEarth,NaturalEarthGeometry,NaturalEarthLabels,NaturalEarthDetails} from './JourneyNaturalEarth.jsx';
import flags from '../../data/exploreCountryFlags.json';
import {raceDisplayTeams} from '../../utils/independentJourney.js';
import {journeyRemaining} from '../../utils/journeyRace.js';
import {broadcastGroups,broadcastTrace,liveCamera} from '../../utils/journeyBroadcast.js';
import JourneyMascot from './JourneyMascot.jsx';
import {cityVideos} from '../../utils/journeyMapFeatures.js';
import {landmarks} from './JourneyAtlas.jsx';
import {getGeography197Photos} from '../../utils/geography197.js';
import useJourneyMusic from '../audio/useJourneyMusic.js';
import './journeyBroadcast.css';
const land=feature(atlas,atlas.objects.countries).features;
const regionalLand=feature(regionalAtlas,regionalAtlas.objects.countries).features;
const naturalLayers={terrain:true,water:true,labels:true};
const Terrain=memo(NaturalEarthGeometry);
const worldProjection=geoNaturalEarth1().fitExtent([[32,28],[968,602]],{type:'Sphere'});
const worldPath=geoPath(worldProjection);
const worldShapes=land.map(f=>worldPath(f));
const worldGrid=worldPath(geoGraticule10());
// The same sunlit greens as JourneyAtlas, retaining the lightweight memoized SVG map.
const liveLandColors=['#b8dc79','#a0d181','#c5e08c','#a9d6a0','#cbdc8d','#b7dca1'];
const statuses={select:'出発準備',moving:'移動中',question:'クイズ中',review:'解説中',finished:'旅終了'};
const Flag=({iso})=>flags.flags[iso]?<img className="wj-live-flag" src={flags.flags[iso]} alt=""/>:null;
const BaseMap=memo(function BaseMap({shapes,grid}){return <g className="wj-live-base"><path d={grid||''} fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth=".7"/>{shapes.map((d,i)=>d?<path key={i} d={d} fill={liveLandColors[i%liveLandColors.length]} stroke="#f8fff0" strokeWidth=".65" strokeLinejoin="round"/>:null)}</g>});
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function LiveMap({game,teams,regional=false,label,natural,onSelect,forceWorld=false}){
 const uid='live'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
 const w=regional?480:1000,h=regional?280:630;
 const area=liveCamera(teams.map(t=>game.journeyStops[t.position]),w,h),world=forceWorld||area.world;
 const {lon,lat,scale,span}=area;
 const projection=useMemo(()=>world?(regional?geoNaturalEarth1().fitExtent([[15,12],[w-15,h-12]],{type:'Sphere'}):worldProjection):geoMercator().rotate([-lon,0]).center([0,lat]).scale(scale).translate([w/2,h/2]).clipExtent([[0,0],[w,h]]),[world,regional,lon,lat,scale,w,h]);
 const path=useMemo(()=>geoPath(projection),[projection]);
 const shapes=useMemo(()=>world&&!regional?worldShapes:(world?land:regionalLand).map(f=>path(f)),[world,regional,path]);
 const viewport=useMemo(()=>world?null:{lon,south:projection.invert([w/2,h])?.[1]??-90,north:projection.invert([w/2,0])?.[1]??90,radius:Math.min(180,w/scale*90/Math.PI+4)},[world,lon,scale,projection,w,h]);
 const grid=useMemo(()=>world&&!regional?worldGrid:path(geoGraticule10()),[world,regional,path]);
 const view=world?'world':span<45&&!regional?'local':'region';
 const visible=pt=>pt&&pt.every(Number.isFinite)&&pt[0]>=0&&pt[0]<=w&&pt[1]>=0&&pt[1]<=h;
 const endpoints=[{stop:game.journeyStops[game.startIndex||0],text:'START',color:'#24617a'},{stop:game.journeyStops[game.goalIndex],text:'GOAL',color:'#9a5c0c'}];
 const grouped=new Map();
 for(const t of teams){const stop=game.journeyStops[t.position];if(!stop)continue;const key=stop.id;if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(t);}
 const cityLayer=useMemo(()=>{if(world)return {nodes:[],rails:[],heritage:[],occupied:[]};const stops=game.journeyStops,active=new Set(teams.map(t=>t.position)),occupied=[],nodes=[],rails=[],heritage=[];for(const t of teams){const pt=projection(stops[t.position]?.coordinates||[0,0]);if(visible(pt))occupied.push({x:pt[0]-45,y:pt[1]-55,w:90,h:85});}for(const e of endpoints){if(!e.stop?.coordinates)continue;const pt=projection(e.stop.coordinates);if(visible(pt))occupied.push({x:pt[0]-65,y:pt[1]-52,w:130,h:60});}const candidates=stops.map((stop,i)=>({stop,i,pt:projection(stop.coordinates)})).filter(x=>visible(x.pt)).sort((a,b)=>Number(active.has(b.i))-Number(active.has(a.i)));for(const {stop,i,pt:[x,y]} of candidates){if(nodes.length>=(regional?8:24))break;const width=Math.min(140,Math.max(58,Array.from(stop.label).length*12+28)),rect={x:x+8,y:y-11,w:width,h:22};if(rect.x+rect.w>w-5||rect.y<5||rect.y+rect.h>h-5||occupied.some(r=>overlap(r,rect)))continue;occupied.push(rect);nodes.push({stop,i,x,y,rect});}if(!regional){for(let i=0;i<stops.length-1;i++){const a=stops[i],b=stops[i+1],pa=projection(a.coordinates),pb=projection(b.coordinates);if(!visible(pa)||!visible(pb))continue;const d=path({type:'LineString',coordinates:[a.coordinates,b.coordinates]});if(d)rails.push(d);if(rails.length>=100)break;}for(const l of landmarks){const pt=projection(l[4]);if(!visible(pt))continue;const [x,y]=pt,rect={x:x-48,y:y-15,w:96,h:31};if(rect.x<5||rect.x+rect.w>w-5||rect.y<5||rect.y+rect.h>h-5||occupied.some(r=>overlap(r,rect)))continue;occupied.push(rect);heritage.push({l,x,y});if(heritage.length>=7)break;}}return {nodes,rails,heritage,occupied};},[game.journeyStops,game.startIndex,game.goalIndex,teams.map(t=>t.position).join(','),projection,world,regional,w,h]);
 return <svg className="wj-live-map" viewBox={'0 0 '+w+' '+h} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
 <defs><linearGradient id={uid+'sea'} x2="0" y2="1"><stop stopColor="#c5f7ff"/><stop offset=".46" stopColor="#6ed7f4"/><stop offset="1" stopColor="#268fc9"/></linearGradient><pattern id={uid+'waves'} width="70" height="45" patternUnits="userSpaceOnUse"><path d="M8 10q7-4 14 0t14 0M35 33q7-4 14 0" fill="none" stroke="#fff" opacity=".17" strokeWidth="1.5"/></pattern></defs><rect width={w} height={h} fill={'url(#'+uid+'sea)'}/><rect width={w} height={h} fill={'url(#'+uid+'waves)'}/><BaseMap shapes={shapes} grid={grid}/><Terrain data={natural} projection={projection} viewport={viewport} view={view} zoom={1} uid={uid} layers={naturalLayers}/>
 <NaturalEarthLabels data={natural} projection={projection} viewport={viewport} w={w} h={h} view={view} zoom={1} layers={naturalLayers} moving={teams.some(t=>t.raceStatus==='moving')} occupied={cityLayer.occupied} onSelect={onSelect}/>
 {cityLayer.rails.map((d,i)=><g key={'rail-'+i} opacity=".65"><path d={d} fill="none" stroke="#315d65" strokeWidth="4"/><path d={d} fill="none" stroke="#fff9dd" strokeWidth="2" strokeDasharray="3 3"/></g>)}
 {cityLayer.nodes.map(({stop,i,x,y,rect})=><g key={stop.id}><circle cx={x} cy={y} r="4" fill="#efb247" stroke="#fff" strokeWidth="1.5"/><rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} rx="6" fill="#fffdf0" stroke="#a4bf96"/><image href={flags.flags[stop.country]} x={rect.x+5} y={rect.y+5} width="17" height="12"/><text x={rect.x+26} y={rect.y+15} fontSize="11" fontWeight="800" fill="#315149">{stop.label}</text></g>)}
 {cityLayer.heritage.map(({l,x,y})=><g key={l[1]} transform={'translate('+x+' '+y+')'}><title>{l[1]} · {l[5]}</title><circle r="12" fill="#fff6cb" stroke="#c99a3e" strokeWidth="1.5"/><text textAnchor="middle" y="4" fontSize="13">🏛</text><text textAnchor="middle" y="24" fontSize="10" fontWeight="800" stroke="#fffde8" strokeWidth="3" paintOrder="stroke" fill="#735623">{l[1]}</text></g>)}
 {teams.map(t=>{const coords=broadcastTrace(game,t);return coords.length>1?<path key={'trace-'+t.id} d={path({type:'LineString',coordinates:coords})||''} fill="none" stroke={t.color} strokeWidth={regional?3:5} strokeLinecap="round" strokeOpacity=".85" strokeDasharray={t.raceStatus==='moving'?'5 4':undefined}/>:null;})}
 {endpoints.map(({stop,text,color})=>{if(!stop?.coordinates)return null;const pt=projection(stop.coordinates);if(!visible(pt))return null;return <g key={text} transform={'translate('+pt[0]+' '+pt[1]+')'}>{text==='GOAL'?<path d="M0-13L4-4 14-4 6 3 9 13 0 7-9 13-6 3-14-4-4-4Z" fill="#ffcd50" stroke="#fff7d6" strokeWidth="2"/>:<circle r="6" fill={color} stroke="#fff5d5" strokeWidth="2"/>}<text x="10" y="-12" fill={color} fontSize={regional?11:14} fontWeight="950" stroke="#fff8dc" strokeWidth="4" paintOrder="stroke">{text} {stop.label}</text></g>;})}
 {[...grouped.values()].map(group=>{const stop=game.journeyStops[group[0].position],pt=projection(stop.coordinates);if(!visible(pt))return null;return <g key={stop.id}>{group.map((t,i)=>{const x=pt[0]+(i-(group.length-1)/2)*29,y=pt[1]-12;return <g key={t.id} transform={'translate('+x+' '+y+')'}><title>{t.name} · {stop.label}</title><path d={'M0 10L'+(pt[0]-x)+' 12'} stroke={t.color} strokeWidth="2"/>{!world&&!regional&&<g transform="translate(0 9)"><rect x="-17" y="-5" width="34" height="14" rx="5" fill={t.color} stroke="#fff" strokeWidth="2"/><path d="M-10-5L-5-12H7L13-5Z" fill="#d9f6ff" stroke="#fff" strokeWidth="1.5"/><circle cx="-10" cy="9" r="4" fill="#263b49" stroke="#fff"/><circle cx="10" cy="9" r="4" fill="#263b49" stroke="#fff"/></g>}<circle cy={world||regional?0:-14} r="14" fill={t.color} stroke="#fff" strokeWidth="2.5"/><text textAnchor="middle" y={world||regional?5:-9} fontSize="14" fontWeight="950" fill="white">{t.id+1}</text></g>;})}{<text x={Math.max(62,Math.min(w-62,pt[0]))} y={Math.min(h-8,pt[1]+26)} textAnchor="middle" fontSize="12" fontWeight="850" fill="#264e48" stroke="#fffbea" strokeWidth="3" paintOrder="stroke">{stop.label}</text>}</g>;})}
 </svg>;
}
export default function JourneyRaceOverview({game,countryName,speed,onExit,roomLabel,notice}){
 const [now,setNow]=useState(Date.now),[expanded,setExpanded]=useState(null),[naturalSpot,setNaturalSpot]=useState(null),[forceWorld,setForceWorld]=useState(false);
 const natural=useNaturalEarth(true);
 const moving=game.race.some(l=>l.roll);
 useEffect(()=>{setNow(Date.now());if(!moving)return;const id=setInterval(()=>setNow(Date.now()),Math.max(180,speed==='fast'?200:350));return()=>clearInterval(id);},[moving,game,speed]);
 useEffect(()=>{if(expanded===null)return;const close=e=>{if(e.key==='Escape')setExpanded(null);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[expanded]);
 const teams=raceDisplayTeams(game,now,speed),start=game.journeyStops[game.startIndex||0],goal=game.journeyStops[game.goalIndex],bgm=useJourneyMusic();
 const groups=broadcastGroups(game,teams),detail=groups.find(g=>g.region===expanded),arrived=teams.filter(t=>t.arrivalRank).length;
 const teamLine=t=>{const stop=game.journeyStops[t.position],lane=game.race[t.id],actual=game.teams[t.id],remaining=journeyRemaining(game,actual),photo=getGeography197Photos(stop?.country).find(p=>p.deliveryUrl?.startsWith('/')),video=cityVideos[stop?.label];return <article key={t.id} className="wj-live-team wj-live-broadcast-card" style={{'--team-color':t.color}}><div className="wj-live-card-top"><div className="wj-live-preview">{photo?<img src={photo.deliveryUrl} alt={photo.captionJa||'国の参考写真'} loading="lazy" decoding="async"/>:<div className="wj-live-preview-fallback">🌍</div>}<span className="wj-live-photo-tag">● LIVE TRACKING</span>{photo&&<a className="wj-live-photo-credit" href={photo.sourceUrl} target="_blank" rel="noreferrer" title={photo.captionJa+' · '+photo.credit+' · '+photo.license}>参考写真 · {photo.credit} / {photo.license}</a>}</div><div className="wj-live-team-info"><div className="wj-live-team-title"><JourneyMascot id={t.mascot} hero/><span className="wj-live-number">{t.id+1}</span><strong>{t.name}</strong></div><div className="wj-live-location"><Flag iso={stop?.country}/><span>{countryName(stop?.country)} · <b>{stop?.label}</b></span></div><span className={'wj-live-status '+t.raceStatus}>{statuses[t.raceStatus]||'準備中'}</span>{video&&<a className="wj-live-video-link" href={'https://www.youtube.com/watch?v='+video[0]} target="_blank" rel="noreferrer">▶ 街の紹介動画</a>}</div></div><div className="wj-live-metrics"><span>{lane.round}/{lane.limit} 問</span><span>{t.arrivalRank?'🏁 '+t.arrivalRank+'位到着':t.raceStatus==='moving'?'移動中':'あと '+remaining+'マス'}</span><b>{t.money.toLocaleString()} TPM</b></div><div className="wj-live-progress"><i style={{width:Math.min(100,lane.round/Math.max(1,lane.limit)*100)+'%'}}/></div></article>;};
 return <section className="wj-board wj-live-board" aria-label="全チームの現在地">
 <header className="wj-live-head"><div className="wj-live-brand"><span>TIMEPALETTE / WORLD JOURNEY</span><h1>LIVE <em>EXPEDITION</em></h1></div><div className="wj-live-route"><span><Flag iso={start?.country}/>{start?.label||'出発地'}</span><b>→</b><span><Flag iso={goal?.country}/>{goal?.label||'目的地'}</span></div><div className="wj-live-head-actions"><span className="wj-live-live"><i/> LIVE</span><small>ROOM {roomLabel}</small><button type="button" onClick={bgm.toggle} aria-label="BGM切替" aria-pressed={bgm.enabled}>{bgm.enabled?'🔊':'🔇'}</button><button onClick={onExit}>終了</button></div></header>
 {notice&&<div role="status" className="wj-live-notice">{notice}</div>}
 <div className="wj-live-content"><main className="wj-live-world"><div className="wj-live-world-heading"><div><small>GLOBAL TRACKING</small><strong>🌐 冒険チームの現在地</strong></div><span>{teams.length} チーム · {arrived} 到着 <button type="button" aria-pressed={forceWorld} onClick={()=>setForceWorld(v=>!v)}>{forceWorld?'◎ 自動追跡へ':'🌐 世界全体'}</button></span></div><LiveMap forceWorld={forceWorld} natural={natural.data} onSelect={setNaturalSpot} game={game} teams={teams} label="全チームの自動追跡地図"/><div className="wj-live-world-footer"><span>● チーム現在地　 ┄ 進行ルート　{forceWorld?'世界表示':'AUTO ZOOM'}</span><span>Natural Earth · 河川・湖・地形</span></div></main>
 <aside className="wj-live-regions" aria-label="地域別ライブ中継"><div className="wj-live-region-heading"><small>REGIONAL BROADCAST</small><h2>◉ 地域別ライブ中継 <span>{groups.length}</span></h2></div>{groups.map(g=><section className="wj-live-region" key={g.region}><header><div><i/> {g.region}</div><button aria-label={g.region+'の地図を拡大'} onClick={()=>setExpanded(g.region)}>⛶ 拡大</button></header><LiveMap natural={natural.data} onSelect={setNaturalSpot} game={game} teams={g.teams} regional label={g.region+'の現在地'}/>{g.teams.map(teamLine)}</section>)}</aside></div>
 {detail&&<div className="wj-live-expanded" role="dialog" aria-modal="true" aria-label={detail.region+'のライブ中継'}><div className="wj-live-expanded-panel"><header><h2>LIVE · {detail.region}</h2><button onClick={()=>setExpanded(null)}>✕ 閉じる</button></header><LiveMap natural={natural.data} onSelect={setNaturalSpot} game={game} teams={detail.teams} regional label={detail.region+'の拡大地図'}/><div className="wj-live-expanded-teams">{detail.teams.map(teamLine)}</div></div></div>}
 <NaturalEarthDetails spot={naturalSpot} onClose={()=>setNaturalSpot(null)}/>
 </section>;
}
