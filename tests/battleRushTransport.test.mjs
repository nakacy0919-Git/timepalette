import test from 'node:test';
import assert from 'node:assert/strict';
import {createRushTransport} from '../src/utils/battleRushTransport.js';
import {makeRushRelay} from '../api/battle-rush-relay.js';
const endpoint='https://worker.example';
const good=()=>Response.json({code:'123456',view:{}});
const health=()=>Response.json({transport:'cloudflare-rush-v1'});
test('blocked cross-origin health selects same-origin route before creation, and all room actions stay there',async()=>{
 const calls=[];
 const t=createRushTransport(endpoint,async(url,opts)=>{calls.push([url,opts.method]);if(url.endsWith('/health'))throw TypeError('Failed to fetch');return good();});
 await t.request({type:'create'});await t.request({type:'join'});await t.request({type:'view'});
 assert.equal(t.usingRelay,true);
 assert.deepEqual(calls.map(x=>x[0]),[endpoint+'/health','/api/battle-rush-relay','/api/battle-rush-relay','/api/battle-rush-relay']);
});
test('healthy direct route remains preferred; an HTTP application error does not replay',async()=>{
 const calls=[];const t=createRushTransport(endpoint,async(url)=>{calls.push(url);return url.endsWith('/health')?health():Response.json({error:'room_unavailable'},{status:404});});
 await assert.rejects(t.request({type:'join'}),e=>e.status===404);
 assert.equal(t.usingRelay,false);assert.deepEqual(calls,[endpoint+'/health',endpoint+'/room']);
});
test('blocked read falls back; ambiguous mutation is never automatically replayed',async()=>{
 const calls=[];const t=createRushTransport(endpoint,async(url)=>{calls.push(url);if(url===endpoint+'/room')throw TypeError('Failed to fetch');return good();});
 await assert.rejects(t.request({type:'answer'}),/通信経路/);
 assert.deepEqual(calls,[endpoint+'/room']);await t.request({type:'view'});
 assert.equal(calls.at(-1),'/api/battle-rush-relay');
 const t2=createRushTransport(endpoint,async(url)=>{if(url===endpoint+'/room')throw TypeError();return good();});
 await t2.request({type:'view'});assert.equal(t2.usingRelay,true);
});
test('relay forwards to fixed worker, does not leak tokens in URL, rejects cross-origin and invalid requests',async()=>{
 const calls=[];const relay=makeRushRelay(async(url,opts)=>{calls.push([url,opts]);return Response.json({code:'123456'},{status:201});});
 const res=()=>({headers:{},setHeader(k,v){this.headers[k]=v;},status(s){this.code=s;return this;},json(b){this.body=b;return this;}});
 const b={type:'create',token:'a'.repeat(64),deck:[]};
 const req={method:'POST',headers:{origin:'https://timepalette.pic-speak-story.com',host:'timepalette.pic-speak-story.com'},body:b};
 let r=res();await relay(req,r);assert.equal(r.code,201);assert.equal(calls[0][0],'https://timepalette-battle-rush-api.nakacy0919.workers.dev/room');assert.deepEqual(JSON.parse(calls[0][1].body),b);assert.equal(r.headers['Cache-Control'],'private, no-store');
 r=res();await relay({...req,headers:{...req.headers,origin:'https://evil.example'}},r);assert.equal(r.code,403);
 r=res();await relay({...req,body:{}},r);assert.equal(r.code,400);assert.equal(calls.length,1);
});
