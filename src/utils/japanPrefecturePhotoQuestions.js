import {JAPAN_REGIONAL_CATEGORY_TOPICS} from '../data/world-games/japanRegionalCategoryTopics.js';
import {JAPAN_PREFECTURE_TOPICS} from '../data/world-games/japanPrefectureTopics.js';

// Individually selected Commons file pages. Never substitute a generic or unrelated photo.
export const PREFECTURE_PHOTO_FILES = {
  "10": "Kusatsu Yubatake, Gunma 01.jpg",
  "11": "Kawagoe castle-Honmaru-2006-02-12.jpg",
  "12": "Mt.Nokogiri from Mt.Iyogatake 01.jpg",
  "13": "Tokyo Tower 2018.jpg",
  "14": "The Great Buddha of Kamakura (Daibutsu).jpg",
  "15": "Sadokinzan-doyunowareto 01.JPG",
  "16": "Kurobe Dam from Mount Tate.jpg",
  "17": "Kenrokuen Garden, Kanazawa (53621201294).jpg",
  "18": "Fukui Prefectural Dinosaur Museum.jpg",
  "19": "Lake Kawaguchi (Kawaguchi-ko).jpg",
  "20": "Matsumoto castle.JPG",
  "21": "Gifu Castle (2019-01-13).jpg",
  "22": "Miho no Matsubara and Mount Fuji.JPG",
  "23": "Nagoya castle.jpg",
  "24": "Ise-Shrine Naiku-Ujibashi-Torii.jpg",
  "25": "Lake Biwa from Mount Shizu.jpg",
  "26": "Kinkaku-ji, Kyōto.jpg",
  "27": "Osaka Castle - Japan.jpg",
  "28": "Akashi-Kaikyo Bridge.jpg",
  "29": "Todai-ji.jpg",
  "30": "Nachi Falls 2025-10-13.jpg",
  "31": "Tottori Sand Dunes.jpg",
  "32": "IzumoTaisha.JPG",
  "33": "Okayama Korakuen 09.jpg",
  "34": "20190318 Itsukushima Shrine.jpg",
  "35": "Kintai bridge.jpg",
  "36": "The whirling current in Naruto.JPG",
  "37": "Ritsurin park04s3200.jpg",
  "38": "Dogo-onsen Honkan.jpg",
  "39": "Kochi Castle.jpg",
  "40": "Dazaifu Tenmagu shrine.JPG",
  "41": "Yoshinogari.jpg",
  "42": "Former Glover House and garden, Glover Garden, Nagasaki, July 2017.jpg",
  "43": "Kumamoto castle and ginkgo.jpg",
  "44": "Umi jigoku01.jpg",
  "45": "Takachiho Gorge - 01.jpg",
  "46": "Sakurajima Volcano (桜島), Kagoshima Prefecture, Kyushu, Japan (32282129347).jpg",
  "47": "Naha Okinawa Japan Shuri-Castle-01.jpg",
  "01": "140828 Otoko-no-namida Shiretoko Peninsula Hokkaido Japan01s5.jpg",
  "02": "Hirosaki castle.jpg",
  "03": "Chuson-ji1.jpg",
  "04": "Matsushima Bay by beemartins in Miyagi.jpg",
  "05": "Namahage the Japanese demonlike being 01.jpg",
  "06": "Risshakuji Temple.jpg",
  "07": "Ouchi-juku, Fukushima; September 2009 (24).jpg",
  "08": "Kairakuen Mito.jpg",
  "09": "Nikko Toshogu Yomeimon Gate 2024.jpg"
};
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
 const author=cleanHtml(m.Attribution?.value)||cleanHtml(m.Artist?.value);
 if(!author||cleanHtml(m.Restrictions?.value))return null;
 let normalizedLicense=license,normalizedUrl=licenseUrl.replace(/^http:/,'https:');
 if(/^CC0(?: 1\.0)?$/i.test(license)){
  normalizedLicense='CC0 1.0';normalizedUrl='https://creativecommons.org/publicdomain/zero/1.0/';
 }else if(/^Public domain$/i.test(license)){
  normalizedUrl='https://creativecommons.org/publicdomain/mark/1.0/';
 }else{
  const match=/^CC BY(-SA)? ((?:[234]\.0|2\.5))(?: [A-Za-z]+)?$/i.exec(license);
  if(!match||!/^https:\/\/creativecommons\.org\/licenses\/by(?:-sa)?\/(?:[234]\.0|2\.5)(?:\/|$)/i.test(normalizedUrl))return null;
  const expected='https://creativecommons.org/licenses/by'+(match[1]?'-sa':'')+'/'+match[2]+'/';
  if(!normalizedUrl.startsWith(expected)&&normalizedUrl!==expected.slice(0,-1))return null;
 }
 return {url,sourceUrl,title:expectedFile,author,license:normalizedLicense,licenseUrl:normalizedUrl,stage:'question',kind:'subject',localAsset:false,changes:'Resized, uncropped',photoReview:'Named Commons file; license metadata checked at load; visual review pending'};
}
export async function resolvePrefecturePhotos(fetcher=fetch, fileMap=PREFECTURE_PHOTO_FILES){
 const entries=Object.entries(fileMap);
 const files=entries.map(e=>e[1]);
 const photos=(await Promise.all(chunks(files).map(async group=>{
  const q=await request(COMMONS,{prop:'imageinfo',iiprop:'url|mime|extmetadata',iiurlwidth:'640',iiextmetadatafilter:'Artist|Attribution|LicenseShortName|LicenseUrl|Restrictions',titles:group.map(file=>'File:'+file).join('|')},fetcher);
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
// Each new topic has three independently authored grade-specific questions.
export function buildRegionalCategoryQuestions(photos){
 return JAPAN_REGIONAL_CATEGORY_TOPICS.flatMap(t=>{
  const photo=photos.get('regional-'+t.slug);
  if(!photo)return [];
  const image={...photo,altJa:t.topic,altEn:t.topicEn,observationJa:'しゃしんを みて かんがえよう。',observationEn:'Look at the photograph and think about the question.'};
  const source='https://en.wikipedia.org/wiki/'+encodeURIComponent(t.article.replaceAll(' ','_'));
  return t.questions.map((q,i)=>{
   const shift=(Number(t.code)+i+t.slug.length)%4;
   return {id:'tp-japan-regional-'+t.slug+'-'+q.gradeBand,country:'jp',prefectureCode:t.code,prefectureJa:t.prefectureJa,prefectureEn:t.prefectureEn,regionJa:t.regionJa,domain:q.domain,subcategory:t.category,topicJa:t.topic,topicEn:t.topicEn,gradeBand:q.gradeBand,gradeReview:'curated',prompt:q.prompt,choices:rotate(q.choices,shift),correctIndex:shift,explanation:q.explanation,translations:{en:{prompt:q.en.prompt,choices:rotate(q.en.choices,shift),explanation:q.en.explanation,subcategory:t.topicEn}},origin:'TimePalette Japan regional culture and geography photo quiz',sources:[source,image.sourceUrl],photoQuestion:true,requiresReading:false,image};
  });
 });
}
export async function loadPrefecturePhotoQuestions(fetcher=fetch){
 const regionalFiles=Object.fromEntries(JAPAN_REGIONAL_CATEGORY_TOPICS.map(t=>['regional-'+t.slug,t.file]));
 const photos=await resolvePrefecturePhotos(fetcher,{...PREFECTURE_PHOTO_FILES,...regionalFiles});
 return [...buildPrefectureQuestions(photos),...buildRegionalCategoryQuestions(photos)];
}
