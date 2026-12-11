import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, Globe2, Shuffle, Trophy, Dices } from 'lucide-react';
import HomeToolsButton from '../navigation/HomeToolsButton';
import timePaletteLogo from '../../assets/branding/timepalette_global_adventure_logo.png';
import openingBackground from '../../assets/opening/timepalette_opening_background.png';
import { playUiSound } from '../../utils/uiSound';
import './worldActivityHome.css';
import CinematicGlobe from '../opening/CinematicGlobe.jsx';

const ACTIVITIES=[
 {id:'journey',name:'Journey',ja:'世界旅行すごろく',description:'旅をしてTimePalette Moneyを集めよう',Icon:Dices},
 {id:'shuffle',name:'Shuffle',ja:'世界ランダムクイズ',description:'国・地域を選んでランダム4択',Icon:Shuffle},
 {id:'battle',name:'Quiz Battle',ja:'世界クイズ対抗戦',description:'みんなで答えるチーム対抗戦',Icon:Trophy},
 {id:'adventure',name:'Adventure',ja:'世界の冒険学習',description:'世界の国をめぐり、6つの分野で学ぶ',Icon:Compass},
];
const homeSparks=Array.from({length:14},(_,i)=>({x:7+(i*31%87),y:9+(i*43%77),delay:-(i%7)*1.6,scale:i%4===0?1.6:1}));
function LivingWorld(){return <div className="tp-home-living-world" aria-hidden="true">
 <div className="tp-home-sunrise"/><div className="tp-home-atmosphere"/>
 <div className="tp-home-celestial-depth"/>
 <div className="tp-home-premiere-space">
  <div className="tp-home-premiere-glow"/>
  <CinematicGlobe className="tp-home-premiere-globe"/>
  <svg className="tp-home-premiere-orbits" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
   <defs><linearGradient id="tp-home-premiere-trail"><stop stopColor="#e4b765" stopOpacity="0"/><stop offset=".36" stopColor="#ffe7a5"/><stop offset=".65" stopColor="#a2f5ff"/><stop offset="1" stopColor="#78d8fa" stopOpacity="0"/></linearGradient></defs>
   <g fill="none" stroke="url(#tp-home-premiere-trail)" strokeWidth="1.6"><path d="M20 760Q470 155 1570 180"/><path d="M400 920Q820 305 1600 66"/></g>
   <g className="tp-home-premiere-travel" fill="none" stroke="url(#tp-home-premiere-trail)" strokeWidth="3" strokeLinecap="round"><path pathLength="100" d="M20 760Q470 155 1570 180"/><path pathLength="100" d="M400 920Q820 305 1600 66"/></g>
  </svg>
 </div>
 <svg className="tp-home-grand-atlas" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  <defs>
   <linearGradient id="tp-home-atlas-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#a77c3d" stopOpacity=".2"/><stop offset=".35" stopColor="#ffe6a8"/><stop offset=".65" stopColor="#e7b05c"/><stop offset="1" stopColor="#80e3ff" stopOpacity=".25"/></linearGradient>
   <linearGradient id="tp-home-atlas-sky"><stop stopColor="#6bdefe" stopOpacity="0"/><stop offset=".43" stopColor="#d5f8ff"/><stop offset=".65" stopColor="#ffe8a2"/><stop offset="1" stopColor="#6bdefe" stopOpacity="0"/></linearGradient>
  </defs>
  <g className="tp-home-atlas-ring" fill="none" stroke="url(#tp-home-atlas-gold)">
   <circle cx="1100" cy="305" r="272" strokeWidth="1.3"/><circle cx="1100" cy="305" r="259" strokeWidth=".7" strokeDasharray="2 11"/><circle cx="1100" cy="305" r="234" strokeWidth=".8"/>
   {Array.from({length:36},(_,i)=><line key={i} x1="1100" y1="33" x2="1100" y2={i%3===0?50:40} strokeWidth={i%3===0?1.6:.8} transform={'rotate('+i*10+' 1100 305)'}/>)}
   <path d="M1100 16l6 12-6 12-6-12zM1100 570l6 12-6 12-6-12zM811 305l12-6 12 6-12 6zM1365 305l12-6 12 6-12 6z" fill="#ffe9b8"/>
  </g>
  <g className="tp-home-atlas-ellipses" fill="none" stroke="url(#tp-home-atlas-sky)">
   <ellipse cx="1100" cy="305" rx="315" ry="156" transform="rotate(-25 1100 305)" strokeWidth="1.2"/>
   <ellipse cx="1100" cy="305" rx="315" ry="156" transform="rotate(25 1100 305)" strokeWidth=".9"/>
   <path d="M0 610Q730-65 1600 390M0 652Q790 10 1600 432" strokeWidth="1.3"/>
  </g>
  <g className="tp-home-atlas-glints" fill="#fff2c0" stroke="#f8e7c4" strokeWidth=".8">{[[1080,32],[1366,306],[819,306],[1100,577],[600,248],[1430,151],[1530,485],[324,155]].map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'} style={{'--glint-delay':(-i*1.2)+'s'}}><circle r="2.3"/><path d="M-8 0H8M0-8V8" opacity=".8"/></g>)}</g>
 </svg>
 <div className="tp-home-golden-horizon"/><div className="tp-home-sky-sweep"/>
 <div className="tp-home-corner-frame"><i/><i/><i/><i/></div>
 <svg className="tp-home-flightpaths" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="tp-home-flight-gold"><stop stopColor="#66d9ff"/><stop offset=".48" stopColor="#fff6cf"/><stop offset="1" stopColor="#ffd26e"/></linearGradient></defs>
  <g fill="none" stroke="url(#tp-home-flight-gold)" strokeWidth="1.6"><path d="M65 460Q380 115 840 220T1515 390"/><path d="M310 655Q570 250 1030 330T1560 165"/><path d="M20 265Q485 30 890 160T1470 590"/></g>
  <g className="tp-home-flight-comets" fill="none" stroke="url(#tp-home-flight-gold)" strokeWidth="3.2" strokeLinecap="round"><path pathLength="100" d="M65 460Q380 115 840 220T1515 390"/><path pathLength="100" d="M310 655Q570 250 1030 330T1560 165"/><path pathLength="100" d="M20 265Q485 30 890 160T1470 590"/></g>
  <g className="tp-home-flight-beacons" fill="#fff5ca">{[[310,655],[840,220],[1030,330],[1470,590],[1515,390]].map(([x,y],i)=><g key={i} style={{'--beacon-delay':(-i*1.1)+'s'}}><circle cx={x} cy={y} r="4"/><circle cx={x} cy={y} r="12" fill="none" stroke="#c7efff" opacity=".6"/></g>)}</g>
 </svg>
 <div className="tp-home-stardust">{homeSparks.map((p,i)=><i key={i} style={{left:p.x+'%',top:p.y+'%','--spark-delay':p.delay+'s','--spark-scale':p.scale}}/>)}</div>
 </div>;}
function ActivityTile({activity,onSelect}){
 const {id,name,ja,description,Icon}=activity;
 const [artFailed,setArtFailed]=useState(false);
 return <button type="button" data-activity={id} className={'tp-home-tile tp-home-tile-'+id} onClick={()=>onSelect(id)}>
  <span className="tp-home-tile-art" aria-hidden="true">
   {!artFailed?<img className="tp-home-card-image" src={import.meta.env.BASE_URL+'world-activities/'+id+'.webp'} alt="" onError={()=>setArtFailed(true)} draggable="false" width={800} height={600}/>:<><Globe2 className="tp-tile-orbit"/><Icon className="tp-tile-icon" strokeWidth={1.7}/></>}
   <span className="tp-home-card-shade"/><span className="tp-home-card-light"/><span className="tp-home-card-spark"/>
  </span>
  <span className="tp-home-tile-edge" aria-hidden="true"/>
  <span className="tp-home-tile-copy"><strong>World <span>{name}</span></strong><span className="tp-home-tile-ja">{ja}</span><small>{description}</small></span>
  <span className="tp-home-tile-arrow" aria-hidden="true"><ArrowRight size={19}/></span>
 </button>;
}

// December 12 workshop survey — locally encoded QR for the exact public URL.
const WORKSHOP_URL='https://nakacy0919-git.github.io/form/';
const WORKSHOP_QR_PATH="M4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM7 4h1v1h-1zM8 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM16 4h1v1h-1zM17 4h1v1h-1zM20 4h1v1h-1zM21 4h1v1h-1zM22 4h1v1h-1zM23 4h1v1h-1zM26 4h1v1h-1zM27 4h1v1h-1zM28 4h1v1h-1zM29 4h1v1h-1zM30 4h1v1h-1zM31 4h1v1h-1zM32 4h1v1h-1zM4 5h1v1h-1zM10 5h1v1h-1zM14 5h1v1h-1zM15 5h1v1h-1zM16 5h1v1h-1zM18 5h1v1h-1zM19 5h1v1h-1zM21 5h1v1h-1zM26 5h1v1h-1zM32 5h1v1h-1zM4 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM13 6h1v1h-1zM15 6h1v1h-1zM18 6h1v1h-1zM22 6h1v1h-1zM24 6h1v1h-1zM26 6h1v1h-1zM28 6h1v1h-1zM29 6h1v1h-1zM30 6h1v1h-1zM32 6h1v1h-1zM4 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM12 7h1v1h-1zM13 7h1v1h-1zM15 7h1v1h-1zM16 7h1v1h-1zM17 7h1v1h-1zM19 7h1v1h-1zM20 7h1v1h-1zM21 7h1v1h-1zM24 7h1v1h-1zM26 7h1v1h-1zM28 7h1v1h-1zM29 7h1v1h-1zM30 7h1v1h-1zM32 7h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1zM12 8h1v1h-1zM13 8h1v1h-1zM16 8h1v1h-1zM17 8h1v1h-1zM20 8h1v1h-1zM22 8h1v1h-1zM23 8h1v1h-1zM24 8h1v1h-1zM26 8h1v1h-1zM28 8h1v1h-1zM29 8h1v1h-1zM30 8h1v1h-1zM32 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM12 9h1v1h-1zM13 9h1v1h-1zM15 9h1v1h-1zM16 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM19 9h1v1h-1zM20 9h1v1h-1zM21 9h1v1h-1zM24 9h1v1h-1zM26 9h1v1h-1zM32 9h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM8 10h1v1h-1zM9 10h1v1h-1zM10 10h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM24 10h1v1h-1zM26 10h1v1h-1zM27 10h1v1h-1zM28 10h1v1h-1zM29 10h1v1h-1zM30 10h1v1h-1zM31 10h1v1h-1zM32 10h1v1h-1zM12 11h1v1h-1zM18 11h1v1h-1zM20 11h1v1h-1zM4 12h1v1h-1zM6 12h1v1h-1zM7 12h1v1h-1zM8 12h1v1h-1zM9 12h1v1h-1zM10 12h1v1h-1zM16 12h1v1h-1zM21 12h1v1h-1zM23 12h1v1h-1zM26 12h1v1h-1zM27 12h1v1h-1zM28 12h1v1h-1zM29 12h1v1h-1zM30 12h1v1h-1zM6 13h1v1h-1zM7 13h1v1h-1zM8 13h1v1h-1zM9 13h1v1h-1zM11 13h1v1h-1zM13 13h1v1h-1zM14 13h1v1h-1zM15 13h1v1h-1zM16 13h1v1h-1zM17 13h1v1h-1zM20 13h1v1h-1zM21 13h1v1h-1zM22 13h1v1h-1zM23 13h1v1h-1zM24 13h1v1h-1zM25 13h1v1h-1zM26 13h1v1h-1zM27 13h1v1h-1zM28 13h1v1h-1zM32 13h1v1h-1zM4 14h1v1h-1zM5 14h1v1h-1zM6 14h1v1h-1zM9 14h1v1h-1zM10 14h1v1h-1zM17 14h1v1h-1zM18 14h1v1h-1zM19 14h1v1h-1zM22 14h1v1h-1zM24 14h1v1h-1zM25 14h1v1h-1zM27 14h1v1h-1zM28 14h1v1h-1zM7 15h1v1h-1zM8 15h1v1h-1zM11 15h1v1h-1zM12 15h1v1h-1zM15 15h1v1h-1zM16 15h1v1h-1zM17 15h1v1h-1zM20 15h1v1h-1zM23 15h1v1h-1zM24 15h1v1h-1zM26 15h1v1h-1zM28 15h1v1h-1zM29 15h1v1h-1zM31 15h1v1h-1zM4 16h1v1h-1zM5 16h1v1h-1zM8 16h1v1h-1zM9 16h1v1h-1zM10 16h1v1h-1zM11 16h1v1h-1zM18 16h1v1h-1zM19 16h1v1h-1zM21 16h1v1h-1zM29 16h1v1h-1zM30 16h1v1h-1zM4 17h1v1h-1zM8 17h1v1h-1zM11 17h1v1h-1zM12 17h1v1h-1zM15 17h1v1h-1zM16 17h1v1h-1zM20 17h1v1h-1zM23 17h1v1h-1zM24 17h1v1h-1zM26 17h1v1h-1zM27 17h1v1h-1zM28 17h1v1h-1zM32 17h1v1h-1zM4 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM7 18h1v1h-1zM8 18h1v1h-1zM10 18h1v1h-1zM11 18h1v1h-1zM13 18h1v1h-1zM16 18h1v1h-1zM19 18h1v1h-1zM20 18h1v1h-1zM24 18h1v1h-1zM25 18h1v1h-1zM26 18h1v1h-1zM27 18h1v1h-1zM29 18h1v1h-1zM30 18h1v1h-1zM4 19h1v1h-1zM5 19h1v1h-1zM8 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM12 19h1v1h-1zM13 19h1v1h-1zM14 19h1v1h-1zM16 19h1v1h-1zM18 19h1v1h-1zM20 19h1v1h-1zM22 19h1v1h-1zM24 19h1v1h-1zM31 19h1v1h-1zM5 20h1v1h-1zM7 20h1v1h-1zM9 20h1v1h-1zM10 20h1v1h-1zM15 20h1v1h-1zM21 20h1v1h-1zM23 20h1v1h-1zM25 20h1v1h-1zM29 20h1v1h-1zM30 20h1v1h-1zM4 21h1v1h-1zM6 21h1v1h-1zM7 21h1v1h-1zM8 21h1v1h-1zM15 21h1v1h-1zM16 21h1v1h-1zM17 21h1v1h-1zM18 21h1v1h-1zM21 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM26 21h1v1h-1zM27 21h1v1h-1zM28 21h1v1h-1zM30 21h1v1h-1zM32 21h1v1h-1zM4 22h1v1h-1zM7 22h1v1h-1zM9 22h1v1h-1zM10 22h1v1h-1zM11 22h1v1h-1zM12 22h1v1h-1zM13 22h1v1h-1zM14 22h1v1h-1zM17 22h1v1h-1zM18 22h1v1h-1zM19 22h1v1h-1zM20 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM25 22h1v1h-1zM27 22h1v1h-1zM28 22h1v1h-1zM30 22h1v1h-1zM4 23h1v1h-1zM6 23h1v1h-1zM7 23h1v1h-1zM14 23h1v1h-1zM15 23h1v1h-1zM16 23h1v1h-1zM17 23h1v1h-1zM20 23h1v1h-1zM22 23h1v1h-1zM25 23h1v1h-1zM28 23h1v1h-1zM31 23h1v1h-1zM4 24h1v1h-1zM9 24h1v1h-1zM10 24h1v1h-1zM13 24h1v1h-1zM14 24h1v1h-1zM15 24h1v1h-1zM18 24h1v1h-1zM21 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1zM25 24h1v1h-1zM26 24h1v1h-1zM27 24h1v1h-1zM28 24h1v1h-1zM30 24h1v1h-1zM31 24h1v1h-1zM32 24h1v1h-1zM12 25h1v1h-1zM13 25h1v1h-1zM15 25h1v1h-1zM16 25h1v1h-1zM20 25h1v1h-1zM23 25h1v1h-1zM24 25h1v1h-1zM28 25h1v1h-1zM29 25h1v1h-1zM30 25h1v1h-1zM31 25h1v1h-1zM32 25h1v1h-1zM4 26h1v1h-1zM5 26h1v1h-1zM6 26h1v1h-1zM7 26h1v1h-1zM8 26h1v1h-1zM9 26h1v1h-1zM10 26h1v1h-1zM13 26h1v1h-1zM14 26h1v1h-1zM15 26h1v1h-1zM19 26h1v1h-1zM20 26h1v1h-1zM23 26h1v1h-1zM24 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM29 26h1v1h-1zM30 26h1v1h-1zM4 27h1v1h-1zM10 27h1v1h-1zM12 27h1v1h-1zM15 27h1v1h-1zM18 27h1v1h-1zM19 27h1v1h-1zM24 27h1v1h-1zM28 27h1v1h-1zM31 27h1v1h-1zM32 27h1v1h-1zM4 28h1v1h-1zM6 28h1v1h-1zM7 28h1v1h-1zM8 28h1v1h-1zM10 28h1v1h-1zM12 28h1v1h-1zM13 28h1v1h-1zM16 28h1v1h-1zM21 28h1v1h-1zM24 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM27 28h1v1h-1zM28 28h1v1h-1zM30 28h1v1h-1zM4 29h1v1h-1zM6 29h1v1h-1zM7 29h1v1h-1zM8 29h1v1h-1zM10 29h1v1h-1zM12 29h1v1h-1zM17 29h1v1h-1zM18 29h1v1h-1zM20 29h1v1h-1zM22 29h1v1h-1zM23 29h1v1h-1zM25 29h1v1h-1zM29 29h1v1h-1zM30 29h1v1h-1zM31 29h1v1h-1zM32 29h1v1h-1zM4 30h1v1h-1zM6 30h1v1h-1zM7 30h1v1h-1zM8 30h1v1h-1zM10 30h1v1h-1zM12 30h1v1h-1zM13 30h1v1h-1zM14 30h1v1h-1zM18 30h1v1h-1zM19 30h1v1h-1zM21 30h1v1h-1zM22 30h1v1h-1zM26 30h1v1h-1zM27 30h1v1h-1zM28 30h1v1h-1zM29 30h1v1h-1zM30 30h1v1h-1zM31 30h1v1h-1zM4 31h1v1h-1zM10 31h1v1h-1zM15 31h1v1h-1zM16 31h1v1h-1zM17 31h1v1h-1zM18 31h1v1h-1zM20 31h1v1h-1zM22 31h1v1h-1zM23 31h1v1h-1zM24 31h1v1h-1zM25 31h1v1h-1zM26 31h1v1h-1zM29 31h1v1h-1zM31 31h1v1h-1zM4 32h1v1h-1zM5 32h1v1h-1zM6 32h1v1h-1zM7 32h1v1h-1zM8 32h1v1h-1zM9 32h1v1h-1zM10 32h1v1h-1zM12 32h1v1h-1zM14 32h1v1h-1zM17 32h1v1h-1zM21 32h1v1h-1zM22 32h1v1h-1zM27 32h1v1h-1zM30 32h1v1h-1z";
const WORKSHOP_CSS=".tp-workshop-entry{position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(9px,env(safe-area-inset-bottom));z-index:5;display:flex;align-items:center;gap:8px;padding:3px 8px 3px 4px;border:1px solid #85d7ff77;border-radius:12px;background:#082342df;color:#fff;box-shadow:0 4px 16px #00172e80;backdrop-filter:blur(10px)}.tp-workshop-entry a{display:flex;align-items:center;min-height:44px;color:#e6f7ff;font-size:12px;font-weight:800;line-height:1.25;text-decoration:none;white-space:nowrap}.tp-workshop-entry a:hover{text-decoration:underline}.tp-workshop-qr-button{display:grid;place-items:center;width:44px;height:44px;flex:none;padding:3px;background:#fff;border:0;border-radius:7px;cursor:zoom-in}.tp-workshop-entry a:focus-visible,.tp-workshop-qr-button:focus-visible,.tp-workshop-dialog button:focus-visible,.tp-workshop-dialog a:focus-visible{outline:3px solid #7ceaff;outline-offset:3px}.tp-workshop-dialog{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(94vw,500px);max-height:94dvh;overflow:auto;padding:clamp(14px,3vw,26px);border:1px solid #94dfff;border-radius:22px;background:linear-gradient(155deg,#142c55,#061a37);color:#fff;box-shadow:0 0 48px #39aaff55;text-align:center}.tp-workshop-dialog::backdrop{background:#001027c9;backdrop-filter:blur(5px)}.tp-workshop-dialog[data-large=true]{width:min(96vw,950px);max-width:none}.tp-workshop-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left}.tp-workshop-dialog h2{font-size:clamp(16px,3vw,23px);font-weight:850;margin:0}.tp-workshop-dialog p{font-size:13px;margin:6px 0 12px;color:#cce7ff}.tp-workshop-dialog button,.tp-workshop-dialog .tp-workshop-link{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:8px 14px;border-radius:12px;border:1px solid #92cfff77;background:#184d86;color:white;font-size:14px;font-weight:750;cursor:pointer;text-decoration:none}.tp-workshop-dialog .tp-workshop-link{background:#d5f5ff;color:#103254}.tp-workshop-dialog .tp-workshop-bigqr{display:block;width:min(100%,320px,46dvh);margin:12px auto;background:white;border-radius:8px;cursor:zoom-in}.tp-workshop-dialog[data-large=true] .tp-workshop-bigqr{width:min(100%,680px,65dvh);cursor:zoom-out}.tp-workshop-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}.tp-workshop-url{display:block;color:#bce7ff;font-size:11px;overflow-wrap:anywhere;margin-top:10px}.tp-activity-home:has(.tp-workshop-entry) .tp-home-content{padding-bottom:max(72px,calc(62px + env(safe-area-inset-bottom)))}@media(max-width:600px){.tp-workshop-entry{left:max(10px,env(safe-area-inset-left));bottom:max(8px,env(safe-area-inset-bottom))}}";
function WorkshopQR(){return <svg width="100%" height="100%" viewBox="0 0 37 37" role="img" aria-label="体験会アンケートのQRコード" xmlns="http://www.w3.org/2000/svg" shapeRendering="crispEdges"><rect width="37" height="37" fill="#fff"/><path d={WORKSHOP_QR_PATH} fill="#101010"/></svg>;}
function WorkshopSurvey(){
 const dialog=useRef(null),trigger=useRef(null);
 const [large,setLarge]=useState(false);
 const open=()=>{setLarge(false);dialog.current?.showModal();};
 const close=()=>dialog.current?.close();
 return <>
  <style>{WORKSHOP_CSS}</style>
  <div className="tp-workshop-entry">
   <button ref={trigger} type="button" className="tp-workshop-qr-button" onClick={open} aria-label="体験会アンケートのQRコードを拡大" aria-haspopup="dialog"><WorkshopQR/></button>
   <a href={WORKSHOP_URL} target="_blank" rel="noopener noreferrer"><span>12/12 体験会<br/>アンケート ↗</span></a>
  </div>
  <dialog ref={dialog} className="tp-workshop-dialog" data-large={large} aria-labelledby="tp-workshop-title" onClose={()=>{setLarge(false);trigger.current?.focus();}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}}>
   <div className="tp-workshop-dialog-head"><h2 id="tp-workshop-title">12月12日 体験会アンケート</h2><button type="button" onClick={close} aria-label="閉じる">✕</button></div>
   <p>スマートフォンで読み取って回答してください。</p>
   <button type="button" className="tp-workshop-bigqr" style={{padding:0,border:0,aspectRatio:'1'}} onClick={()=>setLarge(v=>!v)} aria-label={large?'QRコードを縮小':'QRコードをさらに拡大'}><WorkshopQR/></button>
   <div className="tp-workshop-actions"><button type="button" onClick={()=>setLarge(v=>!v)} aria-pressed={large}>{large?'縮小':'さらに拡大'}</button><a className="tp-workshop-link" href={WORKSHOP_URL} target="_blank" rel="noopener noreferrer">アンケートに回答 ↗</a></div>
   <a className="tp-workshop-url" href={WORKSHOP_URL} target="_blank" rel="noopener noreferrer">nakacy0919-git.github.io/form/</a>
  </dialog>
 </>;
}

