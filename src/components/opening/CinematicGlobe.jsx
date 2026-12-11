import {memo} from 'react';
import './cinematicEarth.css';

// NASA Blue Marble (2002), Eastern Hemisphere. Satellite-observation composite.
// The verified original JPEG is bundled locally; no external requests at playback.
// Source: https://commons.wikimedia.org/wiki/File:Earth_Eastern_Hemisphere.jpg
function CinematicGlobe({className}){
 return <div className={className+' tp-real-earth'} aria-hidden="true">
   <div className="tp-real-earth-halo"/>
   <div className="tp-real-earth-sunrise"/>
   <div className="tp-real-earth-disc">
    <img src={import.meta.env.BASE_URL+'opening/earth-blue-marble-east.jpg'} alt="" width="2048" height="2048" loading="eager" fetchPriority="high" decoding="async" draggable="false"/>
    <div className="tp-real-earth-light"/>
   </div>
   <div className="tp-real-earth-rim"/>
   <div className="tp-real-earth-sun-glint"/>
   <svg className="tp-real-earth-orbits" viewBox="0 0 600 600" fill="none" aria-hidden="true">
    <defs><linearGradient id="tp-real-earth-gold"><stop stopColor="#e6b05b" stopOpacity="0"/><stop offset=".36" stopColor="#ffd78d"/><stop offset=".62" stopColor="#fff6c6"/><stop offset="1" stopColor="#e6b05b" stopOpacity="0"/></linearGradient></defs>
    <path d="M50 368C8 281 254 100 453 113C569 120 610 198 493 317C389 424 166 479 85 424" stroke="url(#tp-real-earth-gold)" strokeWidth="1.5" opacity=".74"/>
    <path d="M72 154C161 93 449 228 531 367C595 476 425 501 249 428C98 365 11 251 49 190" stroke="#8ddcff" strokeWidth="1" opacity=".34"/>
    <path className="tp-real-earth-orbit-light" pathLength="100" d="M50 368C8 281 254 100 453 113C569 120 610 198 493 317C389 424 166 479 85 424" stroke="#fff2bc" strokeWidth="3" strokeLinecap="round"/>
   </svg>
 </div>;
}
export default memo(CinematicGlobe);
