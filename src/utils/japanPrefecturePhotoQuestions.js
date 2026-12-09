import {JAPAN_PREFECTURE_TOPICS} from '../data/world-games/japanPrefectureTopics.js';

// Only use the exact free lead image of the named article, then verify its
// file record independently against Wikimedia Commons. Never use a generic
// prefecture photo or search-result thumbnail as a substitute.
const WIKI='https://en.wikipedia.org/w/api.php';
const COMMONS='https://commons.wikimedia.org/w/api.php';
const chunks=(values,size=10)=>Array.from({length:Math.ceil(values.length/size)},(_,i)=>values.slice(i*size,(i+1)*size));
const key=s=>String(s||'').normalize('NFC').replaceAll('_',' ').trim();
const cleanHtml=s=>{
 if(!s)return '';
 if(typeof DOMParser!=='undefined')return new DOMParser().parseFromString(String(s),'text/html').body.textContent.trim();
 return String(s).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
};
async function request(endpoint,params,fetcher){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),10000);
 try{
  const url=endpoint+'?'+new URLSearchParams({action:'query',format:'json',formatversion:'2',origin:'*',...params});
  const response=await fetcher(url,{signal:controller.signal});
  if(!response.ok)return null;
  const result=await response.json();
  return result?.query||null;
 }catch{return null;}finally{clearTimeout(timer);}
}
function mappedTitle(title,query){
 let t=key(title);
 const links=[...(query.normalized||[]),...(query.redirects||[])];
 for(let i=0;i<=links.length;i++){
  const next=links.find(link=>key(link.from)===t);
  if(!next||key(next.to)===t)break;
  t=key(next.to);
 }
 return t;
}
const rejectFile=/(?:^|[ _-])(?:map|flag|logo|emblem|diagram|coat of arms|locator|location map|route map|illustration|drawing)(?:[ _.-]|$)/i;
export function commonsPhotoFromPage(page,expectedFile){
 if(!page||key(page.title)!==key('File:'+expectedFile))return null;
 const info=page.imageinfo?.[0],m=info?.extmetadata||{};
 if(!info||!/^image\/(?:jpeg|png|webp)$/.test(info.mime||'')||rejectFile.test(expectedFile))return null;
 const url=info.thumburl||info.url;
 if(!/^https:\/\/(?:upload\.wikimedia\.org\/wikipedia\/commons\/|thumb\.wikimedia\.org\/wikipedia\/commons\/thumb\/)/.test(url||''))return null;
 const sourceUrl=info.descriptionurl;
 if(!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/i.test(sourceUrl||''))return null;
 const license=cleanHtml(m.LicenseShortName?.value);
 const licenseUrl=cleanHtml(m.LicenseUrl?.value);
 const author=cleanHtml(m.Artist?.value);
 if(!author||cleanHtml(m.Restrictions?.value))return null;
 let normalizedLicense=license,normalizedUrl=licenseUrl.replace(/^http:/,'https:');
 if(/^CC0(?: 1\.0)?$/i.test(license)){
  normalizedLicense='CC0 1.0';normalizedUrl='https://creativecommons.org/publicdomain/zero/1.0/';
 }else if(/^Public domain$/i.test(license)){
  normalizedUrl='https://creativecommons.org/publicdomain/mark/1.0/';
 }else{
  const match=/^CC BY(-SA)? ([234]\.0)(?: [A-Za-z]+)?$/i.exec(license);
  if(!match||!/^https:\/\/creativecommons\.org\/licenses\/by(?:-sa)?\/[234]\.0(?:\/|$)/i.test(normalizedUrl))return null;
  const expected='https://creativecommons.org/licenses/by'+(match[1]?'-sa':'')+'/'+match[2]+'/';
  if(!normalizedUrl.startsWith(expected)&&normalizedUrl!==expected.slice(0,-1))return null;
 }
 return {url,sourceUrl,title:expectedFile,author,license:normalizedLicense,licenseUrl:normalizedUrl,stage:'question',kind:'subject',localAsset:false,changes:'Resized, uncropped',photoReview:'Commons metadata checked; visual review pending'};
}
export async function resolvePrefecturePhotos(fetcher=fetch){
 const groups=chunks(JAPAN_PREFECTURE_TOPICS);
 const entries=(await Promise.all(groups.map(async group=>{
  const q=await request(WIKI,{prop:'pageimages',piprop:'name',pilicense:'free',pilimit:'10',redirects:'1',titles:group.map(r=>r[8]).join('|')},fetcher);
  if(!q)return [];
  return group.flatMap(r=>{
   const page=q.pages?.find(p=>key(p.title)===mappedTitle(r[8],q));
   const file=page?.pageimage;
   return typeof file==='string'&&file&&!rejectFile.test(file)?[[r[0],file]]:[];
  });
 }))).flat();
 const files=[...new Set(entries.map(e=>e[1]))];
 const photos=(await Promise.all(chunks(files).map(async group=>{
  const q=await request(COMMONS,{prop:'imageinfo',iiprop:'url|mime|extmetadata',iiurlwidth:'640',iiextmetadatafilter:'Artist|LicenseShortName|LicenseUrl|Restrictions',titles:group.map(file=>'File:'+file).join('|')},fetcher);
  if(!q)return [];
  return group.flatMap(file=>{
   const page=q.pages?.find(p=>key(p.title)===key('File:'+file));
   const photo=commonsPhotoFromPage(page,file);
   return photo?[[file,photo]]:[];
  });
 }))).flat();
 const byFile=new Map(photos);
 return new Map(entries.flatMap(([code,file])=>byFile.has(file)?[[code,byFile.get(file)]]:[]));
}
const regionPeers=row=>{
 const other=JAPAN_PREFECTURE_TOPICS.filter(r=>r[0]!==row[0]);
 const rank=r=>(r[1]===row[1]?0:4)+(r[9]===row[9]?0:2);
 return other.sort((a,b)=>rank(a)-rank(b)||Math.abs(+a[0]-+row[0])-Math.abs(+b[0]-+row[0])).slice(0,3);
};
const rotate=(arr,shift)=>arr.slice(4-shift).concat(arr.slice(0,4-shift));
export function buildPrefectureQuestions(photos){
 return JAPAN_PREFECTURE_TOPICS.flatMap(row=>{
  const [code,region,pref,prefKana,prefEn,topic,topicKana,topicEn,article,domain,highJa,highEn,highChoices,highChoicesEn,highExplanation,highExplanationEn]=row;
  const photo=photos.get(code);
  if(!photo)return [];
  const peers=regionPeers(row);
  const source='https://en.wikipedia.org/wiki/'+encodeURIComponent(article.replaceAll(' ','_'));
  const image={...photo,altJa:topic,altEn:topicEn,observationJa:'しゃしんを みて かんがえよう。',observationEn:'Look at the photograph and think about the question.'};
  const specs=[
   ['elementary','この しゃしんの めいしょや ぶんかは なに？','Which landmark or cultural tradition is shown?',[topicKana,...peers.map(r=>r[6])],[topicEn,...peers.map(r=>r[7])],prefKana+'の '+topicKana+'です。',topicEn+' is associated with '+prefEn+'.'],
   ['middle',code==='36'?'鳴門の渦潮で知られる鳴門市は、どの都道府県にありますか？':topic+'がある、またはゆかりの深い都道府県は？',code==='36'?'Which prefecture contains Naruto City, known for its whirlpools?':'Which Japanese prefecture is associated with '+topicEn+'?',[pref,...peers.map(r=>r[2])],[prefEn,...peers.map(r=>r[4])],topic+'は'+pref+'の代表的な名所・文化の一つです。',topicEn+' is a notable landmark or cultural tradition associated with '+prefEn+'.'],
   ['high',highJa,highEn,highChoices,highChoicesEn,highExplanation,highExplanationEn]
  ];
  return specs.map(([gradeBand,prompt,ep,choices,ec,explanation,ee],i)=>{
   const shift=(Number(code)+i)%4;
   return {id:'tp-japan-prefecture-'+code+'-'+gradeBand,country:'jp',prefectureCode:code,prefectureJa:pref,prefectureEn:prefEn,regionJa:region,domain,subcategory:topic,gradeBand,gradeReview:'curated',prompt,choices:rotate(choices,shift),correctIndex:shift,explanation,translations:{en:{prompt:ep,choices:rotate(ec,shift),explanation:ee,subcategory:topicEn}},origin:'TimePalette Japan prefecture photo quiz',sources:[source,image.sourceUrl],photoQuestion:true,requiresReading:false,image};
  });
 });
}
export async function loadPrefecturePhotoQuestions(fetcher=fetch){
 return buildPrefectureQuestions(await resolvePrefecturePhotos(fetcher));
}
