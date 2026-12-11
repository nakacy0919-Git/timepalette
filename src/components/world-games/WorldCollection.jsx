import {useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import countryFlags from '../../data/exploreCountryFlags.json';
import {playUiSound,prepareUiSound} from '../../utils/uiSound';
import {countryAliases,countrySortKey,matchSpokenCountries,normalizeCountryText,readCollections,writeCollections,sanitizeCollectionIds,collectionGridLayout} from '../../utils/worldCollections.js';
import './worldCollection.css';

function Flag({country}){
 const fallback=countryFlags.flags[country.iso]||country.flagUrl;
 return <div className="wc-flag"><img loading="lazy" decoding="async" src={'https://flagcdn.com/w320/'+country.iso+'.png'} alt="" onError={e=>{if(fallback&&e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback;}}/></div>;
}
export default function WorldCollectionLauncher({countries,selected,onApply}){
 const [open,setOpen]=useState(false);
 const [sets,setSets]=useState(()=>readCollections(countries));
 const [lastApplied,setLastApplied]=useState('');
 const selectedIds=new Set(selected||[]);
 const matches=item=>item.ids.length===selectedIds.size&&item.ids.every(id=>selectedIds.has(id));
 const current=sets.find(item=>item.id===lastApplied&&matches(item))||sets.find(matches);
 const apply=item=>{setLastApplied(item.id);onApply(item.ids);playUiSound('open');};
 const launch=()=>{setSets(readCollections(countries));setOpen(true);playUiSound('open');};
 return <div className="wc-launch wc-compact-launch" data-testid="world-collection-launcher">
  <button type="button" className="wc-launch-button" aria-haspopup="dialog" onClick={launch}>
   <span className="wc-launch-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 21V4m0 1c5-4 9 3 14-1v11c-5 4-9-3-14 1"/><path d="m9 10 2 2 4-4"/></svg></span>
   <span className="wc-launch-copy"><strong>My World Collection</strong><small>好きな国を選んで、自分だけの出題範囲を作る</small></span>
   <span className="wc-launch-action"><span aria-hidden="true">＋</span> コレクションを作成</span>
  </button>
  <div className="wc-quick">
   <label className="wc-quick-label">
    <span className="wc-saved-caption"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h7l2 2h9v11H3z"/><path d="M3 7V4h7l2 3h7v2"/></svg><span>保存済み <b>{sets.length}</b></span></span>
    <select aria-label="保存済みコレクションを出題範囲に適用" value={current?.id||''} disabled={!sets.length} onChange={e=>{const item=sets.find(s=>s.id===e.target.value);if(item)apply(item);}}>
     <option value="">{sets.length?'保存済みから選ぶ':'まだありません'}</option>
     {sets.map(s=><option key={s.id} value={s.id}>{s.name} · {s.ids.length}か国・地域</option>)}
    </select>
   </label>
  </div>
  {open&&createPortal(<Collection countries={countries} initialSets={sets} onChange={setSets} onApply={ids=>{onApply(ids);setOpen(false);}} onClose={()=>setOpen(false)}/>,document.fullscreenElement||document.body)}
 </div>;
}
function Collection({countries,initialSets,onChange,onApply,onClose}){
 const [sets,setSets]=useState(initialSets),[ids,setIds]=useState([]),[name,setName]=useState(''),[naming,setNaming]=useState(false),[completed,setCompleted]=useState(false),[dimensions,setDimensions]=useState({width:0,height:0}),[sort,setSort]=useState('ja'),[query,setQuery]=useState(''),[language,setLanguage]=useState('ja'),[listening,setListening]=useState(false),[transcript,setTranscript]=useState(''),[notice,setNotice]=useState(''),[recent,setRecent]=useState([]);
 const dialog=useRef(null),recognition=useRef(null),wanted=useRef(false),timers=useRef([]),idsRef=useRef([]),active=useRef(true),closeRef=useRef(null),gridRef=useRef(null),nameRef=useRef(null),savingRef=useRef(false);
 const layout=collectionGridLayout(ids.length,dimensions.width,dimensions.height);
 useEffect(()=>{const node=gridRef.current;if(!node)return;const measure=()=>setDimensions({width:node.clientWidth,height:node.clientHeight});measure();const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(measure):null;observer?.observe(node);window.addEventListener('resize',measure);return()=>{observer?.disconnect();window.removeEventListener('resize',measure);};},[]);
 useEffect(()=>{if(naming&&!completed)nameRef.current?.focus();},[naming,completed]);
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const countryMap=useMemo(()=>new Map(countries.map(c=>[c.iso,c])),[countries]);
 const sorted=useMemo(()=>[...countries].filter(c=>!query||[c.iso,...countryAliases(c)].some(a=>normalizeCountryText(a).includes(normalizeCountryText(query)))).sort((a,b)=>sort==='en'?a.nameEn.localeCompare(b.nameEn,'en'):sort==='region'?(a.region||'').localeCompare(b.region||'')||a.nameEn.localeCompare(b.nameEn):countrySortKey(a).localeCompare(countrySortKey(b),'ja')),[countries,query,sort]);
 const replaceIds=next=>{idsRef.current=next;setIds(next);setRecent([]);};
 const add=next=>{const fresh=next.filter(id=>countryMap.has(id)&&!idsRef.current.includes(id));if(!fresh.length)return;idsRef.current=[...idsRef.current,...fresh];setIds(idsRef.current);setRecent(fresh);fresh.forEach((_,i)=>{if(i===0)playUiSound('collectionPop');else timers.current.push(setTimeout(()=>{if(active.current&&!savingRef.current)playUiSound('collectionPop');},i*165));});};
 const toggle=id=>{prepareUiSound();if(idsRef.current.includes(id)){replaceIds(idsRef.current.filter(x=>x!==id));playUiSound('tap');}else add([id]);};
 const stop=()=>{wanted.current=false;const r=recognition.current;recognition.current=null;if(r){r.onend=null;r.onresult=null;r.onerror=null;try{r.abort();}catch{}}setListening(false);};
 const start=()=>{if(!Speech){setNotice('このブラウザーでは音声認識を利用できません。国旗または検索から選択してください。');return;}prepareUiSound();setNotice('');setTranscript('');wanted.current=true;
  const r=new Speech();recognition.current=r;r.lang=language==='en'?'en-US':'ja-JP';r.continuous=true;r.interimResults=true;
  r.onstart=()=>{if(wanted.current)setListening(true);};
  r.onresult=e=>{let words='';for(let i=e.resultIndex;i<e.results.length;i++){const result=e.results[i];const spoken=result[0]?.transcript||'';words+=spoken+' ';if(result.isFinal){const found=matchSpokenCountries(spoken,countries);if(found.length){add(found);setNotice('');}else setNotice('国名を認識できませんでした。もう一度話すか、国旗を選択してください。');}}setTranscript(words.trim());};
  r.onerror=e=>{if(!wanted.current)return; if(e.error==='no-speech')return;wanted.current=false;setListening(false);setNotice(e.error==='not-allowed'||e.error==='service-not-allowed'?'マイクの使用を許可してください。国旗を押して追加することもできます。':'音声認識を利用できません。国旗から選択してください。');};
  r.onend=()=>{if(wanted.current&&active.current){timers.current.push(setTimeout(()=>{if(wanted.current&&active.current&&recognition.current===r)try{r.start();}catch{wanted.current=false;setListening(false);}},300));}else if(active.current)setListening(false);};
  try{r.start();setListening(true);}catch{wanted.current=false;setListening(false);setNotice('マイクを開始できませんでした。');}
 };
 const close=()=>{if(savingRef.current)return;stop();onClose();};
 closeRef.current=close;
 useEffect(()=>{active.current=true;const prev=document.activeElement;const old=document.body.style.overflow;document.body.style.overflow='hidden';dialog.current?.focus();const key=e=>{if(e.key==='Escape'){e.preventDefault();if(dialog.current?.querySelector('.wc-name-modal')){dialog.current.querySelector('.wc-name-cancel')?.click();}else closeRef.current?.();}if(e.key==='Tab'){const scope=dialog.current.querySelector('.wc-name-modal')||dialog.current;const nodes=[...scope.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled])')];if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};document.addEventListener('keydown',key);return()=>{active.current=false;wanted.current=false;const r=recognition.current;if(r){r.onend=null;r.onresult=null;r.onerror=null;try{r.abort();}catch{}}timers.current.forEach(clearTimeout);document.body.style.overflow=old;document.removeEventListener('keydown',key);prev?.focus();};},[]);
 const persist=next=>{if(!writeCollections(next)){setNotice('この端末に保存できませんでした。ブラウザーの保存設定をご確認ください。');return false;}setSets(next);onChange(next);return true;};
 const beginSave=()=>{if(!idsRef.current.length)return;stop();timers.current.forEach(clearTimeout);timers.current=[];prepareUiSound();setNotice('');setNaming(true);};
 const cancelSave=()=>{if(savingRef.current)return;setNaming(false);setNotice('');};
 const save=e=>{e.preventDefault();if(savingRef.current||!name.trim()||!idsRef.current.length)return;prepareUiSound();const id=globalThis.crypto?.randomUUID?.()||String(Date.now());const item={id,name:name.trim(),ids:sanitizeCollectionIds(idsRef.current,countries)};if(persist([...sets,item])){savingRef.current=true;setCompleted(true);playUiSound('collectionSaved');timers.current.push(setTimeout(()=>onApply(item.ids),1050));}};
 return <div className="wc-overlay"><section className="wc-dialog" role="dialog" aria-modal="true" aria-label="My World Collection" tabIndex={-1} ref={dialog}>
 <header className="wc-header"><div className="wc-heading"><small>TIMEPALETTE · WORLD GAMES</small><h1>My World Collection</h1><p>世界の国旗を集めて、自分だけの冒険へ。</p></div><div className="wc-voice"><button type="button" className={'wc-mic '+(listening?'wc-listening':'')} onClick={listening?stop:start} aria-pressed={listening} disabled={!Speech} aria-label={listening?'音声入力停止':'音声入力開始'}>{listening?'■':'🎙'}</button><div className="wc-voice-copy"><strong>{listening?'Listening…':'Voice Collect'}</strong><small>{Speech?'国名を続けて話すと国旗が追加されます':'音声非対応 · 国旗をタップして選択'}</small><span className="wc-transcript" aria-live="polite" title={transcript}>{transcript||"\u00a0"}</span></div><select aria-label="音声認識の言語" disabled={listening} value={language} onChange={e=>setLanguage(e.target.value)}><option value="ja">日本語</option><option value="en">English</option></select></div><button type="button" className="wc-close" onClick={close} aria-label="閉じる">×</button></header>
 <div className="wc-body">
 <section className="wc-gallery" aria-label="国旗ギャラリー">
 <div className="wc-tools"><div><h2>World Flag Gallery</h2><small>{countries.length}か国・地域 · {sorted.length}件表示</small></div><input aria-label="国名検索" placeholder="国名・英語名・国コード" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="並べ替え" value={sort} onChange={e=>setSort(e.target.value)}><option value="ja">あいうえお順</option><option value="en">A–Z</option><option value="region">地域別</option></select></div>
 <div className="wc-gallery-scroll" role="region" aria-label="国旗カード一覧" tabIndex={0}><div className="wc-grid">{sorted.map(c=><button type="button" key={c.iso} className={'wc-card '+(ids.includes(c.iso)?'wc-selected':'')} aria-pressed={ids.includes(c.iso)} onClick={()=>toggle(c.iso)}><Flag country={c}/><strong>{sort==='en'?c.nameEn:c.nameJa}</strong><small>{sort==='en'?c.nameJa:c.nameEn}</small><span className="wc-check" aria-hidden="true">{ids.includes(c.iso)?'✓':'+'}</span></button>)}</div>
 {!sorted.length&&<p>該当する国がありません。</p>}</div>
 </section>
 <aside className="wc-collection"><div className="wc-collection-head"><div><small>YOUR COLLECTION</small><h2>{ids.length}<span> か国・地域</span></h2></div><button type="button" onClick={()=>replaceIds([])}>クリア</button></div>
 <div className="wc-display" ref={gridRef}>
 {ids.length>0?<div className={'wc-selected-grid '+(layout.size<66?'wc-mini':'')+(layout.size<38?' wc-micro':'')} style={{gridTemplateColumns:'repeat('+layout.columns+', '+layout.size+'px)',gap:layout.gap+'px','--wc-tile':layout.size+'px'}}>
 {ids.map(id=>{const c=countryMap.get(id);return c&&<button type="button" key={id} title={c.nameJa+' · '+c.nameEn} aria-label={c.nameJa+'を削除'} onClick={()=>toggle(id)} className={'wc-picked '+(recent.includes(id)?'wc-new':'')} style={{animationDelay:recent.includes(id)?Math.min(recent.indexOf(id),10)*90+'ms':'0ms'}}><Flag country={c}/><strong>{c.nameJa}</strong><span className="wc-remove" aria-hidden="true">×</span></button>;})}</div>:<div className="wc-empty"><b>✧</b><p>国旗を選ぶか、国名を話してください。</p><small>選んだ国旗がここに並びます。</small></div>}
 </div>
 {notice&&!naming&&<p className="wc-notice" role="status">{notice}</p>}
 <button type="button" className="wc-save" disabled={!ids.length} onClick={beginSave}>✦ コレクションを保存</button>
 </aside></div>
 {naming&&<div className="wc-name-backdrop"><form className="wc-name-modal" role="dialog" aria-modal="true" aria-label="コレクションを保存" onSubmit={save}>{completed?<div className="wc-complete" role="status"><span>✦</span><h2>Collection saved!</h2><p>{name.trim()} · {ids.length}か国・地域</p></div>:<><small>MY WORLD COLLECTION</small><h2>コレクションに名前をつけよう</h2><p>{ids.length}か国・地域の国旗を保存します。</p><label className="wc-name">コレクション名<input ref={nameRef} maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="例：はじめての世界旅行" required/></label>{notice&&<p className="wc-notice" role="status">{notice}</p>}<div className="wc-modal-actions"><button type="button" className="wc-name-cancel" onClick={cancelSave}>キャンセル</button><button type="submit" className="wc-save" disabled={!name.trim()}>保存する ✦</button></div></>}</form></div>}
 </section></div>;
}
