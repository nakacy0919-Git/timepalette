import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {lyricLines,recordingCues,lyricAt} from '../src/components/theme-song/themeSongSync.js';
import {audioAlignment} from '../src/components/theme-song/themeSongAlignment.js';
test('real recording line starts cover the supplied lyrics',()=>{const cues=recordingCues(84.36);assert.equal(cues.length,28);assert.deepEqual(cues.map(r=>r.line),lyricLines.map(r=>r.en));assert.ok(audioAlignment.wordCoverage>.9);assert.equal(cues[3].start,13.6);assert.equal(cues[11].start,43.3);assert.equal(cues[27].start,81.32);assert.deepEqual(recordingCues(100),[]);});
test('actual playback clock drives line color and pauses in instrumental gaps',()=>{const cues=recordingCues(84.36);for(let i=0;i<cues.length;i++){const r=cues[i];assert.equal(lyricAt(cues,r.start).index,i);assert.equal(lyricAt(cues,r.start).singing,true);assert.ok(Math.abs(lyricAt(cues,(r.start+r.end)/2).progress-.5)<1e-8);}assert.equal(lyricAt(cues,2.5).singing,false);assert.equal(lyricAt(cues,43.3).index,11);assert.equal(lyricAt(cues,0).index,0);assert.equal(lyricAt(cues,83).singing,false);assert.equal(lyricAt(cues,83).index,28);});
test('audio alignment is tied to exact MP3 and users do not calibrate',()=>{const audio=readFileSync(new URL('../src/assets/audio/timepalette_theme.mp3',import.meta.url));assert.equal(createHash('sha256').update(audio).digest('hex'),audioAlignment.sha256);const jsx=readFileSync(new URL('../src/components/theme-song/ThemeSongPage.jsx',import.meta.url),'utf8');assert.doesNotMatch(jsx,/同期調整|startRecording|estimateCues|localStorage/);assert.match(jsx,/recordingCues\(duration\)/);assert.match(jsx,/audio.current.currentTime/);});
