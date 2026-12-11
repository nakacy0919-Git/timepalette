import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const jsx=readFileSync(new URL('../src/components/theme-song/ThemeSongPage.jsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/components/theme-song/themeSong.css',import.meta.url),'utf8');
test('theme song keeps lyric lines and removes section headings/navigation',()=>{assert.doesNotMatch(jsx,/tp-song-sections|setSelected|const jump=/);assert.doesNotMatch(jsx,/<h3>|sections\.map/);assert.match(jsx,/lyricLines\.map/);assert.match(jsx,/tabIndex=\{0\} aria-label="歌詞を上下にスクロール"/);});
test('theme song viewport layout has independently scrollable lyrics and compact controls',()=>{assert.match(css,/\.tp-song\{height:100dvh;min-height:0/);assert.match(css,/\.tp-song-lines\{flex:1 1 0;min-height:0;max-height:none;overflow-x:hidden;overflow-y:auto/);assert.match(css,/grid-template-rows:auto minmax\(0,1fr\)/);assert.match(jsx,/tp-song-progress/);assert.match(jsx,/aria-label="リピート"/);assert.match(jsx,/aria-label="再生速度"/);});

test('karaoke starts at top and centers later cues, with stable highlight even without browser metadata',()=>{assert.match(jsx,/centeredScrollTarget\(/);assert.match(jsx,/ResizeObserver/);assert.doesNotMatch(jsx,/tp-song-edge-start|manualUntil|r\.top>=p\.top/);assert.match(jsx,/tp-song-edge-end/);assert.match(jsx,/focusIndex===0\?0:/);assert.match(jsx,/recordingCues\(\)/);assert.match(jsx,/tp-song-lyric-gold/);assert.doesNotMatch(css,/--song-leading-space|text-fill-color:transparent/);assert.match(css,/overflow-anchor:none/);});

import {existsSync} from 'node:fs';
import {promoCountries,photoFiles,globeTiles,spotlightMs} from '../src/components/theme-song/themeSongPromoData.js';
test('promotion uses real local photos, true perspective and country spotlight without changing karaoke',()=>{
 assert.equal(promoCountries.length,197);assert.equal(new Set(promoCountries.map(c=>c[0])).size,197);for(const c of promoCountries)assert.ok(existsSync(new URL('../public'+c[3],import.meta.url)),c[0]);assert.equal(new Set(photoFiles).size,43);
 for(const file of photoFiles)assert.ok(existsSync(new URL('../public/geography/photos197/'+file,import.meta.url)),file);
 assert.equal(globeTiles(false).length,46);assert.equal(globeTiles(true).length,30);assert.equal(spotlightMs,6800);
 assert.match(jsx,/<PromoPhotoGlobe\/>/);assert.match(jsx,/<PromoCountrySpotlight\/>/);assert.match(jsx,/data-language="both"/);assert.doesNotMatch(jsx,/setLanguage|tp-song-language/);assert.match(jsx,/\[loop,setLoop\]=useState\(true\)/);
 assert.match(css,/transform-style:preserve-3d/);assert.match(css,/rotateY\(360deg\)/);assert.match(css,/tp-country-fly/);
});
