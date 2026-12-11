import test from 'node:test';
import assert from 'node:assert/strict';
import {getFieldGuide} from '../src/data/adventureFieldGuide.js';
import {fieldGuideStops,fieldGuideStopChapter,fieldGuideRegionBounds} from '../src/utils/fieldGuideRoute.js';
import {domesticJourneyStops} from '../src/utils/domesticJourney.js';
test('all pilot chapters resolve to geographically valid mapped stops',()=>{
 for(const code of ['jp','np','bo']){
  const chapters=getFieldGuide(code),stops=fieldGuideStops(code,chapters);
  assert.deepEqual(stops.flatMap(s=>s.indices).sort((a,b)=>a-b),chapters.map((_,i)=>i));
  assert.equal(new Set(stops.map(s=>s.id)).size,stops.length);
  const [[west,south],[east,north]]=fieldGuideRegionBounds(stops);
  for(const s of stops){const [lon,lat]=s.coordinates;assert.ok(Math.abs(lon)<=180&&Math.abs(lat)<=90);assert.ok(lon>west&&lon<east&&lat>south&&lat<north);}
  assert.ok(east>west&&north>south);
 }
 assert.deepEqual(fieldGuideStops('xx',[]),[]);
 assert.equal(fieldGuideRegionBounds([]),null);
});
test('existing Journey coordinates are reused; same-location chapters share one map pin',()=>{
 const np=fieldGuideStops('np',getFieldGuide('np'));
 assert.deepEqual(np[0].coordinates,domesticJourneyStops('np').find(s=>s.id==='np-dom-kathmandu').coordinates);
 assert.deepEqual(np[1].coordinates,domesticJourneyStops('np').find(s=>s.id==='np-dom-namche').coordinates);
 const chapters=getFieldGuide('bo'),stops=fieldGuideStops('bo',chapters);
 assert.equal(stops.length,3);assert.deepEqual(stops[0].indices,[0,1,5]);
 assert.equal(fieldGuideStopChapter(stops[0],chapters,[],-1),0);
 assert.equal(fieldGuideStopChapter(stops[0],chapters,[chapters[0].id],-1),1);
 assert.equal(fieldGuideStopChapter(stops[0],chapters,[],1),1);
});
