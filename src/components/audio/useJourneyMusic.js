import {useCallback,useEffect,useRef,useState} from 'react';
import themeMusic from '../../assets/audio/timepalette_theme.mp3';

const DIRECTORY='/world-games/journey-bgm/';
const STORAGE='timepalette-journey-bgm-enabled';
const LATIN_NORTH=new Set('mx bz gt hn sv ni cr pa cu ht do jm bs ag bb dm gd kn lc vc tt'.split(' '));

export function journeyMusicRegion(stop){
 const continent=stop?.continent,country=stop?.country?.toLowerCase();
 if(continent==='Asia')return 'asia';
 if(continent==='Africa')return 'africa';
 if(continent==='Europe')return 'europe';
 if(continent==='South America'||(continent==='North America'&&LATIN_NORTH.has(country)))return 'latin';
 return 'theme';
}

const labels={asia:'Asia',africa:'Africa',europe:'Europe',latin:'Latin America',theme:'Main Theme'};
const source=region=>region==='theme'?themeMusic:DIRECTORY+region+'.mp3';

export default function useJourneyMusic(stop){
 const region=journeyMusicRegion(stop);
 const [enabled,setEnabled]=useState(()=>{try{return localStorage.getItem(STORAGE)!=='false';}catch{return true;}});
 const [blocked,setBlocked]=useState(false);
 const [fallback,setFallback]=useState(false);
 const audioRef=useRef(null),enabledRef=useRef(enabled),requested=useRef(null),generation=useRef(0);
 enabledRef.current=enabled;
 const play=useCallback(async()=>{
  const audio=audioRef.current;
  if(!audio||!enabledRef.current)return;
  const id=generation.current;
  try{await audio.play();if(audioRef.current===audio&&generation.current===id&&enabledRef.current)setBlocked(false);}
  catch(error){if(audioRef.current===audio&&generation.current===id&&enabledRef.current&&error?.name!=='AbortError')setBlocked(true);}
 },[]);
 useEffect(()=>{
  const audio=new Audio();
  audio.loop=true;audio.preload='none';audio.volume=.28;audioRef.current=audio;
  const onError=()=>{
   if(!requested.current||requested.current==='theme'||audio.getAttribute('src')===themeMusic)return;
   generation.current++;setFallback(true);audio.src=themeMusic;
   if(enabledRef.current)void play();
  };
  const unlock=()=>{if(enabledRef.current&&audio.paused&&audio.getAttribute('src'))void play();};
  audio.addEventListener('error',onError);
  window.addEventListener('pointerup',unlock);
  window.addEventListener('keydown',unlock);
  return ()=>{
   generation.current++;audioRef.current=null;requested.current=null;
   audio.removeEventListener('error',onError);
   window.removeEventListener('pointerup',unlock);window.removeEventListener('keydown',unlock);
   audio.pause();audio.removeAttribute('src');audio.load();
  };
 },[play]);
 useEffect(()=>{
  const audio=audioRef.current;if(!audio)return;
  generation.current++;requested.current=region;setFallback(false);setBlocked(false);
  audio.pause();audio.src=source(region);
  if(enabledRef.current)void play();
 },[region,play]);
 const toggle=useCallback(()=>{
  const audio=audioRef.current;if(!audio)return;
  if(enabledRef.current&&blocked){void play();return;}
  const next=!enabledRef.current;enabledRef.current=next;setEnabled(next);
  try{localStorage.setItem(STORAGE,String(next));}catch{}
  if(next)void play();else{generation.current++;audio.pause();setBlocked(false);}
 },[blocked,play]);
 return {enabled,blocked,toggle,label:labels[fallback?'theme':region]};
}
