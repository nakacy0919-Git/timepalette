import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {domesticCityMedia,photoInfo} from '../src/utils/domesticCityMedia.js';
await mkdir('public/journey-city-media',{recursive:true});
const previous=new Set(["jp-dom-takayama","np-dom-namche","np-dom-ilam","bo-dom-potosi","bo-dom-uyuni","bo-dom-copacabana","jp-dom-hiraisumi","jp-dom-okazaki","jp-dom-takachiho","jp-dom-yakushima","np-dom-jumla","np-dom-tansen","np-dom-gorkha","np-dom-lukla","bo-dom-sajama","bo-dom-colchani","bo-dom-tarabuco","bo-dom-samaipata","bo-dom-torotoro","bo-dom-rurrenabaque","jp-dom-koyasan","np-dom-dhangadhi","np-dom-nepalgunj","np-dom-surkhet","np-dom-butwal","bo-dom-cobija","bo-dom-riberalta","bo-dom-trinidad","bo-dom-coroico","bo-dom-elalto","bo-dom-tiwanaku"]);
const valid=bytes=>bytes.length>=1024&&bytes.length<=16*1024*1024&&bytes[0]===255&&bytes[1]===216;
const headers={'User-Agent':'TimePalette-Education/1.0 (https://timepalette.pic-speak-story.com)'};
const origin='https://timepalette.pic-speak-story.com/';
const photos=Object.entries(domesticCityMedia).filter(([,m])=>m.photo);
const records=photos.map(([id,m])=>({id,p:photoInfo(m.photo),status:'pending'}));
let limited=false;
async function obtain(r,url){try{const res=await fetch(url,{signal:AbortSignal.timeout(12000),headers});if(res.status===429&&url.startsWith('https://upload.wikimedia.org/'))limited=true;if(!res.ok||!res.headers.get('content-type')?.startsWith('image/'))return false;const bytes=Buffer.from(await res.arrayBuffer());if(!valid(bytes))return false;await writeFile('public/'+decodeURIComponent(r.p.localPath),bytes);r.status=url.startsWith(origin)?'prior production':'Wikimedia';return true;}catch{return false;}}
for(const r of records){try{if(valid(await readFile('public/'+decodeURIComponent(r.p.localPath)))){r.status='retained';continue;}}catch{}if(previous.has(r.id))await obtain(r,origin+r.p.localPath);}
const pending=records.filter(r=>r.status==='pending').sort((a,b)=>Number(previous.has(a.id))-Number(previous.has(b.id))||Number(b.id.startsWith('np-'))-Number(a.id.startsWith('np-')));
for(const r of pending){if(limited)break;for(const url of [r.p.thumbUrl,r.p.remoteUrl]){if(await obtain(r,url)||limited)break;}}
const saved=records.filter(r=>r.status!=='pending'),missing=records.filter(r=>r.status==='pending').map(r=>r.id);
const summary={photos:records.length,saved:saved.length,missing,nepalSaved:saved.filter(r=>r.id.startsWith('np-')).map(r=>r.id),wave4Saved:saved.filter(r=>!previous.has(r.id)).map(r=>r.id),rateLimited:limited};
await writeFile('public/journey-city-media/manifest.json',JSON.stringify({version:4,...summary,assets:saved.map(r=>({id:r.id,path:r.p.localPath}))}));
console.log('DOMESTIC_CITY_MEDIA_SUMMARY '+JSON.stringify(summary));
