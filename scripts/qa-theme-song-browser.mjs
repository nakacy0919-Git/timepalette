import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
const report=[];
try{
 for(const [name,width,height,mobile] of [['desktop',1440,900,false],['phone',390,844,true],['compact-phone',360,640,true],['tablet',820,1180,false]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{sessionStorage.setItem('timepalette_opening_seen_v1','true');});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.getByTestId('home-theme-song').click({timeout:30000});
  const panel=page.locator('.tp-song-lines');
  const rows=page.locator('.tp-song-karaoke-line');
  await rows.first().waitFor();
  assert.equal(await rows.count(),28);
  assert.equal(await rows.first().locator('[lang=en]').count(),1);
  assert.equal(await rows.first().locator('[lang=ja]').count(),1);
  assert.equal(await page.locator('.tp-song-language').count(),0);
  assert.equal(await page.getByRole('button',{name:'リピート'}).getAttribute('aria-pressed'),'true');
  const globe=page.getByTestId('theme-photo-globe');
  assert.equal(await globe.locator('img').count(),mobile?44:70);
  const spot=page.getByTestId('theme-country-spotlight');
  const initialCountry=await spot.getAttribute('data-country');
  assert.ok(initialCountry);
  await page.waitForFunction(()=>[...document.querySelectorAll('.tp-promo-tile img')].every(i=>i.complete&&i.naturalWidth>0),{},{timeout:25000});
  assert.equal(await page.locator('.tp-promo-meteors i').count(),5);
  assert.equal(await page.locator('.tp-promo-world-message small').count(),0);
  assert.equal(await page.locator('.tp-promo-stars i').count(),70);
  assert.equal(await page.locator('.tp-promo-world-message strong').textContent(),'197');
  const geometry=await page.evaluate(()=>{
   const q=s=>document.querySelector(s).getBoundingClientRect();
   const p=q(matchMedia('(max-width:650px) and (orientation:portrait)').matches?'.tp-song-transport':'.tp-song-player'),b=q('.tp-song-play'),home=q('.tp-song-back'),full=q('.tp-song-fullscreen'),lyrics=q('.tp-song-lyrics'),title=q('.tp-song-title');
   return {playCenterError:Math.abs((p.left+p.right-b.left-b.right)/2),homeLeft:home.left,fullRight:innerWidth-full.right,lyricsRight:lyrics.right,viewport:innerWidth,titleTop:title.top,headerHeight:q('.tp-song-header').height};
  });
  assert.ok(geometry.playCenterError<2,JSON.stringify(geometry));
  assert.ok(geometry.homeLeft<30&&geometry.fullRight<30&&geometry.headerHeight===0,JSON.stringify(geometry));
  assert.ok(geometry.lyricsRight<=geometry.viewport+.5,JSON.stringify(geometry));
  assert.ok(geometry.titleTop<30,JSON.stringify(geometry));
  const portrait=await page.evaluate(()=>{
   const q=s=>document.querySelector(s).getBoundingClientRect();
   const t=q('.tp-song-title'),v=q('.tp-song-visual'),c=q('.tp-song-cover'),l=q('.tp-song-lyrics'),p=q('.tp-song-transport');
   return {titleBottom:t.bottom,visualTop:v.top,cardWidth:c.width,cardHeight:c.height,visualBottom:v.bottom,lyricsTop:l.top,lyricsHeight:l.height,lyricsBottom:l.bottom,transportTop:p.top,transportBottom:p.bottom,height:innerHeight};
  });
  if(mobile){
   assert.ok(portrait.visualTop>=portrait.titleBottom-1&&portrait.lyricsTop>=portrait.visualBottom-1&&portrait.transportTop>=portrait.lyricsBottom-1,JSON.stringify(portrait));
   assert.ok(portrait.cardWidth>width*.68&&portrait.cardHeight>95&&portrait.lyricsHeight>125&&portrait.transportBottom<=height+1,JSON.stringify(portrait));
   assert.ok(await page.locator('.tp-song-mobile-worldline').isVisible());
  }else{assert.equal(await page.locator('.tp-song-mobile-worldline').isVisible(),false);}
  await page.getByRole('button',{name:'全画面',exact:true}).click();
  await page.getByRole('button',{name:'全画面を終了',exact:true}).waitFor();
  assert.equal(await page.getByRole('button',{name:'ホーム',exact:true}).count(),0);
  await page.getByRole('button',{name:'全画面を終了',exact:true}).click();
  await page.getByRole('button',{name:'ホーム',exact:true}).waitFor();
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
  const before=await spot.getAttribute('data-country');
  await page.waitForFunction(v=>document.querySelector('[data-testid="theme-country-spotlight"]')?.dataset.country!==v,before,{timeout:6500});
  await page.waitForFunction(()=>{const img=document.querySelector('.tp-promo-country-photo');return img&&img.complete&&img.naturalWidth>0;},{},{timeout:5000});
  assert.ok(await spot.locator('.tp-promo-flag img').getAttribute('alt'));
  const second=await spot.getAttribute('data-country');
  assert.notEqual(second,before);
  await page.waitForFunction(v=>document.querySelector('[data-testid="theme-country-spotlight"]')?.dataset.country!==v,second,{timeout:6500});
  await page.getByRole('button',{name:'歌詞を拡大'}).click();
  const expanded=await check(55.8,'Side by side');
  await page.getByRole('button',{name:'通常表示'}).click();
  await page.locator('.tp-song-player audio').evaluate(a=>{a.currentTime=0;});
  await page.waitForFunction(()=>document.querySelector('.tp-song-lines').scrollTop<2);
  assert.deepEqual(errors,[]);
  report.push({name,actualDuration,initial,mid,expanded,errors,initialCountry,spotlightChanged:true,photoTiles:mobile?44:70,geometry,portrait,fullscreenHomeHidden:true});
  await page.close();
 }
 console.log('KARAOKE_BROWSER_QA='+JSON.stringify(report));
}finally{await browser.close();}
