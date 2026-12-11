import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
const server=await createServer({server:{host:'127.0.0.1',port:4195,strictPort:true}});await server.listen();let browser;
try{browser=await chromium.launch({headless:true});await mkdir('artifacts/journey-city-flags',{recursive:true});
for(const viewport of [{width:1593,height:900},{width:820,height:1180},{width:390,height:844}]){
 const context=await browser.newContext({viewport,hasTouch:true});await context.addInitScript(()=>{sessionStorage.setItem('timepalette_opening_seen_v1','true');localStorage.setItem('timepalette_ui_sound_v1','off');});
 const page=await context.newPage();page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4195/',{waitUntil:'domcontentloaded'});
 await page.locator('[data-activity="journey"]').click();
 const play=page.getByRole('button',{name:/1台で遊ぶ/});const wizard=page.getByRole('dialog',{name:'World Journey の設定'});await play.or(wizard).first().waitFor();if(await play.isVisible())await play.click();await wizard.waitFor();
 const next=wizard.getByRole('button',{name:'次へ →',exact:true});for(let i=0;i<3;i++)await next.click();
 const start=wizard.getByRole('button',{name:/^出発地：/}),goal=wizard.getByRole('button',{name:/^目的地：/});await start.click();
 const popup=page.getByRole('dialog',{name:'出発地を選択',exact:true});await popup.waitFor();
 assert.ok(await popup.locator('.wj-city-option img').count()>10);
 const search=popup.getByRole('textbox',{name:'国名・都市名で検索'});await search.fill('名古屋');
 const nagoya=popup.getByRole('button',{name:/日本 · 名古屋/});await nagoya.waitFor();await nagoya.locator('img').evaluate(img=>img.decode());
 await nagoya.click();await popup.waitFor({state:'hidden'});assert.match(await start.innerText(),/名古屋/);assert.ok(await start.locator('img').evaluate(img=>img.naturalWidth>0));
 await goal.click();const dest=page.getByRole('dialog',{name:'目的地を選択',exact:true});await dest.waitFor();await dest.getByRole('textbox').fill('名古屋');assert.equal(await dest.locator('.wj-city-option').count(),0,'start cannot also be goal');await dest.getByRole('textbox').fill('ソウル');
 const seoul=dest.getByRole('button',{name:/韓国 · ソウル/});await seoul.waitFor();await seoul.locator('img').evaluate(img=>img.decode());await page.screenshot({path:'artifacts/journey-city-flags/goal-'+viewport.width+'.png'});
 const rect=await dest.boundingBox();assert.ok(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=viewport.width+1&&rect.y+rect.height<=viewport.height+1,'menu inside viewport');
 await seoul.click();await dest.waitFor({state:'hidden'});assert.match(await goal.innerText(),/ソウル/);assert.ok(await goal.locator('img').evaluate(img=>img.naturalWidth>0));await start.click();await popup.waitFor();await page.keyboard.press('Escape');await popup.waitFor({state:'hidden'});assert.match(await start.innerText(),/名古屋/);
 await next.click();await wizard.getByRole('button',{name:/ゲーム開始/}).click();const speed=page.getByRole('button',{name:'高速移動モード',exact:true});await speed.waitFor();
 await speed.click();assert.equal(await speed.getAttribute('aria-pressed'),'true');assert.equal(await page.locator('.wj-board').getAttribute('data-travel-speed'),'fast');
 await speed.click();assert.equal(await speed.getAttribute('aria-pressed'),'false');await speed.click();
 await page.screenshot({path:'artifacts/journey-city-flags/fast-'+viewport.width+'.png'});
 const roll=page.getByRole('button',{name:/サイコロを振る/});await roll.click();await page.getByRole('dialog',{name:'サイコロ',exact:true}).waitFor();assert.equal(await speed.isDisabled(),true);await page.getByRole('dialog',{name:'サイコロ',exact:true}).waitFor({state:'hidden',timeout:5000});await page.locator('.wg-options button').first().waitFor({timeout:15000});assert.deepEqual(errors,[]);await context.close();
}
console.log('Journey flags: start/goal image flags, search, exclusion, Escape and viewport tests passed on desktop/tablet/mobile.');
}finally{await browser?.close();await server.close();}
