import {useId,useMemo,useState} from 'react';
import {geoMercator,geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';
import {getGeography197Profile} from '../../utils/geography197.js';
import {fieldGuideStops,fieldGuideStopChapter,fieldGuideRegionBounds} from '../../utils/fieldGuideRoute.js';
import JourneyMascot from '../world-games/JourneyMascot.jsx';
import {MASCOTS,mascotFor} from '../../utils/journeyMascots.js';
import './fieldGuideMap.css';
import {useDomesticAtlas,useDomesticTerrain,DomesticRelief,DomesticCountryShape,DomesticCountryBorder,DomesticWater,DomesticGeographyLabels,DomesticMapScale} from '../world-games/JourneyDomesticAtlas.jsx';
import FieldGuidePhysicalPanel from './FieldGuidePhysicalPanel.jsx';

const W=720,H=330;
const shapes=feature(worldAtlas,worldAtlas.objects.countries).features;
const MASCOT_KEY='timepalette.fieldguide.mascot.v1';
function readMascot(){try{const id=localStorage.getItem(MASCOT_KEY);return id?mascotFor(id).id:'globie';}catch{return 'globie';}}

export default function AdventureFieldMap({countryCode,chapters,completed,active,onSelect,compact=false,expanded=false}){
 const [scope,setScope]=useState(compact?'country':'region');
 const [physical,setPhysical]=useState(compact);
 const [water,setWater]=useState(true);
 const [labels,setLabels]=useState(true);
 const [selectedFeature,setSelectedFeature]=useState(null);
 const [detailPage,setDetailPage]=useState('map');
 const uid=useId().replace(/:/g,'');
 const detailed=useDomesticAtlas(physical?countryCode:null);
 const terrain=useDomesticTerrain(physical?countryCode:null);
 const [mascot,setMascot]=useState(readMascot);
 const [language,setLanguage]=useState('ja');
 const stops=useMemo(()=>fieldGuideStops(countryCode,chapters),[countryCode,chapters]);
 const profile=getGeography197Profile(countryCode);
 const countryShape=shapes.find(s=>s.properties?.name===profile?.atlasName);
 const map=useMemo(()=>{
  if(!countryShape||!stops.length)return null;
  const projection=geoMercator();
  if(scope==='country')projection.fitExtent([[32,24],[W-32,H-24]],physical&&detailed?.country?detailed.country:countryShape);
  else{
   const [[west,south],[east,north]]=fieldGuideRegionBounds(stops);
   projection.fitExtent([[88,60],[W-88,H-60]],{type:'MultiPoint',coordinates:[[west,south],[east,north]]});
  }
  projection.clipExtent([[0,0],[W,H]]);
  const path=geoPath(projection);
  const outlines=shapes.map(s=>({name:s.properties?.name,d:path(s)})).filter(s=>s.d);
  const pins=stops.map(s=>({...s,xy:projection(s.coordinates)}));
  return {outlines,pins,projection};
 },[countryShape,stops,scope,physical,detailed]);
 if(!map)return null;
 const current=map.pins.find(s=>s.indices.includes(active))||map.pins.find(s=>s.indices.some(i=>!completed.includes(chapters[i].id)))||map.pins[map.pins.length-1];
 const setCharacter=id=>{setMascot(id);try{localStorage.setItem(MASCOT_KEY,id);}catch{/* optional preference */}};
 const select=s=>onSelect(fieldGuideStopChapter(s,chapters,completed,active));
 const allDone=s=>s.indices.every(i=>completed.includes(chapters[i].id));
 const stopName=s=>language==='en'?s.labelEn:s.label;
 return <section className="tp-fg-map" aria-label="国内冒険マップ">
  {(!compact||expanded)&&<header className="tp-fg-map-toolbar">
   <div><span>ADVENTURE MAP</span><h4>次の発見へ、旅に出よう</h4></div>
   <div className="tp-fg-map-controls">
    <div role="group" aria-label="地図の種類"><button type="button" aria-pressed={!physical} onClick={()=>setPhysical(false)}>冒険地図</button><button type="button" aria-pressed={physical} onClick={()=>{setPhysical(true);setScope('country');}}>自然地形</button></div>
    <div role="group" aria-label="表示範囲"><button type="button" aria-pressed={scope==='region'} onClick={()=>setScope('region')}>冒険エリア</button><button type="button" aria-pressed={scope==='country'} onClick={()=>setScope('country')}>全国</button></div>
    <button type="button" onClick={()=>setLanguage(v=>v==='ja'?'en':'ja')} aria-label="地名表示を切り替える">{language==='ja'?'EN':'日本語'}</button>
   </div>
  </header>}
  {compact&&expanded&&<div className="ga-map-pages" role="group" aria-label="地形資料の表示"><button aria-pressed={detailPage==='map'} onClick={()=>setDetailPage('map')}>地図</button><button aria-pressed={detailPage==='features'} onClick={()=>{setPhysical(true);setDetailPage('features');}}>自然地形</button><button aria-pressed={detailPage==='profile'} onClick={()=>{setPhysical(true);setDetailPage('profile');}}>標高断面</button></div>}
  {physical&&(!compact||expanded&&detailPage==='map')&&<div className="tp-fg-physical-toggles"><label><input type="checkbox" checked={water} onChange={e=>setWater(e.target.checked)}/> 河川・湖</label><label><input type="checkbox" checked={labels} onChange={e=>setLabels(e.target.checked)}/> 地形の名称</label></div>}
  {(!compact||!expanded||detailPage==='map')&&<div className="tp-fg-map-viewport">
   <svg viewBox={'0 0 '+W+' '+H} aria-label="実際の国の輪郭と学習地点を示す地図">
    <rect width={W} height={H} fill="#dcebf0"/>
    {map.outlines.map((s,i)=><path key={i} d={s.d} fill={s.name===profile.atlasName?'#d3e3c7':'#e8e9df'} stroke="#a6b9b3" strokeWidth=".8" vectorEffect="non-scaling-stroke"/>)}
    {physical&&detailed&&<><DomesticCountryShape data={detailed} projection={map.projection} uid={uid}/><DomesticRelief data={detailed} terrain={terrain} projection={map.projection} uid={uid}/><DomesticWater data={detailed} projection={map.projection} enabled={water}/><DomesticCountryBorder data={detailed} projection={map.projection}/></>}
    {map.pins.length>1&&<polyline points={map.pins.map(s=>s.xy.join(',')).join(' ')} fill="none" stroke="#356d7a" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round" />}
    {physical&&<DomesticGeographyLabels country={countryCode} projection={map.projection} w={W} h={H} occupied={map.pins.map(p=>({x:p.xy[0]-24,y:p.xy[1]-58,w:48,h:76}))} enabled={labels} water={water} national={scope==='country'} onSelect={setSelectedFeature} language={language}/>}
    {map.pins.map((s,i)=><g key={s.id} transform={'translate('+s.xy.join(' ')+')'} role="button" tabIndex={0} aria-label={stopName(s)+'・'+(allDone(s)?'学習済み':'学習地点')} onClick={()=>select(s)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(s);}}} className="tp-fg-map-pin">
      <circle r="18" fill="transparent"/><circle r="10" fill={allDone(s)?'#26755f':current.id===s.id?'#a96d2d':'#183d58'} stroke="white" strokeWidth="2"/>
      <text y="3.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="white">{allDone(s)?'✓':i+1}</text>
    </g>)}
    <g className="tp-fg-mascot-motion" style={{transform:'translate('+current.xy[0]+'px,'+(current.xy[1]-35)+'px)'}} aria-hidden="true" pointerEvents="none">
      <circle r="22" fill="#fff" stroke="#183d58" strokeWidth="1.5"/>
      <svg x="-19" y="-19" width="38" height="38" viewBox="0 0 100 100"><JourneyMascot id={mascot}/></svg>
    </g>
    {physical&&<DomesticMapScale projection={map.projection} w={W} h={H}/>}
    <g transform="translate(28 34)" aria-hidden="true"><path d="M0 -10L-5 5L0 2L5 5Z" fill="#365968"/><text y="16" textAnchor="middle" fontSize="10" fill="#365968">N</text></g>
   </svg>
  </div>}
  {!compact&&<div className="tp-fg-map-stops" aria-label="地図上の学習地点">{map.pins.map((s,i)=><button key={s.id} type="button" onClick={()=>select(s)} aria-current={current.id===s.id?'location':undefined}><span className="tp-fg-stop-number">{allDone(s)?'✓':i+1}</span><span><strong>{stopName(s)}</strong><small>{s.indices.filter(i=>completed.includes(chapters[i].id)).length}/{s.indices.length} 章</small></span></button>)}</div>}
  {(!compact||expanded&&detailPage==='map')&&<footer className="tp-fg-map-footer"><label>冒険キャラクター（{MASCOTS.length}種類） <select value={mascot} onChange={e=>setCharacter(e.target.value)}>{MASCOTS.map(m=><option key={m.id} value={m.id}>{m.label}</option>)}</select></label><span>現在の学習地点：{stopName(current)}</span></footer>}
  {physical&&(!compact||expanded&&detailPage!=='map')&&<FieldGuidePhysicalPanel key={countryCode} countryCode={countryCode} data={detailed} terrain={terrain} pins={map.pins} current={current} selectedFeature={selectedFeature} onSelectFeature={setSelectedFeature} language={language} view={compact?detailPage:'all'}/>}
  {(!compact||expanded&&detailPage==='map')&&<p className="tp-fg-map-source">地図：Natural Earth（{physical&&detailed?"1:10m 国土輪郭":"World Atlas 1:110m"}）。地点は概略位置、破線は学習順であり実際の道路・移動経路ではありません。<a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">地図出典</a>{stops.filter(s=>s.source).map(s=><a key={s.id} href={s.source} target="_blank" rel="noreferrer"> · {s.label}の位置資料</a>)}</p>}
 </section>;
}
