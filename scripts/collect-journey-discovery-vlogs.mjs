// Official YouTube Data API only. Metadata candidates, never downloads or automatic publication.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),'utf8'));
const catalog=await read('public/journey-discovery/entries.json');
const {entries}=await read('public/journey-discovery/feature-index.json');
const arg=(name,def)=>process.argv.find(x=>x.startsWith('--'+name+'='))?.slice(name.length+3)??def;
const limit=Number(arg('limit','50')),offset=Number(arg('offset','0'));
if(!Number.isSafeInteger(limit)||limit<1||limit>100||!Number.isSafeInteger(offset)||offset<0)throw Error('Invalid batch');
const region=arg('region','JP').toUpperCase();
if(!/^[A-Z]{2}$/.test(region))throw Error('Invalid country code');
const apiKey=process.env.YOUTUBE_DATA_API_KEY;
if(!apiKey)throw Error('Set YOUTUBE_DATA_API_KEY in a private environment variable; do not commit it.');
const api=async (endpoint,params)=>{
 let response;
 try{response=await fetch('https://www.googleapis.com/youtube/v3/'+endpoint+'?'+new URLSearchParams({...params,key:apiKey}),{signal:AbortSignal.timeout(20000)});}catch{throw Error('YouTube network request failed');}
 if(!response.ok)throw Error('YouTube API HTTP '+response.status);
 return response.json();
};
const key=e=>e.kind+':'+e.name;
const known=new Map(catalog.entries.map(e=>[key(e),e]));
const results=[];
await mkdir(new URL('research/journey-discovery/',root),{recursive:true});
const output=new URL('research/journey-discovery/youtube-'+offset+'-'+limit+'.json',root);
async function save(){await writeFile(output,JSON.stringify({schemaVersion:1,reviewStatus:'unreviewed',region,results},null,2)+'\n');}
for(const entry of entries.slice(offset,offset+limit)){
 const q=(known.get(key(entry))?.searchQuery||entry.searchQuery)+' travel vlog';
 try{
  const search=await api('search',{part:'snippet',q,type:'video',maxResults:'5',safeSearch:'strict',videoEmbeddable:'true',videoSyndicated:'true',regionCode:region});
  const ids=[...new Set((search.items??[]).map(x=>x.id?.videoId).filter(x=>typeof x==='string'&&/^[\w-]{11}$/.test(x)))];
  const details=ids.length?await api('videos',{part:'snippet,status,contentDetails',id:ids.join(',')}):{items:[]};
  const candidates=(details.items??[]).filter(v=>{
   const r=v.contentDetails?.regionRestriction,s=v.status;
   return s?.embeddable===true&&s.privacyStatus==='public'&&s.uploadStatus==='processed'&&v.snippet?.liveBroadcastContent==='none'&&v.contentDetails?.contentRating?.ytRating!=='ytAgeRestricted'&&(!r?.allowed||r.allowed.includes(region))&&!r?.blocked?.includes(region);
  }).map(v=>({id:v.id,title:v.snippet.title,channel:v.snippet.channelTitle,channelId:v.snippet.channelId,sourceUrl:'https://www.youtube.com/watch?v='+v.id,duration:v.contentDetails.duration,metadataCheckedOn:new Date().toISOString().slice(0,10),reviewStatus:'api_metadata_candidate',embeddingConfirmed:true,regionChecked:region,playbackConfirmed:false,educationalSuitabilityConfirmed:false,locationConfirmed:false}));
  results.push({kind:entry.kind,name:entry.name,query:q,videos:candidates});
 }catch(e){results.push({kind:entry.kind,name:entry.name,query:q,error:e.message,videos:[]});await save();throw Error('Batch stopped; partial results saved. '+e.message);}
 await save();
 await new Promise(r=>setTimeout(r,500));
}
console.log('Video candidates:',results.reduce((n,e)=>n+e.videos.length,0),'across',results.length,'features');
