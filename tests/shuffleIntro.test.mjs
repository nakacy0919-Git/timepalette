import test from 'node:test';
import assert from 'node:assert/strict';
import {photoAssetUrl,settlePhotoState,shuffleIntroReady,skipUnavailableShuffleQuestion,warmShufflePhoto} from '../src/components/world-games/shuffleIntro.js';
test('photo gate waits for intro AND decoded image; failure needs a clue',()=>{
 assert.equal(shuffleIntroReady(false,'ready',false),false);
 assert.equal(shuffleIntroReady(true,'pending',false),false);
 assert.equal(shuffleIntroReady(true,'ready',false),true);
 assert.equal(shuffleIntroReady(true,'error',true),true);
 assert.equal(shuffleIntroReady(true,'error',false),false);
 assert.equal(settlePhotoState('error','ready'),'error');
 assert.equal(settlePhotoState('ready','error'),'ready');
 assert.equal(settlePhotoState('pending','ready'),'ready');
});
test('missing photo skips without scoring, preserves previous answers and ends cleanly',()=>{
 const deck=[{id:'a'},{id:'b'}],teams=[{score:100,streak:1,attempts:1}],history=[{question:{id:'previous'}}];
 const game={mode:'shuffle',phase:'question',question:deck[0],round:0,limit:2,deck,teams,history,used:[],answers:{}};
 const next=skipUnavailableShuffleQuestion(game,'a');
 assert.equal(next.question.id,'b');assert.equal(next.round,1);assert.equal(next.teams,teams);assert.equal(next.history,history);assert.equal(next.mediaSkipped,1);
 assert.equal(skipUnavailableShuffleQuestion(next,'a'),next);
 const last=skipUnavailableShuffleQuestion(next,'b');assert.equal(last.phase,'finished');assert.equal(last.question,null);assert.equal(last.mediaSkipped,2);assert.equal(last.teams,teams);
});
test('photo URLs preserve origin and local base; server prewarm is harmless',()=>{
 assert.equal(photoAssetUrl({localAsset:true,url:'/quiz/a.webp'},'/app/'),'/app/quiz/a.webp');
 assert.equal(photoAssetUrl({url:'https://example.org/a.jpg'}),'https://example.org/a.jpg');
 assert.equal(photoAssetUrl(null),null);assert.doesNotThrow(()=>warmShufflePhoto('https://example.org/a.jpg'));
});
