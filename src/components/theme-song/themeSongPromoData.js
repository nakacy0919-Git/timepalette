// All photos are the existing TimePalette geography photographs, not external placeholders.
import {worldSpotlights} from './themeSongWorld197.js';
export const promoCountries=worldSpotlights;
export const photoFiles=["bo-2.jpg","fr-2.jpg","np-1.jpg","jp-2.jpg","ke-1.jpg","br-2.jpg","ca-1.jpg","it-1.jpg","eg-2.jpg","au-2.jpg","in-1.jpg","pe-2.jpg","is-2.jpg","th-1.jpg","ma-1.jpg","nz-2.jpg","kr-1.jpg","mx-1.jpg","za-1.jpg","es-2.jpg","us-2.jpg","ar-2.jpg","cl-1.jpg","gb-1.jpg","gr-2.jpg","no-2.jpg","tz-2.jpg","vn-1.jpg","id-1.jpg","ph-1.jpg","fj-2.jpg","ae-2.jpg","tr-2.jpg","jo-2.jpg","mn-1.jpg","bt-2.jpg","de-1.jpg","ch-1.jpg","pt-1.jpg","se-2.jpg","fi-2.jpg","et-1.jpg","ge-1.jpg"];
export const spotlightMs=6800;
export function globeTiles(compact){
 const bands=compact?[[-32,10],[12,12],[47,8]]:[[-36,14],[6,18],[42,14]];
 let k=0;
 return bands.flatMap(([lat,count],band)=>Array.from({length:count},(_,i)=>({lat,lon:i*360/count+(band%2?180/count:0),width:2*Math.PI*.46*Math.cos(lat*Math.PI/180)/count*.985,src:photoFiles[(k++*11)%photoFiles.length]})));
}
