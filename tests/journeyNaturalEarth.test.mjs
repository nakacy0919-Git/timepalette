import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {geoMercator,geoPath,geoArea} from 'd3-geo';
const counts={rivers:358,lakes:412,regions:273,peaks:86,points:4};
const load=key=>JSON.parse(readFileSync(new URL('../public/journey-natural-earth/'+key+'.json',import.meta.url),'utf8'));
const inspect=c=>{if(typeof c[0]==='number'){assert.ok(c.length>=2&&c.every(Number.isFinite));assert.ok(Math.abs(c[0])<=180&&Math.abs(c[1])<=90);}else{assert.ok(c.length>0);c.forEach(inspect);}};
test('Natural Earth v5.1.2 geometry is vendored, valid and correctly oriented',()=>{
 for(const [key,count] of Object.entries(counts)){
  const layer=load(key);assert.equal(layer.type,'FeatureCollection');assert.equal(layer.features.length,count);
  for(const f of layer.features){inspect(f.geometry.coordinates);if(['Polygon','MultiPolygon'].includes(f.geometry.type)){const rings=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;for(const poly of rings)for(const ring of poly){assert.ok(ring.length>=4);assert.deepEqual(ring[0],ring.at(-1));}assert.ok(geoArea(f)<2*Math.PI,'Unexpected global polygon: '+f.properties.en);}}
 }
});
test('Named world geography uses actual vector paths and elevations',()=>{
 const rivers=load('rivers').features,lakes=load('lakes').features,regions=load('regions').features,peaks=load('peaks').features;
 for(const name of ['Nile','Amazonas','Yangtze','Danube'])assert.ok(rivers.some(f=>f.properties.en===name),name);
 for(const name of ['Himalayas','Andes','Sahara','Rocky Mountains'])assert.ok(regions.some(f=>f.properties.en===name),name);
 assert.ok(lakes.some(f=>/バイカル/.test(f.properties.name)));
 assert.ok(peaks.some(f=>f.properties.en==='Mount Everest'&&f.properties.elevation>8800));
 const path=geoPath(geoMercator().center([30,27]).scale(800).translate([400,200]).clipExtent([[0,0],[800,400]]));
 assert.ok(rivers.filter(f=>f.properties.en==='Nile').some(f=>path(f)?.startsWith('M')));
});
