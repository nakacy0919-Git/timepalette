import test from 'node:test';
import assert from 'node:assert/strict';
import {FIELD_GUIDES,isFieldChapterComplete} from '../src/data/adventureFieldGuide.js';
import {TEXTBOOK,getTextbook,textbookReading,textbookQuestion,textbookRuby,plainTextbookReading} from '../src/data/adventureTextbook.js';

test('every pilot chapter has a bilingual textbook, glossary, diagram and inquiry',()=>{
 const chapters=Object.values(FIELD_GUIDES).flat();
 assert.deepEqual(Object.keys(TEXTBOOK).sort(),chapters.map(c=>c.id).sort());
 for(const chapter of chapters){
  const t=getTextbook(chapter.id);
  assert.ok(t.observeEn&&t.simpleEn&&t.deeper&&t.deeperEn);
  assert.equal(t.terms.length,3);assert.equal(t.diagram.length,3);
  assert.ok(t.terms.every(term=>term.length===5&&term.every(Boolean)));
  assert.ok(t.diagram.every(pair=>pair.length===2&&pair.every(Boolean)));
  assert.equal(t.inquiry.length,2);assert.match(t.source[1],/^https:\/\//);
  for(const level of ['elementary','juniorHigh','highSchoolStandard','highSchoolAdvanced'])for(const lang of ['ja','en'])assert.ok(textbookReading(chapter,level,lang).length>20);
  assert.ok(textbookRuby(textbookReading(chapter,'elementary','ja')).some(s=>s.reading));
 }
});
test('ruby display and speech preserve the main text without repeated readings',()=>{
 assert.deepEqual(textbookRuby('山（やま）と川（かわ）'),[{text:'山',reading:'やま'},{text:'と'},{text:'川',reading:'かわ'}]);
 assert.equal(plainTextbookReading('山（やま）と川（かわ）'),'山と川');
 assert.equal(plainTextbookReading('plain English'),'plain English');
 assert.equal(plainTextbookReading('地図（資料A）'),'地図（資料A）');
});
test('switching question language preserves correct indices and completion',()=>{
 for(const chapter of Object.values(FIELD_GUIDES).flat()){
  assert.equal(getTextbook(chapter.id).questions.length,chapter.questions.length);
  const answers={};
  chapter.questions.forEach((q,i)=>{
   const en=textbookQuestion(chapter,i,'en'),ja=textbookQuestion(chapter,i,'ja');
   assert.equal(en.correct,ja.correct);assert.equal(en.options.length,ja.options.length);
   assert.equal(new Set(en.options).size,en.options.length);
   assert.ok(en.prompt&&en.explanation);assert.notEqual(en.prompt,ja.prompt);
   answers[i]=en.correct;
  });
  assert.ok(isFieldChapterComplete(chapter,answers));
 }
});
