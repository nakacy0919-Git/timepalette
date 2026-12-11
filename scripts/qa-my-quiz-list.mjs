import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
const server=await createServer({server:{host:'127.0.0.1',port:4193,strictPort:true}});
await server.listen();
let browser;
try{
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:1366,height:850},{width:820,height:1180},{width:390,height:844}]){
  const context=await browser.newContext({viewport});
  await context.addInitScript(()=>{sessionStorage.setItem('timepalette_opening_seen_v1','true');localStorage.setItem('timepalette_ui_sound_v1','off');});
  const page=await context.newPage();page.setDefaultTimeout(25000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:4193/',{waitUntil:'domcontentloaded'});
  const open=async()=>{await page.getByRole('button',{name:'ツール',exact:true}).click();await page.getByRole('button',{name:/My Quiz List/}).click();await page.locator('.mql-shell').waitFor();};
  await open();
  await page.getByPlaceholder('例：ネパール国際理解').fill('QA list');await page.getByRole('button',{name:'＋ 作成',exact:true}).click();
  await page.getByLabel('写真・出題可否').selectOption('playable');
  await page.getByRole('button',{name:'表示中を選択',exact:true}).click();
  await page.getByRole('button',{name:'＋ 選択を登録',exact:true}).click();
  await page.getByRole('button',{name:'マイリスト',exact:true}).click();
  const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('timepalette.myQuizLists.v1')));
  assert.equal(data.length,1);assert.ok(data[0].questionIds.length>0);assert.equal(new Set(data[0].questionIds).size,data[0].questionIds.length);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no page horizontal overflow');
  await page.reload({waitUntil:'domcontentloaded'});await open();
  await page.getByRole('button',{name:'マイリスト',exact:true}).click();
  assert.ok(await page.getByRole('heading',{name:'QA list',exact:true}).isVisible());
  await page.getByRole('button',{name:/World Shuffle →/}).click();
  await page.locator('.mql-source select').first().waitFor();
  assert.equal(await page.locator('.mql-source select').first().inputValue(),data[0].id);
  assert.ok(await page.locator('.mql-source').first().innerText().then(s=>s.includes('リスト外の問題は出題しません')));
  assert.deepEqual(errors,[]);
  await context.close();
 }
 console.log('My Quiz List: desktop, tablet and mobile creation, storage, reload and launch passed');
}finally{await browser?.close();await server.close();}
