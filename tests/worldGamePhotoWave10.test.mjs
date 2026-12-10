import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import geography from '../src/data/geography/countries197.json' with { type: 'json' };
import photos from '../src/data/world-games/originalQuizPhotoWave10.json' with { type: 'json' };
import rows from '../src/data/world-games/originalQuizImageQuestions.json' with { type: 'json' };
import { buildOriginalImageQuestions } from '../src/utils/worldOriginalImageQuestions.js';
import { isQualityPhotoQuestion } from '../src/utils/worldGamePhotoQuality.js';
import { questionPool } from '../src/utils/worldGameEngine.js';
import { localizeQuestion } from '../src/utils/worldGameLanguage.js';

test('wave 10 photo questions pass the shared filters in both languages', () => {
 const countries = Object.keys(geography);
 const bank = buildOriginalImageQuestions(countries.map(iso => ({ iso })));
 const originalIds = new Set(rows.map(q => q.id));
 const fresh = bank.filter(q => originalIds.has(q.id) && q.id.startsWith('tp-original-image-v10-'));
 assert.equal(fresh.length, 15);
 assert.equal(new Set(fresh.map(q => q.image.url)).size, 14);
 assert.equal(new Set(rows.map(q => q.id)).size, rows.length);
 const seenPrompts = new Set();
 const answerPositions = new Set();
 for (const q of fresh) {
  const english = localizeQuestion(q, 'en');
  assert.ok(english, q.id);
  for (const localized of [localizeQuestion(q, 'ja'), english]) {
   assert.ok(isQualityPhotoQuestion(localized), q.id);
   assert.equal(localized.choices.length, 4, q.id);
   assert.equal(localized.correctIndex, q.correctIndex, q.id);
   assert.equal(questionPool([localized], [q.country], [q.domain]).length, 1, q.id);
   assert.ok(localized.explanation, q.id);
   assert.ok(!seenPrompts.has(localized.prompt), q.id);
   seenPrompts.add(localized.prompt);
  }
  answerPositions.add(q.correctIndex);
  const photo = photos[q.country];
  assert.ok(photo?.location && photo.captionJa && photo.captionEn, q.id);
  assert.equal(photo.visualReview, 'actual-image-viewed', q.id);
  assert.match(photo.originalUrl, /^https:\/\/upload\.wikimedia\.org\//);
  assert.match(q.contentSourceUrl, /^https:\/\/whc\.unesco\.org\//);
  const bytes = readFileSync(new URL('../public' + q.image.url, import.meta.url));
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', q.id);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), q.localPhotoPin.sha256, q.id);
 }
 assert.equal(answerPositions.size, 4);
});
