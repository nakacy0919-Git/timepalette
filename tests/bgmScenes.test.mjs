import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {activityMusic,gameMusic,resolveMusic,advanceJourneyIntro,baseMusicForPage} from '../src/components/audio/bgmScenes.js';
test('activity selection starts each dedicated instrumental',()=>{
 for(const mode of ['journey','shuffle','battle'])assert.equal(activityMusic(mode),mode);
 assert.equal(activityMusic('adventure'),'explore');
});
test('Journey intro is requested throughout active play, not per question',()=>{
 for(const phase of ['select','moving','question','review'])assert.equal(gameMusic({game:{mode:'journey',phase}}),'journey-start');
 assert.equal(resolveMusic('journey-start',false),'journey-intro');
 assert.equal(resolveMusic('journey-start',true),'journey');
 assert.equal(advanceJourneyIntro('journey-intro','journey-intro'),true);
 assert.equal(advanceJourneyIntro('journey-intro','results'),false);
 assert.equal(gameMusic({game:{mode:'journey',phase:'finished'}}),'results');
 assert.equal(gameMusic({mode:'journey'}),'journey');
});
test('guest and voice answer protections remain active',()=>{
 assert.equal(gameMusic({guest:true,game:{mode:'journey'}}),'silent');
 assert.equal(gameMusic({game:{mode:'shuffle'},voiceMode:true}),'silent');
 assert.equal(gameMusic({mode:'journey',roomLobby:true}),'lobby');
});

test('BGM defaults ON for every fresh page and retries on a click',()=>{
 const source=readFileSync(new URL('../src/components/audio/BgmProvider.jsx',import.meta.url),'utf8');
 assert.match(source,/\[enabled,setEnabled\]=useState\(true\)/);
 assert.doesNotMatch(source,/localStorage/);
 assert.match(source,/addEventListener\('click',unlock\)/);
 assert.match(source,/removeEventListener\('click',unlock\)/);
 assert.match(source,/BGM ON · TAP/);
});

test('home theme plays on initial visit only, all activity selections still play',()=>{
 assert.equal(baseMusicForPage({activeTab:'home',hasLeftHome:false}),'opening');
 for(const initialGameMode of ['journey','shuffle','battle']){
  assert.equal(baseMusicForPage({activeTab:'worldGames',initialGameMode,hasLeftHome:true}),initialGameMode);
  assert.equal(baseMusicForPage({activeTab:'home',initialGameMode,hasLeftHome:true}),'home-quiet');
 }
 assert.equal(baseMusicForPage({activeTab:'explore',hasLeftHome:true}),'explore');
 assert.equal(baseMusicForPage({activeTab:'home',hasLeftHome:true}),'home-quiet');
 assert.equal(baseMusicForPage({showOpening:true,activeTab:'home',hasLeftHome:false}),'opening');
 const source=readFileSync(new URL('../src/components/audio/BgmProvider.jsx',import.meta.url),'utf8');
 assert.match(source,/baseScene==='home-quiet'\?'home-quiet':/);
 assert.doesNotMatch(source,/['"]home-quiet['"]:\s*\{/);
});
