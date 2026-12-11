import {EXPANDED_ANCHORS} from '../data/adventureCurriculumExpansion.js';
import {domesticJourneyStops} from './domesticJourney.js';

// Share the existing domestic Journey coordinates where a matching stop exists.
// Landmark coordinates are rounded educational reference points, not camera positions.
const anchors={
 ...EXPANDED_ANCHORS,
 'jp-guide-himeji':{id:'himeji',coordinates:[134.694,34.839],source:'https://mapcarta.com/24994764'},
 'jp-guide-itsukushima':{id:'miyajima',stop:'miyajima'},
 'np-guide-kathmandu':{id:'kathmandu',stop:'kathmandu'},
 'np-guide-namche':{id:'namche',stop:'namche'},
 'bo-guide-uyuni':{id:'salar',coordinates:[-67.42,-20.21],source:'https://academic.oup.com/gji/article-pdf/172/1/31/6016693/172-1-31.pdf'},
 'bo-guide-salt':{id:'salar',coordinates:[-67.42,-20.21],source:'https://academic.oup.com/gji/article-pdf/172/1/31/6016693/172-1-31.pdf'}
};
export function fieldGuideStops(country,chapters){
 const domestic=domesticJourneyStops(country);
 const groups=new Map();
 chapters.forEach((chapter,index)=>{
  const a=anchors[chapter.id];if(!a)return;
  const coordinates=a.coordinates||domestic.find(s=>s.id===country+'-dom-'+a.stop)?.coordinates;
  if(!coordinates)return;
  if(!groups.has(a.id))groups.set(a.id,{id:a.id,coordinates,label:chapter.place,labelEn:chapter.placeEn,source:a.source||null,indices:[]});
  groups.get(a.id).indices.push(index);
 });
 return [...groups.values()];
}
export function fieldGuideStopChapter(stop,chapters,completed,active){
 if(stop.indices.includes(active))return active;
 return stop.indices.find(i=>!completed.includes(chapters[i].id))??stop.indices[0];
}
export function fieldGuideRegionBounds(stops){
 if(!stops.length)return null;
 const xs=stops.map(s=>s.coordinates[0]),ys=stops.map(s=>s.coordinates[1]);
 const x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2;
 const dx=Math.max(.85,(Math.max(...xs)-Math.min(...xs))*.7),dy=Math.max(.55,(Math.max(...ys)-Math.min(...ys))*.7);
 return [[x-dx,y-dy],[x+dx,y+dy]];
}
