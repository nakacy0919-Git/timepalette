import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {setupCanAdvance,selectBattleRegion,battleProfile,battleQuestionDifficulty,battleEnglishDifficulty,battleEligibleQuestions,battleDifficultyDeck} from '../src/utils/battleSetup.js';
const base={grade:'high',language:'ja',duration:300,selected:['jp'],domains:['place'],eligibleCount:8,bankLoading:false,role:'host',names:['A','B']};
test('guided steps prevent empty content and invalid setup while preserving backward navigation',()=>{assert.equal(setupCanAdvance({...base,step:0,eligibleCount:0,bankLoading:true}),true);assert.equal(setupCanAdvance({...base,step:1,selected:[]}),false);assert.equal(setupCanAdvance({...base,step:1,domains:[]}),false);assert.equal(setupCanAdvance({...base,step:1,eligibleCount:0}),false);assert.equal(setupCanAdvance({...base,step:2,bankLoading:true}),false);assert.equal(setupCanAdvance({...base,step:2}),true);assert.equal(setupCanAdvance({...base,step:2,role:'single',names:['A']}),false);});
test('region selection from all world narrows, then supports multi-region toggles',()=>{assert.deepEqual(selectBattleRegion(['jp','kr','fr'],['jp','kr','fr'],['jp','kr']),['jp','kr']);assert.deepEqual(selectBattleRegion(['jp'],['jp','kr','fr'],['fr']),['jp','fr']);assert.deepEqual(selectBattleRegion(['jp','fr'],['jp','kr','fr'],['fr']),['jp']);});
test('wizard stages, actual game launch, and role separation are wired',()=>{const src=readFileSync(new URL('../src/components/world-games/BattleRush.jsx',import.meta.url),'utf8');for(const piece of ['setupStep===0','setupStep===1','setupStep===2','goSetup(setupStep-1)','onClick={enter}','onSubmit={e=>{e.preventDefault();join();}}','isRemoteHost&&<HostDashboard','aria-current={i===setupStep'])assert.ok(src.includes(piece),piece);});

const fixture=(gradeBand,n,extra={})=>Array.from({length:n},(_,i)=>({id:gradeBand+i,gradeBand,domain:'lifeCulture',prompt:'Which food is shown?',language:'en',...extra}));
const select=(items,n)=>items.slice(0,n);
test('middle year one auto profile targets 70 percent basics and never includes advanced questions',()=>{
 const p=battleProfile('middle','m1');
 const pool=[...fixture('elementary',80),...fixture('middle',80),...fixture('high',80),...fixture('middle',10,{id:'coordinate',domain:'place',prompt:'Compare latitude'})];
 const eligible=battleEligibleQuestions(pool,p),deck=battleDifficultyDeck(eligible,p,100,select);
 assert.equal(deck.length,100);
 assert.equal(deck.filter(q=>battleQuestionDifficulty(q)==='basic').length,70);
 assert.equal(deck.filter(q=>battleQuestionDifficulty(q)==='standard').length,30);
 assert.equal(deck.some(q=>battleQuestionDifficulty(q)==='advanced'),false);
});
test('basic shortage reduces count rather than replacing basic quota with harder items',()=>{
 const p=battleProfile('middle','m1');
 const pool=[...fixture('elementary',3),...fixture('middle',40)];
 const deck=battleDifficultyDeck(battleEligibleQuestions(pool,p),p,10,select);
 assert.equal(deck.length,6);assert.equal(deck.filter(q=>q.gradeBand==='elementary').length,3);
});
test('standard shortage uses only easier eligible items; strict difficulty stays strict',()=>{
 const p=battleProfile('middle','m1');
 const pool=[...fixture('elementary',20),...fixture('middle',1)];
 assert.equal(battleDifficultyDeck(battleEligibleQuestions(pool,p),p,10,select).length,10);
 const strict=battleProfile('middle','m1','advanced');
 assert.equal(battleEligibleQuestions([...pool,...fixture('high',2)],strict).length,0);
});
test('language and knowledge difficulty are independent; reviewed tags override heuristics',()=>{
 const q={...fixture('middle',1)[0],knowledgeDifficulty:'basic',englishDifficulty:'advanced'};
 assert.equal(battleQuestionDifficulty(q),'basic');assert.equal(battleEnglishDifficulty(q),'advanced');
 const p=battleProfile('middle','m1','basic');
 assert.equal(battleEligibleQuestions([q],p).length,0);
 assert.equal(battleEligibleQuestions([q],{...p,englishCap:2}).length,1);
 assert.equal(battleEligibleQuestions([{...q,language:'ja'}],p).length,1);
 assert.equal(battleQuestionDifficulty({gradeBand:'middle',domain:'time',prompt:'時差'}),'advanced');
});
test('school year and separate language control are connected to actual deck preparation',()=>{
 const src=readFileSync(new URL('../src/components/world-games/BattleRush.jsx',import.meta.url),'utf8');
 for(const marker of ['setSchoolYear(id)','setDifficulty(id)','setEnglishLevel(id)','deckFor(eligiblePool,profile)','eligibleCount:preparedCount'])assert.ok(src.includes(marker),marker);
});
