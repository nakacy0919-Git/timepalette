import {useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import countryFlags from '../../data/exploreCountryFlags.json';
import {playUiSound,prepareUiSound} from '../../utils/uiSound';
import {countryAliases,countrySortKey,matchSpokenCountries,normalizeCountryText,readCollections,writeCollections,sanitizeCollectionIds} from '../../utils/worldCollections.js';
import './worldCollection.css';

function Flag({country}){
 const fallback=countryFlags.flags[country.iso]||country.flagUrl;
 return <div className="wc-flag"><img loading="lazy" decoding="async" src={'https://flagcdn.com/w320/'+country.iso+'.png'} alt="" onError={e=>{if(fallback&&e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback;}}/></div>;
}
export default function WorldCollectionLauncher({countries,selected,onApply}){
 const [open,setOpen]=useState(false);
 const [sets,setSets]=useState(()=>readCollections(countries));
 return <div className="wc-launch"><button type="button" className="wc-launch-button" onClick={()=>{setSets(readCollections(countries));setOpen(true);playUiSound('open');}}><span className="wc-launch-icon" aria-hidden="true">✦</span><span><strong>My World Collection</strong><small>国旗を集めて、自分だけの世界をつくろう</small></span><b aria-hidden="true">＋</b></button>{sets.length>0&&<div className="wc-quick"><label>保存したコレクション <select value="" onChange={e=>{const item=sets.find(s=>s.id===e.target.value);if(item){onApply(item.ids);playUiSound('open');}}}><option value="">選択して適用</option>{sets.map(s=><option key={s.id} value={s.id}>{s.name} · {s.ids.length}か国・地域</option>)}</select></label></div>}{open&&createPortal(<Collection countries={countries} current={selected} initialSets={sets} onChange={setSets} onApply={ids=>{onApply(ids);setOpen(false);}} onClose={()=>setOpen(false)}/>,document.fullscreenElement||document.body)}</div>;
}
function Collection({countries,current,initialSets,onChange,onApply,onClose}){
 const [sets,setSets]=useState(initialSets),[ids,setIds]=useState([]),[name,setName]=useState(''),[editing,setEditing]=useState(null),[sort,setSort]=useState('ja'),[query,setQuery]=useState(''),[language,setLanguage]=useState('ja'),[listening,setListening]=useState(false),[transcript,setTranscript]=useState(''),[notice,setNotice]=useState(''),[recent,setRecent]=useState([]);
 const dialog=useRef(null),recognition=useRef(null),wanted=useRef(false),timers=useRef([]),idsRef=useRef([]),active=useRef(true),closeRef=useRef(null);
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const countryMap=useMemo(()=>new Map(countries.map(c=>[c.iso,c])),[countries]);
 const sorted=useMemo(()=>[...countries].filter(c=>!query||[c.iso,...countryAliases(c)].some(a=>normalizeCountryText(a).includes(normalizeCountryText(query)))).sort((a,b)=>sort==='en'?a.nameEn.localeCompare(b.nameEn,'en'):sort==='region'?(a.region||'').localeCompare(b.region||'')||a.nameEn.localeCompare(b.nameEn):countrySortKey(a).localeCompare(countrySortKey(b),'ja')),[countries,query,sort]);
 const replaceIds=next=>{idsRef.current=next;setIds(next);setRecent([]);};
 const add=next=>{const fresh=next.filter(id=>countryMap.has(id)&&!idsRef.current.includes(id));if(!fresh.length)return;idsRef.current=[...idsRef.current,...fresh];setIds(idsRef.current);setRecent(fresh);fresh.forEach((_,i)=>{if(i===0)playUiSound('open');else timers.current.push(setTimeout(()=>{if(active.current)playUiSound('open');},i*110));});};
 const toggle=id=>{if(idsRef.current.includes(id)){replaceIds(idsRef.current.filter(x=>x!==id));playUiSound('tap');}else add([id]);};
 const stop=()=>{wanted.current=false;const r=recognition.current;recognition.current=null;if(r){r.onend=null;r.onresult=null;r.onerror=null;try{r.abort();}catch{}}setListening(false);};
 const start=()=>{if(!Speech){setNotice('このブラウザーでは音声認識を利用できません。国旗または検索から選択してください。');return;}prepareUiSound();setNotice('');setTranscript('');wanted.current=true;
  const r=new Speech();recognition.current=r;r.lang=language==='en'?'en-US':'ja-JP';r.continuous=true;r.interimResults=true;
  r.onstart=()=>{if(wanted.current)setListening(true);};
  r.onresult=e=>{let words='';for(let i=e.resultIndex;i<e.results.length;i++){const result=e.results[i];const spoken=result[0]?.transcript||'';words+=spoken+' ';if(result.isFinal){const found=matchSpokenCountries(spoken,countries,language);if(found.length){add(found);setNotice('');}else setNotice('国名を認識できませんでした。もう一度話すか、国旗を選択してください。');}}setTranscript(words.trim());};
  r.onerror=e=>{if(!wanted.current)return; if(e.error==='no-speech')return;wanted.current=false;setListening(false);setNotice(e.error==='not-allowed'||e.error==='service-not-allowed'?'マイクの使用を許可してください。国旗を押して追加することもできます。':'音声認識を利用できません。国旗から選択してください。');};
  r.onend=()=>{if(wanted.current&&active.current){timers.current.push(setTimeout(()=>{if(wanted.current&&active.current&&recognition.current===r)try{r.start();}catch{wanted.current=false;setListening(false);}},300));}else if(active.current)setListening(false);};
  try{r.start();setListening(true);}catch{wanted.current=false;setListening(false);setNotice('マイクを開始できませんでした。');}
 };
 const close=()=>{stop();onClose();};
 closeRef.current=close;
 useEffect(()=>{active.current=true;const prev=document.activeElement;const old=document.body.style.overflow;document.body.style.overflow='hidden';dialog.current?.focus();const key=e=>{if(e.key==='Escape'){e.preventDefault();closeRef.current?.();}if(e.key==='Tab'){const nodes=[...dialog.current.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled])')];if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}};document.addEventListener('keydown',key);return()=>{active.current=false;wanted.current=false;const r=recognition.current;if(r){r.onend=null;r.onresult=null;r.onerror=null;try{r.abort();}catch{}}timers.current.forEach(clearTimeout);document.body.style.overflow=old;document.removeEventListener('keydown',key);prev?.focus();};},[]);
 const persist=next=>{if(!writeCollections(next)){setNotice('この端末に保存できませんでした。ブラウザーの保存設定をご確認ください。');return false;}setSets(next);onChange(next);return true;};
 const load=item=>{replaceIds(item.ids);setName(item.name);setEditing(item.id);setNotice('');};
 const fresh=()=>{replaceIds([]);setName('');setEditing(null);setNotice('');};
 const save=()=>{if(!name.trim()||!ids.length)return;const id=editing||globalThis.crypto?.randomUUID?.()||String(Date.now());const item={id,name:name.trim(),ids:sanitizeCollectionIds(ids,countries)};if(persist([...sets.filter(s=>s.id!==id),item])){setEditing(id);setNotice('コレクションをこの端末に保存しました。');playUiSound('success');}};
 return <div className="wc-overlay"><section className="wc-dialog" role="dialog" aria-modal="true" aria-label="My World Collection" tabIndex={-1} ref={dialog}>
 <header className="wc-header"><div><small>TIMEPALETTE · WORLD GAMES</small><h1>My World Collection</h1><p>世界の国旗を集めて、自分だけの冒険へ。</p></div><button type="button" className="wc-close" onClick={close} aria-label="閉じる">×</button></header>
 <div className="wc-body">
 <section className="wc-gallery" aria-label="国旗ギャラリー">
 <div className="wc-voice"><button type="button" className={'wc-mic '+(listening?'wc-listening':'')} onClick={listening?stop:start} aria-pressed={listening} disabled={!Speech} aria-label={listening?'音声入力停止':'音声入力開始'}>{listening?'■':'🎙'}</button><div><strong>{listening?'Listening…':'Voice Collect'}</strong><small>{Speech?'国名を続けて話すと国旗が追加されます':'音声非対応 · 国旗をタップして選択'}</small><span aria-live="polite">{transcript}</span></div><select aria-label="音声認識の言語" disabled={listening} value={language} onChange={e=>setLanguage(e.target.value)}><option value="ja">日本語</option><option value="en">English</option></select></div>
 <div className="wc-tools"><div><h2>World Flag Gallery</h2><small>{countries.length}か国・地域 · {sorted.length}件表示</small></div><input aria-label="国名検索" placeholder="国名・英語名・国コード" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="並べ替え" value={sort} onChange={e=>setSort(e.target.value)}><option value="ja">あいうえお順</option><option value="en">A–Z</option><option value="region">地域別</option></select></div>
 <div className="wc-grid">{sorted.map(c=><button type="button" key={c.iso} className={'wc-card '+(ids.includes(c.iso)?'wc-selected':'')} aria-pressed={ids.includes(c.iso)} onClick={()=>toggle(c.iso)}><Flag country={c}/><strong>{sort==='en'?c.nameEn:c.nameJa}</strong><small>{sort==='en'?c.nameJa:c.nameEn}</small><span className="wc-check" aria-hidden="true">{ids.includes(c.iso)?'✓':'+'}</span></button>)}</div>
 {!sorted.length&&<p>該当する国がありません。</p>}
 </section>
 <aside className="wc-collection"><div className="wc-collection-head"><div><small>YOUR COLLECTION</small><h2>{ids.length}<span> か国・地域</span></h2></div><button type="button" onClick={()=>replaceIds([])}>クリア</button></div>
 <div className="wc-library"><select aria-label="保存済みコレクション" value={editing||''} onChange={e=>{const item=sets.find(s=>s.id===e.target.value);if(item)load(item);else fresh();}}><option value="">＋ 新規コレクション</option>{sets.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><button type="button" onClick={()=>{replaceIds(sanitizeCollectionIds(current,countries));setNotice('現在の出題対象を取り込みました。');}}>現在の設定を取り込む</button></div>
 <div className="wc-selected-grid">{ids.map((id,i)=>{const c=countryMap.get(id);return c&&<div key={id} className={'wc-picked '+(recent.includes(id)?'wc-new':'')} style={{animationDelay:recent.includes(id)?Math.min(recent.indexOf(id),10)*90+'ms':'0ms'}}><Flag country={c}/><strong>{c.nameJa}</strong><button type="button" onClick={()=>toggle(id)} aria-label={c.nameJa+'を削除'}>×</button></div>;})}{!ids.length&&<div className="wc-empty"><b>✧</b><p>国旗を選ぶか、国名を話してください。</p><small>選んだ国旗がここに並びます。</small></div>}</div>
 <label className="wc-name">コレクション名<input maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="例：はじめての世界旅行"/></label>
 <div className="wc-edit-actions"><button type="button" disabled={!editing} onClick={()=>{setEditing(null);setName(n=>n+'（コピー）');}}>複製</button><button type="button" disabled={!editing} onClick={()=>{if(window.confirm('保存済みコレクションを削除しますか？')&&persist(sets.filter(s=>s.id!==editing)))fresh();}}>削除</button></div>
 <p className="wc-notice" role="status">{notice}</p><button type="button" className="wc-save" disabled={!ids.length||!name.trim()} onClick={save}>コレクションを保存</button><button type="button" className="wc-apply" disabled={!ids.length} onClick={()=>{stop();playUiSound('open');onApply(ids);}}>この {ids.length} か国・地域で決定 →</button><small className="wc-storage">保存先：このブラウザー・端末</small>
 </aside></div></section></div>;
}
