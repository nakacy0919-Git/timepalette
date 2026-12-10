import {useEffect,useRef,useState} from 'react';
import {resolveVoiceAlternatives} from '../../utils/shuffleVoiceVotes.js';
import {getSpeechRecognitionErrorMessage} from '../../utils/speechRecognitionDiagnostics.js';
const empty=()=>[0,0,0,0];
export function useShuffleVoice(enabled,language,choices,readings,recognitionMode='auto'){
 const [counts,setCounts]=useState(empty),[listening,setListening]=useState(false),[status,setStatus]=useState(''),[transcript,setTranscript]=useState('');
 const recognition=useRef(null),wanted=useRef(false),restart=useRef(null),generation=useRef(0);
 const supported=typeof window!=='undefined'&&!!(window.SpeechRecognition||window.webkitSpeechRecognition);
 const stop=()=>{wanted.current=false;generation.current++;clearTimeout(restart.current);const r=recognition.current;recognition.current=null;if(r){r.onend=null;r.onresult=null;r.onerror=null;try{r.abort();}catch{}}setListening(false);setStatus('');};
 const ingest=value=>{const result=resolveVoiceAlternatives(Array.isArray(value)?value:[value],choices,readings);const v=result.counts;setTranscript(result.transcript);if(v.some(Boolean)){setCounts(old=>old.map((n,i)=>n+v[i]));setStatus('集計しました：'+v.flatMap((n,i)=>n?['ABCD'[i]+' × '+n]:[]).join(' / '));return true;}setStatus('回答を特定できませんでした。A〜D または選択肢を発言してください。');return false;};
 const start=()=>{
  if(!enabled||!supported||wanted.current)return;
  wanted.current=true;const id=++generation.current;setStatus('マイクを準備中…');setListening(true);
  const appleMobile=/iPad|iPhone|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let emptySessions=0;
  const open=()=>{
   if(!wanted.current||generation.current!==id)return;
   const Constructor=window.SpeechRecognition||window.webkitSpeechRecognition;
   let r;
   try{
    r=new Constructor();recognition.current=r;r.lang=language==='en'?'en-US':'ja-JP';r.continuous=recognitionMode==='continuous'||(recognitionMode==='auto'&&!appleMobile&&!/CrOS/i.test(navigator.userAgent));r.interimResults=true;r.maxAlternatives=5;
    const seen=new Set();let received=false,interim='';
    r.onstart=()=>{if(generation.current===id)setListening(true);if(generation.current===id)setStatus(language==='en'?'Listening: say A, B, C, D or the full answer.':'受付中：A〜D・エー・ビー・シー・ディー、または選択肢の内容を発言');};
    r.onaudiostart=()=>{if(generation.current===id)setStatus('マイク接続済み：A〜D または選択肢を話してください');};
    r.onspeechstart=()=>{if(generation.current===id)setStatus('声を検出しました。認識中…');};
    r.onresult=e=>{
     if(!wanted.current||generation.current!==id)return;
     for(let i=e.resultIndex;i<e.results.length;i++){
      const result=e.results[i];const first=result[0]?.transcript||'';if(first){received=true;setTranscript(first);}
      if(!result.isFinal){interim=first;continue;}if(seen.has(i))continue;seen.add(i);interim='';
      const alternatives=Array.from(result,a=>a.transcript);ingest(alternatives);
     }
    };
    r.onerror=e=>{
     if(generation.current!==id)return;
     if(e.error==='no-speech')return;
     stop();setStatus(getSpeechRecognitionErrorMessage(e.error,r.lang)+' キーボードの音声入力も使えます。');
    };
    r.onend=()=>{if(!wanted.current||generation.current!==id)return;if(interim)ingest(interim);emptySessions=received?0:emptySessions+1;if(emptySessions>=5){stop();setStatus('音声を取得できませんでした。マイクを再開するか、キーボードの音声入力をお試しください。');return;}restart.current=setTimeout(open,350);};
    r.start();
   }catch{stop();setStatus('音声認識を開始できません。手動集計をご利用ください。');}
  };open();
 };
 useEffect(()=>{if(!enabled)stop();},[enabled]);
 useEffect(()=>()=>{wanted.current=false;generation.current++;clearTimeout(restart.current);try{recognition.current?.abort();}catch{}},[]);
 const adjust=(i,delta)=>setCounts(old=>old.map((n,j)=>j===i?Math.max(0,n+delta):n));
 return {counts,listening,status,transcript,supported,start,stop,adjust,ingest,reset:()=>{stop();setCounts(empty());setTranscript('');setStatus('');}};
}
