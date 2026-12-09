import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isWorldGameQuestion,questionPool,createGame,rollJourney} from '../src/utils/worldGameEngine.js';
const q=(id,country='jp',extra={})=>({id,country,domain:'place',prompt:'Question '+id,choices:['A','B','C','D'],correctIndex:0,explanation:'A',...extra});
const photo=(id,country)=>q(id,country,{photoQuestion:true,image:{url:'/geography/photos197/jp-1.jpg',stage:'question'}});
const diary='https://world-diary.jica.go.jp/example/post.html';
test('every game rejects diary URLs, image-only references and legacy origin labels; unrelated AIA and JICA references remain',()=>{
 const bad=[q('a','jp',{sources:[diary]}),q('b','jp',{image:{sourceUrl:diary}}),q('c','jp',{origin:'JICA 世界日記'}),q('d','jp',{sourceIds:['http://world-diary.jica.go.jp/old']}),q('e','jp',{jicaDiaryMissingSource:true}),q('f','jp',{type:'world-diary-reflection'}),q('g','jp',{contentSourceUrl:diary}),q('h','jp',{previewImage:{url:'https://world-diary.jica.go.jp/assets_c/image.jpg'}})];
 const good=[q('regular','jp',{sources:['https://www.jica.go.jp/other']}),q('aia','jp',{origin:'AIA'}),photo('photo','jp'),q('time','kr',{domain:'time'})];
 assert.ok(bad.every(x=>!isWorldGameQuestion(x)));assert.ok(good.every(isWorldGameQuestion));
 assert.deepEqual(questionPool([...bad,...good],['jp','kr'],['place','time']).map(x=>x.id),good.map(x=>x.id));
 for(const mode of ['shuffle','journey','battle']){const game=createGame({mode,pool:[...bad,...good],limit:4,preferPhotos:true,random:()=>.4});assert.equal(game.pool.length,4);assert.ok(game.pool.every(isWorldGameQuestion));}
});
test('photo priority in shuffle and battle fills remaining places with non-photo questions; Journey uses photos in landing country',()=>{
 const pool=[q('regular-jp'),photo('p-jp','jp'),photo('p-kr','kr'),q('regular-kr','kr')];
 for(const mode of ['shuffle','battle']){const g=createGame({mode,pool,limit:4,preferPhotos:true,random:()=>.4});assert.ok(g.deck.slice(0,2).every(x=>x.photoQuestion));assert.equal(new Set(g.deck.map(x=>x.id)).size,4);}
 const g=createGame({mode:'journey',pool,limit:4,preferPhotos:true,random:()=>.4});
 assert.equal(rollJourney(g,1,()=>.4).question.id,'p-jp');
});
test('learning wizard shows direct categories and formats without preview toggles; photo bank is included by default',()=>{
 const src=readFileSync(new URL('../src/components/world-games/WorldGameHub.jsx',import.meta.url),'utf8');
 assert.ok(src.includes('wg-learning-direct'));assert.ok(src.includes('すべて（写真優先）'));assert.ok(src.includes('写真クイズのみ'));
 assert.ok(!src.includes('wg-learning-advanced'));assert.ok(!src.includes('制作中のオリジナル問題も含める'));assert.ok(!src.includes('includeOriginalPreview?getOriginalDrafts'));
 assert.ok(src.includes('[...baseBank,...school.questions,...practice,...originalImageBank]'));
 assert.ok(src.includes('DOMAINS.map(d=>d[0])'));assert.ok(src.includes('preferPhotos:true'));
});
