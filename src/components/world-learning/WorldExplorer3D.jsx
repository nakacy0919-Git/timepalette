import {useEffect,useMemo,useRef,useState} from 'react';
import {geoOrthographic,geoPath,geoDistance,geoGraticule10,geoCircle,geoContains} from 'd3-geo';
import {feature} from 'topojson-client';
import atlas from 'world-atlas/countries-110m.json';
import countries197 from '../../data/geography/countries197.json';
import {getOriginalQuizAtlasCountries} from '../../utils/worldLearningRegistry';
import {buildOriginalImageQuestions} from '../../utils/worldOriginalImageQuestions.js';
import {loadJapanPhotoQuestions,replaceJapanGameQuestions} from '../../utils/japanPhotoQuestionBank.js';
import {localizeQuestion} from '../../utils/worldGameLanguage.js';
import './worldExplorer3D.css';

const countries=Object.values(countries197);
const land=feature(atlas,atlas.objects.countries).features;
const layers=[['all','🌎','すべて','All'],['heritage','🏛️','世界遺産','Heritage'],['wildlife','🐾','動物','Wildlife'],['nature','⛰️','自然','Nature'],['cities','🏙️','都市','Cities'],['culture','🍲','文化・食事','Culture'],['time','☀️','時間・気候','Time & climate'],['life','🚲','暮らし','Daily life'],['issues','🌱','地球規模の課題','Global issues']];
const rows=[
['heritage','in',78.042,27.175,'🕌','タージ・マハル','Taj Mahal','白大理石で造られた霊廟。','A white marble mausoleum.'],
['heritage','eg',31.13,29.98,'🔺','ギザのピラミッド','Pyramids of Giza','古代エジプトの王のための巨大な石造建築。','Ancient Egyptian royal monuments.'],
['heritage','jp',134.69,34.84,'🏯','姫路城','Himeji Castle','白い外観で知られる日本の城郭建築。','A Japanese castle renowned for its white exterior.'],
['heritage','pe',-72.55,-13.16,'🏛️','マチュ・ピチュ','Machu Picchu','アンデス山脈にあるインカの遺跡。','An Inca site in the Andes.'],
['heritage','cn',116.57,40.43,'🧱','万里の長城','Great Wall','長い年月をかけて築かれた防衛施設群。','Historic defensive fortifications.'],
['heritage','kh',103.87,13.41,'🛕','アンコール','Angkor','クメール王朝の歴史を伝える遺跡群。','Temple ruins of the Khmer Empire.'],
['heritage','fr',2.35,48.86,'🗼','パリのセーヌ河岸','Paris, Banks of the Seine','セーヌ川沿いの歴史的な都市景観。','Historic urban landscape along the Seine.'],
['wildlife','cn',103.1,30.7,'🐼','ジャイアントパンダ','Giant panda','中国の山地に生息し、主に竹を食べる。','Lives in mountains of China and mainly eats bamboo.'],
['wildlife','au',133,-25,'🦘','カンガルー','Kangaroo','オーストラリアに多く見られる有袋類。','A marsupial found in Australia.'],
['wildlife','au',151,-29,'🐨','コアラ','Koala','ユーカリの葉を主に食べる有袋類。','A marsupial that mainly eats eucalyptus leaves.'],
['wildlife','ke',35.1,-1.4,'🦁','ライオン','Lion','サバンナなどに生息する大型のネコ科動物。','A large cat living in habitats such as savannas.'],
['wildlife','ca',-98,70,'🐻‍❄️','ホッキョクグマ','Polar bear','北極圏の海氷を利用して狩りをする。','Hunts on Arctic sea ice.'],
['wildlife','mg',46.6,-19.2,'🐒','キツネザル','Lemur','多様なキツネザルがマダガスカルに生息する。','Many lemur species live in Madagascar.'],
['wildlife','id',119.5,-8.6,'🦎','コモドドラゴン','Komodo dragon','インドネシアの島々に生息する大型のトカゲ。','A large lizard native to Indonesian islands.'],
['wildlife','tz',34.8,-2.3,'🦒','キリン','Giraffe','アフリカのサバンナなどに生息する。','Lives in habitats such as African savannas.'],
['wildlife','in',76.5,11.7,'🐘','アジアゾウ','Asian elephant','南アジアや東南アジアの森林などに生息する。','Lives in forests and other habitats in Asia.'],
['nature','np',86.925,27.988,'🏔️','エベレスト','Mount Everest','ヒマラヤ山脈に位置する世界最高峰。','The highest mountain above sea level.'],
['nature','br',-60,-3,'🌳','アマゾン熱帯雨林','Amazon rainforest','多様な生物が暮らす広大な熱帯雨林。','An immense rainforest with rich biodiversity.'],
['nature','is',-18,64.7,'🌋','火山と氷河','Volcanoes and glaciers','火山活動が活発で氷河も存在する。','An island with active volcanoes and glaciers.'],
['nature','au',147,-18.3,'🪸','グレートバリアリーフ','Great Barrier Reef','多様なサンゴや海洋生物が暮らす。','A vast coral reef ecosystem.'],
['nature','tz',37.35,-3.07,'⛰️','キリマンジャロ','Kilimanjaro','アフリカの最高峰。','The highest mountain in Africa.'],
['nature','bo',-67.6,-20.1,'🧂','ウユニ塩原','Salar de Uyuni','広大な塩の大地。','An immense salt flat.'],
['cities','jp',139.76,35.68,'🗼','東京','Tokyo','日本の政治・経済の中心都市の一つ。','A major political and economic center of Japan.'],
['cities','us',-74,40.71,'🗽','ニューヨーク','New York','国連本部がある都市。','Home to the United Nations headquarters.'],
['cities','sg',103.82,1.35,'🏙️','シンガポール','Singapore','国際貿易の重要な拠点。','A major hub for international trade.'],
['cities','ae',55.27,25.2,'🏙️','ドバイ','Dubai','高層建築で知られる都市。','A city known for its skyscrapers.'],
['culture','it',14.27,40.85,'🍕','ピッツァ','Pizza','ナポリはピッツァの伝統で知られる。','Naples is known for its pizza tradition.'],
['culture','mx',-99.13,19.43,'🌮','タコス','Tacos','トルティーヤに具を包む料理。','A dish made with tortillas and fillings.'],
['culture','np',85.32,27.7,'🍛','ダルバート','Dal bhat','豆のスープと米飯を中心とした食事。','A meal centered on lentil soup and rice.'],
['culture','kr',126.98,37.55,'🥬','キムチ','Kimchi','野菜などを発酵させる食文化。','A tradition of fermented vegetables.'],
['time','np',84,28.3,'🕒','ネパールの標準時','Nepal time','UTC+5:45。日本はUTC+9。','UTC+5:45; Japan is UTC+9.'],
['time','nz',174.8,-41.3,'🌦️','南半球の季節','Southern seasons','日本と季節がほぼ逆になる。','Seasons are generally opposite to Japan.'],
['time','no',18.96,69.65,'🌞','白夜','Midnight sun','北極圏では夏に太陽が沈まない時期がある。','In Arctic regions the sun can stay above the horizon in summer.'],
['life','vn',106.63,10.82,'🛵','バイクのある生活','Motorbikes','都市部ではバイクが身近な移動手段。','Motorbikes are a common form of urban transport.'],
['life','nl',4.9,52.37,'🚲','自転車のある生活','Cycling','自転車用の交通インフラが整備されている。','Cycling infrastructure supports daily travel.'],
['life','fi',24.94,60.17,'🏫','学校生活','School life','基礎教育で学校給食が無償で提供される。','Free school meals are provided in basic education.'],
['issues','bd',90.4,23.7,'💧','洪水と防災','Flood resilience','洪水への備えや減災を考えよう。','Explore flood preparedness and risk reduction.'],
['issues','ke',36.8,-1.3,'🌱','自然保護','Conservation','野生動物と人の暮らしを両立する方法を考えよう。','Consider coexistence of wildlife and communities.'],
['issues','mv',73.5,4.2,'🌊','海面上昇','Sea level rise','低い島々と気候変動の関係を考えよう。','Explore the relationship between low islands and climate change.'],
['issues','jp',142,38.3,'🛟','地震・津波防災','Disaster preparedness','地震や津波への備えを考えよう。','Explore earthquake and tsunami preparedness.']
];
const spots=rows.map(([type,code,lon,lat,icon,ja,en,desc,descEn],i)=>({id:'spot-'+i,type,code,coords:[lon,lat],icon,ja,en,desc,descEn}));
const rad=Math.PI/180;
const texture='https://upload.wikimedia.org/wikipedia/commons/archive/9/91/20170416020821%21Land_shallow_topo_2048.jpg';
function readProgress(){try{return JSON.parse(localStorage.getItem('tp-explorer-progress-v2')||'{}')||{}}catch{return {}}}
const initialBank=()=>buildOriginalImageQuestions(getOriginalQuizAtlasCountries());
const flag=code=>String.fromCodePoint(...code.toUpperCase().split('').map(c=>127397+c.charCodeAt(0)));
const gradeLabels=[['all','全学年','All levels'],['elementary','小学校','Elementary'],['middle','中学校','Middle'],['high','高校','High school']];

