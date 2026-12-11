// All photos are the existing TimePalette geography photographs, not external placeholders.
export const promoCountries=[["bo","Bolivia","ボリビア","bo-2"],["fr","France","フランス","fr-2"],["np","Nepal","ネパール","np-1"],["jp","Japan","日本","jp-2"],["ke","Kenya","ケニア","ke-1"],["br","Brazil","ブラジル","br-2"],["ca","Canada","カナダ","ca-1"],["it","Italy","イタリア","it-1"],["eg","Egypt","エジプト","eg-2"],["au","Australia","オーストラリア","au-2"],["in","India","インド","in-1"],["pe","Peru","ペルー","pe-2"],["is","Iceland","アイスランド","is-2"],["th","Thailand","タイ","th-1"],["ma","Morocco","モロッコ","ma-1"],["nz","New Zealand","ニュージーランド","nz-2"],["kr","South Korea","韓国","kr-1"],["mx","Mexico","メキシコ","mx-1"],["za","South Africa","南アフリカ","za-1"],["es","Spain","スペイン","es-2"]];
export const photoFiles=["bo-2.jpg","fr-2.jpg","np-1.jpg","jp-2.jpg","ke-1.jpg","br-2.jpg","ca-1.jpg","it-1.jpg","eg-2.jpg","au-2.jpg","in-1.jpg","pe-2.jpg","is-2.jpg","th-1.jpg","ma-1.jpg","nz-2.jpg","kr-1.jpg","mx-1.jpg","za-1.jpg","es-2.jpg","us-2.jpg","ar-2.jpg","cl-1.jpg","gb-1.jpg","gr-2.jpg","no-2.jpg","tz-2.jpg","vn-1.jpg","id-1.jpg","ph-1.jpg","fj-2.jpg","ae-2.jpg","tr-2.jpg","jo-2.jpg","mn-1.jpg","bt-2.jpg","de-1.jpg","ch-1.jpg","pt-1.jpg","se-2.jpg","fi-2.jpg","et-1.jpg","ge-1.jpg"];
export const spotlightMs=6800;
export function globeTiles(compact){
 const bands=compact?[[-54,4],[-27,7],[0,10],[27,7],[54,4]]:[[-64,6],[-42,9],[-21,12],[0,14],[21,12],[42,9],[64,6]];
 let k=0;
 return bands.flatMap(([lat,count],band)=>Array.from({length:count},(_,i)=>({lat,lon:i*360/count+(band%2?180/count:0),width:Math.min(.215,2*Math.PI*.40*Math.cos(lat*Math.PI/180)/count*.89),src:photoFiles[(k++*11)%photoFiles.length]})));
}
