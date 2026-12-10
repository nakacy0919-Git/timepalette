const aliases={
 us:['アメリカ','アメリカ合衆国','米国','USA','US','United States','United States of America'],
 gb:['イギリス','英国','UK','United Kingdom','Great Britain'],
 kr:['韓国','かんこく','大韓民国','South Korea','Republic of Korea'],
 kp:['北朝鮮','きたちょうせん','North Korea'],
 cn:['中国','ちゅうごく','中華人民共和国','China'],
 jp:['日本','にほん','にっぽん','Japan'],tw:['台湾','たいわん','Taiwan'],
 au:['オーストラリア','豪州','ごうしゅう'],nz:['ニュージーランド'],
 de:['ドイツ','独国'],fr:['フランス','仏国'],ru:['ロシア','露国'],
 za:['南アフリカ','みなみアフリカ','南アフリカ共和国'],
 ss:['南スーダン','みなみスーダン'],mk:['北マケドニア','きたマケドニア'],
 gq:['赤道ギニア','せきどうギニア'],cf:['中央アフリカ','ちゅうおうアフリカ','中央アフリカ共和国'],
 tl:['東ティモール','ひがしティモール','East Timor','Timor Leste'],
 cz:['チェコ','Czech Republic'],tr:['トルコ','Turkey','Türkiye'],
 cd:['コンゴ民主共和国','コンゴみんしゅきょうわこく','Democratic Republic of the Congo','DR Congo'],
 cg:['コンゴ共和国','コンゴきょうわこく','Republic of the Congo'],
 va:['バチカン','バチカン市国','Vatican City'],ae:['アラブ首長国連邦','アラブしゅちょうこくれんぽう','UAE'],
 bs:['バハマ','The Bahamas'],gm:['ガンビア','The Gambia'],ci:['コートジボワール','Ivory Coast'],
 cv:['カーボベルデ','Cape Verde'],sz:['エスワティニ','Swaziland'],
 vn:['ベトナム','Viet Nam'],bn:['ブルネイ','Brunei'],la:['ラオス','Laos'],
 ps:['パレスチナ','Palestine'],xk:['コソボ','Kosovo']
};
export const normalizeCountryText=value=>String(value||'').normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[’'・]/g,'').replace(/[-‐‑–—]/g,' ').replace(/\s+/g,' ').trim();
export const countryAliases=c=>[c.nameJa,c.nameEn,...(aliases[c.iso]||[])].filter(Boolean);
export const countrySortKey=c=>normalizeCountryText(({jp:'にほん',kr:'かんこく',kp:'きたちょうせん',cn:'ちゅうごく',tw:'たいわん',za:'みなみあふりか',ss:'みなみすーだん',mk:'きたまけどにあ',gq:'せきどうぎにあ',cf:'ちゅうおうあふりか',tl:'ひがしてぃもーる'})[c.iso]||c.nameJa);
export function matchSpokenCountries(value,countries){
 const source=normalizeCountryText(value);
 const candidates=countries.flatMap(c=>countryAliases(c).map(label=>({iso:c.iso,label:normalizeCountryText(label)}))).filter(c=>c.label.length>1).sort((a,b)=>b.label.length-a.label.length);
 const found=[];
 for(let i=0;i<source.length;){
  const m=candidates.find(({label})=>{
   if(!source.startsWith(label,i))return false;
   if(/^[a-z0-9]/.test(label)&&/[a-z0-9]/.test(source[i-1]||''))return false;
   if(/[a-z0-9]$/.test(label)&&/[a-z0-9]/.test(source[i+label.length]||''))return false;
   return true;
  });
  if(m){if(!found.includes(m.iso))found.push(m.iso);i+=m.label.length;}else i++;
 }
 return found;
}
export const COLLECTION_KEY='timepalette.worldCollections.v1';
export function sanitizeCollectionIds(ids,countries){const valid=new Set(countries.map(c=>c.iso));return [...new Set(Array.isArray(ids)?ids:[])].filter(id=>valid.has(id));}
export function readCollections(countries,storage){
 try{const data=JSON.parse((storage||globalThis.localStorage).getItem(COLLECTION_KEY)||'[]');return (Array.isArray(data)?data:[]).filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string').map(x=>({...x,ids:sanitizeCollectionIds(x.ids,countries)})).filter(x=>x.ids.length);}catch{return [];}
}
export function writeCollections(collections,storage=globalThis.localStorage){try{(storage||globalThis.localStorage).setItem(COLLECTION_KEY,JSON.stringify(collections));return true;}catch{return false;}}

// Fit the largest possible flag tiles into the available collection display.
// At very small viewport sizes, retain a usable minimum and allow scrolling.
export function collectionGridLayout(count,width,height){
 const n=Math.max(1,Math.floor(count)||1),w=Math.max(0,width||0),h=Math.max(0,height||0);
 const gap=n<=12?8:n<=40?5:3;
 let best={columns:1,rows:n,size:0,gap};
 for(let columns=1;columns<=Math.min(n,Math.max(1,Math.floor((w+gap)/(20+gap))));columns++){
  const rows=Math.ceil(n/columns);
  const size=Math.min((w-(columns-1)*gap)/columns,(h-(rows-1)*gap)/rows*1.4,180);
  if(size>best.size)best={columns,rows,size,gap};
 }
 return {...best,size:Math.max(20,Math.floor(best.size))};
}
