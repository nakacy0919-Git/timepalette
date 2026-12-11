import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createFaceBattle,faceAction,facePhase,faceQuestion,faceRemaining,faceWinner} from '../src/utils/faceBattle.js';
import {setupCanAdvance} from '../src/utils/battleSetup.js';
const deck=Array.from({length:10},(_,i)=>({id:'q'+i,country:'jp',prompt:'Q'+i,choices:['correct','wrong1','wrong2','wrong3'],correctIndex:0,photo:{url:'/photo'+i+'.webp'}}));
const start=()=>faceAction(createFaceBattle(deck,['A','B'],60,()=>.4),{type:'start'},1000);
const action=(s,slot,type,extra={})=>({type,slot,index:s.players[slot].index,id:faceQuestion(s,slot)?.id,...extra});
test('both players get different questions, simultaneous answers are independent and replay is rejected',()=>{
 let s=start();assert.notEqual(faceQuestion(s,0).id,faceQuestion(s,1).id);
 const ids=new Set(s.players.map(p=>faceQuestion(s,p.slot).id));
 s=faceAction(s,action(s,0,'ready'),1100);s=faceAction(s,action(s,1,'ready'),1100);
 const a=action(s,0,'answer',{choice:faceQuestion(s,0).correctIndex}),b=action(s,1,'answer',{choice:faceQuestion(s,1).correctIndex});
 s=faceAction(s,a,1500);assert.equal(s.players[0].correct,1);assert.equal(s.players[1].correct,0);assert.equal(faceAction(s,a,1501),s);
 s=faceAction(s,b,1500);assert.equal(s.players[1].correct,1);assert.equal(faceWinner(s),null);
 s=faceAction(s,action(s,0,'advance'),2200);assert.equal(s.players[1].feedback.correct,true);assert.ok(!ids.has(faceQuestion(s,0).id));ids.add(faceQuestion(s,0).id);
 s=faceAction(s,action(s,1,'advance'),2200);assert.ok(!ids.has(faceQuestion(s,1).id));assert.equal(faceAction(s,a,2300),s);
});
test('wrong answers score zero, timer pauses and rejects input after expiry',()=>{
 let s=start();s=faceAction(s,action(s,0,'ready'),1100);s=faceAction(s,action(s,0,'answer',{choice:(faceQuestion(s,0).correctIndex+1)%4}),1200);assert.equal(s.players[0].correct,0);assert.equal(s.players[0].attempts,1);
 s=faceAction(s,{type:'pause'},2000);assert.equal(faceRemaining(s,9000),59000);assert.equal(faceAction(s,action(s,1,'ready'),9000),s);
 s=faceAction(s,{type:'resume'},9000);assert.equal(s.deadline,68000);assert.equal(facePhase(s,68000),'finished');assert.equal(faceAction(s,action(s,1,'ready'),68000),s);
});
test('duplicate IDs deduplicated, photo skip does not score, exhausted lanes never repeat',()=>{
 let s=faceAction(createFaceBattle([deck[0],deck[1],deck[1]],['A','B'],60,()=>.5),{type:'start'},1000);assert.equal(s.deck.length,2);
 s=faceAction(s,action(s,0,'skip'),1100);assert.equal(s.players[0].index,null);assert.equal(s.players[0].attempts,0);assert.equal(s.players[1].index,1);
 s=faceAction(s,action(s,1,'ready'),1200);s=faceAction(s,action(s,1,'answer',{choice:faceQuestion(s,1).correctIndex}),1300);assert.equal(faceWinner(s),1);
 s=faceAction(s,action(s,1,'advance'),2000);assert.equal(s.players[1].index,null);
 assert.throws(()=>createFaceBattle([deck[0]],['A','B'],60));
});
test('setup only accepts exactly two local duel players and two questions',()=>{const base={step:2,grade:'middle',language:'ja',duration:180,selected:['jp'],domains:['place'],eligibleCount:2,bankLoading:false,role:'face',names:['A','B']};assert.equal(setupCanAdvance(base),true);assert.equal(setupCanAdvance({...base,eligibleCount:1}),false);assert.equal(setupCanAdvance({...base,names:['A','B','C']}),false);});
test('tabletop layout uses independent rotated panels, two timer instances and no title',()=>{
 const read=p=>readFileSync(new URL('../src/components/world-games/'+p,import.meta.url),'utf8');
 const jsx=read('FaceBattle.jsx'),css=read('faceBattle.css'),hub=read('BattleRush.jsx');
 assert.match(jsx,/<FacePlayer state=\{state\} slot=\{1\}/);assert.match(jsx,/<FacePlayer state=\{state\} slot=\{0\}/);assert.match(css,/\.ff-player-1\{[^}]*transform:rotate\(180deg\)/);assert.ok(!jsx.includes('WORLD QUIZ BATTLE'));assert.match(hub,/choose\('face'\)/);assert.match(hub,/if\(face\)return <FaceBattle/);
});

test('victory is always based on the actual correct totals, not team position or attempts',()=>{
 const s=start();const [a,b]=s.players;
 assert.equal(faceWinner({...s,players:[{...a,correct:4,attempts:11},{...b,correct:13,attempts:19}]}),1);
 assert.equal(faceWinner({...s,players:[{...a,correct:13,attempts:19},{...b,correct:4,attempts:11}]}),0);
 assert.equal(faceWinner({...s,players:[{...a,correct:3,attempts:5},{...b,correct:3,attempts:9}]}),null);
});
test('winner-only trophy and confetti, result sound once, and left-aligned player controls are wired',()=>{
 const read=p=>readFileSync(new URL('../src/components/world-games/'+p,import.meta.url),'utf8');
 const jsx=read('FaceBattle.jsx'),css=read('faceBattle.css'),sound=readFileSync(new URL('../src/utils/uiSound.js',import.meta.url),'utf8');
 for(const x of ['ff-prompt-copy','ff-opt-label','ff-answer-rays','ff-answer-ring','ff-victory-confetti','<TrophyArt/>','won=winner===p.slot','{won&&<>','playedFinal.current=true','faceVictory','faceCorrect'])assert.ok(jsx.includes(x),x);
 assert.match(css,/\.ff-opt \.ff-opt-label\{[^}]*text-align:left/);
 assert.match(css,/\.ff-prompt-copy\{[^}]*padding-top:/);
 assert.match(css,/\.ff-player-1\{[^}]*transform:rotate\(180deg\)/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.ok(sound.includes("case 'faceCorrect':"));assert.ok(sound.includes("case 'faceVictory':"));
});

test('face battle mounts the shared BGM switch in the divider, not over either answer panel',()=>{
 const jsx=readFileSync(new URL('../src/components/world-games/FaceBattle.jsx',import.meta.url),'utf8');
 const provider=readFileSync(new URL('../src/components/audio/BgmProvider.jsx',import.meta.url),'utf8');
 assert.match(jsx,/<div className="ff-divider">[^\n]*<div ref=\{setControlHost\}/);
 assert.match(provider,/controlHost\?createPortal\(control,controlHost\):control/);
 assert.match(provider,/className=\{controlHost\?"inline-flex[^"]*":"fixed bottom-5 right-5/);
 assert.match(provider,/onClick=\{toggle\}/);
});
