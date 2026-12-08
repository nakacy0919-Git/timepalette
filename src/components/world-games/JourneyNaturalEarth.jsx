import {useEffect,useMemo,useState} from 'react';
import {geoBounds,geoCentroid,geoPath} from 'd3-geo';
const root=import.meta.env.BASE_URL+'journey-natural-earth/';
const keys=['rivers','lakes','regions','peaks','points'];
let cached=null;
function prepare(data,key){return data.features.filter(f=>f.geometry).map((f,i)=>({f,key,id:key+'-'+i,bounds:geoBounds(f),center:geoCentroid(f)}));}
function load(){if(!cached)cached=Promise.all(keys.map(async key=>{const r=await fetch(root+key+'.json');if(!r.ok)throw Error(key);return [key,prepare(await r.json(),key)];})).then(Object.fromEntries).catch(e=>{cached=null;throw e;});return cached;}
export function useNaturalEarth(enabled){
 const [data,setData]=useState(null),[status,setStatus]=useState('idle'),[retry,setRetry]=useState(0);
 useEffect(()=>{if(!enabled||data)return;let active=true;setStatus('loading');load().then(d=>{if(active){setData(d);setStatus('ready');}}).catch(()=>{if(active)setStatus('error');});return()=>{active=false;};},[enabled,data,retry]);
 return {data,status,retry:()=>setRetry(v=>v+1)};
}
const translations={Amazonas:'アマゾン川',Amazon:'アマゾン川',Nile:'ナイル川','Blue Nile':'青ナイル川','White Nile':'白ナイル川',Yangtze:'長江',Huang:'黄河',Yellow:'黄河',Ganges:'ガンジス川',Brahmaputra:'ブラマプトラ川',Indus:'インダス川',Mekong:'メコン川',Danube:'ドナウ川',Rhine:'ライン川',Thames:'テムズ川',Seine:'セーヌ川',Volga:'ヴォルガ川',Mississippi:'ミシシッピ川',Missouri:'ミズーリ川',Congo:'コンゴ川',Niger:'ニジェール川',Zambezi:'ザンベジ川',Lena:'レナ川',Ob:'オビ川',Yukon:'ユーコン川',Amur:'アムール川',Murray:'マレー川',Euphrates:'ユーフラテス川',Tigris:'ティグリス川',Paraná:'パラナ川',Orinoco:'オリノコ川',Columbia:'コロンビア川',Colorado:'コロラド川',Ayeyarwady:'イラワジ川',Mackenzie:'マッケンジー川','St. Lawrence':'セントローレンス川'};
const nameOf=p=>translations[p.en]||p.name||p.en;
const regionStyles={'Range/mtn':['#957a58','#c1ad87'],Foothills:['#ad946e','#d2bd99'],Plateau:['#b9a17a','#e0c79c'],Desert:['#ebc47f','#f6dfae'],Tundra:['#b1c8c3','#dce7df'],Basin:['#62a77b','#b0d7a2'],Plain:['#a9cc88','#d9e9a9'],Wetlands:['#78bba3','#c7e3cd'],Delta:['#75bba4','#cae7cb'],Lowland:['#8ebc86','#dcebb0'],Gorge:['#b79a76','#d8c0a2'],Valley:['#92b67c','#d4e6ad']};
const kindJa={'Alkaline Lake':'塩湖・アルカリ性湖',Reservoir:'貯水池',depression:'低地・凹地',pass:'峠','Range/mtn':'山脈・山地',Foothills:'丘陵',Plateau:'高原',Desert:'砂漠',Tundra:'ツンドラ',Basin:'盆地',Plain:'平原',Wetlands:'湿地',Delta:'三角州',Lowland:'低地',Gorge:'峡谷',Valley:'谷',River:'河川',Lake:'湖',mountain:'山',volcano:'火山',waterfall:'滝'};
function lonOverlap(w,e,c,r){if(r>=180)return true;return (w<=e?[[w,e]]:[[w,180],[-180,e]]).some(([a,b])=>[-360,0,360].some(s=>a+s<=c+r&&b+s>=c-r));}
function near(item,viewport){if(!viewport)return true;const [[west,south],[east,north]]=item.bounds;return north>=viewport.south-2&&south<=viewport.north+2&&lonOverlap(west,east,viewport.lon,viewport.radius);}
function labelPoint(item,projection,w,h){const p=projection(item.center);const inside=q=>q&&q.every(Number.isFinite)&&q[0]>22&&q[0]<w-22&&q[1]>20&&q[1]<h-20;if(inside(p))return p;if(item.key==='rivers'){const g=item.f.geometry,lines=g.type==='LineString'?[g.coordinates]:g.coordinates;for(const line of lines){for(let i=Math.floor(line.length/2),n=0;n<line.length;n++,i=(i+1)%line.length){const q=projection(line[i]);if(inside(q))return q;}}}return null;}
export function NaturalEarthGeometry({data,projection,viewport,view='world',zoom=1,uid,layers}){
 const path=useMemo(()=>geoPath(projection),[projection]);
 if(!data)return null;const max=view==='world'?2:view==='region'?5:10;
 const render=(key,fn)=>data[key].filter(x=>x.f.properties.rank<=max+(zoom>1.5?2:0)&&near(x,viewport)).map(x=>{const d=path(x.f);return d?fn(x,d):null;});
 return <g className="wj-natural-geometry" pointerEvents="none"><defs>{Object.entries(regionStyles).map(([kind,[a,b]],i)=><linearGradient key={kind} id={uid+'terrain'+i} x1="0" y1="0" x2="1" y2="1"><stop stopColor={b}/><stop offset=".55" stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient>)}</defs>
 {layers.terrain&&render('regions',(x,d)=>{const p=x.f.properties,k=Object.keys(regionStyles).indexOf(p.kind);return <path key={x.id} d={d} fill={k>=0?'url(#'+uid+'terrain'+k+')':'#b2cba2'} opacity={p.kind==='Range/mtn'?.55:.48} stroke="none"/>;})}
 {layers.water&&render('rivers',(x,d)=><path key={x.id} d={d} fill="none" stroke="#398fc4" strokeWidth={x.f.properties.rank<=2?1.9:1.15} strokeLinecap="round" strokeLinejoin="round" opacity=".92"/>)}
 {layers.water&&render('lakes',(x,d)=><path key={x.id} d={d} fill="#78c6eb" stroke="#4398c5" strokeWidth=".7"/>)}
 </g>;
}
export function NaturalEarthLabels({data,projection,viewport,w,h,view='world',zoom=1,layers,occupied=[],moving=false,onSelect}){
 if(!data||moving||!layers.labels)return null;
 const max=view==='world'?2:view==='region'?4:8,chosen=[],rects=[...occupied],seen=new Set(),cap=view==='local'?25:18;
 const candidates=[...(layers.terrain?[...data.peaks,...data.regions,...data.points]:[]),...(layers.water?[...data.lakes,...data.rivers]:[])].filter(x=>x.f.properties.rank<=max+(zoom>1.5?1:0)&&near(x,viewport)&&nameOf(x.f.properties)).sort((a,b)=>a.f.properties.rank-b.f.properties.rank||(['peaks','points'].includes(a.key)?-1:0)-(['peaks','points'].includes(b.key)?-1:0));
 for(const item of candidates){const p=item.f.properties,name=nameOf(p);if(seen.has(name))continue;const pt=labelPoint(item,projection,w,h);if(!pt)continue;const [x,y]=pt,width=Math.min(180,Math.max(42,Array.from(name).length*10+20)),r={x:x-width/2,y:y-24,w:width,h:31};if(r.x<0||r.x+r.w>w||r.y<0||r.y+r.h>h||rects.some(b=>r.x<b.x+b.w+5&&r.x+r.w>b.x-5&&r.y<b.y+b.h+5&&r.y+r.h>b.y-5))continue;chosen.push({item,x,y,name});seen.add(name);rects.push(r);if(chosen.length>=cap)break;}
 return <g className="wj-natural-labels">{chosen.map(({item,x,y,name})=>{const p=item.f.properties,peak=item.key==='peaks',water=['rivers','lakes'].includes(item.key),point=item.key==='points',mountain=p.kind==='Range/mtn'||p.kind==='Foothills';const open=()=>onSelect?.({...p,name,kindLabel:kindJa[p.kind]||p.kind,coordinates:item.center});return <g key={item.id} transform={'translate('+x+' '+y+')'} role="button" tabIndex={0} aria-label={name+'の地理情報'} onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();open();}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}}} style={{cursor:'pointer'}}><title>{name} · {p.en}</title>{peak||mountain?<g transform="translate(0 -11)"><path d="M-11 5L0-13 12 5Z" fill="#8e795e" stroke="#fff6e6" strokeWidth="1.1"/><path d="M-5-5L0-13 5-5 2-7 0-4-2-7Z" fill="#fff"/></g>:point?<text y="-10" textAnchor="middle" fontSize="15">💧</text>:null}<text y={peak||mountain||point?8:0} textAnchor="middle" fontSize={view==='local'?12:10} fontWeight="750" fill={water?'#17628f':'#60523d'} stroke="#fffdf0" strokeWidth="2.7" paintOrder="stroke" strokeLinejoin="round">{name}</text></g>;})}</g>;
}
export function NaturalEarthDetails({spot,onClose}){
 if(!spot)return null;const coords=spot.coordinates;return <div className="wj-landmark-overlay" role="dialog" aria-modal="true" aria-label={spot.name+'の地理情報'} onClick={onClose}><section className="wj-landmark-panel" onClick={e=>e.stopPropagation()}><header><div><small>GEOGRAPHY DISCOVERY · {spot.kindLabel}</small><h2>{spot.name}</h2></div><button autoFocus aria-label="閉じる" onClick={onClose}>×</button></header><div className="wj-landmark-detail"><strong>{spot.en}</strong>{Number.isFinite(spot.elevation)&&<p>標高（Natural Earth収録値）：{spot.elevation.toLocaleString()} m</p>}{coords?.every(Number.isFinite)&&<p>代表位置：{Math.abs(coords[1]).toFixed(2)}°{coords[1]>=0?'N':'S'} / {Math.abs(coords[0]).toFixed(2)}°{coords[0]>=0?'E':'W'}</p>}<p>地理データ：Natural Earth 1:50m（地図用に一般化された位置・形状）</p><a href="https://www.naturalearthdata.com/downloads/50m-physical-vectors/" target="_blank" rel="noreferrer">地理データの出典</a><DiscoveryMedia key={spot.kind+":"+spot.en} spot={spot}/><button onClick={onClose}>地図に戻る →</button></div></section></div>;
}

