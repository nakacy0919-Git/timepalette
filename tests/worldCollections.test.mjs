import test from 'node:test';
import assert from 'node:assert/strict';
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
