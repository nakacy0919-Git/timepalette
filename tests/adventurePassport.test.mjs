import test from 'node:test';
import assert from 'node:assert/strict';
import {FIELD_GUIDES} from '../src/data/adventureFieldGuide.js';
import {buildAdventurePassport,readPassport,updatePassport,normalizePassport,PASSPORT_KEY} from '../src/utils/adventurePassport.js';
const store=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}};
const now='2026-12-12T00:00:00.000Z';
test('visit is separate from completion, legacy completions remain available, stamps require all chapters',()=>{
 const s=store(),chapter=FIELD_GUIDES.jp[0],options={store:s,now};
 assert.equal(updatePassport(chapter.id,{type:'visit'},options),true);
 let summary=buildAdventurePassport({passport:readPassport(s),adventure:{countries:{}}});
 assert.equal(summary.visitedCountries,1);assert.equal(summary.visitedStops,1);assert.equal(summary.completed,0);assert.equal(summary.stamps,0);assert.equal(summary.total,19);
 const missions=Object.fromEntries(FIELD_GUIDES.jp.map(c=>[c.id,{completed:true,firstClearAt:now}]));
 const adventure={countries:{jp:{domains:{fieldGuide:{missions}}}}};
 summary=buildAdventurePassport({passport:readPassport(s),adventure});
 assert.equal(summary.completed,7);assert.equal(summary.stamps,1);assert.equal(summary.countries.find(c=>c.iso==='jp').domains.reduce((n,d)=>n+d.completed,0),7);
});
test('wrong answers remain queued until an independent successful review',()=>{
 const s=store(),c=FIELD_GUIDES.np[0],q=c.questions[0],options={store:s,now};
 const wrong=(q.correct+1)%4;
 for(let i=0;i<2;i++)assert.ok(updatePassport(c.id,{type:'answer',index:0,choice:wrong},options));
 assert.ok(updatePassport(c.id,{type:'answer',index:0,choice:q.correct},options));
 let state=readPassport(s);assert.equal(state.chapters[c.id].review[0].errors,2);assert.equal(state.chapters[c.id].review[0].pending,true);
 assert.ok(updatePassport(c.id,{type:'review',index:0,choice:q.correct},options));
 state=readPassport(s);assert.equal(state.chapters[c.id].review[0].pending,false);assert.equal(state.chapters[c.id].review[0].errors,2);
 assert.equal(buildAdventurePassport({passport:state,adventure:{}}).review.length,0);
 assert.ok(updatePassport(c.id,{type:'answer',index:0,choice:wrong},options));
 assert.equal(buildAdventurePassport({passport:readPassport(s),adventure:{}}).review.length,1);
});
test('reflections are bounded, malformed records and invalid actions are rejected',()=>{
 const s=store(),c=FIELD_GUIDES.bo[0],options={store:s,now};
 assert.ok(updatePassport(c.id,{type:'reflection',text:'あ'.repeat(700)},options));
 assert.equal(readPassport(s).chapters[c.id].reflection.length,600);
 assert.equal(updatePassport(c.id,{type:'answer',index:100,choice:1},options),false);
 assert.equal(updatePassport('unknown',{type:'visit'},options),false);
 s.setItem(PASSPORT_KEY,'invalid');assert.deepEqual(readPassport(s),{version:1,chapters:{}});
 assert.deepEqual(normalizePassport({chapters:{unknown:{reflection:'x'}}}),{version:1,chapters:{}});
 assert.equal(updatePassport(c.id,{type:'visit'},{store:{getItem:()=>null,setItem:()=>{throw Error('quota')}},now}),false);
});
