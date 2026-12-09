import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import rows from '../src/data/world-games/originalQuizImageQuestions.json' with {type:'json'};
import geo from '../src/data/geography/countries197.json' with {type:'json'};
import {buildOriginalImageQuestions} from '../src/utils/worldOriginalImageQuestions.js';
import {quizPhotoForPhase} from '../src/utils/worldOriginalQuizPhotos.js';
import {hasEnglishQuestion,localizeQuestion} from '../src/utils/worldGameLanguage.js';
const baseQuestionIds = new Set(rows.map(q => q.id));
test('High-school history and geography bank covers all 197 atlas countries with pinned photo bytes and bilingual questions',()=>{
 const bank=buildOriginalImageQuestions(Object.keys(geo).map(iso=>({iso})));
 assert.equal(bank.filter(q=>baseQuestionIds.has(q.id)).length,rows.length);
 assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
 const series=bank.filter(q=>q.id.startsWith('tp-original-image-hs-'));
 assert.ok(series.length>=197);
 assert.deepEqual([...new Set(series.map(q=>q.country))].sort(),Object.keys(geo).sort());
 for(const q of series){
  assert.equal(q.gradeBand,'high',q.id);
  assert.ok(['world_history','world_geography'].includes(q.topic),q.id);
  assert.ok(hasEnglishQuestion(q),q.id);
  assert.equal(localizeQuestion(q,'en').correctIndex,q.correctIndex,q.id);
  assert.equal(new Set(q.choices).size,4,q.id);
  assert.equal(new Set(q.translations.en.choices).size,4,q.id);
  const photo=quizPhotoForPhase(q,false);
  assert.ok(photo?.localAsset&&photo.url===q.localPhotoPin.deliveryUrl,q.id);
  assert.ok(photo.author&&photo.license&&photo.licenseUrl,q.id);
  assert.equal(photo.sourceUrl,q.sourceUrl,q.id);
  const b=readFileSync(new URL('../public'+photo.url,import.meta.url));
  assert.ok(b.length>1000,q.id);
  assert.ok((b[0]===255&&b[1]===216&&b[2]===255)||b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'),q.id);
  assert.equal(createHash('sha256').update(b).digest('hex'),q.localPhotoPin.sha256,q.id);
 }
 console.log('High-school photo series:',series.length,'questions, 197 countries');
});
