import {geographicDistance} from './worldGameStrategy.js';
// Fixed anchor corridors prevent obvious reversals; IDs and labels remain unchanged.
const corridors=Object.freeze({
 jp:['Sapporo','Aomori','Sendai','Niigata','Tokyo','Nagano','Kanazawa','Nagoya','Osaka','Hiroshima','Fukuoka'],
 kr:['Jeju','Busan','Seoul'],
 kp:['Namp’o','Pyongyang','Hamhŭng'],
 cn:['Beijing','Xi’an','Shanghai'],
 tw:['Taipei','New Taipei City','Taichung'],
 ph:['Quezon City','Manila','Davao'],
});
function permutations(items){if(items.length<2)return [items];return items.flatMap((item,i)=>permutations(items.filter((_,j)=>j!==i)).map(tail=>[item,...tail]));}
function candidates(group,heading){
 const anchor=corridors[group[0]?.country];
 if(group[0]?.country==='jp'&&anchor&&anchor.length===group.length&&anchor.every(name=>group.some(s=>s.labelEn===name))){const a=anchor.map(name=>group.find(s=>s.labelEn===name));return heading==='north'||heading==='east'?[a.slice().reverse()]:[a];}
 if((heading==='auto'||heading==='west')&&['kr','kp','tw','ph'].includes(group[0]?.country)&&anchor&&anchor.length===group.length&&anchor.every(name=>group.some(s=>s.labelEn===name)))return [anchor.map(name=>group.find(s=>s.labelEn===name))];
 return permutations(group);
}
// Jointly optimize all city blocks. The triangle excess penalizes sharp reversals.
// Score the open forward itinerary rather than allowing the closing edge to distort its direction.
export function optimizeJourneyCityGroups(groups,heading='auto'){
 if(!groups.length)return [];
 const cache=new Map();
 const distance=(a,b)=>{if(!a||!b)return 0;const key=a.id<b.id?a.id+'|'+b.id:b.id+'|'+a.id;if(!cache.has(key)){const value=geographicDistance(a.coordinates,b.coordinates);cache.set(key,Number.isFinite(value)?value:1e7);}return cache.get(key);};
 const bend=(a,b,c)=>{if(!a||!b||!c)return 0;const ab=distance(a,b),bc=distance(b,c),ex=Math.max(0,ab+bc-distance(a,c)),small=Math.min(ab,bc),ratio=small?ex/(2*small):0;return 1.15*ex+(small>50?1500*Math.max(0,ratio-.55)+(ratio>.85?1500:0):0);};
 const internal=g=>g.reduce((sum,b,i)=>sum+(i?distance(g[i-1],b):0)+(i>1?bend(g[i-2],g[i-1],b):0),0);
 const join=(a,b)=>distance(a.at(-1),b[0])+bend(a.at(-2),a.at(-1),b[0])+bend(a.at(-1),b[0],b[1]);
 const layers=groups.map(group=>candidates(group,heading));
 let prev=layers[0].map(group=>({cost:internal(group),parent:-1}));const history=[prev];
 for(let k=1;k<layers.length;k++){
  const next=layers[k].map(group=>{const inner=internal(group);let best={cost:Infinity,parent:0};for(let i=0;i<prev.length;i++){const cost=prev[i].cost+join(layers[k-1][i],group)+inner;if(cost<best.cost-1e-8)best={cost,parent:i};}return best;});
  history.push(next);prev=next;
 }
 let index=prev.reduce((best,x,i)=>x.cost<prev[best].cost?i:best,0);const chosen=[];
 for(let k=layers.length-1;k>=0;k--){chosen.unshift(layers[k][index]);index=history[k][index].parent;}
 return chosen.flat();
}

// Reproducible quality audit for the forward itinerary, excluding the closing lap and goal overshoot.
export function auditJourneyStops(stops){let distanceKm=0,turnExcessKm=0;const sharpTurns=[],longLegs=[];for(let i=1;i<stops.length;i++){const a=stops[i-1],b=stops[i],bc=geographicDistance(a.coordinates,b.coordinates);distanceKm+=bc;if(bc>3000)longLegs.push({from:a.id,to:b.id,km:Math.round(bc)});if(i>1){const p=stops[i-2],ab=geographicDistance(p.coordinates,a.coordinates),ex=Math.max(0,ab+bc-geographicDistance(p.coordinates,b.coordinates)),small=Math.min(ab,bc);turnExcessKm+=ex;if(small>50&&ex/(2*small)>.85)sharpTurns.push({index:i-1,country:a.country,from:p.label,via:a.label,to:b.label,extraKm:Math.round(ex)});}}return{distanceKm:Math.round(distanceKm),turnExcessKm:Math.round(turnExcessKm),sharpTurns,longLegs};}
