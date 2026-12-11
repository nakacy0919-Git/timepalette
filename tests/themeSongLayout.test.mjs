import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const jsx=readFileSync(new URL('../src/components/theme-song/ThemeSongPage.jsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/components/theme-song/themeSong.css',import.meta.url),'utf8');
test('theme song keeps lyric lines and removes section headings/navigation',()=>{assert.doesNotMatch(jsx,/tp-song-sections|setSelected|const jump=/);assert.doesNotMatch(jsx,/<h3>|sections\.map/);assert.match(jsx,/lyricLines\.map/);assert.match(jsx,/tabIndex=\{0\} aria-label="歌詞を上下にスクロール"/);});
test('theme song viewport layout has independently scrollable lyrics and compact controls',()=>{assert.match(css,/\.tp-song\{height:100dvh;min-height:0/);assert.match(css,/\.tp-song-lines\{flex:1 1 0;min-height:0;max-height:none;overflow-x:hidden;overflow-y:auto/);assert.match(css,/grid-template-rows:auto minmax\(0,1fr\)/);assert.match(jsx,/tp-song-progress/);assert.match(jsx,/aria-label="リピート"/);assert.match(jsx,/aria-label="再生速度"/);});

test('karaoke centers every cue and recomputes geometry on resizing, with edge spacers',()=>{assert.match(jsx,/centeredScrollTarget\(/);assert.match(jsx,/ResizeObserver/);assert.match(jsx,/tp-song-edge-start/);assert.match(jsx,/tp-song-edge-end/);assert.doesNotMatch(jsx,/manualUntil|r\.top>=p\.top/);assert.match(css,/overflow-anchor:none/);});
