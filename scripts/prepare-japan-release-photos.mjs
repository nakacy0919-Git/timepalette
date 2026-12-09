// Build-time acquisition only: never publish external/hotlinked or unlicensed images.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {JAPAN_PHOTO_QUESTIONS} from '../src/utils/japanPhotoQuestionBank.js';
import {JAPAN_REGIONAL_CATEGORY_TOPICS} from '../src/data/world-games/japanRegionalCategoryTopics.js';
import {PREFECTURE_PHOTO_FILES,resolvePrefecturePhotos,buildPrefectureQuestions,buildRegionalCategoryQuestions} from '../src/utils/japanPrefecturePhotoQuestions.js';
import {isQualityPhotoQuestion} from '../src/utils/worldGamePhotoQuality.js';
const target='src/data/world-games/japanReleasePhotoQuestions.json';
const seed=JSON.parse(await readFile(target,'utf8'));
const localByName=new Map(seed.map(q=>[decodeURIComponent(q.image.sourceUrl.split('/wiki/File:')[1]||'').replaceAll('_',' '),{...q.image,sha256:q.localPhotoPin.sha256}]));
const fileName=q=>decodeURIComponent(q.image.sourceUrl.split('/wiki/File:')[1]||'').replaceAll('_',' ');
const legacy=Object.fromEntries(JAPAN_PHOTO_QUESTIONS.map(q=>['legacy-'+q.id,fileName(q)]));
const refs={...PREFECTURE_PHOTO_FILES,...Object.fromEntries(JAPAN_REGIONAL_CATEGORY_TOPICS.map(t=>['regional-'+t.slug,t.file])),...legacy};
const normalized=s=>s.replaceAll('_',' ');
const canonicalByFile=new Map();
for(const name of Object.values(refs))canonicalByFile.set(normalized(name),name);
const remote=Object.fromEntries([...canonicalByFile].filter(([name])=>!localByName.has(name)));
const headers={'User-Agent':'TimePaletteEducationalPhotoBuild/1.0 (https://github.com/nakacy0919-Git/timepalette)'};
const fetcher=(url,opts)=>fetch(url,{...opts,headers:{...headers,...opts?.headers}});
const meta=await resolvePrefecturePhotos(fetcher,remote).catch(()=>new Map());
await mkdir('public/geography/japan-photo-quizzes',{recursive:true});
const pins=new Map(localByName);
const queue=[...meta];
async function acquire([name,photo]){
 try{
  if(!/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//.test(photo.url)&&!/^https:\/\/thumb\.wikimedia\.org\/wikipedia\/commons\/thumb\//.test(photo.url))return;
  const r=await fetcher(photo.url,{signal:AbortSignal.timeout(12000),redirect:'error'});
  if(!r.ok)return;
  const type=r.headers.get('content-type')?.split(';')[0];
  const b=Buffer.from(await r.arrayBuffer());
  if(b.length<1000||b.length>5000000)return;
  const ext=type==='image/jpeg'&&b[0]===255&&b[1]===216?'jpg':type==='image/png'&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'png':type==='image/webp'&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'?'webp':null;
  if(!ext)return;
  const sha256=createHash('sha256').update(b).digest('hex');
  const url='/geography/japan-photo-quizzes/'+sha256+'.'+ext;
  await writeFile('public'+url,b);
  pins.set(name,{...photo,url,localAsset:true,sha256,photoReview:'Pinned source and license metadata; visual review pending'});
 }catch(e){console.warn('Japan photo unavailable:',name,e.message);}
}
for(let i=0;i<queue.length;i+=6)await Promise.all(queue.slice(i,i+6).map(acquire));
const photos=new Map(Object.entries(refs).flatMap(([id,n])=>pins.has(normalized(n))?[[id,pins.get(normalized(n))]]:[]));
const candidates=[...JAPAN_PHOTO_QUESTIONS.flatMap(q=>{const p=photos.get('legacy-'+q.id);return p?[{...q,image:{...q.image,...p,altJa:q.image.altJa,altEn:q.image.altEn}}]:[];}),...buildPrefectureQuestions(photos),...buildRegionalCategoryQuestions(photos)];
const available=candidates.map(q=>{const {sha256,...image}=q.image;return {...q,sourceUrl:image.sourceUrl,localPhotoPin:{deliveryUrl:image.url,sha256},image};}).filter(isQualityPhotoQuestion);
for(const q of available){const b=await readFile('public'+q.image.url);if(createHash('sha256').update(b).digest('hex')!==q.localPhotoPin.sha256)throw Error('Japan pin mismatch '+q.id);}
await writeFile(target,JSON.stringify(available,null,2)+'\n');
console.log('JAPAN_RELEASE_PHOTOS '+JSON.stringify({eligibleQuestions:available.length,gradeCounts:available.reduce((m,q)=>(m[q.gradeBand]=(m[q.gradeBand]||0)+1,m),{}),prefectures:new Set(available.map(q=>q.prefectureCode).filter(Boolean)).size,pinnedFiles:new Set(available.map(q=>q.image.url)).size,candidates:228}));
if(!available.length)throw Error('No eligible pinned Japan quiz questions');
