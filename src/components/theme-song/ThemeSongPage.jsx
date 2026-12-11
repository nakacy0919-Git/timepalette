import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,Music2,Repeat,RotateCcw,Play,Pause,Volume2,Globe2,Maximize,Minimize} from 'lucide-react';
import logo from '../../assets/branding/timepalette_global_adventure_logo.png';
import background from '../../assets/opening/timepalette_opening_background.png';
import theme from '../../assets/audio/timepalette_theme.mp3';
import {sections,mascots} from './themeSongData.js';
import './themeSong.css';

const timeText=n=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'0:00';
export default function ThemeSongPage({onBackHome}){
 const audio=useRef(null),panel=useRef(null),anchors=useRef({});
 const [playing,setPlaying]=useState(false),[position,setPosition]=useState(0),[duration,setDuration]=useState(0);
 const [loop,setLoop]=useState(false),[speed,setSpeed]=useState(1),[volume,setVolume]=useState(.8);
 const [language,setLanguage]=useState('both'),[selected,setSelected]=useState('all'),[large,setLarge]=useState(false),[error,setError]=useState('');
 useEffect(()=>{const a=audio.current;return()=>a?.pause();},[]);
 useEffect(()=>{const onKey=e=>{if(e.key==='Escape')setLarge(false);};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[]);
 const toggle=async()=>{const a=audio.current;if(!a)return;if(!a.paused){a.pause();return;}try{setError('');await a.play();}catch{setError('再生できませんでした。もう一度再生ボタンを押してください。');}};
 const seek=n=>{const a=audio.current;if(a&&Number.isFinite(a.duration)){a.currentTime=Math.max(0,Math.min(n,a.duration));setPosition(a.currentTime);}};
 const jump=id=>{setSelected(id);if(id==='all'){panel.current?.scrollTo({top:0,behavior:'smooth'});return;}anchors.current[id]?.scrollIntoView({behavior:'smooth',block:'nearest'});};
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
    <audio ref={audio} src={theme} preload="metadata" loop={loop} onLoadedMetadata={e=>{setDuration(e.currentTarget.duration);e.currentTarget.volume=volume;}} onDurationChange={e=>setDuration(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:0)} onTimeUpdate={e=>setPosition(e.currentTarget.currentTime)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onError={()=>setError('音源を読み込めませんでした。')}/>
    <input className="tp-song-range" type="range" aria-label="再生位置" min="0" max={duration||0} step=".1" value={Math.min(position,duration||0)} onChange={e=>seek(Number(e.target.value))} disabled={!duration}/>
    <div className="tp-song-times"><span>{timeText(position)}</span><span>{timeText(duration)}</span></div>
    <div className="tp-song-controls">
     <button type="button" aria-label="リピート" aria-pressed={loop} onClick={()=>setLoop(v=>!v)} className={loop?'is-active':''}><Repeat size={22}/><small>リピート</small></button>
     <button type="button" aria-label="曲の最初へ" onClick={()=>seek(0)}><RotateCcw size={22}/><small>最初へ</small></button>
     <button type="button" className="tp-song-play" onClick={toggle} aria-label={playing?'一時停止':'再生'}>{playing?<Pause size={33}/>:<Play size={33} fill="currentColor"/>}</button>
     <label className="tp-song-speed"><select aria-label="再生速度" value={speed} onChange={e=>{const v=Number(e.target.value);setSpeed(v);if(audio.current)audio.current.playbackRate=v;}}>{[.75,.9,1,1.25].map(v=><option key={v} value={v}>{v}×</option>)}</select><small>再生速度</small></label>
    </div>
    <label className="tp-song-volume"><Volume2 size={18}/><input type="range" min="0" max="1" step=".05" aria-label="音量" value={volume} onChange={e=>{const v=Number(e.target.value);setVolume(v);if(audio.current)audio.current.volume=v;}}/></label>
    {error&&<p role="alert" className="tp-song-error">{error}</p>}
    <p className="tp-song-note">好きなだけ、何度でも。<br/>歌詞を見ながら英語の歌を楽しもう。</p>
   </aside>
   <section className={'tp-song-lyrics'+(large?' is-large':'')} aria-label="歌詞">
    <div className="tp-song-lyrics-head"><h2><Music2 size={22}/> Lyrics <small>歌詞</small></h2><button type="button" onClick={()=>setLarge(v=>!v)} aria-label={large?'通常表示':'歌詞を拡大'}>{large?<Minimize size={19}/>:<Maximize size={19}/>}<span>{large?'戻る':'拡大'}</span></button></div>
    <div className="tp-song-language" aria-label="歌詞の表示言語">{[['both','EN + 日本語'],['en','English'],['ja','日本語']].map(([id,label])=><button type="button" key={id} aria-pressed={language===id} onClick={()=>setLanguage(id)}>{label}</button>)}</div>
    <nav className="tp-song-sections" aria-label="歌詞のセクション">{[['all','ALL'],...sections.map(s=>[s.id,s.label])].map(([id,label])=><button type="button" key={id} aria-pressed={selected===id} onClick={()=>jump(id)}>{label}</button>)}</nav>
    <div ref={panel} className="tp-song-lines" data-language={language}>
     {sections.map(s=><div className={'tp-song-stanza '+(s.id==='chorus'?'is-chorus':'')} key={s.id} ref={el=>{anchors.current[s.id]=el;}}><h3><span>{s.label}</span><small>{s.ja}</small></h3>
      {s.lines.map(([en,ja],i)=><div className="tp-song-line" key={i}>{language!=='ja'&&<p lang="en">{en}</p>}{language!=='en'&&<p lang="ja">{ja}</p>}</div>)}
     </div>)}
    </div>
    <div className="tp-song-footer">Explore. Learn. Connect. <span>世界は、もっと近くなる。</span></div>
   </section>
  </div>
 </div>;
}
