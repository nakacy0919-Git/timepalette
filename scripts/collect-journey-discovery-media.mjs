// Collect candidates only. Never publish a search hit without editorial review.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),'utf8'));
const {entries}=await read('public/journey-discovery/feature-index.json');
const catalog=await read('public/journey-discovery/entries.json');
const known=new Map(catalog.entries.map(e=>[e.kind+':'+e.name,e]));
const arg=(key,def)=>process.argv.find(x=>x.startsWith('--'+key+'='))?.split('=').slice(1).join('=')??def;
const limit=Number(arg('limit','25')),offset=Number(arg('offset','0'));
if(!Number.isInteger(limit)||limit<1||limit>100||!Number.isInteger(offset)||offset<0)throw Error('Invalid batch');
const agent=process.env.COMMONS_USER_AGENT;
if(!agent)throw Error('Set COMMONS_USER_AGENT to a descriptive application name and contact URL/email');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const text=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const allowed=/^CC0 1\.0$/i;
const licenseUrlOk=(s,license)=>{const l=license.toUpperCase();const expected=l==='CC0 1.0'?'https://creativecommons.org/publicdomain/zero/1.0/':'https://creativecommons.org/licenses/'+l.split(' ')[1].toLowerCase()+'/'+l.split(' ')[2]+'/';return s.replace(/^http:/,'https:').replace(/\/?$/,'/')===expected;};
async function query(q){
 const params=new URLSearchParams({action:'query',format:'json',formatversion:'2',generator:'search',gsrsearch:q+' filetype:bitmap',gsrnamespace:'6',gsrlimit:'8',prop:'imageinfo',iiprop:'url|mime|extmetadata',iiurlwidth:'800',maxlag:'5'});
 for(let n=0;n<3;n++){
  try{const res=await fetch('https://commons.wikimedia.org/w/api.php?'+params,{headers:{'User-Agent':agent,'Accept':'application/json'},signal:AbortSignal.timeout(20000)});
  if(!res.ok)throw Error('HTTP '+res.status);
  const data=await res.json();if(data.error)throw Error(data.error.code);
  return (data.query?.pages??[]).flatMap(p=>{
   const i=p.imageinfo?.[0],m=i?.extmetadata??{},get=k=>text(m[k]?.value),license=get('LicenseShortName'),licenseUrl=get('LicenseUrl'),author=get('Artist');
   if(!i||!/^image\/(jpeg|png|webp)$/.test(i.mime)||!allowed.test(license)||!licenseUrlOk(licenseUrl,license)||!author||get('Restrictions'))return [];
   if(!i.descriptionurl?.startsWith('https://commons.wikimedia.org/wiki/File:'))return [];
   return [{file:p.title.replace(/^File:/,''),author,license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',sourceUrl:i.descriptionurl,thumbnailUrl:i.thumburl,description:get('ImageDescription').slice(0,500),retrievedOn:new Date().toISOString().slice(0,10),reviewStatus:'candidate'}];
  });
  }catch(e){if(n===2)throw e;await wait(2000*(n+1));}
 }
}
// Stable offsets across import batches: filter after slicing the original index.
const queue=entries.slice(offset,offset+limit).filter(e=>!known.get(e.kind+':'+e.name)?.photos?.length);
const results=[];
await mkdir(new URL('research/journey-discovery/',root),{recursive:true});
const out='research/journey-discovery/commons-'+offset+'-'+limit+'.json';
const save=async()=>writeFile(new URL(out,root),JSON.stringify({schemaVersion:1,reviewStatus:'unreviewed',results},null,2)+'\n');
for(const e of queue){
 const q=known.get(e.kind+':'+e.name)?.searchQuery||e.searchQuery;
 try{results.push({kind:e.kind,name:e.name,query:q,candidates:await query(q)});}catch(e2){results.push({kind:e.kind,name:e.name,query:q,error:String(e2),candidates:[]});}
 await save();
 await wait(1000);
}
await save();
console.log(out,results.length,'features;',results.reduce((n,e)=>n+e.candidates.length,0),'candidates');
