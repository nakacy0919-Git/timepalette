import {useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import countryFlags from '../../data/exploreCountryFlags.json';
import './journeyCitySelect.css';

const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().trim();
function CityFlag({iso}){
 const src=iso&&countryFlags.flags[iso];
 return src?<img className="wj-city-flag" src={src} alt="" draggable="false"/>:<span className="wj-city-auto-icon" aria-hidden="true">🌐</span>;
}
export default function JourneyCitySelect({label,value,options,countryName,countryEnglish,autoLabel,onChange,goal=false}){
 const trigger=useRef(null),dialog=useRef(null),search=useRef(null),list=useRef(null);
 const [open,setOpen]=useState(false),[query,setQuery]=useState('');
 const chosen=options.find(s=>s.id===value);
 const filtered=useMemo(()=>{const terms=normalize(query).split(/\s+/).filter(Boolean);return options.filter(s=>terms.every(term=>normalize([countryName(s.country),countryEnglish?.(s.country),s.country,s.label,s.labelEn].join(' ')).includes(term)));},[options,query,countryName,countryEnglish]);
 const close=()=>{setOpen(false);setQuery('');};
 const choose=id=>{onChange(id);close();};
 useLayoutEffect(()=>{
  if(!open)return;
  const el=dialog.current,button=trigger.current;
  if(!el||!button)return;
  const position=()=>{
   const r=button.getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight;
   const width=Math.min(w-16,Math.max(300,r.width)),height=Math.min(460,h-16);
   const below=h-r.bottom-8,above=r.top-8;
   const top=below>=height?r.bottom+4:above>=height?r.top-height-4:Math.max(8,Math.min(h-height-8,r.bottom+4));
   Object.assign(el.style,{width:width+'px',maxHeight:height+'px',left:Math.max(8,Math.min(w-width-8,r.left))+'px',top:top+'px'});
  };
  position();if(!el.open)el.showModal();search.current?.focus({preventScroll:true});
  window.addEventListener('resize',position);window.visualViewport?.addEventListener('resize',position);
  return()=>{window.removeEventListener('resize',position);window.visualViewport?.removeEventListener('resize',position);if(el.open)el.close();button.focus({preventScroll:true});};
 },[open]);
 useEffect(()=>{if(open&&list.current)list.current.scrollTop=0;},[query,open]);
 const keyboard=e=>{
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  // Home/End still edit text when the search field has focus.
  if(e.target===search.current&&['Home','End'].includes(e.key))return;
  const nodes=[...list.current.querySelectorAll('button')];if(!nodes.length)return;
  e.preventDefault();const i=nodes.indexOf(document.activeElement);
  const next=e.key==='Home'?0:e.key==='End'?nodes.length-1:e.key==='ArrowDown'?Math.min(i+1,nodes.length-1):i<=0?0:i-1;
  nodes[next].focus();nodes[next].scrollIntoView({block:'nearest'});
 };
 return <>
  <button ref={trigger} type="button" className={'wj-city-trigger'+(goal?' wj-city-goal':'')} aria-label={label+'：'+(chosen?countryName(chosen.country)+' · '+chosen.label:autoLabel)} aria-haspopup="dialog" aria-expanded={open} onClick={()=>{setQuery('');setOpen(true);}}><CityFlag iso={chosen?.country}/><span className="wj-city-trigger-text">{chosen?countryName(chosen.country)+' · '+chosen.label:autoLabel}</span><svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><path d="m5 7 5 6 5-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg></button>
  {open&&createPortal(<dialog ref={dialog} className={'wj-city-menu'+(goal?' wj-city-menu-goal':'')} aria-label={label+'を選択'} onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===dialog.current){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}} onKeyDown={keyboard}>
   <div className="wj-city-menu-head"><strong>{label}を選択</strong><button type="button" aria-label="閉じる" onClick={close}>×</button></div>
   <div className="wj-city-search"><input ref={search} aria-label="国名・都市名で検索" placeholder="国名・都市名で検索" value={query} onChange={e=>setQuery(e.target.value)}/><span role="status">{filtered.length}都市</span></div>
   <div className="wj-city-list" ref={list} role="group" aria-label="都市の候補">
    {!query.trim()&&<button type="button" className="wj-city-option" aria-pressed={!value} data-city-id="" onClick={()=>choose('')}><CityFlag/><span>{autoLabel}</span>{!value&&<b aria-hidden="true">✓</b>}</button>}
    {filtered.map(s=><button type="button" className="wj-city-option" key={s.id} data-city-id={s.id} aria-pressed={value===s.id} onClick={()=>choose(s.id)}><CityFlag iso={s.country}/><span>{countryName(s.country)} · <strong>{s.label}</strong></span>{value===s.id&&<b aria-hidden="true">✓</b>}</button>)}
    {!filtered.length&&<p className="wj-city-empty">一致する都市がありません。</p>}
   </div>
  </dialog>,document.fullscreenElement||document.body)}
 </>;
}
