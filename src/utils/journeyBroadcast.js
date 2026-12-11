import {domesticBroadcastRegion} from './domesticAtlas.js';
import {journeyPositionAt} from './journeyRace.js';
export function broadcastRegion(stop){
 const [lon,lat]=stop?.coordinates||[0,0],c=stop?.continent;
 if(c==='Asia')return lon>=100?'東・東南アジア':lon>=60?'南・中央アジア':'西アジア';
 if(c==='Europe')return 'ヨーロッパ';
 if(c==='Africa')return 'アフリカ';
 if(c==='North America')return '北・中央アメリカ';
 if(c==='South America')return '南アメリカ';
 if(c==='Oceania'||c==='Australia')return 'オセアニア';
 return lat< -50?'南極周辺':lon>=60?'アジア・太平洋':lon< -25?'アメリカ':'ヨーロッパ・アフリカ';
}
export function broadcastGroups(game,teams){
 const groups=new Map();
 for(const team of teams){const stop=game.journeyStops[team.position];if(!stop)continue;const key=domesticBroadcastRegion(game.journeyCountry,stop)||broadcastRegion(stop);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(team);}
 return [...groups].map(([region,teams])=>({region,teams}));
}
export function broadcastTrace(game,team){
 const actual=game.teams[team.id]||team,n=game.journeyStops.length;
 if(!n)return [];
 const steps=game.race?.[team.id]?.roll?.steps;
 const start=steps!=null?actual.position:team.position;
 const count=Math.min(steps??3,Math.max(0,n-1),16);
 return Array.from({length:count+1},(_,i)=>game.journeyStops[journeyPositionAt(game,{...actual,position:start},i)]?.coordinates).filter(p=>Array.isArray(p)&&p.every(Number.isFinite));
}
export function regionCenter(stops){
 const pts=stops.map(s=>s?.coordinates).filter(p=>Array.isArray(p)&&p.every(Number.isFinite));
 if(!pts.length)return {center:[0,0],span:40};
 const first=pts[0][0],lons=pts.map(p=>first+((p[0]-first+540)%360)-180),lats=pts.map(p=>p[1]);
 const mid=(a)=>(Math.min(...a)+Math.max(...a))/2;
 const center=[((Math.round(mid(lons)/10)*10+540)%360)-180,Math.max(-70,Math.min(70,Math.round(mid(lats)/10)*10))];
 return {center,span:Math.max(30,Math.ceil((Math.max(Math.max(...lons)-Math.min(...lons),2*(Math.max(...lats)-Math.min(...lats)))+22)/10)*10)};
}

 // Fit all player positions using the smallest circular longitude interval.
 // Mercator fitting accounts for vertical extent as well as horizontal extent.
 export function liveCamera(stops,w=1000,h=630){
  const pts=stops.map(s=>s?.coordinates).filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite));
  if(!pts.length)return {world:true,lon:0,lat:0,scale:1,span:360};
  const lons=pts.map(p=>(p[0]+360)%360).sort((a,b)=>a-b);
  let gap=-1,first=lons[0];for(let i=0;i<lons.length;i++){const next=i===lons.length-1?lons[0]+360:lons[i+1],d=next-lons[i];if(d>gap){gap=d;first=next%360;}}
  const arc=360-gap,lon=((first+arc/2+540)%360)-180;
  const merc=lat=>Math.log(Math.tan(Math.PI/4+Math.max(-85,Math.min(85,lat))*Math.PI/360));
  const ys=pts.map(p=>merc(p[1])),lo=Math.min(...ys),hi=Math.max(...ys),mid=(lo+hi)/2,lat=(2*Math.atan(Math.exp(mid))-Math.PI/2)*180/Math.PI;
  const span=Math.max(9,arc+Math.max(5,arc*.3)),vertical=Math.max(9*Math.PI/180,(hi-lo)*1.35+.08);
  if(arc>150||hi-lo>2.4||pts.some(p=>Math.abs(p[1])>82))return {world:true,lon:0,lat:0,scale:1,span:360};
  return {world:false,lon,lat,scale:Math.min(w*.82/(span*Math.PI/180),h*.72/vertical),span};
 }
