import test from 'node:test';
import assert from 'node:assert/strict';
import {parseVoiceVotes,voteSummary,resolveVoiceAlternatives,summarizeVoiceResults} from '../src/utils/shuffleVoiceVotes.js';
test('counts answer letters, Japanese pronunciations and full answer phrases',()=>{
 const choices=['オロモ語','英語','ギニアビサウ・クレオール語','アファル語'], readings={'語':'ご','英語':'えいご'};
 assert.deepEqual(parseVoiceVotes('A B A C D',choices,readings),[2,1,1,1]);
 assert.deepEqual(parseVoiceVotes('Ａ、ビー！ シー。ディー エーエー',choices,readings),[3,1,1,1]);
 assert.deepEqual(parseVoiceVotes('答えはAです',choices,readings),[1,0,0,0]);
 assert.deepEqual(parseVoiceVotes('英語、えいご。オロモ語！',choices,readings),[1,2,0,0]);
 assert.deepEqual(parseVoiceVotes('英語英語オロモ語',choices,readings),[1,2,0,0]);
 assert.deepEqual(parseVoiceVotes('English, French, English',['English','French','Spanish','Chinese']),[2,1,0,0]);
 assert.deepEqual(parseVoiceVotes('The answer is English',['English','French','Spanish','Chinese']),[1,0,0,0]);
 assert.deepEqual(parseVoiceVotes('答えは英語です',choices,readings),[0,1,0,0]);
 assert.deepEqual(parseVoiceVotes('クレオール語',choices,readings),[0,0,0,0]);
 assert.deepEqual(parseVoiceVotes('NEW YORK CITY!', ['New York City','York','London','Paris']),[1,0,0,0]);
 assert.deepEqual(parseVoiceVotes('New York', ['New York City','York','London','Paris']),[0,0,0,0]);
 assert.deepEqual(parseVoiceVotes('英語',['英語','英語','中国語','日本語']),[0,0,0,0]);
});
test('vote ratios and ties do not pick a false winner',()=>{
 assert.deepEqual(voteSummary([0,0,0,0]),{total:0,leaders:[],percent:[0,0,0,0]});
 assert.deepEqual(voteSummary([4,2,3,1]),{total:10,leaders:[0],percent:[40,20,30,10]});
 assert.deepEqual(voteSummary([2,2,0,0]).leaders,[0,1]);
});

test('safe recognition of joined letters and consistent label plus answer',()=>{const c=['薄い円盤状','四角いブロック状','大きな球形','細く裂かれた形'];for(const [v,w] of [['えー',[1,0,0,0]],['びー',[0,1,0,0]],['しー',[0,0,1,0]],['でぃー',[0,0,0,1]],['エービーシーディー',[1,1,1,1]],['ABCD',[1,1,1,1]],['答えはディーです',[0,0,0,1]],['B 四角いブロック状',[0,1,0,0]],['B 細く裂かれた形',[0,0,0,0]],['bad',[0,0,0,0]],['これは難しい',[0,0,0,0]],['四角いブロツク状',[0,1,0,0]]])assert.deepEqual(parseVoiceVotes(v,c),w,v);});
test('ambiguous near matches and alternative transcripts do not double count',()=>{const c=['pineapple','pineapplf','banana','orange'];assert.deepEqual(parseVoiceVotes('pineapplg',c),[0,0,0,0]);assert.deepEqual(resolveVoiceAlternatives(['noise','B','ビー'],c).counts,[0,1,0,0]);assert.deepEqual(resolveVoiceAlternatives(['noise','B','C'],c).counts,[0,0,0,0]);assert.deepEqual(resolveVoiceAlternatives(['D','B'],c).counts,[0,0,0,1]);assert.deepEqual(parseVoiceVotes('I like bananas',c),[0,0,0,0]);});

test('rapid voice answers preserve every repeated vote and ignore ordinary words',()=>{
 const c=['10:00','11:00','12:00','08:00'];
 for(const [input,expected] of [
 ['AA A B B B',[3,3,0,0]],['AAABBBCCD',[3,3,2,1]],['ＡＡ ＢＢＢ Ｃ Ｄ',[2,3,1,1]],
 ['エーエー ビービービー シー ディー',[2,3,1,1]],['aa bbb C D',[2,3,1,1]],
 ['noise AA A B B B C D',[3,3,1,1]],['bad add cab',[0,0,0,0]]
 ])assert.deepEqual(parseVoiceVotes(input,c),expected,input);
});
test('recognition snapshots replace interim votes and never duplicate finalized answers',()=>{
 const result=(transcript,isFinal=false)=>Object.assign([{transcript}],{isFinal});
 const snapshots=[
 [[result('A')],[1,0,0,0]],
 [[result('AA B')],[2,1,0,0]],
 [[result('AA B')],[2,1,0,0]],
 [[result('AA B',true)],[2,1,0,0]],
 [[result('AA B',true),result('B C')],[2,2,1,0]],
 [[result('AA B',true),result('BB D',true)],[2,3,0,1]]
 ];
 for(const [results,expected] of snapshots)assert.deepEqual(summarizeVoiceResults(results).counts,expected);
});
