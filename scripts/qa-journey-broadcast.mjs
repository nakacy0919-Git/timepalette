import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import {createRoom,roomRequest} from '../lib/journey-relay-core.js';
const server=await createServer({server:{host:'127.0.0.1',port:4195,strictPort:true}});await server.listen();
let browser,record=null;const code='719938';const errors=[];
try{
 browser=await chromium.launch({headless:true});await mkdir('artifacts/journey-broadcast',{recursive:true});
 const setup=async(viewport)=>{const ctx=await browser.newContext({viewport,hasTouch:viewport.width<1000});await ctx.addInitScript(()=>{sessionStorage.setItem('timepalette_opening_seen_v1','true');localStorage.setItem('timepalette_ui_sound_v1','off');});const page=await ctx.newPage();page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));
 const relay=async route=>{const b=route.request().postDataJSON();let out;if(b.op==='create'){record=createRoom(code,b.token,b.teamCount,Date.now(),b.hostPlays!==false,b.dynamic===true);out={status:201,data:{ok:true,code,role:'host',team:null,status:'ready',people:[],teamCount:record.teamCount,hostPlays:record.hostPlays,dynamic:record.dynamic,locked:false}};}else{out=roomRequest(record,b);if(out.record)record=out.record;}await route.fulfill({status:out.status,contentType:'application/json',body:JSON.stringify(out.data)});};
 await page.route('**/api/journey-room',relay);await page.route('**/room',relay);await page.goto('http://127.0.0.1:4195/',{waitUntil:'domcontentloaded'});await page.locator('[data-activity="journey"]').click();await page.getByRole('button',{name:/複数端末で遊ぶ/}).click();return page;};
 const host=await setup({width:1593,height:900});await host.getByRole('button',{name:/ホストになる/}).click();const wizard=host.getByRole('dialog',{name:'World Journey の設定'});await wizard.waitFor();const next=wizard.getByRole('button',{name:'次へ →',exact:true});
 for(let i=0;i<4;i++)await next.click();
 await wizard.getByRole('button',{name:/端末対戦ルームを作成/}).click();await host.getByText(/参加受付中/).waitFor();
 const guests=await Promise.all([setup({width:820,height:1180}),setup({width:820,height:1180})]);
 for(let i=0;i<guests.length;i++){const p=guests[i];await p.getByRole('button',{name:/ルームに参加/}).click();await p.getByLabel('ルームコード').fill(code);await p.locator('.wj-join-mascots button').nth(i).click();await p.getByRole('button',{name:/接続する/}).click();await p.getByText(/で参加しました/).waitFor();}
 await host.getByRole('button',{name:/全員でゲーム開始/}).click();await host.locator('.wj-live-board').waitFor();await host.locator('.wj-live-team').nth(1).waitFor();assert.equal(await host.locator('.wj-live-world svg.wj-live-map').count(),1);assert.equal(await host.locator('.wj-atlas-node').count(),0);await host.locator('.wj-live-region header button').first().click();await host.locator('.wj-live-expanded').waitFor();await host.screenshot({path:'artifacts/journey-broadcast/expanded.png'});await host.getByRole('button',{name:/閉じる/}).click();await host.locator('.wj-live-expanded').waitFor({state:'hidden'});await host.screenshot({path:'artifacts/journey-broadcast/overview.png'});
 await Promise.all(guests.map(p=>p.getByRole('button',{name:/サイコロを振る/}).waitFor()));await Promise.all(guests.map(p=>p.getByRole('button',{name:/サイコロを振る/}).click()));await Promise.all(guests.map(p=>p.locator('.wg-options button').first().waitFor({timeout:60000})));
 const times=await Promise.all(guests.map(async p=>{const started=Date.now();await p.locator('.wg-options button').first().click();await p.locator('.wj-reward-panel').waitFor({timeout:12000});return Date.now()-started;}));console.log('Mock relay answer-to-review milliseconds:',times.join(', '));assert.ok(times.every(t=>t<10000));await host.getByText('解説中',{exact:true}).first().waitFor();assert.deepEqual(errors,[]);console.log('PASS: host + two independent tablet sessions, grouped map, enlargement and parallel answers');
}finally{await browser?.close();await server.close();}
