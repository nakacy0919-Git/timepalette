import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import {randomInt} from 'node:crypto';
import {makeBattle,battleView,battleAction} from '../lib/battle-rush-core.js';
const path=code=>'battle-rush/v1/'+code+'.json';
const validToken=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
async function read(code){const r=await get(path(code),{access:'private',useCache:false});return r?{record:JSON.parse(await new Response(r.stream).text()),etag:r.blob.etag}:null;}
async function write(code,record,etag){return put(path(code),JSON.stringify(record),{access:'private',contentType:'application/json',addRandomSuffix:false,...(etag?{ifMatch:etag}:{allowOverwrite:false})});}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST')return res.status(405).json({error:'method'});
 if(req.headers.origin&&req.headers.origin!=='https://'+req.headers.host&&req.headers.origin!=='http://'+req.headers.host)return res.status(403).json({error:'origin'});
 const b=req.body;if(!b||typeof b!=='object'||!validToken(b.token)||JSON.stringify(b).length>900000)return res.status(400).json({error:'invalid_request'});
 try{
  if(b.type==='create'){
   let record;try{record=makeBattle({deck:b.deck,duration:b.duration,hostToken:b.token});}catch{return res.status(400).json({error:'invalid_questions'});}
   for(let i=0;i<5;i++){const code=String(randomInt(1000000)).padStart(6,'0'),old=await read(code);if(old&&old.record.expires>Date.now())continue;
    try{await write(code,record,old?.etag);return res.status(201).json({code,view:battleView(record,b.token)});}catch(e){if(e instanceof BlobPreconditionFailedError||String(e.message).includes('already exists'))continue;throw e;}
   }return res.status(503).json({error:'busy'});
  }
  if(typeof b.code!=='string'||!/^\d{6}$/.test(b.code))return res.status(400).json({error:'invalid_code'});
  for(let i=0;i<8;i++){
   const old=await read(b.code);if(!old||old.record.expires<=Date.now())return res.status(404).json({error:'room_unavailable'});
   const current=battleView(old.record,b.token);if(b.type==='view')return current?res.json({code:b.code,view:current}):res.status(403).json({error:'forbidden'});
   if(b.type!=='join'&&!current)return res.status(403).json({error:'forbidden'});
   const out=battleAction(old.record,b.token,b);
   if(out.error)return res.status(409).json({error:out.error,view:current});
   if(out.state!==old.record){try{await write(b.code,out.state,old.etag);}catch(e){if(e instanceof BlobPreconditionFailedError)continue;throw e;}}
   return res.json({code:b.code,view:battleView(out.state,b.token)});
  }return res.status(409).json({error:'busy'});
 }catch{return res.status(503).json({error:'relay_unavailable'});}
}
