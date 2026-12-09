import {useCallback,useEffect,useRef,useState} from 'react';
import themeMusic from '../../assets/audio/timepalette_theme.mp3';

const DIRECTORY='/world-games/journey-bgm/';
const STORAGE='timepalette-journey-bgm-enabled';
const LATIN_NORTH=new Set('mx bz gt hn sv ni cr pa cu ht do jm bs ag bb dm gd kn lc vc tt'.split(' '));

export function journeyMusicRegion(stop){
 const continent=stop?.continent,country=stop?.country?.toLowerCase();
 if(continent==='Asia')return 'asia';
 if(continent==='Africa')return 'theme';
 if(continent==='Europe')return 'europe';
 if(continent==='South America'||(continent==='North America'&&LATIN_NORTH.has(country)))return 'latin';
 return 'theme';
}

const labels={asia:'Asia',europe:'Europe',latin:'Latin America',theme:'Main Theme'};
const source=region=>region==='theme'?themeMusic:DIRECTORY+region+'.mp3';

const PLAYLIST=['asia','europe','latin'];
const INTRO_VOLUME=.28;
const BACKGROUND_VOLUME=.10;

export default function useJourneyMusic(){
 const [enabled,setEnabled]=useState(()=>{try{return localStorage.getItem(STORAGE)!=='false';}catch{return true;}});
 const [blocked,setBlocked]=useState(false);
 const [label,setLabel]=useState(labels.theme);
 const audioRef=useRef(null),enabledRef=useRef(enabled),generation=useRef(0),trackRef=useRef(null);
 const play=useCallback(async()=>{
  const audio=audioRef.current;
  if(!audio||!enabledRef.current||!trackRef.current)return;
  const id=generation.current;
  try{await audio.play();if(audioRef.current===audio&&generation.current===id&&enabledRef.current)setBlocked(false);}
  catch(error){if(audioRef.current===audio&&generation.current===id&&enabledRef.current&&error?.name!=='AbortError')setBlocked(true);}
 },[]);
 useEffect(()=>{
  const audio=new Audio(),failed=new Set();
  let queue=[],last=null;
  audio.loop=false;audio.preload='none';audioRef.current=audio;
  const choose=()=>{
   if(!queue.length){
    queue=PLAYLIST.filter(t=>!failed.has(t));
    for(let i=queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]];}
    if(queue.length>1&&queue[0]===last)[queue[0],queue[1]]=[queue[1],queue[0]];
   }
   return queue.shift()||null;
  };
  const load=track=>{
   generation.current++;audio.pause();trackRef.current=track;setBlocked(false);
   if(!track){setLabel('BGM unavailable');audio.removeAttribute('src');audio.load();return;}
   if(track!=='theme')last=track;
   setLabel(labels[track]);audio.volume=track==='theme'?INTRO_VOLUME:BACKGROUND_VOLUME;
   audio.src=source(track);
   if(enabledRef.current)void play();
  };
  const advance=()=>{if(audioRef.current===audio&&trackRef.current)load(choose());};
  const onError=()=>{
   if(audioRef.current!==audio||!trackRef.current)return;
   failed.add(trackRef.current);queue=queue.filter(t=>!failed.has(t));advance();
  };
  const unlock=()=>{if(enabledRef.current&&audio.paused&&!audio.ended&&trackRef.current)void play();};
  audio.addEventListener('ended',advance);audio.addEventListener('error',onError);
  window.addEventListener('pointerup',unlock);window.addEventListener('keydown',unlock);
  // The opening theme is selected only once per mounted game, not per region or turn.
  load('theme');
  return ()=>{
   generation.current++;audioRef.current=null;trackRef.current=null;
   audio.removeEventListener('ended',advance);audio.removeEventListener('error',onError);
   window.removeEventListener('pointerup',unlock);window.removeEventListener('keydown',unlock);
   audio.pause();audio.removeAttribute('src');audio.load();
  };
 },[play]);
 const toggle=useCallback(()=>{
  const audio=audioRef.current;if(!audio)return;
  const next=!enabledRef.current;enabledRef.current=next;setEnabled(next);
  try{localStorage.setItem(STORAGE,String(next));}catch{}
  if(next)void play();else{generation.current++;audio.pause();setBlocked(false);}
 },[play]);
 return {enabled,blocked,toggle,label};
}
