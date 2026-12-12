import {chromium} from '@playwright/test';import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});const result=[];
try{for(const [width,height] of [[320,640],[390,844],[768,1024],[1024,768],[1440,900]]){
 const page=await browser.newPage({viewport:{width,height}});await page.addInitScript(()=>sessionStorage.setItem('timepalette_opening_seen_v1','true'));await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
 const song=page.getByTestId('home-theme-song');await song.waitFor();await page.locator('.tp-home-brand-bar>img').evaluate(i=>i.decode());
 const g=await page.evaluate(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width,h:r.height}};return {logo:rect('.tp-home-brand-bar>img'),song:rect('.tp-home-song-link'),qr:rect('.tp-home-qr'),tools:rect('.tp-home-tools-menu'),hero:rect('.tp-home-hero'),viewport:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth}});
 const overlap=(a,b)=>Math.min(a.r,b.r)-Math.max(a.l,b.l)>1&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>1;
 for(const x of ['song','qr','tools']){assert.ok(!overlap(g.logo,g[x]),JSON.stringify(g));assert.ok(g[x].l>=0&&g[x].r<=width+.5&&g[x].h>=44,JSON.stringify(g));}
 assert.ok(!overlap(g.song,g.qr)&&!overlap(g.song,g.tools)&&!overlap(g.qr,g.tools),JSON.stringify(g));assert.ok(g.hero.t>=Math.max(g.logo.b,g.song.b,g.qr.b,g.tools.b)-1,JSON.stringify(g));
 await page.getByTestId('home-qr-button').click();await page.getByTestId('home-qr-dialog').waitFor();await page.getByRole('button',{name:'QRコードを閉じる'}).click();
 await page.getByRole('button',{name:'ツール',exact:true}).click();await page.getByText('TIMEPALETTE TOOLS',{exact:true}).waitFor();await page.getByRole('button',{name:'ツール',exact:true}).click();
 await song.click();await page.locator('.tp-song-title h1').waitFor();assert.equal(await page.locator('.tp-song-title h1').textContent(),'Color Your World');
 result.push({width,height,logoOverlap:false,geometry:g,qr:true,tools:true,themeSong:true});await page.close();
}console.log('HOME_NAV_QA='+JSON.stringify(result));}finally{await browser.close();}
