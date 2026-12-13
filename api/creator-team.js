import {createCipheriv,createDecipheriv,createHmac,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto';
import {isIP} from 'node:net';
import {GetObjectCommand,PutObjectCommand,DeleteObjectCommand,ListObjectsV2Command} from '@aws-sdk/client-s3';
import {createMediaClient,liveEnabled} from '../lib/r2-live-media.js';
const root='creator-team/v1/',bucket='timepalette-public-webp',uuid=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
// Leadership assignments are administrator-curated, keyed by immutable member ID.
const projectLeaderIds=new Set(['fffaebc3-4342-4eff-a021-c08f6a2f79a1','c7ee8f38-2399-4f52-9150-cfaf12a68eab','b5b34987-3d78-46d1-89cf-601febaa82cb']);
const rosterPriority=['fffaebc3-4342-4eff-a021-c08f6a2f79a1','c7ee8f38-2399-4f52-9150-cfaf12a68eab'];
function rosterCompare(a,b){
 const rank=m=>{const n=rosterPriority.indexOf(m.id);return n<0?rosterPriority.length:n;};
 const date=m=>{const n=Date.parse(m.createdAt);return Number.isFinite(n)?n:Number.MAX_SAFE_INTEGER;};
 return rank(a)-rank(b)||date(a)-date(b)||a.id.localeCompare(b.id);
}
// R2 object names are random UUIDs. Sort all approved records by their immutable
// registration timestamps before pagination; do not sort only the current R2 page.
async function orderedRoster(c){
 const members=[];let cursor='';
 do{
  const page=await list(c,'approved',cursor,100);
  for(let i=0;i<page.keys.length;i+=10){
   const batch=await Promise.all(page.keys.slice(i,i+10).map(async k=>{try{return await get(c,k);}catch(e){if(e?.$metadata?.httpStatusCode===404||e?.name==='NoSuchKey')return null;throw e;}}));
   for(const m of batch)if(m&&m.status==='approved'&&m.consent===true&&uuid.test(m.id))members.push(m);
  }
  cursor=page.next;
 }while(cursor);
 return members.sort(rosterCompare);
}
function rosterPage(members,cursor,size){
 const index=cursor?members.findIndex(m=>m.id===cursor):-1;
 // A deleted cursor should restart rather than silently skip members.
 if(cursor&&index<0)throw fault(409,'チーム一覧が更新されました。ページを再読み込みしてください。');
 const start=index+1,items=members.slice(start,start+size);
 return {members:items.map(publicProfile),next:start+size<members.length?items[items.length-1].id:''};
}
const fault=(status,message)=>Object.assign(new Error(message),{status});
const check=(v,status,msg)=>{if(!v)throw fault(status,msg);};
const secret=()=>String(process.env.MISSION_CREATOR_CF_API_SECRET||'');
function key(){return createHmac('sha256',secret()).update('creator-team-encryption-v1').digest();}
function seal(x){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key(),iv);const body=Buffer.concat([cipher.update(JSON.stringify(x),'utf8'),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),body]);}
function unseal(b){const d=createDecipheriv('aes-256-gcm',key(),b.subarray(0,12));d.setAuthTag(b.subarray(12,28));return JSON.parse(Buffer.concat([d.update(b.subarray(28)),d.final()]).toString('utf8'));}
const storageKey=(state,id)=>root+state+'/'+id+'.bin';
async function get(c,k){const r=await c.send(new GetObjectCommand({Bucket:bucket,Key:k}));check(Number(r.ContentLength)<=500000,502,'データが大きすぎます。');const data=unseal(Buffer.from(await r.Body.transformToByteArray()));Object.defineProperty(data,'_etag',{value:r.ETag,enumerable:false});return data;}
async function put(c,k,data,once=false,etag=''){await c.send(new PutObjectCommand({Bucket:bucket,Key:k,Body:seal(data),ContentType:'application/octet-stream',CacheControl:'no-store',...(once?{IfNoneMatch:'*'}:etag?{IfMatch:etag}:{})}));}
async function replace(c,k,current,data){check(typeof current._etag==='string'&&current._etag.length>0,503,'更新情報を確認できません。');try{await put(c,k,data,false,current._etag);}catch(e){if([409,412].includes(e?.$metadata?.httpStatusCode))throw fault(409,'内容が更新されています。再読み込みしてください。');throw e;}}
function editHash(id,token){return createHmac('sha256',secret()).update('creator-team-edit-v1|'+id+'|'+token).digest('hex');}
function newEditCredential(id){const token=randomBytes(32).toString('hex');return {token,hash:editHash(id,token)};}
function validEdit(current,token){if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token)||!(/^[a-f0-9]{64}$/).test(current.editHash||''))return false;return timingSafeEqual(Buffer.from(current.editHash,'hex'),Buffer.from(editHash(current.id,token),'hex'));}
function publicProfile({id,name,country,school,bio,website,photo,photoMime}){return {id,name,country,school,bio,website,photo,photoMime,role:projectLeaderIds.has(id)?'Project Leader':'Global Creator'};}
function adminProfile(m){return {...publicProfile(m),status:m.status,consent:m.consent,hasEditKey:!!m.editHash,version:m._etag,draft:m.editDraft?{...publicProfile({...m.editDraft,id:m.id}),submittedAt:m.editDraft.submittedAt}:null};}
async function list(c,prefix,token,limit=12){const r=await c.send(new ListObjectsV2Command({Bucket:bucket,Prefix:root+prefix+'/',MaxKeys:limit,...(token?{ContinuationToken:token}:{})}));return {keys:(r.Contents||[]).map(x=>x.Key).filter(x=>x.endsWith('.bin')),next:r.NextContinuationToken||''};}
function fields(p){const field=(k,n)=>String(p[k]||'').trim().replace(/[\u0000-\u001f<>]/g,'').slice(0,n);const name=field('name',60),country=field('country',80);check(name.length>=2&&country&&p.consent===true,400,'名前・国・掲載同意を確認してください。');let website='';if(p.website){try{const u=new URL(String(p.website));check(u.protocol==='https:'&&!u.username&&!u.password&&u.href.length<=500,400,'プロフィールURLはHTTPSにしてください。');website=u.href;}catch{throw fault(400,'プロフィールURLはHTTPSにしてください。');}}
 const photo=String(p.photo||'');let photoMime='';if(photo){check(photo.length<=200000&&/^[A-Za-z0-9+/]+={0,2}$/.test(photo),400,'写真は150KB以下にしてください。');const b=Buffer.from(photo,'base64');check(b.length>=20&&b.length<=150000,400,'写真のサイズを確認してください。');if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')photoMime='image/webp';else if(b[0]===255&&b[1]===216&&b[2]===255&&b[b.length-2]===255&&b[b.length-1]===217)photoMime='image/jpeg';else throw fault(400,'写真の形式を確認してください。');}
 return {name,country,school:field('school',100),bio:field('bio',400),website,photo,photoMime,consent:true};}
async function admin(session){check(typeof session==='string'&&/^[a-f0-9]{64}$/i.test(session),401,'管理者ログインが必要です。');const url=String(process.env.MISSION_CREATOR_CF_API_URL||'').replace(/\/$/,'');check(/^https:\/\/timepalette-mission-api\.timepalette-images\.workers\.dev$/.test(url)&&secret().length>=48,503,'管理者認証を利用できません。');const r=await fetch(url+'/private',{method:'POST',headers:{'Content-Type':'application/json','X-TP-Bridge':secret()},body:JSON.stringify({action:'listTeachers',session}),signal:AbortSignal.timeout(10000),redirect:'error'});const b=await r.json();check(r.ok&&b.ok===true,403,'管理者権限が必要です。');}
function origin(req){const host=String(req.headers.host||'');check(['timepalette.pic-speak-story.com','timepalette.vercel.app'].includes(host)&&req.headers.origin==='https://'+host,403,'公式サイトから操作してください。');}
async function quota(c,ip){const date=new Date().toISOString().slice(0,10);const daily=await c.send(new ListObjectsV2Command({Bucket:bucket,Prefix:root+'quota/'+date+'/',MaxKeys:60}));check((daily.KeyCount||0)<60,429,'本日の申請受付上限です。');const digest=createHmac('sha256',secret()).update('creator-team-quota|'+ip).digest('hex');for(let i=0;i<3;i++){try{await put(c,root+'quota/'+date+'/'+digest+'-'+i+'.bin',{date},true);return;}catch(e){if(![409,412].includes(e?.$metadata?.httpStatusCode))throw e;}}throw fault(429,'本日の申請回数上限です。');}
export default async function handler(req,res){res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');let c;
 try{check(liveEnabled()&&secret().length>=48,503,'チーム登録サービスは準備中です。');c=createMediaClient();
  if(req.method==='GET'){const cursor=String(req.query?.cursor||'');check(cursor.length<=2048,400,'ページを確認してください。');const size=Number(req.query?.size||11);check([3,5,7,9,11].includes(size),400,'ページサイズを確認してください。');check(!cursor||uuid.test(cursor),400,'ページを再読み込みしてください。');const members=await orderedRoster(c);return res.status(200).json({ok:true,...rosterPage(members,cursor,size)});}
  check(req.method==='POST',405,'POST only');origin(req);const b=req.body;check(b&&typeof b==='object'&&!Array.isArray(b)&&JSON.stringify(b).length<=210000,400,'入力サイズを確認してください。');
  if(b.action==='apply'){check(!b.trap,400,'入力内容を確認してください。');const profile=fields(b);const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'').trim();check(isIP(ip),403,'投稿元を確認できません。');await quota(c,ip);const id=randomUUID(),credential=newEditCredential(id);await put(c,storageKey('pending',id),{...profile,id,status:'pending',editHash:credential.hash,createdAt:new Date().toISOString()},true);return res.status(201).json({ok:true,id,editToken:credential.token,photoSaved:!!profile.photo});}
  if(b.action==='editLoad'||b.action==='editSubmit'){
   check(uuid.test(String(b.id||''))&&typeof b.editToken==='string'&&/^[a-f0-9]{64}$/.test(b.editToken),403,'編集リンクを確認してください。');
   const k=storageKey('approved',b.id);let current;
   try{current=await get(c,k);}catch(e){if(e?.$metadata?.httpStatusCode===404||e?.name==='NoSuchKey')throw fault(403,'編集リンクを確認してください。承認前は編集できません。');throw e;}
   check(current.status==='approved'&&current.consent===true&&validEdit(current,b.editToken),403,'編集リンクを確認してください。承認前は編集できません。');
   if(b.action==='editLoad')return res.status(200).json({ok:true,profile:publicProfile({...current,...(current.editDraft||{}),id:current.id}),version:current._etag,waiting:!!current.editDraft});
   check(b.version===current._etag,409,'プロフィールが更新されています。再読み込みしてください。');
   const profile=fields({...b.profile,photo:b.profile?.photo===undefined?(current.editDraft||current).photo:b.profile.photo});
   await replace(c,k,current,{...current,editDraft:{...profile,submittedAt:new Date().toISOString()}});
   return res.status(200).json({ok:true,waiting:true,photoSaved:!!profile.photo});
  }
  await admin(b.session);
  if(b.action==='adminMembers'){
   const cursor=String(b.cursor||'');check(cursor.length<=2048,400,'ページを確認してください。');const page=await list(c,'approved',cursor,6);const members=await Promise.all(page.keys.map(k=>get(c,k)));return res.status(200).json({ok:true,members:members.filter(m=>m.status==='approved'&&m.consent===true).map(adminProfile),next:page.next});
  }
  if(b.action==='list'){const cursor=String(b.cursor||'');check(cursor.length<=2048,400,'ページを確認してください。');const page=await list(c,'pending',cursor,12);const applications=await Promise.all(page.keys.map(k=>get(c,k)));return res.status(200).json({ok:true,applications:applications.map(adminProfile),next:page.next});}
  check(uuid.test(String(b.id||'')),400,'申請IDを確認してください。');const id=b.id;
  if(['issueEditLink','approveEdit','rejectEdit'].includes(b.action)){
   const k=storageKey('approved',id),current=await get(c,k);check(current.status==='approved'&&current.consent===true,409,'掲載状態を確認してください。');
   check(b.version===current._etag,409,'内容が更新されています。再読み込みしてください。');
   if(b.action==='issueEditLink'){check(!current.editDraft,409,'先に修正申請を承認または却下してください。');const credential=newEditCredential(id);await replace(c,k,current,{...current,editHash:credential.hash});return res.status(200).json({ok:true,editToken:credential.token});}
   check(!!current.editDraft,409,'修正申請がありません。');const {editDraft,...rest}=current;
   const next=b.action==='approveEdit'?{...rest,...fields(editDraft),updatedAt:new Date().toISOString()}:rest;
   await replace(c,k,current,next);return res.status(200).json({ok:true});
  }
  if(b.action==='updatePhoto'){
   check(['pending','approved'].includes(b.state)&&b.photoConsent===true&&typeof b.photo==='string'&&b.photo.length>0,400,'掲載同意・写真・対象を確認してください。');
   const k=storageKey(b.state,id),current=await get(c,k);
   check(current.id===id&&current.status===b.state&&current.consent===true,409,'申請状態を再確認してください。');
   check(!current.editDraft,409,'先に修正申請を承認または却下してください。');const {photo,photoMime}=fields({...current,photo:b.photo});
   await replace(c,k,current,{...current,photo,photoMime,updatedAt:new Date().toISOString()});
   return res.status(200).json({ok:true});
  }
  if(b.action==='approve'||b.action==='reject'){const pending=await get(c,storageKey('pending',id));check(pending.status==='pending'&&pending.consent===true,409,'申請状態を確認してください。');if(b.action==='approve'){await put(c,storageKey('approved',id),{...pending,status:'approved'},true);}await c.send(new DeleteObjectCommand({Bucket:bucket,Key:storageKey('pending',id)}));return res.status(200).json({ok:true});}
  if(b.action==='remove'){await c.send(new DeleteObjectCommand({Bucket:bucket,Key:storageKey('approved',id)}));return res.status(200).json({ok:true});}
  throw fault(400,'操作を確認してください。');
 }catch(e){const status=e.status||503;if(status>=500)console.warn('creator-team storage operation failed',{action:['editLoad','editSubmit','apply','updatePhoto','approveEdit','issueEditLink'].includes(req.body?.action)?req.body.action:'other',status,upstreamStatus:Number(e?.$metadata?.httpStatusCode)||null,errorType:String(e?.name||'Error').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,60)});return res.status(status).json({ok:false,error:e.status?e.message:'チーム登録サービスに接続できません。'});}finally{c?.destroy?.();}
}
