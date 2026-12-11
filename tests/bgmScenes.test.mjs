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

test('Battle uses quiet Morning Coffee throughout settings, lobby and play',()=>{
 const ledger=JSON.parse(readFileSync(new URL('../public/audio/bgm/LICENSES.json',import.meta.url),'utf8'));
 const song=ledger.tracks.find(t=>t.file==='world_quiz_battle.mp3');
 assert.equal(song.title,'Morning Coffee');assert.equal(song.license,'CC0-1.0');
 assert.equal(readFileSync(new URL('../public/audio/bgm/world_quiz_battle.mp3',import.meta.url)).length,2304044);
 const provider=readFileSync(new URL('../src/components/audio/BgmProvider.jsx',import.meta.url),'utf8');
 assert.ok(provider.includes("const lofi=root+'world_quiz_battle.mp3?v=morning-coffee'"));
 for(const scene of ['menu','shuffle','battle','journey','learning','explore','lobby','results']){
  const line=provider.split('\n').find(l=>l.trim().startsWith(scene+':{'));
  assert.ok(line&&line.includes('src:lofi'),scene+' should use the licensed lo-fi track');
  assert.ok(Number(line.match(/volume:([.\d]+)/)?.[1])<=.05,scene+' volume');
 }
 assert.ok(provider.includes("'journey-intro':{src:lofi"));
 assert.ok(provider.includes("opening:{src:theme"));
 assert.ok(provider.includes('TRACKS[target.current]?.src===track.src'));
 for(const name of ['BattleRush','OnlineBattle']){
  const source=readFileSync(new URL('../src/components/world-games/'+name+'.jsx',import.meta.url),'utf8');
  assert.match(source,/useBgmScene\([^\n]+\?'results':'battle',20\)/);
 }
});