export default function WorldAdventureHome({onExploreWorld,onOpenTool,onOpenGame}){
 const [motionPaused,setMotionPaused]=useState(false),[hidden,setHidden]=useState(()=>document.hidden);
 useEffect(()=>{const update=()=>setHidden(document.hidden);document.addEventListener("visibilitychange",update);return()=>document.removeEventListener("visibilitychange",update);},[]);
 const select=id=>{if(id==='adventure'){playUiSound('open');onExploreWorld?.();}else onOpenGame?.(id);};
 return <div className="tp-activity-home" data-motion-paused={motionPaused||hidden}>
  <HomeToolsButton onSelectTool={onOpenTool}/>
  <WorkshopSurvey/>
  <img src={openingBackground} alt="" aria-hidden="true" className="tp-home-background"/>
  <LivingWorld/>
  <div className="tp-home-shade" aria-hidden="true"/>
  <button type="button" className="tp-home-motion-toggle" aria-label={motionPaused?"背景アニメーションを再開":"背景アニメーションを停止"} aria-pressed={motionPaused} onClick={()=>setMotionPaused(v=>!v)}><span aria-hidden="true">{motionPaused?"▶":"Ⅱ"}</span></button>
  <div className="tp-home-content">
   <div className="tp-home-brand"><img src={timePaletteLogo} alt="TimePalette 世界の冒険学習"/></div>
   <section className="tp-home-hero">
    <div className="tp-home-copy">
     <div className="tp-home-tag"><Globe2 size={15}/> EXPLORE · LEARN · PLAY</div>
     <h1>世界を、<span>ゲームで冒険する。</span></h1>
     <p>4つのアクティビティで、世界の知識と出会い、学びをもっと楽しく。</p>
    </div>
   </section>
   <section className="tp-home-activities" aria-label="4つのアクティビティ">
    <div className="tp-home-grid">{ACTIVITIES.map(activity=><ActivityTile key={activity.id} activity={activity} onSelect={select}/>)}</div>
   </section>
  </div>
 </div>;
}
