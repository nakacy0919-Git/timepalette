// Educational world circuit; fixed forward itinerary, not real travel or border advice.
export const WORLD_JOURNEY_COUNTRIES=Object.freeze([
 'jp kr kp cn tw ph',
 'bn tl id sg my',
 'th kh vn la mm',
 'bd bt np in lk mv',
 'pk af tm uz tj kg kz mn',
 'ru fi se no is ie gb dk',
 'nl be lu fr pt es ad mc',
 'it va sm mt ch li at de cz sk pl',
 'lt lv ee by ua md ro',
 'hu si hr ba me al mk rs bg gr',
 'cy tr ge am az',
 'ir iq kw bh qa ae om ye sa jo ps il lb sy',
 'eg ly tn dz ma eh mr',
 'sn gm gw gn sl lr ci gh tg bj bf ml ne td sd er dj so et ss',
 'ug ke rw bi tz km sc mu mg',
 'mz mw zm zw bw sz ls za na ao',
 'cd cg ga gq st cm cf ng cv',
 'br py uy ar cl bo pe ec co ve gy sr',
 'tt gd vc bb lc dm ag kn do ht jm cu bs',
 'pa cr ni hn sv gt bz mx us ca',
 'ki ws to tv fj vu nz au pg sb nr mh fm pw',
].join(' ').split(' '));
const order=new Map(WORLD_JOURNEY_COUNTRIES.map((code,i)=>[code,i]));
export function fixedJourneyRoute(ids,start){
 const selected=[...new Set(ids)];
 const route=selected.sort((a,b)=>(order.get(a)??Infinity)-(order.get(b)??Infinity)||a.localeCompare(b));
 const offset=route.indexOf(start);
 return offset>0?[...route.slice(offset),...route.slice(0,offset)]:route;
}
