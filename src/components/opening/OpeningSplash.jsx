import {useCallback,useEffect,useRef,useState} from 'react';
import openingBackground from '../../assets/opening/timepalette_opening_background.png';
import timePaletteLogo from '../../assets/branding/timepalette_global_adventure_logo.png';
import CinematicGlobe from './CinematicGlobe.jsx';
import './openingFluid.css';

const OPENING_DURATION=6500;
const MAX_IMAGE_WAIT=900;
const cities=[['TOKYO',79,35],['SYDNEY',82,70],['PARIS',48,30],['NAIROBI',54,56],['NEW YORK',25,39]];
// All decorative geometry is static. Only entire scene layers are animated.
function AtlasDecor(){
 return <svg className="tp-opening__atlas-decor" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="tp-fluid-gold"><stop stopColor="#7edfff"/><stop offset=".5" stopColor="#fff1ba"/><stop offset="1" stopColor="#d2a156"/></linearGradient></defs>
  <g fill="none" stroke="url(#tp-fluid-gold)" opacity=".55">
   <ellipse cx="800" cy="420" rx="670" ry="225" transform="rotate(-12 800 420)" strokeWidth="1.2"/>
   <ellipse cx="800" cy="420" rx="670" ry="225" transform="rotate(12 800 420)" strokeWidth=".8" strokeDasharray="3 12"/>
   <circle cx="800" cy="420" r="337" strokeWidth="1.2"/><circle cx="800" cy="420" r="320" strokeWidth=".8" strokeDasharray="2 9"/>
   {Array.from({length:36},(_,i)=><line key={i} x1="800" y1="83" x2="800" y2={i%3===0?100:91} transform={'rotate('+i*10+' 800 420)'} strokeWidth={i%3===0?1.5:.75}/>)}
   <path d="M270 380C480 230 650 260 790 330S1110 500 1310 315M450 600C650 430 900 430 1190 620M790 330C900 190 1120 200 1290 350" strokeWidth="1.6" strokeDasharray="3 8"/>
  </g>
  <g fill="#fff1b7">{cities.map(([name,x,y])=><g key={name} transform={'translate('+x*16+' '+y*9+')'}><circle r="3.5"/><circle r="10" fill="none" stroke="#ffe3a5" opacity=".55"/><text x="0" y="23" fontSize="11" letterSpacing="2" textAnchor="middle">{name}</text></g>)}</g>
 </svg>;
}
export default function OpeningSplash({onComplete}){
 const completeRef=useRef(onComplete);completeRef.current=onComplete;
 const finished=useRef(false),exitTimer=useRef(null);
 const [ready,setReady]=useState(false),[started,setStarted]=useState(false),[exiting,setExiting]=useState(false);
 const markReady=useCallback(()=>setReady(true),[]);
 const finishOpening=useCallback(()=>{
  if(finished.current)return;
  finished.current=true;setExiting(true);
  exitTimer.current=window.setTimeout(()=>completeRef.current?.(),700);
 },[]);
 useEffect(()=>{
  const previousOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  const timeout=window.setTimeout(markReady,MAX_IMAGE_WAIT);
  return()=>{document.body.style.overflow=previousOverflow;window.clearTimeout(timeout);window.clearTimeout(exitTimer.current);};
 },[markReady]);
 // Decode/prepare the Earth before starting the motion clock. Two frames allow
 // the browser to commit the raster and prepare its compositor layer.
 useEffect(()=>{
  if(!ready||finished.current)return;
  let frame2=0;const frame1=requestAnimationFrame(()=>{frame2=requestAnimationFrame(()=>{if(!finished.current)setStarted(true);});});
  return()=>{cancelAnimationFrame(frame1);cancelAnimationFrame(frame2);};
 },[ready]);
 useEffect(()=>{
  if(!started||finished.current)return;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const timer=window.setTimeout(finishOpening,reduced?1200:OPENING_DURATION);
  return()=>window.clearTimeout(timer);
 },[started,finishOpening]);
 return <div className={'tp-opening'+(started?' tp-opening--playing':'')+(exiting?' tp-opening--exit':'')} role="presentation">
  <div className="tp-opening__background" style={{backgroundImage:'url('+openingBackground+')'}}/>
  <div className="tp-opening__atlas-layer" aria-hidden="true"><AtlasDecor/></div>
  <div className="tp-opening__premiere-scene" aria-hidden="true">
   <CinematicGlobe className="tp-opening__premiere-globe" onReady={markReady}/>
   <div className="tp-opening__premiere-caption"><span/>THE WORLD IS WAITING<span/></div>
  </div>
  <div className="tp-opening__first-light" aria-hidden="true"><div className="tp-opening__first-beam"/></div>
  <div className="tp-opening__deluxe-frame" aria-hidden="true"><i/><i/><i/><i/><span>TIMEPALETTE / GLOBAL ADVENTURE</span></div>
  <div className="tp-opening__content">
   <div className="tp-opening__logo-wrap">
    <div className="tp-opening__logo-glow" aria-hidden="true"/>
    <img src={timePaletteLogo} alt="TimePalette" className="tp-opening__logo" decoding="async" fetchPriority="high"/>
   </div>
   <div className="tp-opening__brand-copy"><p className="tp-opening__jp">世界の冒険学習</p><div className="tp-opening__divider"/><p className="tp-opening__keywords">EXPLORE <i>·</i> LEARN <i>·</i> CONNECT</p></div>
  </div>
  <div className="tp-opening__start"><span/>WORLD ADVENTURE START<span/></div>
  <button type="button" onClick={finishOpening} className="tp-opening__skip">SKIP <span>→</span></button>
 </div>;
}
