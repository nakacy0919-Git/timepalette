// Check exact Commons file titles already in the queue; no image downloads, no auto-publish.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const catalog=JSON.parse(await readFile(new URL('public/journey-discovery/entries.json',root),'utf8'));
const agent=process.env.COMMONS_USER_AGENT;
if(!agent)throw Error('Set COMMONS_USER_AGENT');
const normalize=s=>s.normalize('NFC').replaceAll('_',' ').trim();
const rows=catalog.entries.flatMap(e=>(e.pendingMedia?.photos??[]).filter(p=>typeof p.file==='string'&&p.file.trim()).map(p=>({kind:e.kind,name:e.name,file:normalize(p.file)})));
const titles=[...new Set(rows.map(r=>'File:'+r.file))];
const output=new URL('research/journey-discovery/photo-exact-review.json',root);
await mkdir(new URL('research/journey-discovery/',root),{recursive:true});
const results=[],errors=[];
const save=()=>writeFile(output,JSON.stringify({schemaVersion:1,reviewStatus:'unreviewed',checkedAt:new Date().toISOString(),results,errors},null,2)+'\n');
const clean=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
for(let offset=0;offset<titles.length;offset+=20){
 const chunk=titles.slice(offset,offset+20);
 try{
  const params=new URLSearchParams({action:'query',format:'json',formatversion:'2',titles:chunk.join('|'),prop:'imageinfo|revisions',iiprop:'url|mime|extmetadata',rvprop:'ids',maxlag:'5'});
  const res=await fetch('https://commons.wikimedia.org/w/api.php?'+params,{headers:{'User-Agent':agent,'Accept':'application/json'},signal:AbortSignal.timeout(25000)});
  if(!res.ok)throw Error('HTTP '+res.status);
  const data=await res.json();if(data.error)throw Error(data.error.code);
  const aliases=new Map((data.query?.normalized??[]).map(x=>[normalize(x.from),normalize(x.to)]));
  const pages=new Map((data.query?.pages??[]).map(p=>[normalize(p.title),p]));
  for(const row of rows.filter(x=>chunk.includes('File:'+x.file))){
   const title='File:'+row.file,p=pages.get(aliases.get(title)??title),i=p?.imageinfo?.[0],m=i?.extmetadata??{},get=k=>clean(m[k]?.value);
   const license=get('LicenseShortName'),licenseUrl=get('LicenseUrl').replace(/^http:/,'https:').replace(/\/?$/,'/'),author=get('Artist');
   const restrictions=get('Restrictions'),description=get('ImageDescription');
   const cc0=/^CC0(?: 1\.0)?$/i.test(license)&&/^https:\/\/creativecommons\.org\/publicdomain\/zero\/1\.0(?:\/deed(?:\.[a-zA-Z_-]+)?|\/legalcode(?:\.[a-zA-Z_-]+)?)?\/?$/.test(licenseUrl);
   const eligible=Boolean(i&&cc0&&author&&(!restrictions||/^(?:false|none|no)$/i.test(restrictions))&&/^image\/(jpeg|png|webp)$/.test(i.mime)&&i.descriptionurl?.startsWith('https://commons.wikimedia.org/wiki/File:'));
   const candidate={...row,reviewStatus:eligible?'api_cc0_metadata_match':'needs_review',license,licenseUrl,author,description,restrictions,sourceUrl:i?.descriptionurl,sourceRevision:p?.revisions?.[0]?.revid,locationConfirmed:false,rightsConfirmed:false};
   results.push(candidate);
  }
 }catch(e){errors.push({offset,titles:chunk,error:e.message});}
 await save();
 await new Promise(r=>setTimeout(r,1500));
}
await save();
console.log(JSON.stringify({queued:rows.length,files:titles.length,checked:results.length,cc0Matches:results.filter(x=>x.reviewStatus==='api_cc0_metadata_match').length,errors:errors.length}));
