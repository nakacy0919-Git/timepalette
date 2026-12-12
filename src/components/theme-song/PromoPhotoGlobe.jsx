import {memo,useEffect,useState} from 'react';
import {earthImageUrl} from '../opening/CinematicGlobe.jsx';
import {countryFlagImageUrl} from '../../utils/countryFlagImage.js';
import {promoCountries,globeTiles,spotlightMs,photoWaveMs} from './themeSongPromoData.js';

// Adapted from PicSpeak js/home-world.js and css/home-world.css:
// staggered latitude/longitude bands, perspective and compositor-only Y rotation.
const base=import.meta.env.BASE_URL;
const stars=Array.from({length:70},(_,i)=>({x:(i*37.73+3)%100,y:(i*23.39+7)%100,s:1+(i%6)*.58,d:-(i%13)*.53,t:3.6+(i%7)*.76}));
const meteors=[{x:9,y:3,d:-3,t:13},{x:58,y:8,d:-8,t:17},{x:84,y:2,d:-12,t:19},{x:32,y:28,d:-5,t:23},{x:92,y:47,d:-16,t:29}];
function useVisibility(){
 const [visible,setVisible]=useState(()=>!document.hidden);
 useEffect(()=>{const change=()=>setVisible(!document.hidden);document.addEventListener('visibilitychange',change);return()=>document.removeEventListener('visibilitychange',change);},[]);
 return visible;
}
function PromoPhotoGlobe(){
 const [compact,setCompact]=useState(()=>window.matchMedia('(max-width:650px)').matches);
 const visible=useVisibility();
 const [wave,setWave]=useState(0);
 useEffect(()=>{if(!visible)return;const id=setInterval(()=>setWave(v=>(v+1)%promoCountries.length),photoWaveMs);return()=>clearInterval(id);},[visible]);
 useEffect(()=>{const m=window.matchMedia('(max-width:650px)'),change=()=>setCompact(m.matches);m.addEventListener?.('change',change);return()=>m.removeEventListener?.('change',change);},[]);
 return <div className={'tp-promo-world'+(visible?'':' is-hidden')} aria-hidden="true">
  <div className="tp-promo-stars">{stars.map((s,i)=><i key={i} style={{'--x':s.x+'%','--y':s.y+'%','--s':s.s+'px','--d':s.d+'s','--t':s.t+'s'}}/>)}</div>
  <div className="tp-promo-meteors">{meteors.map((m,i)=><i key={i} style={{'--x':m.x+'%','--y':m.y+'%','--d':m.d+'s','--t':m.t+'s'}}/>)}</div>
  <div className="tp-promo-stage">
   <div className="tp-promo-atmosphere"/>
   <div className="tp-promo-sunrise"/>
   <div className="tp-promo-earth" style={{backgroundImage:'url('+earthImageUrl+')'}}/>
   <div className="tp-promo-photo-globe" data-testid="theme-photo-globe" data-wave={wave}>
    {globeTiles(compact,wave).map((tile,i)=><div key={i} className="tp-promo-tile" style={{'--lat':tile.lat+'deg','--lon':tile.lon+'deg','--tw':tile.width}}><img src={base+tile.src.replace(/^\//,'')} alt="" decoding="async" draggable="false"/></div>)}
   </div>
   <div className="tp-promo-orbit tp-promo-orbit-a"/><div className="tp-promo-orbit tp-promo-orbit-b"/><div className="tp-promo-orbit tp-promo-orbit-c"/><div className="tp-promo-orbit tp-promo-orbit-d"/>
  </div>
 </div>;
}
export default memo(PromoPhotoGlobe);
function Spotlight(){
 const [index,setIndex]=useState(0);
 const visible=useVisibility();
 useEffect(()=>{
  if(!visible)return;
  let stopped=false;
  const next=(index+1)%promoCountries.length;
  const img=new Image();
  img.src=base+promoCountries[next][3].replace(/^\//,'');
  const ready=img.decode?img.decode().catch(()=>{}):Promise.resolve();
  const id=setTimeout(()=>{ready.then(()=>{if(!stopped)setIndex(next);});},spotlightMs);
  return()=>{stopped=true;clearTimeout(id);};
 },[index,visible]);
 useEffect(()=>{
  for(let step=1;step<=2;step++){
   const next=new Image();next.src=base+promoCountries[(index+step)%promoCountries.length][3].replace(/^\//,'');
   const flag=new Image();flag.src=countryFlagImageUrl(promoCountries[(index+step)%promoCountries.length][0]).replace('/w80/','/w320/');
  }
 },[index]);
 const [iso,en,ja,photo,credit,license,source]=promoCountries[index];
 const flag=countryFlagImageUrl(iso);
 return <div className="tp-promo-spotlight" style={{'--spotlight-duration':spotlightMs+'ms'}} data-testid="theme-country-spotlight" data-country={iso}>
  <div key={iso} className={'tp-promo-country'+(visible?'':' is-paused')}>
   <img className="tp-promo-country-photo" src={base+photo.replace(/^\//,'')} alt={ja+'の写真'} decoding="async" draggable="false"/>
   <div className="tp-promo-country-shade"/>
   <div className="tp-promo-country-top"><span>197 COUNTRIES · ONE WORLD</span><span>{String(index+1).padStart(2,'0')} / {promoCountries.length}</span></div>
   <div className="tp-promo-country-name">
    <span className="tp-promo-flag"><span aria-hidden="true">{String.fromCodePoint(...iso.toUpperCase().split('').map(c=>127397+c.charCodeAt(0)))}</span><img src={flag.replace('/w80/','/w320/')} alt={ja+'の国旗'} onError={e=>{e.currentTarget.hidden=true;}}/></span>
    <div><strong>{en}</strong><small>{ja}</small></div>
   </div>
   {source&&<a className="tp-promo-credit" href={source} target="_blank" rel="noreferrer">{credit} · {license}</a>}
   <img className="tp-promo-corner-character" src={base+'mascots/globie.webp'} alt="" draggable="false"/>
  </div>
 </div>;
}
export const PromoCountrySpotlight=memo(Spotlight);
