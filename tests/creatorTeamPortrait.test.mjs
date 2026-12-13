import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import * as crypto from 'node:crypto';
import {isIP} from 'node:net';
const api=readFileSync(new URL('../api/creator-team.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace('export default async function handler','async function handler');
const page=readFileSync(new URL('../public/creator-team-page.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../public/creator-team.html',import.meta.url),'utf8');
const fixtureWebp=Buffer.from('524946461000000057454250565038200400000000000000','hex').toString('base64');
const fixtureJpeg=Buffer.from('ffd8ffe000104a46494600010100000100010000ffd9','hex').toString('base64');
function harness(){
 const store=new Map();let revision=0;
 class GetObjectCommand{constructor(input){this.input=input;}}
 class PutObjectCommand{constructor(input){this.input=input;}}
 class DeleteObjectCommand{constructor(input){this.input=input;}}
 class ListObjectsV2Command{constructor(input){this.input=input;}}
 const err=status=>Object.assign(new Error('mock storage failure'),{$metadata:{httpStatusCode:status}});
 const client={async send(command){const p=command.input;
  if(command instanceof GetObjectCommand){const obj=store.get(p.Key);if(!obj)throw err(404);return {ContentLength:obj.body.length,ETag:obj.etag,Body:{transformToByteArray:async()=>obj.body}};}
  if(command instanceof PutObjectCommand){const obj=store.get(p.Key);if(p.IfNoneMatch==='*'&&obj)throw err(412);if(p.IfMatch&&obj?.etag!==p.IfMatch)throw err(412);store.set(p.Key,{body:Buffer.from(p.Body),etag:'"'+(++revision)+'"'});return {};}
  if(command instanceof DeleteObjectCommand){store.delete(p.Key);return {};}
  const keys=[...store.keys()].filter(k=>k.startsWith(p.Prefix)).sort();return {Contents:keys.slice(0,p.MaxKeys).map(Key=>({Key})),KeyCount:Math.min(keys.length,p.MaxKeys)};
 },destroy(){}};
 const sandbox={...crypto,isIP,Buffer,URL,AbortSignal,console,GetObjectCommand,PutObjectCommand,DeleteObjectCommand,ListObjectsV2Command,createMediaClient:()=>client,liveEnabled:()=>true,process:{env:{MISSION_CREATOR_CF_API_SECRET:'test-only-secret'.repeat(4),MISSION_CREATOR_CF_API_URL:'https://timepalette-mission-api.timepalette-images.workers.dev'}},fetch:async(_url,opts)=>({ok:JSON.parse(opts.body).session==='a'.repeat(64),json:async()=>({ok:JSON.parse(opts.body).session==='a'.repeat(64)})})};
 const handler=vm.runInNewContext(api+'\nhandler;',sandbox);
 const call=async(body,method='POST')=>{let status=200,data;const res={setHeader(){},status(n){status=n;return this;},json(x){data=x;return this;}};await handler({method,body,query:{size:'11'},headers:{host:'timepalette.pic-speak-story.com',origin:'https://timepalette.pic-speak-story.com','x-vercel-forwarded-for':'192.0.2.1'}},res);return {status,data};};
 return {call};
}
test('teacher edit link persists a photo draft, preserves old public profile, approves, and rejects stale or foreign edits',async()=>{
 const {call}=harness(),session='a'.repeat(64);
 const profile={name:'Test Teacher',country:'Japan',school:'School',bio:'',website:'',consent:true};
 const created=await call({action:'apply',...profile,photo:fixtureWebp});assert.equal(created.status,201);assert.equal(created.data.photoSaved,true);
 const {id,editToken}=created.data;
 assert.equal((await call({action:'approve',session,id})).status,200);
 const load=await call({action:'editLoad',id,editToken});assert.equal(load.status,200);assert.equal(load.data.profile.photo,fixtureWebp);
 const edit=await call({action:'editSubmit',id,editToken,version:load.data.version,profile:{...profile,photo:fixtureJpeg}});assert.equal(edit.status,200);assert.equal(edit.data.photoSaved,true);
 const old=await call(undefined,'GET');assert.equal(old.data.members[0].photo,fixtureWebp);assert.equal(old.data.members[0].editDraft,undefined);
 assert.equal((await call({action:'editLoad',id,editToken:'0'.repeat(64)})).status,403);
 assert.equal((await call({action:'editSubmit',id,editToken,version:load.data.version,profile})).status,409);
 const list=await call({action:'adminMembers',session});assert.equal(list.data.members[0].draft.photo,fixtureJpeg);
 assert.equal(list.data.members[0].draft.photoMime,'image/jpeg');
 assert.equal((await call({action:'approveEdit',id,session,version:list.data.members[0].version})).status,200);
 const updated=await call(undefined,'GET');assert.equal(updated.data.members[0].photo,fixtureJpeg);assert.equal(updated.data.members[0].photoMime,'image/jpeg');
 const again=await call({action:'editLoad',id,editToken});assert.equal(again.status,200);assert.equal(again.data.waiting,false);
 const removal=await call({action:'editSubmit',id,editToken,version:again.data.version,profile:{...profile,photo:''}});assert.equal(removal.status,200);assert.equal(removal.data.photoSaved,false);
 const review=await call({action:'adminMembers',session});assert.equal((await call({action:'rejectEdit',id,session,version:review.data.members[0].version})).status,200);
 assert.equal((await call(undefined,'GET')).data.members[0].photo,fixtureJpeg);
});
test('portrait file validation, canvas WebP/JPEG fallback and error state controls',async()=>{
 const src=page.slice(page.indexOf('const portraitAccept='),page.indexOf("const form=$('join-form')"));
 let preferWebp=true,decode=true;
 class FakeImage{naturalWidth=100;naturalHeight=150;set src(_){queueMicrotask(()=>decode?this.onload?.():this.onerror?.());}}
 const canvas={getContext:()=>({fillRect(){},drawImage(){}}),toDataURL:mime=>mime==='image/webp'&&!preferWebp?'data:image/png;base64,AAAA':'data:'+mime+';base64,'+(mime==='image/webp'?fixtureWebp:fixtureJpeg)};
 const ctx={URL:{createObjectURL:()=> 'blob:mock',revokeObjectURL(){}},Image:FakeImage,setTimeout,clearTimeout,document:{createElement:()=>canvas}};
 const f=vm.runInNewContext(src+'\n({encodePortrait,isPortraitFile});',ctx);
 for(const [name,type] of [['a.jpg','image/jpeg'],['a.png','image/png'],['a.webp','image/webp'],['a.HEIC',''],['a.heif','image/heif']])assert.equal(f.isPortraitFile({name,type,size:123}),true);
 assert.equal(f.isPortraitFile({name:'a.svg',type:'image/svg+xml',size:12}),false);
 assert.equal((await f.encodePortrait({name:'a.heic',type:'image/heic',size:100})).photoMime,'image/webp');
 preferWebp=false;assert.equal((await f.encodePortrait({name:'a.png',type:'image/png',size:100})).photoMime,'image/jpeg');
 decode=false;await assert.rejects(f.encodePortrait({name:'a.heic',type:'image/heic',size:100}),/HEIC/);
 for(const id of ['join-photo-status','join-photo-clear','edit-photo-status','edit-photo-clear'])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(page.includes('editBusy||editProcessing||editPhotoError||!editCred||!editVersion'));
 assert.ok(page.includes('processing||joinPhotoError||joinBusy'));
});
