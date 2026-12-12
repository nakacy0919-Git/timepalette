// Read-only capability detection; never expose the private Worker URL or keys.
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({ok:false});
 const backend=process.env.MISSION_CREATOR_BACKEND==='cloudflare'?'cloudflare':'google';
 let guestSubmission=false;
 if(backend==='cloudflare'){
  const url=String(process.env.MISSION_CREATOR_CF_API_URL||'').replace(/\/$/,'');
  if(/^https:\/\/timepalette-mission-api\.timepalette-images\.workers\.dev$/.test(url)){
   try{const r=await fetch(url+'/health',{signal:AbortSignal.timeout(3500),redirect:'error'});const d=await r.json();guestSubmission=r.ok&&d.guestSubmission===true;}catch{}
  }
 }
 return res.status(200).json({ok:true,backend,guestSubmission});
}
