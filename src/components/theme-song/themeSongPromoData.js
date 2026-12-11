// Use the verified local 197-country photo catalog for both the rotating globe and spotlights.
import {worldSpotlights} from './themeSongWorld197.js';

// Alternate familiar destinations with the rest of the world, then keep cycling
// through every country exactly once. No country is excluded from the showcase.
const familiar=worldSpotlights.slice(0,20);
const others=worldSpotlights.slice(20);
// 37 is coprime to 177: deterministic spread instead of long alphabetical runs.
const mixedOthers=others.map((_,i)=>others[(i*37)%others.length]);
const ordered=[];
for(let i=0;i<mixedOthers.length;i++){
 if(i<familiar.length)ordered.push(familiar[i]);
 ordered.push(mixedOthers[i]);
}
export const promoCountries=ordered;
export const photoFiles=promoCountries.map(c=>c[3]);
export const spotlightMs=3400;
export const photoWaveMs=18000;
export function globeTiles(compact,wave=0){
 const bands=compact?[[-52,6],[-26,10],[0,12],[26,10],[52,6]]:[[-52,10],[-26,16],[0,18],[26,16],[52,10]];
 const count=bands.reduce((sum,[,n])=>sum+n,0);
 let k=0;
 return bands.flatMap(([lat,n],band)=>Array.from({length:n},(_,i)=>({
  lat,lon:i*360/n+(band%2?180/n:0),
  width:2*Math.PI*.46*Math.cos(lat*Math.PI/180)/n*.97,
  src:photoFiles[((wave*count+k++)%photoFiles.length+photoFiles.length)%photoFiles.length]
 })));
}
