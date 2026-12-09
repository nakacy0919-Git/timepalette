import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import rows from '../src/data/world-games/originalQuizImageQuestions.json' with {type:'json'};
import geo from '../src/data/geography/countries197.json' with {type:'json'};
import {buildOriginalImageQuestions} from '../src/utils/worldOriginalImageQuestions.js';
import {quizPhotoForPhase} from '../src/utils/worldOriginalQuizPhotos.js';
import {hasCompleteReadings} from '../src/utils/schoolQuestionBank.js';
test('Wave 12 adds 181 bilingual questions and achieves four per country',()=>{
 const bank=buildOriginalImageQuestions(Object.keys(geo).map(iso=>({iso})));
 const fresh=bank.filter(q=>q.id.startsWith('tp-original-image-v12-'));
 assert.equal(fresh.length,181);assert.equal(new Set(fresh.map(q=>q.country)).size,181);
 assert.equal(bank.length,rows.length);assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
 assert.equal(new Set(bank.map(q=>q.country)).size,197);
 for(const country of Object.keys(geo)){
  assert.equal(bank.filter(q=>q.country===country&&!/^tp-original-image-v(?:1[3-9]|[2-9]\d|\d{3,})-/.test(q.id)).length,4,country);
 }
 for(const q of fresh){
  assert.equal(new Set(q.choices).size,4,q.id);assert.equal(new Set(q.translations.en.choices).size,4,q.id);
  assert.ok(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4,q.id);
  if(q.gradeBand==='elementary')assert.ok(hasCompleteReadings(q),q.id);
  const p=quizPhotoForPhase(q,false);assert.ok(p?.localAsset&&p.url===q.localPhotoPin.deliveryUrl,q.id);
  assert.equal(p.sourceUrl,q.sourceUrl);assert.ok(p.author&&p.license&&p.licenseUrl,q.id);
  const bytes=readFileSync(new URL('../public'+p.url,import.meta.url));
  assert.ok(bytes.length>1000,q.id);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),q.localPhotoPin.sha256,q.id);
 }
});
