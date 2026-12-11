import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {domesticCityMedia,photoInfo} from '../src/utils/domesticCityMedia.js';
await mkdir('public/journey-city-media',{recursive:true});
const previous=new Set(["jp-dom-takayama","np-dom-namche","np-dom-ilam","bo-dom-potosi","bo-dom-uyuni","bo-dom-copacabana","jp-dom-hiraisumi","jp-dom-okazaki","jp-dom-takachiho","jp-dom-yakushima","np-dom-jumla","np-dom-tansen","np-dom-gorkha","np-dom-lukla","bo-dom-sajama","bo-dom-colchani","bo-dom-tarabuco","bo-dom-samaipata","bo-dom-torotoro","bo-dom-rurrenabaque"]);
const valid=bytes=>bytes.length>=1024&&bytes.length<=16*1024*1024&&bytes[0]===255&&bytes[1]===216;
const headers={'User-Agent':'TimePalette-Education/1.0 (https://timepalette.pic-speak-story.com)'};
const origin='https://timepalette.pic-speak-story.com/';
const repairs=new Set(['np-dom-tansen','np-dom-gorkha']);
const photos=Object.entries(domesticCityMedia).filter(([,m])=>m.photo).sort(([a],[b])=>Number(repairs.has(b))-Number(repairs.has(a)));
let saved=0,missing=0,commonsLimited=false;
for(const [id,m] of photos){
 const p=photoInfo(m.photo),file='public/'+decodeURIComponent(p.localPath);
 try{const bytes=await readFile(file);if(valid(bytes)){console.log('Domestic city photo retained: '+id);saved++;continue;}}catch{}
 let lastError;
 // Reuse the exact licensed asset already served by our own public deployment.
 const candidates=[...(previous.has(id)?[origin+p.localPath]:[]),p.thumbUrl,p.remoteUrl];
 for(const url of candidates){if(commonsLimited&&url.startsWith('https://upload.wikimedia.org/'))continue;
  try{const r=await fetch(url,{signal:AbortSignal.timeout(12000),headers});
   if(r.status===429&&url.startsWith('https://upload.wikimedia.org/')){commonsLimited=true;throw Error('HTTP 429; remaining Wikimedia requests deferred');}
   if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error('HTTP '+r.status);
   const bytes=Buffer.from(await r.arrayBuffer());if(!valid(bytes))throw Error('invalid JPEG');
   await writeFile(file,bytes);console.log('Domestic city photo cached: '+id+' ('+bytes.length+' bytes; '+(url.startsWith(origin)?'prior production':'Wikimedia')+')');lastError=null;saved++;break;
  }catch(e){lastError=e;}
 }
 if(lastError||commonsLimited&&!(await readFile(file).then(valid).catch(()=>false))){missing++;console.warn('Domestic city photo fallback: '+id+' '+(lastError?.message||'Wikimedia rate limit'));}
}
console.log('DOMESTIC_CITY_MEDIA_SUMMARY '+JSON.stringify({photos:photos.length,saved,missing}));
