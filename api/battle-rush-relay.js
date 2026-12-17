// Same-origin emergency route for networks that block *.workers.dev.
// The Cloudflare Worker remains authoritative; the relay stores nothing.
const upstream='https://timepalette-battle-rush-api.nakacy0919.workers.dev/room';
const canonicalOrigin='https://timepalette.pic-speak-story.com';
export function makeRushRelay(fetcher=globalThis.fetch){
 return async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method!=='POST')return res.status(405).json({error:'method'});
  const origin=req.headers.origin,host=req.headers.host;
  if(origin&&origin!=='https://'+host)return res.status(403).json({error:'origin'});
  const b=req.body;
  if(!b||typeof b!=='object'||Array.isArray(b)||typeof b.token!=='string'||! /^[a-f0-9]{64}$/.test(b.token))return res.status(400).json({error:'invalid_request'});
  const payload=JSON.stringify(b);
  if(Buffer.byteLength(payload)>900000)return res.status(400).json({error:'invalid_request'});
  try{
   const r=await fetcher(upstream,{method:'POST',headers:{'Content-Type':'application/json',Origin:canonicalOrigin},body:payload,cache:'no-store',signal:AbortSignal.timeout(10000),redirect:'error'});
   const data=await r.json();
   return res.status(r.status).json(data);
  }catch{return res.status(503).json({error:'relay_unavailable'});}
 };
}
export default makeRushRelay();
