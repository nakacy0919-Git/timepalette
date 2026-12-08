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
  for(const p of e.photos){assert.ok(p.file&&p.author&&p.caption);assert.match(p.license,/^(CC0 1\.0|CC BY(?:-SA)? [34]\.0)$/);assert.match(p.licenseUrl,/^https:\/\/creativecommons\.org\//);}
  for(const v of e.videos){assert.match(v.id,/^[\w-]{11}$/);assert.ok(v.title);}
 }
});
