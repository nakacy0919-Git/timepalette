import {mkdirSync,writeFileSync} from 'node:fs';
import test from 'node:test';import assert from 'node:assert/strict';
import {reviewElementaryPhotoQuestion,elementaryDecision,matchesElementaryStage} from '../src/utils/elementaryPhotoReview.js';
import {hasCompleteReadings} from '../src/utils/schoolQuestionBank.js';
import {buildOriginalImageQuestions} from '../src/utils/worldOriginalImageQuestions.js';
import {isQualityPhotoQuestion} from '../src/utils/worldGamePhotoQuality.js';
import jp from '../src/data/world-games/japanReleasePhotoQuestions.json' with {type:'json'};
const countries=Array.from({length:26*26},(_,i)=>({iso:String.fromCharCode(97+Math.floor(i/26),97+i%26)}));
test('all current screened elementary photos receive an auditable stage or a middle-school reassignment, with unchanged IDs and answers',()=>{
 const bank=[...new Map([...buildOriginalImageQuestions(countries),...jp].filter(isQualityPhotoQuestion).map(q=>[q.id,q])).values()];
 const elementary=bank.filter(q=>q.gradeBand==='elementary');const counts={total:bank.length,elementary:elementary.length,lower:0,upper:0,middle:0,converted:0,new:0,readingReview:0};
 const audit=[];
 for(const q of elementary){const next=reviewElementaryPhotoQuestion(q);assert.equal(next.id,q.id);assert.equal(next.correctIndex,q.correctIndex);assert.deepEqual(next.translations,q.translations);assert.ok(isQualityPhotoQuestion(next),q.id);assert.ok(['elementary','middle'].includes(next.gradeBand));if(next.gradeBand==='elementary'){assert.ok(hasCompleteReadings(next),q.id);assert.ok(['lower','upper'].includes(next.elementaryStage),q.id);counts[next.elementaryStage]++;}else counts.middle++;if(next.prompt!==q.prompt||next.explanation!==q.explanation||next.choices.some((x,i)=>x!==q.choices[i]))counts.converted++;if(q.id.startsWith('tp-elementary-photo-20261211-'))counts.new++;if(next.elementaryReadingStatus==='manual-review-required')counts.readingReview++;audit.push({id:q.id,country:q.country,domain:q.domain,originalPrompt:q.prompt,originalChoices:q.choices,originalExplanation:q.explanation,prompt:next.prompt,choices:next.choices,correctIndex:next.correctIndex,explanation:next.explanation,readings:next.readings,gradeBand:next.gradeBand,stage:next.elementaryStage,reason:next.elementaryReviewReason,readingStatus:next.elementaryReadingStatus,reviewStatus:next.elementaryReviewStatus});}
 if(process.env.GITHUB_ACTIONS){mkdirSync('artifacts/my-quiz-list',{recursive:true});writeFileSync('artifacts/my-quiz-list/elementary-audit.json',JSON.stringify({counts,questions:audit},null,2));}
 console.log('ELEMENTARY_AUDIT '+JSON.stringify(counts));assert.ok(counts.lower>0&&counts.upper>0&&counts.new>=5);assert.equal(counts.lower+counts.upper+counts.middle,counts.elementary);
});
test('mixed script with verified ruby, unchanged answer and conservative grade assignment',()=>{const q={gradeBand:'elementary',domain:'place',prompt:'しゃしんの やまは どれ？',choices:['やま','かわ','うみ','そら'],correctIndex:0,explanation:'やまが みえます。'};const n=reviewElementaryPhotoQuestion(q);assert.equal(n.prompt,'写真の山はどれ？');assert.equal(n.choices[0],'山');assert.ok(hasCompleteReadings(n));assert.equal(n.elementaryStage,'lower');assert.ok(matchesElementaryStage(n,'lower'));assert.equal(elementaryDecision({...q,prompt:'せかいの じさは どれ？'}).gradeBand,'middle');});
