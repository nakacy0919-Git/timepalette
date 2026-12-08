// Merge review queues without promoting unreviewed items to published media.
import {readFile,writeFile,rename} from 'node:fs/promises';
import {resolve} from 'node:path';
const args=process.argv.slice(2),apply=args.includes('--apply');
const inputs=args.filter(x=>!x.startsWith('--'));
if(!inputs.length)throw Error('Usage: node scripts/merge-journey-discovery-candidates.mjs <queue.json> [...] [--apply]');
const catalogPath=new URL('../public/journey-discovery/entries.json',import.meta.url);
const catalog=JSON.parse(await readFile(catalogPath,'utf8'));
const key=e=>e.kind+':'+e.name;
const entries=new Map(catalog.entries.map(e=>[key(e),e]));
const normalizeFile=s=>s.trim().replaceAll('_',' ');
const validId=s=>typeof s==='string'&&/^[\w-]{11}$/.test(s);
const stats={photos:0,videos:0,duplicates:0,invalid:0,failedFeatures:0};
for(const input of inputs){
 const queue=JSON.parse(await readFile(resolve(input),'utf8'));
 if(queue.schemaVersion!==1||!Array.isArray(queue.results))throw Error('Invalid queue: '+input);
 for(const row of queue.results){
  const e=entries.get(key(row));if(!e)throw Error('Unknown geographic feature: '+key(row));
  if(row.error)stats.failedFeatures++;
  e.pendingMedia??={photos:[],videos:[]};
  e.pendingMedia.photos??=[];e.pendingMedia.videos??=[];
  for(const p of row.candidates??[]){
   if(typeof p.file!=='string'||!p.file.trim()||p.license!=='CC0 1.0'||p.licenseUrl!=='https://creativecommons.org/publicdomain/zero/1.0/'||typeof p.author!=='string'||!p.author.trim()){stats.invalid++;continue;}
   let source;try{source=new URL(p.sourceUrl);}catch{stats.invalid++;continue;}
   if(source.origin!=='https://commons.wikimedia.org'||!source.pathname.startsWith('/wiki/File:')){stats.invalid++;continue;}
   let file;try{file=normalizeFile(decodeURIComponent(source.pathname.slice('/wiki/File:'.length)));}catch{stats.invalid++;continue;}
   if(file!==normalizeFile(p.file)){stats.invalid++;continue;}
   if([...e.photos,...e.pendingMedia.photos,...(e.archivedPhotos??[])].some(x=>typeof x.file==='string'&&normalizeFile(x.file)===file)){stats.duplicates++;continue;}
   e.pendingMedia.photos.push({file:p.file,author:p.author,license:p.license,licenseUrl:p.licenseUrl,sourceUrl:p.sourceUrl,description:p.description??'',retrievedOn:p.retrievedOn,reviewStatus:'api_metadata_candidate',locationConfirmed:false,rightsConfirmed:false});
   stats.photos++;
  }
  for(const v of row.videos??[]){
   if(!validId(v.id)||typeof v.title!=='string'||!v.title.trim()||v.embeddingConfirmed!==true){stats.invalid++;continue;}
   if([...e.videos,...e.pendingMedia.videos].some(x=>x.id===v.id)){stats.duplicates++;continue;}
   e.pendingMedia.videos.push({id:v.id,title:v.title,channel:v.channel,channelId:v.channelId,sourceUrl:'https://www.youtube.com/watch?v='+v.id,duration:v.duration,metadataCheckedOn:v.metadataCheckedOn,regionChecked:v.regionChecked,reviewStatus:'api_metadata_candidate',embeddingConfirmed:true,playbackConfirmed:false,educationalSuitabilityConfirmed:false,locationConfirmed:false});
   stats.videos++;
  }
 }
}
if(apply&&(stats.photos||stats.videos)){
 const tmp=new URL('entries.json.tmp',catalogPath);
 await writeFile(tmp,JSON.stringify(catalog,null,2)+'\n');await rename(tmp,catalogPath);
}
console.log(JSON.stringify({mode:apply?'apply':'dry-run',...stats}));
