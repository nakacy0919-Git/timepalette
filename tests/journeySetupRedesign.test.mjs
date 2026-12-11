import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createGame} from '../src/utils/worldGameEngine.js';import {createRoom,roomRequest} from '../lib/journey-relay-core.js';
test('Journey wizard has separate travel and basic settings, with mascot selection',()=>{const s=readFileSync(new URL('../src/components/world-games/WorldGameHub.jsx',import.meta.url),'utf8');assert.ok(s.includes("id:'travel'"));assert.ok(s.includes('stepId===\'travel\'&&mode===\'journey\''));assert.ok(s.includes('wizardSteps.length-1'));assert.ok(s.includes('チームのキャラクターを選ぼう'));});
test('mascot choice travels through room roster',()=>{const h='a'.repeat(64),g='b'.repeat(64);const r=createRoom('123456',h,2,0,false,true);const x=roomRequest(r,{op:'join',token:g,name:'パンダ',mascot:'panda'},1);assert.equal(x.data.people[0].mascot,'panda');});


test('Journey uses native viewport layout, unified route controls and independent photo/review tracks',()=>{
 const read=path=>readFileSync(new URL('../src/components/world-games/'+path,import.meta.url),'utf8');
 const hub=read('WorldGameHub.jsx'),css=read('journeyShowcase.css'),fit=read('useQuizViewportFit.js');
 assert.ok(hub.includes("nativeLayout:game.mode==='journey'"));
 assert.ok(fit.includes("if(nativeLayout){el.style.removeProperty('zoom');return;}"));
 assert.match(hub,/className="wj-route-cards".*className="wj-goal-setup"/s);
 for(const token of ['JourneyRouteArt','JourneyDepartureArt','wj-review-bonuses','wj-review-showcase','wj-connection-banner','wj-next-question','wj-success-burst','wj-photo-enlarge'])assert.ok(hub.includes(token),token);
 assert.match(css,/\.wj-question-media-row\{flex:1 1 0;min-height:0/);
 assert.match(css,/\.wj-review-showcase\{flex:1 1 0;min-height:0/);
 assert.match(css,/object-fit:contain/);
});

import {MASCOTS,mascotFor,validMascotId} from '../src/utils/journeyMascots.js';
test('24 approved mascots have unique IDs and valid WebP assets',()=>{assert.equal(MASCOTS.length,24);assert.equal(new Set(MASCOTS.map(m=>m.id)).size,24);for(const m of MASCOTS){const bytes=readFileSync(new URL('../public/mascots/'+m.id+'.webp',import.meta.url));assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');assert.equal(mascotFor(m.id).id,m.id);assert.equal(validMascotId(m.id),true);}assert.equal(mascotFor('panda').id,'piratto');assert.equal(validMascotId('bad-id'),false);});
test('relay preserves all approved character selections',()=>{for(const m of MASCOTS){const h='a'.repeat(64),g='b'.repeat(64);const r=createRoom('123456',h,2,0,false,true);const x=roomRequest(r,{op:'join',token:g,name:m.label,mascot:m.id},1);assert.equal(x.data.people[0].mascot,m.id);}});

test('Journey uses the selected mascot as team name without name inputs',()=>{const hub=readFileSync(new URL('../src/components/world-games/WorldGameHub.jsx',import.meta.url),'utf8');const lobby=readFileSync(new URL('../src/components/world-games/JourneyRoomLobby.jsx',import.meta.url),'utf8');assert.ok(!hub.includes('名前は任意'));assert.ok(!lobby.includes('チーム名（任意）'));assert.ok(hub.includes("mode==='journey'?mascotFor(teamMascots[i],i).label"));assert.ok(lobby.includes('join(code,MASCOTS.find(m=>m.id===mascot).label,mascot)'));assert.ok(hub.includes('wg-quick-team-grid'));});

test('Journey mascot selection has a dedicated sound and enlarged responsive layout',()=>{const hub=readFileSync(new URL('../src/components/world-games/WorldGameHub.jsx',import.meta.url),'utf8');const lobby=readFileSync(new URL('../src/components/world-games/JourneyRoomLobby.jsx',import.meta.url),'utf8');const css=readFileSync(new URL('../src/components/world-games/worldViewportFit.css',import.meta.url),'utf8');const sound=readFileSync(new URL('../src/utils/uiSound.js',import.meta.url),'utf8');assert.ok(hub.includes("playUiSound('mascotSelect')"));assert.ok(lobby.includes("playUiSound('mascotSelect')"));assert.ok(sound.includes("case 'mascotSelect':"));assert.ok(css.includes('height:clamp(72px,12dvh,102px)'));assert.ok(css.includes('height:clamp(56px,9.4dvh,84px)'));assert.ok(css.includes('wj-mascot-selected-pop'));});

test('Journey departure and goal use image-backed city dropdowns and preserve route selection rules',()=>{const hub=readFileSync(new URL('../src/components/world-games/WorldGameHub.jsx',import.meta.url),'utf8'),picker=readFileSync(new URL('../src/components/world-games/JourneyCitySelect.jsx',import.meta.url),'utf8');assert.ok(hub.includes('<JourneyCitySelect label="出発地"'));assert.ok(hub.includes('<JourneyCitySelect label="目的地"'));assert.ok(hub.includes('options={cityOptions.filter(s=>s.id!==(chosenStart||cityOptions[0]?.id))}'));assert.ok(picker.includes('countryFlags.flags[iso]'));assert.ok(picker.includes('onChange(id)'));});

import {journeyPresentationTiming} from '../src/utils/journeyPresentationTiming.js';
import {journeyStepMs} from '../src/utils/independentJourney.js';
test('high speed shortens local presentation without changing network synchronization',()=>{const normal=journeyPresentationTiming('slow'),fast=journeyPresentationTiming('fast');assert.ok(journeyStepMs('slow')/journeyStepMs('fast')>5);assert.ok(fast.rollMs+fast.revealMs<normal.rollMs+normal.revealMs);assert.deepEqual(journeyPresentationTiming('fast',true),normal);assert.ok(fast.rollMs>=fast.diceAnimationMs+140);const board=readFileSync(new URL('../src/components/world-games/JourneyBoard.jsx',import.meta.url),'utf8');assert.ok(board.includes('aria-label="高速移動モード"'));assert.ok(board.includes('onSpeedChange(speed===\'fast\'?\'slow\':\'fast\')'));assert.ok(board.includes('disabled={speedLocked}'));});
