import {memo,useEffect,useRef} from 'react';
import './cinematicEarth.css';

// NASA Blue Marble: local satellite-observation composite, not live imagery.
// Source and rights: public/opening/earth-blue-marble-credit.md.
// Rasterize the atmosphere, solar lighting, photo and rings ONCE. Only the
// finished bitmap moves during the opening; no per-frame canvas draws or filters.
export const earthImageUrl=import.meta.env.BASE_URL+'opening/earth-blue-marble-east.jpg';
function paintEarth(canvas,image){
 const ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx)return false;
 const n=canvas.width;
 ctx.clearRect(0,0,n,n);
 ctx.save();
 ctx.scale(n/600,n/600);
 const c=300,r=252;
 const circle=(x,y,rad)=>{ctx.beginPath();ctx.arc(x,y,rad,0,Math.PI*2)};
 const glow=(x,y,rad,stops)=>{const g=ctx.createRadialGradient(x,y,0,x,y,rad);for(const [t,color] of stops)g.addColorStop(t,color);ctx.fillStyle=g;ctx.fillRect(0,0,600,600)};
 glow(c,c,300,[[0,'transparent'],[.74,'transparent'],[.83,'rgba(70,185,255,.12)'],[.845,'rgba(137,231,255,.60)'],[.88,'rgba(57,164,255,.28)'],[.94,'rgba(31,132,230,.08)'],[1,'transparent']]);
 circle(c,c,r);ctx.save();ctx.clip();
 ctx.fillStyle='#020b1c';ctx.fillRect(0,0,600,600);
 // Match the previous circular crop, but bake the color adjustment into the bitmap.
 if('filter' in ctx)ctx.filter='saturate(1.17) contrast(1.035) brightness(1.24)';
 const side=2*r*1.14;ctx.drawImage(image,c-side/2,c-side/2,side,side);
 if('filter' in ctx)ctx.filter='none';
 const sunshine=ctx.createRadialGradient(140,125,0,140,125,355);
 sunshine.addColorStop(0,'rgba(255,248,216,.23)');sunshine.addColorStop(.5,'rgba(220,249,255,.07)');sunshine.addColorStop(1,'transparent');
 ctx.fillStyle=sunshine;ctx.fillRect(0,0,600,600);
 const shade=ctx.createLinearGradient(80,80,540,540);shade.addColorStop(0,'transparent');shade.addColorStop(.63,'transparent');shade.addColorStop(1,'rgba(0,5,21,.22)');
 ctx.fillStyle=shade;ctx.fillRect(0,0,600,600);ctx.restore();
 const rim=ctx.createLinearGradient(65,64,530,530);rim.addColorStop(0,'#fff6d8');rim.addColorStop(.37,'#d5faff');rim.addColorStop(1,'rgba(100,191,244,.4)');
 circle(c,c,r+.4);ctx.strokeStyle=rim;ctx.lineWidth=1.6;ctx.stroke();
 // Delicate static travel arcs; the whole raster glides, not individual strokes.
 const gold=ctx.createLinearGradient(40,380,550,160);gold.addColorStop(0,'rgba(230,176,91,.08)');gold.addColorStop(.36,'#ffd78d');gold.addColorStop(.62,'#fff6c6');gold.addColorStop(1,'rgba(230,176,91,.12)');
 ctx.beginPath();ctx.moveTo(50,368);ctx.bezierCurveTo(8,281,254,100,453,113);ctx.bezierCurveTo(569,120,610,198,493,317);ctx.bezierCurveTo(389,424,166,479,85,424);ctx.strokeStyle=gold;ctx.globalAlpha=.74;ctx.lineWidth=1.5;ctx.stroke();
 ctx.beginPath();ctx.moveTo(72,154);ctx.bezierCurveTo(161,93,449,228,531,367);ctx.bezierCurveTo(595,476,425,501,249,428);ctx.bezierCurveTo(98,365,11,251,49,190);ctx.strokeStyle='#8ddcff';ctx.globalAlpha=.34;ctx.lineWidth=1;ctx.stroke();ctx.globalAlpha=1;
 glow(124,71,103,[[0,'rgba(255,248,220,.68)'],[.18,'rgba(255,216,145,.22)'],[.55,'rgba(91,202,255,.08)'],[1,'transparent']]);
 ctx.restore();
 return true;
}
function CinematicGlobe({className,onReady}){
 const ref=useRef(null),imageRef=useRef(null);
 useEffect(()=>{
  let active=true;
  const deadline=performance.now()+850;
  const image=imageRef.current,canvas=ref.current;
  if(!image||!canvas)return;
  const render=()=>{if(!active)return;if(performance.now()>deadline){onReady?.();return;}try{if(paintEarth(canvas,image)){canvas.dataset.ready='true';image.style.visibility='hidden';}}catch{/* Keep the decoded photo as a visual fallback. */}onReady?.();};
  const fail=()=>{if(active)onReady?.();};
  if(image.complete&&image.naturalWidth)render();
  else if(typeof image.decode==='function')image.decode().then(render,()=>{if(image.complete&&image.naturalWidth)render();else fail();});
  else {image.addEventListener('load',render,{once:true});image.addEventListener('error',fail,{once:true});}
  return()=>{active=false;image.removeEventListener('load',render);image.removeEventListener('error',fail);};
 },[onReady]);
 return <div className={className+' tp-real-earth'} aria-hidden="true">
  <img ref={imageRef} className="tp-real-earth-fallback" src={earthImageUrl} alt="" width="2048" height="2048" loading="eager" fetchPriority="high" decoding="async" draggable="false"/>
  <canvas ref={ref} className="tp-real-earth-raster" width="1280" height="1280" aria-hidden="true"/>
 </div>;
}
export default memo(CinematicGlobe);
