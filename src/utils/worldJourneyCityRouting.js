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
 return permutations(group);
}
// Jointly optimize all city blocks. The triangle excess penalizes sharp reversals.
// Score the open forward itinerary rather than allowing the closing edge to distort its direction.
export function optimizeJourneyCityGroups(groups,heading='auto'){
 if(!groups.length)return [];
 const cache=new Map();
 const distance=(a,b)=>{if(!a||!b)return 0;const key=a.id<b.id?a.id+'|'+b.id:b.id+'|'+a.id;if(!cache.has(key)){const value=geographicDistance(a.coordinates,b.coordinates);cache.set(key,Number.isFinite(value)?value:1e7);}return cache.get(key);};
 const bend=(a,b,c)=>a&&b&&c?1.15*Math.max(0,distance(a,b)+distance(b,c)-distance(a,c)):0;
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
