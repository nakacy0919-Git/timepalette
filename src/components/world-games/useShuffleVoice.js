import {useEffect,useRef,useState} from 'react';
import {resolveVoiceAlternatives,summarizeVoiceResults} from '../../utils/shuffleVoiceVotes.js';
import {getSpeechRecognitionErrorMessage} from '../../utils/speechRecognitionDiagnostics.js';
const empty=()=>[0,0,0,0];
export function useShuffleVoice(enabled,language,choices,readings,recognitionMode='auto'){
 const [counts,setCounts]=useState(empty),[listening,setListening]=useState(false),[status,setStatus]=useState(''),[transcript,setTranscript]=useState('');
 const recognition=useRef(null),wanted=useRef(false),restart=useRef(null),generation=useRef(0);
 // Prior recognition sessions + manual adjustments, and replaceable live session.
 const bank=useRef(empty()),live=useRef(empty());
 const supported=typeof window!=='undefined'&&!!(window.SpeechRecognition||window.webkitSpeechRecognition);
 const publish=()=>{const total=bank.current.map((n,i)=>Math.max(0,n+live.current[i]));setCounts(total);return total;};
 const flush=()=>{bank.current=bank.current.map((n,i)=>Math.max(0,n+live.current[i]));live.current=empty();return publish();};
 const stop=()=>{wanted.current=false;generation.current++;clearTimeout(restart.current);const r=recognition.current;recognition.current=null;if(r){r.onend=null;r.onresult=null;r.onerror=null;try{r.abort();}catch{}}const total=flush();setListening(false);setStatus('');return total;};
 const ingest=value=>{const result=resolveVoiceAlternatives(Array.isArray(value)?value:[value],choices,readings);const v=result.counts;setTranscript(result.transcript);if(v.some(Boolean)){bank.current=bank.current.map((n,i)=>n+v[i]);publish();setStatus('集計しました：'+v.flatMap((n,i)=>n?['ABCD'[i]+' × '+n]:[]).join(' / '));return true;}setStatus('回答を特定できませんでした。A〜D または選択肢を発言してください。');return false;};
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
    let received=false;
    const current=()=>wanted.current&&generation.current===id&&recognition.current===r;
    r.onstart=()=>{if(current())setStatus(language==='en'?'Listening: say A, B, C, D in succession.':'受付中：A〜Dを続けて発言できます');};
    r.onaudiostart=()=>{if(current())setStatus('マイク接続済み：A〜D または選択肢を話してください');};
    r.onspeechstart=()=>{if(current())setStatus('声を検出しました。認識中…');};
    r.onresult=e=>{
     if(!current())return;
     // The browser may resend the same interim result or revise it. Replace
     // the full session snapshot, including final results, exactly once.
     const result=summarizeVoiceResults(e.results,choices,readings);
     live.current=result.counts;publish();
     if(result.transcript){received=true;setTranscript(result.transcript);}
     setStatus(result.counts.some(Boolean)?'リアルタイム集計中：'+result.counts.flatMap((n,i)=>n?['ABCD'[i]+' × '+n]:[]).join(' / '):'音声を認識中：A〜D または選択肢を発言してください');
    };
    r.onerror=e=>{
     if(!current())return;
     if(e.error==='no-speech')return;
     stop();setStatus(getSpeechRecognitionErrorMessage(e.error,r.lang)+' キーボードの音声入力も使えます。');
    };
    r.onend=()=>{if(!current())return;recognition.current=null;flush();emptySessions=received?0:emptySessions+1;if(emptySessions>=5){stop();setStatus('音声を取得できませんでした。マイクを再開するか、キーボードの音声入力をお試しください。');return;}restart.current=setTimeout(open,150);};
    r.start();
   }catch{stop();setStatus('音声認識を開始できません。手動集計をご利用ください。');}
  };open();
 };
 useEffect(()=>{if(!enabled)stop();},[enabled]);
 useEffect(()=>()=>{wanted.current=false;generation.current++;clearTimeout(restart.current);try{recognition.current?.abort();}catch{}},[]);
 const adjust=(i,delta)=>{const current=Math.max(0,bank.current[i]+live.current[i]);const target=Math.max(0,current+delta);bank.current=bank.current.map((n,j)=>j===i?target-live.current[i]:n);publish();};
 return {counts,listening,status,transcript,supported,start,stop,adjust,ingest,reset:()=>{stop();bank.current=empty();live.current=empty();publish();setTranscript('');setStatus('');}};
}
