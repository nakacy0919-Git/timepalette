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
