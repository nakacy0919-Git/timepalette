import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,Music2,Repeat,RotateCcw,Play,Pause,Volume2,Globe2,Maximize,Minimize} from 'lucide-react';
import logo from '../../assets/branding/timepalette_global_adventure_logo.png';
import background from '../../assets/opening/timepalette_opening_background.png';
import theme from '../../assets/audio/timepalette_theme.mp3';
import {mascots} from './themeSongData.js';
import {lyricLines,estimateCues,validCues,lyricAt,readSavedCues,CUE_STORAGE_KEY} from './themeSongSync.js';
import './themeSong.css';

const timeText=n=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'0:00';
export default function ThemeSongPage({onBackHome}){
 const audio=useRef(null),panel=useRef(null),lineRefs=useRef([]),manualUntil=useRef(0);
 const [playing,setPlaying]=useState(false),[position,setPosition]=useState(0),[duration,setDuration]=useState(0);
 const [loop,setLoop]=useState(false),[speed,setSpeed]=useState(1),[volume,setVolume]=useState(.8);
 const [language,setLanguage]=useState('both'),[large,setLarge]=useState(false),[error,setError]=useState('');
 const [saved,setSaved]=useState(()=>{try{return readSavedCues(window.localStorage);}catch{return null;}});
 const [recording,setRecording]=useState(null),[syncMessage,setSyncMessage]=useState('');
 const measured=!!saved&&Math.abs(saved.duration-duration)<.25&&validCues(saved.cues,duration);
 const cues=useMemo(()=>measured?saved.cues:estimateCues(duration),[measured,saved,duration]);
 const {index:active,progress}=lyricAt(cues,position);
 const focusIndex=recording!==null?Math.min(recording.length,lyricLines.length-1):Math.min(active,lyricLines.length-1);
 useEffect(()=>{const a=audio.current;return()=>a?.pause();},[]);
 useEffect(()=>{
  if(!playing)return;
  let frame=0,last=-Infinity;
  const tick=now=>{if(now-last>=40){last=now;if(audio.current)setPosition(audio.current.currentTime);}frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
 },[playing]);
 useEffect(()=>{
  const scroller=panel.current,row=lineRefs.current[focusIndex];
  if(!scroller||!row||Date.now()<manualUntil.current)return;
  const r=row.getBoundingClientRect(),p=scroller.getBoundingClientRect();
  if(r.top>=p.top+12&&r.bottom<=p.bottom-12)return;
  scroller.scrollTo({top:Math.max(0,scroller.scrollTop+r.top-p.top-scroller.clientHeight*.25),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 },[focusIndex,language,large]);
 const holdScroll=()=>{manualUntil.current=Date.now()+5000;};
 const startRecording=()=>{if(!duration)return;audio.current.pause();audio.current.currentTime=0;setPosition(0);manualUntil.current=0;setRecording([]);setSyncMessage('再生して、歌い始めの瞬間に記録ボタンを押してください。');panel.current?.scrollTo({top:0});};
 const captureCue=()=>{
  if(recording===null||!audio.current)return;
  const t=audio.current.currentTime;
  if(!Number.isFinite(t)||t>duration||(recording.length&&t<=recording.at(-1)+.05)){setSyncMessage('前の行より後の時点で記録してください。');return;}
  const next=[...recording,t];manualUntil.current=0;
  if(next.length===lyricLines.length+1){
   if(!validCues(next,duration)){setSyncMessage('タイミングを確認してください。');return;}
   const value={duration,cues:next};setSaved(value);setRecording(null);
   try{window.localStorage.setItem(CUE_STORAGE_KEY,JSON.stringify(value));setSyncMessage('この端末に同期タイミングを保存しました。');}catch{setSyncMessage('このページ内に同期タイミングを適用しました。端末への保存はできませんでした。');}
  }else{setRecording(next);setSyncMessage('');}
 };
 const resetCues=()=>{setSaved(null);setRecording(null);setSyncMessage('推定タイミングに戻しました。');try{window.localStorage.removeItem(CUE_STORAGE_KEY);}catch{}};

 useEffect(()=>{const onKey=e=>{if(e.key==='Escape')setLarge(false);};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[]);
 const toggle=async()=>{const a=audio.current;if(!a)return;if(!a.paused){a.pause();return;}try{setError('');await a.play();}catch{setError('再生できませんでした。もう一度再生ボタンを押してください。');}};
 const seek=n=>{const a=audio.current;if(a&&Number.isFinite(a.duration)){a.currentTime=Math.max(0,Math.min(n,a.duration));setPosition(a.currentTime);}};
 return <div className="tp-song" style={{'--tp-song-bg':'url('+background+')'}}>
  <header className="tp-song-header">
   <button type="button" onClick={onBackHome} className="tp-song-back"><ArrowLeft size={19}/> ホーム</button>
   <img src={logo} alt="TimePalette" className="tp-song-logo"/>
   <span className="tp-song-header-label"><Music2 size={17}/> THEME SONG</span>
  </header>
  <div className="tp-song-title"><div><Globe2 size={17}/> TimePalette Official Theme Song</div><h1>Color Your World</h1><p>世界を彩る、ぼくらの歌</p></div>
  <div className="tp-song-layout">
   <aside className="tp-song-player">
    <div className="tp-song-cover">
     <div className="tp-song-cover-caption">EXPLORE · LEARN · CONNECT</div>
     <div className="tp-song-characters">{mascots.map(name=><img key={name} src={import.meta.env.BASE_URL+'mascots/'+name+'.webp'} alt="" draggable="false"/>)}</div>
     <img className="tp-song-globie" src={import.meta.env.BASE_URL+'mascots/globie.webp'} alt="TimePaletteのオリジナルキャラクター"/>
     <div className="tp-song-cover-title"><img src="/timepalette-favicon.png" alt=""/><strong>TimePalette</strong><em>Color Your World</em></div>
    </div>
    <div className="tp-song-track"><Music2 size={23}/><div><strong>Color Your World</strong><small>TimePalette 公式主題歌</small></div></div>
    <audio ref={audio} src={theme} preload="metadata" loop={loop} onLoadedMetadata={e=>{setDuration(e.currentTarget.duration);e.currentTarget.volume=volume;}} onDurationChange={e=>setDuration(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:0)} onTimeUpdate={e=>setPosition(e.currentTarget.currentTime)} onSeeked={e=>setPosition(e.currentTarget.currentTime)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onError={()=>setError('音源を読み込めませんでした。')}/>
    <div className="tp-song-progress"><input className="tp-song-range" type="range" aria-label="再生位置" min="0" max={duration||0} step=".1" value={Math.min(position,duration||0)} onChange={e=>seek(Number(e.target.value))} disabled={!duration}/>
    <div className="tp-song-times"><span>{timeText(position)}</span><span>{timeText(duration)}</span></div></div>
    <div className="tp-song-controls">
     <button type="button" aria-label="リピート" aria-pressed={loop} onClick={()=>setLoop(v=>!v)} className={loop?'is-active':''}><Repeat size={22}/><small>リピート</small></button>
     <button type="button" aria-label="曲の最初へ" onClick={()=>seek(0)}><RotateCcw size={22}/><small>最初へ</small></button>
     <button type="button" className="tp-song-play" onClick={toggle} aria-label={playing?'一時停止':'再生'}>{playing?<Pause size={33}/>:<Play size={33} fill="currentColor"/>}</button>
     <label className="tp-song-speed"><select aria-label="再生速度" value={speed} onChange={e=>{const v=Number(e.target.value);setSpeed(v);if(audio.current)audio.current.playbackRate=v;}}>{[.75,.9,1,1.25].map(v=><option key={v} value={v}>{v}×</option>)}</select><small>再生速度</small></label>
    </div>
    <label className="tp-song-volume"><Volume2 size={18}/><input type="range" min="0" max="1" step=".05" aria-label="音量" value={volume} onChange={e=>{const v=Number(e.target.value);setVolume(v);if(audio.current)audio.current.volume=v;}}/></label>
    {error&&<p role="alert" className="tp-song-error">{error}</p>}
   </aside>
   <section className={'tp-song-lyrics'+(large?' is-large':'')} aria-label="歌詞">
    <div className="tp-song-lyrics-head"><h2><Music2 size={22}/> Lyrics <small>歌詞</small></h2><button type="button" onClick={()=>setLarge(v=>!v)} aria-label={large?'通常表示':'歌詞を拡大'}>{large?<Minimize size={19}/>:<Maximize size={19}/>}<span>{large?'戻る':'拡大'}</span></button></div>
    <div className="tp-song-language" aria-label="歌詞の表示言語">{[['both','EN + 日本語'],['en','English'],['ja','日本語']].map(([id,label])=><button type="button" key={id} aria-pressed={language===id} onClick={()=>setLanguage(id)}>{label}</button>)}</div>
    <div className="tp-song-sync">
     <span className="tp-song-sync-label">{measured?'同期調整済み':'カラオケ · 推定同期'}</span>
     {recording===null?<><button type="button" disabled={!duration} onClick={startRecording}>同期調整</button>{measured&&<button type="button" onClick={resetCues}>リセット</button>}</>:<><button type="button" className="tp-song-sync-record" onClick={captureCue}>{recording.length===lyricLines.length?'歌い終わりを記録':(recording.length+1)+' / '+lyricLines.length+' 行目を記録'}</button><button type="button" onClick={()=>{setRecording(null);setSyncMessage('調整をキャンセルしました。');}}>中止</button></>}
    </div>
    {recording!==null&&<p className="tp-song-sync-help">{syncMessage||'次の歌詞が始まった瞬間に記録を押してください。'}</p>}
    {recording===null&&syncMessage&&<p className="tp-song-sync-help" role="status">{syncMessage}</p>}
    <div ref={panel} className="tp-song-lines" tabIndex={0} aria-label="歌詞を上下にスクロール" data-language={language} onWheel={holdScroll} onTouchStart={holdScroll} onPointerDown={holdScroll}>
     {lyricLines.map(({en,ja,section},i)=>{
      const current=recording!==null?i===recording.length:i===active;
      const past=recording!==null?i<recording.length:i<active;
      const fill=recording!==null?0:current?progress:past?1:0;
      return <div ref={el=>{lineRefs.current[i]=el;}} className={'tp-song-line tp-song-karaoke-line'+(current?' is-current':'')+(past?' is-past':'')+(i>0&&section!==lyricLines[i-1].section?' is-new-stanza':'')} key={i} aria-current={current?'true':undefined} style={{'--lyric-fill':(fill*100).toFixed(2)+'%'}}>
       {language!=='ja'&&<p lang="en"><span>{en}</span></p>}{language!=='en'&&<p lang="ja">{ja}</p>}
      </div>;
     })}
    </div>
    <div className="tp-song-footer">Explore. Learn. Connect. <span>世界は、もっと近くなる。</span></div>
   </section>
  </div>
 </div>;
}
