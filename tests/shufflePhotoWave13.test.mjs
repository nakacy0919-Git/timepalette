import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import rows from '../src/data/world-games/originalQuizImageQuestions.json' with {type:'json'};
import geo from '../src/data/geography/countries197.json' with {type:'json'};
import {buildOriginalImageQuestions} from '../src/utils/worldOriginalImageQuestions.js';
import {quizPhotoForPhase} from '../src/utils/worldOriginalQuizPhotos.js';
test('Wave 13 adds 60 high-school questions with pinned local photo assets',()=>{
 const bank=buildOriginalImageQuestions(Object.keys(geo).map(iso=>({iso})));
 const fresh=bank.filter(q=>q.id.startsWith('tp-original-image-v13-'));
 assert.equal(fresh.length,60);assert.equal(new Set(fresh.map(q=>q.country)).size,60);
 assert.equal(bank.length,rows.length);assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
 assert.equal(new Set(bank.map(q=>q.country)).size,197);
 for(const country of Object.keys(geo))assert.ok(bank.filter(q=>q.country===country).length>=4,country);
 for(const q of fresh){
  assert.equal(q.gradeBand,'high',q.id);
  assert.equal(new Set(q.choices).size,4,q.id);assert.equal(new Set(q.translations.en.choices).size,4,q.id);
  assert.ok(Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<4,q.id);
  const p=quizPhotoForPhase(q,false);assert.ok(p?.localAsset&&p.url===q.localPhotoPin.deliveryUrl,q.id);
  assert.equal(p.sourceUrl,q.sourceUrl);assert.ok(p.author&&p.license&&p.licenseUrl,q.id);
  const bytes=readFileSync(new URL('../public'+p.url,import.meta.url));
  assert.ok(bytes.length>1000&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255,q.id);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),q.localPhotoPin.sha256,q.id);
 }
});
