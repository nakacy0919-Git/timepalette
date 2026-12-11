import {createContext,useCallback,useContext,useEffect,useId,useMemo,useRef,useState} from 'react';
import {Volume2,VolumeX} from 'lucide-react';
import {createPortal} from 'react-dom';
import theme from '../../assets/audio/timepalette_theme.mp3';
import {resolveMusic,advanceJourneyIntro} from './bgmScenes.js';

const root='/audio/bgm/';
// Morning Coffee is the existing licensed CC0 lo-fi instrumental.
// Keep one quiet sound bed across activities, without downloading extra audio.
const lofi=root+'world_quiz_battle.mp3?v=morning-coffee';
export const TRACKS={
 opening:{src:theme,label:'TimePalette Theme',volume:.24,loop:true},
 'journey-intro':{src:lofi,label:'Journey · Morning Coffee',volume:.05,loop:false},
 menu:{src:lofi,label:'Main Menu · Morning Coffee',volume:.05,loop:true},
 shuffle:{src:lofi,label:'World Shuffle · Morning Coffee',volume:.05,loop:true},
 battle:{src:lofi,label:'World Quiz Battle · Morning Coffee',volume:.05,loop:true},
 journey:{src:lofi,label:'World Journey · Morning Coffee',volume:.05,loop:true},
 learning:{src:lofi,label:'Learning · Morning Coffee',volume:.035,loop:true},
 explore:{src:lofi,label:'Explore World · Morning Coffee',volume:.05,loop:true},
 lobby:{src:lofi,label:'Lobby · Morning Coffee',volume:.04,loop:true},
 results:{src:lofi,label:'Game Complete · Morning Coffee',volume:.05,loop:false}
};
const empty={register:()=>{},remove:()=>{},enabled:false,toggle:()=>{},label:'BGM OFF',setControlHost:()=>{}};
const BgmContext=createContext(empty);
export function useBgmScene(scene,priority=10){
 const {register,remove}=useContext(BgmContext),id=useId();
 useEffect(()=>{register(id,scene,priority);return()=>remove(id);},[id,scene,priority,register,remove]);
}
export function useBgmControls(){return useContext(BgmContext);}
export default function BgmProvider({baseScene,opening,children}){
 const [overrides,setOverrides]=useState({});
 const [controlHost,setControlHost]=useState(null);
 // A fresh page always starts with BGM enabled; mute is scoped to this page.
 const [enabled,setEnabled]=useState(true);
 const [blocked,setBlocked]=useState(false),[failed,setFailed]=useState(false);
 const register=useCallback((id,scene,priority)=>setOverrides(old=>({...old,[id]:{scene,priority}})),[]);
 const remove=useCallback(id=>setOverrides(old=>{if(!Object.hasOwn(old,id))return old;const next={...old};delete next[id];return next;}),[]);
 const requested=opening||baseScene==='opening'?'opening':baseScene==='home-quiet'?'home-quiet':Object.values(overrides).sort((a,b)=>b.priority-a.priority)[0]?.scene||baseScene;
 const [introDone,setIntroDone]=useState(false);
 useEffect(()=>{if(requested!=='journey-start')setIntroDone(false);},[requested]);
 const scene=resolveMusic(requested,introDone);
 const track=TRACKS[scene];
 const audioRef=useRef(null),target=useRef(null),generation=useRef(0),enabledRef=useRef(enabled),sceneRef=useRef(scene),timer=useRef(null),failedRef=useRef(false);
 const clear=useCallback(()=>{if(timer.current!==null){clearInterval(timer.current);timer.current=null;}},[]);
 const play=useCallback(()=>{
  const audio=audioRef.current;if(!audio||!enabledRef.current||!target.current||failedRef.current||!audio.paused||audio.ended)return;
  const id=generation.current;
  Promise.resolve(audio.play()).then(()=>{if(id===generation.current)setBlocked(false);}).catch(e=>{if(id===generation.current&&e?.name!=='AbortError')setBlocked(true);});
 },[]);
 useEffect(()=>{
  const audio=new Audio();audio.preload='none';audioRef.current=audio;
  const finishIntro=()=>{if(advanceJourneyIntro(target.current,sceneRef.current))setIntroDone(true);};
  const onError=()=>{if(advanceJourneyIntro(target.current,sceneRef.current)){finishIntro();return;}failedRef.current=true;setFailed(true);setBlocked(false);audio.pause();};
  audio.addEventListener('ended',finishIntro);audio.addEventListener('error',onError);
  const unlock=()=>{if(!document.hidden)play();};
  const visibility=()=>{if(document.hidden)audio.pause();else play();};
  window.addEventListener('click',unlock);window.addEventListener('keydown',unlock);document.addEventListener('visibilitychange',visibility);
  return()=>{generation.current++;clear();audio.pause();audio.removeEventListener('ended',finishIntro);audio.removeEventListener('error',onError);audio.removeAttribute('src');audio.load();audioRef.current=null;target.current=null;window.removeEventListener('click',unlock);window.removeEventListener('keydown',unlock);document.removeEventListener('visibilitychange',visibility);};
 },[clear,play]);
 useEffect(()=>{
  enabledRef.current=enabled;sceneRef.current=scene;const audio=audioRef.current;if(!audio)return;
  clear();generation.current++;setBlocked(false);
  if(!track||!enabled){audio.pause();if(!track){target.current=null;audio.removeAttribute('src');audio.load();}return;}
  if(target.current===scene){audio.volume=track.volume;if(!document.hidden)play();return;}
  // Do not restart the same instrumental when switching between looping scenes.
  if(!failedRef.current&&target.current&&TRACKS[target.current]?.src===track.src&&audio.loop&&track.loop&&!audio.ended){
   target.current=scene;audio.volume=track.volume;if(!document.hidden)play();return;
  }
  failedRef.current=false;setFailed(false);
  const load=()=>{clear();audio.pause();target.current=scene;audio.src=track.src;audio.loop=track.loop;audio.volume=track.volume;if(!document.hidden)play();};
  if(audio.paused||!target.current){load();return;}
  const start=audio.volume;let step=0;timer.current=setInterval(()=>{step++;audio.volume=Math.max(0,start*(1-step/8));if(step>=8)load();},45);
  return clear;
 },[scene,track,enabled,clear,play]);
 const toggle=useCallback(()=>{
  if(!TRACKS[sceneRef.current])return;
  if(enabledRef.current&&audioRef.current?.paused&&!audioRef.current?.ended&&!failedRef.current){play();return;}
  const next=!enabledRef.current;enabledRef.current=next;setEnabled(next);if(!next)audioRef.current?.pause();
 },[play]);
 const context=useMemo(()=>({register,remove,enabled:enabled&&!!track&&!failed,toggle,label:track?.label||'Host only',blocked,setControlHost}),[register,remove,enabled,track,failed,toggle,blocked]);
 const control=track&&requested!=='journey-start'&&<button type="button" onClick={toggle} aria-label={enabled?'BGMを停止':'BGMを再生'} aria-pressed={context.enabled} title={failed?'音源を読み込めませんでした':blocked?'BGMはONです。画面をタップして再生してください':track.label} className={controlHost?"inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap":"fixed bottom-5 right-5 z-[1000000] flex items-center gap-2 rounded-full border border-white/30 bg-slate-950/80 px-3 py-2 text-xs font-bold text-white shadow-lg backdrop-blur"} style={controlHost?{minHeight:26,height:26,padding:"0 8px",fontSize:11,background:context.enabled?"#164c50":"#302051",borderColor:context.enabled?"#67d8c2":"#9d8cdb"}:undefined}>{context.enabled?<Volume2 size={17}/>:<VolumeX size={17}/>}<span>{failed?'BGM ERROR':blocked&&enabled?'BGM ON · TAP':enabled?'BGM ON':'BGM OFF'}</span></button>;
 return <BgmContext.Provider value={context}>{children}{controlHost?createPortal(control,controlHost):control}</BgmContext.Provider>;
}
