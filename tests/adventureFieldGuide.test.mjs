import test from 'node:test';
import assert from 'node:assert/strict';
import {FIELD_GUIDES,getFieldGuide,getNextFieldChapter,isFieldChapterComplete} from '../src/data/adventureFieldGuide.js';
import photos from '../src/data/geography/photos197.json' with {type:'json'};

test('pilot field guide uses stable unique chapters, existing attributed local photos and four learning texts',()=>{
 assert.deepEqual(Object.keys(FIELD_GUIDES).sort(),['bo','jp','np']);
 const ids=new Set();
 for(const [country,chapters] of Object.entries(FIELD_GUIDES)){
  assert.equal(chapters.length,country==='jp'?7:6);
  assert.deepEqual([...new Set(chapters.map(c=>c.domain))].sort(),['place','time','language','lifeCulture','japanConnection','thinkConnect'].sort());
  for(const c of chapters){
   assert.ok(c.id.startsWith(country+'-guide-'));assert.ok(!ids.has(c.id));ids.add(c.id);
   assert.ok(['place','time','language','lifeCulture','japanConnection','thinkConnect'].includes(c.domain));
   if(c.photo!==null){const p=photos[country][c.photo];assert.ok(p.deliveryUrl.startsWith('/geography/'));assert.ok(p.credit&&p.license&&p.sourceUrl);}else assert.ok(['time','language','japanConnection'].includes(c.domain));
   for(const l of ['elementary','juniorHigh','highSchoolStandard','highSchoolAdvanced'])assert.ok(c[l].length>20);
   assert.equal(c.questions.length,2);
   for(const q of c.questions){
    assert.equal(new Set(q.options).size,4);assert.equal(q.options.length,4);
    assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4);assert.ok(q.explanation);
   }
  }
 }
 assert.deepEqual(getFieldGuide('xx'),[]);assert.equal(getFieldGuide('JP').length,7);
});
test('a chapter clears only when every check is correctly answered; resume skips completed chapters',()=>{
 for(const chapters of Object.values(FIELD_GUIDES)){
  const c=chapters[0];const correct=Object.fromEntries(c.questions.map((q,i)=>[i,q.correct]));
  assert.equal(isFieldChapterComplete(c,{}),false);
  assert.equal(isFieldChapterComplete(c,{0:c.questions[0].correct}),false);
  assert.equal(isFieldChapterComplete(c,{...correct,0:(correct[0]+1)%4}),false);
  assert.equal(isFieldChapterComplete(c,correct),true);
  assert.equal(getNextFieldChapter(chapters,[]),0);
  assert.equal(getNextFieldChapter(chapters,[c.id]),1);
  assert.equal(getNextFieldChapter(chapters,chapters.map(c=>c.id)),-1);
 }
});
