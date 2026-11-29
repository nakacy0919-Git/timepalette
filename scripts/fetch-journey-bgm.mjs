// Fetch only the three user-supplied tracks, if not already committed locally.
// Validate the MPEG audio payload against the supplied files; never substitute unrelated audio.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const dir=new URL('../public/world-games/journey-bgm/',import.meta.url);
const tracks=[
 ['asia','e4d2c10b-b6a5-4f56-bf50-56045b0b3715','4401a114bf93c53733fe83fa3b1460c6a7cf0d9236edc873e781d9f442496365'],
 ['europe','1ffb2bcd-6ee8-4dd4-be9b-f8cf3a06654b','ee8d490c182ca9d877156074fc89989b761dec05122ec938d18a2e0e727d9fa6'],
 ['latin','fef86b37-9a8f-4769-a464-602e8df76375','9bf94c769821aa53b6aa7be12b189ec579f724f7332fb3f852a019f3b91b537c'],
];
const hash=b=>createHash('sha256').update(b).digest('hex');
function audioPayload(b){
 const offset=b.subarray(0,3).toString()==='ID3'&&b.length>=10?10+((b[6]&127)*2097152+(b[7]&127)*16384+(b[8]&127)*128+(b[9]&127)):0;
 return b.subarray(offset);
}
await mkdir(dir,{recursive:true});
await Promise.all(tracks.map(async ([region,id,expected])=>{
 const target=new URL(region+'.mp3',dir);
 try{
  const existing=await readFile(target);
  if(hash(audioPayload(existing))===expected){console.log('[journey-bgm] '+region+': verified local audio');return;}
  console.warn('[journey-bgm] '+region+': existing local file preserved; check its assignment');return;
 }catch(error){if(error.code!=='ENOENT'){console.warn('[journey-bgm] '+region+': local file unavailable');return;}}
 try{
  const response=await fetch('https://cdn1.suno.ai/'+id+'.mp3',{signal:AbortSignal.timeout(15000),redirect:'error'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const reader=response.body.getReader();let size=0;const chunks=[];
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>12000000)throw Error('size limit');chunks.push(value);}}
  finally{await reader.cancel().catch(()=>{});}
  const data=Buffer.concat(chunks);
  if(hash(audioPayload(data))!==expected)throw Error('audio payload differs from attachment');
  await writeFile(target,data,{flag:'wx'});
  console.log('[journey-bgm] '+region+': verified and included');
 }catch(error){console.warn('[journey-bgm] '+region+': '+error.message+'; main theme fallback');}
}));
