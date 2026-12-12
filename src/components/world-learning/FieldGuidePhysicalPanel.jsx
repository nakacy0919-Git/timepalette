import {useMemo,useState} from 'react';
import {elevationAt,terrainProfile,altitudeText,TERRAIN_COLORS,TERRAIN_CREDIT,TERRAIN_ATTRIBUTION} from '../../utils/domesticTerrain.js';
import {domesticFeatures} from '../../utils/domesticAtlas.js';
import './fieldGuidePhysical.css';

export function fieldProfileSegments(samples){
 const segments=[];let segment=[];
 for(const p of samples){if(Number.isFinite(p.elevation)){segment.push(p);}else if(segment.length){segments.push(segment);segment=[];}}
 if(segment.length)segments.push(segment);
 return segments;
}
export default function FieldGuidePhysicalPanel({countryCode,terrain,data,pins,current,selectedFeature,onSelectFeature,language='ja',view='all'}){
 const [destination,setDestination]=useState('');
 const [origin,setOrigin]=useState('');
 const en=language==='en';
 const features=useMemo(()=>domesticFeatures(countryCode),[countryCode]);
 const locations=useMemo(()=>[...pins.map(p=>({id:p.id,label:p.label,labelEn:p.labelEn,coordinates:p.coordinates})),...features.filter(f=>['peak','plain','water','salt'].includes(f.kind)).map(f=>({id:f.id,label:f.name,labelEn:f.en,coordinates:f.coordinates}))],[pins,features]);
 const from=locations.find(p=>p.id===origin)||locations.find(p=>p.id===current?.id)||locations[0];
 const to=locations.find(p=>p.id===destination&&p.id!==from?.id)||locations.find(p=>p.id!==from?.id);
 const samples=useMemo(()=>terrainProfile(terrain,from?.coordinates,to?.coordinates),[terrain,from,to]);
 const segments=fieldProfileSegments(samples);
 const valid=samples.filter(p=>Number.isFinite(p.elevation));
 const distance=samples.at(-1)?.distance||0,high=valid.length?Math.max(...valid.map(p=>p.elevation)):null,low=valid.length?Math.min(...valid.map(p=>p.elevation)):null;
 const max=Math.max(1000,Math.ceil((high||0)/1000)*1000);
 const W=560,H=190,X=d=>48+d/Math.max(distance,1)*(W-64),Y=z=>H-32-z/max*(H-50);
 const name=p=>en?p?.labelEn:p?.label;
 const altitude=elevationAt(terrain,current?.coordinates);
 const groups=[['peak','山・火山','Peaks'],['range','山脈・丘陵','Ranges'],['plain','平野・高原','Plains & plateaus'],['water','湖','Lakes'],['river','河川','Rivers'],['salt','塩原','Salt flats'],['sea','海・海峡','Seas']];
 return <section className="tp-fg-physical" aria-label="自然地理の学習">
  <header><div><span>PHYSICAL GEOGRAPHY</span><h4>{en?'Read the landscape':'地形から世界を読み解く'}</h4></div><div className="tp-fg-altitude"><small>{en?'Current study point':'現在の学習地点'} · {name(current)}</small><strong>{altitudeText(altitude)}</strong><small>{en?'Approximate DEM elevation':'DEMによる概算地表標高'}</small></div></header>
  <div className="tp-fg-physical-key">{TERRAIN_COLORS.map(([z,c])=><span key={z}><i style={{background:'rgb('+c.join(',')+')'}}/>{z.toLocaleString()} m</span>)}</div>
  <p className="tp-fg-physical-note">{terrain?(en?'Color shows approximate elevation; shading shows relief.':'色は概算標高、陰影は地形の起伏を示します。'):(en?'Elevation data is not available. No estimates are substituted.':'標高データを読み込めていません。推測値では代用しません。')}{!data?.water?.rivers||!data?.water?.lakes?(en?' Some waterway geometry is unavailable.':' 一部の河川・湖の形状データは未取得です。'):''}</p>
  <div className="tp-fg-physical-grid" style={view!=='all'?{gridTemplateColumns:'1fr'}:undefined}>
   {view!=='profile'&&<article><h5>{en?'Explore landforms':'山・河川・湖を調べる'}</h5><p>{en?'Choose a feature here or on the map.':'地図または一覧から自然地形を選んでみよう。'}</p>
    {view==='features'?<label className="ga-feature-select">地形を選ぶ<select value={selectedFeature?.id||''} onChange={e=>onSelectFeature(features.find(f=>f.id===e.target.value)||null)}><option value="">地形を選択</option>{features.map(f=><option key={f.id} value={f.id}>{en?f.en:f.name}</option>)}</select></label>:<div className="tp-fg-feature-list">{groups.map(([kind,ja,english])=>{const items=features.filter(f=>f.kind===kind);return items.length?<details key={kind}><summary>{en?english:ja}（{items.length}）</summary><div>{items.map(f=><button type="button" key={f.id} aria-pressed={selectedFeature?.id===f.id} onClick={()=>onSelectFeature(f)}>{en?f.en:f.name}</button>)}</div></details>:null;})}</div>}
    {selectedFeature&&<div className="tp-fg-feature-detail" role="status"><strong>{selectedFeature.name} / {selectedFeature.en}</strong>{selectedFeature.elevation!==null&&<b>{selectedFeature.elevation.toLocaleString()} m <small>資料記載の標高</small></b>}<p>{selectedFeature.detail}</p><a href={selectedFeature.sourceUrl} target="_blank" rel="noreferrer">{selectedFeature.sourceLabel} ↗</a></div>}
   </article>}
   {view!=='features'&&<article><h5>{en?'Compare elevation profiles':'地形断面を比べよう'}</h5><div className="tp-fg-profile-select"><label>{en?'From':'出発地点'}<select value={from?.id||''} onChange={e=>setOrigin(e.target.value)}>{locations.map(p=><option key={p.id} value={p.id}>{name(p)}</option>)}</select></label><label>{en?'To':'比較地点'}<select value={to?.id||''} onChange={e=>setDestination(e.target.value)}>{locations.filter(p=>p.id!==from?.id).map(p=><option key={p.id} value={p.id}>{name(p)}</option>)}</select></label></div>
    {distance>0&&segments.some(s=>s.length>1)?<><svg className="tp-fg-profile" viewBox={'0 0 '+W+' '+H} role="img" aria-label="直線に沿った概算地表標高の断面図">{[0,.25,.5,.75,1].map(t=><g key={t}><line x1="48" x2={W-16} y1={Y(max*t)} y2={Y(max*t)} stroke="#cbd8d5" strokeDasharray="4 4"/><text x="42" y={Y(max*t)+4} textAnchor="end" fontSize="11" fill="#42615d">{Math.round(max*t)}</text></g>)}<text x="48" y="13" fontSize="11" fill="#42615d">m</text>{segments.map((s,i)=>{const line=s.map((p,j)=>(j?'L':'M')+X(p.distance)+' '+Y(p.elevation)).join(' ');return <g key={i}><path d={line+' L'+X(s.at(-1).distance)+' '+Y(0)+' L'+X(s[0].distance)+' '+Y(0)+' Z'} fill="#b8d3ae"/><path d={line} fill="none" stroke="#426d52" strokeWidth="2" strokeLinejoin="round"/></g>;})}<text x="48" y={H-8} fontSize="11" fill="#42615d">0 km</text><text x={W-16} y={H-8} textAnchor="end" fontSize="11" fill="#42615d">約 {Math.round(distance)} km</text></svg><p className="tp-fg-physical-note">{en?'Sampled elevation range':'断面内の標高'}：{altitudeText(low)} 〜 {altitudeText(high)}</p></>:<p role="status" className="tp-fg-physical-note">{en?'Profile unavailable for this segment.':'この区間の標高断面を表示できません。'}</p>}
    <p className="tp-fg-physical-note">{en?'Approximate ground elevation along a straight map line, not a road. Missing and negative elevations are omitted; vertical scale is exaggerated.':'地図上の直線に沿う概算標高。道路・鉄道の経路ではありません。欠測・負標高は省略し、縦方向の縮尺を強調しています。'}</p>
    <div className="tp-fg-terrain-inquiry"><strong>{en?'Think & Connect':'考えてみよう'}</strong><p>{en?'Where does the land rise steeply? How might terrain affect transport, farming and settlement?':'どこで標高が大きく変わるだろう？ 地形は交通、農業、集落の位置にどう関係するだろう？'}</p></div>
   </article>}
  </div>
  <footer><a href={TERRAIN_ATTRIBUTION} target="_blank" rel="noreferrer">{TERRAIN_CREDIT} ↗</a> · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth ↗</a></footer>
 </section>;
}
