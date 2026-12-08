import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL('../public/'+p,import.meta.url),'utf8'));
test('Discovery entries match existing Natural Earth names and kinds',()=>{
 const data=read('journey-discovery/entries.json');
 assert.equal(data.schemaVersion,1);
 const features=['rivers','lakes','regions','peaks','points'].flatMap(k=>read('journey-natural-earth/'+k+'.json').features);
 const seen=new Set();
 for(const e of data.entries){
  const key=e.kind+':'+e.name;
  assert.ok(!seen.has(key),key);seen.add(key);
  assert.ok(features.some(f=>f.properties.kind===e.kind&&f.properties.en===e.name),key);
  assert.ok(e.summary.trim()&&e.summaryEn.trim(),key);
  for(const p of e.photos){assert.ok(p.file&&p.author&&p.caption);assert.ok(['CC0 1.0','Public domain (worldwide)'].includes(p.license));if(p.license==='CC0 1.0')assert.equal(p.licenseUrl,'https://creativecommons.org/publicdomain/zero/1.0/');else assert.equal(p.licenseUrl,p.sourceUrl);}
  for(const v of e.videos){assert.match(v.id,/^[\w-]{11}$/);assert.ok(v.title);}
 }
});

test('Discovery index and catalog cover every named feature exactly once',()=>{
 const index=read('journey-discovery/feature-index.json');
 const catalog=read('journey-discovery/entries.json');
 const key=e=>e.kind+':'+e.name;
 const expected=new Set(['rivers','lakes','regions','peaks','points'].flatMap(layer=>read('journey-natural-earth/'+layer+'.json').features).map(f=>f.properties).filter(p=>typeof p.en==='string'&&p.en.trim()&&p.kind).map(p=>p.kind+':'+p.en));
 assert.equal(index.schemaVersion,1);
 assert.equal(index.entries.length,993);
 assert.equal(new Set(index.entries.map(key)).size,index.entries.length);
 assert.deepEqual(new Set(index.entries.map(key)),expected);
 assert.equal(catalog.entries.length,index.entries.length);
 assert.deepEqual(new Set(catalog.entries.map(key)),expected);
 for(const e of catalog.entries){
  assert.ok(['draft','map_only'].includes(e.reviewStatus),key(e));
  assert.ok(e.searchQuery?.trim(),key(e));
  assert.ok(Array.isArray(e.photos)&&Array.isArray(e.videos),key(e));
  assert.equal(new Set(e.photos.map(p=>p.file)).size,e.photos.length,key(e));
  assert.equal(new Set(e.videos.map(v=>v.id)).size,e.videos.length,key(e));
  if(e.reviewStatus==='map_only')assert.match(e.summaryEn,/await verification/);
 }
});

test('Source-checked photographs retain bilingual captions and original file URLs',()=>{
 const catalog=read('journey-discovery/entries.json');
 for(const e of catalog.entries)for(const p of e.photos){
  if(p.reviewStatus!=='source_metadata_verified')continue;
  assert.ok(p.captionEn?.trim(),p.file);
  assert.match(p.verifiedOn,/^\d{4}-\d{2}-\d{2}$/);
  const url=new URL(p.sourceUrl);
  assert.equal(url.origin,'https://commons.wikimedia.org');
  assert.equal(decodeURIComponent(url.pathname).replaceAll('_',' '),'/wiki/File:'+p.file.replaceAll('_',' '));
 }
});
