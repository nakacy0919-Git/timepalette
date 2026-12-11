import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
const report=[];
try{
 for(const [name,width,height,mobile] of [['desktop',1440,900,false],['phone',390,844,true]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{sessionStorage.setItem('timepalette_opening_seen_v1','true');});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.getByTestId('home-theme-song').click({timeout:30000});
  const panel=page.locator('.tp-song-lines');
  const rows=page.locator('.tp-song-karaoke-line');
  await rows.first().waitFor();
  const initial=await panel.evaluate(p=>({top:p.scrollTop,first:p.querySelector('.tp-song-karaoke-line').getBoundingClientRect().top-p.getBoundingClientRect().top}));
  assert.ok(initial.top<2&&initial.first<12,JSON.stringify(initial));
  await page.getByRole('button',{name:'再生',exact:true}).click();
  await page.waitForFunction(()=>{const a=document.querySelector('.tp-song-player audio');return a&&!a.paused&&a.currentTime>.15;},{},{timeout:20000});
  await page.waitForFunction(()=>document.querySelector('.tp-song-karaoke-line.is-current')?.textContent.includes('TimePalette'),{},{timeout:5000});
  const actualDuration=await page.locator('.tp-song-player audio').evaluate(a=>a.duration);
  const check=async(time,expected,center=true)=>{
   await page.locator('.tp-song-player audio').evaluate((a,t)=>{a.currentTime=t;},time);
   await page.waitForFunction(v=>{const r=document.querySelector('.tp-song-karaoke-line.is-current');return r&&r.querySelector('[lang=en]')?.textContent.includes(v);},expected,{timeout:8000});
   await page.waitForFunction(()=>{const p=document.querySelector('.tp-song-lines'),r=p.querySelector('.is-current');if(!r)return false;const a=p.getBoundingClientRect(),b=r.getBoundingClientRect();return Math.abs((b.top+b.bottom)/2-(a.top+a.bottom)/2)<8;},{},{timeout:8000});
   const out=await panel.evaluate(p=>{const r=p.querySelector('.is-current'),a=p.getBoundingClientRect(),b=r.getBoundingClientRect();return {scroll:p.scrollTop,error:Math.abs((b.top+b.bottom)/2-(a.top+a.bottom)/2),color:getComputedStyle(r.querySelector('[lang=en]')).color};});
   assert.ok(out.scroll>0&&out.error<8);assert.notEqual(out.color,'rgba(0, 0, 0, 0)');
   return out;
  };
  const mid=await check(43.5,'TimePalette');
  await page.getByRole('button',{name:'歌詞を拡大'}).click();
  const expanded=await check(55.8,'Side by side');
  await page.getByRole('button',{name:'通常表示'}).click();
  await page.locator('.tp-song-player audio').evaluate(a=>{a.currentTime=0;});
  await page.waitForFunction(()=>document.querySelector('.tp-song-lines').scrollTop<2);
  assert.deepEqual(errors,[]);
  report.push({name,actualDuration,initial,mid,expanded,errors});
  await page.close();
 }
 console.log('KARAOKE_BROWSER_QA='+JSON.stringify(report));
}finally{await browser.close();}
