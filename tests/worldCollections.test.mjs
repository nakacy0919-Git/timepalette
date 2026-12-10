import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matchSpokenCountries,normalizeCountryText,sanitizeCollectionIds,readCollections,writeCollections,collectionGridLayout} from '../src/utils/worldCollections.js';
const countries=[{iso:'us',nameJa:'アメリカ合衆国',nameEn:'United States'},{iso:'kr',nameJa:'韓国',nameEn:'South Korea'},{iso:'br',nameJa:'ブラジル',nameEn:'Brazil'},{iso:'sd',nameJa:'スーダン',nameEn:'Sudan'},{iso:'ss',nameJa:'南スーダン',nameEn:'South Sudan'},{iso:'au',nameJa:'オーストラリア',nameEn:'Australia'},{iso:'gb',nameJa:'イギリス',nameEn:'United Kingdom'}];
test('voice input recognizes multiple Japanese names and deduplicates',()=>assert.deepEqual(matchSpokenCountries('あめりか、かんこく、ブラジル、アメリカ',countries),['us','kr','br']));
test('long country name takes precedence',()=>assert.deepEqual(matchSpokenCountries('South Sudan, Sudan, South Korea',countries,'en'),['ss','sd','kr']));
test('English short aliases do not match unrelated words',()=>assert.deepEqual(matchSpokenCountries('Australia and UK',countries,'en'),['au','gb']));
test('kana normalization and valid unique codes',()=>{assert.equal(normalizeCountryText('ﾌﾞﾗｼﾞﾙ'),'ぶらじる');assert.deepEqual(sanitizeCollectionIds(['br','br','xx','kr'],countries),['br','kr']);});
test('collections persist, and invalid codes are discarded',()=>{let value;const storage={getItem:()=>value,setItem:(_,v)=>{value=v;}};assert.equal(writeCollections([{id:'x',name:'Class',ids:['br','xx']}],storage),true);assert.deepEqual(readCollections(countries,storage),[{id:'x',name:'Class',ids:['br']}]);});

test('collection layout fits every flag without clipping at tablet sizes',()=>{
 for(const n of [1,5,12,20,40,80,197]){
  const {columns,rows,size,gap}=collectionGridLayout(n,350,440);
  assert.ok(columns*rows>=n);
  assert.ok(columns*size+(columns-1)*gap<=350);
  assert.ok(rows*size/1.4+(rows-1)*gap<=440);
 }
 assert.ok(collectionGridLayout(5,350,440).size>collectionGridLayout(40,350,440).size);
});
test('collection grid keeps minimum tile size on tiny screens',()=>assert.equal(collectionGridLayout(197,100,30).size,20));

test('voice and filters remain outside the independently scrollable flag cards',()=>{
 const source=readFileSync(new URL('../src/components/world-games/WorldCollection.jsx',import.meta.url),'utf8');
 const style=readFileSync(new URL('../src/components/world-games/worldCollection.css',import.meta.url),'utf8');
 const head=source.slice(source.indexOf('<header className="wc-header"'),source.indexOf('</header>'));
 assert.ok(head.includes('className="wc-voice"'));
 assert.ok(head.includes('className="wc-close"'));
 assert.equal((source.match(/className="wc-voice"/g)||[]).length,1);
 assert.ok(source.indexOf('className="wc-tools"')<source.indexOf('className="wc-gallery-scroll"'));
 assert.ok(source.indexOf('className="wc-gallery-scroll"')<source.indexOf('className="wc-grid"'));
 assert.match(style,/\.wc-gallery\{display:flex;flex-direction:column;overflow:hidden/);
 assert.match(style,/\.wc-gallery-scroll\{[^}]*overflow-y:auto/);
});

test('setup pages use intrinsic fitting and Journey measures the prompt separately',()=>{
 const dir=new URL('../src/components/world-games/',import.meta.url);
 const read=name=>readFileSync(new URL(name,dir),'utf8');
 const hub=read('WorldGameHub.jsx'),battle=read('BattleRush.jsx'),hook=read('useWorldViewportFit.js'),css=read('worldViewportFit.css');
 assert.match(hub,/ref=\{setupFitRef\}/);assert.match(battle,/ref=\{setupFitRef\}/);assert.match(hub,/ref=\{promptRef\}/);
 assert.match(hook,/heading\.scrollHeight<=available/);assert.match(hook,/img\.naturalWidth\/img\.naturalHeight/);
 assert.match(css,/\.wg-guided-body\{flex:none!important;height:auto!important;max-height:none!important;overflow:visible!important/);
});
