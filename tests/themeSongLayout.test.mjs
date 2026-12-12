import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const jsx=readFileSync(new URL('../src/components/theme-song/ThemeSongPage.jsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/components/theme-song/themeSong.css',import.meta.url),'utf8');
test('theme song keeps lyric lines and removes section headings/navigation',()=>{assert.doesNotMatch(jsx,/tp-song-sections|setSelected|const jump=/);assert.doesNotMatch(jsx,/<h3>|sections\.map/);assert.match(jsx,/lyricLines\.map/);assert.match(jsx,/tabIndex=\{0\} aria-label="歌詞を上下にスクロール"/);});
test('theme song viewport layout has independently scrollable lyrics and compact controls',()=>{assert.match(css,/\.tp-song\{height:100dvh;min-height:0/);assert.match(css,/\.tp-song-lines\{flex:1 1 0;min-height:0;max-height:none;overflow-x:hidden;overflow-y:auto/);assert.match(css,/grid-template-rows:auto minmax\(0,1fr\)/);assert.match(jsx,/tp-song-progress/);assert.match(jsx,/aria-label="リピート"/);assert.match(jsx,/aria-label="再生速度"/);});

test('karaoke starts at top and centers later cues, with stable highlight even without browser metadata',()=>{assert.match(jsx,/centeredScrollTarget\(/);assert.match(jsx,/ResizeObserver/);assert.doesNotMatch(jsx,/tp-song-edge-start|manualUntil|r\.top>=p\.top/);assert.match(jsx,/tp-song-edge-end/);assert.match(jsx,/focusIndex===0\?0:/);assert.match(jsx,/recordingCues\(\)/);assert.match(jsx,/tp-song-lyric-gold/);assert.doesNotMatch(css,/--song-leading-space|text-fill-color:transparent/);assert.match(css,/overflow-anchor:none/);});

import {existsSync} from 'node:fs';
import {promoCountries,photoFiles,globeTiles,spotlightMs,photoWaveMs} from '../src/components/theme-song/themeSongPromoData.js';
test('promotion uses real local photos, true perspective and country spotlight without changing karaoke',()=>{
 assert.equal(promoCountries.length,197);assert.equal(new Set(promoCountries.map(c=>c[0])).size,197);for(const c of promoCountries)assert.ok(existsSync(new URL('../public'+c[3],import.meta.url)),c[0]);assert.equal(new Set(photoFiles).size,197);
 for(const file of photoFiles)assert.ok(existsSync(new URL('../public'+file,import.meta.url)),file);
 assert.equal(globeTiles(false).length,70);assert.equal(globeTiles(true).length,44);assert.equal(spotlightMs,3400);
 assert.match(jsx,/<PromoPhotoGlobe\/>/);assert.match(jsx,/<PromoCountrySpotlight\/>/);assert.match(jsx,/data-language="both"/);assert.doesNotMatch(jsx,/setLanguage|tp-song-language/);assert.match(jsx,/\[loop,setLoop\]=useState\(true\)/);
 assert.match(css,/transform-style:preserve-3d/);assert.match(css,/rotateY\(360deg\)/);assert.match(css,/tp-country-fly/);
});

test('deluxe promo rotates five photo bands through all 197 countries without exclusions',()=>{assert.equal(new Set(globeTiles(false).map(t=>t.lat)).size,5);assert.equal(new Set(globeTiles(true).map(t=>t.lat)).size,5);for(const compact of [false,true]){const seen=new Set();for(let i=0;i<Math.ceil(197/globeTiles(compact).length);i++)for(const t of globeTiles(compact,i))seen.add(t.src);assert.equal(seen.size,197);}assert.equal(photoWaveMs,18000);assert.equal(promoCountries[0][0],'bo');assert.notEqual(promoCountries[1][0],'fr');assert.equal(promoCountries[2][0],'fr');assert.doesNotMatch(jsx,/197か国、ひとつの地球。/);assert.match(css,/tp-deluxe-meteor/);assert.match(css,/tp-deluxe-twinkle/);});

test('azure glass edge navigation hides home in fullscreen and centers playback',()=>{assert.match(jsx,/!full&&<button[^>]+aria-label="ホーム"/);assert.match(jsx,/<House size=/);assert.match(jsx,/!large&&<header/);assert.match(css,/position:absolute;inset:0;display:block;width:auto;max-width:none;height:0/);assert.match(css,/\.tp-song-promo \.tp-song-controls \.tp-song-play\{grid-column:3;grid-row:1/);assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\) minmax\(48px,1fr\) repeat\(2,minmax\(0,1fr\)\)/);});

const mobileCss=readFileSync(new URL('../src/components/theme-song/themeSongMobile.css',import.meta.url),'utf8');
test('portrait phone uses independent visual, lyrics and bottom playback with shared audio',()=>{assert.match(jsx,/tp-song-visual/);assert.match(jsx,/tp-song-mobile-worldline/);assert.match(jsx,/tp-song-transport/);assert.equal((jsx.match(/<audio /g)||[]).length,1);assert.match(mobileCss,/grid-template-areas:'visual' 'lyrics' 'transport'/);assert.match(mobileCss,/orientation:portrait/);assert.match(mobileCss,/tp-mobile-country-fly/);assert.match(mobileCss,/tp-song-player\{display:contents\}/);});

test('home brand and theme song navigation occupy separate flow space',()=>{const home=readFileSync(new URL('../src/components/world-learning/WorldAdventureHome.jsx',import.meta.url),'utf8');const nav=readFileSync(new URL('../src/components/navigation/HomeToolsButton.jsx',import.meta.url),'utf8');const styles=readFileSync(new URL('../src/components/world-learning/worldActivityHome.css',import.meta.url),'utf8');assert.match(home,/<header className="tp-home-brand tp-home-brand-bar">[^\n]*<HomeToolsButton/);assert.doesNotMatch(nav,/absolute right-4 top-4/);assert.match(nav,/Color Your World/);assert.match(nav,/data-testid="home-theme-song"/);assert.match(styles,/\.tp-home-brand-bar\{flex-direction:column/);assert.match(styles,/grid-template-columns:minmax\(0,1fr\) 44px 44px/);});
