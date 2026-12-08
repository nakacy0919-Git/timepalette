// Import explicitly approved media only. Default is dry run.
import {readFile,writeFile,rename} from 'node:fs/promises';
import {resolve} from 'node:path';
const args=process.argv.slice(2);
const input=args.find(x=>!x.startsWith('--'));
if(!input)throw Error('Usage: node scripts/import-journey-discovery-media.mjs reviewed.json [--apply]');
const catalogPath=new URL('../public/journey-discovery/entries.json',import.meta.url);
const catalog=JSON.parse(await readFile(catalogPath,'utf8'));
const reviewed=JSON.parse(await readFile(resolve(input),'utf8'));
if(reviewed.schemaVersion!==1||!Array.isArray(reviewed.results))throw Error('Invalid review schema');
const key=e=>e.kind+':'+e.name;
const entries=new Map(catalog.entries.map(e=>[key(e),e]));
const allowed=/^(CC0 1\.0|Public domain \(worldwide\))$/;
function licenseUrl(license){
 if(license==='CC0 1.0')return 'https://creativecommons.org/publicdomain/zero/1.0/';
 const [,type,version]=license.match(/^CC (BY(?:-SA)?) ([34]\.0)$/);
 return 'https://creativecommons.org/licenses/'+type.toLowerCase()+'/'+version+'/';
}
const nonempty=s=>typeof s==='string'&&!!s.trim();
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s));
let photos=0,videos=0,duplicates=0;
for(const record of reviewed.results){
 const e=entries.get(key(record));
 if(!e)throw Error('Unknown feature: '+key(record));
 for(const p of record.candidates??[]){
  if(p.reviewStatus!=='approved')continue;
  if(!nonempty(p.file)||!nonempty(p.author)||!allowed.test(p.license)||(p.license==='Public domain (worldwide)'?(p.licenseUrl!==p.sourceUrl||p.worldwideReleaseConfirmed!==true):p.licenseUrl!==licenseUrl(p.license))||!nonempty(p.caption)||!nonempty(p.captionEn)||!nonempty(p.reviewer)||!date(p.reviewedOn)||p.locationConfirmed!==true||p.rightsConfirmed!==true)throw Error('Incomplete photo review: '+key(record));
  const source=new URL(p.sourceUrl);
  if(source.origin!=='https://commons.wikimedia.org'||decodeURIComponent(source.pathname).replaceAll('_',' ')!=='/wiki/File:'+p.file.replaceAll('_',' '))throw Error('Photo source mismatch: '+p.file);
  if(e.photos.some(x=>x.file.replaceAll('_',' ')===p.file.replaceAll('_',' '))){duplicates++;continue}
  e.photos.push({file:p.file,author:p.author,license:p.license,licenseUrl:p.licenseUrl,caption:p.caption,captionEn:p.captionEn,sourceUrl:p.sourceUrl,verifiedOn:p.reviewedOn,reviewer:p.reviewer,changes:'Uncropped; resized for display'});
  photos++;
 }
 for(const v of record.videos??[]){
  if(v.reviewStatus!=='approved')continue;
  if(!/^[\w-]{11}$/.test(v.id)||!nonempty(v.title)||!nonempty(v.reviewer)||!date(v.reviewedOn)||v.locationConfirmed!==true||v.educationalSuitabilityConfirmed!==true||v.playbackConfirmed!==true||v.embeddingConfirmed!==true)throw Error('Incomplete video review: '+key(record));
  if(e.videos.some(x=>x.id===v.id)){duplicates++;continue}
  e.videos.push({id:v.id,title:v.title,channel:nonempty(v.channel)?v.channel:undefined,startSeconds:Number.isSafeInteger(v.startSeconds)&&v.startSeconds>=0?v.startSeconds:0,linkVerifiedOn:v.reviewedOn,reviewer:v.reviewer,reviewStatus:'approved',embeddingConfirmed:true});
  videos++;
 }
}
if(args.includes('--apply')&&(photos||videos)){
 const tmp=new URL('entries.json.tmp',catalogPath);
 await writeFile(tmp,JSON.stringify(catalog,null,2)+'\n');
 await rename(tmp,catalogPath);
}
console.log(JSON.stringify({mode:args.includes('--apply')?'apply':'dry-run',photos,videos,duplicates}));