function EarthTexture({center,zoom,night,onReady}){
 const ref=useRef(null),engine=useRef(null),ready=useRef(onReady);ready.current=onReady;
 const params=useRef({center,zoom,night});params.current={center,zoom,night};
 useEffect(()=>{
  const canvas=ref.current;let gl,observer,frame=0,disposed=false,im;
  try{
   gl=canvas.getContext('webgl',{alpha:true,antialias:true});if(!gl)return;
   function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('shader');return s}
   const p=gl.createProgram();
   gl.attachShader(p,shader(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv; void main(){uv=pos;gl_Position=vec4(pos,0.,1.);}'));
   gl.attachShader(p,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 uv;uniform vec2 aspect;uniform float scale,lo,la,night;uniform vec3 sun;uniform sampler2D earth;void main(){vec2 q=uv*aspect/scale;float r=length(q);if(r>1.02){gl_FragColor=vec4(0.);return;}if(r>1.){gl_FragColor=vec4(.18,.65,1.,(1.02-r)*20.);return;}float z=sqrt(max(0.,1.-dot(q,q)));float sy=q.y*cos(la)+z*sin(la);float sz=z*cos(la)-q.y*sin(la);float lng=lo+atan(q.x,sz);float lt=asin(clamp(sy,-1.,1.));vec3 col=texture2D(earth,vec2(fract(lng/6.2831853+.5),.5-lt/3.14159265)).rgb;vec3 n=vec3(cos(lt)*sin(lng),sin(lt),cos(lt)*cos(lng));float light=night>.5?.18+.82*smoothstep(-.16,.18,dot(n,sun)):.65+.35*max(0.,dot(vec3(q,z),normalize(vec3(-.5,.7,1.))));col=mix(vec3(dot(col,vec3(.299,.587,.114))),col,1.28)*1.15;col=col*light+vec3(.06,.32,.62)*pow(1.-z,3.);gl_FragColor=vec4(col,1.);}'));
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link');gl.useProgram(p);
   const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'pos');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
   const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   const u=Object.fromEntries(['aspect','scale','lo','la','night','sun'].map(k=>[k,gl.getUniformLocation(p,k)]));
   const render=()=>{if(disposed)return;const d=Math.min(1.5,devicePixelRatio||1),w=Math.max(1,Math.round(canvas.clientWidth*d)),h=Math.max(1,Math.round(canvas.clientHeight*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);const m=Math.min(w,h),v=params.current;gl.uniform2f(u.aspect,w/m,h/m);gl.uniform1f(u.scale,.92*v.zoom);gl.uniform1f(u.lo,v.center[0]*rad);gl.uniform1f(u.la,v.center[1]*rad);gl.uniform1f(u.night,v.night?1:0);const now=new Date(),lng=(180-(now.getUTCHours()+now.getUTCMinutes()/60)*15)*rad,lat=23.44*Math.sin(2*Math.PI*(now.getTime()/86400000-79)/365.2422)*rad;gl.uniform3f(u.sun,Math.cos(lat)*Math.sin(lng),Math.sin(lat),Math.cos(lat)*Math.cos(lng));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
   im=new Image();im.crossOrigin='anonymous';im.onload=()=>{if(disposed)return;try{gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);if(gl.getError()!==gl.NO_ERROR)return;engine.current=render;render();ready.current(true);observer=new ResizeObserver(render);observer.observe(canvas)}catch{}};im.src=texture;
  }catch{}
  return()=>{disposed=true;cancelAnimationFrame(frame);observer?.disconnect();engine.current=null;if(im)im.onload=null;gl?.getExtension('WEBGL_lose_context')?.loseContext()};
 },[]);
 useEffect(()=>{engine.current?.()},[center,zoom,night]);
 return <canvas ref={ref} className="wex-earth-canvas" aria-hidden="true"/>;
}

export default function WorldExplorer3D({onBackHome}){
 const [reviewIds,setReviewIds]=useState([]);
 const [center,setCenter]=useState([109,19]),[zoom,setZoom]=useState(1),[size,setSize]=useState([900,650]),[layer,setLayer]=useState('all'),[lang,setLang]=useState('ja'),[grade,setGrade]=useState('all'),[search,setSearch]=useState(''),[country,setCountry]=useState('jp'),[spot,setSpot]=useState(null),[panel,setPanel]=useState(false),[night,setNight]=useState(false),[borders,setBorders]=useState(true),[auto,setAuto]=useState(false),[textured,setTextured]=useState(false),[progress,setProgress]=useState(readProgress),[questionIndex,setQuestionIndex]=useState(0),[answer,setAnswer]=useState(null),[mode,setMode]=useState('country'),[compare,setCompare]=useState('np'),[failed,setFailed]=useState({}),[japan,setJapan]=useState(null),[teacher,setTeacher]=useState(false),[limit,setLimit]=useState(10);
 const stage=useRef(null),pointers=useRef(new Map()),dragged=useRef(false);
 const en=lang==='en',tr=(j,e)=>en?e:j;
 useEffect(()=>{const el=stage.current;const update=()=>setSize([el.clientWidth,el.clientHeight]);const ob=new ResizeObserver(update);ob.observe(el);update();return()=>ob.disconnect()},[]);
 useEffect(()=>{let active=true;loadJapanPhotoQuestions().then(q=>{if(active)setJapan(q)}).catch(()=>{});return()=>{active=false}},[]);
 useEffect(()=>{if(!auto)return;const t=setInterval(()=>setCenter(c=>[(c[0]+.4)%360,c[1]]),50);return()=>clearInterval(t)},[auto]);
 const bank=useMemo(()=>{const base=initialBank();return japan?replaceJapanGameQuestions(base,japan):base},[japan]);
 const radius=Math.min(...size)*.46*zoom;
 const projection=useMemo(()=>geoOrthographic().translate([size[0]/2,size[1]/2]).scale(radius).rotate([-center[0],-center[1],0]).clipAngle(90),[size,radius,center]);
 const path=geoPath(projection);
 const selected=countries197[country]||countries197.jp;
 const pool=useMemo(()=>{const seen=new Set();return bank.filter(q=>{if(!q?.image?.url||failed[q.id]||seen.has(q.id)||(grade!=='all'&&q.gradeBand!==grade))return false;if(mode==='review'){if(!reviewIds.includes(q.id))return false}else if(q.country!==country)return false;seen.add(q.id);return true}).map(q=>localizeQuestion(q,lang)).filter(Boolean).slice(0,teacher?limit:undefined)},[bank,country,grade,lang,failed,mode,reviewIds,teacher,limit]);
 const q=pool[questionIndex%Math.max(1,pool.length)];
 const progressCountries=new Set(Object.values(progress).filter(x=>x.correct).map(x=>x.country));
 const visibleSpots=useMemo(()=>{const occupied=[];return spots.filter(s=>layer==='all'||s.type===layer).map(s=>({...s,pos:projection(s.coords),distance:geoDistance(center,s.coords)})).filter(s=>s.distance<1.39&&s.pos[0]>18&&s.pos[0]<size[0]-18&&s.pos[1]>24&&s.pos[1]<size[1]-24).sort((a,b)=>a.distance-b.distance).filter(s=>{if(occupied.some(p=>Math.hypot(p[0]-s.pos[0],p[1]-s.pos[1])< (zoom>1.6?31:45)))return false;occupied.push(s.pos);return true})},[projection,layer,center,size,zoom]);
 const choose=(code,s=null)=>{const c=countries197[code];if(!c)return;setCountry(code);setSpot(s);setPanel(true);setMode('country');setQuestionIndex(0);setAnswer(null);setAuto(false);setCenter(s?s.coords:c.center)};
 const changeZoom=v=>setZoom(z=>Math.max(.65,Math.min(3.8,z*v)));
 const pointerDown=e=>{if(e.button!==0&&e.pointerType==='mouse')return;e.currentTarget.setPointerCapture(e.pointerId);pointers.current.set(e.pointerId,[e.clientX,e.clientY]);dragged.current=false;setAuto(false)};
 const pointerMove=e=>{const p=pointers.current,old=p.get(e.pointerId);if(!old)return;const next=[e.clientX,e.clientY],dx=next[0]-old[0],dy=next[1]-old[1];if(Math.abs(dx)+Math.abs(dy)>1)dragged.current=true;if(p.size===2){const other=[...p].find(([id])=>id!==e.pointerId)[1],before=Math.hypot(old[0]-other[0],old[1]-other[1]),after=Math.hypot(next[0]-other[0],next[1]-other[1]);if(before>5)changeZoom(after/before)}else{setCenter(c=>[(c[0]-dx*90/radius+540)%360-180,Math.max(-85,Math.min(85,c[1]+dy*90/radius))])}p.set(e.pointerId,next)};
 const pointerEnd=e=>{pointers.current.delete(e.pointerId);if(!dragged.current&&e.type==='pointerup'&&pointers.current.size===0){const rect=stage.current.getBoundingClientRect(),point=[e.clientX-rect.left,e.clientY-rect.top];if(Math.hypot(point[0]-size[0]/2,point[1]-size[1]/2)<radius){const ll=projection.invert(point);if(ll){const hit=land.find(f=>geoContains(f,ll));const exact=hit&&countries.find(c=>c.atlasName===hit.properties?.name||c.nameEn===hit.properties?.name);if(exact){choose(exact.iso);return}const close=countries.map(c=>[geoDistance(ll,c.center),c]).sort((a,b)=>a[0]-b[0])[0];if(close&&close[0]<.15)choose(close[1].iso)}}}};
 const submit=i=>{if(!q||answer!==null)return;setAnswer(i);setProgress(old=>{const next={...old,[q.id]:{correct:i===q.correctIndex,country:q.country}};try{localStorage.setItem('tp-explorer-progress-v2',JSON.stringify(next))}catch{}return next})};
 const nextQuestion=()=>{setQuestionIndex(i=>i+1);setAnswer(null)};
 const day=()=>{const c=countries[Math.floor(Date.now()/86400000)%countries.length];choose(c.iso)};
 const filtered=countries.filter(c=>(c.nameJa+' '+c.nameEn+' '+c.iso).toLowerCase().includes(search.toLowerCase()));
 const sunLng=180-(new Date().getUTCHours()+new Date().getUTCMinutes()/60)*15;
 return <section className="wex-root">
  <header className="wex-top"><button onClick={onBackHome}>← TimePalette</button><div><small>TIMEPALETTE · DISCOVER THE WORLD</small><h1>World Explorer <em>3D</em></h1></div><div className="wex-actions"><button onClick={day}>{tr('今日の発見','Daily')}</button><button onClick={()=>{setMode('compare');setPanel(true)}}>{tr('比較','Compare')}</button><button onClick={()=>{setReviewIds(Object.keys(progress).filter(id=>progress[id]?.correct===false));setMode('review');setQuestionIndex(0);setAnswer(null);setPanel(true)}}>{tr('復習','Review')}</button><button onClick={()=>{setMode('passport');setPanel(true)}}>🌐 {progressCountries.size}/197</button><button onClick={()=>{setLang(l=>l==='ja'?'en':'ja');setAnswer(null);setQuestionIndex(0)}}>{en?'日本語':'EN'}</button></div></header>
  <div className="wex-layout"><nav className="wex-nav"><h2>{tr('地球を探索','Explore Earth')}</h2><div className="wex-layers">{layers.map(([id,icon,ja,english])=><button key={id} aria-pressed={layer===id} onClick={()=>setLayer(id)}><span>{icon}</span>{tr(ja,english)}</button>)}</div><h3>{tr('国・地域','Countries')}</h3><input value={search} placeholder={tr('国名を検索','Search countries')} onChange={e=>setSearch(e.target.value)}/><div className="wex-country-list">{filtered.map(c=><button key={c.iso} aria-pressed={country===c.iso} onClick={()=>choose(c.iso)}>{flag(c.iso)} {tr(c.nameJa,c.nameEn)} {progressCountries.has(c.iso)&&'✓'}</button>)}</div></nav>
   <div className="wex-stage" ref={stage}>
    <EarthTexture center={center} zoom={zoom} night={night} onReady={setTextured}/>
    <svg className="wex-map" viewBox={'0 0 '+size.join(' ')} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={e=>pointers.current.delete(e.pointerId)} onWheel={e=>changeZoom(e.deltaY<0?1.1:1/1.1)} role="img" aria-label={tr('回転できる地球儀','Rotatable globe')}>
     <defs><radialGradient id="wex-ocean" cx="34%" cy="29%" r="75%"><stop stopColor="#159ed0"/><stop offset=".55" stopColor="#087aa6"/><stop offset="1" stopColor="#06344e"/></radialGradient><radialGradient id="wex-land" cx="35%" cy="25%" r="80%"><stop stopColor="#9abe54"/><stop offset=".55" stopColor="#598e43"/><stop offset="1" stopColor="#a67a43"/></radialGradient><radialGradient id="wex-shade" cx="33%" cy="27%" r="80%"><stop stopColor="#ffffff" stopOpacity=".11"/><stop offset=".67" stopColor="#001b35" stopOpacity="0"/><stop offset="1" stopColor="#001021" stopOpacity=".7"/></radialGradient></defs>
     <circle cx={size[0]/2} cy={size[1]/2} r={radius} fill={textured?'transparent':'url(#wex-ocean)'} stroke="#69cfff" strokeWidth="1.5" className="wex-rim"/>
     {!textured&&land.map((f,i)=><path key={i} d={path(f)||''} fill="url(#wex-land)" stroke={borders?'#c1dfb3':'none'} strokeWidth=".45"/>)}
     {textured&&borders&&land.map((f,i)=><path key={i} d={path(f)||''} fill="none" stroke="#bde9d6" strokeOpacity=".44" strokeWidth=".6"/>)}
     {zoom>1.4&&borders&&<path d={path(geoGraticule10())} fill="none" stroke="#c0e6ff" strokeOpacity=".16" strokeWidth=".5"/>}
     {!textured&&<circle cx={size[0]/2} cy={size[1]/2} r={radius} fill="url(#wex-shade)"/>}
     {!textured&&night&&<path d={path(geoCircle().center([sunLng+180,0]).radius(90)())} fill="#000d2b" opacity=".57"/>}
     {borders&&countries.filter(c=>geoDistance(center,c.center)<1.35).map(c=>{const [x,y]=projection(c.center);return <g key={c.iso} pointerEvents="none" opacity={zoom>1.4?.85:.55}><circle cx={x} cy={y} r={country===c.iso?3.4:1.4} fill={progressCountries.has(c.iso)?'#ffd76b':'#def8fb'}/>{zoom>1.55&&<text x={x+5} y={y+3} fill="#fff" fontSize="8" paintOrder="stroke" stroke="#001c2b" strokeWidth="2">{tr(c.nameJa,c.nameEn)}</text>}</g>})}
    </svg>
    <div className="wex-markers">{visibleSpots.map(s=><button key={s.id} className={'wex-marker '+(spot?.id===s.id?'chosen':'')} style={{left:s.pos[0],top:s.pos[1]}} onClick={()=>choose(s.code,s)} title={tr(s.ja,s.en)}><span>{s.icon}</span><b>{tr(s.ja,s.en)}</b></button>)}</div>
    <div className="wex-stage-caption"><b>EARTH / LIVE ATLAS</b><span>{tr('ドラッグで回転・ピンチで拡大','Drag to rotate · pinch to zoom')}</span></div><div className="wex-controls"><button onClick={()=>changeZoom(1.22)} aria-label="Zoom in">＋</button><button onClick={()=>changeZoom(1/1.22)} aria-label="Zoom out">−</button><button aria-pressed={night} onClick={()=>setNight(v=>!v)}>◐</button><button aria-pressed={borders} onClick={()=>setBorders(v=>!v)}>▧</button><button aria-pressed={auto} onClick={()=>setAuto(v=>!v)}>⟳</button><button onClick={()=>{setZoom(1);setCenter([109,19]);setAuto(false)}}>⌂</button></div>
    <footer className="wex-credit">{textured?'Blue Marble · NASA GSFC / Reto Stöckli · ':''}Natural Earth · {tr('動物の位置は代表地点','Wildlife locations are representative')}</footer>
   </div>
   {panel&&<aside className="wex-detail"><button className="wex-close" onClick={()=>setPanel(false)}>×</button>
    {mode==='passport'?<><small>WORLD PASSPORT</small><h2>🌐 {progressCountries.size} / 197</h2><p>{tr('学習済みの国・地域','Countries learned')}</p><div className="wex-stamps">{countries.filter(c=>progressCountries.has(c.iso)).map(c=><button key={c.iso} onClick={()=>choose(c.iso)}>{flag(c.iso)} {tr(c.nameJa,c.nameEn)}</button>)}</div><p>{Object.keys(progress).length} {tr('回答済み','answered')}</p></>:mode==='compare'?<><h2>{tr('国を比較','Compare countries')}</h2><select value={compare} onChange={e=>setCompare(e.target.value)}>{countries.map(c=><option key={c.iso} value={c.iso}>{tr(c.nameJa,c.nameEn)}</option>)}</select>{[selected,countries197[compare]].filter(Boolean).map((c,i)=><div className="wex-card" key={i}><h3>{flag(c.iso)} {tr(c.nameJa,c.nameEn)}</h3><p>{c.continent} · {tr(c.capitalNameJa,c.cities.find(x=>x.id===c.capitalId)?.name||'—')}</p><p>{tr(c.landlocked?'内陸国':'海に面する国',c.landlocked?'Landlocked':'Coastal')}</p></div>)}</>:<><small>{mode==='review'?'REVIEW LAB':'COUNTRY EXPLORER'}</small><h2>{mode==='review'?tr('復習','Review'):flag(country)+' '+tr(selected.nameJa,selected.nameEn)}</h2>{mode!=='review'&&<><p>{selected.continent} · {tr(selected.capitalNameJa,selected.cities.find(c=>c.id===selected.capitalId)?.name||'—')}</p>{spot&&<div className="wex-spot"><span>{spot.icon}</span><h3>{tr(spot.ja,spot.en)}</h3><p>{tr(spot.desc,spot.descEn)}</p></div>}{!spot&&!en&&<p>{selected.factJa}</p>}</>}
     <div className="wex-card"><div className="wex-quiz-head"><b>{tr('写真付き学習','Photo learning')}</b><select value={grade} onChange={e=>{setGrade(e.target.value);setQuestionIndex(0);setAnswer(null)}}>{gradeLabels.map(([id,j,e])=><option key={id} value={id}>{tr(j,e)}</option>)}</select></div>{q?<div key={q.id}><p>{questionIndex%pool.length+1} / {pool.length}</p><figure><img src={q.image.url} alt={answer===null?tr('学習写真','Learning photo'):tr(q.image.altJa||'学習写真',q.image.altEn||'Learning photo')} onError={()=>{setFailed(f=>({...f,[q.id]:true}));setAnswer(null)}}/><figcaption>{q.image.author} · {q.image.license} {q.image.sourceUrl&&<a href={q.image.sourceUrl} target="_blank" rel="noreferrer">{tr('出典','Source')}</a>}</figcaption></figure><h3>{q.prompt}</h3>{q.choices.map((c,i)=><button className={'wex-choice '+(answer!==null&&i===q.correctIndex?'correct':answer===i?'wrong':'')} key={i} disabled={answer!==null} onClick={()=>submit(i)}>{String.fromCharCode(65+i)}. {c}</button>)}{answer!==null&&<><p role="status">{answer===q.correctIndex?tr('正解！','Correct!'):tr('解説を確認しよう','Review the answer')}</p><p>{q.explanation}</p><button onClick={nextQuestion}>{tr('次の問題','Next question')} →</button></>}</div>:<p>{tr('条件に合う写真付き問題がありません。国や学年を変更してください。','No matching photo questions. Change country or level.')}</p>}</div>
     <button onClick={()=>setTeacher(t=>!t)}>{tr('教員用学習設定','Teacher settings')}</button>{teacher&&<label>{tr('学習問題数（この端末）','Question limit (this device)')}<select value={limit} onChange={e=>{setLimit(Number(e.target.value));setQuestionIndex(0);setAnswer(null)}}>{[5,10,20,30].map(n=><option key={n}>{n}</option>)}</select></label>}
    </>}
   </aside>}
  </div>
 </section>
}
