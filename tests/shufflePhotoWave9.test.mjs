import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import rows from '../src/data/world-games/originalQuizImageQuestions.json' with {type:'json'};
import geo from '../src/data/geography/countries197.json' with {type:'json'};
import {buildOriginalImageQuestions} from '../src/utils/worldOriginalImageQuestions.js';
import {quizPhotoForPhase} from '../src/utils/worldOriginalQuizPhotos.js';
test('Wave 9 and integrated high school questions retain distinct IDs, bilingual choices and valid local photos',()=>{
 const bank=buildOriginalImageQuestions(Object.keys(geo).map(iso=>({iso})));
 const fresh=bank.filter(q=>q.id.startsWith('tp-original-image-v9-'));
 const integrated=bank.filter(q=>q.id.startsWith('tp-original-image-hs-'));
 assert.equal(fresh.length,48);assert.equal(integrated.length,38);
 assert.equal(bank.length,rows.length);assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
 assert.equal(new Set(bank.map(q=>q.country)).size,197);
 assert.equal(new Set(fresh.map(q=>q.country)).size,24);
 assert.equal(fresh.filter(q=>q.gradeBand==='middle').length,24);
 assert.equal(fresh.filter(q=>q.gradeBand==='high').length,24);
 const checked=new Set();
 for(const q of [...fresh,...integrated]){
  assert.equal(new Set(q.choices).size,4,q.id);
  assert.equal(new Set(q.translations.en.choices).size,4,q.id);
  assert.ok(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4,q.id);
  const p=quizPhotoForPhase(q,false);assert.ok(p?.localAsset&&p.url===q.localPhotoPin.deliveryUrl,q.id);
  assert.equal(p.sourceUrl,q.sourceUrl);assert.ok(p.author&&p.license&&p.licenseUrl,q.id);
  if(checked.has(p.url))continue;
  const bytes=readFileSync(new URL('../public'+p.url,import.meta.url));
  assert.ok(bytes.length>1000,q.id);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),q.localPhotoPin.sha256,q.id);
  checked.add(p.url);
 }
});
