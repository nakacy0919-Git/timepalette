import originalRows from '../src/data/world-games/originalQuizImageQuestions.json' with {type:'json'};
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import geo from '../src/data/geography/countries197.json' with {type:'json'};
import {buildOriginalImageQuestions} from '../src/utils/worldOriginalImageQuestions.js';
import {isQualityPhotoQuestion,photoQuestionScreenReason} from '../src/utils/worldGamePhotoQuality.js';
import {localizeQuestion} from '../src/utils/worldGameLanguage.js';
const originalIds = new Set(originalRows.map(q => q.id));
test('screened game bank uses only pinned local photo questions and excludes inquiry prompts',()=>{
 const bank=buildOriginalImageQuestions(Object.keys(geo).map(iso=>({iso}))),allowed=bank.filter(isQualityPhotoQuestion);
 assert.equal(bank.length,3130);assert.equal(allowed.length,2498);assert.deepEqual(allowed.reduce((m,q)=>(m[q.gradeBand]=(m[q.gradeBand]||0)+1,m),{}),{"middle":1013,"elementary":841,"high":644});
 assert.equal(new Set(allowed.map(q=>q.country)).size,197);
 const ids=new Set(),prompts={ja:new Set(),en:new Set()};
 const normalize=value=>value.normalize("NFKC").toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,"");
 for(const q of allowed){
  assert.ok(!ids.has(q.id),q.id);ids.add(q.id);
  for(const [language,value] of Object.entries({ja:q.prompt,en:q.translations.en.prompt})){
   const key=normalize(value);assert.ok(!prompts[language].has(key),q.id);prompts[language].add(key);
  }
  const b=readFileSync(new URL('../public'+q.image.url,import.meta.url));
  assert.ok(b.length>1000,q.id);assert.equal(createHash('sha256').update(b).digest('hex'),q.localPhotoPin.sha256,q.id);
  assert.ok(isQualityPhotoQuestion(localizeQuestion(q,'en')),q.id);
 }
 const good=allowed[0];
 assert.equal(photoQuestionScreenReason({...good,prompt:'日本の学校を紹介するとき、最も適切な説明はどれ？'}),'inquiry-or-ambiguous');
 assert.equal(photoQuestionScreenReason({...good,domain:'thinkConnect'}),'inquiry-or-ambiguous');
 assert.equal(photoQuestionScreenReason({...good,localPhotoPin:null}),'external-or-unpinned');
 assert.equal(isQualityPhotoQuestion({...good,photoQuestion:false}),false);
 console.log('Screened photo bank: '+allowed.length+'; countries 197');
});
test('all three requested game modes use the same screened bank and Battle counts only screened photos',()=>{const hub=readFileSync(new URL('../src/components/world-games/WorldGameHub.jsx',import.meta.url),'utf8'),battle=readFileSync(new URL('../src/components/world-games/BattleRush.jsx',import.meta.url),'utf8');assert.ok(hub.includes("['shuffle','journey','battle'].includes(mode)"));assert.ok(hub.includes('strictPhoto?photoGameBank'));assert.ok(hub.includes('uniqueQuestions(originalImageBank.filter(isQualityPhotoQuestion)).map(q=>reviewElementaryPhotoQuestion(provisionalGrade(q,{}))).filter(isQualityPhotoQuestion)'));assert.ok(hub.includes('<MyQuizLibrary bank={photoGameBank}'));assert.ok(battle.includes('const available=pool.filter(q=>isQualityPhotoQuestion(q)'));assert.ok(battle.includes('pool.filter(q=>isQualityPhotoQuestion(q)&&quizPhotoForPhase(q,false)?.url&&q.prompt.length'));});


test('wave 11 pins 22 fact-checked bilingual questions to inspected local photos', () => {
 const bank = buildOriginalImageQuestions(Object.keys(geo).map(iso => ({iso})));
 const wave = bank.filter(q => originalIds.has(q.id) && q.id.startsWith('tp-original-image-v11-'));
 assert.equal(wave.length, 22);
 assert.equal(new Set(wave.map(q => q.image.url)).size, wave.length);
 assert.equal(new Set(wave.map(q => q.correctIndex)).size, 4);
 for(const q of wave){
  assert.ok(isQualityPhotoQuestion(q), q.id);
  assert.ok(isQualityPhotoQuestion(localizeQuestion(q, 'en')), q.id);
  assert.equal(q.photoReview.review, 'actual-image-viewed', q.id);
  assert.ok(q.photoReview.location && q.photoReview.author && q.photoReview.licenseUrl, q.id);
  assert.match(q.photoReview.originalUrl, /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//);
  assert.match(q.contentSourceUrl, /^https:\/\/whc\.unesco\.org\//);
 }
});


test('wave 12 adds 64 distinct bilingual photo questions with pinned assets and verified time answers',()=>{const bank=buildOriginalImageQuestions(Object.keys(geo).map(iso=>({iso}))),fresh=bank.filter(q => originalIds.has(q.id) && q.id.startsWith('tp-original-image-v12-'));assert.equal(fresh.length,64);assert.deepEqual(fresh.reduce((m,q)=>(m[q.domain]=(m[q.domain]||0)+1,m),{}),{"lifeCulture":15,"place":12,"thinkConnect":1,"language":8,"japanConnection":8,"time":20});const older=bank.filter(q=>!q.id.startsWith('tp-original-image-v12-'));const priorJa=new Set(older.map(q=>q.prompt)),priorEn=new Set(older.map(q=>q.translations.en.prompt));for(const q of fresh){assert.ok(!priorJa.has(q.prompt)&&!priorEn.has(q.translations.en.prompt),q.id);assert.ok(isQualityPhotoQuestion(q),q.id);assert.ok(isQualityPhotoQuestion(localizeQuestion(q,'en')),q.id);assert.equal(q.image.url,q.localPhotoPin.deliveryUrl,q.id);if(q.timeZoneEvidence){const {zone,instant}=q.timeZoneEvidence;const a=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23',month:'2-digit',day:'2-digit'}).formatToParts(new Date(instant)).reduce((m,x)=>(m[x.type]=x.value,m),{});assert.equal(q.choices[q.correctIndex],Number(a.month)+'月'+Number(a.day)+'日 '+a.hour+':'+a.minute,q.id);assert.equal(q.translations.en.choices[q.correctIndex],'Jul '+Number(a.day)+', '+a.hour+':'+a.minute,q.id);}}});
