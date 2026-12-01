import test from 'node:test';
import assert from 'node:assert/strict';
import {rubySegments,hasCompleteReadings,provisionalGrade} from '../src/utils/schoolQuestionBank.js';
const elementary={id:'test',domain:'place',gradeBand:'elementary',prompt:'日本の首都は？',choices:['東京','大阪','京都','神戸'],explanation:'東京です。',readings:{日本:'にほん',首都:'しゅと',東京:'とうきょう',大阪:'おおさか',京都:'きょうと',神戸:'こうべ'}};
test('ruby keeps kanji and annotates questions, options, explanations',()=>{for(const value of [elementary.prompt,...elementary.choices,elementary.explanation])assert.equal(rubySegments(value,elementary.readings).map(p=>p.text).join(''),value);assert.deepEqual(rubySegments('日本の首都',elementary.readings),[{text:'日本',reading:'にほん'},{text:'の'},{text:'首都',reading:'しゅと'}]);assert.equal(hasCompleteReadings(elementary),true);assert.equal(provisionalGrade(elementary,{}).gradeBand,'elementary');});
test('unannotated Japanese elementary questions do not enter elementary pool',()=>{const q={...elementary,readings:{日本:'にほん'}};assert.equal(hasCompleteReadings(q),false);assert.equal(provisionalGrade(q,{}).gradeBand,'middle');});
test('katakana and hiragana need no ruby',()=>{assert.deepEqual(rubySegments('フランスです',{}),[{text:'フランスです'}]);});