// Discovery content is separate from map geometry and loaded only when a feature is opened.
let discoveryCache;
let discoveryIndexCache;
function loadDiscoveryIndex(){
 if(!discoveryIndexCache) discoveryIndexCache=fetch(import.meta.env.BASE_URL+'journey-discovery/feature-index.json').then(r=>{if(!r.ok)throw Error('index');return r.json();}).then(d=>{if(d.schemaVersion!==1||!Array.isArray(d.entries))throw Error('index schema');return new Map(d.entries.map(e=>[e.kind+':'+e.name,e]));}).catch(e=>{discoveryIndexCache=null;throw e;});
 return discoveryIndexCache;
}
function loadDiscovery(){
 if(!discoveryCache) discoveryCache=fetch(import.meta.env.BASE_URL+'journey-discovery/entries.json').then(r=>{if(!r.ok)throw Error('discovery');return r.json();}).then(d=>{if(d.schemaVersion!==1||!Array.isArray(d.entries))throw Error('schema');return d.entries;}).catch(e=>{discoveryCache=null;throw e;});
 return discoveryCache;
}
function DiscoveryVideo({video,english}){
 const [opened,setOpened]=useState(false);
 if(!/^[\w-]{11}$/.test(video.id))return null;
 const start=Number.isSafeInteger(video.startSeconds)&&video.startSeconds>0?video.startSeconds:0;
 const watch='https://www.youtube.com/watch?v='+video.id+(start?'&t='+start+'s':'');
 const canEmbed=video.reviewStatus==='approved'&&video.embeddingConfirmed===true;
 const embed='https://www.youtube-nocookie.com/embed/'+video.id+(start?'?start='+start:'');
 return <div className="wj-discovery-video-card">
  <p>{video.title}</p>
  {video.channel&&<small>{video.channel}</small>}
  {canEmbed&&(opened?<><iframe title={video.title} src={embed} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen style={{width:'100%',minHeight:200,aspectRatio:'16 / 9',border:0}}/><button type="button" onClick={()=>setOpened(false)}>{english?'Close player':'プレーヤーを閉じる'}</button></>:<button type="button" onClick={()=>setOpened(true)}>{english?'Load YouTube player':'YouTubeプレーヤーを表示'}</button>)}
  <a className="wj-discovery-video" href={watch} target="_blank" rel="noopener noreferrer">{english?'Watch on YouTube ↗':'YouTubeで視聴 ↗'}</a>
  {canEmbed&&<small>{english?'YouTube loads only when you open the player. Playback is controlled by YouTube.':'プレーヤーを開くとYouTubeに接続します。再生はYouTubeの仕様に従います。'}</small>}
 </div>;
}
function DiscoveryMedia({spot}){
 const [entries,setEntries]=useState(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0),[english,setEnglish]=useState(false),[featureIndex,setFeatureIndex]=useState(null);
 useEffect(()=>{let active=true;loadDiscoveryIndex().then(d=>{if(active)setFeatureIndex(d);}).catch(()=>{});return()=>{active=false;};},[]);
 useEffect(()=>{let active=true;loadDiscovery().then(d=>{if(active){setEntries(d);setFailed(false);}}).catch(()=>{if(active)setFailed(true);});return()=>{active=false;};},[retry]);
 const entry=entries?.find(x=>x.kind===spot.kind&&x.name===spot.en);
 const query=entry?.searchQuery?.trim()||featureIndex?.get(spot.kind+':'+spot.en)?.searchQuery||[spot.en||spot.name,spot.kind==='River'?'river':/Lake|Reservoir/.test(spot.kind)?'lake':spot.kind==='mountain'?'mountain':spot.kind==='waterfall'?'waterfall':''].filter(Boolean).join(' ');
 const coords=spot.coordinates;
 const hasCoords=Array.isArray(coords)&&coords.length===2&&coords.every(Number.isFinite);
 const search=encodeURIComponent(query+' travel vlog');
 const commons=encodeURIComponent(query);
 return <section className="wj-discovery-media" aria-label="世界の自然を探究">
 {failed?<p role="status">追加教材を読み込めませんでした。 <button type="button" onClick={()=>{setFailed(false);setRetry(x=>x+1);}}>再試行</button></p>:!entries?<p role="status">探究教材を読み込み中…</p>:!entry?<><div className="wj-discovery-heading"><h3>基本情報 / Map facts</h3><button type="button" aria-pressed={english} onClick={()=>setEnglish(v=>!v)}>{english?'日本語':'English'}</button></div><p lang={english?'en':'ja'}>{english?(spot.en||spot.name)+' — '+spot.kind:spot.name+' — '+spot.kindLabel}</p><p>{english?'The position and geographic category come from Natural Earth. Individual explanations and reviewed media are not yet available.':'位置・地形の分類はNatural Earthの収録データです。個別解説と確認済み写真・動画は準備中です。'}</p></>:<>
 <div className="wj-discovery-heading"><h3>自然を知る / Discover</h3><button type="button" aria-pressed={english} onClick={()=>setEnglish(v=>!v)}>{english?'日本語':'English'}</button></div>
 <p lang={english?'en':'ja'}>{english?entry.summaryEn:entry.summary}</p>
 {entry.reviewStatus==='draft'&&<small>{english?'Editorial draft — facts await review.':'解説は編集中の教材です。'}</small>}
 {entry.reviewStatus==='map_only'&&<small>{english?'Map-derived information only — identity and details await review.':'地図由来の基本情報のみ・詳細確認中です。'}</small>}
 {!entry.photos?.length&&<p>{english?'Reviewed photographs are not yet available.':'確認済みの写真は準備中です。'}</p>}
 {!entry.videos?.length&&<p>{english?'Reviewed videos are not yet available.':'確認済みの動画は準備中です。'}</p>}
 {(entry.pendingMedia?.photos?.length>0||entry.pendingMedia?.videos?.length>0)&&<small>{english?'Additional media candidates are under review.':'追加の写真・動画候補を確認中です。'}</small>}
 {!!entry.sources?.length&&<div>{entry.sources.map(s=><a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a>)}</div>}
 {!!entry.photos?.length&&<><h3>{english?'Photo Gallery':'写真で見る'}</h3><div className="wj-discovery-gallery">{entry.photos.map(p=>{const file=encodeURIComponent(p.file.replaceAll(' ','_'));const source=p.sourceUrl||'https://commons.wikimedia.org/wiki/File:'+file;const caption=english?(p.captionEn||p.caption):p.caption;return <figure key={p.file}><a href={source} target="_blank" rel="noopener noreferrer"><img src={'https://commons.wikimedia.org/wiki/Special:FilePath/'+file+'?width=800'} alt={caption} loading="lazy" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.hidden=true;}}/></a><figcaption lang={english&&p.captionEn?'en':'ja'}>{caption}<small>{p.author} · {p.changes?(english?'Resized only · ':'サイズ調整のみ · '):''}<a href={p.licenseUrl} target="_blank" rel="noopener noreferrer">{p.license}</a> · <a href={source} target="_blank" rel="noopener noreferrer">{english?'Source / photograph':'出典・写真を見る'}</a></small></figcaption></figure>;})}</div></>}
 {!!entry.videos?.length&&<><h3>{english?'Virtual Travel':'映像で旅する'}</h3>{entry.videos.map(v=><DiscoveryVideo key={v.id} video={v} english={english}/>)}</>}
 </>}
 <div className="wj-discovery-links"><a href={'https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search='+commons} target="_blank" rel="noopener noreferrer">{english?'Find photos on Wikimedia Commons ↗':'Wikimedia Commonsで写真を探す ↗'}</a><a href={'https://www.youtube.com/results?search_query='+search} target="_blank" rel="noopener noreferrer">{english?'Find travel videos on YouTube ↗':'YouTubeで現地Vlogを探す ↗'}</a></div>
 {hasCoords&&<div className="wj-discovery-links"><a href={'https://www.openstreetmap.org/?mlat='+encodeURIComponent(coords[1].toFixed(5))+'&mlon='+encodeURIComponent(coords[0].toFixed(5))+'#map=8/'+coords[1].toFixed(5)+'/'+coords[0].toFixed(5)} target="_blank" rel="noopener noreferrer">{english?'Explore the mapped location ↗':'地図上の代表位置を詳しく見る ↗'}</a></div>}
 <small lang={english?'en':'ja'}>{english?'External media follows each provider’s terms. Search results have not been reviewed. The mapped point is approximate.':'外部サイトの写真・動画は各サイトの利用条件に従ってください。検索結果は未審査です。地図上の位置は概略です。'}</small>
 </section>;
}
