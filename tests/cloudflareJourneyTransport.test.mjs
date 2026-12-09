import test from 'node:test';
import assert from 'node:assert/strict';
import {journeyRequest} from '../cloudflare/timepalette-journey-api/src/service.js';
import {roomSignalUrl} from '../src/utils/roomSignalClient.js';
import {socketCredential} from '../cloudflare/shared/roomSignals.js';
const host='a'.repeat(64),guest='b'.repeat(64),stranger='c'.repeat(64),code='123456',now=1000;
test('Cloudflare journey preserves create/join/auth/close and expiry',()=>{
 const created=journeyRequest(null,code,{op:'create',token:host,teamCount:2,hostPlays:true},now);
 assert.equal(created.status,201);
 assert.equal(journeyRequest(created.record,code,{op:'create',token:host,teamCount:2},now).status,409);
 const joined=journeyRequest(created.record,code,{op:'join',token:guest,name:'Team A'},now);
 assert.equal(joined.status,200);
 const approved=journeyRequest(joined.record,code,{op:'approve',token:host,id:joined.record.people[0].id},now);
 assert.equal(approved.record.people[0].approved,true);
 assert.equal(journeyRequest(approved.record,code,{op:'poll',token:stranger},now).status,403);
 assert.equal(journeyRequest(approved.record,code,{op:'poll',token:guest},now).data.team,1);
 assert.equal(journeyRequest(approved.record,code,{op:'poll',token:guest},approved.record.expires).status,404);
 assert.equal(journeyRequest(approved.record,code,{op:'close',token:host},now).record.closed,true);
});
test('signal URL validates origin and never includes credentials',()=>{
 assert.equal(roomSignalUrl('https://example.com',code),'wss://example.com/rooms/123456/signal');
 assert.equal(roomSignalUrl('https://example.com','DEADBEEF'),'wss://example.com/rooms/DEADBEEF/signal');
 assert.equal(roomSignalUrl('https://user:pass@example.com',code),null);
 assert.equal(roomSignalUrl('http://example.com',code),null);
 assert.equal(roomSignalUrl('https://example.com','invalid'),null);
});
test('socket credential requires protocol and valid token',()=>{
 const req=new Request('https://example.com',{headers:{'Sec-WebSocket-Protocol':'timepalette-v1, auth.'+host}});
 assert.equal(socketCredential(req,s=>s===host),host);
 assert.equal(socketCredential(req,s=>s===guest),null);
});
